/* Everything drawn: people, weather, the hatch, the bunker. Flat shapes, one hard light, like a printed poster. */
(function () {
  'use strict';
  const SKIN = ['#f0c8a4', '#e3b088', '#d79f78', '#c08457', '#8d5a3b', '#6b4230'], HAIR = ['#1f1b22', '#4a2f24', '#a35a2c', '#c9a05c', '#8a3d2a', '#b9bcc0'];
  const COAT = ['#c2452d', '#2f5d62', '#c98a2b', '#5a4a6f', '#3f6b46', '#7d3b3b', '#2d4a73', '#8a7a5c'];
  /* per disaster: sky top, sky low, far hills, near hills, ground, rim light, weather */
  const PAL = [
    { sky: ['#6fa3b8', '#e6f0ee'], far: '#9dbcc6', near: '#5d8797', ground: '#eef4f2', rim: '#dff2f7', w: 'snow' },
    { sky: ['#27545c', '#b9c9a4'], far: '#5e8a83', near: '#2f5f60', ground: '#3f7a7a', rim: '#c9e3c0', w: 'rain' },
    { sky: ['#7a5a86', '#f2c6a0'], far: '#a77f97', near: '#5d5a4a', ground: '#8f9a4f', rim: '#ffe08a', w: 'spore' },
    { sky: ['#3b4a63', '#c7c3b4'], far: '#7d8593', near: '#4b5363', ground: '#8b8b86', rim: '#e8e4d4', w: 'mist' },
    { sky: ['#9c3f24', '#f0a45c'], far: '#c26a3c', near: '#7f3420', ground: '#d98a4e', rim: '#ffd29a', w: 'dust' },
    { sky: ['#0c1326', '#2b3560'], far: '#1c2546', near: '#121830', ground: '#232c4c', rim: '#a9b8ff', w: 'stars' }
  ];
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  function rnd(seed) { let a = seed >>> 0 || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }

  /* ---------- people ---------- */
  function person(g, id, pal, mood, shut) { // draws in a 300 x 340 box, head centre near 150,140
    const p = Words.PEOPLE[id], has = k => p.x.split(' ').includes(k), r = rnd(id * 77 + 5), sk = SKIN[p.skin], hc = HAIR[p.hairc], coat = COAT[(id * 5 + 2) % 8];
    const dark = shade(sk, -.24), hd = shade(hc, -.35), hl = shade(hc, .16), cd = shade(coat, -.32), W = 49 + r() * 9, jaw = .74 + r() * .2, H = 64 + r() * 7, cx = 150, cy = 142;
    const P = (c, f) => { g.fillStyle = c; g.beginPath(); f(); g.closePath(); g.fill(); }, L = (c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); f(); g.stroke(); };
    const head = () => { g.moveTo(cx - W, cy - 16); g.bezierCurveTo(cx - W, cy - H - 12, cx + W, cy - H - 12, cx + W, cy - 16); g.bezierCurveTo(cx + W, cy + 26, cx + W * jaw, cy + H - 8, cx, cy + H); g.bezierCurveTo(cx - W * jaw, cy + H - 8, cx - W, cy + 26, cx - W, cy - 16); };
    const back = has('hood');
    // hair behind the head
    if (p.hair === 'long') P(hd, () => { g.moveTo(cx - W - 13, cy - 25); g.bezierCurveTo(cx - W - 22, cy + 60, cx - W - 16, cy + 105, cx - W + 4, cy + 118); g.lineTo(cx + W - 4, cy + 118); g.bezierCurveTo(cx + W + 16, cy + 105, cx + W + 22, cy + 60, cx + W + 13, cy - 25); });
    if (p.hair === 'bob') P(hd, () => { g.moveTo(cx - W - 13, cy - 30); g.bezierCurveTo(cx - W - 24, cy + 30, cx - W - 14, cy + 58, cx - W + 6, cy + 54); g.lineTo(cx + W - 6, cy + 54); g.bezierCurveTo(cx + W + 14, cy + 58, cx + W + 24, cy + 30, cx + W + 13, cy - 30); });
    if (p.hair === 'puff') P(hd, () => { g.ellipse(cx, cy - 34, W + 32, 66, 0, 0, 7); });
    if (p.hair === 'pony') P(hd, () => { g.moveTo(cx + 26, cy - H + 6); g.bezierCurveTo(cx + W + 52, cy - H - 22, cx + W + 44, cy + 40, cx + W + 20, cy + 92); g.bezierCurveTo(cx + W + 14, cy + 40, cx + W + 22, cy - 6, cx + 20, cy - 26); });
    if (p.hair === 'bun') P(hd, () => { g.ellipse(cx + 8, cy - H - 13, 26, 23, 0, 0, 7); });
    if (p.hair === 'locs') for (let i = 0; i < 9; i++) L(i % 2 ? hd : hc, 13, () => { const a = -W - 8 + i * (2 * W + 16) / 8; g.moveTo(cx + a, cy - 30); g.quadraticCurveTo(cx + a * 1.16, cy + 20, cx + a * 1.1, cy + 60 + r() * 18); });
    if (back) P(cd, () => { g.moveTo(cx - W - 34, cy + 90); g.bezierCurveTo(cx - W - 44, cy - 110, cx + W + 44, cy - 110, cx + W + 34, cy + 90); });
    // body
    g.save(); g.translate(0, -15);
    P(coat, () => { g.moveTo(8, 345); g.bezierCurveTo(16, 268, 62, 246, 112, 234); g.lineTo(188, 234); g.bezierCurveTo(238, 246, 284, 268, 292, 345); });
    P(cd, () => { g.moveTo(168, 234); g.lineTo(188, 234); g.bezierCurveTo(238, 246, 284, 268, 292, 345); g.lineTo(196, 345); });
    P(dark, () => { g.moveTo(cx - 27, cy + 40); g.lineTo(cx + 27, cy + 40); g.lineTo(cx + 31, 246); g.lineTo(cx, 268); g.lineTo(cx - 31, 246); });
    P(shade(coat, .14), () => { g.moveTo(108, 232); g.lineTo(150, 285); g.lineTo(126, 306); g.lineTo(84, 246); }); P(shade(coat, -.14), () => { g.moveTo(192, 232); g.lineTo(150, 285); g.lineTo(174, 306); g.lineTo(216, 246); });
    L(shade(coat, -.45), 3, () => { g.moveTo(150, 288); g.lineTo(150, 345); }); for (const y of [308, 332]) P(shade(coat, .35), () => g.arc(160, y, 4.5, 0, 7));
    g.fillStyle = coat; g.fillRect(8, 344, 188, 20); g.fillStyle = cd; g.fillRect(196, 344, 96, 20); g.restore();
    // ears, head
    for (const s of [-1, 1]) P(s < 0 ? sk : dark, () => g.ellipse(cx + s * (W + 1), cy + 4, 9, 14, 0, 0, 7));
    P(sk, head); g.save(); g.beginPath(); head(); g.clip();
    P(dark, () => { g.moveTo(cx + 13, cy - 90); g.bezierCurveTo(cx + 30, cy - 20, cx + 9, cy + 6, cx + 16, cy + 26); g.bezierCurveTo(cx + 22, cy + 46, cx + 8, cy + 60, cx + 4, cy + 90); g.lineTo(cx + 90, cy + 90); g.lineTo(cx + 90, cy - 90); });
    P(shade(sk, .13), () => g.ellipse(cx - W + 14, cy + 14, 10, 20, .3, 0, 7));
    if (has('beard')) { P(hd, () => { g.moveTo(cx - W - 4, cy - 6); g.bezierCurveTo(cx - W + 6, cy + 46, cx - 28, cy + 36, cx, cy + 32); g.bezierCurveTo(cx + 28, cy + 36, cx + W - 6, cy + 46, cx + W + 4, cy - 6); g.lineTo(cx + W + 4, cy + 90); g.lineTo(cx - W - 4, cy + 90); }); P(hc, () => { g.moveTo(cx - W - 4, cy - 6); g.bezierCurveTo(cx - W + 6, cy + 46, cx - 28, cy + 36, cx, cy + 32); g.lineTo(cx, cy + 90); g.lineTo(cx - W - 4, cy + 90); }); }
    if (has('stubble')) { g.globalAlpha = .25; P(hd, () => { g.moveTo(cx - W, cy + 14); g.bezierCurveTo(cx - 20, cy + 22, cx + 20, cy + 22, cx + W, cy + 14); g.lineTo(cx + W, cy + 90); g.lineTo(cx - W, cy + 90); }); g.globalAlpha = 1; }
    g.restore();
    // face
    const m = mood || 0, ey = cy - 2, ex = 21, look = (r() - .5) * 5, lid = has('old') ? 4 : r() * 3;
    for (const s of [-1, 1]) {
      const x = cx + s * ex; if (shut) { L(shade(sk, -.5), 3, () => { g.moveTo(x - 12, ey + 1); g.quadraticCurveTo(x, ey + 7, x + 12, ey + 1); }); L(hd, 5.5, () => { g.moveTo(x - s * 11, ey - 17 + m * 4); g.quadraticCurveTo(x + s * 2, ey - 23, x + s * 14, ey - 16 - m * 3); }); continue; } P('#f4efe4', () => g.ellipse(x, ey, 10.5, 7.5, 0, 0, 7)); P('#2a201f', () => g.arc(x + look, ey + .5, 5.4, 0, 7)); P('#fff', () => g.arc(x + look - 1.8, ey - 1.8, 1.5, 0, 7));
      P(s < 0 ? sk : dark, () => { g.moveTo(x - 13, ey - 11); g.lineTo(x + 13, ey - 11); g.lineTo(x + 12, ey - 4 + lid * .6); g.quadraticCurveTo(x, ey - 9 + lid, x - 12, ey - 3 + lid * .6); });
      L('#2a201f', 3, () => { g.moveTo(x - 12, ey - 1); g.quadraticCurveTo(x, ey - 10 + lid, x + 12, ey - 1); });
      L(hd, 5.5, () => { g.moveTo(x - s * 11, ey - 17 + m * 4); g.quadraticCurveTo(x + s * 2, ey - 23, x + s * 14, ey - 16 - m * 3); });
      if (has('old')) L(shade(sk, -.34), 2, () => { g.moveTo(x - 8, ey + 13); g.quadraticCurveTo(x, ey + 16, x + 9, ey + 12); });
    }
    P(shade(sk, -.36), () => { g.moveTo(cx + 2, ey + 2); g.lineTo(cx + 13, ey + 25); g.quadraticCurveTo(cx + 4, ey + 31, cx - 6, ey + 26); }); P(sk, () => { g.moveTo(cx + 1, ey); g.lineTo(cx + 5, ey + 23); g.quadraticCurveTo(cx - 3, ey + 27, cx - 8, ey + 23); });
    L(shade(sk, -.55), 4, () => { g.moveTo(cx - 14, cy + 41); g.quadraticCurveTo(cx, cy + 43 - m * 5 + r() * 3, cx + 15, cy + 40 - r() * 4); }); L(shade(sk, -.3), 3, () => { g.moveTo(cx - 6, cy + 50); g.lineTo(cx + 7, cy + 50); });
    if (has('moustache')) P(hc, () => { g.moveTo(cx - 23, cy + 38); g.quadraticCurveTo(cx - 10, cy + 25, cx, cy + 30); g.quadraticCurveTo(cx + 10, cy + 25, cx + 23, cy + 38); g.quadraticCurveTo(cx, cy + 36, cx - 23, cy + 38); });
    if (has('freckles')) for (let i = 0; i < 11; i++) P(shade(sk, -.3), () => g.arc(cx - 36 + r() * 72, cy + 13 + r() * 12, 1.6, 0, 7));
    // hair in front
    const half = (c, f, x) => { g.save(); g.beginPath(); f(); g.closePath(); g.clip(); g.fillStyle = c; g.beginPath(); g.moveTo(cx + x, 0); g.bezierCurveTo(cx + x + 14, 60, cx + x - 6, 100, cx + x + 6, 340); g.lineTo(300, 340); g.lineTo(300, 0); g.fill(); g.restore(); };
    const cap = (dy, side) => { const f = () => { g.moveTo(cx - W - 5, cy + 2 + dy); g.bezierCurveTo(cx - W - 16, cy - H - 28, cx + W + 16, cy - H - 28, cx + W + 5, cy + 2 + dy); g.bezierCurveTo(cx + W - 4, cy - 30, cx + side + 20, cy - 34, cx + side, cy - 44); g.bezierCurveTo(cx - 10, cy - 34, cx - W + 4, cy - 30, cx - W - 5, cy + 2 + dy); }; P(hc, f); half(hd, f, 20); };
    const top = p.x.includes('cap') || p.hair === 'cap';
    if (p.hair === 'crop' || p.hair === 'shave' || top) cap(-14, 6); else if (['bun', 'bob', 'long'].includes(p.hair)) cap(6, p.hair === 'bob' ? -18 : 2); else if (['side', 'locs', 'pony'].includes(p.hair)) cap(-6, 24);
    else if (p.hair === 'curly' || p.hair === 'puff') { for (let i = 0; i < 12; i++) { const a = Math.PI * (1.02 + i * .087); P(i > 7 ? hd : i % 3 ? hc : hl, () => g.arc(cx + Math.cos(a) * (W + 3), cy - 14 + Math.sin(a) * (H - 6), 18, 0, 7)); } P(hc, () => g.ellipse(cx - 4, cy - H + 1, W - 14, 17, 0, 0, 7)); }
    else if (p.hair === 'mop') { cap(-2, 0); for (let i = 0; i < 6; i++) P(i % 2 ? hc : hl, () => { const x = cx - W + 4 + i * W * .34; g.moveTo(x - 10, cy - 52); g.lineTo(x + 24, cy - 56); g.quadraticCurveTo(x + 16, cy - 28, x + 2, cy - 20 - (i % 2) * 8); }); }
    else if (p.hair === 'braid') { cap(4, -14); for (let i = 0; i < 5; i++) P(i % 2 ? hc : hl, () => g.ellipse(cx - W - 4 + i * 2, cy + 38 + i * 18, 12, 11, .5, 0, 7)); }
    else if (p.hair === 'wrap') { P(shade(coat, .1), () => { g.moveTo(cx - W - 7, cy - 16); g.bezierCurveTo(cx - W - 22, cy - H - 48, cx + W + 22, cy - H - 48, cx + W + 7, cy - 16); g.quadraticCurveTo(cx, cy - 52, cx - W - 7, cy - 16); }); L(shade(coat, -.3), 4, () => { for (const o of [0, 16, 32]) { g.moveTo(cx - W + 2 + o * .4, cy - 34 - o); g.quadraticCurveTo(cx, cy - 66 - o * .8, cx + W - 2, cy - 38 - o); } }); P(shade(coat, .3), () => g.arc(cx + 18, cy - H - 12, 10, 0, 7)); }
    if (top) { const k = '#39444a', f = () => { g.moveTo(cx - W - 9, cy - 28); g.bezierCurveTo(cx - W - 12, cy - H - 40, cx + W + 12, cy - H - 40, cx + W + 9, cy - 28); }, b = () => g.roundRect(cx - W - 13, cy - 41, 2 * W + 26, 17, 8); P(k, f); half(shade(k, -.3), f, 20); P(shade(k, .2), b); half(shade(k, .02), b, 20); }
    if (back) { const f = () => { g.moveTo(cx - W - 34, cy + 92); g.bezierCurveTo(cx - W - 46, cy - 116, cx + W + 46, cy - 116, cx + W + 34, cy + 92); g.lineTo(cx + W * .7, cy + 92); g.bezierCurveTo(cx + W + 16, cy - 74, cx - W - 16, cy - 74, cx - W * .7, cy + 92); }; P(coat, f); half(cd, f, 20); }
    if (has('hat')) { const k = shade(COAT[(id * 7 + 3) % 8], -.35), f = () => { g.moveTo(cx - W + 4, cy - 40); g.bezierCurveTo(cx - W + 4, cy - H - 50, cx - 14, cy - H - 38, cx, cy - H - 34); g.bezierCurveTo(cx + 14, cy - H - 38, cx + W - 4, cy - H - 50, cx + W - 4, cy - 40); }, b = () => g.ellipse(cx, cy - 38, W + 33, 12, 0, 0, 7); P(k, f); half(shade(COAT[(id * 7 + 3) % 8], -.55), f, 18); L('#d9c08a', 7, () => { g.moveTo(cx - W + 7, cy - 51); g.quadraticCurveTo(cx, cy - 45, cx + W - 7, cy - 51); }); P(shade(COAT[(id * 7 + 3) % 8], -.2), b); half(shade(COAT[(id * 7 + 3) % 8], -.42), b, 18); }
    if (has('phones')) { L('#2a3138', 9, () => { g.moveTo(cx - W - 9, cy); g.bezierCurveTo(cx - W - 20, cy - H - 34, cx + W + 20, cy - H - 34, cx + W + 9, cy); }); for (const q of [-1, 1]) P(q < 0 ? '#d8573c' : '#9c3a27', () => g.roundRect(cx + q * (W + 8) - 10, cy - 16, 20, 38, 9)); }
    if (has('glasses')) { L('#22262b', 3.6, () => { for (const s of [-1, 1]) { g.moveTo(cx + s * ex + 15, ey); g.arc(cx + s * ex, ey, 15, 0, 7); } g.moveTo(cx - 6, ey - 2); g.quadraticCurveTo(cx, ey - 5, cx + 6, ey - 2); }); g.globalAlpha = .28; P('#fff', () => { g.moveTo(cx - 32, ey + 4); g.lineTo(cx - 20, ey - 12); g.lineTo(cx - 14, ey - 11); g.lineTo(cx - 27, ey + 9); }); g.globalAlpha = 1; }
    if (has('earring')) for (const s of [-1, 1]) P('#e2b34d', () => g.arc(cx + s * (W + 4), cy + 23, 5, 0, 7));
    if (has('scarf')) { g.save(); g.translate(0, -12); const c = shade(COAT[(id * 3 + 1) % 8], .1); P(c, () => { g.moveTo(cx - 56, 212); g.quadraticCurveTo(cx, 244, cx + 56, 212); g.quadraticCurveTo(cx + 66, 240, cx + 48, 254); g.quadraticCurveTo(cx, 280, cx - 48, 254); g.quadraticCurveTo(cx - 66, 240, cx - 56, 212); }); P(shade(c.startsWith('#') ? c : COAT[(id * 3 + 1) % 8], -.2), () => { g.moveTo(cx + 14, 262); g.lineTo(cx + 44, 254); g.lineTo(cx + 50, 330); g.lineTo(cx + 20, 334); }); g.restore(); }
    // cold light from outside on one edge
    if (pal) { g.globalAlpha = .85; L(pal.rim, 4, () => { g.moveTo(cx - W + 1, cy - 8); g.bezierCurveTo(cx - W + 2, cy + 24, cx - W * jaw + 4, cy + H - 16, cx - 16, cy + H - 3); }); L(pal.rim, 4, () => { g.moveTo(10, 324); g.bezierCurveTo(20, 256, 62, 235, 104, 222); }); g.globalAlpha = 1; }
  }
  /* ---------- weather ---------- */
  function weather(g, w, h, dis, t, n) {
    const k = PAL[dis].w, r = rnd(31); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.fillStyle = PAL[dis].rim; g.strokeStyle = PAL[dis].rim;
    for (let i = 0; i < n; i++) { const a = r(), b = r(), z = .4 + r() * .6; let x, y;
      if (k === 'snow') { x = (a * w + t * 26 * z + Math.sin(t + i) * 8) % w; y = (b * h + t * 46 * z) % h; g.globalAlpha = .9 * z; g.beginPath(); g.arc(x, y, 2.6 * z, 0, 7); g.fill(); }
      else if (k === 'rain') { x = (a * w + t * 60 * z) % w; y = (b * h + t * 420 * z) % h; g.globalAlpha = .4 * z; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 15 * z); g.stroke(); }
      else if (k === 'spore') { x = (a * w + Math.sin(t * .6 + i) * 22 + w) % w; y = ((b * h - t * 16 * z) % h + h) % h; g.globalAlpha = .75 * z; g.beginPath(); g.arc(x, y, 3 * z, 0, 7); g.fill(); }
      else if (k === 'dust') { x = (a * w + t * 260 * z) % w; y = b * h + Math.sin(t * 2 + i) * 5; g.globalAlpha = .4 * z; g.fillRect(x, y, 22 * z, 1.5); }
      else if (k === 'mist') { if (i > 9) break; x = (a * w + t * 9 * z) % (w * 1.6) - w * .3; y = h * (.5 + b * .45); g.globalAlpha = .09; g.beginPath(); g.ellipse(x, y, w * .34, h * .06, 0, 0, 7); g.fill(); }
      else { if (i > 14) break; x = a * w; y = h * (.6 + b * .3) + Math.sin(t + i) * 4; g.globalAlpha = .3 + .3 * Math.sin(t * 2 + i * 2); g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); } }
    g.restore();
  }
  /* small icons, stroked in the current colour */
  const ICON = [
    '<path d="M12 4v16M4 12h16"/><circle cx="12" cy="12" r="10"/>', '<path d="M14.5 5.5a4.5 4.5 0 0 0-5.8 5.8L3 17l4 4 5.7-5.7a4.5 4.5 0 0 0 5.8-5.8L15.5 12 12 8.500z"/>', '<path d="M12 21v-9M12 13C12 8 8 6 4 6c0 5 3 7.500 8 7zM12 11c0-4 3-7 8-7 0 5-3 8-8 7z"/>',
    '<circle cx="12" cy="12" r="9.500"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>', '<path d="M12 3l8 3v6c0 5-4 8-8 9.500C8 20 4 17 4 12V6z"/>', '<path d="M4 5h16v11h-8l-5 4v-4H4zM8 9h8M8 12h5"/>',
    '<path d="M12 20S4 15 4 9.500A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.500C20 15 12 20 12 20z"/>', '<path d="M12 3l10 18H2zM12 10v5M12 18v.5"/>', '<path d="M4 8h16v12H4zM9 8V5h6v3M4 13h16"/>'
  ];
  const icon = (i, s) => `<svg viewBox="0 0 24 24" width="${s || 22}" height="${s || 22}" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[i]}</svg>`;
  const SIGN = ['M12 3l9 17H3z', 'M4 4h16v16H4z', 'M12 3a9 9 0 1 0 .1 0z', 'M12 2l3 7h7l-6 5 2 8-6-5-6 5 2-8-6-5h7z', 'M12 2l9 10-9 10-9-10z', 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', 'M16 3a9.500 9.500 0 1 0 5 13A8 8 0 0 1 16 3z', 'M13 2L5 14h6l-1 8 9-13h-6z', 'M12 21S3 15 3 8.500A4.700 4.700 0 0 1 12 6a4.700 4.700 0 0 1 9 2.500C21 15 12 21 12 21z', 'M3 9l9-6 9 6-3 12H6z', 'M2 14c4-8 16-8 20 0-4 5-16 5-20 0z', 'M4 20V8l4 4 4-9 4 9 4-4v12z'];
  const SCOL = ['#c8402b', '#d99a2b', '#3f7d8a', '#7a5a8c', '#3f7a4e', '#2f3d63'];
  const sign = (i, s) => `<svg viewBox="0 0 24 24" width="${s || 38}" height="${s || 38}" aria-hidden="true"><path d="${SIGN[i]}" fill="${SCOL[i % 6]}"/></svg>`;
  window.Art = { PAL, weather, icon, sign, person }; // look.js adds the scenes
})();
