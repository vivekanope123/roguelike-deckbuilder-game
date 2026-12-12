// Emberfall — a complete roguelike deckbuilder.
// 3 acts of branching maps, turn-based card combat with intents and status
// effects, card rewards, relics, potions, shops, rests, events, elite and
// boss fights with phases, three character classes, run summary.
import { CARDS, REWARD_POOL, RELICS, POTIONS, CLASSES, plainCard, upgradedCard } from './cards.js';
import { ENEMIES, ACTS, EVENTS, intentLabel } from './enemies.js';

const app = document.getElementById('app');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
let seed = parseInt(params.get('seed') || '0', 10) || (Date.now() % 1000000000);
function rng() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
const ri = (a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = arr => arr[Math.floor(rng() * arr.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

let G = null; // run state
let ui = { screen:'title', selectedCard:-1, target:0, overlay:null, log:[], message:'', deckPick:null };

function newRun(cls) {
  G = {
    cls, hp: cls.hp, maxHp: cls.hp, gold: cls.gold, act: 0, floor: 0,
    deck: cls.deck.map(id => ({ id, upgraded:false })),
    relics: [cls.relic], potions: ['fire'], map: null, node: null,
    stats: { fights:0, elites:0, bosses:0, cardsPlayed:0, damageDealt:0, goldEarned:0, turns:0 },
    combat: null, reward: null, shop: null, event: null, ascension: 0,
  };
  genMap();
  ui = { screen:'map', selectedCard:-1, target:0, overlay:null, log:[], message:`${cls.name} enters ${ACTS[0].name}. Choose a path.`, deckPick:null };
  render();
}
function hasRelic(id) { return G.relics.includes(id); }
function relicById(id) { return RELICS.find(r => r.id === id); }
function gainGold(n) { if (hasRelic('goldenIdol')) n = Math.round(n * 1.25); G.gold += n; G.stats.goldEarned += n; return n; }
function heal(n) { const before = G.hp; G.hp = Math.min(G.maxHp, G.hp + n); return G.hp - before; }

// ---------- Map generation: 8 rows, branching, rest before boss ----------
function genMap() {
  const rows = [];
  const kinds = ['fight','fight','fight','event','elite','shop','rest'];
  for (let r = 0; r < 8; r++) {
    const count = r === 0 ? 3 : ri(3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      let kind;
      if (r === 0) kind = 'fight';
      else if (r === 7) kind = 'rest';
      else if (r === 3) kind = pick(['elite','event','fight']);
      else kind = pick(kinds);
      row.push({ id:`${r}-${i}`, row:r, col:i, kind, next:[], done:false });
    }
    rows.push(row);
  }
  rows.push([{ id:'boss', row:8, col:0, kind:'boss', next:[], done:false }]);
  for (let r = 0; r < 8; r++) {
    for (const node of rows[r]) {
      const targets = rows[r + 1];
      let near = targets.filter(t => Math.abs(t.col - node.col) <= 1);
      if (!near.length) near = [targets.reduce((a, b) => Math.abs(b.col - node.col) < Math.abs(a.col - node.col) ? b : a)];
      const chosen = shuffle([...near]).slice(0, ri(1, Math.min(2, near.length)));
      node.next = chosen.map(t => t.id);
    }
    // guarantee every next-row node is reachable
    for (const t of rows[r + 1]) {
      if (!rows[r].some(n => n.next.includes(t.id))) {
        const src = rows[r].reduce((a, b) => Math.abs(b.col - t.col) < Math.abs(a.col - t.col) ? b : a);
        src.next.push(t.id);
      }
    }
  }
  G.map = rows; G.node = null;
}
function nodeById(id) { for (const row of G.map) for (const n of row) if (n.id === id) return n; return null; }
function availableNodes() {
  if (!G.node) return G.map[0];
  const cur = nodeById(G.node);
  return cur.next.map(nodeById).filter(Boolean);
}
const NODE_ICON = { fight:'⚔', elite:'👹', event:'❓', rest:'🔥', shop:'🛒', boss:'💀' };
const NODE_NAME = { fight:'Fight', elite:'Elite', event:'Event', rest:'Rest Site', shop:'Shop', boss:'BOSS' };

function enterNode(node) {
  G.node = node.id; node.done = true; G.floor++;
  if (node.kind === 'fight') startCombat(false, false);
  else if (node.kind === 'elite') startCombat(true, false);
  else if (node.kind === 'boss') startCombat(false, true);
  else if (node.kind === 'rest') { ui.screen = 'rest'; ui.message = 'A quiet campfire. Rest, or hone a card?'; render(); }
  else if (node.kind === 'shop') openShop();
  else if (node.kind === 'event') { G.event = pick(EVENTS); ui.screen = 'event'; render(); }
}

// ---------- Combat ----------
function makeEnemy(id) {
  const def = ENEMIES[id];
  const scale = (def.boss ? 0.75 : def.elite ? 0.78 : 0.70) * (1 + G.act * 0.08 + (G.floor > 12 ? 0.04 : 0));
  const hp = Math.round(ri(def.hp[0], def.hp[1]) * scale);
  return { id, def, name:def.name, icon:def.icon, hp, maxHp:hp, block:0,
           poison:0, weak:0, vuln:0, strength:0, moveIdx:ri(0, def.moves.length - 1), phase:1 };
}
function startCombat(elite, boss) {
  const act = ACTS[G.act];
  let foes;
  if (boss) foes = [makeEnemy(act.boss)];
  else if (elite) foes = [makeEnemy(pick(act.elites))];
  else {
    const n = G.floor <= 1 ? 1 : pick([1, 2, 2, 3]);
    foes = Array.from({ length:n }, () => makeEnemy(pick(act.pool)));
    if (n === 3) foes.forEach(f => { f.hp = f.maxHp = Math.round(f.maxHp * 0.8); });
  }
  G.combat = {
    enemies: foes, elite, boss, turn: 0, energy: 3, maxEnergy: 3,
    drawPile: shuffle(G.deck.map(d => ({ ...d }))), hand: [], discard: [], exhaust: [],
    block: hasRelic('anchor') ? 10 : 0, strength: hasRelic('vajra') ? 1 : 0,
    dexterity: 0, powers: [], attacksThisTurn: 0, keepBlock: false,
  };
  if (hasRelic('bagOfMarbles')) foes.forEach(f => f.vuln += 1);
  ui.screen = 'combat'; ui.selectedCard = -1; ui.target = 0; ui.log = [];
  log(boss ? `💀 ${foes[0].name} rises!` : elite ? `👹 Elite: ${foes[0].name}!` : `⚔ ${foes.map(f => f.name).join(', ')} appear!`);
  startTurn(true);
}
function log(msg) { ui.log.unshift(msg); ui.log = ui.log.slice(0, 6); }
function cardOf(inst) { return inst.upgraded ? upgradedCard(inst.id) : plainCard(inst.id); }
function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) { c.drawPile = shuffle(c.discard); c.discard = []; }
    if (!c.drawPile.length) break;
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}
function startTurn(first) {
  const c = G.combat;
  c.turn++; G.stats.turns++;
  if (!first && !c.keepBlock) c.block = 0;
  c.energy = c.maxEnergy + (first && hasRelic('lantern') ? 1 : 0);
  c.attacksThisTurn = 0;
  for (const p of c.powers) {
    if (p.aoePoison) c.enemies.forEach(e => { if (e.hp > 0) e.poison += p.aoePoison; });
    if (p.strengthPerTurn) c.strength += p.strengthPerTurn;
  }
  drawCards(5);
  ui.selectedCard = -1;
  render();
}
function damageEnemy(e, raw) {
  let dmg = raw;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp -= dmg; G.stats.damageDealt += dmg;
  if (e.def.boss && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp / 2) {
    e.phase = 2; e.moveIdx = 0; log(`🔥 ${e.name} enters phase 2! Its intents grow crueler.`);
  }
  return dmg;
}
function damagePlayer(raw) {
  const c = G.combat;
  let dmg = raw;
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked; dmg -= blocked;
  G.hp -= dmg;
  return dmg;
}
function playCard(handIdx, targetIdx) {
  const c = G.combat;
  const inst = c.hand[handIdx]; if (!inst) return;
  const card = cardOf(inst);
  if (card.cost > c.energy) { ui.message = 'Not enough Energy!'; render(); return; }
  const alive = c.enemies.map((e, i) => i).filter(i => c.enemies[i].hp > 0);
  let target = c.enemies[targetIdx];
  if (!target || target.hp <= 0) target = c.enemies[alive[0]];
  c.energy -= card.cost;
  c.hand.splice(handIdx, 1);
  G.stats.cardsPlayed++;
  if (card.type === 'attack') {
    c.attacksThisTurn++;
    if (c.attacksThisTurn % 3 === 0) {
      if (hasRelic('kunai')) c.dexterity++;
      if (hasRelic('shuriken')) c.strength++;
    }
  }
  const targets = card.aoe ? c.enemies.filter(e => e.hp > 0) : [target];
  if (card.dmg) {
    for (const t of targets) for (let h = 0; h < (card.hits || 1); h++) {
      if (t.hp > 0) damageEnemy(t, card.dmg + c.strength);
    }
    if (card.healPerHit) heal(card.healPerHit * targets.length);
  }
  for (const t of targets) {
    if (card.poison) t.poison += card.poison;
    if (card.weak) t.weak += card.weak;
    if (card.vuln) t.vuln += card.vuln;
    if (card.doublePoison) t.poison *= 2;
  }
  if (card.block) c.block += card.block + c.dexterity;
  if (card.strength) c.strength += card.strength;
  if (card.dexterity) c.dexterity += card.dexterity;
  if (card.energy) c.energy += card.energy;
  if (card.draw) drawCards(card.draw);
  if (card.heal) heal(card.heal);
  if (card.gold) gainGold(card.gold);
  if (card.selfHp) G.hp -= card.selfHp;
  if (card.keepBlock) c.keepBlock = true;
  if (card.type === 'power') c.powers.push(card);
  if (card.exhaust) { c.exhaust.push(inst); if (hasRelic('toughBandages')) c.block += 3; }
  else if (card.type !== 'power') c.discard.push(inst);
  log(`${card.icon} ${card.name}${card.dmg ? ` → ${targets.map(t => t.name).join(', ')}` : ''}`);
  ui.selectedCard = -1;
  checkCombatEnd();
  render();
}
function usePotion(idx) {
  const c = G.combat; if (!c) return;
  const id = G.potions[idx]; if (!id) return;
  const target = c.enemies[ui.target] && c.enemies[ui.target].hp > 0 ? c.enemies[ui.target] : c.enemies.find(e => e.hp > 0);
  if (id === 'fire' && target) damageEnemy(target, 20);
  if (id === 'block') c.block += 12;
  if (id === 'energy') c.energy += 2;
  if (id === 'strength') c.strength += 2;
  if (id === 'poison' && target) target.poison += 10;
  if (id === 'heal') heal(Math.round(G.maxHp * 0.2));
  G.potions.splice(idx, 1);
  log(`🧪 Used ${POTIONS.find(p => p.id === id).name}.`);
  checkCombatEnd(); render();
}
function endTurn() {
  const c = G.combat;
  for (const p of c.powers) if (p.retainBlock) c.block += p.retainBlock;
  c.discard.push(...c.hand); c.hand = [];
  // Poison ticks at enemy turn start
  for (const e of c.enemies) {
    if (e.hp > 0 && e.poison > 0) {
      const tick = e.poison + (hasRelic('oddMushroom') ? 2 : 0);
      e.hp -= tick; G.stats.damageDealt += tick;
      log(`☠ ${e.name} takes ${tick} Poison damage.`);
      e.poison = Math.max(0, e.poison - 1);
    }
  }
  if (checkCombatEnd()) { render(); return; }
  for (const e of c.enemies) {
    if (e.hp <= 0 || G.hp <= 0) continue;
    e.block = 0;
    const moves = (e.phase === 2 && e.def.phase2) ? e.def.phase2 : e.def.moves;
    const move = moves[e.moveIdx % moves.length];
    e.moveIdx++;
    if (move.kind === 'attack') {
      let d = Math.max(1, Math.round((move.dmg + e.strength) * 0.75));
      if (e.weak > 0) d = Math.floor(d * 0.75);
      for (let h = 0; h < (move.hits || 1); h++) damagePlayer(d);
      log(`${e.icon} ${e.name} attacks for ${d}${move.hits > 1 ? '×' + move.hits : ''}.`);
    } else if (move.kind === 'block') { e.block += move.amt; log(`${e.icon} ${e.name} gains ${move.amt} Block.`); }
    else if (move.kind === 'buff') { e.strength += move.str; log(`${e.icon} ${e.name} uses ${move.label}: +${move.str} Strength.`); }
    else if (move.kind === 'debuff') {
      if (move.weak) c.weak = (c.weak || 0) + move.weak;
      if (move.vuln) c.vuln = (c.vuln || 0) + move.vuln;
      log(`${e.icon} ${e.name} uses ${move.label}!`);
    } else if (move.kind === 'poison') { c.poison = (c.poison || 0) + move.amt; log(`${e.icon} ${e.name} poisons you (${move.amt}).`); }
    if (e.weak > 0) e.weak--;
    if (e.vuln > 0) e.vuln--;
  }
  if (c.poison > 0) { G.hp -= c.poison; log(`☠ You take ${c.poison} Poison damage.`); c.poison--; }
  if (c.weak > 0) c.weak--;
  if (G.hp <= 0) { gameOver(false); return; }
  startTurn(false);
}
function checkCombatEnd() {
  const c = G.combat; if (!c) return true;
  if (G.hp <= 0) { gameOver(false); return true; }
  if (c.enemies.every(e => e.hp <= 0)) { winCombat(); return true; }
  return false;
}
function winCombat() {
  const c = G.combat;
  G.stats.fights++;
  if (c.elite) G.stats.elites++;
  if (c.boss) G.stats.bosses++;
  if (hasRelic('burningBlood')) heal(6);
  if (hasRelic('meat') && G.hp < G.maxHp / 2) heal(12);
  const gold = gainGold(c.boss ? ri(90, 120) : c.elite ? ri(35, 55) : ri(12, 28));
  let relic = null;
  if (c.elite || c.boss) {
    const unowned = RELICS.filter(r => !G.relics.includes(r.id));
    if (unowned.length) { relic = pick(unowned); G.relics.push(relic.id); }
  }
  let potion = null;
  if (rng() < 0.45 && G.potions.length < 3) { potion = pick(POTIONS); G.potions.push(potion.id); }
  const choices = hasRelic('prayerWheel') ? 4 : 3;
  const cards = [];
  while (cards.length < choices) {
    const roll = rng();
    const rarity = c.boss ? (roll < 0.5 ? 'rare' : 'uncommon') : roll < 0.08 ? 'rare' : roll < 0.38 ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter(id => CARDS[id].rarity === rarity);
    const id = pick(pool.length ? pool : REWARD_POOL);
    if (!cards.includes(id)) cards.push(id);
  }
  G.reward = { gold, relic, potion, cards, boss: c.boss };
  G.combat = null;
  ui.screen = 'reward';
}
function afterReward() {
  G.reward = null;
  if (G.stats.bosses > G.act) { // boss of current act defeated
    if (G.act >= 2) { gameOver(true); return; }
    G.act++; heal(Math.round(G.maxHp * 0.35)); genMap();
    ui.message = `Act cleared! You recover and descend into ${ACTS[G.act].name}.`;
  }
  ui.screen = 'map'; render();
}
function gameOver(won) {
  ui.screen = won ? 'victory' : 'defeat';
  render();
}

// ---------- Shop / rest / events ----------
function openShop() {
  const cards = shuffle([...REWARD_POOL]).slice(0, 5).map(id => ({
    id, price: CARDS[id].rarity === 'rare' ? ri(140, 170) : CARDS[id].rarity === 'uncommon' ? ri(70, 95) : ri(40, 60), sold:false }));
  const unowned = RELICS.filter(r => !G.relics.includes(r.id));
  G.shop = { cards, relic: unowned.length ? { ...pick(unowned), price: ri(140, 180), sold:false } : null,
             potion: { ...pick(POTIONS), price: 50, sold:false }, removePrice: 75, removed:false };
  ui.screen = 'shop'; ui.message = 'The merchant grins. "Fine wares, traveller."'; render();
}
function randomRelic() {
  const unowned = RELICS.filter(r => !G.relics.includes(r.id));
  if (!unowned.length) return null;
  const r = pick(unowned); G.relics.push(r.id); return r;
}
function eventChoice(fx) {
  const done = msg => { ui.message = msg; ui.screen = 'map'; render(); };
  if (fx === 'leave') return done('You walk on.');
  if (fx === 'heal15') return done(`You pray. Healed ${heal(15)} HP.`);
  if (fx === 'heal20') return done(`You drink deep. Healed ${heal(20)} HP.`);
  if (fx === 'heal12') return done(`You rest. Healed ${heal(12)} HP.`);
  if (fx === 'offerUpgrade') {
    if (G.gold < 50) return done('You cannot afford the offering.');
    G.gold -= 50;
    const cands = G.deck.filter(d => !d.upgraded);
    if (cands.length) { const c = pick(cands); c.upgraded = true; return done(`The shrine upgrades your ${CARDS[c.id].name}!`); }
    return done('The shrine hums, but your deck is already honed.');
  }
  if (fx === 'buyRare') {
    if (G.gold < 90) return done('"Come back with coin," the ghost sighs.');
    G.gold -= 90;
    const id = pick(REWARD_POOL.filter(i => CARDS[i].rarity === 'rare'));
    G.deck.push({ id, upgraded:false });
    return done(`You bought ${CARDS[id].name}!`);
  }
  if (fx === 'buyRelic') {
    if (G.gold < 120) return done('The smith shakes her head at your purse.');
    G.gold -= 120; const r = randomRelic();
    return done(r ? `You gain the ${r.icon} ${r.name}!` : 'Nothing left to buy.');
  }
  if (fx === 'trialRelic') {
    G.hp -= 12; const r = randomRelic();
    if (G.hp <= 0) return gameOver(false);
    return done(`You endure the coals (-12 HP) and gain ${r ? r.icon + ' ' + r.name : 'glory'}!`);
  }
  if (fx === 'freeRare') {
    const id = pick(REWARD_POOL.filter(i => CARDS[i].rarity === 'rare'));
    G.deck.push({ id, upgraded:false });
    return done(`You learn ${CARDS[id].name}!`);
  }
  if (fx === 'removeCard') { ui.deckPick = 'remove'; ui.screen = 'deckpick'; render(); return; }
  if (fx === 'upgradeChoice') { ui.deckPick = 'upgrade'; ui.screen = 'deckpick'; render(); return; }
}

// ---------- Rendering ----------
function topBar() {
  return `<header class="topbar">
    <div class="brand">🔥 EMBERFALL</div>
    <div class="stat hp">❤ ${Math.max(0, G.hp)}/${G.maxHp}</div>
    <div class="stat gold">🪙 ${G.gold}</div>
    <div class="stat">🗺 ${ACTS[G.act].name.split('—')[0]} · Floor ${G.floor}</div>
    <div class="stat relics" title="${esc(G.relics.map(id => relicById(id).name + ': ' + relicById(id).text).join(' | '))}">${G.relics.map(id => relicById(id).icon).join(' ')}</div>
    <button class="btn small" data-act="deck">🂠 Deck (${G.deck.length})</button>
    <button class="btn small" data-act="help">? Help (H)</button>
  </header>`;
}
function cardHtml(inst, opts = {}) {
  const c = cardOf(inst);
  const playable = opts.playable;
  return `<div class="card ${c.type} ${c.rarity} ${opts.selected ? 'selected' : ''} ${playable === false ? 'unplayable' : ''}"
    ${opts.attrs || ''} role="button" aria-label="${esc(c.name)}">
    <div class="card-cost">${c.cost}</div>
    <div class="card-name">${esc(c.name)}</div>
    <div class="card-icon">${c.icon}</div>
    <div class="card-type">${c.type} · ${c.rarity}</div>
    <div class="card-text">${esc(c.text)}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
  </div>`;
}
function renderTitle() {
  app.innerHTML = `<div class="screen title-screen">
    <h1 class="game-title">🔥 EMBERFALL 🔥</h1>
    <p class="subtitle">A roguelike deckbuilder — climb 3 acts, build your deck, slay the Ember Heart.</p>
    <p class="subtitle small">Branching maps · enemy intents · poison, weak &amp; vulnerable · relics, potions, shops, events, elites and phased bosses.</p>
    <h2>Choose your hero</h2>
    <div class="class-row">${CLASSES.map((c, i) => `
      <div class="class-card" data-act="class" data-i="${i}" role="button">
        <div class="class-icon">${c.icon}</div><h3>${c.name}</h3>
        <p>❤ ${c.hp} HP · 🪙 ${c.gold} gold</p><p>${c.blurb}</p>
        <p class="small">Relic: ${relicById(c.relic).icon} ${relicById(c.relic).name} — ${relicById(c.relic).text}</p>
        <p class="small">Starting deck: ${c.deck.length} cards</p>
      </div>`).join('')}</div>
    <p class="controls-hint">🖱 Click cards &amp; enemies · ⌨ 1–9 select card, ←/→ target, Enter play, E end turn, D deck, H help</p>
  </div>`;
}
function renderMap() {
  const avail = new Set(availableNodes().map(n => n.id));
  const W = 880, rowH = 56, H = 9 * rowH + 30;
  const pos = n => ({ x: n.kind === 'boss' ? W / 2 : 110 + n.col * ((W - 220) / 3), y: H - 40 - n.row * rowH });
  let lines = '', nodes = '';
  for (const row of G.map) for (const n of row) {
    const p = pos(n);
    for (const nid of n.next) { const t = nodeById(nid); const q = pos(t);
      lines += `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" class="map-line ${n.done && avail.has(nid) ? 'live' : ''}"/>`; }
  }
  for (const row of G.map) for (const n of row) {
    const p = pos(n);
    const cls = n.done ? 'done' : avail.has(n.id) ? 'avail' : 'locked';
    nodes += `<g class="map-node ${cls} ${n.kind}" ${avail.has(n.id) ? `data-act="node" data-id="${n.id}"` : ''} transform="translate(${p.x},${p.y})">
      <circle r="${n.kind === 'boss' ? 30 : 23}"></circle>
      <text y="7" class="node-icon">${NODE_ICON[n.kind]}</text>
      <text y="${n.kind === 'boss' ? 46 : 38}" class="node-label">${NODE_NAME[n.kind]}</text></g>`;
  }
  app.innerHTML = `${topBar()}<div class="screen">
    <h2>${ACTS[G.act].name}</h2><p class="message">${esc(ui.message)}</p>
    <div class="map-wrap"><svg viewBox="0 0 ${W} ${H}" class="map-svg">${lines}${nodes}</svg></div>
    <p class="controls-hint">⚔ Fight · 👹 Elite (relic!) · ❓ Event · 🔥 Rest · 🛒 Shop · 💀 Boss — click a glowing node to travel.</p>
  </div>${overlayHtml()}`;
}
function enemyHtml(e, i) {
  const moves = (e.phase === 2 && e.def.phase2) ? e.def.phase2 : e.def.moves;
  const move = moves[e.moveIdx % moves.length];
  const pct = Math.max(0, Math.round(e.hp / e.maxHp * 100));
  const statuses = [
    e.poison ? `☠${e.poison}` : '', e.weak ? `🌀Weak ${e.weak}` : '',
    e.vuln ? `🎯Vuln ${e.vuln}` : '', e.strength ? `💪+${e.strength}` : '', e.block ? `🛡${e.block}` : '',
  ].filter(Boolean).join(' ');
  return `<div class="enemy ${e.hp <= 0 ? 'dead' : ''} ${ui.target === i ? 'targeted' : ''} ${e.def.boss ? 'boss' : ''} ${e.def.elite ? 'elite' : ''}"
      data-act="enemy" data-i="${i}" role="button">
    <div class="intent" title="Enemy intent">${e.hp > 0 ? intentLabel(move, e) : '💀'}</div>
    <div class="enemy-icon">${e.icon}</div>
    <div class="enemy-name">${e.name}${e.phase === 2 ? ' 🔥P2' : ''}</div>
    <div class="hpbar"><div class="hpfill" style="width:${pct}%"></div><span>${Math.max(0, e.hp)}/${e.maxHp}</span></div>
    <div class="statuses">${statuses || '&nbsp;'}</div>
  </div>`;
}
function renderCombat() {
  const c = G.combat;
  const playerStatuses = [
    c.block ? `🛡 Block ${c.block}` : '', c.strength ? `💪 Strength +${c.strength}` : '',
    c.dexterity ? `👣 Dexterity +${c.dexterity}` : '', c.poison ? `☠ Poison ${c.poison}` : '',
    c.weak ? `🌀 Weak ${c.weak}` : '', c.powers.length ? '✨ ' + c.powers.map(p => p.name).join(', ') : '',
  ].filter(Boolean).join(' · ');
  app.innerHTML = `${topBar()}<div class="screen combat">
    <div class="combat-head"><h2>${c.boss ? '💀 BOSS' : c.elite ? '👹 ELITE' : '⚔ Combat'} — Turn ${c.turn}</h2>
    <div class="log">${ui.log.map(l => `<div>${esc(l)}</div>`).join('')}</div></div>
    <div class="enemies">${c.enemies.map(enemyHtml).join('')}</div>
    <div class="player-row">
      <div class="hero">${G.cls.icon}<div class="hero-name">${G.cls.name}</div>
        <div class="hpbar big"><div class="hpfill" style="width:${Math.max(0, G.hp / G.maxHp * 100)}%"></div><span>❤ ${Math.max(0, G.hp)}/${G.maxHp}</span></div>
        <div class="statuses">${playerStatuses || '&nbsp;'}</div></div>
      <div class="energy" title="Energy">⚡ ${c.energy}/${c.maxEnergy}</div>
      <div class="piles">
        <div class="pile">🂠 Draw<br><b>${c.drawPile.length}</b></div>
        <div class="pile">🗑 Discard<br><b>${c.discard.length}</b></div>
        <div class="pile">🔥 Exhaust<br><b>${c.exhaust.length}</b></div>
      </div>
      <div class="potions">${G.potions.map((id, i) => { const p = POTIONS.find(x => x.id === id);
        return `<button class="btn potion" data-act="potion" data-i="${i}" title="${esc(p.name + ': ' + p.text)}">${p.icon} ${p.name}</button>`; }).join('') || '<span class="small">No potions</span>'}</div>
      <button class="btn end-turn" data-act="endturn">End Turn (E) ▶</button>
    </div>
    <p class="message">${esc(ui.message || 'Click a card to play it on the targeted enemy.')}</p>
    <div class="hand">${c.hand.map((inst, i) => cardHtml(inst, {
      selected: ui.selectedCard === i, playable: cardOf(inst).cost <= c.energy, key: i + 1,
      attrs: `data-act="card" data-i="${i}"` })).join('')}</div>
  </div>${overlayHtml()}`;
}
function renderReward() {
  const r = G.reward;
  app.innerHTML = `${topBar()}<div class="screen">
    <h2>🏆 Victory!</h2>
    <p class="message">Spoils: 🪙 +${r.gold} gold${r.relic ? ` · Relic ${r.relic.icon} <b>${r.relic.name}</b> (${r.relic.text})` : ''}${r.potion ? ` · Potion ${r.potion.icon} ${r.potion.name}` : ''}</p>
    <h3>Choose a card for your deck</h3>
    <div class="card-row">${r.cards.map(id => cardHtml({ id, upgraded:false }, { attrs:`data-act="reward-card" data-id="${id}"` })).join('')}</div>
    <button class="btn" data-act="skip-reward">Skip card</button>
  </div>${overlayHtml()}`;
}
function renderShop() {
  const s = G.shop;
  app.innerHTML = `${topBar()}<div class="screen">
    <h2>🛒 Merchant</h2><p class="message">${esc(ui.message)} You have 🪙 ${G.gold}.</p>
    <div class="card-row">${s.cards.map((item, i) => `<div class="shop-item">
      ${cardHtml({ id:item.id, upgraded:false }, { playable: !item.sold && G.gold >= item.price, attrs:`data-act="buy-card" data-i="${i}"` })}
      <div class="price">${item.sold ? 'SOLD' : '🪙 ' + item.price}</div></div>`).join('')}</div>
    <div class="shop-row">
      ${s.relic ? `<button class="btn" data-act="buy-relic" ${s.relic.sold || G.gold < s.relic.price ? 'disabled' : ''}>${s.relic.icon} ${s.relic.name} — 🪙${s.relic.price}<br><span class="small">${s.relic.text}</span></button>` : ''}
      <button class="btn" data-act="buy-potion" ${s.potion.sold || G.gold < s.potion.price || G.potions.length >= 3 ? 'disabled' : ''}>${s.potion.icon} ${s.potion.name} — 🪙${s.potion.price}</button>
      <button class="btn" data-act="remove-card" ${s.removed || G.gold < s.removePrice ? 'disabled' : ''}>🗑 Remove a card — 🪙${s.removePrice}</button>
      <button class="btn primary" data-act="leave-shop">Leave shop ▶</button>
    </div>
  </div>${overlayHtml()}`;
}
function renderRest() {
  app.innerHTML = `${topBar()}<div class="screen">
    <h2>🔥 Rest Site</h2><p class="message">${esc(ui.message)}</p>
    <div class="choice-row">
      <button class="btn big-choice" data-act="rest-heal">😴 Rest<br><span class="small">Heal 30% of max HP (+${Math.round(G.maxHp * 0.3)})</span></button>
      <button class="btn big-choice" data-act="rest-upgrade">🔨 Smith<br><span class="small">Upgrade a card in your deck</span></button>
    </div>
  </div>${overlayHtml()}`;
}
function renderEvent() {
  const ev = G.event;
  app.innerHTML = `${topBar()}<div class="screen">
    <div class="event-icon">${ev.icon}</div><h2>${ev.title}</h2>
    <p class="message">${esc(ev.text)}</p>
    <div class="choice-col">${ev.choices.map(ch =>
      `<button class="btn big-choice" data-act="event" data-fx="${ch.fx}">${esc(ch.label)}</button>`).join('')}</div>
  </div>${overlayHtml()}`;
}
function renderDeckPick() {
  const mode = ui.deckPick;
  app.innerHTML = `${topBar()}<div class="screen">
    <h2>${mode === 'upgrade' ? '🔨 Choose a card to upgrade' : '🗑 Choose a card to remove'}</h2>
    <div class="card-row wrap">${G.deck.map((inst, i) =>
      cardHtml(inst, { playable: mode !== 'upgrade' || !inst.upgraded, attrs:`data-act="deckpick" data-i="${i}"` })).join('')}</div>
    <button class="btn" data-act="cancel-pick">Cancel</button>
  </div>${overlayHtml()}`;
}
function renderEnd(won) {
  const s = G.stats;
  const score = s.fights * 100 + s.elites * 250 + s.bosses * 1000 + G.gold + G.deck.length * 10 + (won ? 2000 : 0);
  app.innerHTML = `<div class="screen title-screen">
    <h1 class="game-title">${won ? '🏆 THE EMBER HEART FALLS!' : '💀 YOU DIED'}</h1>
    <p class="subtitle">${won ? 'Three acts conquered. The Vale breathes again, hero.' : `The ${ACTS[G.act].name} claims another deckbuilder…`}</p>
    <div class="summary">
      <div>Hero<b>${G.cls.icon} ${G.cls.name}</b></div><div>Acts reached<b>${G.act + 1} / 3</b></div>
      <div>Floors climbed<b>${G.floor}</b></div><div>Fights won<b>${s.fights}</b></div>
      <div>Elites slain<b>${s.elites}</b></div><div>Bosses slain<b>${s.bosses}</b></div>
      <div>Cards played<b>${s.cardsPlayed}</b></div><div>Damage dealt<b>${s.damageDealt}</b></div>
      <div>Deck size<b>${G.deck.length}</b></div><div>Relics<b>${G.relics.length}</b></div>
      <div>Gold earned<b>${s.goldEarned}</b></div><div>Final score<b>${score}</b></div>
    </div>
    <p>${G.relics.map(id => relicById(id).icon).join(' ')}</p>
    <button class="btn primary big-choice" data-act="restart">🔄 New Run</button>
  </div>`;
}
function overlayHtml() {
  if (ui.overlay === 'help') return `<div class="overlay"><div class="panel">
    <h2>How to play Emberfall</h2>
    <p>Climb the branching map through <b>3 acts</b>. Each node is a fight, elite, event, rest, shop — and a boss ends every act.</p>
    <p><b>Combat:</b> you have ⚡3 Energy and draw 5 cards each turn. Click a card to play it on the targeted (glowing) enemy; click an enemy to target it. Enemy <b>intents</b> above their heads show what they will do next — block big attacks!</p>
    <p><b>Statuses:</b> ☠ Poison ticks each turn · 🌀 Weak = -25% attack damage · 🎯 Vulnerable = +50% damage taken · 💪 Strength adds attack damage · 🛡 Block absorbs damage and expires each turn.</p>
    <p><b>Deckbuilding:</b> after each fight choose 1 of 3 cards. Elites and bosses drop relics. Spend gold in shops, upgrade at rest sites, remove weak starter cards.</p>
    <p><b>Keys:</b> 1–9 select card · ←/→ change target · Enter play · E end turn · D deck · H help · Esc close.</p>
    <button class="btn primary" data-act="close-overlay">Close (Esc)</button></div></div>`;
  if (ui.overlay === 'deck') return `<div class="overlay"><div class="panel wide">
    <h2>🂠 Your deck (${G.deck.length} cards)</h2>
    <div class="card-row wrap small-cards">${[...G.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name)).map(inst => cardHtml(inst)).join('')}</div>
    <button class="btn primary" data-act="close-overlay">Close (Esc)</button></div></div>`;
  return '';
}
function render() {
  statusEl.textContent = ui.message || ui.screen;
  if (ui.screen === 'title') renderTitle();
  else if (ui.screen === 'map') renderMap();
  else if (ui.screen === 'combat') renderCombat();
  else if (ui.screen === 'reward') renderReward();
  else if (ui.screen === 'shop') renderShop();
  else if (ui.screen === 'rest') renderRest();
  else if (ui.screen === 'event') renderEvent();
  else if (ui.screen === 'deckpick') renderDeckPick();
  else if (ui.screen === 'victory') renderEnd(true);
  else if (ui.screen === 'defeat') renderEnd(false);
}

// ---------- Input ----------
app.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act;
  if (act === 'class') newRun(CLASSES[+el.dataset.i]);
  else if (act === 'node') enterNode(nodeById(el.dataset.id));
  else if (act === 'enemy') { ui.target = +el.dataset.i;
    if (ui.selectedCard >= 0) playCard(ui.selectedCard, ui.target); else render(); }
  else if (act === 'card') { const i = +el.dataset.i;
    if (ui.selectedCard === i) playCard(i, ui.target);
    else { ui.selectedCard = i; const c = cardOf(G.combat.hand[i]);
      if (c.aoe || c.type !== 'attack') playCard(i, ui.target); else render(); } }
  else if (act === 'endturn') endTurn();
  else if (act === 'potion') usePotion(+el.dataset.i);
  else if (act === 'reward-card') { G.deck.push({ id: el.dataset.id, upgraded:false });
    ui.message = `Added ${CARDS[el.dataset.id].name} to your deck.`; afterReward(); }
  else if (act === 'skip-reward') { ui.message = 'You skip the card. Lean deck, sharp deck.'; afterReward(); }
  else if (act === 'buy-card') { const item = G.shop.cards[+el.dataset.i];
    if (!item.sold && G.gold >= item.price) { G.gold -= item.price; item.sold = true;
      G.deck.push({ id:item.id, upgraded:false }); ui.message = `Bought ${CARDS[item.id].name}!`; } render(); }
  else if (act === 'buy-relic') { const r = G.shop.relic;
    if (r && !r.sold && G.gold >= r.price) { G.gold -= r.price; r.sold = true; G.relics.push(r.id);
      ui.message = `Bought ${r.icon} ${r.name}!`; } render(); }
  else if (act === 'buy-potion') { const p = G.shop.potion;
    if (!p.sold && G.gold >= p.price && G.potions.length < 3) { G.gold -= p.price; p.sold = true;
      G.potions.push(p.id); ui.message = `Bought ${p.icon} ${p.name}!`; } render(); }
  else if (act === 'remove-card') { ui.deckPick = 'shop-remove'; ui.screen = 'deckpick'; render(); }
  else if (act === 'leave-shop') { ui.screen = 'map'; ui.message = 'You leave the merchant behind.'; render(); }
  else if (act === 'rest-heal') { const h = heal(Math.round(G.maxHp * 0.3));
    ui.message = `You rest by the fire. Healed ${h} HP.`; ui.screen = 'map'; render(); }
  else if (act === 'rest-upgrade') { ui.deckPick = 'upgrade'; ui.screen = 'deckpick'; render(); }
  else if (act === 'event') eventChoice(el.dataset.fx);
  else if (act === 'deckpick') { const i = +el.dataset.i; const inst = G.deck[i];
    if (ui.deckPick === 'upgrade') { if (inst.upgraded) return; inst.upgraded = true;
      ui.message = `Upgraded ${CARDS[inst.id].name} → ${CARDS[inst.id].name}+!`; ui.screen = 'map'; }
    else if (ui.deckPick === 'shop-remove') { if (G.gold < G.shop.removePrice) return;
      G.gold -= G.shop.removePrice; G.shop.removed = true;
      ui.message = `Removed ${CARDS[inst.id].name} from your deck.`; G.deck.splice(i, 1); ui.screen = 'shop'; }
    else { ui.message = `Removed ${CARDS[inst.id].name} from your deck.`; G.deck.splice(i, 1); ui.screen = 'map'; }
    ui.deckPick = null; render(); }
  else if (act === 'cancel-pick') { ui.screen = ui.deckPick === 'shop-remove' ? 'shop' : 'map'; ui.deckPick = null; render(); }
  else if (act === 'deck') { ui.overlay = 'deck'; render(); }
  else if (act === 'help') { ui.overlay = 'help'; render(); }
  else if (act === 'close-overlay') { ui.overlay = null; render(); }
  else if (act === 'restart') { ui = { screen:'title', selectedCard:-1, target:0, overlay:null, log:[], message:'', deckPick:null }; render(); }
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { ui.overlay = null; ui.selectedCard = -1; render(); return; }
  if (ev.key.toLowerCase() === 'h') { ui.overlay = ui.overlay === 'help' ? null : 'help'; render(); return; }
  if (!G) return;
  if (ev.key.toLowerCase() === 'd') { ui.overlay = ui.overlay === 'deck' ? null : 'deck'; render(); return; }
  if (ui.screen !== 'combat' || !G.combat) return;
  if (/^[1-9]$/.test(ev.key)) { const i = +ev.key - 1;
    if (G.combat.hand[i]) { ui.selectedCard = i; render(); } }
  else if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
    const alive = G.combat.enemies.map((e, i) => i).filter(i => G.combat.enemies[i].hp > 0);
    let idx = alive.indexOf(ui.target);
    idx = (idx + (ev.key === 'ArrowRight' ? 1 : -1) + alive.length) % alive.length;
    ui.target = alive[idx]; render();
  }
  else if (ev.key === 'Enter' && ui.selectedCard >= 0) playCard(ui.selectedCard, ui.target);
  else if (ev.key.toLowerCase() === 'e') endTurn();
});

// Screenshot / demo states (?shot=combat|map|boss|reward) — deterministic rich scenes.
function shotState(kind) {
  seed = 424242;
  newRun(CLASSES[0]);
  G.deck.push({id:'whirlwind',upgraded:true},{id:'inflame',upgraded:false},{id:'adrenaline',upgraded:false},{id:'cleave',upgraded:true});
  G.relics.push('anchor','lantern','vajra','bagOfMarbles');
  G.potions = ['fire','block','strength'];
  G.gold = 187; G.hp = 63;
  if (kind === 'map') { G.floor = 4; const n = G.map[3][1]; G.node = G.map[2][1].id;
    G.map.flat().forEach(x => { if (x.row < 3) x.done = true; }); ui.message = 'Choose your path — an Elite guards a relic to the east…'; render(); }
  else if (kind === 'reward') { G.reward = { gold:42, relic:RELICS[5], potion:POTIONS[0], cards:['immolate','demonForm','catalyst'], boss:false };
    ui.screen = 'reward'; render(); }
  else { G.act = kind === 'boss' ? 2 : 1; G.floor = kind === 'boss' ? 23 : 11;
    startCombat(false, kind === 'boss');
    if (kind === 'combat') { G.combat.enemies = [makeEnemy('knight'), makeEnemy('wraith'), makeEnemy('pyreImp')];
      G.combat.enemies[0].poison = 6; G.combat.enemies[0].vuln = 2; G.combat.enemies[1].weak = 1; }
    else { G.combat.enemies[0].hp = 118; G.combat.enemies[0].phase = 2; G.combat.enemies[0].poison = 9; }
    G.combat.block = 14; G.combat.strength = 3;
    G.combat.hand = [{id:'whirlwind',upgraded:true},{id:'bash',upgraded:false},{id:'shrug',upgraded:true},{id:'inflame',upgraded:false},{id:'pommel',upgraded:false}];
    G.combat.energy = 3; ui.message = 'Your move — Whirlwind+ hits ALL enemies twice!';
    log('☠ Hollow Knight takes 6 Poison damage.'); render(); }
}
window.__emberfall = { get G() { return G; }, get ui() { return ui; }, newRun, enterNode, playCard, endTurn, CLASSES };
const shot = params.get('shot');
if (shot) shotState(shot); else render();
