import React from 'react';
import { getCardDef } from '../game/cards';
import { getCardText, Language, TRANSLATIONS } from '../game/i18n';
import { CardInstance } from '../game/types';
import { CardArtwork } from './CardArtwork';
import {
  BattlecryIcon,
  ChargeBoltIcon,
  DeathrattleIcon,
  HeartDropIcon,
  ManaGemIcon,
  SwordIcon,
  TauntShieldIcon,
} from './KeywordIcons';

interface HandCardProps {
  card: CardInstance;
  lang: Language;
  playable: boolean;
  selected: boolean;
  reason?: string;
  onSelect: () => void;
  onInspect: (cardId: string) => void;
}

export const HandCard: React.FC<HandCardProps> = ({
  card,
  lang,
  playable,
  selected,
  reason,
  onSelect,
  onInspect,
}) => {
  const def = getCardDef(card.cardId);
  const text = getCardText(card.cardId, lang);
  const t = TRANSLATIONS[lang];
  const isSpell = def.type === 'Spell';

  const statSummary =
    def.type === 'Minion'
      ? `${def.attack}/${def.health}`
      : t.cardTypes.Spell;

  const ariaLabel = `${text.name}, ${def.cost} Mana, ${statSummary}. ${text.description}${
    playable ? '' : reason ? ` (${reason})` : ''
  }`;

  return (
    <button
      type="button"
      onClick={onSelect}
      onMouseEnter={() => onInspect(card.cardId)}
      onFocus={() => onInspect(card.cardId)}
      aria-label={ariaLabel}
      aria-pressed={selected}
      data-card-id={card.cardId}
      data-playable={playable ? 'true' : 'false'}
      className={[
        'group relative flex flex-col w-[124px] sm:w-[136px] h-[178px] sm:h-[192px] rounded-xl text-left select-none shrink-0',
        'transition-transform duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
        'bg-[#151a24] border',
        selected
          ? '-translate-y-4 scale-[1.04] z-30 border-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.45)]'
          : playable
            ? 'border-sky-400/75 shadow-[0_0_16px_rgba(56,189,248,0.28)] hover:-translate-y-3 hover:scale-[1.03] hover:z-20 hover:border-emerald-400 hover:shadow-[0_0_22px_rgba(34,197,94,0.4)] cursor-pointer'
            : 'border-slate-700/70 opacity-65 hover:opacity-90 hover:-translate-y-1 cursor-not-allowed',
      ].join(' ')}
    >
      {/* Mana Cost Gem */}
      <div className="absolute -top-2 -left-2 z-10 flex items-center justify-center w-8 h-8 rounded-full bg-[#0b1628] border-2 border-sky-400 shadow-md">
        <ManaGemIcon className="w-5 h-5 opacity-30 absolute" />
        <span className="font-mono-num text-sm font-bold text-sky-100 relative z-10">
          {def.cost}
        </span>
      </div>

      {/* Keyword corner markers */}
      {def.keywords.length > 0 && (
        <div className="absolute top-1.5 right-1.5 z-10 flex items-center gap-0.5 bg-slate-950/85 px-1 py-0.5 rounded border border-slate-700/80">
          {def.keywords.includes('Taunt') && <TauntShieldIcon className="w-3.5 h-3.5" />}
          {def.keywords.includes('Charge') && <ChargeBoltIcon className="w-3.5 h-3.5" />}
          {def.keywords.includes('Battlecry') && <BattlecryIcon className="w-3.5 h-3.5" />}
          {def.keywords.includes('Deathrattle') && <DeathrattleIcon className="w-3.5 h-3.5" />}
        </div>
      )}

      {/* Card Art Frame */}
      <div className="relative h-[74px] sm:h-[82px] w-full overflow-hidden rounded-t-[11px] border-b border-slate-700/80 bg-[#0d1118]">
        <CardArtwork cardId={def.id} className="w-full h-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#151a24] to-transparent" />
      </div>

      {/* Card Name + Type */}
      <div className="px-2 pt-1 pb-0.5 flex flex-col flex-1 min-h-0">
        <div className="font-display text-[11px] sm:text-xs font-bold leading-tight text-[#f3efe6] truncate">
          {text.name}
        </div>
        <div className="text-[10px] text-slate-400 leading-none mt-0.5">
          {isSpell ? t.cardTypes.Spell : t.cardTypes.Minion}
        </div>
        <p className="mt-1.5 text-[10.5px] sm:text-[11px] leading-[1.3] text-slate-200 line-clamp-3">
          {text.description}
        </p>
      </div>

      {/* Bottom Stats for Minions or Spell Signifier */}
      {def.type === 'Minion' ? (
        <div className="px-2 pb-1.5 pt-0.5 flex items-center justify-between">
          <div className="flex items-center gap-1 bg-[#1e1a12] border border-amber-500/60 rounded-md px-1.5 py-0.5">
            <SwordIcon className="w-3 h-3" />
            <span className="font-mono-num text-xs font-bold text-amber-200">
              {def.attack}
            </span>
          </div>
          <div className="flex items-center gap-1 bg-[#221215] border border-red-500/60 rounded-md px-1.5 py-0.5">
            <HeartDropIcon className="w-3 h-3" />
            <span className="font-mono-num text-xs font-bold text-red-200">
              {def.health}
            </span>
          </div>
        </div>
      ) : (
        <div className="px-2 pb-1.5 pt-0.5 text-[10px] font-medium text-sky-300/90 flex items-center justify-between">
          <span>{def.targetRequirement === 'none' ? t.spellInstant : t.spellTargeted}</span>
          <span className="text-slate-500">{t.spellSchool}</span>
        </div>
      )}
    </button>
  );
};
