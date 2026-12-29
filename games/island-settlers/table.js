'use strict';
// A table for up to eight phones over the internet. The host's phone holds the real game; every other phone sends its wishes and gets back only what its player may see.
// No screens here: ui.js sets the hooks and draws. line.js carries the messages.
const Table = (() => {
  const VER = 1, SEATS = 8, GRACE = 45000, ASK = 25000, { sum, zero } = E, H = {}, clone = o => JSON.parse(JSON.stringify(o));
  // G: { S, log, net: { role, code, me, name, token: { token: seat }, cover: [seats the host gave to the computer] } }
  let G = null, lob = null, offer = null, my = '', netState = 'off', goneAt = {}, botT = 0, mem = {}, memKey = '', oid = 0, sentAt = 0, info = { on: [], bot: [] }, free = null, visit = 0, lastEv = [];
  const host = () => Line.role === 'host', S = () => G.S, seatOf = id => G && G.net && Object.prototype.hasOwnProperty.call(G.net.token, id) ? G.net.token[id] : undefined, idOf = seat => Object.keys(G.net.token).find(t => G.net.token[t] === seat);
  const clip = s => String(s === undefined || s === null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, 10);
  function unique(n, taken) { n = clip(n) || H.guest(); let k = 2, x = n; while (taken.includes(x)) x = n.slice(0, 8) + ' ' + k++; return x; }

  // ---------- the host's rules ----------
  const isOn = seat => seat === G.net.me || Line.has(idOf(seat));
  // the computer plays for computer players, for players the host handed over, and for people whose phone is gone for a while
  const isBot = i => S().players[i].ai || G.net.cover.includes(i) || i !== G.net.me && !isOn(i) && Date.now() - (goneAt[i] || 0) > GRACE;
  const look = () => { info = { on: S().players.map((P, i) => P.ai || isOn(i)), bot: S().players.map((_, i) => isBot(i)) }; };
  // what one seat may know: nobody else's cards, not the deck, not the dice to come
  function eyes(seat) {
    const v = clone(S()); v.rng = 0; v.deck = v.deck.map(() => '?'); if (v.phase !== 'over') v.players.forEach((P, i) => { P.est = zero(); if (i !== seat) { P.res = [sum(P.res), 0, 0, 0, 0]; P.cards = P.cards.map(() => ({ k: '?', t: 0 })); } }); return v;
  }
  const hush = (e, seat) => { const x = Object.assign({}, e); if (e.t === 'steal') { x.none = e.r < 0; if (seat !== e.p && seat !== e.from) delete x.r; } if (e.t === 'buy' && seat !== e.p) delete x.k; if (e.t === 'discard') delete x.res; return x; };
  function tell(seat, ev = [], by = -1, all) { const id = idOf(seat); if (id === undefined || !Line.has(id)) return; const L = G.log, n = all ? L.length : Math.min(L.length, 30); Line.send({ m: 'st', S: eyes(seat), ev: ev.map(e => hush(e, seat)), by, me: seat, l: L.slice(L.length - n), all: !!all, o: offer, i: info }, id); }
  function tellAll(ev, by) { look(); S().players.forEach((_, i) => { if (i !== G.net.me) tell(i, ev, by); }); }
  // every change of the real game goes through here
  function apply(a, by) {
    const s = S(); if (a.t === 'end' && s.phase === 'main' && s.extra) s.players.forEach((_, i) => { if (i !== s.cur && isBot(i) && !s.wants.includes(i) && AI.special(s, i)) E.act(s, { t: 'want', p: i, on: true }); });
    const ev = E.act(s, a); if (!ev) return null; if (a.t !== 'want') offer = null;
    for (const e of ev) if (!['turn', 'win', 'want', 'special'].includes(e.t)) { const p = hush(e, -1); G.log.push(p); } if (G.log.length > 500) G.log.splice(0, G.log.length - 500);
    H.save(); tellAll(ev, by); return ev;
  }
  const ints = (a, n) => Array.isArray(a) && (n === undefined || a.length === n) && a.length < 9 && a.every(x => Number.isInteger(x) && x >= 0 && x < 200), KINDS = { setVillage: ['c'], setRoad: ['e'], roll: [], discard: [], robber: ['h'], steal: ['from'], road: ['e'], village: ['c'], town: ['c'], buy: [], play: [], bank: ['give', 'get'], want: [], end: [] };
  // a wish from another phone, rebuilt from checked parts. Trades never come this way: they need the other player's yes
  function clean(a, seat) {
    if (!a || typeof a !== 'object' || !Object.prototype.hasOwnProperty.call(KINDS, a.t)) return null; const x = { t: a.t }; for (const k of KINDS[a.t]) { if (!Number.isInteger(a[k]) || a[k] < 0) return null; x[k] = a[k]; }
    if (a.t === 'want') { x.p = seat; x.on = !!a.on; return x; } if (a.t === 'discard') { if (!ints(a.res, 5)) return null; x.p = seat; x.res = a.res.slice(); return x; }
    if (S().cur !== seat) return null; if (a.t === 'bank' && (a.give > 4 || a.get > 4)) return null;
    if (a.t === 'play') { if (typeof a.k !== 'string' || !['guard', 'roads', 'harvest', 'market'].includes(a.k)) return null; x.k = a.k; if (a.k === 'harvest') { if (!ints(a.res)) return null; x.res = a.res.slice(); } if (a.k === 'market') { if (!Number.isInteger(a.r)) return null; x.r = a.r; } } return x;
  }
  function wish(raw, seat) { const a = clean(raw, seat), ev = a && apply(a, seat); if (!ev) return tell(seat, [], seat); heard(ev, seat); }
  function heard(ev, by) { lastEv = ev; H.state(ev, by); drive(); }

  // ---------- offers: one at a time, held by the host ----------
  function propose(seat, give, get, bot) {
    const s = S(); if (offer || s.cur !== seat || s.phase !== 'main' || !ints(give, 5) || !ints(get, 5) || !E.tradeOk(s, give, get) || !E.has(s.players[seat].res, give)) return false;
    const A = {}, C = {}; s.players.forEach((P, i) => { if (i === seat) return; if (!isBot(i)) { A[i] = isOn(i) && !(bot && P.est[get.findIndex(Boolean)] < .75) ? 0 : -1; return; } A[i] = AI.accepts(s, i, give, get, G.net.level) ? 1 : -1; if (A[i] < 0 && !bot) { const c = AI.counter(s, i, give, get, G.net.level); if (c) C[i] = c; } });
    offer = { id: ++oid, p: seat, give: give.slice(), get: get.slice(), A, C, bot: !!bot, end: Date.now() + ASK }; tellAll([], -1); H.state([], -1); drive(); return true;
  }
  function reply(seat, id, yes) { if (!offer || offer.id !== id || offer.A[seat] !== 0) return; offer.A[seat] = yes && E.has(S().players[seat].res, offer.get) ? 1 : -1; tellAll([], -1); H.state([], -1); drive(); }
  function strike(seat, w) { if (!offer || offer.p !== seat || offer.bot) return; const d = offer.A[w] > 0 ? offer : offer.C[w]; if (!d) return; const ev = apply({ t: 'trade', with: w, give: d.give, get: d.get }, seat); if (ev) heard(ev, seat); }
  function drop(seat) { if (!offer || offer.p !== seat) return; offer = null; tellAll([], -1); H.state([], -1); drive(); }

  // ---------- the computer's moves, one at a time so everyone can follow ----------
  function drive() {
    clearTimeout(botT); if (!host() || !G || S().phase === 'over') return; const s = S();
    if (offer) {
      const open = Object.keys(offer.A).some(i => !offer.A[i] && !isBot(+i));
      if (offer.bot) { if (!open || Date.now() > offer.end) { const o = offer, yes = Object.keys(o.A).map(Number).filter(i => o.A[i] > 0).sort((x, y) => E.openPoints(s, x) - E.openPoints(s, y) || s.players[x].ai - s.players[y].ai); offer = null; for (const w of yes) { const ev = apply({ t: 'trade', with: w, give: o.give, get: o.get }, -1); if (ev) return heard(ev, -1); } tellAll([], -1); H.state([], -1); return drive(); } }
      else if (isBot(offer.p)) return drop(offer.p);
      botT = setTimeout(drive, 700); return;
    }
    const who = s.phase === 'discard' ? Object.keys(s.owe).map(Number) : [s.cur], b = who.find(isBot), now = JSON.stringify(info.bot); look(); if (now !== JSON.stringify(info.bot)) { tellAll([], -1); H.state([], -1, true); }
    if (b === undefined) { if (who.some(i => !isOn(i))) botT = setTimeout(drive, 1500); return; }
    const last = lastEv, slow = last.some(e => ['roll', 'steal', 'robber', 'trade', 'longRoad', 'bigGuard'].includes(e.t)) ? 1.25 : last.some(e => e.t === 'turn' || e.t === 'special') ? .45 : 1; botT = setTimeout(() => { if (host() && G && S() === s) move(b); }, H.pace() * slow);
  }
  function move(b) {
    const s = S(); if (offer || !isBot(b)) return drive(); let a; const lv = G.net.level;
    if (s.phase === 'discard') { if (!s.owe[b]) return drive(); a = { t: 'discard', p: b, res: AI.discard(s, b) }; }
    else if (s.cur !== b) return drive(); else if (s.phase === 'special') a = AI.special(s, b) || { t: 'end' };
    else { const k = s.turn + '/' + s.cur; if (memKey !== k) { memKey = k; mem = {}; } a = AI.decide(s, mem, lv); if (a && a.t === 'offer') { if (mem.asking || !propose(b, a.give, a.get, true)) { const y = s.players.map((_, i) => i).filter(i => i !== b && isBot(i) && AI.accepts(s, i, a.give, a.get, lv)); a = y.length ? { t: 'trade', with: y[0], give: a.give, get: a.get } : null; if (!a) { lastEv = []; return move(b); } } else { mem.asking = true; return; } } }
    const ev = a && apply(a, -1) || apply({ t: 'end' }, -1); if (ev) heard(ev, -1);
  }

  // ---------- before the game: the lobby ----------
  const lobbyView = me => ({ m: 'lobby', v: VER, me, list: lob.list.map(p => ({ name: p.name, on: p.id === 'host' || Line.has(p.id) })), bots: lob.bots, map: lob.map, goal: lob.goal });
  function lobby() { if (!lob || !host()) return; lob.bots = Math.max(0, Math.min(lob.bots, SEATS - lob.list.length)); lob.list.forEach((p, i) => { if (p.id !== 'host') Line.send(lobbyView(i), p.id); }); H.lobby(lobbyView(0)); }
  function create(name, o) { visit++; G = null; offer = null; my = clip(name); lob = Object.assign({ list: [{ id: 'host', name: my || H.guest() }], bots: 0 }, o); Line.host(); lobby(); }
  function start() {
    const people = lob.list.filter(p => p.id === 'host' || Line.has(p.id)), n = Math.min(lob.bots, SEATS - people.length), q = people.slice(), B = H.bots(), names = people.map(p => p.name), bots = Array.from({ length: n }, (_, i) => ({ ai: true, name: unique(B[i], names), color: people.length + i })), seats = []; if (people.length + n < 2) return;
    while (q.length || bots.length) { if (q.length) seats.push(q.shift()); if (bots.length) seats.push(bots.shift()); }
    people.forEach((p, i) => { p.color = i; }); const token = {}; seats.forEach((p, i) => { if (p.id) token[p.id] = i; }); deal(seats.map(p => ({ name: p.name, ai: !!p.ai, color: p.color })), token, lob);
  }
  function deal(players, token, o) {
    const s = E.create({ players, map: o.map, goal: o.goal, seed: (Math.random() * 2 ** 31) | 0, extra: players.length > 4 }); lob = null; offer = null; mem = {}; memKey = ''; lastEv = [];
    G = { S: s, log: [], since: {}, net: { role: 'host', code: Line.code, me: token.host, token, cover: [], level: o.level, map: o.map } }; goneAt = {}; look(); H.start(G); s.players.forEach((_, i) => { if (i !== G.net.me) tell(i, [], -1, true); }); drive();
  }
  // the same people once more
  function rematch() { if (!host() || !G) return; const s = S(), goal = E.goalOf(s); deal(s.players.map(P => ({ name: P.name, ai: P.ai, color: P.color })), G.net.token, { goal, map: G.net.map, level: G.net.level }); }

  // ---------- a phone comes to a game that is already going ----------
  const freeSeats = () => S().players.map((P, i) => ({ i, name: P.name, ai: P.ai })).filter(x => x.i !== G.net.me && (x.ai || !isOn(x.i)));
  function claim(id, seat, name) {
    if (seatOf(id) !== undefined || !freeSeats().some(x => x.i === seat)) return Line.send({ m: 'seats', v: VER, list: freeSeats() }, id); const P = S().players[seat], old = idOf(seat); if (old !== undefined) delete G.net.token[old]; G.net.token[id] = seat;
    if (P.ai) { P.ai = false; P.name = unique(name, S().players.map(p => p.name)); if (offer && offer.p === seat) offer = null; } sit(seat);
  }
  function sit(seat) { delete goneAt[seat]; G.net.cover = G.net.cover.filter(i => i !== seat); H.save(); tell(seat, [], -1, true); tellAll([], -1); H.state([], -1, true); drive(); }

  // ---------- messages ----------
  Line.on.state = v => { netState = v; H.line(v); };
  Line.on.live = (up, id) => {
    if (!host()) { netState = up ? 'live' : 'lost'; sentAt = 0; if (up) Line.send({ m: 'hi', v: VER, name: my }); return H.line(netState); }
    if (up) return; if (lob) return lobby(); const seat = seatOf(id); if (seat === undefined) return; goneAt[seat] = Date.now(); if (offer && offer.A[seat] === 0) offer.A[seat] = -1; tellAll([], -1); H.state([], -1, true); drive();
  };
  Line.on.msg = (m, id) => {
    if (!m || typeof m !== 'object') return; if (!host()) return fromHost(m);
    if (m.m === 'hi') {
      if (m.v !== VER) return Line.send({ m: 'old' }, id);
      if (lob) { const p = lob.list.find(x => x.id === id); lob.list = lob.list.filter(x => x.id === id || x.id === 'host' || Line.has(x.id)); if (!p) { if (lob.list.length >= SEATS) return Line.send({ m: 'busy' }, id); lob.list.push({ id, name: unique(m.name, lob.list.map(x => x.name)) }); } return lobby(); }
      if (!G) return; const seat = seatOf(id); if (seat !== undefined) return sit(seat); const f = freeSeats(); return Line.send(f.length ? { m: 'seats', v: VER, list: f } : { m: 'busy' }, id);
    }
    if (m.m === 'bye') { if (lob) lob.list = lob.list.filter(p => p.id !== id); Line.drop(id); if (lob) return lobby(); const s = seatOf(id); if (s !== undefined) { goneAt[s] = Date.now() - GRACE + 5000; if (offer && offer.A[s] === 0) offer.A[s] = -1; tellAll([], -1); H.state([], -1, true); drive(); } return; }
    if (!G) return; if (m.m === 'claim') return claim(id, m.seat, m.name); const seat = seatOf(id); if (seat === undefined) return;
    if (m.m === 'do') wish(m.a, seat); else if (m.m === 'ask') { if (!propose(seat, m.give, m.get)) tell(seat, [], seat); } else if (m.m === 'ans') reply(seat, m.id, !!m.y); else if (m.m === 'deal') strike(seat, m.w); else if (m.m === 'drop') drop(seat);
  };
  function fromHost(m) {
    if (m.m === 'lobby') { G = null; free = null; return H.lobby(m); } if (m.m === 'busy' || m.m === 'old' || m.m === 'closed') { Line.close(); netState = m.m; return H.line(m.m); } if (m.m === 'seats') { free = m.list; return H.seats(m.list, i => Line.send({ m: 'claim', seat: i, name: my })); }
    if (m.m !== 'st') return; free = null; sentAt = 0; offer = m.o; info = m.i; const fresh = m.all || !G; if (fresh) { G = { S: m.S, log: m.l, since: {}, net: { role: 'guest', code: Line.code, me: m.me, name: my } }; return H.start(G); }
    // the diary comes as its last lines: join them to the ones already here
    const old = G.log, news = m.ev.filter(e => !['turn', 'win', 'want', 'special'].includes(e.t)).length; G.S = m.S; if (news) G.log = old.concat(m.l.slice(-news)).slice(-500); lastEv = m.ev; H.save(); H.state(m.ev, m.by);
  }
  // ---------- what the screens ask for ----------
  // a change by this phone's own player. The host gets the result at once, another phone gets it back in H.state
  function act(a) { if (host()) { const ev = apply(a, G.net.me); if (ev) { lastEv = ev; setTimeout(drive, 0); } return ev; } if (waiting() || !Line.live) return null; sentAt = Date.now(); Line.send({ m: 'do', a }); return null; }
  const waiting = () => !host() && Date.now() - sentAt < 4000;
  const T = {
    H, VER, SEATS, create, start, rematch, act, isBot, get waiting() { return waiting(); }, get offer() { return offer; }, get info() { return info; }, get state() { return netState; }, get hosting() { return host(); }, get lob() { return lob; }, get up() { return host() || Line.live; },
    set(o) { if (lob) { Object.assign(lob, o); lobby(); } },
    join(code, name) { visit++; my = clip(name); G = null; lob = null; offer = null; free = null; Line.join(code); },
    // the saved game is opened again: the host's phone opens the same table, another phone comes back to its seat
    resume(g) { visit++; lob = null; offer = null; sentAt = 0; lastEv = []; mem = {}; G = g; const n = g.net; info = { on: g.S.players.map(() => true), bot: g.S.players.map(P => P.ai) }; if (n.role === 'host') { goneAt = {}; g.S.players.forEach((_, i) => { goneAt[i] = Date.now(); }); Line.host(n.code); look(); drive(); } else { my = n.name || ''; Line.join(n.code); } },
    ask(give, get) { if (host()) return propose(G.net.me, give, get); Line.send({ m: 'ask', give, get }); return true; },
    answer(id, y) { if (host()) return reply(G.net.me, id, y); if (offer && offer.id === id) offer.A[G.net.me] = y ? 1 : -1; Line.send({ m: 'ans', id, y }); },
    deal(w) { host() ? strike(G.net.me, w) : Line.send({ m: 'deal', w }); }, drop() { if (host()) return drop(G.net.me); offer = null; Line.send({ m: 'drop' }); },
    cover(i, on) { if (!host() || !G) return; G.net.cover = G.net.cover.filter(x => x !== i); if (on) G.net.cover.push(i); H.save(); tellAll([], -1); H.state([], -1, true); drive(); },
    leave() { clearTimeout(botT); if (Line.role === 'guest') Line.send({ m: 'bye' }); else if (lob) Line.send({ m: 'closed' }); lob = null; offer = null; netState = 'off'; if (Line.role) { const r = Line.role, n = ++visit, c = () => { if (n === visit) { Line.close(); netState = 'off'; } }; r === 'guest' || !G ? setTimeout(c, 150) : c(); } G = null; }
  };
  let wake = null; async function awake() { try { if (Line.role && G && navigator.wakeLock && !document.hidden && (!wake || wake.released)) wake = await navigator.wakeLock.request('screen'); } catch (e) {} }
  setInterval(awake, 5000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { awake(); Line.wake(); } });
  return T;
})();
