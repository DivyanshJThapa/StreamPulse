import { Play, Square, Zap, Sparkle } from 'lucide-react';

export function DemoControls({
  isLiveSession,
  demoPhaseLabel,
  onStart,
  onStop,
  onTrigger,
}: {
  isLiveSession: boolean;
  demoPhaseLabel: string | null;
  onStart: () => void;
  onStop: () => void;
  onTrigger: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 px-4 sm:px-6 py-3 glass border-b border-white/[0.06]">
      {!isLiveSession ? (
        <button
          onClick={onStart}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-400 text-white text-sm font-bold shadow-lg shadow-violet-500/25 hover:brightness-110 active:scale-95 transition-all"
        >
          <Play size={15} fill="currentColor" />
          Start Demo Stream
        </button>
      ) : (
        <button
          onClick={onStop}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/15 text-white/70 text-sm font-bold hover:bg-white/5 active:scale-95 transition-all"
        >
          <Square size={13} fill="currentColor" />
          Stop Demo
        </button>
      )}

      <button
        onClick={onTrigger}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/15 border border-red-500/40 text-red-400 text-sm font-bold hover:bg-red-500/25 active:scale-95 transition-all"
      >
        <Zap size={15} />
        Trigger Crazy Moment
      </button>

      {isLiveSession && demoPhaseLabel && (
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white/40 ml-auto">
          <Sparkle size={12} className="text-violet-400" />
          Demo phase: <span className="text-white/70">{demoPhaseLabel}</span>
        </span>
      )}
    </div>
  );
}
