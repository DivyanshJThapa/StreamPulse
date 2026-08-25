// ─────────────────────────────────────────────────────────────
// StreamPulse core types
// ─────────────────────────────────────────────────────────────

export type HypeLevel = 'MID' | 'HIGH' | 'INSANE' | 'CRAZY';

export interface ChatBadge {
  label: string;
  color: string;
}

export interface ChatMessage {
  id: string;
  username: string;
  message: string;
  timestamp: number; // ms since stream start
  emotes?: string[];
  badges?: ChatBadge[];
  color?: string;
}

export interface HypeSnapshot {
  level: HypeLevel;
  score: number; // 0-100 deterministic score
  messagesPerSecond: number;
  baselineMessagesPerSecond: number;
  spikeMultiplier: number;
  excitedWordHits: number;
  repeatedPhraseHits: number;
  emoteHits: number;
  timestamp: number;
}

export interface ClipMoment {
  id: string;
  timestamp: number; // ms since stream start
  timestampLabel: string; // HH:MM:SS
  hype: HypeLevel;
  reason: string;
  summary: string;
  representativeMessages: string[];
  createdAt: number; // wall clock
  marked?: boolean;
}

export interface DiscussionSummary {
  text: string;
  updatedAt: number;
  basedOnMessageCount: number;
}

export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error' | 'demo';

export interface AppSettings {
  demoMode: boolean;
  hypeSensitivity: number; // 0.5 - 1.5 multiplier
  aiSummaryIntervalSec: number;
  twitchChannel: string;
  theme: 'dark' | 'darker';
}

export interface AnalyzeChatResult {
  hype: HypeSnapshot;
}
