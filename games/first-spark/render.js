'use strict';
// ---------- palettes: one mood per era ----------
const PAL = [
  { sky: ['#7fd8e8', '#d9f7e4'], far: ['#8fd0d0', '#6dbcc0', '#4aa3ad'], g1: '#c9a878', g2: '#8d6a55', g3: '#6b4d48', edge: '#e8d09a', water: ['#3bb3cf', '#0f5f8c'], leaf: ['#4fae8a', '#78cfa0'], sun: '#fff4c0', plat: '#a58468' },
  { sky: ['#8fdcf0', '#f3f9d0'], far: ['#b4e0b0', '#8fcf96', '#62b67e'], g1: '#7a5238', g2: '#5a3b30', g3: '#432c2a', edge: '#78c850', water: ['#58c4d8', '#24789a'], leaf: ['#3f9f52', '#79cf5a'], sun: '#fff8d0', plat: '#8a5c3c' },
  { sky: ['#ffd49a', '#fdf3c8'], far: ['#d8cf98', '#a9bd84', '#729c74'], g1: '#7d5c40', g2: '#5d4236', g3: '#45312e', edge: '#9dbb4c', water: ['#6bb8a4', '#2b6d74'], leaf: ['#5e9348', '#96bb55'], sun: '#fff2b8', plat: '#8b6b4a' },
  { sky: ['#ffb56b', '#ffe9b0'], far: ['#f0b878', '#d9955c', '#b87448'], g1: '#c08a4a', g2: '#94623a', g3: '#6f4732', edge: '#e6bf58', water: ['#5fb3c0', '#2f7088'], leaf: ['#8a9a3c', '#b8bb4a'], sun: '#fff6d0', plat: '#a8764c' },
  { sky: ['#2a2258', '#c85a58'], far: ['#7a3f68', '#55305c', '#38244c'], g1: '#54384e', g2: '#3d2840', g3: '#2a1c32', edge: '#8a5a72', water: ['#4a5aa0', '#1f2858'], leaf: ['#44375e', '#6a4a72'], sun: '#ffe0b0', plat: '#6b4a5c' },
  { sky: ['#5f9fd8', '#ffe3d8'], far: ['#c8dcf0', '#a3c2e0', '#7ba0c8'], g1: '#8fa6bf', g2: '#6a7f9c', g3: '#4f607e', edge: '#ffffff', water: ['#4f9fc8', '#1c4f80'], leaf: ['#4a7a84', '#dcecf4'], sun: '#fffaf0', plat: '#8b98b0' }
];
const R = {
  cv: null, c: null, dpr: 1, W: 0, H: 0, dark: null, dc: null, parts: [],
  init(cv) { this.cv = cv; this.c = cv.getContext('2d', { alpha: false }); this.dark = document.createElement('canvas'); this.dc = this.dark.getContext('2d'); this.size(); },
  size() { this.dpr = Math.min(2, window.devicePixelRatio || 1); this.W = innerWidth; this.H = innerHeight; this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr); this.dark.width = Math.ceil(this.W / 4); this.dark.height = Math.ceil(this.H / 4); this.grad = {}; },
  part(o) { if (this.parts.length < 260) this.parts.push(Object.assign({ vx: 0, vy: 0, g: 0, r: .06, life: .6, t: 0, c: '#fff' }, o)); },
  burst(x, y, n, c, sp = 2, o = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = sp * (.4 + Math.random()); this.part(Object.assign({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, c, g: 5, r: .03 + Math.random() * .05, life: .4 + Math.random() * .4 }, o)); } },
  scale() { return this.cam.s; },
  sx(x) { return (x - this.cam.x) * this.cam.s; }, sy(y) { return (y - this.cam.y) * this.cam.s; },
  world(G) {
    const c = this.c, w = G.w, P = PAL[w.era], cam = this.cam = G.cam, S = cam.s, W = this.W, H = this.H, t = G.t;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.sky(c, G, P, W, H, t);
    const shx = G.shake > 0 && Settings.shake ? (Math.random() - .5) * G.shake * 10 : 0, shy = G.shake > 0 && Settings.shake ? (Math.random() - .5) * G.shake * 10 : 0;
    c.save(); c.translate(shx, shy); c.scale(S, S); c.translate(-cam.x, -cam.y);
    const x0 = cam.x - 1, x1 = cam.x + W / S + 1, y0 = cam.y, y1 = cam.y + H / S;
    this.v = { x0, x1, y0, y1 };
    this.trees(c, w, P, t, x0, x1);
    for (const z of w.zones) if (z.x1 > x0 && z.x0 < x1) this.zoneBack(c, w, z, P, t);
    for (const s of w.slabs) if (s.x1 > x0 && s.x0 < x1 && s.k === 'rock' && s.y1 - s.y0 > 8) this.caveBack(c, w, s, P);
    for (const e of w.ents) if (e.x > x0 - 3 && e.x < x1 + 3 && !e.gone) this.entBack(c, G, e, P, t);
    this.plats(c, w, P, t, x0, x1);
    for (const v of w.vines) if (v.x > x0 - 5 && v.x < x1 + 5) this.vine(c, v, t);
    for (const b of w.bars) if (b.x1 > x0 && b.x0 < x1) this.bar(c, b, P);
    for (const e of w.ents) if (e.x > x0 - 4 && e.x < x1 + 4 && !e.gone) this.ent(c, G, e, P, t);
    G.drawPlayer(c);
    this.waters(c, w, P, t, x0, x1, y1);
    this.groundFill(c, w, P, x0, x1, y1, t);
    for (const s of w.slabs) if (s.x1 > x0 && s.x0 < x1 && !s.open) this.slab(c, s, P);
    for (const z of w.zones) if ((z.k === 'sand' || z.k === 'slide') && z.x1 > x0 && z.x0 < x1) { const a = Math.max(z.x0, x0), b = Math.min(z.x1, x1); c.strokeStyle = z.k === 'sand' ? '#f3d58c' : '#bfe8ff'; c.lineWidth = z.k === 'sand' ? .5 : .14; c.lineCap = 'round'; c.beginPath(); for (let x = a, f = 1; x < b; x += .4) { const y = w.ground(x) + (z.k === 'sand' ? .2 + Math.sin(x * 2 + t * 1.4) * .05 : .07), jump = Math.abs(w.ground(x + .4) - w.ground(x)) > 1; if (f) c.moveTo(x, y); else c.lineTo(x, y); f = jump ? 1 : 0; } c.stroke(); }
    for (const z of w.zones) if (z.k === 'grass' && z.x1 > x0 && z.x0 < x1) this.grass(c, w, z, G, t, x0, x1);
    this.particles(c, G);
    for (const h of w.chases) if (h.on) this.chase(c, w, h, P, t, y0, y1);
    this.spark(c, G, t);
    c.restore();
    this.weather(c, G, W, H, t);
    this.darkness(c, G, W, H, t);
  },
  sky(c, G, P, W, H, t) {
    const era = G.w.era; if (!this.grad.sky || this.grad.e !== era) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.sky[0]); g.addColorStop(.75, P.sky[1]); g.addColorStop(1, P.sky[1]); this.grad.sky = g; this.grad.e = era; }
    c.fillStyle = this.grad.sky; c.fillRect(0, 0, W, H); const cam = this.cam;
    if (era >= 4) { for (let i = 0; i < 70; i++) { const x = hash(i) * W, y = hash(i + 99) * H * .55, a = .4 + Math.sin(t * 1.5 + i) * .3; c.globalAlpha = era === 4 ? a : a * .35; c.fillStyle = '#fff'; c.fillRect(x, y, 1.6, 1.6); } c.globalAlpha = 1; }
    if (era === 5) { c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 2; k++) { const g = c.createLinearGradient(0, H * .05, 0, H * .42); g.addColorStop(0, 'rgba(80,220,190,0)'); g.addColorStop(.5, k ? 'rgba(120,130,240,.16)' : 'rgba(90,230,180,.18)'); g.addColorStop(1, 'rgba(80,220,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, H * .45); for (let x = 0; x <= W; x += 24) c.lineTo(x, H * (.1 + k * .05) + Math.sin(x * .008 + t * .25 + k * 2) * H * .06); c.lineTo(W, H * .45); c.fill(); } c.globalCompositeOperation = 'source-over'; }
    const sx = W * .74 - cam.x * .35 % (W * .1), sy = H * (era === 4 ? .16 : .2), sr = Math.min(W, H) * .075;
    const g = c.createRadialGradient(sx, sy, sr * .4, sx, sy, sr * 4); g.addColorStop(0, P.sun + 'dd'); g.addColorStop(.25, P.sun + '55'); g.addColorStop(1, P.sun + '00'); c.fillStyle = g; c.fillRect(sx - sr * 4, sy - sr * 4, sr * 8, sr * 8); c.fillStyle = P.sun; c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill();
    if (era === 4) { c.fillStyle = 'rgba(200,170,160,.35)'; for (const q of [[-.3, -.2, .2], [.25, .1, .26], [-.1, .4, .14]]) { c.beginPath(); c.arc(sx + q[0] * sr, sy + q[1] * sr, q[2] * sr, 0, TAU); c.fill(); } }
    if (era < 4) { c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 5; i++) { const x = ((hash(i + 5) * 1.6 * W + t * (3 + i) - cam.x * (2 + i)) % (W * 1.5) + W * 1.5) % (W * 1.5) - W * .25, y = H * (.07 + hash(i + 40) * .22), s = 18 + hash(i) * 22; for (const q of [[-1.2, .1, .7], [0, -.2, 1], [1.2, .1, .75], [2, .25, .45], [-2, .25, .4]]) { c.beginPath(); c.arc(x + q[0] * s, y + q[1] * s, s * q[2] * .8, 0, TAU); c.fill(); } } }
    for (let k = 0; k < 3; k++) { // three layers of land
      const f = [.06, .14, .28][k], base = H * [.52, .62, .74][k] - (cam.y + cam.vh * .55) * f * cam.s * .35, amp = H * [.16, .13, .1][k], step = 16; c.fillStyle = P.far[k]; c.beginPath(); c.moveTo(-10, H + 10);
      const off = cam.x * f * cam.s; const hh = X => { const u = (X + off) * [.0035, .006, .01][k] + k * 50; let v = vnoise(u) * .7 + vnoise(u * 2.7) * .3; if (era === 3) v = Math.floor(v * 4) / 4 * .6 + v * .4; if (era === 5) v = Math.abs(((u * 1.4) % 1 + 1) % 1 - .5) * 1.2 * (.5 + vnoise(u) * .9) + v * .3; return base - v * amp; };
      for (let x = -10; x <= W + step; x += step) c.lineTo(x, hh(x)); c.lineTo(W + 10, H + 10); c.fill();
      if (k > 0) this.farTrees(c, era, k, off, hh, W, P, base);
    }
    const hz = c.createLinearGradient(0, H * .45, 0, H); hz.addColorStop(0, P.sky[1] + '00'); hz.addColorStop(1, P.sky[1] + (era === 4 ? '30' : '70')); c.fillStyle = hz; c.fillRect(0, H * .45, W, H * .55);
  },
  farTrees(c, era, k, off, hh, W, P) {
    const gap = k === 1 ? 74 : 118, i0 = Math.floor(off / gap) - 1, n = Math.ceil(W / gap) + 3; c.fillStyle = P.far[k];
    for (let i = i0; i < i0 + n; i++) {
      const h = hash(i * 3 + k * 77), x = i * gap + h * gap * .6 - off, y = hh(x) + 6, s = (k === 1 ? 34 : 62) * (.6 + h * .8);
      if (era === 0) { c.beginPath(); c.moveTo(x - 4, y); c.quadraticCurveTo(x + 6, y - s * .8, x + s * .3, y - s); c.quadraticCurveTo(x + 14, y - s * .6, x + 6, y); c.fill(); for (let j = -2; j < 3; j++) { c.beginPath(); c.ellipse(x + s * .3 + j * s * .16, y - s * .98 + Math.abs(j) * 5, s * .2, s * .06, j * .5, 0, TAU); c.fill(); } }
      else if (era === 5) { c.beginPath(); for (let j = 0; j < 3; j++) { c.moveTo(x - s * (.34 - j * .08), y - j * s * .3); c.lineTo(x, y - s * (.6 + j * .28)); c.lineTo(x + s * (.34 - j * .08), y - j * s * .3); } c.fill(); }
      else if (era === 3) { c.fillRect(x - 2, y - s * .7, 4, s * .75); c.beginPath(); c.ellipse(x, y - s * .75, s * .55, s * .14, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + s * .2, y - s * .9, s * .3, s * .1, 0, 0, TAU); c.fill(); }
      else { c.fillRect(x - s * .06, y - s * 1.1, s * .12, s * 1.15); for (const q of [[0, 1.3, .38], [-.28, 1.05, .28], [.3, 1.1, .3], [.05, .95, .3]]) { c.beginPath(); c.arc(x + q[0] * s, y - q[1] * s, q[2] * s, 0, TAU); c.fill(); } }
    }
  },
  trees(c, w, P, t, x0, x1) {
    for (const tr of w.trunks) {
      if (tr.x < x0 - 5 || tr.x > x1 + 5) continue; const h = tr.y1 - tr.y0, bark = tr.k === 'acacia' ? '#8a6242' : w.era === 4 ? '#4a3048' : '#7a4f38', dk = mix(bark, '#1a1020', .3), g = tr.y1 + 1;
      if (tr.leaf) { const cy = tr.y0 - .1, s = tr.k === 'acacia' ? 1 : clamp(h * .22, 1.1, 2.6); c.fillStyle = P.leaf[0]; const bl = tr.k === 'acacia' ? [[0, 0, 3, .7], [-1.6, .3, 1.6, .5], [1.7, .25, 1.7, .5]] : [[0, -.4, 1.2, 1], [-1, .1, .9, .75], [1.05, .05, .95, .8], [-.4, -1, .8, .7], [.5, -1, .85, .7]]; bl.forEach((q, i) => { c.beginPath(); c.ellipse(tr.x + q[0] * s + Math.sin(t * .8 + i + tr.x) * .06, cy + q[1] * s, q[2] * s, q[3] * s, 0, 0, TAU); c.fill(); }); c.fillStyle = P.leaf[1]; bl.forEach((q, i) => { c.beginPath(); c.ellipse(tr.x + q[0] * s - .15 * s + Math.sin(t * .8 + i + tr.x) * .06, cy + q[1] * s - .28 * s * q[3], q[2] * s * .68, q[3] * s * .5, -.1, 0, TAU); c.fill(); }); }
      c.fillStyle = bark; c.beginPath(); c.moveTo(tr.x - tr.w * .85, g); c.quadraticCurveTo(tr.x - tr.w * .4, tr.y1 - h * .3, tr.x - tr.w * .28, tr.y0); c.lineTo(tr.x + tr.w * .28, tr.y0); c.quadraticCurveTo(tr.x + tr.w * .4, tr.y1 - h * .3, tr.x + tr.w * .85, g); c.fill();
      c.strokeStyle = dk; c.lineWidth = .05; for (let y = tr.y0 + .4, i = 0; y < tr.y1; y += .62, i++) { const q = (hash(i + tr.x) - .5) * tr.w * .4; c.beginPath(); c.moveTo(tr.x + q - .1, y); c.quadraticCurveTo(tr.x + q, y + .1, tr.x + q + .14, y); c.stroke(); }
    }
  },
  plats(c, w, P, t, x0, x1) {
    for (const p of w.plats) {
      if (p.x1 < x0 || p.x0 > x1 || p.gone > 0) continue; const W = p.x1 - p.x0, jx = p.fall > 0 ? Math.sin(t * 50) * .04 : 0, y = p.y; if (W < .3) continue;
      if (p.k === 'branch' || (p.k === 'crumble' && w.era === 1)) {
        const rot = p.k === 'crumble', col = rot ? '#a08a78' : w.era === 4 ? '#5a3c56' : '#8a5c3e', tx = p.tx === undefined ? p.x0 : p.tx; c.fillStyle = col; c.beginPath();
        c.moveTo(p.x0 + jx, y + .02); c.quadraticCurveTo(tx, y - .03, p.x1 + jx, y + .02); c.quadraticCurveTo(tx + (p.x1 - tx) * .5, y + .22, tx + .1, y + .34); c.quadraticCurveTo(tx - (tx - p.x0) * .5, y + .22, p.x0 + jx, y + .02); c.fill();
        c.strokeStyle = mix(col, '#ffffff', .25); c.lineWidth = .05; c.beginPath(); c.moveTo(p.x0 + .1 + jx, y + .02); c.lineTo(p.x1 - .1 + jx, y + .02); c.stroke();
        if (!rot) for (const [ex, d] of [[p.x0, -1], [p.x1, 1]]) if (Math.abs(ex - tx) > .6) for (let i = 0; i < 4; i++) { c.fillStyle = P.leaf[i % 2]; c.beginPath(); c.ellipse(ex + d * (.02 + i * .1), y + .1 + (i % 2) * .16 + Math.sin(t * 1.4 + i + ex) * .03, .26, .13, d * (.5 + i * .25), 0, TAU); c.fill(); }
        else { c.strokeStyle = '#6b5a50'; c.lineWidth = .03; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(p.x0 + W * i / 4, y); c.lineTo(p.x0 + W * i / 4 + .1, y + .2); } c.stroke(); }
      } else if (p.k === 'log') { c.fillStyle = '#7a5238'; c.beginPath(); c.ellipse(p.x0 + .16, y + .2, .16, .22, 0, 0, TAU); c.rect(p.x0 + .16, y - .02, W - .32, .44); c.ellipse(p.x1 - .16, y + .2, .16, .22, 0, 0, TAU); c.fill(); c.fillStyle = '#c79a68'; c.beginPath(); c.ellipse(p.x1 - .16, y + .2, .12, .17, 0, 0, TAU); c.fill(); c.fillStyle = P.leaf[1]; c.beginPath(); c.ellipse(p.x0 + W * .4, y - .01, W * .22, .06, 0, 0, TAU); c.fill(); }
      else if (p.k === 'bounce') { p.sq = Math.max(0, (p.sq || 0) - .05); const q = Math.sin(p.sq * 9) * p.sq * .18, cx = (p.x0 + p.x1) / 2, g = Math.min(w.ground(cx), y + 6); c.fillStyle = '#f0e2c8'; c.beginPath(); c.moveTo(cx - .16, y); c.quadraticCurveTo(cx - .1, (y + g) / 2, cx - .26, g + .2); c.lineTo(cx + .26, g + .2); c.quadraticCurveTo(cx + .1, (y + g) / 2, cx + .16, y); c.fill(); c.fillStyle = '#e8564e'; c.beginPath(); c.ellipse(cx, y + .34 + q, W * .56, .4 - q, 0, Math.PI, TAU); c.fill(); c.fillStyle = '#ffe9d0'; c.beginPath(); c.ellipse(cx, y + .34 + q, W * .56, .1, 0, 0, TAU); c.fill(); c.fillStyle = '#fff4e4'; for (const k of [[-.3, .12, .1], [.05, .03, .13], [.34, .14, .09]]) { c.beginPath(); c.ellipse(cx + k[0] * W, y + k[1] + q, k[2], k[2] * .7, 0, 0, TAU); c.fill(); } }
      else if (p.k === 'crumblelily') { const s = p.fall > 0 ? .12 : 0; c.fillStyle = '#4f9a4a'; c.beginPath(); c.ellipse((p.x0 + p.x1) / 2 + jx, y + .06 + s, W * .54, .13, 0, 0, TAU); c.fill(); c.fillStyle = '#86c860'; c.beginPath(); c.ellipse((p.x0 + p.x1) / 2 + jx, y + .03 + s, W * .46, .08, 0, 0, TAU); c.fill(); c.fillStyle = '#ffb4d0'; c.beginPath(); c.arc(p.x1 - .2 + jx, y - .02 + s, .1, 0, TAU); c.fill(); }
      else if (p.k === 'floe' || p.k === 'crumblefloe') { c.fillStyle = p.k === 'floe' ? '#f4fbff' : '#cfe4f2'; c.beginPath(); c.moveTo(p.x0 + jx, y); c.lineTo(p.x1 + jx, y); c.lineTo(p.x1 - .25 + jx, y + .4); c.lineTo(p.x0 + .3 + jx, y + .46); c.fill(); c.fillStyle = '#a9cfe6'; c.beginPath(); c.moveTo(p.x0 + .12, y + .2); c.lineTo(p.x1 - .1, y + .2); c.lineTo(p.x1 - .25, y + .4); c.lineTo(p.x0 + .3, y + .46); c.fill(); }
      else if (p.k === 'raft') { c.fillStyle = '#8a6242'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(p.x0 + .3 + i * (W - .6) / 4, y + .16, .32, .18, 0, 0, TAU); c.fill(); } c.fillStyle = '#b08458'; c.fillRect(p.x0, y - .02, W, .14); c.strokeStyle = '#6b4a30'; c.lineWidth = .09; c.beginPath(); c.moveTo(p.x0 + W * .5, y); c.lineTo(p.x0 + W * .5, y - 2.8); c.stroke(); c.fillStyle = '#f0d8b0'; c.beginPath(); c.moveTo(p.x0 + W * .5, y - 2.7); c.quadraticCurveTo(p.x0 + W * .95 + Math.sin(t) * .1, y - 1.9, p.x0 + W * .5, y - .8); c.fill(); c.fillStyle = '#d85a34'; c.beginPath(); c.arc(p.x0 + W * .62, y - 1.75, .22, 0, TAU); c.fill(); }
      else { const deep = p.k === 'rock' ? clamp(w.ground((p.x0 + p.x1) / 2) - y, .4, 6) : .5, cr = p.k === 'crumble', col = cr ? mix(P.plat, '#ffffff', .2) : P.plat; c.fillStyle = col; c.beginPath(); c.moveTo(p.x0 + jx, y + .06); c.quadraticCurveTo(p.x0 + W * .5, y - .05, p.x1 + jx, y + .06); if (p.k === 'rock') { c.lineTo(p.x1 + Math.min(.4, deep * .15), y + deep + .3); c.lineTo(p.x0 - Math.min(.4, deep * .15), y + deep + .3); } else { c.lineTo(p.x1 - W * .16, y + deep * .7); c.lineTo(p.x0 + W * .3, y + deep); c.lineTo(p.x0 + W * .08, y + deep * .5); } c.fill(); c.fillStyle = P.edge; c.beginPath(); c.moveTo(p.x0 + jx, y + .06); c.quadraticCurveTo(p.x0 + W * .5, y - .07, p.x1 + jx, y + .06); c.quadraticCurveTo(p.x0 + W * .5, y + .14, p.x0 + jx, y + .06); c.fill(); if (cr) { c.strokeStyle = mix(P.plat, '#1a1020', .4); c.lineWidth = .04; c.beginPath(); c.moveTo(p.x0 + W * .3, y + .05); c.lineTo(p.x0 + W * .42, y + .3); c.moveTo(p.x0 + W * .7, y + .05); c.lineTo(p.x0 + W * .6, y + .26); c.stroke(); } }
    }
  },
  vine(c, v, t) { const th = v.th + (v.held ? 0 : Math.sin(t * .9 + v.x) * .05), ex = v.x + Math.sin(th) * v.len, ey = v.y + Math.cos(th) * v.len; c.strokeStyle = '#4f8a45'; c.lineWidth = .09; c.lineCap = 'round'; c.beginPath(); c.moveTo(v.x, v.y - 3); c.lineTo(v.x, v.y); c.quadraticCurveTo(v.x + Math.sin(th) * v.len * .45, v.y + v.len * .55, ex, ey); c.stroke(); c.fillStyle = '#7cc05a'; for (let i = 1; i < 6; i++) { const q = i / 6; c.beginPath(); c.ellipse(v.x + Math.sin(th) * v.len * q + (i % 2 ? .12 : -.12), v.y + Math.cos(th) * v.len * q, .14, .07, i % 2 ? .5 : -.5, 0, TAU); c.fill(); } c.fillStyle = '#9ad86a'; c.beginPath(); c.arc(ex, ey, .1, 0, TAU); c.fill(); },
  bar(c, b) { c.strokeStyle = '#6a8a44'; c.lineWidth = .12; c.lineCap = 'round'; c.beginPath(); c.moveTo(b.x0, b.y); for (let x = b.x0; x <= b.x1 + .01; x += .5) c.lineTo(x, b.y + Math.sin(x * 3) * .04); c.stroke(); c.strokeStyle = '#4f6a38'; c.lineWidth = .06; c.beginPath(); for (let x = b.x0 + 1; x < b.x1; x += 2.6) { c.moveTo(x, b.y); c.lineTo(x + .2, b.y - 5); } c.stroke(); },
  waters(c, w, P, t, x0, x1, y1) {
    for (const wt of w.water) {
      if (wt.x1 < x0 || wt.x0 > x1) continue; const a = Math.max(wt.x0, x0), b = Math.min(wt.x1, x1), g = c.createLinearGradient(0, wt.y, 0, wt.y + Math.max(2, wt.d)); g.addColorStop(0, P.water[0] + '88'); g.addColorStop(1, P.water[1] + 'dd'); c.fillStyle = g; c.beginPath(); c.moveTo(a, wt.y + wt.d + 2);
      const f = x => wt.y + Math.sin(x * 1.3 + t * 1.6) * .035 + Math.sin(x * 2.9 - t * 2.1) * .02 + (w.era === 5 && wt.d > 5 ? Math.sin(x * .5 + t * 1.2) * .16 : 0);
      for (let x = a; x < b; x += .4) c.lineTo(x, f(x)); c.lineTo(b, f(b)); c.lineTo(b, wt.y + wt.d + 2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = .05; c.beginPath(); for (let x = a; x < b; x += .4) x === a ? c.moveTo(x, f(x)) : c.lineTo(x, f(x)); c.stroke();
      if (wt.flow) { c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = .04; for (let i = 0; i < 18; i++) { const L = wt.x1 - wt.x0, x = wt.x0 + (((hash(i) * L + t * wt.flow * 1.6) % L) + L) % L, y = wt.y + .3 + hash(i + 50) * (wt.d - .6); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1.2, y); c.stroke(); } }
      if (w.era === 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(200,255,240,.05)'; for (let x = Math.floor(a / 5) * 5; x < b; x += 5) { const q = Math.sin(x + t * .3) * .8; c.beginPath(); c.moveTo(x + q, wt.y); c.lineTo(x + 1.4 + q, wt.y); c.lineTo(x - 1 + q, wt.y + wt.d); c.lineTo(x - 3 + q, wt.y + wt.d); c.fill(); } c.restore(); }
    }
  },
  groundFill(c, w, P, x0, x1, y1, t) {
    const i0 = Math.max(0, w.idx(x0) - 1), i1 = Math.min(w.gx.length - 1, w.idx(x1) + 2), gx = w.gx, gy = w.gy, path = off => { c.beginPath(); c.moveTo(gx[i0], y1 + 30); for (let i = i0; i <= i1; i++) c.lineTo(gx[i], gy[i] + off); c.lineTo(gx[i1], y1 + 30); c.closePath(); };
    c.fillStyle = P.g1; path(0); c.fill(); c.fillStyle = P.g2; path(.9); c.fill(); c.fillStyle = P.g3; path(2.4); c.fill();
    c.fillStyle = 'rgba(255,255,255,.08)'; for (let X = Math.floor(x0 / 1.7); X < x1 / 1.7; X++) { const x = X * 1.7 + hash(X) * 1.2, y = w.ground(x) + .5 + hash(X + 7) * 2.4; c.beginPath(); c.ellipse(x, y, .12 + hash(X + 3) * .2, .08 + hash(X + 4) * .1, 0, 0, TAU); c.fill(); }
    c.strokeStyle = P.edge; c.lineWidth = w.era === 5 ? .3 : .16; c.lineJoin = 'round'; c.beginPath(); for (let i = i0; i <= i1; i++) i === i0 ? c.moveTo(gx[i], gy[i] + .07) : c.lineTo(gx[i], gy[i] + .07); c.stroke();
    if (w.era !== 5) { c.fillStyle = P.edge; for (let X = Math.floor(x0 / .45); X < x1 / .45; X++) { const x = X * .45 + hash(X) * .3, h = .1 + hash(X + 9) * .2; const y = w.ground(x), wt = w.waterAt(x); if (hash(X + 21) < .35 || (wt && y > wt.y) || Math.abs(w.ground(x + .15) - y) > .3) continue; const s = Math.sin(t * 1.6 + x) * .04; c.beginPath(); c.moveTo(x - .05, y + .05); c.lineTo(x + s, y - h); c.lineTo(x + .06, y + .05); c.fill(); } }
    for (let X = Math.floor(x0 / 3.1); X < x1 / 3.1; X++) { const x = X * 3.1 + hash(X + 30) * 2, y = w.ground(x), wt = w.waterAt(x), h = hash(X + 60); if ((wt && y > wt.y) || Math.abs(w.ground(x + .4) - w.ground(x - .4)) > .4 || h < .45) continue; this.sprig(c, w.era, x, y, h, t, P); }
  },
  sprig(c, era, x, y, h, t, P) {
    const s = .3 + h * .35, sw = Math.sin(t * 1.3 + x) * .04;
    if (era === 5) { c.fillStyle = '#e8f2fa'; c.beginPath(); c.ellipse(x, y + .05, s * .8, s * .32, 0, Math.PI, TAU); c.fill(); return; }
    if (era === 0) { c.strokeStyle = h > .7 ? '#58b08a' : '#8acb8a'; c.lineWidth = .05; for (const a of [-.4, 0, .4]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + a * .3, y - s * .7, x + a * s + sw, y - s); c.stroke(); } return; }
    if (h > .8 && era < 4) { c.strokeStyle = '#5a9a48'; c.lineWidth = .035; c.beginPath(); c.moveTo(x, y); c.lineTo(x + sw, y - s); c.stroke(); c.fillStyle = ['#ff8fb0', '#ffd24a', '#c88aff', '#ff7a5a'][Math.floor(h * 97) % 4]; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + sw + Math.cos(i * TAU / 5) * .07, y - s + Math.sin(i * TAU / 5) * .07, .05, 0, TAU); c.fill(); } c.fillStyle = '#fff6c0'; c.beginPath(); c.arc(x + sw, y - s, .04, 0, TAU); c.fill(); return; }
    for (let i = 0; i < 4; i++) { c.fillStyle = P.leaf[i % 2]; c.beginPath(); c.ellipse(x + (i - 1.5) * .14 + sw, y - s * .3, .07, s * .5, (i - 1.5) * .45, 0, TAU); c.fill(); }
  },
  zoneBack(c, w, z, P, t) {
    if (z.k === 'heat') { const g = w.ground((z.x0 + z.x1) / 2); c.strokeStyle = 'rgba(255,250,210,.22)'; c.lineWidth = .06; for (let x = Math.max(z.x0, this.v.x0); x < Math.min(z.x1, this.v.x1); x += 2.1) { c.beginPath(); for (let i = 0; i < 7; i++) { const y = g - .4 - i * .4; const X = x + Math.sin(i * 1.1 + t * 2.4 + x) * .16; i ? c.lineTo(X, y) : c.moveTo(X, y); } c.stroke(); } }
    if (z.k === 'sand' || z.k === 'slide') { c.strokeStyle = z.k === 'sand' ? '#f6dc9a' : '#c8ecff'; c.lineWidth = .5; c.beginPath(); for (let x = Math.max(z.x0, this.v.x0); x <= Math.min(z.x1, this.v.x1); x += .5) c.lineTo(x, w.ground(x) + .1); if (z.k === 'sand') c.stroke(); }
    if (z.k === 'slick') { const x = z.x0 + .3, y1 = Math.max(w.ground(z.x0 - .3), w.ground(z.x1 + .2)), y0 = Math.min(w.ground(z.x0 - .3), w.ground(z.x1 + .2)); z.gy = [y0, y1, x]; }
  },
  slab(c, s, P) {
    if (s.k === 'door') { c.fillStyle = '#8a7a8c'; c.fillRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0); c.strokeStyle = '#ffcf5a'; c.lineWidth = .06; const cy = (s.y0 + s.y1) / 2, cx = (s.x0 + s.x1) / 2; c.beginPath(); c.arc(cx, cy, .26, 0, TAU * (s.lit || 0) / (s.need || 1)); c.stroke(); c.strokeStyle = '#4a3a4e'; c.beginPath(); c.arc(cx, cy, .34, 0, TAU); c.stroke(); return; }
    const big = s.y1 - s.y0 > 6, x0 = Math.max(s.x0, this.v.x0 - 2), x1 = Math.min(s.x1, this.v.x1 + 2); if (x1 < x0) return; c.fillStyle = big ? P.g2 : P.plat; c.beginPath(); c.moveTo(x0, s.y0); c.lineTo(x1, s.y0); c.lineTo(x1, s.y1);
    for (let x = x1; x > x0; x -= .5) c.lineTo(x, s.y1 - (big ? Math.abs(vnoise(x * 1.7)) * .3 : 0) + (big ? (hash(Math.floor(x * 2)) > .7 ? .28 : 0) : 0)); c.lineTo(x0, s.y1); c.fill(); if (!big) { c.fillStyle = P.edge; c.fillRect(s.x0, s.y0, s.x1 - s.x0, .12); } else { c.strokeStyle = P.edge; c.lineWidth = .14; c.beginPath(); c.moveTo(x0, s.y0); c.lineTo(x1, s.y0); c.stroke(); }
  },
  caveBack(c, w, s, P) { const x0 = Math.max(s.x0, this.v.x0 - 1), x1 = Math.min(s.x1, this.v.x1 + 1); c.fillStyle = mix(P.g3, '#0a0612', .35); c.beginPath(); c.moveTo(x0, s.y1 - .5); for (let x = x0; x <= x1; x += .8) c.lineTo(x, w.ground(x) + .3); c.lineTo(x1, w.ground(x1) + .3); c.lineTo(x1, s.y1 - .5); c.fill(); },
  grass(c, w, z, G, t, x0, x1) {
    const p = G.p, tall = p.up > .6 && G.shape.H * .92 > z.h, a = tall ? .5 : .97, a0 = Math.max(z.x0, x0), b0 = Math.min(z.x1, x1); for (let k = 0; k < 2; k++) { c.fillStyle = ['#d8a848', '#eec665'][k]; c.globalAlpha = a; c.beginPath(); for (let x = Math.floor(a0 / .16) * .16 + k * .08; x < b0; x += .16) { const h = z.h * (.75 + hash(Math.round(x * 100)) * .35) * (k ? .8 : 1), y = w.ground(x), s = Math.sin(t * 1.8 + x * .8) * .1 + (Math.abs(x - p.x) < .5 ? (x > p.x ? .25 : -.25) : 0); c.moveTo(x - .07, y + .1); c.lineTo(x + s, y - h); c.lineTo(x + .07, y + .1); } c.fill(); } c.globalAlpha = 1;
  },
  entBack(c, G, e, P, t) {
    if (e.t === 'nest') { if (e.und) { c.fillStyle = '#ff9a86'; for (let i = -3; i < 4; i++) { c.beginPath(); c.ellipse(e.x + i * .3, e.y - .2 - (3 - Math.abs(i)) * .12, .13, .5, i * .22 + Math.sin(t + i) * .06, 0, TAU); c.fill(); } return; }
      if (G.w.era >= 3) { c.fillStyle = G.w.era === 5 ? '#c9b48e' : '#a87a4c'; c.beginPath(); c.moveTo(e.x - 2.2, e.y + .1); c.quadraticCurveTo(e.x - .9, e.y - 2.4, e.x - .3, e.y - 2.3); c.quadraticCurveTo(e.x + .6, e.y - 2.2, e.x + 1, e.y + .1); c.fill(); c.fillStyle = '#4a2f2c'; c.beginPath(); c.moveTo(e.x - 1, e.y + .1); c.quadraticCurveTo(e.x - .4, e.y - 1.7, e.x + .1, e.y + .1); c.fill(); }
      c.fillStyle = '#7a5a34'; c.beginPath(); c.ellipse(e.x, e.y - .1, 1.1, .3, 0, 0, TAU); c.fill(); c.strokeStyle = '#b89054'; c.lineWidth = .06; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(e.x - 1 + i * .22, e.y - .28); c.lineTo(e.x - .8 + i * .22, e.y + .06); c.stroke(); } }
    if (e.t === 'gate') { const ok = G.gateReady && G.gateReady(), r = 1.5 + Math.sin(t * 2) * .06, y = e.y - 1.3; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(e.x, y, .2, e.x, y, r * 1.7); g.addColorStop(0, ok ? '#fff0a8cc' : '#9ab8ff55'); g.addColorStop(1, '#ffb04a00'); c.fillStyle = g; c.beginPath(); c.arc(e.x, y, r * 1.7, 0, TAU); c.fill(); c.strokeStyle = ok ? '#ffe9a0' : '#a8c0ff66'; c.lineWidth = .07; for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU * 1.5 + t * (.5 + k * .2) * (k % 2 ? -1 : 1), q = r * (.3 + i / 40 * .7); c.lineTo(e.x + Math.cos(a + k * 2) * q, y + Math.sin(a + k * 2) * q); } c.stroke(); } c.restore(); }
    if (e.t === 'npc') G.drawNpc(c, e, t);
    if (e.t === 'obj') this.obj(c, G, e, P, t);
  },
  ent(c, G, e, P, t) {
    if (e.t === 'item' && !e.taken) { const b = e.float !== undefined || e.reach ? Math.sin(t * 2 + e.x) * .05 : 0; c.save(); c.translate(e.x, e.y - .1 + b); if (e.reach) { c.strokeStyle = '#4f8a45'; c.lineWidth = .04; c.beginPath(); c.moveTo(0, -.1); c.lineTo(0, -1.2); c.stroke(); } drawItem(c, e.kind, e.kind === 'rock' ? 1 : 1.25, t); c.restore(); }
    if (e.t === 'ember' && !e.taken) { c.save(); c.translate(e.x, e.y + Math.sin(t * 2 + e.id) * .1); drawItem(c, 'ember', 1.5, t + e.id); c.restore(); }
    if (e.t === 'beast' && !e.dead) { drawBeast(c, e); if (e.st === 'windup') { c.fillStyle = '#ff4a3a'; c.beginPath(); const hy = e.y - (BEASTS[e.kind].leg || 0) - BEASTS[e.kind].H * 1.5 - .5; c.moveTo(e.x - .1, hy - .5); c.lineTo(e.x + .1, hy - .5); c.lineTo(e.x + .04, hy - .12); c.lineTo(e.x - .04, hy - .12); c.fill(); c.beginPath(); c.arc(e.x, hy, .07, 0, TAU); c.fill(); } if (e.boss && e.hp < BEASTS[e.kind].hp) { const y = e.y - (BEASTS[e.kind].leg || 0) - BEASTS[e.kind].H * 1.7 - .3; c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(e.x - 1, y, 2, .14); c.fillStyle = '#ff6a4a'; c.fillRect(e.x - 1, y, 2 * e.hp / BEASTS[e.kind].hp, .14); } }
    if (e.t === 'snake') { const s = e.st === 'strike' ? 1 : e.st === 'windup' ? -.3 : 0, hx = e.x + e.dir * (.35 + s * .95), hy = e.y - .28 - (e.st === 'windup' ? .35 : 0) + (e.st === 'strike' ? .1 : 0); c.strokeStyle = e.stun > 0 ? '#c0b080' : '#d8543e'; c.lineWidth = .16; c.lineCap = 'round'; c.beginPath(); c.moveTo(e.x - e.dir * .7, e.y - .07); c.bezierCurveTo(e.x - e.dir * .4, e.y - .3, e.x - e.dir * .1, e.y + .05, e.x, e.y - .1); c.quadraticCurveTo(e.x + e.dir * .25, e.y - .1, hx, hy); c.stroke(); c.strokeStyle = '#ffd05a'; c.lineWidth = .05; c.setLineDash([.1, .16]); c.stroke(); c.setLineDash([]); c.fillStyle = '#d8543e'; c.beginPath(); c.ellipse(hx, hy, .16, .11, e.dir * .2, 0, TAU); c.fill(); c.fillStyle = '#fff6a0'; c.beginPath(); c.arc(hx + e.dir * .05, hy - .04, .035, 0, TAU); c.fill(); if (e.st === 'windup') { c.fillStyle = '#ff4a3a'; c.fillRect(e.x - .04, e.y - 1.3, .08, .35); c.beginPath(); c.arc(e.x, e.y - .82, .06, 0, TAU); c.fill(); } }
    if (e.t === 'boulder') { c.save(); c.translate(e.x, e.y - e.r); c.rotate((e.x - e.hx) / e.r); c.fillStyle = '#9a8f98'; c.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, q = e.r * (.94 + hash(i + e.id) * .1); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.fillStyle = '#bdb3b8'; c.beginPath(); c.ellipse(-e.r * .3, -e.r * .3, e.r * .4, e.r * .25, -.6, 0, TAU); c.fill(); c.strokeStyle = '#7a707c'; c.lineWidth = .05; c.beginPath(); c.moveTo(e.r * .1, -e.r * .5); c.lineTo(e.r * .3, 0); c.lineTo(e.r * .1, e.r * .5); c.stroke(); c.restore(); }
    if (e.t === 'shot') { c.save(); c.translate(e.x, e.y); c.rotate(e.kind === 'spear' ? Math.atan2(e.vy, e.vx) : e.tm * 12); drawItem(c, e.kind, 1.2, t); c.restore(); }
    if (e.t === 'bees') { c.fillStyle = '#ffc93a'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(e.x + Math.sin(t * 9 + i * 2) * .5, e.y + Math.cos(t * 7 + i * 3) * .4, .05, 0, TAU); c.fill(); } }
    if (e.t === 'eagle') { c.save(); c.translate(e.x, e.y); c.scale(e.dir, 1); const f = Math.sin(t * 9) * .5; c.fillStyle = '#5a4238'; c.beginPath(); c.ellipse(0, 0, .6, .22, .1, 0, TAU); c.fill(); c.beginPath(); c.moveTo(.2, 0); c.quadraticCurveTo(-.4, -1.1 * f - .4, -1.4, -1 * f - .1); c.quadraticCurveTo(-.7, 0, -.3, .1); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(.6, -.08, .18, 0, TAU); c.fill(); c.fillStyle = '#ffb83a'; c.beginPath(); c.moveTo(.75, -.12); c.lineTo(1, 0); c.lineTo(.73, .04); c.fill(); c.restore(); }
    if (e.t === 'spit') { c.fillStyle = '#ffe28a'; }
  },
  obj(c, G, e, P, t) {
    const x = e.x, y = e.y, el = (a, b, r, s, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x + a, y + b, r, s, rot, 0, TAU); c.fill(); }, line = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(x + q[0], y + q[1]) : c.moveTo(x + q[0], y + q[1])); c.stroke(); };
    const rock = (w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - w, y + .1); c.lineTo(x - w * .8, y - h * .6); c.lineTo(x - w * .2, y - h); c.lineTo(x + w * .6, y - h * .82); c.lineTo(x + w, y + .1); c.fill(); };
    switch (e.k) {
      case 'reeds': { const h = e.tall || 1.9; for (let i = 0; i < 9; i++) { const q = -1.3 + i * .32, hh = h * (.7 + hash(i + e.id) * .4), s = Math.sin(t * .9 + i + x) * .14 * h; c.strokeStyle = i % 2 ? P.leaf[0] : P.leaf[1]; c.lineWidth = .11; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + q, y + .3); c.quadraticCurveTo(x + q - s * .4, y - hh * .5, x + q + s, y - hh); c.stroke(); if (G.w.era === 2) el(q + s, -hh, .07, .2, '#8a5a34'); } break; }
      case 'jelly': { const g = '#ff9adf'; c.globalAlpha = .75; c.fillStyle = g; c.beginPath(); c.arc(x, y, .42, Math.PI, 0); c.quadraticCurveTo(x, y + .22, x - .42, y); c.fill(); c.strokeStyle = '#ffc4ee'; c.lineWidth = .05; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(x + i * .15, y); c.quadraticCurveTo(x + i * .15 + Math.sin(t * 3 + i) * .15, y + .4, x + i * .13, y + .8); c.stroke(); } c.globalAlpha = 1; el(-.12, -.18, .1, .06, '#fff'); break; }
      case 'nuts': case 'shells': rock(.8, .42, '#9a92a0'); el(0, -.42, .34, .08, '#c4bcc6'); if (!e.done) { for (const q of [-.55, .5, .75]) el(q, -.02, .11, .1, e.k === 'nuts' ? '#8a5a30' : '#d8c0e8'); el(0, -.5, .12, .1, e.k === 'nuts' ? '#8a5a30' : '#d8c0e8'); } break;
      case 'bush': for (const q of [[-.8, .5, .7], [0, .8, .95], [.85, .5, .7]]) el(q[0], -q[1], q[2], q[2] * .8, P.leaf[0]); for (const q of [[-.6, .8, .4], [.2, 1.2, .5], [.9, .7, .35]]) el(q[0], -q[1], q[2], q[2] * .6, P.leaf[1]); break;
      case 'hive': el(0, 0, .42, .55, '#d8973a'); for (let i = -2; i < 3; i++) line([[-.34, i * .18], [.34, i * .18]], .04, '#a86a20'); el(0, .18, .1, .1, '#4a2a14'); if (!e.done) for (let i = 0; i < 4; i++) el(Math.sin(t * 5 + i * 2) * .7, Math.cos(t * 4 + i) * .5, .04, .04, '#ffd84a'); break;
      case 'vista': line([[0, .1], [0, -.9]], .06, '#fff3c0'); c.fillStyle = e.done ? '#ffcf5a' : '#ffffffaa'; c.beginPath(); c.moveTo(x, y - .95); c.lineTo(x + .5 + Math.sin(t * 3) * .05, y - .75); c.lineTo(x, y - .55); c.fill(); break;
      case 'echo': if (e.cave) { rock(1, 1.7, '#6a5a9a'); for (const q of [[-.4, .9], [.2, 1.3], [.5, .6]]) el(q[0], -q[1], .1, .26, e.done ? '#ffe08a' : '#a8c4ff', .3); } else { rock(.8, .9, '#8f9a8a'); for (let i = 0; i < 3; i++) { c.strokeStyle = e.done ? '#ffcf5a' : '#ffffffbb'; c.lineWidth = .05; c.beginPath(); c.arc(x, y - .5, .2 + i * .17 + Math.sin(t * 3 - i) * .03, -.8, .8); c.stroke(); } } break;
      case 'termites': c.fillStyle = '#b5633c'; c.beginPath(); c.moveTo(x - 1, y + .1); c.quadraticCurveTo(x - .7, y - 1.2, x - .35, y - 1.4); c.lineTo(x - .1, y - 2.1); c.lineTo(x + .25, y - 1.5); c.quadraticCurveTo(x + .8, y - 1.1, x + 1, y + .1); c.fill(); for (const q of [[-.3, .7], [.25, 1.1], [.35, .4]]) el(q[0], -q[1], .08, .06, '#5a2a1c'); break;
      case 'mud': el(0, 0, 1.3, .16, '#6b4a35'); break;
      case 'standstone': rock(.4, 1.2, '#a79a8a'); break;
      case 'knap': rock(.9, .5, '#8a8290'); for (const q of [-.6, .7, 1.1]) { c.fillStyle = '#c9d0da'; c.beginPath(); c.moveTo(x + q, y); c.lineTo(x + q + .12, y - .16); c.lineTo(x + q + .24, y); c.fill(); } break;
      case 'carcass': c.strokeStyle = '#fff2dc'; c.lineWidth = .09; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x - .6 + i * .28, y + .1, .55, -2.4, -1.2); c.stroke(); } if (!e.done) el(.1, -.22, .8, .26, '#c84a48'); el(1.05, -.2, .24, .2, '#fff2dc'); break;
      case 'shaderock': rock(1.9, 3, '#a56f48'); el(0, .04, 2.2, .1, 'rgba(60,30,40,.3)'); break;
      case 'rockstep': c.fillStyle = P.plat; c.beginPath(); c.moveTo(x - 1.6, y + .1); c.lineTo(x - 1.1, y - 1.28); c.lineTo(x + 1.1, y - 1.28); c.lineTo(x + 1.6, y + .1); c.fill(); break;
      case 'lean': { const a = e.done ? 0 : 1.35 * (1 - (e.push || 0) * .3), L = (e.span || 7) + 1.6; c.save(); c.translate(x, y); c.rotate(-a); c.fillStyle = '#7a5238'; c.fillRect(0, -.26, L, .42); c.restore(); if (!e.done) el(0, 0, .6, .25, '#5a3b30'); break; }
      case 'tracks': case 'stars': case 'paint': case 'sew': case 'drill': case 'firepit': {
        if (e.k === 'tracks') { for (let i = 0; i < 6; i++) { el(-1.4 + i * .55, -.02, .12, .05, '#7a4a2c'); } line([[1.6, 0], [1.6, -.8]], .06, '#a87a4c'); el(1.6, -.9, .16, .16, e.done ? '#ffcf5a' : '#fff'); }
        if (e.k === 'stars') { rock(1, .7, '#6a7a98'); for (let i = 0; i < 5; i++) { c.save(); c.translate(x - .8 + i * .4, y - 1.9 - hash(i + e.id) * .8 + Math.sin(t + i) * .05); drawItem(c, 'ember', .5, t); c.restore(); } }
        if (e.k === 'paint') { c.fillStyle = '#c9a07c'; c.beginPath(); c.ellipse(x, y - 1.7, 1.7, 1.2, 0, 0, TAU); c.fill(); if (e.done || (G.S && G.S.marks && G.S.marks.length)) G.drawMark(c, x - 1.1, y - 2.5, 2.2, 1.6, e.done || 0); else { c.globalAlpha = .4; el(0, -1.7, .2, .24, '#d85a34'); c.globalAlpha = 1; } }
        if (e.k === 'sew') { rock(.5, .4, '#8a7a68'); el(0, -.44, .5, .14, '#c9a878'); line([[-.2, -.5], [.35, -.62]], .04, '#fff8e8'); }
        if (e.k === 'drill') { el(0, -.04, .5, .1, '#8a5a34'); line([[0, -.1], [.08, -.8]], .06, '#c79a68'); if (e.done) flame(c, x, y - .05, .24, t); }
        if (e.k === 'firepit') { for (let i = -3; i < 4; i++) el(i * .2, 0, .13, .1, '#7a7484'); flame(c, x, y - .06, .3, t); } break;
      }
      case 'firetree': line([[0, .2], [-.05, -2.2]], .5, '#3a2434'); line([[0, -1.6], [.9, -2.6]], .22, '#3a2434'); line([[0, -1.2], [-.8, -2]], .18, '#3a2434'); flame(c, x - .05, y - 2.1, .45, t); flame(c, x + .85, y - 2.5, .3, t + 1); flame(c, x + .1, y - .1, .3, t + 2); break;
      case 'brazier': c.fillStyle = '#8f8494'; c.beginPath(); c.moveTo(x - .34, y - .62); c.quadraticCurveTo(x, y - .2, x + .34, y - .62); c.fill(); line([[0, -.35], [0, 0]], .12, '#6b6072'); if (e.done) flame(c, x, y - .56, .24, t + x); break;
      case 'campfire': for (let i = -3; i < 4; i++) el(i * .18, 0, .12, .09, '#7a7484'); line([[-.3, -.05], [.25, -.2]], .09, '#6b4a30'); line([[.3, -.05], [-.25, -.2]], .09, '#6b4a30'); flame(c, x, y - .1, .28, t + x); break;
      case 'crystal': for (const q of [[-.3, .9, -.2], [0, 1.4, 0], [.35, .8, .25]]) { c.fillStyle = 'rgba(150,180,255,.8)'; c.save(); c.translate(x + q[0], y); c.rotate(q[2]); c.beginPath(); c.moveTo(-.14, .1); c.lineTo(-.14, -q[1] * .8); c.lineTo(0, -q[1]); c.lineTo(.14, -q[1] * .8); c.lineTo(.14, .1); c.fill(); c.restore(); } break;
      case 'windrock': rock(.9, 2.2, '#7f90ac'); el(0, -2.1, .5, .14, '#fff'); break;
      case 'thorns': c.strokeStyle = G.w.era === 4 ? '#8a4a6a' : '#7a5a3a'; c.lineWidth = .07; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < e.w / .35; i++) { const q = -e.w / 2 + .2 + i * .35; c.moveTo(x + q - .14, y + .05); c.lineTo(x + q + (hash(i) - .5) * .3, y - .45 - hash(i + 4) * .35); } c.stroke(); break;
      case 'thornball': c.strokeStyle = '#7a3a4a'; c.lineWidth = .07; for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + t; line([[Math.cos(a) * .2, Math.sin(a) * .2], [Math.cos(a) * .42, Math.sin(a) * .42]], .07, '#7a3a4a'); } el(0, 0, .27, .27, '#a8506a'); break;
      case 'seahaz': { const wy = e.hy; if (e.k2 === 0) { c.fillStyle = '#5a7088'; c.beginPath(); c.moveTo(x - .5, y); c.quadraticCurveTo(x - .1, y - .9, x + .3, y - 1); c.quadraticCurveTo(x + .1, y - .5, x + .5, y); c.fill(); } else if (e.k2 === 1) { c.fillStyle = '#e8f6ff'; c.beginPath(); c.moveTo(x - .7, wy + .4); c.lineTo(x - .3, wy - .8); c.lineTo(x + .1, wy - .55); c.lineTo(x + .5, wy - .95); c.lineTo(x + .8, wy + .4); c.fill(); } else { c.save(); c.translate(x, y); c.rotate(clamp((e.vy || 0) * .12, -1, 1)); drawItem(c, 'fish', 2.4, t); c.restore(); } break; }
      case 'vent': el(0, 0, .75, .16, '#3a2a3a'); el(0, -.02, .5, .09, e.on ? '#fff0d0' : e.pre ? '#ffb070' : '#1a1020'); if (e.on) { c.fillStyle = 'rgba(255,248,230,.3)'; c.beginPath(); c.moveTo(x - .4, y); c.lineTo(x - .75 + Math.sin(t * 9) * .08, y - e.h); c.lineTo(x + .75 + Math.sin(t * 8) * .08, y - e.h); c.lineTo(x + .4, y); c.fill(); } break;
      case 'icicle': if (e.st !== 3) { const q = e.st === 1 ? Math.sin(t * 60) * .05 : 0; c.fillStyle = '#bfe4ff'; c.beginPath(); c.moveTo(x - .26 + q, y - .9); c.lineTo(x + .26 + q, y - .9); c.lineTo(x + q, y + .35); c.fill(); c.fillStyle = '#f2fbff'; c.beginPath(); c.moveTo(x - .16 + q, y - .9); c.lineTo(x + q, y - .9); c.lineTo(x - .02 + q, y + .1); c.fill(); } break;
      case 'raft': case 'herdtrig': case 'hunttrig': case 'bossgate': break;
    }
    if (e.glow > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, e.glow); c.strokeStyle = '#fff0a8'; c.lineWidth = .05; c.beginPath(); c.arc(x, y - .5, .9 + Math.sin(t * 5) * .08, 0, TAU); c.stroke(); c.restore(); }
  },
  spark(c, G, t) { const s = G.spk; if (!s) return; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, .5); g.addColorStop(0, '#fffbe0'); g.addColorStop(.2, '#ffd86acc'); g.addColorStop(1, '#ff9a3a00'); c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, .5 + Math.sin(t * 6) * .05, 0, TAU); c.fill(); c.restore(); if (Math.random() < .25) this.part({ x: s.x, y: s.y, vy: .4, c: '#ffd86a', r: .03, life: .6 }); },
  particles(c, G) { const dt = G.fdt || .016; for (let i = this.parts.length - 1; i >= 0; i--) { const p = this.parts[i]; p.t += dt; if (p.t > p.life) { this.parts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = 1 - p.t / p.life; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r * (p.grow ? 1 + p.t / p.life * p.grow : 1), 0, TAU); c.fill(); } c.globalAlpha = 1; },
  chase(c, w, h, P, t, y0, y1) {
    const x = h.x, L = this.v.x0 - 2, H = y1 - y0; if (x < L) return; const col = { drought: ['#d8b078', '#b88a58'], wildfire: ['#ff7a2a', '#5a2418'], flood: ['#4a9a94', '#22606a'], stampede: ['#c79458', '#8a5a34'], ash: ['#5a4456', '#2a1a2c'], avalanche: ['#ffffff', '#b8cfe6'] }[h.kind];
    const edge = y => x + Math.sin(y * 1.4 + t * 6) * .35 + Math.sin(y * 3.1 - t * 9) * .2 + (h.kind === 'flood' ? Math.sin((y - y0) / H * 2.6) * 1.1 : 0); c.fillStyle = col[1]; c.beginPath(); c.moveTo(L, y0 - 1); for (let y = y0 - 1; y < y1 + 1; y += .5) c.lineTo(edge(y) - .7, y); c.lineTo(L, y1 + 1); c.fill();
    for (let i = 0; i < 22; i++) { const y = y0 + hash(i) * H, r = .5 + hash(i + 5) * .8, q = edge(y) - r * .7 + Math.sin(t * 5 + i * 2) * .2; if (h.kind === 'wildfire') flame(c, q, y + r, r * .8, t + i); else { c.fillStyle = i % 3 ? col[0] : mix(col[0], col[1], .5); c.globalAlpha = h.kind === 'drought' ? .6 : .92; c.beginPath(); c.arc(q, y, r, 0, TAU); c.fill(); } } c.globalAlpha = 1;
    if (h.kind === 'stampede') for (let i = 0; i < 4; i++) drawBeast(c, { kind: 'antelope', x: x - .6 - i * 1.1, y: w.ground(x - .6 - i * 1.1), dir: 1, vx: 7, t: t + i, phase: t * 14 + i, st: 'flee' });
  },
  weather(c, G, W, H, t) {
    const era = G.w.era, wind = G.wind || 0, cold = G.w.zone('cold', G.p.x);
    if (era === 5) { const n = cold ? 90 : 34; c.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const z = .4 + hash(i) * .8, x = ((hash(i + 3) * W - t * (22 + Math.abs(wind) * 70) * z - this.cam.x * 14 * z) % W + W) % W, y = (hash(i + 8) * H + t * 46 * z) % H; c.globalAlpha = .35 + z * .4; c.beginPath(); c.arc(x, y, 1.1 + z * 1.4, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    else if (era === 1 || era === 2) { for (let i = 0; i < 14; i++) { const x = ((hash(i) * W * 1.3 + Math.sin(t * .7 + i) * 30 - this.cam.x * 18) % W + W) % W, y = (hash(i + 8) * H + t * 16) % H; c.globalAlpha = .55; c.fillStyle = i % 3 ? '#e8f0a0' : '#ffd27a'; c.beginPath(); c.ellipse(x, y, 3.4, 1.6, t + i, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    else if (era === 4) { for (let i = 0; i < 20; i++) { const x = ((hash(i) * W + Math.sin(t * .5 + i * 3) * 50 - this.cam.x * 20) % W + W) % W, y = H * .2 + hash(i + 8) * H * .65 + Math.cos(t * .6 + i) * 20; c.globalAlpha = .3 + .5 * Math.max(0, Math.sin(t * 2 + i * 1.7)); c.fillStyle = '#e8ff8a'; c.beginPath(); c.arc(x, y, 1.8, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    if (G.expo > .35) { const a = (G.expo - .35) * .9, g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .65); const col = cold ? '190,225,255' : '255,120,40'; g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a.toFixed(2)})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    if (G.hurtT > 0) { c.fillStyle = `rgba(200,30,40,${(G.hurtT * .5).toFixed(2)})`; c.fillRect(0, 0, W, H); }
  },
  darkness(c, G, W, H, t) {
    let z = null; const p = G.p; let a = 0; for (const q of G.w.zones) if (q.k === 'dark') { const d = Math.min(p.x - q.x0, q.x1 - p.x); let v = clamp((d + 2) / 4) * q.a; if (q.y0 !== undefined) v *= clamp((p.y - q.y0 + 1) / 2); if (v > a) { a = v; z = q; } }
    G.darkA = approach(G.darkA || 0, a, (G.fdt || .016) * 1.5); if (G.darkA < .02) return; const d = this.dc, k = 1 / 4, S = this.cam.s * k; d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, this.dark.width, this.dark.height); d.fillStyle = `rgba(8,5,22,${G.darkA.toFixed(3)})`; d.fillRect(0, 0, this.dark.width, this.dark.height); d.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, s = 1) => { const X = (x - this.cam.x) * S, Y = (y - this.cam.y) * S, q = r * S; if (X < -q || X > this.dark.width + q) return; const g = d.createRadialGradient(X, Y, 0, X, Y, q); g.addColorStop(0, `rgba(0,0,0,${s})`); g.addColorStop(.55, `rgba(0,0,0,${s * .75})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.arc(X, Y, q, 0, TAU); d.fill(); };
    const n = G.mods.night, fl = Math.sin(t * 11) * .12; hole(p.x, p.y - .6, 2.4 * n + G.S.tr.senses.cur * .12, .8); if (p.held === 'torch') hole(p.x + p.dir * .5, p.y - 1.4, 6.2 + fl, 1); if (G.spk) hole(G.spk.x, G.spk.y, 1.6, .8);
    for (const e of G.w.ents) { if (Math.abs(e.x - p.x) > 26) continue; if (e.t === 'obj') { if ((e.k === 'brazier' && e.done) || e.k === 'campfire' || e.k === 'firepit' || e.k === 'firetree' || (e.k === 'drill' && e.done)) hole(e.x, e.y - .7, 5.2 + fl, 1); if (e.k === 'crystal') hole(e.x, e.y - .7, 2.2, .7); } if (e.t === 'item' && e.kind === 'torch' && !e.taken) hole(e.x, e.y - .4, 3 + fl, 1); if (e.t === 'ember' && !e.taken) hole(e.x, e.y, 1, .8); if (e.t === 'gate') hole(e.x, e.y - 1, 4, 1); }
    if (G.pulse) hole(G.pulse.x, G.pulse.y, G.pulse.r, .55 * (1 - G.pulse.r / G.pulse.max));
    c.save(); c.imageSmoothingEnabled = true; c.drawImage(this.dark, 0, 0, W, H); c.restore();
    c.save(); c.scale(this.cam.s, this.cam.s); c.translate(-this.cam.x, -this.cam.y); for (const e of G.w.ents) if (e.t === 'beast' && !e.dead && G.darkA > .4 && Math.abs(e.x - p.x) < 20 && e.st !== 'sleep') { const b = BEASTS[e.kind], hy = b.fish ? e.y - b.H * .68 : e.y - b.leg - b.H * 1.05, hx = e.x + e.dir * b.L * (b.fish ? .28 : .58); c.fillStyle = '#ffe45a'; for (const q of [0, .13]) { c.beginPath(); c.arc(hx + e.dir * q, hy, .04, 0, TAU); c.fill(); } } c.restore();
  }
};
