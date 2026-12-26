/* Arena Zero maps: every solid thing is an axis-aligned box in metres, so walking, shooting and lighting share one shape list.
   box: [x0,y0,z0,x1,y1,z1,material,tint]. props are extra shapes for the eye only. */
(function (root) {
'use strict';
class Build {
  constructor(o) { Object.assign(this, { boxes: [], props: [], lamps: [], flags: [], stations: [], noshade: [] }, o); }
  raw(x0, y0, z0, x1, y1, z1, m, t, soft) { const b = [Math.min(x0, x1), y0, Math.min(z0, z1), Math.max(x0, x1), y1, Math.max(z0, z1), m, t || 0]; if (soft) b.soft = 1; this.boxes.push(b); return b; }
  /* centre x,z and base y */
  box(x, y, z, w, h, d, m, t) { return this.raw(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, m, t); }
  /* wall along x (axis 'x') or z with openings [from,to,low,high] measured along the wall */
  wall(ax, a, b, c, y, h, t, m, holes, tint) {
    const put = (p, q, lo, hi) => { if (q - p < .02 || hi - lo < .02) return; ax === 'x' ? this.raw(p, y + lo, c - t / 2, q, y + hi, c + t / 2, m, tint) : this.raw(c - t / 2, y + lo, p, c + t / 2, y + hi, q, m, tint); };
    let p = a; for (const o of (holes || []).slice().sort((u, v) => u[0] - v[0])) { put(p, o[0], 0, h); put(o[0], o[1], 0, o[2]); put(o[0], o[1], o[3], h); if (o[2] > .3) this.trim(ax, o[0], o[1], c, y + o[2], t); p = o[1]; } put(p, b, 0, h);
  }
  trim(ax, a, b, c, y, t) { const k = .08; ax === 'x' ? this.props.push(['box', (a + b) / 2, y, c, b - a + .2, .07, t + k * 2, 'trim']) : this.props.push(['box', c, y, (a + b) / 2, t + k * 2, .07, b - a + .2, 'trim']); }
  /* steps rise toward dir: '+x','-x','+z','-z'; starts at x,z (centre of the low edge) */
  stairs(x, z, dir, w, rise, n, m, y) { y = y || 0; const s = rise / n, run = .34; for (let i = 0; i < n; i++) { const a = i * run, h = (i + 1) * s, L = n * run; if (dir === '+x') this.raw(x + a, y, z - w / 2, x + a + run, y + h, z + w / 2, m); if (dir === '-x') this.raw(x - a - run, y, z - w / 2, x - a, y + h, z + w / 2, m); if (dir === '+z') this.raw(x - w / 2, y, z + a, x + w / 2, y + h, z + a + run, m); if (dir === '-z') this.raw(x - w / 2, y, z - a - run, x + w / 2, y + h, z - a, m); } return n * run; }
  container(x, z, ax, tint, y) { y = y || 0; const w = ax === 'x' ? 6.06 : 2.44, d = ax === 'x' ? 2.44 : 6.06; this.box(x, y, z, w, 2.6, d, 'container', tint); this.props.push(['cframe', x, y, z, w, 2.6, d, tint, ax]); }
  /* container you can run through */
  tunnel(x, z, ax, tint) { const L = 3.03, W = 1.22, T = .08; if (ax === 'x') { this.raw(x - L, 0, z - W, x + L, 2.6, z - W + T, 'container', tint); this.raw(x - L, 0, z + W - T, x + L, 2.6, z + W, 'container', tint); this.raw(x - L, 2.5, z - W, x + L, 2.6, z + W, 'container', tint); } else { this.raw(x - W, 0, z - L, x - W + T, 2.6, z + L, 'container', tint); this.raw(x + W - T, 0, z - L, x + W, 2.6, z + L, 'container', tint); this.raw(x - W, 2.5, z - L, x + W, 2.6, z + L, 'container', tint); } }
  crate(x, z, s, y) { this.box(x, y || 0, z, s, s, s, 'crate'); }
  barrel(x, z, tint) { const b = this.box(x, 0, z, .6, .9, .6, 'none'); b.hide = 1; this.props.push(['barrel', x, 0, z, tint || 0]); }
  sandbags(x, z, ax, L) { const b = ax === 'x' ? this.box(x, 0, z, L, .95, .6, 'none') : this.box(x, 0, z, .6, .95, L, 'none'); b.hide = 1; this.props.push(['bags', x, 0, z, ax, L]); }
  barrier(x, z, ax) { const b = ax === 'x' ? this.box(x, 0, z, 2, .95, .5, 'none') : this.box(x, 0, z, .5, .95, 2, 'none'); b.hide = 1; this.props.push(['jersey', x, 0, z, ax]); }
  truck(x, z, ax, tint) { const s = ax === 'x'; const p = (dx, y, dz, w, h, d) => { const b = s ? this.box(x + dx, y, z + dz, w, h, d, 'none') : this.box(x + dz, y, z + dx, d, h, w, 'none'); b.hide = 1; }; p(-.9, 0, 0, 4.2, 1.15, 2.2); p(-.9, 1.15, 0, 4.2, 1.45, 2.2); p(2.3, 0, 0, 1.9, 2.15, 2.1); this.props.push(['truck', x, 0, z, ax, tint]); }
  bounds(m, h, tint) { const { w, d } = this, t = .5; this.raw(-w / 2 - t, 0, -d / 2 - t, w / 2 + t, h, -d / 2, m, tint); this.raw(-w / 2 - t, 0, d / 2, w / 2 + t, h, d / 2 + t, m, tint); this.raw(-w / 2 - t, 0, -d / 2, -w / 2, h, d / 2, m, tint); this.raw(w / 2, 0, -d / 2, w / 2 + t, h, d / 2, m, tint); }
}

/* ---------- 1. Drydock: a tight container yard ---------- */
function drydock() {
  const M = new Build({ id: 'drydock', name: 'Drydock', w: 38, d: 30, ground: 'asphalt', sun: [.55, .75, .35], sky: ['#5f8fc4', '#cfe0ea', '#f7e6c8'], sunCol: '#ffe9c9', amb: '#a9bfd6', fog: ['#c6d6e0', 30, 130], out: 'port' });
  M.bounds('concrete', 3.4);
  /* middle stack with a tunnel through it */
  M.tunnel(0, 0, 'x', 0); M.container(0, 2.55, 'x', 1); M.container(0, -2.55, 'x', 2); M.container(0, 0, 'x', 3, 2.6);
  M.crate(-4.1, 2.9, 1.2); M.crate(4.1, -2.9, 1.2);
  for (const s of [1, -1]) {
    M.container(-9.2 * s, 5.4 * s, 'z', s > 0 ? 2 : 1); M.container(9.2 * s, 5.4 * s, 'x', s > 0 ? 4 : 3); M.container(-9.2 * s, 5.4 * s, 'z', s > 0 ? 0 : 4, 2.6);
    M.tunnel(2.2 * s, 10.4 * s, 'z', s > 0 ? 1 : 2); M.container(-3.4 * s, 9.6 * s, 'x', s > 0 ? 3 : 0);
    M.crate(-6.2 * s, 11.6 * s, 1.2); M.crate(-5.2 * s, 12.7 * s, 1); M.crate(6.6 * s, 2.7 * s, 1.1);
    M.barrier(-13.6 * s, 0, 'z'); M.barrier(-13.8 * s, 9.6 * s, 'x'); M.barrier(6.6 * s, 11 * s, 'z'); M.barrel(12.6 * s, 8.2 * s, s > 0 ? 1 : 2); M.barrel(13.3 * s, 8 * s, 0); M.barrel(-15.6 * s, -5 * s, 1);
    M.sandbags(12.6 * s, 0, 'z', 3); M.crate(15.4 * s, 4.2 * s, 1.25); M.crate(15.4 * s, 4.2 * s, 1, 1.25); M.crate(16.4 * s, -3.4 * s, 1.2);
    /* raised loading deck in two corners */
    M.raw(12 * s, 0, 11.6 * s, 19 * s, 1.36, 15 * s, 'concrete', 1); M.stairs(12 * s - 4 * .34 * s, 13.3 * s, s > 0 ? '+x' : '-x', 2.4, 1.36, 4, 'concrete'); M.crate(17.2 * s, 13.6 * s, 1.1, 1.36);
    M.lamps.push([-17 * s, 5.2, -13.4 * s]);
  }
  M.spawnsA = [[-17, 0], [-16.8, 6], [-16.5, -8], [-17, 12.4]]; M.spawnsB = [[17, 0], [16.8, -6], [16.5, 8.6], [17, -12]];
  M.flags = [[-13.6, 5.2], [0, 0], [13.6, -5.2]]; M.stations = [['ammo', -17.8, 2], ['forge', 17.8, -1.6], ['armor', -9, -14.2], ['box', 8.6, 14.2]]; return M;
}

/* ---------- 2. Qasr: a desert town with a two-storey house in the middle ---------- */
function house(M, x0, z0, x1, z1, o) {
  const m = o.m || 'plaster', t = .3, h = 3; for (let f = 0; f < o.floors; f++) { const y = f * (h + .25), H = o.holes[f] || {}; M.wall('x', x0, x1, z0, y, h, t, m, H.n, o.t); M.wall('x', x0, x1, z1, y, h, t, m, H.s, o.t); M.wall('z', z0 + t / 2, z1 - t / 2, x0, y, h, t, m, H.w, o.t); M.wall('z', z0 + t / 2, z1 - t / 2, x1, y, h, t, m, H.e, o.t);
    const ty = y + h, S = o.shaft && f < o.floors - 1 ? o.shaft : null; const slab = (a, b, c, d) => { if (c - a > .05 && d - b > .05) M.raw(a, ty, b, c, ty + .25, d, f < o.floors - 1 ? 'planks' : 'roof'); };
    if (S) { slab(x0 - .15, z0 - .15, S[0], z1 + .15); slab(S[2], z0 - .15, x1 + .15, z1 + .15); slab(S[0], z0 - .15, S[2], S[1]); slab(S[0], S[3], S[2], z1 + .15); } else if (o.roof !== 0) slab(x0 - .15, z0 - .15, x1 + .15, z1 + .15); }
  if (o.parapet) { const y = o.floors * (h + .25), p = o.parapet; M.wall('x', x0 - .15, x1 + .15, z0, y, p, .3, m, o.pn, o.t); M.wall('x', x0 - .15, x1 + .15, z1, y, p, .3, m, o.ps, o.t); M.wall('z', z0, z1, x0, y, p, .3, m, o.pw, o.t); M.wall('z', z0, z1, x1, y, p, .3, m, o.pe, o.t); }
}
function qasr() {
  const M = new Build({ id: 'qasr', name: 'Qasr', w: 48, d: 40, ground: 'sand', sun: [-.5, .62, .42], sky: ['#3f7fc4', '#a9cbe2', '#f6dcae'], sunCol: '#ffe0ac', amb: '#b9c4d8', fog: ['#ead9b8', 35, 160], out: 'town' });
  M.bounds('plaster', 4.2, 1); const D = [0, 2.25], W = [1, 2.2];
  /* centre house, stairs inside, balcony over the market lane */
  house(M, -5.5, -4.5, 5.5, 4.5, { floors: 2, t: 2, shaft: [-5.2, -4.2, .9, -2.9], parapet: .5, holes: [ { n: [[2.4, 3.9, ...D]], s: [[-3.6, -2.1, ...D], [1.6, 3.4, ...W]], w: [[.8, 2.3, ...D]], e: [[-1.6, .1, ...W], [2, 3.5, ...D]] }, { n: [[-3.4, -1.8, ...W], [2, 3.8, ...W]], s: [[-1.1, 1.1, ...D], [-4.4, -3, ...W], [2.8, 4.4, ...W]], w: [[-1, .8, ...W]], e: [[-.9, .9, ...W]] } ] });
  M.stairs(.9, -3.55, '-x', 1.25, 3.25, 12, 'planks'); M.wall('x', -3.3, 5.35, -.6, 0, 3, .2, 'plaster', [[-.4, 1, ...D]], 2); M.wall('x', -4.4, .9, -2.8, 3.25, .95, .1, 'wood');
  M.raw(-2.6, 3, 4.65, 2.6, 3.25, 6.3, 'planks'); M.wall('x', -2.6, 2.6, 6.25, 3.25, .95, .1, 'wood'); M.wall('z', 4.65, 6.2, -2.55, 3.25, .95, .1, 'wood'); M.wall('z', 4.65, 6.2, 2.55, 3.25, .95, .1, 'wood'); for (const x of [-2.45, 2.45]) M.box(x, 0, 6.1, .18, 3, .18, 'wood');
  M.box(-1.4, 0, 1.9, 1.6, .8, .8, 'wood'); M.crate(4.6, -3.6, .9); M.box(3.8, 3.25, 2.6, 1.6, .75, .8, 'wood'); M.crate(-4.4, 3.7, 1, 3.25);
  /* west shops */
  house(M, -19, 5.2, -11, 13, { floors: 1, t: 0, parapet: .9, holes: [{ n: [[-15.8, -14.2, ...D]], e: [[6.6, 8.2, ...D], [9.6, 11.6, ...W]], s: [[-17.6, -16, ...W], [-13.4, -12, ...D]], w: [[8, 10, ...W]] }], pe: [[7, 9.4, 0, .9]] });
  M.stairs(-10.85 + .75, 13.3 - 1.2, '-z', 1.3, 3.25, 12, 'plaster'); M.raw(-10.85, 3, 6.6, -9.45, 3.25, 8.05, 'planks'); M.crate(-17.6, 6.6, 1.1); M.box(-14.4, 0, 9.6, 2.6, .95, .8, 'wood'); M.sandbags(-13, 11, 'x', 0.01 + 1.8);
  house(M, -19, -14, -10.5, -6.8, { floors: 1, t: 3, parapet: .4, holes: [{ s: [[-14, -12.4, ...D], [-17.8, -16, ...W]], e: [[-12.6, -11, ...D], [-9.6, -8, ...W]], n: [[-15.8, -13.6, ...W]], w: [[-11.6, -9.8, ...D]] }] }); M.crate(-11.8, -8, 1.1); M.box(-16.6, 0, -11.6, .8, .95, 2.4, 'wood');
  /* east garage and wall maze */
  house(M, 11.5, -13.4, 19.5, -5, { floors: 1, t: 1, parapet: .9, holes: [{ w: [[-11.4, -8.2, 0, 2.5]], s: [[13, 14.6, ...D], [16.6, 18.4, ...W]], n: [[14.8, 16.8, ...W]], e: [[-10, -8.4, ...D]] }], pw: [[-7.2, -5.6, 0, .9]] });
  M.stairs(10.6, -1.4, '-z', 1.4, 3.25, 12, 'plaster'); M.truck(15.8, -9.6, 'x', 1);
  house(M, 12, 5.6, 19, 13.6, { floors: 1, t: 2, parapet: .4, holes: [{ w: [[7, 8.6, ...D], [10.4, 12, ...W]], n: [[14.6, 16.2, ...D]], s: [[13, 14.8, ...W], [16.4, 18, ...D]], e: [[8.6, 10.4, ...W]] }] }); M.crate(17.8, 7, 1.2); M.crate(13.2, 12.5, 1); M.box(15.4, 0, 10, 2.4, .95, .8, 'wood');
  M.wall('x', -8.5, -3, 11, 0, 2.2, .35, 'plaster', [[-6.4, -5, 0, 2.2]], 1); M.wall('x', 2.6, 9, 11.4, 0, 1.15, .35, 'plaster', null, 1); M.wall('z', 12.8, 17, .2, 0, 2.6, .35, 'plaster', [[14, 15.6, 0, 2.6]], 1); M.wall('x', -7.6, -1.6, -10, 0, 2.6, .35, 'plaster', [[-4.8, -3.4, 0, 2.6]], 1); M.wall('x', 2, 8, -11.2, 0, 1.15, .35, 'plaster', null, 1); M.wall('z', -17, -13, -1, 0, 2.6, .35, 'plaster', null, 1);
  M.truck(5.5, -16.4, 'x', 3); M.truck(-6.8, 16.4, 'x', 0); M.crate(7.6, 8.4, 1.2); M.crate(8.7, 8.1, .9); M.crate(-7.8, -6.4, 1.2); M.crate(-8, 1.8, 1.1); M.crate(8.2, .4, 1.2); M.sandbags(8, 4.6, 'z', 2.4); M.sandbags(-7.8, -2.6, 'x', 2.2); M.barrel(-9.9, 3.8, 0); M.barrel(9.6, 13.2, 2); M.barrel(-20.8, 15, 1); M.barrel(20.6, -14.6, 1); M.sandbags(-21.2, 0, 'z', 3); M.sandbags(21.2, 1, 'z', 3); M.barrier(-15, 1.4, 'x'); M.barrier(15.4, .2, 'x');
  for (const p of [[-22.2, 17.6], [22, 17.4], [-21.8, -17.6], [9.6, -17.8], [1.6, 17.8]]) { const b = M.box(p[0], 0, p[1], .4, 5, .4, 'none'); b.hide = 1; M.props.push(['palm', p[0], 0, p[1]]); }
  for (const a of [[-10.95, 10.6, 'e', 0], [11.95, 11.2, 'w', 1], [-13.2, -6.75, 's', 2], [2.5, 4.68, 's', 1]]) M.props.push(['awning', a[0], 2.5, a[1], a[2], a[3]]);
  M.props.push(['wire', -10.8, 3.9, 6, -5.6, 5.6, 3], ['wire', 5.6, 5.8, -3, 11.4, 3.9, -7], ['wire', 5.6, 5.8, 3, 12, 3.5, 7]);
  M.spawnsA = [[-22.4, -3], [-22, 4], [-21.6, 10], [-22, -9]]; M.spawnsB = [[22.4, 4], [22, -2.4], [21.6, 11], [22, -11]]; M.flags = [[-14.8, 3], [-1, -2 + 3.6], [15, 3]]; M.stations = [['ammo', -23.2, 1.8], ['forge', 23.2, -4], ['armor', 0, -19.2], ['box', 8.6, 19.2]]; return M;
}

/* ---------- 3. Frostline: a night hangar in the snow ---------- */
function frostline() {
  const M = new Build({ id: 'frostline', name: 'Frostline', w: 46, d: 36, ground: 'snow', sun: [.35, .7, -.55], sky: ['#0b1630', '#26406b', '#6d86a8'], sunCol: '#9db8e8', amb: '#5b7199', fog: ['#4a607f', 18, 95], out: 'peaks', night: 1 });
  M.bounds('concrete', 3.6, 2); const D = [0, 2.4];
  /* hangar shell */
  const x = 11, z = 8.5, H = 6.4; M.wall('x', -x, x, -z, 0, H, .35, 'metal', [[-8, -5, 0, 3], [3.5, 5.2, ...D]]); M.wall('x', -x, x, z, 0, H, .35, 'metal', [[5, 8, 0, 3], [-5.2, -3.5, ...D]]); M.wall('z', -z + .17, z - .17, -x, 0, H, .35, 'metal', [[-2.6, 2.6, 0, 3.6]]); M.wall('z', -z + .17, z - .17, x, 0, H, .35, 'metal', [[-2.6, 2.6, 0, 3.6]]); M.raw(-x - .3, H, -z - .3, x + .3, H + .3, z + .3, 'metal');
  /* catwalk ring over the floor */
  M.raw(-x + .2, 3, -z + .2, x - .2, 3.15, -z + 2, 'grate'); M.raw(-x + .2, 3, z - 2, x - .2, 3.15, z - .2, 'grate'); M.raw(-1, 3, -z + 2, 1, 3.15, z - 2, 'grate');
  M.wall('x', -x + 1.9, x - .2, -z + 2, 3.15, .95, .07, 'rail', [[-1, 1, 0, .95]]); M.wall('x', -x + .2, x - 1.9, z - 2, 3.15, .95, .07, 'rail', [[-1, 1, 0, .95]]); M.wall('z', -z + 2, z - 2, -1, 3.15, .95, .07, 'rail'); M.wall('z', -z + 2, z - 2, 1, 3.15, .95, .07, 'rail');
  M.stairs(-x + 1, -z + 2 + 11 * .34, '-z', 1.5, 3.15, 11, 'metal'); M.stairs(x - 1, z - 2 - 11 * .34, '+z', 1.5, 3.15, 11, 'metal');
  M.container(-4.8, 3.6, 'x', 1); M.container(4.8, -3.6, 'x', 4); M.crate(-5, -3, 1.3); M.crate(-3.6, -3.4, 1); M.crate(5, 3, 1.3); M.crate(3.6, 3.4, 1); M.crate(-5, -3, .9, 1.3); M.barrel(-8.6, 5.6, 1); M.barrel(8.6, -5.6, 1); M.sandbags(0, 3.4, 'x', 2.4); M.sandbags(0, -3.4, 'x', 2.4);
  for (const s of [1, -1]) {
    M.truck(-16 * s, 8.6 * s, 'z', s > 0 ? 2 : 0); M.container(-16.6 * s, -6 * s, 'z', s > 0 ? 3 : 2); M.container(5 * s, 13 * s, 'x', s > 0 ? 0 : 1); M.crate(9.6 * s, 12.2 * s, 1.2); M.crate(-1.2 * s, 11.6 * s, 1.1); M.sandbags(-14 * s, 0, 'z', 3); M.barrier(-6 * s, 12.6 * s, 'x'); M.barrier(-10.4 * s, 14.6 * s, 'z'); M.barrier(16 * s, 4.4 * s, 'x'); M.barrel(-19 * s, 3 * s, 2); M.barrel(13.2 * s, 11 * s, 1); M.crate(-20 * s, -12 * s, 1.3); M.crate(18.6 * s, 13.6 * s, 1.2);
    M.lamps.push([-10.4 * s, 4.4, 9.6 * s], [13 * s, 5, -4 * s], [-13 * s, 5, -12 * s]); const b1 = M.box(-20.5 * s, 0, 15.6 * s, .5, 6, .5, 'none'); b1.hide = 1; M.props.push(['pine', -20.5 * s, 0, 15.6 * s]); const b2 = M.box(-13 * s, 0, 16.6 * s, .5, 6, .5, 'none'); b2.hide = 1; M.props.push(['pine', -13 * s, 0, 16.6 * s]); }
  M.lamps.push([-6, 5.9, 0], [6, 5.9, 0]);
  M.spawnsA = [[-21, 0], [-20.6, 5.6], [-20.6, -5], [-14.6, -8.6]]; M.spawnsB = [[21, 0], [20.6, -5.6], [20.6, 5], [14.6, 8.6]]; M.flags = [[-16.6, 3], [0, 0], [16.6, -3]]; M.stations = [['ammo', -22.2, -2], ['forge', 22.2, 2], ['armor', 0, 17.2], ['box', 0, -17.2]]; return M;
}

/* ---------- 4. Citadel: a roofless fort at sunset. In Nightfall its gates are shut until someone pays ---------- */
function citadel() {
  const M = new Build({ id: 'citadel', name: 'Citadel', w: 46, d: 34, ground: 'sand', sun: [-.72, .5, -.38], sky: ['#3b4a7a', '#d98a5e', '#ffd9a0'], sunCol: '#ffbe85', amb: '#b7a3b8', fog: ['#d9a37c', 30, 150], out: 'town', doors: [] }), H = 3.6, G = 2.7;
  M.bounds('plaster', 5, 1); const gate = (ax, a, b, c, cost, name) => M.doors.push({ cost, name, box: ax === 'z' ? [c - .12, 0, a, c + .12, G, b, 'metal', 0] : [a, 0, c - .12, b, G, c + .12, 'metal', 0] });
  for (const s of [1, -1]) { const f = (a, b, lo, hi) => s > 0 ? [a, b, lo, hi] : [-b, -a, lo, hi];
    /* long walls between the wings and the middle: three gaps each */
    M.wall('z', -17, 17, -8 * s, 0, H, .6, 'plaster', [f(-12, -9.4, 0, G), f(1, 3.6, 0, G), f(8, 10.6, 0, G), f(-4.6, -2.4, 1.1, 2.3)], 2);
    /* wings are split, with a wide gap that never closes */
    M.wall('x', s > 0 ? -23 : 8.3, s > 0 ? -8.3 : 23, -1.5 * s, 0, H, .5, 'plaster', [f(-18, -14.6, 0, G)], 0);
    /* court walls */
    M.wall('x', -7.7, 7.7, -5.4 * s, 0, H, .5, 'plaster', [f(-5.4, -2.8, 0, G), f(1.4, 4.4, 1.1, 2.3)], 3);
    /* rampart you can climb, over the wing's outer corner */
    M.raw(-23 * s, 0, -17 * s, -16.4 * s, 1.36, -12.6 * s, 'concrete', 1); M.stairs(-16.4 * s + 4 * .34 * s, -14.8 * s, s > 0 ? '-x' : '+x', 2.4, 1.36, 4, 'concrete'); M.crate(-20.6 * s, -14 * s, 1.1, 1.36); M.sandbags(-13.4 * s, -6 * s, 'x', 2.4);
    M.crate(-20.8 * s, -5.6 * s, 1.25); M.crate(-20.6 * s, -5.4 * s, .9, 1.25); M.barrel(-10 * s, -14.6 * s, 1); M.barrel(-9.4 * s, -13.9 * s, 0); M.crate(-11 * s, -4.6 * s, 1.1);
    /* second yard of the wing */
    M.truck(-13.6 * s, 7.4 * s, 'z', s > 0 ? 1 : 3); M.sandbags(-18.6 * s, 6.4 * s, 'z', 2.6); M.crate(-20.4 * s, 12.6 * s, 1.25); M.crate(-19.1 * s, 13 * s, 1); M.barrier(-11 * s, 13.6 * s, 'x'); M.barrel(-9.5 * s, 5.6 * s, 2);
    /* halls north and south: half roofed */
    M.raw(-7.7 * s, H - .25, -16.8 * s, -.6 * s, H, -5.65 * s, 'planks'); M.box(-.8 * s, 0, -11 * s, .5, H - .25, .5, 'wood'); M.crate(-6.2 * s, -14.8 * s, 1.2); M.box(2.4 * s, 0, -12.6 * s, 2.6, .95, .9, 'wood'); M.crate(5.8 * s, -8 * s, 1.25); M.sandbags(-3.4 * s, -11.4 * s, 'x', 2); M.barrel(6.9 * s, -15.6 * s, 0);
    /* court */
    M.crate(-5.8 * s, -3.6 * s, 1.1); M.sandbags(3.6 * s, 2.4 * s, 'x', 2); M.barrier(-4 * s, 1.6 * s, 'z'); M.lamps.push([-12 * s, 3.4, -9 * s]);
    const q = M.box(-22 * s, 0, 15.6 * s, .4, 5, .4, 'none'); q.hide = 1; M.props.push(['palm', -22 * s, 0, 15.6 * s]);
  }
  M.box(0, 0, 0, 2.6, .8, 2.6, 'plaster', 1); M.box(0, .8, 0, .9, 2.6, .9, 'plaster', 3);
  gate('z', 1, 3.6, -8, 750, 'court gate'); gate('z', -12, -9.4, -8, 750, 'north hall'); gate('z', 8, 10.6, -8, 1000, 'south hall');
  gate('z', -10.6, -8, 8, 1250, 'east yard'); gate('z', -3.6, -1, 8, 1250, 'east yard'); gate('z', 9.4, 12, 8, 1250, 'east wing');
  M.spawnsA = [[-21, 4], [-21, 1], [-16, 11], [-21.4, -8.4]]; M.spawnsB = [[21, -4], [21, -1], [16, -11], [21.4, 8.4]]; M.flags = [[-15, 3], [0, 3.4], [15, -3]];
  M.stations = [['ammo', -22.4, 9.6], ['wind', -22.4, -10.6], ['box', 3.2, -4.7], ['vigor', -3, -16.4], ['hands', 3, 16.4], ['armor', 6.2, 16.4], ['forge', 22.4, -9.6], ['hot', 22.4, 11]]; return M;
}
/* ---------- 5. Metro: a closed underground station. Run through the trains, cross over the bridge ---------- */
function metro() {
  const M = new Build({ id: 'metro', name: 'Metro', w: 54, d: 26, ground: 'floor', sun: [.2, .9, .3], sky: ['#0c0f14', '#1a2028', '#2a3038'], sunCol: '#cfe0f0', amb: '#b9c6cf', fog: ['#39444b', 22, 85], out: 'none', night: 1, indoor: 1, lampCol: '#e6f1ff' }), D = [0, 2.5], H = 6.6;
  M.bounds('tile', H); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const b = M.raw(-27 + i * 9, H, -13 + j * 26 / 3, -18 + i * 9, H + .3, -13 + (j + 1) * 26 / 3, 'concrete', 1); b.lid = 1; }
  /* a carriage you can run through: low floor, doors on both long sides and in both ends */
  const car = (x0, z0, t) => { const L = 8, W = 3, y = .24, h = 2.35; M.raw(x0, 0, z0, x0 + L, y, z0 + W, 'steel', 1); M.raw(x0, y + h, z0, x0 + L, y + h + .2, z0 + W, 'steel', t); const holes = [[x0 + 1.2, x0 + 2.8, 0, 2.05], [x0 + 5.2, x0 + 6.8, 0, 2.05], [x0 + 3.2, x0 + 4.8, .95, 1.85]];
    for (const c of [z0 + .06, z0 + W - .06]) M.wall('x', x0, x0 + L, c, y, h, .12, 'steel', holes, t); for (const c of [x0 + .06, x0 + L - .06]) M.wall('z', z0 + .12, z0 + W - .12, c, y, h, .12, 'steel', [[z0 + .85, z0 + 2.15, 0, 2.05]], t);
    for (const [a, c] of [[x0 + 3.1, z0 + .42], [x0 + 3.1, z0 + W - .42]]) M.box(a + .9, y, c, 1.7, .42, .5, 'plain', 2); for (const a of [x0 + 2, x0 + 6]) M.props.push(['pole', a, y, z0 + W / 2, h]); M.props.push(['stripe', x0 + L / 2, .72, z0 + W / 2], ['glow', x0 + L / 2, y + h - .05, z0 + W / 2, 6, .05, .3]); };
  for (const s of [1, -1]) {
    /* two carriages on each track */ car(s > 0 ? -18.4 : 10.4, s > 0 ? 1 : -4, 0); car(s > 0 ? -10 : 2, s > 0 ? 1 : -4, 0);
    M.props.push(['rail', 9 * s, 0, 2.5 * s, 18]);
    /* bridge stairs, one from each platform */ M.stairs((2.6 + 12 * .34) * s, 9.4 * s, s > 0 ? '-x' : '+x', 1.8, 3.6, 12, 'concrete'); M.wall('x', s > 0 ? 2.6 : -6.7, s > 0 ? 6.7 : -2.6, 10.45 * s, 0, 3.6, .2, 'tile', null, 1);
    /* pillars along both platforms */ for (const x of [-15.5, -9.5, 9.5, 15.5]) { M.box(x, 0, 7.4 * s, .8, H, .8, 'tile', 1); M.props.push(['sign', x, 2.6, 7.4 * s]); }
    /* kiosks, benches, machines */ M.box(-12.5 * s, 0, 11.6 * s, 3.4, 2.7, 1.9, 'tile', 2); M.box(-6 * s, 0, 12.4 * s, 1.1, 1.95, .9, 'plain', 0); M.box(-4.7 * s, 0, 12.4 * s, 1.1, 1.95, .9, 'plain', 1); for (const x of [12.4 * s, 6.2 * s]) M.box(x, 0, 6.2 * s, 2.2, .5, .7, 'wood'); M.box(12.5 * s, 0, 7.6 * s, 2.4, 1.1, .5, 'plain', 3); M.sandbags(9.4 * s, 10.6 * s, 'z', 2.2); M.crate(16.6 * s, 11.8 * s, 1.2); M.crate(-17.6 * s, 5.2 * s, 1.1); M.sandbags(16.2 * s, 2.4 * s, 'z', 2.4); M.barrier(6 * s, 2.6 * s, 'z'); M.crate(11.2 * s, 3.2 * s, 1.15);
    /* ticket hall at each end */ M.wall('z', -13, 13, 19.8 * s, 0, H, .5, 'tile', [[-10.6, -7.6, 0, 3], [-1.6, 1.6, 0, 3], [7.6, 10.6, 0, 3], [-5.4, -3.2, 1.05, 2.2], [3.2, 5.4, 1.05, 2.2]], 2);
    M.box(22.6 * s, 0, 4.6 * s, .6, 1.05, 3.4, 'plain', 3); M.box(22.6 * s, 0, -4.6 * s, .6, 1.05, 3.4, 'plain', 3); M.box(24.8 * s, 0, 9.6 * s, 1.3, 1.95, 1.1, 'plain', s > 0 ? 0 : 1);
    M.lamps.push([-13 * s, 5.9, 8.6 * s], [0, 5.9, 8.6 * s], [13 * s, 5.9, 8.6 * s], [23.4 * s, 5.4, 0], [14 * s, 5.6, 0]); for (const x of [-13, 0, 13]) M.props.push(['glow', x * s, H - .06, 8.6 * s, 7, .08, .4]); M.props.push(['glow', 23.4 * s, H - .06, 0, .4, .08, 9], ['glow', 12 * s, H - .06, 0, 9, .08, .3], ['name', 19.5 * s, 4.7, 0, 'z'], ['line', 0, 0, 4.75 * s]);
  }
  /* the bridge over the tracks */
  M.raw(-2.6, 3.36, -10.4, 2.6, 3.6, 10.4, 'concrete', 0); const gap = [[-3.6, -1.6, 0, .95], [1.6, 3.6, 0, .95]]; for (const s of [1, -1]) { const g = gap.concat(s > 0 ? [[8.4, 10.4, 0, .95]] : [[-10.4, -8.4, 0, .95]]); M.wall('z', -10.4, 10.4, 2.55 * s, 3.6, .95, .1, 'steel', g, 1); M.wall('x', -2.6, 2.6, 10.35 * s, 3.6, .95, .1, 'steel', null, 1); M.box(1.9 * s, 0, 5.4 * s, .5, 3.36, .5, 'tile', 1); M.box(-1.9 * s, 0, 5.4 * s, .5, 3.36, .5, 'tile', 1); } M.box(0, 3.6, 0, 1.8, 1, .7, 'plain', 3);
  M.spawnsA = [[-25.6, 0], [-25, 5.4], [-25, -5.4], [-22, 9]]; M.spawnsB = [[25.6, 0], [25, -5.4], [25, 5.4], [22, -9]]; M.flags = [[-14.6, 9.4], [0, 0], [14.6, -9.4]]; M.stations = [['ammo', -26.4, 11], ['forge', 26.4, -11], ['armor', 1.6, 12.4], ['box', -1.6, -12.4]]; return M;
}

/* ---------- 6. Selva: a stepped temple in the jungle. Climb it from two sides or run through the tunnel under it ---------- */
function selva() {
  const M = new Build({ id: 'selva', name: 'Selva', w: 54, d: 44, ground: 'grass', sun: [.42, .8, -.4], sky: ['#3f86b8', '#a9d3cf', '#f1f0c8'], sunCol: '#fff0c4', amb: '#a7c3a4', fog: ['#b7d3b4', 28, 120], out: 'jungle' }), D = [0, 2.3], W = [1, 2.15];
  M.bounds('stone', 3.8, 1);
  /* temple: three tiers with a tunnel along x */
  for (const s of [1, -1]) { M.raw(-8, 0, 1.3 * s, 8, 1.2, 8 * s, 'stone', 0); M.raw(-6, 1.2, 1.3 * s, 6, 2.4, 6 * s, 'stone', 0); /* wide stairs on the long sides */ const z0 = 8 + 4 * .34; for (let i = 0; i < 12; i++) M.raw(-1.7, 0, (z0 - i * .34) * s, 1.7, .3 * (i + 1), (z0 - (i + 1) * .34) * s, 'stone', 1); M.raw(-1.7, 0, (z0 - 12 * .34) * s, 1.7, 3.6, 4 * s, 'stone', 1); for (const x of [-2.05, 2.05]) M.raw(x - .35, 0, 9 * s, x + .35, 1.75, 6.6 * s, 'stone', 2);
    /* shrine on top */ for (const x of [-2.4, 2.4]) M.box(x, 3.6, 2.2 * s, .6, 2.3, .6, 'stone', 1); M.crate(-7.2 * s, 5 * s, .9, 1.2); M.box(5.2 * s, 2.4, 4.6 * s, 1.1, .95, 1.1, 'stone', 2); }
  M.raw(-4, 2.4, -4, 4, 3.6, 4, 'stone', 0); M.raw(-6, 2.15, -1.3, -4, 2.4, 1.3, 'stone', 1); M.raw(4, 2.15, -1.3, 6, 2.4, 1.3, 'stone', 1); M.raw(-3.1, 5.9, -2.9, 3.1, 6.3, 2.9, 'stone', 1); M.raw(-2, 6.3, -1.8, 2, 6.7, 1.8, 'stone', 0); M.box(0, 3.6, 0, 1.5, .9, 1, 'stone', 2); M.props.push(['idol', 0, 4.5, 0]);
  for (const s of [1, -1]) { const R4 = (a, b) => s > 0 ? [a, b] : [-b, -a], hz = (a, b, ...q) => [...R4(a, b), ...q];
    /* ruined house with a roof you can reach */ const X = R4(-21.5, -13.5), Z = R4(9, 17); house(M, X[0], Z[0], X[1], Z[1], { floors: 1, m: 'stone', t: 1, parapet: .5, holes: [s > 0 ? { n: [hz(-18.4, -16.6, ...D)], e: [hz(10.4, 12, ...D), hz(13.6, 15.6, ...W)], s: [hz(-20, -18, ...W)], w: [hz(12, 14, ...D)] } : { s: [hz(-18.4, -16.6, ...D)], w: [hz(10.4, 12, ...D), hz(13.6, 15.6, ...W)], n: [hz(-20, -18, ...W)], e: [hz(12, 14, ...D)] }], [s > 0 ? 'pe' : 'pw']: [hz(15.2, 17, 0, .5)] });
    M.stairs(-12.55 * s, 11.9 * s, s > 0 ? '+z' : '-z', 1.4, 3.25, 12, 'stone'); M.box(-17.4 * s, 0, 13.6 * s, 2.2, .95, 1, 'stone', 2);
    /* broken walls */ M.wall('x', ...R4(11, 20), 7.4 * s, 0, 2.7, .7, 'stone', [hz(13.2, 15, 0, 2.7)], 1); M.wall('z', ...R4(8.6, 15), 11 * s, 0, 1.15, .7, 'stone', null, 0); M.wall('z', ...R4(-7, -1.5), -13.4 * s, 0, 2.7, .7, 'stone', [hz(-4.8, -3.2, 0, 2.7)], 2); M.wall('x', ...R4(-24, -18.6), -8.4 * s, 0, 1.15, .7, 'stone', null, 1); M.wall('x', ...R4(-9, -4), 15.6 * s, 0, 2.4, .7, 'stone', [hz(-7.4, -5.8, 0, 2.4)], 0);
    /* giant trees, rocks, a hollow log */ for (const [x, z, k] of [[-10.6, 11.4, 1], [14.6, 14.6, 1.2], [20.4, 1.6, 1], [-8.6, -13.6, 1.1], [4.6, 18.4, .9]]) { const b = M.box(x * s, 0, z * s, 1.5 * k, 9, 1.5 * k, 'none'); b.hide = 1; M.props.push(['ceiba', x * s, 0, z * s, k]); }
    for (const [x, z, a, h] of [[17.6, 10.6, 2.1, 1.35], [-19.6, 3.4, 2, 1.1], [7.6, 13, 1.7, 1.05], [-3.6, 12.4, 1.5, .95], [11.4, 3.4, 1.4, 1], [22.6, -13.6, 2.3, 1.5]]) { const b = M.box(x * s, 0, z * s, a, h, a * .85, 'none'); b.hide = 1; M.props.push(['rock', x * s, 0, z * s, a, h]); }
    const lx = 17.6 * s, lz = -3.4 * s; for (const q of [-1, 1]) { const b = M.raw(lx - 2.6, 0, lz + q * 1.25 - .16, lx + 2.6, 2.3, lz + q * 1.25 + .16, 'none'); b.hide = 1; } { const b = M.raw(lx - 2.6, 2.3, lz - 1.41, lx + 2.6, 2.75, lz + 1.41, 'none'); b.hide = 1; } M.props.push(['log', lx, 0, lz]);
    M.crate(-22.6 * s, 6.4 * s, 1.2); M.crate(12.6 * s, 18.4 * s, 1.2); M.sandbags(-20.4 * s, -2 * s, 'z', 2.6); M.sandbags(9.8 * s, -4.6 * s, 'z', 2.2); M.barrel(-23.8 * s, 19.6 * s, 2); M.barrel(8.8 * s, 20 * s, 0);
    M.props.push(['column', 10.6 * s, 0, 10.8 * s, 0], ['column', -10.4 * s, 0, 5.4 * s, 1]); for (const [x, z] of [[10.6, 10.8], [-10.4, 5.4]]) { const b = M.box(x * s, 0, z * s, .8, x > 0 ? 2.6 : 1.3, .8, 'none'); b.hide = 1; }
  }
  M.props.push(['stream', 0, 0, -18.6], ['ferns', 0, 0, 0]);
  M.spawnsA = [[-25.4, 0], [-25, 5.4], [-25, -5.4], [-24, 12]]; M.spawnsB = [[25.4, 0], [25, -5.4], [25, 5.4], [24, -12]]; M.flags = [[-16.4, 5.4], [0, 0], [16.4, -5.4]]; M.stations = [['ammo', -26.2, -14], ['forge', 26.2, 14], ['armor', 10, 21.2], ['box', -10, -21.2]]; return M;
}
/* ---------- 7. Halden: an island for the battle royale, seven places and open ground between them ---------- */
function halden() {
  const M = new Build({ id: 'halden', name: 'Halden', w: 150, d: 150, cell: 1, big: 1, ground: 'grass', sun: [.5, .68, -.42], sky: ['#4a88c6', '#bcd6e6', '#f4ead0'], sunCol: '#ffeccb', amb: '#b3c6d6', fog: ['#c3d5dc', 45, 170], out: 'sea' }), D = [0, 2.35], W = [1, 2.2];
  const rnd = (s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; })(4711), clear = []; M.chests = []; M.places = [];
  const place = (n, x, z, r) => { M.places.push([x, z, n]); clear.push([x, z, r]); };
  /* build something around 0,0 and set it down turned by quarter turns */
  const stamp = (cx, cz, q, f) => { const N = new Build({}); N.chests = []; f(N); const T = (x, z) => q === 1 ? [-z, x] : q === 2 ? [-x, -z] : q === 3 ? [z, -x] : [x, z]; for (const b of N.boxes) { const [a, c] = T(b[0], b[2]), [e, g] = T(b[3], b[5]), n = M.raw(cx + a, b[1], cz + c, cx + e, b[4], cz + g, b[6], b[7]); if (b.hide) n.hide = 1; } for (const p of N.props) { const [x, z] = T(p[1], p[3]), o = p.slice(); o[1] = cx + x; o[3] = cz + z; if (o[0] === 'box' && q % 2) { const w = o[4]; o[4] = o[6]; o[6] = w; } M.props.push(o); } for (const [x, y, z] of N.chests) { const [a, c] = T(x, z); M.chests.push([cx + a, y, cz + c]); } };
  const home = t => N => { /* two floors, stairs inside, a chest on each */
    house(N, -6, -5, 6, 5, { floors: 2, t, shaft: [-3.5, -4.7, .8, -2.4], parapet: .5, holes: [{ n: [[2.6, 4.8, ...D]], s: [[-1, 1.2, ...D], [-4.6, -2.8, ...W], [2.8, 4.6, ...W]], w: [[-.4, 1.8, ...D]], e: [[1, 3.2, ...D], [-3, -1.2, ...W]] }, { n: [[2.4, 4.6, ...W], [-3, -.6, ...W]], s: [[-4.4, -2.4, ...W], [-1, 1, ...W], [2.6, 4.6, ...W]], w: [[-1, 1.4, ...W]], e: [[-1, 1.4, ...W]] }] });
    N.stairs(.6, -3.6, '-x', 2.1, 3.25, 12, 'planks'); N.wall('x', -3.5, .8, -2.3, 3.25, .95, .1, 'wood'); N.box(3.6, 0, -1.6, 1.8, .8, .9, 'wood'); N.box(-4.6, 0, 3.6, .9, 1, 1.4, 'wood'); N.box(4.4, 3.25, 2.4, 1, .8, 1.8, 'wood'); N.chests.push([-4.8, 0, -.9], [4.6, 3.25, -3.6]); };
  const hut = t => N => { house(N, -4.5, -4, 4.5, 4, { floors: 1, t, parapet: .5, pn: [[2.3, 4.4, 0, .5]], holes: [{ n: [[-3, -1, ...D]], s: [[.4, 2.6, ...D], [-3.2, -1.4, ...W]], w: [[-1, 1, ...W]], e: [[-1.6, .6, ...W]] }] }); N.stairs(7.4, -5.3, '-x', 2, 3.25, 12, 'plaster'); N.box(-3, 0, 2.6, 1.6, .85, .8, 'wood'); N.raw(2.3, 3, -6.3, 3.4, 3.25, -4.1, 'planks'); N.chests.push([-3.4, 0, .6]); };
  const shed = N => { /* a hall with two big doors and one level of shelves */
    const h = 5.4; N.wall('x', -11, 11, -7, 0, h, .3, 'steel', [[-9, -5, 0, 3.4], [2, 4, 0, 2.4]], 0); N.wall('x', -11, 11, 7, 0, h, .3, 'steel', [[5, 9, 0, 3.4], [-4, -2, 0, 2.4]], 0); N.wall('z', -6.85, 6.85, -11, 0, h, .3, 'steel', [[1, 5, 1.2, 2.6]], 1); N.wall('z', -6.85, 6.85, 11, 0, h, .3, 'steel', [[-5, -1, 0, 3.4]], 1); N.raw(-11.3, h, -7.3, 11.3, h + .25, 7.3, 'metal', 0);
    N.raw(-10.8, 2.4, 3.6, 3, 2.6, 6.8, 'grate'); for (const x of [-10.6, -4, 2.8]) N.box(x, 0, 3.8, .2, 2.4, .2, 'metal'); N.stairs(6.4, 5.2, '-x', 2.2, 2.6, 10, 'steel'); for (const [x, z, s, y] of [[-2.4, -4.6, 1.4, 0], [-.8, -4.4, 1.2, 0], [-2.2, -4.6, 1.1, 1.4], [4.6, .4, 1.4, 0], [-7, .6, 1.3, 0], [-5.6, .2, 1.1, 0], [8.8, 3.4, 1.2, 0]]) N.crate(x, z, s, y); N.chests.push([-9.6, 0, 1.6], [-8, 2.6, 5.4], [9.6, 0, -5.6]); };
  const barn = N => { const h = 5; N.wall('x', -8, 8, -5.5, 0, h, .25, 'planks', [[-6, -4, ...W], [2, 4.2, ...D]], 0); N.wall('x', -8, 8, 5.5, 0, h, .25, 'planks', [[-3, -.8, ...D], [4, 6, ...W]], 0); for (const x of [-8, 8]) N.wall('z', -5.4, 5.4, x, 0, h, .25, 'planks', [[-2, 2, 0, 3.4]], 0); for (let i = 0; i < 4; i++) N.raw(-8.4, h + i * .45, -5.9 + i * 1.5, 8.4, h + .45 + i * .45, 5.9 - i * 1.5, 'wood', 0); N.raw(-7.8, 2.5, -5.3, -2, 2.7, 5.3, 'planks'); N.stairs(1.9, 4, '-x', 2, 2.7, 11, 'planks'); for (const [x, z, y] of [[4, -3.6, 0], [5.6, -3.4, 0], [4.8, -3.6, 1], [6, 3.6, 0], [-6.4, -3.8, 0]]) hay(N, x, z, y); N.chests.push([-6.8, 2.7, -3.8], [6.6, 0, .4]); };
  const hay = (N, x, z, y) => { const b = N.box(x, y || 0, z, 1.5, 1, 1.2, 'none'); b.hide = 1; N.props.push(['hay', x, y || 0, z]); }, tent = (x, z) => { for (const s of [-1.45, 1.45]) { const b = M.box(x, 0, z + s, 4, 1.5, .3, 'none'); b.hide = 1; } const b = M.box(x, 1.5, z, 4, .9, 1.6, 'none'); b.hide = 1; M.props.push(['tent', x, 0, z]); }, rock = (x, z, w, h) => { const b = M.box(x, 0, z, w, h, w * .85, 'none'); b.hide = 1; M.props.push(['rock', x, 0, z, w, h]); }, tree = (x, z, k) => { const b = M.box(x, 0, z, .5, 6, .5, 'none'); b.hide = 1; M.props.push([k ? 'fir' : 'oak', x, 0, z]); };
  for (const s of [-1, 1]) { M.raw(-75.5, 0, 75 * s, 75.5, 2.6, 75.6 * s, 'stone', 1); M.raw(75 * s, 0, -75, 75.6 * s, 2.6, 75, 'stone', 1); }
  /* roads */ for (const s of [-1, 1]) { M.raw(-75, 0, 25 * s - 2.4, 75, .04, 25 * s + 2.4, 'asphalt'); M.raw(25 * s - 2.4, 0, -75, 25 * s + 2.4, .06, 75, 'asphalt'); clear.push(['z', 25 * s, 3.4], ['x', 25 * s, 3.4]); }
  /* middle: a stepped hill with a lookout */ place('Radio Hill', 0, 0, 16); for (let i = 0; i < 6; i++) M.raw(-14 + i * 1.7, 0, -12 + i * 1.5, 14 - i * 1.7, .42 * (i + 1), 12 - i * 1.5, 'grass', 0); const Y = 2.52; M.box(0, Y, 0, 4.4, 2.7, 4.4, 'concrete', 1); M.stairs(-2.2 - 10 * .34, 0, '+x', 2, 2.7, 10, 'concrete', Y); for (const [a, b, c, d] of [[-2.2, -2.2, 2.2, -1.95], [-2.2, 1.95, 2.2, 2.2], [1.95, -2, 2.2, 2]]) M.raw(a, Y + 2.7, b, c, Y + 3.6, d, 'concrete', 0); M.props.push(['mast', .9, Y + 2.7, 1.2]); M.chests.push([1, Y + 2.7, -1], [3.6, Y, 1.4]); M.sandbags(-9.4, -9.6, 'x', 3); M.crate(9.6, 6.4, 1.2, .84);
  /* docks */ place('Docks', -48, -48, 19); { const C = (x, z, a, t, y) => M.container(-48 + x, -48 + z, a, t, y); C(-12, -10, 'x', 0); C(-12, -7.3, 'x', 1); C(-12, -10, 'x', 3, 2.6); C(10, -11, 'z', 2); C(12.6, -11, 'z', 4); C(10, -11, 'z', 1, 2.6); C(0, 0, 'x', 2); C(0, 2.6, 'x', 0); C(0, 0, 'x', 4, 2.6); C(-12, 9, 'z', 3); C(12, 8, 'x', 1); C(12, 10.7, 'x', 0); C(4, -13, 'x', 3); M.tunnel(-52, -58, 'z', 1); M.tunnel(-40, -42, 'x', 2); M.tunnel(-56, -37, 'x', 4); for (const [x, z, s] of [[-4.4, 2, 1.2], [4.4, -1, 1.2], [-8.8, -10, 1.3], [7.6, 13, 1.2], [-9, 13, 1.1], [15.4, -3, 1.2]]) M.crate(-48 + x, -48 + z, s); M.truck(-40, -56, 'x', 2); M.barrel(-57, -46, 0); M.barrel(-56.2, -45.4, 1); M.chests.push([-52, 0, -58], [-40, 0, -42], [-51.6, 0, -50.4], [-33.4, 0, -51]); }
  /* old town */ place('Old Town', 4, -52, 23); stamp(-7, -60, 0, home(0)); stamp(13, -62, 2, home(2)); stamp(-9, -40, 1, hut(1)); stamp(14, -42, 3, home(3)); M.truck(3, -51, 'z', 1); M.sandbags(-1, -48, 'x', 3); M.box(3, 0, -40, 2.4, 1, 2.4, 'stone', 1); M.barrier(4, -66, 'x'); M.crate(-15, -51, 1.2); M.chests.push([3, 0, -45]);
  /* camp */ place('Camp', -52, 0, 15); for (const [x, z] of [[-60, -6], [-60, 2], [-60, 10], [-44, -8]]) tent(x, z); M.sandbags(-38, 0, 'z', 4); M.sandbags(-52, 13, 'x', 4); M.sandbags(-50, -13, 'x', 3); M.truck(-50, 4, 'z', 0); M.crate(-46, 8, 1.3); M.crate(-47.4, 8.2, 1.1); M.barrel(-55, 6, 1); M.chests.push([-52.6, 0, -2], [-46.6, 0, 10], [-65.6, 0, 6]);
  /* depot */ place('Depot', 52, 0, 19); stamp(52, -6, 0, shed); M.container(48, 11, 'x', 1); M.container(56, 13, 'z', 3); M.truck(40, 9, 'x', 3); M.barrier(38, -6, 'z'); M.barrier(38, 0, 'z'); M.crate(63, 9, 1.3); M.chests.push([51.8, 0, 13.6], [67, 0, -8]);
  /* farm */ place('Farm', -50, 50, 19); stamp(-52, 44, 0, barn); stamp(-56, 62, 0, hut(3)); for (const [x, z] of [[-40, 56], [-38.4, 56.4], [-42, 62], [-36, 48], [-62, 53]]) hay(M, x, z); M.wall('x', -44, -34, 64, 0, 1.1, .2, 'wood', [[-40, -38, 0, 1.1]]); M.truck(-39, 40, 'z', 3); M.chests.push([-44, 0, 56], [-65, 0, 46]);
  /* ruins */ place('Ruins', 2, 52, 17); for (const [ax, a, b, c, h, H, t] of [['x', -12, -2, 42, 2.7, [[-8, -5.8, 0, 2.7]], 1], ['x', 4, 14, 44, 1.2, null, 0], ['z', 44, 56, -12, 2.7, [[49, 51.2, 0, 2.7]], 2], ['z', 48, 60, 14, 2.7, [[53, 55.2, 0, 2.7]], 1], ['x', -8, 8, 62, 2.7, [[-1.2, 1.2, 0, 2.7]], 0], ['z', 50, 57, 4, 1.2, null, 1], ['x', -9, -2, 54, 2.7, [[-6, -3.8, 0, 2.7]], 2]]) M.wall(ax, a, b, c, 0, h, .7, 'stone', H, t); for (const [x, z, k] of [[0, 48, 0], [6, 48, 1], [9, 57, 0], [-6, 58, 1]]) { const b = M.box(x, 0, z, .8, k ? 1.3 : 2.6, .8, 'none'); b.hide = 1; M.props.push(['column', x, 0, z, k]); } rock(10, 50, 2, 1.2); M.chests.push([-9, 0, 45], [10, 0, 60], [-5, 0, 51], [6.4, 0, 53]);
  /* village */ place('Village', 52, 50, 20); stamp(44, 42, 1, home(1)); stamp(62, 44, 2, hut(2)); stamp(46, 62, 0, hut(0)); stamp(63, 62, 3, home(2)); M.truck(54, 53, 'x', 1); M.sandbags(53, 45, 'z', 3); M.crate(38, 53, 1.2); M.barrel(56, 58, 2); M.chests.push([52.6, 0, 58.6]);
  /* open ground: trees, rocks and cover, never on a road or in a place */
  const far = (x, z, m) => clear.every(c => c[0] === 'x' ? Math.abs(x - c[1]) > c[2] + m : c[0] === 'z' ? Math.abs(z - c[1]) > c[2] + m : Math.hypot(x - c[0], z - c[1]) > c[2] + m), used = []; for (let i = 0; i < 900 && used.length < 120; i++) { const x = (rnd() - .5) * 142, z = (rnd() - .5) * 142, k = rnd(); if (!far(x, z, .8) || used.some(u => Math.hypot(u[0] - x, u[1] - z) < 4.6)) continue; used.push([x, z]); if (k < .56) tree(x, z, rnd() < .45); else if (k < .8) rock(x, z, 1.4 + rnd() * 1.6, .9 + rnd() * .8); else if (k < .86) M.crate(x, z, 1.2); else if (k < .92) hay(M, x, z); else M.sandbags(x, z, rnd() < .5 ? 'x' : 'z', 2.6); if (used.length % 13 === 0) M.chests.push([x + 1.7, 0, z + 1.4]); }
  for (const s of [-1, 1]) { M.barrier(12 * s, -26, 'x'); M.barrier(-34 * s, 24, 'x'); M.barrier(26, 38 * s, 'z'); M.barrier(-24, 12 * s, 'z'); M.truck(25 * s, -10 * s, 'z', s > 0 ? 0 : 2); }
  M.spawnsA = [[-25, 0]]; M.spawnsB = [[25, 12]]; M.flags = [[-25, 0], [0, -25], [25, 12]]; M.stations = [['ammo', 0, 0], ['forge', 0, 0], ['armor', 0, 0], ['box', 0, 0]]; return M;
}
root.MAPS = { drydock, qasr, frostline, citadel, metro, selva, halden };
if (typeof module !== 'undefined') module.exports = root.MAPS;
})(typeof window !== 'undefined' ? window : globalThis);
