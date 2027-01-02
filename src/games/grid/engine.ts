export interface Cell { r: number; c: number }
export type DistractionKind = 'symmetry' | 'rotation' | 'equation';

export interface LineSegment { r1: number; c1: number; r2: number; c2: number }

export interface Distraction {
  kind: DistractionKind;
  answerYes: boolean;
  /** symmetry / rotation */
  gridA?: boolean[][];
  gridB?: boolean[][];
  /** equation (line arithmetic on a 3x3 dot lattice) */
  eqA?: LineSegment[];
  eqB?: LineSegment[];
  eqOp?: '+' | '−';
  eqResult?: LineSegment[];
}

/* ---------- helpers ---------- */
function emptyGrid(rows: number, cols: number): boolean[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(false) as boolean[]);
}
function cloneGrid(g: boolean[][]): boolean[][] { return g.map((row) => [...row]); }
function randInt(n: number) { return Math.floor(Math.random() * n); }

function randomPattern(rows: number, cols: number, density = 0.32): boolean[][] {
  const g = emptyGrid(rows, cols);
  let any = false;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (Math.random() < density) { g[r][c] = true; any = true; }
  }
  if (!any) g[randInt(rows)][randInt(cols)] = true;
  return g;
}

function mirrorV(g: boolean[][]): boolean[][] {
  return g.map((row) => [...row].reverse());
}
function rotate90(g: boolean[][]): boolean[][] {
  const rows = g.length, cols = g[0].length;
  const out = emptyGrid(cols, rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out[c][rows - 1 - r] = g[r][c];
  return out;
}
function gridsEqual(a: boolean[][], b: boolean[][]): boolean {
  if (a.length !== b.length || a[0].length !== b[0].length) return false;
  for (let r = 0; r < a.length; r++) for (let c = 0; c < a[0].length; c++) if (a[r][c] !== b[r][c]) return false;
  return true;
}
function flipOneCell(g: boolean[][]): boolean[][] {
  const out = cloneGrid(g);
  for (let tries = 0; tries < 30; tries++) {
    const r = randInt(out.length), c = randInt(out[0].length);
    out[r][c] = !out[r][c];
    if (!gridsEqual(out, g)) return out;
  }
  return out;
}

/* ---------- distraction generators ---------- */

export function makeSymmetry(): Distraction {
  const rows = 8, cols = 8;
  const yes = Math.random() < 0.5;
  const g = emptyGrid(rows, cols);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols / 2; c++) {
      const v = Math.random() < 0.42;
      g[r][c] = v;
      g[r][cols - 1 - c] = yes ? v : Math.random() < 0.5;
    }
  }
  if (!g.some((row) => row.some(Boolean))) g[randInt(rows)][0] = true;
  if (!yes && isVerticallySymmetric(g)) g[0][0] = !g[0][0];
  return { kind: 'symmetry', answerYes: yes, gridA: g };
}

export function isVerticallySymmetric(g: boolean[][]): boolean {
  const cols = g[0].length;
  for (const row of g) for (let c = 0; c < cols; c++) if (row[c] !== row[cols - 1 - c]) return false;
  return true;
}

export function makeRotation(): Distraction {
  const size = 5;
  const base = randomPattern(size, size, 0.42);
  const yes = Math.random() < 0.5;
  let b = base;
  const turns = randInt(4); // 0..3 quarter turns
  for (let i = 0; i < turns; i++) b = rotate90(b);
  if (!yes) {
    // rotated AND mirrored, or perturbed -> not a pure rotation
    if (Math.random() < 0.5) b = mirrorV(b);
    else b = flipOneCell(b);
    // guard: ensure it's genuinely not any pure rotation of base
    for (let tries = 0; tries < 8; tries++) {
      let probe = base;
      let accidentally = false;
      for (let i = 0; i < 4; i++) { if (gridsEqual(probe, b)) accidentally = true; probe = rotate90(probe); }
      if (!accidentally) break;
      b = flipOneCell(b);
    }
  }
  return { kind: 'rotation', answerYes: yes, gridA: base, gridB: b };
}

const LATTICE = 3;
function buildSegmentPool(): LineSegment[] {
  const segs: LineSegment[] = [];
  const dirs: [number, number][] = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < LATTICE; r++) {
    for (let c = 0; c < LATTICE; c++) {
      for (const [dr, dc] of dirs) {
        const r2 = r + dr, c2 = c + dc;
        if (r2 >= 0 && r2 < LATTICE && c2 >= 0 && c2 < LATTICE) segs.push({ r1: r, c1: c, r2, c2 });
      }
    }
  }
  return segs;
}
const SEGMENT_POOL = buildSegmentPool();

function segKey(s: LineSegment): string {
  const a = `${s.r1},${s.c1}`;
  const b = `${s.r2},${s.c2}`;
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

function pickSegments(count: number): LineSegment[] {
  const pool = [...SEGMENT_POOL];
  const out: LineSegment[] = [];
  for (let i = 0; i < count && pool.length; i++) out.push(pool.splice(randInt(pool.length), 1)[0]);
  return out;
}

export function makeEquation(): Distraction {
  const eqA = pickSegments(2 + randInt(3));
  let eqB = pickSegments(1 + randInt(3));
  const op: '+' | '−' = Math.random() < 0.5 ? '+' : '−';

  const apply = (a: LineSegment[], b: LineSegment[]): LineSegment[] => {
    if (op === '+') {
      const seen = new Set(a.map(segKey));
      const out = [...a];
      for (const s of b) { const k = segKey(s); if (!seen.has(k)) { seen.add(k); out.push(s); } }
      return out;
    }
    const remove = new Set(b.map(segKey));
    return a.filter((s) => !remove.has(segKey(s)));
  };

  let correct = apply(eqA, eqB);
  if (op === '−' && correct.length === 0) {
    // make sure subtraction leaves at least one line
    const keep = eqA[randInt(eqA.length)];
    eqB = eqB.filter((s) => segKey(s) !== segKey(keep));
    correct = apply(eqA, eqB);
  }
  if (correct.length === 0) correct = [eqA[0]];

  const yes = Math.random() < 0.5;
  const eqResult = [...correct];
  if (!yes) {
    const used = new Set(eqResult.map(segKey));
    const unused = SEGMENT_POOL.filter((s) => !used.has(segKey(s)));
    const canRemove = eqResult.length > 1;
    const canAdd = unused.length > 0;
    if (canRemove && (!canAdd || Math.random() < 0.5)) {
      eqResult.splice(randInt(eqResult.length), 1);
    } else if (canAdd) {
      eqResult.push(unused[randInt(unused.length)]);
    }
  }
  return { kind: 'equation', answerYes: yes, eqA, eqB, eqOp: op, eqResult };
}

export function makeDistraction(): Distraction {
  const kinds: DistractionKind[] = ['symmetry', 'rotation', 'equation'];
  const kind = kinds[randInt(kinds.length)];
  if (kind === 'symmetry') return makeSymmetry();
  if (kind === 'rotation') return makeRotation();
  return makeEquation();
}

/* ---------- dot sequences ---------- */

export function makeDotSequence(rows: number, cols: number, count: number): Cell[] {
  const used = new Set<string>();
  const out: Cell[] = [];
  let guard = 0;
  while (out.length < count && guard++ < 500) {
    const cell = { r: randInt(rows), c: randInt(cols) };
    const k = `${cell.r},${cell.c}`;
    if (used.has(k)) continue;
    used.add(k);
    out.push(cell);
  }
  return out;
}

/** Grade recall by index: correctCount = positions matching the true dot at same index. */
export function gradeRecall(trueSeq: Cell[], tapped: Cell[]): { correct: number; total: number; perIndex: boolean[] } {
  const perIndex = trueSeq.map((cell, i) => !!tapped[i] && tapped[i].r === cell.r && tapped[i].c === cell.c);
  return { correct: perIndex.filter(Boolean).length, total: trueSeq.length, perIndex };
}

export const GRID_ROWS = 4;
export const GRID_COLS = 5;
export const ROUNDS = [
  { round: 1, tasks: 3, dots: 3 },
  { round: 2, tasks: 3, dots: 4 },
  { round: 3, tasks: 3, dots: 5 },
];
