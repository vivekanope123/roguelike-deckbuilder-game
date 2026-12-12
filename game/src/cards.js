// Emberfall card library: 40 cards across three classes and the neutral pool.
// Effect fields are interpreted by combat.js: dmg, hits, block, draw, energy,
// poison, weak, vuln, strength, heal, aoe, exhaust, selfHp, gold, retainBlock.
export const CARDS = {
  strike:{name:'Strike',cost:1,type:'attack',rarity:'starter',icon:'🗡',dmg:6,text:'Deal 6 damage.'},
  defend:{name:'Defend',cost:1,type:'skill',rarity:'starter',icon:'🛡',block:5,text:'Gain 5 Block.'},
  bash:{name:'Bash',cost:2,type:'attack',rarity:'starter',icon:'🔨',dmg:8,vuln:2,text:'Deal 8 damage. Apply 2 Vulnerable.'},
  emberBolt:{name:'Ember Bolt',cost:1,type:'attack',rarity:'starter',icon:'🔥',dmg:7,text:'Deal 7 damage.'},
  ward:{name:'Ward',cost:1,type:'skill',rarity:'starter',icon:'✨',block:6,text:'Gain 6 Block.'},
  venomStab:{name:'Venom Stab',cost:1,type:'attack',rarity:'starter',icon:'🐍',dmg:4,poison:3,text:'Deal 4 damage. Apply 3 Poison.'},
  shiv:{name:'Shiv',cost:0,type:'attack',rarity:'common',icon:'🔪',dmg:4,exhaust:1,text:'Deal 4 damage. Exhaust.'},
  cleave:{name:'Cleave',cost:1,type:'attack',rarity:'common',icon:'🪓',dmg:7,aoe:1,text:'Deal 7 damage to ALL enemies.'},
  ironWave:{name:'Iron Wave',cost:1,type:'attack',rarity:'common',icon:'🌊',dmg:5,block:5,text:'Deal 5 damage. Gain 5 Block.'},
  pommel:{name:'Pommel Strike',cost:1,type:'attack',rarity:'common',icon:'⚔',dmg:9,draw:1,text:'Deal 9 damage. Draw 1 card.'},
  shrug:{name:'Shrug It Off',cost:1,type:'skill',rarity:'common',icon:'💪',block:8,draw:1,text:'Gain 8 Block. Draw 1 card.'},
  twinFangs:{name:'Twin Fangs',cost:1,type:'attack',rarity:'common',icon:'🦷',dmg:5,hits:2,text:'Deal 5 damage twice.'},
  poisonDart:{name:'Poison Dart',cost:1,type:'skill',rarity:'common',icon:'🎯',poison:5,text:'Apply 5 Poison.'},
  trip:{name:'Trip',cost:0,type:'skill',rarity:'common',icon:'🪢',weak:2,vuln:2,exhaust:1,text:'Apply 2 Weak and 2 Vulnerable. Exhaust.'},
  flex:{name:'Flex',cost:0,type:'skill',rarity:'common',icon:'🏋',strength:2,text:'Gain 2 Strength.'},
  battleTrance:{name:'Battle Trance',cost:0,type:'skill',rarity:'common',icon:'🧠',draw:3,text:'Draw 3 cards.'},
  flameBarrier:{name:'Flame Barrier',cost:2,type:'skill',rarity:'common',icon:'🧱',block:12,text:'Gain 12 Block.'},
  wildSwing:{name:'Wild Swing',cost:1,type:'attack',rarity:'common',icon:'🌀',dmg:12,selfHp:2,text:'Deal 12 damage. Lose 2 HP.'},
  uppercut:{name:'Uppercut',cost:2,type:'attack',rarity:'uncommon',icon:'🥊',dmg:13,weak:1,vuln:1,text:'Deal 13 damage. Apply 1 Weak, 1 Vulnerable.'},
  bludgeon:{name:'Bludgeon',cost:3,type:'attack',rarity:'uncommon',icon:'🏏',dmg:32,text:'Deal 32 damage.'},
  whirlwind:{name:'Whirlwind',cost:2,type:'attack',rarity:'uncommon',icon:'🌪',dmg:9,hits:2,aoe:1,text:'Deal 9 damage to ALL enemies twice.'},
  inflame:{name:'Inflame',cost:1,type:'power',rarity:'uncommon',icon:'♨',strength:2,text:'Power: gain 2 Strength.'},
  metallicize:{name:'Metallicize',cost:1,type:'power',rarity:'uncommon',icon:'⚙',retainBlock:4,text:'Power: at end of turn, gain 4 Block.'},
  noxiousFumes:{name:'Noxious Fumes',cost:1,type:'power',rarity:'uncommon',icon:'☣',aoePoison:3,text:'Power: at turn start, apply 3 Poison to ALL.'},
  catalyst:{name:'Catalyst',cost:1,type:'skill',rarity:'uncommon',icon:'⚗',doublePoison:1,exhaust:1,text:'Double an enemy\'s Poison. Exhaust.'},
  corpseExplosion:{name:'Corpse Explosion',cost:2,type:'skill',rarity:'uncommon',icon:'💥',poison:8,aoe:1,text:'Apply 8 Poison to ALL enemies.'},
  footwork:{name:'Footwork',cost:1,type:'power',rarity:'uncommon',icon:'👣',dexterity:2,text:'Power: gain 2 Dexterity (Block +2).'},
  adrenaline:{name:'Adrenaline',cost:0,type:'skill',rarity:'uncommon',icon:'💉',energy:1,draw:2,exhaust:1,text:'Gain 1 Energy. Draw 2 cards. Exhaust.'},
  offering:{name:'Offering',cost:0,type:'skill',rarity:'rare',icon:'🩸',energy:2,draw:3,selfHp:6,exhaust:1,text:'Lose 6 HP. Gain 2 Energy. Draw 3. Exhaust.'},
  demonForm:{name:'Demon Form',cost:3,type:'power',rarity:'rare',icon:'👹',strengthPerTurn:3,text:'Power: at turn start, gain 3 Strength.'},
  barricade:{name:'Barricade',cost:3,type:'power',rarity:'rare',icon:'🏰',block:18,keepBlock:1,text:'Gain 18 Block. Block no longer expires.'},
  immolate:{name:'Immolate',cost:2,type:'attack',rarity:'rare',icon:'☄',dmg:21,aoe:1,text:'Deal 21 damage to ALL enemies.'},
  grandFinale:{name:'Grand Finale',cost:2,type:'attack',rarity:'rare',icon:'🎆',dmg:40,text:'Deal 40 damage.'},
  wraithForm:{name:'Wraith Form',cost:3,type:'power',rarity:'rare',icon:'👻',block:24,dexterity:3,text:'Gain 24 Block and 3 Dexterity.'},
  reap:{name:'Reaper',cost:2,type:'attack',rarity:'rare',icon:'💀',dmg:10,aoe:1,healPerHit:2,text:'Deal 10 to ALL. Heal 2 per enemy hit.'},
  greed:{name:'Greed',cost:1,type:'attack',rarity:'uncommon',icon:'🪙',dmg:10,gold:15,text:'Deal 10 damage. Gain 15 Gold.'},
  secondWind:{name:'Second Wind',cost:1,type:'skill',rarity:'uncommon',icon:'🍃',heal:8,exhaust:1,text:'Heal 8 HP. Exhaust.'},
  legSweep:{name:'Leg Sweep',cost:2,type:'skill',rarity:'uncommon',icon:'🦵',block:11,weak:2,text:'Gain 11 Block. Apply 2 Weak.'},
  piercingWail:{name:'Piercing Wail',cost:1,type:'skill',rarity:'common',icon:'📢',weak:3,aoe:1,exhaust:1,text:'ALL enemies gain 3 Weak. Exhaust.'},
  terror:{name:'Terror',cost:1,type:'skill',rarity:'common',icon:'😱',vuln:99,text:'Apply 99 Vulnerable.'},
};
export const REWARD_POOL = Object.keys(CARDS).filter(id => CARDS[id].rarity !== 'starter');
export function upgradedCard(id) {
  const base = CARDS[id];
  const c = { ...base, id, upgraded: true, name: base.name + '+' };
  if (c.dmg) c.dmg += Math.max(2, Math.round(c.dmg * 0.35));
  if (c.block) c.block += 3;
  if (c.poison) c.poison += 2;
  if (c.aoePoison) c.aoePoison += 1;
  if (c.strength) c.strength += 1;
  if (c.draw && c.cost > 0) c.draw += 1;
  if (c.cost >= 2 && !c.dmg) c.cost -= 1;
  c.text = describeCard(c);
  return c;
}
export function plainCard(id) { return { ...CARDS[id], id, upgraded: false }; }
export function describeCard(c) {
  const bits = [];
  if (c.dmg) bits.push(`Deal ${c.dmg} damage${c.hits > 1 ? ' ' + c.hits + ' times' : ''}${c.aoe ? ' to ALL enemies' : ''}.`);
  if (c.block) bits.push(`Gain ${c.block} Block.`);
  if (c.poison) bits.push(`Apply ${c.poison} Poison${c.aoe ? ' to ALL' : ''}.`);
  if (c.weak) bits.push(`Apply ${c.weak} Weak${c.aoe ? ' to ALL' : ''}.`);
  if (c.vuln) bits.push(`Apply ${c.vuln} Vulnerable.`);
  if (c.strength) bits.push(`Gain ${c.strength} Strength.`);
  if (c.dexterity) bits.push(`Gain ${c.dexterity} Dexterity.`);
  if (c.draw) bits.push(`Draw ${c.draw} card${c.draw > 1 ? 's' : ''}.`);
  if (c.energy) bits.push(`Gain ${c.energy} Energy.`);
  if (c.heal) bits.push(`Heal ${c.heal} HP.`);
  if (c.healPerHit) bits.push(`Heal ${c.healPerHit} per enemy hit.`);
  if (c.gold) bits.push(`Gain ${c.gold} Gold.`);
  if (c.selfHp) bits.push(`Lose ${c.selfHp} HP.`);
  if (c.doublePoison) bits.push("Double an enemy's Poison.");
  if (c.retainBlock) bits.push(`At end of turn, gain ${c.retainBlock} Block.`);
  if (c.aoePoison) bits.push(`At turn start, apply ${c.aoePoison} Poison to ALL.`);
  if (c.strengthPerTurn) bits.push(`At turn start, gain ${c.strengthPerTurn} Strength.`);
  if (c.keepBlock) bits.push('Block no longer expires.');
  if (c.exhaust) bits.push('Exhaust.');
  return bits.join(' ');
}
export const RELICS = [
  {id:'burningBlood',name:'Burning Blood',icon:'🩸',text:'Heal 6 HP after each combat.'},
  {id:'anchor',name:'Anchor',icon:'⚓',text:'Start each combat with 10 Block.'},
  {id:'lantern',name:'Lantern',icon:'🏮',text:'Gain 1 Energy on turn 1 of each combat.'},
  {id:'vajra',name:'Vajra',icon:'⚡',text:'Start each combat with 1 Strength.'},
  {id:'oddMushroom',name:'Odd Mushroom',icon:'🍄',text:'Enemies take +2 Poison damage per tick.'},
  {id:'bagOfMarbles',name:'Bag of Marbles',icon:'🔮',text:'ALL enemies start combat Vulnerable (1).'},
  {id:'meat',name:'Meat on the Bone',icon:'🍖',text:'Heal 12 HP when below half after combat.'},
  {id:'goldenIdol',name:'Golden Idol',icon:'🗿',text:'Gain 25% more Gold.'},
  {id:'prayerWheel',name:'Prayer Wheel',icon:'☸',text:'Card rewards offer 4 choices.'},
  {id:'toughBandages',name:'Tough Bandages',icon:'🩹',text:'Gain 3 Block whenever you Exhaust a card.'},
  {id:'kunai',name:'Kunai',icon:'🗡',text:'Every 3 Attacks in a turn: +1 Dexterity.'},
  {id:'shuriken',name:'Shuriken',icon:'✴',text:'Every 3 Attacks in a turn: +1 Strength.'},
];
export const POTIONS = [
  {id:'fire',name:'Fire Potion',icon:'🧪',text:'Deal 20 damage to an enemy.'},
  {id:'block',name:'Block Potion',icon:'🫧',text:'Gain 12 Block.'},
  {id:'energy',name:'Energy Potion',icon:'🔋',text:'Gain 2 Energy.'},
  {id:'strength',name:'Strength Potion',icon:'💪',text:'Gain 2 Strength.'},
  {id:'poison',name:'Poison Potion',icon:'☠',text:'Apply 10 Poison.'},
  {id:'heal',name:'Blood Potion',icon:'❤',text:'Heal 20% of max HP.'},
];
export const CLASSES = [
  {id:'knight',name:'Ember Knight',icon:'🛡',hp:80,gold:99,relic:'burningBlood',
   deck:['strike','strike','strike','strike','strike','defend','defend','defend','defend','bash'],
   blurb:'Heavy blows, iron defence. Heal after every fight.'},
  {id:'rogue',name:'Venom Rogue',icon:'🐍',hp:70,gold:99,relic:'oddMushroom',
   deck:['strike','strike','strike','strike','defend','defend','defend','defend','venomStab','venomStab'],
   blurb:'Poison melts armour. Cheap, fast, deadly over time.'},
  {id:'pyro',name:'Ash Pyromancer',icon:'🔥',hp:68,gold:120,relic:'lantern',
   deck:['emberBolt','emberBolt','emberBolt','emberBolt','ward','ward','ward','ward','cleave','battleTrance'],
   blurb:'Area fire and card draw. Fragile, explosive turns.'},
];
