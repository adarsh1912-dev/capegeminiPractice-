import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  GRID_COLS, GRID_ROWS, ROUNDS, gradeRecall, makeDistraction, makeDotSequence,
  type Cell, type Distraction,
} from './engine';
import { DistractionPrompt, YesNoButtons } from './distractions';
import { AonFrame, AonResults, fmtAonClock } from '../../components/AonChrome';
import { useCountdown } from '../../lib/useCountdown';
import { recordSession, type Progress } from '../../lib/storage';

const EXAM_SECONDS = 12 * 60;
const ENCODE_MS_EXAM = 2000;
const DISTRACT_S_EXAM = 8;
const RECALL_S_EXAM = 12;
const SPLASH_MS = 1400;

type Phase = 'tutorial' | 'splash' | 'encode' | 'distract' | 'recall' | 'review' | 'done';

interface Props {
  mode: 'exam' | 'practice';
  onHome: () => void;
  onRecord: (p: Progress) => void;
  progress: Progress;
  resetKey: number;
  backRequest?: number;
}

interface TaskResult {
  trueSeq: Cell[];
  tapped: Cell[];
  correct: number;
  total: number;
  distractCorrect: number;
  distractTotal: number;
}

interface DotPos { x: number; y: number }

/** Deterministic jittered 4x5 field of dot positions, like aon's scattered grid. */
function makePositions(seed: number): DotPos[] {
  let s = seed >>> 0;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const out: DotPos[] = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const jx = (rnd() - 0.5) * 0.5;
      const jy = (rnd() - 0.5) * 0.44;
      out.push({
        x: ((c + 0.5 + jx) / GRID_COLS) * 100,
        y: ((r + 0.5 + jy) / GRID_ROWS) * 100,
      });
    }
  }
  return out;
}

function GridInstructions(props: {
  exam: boolean;
  practiceDots: number;
  setPracticeDots: (n: number) => void;
  practiceSpeed: 'calm' | 'exam';
  setPracticeSpeed: (s: 'calm' | 'exam') => void;
  onStart: () => void;
  onHome: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-5 py-10">
      <div className="w-full max-w-[680px]">
        <button type="button" className="aon-back-page mb-4" onClick={props.onHome} aria-label="Back to home">
          <ArrowLeft size={15} /> Back
        </button>
        <h1 className="text-center text-[26px] font-normal" style={{ color: '#33414f' }}>Working Memory</h1>
        <p className="mb-6 text-center text-sm" style={{ color: '#6c716d' }}>gridChallenge</p>
        <div className="aon-panel rounded-sm p-6">
          <ul className="space-y-3 text-[15px] leading-relaxed" style={{ color: '#3e403d' }}>
            <li><strong>Memorise:</strong> a dot lights up one at a time on the board. Give each dot a short name, like “row 2, column 4”, and keep the order.</li>
            <li><strong>Between dots:</strong> answer a quick question — is the pattern symmetrical, rotated but identical, or is the line equation correct? Press <strong>yes</strong> or <strong>no</strong>.</li>
            <li><strong>Recall:</strong> tap the dots in the exact order they appeared and press <strong>submit</strong>. Tap the last dot again to undo it.</li>
            {props.exam
              ? <li>You have <strong>twelve minutes</strong>: three levels, three tasks per level. Dots per task grow from 3 to 5.</li>
              : <li>Practice is untimed unless you choose exam pace; after each task you can review the true order.</li>}
          </ul>
          {!props.exam && (
            <div className="mt-5 flex flex-wrap gap-5 border-t pt-4" style={{ borderColor: '#d6d9d5' }}>
              <label className="flex items-center gap-2 text-sm" style={{ color: '#3e403d' }}>
                Dots per sequence
                <select
                  className="aon-select"
                  value={props.practiceDots}
                  onChange={(e) => props.setPracticeDots(Number(e.target.value))}
                >
                  {[2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} dots</option>)}
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm" style={{ color: '#3e403d' }}>
                Pace
                <select
                  className="aon-select"
                  value={props.practiceSpeed}
                  onChange={(e) => props.setPracticeSpeed(e.target.value as 'calm' | 'exam')}
                >
                  <option value="calm">Calm</option>
                  <option value="exam">Exam pace</option>
                </select>
              </label>
            </div>
          )}
        </div>
        <div className="mt-7 flex justify-center">
          <button type="button" className="aon-btn min-w-[190px]" onClick={props.onStart}>
            {props.exam ? 'start' : 'start practice'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function GridGame({ mode, onHome, onRecord, progress, resetKey, backRequest = 0 }: Props) {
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
  const [layoutSeed, setLayoutSeed] = useState(1234567);
  const [encodeLeftMs, setEncodeLeftMs] = useState(0);
  const recordedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const splashTimerRef = useRef<number | null>(null);

  const remaining = useCountdown(EXAM_SECONDS, exam && phase !== 'tutorial' && phase !== 'done', () => finishExam());

  const encodeMs = exam || practiceSpeed === 'exam' ? ENCODE_MS_EXAM : 3200;
  const totalTasks = ROUNDS.reduce((a, r) => a + r.tasks, 0);
  const timed = exam || practiceSpeed === 'exam';

  const positions = useMemo(() => makePositions(layoutSeed), [layoutSeed]);

  const clearTimer = () => { if (timerRef.current !== null) { window.clearTimeout(timerRef.current); timerRef.current = null; } };
  const clearSplash = () => { if (splashTimerRef.current !== null) { window.clearTimeout(splashTimerRef.current); splashTimerRef.current = null; } };

  function dotsForRound(r: number) {
    return exam ? ROUNDS[r].dots : practiceDots;
  }

  function startTask(r: number) {
    clearTimer();
    clearSplash();
    const seq = makeDotSequence(GRID_ROWS, GRID_COLS, dotsForRound(r));
    setSequence(seq);
    setLayoutSeed(Math.floor(Math.random() * 1_000_000_000));
    setDotIdx(0);
    setTapped([]);
    setDistractLog([]);
    setLit(null);
    setLastGrade(null);
    setDistraction(null);
    setPhase('encode');
    scheduleEncode(seq, 0);
  }

  function beginRound(r: number) {
    clearTimer();
    clearSplash();
    setRoundIdx(r);
    setTaskIdx(0);
    setSequence([]);
    setTapped([]);
    setDistractLog([]);
    setLit(null);
    setLastGrade(null);
    setDistraction(null);
    setPhase('splash');
    splashTimerRef.current = window.setTimeout(() => {
      splashTimerRef.current = null;
      startTask(r);
    }, SPLASH_MS);
  }

  function scheduleEncode(seq: Cell[], idx: number) {
    clearTimer();
    setLit(seq[idx] ?? null);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setLit(null);
      setDistraction(makeDistraction());
      setPhase('distract');
    }, encodeMs);
  }

  useEffect(() => () => { clearTimer(); clearSplash(); }, []);

  useEffect(() => {
    clearTimer();
    clearSplash();
    setPhase('tutorial'); setRoundIdx(0); setTaskIdx(0); setResults([]); setSequence([]);
    setLit(null); setDistraction(null); setTapped([]); setDistractLog([]); recordedRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, resetKey]);

  // live encode countdown for the Aon-style timer bar
  useEffect(() => {
    if (phase !== 'encode') return;
    const end = performance.now() + encodeMs;
    setEncodeLeftMs(encodeMs);
    const id = window.setInterval(() => {
      const left = Math.max(0, end - performance.now());
      setEncodeLeftMs(left);
      if (left <= 0) window.clearInterval(id);
    }, 80);
    return () => window.clearInterval(id);
  }, [phase, dotIdx, encodeMs]);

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
      beginRound(roundIdx + 1);
    } else {
      finishExam();
    }
  }
  const nextTaskRef = useRef(nextTask);
  nextTaskRef.current = nextTask;

  // exam: auto-advance after a short transition, no feedback shown
  useEffect(() => {
    if (!exam || phase !== 'review') return;
    const id = window.setTimeout(() => nextTaskRef.current(), 900);
    return () => window.clearTimeout(id);
  }, [exam, phase, roundIdx, taskIdx]);

  const handleBack = useCallback(() => {
    if (exam && phase !== 'tutorial' && phase !== 'done') {
      if (!window.confirm('Leave this exam? Your progress in this round will not be saved.')) return;
    }
    clearTimer();
    clearSplash();
    onHome();
  }, [exam, phase, onHome]);

  const backRequestRef = useRef(0);
  useEffect(() => {
    if (backRequest === 0 || backRequest === backRequestRef.current) return;
    backRequestRef.current = backRequest;
    handleBack();
  }, [backRequest, handleBack]);

  function finishExam() {
    clearTimer();
    clearSplash();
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

  let clockText: string;
  let clockFraction: number;
  if (!timed) {
    clockText = 'Practice';
    clockFraction = 0;
  } else if (phase === 'encode') {
    clockText = fmtAonClock(Math.ceil(encodeLeftMs / 1000));
    clockFraction = encodeMs > 0 ? encodeLeftMs / encodeMs : 0;
  } else if (phase === 'distract') {
    clockText = fmtAonClock(distractSecs);
    clockFraction = distractSecs / DISTRACT_S_EXAM;
  } else if (phase === 'recall') {
    clockText = fmtAonClock(recallSecs);
    clockFraction = recallSecs / RECALL_S_EXAM;
  } else {
    clockText = fmtAonClock(remaining);
    clockFraction = remaining / EXAM_SECONDS;
  }

  const startFromTutorial = () => {
    setResults([]);
    setRoundIdx(0);
    setTaskIdx(0);
    recordedRef.current = false;
    beginRound(0);
  };

  if (phase === 'tutorial') {
    return (
      <AonFrame
        title="gridChallenge"
        level={1}
        clock={exam ? fmtAonClock(EXAM_SECONDS) : 'Practice'}
        fraction={exam ? 1 : 0}
        backLabel="Back"
        onBack={onHome}
        onExit={onHome}
      >
        <GridInstructions
          exam={exam}
          practiceDots={practiceDots}
          setPracticeDots={setPracticeDots}
          practiceSpeed={practiceSpeed}
          setPracticeSpeed={setPracticeSpeed}
          onStart={startFromTutorial}
          onHome={onHome}
        />
      </AonFrame>
    );
  }

  if (phase === 'done') {
    const dPct = stats.dTot ? Math.round((stats.dCor / stats.dTot) * 100) : 0;
    return (
      <AonFrame title="gridChallenge" level={roundIdx + 1} clock="00:00" fraction={0} onExit={onHome}>
        <AonResults
          headline={`${stats.pct}% dot recall (${stats.cor}/${stats.tot})`}
          rows={[
            { label: 'Dots recalled in correct order', value: `${stats.cor} / ${stats.tot}` },
            { label: 'Recall accuracy', value: `${stats.pct}%` },
            { label: 'Distraction questions', value: `${stats.dCor} / ${stats.dTot} (${dPct}%)` },
            { label: 'Tasks completed', value: `${results.length} / ${totalTasks}` },
          ]}
          verdict="First-timers typically recall a little over half the dots. Name each dot's position as it lights, answer the question between dots quickly, and rehearse the sequence in order."
          onHome={onHome}
          onAgain={() => { setResults([]); setRoundIdx(0); setTaskIdx(0); recordedRef.current = false; setPhase('tutorial'); }}
          againLabel="play again"
        />
      </AonFrame>
    );
  }

  const splash = phase === 'splash' ? `Level ${roundIdx + 1}` : null;
  const lastTaskOfLevel = taskIdx === ROUNDS[roundIdx].tasks - 1 && roundIdx === ROUNDS.length - 1;

  return (
    <AonFrame
      title="gridChallenge"
      level={roundIdx + 1}
      clock={clockText}
      fraction={clockFraction}
      splash={splash}
      backLabel="Back to Home"
      onBack={handleBack}
      onExit={onHome}
    >
      <div className="flex flex-1 flex-col items-center px-4 pb-8 pt-3 sm:px-8">
        <div
          className="aon-panel relative w-full max-w-[980px]"
          style={{ height: 'clamp(380px, 58vh, 540px)' }}
          aria-label="Grid Challenge board"
        >
          {phase === 'distract' && distraction ? (
            <div className="flex h-full flex-col px-4 py-4">
              <DistractionPrompt d={distraction} />
            </div>
          ) : (
            <>
              {phase === 'recall' && (
                <div className="absolute inset-x-0 top-3 px-4 text-center text-[17px]" style={{ color: '#3e403d' }}>
                  Where on the grid and in which order did the dots appear?
                </div>
              )}
              <div className="absolute inset-x-0 bottom-3 top-[52px]">
                {positions.map((p, i) => {
                  const r = Math.floor(i / GRID_COLS);
                  const c = i % GRID_COLS;
                  const cell = { r, c };
                  const isLit = lit?.r === r && lit?.c === c;
                  const tIdx = tapped.findIndex((s) => s.r === r && s.c === c);
                  const canTap = phase === 'recall';
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={!canTap}
                      onClick={() => toggleTap(cell)}
                      className={`aon-grid-dot${isLit ? ' is-lit' : ''}${tIdx >= 0 ? ' is-tapped' : ''}`}
                      style={{
                        left: `${p.x}%`,
                        top: `${p.y}%`,
                        width: 'clamp(24px, 4.4%, 40px)',
                        aspectRatio: '1 / 1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 'clamp(13px, 1.8vw, 17px)',
                        fontWeight: 500,
                      }}
                      aria-label={`row ${r + 1} column ${c + 1}${tIdx >= 0 ? `, selected ${tIdx + 1}` : ''}`}
                    >
                      {tIdx >= 0 ? tIdx + 1 : ''}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {phase === 'distract' && distraction && (
          <YesNoButtons onAnswer={answerDistraction} />
        )}

        {phase === 'recall' && (
          <div className="mt-4 flex flex-col items-center gap-2">
            <button
              type="button"
              className="aon-btn min-w-[132px]"
              onClick={submitRecall}
              disabled={tapped.length === 0}
            >
              submit
            </button>
            <p className="text-xs" style={{ color: '#8b908c' }}>Tap the last dot again to undo it.</p>
          </div>
        )}

        {phase === 'review' && exam && (
          <div className="mt-4 text-sm" style={{ color: '#6c716d' }}>Task complete</div>
        )}

        {phase === 'review' && !exam && lastGrade && (
          <div className="mt-4 flex w-full max-w-[980px] flex-col items-center gap-2">
            <div className="text-[15px]" style={{ color: '#3e403d' }}>
              {lastGrade.correct}/{lastGrade.total} dots correct · questions {lastGrade.distractCorrect}/{lastGrade.distractTotal}
            </div>
            <div className="text-xs" style={{ color: '#6c716d' }}>
              True order: {lastGrade.trueSeq.map((s, i) => `${i + 1}→r${s.r + 1}c${s.c + 1}`).join('  ')}
            </div>
            <div className="mt-1 flex gap-3">
              <button type="button" className="aon-btn" onClick={nextTask}>
                {lastTaskOfLevel ? 'see results' : 'next task'}
              </button>
              <button type="button" className="aon-btn aon-btn-alt" onClick={() => startTask(roundIdx)}>
                retry
              </button>
            </div>
          </div>
        )}
      </div>
    </AonFrame>
  );
}
