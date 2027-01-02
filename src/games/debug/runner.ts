import type { DebugProgram, Lang } from './programs';

export interface ExecResult {
  outputs: string[]; // per-test stdout (trimmed), '' on runtime failure
  compileError?: string;
  source: 'local' | 'mirror';
}

// Hosted runner (e.g. Render free service) via VITE_RUNNER_URL; unset = local runner.
const REMOTE_BASE = ((import.meta.env.VITE_RUNNER_URL as string | undefined) || '').replace(/\/+$/, '');
const RUNNER_TOKEN = (import.meta.env.VITE_RUNNER_TOKEN as string | undefined) || '';
const RUNNER_URL = REMOTE_BASE ? `${REMOTE_BASE}/run` : 'http://127.0.0.1:8787/run';
const HEALTH_URL = REMOTE_BASE ? `${REMOTE_BASE}/health` : 'http://127.0.0.1:8787/health';
const authHeaders: Record<string, string> = RUNNER_TOKEN ? { 'X-Runner-Token': RUNNER_TOKEN } : {};

/** Probe on EVERY run (no sticky cache): if you start `npm run runner`
 *  after the page loaded, the next Run picks it up immediately. */
async function runnerUp(): Promise<boolean> {
  try {
    const ctrl = new AbortController();
    const id = window.setTimeout(() => ctrl.abort(), 1200);
    const r = await fetch(HEALTH_URL, { signal: ctrl.signal });
    window.clearTimeout(id);
    return r.ok;
  } catch {
    return false;
  }
}

/** Execute the USER'S editor code against the program's tests.
 *  Prefers the local runner server (real gcc/g++/javac/python3).
 *  Falls back to the built-in mirror of the buggy logic (offline-safe),
 *  so the round still grades roughly but cannot credit arbitrary rewrites. */
export async function executeCode(
  prog: DebugProgram,
  userCode: string,
  tests: { input: string; expected: string }[] = prog.tests,
  language: Lang = prog.lang,
): Promise<ExecResult> {
  // Remote runner: skip the health probe — free tiers (Render) sleep when
  // idle and the wake-up itself takes ~1 min; one long POST covers it.
  // Local runner: probe first (1.2s) as before.
  if (REMOTE_BASE || (await runnerUp())) {
    try {
      const ctrl = new AbortController();
      const id = window.setTimeout(() => ctrl.abort(), REMOTE_BASE ? 120_000 : 45_000);
      const r = await fetch(RUNNER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          language,
          source: userCode,
          tests: tests.map((t) => ({ stdin: t.input })),
        }),
        signal: ctrl.signal,
      });
      window.clearTimeout(id);
      if (r.ok) {
        const data = (await r.json()) as { compileError?: string; results?: { output: string }[] };
        if (data.compileError) {
          return { outputs: tests.map(() => ''), compileError: data.compileError, source: 'local' };
        }
        const outputs = (data.results ?? []).map((x) => x.output);
        // pad if server returned fewer
        while (outputs.length < tests.length) outputs.push('');
        return { outputs, source: 'local' };
      }
    } catch {
      // runner vanished mid-flight -> mirror fallback below
    }
  }
  // Mirror fallback: run the built-in implementation of this program.
  const outputs = tests.map((t) => {
    try { return prog.run(t.input); } catch { return ''; }
  });
  return { outputs, source: 'mirror' };
}
