/* Shelter Nine: rules only. The phone that holds the game runs act(); every other phone gets view(), which never contains a card that player may not see. */
(function (root) {
'use strict';
const C = root.Cards, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/* votes in rounds 1 to 5, by number of characters. What is left is the number of places. */
const VOTES = { 1: [0, 0, 0, 0, 0], 2: [0, 0, 0, 0, 0], 3: [0, 0, 0, 0, 1], 4: [0, 0, 0, 1, 1], 5: [0, 0, 1, 1, 1], 6: [0, 0, 1, 1, 1], 7: [0, 1, 1, 1, 1], 8: [0, 1, 1, 1, 1], 9: [0, 1, 1, 1, 2], 10: [0, 1, 1, 1, 2] };
const seats = n => n - VOTES[n].reduce((a, b) => a + b, 0);
function rand(S) { S.rng = (S.rng + 0x6D2B79F5) >>> 0; let t = S.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function mix(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const kinds = S => C.KINDS.concat(S.opts.more ? C.MORE : []);
const sum = l => l.reduce((a, b) => a + b, 0);
/* left: this person went away for good, so the place no longer exists. out: voted out (1, 2, ...), or -1 for a place at the door that disappeared */
const outsiders = S => S.chars.map((c, i) => i).filter(i => S.chars[i].out && !S.chars[i].left);
const live = S => S.chars.map((c, i) => i).filter(i => !S.chars[i].out);

function create(names, opts, seed, now) {
  const S = { v: 2, born: now || 0, here: names.map(() => true), rng: seed >>> 0, opts: { story: opts.story !== false, more: !!opts.more, timer: opts.timer !== false }, players: names.map(n => ({ name: String(n).slice(0, 14) })), chars: [], decks: {}, bunker: [], round: 0, starter: -1, phase: 'intro', since: now || 0, ready: {}, fx: { double: {}, mute: {}, shield: {} }, silent: {}, votes: {}, peeks: [], log: [], outs: 0 };
  const each = names.length < 4 ? 2 : 1;
  for (const k of C.KINDS.concat(C.MORE, ['bunker', 'threat', 'cat'])) S.decks[k] = mix(S, C.DECKS[k].map((_, i) => i));
  S.decks.spec = mix(S, C.SPEC.map((_, i) => i));
  for (let e = 0; e < each; e++) names.forEach((_, p) => S.chars.push({ p, n: each > 1 ? e + 1 : 0, cards: {}, open: {}, extra: [], spec: S.decks.spec.pop(), used: false, out: 0 }));
  for (const c of S.chars) for (const k of kinds(S)) c.cards[k] = S.decks[k].pop();
  S.chars.forEach((c, i) => { if (C.SPEC[c.spec].k !== 'bond') return; for (let j = 1; j < S.chars.length; j++) { const t = (i + j) % S.chars.length; if (S.chars[t].p !== c.p) { c.bond = t; break; } } });
  S.cat = S.decks.cat.pop(); for (let i = 0; i < 5; i++) S.bunker.push({ id: S.decks.bunker.pop(), open: false });
  S.goal = S.chars.length >= 8 ? 'rebirth' : 'rescue'; S.seats = seats(S.chars.length);
  return S;
}
const go = (S, phase, now) => { S.phase = phase; S.since = now; S.ready = {}; };
const log = (S, k, o) => { S.log.push(Object.assign({ k, r: S.round, n: S.logN = (S.logN || 0) + 1 }, o)); if (S.log.length > 150) S.log.shift(); };
const next = (S, i) => { for (let j = 1; j <= S.chars.length; j++) { const t = (i + j) % S.chars.length; if (!S.chars[t].out) return t; } };
function round(S, now) {
  if (S.round === 5) return enter(S, now);
  S.round++; S.starter = S.starter < 0 ? live(S)[Math.floor(rand(S) * live(S).length)] : next(S, S.starter);
  S.left = (S.plan || VOTES[S.chars.length])[S.round - 1]; log(S, 'round', {}); go(S, 'explore', now);
}
const closed = (S, i) => kinds(S).filter(k => !S.chars[i].open[k]);
function turnTo(S, now) { go(S, 'reveal', now); S.talk = false; if (S.round > 1 || S.chars[S.queue[S.turn]].open.prof) if (!closed(S, S.queue[S.turn]).length) S.talk = true; }
/* expelled people keep voting to the end */
/* whom the table waits for: everybody who has not left and whose phone is connected */
const waits = S => S.players.map((_, p) => p).filter(p => !S.players[p].left && S.here[p]);
const voters = S => S.chars.map((c, i) => i).filter(i => !S.chars[i].left && !S.fx.mute[i] && !S.silent[i] && targets(S, i).length);
const cands = S => (S.tied || live(S)).filter(i => !S.fx.shield[i]);
const targets = (S, i) => cands(S).filter(t => t !== i);
function startVote(S, now) { S.votes = {}; S.tally = null; go(S, 'vote', now); if (S.tied && cands(S).length === 1) return expel(S, cands(S)[0], 'last', now); if (!voters(S).length) count(S, now); }
function tidyVotes(S, now) { for (const v of Object.keys(S.votes)) if (!voters(S).includes(+v) || !targets(S, +v).includes(S.votes[v])) delete S.votes[v]; if (S.phase === 'vote') maybeCount(S, now); }
function maybeCount(S, now) { const l = voters(S), h = l.filter(v => S.here[S.chars[v].p]); if ((h.length || !l.length) && h.every(v => own(S.votes, v))) count(S, now); }
function count(S, now) {
  const sum = {}; for (const v in S.votes) { const t = S.votes[v]; if (t >= 0) sum[t] = (sum[t] || 0) + (S.fx.double[v] ? 2 : 1); }
  const top = Math.max(0, ...Object.values(sum)), list = cands(S).filter(i => (sum[i] || 0) === top);
  S.tally = { votes: Object.assign({}, S.votes), sum, top: list, again: !!S.tied, double: Object.keys(S.fx.double).map(Number) }; go(S, 'tally', now);
}
function expel(S, i, how, now) {
  const c = S.chars[i]; c.out = ++S.outs; S.left--; S.last = { i, how }; log(S, 'out', { i, how });
  S.chars.forEach((b, j) => { if (b.bond === i && !b.used) { b.used = true; S.silent[j] = true; log(S, 'bond', { i: j, t: i }); } });
  S.fx = { double: {}, mute: {}, shield: {} }; S.tied = null; go(S, 'gone', now);
}
function enter(S, now) { S.chars.forEach(c => { for (const k of kinds(S)) c.open[k] = true; }); log(S, 'enter', {}); go(S, 'enter', now); }
const pair = (S, l) => { const f = s => l.some(i => { const b = C.DECKS.bio[S.chars[i].cards.bio]; return b.sex === s && b.kids; }); return f('f') && f('m'); };

/* ---------- the finale */
function finale(S, now) {
  const ins = live(S), outs = outsiders(S), th = () => ({ k: 'threat', id: S.decks.threat.pop() }), cat = () => ({ k: 'cat', id: S.cat });
  S.fin = { g: 0, d: 0, groups: [{ in: true, chars: ins, dangers: [cat(), th()] }, { in: false, chars: outs, dangers: [cat(), th(), th()] }] }; if (!outs.length) S.fin.groups.length = 1;
  for (const g of S.fin.groups) Object.assign(g, { useful: {}, ballots: {}, safe: [], kept: [], beaten: [], lost: [], steps: [] });
  go(S, 'judge', now);
}
const group = S => S.fin.groups[S.fin.g];
const helpers = (S, g) => g.chars.map(i => 'c' + i).concat(g.in ? S.bunker.map((b, i) => b.open ? 'b' + i : '').filter(Boolean) : []);
function judged(S, now) {
  const g = group(S), n = Object.keys(g.ballots).length;
  for (const h of helpers(S, g)) { const yes = Object.values(g.ballots).filter(b => b.includes(h)).length; if (n && yes * 2 >= n) (g.useful[h] = g.useful[h] || []).push(S.fin.d); }
  g.ballots = {}; S.fin.d++; if (S.fin.d < g.dangers.length) return go(S, 'judge', now);
  g.deck = mix(S, g.chars.map(i => 'c' + i).concat(Object.keys(g.useful).filter(h => h[0] === 'b'), g.dangers.map((_, i) => 'd' + i))); go(S, 'story', now);
}
const usefulFor = (g, h, d) => own(g.useful, h) && g.useful[h].includes(d);
function flip(S, now) {
  const g = group(S), x = g.deck.pop(), n = +x.slice(1), step = { x }; g.steps.push(step); S.since = now; S.ready = {};
  if (x[0] === 'c') { g.safe.push(n); step.r = 'safe'; } else if (x[0] === 'b') { g.kept.push(n); step.r = 'kept'; }
  else {
    const b = g.kept.find(i => usefulFor(g, 'b' + i, n)); if (b !== undefined) { g.kept.splice(g.kept.indexOf(b), 1); g.beaten.push(n); step.r = 'tool'; step.by = b; }
    else { const heroes = g.safe.filter(i => usefulFor(g, 'c' + i, n)); if (heroes.length) { g.ask = { d: n, heroes, no: [] }; step.r = 'ask'; return go(S, 'hero', now); } doom(g, step); }
  }
  settle(S, now);
}
const doom = (g, step) => { g.lost = g.deck.filter(x => x[0] === 'c').map(x => +x.slice(1)); step.r = 'doom'; step.lost = g.lost; g.deck = []; };
function settle(S, now) { const g = group(S); g.over = !g.deck.some(x => x[0] === 'c'); go(S, g.over ? 'groupEnd' : 'story', now); }
function nextGroup(S, now) { const g = S.fin.groups[1]; if (S.fin.g === 0 && g && g.chars.length) { S.fin.g = 1; S.fin.d = 0; return go(S, 'judge', now); } return finish(S, now); }
function finish(S, now) {
  const win = []; if (S.fin) S.fin.groups.forEach(g => { const l = g.chars.filter(i => !g.lost.includes(i)); g.pair = pair(S, l); if (S.goal === 'rescue' || g.pair) win.push(...l); });
  else { const l = live(S); S.pair = pair(S, l); if (S.goal === 'rescue' || S.pair) win.push(...l); }
  S.win = win; go(S, 'end', now);
}
function advance(S, now) {
  switch (S.phase) {
    case 'intro': return round(S, now);
    case 'discuss': return startVote(S, now);
    case 'tally': { const t = S.tally; if (t.top.length === 1) return expel(S, t.top[0], 'votes', now); if (!t.again) { S.tied = t.top; S.queue = t.top.slice(); S.turn = 0; S.talk = true; log(S, 'tie', { l: t.top }); return go(S, 'defence', now); } return expel(S, t.top[Math.floor(rand(S) * t.top.length)], 'lot', now); }
    case 'gone': return S.left > 0 ? startVote(S, now) : round(S, now);
    case 'enter': return S.opts.story ? finale(S, now) : finish(S, now);
    case 'groupEnd': return nextGroup(S, now);
  }
}
const READY = ['intro', 'discuss', 'tally', 'gone', 'enter', 'groupEnd'];
const PLAYABLE = ['intro', 'explore', 'reveal', 'discuss', 'vote', 'tally', 'defence', 'gone'];

/* can this card be played now? '' or the reason why not */
function blocked(S, i) {
  const c = S.chars[i], s = C.SPEC[c.spec]; if (c.used) return 'used'; if (s.when === 'auto') return 'auto'; if (!PLAYABLE.includes(S.phase)) return 'late';
  if (s.when === 'tally') return S.phase === 'tally' ? '' : 'tally';
  if (s.when === 'vote') { if (S.phase === 'tally') return 'counted'; if (S.phase === 'gone' && !S.left && S.round === 5) return 'late'; if (S.silent[i] && s.k === 'double') return 'silent'; if (s.k === 'shield' && c.out) return 'expelled'; }
  if (['swap', 'redraw'].includes(s.k) && c.out) return 'expelled'; if (['loot', 'extra'].includes(s.k) && c.out) return 'expelled';
  if (s.k === 'mix' && live(S).filter(j => S.chars[j].open[s.c]).length < 2) return 'few';
  if (s.t && !options(S, i).length) return 'none'; return '';
}
/* whom or what it can be aimed at */
function options(S, i) {
  const s = C.SPEC[S.chars[i].spec], all = S.chars.map((_, j) => j);
  if (s.t === 'b') return S.bunker.map((b, j) => b.open ? j : -1).filter(j => j >= 0);
  if (s.t === 'x') return all.filter(j => S.chars[j].out && !S.chars[j].left && j !== i && !S.chars[j].robbed);
  if (s.t === 'a') return all.filter(j => !S.chars[j].left && j !== i && !S.silent[j] && !S.fx.mute[j]);
  return live(S).filter(j => j !== i && (s.k === 'expose' || s.k === 'peek' ? aims(S, s, j).length : s.k === 'guard' ? !S.fx.shield[j] && cands(S).length > 2 : true));
}
const aims = (S, s, j) => s.c === '?' ? closed(S, j) : S.chars[j].open[s.c] ? [] : [s.c];
function play(S, i, a, now) {
  const why = blocked(S, i); if (why) return why; const c = S.chars[i], s = C.SPEC[c.spec], t = a.t, o = { i, s: c.spec };
  if (s.k === 'shield' && cands(S).length < 3 && S.phase !== 'gone') return 'few';
  if (s.t) { if (!Number.isInteger(t) || !options(S, i).includes(t)) return 'target'; o.t = t; }
  if (s.c === '?') { if (!aims(S, s, t).includes(a.c)) return 'target'; o.c = a.c; }
  const T = s.t && s.t !== 'b' ? S.chars[t] : null, draw = k => S.decks[k].pop();
  c.used = true;
  switch (s.k) {
    case 'swap': [c.cards[s.c], T.cards[s.c]] = [T.cards[s.c], c.cards[s.c]]; break;
    case 'redraw': c.cards[s.c] = draw(s.c); break;
    case 'curse': T.cards[s.c] = draw(s.c); break;
    case 'mix': { const l = live(S).filter(j => S.chars[j].open[s.c]), ids = mix(S, l.map(j => S.chars[j].cards[s.c])); l.forEach((j, n) => { S.chars[j].cards[s.c] = ids[n]; }); break; }
    case 'expose': { const k = o.c || s.c; T.open[k] = true; o.c = k; break; }
    case 'peek': S.peeks.push({ p: c.p, t, k: a.c, id: T.cards[a.c] }); break;
    case 'double': S.fx.double[i] = 1; break; case 'mute': S.fx.mute[t] = 1; break; case 'shield': S.fx.shield[i] = 1; break; case 'guard': S.fx.shield[t] = 1; break;
    case 'refit': o.was = S.bunker[t].id; S.bunker[t].id = draw('bunker'); break;
    case 'annex': S.bunker.push({ id: draw('bunker'), open: true }); break;
    case 'news': o.was = S.cat; S.cat = draw('cat'); break;
    case 'loot': T.robbed = true; T.open.bag = true; c.extra.push(T.cards.bag); break;
    case 'extra': c.extra.push(draw('bag')); break;
  }
  log(S, 'play', o); if (s.k === 'recount') startVote(S, now); else if (['mute', 'shield', 'guard'].includes(s.k)) tidyVotes(S, now);
  if (S.phase === 'reveal' && !S.talk && !closed(S, S.queue[S.turn]).length) S.talk = true;
  return '';
}
/* ---------- somebody leaves for good. The place disappears, and the number of places and votes follows the people who are left */
function step(S, now) { S.turn++; S.shown = null; if (S.turn < S.queue.length) { if (S.phase === 'reveal') turnTo(S, now); else S.since = now; return; } turnsOver(S, now); }
function turnsOver(S, now) { if (S.phase === 'defence') startVote(S, now); else if (S.left) go(S, 'discuss', now); else round(S, now); }
function adapt(S) {
  const row = VOTES[Math.max(1, S.chars.length - S.doorLeft)], n = live(S).length, need = Math.max(0, Math.min(sum(row) - S.outs, n - 1)), r = S.round; S.seats = n - need; S.goal = S.chars.length - S.doorLeft >= 8 ? 'rebirth' : 'rescue'; if (!r) { S.plan = row.slice(); return; }
  const plan = (S.plan || VOTES[S.chars.length]).slice(0, r), tail = row.slice(r), cut = Math.max(0, S.left - need); S.left -= cut; plan[r - 1] -= cut; let d = need - S.left - sum(tail);
  for (let j = tail.length - 1; j >= 0 && d < 0; j--) { const x = Math.min(tail[j], -d); tail[j] -= x; d += x; } if (d > 0) { if (tail.length) tail[tail.length - 1] += d; else { S.left += d; plan[r - 1] += d; } } S.plan = plan.concat(tail);
}
/* too few people to go on */
function stop(S, now) { S.chars.forEach(c => { for (const k of kinds(S)) c.open[k] = true; }); S.fin = null; S.over = true; S.win = S.chars.map((_, i) => i).filter(i => !S.chars[i].left); go(S, 'end', now); }
function depart(S, p, now) {
  if (S.phase === 'end' || !S.players[p] || S.players[p].left) return 'late'; const ph = S.phase, l = S.chars.map((_, i) => i).filter(i => S.chars[i].p === p), is = i => l.includes(i), door = l.filter(i => !S.chars[i].out), early = !S.fin;
  S.players[p].left = true; S.here[p] = false; delete S.ready[p]; log(S, 'left', { p, d: early ? door.length : 0 }); if (early) S.doorLeft = (S.doorLeft || 0) + door.length;
  for (const i of l) { S.chars[i].left = true; if (!S.chars[i].out) S.chars[i].out = -1; if (S.votes) delete S.votes[i]; }
  S.chars.forEach((b, j) => { if (b.left || b.used || !is(b.bond)) return; delete b.bond; for (let k = 1; k < S.chars.length; k++) { const t = (j + k) % S.chars.length; if (!S.chars[t].out && S.chars[t].p !== b.p) { b.bond = t; break; } } });
  if (S.players.filter(q => !q.left).length < 2) { stop(S, now); return ''; }
  if (S.fin) { afterwards(S, l, now); return ''; }
  const n = live(S).length; if (!n) { stop(S, now); return ''; } if (ph === 'enter') return ''; if (n === 1) { enter(S, now); return ''; }
  adapt(S); if (ph === 'explore' && is(S.starter)) S.starter = next(S, S.starter);
  const tied = S.tied && S.tied.some(is); if (tied) S.tied = null;
  if (['discuss', 'vote', 'tally', 'defence'].includes(ph)) { if (!S.left) { S.tied = null; round(S, now); return ''; } if (tied && ph !== 'tally') { startVote(S, now); return ''; } }
  if (ph === 'tally' && (tied || S.tally.top.some(is))) { startVote(S, now); return ''; } if (ph === 'vote') tidyVotes(S, now);
  if (ph === 'reveal' || ph === 'defence') { const was = S.queue[S.turn], k = S.queue.slice(0, S.turn).filter(is).length; S.queue = S.queue.filter(i => !is(i)); S.turn -= k; if (is(was)) { S.shown = null; if (S.turn >= S.queue.length) turnsOver(S, now); else if (ph === 'reveal') turnTo(S, now); else S.since = now; } }
  return '';
}
/* the same after the door has closed */
function afterwards(S, l, now) {
  const is = i => l.includes(i), ph = S.phase; for (const g of S.fin.groups) { for (const k of ['chars', 'safe', 'lost']) g[k] = g[k].filter(i => !is(i)); if (g.deck) g.deck = g.deck.filter(x => x[0] !== 'c' || !is(+x.slice(1))); for (const i of l) { delete g.useful['c' + i]; delete g.ballots['p' + S.chars[i].p]; } for (const k in g.ballots) g.ballots[k] = g.ballots[k].filter(h => h[0] !== 'c' || !is(+h.slice(1))); }
  const g = group(S); if (!g.chars.length) { g.ask = null; nextGroup(S, now); return; } if (ph === 'hero') { const q = g.ask; q.heroes = q.heroes.filter(i => !is(i)); q.no = q.no.filter(i => !is(i)); refused(S, now); } else if (ph === 'story') settle(S, now);
}
/* everybody who could help has refused, or is not here */
function refused(S, now) { const g = group(S), q = g.ask; if (q.heroes.some(i => !q.no.includes(i) && S.here[S.chars[i].p])) return; g.ask = null; doom(g, g.steps[g.steps.length - 1]); settle(S, now); }
/* nobody waits for a phone that has lost its connection: its turn is passed over, and the others are enough */
function nudge(S, now) {
  const off = i => !S.here[S.chars[i].p], w = waits(S); if (S.phase === 'end' || !w.length) return;
  for (let k = 0; k < 99 && live(S).some(i => !off(i)); k++) { if (S.phase === 'explore' && off(S.starter)) move(S, S.chars[S.starter].p, { m: 'explore' }, now); else if (['reveal', 'defence'].includes(S.phase) && off(S.queue[S.turn])) step(S, now); else break; }
  if (S.phase === 'vote') maybeCount(S, now); const n = w.filter(q => S.ready[q]).length; if (n && READY.includes(S.phase) && n >= w.length) return advance(S, now);
  if (S.phase === 'judge') { const b = group(S).ballots; if (Object.keys(b).length && w.every(q => own(b, 'p' + q))) judged(S, now); } else if (S.phase === 'hero') refused(S, now);
}
function act(S, p, a, now, host) { if (!S.here) S.here = S.players.map(() => true); const e = move(S, p, a, now, host); if (!e) nudge(S, now); return e; }

/* p: who acts (-1: the shared phone, may do anything open to somebody). host may push on when somebody is away. '' or the reason for a refusal */
function move(S, p, a, now, host) {
  if (!a || typeof a !== 'object') return 'bad'; const mine = i => Number.isInteger(i) && i >= 0 && i < S.chars.length && (p === -1 || S.chars[i].p === p);
  switch (a.m) {
    case 'ready': { if (!READY.includes(S.phase)) return 'late'; if (a.at !== undefined && a.at !== S.phase) return 'late'; if (p === -1) { advance(S, now); return ''; } S.ready[p] = 1; return ''; }
    case 'leave': return depart(S, host && Number.isInteger(a.p) ? a.p : p, now);
    /* from the phone that holds the game: who is connected */
    case 'here': { if (!host || !Array.isArray(a.l)) return 'turn'; S.here = S.players.map((x, q) => !!a.l[q] && !x.left); return ''; }
    case 'explore': { if (S.phase !== 'explore') return 'late'; if (!mine(S.starter) && !host) return 'turn'; S.bunker[S.round - 1].open = true; log(S, 'bunker', { b: S.round - 1, id: S.bunker[S.round - 1].id }); S.queue = []; let i = S.starter; do { S.queue.push(i); i = next(S, i); } while (i !== S.starter); S.turn = 0; turnTo(S, now); return ''; }
    case 'reveal': { if (S.phase !== 'reveal' || S.talk) return 'late'; const i = S.queue[S.turn]; if (!mine(i)) return 'turn'; const c = S.chars[i], first = S.round === 1 && !c.open.prof; if (!closed(S, i).includes(a.k)) return 'bad'; if (first && a.k !== 'prof') return 'prof'; c.open[a.k] = true; S.talk = true; S.shown = a.k; S.since = now; log(S, 'open', { i, c: a.k, id: c.cards[a.k] }); return ''; }
    case 'done': { if (!['reveal', 'defence'].includes(S.phase) || !S.talk) return 'late'; if (!mine(S.queue[S.turn]) && !host) return 'turn'; step(S, now); return ''; }
    case 'vote': { if (S.phase !== 'vote') return 'late'; if (!mine(a.i) || !voters(S).includes(a.i)) return 'turn'; if (own(S.votes, a.i)) return 'used'; if (!targets(S, a.i).includes(a.t)) return 'target'; S.votes[a.i] = a.t; maybeCount(S, now); return ''; }
    case 'play': return mine(a.i) ? play(S, a.i, a, now) : 'turn';
    case 'judge': { if (S.phase !== 'judge' || a.d !== S.fin.d || a.g !== S.fin.g) return 'late'; const g = group(S), ok = helpers(S, g); if (!Array.isArray(a.yes) || a.yes.length > 20 || a.yes.some(h => !ok.includes(h))) return 'bad'; g.ballots['p' + p] = a.yes.slice(); if (p === -1) judged(S, now); return ''; }
    case 'flip': { if (S.phase !== 'story' || a.n !== group(S).steps.length) return 'late'; flip(S, now); return ''; }
    case 'hero': { if (S.phase !== 'hero') return 'late'; const g = group(S), q = g.ask, step = g.steps[g.steps.length - 1]; if (!mine(a.i) || !q.heroes.includes(a.i) || q.no.includes(a.i)) return 'turn'; if (a.yes) { step.r = 'hero'; step.by = a.i; g.beaten.push(q.d); g.safe.splice(g.safe.indexOf(a.i), 1); g.deck.push('c' + a.i); mix(S, g.deck); g.ask = null; settle(S, now); } else { q.no.push(a.i); if (q.no.length === q.heroes.length) { g.ask = null; doom(g, step); settle(S, now); } } return ''; }
    case 'force': { if (!host) return 'turn'; if (READY.includes(S.phase)) { advance(S, now); return ''; }
      if (S.phase === 'explore') return act(S, p, { m: 'explore' }, now, true); if (S.phase === 'defence' || (S.phase === 'reveal' && S.talk)) return act(S, p, { m: 'done' }, now, true);
      if (S.phase === 'reveal') { const i = S.queue[S.turn], l = closed(S, i), k = S.round === 1 && l.includes('prof') ? 'prof' : l[Math.floor(rand(S) * l.length)]; return act(S, S.chars[i].p, { m: 'reveal', k }, now); }
      if (S.phase === 'vote') { count(S, now); return ''; } if (S.phase === 'judge') { if (!Object.keys(group(S).ballots).length) return 'bad'; judged(S, now); return ''; } if (S.phase === 'story') { flip(S, now); return ''; }
      if (S.phase === 'hero') { const g = group(S), step = g.steps[g.steps.length - 1]; g.ask = null; doom(g, step); settle(S, now); return ''; } return 'late'; }
  }
  return 'bad';
}
/* what player p may know. p = -1: only what lies open on the table */
function view(S, p, now) {
  const V = JSON.parse(JSON.stringify(S)), end = S.phase === 'end', all = ['enter', 'judge', 'story', 'hero', 'groupEnd', 'end'].includes(S.phase); delete V.rng; delete V.decks; V.me = p; V.ago = Math.max(0, (now || 0) - S.since); delete V.since;
  V.kinds = kinds(S); V.table = S.plan || VOTES[S.chars.length]; V.count = S.chars.length - (S.doorLeft || 0); V.wait = S.here ? waits(S) : S.players.map((_, q) => q); delete V.here; V.inside = live(S).length;
  V.chars.forEach((c, i) => { const me = c.p === p; if (me && !c.used) { c.why = blocked(S, i); c.opts = C.SPEC[c.spec].t ? options(S, i) : null; if (c.opts && C.SPEC[c.spec].c === '?') c.aims = Object.fromEntries(c.opts.map(j => [j, aims(S, C.SPEC[c.spec], j)])); } if (!me) { for (const k of V.kinds) if (!c.open[k]) c.cards[k] = null; if (!c.used && !end) { c.spec = null; } if (!c.used) delete c.bond; } });
  V.bunker.forEach(b => { if (!b.open) b.id = null; }); V.peeks = V.peeks.filter(k => k.p === p && !all);
  if (S.phase === 'vote') { V.voters = voters(S); V.voted = Object.keys(S.votes).map(Number); V.targets = {}; for (const i of V.voters) if (S.chars[i].p === p || p === -1) V.targets[i] = targets(S, i); for (const v in V.votes) if (p === -1 || S.chars[v].p !== p) delete V.votes[v]; } else delete V.votes;
  if (V.fin) V.fin.groups.forEach((g, n) => { if (g.deck) { g.rest = g.deck.slice().sort(); delete g.deck; } g.voted = Object.keys(g.ballots).map(k => +k.slice(1)); g.ballots = {}; if (n === S.fin.g) g.helpers = helpers(S, S.fin.groups[n]); if (n > S.fin.g) g.dangers = []; else if (S.phase === 'judge' && n === S.fin.g) g.dangers = g.dangers.slice(0, S.fin.d + 1); });
  return V;
}
root.Engine = { VOTES, seats, create, act, view, cands, voters, targets, closed, blocked, options };
})(typeof window === 'undefined' ? globalThis : window);
