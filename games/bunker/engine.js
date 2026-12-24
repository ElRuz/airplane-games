/* The Last Door: rules only. No drawing, no clock. Both phones run this from the same code and get the same shift. */
(function (root) {
  'use strict';
  const FIELDS = ['healer', 'fixer', 'grower', 'scout', 'guard', 'heart'];
  const KEEPSAKE = 6, NONE = 0, TROUBLE = 1;
  const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O
  const RULES = {
    full: { arrivals: 7, beds: 4, checks: 3, nights: { 3: 1, 5: 1, 7: 2 } },
    quick: { arrivals: 5, beds: 3, checks: 2, nights: { 3: 1, 5: 2 } }
  };
  const PAY = { supplies: 4, solve: 4, hidden: -3, confessed: -1, empty: -2, caught: -3, insulted: 2, exposed: -2, reunion: 3, wish: 3 };

  // One quiet twist per disaster: how many hide something, how many bags hold only a keepsake, how many answers the Voice overheard.
  const WORLD = [
    { trouble: 0.5, keepsake: 0.45, rumours: 3 }, // frost
    { trouble: 0.5, keepsake: 0.2, rumours: 3 },  // flood
    { trouble: 0.67, keepsake: 0.45, rumours: 3 }, // bloom
    { trouble: 0.5, keepsake: 0.45, rumours: 3 }, // hush
    { trouble: 0.5, keepsake: 0.45, rumours: 2 }, // dust
    { trouble: 0.5, keepsake: 0.45, rumours: 4 }  // dark
  ];
  // Events are fixed by the match code, so both phones announce the same one before the same arrival.
  const EV = { nocheck: 0, forecast: 1, free: 2, whispers: 3, double: 4, amnesty: 5, again: 6 };

  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash() { let h = 2166136261; for (const v of arguments) for (const c of String(v) + '|') { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const pick = (a, r) => a[Math.floor(r() * a.length)];

  /* A shift is one half of a match: one Keeper, one queue. */
  function shift(seed, o) {
    const R = RULES[o.size], D = WORLD[o.disaster], r = rng(hash(seed, 'shift', o.size, o.disaster)), n = R.arrivals + 2;
    const order = shuffle([0, 1, 2, 3, 4, 5], r), crises = R.beds;
    // Three fields matter this shift. In a full game one of them strikes twice.
    const needs = shuffle(crises === 4 ? [order[0], order[1], order[2], order[Math.floor(r() * 3)]] : order.slice(0, 3), r);
    const trades = shuffle([0, 1, 2, 3, 4, 5].concat(shuffle([0, 1, 2, 3, 4, 5], r)).slice(0, n), r);
    const troubled = shuffle(Array.from({ length: n }, (_, i) => i < Math.round(n * D.trouble)), r);
    const hearts = shuffle([1, 2, 3, 1, 2, 3, 1, 2, 3].slice(0, n), r);
    const faces = shuffle(Array.from({ length: o.faces || 24 }, (_, i) => i), r).slice(0, n);
    const strangers = Array.from({ length: n }, (_, i) => ({
      id: i, face: faces[i], trade: trades[i], bag: r() < D.keepsake ? KEEPSAKE : Math.floor(r() * 6),
      trouble: troubled[i] ? 1 : 0, kind: Math.floor(r() * 1000), hearts: hearts[i], look: Math.floor(r() * 1e9)
    }));
    const quiz = FIELDS.map(() => ({ q: Math.floor(r() * 1000), a: Math.floor(r() * 3) }));
    const rumours = shuffle([0, 1, 2, 3, 4, 5], r).slice(0, D.rumours);
    const passes = shuffle(Array.from({ length: 1000 }, (_, i) => i), r);
    const nights = {}; let k = 0;
    for (const at of Object.keys(R.nights)) nights[at] = Array.from({ length: R.nights[at] }, () => ({ field: needs[k], text: Math.floor(r() * 1000), i: k++ }));
    // One twist on the morning after each night. A second chance is always one of them in a full game.
    const events = {}, mornings = Object.keys(R.nights).map(Number).filter(k => k < R.arrivals).map(k => k + 1), deck = shuffle([0, 1, 2, 3, 4, 5], r);
    mornings.forEach((k, i) => { events[k] = deck[i]; }); if (mornings.length > 1 || r() < 0.5) events[mornings[Math.floor(r() * mornings.length)]] = EV.again;
    // Two people in this queue are looking for each other.
    const pair = shuffle([0, 1, 2, 3, 4, 5].slice(0, R.arrivals), r).slice(0, 2), wishes = { voice: shuffle([0, 1, 2, 3, 4], r), keeper: shuffle([0, 1, 2, 3, 4], r) };
    return { pay: PAY, house: [], seed, rules: R, size: o.size, disaster: o.disaster, needs, nights, strangers, quiz, rumours, passes, events, pair, wishes, firstNight: +Object.keys(R.nights)[0] };
  }
  /* The spoken pass number: who is at the door and what their papers claim. */
  function toPass(S, id, c) { return S.passes[((id * 6 + c.trade) * 7 + c.bag) * 2 + c.trouble]; }
  function fromPass(S, num) { const v = S.passes.indexOf(num); if (v < 0 || v >= S.strangers.length * 84) return null; return { id: Math.floor(v / 84), claim: { trade: Math.floor(v / 14) % 6, bag: Math.floor(v / 2) % 7, trouble: v % 2 } }; }
  const truth = s => ({ trade: s.trade, bag: s.bag, trouble: s.trouble });
  const fits = (s, field) => s.trade === field || s.bag === field;
  /* House rules (0 to 7) change a few numbers for one shift. */
  function applyRules(S, list) { const has = k => (list || []).includes(k), p = S.pay = Object.assign({}, PAY); S.house = list || []; S.rules = Object.assign({}, S.rules, { checks: S.rules.checks + (has(0) ? 1 : 0) }); if (has(1)) p.caught -= 1; if (has(3)) S.strangers.forEach(s => { s.hearts++; }); p.keepsake = has(4) ? 2 : 0; p.family = has(5) ? 3 : 0; if (has(6)) p.wish = 5; if (has(7)) p.insulted += 1; return S; }
  /* Deals words and faces along a road of matches from shuffled decks, so nothing returns until its deck runs out. */
  function deal(S, W, o) {
    const step = o.match * 2 + o.half, deck = (name, n) => shuffle(Array.from({ length: n }, (_, i) => i), rng(hash(o.root, name))), at = (d, i) => d[i % d.length], faces = deck('faces', W.PEOPLE.length), press = deck('press', W.PRESS.length), tr = deck('troubles', W.TROUBLES.length), count = {}, T = S.text = {};
    S.strangers.forEach((s, i) => { s.face = at(faces, step * S.strangers.length + i); });
    if (o.back != null) { const s = S.strangers[S.passes[0] % 4], twin = S.strangers.find(x => x.face === o.back); if (twin) twin.face = s.face; s.face = o.back; }
    T.quiz = W.QUIZ.map((q, t) => at(deck('quiz' + t, q.length), step));
    T.mem = S.strangers.map(s => { const k = count[s.trade] = (count[s.trade] || 0) + 1; return at(deck('mem' + s.trade, W.MEM_TRADE[s.trade].length), step + (k - 1) * 4); });
    T.press = Array.from({ length: S.rules.arrivals + 1 }, (_, i) => [0, 1, 2, 3, 4, 5].map(k => at(press, step * S.rules.arrivals + i + k * 11)));
    let a = 0, b = S.strangers.filter(s => s.trouble).length; T.trouble = S.strangers.map(s => at(tr, step * 5 + (s.trouble ? a++ : b++)));
    T.later = S.strangers.map((s, i) => (step + i) % 3); const flip = hash(o.root, 'flip') % 2; T.crisis = S.needs.map(() => (flip + step) % 2); return S;
  }
  function troubleCost(S, s, claim) { return !s.trouble ? 0 : claim.trouble ? S.pay.confessed : S.pay.hidden; }

  const LINES = ['trade', 'bag', 'trouble'], lies = (S, e) => LINES.filter(k => e.claim[k] !== S.strangers[e.id][k]);
  /* Secret wishes, tested against the log. */
  const WISH = {
    voice: [(S, L) => L.some(e => e.in && S.strangers[e.id].trouble && !e.claim.trouble), (S, L) => L.filter(e => e.in && !lies(S, e).length).length >= 2, (S, L) => L.some(e => e.check && e.claim[e.check] === S.strangers[e.id][e.check]),
      (S, L) => L.some(e => e.in && e.claim.trade !== S.strangers[e.id].trade), (S, L) => L.filter(e => e.in && S.strangers[e.id].hearts >= 3).length >= 2],
    keeper: [(S, L) => L.some(e => e.in && e.claim.trouble), (S, L) => L.some(e => e.check && e.claim[e.check] !== S.strangers[e.id][e.check]), (S, L) => L.filter(e => !e.in).length >= 3,
      (S, L) => L.some((e, i) => e.in && L.some((x, j) => j < i && x.in && x.claim.trade === e.claim.trade)), (S, L) => L.some(e => e.in && e.claim.bag === KEEPSAKE)]
  };
  // The wish arrives after the first night and is one that is not already true.
  function wish(S, log, who) { if (log.length < S.firstNight && log.filter(e => e.in).length < S.rules.beds) return null; const early = log.slice(0, S.firstNight), w = S.wishes[who].find(i => !WISH[who][i](S, early)); return w == null ? null : w; }
  const wishDone = (S, log, who) => { const w = wish(S, log, who); return w != null && WISH[who][w](S, log); };
  const reunited = (S, log) => S.pair.every(id => log.some(e => e.id === id && e.in));

  /* log: [{id, claim, check: null|'trade'|'bag'|'trouble', free, in}], sent: [id|null per crisis] */
  function score(S, log, sent) {
    const P = S.pay; let keeper = P.supplies, voice = 0; const rows = [], said = {}; for (const e of log) if (e.in) said[e.id] = e.claim;
    log.forEach((e, at) => {
      const ev = S.events[at + 1], h = S.strangers[e.id].hearts * (ev === EV.double ? 2 : 1), s = S.strangers[e.id];
      if (e.check) { const lie = e.claim[e.check] !== s[e.check]; voice += lie ? P.caught : P.insulted; rows.push({ who: 'voice', at, id: e.id, why: lie ? 'caught' : 'insulted', n: lie ? P.caught : P.insulted }); }
      if (e.in) { voice += h; rows.push({ who: 'voice', at, id: e.id, why: 'hearts', n: h }); const t = ev === EV.amnesty && e.claim.trouble ? 0 : troubleCost(S, s, e.claim); if (t) { keeper += t; rows.push({ who: 'keeper', at, id: e.id, why: e.claim.trouble ? 'confessed' : 'hidden', n: t }); } }
    });
    S.needs.forEach((f, i) => { const id = sent[i]; const ok = id != null && fits(S.strangers[id], f); if (ok) keeper += P.solve; rows.push({ who: 'keeper', id, why: ok ? 'solved' : 'failed', n: ok ? P.solve : 0, field: f });
      if (id != null && !ok && fits(said[id], f)) { voice += P.exposed; rows.push({ who: 'voice', id, why: 'exposed', n: P.exposed, field: f }); } });
    const empty = S.rules.beds - log.filter(e => e.in).length; if (empty > 0) { keeper += empty * P.empty; rows.push({ who: 'keeper', why: 'empty', n: empty * P.empty }); }
    if (reunited(S, log)) { voice += P.reunion; rows.push({ who: 'voice', why: 'reunion', n: P.reunion }); }
    if (P.family && reunited(S, log)) { keeper += P.family; rows.push({ who: 'keeper', why: 'reunion', n: P.family }); }
    if (P.keepsake) log.forEach(e => { if (e.in && S.strangers[e.id].bag === KEEPSAKE) { keeper += P.keepsake; rows.push({ who: 'keeper', id: e.id, why: 'comfort', n: P.keepsake }); } });
    for (const who of ['keeper', 'voice']) if (wishDone(S, log, who)) { if (who === 'keeper') keeper += P.wish; else voice += P.wish; rows.push({ who, why: 'wish', n: P.wish }); }
    return { keeper, voice, rows };
  }
  /* Match codes: four letters hold size, disaster, events and a seed. */
  const SPAN = 24 ** 4, SEEDS = SPAN / 24;
  function makeCode(o, seed) { let v = ((seed % SEEDS) * 24 + o.size * 12 + (o.events ? 6 : 0) + o.disaster), t = ''; v = (v * 7919 + 1234) % SPAN; for (let i = 0; i < 4; i++) { t = LETTERS[v % 24] + t; v = Math.floor(v / 24); } return t; }
  const INV = (() => { let a = 7919, m = SPAN, x0 = 0, x1 = 1, b = m; while (a > 1) { const q = Math.floor(a / b);[a, b] = [b, a % b];[x0, x1] = [x1 - q * x0, x0]; } return (x1 % m + m) % m; })();
  function readCode(t) { let v = 0; for (const c of t) { const i = LETTERS.indexOf(c); if (i < 0) return null; v = v * 24 + i; } if (t.length !== 4) return null; v = Number(BigInt((v - 1234 + SPAN) % SPAN) * BigInt(INV) % BigInt(SPAN)); const k = v % 24; return { size: k >= 12 ? 1 : 0, events: k % 12 >= 6, disaster: k % 6, seed: Math.floor(v / 24) }; }
  /* The Keeper's closing number: who was sent to each crisis. */
  function toResult(S, log, sent) { const ins = log.filter(e => e.in).map(e => e.id); let v = 0; for (let i = 0; i < S.needs.length; i++) v = v * 5 + (sent[i] == null ? 4 : ins.indexOf(sent[i])); return S.passes[v]; }
  function fromResult(S, log, num) { const ins = log.filter(e => e.in).map(e => e.id); let v = S.passes.indexOf(num); if (v < 0 || v >= 5 ** S.needs.length) return null; const out = []; for (let i = 0; i < S.needs.length; i++) { const k = v % 5; if (k < 4 && k >= ins.length) return null; out.unshift(k === 4 ? null : ins[k]); v = Math.floor(v / 5); } return out; }
  function signs(...v) { const h = hash(...v); return [h % 12, (h >>> 5) % 12, (h >>> 11) % 12]; }

  root.Engine = { VERSION: 2, deal, applyRules, WORLD, EV, makeCode, readCode, toResult, fromResult, signs, LINES, lies, wish, wishDone, reunited, FIELDS, KEEPSAKE, LETTERS, RULES, PAY, rng, hash, shuffle, pick, shift, toPass, fromPass, truth, fits, score };
})(typeof window === 'undefined' ? globalThis : window);
