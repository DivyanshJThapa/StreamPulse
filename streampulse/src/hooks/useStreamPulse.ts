import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AppSettings,
  ChatMessage,
  ClipMoment,
  ConnectionStatus,
  DiscussionSummary,
  HypeLevel,
  HypeSnapshot,
} from '../types';
import { aiService } from '../services/ai/AIService';
import { twitchService } from '../services/twitch/TwitchService';
import { buildCrazyBurst, DemoEngine } from '../services/demo/DemoService';
import { buildTriggerReason, formatStreamClock, scoreToLevel, computeHypeScore } from '../utils/hypeEngine';

const RECENT_WINDOW_SEC = 8;
const BASELINE_WINDOW_SEC = 45;
const SUMMARY_MIN_MESSAGES = 4;
const MOMENT_COOLDOWN_MS = 9000; // avoid spamming duplicate moments

const DEFAULT_SETTINGS: AppSettings = {
  demoMode: true,
  hypeSensitivity: 1,
  aiSummaryIntervalSec: 6,
  twitchChannel: '',
  theme: 'dark',
};

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem('streampulse:settings');
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // ignore malformed localStorage — never crash the app
  }
  return DEFAULT_SETTINGS;
}

function loadMoments(): ClipMoment[] {
  try {
    const raw = localStorage.getItem('streampulse:moments');
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore malformed data
  }
  return [];
}

let idCounter = 0;
function nextId(prefix: string) {
  idCounter += 1;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

export function useStreamPulse() {
  const [settings, setSettingsState] = useState<AppSettings>(loadSettings);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('idle');
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isLiveSession, setIsLiveSession] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hype, setHype] = useState<HypeSnapshot | null>(null);
  const [hypeHistory, setHypeHistory] = useState<HypeSnapshot[]>([]);
  const [discussion, setDiscussion] = useState<DiscussionSummary | null>(null);
  const [moments, setMoments] = useState<ClipMoment[]>(loadMoments);
  const [chatAccelerating, setChatAccelerating] = useState(false);
  const [justDetected, setJustDetected] = useState<ClipMoment | null>(null);
  const [demoPhaseLabel, setDemoPhaseLabel] = useState<string | null>(null);

  const messagesRef = useRef<ChatMessage[]>([]);
  const startTimeRef = useRef<number>(0);
  const clockIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const analysisIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const summaryIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastMomentAtRef = useRef<number>(-Infinity);
  const lastMpsRef = useRef<number>(0);
  const demoEngineRef = useRef<DemoEngine | null>(null);

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem('streampulse:settings', JSON.stringify(settings));
    } catch {
      /* ignore quota errors */
    }
  }, [settings]);

  // Persist moments
  useEffect(() => {
    try {
      localStorage.setItem('streampulse:moments', JSON.stringify(moments));
    } catch {
      /* ignore quota errors */
    }
  }, [moments]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettingsState((prev) => ({ ...prev, ...patch }));
  }, []);

  const pushMessage = useCallback((msg: ChatMessage) => {
    messagesRef.current = [...messagesRef.current, msg].slice(-500); // cap memory
    setMessages((prev) => [...prev.slice(-200), msg]);
  }, []);

  const createMoment = useCallback(async (snapshot: HypeSnapshot, recentMsgs: ChatMessage[], streamMs: number) => {
    let summaryText = 'Chat activity spiked sharply.';
    try {
      summaryText = await aiService.summarizeChat(recentMsgs);
    } catch {
      summaryText = 'Chat activity spiked sharply and could not be summarized.';
    }

    const representative = recentMsgs
      .slice(-6)
      .map((m) => `${m.username}: ${m.message}`);

    const moment: ClipMoment = {
      id: nextId('moment'),
      timestamp: streamMs,
      timestampLabel: formatStreamClock(streamMs),
      hype: snapshot.level,
      reason: buildTriggerReason(snapshot),
      summary: summaryText,
      representativeMessages: representative,
      createdAt: Date.now(),
    };

    setMoments((prev) => [moment, ...prev]);
    setJustDetected(moment);
    window.setTimeout(() => setJustDetected((cur) => (cur?.id === moment.id ? null : cur)), 6000);
  }, []);

  const runAnalysis = useCallback(() => {
    const now = messagesRef.current.length
      ? messagesRef.current[messagesRef.current.length - 1].timestamp
      : elapsedMs;
    const all = messagesRef.current;
    if (all.length === 0) {
      const empty: HypeSnapshot = {
        level: 'MID',
        score: 0,
        messagesPerSecond: 0,
        baselineMessagesPerSecond: 0.15,
        spikeMultiplier: 0,
        excitedWordHits: 0,
        repeatedPhraseHits: 0,
        emoteHits: 0,
        timestamp: Date.now(),
      };
      setHype(empty);
      return;
    }

    const recentCutoff = now - RECENT_WINDOW_SEC * 1000;
    const baselineCutoff = now - BASELINE_WINDOW_SEC * 1000;
    const recent = all.filter((m) => m.timestamp >= recentCutoff);
    const baseline = all.filter((m) => m.timestamp >= baselineCutoff && m.timestamp < recentCutoff);

    const snapshot = computeHypeScore(
      recent,
      baseline.length > 0 ? baseline : recent,
      RECENT_WINDOW_SEC,
      baseline.length > 0 ? BASELINE_WINDOW_SEC - RECENT_WINDOW_SEC : RECENT_WINDOW_SEC,
      settings.hypeSensitivity,
    );

    // Chat acceleration indicator: recent throughput meaningfully above last reading
    const accelerating = snapshot.messagesPerSecond > lastMpsRef.current * 1.4 + 0.15;
    setChatAccelerating(accelerating);
    lastMpsRef.current = snapshot.messagesPerSecond;

    setHype(snapshot);
    setHypeHistory((prev) => [...prev.slice(-119), snapshot]);

    // Clip moment detection
    const isTriggerLevel = snapshot.level === 'INSANE' || snapshot.level === 'CRAZY';
    const cooldownOk = Date.now() - lastMomentAtRef.current > MOMENT_COOLDOWN_MS;
    if (isTriggerLevel && cooldownOk) {
      lastMomentAtRef.current = Date.now();
      createMoment(snapshot, recent, now);
    }
  }, [elapsedMs, settings.hypeSensitivity, createMoment]);

  const runSummary = useCallback(async () => {
    const all = messagesRef.current;
    const windowMsgs = all.slice(-16);
    if (windowMsgs.length < SUMMARY_MIN_MESSAGES) return;
    try {
      const text = await aiService.summarizeChat(windowMsgs);
      setDiscussion({ text, updatedAt: Date.now(), basedOnMessageCount: windowMsgs.length });
    } catch {
      setDiscussion({
        text: 'Unable to summarize chat right now — AI service unavailable.',
        updatedAt: Date.now(),
        basedOnMessageCount: windowMsgs.length,
      });
    }
  }, []);

  const markClip = useCallback((id: string) => {
    setMoments((prev) => prev.map((m) => (m.id === id ? { ...m, marked: true } : m)));
  }, []);

  const startClock = useCallback(() => {
    startTimeRef.current = Date.now() - elapsedMs;
    if (clockIntervalRef.current) clearInterval(clockIntervalRef.current);
    clockIntervalRef.current = setInterval(() => {
      setElapsedMs(Date.now() - startTimeRef.current);
    }, 1000);
  }, [elapsedMs]);

  const stopIntervals = useCallback(() => {
    if (clockIntervalRef.current) clearInterval(clockIntervalRef.current);
    if (analysisIntervalRef.current) clearInterval(analysisIntervalRef.current);
    if (summaryIntervalRef.current) clearInterval(summaryIntervalRef.current);
    clockIntervalRef.current = null;
    analysisIntervalRef.current = null;
    summaryIntervalRef.current = null;
  }, []);

  const resetSession = useCallback(() => {
    stopIntervals();
    demoEngineRef.current?.stop();
    messagesRef.current = [];
    lastMomentAtRef.current = -Infinity;
    lastMpsRef.current = 0;
    setMessages([]);
    setHype(null);
    setHypeHistory([]);
    setDiscussion(null);
    setElapsedMs(0);
    setChatAccelerating(false);
    setDemoPhaseLabel(null);
    setJustDetected(null);
  }, [stopIntervals]);

  const beginSession = useCallback(() => {
    setIsLiveSession(true);
    startClock();
    analysisIntervalRef.current = setInterval(runAnalysis, 1000);
    summaryIntervalRef.current = setInterval(runSummary, settings.aiSummaryIntervalSec * 1000);
  }, [runAnalysis, runSummary, settings.aiSummaryIntervalSec, startClock]);

  const startDemo = useCallback(() => {
    resetSession();
    setConnectionStatus('demo');
    setConnectionError(null);
    updateSettings({ demoMode: true });

    const engine = new DemoEngine(() => {
      return Date.now() - startTimeRef.current;
    });
    demoEngineRef.current = engine;

    engine.onMessage((msg) => pushMessage(msg));
    engine.onPhaseChange((phase) => setDemoPhaseLabel(phase));
    engine.onComplete(() => setDemoPhaseLabel('COMPLETE'));

    beginSession();
    engine.start();
  }, [beginSession, pushMessage, resetSession, updateSettings]);

  const stopDemo = useCallback(() => {
    demoEngineRef.current?.stop();
    stopIntervals();
    setIsLiveSession(false);
    setConnectionStatus('idle');
    setDemoPhaseLabel(null);
  }, [stopIntervals]);

  const triggerCrazyMoment = useCallback(() => {
    if (!isLiveSession) {
      // Auto-start a session in the background so the button always works.
      resetSession();
      setConnectionStatus('demo');
      beginSession();
    }
    const burst = buildCrazyBurst(Date.now() - startTimeRef.current, 20);
    burst.forEach((m) => pushMessage(m));
    // Force an immediate analysis pass rather than waiting for the tick.
    window.setTimeout(runAnalysis, 50);
  }, [beginSession, isLiveSession, pushMessage, resetSession, runAnalysis]);

  const connectTwitch = useCallback(async (channel: string) => {
    setConnectionStatus('connecting');
    setConnectionError(null);
    const result = await twitchService.connect(channel);
    if (result.ok) {
      setConnectionStatus('connected');
      resetSession();
      beginSession();
    } else {
      setConnectionStatus('error');
      setConnectionError(result.detail);
    }
  }, [beginSession, resetSession]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopIntervals();
      demoEngineRef.current?.stop();
    };
  }, [stopIntervals]);

  const currentLevel: HypeLevel = hype?.level ?? 'MID';

  return {
    settings,
    updateSettings,
    connectionStatus,
    connectionError,
    isLiveSession,
    elapsedMs,
    elapsedLabel: formatStreamClock(elapsedMs),
    messages,
    hype,
    hypeHistory,
    currentLevel,
    discussion,
    moments,
    chatAccelerating,
    justDetected,
    demoPhaseLabel,
    startDemo,
    stopDemo,
    triggerCrazyMoment,
    connectTwitch,
    markClip,
    dismissJustDetected: () => setJustDetected(null),
    clearMoments: () => setMoments([]),
  };
}

export type StreamPulseState = ReturnType<typeof useStreamPulse>;
export { scoreToLevel };
