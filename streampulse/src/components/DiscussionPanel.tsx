import { useEffect, useState } from 'react';
import { Sparkles, Clock } from 'lucide-react';
import type { DiscussionSummary } from '../types';

export function DiscussionPanel({ discussion }: { discussion: DiscussionSummary | null }) {
  // `now` is refreshed on an interval (not read directly during render) so the
  // "updated Ns ago" label stays live without calling an impure function in render.
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const secondsAgo = discussion ? Math.max(0, Math.floor((now - discussion.updatedAt) / 1000)) : null;

  return (
    <div className="flex flex-col gap-3 p-4 h-full">
      <div className="flex items-center gap-2">
        <Sparkles size={15} className="text-violet-400" />
        <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-white/70">
          Currently Discussing
        </h2>
      </div>

      <div className="flex-1 flex items-center">
        {discussion ? (
          <blockquote key={discussion.updatedAt} className="animate-slide-up-fade">
            <p className="text-lg leading-relaxed text-white/90 font-medium">
              &ldquo;{discussion.text}&rdquo;
            </p>
          </blockquote>
        ) : (
          <p className="text-white/35 text-sm leading-relaxed">
            Waiting for enough chat activity to generate a discussion summary. This updates automatically
            on a rolling window as messages arrive.
          </p>
        )}
      </div>

      {discussion && (
        <div className="flex items-center justify-between text-[11px] text-white/35 pt-2 border-t border-white/[0.06]">
          <span className="flex items-center gap-1">
            <Clock size={11} /> updated {secondsAgo}s ago
          </span>
          <span>based on last {discussion.basedOnMessageCount} messages</span>
        </div>
      )}

      <div className="text-[10px] text-white/25 leading-relaxed">
        Deterministic keyword-based summarizer &mdash; not true semantic understanding.
      </div>
    </div>
  );
}
