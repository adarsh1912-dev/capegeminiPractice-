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

const DIR_INDEX: Record<Dir, number> = { up: 0, down: 1, left: 2, right: 3 };

export function pieceCells(p: { r: number; c: number; w?: number; h?: number }): Cell[] {
  const w = p.w ?? 1, h = p.h ?? 1;
  const out: Cell[] = [];
  for (let r = p.r; r < p.r + h; r++) for (let c = p.c; c < p.c + w; c++) out.push({ r, c });
  return out;
}

/* ---------------- fast occupancy helpers ---------------- */

let occScratch = new Uint8Array(128);

function fillOcc(state: BoardState, ignoreId: string | null): Uint8Array {
  const { rows, cols } = state;
  const n = rows * cols;
  if (occScratch.length < n) occScratch = new Uint8Array(n);
  const occ = occScratch;
  occ.fill(0, 0, n);
  for (const rock of state.rocks) occ[rock.r * cols + rock.c] = 1;
  for (const b of state.blocks) {
    if (b.id === ignoreId) continue;
    for (let r = b.r; r < b.r + b.h; r++) {
      const base = r * cols;
      for (let c = b.c; c < b.c + b.w; c++) occ[base + c] = 1;
    }
  }
  if (ignoreId !== 'ball') occ[state.ball.r * cols + state.ball.c] = 1;
  return occ;
}

function maxStepsIndexed(occ: Uint8Array, rows: number, cols: number, r: number, c: number, w: number, h: number, d: number): number {
  let s = 0;
  if (d === 0) {
    while (r - s - 1 >= 0) {
      const base = (r - s - 1) * cols;
      let blocked = false;
      for (let cc = c; cc < c + w; cc++) { if (occ[base + cc]) { blocked = true; break; } }
      if (blocked) break;
      s++;
    }
  } else if (d === 1) {
    while (r + h + s < rows) {
      const base = (r + h + s) * cols;
      let blocked = false;
      for (let cc = c; cc < c + w; cc++) { if (occ[base + cc]) { blocked = true; break; } }
      if (blocked) break;
      s++;
    }
  } else if (d === 2) {
    while (c - s - 1 >= 0) {
      const col = c - s - 1;
      let blocked = false;
      for (let rr = r; rr < r + h; rr++) { if (occ[rr * cols + col]) { blocked = true; break; } }
      if (blocked) break;
      s++;
    }
  } else {
    while (c + w + s < cols) {
      const col = c + w + s;
      let blocked = false;
      for (let rr = r; rr < r + h; rr++) { if (occ[rr * cols + col]) { blocked = true; break; } }
      if (blocked) break;
      s++;
    }
  }
  return s;
}

/** Max steps a piece can slide in a direction (0 if immediately blocked). Ball may stop on hole. */
export function maxSteps(state: BoardState, pieceId: string, dir: Dir): number {
  const d = DIR_INDEX[dir];
  if (pieceId === 'ball') {
    const occ = fillOcc(state, 'ball');
    return maxStepsIndexed(occ, state.rows, state.cols, state.ball.r, state.ball.c, 1, 1, d);
  }
  const b = state.blocks.find((x) => x.id === pieceId);
  if (!b) return 0;
  const occ = fillOcc(state, pieceId);
  return maxStepsIndexed(occ, state.rows, state.cols, b.r, b.c, b.w, b.h, d);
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

/* ---------------- solver ---------------- */

/** Min number of straight slides for the ball alone (only rocks are obstacles).
 *  Removing movable blocks can only shorten the ball's route, so this is admissible
 *  and consistent. Unreachable cells are -1. */
function ballDistanceField(state: BoardState): Int16Array {
  const { rows, cols } = state;
  const n = rows * cols;
  const dist = new Int16Array(n).fill(-1);
  const rock = new Uint8Array(n);
  for (const r of state.rocks) rock[r.r * cols + r.c] = 1;
  const holeIdx = state.hole.r * cols + state.hole.c;
  dist[holeIdx] = 0;
  const queue = new Int32Array(n);
  let head = 0, tail = 0;
  queue[tail++] = holeIdx;
  while (head < tail) {
    const cur = queue[head++];
    const cr = Math.floor(cur / cols);
    const cc = cur - cr * cols;
    const nd = dist[cur] + 1;
    for (let d = 0; d < 4; d++) {
      let r = cr, c = cc;
      for (;;) {
        if (d === 0) r--; else if (d === 1) r++; else if (d === 2) c--; else c++;
        if (r < 0 || c < 0 || r >= rows || c >= cols) break;
        const idx = r * cols + c;
        if (rock[idx]) break;
        if (dist[idx] === -1) { dist[idx] = nd; queue[tail++] = idx; }
      }
    }
  }
  return dist;
}

interface SolveOutcome {
  solution: Solution | null;
  reason: 'solved' | 'infeasible' | 'budget';
}

/** A* over slides with compact numeric states. `maxCost` bounds the total solution
 *  length searched (Infinity for exact optimal). */
function solveCore(start: BoardState, maxNodes: number, maxCost: number): SolveOutcome {
  const { rows, cols } = start;
  const n = rows * cols;
  const holePos = start.hole.r * cols + start.hole.c;

  const pieceIds: string[] = ['ball'];
  const pieceW: number[] = [1];
  const pieceH: number[] = [1];
  for (const b of start.blocks) { pieceIds.push(b.id); pieceW.push(b.w); pieceH.push(b.h); }
  const P = pieceIds.length;

  // Position of each piece packed 6 bits at a time (grids up to 8x8).
  const weights: number[] = [1];
  for (let i = 1; i < P; i++) weights.push(weights[i - 1] * 64);

  const startPos = new Int32Array(P);
  startPos[0] = start.ball.r * cols + start.ball.c;
  for (let i = 0; i < start.blocks.length; i++) startPos[i + 1] = start.blocks[i].r * cols + start.blocks[i].c;
  let startKey = 0;
  for (let i = 0; i < P; i++) startKey += startPos[i] * weights[i];

  if (startPos[0] === holePos) return { solution: { moves: 0, slides: [] }, reason: 'solved' };

  const hField = ballDistanceField(start);
  if (hField[startPos[0]] < 0) return { solution: null, reason: 'infeasible' };

  const hF: number[] = [];
  const hG: number[] = [];
  const hK: number[] = [];

  const push = (f: number, g: number, k: number) => {
    let i = hF.length;
    hF.push(f); hG.push(g); hK.push(k);
    while (i > 0) {
      const p = (i - 1) >> 1;
      const pf = hF[p], pg = hG[p];
      if (pf < f || (pf === f && pg >= g)) break;
      hF[i] = pf; hG[i] = pg; hK[i] = hK[p];
      i = p;
    }
    hF[i] = f; hG[i] = g; hK[i] = k;
  };

  let outG = 0, outK = 0;
  const pop = (): boolean => {
    const len = hF.length;
    if (len === 0) return false;
    outG = hG[0]; outK = hK[0];
    const lastF = hF.pop()!, lastG = hG.pop()!, lastK = hK.pop()!;
    const newLen = len - 1;
    if (newLen > 0) {
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        if (l >= newLen) break;
        let m = l;
        const r = l + 1;
        if (r < newLen) {
          const af = hF[r], ag = hG[r], bf = hF[l], bg = hG[l];
          if (af < bf || (af === bf && ag > bg)) m = r;
        }
        const mf = hF[m], mg = hG[m];
        if (!(mf < lastF || (mf === lastF && mg > lastG))) break;
        hF[i] = mf; hG[i] = mg; hK[i] = hK[m];
        i = m;
      }
      hF[i] = lastF; hG[i] = lastG; hK[i] = lastK;
    }
    return true;
  };

  // value = (moveInfo << 8) | g
  const infoMap = new Map<number, number>();
  const pos = new Int32Array(P);
  const occ = new Uint8Array(n);
  const deltas = [-cols, cols, -1, 1];

  infoMap.set(startKey, 0);
  push(hField[startPos[0]], 0, startKey);

  let nodes = 0;
  while (pop()) {
    const g = outG, key = outK;
    const packed = infoMap.get(key);
    if (packed === undefined || (packed & 255) !== g) continue; // stale entry
    let t = key;
    for (let i = 0; i < P; i++) {
      pos[i] = t % 64;
      t = Math.floor(t / 64);
    }
    if (pos[0] === holePos) {
      const slides: Slide[] = [];
      let cur = key;
      while (cur !== startKey) {
        const info = infoMap.get(cur)! >>> 8;
        const to = info & 255;
        const from = (info >>> 8) & 255;
        const d = (info >>> 16) & 3;
        const pidx = info >>> 18;
        slides.push({
          pieceId: pieceIds[pidx],
          dir: DIRS[d],
          from: { r: Math.floor(from / cols), c: from % cols },
          to: { r: Math.floor(to / cols), c: to % cols },
        });
        cur = cur + (from - to) * weights[pidx];
      }
      slides.reverse();
      return { solution: { moves: slides.length, slides }, reason: 'solved' };
    }
    if (++nodes > maxNodes) return { solution: null, reason: 'budget' };

    occ.fill(0);
    for (const rock of start.rocks) occ[rock.r * cols + rock.c] = 1;
    for (let i = 0; i < P; i++) {
      const p = pos[i];
      const r = Math.floor(p / cols);
      const c = p - r * cols;
      const w = pieceW[i], hh = pieceH[i];
      for (let rr = r; rr < r + hh; rr++) {
        const base = rr * cols;
        for (let cc = c; cc < c + w; cc++) occ[base + cc] = 1;
      }
    }

    for (let i = 0; i < P; i++) {
      const p = pos[i];
      const r = Math.floor(p / cols);
      const c = p - r * cols;
      const w = pieceW[i], hh = pieceH[i];
      const ng = g + 1;
      for (let d = 0; d < 4; d++) {
        let maxS = 0;
        if (d === 0) {
          while (r - maxS - 1 >= 0) {
            const base = (r - maxS - 1) * cols;
            let blocked = false;
            for (let cc = c; cc < c + w; cc++) { if (occ[base + cc]) { blocked = true; break; } }
            if (blocked) break;
            maxS++;
          }
        } else if (d === 1) {
          while (r + hh + maxS < rows) {
            const base = (r + hh + maxS) * cols;
            let blocked = false;
            for (let cc = c; cc < c + w; cc++) { if (occ[base + cc]) { blocked = true; break; } }
            if (blocked) break;
            maxS++;
          }
        } else if (d === 2) {
          while (c - maxS - 1 >= 0) {
            const col = c - maxS - 1;
            let blocked = false;
            for (let rr = r; rr < r + hh; rr++) { if (occ[rr * cols + col]) { blocked = true; break; } }
            if (blocked) break;
            maxS++;
          }
        } else {
          while (c + w + maxS < cols) {
            const col = c + w + maxS;
            let blocked = false;
            for (let rr = r; rr < r + hh; rr++) { if (occ[rr * cols + col]) { blocked = true; break; } }
            if (blocked) break;
            maxS++;
          }
        }
        if (maxS === 0) continue;
        const delta = deltas[d];
        const weight = weights[i];
        const infoBase = ((i * 4 + d) * 256 + p) * 256;
        for (let s = 1; s <= maxS; s++) {
          const newPos = p + delta * s;
          const nk = key + (newPos - p) * weight;
          const prev = infoMap.get(nk);
          if (prev !== undefined && (prev & 255) <= ng) continue;
          const ballPos = i === 0 ? newPos : pos[0];
          const hv = hField[ballPos];
          if (hv < 0) continue;
          const nf = ng + hv;
          if (nf > maxCost) continue;
          infoMap.set(nk, (((infoBase + newPos) << 8) | ng) >>> 0);
          push(nf, ng, nk);
        }
      }
    }
  }
  return { solution: null, reason: 'infeasible' };
}

/** A* over slides (optimal). Returns optimal solution or null (respecting a node budget). */
export function solveBoard(start: BoardState, maxNodes = 250000): Solution | null {
  return solveCore(start, maxNodes, Infinity).solution;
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

const key = (r: number, c: number) => r + ',' + c;
function randInt(n: number) { return Math.floor(Math.random() * n); }
function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface MazeCfg { walls: number; gapMode: 'ends' | 'random'; blockBias: number }

const TIER_CFGS: MazeCfg[][] = [
  [{ walls: 1, gapMode: 'ends', blockBias: 0.5 }],
  [{ walls: 1, gapMode: 'ends', blockBias: 0.5 }, { walls: 1, gapMode: 'random', blockBias: 0.5 }],
  [{ walls: 1, gapMode: 'random', blockBias: 0.5 }],
  [{ walls: 1, gapMode: 'random', blockBias: 0.5 }, { walls: 2, gapMode: 'random', blockBias: 0.5 }],
  [{ walls: 1, gapMode: 'random', blockBias: 0.5 }, { walls: 2, gapMode: 'random', blockBias: 0.5 }],
  [{ walls: 2, gapMode: 'random', blockBias: 0.5 }, { walls: 2, gapMode: 'random', blockBias: 0.5 }, { walls: 1, gapMode: 'random', blockBias: 0.5 }],
];

function pickWallRows(rows: number, walls: number): number[] {
  if (walls <= 0) return [];
  const candidates: number[] = [];
  for (let r = 1; r <= rows - 2; r++) candidates.push(r);
  if (walls === 1) return [candidates[randInt(candidates.length)]];
  // two walls, keeping at least one free row between them
  const pairs: number[][] = [];
  for (let i = 0; i < candidates.length; i++) {
    for (let j = i + 1; j < candidates.length; j++) {
      if (candidates[j] - candidates[i] >= 2) pairs.push([candidates[i], candidates[j]]);
    }
  }
  if (!pairs.length) return [candidates[0]];
  return pairs[randInt(pairs.length)];
}

function mazeBoard(tierIdx: number, cfg: MazeCfg): BoardState | null {
  const tier = TIERS[tierIdx];
  const { rows, cols } = tier;
  const taken = new Set<string>();
  const rocks: Cell[] = [];
  const gaps: Cell[] = [];

  const wallRows = pickWallRows(rows, cfg.walls);
  wallRows.forEach((wr, i) => {
    const gapC = cfg.gapMode === 'ends' ? (i % 2 === 0 ? cols - 1 : 0) : randInt(cols);
    gaps.push({ r: wr, c: gapC });
    for (let c = 0; c < cols; c++) {
      if (c === gapC) continue;
      rocks.push({ r: wr, c });
      taken.add(key(wr, c));
    }
  });

  const corners: Cell[] = shuffle([
    { r: 0, c: 0 }, { r: 0, c: cols - 1 }, { r: rows - 1, c: 0 }, { r: rows - 1, c: cols - 1 },
  ]);
  const ball = corners[0];
  const hole = corners[1];
  taken.add(key(ball.r, ball.c));
  taken.add(key(hole.r, hole.c));

  const gapCells = gaps.filter((g) => !taken.has(key(g.r, g.c)));
  const blocks: Block[] = [];
  for (let i = 0; i < tier.blocks; i++) {
    const isDomino = i < tier.dominoes;
    const horiz = Math.random() < 0.5;
    const w = isDomino && horiz ? 2 : 1;
    const h = isDomino && !horiz ? 2 : 1;
    let placed = false;
    if (gapCells.length && Math.random() < cfg.blockBias) {
      const g = gapCells[randInt(gapCells.length)];
      const cells = pieceCells({ r: g.r, c: g.c, w, h });
      const fits = cells.every((x) => x.r >= 0 && x.c >= 0 && x.r < rows && x.c < cols && !taken.has(key(x.r, x.c)));
      if (fits) {
        cells.forEach((x) => taken.add(key(x.r, x.c)));
        blocks.push({ id: `b${i}`, r: g.r, c: g.c, w, h });
        placed = true;
      }
    }
    for (let tries = 0; tries < 80 && !placed; tries++) {
      const r = randInt(rows - h + 1), c = randInt(cols - w + 1);
      const cells = pieceCells({ r, c, w, h });
      if (cells.some((x) => taken.has(key(x.r, x.c)))) continue;
      cells.forEach((x) => taken.add(key(x.r, x.c)));
      blocks.push({ id: `b${i}`, r, c, w, h });
      placed = true;
    }
    if (!placed) return null;
  }
  return { rows, cols, ball, hole, blocks, rocks };
}

export interface GeneratedBoard { board: BoardState; optimal: number; solution: Slide[] }

function tryGenerateTier(tierIdx: number): GeneratedBoard | null {
  const tier = TIERS[tierIdx];
  const cfgs = TIER_CFGS[tierIdx];
  const attempts = tierIdx >= 4 ? 40 : 50;
  const nodeBudget = tierIdx === 5 ? 12000 : tierIdx === 4 ? 8000 : 40000;
  let bestAbove: GeneratedBoard | null = null;

  for (let attempt = 0; attempt < attempts; attempt++) {
    const cfg = cfgs[attempt % cfgs.length];
    const board = mazeBoard(tierIdx, cfg);
    if (!board || isSolved(board)) continue;

    // Bounded search: only cares about solutions within the tier band.
    const out = solveCore(board, nodeBudget, tier.maxOpt);
    if (out.solution) {
      if (out.solution.moves >= tier.minOpt) {
        return { board, optimal: out.solution.moves, solution: out.solution.slides };
      }
      continue;
    }
    // Probe for an above-band fallback only near the end of the attempt budget.
    if (out.reason === 'infeasible' && !bestAbove && attempt >= attempts - 5) {
      const relaxed = solveCore(board, nodeBudget, tier.maxOpt + 3);
      if (relaxed.solution && relaxed.solution.moves > tier.maxOpt) {
        bestAbove = { board, optimal: relaxed.solution.moves, solution: relaxed.solution.slides };
      }
    }
  }
  return bestAbove;
}

export function generateBoard(tierIndex: number): GeneratedBoard {
  const clamped = Math.max(0, Math.min(TIERS.length - 1, tierIndex));
  for (let t = clamped; t >= 0; t--) {
    const result = tryGenerateTier(t);
    if (result) return result;
  }
  return { board: SEED_BOARD, optimal: 3, solution: solveBoard(SEED_BOARD)?.slides ?? [] };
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
