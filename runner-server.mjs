// Tiny code-execution server for the Debugging round.
// Writes source to a temp dir, compiles with gcc/g++/javac (or python3),
// executes with stdin + timeout. Local: `npm run runner` (127.0.0.1:8787).
// Hosted: Dockerfile + render.yaml set HOST=0.0.0.0 and PORT from the platform.
// The web app falls back to a built-in logic mirror when this is offline.
//
// Public-hosting safeguards (arbitrary code runs here — keep them on):
//   ALLOWED_ORIGIN  CORS origin allowed to call /run (default "*"; set to
//                   your Vercel domain in production)
//   RUNNER_TOKEN    if set, callers must send it (x-runner-token / Bearer)
//   MAX_CONCURRENT  parallel executions before 429 (default 4)
//   RATE_LIMIT      max runs per IP per minute (default 30)
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || '127.0.0.1';
const EXEC_TIMEOUT_MS = 5000;
// Generous: free-tier CPUs are slow/shared, and <bits/stdc++.h> alone can
// take ~9s to compile there. A killed compile has empty stderr, which used
// to surface as a bare "compile error" — run() now reports the signal.
const COMPILE_TIMEOUT_MS = 30_000;
const MAX_BODY = 64 * 1024;
const MAX_SOURCE = 32 * 1024;
const MAX_TESTS = 20;
const MAX_CONCURRENT = Number(process.env.MAX_CONCURRENT) || 4;
const RATE_LIMIT = Number(process.env.RATE_LIMIT) || 30;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';
const RUNNER_TOKEN = process.env.RUNNER_TOKEN || '';

let active = 0;
const hits = new Map(); // ip -> { count, windowStart }

function rateLimited(ip) {
  const now = Date.now();
  let rec = hits.get(ip);
  if (!rec || now - rec.windowStart > 60_000) {
    rec = { count: 0, windowStart: now };
    hits.set(ip, rec);
  }
  rec.count++;
  if (hits.size > 1000) for (const [k, v] of hits) if (now - v.windowStart > 60_000) hits.delete(k);
  return rec.count > RATE_LIMIT;
}

function run(cmd, args, opts = {}) {
  return new Promise((resolve) => {
    const child = execFile(cmd, args, { cwd: opts.cwd, timeout: opts.timeout ?? EXEC_TIMEOUT_MS, maxBuffer: 256 * 1024 }, (err, stdout, stderr) => {
      resolve({
        stdout: String(stdout ?? ''),
        stderr: String(stderr ?? ''),
        code: err && typeof err.code === 'number' ? err.code : err ? 1 : 0,
        signal: err?.signal ?? null,
      });
    });
    if (opts.stdin !== undefined) {
      try { child.stdin?.end(opts.stdin); } catch { /* ignore */ }
    }
  });
}

const LANGS = {
  C: {
    file: 'main.c',
    async compile(dir, src) {
      writeFileSync(join(dir, 'main.c'), src);
      const r = await run('gcc', ['-O0', '-std=c11', 'main.c', '-o', 'main'], { timeout: COMPILE_TIMEOUT_MS, cwd: dir });
      return r.code === 0 ? {} : { error: r.stderr || `compile failed (exit ${r.code}, signal ${r.signal ?? 'none'})` };
    },
    async exec(dir, stdin) {
      const r = await run(join(dir, 'main'), [], { stdin, cwd: dir });
      return (r.stdout || '').trim();
    },
  },
  'C++': {
    file: 'main.cpp',
    async compile(dir, src) {
      writeFileSync(join(dir, 'main.cpp'), src);
      const r = await run('g++', ['-O0', '-std=c++17', 'main.cpp', '-o', 'main'], { timeout: COMPILE_TIMEOUT_MS, cwd: dir });
      return r.code === 0 ? {} : { error: r.stderr || `compile failed (exit ${r.code}, signal ${r.signal ?? 'none'})` };
    },
    async exec(dir, stdin) {
      const r = await run(join(dir, 'main'), [], { stdin, cwd: dir });
      return (r.stdout || '').trim();
    },
  },
  Java: {
    file: 'Main.java',
    async compile(dir, src) {
      // class name may be Main or the program's class; write as-is and find classes
      const m = src.match(/public\s+class\s+(\w+)/);
      const name = m ? m[1] : 'Main';
      writeFileSync(join(dir, `${name}.java`), src);
      const r = await run('javac', [`${name}.java`], { timeout: COMPILE_TIMEOUT_MS, cwd: dir });
      if (r.code !== 0) return { error: r.stderr || `compile failed (exit ${r.code}, signal ${r.signal ?? 'none'})` };
      return { mainClass: name };
    },
    async exec(dir, stdin, mainClass) {
      const r = await run('java', ['-cp', dir, mainClass], { stdin, cwd: dir });
      return (r.stdout || '').trim();
    },
  },
  Python: {
    file: 'main.py',
    async compile(dir, src) {
      writeFileSync(join(dir, 'main.py'), src);
      return {};
    },
    async exec(dir, stdin) {
      const r = await run('python3', [join(dir, 'main.py')], { stdin });
      if (r.stderr && !r.stdout) return '';
      return (r.stdout || '').trim();
    },
  },
};

const server = createServer((req, res) => {
  const cors = {
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'POST,GET,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Runner-Token, Authorization',
    'Vary': 'Origin',
  };
  const json = (status, obj) => {
    res.writeHead(status, { ...cors, 'Content-Type': 'application/json' });
    res.end(JSON.stringify(obj));
  };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); res.end(); return; }
  if (req.method === 'GET' && req.url === '/health') { json(200, { ok: true }); return; }
  if (req.method !== 'POST' || req.url !== '/run') { res.writeHead(404, cors); res.end('not found'); return; }

  if (RUNNER_TOKEN) {
    const given = req.headers['x-runner-token'] || String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (given !== RUNNER_TOKEN) { json(401, { error: 'unauthorized' }); return; }
  }
  const ip = req.socket.remoteAddress || 'unknown';
  if (rateLimited(ip)) { res.setHeader('Retry-After', '60'); json(429, { error: 'rate limited' }); return; }
  if (active >= MAX_CONCURRENT) { res.setHeader('Retry-After', '5'); json(429, { error: 'runner busy, retry shortly' }); return; }

  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
    if (body.length > MAX_BODY) req.destroy();
  });
  req.on('end', async () => {
    let payload;
    try { payload = JSON.parse(body); } catch {
      json(400, { error: 'bad json' }); return;
    }
    const { language, source, tests } = payload;
    const spec = LANGS[language];
    if (!spec || typeof source !== 'string' || !Array.isArray(tests) || tests.length > MAX_TESTS || source.length > MAX_SOURCE) {
      json(400, { error: 'bad request' }); return;
    }
    active++;
    const dir = mkdtempSync(join(tmpdir(), 'debugrun-'));
    try {
      const compiled = await spec.compile(dir, source);
      if (compiled.error) {
        json(200, { compileError: compiled.error.slice(0, 3000), results: [] });
        return;
      }
      const mainClass = compiled.mainClass;
      const results = [];
      for (const t of tests) {
        const stdin = typeof t === 'string' ? t : t.stdin ?? '';
        let out = '';
        try { out = await spec.exec(dir, stdin, mainClass); } catch { out = ''; }
        results.push({ output: out });
      }
      json(200, { results });
    } catch (e) {
      json(500, { error: String(e?.message ?? e) });
    } finally {
      active--;
      try { rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ }
    }
  });
});

server.listen(PORT, HOST, () => {
  console.log(`[runner] listening on http://${HOST}:${PORT}  (gcc/g++/javac/python3)`);
});
