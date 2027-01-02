import type { Distraction, LineSegment } from './engine';

const INK = '#4d4f4c';

function PatternCell({ filled, size }: { filled: boolean; size: number }) {
  return (
    <div className="flex items-center justify-center" style={{ width: size, height: size }}>
      {filled ? (
        <div style={{ width: '76%', height: '76%', borderRadius: Math.max(3, size * 0.16), background: INK }} />
      ) : (
        <div style={{ width: Math.max(3, size * 0.15), height: Math.max(3, size * 0.15), background: INK }} />
      )}
    </div>
  );
}

function PatternBox({ grid, cell }: { grid: boolean[][]; cell: number }) {
  return (
    <div
      className="inline-grid"
      style={{ gridTemplateColumns: `repeat(${grid[0].length}, ${cell}px)`, gap: 3, background: '#fff', padding: 10, borderRadius: 3 }}
      aria-hidden
    >
      {grid.flatMap((row, r) => row.map((v, c) => (
        <PatternCell key={`${r}-${c}`} filled={v} size={cell} />
      )))}
    </div>
  );
}

function SymmetryFigure({ grid }: { grid: boolean[][] }) {
  const half = grid[0].length / 2;
  const cell = 22;
  const left: boolean[][] = grid.map((row) => row.slice(0, half));
  const right: boolean[][] = grid.map((row) => row.slice(half));
  return (
    <div className="flex items-stretch justify-center gap-3" aria-hidden>
      <div className="inline-grid" style={{ gridTemplateColumns: `repeat(${half}, ${cell}px)`, gap: 4 }}>
        {left.flatMap((row, r) => row.map((v, c) => <PatternCell key={`${r}-${c}`} filled={v} size={cell} />))}
      </div>
      <div style={{ width: 1.5, background: '#9b9e9a' }} />
      <div className="inline-grid" style={{ gridTemplateColumns: `repeat(${half}, ${cell}px)`, gap: 4 }}>
        {right.flatMap((row, r) => row.map((v, c) => <PatternCell key={`${r}-${c}`} filled={v} size={cell} />))}
      </div>
    </div>
  );
}

function LineFigure({ segments, size = 142 }: { segments: LineSegment[]; size?: number }) {
  const pad = 26;
  const step = (size - pad * 2) / 2;
  const x = (c: number) => pad + c * step;
  const y = (r: number) => pad + r * step;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ background: '#fff', borderRadius: 3 }} aria-hidden>
      {segments.map((s, i) => (
        <line key={i} x1={x(s.c1)} y1={y(s.r1)} x2={x(s.c2)} y2={y(s.r2)} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      ))}
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
        <circle key={`${r}-${c}`} cx={x(c)} cy={y(r)} r={2.7} fill={INK} />
      )))}
    </svg>
  );
}

export function DistractionPrompt({ d }: { d: Distraction }) {
  const heading = 'text-center text-[19px] font-normal leading-tight';
  if (d.kind === 'symmetry') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-5">
        <p className={heading} style={{ color: INK }}>Is it symmetrical?</p>
        <SymmetryFigure grid={d.gridA!} />
      </div>
    );
  }
  if (d.kind === 'rotation') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-5">
        <p className={heading} style={{ color: INK }}>Rotated but identical?</p>
        <div className="flex flex-wrap items-start justify-center gap-4">
          <PatternBox grid={d.gridA!} cell={20} />
          <PatternBox grid={d.gridB!} cell={20} />
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <p className={heading} style={{ color: INK }}>Correct?</p>
      <div className="flex items-center justify-center gap-4">
        <LineFigure segments={d.eqA!} />
        <span className="text-[26px] font-light" style={{ color: INK }}>{d.eqOp}</span>
        <LineFigure segments={d.eqB!} />
      </div>
      <div className="flex items-center justify-center gap-4">
        <span className="text-[26px] font-light" style={{ color: INK }}>=</span>
        <LineFigure segments={d.eqResult!} />
      </div>
    </div>
  );
}

export function YesNoButtons({ onAnswer, disabled }: { onAnswer: (yes: boolean) => void; disabled?: boolean }) {
  return (
    <div className="mt-4 flex justify-center gap-4">
      <button type="button" className="aon-btn w-[152px]" disabled={disabled} onClick={() => onAnswer(true)}>yes</button>
      <button type="button" className="aon-btn w-[152px]" disabled={disabled} onClick={() => onAnswer(false)}>no</button>
    </div>
  );
}
