import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Flag, HelpCircle, Lightbulb, Play,
  RotateCcw, SkipForward, Undo2,
} from 'lucide-react';
import {
  applySlide, generateBoard, isSolved, maxSteps, SEED_BOARD, solveBoard, TIERS,
  type BoardState, type Dir, type GeneratedBoard,
} from './engine';
import { TopBar, Tutorial, ResultsScreen } from '../../components/chrome';
import { useCountdown } from '../../lib/useCountdown';
import { recordSession, type Progress } from '../../lib/storage';

const EXAM_SECONDS = 6 * 60;

interface Props {
  mode: 'exam' | 'practice';
  onHome: () => void;
  onRecord: (p: Progress) => void;
  progress: Progress;
  resetKey: number;
}

interface HistEntry { state: BoardState; moves: number; lastPiece: string | null; lastDir: Dir | null }

export default function MotionGame({ mode, onHome, onRecord, progress, resetKey }: Props) {
  const exam = mode === 'exam';
  const [phase, setPhase] = useState<'tutorial' | 'playing' | 'done'>('tutorial');
  const [gen, setGen] = useState<GeneratedBoard | null>(null);
  const [state, setState] = useState<BoardState | null>(null);
  const [moves, setMoves] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [history, setHistory] = useState<HistEntry[]>([]);
  const [tier, setTier] = useState(0);
  const [level, setLevel] = useState(1);
  const [solvedCount, setSolvedCount] = useState(0);
  const [creditSum, setCreditSum] = useState(0);
  const [skipped, setSkipped] = useState(0);
  const [lastSolve, setLastSolve] = useState<{ moves: number; optimal: number; credit: number } | null>(null);
  const [hintSlide, setHintSlide] = useState<string | null>(null);
  const [showSolution, setShowSolution] = useState<null | { idx: number }>(null);
  const [solState, setSolState] = useState<BoardState | null>(null);
  const trackRef = useRef<{ lastPiece: string | null; lastDir: Dir | null }>({ lastPiece: null, lastDir: null });
  const boardRef = useRef<HTMLDivElement>(null);
  const genInFlight = useRef(false);

  const remaining = useCountdown(EXAM_SECONDS, exam && phase === 'playing', () => finish());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const finishRef = useRef(finish); finishRef.current = finish;

  function finish() {
    setPhase('done');
    const avg = solvedCount > 0 ? Math.round((creditSum / solvedCount) * 100) : 0;
    onRecord(recordSession(progress, {
      game: 'motion', mode,
      summary: `${solvedCount} solved · level ${level} · ${avg}% efficiency`,
      scorePercent: avg,
    }));
  }

  const loadBoard = useCallback((t: number) => {
    if (genInFlight.current) return;
    genInFlight.current = true;
    // generation is synchronous but can take a moment on hard tiers; yield once
    setTimeout(() => {
      try {
        const g = t === -1 ? { board: SEED_BOARD, optimal: 3, solution: solveBoard(SEED_BOARD)!.slides } : generateBoard(t);
        setGen(g);
        setState(g.board);
        setMoves(0); setSelected(null); setHistory([]); setLastSolve(null);
        setHintSlide(null); setShowSolution(null); setSolState(null);
        trackRef.current = { lastPiece: null, lastDir: null };
      } finally { genInFlight.current = false; }
    }, 10);
  }, []);

  useEffect(() => {
    setPhase('tutorial'); setTier(0); setLevel(1);
    setSolvedCount(0); setCreditSum(0); setSkipped(0); setGen(null); setState(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, resetKey]);

  const startPlaying = () => {
    setPhase('playing');
    loadBoard(exam ? 0 : -1); // practice opens on the known seed board
  };

  const commitSlide = useCallback((pieceId: string, dir: Dir, steps: number, pushHistory = true) => {
    if (!state || showSolution) return;
    const max = maxSteps(state, pieceId, dir);
    const s = Math.min(steps, max);
    if (s <= 0) return;
    if (pushHistory) setHistory((h) => [...h, { state, moves, lastPiece: trackRef.current.lastPiece, lastDir: trackRef.current.lastDir }]);
    const sameSlide = trackRef.current.lastPiece === pieceId && trackRef.current.lastDir === dir;
    const ns = applySlide(state, pieceId, dir, s);
    setState(ns);
    if (!sameSlide) setMoves((m) => m + 1);
    trackRef.current = { lastPiece: pieceId, lastDir: dir };
    setHintSlide(null);
    if (isSolved(ns) && gen) {
      const finalMoves = sameSlide ? moves : moves + 1;
      const credit = gen.optimal > 0 ? gen.optimal / Math.max(finalMoves, 1) : 1;
      setLastSolve({ moves: finalMoves, optimal: gen.optimal, credit });
      if (exam) {
        setSolvedCount((c) => c + 1);
        setCreditSum((c) => c + credit);
        setLevel((l) => l + 1);
        window.setTimeout(() => { setTier((t) => Math.min(TIERS.length - 1, t + 1)); }, 0);
      }
    }
  }, [state, moves, gen, exam, showSolution]);

  useEffect(() => {
    if (exam && lastSolve && phase === 'playing' && solvedCount >= 0) {
      const id = window.setTimeout(() => loadBoard(Math.min(TIERS.length - 1, tier + 1)), 1100);
      return () => window.clearTimeout(id);
    }
    // practice: on solve we just show feedback; Next button loads a generated board
  }, [lastSolve, exam, phase, tier, loadBoard, solvedCount]);

  const applySteps1 = (pieceId: string, dir: Dir) => commitSlide(pieceId, dir, 1);

  /* ---------- pointer drag ---------- */
  const dragRef = useRef<{ pieceId: string; startX: number; startY: number; active: boolean } | null>(null);
  const onPointerDown = (e: React.PointerEvent, pieceId: string) => {
    if (phase !== 'playing' || lastSolve || showSolution) return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    dragRef.current = { pieceId, startX: e.clientX, startY: e.clientY, active: false };
    setSelected(pieceId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || !state) return;
    const dx = e.clientX - d.startX, dy = e.clientY - d.startY;
    if (!d.active && Math.hypot(dx, dy) > 14) d.active = true;
    if (!d.active) return;
    const cell = (boardRef.current?.clientWidth ?? 400) / state.cols;
    const dir: Dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    const dist = Math.abs(dx) > Math.abs(dy) ? Math.abs(dx) : Math.abs(dy);
    const steps = Math.floor(dist / cell);
    if (steps >= 1) {
      // step cell-by-cell so repeated same-direction drag counts as one move
      commitSlide(d.pieceId, dir, 1);
      d.startX = e.clientX; d.startY = e.clientY;
    }
  };
  const onPointerUp = () => { dragRef.current = null; };

  /* ---------- keyboard ---------- */
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (!selected || lastSolve || showSolution) return;
      const map: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
      const dir = map[e.key];
      if (!dir) return;
      e.preventDefault();
      applySteps1(selected, dir);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, selected, lastSolve, showSolution, state]); // eslint-disable-line

  const undo = () => {
    if (!history.length || lastSolve || showSolution) return;
    const prev = history[history.length - 1];
    setHistory(history.slice(0, -1));
    setState(prev.state); setMoves(prev.moves);
    trackRef.current = { lastPiece: prev.lastPiece, lastDir: prev.lastDir };
  };

  const resetBoard = () => {
    if (!gen) return;
    setState(gen.board); setMoves(0); setHistory([]); setLastSolve(null); setHintSlide(null);
    trackRef.current = { lastPiece: null, lastDir: null };
  };

  const showHint = () => {
    if (!state || !gen || lastSolve || showSolution) return;
    const sol = solveBoard(state);
    if (sol && sol.slides.length) {
      const s = sol.slides[0];
      setHintSlide(s.pieceId === 'ball' ? 'ball' : `${s.pieceId}-${s.dir}`);
      setSelected(s.pieceId);
      window.setTimeout(() => setHintSlide(null), 2200);
    }
  };

  const skip = () => {
    if (exam) {
      setSkipped((s) => s + 1);
      const nt = Math.max(0, tier - 1);
      setTier(nt);
      loadBoard(nt);
    } else {
      loadBoard(Math.min(TIERS.length - 1, tier + 1));
    }
  };

  const nextPractice = () => { setTier((t) => Math.min(TIERS.length - 1, t + 1)); loadBoard(Math.min(TIERS.length - 1, tier + 1)); };

  /* ---------- solution replay ---------- */
  const startSolution = () => {
    if (!gen) return;
    setShowSolution({ idx: 0 });
    setSolState(gen.board);
  };
  useEffect(() => {
    if (!showSolution || !gen) return;
    if (showSolution.idx >= gen.solution.length) {
      const id = window.setTimeout(() => setShowSolution(null), 1400);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => {
      const s = gen.solution[showSolution.idx];
      setSolState((st) => (st ? applySlide(st, s.pieceId, s.dir, Math.max(Math.abs(s.to.r - s.from.r), Math.abs(s.to.c - s.from.c))) : st));
      setShowSolution({ idx: showSolution.idx + 1 });
    }, 900);
    return () => window.clearTimeout(id);
  }, [showSolution, gen]);

  const viewState = showSolution && solState ? solState : state;
  const optimalLeft = useMemo(() => (gen ? gen.optimal : 0), [gen]);
  const avgCredit = solvedCount > 0 ? Math.round((creditSum / solvedCount) * 100) : 0;

  /* ---------- cell helpers ---------- */
  const blockAt = (r: number, c: number) => viewState?.blocks.find((b) => r >= b.r && r < b.r + b.h && c >= b.c && c < b.c + b.w);
  const rockAt = (r: number, c: number) => !!viewState?.rocks.some((x) => x.r === r && x.c === c);

  const tally = exam ? (
    <span className="chip !text-sm">
      <Flag size={15} style={{ color: 'var(--warn)' }} /> Lv {level} · Solved {solvedCount} · {avgCredit}%
    </span>
  ) : (
    <span className="chip !text-sm">Practice · untimed</span>
  );

  if (phase === 'done') {
    return (
      <div>
        <TopBar title="Motion Challenge" modeLabel="Exam · 6 minutes" tally={tally} onHome={onHome} />
        <ResultsScreen
          title="Motion Challenge complete"
          headline={`${solvedCount} board${solvedCount === 1 ? '' : 's'} solved`}
          rows={[
            { label: 'Highest level reached', value: `Level ${level}` },
            { label: 'Boards solved', value: String(solvedCount) },
            { label: 'Boards skipped', value: String(skipped) },
            { label: 'Avg. efficiency (optimal ÷ your moves)', value: `${avgCredit}%` },
          ]}
          verdict="Efficiency is the score: solving in the optimal number of slides earns 100%. Plan the whole route before your first move — work backwards from the hole, and touch only blocks that sit on the ball's path."
          onHome={onHome}
          onAgain={() => { setPhase('tutorial'); setSolvedCount(0); setCreditSum(0); setLevel(1); setTier(0); setSkipped(0); }}
          againLabel="Play again"
        />
      </div>
    );
  }

  return (
    <div>
      <TopBar
        title="Motion Challenge" modeLabel={exam ? 'Exam · 6 minutes' : 'Practice · untimed'}
        secondsLeft={exam ? remaining : undefined} totalSeconds={exam ? EXAM_SECONDS : undefined}
        tally={tally} onHome={onHome}
      />

      {phase === 'tutorial' && (
        <Tutorial title="How Motion Challenge works" cta="Start — clock begins" onStart={startPlaying}>
          <p><strong>Goal:</strong> slide the <strong>red ball</strong> into the <strong>ringed hole</strong> in as few moves as possible.</p>
          <p>Drag any piece, or tap it and use the arrows / arrow keys. One straight slide counts as <strong>one move</strong>, however far it goes. Grey rocks never move.</p>
          <p><strong>Plan first:</strong> trace the ball's route to the hole, find every block on it, and work out the order to move them — backwards from the hole. Exploratory slides cost points.</p>
          {exam ? (
            <p>You have <strong>6 minutes</strong>. Solving raises the level; <strong>Skip</strong> drops a level and that board is gone for good. New boards until time runs out.</p>
          ) : (
            <p>Practice is untimed. You get <strong>Undo</strong>, a <strong>Hint</strong> (next optimal slide), and a <strong>solution replay</strong> after you solve. Start on the example board, then hit Next for harder ones.</p>
          )}
        </Tutorial>
      )}

      <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="chip tnum !text-sm">Moves <strong style={{ color: 'var(--fg)' }}>{moves}</strong></span>
          <span className="chip tnum !text-sm">Optimal <strong style={{ color: 'var(--fg)' }}>{optimalLeft}</strong></span>
          {gen && <span className="chip !text-sm">Tier {tier + 1} / {TIERS.length}</span>}
          {import.meta.env.DEV && gen && <span className="chip !text-sm">DEV seed optimal {gen.optimal}</span>}
          <div className="ml-auto flex flex-wrap gap-2">
            {!exam && (
              <>
                <button className="btn btn-ghost !py-2 text-sm" onClick={undo} disabled={!history.length}><Undo2 size={16} /> Undo</button>
                <button className="btn btn-ghost !py-2 text-sm" onClick={resetBoard}><RotateCcw size={16} /> Reset</button>
                <button className="btn btn-ghost !py-2 text-sm" onClick={showHint} disabled={!!lastSolve}><Lightbulb size={16} /> Hint</button>
                {lastSolve && <button className="btn btn-good !py-2 text-sm" onClick={startSolution}><Play size={16} /> Watch solution</button>}
              </>
            )}
            <button className="btn btn-ghost !py-2 text-sm" onClick={skip}><SkipForward size={16} /> {exam ? 'Skip board' : 'Next board'}</button>
          </div>
        </div>

        {lastSolve && !showSolution && (
          <div className="pop-in mb-4 rounded-xl px-4 py-3 text-center font-semibold" style={{ background: 'var(--good-dark)', color: '#fff' }}>
            Solved in {lastSolve.moves} moves (optimal {lastSolve.optimal}) — {Math.round(lastSolve.credit * 100)}% efficiency
            {!exam && <> · <button className="underline" onClick={nextPractice}>Next board →</button></>}
          </div>
        )}
        {showSolution && (
          <div className="mb-4 rounded-xl px-4 py-3 text-center font-semibold" style={{ background: 'var(--surface-2)' }}>
            Optimal solution — step {Math.min(showSolution.idx + 1, gen?.solution.length ?? 0)} of {gen?.solution.length}
          </div>
        )}

        {!state ? (
          <div className="board-panel mx-auto flex max-w-md items-center justify-center p-16 text-sm" style={{ color: 'var(--muted)' }}>
            Dealing your board…
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5 lg:flex-row lg:items-start lg:justify-center">
            <div
              ref={boardRef}
              className="board-panel relative w-full max-w-[560px] touch-none select-none p-3 sm:p-4"
              onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerLeave={onPointerUp}
              role="grid" aria-label="Motion Challenge board"
            >
              <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${viewState!.cols}, minmax(0,1fr))` }}>
                {Array.from({ length: viewState!.rows }).map((_, r) =>
                  Array.from({ length: viewState!.cols }).map((_, c) => {
                    const block = blockAt(r, c);
                    const isRock = rockAt(r, c);
                    const isHole = viewState!.hole.r === r && viewState!.hole.c === c;
                    const isBall = viewState!.ball.r === r && viewState!.ball.c === c;
                    const isBlockOrigin = !!block && block.r === r && block.c === c;
                    const sel = selected !== null && selected === (block ? block.id : isBall ? 'ball' : null);
                    const hintHere = hintSlide && ((block && (hintSlide === block.id || hintSlide.startsWith(`${block.id}-`))) || (isBall && hintSlide === 'ball'));
                    return (
                      <div
                        key={`${r}-${c}`}
                        className="relative aspect-square rounded-lg"
                        style={{ background: 'var(--surface-2)', outline: hintHere ? '3px solid var(--warn)' : sel ? '3px solid var(--fg)' : 'none', outlineOffset: -3 }}
                        onPointerDown={(e) => {
                          if (block && isBlockOrigin) onPointerDown(e, block.id);
                          else if (isBall) onPointerDown(e, 'ball');
                          else if (block) onPointerDown(e, block.id);
                        }}
                      >
                        {isHole && (
                          <div className="absolute inset-[14%] rounded-full border-4" style={{ borderColor: 'var(--accent)' }} aria-label="hole">
                            <div className="absolute inset-0 flex items-center justify-center text-sm font-black" style={{ color: 'var(--accent)' }}>✕</div>
                          </div>
                        )}
                        {isRock && (
                          <div className="absolute inset-[8%] rounded-md" style={{ background: 'repeating-linear-gradient(45deg,#64748b 0 6px,#475569 6px 12px)' }} aria-label="fixed rock" />
                        )}
                        {block && isBlockOrigin && (
                          <div
                            className="absolute rounded-md border-2 shadow"
                            style={{
                              inset: 0, zIndex: 10, width: `${block.w * 100}%`, height: `${block.h * 100}%`,
                              background: 'var(--paper)', borderColor: 'var(--line)', color: 'var(--ink)',
                              cursor: 'grab', touchAction: 'none',
                            }}
                            aria-label={`movable block ${block.id}`}
                          >
                            <div className="flex h-full w-full items-center justify-center text-[10px] font-bold uppercase tracking-wide opacity-60">block</div>
                          </div>
                        )}
                        {isBall && (
                          <div
                            className="absolute inset-[16%] rounded-full shadow-lg"
                            style={{ background: 'radial-gradient(circle at 35% 30%, #fb7185, var(--accent) 60%, var(--accent-dark))', cursor: 'grab', touchAction: 'none' }}
                            aria-label="ball"
                          >
                            <div className="absolute inset-0 rounded-full ring-2 ring-white/40" />
                          </div>
                        )}
                      </div>
                    );
                  }),
                )}
              </div>
            </div>

            {/* D-pad / controls */}
            <div className="flex w-full max-w-[560px] flex-col items-center gap-3 lg:w-56">
              <div className="card w-full p-4 text-center">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
                  {selected ? `Selected: ${selected === 'ball' ? 'Ball' : 'Block'}` : 'Tap a piece to select it'}
                </div>
                <div className="mx-auto grid w-40 grid-cols-3 gap-2">
                  <span />
                  <button className="btn btn-paper !px-0" disabled={!selected} aria-label="Slide up" onClick={() => selected && applySteps1(selected, 'up')}><ArrowUp size={20} /></button>
                  <span />
                  <button className="btn btn-paper !px-0" disabled={!selected} aria-label="Slide left" onClick={() => selected && applySteps1(selected, 'left')}><ArrowLeft size={20} /></button>
                  <button className="btn btn-ghost !px-0" disabled={!selected} aria-label="Slide as far as possible up" onClick={() => selected && commitSlide(selected, 'up', 99)}><ArrowUp size={15} className="opacity-60" /></button>
                  <button className="btn btn-paper !px-0" disabled={!selected} aria-label="Slide right" onClick={() => selected && applySteps1(selected, 'right')}><ArrowRight size={20} /></button>
                  <span />
                  <button className="btn btn-paper !px-0" disabled={!selected} aria-label="Slide down" onClick={() => selected && applySteps1(selected, 'down')}><ArrowDown size={20} /></button>
                  <span />
                </div>
                <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                  Drag a piece to slide it, or tap then use arrows. Repeated presses in one direction count as one move.
                </p>
              </div>
              <div className="card w-full p-4 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                <div className="mb-1 flex items-center gap-2 font-semibold" style={{ color: 'var(--fg)' }}><HelpCircle size={16} /> Coach</div>
                Trace the path from the ball to the hole <em>backwards</em>. Only move blocks sitting on that route, and check where each block will stop before you slide it.
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
