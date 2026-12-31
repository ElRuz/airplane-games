/* All pictures are drawn in code. */
(function () {
  'use strict';
  const INK = '#1a2148', TAU = Math.PI * 2, { RUNES, resample } = Runes, { SPELLS } = Engine;
  // dense outline of each rune, smoothed where it should be curvy
  const PATHS = {};
  for (const id in RUNES) {
    let p = RUNES[id].art;
    if (id === 'mirror' || id === 'pilfer' || id === 'serpent') { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let j = 0; j < 8; j++) { const t = j / 8, f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); o.push([f(0), f(1)]); } } o.push(p[p.length - 1]); p = o; }
    PATHS[id] = { sharp: p, dots: resample(p, 90) };
  }
  function glyph(c, id, x, y, s, color, lw, part = 1) {
    const g = PATHS[id], p = part >= 1 ? g.sharp : g.dots.slice(0, Math.max(2, Math.ceil(part * 90)));
    c.beginPath(); p.forEach((q, i) => { const X = x + (q[0] / 100 - 0.5) * s, Y = y + (q[1] / 100 - 0.5) * s; i ? c.lineTo(X, Y) : c.moveTo(X, Y); });
    if (part >= 1 && RUNES[id].closed) c.closePath();
    c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = color; c.stroke();
    return p[p.length - 1];
  }
  const LOOKS = {
    p1:     { robe: '#ff6b5e', hat: '#d8433b', trim: '#ffd23f', skin: '#f3c39b', hair: '#5b3421', style: 'tuft' },
    p2:     { robe: '#19b5a5', hat: '#0d8a80', trim: '#fff3b0', skin: '#e8b088', hair: '#2b1c18', style: 'long' },
    pip:    { robe: '#9ad14b', hat: '#6fa82c', trim: '#fff', skin: '#fbd5b5', hair: '#e8862e', style: 'tuft', hatType: 'floppy', big: true },
    bram:   { robe: '#a8713f', hat: '#6d4a2a', trim: '#9ad14b', skin: '#8d5a3a', hair: '#2f1f16', style: 'beard', hatType: 'leaf' },
    nessa:  { robe: '#bfeaff', hat: '#5fb9e6', trim: '#fff', skin: '#f7dcd0', hair: '#eaf6ff', style: 'long', hatType: 'hood' },
    zuzu:   { robe: '#ffd23f', hat: '#2b3a67', trim: '#ff6b35', skin: '#a56a43', hair: '#ff6b35', style: 'spike', hatType: 'none' },
    mirrin: { robe: '#f59ac9', hat: '#c2487f', trim: '#e9f7ff', skin: '#f3c9a5', hair: '#8f8fa8', style: 'bun', glasses: true },
    moss:   { robe: '#4d8b57', hat: '#2f5d3c', trim: '#c8e6a0', skin: '#e2b48c', hair: '#dfe8d0', style: 'bigbeard', hatType: 'floppy' },
    quill:  { robe: '#2f3e63', hat: '#1e2946', trim: '#fff', skin: '#f0c7a0', hair: '#10182e', style: 'tuft', hatType: 'feather' },
    comet:  { robe: '#ff8c42', hat: '#c9402f', trim: '#fff3b0', skin: '#7a4b30', hair: '#201511', style: 'beard', hatType: 'star' },
    vesper: { robe: '#56407c', hat: '#392a57', trim: '#6ff0d2', skin: '#d9d2ea', hair: '#efeaff', style: 'long', hatType: 'hood', eyes: '#1ca58c' },
    orrery: { robe: '#22366f', hat: '#16244f', trim: '#ffd23f', skin: '#c98f63', hair: '#ffffff', style: 'bigbeard', hatType: 'star', orbit: true },
    dummy:  { dummy: true }
  };
  function shape(c, fill, f, lw = 4) { c.beginPath(); f(); c.fillStyle = fill; c.fill(); if (lw >= 4) { c.save(); c.clip(); for (const [x, y, q] of [[-4.5, -5.5, 'rgba(18,20,84,.2)'], [3.2, 3.6, 'rgba(255,255,255,.3)']]) { c.save(); c.translate(x, y); c.beginPath(); c.rect(-600, -600, 1200, 1200); f(); c.fillStyle = q; c.fill('evenodd'); c.restore(); } c.restore(); c.beginPath(); f(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round'; c.stroke(); } }
  const oval = (c, x, y, rx, ry = rx, a = 0) => c.ellipse(x, y, rx, ry, a, 0, TAU);

  /* origin at the feet, about 120 tall, faces right */
  function wizard(c, k, pose) {
    const L = LOOKS[k], t = pose.t, cast = pose.cast || 0, hit = pose.hit || 0, ko = pose.ko || 0;
    c.save();
    c.fillStyle = 'rgba(20,35,70,.22)'; c.beginPath(); oval(c, 0, 2, 38 * (1 - ko * 0.3), 8); c.fill();
    c.translate(hit ? Math.sin(t * 60) * hit * 6 - hit * 8 : 0, -5 - Math.sin(t * 2.4) * 3 * (1 - ko));
    if (ko) { c.translate(-18 * ko, -8 * ko); c.rotate(-1.35 * ko); }
    c.scale(1 + hit * 0.08, 1 - hit * 0.1);
    if (L.dummy) {
      shape(c, '#b98a55', () => c.roundRect(-5, -60, 10, 60, 4)); shape(c, '#e9c46a', () => c.roundRect(-24, -82, 48, 46, 14)); shape(c, '#e9c46a', () => oval(c, 0, -98, 20));
      c.lineWidth = 4; c.strokeStyle = INK; c.beginPath(); for (const x of [-8, 8]) { c.moveTo(x - 4, -104); c.lineTo(x + 4, -96); c.moveTo(x + 4, -104); c.lineTo(x - 4, -96); } c.stroke();
      shape(c, '#ff6b5e', () => oval(c, 0, -58, 12), 3); shape(c, '#fff', () => oval(c, 0, -58, 5), 0); c.restore(); return;
    }
    const lean = cast * 0.16; c.rotate(lean);
    if (L.style === 'long') shape(c, L.hair, () => { c.moveTo(-26, -84); c.quadraticCurveTo(-42, -45, -30, -22); c.lineTo(4, -22); c.lineTo(20, -84); });
    // robe
    shape(c, L.robe, () => { c.moveTo(-14, -62); c.quadraticCurveTo(-24, -30, -36, 0); c.quadraticCurveTo(0, 9, 36, 0); c.quadraticCurveTo(24, -30, 14, -62); c.closePath(); });
    c.save(); c.beginPath(); c.moveTo(-14, -62); c.quadraticCurveTo(-24, -30, -36, 0); c.quadraticCurveTo(0, 9, 36, 0); c.quadraticCurveTo(24, -30, 14, -62); c.clip();
    c.fillStyle = 'rgba(29,42,77,.16)'; c.beginPath(); c.moveTo(-40, 5); c.lineTo(-10, 5); c.quadraticCurveTo(-8, -30, -8, -64); c.lineTo(-40, -64); c.fill();
    c.strokeStyle = L.trim; c.lineWidth = 6; c.beginPath(); c.moveTo(-40, -5); c.quadraticCurveTo(0, 5, 40, -5); c.stroke(); c.restore();
    // back arm
    shape(c, L.robe, () => { c.moveTo(-14, -54); c.quadraticCurveTo(-34, -46, -32, -28); c.lineTo(-20, -28); c.quadraticCurveTo(-20, -38, -10, -42); c.closePath(); });
    // head
    const hy = L.big ? -82 : -80;
    shape(c, L.skin, () => oval(c, 2, hy, 24, 22));
    c.fillStyle = 'rgba(255,90,90,.35)'; c.beginPath(); oval(c, -6, hy + 8, 5, 3.4); oval(c, 19, hy + 8, 4, 3.4); c.fill();
    // eyes and mouth
    c.fillStyle = L.eyes || INK; c.strokeStyle = INK; c.lineWidth = 3;
    const blink = Math.sin(t * 0.9 + k.length) > 0.985;
    if (ko) { c.beginPath(); for (const x of [2, 16]) { c.moveTo(x - 4, hy - 4); c.lineTo(x + 4, hy + 4); c.moveTo(x + 4, hy - 4); c.lineTo(x - 4, hy + 4); } c.stroke(); }
    else if (hit > 0.2 || blink) { c.beginPath(); for (const x of [2, 16]) { c.moveTo(x - 4, hy); c.lineTo(x + 4, hy); } c.stroke(); }
    else for (const x of [2, 16]) { c.fillStyle = L.eyes || INK; c.beginPath(); oval(c, x, hy - 1, 3.6, 5); c.fill(); c.fillStyle = '#fff'; c.beginPath(); oval(c, x + 1.2, hy - 3, 1.4); c.fill(); }
    c.beginPath(); if (cast > 0.2 || ko) { c.fillStyle = '#7a2436'; oval(c, 10, hy + 11, 4, 5); c.fill(); } else { c.moveTo(5, hy + 10); c.quadraticCurveTo(10, hy + 14, 15, hy + 9); c.stroke(); }
    if (L.glasses) { c.lineWidth = 2.6; c.beginPath(); oval(c, 2, hy, 7.5); c.moveTo(24, hy); oval(c, 17, hy, 7.5); c.stroke(); }
    // hair
    if (L.style === 'beard') shape(c, L.hair, () => { c.moveTo(-20, hy + 6); c.quadraticCurveTo(-12, hy + 34, 6, hy + 34); c.quadraticCurveTo(24, hy + 30, 25, hy + 6); c.quadraticCurveTo(14, hy + 18, 10, hy + 7); c.quadraticCurveTo(-2, hy + 18, -20, hy + 6); });
    if (L.style === 'bigbeard') shape(c, L.hair, () => { c.moveTo(-22, hy + 2); c.quadraticCurveTo(-26, hy + 40, 6, hy + 62); c.quadraticCurveTo(34, hy + 38, 26, hy + 2); c.quadraticCurveTo(18, hy + 14, 10, hy + 6); c.quadraticCurveTo(-4, hy + 16, -22, hy + 2); });
    if (L.style === 'bun') { shape(c, L.hair, () => oval(c, -20, hy - 14, 13)); shape(c, L.hair, () => { c.moveTo(-23, hy + 4); c.quadraticCurveTo(-26, hy - 24, 2, hy - 24); c.quadraticCurveTo(26, hy - 22, 26, hy - 6); c.quadraticCurveTo(4, hy - 8, -12, hy - 8); c.closePath(); }); }
    if (L.style === 'tuft' || L.style === 'long') shape(c, L.hair, () => { c.moveTo(-23, hy + 6); c.quadraticCurveTo(-28, hy - 22, 0, hy - 23); c.quadraticCurveTo(27, hy - 22, 26, hy - 5); c.lineTo(16, hy - 12); c.lineTo(8, hy - 6); c.lineTo(-2, hy - 12); c.lineTo(-13, hy - 6); c.closePath(); });
    if (L.style === 'spike') shape(c, L.hair, () => { c.moveTo(-24, hy + 2); [[-38, -20], [-20, -18], [-24, -44], [-6, -26], [4, -50], [12, -26], [32, -38], [24, -14], [28, -4]].forEach(q => c.lineTo(q[0], hy + q[1])); c.quadraticCurveTo(4, hy - 14, -24, hy + 2); });
    // hats
    const b = hy - 17, sway = Math.sin(t * 2.4 - 0.6) * 4 - cast * 8;
    if (L.hatType === 'hood') shape(c, L.hat, () => { c.moveTo(-26, hy + 20); c.quadraticCurveTo(-40, hy - 34, 2 + sway, hy - 46); c.quadraticCurveTo(34, hy - 32, 29, hy - 2); c.quadraticCurveTo(22, hy - 21, 2, hy - 20); c.quadraticCurveTo(-20, hy - 16, -17, hy + 20); c.closePath(); });
    else if (L.hatType !== 'none') {
      const tip = L.hatType === 'floppy' ? [-34 + sway, b - 34] : [-10 + sway, b - 58];
      shape(c, L.hat, () => { c.moveTo(-22, b); c.quadraticCurveTo(-14, b - 34, tip[0], tip[1]); c.quadraticCurveTo(16, b - 40, 26, b); c.closePath(); });
      shape(c, L.trim, () => { c.moveTo(-22, b); c.quadraticCurveTo(2, b + 7, 26, b); c.lineTo(23, b - 11); c.quadraticCurveTo(2, b - 4, -19, b - 11); c.closePath(); }, 3);
      shape(c, L.hat, () => { oval(c, 2, b + 2, 38, 8, 0.04); }); 
      if (L.hatType === 'star' || k === 'p1' || k === 'p2') { shape(c, '#ffd23f', () => starPath(c, tip[0], tip[1], 9, t), 3); }
      if (L.hatType === 'feather') shape(c, '#fff', () => { c.moveTo(-18, b - 2); c.quadraticCurveTo(-54, b - 18, -56, b - 52); c.quadraticCurveTo(-26, b - 40, -14, b - 8); c.closePath(); }, 3);
      if (L.hatType === 'leaf') for (const [x, y, a] of [[-24, b - 2, -2.4], [-10, b - 8, -1.8], [24, b - 2, -0.6]]) shape(c, '#9ad14b', () => oval(c, x, y, 11, 5, a), 3);
    }
    // wand arm
    const ax = 14 + cast * 16, ay = -46 - cast * 14, a = -0.75 + cast * 0.7 + Math.sin(t * 2.4) * 0.06;
    shape(c, L.robe, () => { c.moveTo(6, -56); c.quadraticCurveTo(ax + 4, ay - 14, ax + 16, ay - 2); c.lineTo(ax + 8, ay + 11); c.quadraticCurveTo(14, -36, 4, -40); c.closePath(); });
    c.save(); c.translate(ax + 13, ay + 3); c.rotate(a); c.strokeStyle = INK; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(28, 0); c.stroke(); c.strokeStyle = '#f2d8a7'; c.lineWidth = 3.4; c.stroke(); if (L.gem) shape(c, L.gem, () => oval(c, 30, 0, 6), 3);
    if (pose.glow) { c.fillStyle = pose.glow; c.globalAlpha = 0.35; c.beginPath(); oval(c, 30, 0, 13 + Math.sin(t * 20) * 2); c.fill(); c.globalAlpha = 1; c.beginPath(); oval(c, 30, 0, 6); c.fill(); }
    c.restore(); shape(c, L.skin, () => oval(c, ax + 13, ay + 3, 6), 3);
    if (L.orbit && !ko) for (let i = 0; i < 3; i++) { const o = t * 1.3 + i * TAU / 3; shape(c, ['#ff6b5e', '#7fd8f0', '#ffd23f'][i], () => oval(c, Math.cos(o) * 56, -70 + Math.sin(o) * 16, 6), 3); }
    c.restore();
  }
  function starPath(c, x, y, r, a = 0) { for (let i = 0; i < 10; i++) { const q = a + i * Math.PI / 5 - Math.PI / 2, R = i % 2 ? r * 0.48 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * R, y + Math.sin(q) * R); } c.closePath(); }

  function shot(c, id, x, y, ang, t, dmg) {
    c.save(); c.translate(x, y); const s = Math.min(1.35, 0.75 + dmg / (SPELLS[id].dmg || 1) * 0.3);
    if (id === 'ember') { c.rotate(ang); c.scale(s, s); shape(c, '#ff6b35', () => { c.moveTo(18, 0); c.quadraticCurveTo(12, -17, -6, -13); c.quadraticCurveTo(-20, -14 + Math.sin(t * 30) * 4, -36, -3); c.quadraticCurveTo(-22, 2, -30, 10 + Math.cos(t * 26) * 3); c.quadraticCurveTo(8, 20, 18, 0); }); shape(c, '#ffd23f', () => oval(c, 3, 0, 9, 8), 0); }
    else if (id === 'frost') { c.rotate(t * 3); c.scale(s, s); for (let i = 0; i < 3; i++) { c.rotate(TAU / 6); shape(c, '#dff7ff', () => { c.moveTo(0, -21); c.lineTo(6, 0); c.lineTo(0, 21); c.lineTo(-6, 0); c.closePath(); }, 3); } shape(c, '#4cc9f0', () => oval(c, 0, 0, 7), 3); }
    else if (id === 'boulder') { c.rotate(t * 2.2); c.scale(s, s); shape(c, '#b98256', () => [[-24, -8], [-12, -25], [10, -23], [26, -6], [20, 17], [-2, 26], [-22, 14]].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])) || c.closePath()); shape(c, '#dba877', () => { c.moveTo(-12, -20); c.lineTo(8, -18); c.lineTo(2, -4); c.lineTo(-16, -6); c.closePath(); }, 0); }
    else if (id === 'thunder') { c.rotate(ang); c.scale(s, s); const j = () => (Math.sin(t * 90) * 4); shape(c, '#fff27a', () => { c.moveTo(24, 0); c.lineTo(0, -12 + j()); c.lineTo(2, -3); c.lineTo(-22, -11); c.lineTo(-14, 0); c.lineTo(-42, 2 + j()); c.lineTo(-4, 13); c.lineTo(-3, 4); c.closePath(); }); }
    else if (id === 'spark') { c.scale(s, s); shape(c, '#ffd23f', () => starPath(c, 0, 0, 11, t * 9), 3); }
    else if (id === 'pilfer') { c.scale(Math.cos(ang) < 0 ? -1 : 1, 1); const w = Math.sin(t * 22) * 16; shape(c, '#2f3e63', () => { c.moveTo(-26, 4); c.quadraticCurveTo(-4, -14, 16, -4); c.lineTo(26, 0); c.lineTo(16, 5); c.quadraticCurveTo(0, 14, -26, 4); }); shape(c, '#fff', () => { c.moveTo(-8, 0); c.quadraticCurveTo(-14, -w - 6, -24, -w * 1.5); c.quadraticCurveTo(4, -w - 4, 8, 0); c.closePath(); }, 3); shape(c, '#ffd23f', () => oval(c, 14, -2, 2.6), 0); }
    else if (id === 'star') { c.scale(s, s); for (let i = 4; i >= 0; i--) { const a = t * 4 + i * TAU / 5, r = i ? 22 : 0; shape(c, i ? '#ffd23f' : '#fff3b0', () => starPath(c, Math.cos(a) * r, Math.sin(a) * r, i ? 12 : 22, t * 5), 3); } }
    else if (id === 'serpent') { c.rotate(ang); c.scale(s, s); const y = x => Math.sin(x * 0.16 + t * 16) * 9; for (const [w, col] of [[19, INK], [11, '#7ee081']]) { c.beginPath(); for (let x = -46; x <= 14; x += 4) c[x > -46 ? 'lineTo' : 'moveTo'](x, y(x)); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } shape(c, '#7ee081', () => oval(c, 18, y(16), 13, 10)); shape(c, INK, () => oval(c, 22, y(16) - 3, 2.6), 0); c.lineWidth = 3; c.strokeStyle = '#ff6b5e'; c.beginPath(); c.moveTo(31, y(16)); c.lineTo(40, y(16) + 2); c.stroke(); }
    else if (id === 'tide') { c.rotate(ang); c.scale(s, s); const w = Math.sin(t * 14) * 4; shape(c, '#5aa9ff', () => { c.moveTo(-26, -40 + w); c.quadraticCurveTo(30, -34, 26, 2); c.quadraticCurveTo(28, 34, -26, 40 - w); c.quadraticCurveTo(-4, 0, -26, -40 + w); }); c.lineWidth = 6; c.strokeStyle = '#e9f7ff'; c.beginPath(); c.moveTo(-8, -31); c.quadraticCurveTo(18, -24, 16, 2); c.quadraticCurveTo(17, 24, -8, 31); c.stroke(); }
    else if (id === 'tangle') { c.rotate(t * 5); c.scale(s, s); for (const [w, col] of [[14, INK], [7, '#c79bff']]) { c.beginPath(); for (let a = 0; a < 15; a += 0.4) c[a ? 'lineTo' : 'moveTo'](Math.cos(a) * (3 + a * 1.5), Math.sin(a) * (3 + a * 1.5)); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }
    c.restore();
  }
  function cat(c, t) { // the Familiar, feet at the origin, faces right
    c.save(); c.translate(0, -Math.abs(Math.sin(t * 5)) * 5); const f = '#ffb35c';
    c.lineCap = 'round'; for (const [w, col] of [[13, INK], [6, f]]) { c.beginPath(); c.moveTo(-14, -8); c.quadraticCurveTo(-32, -10, -28, -30 + Math.sin(t * 4) * 5); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
    shape(c, f, () => oval(c, -2, -10, 17, 12)); shape(c, f, () => { c.moveTo(-6, -24); c.lineTo(-5, -45); c.lineTo(6, -37); c.lineTo(16, -37); c.lineTo(26, -45); c.lineTo(27, -24); c.quadraticCurveTo(10, -8, -6, -24); });
    c.fillStyle = INK; c.beginPath(); oval(c, 5, -27, 2.6, 3.6); oval(c, 17, -27, 2.6, 3.6); c.fill(); shape(c, '#ff6b5e', () => oval(c, 11, -21, 2.4, 1.8), 0); c.restore();
  }
  function vines(c, r, t) { c.lineCap = 'round'; for (const [w, col] of [[11, INK], [5.5, '#c79bff']]) for (let k = -1; k <= 1; k++) { c.beginPath(); c.ellipse(0, k * r * 0.42, r * (0.62 - Math.abs(k) * 0.1), r * 0.17, 0.16 * (k || 1) + Math.sin(t * 9 + k) * 0.05, 0, TAU); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }

  /* bosses: origin at the feet, face right like the wizards */
  function boss(c, k, pose) {
    const t = pose.t, cast = pose.cast || 0, hit = pose.hit || 0, ko = pose.ko || 0, mad = pose.mad;
    c.save(); c.fillStyle = 'rgba(20,35,70,.25)'; c.beginPath(); oval(c, 0, 2, 54, 10); c.fill();
    c.translate(hit ? Math.sin(t * 60) * hit * 6 : 0, 0); if (ko) { c.translate(0, ko * 14); c.rotate(-0.5 * ko); c.globalAlpha = 1 - ko * 0.35; } c.scale(1 + hit * 0.05, 1 - hit * 0.06);
    const eye = (x, y, q, col = '#ffd23f') => { if (ko) { c.lineWidth = 4; c.strokeStyle = INK; c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x + 6, y + 6); c.moveTo(x + 6, y - 6); c.lineTo(x - 6, y + 6); c.stroke(); return; } shape(c, mad ? '#ff6b5e' : col, () => oval(c, x, y, q, q * 1.1), 3); shape(c, INK, () => oval(c, x + q * 0.3, y, q * 0.4, q * 0.55), 0); if (mad) { c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.moveTo(x - q - 3, y - q - 5); c.lineTo(x + q, y - q + 2); c.stroke(); } };
    if (k === 'golem') {
      const b = Math.sin(t * 1.8) * 2, st = pose.cracked ? '#b9d9e6' : '#a08e7c', dk = pose.cracked ? '#8fb9cc' : '#7d6d5e', rock = (x, y, w, h, col, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); shape(c, col, () => { c.moveTo(-w * 0.5, -h * 0.2); c.lineTo(-w * 0.28, -h * 0.5); c.lineTo(w * 0.3, -h * 0.46); c.lineTo(w * 0.5, -h * 0.05); c.lineTo(w * 0.36, h * 0.46); c.lineTo(-w * 0.34, h * 0.5); c.closePath(); }); c.restore(); };
      rock(-22, -12, 34, 28, dk); rock(22, -12, 34, 28, dk); rock(-50, -46 + b, 34, 54, dk, 0.2); rock(0, -56 + b, 88, 74, st); rock(52 + cast * 10, -54 + b - cast * 26, 34, 54, dk, -0.25 - cast * 0.9); rock(6, -104 + b, 58, 42, st);
      shape(c, '#7cc06b', () => { c.moveTo(-24, -118 + b); c.quadraticCurveTo(4, -140 + b, 32, -116 + b); c.quadraticCurveTo(20, -112 + b, 12, -118 + b); c.quadraticCurveTo(0, -108 + b, -8, -117 + b); c.closePath(); }); eye(2, -102 + b, 7); eye(24, -102 + b, 7);
      if (pose.cracked) { c.lineWidth = 5; c.strokeStyle = '#4cc9f0'; c.beginPath(); c.moveTo(-26, -78); c.lineTo(-8, -62); c.lineTo(-16, -44); c.lineTo(4, -26); c.moveTo(-8, -62); c.lineTo(18, -54); c.lineTo(28, -70); c.stroke(); }
    } else if (k === 'kraken') {
      for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.5, w = Math.sin(t * 2.4 + i * 1.3), up = i === 5 ? cast * 46 : 0; for (const [lw, col] of [[21, INK], [13, i % 2 ? '#7a4fb0' : '#8f62c9']]) { c.beginPath(); c.moveTo(a * 26, -34); c.quadraticCurveTo(a * 66, -10 + w * 4 - up, a * 58 + w * 8, -38 - Math.abs(a) * 26 - up); c.lineWidth = lw; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); } }
      const p = 1 + Math.sin(t * 2.2) * 0.03; shape(c, mad ? '#b04a8f' : '#8f62c9', () => { c.moveTo(-42, -40); c.bezierCurveTo(-64 * p, -140, 64 * p, -140, 44, -40); c.quadraticCurveTo(0, -20, -42, -40); });
      c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); oval(c, -20, -92, 10, 17, 0.4); c.fill(); for (const [x, y, q] of [[-32, -62, 5], [-24, -50, 4], [36, -92, 4]]) shape(c, '#6a3f9c', () => oval(c, x, y, q), 0);
      eye(4, -66, 12, '#fff'); eye(34, -66, 11, '#fff'); shape(c, INK, () => oval(c, 20, -44, 6 + cast * 5, 3 + cast * 6), 0); shape(c, '#e8d9b0', () => c.roundRect(-34, -124, 46, 9, 2), 3); shape(c, '#b5533c', () => c.roundRect(-28, -134, 38, 10, 2), 3);
    } else {
      const f = Math.sin(t * (pose.fly ? 11 : 3)) * (pose.fly ? 30 : 7); if (pose.fly) c.translate(0, Math.sin(t * 3) * 6);
      const wing = (s, col) => shape(c, col, () => { c.moveTo(-8, -72); c.quadraticCurveTo(-44, -140 - f * s, -92, -112 - f * s); c.quadraticCurveTo(-74, -92 - f * s * 0.6, -78, -74 - f * s * 0.4); c.quadraticCurveTo(-56, -78, -50, -58); c.quadraticCurveTo(-32, -66, -8, -52); c.closePath(); });
      c.save(); c.translate(26, -4); c.scale(0.8, 0.95); wing(1, '#2b2d63'); c.restore();
      for (const [lw, col] of [[25, INK], [16, '#3b3f8a']]) { c.beginPath(); c.moveTo(-16, -34); c.quadraticCurveTo(-64, 2, -78, -34 + Math.sin(t * 2) * 6); c.lineWidth = lw; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); }
      shape(c, '#3b3f8a', () => c.roundRect(-26, -22, 18, 24, 7)); shape(c, '#3b3f8a', () => c.roundRect(12, -22, 18, 24, 7)); shape(c, '#474ca3', () => oval(c, 2, -46, 38, 34)); shape(c, '#f2d58a', () => oval(c, 14, -40, 20, 25), 0);
      for (const [lw, col] of [[33, INK], [24, '#474ca3']]) { c.beginPath(); c.moveTo(18, -66); c.quadraticCurveTo(20, -90, 32, -100); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); }
      const j = cast * 9; shape(c, '#474ca3', () => { c.moveTo(16, -118); c.quadraticCurveTo(36, -134, 54, -118); c.lineTo(86, -108); c.quadraticCurveTo(90, -96, 74, -95); c.lineTo(30, -90); c.quadraticCurveTo(12, -98, 16, -118); }); if (j > 1) shape(c, '#ff6b35', () => { c.moveTo(48, -92); c.lineTo(80, -92); c.lineTo(66, -92 + j * 1.6); c.closePath(); });
      for (const x of [18, 32]) shape(c, '#f2d58a', () => { c.moveTo(x, -120); c.quadraticCurveTo(x - 14, -138, x - 24, -140); c.quadraticCurveTo(x - 14, -124, x - 6, -112); c.closePath(); }, 3); eye(46, -112, 6.5);
      wing(1, '#5a5fc0'); shape(c, '#fff3b0', () => { c.arc(0, -48, 11, 0.6, 5.2); c.quadraticCurveTo(2, -46, 9, -42); }, 3);
    }
    c.restore();
  }
  /* gear pictures, 66 by 66 */
  function item(c, id) {
    const I = Progress.ITEMS[id], tone = Progress.TIERCOL[I.tier]; c.fillStyle = tone; c.fillRect(0, 0, 66, 66); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(33, 33, 25, 0, TAU); c.fill(); c.save(); c.translate(33, 33);
    if (I.slot === 'wand') { c.rotate(-0.78); c.lineCap = 'round'; for (const [w, col] of [[13, INK], [7, '#8a5f3c']]) { c.beginPath(); c.moveTo(-22, 0); c.lineTo(8, 0); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } if (id === 'oak') shape(c, I.col, () => oval(c, 15, 0, 6), 3); else if (id === 'cane') { for (const [w, col] of [[10, INK], [5, I.col]]) { c.beginPath(); for (let x = -18; x < 14; x += 2) c[x > -18 ? 'lineTo' : 'moveTo'](x, Math.sin(x * 0.45) * 7); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } shape(c, I.col, () => oval(c, 17, 0, 8, 6), 3); } else if (id === 'starwand') shape(c, I.col, () => starPath(c, 17, 0, 13, 0.5), 4); else if (id === 'twin') { shape(c, I.col, () => oval(c, 15, -8, 7), 4); shape(c, I.col, () => oval(c, 15, 8, 7), 4); } else shape(c, I.col, () => { c.moveTo(27, 0); c.lineTo(16, 10); c.lineTo(6, 0); c.lineTo(16, -10); c.closePath(); }, 4); }
    else if (I.slot === 'robe') { shape(c, I.col, () => { c.moveTo(-9, -20); c.lineTo(9, -20); c.lineTo(25, -4); c.lineTo(17, 5); c.lineTo(12, 0); c.lineTo(18, 23); c.lineTo(-18, 23); c.lineTo(-12, 0); c.lineTo(-17, 5); c.lineTo(-25, -4); c.closePath(); }); c.lineWidth = 3; c.strokeStyle = I.hat; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 22); c.stroke(); shape(c, I.hat, () => oval(c, 0, -20, 9, 5), 3); }
    else {
      const o = f => shape(c, I.col, f, 4);
      if (id === 'none') { c.setLineDash([6, 7]); c.lineWidth = 4; c.strokeStyle = I.col; c.beginPath(); oval(c, 0, 0, 17); c.stroke(); } else if (id === 'jar') { o(() => c.roundRect(-14, -12, 28, 32, 8)); shape(c, '#b98256', () => c.roundRect(-10, -20, 20, 9, 3), 3); shape(c, '#fff', () => starPath(c, 0, 5, 8), 0); } else if (id === 'ink') { o(() => { c.moveTo(18, -22); c.quadraticCurveTo(-14, -18, -12, 12); c.lineTo(-18, 22); c.lineTo(-6, 14); c.quadraticCurveTo(18, 8, 18, -22); }); } else if (id === 'coin') { o(() => oval(c, 0, 0, 19)); shape(c, '#fff3b0', () => starPath(c, 0, 0, 10), 3); }
      else if (id === 'sand') { o(() => { c.moveTo(-14, -20); c.lineTo(14, -20); c.lineTo(-14, 20); c.lineTo(14, 20); c.closePath(); }); } else if (id === 'heart') o(() => { c.moveTo(0, 19); c.bezierCurveTo(-34, -6, -14, -28, 0, -10); c.bezierCurveTo(14, -28, 34, -6, 0, 19); }); else if (id === 'bell') { shape(c, INK, () => oval(c, 0, 17, 5), 0); o(() => { c.moveTo(-18, 13); c.quadraticCurveTo(-12, 4, -12, -6); c.quadraticCurveTo(0, -32, 12, -6); c.quadraticCurveTo(12, 4, 18, 13); c.closePath(); }); }
      else if (id === 'magnet') { for (const [w, col] of [[20, INK], [12, '#ff6b5e']]) { c.beginPath(); c.moveTo(-12, 17); c.lineTo(-12, -2); c.arc(0, -2, 12, Math.PI, 0); c.lineTo(12, 17); c.lineWidth = w; c.lineCap = 'butt'; c.strokeStyle = col; c.stroke(); } } else if (id === 'comet') { shape(c, '#e6f8ff', () => { c.moveTo(12, -12); c.lineTo(-22, 8); c.lineTo(-10, 10); c.lineTo(-14, 20); c.lineTo(16, 0); c.closePath(); }, 3); o(() => starPath(c, 10, -8, 13)); }
      else if (id === 'collar') { c.save(); c.translate(-10, 16); c.scale(0.85, 0.85); cat(c, 0); c.restore(); } else o(() => { c.moveTo(-10, -20); c.quadraticCurveTo(14, -22, 12, -6); c.quadraticCurveTo(10, 12, -4, 22); c.quadraticCurveTo(0, 0, -10, -20); });
    }
    c.restore();
  }
  function chest(c, t, open) { // 160 by 140
    c.save(); c.translate(80, 96); c.rotate(open ? 0 : Math.sin(t * 22) * 0.03 * Math.max(0, Math.sin(t * 3))); if (open) { c.fillStyle = 'rgba(255,210,63,.5)'; for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8; c.beginPath(); c.moveTo(0, -10); c.arc(0, -10, 84, a - 0.07, a + 0.07); c.fill(); } }
    shape(c, '#b5533c', () => c.roundRect(-50, -12, 100, 48, 8), 5); if (open) shape(c, '#ffd23f', () => oval(c, 0, -12, 42, 9), 4); shape(c, '#c96a4e', () => { const y = open ? -46 : -12; c.moveTo(-50, y); c.quadraticCurveTo(-48, y - 34, 0, y - 34); c.quadraticCurveTo(48, y - 34, 50, y); c.closePath(); }, 5);
    for (const x of [-34, 24]) shape(c, '#ffd23f', () => c.roundRect(x, -12, 10, 48, 2), 3); if (!open) shape(c, '#ffd23f', () => c.roundRect(-10, -20, 20, 24, 5), 4); c.restore();
  }

  const SKIES = [
    ['#66d0ee', '#c6f1ee', '#fff1c9', '#8fd16a', '#ffffff'], ['#ff9f80', '#ffd3a1', '#fff0cf', '#7cc06b', '#fff4e6'],
    ['#4f8fd6', '#a9dcf5', '#e9fbff', '#9fd8e8', '#ffffff'], ['#24407f', '#3f7fae', '#9fe0cf', '#3f8f78', '#a8d4ea']
  ];
  function cloud(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); for (const [a, b, r] of [[-30, 0, 18], [-8, -10, 24], [18, -4, 20], [38, 3, 13]]) { c.moveTo(x + a * s + r * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, TAU); } c.roundRect(x - 46 * s, y, 96 * s, 16 * s, 8 * s); c.fill(); }
  function island(c, x, y, w, grass) {
    shape(c, '#b5835a', () => { c.moveTo(x - w / 2, y + 4); c.quadraticCurveTo(x - w * 0.3, y + w * 0.3, x - w * 0.05, y + w * 0.36); c.quadraticCurveTo(x + w * 0.32, y + w * 0.26, x + w / 2, y + 4); c.closePath(); });
    c.fillStyle = 'rgba(29,42,77,.18)'; c.beginPath(); c.moveTo(x - w * 0.42, y + 10); c.quadraticCurveTo(x - w * 0.2, y + w * 0.3, x - w * 0.05, y + w * 0.35); c.lineTo(x - w * 0.02, y + 10); c.fill();
    shape(c, grass, () => oval(c, x, y + 2, w / 2, w * 0.11)); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); oval(c, x - w * 0.08, y - 1, w * 0.32, w * 0.045); c.fill();
  }
  const HOMES = { solo: H => [[0.25, 0.575], [0.73, 0.315]], title: H => [[0.24, 0.525], [0.76, 0.455]], two: H => [[0.27, 0.625], [0.73, 0.375]], door: H => [[0.5, 0.6], [0.86, 0.38]], coop: H => [[0.15, 0.64], [0.5, 0.5]] };
  /* two-player sky is the same picture for both people, so the top half is the bottom half turned round */
  function backdrop(W, H, dpr, sky, mode, u) {
    const cv = document.createElement('canvas'); cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr); const flat = mode === 'two' || mode === 'coop', S = SKIES[sky % SKIES.length];
    const half = (top, bot) => { const g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, flat ? S[2] : S[0]); g.addColorStop(0.6, S[1]); g.addColorStop(1, flat ? S[0] : S[2]); c.fillStyle = g; c.fillRect(0, top, W, bot - top); };
    const [h0, h1] = HOMES[mode](H);
    if (flat) for (const r of [0, 1]) { c.save(); if (r) { c.translate(W, H); c.rotate(Math.PI); } half(H / 2 - 1, H * 0.72); c.globalAlpha = 0.85; cloud(c, W * 0.8, H * 0.6, u, S[4]); cloud(c, W * 0.5, H * 0.545, u * 0.5, S[4]); c.globalAlpha = 1; island(c, W * h0[0], H * h0[1], 130 * u, S[3]); c.restore(); }
    else {
      half(0, H * 0.7); c.fillStyle = S[2]; c.fillRect(0, H * 0.7 - 1, W, H); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(W * 0.24, H * 0.2, 46 * u, 0, TAU); c.fill(); c.fillStyle = sky === 3 ? '#fff6d8' : '#fff3b0'; c.beginPath(); c.arc(W * 0.24, H * 0.2, 32 * u, 0, TAU); c.fill();
      if (sky === 3) { c.fillStyle = '#fff'; for (let i = 0; i < 50; i++) { c.globalAlpha = 0.3 + (i % 5) * 0.14; c.fillRect((i * 97.3) % W, (i * 53.7) % (H * 0.42), 2, 2); } }
      c.globalAlpha = 0.9; cloud(c, W * 0.12, H * 0.33, 0.8 * u, S[4]); cloud(c, W * 0.86, H * 0.47, 1.1 * u, S[4]); cloud(c, W * 0.5, H * 0.165, 0.6 * u, S[4]); c.globalAlpha = 0.6; cloud(c, W * 0.55, H * 0.62, 1.6 * u, S[4]); c.globalAlpha = 1;
      island(c, W * h1[0], H * h1[1], 140 * u, S[3]); island(c, W * h0[0], H * h0[1], 160 * u, S[3]);
    }
    return cv;
  }
  window.Art = { boss, item, chest, cat, vines, INK, glyph, wizard, shot, backdrop, starPath, shape, oval, cloud, HOMES, PATHS, LOOKS };
})();
