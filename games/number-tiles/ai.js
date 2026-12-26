'use strict';
// The computer player, also used for hints. It only sees its own rack and the table.
// think() is a generator, so the screen can keep moving: call next() until done, value = {sets:[[ids]], rack} or null when it should draw.
if (typeof require !== 'undefined' && typeof Rules === 'undefined') globalThis.Rules = require('./rules.js');
const AI = (() => {
  const { solve, check } = Rules;
  const kind = t => t.j || t.c * 13 + t.n, plain = k => typeof k === 'string' ? { j: k } : { c: Math.floor((k - 1) / 13), n: (k - 1) % 13 + 1 };
  // every useful set that can be made from a pile, as lists of tile kinds
  function patterns(T, ids) {
    const n = {}; for (const i of ids) { const k = kind(T[i]); n[k] = (n[k] || 0) + 1; } const J = n.J || 0, out = new Map();
    const add = a => { const c = {}; for (const k of a) { c[k] = (c[k] || 0) + 1; if (c[k] > (n[k] || 0)) return; } const id = a.slice().sort().join(); if (!out.has(id) && solve(a.map(plain))) out.set(id, a); };
    const wild = (a, i = 0, left = J) => { for (; i < a.length; i++) { if (left > 0) { const b = a.slice(); b[i] = 'J'; wild(b, i + 1, left - 1); } if (typeof a[i] === 'number' && !n[a[i]]) return; } add(a); };
    for (let v = 1; v < 14; v++) for (let m = 0; m < 16; m++) { const a = []; for (let c = 0; c < 4; c++) if (m >> c & 1) a.push(c * 13 + v); if (a.length > 2) wild(a); if (n.D && a.length < 3 && a.length) { wild([...a, 'D']); if (J && a.length === 1) wild([...a, 'J', 'D']); } }
    for (let c = 0; c < 4; c++) for (let s = 1; s < 12; s++) for (let L = 3; L < 6 && s + L < 15; L++) {
      const a = Array.from({ length: L }, (_, i) => c * 13 + s + i); wild(a); if (n.D && L > 3) for (let i = 0; i + 1 < L; i++) wild([...a.slice(0, i), 'D', ...a.slice(i + 2)]);
      if (n.C) for (let i = 0; i < L; i++) for (let d = 0; d < 4; d++) if (d !== c) wild(a.map((k, x) => x < i ? k : x === i ? 'C' : d * 13 + s + x));
    }
    if (n.M) { const two = k => n[k] > 1 || (n[k] && J); for (let c = 0; c < 4; c++) for (let s = 1; s < 14; s++) for (let L = 1; L < 4 && s + L < 15; L++) { const a = Array.from({ length: L }, (_, i) => c * 13 + s + i); if (a.every(two)) wild([...a, 'M', ...a]); }
      for (let v = 1; v < 14; v++) for (let m = 1; m < 16; m++) { const a = []; for (let c = 0; c < 4; c++) if (m >> c & 1) a.push(c * 13 + v); if (a.length > 1 && a.every(two)) wild([...a, 'M', ...a]); } }
    return [...out.values()];
  }
  const worth = (T, i) => T[i].j ? -1.6 : 1 + T[i].n * .02;
  // Covers every tile of `must` and as many of `may` as it can. Gives up after `limit` steps.
  function cover(T, must, may, limit) {
    const ids = [...must, ...may], pats = patterns(T, ids), m = {}, o = {}, val = {}; for (const i of must) m[kind(T[i])] = (m[kind(T[i])] || 0) + 1; for (const i of may) { const k = kind(T[i]); o[k] = (o[k] || 0) + 1; val[k] = worth(T, i); }
    const by = {}; pats.forEach((p, i) => { for (const k of new Set(p)) (by[k] = by[k] || []).push(i); }); let best = null, steps = 0, left = must.length; const cur = [];
    const take = p => { const done = []; let v = 0; for (const k of p) { if (m[k]) { m[k]--; left--; done.push([m, k, 0]); } else if (o[k]) { o[k]--; v += val[k]; done.push([o, k, 0]); } else { back(done); return null; } } return { done, v }; }, back = d => { for (const [w, k] of d) { w[k]++; if (w === m) left++; } };
    const fits = p => { const c = {}; for (const k of p) { c[k] = (c[k] || 0) + 1; if (c[k] > (m[k] || 0) + (o[k] || 0)) return false; } return true; };
    (function go(v, from) {
      if (++steps > limit) return; if (left) { let pick = null, n = 1e9; for (const k in m) if (m[k]) { const L = (by[k] || []).filter(i => fits(pats[i])); if (L.length < n) { n = L.length; pick = L; if (!n) return; } } for (const i of pick) { const t = take(pats[i]); if (!t) continue; cur.push(pats[i]); go(v + t.v, 0); cur.pop(); back(t.done); } return; }
      if (!best || v > best.v + 1e-9) best = { v, list: cur.slice() }; for (let i = from; i < pats.length; i++) { if (!fits(pats[i])) continue; const t = take(pats[i]); cur.push(pats[i]); go(v + t.v, i); cur.pop(); back(t.done); }
    })(0, 0);
    if (!best) return null; const pool = {}; for (const i of ids) (pool[kind(T[i])] = pool[kind(T[i])] || []).push(i); return { v: best.v, sets: best.list.map(p => p.map(k => pool[k].shift())) }; // table tiles first, they stand first in ids
  }
  const good = (T, s) => solve(s.map(i => T[i]));
  function join(T, sets) { for (let a = 0; a < sets.length; a++) for (let b = a + 1; b < sets.length; b++) { const u = [...sets[a], ...sets[b]]; if (good(T, u)) { sets[a] = u; sets.splice(b, 1); return join(T, sets); } } return sets; }
  // The first move: the cheapest-to-hold way to lay 30 or more from the rack alone
  function opening(T, rack) {
    const pats = patterns(T, rack), n = {}; for (const i of rack) { const k = kind(T[i]); n[k] = (n[k] || 0) + 1; } let best = null, steps = 0; const pool = () => { const p = {}; for (const i of rack) (p[kind(T[i])] = p[kind(T[i])] || []).push(i); return p; }, cur = [], sc = pats.map(p => solve(p.map(plain)).score);
    (function go(from, sum, v) { if (++steps > 20000) return; if (sum >= 30 && (!best || v > best.v)) best = { v, list: cur.slice() }; for (let i = from; i < pats.length; i++) { const c = {}; if (!pats[i].every(k => (c[k] = (c[k] || 0) + 1) <= n[k])) continue; pats[i].forEach(k => n[k]--); cur.push(pats[i]); go(i, sum + sc[i], v + pats[i].reduce((a, k) => a + (typeof k === 'string' ? -1.6 : 1), 0)); cur.pop(); pats[i].forEach(k => n[k]++); } })(0, 0, 0);
    if (!best) return null; const p = pool(); return best.list.map(q => q.map(k => p[k].shift()));
  }
  // level 0 adds only to one set at a time and never takes sets apart, 1 rebuilds up to two sets, 2 up to three
  function* think(T, a, level, ms = 1500) {
    if (!a.open) { const o = opening(T, a.rack); if (!o) return null; const used = new Set(o.flat()); return { sets: [...a.sets.map(s => s.slice()), ...join(T, o)], rack: a.rack.filter(i => !used.has(i)) }; }
    let sets = a.sets.map(s => s.slice()), rack = a.rack.slice(), t0 = Date.now(), any = false;
    const attempt = (pick, limit) => {
      const must = pick.flatMap(i => sets[i]), near = rack; const r = cover(T, must, near, limit); if (!r) return false; const u = new Set(r.sets.flat()), gone = rack.filter(i => u.has(i)); if (!gone.length) return false; const rest = rack.filter(i => !u.has(i)); if (r.v <= 0 && rest.length) return false;
      const next = [...sets.filter((_, i) => !pick.includes(i)), ...join(T, r.sets)]; if (!check(T, a, next, rest).ok) return false; sets = next; rack = rest; return any = true;
    };
    outer: while (rack.length) {
      if (attempt([], 3000)) { yield; continue; } const n = sets.length;
      for (let i = 0; i < n; i++) { const before = sets[i]; if (level === 0) { let hit = false; for (const q of rack) if (!T[q].j || rack.length === 1) { const u = [...before, q]; if (good(T, u)) { const nx = sets.map((s, k) => k === i ? u : s), rs = rack.filter(x => x !== q); if (check(T, a, nx, rs).ok) { sets = nx; rack = rs; any = hit = true; break; } } } if (hit) continue outer; } else if (attempt([i], 1200)) continue outer; if (i % 3 === 2) yield; }
      if (level > 0) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (Date.now() - t0 > ms) break outer; if (attempt([i, j], 500)) { yield; continue outer; } yield; }
      if (level > 1) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) { if (Date.now() - t0 > ms) break outer; if (attempt([i, j, k], 300)) { yield; continue outer; } yield; }
      break;
    }
    return any ? { sets, rack } : null;
  }
  const run = (T, a, level, ms) => { const g = think(T, a, level, ms); let r; do r = g.next(); while (!r.done); return r.value; };
  return { think, run };
})();
if (typeof module !== 'undefined') module.exports = AI;
