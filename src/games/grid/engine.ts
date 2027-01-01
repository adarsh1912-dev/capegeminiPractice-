export interface Cell { r: number; c: number }
export type DistractionKind = 'symmetry' | 'rotation' | 'equation';

export interface Distraction {
  kind: DistractionKind;
  answerYes: boolean;
  /** symmetry / rotation */
  gridA?: boolean[][];
  gridB?: boolean[][];
  /** equation */
  eqA?: boolean[][];
  eqB?: boolean[][];
  eqOp?: '+' | '−';
  eqResult?: boolean[][];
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
  const rows = 4, cols = 5;
  const yes = Math.random() < 0.5;
  let g = randomPattern(rows, cols);
  if (yes) {
    // make symmetric about vertical axis, then mirror is itself
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (c > cols / 2) g[r][c] = g[r][cols - 1 - c];
    }
  } else {
    // ensure NOT vertically symmetric: clear mirror pairs until asymmetric
    let tries = 0;
    while (isVerticallySymmetric(g) && tries++ < 20) g = flipOneCell(g);
    if (isVerticallySymmetric(g)) g[0][0] = !g[0][cols - 1];
  }
  return { kind: 'symmetry', answerYes: yes, gridA: g };
}

export function isVerticallySymmetric(g: boolean[][]): boolean {
  const cols = g[0].length;
  for (const row of g) for (let c = 0; c < cols; c++) if (row[c] !== row[cols - 1 - c]) return false;
  return true;
}

export function makeRotation(): Distraction {
  const size = 4;
  const base = randomPattern(size, size, 0.35);
  const yes = Math.random() < 0.5;
  let b = base;
  const turns = randInt(4); // 0..3 quarter turns
  for (let i = 0; i < turns; i++) b = rotate90(b);
  if (!yes) {
    // rotated AND mirrored, or perturbed -> not a pure rotation
    if (Math.random() < 0.5) b = mirrorV(b);
    else b = flipOneCell(b);
    // guard: ensure it's genuinely not any pure rotation of base
    let probe = base;
    let accidentally = false;
    for (let i = 0; i < 4; i++) { if (gridsEqual(probe, b)) accidentally = true; probe = rotate90(probe); }
    if (accidentally) b = flipOneCell(b);
  }
  return { kind: 'rotation', answerYes: yes, gridA: base, gridB: b };
}

export function makeEquation(): Distraction {
  const size = 4;
  // operate on sets of "lines" (filled cells in a row-major mask)
  const mask = (g: boolean[][]) => g.flatMap((row) => row.map((v) => (v ? 1 : 0)));
  const unmask = (m: number[]) => {
    const g = emptyGrid(size, size);
    m.forEach((v, i) => { g[Math.floor(i / size)][i % size] = !!v; });
    return g;
  };
  const a = randomPattern(size, size, 0.3);
  const b = randomPattern(size, size, 0.25);
  const op: '+' | '−' = Math.random() < 0.5 ? '+' : '−';
  const ma = mask(a), mb = mask(b);
  const correct = ma.map((v, i) => (op === '+' ? (v || mb[i] ? 1 : 0) : v && !mb[i] ? 1 : 0));
  const yes = Math.random() < 0.5;
  let result = unmask(correct);
  if (!yes) result = flipOneCell(result);
  return { kind: 'equation', answerYes: yes, eqA: a, eqB: b, eqOp: op, eqResult: result };
}

export function makeDistraction(): Distraction {
  const kinds: DistractionKind[] = ['symmetry', 'rotation', 'equation'];
  const kind = kinds[randInt(kinds.length)];
  if (kind === 'symmetry') return makeSymmetry();
  if (kind === 'rotation') return makeRotation();
  return makeEquation();
}

/* ---------- dot sequences ---------- */

export function makeDotSequence(gridSize: number, count: number): Cell[] {
  const used = new Set<string>();
  const out: Cell[] = [];
  let guard = 0;
  while (out.length < count && guard++ < 500) {
    const cell = { r: randInt(gridSize), c: randInt(gridSize) };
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

export const GRID_SIZE = 5;
export const ROUNDS = [
  { round: 1, tasks: 3, dots: 3 },
  { round: 2, tasks: 3, dots: 4 },
  { round: 3, tasks: 3, dots: 5 },
];
