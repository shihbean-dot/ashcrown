import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Volume2, VolumeX, Pause, RotateCcw, X } from 'lucide-react';
import { getCardDef } from '../game/cards';
import { formatLogMessage, getCardText, Language, TRANSLATIONS } from '../game/i18n';
import { LogEntry, PlayerId } from '../game/types';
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
import { LanguageSwitcher } from './LanguageSwitcher';

interface BattleLogSidebarProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  turn: number;
  activePlayer: 'player' | 'ai';
  log: LogEntry[];
  inspectedCardId: string | null;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  onlineInfo?: {
    roomCode: string;
    opponentConnected: boolean;
    heroNames: Record<PlayerId, string>;
  };
}

export const BattleLogSidebar: React.FC<BattleLogSidebarProps> = ({
  lang,
  onChangeLang,
  turn,
  activePlayer,
  log,
  inspectedCardId,
  muted,
  onToggleMute,
  onPause,
  onRestart,
  mobileOpen = false,
  onCloseMobile,
  onlineInfo,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const t = TRANSLATIONS[lang];

  const handleCopyRoomCode = async () => {
    if (!onlineInfo) return;
    try {
      await navigator.clipboard.writeText(onlineInfo.roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1500);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [log.length]);

  const inspectedDef = inspectedCardId ? getCardDef(inspectedCardId) : null;
  const inspectedText = inspectedCardId ? getCardText(inspectedCardId, lang) : null;

  return (
    <aside
      aria-label={t.battleLog}
      className={[
        'flex flex-col bg-[#0e121b] border-l border-slate-800/90 h-full',
        mobileOpen
          ? 'fixed inset-y-0 right-0 z-50 w-[328px] shadow-2xl'
          : 'hidden lg:flex w-[332px] xl:w-[360px] shrink-0',
      ].join(' ')}
    >
      {/* Top Utility Bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-3 border-b border-slate-800/90 bg-[#111622]">
        <div className="min-w-0">
          <div className="font-display text-sm font-bold text-[#f3efe6] leading-tight truncate">
            {t.battleLog}
          </div>
          <div className="text-xs text-slate-400 font-mono-num mt-0.5 whitespace-nowrap">
            {t.turnLabel(turn)} ·{' '}
            {activePlayer === 'player'
              ? t.yourTurnShort
              : onlineInfo
                ? t.onlineOpponentTurnShort
                : t.aiTurnShort}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <LanguageSwitcher lang={lang} onChange={onChangeLang} compact align="right" />
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? t.unmuteLabel : t.muteLabel}
            title={muted ? t.unmuteLabel : t.muteLabel}
            className="w-8 h-8 rounded-lg border border-slate-700/80 bg-[#161c2a] text-slate-300 hover:text-white hover:border-slate-500 flex items-center justify-center transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label={t.pauseLabel}
            title={t.pauseLabel}
            className="w-8 h-8 rounded-lg border border-slate-700/80 bg-[#161c2a] text-slate-300 hover:text-white hover:border-slate-500 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
          {!onlineInfo && (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              aria-label={t.restartLabel}
              title={t.restartLabel}
              className="w-8 h-8 rounded-lg border border-slate-700/80 bg-[#161c2a] text-slate-300 hover:text-white hover:border-slate-500 flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
          {mobileOpen && onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={t.cancel}
              className="w-8 h-8 rounded-lg border border-slate-700/80 bg-[#161c2a] text-slate-300 hover:text-white flex items-center justify-center lg:hidden"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Online Battle Code Strip */}
      {onlineInfo && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-800/90 bg-[#0c1019] text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-slate-400">{t.onlineRoomCodeLabel}</span>
            <span
              data-testid="active-room-code"
              className="font-mono-num font-bold tracking-widest text-amber-300"
            >
              {onlineInfo.roomCode}
            </span>
            {!onlineInfo.opponentConnected && (
              <span className="text-[11px] text-amber-400 truncate">
                · {t.onlineOpponentReconnecting}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleCopyRoomCode}
            aria-label={t.onlineCopyCode}
            className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-amber-200 cursor-pointer shrink-0"
          >
            {copiedCode ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedCode ? t.onlineCopied : t.onlineCopyCode}</span>
          </button>
        </div>
      )}

      {/* Scrollable Log Feed */}
      <div
        ref={scrollRef}
        data-testid="battle-log"
        className="flex-1 overflow-y-auto tcg-scroll px-3.5 py-3 space-y-2 text-xs"
      >
        {log.map((entry) => {
          const text = formatLogMessage(entry, lang, onlineInfo?.heroNames);
          const isTurnBanner = entry.code === 'turn_start' || (entry.category === 'turn' && text.startsWith('—'));
          if (isTurnBanner) {
            return (
              <div
                key={entry.id}
                className="pt-2 pb-1 border-t border-slate-800/80 text-[11px] font-semibold text-amber-300/90 text-center"
              >
                {text.replace(/^—\s*|\s*—$/g, '')}
              </div>
            );
          }

          const toneClass =
            entry.category === 'fatigue'
              ? 'text-red-300'
              : entry.category === 'combat'
                ? 'text-orange-200'
                : entry.category === 'effect'
                  ? 'text-sky-200'
                  : entry.category === 'system'
                    ? 'text-amber-200 font-medium'
                    : entry.actor === 'ai'
                      ? 'text-rose-200/90'
                      : 'text-slate-200';

          return (
            <div key={entry.id} className={`leading-relaxed ${toneClass}`}>
              <span className="font-mono-num text-[10px] text-slate-500 mr-1.5">
                T{entry.turn}
              </span>
              <span>{text}</span>
            </div>
          );
        })}
      </div>

      {/* Card Inspector Dock */}
      <div className="border-t border-slate-800/90 bg-[#111622] p-3.5">
        <div className="text-[11px] font-medium text-slate-400 mb-2">
          {t.cardInspector}
        </div>
        {inspectedDef && inspectedText ? (
          <div className="flex gap-3 items-start">
            <div className="w-[74px] h-[56px] rounded-lg overflow-hidden border border-slate-700/80 shrink-0 bg-[#0b0f17]">
              <CardArtwork cardId={inspectedDef.id} className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className="font-display text-xs font-bold text-[#f3efe6] truncate">
                  {inspectedText.name}
                </div>
                <div className="flex items-center gap-0.5 shrink-0 font-mono-num text-xs font-bold text-sky-300">
                  <ManaGemIcon className="w-3.5 h-3.5" />
                  <span>{inspectedDef.cost}</span>
                </div>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                <span>{t.cardTypes[inspectedDef.type]}</span>
                {inspectedDef.type === 'Minion' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-200 font-mono-num font-semibold">
                      <SwordIcon className="w-3 h-3" />
                      {inspectedDef.attack}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-red-200 font-mono-num font-semibold">
                      <HeartDropIcon className="w-3 h-3" />
                      {inspectedDef.health}
                    </span>
                  </>
                )}
              </div>
              <p className="text-[11.5px] text-slate-200 leading-snug mt-1">
                {inspectedText.description}
              </p>
              {inspectedDef.keywords.length > 0 && (
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10.5px] text-slate-300">
                  {inspectedDef.keywords.map((kw) => (
                    <span key={kw} className="inline-flex items-center gap-1">
                      {kw === 'Taunt' && <TauntShieldIcon className="w-3 h-3" />}
                      {kw === 'Charge' && <ChargeBoltIcon className="w-3 h-3" />}
                      {kw === 'Battlecry' && <BattlecryIcon className="w-3 h-3" />}
                      {kw === 'Deathrattle' && <DeathrattleIcon className="w-3 h-3" />}
                      <span>{t.keywords[kw]}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400 leading-relaxed">
            {t.inspectorHint}
          </p>
        )}
      </div>
    </aside>
  );
};
