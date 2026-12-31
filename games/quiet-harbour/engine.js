/* Quiet Harbour: rules only. The phone that holds the game runs act(); every other phone gets view(), which is built from nothing and
   contains only what that player may know. */
(function (root) {
'use strict';
const MIN = 5, MAX = 30, NIGHT = 75000, VOTE = 60000, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/* roles: mafia, don, detective, doctor, keeper (of the lighthouse), loner, town */
const BAD = r => r === 'mafia' || r === 'don', AGAINST = r => BAD(r) || r === 'loner';
/* how many are in the Mafia when the table does not choose: see the balance check in the pull request */
const autoMafia = n => n < 7 ? 1 : n < 11 ? 2 : n < 16 ? 3 : n < 22 ? 4 : n < 28 ? 5 : 6;
const maxMafia = n => Math.max(1, Math.floor((n - 1) / 3));
const mafiaOf = (n, o) => Math.min(maxMafia(n), Math.max(1, o.mafia || autoMafia(n)));
function rand(S) { S.rng = (S.rng + 0x6D2B79F5) >>> 0; let t = S.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const pickOne = (S, l) => l[Math.floor(rand(S) * l.length)];
function mix(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/* the roles in play, in a fixed order. Extra roles join only while plain townsfolk remain */
function deck(n, o) {
  const m = mafiaOf(n, o), l = Array(m).fill('mafia'); if (o.don && m > 1) l[0] = 'don'; l.push('detective');
  for (const r of ['doctor', 'keeper', 'loner']) if (o[r] && l.length < n - 1) l.push(r);
  while (l.length < n) l.push('town'); return l;
}
function create(names, opts, seed, now) {
  const o = { mafia: opts.mafia | 0, don: opts.don !== false, doctor: opts.doctor !== false, keeper: !!opts.keeper, loner: !!opts.loner, reveal: opts.reveal !== false, timer: opts.timer !== false };
  const S = { v: 1, born: now || 0, rng: seed >>> 0, opts: o, players: names.map(n => ({ name: String(n).slice(0, 14), role: '', out: 0, how: '' })), here: names.map(() => true), n: 0, phase: 'roles', since: now || 0, ready: {}, first: -1, outs: 0, rev: 0, lamp: false, docLast: -1, checks: [], finds: [], hist: [], eye: names.map(() => [0, 0]), heat: names.map(() => 0) };
  S.roles = deck(names.length, o); mix(S, S.roles.slice()).forEach((r, i) => { S.players[i].role = r; }); return S;
}
const all = S => S.players.map((_, i) => i), live = S => all(S).filter(i => !S.players[i].out), role = (S, i) => S.players[i].role;
const go = (S, phase, now) => { S.phase = phase; S.since = now; S.ready = {}; };
/* who has won: 'town', 'mafia', 'loner', 'nobody' or '' */
function winner(S) {
  const l = live(S), bad = l.filter(i => BAD(role(S, i))).length, lone = l.some(i => role(S, i) === 'loner'); if (!l.length) return 'nobody';
  if (lone) return l.length <= 2 ? 'loner' : ''; if (!bad) return 'town'; return bad * 2 >= l.length ? 'mafia' : '';
}

/* ---------- night. Everybody taps somebody, so that nobody can tell the roles apart by watching */
function night(S, now) { S.n++; S.N = { pick: {}, search: {}, lamp: false }; go(S, 'night', now); }
const quiet = S => S.n === 1; /* nobody is taken in the first night */
/* what this player's tap means tonight */
function job(S, p) { const r = role(S, p); if (r === 'detective') return 'check'; if (quiet(S)) return BAD(r) ? 'meet' : 'guess'; return BAD(r) ? 'take' : r === 'loner' ? 'lone' : r === 'doctor' ? 'guard' : 'guess'; }
const unsought = S => live(S).filter(i => !BAD(role(S, i)) && !S.finds.some(f => f.t === i));
const wantsSearch = (S, p) => role(S, p) === 'don' && !S.finds.some(f => f.hit) && unsought(S).length > 0;
const step = (S, p) => !own(S.N.pick, p) ? job(S, p) : wantsSearch(S, p) && !own(S.N.search, p) ? 'search' : 'done';
function targets(S, p) {
  const l = live(S), o = l.filter(i => i !== p), s = step(S, p), j = s === 'done' ? job(S, p) : s; if (s === 'search') return unsought(S);
  if (j === 'take') return o.filter(i => !BAD(role(S, i))); if (j === 'guard') return l.filter(i => i !== S.docLast);
  if (j === 'check') { const f = o.filter(i => !S.checks.some(c => c.t === i)); return f.length ? f : o; } return o;
}
const nightWait = S => live(S).filter(p => S.here[p] && step(S, p) !== 'done');
function mafiaTarget(S) {
  const sum = {}, m = live(S).filter(i => BAD(role(S, i)) && own(S.N.pick, i)); if (quiet(S) || !m.length) return -1;
  for (const i of m) sum[S.N.pick[i]] = (sum[S.N.pick[i]] || 0) + 1; const top = Math.max(...Object.values(sum)), l = Object.keys(sum).map(Number).filter(t => sum[t] === top), don = m.find(i => role(S, i) === 'don');
  return don !== undefined && l.includes(S.N.pick[don]) ? S.N.pick[don] : pickOne(S, l);
}
function leave(S, i, how) { const p = S.players[i]; p.out = ++S.outs; p.how = how; }
function dawn(S, now) {
  const N = S.N, L = live(S), by = r => L.find(i => role(S, i) === r), got = r => { const i = by(r); return i !== undefined && own(N.pick, i) ? N.pick[i] : -1; };
  const m = mafiaTarget(S), lone = quiet(S) ? -1 : got('loner'), doc = quiet(S) ? -1 : got('doctor'), det = got('detective'); S.docLast = doc;
  const taken = N.lamp ? [] : [...new Set([m, lone])].filter(t => t >= 0 && t !== doc);
  /* the rumour: whom plain townsfolk suspected most. The Mafia cannot push it */
  const sum = {}; for (const p of L) if (job(S, p) === 'guess' && !AGAINST(role(S, p)) && N.pick[p] >= 0) { const t = N.pick[p]; sum[t] = (sum[t] || 0) + 1; S.eye[p][1]++; if (AGAINST(role(S, t))) S.eye[p][0]++; }
  const top = Math.max(0, ...Object.values(sum)), r = Object.keys(sum).map(Number).filter(t => sum[t] === top); S.rumour = top > 1 && r.length === 1 ? r[0] : -1;
  const f = S.finds.find(f => f.n === S.n); S.hist.push({ k: 'night', n: S.n, m, lone, doc, det, detBad: det >= 0 && AGAINST(role(S, det)), don: f ? f.t : -1, donHit: !!(f && f.hit), lamp: N.lamp, taken: taken.slice() });
  taken.forEach(t => leave(S, t, 'taken')); S.taken = taken; S.lit = N.lamp; S.N = null; go(S, 'dawn', now);
}
function maybeDawn(S, now) { if (S.phase === 'night' && !nightWait(S).length) dawn(S, now); }

/* ---------- day */
function day(S, now) { const l = live(S), n = S.players.length; let i = S.first < 0 ? Math.floor(rand(S) * n) : (S.first + 1) % n; while (!l.includes(i)) i = (i + 1) % n; S.first = i; S.tied = null; go(S, 'day', now); }
const talk = S => Math.min(300, 60 + live(S).length * 15);
function startVote(S, now) { S.votes = {}; S.tally = null; go(S, 'vote', now); }
const voteFor = (S, p) => (S.tied || live(S)).filter(i => i !== p && !S.players[i].out);
const voteWait = S => live(S).filter(p => S.here[p] && !own(S.votes, p));
function count(S, now) {
  const sum = {}; for (const p in S.votes) { const t = S.votes[p]; sum[t] = (sum[t] || 0) + 1; if (t >= 0) { S.heat[t]++; if (!AGAINST(role(S, p))) { S.eye[p][1]++; if (AGAINST(role(S, t))) S.eye[p][0]++; } } }
  const none = sum[-1] || 0, ppl = live(S).filter(i => sum[i]), top = Math.max(0, ...ppl.map(i => sum[i])), l = ppl.filter(i => sum[i] === top);
  const out = !top || none >= top ? 'none' : l.length === 1 ? 'one' : S.tied || l.length > 5 ? 'equal' : 'again';
  S.tally = { votes: Object.assign({}, S.votes), sum, top: l, out }; go(S, 'tally', now);
}
function exile(S, i, now) { S.gone = i; if (i >= 0) leave(S, i, 'voted'); S.hist.push({ k: 'day', n: S.n, t: i, votes: S.tally ? S.tally.votes : null }); S.tied = null; go(S, 'exile', now); }
function finish(S, w, now) { S.win = w; go(S, 'end', now); }
function advance(S, now) {
  switch (S.phase) {
    case 'roles': return night(S, now);
    case 'dawn': { const w = winner(S); return w ? finish(S, w, now) : day(S, now); }
    case 'day': return startVote(S, now);
    case 'tally': { const t = S.tally; if (t.out === 'again') { S.tied = t.top; S.turn = 0; return go(S, 'defence', now); } return exile(S, t.out === 'one' ? t.top[0] : -1, now); }
    case 'defence': S.turn++; if (S.turn < S.tied.length) { S.since = now; return; } return startVote(S, now);
    case 'exile': { const w = winner(S); return w ? finish(S, w, now) : night(S, now); }
  }
}
const READY = ['roles', 'dawn', 'day', 'tally', 'exile'];
const present = S => { const l = live(S).filter(i => S.here[i]); return l.length ? l : live(S); };
/* everybody has to look at their role. After that more than half is enough */
function readyDone(S) { const l = present(S), n = l.filter(i => S.ready[i]).length; return S.phase === 'roles' ? n === l.length : n * 2 > l.length; }
function settle(S, now) { if (S.phase === 'night') maybeDawn(S, now); else if (S.phase === 'vote') { if (!voteWait(S).length && live(S).some(p => own(S.votes, p))) count(S, now); } else if (READY.includes(S.phase) && live(S).some(i => S.ready[i]) && readyDone(S)) advance(S, now); }

/* p: who acts (-1: the table, on one shared phone). host may push on when somebody is away. '' or the reason for a refusal */
function act(S, p, a, now, host) {
  if (!a || typeof a !== 'object') return 'bad'; const e = move(S, p, a, now, host); if (!e) S.rev++; return e;
}
function move(S, p, a, now, host) {
  const alive = p >= 0 && !S.players[p].out, ok = t => Number.isInteger(t);
  switch (a.m) {
    case 'ready': if (!READY.includes(S.phase) || a.at !== S.phase || a.n !== S.n) return 'late'; if (p === -1) { advance(S, now); return ''; } if (!alive) return 'turn'; S.ready[p] = 1; if (readyDone(S)) advance(S, now); return '';
    /* one shared phone: each looks at their role in turn */
    case 'seen': if (S.phase !== 'roles') return 'late'; if (!alive) return 'turn'; S.ready[p] = 1; return '';
    case 'aim': case 'night': { if (S.phase !== 'night') return 'late'; if (a.n !== S.n) return 'late'; if (!alive) return 'turn'; const s = step(S, p);
      if (a.lamp) { if (role(S, p) !== 'keeper' || S.lamp || quiet(S) || s === 'done') return 'bad'; S.lamp = S.N.lamp = true; S.N.pick[p] = -1; maybeDawn(S, now); return ''; }
      if (!ok(a.t) || !targets(S, p).includes(a.t)) return 'target';
      /* partners see where each of them points before it counts */
      if (a.m === 'aim') { if (s !== 'take') return 'bad'; (S.N.aim = S.N.aim || {})[p] = a.t; return ''; }
      if (s === 'search') { S.N.search[p] = a.t; S.finds.push({ n: S.n, t: a.t, hit: role(S, a.t) === 'detective' }); }
      else if (s === 'done') return 'used';
      else { S.N.pick[p] = a.t; if (s === 'check') S.checks.push({ n: S.n, t: a.t, bad: AGAINST(role(S, a.t)) }); }
      /* on one shared phone the answer is read first, then the phone goes on */
      if (!a.hold) maybeDawn(S, now); return ''; }
    case 'end': if (S.phase !== 'night') return 'late'; if (!host) return 'turn'; maybeDawn(S, now); return '';
    case 'vote': { if (S.phase !== 'vote') return 'late'; if (!alive) return 'turn'; if (own(S.votes, p)) return 'used'; if (a.t !== -1 && (!ok(a.t) || !voteFor(S, p).includes(a.t))) return 'target'; S.votes[p] = a.t; settle(S, now); return ''; }
    /* one shared phone: everybody points at once, and the table taps the result */
    case 'point': if (p !== -1 || S.phase !== 'vote') return 'late'; if (a.t !== -1 && (!ok(a.t) || !live(S).includes(a.t))) return 'target'; S.tally = null; if (a.t >= 0) S.heat[a.t]++; exile(S, a.t, now); return '';
    case 'done': if (S.phase !== 'defence') return 'late'; if (p !== -1 && !host && S.tied[S.turn] !== p) return 'turn'; if (a.k !== S.turn) return 'late'; advance(S, now); return '';
    /* from the phone that holds the game: who is connected, somebody has left for good, time is up */
    case 'here': if (!host || !Array.isArray(a.l)) return 'turn'; S.here = all(S).map(i => !!a.l[i]); settle(S, now); return '';
    case 'gone': { if (!host || !ok(a.i) || !live(S).includes(a.i)) return 'turn'; if (S.phase === 'end') return 'late'; leave(S, a.i, 'left'); S.hist.push({ k: 'left', n: S.n, t: a.i });
      if (S.N) { for (const k of ['pick', 'aim']) for (const q in S.N[k] || {}) if (S.N[k][q] === a.i) delete S.N[k][q]; } if (S.votes && S.phase === 'vote') for (const q in S.votes) if (S.votes[q] === a.i || +q === a.i) delete S.votes[q];
      if (S.tied) { const at = S.tied.indexOf(a.i); if (at >= 0) { S.tied.splice(at, 1); if (S.phase === 'defence') { if (at < S.turn) S.turn--; if (S.tied.length < 2) { exile(S, -1, now); return ''; } if (S.turn >= S.tied.length) startVote(S, now); } } }
      if (S.phase === 'tally') { exile(S, S.tally.out === 'one' && S.tally.top[0] !== a.i ? S.tally.top[0] : -1, now); return ''; }
      if (S.phase === 'day' && S.first === a.i) { let i = a.i; while (S.players[i].out && live(S).length) i = (i + 1) % S.players.length; S.first = i; }
      const w = winner(S); if (w) finish(S, w, now); else settle(S, now); return ''; }
    case 'time': if (!host || !S.opts.timer) return 'late'; if (S.phase === 'night' && now - S.since >= NIGHT) { dawn(S, now); return ''; } if (S.phase === 'vote' && now - S.since >= VOTE) { count(S, now); return ''; } return 'late';
    case 'force': if (!host) return 'turn'; if (S.phase === 'night') { dawn(S, now); return ''; } if (S.phase === 'vote') { count(S, now); return ''; } if (S.phase === 'end') return 'late'; advance(S, now); return '';
  }
  return 'bad';
}

/* what player p may know. p = -1: what everybody at the table knows */
function view(S, p, now) {
  const end = S.phase === 'end', me = p >= 0 ? S.players[p] : null, r = me ? me.role : '', ghost = !!(me && me.out), sees = end || ghost;
  const know = i => sees || i === p || (S.opts.reveal && S.players[i].out > 0) || (me && BAD(r) && BAD(role(S, i)));
  const V = { me: p, role: r, phase: S.phase, n: S.n, ago: Math.max(0, (now || 0) - S.since), opts: S.opts, roles: S.roles, rev: S.rev, born: S.born, out: ghost, sees, limit: S.phase === 'night' ? NIGHT / 1000 : S.phase === 'vote' ? VOTE / 1000 : S.phase === 'day' ? talk(S) : S.phase === 'defence' ? 30 : 0,
    players: S.players.map((q, i) => ({ name: q.name, out: q.out, how: q.how, role: know(i) ? q.role : '' })), alive: live(S).length };
  if (READY.includes(S.phase)) { V.ready = Object.keys(S.ready).map(Number); V.need = S.phase === 'roles' ? present(S).length : Math.floor(present(S).length / 2) + 1; }
  if (S.phase === 'night') {
    V.done = live(S).filter(i => step(S, i) === 'done').length; V.quiet = quiet(S);
    if (me && !ghost) { V.step = step(S, p); V.job = job(S, p); V.targets = targets(S, p); if (own(S.N.pick, p)) V.pick = S.N.pick[p]; if (r === 'keeper') V.lampReady = !S.lamp && !quiet(S);
      if (BAD(r)) { V.aims = {}; for (const i of live(S)) if (BAD(role(S, i))) { const t = own(S.N.pick, i) ? S.N.pick[i] : S.N.aim && own(S.N.aim, i) ? S.N.aim[i] : undefined; if (t !== undefined && !quiet(S)) V.aims[i] = [t, own(S.N.pick, i)]; } } }
    if (p === -1) V.next = nightWait(S)[0];
  }
  if (r === 'detective') V.checks = S.checks; if (r === 'don') V.finds = S.finds; if (r === 'keeper') V.lamp = S.lamp; if (r === 'doctor') V.docLast = S.docLast;
  if (S.phase === 'dawn') { V.taken = S.taken; V.lit = S.lit; V.rumour = S.rumour; }
  if (S.phase === 'day') { V.first = S.first; V.rumour = S.rumour; }
  if (S.phase === 'vote') { V.voted = Object.keys(S.votes).map(Number); V.tied = S.tied || null; if (me && !ghost) { V.targets = voteFor(S, p); if (own(S.votes, p)) V.mine = S.votes[p]; } }
  if (S.phase === 'tally') V.tally = S.tally; if (S.phase === 'defence') { V.tied = S.tied; V.turn = S.turn; } if (S.phase === 'exile') V.gone = S.gone;
  if (sees) V.hist = S.hist; if (end) { V.win = S.win; V.best = best(S); }
  return JSON.parse(JSON.stringify(V));
}
/* two small honours for the last screen */
function best(S) {
  const eye = all(S).filter(i => !AGAINST(role(S, i)) && S.eye[i][0] > 0).sort((a, b) => S.eye[b][0] - S.eye[a][0] || S.eye[a][1] - S.eye[b][1])[0], bad = all(S).filter(i => AGAINST(role(S, i)) && S.players[i].how !== 'left'), k = i => (S.players[i].out ? 100 : 0) + S.heat[i], calm = bad.sort((a, b) => k(a) - k(b))[0];
  return { eye: eye === undefined ? null : [eye, S.eye[eye][0], S.eye[eye][1]], calm: calm === undefined ? null : [calm, S.heat[calm]] };
}
root.Engine = { create, act, view, deck, autoMafia, maxMafia, mafiaOf, BAD, AGAINST, MIN, MAX, NIGHT, VOTE };
})(typeof window !== 'undefined' ? window : globalThis);
