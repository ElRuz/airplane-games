'use strict';
// Rules of the game with no drawing in it, so node can test it. Source: publisher's rulebooks, classic and four-joker edition.
// A tile is {n:1..13,c:0..3} or {j:'J'|'D'|'C'|'M'} (joker, double, colour change, mirror). A tile's id is its place in the deck list.
const Rules = (() => {
  const deck = ed => { const T = []; for (let k = 0; k < 2; k++) for (let c = 0; c < 4; c++) for (let n = 1; n <= 13; n++) T.push({ n, c }); for (const j of ed === 'twist' ? 'JJDDCCMM' : 'JJ') T.push({ j }); return T; };
  const code = t => t.j || t.c * 13 + t.n, cache = new Map();
  // Is this pile of tiles a legal set? Returns {kind, order, val, score}: order = the tiles as they lie, val = what each one stands for.
  function solve(ts) {
    if (ts.length < 3) return null; const at = ts.map((t, i) => i).sort((a, b) => { const x = String(code(ts[a])), y = String(code(ts[b])); return x < y ? -1 : x > y ? 1 : 0; }), k = at.map(i => code(ts[i])).join();
    let r = cache.get(k); if (r === undefined) { r = work(at.map(i => ts[i])); if (cache.size > 60000) cache.clear(); cache.set(k, r); }
    return r && { kind: r.kind, val: r.val, score: r.score, order: r.order.map(i => at[i]) };
  }
  function work(ts) {
    const N = [], S = { J: [], D: [], C: [], M: [] }; ts.forEach((t, i) => t.j ? S[t.j].push(i) : N.push(i));
    if (S.M.length > 1) return null; if (S.M.length) return mirror(ts, N, S); const g = group(ts, N, S), r = run(ts, N, S); return !g ? r : !r ? g : r.score > g.score ? r : g;
  }
  function group(ts, N, S) {
    if (!N.length || S.C.length) return null; const n = ts[N[0]].n, seen = new Set(); for (const i of N) { if (ts[i].n !== n || seen.has(ts[i].c)) return null; seen.add(ts[i].c); }
    const slots = N.length + S.J.length + 2 * S.D.length; if (slots > 4) return null; const order = [...N].sort((a, b) => ts[a].c - ts[b].c).concat(S.J, S.D); return { kind: 'group', order, val: order.map(i => ts[i].j === 'D' ? [n, n] : [n]), score: n * slots };
  }
  // Walks up the numbers. Every number is filled by its own tile, or by a joker when there is none.
  function run(ts, N, S) {
    N = [...N].sort((a, b) => ts[a].n - ts[b].n); for (let i = 1; i < N.length; i++) if (ts[N[i]].n === ts[N[i - 1]].n) return null;
    const L = N.length + S.J.length + S.C.length + 2 * S.D.length; if (L > 13) return null; const lo = N.length ? ts[N[0]].n : 13, hi = N.length ? ts[N[N.length - 1]].n : 1;
    for (let s = Math.min(lo, 14 - L); s >= 1 && s + L - 1 >= hi; s--) {
      const use = { J: 0, D: 0, C: 0 }, out = []; const by = {}; for (const i of N) by[ts[i].n] = i;
      // col = colour of the stretch we are in, not = colour it must differ from
      const go = (v, col, not) => {
        if (v === s + L) return use.J === S.J.length && use.D === S.D.length && use.C === S.C.length; const i = by[v];
        if (i !== undefined) { const c = ts[i].c; if (col !== null ? c !== col : c === not) return false; out.push([i, [v]]); if (go(v + 1, c, null)) return true; out.pop(); return false; }
        if (use.C < S.C.length) { out.push([S.C[use.C++], [v]]); if (go(v + 1, null, col)) return true; out.pop(); use.C--; }
        if (use.J < S.J.length) { out.push([S.J[use.J++], [v]]); if (go(v + 1, col, not)) return true; out.pop(); use.J--; }
        if (use.D < S.D.length && v + 1 < s + L && by[v + 1] === undefined) { out.push([S.D[use.D++], [v, v + 1]]); if (go(v + 2, col, not)) return true; out.pop(); use.D--; }
        return false;
      };
      if (go(s, null, null)) return { kind: 'run', order: out.map(o => o[0]), val: out.map(o => o[1]), score: L * (2 * s + L - 1) / 2 };
    }
    return null;
  }
  // Both sides of a mirror joker show the same tiles. A side is part of a run or part of a group; the mirror itself counts 0.
  function mirror(ts, N, S) {
    const slots = N.length + S.J.length + S.C.length + 2 * S.D.length, L = slots / 2; if (L % 1 || L < 1 || S.C.length === 1) return null; let best = null;
    const place = (pat, seam) => { // pat = the tiles one side shows
      const side = [Array(L), Array(L)]; for (const i of N) { const p = pat.findIndex((q, k) => k !== seam && q[0] === ts[i].n && q[1] === ts[i].c); if (p < 0) return null; if (side[0][p] === undefined) side[0][p] = i; else if (side[1][p] === undefined) side[1][p] = i; else return null; }
      if (seam !== undefined) { side[0][seam] = S.C[0]; side[1][seam] = S.C[1]; } let d = 0, j = 0; const D = [];
      const fill = () => { if (d < S.D.length) { for (const q of side) for (let p = 0; p + 1 < L; p++) if (q[p] === undefined && q[p + 1] === undefined) { q[p] = q[p + 1] = S.D[d++]; if (fill()) return true; q[p] = q[p + 1] = undefined; d--; } return false; } for (const q of side) for (let p = 0; p < L; p++) if (q[p] === undefined) { if (j >= S.J.length) { j = 0; for (const w of side) for (let z = 0; z < L; z++) if (S.J.includes(w[z])) w[z] = undefined; return false; } q[p] = S.J[j++]; } return true; };
      if (!fill()) return null; const cut = q => { const o = []; q.forEach((i, p) => { const l = o[o.length - 1]; if (l && l[0] === i) l[1].push(pat[p][0]); else o.push([i, [pat[p][0]]]); }); return o; };
      const all = [...cut(side[0]), [S.M[0], [0]], ...cut(side[1]).reverse()]; return { order: all.map(o => o[0]), val: all.map(o => o[1]), score: 2 * pat.reduce((a, q) => a + q[0], 0) };
    }, keep = (r, kind) => { if (r && (!best || r.score > best.score)) best = { ...r, kind }; };
    const cols = N.length ? [...new Set(N.map(i => ts[i].c))] : [0];
    for (let s = 14 - L; s >= 1; s--) { const nums = Array.from({ length: L }, (_, i) => s + i); if (!S.C.length) { for (const c of cols) keep(place(nums.map(n => [n, c])), 'run'); } else for (let m = 0; m < L; m++) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (a !== b) keep(place(nums.map((n, i) => [n, i < m ? a : b]), m), 'run'); }
    if (!S.C.length && L <= 4 && N.length) { const n = ts[N[0]].n, cs = [...cols].sort(); for (let c = 0; c < 4 && cs.length < L; c++) if (!cs.includes(c)) cs.push(c); if (cs.length === L) keep(place(cs.map(c => [n, c])), 'group'); }
    return best;
  }
  // The order to show an unfinished pile in
  const loose = ts => ts.map((t, i) => i).sort((a, b) => (ts[a].j ? 99 : ts[a].n) - (ts[b].j ? 99 : ts[b].n) || (ts[a].c || 0) - (ts[b].c || 0));
  // Two tiles of one number in a run, or a hole in it: is it really two or more finished sets lying together?
  function split(ts) {
    if (ts.length < 6 || solve(ts) || ts.some(t => t.j)) return null; const o = loose(ts); if (ts.some(t => t.c !== ts[0].c)) return null; const parts = []; let rest = o;
    while (rest.length) { const a = [], b = []; for (const i of rest) { const l = a[a.length - 1]; if (l === undefined || ts[i].n === ts[l].n + 1) a.push(i); else b.push(i); } parts.push([a, b]); rest = b; if (parts.length > 4) return null; }
    const tryOut = list => list.every(p => solve(p.map(i => ts[i]))) ? list : null; const straight = tryOut(parts.map(p => p[0])); if (straight) return straight;
    const dup = o.filter((i, k) => k && ts[i].n === ts[o[k - 1]].n); if (dup.length === 1) { const n = ts[dup[0]].n, A = o.filter(i => ts[i].n <= n && i !== dup[0]), B = o.filter(i => ts[i].n > n); return tryOut([A, [dup[0], ...B]]); } return null;
  }
  // Why a pile is not a set yet, as a key the screen turns into words
  function why(ts) {
    if (solve(ts)) return ''; if (ts.length < 3) return 'few'; const N = ts.filter(t => !t.j), ms = ts.filter(t => t.j === 'M').length; if (ms) return 'mirror'; if (N.length > 1 && N.every(t => t.n === N[0].n)) return new Set(N.map(t => t.c)).size < N.length ? 'twice' : 'full';
    if (new Set(N.map(t => t.c)).size > 1) return ts.some(t => t.j === 'C') ? 'seam' : 'mixed'; return 'gap';
  }
  // Checks a finished turn. a = {sets, rack, open} when it began, sets and rack as they are now. Sets are lists of ids.
  function check(T, a, sets, rack) {
    const now = new Set(rack), played = a.rack.filter(i => !now.has(i)), P = new Set(played), bad = []; sets.forEach((s, i) => { if (!solve(s.map(q => T[q]))) bad.push(i); });
    const table = new Set(sets.flat()), sum = sets.reduce((v, s, i) => v + (!a.open && s.every(q => P.has(q)) && !bad.includes(i) ? solve(s.map(q => T[q])).score : 0), 0), res = { played, bad, sum };
    if (a.sets.some(s => s.some(i => !table.has(i)))) return { ...res, ok: false, why: 'lost' }; if (!played.length) return { ...res, ok: false, why: 'none' }; if (bad.length) return { ...res, ok: false, why: 'bad' };
    if (!a.open) { const same = a.sets.every(s => sets.some(q => q.length === s.length && s.every(i => q.includes(i)))); if (!same) return { ...res, ok: false, why: 'locked' }; if (sum < 30) return { ...res, ok: false, why: 'low' }; }
    // A joker freed from its set has to help make a new set, not be stuck onto an old one
    for (const s of a.sets) for (const j of s) if (T[j].j) { const f = sets.find(q => q.includes(j)); if (s.some(i => i !== j && f.includes(i))) continue; const old = a.sets.find(q => q !== s && q.every(i => f.includes(i))); if (old) return { ...res, ok: false, why: 'joker', bad: [sets.indexOf(f)] }; }
    return { ...res, ok: true, why: '' };
  }
  const left = (T, rack) => rack.reduce((a, i) => a + (T[i].j ? 30 : T[i].n), 0);
  // Points of a finished game: the winner gets what the others lose
  function points(T, racks, out) { const v = racks.map(r => left(T, r)); if (out >= 0) { const p = v.map(x => -x || 0); p[out] = v.reduce((a, b) => a + b, 0); return { win: out, pts: p, left: v }; } const lo = Math.min(...v), w = v.filter(x => x === lo).length > 1 ? -1 : v.indexOf(lo), p = v.map(x => lo - x || 0); if (w >= 0) p[w] = -p.reduce((a, b) => a + b, 0); return { win: w, pts: p, left: v }; }
  return { deck, solve, loose, split, why, check, left, points, code };
})();
if (typeof module !== 'undefined') module.exports = Rules;
