'use strict';
// Rules of the island game. No drawing here: the state is plain data, every change goes through act(), and act() refuses anything the rules forbid.
// Resources: 0 wood, 1 brick, 2 wool, 3 grain, 4 ore.  Cards: guard, roads, harvest, market, landmark.
(function (root) {
  const RES = ['wood', 'brick', 'wool', 'grain', 'ore'], LAND = { forest: 0, hills: 1, pasture: 2, fields: 3, mountains: 4 };
  const COST = { road: [1, 1, 0, 0, 0], village: [1, 1, 1, 1, 0], town: [0, 0, 0, 2, 3], card: [0, 0, 1, 1, 1] };
  const LIMIT = { road: 15, village: 5, town: 4 }, GOAL = 10, goalOf = S => S.goal || GOAL;
  const TOKENS = [5, 2, 6, 3, 8, 10, 9, 12, 11, 4, 8, 10, 9, 4, 5, 6, 3, 11]; // letters A to R
  const pips = n => n ? 6 - Math.abs(7 - n) : 0, sum = a => a.reduce((x, y) => x + y, 0), zero = () => [0, 0, 0, 0, 0];

  // ---- the board's shape. Three islands: 19 hexes for up to 4 players, 30 for 5 or 6, 43 for 7 or 8 ----
  // rows: how many hexes in each row. bank: cards of each resource. land: forest, pasture, fields, hills, mountains, desert. deck: guard, landmark, then two-road, windfall and buyout cards each
  const SIZES = {
    small: { max: 4, rows: [3, 4, 5, 4, 3], bank: 19, land: [4, 4, 4, 3, 3, 1], deck: [14, 5, 2] },
    mid: { max: 6, rows: [3, 4, 5, 6, 5, 4, 3], bank: 24, land: [6, 6, 6, 5, 5, 2], deck: [20, 5, 3], ports: [-1, -1, -1, -1, -1, 0, 1, 2, 2, 3, 4], num: { 2: 2, 3: 3, 4: 3, 5: 3, 6: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 2 } },
    big: { max: 8, rows: [3, 4, 5, 6, 7, 6, 5, 4, 3], bank: 30, land: [9, 8, 9, 7, 7, 3], deck: [27, 6, 4], ports: [-1, -1, -1, -1, -1, -1, 0, 0, 1, 1, 2, 3, 4, 4], num: { 2: 3, 3: 4, 4: 4, 5: 5, 6: 4, 8: 4, 9: 5, 10: 4, 11: 4, 12: 3 } }
  };
  const S3 = Math.sqrt(3), hexes = [], corners = [], edges = [], PORT_AT = [], BUILT = {}, now = { size: '', w: 0, h: 0 };
  function shape(size) {
    const hexes = [], corners = [], edges = [], cKey = new Map(), eKey = new Map(), rows = SIZES[size].rows, mid = (rows.length - 1) / 2;
    rows.forEach((n, i) => { for (let k = 0; k < n; k++) { const x = S3 * (k - (n - 1) / 2), r = i - mid; hexes.push({ q: Math.round(x / S3 - r / 2), r, x, z: 1.5 * r, c: [], e: [] }); } });
    hexes.forEach((h, i) => {
      for (let k = 0; k < 6; k++) { // corner 0 is the top one, then clockwise
        const a = Math.PI / 3 * k - Math.PI / 2, x = h.x + Math.cos(a), z = h.z + Math.sin(a), key = Math.round(x * 100) + ',' + Math.round(z * 100);
        if (!cKey.has(key)) { cKey.set(key, corners.length); corners.push({ x, z, h: [], e: [], n: [] }); }
        const id = cKey.get(key); h.c.push(id); corners[id].h.push(i);
      }
      for (let k = 0; k < 6; k++) { // edge k runs from corner k to corner k+1: 0 NE, 1 E, 2 SE, 3 SW, 4 W, 5 NW
        const a = h.c[k], b = h.c[(k + 1) % 6], key = Math.min(a, b) + '-' + Math.max(a, b);
        if (!eKey.has(key)) { const id = edges.length; eKey.set(key, id); edges.push({ a, b, h: [], x: (corners[a].x + corners[b].x) / 2, z: (corners[a].z + corners[b].z) / 2 }); corners[a].e.push(id); corners[b].e.push(id); corners[a].n.push(b); corners[b].n.push(a); }
        const id = eKey.get(key); h.e.push(id); edges[id].h.push(i);
      }
    });
    let ports;
    // the nine harbour places of the small island are printed on the frame: [q, r, side]
    if (size === 'small') ports = [[0, -2, 5], [1, -2, 0], [2, -1, 0], [2, 0, 1], [1, 1, 2], [-1, 2, 2], [-2, 2, 3], [-2, 1, 4], [-1, -1, 4]].map(([q, r, s]) => hexes[hexes.findIndex(h => h.q === q && h.r === r)].e[s]);
    else { // the others: evenly along the coast
      const coast = edges.map((_, i) => i).filter(i => edges[i].h.length === 1), loop = [coast[0]]; let c = edges[coast[0]].b;
      while (loop.length < coast.length) { const e = corners[c].e.find(x => edges[x].h.length === 1 && !loop.includes(x)); loop.push(e); c = edges[e].a === c ? edges[e].b : edges[e].a; }
      const n = SIZES[size].ports.length; ports = Array.from({ length: n }, (_, i) => loop[Math.floor((i + .5) * loop.length / n)]);
    }
    return { hexes, corners, edges, ports, w: S3 * Math.max(...rows), h: 1.5 * (rows.length - 1) + 2 };
  }
  // The lists above always describe one island. use() swaps them in place, so every file that holds them sees the island in play.
  function use(size = 'small') {
    if (now.size === size) return; const b = BUILT[size] || (BUILT[size] = shape(size)); [[hexes, b.hexes], [corners, b.corners], [edges, b.edges], [PORT_AT, b.ports]].forEach(([to, from]) => { to.length = 0; from.forEach(x => to.push(x)); }); Object.assign(now, { size, w: b.w, h: b.h });
  }
  use('small');
  const hexAt = (q, r) => hexes.findIndex(h => h.q === q && h.r === r);
  const FIRST = { // the fixed board recommended for a first game, row by row
    land: 'mountains pasture forest fields hills pasture hills fields forest desert forest mountains forest mountains fields pasture hills fields pasture'.split(' '),
    num: [10, 2, 9, 12, 6, 4, 10, 9, 11, 0, 3, 8, 8, 3, 4, 5, 5, 6, 11], ports: [-1, 3, 4, -1, 2, -1, -1, 1, 0]
  };
  // ring corners counter-clockwise, for laying the lettered tokens in a spiral
  const DIR = [[0, -1], [-1, 0], [-1, 1], [0, 1], [1, 0], [1, -1]];
  function spiral(start) {
    const out = [];
    for (const rad of [2, 1]) for (let s = 0; s < 6; s++) { const A = DIR[(start + s) % 6], B = DIR[(start + s + 1) % 6]; for (let k = 0; k < rad; k++) out.push(hexAt(A[0] * (rad - k) + B[0] * k, A[1] * (rad - k) + B[1] * k)); }
    out.push(hexAt(0, 0)); return out;
  }
  // red numbers side by side, or the same number side by side
  const sameClash = num => edges.some(e => e.h.length === 2 && num[e.h[0]] && num[e.h[0]] === num[e.h[1]]);
  const redClash = (land, num) => edges.some(e => e.h.length === 2 && e.h.every(h => num[h] === 6 || num[h] === 8));

  // ---- chance: one number in the state, so a saved game continues the same way ----
  function rnd(S) { S.rng = (S.rng + 0x6D2B79F5) | 0; let t = S.rng; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const die = S => 1 + Math.floor(rnd(S) * 6);
  function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // The 30 and 43 hex islands. wild: red numbers never touch. spiral: the same number never touches either. first: the fairest of many such islands, always the same one
  function layBig(S, Z, map) {
    const land = [].concat(...['forest', 'pasture', 'fields', 'hills', 'mountains', 'desert'].map((t, i) => Array(Z.land[i]).fill(t))), tok = [].concat(...Object.entries(Z.num).map(([n, k]) => Array(k).fill(+n))), keep = S.rng;
    const lay = () => { const l = shuffle(S, land.slice()); let num, n = 0; do { const t = shuffle(S, tok.slice()); num = l.map(x => x === 'desert' ? 0 : t.pop()); } while (redClash(l, num) || map !== 'wild' && n++ < 400 && sameClash(num)); return { l, num }; };
    // how uneven: neighbours of one kind, corners that are too rich, and kinds with better numbers than others
    const score = ({ l, num }) => { let v = 0; edges.forEach(e => { if (e.h.length === 2 && l[e.h[0]] === l[e.h[1]]) v += l[e.h[0]] === 'desert' ? 6 : 2; }); corners.forEach(c => { const p = c.h.reduce((a, h) => a + pips(num[h]), 0); if (p > 11) v += (p - 11) * 2; }); const T = {}; l.forEach((t, h) => { if (num[h]) (T[t] = T[t] || []).push(pips(num[h])); }); const m = Object.values(T).map(a => sum(a) / a.length); return v + (Math.max(...m) - Math.min(...m)) * 6 + (sameClash(num) ? 5 : 0); };
    if (map === 'first') S.rng = 2026; let best = lay(), b = score(best); if (map === 'first') for (let i = 0; i < 300; i++) { const x = lay(), v = score(x); if (v < b) { b = v; best = x; } }
    S.ports = shuffle(S, Z.ports.slice()); if (map === 'first') S.rng = keep; S.land = best.l; S.num = best.num;
  }

  // players: [{ name, ai, color }], map: 'first' | 'spiral' | 'wild'
  function create({ players, map = 'first', seed, goal = GOAL, extra = false }) {
    const size = Object.keys(SIZES).find(k => players.length <= SIZES[k].max), Z = SIZES[size]; use(size);
    const S = { v: 1, born: seed | 0, size, goal, extra, wants: [], line: [], from: -1, rng: seed | 0, map, players: players.map(p => ({ name: p.name, ai: !!p.ai, color: p.color, res: zero(), est: zero(), cards: [], guards: 0, roads: [], villages: [], towns: [], roadLen: 0, played: [] })),
      bank: Array(5).fill(Z.bank), deck: [], land: [], num: [], ports: [], robber: 0, cur: 0, turn: 0, phase: 'village1', dice: null, rolled: false, cardUsed: false, free: 0, owe: {}, longRoad: -1, bigGuard: -1, winner: -1, rolls: Array(13).fill(0), start: 0, step: 0, last: null };
    if (size !== 'small') layBig(S, Z, map);
    else if (map === 'first') { S.land = FIRST.land.slice(); S.num = FIRST.num.slice(); S.ports = FIRST.ports.slice(); }
    else {
      S.land = shuffle(S, [].concat(...[['forest', 4], ['pasture', 4], ['fields', 4], ['hills', 3], ['mountains', 3], ['desert', 1]].map(([t, n]) => Array(n).fill(t))));
      S.ports = shuffle(S, [-1, -1, -1, -1, 0, 1, 2, 3, 4]);
      const place = (order, tok) => { const num = Array(19).fill(0); let i = 0; for (const h of order) if (S.land[h] !== 'desert') num[h] = tok[i++]; return num; };
      if (map === 'spiral') S.num = place(spiral(Math.floor(rnd(S) * 6)), TOKENS);
      else do S.num = place(hexes.map((_, i) => i), shuffle(S, TOKENS.slice())); while (redClash(S.land, S.num));
    }
    S.robber = S.land.indexOf('desert');
    S.deck = shuffle(S, [].concat(...[['guard', Z.deck[0]], ['landmark', Z.deck[1]], ['roads', Z.deck[2]], ['harvest', Z.deck[2]], ['market', Z.deck[2]]].map(([k, n]) => Array(n).fill(k))));
    // highest roll starts; equal highest rolls roll again
    let left = S.players.map((_, i) => i); S.rollOff = [];
    while (left.length > 1) { const r = left.map(p => ({ p, d: [die(S), die(S)] })); S.rollOff.push(r); const m = Math.max(...r.map(x => sum(x.d))); left = r.filter(x => sum(x.d) === m).map(x => x.p); }
    S.start = S.cur = left[0]; return S;
  }

  // ---- questions about the state ----
  const owner = (S, c) => { for (let i = 0; i < S.players.length; i++) if (S.players[i].villages.includes(c) || S.players[i].towns.includes(c)) return i; return -1; };
  const roadOwner = (S, e) => S.players.findIndex(p => p.roads.includes(e));
  const has = (r, c) => c.every((n, i) => r[i] >= n);
  const farEnough = (S, c) => owner(S, c) < 0 && corners[c].n.every(n => owner(S, n) < 0);
  function roadSpots(S, p) {
    const P = S.players[p]; if (P.roads.length >= LIMIT.road) return [];
    return edges.map((_, i) => i).filter(i => roadOwner(S, i) < 0 && [edges[i].a, edges[i].b].some(c => { const o = owner(S, c); return o === p || o < 0 && corners[c].e.some(x => P.roads.includes(x)); }));
  }
  const villageSpots = (S, p) => S.players[p].villages.length >= LIMIT.village ? [] : corners.map((_, i) => i).filter(c => farEnough(S, c) && corners[c].e.some(e => S.players[p].roads.includes(e)));
  const setupSpots = S => corners.map((_, i) => i).filter(c => farEnough(S, c));
  const townSpots = (S, p) => S.players[p].towns.length >= LIMIT.town ? [] : S.players[p].villages.slice();
  function rates(S, p) { const r = [4, 4, 4, 4, 4], P = S.players[p]; PORT_AT.forEach((e, i) => { if (![edges[e].a, edges[e].b].some(c => P.villages.includes(c) || P.towns.includes(c))) return; const t = S.ports[i]; if (t < 0) r.forEach((v, k) => { r[k] = Math.min(v, 3); }); else r[t] = 2; }); return r; }
  // the longest unbroken line: no road counted twice, and it stops at another player's building
  function roadLength(S, p) {
    const mine = new Set(S.players[p].roads), used = new Set(); let best = 0;
    const walk = (c, n) => { if (n > best) best = n; const o = owner(S, c); if (n && o >= 0 && o !== p) return; for (const e of corners[c].e) if (mine.has(e) && !used.has(e)) { used.add(e); walk(edges[e].a === c ? edges[e].b : edges[e].a, n + 1); used.delete(e); } };
    new Set([...mine].flatMap(e => [edges[e].a, edges[e].b])).forEach(c => walk(c, 0)); return best;
  }
  const openPoints = (S, p) => S.players[p].villages.length + 2 * S.players[p].towns.length + (S.longRoad === p ? 2 : 0) + (S.bigGuard === p ? 2 : 0);
  const landmarks = (S, p) => S.players[p].cards.filter(c => c.k === 'landmark').length;
  const points = (S, p) => openPoints(S, p) + landmarks(S, p);
  const victims = (S, h = S.robber) => [...new Set(hexes[h].c.map(c => owner(S, c)))].filter(o => o >= 0 && o !== S.cur);
  const playable = (S, k) => (S.phase === 'pre' || S.phase === 'main') && !S.cardUsed && S.players[S.cur].cards.some(c => c.k === k && c.t < S.turn) && (k !== 'roads' || roadSpots(S, S.cur).length > 0) && (k !== 'harvest' || sum(S.bank) > 0) && k !== 'landmark';
  // why something can't be built now: null when it can
  function blocked(S, k) {
    const p = S.cur, P = S.players[p]; if (S.phase !== 'main' && S.phase !== 'special') return 'phase';
    if (k === 'card') { if (!S.deck.length) return 'deck'; } else { if ({ road: P.roads, village: P.villages, town: P.towns }[k].length >= LIMIT[k]) return 'pieces'; if (!{ road: roadSpots, village: villageSpots, town: townSpots }[k](S, p).length) return 'spot'; }
    return has(P.res, COST[k]) ? null : 'cost';
  }

  // ---- what everyone at the table could work out about a hand (used by the computer players instead of looking) ----
  function seen(P, r, n) { P.est[r] = Math.max(0, P.est[r] + n); fit(P); }
  function fit(P) { const n = sum(P.res), m = sum(P.est); if (!n) P.est = zero(); else if (m > .01) P.est = P.est.map(v => v * n / m); else P.est = zero().map(() => n / 5); }
  function move(S, P, r, n) { P.res[r] += n; S.bank[r] -= n; }
  function pay(S, P, cost) { cost.forEach((n, r) => { if (n) { move(S, P, r, -n); P.est[r] = Math.max(0, P.est[r] - n); } }); fit(P); }

  function checkRoad(S, ev) {
    S.players.forEach((P, i) => { P.roadLen = roadLength(S, i); }); const len = S.players.map(P => P.roadLen), max = Math.max(...len), was = S.longRoad;
    if (was >= 0 && len[was] >= 5 && len[was] === max) return;
    const top = len.map((l, i) => i).filter(i => len[i] === max); S.longRoad = max >= 5 && top.length === 1 ? top[0] : -1;
    if (S.longRoad !== was) ev.push({ t: 'longRoad', p: S.longRoad, from: was, n: max });
  }
  function win(S, ev) { if (S.winner < 0 && S.phase !== 'over' && S.phase !== 'special' && !/^(village|road)[12]$/.test(S.phase) && points(S, S.cur) >= goalOf(S)) { S.winner = S.cur; S.phase = 'over'; ev.push({ t: 'win', p: S.cur }); } }
  function steal(S, v, ev) {
    const V = S.players[v], P = S.players[S.cur], n = sum(V.res); S.phase = S.rolled ? 'main' : 'pre'; if (!n) { ev.push({ t: 'steal', p: S.cur, from: v, r: -1 }); return; }
    let k = Math.floor(rnd(S) * n), r = 0; while (k >= V.res[r]) k -= V.res[r++];
    const avg = V.est.map(x => x / n); V.res[r]--; P.res[r]++; V.est = V.est.map((x, i) => x - avg[i]); fit(V); P.est = P.est.map((x, i) => x + avg[i]); fit(P); ev.push({ t: 'steal', p: S.cur, from: v, r });
  }
  function produce(S, n, ev) {
    const want = S.players.map(zero); hexes.forEach((h, i) => { if (S.num[i] !== n || i === S.robber) return; const r = LAND[S.land[i]]; h.c.forEach(c => { S.players.forEach((P, p) => { if (P.villages.includes(c)) want[p][r]++; else if (P.towns.includes(c)) want[p][r] += 2; }); }); });
    const got = S.players.map(zero), short = [];
    for (let r = 0; r < 5; r++) {
      const need = want.map(w => w[r]), who = need.filter(Boolean).length; if (!who) continue;
      if (sum(need) > S.bank[r]) { short.push(r); if (who > 1) continue; const p = need.findIndex(Boolean); got[p][r] = S.bank[r]; } else need.forEach((v, p) => { got[p][r] = v; });
    }
    got.forEach((g, p) => g.forEach((v, r) => { if (v) { move(S, S.players[p], r, v); seen(S.players[p], r, v); } }));
    ev.push({ t: 'gain', got, short, hexes: hexes.map((_, i) => i).filter(i => S.num[i] === n && i !== S.robber), blocked: S.num[S.robber] === n });
  }
  const tradeOk = (S, give, get) => sum(give) > 0 && sum(get) > 0 && give.every((n, i) => n >= 0 && get[i] >= 0 && !(n && get[i]));

  // Does one thing. Returns the list of what happened, or null when the rules don't allow it (then nothing has changed).
  function act(S, a) {
    use(S.size); const p = S.cur, P = S.players[p], ev = [], N = S.players.length;
    switch (a.t) {
      case 'setVillage': {
        if (!/^village[12]$/.test(S.phase) || !setupSpots(S).includes(a.c)) return null;
        P.villages.push(a.c); S.last = a.c; ev.push({ t: 'village', p, c: a.c });
        if (S.phase === 'village2') { const got = zero(); corners[a.c].h.forEach(h => { const r = LAND[S.land[h]]; if (r !== undefined) { got[r]++; move(S, P, r, 1); seen(P, r, 1); } }); ev.push({ t: 'first', p, got }); }
        S.phase = S.phase === 'village1' ? 'road1' : 'road2'; break;
      }
      case 'setRoad': {
        if (!/^road[12]$/.test(S.phase) || !corners[S.last].e.includes(a.e) || roadOwner(S, a.e) >= 0) return null;
        P.roads.push(a.e); ev.push({ t: 'road', p, e: a.e }); S.step++;
        if (S.step < N) { S.cur = (S.start + S.step) % N; S.phase = 'village1'; } else if (S.step < 2 * N) { S.cur = (S.start + 2 * N - 1 - S.step) % N; S.phase = 'village2'; } else { S.cur = S.start; S.phase = 'pre'; S.turn = 1; ev.push({ t: 'turn', p: S.cur }); }
        checkRoad(S, ev); break;
      }
      case 'roll': {
        if (S.phase !== 'pre') return null; const d = [die(S), die(S)], n = d[0] + d[1]; S.dice = d; S.rolled = true; S.rolls[n]++; ev.push({ t: 'roll', p, d });
        if (n !== 7) { S.phase = 'main'; produce(S, n, ev); }
        else { S.owe = {}; S.players.forEach((Q, i) => { const k = sum(Q.res); if (k > 7) S.owe[i] = Math.floor(k / 2); }); S.phase = Object.keys(S.owe).length ? 'discard' : 'robber'; }
        break;
      }
      case 'discard': {
        if (S.phase !== 'discard' || !S.owe[a.p] || sum(a.res) !== S.owe[a.p] || a.res.some(n => n < 0) || !has(S.players[a.p].res, a.res)) return null;
        const Q = S.players[a.p]; pay(S, Q, a.res); delete S.owe[a.p]; ev.push({ t: 'discard', p: a.p, n: sum(a.res), res: a.res }); if (!Object.keys(S.owe).length) S.phase = 'robber'; break;
      }
      case 'robber': {
        if (S.phase !== 'robber' || !(a.h >= 0 && a.h < hexes.length) || a.h === S.robber) return null; S.robber = a.h; ev.push({ t: 'robber', p, h: a.h }); const v = victims(S);
        if (!v.length) S.phase = S.rolled ? 'main' : 'pre'; else if (v.length === 1) steal(S, v[0], ev); else S.phase = 'steal'; break;
      }
      case 'steal': if (S.phase !== 'steal' || !victims(S).includes(a.from)) return null; steal(S, a.from, ev); break;
      case 'road': {
        const free = S.phase === 'roads'; if (!free && blocked(S, 'road') || !roadSpots(S, p).includes(a.e)) return null;
        if (!free) pay(S, P, COST.road); P.roads.push(a.e); ev.push({ t: 'road', p, e: a.e }); checkRoad(S, ev);
        if (free && (--S.free <= 0 || !roadSpots(S, p).length)) { S.free = 0; S.phase = S.rolled ? 'main' : 'pre'; } break;
      }
      case 'village': if (blocked(S, 'village') || !villageSpots(S, p).includes(a.c)) return null; pay(S, P, COST.village); P.villages.push(a.c); ev.push({ t: 'village', p, c: a.c }); checkRoad(S, ev); break;
      case 'town': if (blocked(S, 'town') || !P.villages.includes(a.c)) return null; pay(S, P, COST.town); P.villages.splice(P.villages.indexOf(a.c), 1); P.towns.push(a.c); ev.push({ t: 'town', p, c: a.c }); break;
      case 'buy': { if (blocked(S, 'card')) return null; pay(S, P, COST.card); const k = S.deck.pop(); P.cards.push({ k, t: S.turn }); ev.push({ t: 'buy', p, k }); break; }
      case 'play': {
        if (!playable(S, a.k)) return null; const R = n => Number.isInteger(n) && n >= 0 && n < 5;
        if (a.k === 'harvest') { const w = zero(); if (!Array.isArray(a.res) || !a.res.every(R) || a.res.length !== Math.min(2, sum(S.bank))) return null; a.res.forEach(r => w[r]++); if (!has(S.bank, w)) return null; }
        if (a.k === 'market' && !R(a.r)) return null;
        P.cards.splice(P.cards.findIndex(c => c.k === a.k && c.t < S.turn), 1); P.played.push(a.k); S.cardUsed = true; ev.push({ t: 'play', p, k: a.k });
        if (a.k === 'guard') { P.guards++; const top = S.bigGuard < 0 ? 2 : S.players[S.bigGuard].guards; if (S.bigGuard !== p && P.guards > top) { ev.push({ t: 'bigGuard', p, from: S.bigGuard, n: P.guards }); S.bigGuard = p; } S.phase = 'robber'; }
        if (a.k === 'roads') { S.phase = 'roads'; S.free = Math.min(2, LIMIT.road - P.roads.length); }
        if (a.k === 'harvest') { const got = zero(); a.res.forEach(r => { got[r]++; move(S, P, r, 1); seen(P, r, 1); }); ev.push({ t: 'take', p, got }); }
        if (a.k === 'market') { let n = 0; S.players.forEach((Q, i) => { if (i === p || !Q.res[a.r]) { if (i !== p) { Q.est[a.r] = 0; fit(Q); } return; } const k = Q.res[a.r]; n += k; Q.res[a.r] = 0; Q.est[a.r] = 0; fit(Q); }); P.res[a.r] += n; seen(P, a.r, n); ev.push({ t: 'market', p, r: a.r, n }); }
        break;
      }
      case 'bank': { const k = rates(S, p)[a.give]; if (S.phase !== 'main' || a.give === a.get || !(P.res[a.give] >= k) || !(S.bank[a.get] > 0)) return null; const c = zero(); c[a.give] = k; pay(S, P, c); move(S, P, a.get, 1); seen(P, a.get, 1); ev.push({ t: 'bank', p, give: a.give, n: k, get: a.get }); break; }
      case 'trade': { // the player whose turn it is gives a.give to a.with and receives a.get
        const Q = S.players[a.with]; if (S.phase !== 'main' || a.with === p || !Q || !tradeOk(S, a.give, a.get) || !has(P.res, a.give) || !has(Q.res, a.get)) return null;
        for (let r = 0; r < 5; r++) { const d = a.get[r] - a.give[r]; P.res[r] += d; Q.res[r] -= d; P.est[r] = Math.max(0, P.est[r] + d); Q.est[r] = Math.max(0, Q.est[r] - d); } fit(P); fit(Q); ev.push({ t: 'trade', p, with: a.with, give: a.give, get: a.get }); break;
      }
      // With 5 or more players, others may build between two turns (S.extra). They ask during the turn; a.p asks, a.on says yes or no longer
      case 'want': { if (!S.extra || !/^(pre|discard|robber|steal|main|roads)$/.test(S.phase) || !S.players[a.p] || a.p === p) return null; S.wants = S.wants.filter(i => i !== a.p); if (a.on) S.wants.push(a.p); ev.push({ t: 'want', p: a.p, on: !!a.on }); break; }
      case 'end': {
        if (S.phase === 'main') { S.from = p; S.line = S.extra ? S.players.map((_, i) => (p + 1 + i) % N).filter(i => i !== p && S.wants.includes(i)) : []; S.wants = []; } else if (S.phase !== 'special') return null;
        if (S.line && S.line.length) { S.cur = S.line.shift(); S.phase = 'special'; ev.push({ t: 'special', p: S.cur }); break; }
        S.cur = ((S.phase === 'special' ? S.from : p) + 1) % N; S.turn++; S.phase = 'pre'; S.rolled = false; S.cardUsed = false; ev.push({ t: 'turn', p: S.cur }); break;
      }
      default: return null;
    }
    win(S, ev); return ev;
  }

  const E = { SIZES, now, use, goalOf, sameClash, RES, LAND, COST, LIMIT, GOAL, TOKENS, PORT_AT, hexes, corners, edges, pips, sum, zero, create, act, rnd, owner, roadOwner, has, roadSpots, villageSpots, setupSpots, townSpots, rates, roadLength, openPoints, points, landmarks, victims, playable, blocked, tradeOk, redClash, farEnough };
  if (typeof module !== 'undefined') module.exports = E; else root.E = E;
})(typeof window === 'undefined' ? globalThis : window);
