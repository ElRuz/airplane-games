'use strict';
// Turns the numbers in geo.js into land: which zone covers a point of a tile, and how far the point is from water and forest.
// Everything here is for the unturned tile, x and y from 0 to 1.
const Shape = (() => {
  const T = typeof TILES !== 'undefined' ? TILES : require('./tiles.js'), HW = .062, MID = [[.5, 0], [1, .5], [.5, 1], [0, .5]], IN = [[0, 1], [-1, 0], [0, -1], [1, 0]];
  const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
  const bez = (a, b, c, d, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
  // g: {lk:[[x,y,r]], rv:{zone:[ctrl, wiggle] or [x,y,ctrl]}, fo:{zone:[depth, corner, strips]}}
  function build(t, g) {
    const [Z, S] = T[t], P = { rivers: [], lakes: [], forests: [] }; let li = 0; const lakeAt = {}; Z.forEach((z, i) => { if (z.k === 'L') { lakeAt[i] = g.lk[li++]; P.lakes.push([i, ...lakeAt[i]]); } });
    Z.forEach((z, i) => {
      if (z.k === 'R') { const sd = [0, 1, 2, 3].filter(d => S[d].includes(i)), q = g.rv[i], from = d => [MID[d], [MID[d][0] + IN[d][0] * q[0], MID[d][1] + IN[d][1] * q[0]]]; let L;
        if (sd.length === 2) { const [a, b] = from(sd[0]), [e, f] = from(sd[1]), w = q[1]; let m = [(b[0] + f[0]) / 2 + (q[2] || 0), (b[1] + f[1]) / 2 + (q[3] || 0)]; const n = [f[1] - b[1], b[0] - f[0]]; L = bez(a, b, [m[0] + n[0] * w, m[1] + n[1] * w], m).concat(bez(m, [m[0] - n[0] * w, m[1] - n[1] * w], f, e).slice(1)); }
        else { const [a, b] = from(sd[0]), e = z.l !== undefined ? lakeAt[z.l] : [q[1], q[2]]; L = bez(a, b, [(b[0] + e[0]) / 2, (b[1] + e[1]) / 2], [e[0], e[1]]); } P.rivers.push([i, L]); }
      if (z.k === 'F') P.forests.push([i, [0, 1, 2, 3].filter(d => S[d].includes(i)), g.fo[i]]);
    }); return P;
  }
  const water = (P, x, y) => { let v = 9, w = -1; for (const [i, L] of P.rivers) { let m = 9; for (let k = 1; k < L.length; k++) m = Math.min(m, seg(x, y, L[k - 1], L[k])); m -= HW; if (m < v) { v = m; w = i; } } for (const [i, a, b, r] of P.lakes) { const n = Math.atan2(y - b, x - a), m = Math.hypot(x - a, y - b) - r * (1 + .09 * Math.sin(n * 3 + a * 40) + .05 * Math.sin(n * 5 + b * 60)); if (m < 0 || m < v) { if (m < 0) return [m, i]; v = m; w = i; } } return [v, w]; };
  const inward = (d, x, y) => d === 0 ? [y, x] : d === 1 ? [1 - x, y] : d === 2 ? [1 - y, x] : [x, y];
  function forest(P, x, y) { let v = 9, w = -1, v2 = 9; // two forests of one tile always keep a gap of grass between them
    for (const [i, sd, [dep, cor, strips]] of P.forests) { let m = 9; for (const d of sd) { const [n, t] = inward(d, x, y); m = Math.min(m, n - dep * Math.pow(Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, t)))), .55)); }
      for (let a = 0; a < sd.length; a++) for (let b = a + 1; b < sd.length; b++) { const u = inward(sd[a], x, y)[0], q = inward(sd[b], x, y)[0]; if ((sd[b] - sd[a]) % 2) m = Math.min(m, (u + q - cor) * .7); else { const o = sd[a] ? y : x, l = sd[a] ? x : y; m = Math.min(m, Math.abs(o - .5) - cor * .28 * (1 + .25 * Math.cos(l * 6.28))); } }
      for (const s of strips || []) m = Math.min(m, seg(x, y, [s[0], s[1]], [s[2], s[3]]) - s[4]); if (m < v) { v2 = v; v = m; w = i; } else if (m < v2) v2 = m; } return [Math.max(v, .05 - (v2 - v)), w]; }
  // label map, n by n points: zone number, or -1 for open grass
  function raw(P, n) { const R = new Int8Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) / n, y = (j + .5) / n, w = water(P, x, y), f = w[0] < 0 ? null : forest(P, x, y); R[j * n + i] = w[0] < 0 ? w[1] : f[0] < 0 ? f[1] : -1; } return R; }
  // gives every open point its meadow. Returns null when the drawing would not match the rules data
  function label(t, P, n) {
    const [Z, S] = T[t], R = raw(P, n), Q = [], h = n >> 1, q1 = n >> 2, q3 = n - 1 - q1, pt = (d, k) => d === 0 ? k : d === 1 ? k * n + n - 1 : d === 2 ? (n - 1) * n + n - 1 - k : (n - 1 - k) * n; let bad = 0, pocket = 0; const mark = new Map();
    for (let d = 0; d < 4; d++) { const s = S[d]; if (s.length === 3) { mark.set(pt(d, q1), s[0]); mark.set(pt(d, q3), s[2]); } else if (Z[s[0]].k === 'M') for (const k of [2, q1, h, q3, n - 3]) mark.set(pt(d, k), s[0]); }
    const comp = new Int16Array(n * n), info = []; for (let a = 0; a < n * n; a++) { if (R[a] !== -1 || comp[a]) continue; const id = info.length + 1, c = { z: -1, n: 0 }; info.push(c); Q.push(a); comp[a] = id; while (Q.length) { const b = Q.pop(), x = b % n, y = b / n | 0; c.n++; const m = mark.get(b); if (m !== undefined) { if (c.z >= 0 && c.z !== m) bad++; c.z = m; } for (const e of [x && b - 1, x < n - 1 && b + 1, y && b - n, y < n - 1 && b + n]) if (e !== false && e !== 0 || (e === 0 && (b === 1 || b === n))) if (R[e] === -1 && !comp[e]) { comp[e] = id; Q.push(e); } } }
    const parts = {}; for (const c of info) if (c.z >= 0) parts[c.z] = (parts[c.z] || 0) + 1; else pocket += c.n; let miss = 0, split = 0; Z.forEach((z, i) => { if (z.k === 'M') { if (!parts[i]) miss++; else if (parts[i] > 1) split++; } }); const fz = Z.findIndex(z => z.k === 'F');
    for (let a = 0; a < n * n; a++) if (R[a] === -1) { const c = info[comp[a] - 1]; R[a] = c.z >= 0 ? c.z : -2; }
    // two different zones of one kind must not touch
    let touch = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n - 1; x++) for (const [a, b] of [[y * n + x, y * n + x + 1], [x * n + y, x * n + n + y]]) { const u = R[a], v = R[b]; if (u >= 0 && v >= 0 && u !== v && Z[u].k === Z[v].k && !(Z[u].l !== undefined && Z[u].l === Z[v].l)) { const cx = Math.min(a % n, n - 1 - a % n), cy = Math.min(a / n | 0, n - 1 - (a / n | 0)); if (cx > n * .06 || cy > n * .06) touch++; } }
    return { R, bad, miss, split, pocket: pocket / n / n, touch, fz };
  }
  return { build, water, forest, label, HW };
})();
if (typeof module !== 'undefined') module.exports = Shape;
