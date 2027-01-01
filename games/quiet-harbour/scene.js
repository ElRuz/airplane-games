/* Quiet Harbour: the bay. One lighthouse, one town, painted in layers once and then lit every frame.
   Every player has a house. When somebody leaves the town, their windows go dark. */
(function () {
'use strict';
const cv = document.getElementById('bay'), cx = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const PAL = {
  night: { sky: ['#050d1c', '#0c2036', '#1d4156'], far: '#14304a', near: '#0c2135', wall: ['#2a4558', '#223a4e', '#31495a', '#283f55'], side: '#13273a', roof: ['#4a3540', '#3d2e3d', '#543c42'], roofS: '#231f30', win: '#0c1a29', glow: '#ffc56e', sea: ['#1a4055', '#0c2536', '#06141f'], rock: '#0d1c2a', tower: '#7f97a3', towerS: '#3b5365', band: '#7a3b41', bandS: '#3d2836', tree: '#0d2530', line: '#6fa0b4' },
  day: { sky: ['#69b3c4', '#a9d6d2', '#fbe6bf'], far: '#8fbcc0', near: '#6fa19c', wall: ['#fdf0d8', '#f6d9b4', '#f3c7a0', '#fbe7cf'], side: '#c79f8a', roof: ['#d9674a', '#c9563f', '#e07d55'], roofS: '#9c4138', win: '#45606b', glow: '#45606b', sea: ['#86cfc9', '#b9e2d6', '#dcefe2'], rock: '#8a7f78', tower: '#fffaf0', towerS: '#cdbfb4', band: '#d1503f', bandS: '#9c3b36', tree: '#4d7f63', line: '#ffffff' },
  dusk: { sky: ['#2b2a55', '#9b4f6a', '#f7a662'], far: '#7d4d6e', near: '#553a5f', wall: ['#c98b7c', '#b87870', '#d59a80', '#c08378'], side: '#5f3f5c', roof: ['#8f3f49', '#7d3746', '#a34a4a'], roofS: '#4b2a44', win: '#3d2c4a', glow: '#ffd98a', sea: ['#96566a', '#4b3a5f', '#27244a'], rock: '#3a2b45', tower: '#f0c4a4', towerS: '#7c5570', band: '#a63f48', bandS: '#5e2f4a', tree: '#3f3552', line: '#ffcf9a' }
};
const S = { mode: 'night', big: true, lit: null, beam: true, boat: '', boatAt: 0 };
let W = 0, H = 0, D = 1, LW = 0, LH = 0, TW = 0, M = 0, houses = [], layers = {}, fade = 1, from = 'night', cam = null, flare = 0, stars = [], raf = 0, last = 0;
const rnd = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
/* the hill the town stands on: height over the water at x, both 0..1 */
const hill = x => Math.min(1, Math.max(0, (x + .16) / .2)) * Math.max(0, .62 * Math.exp(-Math.pow((x - .36) / .2, 2)) + .3 * Math.exp(-Math.pow((x - .12) / .16, 2)) + .06);
function plan() {
  houses = []; const r = rnd(77), u = LH / 300, rows = 7;
  for (let k = rows; k >= 0; k--) { const n = 13; for (let i = 0; i < n; i++) {
    const x = M + (.03 + (i + (k % 2 ? .5 : 0) + (r() - .5) * .3) / n * .66) * TW, h0 = hill((x - M) / TW) * LH * .92, base = k / rows * h0; if (k && base < (k - .3) * 11 * u) continue;
    houses.push({ x, y: base, w: (17 + r() * 9) * u, h: (17 + r() * 13 + (k ? 0 : 5)) * u, c: Math.floor(r() * 4), rf: Math.floor(r() * 3), gable: r() < .4, k, win: r(), tree: r() < .16, chim: r() < .3 });
  } }
  houses.sort((a, b) => b.y - a.y);
}
/* seats go to houses that are well spread and not hidden behind others */
let seats = [];
function seat() { const r = rnd(5), l = houses.map((h, i) => i).filter(i => { const h = houses[i]; return h.x > M + TW * .16 && h.x < M + TW * .66; }), out = []; let best; while (out.length < 34 && l.length) { best = -1; let bi = 0; for (let j = 0; j < l.length; j++) { const h = houses[l[j]]; let d = 1e9; for (const o of out) d = Math.min(d, Math.hypot(houses[o].x - h.x, (houses[o].y - h.y) * 1.3)); d += r() * 6; if (!out.length) d = -Math.abs(h.x - M - TW * .4); if (best < 0 || d > best) { best = d; bi = j; } if (!out.length && j === 0) { best = d; bi = 0; } } out.push(l.splice(bi, 1)[0]); } seats = out; }
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * D); c.height = Math.ceil(h * D); const g = c.getContext('2d'); g.scale(D, D); return [c, g]; };
const poly = (g, p, f) => { g.fillStyle = f; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); };
const mixc = (a, b, t) => { const f = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = f(a), y = f(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };
const LAMP = () => ({ x: M + TW * .757, y: LH * .985 - LH * .56 });
/* the land. key: a palette, 'lit' for the same town as the beam shows it */
function land(key) {
  const lit = key === 'lit', p = PAL[lit ? 'night' : key], [c, g] = mk(LW, LH), u = LH / 300, G = LH * .985, tone = lit ? { wall: ['#ffe9b8', '#f7d594', '#ffdfa6', '#f3cf97'], side: '#8d6c5a', roof: ['#d77a55', '#c2654a', '#e08d5f'], roofS: '#7c4440', rock: '#8c7a62', near: '#5e6f6a', tree: '#6d8a5e' } : p;
  g.fillStyle = tone.near; g.beginPath(); g.moveTo(0, G); for (let x = 0; x <= M + TW * .74; x += 5) g.lineTo(x, G - hill((x - M) / TW) * LH * .97 - 3 * Math.sin(x * .09) * u); g.lineTo(M + TW * .74, G); g.fill();
  for (const h of houses) { const s = Math.max(0, h.k / 7), y = G - h.y, w = h.w, hh = h.h, d = w * .34, air = lit || key === 'day' ? 0 : 0, f = tone.wall[h.c], x = h.x;
    if (h.tree) { g.fillStyle = tone.tree; g.beginPath(); g.ellipse(x - w * .72, y - 12 * u, 5 * u, 14 * u, 0, 0, 7); g.fill(); }
    /* ground shadow, front, side, roof */
    poly(g, [[x + w / 2, y], [x + w / 2 + d * 1.6, y], [x + w / 2 + d, y - hh * .5], [x + w / 2, y - hh * .6]], lit ? 'rgba(20,20,30,.45)' : 'rgba(10,14,32,.28)');
    const wg = g.createLinearGradient(0, y - hh, 0, y); wg.addColorStop(0, f); wg.addColorStop(1, mixc(f, tone.side, .38)); g.fillStyle = wg; g.fillRect(x - w / 2, y - hh, w, hh);
    poly(g, [[x + w / 2, y], [x + w / 2 + d, y - d * .35], [x + w / 2 + d, y - hh - d * .1], [x + w / 2, y - hh]], tone.side);
    const rh = (h.gable ? .62 : .42) * w, e = 1.6 * u;
    if (h.gable) { poly(g, [[x - w / 2, y - hh], [x, y - hh - rh], [x + w / 2, y - hh]], f); poly(g, [[x - w / 2 - e, y - hh + e], [x, y - hh - rh - e], [x + d, y - hh - rh - e], [x - w / 2 - e + d * .2, y - hh - e * 1.6]], tone.roof[h.rf]); poly(g, [[x, y - hh - rh - e], [x + d, y - hh - rh - e], [x + w / 2 + d + e, y - hh + e * .4], [x + w / 2 + e, y - hh + e]], tone.roofS); }
    else { poly(g, [[x - w / 2 - e, y - hh + e * .7], [x - w / 2 + d * .8, y - hh - rh], [x + w / 2 + d * .1, y - hh - rh], [x + w / 2 + e, y - hh + e * .7]], tone.roof[h.rf]); poly(g, [[x + w / 2 + e, y - hh + e * .7], [x + w / 2 + d * .1, y - hh - rh], [x + w / 2 + d + e, y - hh]], tone.roofS); }
    if (h.chim) { g.fillStyle = tone.side; g.fillRect(x - w * .2, y - hh - rh * 1.02, 3.2 * u, 7 * u); }
    for (const q of wins(h)) { g.fillStyle = p.win; g.fillRect(q[0], y - q[1], q[2], q[3]); if (!lit) { g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(q[0] - 1, y - q[1] + q[3], q[2] + 2, 1); } }
  }
  /* quay */
  g.fillStyle = tone.rock; g.fillRect(M - TW * .06, G - 5 * u, TW * .76, 7 * u); g.fillStyle = lit ? '#ffe9b8' : p.towerS; g.globalAlpha = .5; g.fillRect(M - TW * .06, G - 5 * u, TW * .76, 1.3 * u); g.globalAlpha = 1;
  tower(g, tone, p, u, G, lit); return c;
}
function wins(h) { const u = LH / 300, w = h.w, l = [], n = w > 21 * u ? 3 : 2, ww = 3.5 * u, hh = 5.4 * u, two = h.h > 23 * u, st = w / n; for (let r = 0; r < (two ? 2 : 1); r++) for (let i = 0; i < n; i++) l.push([h.x - w / 2 + st * (i + .5) - ww / 2, h.h - (4.5 + r * 10) * u, ww, hh]); return l; }
function tower(g, t, p, u, G, lit) {
  const x = M + TW * .757, top = G - LH * .5;
  poly(g, [[x - 62 * u, G + 8 * u], [x - 44 * u, G - 10 * u], [x - 24 * u, G - 24 * u], [x + 8 * u, G - 27 * u], [x + 30 * u, G - 17 * u], [x + 46 * u, G - 13 * u], [x + 70 * u, G + 8 * u]], t.rock); poly(g, [[x + 8 * u, G - 27 * u], [x + 30 * u, G - 17 * u], [x + 46 * u, G - 13 * u], [x + 70 * u, G + 8 * u], [x + 18 * u, G + 8 * u]], 'rgba(5,10,25,.25)');
  if (lit) return; const wd = k => (14 - 5.5 * k) * u, b = G - 24 * u, y = k => b + (top - b) * k;
  for (let i = 0; i < 5; i++) { const a = i / 5, c = (i + 1) / 5, red = i % 2; poly(g, [[x - wd(a), y(a)], [x - wd(c), y(c)], [x + wd(c), y(c)], [x + wd(a), y(a)]], red ? p.band : p.tower); poly(g, [[x + wd(a) * .15, y(a)], [x + wd(c) * .15, y(c)], [x + wd(c), y(c)], [x + wd(a), y(a)]], red ? p.bandS : p.towerS); }
  for (const k of [.27, .66]) { g.fillStyle = p.glow; g.fillRect(x - 3.4 * u, y(k), 3 * u, 5 * u); }
  g.fillStyle = p.roofS; g.fillRect(x - 13 * u, top - 2 * u, 26 * u, 3 * u); g.strokeStyle = p.roofS; g.lineWidth = 1 * u; g.strokeRect(x - 12 * u, top - 7 * u, 24 * u, 5 * u);
  g.fillStyle = '#ffe9a8'; g.fillRect(x - 6 * u, top - 19 * u, 12 * u, 17 * u); g.fillStyle = p.roofS; for (const k of [-6, -.6, 5]) g.fillRect(x + k * u, top - 19 * u, 1.2 * u, 17 * u); poly(g, [[x - 9 * u, top - 19 * u], [x, top - 29 * u], [x + 9 * u, top - 19 * u]], p.band); g.fillRect(x - .6 * u, top - 35 * u, 1.2 * u, 8 * u);
}
const glowDot = (() => { let c; return () => { if (c) return c; c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,205,120,.85)'); r.addColorStop(.3, 'rgba(255,180,90,.28)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; }; })();
function size() {
  const w = innerWidth, h = innerHeight; if (w === W && h === H) return; W = w; H = h; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; LH = W > H ? Math.min(H * .5, 460) : Math.min(H * .37, W * .84, 460); TW = LH * 2.15; M = TW * .25; LW = TW + M * 2; layers = {}; plan(); seat(); const r = rnd(9); stars = Array.from({ length: 90 }, () => [r(), r() * .8, .4 + r() * 1.1, r() * 6]); cam = null;
}
const layer = k => layers[k] || (layers[k] = land(k));
/* where the picture stands: the water line and how near the town is */
const band = () => W > H ? Math.max(92, H * .24) : Math.max(118, Math.min(H * .22, 230));
const goal = () => S.big ? { y: Math.round(H * (S.low || (W > H ? .72 : .6))), z: S.low ? .64 : 1, x: W > H ? .5 - .18 * W / (TW * (S.low ? .64 : 1)) : S.low ? .5 : .575 } : { y: band(), z: band() * .92 / LH, x: W > H ? .5 + .24 * W / (TW * band() * .92 / LH) : .5 };
function paint(mode, a, t) {
  const p = PAL[mode], g = cx, y = cam.y; g.globalAlpha = a;
  const s = g.createLinearGradient(0, 0, 0, y); s.addColorStop(0, p.sky[0]); s.addColorStop(.55, p.sky[1]); s.addColorStop(1, p.sky[2]); g.fillStyle = s; g.fillRect(0, 0, W, y + 1);
  if (mode === 'night') { g.fillStyle = '#dcecf2'; for (const q of stars) { g.globalAlpha = a * (.35 + .35 * Math.sin(t * .8 + q[3])) * (1 - q[1] * .6); g.fillRect(q[0] * W, q[1] * y, q[2], q[2]); } }
  if (mode !== 'night') { const sx = W * (mode === 'day' ? .88 : .92), sy = y * (mode === 'day' ? .44 : .8), r = g.createRadialGradient(sx, sy, 0, sx, sy, W * .5); r.addColorStop(0, mode === 'day' ? 'rgba(255,250,220,.95)' : 'rgba(255,226,150,.95)'); r.addColorStop(.09, mode === 'day' ? 'rgba(255,246,210,.6)' : 'rgba(255,190,110,.65)'); r.addColorStop(1, 'rgba(255,220,160,0)'); g.globalAlpha = a; g.fillStyle = r; g.fillRect(0, 0, W, y); }
  if (mode !== 'night') { g.globalAlpha = a * .9; g.fillStyle = mode === 'day' ? '#fffbe6' : '#fff0c0'; g.beginPath(); g.arc(W * (mode === 'day' ? .88 : .92), y * (mode === 'day' ? .44 : .8), Math.min(W, 700) * .055, 0, 7); g.fill(); }
  /* thin clouds */ g.globalAlpha = a * (mode === 'night' ? .1 : .4); g.fillStyle = mode === 'dusk' ? '#ffc79b' : mode === 'day' ? '#fff' : '#8fb4c6'; for (let i = 0; i < 5; i++) { const cxx = ((i * .27 + t * .0016 * (1 + i % 3)) % 1.4 - .2) * W; g.beginPath(); g.ellipse(cxx, y * (.2 + i * .11), W * (.16 + i % 2 * .08), 2.5 + i % 3 * 2, 0, 0, 7); g.fill(); }
  /* the far shore, sinking into the haze */ const fh = LH * (.45 + cam.z * .55); for (const [k, c, o] of [[1, p.far, .75], [.62, p.near, .5]]) { g.globalAlpha = a * (mode === 'day' ? o : 1); g.fillStyle = c; g.beginPath(); g.moveTo(0, y + 1); for (let x = 0; x <= W + 12; x += 12) { const q = (x - W / 2) / LH + cam.x * .6 + k * 3; g.lineTo(x, y - fh * k * (.2 + .09 * Math.sin(q * 2.3 + 1) + .05 * Math.sin(q * 5.1) + .02 * Math.sin(q * 13))); } g.lineTo(W, y + 1); g.fill(); }
  g.globalAlpha = a; const w = g.createLinearGradient(0, y, 0, y + (H - y) * .75); w.addColorStop(0, p.sea[0]); w.addColorStop(.4, p.sea[1]); w.addColorStop(1, p.sea[2]); g.fillStyle = w; g.fillRect(0, y, W, H - y);
  const z = cam.z, x = W / 2 - (M + TW * cam.x) * z, top = y - LH * .985 * z; g.drawImage(layer(mode), x, top, LW * z, LH * z);
}
/* the light turns once in twelve seconds. dx: to the side, dz: towards us */
function beam(t) { const a = calm.matches ? 2.75 : t * .52, dx = Math.cos(a), dz = Math.sin(a), l = LAMP(), z = cam.z, x = W / 2 - (M + TW * cam.x) * z + l.x * z, y = cam.y - LH * .985 * z + l.y * z, R = Math.max(W, 700) * 1.25; return { x, y, dx, dz, R }; }
function cone(b, k) { const ex = b.x + b.dx * b.R, wd = b.R * (.07 + .07 * Math.max(0, b.dz)) * k + Math.abs(b.dz) * b.R * .05 * k, ey = b.y + b.R * (.1 + b.dz * .1) * (S.big ? 1 : .55); cx.beginPath(); cx.moveTo(b.x, b.y - 2 * cam.z); cx.lineTo(ex, ey - wd); cx.lineTo(ex, ey + wd); cx.lineTo(b.x, b.y + 2 * cam.z); cx.closePath(); }
function lights(t, nightness) {
  const z = cam.z, x0 = W / 2 - (M + TW * cam.x) * z, y0 = cam.y, n = S.lit ? S.lit.length : 14, u = LH / 300; cx.save();
  for (let i = 0; i < n; i++) { if (S.lit && !S.lit[i]) continue; const h = houses[seats[i % seats.length]]; if (!h) continue; const fl = calm.matches ? 1 : .93 + .07 * Math.sin(t * (1.3 + i % 5 * .3) + i), me = i === S.me; cx.globalAlpha = nightness * fl; cx.fillStyle = me ? '#fff3cf' : '#ffc56e'; for (const q of wins(h)) cx.fillRect(x0 + q[0] * z, y0 + (-h.y - q[1]) * z, q[2] * z, q[3] * z);
    cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = nightness * .75 * fl; const r = (30 + (me ? 14 : 0)) * u * z; cx.drawImage(glowDot(), x0 + h.x * z - r, y0 - (h.y + h.h * .55) * z - r, r * 2, r * 2);
    /* and in the water */ cx.globalAlpha = nightness * .2 * fl; cx.fillStyle = '#ffb85e'; for (let k = 0; k < 6; k++) { const d = 8 + k * 9 + h.y * .1; cx.fillRect(x0 + h.x * z - (4 - k * .4) * z + Math.sin(t * 1.4 + k * 1.7 + i) * 2.5, y0 + d * z, (8 - k * .8) * z, 1.6 * z); } cx.globalCompositeOperation = 'source-over'; }
  cx.restore();
}
function ship(t) {
  if (!S.boat) return; const k = Math.min(1, (performance.now() - S.boatAt) / 9000), e = calm.matches ? .45 : 1 - Math.pow(1 - k, 2), u = LH / 300 * (S.big ? 1.25 : .8), x = W * (.26 + e * .86), y = cam.y + (S.big ? 42 : 26) * u + Math.sin(t * 1.6) * 1.2, g = cx, night = S.boat === 'boat'; if (x > W * 1.12) return; g.save(); g.translate(x, y); g.scale(u, u); g.rotate(Math.sin(t * 1.3) * .015);
  g.globalAlpha = .35; g.fillStyle = night ? '#000' : '#27465a'; g.beginPath(); g.ellipse(0, 7, night ? 24 : 46, 3, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  if (night) { poly(g, [[-24, -3], [26, -5], [18, 6], [-19, 6]], '#0a1622'); poly(g, [[-24, -3], [26, -5], [25, -3], [-23, -1]], '#58798b'); poly(g, [[-13, -3], [-13, -15], [-7, -19], [-2, -14], [-1, -3]], '#0a1622'); g.fillStyle = '#0a1622'; g.beginPath(); g.arc(-7.500, -20, 3.6, 0, 7); g.fill(); g.fillRect(-14, -22.5, 13, 1.8); g.fillRect(19, -18, 1.4, 14); g.fillStyle = '#ffd98a'; g.fillRect(17.5, -20, 4.5, 5); g.globalCompositeOperation = 'lighter'; g.drawImage(glowDot(), 0, -37, 40, 40); }
  else { poly(g, [[-46, -6], [48, -8], [38, 7], [-40, 7]], '#23465a'); poly(g, [[-44, -1], [44, -2], [38, 7], [-40, 7]], '#c94f3e'); poly(g, [[-32, -6], [-32, -18], [28, -18], [32, -7]], '#fffaf0'); poly(g, [[-20, -18], [-20, -27], [16, -27], [19, -18]], '#fffaf0'); poly(g, [[-6, -27], [-5, -42], [6, -42], [7, -27]], '#c94f3e'); g.fillStyle = '#23465a'; g.fillRect(-5, -42, 11, 4); for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(-26 + i * 8.4, -12, 2, 0, 7); g.fill(); } g.fillRect(-16, -25, 30, 4); for (let i = 0; i < 7; i++) { const q = (t * .35 + i / 7) % 1; g.globalAlpha = .5 * (1 - q); g.fillStyle = '#fff'; g.beginPath(); g.arc(-q * 60, -46 - q * 24, 4 + q * 11, 0, 7); g.fill(); } }
  g.restore();
}
function frame(ms) {
  raf = 0; if (document.hidden) return; raf = requestAnimationFrame(frame); if (ms - last < (calm.matches ? 400 : 31)) return; const dt = Math.min(.1, (ms - last) / 1000); last = ms; size(); const t = ms / 1000, go = goal();
  if (!cam) cam = Object.assign({}, go); const k = calm.matches ? 1 : 1 - Math.exp(-dt * 4.2); for (const q in go) cam[q] += (go[q] - cam[q]) * k; fade = calm.matches ? 1 : Math.min(1, fade + dt / 1.5);
  cx.setTransform(D, 0, 0, D, 0, 0); if (fade < 1) paint(from, 1, t); paint(S.mode, fade, t); cx.globalAlpha = 1;
  const nt = m => m === 'night' ? 1 : m === 'dusk' ? .85 : 0, dark = nt(S.mode) * fade + nt(from) * (1 - fade), bn = m => m === 'night' ? 1 : m === 'dusk' ? .35 : 0, lamp = (S.beam ? 1 : 0) * (bn(S.mode) * fade + bn(from) * (1 - fade));
  const b = beam(t), z = cam.z, x0 = W / 2 - (M + TW * cam.x) * z, y0 = cam.y - LH * .985 * z;
  if (lamp > .02) { /* what the beam touches is shown in lamplight */ for (const [w, a] of [[1.5, .3], [1, .45]]) { cx.save(); cone(b, w); cx.clip(); cx.globalAlpha = lamp * a * Math.min(1, Math.abs(b.dx) * 2.2); cx.drawImage(layer('lit'), x0, y0, LW * z, LH * z); cx.restore(); } }
  if (dark > .02) lights(t, dark);
  if (lamp > .02) { cx.save(); cx.globalCompositeOperation = 'lighter'; const g = cx.createLinearGradient(b.x, b.y, b.x + b.dx * b.R * .95, b.y + b.R * .1); g.addColorStop(0, 'rgba(255,240,190,.62)'); g.addColorStop(.25, 'rgba(255,225,160,.2)'); g.addColorStop(1, 'rgba(255,220,150,0)'); cx.fillStyle = g; for (const w of [1.35, .95, .5]) { cx.globalAlpha = lamp * .5 * (.35 + .65 * Math.abs(b.dx)); cone(b, w); cx.fill(); } const fl = Math.pow(Math.max(0, b.dz), 14), r = (46 + fl * 150) * z * LH / 300; cx.globalAlpha = lamp * (.8 + .2 * fl); cx.drawImage(glowDot(), b.x - r, b.y - r, r * 2, r * 2);
    /* a path of light on the water */ cx.fillStyle = '#ffe2a0'; for (let i = 0; i < 16; i++) { const d = i / 16, yy = cam.y + 5 + Math.pow(d, 1.4) * Math.min(230, H - cam.y) * (S.big ? 1 : .5), ww = (8 + d * 34) * (.6 + .4 * Math.sin(t * 2 + i * 2.1)); cx.globalAlpha = lamp * (.1 + .35 * Math.max(0, b.dz)) * (1 - d); cx.fillRect(b.x - ww / 2 + Math.sin(t * 1.1 + i) * 4 * d, yy, ww, 1.5 + d * 1.5); } cx.restore(); }
  /* the sea moves */ cx.fillStyle = PAL[S.mode].line; for (let i = 0; i < 34; i++) { const d = Math.pow((i + .5) / 34, 1.6), yy = cam.y + 4 + d * (S.big ? H - cam.y : 90), xx = ((i * .381 + Math.sin(i * 7) * .2 + t * .004 * (i % 2 ? 1 : -1)) % 1 + 1) % 1; cx.globalAlpha = (.1 + .16 * Math.sin(t * .9 + i * 1.9)) * (S.big ? 1 - d * .6 : 1 - d); if (cx.globalAlpha > 0 && cx.globalAlpha < 1) cx.fillRect(xx * W, yy, 16 + d * 46, 1 + d * 1.2); } cx.globalAlpha = 1; ship(t);
}
const wake = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); };
document.addEventListener('visibilitychange', wake); addEventListener('resize', wake);
window.Bay = { band() { size(); return band(); }, set(o) { if (o.mode && o.mode !== S.mode) { from = S.mode; fade = 0; } if (o.boat !== undefined && o.boat !== S.boat) S.boatAt = performance.now(); Object.assign(S, o); wake(); }, S, still(ms) { size(); last = -1e9; fade = 1; cam = null; cancelAnimationFrame(raf); frame(ms); cancelAnimationFrame(raf); raf = 0; } };
wake();
})();
