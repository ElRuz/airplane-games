'use strict';
(() => {
  const E = Engine, K = 'stone-age-tiles.', $ = s => document.querySelector(s), top = $('#top'), tools = $('#tools'), panel = $('#panel'), sheet = $('#sheet'), V = View.scene;
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(K + k)); return v === null ? d : v; } catch (e) { return d; } }, store = (k, v) => { try { v === null ? localStorage.removeItem(K + k) : localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} };
  const set = Object.assign({ sound: true, names: ['Red', 'Blue'], first: 2, level: 1, solo: 0 }, load('set', {})), stats = Object.assign({ two: [0, 0, 0], solo: [0, 0, 0], best: 0 }, load('stats', {})); Snd.on = set.sound;
  let S = null, meta = null, ui = { m: 'home' }, shown = [0, 0], own = null, timer = 0, busy = null, undo = null, sh = null, page = 0, fresh = 0, lastMode = '';
  const esc = s => s.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), name = p => L(meta ? meta.names[p] : set.names[p]), nm = p => esc(name(p)), ai = p => meta && meta.ai && p === 1, duo = () => !!(meta && meta.duo), away = p => duo() && p !== Link.me, other = () => name(1 - Link.me);
  const btn = (a, t, c = '', x = '') => `<button data-a="${a}" class="${c}" ${x}>${t}</button>`, save = () => { if (S && S.phase !== 'over') store('save', { S, meta }); };
  const KIND = { F: 'Forest', R: 'River', M: 'Meadow', W: 'Waters' }, ROLE = { F: 'Gatherer in the forest', R: 'Fisher on the river', M: 'Hunter in the meadow', W: 'Hut on the waters' };
  ICON.tiles = 'M60 60h170v170H60zM282 60h170v170H282zM60 282h170v170H60zM282 282h170v170H282z'; ICON.eye = 'M256 96C140 96 50 190 20 256c30 66 120 160 236 160s206-94 236-160C462 190 372 96 256 96zm0 260a100 100 0 1 1 0-200 100 100 0 0 1 0 200zm0-46a54 54 0 1 0 0-108 54 54 0 0 0 0 108z'; ICON.fit = 'M50 50h140v50H100v90H50zM322 50h140v140h-50v-90h-90zM50 322h50v90h90v50H50zM412 322h50v140H322v-50h90z';

  // the parts of a value, so everyone can check the sum
  function parts(k, w) {
    const o = []; if (k === 'F') { o.push([L('tiles'), w.tiles, 2]); if (w.mush) o.push([ico('mush'), w.mush, 3]); } if (k === 'R') o.push([L('tiles'), w.tiles, 1], [ico('fish'), w.fish, 1]); if (k === 'W') { o.push([ico('fish'), w.fish, 1]); if (w.lakes) o.push([L('lakes'), w.lakes, 1]); } if (k === 'boat') o.push([L('lakes'), w.lakes, 2]);
    if (k === 'M' || k === 'trap') { if (w.M) o.push([ico('M'), w.M, 3]); if (w.A) o.push([ico('A'), w.A, 2]); if (w.D + w.lost) o.push([ico('D'), w.D + w.lost, 1]); }
    let h = o.map(([t, n, e]) => `<span>${t} ${n}${e > 1 ? ' × ' + e : ''}</span>`).join(''); if (w.lost) h += `<span class="off">${ico('T')} −${w.lost} ${ico('D')}</span>`; if (w.fire && w.T) h += `<span>${ico('fire')} ${ico('T')} 0</span>`; if (w.extra) h += `<span>${ico('pit')} +${w.extra}</span>`; if (!o.length && !w.lost) h += `<span>${L('no animals yet')}</span>`; return `<div class="sum">${h}<b>= ${w.pts}</b></div>`;
  }
  const areaOf = (s, c, hut, A = E.areas(s)) => hut ? A.water[c] : A.of[c] || A.water[c];

  // ---------- the frame around the board
  function plates() {
    const pip = (k, on) => `<svg viewBox="0 0 512 512" class="${on ? '' : 'x'}"><path d="${ICON[k]}"/></svg>`, P = [0, 1].map(p => { const q = S.players[p], m = q.m - (ui.fly ? ui.fly[p] : 0), on = S.phase === 'over' || S.phase !== 'end' && p === S.cur; return `<div class="pl p${p} ${on ? 'on' : ''}"><div class="n"><i class="dot p${p}"></i>${nm(p)}</div><b>${Math.round(shown[p])}</b><div class="pip">${[0, 1, 2, 3, 4].map(i => pip('person', i < m)).join('')}<i></i>${[0, 1, 2].map(i => pip('hut', i < q.h)).join('')}</div></div>`; });
    top.innerHTML = P[0] + `<button class="mid" data-a="menu" aria-label="Menu"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span>${ico('tiles')} ${S.deck.length + (S.tile !== null && !S.bonus ? 1 : 0)}</span></button>` + P[1];
  }
  const toolbar = () => { tools.innerHTML = btn('own', ico('eye'), own ? 'on' : '', 'aria-label="Who owns what"') + btn('fit', ico('fit'), '', 'aria-label="Show all the land"'); };
  function place() { if (matchMedia('(min-width:900px) and (orientation:landscape),(orientation:landscape) and (max-height:520px)').matches) { tools.style.bottom = ''; View.area = { t: Math.max(0, top.getBoundingClientRect().bottom || 0), b: 20, r: panel.offsetWidth }; return; } const h = panel.offsetHeight; tools.style.bottom = h + 12 + 'px'; View.area = { t: Math.max(0, top.getBoundingClientRect().bottom || 0), b: h + 66 }; }
  const say = (h, w, x = '') => `<h2>${h}</h2>${w ? `<div class="why">${w}</div>` : ''}${x}`, small = t => ` <span style="font:700 17px Golos;color:var(--soft)">${t}</span>`;
  const specialOf = t => { const z = TILES[t][0].find(z => SPECIAL[z.p]); return z ? z.p : null; };
  function render() {
    if (!S) return; plates(); toolbar(); const m = ui.m; if (m !== lastMode || m === 'show') { lastMode = m; fresh = performance.now(); } const p = m === 'show' ? ui.who : S.phase === 'over' || S.phase === 'end' ? -1 : S.cur; panel.className = p >= 0 ? 'p' + p : ''; let h = '';
    if (own) h = own.at >= 0 ? areaCard(own.list[own.at]) : own.free ? areaCard(own.free) : say(L('Who owns what'), L(own.list.length ? 'Red and blue show whose land it is. The number is what it is worth so far. Tap a place to see why.' : 'Nobody owns any land yet.'), `<div class="row">${btn('own', L('Close'), 'main')}</div>`);
    else if (m === 'tile') {
      const sp = specialOf(S.tile), g = ui.g, many = g && g.list.length > 1, tip = sp ? L(SPECIAL[sp][0]) + ': ' + L(SPECIAL[sp][1]) : L('Tap a glowing square to put this tile there.');
      h = `<div class="hand ${S.bonus ? 'st' : ''}"><canvas id="hand"></canvas><div>${g ? say(L(many ? 'Turn it or place it' : 'Place it here?'), L(many ? 'Tap the tile to turn it. Tap another square to move it.' : 'It fits only this way round here. Tap another square to move it.')) : say(L(S.bonus ? '{}, bonus tile!' : '{}, your turn').replace('{}', nm(S.cur)), tip)}</div></div>`; if (g) h += `<div class="row">${many ? btn('turn', '↻ ' + L('Turn')) : ''}${btn('put', L('Place tile'), 'main')}</div>`;
    } else if (m === 'shaman') h = say(L('Call someone home?'), L('Tap one of your people on the land. They come back to you without points.'), `<div class="row">${btn('stay', L('Leave everyone'), 'main')}</div>`);
    else if (m === 'piece') {
      const q = ui.at >= 0 ? ui.list[ui.at] : null, P = S.players[S.cur], none = !ui.list.length; h = q ? pieceCard(q) : say(L(none ? 'Nobody can go here' : 'Send someone?'), L(!none ? 'Tap a sign on the new tile to see what it does.' : P.m || P.h ? 'Every place on this tile is already taken.' : 'All your people and huts are out.'));
      h += `<div class="row">${undo && !q ? btn('undo', L('Move tile')) : ''}${btn('none', L(none ? 'End turn' : 'Nobody'), none ? 'main' : '')}${q ? btn('go', L(q.k === 'h' ? 'Build hut' : 'Send'), 'main') : ''}</div>`;
    } else if (m === 'away') h = say(L('{} is playing').replace('{}', nm(S.cur)), L(Link.native ? Link.live() ? 'The tile appears here when the turn is over.' : 'Looking for the other device…' : 'When the turn is over, scan the other screen.'), `<div class="row">${Link.native ? Link.live() ? '' : btn('code', 'Bluetooth', 'main') : btn('code', L('Show my code')) + btn('scan', L('Scan'), 'main')}</div>`); else if (m === 'ai') h = say(L('{} is playing').replace('{}', nm(1)), L('Watch where the tile goes.')); else if (m === 'show') h = say(ui.h, ui.w, (ui.x || '') + `<div class="row">${ui.skip ? btn('skip', L('Count everything')) : ''}${btn('next', L(ui.b || 'Next'), 'main')}</div>`); else if (m === 'over') h = say(ui.h, '', `<div class="row">${btn('result', L('See the count'))}${btn('again', L('Play again'), 'main')}</div>`);
    panel.innerHTML = h; const c = $('#hand'); if (c) Help.pic(c, [[S.tile, ui.g ? ui.g.r : 0, 0, 0]]); place(); board();
  }
  function pieceCard(q) {
    const s = E.copy(S); s.occ.push({ c: q.c, k: q.k, p: s.cur }); const a = areaOf(s, q.c, q.k === 'h'), done = !a.open; let t;
    if (q.a === 'F') t = done ? 'This forest is finished. You get the points now.' : 'You get the points when trees close it on all sides.'; else if (q.a === 'R') t = done ? 'This river is finished. You get the points now.' : 'You get the points when both ends of the river stop.'; else if (q.a === 'M') t = 'Stays to the end, then scores all animals in this meadow.'; else t = 'Stays to the end, then scores all fish in these waters.';
    return say(L(ROLE[q.a]), L(t), parts(a.k, E.worth(s, a)));
  }
  function areaCard(q) {
    const a = areaOf(S, q.c, q.k === 'h'), who = E.owners(a), end = a.k === 'M' || a.k === 'W', o = who.length === 2 ? L('Equal: both get the points') : who.length ? `<i class="dot p${who[0]}"></i> ${nm(who[0])}` : L('Nobody'), t = end ? 'Counted at the end of the game.' : !a.open ? 'Finished.' : S.phase === 'over' ? 'Not finished, so it gives nothing.' : 'Not finished yet. If it stays open, it gives nothing.';
    return say(L(KIND[a.k]) + small(o), L(t), parts(a.k, E.worth(S, a)) + `<div class="row">${btn('own', L('Close'), 'main')}</div>`);
  }

  // ---------- what the board shows
  function board() {
    V.board = S.board; V.occ = S.occ; V.covered = new Set(S.covered); V.frame = S.board.length > 1 && !own && S.phase !== 'over' && S.phase !== 'end' ? S.board.length - 1 : -1; V.spots = V.ghost = V.glow = V.tints = V.chips = V.picks = V.call = V.off = null; V.pulse = false; const m = ui.m;
    if (own) { ownership(); V.pulse = own.at >= 0 || !!own.free; }
    else if (m === 'tile') { V.spots = ui.spots; if (ui.g) { V.ghost = { t: S.tile, r: ui.g.r, x: ui.g.x, y: ui.g.y }; V.frame = -1; } V.pulse = true; }
    else if (m === 'piece') { if (ui.list.length) V.picks = { list: ui.list, at: ui.at, p: S.cur }; if (ui.at >= 0) { const q = ui.list[ui.at]; V.glow = areaOf(S, q.c, q.k === 'h').zones; } V.pulse = true; }
    else if (m === 'shaman') { V.call = { p: S.cur }; V.pulse = true; } else if (m === 'ai') { if (ui.g) V.ghost = Object.assign({ t: S.tile }, ui.g); } else if (m === 'show') { V.glow = ui.zones; V.off = ui.off; V.pulse = !!ui.zones; if (ui.occ) V.occ = S.occ.concat(ui.occ); }
    if (S.phase === 'end' || S.phase === 'over') V.occ = V.occ.filter(o => o.k === 'h' || E.zone(S, o.c).k === 'M' || ui.occ && ui.occ.includes(o)); View.touch();
  }
  function ownership() {
    const A = E.areas(S), COL = ['225,60,34', '52,84,214']; V.tints = []; for (const a of A.all) { const who = E.owners(a); who.forEach((p, i) => V.tints.push({ zones: who.length > 1 && a.zones.length > 1 ? a.zones.filter((_, k) => k % 2 === i) : a.zones, col: COL[p], a: .62 })); }
    V.chips = own.list.map((q, i) => ({ c: q.c, k: q.k, s: String(E.worth(S, areaOf(S, q.c, q.k === 'h', A)).pts), on: i === own.at })); const q = own.at >= 0 ? own.list[own.at] : own.free; if (q) V.glow = areaOf(S, q.c, q.k === 'h', A).zones;
  }
  const owned = () => E.areas(S).all.filter(a => a.occ.length && !(S.phase === 'over' && a.k !== 'M' && a.k !== 'W')).map(a => ({ c: a.occ[0].c, k: a.occ[0].k }));
  const fitAll = (lo = 25) => { const Q = S.board.slice(); if (ui.spots && ui.m === 'tile') for (const k of ui.spots.keys()) { const [x, y] = k.split(',').map(Number); Q.push({ x, y }); } View.fit(Q, lo, 118, .15); }, focus = (zones, hi = 150) => View.fit([...new Set(zones.map(c => c / 10 | 0))].map(i => S.board[i]), 40, hi, .5);
  const standAt = (c, hut) => { const t = S.board[c / 10 | 0], p = Art.stand(t.t, t.r, c % 10, hut); return [t.x + p[0], t.y + p[1]]; };

  // ---------- two devices: whoever has the turn holds the game, and hands it over with what was scored
  let news = []; const hand = () => { const { names, duo } = meta; Link.send({ S: { ...S, board: S.board.map(b => [b.t, b.r, b.x, b.y, b.p]).flat() }, meta: { names, duo, ai: false }, ev: news }, other()); news = []; };
  function wait() { // the other player's turn
    ui = { m: 'away' }; render(); fitAll();
  }
  function got(q, seat, joined) {
    clearTimeout(timer); busy = null; const old = joined || !S ? null : S.players.map(p => p.score); S = q.S; const B = S.board; S.board = []; for (let i = 0; i < B.length; i += 5) S.board.push({ t: B[i], r: B[i + 1], x: B[i + 2], y: B[i + 3], p: B[i + 4] }); meta = q.meta; addNames(); undo = null; news = []; own = null; shown = old || S.players.map(p => p.score); delete sheet.dataset.home; sheet.hidden = true; sh = null; top.hidden = tools.hidden = panel.hidden = false; Vista.show(false); save();
    const ev = joined ? [] : q.ev || []; ev.length ? show(ev, begin) : begin(); if (joined) View.jump(); }
  Link.setup({ key: K, code: 3, theme: { bg: '#1e130c', ink: '#fbf0da', card: '#4a3a2a', hot: '#c2541f', font: 'Golos,sans-serif', head: 'Head,serif' }, onstate: got, onstatus() { if (S && !sh && ui.m === 'away') render(); } });

  // ---------- a turn
  function begin() {
    if (S.phase !== 'over') window.PlayLog?.play('g' + (meta.pg = meta.pg || Date.now()), { mode: meta.ai ? 'computer' : 'two', p: meta.ai ? 1 : 2, link: duo() ? 'near' : '', guest: duo() && !!Link.me });
    clearTimeout(timer); own = null; busy = null; save(); if (S.phase === 'end') return finale(); if (S.phase === 'over') return over(true); if (away(S.cur)) return wait(); if (S.phase === 'piece') return pieceStep(); if (S.phase === 'shaman') return shamanStep();
    ui = { m: ai(S.cur) ? 'ai' : 'tile', spots: E.spots(S, S.tile), g: null }; render(); fitAll(); if (ai(S.cur)) think();
  }
  function shamanStep() { ui = { m: 'shaman' }; render(); fitAll(); }
  function ghost(x, y) { const l = ui.spots.get(x + ',' + y); if (!l) return; ui.g = { x, y, list: l, r: l[0] }; Snd.tap(); render(); View.look(x + .5, y + .5, Math.max(View.to.z, 96)); }
  function turn(d = 1) { const g = ui.g; if (!g || g.list.length < 2) return; g.r = g.list[(g.list.indexOf(g.r) + d + g.list.length) % g.list.length]; Snd.turn(); render(); }
  function put() { const g = ui.g; if (!g) return; undo = E.copy(S); undo.news = news.slice(); const ev = E.put(S, g.x, g.y, g.r); note(ev); Snd.put(); save(); if (S.phase === 'shaman') return shamanStep(); if (ev.length) { undo = null; return show(ev, pieceStep); } pieceStep(); }
  function pieceStep() { const b = S.board[E.last(S)]; ui = { m: 'piece', list: View.spread(E.choices(S), b), at: -1 }; save(); render(); View.look(b.x + .5, b.y + .5, Math.min(300, View.W * .62)); }
  const note = ev => { if (duo()) news.push(...JSON.parse(JSON.stringify(ev))); };
  function choose(c) { undo = null; const ev = E.piece(S, c); note(ev); if (c) Snd.piece(); else Snd.next(); save(); const go = duo() && (away(S.cur) || S.phase === 'end') ? () => { begin(); hand(); } : begin; ev.length ? show(ev, go) : go(); }
  function recall(c) { undo = null; E.shaman(S, c); Snd.piece(); pieceStep(); }
  function takeBack() { if (!undo) return; const g = S.board[E.last(S)]; S = undo; news = S.news; delete S.news; undo = null; begin(); ghost(g.x, g.y); if (ui.g.list.includes(g.r)) { ui.g.r = g.r; render(); } }

  // ---------- telling what was scored
  const gets = (who, n) => who.length > 1 ? L(`Equal: both players get ${n} points`) : nm(who[0]) + ': ' + L(n + ' points');
  function count(p, to) { const from = shown[p], t0 = performance.now(), f = () => { const k = Math.min(1, (performance.now() - t0) / 600); shown[p] = from + (to - from) * k; const b = top.querySelectorAll('.pl b')[p]; if (b) b.textContent = Math.round(shown[p]); if (k < 1) requestAnimationFrame(f); else shown[p] = to; }; f(); }
  function show(ev, then) { ev = ev.filter(e => e);
    let i = 0; const step = () => {
      const e = ev[i++]; if (!e || e.e === 'end') return then(); const base = { m: 'show', zones: e.zones, next: step };
      if (e.e === 'stone') { Snd.stone(); ui = Object.assign(base, { who: e.who[0], h: L('Standing stones!'), w: L('{} finished a forest with standing stones and gets a bonus tile.').replace('{}', nm(e.who[0])) }); render(); return focus(e.zones); }
      e.who.forEach(p => count(p, shown[p] + e.pts)); Snd.score(e.pts); const occ = (e.back || []).map(o => ({ c: o.c, k: 'm', p: o.p })); ui = Object.assign(base, { who: e.who.length > 1 ? -1 : e.who[0], h: L({ F: 'Forest finished', R: 'River finished', boat: 'Canoe', trap: 'Hunting trap' }[e.e]), w: gets(e.who, e.pts), x: parts(e.e, e), occ, fly: [0, 1].map(p => occ.filter(o => o.p === p).length) }); render(); focus(e.zones);
    }; step();
  }
  function finale() {
    const F = E.finalSteps(S), base = S.players.map(p => p.score); let i = -1; own = null; const end = () => { E.finish(S); store('save', null); shown = S.players.map(p => p.score); const k = meta.ai ? 'solo' : 'two', [a, b] = shown; stats[k][a === b ? 2 : a > b ? 0 : 1]++; stats.best = Math.max(stats.best, a, meta.ai ? 0 : b); store('stats', stats); over(); };
    const step = () => { if (++i >= F.length) return end(); const e = F[i]; e.who.forEach(p => { base[p] += e.pts; count(p, base[p]); }); Snd.score(e.pts); ui = { m: 'show', who: e.who.length > 1 ? -1 : e.who[0], h: L(KIND[e.e]) + small(`${i + 1} / ${F.length}`), w: gets(e.who, e.pts), x: parts(e.e, e), zones: e.zones, off: new Set(e.lostIds || []), next: step, skip: true, end }; render(); focus(e.zones, 130); };
    shown = base.slice(); ui = { m: 'show', who: -1, h: L('The last tile is placed'), w: L('Now huts and hunters are counted, one by one. Unfinished forests and rivers give nothing.'), next: step, skip: true, end, b: 'Count' }; render(); fitAll(20);
  }
  function over(quiet) { const [a, b] = S.players.map(p => p.score); window.PlayLog?.done(a === b ? {} : meta.ai ? { win: a > b } : { who: meta.names[a > b ? 0 : 1] }); shown = [a, b]; ui = { m: 'over', h: a === b ? L('Equal! You share the win') : L('{} wins!').replace('{}', nm(a > b ? 0 : 1)) }; own = null; render(); fitAll(20); if (!quiet) { Snd.win(); result(); } }
  function result() {
    const R = [['Forests', 'F'], ['Rivers', 'R'], ['Hunters', 'M'], ['Huts', 'W'], ['Special tiles', 'x']], v = (p, k) => { const b = S.players[p].by; return k === 'x' ? b.trap + b.boat : b[k]; }, w = stats[meta.ai ? 'solo' : 'two'];
    open('result', ui.h, `<table><tr><th></th>${[0, 1].map(p => `<th><i class="dot p${p}"></i> ${nm(p)}</th>`).join('')}</tr>${R.map(([t, k]) => `<tr><td>${L(t)}</td><td>${v(0, k)}</td><td>${v(1, k)}</td></tr>`).join('')}<tr class="t"><td>${L('Points')}</td><td>${S.players[0].score}</td><td>${S.players[1].score}</td></tr><tr><td>${L('Wins so far')}</td><td>${w[0]}</td><td>${w[1]}</td></tr></table>`, [btn('close', L('Look at the land')), btn('again', L('Play again'), 'main')]);
  }

  // ---------- the computer
  function think() {
    const me = S.cur, tok = busy = {}, t0 = performance.now(), it = Brain.options(E.copy(S), me, set.level), later = (f, ms) => { timer = setTimeout(() => { if (busy === tok) f(); }, window.__quick ? 1 : ms); }; // __quick: for tests
    const run = () => { if (busy !== tok) return; const t = performance.now(); let r; do r = it.next(); while (!r.done && performance.now() - t < 12); r.done ? later(() => lay(r.value), Math.max(0, 500 - (performance.now() - t0))) : requestAnimationFrame(run); };
    const lay = o => { ui.g = { x: o.x, y: o.y, r: o.r }; render(); View.look(o.x + .5, o.y + .5, 96); later(() => { const ev = E.put(S, o.x, o.y, o.r); Snd.put(); if (S.phase === 'shaman') E.shaman(S, Brain.recall(S, me)); ev.length ? show(ev, () => finish(o)) : finish(o); }, 950); };
    const finish = o => { const c = E.choices(S).find(c => o.ch && c.c === o.ch.c && c.k === o.ch.k) || null, ev = E.piece(S, c); if (c) Snd.piece(); save(); ui = { m: 'ai', g: null }; board(); View.touch(); later(() => ev.length ? show(ev, begin) : begin(), 1000); }; run();
  }

  // ---------- full pages
  function open(id, title, body, foot = [], home) { sh = id; sheet.hidden = false; sheet.className = home ? 'home' : ''; sheet.innerHTML = home ? body : `<div class="bar"><h2>${title}</h2>${btn('close', L('Close'))}</div><div class="body">${body}</div>${foot.length ? `<div class="foot">${foot.join('')}</div>` : ''}`; }
  function close() { if (sh === 'home') return; if (sheet.dataset.home) return home(); sheet.hidden = true; sh = null; render(); }
  function home() {
    clearTimeout(timer); busy = null; sheet.dataset.home = '1'; top.hidden = tools.hidden = panel.hidden = true; own = null; const sv = load('save', null); demo();
    Vista.show(true); const three = (...b) => `<div class="three">${b.filter(Boolean).join('')}</div>`;
    open('home', '', `<div class="corner">${btn('games', '‹ ' + L('All games'))}${btn('lang', Lang.ru ? 'EN / <u>РУ</u>' : '<u>EN</u> / РУ')}</div><h1>${L('Mammoth Valley').replace(' ', '<br>')}</h1><div class="grow"></div><p class="tag">${sv ? '' : L('Lay tiles, grow the land, and send your tribe to gather, fish and hunt.')}</p><div class="stack">${sv ? btn('resume', L('Continue game'), 'main') : btn('new2', L('Two players, one phone'), 'main')}${three(sv && btn('new2', L('Two players')), btn('new1', L('Against the computer')), Link.can && btn('new3', L('Two devices')))}${three(Link.can && btn('join', L('Join a game')), btn('help', L('How to play')), btn('settings', L('Settings')))}</div>`, [], true);
  }
  let land = null; function demo() { // the same grown valley behind the first page every time
    if (!land) { let r = 12345; const s = land = E.create({ rnd: () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; } }); for (let i = 0; i < 34; i++) { let b = null, m = 1e9; for (const [k, l] of E.spots(s, s.tile)) { const [x, y] = k.split(',').map(Number), d = Math.abs(x) * 1.5 + Math.abs(y); if (d < m) { m = d; b = [x, y, l[0]]; } } E.put(s, ...b); if (s.phase === 'shaman') E.shaman(s, null); const c = E.choices(s); E.piece(s, i % 3 ? null : c[i % c.length] || null); } }
    V.board = land.board; V.occ = land.occ; V.covered = new Set(land.covered); V.spots = V.ghost = V.glow = V.tints = V.chips = V.picks = V.call = V.off = null; V.pulse = false; V.frame = -1; View.area = { t: 0, b: 0 }; View.fit(land.board, 60, 200, -.4); View.jump();
  }
  function newPage() {
    const solo = set.solo, two = set.duo && !solo, note = t => `<p class="credit" style="font-size:16px">${L(t)}</p>`, field = (i, t) => `<label class="f">${L(t)}</label><input id="n${i}" maxlength="10" autocomplete="off" value="${esc(L(set.names[i]))}">`, seg = (t, k, l) => `<label class="f">${L(t)}</label><div class="seg">${l.map((s, i) => btn(k + i, L(s), set[k] === i ? 'on' : '')).join('')}</div>`;
    open('new', L(solo ? 'Against the computer' : two ? 'Two devices' : 'Two players'), (two ? note(Link.native ? 'Each of you holds your own device. They link by Bluetooth. You are Red.' : 'Each of you holds your own device. After a turn, the other camera scans your screen. You are Red.') : '') + field(0, solo ? 'Your name' : 'Red player') + (solo ? '' : field(1, 'Blue player')) + seg('Who starts?', 'first', [solo ? 'You' : 'Red', solo ? 'Computer' : 'Blue', 'By chance']) + (solo ? seg('How strong is the computer?', 'level', ['Easy', 'Strong']) : two ? '' : note('Nothing is secret, so keep the phone between you. The colour of the panel shows whose turn it is.')) + (load('save', null) ? note('This replaces the game you have not finished.') : ''), [btn('start', L('Start'), 'main')]);
  }
  const readNames = () => { for (const i of [0, 1]) { const e = $('#n' + i), d = ['Red', 'Blue'][i]; if (e) { const v = e.value.trim(); set.names[i] = !v || v === L(d) ? d : v; } } store('set', set); };
  const addNames = () => { const o = {}; for (const n of meta.names) if (!['Red', 'Blue', 'Computer'].includes(n)) o[n] = n; Lang.add(o); };
  function start() { readNames(); meta = { names: [set.names[0], set.solo ? 'Computer' : set.names[1]], ai: !!set.solo, duo: !set.solo && !!set.duo }; addNames(); if (meta.duo) Link.create(); news = []; S = E.create({ first: set.first === 2 ? Math.random() * 2 | 0 : set.first }); shown = [0, 0]; undo = null; enter(); if (duo()) hand(); else if (!load('seen', 0)) { store('seen', 1); help(0); } }
  function enter() { delete sheet.dataset.home; sheet.hidden = true; sh = null; top.hidden = tools.hidden = panel.hidden = false; Vista.show(false); begin(); View.jump(); }
  function resume() { const q = load('save', null); if (!q) return home(); S = q.S; meta = q.meta; addNames(); shown = S.players.map(p => p.score); undo = null; news = []; if (duo()) Link.resume(); if (ai(S.cur)) { if (S.phase === 'shaman') E.shaman(S, null); if (S.phase === 'piece') E.piece(S, null); } enter(); }
  function help(i) { page = i; open('help', L('How to play') + small(`${i + 1} / ${Help.n}`), Help.html(i), [btn('hprev', '‹ ' + L('Back'), '', i ? '' : 'disabled'), i < Help.n - 1 ? btn('hnext', L('Next') + ' ›', 'main') : btn('close', L('Got it'), 'main')]); Help.paint(sheet, i); }
  function menu() { open('menu', L('Pause'), `<div class="stack">${btn('close', L('Back to the game'), 'main')}${btn('help', L('How to play'))}${btn('pad', L('Controller buttons'))}${btn('settings', L('Settings'))}${btn('home', L('Leave the game'))}</div><p class="credit" style="font-size:16px">${L('Your game is saved after every step. You can close the app and go on later.')}</p>`); }
  function settings() { const r = (t, a) => `<tr><td>${L(t)}</td><td>${a}</td></tr>`; open('settings', L('Settings'), `<div class="stack">${btn('sound', L(set.sound ? 'Sound: on' : 'Sound: off'))}${btn('lang', Lang.ru ? 'English / <u>Русский</u>' : '<u>English</u> / Русский')}${btn('pad', L('Controller buttons'))}${btn('reset', L('Reset progress'), 'danger')}</div><table><tr><th>${L('Wins so far')}</th><th></th></tr>${r('Two players', stats.two[0] + ' : ' + stats.two[1])}${r('Against the computer', stats.solo[0] + ' : ' + stats.solo[1])}${r('Best score', stats.best)}</table>`); }
  function toggleOwn() { own = own ? null : { list: owned(), at: -1, free: null }; Snd.tap(); render(); if (own) View.fit(S.board, 30, 118); }
  function pickOwn(i) { own.at = i; own.free = null; Snd.tap(); render(); focus(areaOf(S, own.list[i].c, own.list[i].k === 'h').zones, 120); }

  const ACT = {
    menu, own: toggleOwn, fit: () => { fitAll(24); View.touch(); }, turn: () => turn(1), put, undo: takeBack, none: () => choose(null), go: () => { const q = ui.list[ui.at]; if (q) choose({ c: q.c, k: q.k }); }, stay: () => recall(null), next: () => ui.next(), skip: () => ui.end(), result, again: () => { sheet.dataset.home = '1'; set.solo = meta.ai ? 1 : 0; set.duo = duo() ? 1 : 0; newPage(); }, close,
    games: () => { save(); location.href = '../../index.html'; }, lang: () => { save(); Lang.toggle(); }, resume, code: () => Link.show(other()), scan: () => Link.scan(other()), join: () => Link.join(), new3: () => { set.solo = 0; set.duo = 1; newPage(); }, new2: () => { set.solo = set.duo = 0; newPage(); }, new1: () => { set.solo = 1; newPage(); }, help: () => help(0), hprev: () => help(page - 1), hnext: () => help(page + 1), settings, start, home: () => { save(); home(); }, sound: () => { set.sound = Snd.on = !set.sound; store('set', set); settings(); }, pad: () => PadGuide.open(),
    reset: () => PadGuide.ask({ title: L('Reset progress?'), text: L('This removes the saved game, the names and all wins of Mammoth Valley.'), yes: L('Reset'), no: L('Keep everything'), onYes: () => { S = null; Lang.wipe(K); } })
  };
  for (const i of [0, 1, 2]) for (const k of ['first', 'level']) ACT[k + i] = () => { readNames(); set[k] = i; store('set', set); newPage(); };
  // a quick second tap must not press the button that has just appeared under the finger
  const press = e => { const b = e.target.closest('button[data-a]'); if (!b || b.disabled || panel.contains(b) && performance.now() - fresh < 200) return; const f = ACT[b.dataset.a]; if (!f) return; if (!['next', 'put', 'turn', 'none', 'go', 'own', 'skip'].includes(b.dataset.a)) Snd.tap(); f(); }; for (const e of [top, tools, panel, sheet]) e.addEventListener('click', press);

  View.tap = window.__tap = (x, y, px, py) => {
    if (sh || !S) return; const cx = Math.floor(x), cy = Math.floor(y), i = S.board.findIndex(b => b.x === cx && b.y === cy), far = (c, hut) => { const p = standAt(c, hut); return Math.hypot(View.X(p[0]) - px, View.Y(p[1]) - py); }, best = (l, f, d) => { let b = -1; l.forEach((q, n) => { const e = f(q); if (e < d) { d = e; b = n; } }); return b; };
    const info = () => { if (i < 0) return false; const b = S.board[i], z = Art.zones(b.t, b.r)[((y - cy) * 64 | 0) * 64 + ((x - cx) * 64 | 0)]; if (z < 0) return false; const c = i * 10 + z, A = E.areas(S), k = E.zone(S, c).k, hut = k === 'L' || k === 'R' && !A.of[c].occ.length && A.water[c].occ.length > 0, a = areaOf(S, c, hut, A); if (!own) own = { list: owned(), at: -1, free: null }; own.at = own.list.findIndex(q => a.occ.some(o => o.c === q.c && o.k === q.k)); own.free = own.at < 0 ? { c, k: hut ? 'h' : 'm' } : null; Snd.tap(); render(); return true; };
    if (own) { const b = best(own.list, q => far(q.c, q.k === 'h'), 24); if (b >= 0) return pickOwn(b); if (!info()) { own = null; render(); } return; }
    if (ui.m === 'tile') { if (ui.g && cx === ui.g.x && cy === ui.g.y) return turn(1); if (ui.spots.has(cx + ',' + cy)) return ghost(cx, cy); if (i >= 0) return void info(); const l = [...ui.spots.keys()].map(k => k.split(',').map(Number)), b = best(l, q => Math.hypot(q[0] + .5 - x, q[1] + .5 - y), .85); if (b >= 0) ghost(...l[b]); }
    else if (ui.m === 'piece') { const b = best(ui.list, q => { const [u, v] = View.pickAt(q); return Math.hypot(u - px, v - py); }, 44); if (b >= 0) { ui.at = b; Snd.tap(); render(); } }
    else if (ui.m === 'shaman') { const l = S.occ.filter(o => o.p === S.cur && o.k === 'm'), b = best(l, o => far(o.c), 40); if (b >= 0) recall(l[b].c); } else if (ui.m === 'over') info();
  };

  // ---------- controller
  PadGuide.setup({ game: 'stone-age-tiles', theme: { bg: '#1e130c', ink: '#fbf0da', card: '#46301f', line: '#4a3a2a', hot: '#c2541f', font: 'Golos,sans-serif', head: 'Head,serif' }, pages: () => [['Game', [{ h: 'Your turn', w: 96, rows: [['LS DP', 'Choose a place', 'Square, sign or area'], ['X', 'Yes', 'Place the tile, send, next'], ['L1 R1', 'Turn the tile'], ['O', 'Go back a step'], ['T', 'Nobody', 'End the turn without sending anyone']] }, { h: 'Look around', w: 96, rows: [['RS', 'Move over the land'], ['L2 R2', 'Zoom out and in'], ['S', 'Who owns what'], ['R3', 'Show all the land'], ['OP', 'Pause menu'], ['CR', 'This page']] }, { p: ['One controller is enough: pass it like the phone. If you have two, each of you can use your own.'] }]]] });
  const was = {}, rep = {}; let pcur = null; const near = (list, from, d) => { let b = -1, s = 1e9; list.forEach((q, i) => { const dx = q[0] - from[0], dy = q[1] - from[1], a = dx * d[0] + dy * d[1], c = Math.abs(dx * d[1]) + Math.abs(dy * d[0]); if (a < .05 || c > a * 2.5) return; const v = a + c * 1.6; if (v < s) { s = v; b = i; } }); return b; };
  function move(d) { // d: a direction, or 0,0 for "the first one"
    const zero = !d[0] && !d[1]; if (own) { const l = own.list.map(q => standAt(q.c, q.k === 'h')), i = !l.length ? -1 : own.at < 0 ? 0 : near(l, l[own.at], d); if (i >= 0) pickOwn(i); return; }
    if (ui.m === 'tile') { const l = [...ui.spots.keys()].map(k => k.split(',').map(Number)); let i = 0; if (ui.g && !zero) i = near(l, [ui.g.x, ui.g.y], d); else { let m = 1e9; l.forEach((q, n) => { const e = Math.hypot(q[0] + .5 - View.cam.x, q[1] + .5 - View.cam.y); if (e < m) { m = e; i = n; } }); } if (i >= 0) ghost(...l[i]); }
    else if (ui.m === 'piece' && ui.list.length) { const i = ui.at < 0 || zero ? 0 : near(ui.list.map(q => q.at), ui.list[ui.at].at, d); if (i >= 0) { ui.at = i; Snd.tap(); render(); } }
    else if (ui.m === 'shaman') { const O = S.occ.filter(o => o.p === S.cur && o.k === 'm'), l = O.map(o => standAt(o.c)), j = O.findIndex(o => o.c === pcur), i = j < 0 || zero ? 0 : near(l, l[j], d); if (i >= 0) { pcur = O[i].c; Snd.tap(); V.glow = areaOf(S, pcur).zones; View.look(...l[i]); View.touch(); } }
  }
  View.tick = now => {
    let P; try { P = [...navigator.getGamepads()].filter(q => q && q.connected !== false); } catch (e) { return; } if (!P.length) return; const keep = () => { for (const g of P) was[g.index] = g.buttons.map(b => b.pressed || b.value > .4); };
    if (PadGuide.busy() || Link.on) return keep(); if (sh) { keep(); return PadGuide.menu(sheet, { id: sh + page, scroll: sheet.querySelector('.body') || sheet, back: () => sh === 'home' ? ACT.games() : close(), first: '.main' }); } PadGuide.menu(null); if (!S) return; PadGuide.hint();
    for (const g of P) {
      const b = g.buttons.map(q => q.pressed || q.value > .4), w = was[g.index], ax = g.axes, hit = i => w && b[i] && !w[i]; was[g.index] = b; const lx = ax[0] || 0, ly = ax[1] || 0, rx = ax[2] || 0, ry = ax[3] || 0; if (Math.hypot(rx, ry) > .2) View.pan(rx * 9 / View.cam.z, ry * 9 / View.cam.z); if (b[6]) View.zoom(.975); if (b[7]) View.zoom(1.026);
      const d = Math.hypot(lx, ly) > .55 ? Math.abs(lx) > Math.abs(ly) ? [Math.sign(lx), 0] : [0, Math.sign(ly)] : b[12] ? [0, -1] : b[13] ? [0, 1] : b[14] ? [-1, 0] : b[15] ? [1, 0] : null, r = rep[g.index] || (rep[g.index] = { t: 0 }); if (d) { if (!r.on) { r.t = now + 380; move(d); } else if (now > r.t) { r.t = now + 170; move(d); } } r.on = !!d;
      if (hit(9)) return menu(); if (hit(8)) return PadGuide.open(); if (hit(11)) ACT.fit(); if (hit(2)) return toggleOwn(); const m = ui.m, X = hit(0), O = hit(1), T = hit(3); if (!X && !O && !T && !hit(4) && !hit(5)) continue; if (own) { if (X || O) toggleOwn(); return; }
      if (m === 'tile') { if (hit(4)) turn(-1); if (hit(5)) turn(1); if (X) return ui.g ? put() : move([0, 0]); if (O && ui.g) { ui.g = null; render(); fitAll(); } } else if (m === 'piece') { if (X) return ui.at >= 0 ? ACT.go() : ui.list.length ? move([0, 0]) : choose(null); if (T) return choose(null); if (O) { if (ui.at >= 0) { ui.at = -1; render(); } else takeBack(); return; } }
      else if (m === 'shaman') { if (X) return S.occ.some(o => o.c === pcur && o.p === S.cur && o.k === 'm') ? recall(pcur) : move([0, 0]); if (T || O) return recall(null); } else if (m === 'show') { if (X) return ui.next(); if (T && ui.skip) return ui.end(); } else if (m === 'away') { if (X) return Link.native ? ACT.code() : ACT.scan(); if (T) return ACT.code(); } else if (m === 'over') { if (X) return ACT.again(); if (T) return result(); }
    }
  };
  addEventListener('gamepaddisconnected', () => { if (S && !sh && !top.hidden) menu(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); }); View.onsize = () => { if (S && !top.hidden) render(); };
  window.__G = { get S() { return S; }, set S(v) { S = v; }, get ui() { return ui; }, get sh() { return sh; }, get own() { return own; }, begin, get shown() { return shown; }, get stats() { return stats; }, get meta() { return meta; } }; // for tests
  Art.init(); View.start(); home(); document.fonts.ready.then(() => View.touch());
})();
