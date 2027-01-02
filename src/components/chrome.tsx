import type { ReactNode } from 'react';
import { ArrowLeft, Home, Timer, Trophy, X } from 'lucide-react';
import { fmtClock } from '../lib/useCountdown';

export function TopBar(props: {
  title: string;
  modeLabel: string;
  secondsLeft?: number;
  totalSeconds?: number;
  tally: ReactNode;
  onHome: () => void;
  onBack?: () => void;
  backLabel?: string;
}) {
  const urgent = props.secondsLeft !== undefined && props.secondsLeft <= 30;
  return (
    <header className="sticky top-0 z-30 border-b" style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}>
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3">
        {props.onBack && (
          <button type="button" className="btn btn-ghost !px-3" onClick={props.onBack} aria-label={props.backLabel ?? 'Back'} title={props.backLabel ?? 'Back'}>
            <ArrowLeft size={18} />
          </button>
        )}
        <button className="btn btn-ghost !px-3" onClick={props.onHome} aria-label="Back to home">
          <Home size={18} />
        </button>
        <div className="min-w-0">
          <div className="truncate text-base font-bold leading-tight">{props.title}</div>
          <div className="text-xs uppercase tracking-wide" style={{ color: 'var(--muted)' }}>{props.modeLabel}</div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {props.tally}
          {props.secondsLeft !== undefined && (
            <span
              className="tnum inline-flex items-center gap-2 rounded-full px-4 py-2 text-lg font-extrabold"
              style={{ background: urgent ? 'var(--accent)' : 'var(--surface-2)', color: '#fff' }}
            >
              <Timer size={19} /> {fmtClock(props.secondsLeft)}
            </span>
          )}
        </div>
      </div>
      {props.totalSeconds !== undefined && props.secondsLeft !== undefined && (
        <div className="h-1 w-full" style={{ background: 'var(--surface-2)' }}>
          <div
            className="h-full transition-[width] duration-1000 ease-linear"
            style={{ width: `${Math.max(0, (props.secondsLeft / props.totalSeconds) * 100)}%`, background: urgent ? 'var(--accent)' : 'var(--good)' }}
          />
        </div>
      )}
    </header>
  );
}

export function Tutorial(props: { title: string; children: ReactNode; cta: string; onStart: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4" style={{ background: 'rgba(2,6,23,.78)' }}>
      <div className="paper pop-in w-full max-w-lg p-6 shadow-2xl sm:p-8" role="dialog" aria-modal="true" aria-label={props.title}>
        <h2 className="mb-1 text-2xl font-extrabold">{props.title}</h2>
        <div className="mb-5 space-y-3 text-[15px] leading-relaxed">{props.children}</div>
        <button className="btn btn-primary w-full text-base" onClick={props.onStart}>{props.cta}</button>
      </div>
    </div>
  );
}

export function ResultsScreen(props: {
  title: string;
  headline: string;
  rows: { label: string; value: string }[];
  verdict: string;
  onHome: () => void;
  onAgain: () => void;
  againLabel: string;
}) {
  return (
    <div className="fade-in mx-auto w-full max-w-xl px-4 py-10">
      <div className="card p-6 text-center sm:p-8">
        <Trophy size={44} className="mx-auto mb-3" style={{ color: 'var(--warn)' }} />
        <h2 className="text-2xl font-extrabold">{props.title}</h2>
        <p className="mt-1 text-lg font-semibold" style={{ color: 'var(--good)' }}>{props.headline}</p>
        <dl className="mx-auto mt-6 max-w-sm space-y-2 text-left">
          {props.rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between rounded-lg px-3 py-2" style={{ background: 'var(--surface-2)' }}>
              <dt className="text-sm" style={{ color: 'var(--muted)' }}>{r.label}</dt>
              <dd className="tnum font-bold">{r.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mx-auto mt-5 max-w-sm text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{props.verdict}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button className="btn btn-primary" onClick={props.onAgain}>{props.againLabel}</button>
          <button className="btn btn-ghost" onClick={props.onHome}><Home size={17} /> Home</button>
        </div>
      </div>
    </div>
  );
}

export function CloseBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button className="btn btn-ghost !px-2.5 !py-2" onClick={onClick} aria-label={label}>
      <X size={17} />
    </button>
  );
}
