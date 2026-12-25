/* Duel rules and rival brains. No drawing or sound in here, so it can be simulated. */
(function (root) {
  'use strict';
  // dmg = damage and also how strong the shot is when two shots collide. fly = seconds to cross the arena.
  const SPELLS = {
    spark:   { name: 'Spark',    cost: 1, dmg: 3,  fly: 1.0, draw: 0.3,  color: '#ffd23f', tip: 'Quick poke. Swipe a straight line.' },
    ember:   { name: 'Ember',    cost: 2, dmg: 7,  fly: 1.7, draw: 0.5,  color: '#ff6b35', tip: 'A fireball that keeps burning. Beats Frost.' },
    ward:    { name: 'Ward',     cost: 2, dmg: 0,  fly: 0,   draw: 0.65, color: '#2ec4b6', tip: 'A shield that stops one spell. Big spells still do half damage.' },
    frost:   { name: 'Frost',    cost: 2, dmg: 6,  fly: 1.9, draw: 0.5,  color: '#4cc9f0', tip: 'Slows your rival’s mana. Beats Boulder.' },
    boulder: { name: 'Boulder',  cost: 4, dmg: 24, fly: 3.0, draw: 0.85, color: '#c98b5a', tip: 'Slow, but hits very hard. Beats Thunder.' },
    thunder: { name: 'Thunder',  cost: 3, dmg: 12, fly: 1.1, draw: 0.75, color: '#ffe95c', tip: 'Very fast. Beats Ember.' },
    mirror:  { name: 'Mirror',   cost: 3, dmg: 0,  fly: 0,   draw: 0.8,  color: '#f78fd0', tip: 'For one second, any spell bounces back, stronger.' },
    mend:    { name: 'Mend',     cost: 3, dmg: 0,  fly: 0,   draw: 0.9,  color: '#7bd850', tip: 'Heals over 3 seconds. A solid hit stops it.' },
    pilfer:  { name: 'Pilfer',   cost: 2, dmg: 1,  fly: 1.6, draw: 0.75, color: '#b8c4ff', tip: 'A thieving bird steals 3 mana.' },
    star:    { name: 'Starfall', cost: 7, dmg: 32, fly: 2.8, draw: 1.4,  color: '#fff3b0', tip: 'The biggest spell there is.' },
    gale:    { name: 'Gale',     cost: 2, dmg: 0,  fly: 0,   draw: 0.7,  color: '#a8f0c6', tip: 'Slows their spells and speeds yours up.' },
    serpent: { name: 'Serpent',  cost: 3, dmg: 11, fly: 2.1, draw: 0.7,  color: '#7ee081', tip: 'Goes straight through a Ward.' },
    familiar:{ name: 'Familiar', cost: 4, dmg: 0,  fly: 0,   draw: 0.8,  color: '#ffb35c', tip: 'A cat that keeps throwing sparks until it is hit hard.' },
    tide:    { name: 'Tide',     cost: 3, dmg: 11, fly: 2.4, draw: 0.8,  color: '#5aa9ff', tip: 'A wave that sweeps small spells out of the air.' },
    tangle:  { name: 'Tangle',   cost: 2, dmg: 6,  fly: 1.8, draw: 0.9,  color: '#c79bff', tip: 'Your rival cannot cast for a moment.' }
  };
  const ORDER = ['spark', 'ember', 'ward', 'frost', 'boulder', 'thunder', 'mirror', 'mend', 'pilfer', 'star', 'gale', 'serpent', 'familiar', 'tide', 'tangle'];
  const BEATS = { ember: 'frost', frost: 'boulder', boulder: 'thunder', thunder: 'ember' };
  const COUNTER = { frost: 'ember', boulder: 'frost', thunder: 'boulder', ember: 'thunder' };
  // cast the first rune, then the second within CHAIN seconds. Same mana, better second spell.
  const CHAIN = 4, COMBOS = [
    { a: 'spark', b: 'ember', name: 'Fireworks', tip: 'Three extra sparks fly behind the Ember.' },
    { a: 'ward', b: 'ember', name: 'Dragon Breath', tip: 'A huge Ember that burns for longer.' },
    { a: 'ember', b: 'boulder', name: 'Meteor', tip: 'A burning Boulder that falls much faster.' },
    { a: 'frost', b: 'boulder', name: 'Avalanche', tip: 'Three rocks in a row. One Ward will not do.' },
    { a: 'gale', b: 'ember', name: 'Wildfire', tip: 'Three Embers on the wind.' },
    { a: 'frost', b: 'thunder', name: 'Shatter', tip: 'Hits harder and freezes their mana.' },
    { a: 'mirror', b: 'serpent', name: 'Twin Serpents', tip: 'Two snakes, one after the other.' },
    { a: 'mend', b: 'ward', name: 'Sanctuary', tip: 'A long Ward that stops two spells.' },
    { a: 'familiar', b: 'spark', name: 'Pounce', tip: 'The cat throws five sparks at once.' },
    { a: 'pilfer', b: 'star', name: 'Stolen Sky', tip: 'Starfall for 3 mana less.' },
    { a: 'thunder', b: 'tide', name: 'Live Wire', tip: 'An electric wave that also ties up their wand.' },
    { a: 'tangle', b: 'serpent', name: 'Constrictor', tip: 'The snake squeezes: double damage.' }
  ];
  const combo = (a, b) => COMBOS.find(c => c.a === a && c.b === b);
  const CHARGE = 2; // extra mana for a charged cast
  const CHARMS = {
    robes:   { name: 'Thick Robes',     tip: '+20 health' },
    quill:   { name: 'Quick Quill',     tip: 'Mana refills 15% faster' },
    moon:    { name: 'Full Moon',       tip: 'Start every round with 8 mana' },
    phoenix: { name: 'Phoenix Feather', tip: 'Once a round, survive a final blow' },
    glove:   { name: 'Spark Glove',     tip: 'Spark hits for 2 more' },
    kindle:  { name: 'Kindling',        tip: 'Ember burns twice as long' },
    echo:    { name: 'Echo Ring',       tip: 'A Ward that blocks gives back 2 more mana' },
    winter:  { name: 'Deep Winter',     tip: 'Frost slows for 2 more seconds', need: 'frost' },
    stones:  { name: 'Heavy Stones',    tip: 'Boulder hits for 5 more', need: 'boulder' },
    jar:     { name: 'Storm Jar',       tip: 'Thunder hits for 3 more', need: 'thunder' },
    glass:   { name: 'Long Glass',      tip: 'Mirror lasts twice as long', need: 'mirror' },
    sap:     { name: 'Honey Sap',       tip: 'Mend heals 8 more', need: 'mend' }
  };
  const MAXMANA = 10, STORM_AT = 62, FLAIR = [1, 0.55, 0.75, 1, 1.2];

  class Player {
    constructor(o = {}) {
      this.charms = o.charms || []; this.spells = o.spells || ORDER;
      const m = this.m = o.mods || {}; this.max = (o.hp || 100) + (this.has('robes') ? 20 : 0) + (m.hp || 0); this.hp = Math.min(this.max, o.now || this.max);
      this.mana = this.has('moon') ? 8 : 5; this.regen = (o.regen || 1) * (this.has('quill') ? 1.15 : 1) * (m.regen || 1);
      this.ward = this.mirror = this.chill = this.burn = this.mend = 0; this.feather = this.has('phoenix'); this.queue = null; this.stats = {}; this.tangled = this.wardAge = 0; this.wardHits = 1; this.pet = null; this.last = null; this.combos = 0; this.recent = []; this.lock = null; this.nap = this.gone = this.planets = 0; this.down = false; this.copy = !!o.copy; this.heave = !!o.heave; this.boulders = 0; this.prev = null; this.shotsFired = this.hitsTaken = 0; this.firstHit = m.first || 0; if (m.pet) this.pet = { t: m.pet, next: 1.5 };
      this.armor = o.armor || 0; this.auto = !!o.auto; this.cracked = this.ink = this.fly = 0;
    }
    // variety is power: looks at the last four runes. Repeating yourself weakens a spell, mixing strengthens it
    get flair() { if (this.auto) return 1; const n = this.recent.length; return FLAIR[Math.min(n < 4 ? 3 : 4, new Set(this.recent).size + 4 - n)]; }
    has(c) { return this.charms.includes(c); }
    cost(id) { return Math.max(0.5, SPELLS[id].cost - ((this.m.cost && this.m.cost[id]) || 0)); }
  }
  class Duel {
    constructor(a, b, rnd = Math.random) { this.p = [new Player(a), new Player(b)]; this.shots = []; this.t = 0; this.ev = []; this.over = false; this.winner = -1; this.rnd = rnd; this.id = 0; this.trial = null; this.sky = null; this.stormAt = STORM_AT - Math.max(this.p[0].m.storm || 0, this.p[1].m.storm || 0); }
    emit(type, o) { this.ev.push(Object.assign({ type }, o)); }
    get storm() { return this.t > this.stormAt; }
    /* 'ok', 'wait' (cast by itself when the last bit of mana arrives, or the tangle ends) or 'mana' */
    cast(i, id, quality = 0, charged = false) {
      const p = this.p[i], s = SPELLS[id]; if (this.over || !s || p.down) return 'no';
      if (p.lock && p.lock.id === id) { this.emit('locked', { i, id, why: p.lock.why }); return 'no'; }
      const cb = p.last && this.t - p.last.t <= CHAIN + (p.m.chain || 0) ? combo(p.last.id, id) : null, m = p.m, more = (m.last_ && m.last_[id]) || 1, cost = p.cost(id) - (cb && cb.name === 'Stolen Sky' ? 3 : 0);
      if (p.tangled > 0) { p.queue = { id, quality, charged, t: p.tangled + 1.2 }; return 'wait'; }
      const fee = CHARGE - (m.charge || 0);
      if (p.mana < cost) { if (cost - p.mana <= 1.2) { p.queue = { id, quality, charged, t: 1.6 }; return 'wait'; } this.emit('nomana', { i, id }); return 'mana'; }
      charged = charged && p.mana >= cost + fee;
      p.mana -= cost + (charged ? fee : 0); p.queue = null; p.stats[id] = (p.stats[id] || 0) + 1;
      p.recent.push(id); if (p.recent.length > 4) p.recent.shift(); const fl = p.flair;
      if (p.lock && p.lock.why === 'frozen' && id === 'ember') { this.emit('thaw', { i, id: p.lock.id }); p.lock = null; }
      p.last = cb ? null : { id, t: this.t }; if (cb) { p.combos++; if (m.comboMana) p.mana = Math.min(MAXMANA, p.mana + m.comboMana); }
      const x = (charged ? 1.5 * (m.chargeX || 1) : 1) * (s.fly ? 1 : more), is = n => cb && cb.name === n;
      if (id === 'ward') { p.ward = (is('Sanctuary') ? 4.5 : 2.4 * x) * (m.wardT || 1); p.wardHits = is('Sanctuary') || charged ? 2 : 1; p.wardAge = 0; }
      else if (id === 'mirror') p.mirror = (p.has('glass') ? 2.4 : 1.2) * x * (m.mirrorT || 1);
      else if (id === 'mend') { p.mend = 3 * x; p.burn = 0; }
      else if (id === 'familiar') p.pet = { t: 9 * x, next: 0.7 };
      else if (id === 'gale') { const f = this.p[1 - i]; if (f.fly > 0) { f.fly = 0; f.grounded = 7; this.emit('grounded', { i: 1 - i }); } for (const q of this.shots) if (q.from === i) q.v *= 1.35; else { q.k = Math.max(0, q.k - 0.5 * x); q.v *= 0.8; } }
      else {
        let d = s.dmg + (id === 'spark' && p.has('glove') ? 2 : 0) + (id === 'boulder' && p.has('stones') ? 5 : 0) + (id === 'thunder' && p.has('jar') ? 3 : 0), v = 1; const o = {};
        if (charged) o.charged = true;
        if (is('Dragon Breath')) { d += 6; o.burn = 5; } if (is('Meteor')) { v = 1.6; o.burn = 4; } if (is('Shatter')) { d += 5; o.freeze = 2; }
        if (is('Live Wire')) o.tangle = 1; if (is('Constrictor')) d *= 2;
        if (p.heave) { if (id === 'boulder') d *= 0.7 + 0.18 * p.boulders++; }
        const f = this.p[1 - i]; if (f.copy && s.fly && id !== 'spark' && p.prev === id) o.echo = true;
        d *= x * fl * (m.dmg || 1) * ((m.power && m.power[id]) || 1); v *= (m.fly || 1) * ((m.flyS && m.flyS[id]) || 1);
        if (m.glass) { if (quality) this.fire(i, id, d * 0.6, v, 0, o, -0.25); else d *= m.glass; }
        if (m.twin && ++p.shotsFired % m.twin === 0) { this.fire(i, id, d * 0.7, v, quality, o, -0.3); this.emit('twin', { i }); }
        if (id === 'spark' && m.sparks) this.fire(i, 'spark', m.sparks, v, 0, {}, -0.2);
        if (is('Avalanche')) for (const k of [0, 0.22, 0.44]) this.fire(i, id, d * 0.42, v, quality, o, -k);
        else if (is('Wildfire')) for (const k of [0, 0.2, 0.4]) this.fire(i, id, d * 0.75, v, quality, o, -k);
        else if (is('Twin Serpents')) for (const k of [0, 0.25]) this.fire(i, id, d, v, quality, o, -k);
        else this.fire(i, id, d, v, quality, o, 0);
        if (is('Fireworks')) for (const k of [0.25, 0.4, 0.55]) this.fire(i, 'spark', 2, 0.7, 0, {}, -k);
        if (is('Pounce') && p.pet) for (const k of [0.15, 0.3, 0.45, 0.6, 0.75]) this.fire(i, 'spark', 3, 1, 0, {}, -k);
      }
      p.prev = id; this.emit('cast', { i, id, quality, charged, combo: cb && cb.name }); return 'ok';
    }
    fire(i, id, d, v, quality, o, k) { // k below 0 = still waiting behind the first shot
      d *= (1 + (this.p[i].m.neat || 0.15) * quality) * (1 + Math.max(0, this.t - Math.max(this.stormAt, 40)) * 0.012) * (this.sky === 'moon' ? 1.3 : 1); if (this.sky === 'wind') v *= 1.35; // the storm makes sure rounds end
      this.shots.push(Object.assign({ n: ++this.id, id, owner: i, from: i, k, dmg: d, v: v / SPELLS[id].fly, fine: quality > 0 }, o));
    }
    hurt(i, d, quiet) {
      const p = this.p[i]; if (this.over) return; p.hp -= d;
      if (p.hp <= 0 && p.feather) { p.feather = false; p.hp = 15; p.burn = 0; this.emit('phoenix', { i }); }
      if (p.hp <= 0 && this.coop && i === 0) { if (!p.down) { p.hp = 0; p.down = true; p.burn = p.mend = 0; p.queue = p.pet = this.trial = null; this.shots = []; this.emit('down', { i }); } p.hp = 0; return; }
      if (p.hp <= 0) { p.hp = 0; this.over = true; this.winner = 1 - i; this.emit('ko', { i }); }
      if (!quiet) this.emit('hit', { i, d });
    }
    land(s) {
      const i = 1 - s.from, p = this.p[i], o = this.p[s.owner]; if (p.fly > 0 && !['thunder', 'serpent', 'spark', 'star'].includes(s.id)) { this.emit('toohigh', { i }); return true; }
      if (p.gone > 0 && !['thunder', 'spark', 'star', 'ember'].includes(s.id)) { this.emit('shadow', { i }); return true; }
      const smash = s.id === 'boulder' && o.m.smash, big = s.id === 'boulder' || s.id === 'star';
      if (s.echo && p.hp > 0 && !s.back) { p.mirror = 0.1; this.emit('copied', { i }); }
      if (p.mirror > 0) { s.from = i; s.owner = i; s.k = 0; s.dmg *= 1.25; s.v *= 1.15; s.back = (s.back || 0) + 1; p.mirror = 0; this.emit('reflect', { i, id: s.id }); return false; }
      if (p.ward > 0 && s.id !== 'serpent' && !smash) {
        const perfect = s.id !== 'spark' && p.wardAge < 0.45 * (p.m.perfect || 1); if (s.id !== 'spark' && --p.wardHits <= 0) p.ward = 0;
        if (s.id !== 'spark') p.mana = Math.min(MAXMANA, p.mana + (p.has('echo') ? 3 : 1)); // a good block pays back
        if (perfect) { p.mana = Math.min(MAXMANA, p.mana + 2); this.fire(i, 'spark', 5, 1, 0, {}, 0); } // raised at the last moment
        this.emit('block', { i, id: s.id, big: big && !perfect, perfect }); if (big && !perfect) this.hurt(i, s.dmg / 2); return true;
      }
      let d = s.dmg;
      if (p.planets > 0 && d >= 3) { p.planets--; this.emit('planet', { i }); return true; }
      if (p.m.dodge && d >= 5 && ++p.hitsTaken % p.m.dodge === 0) { this.emit('dodge', { i }); return true; }
      if (p.firstHit && d >= 5) { d *= 1 - p.firstHit; p.firstHit = 0; }
      if (p.armor && s.id === 'frost') { p.cracked = 7; this.emit('crack', { i }); } if (p.armor && p.cracked <= 0) d *= 1 - p.armor;
      this.emit('impact', { i, id: s.id, d, charged: s.charged, armor: p.armor && p.cracked <= 0 }); this.hurt(i, d); if (d >= 5) p.jolt = true; if (p.nap > 0 && d >= 2) { p.nap = 0; this.emit('woke', { i }); } if (o !== p && o.lock && o.lock.why === 'stolen' && d >= 5) { this.emit('returned', { i: 1 - i, id: o.lock.id }); o.lock = null; }
      if (o !== p && o.m.drain && o.hp > 0) o.hp = Math.min(o.max, o.hp + d * o.m.drain);
      if (p.m.thorns && d >= 5 && o !== p) this.hurt(1 - i, p.m.thorns, true);
      if (s.id !== 'spark' && s.id !== 'pilfer') p.mend = 0;
      if (s.id === 'ember' || s.burn) p.burn = Math.max(p.burn, (s.burn || 2) * (o.has('kindle') ? 2 : 1)), p.burnX = o.m.burn || 1;
      if (s.freeze) p.chill = Math.max(p.chill, 3); if (s.freeze) p.mana = Math.max(0, p.mana - s.freeze);
      if (s.id === 'tangle' || s.tangle) { p.tangled = Math.max(p.tangled, s.tangle || (s.charged ? 2.8 : 1.9)); this.emit('tangled', { i }); }
      if (p.pet && s.dmg >= 7) { p.pet = null; this.emit('petgone', { i }); }
      if (s.id === 'frost') p.chill = Math.max(p.chill, o.has('winter') ? 5 : 3);
      if (s.id === 'pilfer') { const g = Math.min(3, p.mana); p.mana -= g; o.mana = Math.min(MAXMANA, o.mana + g); this.emit('steal', { i, g }); }
      return true;
    }
    step(dt) {
      if (this.over) return; const was = this.storm; this.t += dt; if (this.storm && !was) this.emit('storm', {});
      this.p.forEach((p, i) => {
        p.mana = Math.min(MAXMANA, p.mana + dt * p.regen * (p.chill > 0 ? 0.6 : 1) * (this.storm ? 1.8 : 1) * (p.m.last && p.hp < p.max / 3 ? p.m.last : 1)); if (p.m.heal && p.hp > 0) p.hp = Math.min(p.max, p.hp + p.m.heal * dt);
        p.wardAge += dt; if (p.pet) { p.pet.t -= dt; p.pet.next -= dt; if (p.pet.next <= 0) { p.pet.next = 1.3; this.fire(i, 'spark', 3, 1, 0, { pet: true }, 0); this.emit('petshot', { i }); } if (p.pet.t <= 0) p.pet = null; }
        for (const k of ['ward', 'mirror', 'chill', 'tangled', 'cracked', 'ink', 'gone', 'nap']) p[k] = Math.max(0, p[k] - dt);
        if (p.lock && (p.lock.t -= dt) <= 0) p.lock = null; if (p.nap > 0 && p.hp > 0) { p.hp = Math.min(p.max, p.hp + 7 * dt); }
        if (p.burn > 0) { const d = Math.min(dt, p.burn); p.burn -= d; this.hurt(i, d * 1.5 * (p.burnX || 1), true); }
        if (p.mend > 0) { const d = Math.min(dt, p.mend); p.mend -= d; p.hp = Math.min(p.max, p.hp + d * (p.has('sap') ? 26 : 18) / 3); }
        if (p.queue) { p.queue.t -= dt; if (p.tangled <= 0 && p.mana >= p.cost(p.queue.id)) this.cast(i, p.queue.id, p.queue.quality, p.queue.charged); else if (p.queue.t <= 0) p.queue = null; }
      });
      if (this.trial && (this.trial.t -= dt) <= 0) { const q = this.trial; this.trial = null; this.emit('trialfail', { i: 0 }); this.p[0].ink = q.ink || 0; this.hurt(0, q.dmg); }
      for (const s of this.shots) s.k += s.v * dt;
      // shots meeting in the air
      for (const a of this.shots) for (const b of this.shots) {
        if (a.from !== 0 || b.from !== 1 || a.dead || b.dead || a.k < 0 || b.k < 0 || a.k + b.k < 1) continue;
        if (BEATS[a.id] === b.id) b.dead = true; else if (BEATS[b.id] === a.id) a.dead = true;
        else if (a.id === 'tide' && b.id !== 'tide' && b.dmg <= 9) b.dead = true; else if (b.id === 'tide' && a.id !== 'tide' && a.dmg <= 9) a.dead = true;
        else { const m = Math.min(a.dmg, b.dmg); a.dmg -= m; b.dmg -= m; if (a.dmg < 0.5) a.dead = true; if (b.dmg < 0.5) b.dead = true; }
        this.emit('clash', { k: a.k, a: a.id, b: b.id, aw: !a.dead, bw: !b.dead, beat: BEATS[a.id] === b.id ? 0 : BEATS[b.id] === a.id ? 1 : -1 });
      }
      for (const s of this.shots) if (!s.dead && s.k >= 1 && !this.over && this.land(s)) s.dead = true;
      this.shots = this.shots.filter(s => !s.dead);
    }
  }

  /* Bosses set rune trials: draw the runes shown before time runs out. Free, and it hurts the boss. */
  Duel.prototype.trialHit = function (id) {
    const q = this.trial; if (!q || this.over || q.runes[q.k] !== id) return false; q.k++; this.emit('trialstep', { i: 0, k: q.k });
    if (q.k >= q.runes.length) { this.trial = null; this.won = true; this.emit('trialwin', { i: 1 }); if (q.hit) this.hurt(1, q.hit); } return true;
  };

  /* A rival. It must "draw" for a realistic time before each spell, and you can see what it draws. */
  class Bot {
    constructor(duel, i, c) { this.d = duel; this.i = i; this.c = c; this.wait = 0.8 + c.pause; this.now = null; this.seen = new Map(); this.want = null; }
    pick(w) { let s = 0; for (const k in w) s += w[k]; let r = this.d.rnd() * s; for (const k in w) if ((r -= w[k]) <= 0) return k; return null; }
    start(id) { this.now = { id, k: 0, dur: SPELLS[id].draw * this.c.slow * (0.85 + 0.3 * this.d.rnd()), bad: this.d.rnd() < this.c.miss }; this.want = null; }
    step(dt) {
      if (this.boss) this.bossStep(dt);
      const { d, i, c } = this, me = d.p[i], foe = d.p[1 - i]; if (d.over) return;
      if (c.trick) this.trick(dt); if (me.nap > 0) return;
      if (this.fast > 0) { this.fast -= dt; if (me.jolt) { this.fast = 0; d.emit('broken', { i }); } } me.jolt = false; me.fast = this.fast > 0;
      if (this.now) {
        const n = this.now; if (me.tangled > 0) return; n.k += dt / n.dur * (this.fast > 0 ? 2 : 1);
        if (n.k >= 1) { this.now = null; this.wait = c.pause * (0.6 + 0.8 * d.rnd()); if (n.bad) d.emit('fizzle', { i }); else { d.cast(i, n.id, 0, d.rnd() < (c.charge || 0) && me.mana >= SPELLS[n.id].cost + CHARGE + 1);
          const next = d.rnd() < (c.chain || 0) && COMBOS.filter(q => q.a === n.id && me.spells.includes(q.b) && me.mana + 2.2 >= SPELLS[q.b].cost); if (next && next.length) { this.want = next[Math.floor(d.rnd() * next.length)].b; this.patience = 3.2; this.wait = 0.1; } } }
        return;
      }
      const knows = id => me.spells.includes(id), can = id => knows(id) && me.mana >= SPELLS[id].cost, time = id => SPELLS[id].draw * c.slow;
      // answer incoming spells: each one is noticed after a reaction delay, and answered with chance "smart"
      let threat = null;
      for (const s of d.shots) if (s.from !== i && s.dmg >= 6 && s.k > -0.1) {
        if (!this.seen.has(s.n)) this.seen.set(s.n, { at: d.t + c.react * (0.8 + 0.5 * d.rnd()), act: d.rnd() < c.smart });
        const m = this.seen.get(s.n), eta = (1 - s.k) / s.v; if (m.act && d.t >= m.at && (!threat || eta < threat.eta)) threat = { s, eta, m };
      }
      if (threat && me.ward < threat.eta && me.mirror < threat.eta) {
        const { s, eta, m } = threat, o = {}, ct = COUNTER[s.id];
        if (ct && can(ct) && eta > time(ct) + 0.15) o[ct] = 3;
        if (can('gale') && eta > time('gale') + 0.1 && d.shots.filter(q => q.from !== i).length > 1) o.gale = 2;
        if (can('ward') && s.id !== 'serpent' && eta > time('ward') && eta < time('ward') + 2.2) o.ward = s.dmg > 16 ? 1.5 : 1;
        if (can('mirror') && eta > time('mirror') && eta < time('mirror') + 1) o.mirror = 4;
        if (!ct && can('boulder') && eta > time('boulder')) o.boulder = 1;
        const id = this.pick(o); if (id) { m.act = false; this.start(id); return; }
        if (eta > 1.2 && me.mana < 4) return; // hold mana for the block
      }
      if ((this.wait -= dt * (this.fast > 0 ? 2 : 1)) > 0) return;
      if (!this.want) {
        const w = {}; for (const id of me.spells) { if (id === 'ward' || id === 'mirror' || id === 'gale') continue; w[id] = (c.style && c.style[id] != null) ? c.style[id] : 1; }
        if (w.mend != null) w.mend = me.hp < me.max * 0.6 ? 2 * (c.style?.mend ?? 1) : 0;
        if (w.familiar != null && me.pet) w.familiar = 0; if (w.serpent != null && foe.ward > 0) w.serpent *= 4;
        if (w.spark != null) w.spark *= foe.ward > 0 ? 0.3 : 0.6; if (w.pilfer != null && foe.mana < 3) w.pilfer = 0; if (w.star != null) w.star *= 0.5;
        this.want = this.pick(w); this.patience = 6;
      }
      this.patience -= dt; const cost = SPELLS[this.want].cost;
      if (me.mana + time(this.want) * 0.8 >= cost + (d.rnd() < c.smart * 0.5 ? 1 : 0)) this.start(this.want); else if (this.patience < 0) this.want = null;
    }
  }

  /* Signature tricks: one per rival, announced a moment before they happen so they can be answered. */
  const TRICKS = {
    oops:   { name: 'Oops!', every: 9, tip: 'Sometimes a Boulder falls out of the wand by accident. Raise a Ward.' },
    heave:  { name: 'Heave!', tip: 'Every Boulder is bigger than the last one. Finish quickly.' },
    freeze: { name: 'Deep freeze', every: 11, tip: 'Freezes one of your runes. Any Ember you cast thaws it.' },
    surge:  { name: 'Overcharge', every: 13, tip: 'Draws twice as fast for a while. Hit hard once to stop it.' },
    copy:   { name: 'Looking glass', tip: 'Cast the same rune twice in a row and the second one comes back.' },
    nap:    { name: 'Power nap', every: 15, tip: 'Falls asleep and heals fast until something hits.' },
    steal:  { name: 'Borrowed', every: 12, tip: 'Steals one of your runes. Hit hard once to get it back.' },
    shower: { name: 'Meteor shower', every: 13, tip: 'Five falling stars at once. A Ward stops them all.' },
    vanish: { name: 'Into the dark', every: 13, tip: 'Hides in shadow. Only Spark, Ember, Thunder and Starfall can hit.' },
    orbit:  { name: 'Two planets', every: 28, tip: 'Each planet stops one spell. Break them with quick Sparks.' }
  };
  Bot.prototype.trick = function (dt) {
    const { d, i, c } = this, me = d.p[i], foe = d.p[1 - i];
    if (!this.tr) this.tr = c.trick.map((id, n) => ({ id, t: id === 'orbit' ? 1 : (TRICKS[id].every || 1) * (0.55 + n * 0.45), warn: 0 }));
    for (const q of this.tr) {
      const T = TRICKS[q.id]; if (!T.every) continue;
      if (q.warn > 0) { if ((q.warn -= dt) <= 0) { q.t = T.every * (0.85 + 0.3 * d.rnd()); this.act(q.id, me, foe); } continue; }
      if ((q.t -= dt) > 0 || (q.id === 'nap' && me.hp > me.max * 0.65) || (q.id === 'orbit' && me.planets > 0) || ((q.id === 'steal' || q.id === 'freeze') && foe.lock)) continue;
      q.warn = 0.9; d.emit('trick', { i, id: q.id, name: T.name });
    }
  };
  Bot.prototype.act = function (id, me, foe) {
    const { d, i, c } = this, pow = me.m.dmg || 1;
    if (id === 'oops') d.fire(i, 'boulder', 13 * pow, 0.95, 0, {}, 0);
    else if (id === 'shower') for (let k = 0; k < 5; k++) d.fire(i, 'spark', 3.5 * pow, 0.5, 0, {}, -k * 0.09);
    else if (id === 'surge') this.fast = 5; else if (id === 'nap') { this.now = null; me.nap = 5; } else if (id === 'vanish') me.gone = 3.8; else if (id === 'orbit') me.planets = 2;
    else { const l = foe.spells.filter(k => k !== 'spark' && (id === 'steal' || (k !== 'ember' && k !== 'ward'))), all = l.length ? l : ['spark'], top = all.slice().sort((a, b) => (foe.stats[b] || 0) - (foe.stats[a] || 0)); const k = d.rnd() < 0.6 ? top[0] : all[Math.floor(d.rnd() * all.length)]; foe.lock = { id: k, t: id === 'freeze' ? 6 : 9, why: id === 'freeze' ? 'frozen' : 'stolen' }; if (foe.queue && foe.queue.id === k) foe.queue = null; d.emit('lock', { i: 1 - i, id: k, why: foe.lock.why }); }
  };

  class Boss extends Bot {
    constructor(duel, i, c, boss, runes) { super(duel, i, c); this.boss = boss; this.runes = runes.filter(r => r !== 'spark'); this.next = 7; this.air = 6; this.phase = 1; }
    bossStep(dt) {
      const { d, boss: b } = this, me = d.p[this.i], f = me.hp / me.max;
      if (this.phase === 1 && f < 0.55) { this.phase = 2; this.next = Math.min(this.next, 2.5); this.c = Object.assign({}, this.c, { pause: this.c.pause * 0.65, slow: this.c.slow * 0.85 }); d.emit('phase', { i: this.i, text: b.rage }); }
      if (b.avalanche && this.phase === 2 && this.now && this.now.id === 'boulder' && this.now.k > 0.8 && !(me.last && me.last.id === 'frost')) me.last = { id: 'frost', t: d.t };
      if (b.fly) { if (me.fly > 0) { me.fly -= dt; if (me.fly <= 0) this.air = 8; } else if (me.grounded > 0) { me.grounded -= dt; this.air = 6; } else if ((this.air -= dt) <= 0) { me.fly = 8; this.air = 8; d.emit('takeoff', { i: this.i }); } }
      if (b.trial && !d.trial && (this.next -= dt) <= 0) {
        const n = b.trial[this.phase - 1], runes = []; while (runes.length < n) { const r = this.runes[Math.floor(d.rnd() * this.runes.length)]; if (r !== runes[runes.length - 1] || this.runes.length < 2) runes.push(r); }
        const dur = (b.time || 3.2) + n * 1.9; d.trial = { runes, k: 0, t: dur, dur, dmg: b.dmg, hit: b.hit * (0.6 + 0.4 * n), ink: b.ink }; this.next = b.every + dur; d.emit('trial', { i: this.i });
      }
    }
  }
  const BOSSES = [
    { id: 'golem', at: 3, name: 'Grumblestone', line: 'You woke the mountain. It is not a morning person.', hint: 'Its shell stops most of your damage. Cast Frost first to crack the shell.', rage: 'The mountain is angry!', drop: 'staff', armor: 0.6, avalanche: true, spells: ['spark', 'boulder', 'tide'], c: { react: 0.9, slow: 1.5, miss: 0.05, smart: 0.2, pause: 1.3, style: { boulder: 3 } }, hp: 175 },
    { id: 'kraken', at: 6, name: 'Old Inky', line: 'It has read every book that ever sank.', hint: 'When it holds up a rune, draw that rune before time runs out.', rage: 'Old Inky boils over!', drop: 'sand', trial: [1, 2], every: 8, dmg: 18, hit: 13, ink: 6, spells: ['spark', 'tide', 'tangle', 'frost'], c: { react: 0.8, slow: 1.4, miss: 0.05, smart: 0.4, pause: 1.1, chain: 0.3, style: { tide: 2 } }, hp: 290 },
    { id: 'dragon', at: 10, name: 'Nocturne', line: 'It ate the moon once. It is hungry again.', hint: 'In the air, only Thunder, Serpent, Spark and Starfall reach it. Gale brings it down.', rage: 'Nocturne swallows the light!', drop: 'fang', fly: true, trial: [2, 3], every: 13, dmg: 22, hit: 18, time: 2.8, spells: ['spark', 'ember', 'thunder', 'star', 'boulder', 'gale'], c: { react: 0.45, slow: 1.05, miss: 0.02, smart: 0.7, pause: 0.6, chain: 0.6, charge: 0.15, style: { ember: 2 } }, hp: 350 }
  ];

  const RIVALS = [
    { id: 'pip', trick: 'oops',    name: 'Pip Puddlewick',  line: 'Is this the right end of the wand?',     learn: ['frost'],   spells: ['spark', 'ember'], c: { react: 1.4, slow: 2.0, miss: 0.2, smart: 0, pause: 1.6 }, hp: 60 },
    { id: 'bram', trick: 'heave',   name: 'Bramble Oakhart', line: 'I only know one trick. It is heavy.',    learn: ['boulder', 'gale'], spells: ['spark', 'boulder', 'ward'], c: { react: 1.2, slow: 1.8, miss: 0.14, smart: 0.2, pause: 1.3, style: { boulder: 3 } }, hp: 80 },
    { id: 'nessa', trick: 'freeze',  name: 'Nessa Rime',      line: 'You look warm. Let me fix that.',        learn: ['thunder'], spells: ['spark', 'frost', 'thunder', 'ward', 'gale'], c: { chain: 0.2, react: 1.0, slow: 1.6, miss: 0.1, smart: 0.3, pause: 1.25, style: { frost: 2 } }, hp: 80 },
    { id: 'zuzu', trick: 'surge',   name: 'Zuzu Volt',       line: 'Blink and you lose!',                    learn: ['mirror', 'serpent'],  spells: ['spark', 'thunder', 'ember', 'ward', 'frost'], c: { chain: 0.35, react: 0.8, slow: 1.2, miss: 0.08, smart: 0.45, pause: 0.6, style: { thunder: 2, spark: 0.6, ember: 2 } }, hp: 90 },
    { id: 'mirrin', trick: 'copy', name: 'Madame Mirrin',   line: 'Whatever you throw, dear, comes back.',  learn: ['mend'],    spells: ['spark', 'ember', 'serpent', 'boulder', 'ward', 'mirror'], c: { chain: 0.45, react: 0.75, slow: 1.35, miss: 0.08, smart: 0.6, pause: 0.95 }, hp: 90 },
    { id: 'moss', trick: 'nap',   name: 'Old Mossbeard',   line: 'I have outlived better wizards.',        learn: ['pilfer', 'familiar'],  spells: ['spark', 'boulder', 'frost', 'ward', 'mend', 'gale'], c: { chain: 0.5, charge: 0.1, react: 0.7, slow: 1.35, miss: 0.06, smart: 0.6, pause: 0.85, style: { mend: 2, frost: 2, spark: 0.4 } }, hp: 95 },
    { id: 'quill', trick: 'steal',  name: 'Quillon Magpie',  line: 'Lovely mana. Mine now.',                 learn: ['star'],    spells: ['spark', 'pilfer', 'thunder', 'ember', 'frost', 'ward', 'familiar'], c: { chain: 0.5, charge: 0.1, react: 0.55, slow: 1.1, miss: 0.05, smart: 0.65, pause: 0.6, style: { pilfer: 1.4, spark: 0.4 } }, hp: 110 },
    { id: 'comet', trick: 'shower',  name: 'Captain Comet',   line: 'Look up. No, higher.',                   learn: ['tide'],      spells: ['spark', 'ember', 'thunder', 'ward', 'star', 'frost', 'boulder', 'pilfer'], c: { chain: 0.6, charge: 0.15, react: 0.55, slow: 1.1, miss: 0.04, smart: 0.6, pause: 0.7, style: { star: 4 } }, hp: 82 },
    { id: 'vesper', trick: 'vanish', name: 'Vesper Hollow',   line: 'I already know your next rune.',         learn: ['tangle'],      spells: ['spark', 'ember', 'frost', 'boulder', 'thunder', 'ward', 'mirror', 'serpent', 'tangle', 'familiar'], c: { chain: 0.7, charge: 0.2, react: 0.45, slow: 1.05, miss: 0.03, smart: 0.74, pause: 0.55 }, hp: 105 },
    { id: 'orrery', trick: 'orbit', name: 'Magus Orrery',    line: 'The heavens draw. I merely trace.',      learn: [],      spells: ORDER, c: { chain: 0.8, charge: 0.25, react: 0.38, slow: 0.95, miss: 0.02, smart: 0.78, pause: 0.55, style: { star: 2 } }, hp: 84 }
  ];
  // rivals keep pace with your gear. n = place on the ladder, circle = times the ladder was finished
  // from Circle II every rival has also learned somebody else's trick
  const tricksOf = (r, circle = 0) => { if (!r.trick) return []; const l = [r.trick], n = RIVALS.indexOf(r); for (let k = 0; k < Math.min(circle, 2); k++) { const t = RIVALS[(n + 3 * (circle + k) + 1) % RIVALS.length].trick; if (!l.includes(t)) l.push(t); } return l; };
  function foe(r, n, circle = 0, brutal = false) {
    const x = r.at ? 1 + circle * 0.4 : 1 + n * 0.055 + circle * 0.4;
    const t = tricksOf(r, circle); return { auto: true, copy: t.includes('copy'), heave: t.includes('heave'), spells: r.spells, hp: Math.round(r.hp * x * (brutal ? 1.1 : 1)), armor: r.armor, mods: { dmg: 1 + n * 0.045 + circle * 0.28 + (brutal ? 0.08 : 0) } };
  }
  const SKY = { moon: { name: 'Blood moon', tip: 'Every spell hits 30% harder, yours too.' }, wind: { name: 'High wind', tip: 'Spells fly 35% faster.' }, fog: { name: 'Fog', tip: 'You cannot see what your rival is drawing.' }, flood: { name: 'Mana flood', tip: 'The mana storm starts at once.' } };
  function tune(c, brutal, extra = 0) { // brutal, and each extra Endless Tower floor, sharpens every number
    const f = (brutal ? 0.72 : 1) * Math.pow(0.95, extra);
    return Object.assign({}, c, { react: Math.max(0.25, c.react * f), slow: Math.max(0.6, c.slow * f), pause: Math.max(0.15, c.pause * f), miss: c.miss * f, smart: Math.min(0.96, c.smart + (brutal ? 0.2 : 0) + extra * 0.02) });
  }
  /* Two wizards against one boss. Each half of the phone is its own duel with the boss; health, shell, flight and trials are shared. */
  class Coop {
    constructor(b, spells, hard = 0, rnd = Math.random) {
      const me = () => ({ spells, hp: 100 }), hp = Math.round(b.hp * [1, 1.6, 2.2][hard] * (b.fly ? 0.78 : 1)), dmg = [0.45, 0.75, 1][hard] * (b.fly ? 0.8 : 1);
      this.b = b; this.rnd = rnd; this.hp = this.max = hp; this.t = 0; this.next = 9; this.trial = false; this.over = false; this.won = false; this.falls = [0, 0]; this.rise = [null, null]; this.runes = spells.filter(r => r !== 'spark'); this.dmg = dmg;
      const quiet = Object.assign({}, b, { trial: null, fly: false }), c = tune(b.c, hard > 1, 0); c.pause = c.pause * [2.1, 1.4, 1.15][hard] + 0.3;
      this.d = [0, 1].map(() => { const d = new Duel(me(), { auto: true, spells: b.spells, hp, armor: b.armor, mods: { dmg } }, rnd); d.coop = true; d.stormAt = 100; return d; });
      this.bots = this.d.map((d, i) => { const q = new Boss(d, 1, c, quiet, this.runes); q.wait += i * 1.5; return q; }); this.air = 6;
    }
    emit(type, o = {}) { this.d.forEach(d => d.emit(type, Object.assign({ i: 1 }, o))); }
    pickRunes(n) { const l = []; while (l.length < n) { const r = this.runes[Math.floor(this.rnd() * this.runes.length)]; if (r !== l[l.length - 1] || this.runes.length < 2) l.push(r); } return l; }
    step(dt) {
      if (this.over) return; const b = this.b, d = this.d; this.t += dt;
      if (b.fly) { const q = d[0].p[1], g = d.some(k => k.p[1].grounded > 0); if (q.fly > 0) { q.fly -= dt; if (q.fly <= 0) this.air = 8; } else if (g) { d.forEach(k => { k.p[1].fly = 0; k.p[1].grounded = Math.max(0, (k.p[1].grounded || 0) - dt); }); this.air = 6; } else if ((this.air -= dt) <= 0) { q.fly = 8; this.air = 8; this.emit('takeoff'); } d[1].p[1].fly = Math.max(0, q.fly); }
      const ph = this.hp / this.max < 0.55 ? 1 : 0;
      if (!this.trial && (this.next -= dt) <= 0) { const n = (b.trial || [1, 2])[ph], dur = (b.time || 3.2) + n * 1.9 + 0.8; this.trial = { done: 0 }; d.forEach(k => { if (!k.p[0].down) { k.trial = { runes: this.pickRunes(n), k: 0, t: dur, dur, dmg: (b.dmg || 16) * this.dmg, hit: 0, ink: b.ink }; k.emit('trial', { i: 1 }); } }); }
      for (const i of [0, 1]) {
        const k = d[i], p = k.p[0], q = k.p[1]; q.hp = this.hp; k.over = false;
        if (!p.down) this.bots[i].step(dt); else if (!this.rise[i]) { this.rise[i] = { runes: this.pickRunes(Math.min(5, 2 + ++this.falls[i])), k: 0 }; }
        k.step(dt); this.hp = Math.max(0, Math.min(this.max, q.hp));
        if (k.won) { k.won = false; if (this.trial) this.trial.done++; }
      }
      const cr = Math.max(...d.map(k => k.p[1].cracked)); d.forEach(k => { k.p[1].cracked = cr; });
      if (d.some(k => k.p[1].grounded > 0)) d.forEach(k => { k.p[1].fly = 0; k.p[1].grounded = Math.max(...d.map(z => z.p[1].grounded || 0)); });
      if (this.trial && !d[0].trial && !d[1].trial) { if (this.trial.done === 2) { this.hp = Math.max(0, this.hp - this.max * 0.09); this.emit('together'); } else if (this.trial.done) this.hp = Math.max(0, this.hp - this.max * 0.02); this.trial = false; this.next = (b.every || 11) + 2; }
      d.forEach((k, i) => { k.p[1].hp = this.hp; const m = k.p[0], o = d[1 - i].p[0]; if (m.mend > 0 && !o.down && o.hp < o.max) o.hp = Math.min(o.max, o.hp + 3 * dt); });
      if (this.hp <= 0) { this.over = this.won = true; this.emit('ko'); } else if (d[0].p[0].down && d[1].p[0].down) { this.over = true; this.emit('bothdown', { i: 0 }); }
    }
    riseHit(i, id) { const q = this.rise[i], p = this.d[i].p[0]; if (!q || q.runes[q.k] !== id) return false; q.k++; this.d[i].emit('trialstep', { i: 0, k: q.k }); if (q.k >= q.runes.length) { this.rise[i] = null; p.down = false; p.hp = 50; p.mana = 6; this.d[i].shots = []; this.bots[i].now = null; this.bots[i].wait = 2; this.d[i].emit('risen', { i: 0 }); } return true; }
  }
  const Engine = { TRICKS, tricksOf, FLAIR, Coop, COMBOS, CHAIN, CHARGE, combo, SPELLS, ORDER, BEATS, COUNTER, CHARMS, RIVALS, MAXMANA, STORM_AT, Duel, Bot, Boss, BOSSES, tune, foe, SKY };
  root.Engine = Engine; if (typeof module !== 'undefined') module.exports = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
