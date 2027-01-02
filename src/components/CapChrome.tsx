import type { ReactNode } from 'react';
import { LogOut, Timer } from 'lucide-react';

export function fmtCapClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function CapTopBar(props: {
  title: string;
  timer?: string;
  urgent?: boolean;
  onExit: () => void;
  children?: ReactNode;
}) {
  return (
    <header className="cap-topbar">
      <span className="cap-brand">Capgemini</span>
      <span className="cap-divider" aria-hidden />
      <span className="cap-title">{props.title}</span>
      {props.children}
      <div className="ml-auto flex items-center gap-2.5">
        {props.timer && (
          <span className={`cap-timer tnum${props.urgent ? ' is-urgent' : ''}`}>
            <Timer size={15} /> {props.timer}
          </span>
        )}
        <button type="button" className="cap-exit" onClick={props.onExit}>
          <LogOut size={13} /> Exit
        </button>
      </div>
    </header>
  );
}
