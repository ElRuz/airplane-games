'use strict';
// The computer player. It tries every legal place and piece and keeps the one that leaves it best off.
const Brain = (() => {
  const E = typeof Engine !== 'undefined' ? Engine : require('./engine.js'), FREE = [-6, 0, 3, 5, 6.500, 7.500], HUT = [0, 2.500, 4.500, 6];
  function judge(s, me) {
    const A = E.areas(s), left = s.deck.length, late = left / 78; let v = 0; const sc = s.players.map(p => p.score); v += sc[me] - sc[1 - me]; s.players.forEach((p, i) => { v += (i === me ? 1 : -1) * (FREE[p.m] + HUT[p.h]) * Math.min(1, left / 14); });
    for (const a of A.all) { if (!a.occ.length) continue; const who = E.owners(a), w = E.worth(s, a), tiles = new Set(a.zones.map(c => c / 10 | 0)).size; let x; if (a.k === 'F' || a.k === 'R') { const p = left < a.ends ? 0 : Math.pow(a.k === 'F' ? .8 : .86, a.ends) * Math.min(1, left / 8 / a.ends + .1); x = (w.pts + (a.k === 'F' ? 1.500 : .5)) * p; if (a.k === 'F' && who.length === 1 && E.has(s, a, 'menhir') !== undefined && who[0] === me) x += 1 * p; } else x = w.pts * (.95 - late * .1) + Math.min(a.ends, 6) * late * (a.k === 'M' ? .8 : .55); if (who.length === 1) v += who[0] === me ? x : -x; }
    return v;
  }
  function* options(s, me, lvl) { // yields now and then so the screen keeps moving
    const L = []; let n = 0; for (const [k, R] of E.spots(s, s.tile)) for (const r of R) { const [x, y] = k.split(',').map(Number), c = E.copy(s); E.put(c, x, y, r); if (c.phase === 'shaman') { const o = recall(c, me); E.shaman(c, o); } const d = E.copy(c); E.piece(d, null); L.push({ x, y, r, c, v: judge(d, me) + (d.bonus ? 5 : 0), ch: null }); if (++n % 6 === 0) yield; }
    L.sort((a, b) => b.v - a.v); const top = L.slice(0, lvl ? 14 : 8), O = []; for (const q of top) { O.push(q); for (const ch of E.choices(q.c)) { const d = E.copy(q.c); E.piece(d, ch); O.push({ x: q.x, y: q.y, r: q.r, ch, v: judge(d, me) + (d.bonus ? 5 : 0) }); if (++n % 6 === 0) yield; } }
    for (const o of O) { if (!lvl) o.v += (Math.random() - .5) * 9; delete o.c; } O.sort((a, b) => b.v - a.v); return O[0];
  }
  // whom the shaman calls home: the piece that earns least where it stands
  function recall(s, me) { let best = null, bv = judge(s, me) + .5; for (const o of s.occ) { if (o.p !== me || o.k !== 'm') continue; const c = E.copy(s); E.shaman(c, o.c); const v = judge(c, me); if (v > bv) { bv = v; best = o.c; } } return best; }
  function now(s, me, lvl) { const g = options(s, me, lvl); let r; do r = g.next(); while (!r.done); return r.value; }
  return { options, recall, now, judge };
})();
if (typeof module !== 'undefined') module.exports = Brain;
