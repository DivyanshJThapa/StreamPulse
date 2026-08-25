import type { ChatMessage, HypeLevel, HypeSnapshot } from '../types';

// ─────────────────────────────────────────────────────────────
// StreamPulse Hype Engine
//
// This is a DETERMINISTIC, rules-based scoring algorithm.
// It is NOT emotional analysis, sentiment AI, or NLP understanding.
// It approximates "hype" using measurable chat signals:
//   - message throughput vs. a rolling baseline
//   - excited keyword frequency
//   - repeated phrases / copypasta bursts
//   - emote / emoji density
// The output is a 0-100 score mapped to 4 discrete levels.
// ─────────────────────────────────────────────────────────────

export const EXCITED_WORDS = [
  'omg', 'no way', 'nowai', 'wtf', 'bro', 'clip', 'clip that', 'what',
  'insane', "let's go", 'lets go', 'lesgo', 'poggers', 'pog', 'huge',
  'crazy', 'unreal', 'no shot', 'noshot', 'yooo', 'yoo', 'wait what',
  'holy', 'wow', 'wtff', 'ggs', 'clutch', 'ez', 'sheesh',
];

const EMOTE_PATTERN = /(🔥|😱|💀|😭|🎉|⚡|👀|💯|🚨|LUL|Pog|KEKW|monkaS|OMEGALUL)/gi;

export interface BaselineWindow {
  windowMs: number;
  messages: ChatMessage[];
}

/** Count how many excited-word hits occur across a batch of messages. */
export function countExcitedWordHits(messages: ChatMessage[]): number {
  let hits = 0;
  for (const m of messages) {
    const lower = m.message.toLowerCase();
    for (const word of EXCITED_WORDS) {
      if (lower.includes(word)) hits++;
    }
    // ALL CAPS shouting is itself a signal
    const letters = m.message.replace(/[^a-zA-Z]/g, '');
    if (letters.length >= 3 && letters === letters.toUpperCase()) {
      hits++;
    }
  }
  return hits;
}

/** Count emote / emoji density across messages. */
export function countEmoteHits(messages: ChatMessage[]): number {
  let hits = 0;
  for (const m of messages) {
    const matches = m.message.match(EMOTE_PATTERN);
    if (matches) hits += matches.length;
    if (m.emotes) hits += m.emotes.length;
  }
  return hits;
}

/** Detect repeated phrases (copypasta / spam bursts) - a strong hype signal. */
export function countRepeatedPhraseHits(messages: ChatMessage[]): number {
  const freq = new Map<string, number>();
  for (const m of messages) {
    const key = m.message.trim().toLowerCase().replace(/[^a-z0-9\s]/g, '');
    if (!key) continue;
    freq.set(key, (freq.get(key) ?? 0) + 1);
  }
  let hits = 0;
  for (const count of freq.values()) {
    if (count >= 2) hits += count - 1; // each repeat beyond the first counts
  }
  return hits;
}

/**
 * Core deterministic scoring function.
 * Takes a recent window of messages + a longer baseline window.
 */
export function computeHypeScore(
  recentMessages: ChatMessage[],
  baselineMessages: ChatMessage[],
  recentWindowSec: number,
  baselineWindowSec: number,
  sensitivity: number = 1,
): HypeSnapshot {
  const messagesPerSecond = recentMessages.length / Math.max(recentWindowSec, 1);
  const baselineMessagesPerSecond =
    baselineMessages.length / Math.max(baselineWindowSec, 1) || 0.15;

  const spikeMultiplier = messagesPerSecond / Math.max(baselineMessagesPerSecond, 0.05);

  const excitedWordHits = countExcitedWordHits(recentMessages);
  const emoteHits = countEmoteHits(recentMessages);
  const repeatedPhraseHits = countRepeatedPhraseHits(recentMessages);

  // Weighted composite score, scaled 0-100
  let score = 0;
  score += Math.min(spikeMultiplier, 6) * 9; // throughput spike, capped
  score += Math.min(excitedWordHits, 15) * 2.4; // excited language
  score += Math.min(emoteHits, 15) * 1.6; // emote density
  score += Math.min(repeatedPhraseHits, 12) * 2.2; // copypasta bursts
  score += Math.min(recentMessages.length, 20) * 0.6; // raw volume

  score *= sensitivity;
  score = Math.max(0, Math.min(100, Math.round(score)));

  return {
    level: scoreToLevel(score),
    score,
    messagesPerSecond: Number(messagesPerSecond.toFixed(2)),
    baselineMessagesPerSecond: Number(baselineMessagesPerSecond.toFixed(2)),
    spikeMultiplier: Number(spikeMultiplier.toFixed(2)),
    excitedWordHits,
    repeatedPhraseHits,
    emoteHits,
    timestamp: Date.now(),
  };
}

export function scoreToLevel(score: number): HypeLevel {
  if (score >= 78) return 'CRAZY';
  if (score >= 52) return 'INSANE';
  if (score >= 26) return 'HIGH';
  return 'MID';
}

export const HYPE_META: Record<
  HypeLevel,
  { label: string; emoji: string; color: string; glow: string; textColor: string }
> = {
  MID: {
    label: 'MID',
    emoji: '🟢',
    color: '#22c55e',
    glow: 'shadow-[0_0_40px_-8px_rgba(34,197,94,0.6)]',
    textColor: 'text-emerald-400',
  },
  HIGH: {
    label: 'HIGH',
    emoji: '🟡',
    color: '#eab308',
    glow: 'shadow-[0_0_40px_-8px_rgba(234,179,8,0.65)]',
    textColor: 'text-yellow-400',
  },
  INSANE: {
    label: 'INSANE',
    emoji: '🟠',
    color: '#f97316',
    glow: 'shadow-[0_0_50px_-6px_rgba(249,115,22,0.75)]',
    textColor: 'text-orange-400',
  },
  CRAZY: {
    label: 'CRAZY',
    emoji: '🔴',
    color: '#ef4444',
    glow: 'shadow-[0_0_60px_-4px_rgba(239,68,68,0.85)]',
    textColor: 'text-red-500',
  },
};

export function formatStreamClock(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export function buildTriggerReason(snapshot: HypeSnapshot): string {
  const parts: string[] = [];
  if (snapshot.spikeMultiplier >= 1.5) {
    parts.push(`Chat activity increased ${snapshot.spikeMultiplier.toFixed(1)}x above baseline`);
  }
  if (snapshot.excitedWordHits >= 4) {
    parts.push(`${snapshot.excitedWordHits} excited-language hits detected`);
  }
  if (snapshot.repeatedPhraseHits >= 3) {
    parts.push(`repeated phrases/copypasta detected (${snapshot.repeatedPhraseHits})`);
  }
  if (snapshot.emoteHits >= 4) {
    parts.push(`heavy emote usage (${snapshot.emoteHits} hits)`);
  }
  if (parts.length === 0) {
    parts.push('Chat activity exploded relative to recent baseline');
  }
  return parts.join('. ') + '.';
}
