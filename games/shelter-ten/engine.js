/* Shelter Ten: rules only. The phone that holds the game runs act(); every other phone gets view(), which never contains a card that player may not see. */
(function (root) {
'use strict';
const C = root.Cards, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/* votes in rounds 1 to 5, by number of characters. What is left is the number of places. */
const VOTES = { 1: [0, 0, 0, 0, 0], 2: [0, 0, 0, 0, 0], 3: [0, 0, 0, 0, 1], 4: [0, 0, 0, 1, 1], 5: [0, 0, 1, 1, 1], 6: [0, 0, 1, 1, 1], 7: [0, 1, 1, 1, 1], 8: [0, 1, 1, 1, 1], 9: [0, 1, 1, 1, 2], 10: [0, 1, 1, 1, 2], 11: [0, 1, 1, 2, 2], 12: [0, 1, 1, 2, 2], 13: [0, 1, 2, 2, 2], 14: [0, 1, 2, 2, 2], 15: [0, 2, 2, 2, 2], 16: [0, 2, 2, 2, 2], 17: [1, 2, 2, 2, 2], 18: [1, 2, 2, 2, 2], 19: [1, 2, 2, 2, 3], 20: [1, 2, 2, 2, 3] };
const MAX = 20;
const SPREAD = 5, ROOM = 300000;
const seats = n => n - VOTES[n].reduce((a, b) => a + b, 0);
function rand(S) { S.rng = (S.rng + 0x6D2B79F5) >>> 0; let t = S.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function mix(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/* like mix, but cards this phone has seen in earlier games go to the bottom, the latest of them deepest. Cards are drawn from the end */
function fresh(S, k, a) { const m = (S.past && S.past[k]) || {}; return mix(S, a).map((id, i) => [id, i]).sort((x, y) => (m[y[0]] || 0) - (m[x[0]] || 0) || x[1] - y[1]).map(x => x[0]); }
const kinds = S => C.KINDS.concat(S.opts.more ? C.MORE : []);
const sum = l => l.reduce((a, b) => a + b, 0);
/* left: this person went away for good, so the place no longer exists. out: voted out (1, 2, ...), or -1 for a place at the door that disappeared */
const outsiders = S => S.chars.map((c, i) => i).filter(i => S.chars[i].out && !S.chars[i].left);
const live = S => S.chars.map((c, i) => i).filter(i => !S.chars[i].out);

const draw = (S, k, n) => { const d = S.decks[k]; return d.splice(d.length - 1 - (Number.isInteger(n) && n >= 0 && n < SPREAD && n < d.length ? n : 0), 1)[0]; };
/* past: { kind: { card: number of the last game it was seen in, from 1 } } */
function create(names, opts, seed, now, past) {
  const S = { v: 5, born: now || 0, past: past || {}, rng: seed >>> 0, opts: { teams: opts.teams !== false, more: !!opts.more, timer: opts.timer !== false }, players: names.map(n => ({ name: String(n).slice(0, 14) })), chars: [], decks: {}, bunker: [], round: 0, starter: -1, phase: 'fate', since: now || 0, ready: {}, fx: { double: {}, mute: {}, shield: {} }, silent: {}, votes: {}, peeks: [], log: [], outs: 0, camp: { finds: [], spread: null, round: 0 }, here: names.map(() => true) };
  const each = names.length < 4 ? 2 : 1; S.duo = each > 1;
  for (const k of C.KINDS.concat(C.MORE, ['bunker', 'threat', 'wild', 'supply', 'cat', 'spec'])) S.decks[k] = fresh(S, k, (k === 'spec' ? C.SPEC : C.DECKS[k]).map((_, i) => i));
  for (let e = 0; e < each; e++) names.forEach((_, p) => S.chars.push({ p, n: each > 1 ? e + 1 : 0, cards: {}, open: {}, extra: [], spec: null, used: false, out: 0 }));
  /* everything lies face down: a spread for the disaster, one for every kind of card, five shelter cards */
  S.fate = S.decks.cat.splice(-7); S.picker = Math.floor(rand(S) * S.chars.length); S.cat = null; S.pools = {};
  for (const k of dealt(S)) S.pools[k] = S.decks[k].splice(-(S.chars.length + 5)).map(id => ({ id, by: -1 }));
  for (let i = 0; i < 5; i++) S.bunker.push({ id: S.decks.bunker.pop(), open: false });
  S.seats = seats(S.chars.length);
  return S;
}
const dealt = S => kinds(S).concat('spec'), missing = (S, i) => dealt(S).filter(k => !S.pools[k].some(x => x.by === i));
function take(S, i, k, n) { const x = S.pools[k][n]; x.by = i; const c = S.chars[i]; if (k !== 'spec') { c.cards[k] = x.id; return; } c.spec = x.id; if (C.SPEC[x.id].k === 'bond') for (let j = 1; j < S.chars.length; j++) { const t = (i + j) % S.chars.length; if (S.chars[t].p !== c.p && !S.chars[t].left) { c.bond = t; break; } } }
function dealRest(S, i) { for (const k of missing(S, i)) { const l = S.pools[k].map((x, n) => x.by < 0 ? n : -1).filter(n => n >= 0); take(S, i, k, l[Math.floor(rand(S) * l.length)]); } }
function dealtAll(S, now) { for (const k of dealt(S)) S.decks[k] = fresh(S, k, S.decks[k].concat(S.pools[k].filter(x => x.by < 0).map(x => x.id))); S.pools = null; round(S, now); }
/* people outside collect one supply card in every round, because they have no shelter */
function campDraw(S) { if (!S.opts.teams || S.duo || !outsiders(S).length || S.camp.round === S.round) return; campAuto(S); S.camp.round = S.round; S.camp.spread = S.decks.supply.splice(-5); }
function campPick(S, n) { S.camp.finds.push(S.camp.spread[n]); S.camp.spread.splice(n, 1); S.decks.supply = fresh(S, 'supply', S.decks.supply.concat(S.camp.spread)); S.camp.spread = null; }
function campAuto(S) { if (S.camp.spread) campPick(S, Math.floor(rand(S) * S.camp.spread.length)); }
const go = (S, phase, now) => { S.phase = phase; S.since = now; S.ready = {}; };
const log = (S, k, o) => { S.log.push(Object.assign({ k, r: S.round, n: S.logN = (S.logN || 0) + 1 }, o)); if (S.log.length > 150) S.log.shift(); };
const next = (S, i) => { for (let j = 1; j <= S.chars.length; j++) { const t = (i + j) % S.chars.length; if (!S.chars[t].out) return t; } };
function round(S, now) {
  if (S.round === 5) return S.opts.teams ? enter(S, now) : finish(S, now);
  S.round++; S.starter = S.starter < 0 ? live(S)[Math.floor(rand(S) * live(S).length)] : next(S, S.starter);
  S.left = (S.plan || VOTES[S.chars.length])[S.round - 1]; campDraw(S); log(S, 'round', {}); go(S, 'explore', now);
}
const closed = (S, i) => kinds(S).filter(k => !S.chars[i].open[k]);
function turnTo(S, now) { go(S, 'reveal', now); S.talk = false; if (S.round > 1 || S.chars[S.queue[S.turn]].open.prof) if (!closed(S, S.queue[S.turn]).length) S.talk = true; }
/* whoever is voted out has left the game: no votes, no moves, nobody waits for them */
const inGame = S => S.players.map((_, p) => p).filter(p => S.chars.some(c => c.p === p && !c.out));
/* at a big table seven in ten are enough to go on. Everybody still picks their own cards */
const waits = S => inGame(S).filter(p => S.here[p]);
const quorum = S => { const n = waits(S).length; return n > 10 && S.phase !== 'draw' ? Math.ceil(n * .7) : n; };
const voters = S => live(S).filter(i => !S.fx.mute[i] && !S.silent[i] && targets(S, i).length);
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
  S.fx = { double: {}, mute: {}, shield: {} }; S.tied = null; campDraw(S); go(S, 'gone', now);
}
const openAll = S => S.chars.forEach(c => { for (const k of kinds(S)) c.open[k] = true; });
function enter(S, now) { campAuto(S); openAll(S); log(S, 'enter', {}); go(S, 'enter', now); }
const pair = (S, l) => { const f = s => l.some(i => { const b = C.DECKS.bio[S.chars[i].cards.bio]; return b.sex === s && b.kids; }); return f('f') && f('m'); };

/* ---------- two teams: both rooms answer their threats at the same time, then judge each other */
function rooms(S, now) {
  const t = (ins, l) => ({ in: ins, chars: l, spread: S.decks[ins ? 'threat' : 'wild'].splice(-12).map(id => ({ id, by: -1 })), answer: {}, sealed: false });
  S.teams = [t(true, live(S))]; if (!S.duo) { const l = outsiders(S); if (l.length) S.teams.push(t(false, l)); else S.alone = true; } S.roomsAt = now; go(S, 'rooms', now);
}
const team = (S, p) => p === -1 || !S.teams ? -1 : S.duo ? 0 : S.teams.findIndex(t => t.chars.some(i => S.chars[i].p === p));
const threatOf = (t, i) => { const x = t.spread.find(x => x.by === i); return x ? x.id : null; };
/* c: a person, g: baggage, e: second baggage, r: a shelter card, s: a supply card. Each works once. */
function helpers(S, t) {
  const l = t.chars.map(i => 'c' + i); for (const i of t.chars) { if (!S.chars[i].robbed) l.push('g' + i); S.chars[i].extra.forEach((_, j) => l.push('e' + i + '.' + j)); }
  return l.concat(t.in ? S.bunker.map((b, j) => b.open ? 'r' + j : '').filter(Boolean) : S.camp.finds.map((_, j) => 's' + j));
}
function pickThreat(S, t, i, n) { t.spread[n].by = i; }
function seal(S, t, now) { for (const i of t.chars) if (threatOf(t, i) === null) { const l = t.spread.map((x, n) => x.by < 0 ? n : -1).filter(n => n >= 0); pickThreat(S, t, i, l[Math.floor(rand(S) * l.length)]); } t.sealed = true; if (deserted(S)) return alone(S, now); if (S.teams.every(t => t.sealed)) court(S, now); }
const deserted = S => S.teams.length > 1 && S.teams[0].sealed && !S.teams[1].sealed && !S.players.some((_, q) => S.here[q] && team(S, q) === 1);
/* nobody is left outside: those inside finish alone */
function alone(S, now) { S.teams.length = 1; S.alone = true; if (S.teams[0].sealed) court(S, now); }
function court(S, now) { S.cases = []; S.teams.forEach((t, g) => t.chars.forEach(i => S.cases.push({ g, i, th: threatOf(t, i), h: t.answer[i] || null, votes: {}, ok: null }))); S.at = 0; caseOpen(S, now); }
function caseOpen(S, now) { const c = S.cases[S.at]; if (c.h) return go(S, 'court', now); c.ok = false; go(S, 'verdict', now); }
/* the other team judges. With one team only, or if the others have left, the rest of the same team does */
function jurors(S) {
  const c = S.cases[S.at], all = S.players.map((_, p) => p).filter(p => !S.players[p].left), here = l => l.filter(p => S.here[p]), owner = S.chars[c.i].p; if (S.duo) return here(all).length ? here(all) : all;
  const other = here(all.filter(p => team(S, p) !== c.g && team(S, p) >= 0)); if (other.length) return other; const own = here(all.filter(p => team(S, p) === c.g && p !== owner)); return own.length ? own : [owner];
}
function decide(S, now, late) { const c = S.cases[S.at], j = jurors(S), v = j.filter(p => own(c.votes, p)); if (!late && v.length < j.length) return; const yes = v.filter(p => c.votes[p]).length; c.yes = yes; c.no = v.length - yes; c.ok = v.length > 0 && yes * 2 >= v.length; go(S, 'verdict', now); }
function finish(S, now) {
  openAll(S); S.camp.spread = null; if (!S.cases) { S.win = live(S); return go(S, 'end', now); }
  if (S.teams.length > 1 && !S.teams[1].chars.length) { S.teams.length = 1; S.alone = true; }
  const r = S.teams.map((t, g) => { const alive = S.cases.filter(c => c.g === g && c.ok && !S.chars[c.i].left).map(c => c.i); return { alive, size: t.chars.length, pair: pair(S, alive) }; }); S.result = r;
  if (r.length === 1) { S.win = r[0].alive; S.winner = r[0].alive.length ? 0 : -2; return go(S, 'end', now); }
  const d = r[0].alive.length * r[1].size - r[1].alive.length * r[0].size, none = !r[0].alive.length && !r[1].alive.length; S.winner = none ? -2 : d > 0 ? 0 : d < 0 ? 1 : r[0].pair !== r[1].pair ? (r[0].pair ? 0 : 1) : -1; S.byPair = !none && !d && S.winner >= 0;
  S.win = S.winner >= 0 ? S.teams[S.winner].chars.slice() : []; go(S, 'end', now);
}
function advance(S, now) {
  switch (S.phase) {
    case 'intro': return go(S, 'draw', now);
    case 'draw': S.chars.forEach((c, i) => { if (!c.left) dealRest(S, i); }); return dealtAll(S, now);
    case 'discuss': return startVote(S, now);
    case 'tally': { const t = S.tally; if (t.top.length === 1) return expel(S, t.top[0], 'votes', now); if (!t.again) { S.tied = t.top; S.queue = t.top.slice(); S.turn = 0; S.talk = true; log(S, 'tie', { l: t.top }); return go(S, 'defence', now); } return expel(S, t.top[Math.floor(rand(S) * t.top.length)], 'lot', now); }
    case 'gone': return S.left > 0 ? startVote(S, now) : round(S, now);
    case 'enter': return rooms(S, now);
    case 'verdict': S.at++; return S.at < S.cases.length ? caseOpen(S, now) : finish(S, now);
  }
}
const READY = ['intro', 'draw', 'discuss', 'tally', 'gone', 'enter', 'verdict'], ANYONE = ['gone', 'verdict'];
const PLAYABLE = ['explore', 'reveal', 'discuss', 'vote', 'tally', 'defence', 'gone'];

/* can this card be played now? '' or the reason why not */
function blocked(S, i) {
  const c = S.chars[i], s = C.SPEC[c.spec]; if (!s) return 'late'; if (c.used) return 'used'; if (c.out) return 'expelled'; if (s.when === 'auto') return 'auto'; if (!PLAYABLE.includes(S.phase)) return 'late';
  if (s.when === 'tally') return S.phase === 'tally' ? '' : 'tally';
  if (s.when === 'vote') { if (S.phase === 'tally') return 'counted'; if (S.phase === 'gone' && !S.left && S.round === 5) return 'late'; if (S.silent[i] && s.k === 'double') return 'silent'; }
  if (s.k === 'mix' && live(S).filter(j => S.chars[j].open[s.c]).length < 2) return 'few';
  if (s.t && !options(S, i).length) return 'none'; return '';
}
/* whom or what it can be aimed at */
function options(S, i) {
  const s = C.SPEC[S.chars[i].spec], all = S.chars.map((_, j) => j);
  if (s.t === 'b') return S.bunker.map((b, j) => b.open ? j : -1).filter(j => j >= 0);
  if (s.t === 'x') return all.filter(j => S.chars[j].out && !S.chars[j].left && j !== i && !S.chars[j].robbed);
  if (s.t === 'a') return live(S).filter(j => j !== i && !S.silent[j] && !S.fx.mute[j]);
  return live(S).filter(j => j !== i && (s.k === 'expose' || s.k === 'peek' ? aims(S, s, j).length : s.k === 'guard' ? !S.fx.shield[j] && cands(S).length > 2 : true));
}
const aims = (S, s, j) => s.c === '?' ? closed(S, j) : S.chars[j].open[s.c] ? [] : [s.c];
function play(S, i, a, now) {
  const why = blocked(S, i); if (why) return why; const c = S.chars[i], s = C.SPEC[c.spec], t = a.t, o = { i, s: c.spec };
  if (s.k === 'shield' && cands(S).length < 3 && S.phase !== 'gone') return 'few';
  if (s.t) { if (!Number.isInteger(t) || !options(S, i).includes(t)) return 'target'; o.t = t; }
  if (s.c === '?') { if (!aims(S, s, t).includes(a.c)) return 'target'; o.c = a.c; }
  const T = s.t && s.t !== 'b' ? S.chars[t] : null, pull = k => draw(S, k, a.n);
  c.used = true;
  switch (s.k) {
    case 'swap': [c.cards[s.c], T.cards[s.c]] = [T.cards[s.c], c.cards[s.c]]; break;
    case 'redraw': c.cards[s.c] = pull(s.c); break;
    case 'curse': T.cards[s.c] = pull(s.c); break;
    case 'mix': { const l = live(S).filter(j => S.chars[j].open[s.c]), ids = mix(S, l.map(j => S.chars[j].cards[s.c])); l.forEach((j, n) => { S.chars[j].cards[s.c] = ids[n]; }); break; }
    case 'expose': { const k = o.c || s.c; T.open[k] = true; o.c = k; break; }
    case 'peek': S.peeks.push({ p: c.p, t, k: a.c, id: T.cards[a.c] }); break;
    case 'double': S.fx.double[i] = 1; break; case 'mute': S.fx.mute[t] = 1; break; case 'shield': S.fx.shield[i] = 1; break; case 'guard': S.fx.shield[t] = 1; break;
    case 'refit': o.was = S.bunker[t].id; S.bunker[t].id = pull('bunker'); break;
    case 'annex': S.bunker.push({ id: pull('bunker'), open: true }); break;
    case 'news': o.was = S.cat; S.cat = pull('cat'); break;
    case 'loot': T.robbed = true; T.open.bag = true; c.extra.push(T.cards.bag); break;
    case 'extra': c.extra.push(pull('bag')); break;
  }
  log(S, 'play', o); if (s.k === 'recount') startVote(S, now); else if (['mute', 'shield', 'guard'].includes(s.k)) tidyVotes(S, now);
  if (S.phase === 'reveal' && !S.talk && !closed(S, S.queue[S.turn]).length) S.talk = true;
  return '';
}
/* ---------- somebody leaves for good. The place disappears, and the number of places and votes follows the people who are left */
function step(S, now) { S.turn++; S.shown = null; if (S.turn < S.queue.length) { if (S.phase === 'reveal') turnTo(S, now); else S.since = now; return; } turnsOver(S, now); }
function turnsOver(S, now) { if (S.phase === 'defence') startVote(S, now); else if (S.left) go(S, 'discuss', now); else round(S, now); }
function adapt(S) {
  const row = VOTES[Math.max(1, S.chars.length - S.doorLeft)], n = live(S).length, need = Math.max(0, Math.min(sum(row) - S.outs, n - 1)), r = S.round; S.seats = n - need; if (!r) { S.plan = row.slice(); return; }
  const plan = (S.plan || VOTES[S.chars.length]).slice(0, r), tail = row.slice(r), cut = Math.max(0, S.left - need); S.left -= cut; plan[r - 1] -= cut; let d = need - S.left - sum(tail);
  for (let j = tail.length - 1; j >= 0 && d < 0; j--) { const x = Math.min(tail[j], -d); tail[j] -= x; d += x; } if (d > 0) { if (tail.length) tail[tail.length - 1] += d; else { S.left += d; plan[r - 1] += d; } } S.plan = plan.concat(tail);
}
/* too few people to go on */
function stop(S, now) { if (S.fate) { S.cat = S.fate[0]; S.fate = null; } if (S.pools) S.pools = null; else openAll(S); S.camp.spread = null; S.over = true; S.win = S.chars.map((_, i) => i).filter(i => !S.chars[i].left); go(S, 'end', now); }
function depart(S, p, now) {
  if (S.phase === 'end' || !S.players[p] || S.players[p].left) return 'late'; const ph = S.phase, l = S.chars.map((_, i) => i).filter(i => S.chars[i].p === p), is = i => l.includes(i), door = l.filter(i => !S.chars[i].out), early = !S.teams;
  S.players[p].left = true; S.here[p] = false; delete S.ready[p]; log(S, 'left', { p, d: early ? door.length : 0 }); if (early) S.doorLeft = (S.doorLeft || 0) + door.length;
  for (const i of l) { S.chars[i].left = true; if (!S.chars[i].out) S.chars[i].out = -1; if (S.votes) delete S.votes[i]; }
  S.chars.forEach((b, j) => { if (b.left || b.used || !is(b.bond)) return; delete b.bond; for (let k = 1; k < S.chars.length; k++) { const t = (j + k) % S.chars.length; if (!S.chars[t].out && S.chars[t].p !== b.p) { b.bond = t; break; } } });
  if (S.players.filter(q => !q.left).length < 2) { stop(S, now); return ''; }
  if (S.teams) { afterwards(S, l, now); return ''; }
  const n = live(S).length; if (!n) { stop(S, now); return ''; } if (ph === 'enter') return ''; if (n === 1) { if (S.opts.teams && !S.duo) enter(S, now); else finish(S, now); return ''; }
  if (S.pools) for (const k in S.pools) for (const x of S.pools[k]) if (is(x.by)) { const c = S.chars[x.by]; if (k === 'spec') c.spec = null; else delete c.cards[k]; x.by = -1; }
  adapt(S); if (is(S.picker) && S.fate) S.picker = live(S)[Math.floor(rand(S) * n)]; if (ph === 'explore' && is(S.starter)) S.starter = next(S, S.starter);
  const tied = S.tied && S.tied.some(is); if (tied) S.tied = null;
  if (['discuss', 'vote', 'tally', 'defence'].includes(ph)) { if (!S.left) { S.tied = null; round(S, now); return ''; } if (tied && ph !== 'tally') { startVote(S, now); return ''; } }
  if (ph === 'tally' && (tied || S.tally.top.some(is))) { startVote(S, now); return ''; } if (ph === 'vote') tidyVotes(S, now);
  if (ph === 'reveal' || ph === 'defence') { const was = S.queue[S.turn], k = S.queue.slice(0, S.turn).filter(is).length; S.queue = S.queue.filter(i => !is(i)); S.turn -= k; if (is(was)) { S.shown = null; if (S.turn >= S.queue.length) turnsOver(S, now); else if (ph === 'reveal') turnTo(S, now); else S.since = now; } }
  return '';
}
/* the same after the door has closed */
function afterwards(S, l, now) {
  const is = i => l.includes(i), cur = S.cases && S.cases[S.at];
  for (const t of S.teams) { t.chars = t.chars.filter(i => !is(i)); if (S.cases) continue; for (const x of t.spread) if (is(x.by)) x.by = -1; for (const i of l) delete t.answer[i]; if (!t.sealed) { const ok = helpers(S, t); for (const i in t.answer) if (!ok.includes(t.answer[i])) delete t.answer[i]; } }
  if (!S.teams[0].chars.length) return stop(S, now); if (!S.cases) { if (S.teams.length > 1 && (!S.teams[1].chars.length || deserted(S))) alone(S, now); return; }
  S.cases = S.cases.filter((c, n) => !is(c.i) || n < S.at || (n === S.at && S.phase === 'verdict')); if (S.phase !== 'court') return; if (is(cur.i)) return S.at < S.cases.length ? caseOpen(S, now) : finish(S, now); decide(S, now);
}
/* nobody waits for a phone that has lost its connection: its turn is passed over, and the others are enough */
function nudge(S, now) {
  const off = i => !S.here[S.chars[i].p]; if (S.phase === 'end' || !waits(S).length) return;
  for (let k = 0; k < 99; k++) {
    if (S.phase === 'fate' && off(S.picker)) move(S, S.chars[S.picker].p, { m: 'fate', n: Math.floor(rand(S) * S.fate.length) }, now); else if (S.phase === 'explore' && off(S.starter)) move(S, S.chars[S.starter].p, { m: 'explore' }, now); else if (['reveal', 'defence'].includes(S.phase) && off(S.queue[S.turn])) step(S, now); else break;
  }
  if (S.phase === 'vote') maybeCount(S, now); const n = waits(S).filter(q => S.ready[q]).length; if (n && READY.includes(S.phase) && !ANYONE.includes(S.phase) && n >= quorum(S)) advance(S, now);
}
function act(S, p, a, now, host) { const e = move(S, p, a, now, host); if (!e) nudge(S, now); return e; }

/* p: who acts (-1: the shared phone, may do anything open to somebody). host may push on when somebody is away. '' or the reason for a refusal */
function move(S, p, a, now, host) {
  if (!a || typeof a !== 'object') return 'bad'; const mine = i => Number.isInteger(i) && i >= 0 && i < S.chars.length && (p === -1 || S.chars[i].p === p);
  switch (a.m) {
    case 'fate': { if (S.phase !== 'fate') return 'late'; if (!mine(S.picker) && !host) return 'turn'; const n = Number.isInteger(a.n) && a.n >= 0 && a.n < S.fate.length ? a.n : 0; S.cat = S.fate.splice(n, 1)[0]; S.decks.cat = fresh(S, 'cat', S.decks.cat.concat(S.fate)); S.fate = null; go(S, 'intro', now); return ''; }
    case 'draw': { if (S.phase !== 'draw') return 'late'; if (!mine(a.i)) return 'turn'; if (!missing(S, a.i).includes(a.k)) return 'used'; const x = Number.isInteger(a.n) && S.pools[a.k][a.n]; if (!x) return 'bad'; if (x.by >= 0) return 'taken'; take(S, a.i, a.k, a.n); return ''; }
    case 'deal': { if (S.phase !== 'draw') return 'late'; if (!mine(a.i)) return 'turn'; dealRest(S, a.i); return ''; }
    case 'ready': { if (!READY.includes(S.phase) || (a.at !== undefined && a.at !== S.phase) || (a.k !== undefined && a.k !== S.at)) return 'late';
      if (S.phase === 'draw' && S.chars.some((c, i) => !c.left && (p === -1 || c.p === p) && missing(S, i).length)) return 'cards'; if (p === -1) { advance(S, now); return ''; }
      if (S.phase !== 'verdict' && !inGame(S).includes(p)) return 'turn'; if (ANYONE.includes(S.phase)) { advance(S, now); return ''; }
      S.ready[p] = 1; return ''; }
    case 'leave': { const q = host && Number.isInteger(a.p) ? a.p : p; return depart(S, q, now); }
    case 'explore': { if (S.phase !== 'explore') return 'late'; if (!mine(S.starter) && !host) return 'turn'; const shut = S.bunker.map((b, j) => b.open ? -1 : j).filter(j => j >= 0), b = shut.includes(a.n) ? a.n : shut[0]; S.bunker[b].open = true; S.lastB = b; log(S, 'bunker', { b, id: S.bunker[b].id }); S.queue = []; let i = S.starter; do { S.queue.push(i); i = next(S, i); } while (i !== S.starter); S.turn = 0; turnTo(S, now); return ''; }
    case 'find': { if (!S.camp.spread || a.r !== S.camp.round) return 'late'; if (p !== -1 && !S.chars.some(c => c.p === p && c.out)) return 'turn'; if (!Number.isInteger(a.n) || a.n < 0 || a.n >= S.camp.spread.length) return 'bad'; campPick(S, a.n); return ''; }
    case 'reveal': { if (S.phase !== 'reveal' || S.talk) return 'late'; const i = S.queue[S.turn]; if (!mine(i)) return 'turn'; const c = S.chars[i], first = S.round === 1 && !c.open.prof; if (!closed(S, i).includes(a.k)) return 'bad'; if (first && a.k !== 'prof') return 'prof'; c.open[a.k] = true; S.talk = true; S.shown = a.k; S.since = now; log(S, 'open', { i, c: a.k, id: c.cards[a.k] }); return ''; }
    case 'done': { if (!['reveal', 'defence'].includes(S.phase) || !S.talk) return 'late'; if (!mine(S.queue[S.turn]) && !host) return 'turn'; step(S, now); return ''; }
    case 'vote': { if (S.phase !== 'vote') return 'late'; if (!mine(a.i) || !voters(S).includes(a.i)) return 'turn'; if (own(S.votes, a.i)) return 'used'; if (!targets(S, a.i).includes(a.t)) return 'target'; S.votes[a.i] = a.t; maybeCount(S, now); return ''; }
    case 'play': return mine(a.i) ? play(S, a.i, a, now) : 'turn';
    case 'threat': case 'answer': case 'seal': { if (S.phase !== 'rooms') return 'late'; const g = p === -1 ? a.g : team(S, p), t = Number.isInteger(g) ? S.teams[g] : null; if (!t) return 'turn'; if (t.sealed) return 'late';
      if (a.m === 'seal') { if (t.chars.some(i => threatOf(t, i) === null)) return 'cards'; seal(S, t, now); return ''; }
      if (!t.chars.includes(a.i)) return 'turn'; if (a.m === 'threat') { if (threatOf(t, a.i) !== null) return 'used'; const x = Number.isInteger(a.n) && t.spread[a.n]; if (!x) return 'bad'; if (x.by >= 0) return 'taken'; pickThreat(S, t, a.i, a.n); return ''; }
      if (threatOf(t, a.i) === null) return 'cards'; if (a.h === null) { delete t.answer[a.i]; return ''; } if (!helpers(S, t).includes(a.h)) return 'bad'; if (t.chars.some(i => i !== a.i && t.answer[i] === a.h)) return 'taken'; t.answer[a.i] = a.h; return ''; }
    case 'judge': { if (S.phase !== 'court' || a.k !== S.at) return 'late'; const c = S.cases[S.at]; if (p === -1) { c.ok = !!a.yes; go(S, 'verdict', now); return ''; } if (!jurors(S).includes(p) || own(c.votes, p)) return 'turn'; c.votes[p] = !!a.yes; decide(S, now); return ''; }
    /* from the phone that holds the game: who is connected, time is up, the outside team has left */
    case 'here': { if (!host || !Array.isArray(a.l)) return 'turn'; S.here = S.players.map((x, q) => !!a.l[q] && !x.left); if (S.phase === 'court') decide(S, now); else if (S.phase === 'rooms' && deserted(S)) alone(S, now); return ''; }
    case 'alone': { if (p !== -1 || S.phase !== 'rooms' || S.teams.length < 2 || S.teams[1].sealed) return 'late'; alone(S, now); return ''; }
    case 'time': { if (!host || S.phase !== 'rooms' || !S.opts.timer || now - S.since < ROOM) return 'late'; for (const t of S.teams.slice()) if (!t.sealed && S.phase === 'rooms') seal(S, t, now); return ''; }
    case 'force': { if (!host) return 'turn'; if (READY.includes(S.phase)) { advance(S, now); return ''; }
      if (S.phase === 'fate') return act(S, p, { m: 'fate', n: Math.floor(rand(S) * S.fate.length) }, now, true); if (S.phase === 'explore') return act(S, p, { m: 'explore' }, now, true); if (S.phase === 'defence' || (S.phase === 'reveal' && S.talk)) return act(S, p, { m: 'done' }, now, true);
      if (S.phase === 'reveal') { const i = S.queue[S.turn], l = closed(S, i), k = S.round === 1 && l.includes('prof') ? 'prof' : l[Math.floor(rand(S) * l.length)]; return act(S, S.chars[i].p, { m: 'reveal', k }, now); }
      if (S.phase === 'vote') { count(S, now); return ''; } if (S.phase === 'rooms') { for (const t of S.teams.slice()) if (!t.sealed) seal(S, t, now); return ''; } if (S.phase === 'court') { decide(S, now, true); return ''; } return 'late'; }
  }
  return 'bad';
}
/* what player p may know. p = -1: only what lies open on the table */
function view(S, p, now) {
  const V = JSON.parse(JSON.stringify(S)), end = S.phase === 'end'; delete V.rng; delete V.decks; delete V.past; delete V.here; V.me = p; V.ago = Math.max(0, (now || 0) - S.since); delete V.since;
  V.kinds = kinds(S); V.dealt = dealt(S); V.table = S.plan || VOTES[S.chars.length]; V.count = S.chars.length - (S.doorLeft || 0); V.outside = outsiders(S).length; V.inside = live(S).length; V.gone = p >= 0 && !S.chars.some(c => c.p === p && !c.out); V.team = team(S, p); V.wait = waits(S); V.need = quorum(S); V.speech = S.chars.length > 12 ? 20 : 30;
  if (S.fate) V.fate = S.fate.length;
  if (S.pools) { V.pools = {}; for (const k in S.pools) V.pools[k] = S.pools[k].map(x => x.by); V.missing = S.chars.map((c, i) => c.left ? 0 : missing(S, i).length); }
  V.chars.forEach((c, i) => { const me = c.p === p; if (me && !c.used && c.spec !== null) { c.why = blocked(S, i); c.opts = C.SPEC[c.spec].t && !c.why ? options(S, i) : null; if (c.opts && C.SPEC[c.spec].c === '?') c.aims = Object.fromEntries(c.opts.map(j => [j, aims(S, C.SPEC[c.spec], j)])); } if (!me) { for (const k of V.kinds) if (!c.open[k]) c.cards[k] = null; if (!c.used && !end) c.spec = null; if (!c.used) delete c.bond; } });
  V.bunker.forEach(b => { if (!b.open) b.id = null; }); V.peeks = V.peeks.filter(k => k.p === p && !S.teams && !end); if (V.camp.spread) V.camp.spread = V.camp.spread.length; if (p !== -1 && !V.gone && !S.teams && !end) V.camp.finds = [];
  if (S.phase === 'vote') { V.voters = voters(S); V.voted = Object.keys(S.votes).map(Number); V.targets = {}; for (const i of V.voters) if (S.chars[i].p === p || p === -1) V.targets[i] = targets(S, i); for (const v in V.votes) if (p === -1 || S.chars[v].p !== p) delete V.votes[v]; } else delete V.votes;
  if (V.teams) V.teams.forEach((t, g) => { const s = S.teams[g], see = p === -1 || S.phase !== 'rooms' || team(S, p) === g; t.spread = s.spread.map(x => ({ by: x.by, id: see && x.by >= 0 ? x.id : null })); if (see) t.helpers = helpers(S, s); else t.answer = {}; });
  if (S.phase === 'court') { V.jurors = jurors(S); const c = V.cases[S.at]; c.voted = Object.keys(c.votes).map(Number); c.votes = {}; } if (V.cases) { V.cases = V.cases.slice(0, end ? undefined : S.at + 1); V.total = S.cases.length; }
  return V;
}
root.Engine = { MAX, VOTES, seats, create, act, view, cands, voters, targets, closed, blocked, options, missing, jurors, helpers, ROOM, SPREAD };
})(typeof window === 'undefined' ? globalThis : window);
