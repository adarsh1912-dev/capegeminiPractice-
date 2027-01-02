import { Bug, Clock3, Flame, Grid3X3, History, Move, Play, Timer } from 'lucide-react';
import { bestFor, type Progress } from '../lib/storage';

type Route = { screen: 'home' } | { screen: 'motion' | 'grid' | 'debug'; mode: 'exam' | 'practice'; key: number };

export default function Home({ progress, go }: { progress: Progress; go: (r: Route) => void }) {
  const days = progress.practiceDays.length;
  const latest = progress.history.slice(0, 6);

  const card = (
    game: 'motion' | 'grid' | 'debug',
    title: string,
    mins: string,
    blurb: string,
    icon: React.ReactNode,
  ) => (
    <section key={game} className="card flex flex-col p-6">
      <div className="mb-3 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: 'var(--accent)', color: '#fff' }}>
          {icon}
        </span>
        <div>
          <h2 className="text-xl font-extrabold leading-tight">{title}</h2>
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
            <Clock3 size={13} /> {mins}
          </div>
        </div>
      </div>
      <p className="mb-4 flex-1 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{blurb}</p>
      <div className="mb-4 flex flex-wrap gap-2">
        <span className="chip tnum">Exam best: {bestFor(progress, game, 'exam') !== undefined ? `${bestFor(progress, game, 'exam')}%` : '—'}</span>
        <span className="chip tnum">Practice best: {bestFor(progress, game, 'practice') !== undefined ? `${bestFor(progress, game, 'practice')}%` : '—'}</span>
      </div>
      <div className="flex gap-2">
        <button className="btn btn-good flex-1" onClick={() => go({ screen: game, mode: 'practice', key: Date.now() })}>
          <Play size={17} /> Practice
        </button>
        <button className="btn btn-primary flex-1" onClick={() => go({ screen: game, mode: 'exam', key: Date.now() })}>
          <Timer size={17} /> Exam
        </button>
      </div>
    </section>
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10">
      <div className="mb-8 text-center">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
          Capgemini Exceller · Game-based assessment
        </p>
        <h1 className="text-4xl font-black leading-tight sm:text-5xl">Motion, Grid &amp; Debugging<br className="hidden sm:block" /> practice simulator</h1>
        <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed" style={{ color: 'var(--muted)' }}>
          Rehearse the timed rounds exactly as they run on test day — then drop into untimed practice with hints and worked solutions to fix what went wrong.
        </p>
        {days > 0 && (
          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="chip !text-sm" style={{ color: 'var(--warn)' }}><Flame size={15} /> {days} practice day{days === 1 ? '' : 's'} logged</span>
          </div>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {card(
          'motion',
          'Motion Challenge',
          'Exam · 6 minutes',
          'Slide the red ball into the hole in as few moves as possible. Drag pieces or use arrow keys — one straight slide is one move. Boards get harder as you solve; skip drops a level.',
          <Move size={24} />,
        )}
        {card(
          'grid',
          'Grid Challenge',
          'Exam · 12 minutes',
          'Dots light up one at a time — memorise their order while answering quick symmetry / rotation questions in between. Then tap them back in sequence. First-timers recall just over half; beat that.',
          <Grid3X3 size={24} />,
        )}
        {card(
          'debug',
          'Debugging Round',
          'Exam · 20 minutes',
          'Capgemini-style debugging assessment: 30 previously asked questions in C, C++ and Java. Fix the buggy program so every hidden test passes — your code is compiled and executed for real.',
          <Bug size={24} />,
        )}
      </div>

      <div className="card mt-6 p-5">
        <h3 className="mb-3 flex items-center gap-2 font-bold"><History size={18} style={{ color: 'var(--accent)' }} /> How to use this</h3>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
          <li><strong style={{ color: 'var(--fg)' }}>Learn in Practice</strong> — untimed, with Undo + Hint (Motion), true-path reveal (Grid), and line hints + explanations (Debugging).</li>
          <li><strong style={{ color: 'var(--fg)' }}>Rehearse in Exam</strong> — real clocks (6 / 12 / 20 min), adaptive difficulty, no hints, no undo.</li>
          <li><strong style={{ color: 'var(--fg)' }}>Track progress</strong> — your best scores and last sessions are saved in this browser.</li>
        </ol>
      </div>

      {latest.length > 0 && (
        <div className="card mt-5 p-5">
          <h3 className="mb-3 font-bold">Recent sessions</h3>
          <ul className="divide-y" style={{ borderColor: 'var(--line)' }}>
            {latest.map((h, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2 py-2.5 text-sm">
                <span className="font-semibold capitalize">{h.game}</span>
                <span className="chip !py-0.5 !text-xs uppercase">{h.mode}</span>
                <span className="tnum" style={{ color: 'var(--muted)' }}>{h.summary}</span>
                <span className="ml-auto text-xs" style={{ color: 'var(--muted)' }}>{new Date(h.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-8 text-center text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
        Independent practice tool in the Aon/cut-e game formats used by Capgemini's India Exceller assessment.
        Boards and questions are generated originals — not from the secure test. Not affiliated with Capgemini or Aon.
      </p>
    </main>
  );
}
