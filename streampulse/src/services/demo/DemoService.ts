import type { ChatMessage } from '../../types';

// ─────────────────────────────────────────────────────────────
// DemoService — scripted, reliable chat simulation.
//
// This is the backbone of every demo/presentation of StreamPulse.
// It NEVER depends on network access, API keys, or Twitch.
// It deterministically ramps through 4 phases so a presenter can
// reliably reproduce MID -> HIGH -> INSANE -> CRAZY every time.
// ─────────────────────────────────────────────────────────────

const USERNAMES = [
  'user123', 'gamer69', 'user88', 'user32', 'xX_Shadow_Xx', 'pixel_pete',
  'nova_streamz', 'clutchKing', 'lurker_larry', 'moonlitmage', 'ggwp_sam',
  'frostbyte', 'yeetmaster', 'chatgoblin', 'speedrun_stacy', 'benchwarmer',
];

const BADGE_POOL = [
  { label: 'MOD', color: '#22c55e' },
  { label: 'VIP', color: '#ec4899' },
  { label: 'SUB', color: '#a855f7' },
];

function randomUser() {
  return USERNAMES[Math.floor(Math.random() * USERNAMES.length)];
}

function maybeBadges() {
  if (Math.random() < 0.15) {
    return [BADGE_POOL[Math.floor(Math.random() * BADGE_POOL.length)]];
  }
  return undefined;
}

// ---- Scripted message pools per phase ----

const PHASE_1_MID = [
  'nice game', 'what rank are you?', 'lol', 'hahaha', 'try the other weapon',
  'how long you been playing this', 'nice shot', 'gg', 'what map is this',
  'you should heal up', 'song name?', 'first time watching, this is cool',
  'been here since day 1', 'chat is kinda quiet today', 'W game so far',
];

const PHASE_2_HIGH = [
  'ooo nice', 'lol he almost died', 'wait thats a good play', 'okay okay',
  'lets gooo', 'good rotate', 'careful careful', 'thats actually smart',
  'HAHAHA', 'no way he hit that', 'ok that was clean', 'good instincts',
  'chat is heating up', 'this is getting good', 'keep going!!',
];

const PHASE_3_INSANE = [
  'WAIT WHAT', 'NO WAY', 'BRO', 'OMG', "LET'S GOOOO", '🔥🔥🔥',
  'CLIP THAT', 'BROOOOO', 'THAT WAS INSANE', 'NO SHOT', 'HOLY',
  'WTF JUST HAPPENED', 'IM SCREAMING', 'CHAT DID YOU SEE THAT',
];

const PHASE_4_CRAZY = [
  'CRAZZZZZY', 'CLIP IT CLIP IT CLIP IT', 'NO WAY NO WAY NO WAY',
  'THIS IS THE BEST STREAM EVER', 'BROOOOOOOOOOO', '🔥🔥🔥🔥🔥🔥',
  'MOD CLIP THIS NOW', 'IM CRYING THATS INSANE', 'HALL OF FAME MOMENT',
  'WTF WTF WTF', 'UNREAL UNREAL UNREAL', 'POGGERS POGGERS POGGERS',
  "LET'S GOOOOOOOOOOOO", 'CHAT IS UNHINGED RN', 'CLIP THAT', 'NO WAY BRO',
];

export type DemoPhase = 'MID' | 'HIGH' | 'INSANE' | 'CRAZY';

export interface DemoScriptStep {
  phase: DemoPhase;
  durationMs: number;
  intervalRangeMs: [number, number]; // min/max gap between messages
  burstSize?: [number, number]; // optional simultaneous burst of N messages
  pool: string[];
}

export const DEFAULT_DEMO_SCRIPT: DemoScriptStep[] = [
  { phase: 'MID', durationMs: 14000, intervalRangeMs: [1400, 2600], pool: PHASE_1_MID },
  { phase: 'HIGH', durationMs: 12000, intervalRangeMs: [700, 1300], pool: PHASE_2_HIGH },
  {
    phase: 'INSANE',
    durationMs: 10000,
    intervalRangeMs: [250, 550],
    burstSize: [1, 2],
    pool: PHASE_3_INSANE,
  },
  {
    phase: 'CRAZY',
    durationMs: 12000,
    intervalRangeMs: [90, 220],
    burstSize: [2, 4],
    pool: PHASE_4_CRAZY,
  },
];

let idCounter = 0;
function nextId() {
  idCounter += 1;
  return `demo-${Date.now()}-${idCounter}`;
}

export function buildDemoMessage(pool: string[], streamElapsedMs: number): ChatMessage {
  const text = pool[Math.floor(Math.random() * pool.length)];
  return {
    id: nextId(),
    username: randomUser(),
    message: text,
    timestamp: streamElapsedMs,
    badges: maybeBadges(),
    color: undefined,
  };
}

/** Instantly build a burst of CRAZY-level messages for the "Trigger Crazy Moment" button. */
export function buildCrazyBurst(streamElapsedMs: number, count = 18): ChatMessage[] {
  const messages: ChatMessage[] = [];
  for (let i = 0; i < count; i++) {
    messages.push(buildDemoMessage(PHASE_4_CRAZY, streamElapsedMs + i));
  }
  return messages;
}

export class DemoEngine {
  private timeouts: ReturnType<typeof setTimeout>[] = [];
  private running = false;
  private onMessageCb: ((msg: ChatMessage) => void) | null = null;
  private onPhaseChangeCb: ((phase: DemoPhase) => void) | null = null;
  private onCompleteCb: (() => void) | null = null;
  private getElapsedMs: () => number;

  constructor(getElapsedMs: () => number) {
    this.getElapsedMs = getElapsedMs;
  }

  onMessage(cb: (msg: ChatMessage) => void) {
    this.onMessageCb = cb;
  }

  onPhaseChange(cb: (phase: DemoPhase) => void) {
    this.onPhaseChangeCb = cb;
  }

  onComplete(cb: () => void) {
    this.onCompleteCb = cb;
  }

  start(script: DemoScriptStep[] = DEFAULT_DEMO_SCRIPT) {
    this.stop();
    this.running = true;
    let cumulativeDelay = 0;

    for (const step of script) {
      // Schedule the phase-change announcement at the start of the step.
      const phaseTimeout = setTimeout(() => {
        if (!this.running) return;
        this.onPhaseChangeCb?.(step.phase);
        this.scheduleStepMessages(step);
      }, cumulativeDelay);
      this.timeouts.push(phaseTimeout);
      cumulativeDelay += step.durationMs;
    }

    const completeTimeout = setTimeout(() => {
      if (!this.running) return;
      this.onCompleteCb?.();
    }, cumulativeDelay + 200);
    this.timeouts.push(completeTimeout);
  }

  private scheduleStepMessages(step: DemoScriptStep) {
    const endAt = Date.now() + step.durationMs;

    const scheduleNext = () => {
      if (!this.running || Date.now() >= endAt) return;
      const [minGap, maxGap] = step.intervalRangeMs;
      const gap = minGap + Math.random() * (maxGap - minGap);

      const t = setTimeout(() => {
        if (!this.running) return;
        const burst = step.burstSize
          ? Math.floor(step.burstSize[0] + Math.random() * (step.burstSize[1] - step.burstSize[0] + 1))
          : 1;
        for (let i = 0; i < burst; i++) {
          const msg = buildDemoMessage(step.pool, this.getElapsedMs());
          this.onMessageCb?.(msg);
        }
        scheduleNext();
      }, gap);
      this.timeouts.push(t);
    };

    scheduleNext();
  }

  stop() {
    this.running = false;
    this.timeouts.forEach(clearTimeout);
    this.timeouts = [];
  }

  get isRunning() {
    return this.running;
  }
}
