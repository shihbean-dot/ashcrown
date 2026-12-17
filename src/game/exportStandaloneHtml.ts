import { CARD_DATABASE, STARTER_DECK_RECIPE } from './cards';
import { Language, TRANSLATIONS } from './i18n';

/**
 * Generates a complete, zero-dependency, self-contained single HTML file
 * (embedded CSS + vanilla JS) implementing the entire Ashcrown Digital TCG
 * with built-in English, Traditional Chinese, and Simplified Chinese support.
 */
export function buildStandaloneHtml(initialLang: Language = 'en'): string {
  const cardDbJson = JSON.stringify(CARD_DATABASE);
  const deckRecipeJson = JSON.stringify(STARTER_DECK_RECIPE);

  const standaloneI18n = {
    en: {
      title: 'Ashcrown — Standalone Digital Trading Card Game',
      battleLog: TRANSLATIONS.en.battleLog,
      turnPrefix: 'Turn ',
      newGame: TRANSLATIONS.en.newGame,
      endTurn: TRANSLATIONS.en.endTurn,
      aiTurn: TRANSLATIONS.en.aiTurnBtn,
      cancel: TRANSLATIONS.en.cancel,
      yourTurnPrompt: 'Your turn — click a glowing card to play or a green minion to attack.',
      aiTurnPrompt: TRANSLATIONS.en.promptAiThinking,
      selectTargetPrefix: 'Select target for ',
      enemyBoardEmpty: 'Enemy Battlefield (0/5)',
      playerBoardEmpty: 'Your Battlefield (0/5)',
      deck: TRANSLATIONS.en.deck,
      grave: TRANSLATIONS.en.grave,
      mana: 'Mana',
      spell: TRANSLATIONS.en.cardTypes.Spell,
      taunt: 'TAUNT',
      charge: 'CHARGE',
      dr: 'DR',
      victory: 'Victory!',
      draw: 'Draw',
      defeat: 'Defeat',
      victorySub: 'You defeated Archon Malakor!',
      defeatSub: 'Archon Malakor claimed the arena.',
      modalRestart: 'New Game / Restart',
      heroName: TRANSLATIONS.en.heroName,
      cards: TRANSLATIONS.en.cards,
    },
    'zh-TW': {
      title: '燼冠對決 — 單機數位集換式卡牌遊戲',
      battleLog: TRANSLATIONS['zh-TW'].battleLog,
      turnPrefix: '第 ',
      turnSuffix: ' 回合',
      newGame: TRANSLATIONS['zh-TW'].newGame,
      endTurn: TRANSLATIONS['zh-TW'].endTurn,
      aiTurn: TRANSLATIONS['zh-TW'].aiTurnBtn,
      cancel: TRANSLATIONS['zh-TW'].cancel,
      yourTurnPrompt: TRANSLATIONS['zh-TW'].promptDefault,
      aiTurnPrompt: TRANSLATIONS['zh-TW'].promptAiThinking,
      selectTargetPrefix: '請選擇目標：',
      enemyBoardEmpty: '敵方戰場 (0/5)',
      playerBoardEmpty: '我方戰場 (0/5)',
      deck: TRANSLATIONS['zh-TW'].deck,
      grave: TRANSLATIONS['zh-TW'].grave,
      mana: '法力',
      spell: TRANSLATIONS['zh-TW'].cardTypes.Spell,
      taunt: '嘲諷',
      charge: '衝鋒',
      dr: '亡語',
      victory: '勝利！',
      draw: '平局',
      defeat: '敗北',
      victorySub: '你擊敗了執政官馬拉科！',
      defeatSub: '執政官馬拉科奪下了競技場。',
      modalRestart: '開新對局 / 重新開始',
      heroName: TRANSLATIONS['zh-TW'].heroName,
      cards: TRANSLATIONS['zh-TW'].cards,
    },
    'zh-CN': {
      title: '烬冠对决 — 单机数字集换式卡牌游戏',
      battleLog: TRANSLATIONS['zh-CN'].battleLog,
      turnPrefix: '第 ',
      turnSuffix: ' 回合',
      newGame: TRANSLATIONS['zh-CN'].newGame,
      endTurn: TRANSLATIONS['zh-CN'].endTurn,
      aiTurn: TRANSLATIONS['zh-CN'].aiTurnBtn,
      cancel: TRANSLATIONS['zh-CN'].cancel,
      yourTurnPrompt: TRANSLATIONS['zh-CN'].promptDefault,
      aiTurnPrompt: TRANSLATIONS['zh-CN'].promptAiThinking,
      selectTargetPrefix: '请选择目标：',
      enemyBoardEmpty: '敌方战场 (0/5)',
      playerBoardEmpty: '我方战场 (0/5)',
      deck: TRANSLATIONS['zh-CN'].deck,
      grave: TRANSLATIONS['zh-CN'].grave,
      mana: '法力',
      spell: TRANSLATIONS['zh-CN'].cardTypes.Spell,
      taunt: '嘲讽',
      charge: '冲锋',
      dr: '亡语',
      victory: '胜利！',
      draw: '平局',
      defeat: '败北',
      victorySub: '你击败了执政官马拉科！',
      defeatSub: '执政官马拉科夺下了竞技场。',
      modalRestart: '开始新局 / 重新开始',
      heroName: TRANSLATIONS['zh-CN'].heroName,
      cards: TRANSLATIONS['zh-CN'].cards,
    },
  };

  const i18nJson = JSON.stringify(standaloneI18n);
  const safeInitialLang = JSON.stringify(initialLang);

  return `<!DOCTYPE html>
<html lang="${initialLang}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${standaloneI18n[initialLang].title}</title>
<style>
  :root {
    --bg: #0a0d13;
    --surface: #131823;
    --surface-2: #1a2232;
    --border: #2a3447;
    --text: #f3efe6;
    --muted: #94a3b8;
    --mana: #38bdf8;
    --ready: #22c55e;
    --danger: #ef4444;
    --amber: #f59e0b;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: system-ui, -apple-system, Segoe UI, sans-serif;
    background: radial-gradient(circle at 50% 40%, #151c2b 0%, #0a0d13 75%);
    color: var(--text);
    height: 100vh;
    overflow: hidden;
    display: flex;
  }
  .arena {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 12px 18px;
    gap: 8px;
    min-width: 0;
  }
  .sidebar {
    width: 310px;
    background: #0d111a;
    border-left: 1px solid var(--border);
    display: flex;
    flex-direction: column;
  }
  .sidebar-head {
    padding: 10px 12px;
    border-bottom: 1px solid var(--border);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    background: #111622;
  }
  .lang-select {
    background: var(--surface-2);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 4px 6px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
  }
  .log-list {
    flex: 1;
    overflow-y: auto;
    padding: 10px 14px;
    font-size: 12px;
    line-height: 1.45;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .log-turn { color: var(--amber); font-weight: 700; text-align: center; border-top: 1px solid #1e293b; padding-top: 6px; }
  .log-combat { color: #fed7aa; }
  .log-fatigue { color: #fca5a5; }
  .log-effect { color: #bae6fd; }
  .hero-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: rgba(19, 24, 35, 0.9);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 8px 14px;
  }
  .hero-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    background: transparent;
    border: 2px solid transparent;
    color: inherit;
    border-radius: 10px;
    padding: 4px 8px;
    cursor: default;
    text-align: left;
  }
  .hero-btn.targetable {
    border-color: var(--danger);
    box-shadow: 0 0 18px rgba(239, 68, 68, 0.5);
    cursor: crosshair;
  }
  .avatar {
    width: 44px; height: 44px; border-radius: 10px;
    display: grid; place-items: center;
    font-weight: 800; font-size: 16px;
    background: #1e293b; border: 2px solid var(--amber);
  }
  .stats-row { display: flex; align-items: center; gap: 12px; font-size: 13px; font-variant-numeric: tabular-nums; }
  .stat-val { font-weight: 700; }
  .hp-val { color: #fca5a5; }
  .mana-val { color: var(--mana); }
  .ai-hand { display: flex; gap: 6px; }
  .card-back {
    width: 28px; height: 40px; border-radius: 5px;
    background: linear-gradient(145deg, #273449, #111827);
    border: 1px solid #475569;
  }
  .board-row {
    flex: 1;
    min-height: 142px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 6px;
    border-radius: 12px;
    background: rgba(15, 20, 30, 0.45);
    border: 1px dashed rgba(148, 163, 184, 0.16);
  }
  .divider {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 4px 6px;
  }
  .prompt-text { font-size: 13px; color: var(--amber); font-weight: 600; }
  .btn {
    border: 1px solid var(--border);
    background: var(--surface-2);
    color: var(--text);
    padding: 8px 16px;
    border-radius: 8px;
    font-weight: 700;
    font-size: 13px;
    cursor: pointer;
    white-space: nowrap;
    transition: transform 0.12s, background 0.15s;
  }
  .btn:hover:not(:disabled) { transform: translateY(-1px); background: #263249; }
  .btn-primary { background: var(--amber); color: #140e05; border-color: #fbbf24; }
  .btn-primary:hover:not(:disabled) { background: #fbbf24; }
  .btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .hand-row {
    display: flex;
    justify-content: center;
    align-items: flex-end;
    gap: 10px;
    min-height: 170px;
    padding: 10px 8px 2px;
    overflow-x: auto;
  }
  .card {
    position: relative;
    width: 126px;
    height: 162px;
    border-radius: 10px;
    background: var(--surface);
    border: 1.5px solid var(--border);
    color: var(--text);
    padding: 10px 8px 8px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    text-align: left;
    cursor: pointer;
    transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
    flex-shrink: 0;
  }
  .card.playable { border-color: var(--mana); box-shadow: 0 0 14px rgba(56, 189, 248, 0.3); }
  .card.playable:hover { transform: translateY(-10px); border-color: var(--ready); box-shadow: 0 0 18px rgba(34, 197, 94, 0.45); }
  .card.disabled { opacity: 0.58; cursor: not-allowed; }
  .card.selected { transform: translateY(-14px); border-color: var(--amber); box-shadow: 0 0 22px rgba(245, 158, 11, 0.55); }
  .minion {
    position: relative;
    width: 118px;
    height: 136px;
    border-radius: 10px;
    background: #161d2b;
    border: 2px solid #334155;
    color: var(--text);
    padding: 8px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    text-align: left;
    cursor: default;
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }
  .minion.taunt { border-color: var(--amber); background: #1e1a13; }
  .minion.ready { border-color: var(--ready); box-shadow: 0 0 18px rgba(34, 197, 94, 0.45); cursor: pointer; }
  .minion.ready:hover { transform: translateY(-6px); }
  .minion.selected { border-color: var(--amber); box-shadow: 0 0 22px rgba(245, 158, 11, 0.6); transform: translateY(-8px); }
  .minion.targetable { border-color: var(--danger); box-shadow: 0 0 20px rgba(239, 68, 68, 0.55); cursor: crosshair; }
  .cost-orb {
    position: absolute; top: -8px; left: -8px;
    width: 26px; height: 26px; border-radius: 999px;
    background: #0c1929; border: 2px solid var(--mana);
    color: #e0f2fe; font-weight: 800; font-size: 12px;
    display: grid; place-items: center;
  }
  .card-title { font-weight: 700; font-size: 12px; margin-top: 6px; }
  .card-desc { font-size: 11px; color: #cbd5e1; line-height: 1.3; margin-top: 4px; flex: 1; }
  .card-foot { display: flex; justify-content: space-between; font-size: 12px; font-weight: 800; font-variant-numeric: tabular-nums; }
  .atk { color: #fde68a; }
  .hp { color: #fca5a5; }
  .badge { font-size: 10px; font-weight: 700; color: var(--amber); }
  .zzz { position: absolute; top: 6px; right: 8px; font-size: 11px; color: #94a3b8; font-weight: 800; }
  .modal-backdrop {
    position: fixed; inset: 0; background: rgba(0,0,0,0.78);
    display: none; align-items: center; justify-content: center; z-index: 99;
  }
  .modal-backdrop.open { display: flex; }
  .modal {
    background: var(--surface); border: 1px solid var(--amber);
    border-radius: 14px; padding: 26px; width: 360px; text-align: center;
  }
  .modal h2 { font-size: 28px; margin-bottom: 8px; }
  .modal p { color: var(--muted); font-size: 14px; margin-bottom: 18px; }
  @media (max-width: 900px) {
    body { flex-direction: column; overflow-y: auto; height: auto; }
    .sidebar { width: 100%; height: 240px; border-left: none; border-top: 1px solid var(--border); }
  }
</style>
</head>
<body>
  <main class="arena">
    <section class="hero-bar" id="ai-hero-bar"></section>
    <section class="board-row" id="ai-board"></section>
    <section class="divider">
      <div class="prompt-text" id="status-prompt"></div>
      <div style="display:flex;gap:8px;">
        <button class="btn" id="cancel-btn" style="display:none;"></button>
        <button class="btn btn-primary" id="end-turn-btn"></button>
      </div>
    </section>
    <section class="board-row" id="player-board"></section>
    <section class="hero-bar" id="player-hero-bar"></section>
    <section class="hand-row" id="player-hand"></section>
  </main>
  <aside class="sidebar">
    <div class="sidebar-head">
      <div><strong id="log-heading"></strong> <span id="turn-badge" style="color:#94a3b8;font-size:12px;"></span></div>
      <div style="display:flex;align-items:center;gap:6px;">
        <select class="lang-select" id="lang-select" aria-label="Language">
          <option value="en">EN</option>
          <option value="zh-TW">繁中</option>
          <option value="zh-CN">简中</option>
        </select>
        <button class="btn" id="restart-btn" style="padding:4px 10px;font-size:12px;"></button>
      </div>
    </div>
    <div class="log-list" id="battle-log"></div>
  </aside>
  <div class="modal-backdrop" id="gameover-modal">
    <div class="modal">
      <h2 id="modal-title"></h2>
      <p id="modal-sub"></p>
      <button class="btn btn-primary" id="modal-restart-btn" style="width:100%;"></button>
    </div>
  </div>
<script>
(() => {
  const CARDS = ${cardDbJson};
  const DECK_RECIPE = ${deckRecipeJson};
  const I18N = ${i18nJson};
  let lang = ${safeInitialLang};
  let G = null;
  let selection = null;
  let aiTimer = null;

  function T(){return I18N[lang]||I18N.en;}
  function cardText(id){return (T().cards&&T().cards[id])||{name:CARDS[id]?.name||id,description:CARDS[id]?.description||''};}
  function heroName(pid){return T().heroName[pid]||pid;}
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function opp(id){return id==='player'?'ai':'player';}
  function uid(p){return p+'-'+(G.uid++);}
  function log(cat,msg){G.log.push({t:G.turn,cat,msg});}

  function makeDeck(owner){
    const d=[];
    for(const r of DECK_RECIPE){for(let i=0;i<r.count;i++)d.push({uid:uid(owner+'c'),cardId:r.cardId});}
    return shuffle(d);
  }
  function makeMinion(owner,cardId,id){
    const def=CARDS[cardId];
    return {uid:id||uid(owner+'m'),cardId,owner,name:def.name,attack:def.attack||0,health:def.health||1,maxHealth:def.health||1,keywords:[...def.keywords],sick:!def.keywords.includes('Charge'),attacked:false};
  }
  function checkWin(){
    if(G.winner)return;
    const p=G.p.player.hp<=0,a=G.p.ai.hp<=0;
    if(p&&a)G.winner='draw'; else if(a)G.winner='player'; else if(p)G.winner='ai';
  }
  function draw(pid,silent){
    const pl=G.p[pid];
    if(pl.deck.length===0){
      pl.fatigue++; pl.hp-=pl.fatigue;
      log('fatigue',heroName(pid)+' -'+pl.fatigue+' HP (Fatigue, '+Math.max(0,pl.hp)+' HP)');
      checkWin(); return;
    }
    const c=pl.deck.shift();
    if(pl.hand.length>=8){pl.graveyard.push(c);log('effect',heroName(pid)+' burned '+cardText(c.cardId).name+' (8/8)');return;}
    pl.hand.push(c);
    if(!silent)log('turn',heroName(pid)+' +1 '+(pid==='player'?cardText(c.cardId).name:'card'));
  }
  function runEffect(owner,srcCardId,ef,target){
    const pl=G.p[owner], src=cardText(srcCardId).name;
    if(ef.kind==='damage_target'&&target){
      if(target.kind==='hero'){G.p[target.owner].hp-=ef.amount;log('combat',src+' -> '+heroName(target.owner)+' (-'+ef.amount+')');}
      else{const m=G.p[target.owner].board.find(x=>x.uid===target.uid);if(m){m.health-=ef.amount;log('combat',src+' -> '+cardText(m.cardId).name+' (-'+ef.amount+')');}}
    }else if(ef.kind==='heal_own_hero'){
      const b=pl.hp;pl.hp=Math.min(20,pl.hp+ef.amount);log('effect',src+' -> '+heroName(owner)+' (+'+(pl.hp-b)+' HP)');
    }else if(ef.kind==='damage_own_hero'){
      pl.hp-=ef.amount;log('combat',src+' -> '+heroName(owner)+' (-'+ef.amount+' HP)');
    }else if(ef.kind==='draw_cards'){for(let i=0;i<ef.amount;i++)draw(owner);}
    else if(ef.kind==='summon_tokens'){
      let n=0;for(let i=0;i<ef.count;i++){if(pl.board.length<5){pl.board.push(makeMinion(owner,ef.tokenId));n++;}}
      if(n>0)log('effect',src+' +'+n+'x '+cardText(ef.tokenId).name);
    }else if(ef.kind==='gain_temp_mana'){
      pl.mana=Math.min(10,pl.mana+ef.amount);log('effect',heroName(owner)+' +'+ef.amount+' '+T().mana);
    }
  }
  function resolveDeaths(){
    let found=true;
    while(found){
      found=false; const dead=[];
      for(const pid of ['player','ai']){
        const keep=[];
        for(const m of G.p[pid].board){if(m.health<=0){dead.push(m);found=true;}else keep.push(m);}
        G.p[pid].board=keep;
      }
      for(const d of dead){
        G.p[d.owner].graveyard.push({uid:d.uid,cardId:d.cardId});
        log('combat',cardText(d.cardId).name+' X');
        const def=CARDS[d.cardId];
        if(def.deathrattle)runEffect(d.owner,d.cardId,def.deathrattle);
      }
    }
    checkWin();
  }
  function startTurn(pid){
    const pl=G.p[pid];
    pl.maxMana=Math.min(10,pl.maxMana+1); pl.mana=pl.maxMana;
    for(const m of pl.board){m.sick=false;m.attacked=false;}
    log('turn',T().turnPrefix+G.turn+(T().turnSuffix||'')+' · '+heroName(pid)+' ('+pl.mana+'/'+pl.maxMana+')');
    draw(pid); resolveDeaths();
  }
  function validCardTargets(pid,cardId){
    const req=CARDS[cardId].targetRequirement; if(req==='none')return [];
    const o=opp(pid), out=[{kind:'hero',owner:o},...G.p[o].board.map(m=>({kind:'minion',owner:o,uid:m.uid}))];
    if(req==='any')out.push({kind:'hero',owner:pid},...G.p[pid].board.map(m=>({kind:'minion',owner:pid,uid:m.uid})));
    return out;
  }
  function validAttackTargets(pid){
    const o=opp(pid), taunts=G.p[o].board.filter(m=>m.keywords.includes('Taunt'));
    if(taunts.length)return taunts.map(m=>({kind:'minion',owner:o,uid:m.uid}));
    return [{kind:'hero',owner:o},...G.p[o].board.map(m=>({kind:'minion',owner:o,uid:m.uid}))];
  }
  function playCard(pid,cardUid,target){
    const pl=G.p[pid], idx=pl.hand.findIndex(c=>c.uid===cardUid); if(idx<0)return;
    const c=pl.hand[idx], def=CARDS[c.cardId];
    if(def.cost>pl.mana||(def.type==='Minion'&&pl.board.length>=5))return;
    pl.hand.splice(idx,1); pl.mana-=def.cost;
    if(def.type==='Spell'){
      pl.graveyard.push(c); log('play',heroName(pid)+' -> '+cardText(def.id).name);
      if(def.spellEffect)runEffect(pid,def.id,def.spellEffect,target);
    }else{
      pl.board.push(makeMinion(pid,def.id,c.uid));
      log('play',heroName(pid)+' -> '+cardText(def.id).name+' ('+def.attack+'/'+def.health+')');
      if(def.battlecry)runEffect(pid,def.id,def.battlecry,target);
    }
    resolveDeaths();
  }
  function doAttack(pid,aUid,target){
    const a=G.p[pid].board.find(m=>m.uid===aUid); if(!a||a.sick||a.attacked||a.attack<=0)return;
    a.attacked=true;
    if(target.kind==='hero'){
      G.p[target.owner].hp-=a.attack;
      log('combat',cardText(a.cardId).name+' -> '+heroName(target.owner)+' (-'+a.attack+')');
    }else{
      const d=G.p[target.owner].board.find(m=>m.uid===target.uid); if(!d)return;
      d.health-=a.attack; if(d.attack>0)a.health-=d.attack;
      log('combat',cardText(a.cardId).name+' vs '+cardText(d.cardId).name);
    }
    resolveDeaths();
  }
  function endTurn(){
    if(G.winner)return;
    const pl=G.p[G.active];
    for(const m of [...pl.board]){const def=CARDS[m.cardId];if(def.endOfTurn)runEffect(G.active,m.cardId,def.endOfTurn);}
    resolveDeaths(); if(G.winner){render();return;}
    G.active=opp(G.active);
    if(G.active==='player')G.turn++;
    startTurn(G.active);
    selection=null;
    render();
    if(G.active==='ai'&&!G.winner)scheduleAi();
  }
  function nextAiStep(){
    const ai=G.p.ai, pl=G.p.player;
    const coin=ai.hand.find(c=>c.cardId==='mana_crystal');
    if(coin&&ai.mana<10&&ai.hand.some(c=>c.uid!==coin.uid&&CARDS[c.cardId].cost===ai.mana+1)){
      playCard('ai',coin.uid); return true;
    }
    for(const c of [...ai.hand]){
      if(c.cardId==='mana_crystal')continue;
      const def=CARDS[c.cardId];
      if(def.cost>ai.mana||(def.type==='Minion'&&ai.board.length>=5))continue;
      if(def.targetRequirement!=='none'){
        const dmg=(def.spellEffect||def.battlecry)?.amount||2;
        const kill=pl.board.find(m=>m.health<=dmg);
        playCard('ai',c.uid,kill?{kind:'minion',owner:'player',uid:kill.uid}:{kind:'hero',owner:'player'});
        return true;
      }
      if(def.battlecry?.kind==='damage_own_hero'&&ai.hp<=4)continue;
      playCard('ai',c.uid); return true;
    }
    const ready=ai.board.find(m=>!m.sick&&!m.attacked&&m.attack>0);
    if(ready){
      const targets=validAttackTargets('ai');
      const freeKill=targets.find(t=>t.kind==='minion'&&(()=>{const d=pl.board.find(m=>m.uid===t.uid);return d&&ready.attack>=d.health&&d.attack<ready.health;})());
      const chosen=freeKill||targets.find(t=>t.kind==='hero')||targets[0];
      doAttack('ai',ready.uid,chosen); return true;
    }
    return false;
  }
  function scheduleAi(){
    clearTimeout(aiTimer);
    aiTimer=setTimeout(()=>{
      if(G.winner||G.active!=='ai')return;
      const acted=nextAiStep();
      render();
      if(G.winner)return;
      if(acted)scheduleAi(); else endTurn();
    },600);
  }
  function isTarget(ref){
    if(!selection)return false;
    return selection.targets.some(t=>t.kind===ref.kind&&t.owner===ref.owner&&(t.kind==='hero'||t.uid===ref.uid));
  }
  function handleTarget(ref){
    if(!selection||!isTarget(ref))return;
    if(selection.mode==='card')playCard('player',selection.uid,ref);
    else doAttack('player',selection.uid,ref);
    selection=null; render();
  }
  function renderHero(el,pid){
    const pl=G.p[pid], tgt=isTarget({kind:'hero',owner:pid}), t=T();
    el.innerHTML='';
    const btn=document.createElement('button');
    btn.className='hero-btn'+(tgt?' targetable':'');
    btn.innerHTML='<div class="avatar">'+(pid==='player'?'WK':'AM')+'</div><div><div style="font-weight:700">'+heroName(pid)+'</div><div class="stats-row"><span class="stat-val hp-val">HP '+Math.max(0,pl.hp)+'/20</span><span class="stat-val mana-val">'+t.mana+' '+pl.mana+'/'+pl.maxMana+'</span></div></div>';
    if(tgt)btn.onclick=()=>handleTarget({kind:'hero',owner:pid});
    el.appendChild(btn);
    const right=document.createElement('div');
    right.className='stats-row';
    if(pid==='ai'){
      const ah=document.createElement('div');ah.className='ai-hand';
      for(let i=0;i<pl.hand.length;i++){const b=document.createElement('div');b.className='card-back';ah.appendChild(b);}
      right.appendChild(ah);
    }
    const meta=document.createElement('div');
    meta.style.color='#94a3b8';
    meta.textContent=t.deck+': '+pl.deck.length+' · '+t.grave+': '+pl.graveyard.length;
    right.appendChild(meta);
    el.appendChild(right);
  }
  function renderBoard(el,pid){
    const t=T();
    el.innerHTML='';
    if(G.p[pid].board.length===0){el.innerHTML='<span style="color:#475569;font-size:12px;">'+(pid==='ai'?t.enemyBoardEmpty:t.playerBoardEmpty)+'</span>';return;}
    for(const m of G.p[pid].board){
      const ready=G.active==='player'&&pid==='player'&&!m.sick&&!m.attacked&&m.attack>0&&!G.winner;
      const sel=selection&&selection.mode==='attack'&&selection.uid===m.uid;
      const tgt=isTarget({kind:'minion',owner:pid,uid:m.uid});
      const ct=cardText(m.cardId);
      const b=document.createElement('button');
      b.className='minion'+(m.keywords.includes('Taunt')?' taunt':'')+(ready?' ready':'')+(sel?' selected':'')+(tgt?' targetable':'');
      b.innerHTML=(m.sick?'<span class="zzz">Zzz</span>':'')+'<div class="badge">'+(m.keywords.includes('Taunt')?t.taunt+' ':'')+(m.keywords.includes('Charge')?t.charge+' ':'')+(m.keywords.includes('Deathrattle')?t.dr:'')+'</div><div class="card-title">'+ct.name+'</div><div class="card-foot"><span class="atk">ATK '+m.attack+'</span><span class="hp">HP '+m.health+'</span></div>';
      b.onclick=()=>{
        if(tgt){handleTarget({kind:'minion',owner:pid,uid:m.uid});return;}
        if(ready){selection=sel?null:{mode:'attack',uid:m.uid,cardId:m.cardId,targets:validAttackTargets('player')};render();}
      };
      el.appendChild(b);
    }
  }
  function renderHand(){
    const el=document.getElementById('player-hand'), t=T(); el.innerHTML='';
    for(const c of G.p.player.hand){
      const def=CARDS[c.cardId], ct=cardText(c.cardId);
      const playable=G.active==='player'&&!G.winner&&def.cost<=G.p.player.mana&&(def.type==='Spell'||G.p.player.board.length<5);
      const sel=selection&&selection.mode==='card'&&selection.uid===c.uid;
      const b=document.createElement('button');
      b.className='card '+(playable?'playable':'disabled')+(sel?' selected':'');
      b.innerHTML='<div class="cost-orb">'+def.cost+'</div><div class="card-title">'+ct.name+'</div><div class="card-desc">'+ct.description+'</div><div class="card-foot">'+(def.type==='Minion'?'<span class="atk">ATK '+def.attack+'</span><span class="hp">HP '+def.health+'</span>':'<span style="color:#38bdf8;font-size:11px">'+t.spell+'</span>')+'</div>';
      b.onclick=()=>{
        if(!playable)return;
        if(def.targetRequirement==='none'){selection=null;playCard('player',c.uid);render();}
        else{selection=sel?null:{mode:'card',uid:c.uid,cardId:def.id,targets:validCardTargets('player',def.id)};render();}
      };
      el.appendChild(b);
    }
  }
  function render(){
    const t=T();
    document.documentElement.lang=lang;
    document.title=t.title;
    renderHero(document.getElementById('ai-hero-bar'),'ai');
    renderHero(document.getElementById('player-hero-bar'),'player');
    renderBoard(document.getElementById('ai-board'),'ai');
    renderBoard(document.getElementById('player-board'),'player');
    renderHand();
    document.getElementById('log-heading').textContent=t.battleLog;
    document.getElementById('turn-badge').textContent=t.turnPrefix+G.turn+(t.turnSuffix||'');
    document.getElementById('restart-btn').textContent=t.newGame;
    document.getElementById('end-turn-btn').disabled=G.active!=='player'||!!G.winner;
    document.getElementById('end-turn-btn').textContent=G.active==='player'?t.endTurn:t.aiTurn;
    document.getElementById('cancel-btn').textContent=t.cancel;
    document.getElementById('cancel-btn').style.display=selection?'inline-block':'none';
    document.getElementById('status-prompt').textContent=selection?(t.selectTargetPrefix+cardText(selection.cardId).name):(G.active==='player'?t.yourTurnPrompt:t.aiTurnPrompt);
    const logEl=document.getElementById('battle-log');
    logEl.innerHTML=G.log.map(e=>'<div class="log-'+e.cat+'">'+(e.cat==='turn'?e.msg:'[T'+e.t+'] '+e.msg)+'</div>').join('');
    logEl.scrollTop=logEl.scrollHeight;
    const modal=document.getElementById('gameover-modal');
    if(G.winner){
      document.getElementById('modal-title').textContent=G.winner==='player'?t.victory:G.winner==='draw'?t.draw:t.defeat;
      document.getElementById('modal-sub').textContent=G.winner==='player'?t.victorySub:t.defeatSub;
      document.getElementById('modal-restart-btn').textContent=t.modalRestart;
      modal.classList.add('open');
    }else modal.classList.remove('open');
  }
  function init(){
    clearTimeout(aiTimer); selection=null;
    G={turn:1,active:'player',winner:null,uid:1,log:[],p:{
      player:{id:'player',hp:20,mana:0,maxMana:0,fatigue:0,deck:[],hand:[],board:[],graveyard:[]},
      ai:{id:'ai',hp:20,mana:0,maxMana:0,fatigue:0,deck:[],hand:[],board:[],graveyard:[]}
    }};
    G.p.player.deck=makeDeck('player'); G.p.ai.deck=makeDeck('ai');
    for(let i=0;i<3;i++)draw('player',true);
    for(let i=0;i<4;i++)draw('ai',true);
    G.p.ai.hand.push({uid:uid('coin'),cardId:'mana_crystal'});
    startTurn('player'); render();
  }
  const langSelect=document.getElementById('lang-select');
  langSelect.value=lang;
  langSelect.onchange=(e)=>{lang=e.target.value;render();};
  document.getElementById('end-turn-btn').onclick=endTurn;
  document.getElementById('cancel-btn').onclick=()=>{selection=null;render();};
  document.getElementById('restart-btn').onclick=init;
  document.getElementById('modal-restart-btn').onclick=init;
  init();
})();
</script>
</body>
</html>`;
}

export function downloadStandaloneHtml(initialLang: Language = 'en'): void {
  const html = buildStandaloneHtml(initialLang);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'ashcrown-tcg.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
