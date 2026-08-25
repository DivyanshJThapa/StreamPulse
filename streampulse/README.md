# StreamPulse — AI Stream Clip Assistant

StreamPulse watches a livestream's chat, figures out how "hype" the moment is using a
transparent, deterministic scoring algorithm, and automatically marks timestamped
**clip moments** worth reviewing later — no video editing, no uploading, no "Shorts
Worthy" score. Just: **WATCH → UNDERSTAND → DETECT → MARK**.

This repo is a fully working MVP with a built-in **Demo Mode** that simulates a real
chat explosion end-to-end, so it can be demoed with zero API keys and no Twitch account.

---

## Quick start

```bash
npm install
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`). Click **▶ Start Demo
Stream** on the dashboard and watch the hype level climb from `MID` → `HIGH` →
`INSANE` → `CRAZY`, with a clip moment auto-detected along the way. Or click **⚡
Trigger Crazy Moment** for an instant guaranteed demo moment.

Other commands:

```bash
npm run build     # type-check + production build to dist/
npm run preview   # preview the production build locally
npm run lint      # oxlint
```

---

## How it works

### The hype system

Hype is calculated by a **deterministic, rules-based scoring algorithm** — it is
explicitly *not* emotional or sentiment AI. It looks at:

- messages-per-second vs. a rolling baseline (spike multiplier)
- frequency of excited words/phrases (`OMG`, `NO WAY`, `WTF`, `BRO`, `CLIP`, `INSANE`,
  `LET'S GO`, ALL-CAPS shouting, etc.)
- repeated phrases / copypasta bursts
- emote and emoji density

These signals combine into a 0–100 score, which maps to four levels:
🟢 `MID` → 🟡 `HIGH` → 🟠 `INSANE` → 🔴 `CRAZY`.

See `src/utils/hypeEngine.ts` for the full algorithm — it's intentionally simple and
readable so it's easy to tune (see Settings → Hype Sensitivity).

### AI abstraction

`src/services/ai/AIService.ts` defines an `AIService` interface:

```ts
summarizeChat(messages)
analyzeChat(recentMessages, baselineMessages, ...)
```

The MVP ships `MockAIService`, a **deterministic fallback summarizer** that builds a
plausible "what's being discussed" sentence from keyword buckets — no API key, no
network call, never fails. A real LLM-backed implementation can be dropped in later
by implementing the same interface and swapping the `aiService` singleton.

### Twitch integration

`src/services/twitch/TwitchService.ts` defines the connect/disconnect/subscribe
contract a real Twitch EventSub integration would use. Wiring up real EventSub
requires a server-side OAuth token exchange and a public webhook callback, which is
out of scope for this MVP — so `connect()` currently returns a clear "not configured /
not enabled" result and the UI **always** falls back to Demo Mode. A missing or
invalid Twitch credential can never crash the app or block the dashboard.

### Demo engine

`src/services/demo/DemoService.ts` runs a scripted, 4-phase chat simulation
(MID → HIGH → INSANE → CRAZY) with hand-tuned message pools and timing so the ramp is
visually obvious and 100% reproducible for a live demo. It has zero external
dependencies — no network, no timers that can silently die.

### State

Everything lives in one hook, `src/hooks/useStreamPulse.ts`, which manages chat
messages, rolling-window hype analysis, moment detection (with a cooldown so it
doesn't spam), AI discussion summaries, and localStorage persistence for settings and
moments. No database — this is intentionally simple for an MVP.

---

## Project structure

```text
streampulse/
├── src/
│   ├── components/       # HypeIndicator, LiveChat, Timeline, MomentModal, etc.
│   ├── pages/             # Dashboard, Moments, Settings
│   ├── hooks/             # useStreamPulse (central state)
│   ├── services/
│   │   ├── twitch/        # TwitchService (safe stub, real integration TODO)
│   │   ├── ai/             # AIService + MockAIService (deterministic fallback)
│   │   └── demo/           # DemoEngine (scripted chat simulation)
│   ├── utils/              # hypeEngine.ts (scoring algorithm)
│   ├── types/              # shared TypeScript types
│   └── App.tsx
├── server/                 # placeholder for a future Express/Twitch backend
├── public/                 # manifest, icon
├── .env.example
└── README.md
```

---

## Environment variables

Copy `.env.example` to `.env` if you want to experiment with Twitch settings. **The
app works fully in Demo Mode with no environment variables set at all** — a missing
key never breaks anything.

```env
VITE_API_URL=http://localhost:3001

TWITCH_CLIENT_ID=
TWITCH_CLIENT_SECRET=
TWITCH_BROADCASTER_ID=

AI_API_KEY=
```

`.env` is git-ignored — never commit real secrets.

---

## Testing on iPhone via the iOS Simulator (no physical iPhone needed)

You're on a Mac, so Xcode's iOS Simulator is the easiest way to check the mobile
layout:

1. Install Xcode from the Mac App Store if you don't have it, then open it once to
   finish component installation.
2. Open the Simulator app directly (`Xcode → Open Developer Tool → Simulator`), or run:
   ```bash
   open -a Simulator
   ```
3. Pick an iPhone model from **File → Open Simulator → iOS → iPhone 15/16** (any
   modern iPhone works).
4. Run the dev server on your Mac:
   ```bash
   npm run dev
   ```
5. In the Simulator, open **Safari** and go to `http://localhost:5173` (the Simulator
   shares your Mac's localhost, so no network config is needed).
6. Tap the Share icon → **Add to Home Screen** to test the installed PWA experience
   in standalone mode.
7. Use **Start Demo Stream** exactly like on desktop — the layout switches to the
   stacked mobile view (hype card → discussion → chat → moments) automatically.

If you want to test from an actual physical device on the same Wi-Fi instead, run
`npm run dev -- --host` and open `http://<your-mac-ip>:5173` from that device.

---

## What was intentionally left out (per spec)

No full video editor, no video rendering/cutting, no TikTok/YouTube upload, no live
Twitch streaming, no billing, no complex auth, no database, no admin dashboard, no
social features, no "Shorts Worthy" score. StreamPulse marks moments — it doesn't
edit or publish them.

## Verified before delivery

- `npm run build` — TypeScript compiles clean, production bundle builds
- `npm run lint` (oxlint) — 0 warnings, 0 errors
- Dev server boots and serves all assets (manifest, icon, modules) with 200s
- Demo Mode requires no API keys or Twitch credentials
- Responsive layout: 3-column desktop grid collapses to stacked mobile layout
- PWA manifest + icon + standalone display mode configured
