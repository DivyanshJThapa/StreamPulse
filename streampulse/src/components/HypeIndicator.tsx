import { useState } from 'react';
import type { HypeLevel } from '../types';
import { HYPE_META } from '../utils/hypeEngine';
import { Flame } from 'lucide-react';

const LEVELS: HypeLevel[] = ['MID', 'HIGH', 'INSANE', 'CRAZY'];

export function HypeIndicator({ level, score }: { level: HypeLevel; score: number }) {
  // Track the previous level + a flip counter as plain state, updated
  // during render (React's documented pattern for "adjusting state when
  // a prop changes") rather than inside a useEffect.
  const [prevLevel, setPrevLevel] = useState(level);
  const [flip, setFlip] = useState(0);

  if (level !== prevLevel) {
    setPrevLevel(level);
    setFlip((f) => f + 1);
  }

  const displayLevel = level;
  const meta = HYPE_META[displayLevel];
  const isCrazy = displayLevel === 'CRAZY';
  const isInsane = displayLevel === 'INSANE';

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      <div
        className={`relative flex items-center justify-center w-40 h-40 sm:w-48 sm:h-48 rounded-full transition-all duration-500 ${meta.glow} ${
          isCrazy ? 'animate-crazy-shake' : ''
        }`}
        style={{
          background: `radial-gradient(circle at 50% 40%, ${meta.color}22, transparent 70%)`,
          border: `2px solid ${meta.color}55`,
        }}
      >
        {(isCrazy || isInsane) && (
          <span
            className="absolute inset-0 rounded-full animate-ping-slow"
            style={{ border: `2px solid ${meta.color}` }}
          />
        )}
        <div key={flip} className="flex flex-col items-center animate-level-flip">
          <span className="text-6xl sm:text-7xl leading-none mb-1">{meta.emoji}</span>
        </div>
      </div>

      <div key={`label-${flip}`} className="text-center animate-level-flip">
        <div
          className={`text-3xl sm:text-4xl font-black tracking-tight ${meta.textColor} text-shadow-glow`}
        >
          {meta.label}
        </div>
        <div className="text-xs uppercase tracking-[0.2em] text-white/40 mt-1">Hype Level</div>
      </div>

      {/* score bar */}
      <div className="w-full max-w-[220px]">
        <div className="h-2 rounded-full bg-white/5 overflow-hidden border border-white/5">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{ width: `${score}%`, background: `linear-gradient(90deg, ${meta.color}88, ${meta.color})` }}
          />
        </div>
        <div className="flex justify-between mt-1.5 text-[10px] text-white/35 font-mono">
          <span>0</span>
          <span className="flex items-center gap-1">
            <Flame size={10} /> {score}
          </span>
          <span>100</span>
        </div>
      </div>

      {/* level ladder */}
      <div className="w-full flex flex-col gap-1.5">
        {[...LEVELS].reverse().map((lvl) => {
          const m = HYPE_META[lvl];
          const active = lvl === displayLevel;
          return (
            <div
              key={lvl}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all duration-300 ${
                active
                  ? 'border-white/15 bg-white/[0.06] scale-[1.02]'
                  : 'border-white/0 opacity-40'
              }`}
            >
              <span className="text-sm">{m.emoji}</span>
              <span
                className={`text-xs font-bold tracking-wide ${active ? m.textColor : 'text-white/50'}`}
              >
                {lvl}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
