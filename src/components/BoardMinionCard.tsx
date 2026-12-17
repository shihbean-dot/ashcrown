import React from 'react';
import { getCardDef } from '../game/cards';
import { getCardText, Language, TRANSLATIONS } from '../game/i18n';
import { BoardMinion, CombatFxEvent } from '../game/types';
import { CardArtwork } from './CardArtwork';
import {
  ChargeBoltIcon,
  DeathrattleIcon,
  HeartDropIcon,
  SleepZzzIcon,
  SwordIcon,
  TauntShieldIcon,
} from './KeywordIcons';

interface BoardMinionCardProps {
  minion: BoardMinion;
  lang: Language;
  readyToAttack: boolean;
  selectedAsAttacker: boolean;
  isValidTarget: boolean;
  isLunging: boolean;
  isHit: boolean;
  fxList: CombatFxEvent[];
  onClick: () => void;
  onInspect: (cardId: string) => void;
}

export const BoardMinionCard: React.FC<BoardMinionCardProps> = ({
  minion,
  lang,
  readyToAttack,
  selectedAsAttacker,
  isValidTarget,
  isLunging,
  isHit,
  fxList,
  onClick,
  onInspect,
}) => {
  const hasTaunt = minion.keywords.includes('Taunt');
  const hasCharge = minion.keywords.includes('Charge');
  const hasDeathrattle = minion.keywords.includes('Deathrattle');
  const isDamaged = minion.health < minion.maxHealth;
  const def = getCardDef(minion.cardId);
  const text = getCardText(minion.cardId, lang);
  const t = TRANSLATIONS[lang];

  const statusNotes: string[] = [];
  if (hasTaunt) statusNotes.push(t.keywords.Taunt);
  if (hasCharge) statusNotes.push(t.keywords.Charge);
  if (hasDeathrattle) statusNotes.push(t.keywords.Deathrattle);
  if (minion.summoningSickness) statusNotes.push(t.statusResting);
  else if (readyToAttack) statusNotes.push(t.readyTooltip);
  if (isValidTarget) statusNotes.push(t.targetBadge);

  const ariaLabel = `${text.name}, ${minion.attack}/${minion.health}. ${statusNotes.join(', ')}`;

  const lungeClass = isLunging
    ? minion.owner === 'player'
      ? 'animate-lunge-up'
      : 'animate-lunge-down'
    : '';

  return (
    <div className={`relative ${minion.justSummoned ? 'animate-card-enter' : ''}`}>
      {/* Floating combat numbers */}
      {fxList.map((fx) => {
        const displayLabel =
          fx.kind === 'summon' && fx.cardId
            ? getCardText(fx.cardId, lang).name
            : fx.label ??
              (fx.value !== undefined ? (fx.value > 0 ? `+${fx.value}` : `${fx.value}`) : '');
        return (
          <div
            key={fx.id}
            aria-hidden="true"
            className={[
              'pointer-events-none absolute left-1/2 top-2 z-40 animate-float-damage font-mono-num font-bold text-lg whitespace-nowrap drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]',
              fx.kind === 'heal'
                ? 'text-emerald-300'
                : fx.kind === 'summon'
                  ? 'text-amber-200 text-xs'
                  : 'text-red-400',
            ].join(' ')}
          >
            {displayLabel}
          </div>
        );
      })}

      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => onInspect(minion.cardId)}
        onFocus={() => onInspect(minion.cardId)}
        aria-label={ariaLabel}
        aria-pressed={selectedAsAttacker}
        data-minion-uid={minion.uid}
        data-owner={minion.owner}
        data-ready={readyToAttack ? 'true' : 'false'}
        data-valid-target={isValidTarget ? 'true' : 'false'}
        className={[
          'relative flex flex-col w-[112px] sm:w-[126px] h-[144px] sm:h-[156px] rounded-xl text-left select-none',
          'transition-transform duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
          lungeClass,
          isHit ? 'animate-hit-flash' : '',
          hasTaunt ? 'bg-[#1c1a16]' : 'bg-[#151a24]',
          selectedAsAttacker
            ? '-translate-y-1.5 scale-[1.03] border-2 border-amber-400 shadow-[0_0_22px_rgba(245,158,11,0.55)] z-20 cursor-pointer'
            : isValidTarget
              ? 'border-2 border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.5)] animate-target-pulse hover:scale-[1.03] cursor-crosshair z-20'
              : readyToAttack
                ? 'border-2 border-emerald-400 shadow-[0_0_18px_rgba(34,197,94,0.42)] hover:-translate-y-1 hover:scale-[1.02] cursor-pointer'
                : hasTaunt
                  ? 'border-2 border-amber-500/80 shadow-[0_0_12px_rgba(245,158,11,0.22)]'
                  : 'border border-slate-700/85 hover:border-slate-500/80',
        ].join(' ')}
      >
        {/* Taunt Top Crest Accent */}
        {hasTaunt && (
          <div
            title={t.tauntTooltip}
            className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#23190c] border border-amber-500/80 shadow whitespace-nowrap"
          >
            <TauntShieldIcon className="w-3 h-3 shrink-0" />
            <span className="text-[9px] font-bold tracking-wide text-amber-200 leading-none">
              {t.tauntBadge}
            </span>
          </div>
        )}

        {/* Summoning Sickness Zzz Indicator */}
        {minion.summoningSickness && (
          <div
            title={t.sleepTooltip}
            className="absolute top-1.5 right-1.5 z-10 bg-slate-950/90 rounded px-1 py-0.5 border border-slate-700/80"
          >
            <SleepZzzIcon className="w-6 h-4" />
          </div>
        )}

        {/* Ready Indicator when Player Minion can attack */}
        {readyToAttack && !selectedAsAttacker && (
          <div
            title={t.readyTooltip}
            className="absolute top-1.5 right-1.5 z-10 bg-emerald-950/90 border border-emerald-400/70 rounded px-1 py-0.5 text-[9px] font-bold text-emerald-300 whitespace-nowrap"
          >
            {t.readyBadge}
          </div>
        )}

        {/* Art Window */}
        <div className="relative h-[68px] sm:h-[76px] w-full overflow-hidden rounded-t-[10px] border-b border-slate-700/75 bg-[#0c1017]">
          <CardArtwork cardId={minion.cardId} className="w-full h-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#151a24] to-transparent" />
        </div>

        {/* Name & Keyword Row */}
        <div className="px-2 pt-1 flex-1 min-h-0 flex flex-col">
          <div className="font-display text-[11px] font-bold text-[#f3efe6] leading-tight truncate">
            {text.name}
          </div>
          <div className="mt-1 flex items-center gap-1 min-h-[16px]">
            {hasCharge && (
              <span title={t.keywords.Charge} className="inline-flex items-center">
                <ChargeBoltIcon className="w-3.5 h-3.5" />
              </span>
            )}
            {hasDeathrattle && (
              <span title={t.keywords.Deathrattle} className="inline-flex items-center">
                <DeathrattleIcon className="w-3.5 h-3.5" />
              </span>
            )}
            {def.endOfTurn && (
              <span className="text-[9.5px] font-semibold text-amber-300 truncate">
                {t.endTurnHealTag}
              </span>
            )}
            {!hasCharge && !hasDeathrattle && !def.endOfTurn && (
              <span className="text-[9.5px] text-slate-400 truncate">
                {minion.hasAttacked
                  ? t.statusExhausted
                  : minion.summoningSickness
                    ? t.statusResting
                    : t.cardTypes.Minion}
              </span>
            )}
          </div>
        </div>

        {/* Attack & Health Medallions */}
        <div className="px-2 pb-1.5 flex items-center justify-between">
          <div className="flex items-center gap-1 bg-[#1e1a12] border border-amber-500/70 rounded-md px-1.5 py-0.5">
            <SwordIcon className="w-3 h-3" />
            <span className="font-mono-num text-xs font-bold text-amber-200">
              {minion.attack}
            </span>
          </div>
          <div
            className={[
              'flex items-center gap-1 rounded-md px-1.5 py-0.5 border',
              isDamaged
                ? 'bg-[#2c1015] border-red-400 text-red-200'
                : 'bg-[#1c1317] border-red-500/65 text-red-100',
            ].join(' ')}
          >
            <HeartDropIcon className="w-3 h-3" />
            <span className="font-mono-num text-xs font-bold">{minion.health}</span>
          </div>
        </div>
      </button>
    </div>
  );
};
