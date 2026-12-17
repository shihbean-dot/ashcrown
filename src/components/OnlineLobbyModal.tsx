import React, { useEffect, useState } from 'react';
import { Check, Copy, Link2, Loader2, Swords, X } from 'lucide-react';
import { Language, TRANSLATIONS } from '../game/i18n';
import type { OnlineErrorCode, OnlineRoomView } from '../game/multiplayerTypes';

interface OnlineLobbyModalProps {
  lang: Language;
  initialCode?: string;
  waitingRoom: OnlineRoomView | null;
  connecting: boolean;
  errorCode: OnlineErrorCode | null;
  onCreateRoom: (playerName: string) => void;
  onJoinRoom: (code: string, playerName: string) => void;
  onCancelWaiting: () => void;
  onClose: () => void;
}

export const OnlineLobbyModal: React.FC<OnlineLobbyModalProps> = ({
  lang,
  initialCode = '',
  waitingRoom,
  connecting,
  errorCode,
  onCreateRoom,
  onJoinRoom,
  onCancelWaiting,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const [tab, setTab] = useState<'create' | 'join'>(initialCode ? 'join' : 'create');
  const [playerName, setPlayerName] = useState<string>('');
  const [joinCode, setJoinCode] = useState<string>(initialCode.toUpperCase().slice(0, 6));
  const [copiedMode, setCopiedMode] = useState<'code' | 'link' | null>(null);

  useEffect(() => {
    if (initialCode) {
      setTab('join');
      setJoinCode(initialCode.toUpperCase().slice(0, 6));
    }
  }, [initialCode]);

  const errorMessage = (() => {
    if (!errorCode) return null;
    switch (errorCode) {
      case 'invalid_code':
        return t.onlineErrInvalidCode;
      case 'room_not_found':
        return t.onlineErrNotFound;
      case 'room_full':
        return t.onlineErrRoomFull;
      case 'room_limit_reached':
        return t.onlineErrCapacity;
      case 'not_your_turn':
        return t.onlineErrNotYourTurn;
      default:
        return t.onlineErrGeneric;
    }
  })();

  const handleCopy = async (mode: 'code' | 'link') => {
    if (!waitingRoom) return;
    const text =
      mode === 'code'
        ? waitingRoom.code
        : `${window.location.origin}${window.location.pathname}?room=${waitingRoom.code}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      // Fallback copy if clipboard API unavailable
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 1800);
    }
  };

  const resolvedName = playerName.trim() || t.onlineNamePlaceholder;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="online-lobby-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={() => {
        if (!waitingRoom) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-xl bg-[#131823] border border-slate-700 shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center shrink-0">
              <Swords className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 id="online-lobby-title" className="font-display text-lg font-bold text-[#f3efe6]">
                {t.onlineTitle}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">{t.onlineSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (waitingRoom) onCancelWaiting();
              onClose();
            }}
            aria-label={t.cancel}
            className="w-8 h-8 rounded-lg bg-[#1b2232] hover:bg-[#253045] text-slate-300 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Waiting Room State (Host created battle code and awaits guest) */}
        {waitingRoom && waitingRoom.status === 'waiting' ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#0b0f18] border border-amber-500/45 p-5 text-center">
              <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                {t.onlineBattleCode}
              </div>
              <div
                data-testid="room-code-display"
                className="mt-2 font-mono-num text-4xl font-extrabold tracking-[0.22em] text-amber-300 select-all"
              >
                {waitingRoom.code}
              </div>
              <div className="mt-4 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  data-testid="copy-code-btn"
                  onClick={() => handleCopy('code')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#192131] hover:bg-[#232f45] border border-slate-700 text-xs font-semibold text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedMode === 'code' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-amber-300" />
                  )}
                  <span>{copiedMode === 'code' ? t.onlineCopied : t.onlineCopyCode}</span>
                </button>
                <button
                  type="button"
                  data-testid="copy-link-btn"
                  onClick={() => handleCopy('link')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#192131] hover:bg-[#232f45] border border-slate-700 text-xs font-semibold text-sky-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedMode === 'link' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Link2 className="w-3.5 h-3.5 text-sky-300" />
                  )}
                  <span>{copiedMode === 'link' ? t.onlineCopied : t.onlineCopyLink}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-lg bg-[#0d121d] border border-slate-800 px-3.5 py-3 text-xs text-slate-300">
              <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
              <span>{t.onlineWaitingHint}</span>
            </div>

            <button
              type="button"
              onClick={onCancelWaiting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#1a2232] hover:bg-[#242f44] border border-slate-700 text-slate-300 text-sm font-medium transition-colors cursor-pointer"
            >
              {t.onlineCancelRoom}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Player Name Field */}
            <div>
              <label
                htmlFor="online-player-name"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                {t.onlineYourName}
              </label>
              <input
                id="online-player-name"
                data-testid="online-name-input"
                type="text"
                maxLength={20}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder={t.onlineNamePlaceholder}
                className="w-full rounded-lg bg-[#0b0f18] border border-slate-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-[#f3efe6] placeholder:text-slate-500"
              />
            </div>

            {/* Mode Tabs */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#0b0f18] border border-slate-800">
              <button
                type="button"
                data-testid="tab-create-room"
                onClick={() => setTab('create')}
                className={[
                  'py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                  tab === 'create'
                    ? 'bg-amber-500 text-[#140e05]'
                    : 'text-slate-400 hover:text-slate-200',
                ].join(' ')}
              >
                {t.onlineCreateTab}
              </button>
              <button
                type="button"
                data-testid="tab-join-room"
                onClick={() => setTab('join')}
                className={[
                  'py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                  tab === 'join'
                    ? 'bg-amber-500 text-[#140e05]'
                    : 'text-slate-400 hover:text-slate-200',
                ].join(' ')}
              >
                {t.onlineJoinTab}
              </button>
            </div>

            {/* Tab Content */}
            {tab === 'create' ? (
              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  data-testid="create-room-btn"
                  disabled={connecting}
                  onClick={() => onCreateRoom(resolvedName)}
                  className="w-full py-3 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#140e05] font-display font-extrabold text-sm tracking-wide transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {connecting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{connecting ? t.onlineCreating : t.onlineCreateBtn}</span>
                </button>
              </div>
            ) : (
              <form
                className="space-y-3 pt-1"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!connecting) {
                    onJoinRoom(joinCode, resolvedName);
                  }
                }}
              >
                <div>
                  <label
                    htmlFor="online-battle-code"
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    {t.onlineBattleCode}
                  </label>
                  <input
                    id="online-battle-code"
                    data-testid="join-code-input"
                    type="text"
                    maxLength={8}
                    autoCapitalize="characters"
                    autoComplete="off"
                    value={joinCode}
                    onChange={(e) =>
                      setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))
                    }
                    placeholder={t.onlineCodePlaceholder}
                    className="w-full rounded-lg bg-[#0b0f18] border border-slate-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 font-mono-num text-lg font-bold tracking-[0.2em] text-center uppercase text-amber-200 placeholder:text-slate-600 placeholder:tracking-normal placeholder:text-sm"
                  />
                </div>
                <button
                  type="submit"
                  data-testid="join-room-btn"
                  disabled={connecting || joinCode.trim().length < 6}
                  className="w-full py-3 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-[#051a0f] font-display font-extrabold text-sm tracking-wide transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {connecting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{connecting ? t.onlineJoining : t.onlineJoinBtn}</span>
                </button>
              </form>
            )}

            {errorMessage && (
              <div
                role="alert"
                data-testid="online-lobby-error"
                className="rounded-lg bg-red-950/60 border border-red-500/50 px-3.5 py-2.5 text-xs text-red-200"
              >
                {errorMessage}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
