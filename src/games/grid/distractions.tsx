import { Check, Minus, Plus, X } from 'lucide-react';
import type { Distraction } from './engine';

function Pattern({ grid, cell = 22 }: { grid: boolean[][]; cell?: number }) {
  return (
    <div className="inline-grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${grid[0].length}, ${cell}px)` }} aria-hidden>
      {grid.flatMap((row, r) => row.map((v, c) => (
        <div key={`${r}-${c}`} style={{ width: cell, height: cell, borderRadius: 4, background: v ? 'var(--ink)' : '#e7e2d5', border: '1px solid #d6cfbc' }} />
      )))}
    </div>
  );
}

export function DistractionPrompt({ d }: { d: Distraction }) {
  if (d.kind === 'symmetry') {
    return (
      <div className="text-center">
        <Pattern grid={d.gridA!} />
        <p className="mt-4 text-lg font-bold" style={{ color: 'var(--ink)' }}>Is this pattern mirror-symmetric about its vertical centre line?</p>
        <p className="text-sm" style={{ color: '#78716c' }}>Fold it in half in your mind — every filled cell must have a filled partner.</p>
      </div>
    );
  }
  if (d.kind === 'rotation') {
    return (
      <div className="text-center">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Pattern grid={d.gridA!} />
          <span className="text-2xl font-black" style={{ color: 'var(--ink)' }}>→</span>
          <Pattern grid={d.gridB!} />
        </div>
        <p className="mt-4 text-lg font-bold" style={{ color: 'var(--ink)' }}>Is the right pattern just the left one rotated (no mirror flip)?</p>
        <p className="text-sm" style={{ color: '#78716c' }}>Turn one corner through the rotation, then check every cell — one square out of place means No.</p>
      </div>
    );
  }
  return (
    <div className="text-center">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Pattern grid={d.eqA!} cell={18} />
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white" style={{ background: 'var(--ink)' }}>
          {d.eqOp === '+' ? <Plus size={18} /> : <Minus size={18} />}
        </span>
        <Pattern grid={d.eqB!} cell={18} />
        <span className="text-xl font-black" style={{ color: 'var(--ink)' }}>=</span>
        <Pattern grid={d.eqResult!} cell={18} />
      </div>
      <p className="mt-4 text-lg font-bold" style={{ color: 'var(--ink)' }}>Is this equation correct?</p>
      <p className="text-sm" style={{ color: '#78716c' }}>
        {d.eqOp === '+' ? 'Result keeps every line that appears in either figure.' : 'Result removes every line that appears in the second figure.'}
      </p>
    </div>
  );
}

export function YesNoButtons({ onAnswer, disabled }: { onAnswer: (yes: boolean) => void; disabled?: boolean }) {
  return (
    <div className="mt-6 flex gap-3">
      <button className="btn flex-1 py-4 text-lg" style={{ background: 'var(--good-dark)', color: '#fff' }} disabled={disabled} onClick={() => onAnswer(true)}>
        <Check size={22} /> Yes
      </button>
      <button className="btn flex-1 py-4 text-lg" style={{ background: 'var(--accent)', color: '#fff' }} disabled={disabled} onClick={() => onAnswer(false)}>
        <X size={22} /> No
      </button>
    </div>
  );
}
