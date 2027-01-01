import { useEffect, useRef, useState } from 'react';

/** Countdown in whole seconds; calls onExpire once when it hits 0. Pausable. */
export function useCountdown(totalSeconds: number, running: boolean, onExpire?: () => void) {
  const [remaining, setRemaining] = useState(totalSeconds);
  const expiredRef = useRef(false);
  const cbRef = useRef(onExpire);
  cbRef.current = onExpire;

  useEffect(() => { setRemaining(totalSeconds); expiredRef.current = false; }, [totalSeconds]);

  useEffect(() => {
    if (!running) return;
    if (remaining <= 0) {
      if (!expiredRef.current) { expiredRef.current = true; cbRef.current?.(); }
      return;
    }
    const id = window.setTimeout(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [remaining, running]);

  return remaining;
}

export function fmtClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}
