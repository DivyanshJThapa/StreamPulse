// ─────────────────────────────────────────────────────────────
// StreamPulse — optional backend placeholder
//
// The MVP intentionally runs entirely client-side (Vite dev server
// only). Demo Mode, the hype engine, and the mock AI summarizer all
// run in the browser with zero backend dependency — this maximizes
// reliability for a live demo (see README).
//
// This file is a starting point for when a real backend becomes
// necessary, e.g.:
//   - Exchanging Twitch client id/secret for an app access token
//     (must happen server-side — never expose TWITCH_CLIENT_SECRET
//     to the frontend).
//   - Subscribing to Twitch EventSub's `channel.chat.message` topic
//     and relaying messages to the frontend over WebSockets/Socket.IO.
//   - Proxying requests to a real AI provider if AI_API_KEY is set,
//     while keeping the key off the client.
//
// It is NOT wired into the frontend build and NOT required to run
// `npm run dev`.
// ─────────────────────────────────────────────────────────────

import express from 'express';

const app = express();
const PORT = process.env.PORT ?? 3001;

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'streampulse-server (placeholder)' });
});

// Example of where a real Twitch token exchange would live:
// app.post('/api/twitch/token', async (req, res) => { ... });

// Example of where chat would be relayed to the frontend:
// const io = new Server(httpServer, { cors: { origin: '*' } });
// io.on('connection', (socket) => { ... });

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`StreamPulse placeholder server listening on :${PORT}`);
  });
}

export default app;
