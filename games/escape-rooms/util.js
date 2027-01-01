'use strict';
// Shared helpers: language, seeded randomness and the small SVG drawing kit every puzzle uses.
const LANG = { i: 0 }, tr = a => Array.isArray(a) ? a[LANG.i] ?? a[0] : a;
function RNG(seed) {
  let a = 2166136261 >>> 0; for (const c of String(seed)) { a ^= c.charCodeAt(0); a = Math.imul(a, 16777619); } a >>>= 0;
  const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.n = n => Math.floor(r() * n); r.r = (lo, hi) => lo + r.n(hi - lo + 1); r.p = x => x[r.n(x.length)];
  r.sh = x => { const b = x.slice(); for (let i = b.length - 1; i > 0; i--) { const j = r.n(i + 1);[b[i], b[j]] = [b[j], b[i]]; } return b; };
  return r;
}
ICON.star = 'M256 40L318 186L476 199L356 303L393 457L256 374L119 457L156 303L36 199L194 186Z';
ICON.butterfly = 'M246 210C215 110 110 50 50 78C10 100 28 220 92 262C60 300 70 390 130 410C190 425 232 350 246 290V400H266V290C280 350 322 425 382 410C442 390 452 300 420 262C484 220 502 100 462 78C402 50 297 110 266 210L300 92L286 86L256 180L226 86L212 92Z';
const P = { ink: '#f5e9cd', dim: '#a9b8a6', bg: '#16382f', bg2: '#0e2822', cell: '#1f4a3e', br: '#dba545', br2: '#8f6524', dk: '#081813', red: '#df5a45', blu: '#4590d8', grn: '#5cb574', yel: '#f3c53f', vio: '#a676dc', wht: '#f7f2e4', org: '#ee8f3f', cy: '#4cc3bd', pink: '#ee8fae', brn: '#8a5a36', paper: '#efe2c2', pink2: '#b0657f' };
const COL = [P.red, P.blu, P.yel, P.grn, P.vio, P.org, P.cy, P.wht, P.pink];
// Light on every piece: the flat colours become brass, enamel and glass. The colours themselves stay the same.
const mixC = (h, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('');
const LIT = Object.fromEntries(Object.entries(P).map(([k, c]) => [c, k])), lit = (f, q) => LIT[f] ? `url(#${q}${LIT[f]})` : f;
const DEFS = Object.entries(P).map(([k, c]) => { const m = k === 'br' ? [.62, .12, -.28, .22] : k === 'cell' || k === 'bg' ? [.24, .05, -.16, -.24] : k === 'dk' ? [-.4, 0, .06, .1] : k === 'paper' || k === 'wht' || k === 'ink' ? [.5, 0, -.05, -.12] : [.38, .06, -.12, -.24], s = [0, k === 'cell' || k === 'bg' ? .06 : .3, .74, 1].map((o, i) => `<stop offset="${o}" stop-color="${mixC(c, m[i])}"/>`).join(''); return `<linearGradient id="l${k}" x1="0" y1="0" x2=".15" y2="1">${s}</linearGradient><radialGradient id="r${k}" cx=".36" cy=".28" r=".8">${s}</radialGradient>`; }).join('');
const R = (x, y, w, h, f, r = 6, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${w > 9 && h > 9 ? lit(f, 'l') : f}" ${e}/>`;
const C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${r > 6 ? lit(f, 'r') : f}" ${e}/>`;
const LN = (d, c = P.br, w = 4, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const PG = (d, f, e = '') => `<path d="${d}" fill="${lit(f, 'l')}" ${e}/>`;
const TX = (x, y, t, s = 24, f = P.ink, e = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" dominant-baseline="central" font-family="Jost,Avenir Next,sans-serif" font-weight="600" ${e}>${t}</text>`;
const IC = (n, x, y, s, f = P.ink, e = '') => { if (n.startsWith('i:')) n = n.slice(2); if (!ICON[n]) throw new Error('no icon ' + n); return `<g transform="translate(${x - s / 2} ${y - s / 2}) scale(${s / 512})" ${e}><path fill="${f}" d="${ICON[n]}"/></g>`; };
const B = (id, inner, e = '') => `<g data-t="${id}" ${e}>${inner}</g>`; // something the player can tap
// A "face" is anything small shown on a wheel, tile or button: '7', 'i:sun', '#df5a45', 'i:sun:#df5a45', or raw svg around 0,0 written as '<...'
const FACE = (f, x, y, s, col = P.ink) => { f = String(tr(f)); if (f[0] === '<') return `<g transform="translate(${x} ${y}) scale(${s / 100})">${f}</g>`; if (f[0] === '#') return C(x, y, s * .42, f, `stroke="${P.dk}" stroke-width="2"`); if (f.startsWith('i:')) { const [, n, c] = f.split(':'); return IC(n, x, y, s, c || col); } return TX(x, y + s * .04, f, s * (f.length > 2 ? 1.5 / f.length : .78), col); };
const BTN = (id, x, y, w, h, t, on, s = 24) => B(id, R(x, y, w, h, on ? P.br : P.cell, 10, `stroke="${P.br}" stroke-width="2"`) + FACE(t, x + w / 2, y + h / 2, s * 1.3, on ? P.dk : P.ink));
const TRI = (x, y, s, a, f = P.br) => `<path d="M0 ${-s}L${s * .95} ${s * .7}H${-s * .95}Z" transform="translate(${x} ${y}) rotate(${a})" fill="${f}"/>`;
const ROT = (a, x, y, inner) => `<g transform="rotate(${a} ${x} ${y})">${inner}</g>`;
const rng = n => [...Array(n).keys()], eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const N8 = (i, w, h = w) => { const x = i % w, y = i / w | 0, o = []; for (const [a, b] of D4) if (x + a >= 0 && x + a < w && y + b >= 0 && y + b < h) o.push(i + a + b * w); return o; }; // the 4 side neighbours

document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEFS}</defs></svg>`);
