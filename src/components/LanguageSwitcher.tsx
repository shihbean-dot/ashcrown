import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { Language, LANGUAGE_OPTIONS, TRANSLATIONS } from '../game/i18n';

interface LanguageSwitcherProps {
  lang: Language;
  onChange: (lang: Language) => void;
  compact?: boolean;
  align?: 'left' | 'right';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  lang,
  onChange,
  compact = false,
  align = 'right',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const current = LANGUAGE_OPTIONS.find((o) => o.code === lang) ?? LANGUAGE_OPTIONS[0];
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={(e) => {
          e.currentTarget.blur();
          setOpen((v) => !v);
        }}
        aria-label={`${t.languageLabel}: ${current.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        data-testid="language-switcher"
        className={[
          'inline-flex items-center gap-1.5 rounded-lg border border-slate-700/90 bg-[#141a26]/95 hover:bg-[#1c2536] hover:border-slate-500 text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
          compact ? 'h-8 px-2 text-xs font-semibold' : 'px-3 py-2 text-xs sm:text-sm font-semibold',
        ].join(' ')}
      >
        <Globe className={compact ? 'w-3.5 h-3.5 text-sky-300' : 'w-4 h-4 text-sky-300'} />
        <span>{compact ? current.shortLabel : current.label}</span>
        <ChevronDown
          className={[
            'w-3.5 h-3.5 text-slate-400 transition-transform duration-150',
            open ? 'rotate-180' : '',
          ].join(' ')}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t.languageLabel}
          className={[
            'absolute top-full mt-1.5 z-50 min-w-[144px] rounded-lg border border-slate-700 bg-[#121722] shadow-2xl py-1',
            align === 'right' ? 'right-0' : 'left-0',
          ].join(' ')}
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = opt.code === lang;
            return (
              <button
                key={opt.code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                data-lang-option={opt.code}
                onClick={() => {
                  onChange(opt.code);
                  setOpen(false);
                }}
                className={[
                  'w-full flex items-center justify-between gap-3 px-3 py-2 text-xs font-medium text-left transition-colors cursor-pointer whitespace-nowrap',
                  active
                    ? 'bg-amber-500/15 text-amber-200'
                    : 'text-slate-200 hover:bg-slate-800/80 hover:text-white',
                ].join(' ')}
              >
                <span>{opt.label}</span>
                {active && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
