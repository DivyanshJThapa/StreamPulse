import { Siren } from 'lucide-react';
import type { ClipMoment } from '../types';
import { HYPE_META } from '../utils/hypeEngine';

export function ClipDetectedToast({
  moment,
  onDismiss,
  onOpen,
}: {
  moment: ClipMoment;
  onDismiss: () => void;
  onOpen: () => void;
}) {
  const meta = HYPE_META[moment.hype];

  return (
    <div className="fixed top-4 left-1/2 z-[60] w-[92%] max-w-md animate-toast-in">
      <div
        className="glass-strong rounded-2xl p-4 flex items-start gap-3 border-2"
        style={{ borderColor: `${meta.color}66`, boxShadow: `0 0 40px -8px ${meta.color}77` }}
      >
        <div className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center animate-pulse-glow"
          style={{ backgroundColor: `${meta.color}22` }}
        >
          <Siren size={18} style={{ color: meta.color }} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest" style={{ color: meta.color }}>
            <span className="animate-pulse">&#9679;</span> Clip Moment Detected
          </div>
          <div className="text-white font-bold text-sm mt-0.5">
            {meta.emoji} {meta.label} &middot; {moment.timestampLabel}
          </div>
          <p className="text-white/60 text-xs mt-1 line-clamp-2">{moment.summary}</p>
          <div className="flex gap-2 mt-2.5">
            <button
              onClick={onOpen}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white text-black hover:bg-white/90 transition-colors"
            >
              View Moment
            </button>
            <button
              onClick={onDismiss}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg text-white/50 hover:text-white/80 transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
