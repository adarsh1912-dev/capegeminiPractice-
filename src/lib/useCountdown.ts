import { useEffect, useRef, useState } from 'react';

/** Countdown in whole seconds; calls onExpire once when it hits 0. Pausable.
 *  Restarts from totalSeconds whenever it enters the running state. */
export function useCountdown(totalSeconds: number, running: boolean, onExpire?: () => void) {
  const [remaining, setRemaining] = useState(totalSeconds);
  const cbRef = useRef(onExpire);
  cbRef.current = onExpire;

  useEffect(() => {
    if (!running) return;
    let left = Math.max(0, totalSeconds);
    let expired = false;
    setRemaining(left);
    if (left <= 0) {
      if (!expired) { expired = true; cbRef.current?.(); }
      return;
    }
    const expire = () => {
      setRemaining(0);
      if (!expired) { expired = true; cbRef.current?.(); }
    };
    const id = window.setInterval(() => {
      left -= 1;
      setRemaining(Math.max(0, left));
      if (left <= 0) {
        window.clearInterval(id);
        expire();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, totalSeconds]);

  return remaining;
}

export function fmtClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}
