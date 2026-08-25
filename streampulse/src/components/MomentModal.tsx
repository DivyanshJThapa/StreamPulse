import { X, Bookmark, BookmarkCheck, MessageSquareQuote, AlertCircle } from 'lucide-react';
import type { ClipMoment } from '../types';
import { HYPE_META } from '../utils/hypeEngine';

export function MomentModal({
  moment,
  onClose,
  onMark,
}: {
  moment: ClipMoment;
  onClose: () => void;
  onMark: (id: string) => void;
}) {
  const meta = HYPE_META[moment.hype];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-slide-up-fade"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg glass-strong rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="p-5 flex items-start justify-between"
          style={{ background: `linear-gradient(135deg, ${meta.color}22, transparent)` }}
        >
          <div>
            <span className="text-3xl">{meta.emoji}</span>
            <div className={`text-2xl font-black mt-1 ${meta.textColor}`}>{meta.label} MOMENT</div>
            <div className="text-white/50 font-mono text-sm mt-0.5">{moment.timestampLabel}</div>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white/80 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-white/40 font-bold mb-1.5">
              <AlertCircle size={12} /> Trigger Reason
            </div>
            <p className="text-white/80 text-sm leading-relaxed">{moment.reason}</p>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-white/40 font-bold mb-1.5">
              <MessageSquareQuote size={12} /> Chat Summary
            </div>
            <p className="text-white/90 text-base leading-relaxed font-medium">
              &ldquo;{moment.summary}&rdquo;
            </p>
          </div>

          {moment.representativeMessages.length > 0 && (
            <div>
              <div className="text-[11px] uppercase tracking-wide text-white/40 font-bold mb-1.5">
                Representative Chat
              </div>
              <div className="rounded-lg bg-black/30 border border-white/[0.06] p-3 space-y-1 max-h-36 overflow-y-auto">
                {moment.representativeMessages.map((m, i) => (
                  <p key={i} className="text-xs text-white/60 font-mono truncate">
                    {m}
                  </p>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/70 text-sm font-semibold hover:bg-white/5 transition-colors"
            >
              View Moment
            </button>
            <button
              onClick={() => onMark(moment.id)}
              disabled={moment.marked}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                moment.marked
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 cursor-default'
                  : 'bg-white text-black hover:bg-white/90'
              }`}
            >
              {moment.marked ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
              {moment.marked ? 'Clip Marked' : 'Mark Clip'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
