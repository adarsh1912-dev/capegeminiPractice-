import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, Bug, CheckCircle2, ChevronRight, History, Lightbulb,
  Loader2, Play, RotateCcw, Search, Send, Shuffle, Terminal, XCircle,
} from 'lucide-react';
import { LANGUAGE_ORDER, PROGRAMS, randomProgram, type DebugProgram, type Lang } from './programs';
import { executeCode } from './runner';
import CodeEditor from './CodeEditor';
import { CapTopBar, fmtCapClock } from '../../components/CapChrome';
import { useCountdown } from '../../lib/useCountdown';
import { recordSession, type Progress } from '../../lib/storage';

const EXAM_SECONDS = 20 * 60;
const SOLVED_KEY = 'capgemini-debug-solved-v1';
const LANG_KEY = 'capgemini-debug-lang-v1';

interface Props {
  mode: 'exam' | 'practice';
  onHome: () => void;
  onRecord: (p: Progress) => void;
  progress: Progress;
  resetKey: number;
  backRequest?: number;
}

type Phase = 'tutorial' | 'list' | 'playing' | 'done';

interface TestRun {
  index: number;
  input: string;
  expected: string;
  got: string;
  pass: boolean;
  sample: boolean;
}

interface ExamResult {
  passed: number;
  total: number;
  scorePct: number;
  timeUsed: number;
  runsUsed: number;
  source: 'local' | 'mirror';
  lang: Lang;
  results: TestRun[];
}

function loadSolved(): string[] {
  try {
    const raw = localStorage.getItem(SOLVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveSolved(ids: string[]) {
  try { localStorage.setItem(SOLVED_KEY, JSON.stringify(ids)); } catch { /* storage unavailable */ }
}

function loadLang(): Lang {
  try {
    const raw = localStorage.getItem(LANG_KEY);
    if (raw === 'C' || raw === 'C++' || raw === 'Java') return raw;
  } catch { /* storage unavailable */ }
  return 'C++';
}

function saveLang(lang: Lang) {
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* storage unavailable */ }
}

function LangSwitch(props: { value: Lang; onChange: (lang: Lang) => void; disabled?: boolean }) {
  return (
    <div className="cap-lang-switch" role="group" aria-label="Programming language">
      {LANGUAGE_ORDER.map((l) => (
        <button
          key={l}
          type="button"
          className={`cap-lang-btn${l === props.value ? ' is-active' : ''}`}
          aria-pressed={l === props.value}
          disabled={props.disabled}
          onClick={() => props.onChange(l)}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function fileNameFor(lang: Lang): string {
  return lang === 'C' ? 'main.c' : lang === 'C++' ? 'main.cpp' : 'Main.java';
}

export default function DebugGame({ mode, onHome, onRecord, progress, resetKey, backRequest = 0 }: Props) {
  const exam = mode === 'exam';
  const [phase, setPhase] = useState<Phase>(() => (mode === 'exam' ? 'tutorial' : 'list'));
  const [prog, setProg] = useState<DebugProgram | null>(null);
  const [runs, setRuns] = useState<TestRun[] | null>(null);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [engine, setEngine] = useState<'local' | 'mirror' | null>(null);
  const [runCount, setRunCount] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [solved, setSolved] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [solvedIds, setSolvedIds] = useState<string[]>(() => loadSolved());
  const [examResult, setExamResult] = useState<ExamResult | null>(null);
  const [lang, setLang] = useState<Lang>(() => loadLang());
  const [codeByLang, setCodeByLang] = useState<Record<Lang, string> | null>(null);
  const [query, setQuery] = useState('');
  const code = codeByLang ? codeByLang[lang] : '';

  const startRef = useRef<number>(Date.now());
  const submittedRef = useRef(false);
  const recordedRef = useRef(false);
  const submitRef = useRef<(() => void) | null>(null);

  const remaining = useCountdown(EXAM_SECONDS, exam && phase === 'playing', () => {
    submitRef.current?.();
  });

  const backRequestRef = useRef(0);
  useEffect(() => {
    if (backRequest === 0 || backRequest === backRequestRef.current) return;
    backRequestRef.current = backRequest;
    if (phase === 'tutorial' || phase === 'list') {
      onHome();
    } else if (phase === 'playing') {
      if (!exam) setPhase('list');
      else if (window.confirm('Leave this exam? Your progress in this round will not be saved.')) onHome();
    } else if (phase === 'done') {
      onHome();
    }
  }, [backRequest, phase, exam, onHome]);

  function handleExit() {
    if (exam && phase === 'playing') {
      if (!window.confirm('Leave this exam? Your progress in this round will not be saved.')) return;
    }
    onHome();
  }

  useEffect(() => {
    setPhase(mode === 'exam' ? 'tutorial' : 'list');
    setProg(null); setCodeByLang(null); setRuns(null); setCompileError(null); setEngine(null);
    setRunning(false); setRunCount(0); setElapsed(0); setHintLevel(0);
    setSolved(false); setShowSolution(false); setExamResult(null);
    submittedRef.current = false;
    recordedRef.current = false;
  }, [mode, resetKey]);

  useEffect(() => {
    if (phase !== 'playing') return;
    if (!startRef.current) startRef.current = Date.now();
    const id = window.setInterval(() => {
      setElapsed(Math.round((Date.now() - startRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, prog]);

  function startWith(p: DebugProgram) {
    setProg(p);
    setCodeByLang({
      C: p.variants.C.buggyCode,
      'C++': p.variants['C++'].buggyCode,
      Java: p.variants.Java.buggyCode,
    });
    setRuns(null); setCompileError(null); setEngine(null);
    setRunCount(0); setHintLevel(0); setSolved(false); setShowSolution(false);
    setExamResult(null); setRunning(false);
    submittedRef.current = false;
    recordedRef.current = false;
    startRef.current = Date.now();
    setElapsed(0);
    setPhase('playing');
  }

  function finishExam(results: TestRun[], source: 'local' | 'mirror', runsUsed: number) {
    if (!prog) return;
    const total = prog.tests.length;
    const passed = results.filter((r) => r.pass).length;
    const scorePct = total ? Math.round((passed / total) * 100) : 0;
    const timeUsed = Math.round((Date.now() - startRef.current) / 1000);
    setExamResult({ passed, total, scorePct, timeUsed, runsUsed, source, lang, results });
    setPhase('done');
    if (!recordedRef.current) {
      recordedRef.current = true;
      onRecord(recordSession(progress, {
        game: 'debug', mode,
        summary: `${passed}/${total} tests · ${prog.title} (${lang})`,
        scorePercent: scorePct,
      }));
    }
  }

  async function runCode(kind: 'run' | 'submit') {
    if (!prog || running || phase !== 'playing') return;
    if (exam && kind === 'submit') {
      if (submittedRef.current) return;
      submittedRef.current = true;
    }
    const subset = exam && kind === 'run' ? [prog.tests[0]] : prog.tests;
    setRunning(true);
    setCompileError(null);
    try {
      const res = await executeCode(prog, code, subset, lang);
      setEngine(res.source);
      if (res.compileError) setCompileError(res.compileError);
      const results: TestRun[] = subset.map((t, i) => {
        const got = (res.outputs[i] ?? '').trim();
        return {
          index: i,
          input: t.input,
          expected: t.expected,
          got,
          pass: !res.compileError && got === t.expected.trim(),
          sample: i === 0,
        };
      });
      setRuns(results);
      setRunCount((c) => c + 1);
      if (exam) {
        if (kind === 'submit') {
          finishExam(results, res.source, runCount + 1);
        }
      } else {
        const all = results.length === prog.tests.length && results.every((r) => r.pass);
        setSolved(all);
        if (all && !solvedIds.includes(prog.id)) {
          const next = [...solvedIds, prog.id];
          setSolvedIds(next);
          saveSolved(next);
        }
      }
    } catch {
      setCompileError('Could not run the code. Make sure the local runner is running (npm run runner).');
    } finally {
      setRunning(false);
    }
  }
  submitRef.current = () => { void runCode('submit'); };

  function resetCode() {
    if (!prog) return;
    setCodeByLang((m) => (m ? { ...m, [lang]: prog.variants[lang].buggyCode } : m));
    setRuns(null);
    setCompileError(null);
    setSolved(false);
    setShowSolution(false);
  }

  function switchLang(next: Lang) {
    if (next === lang || running || phase !== 'playing') return;
    setLang(next);
    saveLang(next);
    setRuns(null);
    setCompileError(null);
    setEngine(null);
    setSolved(false);
    setShowSolution(false);
    setHintLevel(0);
  }

  function nextHint() {
    if (hintLevel < 3) setHintLevel((h) => h + 1);
  }

  function nextQuestion() {
    if (!prog) return;
    const next = PROGRAMS[prog.number % PROGRAMS.length];
    startWith(next);
  }

  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROGRAMS.filter((p) => {
      if (!q) return true;
      return `${p.title} ${p.topic} ${p.askedIn} C C++ Java`.toLowerCase().includes(q);
    });
  }, [query]);

  /* ---------------- instructions (exam) ---------------- */
  if (phase === 'tutorial') {
    return (
      <div className="cap-shell">
        <CapTopBar title="Debugging Assessment" timer={fmtCapClock(EXAM_SECONDS)} backLabel="Back" onBack={onHome} onExit={handleExit} />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl px-5 py-9">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: '#0070ad' }}>
              Capgemini Exceller · Online Assessment
            </p>
            <h1 className="mt-1 text-[28px] font-bold leading-tight text-[#12284c]">Debugging Assessment</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#5a6d80]">
              Read the instructions carefully. The timer starts when you click <strong>Start Test</strong>.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              {[
                { label: 'Questions', value: '1' },
                { label: 'Time limit', value: '20 minutes' },
                { label: 'Languages', value: 'C · C++ · Java' },
                { label: 'Task', value: 'Fix the code' },
              ].map((item) => (
                <div key={item.label} className="cap-pane px-4 py-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[#7a8ea2]">{item.label}</div>
                  <div className="mt-0.5 text-[15px] font-semibold text-[#12284c]">{item.value}</div>
                </div>
              ))}
            </div>

            <div className="cap-pane mt-5 flex flex-wrap items-center gap-3 px-5 py-4">
              <span className="text-sm font-semibold text-[#12284c]">Programming language</span>
              <LangSwitch value={lang} onChange={(l) => { setLang(l); saveLang(l); }} />
              <span className="text-xs text-[#64798d]">
                Choose C, C++ or Java — you can also switch it in the editor before submitting.
              </span>
            </div>

            <div className="cap-pane mt-5 p-6">
              <h2 className="text-base font-semibold text-[#12284c]">Instructions</h2>
              <ol className="mt-3 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-[#33475b]">
                <li>You will be given one problem statement and a program that already contains <strong>1–3 bugs</strong>.</li>
                <li>Find and fix the bugs with the <strong>smallest possible changes</strong>. Keep the function signature and overall structure.</li>
                <li>Use <strong>Run Code</strong> to compile and run your code against the visible sample test case. You can run it as many times as you like.</li>
                <li>Use <strong>Submit Test</strong> to run all tests — the sample plus hidden test cases. Partial fixes earn partial credit.</li>
                <li>When the timer reaches 0, your current code is submitted automatically. Do not close the tab.</li>
                <li>Validate edge cases before submitting: empty input, single element, negative values, duplicates and boundary values.</li>
              </ol>
              <div className="mt-4 rounded-md border p-3 text-xs leading-relaxed" style={{ borderColor: '#e6d4a8', background: '#fffaf0', color: '#7a5a12' }}>
                <strong>About this simulator:</strong> the 80-question bank is built from problems previously reported in
                Capgemini rounds (2022–2026) and the official debugging sample. Every run compiles and executes your real code.
                Wording in the live assessment may differ.
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" className="cap-btn cap-btn-outline" onClick={onHome}>Back to Home</button>
              <button type="button" className="cap-btn cap-btn-primary min-w-[170px]" onClick={() => startWith(randomProgram())}>
                Start Test
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  /* ---------------- practice question browser ---------------- */
  if (phase === 'list') {
    return (
      <div className="cap-shell">
        <CapTopBar title="Debugging Assessment — Practice" backLabel="Back to Home" onBack={onHome} onExit={onHome}>
          <span className="cap-meta">80 debugging questions</span>
        </CapTopBar>
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: '#0070ad' }}>
                  Capgemini Exceller · Debugging
                </p>
                <h1 className="mt-1 text-2xl font-bold text-[#12284c]">Previously asked questions</h1>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#5a6d80]">
                  80 debugging problems covering patterns reported in Capgemini rounds (2022–2026) and the official
                  debugging sample. Open any question to fix the code — your edits are compiled and run for real.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="cap-pill cap-pill-easy !px-2.5 !py-1.5 !text-xs">
                  <CheckCircle2 size={13} /> Solved {solvedIds.length} / {PROGRAMS.length}
                </span>
                <button type="button" className="cap-btn cap-btn-primary" onClick={() => startWith(randomProgram())}>
                  <Shuffle size={15} /> Random question
                </button>
              </div>
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#64798d]">Solve in</span>
              <LangSwitch value={lang} onChange={(l) => { setLang(l); saveLang(l); }} />
              <span className="text-xs text-[#64798d]">
                All {PROGRAMS.length} questions work in C, C++ and Java.
              </span>
              <div className="relative ml-auto w-full sm:w-64">
                <Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#7a8ea2]" />
                <input
                  className="cap-search"
                  placeholder="Search title, topic, year…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {filtered.map((p) => {
                const done = solvedSet.has(p.id);
                return (
                  <button key={p.id} type="button" className="cap-qcard group" onClick={() => startWith(p)}>
                    <div className="flex items-start gap-3">
                      <span className="cap-qnum" style={done ? { background: '#e8f5ee', color: '#0f7b4a' } : undefined}>
                        {done ? <CheckCircle2 size={17} /> : p.number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="text-[15px] font-semibold leading-snug text-[#12284c] group-hover:text-[#0070ad]">
                            {p.title}
                          </h2>
                          <ChevronRight size={16} className="mt-0.5 shrink-0 text-[#9fb0c0] group-hover:text-[#0070ad]" />
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span className="cap-pill cap-pill-lang">C · C++ · Java</span>
                          <span className={`cap-pill ${p.difficulty === 'Easy' ? 'cap-pill-easy' : 'cap-pill-medium'}`}>{p.difficulty}</span>
                          <span className="cap-pill cap-pill-topic">{p.topic}</span>
                        </div>
                        <p className="mt-2 flex items-start gap-1.5 text-xs leading-snug text-[#64798d]">
                          <History size={12} className="mt-0.5 shrink-0" /> {p.askedIn}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            {filtered.length === 0 && (
              <p className="py-10 text-center text-sm text-[#64798d]">No questions match your filter.</p>
            )}

            <p className="mt-8 text-center text-xs leading-relaxed text-[#7a8ea2]">
              Independent practice tool. Questions mirror previously reported Capgemini rounds and the official debugging
              sample; exact live-test wording and timings vary by drive.
            </p>
          </div>
        </main>
      </div>
    );
  }

  /* ---------------- exam result screen ---------------- */
  if (phase === 'done' && prog && examResult) {
    const resultVariant = prog.variants[examResult.lang];
    const resultFaults = resultVariant.faultyLines;
    return (
      <div className="cap-shell">
        <CapTopBar title="Debugging Assessment" backLabel="Back to Home" onBack={onHome} onExit={onHome} />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl px-5 py-8">
            <div className="cap-pane overflow-hidden">
              <div className="border-b px-6 py-5" style={{ borderColor: '#e2e9f0', background: '#f7fafc' }}>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: '#0070ad' }}>
                  Submission recorded
                </p>
                <h1 className="mt-1 text-2xl font-bold text-[#12284c]">{prog.title}</h1>
                <p className="mt-1 text-sm text-[#5a6d80]">{examResult.lang} · {prog.topic} · {prog.askedIn}</p>
              </div>

              <div className="grid gap-3 p-5 sm:grid-cols-4">
                {[
                  { label: 'Score', value: `${examResult.scorePct}%` },
                  { label: 'Tests passed', value: `${examResult.passed} / ${examResult.total}` },
                  { label: 'Time used', value: fmtCapClock(examResult.timeUsed) },
                  { label: 'Runs used', value: String(examResult.runsUsed) },
                ].map((s) => (
                  <div key={s.label} className="rounded-md border px-3 py-3" style={{ borderColor: '#dbe4ec', background: '#fff' }}>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#7a8ea2]">{s.label}</div>
                    <div className="tnum mt-0.5 text-lg font-bold text-[#12284c]">{s.value}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 px-5 pb-2">
                {compileError && (
                  <div className="rounded-md border p-3" style={{ borderColor: '#f3c1c1', background: '#fef5f5' }}>
                    <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: '#b42318' }}>
                      <XCircle size={16} /> Compilation error on final submission
                    </div>
                    <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap font-mono text-xs">{compileError}</pre>
                  </div>
                )}
                {examResult.results.map((r) => (
                  <div
                    key={r.index}
                    className="flex flex-wrap items-center gap-2 rounded-md border px-3 py-2 text-[13px]"
                    style={{ borderColor: r.pass ? '#bfe3cf' : '#f3c1c1', background: r.pass ? '#f3fbf6' : '#fef5f5' }}
                  >
                    {r.pass ? <CheckCircle2 size={15} style={{ color: '#0f7b4a' }} /> : <XCircle size={15} style={{ color: '#b42318' }} />}
                    <span className="font-semibold" style={{ color: r.pass ? '#0f7b4a' : '#b42318' }}>
                      {r.sample ? 'Sample Test' : `Hidden Test ${r.index}`} — {r.pass ? 'Passed' : 'Failed'}
                    </span>
                    {r.sample && !r.pass && (
                      <span className="text-xs text-[#64798d]">
                        expected <code className="font-mono">{r.expected}</code>, got <code className="font-mono">{r.got || '(empty)'}</code>
                      </span>
                    )}
                  </div>
                ))}
                {examResult.source === 'mirror' && (
                  <div className="rounded-md border p-3 text-sm leading-relaxed" style={{ borderColor: '#e6d4a8', background: '#fffaf0', color: '#7a5a12' }}>
                    <strong>The local runner was offline, so results used the built-in mirror.</strong> Start it with{' '}
                    <code className="rounded px-1" style={{ background: '#f3e6c8' }}>npm run dev</code> (site + runner) or{' '}
                    <code className="rounded px-1" style={{ background: '#f3e6c8' }}>npm run runner</code> to compile and execute your code for real.
                  </div>
                )}
              </div>

              <div className="p-5">
                <div className="rounded-md border p-4" style={{ borderColor: '#d5dfe8', background: '#f7fafc' }}>
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-[#12284c]">
                    <Lightbulb size={15} style={{ color: '#a35a00' }} /> Review — what was wrong
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#33475b]">{prog.explanation}</p>
                  <p className="mt-2 text-xs text-[#64798d]">
                    Bug location{resultFaults.length > 1 ? 's' : ''}: line{resultFaults.length > 1 ? 's' : ''} {resultFaults.join(', ')}
                  </p>
                  <pre className="cap-code-small">{resultVariant.fixedCode}</pre>
                </div>
                <div className="mt-5 flex flex-wrap justify-end gap-2">
                  <button type="button" className="cap-btn cap-btn-outline" onClick={() => startWith(prog)}>
                    Retry this question
                  </button>
                  <button type="button" className="cap-btn cap-btn-primary" onClick={onHome}>
                    Back to Home
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!prog) return null;

  const isExam = exam;
  const passedCount = runs ? runs.filter((r) => r.pass).length : 0;
  const variant = prog.variants[lang];
  const variantFaults = variant.faultyLines;
  const filename = fileNameFor(lang);

  const consoleBody = (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2" style={{ borderColor: '#e2e9f0' }}>
        <div className="flex items-center gap-2 text-sm font-semibold text-[#12284c]">
          <Terminal size={15} style={{ color: '#0070ad' }} /> Test Results
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {engine === 'local' && <span className="cap-pill cap-pill-easy">Real execution</span>}
          {engine === 'mirror' && <span className="cap-pill cap-pill-medium">Mirror fallback</span>}
          {isExam ? (
            <>
              <button
                type="button"
                className="cap-btn cap-btn-outline cap-btn-sm"
                onClick={() => { void runCode('run'); }}
                disabled={running}
              >
                {running ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />} Run Code
              </button>
              <button
                type="button"
                className="cap-btn cap-btn-primary cap-btn-sm"
                onClick={() => { void runCode('submit'); }}
                disabled={running || submittedRef.current}
              >
                {running ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Submit Test
              </button>
            </>
          ) : (
            <button
              type="button"
              className="cap-btn cap-btn-primary cap-btn-sm"
              onClick={() => { void runCode('run'); }}
              disabled={running}
            >
              {running ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />} Run Tests
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {engine === 'mirror' && (
          <div className="mb-3 rounded-md border p-3 text-xs leading-relaxed" style={{ borderColor: '#e6d4a8', background: '#fffaf0', color: '#7a5a12' }}>
            <strong>The local runner is offline.</strong> Results below come from a built-in logic mirror, so your edits are not
            being executed. Start it with <code className="rounded px-1" style={{ background: '#f3e6c8' }}>npm run dev</code> or{' '}
            <code className="rounded px-1" style={{ background: '#f3e6c8' }}>npm run runner</code>, then run again.
          </div>
        )}
        {compileError && (
          <div className="mb-3 rounded-md border p-3" style={{ borderColor: '#f3c1c1', background: '#fef5f5' }}>
            <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: '#b42318' }}>
              <XCircle size={16} /> Compilation error — fix and run again
            </div>
            <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap font-mono text-xs">{compileError}</pre>
          </div>
        )}
        {running && (
          <div className="flex items-center gap-2 py-6 text-sm text-[#5a6d80]">
            <Loader2 size={16} className="animate-spin" /> Compiling and running your code…
          </div>
        )}
        {!running && !runs && !compileError && (
          <div className="py-5 text-sm leading-relaxed text-[#5a6d80]">
            {isExam
              ? 'Click Run Code to compile and test your program against the visible sample test case. Submit Test runs the hidden tests.'
              : 'Click Run Tests to compile and execute your code against the sample and edge test cases.'}
          </div>
        )}
        {runs && !running && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold" style={{ color: passedCount === runs.length ? '#0f7b4a' : '#b42318' }}>
                {passedCount} / {runs.length} test{runs.length === 1 ? '' : 's'} passed
              </span>
              <span className="text-[#64798d]">
                {isExam ? 'Sample test case — hidden tests run on Submit' : 'Sample + edge tests (hidden in the live test)'}
              </span>
            </div>
            {!isExam && solved && (
              <div className="rounded-md border p-3" style={{ borderColor: '#bfe3cf', background: '#f3fbf6' }}>
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold" style={{ color: '#0f7b4a' }}>
                  <CheckCircle2 size={16} /> All tests passing — solved!
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" className="cap-btn cap-btn-primary cap-btn-sm" onClick={nextQuestion}>
                    Next question <ChevronRight size={14} />
                  </button>
                  <button type="button" className="cap-btn cap-btn-outline cap-btn-sm" onClick={() => setPhase('list')}>
                    <ArrowLeft size={14} /> All questions
                  </button>
                </div>
              </div>
            )}
            {runs.map((r) => (
              <div
                key={r.index}
                className="rounded-md border px-3 py-2"
                style={{ borderColor: r.pass ? '#bfe3cf' : '#f3c1c1', background: r.pass ? '#f3fbf6' : '#fef5f5' }}
              >
                <div className="flex items-center gap-2 text-[13px] font-semibold" style={{ color: r.pass ? '#0f7b4a' : '#b42318' }}>
                  {r.pass ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                  {r.sample ? 'Sample Test' : `Hidden Test ${r.index}`} — {r.pass ? 'Passed' : 'Failed'}
                </div>
                {(r.sample || !isExam) && (
                  <div className="mt-1.5 space-y-0.5 text-xs leading-relaxed">
                    <div>
                      <span className="text-[#64798d]">Input: </span>
                      <span className="whitespace-pre-wrap font-mono text-[#22364b]">{r.input}</span>
                    </div>
                    {!r.pass && (
                      <>
                        <div>
                          <span className="text-[#64798d]">Expected: </span>
                          <span className="whitespace-pre-wrap font-mono" style={{ color: '#0f7b4a' }}>{r.expected}</span>
                        </div>
                        <div>
                          <span className="text-[#64798d]">Your output: </span>
                          <span className="whitespace-pre-wrap font-mono" style={{ color: '#b42318' }}>{r.got || '(empty)'}</span>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const timerText = isExam ? fmtCapClock(remaining) : fmtCapClock(elapsed);
  const urgent = isExam && remaining <= 120;

  return (
    <div className="cap-shell is-app">
      <CapTopBar
        title={isExam ? 'Debugging Assessment' : 'Debugging Assessment — Practice'}
        timer={timerText}
        urgent={urgent}
        backLabel={isExam ? 'Back to Home' : 'All questions'}
        onBack={isExam ? handleExit : () => setPhase('list')}
        onExit={handleExit}
      >
        <span className="cap-meta">{isExam ? 'Question 1 of 1' : `Question ${prog.number} of ${PROGRAMS.length}`}</span>
        {!isExam && <span className="cap-meta">Untimed</span>}
      </CapTopBar>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 lg:flex-row lg:overflow-hidden">
        {/* Problem statement */}
        <aside className="cap-pane flex w-full flex-col overflow-hidden lg:w-[40%] lg:min-w-[380px] lg:max-w-[560px]">
          <div className="flex flex-none items-center justify-between gap-2 border-b px-4 py-2.5" style={{ borderColor: '#e2e9f0' }}>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#12284c]">
              <Bug size={15} style={{ color: '#0070ad' }} /> Question {prog.number}
            </div>
            {!isExam && (
              <button type="button" className="cap-btn cap-btn-ghost cap-btn-sm" onClick={() => setPhase('list')}>
                <ArrowLeft size={14} /> All questions
              </button>
            )}
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="cap-pill cap-pill-lang">{lang}</span>
              <span className={`cap-pill ${prog.difficulty === 'Easy' ? 'cap-pill-easy' : 'cap-pill-medium'}`}>{prog.difficulty}</span>
              <span className="cap-pill cap-pill-topic">{prog.topic}</span>
            </div>
            <h1 className="mt-3 text-[20px] font-bold leading-snug text-[#12284c]">{prog.title}</h1>
            <p className="mt-2 flex items-start gap-1.5 text-xs leading-snug text-[#64798d]">
              <History size={12} className="mt-0.5 shrink-0" /> {prog.askedIn}
            </p>

            <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#33475b]">
              <section>
                <h2 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#64798d]">Problem Statement</h2>
                <p>{prog.problem}</p>
              </section>
              <section>
                <h2 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#64798d]">Function Signature / Format</h2>
                <pre className="overflow-x-auto rounded-md border p-2.5 font-mono text-xs leading-relaxed" style={{ borderColor: '#dbe4ec', background: '#f6f9fb', color: '#22364b' }}>
                  {prog.signature}
                </pre>
              </section>
              <section>
                <h2 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#64798d]">Notes</h2>
                <ul className="list-disc space-y-1 pl-5">
                  {prog.notes.map((n) => <li key={n}>{n}</li>)}
                </ul>
              </section>
              <section>
                <h2 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#64798d]">Constraints</h2>
                <ul className="list-disc space-y-1 pl-5">
                  {prog.constraints.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </section>
              <section>
                <h2 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#64798d]">Example</h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 text-[11px] font-semibold text-[#64798d]">Sample Input</div>
                    <pre className="overflow-x-auto rounded-md border p-2.5 font-mono text-xs leading-relaxed" style={{ borderColor: '#dbe4ec', background: '#f6f9fb', color: '#22364b' }}>
                      {prog.sampleInput}
                    </pre>
                  </div>
                  <div>
                    <div className="mb-1 text-[11px] font-semibold text-[#64798d]">Sample Output</div>
                    <pre className="overflow-x-auto rounded-md border p-2.5 font-mono text-xs leading-relaxed" style={{ borderColor: '#dbe4ec', background: '#f6f9fb', color: '#22364b' }}>
                      {prog.sampleOutput}
                    </pre>
                  </div>
                </div>
              </section>
            </div>

            {!isExam && (
              <div className="mt-4 rounded-md border p-3" style={{ borderColor: '#d5dfe8', background: '#f7fafc' }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[#12284c]">
                    <Lightbulb size={14} style={{ color: '#a35a00' }} /> Hints ({hintLevel}/3)
                  </span>
                  <button type="button" className="cap-btn cap-btn-outline cap-btn-sm" onClick={nextHint} disabled={hintLevel >= 3}>
                    {hintLevel === 0 ? 'Reveal hint' : 'Next hint'}
                  </button>
                </div>
                {hintLevel >= 1 && (
                  <p className="mt-2 text-xs leading-relaxed text-[#33475b]">
                    <strong>Hint 1:</strong> Look closely at line{variantFaults.length > 1 ? 's' : ''}{' '}
                    <strong>{variantFaults.join(', ')}</strong>. Trace the sample input through those lines by hand.
                  </p>
                )}
                {hintLevel >= 2 && (
                  <p className="mt-2 text-xs leading-relaxed text-[#33475b]">
                    <strong>Hint 2:</strong> {prog.hint}
                  </p>
                )}
                {hintLevel >= 3 && (
                  <p className="mt-2 text-xs leading-relaxed text-[#33475b]">
                    <strong>Explanation:</strong> {prog.explanation}
                  </p>
                )}
                {(solved || hintLevel >= 3) && (
                  <div className="mt-3">
                    <button type="button" className="cap-btn cap-btn-outline cap-btn-sm" onClick={() => setShowSolution((s) => !s)}>
                      {showSolution ? 'Hide fixed code' : 'Show fixed code'}
                    </button>
                    {showSolution && <pre className="cap-code-small">{variant.fixedCode}</pre>}
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Editor + console */}
        <section className="flex min-h-[75vh] flex-1 flex-col gap-3 lg:min-h-0">
          <div className="cap-pane flex min-h-[280px] flex-1 flex-col overflow-hidden">
            <div className="flex flex-none flex-wrap items-center gap-2 border-b px-3 py-2" style={{ borderColor: '#e2e9f0' }}>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64798d]">Language</span>
              <LangSwitch value={lang} onChange={switchLang} disabled={running} />
              <span className="font-mono text-xs text-[#64798d]">{filename}</span>
              <div className="ml-auto flex items-center gap-2">
                <button type="button" className="cap-btn cap-btn-ghost cap-btn-sm" onClick={resetCode} disabled={running}>
                  <RotateCcw size={14} /> Reset Code
                </button>
              </div>
            </div>
            <CodeEditor
              value={code}
              onChange={(v) => setCodeByLang((m) => (m ? { ...m, [lang]: v } : m))}
              language={lang}
              onRun={() => { void runCode('run'); }}
            />
          </div>

          <div className="cap-pane flex h-[38%] min-h-[200px] flex-none flex-col overflow-hidden">
            {consoleBody}
          </div>
        </section>
      </div>
    </div>
  );
}

