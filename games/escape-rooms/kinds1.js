'use strict';
// Puzzle kinds, part 1. Every kind is played with taps only, so touch, controller and split-screen all work the same way.
// init(p) gives the state, draw(s,p) an svg for a 400x400 board, tap(s,p,id) changes the state (return 'bad' for a buzz), win(s,p) checks it.
// how = the one-line rule. gen(r, level) makes a random one. sol(s,p) lists winning taps when a plain search would be too big.
const K = {}, FSET = p => Array.isArray(p.set[0]) ? p.set[LANG.i] : p.set; // a wheel may carry one set of faces per language
const GRID = (n, m = n, pad = 14) => { const c = Math.min((400 - 2 * pad) / n, (400 - 2 * pad) / m), x0 = (400 - c * n) / 2, y0 = (400 - c * m) / 2; return { c, x: i => x0 + (i % n) * c, y: i => y0 + (i / n | 0) * c, cx: i => x0 + (i % n + .5) * c, cy: i => y0 + ((i / n | 0) + .5) * c }; };

K.wheel = { // a combination lock: p.set faces, p.a answer indexes
  how: ['Tap the arrows to turn each wheel.', 'Нажимай стрелки, чтобы крутить колёсики.'],
  init: p => ({ v: p.a.map((_, i) => p.from ? p.from[i] : 0) }),
  draw(s, p) { const n = p.a.length, w = Math.min(88, 372 / n), x0 = 200 - w * n / 2, F = FSET(p); return (p.top || '') + s.v.map((v, i) => { const x = x0 + i * w, m = F.length; return B('u' + i, R(x + 2, 74, w - 4, 62, P.cell, 12) + TRI(x + w / 2, 106, 15, 0)) + R(x + 4, 142, w - 8, 116, '#f1e4c4', 10, `stroke="${P.br2}" stroke-width="4"`) + `<g opacity=".28">${FACE(F[(v + m - 1) % m], x + w / 2, 152, w * .34, '#33241a')}${FACE(F[(v + 1) % m], x + w / 2, 248, w * .34, '#33241a')}</g>` + FACE(F[v], x + w / 2, 200, w * .74, '#33241a') + B('d' + i, R(x + 2, 264, w - 4, 62, P.cell, 12) + TRI(x + w / 2, 294, 15, 180)); }).join(''); },
  tap(s, p, id) { const i = +id.slice(1), m = FSET(p).length; s.v[i] = (s.v[i] + (id[0] === 'u' ? 1 : m - 1)) % m; },
  win: (s, p) => eq(s.v, p.a), sol: (s, p) => p.a.flatMap((a, i) => Array((a - s.v[i] + FSET(p).length) % FSET(p).length).fill('u' + i))
};
const DIG = [...'0123456789'], code = (str, extra) => ({ set: DIG, a: [...String(str)].map(Number), ...extra });
const word = (en, ru, extra) => { // a letter lock with its own word per language; both words must have the same length
  const pad = (w, abc, seed) => { const r = RNG(seed + w), set = [...new Set(w)]; while (set.length < 10) { const c = abc[r.n(abc.length)]; if (!set.includes(c)) set.push(c); } return set.sort((a, b) => a.localeCompare(b)); };
  const S = [pad(en, 'ABCDEFGHIKLMNOPRSTUVWY', 'e'), pad(ru, 'АБВГДЕЖЗИКЛМНОПРСТУФХЧШЯ', 'r')], W = [en, ru];
  if (en.length !== ru.length) throw new Error('word length ' + en); return { set: S, get a() { return [...W[LANG.i]].map(c => S[LANG.i].indexOf(c)); }, ...extra };
};

K.seq = { // press things in the right order: p.btn faces, p.a order, p.look 'pads' | 'piano' | 'bells' | 'arrows'
  how: ['Tap in the right order.', 'Нажимай в правильном порядке.'],
  init: () => ({ v: [] }),
  draw(s, p) {
    const n = p.btn.length; let o = ''; const L = p.a.length, dx = Math.min(34, 360 / L);
    for (let i = 0; i < L; i++) o += p.show && i < s.v.length ? FACE(p.btn[s.v[i]], 200 + (i - (L - 1) / 2) * dx, 36, dx * .95) : C(200 + (i - (L - 1) / 2) * dx, 36, 8, i < s.v.length ? P.br : P.dk, `stroke="${P.br}" stroke-width="2"`);
    if (p.look === 'piano') { const w = 372 / n; o += rng(n).map(i => B(i, R(14 + i * w, 90, w - 3, 280, P.wht, 6) + FACE(p.btn[i], 14 + i * w + w / 2 - 1, 330, Math.min(38, w * .8), '#33241a'))).join('') + rng(n - 1).filter(i => ![2, 6].includes(i % 7)).map(i => R(14 + (i + 1) * w - w * .3, 88, w * .56, 150, '#1b1512', 4, 'pointer-events="none"')).join(''); }
    else if (p.look === 'arrows') { const q = [[200, 130], [292, 220], [200, 310], [108, 220]]; o += q.map(([x, y], i) => B(i, C(x, y, 44, P.cell, `stroke="${P.br}" stroke-width="3"`) + TRI(x, y, 20, i * 90))).join(''); }
    else if (p.look === 'bells') o += rng(n).map(i => { const w = 372 / n, x = 14 + w * (i + .5), z = .55 + .45 * (p.size ? p.size[i] : 1); return B(i, R(x - w / 2 + 2, 80, w - 4, 290, 'transparent') + LN(`M${x} 80V${250 - 110 * z}`, P.br2, 5) + `<g transform="translate(${x} 250) scale(${z * w / 110})"><path d="M-46 50C-34 30-36-10-28-34C-22-52 22-52 28-34C36-10 34 30 46 50Z" fill="${P.br}"/><ellipse cy="50" rx="46" ry="9" fill="${P.br2}"/><circle cy="60" r="11" fill="${P.br2}"/></g>` + (p.btn[i] ? FACE(p.btn[i], x, 345, 34) : '')); }).join('');
    else { const cols = n <= 3 ? n : n <= 4 ? 2 : n <= 9 ? 3 : 4, rows = Math.ceil(n / cols), w = Math.min(372 / cols, 306 / rows), x0 = 200 - w * cols / 2, y0 = 74 + (312 - w * rows) / 2; o += rng(n).map(i => { const x = x0 + (i % cols) * w, y = y0 + (i / cols | 0) * w; return B(i, R(x + 5, y + 5, w - 10, w - 10, P.cell, 14, `stroke="${P.br}" stroke-width="3"`) + FACE(p.btn[i], x + w / 2, y + w / 2, w * .62)); }).join(''); }
    return o;
  },
  tap(s, p, id) { if (s.v.length >= p.a.length) s.v = []; s.v.push(+id); if (s.v.length === p.a.length && !this.win(s, p)) { s.v = []; return 'bad'; } }, tone: (s, p, id) => p.look === 'piano' || p.look === 'bells' || p.notes ? +id : undefined,
  win: (s, p) => eq(s.v, p.a), sol: (s, p) => p.a.map(String)
};
K.switches = {
  how: ['Tap a switch to flip it up or down.', 'Нажми на рычажок, чтобы поднять или опустить его.'],
  init: p => ({ v: p.a.map(() => 0) }),
  draw: (s, p) => { const n = p.a.length, w = 380 / n; return (p.top || '') + s.v.map((v, i) => { const x = 10 + w * (i + .5); return B(i, R(x - w / 2 + 4, 110, w - 8, 220, P.cell, 12) + R(x - 9, 150, 18, 140, P.dk, 9) + LN(`M${x} 220V${v ? 165 : 275}`, P.br2, 10) + C(x, v ? 160 : 280, 19, v ? P.yel : P.br2, `stroke="${P.dk}" stroke-width="3"`) + (p.lab ? FACE(p.lab[i], x, 90, 34) : '') + C(x, 352, 9, v ? P.grn : P.dk)); }).join(''); },
  tap(s, p, id) { s.v[id] ^= 1; }, win: (s, p) => eq(s.v, p.a), sol: (s, p) => p.a.flatMap((a, i) => a !== s.v[i] ? [String(i)] : [])
};
const CLOCK = (h, m, x = 200, y = 200, r = 130, o = {}) => { let g = C(x, y, r, o.f || '#f1e4c4', `stroke="${P.br}" stroke-width="${r * .07}"`); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = (z) => `${(x + Math.sin(a) * r * z).toFixed(1)} ${(y - Math.cos(a) * r * z).toFixed(1)}`; g += o.num ? TX(+q(.76).split(' ')[0], +q(.76).split(' ')[1], i || 12, r * .19, '#33241a') : LN(`M${q(.78)}L${q(i % 3 ? .86 : .88)}`, '#33241a', i % 3 ? r * .025 : r * .05); } const hd = (a, l, w, c) => LN(`M${x} ${y}L${x + Math.sin(a) * l * r} ${y - Math.cos(a) * l * r}`, c, w * r); return g + hd((h % 12 + m / 60) * Math.PI / 6, .48, .075, '#33241a') + hd(m * Math.PI / 30, .7, .045, P.red) + C(x, y, r * .06, '#33241a'); };
K.clock = {
  how: ['Set the hands to the right time. Black is hours, red is minutes.', 'Поставь стрелки на нужное время. Чёрная показывает часы, красная минуты.'],
  init: p => ({ h: p.from ? p.from[0] : 12, m: p.from ? p.from[1] : 0 }),
  draw: s => CLOCK(s.h, s.m, 200, 165, 145, { num: 1 }) + [['h-', 12, '<path d="M20-24L-20 0L20 24" fill="none" stroke="#33241a" stroke-width="16"/>'], ['h+', 104, '<path d="M-20-24L20 0L-20 24" fill="none" stroke="#33241a" stroke-width="16"/>'], ['m-', 206, '<path d="M20-24L-20 0L20 24" fill="none" stroke="#fff" stroke-width="16"/>'], ['m+', 298, '<path d="M-20-24L20 0L-20 24" fill="none" stroke="#fff" stroke-width="16"/>']].map(([id, x, f]) => B(id, R(x, 326, 88, 62, id[0] === 'h' ? '#e8d9b4' : P.red, 12) + FACE(f, x + 44, 357, 60))).join(''),
  tap(s, p, id) { if (id[0] === 'h') s.h = (s.h + (id[1] === '+' ? 0 : 10)) % 12 + 1; else s.m = (s.m + (id[1] === '+' ? 5 : 55)) % 60; },
  win: (s, p) => s.h === p.a[0] && s.m === p.a[1]
};
K.pick = { // one or more rounds: p.q = [{ fig(svg), opts:[faces], a, ask }]
  how: ['Pick the one that fits.', 'Выбери подходящий вариант.'],
  init: () => ({ n: 0 }),
  draw(s, p) { const q = p.q[Math.min(s.n, p.q.length - 1)], n = q.opts.length, c = q.cols || (n <= 4 ? n : Math.ceil(n / 2)), w = Math.min(372 / c, q.big || 120), rows = Math.ceil(n / c), y0 = 392 - rows * w; return (q.fig || '') + (p.q.length > 1 ? p.q.map((_, i) => C(200 + (i - (p.q.length - 1) / 2) * 22, 12, 6, i < s.n ? P.grn : P.dk, `stroke="${P.br}" stroke-width="2"`)).join('') : '') + rng(n).map(i => { const x = 200 - w * c / 2 + (i % c) * w, y = y0 + (i / c | 0) * w; return B(i, R(x + 4, y + 4, w - 8, w - 8, q.bg || P.cell, 12, `stroke="${P.br}" stroke-width="3"`) + FACE(q.opts[i], x + w / 2, y + w / 2, w * .72, q.ink)); }).join(''); },
  tap(s, p, id) { if (+id === p.q[s.n].a) s.n++; else { s.n = 0; return 'bad'; } }, win: (s, p) => s.n >= p.q.length, sol: (s, p) => p.q.map(q => String(q.a))
};
K.arrange = { // swap pieces until the order is right. p.a[i] = piece that belongs in place i; p.face(i) draws piece i in a w x h box
  how: ['Tap two pieces to swap them.', 'Нажми на две детали, чтобы поменять их местами.'],
  init: p => ({ v: p.from.slice(), s: -1 }),
  draw(s, p) { const n = p.a.length, c = p.cols || n, rows = Math.ceil(n / c), w = 380 / c, h = p.h || Math.min(w * 1.25, 300 / rows), y0 = (p.y || 200) - rows * h / 2, u = 'r' + (p.id || n); return (p.top || '') + s.v.map((k, i) => { const x = 10 + (i % c) * w, y = y0 + (i / c | 0) * h, on = s.s === i; return B(i, `<g transform="translate(${x} ${y - (on ? 10 : 0)})">` + (p.bare ? '' : R(2, 2, w - 4, h - 4, P.cell, 8, `stroke="${on ? P.yel : P.br2}" stroke-width="3"`)) + p.face(k, w, h) + (p.bare && on ? R(2, 2, w - 4, h - 4, 'none', 6, `stroke="${P.yel}" stroke-width="5"`) : '') + '</g>'); }).join(''); },
  tap(s, p, id) { id = +id; if (s.s < 0) s.s = id; else { [s.v[s.s], s.v[id]] = [s.v[id], s.v[s.s]]; s.s = -1; } },
  win: (s, p) => p.ok ? p.ok(s.v) : eq(s.v, p.a), sol(s, p) { const v = s.v.slice(), o = []; p.a.forEach((a, i) => { if (v[i] !== a) { const j = v.indexOf(a); o.push(String(i), String(j));[v[i], v[j]] = [v[j], v[i]]; } }); return o; }
};
const icFace = (list, col) => (k, w, h) => FACE(list[k], w / 2, h / 2, Math.min(w, h) * .72, col);
K.grille = { // a card with holes turned over a page of signs; the right way up is marked, the holes then show the code
  how: ['Turn the card. Then set the four numbers you see in the holes.', 'Поворачивай карту. Затем набери четыре числа, которые видны в отверстиях.'],
  init: () => ({ r: 1, v: [0, 0, 0, 0] }),
  draw(s, p) { const g = 5, c = 46, x0 = 14, y0 = 10; let o = R(x0 - 4, y0 - 4, g * c + 8, g * c + 8, P.paper, 6); const hole = p.holes.map(([x, y]) => { for (let k = 0; k < s.r; k++) [x, y] = [g - 1 - y, x]; return y * g + x; }), mk = (() => { let [x, y] = p.mark; for (let k = 0; k < s.r; k++) [x, y] = [g - 1 - y, x]; return y * g + x; })();
    for (let i = 0; i < 25; i++) { const x = x0 + (i % g + .5) * c, y = y0 + ((i / g | 0) + .5) * c; o += FACE(p.page[i], x, y, 34, '#33241a'); }
    let d = `M${x0} ${y0}h${g * c}v${g * c}h${-g * c}Z`; for (const i of [...hole, mk]) { const x = x0 + (i % g + .5) * c, y = y0 + ((i / g | 0) + .5) * c; d += `M${x - 18} ${y}a18 18 0 1 0 36 0a18 18 0 1 0-36 0Z`; }
    o += `<path d="${d}" fill="#7c2f27" fill-rule="evenodd" fill-opacity=".97" stroke="${P.br}" stroke-width="2"/>`; const mx = x0 + (mk % g + .5) * c, my = y0 + ((mk / g | 0) + .5) * c; o += C(mx, my, 20, 'none', `stroke="${P.yel}" stroke-width="5"`);
    o += BTN('turn', 262, 40, 124, 64, 'i:reset', 0, 34) + s.v.map((v, i) => { const x = 14 + i * 94; return B('u' + i, R(x, 252, 88, 44, P.cell, 10) + TRI(x + 44, 276, 11, 0)) + R(x + 12, 298, 64, 48, '#f1e4c4', 8) + TX(x + 44, 323, v, 34, '#33241a') + B('d' + i, R(x, 348, 88, 44, P.cell, 10) + TRI(x + 44, 368, 11, 180)); }).join(''); return o; },
  tap(s, p, id) { if (id === 'turn') s.r = (s.r + 1) % 4; else { const i = +id[1]; s.v[i] = (s.v[i] + (id[0] === 'u' ? 1 : 9)) % 10; } },
  win: (s, p) => eq(s.v, p.a), sol: (s, p) => p.a.flatMap((a, i) => Array(a).fill('u' + i))
};
K.rings = { // turn rings until the picture joins up. Ring i also turns ring p.link[i] when given
  how: ['Tap a ring to turn it. Some rings drag another ring along.', 'Нажми на кольцо, чтобы повернуть его. Некоторые кольца тянут за собой другое.'],
  init: p => ({ r: p.from.slice() }),
  draw(s, p, u = '') { const n = s.r.length, Ro = 190, w = (Ro - 34) / n; let o = C(200, 200, 196, P.dk); for (let i = 0; i < n; i++) { const a = Ro - i * w, b = a - w, q = u + 'c' + i; o += `<clipPath id="${q}"><path clip-rule="evenodd" d="M${200 - a} 200a${a} ${a} 0 1 0 ${2 * a} 0a${a} ${a} 0 1 0 ${-2 * a} 0ZM${200 - b} 200a${b} ${b} 0 1 0 ${2 * b} 0a${b} ${b} 0 1 0 ${-2 * b} 0Z"/></clipPath>` + B(i, `<g clip-path="url(#${q})">${C(200, 200, a, i % 2 ? '#1d4a5c' : '#173c4c')}${ROT(s.r[i] * 360 / p.n, 200, 200, p.pic)}</g>` + C(200, 200, a, 'none', `stroke="${P.br}" stroke-width="3" pointer-events="none"`)); } return o + C(200, 200, 34, P.br) + (p.hub || ''); },
  tap(s, p, id) { id = +id; s.r[id] = (s.r[id] + 1) % p.n; const l = p.link && p.link[id]; if (l != null && l >= 0) s.r[l] = (s.r[l] + 1) % p.n; }, win: s => s.r.every(x => x === 0),
  gen: (r, lv) => { const n = 3 + (lv > 1), link = rng(n).map(i => lv && i < n - 1 ? i + 1 : -1); let from; do from = rng(n).map(() => r.n(8)); while (from.filter(x => x).length < n); return { n: 8, from, link, pic: STAR(r.p([P.yel, P.pink, P.cy, P.org])) }; }
};
const STAR = c => { let o = ''; o += PG('M200 10L236 164L200 200L164 164Z', c) + PG('M200 390L222 236L200 200L178 236Z', P.wht) + PG('M10 200L164 178L200 200L164 222Z', P.blu) + PG('M390 200L236 178L200 200L236 222Z', P.blu); o += LN('M90 90Q200 160 310 90', P.wht, 9) + LN('M70 300Q200 210 330 300', c, 9) + C(300, 300, 20, c) + C(98, 306, 15, P.wht) + C(100, 100, 18, c); return o; };
K.balance = { // choose weights that add up to the pan on the left
  how: ['Tap weights to put them on the right side. Make both sides equal.', 'Нажимай на гири, чтобы класть их направо. Уравняй обе стороны.'],
  init: p => ({ v: p.w.map(() => 0) }),
  draw(s, p) { const sum = p.w.reduce((a, w, i) => a + w * s.v[i], 0), d = Math.max(-14, Math.min(14, (sum - p.t) * 2.2)), n = p.w.length, w = 380 / Math.min(n, 4), rad = d * Math.PI / 180, yl = 90 - Math.sin(rad) * 130, yr = 90 + Math.sin(rad) * 130, pan = (x, y, t, f) => LN(`M${x} ${y}L${x - 46} ${y + 66}M${x} ${y}L${x + 46} ${y + 66}`, P.br2, 3) + PG(`M${x - 56} ${y + 66}h112q-14 30-56 30t-56-30Z`, P.br) + FACE(f, x, y + 40, 46) + TX(x, y + 80, t, 22, P.dk);
    return LN('M200 60V215M150 215H250', P.br, 8) + LN(`M70 ${yl}L330 ${yr}`, P.br, 8) + C(200, 90, 11, P.br) + pan(70, yl, p.hide ? '?' : p.t, p.icon || 'i:bag') + pan(330, yr, sum, sum ? 'i:drum' : ' ') + p.w.map((q, i) => { const x = 10 + (i % 4) * w, y = 232 + (i >> 2) * 82; return B(i, R(x + 4, y, w - 8, 74, s.v[i] ? P.br : P.cell, 10, `stroke="${P.br}" stroke-width="2"`) + (p.lab ? FACE(p.lab[i], x + w * .3, y + 37, 40, s.v[i] ? P.dk : P.ink) + TX(x + w * .74, y + 38, q, 24, s.v[i] ? P.dk : P.ink) : TX(x + w / 2, y + 38, q, 32, s.v[i] ? P.dk : P.ink))); }).join(''); },
  tap(s, p, id) { s.v[id] ^= 1; }, win: (s, p) => p.w.reduce((a, w, i) => a + w * s.v[i], 0) === p.t && (!p.use || s.v.filter(x => x).length === p.use),
  gen: (r, lv) => { const n = 6 + (lv > 0) * 2, w = r.sh(rng(19 + lv * 10)).slice(0, n).map(x => x + 2), k = 3 + (lv > 0); return { w, t: r.sh(w).slice(0, k).reduce((a, b) => a + b) }; }
};
K.jugs = {
  how: ['Tap a jug, then another jug to pour into it. You cannot measure in between.', 'Нажми на кувшин, потом на другой, чтобы перелить. Отмерить на глаз нельзя.'],
  init: p => ({ v: p.from.slice(), s: -1 }),
  draw(s, p) { const n = p.cap.length, w = 380 / n, M = Math.max(...p.cap); return TX(200, 26, tr(p.ask || ['Get exactly', 'Нужно ровно']) + ' ' + p.goal, 26, P.yel) + p.cap.map((c, i) => { const x = 10 + w * (i + .5), h = 60 + 210 * c / M, y = 350 - h, q = Math.min(48, w / 2 - 12), f = (h - 12) * s.v[i] / c; return B(i, R(x - w / 2 + 2, 60, w - 4, 332, 'transparent') + R(x - q, y, 2 * q, h, P.dk, 10, `stroke="${s.s === i ? P.yel : P.ink}" stroke-width="${s.s === i ? 6 : 3}"`) + R(x - q + 4, 346 - f, 2 * q - 8, f, p.col || P.blu, 6) + rng(c - 1).map(k => LN(`M${x - q + 4} ${346 - (h - 12) * (k + 1) / c}h10`, P.ink, 2)).join('') + TX(x, 374, `${s.v[i]} / ${c}`, 24)); }).join(''); },
  tap(s, p, id) { id = +id; if (s.s < 0) { if (s.v[id]) s.s = id; } else { if (s.s !== id) { const q = Math.min(s.v[s.s], p.cap[id] - s.v[id]); s.v[id] += q; s.v[s.s] -= q; } s.s = -1; } }, win: (s, p) => s.v.includes(p.goal),
  gen: (r, lv) => { const c = r.p([[[8, 5, 3], 4], [[10, 7, 3], 5], [[12, 7, 5], 6], [[9, 5, 4], 3], [[10, 6, 5], 8], [[12, 8, 5], 6], [[11, 6, 5], 8]]); return { cap: c[0], from: [c[0][0], 0, 0], goal: c[1], col: r.p([P.blu, P.vio, P.grn, P.red]) }; }
};
K.pipes = { // turn tiles until every pipe is joined to the source
  how: ['Tap a piece to turn it. Join every piece to the glowing one.', 'Нажми на деталь, чтобы повернуть её. Соедини все детали со светящейся.'],
  init: p => ({ r: p.from.slice() }),
  lit(s, p) { const n = p.n, m = i => { let v = p.t[i]; for (let k = 0; k < s.r[i]; k++) v = ((v << 1) | (v >> 3)) & 15; return v; }, on = new Set([p.src]), q = [p.src]; while (q.length) { const i = q.pop(), v = m(i), x = i % n, y = i / n | 0; D4.forEach(([a, b], d) => { if (!(v >> d & 1)) return; const X = x + a, Y = y + b, j = Y * n + X; if (X < 0 || Y < 0 || X >= n || Y >= n || on.has(j)) return; if (m(j) >> ((d + 2) % 4) & 1) { on.add(j); q.push(j); } }); } return { on, m }; },
  draw(s, p) { const g = GRID(p.n), { on, m } = this.lit(s, p), c = g.c, col = p.col || P.cy; return rng(p.n * p.n).map(i => { const X = g.cx(i), Y = g.cy(i), v = m(i), o = on.has(i); let d = ''; D4.forEach(([a, b], k) => { if (v >> k & 1) d += `M${X} ${Y}l${a * c / 2} ${b * c / 2}`; }); return B(i, R(g.x(i) + 1.5, g.y(i) + 1.5, c - 3, c - 3, P.cell, 6) + LN(d, P.dk, c * .34) + LN(d, o ? col : '#7c8f86', c * .2) + ([1, 2, 4, 8].includes(v) || i === p.src ? C(X, Y, c * .22, i === p.src ? P.yel : o ? col : '#7c8f86', `stroke="${P.dk}" stroke-width="3"`) : '')); }).join(''); },
  tap(s, p, id) { s.r[id] = (s.r[id] + 1) % 4; }, win(s, p) { return this.lit(s, p).on.size === p.n * p.n; }, sol: (s, p) => s.r.flatMap((r, i) => Array((4 - r) % 4).fill(String(i))),
  gen: (r, lv) => { const n = 4 + Math.min(2, lv), t = Array(n * n).fill(0), seen = new Set([0]), L = [0]; const src = (n * n) >> 1; seen.clear(); seen.add(src); L[0] = src; while (L.length) { const k = r() < .6 ? L.length - 1 : r.n(L.length), i = L[k], x = i % n, y = i / n | 0, o = r.sh([0, 1, 2, 3]).find(d => { const X = x + D4[d][0], Y = y + D4[d][1]; return X >= 0 && Y >= 0 && X < n && Y < n && !seen.has(Y * n + X); }); if (o == null) { L.splice(k, 1); continue; } const j = i + D4[o][0] + D4[o][1] * n; t[i] |= 1 << o; t[j] |= 1 << ((o + 2) % 4); seen.add(j); L.push(j); } return { n, t, src, from: t.map(() => r.n(4)) }; }
};
K.pack = { // fit every piece on the board. Pieces do not turn. The dot marks the square that lands where you tap
  how: ['Tap a piece, then a square. The dotted part lands there. Fill the whole tray.', 'Нажми на фигуру, потом на клетку. Туда встанет часть с точкой. Заполни весь поднос.'],
  init: p => ({ at: p.s.map(() => -1), s: -1 }),
  cells: (p, k, at) => p.s[k].map(([x, y]) => [x + at % p.w, y + (at / p.w | 0)]),
  draw(s, p) { const c = Math.min(48, 236 / p.h), x0 = 200 - c * p.w / 2, y0 = 8; let o = ''; for (let i = 0; i < p.w * p.h; i++) { const k = s.at.findIndex((a, k) => a >= 0 && this.cells(p, k, a).some(([x, y]) => y * p.w + x === i)); o += B('c' + i, R(x0 + (i % p.w) * c + 1, y0 + (i / p.w | 0) * c + 1, c - 2, c - 2, k < 0 ? (p.hole || []).includes(i) ? 'transparent' : P.cell : COL[k % 9], 5, k < 0 ? `stroke="${P.br2}" stroke-width="1"` : '')); }
    const n = p.s.length, cols = Math.min(4, Math.ceil(n / 2)), W = 384 / cols, y1 = y0 + c * p.h + 8, H = (396 - y1) / Math.ceil(n / cols); p.s.forEach((q, k) => { const x = 8 + (k % cols) * W, y = y1 + (k / cols | 0) * H, mx = Math.max(...q.map(a => a[0])) + 1, my = Math.max(...q.map(a => a[1])) + 1, mn = Math.min(0, ...q.map(a => a[0])), z = Math.min(22, (W - 14) / (mx - mn), (H - 14) / my); o += B('p' + k, R(x + 2, y + 2, W - 4, H - 4, s.s === k ? '#3a6b58' : P.bg2, 8, `stroke="${s.s === k ? P.yel : P.br2}" stroke-width="${s.s === k ? 4 : 1.5}"`) + `<g opacity="${s.at[k] >= 0 ? .2 : 1}">` + q.map(([a, b], j) => { const X = x + W / 2 + (a - mn - (mx - mn) / 2) * z, Y = y + H / 2 + (b - my / 2) * z; return R(X + .5, Y + .5, z - 1, z - 1, COL[k % 9], 3) + (j ? '' : C(X + z / 2, Y + z / 2, z * .22, P.dk)); }).join('') + '</g>'); }); return o; },
  tap(s, p, id) { const n = +id.slice(1); if (id[0] === 'p') { s.at[n] = -1; s.s = s.s === n ? -1 : n; return; } const k = s.at.findIndex((a, k) => a >= 0 && this.cells(p, k, a).some(([x, y]) => y * p.w + x === n)); if (s.s < 0) { if (k >= 0) { s.at[k] = -1; s.s = k; } return; } const q = this.cells(p, s.s, n), used = new Set(p.hole || []); s.at.forEach((a, j) => { if (a >= 0) this.cells(p, j, a).forEach(([x, y]) => used.add(y * p.w + x)); }); if (q.some(([x, y]) => x < 0 || y < 0 || x >= p.w || y >= p.h || used.has(y * p.w + x))) return 'bad'; s.at[s.s] = n; s.s = -1; },
  win: s => s.at.every(a => a >= 0), sol: (s, p) => p.a.flatMap((a, k) => ['p' + k, 'c' + a]),
  gen: (r, lv) => { const w = 5, h = 4 + (lv > 0), N = w * h; for (; ;) { const own = Array(N).fill(-1), S = []; while (own.includes(-1)) { const st = own.indexOf(-1), want = r.r(3, 5), c = [st]; own[st] = S.length; while (c.length < want) { const o = [...new Set(c.flatMap(i => N8(i, w, h)))].filter(i => own[i] < 0); if (!o.length) break; const q = r.p(o); own[q] = S.length; c.push(q); } S.push(c); } if (S.some(c => c.length < 3) || S.length > 7) continue; const ord = r.sh(S); return { w, h, a: ord.map(c => c[0]), s: ord.map(c => c.map(i => [i % w - c[0] % w, (i / w | 0) - (c[0] / w | 0)])) }; } }
};
K.wave = {
  how: ['Change the wave until it covers the pale one.', 'Меняй волну, пока она не совпадёт с бледной.'],
  init: () => ({ v: [1, 1, 0] }),
  draw(s, p) { const f = v => { let d = ''; for (let x = 0; x <= 360; x += 6) d += (x ? 'L' : 'M') + (20 + x) + ' ' + (110 - Math.sin(x / 360 * Math.PI * 2 * v[1] + v[2] * Math.PI / 3) * v[0] * 18).toFixed(1); return d; }; return R(12, 12, 376, 196, P.dk, 14) + LN(f(p.a), '#6d8a80', 14) + LN(f(s.v), P.yel, 5) + ['<path d="M0-40V40M-16-24L0-42L16-24M-16 24L0 42L16 24" stroke="#f5e9cd" stroke-width="9" fill="none"/>', '<path d="M-44 0q11-44 22 0t22 0t22 0t22 0" stroke="#f5e9cd" stroke-width="9" fill="none"/>', '<path d="M-42 0H42M-24-16L-44 0L-24 16M24-16L44 0L24 16" stroke="#f5e9cd" stroke-width="9" fill="none"/>'].map((ic, i) => { const x = 14 + i * 126; return FACE(ic, x + 60, 232, 34) + B('u' + i, R(x, 252, 120, 64, P.cell, 12) + TRI(x + 60, 287, 15, 0)) + B('d' + i, R(x, 324, 120, 64, P.cell, 12) + TRI(x + 60, 352, 15, 180)); }).join(''); },
  tap(s, p, id) { const i = +id[1], d = id[0] === 'u' ? 1 : -1; if (i === 2) s.v[2] = (s.v[2] + d + 6) % 6; else s.v[i] = Math.max(1, Math.min(5, s.v[i] + d)); }, win: (s, p) => eq(s.v, p.a),
  gen: r => ({ a: [r.r(2, 5), r.r(2, 5), r.n(6)] })
};
K.simon = { // repeat what the box plays, one note longer each round
  how: ['Watch, then repeat. Each round adds one more.', 'Смотри, затем повтори. Каждый раз добавляется ещё один.'],
  init: () => ({ n: 3, i: 0, show: 1 }), flash: (s, p) => s.show ? p.a.slice(0, s.n) : null,
  draw: (s, p) => rng(4).map(i => { const x = 40 + (i % 2) * 164, y = 24 + (i >> 1) * 164; return B(i, R(x, y, 156, 156, [P.red, P.blu, P.yel, P.grn][i], 26, `class="pad" stroke="${P.dk}" stroke-width="4"`) + FACE(p.f ? p.f[i] : ['i:sun', 'i:moon', 'i:star', 'i:leaf'][i], x + 78, y + 78, 84, P.dk)); }).join('') + rng(p.a.length).map(i => C(200 + (i - (p.a.length - 1) / 2) * 26, 374, 9, i < s.n - (s.show ? 1 : 0) - 0 && i < s.i ? P.grn : i < s.n ? P.br : P.dk)).join(''),
  tap(s, p, id) { s.show = 0; if (p.a[s.i] === +id) { s.i++; if (s.i === s.n && s.n < p.a.length) { s.n++; s.i = 0; s.show = 1; } } else { s.i = 0; s.show = 1; return 'bad'; } }, tone: (s, p, id) => +id * 2, win: (s, p) => s.i >= p.a.length,
  sol: (s, p) => { const o = []; for (let n = 3; n <= p.a.length; n++) o.push(...p.a.slice(0, n).map(String)); return o; }, gen: (r, lv) => ({ a: rng(5 + lv).map(() => r.n(4)) })
};
const GEARU = (f, l, d) => Math.min(11, 350 / (d.reduce((a, b) => a + b) * Math.cos(.6) + f + l));
K.gears = { // hang gears so each one touches the next. p.d gaps between pegs, p.f/p.l fixed first and last sizes, p.g loose gears
  how: ['Tap a gear, then a peg. Each gear must just touch the next one.', 'Нажми на шестерню, затем на штырь. Каждая должна касаться следующей.'],
  init: p => ({ at: p.peg.map(() => -1), s: -1 }),
  pos(p) { const u = p.u; let x = 0, y = 0; const o = [[0, 0]]; p.d.forEach((d, i) => { const a = (i % 2 ? -1 : 1) * p.ang; x += Math.cos(a) * d * u; y += Math.sin(a) * d * u; o.push([x, y]); }); const X = o.map(a => a[0]), Y = o.map(a => a[1]), mx = (Math.min(...X) + Math.max(...X)) / 2, my = (Math.min(...Y) + Math.max(...Y)) / 2; return o.map(([a, b]) => [a - mx + 200, b - my + 130]); },
  gear(x, y, r, c, id) { const n = Math.max(8, Math.round(r / 3.6)); let d = ''; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, q = i % 4 < 2 ? r + 3 : r - 4; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return PG(d + 'Z', c, `stroke="${P.dk}" stroke-width="1.5"`) + C(x, y, r * .28, P.dk); },
  draw(s, p) { const q = this.pos(p), n = p.g.length; let o = ''; const all = [p.f, ...s.at.map(k => k < 0 ? 0 : p.g[k]), p.l]; q.forEach(([x, y], i) => { const r = all[i], fix = i === 0 || i === q.length - 1; const inn = r ? this.gear(x, y, r * p.u, fix ? (i ? P.org : P.grn) : P.br) : C(x, y, 22, 'transparent') + C(x, y, 9, P.ink, `stroke="${P.dk}" stroke-width="3"`); o += fix ? inn : B('h' + (i - 1), inn); }); const w = 384 / n; return o + p.g.map((r, k) => { const x = 8 + w * k; return B('g' + k, R(x + 2, 282, w - 4, 110, s.s === k ? '#3a6b58' : P.bg2, 8, `stroke="${s.s === k ? P.yel : P.br2}" stroke-width="${s.s === k ? 4 : 1.5}"`) + `<g opacity="${s.at.includes(k) ? .2 : 1}">${this.gear(x + w / 2, 337, Math.min(r * p.u, w / 2 - 6), P.br)}${TX(x + w / 2, 337, r, 18, P.ink)}</g>`); }).join(''); },
  tap(s, p, id) { const k = +id.slice(1); if (id[0] === 'g') { s.at = s.at.map(a => a === k ? -1 : a); s.s = s.s === k ? -1 : k; } else if (s.s >= 0) { s.at[k] = s.s; s.s = -1; } else if (s.at[k] >= 0) { s.s = s.at[k]; s.at[k] = -1; } },
  win(s, p) { const a = [p.f, ...s.at.map(k => k < 0 ? -9 : p.g[k]), p.l]; return p.d.every((d, i) => a[i] + a[i + 1] === d); }, sol: (s, p) => p.a.flatMap((k, i) => ['g' + k, 'h' + i]),
  gen: (r, lv) => { const n = 3 + (lv > 0), sz = r.sh([2, 3, 4, 5, 6, 7]).slice(0, n), f = r.r(2, 5), l = r.r(2, 5), c = [f, ...sz, l], ex = [2, 3, 4, 5, 6, 7].filter(x => !sz.includes(x)).slice(0, 1), g = r.sh([...sz, ...ex]); return { f, l, g, peg: sz, a: sz.map(x => g.indexOf(x)), d: c.slice(1).map((x, i) => x + c[i]), u: GEARU(f, l, c.slice(1).map((x, i) => x + c[i])), ang: .6 }; }
};
