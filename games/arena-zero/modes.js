/* Arena Zero rules, part two: Nightfall (husk types, doors, perks, boss, escape) and Operation (jobs against soldiers with roles).
   No drawing here, so it runs in Node like sim.js. */
(function (root) {
'use strict';
const SIM = root.SIM, { World, Game, GUNS, MODES, DIFF, PRIMARY, build, clamp, wrap, R, TAU } = SIM, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), P = Game.prototype;
const dLvl = g => ['recruit', 'veteran', 'zero'].indexOf(g.diffId);

/* ---------- what stands around the map in Nightfall ---------- */
const STN = {
  ammo: { n: 'Ammo', c: '#ffb14a', cost: 400, text: 'Refill ammo', done: 'Ammo filled' }, forge: { n: 'Forge', c: '#ff7a5e' }, armor: { n: 'Armor', c: '#7ab8ff', cost: 1000, text: 'Armor plates', done: 'Armor on' }, box: { n: 'Mystery crate', c: '#7fe0a0', cost: 950, text: 'Mystery crate: a random gun' },
  vigor: { n: 'Vigor', c: '#ff7fa0', cost: 2500, perk: 1, text: 'Vigor: 60% more health', done: 'Vigor' }, hands: { n: 'Fast Hands', c: '#c79bff', cost: 2000, perk: 1, text: 'Fast Hands: reload and swap faster', done: 'Fast Hands' }, hot: { n: 'Hot Barrel', c: '#ffd34a', cost: 3000, perk: 1, text: 'Hot Barrel: shoot 30% faster', done: 'Hot Barrel' }, wind: { n: 'Second Wind', c: '#5fe0d8', cost: 1500, perk: 1, text: 'Second Wind: get back up once', done: 'Second Wind' },
};
const PK = ['vigor', 'hands', 'hot', 'wind'];
/* open maps have no fixed places for the perk machines: spread them along the outer wall, always at the same spots */
World.prototype.perkSpots = function () {
  const M = this.map, L = M.stations; if (L.some(s => s[0] === 'vigor')) return; const E = [];
  this.nodes.forEach((n, q) => { if (!this.reach[q] || n.y > .1) return; const ex = this.w / 2 - Math.abs(n.x), ez = this.d / 2 - Math.abs(n.z); if (Math.min(ex, ez) < 1.05) E.push(ex < ez ? [Math.sign(n.x) * (this.w / 2 - .6), n.z] : [n.x, Math.sign(n.z) * (this.d / 2 - .6)]); });
  for (const id of PK) { let b = null, bd = -1; for (const e of E) { let d = 1e9; for (const s of L) d = Math.min(d, hyp(s[1] - e[0], s[2] - e[1])); if (d > bd) { bd = d; b = e; } } L.push([id, b[0], b[1]]); }
};

/* ---------- husk types ---------- */
const HUSK = { walk: 'Husk', run: 'Runner', spit: 'Spitter', burst: 'Burster', plate: 'Plated husk', brute: 'Brute', boss: 'Colossus' };
const NEWS = { 3: ['Runners', 'Fast and fragile. Keep moving.'], 4: ['Spitters', 'They spit acid from far away. Step out of it.'], 5: ['Brute', 'Slow and very tough. Keep your distance.'], 6: ['Bursters', 'They explode. Shoot them inside a crowd.'], 7: ['Stampede', 'Runners only. The last one drops full ammo.'], 8: ['Plated husks', 'Armored body. Aim for the head.'], 10: ['The Colossus', 'Jump over its shock wave.'] };
const stampede = w => w > 2 && w % 4 === 3, bossWave = w => w % 10 === 0;
P.huskType = function () {
  const w = this.wave, r = Math.random(), has = t => this.actors.filter(a => a.alive && a.ht === t).length; if (this.intro) { const t = this.intro; this.intro = null; return t; } if (stampede(w)) return 'run';
  if (w >= 4 && r < .11 && has('spit') < 2 + dLvl(this)) return 'spit'; if (w >= 6 && r > .11 && r < .24) return 'burst'; if (w >= 8 && r > .24 && r < .4) return 'plate'; if (w >= 5 && r > .4 && r < .55) return 'run'; return 'walk';
};
P.spot = function (o) { /* a walkable place; o.score(node) higher is better */ const W = this.world; let best = null, bs = -1e9; for (let k = 0; k < (o.n || 40); k++) { const q = Math.random() * W.nodes.length | 0, n = W.nodes[q]; if (!W.reach[q] || n.y > (o.up || .6)) continue; const s = o.score(n) + Math.random() * 3; if (s > bs) { bs = s; best = n; } } return best || W.nodes[W.near(0, 0, 0)]; };
P.away = function (n, near, far) { const L = this.players.filter(p => p.alive), W = this.world; let s = 0; for (const p of L) { const d = hyp(p.x - n.x, p.z - n.z); s -= d < near ? 60 : Math.max(0, d - (far || 0)) * .25; if (d < 24 && W.clear(p.x, p.y + 1.6, p.z, n.x, 1, n.z)) s -= 16; } return s; };
P.spawnHusk = function (t) {
  const n = this.spot({ n: 24, score: q => this.away(q, 9) }), w = this.wave, big = t === 'brute' || t === 'boss'; let sp = Math.min(4.7, 1.7 + w * .22 + Math.random() * 1.1); if (t === 'run') sp = Math.min(6.1, 4.7 + w * .08); if (t === 'spit') sp = 2.6; if (t === 'burst') sp *= .85; if (t === 'plate') sp *= .85; if (big) sp = t === 'boss' ? 2.9 : 2.6; if (!big && this.diffId === 'recruit') sp *= .85;
  const a = this.add({ kind: 'husk', ht: t, team: 1, name: HUSK[t], guns: ['knife'], perk: null, ai: {}, brute: big, boss: t === 'boss', speed: sp / GUNS.knife.move, maxHp: 0, rise: .9 }), k = 1 + (w - 1) * .17;
  a.hp = a.maxHp = { walk: 62, run: 38, spit: 70, burst: 55, plate: 80, brute: 900, boss: 2700 }[t] * k * (t === 'boss' ? 1 + .6 * (this.players.length - 1) : 1); if (big) a.h = 2.4; Object.assign(a, { x: n.x, y: n.y, z: n.z, age: 1, yaw: Math.random() * TAU }); if (t === 'boss') this.boss = a; this.emit('rise', { a }); return a;
};

P.nightInit = function () {
  Object.assign(this, { wave: 0, left: 0, pend: 0, bigs: [], rest: 5, dbl: 0, insta: 0, globs: [], pools: [], rings: [], exfil: null, boss: null, boxN: 0, opened: 0 });
  this.stations = this.map.stations.map(s => ({ id: s[0], x: s[1], z: s[2] }));
  this.doors = (this.map.doors || []).map(d => ({ box: d.box, cost: d.cost, name: d.name, x: (d.box[0] + d.box[3]) / 2, z: (d.box[2] + d.box[5]) / 2, open: false }));
  for (const p of this.players) { p.cash = 500; p.np = {}; p.guns = [p.guns[1] || 'sable']; p.gi = 0; p.forge = 0; this.fill(p); p.res = p.guns.map(g => GUNS[g].mag * 5); }
};
P.nightRules = function (dt) {
  this.dbl -= dt; this.insta -= dt; this.hazards(dt); this.revives(dt); this.exfilStep(dt); if (this.over) return; const on = this.actors.filter(a => a.kind === 'husk' && a.alive).length;
  if (this.boss && !this.boss.alive) this.boss = null;
  if (this.rest > 0) { this.rest -= dt; if (this.rest <= 0) { const w = ++this.wave, n = 1 + .45 * (this.players.length - 1); this.pend = Math.round((5 + w * 2.6) * n * (stampede(w) ? .9 : bossWave(w) ? .6 : 1)); this.bigs = bossWave(w) ? ['boss'] : w % 5 === 0 ? Array(Math.ceil(w / 10)).fill('brute') : []; this.intro = { 4: 'spit', 6: 'burst', 8: 'plate' }[w] || null; this.spT = 0; const N = NEWS[w] || (stampede(w) ? NEWS[7] : bossWave(w) ? NEWS[10] : w % 5 === 0 ? NEWS[5] : null); this.emit('wave', { n: w, news: N }); } return; }
  this.spT -= dt; const w = this.wave; if (this.pend + this.bigs.length > 0 && this.spT <= 0 && on < Math.min(17 + Math.max(0, this.players.length - 6), 7 + w + 2 * Math.max(0, this.players.length - 2))) { /* more than six players: more husks at once, and they come faster */ this.spT = Math.max(.35, (stampede(w) ? 1 : 1.5) - w * .09) / (1 + .15 * Math.max(0, this.players.length - 6)); if (this.bigs.length && (this.pend % 4 === 0 || bossWave(w))) this.spawnHusk(this.bigs.pop()); else { this.pend = Math.max(0, this.pend - 1); this.spawnHusk(this.huskType()); } }
  this.left = this.actors.filter(a => a.kind === 'husk' && a.alive).length + this.pend + this.bigs.length;
  if (this.left <= 0) { this.rest = 11; for (const p of this.players) { this.cash(p, 100 + w * 25); p.frag = Math.min(2, p.frag + 1); if (!p.alive) { this.place(p); p.res = p.guns.map(g => GUNS[g].mag * 3); } } if (stampede(w) && this.last) this.drops.push({ x: this.last.x, y: this.last.y, z: this.last.z, id: 'max', t: 25 }); if (w >= 10 && w % 5 === 0) { const n = this.spot({ n: 60, score: q => Math.min(20, Math.min(...this.players.map(p => hyp(p.x - q.x, p.z - q.z)))) + (this.world.ceil(q.x, q.z, 1.9, .4) > 90 ? 9 : 0) }); this.exfil = { x: n.x, y: n.y, z: n.z, t: 75, p: 0 }; this.emit('exfil', {}); } this.emit('waveEnd', { n: w }); }
  for (const d of this.drops) { d.t -= dt; for (const p of this.players) if (p.alive && hyp(p.x - d.x, p.z - d.z) < 1.1) { d.t = 0; this.emit('drop', { id: d.id, a: p }); if (d.id === 'max') for (const q of this.players) q.res = q.guns.map(g => this.spec(q, g).mag * 6); if (d.id === 'double') this.dbl = 25; if (d.id === 'insta') this.insta = 18; if (d.id === 'nuke') for (const h of this.actors) if (h.kind === 'husk' && h.alive && !h.boss) { h.hp = 0; this.kill(h, p, { k: 'nuke' }); } break; } } this.drops = this.drops.filter(d => d.t > 0);
  if (this.actors.length > 30) this.actors = this.actors.filter(a => a.alive || a.kind !== 'husk' || a.deadT < 4);
};
/* from wave 10 on you can leave with a win, or stay for a better score */
P.exfilStep = function (dt) { const e = this.exfil; if (!e) return; e.t -= dt; const L = this.players.filter(p => p.alive && !p.gone), on = L.length && L.every(p => hyp(p.x - e.x, p.z - e.z) < 3 && Math.abs(p.y - e.y) < 1.5); e.on = !!on; if (on) { e.p += dt / 10; if (e.p >= 1) { this.out = true; this.exfil = null; this.finish(0); } } else e.p = Math.max(0, e.p - dt / 20); if (e.t <= 0 && this.exfil) { this.exfil = null; this.emit('exgone', {}); } };
/* stand beside a friend for three seconds to get them up */
P.revives = function (dt) { if (this.players.length < 2) return; for (const p of this.players) { if (p.alive || p.gone) continue; p.deadT = Math.min(p.deadT, 2.6); const m = this.players.find(q => q !== p && q.alive && hyp(q.x - p.x, q.z - p.z) < 1.8 && Math.abs(q.y - p.y) < 1.5); p.rv = m ? (p.rv || 0) + dt / 3 : Math.max(0, (p.rv || 0) - dt); if (p.rv >= 1) { const [x, y, z, yaw] = [p.x, p.y, p.z, p.yaw], am = [p.ammo.slice(), p.res.slice(), p.gi]; p.rv = 0; this.place(p); Object.assign(p, { x, y, z, yaw, safe: 1.5 }); p.hp = (p.maxHp || 100) * .7; p.gi = Math.min(am[2], p.guns.length - 1); p.guns.forEach((_, i) => { if (am[0][i] !== undefined) { p.ammo[i] = am[0][i]; p.res[i] = am[1][i]; } }); if (this.raid) this.raid.lives++; this.emit('revive', { a: p, by: m }); } } };
/* acid in the air and on the floor, and the shock wave */
P.hazards = function (dt) {
  const k = [.7, 1, 1.3][dLvl(this)], H = this.players;
  for (const g of this.globs) { g.vy -= 13 * dt; const v = hyp(g.vx, g.vy, g.vz), h = this.world.cast(g.x, g.y, g.z, g.vx / v, g.vy / v, g.vz / v, v * dt + .1); g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; const hit = H.find(p => p.alive && hyp(p.x - g.x, p.z - g.z) < .6 && g.y > p.y && g.y < p.y + p.h); if (h || hit || g.y < 0) { g.dead = 1; const y = hit ? hit.y : Math.max(0, this.world.floor(g.x, g.z, Math.max(.1, g.y + .3), .1)); for (const p of H) if (p.alive && hyp(p.x - g.x, p.z - g.z) < 1.6 && Math.abs(p.y - y) < 1.8) this.hurt(p, 16 * k, g.by, { k: 'acid' }); this.pools.push({ x: g.x, y, z: g.z, r: 1.6, t: 5 }); this.emit('splat', { x: g.x, y, z: g.z }); } } this.globs = this.globs.filter(g => !g.dead);
  for (const q of this.pools) { q.t -= dt; for (const p of H) if (p.alive && hyp(p.x - q.x, p.z - q.z) < q.r && Math.abs(p.y - q.y) < .7) { p.acid = (p.acid || 0) + dt; if (p.acid > .4) { p.acid = 0; this.hurt(p, 5 * k, null, { k: 'acid' }); } } } this.pools = this.pools.filter(q => q.t > 0);
  for (const r of this.rings) { const r0 = r.r; r.r += 8.5 * dt; for (const p of H) { const d = hyp(p.x - r.x, p.z - r.z); if (p.alive && d <= r.r && d > r0 - .2 && !r.hit.includes(p) && p.y - r.y < .35 && p.y - r.y > -1) { r.hit.push(p); if (p.ground) this.hurt(p, 38 * k, r.by, { k: 'claw' }); } } } this.rings = this.rings.filter(r => r.r < 10);
};
const husk0 = P.husk;
P.husk = function (a, dt) {
  const A = a.ai, i = a.i; if (a.rise > 0 || a.ht === 'walk' || a.ht === 'run') return husk0.call(this, a, dt); let T = null, d = 1e9; for (const p of this.players) if (p.alive) { const q = hyp(p.x - a.x, p.z - a.z); if (q < d) { d = q; T = p; } } if (!T) return husk0.call(this, a, dt);
  const face = () => { a.yaw += clamp(wrap(Math.atan2(-(T.x - a.x), -(T.z - a.z)) - a.yaw), -6 * dt, 6 * dt); i.mx = i.mz = 0; };
  if (a.ht === 'spit') { A.sp = (A.sp === undefined ? 1.5 : A.sp) - dt; const sees = d < 17 && this.world.clear(a.x, a.y + 1.7, a.z, T.x, T.y + 1.2, T.z); if (a.spw > 0) { a.spw -= dt; face(); if (a.spw <= 0) { const t = clamp(d / 13, .35, 1.4); this.globs.push({ x: a.x, y: a.y + 1.6, z: a.z, vx: (T.x + T.vx * t * .4 - a.x) / t, vz: (T.z + T.vz * t * .4 - a.z) / t, vy: (T.y + .9 - a.y - 1.6) / t + 6.5 * t, by: a }); this.emit('spit', { a }); } return; } if (sees && d > 3) { if (A.sp <= 0) { a.spw = .55; A.sp = rnd(2.8, 4.2); } if (d < 11) return face(); } }
  if (a.ht === 'burst') { if (a.fuse > 0) { a.fuse -= dt; face(); if (a.fuse <= 0) { a.hp = 0; this.kill(a, null, { k: 'burst' }); } return; } if (d < 1.9 && Math.abs(T.y - a.y) < 1.4) { a.fuse = .55; this.emit('fuse', { a }); return; } }
  if (a.boss) { A.sl = (A.sl === undefined ? 5 : A.sl) - dt; if (a.slam > 0) { a.slam -= dt; face(); a.wind = .3; if (a.slam <= 0) { a.wind = 0; this.rings.push({ x: a.x, y: a.y, z: a.z, r: .8, by: a, hit: [] }); this.emit('slam', { x: a.x, y: a.y, z: a.z }); } return; } if (A.sl <= 0 && d < 8.5 && Math.abs(T.y - a.y) < 1) { a.slam = 1; a.wind = 0; A.sl = a.hp < a.maxHp / 2 ? 4 : 6; this.emit('slamup', { a }); return; } }
  husk0.call(this, a, dt);
};
const hurt0 = P.hurt;
P.hurt = function (a, dmg, by, o) { if (a.ht === 'plate' && o && !o.head && o.k !== 'blast' && o.k !== 'melee' && !(this.insta > 0)) dmg *= .3; if (this.raid && by && by.team === 1) dmg *= [.55, .3, .36][dLvl(this)]; hurt0.call(this, a, dmg, by, o); if (o && o.gun === 'tempest' && !o.arc && by && a.kind) this.arc(a, by, dmg); };
/* the Tempest: lightning jumps on to three more */
P.arc = function (a, by, dmg) { let from = a; const done = [a]; for (let k = 0; k < 3; k++) { let b = null, bd = 5.5; for (const q of this.actors) if (q.alive && !done.includes(q) && this.foe(by, q)) { const d = hyp(q.x - from.x, q.z - from.z); if (d < bd) { bd = d; b = q; } } if (!b) break; done.push(b); this.emit('arc', { x: from.x, y: from.y + 1.2, z: from.z, tx: b.x, ty: b.y + 1.2, tz: b.z }); this.hurt(b, dmg * .75, by, { arc: 1, gun: 'tempest', x: b.x, y: b.y + 1.2, z: b.z }); from = b; } };
const kill0 = P.kill;
P.kill = function (a, by, o) {
  if (a.human && a.np && a.np.wind && !this.over) { a.np.wind = 0; a.hp = (a.maxHp || 100) * .6; a.safe = 2.5; a.armor = 0; for (const h of this.actors) if (h.kind === 'husk' && h.alive && !h.brute && hyp(h.x - a.x, h.z - a.z) < 4) { h.hp = 0; kill0.call(this, h, a, { k: 'blast' }); } this.emit('wind', { a }); return; }
  if (this.raid) return this.raidKill(a, by, o); kill0.call(this, a, by, o); if (a.kind === 'husk') this.last = a;
  if (a.ht === 'burst') { this.emit('gas', { x: a.x, y: a.y, z: a.z }); const k = [.7, 1, 1.3][dLvl(this)]; for (const b of this.actors) { if (!b.alive || b === a) continue; const d = hyp(b.x - a.x, b.z - a.z); if (d > 3.3 || Math.abs(b.y - a.y) > 1.8) continue; if (b.human) hurt0.call(this, b, 42 * k * (1 - d / 4.5), a, { k: 'gas' }); else if (b.kind === 'husk') hurt0.call(this, b, 170 + this.wave * 18, by && by.human ? by : null, { k: 'blast', x: b.x, y: b.y + 1, z: b.z }); } }
  if (a.boss) { for (const p of this.players) this.cash(p, 1500); this.drops.push({ x: a.x, y: a.y, z: a.z, id: 'max', t: 40 }); this.emit('bossdown', {}); }
};

/* ---------- buying ---------- */
const offer0 = P.offer, buy0 = P.buy;
P.offer = function (p) {
  if (!this.night) return offer0.call(this, p); if (!p.alive) return null;
  for (const d of this.doors) if (!d.open && hyp(d.x - p.x, d.z - p.z) < 2.6) return { s: { id: 'door' }, d, cost: d.cost, text: `Open the ${d.name}` };
  for (const s of this.stations) { if (hyp(s.x - p.x, s.z - p.z) > 2.1) continue; const q = STN[s.id]; if (s.id === 'forge') return p.forge >= 4 ? { s, cost: 0, text: 'Damage is at its peak', no: 1 } : { s, cost: 1500 + p.forge * 1500, text: `Forge: damage level ${p.forge + 1}` }; if (q.perk && p.np[s.id]) return { s, cost: 0, text: `You have ${q.n}`, no: 1 }; return { s, cost: q.cost, text: q.text }; } return null;
};
P.buy = function (p) {
  if (!this.night) return buy0.call(this, p); const o = this.offer(p); if (!o || o.no) return; if (p.cash < o.cost) { this.emit('poor', { a: p }); return; } p.cash -= o.cost; const id = o.s.id;
  if (id === 'door') { o.d.open = true; this.opened++; this.world.lock(this.doors); this.emit('door', { d: o.d, a: p }); return; }
  if (id === 'ammo') p.res = p.guns.map(g => this.spec(p, g).mag * 6); if (id === 'forge') p.forge++; if (id === 'armor') { p.nightArmor = 60; p.armor = 60; } if (STN[id].perk) { p.np[id] = 1; if (id === 'vigor') { p.maxHp = 160; p.hp = 160; } }
  if (id === 'box') { this.dropOp(p); const deck = this.boxDeck && this.boxDeck.length ? this.boxDeck : (this.boxDeck = PRIMARY.concat(['verdict', 'tempest', '*']).sort(() => Math.random() - .5)); let g = null; for (let k = deck.length - 1; k >= 0 && !g; k--) if (!p.guns.includes(deck[k])) g = deck.splice(k, 1)[0]; let gold = false; if (!g || g === '*') { gold = true; g = PRIMARY.filter(q => !p.guns.includes(q))[Math.random() * (PRIMARY.length - 2) | 0]; } const had = p.mods && p.mods[g]; if (gold) p.mods = Object.assign({}, p.mods, { [g]: build(g, had && had.att, 1) }); if (p.guns.length < 2) { p.guns.push(g); p.gi = 1; } else p.guns[p.gi] = g; const m = this.spec(p, g).mag; p.ammo[p.gi] = m; p.res[p.gi] = m * 5; p.relT = 0; p.burst = 0; p.swapT = .5; }
  this.emit('buy', { a: p, id });
};

/* ---------- Operation: four jobs, then get out ---------- */
const ROLE = {
  rifle: { n: 'Guard', g: ['warden', 'wasp', 'kestrel'], hp: 100 }, rush: { n: 'Rusher', g: ['bastion', 'kestrel'], hp: 90, sp: 5.5 }, bomb: { n: 'Bomber', g: ['warden'], hp: 100, nade: 1 }, mark: { n: 'Marksman', g: ['meridian'], hp: 80, sit: 1 }, heavy: { n: 'Heavy', g: ['anvil'], hp: 260, sp: 3.6, big: 1 }, chief: { n: 'Commander', g: ['anvil'], hp: 420, sp: 4, big: 1, sit: 1 },
};
const JOB = { clear: ['Clear the post', 'Take out the guards'], hold: ['Tap the radio', 'Stay in the circle'], chief: ['Take out the commander', 'Follow the mark'], blow: ['Destroy two caches', 'Stand by each one to plant a charge'], exit: ['Get out', 'Everyone into the circle'] };
P.raidInit = function () {
  const n = this.players.length, J = ['hold', 'chief', 'blow'].sort(() => Math.random() - .5); this.raid = { i: -1, jobs: ['clear', ...J, 'exit'], lives: n > 1 ? 4 + 2 * n : 5, rest: 4, spots: [], pend: 0, spT: 0, need: 0, got: 0, T: 0 };
  for (const p of this.players) p.maxHp = 150; for (let k = 0; k < 3 - n; k++) this.add({ team: 0, maxHp: 150, name: this.names[k], guns: [k ? 'warden' : 'wasp', 'sable'], perk: null, squad: 1, ai: { D: DIFF.veteran } });
};
P.raidSpot = function (min) { const L = this.players.filter(p => p.alive), Q = this.raid.spots; return this.spot({ n: 90, score: n => { let s = 0; const d = L.length ? Math.min(...L.map(p => hyp(p.x - n.x, p.z - n.z))) : 20; s -= Math.max(0, min - d) * 2; for (const q of Q) s -= Math.max(0, 12 - hyp(q.x - n.x, q.z - n.z)) * 2; if (this.world.ceil(n.x, n.z, 1.9, .4) > 90) s += 4; if (!this.world.free(n.x, .3, n.z, 1, 1.4)) s -= 8; return s; } }); };
P.raidEnemy = function (role, near) {
  const q = ROLE[role], S = near || this.players.find(p => p.alive) || this.players[0], n = this.spot({ n: 40, score: c => this.away(c, 11, 99) - Math.abs(hyp(c.x - S.x, c.z - S.z) - (near ? 5 : 16)) * .5 }), D = Object.assign({}, this.D, q.nade ? { nade: 3 } : {}, role === 'mark' ? { react: this.D.react + .55 } : {}), hp = q.hp * (role === 'chief' ? 1 + dLvl(this) * .35 : 1) * (role === 'chief' ? 1 + .4 * (this.players.length - 1) : 1);
  const a = this.add({ team: 1, name: q.n, role, big: q.big, guns: [q.g[Math.random() * q.g.length | 0], 'sable'], perk: null, ai: { D }, maxHp: hp, speed: q.sp, post: near ? { x: near.x, y: near.y, z: near.z } : null }); a.hp = hp; Object.assign(a, { x: n.x, y: n.y, z: n.z, yaw: Math.random() * TAU, safe: .3, age: 0 }); return a;
};
P.raidRole = function () { const i = this.raid.i, L = ['rifle', 'rifle', 'rush']; if (i > 0) L.push('bomb', 'rush'); if (i > 1 && this.actors.filter(a => a.alive && a.role === 'mark').length < 2) L.push('mark'); if (i > 2 && this.actors.filter(a => a.alive && a.role === 'heavy').length < 2) L.push('heavy', 'heavy'); return L[Math.random() * L.length | 0]; };
P.raidNext = function () {
  const r = this.raid, more = 2 * (this.players.length - 1), d = dLvl(this); r.i++; const k = r.k = r.jobs[r.i]; r.got = 0; r.pend = 0; r.boss = null; r.first = { 1: 'bomb', 2: 'mark', 3: 'heavy' }[r.i] || null; r.spots = []; const far = Math.min(this.map.w, this.map.d) * .55, add = () => { const n = this.raidSpot(far); r.spots.push({ x: n.x, y: n.y, z: n.z, p: 0, done: false }); }; add(); if (k === 'blow') add();
  if (k === 'clear') { r.need = 8 + d + more; r.pend = r.need; } if (k === 'chief') { r.boss = this.raidEnemy('chief', r.spots[0]); r.pend = 5 + d + more; } if (k === 'exit') r.T = 100; r.spT = 0; this.emit('job', { k, i: r.i, n: r.jobs.length, job: JOB[k] });
};
P.raidStep = function (dt) {
  const r = this.raid; this.revives(dt); if (r.rest > 0) { r.rest -= dt; if (r.rest <= 0) this.raidNext(); return; }
  const foes = this.actors.filter(a => a.team === 1 && a.alive), cap = 4 + (dLvl(this) > 1 ? 1 : 0) + Math.max(0, this.players.length - 2), k = r.k, endless = k === 'hold' || k === 'blow' || k === 'exit'; r.spT -= dt;
  if (r.spT <= 0 && foes.length < cap && (r.pend > 0 || endless)) { r.spT = endless ? rnd(1.6, 3) : rnd(.6, 1.3); if (r.pend > 0) r.pend--; const role = r.first || this.raidRole(); r.first = null; this.raidEnemy(role, k === 'clear' || (k === 'chief' && Math.random() < .6) || (r.i > 0 && Math.random() < .25) ? r.spots.find(s => !s.done) : null); }
  const hum = this.players.filter(p => p.alive), at = (s, q) => hum.filter(p => hyp(p.x - s.x, p.z - s.z) < q && Math.abs(p.y - s.y) < 1.8).length; let done = false;
  if (k === 'clear') done = r.got >= r.need; if (k === 'chief') done = r.boss && !r.boss.alive;
  if (k === 'hold') { const s = r.spots[0], n = at(s, 3.2), bad = foes.some(f => hyp(f.x - s.x, f.z - s.z) < 3.2); s.busy = n && bad; if (n && !bad) s.p += dt / 24 * (n > 1 ? 1.35 : 1); done = s.p >= 1; }
  if (k === 'blow') { for (const s of r.spots) { if (s.done) continue; if (s.fuse > 0) { s.fuse -= dt; if (s.fuse <= 0) { s.done = true; this.blast(s.x, s.y + .4, s.z, 6, 200, this.players[0], 'frag'); } continue; } const n = at(s, 2); s.p = n ? s.p + dt / 3.5 : Math.max(0, s.p - dt / 3); if (s.p >= 1) { s.fuse = 4; this.emit('plant', { s }); } } done = r.spots.every(s => s.done); }
  if (k === 'exit') { r.T -= dt; const s = r.spots[0], here = hum.filter(p => !p.gone); s.p = here.length && here.every(p => hyp(p.x - s.x, p.z - s.z) < 3 && Math.abs(p.y - s.y) < 1.8) ? s.p + dt / 6 : Math.max(0, s.p - dt / 10); if (s.p >= 1) return this.finish(0); if (r.T <= 0) { this.why = 'You ran out of time'; return this.finish(1); } }
  if (done) { r.rest = 6; r.spots = []; r.pend = 0; for (const p of this.players) { this.earn(p, 150); p.frag = p.tac = 1; p.res = p.guns.map((g, n) => Math.max(p.res[n] || 0, this.spec(p, g).mag * 4)); } for (const f of foes) f.post = null; this.emit('jobdone', { i: r.i }); }
  if (this.actors.length > 22) this.actors = this.actors.filter(a => a.alive || a.team === 0 || a.deadT < 4);
};
P.raidKill = function (a, by, o) {
  kill0.call(this, a, by, o); const r = this.raid; if (this.over) return; if (a.team === 1) { a.resp = 9e9; if (r.k === 'clear' && !(r.rest > 0)) r.got++; return; } if (!a.human) { a.resp = 8; return; }
  if (r.lives > 0) { r.lives--; a.resp = 6; } else a.resp = 9e9; if (this.players.every(p => p.gone || !p.alive && p.resp > 1e6)) { this.why = 'No lives left'; this.finish(1); }
};
const goal0 = P.pickGoal;
P.pickGoal = function (a) {
  if (!this.raid) return goal0.call(this, a); const W = this.world, A = a.ai, r = this.raid, s = r.spots.find(q => !q.done), go = (p, q) => { for (let k = 0; k < 8; k++) { const n = W.near(p.x + rnd(-q, q), p.y || 0, p.z + rnd(-q, q)); if (W.reach[n]) return n; } return W.near(p.x, p.y || 0, p.z); }; A.sit = false; const H = this.players.filter(p => p.alive);
  if (!a.team) { if (s && (!H.length || Math.random() < .5)) { A.sit = true; return go(s, 4); } return H.length ? go(H[Math.random() * H.length | 0], 4) : goal0.call(this, a); }
  if (a.post && s) { A.sit = true; return go(a.post, ROLE[a.role].sit ? 6 : 4); } if (s && r.k !== 'clear' && Math.random() < .5) return go(s, 5); return H.length ? go(H[Math.random() * H.length | 0], ROLE[a.role] && ROLE[a.role].sit ? 14 : 5) : goal0.call(this, a);
};
const earn0 = P.earn; P.earn = function (a, n) { if (this.raid && a.team) return; earn0.call(this, a, n); };
MODES.raid = { name: 'Operation', desc: 'Four jobs behind enemy lines, then get out. You share a few lives.', limit: 0, time: 0, teams: 2 };
MODES.night.desc = 'Husks come in waves. Earn points, buy guns and perks, then escape from wave 10.';
Object.assign(SIM, { STN, PK, HUSK, JOB, ROLE });
})(typeof window !== 'undefined' ? window : globalThis);
