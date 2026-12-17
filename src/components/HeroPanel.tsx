import React, { useState } from 'react';
import { ASSETS } from '../game/assets';
import { getCardText, Language, TRANSLATIONS } from '../game/i18n';
import { CombatFxEvent, GAME_CONSTANTS, PlayerState } from '../game/types';
import { DeckStackIcon, GraveyardIcon, HeartDropIcon, ManaGemIcon } from './KeywordIcons';

interface HeroPanelProps {
  player: PlayerState;
  lang: Language;
  displayNameOverride?: string;
  displayTitleOverride?: string;
  isActiveTurn: boolean;
  isValidTarget: boolean;
  isHit: boolean;
  fxList: CombatFxEvent[];
  onTargetClick?: () => void;
  onOpenGraveyard: () => void;
  compact?: boolean;
}

export const HeroPanel: React.FC<HeroPanelProps> = ({
  player,
  lang,
  displayNameOverride,
  displayTitleOverride,
  isActiveTurn,
  isValidTarget,
  isHit,
  fxList,
  onTargetClick,
  onOpenGraveyard,
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const portraitSrc = player.id === 'player' ? ASSETS.heroPlayer : ASSETS.heroAi;
  const hpPercent = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
  const isCritical = player.hp <= 6;
  const t = TRANSLATIONS[lang];
  const heroName = displayNameOverride ?? t.heroName[player.id];
  const heroTitle = displayTitleOverride ?? t.heroTitle[player.id];

  const formatHeroFx = (fx: CombatFxEvent): string => {
    if (fx.kind === 'fatigue' && fx.value !== undefined) {
      return t.fxFatigue(Math.abs(fx.value));
    }
    if (fx.kind === 'burn' && fx.cardId) {
      return t.fxBurned(getCardText(fx.cardId, lang).name);
    }
    if (fx.kind === 'heal') {
      return fx.value && fx.value > 0 ? `+${fx.value}` : t.fxFullHp;
    }
    if (fx.kind === 'spell' && fx.value !== undefined) {
      return t.fxGainMana(fx.value);
    }
    return fx.label ?? (fx.value !== undefined ? (fx.value > 0 ? `+${fx.value}` : `${fx.value}`) : '');
  };

  const portraitContent = (
    <div className="relative flex items-center gap-3">
      {/* Floating combat numbers on hero */}
      {fxList.map((fx) => (
        <div
          key={fx.id}
          aria-hidden="true"
          className={[
            'pointer-events-none absolute left-8 -top-3 z-40 animate-float-damage font-mono-num font-bold text-base whitespace-nowrap drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]',
            fx.kind === 'heal'
              ? 'text-emerald-300'
              : fx.kind === 'spell'
                ? 'text-sky-300 text-xs'
                : fx.kind === 'burn'
                  ? 'text-amber-300 text-xs'
                  : 'text-red-400',
          ].join(' ')}
        >
          {formatHeroFx(fx)}
        </div>
      ))}

      {/* Portrait Avatar */}
      <div
        className={[
          'relative w-11 h-11 sm:w-15 sm:h-15 rounded-xl overflow-hidden shrink-0 border-2 bg-[#141a24]',
          isHit ? 'animate-hit-flash' : '',
          isValidTarget
            ? 'border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.55)] animate-target-pulse'
            : isActiveTurn
              ? 'border-amber-400/90 shadow-[0_0_16px_rgba(245,158,11,0.3)]'
              : 'border-slate-700',
        ].join(' ')}
      >
        {!imgFailed ? (
          <img
            src={portraitSrc}
            alt={`${heroName} portrait`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 font-display text-lg font-bold text-amber-300">
            {heroName.slice(0, 2).toUpperCase()}
          </div>
        )}
        {isValidTarget && (
          <div className="absolute inset-0 bg-red-500/20 flex items-end justify-center pb-0.5">
            <span className="bg-red-950/90 text-red-200 text-[9px] font-bold px-1.5 rounded whitespace-nowrap">
              {t.targetBadge}
            </span>
          </div>
        )}
      </div>

      {/* Identity + HP Bar */}
      <div className="min-w-[132px] sm:min-w-[168px]">
        <div className="flex items-baseline gap-1.5 sm:gap-2">
          <span className="font-display text-xs sm:text-[15px] font-bold text-[#f3efe6] leading-tight whitespace-nowrap">
            {heroName}
          </span>
          <span className="text-[10.5px] sm:text-[11px] text-slate-400 whitespace-nowrap">
            {heroTitle}
          </span>
        </div>

        {/* HP Meter */}
        <div className="mt-1 flex items-center gap-2">
          <div className="flex items-center gap-1 min-w-[60px] sm:min-w-[68px]">
            <HeartDropIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span
              data-testid={`hp-${player.id}`}
              className={[
                'font-mono-num text-sm sm:text-base font-bold leading-none',
                isCritical ? 'text-red-400' : 'text-[#f3efe6]',
              ].join(' ')}
            >
              {Math.max(0, player.hp)}
            </span>
            <span className="font-mono-num text-[11px] text-slate-400">
              /{player.maxHp}
            </span>
          </div>
          <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-700/80 max-w-[96px]">
            <div
              className={[
                'h-full transition-all duration-300',
                isCritical ? 'bg-red-500' : 'bg-emerald-500',
              ].join(' ')}
              style={{ width: `${hpPercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 w-full">
      {/* Left: Hero Portrait (clickable button when valid target) */}
      {isValidTarget && onTargetClick ? (
        <button
          type="button"
          onClick={onTargetClick}
          aria-label={`${t.targetBadge} ${heroName} (${Math.max(0, player.hp)} HP)`}
          data-hero-target={player.id}
          className="text-left rounded-xl p-1 -m-1 hover:bg-red-500/10 transition-colors cursor-crosshair focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        >
          {portraitContent}
        </button>
      ) : (
        <div data-hero-panel={player.id}>{portraitContent}</div>
      )}

      {/* Center + Right Resource Group */}
      <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto">
        {/* Mana Tray */}
        <div
          className="flex items-center gap-2 bg-[#0f141e]/90 border border-slate-800 rounded-lg px-2.5 sm:px-3 py-1 sm:py-1.5"
          aria-label={`${heroName} Mana: ${player.mana}/${player.maxMana}`}
        >
          <div className="flex items-center gap-1">
            <ManaGemIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span
              data-testid={`mana-${player.id}`}
              className="font-mono-num text-xs sm:text-sm font-bold text-sky-200 whitespace-nowrap"
            >
              {player.mana}/{player.maxMana}
            </span>
          </div>
          {!compact && (
            <div className="hidden md:flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: GAME_CONSTANTS.MAX_MANA }).map((_, i) => {
                const filled = i < player.mana;
                const unlocked = i < player.maxMana;
                return (
                  <span
                    key={i}
                    className={[
                      'w-2.5 h-3.5 rounded-[3px] border transition-colors',
                      filled
                        ? 'bg-sky-400 border-sky-200 shadow-[0_0_6px_rgba(56,189,248,0.65)]'
                        : unlocked
                          ? 'bg-slate-800 border-sky-900'
                          : 'bg-slate-950 border-slate-800/70 opacity-45',
                    ].join(' ')}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Deck & Graveyard Counters */}
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-slate-300">
          <div
            className={[
              'flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border bg-[#0f141e]/90 whitespace-nowrap',
              player.deck.length === 0
                ? 'border-red-500/60 text-red-300'
                : 'border-slate-800 text-slate-200',
            ].join(' ')}
          >
            <DeckStackIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="text-slate-400">{t.deck}</span>
            <span data-testid={`deck-${player.id}`} className="font-mono-num font-bold">
              {player.deck.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenGraveyard}
            aria-label={`${t.graveyardTitle(heroName)} (${player.graveyard.length})`}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border border-slate-800 bg-[#0f141e]/90 hover:border-slate-600 hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <GraveyardIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="text-slate-400">{t.grave}</span>
            <span data-testid={`graveyard-${player.id}`} className="font-mono-num font-bold">
              {player.graveyard.length}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
