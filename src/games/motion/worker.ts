import { generateBoard, solveBoard, type BoardState, type GeneratedBoard, type Solution } from './engine';

const cache = new Map<number, GeneratedBoard>();

const post = (msg: unknown) => (self as unknown as { postMessage(m: unknown): void }).postMessage(msg);

self.addEventListener('message', (ev: MessageEvent) => {
  const msg = ev.data;
  if (msg.type === 'prefetch') {
    const tier = msg.tier as number;
    if (!cache.has(tier)) {
      try { cache.set(tier, generateBoard(tier)); } catch { /* ignore */ }
    }
    return;
  }
  if (msg.type === 'generate') {
    try {
      const cached = cache.get(msg.tier as number);
      if (cached) {
        cache.delete(msg.tier as number);
        post({ id: msg.id, result: cached });
        return;
      }
      post({ id: msg.id, result: generateBoard(msg.tier as number) });
    } catch (err) {
      post({ id: msg.id, error: String(err) });
    }
    return;
  }
  if (msg.type === 'solve') {
    try {
      post({ id: msg.id, result: solveBoard(msg.board as BoardState) as Solution | null });
    } catch (err) {
      post({ id: msg.id, error: String(err) });
    }
  }
});
