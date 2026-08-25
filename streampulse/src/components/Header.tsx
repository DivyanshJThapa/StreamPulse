import { Activity, LayoutDashboard, ListVideo, Settings as SettingsIcon, Waves } from 'lucide-react';
import type { ConnectionStatus } from '../types';

export type Page = 'dashboard' | 'moments' | 'settings';

export function Header({
  page,
  setPage,
  connectionStatus,
  isLiveSession,
  elapsedLabel,
}: {
  page: Page;
  setPage: (p: Page) => void;
  connectionStatus: ConnectionStatus;
  isLiveSession: boolean;
  elapsedLabel: string;
}) {
  return (
    <header className="glass sticky top-0 z-40 border-b border-white/[0.06]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <Waves size={17} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="font-black text-lg tracking-tight hidden xs:inline">STREAMPULSE</span>
        </div>

        <nav className="flex items-center gap-1 glass rounded-full p-1">
          <NavButton icon={<LayoutDashboard size={15} />} label="Dashboard" active={page === 'dashboard'} onClick={() => setPage('dashboard')} />
          <NavButton icon={<ListVideo size={15} />} label="Moments" active={page === 'moments'} onClick={() => setPage('moments')} />
          <NavButton icon={<SettingsIcon size={15} />} label="Settings" active={page === 'settings'} onClick={() => setPage('settings')} />
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <StatusBadge connectionStatus={connectionStatus} isLiveSession={isLiveSession} />
          <span className="font-mono text-sm text-white/60 tabular-nums hidden sm:inline">{elapsedLabel}</span>
        </div>
      </div>
    </header>
  );
}

function NavButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
        active ? 'bg-white text-black shadow-sm' : 'text-white/50 hover:text-white/80'
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function StatusBadge({
  connectionStatus,
  isLiveSession,
}: {
  connectionStatus: ConnectionStatus;
  isLiveSession: boolean;
}) {
  if (isLiveSession) {
    return (
      <span className="flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-red-500/15 text-red-400 border border-red-500/30">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
        LIVE
      </span>
    );
  }
  if (connectionStatus === 'connecting') {
    return (
      <span className="flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
        <Activity size={11} className="animate-spin" />
        CONNECTING
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/5 text-white/40 border border-white/10">
      <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
      OFFLINE
    </span>
  );
}
