import type { ReactNode } from 'react';
import { ArrowLeft, Star } from 'lucide-react';

export function fmtAonClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function AonFrame(props: {
  title: string;
  level: number;
  clock: string;
  fraction: number;
  splash?: string | null;
  backLabel?: string;
  onBack?: () => void;
  onExit?: () => void;
  children: ReactNode;
}) {
  const pct = Math.max(0, Math.min(1, props.fraction)) * 100;
  return (
    <div className="aon-page">
      <div className="aon-canvas">
        <header className="aon-header">
          <div className="flex min-w-0 items-center gap-2.5">
            {props.onBack && (
              <button
                type="button"
                className="aon-back"
                onClick={props.onBack}
                aria-label={props.backLabel ?? 'Back'}
                title={props.backLabel ?? 'Back'}
              >
                <ArrowLeft size={16} />
                <span>{props.backLabel ?? 'Back'}</span>
              </button>
            )}
            <span className="aon-logo">Aon</span>
            <span className="aon-slashes">//</span>
            <span className="truncate">{props.title}</span>
          </div>
          <div className="flex items-center gap-3 whitespace-nowrap text-[13px]">
            {props.onExit && (
              <button type="button" className="aon-exit" onClick={props.onExit}>exit</button>
            )}
            <div className="flex items-center gap-1.5">
              <Star size={15} fill="currentColor" strokeWidth={0} />
              <span>Level {props.level}</span>
            </div>
          </div>
        </header>
        {props.splash ? (
          <div className="aon-splash flex-1">{props.splash}</div>
        ) : (
          <>
            <div className="aon-status">
              <div className="aon-bar-track" aria-hidden>
                <div className="aon-bar-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="aon-clock tnum">{props.clock}</span>
            </div>
            <div className="aon-body">{props.children}</div>
          </>
        )}
      </div>
    </div>
  );
}

export function AonResults(props: {
  headline: string;
  rows: { label: string; value: string }[];
  verdict: string;
  onHome: () => void;
  onAgain: () => void;
  againLabel: string;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-5 py-10">
      <button type="button" className="aon-btn aon-btn-soft mb-5 self-start" onClick={props.onHome}>
        <ArrowLeft size={15} /> Back to Home
      </button>
      <div className="w-full max-w-[560px]">
        <h1 className="mb-2 text-center text-[26px] font-normal" style={{ color: '#33414f' }}>Test complete</h1>
        <p className="mb-5 text-center text-[17px]" style={{ color: '#3e403d' }}>{props.headline}</p>
        <div className="aon-panel rounded-sm p-5">
          <dl className="space-y-2.5">
            {props.rows.map((r) => (
              <div
                key={r.label}
                className="flex items-center justify-between gap-4 border-b pb-2.5 last:border-0 last:pb-0"
                style={{ borderColor: '#d6d9d5' }}
              >
                <dt className="text-sm" style={{ color: '#646a66' }}>{r.label}</dt>
                <dd className="tnum text-sm font-semibold" style={{ color: '#333a36' }}>{r.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-4 text-center text-[13px] leading-relaxed" style={{ color: '#6c716d' }}>{props.verdict}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" className="aon-btn" onClick={props.onAgain}>{props.againLabel}</button>
          <button type="button" className="aon-btn aon-btn-alt" onClick={props.onHome}>home</button>
        </div>
      </div>
    </div>
  );
}
