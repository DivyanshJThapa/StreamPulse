import { useMemo, useState } from 'react';
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Bookmark, BookmarkCheck, Film, Trash2 } from 'lucide-react';
import type { ClipMoment } from '../types';
import { HYPE_META } from '../utils/hypeEngine';
import type { StreamPulseState } from '../hooks/useStreamPulse';
import { MomentModal } from '../components/MomentModal';

type SortOrder = 'newest' | 'oldest';

export function Moments({ sp }: { sp: StreamPulseState }) {
  const [sort, setSort] = useState<SortOrder>('newest');
  const [selected, setSelected] = useState<ClipMoment | null>(null);

  const sorted = useMemo(() => {
    const copy = [...sp.moments];
    copy.sort((a, b) => (sort === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt));
    return copy;
  }, [sp.moments, sort]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
              <Film size={22} className="text-violet-400" /> Clip Moments
            </h1>
            <p className="text-white/40 text-sm mt-1">
              {sp.moments.length} moment{sp.moments.length === 1 ? '' : 's'} detected this session
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSort(sort === 'newest' ? 'oldest' : 'newest')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl glass text-xs font-semibold text-white/70 hover:bg-white/5 transition-colors"
            >
              {sort === 'newest' ? <ArrowDownWideNarrow size={14} /> : <ArrowUpNarrowWide size={14} />}
              {sort === 'newest' ? 'Newest' : 'Oldest'}
            </button>
            {sp.moments.length > 0 && (
              <button
                onClick={sp.clearMoments}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl glass text-xs font-semibold text-white/50 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <Trash2 size={14} /> Clear
              </button>
            )}
          </div>
        </div>

        {sorted.length === 0 ? (
          <div className="glass rounded-2xl p-12 flex flex-col items-center text-center gap-3 text-white/40">
            <Film size={32} className="opacity-30" />
            <p className="max-w-xs text-sm">
              No moments detected yet. Start Demo Stream on the Dashboard, or trigger a Crazy Moment to see
              this page populate instantly.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sorted.map((m) => (
              <MomentCard key={m.id} moment={m} onOpen={() => setSelected(m)} onMark={sp.markClip} />
            ))}
          </div>
        )}
      </div>

      {selected && (
        <MomentModal moment={selected} onClose={() => setSelected(null)} onMark={sp.markClip} />
      )}
    </div>
  );
}

function MomentCard({
  moment,
  onOpen,
  onMark,
}: {
  moment: ClipMoment;
  onOpen: () => void;
  onMark: (id: string) => void;
}) {
  const meta = HYPE_META[moment.hype];
  return (
    <div
      className="glass rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-white/[0.03] transition-colors animate-slide-up-fade"
      style={{ borderLeft: `3px solid ${meta.color}` }}
    >
      <div className="flex sm:flex-col items-center sm:items-start gap-2 sm:gap-0 sm:w-24 shrink-0">
        <span className="text-2xl">{meta.emoji}</span>
        <div>
          <div className={`text-sm font-black ${meta.textColor}`}>{meta.label}</div>
          <div className="text-xs font-mono text-white/40">{moment.timestampLabel}</div>
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-white/90 font-medium leading-snug">&ldquo;{moment.summary}&rdquo;</p>
        <p className="text-white/40 text-xs mt-1.5">
          <span className="font-semibold text-white/50">Reason:</span> {moment.reason}
        </p>
      </div>

      <div className="flex sm:flex-col gap-2 shrink-0">
        <button
          onClick={onOpen}
          className="px-4 py-2 rounded-xl border border-white/10 text-white/70 text-xs font-bold hover:bg-white/5 transition-colors"
        >
          Open
        </button>
        <button
          onClick={() => onMark(moment.id)}
          disabled={moment.marked}
          className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            moment.marked
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              : 'bg-white/10 text-white/70 hover:bg-white/20'
          }`}
        >
          {moment.marked ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
          {moment.marked ? 'Marked' : 'Mark'}
        </button>
      </div>
    </div>
  );
}
