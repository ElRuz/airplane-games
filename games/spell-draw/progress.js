/* Everything that carries over between duels: gear, loot, spell mastery, ranks and goals.
   No drawing in here. Two-player duels never use any of it. */
(function (root) {
  'use strict';
  const E = typeof module !== 'undefined' ? require('./engine.js') : root.Engine;
  // fx is read by mods() below. l = item level, 1 to 5
  const ITEMS = {
    oak:      { slot: 'wand', tier: 1, name: 'Oak Wand', col: '#b98256', tip: () => 'Plain, honest and yours.', fx: () => ({}) },
    quicksil: { slot: 'wand', tier: 1, name: 'Quicksilver', col: '#cfe3ee', tip: l => `Every spell flies ${10 + l * 3}% faster`, fx: l => ({ fly: 1.1 + l * 0.03 }) },
    cinder:   { slot: 'wand', tier: 2, set: 'dragon', name: 'Cinder Wand', col: '#ff6b35', tip: l => `Ember hits ${20 + l * 6}% harder`, fx: l => ({ power: { ember: 1.2 + l * 0.06 } }) },
    stormrod: { slot: 'wand', tier: 2, set: 'tempest', need: 'thunder', name: 'Storm Rod', col: '#ffe95c', tip: l => `Thunder hits ${20 + l * 6}% harder`, fx: l => ({ power: { thunder: 1.2 + l * 0.06 } }) },
    staff:    { slot: 'wand', tier: 2, set: 'mountain', need: 'boulder', name: 'Stone Staff', col: '#c98b5a', tip: l => `Boulder costs 1 less and hits ${l * 4}% harder`, fx: l => ({ cost: { boulder: 1 }, power: { boulder: 1 + l * 0.04 } }) },
    cane:     { slot: 'wand', tier: 2, need: 'serpent', name: 'Snake Cane', col: '#7ee081', tip: l => `Serpent costs 1 less and hits ${l * 4}% harder`, fx: l => ({ cost: { serpent: 1 }, power: { serpent: 1 + l * 0.04 } }) },
    echowand: { slot: 'wand', tier: 3, name: 'Wand of Echoes', col: '#f78fd0', tip: l => `Every combo gives back ${(1 + l * 0.2).toFixed(1)} mana, and you get 2 more seconds to finish one`, fx: l => ({ comboMana: 1 + l * 0.2, chain: 2 }) },
    twin:     { slot: 'wand', tier: 3, name: 'Twin Wand', col: '#c79bff', tip: l => `Every ${l >= 4 ? 'fourth' : 'fifth'} attack fires twice`, fx: l => ({ twin: l >= 4 ? 4 : 5 }) },
    glass:    { slot: 'wand', tier: 3, name: 'Glass Wand', col: '#d8f6ff', tip: l => `Perfect runes fire twice. Messy ones hit ${20 - l * 2}% softer`, fx: l => ({ glass: 0.8 + l * 0.02 }) },
    starwand: { slot: 'wand', tier: 3, need: 'star', name: 'Starcaller', col: '#ffd23f', tip: l => `Starfall costs 2 less and hits ${l * 4}% harder`, fx: l => ({ cost: { star: 2 }, power: { star: 1 + l * 0.04 } }) },
    plain:    { slot: 'robe', tier: 1, name: 'Apprentice Robe', col: '#ff6b5e', hat: '#d8433b', tip: () => 'Patched at the elbows.', fx: () => ({}) },
    moss:     { slot: 'robe', tier: 1, name: 'Mossweave', col: '#6fae5a', hat: '#3f7a3c', tip: l => `Heals ${(0.4 + l * 0.12).toFixed(1)} health a second`, fx: l => ({ heal: 0.4 + l * 0.12 }) },
    tortoise: { slot: 'robe', tier: 2, set: 'mountain', name: 'Tortoise Robe', col: '#8a7a55', hat: '#5d5238', tip: l => `Ward lasts ${30 + l * 8}% longer`, fx: l => ({ wardT: 1.3 + l * 0.08 }) },
    scale:    { slot: 'robe', tier: 2, set: 'dragon', name: 'Dragonscale', col: '#c2342f', hat: '#7d1c22', tip: l => `Anyone who hits you takes ${1 + l * 0.5} damage back`, fx: l => ({ thorns: 1 + l * 0.5 }) },
    galecloak:{ slot: 'robe', tier: 2, set: 'tempest', name: 'Gale Cloak', col: '#5fd8c9', hat: '#2a8f98', tip: l => `The first big hit each round is cut by ${40 + l * 6}%`, fx: l => ({ first: 0.4 + l * 0.06 }) },
    silk:     { slot: 'robe', tier: 2, need: 'mirror', name: 'Mirror Silk', col: '#f59ac9', hat: '#c2487f', tip: l => `Mirror costs 1 less and lasts ${l * 8}% longer`, fx: l => ({ cost: { mirror: 1 }, mirrorT: 1 + l * 0.08 }) },
    night:    { slot: 'robe', tier: 3, name: 'Nightcloak', col: '#3a3f78', hat: '#23264f', tip: l => `Every ${l >= 4 ? 'fourth' : 'fifth'} hit passes right through you`, fx: l => ({ dodge: l >= 4 ? 4 : 5 }) },
    weave:    { slot: 'robe', tier: 3, name: 'Starweave', col: '#2b57a5', hat: '#ffd23f', tip: l => `Mana refills ${8 + l * 2}% faster`, fx: l => ({ regen: 1.08 + l * 0.02 }) },
    none:     { slot: 'relic', tier: 0, name: 'Empty pocket', col: '#8a90a8', tip: () => 'Win chests to find a relic.', fx: () => ({}) },
    jar:      { slot: 'relic', tier: 1, name: 'Spark Jar', col: '#ffd23f', tip: l => `Every Spark throws a second one worth ${1 + l * 0.4} damage`, fx: l => ({ sparks: 1 + l * 0.4 }) },
    ink:      { slot: 'relic', tier: 1, name: 'Steady Quill', col: '#5ab8ff', tip: l => `Perfect runes hit ${20 + l * 4}% harder instead of 15%`, fx: l => ({ neat: 0.2 + l * 0.04 }) },
    coin:     { slot: 'relic', tier: 1, name: 'Lucky Coin', col: '#ffb52e', tip: l => `${20 + l * 8}% more stardust`, fx: l => ({ dust: 1.2 + l * 0.08 }) },
    sand:     { slot: 'relic', tier: 2, name: 'Last Sand', col: '#e9c46a', tip: l => `Below a third of your health, mana refills ${40 + l * 10}% faster`, fx: l => ({ last: 1.4 + l * 0.1 }) },
    heart:    { slot: 'relic', tier: 2, set: 'dragon', name: 'Ember Heart', col: '#ff6b35', tip: l => `Your burns do ${40 + l * 12}% more`, fx: l => ({ burn: 1.4 + l * 0.12 }) },
    bell:     { slot: 'relic', tier: 2, set: 'tempest', name: 'Storm Bell', col: '#ffe95c', tip: l => `The mana storm comes ${15 + l * 4} seconds sooner`, fx: l => ({ storm: 15 + l * 4 }) },
    magnet:   { slot: 'relic', tier: 2, set: 'mountain', name: 'Old Magnet', col: '#c98b5a', tip: l => `Perfect blocks are ${40 + l * 12}% easier to time`, fx: l => ({ perfect: 1.4 + l * 0.12 }) },
    comet:    { slot: 'relic', tier: 2, name: 'Comet Tail', col: '#9fdcf5', tip: l => `Charged casts cost 1 less and hit ${l * 3}% harder`, fx: l => ({ charge: 1, chargeX: 1 + l * 0.03 }) },
    collar:   { slot: 'relic', tier: 3, name: 'Cat Collar', col: '#ffb35c', tip: l => `A Familiar joins you for the first ${5 + l} seconds of every round`, fx: l => ({ pet: 5 + l }) },
    fang:     { slot: 'relic', tier: 3, name: 'Moon Fang', col: '#ff8fa3', tip: l => `Heals you for ${6 + l * 2}% of the damage you do`, fx: l => ({ drain: 0.06 + l * 0.02 }) }
  };
  const SETS = {
    dragon:   { name: 'Dragon set', items: ['cinder', 'scale', 'heart'], tip: 'Ember costs 1 less', fx: { cost: { ember: 1 } } },
    tempest:  { name: 'Tempest set', items: ['stormrod', 'galecloak', 'bell'], tip: 'Thunder costs 1 less', fx: { cost: { thunder: 1 } } },
    mountain: { name: 'Mountain set', items: ['staff', 'tortoise', 'magnet'], tip: 'Boulder smashes straight through Wards', fx: { smash: true } }
  };
  const TIER = ['', 'Common', 'Rare', 'Legendary'], TIERCOL = ['#d9deea', '#cfd8e6', '#8fd0ff', '#ffd23f'];
  const upCost = (id, l) => l >= 5 ? 0 : [0, 40, 80, 140, 220][l] * (ITEMS[id].tier === 3 ? 1.25 : 1);

  // spell mastery: casts needed for levels 2 to 5. A twist is chosen at level 3
  const CASTS = [0, 0, 12, 35, 80, 160];
  const lvl = n => { let l = 1; while (l < 5 && n >= CASTS[l + 1]) l++; return l; };
  const TWISTS = { mighty: { name: 'Mighty', tip: '18% stronger' }, swift: { name: 'Swift', tip: 'Flies 25% faster' }, thrifty: { name: 'Thrifty', tip: 'Costs less mana' }, lasting: { name: 'Lasting', tip: 'Lasts 30% longer' } };
  const twistsFor = id => ['ward', 'mirror', 'mend', 'familiar', 'gale'].includes(id) ? ['lasting', 'thrifty'].filter(t => id !== 'gale' || t !== 'lasting').concat(id === 'gale' ? ['mighty'] : []) : ['mighty', 'swift', 'thrifty'];

  const TITLES = ['Ink Stained', 'Apprentice', 'Scribbler', 'Rune Reader', 'Spark Thrower', 'Hedge Wizard', 'Ward Keeper', 'Conjurer', 'Storm Caller', 'Enchanter', 'Duelist', 'Spellwright', 'Sorcerer', 'Mage', 'High Mage', 'Star Reader', 'Archmage', 'Warden of Runes', 'Living Legend', 'Grand Magus'];
  const need = r => 50 + r * 22;
  const INKS = [{ rank: 1, name: 'Chalk', col: '#ffffff' }, { rank: 3, name: 'Ember ink', col: '#ff9a5c' }, { rank: 5, name: 'Sea ink', col: '#7fe3ff' }, { rank: 8, name: 'Leaf ink', col: '#a6f08a' }, { rank: 11, name: 'Rose ink', col: '#ffa3d8' }, { rank: 14, name: 'Gold ink', col: '#ffd23f' }, { rank: 18, name: 'Rainbow', col: 'rainbow' }];

  const GOALS = {
    combo3:   { text: 'Finish 3 combos', n: 3, get: t => t.combos }, combo6: { text: 'Finish 8 combos', n: 8, get: t => t.combos, r: 4 },
    perfect2: { text: 'Land 2 perfect blocks', n: 2, get: t => t.perfect, r: 2 }, neat8: { text: 'Draw 8 perfect runes', n: 8, get: t => t.neat },
    charge4:  { text: 'Hit with 4 charged casts', n: 4, get: t => t.charged, key: 'charge' }, clash4: { text: 'Beat 4 spells in the air', n: 4, get: t => t.beat },
    healthy:  { text: 'Win a round above 70 health', n: 1, get: t => t.healthy }, fast: { text: 'Win a round in under 30 seconds', n: 1, get: t => t.fast },
    noward:   { text: 'Win a round without a Ward', n: 1, get: t => t.noward }, wins3: { text: 'Win 3 duels', n: 3, get: t => t.win },
    variety:  { text: 'Use 6 different runes in one duel', n: 1, get: t => Object.keys(t.casts).length >= 6 ? 1 : 0, runes: 6 },
    reflect2: { text: 'Bounce back 2 spells with Mirror', n: 2, get: t => t.reflect, rune: 'mirror' }, steal3: { text: 'Steal mana 4 times', n: 4, get: t => t.steal, rune: 'pilfer' },
    bolts:    { text: 'Cast Thunder 8 times', n: 8, get: t => t.casts.thunder || 0, rune: 'thunder' }, rocks: { text: 'Cast Boulder 6 times', n: 6, get: t => t.casts.boulder || 0, rune: 'boulder' },
    snakes:   { text: 'Cast Serpent 6 times', n: 6, get: t => t.casts.serpent || 0, rune: 'serpent' }, starfall: { text: 'Cast Starfall 3 times', n: 3, get: t => t.casts.star || 0, rune: 'star' }
  };
  const BLANK = () => ({ dust: 0, xp: 0, rank: 1, chest: 2, own: { oak: 1, plain: 1 }, wear: { wand: 'oak', robe: 'plain', relic: 'none' }, casts: {}, twist: {}, goals: [], ink: 0, boss: {}, duels: 0, fresh: [] });

  function mods(G) { // turns a save into the numbers the duel reads
    const m = { power: {}, cost: {}, flyS: {}, last_: {}, hp: (G.rank - 1) * 2, dmg: 1 };
    const add = f => { for (const k in f) { if (k === 'power') for (const s in f.power) m.power[s] = (m.power[s] || 1) * f.power[s]; else if (k === 'cost') for (const s in f.cost) m.cost[s] = (m.cost[s] || 0) + f.cost[s]; else m[k] = f[k]; } };
    for (const s of ['wand', 'robe', 'relic']) { const id = G.wear[s], l = G.own[id] || 1; add(ITEMS[id].fx(l)); if (s === 'wand') m.dmg *= 1 + 0.025 * (l - 1 + (ITEMS[id].tier - 1)); if (s === 'robe') m.hp += 5 * (l - 1 + (ITEMS[id].tier - 1)); }
    for (const k in SETS) if (SETS[k].items.every(i => Object.values(G.wear).includes(i))) { add(SETS[k].fx); m.set = k; }
    for (const id in E.SPELLS) { const l = lvl(G.casts[id] || 0), t = G.twist[id]; m.power[id] = (m.power[id] || 1) * (1 + 0.025 * (l - 1)) * (t === 'mighty' ? 1.18 : 1); if (t === 'swift') m.flyS[id] = 1.25; if (t === 'thrifty') m.cost[id] = (m.cost[id] || 0) + (E.SPELLS[id].cost >= 3 ? 1 : 0.5); if (t === 'lasting') m.last_[id] = 1.3; }
    return m;
  }
  const loot = (G, known, rnd = Math.random) => { // never a duplicate, never something you cannot use
    const l = Object.keys(ITEMS).filter(k => ITEMS[k].tier > 0 && !G.own[k] && (!ITEMS[k].need || known.includes(ITEMS[k].need)) && (ITEMS[k].tier < 3 || G.rank >= 5)); if (!l.length) return null;
    const relicless = !Object.keys(G.own).some(k => ITEMS[k].slot === 'relic'), w = k => (relicless && ITEMS[k].slot === 'relic' ? 6 : 1) * [0, 3, 2, 1][ITEMS[k].tier] * (Object.values(SETS).some(s => s.items.includes(k) && s.items.filter(i => G.own[i]).length === 2) ? 3 : 1);
    let r = rnd() * l.reduce((a, k) => a + w(k), 0); for (const k of l) if ((r -= w(k)) <= 0) return k; return l[0];
  };
  function newGoal(G, known, taught, rnd = Math.random) { const have = G.goals.map(g => g.id), l = Object.keys(GOALS).filter(k => { const g = GOALS[k]; return !have.includes(k) && k !== G.lastGoal && (!g.r || G.rank >= g.r) && (!g.rune || known.includes(g.rune)) && (!g.runes || known.length >= g.runes + 1) && (!g.key || taught.includes(g.key)); }); return { id: l[Math.floor(rnd() * l.length)], v: 0 }; }
  const tally = () => ({ casts: {}, combos: 0, perfect: 0, neat: 0, charged: 0, beat: 0, reflect: 0, steal: 0, healthy: 0, fast: 0, noward: 0, win: 0 });
  /* pays out a finished duel. Losing pays too. Returns everything worth showing. */
  function settle(G, t, o) { // o: win, mult, known, taught, boss
    const out = { lines: [], goals: [], spells: [], ranks: 0, chests: 0, rank0: G.rank, xp0: G.xp }, m = mods(G); G.duels++;
    let d = (o.win ? 24 : 12) + Math.min(12, t.combos * 2) + Math.min(9, t.perfect * 3) + Math.min(8, t.neat); if (o.boss && o.win) d += 40; d = Math.round(d * (o.mult || 1) * (m.dust || 1));
    let chest = o.boss && o.win ? 5 : o.win ? 2 : 1;
    G.goals.forEach((g, i) => { const q = GOALS[g.id]; g.v = Math.min(q.n, g.v + q.get(t)); if (g.v >= q.n) { out.goals.push(q.text); d += 25; chest++; G.lastGoal = g.id; G.goals[i] = null; } });
    G.goals = G.goals.filter(Boolean); while (G.goals.length < 3) G.goals.push(newGoal(G, o.known, o.taught));
    for (const id in t.casts) { const a = lvl(G.casts[id] || 0); G.casts[id] = (G.casts[id] || 0) + t.casts[id]; const b = lvl(G.casts[id]); if (b > a) out.spells.push({ id, l: b }); }
    G.dust += d; G.xp += d; out.dust = d; while (G.rank < 20 && G.xp >= need(G.rank)) { G.xp -= need(G.rank); G.rank++; out.ranks++; }
    G.chest += chest; out.gain = chest; while (G.chest >= 5) { G.chest -= 5; out.chests++; }
    return out;
  }
  const P = { ITEMS, SETS, TIER, TIERCOL, TITLES, INKS, GOALS, TWISTS, CASTS, twistsFor, upCost, lvl, need, BLANK, mods, loot, newGoal, tally, settle };
  root.Progress = P; if (typeof module !== 'undefined') module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
