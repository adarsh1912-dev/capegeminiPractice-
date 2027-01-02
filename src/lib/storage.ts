export interface SessionRecord {
  game: 'motion' | 'grid' | 'debug';
  mode: 'exam' | 'practice';
  date: string; // ISO
  summary: string;
  scorePercent: number; // 0..100, for graphs/bests
}

export interface Progress {
  bests: Partial<Record<string, number>>; // key e.g. "motion-exam"
  history: SessionRecord[];
  lastPracticeDay: string | null;
  practiceDays: string[]; // YYYY-MM-DD unique
}

const KEY = 'capgemini-practice-v1';

const empty: Progress = { bests: {}, history: [], lastPracticeDay: null, practiceDays: [] };

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...empty };
    const parsed = JSON.parse(raw) as Progress;
    return { bests: parsed.bests ?? {}, history: parsed.history ?? [], lastPracticeDay: parsed.lastPracticeDay ?? null, practiceDays: parsed.practiceDays ?? [] };
  } catch {
    return { ...empty };
  }
}

export function saveProgress(p: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage unavailable */ }
}

export function recordSession(p: Progress, rec: Omit<SessionRecord, 'date'>): Progress {
  const today = new Date().toISOString().slice(0, 10);
  const key = `${rec.game}-${rec.mode}`;
  const bests = { ...p.bests };
  if (rec.scorePercent > (bests[key] ?? -1)) bests[key] = rec.scorePercent;
  const practiceDays = p.practiceDays.includes(today) ? p.practiceDays : [...p.practiceDays, today];
  const next: Progress = {
    bests,
    history: [{ ...rec, date: new Date().toISOString() }, ...p.history].slice(0, 40),
    lastPracticeDay: today,
    practiceDays,
  };
  saveProgress(next);
  return next;
}

export function bestFor(p: Progress, game: 'motion' | 'grid' | 'debug', mode: 'exam' | 'practice'): number | undefined {
  return p.bests[`${game}-${mode}`];
}
