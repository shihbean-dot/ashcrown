import { getCardDef, STARTER_DECK_RECIPE } from './cards.ts';
import type {
  BoardMinion,
  CardInstance,
  CombatFxEvent,
  EffectSpec,
  GameState,
  LogCategory,
  PlayerId,
  PlayerState,
  TargetRef,
} from './types.ts';
import { GAME_CONSTANTS } from './types.ts';

export function getOpponentId(playerId: PlayerId): PlayerId {
  return playerId === 'player' ? 'ai' : 'player';
}

function createPrng(seed?: number): () => number {
  if (seed === undefined) {
    return () => Math.random();
  }
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function cloneState(state: GameState): GameState {
  return {
    turn: state.turn,
    activePlayer: state.activePlayer,
    winner: state.winner,
    nextUid: state.nextUid,
    nextLogId: state.nextLogId,
    nextFxId: state.nextFxId,
    recentFx: [],
    stats: { ...state.stats },
    log: [...state.log],
    players: {
      player: clonePlayer(state.players.player),
      ai: clonePlayer(state.players.ai),
    },
  };
}

function clonePlayer(p: PlayerState): PlayerState {
  return {
    ...p,
    deck: p.deck.map((c) => ({ ...c })),
    hand: p.hand.map((c) => ({ ...c })),
    board: p.board.map((m) => ({ ...m, keywords: [...m.keywords] })),
    graveyard: p.graveyard.map((c) => ({ ...c })),
  };
}

function allocUid(state: GameState, prefix: string): string {
  const id = `${prefix}-${state.nextUid}`;
  state.nextUid += 1;
  return id;
}

function pushLog(
  state: GameState,
  actor: PlayerId | 'system',
  category: LogCategory,
  message: string,
  code?: string,
  params?: Record<string, string | number>
): void {
  state.log.push({
    id: state.nextLogId,
    turn: state.turn,
    actor,
    category,
    message,
    code,
    params,
  });
  state.nextLogId += 1;
}

function pushFx(state: GameState, fx: Omit<CombatFxEvent, 'id'>): void {
  state.recentFx.push({
    id: state.nextFxId,
    ...fx,
  });
  state.nextFxId += 1;
}

function buildShuffledDeck(
  state: GameState,
  owner: PlayerId,
  rand: () => number
): CardInstance[] {
  const cards: CardInstance[] = [];
  for (const entry of STARTER_DECK_RECIPE) {
    for (let i = 0; i < entry.count; i++) {
      cards.push({
        uid: allocUid(state, `${owner}-c`),
        cardId: entry.cardId,
      });
    }
  }
  return shuffle(cards, rand);
}

function createBoardMinion(
  state: GameState,
  owner: PlayerId,
  cardId: string,
  uid?: string
): BoardMinion {
  const def = getCardDef(cardId);
  const hasCharge = def.keywords.includes('Charge');
  return {
    uid: uid ?? allocUid(state, `${owner}-m`),
    cardId: def.id,
    owner,
    name: def.name,
    cost: def.cost,
    attack: def.attack ?? 0,
    health: def.health ?? 1,
    maxHealth: def.health ?? 1,
    keywords: [...def.keywords],
    summoningSickness: !hasCharge,
    hasAttacked: false,
    justSummoned: true,
  };
}

function checkWinnerInPlace(state: GameState): void {
  if (state.winner !== null) return;
  const playerDead = state.players.player.hp <= 0;
  const aiDead = state.players.ai.hp <= 0;

  if (playerDead && aiDead) {
    state.winner = 'draw';
    pushLog(state, 'system', 'system', 'Both Heroes fall simultaneously! Match ends in a draw.', 'win_draw');
  } else if (aiDead) {
    state.winner = 'player';
    pushLog(state, 'system', 'system', `${state.players.ai.name} has been defeated! Victory!`, 'win_player');
  } else if (playerDead) {
    state.winner = 'ai';
    pushLog(state, 'system', 'system', `${state.players.player.name} has fallen! Defeat.`, 'win_ai');
  }
}

function drawCardInPlace(state: GameState, playerId: PlayerId, silent = false): void {
  const player = state.players[playerId];
  if (player.deck.length === 0) {
    player.fatigueCounter += 1;
    const dmg = player.fatigueCounter;
    player.hp -= dmg;
    if (playerId === 'ai') {
      state.stats.playerDamageDealt += dmg;
    } else {
      state.stats.aiDamageDealt += dmg;
    }
    pushFx(state, {
      kind: 'fatigue',
      targetKey: `hero-${playerId}`,
      value: -dmg,
      label: `FATIGUE -${dmg}`,
      heavy: dmg >= 3,
    });
    pushLog(
      state,
      playerId,
      'fatigue',
      `${player.name} is out of cards and takes ${dmg} Fatigue damage (${Math.max(0, player.hp)} HP).`,
      'fatigue',
      { owner: playerId, dmg, hp: Math.max(0, player.hp) }
    );
    checkWinnerInPlace(state);
    return;
  }

  const card = player.deck.shift()!;
  const def = getCardDef(card.cardId);

  if (player.hand.length >= GAME_CONSTANTS.MAX_HAND_SIZE) {
    player.graveyard.push(card);
    pushFx(state, {
      kind: 'burn',
      targetKey: `hero-${playerId}`,
      label: `BURNED ${def.name}`,
      cardId: def.id,
    });
    pushLog(
      state,
      playerId,
      'effect',
      `${player.name}'s hand is full (8/8) — ${def.name} was burned!`,
      'burn_card',
      { owner: playerId, cardId: def.id }
    );
    return;
  }

  player.hand.push(card);
  if (!silent) {
    const label = playerId === 'player' ? def.name : 'a card';
    pushLog(state, playerId, 'turn', `${player.name} drew ${label}.`, 'draw_card', {
      owner: playerId,
      cardId: def.id,
    });
  }
}

function dealDamageToTargetInPlace(
  state: GameState,
  sourceOwner: PlayerId,
  target: TargetRef,
  amount: number,
  sourceName: string,
  sourceCardId: string,
  attackerUid?: string
): void {
  if (amount <= 0) return;

  if (target.kind === 'hero') {
    const hero = state.players[target.owner];
    hero.hp -= amount;
    if (sourceOwner === 'player' && target.owner === 'ai') {
      state.stats.playerDamageDealt += amount;
    } else if (sourceOwner === 'ai' && target.owner === 'player') {
      state.stats.aiDamageDealt += amount;
    }
    pushFx(state, {
      kind: 'damage',
      targetKey: `hero-${target.owner}`,
      value: -amount,
      attackerUid,
      heavy: amount >= 4,
    });
    pushLog(
      state,
      sourceOwner,
      'combat',
      `${sourceName} dealt ${amount} damage to ${hero.name} (${Math.max(0, hero.hp)} HP).`,
      'damage_hero',
      { sourceCardId, amount, targetOwner: target.owner, hp: Math.max(0, hero.hp) }
    );
    return;
  }

  const targetPlayer = state.players[target.owner];
  const minion = targetPlayer.board.find((m) => m.uid === target.uid);
  if (!minion) return;

  minion.health -= amount;
  pushFx(state, {
    kind: 'damage',
    targetKey: minion.uid,
    value: -amount,
    attackerUid,
    heavy: amount >= 4,
  });
  pushLog(
    state,
    sourceOwner,
    'combat',
    `${sourceName} dealt ${amount} damage to ${minion.name} (${Math.max(0, minion.health)}/${minion.maxHealth}).`,
    'damage_minion',
    {
      sourceCardId,
      targetCardId: minion.cardId,
      amount,
      hp: Math.max(0, minion.health),
      maxHp: minion.maxHealth,
    }
  );
}

function executeEffectInPlace(
  state: GameState,
  owner: PlayerId,
  sourceName: string,
  sourceCardId: string,
  effect: EffectSpec,
  target?: TargetRef
): void {
  const player = state.players[owner];
  switch (effect.kind) {
    case 'damage_target': {
      if (!target) return;
      dealDamageToTargetInPlace(state, owner, target, effect.amount, sourceName, sourceCardId);
      break;
    }
    case 'heal_own_hero': {
      const before = player.hp;
      player.hp = Math.min(player.maxHp, player.hp + effect.amount);
      const healed = player.hp - before;
      pushFx(state, {
        kind: 'heal',
        targetKey: `hero-${owner}`,
        value: healed,
        label: healed > 0 ? `+${healed}` : 'FULL HP',
      });
      pushLog(
        state,
        owner,
        'effect',
        `${sourceName} restored ${healed} HP to ${player.name} (${player.hp}/${player.maxHp} HP).`,
        'heal_hero',
        { sourceCardId, owner, healed, hp: player.hp, maxHp: player.maxHp }
      );
      break;
    }
    case 'damage_own_hero': {
      player.hp -= effect.amount;
      pushFx(state, {
        kind: 'damage',
        targetKey: `hero-${owner}`,
        value: -effect.amount,
      });
      pushLog(
        state,
        owner,
        'effect',
        `${sourceName} dealt ${effect.amount} self-damage to ${player.name} (${Math.max(0, player.hp)} HP).`,
        'self_damage',
        { sourceCardId, owner, amount: effect.amount, hp: Math.max(0, player.hp) }
      );
      break;
    }
    case 'draw_cards': {
      for (let i = 0; i < effect.amount; i++) {
        drawCardInPlace(state, owner);
      }
      break;
    }
    case 'summon_tokens': {
      const tokenDef = getCardDef(effect.tokenId);
      let summoned = 0;
      for (let i = 0; i < effect.count; i++) {
        if (player.board.length >= GAME_CONSTANTS.MAX_BOARD_SIZE) break;
        const tokenMinion = createBoardMinion(state, owner, effect.tokenId);
        player.board.push(tokenMinion);
        summoned += 1;
        pushFx(state, {
          kind: 'summon',
          targetKey: tokenMinion.uid,
          label: tokenDef.name,
          cardId: tokenDef.id,
        });
      }
      if (summoned > 0) {
        pushLog(
          state,
          owner,
          'effect',
          `${sourceName} summoned ${summoned}x ${tokenDef.name} (${tokenDef.attack}/${tokenDef.health}).`,
          'summon_tokens',
          {
            sourceCardId,
            count: summoned,
            tokenId: tokenDef.id,
            attack: tokenDef.attack ?? 1,
            health: tokenDef.health ?? 1,
          }
        );
      } else {
        pushLog(
          state,
          owner,
          'effect',
          `${sourceName} could not summon ${tokenDef.name} — board is full (5/5).`,
          'summon_tokens_full',
          { sourceCardId, tokenId: tokenDef.id }
        );
      }
      break;
    }
    case 'gain_temp_mana': {
      player.mana = Math.min(GAME_CONSTANTS.MAX_MANA, player.mana + effect.amount);
      pushFx(state, {
        kind: 'spell',
        targetKey: `hero-${owner}`,
        value: effect.amount,
        label: `+${effect.amount} MANA`,
      });
      pushLog(
        state,
        owner,
        'effect',
        `${player.name} shattered Mana Crystal for +${effect.amount} temporary Mana (${player.mana}/${player.maxMana}).`,
        'gain_mana',
        { owner, amount: effect.amount, mana: player.mana, maxMana: player.maxMana }
      );
      break;
    }
  }
}

function resolveDeathsInPlace(state: GameState): void {
  // Process deathrattles in waves so cascading deaths/tokens resolve cleanly
  let foundDead = true;
  let safety = 0;
  while (foundDead && safety < 20) {
    foundDead = false;
    safety += 1;

    const deadQueue: BoardMinion[] = [];
    for (const pid of ['player', 'ai'] as PlayerId[]) {
      const board = state.players[pid].board;
      const survivors: BoardMinion[] = [];
      for (const minion of board) {
        if (minion.health <= 0) {
          deadQueue.push(minion);
          foundDead = true;
        } else {
          survivors.push(minion);
        }
      }
      state.players[pid].board = survivors;
    }

    for (const dead of deadQueue) {
      const ownerState = state.players[dead.owner];
      ownerState.graveyard.push({ uid: dead.uid, cardId: dead.cardId });
      if (dead.owner === 'ai') {
        state.stats.playerMinionsSlain += 1;
      } else {
        state.stats.aiMinionsSlain += 1;
      }
      pushLog(state, dead.owner, 'combat', `${dead.name} was destroyed.`, 'minion_died', {
        cardId: dead.cardId,
      });

      const def = getCardDef(dead.cardId);
      if (def.deathrattle) {
        pushLog(state, dead.owner, 'effect', `${dead.name}'s Deathrattle triggered!`, 'deathrattle', {
          cardId: dead.cardId,
        });
        executeEffectInPlace(state, dead.owner, dead.name, dead.cardId, def.deathrattle);
      }
    }
  }
}

function beginTurnInPlace(state: GameState, playerId: PlayerId): void {
  const player = state.players[playerId];
  player.maxMana = Math.min(GAME_CONSTANTS.MAX_MANA, player.maxMana + 1);
  player.mana = player.maxMana;

  for (const minion of player.board) {
    minion.summoningSickness = false;
    minion.hasAttacked = false;
    minion.justSummoned = false;
  }

  pushLog(
    state,
    playerId,
    'turn',
    `— Turn ${state.turn}: ${player.name}'s turn (${player.mana}/${player.maxMana} Mana) —`,
    'turn_start',
    { owner: playerId, mana: player.mana, maxMana: player.maxMana }
  );

  // Trigger Start of Turn effects
  const snapshotBoard = [...player.board];
  for (const minion of snapshotBoard) {
    const def = getCardDef(minion.cardId);
    if (def.startOfTurn) {
      executeEffectInPlace(state, playerId, minion.name, minion.cardId, def.startOfTurn);
    }
  }

  // Draw 1 card
  drawCardInPlace(state, playerId);
  resolveDeathsInPlace(state);
  checkWinnerInPlace(state);
}

export function createInitialGame(seed?: number): GameState {
  const rand = createPrng(seed);
  const state: GameState = {
    turn: 1,
    activePlayer: 'player',
    winner: null,
    nextUid: 1,
    nextLogId: 1,
    nextFxId: 1,
    recentFx: [],
    stats: {
      turnsPlayed: 1,
      playerCardsPlayed: 0,
      aiCardsPlayed: 0,
      playerDamageDealt: 0,
      aiDamageDealt: 0,
      playerMinionsSlain: 0,
      aiMinionsSlain: 0,
    },
    log: [],
    players: {
      player: {
        id: 'player',
        name: 'Warden Kael',
        title: 'You',
        hp: GAME_CONSTANTS.STARTING_HP,
        maxHp: GAME_CONSTANTS.MAX_HP,
        mana: 0,
        maxMana: 0,
        fatigueCounter: 0,
        deck: [],
        hand: [],
        board: [],
        graveyard: [],
      },
      ai: {
        id: 'ai',
        name: 'Archon Malakor',
        title: 'AI Opponent',
        hp: GAME_CONSTANTS.STARTING_HP,
        maxHp: GAME_CONSTANTS.MAX_HP,
        mana: 0,
        maxMana: 0,
        fatigueCounter: 0,
        deck: [],
        hand: [],
        board: [],
        graveyard: [],
      },
    },
  };

  state.players.player.deck = buildShuffledDeck(state, 'player', rand);
  state.players.ai.deck = buildShuffledDeck(state, 'ai', rand);

  // Opening hands: Player gets 3 cards, AI gets 4 cards + Mana Crystal
  for (let i = 0; i < GAME_CONSTANTS.PLAYER_START_HAND; i++) {
    drawCardInPlace(state, 'player', true);
  }
  for (let i = 0; i < GAME_CONSTANTS.AI_START_HAND; i++) {
    drawCardInPlace(state, 'ai', true);
  }
  state.players.ai.hand.push({
    uid: allocUid(state, 'ai-coin'),
    cardId: 'mana_crystal',
  });

  pushLog(
    state,
    'system',
    'system',
    'Match begun! Warden Kael goes first (3 cards). Archon Malakor goes second (4 cards + Mana Crystal).',
    'match_start'
  );

  // Start Turn 1 for Player
  beginTurnInPlace(state, 'player');
  return state;
}

export function canPlayCard(
  state: GameState,
  playerId: PlayerId,
  cardUid: string
): { playable: boolean; reason?: string; reasonCode?: string } {
  if (state.winner !== null) {
    return { playable: false, reason: 'Match is over.', reasonCode: 'match_over' };
  }
  if (state.activePlayer !== playerId) {
    return { playable: false, reason: 'Not your turn.', reasonCode: 'not_your_turn' };
  }
  const player = state.players[playerId];
  const card = player.hand.find((c) => c.uid === cardUid);
  if (!card) {
    return { playable: false, reason: 'Card not in hand.', reasonCode: 'not_in_hand' };
  }
  const def = getCardDef(card.cardId);
  if (def.cost > player.mana) {
    return { playable: false, reason: `Requires ${def.cost} Mana.`, reasonCode: `need_mana:${def.cost}` };
  }
  if (def.type === 'Minion' && player.board.length >= GAME_CONSTANTS.MAX_BOARD_SIZE) {
    return { playable: false, reason: 'Board is full (max 5 minions).', reasonCode: 'board_full' };
  }
  return { playable: true };
}

export function getValidCardTargets(
  state: GameState,
  playerId: PlayerId,
  cardId: string
): TargetRef[] {
  const def = getCardDef(cardId);
  if (def.targetRequirement === 'none') return [];

  const opponentId = getOpponentId(playerId);
  const targets: TargetRef[] = [];

  if (def.targetRequirement === 'enemy') {
    targets.push({ kind: 'hero', owner: opponentId });
    for (const m of state.players[opponentId].board) {
      targets.push({ kind: 'minion', owner: opponentId, uid: m.uid });
    }
    return targets;
  }

  // 'any' target
  targets.push({ kind: 'hero', owner: opponentId });
  for (const m of state.players[opponentId].board) {
    targets.push({ kind: 'minion', owner: opponentId, uid: m.uid });
  }
  targets.push({ kind: 'hero', owner: playerId });
  for (const m of state.players[playerId].board) {
    targets.push({ kind: 'minion', owner: playerId, uid: m.uid });
  }
  return targets;
}

export function isMinionReadyToAttack(state: GameState, minion: BoardMinion): boolean {
  if (state.winner !== null) return false;
  if (state.activePlayer !== minion.owner) return false;
  if (minion.summoningSickness || minion.hasAttacked) return false;
  if (minion.attack <= 0) return false;
  return true;
}

export function getValidAttackTargets(state: GameState, attackerOwner: PlayerId): TargetRef[] {
  const opponentId = getOpponentId(attackerOwner);
  const enemyBoard = state.players[opponentId].board;
  const taunts = enemyBoard.filter((m) => m.keywords.includes('Taunt'));

  if (taunts.length > 0) {
    return taunts.map((m) => ({ kind: 'minion', owner: opponentId, uid: m.uid }));
  }

  const targets: TargetRef[] = [{ kind: 'hero', owner: opponentId }];
  for (const m of enemyBoard) {
    targets.push({ kind: 'minion', owner: opponentId, uid: m.uid });
  }
  return targets;
}

export function targetsMatch(a: TargetRef, b: TargetRef): boolean {
  if (a.kind !== b.kind || a.owner !== b.owner) return false;
  if (a.kind === 'minion' && b.kind === 'minion') {
    return a.uid === b.uid;
  }
  return true;
}

export function playCard(
  state: GameState,
  playerId: PlayerId,
  cardUid: string,
  target?: TargetRef
): GameState {
  const check = canPlayCard(state, playerId, cardUid);
  if (!check.playable) {
    return state;
  }

  const playerOrig = state.players[playerId];
  const cardOrig = playerOrig.hand.find((c) => c.uid === cardUid)!;
  const def = getCardDef(cardOrig.cardId);

  if (def.targetRequirement !== 'none') {
    const validTargets = getValidCardTargets(state, playerId, def.id);
    if (!target || !validTargets.some((t) => targetsMatch(t, target))) {
      return state;
    }
  }

  const next = cloneState(state);
  const player = next.players[playerId];
  const idx = player.hand.findIndex((c) => c.uid === cardUid);
  const [playedCard] = player.hand.splice(idx, 1);

  player.mana -= def.cost;
  if (playerId === 'player') {
    next.stats.playerCardsPlayed += 1;
  } else {
    next.stats.aiCardsPlayed += 1;
  }

  if (def.type === 'Spell') {
    player.graveyard.push(playedCard);
    pushLog(next, playerId, 'play', `${player.name} cast ${def.name} (${def.cost} Mana).`, 'cast_spell', {
      owner: playerId,
      cardId: def.id,
      cost: def.cost,
    });
    if (def.spellEffect) {
      executeEffectInPlace(next, playerId, def.name, def.id, def.spellEffect, target);
    }
  } else {
    const minion = createBoardMinion(next, playerId, def.id, playedCard.uid);
    player.board.push(minion);
    pushFx(next, {
      kind: 'summon',
      targetKey: minion.uid,
      label: def.name,
      cardId: def.id,
    });
    pushLog(
      next,
      playerId,
      'play',
      `${player.name} summoned ${def.name} (${def.attack}/${def.health}, ${def.cost} Mana).`,
      'summon_minion',
      {
        owner: playerId,
        cardId: def.id,
        attack: def.attack ?? 0,
        health: def.health ?? 1,
        cost: def.cost,
      }
    );
    if (def.battlecry) {
      executeEffectInPlace(next, playerId, def.name, def.id, def.battlecry, target);
    }
  }

  resolveDeathsInPlace(next);
  checkWinnerInPlace(next);
  return next;
}

export function attackTarget(
  state: GameState,
  playerId: PlayerId,
  attackerUid: string,
  target: TargetRef
): GameState {
  if (state.winner !== null || state.activePlayer !== playerId) return state;

  const attackerOrig = state.players[playerId].board.find((m) => m.uid === attackerUid);
  if (!attackerOrig || !isMinionReadyToAttack(state, attackerOrig)) {
    return state;
  }

  const validTargets = getValidAttackTargets(state, playerId);
  if (!validTargets.some((t) => targetsMatch(t, target))) {
    return state;
  }

  const next = cloneState(state);
  const attacker = next.players[playerId].board.find((m) => m.uid === attackerUid)!;
  attacker.hasAttacked = true;

  if (target.kind === 'hero') {
    dealDamageToTargetInPlace(
      next,
      playerId,
      target,
      attacker.attack,
      attacker.name,
      attacker.cardId,
      attacker.uid
    );
  } else {
    const opponent = next.players[target.owner];
    const defender = opponent.board.find((m) => m.uid === target.uid);
    if (!defender) return state;

    const atkDmg = attacker.attack;
    const defDmg = defender.attack;

    pushLog(
      next,
      playerId,
      'combat',
      `${attacker.name} (${attacker.attack}/${attacker.health}) attacked ${defender.name} (${defender.attack}/${defender.health}).`,
      'minion_attack',
      {
        attackerCardId: attacker.cardId,
        aAtk: attacker.attack,
        aHp: attacker.health,
        defenderCardId: defender.cardId,
        dAtk: defender.attack,
        dHp: defender.health,
      }
    );

    defender.health -= atkDmg;
    pushFx(next, {
      kind: 'damage',
      targetKey: defender.uid,
      value: -atkDmg,
      attackerUid: attacker.uid,
      heavy: atkDmg >= 4,
    });

    if (defDmg > 0) {
      attacker.health -= defDmg;
      pushFx(next, {
        kind: 'damage',
        targetKey: attacker.uid,
        value: -defDmg,
        heavy: defDmg >= 4,
      });
    }
  }

  resolveDeathsInPlace(next);
  checkWinnerInPlace(next);
  return next;
}

export function endTurn(state: GameState): GameState {
  if (state.winner !== null) return state;

  const next = cloneState(state);
  const endingPlayerId = next.activePlayer;
  const endingPlayer = next.players[endingPlayerId];

  // Trigger End of Turn effects on active player's minions
  const snapshotBoard = [...endingPlayer.board];
  for (const minion of snapshotBoard) {
    const def = getCardDef(minion.cardId);
    if (def.endOfTurn) {
      executeEffectInPlace(next, endingPlayerId, minion.name, minion.cardId, def.endOfTurn);
    }
  }

  resolveDeathsInPlace(next);
  checkWinnerInPlace(next);
  if (next.winner !== null) {
    return next;
  }

  const nextPlayerId = getOpponentId(endingPlayerId);
  next.activePlayer = nextPlayerId;
  if (nextPlayerId === 'player') {
    next.turn += 1;
  }
  next.stats.turnsPlayed += 1;

  beginTurnInPlace(next, nextPlayerId);
  return next;
}

export function hasAnyPlayableAction(state: GameState, playerId: PlayerId): boolean {
  if (state.winner !== null || state.activePlayer !== playerId) return false;
  const player = state.players[playerId];
  for (const c of player.hand) {
    if (canPlayCard(state, playerId, c.uid).playable) {
      return true;
    }
  }
  for (const m of player.board) {
    if (isMinionReadyToAttack(state, m)) {
      return true;
    }
  }
  return false;
}

export function forfeitMatch(
  state: GameState,
  forfeitingPlayer: PlayerId,
  reason: 'surrender' | 'disconnect' = 'surrender'
): GameState {
  if (state.winner !== null) return state;
  const next = cloneState(state);
  const winnerId = getOpponentId(forfeitingPlayer);
  next.winner = winnerId;
  next.players[forfeitingPlayer].hp = 0;
  pushLog(
    next,
    'system',
    'system',
    `${next.players[forfeitingPlayer].name} ${reason === 'disconnect' ? 'disconnected' : 'surrendered'}. ${next.players[winnerId].name} wins!`,
    reason === 'disconnect' ? 'forfeit_disconnect' : 'forfeit_surrender',
    { loser: forfeitingPlayer, winner: winnerId }
  );
  return next;
}

