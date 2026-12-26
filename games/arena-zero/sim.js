/* Arena Zero rules: movement, guns, bots and modes. No drawing here, so it also runs in Node for tests. Metres and seconds. */
(function (root) {
'use strict';
const PI = Math.PI, TAU = PI * 2, R = PI / 180, clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a);
const wrap = a => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };
const STEP = .46, RAD = .34, G = 15.5;

/* fall: [full damage until, lowest from, lowest share]; hip and rec are in degrees; ads in seconds */
const GUNS = {
  warden:   { name: 'Warden', type: 'Assault rifle', desc: 'Steady at every range.', dmg: 27, rpm: 690, mag: 30, reload: 2.05, ads: .23, fall: [24, 46, .72], hip: 2.5, rec: [.5, .22], move: .96, zoom: 1.3, slot: 1 },
  kestrel:  { name: 'Kestrel', type: 'Submachine gun', desc: 'Fast hands, short reach.', dmg: 25, rpm: 860, mag: 32, reload: 1.65, ads: .17, fall: [15, 28, .56], hip: 1.7, rec: [.36, .3], move: 1.03, zoom: 1.22, slot: 1, want: 9 },
  bastion:  { name: 'Bastion', type: 'Pump shotgun', desc: 'One shot, one doorway.', dmg: 20, pellets: 8, cone: 2.7, rpm: 78, mag: 7, reload: 2.5, ads: .2, fall: [7, 17, .22], hip: .7, rec: [2.6, .6], move: 1, zoom: 1.15, slot: 1, pump: 1, shells: 1, want: 5 },
  wasp:     { name: 'Wasp', type: 'Burst rifle', desc: 'Three rounds, tight group.', dmg: 35, rpm: 940, burst: 3, wait: .23, mag: 30, reload: 1.95, ads: .25, fall: [30, 55, .75], hip: 2.6, rec: [.42, .16], move: .95, zoom: 1.4, slot: 1 },
  meridian: { name: 'Meridian', type: 'Sniper rifle', desc: 'A hit to the body is enough.', dmg: 112, rpm: 50, mag: 5, reload: 2.7, ads: .3, fall: [200, 201, 1], hip: 6, rec: [3.4, .7], move: .9, zoom: 4, slot: 1, scope: 1, pump: 1, want: 28 },
  anvil:    { name: 'Anvil', type: 'Machine gun', desc: 'Eighty rounds of cover fire.', dmg: 30, rpm: 640, mag: 80, reload: 4, ads: .36, fall: [32, 60, .8], hip: 3.3, rec: [.44, .34], move: .85, zoom: 1.3, slot: 1 },
  harrow:   { name: 'Harrow', type: 'Assault rifle', desc: 'Slow and heavy. Three hits are enough.', dmg: 39, rpm: 520, mag: 25, reload: 2.3, ads: .27, fall: [30, 55, .78], hip: 2.9, rec: [.8, .26], move: .94, zoom: 1.35, slot: 1 },
  lancet:   { name: 'Lancet', type: 'Assault rifle', desc: 'Hardly moves while it fires.', dmg: 24, rpm: 780, mag: 35, reload: 2, ads: .24, fall: [26, 50, .75], hip: 2.6, rec: [.3, .1], move: .97, zoom: 1.35, slot: 1 },
  cricket:  { name: 'Cricket', type: 'Submachine gun', desc: 'The fastest gun here. Get close.', dmg: 20, rpm: 1080, mag: 36, reload: 1.5, ads: .15, fall: [11, 22, .55], hip: 1.5, rec: [.32, .36], move: 1.06, zoom: 1.18, slot: 1, want: 7 },
  drummer:  { name: 'Drummer', type: 'Submachine gun', desc: 'Sixty rounds in a drum.', dmg: 27, rpm: 700, mag: 60, reload: 2.6, ads: .2, fall: [16, 32, .6], hip: 1.9, rec: [.42, .24], move: .99, zoom: 1.22, slot: 1, want: 10 },
  gale:     { name: 'Gale', type: 'Auto shotgun', desc: 'No pumping. Keep firing.', dmg: 13, pellets: 8, cone: 3.3, rpm: 210, mag: 8, reload: 2.8, ads: .22, fall: [6, 15, .2], hip: .9, rec: [1.9, .6], move: .98, zoom: 1.15, slot: 1, want: 5 },
  vesper:   { name: 'Vesper', type: 'Light sniper rifle', desc: 'Made for quick scopes. Hit the chest or head.', dmg: 88, up: 1.25, rpm: 62, mag: 6, reload: 2.3, ads: .2, fall: [200, 201, 1], hip: 5, rec: [2.6, .6], move: .98, zoom: 3.2, slot: 1, scope: 1, pump: 1, want: 24 },
  monolith: { name: 'Monolith', type: 'Heavy sniper rifle', desc: 'Any hit is enough, and no bolt to pull.', dmg: 150, rpm: 92, mag: 5, reload: 3.4, ads: .42, fall: [200, 201, 1], hip: 8, rec: [5, 1.1], move: .84, zoom: 4.6, slot: 1, scope: 1, want: 30 },
  tarn:     { name: 'Tarn', type: 'Marksman rifle', desc: 'Two hits at any range.', dmg: 54, rpm: 300, mag: 14, reload: 2.2, ads: .25, fall: [60, 90, .85], hip: 3.2, rec: [1.15, .3], move: .95, zoom: 2.1, slot: 1, want: 24 },
  gravel:   { name: 'Gravel', type: 'Machine gun', desc: 'A hundred rounds and a hard kick.', dmg: 36, rpm: 540, mag: 100, reload: 4.6, ads: .4, fall: [36, 65, .82], hip: 3.6, rec: [.62, .4], move: .82, zoom: 1.3, slot: 1 },
  sable:    { name: 'Sable', type: 'Pistol', desc: 'Quick to draw.', dmg: 31, rpm: 400, mag: 15, reload: 1.3, ads: .13, fall: [12, 28, .6], hip: 1.7, rec: [.75, .25], move: 1.06, zoom: 1.18, slot: 2 },
  verdict:  { name: 'Verdict', type: 'Revolver', desc: 'Two shots settle it.', dmg: 64, rpm: 165, mag: 6, reload: 2, ads: .19, fall: [15, 34, .7], hip: 2.1, rec: [2.4, .6], move: 1.04, zoom: 1.22, slot: 2 },
  twitch:   { name: 'Twitch', type: 'Machine pistol', desc: 'A tiny bullet hose.', dmg: 19, rpm: 980, mag: 20, reload: 1.4, ads: .14, fall: [9, 20, .55], hip: 1.9, rec: [.5, .5], move: 1.05, zoom: 1.15, slot: 2 },
  stub:     { name: 'Stub', type: 'Short shotgun', desc: 'Two shells for close trouble.', dmg: 18, pellets: 9, cone: 4.2, rpm: 200, mag: 2, reload: 1.8, ads: .18, fall: [5, 12, .2], hip: 1, rec: [3, .8], move: 1.05, zoom: 1.1, slot: 2, want: 4 },
  breaker:  { name: 'Breaker', type: 'Operator skill', desc: 'Six grenades that burst on impact.', dmg: 150, rpm: 110, mag: 6, reload: 1, ads: .3, fall: [99, 100, 1], hip: 1, rec: [1.6, .4], move: .92, zoom: 1, slot: 4, op: 1, lob: 34 },
  torrent:  { name: 'Torrent', type: 'Operator skill', desc: 'Spinning barrels. Tighter the longer you fire.', dmg: 27, rpm: 1050, mag: 130, reload: 1, ads: .3, fall: [34, 60, .8], hip: 3.6, rec: [.16, .2], move: .84, zoom: 1, slot: 4, op: 1, spin: 1 },
  tempest:  { name: 'Tempest', type: 'Lightning rifle', desc: 'Every hit jumps to three more.', dmg: 120, rpm: 150, mag: 16, reload: 2.4, ads: .26, fall: [40, 60, .8], hip: 1.6, rec: [1, .3], move: .96, zoom: 1.3, slot: 5 },
  knife:    { name: 'Edge', type: 'Blade', desc: 'No bullets.', dmg: 135, rpm: 95, mag: 1, reload: 1, ads: .2, fall: [9, 9, 1], hip: 1, rec: [0, 0], move: 1.14, zoom: 1, slot: 3, melee: 1 },
};
for (const k in GUNS) GUNS[k].id = k;
const PRIMARY = ['warden', 'harrow', 'lancet', 'wasp', 'kestrel', 'cricket', 'drummer', 'bastion', 'gale', 'vesper', 'meridian', 'monolith', 'tarn', 'anvil', 'gravel'], SECOND = ['sable', 'verdict', 'twitch', 'stub'], LADDER = ['warden', 'cricket', 'wasp', 'gale', 'tarn', 'gravel', 'vesper', 'verdict', 'knife'];
/* what the bots carry */
const BOTGUN = ['warden', 'kestrel', 'harrow', 'wasp', 'anvil', 'cricket', 'bastion', 'meridian', 'lancet', 'drummer', 'tarn', 'gale'];
/* a scope is open, and dead accurate, from here */
const SCOPED = .88;
/* every part gives something and costs something. lv: gun level that opens it */
const ATT = {
  upright: { slot: 'grip', lv: 2, name: 'Upright Grip', plus: '20% less kick', minus: 'aims 8% slower', f: g => { g.rec = g.rec.map(v => v * .8); g.ads *= 1.08; } },
  bigmag:  { slot: 'mag', lv: 3, name: 'Long Magazine', plus: '40% more rounds', minus: 'reloads 15% slower', f: g => { g.mag = Math.round(g.mag * 1.4); g.reload *= 1.15; } },
  long:    { slot: 'barrel', lv: 4, name: 'Long Barrel', plus: '25% more range', minus: 'moves 4% slower', f: g => { g.fall = [g.fall[0] * 1.25, g.fall[1] * 1.25, g.fall[2]]; g.move *= .96; } },
  light:   { slot: 'stock', lv: 5, name: 'Light Stock', plus: 'aims 18% faster', minus: '12% more kick', f: g => { g.ads *= .82; g.rec = g.rec.map(v => v * 1.12); } },
  fast:    { slot: 'mag', lv: 6, name: 'Quick Magazine', plus: 'reloads 28% faster', minus: '15% fewer rounds', f: g => { g.reload *= .72; g.mag = Math.max(2, Math.floor(g.mag * .85)); } },
  quiet:   { slot: 'barrel', lv: 7, name: 'Silencer', plus: 'enemies hear you less', minus: '15% less range', f: g => { g.quiet = 1; g.fall = [g.fall[0] * .85, g.fall[1] * .85, g.fall[2]]; } },
  laser:   { slot: 'grip', lv: 8, name: 'Laser', plus: '30% tighter hip fire', minus: 'aims 6% slower', f: g => { g.hip *= .7; if (g.cone) g.cone *= .85; g.ads *= 1.06; } },
  steady:  { slot: 'stock', lv: 9, name: 'Heavy Stock', plus: '18% less kick', minus: 'moves 3% slower', f: g => { g.rec = g.rec.map(v => v * .82); g.move *= .97; } },
};
const build = (id, L, gold) => { const g = Object.assign({}, GUNS[id]); for (const k of L || []) if (ATT[k]) ATT[k].f(g); g.att = (L || []).slice(); if (gold) { g.dmg *= 1.15; g.gold = 1; g.name = 'Golden ' + g.name; } return g; };
const CRATES = { armor: 'Armor plates', boost: 'Double damage, 10 seconds', skill: 'Operator skill charged', gold: 'Golden gun' };
const PERKS = {
  quick:  { name: 'Quick Hands', desc: 'Reload and swap 35% faster.' },
  light:  { name: 'Light Step', desc: 'Move 7% faster. Silent footsteps.' },
  plate:  { name: 'Plated', desc: '25 extra armor each life.' },
  steady: { name: 'Steady Aim', desc: '35% tighter hip fire, 20% less recoil.' },
  hard:   { name: 'Hardline', desc: 'Earn streak score 25% faster.' },
  resup:  { name: 'Resupply', desc: 'Grenades come back after 20 seconds.' },
};
const STREAKS = [ { id: 'sweep', name: 'Recon Sweep', cost: 400, desc: 'Enemies show on the map for 20 seconds.' }, { id: 'strike', name: 'Mortar Strike', cost: 700, desc: 'Shells fall where enemies are gathered.' }, { id: 'drone', name: 'Guard Drone', cost: 900, desc: 'A drone follows you and shoots for 25 seconds.' } ];
const DIFF = {
  recruit: { name: 'Recruit', desc: 'A fair fight', react: .62, err: 4.6, settle: 1.1, min: 1.5, burst: .45, dmg: .55, turn: 4.2, fov: 100, nade: .3 },
  veteran: { name: 'Veteran', desc: 'They punish mistakes', react: .36, err: 3, settle: 1.8, min: .85, burst: .7, dmg: .85, turn: 6.5, fov: 120, nade: .8 },
  zero:    { name: 'Zero', desc: 'Brutal', react: .19, err: 1.9, settle: 3, min: .42, burst: 1.2, dmg: 1, turn: 10, fov: 150, nade: 1.2 },
};
const NAMES = ['Koa', 'Juno', 'Brandt', 'Ilse', 'Moss', 'Tariq', 'Pike', 'Vesna', 'Orr', 'Dax', 'Rook', 'Senna', 'Holt', 'Mika', 'Quill', 'Bram'];
const MODES = {
  tdm:    { name: 'Team Deathmatch', desc: 'Five against five. First team to 50 kills.', limit: 50, time: 420, teams: 2 },
  hold:   { name: 'Hold the Line', desc: 'Capture three flags. First team to 150 points.', limit: 150, time: 480, teams: 2 },
  ffa:    { name: 'Free for All', desc: 'Everyone for themselves. First to 20 kills.', limit: 20, time: 420, teams: 0 },
  ladder: { name: 'Gun Ladder', desc: 'Two kills give you the next gun. Finish with the blade.', limit: 9, time: 480, teams: 0 },
  night:  { name: 'Nightfall', desc: 'Husks come in waves. Earn points, buy upgrades, hold out.', limit: 0, time: 0, teams: 2 },
  duel:   { name: 'Duel', desc: 'Two players, no bots. First to 10 kills.', limit: 10, time: 420, teams: 2 },
};

class World {
  constructor(map) { this.map = map; this.boxes = map.boxes; this.w = map.w; this.d = map.d; this.nav(); if (this.perkSpots) this.perkSpots(); }
  /* nearest box along a ray: {t, box, nx, ny, nz}; y=0 is the ground */
  cast(ox, oy, oz, dx, dy, dz, max) {
    let T = max, hit = null, ax = 0, sg = 0; if (dy < -1e-6) { const t = -oy / dy; if (t < T) { T = t; hit = 'ground'; } }
    const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9), B = this.boxes;
    for (let i = 0; i < B.length; i++) { const b = B[i]; let a = (b[0] - ox) * ix, c = (b[3] - ox) * ix, n = 0, t0, t1; if (a > c) { t0 = c; t1 = a; } else { t0 = a; t1 = c; } if (t1 < 0 || t0 > T) continue; a = (b[1] - oy) * iy; c = (b[4] - oy) * iy; if (a > c) { const q = a; a = c; c = q; } if (a > t0) { t0 = a; n = 1; } if (c < t1) t1 = c; if (t0 > t1) continue; a = (b[2] - oz) * iz; c = (b[5] - oz) * iz; if (a > c) { const q = a; a = c; c = q; } if (a > t0) { t0 = a; n = 2; } if (c < t1) t1 = c; if (t0 > t1 || t1 < 0 || t0 < 0 || t0 >= T) continue; T = t0; hit = b; ax = n; }
    if (!hit) return null; const r = { t: T, box: hit, nx: 0, ny: 0, nz: 0 }; if (hit === 'ground') r.ny = 1; else if (ax === 0) r.nx = -Math.sign(dx); else if (ax === 1) r.ny = -Math.sign(dy); else r.nz = -Math.sign(dz); return r;
  }
  clear(ax, ay, az, bx, by, bz) { const dx = bx - ax, dy = by - ay, dz = bz - az, l = hyp(dx, dy, dz) || 1; return !this.cast(ax, ay, az, dx / l, dy / l, dz / l, l - .02); }
  /* is a standing cylinder free here? */
  free(x, y, z, r, h) { if (Math.abs(x) > this.w / 2 - r || Math.abs(z) > this.d / 2 - r) return false; for (const b of this.boxes) { if (b[4] <= y + .01 || b[1] >= y + h) continue; const dx = x - clamp(x, b[0], b[3]), dz = z - clamp(z, b[2], b[5]); if (dx * dx + dz * dz < r * r) return false; } return true; }
  floor(x, z, y, r) { let f = 0; for (const b of this.boxes) { if (b[4] > y + .02 || b[4] <= f) continue; const dx = x - clamp(x, b[0], b[3]), dz = z - clamp(z, b[2], b[5]); if (dx * dx + dz * dz < r * r) f = b[4]; } return f; }
  ceil(x, z, y, r) { let c = 99; for (const b of this.boxes) { if (b[1] < y || b[1] >= c) continue; const dx = x - clamp(x, b[0], b[3]), dz = z - clamp(z, b[2], b[5]); if (dx * dx + dz * dz < r * r) c = b[1]; } return c; }
  /* walkable points on every level */
  nav() {
    const C = this.C = .7, W = this.nw = Math.floor(this.w / C), D = this.nd = Math.floor(this.d / C), cells = this.cells = Array.from({ length: W * D }, () => []), N = this.nodes = [];
    for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { const x = (i + .5) * C - this.w / 2, z = (j + .5) * C - this.d / 2, hs = new Set([0]); for (const b of this.boxes) if (b[4] < 5.5 && x > b[0] - .15 && x < b[3] + .15 && z > b[2] - .15 && z < b[5] + .15) hs.add(b[4]);
      for (const h of hs) { if (this.free(x, h + STEP, z, RAD + .02, 1.8 - STEP) && this.floor(x, z, h + STEP, .18) <= h + STEP) { const y = this.floor(x, z, h + .02, .16); if (Math.abs(y - h) < .03 && !cells[j * W + i].some(n => Math.abs(N[n].y - h) < .2)) { cells[j * W + i].push(N.length); N.push({ x, y: h, z, i, j, out: [], inn: [] }); } } } }
    N.forEach((n, k) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const i = n.i + a, j = n.j + b; if (i < 0 || j < 0 || i >= W || j >= D) continue; for (const q of cells[j * W + i]) { const m = N[q], dy = m.y - n.y; if (dy > 1 || dy < -3.6 || dy > STEP && !this.climb(n, m)) continue; const top = Math.max(n.y, m.y); if (a && b) { if (!this.free(n.x + a * C, top + STEP, n.z, .2, 1.2) || !this.free(n.x, top + STEP, n.z + b * C, .2, 1.2)) continue; } if (!this.free((n.x + m.x) / 2, top + STEP, (n.z + m.z) / 2, .3, 1.2)) continue; const c = (a && b ? 1.42 : 1) + (dy < -.6 ? 1.5 : 0); n.out.push([q, c]); m.inn.push([k, c]); } } });
    this.fcache = new Map(); this.flood();
  }
  /* stairs rise more than one step between two points: walk it in small pieces */
  climb(n, m) { let y = n.y; for (let i = 1; i <= 7; i++) { const f = this.floor(n.x + (m.x - n.x) * i / 7, n.z + (m.z - n.z) * i / 7, y + STEP, .12); if (f - y > STEP) return false; y = f; } return Math.abs(y - m.y) < .1; }
  flood() { const N = this.nodes, bk = this.blk; this.reach = null; const k0 = this.near(this.map.spawnsA[0][0], 0, this.map.spawnsA[0][1]), f = this.field(k0), up = new Uint8Array(N.length), Q = [k0]; up[k0] = 1; while (Q.length) for (const [q] of N[Q.pop()].out) if (!up[q] && !(bk && bk[q])) { up[q] = 1; Q.push(q); } /* both ways: you can walk there and back */ this.reach = N.map((_, i) => f[i] < 9999 && !!up[i]);
  }
  /* shut doors are solid, and nobody walks through them */
  lock(doors) {
    const L = doors.filter(d => !d.open); if (!L.length && !this.blk) return; this.boxes = L.length ? this.map.boxes.concat(L.map(d => d.box)) : this.map.boxes; this.blk = L.length ? Uint8Array.from(this.nodes, n => L.some(({ box: b }) => n.x > b[0] - .4 && n.x < b[3] + .4 && n.z > b[2] - .4 && n.z < b[5] + .4 && n.y < b[4]) ? 1 : 0) : null; this.fcache.clear(); this.flood();
  }
  near(x, y, z) { const ci = clamp((x + this.w / 2) / this.C | 0, 0, this.nw - 1), cj = clamp((z + this.d / 2) / this.C | 0, 0, this.nd - 1); let best = -1, bs = 1e9, alt = -1, as = 1e9; for (let r = 0; r < 9 && best < 0; r++) for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) { if (i < 0 || j < 0 || i >= this.nw || j >= this.nd) continue; for (const q of this.cells[j * this.nw + i]) { const n = this.nodes[q], dy = y - n.y, s = hyp(n.x - x, n.z - z) + Math.abs(dy) * (dy < -.5 ? 4 : 1.2); if (this.reach && !this.reach[q]) { if (s < as) { as = s; alt = q; } continue; } if (s < bs) { bs = s; best = q; } } } return best < 0 ? Math.max(0, alt) : best; }
  field(g) { let f = this.fcache.get(g); if (f) return f; if (this.fcache.size > 260) this.fcache.clear(); f = new Float32Array(this.nodes.length).fill(1e4); f[g] = 0; const B = [[g]]; for (let d = 0; d < B.length; d++) { const L = B[d]; if (!L) continue; for (const k of L) { if ((f[k] * 4 | 0) < d) continue; for (const [q, c] of this.nodes[k].inn) { if (this.blk && this.blk[q]) continue; const v = f[k] + c; if (v < f[q] - .01) { f[q] = v; const s = v * 4 | 0; (B[s] || (B[s] = [])).push(q); } } } } this.fcache.set(g, f); return f; }
  /* direction to walk from a body toward node g */
  steer(a, g) {
    const f = this.field(g); let k = this.near(a.x, a.y, a.z), n = this.nodes[k], t = n; if (f[k] > 9000) return [0, 0, 9999]; for (let s = 0; s < 7; s++) { let b = -1, bv = f[k]; for (const [q] of this.nodes[k].out) if (f[q] < bv) { bv = f[q]; b = q; } if (b < 0) break; k = b; const m = this.nodes[k]; if (s < 1 || this.line(a, m)) t = m; else break; }
    const dx = t.x - a.x, dz = t.z - a.z, l = hyp(dx, dz) || 1; return [dx / l, dz / l, f[this.near(a.x, a.y, a.z)] * this.C, t];
  }
  line(a, m) { const dx = m.x - a.x, dz = m.z - a.z, L = hyp(dx, dz), n = Math.ceil(L / .35); let y = a.y; for (let i = 1; i <= n; i++) { const x = a.x + dx * i / n, z = a.z + dz * i / n, f = this.floor(x, z, y + STEP, .2); if (Math.abs(f - y) > STEP || !this.free(x, Math.max(f, y) + STEP, z, RAD, 1.2)) return false; y = f; } return Math.abs(y - m.y) < .6; }
}

let UID = 1;
/* Off, Light, Medium, Strong. cone, snap, mag in radians */
const AIM = [null, { slow: .35, follow: .35, pull: 1.4, cone: .05, snap: .1, mag: .006 }, { slow: .5, follow: .62, pull: 2.8, cone: .075, snap: .16, mag: .014 }, { slow: .6, follow: .85, pull: 5, cone: .11, snap: .24, mag: .026 }];
class Game {
  /* o: {map, mode, diff, players:[{guns,perk,...}], pair:'team'|'rivals'} */
  constructor(o) {
    this.world = o.world || new World(o.map); this.map = this.world.map; this.mode = o.mode; this.M = MODES[o.mode]; this.diffId = o.diff || 'recruit'; this.D = DIFF[this.diffId]; this.t = 0; this.clock = this.M.time; this.actors = []; this.nades = []; this.ev = []; this.score = [0, 0]; this.over = false; this.shells = []; this.drops = []; this.sweep = [0, 0]; this.sweepBy = {}; this.wait = o.mode === 'night' ? 1 : 3; this.zones = []; this.names = NAMES.slice().sort(() => Math.random() - .5); this.botN = Math.random() * BOTGUN.length | 0;
    const night = o.mode === 'night', ffa = !this.M.teams; this.night = night; this.ffa = ffa; const rivals = o.mode === 'duel' || (o.pair === 'rivals' && (o.mode === 'tdm' || o.mode === 'hold')); /* in Nightfall and operations two players are always on one side */
    this.players = o.players.map((p, i) => this.add(Object.assign({ human: true, slot: i, name: o.players.length > 1 ? ['Blue', 'Red'][i] : 'You', team: ffa ? i : rivals ? i : 0 }, p)));
    const n = o.bots === undefined ? (o.mode === 'duel' || o.mode === 'raid' || night ? 0 : ffa ? 7 - this.players.length + (o.mode === 'ladder' ? 0 : 1) : 10 - this.players.length) : o.bots;
    for (let i = 0; i < n; i++) { let team; if (ffa) team = this.players.length + i; else { const c = [0, 1].map(t => this.actors.filter(a => a.team === t).length); team = c[0] <= c[1] ? 0 : 1; } this.add({ team, name: this.names[i % 16], guns: [BOTGUN[(i + this.botN) % BOTGUN.length], SECOND[i % 2]], perk: null, ai: { D: this.D } }); }
    if (o.mode === 'hold') this.flags = this.map.flags.map((f, i) => ({ x: f[0], z: f[1], y: this.world.nodes[this.world.near(f[0], 0, f[1])].y, own: -1, cap: 0, id: 'ABC'[i] }));
    if (o.mode === 'ladder') for (const a of this.actors) this.rung(a, 0);
    if (this.map.doors) this.world.lock(night ? this.map.doors : []); if (night) this.nightInit(); if (o.mode === 'raid') this.raidInit();
    this.loot = []; this.crateT = 25; this.deck = []; this.ndeck = []; for (const a of this.actors) { a.base = a.mods; a.base0 = a.guns.slice(); this.place(a, true); }
  }
  emit(t, o) { if (this.ev.length < 500) this.ev.push(Object.assign({ t }, o)); }
  add(o) { const a = Object.assign({ id: UID++, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, rp: 0, ry: 0, h: 1.8, crouch: false, slideT: 0, slideCd: 0, sprint: false, ground: true, hp: 100, armor: 0, alive: true, human: false, ai: null, team: 0, guns: ['warden', 'sable'], gi: 0, optic: 'dot', perk: 'quick', ads: 0, cd: 0, relT: 0, relM: 1, swapT: 0, meleeT: 0, burst: 0, bloom: 0, hurtT: 9, fireT: 9, safe: 0, stun: 0, frag: 1, tac: 1, nk: 0, armed: false, prone: false, blind: 0, spin: 0, sc: 0, got: 0, op: 0, skill: 'breaker', nadeT: 0, kills: 0, deaths: 0, assists: 0, pts: 0, streak: 0, have: [], hits: {}, step: 0, rungN: 0, mantle: null, i: { mx: 0, mz: 0 }, kind: 'op', trig: false, spd: 0, dist: 0, cook: 0, multi: 0, multiT: 0 }, o); this.fill(a); this.actors.push(a); return a; }
  fill(a) { a.ammo = a.guns.map(g => this.spec(a, g).mag); a.res = a.guns.map(g => this.spec(a, g).mag * 4); a.relT = 0; a.burst = 0; }
  /* score earned in this life pays for streaks; score and time both charge the operator skill */
  earn(a, n) { a.pts += n; if (this.mode === 'ladder' || !a.alive) return; a.op = Math.min(1, a.op + n / 900); if (this.night) return; a.sc += n * (a.perk === 'hard' ? 1.25 : 1); while (a.got < STREAKS.length && a.sc >= STREAKS[a.got].cost) { const s = STREAKS[a.got++]; if (!a.have.includes(s.id)) { a.have.push(s.id); this.emit('earn', { a, id: s.id }); if (a.ai) a.ai.useT = rnd(.5, 3); } } if (a.got >= STREAKS.length && a.sc >= 1000) { a.sc -= 1000; a.got = 0; } }
  dropOp(a) { if (a.guns.length > 2) { a.guns.length = 2; a.ammo.length = 2; a.res.length = 2; if (a.gi > 1) a.gi = Math.min(1, a.last || 0); } a.opOn = false; }
  skill(a) { if (a.opOn) return this.pick(a, 2); if (a.op < 1 || a.guns.length < 2 || a.guns.length > 2) return; a.op = 0; a.opOn = true; a.last = a.gi; a.guns = a.guns.concat(a.skill); a.ammo[2] = GUNS[a.skill].mag; a.res[2] = 0; this.pick(a, 2); this.emit('skill', { a, id: a.skill }); }
  pick(a, n) { if (n === a.gi || n >= a.guns.length || a.swapT > .15) return; if (a.gi < 2) a.last = a.gi; a.gi = n; a.relT = 0; a.burst = 0; a.armed = false; a.swapT = (a.perk === 'quick' || a.np && a.np.hands) ? .32 : .5; a.bloom = 0; a.spin = 0; this.emit('swap', { a }); }
  spec(a, id) { return a.mods && a.mods[id] || GUNS[id]; }
  gun(a) { return this.spec(a, a.guns[a.gi]); }
  foe(a, b) { return a.team !== b.team; }
  eye(a) { return a.y + a.h - .17; }
  place(a, first) {
    const W = this.world, foes = this.actors.filter(b => b.alive && b !== a && this.foe(a, b) && b.age > 0), mates = this.actors.filter(b => b.alive && b !== a && !this.foe(a, b) && b.age > 1); let best = null, bs = -1e9;
    const S = first && this.M.teams && !this.night ? (a.team ? this.map.spawnsB : this.map.spawnsA) : null;
    for (let k = 0; k < 40; k++) { let x, y, z; if (S) { const s = S[Math.random() * S.length | 0]; x = s[0] + rnd(-1.4, 1.4); z = s[1] + rnd(-1.4, 1.4); y = 0; if (!W.free(x, .02, z, RAD, 1.8)) continue; } else { const q = Math.random() * W.nodes.length | 0, n = W.nodes[q]; if (!W.reach[q] || n.y > 1.5) continue; x = n.x; y = n.y; z = n.z; if (!W.free(x, y + .02, z, RAD, 1.8)) continue; }
      let s = Math.random() * 3; for (const f of foes) { const d = hyp(f.x - x, f.z - z); s -= d < 14 ? (14 - d) * 3 : 0; if (d < 45 && W.clear(x, y + 1.5, z, f.x, f.y + 1.5, f.z)) s -= 22; } if (mates.length && !S) { let m = 1e9; for (const b of mates) m = Math.min(m, hyp(b.x - x, b.z - z)); s -= Math.max(0, m - 8) * .5; } for (const b of this.actors) if (b.alive && b !== a && hyp(b.x - x, b.z - z) < 1.1) s -= 50; if (s > bs) { bs = s; best = [x, y, z]; } }
    const p = best || [this.map.spawnsA[0][0], 0, this.map.spawnsA[0][1]]; Object.assign(a, { x: p[0], y: p[1], z: p[2], vx: 0, vy: 0, vz: 0, h: 1.8, hp: a.maxHp || 100, alive: true, safe: first ? 0 : 1.2, rp: 0, ry: 0, pitch: 0, ads: 0, hurtT: 9, stun: 0, frag: 1, tac: 1, armed: false, cook: 0, prone: false, blind: 0, streak: 0, slideT: 0, meleeT: 0, mantle: null, hits: {}, age: 0, crouch: false, armor: a.perk === 'plate' ? 25 : a.nightArmor || 0, burst: 0, multi: 0 });
    let far = [0, 0], fd = -1; for (let k = 0; k < 16; k++) { const g = k * TAU / 16, d = Math.min(...[-.2, 0, .2].map(q => { const h = W.cast(a.x, a.y + 1.3, a.z, -Math.sin(g + q), 0, -Math.cos(g + q), 24); return h ? h.t : 24; })); const toMid = -(a.x * -Math.sin(g) + a.z * -Math.cos(g)) * .25; if (d + toMid > fd) { fd = d + toMid; far = g; } } a.yaw = far; if (!this.night) { a.gi = 0; a.boost = 0; a.pick0 = null; if (this.mode !== 'ladder' && a.base0) { a.guns = a.base0.slice(); a.mods = a.base; } this.fill(a); } if (a.ai) Object.assign(a.ai, { tgt: null, see: 0, goal: -1 }); this.emit('spawn', { a });
  }
  /* ---------- damage ---------- */
  hurt(a, dmg, by, o) {
    o = o || {}; if (!a.alive || a.safe > 0 || this.over) return; if (by && by !== a && !this.foe(by, a)) return; if (by && by.ai && by.kind === 'op') dmg *= a.human || a.kind === 'husk' ? by.ai.D.dmg : .5; if (by && by.human && a.kind === 'husk') { if (by.forge) dmg *= 1 + by.forge * .7; if (this.insta > 0 && !a.brute) dmg = 1e4; }
    if (a.armor > 0) { const s = Math.min(a.armor, dmg * .6); a.armor -= s; dmg -= s; } a.hp -= dmg; a.hurtT = 0; if (by && by !== a) { a.hits[by.id] = (a.hits[by.id] || 0) + dmg; a.by = by; if (a.ai && a.kind === 'op' && !a.ai.tgt) { a.ai.heard = { x: by.x, y: by.y, z: by.z, t: 2 }; } } this.emit('hurt', { a, by, dmg, head: o.head, x: o.x, y: o.y, z: o.z, kill: a.hp <= 0, k: o.k });
    if (by && by.human && a.kind === 'husk') { this.cash(by, 10); } if (a.hp <= 0) this.kill(a, by, o);
  }
  cash(p, n) { if (this.dbl > 0) n *= 2; p.cash += n; p.pts += n; }
  kill(a, by, o) {
    a.alive = false; a.deaths++; a.hp = 0; a.deadT = 0; a.deadDir = by ? Math.atan2(a.x - by.x, a.z - by.z) : 0; a.wasStreak = a.streak; a.streak = 0; a.sc = 0; a.got = 0; a.armed = false; this.dropOp(a); a.dropId = a.guns[a.gi]; a.dropSpec = a.mods && a.mods[a.dropId]; a.resp = this.night ? 9e9 : 3.2;
    if (by && by !== a) { by.kills++; by.streak++; if (by.multiT > 0) by.multi++; else by.multi = 1; by.multiT = 4; if (!this.night) this.earn(by, 100 + (o.head ? 20 : 0) + (o.way ? 25 : 0)); else by.op = Math.min(1, by.op + .022); for (const id in a.hits) if (+id !== by.id && a.hits[id] > 30) { const m = this.actors.find(q => q.id === +id); if (m) { m.assists++; this.earn(m, 40); } } }
    if (a.kind === 'op' && this.loot && !this.night && this.mode !== 'ladder') { const id = a.dropId; if (id && !GUNS[id].op && !GUNS[id].melee) { this.loot.push({ k: 'gun', id, spec: a.dropSpec, x: a.x, y: a.y, z: a.z, t: 22, n: GUNS[id].mag }); if (this.loot.length > 12) this.loot.splice(this.loot.findIndex(q => q.k === 'gun'), 1); } }
    this.emit('kill', { a, by, head: o.head, way: o.way, k: o.k, gun: o.gun || (by && this.gun(by).id), multi: by ? by.multi : 0, end: a.wasStreak >= 5 });
    if (a.kind === 'husk') { if (by && by.human) this.cash(by, o.head ? 100 : o.k === 'melee' ? 130 : 60); if (Math.random() < .035 && this.drops.length < 2) this.drops.push({ x: a.x, y: a.y, z: a.z, id: this.deal('ndeck', ['max', 'double', 'insta', 'nuke']), t: 25 }); }
    if (this.night && a.human && this.players.every(p => !p.alive)) this.finish(null);
    if (this.over) return; if (by && by !== a) { if (this.mode === 'tdm' || this.mode === 'duel') { this.score[by.team]++; if (this.score[by.team] >= this.M.limit) this.finish(by.team); } if (this.mode === 'ffa' && by.kills >= this.M.limit) this.finish(by.team);
      if (this.mode === 'ladder') { if (o.k === 'melee' && a.rungN > 0) { this.rung(a, a.rungN - 1); this.emit('demote', { a, by }); } if (by.rungN === LADDER.length - 1) { if (o.k === 'melee') this.finish(by.team); } else if (++by.step >= 2) { this.rung(by, by.rungN + 1); this.emit('rung', { a: by }); } } }
  }
  rung(a, n) { a.rungN = n; a.step = 0; a.guns = [LADDER[n]]; a.gi = 0; a.swapT = .5; this.fill(a); }
  finish(team) { if (this.over) return; this.over = true; this.winner = team; this.emit('over', { team }); }
  blast(x, y, z, r, dmg, by, k) { this.emit('blast', { x, y, z, r }); for (const a of this.actors) { if (!a.alive) continue; const d = hyp(a.x - x, a.y + .9 - y, a.z - z); if (d > r) continue; if (!this.world.clear(x, y + .15, z, a.x, a.y + 1.1, a.z) && !this.world.clear(x, y + .15, z, a.x, a.y + .3, a.z)) continue; this.hurt(a, dmg * (1 - .75 * d / r) * (a === by ? .5 : 1), by, { k: 'blast', gun: k }); } }
  /* ---------- shooting ---------- */
  /* where a body sits next to the middle of the screen: yaw and pitch still to turn, zero on either axis when already on the body */
  aimAt(a, b) { const dx = b.x - a.x, dz = b.z - a.z, d = Math.max(.5, hyp(dx, dz)), e = this.eye(a), yw = wrap(Math.atan2(-dx, -dz) - a.yaw - a.ry), P = a.pitch + a.rp, hi = Math.atan2(b.y + b.h - .14 - e, d), lo = Math.atan2(b.y + b.h * .5 - e, d), pt = P > hi ? hi - P : P < lo ? lo - P : 0; return { d, yw, pt, w: .24 / d, by: Math.atan2(-dx, -dz), bp: Math.atan2(b.y + b.h * .75 - e, d) }; }
  /* a near miss bends a little toward the enemy you are aiming at */
  bend(a) { a.my = a.mp = 0; const b = a.magT; if (!a.mag || !b || !b.alive || b.safe > 0) return; const q = this.aimAt(a, b), ex = Math.abs(q.yw) - q.w * .8, y = ex > 0 ? Math.sign(q.yw) * ex : 0; if (hyp(y, q.pt) < a.mag && this.world.clear(a.x, this.eye(a), a.z, b.x, b.y + b.h * .72, b.z)) { a.my = y; a.mp = q.pt; } }
  /* Aim help, the way console shooters do it. Over or near an enemy: 1 turning slows down, 2 the view follows part of the enemy's movement,
     3 a light pull while you move, look or shoot, 4 a quick pull when you start aiming. It lets go when you turn away on purpose. m is this player's memory. */
  aimHelp(a, m, o, dt) {
    const L = AIM[o.lvl]; let lx = o.lx, ly = o.ly; if (!L) { a.mag = 0; a.magT = null; m.tgt = null; return [lx, ly]; }
    m.aT = (m.aT || 0) - dt; const cone = q => .42 / q.d + (o.snap ? L.snap : L.cone) / Math.sqrt(o.zoom);
    if (m.aT <= 0) { m.aT = .06; const was = m.tgt; m.tgt = null; let bs = 1; for (const b of this.actors) { if (!b.alive || !this.foe(a, b) || b.safe > 0) continue; const q = this.aimAt(a, b); if (q.d > 60) continue; const s = hyp(q.yw, q.pt) / cone(q) * (b === was ? .75 : 1); if (s < bs && this.world.clear(a.x, this.eye(a), a.z, b.x, b.y + b.h * .72, b.z)) { bs = s; m.tgt = b; } } if (m.tgt !== was) m.by = null; }
    const b = m.tgt; a.mag = L.mag / Math.sqrt(o.zoom); a.magT = b; if (!b || !b.alive) { m.by = null; return [lx, ly]; }
    const q = this.aimAt(a, b), s = clamp(hyp(Math.max(0, Math.abs(q.yw) - q.w), q.pt) / cone(q), 0, 1), near = clamp((1 - s) * 1.8, 0, 1), away = q.yw * lx < 0 && Math.abs(q.yw) > q.w && Math.abs(lx) / dt > 1.1 ? .25 : 1;
    lx *= 1 - L.slow * near * away; ly *= 1 - L.slow * .85 * near * away;
    if (o.on || o.snap) { if (m.by !== null && m.by !== undefined && !this.over) { lx += clamp(wrap(q.by - m.by), -3 * dt, 3 * dt) * L.follow * near * away; ly += clamp(q.bp - m.bp, -2 * dt, 2 * dt) * L.follow * near * away; }
      const k = (o.snap ? 15 : o.fire ? L.pull * 1.5 : L.pull) * away, w = q.w * .45; if (Math.abs(q.yw) > w) lx += (q.yw - Math.sign(q.yw) * w) * Math.min(1, k * near * dt); if (q.pt) ly += q.pt * Math.min(1, k * near * dt * .8); }
    m.by = q.by; m.bp = q.bp; return [lx, ly];
  }
  aimDir(a, sp) { const y = a.yaw + a.ry + (a.my || 0), p = clamp(a.pitch + a.rp + (a.mp || 0), -1.5, 1.5); let dx = -Math.sin(y) * Math.cos(p), dy = Math.sin(p), dz = -Math.cos(y) * Math.cos(p); if (sp) { const g = Math.random() * TAU, m = Math.tan(sp * R) * Math.sqrt(Math.random()), rx = Math.cos(y), rz = -Math.sin(y), ux = Math.sin(y) * Math.sin(p), uy = Math.cos(p), uz = Math.cos(y) * Math.sin(p), c = Math.cos(g) * m, s = Math.sin(g) * m; dx += rx * c + ux * s; dy += uy * s; dz += rz * c + uz * s; const l = hyp(dx, dy, dz); dx /= l; dy /= l; dz /= l; } return [dx, dy, dz]; }
  /* first body or wall on a line */
  trace(a, ox, oy, oz, dx, dy, dz, max) {
    const w = this.world.cast(ox, oy, oz, dx, dy, dz, max); let T = w ? w.t : max, who = null, head = false, leg = false, up = false;
    for (const b of this.actors) { if (!b.alive || b === a || !this.foe(a, b)) continue; const px = b.x - ox, pz = b.z - oz, al = px * dx + pz * dz, hl = dx * dx + dz * dz; if (hl < 1e-6) continue; const s = (b.brute ? 1.45 : 1); const hx = b.x - ox - Math.sin(b.yaw) * (b.kind === 'husk' ? .16 : .08), hy = b.y + b.h - .16 * s - oy, hz = b.z - oz - Math.cos(b.yaw) * (b.kind === 'husk' ? .16 : .08), t = hx * dx + hy * dy + hz * dz, q = hx * hx + hy * hy + hz * hz - t * t, hr = .165 * s; if (t > 0 && q < hr * hr) { const u = t - Math.sqrt(hr * hr - q); if (u < T) { T = u; who = b; head = true; leg = false; continue; } }
      const c = px * px + pz * pz - (al * al) / hl, r = .29 * s; if (c < r * r) { const u = (al - Math.sqrt(Math.max(0, (r * r - c) * hl))) / hl, y = oy + dy * u; if (u > 0 && u < T && y > b.y && y < b.y + b.h - .26 * s) { T = u; who = b; head = false; leg = y < b.y + .75 * s && b.h > 1.5; up = y > b.y + b.h * .56; } } }
    return { t: T, who, head, leg, up, wall: who ? null : w };
  }
  shot(a) {
    const g = this.gun(a), st = a.perk === 'steady'; const moving = Math.min(1, hyp(a.vx, a.vz) / 5), hip = g.hip * (1 - .75 * (g.spin ? a.spin : 0)) * (st ? .65 : 1) * (1 + moving * .5 + (a.ground ? 0 : 1)) * (a.prone ? .55 : a.crouch ? .75 : 1) + a.bloom, sp = g.scope && a.ads < SCOPED ? g.hip : hip * (1 - a.ads) + (g.scope ? 0 : .06 + a.bloom * .12) * a.ads, y = this.eye(a), n = g.pellets || 1, res = [];
    this.bend(a);
    if (g.lob) { const [dx, dy, dz] = this.aimDir(a, sp); this.nades.push({ x: a.x + dx * .5, y: y - .08 + dy * .5, z: a.z + dz * .5, vx: dx * g.lob, vy: dy * g.lob + 1.4, vz: dz * g.lob, t: 3, by: a, hit: 1 }); }
    else for (let k = 0; k < n; k++) { const [dx, dy, dz] = this.aimDir(a, sp + (g.cone || 0) * (1 - .25 * a.ads)), h = this.trace(a, a.x, y, a.z, dx, dy, dz, 150), x = a.x + dx * h.t, Y = y + dy * h.t, z = a.z + dz * h.t; res.push({ x, y: Y, z, who: h.who, n: h.wall }); if (h.who) { const f = g.fall, q = clamp((h.t - f[0]) / (f[1] - f[0]), 0, 1); this.hurt(h.who, g.dmg * (a.boost > 0 ? 2 : 1) * (1 - (1 - f[2]) * q) * (h.head ? (a.kind === 'op' && h.who.kind === 'husk' ? 2.2 : 1.45) : h.leg ? .88 : g.up && h.up ? g.up : 1), a, { head: h.head, x, y: Y, z, gun: g.id, way: g.scope && !a.ai ? a.ads < SCOPED ? 'no' : a.scT < .38 ? 'quick' : '' : '' }); } } a.my = a.mp = 0;
    a.fireT = 0; a.bloom = Math.min(g.hip * .8, a.bloom + g.hip * .14); const rm = (st ? .8 : 1) * (a.prone ? .6 : a.crouch ? .85 : 1) * (a.ai ? .3 : 1); a.rp += g.rec[0] * R * rm * rnd(.85, 1.15); a.ry += g.rec[1] * R * rm * rnd(-1, 1); a.ammo[a.gi]--; a.shots = (a.shots || 0) + 1; this.emit('shot', { a, g, res }); if (a.ammo[a.gi] <= 0) a.burst = 0;
    for (const b of this.actors) if (b.ai && b.kind === 'op' && b.alive && this.foe(a, b) && !b.ai.tgt && hyp(b.x - a.x, b.z - a.z) < (g.quiet ? 7 : 20)) b.ai.heard = { x: a.x, y: a.y, z: a.z, t: 1.5 };
  }
  melee(a) { a.meleeT = .62; a.relT = 0; a.burst = 0; let best = null, bd = 2.7; for (const b of this.actors) { if (!b.alive || !this.foe(a, b)) continue; const d = hyp(b.x - a.x, b.z - a.z); if (d > bd || Math.abs(b.y - a.y) > 1.4) continue; if (Math.abs(wrap(Math.atan2(-(b.x - a.x), -(b.z - a.z)) - a.yaw)) > .75) continue; if (!this.world.clear(a.x, a.y + 1.2, a.z, b.x, b.y + 1.1, b.z)) continue; bd = d; best = b; } a.strike = best; if (best && bd > 1.1) { const d = bd || 1; a.vx += (best.x - a.x) / d * 7; a.vz += (best.z - a.z) / d * 7; } this.emit('melee', { a }); }
  reload(a) { const g = this.gun(a); if (g.melee || g.op || a.armed || a.relT > 0 || a.swapT > 0 || a.ammo[a.gi] >= g.mag || (a.human && this.mode !== 'ladder' && a.res[a.gi] <= 0)) return; a.relM = a.relT = g.reload * ((a.perk === 'quick' || a.np && a.np.hands) ? .65 : 1); a.burst = 0; this.emit('reload', { a }); }
  swap(a) { if (a.guns.length < 2) return; this.pick(a, a.gi > 1 ? a.last || 0 : 1 - a.gi); }
  /* nk 0: frag, 1: flash. A held frag keeps burning, so it can be cooked or put away */
  arm(a, k) { if (a.nadeT > 0 || a.meleeT > 0 || (k ? a.tac : a.frag) <= 0) return; a.nk = k; a.armed = true; a.cook = 0; a.relT = 0; this.emit('pin', { a }); }
  throwNade(a, v) { const fl = a.human && a.nk === 1; if ((fl ? a.tac : a.frag) <= 0 || a.nadeT > 0) { a.armed = false; return; } if (fl) a.tac--; else { a.frag--; a.refrag = 20; } a.armed = false; a.nadeT = .7; a.relT = 0; const p = a.pitch + .16, y = a.yaw; v = v === undefined ? 17 : v; this.nades.push({ x: a.x - Math.sin(y) * .4, y: this.eye(a) - .05, z: a.z - Math.cos(y) * .4, vx: -Math.sin(y) * Math.cos(p) * v + a.vx * .4, vy: Math.sin(p) * v + 1.2, vz: -Math.cos(y) * Math.cos(p) * v + a.vz * .4, t: fl ? 1.35 : (a.human ? 3.2 : 2.2) - a.cook, by: a, fl }); a.cook = 0; this.emit('throw', { a }); }
  flash(x, y, z, by) { this.emit('flash', { x, y, z }); for (const a of this.actors) { if (!a.alive || (a !== by && !this.foe(a, by))) continue; const d = hyp(a.x - x, a.y + 1.4 - y, a.z - z); if (d > 13 || !this.world.clear(x, y + .1, z, a.x, this.eye(a), a.z)) continue; const away = Math.abs(wrap(Math.atan2(-(x - a.x), -(z - a.z)) - a.yaw)) > 1.7 ? .35 : 1, q = (1 - d / 16) * away; a.blind = Math.max(a.blind, 3.4 * q); a.stun = Math.max(a.stun, 2.4 * q); if (a.ai) { a.ai.see = 0; } if (a !== by && by.human) this.emit('flashed', { a: by, b: a }); } }
  streak(a, id) {
    const k = id ? a.have.lastIndexOf(id) : a.have.length - 1; if (k < 0) return; id = a.have.splice(k, 1)[0]; this.emit('streak', { a, id });
    if (id === 'sweep') { a.sweepT = 20; if (this.M.teams) for (const b of this.actors) if (!this.foe(a, b)) b.sweepT = 20; }
    if (id === 'strike') { let best = null, bs = -1; for (const b of this.actors) { if (!b.alive || !this.foe(a, b)) continue; let s = Math.random(); for (const c of this.actors) if (c.alive && this.foe(a, c) && hyp(c.x - b.x, c.z - b.z) < 7) s += 1; if (this.world.ceil(b.x, b.z, b.y + 1.9, .2) < 99) s -= 1; if (s > bs) { bs = s; best = b; } } const x = best ? best.x : 0, z = best ? best.z : 0; for (let i = 0; i < 8; i++) this.shells.push({ x: x + rnd(-5, 5), z: z + rnd(-5, 5), t: 1.6 + i * .32, by: a }); }
    if (id === 'drone') { a.droneT = 25; a.droneCd = 1; }
  }
  /* ---------- body movement ---------- */
  move(a, dt) {
    const W = this.world, i = a.i, g = this.gun(a);
    if (a.mantle) { const m = a.mantle; m.t += dt / (m.dur || .34); const k = Math.min(1, m.t); a.y = m.y0 + (m.y1 - m.y0) * Math.min(1, k * 1.5); const q = Math.max(0, (k - .35) / .65); a.x = m.x0 + (m.x1 - m.x0) * q; a.z = m.z0 + (m.z1 - m.z0) * q; if (k >= 1) { a.mantle = null; a.vx = m.dx * 2; a.vz = m.dz * 2; a.vy = 0; a.ground = true; } return; }
    let mx = i.mx || 0, mz = i.mz || 0; const l = hyp(mx, mz); if (l > 1) { mx /= l; mz /= l; } const fwd = mz > .55 && Math.abs(mx) < .75;
    a.sprint = !!i.sprint && fwd && a.ads < .3 && !a.crouch && !a.prone && !a.armed && a.slideT <= 0 && !(i.fire && !g.melee) && a.meleeT <= 0 && a.stun <= 0 && a.fireT > .15;
    a.slideCd -= dt;
    if (i.prone) { i.prone = false; if (a.ground && a.slideT <= 0) { a.prone = !a.prone; a.crouch = false; this.emit('prone', { a }); } }
    if (i.crouch) { i.crouch = false; if (a.prone) a.prone = false; else if (a.slideT <= 0 && a.ground && a.slideCd <= 0 && hyp(a.vx, a.vz) > 5.4 && fwd) { a.slideT = .7; const v = hyp(a.vx, a.vz); a.sx = a.vx / v; a.sz = a.vz / v; a.crouch = true; a.slideCd = 1; this.emit('slide', { a }); } else if (a.slideT <= 0) { a.crouch = !a.crouch; } }
    const wantH = a.prone ? .62 : a.slideT > 0 ? 1.05 : a.crouch ? 1.22 : 1.8; if (wantH > a.h) { if (W.free(a.x, a.y + STEP, a.z, RAD - .05, wantH - STEP)) a.h = Math.min(wantH, a.h + dt * 5); else if (!a.crouch) a.crouch = true; } else a.h = Math.max(wantH, a.h - dt * 6);
    if (i.jump) { i.jump = false; if (a.prone) a.prone = false; else if (a.crouch && a.slideT <= 0 && a.ground) a.crouch = false; else if (a.ground || a.coyote > 0) { if (!this.tryMantle(a, mx, mz)) { a.vy = 5.3; a.ground = false; a.coyote = 0; if (a.slideT > 0) { a.slideT = 0; a.crouch = false; } this.emit('jump', { a }); } else return; } }
    if (!a.ground && a.vy < 3 && fwd && this.tryMantle(a, mx, mz)) return;
    const s = Math.sin(a.yaw), c = Math.cos(a.yaw), base = (a.speed || 4.7) * g.move * (a.perk === 'light' ? 1.07 : 1) * (a.stun > 0 ? .5 : 1), sp = base * (a.sprint ? 1.48 : 1) * (a.prone ? .24 : a.crouch ? .52 : 1) * (1 - .42 * a.ads) * (mz < -.2 ? .85 : 1); let tx = (mx * c - mz * s) * sp, tz = (-mx * s - mz * c) * sp, k = a.ground ? 13 : 2.2;
    if (a.slideT > 0) { a.slideT -= dt; const v = 9 * Math.max(.35, a.slideT / .7) * g.move; tx = a.sx * v; tz = a.sz * v; k = 20; } const e = 1 - Math.exp(-k * dt); a.vx += (tx - a.vx) * e; a.vz += (tz - a.vz) * e;
    const ox = a.x, oz = a.z; a.x += a.vx * dt; a.z += a.vz * dt; a.x = clamp(a.x, -W.w / 2 + RAD, W.w / 2 - RAD); a.z = clamp(a.z, -W.d / 2 + RAD, W.d / 2 - RAD);
    const lift = a.ground ? STEP : .12; for (let q = 0; q < 3; q++) for (const b of W.boxes) { if (b[4] <= a.y + lift || b[1] >= a.y + a.h) continue; const cx = clamp(a.x, b[0], b[3]), cz = clamp(a.z, b[2], b[5]); let dx = a.x - cx, dz = a.z - cz; const d2 = dx * dx + dz * dz; if (d2 >= RAD * RAD) continue; if (d2 > 1e-8) { const d = Math.sqrt(d2); a.x = cx + dx / d * RAD; a.z = cz + dz / d * RAD; } else { const L = [a.x - b[0], b[3] - a.x, a.z - b[2], b[5] - a.z], m = Math.min(...L); if (m === L[0]) a.x = b[0] - RAD; else if (m === L[1]) a.x = b[3] + RAD; else if (m === L[2]) a.z = b[2] - RAD; else a.z = b[5] + RAD; } }
    const moved = hyp(a.x - ox, a.z - oz); a.spd = moved / dt; if (dt > 0 && a.ground) { const vx = (a.x - ox) / dt, vz = (a.z - oz) / dt; if (hyp(vx, vz) < hyp(a.vx, a.vz) - .5) { a.vx = vx; a.vz = vz; if (a.slideT > 0 && hyp(vx, vz) < 2) a.slideT = 0; } }
    a.vy -= G * dt; let ny = a.y + a.vy * dt; const f = W.floor(a.x, a.z, a.y + (a.ground ? STEP : .12), RAD * .72); if (a.vy <= 0 && ny <= f + (a.ground ? .32 : 0)) { if (!a.ground && a.vy < -4) this.emit('land', { a, v: -a.vy }); if (!a.ground && a.vy < -13) this.hurt(a, (-a.vy - 13) * 9, null, { k: 'fall' }); ny = f; a.vy = 0; a.ground = true; a.coyote = .1; } else { if (a.ground) a.vy = Math.max(a.vy, -.2); a.ground = false; a.coyote -= dt; } if (a.vy > 0) { const c = W.ceil(a.x, a.z, a.y + a.h - .05, RAD * .8); if (ny + a.h > c) { ny = c - a.h; a.vy = 0; } } a.y = ny;
    if (a.ground && a.slideT <= 0) { a.dist += moved; const st = a.sprint ? 1.9 : 1.5; if (a.dist > st) { a.dist = 0; if (!a.crouch) this.emit('step', { a, run: a.sprint }); } }
  }
  tryMantle(a, mx, mz) { if (mz < .3) return false; const dx = -Math.sin(a.yaw), dz = -Math.cos(a.yaw), W = this.world, x = a.x + dx * .75, z = a.z + dz * .75; let top = -1; for (const b of W.boxes) { if (x < b[0] - .05 || x > b[3] + .05 || z < b[2] - .05 || z > b[5] + .05) continue; const h = b[4] - a.y; if (h > STEP && h < 1.75 - (a.ground ? .1 : 0) && b[4] > top) top = b[4]; } if (top < 0) return false; const x1 = a.x + dx * .85, z1 = a.z + dz * .85; if (!W.free(x1, top + .02, z1, RAD - .06, 1.2) || !W.free(a.x, top, a.z, RAD - .08, 1.2)) return false; if (!W.free(x1, top + .02, z1, RAD - .06, 1.75)) a.crouch = true; a.mantle = { t: 0, x0: a.x, z0: a.z, y0: a.y, x1, z1, y1: top, dx, dz }; a.relT = 0; this.emit('mantle', { a }); return true; }

  /* ---------- soldier bots ---------- */
  bot(a, dt) {
    const A = a.ai, D = A.D, W = this.world, i = a.i, g = this.gun(a); i.fire = false; i.sprint = false; i.ads = false; i.mx = i.mz = 0; A.chk = (A.chk || Math.random() * .12) - dt; const ey = this.eye(a);
    if (A.chk <= 0) { A.chk = .1; let best = null, bs = 1e9; for (const b of this.actors) { if (!b.alive || !this.foe(a, b) || b.safe > .3) continue; const dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz); if (d > 60) continue; const off = Math.abs(wrap(Math.atan2(-dx, -dz) - a.yaw)), known = b === A.tgt || (A.heard && hyp(A.heard.x - b.x, A.heard.z - b.z) < 3); if (off > D.fov * R / 2 && !known && !(d < 3.5)) continue; if (!W.clear(a.x, ey, a.z, b.x, b.y + b.h - .2, b.z) && !W.clear(a.x, ey, a.z, b.x, b.y + b.h * .5, b.z)) continue; const s = d * (b === A.tgt ? .6 : 1); if (s < bs) { bs = s; best = b; } }
      if (best) { if (A.tgt !== best) { A.tgt = best; A.see = 0; A.err = null; A.str = Math.random() < .5 ? 1 : -1; } A.see = (A.see || 0) + .1; A.lost = 0; A.last = { x: best.x, y: best.y, z: best.z }; } else if (A.tgt) { A.lost = (A.lost || 0) + .1; A.see = Math.max(0, A.see - .2); if (!A.tgt.alive || A.lost > 1.6) { if (A.tgt.alive && A.last && a.frag > 0 && Math.random() < .3 * D.nade) { const d = hyp(A.last.x - a.x, A.last.z - a.z); if (d > 7 && d < 24) { a.pitch = .28; this.throwNade(a, Math.sqrt(d * 11.5)); } } A.goal = A.tgt.alive ? W.near(A.last.x, A.last.y, A.last.z) : -1; A.tgt = null; } } }
    if (A.heard) { A.heard.t -= dt; if (A.heard.t <= 0) A.heard = null; } if (a.have.length) { A.useT -= dt; if (A.useT <= 0) this.streak(a); }
    const T = A.tgt; let face = null, fp = 0, wx = 0, wz = 0;
    if (T && T.alive) {
      const dx = T.x - a.x, dz = T.z - a.z, d = hyp(dx, dz) || 1, vis = A.lost < .2, ty = T.y + T.h * (D.min < .5 && d < 20 ? .86 : .68); A.wob = (A.wob || 0) - dt; if (!A.err || A.wob <= 0) { A.wob = rnd(.18, .4); const m = D.min + D.err * Math.exp(-(A.see || 0) * D.settle) + Math.min(2.4, hyp(T.vx, T.vz) * .16); A.err = [rnd(-1, 1) * m * R, rnd(-.7, .7) * m * R]; }
      face = Math.atan2(-dx, -dz) + A.err[0]; fp = Math.atan2(ty - ey, d) + A.err[1]; i.ads = d > 7 && !g.melee && vis;
      A.strT = (A.strT || 0) - dt; if (A.strT <= 0) { A.strT = rnd(.4, 1.3); A.str = Math.random() < .2 ? 0 : A.str > 0 ? -1 : 1; if (D.min < 1 && Math.random() < .22 && d > 6) i.crouch = !a.crouch; else if (a.crouch && Math.random() < .6) i.crouch = true; if (D.min < .5 && Math.random() < .12) i.jump = true; }
      const want = g.melee ? 1 : g.want || 15; if (!vis) { [wx, wz] = W.steer(a, W.near(A.last.x, A.last.y, A.last.z)); } else if (g.melee || d > want * 1.5) { [wx, wz] = W.steer(a, W.near(T.x, T.y, T.z)); wx += -dz / d * A.str * .4; wz += dx / d * A.str * .4; } else { const b = d < want * .4 ? -.7 : 0; wx = dx / d * b - dz / d * A.str * .8; wz = dz / d * b + dx / d * A.str * .8; if (!W.free(a.x + wx * .8, a.y + STEP, a.z + wz * .8, RAD, 1)) A.str = -A.str; }
      if (g.melee) { if (d < 2.3) i.fire = true; } else if (vis && A.see > D.react) { A.bt = (A.bt || 0) - dt; if (A.bt < -(.34 / D.burst) * .5) A.bt = rnd(.25, .5) + D.burst * .5; if (A.bt > 0 && Math.abs(wrap(a.yaw - face)) < .09 && Math.abs(a.pitch - fp) < .12) i.fire = true; } if (d < 2 && a.meleeT <= 0 && Math.random() < dt * 2.5) i.melee = true; if (a.ammo[a.gi] <= 0) { if (d < 14 && a.guns.length > 1 && a.gi === 0) i.swap = true; else i.reload = true; }
    } else {
      if (a.ammo[a.gi] < g.mag * .55) i.reload = true; if (a.gi === 1 && a.guns.length > 1) i.swap = true; if (a.crouch) i.crouch = true;
      if (A.heard) { face = Math.atan2(-(A.heard.x - a.x), -(A.heard.z - a.z)); fp = 0; }
      A.gt = (A.gt || 0) - dt; const here = A.goal >= 0 ? W.nodes[A.goal] : null; if (A.goal < 0 || A.gt <= 0 || (here && hyp(here.x - a.x, here.z - a.z) < 1.4 && !(A.sit && A.gt > 0))) { A.gt = rnd(5, 9); A.goal = this.pickGoal(a); }
      const s = W.steer(a, A.goal); wx = s[0]; wz = s[1]; i.sprint = s[2] > 5; if (A.sit && s[2] < 2.2) { wx = wz = 0; i.sprint = false; A.look = (A.look || 0) - dt; if (A.look <= 0) { A.look = rnd(1, 2.2); A.ly = a.yaw + rnd(-1.6, 1.6); } if (face === null) face = A.ly; } if (face === null && (wx || wz)) face = Math.atan2(-wx, -wz); if (s[3] && a.ground && s[3].y - a.y < .5) fp = clamp((s[3].y - a.y) * .25, -.4, .4);
    }
    if (face !== null) { const m = D.turn * dt * (T ? 1 : .8), dy = wrap(face - a.yaw); a.yaw = wrap(a.yaw + clamp(dy * Math.min(1, dt * (T ? 9 + D.turn : 7)), -m, m)); a.pitch += clamp((fp - a.pitch) * Math.min(1, dt * 10), -m, m); }
    /* bodies ahead: slip around mates */ for (const b of this.actors) if (b !== a && b.alive && hyp(b.x - a.x, b.z - a.z) < .9) { wx += (a.x - b.x) * .8; wz += (a.z - b.z) * .8; }
    const s = Math.sin(a.yaw), c = Math.cos(a.yaw); i.mx = wx * c - wz * s; i.mz = -wx * s - wz * c;
    A.stuck = hyp(wx, wz) > .4 && a.spd < .5 ? (A.stuck || 0) + dt : 0; if (A.stuck > .7) { A.stuck = 0; i.jump = true; A.goal = -1; if (T) A.str = -A.str; }
  }
  pickGoal(a) {
    const W = this.world, A = a.ai; A.sit = false; if (this.flags) { const L = this.flags.slice().sort((p, q) => (p.own === a.team ? 60 : 0) + hyp(p.x - a.x, p.z - a.z) * rnd(.6, 1.4) - (q.own === a.team ? 60 : 0) - hyp(q.x - a.x, q.z - a.z) * rnd(.6, 1.4)), f = L[0]; if (f.own !== a.team || Math.random() < .4) { A.sit = true; A.gt = 9; return W.near(f.x + rnd(-1.5, 1.5), f.y, f.z + rnd(-1.5, 1.5)); } }
    const F = this.actors.filter(b => b.alive && this.foe(a, b)); if (F.length && Math.random() < .75) { const f = F.sort((p, q) => hyp(p.x - a.x, p.z - a.z) - hyp(q.x - a.x, q.z - a.z))[Math.min(F.length - 1, Math.random() * 3 | 0)]; const q = W.near(f.x + rnd(-6, 6), f.y, f.z + rnd(-6, 6)); if (W.reach[q]) return q; } for (let k = 0; k < 20; k++) { const q = Math.random() * W.nodes.length | 0; if (W.reach[q]) return q; } return 0;
  }
  /* ---------- husks ---------- */
  husk(a, dt) {
    const W = this.world, i = a.i, A = a.ai; let T = null, d = 1e9; for (const p of this.players) if (p.alive) { const q = hyp(p.x - a.x, p.z - a.z) + Math.abs(p.y - a.y) * 2; if (q < d) { d = q; T = p; } } i.mx = i.mz = 0; if (!T || a.rise > 0) { a.rise -= dt; return; }
    A.atk = (A.atk || 0) - dt; const flat = hyp(T.x - a.x, T.z - a.z), dy = Math.abs(T.y - a.y); let wx, wz; if (flat < 6 && dy < .6 && W.line(a, T)) { wx = (T.x - a.x) / (flat || 1); wz = (T.z - a.z) / (flat || 1); } else [wx, wz] = W.steer(a, W.near(T.x, T.y, T.z)); if (a.wind > 0) { a.wind -= dt; if (a.wind <= 0) { if (flat < (a.brute ? 2.6 : 1.95) && dy < 1.5) this.hurt(T, (a.brute ? 45 : 24) * [.7, 1, 1.35][['recruit', 'veteran', 'zero'].indexOf(this.diffId)], a, { k: 'claw' }); A.atk = .7; } wx *= .8; wz *= .8; } else if (flat < (a.brute ? 2 : 1.35) && dy < 1.4 && A.atk <= 0) { a.wind = a.brute ? .5 : .32; this.emit('claw', { a }); } if (flat < .85) wx = wz = 0;
    for (const b of this.actors) if (b !== a && b.alive && b.kind === 'husk') { const q = hyp(b.x - a.x, b.z - a.z); if (q < .8 && q > .01) { wx += (a.x - b.x) / q * .7; wz += (a.z - b.z) / q * .7; } }
    a.yaw += clamp(wrap(Math.atan2(-(T.x - a.x) * (flat < 6 ? 1 : 0) - wx * (flat < 6 ? 0 : 1), -(T.z - a.z) * (flat < 6 ? 1 : 0) - wz * (flat < 6 ? 0 : 1)) - a.yaw), -6 * dt, 6 * dt); const s = Math.sin(a.yaw), c = Math.cos(a.yaw); i.mx = wx * c - wz * s; i.mz = -wx * s - wz * c; A.stuck = a.spd < .25 && flat > 1.5 ? (A.stuck || 0) + dt : 0; A.lag = a.spd < .4 && flat > 3 ? (A.lag || 0) + dt : Math.max(0, (A.lag || 0) - dt); if (A.stuck > 1) { A.stuck = 0; i.jump = true; }
    /* nobody is safe on a roof: husks leap up to a player they can't walk to */ A.leap = flat < 3.6 && T.y - a.y > .6 && T.ground && !(a.wind > 0) ? (A.leap || 0) + dt : 0; if (A.leap > 1.3) { A.leap = 0; for (let k = 0; k < 8; k++) { const g = Math.random() * TAU, x1 = T.x + Math.cos(g) * .75, z1 = T.z + Math.sin(g) * .75; if (W.free(x1, T.y + .05, z1, RAD - .06, 1.6) && Math.abs(W.floor(x1, z1, T.y + .3, .2) - T.y) < .4) { const l = flat || 1; a.mantle = { t: 0, dur: .55, x0: a.x, z0: a.z, y0: a.y, x1, z1, y1: T.y + .02, dx: (T.x - a.x) / l, dz: (T.z - a.z) / l }; this.emit('mantle', { a }); break; } } } if (A.lag > 5) { A.lag = 0; for (let k = 0; k < 30; k++) { const q = Math.random() * W.nodes.length | 0, n = W.nodes[q]; if (W.reach[q] && n.y < .5 && hyp(n.x - T.x, n.z - T.z) > 10) { a.x = n.x; a.y = n.y; a.z = n.z; a.rise = .9; this.emit('rise', { a }); break; } } }
  }
  /* what a player could buy where they stand */
  /* a shuffled deck, so luck evens out */
  deal(k, L) { if (!this[k].length) this[k] = L.slice().sort(() => Math.random() - .5); return this[k].pop(); }
  lootStep(dt) {
    for (const a of this.actors) { if (a.boost > 0) a.boost -= dt; /* never stuck without bullets */ if (a.human && a.alive && a.guns.length === 2 && a.ammo[0] + a.ammo[1] + a.res[0] + a.res[1] <= 0) { a.dryT = (a.dryT || 0) + dt; if (a.dryT > 3) { a.dryT = 0; a.res[0] = this.spec(a, a.guns[0]).mag; this.emit('scoop', { a, id: a.guns[0] }); } } } if (this.mode === 'ladder') return; this.crateT -= dt;
    if (this.crateT <= 0) { this.crateT = 38; const W = this.world; for (let k = 0; k < 60; k++) { const q = Math.random() * W.nodes.length | 0, n = W.nodes[q]; if (!W.reach[q] || n.y > .3 || hyp(n.x, n.z) > W.w * .3 || W.ceil(n.x, n.z, 1.9, .4) < 90) continue; this.loot.push({ k: 'crate', id: this.deal('deck', ['armor', 'boost', 'skill', 'gold']), x: n.x, y: n.y, z: n.z, h: 22, t: 60 }); this.emit('crate', { x: n.x, z: n.z }); break; } }
    for (const q of this.loot) { q.t -= dt; if (q.h > 0) { q.h = Math.max(0, q.h - dt * 9); continue; } for (const p of this.actors) { if (!p.alive || p.kind !== 'op' || q.t <= 0 || Math.abs(p.y - q.y) > 1.2 || hyp(p.x - q.x, p.z - q.z) > 1.25) continue; if (q.k === 'crate') { q.t = 0; p.res = p.guns.map(g => Math.max(this.spec(p, g).mag * 4, 0)); if (q.id === 'armor') p.armor = 60; if (q.id === 'boost') p.boost = 10; if (q.id === 'skill') p.op = 1; if (q.id === 'gold') { this.dropOp(p); const id = p.guns[0]; p.mods = Object.assign({}, p.mods, { [id]: build(id, (p.mods && p.mods[id] || {}).att, 1) }); p.ammo[0] = p.mods[id].mag; p.res[0] = p.mods[id].mag * 4; } this.emit('loot', { a: p, id: q.id }); } else if (p.human) { const n = p.guns.indexOf(q.id); if (n >= 0 && n < 2 && p.res[n] < GUNS[q.id].mag * 4) { p.res[n] = Math.min(GUNS[q.id].mag * 6, p.res[n] + q.n * 2); q.t = 0; this.emit('scoop', { a: p, id: q.id }); } } } } this.loot = this.loot.filter(q => q.t > 0);
  }
  offer(p) { if (!p.alive) return null; if (!this.stations) { if (!this.loot || p.guns.length !== 2) return null; let b = null, bd = 1.7; for (const q of this.loot) { const d = hyp(q.x - p.x, q.z - p.z); if (q.k === 'gun' && d < bd && Math.abs(q.y - p.y) < 1.2 && !p.guns.includes(q.id)) { bd = d; b = q; } } return b ? { s: { id: 'gun' }, q: b, cost: 0, text: 'Pick up ' + GUNS[b.id].name, no: 1 } : null; } return null; }
  buy(p) { const o = this.offer(p); if (o && o.q) { const n = Math.min(1, p.gi), old = p.guns[n]; o.q.t = 0; this.loot.push({ k: 'gun', id: old, spec: p.mods && p.mods[old], x: p.x, y: p.y, z: p.z, t: 22, n: p.ammo[n] }); p.guns = p.guns.slice(); p.guns[n] = o.q.id; p.mods = Object.assign({}, p.mods, { [o.q.id]: o.q.spec || null }); p.ammo[n] = this.spec(p, o.q.id).mag; p.res[n] = GUNS[o.q.id].mag * 2; p.relT = 0; p.burst = 0; p.swapT = .5; p.pick0 = o.q.id; this.emit('swap', { a: p }); this.emit('buy', { a: p, id: 'gun' }); return; } }

  step(dt) {
    this.t += dt; if (this.over) { this.overT = (this.overT || 0) + dt; } if (this.wait > 0) { const w = Math.ceil(this.wait); this.wait -= dt; if (Math.ceil(this.wait) !== w) this.emit('count', { n: Math.ceil(this.wait) }); if (this.wait > 0) { for (const a of this.actors) { a.i.fire = false; a.i.jump = a.i.crouch = a.i.nade = a.i.melee = false; } return; } }
    const live = !this.over; if (live && this.clock > 0) { this.clock -= dt; if (this.clock <= 0) { this.finish(this.M.teams ? (this.score[0] === this.score[1] ? -1 : this.score[0] > this.score[1] ? 0 : 1) : this.actors.slice().sort((a, b) => this.mode === 'ladder' ? b.rungN - a.rungN || b.kills - a.kills : b.kills - a.kills)[0].team); } }
    for (const a of this.actors) {
      a.age += dt; a.multiT -= dt; if (a.sweepT > 0) a.sweepT -= dt;
      if (!a.alive) { a.deadT += dt; if (!live) continue; a.resp -= dt; if (a.resp <= 0 && a.kind === 'op') { if (a.next) { a.guns = a.next.guns.slice(); a.base0 = a.guns.slice(); if (a.next.skill) a.skill = a.next.skill; if (a.next.mods) a.base = a.next.mods; a.perk = a.next.perk; a.optic = a.next.optic; a.next = null; } this.place(a); } continue; }
      const i = a.i, g = this.gun(a); if (!live) { i.fire = i.ads = i.sprint = i.nade = i.melee = false; i.mx = i.mz = 0; } else if (a.kind === 'husk') this.husk(a, dt); else if (a.ai) this.bot(a, dt);
      a.hurtT += dt; a.fireT += dt; a.safe -= dt; a.stun -= dt; a.blind -= dt; if (a.kind === 'op' && live) a.op = Math.min(1, a.op + dt / 150); if (a.armed && !a.nk) { a.cook += dt; if (a.cook > 3.1) this.throwNade(a, .5); } if (g.spin) a.spin = clamp(a.spin + (i.fire ? dt / 1.6 : -dt), 0, 1); if (a.ai && a.blind > .4) i.fire = false; a.cd -= dt; a.nadeT -= dt; if (a.swapT > 0) a.swapT -= dt; if (a.frag < 1 && a.perk === 'resup') { a.refrag -= dt; if (a.refrag <= 0) a.frag = 1; }
      if (a.kind === 'op' && a.hurtT > 4 && a.hp < (a.maxHp || 100)) a.hp = Math.min(a.maxHp || 100, a.hp + 45 * dt);
      this.move(a, dt); if (a.kind === 'husk') continue;
      const canAds = i.ads && a.relT <= 0 && a.swapT <= 0 && a.meleeT <= 0 && a.nadeT <= 0 && !a.armed && !g.melee && !g.op && !a.mantle; a.ads = clamp(a.ads + (canAds ? dt / g.ads : -dt / .16), 0, 1); a.scT = g.scope && a.ads >= SCOPED ? (a.scT || 0) + dt : 0;
      /* quick scope: fire pressed while the scope is still coming up waits for it, then goes off dead accurate */ if (g.scope && canAds && !a.ai) { if (a.ads < SCOPED) { if (i.fire) a.qb = .5; i.fire = false; } else if (a.qb > 0) { i.fire = true; a.qb = 0; } } else a.qb = 0;
      const back = a.fireT > 60 / g.rpm * (a.np && a.np.hot ? .77 : 1) + .05 ? 9 : 1.2; a.rp *= Math.exp(-back * dt); a.ry *= Math.exp(-back * dt); a.bloom *= Math.exp(-(a.fireT > .15 ? 9 : 2) * dt);
      if (a.meleeT > 0) { const p = a.meleeT; a.meleeT -= dt; if (p > .44 && a.meleeT <= .44) { const b = a.strike; if (b && b.alive && hyp(b.x - a.x, b.z - a.z) < 2.1) this.hurt(b, 135 * (b.kind === 'husk' ? 1 : 1), a, { k: 'melee', gun: 'knife', x: b.x, y: b.y + 1.2, z: b.z }); a.strike = null; } }
      if (a.relT > 0) { a.relT -= dt; if (a.relT <= 0) { if (a.human && this.mode !== 'ladder') { const n = Math.min(g.mag - a.ammo[a.gi], a.res[a.gi]); a.ammo[a.gi] += n; a.res[a.gi] -= n; } else a.ammo[a.gi] = g.mag; this.emit('loaded', { a }); } }
      if (i.swap) this.swap(a); if (i.slot >= 0) this.pick(a, i.slot); i.slot = -1; if (i.skill) this.skill(a); if (i.arm >= 0) this.arm(a, i.arm); i.arm = -1; if (i.unarm) { a.armed = false; a.cook = 0; } i.skill = i.unarm = false; if (i.reload) this.reload(a); if (i.nade) this.throwNade(a); if (i.melee && a.meleeT <= 0) this.melee(a); if (i.streak) this.streak(a, i.streak === true ? null : i.streak); if (i.use) this.buy(a); i.swap = i.reload = i.nade = i.melee = i.streak = i.use = false;
      const ok = a.swapT <= 0 && a.meleeT <= 0 && a.nadeT <= .25 && !a.armed && !a.mantle && live;
      if (g.melee) { if (i.fire && a.meleeT <= 0) this.melee(a); } else {
        if (a.burst > 0 && a.cd <= 0 && a.ammo[a.gi] > 0) { a.burst--; a.cd += 60 / g.rpm * (a.np && a.np.hot ? .77 : 1); if (a.burst === 0) a.cd = g.wait; this.shot(a); }
        else if (i.fire && ok && a.cd <= 0 && a.burst <= 0) { if (a.ammo[a.gi] > 0) { a.relT = 0; if (a.sprint) a.cd = .09; else { a.cd = Math.max(a.cd, -.02) + 60 / g.rpm * (a.np && a.np.hot ? .77 : 1); if (g.burst) a.burst = g.burst - 1; this.shot(a); } } else if (a.relT <= 0) { this.reload(a); if (!a.trig) this.emit('dry', { a }); } } a.trig = i.fire; if (a.ammo[a.gi] <= 0 && a.relT <= 0 && a.fireT > .25 && !a.ai) { if (g.op) this.dropOp(a), a.swapT = .5, this.emit('swap', { a }); else this.reload(a); } }
      if (a.droneT > 0) { a.droneT -= dt; a.droneCd -= dt; a.da = (a.da || 0) + dt * .8; const x = a.x + Math.cos(a.da) * 1.6, z = a.z + Math.sin(a.da) * 1.6, y = a.y + 2.7 + Math.sin(this.t * 2) * .12; a.dp = [x, y, z]; if (a.droneCd <= 0) { let b = null, bd = 26; for (const q of this.actors) if (q.alive && this.foe(a, q) && q.safe <= 0) { const d = hyp(q.x - x, q.z - z); if (d < bd && this.world.clear(x, y, z, q.x, q.y + 1.2, q.z)) { bd = d; b = q; } } a.droneCd = b ? .16 : .3; if (b) { this.emit('dshot', { a, x, y, z, tx: b.x, ty: b.y + 1.1, tz: b.z }); if (Math.random() < .7) this.hurt(b, 17, a, { x: b.x, y: b.y + 1.1, z: b.z, gun: 'drone' }); } } }
    }
    const L = this.actors; for (let p = 0; p < L.length; p++) { const a = L[p]; if (!a.alive || a.mantle) continue; for (let q = p + 1; q < L.length; q++) { const b = L[q]; if (!b.alive || b.mantle || Math.abs(a.y - b.y) > 1.6) continue; const dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz), m = a.brute || b.brute ? .95 : .62; if (d < m && d > .001) { const s = (m - d) * .5 * Math.min(1, dt * 14); a.x -= dx / d * s; a.z -= dz / d * s; b.x += dx / d * s; b.z += dz / d * s; } } }
    for (const n of this.nades) { n.t -= dt; n.vy -= 13 * dt; let q = dt; for (let k = 0; k < 3 && q > 1e-5; k++) { const v = hyp(n.vx, n.vy, n.vz); if (v < .05) break; const h = this.world.cast(n.x, n.y, n.z, n.vx / v, n.vy / v, n.vz / v, v * q + .06); if (!h) { n.x += n.vx * q; n.y += n.vy * q; n.z += n.vz * q; break; } const m = Math.max(0, h.t - .06); n.x += n.vx / v * m; n.y += n.vy / v * m; n.z += n.vz / v * m; q -= m / v; const e = .42; if (h.nx) n.vx *= -e; if (h.ny) { n.vy *= -e; n.vx *= .7; n.vz *= .7; if (Math.abs(n.vy) < .6) n.vy = 0; } if (h.nz) n.vz *= -e; if (n.hit) n.t = 0; else if (v > 3) this.emit('clink', { x: n.x, y: n.y, z: n.z }); } if (n.hit) for (const b of this.actors) if (b.alive && this.foe(b, n.by) && hyp(b.x - n.x, b.z - n.z) < .55 && n.y > b.y && n.y < b.y + b.h) n.t = 0; if (n.t <= 0) { if (n.fl) this.flash(n.x, n.y, n.z, n.by); else if (n.hit) this.blast(n.x, n.y, n.z, 4.6, 150, n.by, 'breaker'); else this.blast(n.x, n.y, n.z, 6.4, 165, n.by, 'frag'); } } this.nades = this.nades.filter(n => n.t > 0);
    for (const s of this.shells) { s.t -= dt; if (s.t < .7 && !s.w) { s.w = 1; this.emit('whistle', { x: s.x, z: s.z }); } if (s.t <= 0) { const y = Math.max(0, this.world.floor(s.x, s.z, 50, .1)); this.blast(s.x, y + .3, s.z, 6, 190, s.by, 'strike'); } } this.shells = this.shells.filter(s => s.t > 0);
    if (!live) return; if (this.night) return this.nightRules(dt); this.lootStep(dt); if (this.raid) this.raidStep(dt);
    if (this.flags) { for (const f of this.flags) { const n = [0, 0]; for (const a of this.actors) if (a.alive && hyp(a.x - f.x, a.z - f.z) < 3 && Math.abs(a.y - f.y) < 2.2) n[a.team]++; const d = Math.sign(n[0] - n[1]); f.busy = n[0] && n[1]; if (d && !f.busy) { const side = d > 0 ? 0 : 1; if (f.own !== side) { f.cap += d * dt / 4.5; if ((side === 0 && f.cap >= 1) || (side === 1 && f.cap <= -1)) { f.own = side; f.cap = side ? -1 : 1; for (const a of this.actors) if (a.alive && a.team === side && hyp(a.x - f.x, a.z - f.z) < 3) this.earn(a, 100); this.emit('flag', { f, side }); } else if (f.own >= 0 && Math.sign(f.cap) !== (f.own ? -1 : 1)) f.own = -1; } else f.cap = clamp(f.cap + d * dt / 4.5, -1, 1); } } this.ft = (this.ft || 0) + dt; if (this.ft > 1.6) { this.ft = 0; for (const f of this.flags) if (f.own >= 0) this.score[f.own]++; if (this.score[0] >= this.M.limit || this.score[1] >= this.M.limit) this.finish(this.score[0] === this.score[1] ? -1 : this.score[0] > this.score[1] ? 0 : 1); } }
  }
}
root.SIM = { SCOPED, World, Game, GUNS, ATT, build, CRATES, PRIMARY, SECOND, LADDER, PERKS, STREAKS, DIFF, MODES, clamp, wrap, R, TAU };
if (typeof module !== 'undefined') { module.exports = root.SIM; require('./modes.js'); }
})(typeof window !== 'undefined' ? window : globalThis);
