export interface Cell { r: number; c: number }
export interface Block extends Cell { id: string; w: number; h: number }
export interface BoardState {
  rows: number; cols: number;
  ball: Cell;
  hole: Cell;
  blocks: Block[];
  rocks: Cell[];
}
export type Dir = 'up' | 'down' | 'left' | 'right';
export const DIRS: Dir[] = ['up', 'down', 'left', 'right'];
export const DELTA: Record<Dir, Cell> = {
  up: { r: -1, c: 0 }, down: { r: 1, c: 0 }, left: { r: 0, c: -1 }, right: { r: 0, c: 1 },
};

export interface Slide { pieceId: string; dir: Dir; from: Cell; to: Cell }
export interface Solution { moves: number; slides: Slide[] }

const key = (r: number, c: number) => `${r},${c}`;

export function pieceCells(p: { r: number; c: number; w?: number; h?: number }): Cell[] {
  const w = p.w ?? 1, h = p.h ?? 1;
  const out: Cell[] = [];
  for (let r = p.r; r < p.r + h; r++) for (let c = p.c; c < p.c + w; c++) out.push({ r, c });
  return out;
}

function occupiedMap(state: BoardState, ignoreId: string | null): Set<string> {
  const s = new Set<string>();
  for (const rock of state.rocks) s.add(key(rock.r, rock.c));
  for (const b of state.blocks) {
    if (b.id === ignoreId) continue;
    for (const cell of pieceCells(b)) s.add(key(cell.r, cell.c));
  }
  if (ignoreId !== 'ball') s.add(key(state.ball.r, state.ball.c));
  return s;
}

/** Max steps a piece can slide in a direction (0 if immediately blocked). Ball may stop on hole. */
export function maxSteps(state: BoardState, pieceId: string, dir: Dir): number {
  const d = DELTA[dir];
  let piece: { r: number; c: number; w?: number; h?: number };
  if (pieceId === 'ball') piece = state.ball;
  else {
    const b = state.blocks.find((x) => x.id === pieceId);
    if (!b) return 0;
    piece = b;
  }
  const occ = occupiedMap(state, pieceId);
  const cells = pieceCells(piece);
  let steps = 0;
  for (;;) {
    const next = cells.map((cell) => ({ r: cell.r + d.r * (steps + 1), c: cell.c + d.c * (steps + 1) }));
    const blocked = next.some(
      (cell) => cell.r < 0 || cell.c < 0 || cell.r >= state.rows || cell.c >= state.cols || occ.has(key(cell.r, cell.c)),
    );
    if (blocked) break;
    steps++;
    if (steps > Math.max(state.rows, state.cols)) break;
  }
  return steps;
}

export function applySlide(state: BoardState, pieceId: string, dir: Dir, steps: number): BoardState {
  const clamped = Math.min(steps, maxSteps(state, pieceId, dir));
  if (clamped <= 0) return state;
  const d = DELTA[dir];
  if (pieceId === 'ball') {
    return { ...state, ball: { r: state.ball.r + d.r * clamped, c: state.ball.c + d.c * clamped } };
  }
  return {
    ...state,
    blocks: state.blocks.map((b) => (b.id === pieceId ? { ...b, r: b.r + d.r * clamped, c: b.c + d.c * clamped } : b)),
  };
}

export function isSolved(state: BoardState): boolean {
  return state.ball.r === state.hole.r && state.ball.c === state.hole.c;
}

function stateKey(state: BoardState): string {
  let k = `${state.ball.r}.${state.ball.c}`;
  for (const b of state.blocks) k += `|${b.r}.${b.c}`;
  return k;
}

/** Ball-alone slide distance to the hole with only rocks as obstacles.
 *  Removing movable blocks can only shorten the ball's route, so this is admissible. */
function ballHeuristicTable(state: BoardState): number[][] {
  const dist: number[][] = Array.from({ length: state.rows }, () => Array(state.cols).fill(Infinity));
  const rockSet = new Set(state.rocks.map((r) => key(r.r, r.c)));
  const q: Cell[] = [state.hole];
  dist[state.hole.r][state.hole.c] = 0;
  while (q.length) {
    const cur = q.shift()!;
    const d = dist[cur.r][cur.c];
    for (const dir of DIRS) {
      const dd = DELTA[dir];
      let r = cur.r, c = cur.c;
      for (;;) {
        r -= dd.r; c -= dd.c; // cells that can slide INTO cur from the opposite side
        if (r < 0 || c < 0 || r >= state.rows || c >= state.cols || rockSet.has(key(r, c))) break;
        if (dist[r][c] === Infinity) { dist[r][c] = d + 1; q.push({ r, c }); }
      }
    }
  }
  return dist;
}

interface HeapItem { f: number; state: BoardState; k: string }
function heapPush(heap: HeapItem[], item: HeapItem) {
  heap.push(item);
  let i = heap.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (heap[p].f <= heap[i].f) break;
    [heap[p], heap[i]] = [heap[i], heap[p]];
    i = p;
  }
}
function heapPop(heap: HeapItem[]): HeapItem | undefined {
  const top = heap[0];
  const last = heap.pop()!;
  if (heap.length) {
    heap[0] = last;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      let m = i;
      if (l < heap.length && heap[l].f < heap[m].f) m = l;
      if (r < heap.length && heap[r].f < heap[m].f) m = r;
      if (m === i) break;
      [heap[m], heap[i]] = [heap[i], heap[m]];
      i = m;
    }
  }
  return top;
}

/** A* over slides (optimal). Returns optimal solution or null (respecting a node budget). */
export function solveBoard(start: BoardState, maxNodes = 250000): Solution | null {
  if (isSolved(start)) return { moves: 0, slides: [] };
  const hTable = ballHeuristicTable(start);
  const h = (s: BoardState) => { const v = hTable[s.ball.r][s.ball.c]; return v === Infinity ? 0 : v; };
  if (h(start) === 0 && !isSolved(start) && hTable[start.ball.r][start.ball.c] === Infinity) return null;
  const pieceIds = ['ball', ...start.blocks.map((b) => b.id)];
  const came = new Map<string, { parent: string; slide: Slide | null; g: number }>();
  const startKey = stateKey(start);
  came.set(startKey, { parent: '', slide: null, g: 0 });
  const heap: HeapItem[] = [{ f: h(start), state: start, k: startKey }];
  const gScore = new Map<string, number>([[startKey, 0]]);
  let nodes = 0;
  while (heap.length) {
    const { state, k: sk } = heapPop(heap)!;
    const g = gScore.get(sk) ?? 0;
    if (isSolved(state)) {
      const slides: Slide[] = [];
      let cur = sk;
      while (came.get(cur)?.parent) { slides.unshift(came.get(cur)!.slide!); cur = came.get(cur)!.parent; }
      return { moves: slides.length, slides };
    }
    if (++nodes > maxNodes) return null;
    for (const pid of pieceIds) {
      for (const dir of DIRS) {
        const max = maxSteps(state, pid, dir);
        if (max === 0) continue;
        const from = pid === 'ball' ? state.ball : (() => { const b = state.blocks.find((x) => x.id === pid)!; return { r: b.r, c: b.c }; })();
        for (let s = 1; s <= max; s++) {
          const ns = applySlide(state, pid, dir, s);
          const nk = stateKey(ns);
          const ng = g + 1;
          if ((gScore.get(nk) ?? Infinity) <= ng) continue;
          gScore.set(nk, ng);
          const slide: Slide = { pieceId: pid, dir, from: { ...from }, to: pid === 'ball' ? { ...ns.ball } : { r: ns.blocks.find((x) => x.id === pid)!.r, c: ns.blocks.find((x) => x.id === pid)!.c } };
          came.set(nk, { parent: sk, slide, g: ng });
          heapPush(heap, { f: ng + h(ns), state: ns, k: nk });
        }
      }
    }
  }
  return null;
}

/* ---------------- Generator ---------------- */

export interface TierSpec {
  rows: number; cols: number; blocks: number; dominoes: number; rocks: number;
  minOpt: number; maxOpt: number;
}

export const TIERS: TierSpec[] = [
  { rows: 4, cols: 4, blocks: 2, dominoes: 0, rocks: 0, minOpt: 2, maxOpt: 3 },
  { rows: 4, cols: 5, blocks: 3, dominoes: 0, rocks: 1, minOpt: 3, maxOpt: 4 },
  { rows: 5, cols: 5, blocks: 3, dominoes: 1, rocks: 1, minOpt: 4, maxOpt: 6 },
  { rows: 5, cols: 6, blocks: 4, dominoes: 1, rocks: 2, minOpt: 5, maxOpt: 7 },
  { rows: 6, cols: 6, blocks: 5, dominoes: 2, rocks: 2, minOpt: 6, maxOpt: 9 },
  { rows: 6, cols: 7, blocks: 6, dominoes: 2, rocks: 3, minOpt: 7, maxOpt: 11 },
];

function randInt(n: number) { return Math.floor(Math.random() * n); }

function randomPlacement(tier: TierSpec): BoardState | null {
  const taken = new Set<string>();
  const place = (w: number, h: number): Cell | null => {
    for (let tries = 0; tries < 60; tries++) {
      const r = randInt(tier.rows - h + 1);
      const c = randInt(tier.cols - w + 1);
      const cells = pieceCells({ r, c, w, h });
      if (cells.some((cell) => taken.has(key(cell.r, cell.c)))) continue;
      cells.forEach((cell) => taken.add(key(cell.r, cell.c)));
      return { r, c };
    }
    return null;
  };
  const ballC = place(1, 1); if (!ballC) return null;
  const holeC = place(1, 1); if (!holeC) return null;
  const blocks: Block[] = [];
  for (let i = 0; i < tier.blocks; i++) {
    const isDomino = i < tier.dominoes;
    const horiz = Math.random() < 0.5;
    const w = isDomino && horiz ? 2 : 1;
    const h = isDomino && !horiz ? 2 : 1;
    const pos = place(w, h);
    if (!pos) return null;
    blocks.push({ id: `b${i}`, r: pos.r, c: pos.c, w, h });
  }
  const rocks: Cell[] = [];
  for (let i = 0; i < tier.rocks; i++) {
    const pos = place(1, 1);
    if (!pos) return null;
    rocks.push(pos);
  }
  return { rows: tier.rows, cols: tier.cols, ball: ballC, hole: holeC, blocks, rocks };
}

export interface GeneratedBoard { board: BoardState; optimal: number; solution: Slide[] }

/** Scramble from a solved board by random slides (reversible, hence solvable).
 *  Reversing the scramble and re-solving with A* gives a guaranteed-optimal certificate. */
function scrambledBoard(tier: TierSpec, scrambleMoves: number): BoardState | null {
  const base = randomPlacement(tier);
  if (!base) return null;
  let state: BoardState = { ...base, ball: { ...base.hole } };
  const pieceIds = ['ball', ...state.blocks.map((b) => b.id)];
  let prevKey = stateKey(state);
  for (let i = 0; i < scrambleMoves * 4; i++) {
    // walk until we've taken scrambleMoves non-backtracking slides
    let moved = false;
    for (let tries = 0; tries < 12 && !moved; tries++) {
      const pid = pieceIds[randInt(pieceIds.length)];
      const dir = DIRS[randInt(DIRS.length)];
      const max = maxSteps(state, pid, dir);
      if (max === 0) continue;
      const s = 1 + randInt(max);
      const ns = applySlide(state, pid, dir, s);
      if (stateKey(ns) === prevKey) continue;
      prevKey = stateKey(state);
      state = ns;
      moved = true;
    }
    if (!moved) break;
  }
  return state;
}

/** Serpentine construction for hard tiers: rock divider rows with one gap each,
 *  gaps alternating ends, movable blocks parked in some gaps. The ball is forced
 *  along a winding route, so the optimal slide count is genuinely high.
 *  A* verification decides acceptance, so a bad draw is simply rejected. */
function mazeBoard(tier: TierSpec): BoardState | null {
  const { rows, cols } = tier;
  const taken = new Set<string>();
  const rocks: Cell[] = [];
  const gaps: Cell[] = [];
  const dividerRows: number[] = [];
  for (let r = 1; r < rows - 1; r += 2) dividerRows.push(r);
  dividerRows.forEach((r, i) => {
    const endAlternating = i % 2 === 0 ? cols - 1 : 0;
    const gapC = Math.random() < 0.65 ? endAlternating : randInt(cols);
    gaps.push({ r, c: gapC });
    for (let c = 0; c < cols; c++) {
      if (c === gapC) continue;
      rocks.push({ r, c });
      taken.add(key(r, c));
    }
  });
  const freeCell = (): Cell | null => {
    for (let tries = 0; tries < 80; tries++) {
      const r = randInt(rows), c = randInt(cols);
      if (taken.has(key(r, c))) continue;
      taken.add(key(r, c));
      return { r, c };
    }
    return null;
  };
  const ball = freeCell(); if (!ball) return null;
  const hole = freeCell(); if (!hole) return null;
  const blocks: Block[] = [];
  // park blocks in gaps first (each costs a move to clear), then fill randomly
  const gapOrder = [...gaps].sort(() => Math.random() - 0.5);
  for (let i = 0; i < tier.blocks; i++) {
    let pos: Cell | null = null;
    if (i < gapOrder.length && Math.random() < 0.85) {
      const g = gapOrder[i];
      if (!taken.has(key(g.r, g.c))) { pos = g; taken.add(key(g.r, g.c)); }
    }
    if (!pos) {
      const isDomino = i < tier.dominoes;
      const horiz = Math.random() < 0.5;
      const w = isDomino && horiz ? 2 : 1;
      const h = isDomino && !horiz ? 2 : 1;
      for (let tries = 0; tries < 40 && !pos; tries++) {
        const r = randInt(rows - h + 1), c = randInt(cols - w + 1);
        const cells = pieceCells({ r, c, w, h });
        if (cells.some((x) => taken.has(key(x.r, x.c)))) continue;
        cells.forEach((x) => taken.add(key(x.r, x.c)));
        pos = { r, c };
        blocks.push({ id: `b${i}`, r, c, w, h });
      }
      if (!pos) continue;
      continue;
    }
    blocks.push({ id: `b${i}`, r: pos.r, c: pos.c, w: 1, h: 1 });
  }
  return { rows, cols, ball, hole, blocks, rocks };
}

export function generateBoard(tierIndex: number): GeneratedBoard {
  const tier = TIERS[Math.max(0, Math.min(TIERS.length - 1, tierIndex))];
  const candidates: GeneratedBoard[] = [];
  const attempts = tierIndex >= 3 ? 140 : 90;
  for (let attempt = 0; attempt < attempts; attempt++) {
    let board: BoardState | null;
    if (tierIndex >= 3 && attempt % 3 === 2) board = mazeBoard(tier);
    else if (attempt % 2 === 0) board = scrambledBoard(tier, tier.maxOpt + 4);
    else board = randomPlacement(tier);
    if (!board) continue;
    if (isSolved(board)) continue;
    const sol = solveBoard(board, 220000);
    if (!sol) continue;
    if (sol.moves >= tier.minOpt && sol.moves <= tier.maxOpt) {
      return { board, optimal: sol.moves, solution: sol.slides };
    }
    // keep the closest above-band board as a fallback (never below the band)
    if (sol.moves > tier.maxOpt) candidates.push({ board, optimal: sol.moves, solution: sol.slides });
  }
  if (candidates.length) {
    candidates.sort((a, b) => a.optimal - b.optimal);
    // prefer a board only slightly above the band; else accept the least-hard
    return candidates[0];
  }
  if (tierIndex > 0) return generateBoard(tierIndex - 1);
  throw new Error('Could not generate board');
}

/** Known textbook seed board: optimal is exactly 3 (ball down, right, up). */
export const SEED_BOARD: BoardState = {
  rows: 3, cols: 4,
  ball: { r: 0, c: 0 },
  hole: { r: 0, c: 3 },
  blocks: [
    { id: 'b0', r: 0, c: 2, w: 1, h: 1 },
    { id: 'b1', r: 1, c: 2, w: 1, h: 1 },
  ],
  rocks: [],
};
