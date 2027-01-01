/* Arena Zero on several phones: what travels between them. No network code here, so it also runs in Node for tests.
   One phone (the host) runs the match. Each of the others (guests) sends its buttons and gets the world back. It moves its own player at once,
   without waiting for an answer, and corrects itself when the host replies. Everybody else is drawn a moment in the past, so they move evenly.
   When the guest fires, the host puts the others back where the guest saw them. */
(function (root) {
'use strict';
const SIM = root.SIM, { Game, World, GUNS, MODES, DIFF, RING, clamp, wrap } = SIM, hyp = Math.hypot, P = Game.prototype;
const VERSION = 6, RATE = 1 / 30;
/* sent for the guest's own player with every picture of the world, by position in this list */
const OWN = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'h', 'crouch', 'prone', 'sprint', 'slideT', 'slideCd', 'sx', 'sz', 'ground', 'coyote', 'mantle', 'dist', 'guns', 'gi', 'last', 'ammo', 'res', 'relT', 'relM', 'swapT', 'meleeT', 'burst', 'bloom', 'cd', 'ads', 'scT', 'qb', 'armed', 'nk', 'cook', 'nadeT', 'frag', 'tac', 'refrag', 'op', 'opOn', 'spin', 'stun', 'blind', 'air', 'fallT', 'plates', 'plT', 'trig', 'fireT', 'hurtT', 'safe', 'hp', 'armor', 'alive', 'deadT', 'deadDir', 'resp', 'back', 'rv', 'boost', 'sweepT', 'droneT', 'droneCd', 'out', 'streak', 'cash', 'forge', 'sc', 'got', 'dryT', 'finT', 'gotT'];
/* rarely change: sent only when they do */
const CARD = ['name', 'team', 'kind', 'ht', 'role', 'big', 'brute', 'boss', 'human', 'slot', 'guns', 'optic', 'perk', 'skill', 'maxHp', 'speed', 'kills', 'deaths', 'assists', 'pts', 'rungN', 'step', 'squad', 'camo', 'skin', 'blade'], MINE = ['mods', 'have', 'np', 'pick0'];
/* the guest plays these itself, the moment they happen */
const PRED = new Set(['shot', 'step', 'land', 'jump', 'slide', 'mantle', 'dry', 'swap', 'melee', 'throw', 'pin', 'reload', 'loaded', 'prone', 'leap', 'chute', 'skill', 'plate']);
/* only looks and sounds: may get lost on the way */
const LIGHT = new Set(['shot', 'step', 'land', 'jump', 'slide', 'clink', 'melee', 'throw', 'mantle', 'reload', 'loaded', 'prone', 'pin', 'dry', 'swap', 'claw', 'leap', 'chute', 'whistle', 'dshot', 'plate', 'plated']);
const AIR = [null, 'plane', 'fall', 'chute'], r2 = v => Math.round(v * 100) / 100, r4 = v => typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v === undefined ? null : v;
const te = new TextEncoder(), td = new TextDecoder();
const pack = o => { const q = {}; for (const k in o) q[k] = r4(o[k]); return q; };
const FLAGS = ['jump', 'crouch', 'prone', 'reload', 'swap', 'skill', 'unarm', 'nade', 'melee', 'use'];

/* one step of the guest's buttons */
const packIn = (n, dt, a, vt, ep) => { const i = a.i; let f = (i.fire ? 1 : 0) | (i.ads ? 2 : 0) | (i.sprint ? 4 : 0); FLAGS.forEach((k, b) => { if (i[k]) f |= 8 << b; }); return [n, r4(dt), r2(i.mx || 0), r2(i.mz || 0), f, i.slot >= 0 ? i.slot : -1, i.arm >= 0 ? i.arm : -1, i.streak || 0, r4(a.yaw), r4(a.pitch), r4(a.rp), r4(a.ry), r4(vt), ep, a.mag ? r4(a.mag) : 0, a.mag && a.magT ? a.magT.id : 0]; };
const openIn = r => { const f = r[4], i = { mx: r[2], mz: r[3], fire: !!(f & 1), ads: !!(f & 2), sprint: !!(f & 4), slot: r[5], arm: r[6], streak: r[7] || false }; FLAGS.forEach((k, b) => { i[k] = !!(f & (8 << b)); }); return i; };
const quiet = i => { for (const k of FLAGS) i[k] = false; i.streak = false; i.slot = i.arm = -1; i.fire = i.ads = i.sprint = false; };

/* ---------- host ---------- */
/* all the guests of one match. The rules ask it who is played from another phone */
class Hub { constructor() { this.seats = []; } of(a) { return a.ai ? null : this.seats.find(s => s.a === a) || null; } seat(n) { return this.seats.find(s => s.slot === n) || null; } pre() { for (const s of this.seats) s.pre(); } post(dt) { for (const s of this.seats) if (!s.off) s.post(dt); } }
let KEYN = 1; const keyOf = o => o._k || (o._k = KEYN++);
const LISTS = { loot: q => pack({ k: q.k, id: q.id, tier: q.tier, x: q.x, y: q.y, z: q.z, h: q.h, t: q.t, n: q.n, spec: q.spec }), supply: q => pack({ x: q.x, y: q.y, z: q.z, h: q.h, t: q.t }), drops: q => pack({ id: q.id, x: q.x, y: q.y, z: q.z, t: q.t }), pools: q => pack({ x: q.x, y: q.y, z: q.z, r: q.r, t: q.t }), rings: q => pack({ x: q.x, y: q.y, z: q.z, r: q.r }) };
class Host {
  /* send(object) always arrives, in order. fast(bytes) may get lost */
  constructor(G, send, fast, slot = 1) {
    this.G = G; this.send = send; this.fast = fast; this.slot = slot; this.a = G.players[slot]; this.off = false; this.q = []; this.ack = 0; this.bud = 0; this.hist = []; this.acc = 1; this.sAcc = 1; this.light = []; this.heavy = []; if (!G.far) G.far = new Hub(); G.far.seats.push(this); this.reset();
    for (const k of ['shot', 'melee']) { const f = G[k]; G[k] = a => a === this.a && !a.ai ? this.rewind(() => f.call(G, a)) : f.call(G, a); }
  }
  reset() { this.was = {}; this.cards = new Map(); this.keys = {}; this.mine = {}; this.q = []; this.ack = 0; this.light = []; this.heavy = []; this.acc = this.sAcc = 1; }
  watch(id) { this.eye = this.G.actors.find(b => b.id === id) || null; }
  init() { const G = this.G; return { m: 'init', v: VERSION, map: G.map.id, mode: G.mode, limit: G.M.limit, diff: G.diffId, t: r4(G.t), night: G.night, duo: !!G.duo, me: this.slot, players: G.players.map(a => Object.assign(this.card(a), pack({ id: a.id, x: a.x, y: a.y, z: a.z, yaw: a.yaw }))) }; }
  card(a) { const o = {}; for (const k of CARD) if (a[k] !== undefined) o[k] = a[k]; return o; }
  /* bytes from the guest: its last steps, some of them for the second time */
  input(buf) { let L; try { L = JSON.parse(typeof buf === 'string' ? buf : td.decode(buf)); } catch (e) { return; } let last = this.q.length ? this.q[this.q.length - 1][0] : this.ack; for (const r of L) if (r[0] > last) { r[1] = clamp(+r[1] || 0, 0, .05); this.q.push(r); last = r[0]; } if (this.q.length > 240) this.q.splice(0, this.q.length - 240); }
  /* the phone went away: a bot plays on until it comes back */
  away() { const a = this.a; this.off = true; a.gone = true; quiet(a.i); a.i.mx = a.i.mz = 0; a.mag = 0; a.ai = { D: DIFF.veteran, drop: { x: a.x, z: a.z } }; this.q = []; if (this.G.night && !this.G.over && this.G.players.every(p => !p.alive || p.gone)) this.G.finish(null); }
  home() { const a = this.a; this.off = false; if (!a.ai) return; a.gone = false; a.ai = null; quiet(a.i); a.i.mx = a.i.mz = 0; a.ep = (a.ep || 0) + 1; }
  look(r) { const a = this.a; if (r[13] !== (a.ep || 0)) return false; a.yaw = r[8]; a.pitch = clamp(r[9], -1.5, 1.5); return true; }
  /* called by the rules in place of the guest's own turn: at its own pace, a little faster when it is behind */
  run(dt, live) {
    this.bud += dt; let tot = 0; for (const r of this.q) tot += r[1];
    while (this.q.length && this.a.alive && (this.bud > 0 || tot > .1)) { const r = this.q.shift(), a = this.a; tot -= r[1]; this.bud -= r[1]; this.ack = r[0]; if (!this.look(r)) continue; a.rp = r[10]; a.ry = r[11]; a.vt = r[12]; a.mag = r[14]; a.magT = r[15] ? this.G.actors.find(b => b.id === r[15]) || null : null; a.i = openIn(r); this.G.act(a, r[1], live); quiet(a.i); }
    this.bud = clamp(this.bud, -.05, .05);
  }
  /* before the steps of a frame: while the match counts down or the guest is down, only looking around counts */
  pre() { if (this.G.wait > 0 || !this.a.alive) { for (const r of this.q) { this.ack = r[0]; if (this.a.alive) this.look(r); } this.q = []; } }
  rewind(f) {
    const G = this.G, H = this.hist, t = clamp(this.a.vt || G.t, G.t - .45, G.t); let k = H.length - 1; while (k > 0 && H[k].t > t) k--; const A = H[k], B = H[k + 1] || A; if (!A) return f(); const q = B.t > A.t ? clamp((t - A.t) / (B.t - A.t), 0, 1) : 0, keep = [];
    for (const b of G.actors) { if (b === this.a) continue; const u = A.m.get(b.id), v = B.m.get(b.id) || u; if (!u) continue; keep.push([b, b.x, b.y, b.z, b.h]); if (hyp(u[0] - v[0], u[2] - v[2]) > 3) { [b.x, b.y, b.z, b.h] = v; continue; } b.x = u[0] + (v[0] - u[0]) * q; b.y = u[1] + (v[1] - u[1]) * q; b.z = u[2] + (v[2] - u[2]) * q; b.h = u[3] + (v[3] - u[3]) * q; }
    try { return f(); } finally { for (const [b, x, y, z, h] of keep) { b.x = x; b.y = y; b.z = z; b.h = h; } }
  }
  /* after the steps of a frame, before the events are shown here */
  post(dt) {
    /* eye: who this phone looks at, itself or the player it watches */ if (this.a.alive || this.eye && !this.eye.alive && this.eye.deadT > 4) this.eye = null; const G = this.G, a = this.a, y = this.eye || a, m = new Map(); for (const b of G.actors) if (b !== a) m.set(b.id, [b.x, b.y, b.z, b.h]); this.hist.push({ t: G.t, m }); while (this.hist.length > 2 && this.hist[0].t < G.t - .6) this.hist.shift();
    for (const e of G.ev) { if (e.a === a && PRED.has(e.t)) continue; if (LIGHT.has(e.t)) { const o = e.a || e; if (e.t === 'step' && hyp(o.x - y.x, o.z - y.z) > 18 || hyp((o.x || 0) - y.x, (o.z || 0) - y.z) > 110) continue; this.light.push(this.event(e)); } else this.heavy.push(this.event(e)); }
    this.acc += dt; this.sAcc += dt; if (this.sAcc >= .05 || this.heavy.length) { this.sAcc = 0; const d = this.state(); if (d) this.send({ m: 'st', d }); if (this.heavy.length) { this.send({ m: 'ev', t: r4(G.t), L: this.heavy }); this.heavy = []; } }
    if (this.acc >= RATE - .004) { this.acc = this.acc > .1 ? 0 : Math.max(0, this.acc - RATE); this.fast(this.world()); }
  }
  event(e) {
    const G = this.G, o = {}; for (const k in e) { const v = e[k]; if (v === undefined || v === null) continue; if (k === 'res') o.res = v.map(q => [r2(q.x), r2(q.y), r2(q.z), q.n ? [q.n.nx, q.n.ny, q.n.nz, q.n.box === 'ground' ? 0 : q.n.box[6] || 1] : 0]); else if (k === 'g' && v.id) o.g = v.id; else if (k === 'f') o.f = G.flags.indexOf(v); else if (k === 'd' && v.box) o.d = G.doors.indexOf(v); else if (k === 's') continue; else if (k === 'q') o.q = { k: v.k, id: v.id, tier: v.tier }; else if (typeof v === 'object' && v.guns && v.id) o[k] = { $: v.id }; else o[k] = typeof v === 'number' ? r2(v) : v; } return o;
  }
  /* what changed since the last time, or null */
  state() {
    const G = this.G, a = this.a, d = {}; let any = false; const put = (k, v) => { const s = JSON.stringify(v); if (s === undefined || this.was[k] === s) return; this.was[k] = s; d[k] = v; any = true; };
    put('g', { score: G.score, over: G.over, winner: G.winner, out: !!G.out, allOut: !!G.allOut, why: G.why, wave: G.wave, left: G.left, sides: G.sides, rank: G.rank, boss: G.boss ? G.boss.id : 0, by: a.by && a.by.id || 0 });
    if (G.flags) put('flags', G.flags.map(f => [f.own, r2(Math.round(f.cap * 25) / 25)])); if (G.doors) put('doors', G.doors.map(q => q.open ? 1 : 0)); if (G.chests) put('chests', G.chests.reduce((L, c, i) => { if (c.open) L.push(i); return L; }, []));
    if (G.raid) { const r = G.raid; put('raid', { i: r.i, k: r.k, jobs: r.jobs, lives: r.lives, need: r.need, got: r.got, boss: r.boss ? r.boss.id : 0, spots: r.spots.map(s => ({ _k: keyOf(s), x: r4(s.x), y: r4(s.y), z: r4(s.z), p: r2(s.p), done: !!s.done, busy: !!s.busy, fuse: s.fuse > 0 ? r2(Math.ceil(s.fuse * 4) / 4) : 0 })) }); }
    if (G.ring) { const R = G.ring; put('ring', pack({ i: R.i, go: R.go, x0: R.go ? R.x0 : R.x, z0: R.go ? R.z0 : R.z, r0: R.go ? R.r0 : R.r, nx: R.nx, nz: R.nz, nr: R.nr })); put('plane', pack({ dx: G.plane.dx, dz: G.plane.dz, y: G.plane.y })); }
    if (G.night) put('exfil', G.exfil ? { _k: keyOf(G.exfil), x: r4(G.exfil.x), y: r4(G.exfil.y), z: r4(G.exfil.z), p: r2(G.exfil.p), on: !!G.exfil.on } : 0);
    for (const k in LISTS) { if (!G[k]) continue; const had = this.keys[k] || (this.keys[k] = new Set()), now = new Set(), add = []; for (const q of G[k]) { if (q.t <= 0) continue; const id = keyOf(q); now.add(id); if (!had.has(id)) add.push(Object.assign(LISTS[k](q), { _k: id })); } const gone = [...had].filter(id => !now.has(id)); if (add.length || gone.length) { d[k] = { add, gone }; any = true; this.keys[k] = now; } }
    const C = []; for (const b of G.actors) { const c = this.card(b), s = JSON.stringify(c); if (this.cards.get(b.id) === s) continue; this.cards.set(b.id, s); c.id = b.id; C.push(c); } if (C.length) { d.cards = C; any = true; }
    for (const k of MINE) { const s = JSON.stringify(a[k] === undefined ? null : a[k]); if (this.mine[k] === s) continue; this.mine[k] = s; (d.mine = d.mine || {})[k] = a[k] === undefined ? null : a[k]; any = true; }
    return any ? d : null;
  }
  /* everything that moves, as small as it goes */
  world() {
    const G = this.G, a = this.a, R = G.ring, p = G.plane, own = OWN.map(k => { const v = a[k]; return Array.isArray(v) ? v : v && typeof v === 'object' ? pack(v) : r4(v); });
    const L = this.light.slice(-24); this.light = []; const head = te.encode(JSON.stringify({ t: r4(G.t), k: this.ack, e: a.ep || 0, y: r4(a.yaw), p: r4(a.pitch), o: own, c: [G.clock, G.wait, G.rest, G.dbl, G.insta, G.raid ? G.raid.rest : 0, G.raid ? G.raid.T : 0, R ? R.t : 0, p ? p.x : 0, p ? p.z : 0, p ? p.d : 0, G.exfil ? G.exfil.t : 0].map(v => v === undefined ? 0 : r2(v)), n: G.nades.map(n => [keyOf(n), r2(n.x), r2(n.y), r2(n.z), n.by.id]), g: G.globs && G.globs.length ? G.globs.map(n => [keyOf(n), r2(n.x), r2(n.y), r2(n.z)]) : undefined, l: L.length ? L : undefined }));
    const N = G.actors.length, buf = new ArrayBuffer(4 + head.length + N * 28), u = new Uint8Array(buf), v = new DataView(buf); v.setUint16(0, head.length); v.setUint16(2, N); u.set(head, 4); let o = 4 + head.length; const i16 = q => { v.setInt16(o, clamp(Math.round(q), -32767, 32767)); o += 2; }, i8 = q => { v.setInt8(o, clamp(Math.round(q), -127, 127)); o++; }, u8 = q => { v.setUint8(o, clamp(Math.round(q) || 0, 0, 255)); o++; };
    for (const b of G.actors) { v.setUint16(o, b.id & 65535); o += 2; i16(b.x * 200); i16(b.y * 200); i16(b.z * 200); i16(wrap(b.yaw) * 1e4); i8(b.pitch * 80); i8(b.vx * 6); i8(b.vz * 6); u8(b.h * 100); u8(b.ads * 255); v.setUint16(o, (b.alive ? 1 : 0) | (b.ground ? 2 : 0) | (b.sprint ? 4 : 0) | (b.crouch ? 8 : 0) | (b.prone ? 16 : 0) | (b.slideT > 0 ? 32 : 0) | (b.armed ? 64 : 0) | (b.safe > 0 ? 128 : 0) | Math.max(0, AIR.indexOf(b.air || null)) << 8 | (b.droneT > 0 ? 1024 : 0)); o += 2; u8(b.fireT * 20); u8(b.relT > 0 ? b.relT / (b.relM || 1) * 255 : 0); u8(b.meleeT * 250); u8(b.deadT * 25); i8((b.deadDir || 0) * 40); u8(b.rise * 200); u8(b.wind * 200); u8(b.fuse * 200); u8(b.gi); v.setUint16(o, clamp(Math.ceil(b.hp), 0, 65535)); o += 2; }
    return buf;
  }
}

/* ---------- guest ---------- */
/* a match that looks like Game to the picture and the screen display, but follows the host */
function mirror(d, world, send) {
  const G = Object.create(P), M0 = MODES[d.mode], M = d.limit && d.limit !== M0.limit ? SIM.big(M0, d.limit) : M0, night = d.mode === 'night'; Object.assign(G, { world, map: world.map, mode: d.mode, M, diffId: d.diff, D: DIFF[d.diff], t: d.t, clock: M.time, actors: [], nades: [], ev: [], score: [0, 0], over: false, shells: [], drops: [], loot: [], zones: [], wait: 1, night, ffa: !M.teams, duo: d.duo, rank: {}, left: 0, sides: 0 });
  const byId = new Map(), S = []; let mute = false, vt = null, off = null, now = 0, jit = .01, seq = 0, pend = [], sentN = 0, sT = 0, ep = 0, last = -1, late = [], had = false;
  const mk = c => { const a = P.add.call(G, Object.assign({ kind: 'op', da: 0 }, c)); G.actors.pop(); byId.set(a.id, a); return a; };
  G.players = d.players.map(mk); G.actors = G.players.slice(); const me = G.me = G.players[d.me]; for (const p of G.players) { p.np = {}; p.cash = 0; p.forge = 0; }
  if (d.mode === 'hold') G.flags = G.map.flags.map((f, i) => ({ x: f[0], z: f[1], y: world.nodes[world.near(f[0], 0, f[1])].y, own: -1, cap: 0, id: 'ABC'[i] }));
  if (G.map.doors) world.lock(night ? G.map.doors : []);
  if (night) { Object.assign(G, { wave: 0, rest: 5, dbl: 0, insta: 0, globs: [], pools: [], rings: [], exfil: null, boss: null }); G.stations = G.map.stations.map(s => ({ id: s[0], x: s[1], z: s[2] })); G.doors = (G.map.doors || []).map(q => ({ box: q.box, cost: q.cost, name: q.name, x: (q.box[0] + q.box[3]) / 2, z: (q.box[2] + q.box[5]) / 2, open: false })); }
  if (d.mode === 'raid') G.raid = { i: -1, jobs: [0, 0, 0, 0, 0], lives: 0, rest: 1, spots: [], need: 0, got: 0, T: 0, boss: null };
  if (d.mode === 'royale') { G.ring = { x: 0, z: 0, r: 112, x0: 0, z0: 0, r0: 112, nx: 0, nz: 0, nr: 52, i: 0, go: false, t: 60 }; G.plane = { x: 0, y: 88, z: 0, dx: 1, dz: 0, d: 0 }; G.supply = []; G.chests = G.map.chests.map(c => ({ x: c[0], y: c[1], z: c[2], open: false })); }
  /* the host decides about these */
  for (const k of ['hurt', 'kill', 'blast', 'flash', 'streak', 'buy', 'finish', 'place', 'earn', 'cash']) G[k] = () => {};
  G.emit = (t, o) => { if (!mute && PRED.has(t) && o.a === me) G.ev.push(Object.assign({ t }, o)); };
  G.err = [0, 0, 0]; G.net = { get rtt() { return 0; }, get delay() { return delay(); }, get pend() { return pend.length; }, get vt() { return vt; } };
  const delay = () => clamp(.045 + jit * 2.5, .06, .25);

  /* one step of my own player */
  const act = (dt, live) => { const n = G.nades.length; G.act(me, dt, live); G.nades.length = n; if (me.air || me.mantle) return; for (const b of G.actors) { if (b === me || !b.alive || b.air || Math.abs(b.y - me.y) > 1.6) continue; const dx = b.x - me.x, dz = b.z - me.z, q = hyp(dx, dz), m = b.brute ? .95 : .62; if (q < m && q > .001) { const s = (m - q) * .5 * Math.min(1, dt * 14); me.x -= dx / q * s; me.z -= dz / q * s; } } };
  const replay = () => { if (!pend.length || G.wait > 0) return; const keep = { i: me.i, yaw: me.yaw, pitch: me.pitch, rp: me.rp, ry: me.ry, mag: me.mag, magT: me.magT }; mute = true; for (const r of pend) { me.i = openIn(r); me.yaw = r[8]; me.pitch = r[9]; me.rp = r[10]; me.ry = r[11]; act(r[1], !G.over); if (!me.alive) break; } mute = false; Object.assign(me, keep); };

  const show = (a, b, q) => { /* b: newest known, a: the one before it */ const o = byId.get(b.id); if (!o || o === me) return; const far = !a || hyp(a.x - b.x, a.z - b.z) > 3 || !!a.alive !== !!b.alive; const k = far ? 1 : q, u = far ? b : a, f = (m) => u[m] + (b[m] - u[m]) * k;
    o.x = f('x'); o.y = f('y'); o.z = f('z'); o.vx = f('vx'); o.vz = f('vz'); o.h = f('h'); o.ads = f('ads'); o.pitch = f('pitch'); o.yaw = u.yaw + wrap(b.yaw - u.yaw) * k; o.alive = b.alive; o.ground = b.ground; o.sprint = b.sprint; o.crouch = b.crouch; o.prone = b.prone; o.slideT = b.slide ? .3 : 0; o.armed = b.armed; o.safe = b.safe ? .4 : 0; o.air = b.air; o.fireT = b.fireT; o.relM = 1; o.relT = b.relT; o.meleeT = b.meleeT; o.deadT = b.alive ? 0 : f('deadT'); o.deadDir = b.deadDir; o.rise = b.rise; o.wind = b.wind; o.fuse = b.fuse; o.gi = Math.min(b.gi, o.guns.length - 1); o.hp = b.hp; o.droneT = b.drone ? 1 : 0; if (b.over) { o.x += b.vx * b.over; o.z += b.vz * b.over; } };
  const people = dt => {
    if (!S.length) return; let k = S.length - 1; while (k > 0 && S[k].t > vt) k--; const A = S[k], B = S[k + 1] || A, q = B.t > A.t ? clamp((vt - A.t) / (B.t - A.t), 0, 1) : 1, over = B === A ? clamp(vt - A.t, 0, .12) : 0; while (S.length > 2 && S[1].t < vt - .3) S.shift();
    const L = []; for (const id of B.ids) { const b = B.m.get(id), o = byId.get(id); if (!o) continue; b.over = over; show(A.m.get(id), b, q); L.push(o); } if (!L.includes(me)) L.push(me); G.actors = L;
    for (const o of L) if (o !== me && o.droneT > 0) { o.da = (o.da || 0) + dt * .8; o.dp = [o.x + Math.cos(o.da) * 1.6, o.y + 2.7 + Math.sin(G.t * 2) * .12, o.z + Math.sin(o.da) * 1.6]; }
    const things = (key, a, b) => { const old = G[key], out = []; for (const n of b || []) { const p = (a || []).find(c => c[0] === n[0]) || n, o = old.find(c => c._k === n[0]) || { _k: n[0], t: 9 }; o.x = p[1] + (n[1] - p[1]) * q; o.y = p[2] + (n[2] - p[2]) * q; o.z = p[3] + (n[3] - p[3]) * q; if (n[4]) o.by = byId.get(n[4]) || me; out.push(o); } G[key] = out; }; things('nades', A.n, B.n); if (G.globs) things('globs', A.g, B.g);
  };
  /* clocks and circles run by themselves between two messages */
  const drift = dt => {
    if (G.wait > 0) G.wait -= dt; else if (!G.over && G.clock > 0) G.clock -= dt; if (G.over) G.overT = (G.overT || 0) + dt; for (const k of ['rest', 'dbl', 'insta']) if (G[k] > 0) G[k] = Math.max(.001, G[k] - dt); if (G.exfil) G.exfil.t -= dt; if (G.raid) { if (G.raid.rest > 0) G.raid.rest = Math.max(.001, G.raid.rest - dt); G.raid.T -= dt; }
    for (const q of G.loot) { if (q.t < 1e8) q.t = Math.max(.05, q.t - dt); if (q.h > 0) q.h = Math.max(0, q.h - dt * 9); } for (const q of G.drops) q.t = Math.max(.05, q.t - dt); if (night) { for (const q of G.pools) q.t = Math.max(.02, q.t - dt); for (const q of G.rings) q.r += 8.5 * dt; }
    if (G.ring) { const R = G.ring; R.t -= dt; if (R.go) { const k = clamp(1 - R.t / RING[R.i].move, 0, 1); R.x = R.x0 + (R.nx - R.x0) * k; R.z = R.z0 + (R.nz - R.z0) * k; R.r = R.r0 + (R.nr - R.r0) * k; } else { R.x = R.x0; R.z = R.z0; R.r = R.r0; } if (G.plane.d < 260) { G.plane.x += G.plane.dx * 26 * dt; G.plane.z += G.plane.dz * 26 * dt; G.plane.d += 26 * dt; } for (const s of G.supply) if (s.h > 0) s.h = Math.max(0, s.h - dt * 7); }
  };
  G.step = dt => {
    if (!had) return; now += dt; world.used = 0; const want = now + off - delay(); if (vt === null || Math.abs(want - vt) > .4) vt = want; else vt += dt + clamp((want - vt) * .1, -dt * .5, dt * .5); G.t = vt; drift(dt); people(dt);
    if (me.alive) { const r = packIn(++seq, dt, me, vt, ep); pend.push(r); if (pend.length > 90) pend.shift(); if (G.wait > 0) quiet(me.i); else act(dt, !G.over); quiet(me.i); } else { quiet(me.i); me.deadT += dt; if (me.resp < 1e6) me.resp -= dt; if (me.back > 0) me.back = Math.max(.01, me.back - dt); }
    for (let k = 0; k < 3; k++) G.err[k] *= Math.exp(-12 * dt);
    if (late.length) { const L = late; late = []; for (const [t, e] of L) if (t <= vt) G.ev.push(e); else late.push([t, e]); }
    sT += dt; if (sT >= .024 && pend.length) { sT = 0; sentN++; send(te.encode(JSON.stringify(pend.slice(-40)))); }
  };
  const event = e => { const o = {}; for (const k in e) { const v = e[k]; if (v && v.$) { o[k] = byId.get(v.$); if (!o[k]) return null; } else if (k === 'g') o.g = GUNS[v]; else if (k === 'f') o.f = G.flags[v]; else if (k === 'd' && G.doors && e.t === 'door') o.d = G.doors[v]; else if (k === 'res') o.res = v.map(q => ({ x: q[0], y: q[1], z: q[2], n: q[3] ? { nx: q[3][0], ny: q[3][1], nz: q[3][2], box: q[3][3] === 0 ? 'ground' : [0, 0, 0, 0, 0, 0, q[3][3]] } : null })); else o[k] = v; } return o; };
  const events = (t, L) => { for (const e of L) { const o = event(e); if (!o) continue; if (o.a === me || o.by === me || vt === null || t <= vt) G.ev.push(o); else late.push([t, o]); } };
  G.events = d => { events(d.t, d.L); /* a paused phone keeps listening: forget old small things */ if (G.ev.length > 400) G.ev = G.ev.filter(e => !LIGHT.has(e.t)); if (late.length > 400) late.splice(0, 200); };
  /* bytes from the host */
  G.world_ = buf => {
    if (!(buf instanceof ArrayBuffer)) buf = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); const v = new DataView(buf), hl = v.getUint16(0), N = v.getUint16(2), h = JSON.parse(td.decode(new Uint8Array(buf, 4, hl))); if (h.l) events(h.t, h.l); if (h.t <= last) return; last = h.t; let o = 4 + hl; const s = { t: h.t, m: new Map(), ids: [], n: h.n, g: h.g };
    for (let k = 0; k < N; k++, o += 28) { const f = v.getUint16(o + 15), id = v.getUint16(o); s.ids.push(id); s.m.set(id, { id, x: v.getInt16(o + 2) / 200, y: v.getInt16(o + 4) / 200, z: v.getInt16(o + 6) / 200, yaw: v.getInt16(o + 8) / 1e4, pitch: v.getInt8(o + 10) / 80, vx: v.getInt8(o + 11) / 6, vz: v.getInt8(o + 12) / 6, h: v.getUint8(o + 13) / 100, ads: v.getUint8(o + 14) / 255, alive: !!(f & 1), ground: !!(f & 2), sprint: !!(f & 4), crouch: !!(f & 8), prone: !!(f & 16), slide: !!(f & 32), armed: !!(f & 64), safe: !!(f & 128), air: AIR[f >> 8 & 3], drone: !!(f & 1024), fireT: v.getUint8(o + 17) / 20, relT: v.getUint8(o + 18) / 255, meleeT: v.getUint8(o + 19) / 250, deadT: v.getUint8(o + 20) / 25, deadDir: v.getInt8(o + 21) / 40, rise: v.getUint8(o + 22) / 200, wind: v.getUint8(o + 23) / 200, fuse: v.getUint8(o + 24) / 200, gi: v.getUint8(o + 25), hp: v.getUint16(o + 26) }); }
    if (S.length > 90) S.splice(0, 60); S.push(s); const smp = h.t - now; if (off === null || smp > off) { if (off !== null) jit += (Math.min(.1, smp - off) - jit) * .1; off = smp; } else { jit += (Math.min(.1, off - smp) - jit) * .05; off += (smp - off) * .02; }
    const c = h.c; if (Math.abs(G.clock - c[0]) > .3) G.clock = c[0]; if (Math.abs(G.wait - c[1]) > .15 || c[1] <= 0) G.wait = c[1]; if (night) { G.rest = c[2]; G.dbl = c[3]; G.insta = c[4]; if (G.exfil) G.exfil.t = c[11]; } if (G.raid) { G.raid.rest = c[5]; G.raid.T = c[6]; } if (G.ring) { G.ring.t = c[7]; if (me.air === 'plane' ? Math.abs(G.plane.d - c[10]) > 6 : true) { G.plane.x = c[8]; G.plane.z = c[9]; G.plane.d = c[10]; } }
    /* my own player: take the host's word, then play again what it has not seen yet */
    const x = me.x, y = me.y, z = me.z, was = me.alive; pend = pend.filter(r => r[0] > h.k); OWN.forEach((k, i) => { me[k] = h.o[i]; }); if (h.e !== ep || !had) { ep = h.e; me.yaw = h.y; me.pitch = h.p; me.rp = me.ry = 0; pend = []; G.err = [0, 0, 0]; } else if (me.alive) { replay(); const e = [x - me.x, y - me.y, z - me.z]; if (was && hyp(...e) < 1.5) G.err = G.err.map((q, i) => clamp(q + e[i], -1.5, 1.5)); else G.err = [0, 0, 0]; } else pend = []; had = true;
  };
  G.fresh = () => { off = null; vt = null; S.length = 0; late = []; };
  /* changes that must not get lost */
  G.apply = d => {
    if (d.cards) for (const c of d.cards) { const a = byId.get(c.id) || mk(c); for (const k of CARD) if (k !== 'guns' || a !== me) a[k] = c[k]; } if (d.mine) Object.assign(me, d.mine); if (!me.np) me.np = {}; if (!me.have) me.have = []; if (!me.camo) me.camo = {};
    if (d.g) { const { boss, by, ...g } = d.g; Object.assign(G, g); if (g.winner === undefined) delete G.winner; G.boss = boss ? byId.get(boss) || null : null; me.by = by ? byId.get(by) || null : null; } if (d.flags) d.flags.forEach((f, i) => { G.flags[i].own = f[0]; G.flags[i].cap = f[1]; });
    if (d.doors) { let ch = false; d.doors.forEach((o, i) => { if (!!o !== G.doors[i].open) { G.doors[i].open = !!o; ch = true; } }); if (ch) world.lock(G.doors); } if (d.chests) for (const i of d.chests) G.chests[i].open = true;
    if (d.raid) { const r = G.raid, old = r.spots; Object.assign(r, d.raid); r.boss = d.raid.boss ? byId.get(d.raid.boss) || null : null; r.spots = d.raid.spots.map(s => Object.assign(old.find(q => q._k === s._k) || {}, s)); } if (d.ring) Object.assign(G.ring, d.ring); if (d.plane) Object.assign(G.plane, d.plane); if (d.exfil !== undefined) G.exfil = d.exfil ? Object.assign(G.exfil && G.exfil._k === d.exfil._k ? G.exfil : { t: 75 }, d.exfil) : null;
    for (const k in LISTS) if (d[k]) { const { add, gone } = d[k]; if (gone.length) { const X = new Set(gone); G[k] = G[k].filter(q => { if (!X.has(q._k)) return true; q.t = 0; return false; }); } if (add.length) { const have = new Set(G[k].map(q => q._k)); G[k] = G[k].concat(add.filter(q => !have.has(q._k)).map(q => { for (const n in q) if (q[n] === null) delete q[n]; return q; })); } }
  };
  return G;
}
root.SYNC = { VERSION, Host, mirror };
if (typeof module !== 'undefined') module.exports = root.SYNC;
})(typeof window !== 'undefined' ? window : globalThis);
