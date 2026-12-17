import React, { useState } from 'react';
import { Download, Swords } from 'lucide-react';
import { ASSETS } from '../game/assets';
import { Language, TRANSLATIONS } from '../game/i18n';
import { AshcrownEmblem } from './KeywordIcons';
import { LanguageSwitcher } from './LanguageSwitcher';

interface TitleScreenProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onStart: () => void;
  onOpenOnline: () => void;
  onExportHtml: () => void;
  bestWins: number;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  lang,
  onChangeLang,
  onStart,
  onOpenOnline,
  onExportHtml,
  bestWins,
}) => {
  const [bgFailed, setBgFailed] = useState(false);
  const t = TRANSLATIONS[lang];

  return (
    <main className="relative min-h-[100dvh] w-full overflow-hidden bg-[#090c12] flex flex-col justify-between select-none">
      {/* Illustrated Key-Art Backdrop */}
      <div className="absolute inset-0 z-0">
        {!bgFailed ? (
          <img
            src={ASSETS.titleBg}
            alt="Candlelit obsidian card table arena"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#0d121d] via-[#131926] to-[#1d140c]" />
        )}
        {/* Measured scrim protecting left negative space & bottom safe margin */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#070a10]/95 via-[#090d16]/75 to-[#090d16]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070a10]/90 via-transparent to-[#070a10]/35" />
      </div>

      {/* Top-Right Language Switcher Plugin */}
      <div className="relative z-20 flex justify-end px-6 sm:px-12 lg:px-16 pt-5">
        <LanguageSwitcher lang={lang} onChange={onChangeLang} align="right" />
      </div>

      {/* Main Content anchored in left negative-space third */}
      <div className="relative z-10 flex-1 flex items-center px-6 sm:px-12 lg:px-16 py-6 max-w-2xl">
        <div className="w-full">
          {/* Custom SVG Crest + Title Lockup */}
          <div className="flex items-center gap-4">
            <AshcrownEmblem className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 drop-shadow-[0_4px_16px_rgba(245,158,11,0.35)]" />
            <div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-wider text-[#f7f2e7] drop-shadow-[0_3px_14px_rgba(0,0,0,0.85)]">
                {t.appTitle}
              </h1>
              <p className="text-sm sm:text-base text-amber-200/85 tracking-wide mt-0.5">
                {t.titleSubtitle}
              </p>
            </div>
          </div>

          {/* Unboxed concise match specs (Zero-Pill Discipline) */}
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-300 font-medium">
            <span className="font-mono-num text-amber-300">{t.titleSpecHp}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>{t.titleSpecDecks}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>{t.titleSpecKeywords}</span>
            {bestWins > 0 && (
              <>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="font-mono-num text-emerald-300">
                  {bestWins} {bestWins === 1 ? t.victoriesSingular : t.victoriesPlural}
                </span>
              </>
            )}
          </div>

          <p className="mt-4 text-sm sm:text-[15px] text-slate-300/90 leading-relaxed max-w-lg">
            {t.titleTagline}
          </p>

          {/* Primary & Secondary Actions (<= 3 actions) */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="px-7 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-[#140e05] font-display text-base font-extrabold tracking-wide shadow-[0_6px_28px_rgba(245,158,11,0.4)] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              {t.startMatch}
            </button>

            <button
              type="button"
              data-testid="open-online-btn"
              onClick={onOpenOnline}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-emerald-500/70 bg-emerald-950/55 hover:bg-emerald-900/65 hover:border-emerald-400 text-emerald-100 font-display text-base font-bold tracking-wide shadow-[0_4px_20px_rgba(16,185,129,0.22)] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <Swords className="w-4 h-4 text-emerald-300" />
              <span>{t.onlinePvp}</span>
            </button>

            <button
              type="button"
              onClick={onExportHtml}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-slate-600/80 bg-[#121824]/85 hover:bg-[#1a2233] hover:border-slate-400 text-slate-200 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <Download className="w-4 h-4 text-sky-300" />
              <span>{t.exportHtml}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Single flat borderless control hint in bottom safe margin */}
      <footer className="relative z-10 px-6 sm:px-12 lg:px-16 pb-5 pt-2 text-xs text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span>{t.hintPlay}</span>
        <span aria-hidden="true">·</span>
        <span>{t.hintAttack}</span>
        <span aria-hidden="true">·</span>
        <span>{t.hintEndTurn}</span>
        <span aria-hidden="true">·</span>
        <span>{t.hintPause}</span>
        <span aria-hidden="true">·</span>
        <span>{t.hintStart}</span>
      </footer>
    </main>
  );
};
