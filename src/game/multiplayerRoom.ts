import crypto from 'node:crypto';
import {
  attackTarget,
  canPlayCard,
  createInitialGame,
  endTurn,
  forfeitMatch,
  getOpponentId,
  getValidAttackTargets,
  getValidCardTargets,
  isMinionReadyToAttack,
  playCard,
} from './engine.ts';
import type {
  GameState,
  LogEntry,
  PlayerId,
  PlayerState,
  TargetRef,
} from './types.ts';
import type {
  OnlineErrorCode,
  OnlineRoomView,
  RoomStatus,
} from './multiplayerTypes.ts';

// Excludes visually ambiguous characters (0, O, 1, I)
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 6;
const MAX_ACTIVE_ROOMS = 500;
const ROOM_IDLE_TTL_MS = 30 * 60 * 1000; // 30 minutes

export function normalizeRoomCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.toUpperCase().replace(/[\s-]+/g, '');
  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export function sanitizePlayerName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  // Strip control characters and collapse whitespace
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function generateRoomCode(existing: Set<string>): string {
  for (let attempt = 0; attempt < 50; attempt++) {
    let code = '';
    for (let i = 0; i < CODE_LENGTH; i++) {
      code += CODE_ALPHABET[crypto.randomInt(0, CODE_ALPHABET.length)];
    }
    if (!existing.has(code)) {
      return code;
    }
  }
  // Fallback guaranteed unique length-6 code
  return crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
}

function flipPlayerId(id: PlayerId): PlayerId {
  return id === 'player' ? 'ai' : 'player';
}

export function unmapTargetFromSeat(target: TargetRef | undefined, seat: PlayerId): TargetRef | undefined {
  if (!target) return undefined;
  if (seat === 'player') return target;
  if (target.kind === 'hero') {
    return { kind: 'hero', owner: flipPlayerId(target.owner) };
  }
  return { kind: 'minion', owner: flipPlayerId(target.owner), uid: target.uid };
}

function maskPlayerState(
  source: PlayerState,
  mappedId: PlayerId,
  displayName: string,
  title: string,
  hideHand: boolean
): PlayerState {
  return {
    ...source,
    id: mappedId,
    name: displayName,
    title,
    // Never reveal deck order to either client; preserve exact deck size
    deck: source.deck.map((_, idx) => ({
      uid: `hidden-deck-${mappedId}-${idx}`,
      cardId: 'hidden_card',
    })),
    hand: hideHand
      ? source.hand.map((c) => ({ uid: c.uid, cardId: 'hidden_card' }))
      : source.hand.map((c) => ({ ...c })),
    board: source.board.map((m) => ({
      ...m,
      owner: mappedId,
      keywords: [...m.keywords],
    })),
    graveyard: source.graveyard.map((c) => ({ ...c })),
  };
}

function mapLogForSeat(entry: LogEntry, seat: PlayerId): LogEntry {
  const flip = seat === 'ai';
  const mapSeatStr = (val: string | number | undefined): string | number | undefined => {
    if (!flip || (val !== 'player' && val !== 'ai')) return val;
    return flipPlayerId(val);
  };

  const mappedActor =
    entry.actor === 'system' ? 'system' : flip ? flipPlayerId(entry.actor) : entry.actor;

  const mappedParams: Record<string, string | number> | undefined = entry.params
    ? { ...entry.params }
    : undefined;

  if (mappedParams) {
    if ('owner' in mappedParams) {
      mappedParams.owner = mapSeatStr(mappedParams.owner) as string;
    }
    if ('targetOwner' in mappedParams) {
      mappedParams.targetOwner = mapSeatStr(mappedParams.targetOwner) as string;
    }
    if ('loser' in mappedParams) {
      mappedParams.loser = mapSeatStr(mappedParams.loser) as string;
    }
    if ('winner' in mappedParams) {
      mappedParams.winner = mapSeatStr(mappedParams.winner) as string;
    }
    if ('firstOwner' in mappedParams) {
      mappedParams.firstOwner = mapSeatStr(mappedParams.firstOwner) as string;
    }
    // Strip secret drawn cardId when opponent draws
    if (entry.code === 'draw_card' && mappedParams.owner === 'ai') {
      delete mappedParams.cardId;
    }
  }

  // Redact opponent draw message text too so English fallback never leaks
  let message = entry.message;
  if (entry.code === 'draw_card' && mappedParams?.owner === 'ai') {
    message = 'Opponent drew a card.';
  }

  return {
    ...entry,
    actor: mappedActor,
    message,
    params: mappedParams,
  };
}

/**
 * Projects canonical server GameState into a seat-local perspective:
 * - Receiving seat is ALWAYS mapped to `players.player` (bottom hero)
 * - Opponent is ALWAYS mapped to `players.ai` (top hero)
 * - Opponent hand cardIds & all deck contents are masked
 */
export function projectStateForSeat(
  state: GameState,
  seat: PlayerId,
  myName: string,
  opponentName: string
): GameState {
  const oppSeat = getOpponentId(seat);
  const flip = seat === 'ai';

  const myPlayer = maskPlayerState(state.players[seat], 'player', myName, 'You', false);
  const oppPlayer = maskPlayerState(state.players[oppSeat], 'ai', opponentName, 'Opponent', true);

  const mappedWinner =
    state.winner === null || state.winner === 'draw'
      ? state.winner
      : flip
        ? flipPlayerId(state.winner)
        : state.winner;

  const mappedFx = state.recentFx.map((fx) => {
    let targetKey = fx.targetKey;
    if (flip) {
      if (targetKey === 'hero-player') targetKey = 'hero-ai';
      else if (targetKey === 'hero-ai') targetKey = 'hero-player';
    }
    return { ...fx, targetKey };
  });

  const stats = flip
    ? {
        turnsPlayed: state.stats.turnsPlayed,
        playerCardsPlayed: state.stats.aiCardsPlayed,
        aiCardsPlayed: state.stats.playerCardsPlayed,
        playerDamageDealt: state.stats.aiDamageDealt,
        aiDamageDealt: state.stats.playerDamageDealt,
        playerMinionsSlain: state.stats.aiMinionsSlain,
        aiMinionsSlain: state.stats.playerMinionsSlain,
      }
    : { ...state.stats };

  return {
    turn: state.turn,
    activePlayer: flip ? flipPlayerId(state.activePlayer) : state.activePlayer,
    winner: mappedWinner,
    players: {
      player: myPlayer,
      ai: oppPlayer,
    },
    log: state.log.map((entry) => mapLogForSeat(entry, seat)),
    nextUid: state.nextUid,
    nextLogId: state.nextLogId,
    nextFxId: state.nextFxId,
    recentFx: mappedFx,
    stats,
  };
}

export interface RoomSeatRecord {
  seat: PlayerId;
  token: string;
  name: string;
  connected: boolean;
  rematchReady: boolean;
}

export interface RoomRecord {
  code: string;
  status: RoomStatus;
  createdAt: number;
  updatedAt: number;
  seats: Partial<Record<PlayerId, RoomSeatRecord>>;
  game: GameState | null;
  matchNumber: number;
}

export type RoomActionResult<T = OnlineRoomView> =
  | { ok: true; data: T }
  | { ok: false; code: OnlineErrorCode; message: string };

export class RoomManager {
  private rooms = new Map<string, RoomRecord>();

  public getRoomCount(): number {
    return this.rooms.size;
  }

  public peekRoom(rawCode: string): { exists: boolean; joinable: boolean } {
    const code = normalizeRoomCode(rawCode);
    if (!code) return { exists: false, joinable: false };
    const room = this.rooms.get(code);
    if (!room) return { exists: false, joinable: false };
    return {
      exists: true,
      joinable: room.status === 'waiting' && !room.seats.ai,
    };
  }

  public getRoom(code: string): RoomRecord | undefined {
    return this.rooms.get(code);
  }

  public createRoom(rawName?: string): RoomActionResult<{ code: string; token: string; seat: PlayerId }> {
    this.cleanupExpired();
    if (this.rooms.size >= MAX_ACTIVE_ROOMS) {
      return {
        ok: false,
        code: 'room_limit_reached',
        message: 'Server room capacity reached. Please try again shortly.',
      };
    }

    const code = generateRoomCode(new Set(this.rooms.keys()));
    const token = crypto.randomBytes(24).toString('hex');
    const name = sanitizePlayerName(rawName, 'Player 1');
    const now = Date.now();

    const room: RoomRecord = {
      code,
      status: 'waiting',
      createdAt: now,
      updatedAt: now,
      seats: {
        player: {
          seat: 'player',
          token,
          name,
          connected: true,
          rematchReady: false,
        },
      },
      game: null,
      matchNumber: 0,
    };

    this.rooms.set(code, room);
    return { ok: true, data: { code, token, seat: 'player' } };
  }

  public joinRoom(
    rawCode: string,
    rawName?: string,
    seed?: number
  ): RoomActionResult<{ code: string; token: string; seat: PlayerId }> {
    this.cleanupExpired();
    const code = normalizeRoomCode(rawCode);
    if (!code) {
      return {
        ok: false,
        code: 'invalid_code',
        message: 'Battle code must be 6 letters/numbers.',
      };
    }

    const room = this.rooms.get(code);
    if (!room) {
      return {
        ok: false,
        code: 'room_not_found',
        message: 'Room not found. Check the battle code and try again.',
      };
    }

    if (room.status !== 'waiting' || room.seats.ai) {
      return {
        ok: false,
        code: 'room_full',
        message: 'This battle room is already full.',
      };
    }

    const token = crypto.randomBytes(24).toString('hex');
    const name = sanitizePlayerName(rawName, 'Player 2');

    room.seats.ai = {
      seat: 'ai',
      token,
      name,
      connected: true,
      rematchReady: false,
    };

    this.startMatchInRoom(room, seed);
    return { ok: true, data: { code, token, seat: 'ai' } };
  }

  public rejoinRoom(
    rawCode: string,
    token: string
  ): RoomActionResult<{ code: string; seat: PlayerId }> {
    const code = normalizeRoomCode(rawCode);
    if (!code || typeof token !== 'string' || token.length < 16) {
      return {
        ok: false,
        code: 'session_expired',
        message: 'Invalid session credentials.',
      };
    }
    const room = this.rooms.get(code);
    if (!room) {
      return {
        ok: false,
        code: 'room_not_found',
        message: 'This battle room is no longer active.',
      };
    }

    for (const seat of ['player', 'ai'] as const) {
      const rec = room.seats[seat];
      if (rec && this.timingSafeEqual(rec.token, token)) {
        rec.connected = true;
        room.updatedAt = Date.now();
        return { ok: true, data: { code, seat } };
      }
    }

    return {
      ok: false,
      code: 'session_expired',
      message: 'Session token did not match this room.',
    };
  }

  private timingSafeEqual(a: string, b: string): boolean {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  }

  private startMatchInRoom(room: RoomRecord, seed?: number): void {
    const p1 = room.seats.player;
    const p2 = room.seats.ai;
    if (!p1 || !p2) return;

    const game = createInitialGame(seed);
    game.players.player.name = p1.name;
    game.players.ai.name = p2.name;

    // Update the initial match_start entry so PvP logs reflect real player names & first-mover
    if (game.log.length > 0 && game.log[0].code === 'match_start') {
      game.log[0] = {
        ...game.log[0],
        message: `Match started! ${p1.name} goes first (3 cards). ${p2.name} goes second (4 cards + Mana Crystal).`,
        code: 'pvp_match_start',
        params: { firstOwner: 'player' },
      };
    }

    room.game = game;
    room.status = 'playing';
    room.matchNumber += 1;
    p1.rematchReady = false;
    p2.rematchReady = false;
    room.updatedAt = Date.now();
  }

  public getRoomView(code: string, seat: PlayerId): OnlineRoomView | null {
    const room = this.rooms.get(code);
    if (!room) return null;
    const me = room.seats[seat];
    if (!me) return null;
    const oppSeat = getOpponentId(seat);
    const opp = room.seats[oppSeat];

    return {
      code: room.code,
      status: room.status,
      seat,
      myName: me.name,
      opponentName: opp?.name ?? null,
      opponentConnected: opp?.connected ?? false,
      rematchRequestedByMe: me.rematchReady,
      rematchRequestedByOpponent: opp?.rematchReady ?? false,
      game: room.game && opp ? projectStateForSeat(room.game, seat, me.name, opp.name) : null,
    };
  }

  public handlePlayCard(
    code: string,
    seat: PlayerId,
    cardUid: string,
    clientTarget?: TargetRef
  ): RoomActionResult<RoomRecord> {
    const room = this.rooms.get(code);
    if (!room || !room.game || room.status !== 'playing') {
      return { ok: false, code: 'invalid_action', message: 'Match is not active.' };
    }
    if (room.game.activePlayer !== seat) {
      return { ok: false, code: 'not_your_turn', message: 'Not your turn.' };
    }
    if (typeof cardUid !== 'string' || cardUid.length === 0 || cardUid.length > 64) {
      return { ok: false, code: 'invalid_action', message: 'Invalid card.' };
    }

    const check = canPlayCard(room.game, seat, cardUid);
    if (!check.playable) {
      return {
        ok: false,
        code: 'invalid_action',
        message: check.reason ?? 'Cannot play that card.',
      };
    }

    const canonicalTarget = unmapTargetFromSeat(clientTarget, seat);
    const cardInstance = room.game.players[seat].hand.find((c) => c.uid === cardUid);
    if (!cardInstance) {
      return { ok: false, code: 'invalid_action', message: 'Card not in hand.' };
    }

    const validTargets = getValidCardTargets(room.game, seat, cardInstance.cardId);
    if (validTargets.length > 0) {
      if (
        !canonicalTarget ||
        !validTargets.some(
          (t) =>
            t.kind === canonicalTarget.kind &&
            t.owner === canonicalTarget.owner &&
            (t.kind === 'hero' || (canonicalTarget.kind === 'minion' && t.uid === canonicalTarget.uid))
        )
      ) {
        return { ok: false, code: 'invalid_action', message: 'Invalid target selected.' };
      }
    }

    const next = playCard(room.game, seat, cardUid, canonicalTarget);
    if (next === room.game) {
      return { ok: false, code: 'invalid_action', message: 'Card play rejected.' };
    }

    room.game = next;
    if (next.winner !== null) {
      room.status = 'finished';
    }
    room.updatedAt = Date.now();
    return { ok: true, data: room };
  }

  public handleAttack(
    code: string,
    seat: PlayerId,
    attackerUid: string,
    clientTarget: TargetRef
  ): RoomActionResult<RoomRecord> {
    const room = this.rooms.get(code);
    if (!room || !room.game || room.status !== 'playing') {
      return { ok: false, code: 'invalid_action', message: 'Match is not active.' };
    }
    if (room.game.activePlayer !== seat) {
      return { ok: false, code: 'not_your_turn', message: 'Not your turn.' };
    }
    if (typeof attackerUid !== 'string' || !clientTarget) {
      return { ok: false, code: 'invalid_action', message: 'Invalid attack parameters.' };
    }

    const attacker = room.game.players[seat].board.find((m) => m.uid === attackerUid);
    if (!attacker || !isMinionReadyToAttack(room.game, attacker)) {
      return { ok: false, code: 'invalid_action', message: 'Minion cannot attack right now.' };
    }

    const canonicalTarget = unmapTargetFromSeat(clientTarget, seat);
    const validTargets = getValidAttackTargets(room.game, seat);
    if (
      !canonicalTarget ||
      !validTargets.some(
        (t) =>
          t.kind === canonicalTarget.kind &&
          t.owner === canonicalTarget.owner &&
          (t.kind === 'hero' || (canonicalTarget.kind === 'minion' && t.uid === canonicalTarget.uid))
      )
    ) {
      return { ok: false, code: 'invalid_action', message: 'Target is blocked or invalid.' };
    }

    const next = attackTarget(room.game, seat, attackerUid, canonicalTarget);
    if (next === room.game) {
      return { ok: false, code: 'invalid_action', message: 'Attack rejected.' };
    }

    room.game = next;
    if (next.winner !== null) {
      room.status = 'finished';
    }
    room.updatedAt = Date.now();
    return { ok: true, data: room };
  }

  public handleEndTurn(code: string, seat: PlayerId): RoomActionResult<RoomRecord> {
    const room = this.rooms.get(code);
    if (!room || !room.game || room.status !== 'playing') {
      return { ok: false, code: 'invalid_action', message: 'Match is not active.' };
    }
    if (room.game.activePlayer !== seat) {
      return { ok: false, code: 'not_your_turn', message: 'Not your turn.' };
    }

    const next = endTurn(room.game);
    room.game = next;
    if (next.winner !== null) {
      room.status = 'finished';
    }
    room.updatedAt = Date.now();
    return { ok: true, data: room };
  }

  public handleSurrender(
    code: string,
    seat: PlayerId,
    reason: 'surrender' | 'disconnect' = 'surrender'
  ): RoomActionResult<RoomRecord> {
    const room = this.rooms.get(code);
    if (!room || !room.game || room.status !== 'playing') {
      return { ok: false, code: 'invalid_action', message: 'Match is not active.' };
    }
    room.game = forfeitMatch(room.game, seat, reason);
    room.status = 'finished';
    room.updatedAt = Date.now();
    return { ok: true, data: room };
  }

  public handleRematch(code: string, seat: PlayerId, seed?: number): RoomActionResult<{
    room: RoomRecord;
    started: boolean;
    swappedSeats: boolean;
  }> {
    const room = this.rooms.get(code);
    if (!room || room.status !== 'finished' || !room.seats.player || !room.seats.ai) {
      return { ok: false, code: 'invalid_action', message: 'Rematch is only available after a finished match.' };
    }
    const me = room.seats[seat];
    if (!me) {
      return { ok: false, code: 'not_in_room', message: 'You are not in this room.' };
    }
    me.rematchReady = true;
    room.updatedAt = Date.now();

    if (room.seats.player.rematchReady && room.seats.ai.rematchReady) {
      // Swap first-player advantage between rematches!
      const prevFirst = room.seats.player;
      const prevSecond = room.seats.ai;
      room.seats.player = { ...prevSecond, seat: 'player', rematchReady: false };
      room.seats.ai = { ...prevFirst, seat: 'ai', rematchReady: false };
      this.startMatchInRoom(room, seed);
      return { ok: true, data: { room, started: true, swappedSeats: true } };
    }

    return { ok: true, data: { room, started: false, swappedSeats: false } };
  }

  public markDisconnected(code: string, seat: PlayerId): RoomRecord | null {
    const room = this.rooms.get(code);
    if (!room) return null;
    const rec = room.seats[seat];
    if (rec) {
      rec.connected = false;
      room.updatedAt = Date.now();
    }
    return room;
  }

  public leaveRoom(code: string, seat: PlayerId): {
    roomClosed: boolean;
    room: RoomRecord | null;
    forfeited: boolean;
  } {
    const room = this.rooms.get(code);
    if (!room) return { roomClosed: false, room: null, forfeited: false };

    if (room.status === 'waiting') {
      this.rooms.delete(code);
      return { roomClosed: true, room: null, forfeited: false };
    }

    let forfeited = false;
    if (room.status === 'playing' && room.game && room.game.winner === null) {
      room.game = forfeitMatch(room.game, seat, 'surrender');
      room.status = 'finished';
      forfeited = true;
    }

    const rec = room.seats[seat];
    if (rec) {
      rec.connected = false;
      rec.rematchReady = false;
    }

    const opp = room.seats[getOpponentId(seat)];
    if (!opp || !opp.connected) {
      this.rooms.delete(code);
      return { roomClosed: true, room: null, forfeited };
    }

    room.updatedAt = Date.now();
    return { roomClosed: false, room, forfeited };
  }

  public deleteRoom(code: string): void {
    this.rooms.delete(code);
  }

  public cleanupExpired(now = Date.now()): string[] {
    const removed: string[] = [];
    for (const [code, room] of this.rooms.entries()) {
      const bothDisconnected =
        (!room.seats.player || !room.seats.player.connected) &&
        (!room.seats.ai || !room.seats.ai.connected);
      const idleMs = now - room.updatedAt;
      if (idleMs > ROOM_IDLE_TTL_MS || (bothDisconnected && idleMs > 60_000)) {
        this.rooms.delete(code);
        removed.push(code);
      }
    }
    return removed;
  }
}
