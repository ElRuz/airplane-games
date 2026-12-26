'use strict';
// The land of each unturned tile: which zone covers a point (x and y from 0 to 1), and how far that point is from a road or a city.
const Shape = (() => {
  const T = typeof TILES !== 'undefined' ? TILES : require('./tiles.js').TILES, HW = .05, MID = [[.5, 0], [1, .5], [.5, 1], [0, .5]], IN = [[0, 1], [-1, 0], [0, -1], [1, 0]];
  const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
  const bez = (a, b, c, d, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
  const cache = new Map();
  function build(t) {
    if (cache.has(t)) return cache.get(t); const [Z, S] = T[t], sides = i => [0, 1, 2, 3].filter(d => S[d].includes(i)), P = { roads: [], cities: [], abbey: null, hub: null, gate: null }, roads = Z.map((z, i) => z.k === 'R' ? i : -1).filter(i => i >= 0), city = Z.some(z => z.k === 'C'), ab = Z.findIndex(z => z.k === 'B');
    if (ab >= 0) P.abbey = [ab, .5, .45, .185]; if (roads.length > 2) P.hub = city ? [.5, .6] : [.5, .5];
    Z.forEach((z, i) => { const sd = sides(i); if (z.k === 'C') P.cities.push([i, sd]); if (z.k !== 'R') return; const f = (d, q) => [MID[d], [MID[d][0] + IN[d][0] * q, MID[d][1] + IN[d][1] * q]];
      if (sd.length === 2) { const turn = (sd[1] - sd[0]) % 2, [a, b] = f(sd[0], turn ? .24 : .34), [e, g] = f(sd[1], turn ? .24 : .34); if (!turn) { const w = city ? [0, .11] : [.07, 0]; b[0] += w[0]; b[1] += w[1]; g[0] += city ? 0 : -w[0]; g[1] += city ? w[1] : 0; } P.roads.push([i, bez(a, b, g, e)]); }
      else { const e = P.hub || (P.abbey ? [.5, .6] : [.5, .66]), [a, b] = f(sd[0], .2); if (!P.hub && !P.abbey) P.gate = [.5, .66]; P.roads.push([i, bez(a, b, [(b[0] + e[0]) / 2, (b[1] + e[1]) / 2], e)]); } });
    cache.set(t, P); return P;
  }
  const inward = (d, x, y) => d === 0 ? [y, x] : d === 1 ? [1 - x, y] : d === 2 ? [1 - y, x] : [x, y], bow = (t, h) => h * Math.pow(Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, t)))), .55);
  function one(sd, x, y) { let m = 9; if (sd.length === 4) return -1; if (sd.length === 3) { const [n, t] = inward([0, 1, 2, 3].find(d => !sd.includes(d)), x, y); return bow(t, .35) - n; }
    for (const d of sd) { const [n, t] = inward(d, x, y); m = Math.min(m, n - bow(t, .25)); } if (sd.length === 2) { const u = inward(sd[0], x, y)[0], q = inward(sd[1], x, y)[0]; if ((sd[1] - sd[0]) % 2) m = Math.min(m, (Math.hypot(u, q) - .8) * .9); else { const o = sd[0] ? y : x, l = sd[0] ? x : y; m = Math.min(m, Math.abs(o - .5) - .5 + bow(l, .25)); } } return m; }
  function city(P, x, y) { let v = 9, w = -1, v2 = 9; for (const [i, sd] of P.cities) { const m = one(sd, x, y); if (m < v) { v2 = v; v = m; w = i; } else if (m < v2) v2 = m; } return [Math.max(v, .035 - (v2 - v)), w]; } // two cities of one tile keep a strip of grass between them
  function road(P, x, y) { let v = 9, w = -1; for (const [i, L] of P.roads) for (let k = 1; k < L.length; k++) { const m = seg(x, y, L[k - 1], L[k]) - HW; if (m < v) { v = m; w = i; } } return [v, w]; }
  const abbey = (P, x, y) => P.abbey ? Math.hypot(x - P.abbey[1], y - P.abbey[2]) - P.abbey[3] : 9;
  // zone of every point, n by n. bad, miss, split: the drawing does not match the rules data. touch: which city zones each field touches in the picture
  function label(t, n) {
    const P = build(t), [Z, S] = T[t], R = new Int8Array(n * n), pt = (d, k) => d === 0 ? k : d === 1 ? k * n + n - 1 : d === 2 ? (n - 1) * n + n - 1 - k : (n - 1 - k) * n, mark = new Map(), q = n >> 2; let bad = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) / n, y = (j + .5) / n, c = city(P, x, y), r = road(P, x, y); R[j * n + i] = abbey(P, x, y) < 0 ? P.abbey[0] : c[0] < 0 ? c[1] : r[0] < 0 ? r[1] : -1; }
    for (let d = 0; d < 4; d++) { const s = S[d]; if (s.length === 3) { mark.set(pt(d, q), s[0]); mark.set(pt(d, n - 1 - q), s[2]); if (R[pt(d, n >> 1)] !== s[1]) bad++; } else for (const k of [q, n >> 1, n - 1 - q]) if (Z[s[0]].k === 'F') mark.set(pt(d, k), s[0]); else if (R[pt(d, k)] !== s[0]) bad++; }
    const comp = new Int16Array(n * n), info = [], next = b => { const x = b % n, y = b / n | 0, o = []; if (x) o.push(b - 1); if (x < n - 1) o.push(b + 1); if (y) o.push(b - n); if (y < n - 1) o.push(b + n); return o; };
    for (let a = 0; a < n * n; a++) { if (R[a] !== -1 || comp[a]) continue; const id = info.length + 1, c = { z: -1, n: 0 }, B = [a]; info.push(c); comp[a] = id; while (B.length) { const b = B.pop(), m = mark.get(b); c.n++; if (m !== undefined) { if (c.z >= 0 && c.z !== m) bad++; c.z = m; } for (const e of next(b)) if (R[e] === -1 && !comp[e]) { comp[e] = id; B.push(e); } } }
    let pocket = 0; const parts = {}; info.forEach(c => { if (c.z < 0) pocket += c.n; else if (c.n > n * n * .004) parts[c.z] = (parts[c.z] || 0) + 1; }); for (let a = 0; a < n * n; a++) if (R[a] === -1) { const c = info[comp[a] - 1]; R[a] = c.z >= 0 ? c.z : -2; }
    const touch = Z.map(() => new Set()); for (let a = 0; a < n * n; a++) if (R[a] >= 0 && Z[R[a]].k === 'F') for (const e of next(a)) if (R[e] >= 0 && Z[R[e]].k === 'C') { const x = a % n, y = a / n | 0; if (Math.min(x, n - 1 - x) > n * .07 || Math.min(y, n - 1 - y) > n * .07) touch[R[a]].add(R[e]); }
    return { R, bad, miss: Z.filter((z, i) => z.k === 'F' && !parts[i]).length, split: Object.values(parts).filter(v => v > 1).length, pocket: pocket / n / n, touch };
  }
  // the roomiest point of a zone
  const spotsOf = new Map(); function room(t, z) { const k = t * 10 + z; if (spotsOf.has(k)) return spotsOf.get(k); const n = 48, R = label(t, n).R, E = []; for (let a = 0; a < n * n; a++) if (R[a] !== z) E.push([a % n, a / n | 0]); let b = -1, at = [.5, .5]; for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { if (R[y * n + x] !== z) continue; let m = Math.min(x + 1, y + 1, n - x, n - y); for (const [u, v] of E) { const d = Math.hypot(u - x, v - y); if (d < m) m = d; if (m <= b) break; } if (m > b) { b = m; at = [(x + .5) / n, (y + .5) / n]; } } at = [...at, b / n]; spotsOf.set(k, at); return at; }
  return { build, city, road, abbey, label, room, HW };
})();
if (typeof module !== 'undefined') module.exports = Shape;
