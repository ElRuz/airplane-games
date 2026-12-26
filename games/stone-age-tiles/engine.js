'use strict';
// Rules only, no drawing. Edition: the 2020 rules (95 tiles, 5 people and 3 huts each).
// A game is plain data, so it can be saved and copied. Every change goes through the functions at the bottom.
const Engine = (() => {
  const T = typeof TILES !== 'undefined' ? TILES : require('./tiles.js');
  const START = 56, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], VAL = { M: 3, A: 2, D: 1, T: 0 };
  const key = (x, y) => x + ',' + y, sideOf = (t, r, d) => T[t][1][(d - r + 4) % 4], kindOf = (t, r, d) => { const s = sideOf(t, r, d); return s.length === 3 ? 'R' : T[t][0][s[0]].k; };
  const copy = s => JSON.parse(JSON.stringify(s));
  function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // Zone number on the board = place in board * 10 + zone. Three groupings: forests, rivers and meadows (L), and whole water systems (W).
  function areas(s) {
    const n = s.board.length * 10, L = new Int32Array(n), W = new Int32Array(n), find = (p, a) => { while (p[a] !== a) a = p[a] = p[p[a]]; return a; }, join = (p, a, b) => { a = find(p, a); b = find(p, b); if (a !== b) p[b] = a; };
    for (let i = 0; i < n; i++) L[i] = W[i] = i;
    const at = new Map(); s.board.forEach((b, i) => at.set(key(b.x, b.y), i)); const open = new Map();
    s.board.forEach((b, i) => {
      T[b.t][0].forEach((z, j) => { if (z.l !== undefined) join(W, i * 10 + j, i * 10 + z.l); });
      for (let d = 0; d < 4; d++) {
        const mine = sideOf(b.t, b.r, d), k = at.get(key(b.x + DX[d], b.y + DY[d]));
        if (k === undefined) { mine.forEach(z => open.set(i * 10 + z, (open.get(i * 10 + z) || 0) + 1)); continue; } if (d > 1) continue;
        const o = s.board[k], his = sideOf(o.t, o.r, (d + 2) % 4); mine.forEach((z, m) => { const q = his[his.length - 1 - m]; join(L, i * 10 + z, k * 10 + q); if (T[b.t][0][z].k === 'R') join(W, i * 10 + z, k * 10 + q); });
      }
    });
    const A = new Map(), get = (id, k) => { let a = A.get(id); if (!a) A.set(id, a = { id, k, zones: [], open: false, ends: 0, occ: [] }); return a; }, zoneArea = new Array(n), zoneWater = new Array(n);
    s.board.forEach((b, i) => T[b.t][0].forEach((z, j) => {
      const c = i * 10 + j; if (z.k !== 'L') { const a = get('L' + find(L, c), z.k); a.zones.push(c); if (open.has(c)) { a.open = true; a.ends += open.get(c); } zoneArea[c] = a; }
      if (z.k === 'R' || z.k === 'L') { const a = get('W' + find(W, c), 'W'); a.zones.push(c); if (open.has(c)) { a.open = true; a.ends += open.get(c); } zoneWater[c] = a; }
    }));
    s.occ.forEach(o => (o.k === 'h' ? zoneWater : zoneArea)[o.c].occ.push(o)); return { all: [...A.values()], of: zoneArea, water: zoneWater, at };
  }
  const zone = (s, c) => T[s.board[c / 10 | 0].t][0][c % 10], tilesIn = a => new Set(a.zones.map(c => c / 10 | 0)).size;
  const has = (s, a, p) => a.zones.find(c => zone(s, c).p === p);
  // the players with the most pieces here; several when they tie
  function owners(a) { const n = [0, 0]; a.occ.forEach(o => n[o.p]++); const m = Math.max(...n); return m ? n.map((v, i) => v === m ? i : -1).filter(i => i >= 0) : []; }
  function lakesOf(s, a) { const L = new Set(); a.zones.forEach(c => { const z = zone(s, c); if (z.l !== undefined) L.add((c / 10 | 0) * 10 + z.l); }); return [...L]; }
  // Every value below comes with its parts, so the game can always show why.
  function worthForest(s, a) { const t = tilesIn(a), m = a.zones.filter(c => zone(s, c).p === 'mush').length; return { pts: t * 2 + m * 3, tiles: t, mush: m }; }
  function worthRiver(s, a) { const t = tilesIn(a); let f = 0; a.zones.concat(lakesOf(s, a)).forEach(c => { f += zone(s, c).f || 0; }); return { pts: t + f, tiles: t, fish: f }; }
  function worthWater(s, a) { let f = 0, l = 0; a.zones.forEach(c => { const z = zone(s, c); f += z.f || 0; if (z.k === 'L') l++; }); const raft = has(s, a, 'raft') !== undefined; return { pts: f + (raft ? l : 0), fish: f, lakes: raft ? l : 0, allLakes: l }; }
  // animals of a meadow. near: only the eight tiles around this board place
  function animals(s, a, near) {
    const R = [], n = near === undefined ? null : s.board[near], gone = new Set(s.covered); a.zones.forEach(c => { const b = s.board[c / 10 | 0]; if (n && (Math.abs(b.x - n.x) > 1 || Math.abs(b.y - n.y) > 1)) return; [...(zone(s, c).a || '')].forEach((k, i) => { if (!gone.has(c + ':' + i)) R.push({ k, id: c + ':' + i, x: b.x, y: b.y }); }); }); return R;
  }
  function count(L) { const n = { M: 0, A: 0, D: 0, T: 0 }; L.forEach(q => n[q.k]++); return n; }
  function worthMeadow(s, a) { // at the end of the game
    const L = animals(s, a), fire = has(s, a, 'fire') !== undefined, pc = has(s, a, 'pit'), p = pc === undefined ? null : s.board[pc / 10 | 0], inPit = q => p && Math.abs(q.x - p.x) < 2 && Math.abs(q.y - p.y) < 2;
    const n = count(L), deer = L.filter(q => q.k === 'D').sort((u, v) => inPit(u) - inPit(v)), lost = deer.slice(0, fire ? 0 : n.T), off = new Set(lost.map(q => q.id)), left = L.filter(q => q.k !== 'T' && !off.has(q.id)); let pts = 0, extra = 0; left.forEach(q => { pts += VAL[q.k]; if (inPit(q)) extra += VAL[q.k]; });
    return { pts: pts + extra, M: n.M, A: n.A, D: n.D - lost.length, T: n.T, lost: lost.length, lostIds: [...off], fire, extra };
  }
  function worthTrap(s, a, i) { const n = count(animals(s, a, i)), lost = Math.min(n.D, n.T); return { pts: n.M * 3 + n.A * 2 + n.D - lost, M: n.M, A: n.A, D: n.D - lost, T: n.T, lost }; }
  const worth = (s, a) => a.k === 'F' ? worthForest(s, a) : a.k === 'R' ? worthRiver(s, a) : a.k === 'W' ? worthWater(s, a) : worthMeadow(s, a);

  // where a tile fits: Map "x,y" -> list of turns
  function spots(s, t) {
    const at = new Map(s.board.map(b => [key(b.x, b.y), b])), R = new Map(); for (const b of s.board) for (let d = 0; d < 4; d++) { const x = b.x + DX[d], y = b.y + DY[d], k = key(x, y); if (at.has(k) || R.has(k)) continue; const ok = []; for (let r = 0; r < 4; r++) { let f = true; for (let e = 0; e < 4 && f; e++) { const o = at.get(key(x + DX[e], y + DY[e])); if (o && kindOf(o.t, o.r, (e + 2) % 4) !== kindOf(t, r, e)) f = false; } if (f) ok.push(r); } R.set(k, ok); }
    for (const [k, v] of R) if (!v.length) R.delete(k); return R;
  }
  function pull(s, pile) { while (s[pile].length) { const t = s[pile].pop(); if (spots(s, t).size) return t; s.log.push({ e: 'skip', t }); } return null; }

  function create(o = {}) {
    const rnd = o.rnd || Math.random, all = T.map((_, i) => i), s = { v: 1, players: [0, 1].map(() => ({ m: 5, h: 3, score: 0, by: { F: 0, R: 0, M: 0, W: 0, trap: 0, boat: 0 } })), cur: o.first || 0, board: [{ t: START, r: 0, x: 0, y: 0, p: -1 }], occ: [], covered: [], deck: shuffle(all.filter(i => i < 79 && i !== START), rnd), men: shuffle(all.filter(i => i >= 79), rnd), log: [], phase: 'tile', bonus: false, turn: 1 };
    s.tile = pull(s, 'deck'); return s;
  }
  const last = s => s.board.length - 1, add = (s, p, n, why) => { s.players[p].score += n; s.players[p].by[why] += n; };
  function put(s, x, y, r) { // step 1. Returns what happened at once: trap, boat
    const ok = spots(s, s.tile).get(key(x, y)); if (s.phase !== 'tile' || !ok || !ok.includes(r)) throw Error('illegal tile'); const i = s.board.push({ t: s.tile, r, x, y, p: s.cur }) - 1, ev = []; s.tile = null; s.phase = 'piece';
    T[s.board[i].t][0].forEach((z, j) => {
      const c = i * 10 + j; if (z.p === 'boat') { const w = worthWater(s, areas(s).water[c]), pts = w.allLakes * 2; add(s, s.cur, pts, 'boat'); ev.push({ e: 'boat', c, zones: areas(s).water[c].zones, who: [s.cur], pts, lakes: w.allLakes }); }
      if (z.p === 'trap') { const a = areas(s).of[c], w = worthTrap(s, a, i), near = animals(s, a, i); add(s, s.cur, w.pts, 'trap'); near.forEach(q => s.covered.push(q.id)); ev.push(Object.assign({ e: 'trap', c, zones: a.zones.filter(q => near.some(v => +v.id.split(':')[0] === q)).concat(c), who: [s.cur] }, w)); }
      if (z.p === 'shaman' && s.occ.some(o => o.p === s.cur && o.k === 'm')) s.phase = 'shaman';
    }); s.log.push(...ev); return ev;
  }
  function shaman(s, c) { // take one of your people back, or null to leave everybody
    if (s.phase !== 'shaman') throw Error('no shaman'); if (c !== null) { const i = s.occ.findIndex(o => o.c === c && o.p === s.cur && o.k === 'm'); if (i < 0) throw Error('not yours'); s.occ.splice(i, 1); s.players[s.cur].m++; } s.phase = 'piece';
  }
  function choices(s) { // step 2: where a piece may stand on the new tile
    if (s.phase !== 'piece') return []; const A = areas(s), i = last(s), P = s.players[s.cur], R = [], seen = new Set();
    T[s.board[i].t][0].forEach((z, j) => { const c = i * 10 + j; if (z.k !== 'L' && P.m && !A.of[c].occ.length) R.push({ c, k: 'm', a: z.k }); });
    if (P.h) [...T[s.board[i].t][0].keys()].sort((a, b) => (T[s.board[i].t][0][a].k === 'L' ? 0 : 1) - (T[s.board[i].t][0][b].k === 'L' ? 0 : 1)).forEach(j => { const w = A.water[i * 10 + j]; if (w && !seen.has(w.id) && !w.occ.length) { seen.add(w.id); R.push({ c: i * 10 + j, k: 'h', a: 'W' }); } });
    return R;
  }
  function piece(s, ch) { // step 2 and 3. ch is one of choices() or null. Returns everything that was scored
    if (s.phase !== 'piece') throw Error('not now'); if (ch) { if (!choices(s).some(q => q.c === ch.c && q.k === ch.k)) throw Error('illegal piece'); s.occ.push({ c: ch.c, k: ch.k, p: s.cur }); s.players[s.cur][ch.k]--; }
    const A = areas(s), i = last(s), ev = [], seen = new Set(); let stone = null;
    T[s.board[i].t][0].forEach((z, j) => {
      const a = A.of[i * 10 + j]; if (!a || seen.has(a.id) || a.k === 'M' || a.open) return; seen.add(a.id); if (a.k === 'F' && has(s, a, 'menhir') !== undefined) stone = a.zones; const who = owners(a); if (!who.length) return;
      const w = worth(s, a); who.forEach(p => add(s, p, w.pts, a.k)); a.occ.forEach(o => { s.occ.splice(s.occ.indexOf(o), 1); s.players[o.p].m++; }); ev.push(Object.assign({ e: a.k, zones: a.zones.concat(a.k === 'R' ? lakesOf(s, a) : []), who, back: a.occ.map(o => ({ c: o.c, p: o.p })) }, w));
    });
    s.log.push(...ev); if (stone && !s.bonus) { const t = pull(s, 'men'); if (t !== null) { s.bonus = true; s.tile = t; s.phase = 'tile'; ev.push({ e: 'stone', zones: stone, who: [s.cur] }); return ev; } }
    s.bonus = false; s.cur = 1 - s.cur; s.turn++; s.tile = pull(s, 'deck'); s.phase = s.tile === null ? 'end' : 'tile'; if (s.phase === 'end') ev.push({ e: 'end' }); return ev;
  }
  function finalSteps(s) { // meadows and huts, one by one. Unfinished forests and rivers give nothing
    const A = areas(s), R = []; A.all.forEach(a => { if ((a.k !== 'M' && a.k !== 'W') || !a.occ.length) return; const w = worth(s, a); R.push(Object.assign({ e: a.k, zones: a.zones, who: owners(a), occ: a.occ }, w)); }); return R.sort((a, b) => (a.e === 'M') - (b.e === 'M') || a.pts - b.pts);
  }
  function finish(s) { if (s.phase !== 'end') throw Error('not over'); const F = finalSteps(s); F.forEach(f => f.who.forEach(p => add(s, p, f.pts, f.e))); s.phase = 'over'; s.final = F; return F; }
  // what a player would have if the game stopped now
  function outlook(s) { const r = s.players.map(p => p.score); if (s.phase !== 'over') finalSteps(s).forEach(f => f.who.forEach(p => { r[p] += f.pts; })); return r; }
  return { T, START, DX, DY, VAL, copy, create, areas, owners, worth, worthTrap, animals, spots, put, shaman, choices, piece, finalSteps, finish, outlook, sideOf, kindOf, zone, last, has, lakesOf };
})();
if (typeof module !== 'undefined') module.exports = Engine;
