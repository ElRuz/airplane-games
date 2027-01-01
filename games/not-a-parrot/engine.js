/* Not a Parrot: the rules. Pure functions on a plain state object that can be saved as it is. */
(function () {
'use strict';
const KINDS = ['mime', 'one', 'air'];
const DEFAULTS = { time: 60, target: 50, penalty: true, lastAll: true, equal: false, levels: [0, 1], themes: [], own: 0, kinds: [] }; /* themes: empty means all. own: 0 without the players' own words, 1 mixed in, 2 only them */
/* r: 1 guessed, -1 skipped or a broken rule, 0 not counted. by: who guessed the last word */
const pool = (words, o, ban) => words.filter(w => !ban[w.id] && (w.t === 'own' ? o.own > 0 : o.own < 2 && o.levels.includes(w.l) && (!o.themes.length || o.themes.includes(w.t))));
const fresh = (p, seen) => p.filter(w => !seen[w.id]);
function create(o, teams, now) {
  return { v: 1, born: now, opts: JSON.parse(JSON.stringify(o)), teams: teams.map(t => ({ name: t.name, c: t.c, players: t.players.slice(), score: 0, next: 0 })), turn: 0, circle: 1, phase: 'board', round: null, hist: [], win: null };
}
const kindOf = S => S.opts.kinds.length && S.circle % 2 === 0 ? S.opts.kinds[(S.circle / 2 - 1) % S.opts.kinds.length] : null;
/* Takes a word nobody has seen. When the pack is used up it starts again, but never with a word of this very turn. */
function draw(S, words, seen, ban, rnd = Math.random) {
  const all = pool(words, S.opts, ban); if (!all.length) return null;
  let p = fresh(all, seen);
  if (!p.length) { const now = new Set(S.round ? S.round.words.map(w => w.id).concat(S.round.cur) : []); for (const w of all) if (!now.has(w.id)) delete seen[w.id]; p = fresh(all, seen); if (!p.length) p = all.length > 1 && S.round ? all.filter(w => w.id !== S.round.cur) : all; }
  const w = p[Math.floor(rnd() * p.length)]; seen[w.id] = 1; return w.id;
}
function start(S, id) { const t = S.teams[S.turn]; S.round = { team: S.turn, who: t.next % t.players.length, kind: kindOf(S), words: [], cur: id, left: S.opts.time * 1000 }; S.phase = 'play'; }
function mark(S, r, id) { const q = S.round; q.words.push({ id: q.cur, r }); q.cur = id; }
function timeUp(S) { const q = S.round; q.left = 0; if (q.cur === null) { S.phase = 'review'; return; } q.words.push({ id: q.cur, r: 0, last: true, by: null }); q.cur = null; S.phase = S.opts.lastAll ? 'last' : 'review'; }
function lastBy(S, team) { const w = S.round.words[S.round.words.length - 1]; w.by = team; w.r = team === S.round.team ? 1 : 0; S.phase = 'review'; }
const worth = (S, w) => w.r === 1 ? 1 : w.r === -1 && S.opts.penalty ? -1 : 0;
const next = (S, w) => w.r === 1 ? (S.opts.penalty ? -1 : 0) : w.r === -1 && S.opts.penalty ? 0 : 1;
function change(S, i) { const w = S.round.words[i]; w.r = next(S, w); if (w.last) w.by = null; }
const total = S => S.round.words.reduce((a, w) => a + worth(S, w), 0);
function leaders(S) { const m = Math.max(...S.teams.map(t => t.score)); return S.teams.map((t, i) => i).filter(i => S.teams[i].score === m); }
function commit(S) {
  const q = S.round, t = S.teams[q.team], l = q.words[q.words.length - 1];
  t.score = Math.max(0, t.score + total(S)); t.next++;
  if (l && l.last && l.by !== null && l.by !== q.team) S.teams[l.by].score++;
  S.hist.push({ team: q.team, who: q.who, got: q.words.filter(w => w.r === 1).length, no: q.words.filter(w => w.r === -1).length, pts: total(S) });
  S.round = null; S.turn++; const wrap = S.turn === S.teams.length; if (wrap) { S.turn = 0; S.circle++; }
  const top = leaders(S);
  if (S.teams[top[0]].score >= S.opts.target && top.length === 1 && (wrap || !S.opts.equal)) { S.win = top[0]; S.phase = 'end'; } else S.phase = 'board';
}
/* words a turn, so that a team that had one turn less is not worse off */
function best(S) {
  const m = {}; for (const h of S.hist) { const k = h.team + '.' + h.who, e = m[k] = m[k] || { team: h.team, who: h.who, got: 0, n: 0 }; e.got += h.got; e.n++; }
  const l = Object.values(m).sort((a, b) => b.got / b.n - a.got / a.n || b.got - a.got), b = l[0];
  return b && b.got ? l.filter(e => e.got / e.n === b.got / b.n && e.got === b.got) : [];
}
const Engine = { KINDS, DEFAULTS, pool, fresh, create, kindOf, draw, start, mark, timeUp, lastBy, worth, change, total, leaders, commit, best };
if (typeof module !== 'undefined') module.exports = Engine; else window.Engine = Engine;
})();
