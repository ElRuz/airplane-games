/* Arena Zero battle royale: rules only, nothing is drawn here. Drop in, find guns and armor, stay inside the ring, last side alive wins.
   Actors gain: air ('plane', 'fall', 'chute' or null), plates (spare armor plates), plT (putting a plate on), back (seconds until a return by parachute). */
(function (root) {
'use strict';
const SIM = root.SIM, { World, Game, GUNS, MODES, ATT, PRIMARY, SECOND, build, clamp, wrap, TAU } = SIM, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), P = Game.prototype, one = L => L[Math.random() * L.length | 0];
MODES.royale = { name: 'Last Ring', desc: 'Jump in, find guns, stay in the ring. The last one alive wins.', limit: 0, time: 0, teams: 0 };
const TIERS = [{ n: 'Common', c: '#d5d9dc' }, { n: 'Rare', c: '#5aa9ff' }, { n: 'Epic', c: '#c07bff' }, { n: 'Legendary', c: '#ffb43c' }];
/* wait: seconds before the ring moves; move: seconds it takes; r: new radius; hurt: health lost per second outside */
const RING = [{ wait: 45, move: 28, r: 52, hurt: 3 }, { wait: 32, move: 24, r: 32, hurt: 5 }, { wait: 26, move: 20, r: 18, hurt: 8 }, { wait: 20, move: 16, r: 8, hurt: 12 }, { wait: 12, move: 14, r: 0, hurt: 18 }];
const ARMOR = 100, PLATE = 50, CARRY = 3, HIGH = 88, FLY = 26, BACKS = 2, CROWD = { recruit: 1, veteran: 2, zero: 4 }, CALM = { recruit: 24, veteran: 16, zero: 8 };
const ALL = PRIMARY.concat(SECOND.filter(g => g !== 'sable')), tierOf = W => { let q = Math.random() * 100; for (let i = 3; i > 0; i--) { if (q < W[i]) return i; q -= W[i]; } return 0; }, GROUND = [0, 30, 11, 2], CHEST = [0, 40, 26, 9];
/* a better gun hits a little harder and comes with parts */
function rolled(id, tier) { const L = [], used = new Set(); for (const k of Object.keys(ATT).sort(() => Math.random() - .5)) if (L.length < tier && !used.has(ATT[k].slot)) { used.add(ATT[k].slot); L.push(k); } const g = build(id, L); g.dmg *= 1 + tier * .06; g.tier = tier; return g; }

/* a chase on a big map aims for the middle of a 3 metre tile, so many bots share one path */
World.prototype.tile = function (g, k) { if (!this.map.big) return g; const n = this.nodes[g], m = this.nodes[k]; if (hyp(n.x - m.x, n.z - m.z) < 9) return g; const T = this.tiles || (this.tiles = new Map()), key = (n.j / 3 | 0) * 4096 + (n.i / 3 | 0) * 4 + (n.y > 1.5 ? 1 : 0); let q = T.get(key); if (q === undefined) T.set(key, q = g); return q; };

P.royaleInit = function () {
  const pair = this.players.length > 1 && this.players[0].team === this.players[1].team, W = this.world; let t = 2; this.duo = pair;
  this.actors.forEach((a, i) => { if (a.human) return; a.team = pair ? t + ((i - this.players.length) >> 1) : t + i; a.name = this.names[i % this.names.length]; });
  this.wait = 0; this.left = this.sides = 0; this.rank = {}; this.loot = []; this.supply = []; this.guard = [];
  this.chests = this.map.chests.map(c => ({ x: c[0], y: c[1], z: c[2], open: false }));
  const g = Math.random() * TAU, dx = Math.cos(g), dz = Math.sin(g), off = rnd(-26, 26); this.plane = { dx, dz, x: -dx * 112 - dz * off, z: -dz * 112 + dx * off, y: HIGH, d: 0 };
  /* guns and plates lying in and around the places */
  for (const [px, pz] of this.map.places) for (let k = 0, n = 0; k < 90 && n < 9; k++) { const q = W.near(px + rnd(-17, 17), Math.random() < .3 ? 3.3 : 0, pz + rnd(-17, 17)), m = W.nodes[q]; if (!W.reach[q] || (W.ceil(m.x, m.z, m.y + 1.9, .3) > 90 && Math.random() < .7) || this.loot.some(o => hyp(o.x - m.x, o.z - m.z) < 2)) continue; n++; Math.random() < .68 ? this.putGun(one(ALL), tierOf(GROUND), m.x, m.y, m.z) : this.put(one(['plate', 'plate', 'ammo', 'frag']), m.x, m.y, m.z); }
  const deck = this.actors.concat(this.chests).map((_, i) => i).sort(() => Math.random() - .5);
  for (const a of this.actors) { a.mine = a.guns[0]; a.mineSpec = a.base && a.base[a.mine]; a.mods = {}; a.guns = ['sable', 'knife']; this.fill(a); a.gi = 0; a.armor = a.human ? PLATE : 0; a.plates = a.human ? 1 : Math.random() < .5 ? 1 : 0; a.op = 0; a.have = []; a.air = 'plane'; a.backs = 0; a.safe = 1; if (a.ai) { const c = this.chests[deck.pop() % this.chests.length]; a.ai.drop = { x: c.x + rnd(-9, 9), z: c.z + rnd(-9, 9) }; } }
  if (pair) for (const a of this.actors) if (a.ai) { const m = this.actors.find(b => b !== a && b.team === a.team && b.ai.lead); if (m) a.ai.drop = { x: m.ai.drop.x + rnd(-5, 5), z: m.ai.drop.z + rnd(-5, 5) }; else a.ai.lead = true; }
  const c = this.ringSpot(0, 0, 18); this.ring = { x: 0, z: 0, r: 112, x0: 0, z0: 0, r0: 112, nx: c.x, nz: c.z, nr: RING[0].r, i: 0, go: false, t: RING[0].wait + 22 }; this.count();
};
P.ringSpot = function (x, z, q) { const W = this.world; for (let k = 0; k < 60; k++) { const g = Math.random() * TAU, d = Math.sqrt(Math.random()) * q, n = W.near(clamp(x + Math.cos(g) * d, -66, 66), 0, clamp(z + Math.sin(g) * d, -66, 66)); if (W.reach[n] && W.nodes[n].y < 3) return W.nodes[n]; } return { x, z }; };
P.put = function (k, x, y, z, o) { this.loot.push(Object.assign({ k, x, y, z, t: 1e9 }, o)); };
P.putGun = function (id, tier, x, y, z, spec) { this.put('gun', x, y, z, { id, tier, spec: spec || rolled(id, tier), n: GUNS[id].mag }); };
/* things fall in a small circle around the box */
P.spill = function (L, x, y, z) { const W = this.world; L.forEach((q, i) => { let X = x, Z = z; for (let k = 0; k < 10; k++) { const g = i / L.length * TAU + rnd(-.5, .5) + k * .7, a = x + Math.cos(g) * 1.15, b = z + Math.sin(g) * 1.15; if (W.free(a, y + .1, b, .25, 1) && Math.abs(W.floor(a, b, y + .3, .1) - y) < .3) { X = a; Z = b; break; } } q[0] === 'gun' ? this.putGun(q[1], q[2], X, y, Z, q[3]) : this.put(q[0], X, y, Z); }); };
P.count = function () { const T = new Set(); let n = 0; for (const a of this.actors) if (a.alive || a.back > 0) { n++; T.add(a.team); } this.left = n; this.sides = T.size; return T; };

/* ---------- in the air ---------- */
P.airStep = function (a, dt) {
  const i = a.i, W = this.world, q = this.plane, T = a.ai && a.ai.drop; a.safe = Math.max(a.safe, .5); a.ads = 0; a.sprint = a.crouch = a.prone = false; a.ground = false; a.h = 1.8;
  if (a.air === 'plane') { a.x = q.x; a.y = q.y - 1; a.z = q.z; let go = i.jump && a.human && q.d > 24; if (a.human && !a.yawed) { a.yawed = 1; a.yaw = Math.atan2(-q.dx, -q.dz); a.pitch = -.35; } if (a.ai) { const f = (T.x - q.x) * q.dx + (T.z - q.z) * q.dz; go = q.d > 24 && f < a.ai.lead0; if (a.ai.lead0 === undefined) a.ai.lead0 = rnd(10, 40); } i.jump = false; if (go || q.d > 196) { a.air = 'fall'; if (a.human) { const s = (a.slot - (this.players.length - 1) / 2) * 5; a.x -= q.dz * s; a.z += q.dx * s; } a.vx = q.dx * 14; a.vz = q.dz * 14; a.vy = -4; a.fallT = 0; this.emit('leap', { a }); } this.idle(a); return; }
  a.fallT += dt; let mx = i.mx || 0, mz = i.mz || 0, wx, wz; if (T) { wx = T.x - a.x; wz = T.z - a.z; const l = hyp(wx, wz); const k = Math.min(1, l / 6) / (l || 1); wx *= k; wz *= k; a.yaw += clamp(wrap(Math.atan2(-wx, -wz) - a.yaw), -2 * dt, 2 * dt); } else { const l = hyp(mx, mz); if (l > 1) { mx /= l; mz /= l; } const s = Math.sin(a.yaw), c = Math.cos(a.yaw); wx = mx * c - mz * s; wz = -mx * s - mz * c; }
  const f = W.floor(a.x, a.z, a.y + .3, .3), h = a.y - f, ch = a.air === 'chute', v = ch ? 10 : 18, e = 1 - Math.exp(-(ch ? 3 : 1.8) * dt); a.vx += (wx * v - a.vx) * e; a.vz += (wz * v - a.vz) * e; a.vy += ((ch ? -7 : -28) - a.vy) * (1 - Math.exp(-(ch ? 5 : 1.6) * dt));
  if (!ch && (h < 27 || (i.jump && a.fallT > .8))) { a.air = 'chute'; this.emit('chute', { a }); } i.jump = false; const L = W.w / 2 - 2; a.x = clamp(a.x + a.vx * dt, -L, L); a.z = clamp(a.z + a.vz * dt, -L, L); a.y += a.vy * dt; const o = W.floor(a.x, a.z, Math.max(a.y - a.vy * dt, a.y) + .3, .3);
  if (a.y <= o + .05) { a.y = o; a.air = null; a.ground = true; a.coyote = .1; a.vx *= .4; a.vz *= .4; a.vy = 0; a.safe = .6; a.age = 2; a.landT = this.t; if (!W.free(a.x, a.y + .46, a.z, .3, 1.2)) { const n = W.nodes[W.near(a.x, a.y, a.z)]; a.x = n.x; a.y = n.y; a.z = n.z; } this.emit('land', { a, v: 7 }); if (a.ai) { a.ai.goal = -1; a.ai.gt = 0; } } this.idle(a);
};
P.idle = function (a) { const i = a.i; a.spd = 0; i.fire = i.ads = i.sprint = false; i.swap = i.reload = i.nade = i.melee = i.streak = i.use = i.crouch = i.prone = i.skill = i.unarm = false; i.arm = i.slot = -1; };

/* ---------- loot ---------- */
P.take = function (p, q) {
  if (q.k === 'plate') { if (p.plates >= CARRY && p.armor > ARMOR - PLATE) return; if (p.armor <= ARMOR - PLATE && p.plates >= CARRY) p.armor += PLATE; else p.plates++; } else if (q.k === 'ammo') { let need = false; p.guns.forEach((g, n) => { const m = this.spec(p, g).mag; if (!GUNS[g].melee && p.res[n] < m * 5) { need = true; p.res[n] = Math.min(m * 5, p.res[n] + m * 2); } }); if (!need) return; } else if (q.k === 'frag') { if (p.frag >= 2 && p.tac >= 2) return; p.frag = Math.min(2, p.frag + 1); p.tac = Math.min(2, p.tac + 1); }
  else if (q.k === 'gun') { const n = p.guns.indexOf(q.id); if (n >= 0) { if ((this.spec(p, q.id).tier || 0) < (q.tier || 0)) { p.mods = Object.assign({}, p.mods, { [q.id]: q.spec }); } else if (p.res[n] >= GUNS[q.id].mag * 5) return; p.res[n] = Math.min(GUNS[q.id].mag * 5, p.res[n] + q.n); } else { const k = p.guns.indexOf('knife'); if (k < 0 && p.human) return; if (k < 0) { const w = p.guns.findIndex(g => this.worth(p, g) < q.tier + (GUNS[q.id].slot === 1 ? 2 : 0)); if (w < 0) return; this.hold(p, w, q, true); } else this.hold(p, k, q, false); } }
  else { if (p.have.includes(q.k)) return; p.have.push(q.k); if (p.ai) p.ai.useT = rnd(3, 12); }
  q.t = 0; this.emit('took', { a: p, q });
};
P.worth = function (p, g) { return GUNS[g].melee ? -1 : (this.spec(p, g).tier || 0) + (GUNS[g].slot === 1 ? 2 : 0); };
/* put a gun from the ground into slot n */
P.hold = function (p, n, q, drop) { const old = p.guns[n]; if (drop && !GUNS[old].melee) this.putGun(old, this.spec(p, old).tier || 0, p.x, p.y, p.z, this.spec(p, old)); p.guns = p.guns.slice(); p.guns[n] = q.id; p.mods = Object.assign({}, p.mods, { [q.id]: q.spec }); p.ammo[n] = q.spec.mag; p.res[n] = Math.max(q.n, q.spec.mag) * 2; if (p.gi === n || GUNS[p.guns[p.gi]].slot === 2 && GUNS[q.id].slot === 1) { p.gi = n; p.relT = 0; p.burst = 0; p.ads = 0; p.swapT = .45; } p.pick0 = q.id; if (p.ai && this.worth(p, p.guns[1]) > this.worth(p, p.guns[0])) { for (const L of [p.guns, p.ammo, p.res]) L.reverse(); p.gi = 0; } this.emit('swap', { a: p }); };
P.openChest = function (c, p) { c.open = true; const L = [['gun', one(PRIMARY), tierOf(CHEST)], ['plate'], ['ammo']], q = Math.random(); if (q < .3) L.push(['plate']); else if (q < .45) L.push(['frag']); else if (q < .56) L.push([one(['sweep', 'strike', 'drone'])]); this.spill(L, c.x, c.y, c.z); this.emit('chest', { a: p, x: c.x, y: c.y, z: c.z }); };
P.openSupply = function (s, p) { s.t = 0; const L = [['gun', one(PRIMARY), 3], ['plate'], ['plate'], ['ammo'], [one(['sweep', 'strike', 'drone'])]]; if (p.human) { const g = build(p.mine, (p.mineSpec && p.mineSpec.att) || []); g.dmg *= 1.18; g.tier = 3; L[0] = ['gun', p.mine, 3, g]; } this.spill(L, s.x, s.y, s.z); this.emit('chest', { a: p, x: s.x, y: s.y, z: s.z, big: 1 }); };
P.royaleLoot = function (dt) {
  const n = this.lk = ((this.lk || 0) + 1) % 4; this.actors.forEach((p, i) => { if (i % 4 !== n || !p.alive || p.air) return; for (const q of this.loot) if (q.t > 0 && Math.abs(q.x - p.x) < 1.15 && Math.abs(q.z - p.z) < 1.15 && Math.abs(q.y - p.y) < 1.2) this.take(p, q); for (const c of this.chests) if (!c.open && Math.abs(c.x - p.x) < 1.5 && Math.abs(c.z - p.z) < 1.5 && Math.abs(c.y - p.y) < 1.2) this.openChest(c, p); for (const s of this.supply) if (s.t > 0 && s.h <= 0 && hyp(s.x - p.x, s.z - p.z) < 1.8) this.openSupply(s, p); });
  for (const s of this.supply) if (s.h > 0) s.h = Math.max(0, s.h - dt * 7); this.supply = this.supply.filter(s => s.t > 0); if (this.loot.some(q => q.t <= 0)) this.loot = this.loot.filter(q => q.t > 0);
};
const offer0 = P.offer, buy0 = P.buy;
P.offer = function (p) { if (!this.ring) return offer0.call(this, p); if (!p.alive || p.air) return null; let b = null, bd = 1.7; for (const q of this.loot) { if (q.k !== 'gun' || p.guns.includes(q.id)) continue; const d = hyp(q.x - p.x, q.z - p.z); if (d < bd && Math.abs(q.y - p.y) < 1.2) { bd = d; b = q; } } return b ? { s: { id: 'gun' }, q: b, cost: 0, text: 'Pick up ' + GUNS[b.id].name, no: 1, tier: b.tier } : null; };
P.buy = function (p) { if (!this.ring) return buy0.call(this, p); const o = this.offer(p); if (!o) return; o.q.t = 0; this.hold(p, Math.min(1, p.gi), o.q, true); this.emit('buy', { a: p, id: 'gun' }); };
/* the skill button puts on a plate here */
const skill0 = P.skill; P.skill = function (a) { if (!this.ring) return skill0.call(this, a); if (a.plates > 0 && a.armor < ARMOR && !(a.plT > 0) && !a.air) { a.plT = .9; a.relT = 0; this.emit('plate', { a }); } };
const earn0 = P.earn; P.earn = function (a, n) { if (this.ring) { a.pts += n; return; } earn0.call(this, a, n); };

/* ---------- damage, falling out, coming back ---------- */
const hurt0 = P.hurt; P.hurt = function (a, dmg, by, o) {
  if (!this.ring) return hurt0.call(this, a, dmg, by, o); if (a.air === 'plane') return; o = o || {}; if (a.alive && !(a.safe > 0) && !this.over && (!by || by === a || this.foe(by, a))) { if (by && by.ai && !by.human) { dmg *= a.human ? by.ai.D.dmg * SOFT[this.diffId] : this.left <= this.pace() ? .12 : .6; } if (o.head && GUNS[o.gun] && GUNS[o.gun].scope) dmg *= 1.35; /* plates take the whole hit until they break */ if (a.armor > 0 && o.k !== 'fall') { const s = Math.min(a.armor, dmg), b = Math.ceil(a.armor / PLATE); a.armor -= s; dmg -= s; a.hurtT = 0; if (Math.ceil(a.armor / PLATE) < b) this.emit('crack', { a, by, full: a.armor <= 0 }); if (dmg <= 0) { a.by = by; a.hits[by ? by.id : 0] = 1; if (a.ai && by && !a.ai.tgt) a.ai.heard = { x: by.x, y: by.y, z: by.z, t: 2 }; this.emit('hurt', { a, by, dmg: s, head: o.head, x: o.x, y: o.y, z: o.z, arm: 1, k: o.k }); return; } } const D = by && by.ai ? by.ai.D : null; if (D) dmg /= a.human ? D.dmg : .5; }
  hurt0.call(this, a, dmg, by, o);
};
const kill0 = P.kill; P.kill = function (a, by, o) {
  if (!this.ring) return kill0.call(this, a, by, o); const g = a.guns.slice(), sp = g.map(id => this.spec(a, id)); kill0.call(this, a, by, o); a.resp = 9e9; const y = this.world.floor(a.x, a.z, a.y + .4, .2), L = []; g.forEach((id, n) => { if (!GUNS[id].melee && !GUNS[id].op && (id !== 'sable' || (sp[n].tier || 0) > 0)) L.push(['gun', id, sp[n].tier || 0, sp[n]]); }); L.push(['ammo']); if (Math.random() < .75 || a.plates > 1) L.push(['plate']); this.spill(L, a.x, y, a.z); a.plates = 0;
  const mate = this.duo && a.human && this.players.find(b => b !== a && (b.alive || b.back > 0)), can = a.human && (mate ? this.ring.i < 3 && a.backs < 4 : !this.duo && this.ring.i < BACKS && !a.backs); if (can) { a.back = mate ? 14 : 7; a.backs++; this.emit('comeback', { a, t: a.back }); }
  const was = this.sides, T = this.count(); if (!T.has(a.team) && !this.rank[a.team]) this.rank[a.team] = this.sides + 1; if (was !== this.sides || !can) this.ends();
};
P.ends = function () { if (this.over) return; const T = this.count(), H = this.players.filter(p => !p.gone && T.has(p.team)); if (T.size <= 1) { const w = T.size ? [...T][0] : -1; if (w >= 0) this.rank[w] = 1; return this.finish(w); } if (!H.length) { for (const p of this.players) this.rank[p.team] = this.rank[p.team] || T.size + 1; /* the others fight on, and the players may watch. See watching in main.js */ this.allOut = true; } };
/* where: inside the next ring, near the partner if there is one */
P.comeBack = function (a) { const R = this.ring, m = this.duo && this.players.find(b => b !== a && b.alive), c = m ? this.ringSpot(m.x, m.z, 8) : this.ringSpot(R.nx, R.nz, Math.max(4, R.nr * .8)); const am = a.mine; this.place(a); Object.assign(a, { x: c.x, z: c.z, y: 62, air: 'fall', fallT: 0, vx: 0, vz: 0, vy: -6, safe: 1, armor: PLATE, plates: 1, back: 0, hp: 100, guns: ['sable', 'knife'], mods: {}, gi: 0, have: [], mine: am, pitch: -.5 }); this.fill(a); this.emit('return', { a }); };

/* ---------- each step ---------- */
P.royaleStep = function (dt) {
  const R = this.ring, q = this.plane; if (q.d < 260) { q.x += q.dx * FLY * dt; q.z += q.dz * FLY * dt; q.d += FLY * dt; }
  R.t -= dt; if (R.t <= 0) { if (!R.go) { R.go = true; R.t = RING[R.i].move; R.x0 = R.x; R.z0 = R.z; R.r0 = R.r; this.emit('ring', { go: 1, i: R.i }); } else if (R.i < RING.length - 1) { R.x = R.nx; R.z = R.nz; R.r = R.nr; R.i++; R.go = false; R.t = RING[R.i].wait; R.nr = RING[R.i].r; const c = this.ringSpot(R.x, R.z, Math.max(0, R.r - R.nr) * .85); R.nx = c.x; R.nz = c.z; this.emit('ring', { go: 0, i: R.i }); if (R.i < 3) { const s = this.ringSpot(R.nx, R.nz, R.nr * .8); this.supply.push({ x: s.x, y: s.y || 0, z: s.z, h: 55, t: 1e9 }); this.emit('supply', { x: s.x, z: s.z }); } } else { R.t = 1e9; R.go = false; R.x = R.nx; R.z = R.nz; R.r = 0; } }
  if (R.go) { const k = clamp(1 - R.t / RING[R.i].move, 0, 1); R.x = R.x0 + (R.nx - R.x0) * k; R.z = R.z0 + (R.nz - R.z0) * k; R.r = R.r0 + (R.nr - R.r0) * k; }
  R.hurt = RING[Math.min(R.i, RING.length - 1)].hurt; const beat = (R.b = (R.b || 0) - dt) <= 0; if (beat) R.b = 1;
  for (const a of this.actors) { if (!a.alive) { if (a.back > 0) { a.back -= dt; if (a.back <= 0) { if (this.over) a.back = 0; else this.comeBack(a); } } continue; } a.out = !a.air && hyp(a.x - R.x, a.z - R.z) > R.r; if (a.out) { a.hp -= R.hurt * dt; a.hurtT = Math.min(a.hurtT, 1); if (beat && a.human) this.emit('burn', { a }); if (a.hp <= 0) { const by = a.hurtT < 1 && a.by && a.by.alive && this.foe(a.by, a) ? a.by : null; this.kill(a, null, { k: 'ring' }); void by; if (this.over) return; continue; } }
    if (a.plT > 0) { a.plT -= dt; if (a.plT <= 0) { a.plates--; a.armor = Math.min(ARMOR, a.armor + PLATE); this.emit('plated', { a }); } } else if (a.plates > 0 && a.armor <= ARMOR - PLATE && a.hurtT > 3.5 && a.fireT > 1.5 && !(a.ai && a.ai.tgt) && !a.air) this.skill(a); }
  this.royaleLoot(dt);
};

/* ---------- bots ---------- */
/* how many should still be alive now. Bots go easy on each other when the island empties too fast; nobody goes easy on a player */
P.pace = function () { return clamp(this.actors.length - Math.max(0, this.t - 50) * .083, 2, 99); };
const R0 = G => G.ring, SOFT = { recruit: .7, veteran: .6, zero: .8 }; const bot0 = P.bot; P.bot = function (a, dt) { if (this.ring) { const R = this.ring, A = a.ai, T = A.tgt; if (T && T.human && !a.human && T.by !== a) { /* only a few at a time go after the same player */ const n = this.actors.filter(b => b !== a && b.alive && b.ai && b.ai.tgt === T).length; const d = hyp(T.x - a.x, T.z - a.z); if (n >= CROWD[this.diffId] && d > 8 || this.t - T.landT < CALM[this.diffId] && d > 10) { A.tgt = null; A.see = 0; } }
  if (T && !T.human && !a.human && T.by !== a && (this.left <= this.pace() || !a.guns.some(g => GUNS[g].slot === 1)) && hyp(T.x - a.x, T.z - a.z) > 5) { A.tgt = null; A.see = 0; } if (a.out || hyp(a.x - R.x, a.z - R.z) > R.r - 1) { if (!A.run) { A.run = true; A.gt = 0; } if (a.out && A.tgt && hyp(A.tgt.x - a.x, A.tgt.z - a.z) > 9) A.tgt = null; } else A.run = false; } bot0.call(this, a, dt); if (!this.ring) return; /* landed on a roof with no way down: walk off its edge */ if (a.ground && a.y > 2 && !a.human) { const W = this.world, k = W.near(a.x, a.y, a.z), A = a.ai; if (Math.abs(W.nodes[k].y - a.y) > 1.3) { if (A.off === undefined) A.off = Math.round(Math.atan2(-(R0(this).nx - a.x), -(R0(this).nz - a.z)) / (Math.PI / 2)) * Math.PI / 2; a.yaw = A.off; a.i.mx = 0; a.i.mz = 1; a.i.sprint = a.i.ads = false; A.offT = a.spd < .5 ? (A.offT || 0) + dt : 0; if (A.offT > .4) { A.offT = 0; a.i.jump = true; if (Math.random() < .25) A.off += Math.PI / 2; } } else A.off = undefined; }
  if (a.plT > 0) a.i.fire = false; if (a.i.swap && a.gi === 0 && GUNS[a.guns[1]].melee) { a.i.swap = false; a.i.reload = true; } };
const goal0 = P.pickGoal; P.pickGoal = function (a) {
  if (!this.ring) return goal0.call(this, a); const W = this.world, A = a.ai, R = this.ring, go = (x, z, q, y) => { for (let k = 0; k < 6; k++) { const n = W.near(x + rnd(-q, q), y || 0, z + rnd(-q, q)); if (W.reach[n]) return n; } return W.near(x, y || 0, z); }; A.sit = false; A.gt = rnd(5, 9);
  /* the ring first */ const dn = hyp(a.x - R.nx, a.z - R.nz), late = R.go || R.t < 14 || a.out; if (dn > R.nr * .8 && (late || R.i > 2)) { const k = Math.min(1, 34 / dn); A.gt = 6; return go(a.x + (R.nx - a.x) * k, a.z + (R.nz - a.z) * k, 3); }
  const m = this.duo && this.actors.find(b => b !== a && b.team === a.team && b.alive); if (m && !A.lead && hyp(m.x - a.x, m.z - a.z) > 14) return go(m.x, m.z, 4, m.y);
  /* then a gun, then armor */ const main = a.guns.some(g => GUNS[g].slot === 1), arm = a.armor + a.plates * PLATE; if (!main || arm < 100) { let b = null, bd = main ? 30 : 60; const see = (q, w) => { const d = (hyp(q.x - a.x, q.z - a.z) + Math.abs(q.y - a.y) * 2) * w; if (d < bd && hyp(q.x - R.x, q.z - R.z) < R.r) { bd = d; b = q; } }; for (const c of this.chests) if (!c.open) see(c, 1); for (const q of this.loot) if (main ? q.k === 'plate' : q.k === 'gun') see(q, 1.1); if (b) { A.gt = 9; return W.near(b.x, b.y, b.z); } }
  /* then the others */ let f = null, fd = 1e9; for (const b of this.actors) if (b.alive && !b.air && this.foe(a, b) && !(b.human && this.t < 75)) { const d = hyp(b.x - a.x, b.z - a.z) * rnd(.7, 1.3); if (d < fd) { fd = d; f = b; } } if (f && (R.i > 1 || Math.random() < .45)) { const k = Math.min(1, 34 / (fd || 1)); return go(a.x + (f.x - a.x) * k, a.z + (f.z - a.z) * k, 5, k === 1 ? f.y : 0); }
  if (Math.random() < .3) A.sit = true; const g = Math.random() * TAU, d = rnd(8, 30); let x = a.x + Math.cos(g) * d, z = a.z + Math.sin(g) * d; const o = hyp(x - R.nx, z - R.nz); if (o > R.nr) { x = R.nx + (x - R.nx) / o * R.nr * .8; z = R.nz + (z - R.nz) / o * R.nr * .8; const l = hyp(x - a.x, z - a.z); if (l > 34) { x = a.x + (x - a.x) / l * 34; z = a.z + (z - a.z) / l * 34; } } return go(x, z, 3);
};
Object.assign(SIM, { TIERS, RING, PLATE, ARMOR });
})(typeof window !== 'undefined' ? window : globalThis);
