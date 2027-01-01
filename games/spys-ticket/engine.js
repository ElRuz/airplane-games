/* The Spy's Ticket: rules only. The phone that holds the game runs act(); every other phone gets view(), which never contains anything that player may not know. */
(function (root) {
'use strict';
const D = root.Data, MIN = 3, MAX = 20, SEAT = n => (Math.floor(n / 4) + 1) + 'ABCD'[n % 4], own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const autoSpies = n => n < 8 ? 1 : n < 14 ? 2 : 3, maxSpies = n => Math.min(3, Math.max(1, Math.floor((n - 1) / 3))), autoTime = n => n < 6 ? 6 : n < 11 ? 8 : 10;
const spiesFor = (o, n) => Math.min(o.spies || autoSpies(n), maxSpies(n)), minutesFor = (o, n) => o.min || autoTime(n);
function rand(S) { S.rng = (S.rng + 0x6D2B79F5) >>> 0; let t = S.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function mix(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const go = (S, phase, now) => { S.phase = phase; S.since = now; S.ready = {}; S.n++; };

/* past: { place: number of the last flight it was seen in, from 1 }. The place comes from the 16 not seen for longest, so that knowing the last few flights gives no one the answer */
function create(names, opts, seed, now, past, score, flight) {
  const n = names.length, S = { v: 1, born: now || 0, rng: seed >>> 0, n: 0, flight: flight || 1, opts: { min: opts.min || 0, spies: opts.spies || 0, parts: opts.parts !== false }, players: names.map(x => ({ name: String(x).slice(0, 14) })), score: (score || []).slice(0, n), here: names.map(() => true), ready: {}, used: {}, out: {}, spies: [], miss: 0, wrong: [], acc: null, votes: {}, tied: null, verdict: null, end: null, hero: [] };
  while (S.score.length < n) S.score.push(0);
  const m = past || {}, all = mix(S, D.PLACES.map((_, i) => i)).sort((a, b) => (m[a] || 0) - (m[b] || 0)); S.place = all[Math.floor(rand(S) * 16)];
  S.spies = mix(S, names.map((_, i) => i)).slice(0, spiesFor(opts, n)).sort((a, b) => a - b); S.part = dealParts(S, n); S.first = Math.floor(rand(S) * n);
  S.left = minutesFor(opts, n) * 60000; go(S, 'board', now || 0); return S;
}
function dealParts(S, n) { const l = []; while (l.length < n) l.push(...mix(S, [0, 1, 2, 3, 4, 5])); return l.slice(0, n); }
const active = S => S.players.map((_, p) => p).filter(p => !S.out[p]), voters = S => active(S).filter(p => S.here[p]);
const spyLeft = S => S.spies.some(p => !S.out[p]), mayMiss = S => S.spies.length - 1;
/* whose yes or no is still needed for an accusation */
const jury = S => voters(S).filter(p => p !== S.acc.t);
function settle(S, now, late) {
  const j = jury(S), a = S.acc; if (!late && j.some(p => !own(a.votes, p))) return;
  const of = Object.keys(a.votes).length, yes = Object.values(a.votes).filter(Boolean).length, got = yes * 2 > Math.max(of, j.length); S.verdict = { k: got ? 'caught' : 'free', t: a.t, by: a.by, yes, no: Math.max(of, j.length) - yes, votes: a.votes }; S.acc = null;
  if (got) S.hero.push([a.by, a.t]); return got ? caught(S, a.t, now) : go(S, 'verdict', now);
}
function caught(S, t, now) {
  if (S.spies.includes(t)) { S.out[t] = 'spy'; S.guesser = t; return go(S, 'last', now); }
  S.out[t] = 'clean'; S.miss++; S.verdict.k = 'clean'; return S.miss > mayMiss(S) ? finish(S, 'clean', now) : go(S, 'verdict', now);
}
function named(S, p, n, now, last) {
  S.verdict = Object.assign(last ? S.verdict || {} : {}, { t: p, named: n });
  if (n === S.place) return finish(S, last ? 'last' : 'named', now);
  S.out[p] = 'spy'; S.wrong.push(n); S.guesser = null; if (!spyLeft(S)) return finish(S, 'wrong', now); S.verdict.k = 'missed'; go(S, 'verdict', now);
}
function resume(S, now) { S.verdict = null; S.guesser = null; if (S.left > 0) go(S, 'talk', now); else openFinal(S, now); }
function openFinal(S, now) { S.votes = {}; S.tied = null; go(S, 'final', now); }
const suspects = (S, p) => (S.tied || active(S)).filter(t => t !== p);
function count(S, now) {
  const sum = {}; for (const p in S.votes) sum[S.votes[p]] = (sum[S.votes[p]] || 0) + 1; const l = Object.keys(sum).map(Number), top = Math.max(0, ...Object.values(sum)), best = l.filter(t => sum[t] === top);
  S.verdict = { k: 'final', sum, votes: S.votes, t: best[0] }; if (!l.length) return finish(S, 'away', now);
  if (best.length > 1) { if (S.tied) return finish(S, 'away', now); S.tied = best; S.votes = {}; return go(S, 'final', now); }
  for (const p in S.votes) if (S.votes[p] === best[0]) S.hero.push([+p, best[0]]); S.tied = null; caught(S, best[0], now);
}
/* spies: 2 stamps each. Passengers: 1 stamp each, and 1 more for whoever accused a spy that was caught */
function finish(S, how, now) {
  const win = how === 'wrong' ? 'people' : 'spies', gain = S.players.map((_, p) => S.spies.includes(p) ? (win === 'spies' ? 2 : 0) : win === 'people' ? 1 + (S.hero.some(h => h[0] === p && S.spies.includes(h[1])) ? 1 : 0) : 0);
  S.end = { how, win, gain }; gain.forEach((g, p) => { S.score[p] += g; }); S.acc = null; go(S, 'end', now);
}
const isPlace = n => Number.isInteger(n) && n >= 0 && n < D.PLACES.length;
/* p: who acts (-1: the shared phone on the table, where people vote with their hands). host may push on when somebody is away. '' or the reason for a refusal */
function act(S, p, a, now, host) {
  if (!a || typeof a !== 'object') return 'bad'; const table = p === -1, alive = q => Number.isInteger(q) && q >= 0 && q < S.players.length && !S.out[q];
  switch (a.m) {
    case 'seen': if (S.phase !== 'board' || table) return 'late'; S.ready[p] = 1; if (!S.local && voters(S).every(q => S.ready[q])) go(S, 'talk', now); return '';
    case 'go': if (S.phase !== 'board' || !table) return 'late'; go(S, 'talk', now); return '';
    case 'accuse': if (S.phase !== 'talk') return 'late'; if (table || !alive(p)) return 'turn'; if (S.used[p]) return 'used'; if (!alive(a.t) || a.t === p) return 'bad';
      S.used[p] = 1; S.left = Math.max(1000, S.left - (now - S.since)); S.acc = { by: p, t: a.t, votes: { [p]: true } }; go(S, 'accuse', now); settle(S, now); return '';
    case 'vote': if (S.phase !== 'accuse' || a.t !== S.acc.t) return 'late'; if (table || !alive(p) || p === S.acc.t || own(S.acc.votes, p)) return 'turn'; S.acc.votes[p] = !!a.yes; settle(S, now); return '';
    case 'suspect': if (S.phase !== 'final') return 'late'; if (table || !alive(p) || own(S.votes, p)) return 'turn'; if (!suspects(S, p).includes(a.t)) return 'bad'; S.votes[p] = a.t; if (voters(S).every(q => own(S.votes, q))) count(S, now); return '';
    /* the shared phone: hands were raised, this person is caught. t: null: nobody could agree */
    case 'catch': if (!table || !['talk', 'final'].includes(S.phase)) return 'late'; if (a.t === null && S.phase === 'final') { S.verdict = null; finish(S, 'away', now); return ''; } if (!alive(a.t)) return 'bad'; if (S.phase === 'talk') S.left = Math.max(1000, S.left - (now - S.since)); S.verdict = { k: 'caught', t: a.t }; caught(S, a.t, now); return '';
    case 'name': { if (!isPlace(a.n)) return 'bad'; if (S.phase === 'last') { if (!table && p !== S.guesser) return 'turn'; named(S, S.guesser, a.n, now, true); return ''; }
      const q = table ? a.i : p; if (S.phase !== 'talk') return 'late'; if (!alive(q)) return 'turn'; if (!S.spies.includes(q)) return 'notspy'; if (S.wrong.includes(a.n)) return 'bad'; S.left = Math.max(1000, S.left - (now - S.since)); named(S, q, a.n, now, false); return ''; }
    case 'next': if (S.phase !== 'verdict') return 'late'; if (a.at !== undefined && a.at !== S.n) return 'late'; resume(S, now); return '';
    /* from the phone that holds the game: who is connected, time is up */
    case 'here': { if (!host || !Array.isArray(a.l)) return 'turn'; S.here = S.players.map((_, q) => !!a.l[q]); const v = voters(S); if (!v.length) return ''; if (S.phase === 'accuse') settle(S, now); else if (S.phase === 'final' && v.every(q => own(S.votes, q))) count(S, now); else if (S.phase === 'board' && !S.local && v.every(q => S.ready[q])) go(S, 'talk', now); return ''; }
    case 'time': if (!host || S.phase !== 'talk' || now - S.since < S.left) return 'late'; S.left = 0; openFinal(S, now); return '';
    case 'finish': if (!host || S.phase !== 'talk') return 'late'; S.left = 0; openFinal(S, now); return '';
    case 'force': if (!host) return 'turn'; if (S.phase === 'board') { go(S, 'talk', now); return ''; } if (S.phase === 'accuse') { settle(S, now, true); return ''; } if (S.phase === 'final') { count(S, now); return ''; } if (S.phase === 'verdict') { resume(S, now); return ''; }
      if (S.phase === 'last') { const g = S.guesser; S.guesser = null; if (!spyLeft(S)) finish(S, 'wrong', now); else { S.verdict = { k: 'missed', t: g }; go(S, 'verdict', now); } return ''; } return 'late';
  }
  return 'bad';
}
/* what player p may know. p = -1: only what lies open on the table */
function view(S, p, now) {
  const end = S.phase === 'end', spy = p >= 0 && S.spies.includes(p), V = { v: 1, born: S.born, me: p, n: S.n, flight: S.flight, opts: S.opts, players: S.players, score: S.score, phase: S.phase, ago: Math.max(0, now - S.since), left: S.left, first: S.first, ready: S.ready, used: S.used, out: S.out, wrong: S.wrong, miss: S.miss, mayMiss: mayMiss(S), spyCount: S.spies.length, guesser: S.guesser === undefined ? null : S.guesser, end: S.end, verdict: S.verdict, tied: S.tied, local: !!S.local };
  V.spy = spy; V.place = end || (p >= 0 && !spy) ? S.place : null; V.part = p >= 0 && !spy && S.opts.parts ? S.part[p] : null; V.spies = end || spy ? S.spies : null; if (end && S.opts.parts) V.parts = S.part;
  if (S.phase === 'accuse') V.acc = { by: S.acc.by, t: S.acc.t, voted: Object.keys(S.acc.votes).map(Number), need: jury(S), mine: own(S.acc.votes, p) ? S.acc.votes[p] : null };
  if (S.phase === 'final') { V.voted = Object.keys(S.votes).map(Number); V.need = voters(S); V.mine = own(S.votes, p) ? S.votes[p] : null; V.suspects = suspects(S, p); }
  return JSON.parse(JSON.stringify(V));
}
/* own phones without internet: every phone works out the same flight from the code, the number of players and the flight number. The gate shows whether they agree */
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; }
function lone(code, n, seat, flight) {
  const o = { rng: hash('places' + code) }, order = mix(o, D.PLACES.map((_, i) => i)), S = { rng: hash([code, n, flight].join('/')) }, spies = mix(S, Array.from({ length: n }, (_, i) => i)).slice(0, autoSpies(n)).sort((a, b) => a - b), part = dealParts(S, n), first = Math.floor(rand(S) * n), g = hash(['gate', code, n, flight, D.PLACES.length].join('/'));
  return { place: order[(flight - 1) % order.length], spies, spy: spies.includes(seat), part: part[seat], first, gate: 'ABCDEFGHKLMNPRST'[g % 16] + (g % 89 + 10), min: autoTime(n) };
}
root.Engine = { MIN, MAX, SEAT, create, act, view, lone, autoSpies, maxSpies, autoTime, spiesFor, minutesFor };
})(typeof window === 'undefined' ? globalThis : window);
