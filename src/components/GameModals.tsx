import React from 'react';
import { Download, X } from 'lucide-react';
import { getCardDef } from '../game/cards';
import { getCardText, Language, TRANSLATIONS } from '../game/i18n';
import { CardInstance, MatchStats, PlayerId } from '../game/types';
import { CardArtwork } from './CardArtwork';
import { AshcrownEmblem, ManaGemIcon } from './KeywordIcons';
import { LanguageSwitcher } from './LanguageSwitcher';

interface PauseModalProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onResume: () => void;
  onRestart: () => void;
  onExportHtml: () => void;
  onTitle: () => void;
  isOnline?: boolean;
  onSurrender?: () => void;
  onLeaveRoom?: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  lang,
  onChangeLang,
  onResume,
  onRestart,
  onExportHtml,
  onTitle,
  isOnline = false,
  onSurrender,
  onLeaveRoom,
}) => {
  const t = TRANSLATIONS[lang];
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-sm rounded-xl bg-[#131823] border border-slate-700 shadow-2xl p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <AshcrownEmblem className="w-9 h-9 shrink-0" />
            <div className="min-w-0">
              <h2 id="pause-modal-title" className="font-display text-xl font-bold text-[#f3efe6] truncate">
                {t.pauseTitle}
              </h2>
              <p className="text-xs text-slate-400">{t.pauseSubtitle}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-[#0d111a] border border-slate-800 mb-4">
          <span className="text-xs font-medium text-slate-300">{t.languageLabel}</span>
          <LanguageSwitcher lang={lang} onChange={onChangeLang} compact align="right" />
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#140e05] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.resumeMatch}
          </button>
          {isOnline ? (
            <>
              {onSurrender && (
                <button
                  type="button"
                  onClick={onSurrender}
                  className="w-full py-2.5 px-4 rounded-lg bg-red-950/60 hover:bg-red-900/70 border border-red-500/50 text-red-200 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.onlineSurrender}
                </button>
              )}
              <button
                type="button"
                onClick={onLeaveRoom ?? onTitle}
                className="w-full py-2 px-4 rounded-lg text-slate-400 hover:text-slate-100 text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.onlineLeaveRoom}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onRestart}
                className="w-full py-2.5 px-4 rounded-lg bg-[#1c2434] hover:bg-[#253045] border border-slate-700 text-slate-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.restartMatch}
              </button>
              <button
                type="button"
                onClick={onExportHtml}
                className="w-full py-2.5 px-4 rounded-lg bg-[#161d2b] hover:bg-[#1f293d] border border-slate-700 text-sky-200 font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>{t.exportHtml}</span>
              </button>
              <button
                type="button"
                onClick={onTitle}
                className="w-full py-2 px-4 rounded-lg text-slate-400 hover:text-slate-100 text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.returnTitle}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  lang: Language;
  winner: PlayerId | 'draw';
  stats: MatchStats;
  playerHp: number;
  aiHp: number;
  onNewGame: () => void;
  onTitle: () => void;
  onlineInfo?: {
    opponentName: string;
    rematchRequestedByMe: boolean;
    rematchRequestedByOpponent: boolean;
    opponentConnected: boolean;
  };
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  lang,
  winner,
  stats,
  playerHp,
  aiHp,
  onNewGame,
  onTitle,
  onlineInfo,
}) => {
  const t = TRANSLATIONS[lang];
  const isVictory = winner === 'player';
  const isDraw = winner === 'draw';

  const heading = isVictory ? t.victoryTitle : isDraw ? t.drawTitle : t.defeatTitle;
  const subtitle = onlineInfo
    ? isVictory
      ? t.onlineVictorySub(onlineInfo.opponentName)
      : isDraw
        ? t.drawSub
        : t.onlineDefeatSub(onlineInfo.opponentName)
    : isVictory
      ? t.victorySub
      : isDraw
        ? t.drawSub
        : t.defeatSub;

  const rematchDisabled = Boolean(
    onlineInfo && (onlineInfo.rematchRequestedByMe || !onlineInfo.opponentConnected)
  );
  const primaryLabel = onlineInfo
    ? onlineInfo.rematchRequestedByMe
      ? t.onlineRematchWaiting
      : t.onlineRematch
    : t.newGame;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div
        className={[
          'w-full max-w-md rounded-xl bg-[#131823] border shadow-2xl p-6',
          isVictory
            ? 'border-amber-500/75 shadow-[0_0_40px_rgba(245,158,11,0.2)]'
            : 'border-red-500/60 shadow-[0_0_40px_rgba(239,68,68,0.18)]',
        ].join(' ')}
      >
        <div className="text-center">
          <div className="inline-flex items-center justify-center mb-2">
            <AshcrownEmblem className="w-12 h-12" />
          </div>
          <h2
            id="gameover-modal-title"
            className={[
              'font-display text-3xl font-extrabold tracking-wide',
              isVictory ? 'text-amber-300' : isDraw ? 'text-slate-200' : 'text-red-400',
            ].join(' ')}
          >
            {heading}
          </h2>
          <p className="text-sm text-slate-300 mt-1.5">{subtitle}</p>
        </div>

        {/* Frozen Match Metrics */}
        <div className="mt-6 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-lg bg-[#0d111a] border border-slate-800 p-3">
            <div className="font-mono-num text-xl font-bold text-[#f3efe6]">
              {Math.ceil(stats.turnsPlayed / 2)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">{t.statRounds}</div>
          </div>
          <div className="rounded-lg bg-[#0d111a] border border-slate-800 p-3">
            <div className="font-mono-num text-xl font-bold text-amber-300">
              {stats.playerDamageDealt}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">{t.statHeroDmg}</div>
          </div>
          <div className="rounded-lg bg-[#0d111a] border border-slate-800 p-3">
            <div className="font-mono-num text-xl font-bold text-sky-300">
              {stats.playerMinionsSlain}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">{t.statFoesSlain}</div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-400 px-1 font-mono-num">
          <span>
            {t.yourHpLabel}: {Math.max(0, playerHp)}/20
          </span>
          <span>
            {t.cardsPlayedLabel}: {stats.playerCardsPlayed}
          </span>
          <span>
            {onlineInfo ? t.onlineOpponentHpLabel : t.aiHpLabel}: {Math.max(0, aiHp)}/20
          </span>
        </div>

        {onlineInfo?.rematchRequestedByOpponent && !onlineInfo.rematchRequestedByMe && (
          <div className="mt-4 rounded-lg bg-emerald-950/60 border border-emerald-500/50 px-3 py-2 text-xs text-emerald-200 text-center font-medium">
            {t.onlineRematchPrompt}
          </div>
        )}

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            data-start="true"
            disabled={rematchDisabled}
            onClick={onNewGame}
            className="flex-1 py-3 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-55 disabled:cursor-not-allowed text-[#140e05] font-display font-extrabold text-sm tracking-wide transition-colors cursor-pointer whitespace-nowrap"
          >
            {primaryLabel}
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="py-3 px-4 rounded-lg bg-[#1b2232] hover:bg-[#242e42] border border-slate-700 text-slate-200 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            {onlineInfo ? t.onlineLeaveRoom : t.titleBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

interface GraveyardModalProps {
  lang: Language;
  ownerId: PlayerId;
  ownerNameOverride?: string;
  cards: CardInstance[];
  onClose: () => void;
}

export const GraveyardModal: React.FC<GraveyardModalProps> = ({
  lang,
  ownerId,
  ownerNameOverride,
  cards,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const ownerName = ownerNameOverride ?? t.heroName[ownerId];
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="graveyard-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[75vh] flex flex-col rounded-xl bg-[#131823] border border-slate-700 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
          <div>
            <h2 id="graveyard-modal-title" className="font-display text-base font-bold text-[#f3efe6]">
              {t.graveyardTitle(ownerName)}
            </h2>
            <p className="text-xs text-slate-400 font-mono-num">
              {t.graveyardCount(cards.length)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="w-8 h-8 rounded-lg bg-[#1b2232] hover:bg-[#253045] text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto tcg-scroll p-4 space-y-2">
          {cards.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-8">{t.graveyardEmpty}</p>
          ) : (
            [...cards].reverse().map((c) => {
              const def = getCardDef(c.cardId);
              const text = getCardText(c.cardId, lang);
              return (
                <div
                  key={c.uid}
                  className="flex items-center gap-3 p-2 rounded-lg bg-[#0d111a] border border-slate-800/90"
                >
                  <div className="w-14 h-10 rounded overflow-hidden border border-slate-700 shrink-0">
                    <CardArtwork cardId={def.id} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-bold text-[#f3efe6] truncate">
                        {text.name}
                      </span>
                      <span className="inline-flex items-center gap-0.5 font-mono-num text-xs text-sky-300 font-bold shrink-0">
                        <ManaGemIcon className="w-3 h-3" />
                        {def.cost}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {def.type === 'Minion'
                        ? `${def.attack}/${def.health} · `
                        : `${t.cardTypes.Spell} · `}
                      {text.description}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
