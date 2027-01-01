/* Shelter Nine: rules only. The phone that holds the game runs act(); every other phone gets view(), which never contains a card that player may not see. */
(function (root) {
'use strict';
const C = root.Cards, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/* votes in rounds 1 to 5, by number of characters. What is left is the number of places. */
const VOTES = { 4: [0, 0, 0, 1, 1], 5: [0, 0, 1, 1, 1], 6: [0, 0, 1, 1, 1], 7: [0, 1, 1, 1, 1], 8: [0, 1, 1, 1, 1], 9: [0, 1, 1, 1, 2], 10: [0, 1, 1, 1, 2] };
const seats = n => n - VOTES[n].reduce((a, b) => a + b, 0);
function rand(S) { S.rng = (S.rng + 0x6D2B79F5) >>> 0; let t = S.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function mix(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const kinds = S => C.KINDS.concat(S.opts.more ? C.MORE : []);
const live = S => S.chars.map((c, i) => i).filter(i => !S.chars[i].out);

function create(names, opts, seed, now) {
  const S = { v: 1, born: now || 0, rng: seed >>> 0, opts: { story: opts.story !== false, more: !!opts.more, timer: opts.timer !== false }, players: names.map(n => ({ name: String(n).slice(0, 14) })), chars: [], decks: {}, bunker: [], round: 0, starter: -1, phase: 'intro', since: now || 0, ready: {}, fx: { double: {}, mute: {}, shield: {} }, silent: {}, votes: {}, peeks: [], log: [], outs: 0 };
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
  S.round++; S.starter = S.starter < 0 ? Math.floor(rand(S) * S.chars.length) : next(S, S.starter);
  S.left = VOTES[S.chars.length][S.round - 1]; log(S, 'round', {}); go(S, 'explore', now);
}
const closed = (S, i) => kinds(S).filter(k => !S.chars[i].open[k]);
function turnTo(S, now) { go(S, 'reveal', now); S.talk = false; if (S.round > 1 || S.chars[S.queue[S.turn]].open.prof) if (!closed(S, S.queue[S.turn]).length) S.talk = true; }
/* expelled people keep voting to the end */
const voters = S => S.chars.map((c, i) => i).filter(i => !S.fx.mute[i] && !S.silent[i] && targets(S, i).length);
const cands = S => (S.tied || live(S)).filter(i => !S.fx.shield[i]);
const targets = (S, i) => cands(S).filter(t => t !== i);
function startVote(S, now) { S.votes = {}; S.tally = null; go(S, 'vote', now); if (S.tied && cands(S).length === 1) return expel(S, cands(S)[0], 'last', now); if (!voters(S).length) count(S, now); }
function tidyVotes(S, now) { for (const v of Object.keys(S.votes)) if (!voters(S).includes(+v) || !targets(S, +v).includes(S.votes[v])) delete S.votes[v]; if (S.phase === 'vote') maybeCount(S, now); }
function maybeCount(S, now) { if (voters(S).every(v => own(S.votes, v))) count(S, now); }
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
  const ins = live(S), outs = S.chars.map((c, i) => i).filter(i => S.chars[i].out), th = () => ({ k: 'threat', id: S.decks.threat.pop() }), cat = () => ({ k: 'cat', id: S.cat });
  S.fin = { g: 0, d: 0, groups: [{ in: true, chars: ins, dangers: [cat(), th()] }, { in: false, chars: outs, dangers: [cat(), th(), th()] }] };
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
    case 'groupEnd': if (S.fin.g === 0) { S.fin.g = 1; S.fin.d = 0; return go(S, 'judge', now); } return finish(S, now);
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
  if (s.t === 'x') return all.filter(j => S.chars[j].out && j !== i && !S.chars[j].robbed);
  if (s.t === 'a') return all.filter(j => j !== i && !S.silent[j] && !S.fx.mute[j]);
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
/* p: who acts (-1: the shared phone, may do anything open to somebody). host may push on when somebody is away. '' or the reason for a refusal */
function act(S, p, a, now, host) {
  if (!a || typeof a !== 'object') return 'bad'; const mine = i => Number.isInteger(i) && i >= 0 && i < S.chars.length && (p === -1 || S.chars[i].p === p);
  switch (a.m) {
    case 'ready': { if (!READY.includes(S.phase)) return 'late'; if (a.at !== undefined && a.at !== S.phase) return 'late'; if (p === -1) { advance(S, now); return ''; } S.ready[p] = 1; if (S.players.every((_, q) => S.ready[q])) advance(S, now); return ''; }
    case 'explore': { if (S.phase !== 'explore') return 'late'; if (!mine(S.starter) && !host) return 'turn'; S.bunker[S.round - 1].open = true; log(S, 'bunker', { b: S.round - 1, id: S.bunker[S.round - 1].id }); S.queue = []; let i = S.starter; do { S.queue.push(i); i = next(S, i); } while (i !== S.starter); S.turn = 0; turnTo(S, now); return ''; }
    case 'reveal': { if (S.phase !== 'reveal' || S.talk) return 'late'; const i = S.queue[S.turn]; if (!mine(i)) return 'turn'; const c = S.chars[i], first = S.round === 1 && !c.open.prof; if (!closed(S, i).includes(a.k)) return 'bad'; if (first && a.k !== 'prof') return 'prof'; c.open[a.k] = true; S.talk = true; S.shown = a.k; S.since = now; log(S, 'open', { i, c: a.k, id: c.cards[a.k] }); return ''; }
    case 'done': { if (!['reveal', 'defence'].includes(S.phase) || !S.talk) return 'late'; if (!mine(S.queue[S.turn]) && !host) return 'turn'; S.turn++; S.shown = null; if (S.turn < S.queue.length) { if (S.phase === 'reveal') turnTo(S, now); else S.since = now; return ''; } if (S.phase === 'defence') { startVote(S, now); return ''; } if (S.left) go(S, 'discuss', now); else round(S, now); return ''; }
    case 'vote': { if (S.phase !== 'vote') return 'late'; if (!mine(a.i) || !voters(S).includes(a.i)) return 'turn'; if (own(S.votes, a.i)) return 'used'; if (!targets(S, a.i).includes(a.t)) return 'target'; S.votes[a.i] = a.t; maybeCount(S, now); return ''; }
    case 'play': return mine(a.i) ? play(S, a.i, a, now) : 'turn';
    case 'judge': { if (S.phase !== 'judge' || a.d !== S.fin.d || a.g !== S.fin.g) return 'late'; const g = group(S), ok = helpers(S, g); if (!Array.isArray(a.yes) || a.yes.length > 20 || a.yes.some(h => !ok.includes(h))) return 'bad'; g.ballots['p' + p] = a.yes.slice(); if (p === -1 || Object.keys(g.ballots).length >= S.players.length) judged(S, now); return ''; }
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
  V.kinds = kinds(S); V.table = VOTES[S.chars.length]; V.inside = live(S).length;
  V.chars.forEach((c, i) => { const me = c.p === p; if (me && !c.used) { c.why = blocked(S, i); c.opts = C.SPEC[c.spec].t ? options(S, i) : null; if (c.opts && C.SPEC[c.spec].c === '?') c.aims = Object.fromEntries(c.opts.map(j => [j, aims(S, C.SPEC[c.spec], j)])); } if (!me) { for (const k of V.kinds) if (!c.open[k]) c.cards[k] = null; if (!c.used && !end) { c.spec = null; } if (!c.used) delete c.bond; } });
  V.bunker.forEach(b => { if (!b.open) b.id = null; }); V.peeks = V.peeks.filter(k => k.p === p && !all);
  if (S.phase === 'vote') { V.voters = voters(S); V.voted = Object.keys(S.votes).map(Number); V.targets = {}; for (const i of V.voters) if (S.chars[i].p === p || p === -1) V.targets[i] = targets(S, i); for (const v in V.votes) if (p === -1 || S.chars[v].p !== p) delete V.votes[v]; } else delete V.votes;
  if (V.fin) V.fin.groups.forEach((g, n) => { if (g.deck) { g.rest = g.deck.slice().sort(); delete g.deck; } g.voted = Object.keys(g.ballots).map(k => +k.slice(1)); g.ballots = {}; if (n === S.fin.g) g.helpers = helpers(S, S.fin.groups[n]); if (n > S.fin.g) g.dangers = []; else if (S.phase === 'judge' && n === S.fin.g) g.dangers = g.dangers.slice(0, S.fin.d + 1); });
  return V;
}
root.Engine = { VOTES, seats, create, act, view, cands, voters, targets, closed, blocked, options };
})(typeof window === 'undefined' ? globalThis : window);
