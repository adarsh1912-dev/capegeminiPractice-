import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Lightbulb, Play, RotateCcw, SkipForward, Undo2 } from 'lucide-react';
import {
  applySlide, generateBoard, isSolved, maxSteps, SEED_BOARD, solveBoard, TIERS,
  type Block, type BoardState, type Dir, type GeneratedBoard, type Solution,
} from './engine';
import { prefetchBoard, requestBoard, requestSolve } from './workerClient';
import { AonFrame, AonResults, fmtAonClock } from '../../components/AonChrome';
import { useCountdown } from '../../lib/useCountdown';
import { recordSession, type Progress } from '../../lib/storage';

const EXAM_SECONDS = 6 * 60;
const CELL_GAP = 2;
const BLOCK_COLORS = ['#49a24e', '#632f81', '#b02a7a', '#8dc63f', '#2a7fb8', '#c98a2e'];

interface Props {
  mode: 'exam' | 'practice';
  onHome: () => void;
  onRecord: (p: Progress) => void;
  progress: Progress;
  resetKey: number;
  backRequest?: number;
}

interface HistEntry { state: BoardState; moves: number; lastPiece: string | null; lastDir: Dir | null }

function RockCell() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <rect width="100" height="100" fill="#c7ccc7" />
      <path d="M0 0 L100 100 M100 0 L0 100" stroke="#b4b9b4" strokeWidth="15" />
      <circle cx="9" cy="9" r="3.4" fill="#6f7470" />
      <circle cx="91" cy="9" r="3.4" fill="#6f7470" />
      <circle cx="9" cy="91" r="3.4" fill="#6f7470" />
      <circle cx="91" cy="91" r="3.4" fill="#6f7470" />
    </svg>
  );
}

function MiniExample() {
  const cell = 42;
  const gap = 2;
  const cols = 3, rows = 4;
  const w = cols * cell + (cols - 1) * gap;
  const h = rows * cell + (rows - 1) * gap;
  const pos = (r: number, c: number) => ({ left: c * (cell + gap), top: r * (cell + gap) });
  return (
    <div className="relative shrink-0" style={{ width: w, height: h }} aria-hidden>
      {Array.from({ length: rows * cols }).map((_, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        return <div key={i} className="absolute" style={{ ...pos(r, c), width: cell, height: cell, background: '#cdd2cd' }} />;
      })}
      <div className="absolute rounded-[7px]" style={{ ...pos(0, 0), width: cell, height: cell * 2 + gap, background: '#49a24e', boxShadow: 'inset 0 -2px 0 rgba(0,0,0,.2), 0 2px 4px rgba(0,0,0,.25)' }} />
      <div className="absolute rounded-[7px]" style={{ ...pos(1, 1), width: cell * 2 + gap, height: cell, background: '#632f81', boxShadow: 'inset 0 -2px 0 rgba(0,0,0,.2), 0 2px 4px rgba(0,0,0,.25)' }} />
      <div className="absolute rounded-full" style={{ left: 2 * (cell + gap) + cell * 0.13, top: cell * 0.13, width: cell * 0.74, height: cell * 0.74, background: 'radial-gradient(circle at 35% 30%, #ef837b, #d7504c 58%, #b23532)' }} />
      <div className="absolute rounded-full" style={{ left: 2 * (cell + gap) + cell * 0.09, top: 3 * (cell + gap) + cell * 0.09, width: cell * 0.82, height: cell * 0.82, background: '#050505' }} />
    </div>
  );
}

function MotionInstructions({ exam, onStart, onHome }: { exam: boolean; onStart: () => void; onHome: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-5 py-10">
      <div className="w-full max-w-[700px]">
        <button type="button" className="aon-back-page mb-4" onClick={onHome} aria-label="Back to home">
          <ArrowLeft size={15} /> Back
        </button>
        <h1 className="text-center text-[26px] font-normal" style={{ color: '#33414f' }}>Complex Planning Capability</h1>
        <p className="mb-6 text-center text-sm" style={{ color: '#6c716d' }}>motionChallenge</p>
        <div className="aon-panel rounded-sm p-6">
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <MiniExample />
            <ul className="flex-1 space-y-3 text-[15px] leading-relaxed" style={{ color: '#3e403d' }}>
              <li>Move the <strong>red ball</strong> into the <strong>black hole</strong> in as few moves as you can.</li>
              <li>Drag the ball or any colored block in a straight line. Each slide counts as <strong>one move</strong>, however far it goes.</li>
              <li>Grey crossed tiles never move. Arrow keys also slide the selected piece.</li>
              <li>Use <strong>Skip</strong> to move on — a skipped puzzle cannot be revisited.</li>
              {exam
                ? <li>You have <strong>six minutes</strong>. New puzzles continue until the timer runs out.</li>
                : <li>Practice is untimed, with undo, a hint and a solution replay.</li>}
            </ul>
          </div>
        </div>
        <div className="mt-7 flex justify-center">
          <button type="button" className="aon-btn min-w-[190px]" onClick={onStart}>
            {exam ? 'start' : 'start practice'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MotionGame({ mode, onHome, onRecord, progress, resetKey, backRequest = 0 }: Props) {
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
  const [hintBusy, setHintBusy] = useState(false);
  const [showSolution, setShowSolution] = useState<null | { idx: number }>(null);
  const [solState, setSolState] = useState<BoardState | null>(null);
  const [splashText, setSplashText] = useState<string | null>(null);
  const trackRef = useRef<{ lastPiece: string | null; lastDir: Dir | null }>({ lastPiece: null, lastDir: null });
  const boardRef = useRef<HTMLDivElement>(null);
  const genInFlight = useRef(false);
  const loadSeq = useRef(0);
  const hintReq = useRef(0);
  const hintTimer = useRef<number | null>(null);
  const stateRef = useRef<BoardState | null>(null);
  stateRef.current = state;

  const remaining = useCountdown(EXAM_SECONDS, exam && phase === 'playing', () => finish());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const finishRef = useRef(finish); finishRef.current = finish;

  function finish() {
    setSplashText(null);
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
    const seq = ++loadSeq.current;
    hintReq.current++;
    setState(null);
    setLastSolve(null);
    setShowSolution(null);
    setHintSlide(null);
    setHintBusy(false);
    if (hintTimer.current !== null) { window.clearTimeout(hintTimer.current); hintTimer.current = null; }

    const apply = (g: GeneratedBoard) => {
      if (loadSeq.current !== seq) return;
      genInFlight.current = false;
      setGen(g);
      setState(g.board);
      setSplashText(null);
      setMoves(0); setSelected(null); setHistory([]); setLastSolve(null);
      setHintSlide(null); setShowSolution(null); setSolState(null);
      trackRef.current = { lastPiece: null, lastDir: null };
      // Warm the worker for the likely next board so it deals instantly.
      prefetchBoard(Math.min(TIERS.length - 1, (t === -1 ? 0 : t) + 1));
    };

    if (t === -1) {
      apply({ board: SEED_BOARD, optimal: 3, solution: solveBoard(SEED_BOARD)?.slides ?? [] });
      return;
    }
    requestBoard(t)
      .then(apply)
      .catch(() => {
        if (loadSeq.current !== seq) return;
        try { apply(generateBoard(t)); }
        catch { genInFlight.current = false; }
      });
  }, []);

  useEffect(() => {
    loadSeq.current++;
    genInFlight.current = false;
    setPhase('tutorial'); setTier(0); setLevel(1);
    setSolvedCount(0); setCreditSum(0); setSkipped(0); setGen(null); setState(null); setSplashText(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, resetKey]);

  const startPlaying = () => {
    setPhase('playing');
    setSplashText(null);
    loadBoard(exam ? 0 : -1); // practice opens on the known seed board
  };

  const backRequestRef = useRef(0);
  useEffect(() => {
    if (backRequest === 0 || backRequest === backRequestRef.current) return;
    backRequestRef.current = backRequest;
    if (phase === 'tutorial') {
      onHome();
    } else if (phase === 'playing') {
      if (!exam || window.confirm('Leave this exam? Your progress in this round will not be saved.')) {
        onHome();
      }
    }
    // phase === 'done' already landed on results; stay there.
  }, [backRequest, phase, exam, onHome]);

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
        setTier((t) => Math.min(TIERS.length - 1, t + 1));
        setSplashText(`Level ${level + 1} Unlocked`);
      }
    }
  }, [state, moves, gen, exam, showSolution, level]);

  useEffect(() => {
    if (exam && lastSolve && phase === 'playing') {
      const id = window.setTimeout(() => loadBoard(Math.min(TIERS.length - 1, tier)), 1100);
      return () => window.clearTimeout(id);
    }
    // practice: on solve we just show feedback; Next button loads a generated board
  }, [lastSolve, exam, phase, tier, loadBoard]);

  const applySteps1 = (pieceId: string, dir: Dir) => commitSlide(pieceId, dir, 1);

  /* ---------- pointer drag (mouse + touch) ---------- */
  const dragRef = useRef<{
    pieceId: string; pointerId: number;
    startX: number; startY: number;
    axis: 'x' | 'y' | null;
    cellW: number; cellH: number;
    maxByDir: Record<Dir, number>;
    el: HTMLElement | null;
    steps: number; dir: Dir | null;
  } | null>(null);
  const [dragPreview, setDragPreview] = useState<{
    pieceId: string; steps: number; dir: Dir | null;
  } | null>(null);

  const cellSize = () => {
    const el = boardRef.current;
    if (!el || !viewState) return { cellW: 80, cellH: 80 };
    const grid = el.querySelector('[data-board-grid]') as HTMLElement | null;
    const w = grid?.clientWidth ?? el.clientWidth;
    const h = grid?.clientHeight ?? el.clientHeight;
    return { cellW: w / viewState.cols, cellH: h / viewState.rows };
  };

  const onPiecePointerDown = (e: React.PointerEvent, pieceId: string) => {
    if (phase !== 'playing' || lastSolve || showSolution) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return; // left button only
    if (!state) return;
    e.preventDefault();
    const { cellW, cellH } = cellSize();
    const el = boardRef.current?.querySelector(`[data-piece="${pieceId}"]`) as HTMLElement | null;
    dragRef.current = {
      pieceId, pointerId: e.pointerId,
      startX: e.clientX, startY: e.clientY,
      axis: null, cellW, cellH,
      maxByDir: {
        up: maxSteps(state, pieceId, 'up'),
        down: maxSteps(state, pieceId, 'down'),
        left: maxSteps(state, pieceId, 'left'),
        right: maxSteps(state, pieceId, 'right'),
      },
      el, steps: 0, dir: null,
    };
    setSelected(pieceId);
    setDragPreview({ pieceId, steps: 0, dir: null });
  };

  useEffect(() => {
    const clearDragTransform = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty('--drag-x');
      el.style.removeProperty('--drag-y');
    };
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.pointerId) return;
      let dx = e.clientX - d.startX;
      let dy = e.clientY - d.startY;
      if (!d.axis) {
        if (Math.hypot(dx, dy) < 6) return; // deadzone: still a click/select
        d.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      }
      if (d.axis === 'x') dy = 0; else dx = 0;
      const horiz = d.axis === 'x';
      const dir: Dir = horiz ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      const dist = horiz ? Math.abs(dx) : Math.abs(dy);
      const cell = horiz ? d.cellW : d.cellH;
      const max = d.maxByDir[dir];
      const steps = Math.max(0, Math.min(Math.round(dist / cell), max));
      const tx = horiz ? Math.sign(dx) * steps * cell : 0;
      const ty = horiz ? 0 : Math.sign(dy) * steps * cell;
      if (d.el) {
        d.el.style.setProperty('--drag-x', `${tx}px`);
        d.el.style.setProperty('--drag-y', `${ty}px`);
      }
      const stepDir = steps > 0 ? dir : null;
      if (steps !== d.steps || stepDir !== d.dir) {
        d.steps = steps;
        d.dir = stepDir;
        setDragPreview({ pieceId: d.pieceId, steps, dir: stepDir });
      }
    };
    const onUp = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.pointerId) return;
      dragRef.current = null;
      clearDragTransform(d.el);
      setDragPreview(null);
      if (d.steps > 0 && d.dir) commitSlide(d.pieceId, d.dir, d.steps);
    };
    const onCancel = () => {
      const d = dragRef.current;
      clearDragTransform(d?.el ?? null);
      dragRef.current = null;
      setDragPreview(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commitSlide]);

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

  const showHint = async () => {
    if (!state || !gen || lastSolve || showSolution || hintBusy) return;
    const board = state;
    const req = ++hintReq.current;
    setHintBusy(true);
    let sol: Solution | null = null;
    try { sol = await requestSolve(board); }
    catch { sol = solveBoard(board); }
    if (hintReq.current !== req) return;
    setHintBusy(false);
    if (stateRef.current !== board) return;
    if (sol && sol.slides.length) {
      const s = sol.slides[0];
      setHintSlide(s.pieceId === 'ball' ? 'ball' : `${s.pieceId}-${s.dir}`);
      setSelected(s.pieceId);
      if (hintTimer.current !== null) window.clearTimeout(hintTimer.current);
      hintTimer.current = window.setTimeout(() => {
        hintTimer.current = null;
        setHintSlide(null);
      }, 2200);
    }
  };

  const skip = () => {
    if (genInFlight.current) return;
    setSplashText(null);
    if (exam) {
      setSkipped((s) => s + 1);
      const nt = Math.max(0, tier - 1);
      setTier(nt);
      loadBoard(nt);
    } else {
      const nt = Math.min(TIERS.length - 1, tier + 1);
      setTier(nt);
      loadBoard(nt);
    }
  };

  const nextPractice = () => {
    if (genInFlight.current) return;
    const nt = Math.min(TIERS.length - 1, tier + 1);
    setTier(nt);
    loadBoard(nt);
  };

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

  const cellLookup = useMemo(() => {
    if (!viewState) return null;
    const { rows, cols } = viewState;
    const n = rows * cols;
    const blocks: (Block | undefined)[] = new Array(n);
    for (const b of viewState.blocks) {
      for (let r = b.r; r < b.r + b.h; r++) {
        for (let c = b.c; c < b.c + b.w; c++) blocks[r * cols + c] = b;
      }
    }
    const rocks = new Uint8Array(n);
    for (const rock of viewState.rocks) rocks[rock.r * cols + rock.c] = 1;
    return { blocks, rocks };
  }, [viewState]);

  const displayLevel = exam ? level : tier + 1;

  if (phase === 'tutorial') {
    return (
      <AonFrame
        title="motionChallenge"
        level={1}
        clock={exam ? fmtAonClock(EXAM_SECONDS) : 'Practice'}
        fraction={exam ? 1 : 0}
        backLabel="Back"
        onBack={onHome}
        onExit={onHome}
      >
        <MotionInstructions exam={exam} onStart={startPlaying} onHome={onHome} />
      </AonFrame>
    );
  }

  if (phase === 'done') {
    return (
      <AonFrame title="motionChallenge" level={displayLevel} clock="00:00" fraction={0} onExit={onHome}>
        <AonResults
          headline={`${solvedCount} board${solvedCount === 1 ? '' : 's'} solved`}
          rows={[
            { label: 'Highest level reached', value: `Level ${level}` },
            { label: 'Boards solved', value: String(solvedCount) },
            { label: 'Boards skipped', value: String(skipped) },
            { label: 'Avg. efficiency (optimal ÷ your moves)', value: `${avgCredit}%` },
          ]}
          verdict="Efficiency is the score: solving in the optimal number of slides earns 100%. Plan the whole route before your first move — work backwards from the hole."
          onHome={onHome}
          onAgain={() => { setPhase('tutorial'); setSolvedCount(0); setCreditSum(0); setLevel(1); setTier(0); setSkipped(0); setSplashText(null); }}
          againLabel="play again"
        />
      </AonFrame>
    );
  }

  const clockText = exam ? fmtAonClock(remaining) : 'Practice';
  const clockFraction = exam ? remaining / EXAM_SECONDS : 0;
  const gridWidth = viewState ? `min(92vw, ${viewState.cols * 62 + (viewState.cols - 1) * CELL_GAP + 2}px)` : '360px';

  return (
    <AonFrame
      title="motionChallenge"
      level={displayLevel}
      clock={clockText}
      fraction={clockFraction}
      splash={splashText}
      backLabel="Back to Home"
      onBack={() => {
        if (!exam || window.confirm('Leave this exam? Your progress in this round will not be saved.')) {
          onHome();
        }
      }}
      onExit={onHome}
    >
      <div className="flex flex-1 flex-col items-center px-4 pb-10 pt-7">
        {!state ? (
          <div className="flex flex-1 items-center justify-center text-[15px]" style={{ color: '#6c716d' }}>
            Loading…
          </div>
        ) : (
          <>
            {showSolution && (
              <div className="mb-4 text-center text-sm" style={{ color: '#3e403d' }}>
                Optimal solution — step {Math.min(showSolution.idx + 1, gen?.solution.length ?? 0)} of {gen?.solution.length}
              </div>
            )}

            <div
              ref={boardRef}
              className="relative touch-none select-none"
              style={{
                width: gridWidth,
                padding: 10,
                background: '#fff',
                border: '1px solid #e6e7e5',
                boxShadow: '0 2px 10px rgba(0, 0, 0, .12)',
              }}
              role="grid"
              aria-label="Motion Challenge board"
            >
              <div
                data-board-grid
                className="grid"
                style={{ gap: CELL_GAP, gridTemplateColumns: `repeat(${viewState!.cols}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: viewState!.rows }).map((_, r) =>
                  Array.from({ length: viewState!.cols }).map((_, c) => {
                    const idx = r * viewState!.cols + c;
                    const block = cellLookup!.blocks[idx];
                    const isRock = cellLookup!.rocks[idx] === 1;
                    const isHole = viewState!.hole.r === r && viewState!.hole.c === c;
                    const isBall = viewState!.ball.r === r && viewState!.ball.c === c;
                    const isBlockOrigin = !!block && block.r === r && block.c === c;
                    const pieceId = isBall ? 'ball' : block ? block.id : null;
                    const pieceSel = pieceId !== null && selected === pieceId;
                    const pieceHint = !!hintSlide && (
                      (block && (hintSlide === block.id || hintSlide.startsWith(`${block.id}-`))) ||
                      (isBall && hintSlide === 'ball')
                    );
                    const dragging = pieceId !== null && dragPreview?.pieceId === pieceId;
                    const blockIdx = block ? viewState!.blocks.findIndex((b) => b.id === block.id) : -1;
                    return (
                      <div
                        key={`${r}-${c}`}
                        className="relative aspect-square"
                        style={{
                          background: '#cdd2cd',
                          cursor: pieceId ? (dragging ? 'grabbing' : 'grab') : 'default',
                        }}
                        onPointerDown={(e) => {
                          if (!pieceId) return;
                          onPiecePointerDown(e, pieceId);
                        }}
                      >
                        {isHole && (
                          <div
                            className="absolute rounded-full"
                            style={{ inset: '9%', background: '#050505', boxShadow: 'inset 0 2px 4px rgba(255,255,255,.14)' }}
                            aria-label="hole"
                          />
                        )}
                        {isRock && <RockCell />}
                        {block && isBlockOrigin && (
                          <div
                            data-piece={block.id}
                            className="absolute"
                            style={{
                              left: 0,
                              top: 0,
                              width: block.w === 1 ? '100%' : `calc(${block.w * 100}% + ${(block.w - 1) * CELL_GAP}px)`,
                              height: block.h === 1 ? '100%' : `calc(${block.h * 100}% + ${(block.h - 1) * CELL_GAP}px)`,
                              zIndex: dragging ? 30 : 10,
                              background: BLOCK_COLORS[Math.max(0, blockIdx) % BLOCK_COLORS.length],
                              borderRadius: 9,
                              boxShadow: 'inset 0 -2px 0 rgba(0,0,0,.20), inset 0 1px 0 rgba(255,255,255,.18), 0 2px 4px rgba(0,0,0,.28)',
                              transform: 'translate(var(--drag-x, 0px), var(--drag-y, 0px))',
                              transition: dragging ? 'none' : 'transform .15s ease',
                              outline: pieceHint ? '2px solid #e0a13a' : pieceSel ? '2px solid #d94b44' : 'none',
                              outlineOffset: 2,
                              touchAction: 'none',
                              pointerEvents: 'none',
                              cursor: dragging ? 'grabbing' : 'grab',
                            }}
                            aria-label={`movable block ${block.id}`}
                          />
                        )}
                        {isBall && (
                          <div
                            data-piece="ball"
                            className="absolute rounded-full"
                            style={{
                              inset: '13%',
                              background: 'radial-gradient(circle at 35% 30%, #ef837b, #d7504c 58%, #b23532)',
                              boxShadow: (pieceHint || pieceSel)
                                ? `0 0 0 2px #fff, 0 0 0 4px ${pieceHint ? '#e0a13a' : '#d94b44'}, 0 2px 4px rgba(0,0,0,.28)`
                                : 'inset -2px -3px 5px rgba(0,0,0,.18), 0 2px 4px rgba(0,0,0,.28)',
                              zIndex: dragging ? 30 : 20,
                              transform: 'translate(var(--drag-x, 0px), var(--drag-y, 0px))',
                              transition: dragging ? 'none' : 'transform .15s ease',
                              touchAction: 'none',
                              pointerEvents: 'none',
                              cursor: dragging ? 'grabbing' : 'grab',
                            }}
                            aria-label="ball"
                          />
                        )}
                      </div>
                    );
                  }),
                )}
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <span className="aon-square-btn" aria-label={`Moves: ${moves}`}>{moves}</span>
              <button type="button" className="aon-btn min-w-[132px]" onClick={skip}>
                {exam ? <>Skip <SkipForward size={16} /></> : 'next board'}
              </button>
            </div>

            {!exam && (
              <>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <button type="button" className="aon-btn aon-btn-soft" onClick={undo} disabled={!history.length}>
                    <Undo2 size={15} /> undo
                  </button>
                  <button type="button" className="aon-btn aon-btn-soft" onClick={resetBoard}>
                    <RotateCcw size={15} /> reset
                  </button>
                  <button type="button" className="aon-btn aon-btn-soft" onClick={showHint} disabled={!!lastSolve || hintBusy}>
                    <Lightbulb size={15} /> {hintBusy ? 'thinking…' : 'hint'}
                  </button>
                  {lastSolve && (
                    <button type="button" className="aon-btn aon-btn-soft" onClick={startSolution}>
                      <Play size={15} /> watch solution
                    </button>
                  )}
                </div>
                {lastSolve && !showSolution ? (
                  <div className="mt-3 text-center text-sm" style={{ color: '#3e403d' }}>
                    Solved in {lastSolve.moves} moves (optimal {lastSolve.optimal}) — {Math.round(lastSolve.credit * 100)}% efficiency
                    {' · '}
                    <button type="button" className="underline underline-offset-2" onClick={nextPractice}>next board</button>
                  </div>
                ) : (
                  <div className="mt-3 text-center text-xs" style={{ color: '#8b908c' }}>
                    Shortest route: {optimalLeft} moves · drag the ball or any block
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </AonFrame>
  );
}
