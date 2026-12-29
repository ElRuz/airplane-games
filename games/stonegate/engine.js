'use strict';
// Rules only, no drawing. A game is plain data, so it can be saved, sent and copied. Every change goes through the functions at the bottom.
const Engine = (() => {
  const Q = typeof TILES !== 'undefined' ? { TILES, KINDS } : require('./tiles.js'), T = Q.TILES, KN = Q.KINDS;
  const START = 3, MEN = 7, MAX = 8, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], key = (x, y) => x + ',' + y;
  const sideOf = (t, r, d) => T[t][1][(d - r + 4) % 4], kindOf = (t, r, d) => { const s = sideOf(t, r, d); return s.length === 3 ? 'R' : T[t][0][s[0]].k; };
  const copy = s => JSON.parse(JSON.stringify(s)), zone = (s, c) => T[s.board[c / 10 | 0].t][0][c % 10], last = s => s.board.length - 1;
  function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // Zone number on the board = place in board * 10 + zone. Joins the zones into whole cities, roads, fields and abbeys.
  function areas(s) {
    const n = s.board.length * 10, L = new Int32Array(n), find = a => { while (L[a] !== a) a = L[a] = L[L[a]]; return a; }; for (let i = 0; i < n; i++) L[i] = i;
    const at = new Map(), open = new Map(); s.board.forEach((b, i) => at.set(key(b.x, b.y), i));
    s.board.forEach((b, i) => { for (let d = 0; d < 4; d++) {
      const mine = sideOf(b.t, b.r, d), k = at.get(key(b.x + DX[d], b.y + DY[d])); if (k === undefined) { mine.forEach(z => open.set(i * 10 + z, (open.get(i * 10 + z) || 0) + 1)); continue; } if (d > 1) continue;
      const o = s.board[k], his = sideOf(o.t, o.r, (d + 2) % 4); mine.forEach((z, m) => { const a = find(i * 10 + z), c = find(k * 10 + his[his.length - 1 - m]); if (a !== c) L[c] = a; });
    } });
    const A = new Map(), of = new Array(n); s.board.forEach((b, i) => T[b.t][0].forEach((z, j) => {
      const c = i * 10 + j, id = find(c); let a = A.get(id); if (!a) A.set(id, a = { id, k: z.k, zones: [], open: false, ends: 0, occ: [] }); a.zones.push(c); of[c] = a; if (open.has(c)) { a.open = true; a.ends += open.get(c); }
      if (z.k === 'B') { let m = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) if (at.has(key(b.x + x, b.y + y))) m++; a.near = m; a.ends = 9 - m; a.open = m < 9; }
    })); s.occ.forEach(o => of[o.c].occ.push(o)); return { all: [...A.values()], of, at };
  }
  const tilesIn = a => new Set(a.zones.map(c => c / 10 | 0)).size;
  // the players with the most people here; all of them when they tie
  function owners(a) { const n = new Array(MAX).fill(0); a.occ.forEach(o => n[o.p]++); const m = Math.max(...n); return m ? n.map((v, i) => v === m ? i : -1).filter(i => i >= 0) : []; }
  // what an area is worth as it stands now. Every value comes with its parts, so the game can always show why
  function worth(s, a, A) {
    if (a.k === 'R') { const t = tilesIn(a); return { pts: t, tiles: t }; } if (a.k === 'B') return { pts: a.near, tiles: a.near };
    if (a.k === 'C') { const t = tilesIn(a), h = a.zones.filter(c => zone(s, c).s).length, e = a.open ? 1 : 2; return { pts: (t + h) * e, tiles: t, shields: h, each: e }; }
    A = A || areas(s); const S = new Map(); a.zones.forEach(c => zone(s, c).c.forEach(j => { const q = A.of[(c / 10 | 0) * 10 + j]; S.set(q.id, q); })); const full = [...S.values()].filter(q => !q.open); return { pts: full.length * 3, cities: full.length, openCities: S.size - full.length, cityZones: full.flatMap(q => q.zones) };
  }

  // where a tile fits: Map "x,y" -> list of turns
  function spots(s, t) {
    const at = new Map(s.board.map(b => [key(b.x, b.y), b])), R = new Map(); for (const b of s.board) for (let d = 0; d < 4; d++) { const x = b.x + DX[d], y = b.y + DY[d], k = key(x, y); if (at.has(k) || R.has(k)) continue; const ok = []; for (let r = 0; r < 4; r++) { let f = true; for (let e = 0; e < 4 && f; e++) { const o = at.get(key(x + DX[e], y + DY[e])); if (o && kindOf(o.t, o.r, (e + 2) % 4) !== kindOf(t, r, e)) f = false; } if (f) ok.push(r); } R.set(k, ok); }
    for (const [k, v] of R) if (!v.length) R.delete(k); return R;
  }
  // a tile that fits nowhere leaves the game, and another one is drawn
  function pull(s, ev) { while (s.deck.length) { const t = s.deck.pop(); if (spots(s, t).size) return t; s.out.push(t); if (ev) ev.push({ e: 'out', t }); } return null; }
  // Tiles in half boxes of 36: one box (72) for up to 4 people, then more, so that everyone gets about 18 turns. A short game has half of that
  const halves = (n, short) => { const h = n < 5 ? 2 : n < 7 ? 3 : 4; return short ? h / 2 : h; };
  function box(h) { // every kind keeps its share. Kinds with an odd count give their spare tile to the two halves in turn
    let odd = 0; const deck = []; KN.forEach((k, i) => { let n = k[0] * Math.floor(h / 2); if (h % 2) n += Math.floor(k[0] / 2) + (k[0] % 2 ? odd++ % 2 : 0); if (h % 1) n = Math.round(k[0] * h / 2); for (let j = 0; j < n; j++) deck.push(i); }); if (!deck.includes(START)) deck.push(START); return deck;
  }
  const size = (n, short) => box(halves(n, short)).length;
  const next = s => { const n = s.players.length; for (let i = 1; i <= n; i++) { const p = (s.cur + i) % n; if (!s.players[p].gone) return p; } return (s.cur + 1) % n; }; // people who left are passed over
  function skip(s) { if (s.phase !== 'tile') throw Error('not now'); s.cur = next(s); s.turn++; }
  function create(o = {}) {
    const rnd = o.rnd || Math.random, N = Math.max(2, Math.min(MAX, o.n || 2)), deck = box(halves(N, o.short)); deck.splice(deck.indexOf(START), 1);
    const s = { v: 1, players: Array.from({ length: N }, () => ({ m: MEN, score: 0, by: { C: 0, R: 0, B: 0, F: 0 } })), cur: o.first || 0, board: [{ t: START, r: 0, x: 0, y: 0, p: -1 }], occ: [], deck: shuffle(deck, rnd), out: [], phase: 'tile', turn: 1 }; s.tile = pull(s); return s;
  }
  const add = (s, p, n, why) => { s.players[p].score += n; s.players[p].by[why] += n; };
  function put(s, x, y, r) { const ok = s.phase === 'tile' && spots(s, s.tile).get(key(x, y)); if (!ok || !ok.includes(r)) throw Error('illegal tile'); s.board.push({ t: s.tile, r, x, y, p: s.cur }); s.tile = null; s.phase = 'piece'; } // step 1
  function choices(s) { // step 2: where a person may stand on the new tile
    if (s.phase !== 'piece' || !s.players[s.cur].m) return []; const A = areas(s), i = last(s); return T[s.board[i].t][0].map((z, j) => ({ c: i * 10 + j, a: z.k })).filter(q => !A.of[q.c].occ.length);
  }
  function piece(s, ch) { // step 2 and 3. ch is one of choices() or null. Returns everything that was scored
    if (s.phase !== 'piece') throw Error('not now'); if (ch) { if (!choices(s).some(q => q.c === ch.c)) throw Error('illegal person'); s.occ.push({ c: ch.c, p: s.cur }); s.players[s.cur].m--; }
    const A = areas(s), i = last(s), b = s.board[i], ev = [], done = new Set(); T[b.t][0].forEach((z, j) => { if (z.k !== 'F') done.add(A.of[i * 10 + j]); });
    for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const k = A.at.get(key(b.x + x, b.y + y)); if (k !== undefined) T[s.board[k].t][0].forEach((z, j) => { if (z.k === 'B') done.add(A.of[k * 10 + j]); }); }
    for (const a of done) { if (a.open || !a.occ.length) continue; const who = owners(a), w = worth(s, a, A); who.forEach(p => add(s, p, w.pts, a.k)); a.occ.forEach(o => { s.occ.splice(s.occ.findIndex(q => q.c === o.c), 1); s.players[o.p].m++; }); ev.push(Object.assign({ e: a.k, zones: a.zones, who, back: a.occ.map(o => ({ c: o.c, p: o.p })) }, w)); }
    s.cur = next(s); s.turn++; s.tile = pull(s, ev); s.phase = s.tile === null ? 'end' : 'tile'; if (s.phase === 'end') ev.push({ e: 'end' }); return ev;
  }
  // the last count, one by one: open roads, open cities, abbeys, then the fields
  function finalSteps(s) { const A = areas(s), O = 'RCBF'; return A.all.filter(a => a.occ.length).map(a => Object.assign({ e: a.k, zones: a.zones, who: owners(a), occ: a.occ }, worth(s, a, A))).sort((a, b) => O.indexOf(a.e) - O.indexOf(b.e) || a.pts - b.pts); }
  function finish(s) { if (s.phase !== 'end') throw Error('not over'); const F = finalSteps(s); F.forEach(f => f.who.forEach(p => add(s, p, f.pts, f.e))); s.phase = 'over'; s.final = F.length; return F; }
  return { T, KN, START, MEN, MAX, size, skip, next, DX, DY, copy, create, areas, owners, worth, spots, put, choices, piece, finalSteps, finish, sideOf, kindOf, zone, last };
})();
if (typeof module !== 'undefined') module.exports = Engine;
