import { generateBoard, solveBoard, type BoardState, type GeneratedBoard, type Solution } from './engine';

interface Pending {
  resolve: (value: unknown) => void;
  reject: (err: Error) => void;
}

let worker: Worker | null = null;
let unavailable = false;
let nextId = 1;
const pending = new Map<number, Pending>();

function failAll(err: Error) {
  for (const [id, p] of pending) {
    pending.delete(id);
    p.reject(err);
  }
}

function getWorker(): Worker | null {
  if (unavailable) return null;
  if (worker) return worker;
  if (typeof Worker === 'undefined') {
    unavailable = true;
    return null;
  }
  try {
    worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (ev: MessageEvent) => {
      const msg = ev.data;
      const p = pending.get(msg.id);
      if (!p) return;
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(msg.error));
      else p.resolve(msg.result);
    };
    worker.onerror = () => {
      unavailable = true;
      worker = null;
      failAll(new Error('Motion worker failed'));
    };
    return worker;
  } catch {
    unavailable = true;
    return null;
  }
}

function request<T>(payload: Record<string, unknown>): Promise<T> {
  const w = getWorker();
  if (!w) {
    try {
      if (payload.type === 'generate') return Promise.resolve(generateBoard(payload.tier as number) as T);
      if (payload.type === 'solve') return Promise.resolve(solveBoard(payload.board as BoardState) as T);
    } catch (err) {
      return Promise.reject(err);
    }
    return Promise.reject(new Error('Unsupported request'));
  }
  const id = nextId++;
  return new Promise<T>((resolve, reject) => {
    pending.set(id, {
      resolve: (value) => resolve(value as T),
      reject,
    });
    try {
      w.postMessage({ ...payload, id });
    } catch (err) {
      pending.delete(id);
      reject(err instanceof Error ? err : new Error(String(err)));
    }
  });
}

export function requestBoard(tier: number): Promise<GeneratedBoard> {
  return request<GeneratedBoard>({ type: 'generate', tier });
}

export function prefetchBoard(tier: number): void {
  const w = getWorker();
  if (!w) return;
  try { w.postMessage({ type: 'prefetch', tier }); } catch { /* ignore */ }
}

export function requestSolve(board: BoardState): Promise<Solution | null> {
  return request<Solution | null>({ type: 'solve', board });
}
