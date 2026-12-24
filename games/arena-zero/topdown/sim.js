/* Arena Zero: game rules only. No drawing, no DOM, so it also runs in Node for balance tests. */
(function (root) {
'use strict';
const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hyp = Math.hypot;
const wrap = a => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };
const turn = (a, b, m) => { const d = wrap(b - a); return Math.abs(d) <= m ? b : a + Math.sign(d) * m; };
const mirror = (list, w, h) => list.concat(list.map(r => [w - r[0] - r[2], h - r[1] - r[3], r[2], r[3]]));

/* ---------- weapons ----------
   fall: [full damage until, minimum from, minimum multiplier]. hold = distance bots like. */
const WEAPONS = {
  warden:   { name: 'Warden',   type: 'Assault rifle', desc: 'Steady at every range.', dmg: 17, cd: .115, mag: 30, reload: 1.6, speed: 1050, range: 620, fall: [260, 520, .7], spread: .025, bloom: .016, bloomMax: .13, move: 1, hold: 220, len: 21 },
  kestrel:  { name: 'Kestrel',  type: 'Submachine gun', desc: 'Shreds up close. Run with it.', dmg: 13.5, cd: .066, mag: 34, reload: 1.3, speed: 950, range: 420, fall: [140, 300, .45], spread: .06, bloom: .012, bloomMax: .17, move: 1.1, hold: 120, len: 15 },
  bastion:  { name: 'Bastion',  type: 'Shotgun', desc: 'One blast at arm\'s length.', dmg: 16, cd: .6, mag: 6, reload: 1.5, speed: 1000, range: 300, fall: [110, 250, .3], spread: .17, bloom: 0, bloomMax: 0, pellets: 8, move: 1.12, hold: 75, len: 19, heavy: 1 },
  wasp:     { name: 'Wasp',     type: 'Burst rifle', desc: 'Three-round bursts. Lead your target.', dmg: 19, cd: .44, burst: 3, gap: .055, mag: 27, reload: 1.6, speed: 1200, range: 680, fall: [330, 600, .75], spread: .016, bloom: .012, bloomMax: .07, move: 1, hold: 250, len: 23 },
  verdict:  { name: 'Verdict',  type: 'Revolver', desc: 'Six heavy rounds. Make them count.', dmg: 45, cd: .39, mag: 6, reload: 1.35, speed: 1250, range: 560, fall: [230, 460, .6], spread: .012, bloom: .05, bloomMax: .12, move: 1.07, hold: 200, len: 13, heavy: 1 },
  meridian: { name: 'Meridian', type: 'Marksman rifle', desc: 'Huge damage. Punishes a miss.', dmg: 78, cd: 1.08, mag: 5, reload: 2, speed: 2100, range: 1100, fall: [1100, 1200, 1], spread: .002, bloom: 0, bloomMax: 0, move: .93, hold: 330, len: 31, heavy: 1, sight: 1, pierce: 1 },
  prism:    { name: 'Prism',    type: 'Ricochet rifle', desc: 'Rounds bounce off walls three times.', dmg: 24, cd: .17, mag: 20, reload: 1.5, speed: 760, range: 900, fall: [900, 1000, 1], spread: .02, bloom: .01, bloomMax: .08, bounce: 3, move: 1, hold: 210, len: 20 },
  anvil:    { name: 'Anvil',    type: 'Machine gun', desc: 'Slow to start, hard to stop.', dmg: 19, cd: .08, mag: 80, reload: 2.6, speed: 1000, range: 640, fall: [280, 560, .7], spread: .05, bloom: -.0015, bloomMax: 0, spin: .2, move: .88, hold: 230, len: 25 },
  comet:    { name: 'Comet',    type: 'Launcher', desc: 'Slow rockets, big blast.', dmg: 34, blast: 70, blastR: 84, cd: .85, mag: 4, reload: 1.9, speed: 520, range: 700, fall: [700, 800, 1], spread: .01, bloom: 0, bloomMax: 0, move: .94, hold: 240, len: 26, heavy: 1 },
  edge:     { name: 'Edge',     type: 'Blade', desc: 'No bullets. No mercy.', melee: 1, dmg: 105, cd: .45, mag: 1, reload: 0, speed: 0, range: 50, fall: [99, 100, 1], spread: 0, bloom: 0, bloomMax: 0, move: 1.2, hold: 20, len: 14 },
};
for (const k in WEAPONS) WEAPONS[k].id = k;
const GUNS = ['warden', 'kestrel', 'bastion', 'wasp', 'verdict', 'meridian', 'prism', 'anvil', 'comet'];
const LADDER = ['warden', 'kestrel', 'wasp', 'bastion', 'prism', 'anvil', 'verdict', 'comet', 'meridian', 'edge'];

const GADGETS = {
  frag:  { name: 'Frag',  desc: 'Thrown over walls. Big blast.', cd: 9 },
  stim:  { name: 'Stim',  desc: 'Heal 60 health right away.', cd: 14 },
  mine:  { name: 'Mine',  desc: 'Drop it and lure them in.', cd: 9 },
  dome:  { name: 'Dome',  desc: 'A bubble that stops enemy bullets.', cd: 14 },
  pulse: { name: 'Pulse', desc: 'Jams and slows nearby enemies.', cd: 13 },
};
const PERKS = {
  quick:  { name: 'Quick Hands',  desc: 'Reload 30% faster.', f: s => s.reload *= .7 },
  light:  { name: 'Light Step',   desc: 'Move 10% faster.', f: s => s.speed *= 1.1 },
  plated: { name: 'Plated',       desc: '+25 health.', f: s => s.hp += 25 },
  barrel: { name: 'Long Barrel',  desc: 'More range, tighter aim.', f: s => { s.range *= 1.3; s.spread *= .65; } },
  drum:   { name: 'Deep Magazine', desc: '+35% ammo per magazine.', f: s => s.mag *= 1.35 },
  thrower:{ name: 'Tinkerer',     desc: 'Gadget recharges 35% faster.', f: s => s.gadCd *= .65 },
};
/* Upgrades picked between waves and duel rounds. solo: 1 = not offered in duels. */
const MODS = {
  hollow:   { name: 'Hollow Points', desc: '+20% damage', max: 4, f: s => s.dmg *= 1.2 },
  rapid:    { name: 'Hair Trigger',  desc: '+18% fire rate', max: 4, f: s => s.rate *= 1.18 },
  drum:     { name: 'Deep Magazine', desc: '+40% ammo per magazine', max: 3, f: s => s.mag *= 1.4 },
  quick:    { name: 'Quick Hands',   desc: 'Reload 30% faster', max: 3, f: s => s.reload *= .7 },
  plates:   { name: 'Armor Plates',  desc: '+30 maximum health', max: 4, f: s => s.hp += 30 },
  leech:    { name: 'Adrenaline',    desc: 'Heal 10 on every kill', max: 3, solo: 1, f: s => s.leech += 10 },
  drain:    { name: 'Siphon Rounds', desc: 'Heal for 12% of damage dealt', max: 2, f: s => s.drain += .12 },
  bouncer:  { name: 'Bouncer',       desc: 'Bullets bounce one more time', max: 3, f: s => s.bounce += 1 },
  pierce:   { name: 'Punch Through', desc: 'Bullets pass through one enemy', max: 2, solo: 1, f: s => s.pierce += 1 },
  split:    { name: 'Split Shot',    desc: '+1 bullet per shot, 22% less damage each', max: 2, f: s => { s.shots += 1; s.dmg *= .78; } },
  swift:    { name: 'Light Step',    desc: 'Move 12% faster', max: 3, f: s => s.speed *= 1.12 },
  blink:    { name: 'Coiled Spring', desc: 'Dash recharges 35% faster', max: 2, f: s => s.dashCd *= .65 },
  wake:     { name: 'Blast Dash',    desc: 'Dashing leaves an explosion behind', max: 2, f: s => s.wake += 1 },
  volatile: { name: 'Volatile',      desc: 'Enemies explode when they die', max: 2, solo: 1, f: s => s.volatile += 1 },
  cryo:     { name: 'Cryo Rounds',   desc: 'Hits slow enemies', max: 1, f: s => s.cryo += 1 },
  ember:    { name: 'Ember Rounds',  desc: 'Hits burn for a further 30%', max: 2, f: s => s.ember += .3 },
  drone:    { name: 'Wingman',       desc: 'A drone circles you and shoots', max: 3, solo: 1, f: s => s.drone += 1 },
  second:   { name: 'Second Wind',   desc: 'Survive one deadly hit', max: 1, solo: 1, f: s => s.second += 1 },
  last:     { name: 'Last Word',     desc: 'Last quarter of the magazine hits 60% harder', max: 2, f: s => s.last += .6 },
  tinker:   { name: 'Tinkerer',      desc: 'Gadget recharges 35% faster', max: 3, f: s => s.gadCd *= .65 },
  barrel:   { name: 'Long Barrel',   desc: 'More range, tighter aim', max: 2, f: s => { s.range *= 1.3; s.spread *= .6; } },
};
const baseStats = () => ({ dmg: 1, rate: 1, mag: 1, reload: 1, hp: 0, speed: 1, bounce: 0, pierce: 0, shots: 0, dashCd: 1, gadCd: 1, range: 1, spread: 1, leech: 0, drain: 0, wake: 0, volatile: 0, cryo: 0, ember: 0, drone: 0, second: 0, last: 0 });

/* ---------- maps ---------- */
const DUEL_MAPS = [
  { name: 'Crossfire', half: [[50, 430, 90, 22], [298, 392, 22, 90], [170, 476, 80, 20]], mid: [[155, 285, 110, 30]], cans: [[80, 330]] },
  { name: 'Pillars',   half: [[70, 356, 38, 38], [190, 440, 40, 38], [312, 356, 38, 38]], mid: [[190, 281, 40, 38]], cans: [[30, 440]] },
  { name: 'Zigzag',    half: [[0, 380, 220, 22], [182, 474, 60, 24]], mid: [[180, 289, 60, 22]], cans: [[330, 440]] },
  { name: 'Vault',     half: [[110, 312, 22, 78], [288, 312, 22, 78], [165, 410, 90, 20], [36, 474, 60, 22], [324, 474, 60, 22]], mid: [], cans: [[210, 340]] },
  { name: 'Lanes',     half: [[130, 340, 20, 130], [270, 340, 20, 130], [180, 504, 60, 20]], mid: [[175, 290, 70, 20]], cans: [[62, 400]] },
].map(m => ({ name: m.name, w: 420, h: 600, walls: mirror(m.half, 420, 600).concat(m.mid), cans: m.cans.concat(m.cans.map(c => [420 - c[0], 600 - c[1]])), spawns: [[210, 555], [210, 45], [50, 545], [370, 55], [370, 545], [50, 55], [30, 300], [390, 300]] }));
const BIG_MAPS = [
  { name: 'Atrium', theme: 'paper', half: [[150, 150, 180, 34], [150, 150, 34, 150], [450, 120, 34, 160], [640, 200, 200, 34], [300, 380, 34, 150], [470, 400, 150, 34], [760, 380, 90, 90], [90, 480, 110, 34], [560, 540, 34, 60]], cans: [[400, 330], [250, 250], [700, 560]] },
  { name: 'Foundry', theme: 'sage', half: [[120, 120, 90, 90], [330, 160, 220, 34], [700, 120, 34, 190], [850, 230, 80, 34], [180, 330, 34, 200], [340, 330, 120, 80], [580, 380, 34, 170], [740, 440, 130, 34], [360, 540, 130, 34]], cans: [[270, 270], [660, 340], [90, 420]] },
  { name: 'Switchyard', theme: 'night', half: [[100, 140, 300, 34], [520, 90, 34, 190], [660, 150, 60, 60], [820, 150, 60, 60], [240, 270, 60, 60], [90, 380, 230, 34], [430, 360, 34, 180], [580, 390, 250, 34], [200, 540, 120, 34], [900, 480, 34, 100]], cans: [[600, 330], [380, 250], [770, 520]] },
].map(m => ({ name: m.name, theme: m.theme, w: 1000, h: 1300, walls: mirror(m.half, 1000, 1300), cans: m.cans.concat(m.cans.map(c => [1000 - c[0], 1300 - c[1]])),
  spawns: [[60, 60], [940, 60], [60, 1240], [940, 1240], [500, 50], [500, 1250], [50, 650], [950, 650], [500, 650]] }));

const DIFF = {
  recruit: { name: 'Recruit', desc: 'A fair fight', dmg: .6, hp: .85, count: .8, react: 1.35, bspeed: .9, regen: 1, bot: { react: .55, err: .27, dodge: .1, pause: .55, dmg: .7, move: .92 } },
  veteran: { name: 'Veteran', desc: 'No free mistakes', dmg: .8, hp: 1, count: 1, react: 1.1, bspeed: 1, regen: 1, bot: { react: .32, err: .15, dodge: .35, pause: .28, dmg: .9, move: 1 } },
  zero:    { name: 'Zero', desc: 'Brutal. Health never regenerates.', dmg: 1, hp: 1.05, count: 1.1, react: .78, bspeed: 1.2, regen: 0, bot: { react: .17, err: .07, dodge: .75, pause: .1, dmg: 1, move: 1.05 } },
};

const KINDS = {
  grunt:  { name: 'Trooper', hp: 46, r: 13, speed: 105, pts: 100, hold: 230 },
  rusher: { name: 'Lunger',  hp: 36, r: 12, speed: 188, pts: 120, hold: 0 },
  sniper: { name: 'Lookout', hp: 40, r: 12, speed: 80,  pts: 180, hold: 420 },
  shield: { name: 'Bulwark', hp: 80, r: 15, speed: 88,  pts: 200, hold: 120 },
  gunner: { name: 'Hammer',  hp: 150, r: 18, speed: 66, pts: 300, hold: 250 },
  bomber: { name: 'Lobber',  hp: 54, r: 14, speed: 90,  pts: 180, hold: 300 },
  boss1:  { name: 'The Overseer', hp: 1150, r: 34, speed: 75, pts: 2500, boss: 1, moves: ['ring', 'fan', 'charge', 'mortar', 'summon'] },
  boss2:  { name: 'Zero',         hp: 2300, r: 32, speed: 105, pts: 5000, boss: 2, moves: ['spiral', 'charge', 'fan', 'mortar', 'ring', 'summon'] },
};
const WAVES = [
  { grunt: 6 }, { grunt: 6, rusher: 4 }, { grunt: 6, sniper: 2, rusher: 5 }, { grunt: 7, rusher: 6, bomber: 3 }, { boss1: 1, grunt: 3 },
  { grunt: 8, shield: 3, rusher: 6 }, { grunt: 8, sniper: 3, bomber: 3, rusher: 6 }, { gunner: 3, shield: 3, grunt: 8, rusher: 6 },
  { gunner: 3, sniper: 3, rusher: 10, bomber: 3, grunt: 8 }, { boss2: 1, grunt: 3 },
];

/* ---------- world ---------- */
let UID = 1;
class World {
  constructor(map, diff) {
    this.map = map; this.w = map.w; this.h = map.h; this.walls = map.walls;
    this.diffId = diff || 'veteran'; this.diff = DIFF[this.diffId];
    this.t = 0; this.agents = []; this.bullets = []; this.nades = []; this.mines = []; this.domes = []; this.zones = [];
    this.cans = map.cans.map(c => ({ x: c[0], y: c[1], r: 11, hp: 30 }));
    this.ev = []; this.zeroT = 0; this.zeroBy = null; this.fields = new Map(); this.ring = null; this.over = false;
    this.buildGrid();
  }
  emit(t, o) { if (this.ev.length < 400) this.ev.push(Object.assign({ t }, o)); }

  /* geometry */
  inWall(x, y, r) {
    if (x < r || y < r || x > this.w - r || y > this.h - r) return true;
    for (const b of this.walls) { const dx = x - clamp(x, b[0], b[0] + b[2]), dy = y - clamp(y, b[1], b[1] + b[3]); if (dx * dx + dy * dy < r * r) return true; }
    return false;
  }
  /* first wall hit along a segment: {t, nx, ny} or null */
  cast(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0; let best = null;
    const test = (t, nx, ny) => { if (t >= 0 && t <= 1 && (!best || t < best.t)) best = { t, nx, ny }; };
    if (x1 < 0 && dx < 0) test(-x0 / dx, 1, 0); if (x1 > this.w && dx > 0) test((this.w - x0) / dx, -1, 0);
    if (y1 < 0 && dy < 0) test(-y0 / dy, 0, 1); if (y1 > this.h && dy > 0) test((this.h - y0) / dy, 0, -1);
    for (const b of this.walls) {
      let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0;
      if (Math.abs(dx) < 1e-9) { if (x0 < b[0] || x0 > b[0] + b[2]) continue; }
      else { let a = (b[0] - x0) / dx, c = (b[0] + b[2] - x0) / dx; if (a > c) { const q = a; a = c; c = q; } if (a > t0) { t0 = a; nx = -Math.sign(dx); ny = 0; } t1 = Math.min(t1, c); }
      if (Math.abs(dy) < 1e-9) { if (y0 < b[1] || y0 > b[1] + b[3]) continue; }
      else { let a = (b[1] - y0) / dy, c = (b[1] + b[3] - y0) / dy; if (a > c) { const q = a; a = c; c = q; } if (a > t0) { t0 = a; nx = 0; ny = -Math.sign(dy); } t1 = Math.min(t1, c); }
      if (t0 <= t1 && t1 >= 0 && t0 >= 0) test(t0, nx, ny);
    }
    return best;
  }
  los(a, b) { return !this.cast(a.x, a.y, b.x, b.y); }
  wide(a, b, r) { const d = hyp(b.x - a.x, b.y - a.y) || 1, px = -(b.y - a.y) / d * r, py = (b.x - a.x) / d * r;
    return !this.cast(a.x + px, a.y + py, b.x + px, b.y + py) && !this.cast(a.x - px, a.y - py, b.x - px, b.y - py); }
  slide(o, r) {
    o.x = clamp(o.x, r, this.w - r); o.y = clamp(o.y, r, this.h - r);
    for (let k = 0; k < 2; k++) for (const b of this.walls) {
      const cx = clamp(o.x, b[0], b[0] + b[2]), cy = clamp(o.y, b[1], b[1] + b[3]); let dx = o.x - cx, dy = o.y - cy; const d2 = dx * dx + dy * dy;
      if (d2 >= r * r) continue;
      if (d2 > 1e-6) { const d = Math.sqrt(d2); o.x = cx + dx / d * r; o.y = cy + dy / d * r; }
      else { const l = o.x - b[0], rr = b[0] + b[2] - o.x, t = o.y - b[1], bt = b[1] + b[3] - o.y, m = Math.min(l, rr, t, bt);
        if (m === l) o.x = b[0] - r; else if (m === rr) o.x = b[0] + b[2] + r; else if (m === t) o.y = b[1] - r; else o.y = b[1] + b[3] + r; }
    }
  }
  /* path finding: one distance map per goal cell */
  buildGrid() {
    const C = this.C = 20; this.gw = Math.ceil(this.w / C); this.gh = Math.ceil(this.h / C); this.solid = new Uint8Array(this.gw * this.gh);
    for (let y = 0; y < this.gh; y++) for (let x = 0; x < this.gw; x++) this.solid[y * this.gw + x] = this.inWall(clamp((x + .5) * C, 13, this.w - 13), clamp((y + .5) * C, 13, this.h - 13), 12.5) ? 1 : 0;
  }
  cell(x, y) { return clamp(y / this.C | 0, 0, this.gh - 1) * this.gw + clamp(x / this.C | 0, 0, this.gw - 1); }
  freeCell(x, y) { let c = this.cell(x, y); if (!this.solid[c]) return c; const cx = c % this.gw, cy = c / this.gw | 0;
    for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = cx + i, Y = cy + j; if (X >= 0 && Y >= 0 && X < this.gw && Y < this.gh && !this.solid[Y * this.gw + X]) return Y * this.gw + X; } return c; }
  field(goal) {
    let f = this.fields.get(goal); if (f) return f;
    if (this.fields.size > 60) this.fields.clear();
    f = new Int16Array(this.gw * this.gh).fill(32000); const q = [goal]; f[goal] = 0; const W = this.gw, H = this.gh;
    for (let i = 0; i < q.length; i++) { const c = q[i], x = c % W, y = c / W | 0, d = f[c] + 1;
      if (x > 0 && !this.solid[c - 1] && f[c - 1] > d) { f[c - 1] = d; q.push(c - 1); } if (x < W - 1 && !this.solid[c + 1] && f[c + 1] > d) { f[c + 1] = d; q.push(c + 1); }
      if (y > 0 && !this.solid[c - W] && f[c - W] > d) { f[c - W] = d; q.push(c - W); } if (y < H - 1 && !this.solid[c + W] && f[c + W] > d) { f[c + W] = d; q.push(c + W); } }
    this.fields.set(goal, f); return f;
  }
  steer(a, tx, ty) {
    if (this.wide(a, { x: tx, y: ty }, a.r)) { const d = hyp(tx - a.x, ty - a.y) || 1; return [(tx - a.x) / d, (ty - a.y) / d]; }
    const f = this.field(this.freeCell(tx, ty)), c = this.freeCell(a.x, a.y), W = this.gw; let cx = c % W, cy = c / W | 0;
    /* walk a few cells down the map, then aim at the farthest one in clear view: smoother than cell by cell */
    let gx = cx, gy = cy;
    for (let s = 0; s < 6; s++) { let bx = cx, by = cy, bv = f[cy * W + cx];
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const x = cx + i, y = cy + j; if (x < 0 || y < 0 || x >= W || y >= this.gh) continue; if (i && j && (this.solid[cy * W + x] || this.solid[y * W + cx])) continue; const v = f[y * W + x]; if (v < bv) { bv = v; bx = x; by = y; } }
      if (bx === cx && by === cy) break; cx = bx; cy = by; const p = { x: (cx + .5) * this.C, y: (cy + .5) * this.C }; if (s === 0 || this.wide(a, p, a.r * .9)) { gx = cx; gy = cy; } else break; }
    const px = (gx + .5) * this.C - a.x, py = (gy + .5) * this.C - a.y, d = hyp(px, py) || 1; return [px / d, py / d];
  }

  /* agents */
  add(o) {
    const a = Object.assign({ id: UID++, team: 0, kind: 'op', x: 0, y: 0, r: 13, vx: 0, vy: 0, ang: -PI / 2, baseHp: 100, speed: 165, alive: true, human: false, ai: null, mods: {}, perk: null,
      guns: ['warden'], gi: 0, gadget: 'frag', gadT: 0, dashT: 0, dashCdT: 0, cdT: 0, relT: 0, bloom: 0, spin: 0, burstN: 0, burstT: 0, hurtT: 9, safeT: 0, slowT: 0, jamT: 0, burn: 0, burnBy: null, regen: 22, flash: 0, kick: 0,
      kills: 0, deaths: 0, dealt: 0, score: 0, rung: 0, in: { mx: 0, my: 0, ax: 0, ay: 0, fire: false, auto: false }, assist: .8, dmgMul: 1, droneA: 0, droneT: 0, step: 0, down: 0, rev: 0, usedSecond: 0 }, o);
    this.restat(a); a.hp = a.maxHp; a.ammo = a.guns.map(g => this.magOf(a, g)); this.agents.push(a); return a;
  }
  restat(a) {
    const s = a.st = baseStats(); if (a.perk) PERKS[a.perk].f(s);
    for (const k in a.mods) for (let i = 0; i < a.mods[k]; i++) MODS[k].f(s);
    const old = a.maxHp; a.maxHp = a.baseHp + s.hp; if (old && a.maxHp > old) a.hp += a.maxHp - old;
  }
  addMod(a, id) { a.mods[id] = (a.mods[id] || 0) + 1; this.restat(a); a.ammo = a.guns.map(g => this.magOf(a, g)); a.relT = 0; }
  offers(a, n, duel) { const pool = Object.keys(MODS).filter(k => (a.mods[k] || 0) < MODS[k].max && !(duel && MODS[k].solo) && !(k === 'split' && a.guns.every(g => g === 'edge')));
    const out = []; while (out.length < n && pool.length) out.push(pool.splice(Math.random() * pool.length | 0, 1)[0]); return out; }
  gun(a) { return WEAPONS[a.guns[a.gi]]; }
  magOf(a, g) { return Math.max(1, Math.round(WEAPONS[g].mag * a.st.mag)); }
  foes(a) { return this.agents.filter(b => b.alive && !b.down && b.team !== a.team); }

  hurt(a, dmg, by, o) {
    o = o || {}; if (!a.alive || a.down || a.safeT > 0 || a.dashT > 0) return 0;
    if (by) { dmg *= 1; if (by.team === a.team && by !== a) return 0; }
    const real = Math.min(a.hp, dmg); a.hp -= dmg; a.hurtT = 0; a.flash = .09;
    if (by && by !== a) { by.dealt += real; if (by.st && by.st.drain) by.hp = Math.min(by.maxHp, by.hp + real * by.st.drain); }
    this.emit('hit', { x: a.x, y: a.y, a, by, dmg, ang: o.ang, kind: o.kind });
    if (a.hp <= 0) {
      if (a.st.second > a.usedSecond) { a.usedSecond++; a.hp = a.maxHp * .5; a.safeT = 1.4; this.emit('second', { a, x: a.x, y: a.y }); return real; }
      this.kill(a, by, o);
    }
    return real;
  }
  kill(a, by, o) {
    a.hp = 0; a.deaths++; a.spin = 0;
    if (this.coop && a.human) { a.down = 1; a.rev = 0; this.emit('down', { a, x: a.x, y: a.y }); this.onDeath(a, by, o); return; }
    a.alive = false; this.emit('kill', { a, by, x: a.x, y: a.y, ang: o.ang, kind: o.kind });
    if (by && by !== a) { by.kills++; if (by.st.leech) by.hp = Math.min(by.maxHp, by.hp + by.st.leech);
      if (by.st.volatile && o.kind !== 'chain2') this.blast(a.x, a.y, 58 + 14 * by.st.volatile, 26 + 16 * by.st.volatile, by, o.kind === 'chain' ? 'chain2' : 'chain'); }
    this.onDeath(a, by, o);
  }
  onDeath() {}
  blast(x, y, r, dmg, by, kind) {
    this.emit('blast', { x, y, r, kind });
    for (const a of this.agents) { if (!a.alive) continue; const d = hyp(a.x - x, a.y - y) - a.r; if (d > r) continue; if (by && a.team === by.team && a !== by) continue;
      if (this.cast(x, y, a.x, a.y)) { if (d > 24) continue; }
      const m = 1 - .55 * clamp(d / r, 0, 1), k = Math.atan2(a.y - y, a.x - x); if (a === by && kind !== 'nade' && kind !== 'rocket') continue;
      this.hurt(a, dmg * m * (a === by ? .35 : 1), by, { ang: k, kind: kind || 'blast' }); if (!KINDS[a.kind] || !KINDS[a.kind].boss) { a.vx += Math.cos(k) * 260 * m; a.vy += Math.sin(k) * 260 * m; } }
    for (const c of this.cans) if (c.hp > 0 && hyp(c.x - x, c.y - y) < r + c.r) { c.hp = 0; c.boom = .12; c.by = by; }
  }
  shoot(a, ang, w, o) {
    o = o || {}; const s = a.st, n = (w.pellets || 1) + s.shots, ammoLow = o.last ? 1 + s.last : 1;
    for (let i = 0; i < n; i++) {
      const fan = !w.pellets && n > 1 ? (i - (n - 1) / 2) * .09 : 0, sp = (w.spread + a.bloom) * s.spread, g = ang + fan + (Math.random() - .5) * 2 * sp * (w.pellets ? 1 : Math.random());
      const v = w.speed * (w.pellets ? .88 + Math.random() * .24 : 1);
      this.bullets.push({ x: a.x, y: a.y, ox: a.x, oy: a.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, r: w.br || 3, dmg: w.dmg * s.dmg * a.dmgMul * ammoLow, own: a, team: a.team, d: 0, range: w.range * s.range, fall: w.fall, fm: s.range, bounce: (w.bounce || 0) + s.bounce, pierce: (w.pierce || 0) + s.pierce, seen: null, blast: w.blast ? w.blast * s.dmg * a.dmgMul * ammoLow : 0, blastR: w.blastR, w, slowB: w.slowB });
    }
  }
  tryFire(a, dt) {
    const w = this.gun(a), s = a.st;
    if (a.jamT > 0) return;
    if (w.melee) { if (a.cdT <= 0) { a.cdT = w.cd / s.rate; a.kick = 1; a.vx += Math.cos(a.ang) * 210; a.vy += Math.sin(a.ang) * 210; this.emit('swing', { a, x: a.x, y: a.y, ang: a.ang });
      for (const b of this.foes(a)) { const d = hyp(b.x - a.x, b.y - a.y); if (d < w.range + b.r && Math.abs(wrap(Math.atan2(b.y - a.y, b.x - a.x) - a.ang)) < 1.15 && this.los(a, b)) this.hurt(b, w.dmg * s.dmg * a.dmgMul, a, { ang: a.ang, kind: 'melee' }); }
      for (const c of this.cans) if (c.hp > 0 && hyp(c.x - a.x, c.y - a.y) < w.range + 8) { c.hp = 0; c.boom = .3; c.by = a; } } return; }
    if (a.relT > 0) return;
    if (w.spin) { a.spin = Math.min(1, a.spin + dt / w.spin); if (a.spin < 1) return; }
    if (a.ammo[a.gi] <= 0) { this.reload(a); return; }
    if (a.cdT > 0 || a.burstN > 0) return;
    a.cdT = w.cd / s.rate; this.round(a, w); if (w.burst) { a.burstN = w.burst - 1; a.burstT = w.gap; }
  }
  round(a, w) {
    const m = this.magOf(a, w.id), last = a.ammo[a.gi] <= Math.ceil(m * .25);
    if (!(this.zeroT > 0 && this.zeroBy === a)) a.ammo[a.gi]--;
    this.shoot(a, a.ang, w, { last }); a.bloom = clamp(a.bloom + w.bloom, w.bloom < 0 ? -w.spread * .7 : 0, Math.max(0, w.bloomMax)); a.kick = 1; a.fireT = 0;
    const k = w.heavy ? 70 : 12; a.vx -= Math.cos(a.ang) * k; a.vy -= Math.sin(a.ang) * k;
    this.emit('shot', { a, w, x: a.x, y: a.y, ang: a.ang }); if (a.ammo[a.gi] <= 0) this.reload(a);
  }
  reload(a) { const w = this.gun(a); if (w.melee || a.relT > 0 || a.ammo[a.gi] >= this.magOf(a, w.id)) return; a.relMax = a.relT = w.reload * a.st.reload; a.burstN = 0; this.emit('reload', { a, x: a.x, y: a.y }); }
  swap(a) { if (a.guns.length < 2) return; a.gi = (a.gi + 1) % a.guns.length; a.relT = 0; a.burstN = 0; a.cdT = .2; a.spin = 0; a.bloom = 0; this.emit('swap', { a }); if (a.ammo[a.gi] <= 0) this.reload(a); }
  dash(a, dx, dy) {
    if (a.dashCdT > 0 || a.dashT > 0 || a.slowT > .9) return false; let d = hyp(dx, dy); if (d < .15) { dx = Math.cos(a.ang); dy = Math.sin(a.ang); d = 1; }
    a.dashT = .17; a.dx = dx / d; a.dy = dy / d; a.dashCdT = 2.1 * a.st.dashCd; this.emit('dash', { a, x: a.x, y: a.y });
    if (a.st.wake) { this.zones.push({ x: a.x, y: a.y, r: 62, t: .25, T: .25, dmg: 34 * a.st.wake, by: a, team: a.team }); } return true;
  }
  useGadget(a, tx, ty) {
    if (a.gadT > 0 || a.jamT > 0) return false; const g = a.gadget; a.gadT = a.gadMax = GADGETS[g].cd * a.st.gadCd;
    if (g === 'frag') { if (tx == null) { const f = this.pickAuto(a, 330); if (f) { tx = f.x + f.vx * .5; ty = f.y + f.vy * .5; } else { tx = a.x + Math.cos(a.ang) * 200; ty = a.y + Math.sin(a.ang) * 200; } }
      const d = hyp(tx - a.x, ty - a.y), m = Math.min(1, 340 / (d || 1)); tx = clamp(a.x + (tx - a.x) * m, 8, this.w - 8); ty = clamp(a.y + (ty - a.y) * m, 8, this.h - 8);
      this.nades.push({ x: a.x, y: a.y, x0: a.x, y0: a.y, x1: tx, y1: ty, t: 0, fly: .5, fuse: .3, by: a, r: 88, dmg: 95 * a.dmgMul }); }
    else if (g === 'stim') { a.hp = Math.min(a.maxHp, a.hp + 60); a.burn = 0; }
    else if (g === 'mine') this.mines.push({ x: a.x, y: a.y, arm: .6, by: a, team: a.team, life: 45 });
    else if (g === 'dome') this.domes.push({ x: a.x, y: a.y, r: 54, t: 3.6, by: a, team: a.team });
    else if (g === 'pulse') { for (const b of this.foes(a)) if (hyp(b.x - a.x, b.y - a.y) < 150 + b.r) { const bs = KINDS[b.kind] && KINDS[b.kind].boss; b.jamT = bs ? .6 : 1.5; b.slowT = bs ? .5 : 1.7; b.act = null; } }
    this.emit('gadget', { a, g, x: a.x, y: a.y }); return true;
  }
  startZero(a) { if (this.zeroT > 0) return; this.zeroT = this.zeroMax = 4; this.zeroBy = a; a.relT = 0; a.ammo[a.gi] = this.magOf(a, a.guns[a.gi]); this.emit('zero', { a, x: a.x, y: a.y }); }

  /* aiming for people: hold = nearest visible target, drag = your aim plus a little pull */
  pickAuto(a, max) { let best = null, bs = 1e9; for (const b of this.foes(a)) { if (b.safeT > 0) continue; const d = hyp(b.x - a.x, b.y - a.y); if (d > (max || 760)) continue; const s = d - (b === a.lock ? 60 : 0); if (s < bs && this.los(a, b)) { bs = s; best = b; } } a.lock = best; return best; }
  lead(a, b, k) { const w = this.gun(a), v = w.speed || 900, d = hyp(b.x - a.x, b.y - a.y), t = d / v * k; return Math.atan2(b.y + b.vx * 0 + (b.mvy || 0) * t - a.y, b.x + (b.mvx || 0) * t - a.x); }
  humanAim(a, dt) {
    const i = a.in, m = hyp(i.ax, i.ay); a.sees = null;
    if (m > .01) {
      let g = Math.atan2(i.ay, i.ax), best = null, bo = 1e9;
      if (a.assist > 0) for (const b of this.foes(a)) { const d = hyp(b.x - a.x, b.y - a.y); if (d > 800) continue; const df = Math.abs(wrap(Math.atan2(b.y - a.y, b.x - a.x) - g)); if (df > .5) continue; const off = Math.sin(df) * d; if (off < b.r + 26 + d * .05 && off < bo && this.los(a, b)) { bo = off; best = b; } }
      if (best) { g += wrap(this.lead(a, best, .85) - g) * a.assist; a.sees = best; }
      a.ang = turn(a.ang, g, 16 * dt);
    } else if (i.fire || i.auto) {
      const b = this.pickAuto(a); if (b) { a.sees = b; a.ang = turn(a.ang, this.lead(a, b, .5), 11 * dt); } else if (hyp(i.mx, i.my) > .2) a.ang = turn(a.ang, Math.atan2(i.my, i.mx), 9 * dt);
    } else if (hyp(i.mx, i.my) > .2 && a.fireT > .5) a.ang = turn(a.ang, Math.atan2(i.my, i.mx), 9 * dt);
  }

  move(a, mx, my, speed, dt) {
    const l = hyp(mx, my); if (l > 1) { mx /= l; my /= l; } const px = a.x, py = a.y;
    if (a.dashT > 0) { a.dashT -= dt; a.x += a.dx * 600 * dt; a.y += a.dy * 600 * dt; }
    else { const s = speed * (a.slowT > 0 ? .5 : 1); const wx = mx * s, wy = my * s, k = 1 - Math.exp(-18 * dt); a.wx = (a.wx || 0) + (wx - (a.wx || 0)) * k; a.wy = (a.wy || 0) + (wy - (a.wy || 0)) * k; a.x += (a.wx + a.vx) * dt; a.y += (a.wy + a.vy) * dt; }
    const f = Math.exp(-9 * dt); a.vx *= f; a.vy *= f; this.slide(a, a.r);
    const k = 1 - Math.exp(-12 * dt); a.mvx = (a.mvx || 0) + ((a.x - px) / dt - (a.mvx || 0)) * k; a.mvy = (a.mvy || 0) + ((a.y - py) / dt - (a.mvy || 0)) * k;
  }

  /* operator bot (duel, ladder) */
  botThink(a, dt) {
    const A = a.ai, i = a.in, w = this.gun(a), B = A.p; i.fire = false; i.dash = i.gad = false; i.mx = i.my = 0;
    A.retT = (A.retT || 0) - dt; if (!A.tgt || !A.tgt.alive || A.tgt.down || A.retT <= 0) { A.retT = .4; let bs = 1e9; A.tgt = null; for (const b of this.foes(a)) { if (b.safeT > .3) continue; const s = hyp(b.x - a.x, b.y - a.y) * (this.los(a, b) ? .5 : 1); if (s < bs) { bs = s; A.tgt = b; } } }
    const T = A.tgt; if (!T) return;
    const d = hyp(T.x - a.x, T.y - a.y), see = this.los(a, T); A.see = see ? (A.see || 0) + dt : Math.max(0, (A.see || 0) - dt * 2);
    const hurt = a.hp < a.maxHp * .35 && a.regen > 0 && !w.melee && (!T.maxHp || T.hp > a.hp);
    A.strT = (A.strT || 0) - dt; if (A.strT <= 0) { A.strT = .35 + Math.random() * .8; A.str = Math.random() < .12 ? 0 : (A.str > 0 ? -1 : 1); A.rs = Math.random(); }
    let mx = 0, my = 0; const ux = (T.x - a.x) / (d || 1), uy = (T.y - a.y) / (d || 1), hold = w.hold;
    if (this.ring && a.x !== undefined && this.outside(a, 20)) { [mx, my] = this.steer(a, this.w / 2, this.h / 2); }
    else if (hurt && !A.cov) { let best = null, bs = 1e9; for (let k = 0; k < 14; k++) { const p = { x: clamp(a.x + (Math.random() - .5) * 420, 16, this.w - 16), y: clamp(a.y + (Math.random() - .5) * 420, 16, this.h - 16) }; if (this.inWall(p.x, p.y, 14) || this.los(p, T)) continue; const s = hyp(p.x - a.x, p.y - a.y); if (s < bs) { bs = s; best = p; } } A.cov = best; A.covT = 2.5; }
    if (A.cov) { A.covT -= dt; if (A.covT <= 0 || a.hp > a.maxHp * .75) A.cov = null; }
    if (A.cov && !mx && !my) { if (hyp(A.cov.x - a.x, A.cov.y - a.y) > 10) [mx, my] = this.steer(a, A.cov.x, A.cov.y); }
    else if (!mx && !my) {
      if (!see) [mx, my] = this.steer(a, T.x, T.y);
      else { const rad = d > hold * 1.2 ? 1 : d < hold * .65 ? -1 : 0; mx = ux * rad - uy * A.str * .9; my = uy * rad + ux * A.str * .9;
        if (w.melee || (hold < 90 && d > hold)) { mx = ux - uy * A.str * .35; my = uy + ux * A.str * .35; }
        if (a.relT > .5) { mx -= ux * .9; my -= uy * .9; }
        if (this.inWall(a.x + mx * 16, a.y + my * 16, a.r - 1)) { A.str = -A.str; A.strT = .5; } }
    }
    for (const z of this.zones) if (z.team !== a.team && hyp(z.x - a.x, z.y - a.y) < z.r + 20) { const q = hyp(a.x - z.x, a.y - z.y) || 1; mx += (a.x - z.x) / q * 2; my += (a.y - z.y) / q * 2; }
    for (const n of this.nades) if (n.by.team !== a.team && hyp(n.x1 - a.x, n.y1 - a.y) < n.r + 16) { const q = hyp(a.x - n.x1, a.y - n.y1) || 1; mx += (a.x - n.x1) / q * 2; my += (a.y - n.y1) / q * 2; }
    i.mx = mx * B.move; i.my = my * B.move;
    /* aim with human-like error that settles while the target stays in view */
    A.errT = (A.errT || 0) - dt; if (A.errT <= 0) { A.errT = .22 + Math.random() * .25; A.err = (Math.random() + Math.random() - 1) * B.err * 2 / (1 + A.see * .7); }
    if (see || A.see > 0) a.ang = turn(a.ang, this.lead(a, T, .8) + A.err, (5 + 8 * (1 - B.err)) * dt); else if (hyp(mx, my) > .1) a.ang = turn(a.ang, Math.atan2(my, mx), 8 * dt);
    if (see && A.see > B.react && d < w.range * a.st.range * .95) { A.burst = (A.burst || 0) - dt; if (A.burst < -B.pause) A.burst = .5 + Math.random() * .7; i.fire = A.burst > 0 && Math.abs(wrap(a.ang - Math.atan2(T.y - a.y, T.x - a.x))) < .5; if (w.melee) i.fire = d < w.range + T.r + 6; }
    if (!see && a.ammo[a.gi] < this.magOf(a, w.id) * .5) this.reload(a);
    if (a.gadT <= 0 && Math.random() < dt * 1.4) { const g = a.gadget; if (g === 'stim' ? a.hp < a.maxHp * .5 : g === 'frag' ? d < 330 && d > 95 : g === 'mine' ? d < 260 : g === 'dome' ? see && a.hp < a.maxHp * .75 : d < 140) { if (g === 'frag') { this.useGadget(a, T.x + (T.mvx || 0) * .55, T.y + (T.mvy || 0) * .55); } else i.gad = true; } }
    if (a.dashCdT <= 0) { for (const b of this.bullets) { if (b.team === a.team) continue; const bx = a.x - b.x, by = a.y - b.y, v = hyp(b.vx, b.vy), al = (bx * b.vx + by * b.vy) / v; if (al < 0 || al > v * .2) continue; if (Math.abs(bx * b.vy - by * b.vx) / v < a.r + 6) { if (!b.rolled) b.rolled = {}; if (b.rolled[a.id]) continue; b.rolled[a.id] = 1; if (Math.random() < B.dodge * .35) { const s = Math.random() < .5 ? 1 : -1; this.dash(a, -b.vy * s, b.vx * s); break; } } }
      if (w.melee && see && d > 70 && d < 170 && Math.random() < dt * 3) this.dash(a, ux, uy); }
  }

  /* gauntlet enemies */
  foeThink(a, dt) {
    const K = KINDS[a.kind], D = this.diff, A = a.ai; let T = null, bd = 1e9;
    for (const b of this.agents) if (b.team !== a.team && b.alive && !b.down) { const q = hyp(b.x - a.x, b.y - a.y); if (q < bd) { bd = q; T = b; } } if (!T) { this.move(a, 0, 0, 0, dt); return; }
    const d = bd, see = this.los(a, T), ux = (T.x - a.x) / (d || 1), uy = (T.y - a.y) / (d || 1), to = Math.atan2(uy, ux); A.see = see ? (A.see || 0) + dt : 0; A.cd = (A.cd || 0) - dt;
    if (a.jamT > 0) { this.move(a, 0, 0, 0, dt); A.tele = 0; return; }
    if (K.boss) return this.bossThink(a, T, d, to, see, dt);
    A.strT = (A.strT || 0) - dt; if (A.strT <= 0) { A.strT = .7 + Math.random() * 1.2; A.str = Math.random() < .25 ? 0 : Math.random() < .5 ? 1 : -1; }
    let mx = 0, my = 0, sp = K.speed, face = to, tr = 7;
    const near = () => { if (!see || d > K.hold * 1.25) [mx, my] = this.steer(a, T.x, T.y); else { const r = d < K.hold * .6 ? -1 : 0; mx = ux * r - uy * A.str; my = uy * r + ux * A.str; } };
    const foeShot = (w, g) => { this.shoot(a, g, Object.assign({ spread: .05, range: 900, fall: [900, 999, 1], br: 4, slowB: 1 }, w, { dmg: w.dmg * D.dmg, speed: w.speed * D.bspeed })); a.kick = 1; this.emit('eshot', { a, x: a.x, y: a.y, ang: g, big: w.big }); };
    if (a.kind === 'grunt') { near(); if (A.n > 0) { sp *= .4; if (A.cd <= 0) { foeShot({ dmg: 9, speed: 400 }, a.ang); A.cd = .15; if (--A.n <= 0) A.cd = (1.1 + Math.random() * .8) * D.react; } } else if (see && A.see > .45 * D.react && A.cd <= 0) { A.n = 3; A.cd = .28; } }
    else if (a.kind === 'rusher') { if (A.tele > 0) { A.tele -= dt; sp = 0; tr = 1; if (A.tele <= 0) { a.dashT = .2; a.dx = Math.cos(a.ang); a.dy = Math.sin(a.ang); A.lunge = .2; A.cd = 1 * D.react; this.emit('lunge', { a, x: a.x, y: a.y }); } }
      else if (A.lunge > 0) { A.lunge -= dt; if (d < a.r + T.r + 7) { this.hurt(T, 17 * D.dmg, a, { ang: to, kind: 'melee' }); A.lunge = 0; } }
      else { [mx, my] = this.steer(a, T.x, T.y); if (see) { mx += -uy * A.str * .4; my += ux * A.str * .4; } if (d < 92 && see && A.cd <= 0) { A.tele = .36 * D.react; } else if (d < 40) { mx = my = 0; } } }
    else if (a.kind === 'sniper') { if (A.tele > 0) { A.tele -= dt; sp = 0; tr = A.tele < .24 ? 0 : 5; face = Math.atan2(T.y + (T.mvy || 0) * .1 - a.y, T.x + (T.mvx || 0) * .1 - a.x); if (!see && A.tele > .24) { A.tele = 0; A.cd = .5; } else if (A.tele <= 0) { foeShot({ dmg: 38, speed: 1500, spread: 0, br: 3, big: 1 }, a.ang); A.cd = 1.7 * D.react; } } else { near(); if (see && A.see > .3 && A.cd <= 0) A.tele = A.teleM = 1.05 * D.react; } }
    else if (a.kind === 'shield') { [mx, my] = see && d < K.hold ? [-uy * A.str * .6, ux * A.str * .6] : this.steer(a, T.x, T.y); tr = 1.9 / D.react; if (see && d < 330 && A.cd <= 0 && Math.abs(wrap(to - a.ang)) < .4) { foeShot({ dmg: 11, speed: 380 }, a.ang); A.cd = .85 * D.react; } }
    else if (a.kind === 'gunner') { near(); if (A.tele > 0) { A.tele -= dt; sp = 0; tr = 2; if (A.tele <= 0) { A.n = 24; A.cd = 0; } } else if (A.n > 0) { sp *= .35; tr = 1.1 / D.react; if (A.cd <= 0) { foeShot({ dmg: 8, speed: 430, spread: .11 }, a.ang); A.cd = .075; if (--A.n <= 0) A.cd = 1.7 * D.react; } } else if (see && A.cd <= 0) { A.tele = A.teleM = .65 * D.react; } }
    else if (a.kind === 'bomber') { near(); if (d < 430 && A.cd <= 0) { const L = .5; const tx = clamp(T.x + (T.mvx || 0) * L + (Math.random() - .5) * 50, 10, this.w - 10), ty = clamp(T.y + (T.mvy || 0) * L + (Math.random() - .5) * 50, 10, this.h - 10); const tt = 1.15 * D.react; this.zones.push({ x: tx, y: ty, r: 62, t: tt, T: tt, dmg: 27 * D.dmg, by: a, team: a.team, from: [a.x, a.y] }); this.emit('lob', { x: a.x, y: a.y, a }); A.cd = 2.6 * D.react; } }
    if (tr) a.ang = turn(a.ang, face, tr * dt); this.move(a, mx, my, sp, dt);
  }
  bossThink(a, T, d, to, see, dt) {
    const K = KINDS[a.kind], D = this.diff, A = a.ai, rage = a.hp < a.maxHp * .5; if (rage && !A.rage) { A.rage = 1; A.act = null; A.cd = 1; this.emit('rage', { a, x: a.x, y: a.y }); }
    const orb = (g, v) => this.shoot(a, g, { dmg: 13 * D.dmg, speed: (v || 235) * D.bspeed, spread: 0, range: 950, fall: [950, 999, 1], br: 6, slowB: 1 });
    a.bloom = 0; let mx = 0, my = 0, sp = K.speed * (rage ? 1.25 : 1), tr = 4;
    if (!A.act) { if (d > 150 || !see) [mx, my] = this.steer(a, T.x, T.y); else { mx = -Math.sin(to); my = Math.cos(to); }
      if (A.cd <= 0) { A.mi = ((A.mi === undefined ? -1 : A.mi) + 1) % K.moves.length; A.act = K.moves[A.mi]; if (A.act === 'summon' && this.agents.filter(b => b.alive && b.team === a.team).length > 4) A.act = 'fan'; A.t = 0; A.n = 0; A.g = Math.random() * TAU; } }
    else { A.t += dt; const done = c => { A.act = null; A.cd = c * D.react * (rage ? .65 : 1); };
      if (A.act === 'ring') { if (A.t > .6 + A.n * .5) { const N = rage ? 22 : 17; for (let k = 0; k < N; k++) orb(A.g + A.n * TAU / N / 2 + k * TAU / N); this.emit('eshot', { a, x: a.x, y: a.y, ang: 0, big: 1 }); if (++A.n >= (rage ? 4 : 3)) done(1.1); } }
      else if (A.act === 'fan') { tr = 5; if (A.t > .45 + A.n * .3) { for (let k = -2; k <= 2; k++) orb(a.ang + k * .17, 330); this.emit('eshot', { a, x: a.x, y: a.y, ang: a.ang, big: 1 }); if (++A.n >= (rage ? 7 : 5)) done(1); } }
      else if (A.act === 'spiral') { tr = 0; if (A.t > .5 + A.n * .055) { for (let k = 0; k < 3; k++) orb(A.g + A.n * .17 * (A.dir || 1) + k * TAU / 3, 215); if (A.n % 4 === 0) this.emit('eshot', { a, x: a.x, y: a.y, ang: 0 }); if (++A.n >= (rage ? 70 : 50)) { A.dir = -(A.dir || 1); done(1); } } }
      else if (A.act === 'mortar') { if (A.t > .3 + A.n * .28) { const o = A.n % 3 ? 130 : 20, g = Math.random() * TAU; this.zones.push({ x: clamp(T.x + (T.mvx || 0) * .6 + Math.cos(g) * o, 12, this.w - 12), y: clamp(T.y + (T.mvy || 0) * .6 + Math.sin(g) * o, 12, this.h - 12), r: 66, t: 1.1 * D.react, T: 1.1 * D.react, dmg: 30 * D.dmg, by: a, team: a.team, from: [a.x, a.y] }); this.emit('lob', { x: a.x, y: a.y, a }); if (++A.n >= (rage ? 11 : 7)) done(1.2); } }
      else if (A.act === 'summon') { if (A.t > .5) { for (let k = 0; k < (rage ? 4 : 3); k++) { const p = this.spawnSpot(T); this.queue.push({ kind: rage && k === 0 ? 'grunt' : 'rusher', x: p.x, y: p.y, t: .9 }); } done(1.3); } }
      else if (A.act === 'charge') { const tl = .62 * D.react; if (A.t < tl) { A.charge = A.t / tl; tr = A.t < tl * .72 ? 9 : 0; A.hitC = 0; A.cx = a.x; } else { A.charge = 0; tr = 0; const v = 640 * dt, px = a.x, py = a.y; a.x += Math.cos(a.ang) * v; a.y += Math.sin(a.ang) * v; this.slide(a, a.r);
          for (const b of this.agents) if (b.team !== a.team && b.alive && hyp(b.x - a.x, b.y - a.y) < a.r + b.r + 4 && !A.hitC) { A.hitC = 1; this.hurt(b, 34 * D.dmg, a, { ang: a.ang, kind: 'melee' }); b.vx += Math.cos(a.ang) * 500; b.vy += Math.sin(a.ang) * 500; }
          if (hyp(a.x - px, a.y - py) < v * .5 || A.t > tl + 1) { this.emit('slam', { x: a.x, y: a.y }); if (rage) for (let k = 0; k < 12; k++) orb(k * TAU / 12, 260); A.n++; if (A.n < (rage ? 3 : 2)) A.t = tl * .25; else done(1.2); } } }
    }
    if (tr) a.ang = turn(a.ang, to, tr * dt); this.move(a, mx, my, sp, dt);
    if (d < a.r + T.r + 2 && (A.touch || 0) < this.t) { A.touch = this.t + .7; this.hurt(T, 12 * D.dmg, a, { ang: to, kind: 'melee' }); T.vx += Math.cos(to) * 420; T.vy += Math.sin(to) * 420; }
  }
  outside(a, m) { const R = this.ring; return R && (Math.abs(a.x - this.w / 2) > R.hw - (m || 0) || Math.abs(a.y - this.h / 2) > R.hh - (m || 0)); }

  step(dt) {
    this.t += dt; if (this.zeroT > 0) { this.zeroT -= dt; if (this.zeroT <= 0) { this.emit('zeroEnd', {}); } }
    const slow = this.zeroT > 0 ? this.zeroBy.team : null;
    for (const a of this.agents) {
      if (!a.alive) continue; const q = slow !== null && a.team !== slow ? dt * .28 : dt;
      a.flash -= dt; a.kick *= Math.exp(-14 * dt); a.fireT = (a.fireT || 0) + dt; a.age = (a.age || 0) + dt;
      if (a.down) { let help = null; for (const b of this.agents) if (b !== a && b.alive && !b.down && b.human && b.team === a.team && hyp(b.x - a.x, b.y - a.y) < 52) help = b; a.rev = clamp(a.rev + (help ? dt / 2 : -dt / 4), 0, 1); if (a.rev >= 1) { a.down = 0; a.hp = a.maxHp * .5; a.safeT = 1.5; this.emit('revive', { a, x: a.x, y: a.y }); } continue; }
      a.hurtT += q; a.safeT -= q; a.slowT -= q; a.jamT -= q; a.cdT -= q; a.dashCdT -= q; a.gadT -= q;
      if (a.burn > 0) { const b = Math.min(a.burn, 26 * q); a.burn -= b; a.hp -= b; a.hurtT = Math.min(a.hurtT, 1); if (a.burnBy && a.burnBy !== a) a.burnBy.dealt += b; if (a.hp <= 0) { a.burn = 0; this.kill(a, a.burnBy, { kind: 'burn' }); continue; } }
      if (a.kind !== 'op') { this.foeThink(a, q); continue; }
      const i = a.in, w = this.gun(a);
      if (a.relT > 0) { a.relT -= q; if (a.relT <= 0) { a.ammo[a.gi] = this.magOf(a, w.id); a.bloom = 0; this.emit('loaded', { a }); } }
      if (a.regen && a.hurtT > 3.2 && a.hp < a.maxHp) a.hp = Math.min(a.maxHp, a.hp + a.regen * q);
      if (this.frozen) { i.fire = false; } else if (a.ai) this.botThink(a, q); else this.humanAim(a, q);
      if (!i.fire) a.spin = Math.max(0, a.spin - q * 3); if (a.fireT > .12) a.bloom *= Math.exp(-7 * q);
      if (a.burstN > 0) { a.burstT -= q; if (a.burstT <= 0) { if (a.ammo[a.gi] > 0) { a.burstN--; a.burstT += w.gap; this.round(a, w); } else a.burstN = 0; } }
      if (!this.frozen) { if (i.swap) this.swap(a); if (i.reload) this.reload(a); if (i.dash) this.dash(a, i.mx, i.my); if (i.gad) this.useGadget(a); if (i.fire) this.tryFire(a, q);
        /* tidy up: quiet moment, half-empty magazine */ if (a.human && !i.fire && a.fireT > 1.3 && a.ammo[a.gi] < this.magOf(a, w.id) && !a.sees) this.reload(a); }
      i.swap = i.reload = i.dash = i.gad = false;
      this.move(a, this.frozen ? 0 : i.mx, this.frozen ? 0 : i.my, a.speed * a.st.speed * w.move * (i.fire && !w.melee ? .88 : 1) * (a.relT > 0 ? .94 : 1), q);
      if (this.ring && this.outside(a)) { a.hp -= 24 * q; a.hurtT = 0; a.inRing = 1; if (a.hp <= 0) { this.kill(a, null, { kind: 'ring' }); continue; } } else a.inRing = 0;
      if (a.st.drone) { a.droneA += q * 2.2; a.droneT -= q; if (a.droneT <= 0) { a.droneT = .55 / Math.sqrt(a.st.drone); const f = this.pickAuto(a, 340); if (f) for (let k = 0; k < a.st.drone; k++) { const g = a.droneA + k * TAU / a.st.drone, x = a.x + Math.cos(g) * 30, y = a.y + Math.sin(g) * 30, h = Math.atan2(f.y - y, f.x - x); if (!this.inWall(x, y, 2)) this.bullets.push({ x, y, ox: x, oy: y, vx: Math.cos(h) * 800, vy: Math.sin(h) * 800, r: 2.5, dmg: 9 * a.st.dmg, own: a, team: a.team, d: 0, range: 380, fall: [380, 400, 1], fm: 1, bounce: 0, pierce: 0, blast: 0, w: WEAPONS.kestrel, small: 1 }); } } }
    }
    /* keep bodies apart */
    const L = this.agents; for (let i = 0; i < L.length; i++) { const a = L[i]; if (!a.alive || a.down) continue; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (!b.alive || b.down || a.dashT > 0 || b.dashT > 0) continue; const dx = b.x - a.x, dy = b.y - a.y, r = a.r + b.r, d2 = dx * dx + dy * dy; if (d2 < r * r && d2 > .001) { const d = Math.sqrt(d2), p = (r - d) / 2, wa = b.r > a.r * 1.6 ? 1.8 : a.r > b.r * 1.6 ? .2 : 1; a.x -= dx / d * p * wa; a.y -= dy / d * p * wa; b.x += dx / d * p * (2 - wa); b.y += dy / d * p * (2 - wa); this.slide(a, a.r); this.slide(b, b.r); } } }
    this.stepBullets(dt, slow);
    for (const n of this.nades) { const q = slow !== null && n.by.team !== slow ? dt * .28 : dt; n.t += q; const k = Math.min(1, n.t / n.fly); n.x = n.x0 + (n.x1 - n.x0) * k; n.y = n.y0 + (n.y1 - n.y0) * k; n.z = Math.sin(k * PI) * 40; if (n.t > n.fly + n.fuse) { n.dead = 1; this.blast(n.x, n.y, n.r, n.dmg, n.by, 'nade'); } }
    this.nades = this.nades.filter(n => !n.dead);
    for (const m of this.mines) { m.arm -= dt; m.life -= dt; if (m.life <= 0) m.dead = 1; else if (m.arm <= 0) for (const a of this.agents) if (a.alive && !a.down && a.team !== m.team && hyp(a.x - m.x, a.y - m.y) < 36 + a.r) { m.dead = 1; this.blast(m.x, m.y, 80, 100 * m.by.dmgMul, m.by, 'mine'); break; } }
    this.mines = this.mines.filter(m => !m.dead);
    for (const d of this.domes) d.t -= dt; this.domes = this.domes.filter(d => d.t > 0);
    for (const z of this.zones) { const q = slow !== null && z.team !== slow ? dt * .28 : dt; z.t -= q; if (z.t <= 0) { z.dead = 1; this.blast(z.x, z.y, z.r, z.dmg, z.by, 'zone'); } }
    this.zones = this.zones.filter(z => !z.dead);
    for (const c of this.cans) if (c.boom > 0) { c.boom -= dt; if (c.boom <= 0) { c.boom = -1; this.blast(c.x, c.y, 92, 70, c.by, 'can'); } }
    this.cans = this.cans.filter(c => c.boom !== -1);
    if (this.agents.length > 40) this.agents = this.agents.filter(a => a.alive || a.human);
    this.rules(dt);
  }
  stepBullets(dt, slow) {
    for (const b of this.bullets) {
      let q = slow !== null && b.team !== slow ? dt * .28 : dt; b.ox = b.x; b.oy = b.y; let guard = 4;
      while (q > 1e-6 && guard-- > 0 && !b.dead) {
        const x1 = b.x + b.vx * q, y1 = b.y + b.vy * q, W = this.cast(b.x, b.y, x1, y1); let tm = W ? W.t : 1, hit = null; const dx = x1 - b.x, dy = y1 - b.y, l2 = dx * dx + dy * dy;
        for (const a of this.agents) { if (!a.alive || a.down || a.team === b.team || (b.seen && b.seen.has(a.id))) continue; const fx = b.x - a.x, fy = b.y - a.y, R = a.r + b.r, B = fx * dx + fy * dy, C = fx * fx + fy * fy - R * R; if (C <= 0) { tm = 0; hit = a; continue; } const D = B * B - l2 * C; if (D < 0 || B >= 0) continue; const t = (-B - Math.sqrt(D)) / l2; if (t >= 0 && t < tm) { tm = t; hit = a; } }
        for (const c of this.cans) { if (c.hp <= 0) continue; const t = clamp(((c.x - b.x) * dx + (c.y - b.y) * dy) / l2, 0, 1); if (t < tm && hyp(b.x + dx * t - c.x, b.y + dy * t - c.y) < c.r + b.r) { tm = t; hit = c; } }
        for (const o of this.domes) { if (o.team === b.team) continue; const d0 = hyp(b.x - o.x, b.y - o.y), d1 = hyp(x1 - o.x, y1 - o.y); if (d0 > o.r && d1 <= o.r) { b.dead = 1; this.emit('block', { x: b.x, y: b.y, ang: Math.atan2(-dy, -dx) }); } } if (b.dead) break;
        b.x += dx * tm; b.y += dy * tm; b.d += Math.sqrt(l2) * tm;
        if (hit) this.bulletHit(b, hit, Math.atan2(dy, dx));
        else if (W) { if (b.bounce > 0) { b.bounce--; if (W.nx) b.vx = -b.vx; else b.vy = -b.vy; b.x += W.nx * .5; b.y += W.ny * .5; this.emit('ping', { x: b.x, y: b.y, nx: W.nx, ny: W.ny }); } else { b.dead = 1; if (b.blast) this.blast(b.x + W.nx * 3, b.y + W.ny * 3, b.blastR, b.blast, b.own, 'rocket'); else this.emit('spark', { x: b.x, y: b.y, nx: W.nx, ny: W.ny, foe: b.slowB }); } }
        q *= 1 - tm; if (tm === 1) break;
      }
      if (b.d > b.range && !b.dead) { b.dead = 1; if (b.blast) this.blast(b.x, b.y, b.blastR, b.blast, b.own, 'rocket'); }
    }
    this.bullets = this.bullets.filter(b => !b.dead);
  }
  bulletHit(b, h, ang) {
    if (h.kind === undefined) { h.hp -= b.dmg; b.dead = 1; if (h.hp <= 0) { h.boom = .1; h.by = b.own; } this.emit('spark', { x: b.x, y: b.y, nx: 0, ny: 0 }); if (b.blast) this.blast(b.x, b.y, b.blastR, b.blast, b.own, 'rocket'); return; }
    if (h.dashT > 0 || h.safeT > 0) { (b.seen = b.seen || new Set()).add(h.id); return; }
    if (h.kind === 'shield' && h.jamT <= 0 && Math.abs(wrap(ang + PI - h.ang)) < 1.05) { b.dead = 1; this.emit('block', { x: b.x, y: b.y, ang: ang + PI }); if (b.blast) this.blast(b.x, b.y, b.blastR, b.blast, b.own, 'rocket'); return; }
    const f = b.fall, k = clamp((b.d - f[0] * b.fm) / ((f[1] - f[0]) * b.fm), 0, 1), dmg = b.dmg * (1 - (1 - f[2]) * k), s = b.own.st;
    if (s.cryo) h.slowT = Math.max(h.slowT, KINDS[h.kind] && KINDS[h.kind].boss ? .15 : .7); if (s.ember) { h.burn = Math.min(90, (h.burn > 0 ? h.burn : 0) + dmg * s.ember); h.burnBy = b.own; }
    this.hurt(h, dmg, b.own, { ang, kind: b.w && b.w.id });
    if (b.blast) { b.dead = 1; this.blast(b.x, b.y, b.blastR, b.blast, b.own, 'rocket'); return; }
    if (b.pierce > 0) { b.pierce--; b.dmg *= .8; (b.seen = b.seen || new Set()).add(h.id); } else b.dead = 1;
  }
  rules() {}
  spawnSpot(from) { const ps = this.agents.filter(a => a.human && a.alive); if (!ps.length && from) ps.push(from); let best = null, bs = -1e9; const min = Math.min(260, this.w * .42);
    const f = ps.length ? this.field(this.freeCell(ps[0].x, ps[0].y)) : null;
    for (let k = 0; k < 24; k++) { const p = { x: 24 + Math.random() * (this.w - 48), y: 24 + Math.random() * (this.h - 48) }; if (this.inWall(p.x, p.y, 20) || (f && f[this.cell(p.x, p.y)] > 30000)) continue; let d = 1e9; for (const a of ps) d = Math.min(d, hyp(a.x - p.x, a.y - p.y)); const s = d < min ? d - 1000 : -Math.abs(d - min * 1.5) + Math.random() * 90; if (s > bs) { bs = s; best = p; } } return best || { x: this.w / 2, y: 30 }; }
}

/* ---------- modes ---------- */
const bot = d => ({ p: DIFF[d].bot });

class Gauntlet extends World {
  constructor(map, diff, players, wave) {
    super(map, diff); this.mode = 'gauntlet'; this.coop = players.length > 1; this.queue = []; this.pending = []; this.wave = wave || 0; this.score = 0; this.combo = 1; this.comboT = 0; this.charge = 0; this.phase = 'rest'; this.phT = 1.2; this.time = 0;
    this.players = players.map((p, i) => { const s = this.coop ? (i ? [250, 300] : [170, 300]) : [500, 650]; return this.add(Object.assign({ team: 0, human: true, x: s[0], y: s[1], regen: this.diff.regen ? 22 : 0, slot: i }, p)); });
    for (const p of this.players) if (this.inWall(p.x, p.y, p.r)) { const c = this.freeCell(p.x, p.y); p.x = (c % this.gw + .5) * this.C; p.y = ((c / this.gw | 0) + .5) * this.C; }
  }
  startWave() {
    this.wave++; this.phase = 'fight'; const D = this.diff; let W = WAVES[this.wave - 1];
    if (!W) { const o = this.wave - 10; W = this.wave % 5 === 0 ? { [this.wave % 10 ? 'boss1' : 'boss2']: 1, grunt: 3, gunner: 1 + (o / 5 | 0) } : { grunt: 4 + o, rusher: 4 + o, sniper: 1 + (o / 2 | 0), bomber: 1 + (o / 2 | 0), shield: 1 + (o / 2 | 0), gunner: 1 + (o / 3 | 0) }; }
    this.pending = []; for (const k in W) { const n = KINDS[k].boss ? W[k] : Math.max(1, Math.round(W[k] * D.count * (this.coop ? 1.05 : 1))); for (let i = 0; i < n; i++) this.pending.push(k); }
    this.pending.sort((a, b) => (KINDS[b].boss || 0) - (KINDS[a].boss || 0) || Math.random() - .5); this.left = this.pending.length; this.maxOn = Math.round((3.6 + this.wave * .45) * (this.coop ? .8 : 1) * (D.count > 1 ? 1.15 : 1)); this.spT = 0;
    this.emit('wave', { n: this.wave, boss: this.pending.some(k => KINDS[k].boss) });
  }
  spawnFoe(k, x, y) { const K = KINDS[k], hp = K.hp * this.diff.hp * (1 + (this.wave - 1) * .055 + Math.max(0, this.wave - 10) * .1) * (this.coop ? (K.boss ? 1.5 : 1.15) : 1); const a = this.add({ team: 1, kind: k, x, y, r: K.r, baseHp: hp, speed: K.speed, regen: 0, ai: { cd: .4 + Math.random() * .8 }, ang: Math.random() * TAU, guns: ['warden'] }); if (K.boss) { this.boss = a; a.ai.cd = 1.6; } this.emit('spawn', { a, x, y }); return a; }
  rules(dt) {
    this.time += this.phase === 'fight' ? dt : 0; this.comboT -= dt; if (this.comboT <= 0) this.combo = 1;
    if (this.phase === 'rest') { this.phT -= dt; if (this.phT <= 0) this.startWave(); return; }
    if (this.phase !== 'fight') return;
    const on = this.agents.filter(a => a.alive && a.team === 1).length; this.spT -= dt;
    if (this.pending.length && this.spT <= 0 && on + this.queue.length < this.maxOn) { const k = this.pending.shift(), p = this.spawnSpot(); this.queue.push({ kind: k, x: p.x, y: p.y, t: KINDS[k].boss ? 1.4 : .9 }); this.spT = .35; }
    for (const q of this.queue) { q.t -= dt; if (q.t <= 0) { q.dead = 1; this.spawnFoe(q.kind, q.x, q.y); } } this.queue = this.queue.filter(q => !q.dead);
    this.left = this.pending.length + this.queue.length + on;
    if (!this.pending.length && !this.queue.length && !on) { this.phase = 'clear'; this.bullets = this.bullets.filter(b => b.team === 0); this.zones = []; this.score += 250 * this.wave; this.boss = null; for (const p of this.players) { if (p.down) { p.down = 0; p.hp = p.maxHp * .5; } } this.emit('clear', { n: this.wave }); }
  }
  nextWave() { this.phase = 'rest'; this.phT = 1; for (const p of this.players) { p.hp = Math.min(p.maxHp, p.hp + p.maxHp * (this.diff.regen ? 1 : .5)); p.safeT = 1.2; }
    if (this.wave % 3 === 0) this.cans = this.map.cans.map(c => ({ x: c[0], y: c[1], r: 11, hp: 30 })); }
  onDeath(a, by) {
    if (a.human) { if (this.players.every(p => p.down || !p.alive)) { this.phase = 'dead'; this.over = true; this.emit('lose', {}); } return; }
    if (KINDS[a.kind].boss) for (const b of this.agents) if (b.team === 1 && b.alive && b !== a) b.hp = Math.min(b.hp, 12);
    this.combo = this.comboT > 0 ? Math.min(8, this.combo + 1) : 1; this.comboT = 3; const p = Math.round(KINDS[a.kind].pts * (1 + (this.combo - 1) * .25) * ({ recruit: 1, veteran: 1.5, zero: 2.5 })[this.diffId]); this.score += p; this.emit('points', { x: a.x, y: a.y, p, combo: this.combo });
    if (this.zeroT <= 0) { const c = this.charge; this.charge = Math.min(1, this.charge + (KINDS[a.kind].boss ? .5 : .075)); if (c < 1 && this.charge >= 1) this.emit('ready', {}); }
  }
}

class Ladder extends World {
  constructor(map, diff, player, nbots) {
    super(map, diff); this.mode = 'ladder'; this.time = 0; this.dead = []; const S = map.spawns.slice(0, 6); const cols = ['Moss', 'Ochre', 'Plum', 'Rust', 'Slate', 'Teal'];
    if (player) this.player = this.add(Object.assign({ team: 0, human: true, name: 'You' }, player, { guns: [LADDER[0]], x: S[5][0], y: S[5][1], gadget: player.gadget || 'frag' }));
    for (let i = 0; i < nbots; i++) this.add({ team: i + 1, name: cols[i], tint: i, x: S[i % 6][0], y: S[i % 6][1], guns: [LADDER[0]], gadget: ['frag', 'stim', 'mine', 'dome', 'pulse', 'frag'][i], ai: bot(diff), dmgMul: DIFF[diff].bot.dmg });
    this.players = this.player ? [this.player] : [];
  }
  setRung(a, r) { a.step = 0; a.rung = clamp(r, 0, LADDER.length - 1); a.guns = [LADDER[a.rung]]; a.gi = 0; a.ammo = [this.magOf(a, a.guns[0])]; a.relT = 0; a.burstN = 0; a.cdT = .15; a.spin = 0; a.bloom = 0; }
  onDeath(a, by, o) {
    this.dead.push({ a, t: 1.8 }); if (!by || by === a) return;
    if (o.kind === 'melee' && a.rung > 0) { this.setRung(a, a.rung - 1); this.emit('demote', { a, by }); }
    if (this.over) return;
    if (by.rung === LADDER.length - 1) { if (o.kind === 'melee') { this.over = true; this.winner = by; this.emit('ladderEnd', { by }); } return; }
    if (++by.step < 2) { this.emit('halfrung', { a: by }); return; }
    this.setRung(by, by.rung + 1); this.emit('rung', { a: by, x: by.x, y: by.y });
  }
  rules(dt) {
    this.time += dt; for (const d of this.dead) { d.t -= dt; if (d.t > 0) continue; d.dead = 1; const a = d.a; let best = null, bs = -1; for (const s of this.map.spawns) { if (this.inWall(s[0], s[1], 14)) continue; let m = 1e9; for (const b of this.agents) if (b.alive) m = Math.min(m, hyp(b.x - s[0], b.y - s[1])); m += Math.random() * 120; if (m > bs) { bs = m; best = s; } }
      Object.assign(a, { x: best[0], y: best[1], alive: true, vx: 0, vy: 0, wx: 0, wy: 0, safeT: 1.3, burn: 0, hurtT: 9, slowT: 0, jamT: 0, relT: 0, dashT: 0, gadT: Math.min(a.gadT, 3) }); a.hp = a.maxHp; a.ammo = [this.magOf(a, a.guns[0])]; if (a.ai) { a.ai.see = 0; a.ai.cov = null; } this.emit('respawn', { a, x: a.x, y: a.y }); }
    this.dead = this.dead.filter(d => !d.dead);
    if (!this.over && this.time > 360) { this.over = true; this.winner = this.agents.slice().sort((x, y) => y.rung - x.rung || y.kills - x.kills)[0]; this.emit('ladderEnd', { by: this.winner }); }
  }
}

class Duel extends World {
  /* ps: two player specs. keep: agents' mods carried between rounds */
  constructor(map, ps, diff) {
    super(map, diff || 'veteran'); this.mode = 'duel'; this.frozen = true; this.cd = 2.4; this.time = 0;
    this.players = ps.map((p, i) => this.add(Object.assign({ team: i, slot: i, human: !p.ai, x: i ? 210 : 210, y: i ? 45 : 555, ang: i ? PI / 2 : -PI / 2, regen: 9 }, p, { baseHp: (p.baseHp || 100) + 70 })));
    this.phase = 'count';
  }
  onDeath(a, by, o) { if (this.phase !== 'fight') return; this.phase = 'end'; this.endT = 1.5; this.over = true; this.winner = 1 - a.slot; this.how = o && o.kind; }
  rules(dt) {
    if (this.phase === 'count') { const c = Math.ceil(this.cd / .8); this.cd -= dt; if (this.cd <= 0) { this.phase = 'fight'; this.frozen = false; this.emit('go', {}); } else if (Math.ceil(this.cd / .8) !== c) this.emit('tick', { n: Math.ceil(this.cd / .8) }); return; }
    if (this.phase === 'fight') { this.time += dt; if (this.time > 22) { if (!this.ring) { this.ring = { hw: this.w / 2, hh: this.h / 2 }; this.emit('ring', {}); } const k = clamp((this.time - 22) / 14, 0, 1); this.ring.hw = this.w / 2 * (1 - k) + 50 * k; this.ring.hh = this.h / 2 * (1 - k) + 60 * k; if (this.time > 40) { this.ring.hw = this.ring.hh = 0; } } }
    else if (this.phase === 'end') { this.endT -= dt; if (this.endT <= 0) { this.phase = 'done'; this.emit('roundOver', { winner: this.winner }); } }
  }
}

root.AZ = { WEAPONS, GUNS, LADDER, GADGETS, PERKS, MODS, DUEL_MAPS, BIG_MAPS, DIFF, KINDS, WAVES, World, Gauntlet, Ladder, Duel, bot, clamp, wrap, turn, TAU };
if (typeof module !== 'undefined') module.exports = root.AZ;
})(typeof window !== 'undefined' ? window : globalThis);
