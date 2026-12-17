import { Keyword, LogEntry, PlayerId } from './types';

export type Language = 'en' | 'zh-TW' | 'zh-CN';

export const LANGUAGE_OPTIONS: Array<{ code: Language; label: string; shortLabel: string }> = [
  { code: 'en', label: 'English', shortLabel: 'EN' },
  { code: 'zh-TW', label: '繁體中文', shortLabel: '繁中' },
  { code: 'zh-CN', label: '简体中文', shortLabel: '简中' },
];

const LANG_STORAGE_KEY = 'ashcrown_lang_v1';

export function readStoredLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'zh-TW' || saved === 'zh-CN') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

export function saveStoredLanguage(lang: Language): void {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

export interface CardText {
  name: string;
  description: string;
}

export interface TranslationPack {
  appTitle: string;
  titleSubtitle: string;
  titleSpecHp: string;
  titleSpecDecks: string;
  titleSpecKeywords: string;
  titleTagline: string;
  victoriesSingular: string;
  victoriesPlural: string;
  startMatch: string;
  exportHtml: string;
  hintPlay: string;
  hintAttack: string;
  hintEndTurn: string;
  hintPause: string;
  hintStart: string;
  heroName: Record<PlayerId, string>;
  heroTitle: Record<PlayerId, string>;
  cardTypes: { Minion: string; Spell: string };
  keywords: Record<Keyword, string>;
  tauntBadge: string;
  tauntTooltip: string;
  sleepTooltip: string;
  readyBadge: string;
  readyTooltip: string;
  targetBadge: string;
  endTurnHealTag: string;
  statusExhausted: string;
  statusResting: string;
  spellInstant: string;
  spellTargeted: string;
  spellSchool: string;
  deck: string;
  grave: string;
  opponentHand: string;
  yourHand: string;
  boardCount: string;
  enemyBattlefieldEmpty: string;
  yourBattlefieldEmpty: string;
  handEmpty: string;
  turnLabel: (turn: number) => string;
  yourTurnShort: string;
  aiTurnShort: string;
  endTurn: string;
  aiTurnBtn: string;
  cancel: string;
  logBtn: string;
  battleLog: string;
  cardInspector: string;
  inspectorHint: string;
  promptDefault: string;
  promptNoActions: string;
  promptAiThinking: string;
  promptCardTarget: (name: string, desc: string) => string;
  promptAttackTaunt: (name: string) => string;
  promptAttackAny: (name: string, aiName: string) => string;
  noticeCannotPlay: string;
  noticeSickness: (name: string) => string;
  noticeAlreadyAttacked: (name: string) => string;
  noticeZeroAttack: (name: string) => string;
  reasonMatchOver: string;
  reasonNotYourTurn: string;
  reasonNotInHand: string;
  reasonNeedMana: (cost: number) => string;
  reasonBoardFull: string;
  muteLabel: string;
  unmuteLabel: string;
  pauseLabel: string;
  restartLabel: string;
  languageLabel: string;
  pauseTitle: string;
  pauseSubtitle: string;
  resumeMatch: string;
  restartMatch: string;
  returnTitle: string;
  victoryTitle: string;
  victorySub: string;
  drawTitle: string;
  drawSub: string;
  defeatTitle: string;
  defeatSub: string;
  statRounds: string;
  statHeroDmg: string;
  statFoesSlain: string;
  yourHpLabel: string;
  cardsPlayedLabel: string;
  aiHpLabel: string;
  newGame: string;
  titleBtn: string;
  graveyardTitle: (ownerName: string) => string;
  graveyardCount: (count: number) => string;
  graveyardEmpty: string;
  fxFatigue: (dmg: number) => string;
  fxBurned: (cardName: string) => string;
  fxFullHp: string;
  fxGainMana: (amount: number) => string;
  onlinePvp: string;
  onlineTitle: string;
  onlineSubtitle: string;
  onlineYourName: string;
  onlineNamePlaceholder: string;
  onlineCreateTab: string;
  onlineJoinTab: string;
  onlineCreateBtn: string;
  onlineCreating: string;
  onlineJoinBtn: string;
  onlineJoining: string;
  onlineBattleCode: string;
  onlineCodePlaceholder: string;
  onlineCopyCode: string;
  onlineCopyLink: string;
  onlineCopied: string;
  onlineWaitingHint: string;
  onlineCancelRoom: string;
  onlineOpponentTitle: string;
  onlineOpponentTurnBtn: string;
  onlineOpponentTurnShort: string;
  onlineOpponentThinking: (name: string) => string;
  onlineRoomCodeLabel: string;
  onlineReconnecting: string;
  onlineOpponentReconnecting: string;
  onlineSurrender: string;
  onlineLeaveRoom: string;
  onlineRematch: string;
  onlineRematchWaiting: string;
  onlineRematchPrompt: string;
  onlineVictorySub: (oppName: string) => string;
  onlineDefeatSub: (oppName: string) => string;
  onlineOpponentHpLabel: string;
  onlineErrInvalidCode: string;
  onlineErrNotFound: string;
  onlineErrRoomFull: string;
  onlineErrCapacity: string;
  onlineErrNotYourTurn: string;
  onlineErrGeneric: string;
  onlineRoomClosed: string;
  cards: Record<string, CardText>;
}

export const TRANSLATIONS: Record<Language, TranslationPack> = {
  en: {
    appTitle: 'ASHCROWN',
    titleSubtitle: 'Tactical Dark-Fantasy Card Arena',
    titleSpecHp: '20 HP',
    titleSpecDecks: '20-Card Decks',
    titleSpecKeywords: 'Taunt, Charge, Battlecry & Deathrattle',
    titleTagline:
      'Outmaneuver Archon Malakor across a five-slot battlefield. Manage ascending mana crystals, break through Taunt guardians, and strike before fatigue claims your deck.',
    victoriesSingular: 'Victory',
    victoriesPlural: 'Victories',
    startMatch: 'Start Match',
    exportHtml: 'Export Standalone HTML',
    hintPlay: 'Click Card to Play',
    hintAttack: 'Click Ready Minion to Attack',
    hintEndTurn: 'E End Turn',
    hintPause: 'P Pause',
    hintStart: 'Enter Start',
    heroName: { player: 'Warden Kael', ai: 'Archon Malakor' },
    heroTitle: { player: 'You', ai: 'AI Opponent' },
    cardTypes: { Minion: 'Minion', Spell: 'Spell' },
    keywords: {
      Taunt: 'Taunt',
      Charge: 'Charge',
      Battlecry: 'Battlecry',
      Deathrattle: 'Deathrattle',
    },
    tauntBadge: 'TAUNT',
    tauntTooltip: 'Taunt — Must be attacked first',
    sleepTooltip: 'Summoning Sickness — Ready next turn',
    readyBadge: 'ATK',
    readyTooltip: 'Ready to attack',
    targetBadge: 'TARGET',
    endTurnHealTag: 'End: +2 HP',
    statusExhausted: 'Exhausted',
    statusResting: 'Resting',
    spellInstant: 'Instant',
    spellTargeted: 'Targeted',
    spellSchool: 'Arcane',
    deck: 'Deck',
    grave: 'Grave',
    opponentHand: 'Opponent Hand',
    yourHand: 'Your Hand',
    boardCount: 'Board',
    enemyBattlefieldEmpty: 'Enemy Battlefield · 0/5 Minions',
    yourBattlefieldEmpty: 'Your Battlefield · 0/5 Minions',
    handEmpty: 'Your hand is empty.',
    turnLabel: (t) => `Turn ${t}`,
    yourTurnShort: 'Your Turn',
    aiTurnShort: 'AI Turn',
    endTurn: 'End Turn',
    aiTurnBtn: 'AI Turn...',
    cancel: 'Cancel',
    logBtn: 'Log',
    battleLog: 'Battle Log',
    cardInspector: 'Card Inspector',
    inspectorHint:
      'Hover or focus any card in your hand or on the battlefield to inspect its stats and keywords.',
    promptDefault: 'Play a glowing card from your hand or command a ready green minion.',
    promptNoActions: 'No playable moves remaining — press End Turn (E).',
    promptAiThinking: 'Archon Malakor is making a move...',
    promptCardTarget: (name, desc) => `Choose a target for ${name} (${desc})`,
    promptAttackTaunt: (name) => `Choose an enemy Taunt minion for ${name} to attack.`,
    promptAttackAny: (name, aiName) => `Choose an enemy minion or ${aiName} for ${name} to attack.`,
    noticeCannotPlay: 'Cannot play this card right now.',
    noticeSickness: (name) => `${name} has Summoning Sickness — ready next turn.`,
    noticeAlreadyAttacked: (name) => `${name} has already attacked this turn.`,
    noticeZeroAttack: (name) => `${name} has 0 Attack and cannot initiate combat.`,
    reasonMatchOver: 'Match is over.',
    reasonNotYourTurn: 'Not your turn.',
    reasonNotInHand: 'Card not in hand.',
    reasonNeedMana: (cost) => `Requires ${cost} Mana.`,
    reasonBoardFull: 'Board is full (max 5 minions).',
    muteLabel: 'Mute audio (M)',
    unmuteLabel: 'Unmute audio (M)',
    pauseLabel: 'Pause match (P)',
    restartLabel: 'Restart match (R)',
    languageLabel: 'Language',
    pauseTitle: 'Match Paused',
    pauseSubtitle: 'Battlefield timers are halted.',
    resumeMatch: 'Resume Match',
    restartMatch: 'Restart Match',
    returnTitle: 'Return to Title',
    victoryTitle: 'Victory',
    victorySub: 'Archon Malakor has fallen. The obsidian arena is yours.',
    drawTitle: 'Mutual Ruin',
    drawSub: 'Both commanders fell on the same strike.',
    defeatTitle: 'Defeat',
    defeatSub: 'Warden Kael was overwhelmed. Regroup and challenge the Archon again.',
    statRounds: 'Rounds',
    statHeroDmg: 'Hero Dmg',
    statFoesSlain: 'Foes Slain',
    yourHpLabel: 'Your HP',
    cardsPlayedLabel: 'Cards Played',
    aiHpLabel: 'AI HP',
    newGame: 'New Game',
    titleBtn: 'Title',
    graveyardTitle: (owner) => `${owner}'s Graveyard`,
    graveyardCount: (n) => `${n} ${n === 1 ? 'card' : 'cards'} destroyed or cast`,
    graveyardEmpty: 'No cards in this graveyard yet.',
    fxFatigue: (d) => `FATIGUE -${d}`,
    fxBurned: (name) => `BURNED ${name}`,
    fxFullHp: 'FULL HP',
    fxGainMana: (a) => `+${a} MANA`,
    onlinePvp: 'Online PvP',
    onlineTitle: 'Online Battle Room',
    onlineSubtitle: 'Challenge a friend in real time using a 6-character battle code.',
    onlineYourName: 'Commander Name',
    onlineNamePlaceholder: 'Warden Kael',
    onlineCreateTab: 'Create Room',
    onlineJoinTab: 'Join by Code',
    onlineCreateBtn: 'Generate Battle Code',
    onlineCreating: 'Creating room...',
    onlineJoinBtn: 'Join Battle',
    onlineJoining: 'Joining...',
    onlineBattleCode: 'Battle Code',
    onlineCodePlaceholder: 'e.g. K7M9P2',
    onlineCopyCode: 'Copy Code',
    onlineCopyLink: 'Copy Invite Link',
    onlineCopied: 'Copied!',
    onlineWaitingHint: 'Share this battle code with your opponent. The match begins automatically when they join.',
    onlineCancelRoom: 'Cancel Room',
    onlineOpponentTitle: 'Online Opponent',
    onlineOpponentTurnBtn: 'Opponent Turn...',
    onlineOpponentTurnShort: 'Opponent Turn',
    onlineOpponentThinking: (name) => `${name} is taking their turn...`,
    onlineRoomCodeLabel: 'Room',
    onlineReconnecting: 'Reconnecting to match...',
    onlineOpponentReconnecting: 'Opponent reconnecting...',
    onlineSurrender: 'Surrender',
    onlineLeaveRoom: 'Leave Room',
    onlineRematch: 'Request Rematch',
    onlineRematchWaiting: 'Waiting for opponent...',
    onlineRematchPrompt: 'Opponent wants a rematch — click to accept!',
    onlineVictorySub: (opp) => `You outmaneuvered ${opp} and claimed the obsidian arena.`,
    onlineDefeatSub: (opp) => `${opp} claimed victory this round. Request a rematch to swap turn order.`,
    onlineOpponentHpLabel: 'Opp HP',
    onlineErrInvalidCode: 'Enter a valid 6-character battle code.',
    onlineErrNotFound: 'No active room found for that battle code.',
    onlineErrRoomFull: 'That battle room already has two players.',
    onlineErrCapacity: 'Server room limit reached. Please try again shortly.',
    onlineErrNotYourTurn: 'Wait for your turn before acting.',
    onlineErrGeneric: 'Could not complete online action. Please try again.',
    onlineRoomClosed: 'The battle room was closed.',
    cards: {
      goblin_scout: { name: 'Goblin Scout', description: 'Charge. Can attack immediately.' },
      shieldbearer: { name: 'Shieldbearer', description: 'Taunt. Enemies must attack this minion first.' },
      arcane_bolt: { name: 'Arcane Bolt', description: 'Deal 2 damage to any target.' },
      field_medic: { name: 'Field Medic', description: 'Battlecry: Restore 3 HP to your Hero.' },
      loot_hoarder: { name: 'Loot Hoarder', description: 'Deathrattle: Draw 1 card.' },
      flame_imp: { name: 'Flame Imp', description: 'Battlecry: Deal 2 damage to your own Hero.' },
      ironfur_grizzly: { name: 'Ironfur Grizzly', description: 'Taunt. Stalwart frontline guardian.' },
      ember_archer: { name: 'Ember Archer', description: 'Battlecry: Deal 2 damage to an enemy.' },
      arcane_scholar: { name: 'Arcane Scholar', description: 'Battlecry: Draw 1 card.' },
      fireball: { name: 'Fireball', description: 'Deal 6 damage to any target.' },
      pack_leader: { name: 'Pack Leader', description: 'Battlecry: Summon two 1/1 Wolf tokens.' },
      bone_sentinel: { name: 'Bone Sentinel', description: 'Taunt. Deathrattle: Summon a 1/1 Skeleton.' },
      sunfire_cleric: { name: 'Sunfire Cleric', description: 'End of Turn: Restore 2 HP to your Hero.' },
      boulderfist_ogre: { name: 'Boulderfist Ogre', description: 'Towering brute with crushing stats.' },
      mana_crystal: { name: 'Mana Crystal', description: 'Gain +1 temporary Mana this turn only.' },
      wolf_token: { name: 'Timber Wolf', description: 'Pack token minion.' },
      skeleton_token: { name: 'Risen Skeleton', description: 'Undead token minion.' },
    },
  },
  'zh-TW': {
    appTitle: '燼冠對決',
    titleSubtitle: '暗黑奇幻戰術卡牌競技場',
    titleSpecHp: '20 生命值',
    titleSpecDecks: '20 張構築牌組',
    titleSpecKeywords: '嘲諷、衝鋒、戰吼與亡語',
    titleTagline:
      '在五格戰場上智取執政官馬拉科。掌控逐回合增長的法力水晶，突破嘲諷防線，在疲勞吞噬牌庫之前擊潰對手。',
    victoriesSingular: '勝場',
    victoriesPlural: '勝場',
    startMatch: '開始對戰',
    exportHtml: '匯出單檔 HTML',
    hintPlay: '點擊手牌出牌',
    hintAttack: '點擊綠框手下發動攻擊',
    hintEndTurn: 'E 結束回合',
    hintPause: 'P 暫停',
    hintStart: 'Enter 開始',
    heroName: { player: '守望者凱爾', ai: '執政官馬拉科' },
    heroTitle: { player: '玩家', ai: 'AI 對手' },
    cardTypes: { Minion: '手下', Spell: '法術' },
    keywords: {
      Taunt: '嘲諷',
      Charge: '衝鋒',
      Battlecry: '戰吼',
      Deathrattle: '亡語',
    },
    tauntBadge: '嘲諷',
    tauntTooltip: '嘲諷 — 敵人必須優先攻擊此手下',
    sleepTooltip: '召喚失調 — 下個回合才可攻擊',
    readyBadge: '可攻',
    readyTooltip: '準備就緒，可發動攻擊',
    targetBadge: '目標',
    endTurnHealTag: '回合結束：+2 生命',
    statusExhausted: '已攻擊',
    statusResting: '休整中',
    spellInstant: '瞬發',
    spellTargeted: '指定目標',
    spellSchool: '秘法',
    deck: '牌庫',
    grave: '墓地',
    opponentHand: '對手手牌',
    yourHand: '你的手牌',
    boardCount: '戰場',
    enemyBattlefieldEmpty: '敵方戰場 · 0/5 手下',
    yourBattlefieldEmpty: '我方戰場 · 0/5 手下',
    handEmpty: '你的手牌已空。',
    turnLabel: (t) => `第 ${t} 回合`,
    yourTurnShort: '你的回合',
    aiTurnShort: 'AI 回合',
    endTurn: '結束回合',
    aiTurnBtn: 'AI 思考中...',
    cancel: '取消',
    logBtn: '戰報',
    battleLog: '戰鬥紀錄',
    cardInspector: '卡牌詳情',
    inspectorHint: '將游標移至或選取手牌與戰場上的卡牌，即可檢視詳細數值與關鍵字。',
    promptDefault: '點擊發光手牌出牌，或指揮綠色邊框手下發動攻擊。',
    promptNoActions: '本回合已無可執行的行動 — 請點擊「結束回合」(E)。',
    promptAiThinking: '執政官馬拉科正在採取行動...',
    promptCardTarget: (name, desc) => `請為「${name}」選擇目標（${desc}）`,
    promptAttackTaunt: (name) => `請為「${name}」選擇一名敵方嘲諷手下作為攻擊目標。`,
    promptAttackAny: (name, aiName) => `請為「${name}」選擇敵方手下或${aiName}發動攻擊。`,
    noticeCannotPlay: '目前無法打出這張牌。',
    noticeSickness: (name) => `${name} 正處於召喚失調狀態，下個回合才可攻擊。`,
    noticeAlreadyAttacked: (name) => `${name} 本回合已經攻擊過了。`,
    noticeZeroAttack: (name) => `${name} 的攻擊力為 0，無法發動攻擊。`,
    reasonMatchOver: '對戰已經結束。',
    reasonNotYourTurn: '現在不是你的回合。',
    reasonNotInHand: '手牌中找不到這張牌。',
    reasonNeedMana: (cost) => `需要 ${cost} 點法力值。`,
    reasonBoardFull: '戰場已滿（最多 5 名手下）。',
    muteLabel: '靜音 (M)',
    unmuteLabel: '取消靜音 (M)',
    pauseLabel: '暫停對戰 (P)',
    restartLabel: '重新開始 (R)',
    languageLabel: '語言切換',
    pauseTitle: '對戰已暫停',
    pauseSubtitle: '戰場計時器已暫停運作。',
    resumeMatch: '繼續對戰',
    restartMatch: '重新開始',
    returnTitle: '返回標題畫面',
    victoryTitle: '勝利',
    victorySub: '執政官馬拉科已倒下，黑曜石競技場歸你掌控。',
    drawTitle: '同歸於盡',
    drawSub: '雙方指揮官在同一擊中雙雙隕落。',
    defeatTitle: '敗北',
    defeatSub: '守望者凱爾不敵攻勢，重整旗鼓再次挑戰執政官吧。',
    statRounds: '總回合',
    statHeroDmg: '對敵傷害',
    statFoesSlain: '擊敗手下',
    yourHpLabel: '我方生命',
    cardsPlayedLabel: '已打出卡牌',
    aiHpLabel: 'AI 生命',
    newGame: '開新對局',
    titleBtn: '主畫面',
    graveyardTitle: (owner) => `${owner} 的墓地`,
    graveyardCount: (n) => `共 ${n} 張已陣亡或施放的卡牌`,
    graveyardEmpty: '墓地目前沒有任何卡牌。',
    fxFatigue: (d) => `疲勞 -${d}`,
    fxBurned: (name) => `爆牌：${name}`,
    fxFullHp: '生命已滿',
    fxGainMana: (a) => `+${a} 法力`,
    onlinePvp: '聯網對戰',
    onlineTitle: '線上對戰房間',
    onlineSubtitle: '透過 6 碼對戰代碼，與好友即時展開雙人卡牌對決。',
    onlineYourName: '你的名稱',
    onlineNamePlaceholder: '守望者凱爾',
    onlineCreateTab: '建立房間',
    onlineJoinTab: '輸入代碼加入',
    onlineCreateBtn: '產生對戰代碼',
    onlineCreating: '正在建立房間...',
    onlineJoinBtn: '加入對戰',
    onlineJoining: '正在加入...',
    onlineBattleCode: '對戰代碼',
    onlineCodePlaceholder: '例如 K7M9P2',
    onlineCopyCode: '複製代碼',
    onlineCopyLink: '複製邀請連結',
    onlineCopied: '已複製！',
    onlineWaitingHint: '將此對戰代碼傳給對手，對方輸入代碼加入後即自動開始對戰。',
    onlineCancelRoom: '取消房間',
    onlineOpponentTitle: '線上對手',
    onlineOpponentTurnBtn: '對手回合...',
    onlineOpponentTurnShort: '對手回合',
    onlineOpponentThinking: (name) => `${name} 正在思考出牌...`,
    onlineRoomCodeLabel: '房號',
    onlineReconnecting: '正在重新連線至對戰...',
    onlineOpponentReconnecting: '對手斷線重連中...',
    onlineSurrender: '認輸',
    onlineLeaveRoom: '離開房間',
    onlineRematch: '再戰一局',
    onlineRematchWaiting: '等待對手同意再戰...',
    onlineRematchPrompt: '對手請求再戰一局，點擊立即開始！',
    onlineVictorySub: (opp) => `你擊敗了 ${opp}，成功奪下黑曜石競技場！`,
    onlineDefeatSub: (opp) => `${opp} 贏得了本局勝利。點擊「再戰一局」將互換先後手再決高下。`,
    onlineOpponentHpLabel: '對手生命',
    onlineErrInvalidCode: '請輸入正確的 6 碼英文或數字對戰代碼。',
    onlineErrNotFound: '找不到此對戰代碼對應的房間，請確認後重試。',
    onlineErrRoomFull: '該對戰房間人數已滿。',
    onlineErrCapacity: '目前線上房間數已達上限，請稍後再試。',
    onlineErrNotYourTurn: '現在是對手的回合，請稍候。',
    onlineErrGeneric: '連線操作失敗，請再試一次。',
    onlineRoomClosed: '對戰房間已關閉。',
    cards: {
      goblin_scout: { name: '哥布林斥候', description: '衝鋒。入場當回合即可攻擊。' },
      shieldbearer: { name: '持盾衛士', description: '嘲諷。敵人必須優先攻擊此手下。' },
      arcane_bolt: { name: '秘法箭', description: '對任意目標造成 2 點傷害。' },
      field_medic: { name: '戰地醫官', description: '戰吼：為你的英雄恢復 3 點生命值。' },
      loot_hoarder: { name: '戰利品囤積者', description: '亡語：抽 1 張牌。' },
      flame_imp: { name: '烈焰小鬼', description: '戰吼：對你自己的英雄造成 2 點傷害。' },
      ironfur_grizzly: { name: '鐵鬃灰熊', description: '嘲諷。堅實的前線守護者。' },
      ember_archer: { name: '餘燼弓手', description: '戰吼：對一名敵人造成 2 點傷害。' },
      arcane_scholar: { name: '秘法學者', description: '戰吼：抽 1 張牌。' },
      fireball: { name: '火球術', description: '對任意目標造成 6 點傷害。' },
      pack_leader: { name: '狼群領袖', description: '戰吼：召喚兩隻 1/1 森林狼。' },
      bone_sentinel: { name: '骸骨哨兵', description: '嘲諷。亡語：召喚一隻 1/1 復生骷髏。' },
      sunfire_cleric: { name: '烈陽牧師', description: '回合結束：為你的英雄恢復 2 點生命值。' },
      boulderfist_ogre: { name: '巨石拳食人魔', description: '擁有壓倒性體質的巨型蠻兵。' },
      mana_crystal: { name: '法力水晶', description: '本回合獲得 +1 臨時法力值。' },
      wolf_token: { name: '森林狼', description: '狼群衍生物手下。' },
      skeleton_token: { name: '復生骷髏', description: '不死族衍生物手下。' },
    },
  },
  'zh-CN': {
    appTitle: '烬冠对决',
    titleSubtitle: '暗黑奇幻战术卡牌竞技场',
    titleSpecHp: '20 生命值',
    titleSpecDecks: '20 张构筑牌组',
    titleSpecKeywords: '嘲讽、冲锋、战吼与亡语',
    titleTagline:
      '在五格战场上智取执政官马拉科。掌控逐回合增长的法力水晶，突破嘲讽防线，在疲劳吞噬牌库之前击败对手。',
    victoriesSingular: '胜场',
    victoriesPlural: '胜场',
    startMatch: '开始对战',
    exportHtml: '导出单文件 HTML',
    hintPlay: '点击手牌出牌',
    hintAttack: '点击绿框随从发起攻击',
    hintEndTurn: 'E 结束回合',
    hintPause: 'P 暂停',
    hintStart: 'Enter 开始',
    heroName: { player: '守望者凯尔', ai: '执政官马拉科' },
    heroTitle: { player: '玩家', ai: 'AI 对手' },
    cardTypes: { Minion: '随从', Spell: '法术' },
    keywords: {
      Taunt: '嘲讽',
      Charge: '冲锋',
      Battlecry: '战吼',
      Deathrattle: '亡语',
    },
    tauntBadge: '嘲讽',
    tauntTooltip: '嘲讽 — 敌人必须优先攻击此随从',
    sleepTooltip: '召唤失调 — 下回合才可攻击',
    readyBadge: '可攻',
    readyTooltip: '准备就绪，可以攻击',
    targetBadge: '目标',
    endTurnHealTag: '回合结束：+2 生命',
    statusExhausted: '已攻击',
    statusResting: '休整中',
    spellInstant: '瞬发',
    spellTargeted: '指定目标',
    spellSchool: '奥术',
    deck: '牌库',
    grave: '墓地',
    opponentHand: '对手手牌',
    yourHand: '你的手牌',
    boardCount: '战场',
    enemyBattlefieldEmpty: '敌方战场 · 0/5 随从',
    yourBattlefieldEmpty: '我方战场 · 0/5 随从',
    handEmpty: '你的手牌已空。',
    turnLabel: (t) => `第 ${t} 回合`,
    yourTurnShort: '你的回合',
    aiTurnShort: 'AI 回合',
    endTurn: '结束回合',
    aiTurnBtn: 'AI 思考中...',
    cancel: '取消',
    logBtn: '战报',
    battleLog: '战斗记录',
    cardInspector: '卡牌详情',
    inspectorHint: '将光标悬停或选中手牌与战场上的卡牌，即可查看详细属性与关键词。',
    promptDefault: '点击发光手牌出牌，或指挥绿色边框随从发起攻击。',
    promptNoActions: '本回合已无可执行操作 — 请点击“结束回合”(E)。',
    promptAiThinking: '执政官马拉科正在采取行动...',
    promptCardTarget: (name, desc) => `请为“${name}”选择目标（${desc}）`,
    promptAttackTaunt: (name) => `请为“${name}”选择一名敌方嘲讽随从作为攻击目标。`,
    promptAttackAny: (name, aiName) => `请为“${name}”选择敌方随从或${aiName}发起攻击。`,
    noticeCannotPlay: '当前无法打出这张牌。',
    noticeSickness: (name) => `${name} 正处于召唤失调状态，下回合才可攻击。`,
    noticeAlreadyAttacked: (name) => `${name} 本回合已经攻击过了。`,
    noticeZeroAttack: (name) => `${name} 攻击力为 0，无法主动攻击。`,
    reasonMatchOver: '对战已经结束。',
    reasonNotYourTurn: '现在不是你的回合。',
    reasonNotInHand: '手牌中找不到这张牌。',
    reasonNeedMana: (cost) => `需要 ${cost} 点法力值。`,
    reasonBoardFull: '战场已满（最多 5 名随从）。',
    muteLabel: '静音 (M)',
    unmuteLabel: '取消静音 (M)',
    pauseLabel: '暂停对战 (P)',
    restartLabel: '重新开始 (R)',
    languageLabel: '语言切换',
    pauseTitle: '对战已暂停',
    pauseSubtitle: '战场计时器已暂停。',
    resumeMatch: '继续对战',
    restartMatch: '重新开始',
    returnTitle: '返回标题画面',
    victoryTitle: '胜利',
    victorySub: '执政官马拉科已倒下，黑曜石竞技场归你掌控。',
    drawTitle: '同归于尽',
    drawSub: '双方指挥官在同一击中双双陨落。',
    defeatTitle: '败北',
    defeatSub: '守望者凯尔不敌攻势，重整旗鼓再次挑战执政官吧。',
    statRounds: '总回合',
    statHeroDmg: '对敌伤害',
    statFoesSlain: '击败随从',
    yourHpLabel: '我方生命',
    cardsPlayedLabel: '已打出卡牌',
    aiHpLabel: 'AI 生命',
    newGame: '开始新局',
    titleBtn: '主画面',
    graveyardTitle: (owner) => `${owner} 的墓地`,
    graveyardCount: (n) => `共 ${n} 张已阵亡或施放的卡牌`,
    graveyardEmpty: '墓地目前没有任何卡牌。',
    fxFatigue: (d) => `疲劳 -${d}`,
    fxBurned: (name) => `爆牌：${name}`,
    fxFullHp: '生命已满',
    fxGainMana: (a) => `+${a} 法力`,
    onlinePvp: '联网对战',
    onlineTitle: '在线对战房间',
    onlineSubtitle: '通过 6 位对战代码，与好友实时展开双人卡牌对决。',
    onlineYourName: '你的名称',
    onlineNamePlaceholder: '守望者凯尔',
    onlineCreateTab: '创建房间',
    onlineJoinTab: '输入代码加入',
    onlineCreateBtn: '生成对战代码',
    onlineCreating: '正在创建房间...',
    onlineJoinBtn: '加入对战',
    onlineJoining: '正在加入...',
    onlineBattleCode: '对战代码',
    onlineCodePlaceholder: '例如 K7M9P2',
    onlineCopyCode: '复制代码',
    onlineCopyLink: '复制邀请链接',
    onlineCopied: '已复制！',
    onlineWaitingHint: '将此对战代码发给对手，对方输入代码加入后将自动开始对战。',
    onlineCancelRoom: '取消房间',
    onlineOpponentTitle: '在线对手',
    onlineOpponentTurnBtn: '对手回合...',
    onlineOpponentTurnShort: '对手回合',
    onlineOpponentThinking: (name) => `${name} 正在思考出牌...`,
    onlineRoomCodeLabel: '房号',
    onlineReconnecting: '正在重新连接至对战...',
    onlineOpponentReconnecting: '对手断线重连中...',
    onlineSurrender: '认输',
    onlineLeaveRoom: '离开房间',
    onlineRematch: '再战一局',
    onlineRematchWaiting: '等待对手同意再战...',
    onlineRematchPrompt: '对手请求再战一局，点击立即开始！',
    onlineVictorySub: (opp) => `你击败了 ${opp}，成功夺下黑曜石竞技场！`,
    onlineDefeatSub: (opp) => `${opp} 赢得了本局胜利。点击“再战一局”将互换先后手再决高下。`,
    onlineOpponentHpLabel: '对手生命',
    onlineErrInvalidCode: '请输入正确的 6 位字母或数字对战代码。',
    onlineErrNotFound: '找不到该对战代码对应的房间，请确认后重试。',
    onlineErrRoomFull: '该对战房间人数已满。',
    onlineErrCapacity: '当前在线房间数已达上限，请稍后再试。',
    onlineErrNotYourTurn: '现在是对手的回合，请稍候。',
    onlineErrGeneric: '联机操作失败，请重试。',
    onlineRoomClosed: '对战房间已关闭。',
    cards: {
      goblin_scout: { name: '哥布林斥候', description: '冲锋。入场当回合即可攻击。' },
      shieldbearer: { name: '持盾卫士', description: '嘲讽。敌人必须优先攻击此随从。' },
      arcane_bolt: { name: '奥术箭', description: '对任意目标造成 2 点伤害。' },
      field_medic: { name: '战地医官', description: '战吼：为你的英雄恢复 3 点生命值。' },
      loot_hoarder: { name: '战利品囤积者', description: '亡语：抽 1 张牌。' },
      flame_imp: { name: '烈焰小鬼', description: '战吼：对你自己的英雄造成 2 点伤害。' },
      ironfur_grizzly: { name: '铁鬃灰熊', description: '嘲讽。坚实的前线守护者。' },
      ember_archer: { name: '余烬弓手', description: '战吼：对一名敌人造成 2 点伤害。' },
      arcane_scholar: { name: '奥术学者', description: '战吼：抽 1 张牌。' },
      fireball: { name: '火球术', description: '对任意目标造成 6 点伤害。' },
      pack_leader: { name: '狼群领袖', description: '战吼：召唤两只 1/1 森林狼。' },
      bone_sentinel: { name: '骸骨哨兵', description: '嘲讽。亡语：召唤一只 1/1 复生骷髅。' },
      sunfire_cleric: { name: '烈阳牧师', description: '回合结束：为你的英雄恢复 2 点生命值。' },
      boulderfist_ogre: { name: '巨石拳食人魔', description: '拥有压倒性体质的巨型蛮兵。' },
      mana_crystal: { name: '法力水晶', description: '本回合获得 +1 临时法力值。' },
      wolf_token: { name: '森林狼', description: '狼群衍生物随从。' },
      skeleton_token: { name: '复生骷髅', description: '不死族衍生物随从。' },
    },
  },
};

export function getCardText(cardId: string, lang: Language): CardText {
  const pack = TRANSLATIONS[lang];
  return pack.cards[cardId] ?? TRANSLATIONS.en.cards[cardId] ?? { name: cardId, description: '' };
}

export function formatPlayableReason(reasonCode: string | undefined, lang: Language): string | undefined {
  if (!reasonCode) return undefined;
  const t = TRANSLATIONS[lang];
  if (reasonCode === 'match_over') return t.reasonMatchOver;
  if (reasonCode === 'not_your_turn') return t.reasonNotYourTurn;
  if (reasonCode === 'not_in_hand') return t.reasonNotInHand;
  if (reasonCode === 'board_full') return t.reasonBoardFull;
  if (reasonCode.startsWith('need_mana:')) {
    const cost = Number(reasonCode.split(':')[1] ?? 0);
    return t.reasonNeedMana(cost);
  }
  return reasonCode;
}

export function formatLogMessage(
  entry: LogEntry,
  lang: Language,
  customHeroNames?: Record<PlayerId, string>
): string {
  const t = TRANSLATIONS[lang];
  const p = entry.params ?? {};
  const hero = (id?: string) => {
    const key: PlayerId = id === 'ai' ? 'ai' : 'player';
    return customHeroNames?.[key] ?? t.heroName[key];
  };
  const card = (id?: string) => (id ? getCardText(id, lang).name : '');
  const isTw = lang === 'zh-TW';

  if (!entry.code) {
    return entry.message;
  }

  if (lang === 'en') {
    if (!customHeroNames) return entry.message;
    // In online PvP English mode, render with custom player names cleanly
    switch (entry.code) {
      case 'pvp_match_start': {
        const first = p.firstOwner === 'ai' ? 'ai' : 'player';
        const second = first === 'player' ? 'ai' : 'player';
        return `Match started! ${hero(first)} goes first (3 cards). ${hero(second)} goes second (4 cards + Mana Crystal).`;
      }
      case 'turn_start':
        return `— Turn ${entry.turn}: ${hero(String(p.owner))}'s Turn (${p.mana}/${p.maxMana} Mana) —`;
      case 'draw_card':
        return p.owner === 'player' && p.cardId
          ? `${hero('player')} drew ${card(String(p.cardId))}.`
          : `${hero('ai')} drew a card.`;
      case 'burn_card':
        return `${hero(String(p.owner))}'s hand is full (8/8) — ${card(String(p.cardId))} was burned!`;
      case 'fatigue':
        return `${hero(String(p.owner))} draws from an empty deck and takes ${p.dmg} Fatigue damage (${p.hp} HP left).`;
      case 'cast_spell':
        return `${hero(String(p.owner))} cast ${card(String(p.cardId))} (${p.cost} Mana).`;
      case 'summon_minion':
        return `${hero(String(p.owner))} summoned ${card(String(p.cardId))} (${p.attack}/${p.health}, ${p.cost} Mana).`;
      case 'damage_hero':
        return `${card(String(p.sourceCardId))} dealt ${p.amount} damage to ${hero(String(p.targetOwner))} (${p.hp} HP left).`;
      case 'heal_hero':
        return `${card(String(p.sourceCardId))} restored ${p.healed} HP to ${hero(String(p.owner))} (${p.hp}/${p.maxHp} HP).`;
      case 'self_damage':
        return `${card(String(p.sourceCardId))} dealt ${p.amount} self-damage to ${hero(String(p.owner))} (${p.hp} HP left).`;
      case 'gain_mana':
        return `${hero(String(p.owner))} shattered Mana Crystal for +${p.amount} temporary Mana (${p.mana}/${p.maxMana}).`;
      case 'win_player':
        return `${hero('ai')} has fallen! Victory!`;
      case 'win_ai':
        return `${hero('player')} has fallen! Defeat.`;
      case 'forfeit_surrender':
        return `${hero(String(p.loser))} surrendered. ${hero(String(p.winner))} wins!`;
      case 'forfeit_disconnect':
        return `${hero(String(p.loser))} disconnected. ${hero(String(p.winner))} wins!`;
      default:
        return entry.message;
    }
  }

  switch (entry.code) {
    case 'match_start':
      return isTw
        ? `對戰開始！${hero('player')}先手（起始 3 張牌），${hero('ai')}後手（起始 4 張牌 + 法力水晶）。`
        : `对战开始！${hero('player')}先手（起始 3 张牌），${hero('ai')}后手（起始 4 张牌 + 法力水晶）。`;
    case 'pvp_match_start': {
      const first = p.firstOwner === 'ai' ? 'ai' : 'player';
      const second = first === 'player' ? 'ai' : 'player';
      return isTw
        ? `對戰開始！${hero(first)}先手（起始 3 張牌），${hero(second)}後手（起始 4 張牌 + 法力水晶）。`
        : `对战开始！${hero(first)}先手（起始 3 张牌），${hero(second)}后手（起始 4 张牌 + 法力水晶）。`;
    }
    case 'turn_start':
      return isTw
        ? `— 第 ${entry.turn} 回合：${hero(String(p.owner))}的回合（${p.mana}/${p.maxMana} 法力）—`
        : `— 第 ${entry.turn} 回合：${hero(String(p.owner))}的回合（${p.mana}/${p.maxMana} 法力）—`;
    case 'draw_card':
      if (p.owner === 'player' && p.cardId) {
        return isTw
          ? `${hero('player')}抽到了「${card(String(p.cardId))}」。`
          : `${hero('player')}抽到了“${card(String(p.cardId))}”。`;
      }
      return isTw ? `${hero('ai')}抽了 1 張牌。` : `${hero('ai')}抽了 1 张牌。`;
    case 'burn_card':
      return isTw
        ? `${hero(String(p.owner))}手牌已滿（8/8），「${card(String(p.cardId))}」被燒毀！`
        : `${hero(String(p.owner))}手牌已满（8/8），“${card(String(p.cardId))}”被烧毁！`;
    case 'fatigue':
      return isTw
        ? `${hero(String(p.owner))}牌庫已空，受到 ${p.dmg} 點疲勞傷害（剩餘 ${p.hp} 生命）。`
        : `${hero(String(p.owner))}牌库已空，受到 ${p.dmg} 点疲劳伤害（剩余 ${p.hp} 生命）。`;
    case 'cast_spell':
      return isTw
        ? `${hero(String(p.owner))}施放了「${card(String(p.cardId))}」（${p.cost} 法力）。`
        : `${hero(String(p.owner))}施放了“${card(String(p.cardId))}”（${p.cost} 法力）。`;
    case 'summon_minion':
      return isTw
        ? `${hero(String(p.owner))}召喚了「${card(String(p.cardId))}」（${p.attack}/${p.health}，${p.cost} 法力）。`
        : `${hero(String(p.owner))}召唤了“${card(String(p.cardId))}”（${p.attack}/${p.health}，${p.cost} 法力）。`;
    case 'damage_hero':
      return isTw
        ? `「${card(String(p.sourceCardId))}」對${hero(String(p.targetOwner))}造成了 ${p.amount} 點傷害（剩餘 ${p.hp} 生命）。`
        : `“${card(String(p.sourceCardId))}”对${hero(String(p.targetOwner))}造成了 ${p.amount} 点伤害（剩余 ${p.hp} 生命）。`;
    case 'damage_minion':
      return isTw
        ? `「${card(String(p.sourceCardId))}」對「${card(String(p.targetCardId))}」造成了 ${p.amount} 點傷害（${p.hp}/${p.maxHp}）。`
        : `“${card(String(p.sourceCardId))}”对“${card(String(p.targetCardId))}”造成了 ${p.amount} 点伤害（${p.hp}/${p.maxHp}）。`;
    case 'minion_attack':
      return isTw
        ? `「${card(String(p.attackerCardId))}」（${p.aAtk}/${p.aHp}）攻擊了「${card(String(p.defenderCardId))}」（${p.dAtk}/${p.dHp}）。`
        : `“${card(String(p.attackerCardId))}”（${p.aAtk}/${p.aHp}）攻击了“${card(String(p.defenderCardId))}”（${p.dAtk}/${p.dHp}）。`;
    case 'heal_hero':
      return isTw
        ? `「${card(String(p.sourceCardId))}」為${hero(String(p.owner))}恢復了 ${p.healed} 點生命（${p.hp}/${p.maxHp}）。`
        : `“${card(String(p.sourceCardId))}”为${hero(String(p.owner))}恢复了 ${p.healed} 点生命（${p.hp}/${p.maxHp}）。`;
    case 'self_damage':
      return isTw
        ? `「${card(String(p.sourceCardId))}」對${hero(String(p.owner))}造成 ${p.amount} 點自傷（剩餘 ${p.hp} 生命）。`
        : `“${card(String(p.sourceCardId))}”对${hero(String(p.owner))}造成 ${p.amount} 点自伤（剩余 ${p.hp} 生命）。`;
    case 'summon_tokens':
      return isTw
        ? `「${card(String(p.sourceCardId))}」召喚了 ${p.count} 隻「${card(String(p.tokenId))}」（${p.attack}/${p.health}）。`
        : `“${card(String(p.sourceCardId))}”召唤了 ${p.count} 只“${card(String(p.tokenId))}”（${p.attack}/${p.health}）。`;
    case 'summon_tokens_full':
      return isTw
        ? `「${card(String(p.sourceCardId))}」無法召喚「${card(String(p.tokenId))}」— 戰場已滿（5/5）。`
        : `“${card(String(p.sourceCardId))}”无法召唤“${card(String(p.tokenId))}”— 战场已满（5/5）。`;
    case 'gain_mana':
      return isTw
        ? `${hero(String(p.owner))}捏碎法力水晶，獲得 +${p.amount} 臨時法力（${p.mana}/${p.maxMana}）。`
        : `${hero(String(p.owner))}捏碎法力水晶，获得 +${p.amount} 临时法力（${p.mana}/${p.maxMana}）。`;
    case 'minion_died':
      return isTw
        ? `「${card(String(p.cardId))}」已陣亡。`
        : `“${card(String(p.cardId))}”已阵亡。`;
    case 'deathrattle':
      return isTw
        ? `「${card(String(p.cardId))}」觸發了亡語效果！`
        : `“${card(String(p.cardId))}”触发了亡语效果！`;
    case 'win_player':
      return isTw
        ? `${hero('ai')}已被擊敗！勝利！`
        : `${hero('ai')}已被击败！胜利！`;
    case 'win_ai':
      return isTw
        ? `${hero('player')}倒下了！戰敗。`
        : `${hero('player')}倒下了！战败。`;
    case 'win_draw':
      return isTw
        ? '雙方英雄同時陣亡！對戰以平局收場。'
        : '双方英雄同时阵亡！对战以平局收场。';
    case 'forfeit_surrender':
      return isTw
        ? `${hero(String(p.loser))}已認輸，${hero(String(p.winner))}獲得勝利！`
        : `${hero(String(p.loser))}已认输，${hero(String(p.winner))}获得胜利！`;
    case 'forfeit_disconnect':
      return isTw
        ? `${hero(String(p.loser))}斷線逾時，${hero(String(p.winner))}獲得勝利！`
        : `${hero(String(p.loser))}断线超时，${hero(String(p.winner))}获得胜利！`;
    default:
      return entry.message;
  }
}
