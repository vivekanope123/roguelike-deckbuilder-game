// Enemy roster: 12 regulars, 3 elites, 3 act bosses with phase changes.
// Moves: {kind:'attack',dmg,hits} {kind:'block',amt} {kind:'buff',str}
//        {kind:'debuff',weak|vuln} {kind:'poison',amt} {kind:'summon',id}
export const ENEMIES = {
  cultist:{name:'Cultist',icon:'🧙',hp:[48,54],moves:[{kind:'buff',str:3,label:'Ritual'},{kind:'attack',dmg:6}]},
  jawWorm:{name:'Jaw Worm',icon:'🐛',hp:[40,44],moves:[{kind:'attack',dmg:7},{kind:'block',amt:6},{kind:'attack',dmg:11}]},
  louse:{name:'Red Louse',icon:'🪲',hp:[24,28],moves:[{kind:'attack',dmg:6},{kind:'attack',dmg:5}]},
  slime:{name:'Acid Slime',icon:'🟢',hp:[34,40],moves:[{kind:'attack',dmg:8},{kind:'debuff',weak:1,label:'Lick'},{kind:'attack',dmg:10}]},
  gremlin:{name:'Mad Gremlin',icon:'👺',hp:[30,36],moves:[{kind:'attack',dmg:4,hits:2},{kind:'attack',dmg:9}]},
  skeleton:{name:'Skeleton',icon:'💀',hp:[38,44],moves:[{kind:'attack',dmg:8},{kind:'block',amt:8},{kind:'attack',dmg:12}]},
  spider:{name:'Venom Spider',icon:'🕷',hp:[42,48],moves:[{kind:'poison',amt:3},{kind:'attack',dmg:9},{kind:'attack',dmg:7}]},
  thief:{name:'Sneaky Thief',icon:'🦝',hp:[44,50],moves:[{kind:'attack',dmg:10},{kind:'attack',dmg:7},{kind:'block',amt:10}]},
  knight:{name:'Hollow Knight',icon:'♞',hp:[62,70],moves:[{kind:'attack',dmg:12},{kind:'block',amt:12},{kind:'attack',dmg:8,hits:2}]},
  wraith:{name:'Wraith',icon:'👻',hp:[52,58],moves:[{kind:'debuff',vuln:2,label:'Hex'},{kind:'attack',dmg:11},{kind:'attack',dmg:14}]},
  golem:{name:'Stone Golem',icon:'🗿',hp:[78,86],moves:[{kind:'block',amt:14},{kind:'attack',dmg:16},{kind:'attack',dmg:10,hits:2}]},
  pyreImp:{name:'Pyre Imp',icon:'😈',hp:[36,42],moves:[{kind:'attack',dmg:6,hits:3},{kind:'buff',str:2,label:'Stoke'},{kind:'attack',dmg:13}]},
  // Elites
  nob:{name:'Gremlin Nob',icon:'👹',hp:[85,90],elite:true,moves:[{kind:'buff',str:2,label:'Enrage'},{kind:'attack',dmg:14},{kind:'attack',dmg:8,hits:2}]},
  sentry:{name:'Sentry Trio',icon:'🤖',hp:[95,100],elite:true,moves:[{kind:'attack',dmg:9,hits:2},{kind:'block',amt:12},{kind:'attack',dmg:18}]},
  taskmaster:{name:'Taskmaster',icon:'⛓',hp:[90,96],elite:true,moves:[{kind:'attack',dmg:12},{kind:'poison',amt:4},{kind:'attack',dmg:7,hits:3}]},
  // Bosses (phase 2 below 50% HP: stronger move set)
  guardian:{name:'The Guardian',icon:'🦁',hp:[150,150],boss:true,
    moves:[{kind:'attack',dmg:12,hits:2},{kind:'block',amt:16},{kind:'attack',dmg:24}],
    phase2:[{kind:'attack',dmg:16,hits:2},{kind:'buff',str:3,label:'Awaken'},{kind:'attack',dmg:30}]},
  hexaghost:{name:'Hexaghost',icon:'🔥',hp:[175,175],boss:true,
    moves:[{kind:'attack',dmg:8,hits:3},{kind:'debuff',weak:2,label:'Inferno'},{kind:'attack',dmg:26}],
    phase2:[{kind:'attack',dmg:10,hits:3},{kind:'buff',str:3,label:'Burn'},{kind:'attack',dmg:34}]},
  heart:{name:'The Ember Heart',icon:'❤‍🔥',hp:[210,210],boss:true,
    moves:[{kind:'attack',dmg:14,hits:2},{kind:'buff',str:2,label:'Beat'},{kind:'attack',dmg:30},{kind:'debuff',vuln:2,label:'Dread'}],
    phase2:[{kind:'attack',dmg:18,hits:2},{kind:'attack',dmg:38},{kind:'buff',str:4,label:'Frenzy'},{kind:'attack',dmg:12,hits:3}]},
};
export const ACTS = [
  {name:'Act I — The Ashen Vale',boss:'guardian',pool:['cultist','jawWorm','louse','slime','gremlin'],elites:['nob','sentry']},
  {name:'Act II — The Hollow City',boss:'hexaghost',pool:['skeleton','spider','thief','slime','pyreImp','wraith'],elites:['taskmaster','nob']},
  {name:'Act III — The Ember Deep',boss:'heart',pool:['knight','wraith','golem','pyreImp','spider','thief'],elites:['sentry','taskmaster']},
];
export const EVENTS = [
  {id:'shrine',icon:'⛩',title:'Forgotten Shrine',text:'An old shrine hums with residual power. Offer gold, or pray?',
   choices:[{label:'Offer 50 Gold — upgrade a random card',fx:'offerUpgrade'},{label:'Pray — heal 15 HP',fx:'heal15'},{label:'Leave',fx:'leave'}]},
  {id:'fountain',icon:'⛲',title:'Cleansing Fountain',text:'Clear water washes away curses and wounds alike.',
   choices:[{label:'Bathe — remove a card from your deck',fx:'removeCard'},{label:'Drink — heal 20 HP',fx:'heal20'}]},
  {id:'merchantGhost',icon:'👻',title:'Ghost Merchant',text:'"Psst. Rare cards, friend. No refunds, no questions."',
   choices:[{label:'Buy a rare card — 90 Gold',fx:'buyRare'},{label:'Decline',fx:'leave'}]},
  {id:'forge',icon:'🔨',title:'Wandering Forge',text:'A smith works a travelling anvil, sparks flying.',
   choices:[{label:'Forge — upgrade a card of your choice',fx:'upgradeChoice'},{label:'Sharpen — gain a relic for 120 Gold',fx:'buyRelic'}]},
  {id:'trial',icon:'⚖',title:'Trial of Embers',text:'Walk the coals and be rewarded — if you endure.',
   choices:[{label:'Walk — lose 12 HP, gain a relic',fx:'trialRelic'},{label:'Refuse',fx:'leave'}]},
  {id:'library',icon:'📚',title:'Sunken Library',text:'Drowned tomes whisper forgotten techniques.',
   choices:[{label:'Study — add a rare card to your deck',fx:'freeRare'},{label:'Rest among books — heal 12 HP',fx:'heal12'}]},
];
export function intentLabel(move, enemy) {
  const str = enemy.strength || 0;
  if (move.kind === 'attack') {
    let d = Math.max(1, Math.round((move.dmg + str) * 0.75));
    if (enemy.weak > 0) d = Math.floor(d * 0.75);
    return `⚔ ${d}${move.hits > 1 ? '×' + move.hits : ''}`;
  }
  if (move.kind === 'block') return `🛡 ${move.amt}`;
  if (move.kind === 'buff') return `💪 ${move.label || 'Buff'}`;
  if (move.kind === 'debuff') return `🌀 ${move.label || 'Debuff'}`;
  if (move.kind === 'poison') return `☠ ${move.amt}`;
  return '❓';
}
