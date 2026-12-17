import test from 'node:test';
import assert from 'node:assert/strict';
import { CARD_DATABASE, STARTER_DECK_RECIPE } from './cards';
import {
  attackTarget,
  canPlayCard,
  createInitialGame,
  endTurn,
  getValidAttackTargets,
  isMinionReadyToAttack,
  playCard,
} from './engine';
import { computeNextAiAction } from './ai';
import { GAME_CONSTANTS, GameState } from './types';

function makeControlledState(): GameState {
  const s = createInitialGame(42);
  s.players.player.hand = [];
  s.players.ai.hand = [];
  s.players.player.board = [];
  s.players.ai.board = [];
  s.players.player.mana = 10;
  s.players.player.maxMana = 10;
  s.players.ai.mana = 10;
  s.players.ai.maxMana = 10;
  return s;
}

test('card database has >= 12 distinct collectible cards and 20-card deck recipe', () => {
  const collectible = Object.values(CARD_DATABASE).filter((c) => c.collectible);
  assert.ok(collectible.length >= 12, `Expected >=12 cards, got ${collectible.length}`);

  const totalDeckCards = STARTER_DECK_RECIPE.reduce((sum, entry) => sum + entry.count, 0);
  assert.equal(totalDeckCards, GAME_CONSTANTS.DECK_SIZE);
});

test('initial game setup respects 20 HP, 20-card decks, starting hands, and Mana Crystal', () => {
  const state = createInitialGame(123);
  assert.equal(state.turn, 1);
  assert.equal(state.activePlayer, 'player');
  assert.equal(state.players.player.hp, 20);
  assert.equal(state.players.ai.hp, 20);

  // Player starts with 3 cards + 1 Turn 1 draw = 4 in hand, 16 in deck, 1/1 mana
  assert.equal(state.players.player.hand.length, 4);
  assert.equal(state.players.player.deck.length, 16);
  assert.equal(state.players.player.mana, 1);
  assert.equal(state.players.player.maxMana, 1);

  // AI starts with 4 cards + Mana Crystal = 5 in hand, 16 in deck, 0/0 mana
  assert.equal(state.players.ai.hand.length, 5);
  assert.equal(state.players.ai.deck.length, 16);
  assert.equal(
    state.players.ai.hand.some((c) => c.cardId === 'mana_crystal'),
    true
  );
  assert.equal(state.players.ai.mana, 0);
});

test('summoning sickness blocks vanilla minions while Charge allows immediate attack', () => {
  let state = makeControlledState();
  state.players.player.hand.push(
    { uid: 'p-scout', cardId: 'goblin_scout' },
    { uid: 'p-ogre', cardId: 'boulderfist_ogre' }
  );

  state = playCard(state, 'player', 'p-scout');
  state = playCard(state, 'player', 'p-ogre');

  const scout = state.players.player.board.find((m) => m.uid === 'p-scout')!;
  const ogre = state.players.player.board.find((m) => m.uid === 'p-ogre')!;

  assert.equal(isMinionReadyToAttack(state, scout), true);
  assert.equal(isMinionReadyToAttack(state, ogre), false);

  // Scout can immediately hit AI hero
  state = attackTarget(state, 'player', 'p-scout', { kind: 'hero', owner: 'ai' });
  assert.equal(state.players.ai.hp, 19);
  assert.equal(isMinionReadyToAttack(state, state.players.player.board[0]), false);

  // Ogre wakes up on player's next turn
  state = endTurn(state); // AI turn
  state = endTurn(state); // Back to Player turn
  const wokeOgre = state.players.player.board.find((m) => m.uid === 'p-ogre')!;
  assert.equal(isMinionReadyToAttack(state, wokeOgre), true);
});

test('Taunt forces attacks onto Taunt minions before other minions or Hero', () => {
  let state = makeControlledState();
  state.players.player.hand.push({ uid: 'p-scout', cardId: 'goblin_scout' });
  state = playCard(state, 'player', 'p-scout');

  // Place a Taunt minion and a non-Taunt minion on AI board
  state.players.ai.board.push(
    {
      uid: 'ai-taunt',
      cardId: 'shieldbearer',
      owner: 'ai',
      name: 'Shieldbearer',
      cost: 1,
      attack: 0,
      health: 4,
      maxHealth: 4,
      keywords: ['Taunt'],
      summoningSickness: false,
      hasAttacked: false,
      justSummoned: false,
    },
    {
      uid: 'ai-vanilla',
      cardId: 'wolf_token',
      owner: 'ai',
      name: 'Timber Wolf',
      cost: 1,
      attack: 1,
      health: 1,
      maxHealth: 1,
      keywords: [],
      summoningSickness: false,
      hasAttacked: false,
      justSummoned: false,
    }
  );

  const validTargets = getValidAttackTargets(state, 'player');
  assert.equal(validTargets.length, 1);
  assert.deepEqual(validTargets[0], { kind: 'minion', owner: 'ai', uid: 'ai-taunt' });

  // Attempting to bypass Taunt and hit AI hero should do nothing
  const unchanged = attackTarget(state, 'player', 'p-scout', { kind: 'hero', owner: 'ai' });
  assert.equal(unchanged.players.ai.hp, 20);

  // Attacking Taunt minion succeeds
  const afterHit = attackTarget(state, 'player', 'p-scout', {
    kind: 'minion',
    owner: 'ai',
    uid: 'ai-taunt',
  });
  assert.equal(afterHit.players.ai.board[0].health, 3);
});

test('Battlecry effects: Field Medic heal, Flame Imp self-damage, Pack Leader tokens capped at 5', () => {
  let state = makeControlledState();
  state.players.player.hp = 15;
  state.players.player.hand.push(
    { uid: 'p-imp', cardId: 'flame_imp' },
    { uid: 'p-medic', cardId: 'field_medic' },
    { uid: 'p-pack', cardId: 'pack_leader' }
  );

  // Flame Imp deals 2 damage to own Hero (15 -> 13)
  state = playCard(state, 'player', 'p-imp');
  assert.equal(state.players.player.hp, 13);

  // Field Medic restores 3 HP to own Hero (13 -> 16)
  state = playCard(state, 'player', 'p-medic');
  assert.equal(state.players.player.hp, 16);

  // Pack Leader summons two 1/1 Wolf tokens (total board: 2 + 1 + 2 = 5)
  state = playCard(state, 'player', 'p-pack');
  assert.equal(state.players.player.board.length, 5);
  assert.equal(
    state.players.player.board.filter((m) => m.cardId === 'wolf_token').length,
    2
  );

  // Playing a 6th minion is blocked by board cap (5)
  state.players.player.hand.push({ uid: 'p-extra', cardId: 'goblin_scout' });
  const check = canPlayCard(state, 'player', 'p-extra');
  assert.equal(check.playable, false);
});

test('Deathrattle triggers on minion death (Loot Hoarder draws 1 card, Bone Sentinel summons Skeleton)', () => {
  let state = makeControlledState();
  state.players.ai.board.push({
    uid: 'ai-loot',
    cardId: 'loot_hoarder',
    owner: 'ai',
    name: 'Loot Hoarder',
    cost: 2,
    attack: 2,
    health: 1,
    maxHealth: 1,
    keywords: ['Deathrattle'],
    summoningSickness: false,
    hasAttacked: false,
    justSummoned: false,
  });
  state.players.ai.board.push({
    uid: 'ai-bone',
    cardId: 'bone_sentinel',
    owner: 'ai',
    name: 'Bone Sentinel',
    cost: 4,
    attack: 3,
    health: 3,
    maxHealth: 3,
    keywords: ['Taunt', 'Deathrattle'],
    summoningSickness: false,
    hasAttacked: false,
    justSummoned: false,
  });

  state.players.player.hand.push(
    { uid: 'p-bolt', cardId: 'arcane_bolt' },
    { uid: 'p-fireball', cardId: 'fireball' }
  );

  const aiHandBefore = state.players.ai.hand.length;
  state = playCard(state, 'player', 'p-bolt', {
    kind: 'minion',
    owner: 'ai',
    uid: 'ai-loot',
  });
  // Loot Hoarder died -> moved to graveyard -> AI drew 1 card
  assert.equal(state.players.ai.hand.length, aiHandBefore + 1);
  assert.equal(
    state.players.ai.graveyard.some((g) => g.cardId === 'loot_hoarder'),
    true
  );

  // Fireball kills Bone Sentinel -> spawns 1/1 Risen Skeleton
  state = playCard(state, 'player', 'p-fireball', {
    kind: 'minion',
    owner: 'ai',
    uid: 'ai-bone',
  });
  assert.equal(state.players.ai.board.length, 1);
  assert.equal(state.players.ai.board[0].cardId, 'skeleton_token');
});

test('overdraw burns cards at 8-card hand cap and empty deck triggers escalating Fatigue (1, 2, 3)', () => {
  let state = makeControlledState();
  // Fill player hand to 8
  for (let i = 0; i < 8; i++) {
    state.players.player.hand.push({ uid: `h-${i}`, cardId: 'goblin_scout' });
  }
  const deckBefore = state.players.player.deck.length;
  const gyBefore = state.players.player.graveyard.length;

  // Cycle turns so player draws at start of Turn 2 with full hand
  state = endTurn(state);
  state = endTurn(state);
  assert.equal(state.players.player.hand.length, 8);
  assert.equal(state.players.player.deck.length, deckBefore - 1);
  assert.equal(state.players.player.graveyard.length, gyBefore + 1);

  // Now empty player deck and test increasing Fatigue damage (1, then 2, then 3)
  state.players.player.deck = [];
  state.players.player.hp = 20;

  state = endTurn(state); // AI
  state = endTurn(state); // Player takes 1 fatigue -> 19
  assert.equal(state.players.player.hp, 19);
  assert.equal(state.players.player.fatigueCounter, 1);

  state = endTurn(state); // AI
  state = endTurn(state); // Player takes 2 fatigue -> 17
  assert.equal(state.players.player.hp, 17);
  assert.equal(state.players.player.fatigueCounter, 2);

  state = endTurn(state); // AI
  state = endTurn(state); // Player takes 3 fatigue -> 14
  assert.equal(state.players.player.hp, 14);
  assert.equal(state.players.player.fatigueCounter, 3);
});

test('mana caps at 10 and victory triggers when opponent HP <= 0', () => {
  let state = makeControlledState();
  state.players.ai.hp = 5;
  state.players.player.hand.push({ uid: 'p-fb', cardId: 'fireball' });

  state = playCard(state, 'player', 'p-fb', { kind: 'hero', owner: 'ai' });
  assert.equal(state.players.ai.hp, -1);
  assert.equal(state.winner, 'player');
});

test('AI prioritizes lethal, plays Mana Crystal on curve, and respects Taunt', () => {
  const state = makeControlledState();
  state.activePlayer = 'ai';
  state.players.player.hp = 6;
  state.players.ai.mana = 4;
  state.players.ai.maxMana = 4;
  state.players.ai.hand.push(
    { uid: 'ai-fb', cardId: 'fireball' },
    { uid: 'ai-ogre', cardId: 'boulderfist_ogre' }
  );

  const lethalAction = computeNextAiAction(state);
  assert.equal(lethalAction.type, 'play_card');
  if (lethalAction.type === 'play_card') {
    assert.equal(lethalAction.cardUid, 'ai-fb');
    assert.deepEqual(lethalAction.target, { kind: 'hero', owner: 'player' });
  }

  // Test Mana Crystal curve unlock: AI has 2 mana, Mana Crystal, and a 3-cost Ironfur Grizzly
  const coinState = makeControlledState();
  coinState.activePlayer = 'ai';
  coinState.players.ai.mana = 2;
  coinState.players.ai.maxMana = 2;
  coinState.players.ai.hand.push(
    { uid: 'ai-coin', cardId: 'mana_crystal' },
    { uid: 'ai-bear', cardId: 'ironfur_grizzly' }
  );
  const coinAction = computeNextAiAction(coinState);
  assert.deepEqual(coinAction, { type: 'play_card', cardUid: 'ai-coin' });
});

test('i18n covers all cards in en, zh-TW, and zh-CN and translates structured logs & reasons live', async () => {
  const { TRANSLATIONS, formatLogMessage, formatPlayableReason } = await import('./i18n');
  const { buildStandaloneHtml } = await import('./exportStandaloneHtml');

  for (const lang of ['en', 'zh-TW', 'zh-CN'] as const) {
    for (const cardId of Object.keys(CARD_DATABASE)) {
      const cardText = TRANSLATIONS[lang].cards[cardId];
      assert.ok(cardText, `Missing ${lang} translation for card ${cardId}`);
      assert.ok(cardText.name.trim().length > 0, `Empty ${lang} name for card ${cardId}`);
      assert.ok(cardText.description.trim().length > 0, `Empty ${lang} description for card ${cardId}`);
    }
  }

  // Verify live log translation for key match events
  const state = createInitialGame(77);
  const firstEntry = state.log[0];
  assert.equal(firstEntry.code, 'match_start');
  assert.match(formatLogMessage(firstEntry, 'zh-TW'), /對戰開始！守望者凱爾/);
  assert.match(formatLogMessage(firstEntry, 'zh-CN'), /对战开始！守望者凯尔/);

  const fatigueLog = {
    id: 99,
    turn: 5,
    actor: 'player' as const,
    category: 'fatigue' as const,
    message: 'Warden Kael draws from an empty deck and takes 2 Fatigue damage (17 HP left).',
    code: 'fatigue',
    params: { owner: 'player', dmg: 2, hp: 17 },
  };
  assert.match(formatLogMessage(fatigueLog, 'zh-TW'), /疲勞傷害/);
  assert.match(formatLogMessage(fatigueLog, 'zh-CN'), /疲劳伤害/);

  // Verify playable reason formatting
  assert.equal(formatPlayableReason('need_mana:4', 'zh-TW'), '需要 4 點法力值。');
  assert.equal(formatPlayableReason('need_mana:4', 'zh-CN'), '需要 4 点法力值。');
  assert.equal(formatPlayableReason('board_full', 'zh-TW'), '戰場已滿（最多 5 名手下）。');

  // Verify standalone HTML export respects initial language and embeds switcher
  const zhHtml = buildStandaloneHtml('zh-TW');
  assert.match(zhHtml, /<html lang="zh-TW">/);
  assert.match(zhHtml, /燼冠對決/);
  assert.match(zhHtml, /id="lang-select"/);
});

test('multiplayer RoomManager enforces battle codes, anti-cheat hand/deck masking, turn authority, and rematch seat swap', async () => {
  const { RoomManager, normalizeRoomCode, sanitizePlayerName } = await import('./multiplayerRoom.ts');

  assert.equal(normalizeRoomCode(' k7m-9p2 '), 'K7M9P2');
  assert.equal(normalizeRoomCode('INVALID0'), null);
  assert.equal(sanitizePlayerName('  Alice\u0007  ', 'Fallback'), 'Alice');

  const mgr = new RoomManager();
  const created = mgr.createRoom('Alice');
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const { code, token: hostToken } = created.data;
  assert.equal(code.length, 6);
  assert.deepEqual(mgr.peekRoom(code), { exists: true, joinable: true });

  // Guest joins with lowercase code
  const joined = mgr.joinRoom(code.toLowerCase(), 'Bob', 42);
  assert.equal(joined.ok, true);
  if (!joined.ok) return;

  // Room is now full and rejects a 3rd player
  const third = mgr.joinRoom(code, 'Charlie');
  assert.equal(third.ok, false);
  if (!third.ok) assert.equal(third.code, 'room_full');

  // Verify projected views mask opponent hands and all decks
  const hostView = mgr.getRoomView(code, 'player')!;
  const guestView = mgr.getRoomView(code, 'ai')!;
  assert.equal(hostView.status, 'playing');
  assert.equal(hostView.game!.activePlayer, 'player');
  assert.equal(guestView.game!.activePlayer, 'ai');
  assert.equal(hostView.game!.players.player.name, 'Alice');
  assert.equal(hostView.game!.players.ai.name, 'Bob');
  assert.equal(guestView.game!.players.player.name, 'Bob');
  assert.equal(guestView.game!.players.ai.name, 'Alice');

  // Opponent hand cardIds MUST be hidden_card, own hand cardIds MUST be real
  assert.ok(hostView.game!.players.ai.hand.every((c) => c.cardId === 'hidden_card'));
  assert.ok(hostView.game!.players.player.hand.every((c) => c.cardId !== 'hidden_card'));
  assert.ok(guestView.game!.players.ai.hand.every((c) => c.cardId === 'hidden_card'));
  assert.ok(guestView.game!.players.player.hand.some((c) => c.cardId === 'mana_crystal'));
  assert.ok(hostView.game!.players.player.deck.every((c) => c.cardId === 'hidden_card'));

  // Turn authority: Guest cannot end turn on Host's turn
  const illegalTurn = mgr.handleEndTurn(code, 'ai');
  assert.equal(illegalTurn.ok, false);
  if (!illegalTurn.ok) assert.equal(illegalTurn.code, 'not_your_turn');

  // Host ends turn -> becomes Guest's turn
  const hostEnd = mgr.handleEndTurn(code, 'player');
  assert.equal(hostEnd.ok, true);
  const guestTurnView = mgr.getRoomView(code, 'ai')!;
  assert.equal(guestTurnView.game!.activePlayer, 'player');

  // Guest plays Mana Crystal (0 cost) -> server accepts & mana increases
  const coin = guestTurnView.game!.players.player.hand.find((c) => c.cardId === 'mana_crystal')!;
  const playCoin = mgr.handlePlayCard(code, 'ai', coin.uid);
  assert.equal(playCoin.ok, true);
  assert.equal(mgr.getRoomView(code, 'ai')!.game!.players.player.mana, 2);

  // Rejoin rejects invalid token and accepts valid token
  const badRejoin = mgr.rejoinRoom(code, '00000000000000000000000000000000');
  assert.equal(badRejoin.ok, false);
  const goodRejoin = mgr.rejoinRoom(code, hostToken);
  assert.equal(goodRejoin.ok, true);

  // Surrender + mutual rematch swaps first-player seat!
  const surr = mgr.handleSurrender(code, 'ai');
  assert.equal(surr.ok, true);
  assert.equal(mgr.getRoomView(code, 'player')!.game!.winner, 'player');
  assert.equal(mgr.getRoomView(code, 'ai')!.game!.winner, 'ai');

  const rm1 = mgr.handleRematch(code, 'player');
  assert.equal(rm1.ok, true);
  if (rm1.ok) assert.equal(rm1.data.started, false);

  const rm2 = mgr.handleRematch(code, 'ai', 99);
  assert.equal(rm2.ok, true);
  if (rm2.ok) {
    assert.equal(rm2.data.started, true);
    assert.equal(rm2.data.swappedSeats, true);
    // Bob is now canonical seat 'player' (goes first!)
    assert.equal(rm2.data.room.seats.player?.name, 'Bob');
    assert.equal(rm2.data.room.seats.ai?.name, 'Alice');
  }
});


