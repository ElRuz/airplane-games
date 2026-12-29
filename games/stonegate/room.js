'use strict';
// An online game for up to 8 phones. The phone that made the game (the host) keeps the true game. The others send their move, and the host sends the new state to
// everyone. A state is always whole, so a missed message can never leave two phones different. No drawing here: game.js listens on Room.on.
const Room = (() => {
  const E = Engine, N = window.Net, VER = 1, KEY = 'stonegate.room', DAYS = 7 * 864e5;
  // R: role, code, token, id of the game, n (last turn known), me (my seat), seats [{k: token, name, on, gone}], started, short, truth (host), pend (guest: a move not confirmed yet)
  let R = null, link = 'off', lostAt = 0, wake = null, late = null, takeSeat = -1; const on = {}, say = (k, ...a) => { if (on[k]) on[k](...a); };
  const store = () => { try { if (!R) localStorage.removeItem(KEY); else { R.at = Date.now(); localStorage.setItem(KEY, JSON.stringify(R)); } } catch (e) {} };
  const saved = () => { try { const r = JSON.parse(localStorage.getItem(KEY)); return r && r.started && Date.now() - r.at < DAYS ? r : null; } catch (e) { return null; } };
  const pack = S => ({ ...S, board: S.board.flatMap(b => [b.t, b.r, b.x, b.y, b.p]) }), unpack = q => { const S = E.copy(q), B = S.board; S.board = []; for (let i = 0; i < B.length; i += 5) S.board.push({ t: B[i], r: B[i + 1], x: B[i + 2], y: B[i + 3], p: B[i + 4] }); return S; };
  const host = () => !!R && R.role === 'host', clean = s => String(s || '').replace(/[#{}\[\]|<>&"]/g, '').trim().slice(0, 10), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  async function awake() { try { if (R && navigator.wakeLock && !document.hidden && (!wake || wake.released)) wake = await navigator.wakeLock.request('screen'); } catch (e) {} } document.addEventListener('visibilitychange', awake);
  const token = c => { const K = 'stonegate.line'; let t = null; try { const o = JSON.parse(localStorage.getItem(K)); if (o && o.c === c && Date.now() - o.at < DAYS) t = o.t; } catch (e) {} t = t || N.rid(); try { localStorage.setItem(K, JSON.stringify({ c, t, at: Date.now() })); } catch (e) {} return t; };

  // ---------- host ----------
  const free = (name, me) => { let n = name || '', i = 2; while (n && R.seats.some((s, j) => j !== me && s.name.toLowerCase() === n.toLowerCase())) n = name.slice(0, 8) + ' ' + i++; return n; };
  function room() { store(); R.seats.forEach((s, i) => { if (i !== R.me && s.on) N.send({ m: 'room', v: VER, id: R.id, started: R.started, short: R.short, you: i, seats: R.seats.map(q => ({ name: q.name, on: q.on, gone: !!q.gone })) }, s.k); }); say('room'); }
  const state = ev => ({ m: 'state', id: R.id, n: R.truth.turn, S: pack(R.truth), ev: ev || [] });
  function publish(ev) { store(); const q = state(ev); R.seats.forEach((s, i) => { if (i !== R.me && s.on) N.send(q, s.k); }); say('state', { id: q.id, n: q.n, S: E.copy(R.truth), ev: q.ev }); }
  function seat(id, q) { // someone knocks
    if (q.v !== VER) return N.send({ m: 'no', why: 'version' }, id); let i = R.seats.findIndex(s => s.k === id);
    if (i < 0) {
      if (!R.started) { if (R.seats.length >= E.MAX) { const e = R.seats.findIndex((s, j) => j && !s.on); if (e < 0) return N.send({ m: 'no', why: 'full' }, id); R.seats.splice(e, 1); } i = R.seats.push({ k: id, name: '' }) - 1; }
      else if (int(q.take, 0, R.seats.length - 1) && q.take !== R.me && !R.seats[q.take].on) { i = q.take; R.seats[i].k = id; }
      else return N.send({ m: 'no', why: 'late', free: R.seats.map((s, j) => [j, s.name, s.on]).filter(s => !s[2] && s[0] !== R.me).map(s => [s[0], s[1]]) }, id);
    }
    const s = R.seats[i]; if (!R.started) s.name = free(clean(q.name), i); s.on = true; if (s.gone) { s.gone = false; if (R.truth) R.truth.players[i].gone = 0; } room(); if (R.started) N.send(state(), id);
  }
  function apply(i, q) { // a move of seat i. The rules check it once more here
    const T = R.truth; if (!R.started || !T || q.id !== R.id || q.n !== T.turn || T.phase !== 'tile' || T.cur !== i) return false; const S = E.copy(T); let ev;
    try { E.put(S, q.x, q.y, q.r); ev = E.piece(S, q.c === null ? null : { c: q.c }); } catch (e) { return false; } R.truth = S; publish(JSON.parse(JSON.stringify(ev))); return true;
  }
  const heard = {
    hi: (q, id) => seat(id, q),
    move(q, id) { const i = R.seats.findIndex(s => s.k === id); if (i >= 0 && !apply(i, q) && R.started) N.send(state(), id); },
    peek(q, id) { const i = R.seats.findIndex(s => s.k === id); if (i >= 0 && R.truth && q.n === R.truth.turn && R.truth.cur === i) { const p = { m: 'peek', n: q.n, g: q.g }; R.seats.forEach((s, j) => { if (j !== i && j !== R.me && s.on) N.send(p, s.k); }); peeked(p); } },
    bye(q, id) { const i = R.seats.findIndex(s => s.k === id); if (i < 1) return; if (R.started) R.seats[i].on = false; else R.seats.splice(i, 1); N.drop(id); room(); }
  };
  const peeked = q => { const g = q.g; say('peek', q.n, g && int(g.x, -200, 200) && int(g.y, -200, 200) && int(g.r, 0, 3) ? { x: g.x, y: g.y, r: g.r } : null); };

  // ---------- guest ----------
  const told = {
    room(q) { const was = R.started; Object.assign(R, { me: q.you, seats: q.seats, short: q.short, started: q.started }); if (q.started) R.id = q.id; late = null; takeSeat = -1; link = 'on'; if (was || q.started) store(); say('room'); },
    state(q) {
      if (R.pend) { if (R.pend.id !== q.id || q.n !== R.pend.n) R.pend = null; else if (++R.pend.tries < 4) { N.send({ m: 'move', ...R.pend }); return; } else { R.pend = null; R.n = -1; } } // the host did not get it, or could not use it
      const same = R.id === q.id && R.n === q.n; R.id = q.id; R.n = q.n; R.started = true; R.last = q.S; store(); if (!same) say('state', { id: q.id, n: q.n, S: unpack(q.S), ev: q.ev });
    },
    peek: peeked,
    no(q) { link = q.why; late = q.free || null; say('room'); if (q.why !== 'late') N.close(); }
  };
  const hi = () => N.send({ m: 'hi', v: VER, name: R.name, take: takeSeat });

  N.on.live = (v, id) => {
    if (!R) return; if (host()) { const s = R.seats.find(q => q.k === id); if (!v && s) { s.on = false; room(); } return; }
    if (v) { link = 'joining'; hi(); } else { link = 'lost'; lostAt = Date.now(); say('room'); }
  };
  N.on.msg = (q, id) => { if (!R) return; const f = host() ? heard : told; if (Object.hasOwn(f, q.m)) f[q.m](q, id); };
  N.on.state = k => { if (!R) return; if (host()) { link = k === 'open' ? 'on' : k; if (R.code !== N.code) { R.code = N.code; R.moved = !!R.started; } store(); } else if (!N.live) { if (link === 'on' || !lostAt) lostAt = Date.now(); link = k; } say('room'); };

  const api = {
    on, saved,
    create(name, short) { R = { role: 'host', id: 0, n: 0, me: 0, seats: [{ k: null, name: clean(name), on: true }], started: false, short: !!short, truth: null }; N.host(); R.code = N.code; R.token = N.token; awake(); say('room'); },
    join(code, name) { R = { role: 'guest', code, token: token(code), name: clean(name), id: 0, n: -1, me: -1, seats: [], started: false, pend: null }; late = null; takeSeat = -1; lostAt = Date.now(); link = 'opening'; N.join(code, R.token); awake(); say('room'); },
    take(i) { takeSeat = i; link = 'joining'; hi(); say('room'); }, // the place of someone who is not on the line
    resume() { R = saved(); if (!R) return false; late = null; link = 'opening'; lostAt = Date.now(); R.seats.forEach((s, i) => { s.on = i === R.me; }); if (host()) N.host(R.code, R.token); else { takeSeat = -1; N.join(R.code, R.token); } awake(); return true; },
    // the host starts. Whoever lost the line in the waiting room is left out
    start() { if (!host() || R.started) return; const L = R.seats.filter(s => s.on); if (L.length < 2) return; R.seats = L; R.started = true; R.id = 1 + Math.floor(Math.random() * 1e9); R.seats.forEach(s => { s.gone = false; }); R.truth = E.create({ n: L.length, short: R.short, first: Math.floor(Math.random() * L.length) }); room(); publish(); },
    lobby() { if (host()) { R.started = false; R.truth = null; room(); } }, set short(v) { if (host()) { R.short = !!v; room(); } },
    kick(i) { if (!host() || R.started || !i || !R.seats[i]) return; const s = R.seats.splice(i, 1)[0]; N.send({ m: 'no', why: 'out' }, s.k); N.drop(s.k); room(); },
    move(q) { if (!R) return; q = { id: R.id, ...q }; if (host()) return apply(R.truth.cur, q); R.pend = { ...q, tries: 0 }; store(); N.send({ m: 'move', ...R.pend }); },
    peek(n, g) { if (!R) return; const p = { m: 'peek', n, g }; if (host()) R.seats.forEach((s, j) => { if (j !== R.me && s.on) N.send(p, s.k); }); else N.send(p); },
    // the host, about someone who left: go on without them until they are back
    skip(i) { if (!host() || !R.truth || R.seats[i].on || i === R.me) return; R.seats[i].gone = true; R.truth.players[i].gone = 1; if (R.truth.cur === i && R.truth.phase === 'tile') E.skip(R.truth); room(); publish(); },
    // a guest, when the host is gone for good: this phone becomes the host, with a new code. The others join it and choose their name
    adopt() { if (!R || host() || !R.last) return; const pend = R.pend; R = { role: 'host', id: R.id, n: 0, me: R.me, started: true, short: R.short, truth: unpack(R.last), moved: true, seats: R.seats.map((s, i) => ({ k: i === R.me ? null : N.rid(), name: s.name, on: i === R.me, gone: false })) }; R.truth.players.forEach(p => { p.gone = 0; }); N.host(); R.code = N.code; R.token = N.token; link = 'opening'; store(); room(); if (pend) apply(R.me, pend); },
    pause() { N.close(); if (R && R.started) store(); R = null; link = 'off'; try { if (wake) wake.release(); } catch (e) {} wake = null; }, // leaves, and can come back
    quit() { if (R && !host()) N.send({ m: 'bye' }); const f = () => N.close(); if (R && !host()) setTimeout(() => { if (!R) f(); }, 300); else f(); R = null; store(); link = 'off'; },
    get active() { return !!R; }, get host() { return host(); }, get me() { return R ? R.me : -1; }, get code() { return R ? R.code : ''; }, get seats() { return R ? R.seats : []; }, get started() { return !!R && R.started; }, get isShort() { return !!R && R.short; }, get link() { return link; }, get late() { return late; }, get pend() { return R && R.pend; }, get lostFor() { return !R || host() || link === 'on' ? 0 : Date.now() - lostAt; }, get moved() { return !!R && !!R.moved; }, _R: () => R
  };
  return api;
})();
