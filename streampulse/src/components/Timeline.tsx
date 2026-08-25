import { useState } from 'react';
import type { ClipMoment } from '../types';
import { HYPE_META, formatStreamClock } from '../utils/hypeEngine';
import { GitCommitHorizontal } from 'lucide-react';

export function Timeline({
  moments,
  elapsedMs,
  onSelect,
}: {
  moments: ClipMoment[];
  elapsedMs: number;
  onSelect: (m: ClipMoment) => void;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const totalMs = Math.max(elapsedMs, 60_000); // at least a minute span so the bar isn't empty at start

  const sorted = [...moments].sort((a, b) => a.timestamp - b.timestamp);

  return (
    <div className="p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-4">
        <GitCommitHorizontal size={15} className="text-white/50" />
        <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-white/70">Stream Timeline</h2>
        <span className="text-[10px] text-white/30 ml-auto font-mono">
          {formatStreamClock(0)} &rarr; {formatStreamClock(elapsedMs)}
        </span>
      </div>

      <div className="relative h-16 sm:h-20">
        {/* base line */}
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-white/10 rounded-full" />
        {/* progress line */}
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-violet-500/60 to-cyan-400/60 rounded-full transition-all duration-500"
          style={{ width: '100%' }}
        />

        {/* start / now markers */}
        <TimelineTick label="00:00" position={0} />
        <TimelineTick label={formatStreamClock(elapsedMs)} position={100} isNow />

        {sorted.length === 0 && (
          <div className="absolute inset-x-0 top-full mt-2 text-center text-[11px] text-white/25">
            No moments detected yet — markers will appear here automatically.
          </div>
        )}

        {sorted.map((m) => {
          const pct = Math.min(98, Math.max(2, (m.timestamp / totalMs) * 100));
          const meta = HYPE_META[m.hype];
          const isHovered = hovered === m.id;
          return (
            <button
              key={m.id}
              onClick={() => onSelect(m)}
              onMouseEnter={() => setHovered(m.id)}
              onMouseLeave={() => setHovered(null)}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center group cursor-pointer"
              style={{ left: `${pct}%` }}
            >
              <span
                className={`text-lg leading-none transition-transform duration-200 ${
                  isHovered ? 'scale-150 -translate-y-1' : 'scale-100'
                }`}
                style={{ filter: `drop-shadow(0 0 6px ${meta.color}aa)` }}
              >
                {meta.emoji}
              </span>
              <span
                className={`absolute -top-9 whitespace-nowrap glass-strong rounded-lg px-2.5 py-1.5 text-[10px] transition-all duration-200 pointer-events-none ${
                  isHovered ? 'opacity-100 -translate-y-1' : 'opacity-0 translate-y-1'
                }`}
              >
                <span className={`font-bold ${meta.textColor}`}>{meta.label}</span>
                <span className="text-white/40 ml-1.5 font-mono">{m.timestampLabel}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TimelineTick({ label, position, isNow }: { label: string; position: number; isNow?: boolean }) {
  return (
    <div
      className="absolute top-full mt-2 -translate-x-1/2 text-[10px] font-mono text-white/30 flex flex-col items-center gap-1"
      style={{ left: `${position}%` }}
    >
      {isNow && <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />}
      {label}
    </div>
  );
}
