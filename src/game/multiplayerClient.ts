import type {
  ClientWsMessage,
  OnlineErrorCode,
  OnlineRoomView,
  ServerWsMessage,
} from './multiplayerTypes.ts';
import type { TargetRef } from './types.ts';

export interface MultiplayerClientCallbacks {
  onRoomUpdate: (room: OnlineRoomView) => void;
  onRoomClosed: (reason: 'host_left' | 'opponent_left' | 'expired') => void;
  onError: (code: OnlineErrorCode, message: string) => void;
  onConnectionChange: (status: 'connecting' | 'connected' | 'reconnecting' | 'disconnected') => void;
}

/**
 * Browser WebSocket client for Ashcrown Battle-Code PvP.
 * Keeps the seat reconnection token strictly in JS memory (never localStorage/sessionStorage).
 */
export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private callbacks: MultiplayerClientCallbacks;
  private sessionCode: string | null = null;
  private sessionToken: string | null = null;
  private intentionalClose = false;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private pendingOnOpen: ClientWsMessage | null = null;

  constructor(callbacks: MultiplayerClientCallbacks) {
    this.callbacks = callbacks;
  }

  private getWsUrl(): string {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws`;
  }

  private connect(initialMessage?: ClientWsMessage): void {
    this.intentionalClose = false;
    this.clearTimers();

    if (initialMessage) {
      this.pendingOnOpen = initialMessage;
    }

    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      if (this.ws.readyState === WebSocket.OPEN && this.pendingOnOpen) {
        this.sendRaw(this.pendingOnOpen);
        this.pendingOnOpen = null;
      }
      return;
    }

    this.callbacks.onConnectionChange(this.sessionCode ? 'reconnecting' : 'connecting');
    const ws = new WebSocket(this.getWsUrl());
    this.ws = ws;

    ws.onopen = () => {
      this.callbacks.onConnectionChange('connected');
      this.startPing();
      if (this.pendingOnOpen) {
        this.sendRaw(this.pendingOnOpen);
        this.pendingOnOpen = null;
      } else if (this.sessionCode && this.sessionToken) {
        this.sendRaw({
          type: 'rejoin_room',
          code: this.sessionCode,
          token: this.sessionToken,
        });
      }
    };

    ws.onmessage = (event) => {
      let msg: ServerWsMessage;
      try {
        msg = JSON.parse(String(event.data)) as ServerWsMessage;
      } catch {
        return;
      }
      if (msg.type === 'pong') return;
      if (msg.type === 'room_created' || msg.type === 'room_joined') {
        this.sessionCode = msg.room.code;
        this.sessionToken = msg.token;
        this.callbacks.onRoomUpdate(msg.room);
      } else if (msg.type === 'match_state') {
        this.callbacks.onRoomUpdate(msg.room);
      } else if (msg.type === 'room_closed') {
        this.sessionCode = null;
        this.sessionToken = null;
        this.callbacks.onRoomClosed(msg.reason);
      } else if (msg.type === 'action_error') {
        if (msg.code === 'session_expired' || msg.code === 'room_not_found') {
          this.sessionCode = null;
          this.sessionToken = null;
        }
        this.callbacks.onError(msg.code, msg.message);
      }
    };

    ws.onclose = () => {
      this.clearPing();
      if (this.ws === ws) {
        this.ws = null;
      }
      if (this.intentionalClose) {
        this.callbacks.onConnectionChange('disconnected');
        return;
      }
      // Auto-reconnect if we are currently inside a room session
      if (this.sessionCode && this.sessionToken) {
        this.callbacks.onConnectionChange('reconnecting');
        this.reconnectTimer = setTimeout(() => {
          this.connect();
        }, 1500);
      } else {
        this.callbacks.onConnectionChange('disconnected');
      }
    };

    ws.onerror = () => {
      // onclose handles reconnection & state update
    };
  }

  private startPing(): void {
    this.clearPing();
    this.pingTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.sendRaw({ type: 'ping' });
      }
    }, 20_000);
  }

  private clearPing(): void {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private clearTimers(): void {
    this.clearPing();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private sendRaw(msg: ClientWsMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  public createRoom(playerName: string): void {
    this.sessionCode = null;
    this.sessionToken = null;
    this.connect({ type: 'create_room', playerName });
  }

  public joinRoom(code: string, playerName: string): void {
    this.sessionCode = null;
    this.sessionToken = null;
    this.connect({ type: 'join_room', code, playerName });
  }

  public playCard(cardUid: string, target?: TargetRef): void {
    this.sendRaw({ type: 'play_card', cardUid, target });
  }

  public attack(attackerUid: string, target: TargetRef): void {
    this.sendRaw({ type: 'attack', attackerUid, target });
  }

  public endTurn(): void {
    this.sendRaw({ type: 'end_turn' });
  }

  public surrender(): void {
    this.sendRaw({ type: 'surrender' });
  }

  public requestRematch(): void {
    this.sendRaw({ type: 'rematch' });
  }

  public leaveRoom(): void {
    this.intentionalClose = true;
    this.clearTimers();
    this.sessionCode = null;
    this.sessionToken = null;
    this.pendingOnOpen = null;
    if (this.ws) {
      if (this.ws.readyState === WebSocket.OPEN) {
        this.sendRaw({ type: 'leave_room' });
      }
      try {
        this.ws.close(1000, 'Left room');
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.callbacks.onConnectionChange('disconnected');
  }

  public destroy(): void {
    this.leaveRoom();
  }
}
