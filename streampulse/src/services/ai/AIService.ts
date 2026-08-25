import type { ChatMessage, HypeSnapshot } from '../../types';
import { computeHypeScore } from '../../utils/hypeEngine';

// ─────────────────────────────────────────────────────────────
// AIService — abstraction layer for chat understanding.
//
// The MVP ships a deterministic mock implementation
// (`MockAIService`) that requires NO API key and NEVER fails.
//
// A real provider (OpenAI/Anthropic/etc.) can be plugged in later
// by implementing this same interface. The rest of the app never
// talks to a provider directly — only through `AIService`.
// ─────────────────────────────────────────────────────────────

export interface AIService {
  readonly name: string;
  readonly isLive: boolean; // true if backed by a real AI provider
  summarizeChat(messages: ChatMessage[]): Promise<string>;
  analyzeChat(
    recentMessages: ChatMessage[],
    baselineMessages: ChatMessage[],
    recentWindowSec: number,
    baselineWindowSec: number,
    sensitivity?: number,
  ): Promise<HypeSnapshot>;
}

// Deterministic topic keyword buckets used to build a plausible
// "what are they discussing" sentence without any real NLP.
const TOPIC_BUCKETS: { keywords: string[]; phrase: string }[] = [
  { keywords: ['clip', 'clip that', 'clipped'], phrase: 'whether that moment should get clipped' },
  { keywords: ['comeback', 'clutch', "let's go", 'lets go'], phrase: 'an unexpected comeback' },
  { keywords: ['died', 'death', 'rip', 'dead'], phrase: 'a surprising death or close call' },
  { keywords: ['win', 'won', 'victory', 'ggs', 'gg'], phrase: 'the round ending in a big win' },
  { keywords: ['fail', 'lol', 'lmao', 'haha'], phrase: 'a funny mistake that just happened' },
  { keywords: ['rank', 'level', 'stats'], phrase: 'the player\u2019s rank and stats' },
  { keywords: ['weapon', 'gun', 'item', 'build'], phrase: 'strategy and item choices' },
  { keywords: ['wtf', 'what', 'no way', 'insane', 'omg'], phrase: 'something completely unexpected that just happened on stream' },
];

function pickTopicPhrase(messages: ChatMessage[]): string {
  const text = messages.map((m) => m.message.toLowerCase()).join(' ');
  let best = { phrase: 'the current gameplay', score: 0 };
  for (const bucket of TOPIC_BUCKETS) {
    let score = 0;
    for (const kw of bucket.keywords) {
      if (text.includes(kw)) score++;
    }
    if (score > best.score) best = { phrase: bucket.phrase, score };
  }
  return best.phrase;
}

/**
 * Deterministic fallback summarizer.
 * This is explicitly NOT emotional/semantic analysis — it is a
 * rules-based sentence builder from keyword frequency so the
 * demo works with zero API keys, 100% of the time.
 */
export function fallbackSummarize(messages: ChatMessage[]): string {
  if (messages.length === 0) {
    return 'Chat has been quiet — no recent messages to summarize.';
  }

  const topic = pickTopicPhrase(messages);
  const excitedCount = messages.filter((m) =>
    /omg|no way|wtf|bro|insane|clip|crazy|let'?s go|wait what/i.test(m.message),
  ).length;
  const ratio = excitedCount / messages.length;

  if (ratio > 0.5) {
    return `Viewers are reacting strongly to ${topic}, with chat flooding in excited reactions.`;
  }
  if (ratio > 0.2) {
    return `Viewers are actively discussing ${topic} and reacting with growing excitement.`;
  }
  return `Chat is casually discussing ${topic} at a normal pace.`;
}

export class MockAIService implements AIService {
  readonly name = 'Deterministic Mock AI';
  readonly isLive = false;

  async summarizeChat(messages: ChatMessage[]): Promise<string> {
    // Simulate a tiny bit of async latency so UI loading states are exercised.
    await new Promise((r) => setTimeout(r, 120));
    return fallbackSummarize(messages);
  }

  async analyzeChat(
    recentMessages: ChatMessage[],
    baselineMessages: ChatMessage[],
    recentWindowSec: number,
    baselineWindowSec: number,
    sensitivity = 1,
  ): Promise<HypeSnapshot> {
    return computeHypeScore(
      recentMessages,
      baselineMessages,
      recentWindowSec,
      baselineWindowSec,
      sensitivity,
    );
  }
}

// Singleton — swap this out for a real provider-backed implementation later.
// e.g. `export const aiService: AIService = new OpenAIService(apiKey)`
export const aiService: AIService = new MockAIService();
