import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollText, X } from 'lucide-react';
import { computeNextAiAction } from './game/ai';
import { ASSETS } from './game/assets';
import { getCardDef } from './game/cards';
import {
  attackTarget,
  canPlayCard,
  createInitialGame,
  endTurn,
  getValidAttackTargets,
  getValidCardTargets,
  hasAnyPlayableAction,
  isMinionReadyToAttack,
  playCard,
  targetsMatch,
} from './game/engine';
import { downloadStandaloneHtml } from './game/exportStandaloneHtml';
import {
  formatPlayableReason,
  getCardText,
  Language,
  readStoredLanguage,
  saveStoredLanguage,
  TRANSLATIONS,
} from './game/i18n';
import { MultiplayerClient } from './game/multiplayerClient';
import type { OnlineErrorCode, OnlineRoomView } from './game/multiplayerTypes';
import { soundFx } from './game/sound';
import { CombatFxEvent, GAME_CONSTANTS, GameState, PlayerId, TargetRef } from './game/types';
import { BattleLogSidebar } from './components/BattleLogSidebar';
import { BoardMinionCard } from './components/BoardMinionCard';
import { GameOverModal, GraveyardModal, PauseModal } from './components/GameModals';
import { HandCard } from './components/HandCard';
import { HeroPanel } from './components/HeroPanel';
import { AshcrownEmblem } from './components/KeywordIcons';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { OnlineLobbyModal } from './components/OnlineLobbyModal';
import { TitleScreen } from './components/TitleScreen';

type ShellState = 'title' | 'playing' | 'paused' | 'gameover';
type MatchMode = 'ai' | 'online';

type SelectionMode =
  | { kind: 'card'; cardUid: string; cardId: string; targets: TargetRef[] }
  | { kind: 'attack'; attackerUid: string; attackerCardId: string; targets: TargetRef[] };

const WINS_STORAGE_KEY = 'ashcrown_wins_v1';

function readStoredWins(): number {
  try {
    const raw = window.localStorage.getItem(WINS_STORAGE_KEY);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveStoredWins(wins: number): void {
  try {
    window.localStorage.setItem(WINS_STORAGE_KEY, String(wins));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export default function App() {
  const urlParams = useMemo(() => {
    if (typeof window === 'undefined') {
      return { autostart: false, roomCode: '' };
    }
    const params = new URLSearchParams(window.location.search);
    const rawRoom = (params.get('room') ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    return {
      autostart: params.get('autostart') === '1',
      roomCode: rawRoom.length === 6 ? rawRoom : '',
    };
  }, []);

  const [lang, setLang] = useState<Language>(() => readStoredLanguage());
  const [shellState, setShellState] = useState<ShellState>(
    urlParams.autostart ? 'playing' : 'title'
  );
  const [matchMode, setMatchMode] = useState<MatchMode>('ai');
  const [game, setGame] = useState<GameState>(() => createInitialGame());
  const [selection, setSelection] = useState<SelectionMode | null>(null);
  const [inspectedCardId, setInspectedCardId] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [bestWins, setBestWins] = useState<number>(() => readStoredWins());
  const [graveyardOwner, setGraveyardOwner] = useState<PlayerId | null>(null);
  const [mobileLogOpen, setMobileLogOpen] = useState(false);
  const [tableBgFailed, setTableBgFailed] = useState(false);

  // Online battle-code multiplayer state
  const [onlineModalOpen, setOnlineModalOpen] = useState<boolean>(Boolean(urlParams.roomCode));
  const [onlineRoom, setOnlineRoom] = useState<OnlineRoomView | null>(null);
  const [onlineConnStatus, setOnlineConnStatus] = useState<
    'connecting' | 'connected' | 'reconnecting' | 'disconnected'
  >('disconnected');
  const [onlineError, setOnlineError] = useState<OnlineErrorCode | null>(null);

  // Ephemeral visual combat feedback
  const [activeFx, setActiveFx] = useState<CombatFxEvent[]>([]);
  const [lungingUid, setLungingUid] = useState<string | null>(null);
  const [hitTargets, setHitTargets] = useState<Set<string>>(new Set());
  const [arenaShake, setArenaShake] = useState(false);
  const [noticeBanner, setNoticeBanner] = useState<string | null>(null);

  const fxTimersRef = useRef<number[]>([]);
  const aiTimerRef = useRef<number | null>(null);
  const recordedWinRef = useRef(false);
  const lastOnlineFxIdRef = useRef<number>(0);
  const mpClientRef = useRef<MultiplayerClient | null>(null);

  const t = TRANSLATIONS[lang];

  const handleChangeLang = useCallback((nextLang: Language) => {
    setLang(nextLang);
    saveStoredLanguage(nextLang);
    setNoticeBanner(null);
  }, []);

  // Sync body[data-state] and <html lang> for accessibility and verification
  useEffect(() => {
    document.body.dataset.state = shellState;
  }, [shellState]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const clearTimers = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    for (const tmr of fxTimersRef.current) {
      window.clearTimeout(tmr);
    }
    fxTimersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const triggerCombatFeedback = useCallback((nextState: GameState) => {
    const events = nextState.recentFx;
    if (events.length === 0) return;

    setActiveFx((prev) => [...prev, ...events]);

    const newHits = new Set<string>();
    let attacker: string | null = null;
    let heavy = false;
    let sawHeal = false;
    let sawDamage = false;

    for (const ev of events) {
      if (ev.attackerUid) attacker = ev.attackerUid;
      if (ev.heavy) heavy = true;
      if (ev.kind === 'damage' || ev.kind === 'fatigue') {
        newHits.add(ev.targetKey);
        sawDamage = true;
      }
      if (ev.kind === 'heal') {
        sawHeal = true;
      }
    }

    if (attacker) {
      setLungingUid(attacker);
      const tmr = window.setTimeout(() => setLungingUid(null), 260);
      fxTimersRef.current.push(tmr);
    }

    if (newHits.size > 0) {
      setHitTargets(newHits);
      const tmr = window.setTimeout(() => setHitTargets(new Set()), 280);
      fxTimersRef.current.push(tmr);
    }

    if (heavy) {
      setArenaShake(true);
      const tmr = window.setTimeout(() => setArenaShake(false), 280);
      fxTimersRef.current.push(tmr);
    }

    if (sawDamage) {
      soundFx.playAttack(heavy);
    } else if (sawHeal) {
      soundFx.playHeal();
    }

    const eventIds = new Set(events.map((e) => e.id));
    const clearT = window.setTimeout(() => {
      setActiveFx((prev) => prev.filter((e) => !eventIds.has(e.id)));
    }, 1050);
    fxTimersRef.current.push(clearT);
  }, []);

  const flashNotice = useCallback((msg: string) => {
    setNoticeBanner(msg);
    const tmr = window.setTimeout(() => setNoticeBanner(null), 2200);
    fxTimersRef.current.push(tmr);
  }, []);

  // Watch for match completion -> transition to gameover after a short 450ms beat
  useEffect(() => {
    if (shellState !== 'playing' || game.winner === null) return;

    if (game.winner === 'player' && !recordedWinRef.current) {
      recordedWinRef.current = true;
      setBestWins((prev) => {
        const updated = prev + 1;
        saveStoredWins(updated);
        return updated;
      });
      soundFx.playVictory();
    } else if (game.winner !== 'player' && !recordedWinRef.current) {
      recordedWinRef.current = true;
      soundFx.playDefeat();
    }

    const tmr = window.setTimeout(() => {
      setSelection(null);
      setShellState('gameover');
    }, 450);
    return () => window.clearTimeout(tmr);
  }, [game.winner, shellState]);

  // Initialize single WebSocket multiplayer client for lifetime of App
  useEffect(() => {
    const client = new MultiplayerClient({
      onRoomUpdate: (room) => {
        setOnlineError(null);
        setOnlineRoom(room);

        if (room.game) {
          setMatchMode('online');
          setOnlineModalOpen(false);
          setGame(room.game);
          setSelection(null);

          // Trigger combat FX only for unseen server FX IDs
          const unseenFx = room.game.recentFx.filter((ev) => ev.id > lastOnlineFxIdRef.current);
          if (unseenFx.length > 0) {
            lastOnlineFxIdRef.current = unseenFx[unseenFx.length - 1].id;
            triggerCombatFeedback({ ...room.game, recentFx: unseenFx });
          }

          if (room.status === 'playing' && room.game.winner === null) {
            if (room.game.turn === 1 && room.game.stats.turnsPlayed <= 1) {
              recordedWinRef.current = false;
              lastOnlineFxIdRef.current = 0;
              soundFx.playTurn();
            }
            setShellState((prev) => (prev === 'paused' ? 'paused' : 'playing'));
          }
        }
      },
      onRoomClosed: () => {
        setOnlineRoom(null);
        setMatchMode('ai');
        setSelection(null);
        setGraveyardOwner(null);
        setShellState('title');
        setOnlineModalOpen(false);
      },
      onError: (code) => {
        setOnlineError(code);
        if (code === 'not_your_turn' || code === 'invalid_action') {
          setSelection(null);
        }
      },
      onConnectionChange: (status) => {
        setOnlineConnStatus(status);
      },
    });
    mpClientRef.current = client;
    return () => {
      client.destroy();
      mpClientRef.current = null;
    };
  }, [triggerCombatFeedback]);

  const handleLeaveOnlineRoom = useCallback(() => {
    clearTimers();
    mpClientRef.current?.leaveRoom();
    setOnlineRoom(null);
    setOnlineError(null);
    setOnlineModalOpen(false);
    setMatchMode('ai');
    setSelection(null);
    setGraveyardOwner(null);
    setNoticeBanner(null);
    lastOnlineFxIdRef.current = 0;
    setShellState('title');
    if (window.location.search.includes('room=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [clearTimers]);

  const handleCreateOnlineRoom = useCallback((playerName: string) => {
    setOnlineError(null);
    lastOnlineFxIdRef.current = 0;
    mpClientRef.current?.createRoom(playerName);
  }, []);

  const handleJoinOnlineRoom = useCallback((code: string, playerName: string) => {
    setOnlineError(null);
    lastOnlineFxIdRef.current = 0;
    mpClientRef.current?.joinRoom(code, playerName);
  }, []);

  const handleCancelOnlineWaiting = useCallback(() => {
    mpClientRef.current?.leaveRoom();
    setOnlineRoom(null);
    setOnlineError(null);
  }, []);

  const startNewMatch = useCallback(() => {
    clearTimers();
    mpClientRef.current?.leaveRoom();
    setOnlineRoom(null);
    setOnlineModalOpen(false);
    setMatchMode('ai');
    recordedWinRef.current = false;
    setActiveFx([]);
    setLungingUid(null);
    setHitTargets(new Set());
    setSelection(null);
    setGraveyardOwner(null);
    setNoticeBanner(null);
    setGame(createInitialGame());
    setShellState('playing');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    soundFx.playTurn();
  }, [clearTimers]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundFx.setMuted(next);
      return next;
    });
  }, []);

  const handleEndTurn = useCallback(() => {
    if (shellState !== 'playing' || game.activePlayer !== 'player' || game.winner !== null) {
      return;
    }
    setSelection(null);
    if (matchMode === 'online') {
      soundFx.playTurn();
      mpClientRef.current?.endTurn();
      return;
    }
    const next = endTurn(game);
    setGame(next);
    triggerCombatFeedback(next);
    soundFx.playTurn();
  }, [game, matchMode, shellState, triggerCombatFeedback]);

  // Step-by-step AI opponent execution (650ms cadence — solo AI mode only)
  useEffect(() => {
    if (
      matchMode !== 'ai' ||
      shellState !== 'playing' ||
      game.activePlayer !== 'ai' ||
      game.winner !== null
    ) {
      return;
    }

    aiTimerRef.current = window.setTimeout(() => {
      const action = computeNextAiAction(game);
      let next: GameState;
      if (action.type === 'play_card') {
        const card = game.players.ai.hand.find((c) => c.uid === action.cardUid);
        const def = card ? getCardDef(card.cardId) : null;
        if (def) {
          setInspectedCardId(def.id);
          if (def.type === 'Spell') soundFx.playSpell();
          else soundFx.playCard();
        }
        next = playCard(game, 'ai', action.cardUid, action.target);
      } else if (action.type === 'attack') {
        next = attackTarget(game, 'ai', action.attackerUid, action.target);
      } else {
        soundFx.playTurn();
        next = endTurn(game);
      }
      setGame(next);
      triggerCombatFeedback(next);
    }, 650);

    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }
    };
  }, [game, matchMode, shellState, triggerCombatFeedback]);

  // Unified keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (shellState === 'title') {
        if (onlineModalOpen) {
          if (e.key === 'Escape' && !onlineRoom) {
            setOnlineModalOpen(false);
          }
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startNewMatch();
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (graveyardOwner !== null) {
          setGraveyardOwner(null);
        } else if (selection !== null) {
          setSelection(null);
        } else if (shellState === 'playing') {
          setShellState('paused');
        } else if (shellState === 'paused') {
          setShellState('playing');
        }
        return;
      }

      if (e.key === 'p' || e.key === 'P') {
        if (shellState === 'playing') {
          e.preventDefault();
          setShellState('paused');
        } else if (shellState === 'paused') {
          e.preventDefault();
          setShellState('playing');
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMute();
        return;
      }

      if (
        (e.key === 'r' || e.key === 'R') &&
        matchMode === 'ai' &&
        (shellState === 'playing' || shellState === 'paused')
      ) {
        e.preventDefault();
        startNewMatch();
        return;
      }

      if ((e.key === 'e' || e.key === 'E') && shellState === 'playing' && !graveyardOwner) {
        e.preventDefault();
        handleEndTurn();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    graveyardOwner,
    handleEndTurn,
    handleToggleMute,
    matchMode,
    onlineModalOpen,
    onlineRoom,
    selection,
    shellState,
    startNewMatch,
  ]);

  const isValidTargetRef = useCallback(
    (ref: TargetRef): boolean => {
      if (!selection) return false;
      return selection.targets.some((tgt) => targetsMatch(tgt, ref));
    },
    [selection]
  );

  const commitTarget = useCallback(
    (target: TargetRef) => {
      if (!selection || !isValidTargetRef(target)) return;
      if (matchMode === 'online') {
        if (selection.kind === 'card') {
          const def = getCardDef(selection.cardId);
          if (def.type === 'Spell') soundFx.playSpell();
          else soundFx.playCard();
          mpClientRef.current?.playCard(selection.cardUid, target);
        } else {
          mpClientRef.current?.attack(selection.attackerUid, target);
        }
        setSelection(null);
        return;
      }

      let next: GameState;
      if (selection.kind === 'card') {
        const def = getCardDef(selection.cardId);
        if (def.type === 'Spell') soundFx.playSpell();
        else soundFx.playCard();
        next = playCard(game, 'player', selection.cardUid, target);
      } else {
        next = attackTarget(game, 'player', selection.attackerUid, target);
      }
      setSelection(null);
      setGame(next);
      triggerCombatFeedback(next);
    },
    [game, isValidTargetRef, matchMode, selection, triggerCombatFeedback]
  );

  const handleSelectHandCard = useCallback(
    (cardUid: string, cardId: string) => {
      if (shellState !== 'playing' || game.activePlayer !== 'player' || game.winner !== null) {
        return;
      }
      setInspectedCardId(cardId);
      const check = canPlayCard(game, 'player', cardUid);
      if (!check.playable) {
        const localizedReason = formatPlayableReason(check.reasonCode, lang);
        flashNotice(localizedReason ?? t.noticeCannotPlay);
        return;
      }

      const def = getCardDef(cardId);
      if (def.targetRequirement === 'none') {
        setSelection(null);
        if (def.type === 'Spell') soundFx.playSpell();
        else soundFx.playCard();
        if (matchMode === 'online') {
          mpClientRef.current?.playCard(cardUid);
          return;
        }
        const next = playCard(game, 'player', cardUid);
        setGame(next);
        triggerCombatFeedback(next);
        return;
      }

      if (selection?.kind === 'card' && selection.cardUid === cardUid) {
        setSelection(null);
        return;
      }

      const targets = getValidCardTargets(game, 'player', cardId);
      soundFx.playSelect();
      setSelection({ kind: 'card', cardUid, cardId, targets });
    },
    [flashNotice, game, lang, matchMode, selection, shellState, t.noticeCannotPlay, triggerCombatFeedback]
  );

  const handleMinionClick = useCallback(
    (owner: PlayerId, uid: string) => {
      if (shellState !== 'playing' || game.winner !== null) return;
      const targetRef: TargetRef = { kind: 'minion', owner, uid };

      if (selection && isValidTargetRef(targetRef)) {
        commitTarget(targetRef);
        return;
      }

      if (game.activePlayer !== 'player') return;

      if (owner === 'player') {
        const minion = game.players.player.board.find((m) => m.uid === uid);
        if (!minion) return;
        setInspectedCardId(minion.cardId);
        const mName = getCardText(minion.cardId, lang).name;

        if (!isMinionReadyToAttack(game, minion)) {
          if (minion.summoningSickness) {
            flashNotice(t.noticeSickness(mName));
          } else if (minion.hasAttacked) {
            flashNotice(t.noticeAlreadyAttacked(mName));
          } else if (minion.attack <= 0) {
            flashNotice(t.noticeZeroAttack(mName));
          }
          return;
        }

        if (selection?.kind === 'attack' && selection.attackerUid === uid) {
          setSelection(null);
          return;
        }

        const targets = getValidAttackTargets(game, 'player');
        soundFx.playSelect();
        setSelection({
          kind: 'attack',
          attackerUid: uid,
          attackerCardId: minion.cardId,
          targets,
        });
      }
    },
    [commitTarget, flashNotice, game, isValidTargetRef, lang, selection, shellState, t]
  );

  const handleHeroTargetClick = useCallback(
    (owner: PlayerId) => {
      const ref: TargetRef = { kind: 'hero', owner };
      if (selection && isValidTargetRef(ref)) {
        commitTarget(ref);
      }
    },
    [commitTarget, isValidTargetRef, selection]
  );

  const handleExportHtml = useCallback(() => {
    downloadStandaloneHtml(lang);
  }, [lang]);

  if (shellState === 'title') {
    return (
      <>
        <TitleScreen
          lang={lang}
          onChangeLang={handleChangeLang}
          onStart={startNewMatch}
          onOpenOnline={() => {
            setOnlineError(null);
            setOnlineModalOpen(true);
          }}
          onExportHtml={handleExportHtml}
          bestWins={bestWins}
        />
        {onlineModalOpen && (
          <OnlineLobbyModal
            lang={lang}
            initialCode={urlParams.roomCode}
            waitingRoom={onlineRoom}
            connecting={onlineConnStatus === 'connecting'}
            errorCode={onlineError}
            onCreateRoom={handleCreateOnlineRoom}
            onJoinRoom={handleJoinOnlineRoom}
            onCancelWaiting={handleCancelOnlineWaiting}
            onClose={() => {
              setOnlineModalOpen(false);
              setOnlineError(null);
            }}
          />
        )}
      </>
    );
  }

  const isOnline = matchMode === 'online' && onlineRoom !== null;
  const playerState = game.players.player;
  const aiState = game.players.ai;
  const isPlayerTurn = game.activePlayer === 'player' && game.winner === null;
  const playerHasActions = isPlayerTurn && hasAnyPlayableAction(game, 'player');
  const aiHasTaunt = aiState.board.some((m) => m.keywords.includes('Taunt'));

  const heroNames: Record<PlayerId, string> | undefined = isOnline
    ? {
        player: onlineRoom.myName,
        ai: onlineRoom.opponentName ?? t.onlineOpponentTitle,
      }
    : undefined;

  const opponentDisplayName = isOnline
    ? (onlineRoom.opponentName ?? t.onlineOpponentTitle)
    : t.heroName.ai;

  const promptMessage = (() => {
    if (isOnline && onlineConnStatus === 'reconnecting') {
      return t.onlineReconnecting;
    }
    if (isOnline && !onlineRoom.opponentConnected && game.winner === null) {
      return t.onlineOpponentReconnecting;
    }
    if (noticeBanner) return noticeBanner;
    if (selection?.kind === 'card') {
      const cText = getCardText(selection.cardId, lang);
      return t.promptCardTarget(cText.name, cText.description);
    }
    if (selection?.kind === 'attack') {
      const aName = getCardText(selection.attackerCardId, lang).name;
      return aiHasTaunt
        ? t.promptAttackTaunt(aName)
        : t.promptAttackAny(aName, opponentDisplayName);
    }
    if (!isPlayerTurn && game.winner === null) {
      return isOnline ? t.onlineOpponentThinking(opponentDisplayName) : t.promptAiThinking;
    }
    if (!playerHasActions && isPlayerTurn) {
      return t.promptNoActions;
    }
    return t.promptDefault;
  })();

  return (
    <div
      className={[
        'relative flex h-[100dvh] w-full overflow-hidden bg-[#0a0d13] text-[#f3efe6]',
        arenaShake ? 'animate-arena-shake' : '',
      ].join(' ')}
      onContextMenu={(e) => {
        if (selection) {
          e.preventDefault();
          setSelection(null);
        }
      }}
    >
      {/* Main Tabletop Arena */}
      <main className="relative flex-1 flex flex-col justify-between min-w-0 h-full overflow-y-auto lg:overflow-hidden">
        {/* Textured Dark Tabletop Backdrop */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          {!tableBgFailed ? (
            <img
              src={ASSETS.arenaTable}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setTableBgFailed(true)}
              className="w-full h-full object-cover opacity-22"
            />
          ) : null}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(18,25,38,0.35)_0%,rgba(9,12,18,0.92)_78%)]" />
        </div>

        <div className="relative z-10 flex flex-col justify-between min-h-full lg:h-full px-3 sm:px-6 pt-2.5 pb-5 lg:py-3 gap-2">
          {/* TOP ZONE: AI Opponent Hero + AI Face-Down Hand */}
          <section
            aria-label={t.heroTitle.ai}
            className="rounded-xl bg-[#101520]/88 border border-slate-800/90 px-3 sm:px-3.5 py-2 flex flex-col gap-1.5"
          >
            <HeroPanel
              player={aiState}
              lang={lang}
              displayNameOverride={isOnline ? opponentDisplayName : undefined}
              displayTitleOverride={isOnline ? t.onlineOpponentTitle : undefined}
              isActiveTurn={game.activePlayer === 'ai'}
              isValidTarget={isValidTargetRef({ kind: 'hero', owner: 'ai' })}
              isHit={hitTargets.has('hero-ai')}
              fxList={activeFx.filter((f) => f.targetKey === 'hero-ai')}
              onTargetClick={() => handleHeroTargetClick('ai')}
              onOpenGraveyard={() => setGraveyardOwner('ai')}
            />

            {/* Opponent Face-Down Hand Strip */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-800/70">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400">{t.opponentHand}</span>
                <span
                  data-testid="ai-hand-count"
                  className="font-mono-num text-xs font-bold text-slate-200"
                >
                  {aiState.hand.length}/{GAME_CONSTANTS.MAX_HAND_SIZE}
                </span>
              </div>
              <div className="flex items-center gap-1" aria-hidden="true">
                {aiState.hand.map((c) => (
                  <div
                    key={c.uid}
                    className="w-5 h-7 sm:w-6 sm:h-8 rounded-[4px] bg-gradient-to-br from-[#242e42] to-[#111722] border border-slate-600/80 flex items-center justify-center shadow-sm"
                  >
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rotate-45 bg-amber-500/60" />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* UPPER BATTLEFIELD: AI Minions (Max 5) */}
          <section
            aria-label={t.enemyBattlefieldEmpty}
            data-testid="ai-board"
            className="flex-1 min-h-[168px] lg:max-h-[188px] rounded-xl bg-[#0d121c]/65 border border-slate-800/70 px-3 py-3.5 flex items-center justify-center gap-2.5 sm:gap-3.5 overflow-x-auto"
          >
            {aiState.board.length === 0 ? (
              <div className="text-xs text-slate-500 font-medium select-none">
                {t.enemyBattlefieldEmpty}
              </div>
            ) : (
              aiState.board.map((m) => (
                <BoardMinionCard
                  key={m.uid}
                  minion={m}
                  lang={lang}
                  readyToAttack={false}
                  selectedAsAttacker={false}
                  isValidTarget={isValidTargetRef({ kind: 'minion', owner: 'ai', uid: m.uid })}
                  isLunging={lungingUid === m.uid}
                  isHit={hitTargets.has(m.uid)}
                  fxList={activeFx.filter((f) => f.targetKey === m.uid)}
                  onClick={() => handleMinionClick('ai', m.uid)}
                  onInspect={setInspectedCardId}
                />
              ))
            )}
          </section>

          {/* CENTER ARENA DIVIDER: Turn Prompt + Mobile Language/Log + Cancel + End Turn */}
          <section className="flex flex-wrap items-center justify-between gap-2 px-1 py-0.5">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <AshcrownEmblem className="w-6 h-6 shrink-0 hidden sm:block" />
              <div className="flex items-center gap-2 min-w-0">
                <span
                  data-testid="turn-indicator"
                  className="font-mono-num text-xs font-bold text-amber-300 shrink-0 whitespace-nowrap"
                >
                  {t.turnLabel(game.turn)}
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-slate-600">·</span>
                <p
                  data-testid="status-prompt"
                  className={[
                    'hidden sm:block text-xs sm:text-[13px] truncate',
                    selection || noticeBanner ? 'text-amber-200 font-semibold' : 'text-slate-300',
                  ].join(' ')}
                >
                  {promptMessage}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="lg:hidden">
                <LanguageSwitcher lang={lang} onChange={handleChangeLang} compact align="right" />
              </div>

              <button
                type="button"
                onClick={() => setMobileLogOpen(true)}
                aria-label={t.battleLog}
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-700 bg-[#171e2d] text-xs font-semibold text-slate-200 whitespace-nowrap"
              >
                <ScrollText className="w-3.5 h-3.5 text-amber-300" />
                <span>{t.logBtn}</span>
              </button>

              {selection && (
                <button
                  type="button"
                  onClick={() => setSelection(null)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-600 bg-[#182030] hover:bg-[#222d42] text-xs font-semibold text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t.cancel}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleEndTurn}
                disabled={!isPlayerTurn}
                data-testid="end-turn-btn"
                className={[
                  'px-5 py-2 rounded-lg font-display text-xs sm:text-sm font-extrabold tracking-wide transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300',
                  !isPlayerTurn
                    ? 'bg-slate-800/80 border border-slate-700 text-slate-400 cursor-not-allowed'
                    : !playerHasActions
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-[#051a0f] shadow-[0_0_20px_rgba(34,197,94,0.45)] cursor-pointer'
                      : 'bg-amber-500 hover:bg-amber-400 text-[#140e05] shadow-[0_0_16px_rgba(245,158,11,0.3)] cursor-pointer',
                ].join(' ')}
              >
                {isPlayerTurn ? t.endTurn : isOnline ? t.onlineOpponentTurnBtn : t.aiTurnBtn}
              </button>
            </div>
          </section>

          {/* LOWER BATTLEFIELD: Player Minions (Max 5) */}
          <section
            aria-label={t.yourBattlefieldEmpty}
            data-testid="player-board"
            className="flex-1 min-h-[168px] lg:max-h-[188px] rounded-xl bg-[#0d121c]/65 border border-slate-800/70 px-3 py-3.5 flex items-center justify-center gap-2.5 sm:gap-3.5 overflow-x-auto"
          >
            {playerState.board.length === 0 ? (
              <div className="text-xs text-slate-500 font-medium select-none">
                {t.yourBattlefieldEmpty}
              </div>
            ) : (
              playerState.board.map((m) => (
                <BoardMinionCard
                  key={m.uid}
                  minion={m}
                  lang={lang}
                  readyToAttack={isMinionReadyToAttack(game, m)}
                  selectedAsAttacker={
                    selection?.kind === 'attack' && selection.attackerUid === m.uid
                  }
                  isValidTarget={isValidTargetRef({
                    kind: 'minion',
                    owner: 'player',
                    uid: m.uid,
                  })}
                  isLunging={lungingUid === m.uid}
                  isHit={hitTargets.has(m.uid)}
                  fxList={activeFx.filter((f) => f.targetKey === m.uid)}
                  onClick={() => handleMinionClick('player', m.uid)}
                  onInspect={setInspectedCardId}
                />
              ))
            )}
          </section>

          {/* BOTTOM ZONE: Player Hero Strip + Player Hand */}
          <section
            aria-label={t.heroTitle.player}
            className="rounded-xl bg-[#101520]/92 border border-slate-800/90 px-3 sm:px-3.5 pt-2 pb-2.5 flex flex-col gap-1.5"
          >
            <HeroPanel
              player={playerState}
              lang={lang}
              displayNameOverride={isOnline ? onlineRoom.myName : undefined}
              isActiveTurn={game.activePlayer === 'player'}
              isValidTarget={isValidTargetRef({ kind: 'hero', owner: 'player' })}
              isHit={hitTargets.has('hero-player')}
              fxList={activeFx.filter((f) => f.targetKey === 'hero-player')}
              onTargetClick={() => handleHeroTargetClick('player')}
              onOpenGraveyard={() => setGraveyardOwner('player')}
            />

            {/* Player Hand Row */}
            <div className="pt-1 border-t border-slate-800/75">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] text-slate-400">
                  {t.yourHand}{' '}
                  <span
                    data-testid="player-hand-count"
                    className="font-mono-num font-bold text-slate-200 ml-1"
                  >
                    {playerState.hand.length}/{GAME_CONSTANTS.MAX_HAND_SIZE}
                  </span>
                </span>
                <span className="text-[11px] text-slate-400">
                  {t.boardCount} {playerState.board.length}/{GAME_CONSTANTS.MAX_BOARD_SIZE}
                </span>
              </div>

              <div
                data-testid="player-hand"
                className="flex items-end justify-start sm:justify-center gap-2.5 overflow-x-auto tcg-scroll pt-3.5 pb-1.5 px-3.5 min-h-[196px] sm:min-h-[208px]"
              >
                {playerState.hand.length === 0 ? (
                  <div className="self-center text-xs text-slate-500">
                    {t.handEmpty}
                  </div>
                ) : (
                  playerState.hand.map((card) => {
                    const check = canPlayCard(game, 'player', card.uid);
                    return (
                      <HandCard
                        key={card.uid}
                        card={card}
                        lang={lang}
                        playable={check.playable}
                        reason={formatPlayableReason(check.reasonCode, lang)}
                        selected={selection?.kind === 'card' && selection.cardUid === card.uid}
                        onSelect={() => handleSelectHandCard(card.uid, card.cardId)}
                        onInspect={setInspectedCardId}
                      />
                    );
                  })
                )}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Right Docked Battle Log & Inspector Sidebar (Desktop) */}
      <BattleLogSidebar
        lang={lang}
        onChangeLang={handleChangeLang}
        turn={game.turn}
        activePlayer={game.activePlayer}
        log={game.log}
        inspectedCardId={inspectedCardId}
        muted={muted}
        onToggleMute={handleToggleMute}
        onPause={() => setShellState('paused')}
        onRestart={startNewMatch}
        onlineInfo={
          isOnline && heroNames
            ? {
                roomCode: onlineRoom.code,
                opponentConnected: onlineRoom.opponentConnected,
                heroNames,
              }
            : undefined
        }
      />

      {/* Mobile Slide-Over Battle Log Drawer */}
      {mobileLogOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileLogOpen(false)}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <BattleLogSidebar
              lang={lang}
              onChangeLang={handleChangeLang}
              turn={game.turn}
              activePlayer={game.activePlayer}
              log={game.log}
              inspectedCardId={inspectedCardId}
              muted={muted}
              onToggleMute={handleToggleMute}
              onPause={() => {
                setMobileLogOpen(false);
                setShellState('paused');
              }}
              onRestart={() => {
                setMobileLogOpen(false);
                startNewMatch();
              }}
              mobileOpen
              onCloseMobile={() => setMobileLogOpen(false)}
              onlineInfo={
                isOnline && heroNames
                  ? {
                      roomCode: onlineRoom.code,
                      opponentConnected: onlineRoom.opponentConnected,
                      heroNames,
                    }
                  : undefined
              }
            />
          </div>
        </div>
      )}

      {/* Modals */}
      {shellState === 'paused' && (
        <PauseModal
          lang={lang}
          onChangeLang={handleChangeLang}
          onResume={() => setShellState('playing')}
          onRestart={startNewMatch}
          onExportHtml={handleExportHtml}
          onTitle={() => {
            clearTimers();
            setSelection(null);
            setShellState('title');
          }}
          isOnline={isOnline}
          onSurrender={
            isOnline
              ? () => {
                  setShellState('playing');
                  mpClientRef.current?.surrender();
                }
              : undefined
          }
          onLeaveRoom={isOnline ? handleLeaveOnlineRoom : undefined}
        />
      )}

      {shellState === 'gameover' && game.winner && (
        <GameOverModal
          lang={lang}
          winner={game.winner}
          stats={game.stats}
          playerHp={playerState.hp}
          aiHp={aiState.hp}
          onNewGame={isOnline ? () => mpClientRef.current?.requestRematch() : startNewMatch}
          onTitle={
            isOnline
              ? handleLeaveOnlineRoom
              : () => {
                  clearTimers();
                  setSelection(null);
                  setShellState('title');
                }
          }
          onlineInfo={
            isOnline
              ? {
                  opponentName: opponentDisplayName,
                  rematchRequestedByMe: onlineRoom.rematchRequestedByMe,
                  rematchRequestedByOpponent: onlineRoom.rematchRequestedByOpponent,
                  opponentConnected: onlineRoom.opponentConnected,
                }
              : undefined
          }
        />
      )}

      {graveyardOwner && (
        <GraveyardModal
          lang={lang}
          ownerId={graveyardOwner}
          ownerNameOverride={heroNames?.[graveyardOwner]}
          cards={game.players[graveyardOwner].graveyard}
          onClose={() => setGraveyardOwner(null)}
        />
      )}
    </div>
  );
}
