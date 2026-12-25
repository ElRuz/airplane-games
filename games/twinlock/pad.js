// PS5 controller. The choice ring moves over buttons and over parts of the 3D lock alike. Touch keeps working at any time.
(function () {
  'use strict';
  const TL = window.TL, S = TL.Stage, G = TL.debug, $ = (q) => document.querySelector(q);
  const ring = document.createElement('div'), bar = document.createElement('div'); ring.id = 'ring'; bar.id = 'padbar'; document.body.append(ring, bar);
  let idx = -1, on = false, was = [], cur = null, held = 0, dirWas = '', dev0 = null, off = new Map();
  const T = window.THREE, box = new T.Box3(), v = new T.Vector3(), w = new T.Vector3();
  const veil = () => $('.veil'), play3d = () => G.view === 'play' && G.tab === 'lock' && !veil() && G.dev;
  function parts() { // 3D parts as points on the screen
    const d = play3d(); if (!d || d.pad || !(d.hits || []).length) return []; if (d !== dev0) { dev0 = d; off = new Map(); d.hits.forEach((o) => { o.updateWorldMatrix(true, true); box.makeEmpty(); o.traverse((c) => { if (c.isMesh) box.expandByObject(c); }); box.getCenter(v); o.getWorldPosition(w); off.set(o, v.clone().sub(w)); }); }
    const probe = { getWorldPosition: (q) => q }; return d.hits.filter((o) => o.visible).map((o) => { const f = off.get(o) || w.set(0, 0, 0); probe.getWorldPosition = (q) => { o.getWorldPosition(q); return q.add(f); }; const [x, y] = S.project(probe); return { key: '3d' + o.userData.id, x, y, w: 58, h: 58, go: () => G.dev.tap(o.userData.id, o) }; });
  }
  function buttons() { const root = veil() || $('#ui'); return [...root.querySelectorAll('button[data-a]:not(:disabled)')].map((e) => { const r = e.getBoundingClientRect(); return { key: e.dataset.a + ':' + (e.dataset.v || ''), el: e, x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height, go: () => e.click() }; }).filter((q) => q.w); }
  const all = () => (veil() ? buttons() : buttons().concat(parts()));
  const mainBtn = () => { const r = veil() || $('#ui'); return [...r.querySelectorAll('.go:not(:disabled):not(.danger)')].sort((a, b) => a.classList.contains('alt') - b.classList.contains('alt'))[0]; };
  function focus() { const l = all(); let f = cur && l.find((q) => q.key === cur); if (!f) { const m = mainBtn(); f = (m && l.find((q) => q.el === m)) || l.find((q) => q.key.startsWith('3d')) || l[0]; } cur = f ? f.key : null; return f; }
  function move(d) { const f = focus(); if (!f) return; const p = play3d(); if (p && p.pad) return p.pad.dir(d); const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[d]; let best = null, bs = 1e9;
    all().forEach((q) => { if (q.key === f.key) return; const ax = Math.max(0, Math.abs(q.x - f.x) - (dy ? (q.w + f.w) / 2 - 8 : 0)), ay = Math.max(0, Math.abs(q.y - f.y) - (dx ? (q.h + f.h) / 2 - 8 : 0)), a = (q.x - f.x) * dx + (q.y - f.y) * dy; if (a < 6) return; const c = a + (dx ? ay : ax) * 2.6 + (dx ? Math.abs(q.y - f.y) : Math.abs(q.x - f.x)) * .15; if (c < bs) { bs = c; best = q; } });
    if (best) { cur = best.key; if (best.el) best.el.scrollIntoView({ block: 'nearest' }); } }
  const click = (q) => { const e = [...(veil() || $('#ui')).querySelectorAll(q)].find((b) => !b.disabled); if (e) e.click(); return !!e; };
  function near(sel, k) { const l = [...document.querySelectorAll(sel)].filter((b) => !b.disabled), i = l.findIndex((b) => b.classList.contains('sel')); if (l.length > 1) l[(i + k + l.length) % l.length].click(); }
  function press(b) {
    const p = play3d();
    if (b === 0) { if (p && p.pad) return p.pad.a(); const f = focus(); if (f) f.go(); }
    if (b === 1) { if (veil()) G.act.close(); else if (!click('[data-a=back]') && !(G.view === 'title' && click('[data-a=home]')) && G.view === 'play') { if (!click('.bk') && G.tab !== 'lock') click('.tabs [data-v=lock]'); } }
    if (b === 2) { if (G.view === 'play' && !veil()) G.act.help(); else if (veil()) G.act.close(); }
    if (b === 3) { const m = mainBtn(); if (m) m.click(); }
    if (b === 4 || b === 5) { if (!veil()) near('.tabs button', b === 4 ? -1 : 1); }
    if (b === 6 || b === 7) { const k = b === 6 ? -1 : 1; if (!veil() && G.view === 'play') { if (G.tab === 'scroll') near('.parch .chips button', k); else if (G.ch.t === 'relic' && G.tab === 'lock') { const m = G.run.sides[G.run.role].done, n = m.length; let i = G.mod < 0 ? (k > 0 ? -1 : 0) : G.mod; for (let q = 0; q < n; q++) { i = (i + k + n) % n; if (!m[i]) { G.act.mod(i); break; } } } } }
    if (b === 8) { if (G.view === 'play') { if (veil()) G.act.close(); else G.act.pad(); } else if (G.view === 'title') G.act.settings(); }
    if (b === 9) { if (G.view === 'play') { if (veil()) G.act.close(); else G.act.menu(); } else if (G.view === 'title') G.act.settings(); }
    if (b === 10 || b === 11) S.home();
  }
  const show = (v) => { if (on === v) return; on = v; ring.style.display = bar.style.display = v ? 'block' : 'none'; };
  addEventListener('pointerdown', (e) => { if (e.isTrusted) show(false); }, true);
  addEventListener('gamepaddisconnected', (e) => { if (e.gamepad.index !== idx) return; idx = -1; was = []; const lost = on; show(false); if (lost && G.view === 'play' && !veil()) G.act.menu(); });
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(50, now - last); last = now; const pads = navigator.getGamepads ? navigator.getGamepads() : []; let g = idx >= 0 ? pads[idx] : null;
    if (!g) for (const q of pads) if (q && q.connected && q.buttons.some((b) => b.pressed)) { g = q; idx = q.index; was = q.buttons.map((b) => b.pressed); show(true); focus(); }
    if (!g || document.hidden) return;
    const dz = (x) => (Math.abs(x) < .2 ? 0 : x), ax = g.axes.map(dz), bt = g.buttons.map((b) => b.pressed || b.value > .5), dn = (i) => bt[i] && !was[i];
    if (bt.some((b, i) => dn(i)) || ax.some((x) => Math.abs(x) > .4)) show(true); if (!on) { was = bt; return; }
    const dir = bt[12] ? 'up' : bt[13] ? 'down' : bt[14] ? 'left' : bt[15] ? 'right' : Math.max(Math.abs(ax[0]), Math.abs(ax[1])) > .55 ? (Math.abs(ax[0]) > Math.abs(ax[1]) ? (ax[0] < 0 ? 'left' : 'right') : ax[1] < 0 ? 'up' : 'down') : '';
    if (dir && dir !== dirWas) { move(dir); held = -420; } else if (dir && (held += dt) > 0) { move(dir); held = -150; } dirWas = dir;
    for (let i = 0; i < 12; i++) if (dn(i)) { was = bt; press(i); }
    was = bt;
    if (ax[2] || ax[3]) { const sc = veil() ? $('.card') : $('.scroll') || (G.view === 'play' ? null : $('.panel')); if (sc) sc.scrollTop += ax[3] * dt * .9; else { const o = S.orbit; o.yaw += ax[2] * dt * .0028; o.pitch = Math.max(o.pmin, Math.min(o.pmax, o.pitch + ax[3] * dt * .0016)); } }
    const p = play3d(), f = p && p.pad ? null : focus(); ring.style.display = f ? 'block' : 'none'; if (f) { const q = 5; ring.style.left = f.x - f.w / 2 - q + 'px'; ring.style.top = f.y - f.h / 2 - q + 'px'; ring.style.width = f.w + 2 * q + 'px'; ring.style.height = f.h + 2 * q + 'px'; ring.style.borderRadius = f.key.startsWith('3d') ? '50%' : '14px'; }
    const now2 = $('.now'); bar.style.display = now2 && !veil() ? 'block' : 'none'; if (now2) { bar.style.top = now2.getBoundingClientRect().bottom + 6 + 'px'; const L = TL.L, m = p && p.pad ? L('✚ sail  ✕ stop', '✚ плыть  ✕ стоп') : L('✕ tap  △ main', '✕ нажать  △ главная'); bar.textContent = m + L('  ○ back  □ help  L1 R1 tabs', '  ○ назад  □ помощь  L1 R1 вкладки'); }
  }
  requestAnimationFrame(frame);
})();
