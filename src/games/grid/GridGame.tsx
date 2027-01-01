import { useEffect, useMemo, useRef, useState } from 'react';
import { Brain, Check, Eye, RotateCcw, Send } from 'lucide-react';
import {
  GRID_SIZE, ROUNDS, gradeRecall, makeDistraction, makeDotSequence,
  type Cell, type Distraction,
} from './engine';
import { DistractionPrompt, YesNoButtons } from './distractions';
import { TopBar, Tutorial, ResultsScreen } from '../../components/chrome';
import { useCountdown } from '../../lib/useCountdown';
import { recordSession, type Progress } from '../../lib/storage';

const EXAM_SECONDS = 12 * 60;
const ENCODE_MS_EXAM = 2000;
const DISTRACT_S_EXAM = 8;
const RECALL_S_EXAM = 12;

type Phase = 'tutorial' | 'encode' | 'distract' | 'recall' | 'review' | 'done';

interface Props {
  mode: 'exam' | 'practice';
  onHome: () => void;
  onRecord: (p: Progress) => void;
  progress: Progress;
  resetKey: number;
}

interface TaskResult {
  trueSeq: Cell[];
  tapped: Cell[];
  correct: number;
  total: number;
  distractCorrect: number;
  distractTotal: number;
}

export default function GridGame({ mode, onHome, onRecord, progress, resetKey }: Props) {
  const exam = mode === 'exam';
  const [phase, setPhase] = useState<Phase>('tutorial');
  const [roundIdx, setRoundIdx] = useState(0);
  const [taskIdx, setTaskIdx] = useState(0);
  const [sequence, setSequence] = useState<Cell[]>([]);
  const [dotIdx, setDotIdx] = useState(0);
  const [lit, setLit] = useState<Cell | null>(null);
  const [distraction, setDistraction] = useState<Distraction | null>(null);
  const [distractLog, setDistractLog] = useState<boolean[]>([]);
  const [tapped, setTapped] = useState<Cell[]>([]);
  const [results, setResults] = useState<TaskResult[]>([]);
  const [lastGrade, setLastGrade] = useState<TaskResult | null>(null);
  const [practiceDots, setPracticeDots] = useState(4);
  const [practiceSpeed, setPracticeSpeed] = useState<'calm' | 'exam'>('calm');
  const recordedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const remaining = useCountdown(EXAM_SECONDS, exam && phase !== 'tutorial' && phase !== 'done', () => finishExam());

  const encodeMs = exam || practiceSpeed === 'exam' ? ENCODE_MS_EXAM : 3200;
  const totalTasks = ROUNDS.reduce((a, r) => a + r.tasks, 0);
  const taskNumber = ROUNDS.slice(0, roundIdx).reduce((a, r) => a + r.tasks, 0) + taskIdx + 1;
  const timed = exam || practiceSpeed === 'exam';

  const clearTimer = () => { if (timerRef.current) { window.clearTimeout(timerRef.current); timerRef.current = null; } };

  function dotsForRound(r: number) {
    return exam ? ROUNDS[r].dots : practiceDots;
  }

  function startTask(r: number) {
    clearTimer();
    const seq = makeDotSequence(GRID_SIZE, dotsForRound(r));
    setSequence(seq);
    setDotIdx(0);
    setTapped([]);
    setDistractLog([]);
    setLit(null);
    setLastGrade(null);
    setPhase('encode');
    scheduleEncode(seq, 0);
  }

  function scheduleEncode(seq: Cell[], idx: number) {
    clearTimer();
    setLit(seq[idx] ?? null);
    timerRef.current = window.setTimeout(() => {
      setLit(null);
      const d = makeDistraction();
      setDistraction(d);
      setPhase('distract');
    }, encodeMs);
  }

  useEffect(() => () => clearTimer(), []);

  useEffect(() => {
    setPhase('tutorial'); setRoundIdx(0); setTaskIdx(0); setResults([]); setSequence([]);
    setLit(null); setDistraction(null); setTapped([]); setDistractLog([]); recordedRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, resetKey]);

  function answerDistraction(yes: boolean) {
    clearTimer();
    if (!distraction) return;
    const correct = yes === distraction.answerYes;
    setDistractLog((log) => [...log, correct]);
    if (dotIdx + 1 >= sequence.length) {
      setPhase('recall');
      setTapped([]);
    } else {
      const next = dotIdx + 1;
      setDotIdx(next);
      setPhase('encode');
      scheduleEncode(sequence, next);
    }
    setDistraction(null);
  }

  // distract auto-timeout (exam pace)
  const distractSecs = useCountdown(timed ? DISTRACT_S_EXAM : 0, timed && phase === 'distract', () => {
    // timeout counts as unanswered/wrong
    setDistractLog((log) => [...log, false]);
    if (dotIdx + 1 >= sequence.length) { setPhase('recall'); setTapped([]); }
    else { const n = dotIdx + 1; setDotIdx(n); setPhase('encode'); scheduleEncode(sequence, n); }
    setDistraction(null);
  });

  // recall auto-submit
  const recallSecs = useCountdown(timed ? RECALL_S_EXAM : 0, timed && phase === 'recall', () => submitRecall());

  function submitRecall() {
    clearTimer();
    const grade = gradeRecall(sequence, tapped);
    const distractCorrect = distractLog.filter(Boolean).length;
    const result: TaskResult = {
      trueSeq: sequence, tapped, correct: grade.correct, total: grade.total,
      distractCorrect, distractTotal: distractLog.length,
    };
    setResults((rs) => [...rs, result]);
    setLastGrade(result);
    setLit(null);
    setPhase('review');
  }

  function nextTask() {
    clearTimer();
    const totalTasksInRound = ROUNDS[roundIdx].tasks;
    if (taskIdx + 1 < totalTasksInRound) {
      const nt = taskIdx + 1;
      setTaskIdx(nt);
      startTask(roundIdx);
    } else if (roundIdx + 1 < ROUNDS.length) {
      const nr = roundIdx + 1;
      setRoundIdx(nr); setTaskIdx(0);
      startTask(nr);
    } else {
      finishExam();
    }
  }

  function finishExam() {
    clearTimer();
    setPhase('done');
    if (!recordedRef.current) {
      recordedRef.current = true;
      const tot = results.reduce((a, r) => a + r.total, 0);
      const cor = results.reduce((a, r) => a + r.correct, 0);
      const pct = tot ? Math.round((cor / tot) * 100) : 0;
      onRecord(recordSession(progress, {
        game: 'grid', mode,
        summary: `${cor}/${tot} dots · ${pct}% recall`,
        scorePercent: pct,
      }));
    }
  }

  function toggleTap(cell: Cell) {
    if (phase !== 'recall') return;
    setTapped((ts) => {
      const last = ts[ts.length - 1];
      if (last && last.r === cell.r && last.c === cell.c) return ts.slice(0, -1);
      if (ts.some((t) => t.r === cell.r && t.c === cell.c)) return ts;
      return [...ts, cell];
    });
  }

  const stats = useMemo(() => {
    const tot = results.reduce((a, r) => a + r.total, 0);
    const cor = results.reduce((a, r) => a + r.correct, 0);
    const dTot = results.reduce((a, r) => a + r.distractTotal, 0);
    const dCor = results.reduce((a, r) => a + r.distractCorrect, 0);
    return { tot, cor, dTot, dCor, pct: tot ? Math.round((cor / tot) * 100) : 0 };
  }, [results]);

  const tally = exam ? (
    <span className="chip tnum !text-sm">Task {Math.min(taskNumber, totalTasks)}/{totalTasks} · Dots {stats.cor}/{stats.tot}</span>
  ) : (
    <span className="chip !text-sm">Practice · Dot {Math.min(dotIdx + 1, Math.max(sequence.length, 1))}/{sequence.length || '—'}</span>
  );

  if (phase === 'done') {
    const dPct = stats.dTot ? Math.round((stats.dCor / stats.dTot) * 100) : 0;
    return (
      <div>
        <TopBar title="Grid Challenge" modeLabel={exam ? 'Exam · 12 minutes' : 'Practice'} tally={tally} onHome={onHome} />
        <ResultsScreen
          title="Grid Challenge complete"
          headline={`${stats.pct}% dot recall (${stats.cor}/${stats.tot})`}
          rows={[
            { label: 'Dots recalled in correct order', value: `${stats.cor} / ${stats.tot}` },
            { label: 'Recall accuracy', value: `${stats.pct}%` },
            { label: 'Distraction questions', value: `${stats.dCor} / ${stats.dTot} (${dPct}%)` },
            { label: 'Tasks completed', value: `${results.length} / ${totalTasks}` },
          ]}
          verdict="First-timers typically recall a little over half the dots — beating 50% is a strong start, and repeated attempts push recall toward 80%. Name each dot's position out loud as it lights ('row 3, column 1'), answer the distraction fast, and rehearse the sequence during recall."
          onHome={onHome}
          onAgain={() => { setResults([]); setRoundIdx(0); setTaskIdx(0); recordedRef.current = false; setPhase('tutorial'); }}
          againLabel="Play again"
        />
      </div>
    );
  }

  const showPath = phase === 'review' && !exam && lastGrade;
  const pathIndex = (cell: Cell) => (showPath ? lastGrade!.trueSeq.findIndex((s) => s.r === cell.r && s.c === cell.c) : -1);
  const tappedIndex = (cell: Cell) => tapped.findIndex((s) => s.r === cell.r && s.c === cell.c);

  return (
    <div>
      <TopBar
        title="Grid Challenge" modeLabel={exam ? 'Exam · 12 minutes' : 'Practice'}
        secondsLeft={exam ? remaining : undefined} totalSeconds={exam ? EXAM_SECONDS : undefined}
        tally={tally} onHome={onHome}
      />

      {phase === 'tutorial' && (
        <Tutorial
          title="How Grid Challenge works"
          cta={exam ? "I'm ready — start" : 'Start practice'}
          onStart={() => { setResults([]); setRoundIdx(0); setTaskIdx(0); recordedRef.current = false; startTask(0); }}
        >
          <p><strong>1. Memorise:</strong> a dot lights up one at a time. Say its position out loud — “row 3, column 1” — and picture the dots joining into <strong>one path</strong>.</p>
          <p><strong>2. Distraction:</strong> after each dot, answer a quick Yes/No question (symmetry, rotation, or pattern maths). Answer fast and move on — dwelling wipes the sequence.</p>
          <p><strong>3. Recall:</strong> tap the cells in the exact order they appeared. Tap the last dot again to undo. Submit before the timer ends.</p>
          {exam ? (
            <p><strong>12 minutes · 3 rounds · 9 tasks.</strong> Dots per sequence grow from 3 → 4 → 5. In the real test the first-timers' bar is “a little over half the dots” — beat it.</p>
          ) : (
            <>
              <p>Practice is relaxed: longer encode time, no phase timers (unless you pick Exam pace), and after each task you'll see the true path drawn on the grid.</p>
              <div className="flex flex-wrap gap-4 pt-1">
                <label className="text-sm font-semibold">
                  Dots per sequence
                  <select value={practiceDots} onChange={(e) => setPracticeDots(Number(e.target.value))} className="mt-1 block rounded-lg border px-2 py-2" style={{ borderColor: 'var(--line)' }}>
                    {[2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} dots</option>)}
                  </select>
                </label>
                <label className="text-sm font-semibold">
                  Pace
                  <select value={practiceSpeed} onChange={(e) => setPracticeSpeed(e.target.value as 'calm' | 'exam')} className="mt-1 block rounded-lg border px-2 py-2" style={{ borderColor: 'var(--line)' }}>
                    <option value="calm">Calm (no phase timers)</option>
                    <option value="exam">Exam pace (timed phases)</option>
                  </select>
                </label>
              </div>
            </>
          )}
        </Tutorial>
      )}

      <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="chip !text-sm">Round {roundIdx + 1} / {ROUNDS.length}</span>
          <span className="chip tnum !text-sm">Task {Math.min(taskNumber, totalTasks)} / {totalTasks}</span>
          <span className="chip !text-sm">Dots to remember: <strong style={{ color: 'var(--fg)' }}>{sequence.length || dotsForRound(roundIdx)}</strong></span>
          {phase === 'distract' && timed && <span className="chip tnum !text-sm" style={{ color: 'var(--warn)' }}>Answer in {distractSecs}s</span>}
          {phase === 'recall' && timed && <span className="chip tnum !text-sm" style={{ color: 'var(--warn)' }}>Recall in {recallSecs}s</span>}
          {phase === 'encode' && <span className="chip !text-sm" style={{ color: 'var(--good)' }}><Eye size={14} /> Watch &amp; name the dot</span>}
          {phase === 'recall' && <span className="chip !text-sm" style={{ color: 'var(--fg)' }}>Tap in order: {tapped.length}/{sequence.length}</span>}
        </div>

        <div className="flex flex-col items-center gap-5 lg:flex-row lg:items-start lg:justify-center">
          {/* Grid board */}
          <div className="board-panel w-full max-w-[480px] p-3 sm:p-4" aria-label="Grid Challenge dot board">
            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0,1fr))` }}>
              {Array.from({ length: GRID_SIZE }).map((_, r) =>
                Array.from({ length: GRID_SIZE }).map((_, c) => {
                  const cell = { r, c };
                  const isLit = lit?.r === r && lit?.c === c;
                  const tIdx = phase === 'recall' ? tappedIndex(cell) : -1;
                  const pIdx = pathIndex(cell);
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      disabled={phase !== 'recall'}
                      onClick={() => toggleTap(cell)}
                      aria-label={`row ${r + 1} column ${c + 1}${tIdx >= 0 ? `, selected ${tIdx + 1}` : ''}`}
                      className="relative aspect-square rounded-xl transition-transform"
                      style={{
                        background: showPath && pIdx >= 0 ? 'var(--surface-2)' : 'var(--surface-2)',
                        border: showPath && pIdx >= 0 ? '2px solid var(--warn)' : '1px solid var(--line)',
                        cursor: phase === 'recall' ? 'pointer' : 'default',
                      }}
                    >
                      {isLit && (
                        <span className="pulse-dot absolute inset-[22%] rounded-full shadow-lg" style={{ background: 'radial-gradient(circle at 35% 30%, #fb7185, var(--accent) 65%)' }} />
                      )}
                      {phase === 'recall' && tIdx >= 0 && (
                        <span className="pop-in absolute inset-[16%] flex items-center justify-center rounded-full text-base font-extrabold text-white sm:text-lg" style={{ background: 'var(--accent)' }}>
                          {tIdx + 1}
                        </span>
                      )}
                      {showPath && pIdx >= 0 && (
                        <span className="absolute inset-[16%] flex items-center justify-center rounded-full text-base font-extrabold sm:text-lg" style={{ background: 'var(--warn)', color: '#1c1917' }}>
                          {pIdx + 1}
                        </span>
                      )}
                    </button>
                  );
                }),
              )}
            </div>
            {phase === 'recall' && (
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-sm" style={{ color: 'var(--muted)' }}>Tap the last dot again to undo it.</span>
                <button className="btn btn-primary !py-2" onClick={submitRecall} disabled={tapped.length === 0}>
                  <Send size={16} /> Submit{timerHint(timed, recallSecs)}
                </button>
              </div>
            )}
          </div>

          {/* Side panel */}
          <div className="flex w-full max-w-[480px] flex-col gap-4 lg:w-80">
            {phase === 'encode' && (
              <div className="paper pop-in p-5 text-center">
                <Brain size={28} className="mx-auto mb-2" style={{ color: 'var(--accent)' }} />
                <p className="font-bold" style={{ color: 'var(--ink)' }}>Memorise dot {dotIdx + 1} of {sequence.length}</p>
                <p className="mt-1 text-sm" style={{ color: '#78716c' }}>Say it out loud: “row {lit ? lit.r + 1 : '–'}, column {lit ? lit.c + 1 : '–'}”. Then picture it joining the path.</p>
              </div>
            )}

            {phase === 'distract' && distraction && (
              <div className="paper pop-in p-5">
                <div className="mb-2 text-center text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--accent)' }}>
                  Distraction {dotIdx + 1}/{sequence.length}{timed ? ` · ${distractSecs}s` : ''}
                </div>
                <DistractionPrompt d={distraction} />
                <YesNoButtons onAnswer={answerDistraction} />
                <p className="mt-3 text-center text-xs" style={{ color: '#78716c' }}>Yes is on the left, No on the right — just like the real test. Don't dwell!</p>
              </div>
            )}

            {phase === 'recall' && (
              <div className="card p-5">
                <p className="font-bold">Now tap the dots in order</p>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                  Replay the path in your head, then tap each cell. Numbers show your tap order so far.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tapped.map((t, i) => (
                    <span key={i} className="chip !text-xs" style={{ color: 'var(--fg)' }}>{i + 1}. r{t.r + 1}c{t.c + 1}</span>
                  ))}
                  {tapped.length === 0 && <span className="text-sm" style={{ color: 'var(--muted)' }}>Nothing tapped yet.</span>}
                </div>
              </div>
            )}

            {phase === 'review' && lastGrade && (
              <div className="card pop-in p-5">
                <p className="flex items-center gap-2 font-bold">
                  <Check size={18} style={{ color: 'var(--good)' }} /> {lastGrade.correct}/{lastGrade.total} dots correct
                </p>
                <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
                  Distractions: {lastGrade.distractCorrect}/{lastGrade.distractTotal} right.
                </p>
                {!exam && (
                  <>
                    <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                      The amber numbers show the <strong style={{ color: 'var(--fg)' }}>true path</strong>: {lastGrade.trueSeq.map((s, i) => `${i + 1}→r${s.r + 1}c${s.c + 1}`).join('  ')}.
                      Your taps: {lastGrade.tapped.length ? lastGrade.tapped.map((s, i) => `${i + 1}→r${s.r + 1}c${s.c + 1}`).join('  ') : 'none'}.
                    </p>
                    <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                      Coach tip: store the dots as one named route (“top-right, middle, bottom-left…”), not coordinates. Rehearse it silently during each distraction.
                    </p>
                  </>
                )}
                <button className="btn btn-primary mt-4 w-full" onClick={nextTask}>
                  {roundIdx === ROUNDS.length - 1 && taskIdx === ROUNDS[roundIdx].tasks - 1 ? 'See results' : 'Next task'}
                </button>
                {!exam && (
                  <button className="btn btn-ghost mt-2 w-full" onClick={() => startTask(roundIdx)}>
                    <RotateCcw size={16} /> Retry this task
                  </button>
                )}
              </div>
            )}

            {(phase === 'tutorial') && (
              <div className="card p-5 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                <p className="font-semibold" style={{ color: 'var(--fg)' }}>What this trains</p>
                Working memory under interference — holding a sequence while your brain is busy with something else. That's the whole game.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function timerHint(timed: boolean, secs: number) {
  return timed ? ` (${secs}s)` : '';
}
