import type { ChatMessage } from '../../types';

// ─────────────────────────────────────────────────────────────
// TwitchService — abstraction for real Twitch chat integration.
//
// This MVP does NOT ship a working Twitch EventSub connection
// (that requires a backend token exchange + a public webhook
// callback URL, which is out of scope for a hackathon MVP).
//
// The important contract is: this service NEVER throws in a way
// that breaks the app. If Twitch isn't configured, `connect()`
// resolves to a clear "not configured" status and the caller
// (App.tsx) falls back to Demo Mode automatically.
//
// A real implementation would:
//   1. Exchange TWITCH_CLIENT_ID/SECRET for an app access token
//      (server-side only — never in frontend code).
//   2. Call EventSub to subscribe to `channel.chat.message`.
//   3. Receive messages over a WebSocket session and forward them
//      into `onMessage`.
// ─────────────────────────────────────────────────────────────

export type TwitchConnectResult =
  | { ok: true }
  | { ok: false; reason: 'not_configured' | 'auth_failed' | 'network_error'; detail: string };

export interface TwitchService {
  connect(channel: string): Promise<TwitchConnectResult>;
  disconnect(): void;
  subscribeToChat(handler: (msg: ChatMessage) => void): void;
  onMessage(handler: (msg: ChatMessage) => void): () => void;
  readonly isConnected: boolean;
}

class RealTwitchService implements TwitchService {
  private handlers: ((msg: ChatMessage) => void)[] = [];
  private _isConnected = false;

  get isConnected() {
    return this._isConnected;
  }

  async connect(_channel: string): Promise<TwitchConnectResult> {
    const clientId = import.meta.env.VITE_TWITCH_CLIENT_ID as string | undefined;
    const broadcasterId = import.meta.env.VITE_TWITCH_BROADCASTER_ID as string | undefined;

    if (!clientId || !broadcasterId) {
      return {
        ok: false,
        reason: 'not_configured',
        detail:
          'Twitch credentials are not configured. Set TWITCH_CLIENT_ID / TWITCH_BROADCASTER_ID on the server. Falling back to Demo Mode.',
      };
    }

    // A full EventSub handshake requires a backend token exchange.
    // Since that backend isn't part of this MVP's critical path,
    // we surface a clear, friendly "not available yet" error instead
    // of pretending to connect.
    return {
      ok: false,
      reason: 'network_error',
      detail:
        'Live Twitch EventSub integration is not enabled in this build. Use Demo Mode to see the full experience.',
    };
  }

  disconnect(): void {
    this._isConnected = false;
    this.handlers = [];
  }

  subscribeToChat(handler: (msg: ChatMessage) => void): void {
    this.handlers.push(handler);
  }

  onMessage(handler: (msg: ChatMessage) => void): () => void {
    this.handlers.push(handler);
    return () => {
      this.handlers = this.handlers.filter((h) => h !== handler);
    };
  }
}

export const twitchService: TwitchService = new RealTwitchService();
