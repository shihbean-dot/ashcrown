import type { GameState, PlayerId, TargetRef } from './types.ts';

export type RoomStatus = 'waiting' | 'playing' | 'finished';

export type OnlineErrorCode =
  | 'invalid_code'
  | 'room_not_found'
  | 'room_full'
  | 'not_your_turn'
  | 'invalid_action'
  | 'room_limit_reached'
  | 'session_expired'
  | 'not_in_room';

export interface OnlineRoomView {
  code: string;
  status: RoomStatus;
  /** Which canonical seat this client occupies on the server ('player' goes first, 'ai' goes second) */
  seat: PlayerId;
  myName: string;
  opponentName: string | null;
  opponentConnected: boolean;
  rematchRequestedByMe: boolean;
  rematchRequestedByOpponent: boolean;
  /** Projected GameState where this client is always `players.player` and opponent is `players.ai` */
  game: GameState | null;
}

export type ClientWsMessage =
  | { type: 'create_room'; playerName?: string }
  | { type: 'join_room'; code: string; playerName?: string }
  | { type: 'rejoin_room'; code: string; token: string }
  | { type: 'play_card'; cardUid: string; target?: TargetRef }
  | { type: 'attack'; attackerUid: string; target: TargetRef }
  | { type: 'end_turn' }
  | { type: 'surrender' }
  | { type: 'rematch' }
  | { type: 'leave_room' }
  | { type: 'ping' };

export type ServerWsMessage =
  | { type: 'room_created'; token: string; room: OnlineRoomView }
  | { type: 'room_joined'; token: string; room: OnlineRoomView }
  | { type: 'match_state'; room: OnlineRoomView }
  | { type: 'room_closed'; reason: 'host_left' | 'opponent_left' | 'expired' }
  | { type: 'action_error'; code: OnlineErrorCode; message: string }
  | { type: 'pong' };
