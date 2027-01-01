/* Arena Zero: screen, controls and menus. Rules live in sim.js, sound in audio.js. */
(function () {
'use strict';
const { WEAPONS, GUNS, LADDER, GADGETS, PERKS, MODS, DUEL_MAPS, BIG_MAPS, DIFF, KINDS, World, Gauntlet, Ladder, Duel, bot, clamp, TAU } = window.AZ;
const $ = s => document.querySelector(s), app = $('#app'), cv = $('#cv'), cx = cv.getContext('2d', { alpha: false }), ui = $('#ui'), hyp = Math.hypot;
const COND = '"DIN Condensed","Avenir Next Condensed","Arial Narrow","Liberation Sans Narrow",sans-serif';

/* ---------- save ---------- */
const KEY = 'arena-zero.save';
const S = Object.assign({ xp: 0, load: { gun: 'warden', gun2: 'bastion', gadget: 'frag', perk: 'quick' }, diff: 'recruit', kills: {}, best: {}, wins: {}, ladder: {}, duel: { gun: ['warden', 'kestrel'], gad: ['frag', 'frag'], hp: [0, 0] }, set: { sound: true, music: true, assist: 2, shake: true, swapSides: false }, seen: 0, run: null }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const UNLOCK = [['g', 'wasp'], ['p', 'plated'], ['d', 'mine'], ['g', 'verdict'], ['p', 'barrel'], ['g', 'meridian'], ['d', 'dome'], ['g', 'prism'], ['p', 'drum'], ['g', 'anvil'], ['d', 'pulse'], ['p', 'thrower'], ['g', 'comet']];
const need = l => 350 + l * 110;
function level() { let l = 1, x = S.xp; while (x >= need(l)) { x -= need(l); l++; } return { l, x, n: need(l) }; }
const lockAt = (t, id) => { const i = UNLOCK.findIndex(u => u[0] === t && u[1] === id); return i < 0 ? 0 : i + 2; };
const isOpen = (t, id) => level().l >= lockAt(t, id);
const CAMO = [[0, '#2a2e37', 'Standard'], [25, '#7d8794', 'Steel'], [75, '#1f56e0', 'Cobalt'], [150, '#c9962a', 'Gold'], [300, '#e0431f', 'Zero']];
const camo = g => CAMO.filter(c => (S.kills[g] || 0) >= c[0]).pop();

/* ---------- state and layout ---------- */
let W = 440, H = 956, dpr = 2, rot = false, ins = { t: 0, r: 0, b: 0, l: 0 };
let w = null, G = { mode: 'menu', two: false }, paused = true, view = { s: 1, ox: 0, oy: 0, turn: 0 }, cam = { x: 0, y: 0 }, shake = 0, stop = 0, ctrls = [], map = null, demo = null, banner = null, quality = 2;
const pads = { order: [], prev: {}, st: {} };
const touchSlots = () => [0, 1].filter(i => i < (G.two ? 2 : 1) && padOf(i) < 0);
/* With one controller in a two-player game, Red gets it and Blue keeps the touch screen. The second one goes to Blue. */
function padOf(slot) { const o = pads.order; if (!G.two) return slot === 0 && o.length ? o[0] : -1; return slot === 1 ? (o.length ? o[0] : -1) : (o.length > 1 ? o[1] : -1); }
const twoTouch = () => G.two && touchSlots().length === 2;

function layout() {
  const iw = innerWidth, ih = innerHeight, c = getComputedStyle($('#probe')), p = k => parseFloat(c['padding' + k]) || 0;
  rot = twoTouch() && iw > ih; W = rot ? ih : iw; H = rot ? iw : ih;
  ins = rot ? { t: p('Right'), r: p('Bottom'), b: p('Left'), l: p('Top') } : { t: p('Top'), r: p('Right'), b: p('Bottom'), l: p('Left') };
  app.style.width = W + 'px'; app.style.height = H + 'px'; app.style.transform = rot ? `translate(${iw}px,0) rotate(90deg)` : ''; app.classList.toggle('wide', W > H);
  for (const [k, v] of [['t', ins.t], ['r', ins.r], ['b', ins.b], ['l', ins.l]]) app.style.setProperty('--s' + k, v + 'px');
  dpr = Math.min(quality, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); map = null; setView(); makeCtrls();
}
const fixed = () => w && w.w < 500;
function setView() {
  if (!w) return; view.turn = 0;
  if (!fixed()) { view.s = Math.min(W, H) / 435; return; }
  const wide = W > H, tt = twoTouch(), none = touchSlots().length === 0;
  if (wide) { view.turn = 1; view.s = Math.min((H - ins.b * .5 - 14) / w.w, (W - ins.l - ins.r - (none ? 20 : 340)) / w.h, 1.6); view.ox = (W - w.h * view.s) / 2; view.oy = (H - ins.b * .4 - w.w * view.s) / 2; return; }
  const top = ins.t + (tt ? 128 : 44), bot = ins.b + (tt ? 128 : none ? 44 : 205); view.s = Math.min((W - 14) / w.w, (H - top - bot) / w.h); view.ox = (W - w.w * view.s) / 2; view.oy = top + (H - top - bot - w.h * view.s) / 2;
}
const toS = (x, y) => view.turn ? [view.ox + (w.h - y) * view.s, view.oy + x * view.s] : [view.ox + x * view.s, view.oy + y * view.s];
const vecW = (x, y) => view.turn ? [y, -x] : [x, y];

/* ---------- controls ---------- */
function makeCtrls() {
  ctrls = []; if (!w || G.mode === 'menu') return; const tt = twoTouch();
  for (const slot of touchSlots()) {
    const c = { slot, flip: tt && slot === 1, move: null, aim: null, btn: [], lastMove: 0 }, b = ins.b, t = ins.t, B = c.flip ? t : b, wide = W > H, two = G.duel ? false : true;
    const add = (id, x, y, r) => c.btn.push({ id, x: S.set.swapSides && !tt && id !== 'pause' && id !== 'ammo' ? W - x : x, y, r, hot: 0 });
    if (tt) { const edge = c.flip ? H - view.oy : view.oy + w.h * view.s, y = (edge + H - B) / 2 + 17; c.L = [82, y]; c.R = [W - 82, y]; add('dash', W / 2 - 33, y + 6, 27); add('gad', W / 2 + 33, y + 6, 27); if (!c.flip) add('pause', 22, edge + 20, 17); c.edge = edge; }
    else if (wide) { const y = H - b - 92; c.L = [ins.l + 92, y]; c.R = [W - ins.r - 104, y]; add('dash', W - ins.r - 38, y - 92, 29); add('gad', W - ins.r - 106, y - 106, 29); if (two && G.mode !== 'ladder') add('swap', W - ins.r - 170, y - 76, 25); add('pause', W - ins.r - 26, ins.t + 30, 20); }
    else { const y = H - b - 92; c.L = [92, y]; c.R = [W - 96, y]; add('dash', W - 38, y - 96, 29); add('gad', W - 106, y - 112, 29); if (two && G.mode !== 'ladder') add('swap', W - 172, y - 82, 25); add('pause', W - 30, t + 26, 20); }
    if (G.mode === 'gauntlet') { if (tt) { if (!c.flip) add('zero', W - 24, c.edge + 20, 17); } else add('zero', wide ? ins.l + 40 : 38, H - b - 200, 28); }
    if (!tt) add('ammo', W / 2, H - b - (wide ? 24 : 34), 30);
    if (S.set.swapSides) { const q = c.L; c.L = c.R; c.R = q; } ctrls.push(c);
  }
}
const local = (c, x, y) => c.flip ? [W - x, H - y] : [x, y];
const evXY = t => rot ? [t.clientY, innerWidth - t.clientX] : [t.clientX, t.clientY];
const me = c => w && w.players[c.slot];
function press(c, id) {
  const a = me(c); if (!a || paused) return; if (id === 'pause') return pause(); if (id === 'dash') a.in.dash = true; if (id === 'gad') { a.in.gad = true; } if (id === 'swap') a.in.swap = true; if (id === 'ammo') a.in.reload = true; if (id === 'zero') goZero(a);
}
function goZero(a) { if (w.mode === 'gauntlet' && w.charge >= 1 && w.phase === 'fight') { w.charge = 0; w.startZero(a); } }
function tStart(e) {
  SFX.start(); if (paused || !w || G.mode === 'menu') return; e.preventDefault(); lastTouch = performance.now();
  for (const t of e.changedTouches) { const [x, y] = evXY(t); const c = ctrls.length > 1 ? ctrls.find(c => local(c, x, y)[1] > H / 2) : ctrls[0]; if (!c) continue; const [lx, ly] = local(c, x, y);
    const b = c.btn.find(b => hyp(b.x - lx, b.y - ly) < b.r + 9); if (b) { b.hot = 1; press(c, b.id); continue; }
    const left = (lx < W / 2) !== !!S.set.swapSides, k = left ? 'move' : 'aim'; if (c[k]) continue; const now = performance.now();
    if (left) { if (now - c.lastMove < 260 && me(c)) me(c).in.dash = true; c.lastMove = now; }
    c[k] = { id: t.identifier, x0: lx, y0: ly, x: lx, y: ly, far: 0 }; }
}
function tMove(e) { if (paused) return; e.preventDefault(); for (const t of e.changedTouches) for (const c of ctrls) for (const k of ['move', 'aim']) { const s = c[k]; if (!s || s.id !== t.identifier) continue; [s.x, s.y] = local(c, ...evXY(t)); const d = hyp(s.x - s.x0, s.y - s.y0), m = k === 'move' ? 48 : 58; s.far = Math.max(s.far, d); if (d > m) { s.x0 = s.x - (s.x - s.x0) / d * m; s.y0 = s.y - (s.y - s.y0) / d * m; } } }
function tEnd(e) { if (!paused) e.preventDefault(); for (const t of e.changedTouches) for (const c of ctrls) for (const k of ['move', 'aim']) if (c[k] && c[k].id === t.identifier) c[k] = null; }
let lastTouch = -1e9; cv.addEventListener('touchstart', tStart, { passive: false }); cv.addEventListener('touchmove', tMove, { passive: false }); cv.addEventListener('touchend', tEnd, { passive: false }); cv.addEventListener('touchcancel', tEnd, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
/* keyboard and mouse, for a computer */
const keys = {}, mouse = { x: 0, y: 0, d: false, on: false };
addEventListener('keydown', e => { if (e.repeat) return; keys[e.code] = 1; const a = w && w.players && w.players[0]; if (e.code === 'Escape') { paused ? resume() : pause(); } if (!a || paused || G.mode === 'menu') return; if (e.code === 'Space') a.in.dash = true; if (e.code === 'KeyE') a.in.gad = true; if (e.code === 'KeyQ') a.in.swap = true; if (e.code === 'KeyR') a.in.reload = true; if (e.code === 'KeyF') goZero(a); });
addEventListener('keyup', e => { keys[e.code] = 0; }); cv.addEventListener('mousemove', e => { if (performance.now() - lastTouch > 1000) { [mouse.x, mouse.y] = evXY(e); mouse.on = true; } }); cv.addEventListener('mousedown', () => { SFX.start(); if (performance.now() - lastTouch > 1000) mouse.d = true; }); addEventListener('mouseup', () => { mouse.d = false; });

function readPads() {
  let list = []; try { list = Array.from(navigator.getGamepads ? navigator.getGamepads() : []).filter(p => p && p.connected); } catch (e) {}
  for (const p of list) { const now = p.buttons.map(b => b.pressed || b.value > .35), old = pads.prev[p.index] || []; pads.prev[p.index] = now; const hit = i => now[i] && !old[i];
    if (!pads.order.includes(p.index)) { if (now.some(Boolean)) { pads.order.push(p.index); toast(G.two ? 'Controller joined: ' + (padOf(1) === p.index ? 'Red' : 'Blue') : 'Controller connected'); layout(); if (G.lobby) G.lobby(); } continue; }
    const ax = i => p.axes[i] || 0, st = (x, y, dz) => { const m = hyp(x, y); if (m < dz) return [0, 0]; const k = Math.min(1, (m - dz) / (.95 - dz)) / m; return [x * k, y * k]; };
    pads.st[p.index] = { l: st(ax(0), ax(1), .2), r: st(ax(2), ax(3), .3), fire: now[7], hit };
    const slot = [0, 1].find(s => padOf(s) === p.index); if (slot === undefined) continue;
    if (paused || G.mode === 'menu') { const L = pads.st[p.index].l, o = pads.st[p.index]; const big = hyp(L[0], L[1]) > .6, was = (pads.nav || (pads.nav = {}))[p.index]; pads.nav[p.index] = big; let d = hit(12) ? [0, -1] : hit(13) ? [0, 1] : hit(14) ? [-1, 0] : hit(15) ? [1, 0] : null; if (!d && big && !was) d = Math.abs(L[0]) > Math.abs(L[1]) ? [Math.sign(L[0]), 0] : [0, Math.sign(L[1])]; if (d) nav(slot, d); if (hit(0)) { SFX.start(); const f = foc[slot]; if (f && f.isConnected) f.click(); else nav(slot, [0, 1]); } if (hit(1)) { const b = ui.lastElementChild && ui.lastElementChild.querySelector('[data-back]'); if (b) b.click(); } if (hit(9) && G.paused) resume(); continue; }
    const a = w && w.players[slot]; if (!a) continue; if (hit(0) || hit(4)) a.in.dash = true; if (hit(5) || hit(6)) a.in.gad = true; if (hit(3)) a.in.swap = true; if (hit(2)) a.in.reload = true; if (hit(1) || hit(11)) goZero(a); if (hit(9)) pause(); }
}
addEventListener('gamepaddisconnected', e => { pads.order = pads.order.filter(i => i !== e.gamepad.index); delete pads.st[e.gamepad.index]; if (G.mode !== 'menu' && !paused) pause(); toast('Controller disconnected'); layout(); if (G.lobby) G.lobby(); });
const foc = [null, null];
function nav(slot, d) {
  const top = ui.lastElementChild; if (!top) return; const L = [...top.querySelectorAll('button')].filter(b => { const h = b.closest('[data-p]'); return b.offsetParent !== null && (!h || !G.two || +h.dataset.p === slot); }); if (!L.length) return;
  const cur = foc[slot] && foc[slot].isConnected && L.includes(foc[slot]) ? foc[slot] : null; let best = null;
  if (!cur) best = L.find(b => b.classList.contains('go')) || L[0]; else { const r = cur.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let bs = 1e9; for (const b of L) { if (b === cur) continue; const q = b.getBoundingClientRect(), dx = q.left + q.width / 2 - x, dy = q.top + q.height / 2 - y, al = dx * d[0] + dy * d[1], of = Math.abs(dx * d[1]) + Math.abs(dy * d[0]); if (al < 6) continue; const s = al + of * 2; if (s < bs) { bs = s; best = b; } } }
  if (!best) return; if (foc[slot]) foc[slot].classList.remove('foc'); foc[slot] = best; best.classList.add('foc'); best.scrollIntoView({ block: 'nearest' }); SFX.play('ui');
}
function readInput() {
  for (const a of w.players) { if (a.ai) continue; a.in.mx = a.in.my = a.in.ax = a.in.ay = 0; a.in.fire = a.in.auto = false; a.assist = [0, .45, .85][S.set.assist]; }
  for (const c of ctrls) { const a = me(c); if (!a || a.ai) continue; const f = c.flip ? -1 : 1;
    if (c.move) { const s = c.move, x = (s.x - s.x0) / 40, y = (s.y - s.y0) / 40; if (hyp(x, y) > .16) [a.in.mx, a.in.my] = vecW(x * f, y * f); }
    if (c.aim) { const s = c.aim, x = s.x - s.x0, y = s.y - s.y0; a.in.fire = true; if (hyp(x, y) > 15) [a.in.ax, a.in.ay] = vecW(x * f, y * f); } }
  for (let s = 0; s < w.players.length; s++) { const p = pads.st[padOf(s)], a = w.players[s]; if (!p || a.ai) continue; if (hyp(...p.l)) [a.in.mx, a.in.my] = vecW(...p.l); if (hyp(...p.r)) [a.in.ax, a.in.ay] = vecW(...p.r); if (p.fire) a.in.fire = true; }
  const a = w.players[0]; if (a && !a.ai) { const x = (keys.KeyD || 0) - (keys.KeyA || 0), y = (keys.KeyS || 0) - (keys.KeyW || 0); if (x || y) [a.in.mx, a.in.my] = vecW(x, y); if (mouse.on && performance.now() - lastTouch > 3000 && pads.order.length === 0 && (mouse.d || x || y)) { const p = toS(a.x, a.y); [a.in.ax, a.in.ay] = vecW(mouse.x - p[0], mouse.y - p[1]); a.in.fire = a.in.fire || mouse.d; } }
}

/* ---------- drawing ---------- */
const TH = {
  paper: { bg: '#dad6cb', floor: '#eceae4', grid: '#dfdcd2', top: '#ffffff', side: '#b9b3a4', sh: 'rgba(70,60,40,.17)', ink: '#1c1f26', p: ['#1f56e0', '#e0431f'], foe: '#e0431f', veil: 'rgba(236,234,228,.72)' },
  sage: { bg: '#a6b9ab', floor: '#c8d7cb', grid: '#bacbbe', top: '#f1f6f1', side: '#809a89', sh: 'rgba(30,60,45,.2)', ink: '#18241d', p: ['#1a4cd0', '#d63a16'], foe: '#d63a16', veil: 'rgba(200,215,203,.72)' },
  night: { bg: '#12151c', floor: '#232834', grid: '#2c3240', top: '#4d5872', side: '#161a24', sh: 'rgba(0,0,0,.35)', ink: '#f3f1ea', p: ['#7aa2ff', '#ff6d48'], foe: '#ff6d48', veil: 'rgba(28,32,42,.72)' },
};
const TINT = ['#5d7f22', '#b07a08', '#93408f', '#c2461f', '#5f6a7a', '#0f827d'], NTINT = ['#9cc254', '#e8b13a', '#d481cf', '#ff7a4d', '#a5b2c4', '#45c4bd'];
let th = TH.paper, parts = [], pops = [], rings = [], marks = [], casings = [];
const part = (x, y, vx, vy, l, r, c, dr) => { if (parts.length < 260) parts.push({ x, y, vx, vy, l, L: l, r, c, dr: dr || 5 }); };
const burst = (x, y, n, sp, c, r, ang, spread) => { for (let i = 0; i < n; i++) { const g = ang === undefined ? Math.random() * TAU : ang + (Math.random() - .5) * (spread || 1), v = sp * (.3 + Math.random() * .8); part(x, y, Math.cos(g) * v, Math.sin(g) * v, .18 + Math.random() * .32, r * (.5 + Math.random() * .7), c); } };
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function bakeMap() {
  const k = view.s * dpr, P = 30, c = document.createElement('canvas'); c.width = Math.ceil((w.w + P * 2) * k); c.height = Math.ceil((w.h + P * 2) * k); const g = c.getContext('2d'); g.scale(k, k); g.fillStyle = th.bg; g.fillRect(0, 0, w.w + P * 2, w.h + P * 2); g.translate(P, P);
  g.fillStyle = th.side; rr(g, -5, -3, w.w + 10, w.h + 10, 8); g.fill(); g.fillStyle = th.floor; rr(g, -2, -2, w.w + 4, w.h + 4, 5); g.fill(); g.strokeStyle = th.grid; g.lineWidth = 1.2; g.beginPath(); for (let x = 60; x < w.w; x += 60) { g.moveTo(x, 0); g.lineTo(x, w.h); } for (let y = 60; y < w.h; y += 60) { g.moveTo(0, y); g.lineTo(w.w, y); } g.stroke();
  /* slashed zero on the floor */ const R = fixed() ? 62 : 120; g.lineWidth = fixed() ? 7 : 13; g.strokeStyle = th.grid; g.beginPath(); g.ellipse(w.w / 2, w.h / 2, R * .72, R, 0, 0, TAU); g.moveTo(w.w / 2 - R * .95, w.h / 2 + R * .5); g.lineTo(w.w / 2 + R * .95, w.h / 2 - R * .5); g.stroke();
  const z = fixed() ? 5 : 9; g.fillStyle = th.sh; for (const b of w.walls) { rr(g, b[0] + z * .7, b[1] + z, b[2] + z * .5, b[3] + z * .4, 4); g.fill(); } g.fillStyle = th.side; for (const b of w.walls) { rr(g, b[0], b[1], b[2], b[3], 4); g.fill(); } g.fillStyle = th.top; for (const b of w.walls) { rr(g, b[0], b[1] - z * .5, b[2], b[3] - z * .5, 4); g.fill(); }
  map = { c, k, P };
}
const colorOf = a => a.team === 0 ? th.p[0] : w.mode === 'duel' || w.mode === 'gauntlet' ? (a.human && a.slot === 1 ? th.p[1] : th.foe) : (th === TH.night ? NTINT : TINT)[a.tint];
const teamCol = a => w.mode === 'gauntlet' && a.human ? (a.slot ? (th === TH.night ? '#45c4bd' : '#0f827d') : th.p[0]) : colorOf(a);
function gunShape(c, W0, col, k) { const L = W0.len, h = W0.heavy ? 5.4 : 4.4; c.fillStyle = col; if (W0.melee) { c.beginPath(); c.moveTo(8, 6); c.lineTo(30, 3); c.lineTo(34, 6); c.lineTo(8, 10); c.fill(); return; } const x = 8 - k * 4; rr(c, x, 3.4, L + 5, h, 1.4); c.fill(); if (W0.id === 'bastion' || W0.id === 'comet') { rr(c, x + L - 4, 2.2, 9, h + 2.4, 2); c.fill(); } if (W0.id === 'anvil') { rr(c, x + 5, 3, 7, 11, 2); c.fill(); } if (W0.id === 'kestrel' || W0.id === 'warden') { c.fillRect(x + 6, 6, 4, 6.5); } if (W0.id === 'meridian') { rr(c, x + 6, .4, 10, 3, 1); c.fill(); } }
function drawAgent(a) {
  const c = cx, K = KINDS[a.kind], col = a.flash > (K && K.boss ? .07 : 0) ? '#fff' : teamCol(a), dk = th === TH.night ? '#0d0f15' : '#1c1f26', gc = th === TH.night ? '#dfe5f2' : '#1c1f26'; c.save(); c.translate(a.x, a.y);
  if (a.down) { c.globalAlpha = .55; c.fillStyle = col; c.beginPath(); c.arc(0, 0, a.r, 0, TAU); c.fill(); c.globalAlpha = 1; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.globalAlpha = .25; c.stroke(); c.globalAlpha = 1; c.beginPath(); c.arc(0, 0, 24, -TAU / 4, -TAU / 4 + TAU * a.rev); c.stroke(); c.restore(); return; }
  c.fillStyle = th.sh; c.beginPath(); c.ellipse(2.5, 4.5, a.r + 2, a.r + 1, 0, 0, TAU); c.fill(); const ghost = a.safeT > 0 && Math.sin(w.t * 30) > 0; if (ghost) c.globalAlpha = .45; if (a.dashT > 0) c.globalAlpha = .7;
  c.rotate(a.ang); const R = a.r;
  if (!K) { gunShape(c, w.gun(a), a === w.players[0] && !G.two && a.human && !a.flash ? camo(w.gun(a).id)[1] === '#2a2e37' ? gc : camo(w.gun(a).id)[1] : gc, a.kick); c.fillStyle = col; rr(c, -7, -R, 13, R * 2, 6.5); c.fill(); c.fillStyle = dk; c.beginPath(); c.arc(0, 0, 6.6, 0, TAU); c.fill(); c.fillStyle = col; c.fillRect(2.4, -3, 2.6, 6); }
  else if (a.kind === 'rusher') { const t = a.ai.tele > 0; c.fillStyle = col; c.beginPath(); c.moveTo(R + (t ? 2 : 7), 0); c.lineTo(-R + 2, R); c.lineTo(-R + 7, 0); c.lineTo(-R + 2, -R); c.closePath(); c.fill(); c.fillStyle = dk; c.beginPath(); c.arc(-1, 0, 4, 0, TAU); c.fill(); if (t) { c.strokeStyle = col; c.lineWidth = 2; c.globalAlpha = .7; c.beginPath(); c.moveTo(R + 8, 0); c.lineTo(100, 0); c.stroke(); } }
  else if (K.boss) { c.fillStyle = dk; c.beginPath(); for (let i = 0; i < 8; i++) { const g = i * TAU / 8 + TAU / 16; c.lineTo(Math.cos(g) * (R + 5), Math.sin(g) * (R + 5)); } c.closePath(); c.fill(); c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) { const g = i * TAU / 8 + TAU / 16; c.lineTo(Math.cos(g) * R, Math.sin(g) * R); } c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, R * .5, R * .36, 0, 0, TAU); c.stroke(); if (K.boss === 2) { c.beginPath(); c.moveTo(-R * .4, R * .5); c.lineTo(R * .4, -R * .5); c.stroke(); } else { c.fillStyle = '#fff'; c.beginPath(); c.arc(R * .18, 0, 5, 0, TAU); c.fill(); } if (a.ai.charge > 0) { c.globalAlpha = .16 + .3 * a.ai.charge; c.fillStyle = col; c.fillRect(R, -R * .9, 520, R * 1.8); } }
  else { const L = { grunt: 17, sniper: 32, shield: 12, gunner: 25, bomber: 14 }[a.kind], ww = { gunner: 7, bomber: 8 }[a.kind] || 4; c.fillStyle = gc; rr(c, 6 - a.kick * 4, a.kind === 'gunner' || a.kind === 'bomber' ? -ww / 2 : 3, L, ww, 1.5); c.fill(); c.fillStyle = col; if (a.kind === 'gunner') { rr(c, -R * .8, -R, R * 1.6, R * 2, 5); c.fill(); } else if (a.kind === 'bomber') { c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); } else if (a.kind === 'sniper') { rr(c, -6, -R + 1, 10, R * 2 - 2, 5); c.fill(); } else { rr(c, -7, -R, 13, R * 2, 5); c.fill(); }
    c.fillStyle = dk; c.beginPath(); c.arc(0, 0, a.kind === 'gunner' ? 8 : 6, 0, TAU); c.fill(); if (a.kind === 'shield') { c.strokeStyle = a.jamT > 0 ? col : gc; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, R + 6, -.95, .95); c.stroke(); c.strokeStyle = th.top; c.lineWidth = 2; c.stroke(); c.lineCap = 'butt'; }
    if (a.kind === 'gunner' && a.ai.tele > 0) { c.fillStyle = col; c.globalAlpha = .28; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 260, -.13, .13); c.fill(); } }
  c.restore();
  if (a.kind === 'sniper' && a.ai.tele > 0) { const g = a.ang, X = a.x + Math.cos(g) * 1300, Y = a.y + Math.sin(g) * 1300, h = w.cast(a.x, a.y, X, Y), t = h ? h.t : 1, lock = a.ai.tele < .24; c.strokeStyle = th.foe; c.globalAlpha = lock ? .95 : .4; c.lineWidth = lock ? 3 : 1.4; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x + (X - a.x) * t, a.y + (Y - a.y) * t); c.stroke(); c.globalAlpha = 1; }
  if (a.jamT > 0 || a.slowT > .1) { c.strokeStyle = a.jamT > 0 ? '#c9962a' : '#4aa3c7'; c.lineWidth = 2; c.setLineDash([4, 5]); c.beginPath(); c.arc(a.x, a.y, a.r + 7, 0, TAU); c.stroke(); c.setLineDash([]); }
  if (a.burn > 0 && Math.random() < .35) part(a.x + (Math.random() - .5) * 14, a.y, 0, -40, .3, 3, '#e88a1a');
  if (a.st.drone) for (let k = 0; k < a.st.drone; k++) { const g = a.droneA + k * TAU / a.st.drone; c.fillStyle = teamCol(a); c.beginPath(); c.arc(a.x + Math.cos(g) * 30, a.y + Math.sin(g) * 30, 4.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(a.x + Math.cos(g) * 30, a.y + Math.sin(g) * 30, 1.8, 0, TAU); c.fill(); }
}
/* bars and ammo around fighters, upright for whoever is looking */
function drawTags(a) {
  const c = cx, op = a.kind === 'op', own = a.human; if (a.down || (K => K && K.boss)(KINDS[a.kind])) return; if (!own && (op ? false : a.hp >= a.maxHp)) return;
  c.save(); c.translate(a.x, a.y); if (a.human && a.slot === 1 && twoTouch()) c.rotate(Math.PI); else if (view.turn) c.rotate(-Math.PI / 2);
  const bw = own || op ? 34 : 26, y = -a.r - 15; c.fillStyle = th === TH.night ? 'rgba(0,0,0,.6)' : 'rgba(28,31,38,.25)'; c.fillRect(-bw / 2, y, bw, 4); const f = clamp(a.hp / a.maxHp, 0, 1); c.fillStyle = f < .35 ? '#e0431f' : teamCol(a); c.fillRect(-bw / 2, y, bw * f, 4);
  if (own) { const g = w.gun(a), M = w.magOf(a, g.id); if (!g.melee) { c.lineWidth = 3; const A0 = Math.PI * .72, A1 = Math.PI * .28; if (a.relT > 0) { c.strokeStyle = '#b98412'; c.beginPath(); c.arc(0, 0, a.r + 9, A1, A1 + (A0 - A1) * (1 - a.relT / a.relMax)); c.stroke(); } else { const n = a.ammo[a.gi] / M; c.strokeStyle = th.ink; c.globalAlpha = .75; c.beginPath(); c.arc(0, 0, a.r + 9, A1, A1 + (A0 - A1) * n); c.stroke(); } } }
  if (w.mode === 'ladder' && !own) { c.fillStyle = th.ink; c.font = '700 13px ' + COND; c.textAlign = 'center'; c.globalAlpha = .7; c.fillText(a.rung + 1, 0, y - 4); }
  c.restore();
}
function draw(dt) {
  const c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = th.bg; c.fillRect(0, 0, W, H); if (!w) return; if (!map) bakeMap();
  let ox = view.ox, oy = view.oy; const P0 = w.players[0];
  if (!fixed()) { const wide = W > H; let tx, ty; if (P0 && G.mode !== 'menu') { const a = P0.alive ? P0 : (cam.last || P0); tx = P0.x + Math.cos(P0.ang) * 34; ty = P0.y + Math.sin(P0.ang) * 34; } else { const l = w.agents.filter(a => a.alive); tx = l.reduce((s, a) => s + a.x, 0) / (l.length || 1); ty = l.reduce((s, a) => s + a.y, 0) / (l.length || 1); } const k = 1 - Math.exp(-(G.mode === 'menu' ? 1 : 7) * dt); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    const vy = wide ? .5 : .43; ox = view.ox = W / 2 - cam.x * view.s; oy = view.oy = H * vy - cam.y * view.s; }
  if (shake > 0 && S.set.shake) { ox += (Math.random() - .5) * shake; oy += (Math.random() - .5) * shake; } shake *= Math.exp(-9 * dt);
  c.save(); if (view.turn) { c.translate(ox + w.h * view.s, oy); c.rotate(Math.PI / 2); } else c.translate(ox, oy); c.scale(view.s, view.s); const P = map.P;
  c.drawImage(map.c, -P, -P, map.c.width / map.k, map.c.height / map.k);
  for (const m of marks) { c.globalAlpha = Math.min(1, m.l) * (m.c === th.ink ? .06 : .13); c.fillStyle = m.c; c.beginPath(); c.arc(m.x, m.y, m.r, 0, TAU); c.fill(); } c.globalAlpha = 1; for (const k of casings) { c.globalAlpha = Math.min(1, k.l); c.fillStyle = '#b98412'; c.save(); c.translate(k.x, k.y); c.rotate(k.g); c.fillRect(-2, -1, 4, 2); c.restore(); } c.globalAlpha = 1;
  if (w.ring) { const R = w.ring, x = w.w / 2 - R.hw, y = w.h / 2 - R.hh; c.fillStyle = th.foe; c.globalAlpha = .2; c.beginPath(); c.rect(0, 0, w.w, w.h); c.rect(x, y, R.hw * 2, R.hh * 2); c.fill('evenodd'); c.globalAlpha = 1; c.strokeStyle = th.foe; c.lineWidth = 2.5; c.strokeRect(x, y, R.hw * 2, R.hh * 2); }
  for (const q of w.queue || []) { const k = 1 - q.t / .9; c.strokeStyle = th.foe; c.lineWidth = 2.5; c.beginPath(); c.arc(q.x, q.y, 30 - 14 * k, 0, TAU); c.globalAlpha = .4 + .5 * k; c.stroke(); c.beginPath(); c.moveTo(q.x - 6, q.y - 6); c.lineTo(q.x + 6, q.y + 6); c.moveTo(q.x + 6, q.y - 6); c.lineTo(q.x - 6, q.y + 6); c.stroke(); c.globalAlpha = 1; }
  for (const z of w.zones) { const k = 1 - z.t / z.T, col = z.team === 0 && !G.duel ? th.p[0] : th.foe; c.fillStyle = col; c.globalAlpha = .14; c.beginPath(); c.arc(z.x, z.y, z.r, 0, TAU); c.fill(); c.globalAlpha = .3; c.beginPath(); c.arc(z.x, z.y, z.r * k, 0, TAU); c.fill(); c.globalAlpha = .9; c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(z.x, z.y, z.r, 0, TAU); c.stroke(); c.globalAlpha = 1; if (z.from) { const x = z.from[0] + (z.x - z.from[0]) * k, y = z.from[1] + (z.y - z.from[1]) * k - Math.sin(k * Math.PI) * 60; c.fillStyle = th.ink; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); } }
  for (const m of w.mines) { const mine = !m.by.ai; c.globalAlpha = mine || G.two ? (G.duel && G.two ? .35 : 1) : .45; c.fillStyle = th.ink; c.beginPath(); c.arc(m.x, m.y, 7, 0, TAU); c.fill(); c.fillStyle = m.arm > 0 ? '#b98412' : teamCol(m.by); c.beginPath(); c.arc(m.x, m.y, 3, 0, TAU); c.fill(); c.globalAlpha = 1; }
  for (const b of w.cans) { c.fillStyle = th.sh; c.beginPath(); c.ellipse(b.x + 3, b.y + 4, 12, 11, 0, 0, TAU); c.fill(); c.fillStyle = b.boom > 0 ? '#fff' : '#d99a1c'; c.beginPath(); c.arc(b.x, b.y, 11, 0, TAU); c.fill(); c.strokeStyle = '#1c1f26'; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, 6.5, 0, TAU); c.stroke(); }
  if (G.mode !== 'menu') for (const a of w.players) if (a.alive && !a.down && a.human) { /* aim line */ const g = w.gun(a), aiming = a.in.fire || hyp(a.in.ax, a.in.ay) > 0; if (!g.melee && (aiming || g.sight)) { const L = Math.min(g.range * a.st.range, g.sight ? 900 : 330), X = a.x + Math.cos(a.ang) * L, Y = a.y + Math.sin(a.ang) * L, h = w.cast(a.x, a.y, X, Y), t = h ? h.t : 1; c.strokeStyle = teamCol(a); c.globalAlpha = a.sees ? .55 : .25; c.lineWidth = 1.5; c.setLineDash(g.sight ? [] : [5, 7]); c.beginPath(); c.moveTo(a.x + Math.cos(a.ang) * 36, a.y + Math.sin(a.ang) * 36); c.lineTo(a.x + (X - a.x) * t, a.y + (Y - a.y) * t); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    if (a.sees && a.sees.alive) { const b = a.sees; c.strokeStyle = teamCol(a); c.lineWidth = 2; for (let i = 0; i < 4; i++) { const g0 = i * TAU / 4 + TAU / 8; c.beginPath(); c.arc(b.x, b.y, b.r + 9, g0 - .3, g0 + .3); c.stroke(); } } }
  for (const a of w.agents) if (a.alive && a.down) drawAgent(a); for (const a of w.agents) if (a.alive && !a.down) drawAgent(a);
  c.lineCap = 'round'; for (const b of w.bullets) { const v = hyp(b.vx, b.vy), L = Math.min(b.d, b.slowB ? (b.r > 5 ? 0 : 9) : 24), foe = b.slowB; if (foe && b.r > 5) { c.fillStyle = th.foe; c.beginPath(); c.arc(b.x, b.y, b.r + 1, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, b.r * .5, 0, TAU); c.fill(); continue; } c.strokeStyle = foe ? th.foe : w.mode === 'duel' || w.mode === 'ladder' ? teamCol(b.own) : th.ink; c.lineWidth = b.blast ? 7 : foe ? 5 : b.small ? 2 : 3; c.beginPath(); c.moveTo(b.x - b.vx / v * L, b.y - b.vy / v * L); c.lineTo(b.x, b.y); c.stroke(); if (foe) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x + .1, b.y); c.stroke(); } if (b.blast && Math.random() < .6) part(b.x, b.y, 0, 0, .35, 5, th === TH.night ? '#8a93a8' : '#9d988c'); } c.lineCap = 'butt';
  for (const n of w.nades) { c.fillStyle = th.sh; c.beginPath(); c.arc(n.x, n.y, 5, 0, TAU); c.fill(); c.strokeStyle = teamCol(n.by); c.globalAlpha = .6; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.beginPath(); c.arc(n.x1, n.y1, n.r, 0, TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; c.fillStyle = th.ink; c.beginPath(); c.arc(n.x, n.y - (n.z || 0), 6 + (n.z || 0) * .05, 0, TAU); c.fill(); }
  for (const d of w.domes) { const col = teamCol(d.by); c.globalAlpha = .12; c.fillStyle = col; c.beginPath(); c.arc(d.x, d.y, d.r, 0, TAU); c.fill(); c.globalAlpha = d.t < .8 && Math.sin(w.t * 40) > 0 ? .3 : .9; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(d.x, d.y, d.r, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  for (const p of parts) { c.globalAlpha = clamp(p.l / p.L * 1.4, 0, 1); c.fillStyle = p.c; const s = p.r * (.4 + .6 * p.l / p.L); c.fillRect(p.x - s, p.y - s, s * 2, s * 2); } c.globalAlpha = 1;
  for (const r of rings) { const k = 1 - r.l / r.L; c.globalAlpha = (1 - k) * r.a; if (r.fill) { c.fillStyle = r.c; c.beginPath(); c.arc(r.x, r.y, r.r * (.6 + .4 * k), 0, TAU); c.fill(); } else { c.strokeStyle = r.c; c.lineWidth = 5 * (1 - k) + 1; c.beginPath(); c.arc(r.x, r.y, r.r * (.35 + .65 * Math.sqrt(k)), 0, TAU); c.stroke(); } } c.globalAlpha = 1;
  if (G.mode !== 'menu') for (const a of w.agents) if (a.alive) drawTags(a);
  for (const p of pops) { c.save(); c.translate(p.x, p.y); if (view.turn) c.rotate(-Math.PI / 2); c.globalAlpha = Math.min(1, p.l * 3); if (p.x4) { c.strokeStyle = p.c; c.lineWidth = 2.6; const q = 5 + (p.L - p.l) * 26; for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { c.beginPath(); c.moveTo(i * q, j * q); c.lineTo(i * (q + 6), j * (q + 6)); c.stroke(); } } else { c.fillStyle = p.c; c.font = '700 ' + p.s + 'px ' + COND; c.textAlign = 'center'; c.fillText(p.tx, 0, -18 - (p.L - p.l) * 34); } c.restore(); } c.globalAlpha = 1;
  c.restore(); if (w.zeroT > 0) { c.fillStyle = th.p[0]; c.globalAlpha = .1; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  if (G.mode !== 'menu') hud(dt);
}
function text(t, x, y, s, col, al, bold) { cx.fillStyle = col || th.ink; cx.textAlign = al || 'left'; cx.font = `700 ${s}px ${COND}`; cx.fillText(t, x, y); }
function hud(dt) {
  const c = cx, tt = twoTouch(), wide = W > H, m = w.mode;
  /* low health edge and hurt flash: one person per screen only */
  if (w.players.length === 1 || G.vsBot) { const a = w.players[0], f = a.hp / a.maxHp, k = Math.max(a.alive && f < .35 ? .28 + .1 * Math.sin(w.t * 7) : 0, a.hurtT < .25 ? .35 * (1 - a.hurtT * 4) : 0); if (k > 0) { c.strokeStyle = '#e0431f'; c.globalAlpha = k; c.lineWidth = 26; c.strokeRect(0, 0, W, H); c.globalAlpha = 1; } }
  const tl = ins.l + 18, ty = ins.t + 30;
  if (m === 'gauntlet') {
    if (tt) { const t = `Wave ${w.wave || 1}   ${w.phase === 'fight' ? w.left + ' left' : ''}`; for (const f of [0, 1]) { c.save(); if (f) { c.translate(W, H); c.rotate(Math.PI); } const e = f ? H - view.oy : view.oy + w.h * view.s; text(t, W / 2, e + 25, 17, null, 'center'); c.restore(); } }
    else { text('Wave ' + (w.wave || 1) + (w.wave > 10 ? '' : ' / 10'), tl, ty, 24); text(w.score.toLocaleString('en-US'), tl, ty + 23, 21, null); if (w.combo > 1) text('x' + (1 + (w.combo - 1) * .25).toFixed(2), tl + c.measureText(w.score.toLocaleString('en-US')).width + 8, ty + 23, 17, th.foe); if (w.phase === 'fight') text(w.left + ' left', tl, ty + 43, 16); }
    if (w.boss && w.boss.alive) { const bw = Math.min(W * .56, 300), x = W / 2 - bw / 2, y = tt ? view.oy + 6 : ins.t + (wide ? 20 : 90); c.fillStyle = 'rgba(28,31,38,.3)'; c.fillRect(x, y, bw, 8); c.fillStyle = th.foe; c.fillRect(x, y, bw * clamp(w.boss.hp / w.boss.maxHp, 0, 1), 8); if (!tt) text(KINDS[w.boss.kind].name, x, y + 25, 17); }
  } else if (m === 'ladder') { const a = w.players[0], top = w.agents.slice().sort((x, y) => y.rung - x.rung || y.step - x.step)[0]; text(`${a.rung + 1} / ${LADDER.length}`, tl, ty, 24); text(w.gun(a).name, tl, ty + 22, 19); for (let i = 0; i < LADDER.length; i++) { const x = tl + i * 13; c.fillStyle = i < a.rung ? th.p[0] : th.ink; c.globalAlpha = i <= a.rung ? 1 : .22; c.fillRect(x, ty + 31, 10, 5); if (i === a.rung) { c.fillStyle = th.p[0]; c.fillRect(x, ty + 31, a.step ? 5 : 0, 5); } } c.globalAlpha = 1; text(top === a ? 'You lead' : `${top.name} leads, ${top.rung + 1}`, tl, ty + 54, 15, colorOf(top)); }
  else if (m === 'duel') { const sc = G.duel.score; const pips = (x, y, i, al) => { for (let k = 0; k < 5; k++) { c.fillStyle = th.p[i]; c.globalAlpha = k < sc[i] ? 1 : .22; c.fillRect(x + (al ? -1 : 1) * k * 15 - (al ? 12 : 0), y, 12, 6); } c.globalAlpha = 1; };
    if (tt) for (const f of [0, 1]) { c.save(); if (f) { c.translate(W, H); c.rotate(Math.PI); } const e = f ? H - view.oy : view.oy + w.h * view.s; pips(W / 2 - 82, e + 16, f); pips(W / 2 + 82, e + 16, 1 - f, 1); c.restore(); } else if (wide) { pips(ins.l + 18, ins.t + 24, 0); pips(W - ins.r - 62, ins.t + 24, 1, 1); } else { pips(tl, ins.t + 20, 0); pips(W - 64, ins.t + 20, 1, 1); }
    if (w.phase === 'count') { c.save(); c.translate(W / 2, tt || wide ? H / 2 : view.oy + w.h * view.s / 2); const n = '' + Math.max(1, Math.ceil(w.cd / .8)); if (tt) { for (const f of [0, 1]) { c.save(); if (f) c.rotate(Math.PI); text(n, 0, 95, 90, null, 'center'); c.restore(); } } else text(n, 0, 36, 110, null, 'center'); c.restore(); } }
  /* controls */
  for (const k of ctrls) { const a = me(k); if (!a) continue; c.save(); if (k.flip) { c.translate(W, H); c.rotate(Math.PI); } const col = teamCol(a);
    for (const [s, home, isAim] of [[k.move, k.L, 0], [k.aim, k.R, 1]]) { const x = s ? s.x0 : home[0], y = s ? s.y0 : home[1]; c.globalAlpha = s ? .5 : .24; c.strokeStyle = th.ink; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 46, 0, TAU); c.stroke(); let dx = s ? s.x - s.x0 : 0, dy = s ? s.y - s.y0 : 0; const d = hyp(dx, dy); if (d > 46) { dx *= 46 / d; dy *= 46 / d; } c.fillStyle = isAim ? col : th.ink; c.globalAlpha = s ? .75 : .28; c.beginPath(); c.arc(x + dx, y + dy, 20, 0, TAU); c.fill(); if (isAim) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x + dx, y + dy, 7, 0, TAU); c.moveTo(x + dx - 11, y + dy); c.lineTo(x + dx - 4, y + dy); c.moveTo(x + dx + 4, y + dy); c.lineTo(x + dx + 11, y + dy); c.stroke(); } c.globalAlpha = 1; }
    for (const b of k.btn) { b.hot = Math.max(0, b.hot - dt * 5); drawBtn(b, a, col); }
    if (tt && m === 'duel') { const g = w.gun(a); text(a.relT > 0 ? 'Reloading' : `${g.name}  ${a.ammo[a.gi]}`, W - 14, k.edge + 25, 16, null, 'right'); } c.restore(); }
  if (!ctrls.length) { const L = w.players.filter(a => a.human); L.forEach((a, i) => { const g = w.gun(a), x = L.length > 1 && i ? W - ins.r - 18 : tl, al = L.length > 1 && i ? 'right' : 'left', y = H - ins.b - 16; text(`${g.name}  ${g.melee ? '' : a.relT > 0 ? 'reloading' : a.ammo[a.gi]}`, x, y, 22, teamCol(a), al); text(`${GADGETS[a.gadget].name} ${a.gadT > 0 ? Math.ceil(a.gadT) : 'ready'}`, x, y - 24, 16, null, al); }); if (m === 'gauntlet' && w.charge >= 1) text('Circle: Zero Hour', W / 2, H - ins.b - 18, 20, th.p[0], 'center'); }
  /* arrows to enemies off screen */
  if (!fixed() && m === 'gauntlet') { const L = w.agents.filter(a => a.alive && a.team === 1); if (L.length <= 6) for (const a of L) { const [x, y] = toS(a.x, a.y), y1 = H - (wide ? 20 : 250); if (x > 0 && x < W && y > 0 && y < y1 + 30) continue; const X = clamp(x, 20, W - 20), Y = clamp(y, ins.t + 90, y1), g = Math.atan2(y - Y, x - X); c.save(); c.translate(X, Y); c.rotate(g); c.fillStyle = th.foe; c.beginPath(); c.moveTo(11, 0); c.lineTo(-7, 8); c.lineTo(-3, 0); c.lineTo(-7, -8); c.fill(); c.restore(); } }
  if (w.zeroT > 0 && !tt) { const bw = 160; c.fillStyle = th.p[0]; c.fillRect(W / 2 - bw / 2 * w.zeroT / w.zeroMax, H * .6, bw * w.zeroT / w.zeroMax, 5); }
  if (banner) { banner.t -= dt; const k = Math.min(1, banner.t * 3, (banner.T - banner.t) * 8); c.globalAlpha = Math.max(0, k); const by = tt ? H / 2 : wide ? H * .34 : H * .25; for (const f of tt ? [0, 1] : [0]) { c.save(); c.translate(W / 2, by); if (f) c.rotate(Math.PI); if (tt) c.translate(0, 60); let s = 52; c.font = `700 ${s}px ${COND}`; const mw = c.measureText(banner.a).width; if (mw > W - 40) s *= (W - 40) / mw; text(banner.a, 0, 0, s, banner.c, 'center'); if (banner.b) text(banner.b, 0, 26, 20, null, 'center'); c.restore(); } c.globalAlpha = 1; if (banner.t <= 0) banner = null; }
  const P = w.players[0]; if (m === 'ladder' && !P.alive) text('Back in a moment', W / 2, H * .3, 26, null, 'center');
  if (S.seen < 3 && ctrls.length === 1 && w.t < 12 && G.mode !== 'duel') { const k = ctrls[0], hp = (h, a, b) => { text(a, clamp(h[0], 88, W - 88), h[1] - 60, 17, null, 'center'); }; if (!k.move) hp(k.L, 'Drag to move'); if (!k.aim) { text('Hold still: auto-aim', clamp(k.R[0], 88, W - 88), k.R[1] + 66, 16, null, 'center'); text('Drag: aim yourself', clamp(k.R[0], 88, W - 88), k.R[1] + 83, 16, null, 'center'); } }
}
function drawBtn(b, a, col) {
  const c = cx, r = b.r * (1 + b.hot * .12); let p = 1, lab = '', on = true;
  if (b.id === 'dash') p = 1 - clamp(a.dashCdT / (2.1 * a.st.dashCd), 0, 1); if (b.id === 'gad') p = a.gadT > 0 ? 1 - a.gadT / a.gadMax : 1; if (b.id === 'zero') { p = w.charge; on = p >= 1; }
  if (b.id === 'ammo') { const g = w.gun(a); text(g.name, b.x, b.y - 8, 17, null, 'center'); text(g.melee ? 'Blade' : a.relT > 0 ? '…' : `${a.ammo[a.gi]}`, b.x, b.y + 19, 27, a.ammo[a.gi] <= w.magOf(a, g.id) * .25 && !g.melee ? '#e0431f' : null, 'center'); return; }
  c.globalAlpha = 1; c.fillStyle = th.veil; c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.fill(); const full = p >= 1; c.strokeStyle = full && b.id !== 'pause' && b.id !== 'swap' ? col : th.ink; c.globalAlpha = full ? 1 : .3; c.lineWidth = b.r < 20 ? 2 : 3; c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.stroke(); if (!full) { c.globalAlpha = 1; c.strokeStyle = col; c.beginPath(); c.arc(b.x, b.y, r, -TAU / 4, -TAU / 4 + TAU * p); c.stroke(); }
  c.globalAlpha = full ? 1 : .45; c.strokeStyle = c.fillStyle = th.ink; c.lineWidth = 2.6; c.lineCap = c.lineJoin = 'round'; c.save(); c.translate(b.x, b.y); const k = b.r / 28; c.scale(k, k); c.beginPath();
  if (b.id === 'pause') { c.moveTo(-5, -8); c.lineTo(-5, 8); c.moveTo(5, -8); c.lineTo(5, 8); c.stroke(); }
  else if (b.id === 'dash') { for (const x of [-9, 0, 9]) { c.moveTo(x - 3, -7); c.lineTo(x + 4, 0); c.lineTo(x - 3, 7); } c.stroke(); }
  else if (b.id === 'swap') { c.moveTo(-10, -4); c.lineTo(9, -4); c.lineTo(4, -9); c.moveTo(10, 5); c.lineTo(-9, 5); c.lineTo(-4, 10); c.stroke(); }
  else if (b.id === 'zero') { if (full) { c.fillStyle = col; } c.ellipse(0, 0, 8, 12, 0, 0, TAU); c.moveTo(-11, 7); c.lineTo(11, -7); c.stroke(); }
  else gadIcon(c, a.gadget);
  c.restore(); c.lineCap = 'butt'; c.lineJoin = 'miter'; c.globalAlpha = 1;
}
function gadIcon(c, g) { c.beginPath(); if (g === 'frag') { c.arc(0, 3, 8, 0, TAU); c.moveTo(0, -5); c.lineTo(0, -10); c.lineTo(8, -10); } else if (g === 'stim') { c.moveTo(0, -10); c.lineTo(0, 10); c.moveTo(-10, 0); c.lineTo(10, 0); } else if (g === 'mine') { c.arc(0, 0, 5, 0, TAU); for (let i = 0; i < 6; i++) { const q = i * TAU / 6; c.moveTo(Math.cos(q) * 7, Math.sin(q) * 7); c.lineTo(Math.cos(q) * 11, Math.sin(q) * 11); } } else if (g === 'dome') { c.arc(0, 6, 12, Math.PI, 0); c.closePath(); } else { c.arc(0, 0, 3, 0, TAU); c.moveTo(8, 0); c.arc(0, 0, 8, 0, TAU); c.moveTo(13, 0); c.arc(0, 0, 13, 0, TAU); } c.stroke(); }

/* ---------- what the rules report, turned into light and sound ---------- */
const mine = a => a && a.human;
function near(x, y) { if (fixed()) return 1; const p = w.players[0]; if (!p) return 0; const d = hyp(p.x - x, p.y - y); return clamp(1.15 - d / 700, 0, 1); }
function events() {
  const E = w.ev; w.ev = []; const menu = G.mode === 'menu', snd = (n, v) => { if (!menu) SFX.play(n, v); };
  for (const e of E) { const n = menu ? 0 : near(e.x || 0, e.y || 0);
    switch (e.t) {
      case 'shot': { const a = e.a, L = e.w.len + 13, x = a.x + Math.cos(e.ang) * L, y = a.y + Math.sin(e.ang) * L; rings.push({ x, y, r: e.w.heavy ? 15 : 9, l: .05, L: .05, c: '#f2b632', a: .95, fill: 1 }); burst(x, y, e.w.heavy ? 5 : 2, 200, '#f2b632', 2, e.ang, .6); if (casings.length < 60) casings.push({ x: a.x - Math.sin(e.ang) * 9, y: a.y + Math.cos(e.ang) * 9, vx: -Math.sin(e.ang) * 70 + (Math.random() - .5) * 40, vy: Math.cos(e.ang) * 70 + (Math.random() - .5) * 40, g: Math.random() * 6, l: 2.5 }); if (n > .2) snd(e.w.id, mine(a) ? 1 : n * .4); if (mine(a) && !G.two) shake = Math.max(shake, e.w.heavy ? 7 : 1.6); break; }
      case 'eshot': if (n > .15) snd(e.big ? 'ebig' : 'eshot'); burst(e.a.x + Math.cos(e.ang) * (e.a.r + 9), e.a.y + Math.sin(e.ang) * (e.a.r + 9), 2, 120, '#f2b632', 2, e.ang, .8); break;
      case 'swing': rings.push({ x: e.x + Math.cos(e.ang) * 26, y: e.y + Math.sin(e.ang) * 26, r: 26, l: .14, L: .14, c: th.ink, a: .5 }); if (n > .3) snd('swing'); break;
      case 'hit': { burst(e.x, e.y, 4, 210, teamCol(e.a), 2.6, e.ang, 1.4); if (mine(e.by)) { snd('hit'); if (pops.length < 30) pops.push({ x4: 1, x: e.x, y: e.y, l: .12, L: .12, c: th.ink }); } if (mine(e.a)) { snd('hurt'); if (!G.two) shake = Math.max(shake, 5 + e.dmg * .15); } break; }
      case 'kill': { const col = teamCol(e.a), b = KINDS[e.a.kind] && KINDS[e.a.kind].boss; burst(e.x, e.y, b ? 60 : 16, b ? 520 : 300, col, b ? 7 : 4.5, b ? undefined : e.ang, 2.2); burst(e.x, e.y, 6, 150, th.ink, 3); rings.push({ x: e.x, y: e.y, r: b ? 160 : 36, l: .3, L: .3, c: col, a: .9 }); marks.push({ x: e.x, y: e.y, r: e.a.r + 7, l: 9, c: col }); if (mine(e.by)) { snd('kill'); pops.push({ x4: 1, x: e.x, y: e.y, l: .22, L: .22, c: th.foe }); if (!G.two) stop = Math.max(stop, b ? .25 : .035); S.kills[w.gun(e.by).id] = (S.kills[w.gun(e.by).id] || 0) + (G.two ? 0 : 1); } if (b) { shake = 26; snd('blast'); } if (w.mode === 'duel') { shake = 12; stop = .12; snd('blast'); } if (mine(e.a) && w.mode === 'ladder') { snd('lose'); shake = 12; } break; }
      case 'blast': rings.push({ x: e.x, y: e.y, r: e.r, l: .12, L: .12, c: '#fff3cf', a: .9, fill: 1 }, { x: e.x, y: e.y, r: e.r * 1.1, l: .38, L: .38, c: '#d99a1c', a: 1 }); burst(e.x, e.y, 16, 360, '#d99a1c', 4.5); burst(e.x, e.y, 7, 160, th.ink, 5); marks.push({ x: e.x, y: e.y, r: e.r * .45, l: 12, c: th.ink }); if (n > .1) { snd('blast'); shake = Math.max(shake, (G.two ? 6 : 13) * n); } break;
      case 'spark': burst(e.x, e.y, 3, 170, e.foe ? th.foe : th.ink, 1.8, Math.atan2(e.ny, e.nx), 2); break; case 'block': burst(e.x, e.y, 4, 200, '#8a93a8', 2, e.ang, 1.6); if (n > .2) snd('block'); break; case 'ping': burst(e.x, e.y, 2, 120, '#8a93a8', 1.6); if (n > .3) snd('ping'); break;
      case 'dash': for (let i = 0; i < 5; i++) part(e.x, e.y, (Math.random() - .5) * 60, (Math.random() - .5) * 60, .3, 5, teamCol(e.a)); if (mine(e.a)) snd('dash'); break; case 'lunge': if (n > .3) snd('dash'); break;
      case 'reload': if (mine(e.a)) snd('reload'); break; case 'loaded': if (mine(e.a)) snd('loaded'); break; case 'swap': if (mine(e.a)) snd('swap'); break;
      case 'gadget': if (n > .3) snd(e.g === 'stim' ? 'stim' : 'gadget'); if (e.g === 'pulse') rings.push({ x: e.x, y: e.y, r: 150, l: .4, L: .4, c: '#c9962a', a: 1 }); if (e.g === 'stim') rings.push({ x: e.x, y: e.y, r: 34, l: .4, L: .4, c: '#2f9e5b', a: 1 }); break;
      case 'lob': if (n > .3) snd('gadget'); break; case 'slam': shake = 16; snd('blast'); break; case 'rage': banner = { a: 'It gets angry', t: 1.2, T: 1.2, c: th.foe }; snd('boss'); rings.push({ x: e.x, y: e.y, r: 200, l: .6, L: .6, c: th.foe, a: 1 }); break;
      case 'wave': banner = { a: e.boss ? KINDS[w.wave % 10 ? 'boss1' : 'boss2'].name : 'Wave ' + e.n, b: e.boss ? 'Watch the floor. Dash through the shots.' : waveHint(e.n), t: 1.9, T: 1.9, c: e.boss ? th.foe : null }; snd(e.boss ? 'boss' : 'wave'); break;
      case 'points': if (e.combo > 1 && !G.two) pops.push({ tx: '+' + e.p, x: e.x, y: e.y, l: .7, L: .7, c: th.ink, s: 15 + e.combo }); break; case 'ready': snd('ready'); toast('Zero Hour is ready: time slows for everyone but you'); break; case 'zero': snd('zero'); banner = { a: 'Zero Hour', t: 1, T: 1, c: th.p[0] }; rings.push({ x: e.x, y: e.y, r: 420, l: .6, L: .6, c: th.p[0], a: 1 }); break; case 'zeroEnd': snd('zeroEnd'); break;
      case 'down': snd('lose'); banner = { a: (e.a.slot ? 'Red' : 'Blue') + ' is down', b: 'Stand close to revive', t: 2, T: 2, c: teamCol(e.a) }; if (G.coop) banner.a = (e.a.slot ? 'Teal' : 'Blue') + ' is down'; break; case 'revive': case 'second': snd('stim'); rings.push({ x: e.x, y: e.y, r: 70, l: .5, L: .5, c: '#2f9e5b', a: 1 }); break;
      case 'rung': if (mine(e.a)) { snd('rung'); banner = { a: w.gun(e.a).name, b: w.gun(e.a).melee ? 'One blade kill wins it' : WEAPONS[LADDER[e.a.rung]].type, t: 1.1, T: 1.1 }; } else if (e.a.rung === LADDER.length - 1 && !menu) { toast(e.a.name + ' is on the final weapon'); snd('low'); } break; case 'demote': if (mine(e.a)) toast('Cut down. You lost a weapon.'); break;
      case 'tick': snd('tick'); break; case 'go': snd('go'); break; case 'ring': snd('boss'); banner = { a: 'Closing in', t: 1.2, T: 1.2, c: th.foe }; break;
      case 'clear': onClear(); break; case 'lose': { const W0 = w; setTimeout(() => w === W0 && endRun(false), 900); break; } case 'ladderEnd': if (menu) startDemo(); else { const W0 = w; setTimeout(() => w === W0 && endLadder(), 900); } break; case 'roundOver': endRound(e.winner); break; } }
}
const waveHint = n => ({ 1: 'Clear ten waves', 2: 'Lungers: sidestep, then shoot', 3: 'Lookouts: when the line thickens, dash', 4: 'Lobbers: leave the red circles', 6: 'Bulwarks: hit them from the side', 8: 'Hammers: break their line of sight', 11: 'Overtime. How far can you go?' })[n] || '';
function fx(dt) { for (const L of [parts, pops, rings, marks, casings]) { let j = 0; for (const p of L) { p.l -= dt; if (p.l > 0) L[j++] = p; } L.length = j; } for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; const f = Math.exp(-p.dr * dt); p.vx *= f; p.vy *= f; } for (const p of casings) { p.x += p.vx * dt; p.y += p.vy * dt; const f = Math.exp(-6 * dt); p.vx *= f; p.vy *= f; } }

/* ---------- loop ---------- */
let last = 0, acc = 0, slowN = 0; const STEP = 1 / 120;
function tick(dt) {
  readPads(); if (w && !(paused && G.mode !== 'menu')) { let d = dt; if (stop > 0) { stop -= dt; d = dt * .08; } if (G.mode !== 'menu') readInput(); acc += d; let n = 0; while (acc >= STEP && n++ < 10) { w.step(STEP); acc -= STEP; if (w.ev.length) events(); if (paused && G.mode !== 'menu') break; } if (n >= 10) acc = 0; fx(dt); }
  draw(dt); SFX.tick(G.mode === 'menu' || paused ? 0 : w.boss ? 2 : 1);
}
function frame(t) { requestAnimationFrame(frame); if (window.__hold) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; tick(dt); if (dt > .028 && !paused && t > 4000) { if (++slowN > 90 && quality > 1.5) { quality = 1.5; layout(); } } else slowN = Math.max(0, slowN - .5); }

/* ---------- menus ---------- */
let toastT; function toast(t) { const e = $('#toast'); e.textContent = t; e.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => e.style.opacity = 0, 2200); }
let shownAt = 0; const fkey = b => b ? [b.dataset.a, b.dataset.v, (b.closest('[data-p]') || { dataset: {} }).dataset.p].join() : ''; const show = (html, cls) => { const keep = foc.map(fkey); ui.innerHTML = `<div class="scr ${cls || 'solid'}">${html}</div>`; shownAt = performance.now(); foc[0] = foc[1] = null; paint(); fit(); keep.forEach((k, i) => { const b = k && [...ui.querySelectorAll('button')].find(b => fkey(b) === k); if (b) { foc[i] = b; b.classList.add('foc'); } }); return ui.lastElementChild; };
const fit = () => { const t = $('#title'); if (!t) return; let s = Math.min(W * .4, W > H ? H * .26 : 170); t.style.width = 'max-content'; t.style.fontSize = s + 'px'; const m = t.parentElement.clientWidth; if (t.offsetWidth > m) t.style.fontSize = s * m / t.offsetWidth * .99 + 'px'; };
const hide = () => { ui.innerHTML = ''; foc[0] = foc[1] = null; };
const paint = () => ui.querySelectorAll('canvas[data-gun]').forEach(k => { const g = WEAPONS[k.dataset.gun], r = k.getBoundingClientRect(), q = 2; k.width = 130 * q; k.height = 40 * q; const c = k.getContext('2d'); c.scale(q * 2.4, q * 2.4); c.translate(2, 1); const dark = k.closest('.on'); gunShape(c, g, dark ? '#fff' : (cm => cm[0] ? cm[1] : '#1c1f26')(camo(g.id)), 0); k.style.objectFit = 'contain'; k.style.objectPosition = 'left'; });
const A = {}; ui.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || (b.dataset.g && performance.now() - shownAt < 450)) return; SFX.start(); SFX.play(b.dataset.g ? 'pick' : 'ui'); A[b.dataset.a](b.dataset.v, b); });
const btn = (a, label, o) => `<button data-a="${a}" ${o && o.v !== undefined ? `data-v="${o.v}"` : ''} ${o && o.back ? 'data-back' : ''} ${o && o.g ? 'data-g="1"' : ''} class="${(o && o.c) || 'ln'}">${label}</button>`;

function startDemo() { G = { mode: 'menu', two: false }; const m = BIG_MAPS[Math.random() * 3 | 0]; w = new Ladder(m, 'veteran', null, 6); th = TH.paper; map = null; cam.x = 500; cam.y = 650; clearFx(); layout(); }
const clearFx = () => { parts = []; pops = []; rings = []; marks = []; casings = []; banner = null; shake = stop = acc = 0; };
A.home = () => { if (G.mode !== 'menu') startDemo(); G = { mode: 'menu', two: false }; layout(); paused = true; const L = level(); show(`<div class="in"><div id="title">ARENA<br>ZER<span class="z">O</span></div>
  <div style="display:flex;gap:10px;align-items:center" class="mute"><b style="color:var(--ink)">Level ${L.l}</b><i style="flex:1;height:5px;background:var(--line);border-radius:3px;overflow:hidden"><u style="display:block;height:100%;width:${L.x / L.n * 100}%;background:var(--ink)"></u></i><span>${nextUnlock()}</span></div>
  ${btn('setup', '<b>Gauntlet</b><span>Ten waves, two bosses</span>', { v: 'gauntlet', c: 'go' })}
  ${btn('setup', '<b>Ladder</b><span>Every two kills, a new gun</span>', { v: 'ladder', c: 'go' })}
  ${btn('versus', '<b>Duel</b><span>Two players, one phone</span>', { v: 'duel', c: 'go b' })}
  ${btn('versus', '<b>Side by Side</b><span>Two players against the waves</span>', { v: 'coop', c: 'go b' })}
  ${btn('setup', '<b>Duel a bot</b><span>Practice, first to five</span>', { v: 'duel', c: 'go' })}
  <div class="row">${btn('load', 'Loadout')}${btn('rec', 'Records')}${btn('sett', 'Settings')}</div>
  <div class="row">${btn('how', 'How to play')}${btn('games', 'Back to first person')}</div></div>`, 'veil'); };
const nameOf = u => (u[0] === 'g' ? WEAPONS : u[0] === 'p' ? PERKS : GADGETS)[u[1]].name; const nextUnlock = () => { const u = UNLOCK[level().l - 1]; return u ? 'Next: ' + nameOf(u) : 'Everything unlocked'; };
A.games = () => { save(); location.href = '../index.html'; };
A.setup = m => { G.next = m; const T = { gauntlet: ['Gauntlet', 'Survive ten waves. Pick an upgrade after each one.'], ladder: ['Ladder', 'Six fighters, ten guns. Two kills move you up. Win with the blade.'], duel: ['Duel a bot', 'First to five rounds. Whoever loses a round picks an upgrade.'] }[m], r = S.run;
  show(`<div class="in"><h2>${T[0]}</h2><p>${T[1]}</p>${m === 'gauntlet' && r ? btn('cont', `<b>Continue</b><span>Wave ${r.wave + 1}, ${DIFF[r.diff].name}</span>`, { c: 'go b' }) : ''}
  <div class="cards">${Object.keys(DIFF).map(d => btn('start', `<b>${DIFF[d].name}</b><span>${DIFF[d].desc.replace(' Health never regenerates.', m === 'gauntlet' ? ' Health never regenerates.' : '')}${bestLine(m, d)}</span>`, { v: d, c: 'card' })).join('')}</div>
  ${m === 'ladder' ? '' : btn('load', `Loadout: ${WEAPONS[S.load.gun].name}${m === 'gauntlet' ? ', ' + WEAPONS[S.load.gun2].name : ''}, ${GADGETS[S.load.gadget].name}, ${PERKS[S.load.perk].name}`)}${btn('home', 'Back', { back: 1 })}</div>`); };
const bestLine = (m, d) => { if (m === 'gauntlet' && S.best[d]) return `<br>Best: ${S.best[d].score.toLocaleString('en-US')}, wave ${S.best[d].wave}`; if (m === 'ladder' && S.ladder[d]) return `<br>Best win: ${S.ladder[d]} s`; if (m === 'duel' && S.wins[d]) return `<br>Won: ${S.wins[d]}`; return ''; };
A.load = (_, b) => { const back = G.next && _ !== 'home' ? G.next : null; const P = S.load, cell = (k, t, id, o, extra) => { const op = isOpen(t, id); return `<button data-a="${op ? 'eq' : 'locked'}" data-v="${k}:${id}" class="${P[k] === id ? 'on' : ''} ${op ? '' : 'lock'}">${extra || ''}${o.name}<small>${op ? (t === 'g' ? o.type : o.desc) : 'Level ' + lockAt(t, id)}</small></button>`; };
  const g = WEAPONS[P.gun], bar = (n, v) => `<span>${n}</span><i><u style="width:${clamp(v, .05, 1) * 100}%"></u></i>`, dps = g.dmg * (g.pellets || 1) * (g.burst || 1) / g.cd + (g.blast || 0) / g.cd;
  const top = ui.firstElementChild ? ui.firstElementChild.scrollTop : 0; const e = show(`<div class="in"><h2>Loadout</h2><div><h3>${g.name}</h3><p>${g.desc} ${camoLine(g.id)}</p></div><div class="stat">${bar('Damage', (g.dmg * (g.pellets || 1) + (g.blast || 0)) / 128)}${bar('Fire rate', .066 / g.cd * (g.burst || 1))}${bar('Range', g.fall[0] / 420)}${bar('Mobility', (g.move - .7) / .45)}</div>
  <h3>Primary</h3><div class="pick">${GUNS.map(k => cell('gun', 'g', k, WEAPONS[k], `<canvas data-gun="${k}"></canvas>`)).join('')}</div><h3>Secondary</h3><div class="pick">${GUNS.map(k => cell('gun2', 'g', k, WEAPONS[k])).join('')}</div>
  <h3>Gadget</h3><div class="pick">${Object.keys(GADGETS).map(k => cell('gadget', 'd', k, GADGETS[k])).join('')}</div><h3>Perk</h3><div class="pick">${Object.keys(PERKS).map(k => cell('perk', 'p', k, PERKS[k])).join('')}</div>${btn(back ? 'setup' : 'home', '<b>Done</b>', { v: back || '', c: 'go', back: 1 })}</div>`); if (b && b.dataset.a === 'eq') e.scrollTop = top; };
const camoLine = g => { const n = S.kills[g] || 0, c = CAMO.find(c => c[0] > n); return c ? `${n} kills. ${c[2]} finish at ${c[0]}.` : `${n} kills. Zero finish earned.`; };
A.eq = (v, b) => { const [k, id] = v.split(':'); const o = S.load; if (k === 'gun' && o.gun2 === id) o.gun2 = o.gun; if (k === 'gun2' && o.gun === id) o.gun = o.gun2; o[k] = id; save(); A.load(G.next ? '' : 'home', b); }; A.locked = v => { const [k, id] = v.split(':'); toast(`Unlocks at level ${lockAt(k[0] === 'p' ? 'p' : k === 'gadget' ? 'd' : 'g', id)}. Play any solo mode.`); };
A.rec = () => show(`<div class="in"><h2>Records</h2><div class="tbl"><h3 style="margin:8px 0">Gauntlet</h3>${Object.keys(DIFF).map(d => `<div><span>${DIFF[d].name}</span><b>${S.best[d] ? S.best[d].score.toLocaleString('en-US') + ', wave ' + S.best[d].wave + (S.best[d].won ? ', cleared' : '') : 'Not played'}</b></div>`).join('')}<h3 style="margin:18px 0 8px">Ladder, fastest win</h3>${Object.keys(DIFF).map(d => `<div><span>${DIFF[d].name}</span><b>${S.ladder[d] ? S.ladder[d] + ' s' : 'No win yet'}</b></div>`).join('')}<h3 style="margin:18px 0 8px">Gun finishes</h3>${GUNS.map(g => `<div><span>${WEAPONS[g].name}</span><b style="color:${camo(g)[1]}">${S.kills[g] || 0} kills, ${camo(g)[2]}</b></div>`).join('')}</div>${btn('home', 'Back', { back: 1 })}</div>`);
A.sett = (_, b) => { const s = S.set, r = (k, n, v) => `<button class="sw" data-a="tog" data-v="${k}"><b>${n}</b><em>${v}</em></button>`, yn = v => v ? 'On' : 'Off'; show(`<div class="in"><h2>Settings</h2><div>${r('assist', 'Aim help', ['Off', 'Light', 'Strong'][s.assist])}${r('sound', 'Sound effects', yn(s.sound))}${r('music', 'Music', yn(s.music))}${r('shake', 'Screen shake', yn(s.shake))}${r('swapSides', 'Left-handed sticks', yn(s.swapSides))}</div>${btn(G.paused ? 'pauseBack' : 'home', '<b>Done</b>', { c: 'go', back: 1 })}</div>`); };
A.tog = k => { if (k === 'assist') S.set.assist = (S.set.assist + 1) % 3; else S.set[k] = !S.set[k]; save(); SFX.set(S.set.sound, S.set.music); makeCtrls(); A.sett(); };
A.how = () => show(`<div class="in"><h2>How to play</h2><div class="tbl"><div><span>Move</span><b>Drag on the left</b></div><div><span>Shoot with auto-aim</span><b>Hold the right side still</b></div><div><span>Aim yourself</span><b>Hold right and drag</b></div><div><span>Dash through bullets</span><b>Arrow button, or double-tap left</b></div><div><span>Reload</span><b>Tap the ammo count</b></div><div><span>Zero Hour</span><b>Fill it with kills, then tap</b></div></div>
  <p>Auto-aim only leads a moving target halfway. Aiming yourself hits runners better.</p><h3>PS5 controller</h3><div class="tbl"><div><span>Move and aim</span><b>Left stick, right stick</b></div><div><span>Shoot</span><b>R2</b></div><div><span>Dash</span><b>Cross or L1</b></div><div><span>Gadget</span><b>R1 or L2</b></div><div><span>Swap gun, reload</span><b>Triangle, Square</b></div><div><span>Zero Hour</span><b>Circle or R3</b></div><div><span>Pause</span><b>Options</b></div></div><p class="mute">Pair it in iPhone Settings, Bluetooth, then press any button here. For two players, the first controller plays Red and the second plays Blue.</p>${btn('home', '<b>Got it</b>', { c: 'go', back: 1 })}</div>`);

/* two-player setup */
let ready = [0, 0];
const couch = () => !twoTouch(); const half = (p, html) => `<div class="half p${p} ${p && !couch() ? 'flip' : ''}" data-p="${p}" ${p && couch() ? 'style="padding-top:calc(var(--st) + 8px);padding-bottom:10px"' : ''}>${html}</div>`;
const pname = p => p ? (G.coop || G.next === 'coop' ? 'Teal' : 'Red') : 'Blue';
A.versus = m => { startIdle(); G.two = true; G.next = m; ready = [0, 0]; G.lobby = lobby; layout(); lobby(); };
function startIdle() { G = { mode: 'menu', two: false }; }
function lobby() { const D = S.duel, coop = G.next === 'coop'; const P = p => half(p, ready[p] ? `<h3 style="${coop && p ? 'color:#0f827d' : ''}">${pname(p)} is ready</h3><p>${WEAPONS[D.gun[p]].name}, ${GADGETS[D.gad[p]].name}. Waiting for ${pname(1 - p)}.</p>${btn('unready', 'Change', { v: p })}` :
  `<div style="display:flex;justify-content:space-between;align-items:end"><h3 style="${coop && p ? 'color:#0f827d' : ''}">${pname(p)}</h3><span class="mute">${padOf(p) >= 0 ? 'PS5 controller' : 'Touch'}</span></div><div class="pick">${GUNS.map(g => `<button data-a="dg" data-v="${p}:${g}" class="${D.gun[p] === g ? 'on' : ''}"><canvas data-gun="${g}"></canvas>${WEAPONS[g].name}</button>`).join('')}</div><div class="pick g">${Object.keys(GADGETS).map(g => `<button data-a="dd" data-v="${p}:${g}" class="${D.gad[p] === g ? 'on' : ''}">${GADGETS[g].name}</button>`).join('')}</div>
  <div class="row">${btn('dh', `Health +${D.hp[p]}`, { v: p })}${coop && !p ? btn('df', DIFF[S.diff].name) : ''}${!p ? btn('home', 'Leave', { back: 1 }) : ''}</div>${btn('ready', `<b>Ready</b><span>${WEAPONS[D.gun[p]].desc}</span>`, { v: p, c: 'go ' + (p ? (coop ? '' : 'r') : 'b') })}`);
  show(P(1) + P(0)); }
A.dg = v => { const [p, g] = v.split(':'); S.duel.gun[p] = g; save(); lobby(); }; A.dd = v => { const [p, g] = v.split(':'); S.duel.gad[p] = g; save(); lobby(); }; A.dh = p => { S.duel.hp[p] = (S.duel.hp[p] + 25) % 100; save(); lobby(); }; A.df = () => { const k = Object.keys(DIFF); S.diff = k[(k.indexOf(S.diff) + 1) % 3]; save(); lobby(); };
A.unready = p => { ready[p] = 0; lobby(); }; A.ready = p => { ready[p] = 1; if (ready[0] && ready[1]) { G.lobby = null; G.next === 'coop' ? startCoop() : startDuel(true); } else lobby(); };

/* modes */
const go = (world, mode, theme) => { S.seen++; if (!(mode === 'duel' && G.duel && G.duel.score[0] + G.duel.score[1])) window.PlayLog?.play(null, { mode: 'classic ' + mode, p: G.two ? 2 : 1 });  w = world; G.mode = mode; th = TH[theme]; map = null; clearFx(); hide(); paused = false; G.paused = false; cam.x = w.players[0].x; cam.y = w.players[0].y; layout(); SFX.start(); };
A.start = d => { S.diff = d; save(); const m = G.next; if (m === 'gauntlet') startGauntlet(d); else if (m === 'ladder') { G = { mode: 'ladder', two: false }; const mp = BIG_MAPS[Math.random() * 3 | 0]; go(new Ladder(mp, d, { gadget: S.load.gadget }, 5), 'ladder', mp.theme); banner = { a: 'Warden', b: 'Two kills for the next gun', t: 1.8, T: 1.8 }; } else startDuel(false, d); };
function startGauntlet(d, run) { if (!run) S.run = null; const mi = run ? run.map : Math.random() * 3 | 0, m = BIG_MAPS[mi], L = run ? run.load : S.load; G = { mode: 'gauntlet', two: false, map: mi, load: { ...L } }; const W0 = new Gauntlet(m, d, [{ guns: [L.gun, L.gun2], gadget: L.gadget, perk: L.perk, mods: run ? { ...run.mods } : {} }], run ? run.wave : 0); if (run) { W0.score = run.score; W0.charge = run.charge; W0.time = run.time; const p = W0.players[0]; p.hp = Math.min(p.maxHp, run.hp); p.kills = run.kills; } go(W0, 'gauntlet', m.theme); }
A.cont = () => { const r = S.run; startGauntlet(r.diff, r); };
function startCoop() { const D = S.duel, i = Math.random() * 5 | 0; G = { mode: 'gauntlet', two: true, coop: true, next: 'coop' }; go(new Gauntlet(DUEL_MAPS[i], S.diff, [0, 1].map(p => ({ guns: [D.gun[p]], gadget: D.gad[p], baseHp: 100 + D.hp[p] }))), 'gauntlet', ['paper', 'sage', 'night'][i % 3]); }
function startDuel(two, d) { const D = S.duel; G = { mode: 'duel', two, vsBot: !two, next: 'duel', duel: { score: [0, 0], mods: [{}, {}], n: Math.random() * 5 | 0, diff: d || 'veteran', bot: { gun: GUNS[Math.random() * GUNS.length | 0], gad: Object.keys(GADGETS)[Math.random() * 5 | 0] } } }; round(); }
function round() { const g = G.duel, D = S.duel, i = g.n++ % 5, ps = [0, 1].map(p => G.two ? { guns: [D.gun[p]], gadget: D.gad[p], baseHp: 100 + D.hp[p], mods: { ...g.mods[p] } } : p ? { guns: [g.bot.gun], gadget: g.bot.gad, mods: { ...g.mods[1] }, ai: bot(g.diff), dmgMul: DIFF[g.diff].bot.dmg } : { guns: [S.load.gun], gadget: S.load.gadget, perk: S.load.perk, mods: { ...g.mods[0] } }); go(new Duel(DUEL_MAPS[i], ps, g.diff), 'duel', ['paper', 'sage', 'night'][i % 3]); }
const card = (p, id, a) => btn(a || 'mod', `<b>${MODS[id].name}</b><span>${MODS[id].desc}</span>`, { v: p + ':' + id, c: 'card', g: 1 });
function endRound(win) { const g = G.duel; g.score[win]++; const lose = 1 - win; paused = true; if (g.score[win] >= 5) return endDuel(win); g.loser = lose;
  if (!G.two && lose === 1) { const id = w.offers(w.players[1], 1, true)[0]; if (id) { g.mods[1][id] = (g.mods[1][id] || 0) + 1; toast('Bot takes ' + MODS[id].name); } round(); return; }
  const of = w.offers(w.players[lose], 3, true), sc = p => `${g.score[p]} – ${g.score[1 - p]}`;
  if (!G.two) show(`<div class="in"><div class="big">${sc(0)}</div><p>You lost the round, so you pick an upgrade.</p><div class="cards">${of.map(k => card(0, k)).join('')}</div></div>`, 'veil');
  else show([1, 0].map(p => half(p, p === lose ? `<h3>${sc(p)}. Pick an upgrade</h3>${of.map(k => card(p, k)).join('')}` : `<div class="big">${sc(p)}</div><p>Round to ${pname(p)}. ${pname(lose)} is picking an upgrade.</p>`)).join('')); }
A.mod = v => { const [p, id] = v.split(':'); if (G.mode === 'duel') { G.duel.mods[p][id] = (G.duel.mods[p][id] || 0) + 1; round(); return; } const a = w.players[p]; w.addMod(a, id); G.picks[p] = 1; if (G.two && !(G.picks[0] && G.picks[1])) { ui.querySelector(`[data-p="${p}"]`).innerHTML = `<h3>${MODS[id].name} taken</h3><p>Waiting for ${pname(1 - p)}.</p>`; return; } w.nextWave(); if (!G.two) storeRun(); hide(); paused = false; clearSticks(); };
const clearSticks = () => { for (const c of ctrls) c.move = c.aim = null; };
function storeRun() { const p = w.players[0]; S.run = { wave: w.wave, mods: p.mods, score: w.score, charge: w.charge, time: w.time, hp: p.hp, kills: p.kills, diff: w.diffId, load: G.load, map: G.map }; save(); }
function onClear() { SFX.play('clear'); const W0 = w; setTimeout(() => { if (w !== W0 || G.mode !== 'gauntlet' || w.phase !== 'clear') return; if (w.wave === 10) return endRun(true); offer(); }, 700); }
function offer() { paused = true; G.paused = false; clearSticks(); G.picks = [0, 0]; if (!G.two) { const of = w.offers(w.players[0], 3); show(`<div class="in"><h2>Wave ${w.wave} cleared</h2><p>${w.score.toLocaleString('en-US')} points. Pick an upgrade.</p><div class="cards">${of.map(k => card(0, k)).join('')}</div></div>`, 'veil'); } else show([1, 0].map(p => half(p, `<h3 style="${p ? 'color:#0f827d' : ''}">Wave ${w.wave} cleared</h3>${w.offers(w.players[p], 3).map(k => card(p, k)).join('')}`)).join('')); }
function award(xp) { const a = level().l; S.xp += Math.round(xp); const b = level().l, un = []; for (let l = a + 1; l <= b; l++) if (UNLOCK[l - 2]) un.push(nameOf(UNLOCK[l - 2])); save(); return `<div><span>Experience</span><b>+${Math.round(xp)}</b></div>${b > a ? `<div><span>Level ${b}</span><b>${un.length ? 'Unlocked ' + un.join(', ') : 'Level up'}</b></div>` : ''}`; }
function endRun(won) { if (G.done) return; window.PlayLog?.done({ win: !!won }); G.paused = false; G.done = true; paused = true; clearSticks(); const d = w.diffId, k = w.players.reduce((s, p) => s + p.kills, 0); let xp = '', rec = false;
  if (!G.two) { S.run = null; const b = S.best[d]; rec = !b || w.score > b.score; S.best[d] = { score: Math.max(w.score, b ? b.score : 0), wave: Math.max(w.wave, b ? b.wave : 0), won: (b && b.won) || won }; xp = award(k * 7 + (won ? w.wave : w.wave - 1) * 45 + (won ? 400 : 0) * ({ recruit: 1, veteran: 1.5, zero: 3 })[d]); }
  SFX.play(won ? 'win' : 'lose'); show(`<div class="in"><div class="big" style="color:${won ? 'var(--blue)' : 'var(--red)'}">${won ? 'Gauntlet cleared' : 'Down on wave ' + w.wave}</div><div class="tbl"><div><span>Score${rec ? ', new best' : ''}</span><b>${w.score.toLocaleString('en-US')}</b></div><div><span>Kills</span><b>${k}</b></div><div><span>Fighting time</span><b>${Math.floor(w.time / 60)}:${String(Math.floor(w.time % 60)).padStart(2, '0')}</b></div>${xp}</div>${won ? btn('over', '<b>Overtime</b><span>Keep this build and go on</span>', { c: 'go b', g: 1 }) : ''}${btn('again', '<b>Again</b>', { c: 'go', g: 1 })}${btn('home', 'Menu', { back: 1 })}</div>`, 'veil'); }
A.over = () => { G.done = false; offer(); }; A.again = () => { if (G.mode === 'duel') startDuel(G.two, G.duel.diff); else if (G.mode === 'ladder') { G.next = 'ladder'; A.start(w.diffId); } else if (G.two) startCoop(); else startGauntlet(w.diffId); };
function endLadder() { if (G.done) return; window.PlayLog?.done({ win: w.winner === w.players[0] }); G.paused = false; G.done = true; paused = true; clearSticks(); const p = w.players[0], won = w.winner === p, d = w.diffId, s = Math.round(w.time); if (won && (!S.ladder[d] || s < S.ladder[d])) S.ladder[d] = s; const xp = award(p.kills * 14 + p.rung * 15 + (won ? 350 : 0)); SFX.play(won ? 'win' : 'lose');
  show(`<div class="in"><div class="big" style="color:${won ? 'var(--blue)' : 'var(--red)'}">${won ? 'You win' : w.winner.name + ' wins'}</div><div class="tbl">${w.agents.slice().sort((a, b) => (b === w.winner) - (a === w.winner) || b.rung - a.rung || b.kills - a.kills).map(a => `<div><span>${a === p ? '<b>You</b>' : a.name}</span><b>${WEAPONS[LADDER[a.rung]].name}, ${a.kills} kills</b></div>`).join('')}<div><span>Time</span><b>${s} s</b></div>${xp}</div>${btn('again', '<b>Again</b>', { c: 'go', g: 1 })}${btn('home', 'Menu', { back: 1 })}</div>`, 'veil'); }
function endDuel(win) { const g = G.duel; clearSticks(); window.PlayLog?.done(G.two ? { who: win + 1 } : { win: win === 0 }); if (!G.two) { if (win === 0) S.wins[g.diff] = (S.wins[g.diff] || 0) + 1; const xp = award(win === 0 ? 420 : 150 + g.score[0] * 30); SFX.play(win ? 'lose' : 'win'); show(`<div class="in"><div class="big" style="color:${win ? 'var(--red)' : 'var(--blue)'}">${win ? 'Bot wins' : 'You win'}</div><h2>${g.score[0]} – ${g.score[1]}</h2><div class="tbl">${xp}</div>${btn('again', '<b>Rematch</b>', { c: 'go', g: 1 })}${btn('home', 'Menu', { back: 1 })}</div>`, 'veil'); return; }
  SFX.play('win'); show([1, 0].map(p => half(p, `<div class="big">${p === win ? 'You win' : 'You lose'}</div><h3>${g.score[p]} – ${g.score[1 - p]}</h3>${btn('again', '<b>Rematch</b>', { c: 'go ' + (p ? 'r' : 'b'), g: 1 })}<div class="row">${btn('versus', 'Change guns', { v: 'duel', g: 1 })}${btn('home', 'Menu', { back: 1, g: 1 })}</div>`)).join('')); }
function pause() { if (paused || G.mode === 'menu') return; paused = true; G.paused = true; clearSticks(); A.pauseBack(); }
A.pauseBack = () => show(`<div class="in"><h2>Paused</h2>${btn('res', '<b>Resume</b>', { c: 'go b', back: 1 })}<div class="row">${btn('sett', 'Settings')}${btn('quit', 'Quit to menu')}</div>${G.mode === 'gauntlet' && !G.two ? `<p class="mute">Your run is saved after each wave.</p>` : ''}</div>`, 'veil');
A.quit = () => { G.paused = false; A.home(); };
function resume() { if (!G.paused) return; hide(); G.paused = false; paused = false; clearSticks(); last = performance.now(); } A.res = resume;
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); pause(); SFX.pause(); } else SFX.start(); }); addEventListener('pagehide', save);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 60); layout(); }); document.addEventListener('touchend', () => SFX.start(), { passive: true });

SFX.set(S.set.sound, S.set.music); startDemo(); A.home(); requestAnimationFrame(frame);
window.__az = { get w() { return w; }, get G() { return G; }, get ctrls() { return ctrls; }, S, A, tick, layout, get view() { return view; }, get paused() { return paused; } };
})();
