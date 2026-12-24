// Twinlock puzzles: pure logic, no drawing. Each lock is split into `op` (the phone that works it) and `guide` (the other phone).
// Shared locks (thrones, mosaic, masks) are split into two halves and both phones work them.
(function (root) {
  'use strict';
  const { Rng } = root.Core || require('./core.js').Core;
  const P = {};
  const BEASTS = ['Owl', 'Fox', 'Carp', 'Stag', 'Snake', 'Turtle', 'Raven', 'Wolf', 'Rabbit', 'Bear'];
  const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'];
  const until = (f) => { for (let i = 0; i < 20000; i++) { const x = f(); if (x) return x; } throw new Error('no puzzle found'); };

  // ---------- LOOM: cut threads. The scroll's laws are read again from the top after every cut.
  const COL = ['red', 'gold', 'blue', 'white', 'green'], KNOT = ['plain', 'knotted', 'beaded'];
  const loom = P.loom = { kind: 'pair', name: 'The Loom of Fate' };
  const cnt = (t, f) => t.filter(f).length;
  const COND = {
    many: (s, c) => cnt(s.t, (x) => x.c === c) > 1, none: (s, c) => !cnt(s.t, (x) => x.c === c),
    firstIs: (s, c) => s.t[0].c === c, lastIs: (s, c) => s.t[s.t.length - 1].c === c,
    oneK: (s, k) => cnt(s.t, (x) => x.k === k) === 1,
    beast: (s, b, c) => s.beast === b && cnt(s.t, (x) => x.c === c) > 0,
    more: (s, a, b) => cnt(s.t, (x) => x.c === a) > cnt(s.t, (x) => x.c === b),
    candles: (s, n) => s.candles > n, even: (s) => s.candles % 2 === 0, any: () => true,
  };
  const ACT = {
    first: (s, c) => s.t.findIndex((x) => x.c === c), last: (s, c) => { for (let i = s.t.length - 1; i >= 0; i--) if (s.t[i].c === c) return i; return -1; },
    nth: (s, n) => n, end: (s) => s.t.length - 1, knot: (s, k) => s.t.findIndex((x) => x.k === k),
  };
  loom.rule = (s, rules) => rules.findIndex((r) => COND[r.if[0]](s, ...r.if.slice(1)));
  loom.step = (s, rules) => { const r = rules[loom.rule(s, rules)]; return ACT[r.do[0]](s, ...r.do.slice(1)); };
  loom.mkOp = (R, l) => ({ beast: R.pick(BEASTS.slice(0, 4)), candles: R.range(1, 5), cuts: l ? 3 : 2, t: Array.from({ length: 5 + l }, () => ({ c: R.pick(COL), k: R() < .5 ? 'plain' : R.pick(['knotted', 'beaded']) })) });
  loom.mkGuide = (R, l) => {
    const c = () => R.pick(COL), k = () => R.pick(['knotted', 'beaded']), end = () => R.pick([['nth', 0], ['nth', 1], ['nth', 2], ['end']]);
    const mk = [
      () => { const x = c(); return { if: ['many', x], do: [R.pick(['first', 'last']), x] }; }, () => ({ if: ['none', c()], do: end() }),
      () => ({ if: ['firstIs', c()], do: R.pick([['nth', 1], ['end'], ['nth', 2]]) }), () => ({ if: ['lastIs', c()], do: R.pick([['nth', 0], ['nth', 1]]) }),
      () => { const x = k(); return { if: ['oneK', x], do: ['knot', x] }; }, () => { const x = c(); return { if: ['beast', R.pick(BEASTS.slice(0, 4)), x], do: [R.pick(['first', 'last']), x] }; },
      () => { const [a, b] = R.sample(COL, 2); return { if: ['more', a, b], do: ['last', a] }; }, () => ({ if: ['candles', R.range(2, 3)], do: end() }), () => ({ if: ['even'], do: end() })];
    return { rules: R.sample(mk, 4 + l).map((f) => f()).concat([{ if: ['any'], do: end() }]) };
  };
  loom.solve = (op, g) => { const s = { ...op, t: op.t.map((x, i) => ({ ...x, i })) }, out = []; for (let i = 0; i < op.cuts; i++) { const j = loom.step(s, g.rules); out.push(s.t[j].i); s.t.splice(j, 1); } return out; };
  loom.ok = (op, g) => { const s = { ...op, t: op.t.slice() }, used = new Set(); for (let i = 0; i < op.cuts; i++) { const r = loom.rule(s, g.rules); used.add(r); s.t.splice(loom.step(s, g.rules), 1); } return used.size >= 2 && !(used.size === 2 && used.has(0) && used.has(1)) && new Set(g.rules.map((r) => r.if.join())).size === g.rules.length; };

  // ---------- WEB: five carved stones, one lit. The scroll shows a sky of signs joined by lines; walk the lines through all five.
  const web = P.web = { kind: 'pair', name: 'The Star Web' };
  web.paths = (stones, lit, edges) => {
    const adj = {}; edges.forEach(([a, b]) => { (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); });
    const out = [], go = (p) => { if (p.length === stones.length) { out.push(p); return; } (adj[p[p.length - 1]] || []).forEach((n) => { if (stones.includes(n) && !p.includes(n)) go(p.concat(n)); }); };
    go([lit]); return out;
  };
  web.mkGuide = (R, l) => { // 3 x 4 or 3 x 5 grid of glyphs, lookalikes chosen on purpose
    const rows = 4 + (l > 0 ? 1 : 0), n = rows * 3, fams = R.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, l > 1 ? 5 : 6), pool = [];
    fams.forEach((f) => [0, 1, 2, 3].forEach((v) => pool.push(f * 4 + v)));
    const g = R.sample(pool, n), nodes = g.map((id, i) => ({ g: id, x: i % 3, y: Math.floor(i / 3), jx: R() - .5, jy: R() - .5 })), e = [];
    nodes.forEach((a, i) => { if (a.x < 2) e.push([i, i + 1]); if (a.y < rows - 1) e.push([i, i + 3]); if (a.x < 2 && a.y < rows - 1) e.push(R() < .5 ? [i, i + 4] : [i + 1, i + 3]); });
    return { nodes, edges: R.shuffle(e).slice(0, Math.round(e.length * .62)).map(([a, b]) => [g[a], g[b]]) };
  };
  web.mkOp = (R, l, g) => { const n = l > 1 ? 6 : 5; const s = R.sample(g.nodes.map((x) => x.g), n); return { stones: s, lit: s[R.int(n)] }; };
  web.ok = (op, g) => web.paths(op.stones, op.lit, g.edges).length === 1;
  web.solve = (op, g) => web.paths(op.stones, op.lit, g.edges)[0];
  web.gen = (R, l) => until(() => { const guide = web.mkGuide(R, l); for (let i = 0; i < 40; i++) { const op = web.mkOp(R, l, guide); if (web.ok(op, guide)) return { op, guide }; } });

  // ---------- BREW: reach the goal colour with the bottles at hand. The scroll knows how each bottle changes each colour.
  const LIQ = ['red', 'gold', 'green', 'blue', 'violet', 'white'];
  const ING = ['Salt', 'Honey', 'Moss', 'Bone', 'Feather', 'Pearl', 'Ember', 'Venom'];
  const brew = P.brew = { kind: 'pair', name: 'The Night Cauldron' };
  brew.sols = (op, g) => { let best = [], len = 99; const go = (c, left, p) => { if (p.length && c === op.goal) { if (p.length < len) { len = p.length; best = []; } if (p.length === len) best.push(p); return; } if (p.length >= len) return; const seen = new Set(); left.forEach((b, i) => { if (seen.has(b)) return; seen.add(b); go(g.table[b][c], left.filter((_, j) => j !== i), p.concat(b)); }); }; go(op.start, op.bottles, []); return { best, len }; };
  brew.mkGuide = (R, l) => { const ings = R.sample(ING, 4 + (l ? 1 : 0)), table = {}; ings.forEach((b) => { table[b] = LIQ.map((_, i) => { let x; do x = R.int(6); while (x === i); return x; }); }); return { ings, table }; };
  brew.mkOp = (R, l, g) => { const [start, goal] = R.sample([0, 1, 2, 3, 4, 5], 2); return { start, goal, bottles: Array.from({ length: 4 + (l > 1 ? 1 : 0) }, () => R.pick(g.ings)).sort() }; };
  brew.ok = (op, g) => { const s = brew.sols(op, g); return s.len === (op.bottles.length > 4 ? 4 : 3) && s.best.length <= 2; };
  brew.solve = (op, g) => brew.sols(op, g).best[0];
  brew.gen = (R, l) => until(() => { const guide = brew.mkGuide(R, l); for (let i = 0; i < 60; i++) { const op = brew.mkOp(R, l, guide); if (brew.ok(op, guide)) return { op, guide }; } });

  // ---------- ECHO: the door speaks a word, six stones carry words that sound alike. Spelling matters.
  const FAM = [['rain', 'reign', 'rein'], ['night', 'knight'], ['son', 'sun'], ['pair', 'pear', 'pare'], ['write', 'right', 'rite'], ['sew', 'sow', 'so'], ['flour', 'flower'], ['pray', 'prey'], ['soul', 'sole'], ['wait', 'weight'], ['veil', 'vale'], ['sight', 'site', 'cite'], ['heir', 'air'], ['isle', 'aisle'], ['four', 'for', 'fore'], ['two', 'too', 'to'], ['sea', 'see'], ['tail', 'tale'], ['hole', 'whole'], ['steel', 'steal']];
  const echo = P.echo = { kind: 'pair', name: 'The Echo Gate' };
  const famOf = (w) => FAM.findIndex((f) => f.includes(w));
  // The scroll holds three demands for each mood of the gate; exactly one stone meets all three.
  const EC = {
    len: (w, r, n) => w.length === n, has: (w, r, c) => w.includes(c), lacks: (w, r, c) => !w.includes(c),
    twin: (w, r) => r.stones.some((x) => x !== w && famOf(x) === famOf(w)), alone: (w, r) => !r.stones.some((x) => x !== w && famOf(x) === famOf(w)),
    like: (w, r) => famOf(w) === famOf(r.say), unlike: (w, r) => famOf(w) !== famOf(r.say),
    longer: (w, r) => w.length > r.say.length, notLonger: (w, r) => w.length <= r.say.length,
  };
  echo.fits = (r, g) => r.stones.filter((w) => g.moods[r.mood].every((c) => EC[c[0]](w, r, c[1])));
  echo.mkGuide = (R) => ({ moods: [0, 1, 2].map(() => { const pool = [['len', R.range(4, 5)], ['has', R.pick(['e', 'i', 'r', 's', 'o'])], ['lacks', R.pick(['e', 'i', 'r', 'a', 't'])], [R.pick(['twin', 'alone'])], [R.pick(['like', 'unlike', 'unlike'])], [R.pick(['longer', 'notLonger'])]]; const m = R.sample(pool, 3); return m[0][0] === 'has' && m[1][0] === 'lacks' && m[0][1] === m[1][1] ? pool.slice(3) : m; }) });
  echo.mkOp = (R) => { const moods = R.shuffle([0, 1, 2]); return { rounds: moods.map((mood) => { const f = R.sample(FAM, 4), say = R.pick(f[0]), all = R.shuffle(f.flat().filter((w) => w !== say)); return { mood, say, stones: all.slice(0, 6) }; }) }; };
  echo.ok = (op, g) => op.rounds.every((r) => r.stones.length === 6 && echo.fits(r, g).length === 1) && g.moods.every((m) => new Set(m.map(String)).size === 3);
  // no demand may be idle: dropping any one of them must leave more than one stone
  echo.tight = (op, g) => op.rounds.every((r) => [0, 1, 2].filter((k) => r.stones.filter((w) => g.moods[r.mood].every((c, i) => i === k || EC[c[0]](w, r, c[1]))).length > 1).length >= 2);
  echo.solve = (op, g) => op.rounds.map((r) => echo.fits(r, g)[0]);
  echo.gen = (R, l) => until(() => { const guide = echo.mkGuide(R); const rounds = []; for (const mood of R.shuffle([0, 1, 2])) { let q = null; for (let i = 0; i < 60 && !q; i++) { const r = { ...echo.mkOp(R).rounds[0], mood }; const t = { rounds: [r] }; if (echo.ok(t, guide) && echo.tight(t, guide)) q = r; } if (!q) return null; rounds.push(q); } return { op: { rounds }, guide }; });

  // ---------- SCALES: match the beasts on the left with number stones. One weight is carved on the scales, the rest follows from the scroll.
  const scales = P.scales = { kind: 'pair', name: 'The Judging Scales' };
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  scales.gen = (R, l) => until(() => {
    const n = 3 + l, bs = R.sample(BEASTS, n), w = {}; bs.forEach((b) => { w[b] = R.range(1, 9 + l); });
    if (new Set(Object.values(w)).size < n) return null;
    const eqs = []; for (let i = 1; i < n; i++) {
      const x = bs[i], o = [], pr = bs.slice(0, i);
      pr.forEach((y) => { if (w[x] === 2 * w[y]) o.push({ l: [x], r: [y, y], n: 0 }); if (w[y] === 2 * w[x]) o.push({ l: [y], r: [x, x], n: 0 }); if (w[x] > w[y] && w[x] - w[y] < 6) o.push({ l: [x], r: [y], n: w[x] - w[y] }); if (w[y] > w[x] && w[y] - w[x] < 6) o.push({ l: [y], r: [x], n: w[y] - w[x] }); pr.forEach((z) => { if (y < z && w[x] === w[y] + w[z]) o.push({ l: [x], r: [y, z], n: 0 }, { l: [x], r: [y, z], n: 0 }); }); });
      if (!o.length) return null; const e = o.filter((q) => !q.n); eqs.push(e.length && R() < .75 ? R.pick(e) : R.pick(o));
    }
    if (l && !eqs.some((e) => e.r.length > 1)) return null;
    const left = bs.slice(1).concat(R.sample(bs.slice(1), l ? 1 : 0)).sort(), total = sum(left.map((b) => w[b]));
    if (total > 40) return null;
    let tray = R.sample([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20], 6); if (!scales.subset(tray, total)) return null; tray.sort((a, b) => a - b);
    return { op: { left, anchor: { b: bs[0], w: w[bs[0]] }, tray }, guide: { eqs: R.shuffle(eqs) }, w };
  });
  scales.subset = (tray, t) => { for (let m = 1; m < 1 << tray.length; m++) { const s = tray.filter((_, i) => m >> i & 1); if (sum(s) === t) return s; } return null; };
  scales.totals = (op, g) => { // every total the two halves allow; independent of how the puzzle was made
    const bs = [...new Set(g.eqs.flatMap((e) => e.l.concat(e.r)).concat(op.left, op.anchor.b))], w = {}, out = new Set();
    const okSoFar = () => g.eqs.every((e) => { const all = e.l.concat(e.r); return all.some((b) => !(b in w)) || sum(e.l.map((b) => w[b])) === sum(e.r.map((b) => w[b])) + e.n; });
    const go = (i) => { if (i === bs.length) { out.add(sum(op.left.map((b) => w[b]))); return; } const b = bs[i]; for (let v = 1; v <= 15; v++) { if (b === op.anchor.b && v !== op.anchor.w) continue; w[b] = v; if (okSoFar()) go(i + 1); delete w[b]; } };
    go(0); return [...out];
  };
  scales.solve = (op, g) => scales.subset(op.tray, scales.totals(op, g)[0]);

  // ---------- FERRY: the boat phone sees half of the reefs, the chart phone sees the other half and the harbour.
  const ferry = P.ferry = { kind: 'pair', name: 'The Drowned Sea' };
  ferry.path = (N, a, b, bad) => { const prev = { [a]: -1 }, q = [a]; while (q.length) { const c = q.shift(); if (c === b) { const p = []; for (let x = b; x !== -1; x = prev[x]) p.unshift(x); return p; } const x = c % N, y = (c - x) / N;[[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]].forEach(([i, j]) => { const d = j * N + i; if (i < 0 || j < 0 || i >= N || j >= N || d in prev || bad.has(d)) return; prev[d] = c; q.push(d); }); } return null; };
  ferry.gen = (R, l) => until(() => {
    const N = l ? 6 : 5, all = R.shuffle([...Array(N * N).keys()]), boat = all[0], harbour = all[1], nr = (l ? 12 : 8) + (l > 1 ? 2 : 0);
    const reef = all.slice(2, 2 + nr), A = reef.slice(0, nr >> 1), B = reef.slice(nr >> 1), marks = all.slice(2 + nr, 5 + nr).map((c, i) => ({ c, b: BEASTS[(R.int(3) + i * 3) % 9] }));
    const p = ferry.path(N, boat, harbour, new Set(reef)), a = ferry.path(N, boat, harbour, new Set(A)), b = ferry.path(N, boat, harbour, new Set(B));
    if (!p || p.length < (l ? 8 : 6) || a.length >= p.length || b.length >= p.length) return null;
    return { op: { N, boat, reefs: A, marks }, guide: { N, harbour, reefs: B, marks } };
  });
  ferry.solve = (op, g) => ferry.path(op.N, op.boat, g.harbour, new Set(op.reefs.concat(g.reefs)));

  // ---------- HALL: you walk, only your partner sees the blades.
  const hall = P.hall = { kind: 'pair', name: 'The Hall of Blades', live: true };
  hall.gen = (R, l) => { const n = 5 + l, bs = R.sample(BEASTS, n); return { op: { gates: bs }, guide: { n, gates: R.shuffle(bs.map((b) => ({ b, T: 5200 + R.int(2400), ph: R.int(6000), open: 2300 - l * 250 }))) } }; };
  hall.openAt = (g, t, slack) => { const x = ((t + g.ph) % g.T + g.T) % g.T; return x >= -(slack || 0) && x <= g.open + (slack || 0) || x >= g.T - (slack || 0); };
  hall.solve = (op) => op.gates;

  // ---------- SERPENT: each phone fights one head; the other phone holds the bestiary for it.
  const EYE = ['red', 'gold', 'green', 'white'], HORN = ['no horns', 'two horns', 'a crown'], AURA = ['fire', 'water', 'wind', 'stone'], JAW = ['open', 'shut'];
  const MOVE = ['Shield', 'Mirror', 'Spear', 'Song', 'Chain', 'Leap'];
  const serpent = P.serpent = { kind: 'pair', name: 'Umbra, the Two-Headed', boss: true };
  const hit = (a, c) => Object.keys(c).every((k) => k === 'not' ? a.eye !== c.not : a[k] === c[k]);
  serpent.rule = (a, rules) => rules.findIndex((r) => hit(a, r.if));
  serpent.mkGuide = (R, l) => ({ pages: [0, 1].map(() => {
    const rules = R.sample([() => ({ eye: R.pick(EYE), jaw: R.pick(JAW) }), () => ({ aura: R.pick(AURA), horn: R.pick(HORN) }), () => ({ aura: R.pick(AURA), not: R.pick(EYE) }), () => ({ horn: R.pick(HORN), jaw: R.pick(JAW) }), () => ({ eye: R.pick(EYE), aura: R.pick(AURA) }), () => ({ eye: R.pick(EYE) })], 4 + (l > 1 ? 1 : 0)).map((f) => ({ if: f() }));
    rules.push({ if: {} }); const m = R.shuffle(MOVE); rules.forEach((r, i) => { r.do = m[i]; }); return rules;
  }) });
  serpent.mkOp = (R) => ({ attacks: Array.from({ length: 6 }, () => ({ eye: R.pick(EYE), horn: R.pick(HORN), jaw: R.pick(JAW), aura: R.pick(AURA) })) });
  serpent.solve = (op, g) => op.attacks.map((a, i) => { const p = g.pages[i < 3 ? 0 : 1]; return p[serpent.rule(a, p)].do; });
  serpent.ok = (op, g) => { const s = serpent.solve(op, g); return new Set(s.slice(0, 3)).size === 3 && new Set(s.slice(3)).size === 3; };

  [loom, serpent].forEach((q) => { q.gen = (R, l) => until(() => { const guide = q.mkGuide(R, l), op = q.mkOp(R, l, guide); return q.ok(op, guide) ? { op, guide } : null; }); });

  // ---------- THRONES (shared): seat the spirits. Each phone hears half of the testimony.
  const SPIRITS = ['Ash', 'Brook', 'Gale', 'Flint', 'Thorn', 'Echo'];
  const perms = (n) => { const out = [], go = (p) => { if (p.length === n) { out.push(p); return; } for (let i = 0; i < n; i++) if (!p.includes(i)) go(p.concat(i)); }; go([]); return out; };
  const PERM = {}; const permsOf = (n) => PERM[n] || (PERM[n] = perms(n)); // p[seat] = spirit
  const thrones = P.thrones = { kind: 'joint', name: 'The Empty Thrones' };
  const TC = { left: (s, a, b) => s[a] < s[b], beside: (s, a, b) => Math.abs(s[a] - s[b]) === 1, apart: (s, a, b) => Math.abs(s[a] - s[b]) !== 1, end: (s, a, _, n) => s[a] === 0 || s[a] === n - 1, notAt: (s, a, k) => s[a] !== k, gap: (s, a, b) => Math.abs(s[a] - s[b]) === 2, inner: (s, a, _, n) => s[a] > 0 && s[a] < n - 1 };
  const inv = (p) => { const s = []; p.forEach((x, i) => { s[x] = i; }); return s; };
  thrones.fits = (n, clues) => permsOf(n).filter((p) => { const s = inv(p); return clues.every((c) => TC[c[0]](s, c[1], c[2], n)); });
  thrones.gen = (R, l) => until(() => {
    const n = 4 + l, sol = R.pick(permsOf(n)), s = inv(sol), all = [];
    for (let a = 0; a < n; a++) { ['end', 'inner'].forEach((k) => { if (TC[k](s, a, 0, n)) all.push([k, a]); }); for (let k = 0; k < n; k++) if (k !== s[a]) all.push(['notAt', a, k]); for (let b = 0; b < n; b++) if (a !== b) ['left', 'beside', 'apart', 'gap'].forEach((k) => { if ((k === 'left' || a < b) && TC[k](s, a, b, n)) all.push([k, a, b]); }); }
    let set = R.sample(all, 14 + 4 * l); if (thrones.fits(n, set).length !== 1) return null;
    for (const c of set.slice()) { const t = set.filter((x) => x !== c); if (thrones.fits(n, t).length === 1) set = t; }
    if (set.length < 4 || set.length > 6 + l) return null;
    const h = set.length >> 1, A = set.slice(0, h), B = set.slice(h), need = [4, 6, 10][l];
    if (thrones.fits(n, A).length < need || thrones.fits(n, B).length < need) return null;
    return { n, halves: R() < .5 ? [A, B] : [B, A], sol };
  });

  // ---------- MOSAIC (shared): one phone has the row counts, the other the column counts.
  const mosaic = P.mosaic = { kind: 'joint', name: 'The Broken Mosaic' };
  const runs = (a) => { const o = []; let k = 0; a.forEach((v) => { if (v) k++; else if (k) { o.push(k); k = 0; } }); if (k) o.push(k); return o; };
  const LINES = {}; const linesOf = (n) => LINES[n] || (LINES[n] = (() => { const m = {}; for (let i = 0; i < 1 << n; i++) { const a = Array.from({ length: n }, (_, j) => i >> j & 1); (m[runs(a)] = m[runs(a)] || []).push(a); } return m; })());
  mosaic.count = (n, rows, cols, cap) => { // solutions with rows known; cols may be null
    const L = linesOf(n); if (!cols) return rows.reduce((p, r) => p * L[r].length, 1);
    let c = 0; const colL = cols.map((q) => L[q]);
    const go = (y, cand) => { if (c >= cap) return; if (y === n) { c++; return; } for (const r of L[rows[y]]) { const nx = []; let ok = true; for (let x = 0; x < n && ok; x++) { nx[x] = cand[x].filter((l) => l[y] === r[x]); ok = nx[x].length > 0; } if (ok) go(y + 1, nx); } };
    go(0, colL); return c;
  };
  mosaic.gen = (R, l) => until(() => { const n = 4 + l, g = Array.from({ length: n }, () => Array.from({ length: n }, () => (R() < .56 ? 1 : 0))), rows = g.map(runs), cols = g[0].map((_, x) => runs(g.map((r) => r[x]))); const on = sum(g.flat()); if (on < n * n * .4 || on > n * n * .7 || rows.concat(cols).some((r) => !r.length)) return null; const a = mosaic.count(n, rows), b = mosaic.count(n, cols); if (a < 24 || b < 24 || mosaic.count(n, rows, cols, 2) !== 1) return null; return { n, halves: [rows, cols], sol: g }; });

  // ---------- MASKS (shared): five doors, some masks lie. Each phone hears half of the masks.
  const masks = P.masks = { kind: 'joint', name: 'The Honest Liars' };
  const MC = { is: (d, a) => d === a, not: (d, a) => d !== a, or: (d, a, b) => d === a || d === b, odd: (d) => d % 2 === 0, even: (d) => d % 2 === 1, above: (d, a) => d > a, below: (d, a) => d < a };
  const NAMES = ['Tiger', 'Heron', 'Monkey', 'Ox', 'Moth', 'Toad'];
  masks.doors = (st, lies, known) => { // doors that fit when only `known` masks are heard
    const m = st.length, out = []; for (let d = 0; d < 5; d++) { let ok = false; for (let t = 0; t < 1 << m && !ok; t++) { let L = 0; for (let i = 0; i < m; i++) if (!(t >> i & 1)) L++; if (L !== lies) continue; ok = known.every((i) => { const s = st[i], v = s[0] === 'lies' ? !(t >> s[1] & 1) : MC[s[0]](d, s[1], s[2]); return v === !!(t >> i & 1); }); } if (ok) out.push(d); } return out;
  };
  masks.gen = (R, l) => ({ rounds: [0, 1, 2].map((q) => until(() => {
    const m = l > 1 ? 6 : 4, names = R.sample(NAMES, m), lies = R.range(1, m === 6 ? 3 : 2), refs = l && q ? 1 + (l > 1 ? 1 : 0) : 0;
    const st = Array.from({ length: m }, (_, i) => { if (i < refs * 2 && i % 2 === 0) return ['lies', i + 1]; const k = R.pick(['is', 'not', 'or', 'or', 'odd', 'even', 'above', 'below']); if (k === 'or') return [k, ...R.sample([0, 1, 2, 3, 4], 2).sort()]; if (k === 'above') return [k, R.range(1, 2)]; if (k === 'below') return [k, R.range(2, 3)]; return k === 'odd' || k === 'even' ? [k] : [k, R.int(5)]; });
    if (new Set(st.map(String)).size < m) return null;
    const all = [...Array(m).keys()], A = all.filter((i) => i % 2 === 0), B = all.filter((i) => i % 2), D = masks.doors(st, lies, all);
    if (D.length !== 1 || masks.doors(st, lies, A).length < 3 || masks.doors(st, lies, B).length < 3) return null;
    return { names, lies, st, halves: [A, B], sol: D[0] };
  })) });

  // ---------- ORRERY (shared): one set of levers moves both skies. Each phone sees only its own planet.
  const orrery = P.orrery = { kind: 'joint', name: 'The Twin Orrery' };
  orrery.fits = (z, halves) => { const n = z.levers, top = z.max, out = []; const go = (p) => { if (p.length === n) { if (sum(p) && halves.every((h) => (h.at + sum(p.map((v, i) => v * h.step[i]))) % 8 === 0)) out.push(p); return; } for (let v = 0; v <= top; v++) go(p.concat(v)); }; go([]); return out; };
  orrery.gen = (R, l) => until(() => {
    const levers = l > 1 ? 4 : 3, max = l > 1 ? 2 : 3, sol = Array.from({ length: levers }, () => R.range(0, max)); if (sol.filter(Boolean).length < 2) return null;
    const half = () => { const step = Array.from({ length: levers }, () => R.range(0, 4)); return { step, at: ((-sum(step.map((s, i) => s * sol[i]))) % 8 + 8) % 8 }; };
    const z = { levers, max, halves: [half(), half()], sol };
    if (z.halves.some((h) => !h.at || h.step.filter(Boolean).length < levers - (l > 1 ? 1 : 0) || new Set(h.step).size < 2 || orrery.fits(z, [h]).length < 5)) return null;
    return orrery.fits(z, z.halves).length === 1 ? z : null;
  });

  // ---------- IDOLS (shared): two totems of three beasts. What you know is mostly about the other one.
  const IB = ['Owl', 'Wolf', 'Carp', 'Stag'];
  const idols = P.idols = { kind: 'joint', name: 'The Twin Idols' };
  const IC = { is: (a, s, v) => a[s] === v, not: (a, s, v) => a[s] !== v, same: (a, s, t) => a[s] === a[t], diff: (a, s, t) => a[s] !== a[t], count: (a, v, n) => a.filter((x) => x === v).length === n, all3: (a, k) => new Set(a.slice(k * 3, k * 3 + 3)).size === 3 };
  const ALL6 = []; for (let i = 0; i < 4096; i++) ALL6.push([0, 1, 2, 3, 4, 5].map((k) => i >> (2 * k) & 3));
  idols.fits = (cl) => ALL6.filter((a) => cl.every((c) => IC[c[0]](a, c[1], c[2])));
  idols.own = (cl, side) => new Set(idols.fits(cl).map((a) => a.slice(side * 3, side * 3 + 3).join(''))).size;
  idols.gen = (R, l) => until(() => {
    const sol = R.pick(ALL6), all = []; if (new Set(sol).size < 3) return null;
    for (let s = 0; s < 6; s++) { all.push(['not', s, (sol[s] + R.range(1, 3)) % 4]); for (let t = s + 1; t < 6; t++) all.push([sol[s] === sol[t] ? 'same' : 'diff', s, t]); }
    const one = R.int(6); all.push(['is', one, sol[one]]); for (let v = 0; v < 4; v++) all.push(['count', v, sol.filter((x) => x === v).length]); [0, 1].forEach((k) => { if (new Set(sol.slice(k * 3, k * 3 + 3)).size === 3) all.push(['all3', k]); });
    let set = R.sample(all, 16); if (idols.fits(set).length !== 1) return null;
    for (const c of set.slice()) { const t = set.filter((x) => x !== c); if (idols.fits(t).length === 1) set = t; }
    if (set.length < 6 || set.length > 7 + l) return null;
    // hand each clue to the phone it says least about
    const w = set.map((c) => { const q = c[0] === 'count' ? 0 : c[0] === 'all3' ? (c[1] ? 1 : -1) : ['same', 'diff'].includes(c[0]) ? (c[1] > 2 ? 1 : -1) + (c[2] > 2 ? 1 : -1) : (c[1] > 2 ? 1 : -1); return { c, q: q + R() * .5 }; }).sort((a, b) => b.q - a.q).map((x) => x.c), h = set.length >> 1;
    const halves = [w.slice(0, h), w.slice(h)]; if (halves.some((q, k) => idols.own(q, k) < 8)) return null;
    return { halves, sol };
  });

  // ---------- LAMP: not a riddle. Each keeper chooses alone, and the seal carries the choice.
  P.lamp = { kind: 'choice', name: 'The Lamp', gen: () => ({ op: {}, guide: {} }) };

  root.Puzzles = { P, BEASTS, COL, KNOT, LIQ, ING, EYE, HORN, AURA, JAW, MOVE, SPIRITS, ORD, IB, make: (type, key, l) => P[type].gen(Rng(key), l) };
})(typeof module !== 'undefined' ? module.exports : (window.TL = window.TL || {}));
