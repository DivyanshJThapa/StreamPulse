import { useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '../types';
import { formatStreamClock } from '../utils/hypeEngine';
import { MessageCircle, Zap } from 'lucide-react';

const USER_COLORS = [
  '#f87171', '#fb923c', '#facc15', '#4ade80', '#22d3ee',
  '#60a5fa', '#a78bfa', '#f472b6', '#2dd4bf', '#fbbf24',
];

function colorForUser(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return USER_COLORS[Math.abs(hash) % USER_COLORS.length];
}

export function LiveChat({
  messages,
  accelerating,
  emptyHint,
}: {
  messages: ChatMessage[];
  accelerating: boolean;
  emptyHint?: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, autoScroll]);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    setAutoScroll(nearBottom);
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06] shrink-0">
        <div className="flex items-center gap-2">
          <MessageCircle size={15} className="text-white/50" />
          <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-white/70">Live Chat</h2>
        </div>
        {accelerating && (
          <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-amber-400 bg-amber-400/10 border border-amber-400/30 rounded-full px-2 py-0.5 animate-pulse-glow">
            <Zap size={10} /> Accelerating
          </span>
        )}
      </div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 min-h-0 overflow-y-auto px-3 py-2 space-y-1.5"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center text-white/30 gap-2 py-10">
            <MessageCircle size={28} className="opacity-40" />
            <p className="text-sm max-w-[220px]">
              {emptyHint ?? 'No chat activity yet. Start Demo Stream or connect Twitch to see live messages.'}
            </p>
          </div>
        )}
        {messages.map((m) => (
          <ChatLine key={m.id} message={m} />
        ))}
      </div>
    </div>
  );
}

function ChatLine({ message }: { message: ChatMessage }) {
  const color = message.color ?? colorForUser(message.username);
  const isExcited = /[A-Z]{3,}/.test(message.message.replace(/[^A-Za-z]/g, '')) &&
    message.message === message.message.toUpperCase() && /[A-Z]/.test(message.message);

  return (
    <div
      className={`flex items-start gap-2 px-2.5 py-1.5 rounded-lg animate-slide-up-fade transition-colors ${
        isExcited ? 'bg-orange-500/[0.07]' : 'hover:bg-white/[0.02]'
      }`}
    >
      <span className="text-[10px] font-mono text-white/25 mt-0.5 shrink-0 tabular-nums">
        {formatStreamClock(message.timestamp)}
      </span>
      <div className="min-w-0 flex-1">
        <span className="inline-flex items-center gap-1 flex-wrap">
          {message.badges?.map((b) => (
            <span
              key={b.label}
              className="text-[9px] font-bold px-1 py-[1px] rounded"
              style={{ backgroundColor: `${b.color}30`, color: b.color, border: `1px solid ${b.color}50` }}
            >
              {b.label}
            </span>
          ))}
          <span className="font-semibold text-sm" style={{ color }}>
            {message.username}
          </span>
          <span className="text-white/30 text-sm">:</span>
          <span className={`text-sm break-words ${isExcited ? 'text-orange-200 font-bold' : 'text-white/85'}`}>
            {message.message}
          </span>
        </span>
      </div>
    </div>
  );
}
