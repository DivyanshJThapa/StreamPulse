import { useState } from 'react';
import { Cog, Wifi, Gauge, Timer, Palette, Info } from 'lucide-react';
import type { StreamPulseState } from '../hooks/useStreamPulse';

export function Settings({ sp }: { sp: StreamPulseState }) {
  const [channelInput, setChannelInput] = useState(sp.settings.twitchChannel);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
      <div className="max-w-2xl mx-auto space-y-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
            <Cog size={22} className="text-violet-400" /> Settings
          </h1>
          <p className="text-white/40 text-sm mt-1">Keep it simple — these control demo, detection, and connection behavior.</p>
        </div>

        <SettingCard icon={<Gauge size={16} />} title="Hype Sensitivity" description="Higher sensitivity triggers HIGH / INSANE / CRAZY levels more easily.">
          <input
            type="range"
            min={0.5}
            max={1.5}
            step={0.05}
            value={sp.settings.hypeSensitivity}
            onChange={(e) => sp.updateSettings({ hypeSensitivity: Number(e.target.value) })}
            className="w-full accent-violet-500"
          />
          <div className="flex justify-between text-[11px] text-white/40 mt-1">
            <span>Calmer</span>
            <span className="font-mono text-white/70">{sp.settings.hypeSensitivity.toFixed(2)}x</span>
            <span>More sensitive</span>
          </div>
        </SettingCard>

        <SettingCard icon={<Timer size={16} />} title="AI Summary Interval" description="How often the Currently Discussing panel refreshes.">
          <input
            type="range"
            min={3}
            max={15}
            step={1}
            value={sp.settings.aiSummaryIntervalSec}
            onChange={(e) => sp.updateSettings({ aiSummaryIntervalSec: Number(e.target.value) })}
            className="w-full accent-cyan-400"
          />
          <div className="flex justify-between text-[11px] text-white/40 mt-1">
            <span>3s</span>
            <span className="font-mono text-white/70">{sp.settings.aiSummaryIntervalSec}s</span>
            <span>15s</span>
          </div>
        </SettingCard>

        <SettingCard icon={<Wifi size={16} />} title="Twitch Connection" description="Optional. Demo Mode works fully without this.">
          <div className="flex gap-2">
            <input
              value={channelInput}
              onChange={(e) => setChannelInput(e.target.value)}
              placeholder="channel name (e.g. shroud)"
              className="flex-1 bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-sm text-white/85 placeholder:text-white/25 focus:outline-none focus:border-violet-500/50"
            />
            <button
              onClick={() => {
                sp.updateSettings({ twitchChannel: channelInput });
                sp.connectTwitch(channelInput || 'demo_channel');
              }}
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-semibold text-white/80 transition-colors shrink-0"
            >
              Connect
            </button>
          </div>
          <p className="text-[11px] text-white/30 mt-2 flex items-start gap-1.5">
            <Info size={12} className="mt-0.5 shrink-0" />
            Live Twitch EventSub isn't wired up in this MVP build (requires a backend token exchange). Connecting
            will show a friendly message and Demo Mode remains fully available.
          </p>
        </SettingCard>

        <SettingCard icon={<Palette size={16} />} title="Theme" description="StreamPulse ships dark-first for stream overlays.">
          <div className="flex gap-2">
            <ThemeSwap active={sp.settings.theme === 'dark'} label="Dark" onClick={() => sp.updateSettings({ theme: 'dark' })} />
            <ThemeSwap active={sp.settings.theme === 'darker'} label="Darker" onClick={() => sp.updateSettings({ theme: 'darker' })} />
          </div>
        </SettingCard>

        <SettingCard icon={<Cog size={16} />} title="Demo Mode" description="Demo Mode is always available and never requires an API key or Twitch credentials.">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white/70">Status</span>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              Always Available
            </span>
          </div>
        </SettingCard>
      </div>
    </div>
  );
}

function SettingCard({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-violet-400">{icon}</span>
        <h3 className="font-bold text-sm text-white/90">{title}</h3>
      </div>
      <p className="text-xs text-white/40 mb-3">{description}</p>
      {children}
    </div>
  );
}

function ThemeSwap({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-2 rounded-lg text-sm font-semibold border transition-colors ${
        active ? 'bg-white text-black border-white' : 'border-white/10 text-white/60 hover:bg-white/5'
      }`}
    >
      {label}
    </button>
  );
}
