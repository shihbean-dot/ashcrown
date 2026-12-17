import { getCardDef } from './cards';
import {
  canPlayCard,
  getValidAttackTargets,
  isMinionReadyToAttack,
} from './engine';
import { AiAction, BoardMinion, GAME_CONSTANTS, GameState, TargetRef } from './types';

function minionThreatScore(m: BoardMinion): number {
  let score = m.attack * 2.2 + m.health * 1.1;
  if (m.keywords.includes('Taunt')) score += 2.5;
  if (m.keywords.includes('Deathrattle')) score -= 0.5;
  const def = getCardDef(m.cardId);
  if (def.endOfTurn) score += 2.5;
  return score;
}

/**
 * Pure step-by-step tactical AI planner.
 * Returns the single best next action for the AI opponent so the UI can animate
 * each step cleanly with a ~600ms visual cadence.
 */
export function computeNextAiAction(state: GameState): AiAction {
  if (state.winner !== null || state.activePlayer !== 'ai') {
    return { type: 'end_turn' };
  }

  const ai = state.players.ai;
  const player = state.players.player;

  const readyAttackers = ai.board.filter((m) => isMinionReadyToAttack(state, m));
  const playerTaunts = player.board.filter((m) => m.keywords.includes('Taunt'));

  // 1. Check direct lethal with damage spells + ready attackers (if no Taunts block face)
  const boardFaceDamage =
    playerTaunts.length === 0
      ? readyAttackers.reduce((sum, m) => sum + m.attack, 0)
      : 0;

  let affordableBurnDamage = 0;
  let manaBudget = ai.mana;
  const burnCards: Array<{ uid: string; cost: number; dmg: number }> = [];

  for (const c of ai.hand) {
    const def = getCardDef(c.cardId);
    if (
      def.type === 'Spell' &&
      def.spellEffect?.kind === 'damage_target' &&
      canPlayCard(state, 'ai', c.uid).playable
    ) {
      burnCards.push({ uid: c.uid, cost: def.cost, dmg: def.spellEffect.amount });
    } else if (
      def.type === 'Minion' &&
      def.battlecry?.kind === 'damage_target' &&
      canPlayCard(state, 'ai', c.uid).playable
    ) {
      burnCards.push({ uid: c.uid, cost: def.cost, dmg: def.battlecry.amount });
    }
  }
  burnCards.sort((a, b) => b.dmg / Math.max(1, b.cost) - a.dmg / Math.max(1, a.cost));
  for (const bc of burnCards) {
    if (bc.cost <= manaBudget) {
      affordableBurnDamage += bc.dmg;
      manaBudget -= bc.cost;
    }
  }

  if (boardFaceDamage + affordableBurnDamage >= player.hp) {
    // Execute lethal! Prefer ready attackers first, then burn spells to face.
    if (playerTaunts.length === 0 && readyAttackers.length > 0) {
      return {
        type: 'attack',
        attackerUid: readyAttackers[0].uid,
        target: { kind: 'hero', owner: 'player' },
      };
    }
    if (burnCards.length > 0) {
      return {
        type: 'play_card',
        cardUid: burnCards[0].uid,
        target: { kind: 'hero', owner: 'player' },
      };
    }
  }

  // 2. Smart Mana Crystal usage: play 0-cost Mana Crystal if +1 Mana unlocks a higher-cost playable card
  const coinCard = ai.hand.find((c) => c.cardId === 'mana_crystal');
  if (coinCard && ai.mana < GAME_CONSTANTS.MAX_MANA) {
    const targetMana = ai.mana + 1;
    const unlockedCard = ai.hand.find((c) => {
      if (c.uid === coinCard.uid) return false;
      const def = getCardDef(c.cardId);
      if (def.cost !== targetMana) return false;
      if (def.type === 'Minion' && ai.board.length >= GAME_CONSTANTS.MAX_BOARD_SIZE) {
        return false;
      }
      return true;
    });
    if (unlockedCard) {
      return { type: 'play_card', cardUid: coinCard.uid };
    }
  }

  // 3. Evaluate playing cards on curve (minions + tactical removal spells)
  let bestPlay: { cardUid: string; target?: TargetRef; score: number } | null = null;

  for (const card of ai.hand) {
    if (card.cardId === 'mana_crystal') continue;
    if (!canPlayCard(state, 'ai', card.uid).playable) continue;

    const def = getCardDef(card.cardId);

    // Targeted Damage Spell (Arcane Bolt, Fireball)
    if (def.type === 'Spell' && def.spellEffect?.kind === 'damage_target') {
      const dmg = def.spellEffect.amount;
      let bestTarget: TargetRef | undefined;
      let bestTargetScore = -1;

      for (const enemy of player.board) {
        if (enemy.health <= dmg) {
          // Clean kill! Penalize huge overkill (e.g. Fireball on 1-HP token)
          const overkill = dmg - enemy.health;
          const killScore =
            minionThreatScore(enemy) +
            (enemy.keywords.includes('Taunt') ? 3.5 : 0) -
            overkill * 0.9;
          if (killScore > bestTargetScore) {
            bestTargetScore = killScore;
            bestTarget = { kind: 'minion', owner: 'player', uid: enemy.uid };
          }
        } else if (enemy.keywords.includes('Taunt') && dmg >= 2) {
          const chipScore = 3.0 + enemy.attack * 0.6;
          if (chipScore > bestTargetScore) {
            bestTargetScore = chipScore;
            bestTarget = { kind: 'minion', owner: 'player', uid: enemy.uid };
          }
        }
      }

      // Face damage if player HP is low or no good minion target & spare curve mana
      const faceScore = player.hp <= dmg + 4 ? 7.5 : player.board.length === 0 ? 3.2 : 1.5;
      if (faceScore > bestTargetScore) {
        bestTargetScore = faceScore;
        bestTarget = { kind: 'hero', owner: 'player' };
      }

      if (bestTarget && bestTargetScore >= 3.0) {
        if (!bestPlay || bestTargetScore > bestPlay.score) {
          bestPlay = { cardUid: card.uid, target: bestTarget, score: bestTargetScore };
        }
      }
      continue;
    }

    // Minion evaluation (prioritize spending mana on curve)
    if (def.type === 'Minion') {
      let score = def.cost * 2.1 + (def.attack ?? 0) * 0.9 + (def.health ?? 0) * 0.7;
      let chosenTarget: TargetRef | undefined;

      if (def.keywords.includes('Taunt')) {
        score += player.board.length > 0 ? 2.4 : 1.0;
      }
      if (def.keywords.includes('Charge')) {
        score += 1.4;
      }
      if (def.battlecry?.kind === 'heal_own_hero') {
        score += ai.hp <= 15 ? 3.5 : ai.hp < ai.maxHp ? 1.2 : -0.8;
      }
      if (def.battlecry?.kind === 'damage_own_hero') {
        if (ai.hp <= 4) {
          score -= 10; // Don't kill self with Flame Imp!
        } else {
          score += 1.2;
        }
      }
      if (def.battlecry?.kind === 'summon_tokens') {
        const freeSlots = GAME_CONSTANTS.MAX_BOARD_SIZE - ai.board.length - 1;
        score += Math.min(freeSlots, def.battlecry.count) * 1.8;
      }
      if (def.battlecry?.kind === 'draw_cards') {
        score += ai.hand.length <= 6 && ai.deck.length > 0 ? 2.2 : -1.0;
      }
      if (def.battlecry?.kind === 'damage_target') {
        const dmg = def.battlecry.amount;
        let bestEnemy: TargetRef = { kind: 'hero', owner: 'player' };
        let bestPing = 2.0;
        for (const enemy of player.board) {
          const pingScore =
            enemy.health <= dmg
              ? minionThreatScore(enemy) + 3.0
              : enemy.keywords.includes('Taunt')
                ? 2.8
                : 1.5;
          if (pingScore > bestPing) {
            bestPing = pingScore;
            bestEnemy = { kind: 'minion', owner: 'player', uid: enemy.uid };
          }
        }
        chosenTarget = bestEnemy;
        score += bestPing * 0.7;
      }

      if (score > 0 && (!bestPlay || score > bestPlay.score)) {
        bestPlay = { cardUid: card.uid, target: chosenTarget, score };
      }
    }
  }

  // Prefer playing high-value cards before attacking (especially Charge/Battlecry/Removal)
  if (bestPlay) {
    return {
      type: 'play_card',
      cardUid: bestPlay.cardUid,
      target: bestPlay.target,
    };
  }

  // 4. Combat Phase: attack with ready minions (respecting Taunt, favorable trades, then face)
  if (readyAttackers.length > 0) {
    const validTargets = getValidAttackTargets(state, 'ai');
    let bestAttack: { attackerUid: string; target: TargetRef; score: number } | null = null;

    for (const attacker of readyAttackers) {
      for (const target of validTargets) {
        if (target.kind === 'hero') {
          const score = 4.5 + attacker.attack * 1.1;
          if (!bestAttack || score > bestAttack.score) {
            bestAttack = { attackerUid: attacker.uid, target, score };
          }
        } else {
          const defender = player.board.find((m) => m.uid === target.uid);
          if (!defender) continue;

          const killsDefender = attacker.attack >= defender.health;
          const attackerSurvives = defender.attack < attacker.health;

          let score = 0;
          if (killsDefender && attackerSurvives) {
            // Free favorable trade!
            score = 10.0 + minionThreatScore(defender);
          } else if (killsDefender && !attackerSurvives) {
            // Trade up or clear dangerous minion / Taunt
            const diff = minionThreatScore(defender) - minionThreatScore(attacker);
            score = 5.5 + diff + (defender.keywords.includes('Taunt') ? 3.5 : 0);
          } else if (defender.keywords.includes('Taunt')) {
            // Must chip through Taunt wall
            score = 3.5 + attacker.attack * 0.7 - (attackerSurvives ? 0 : 1.5);
          } else {
            // Unfavorable non-kill non-taunt trade — avoid if face is open
            score = 1.0 - (attackerSurvives ? 0 : 2.5);
          }

          if (!bestAttack || score > bestAttack.score) {
            bestAttack = { attackerUid: attacker.uid, target, score };
          }
        }
      }
    }

    if (bestAttack && bestAttack.score > 0) {
      return {
        type: 'attack',
        attackerUid: bestAttack.attackerUid,
        target: bestAttack.target,
      };
    }
  }

  return { type: 'end_turn' };
}
