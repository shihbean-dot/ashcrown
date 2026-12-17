export type PlayerId = 'player' | 'ai';

export type CardType = 'Minion' | 'Spell';

export type Keyword = 'Taunt' | 'Charge' | 'Battlecry' | 'Deathrattle';

export type TargetRequirement = 'none' | 'any' | 'enemy';

export type EffectSpec =
  | { kind: 'damage_target'; amount: number }
  | { kind: 'heal_own_hero'; amount: number }
  | { kind: 'damage_own_hero'; amount: number }
  | { kind: 'draw_cards'; amount: number }
  | { kind: 'summon_tokens'; tokenId: string; count: number }
  | { kind: 'gain_temp_mana'; amount: number };

export interface CardDefinition {
  id: string;
  name: string;
  cost: number;
  type: CardType;
  attack?: number;
  health?: number;
  keywords: Keyword[];
  description: string;
  targetRequirement: TargetRequirement;
  spellEffect?: EffectSpec;
  battlecry?: EffectSpec;
  deathrattle?: EffectSpec;
  startOfTurn?: EffectSpec;
  endOfTurn?: EffectSpec;
  collectible: boolean;
  accentColor: string;
}

export interface CardInstance {
  uid: string;
  cardId: string;
}

export interface BoardMinion {
  uid: string;
  cardId: string;
  owner: PlayerId;
  name: string;
  cost: number;
  attack: number;
  health: number;
  maxHealth: number;
  keywords: Keyword[];
  summoningSickness: boolean;
  hasAttacked: boolean;
  justSummoned: boolean;
}

export interface PlayerState {
  id: PlayerId;
  name: string;
  title: string;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  fatigueCounter: number;
  deck: CardInstance[];
  hand: CardInstance[];
  board: BoardMinion[];
  graveyard: CardInstance[];
}

export type TargetRef =
  | { kind: 'hero'; owner: PlayerId }
  | { kind: 'minion'; owner: PlayerId; uid: string };

export type LogCategory = 'turn' | 'play' | 'combat' | 'effect' | 'fatigue' | 'system';

export interface LogEntry {
  id: number;
  turn: number;
  actor: PlayerId | 'system';
  category: LogCategory;
  message: string;
  code?: string;
  params?: Record<string, string | number>;
}

export type CombatFxKind = 'damage' | 'heal' | 'fatigue' | 'burn' | 'summon' | 'spell';

export interface CombatFxEvent {
  id: number;
  kind: CombatFxKind;
  targetKey: string; // e.g. 'hero-player', 'hero-ai', or minion uid
  value?: number;
  label?: string;
  cardId?: string;
  attackerUid?: string;
  heavy?: boolean;
}

export interface MatchStats {
  turnsPlayed: number;
  playerCardsPlayed: number;
  aiCardsPlayed: number;
  playerDamageDealt: number;
  aiDamageDealt: number;
  playerMinionsSlain: number;
  aiMinionsSlain: number;
}

export interface GameState {
  turn: number;
  activePlayer: PlayerId;
  winner: PlayerId | 'draw' | null;
  players: Record<PlayerId, PlayerState>;
  log: LogEntry[];
  nextUid: number;
  nextLogId: number;
  nextFxId: number;
  recentFx: CombatFxEvent[];
  stats: MatchStats;
}

export type AiAction =
  | { type: 'play_card'; cardUid: string; target?: TargetRef }
  | { type: 'attack'; attackerUid: string; target: TargetRef }
  | { type: 'end_turn' };

export const GAME_CONSTANTS = {
  STARTING_HP: 20,
  MAX_HP: 20,
  MAX_MANA: 10,
  MAX_HAND_SIZE: 8,
  MAX_BOARD_SIZE: 5,
  DECK_SIZE: 20,
  PLAYER_START_HAND: 3,
  AI_START_HAND: 4,
} as const;
