import { useState } from 'react';
import type { ClipMoment } from '../types';
import type { StreamPulseState } from '../hooks/useStreamPulse';
import { HypeIndicator } from '../components/HypeIndicator';
import { LiveChat } from '../components/LiveChat';
import { DiscussionPanel } from '../components/DiscussionPanel';
import { Timeline } from '../components/Timeline';
import { DemoControls } from '../components/DemoControls';
import { MomentModal } from '../components/MomentModal';
import { ClipDetectedToast } from '../components/ClipDetectedToast';
import { AlertTriangle } from 'lucide-react';

export function Dashboard({ sp }: { sp: StreamPulseState }) {
  const [selectedMoment, setSelectedMoment] = useState<ClipMoment | null>(null);

  return (
    <div className="flex flex-col min-h-0 flex-1">
      <DemoControls
        isLiveSession={sp.isLiveSession}
        demoPhaseLabel={sp.demoPhaseLabel}
        onStart={sp.startDemo}
        onStop={sp.stopDemo}
        onTrigger={sp.triggerCrazyMoment}
      />

      {sp.connectionStatus === 'error' && sp.connectionError && (
        <div className="mx-4 sm:mx-6 mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-amber-300 text-sm">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <span>{sp.connectionError}</span>
        </div>
      )}

      <div className="flex-1 min-h-0 p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[280px_1fr_300px] gap-4 sm:gap-5">
        {/* HYPE PANEL */}
        <div className="glass rounded-2xl p-5 flex flex-col items-center order-1 lg:order-1">
          <div className="w-full flex items-center gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-white/70">Hype</span>
          </div>
          <HypeIndicator level={sp.currentLevel} score={sp.hype?.score ?? 0} />

          {sp.hype && (
            <div className="w-full mt-5 pt-4 border-t border-white/[0.06] grid grid-cols-2 gap-2 text-center">
              <Stat label="Msgs/sec" value={sp.hype.messagesPerSecond.toFixed(1)} />
              <Stat label="vs Baseline" value={`${sp.hype.spikeMultiplier.toFixed(1)}x`} />
            </div>
          )}
        </div>

        {/* LIVE CHAT */}
        <div className="glass rounded-2xl overflow-hidden flex flex-col min-h-[360px] lg:min-h-0 order-3 lg:order-2">
          <LiveChat messages={sp.messages} accelerating={sp.chatAccelerating} />
        </div>

        {/* DISCUSSION */}
        <div className="glass rounded-2xl overflow-hidden order-2 lg:order-3">
          <DiscussionPanel discussion={sp.discussion} />
        </div>
      </div>

      {/* TIMELINE */}
      <div className="mx-4 sm:mx-6 mb-6 glass rounded-2xl">
        <Timeline moments={sp.moments} elapsedMs={sp.elapsedMs} onSelect={setSelectedMoment} />
      </div>

      {selectedMoment && (
        <MomentModal
          moment={selectedMoment}
          onClose={() => setSelectedMoment(null)}
          onMark={sp.markClip}
        />
      )}

      {sp.justDetected && (
        <ClipDetectedToast
          moment={sp.justDetected}
          onDismiss={sp.dismissJustDetected}
          onOpen={() => {
            setSelectedMoment(sp.justDetected);
            sp.dismissJustDetected();
          }}
        />
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/[0.03] py-2">
      <div className="text-sm font-bold font-mono text-white/85">{value}</div>
      <div className="text-[9px] uppercase tracking-wide text-white/35 mt-0.5">{label}</div>
    </div>
  );
}
