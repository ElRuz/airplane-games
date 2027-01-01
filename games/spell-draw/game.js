(function () {
  'use strict';
  const { COMBOS, CHAIN, CHARGE, combo, SPELLS, ORDER, BEATS, CHARMS, RIVALS, MAXMANA, Duel, Bot, Boss, BOSSES, SKY, foe, tune, TRICKS, tricksOf, Coop } = Engine;
  const { ITEMS, SETS, TIER, TIERCOL, TITLES, INKS, GOALS, TWISTS, CASTS, twistsFor, upCost, lvl, need } = Progress;
  const { boss, item, chest, cat, vines, INK, glyph, wizard, shot, backdrop, starPath, HOMES } = Art;
  const $ = id => document.getElementById(id), cv = $('c'), c = cv.getContext('2d'), TAU = Math.PI * 2;
  const FONT = 'NunitoG,ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",Nunito,system-ui,sans-serif';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  // the neatest quarter of real test drawings scored above these marks
  const NEAT = { ember: 0.995, ward: 0.995, frost: 0.992, boulder: 0.992, thunder: 0.985, mirror: 0.984, pilfer: 0.988, mend: 0.975, star: 0.973, spark: 2, gale: 0.985, serpent: 0.985, tide: 0.985, familiar: 0.985, tangle: 2 };
  const START = ['spark', 'ember', 'ward'], EASY = ['spark', 'ember', 'ward', 'frost', 'boulder'];

  /* ---------- language: one key shared by all the games ---------- */
  const LKEY = 'plane-games-lang'; let lang = 'en'; try { lang = localStorage.getItem(LKEY) === 'ru' ? 'ru' : 'en'; } catch (e) {}
  const tr = q => lang === 'ru' ? Ru.say(q) : q;
  const put = (el, html) => { el.innerHTML = html; if (lang === 'ru') Ru.walk(el); }; // every menu goes through here
  const setLang = v => { lang = v; try { localStorage.setItem(LKEY, v); } catch (e) {} document.documentElement.lang = v; };
  document.documentElement.lang = lang;

  /* ---------- save ---------- */
  const KEY = 'spell-draw.save', blank = { v: 1, taught: [], beat: 0, gold: [], charms: [], brutal: false, sound: true, best: 0, tower: null, match: null, two: { all: false, wins: [0, 0] }, combos: [], circle: 0, run: 0, prog: null, story: 0, doors: [], rush: 0, team: {} };
  let S = JSON.parse(JSON.stringify(blank));
  try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.v === 1) S = Object.assign(S, j); } catch (e) {}
  let wiped = false; const save = () => { if (wiped) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  if (!S.prog) { S.prog = Progress.BLANK(); S.gift = Math.min(4, Math.ceil(S.beat / 2)); } // chests for people who played before gear existed
  const G = S.prog = Object.assign(Progress.BLANK(), S.prog);
  const pos = () => S.circle ? S.run : S.beat, ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'], circleName = () => 'Circle ' + (ROMAN[S.circle + 1] || S.circle + 1);
  const bossDone = b => (G.boss[b.id] || 0) > S.circle, gate = () => BOSSES.find(b => b.at === pos() && !bossDone(b));
  const known = () => ORDER.filter(id => START.includes(id) || RIVALS.slice(0, S.beat).some(r => r.learn.includes(id)));

  while (G.goals.length < 3) G.goals.push(Progress.newGoal(G, known(), S.taught));

  /* ---------- screen size ---------- */
  let W = 440, H = 956, u = 1, side = false, dpr = 2, st = 0, sb = 0, sky = null, skyKey = '';
  function size() {
    W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); side = W > H && H <= 520; u = side ? Math.min(W / 760, H / 580) : Math.min(W / 440, H / 900);
    const q = getComputedStyle($('probe')); st = parseFloat(q.paddingTop) || 0; sb = parseFloat(q.paddingBottom) || 0;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); skyKey = '';
  }
  addEventListener('resize', size); size(); setTimeout(size, 400);

  /* ---------- match state ---------- */
  let M = null, paused = false, T = 0; // M = current match or lesson
  const twoP = () => M && M.mode === 'two', flat = () => M && (M.mode === 'two' || M.mode === 'coop' || M.mode === 'race'); // flat = the phone lies between two people
  /* co-op: each end of the phone looks at the boss in the middle through its own small duel */
  function view(h, f) { const a = M.side, b = M.duel, z = M.flip; M.side = [M.players[h], M.bside[h]]; M.duel = M.co.d[h]; M.flip = h; f(); M.side = a; M.duel = b; M.flip = z; }
  const newSide = () => ({ cast: 0, hit: 0, ko: 0, hpShown: 1, stroke: null, pid: null, last: 0, glyph: null, note: null, ghost: null, glow: null, hold: null, charged: false });
  function begin(o) {
    M = Object.assign({ mode: 'duel', rounds: [0, 0], need: 2, sky: 0, parts: [], pops: [], shake: 0 }, o); if (M.mode !== 'free') window.PlayLog?.play(null, { mode: M.mode, p: /two|race|coop/.test(M.mode) ? 2 : 1 }); M.side = [newSide(), newSide()]; M.tally = Progress.tally(); dress(flat());
    paused = false; show(null); newRound();
  }
  function newRound() {
    if (M.mode === 'coop') { M.co = new Coop(M.boss, M.spells, M.hard); M.duel = M.co.d[0]; M.players = [newSide(), newSide()]; M.bside = [newSide(), newSide()]; M.side = M.players; M.bot = null; M.flip = 0; M.turn = 0; M.phase = 'intro'; M.t = 0; M.count = 4; M.parts = []; M.pops = []; Sound.music = true; return; }
    const o = M.opts(); M.duel = new Duel(o[0], o[1]); M.bot = M.boss ? new Boss(M.duel, 1, M.brain, M.boss, M.duel.p[0].spells) : M.rival && M.mode !== 'lesson' ? new Bot(M.duel, 1, Object.assign({ trick: M.tricks }, M.brain)) : null; if (M.weather) { M.duel.sky = M.weather; if (M.weather === 'flood') M.duel.stormAt = 0; }
    M.phase = M.mode === 'lesson' ? 'play' : 'intro'; M.t = 0; M.count = 4; M.parts = []; M.pops = [];
    M.side.forEach((s, i) => { Object.assign(s, { cast: 0, hit: 0, ko: 0, hpShown: M.duel.p[i].hp / M.duel.p[i].max, glyph: null, stroke: null, pid: null, note: null }); });
    if (M.mode === 'lesson') { M.duel.p[0].mana = 10; }
    Sound.music = true;
  }
  // your wizard wears what you wear. Two-player duels use the plain team colours
  const RED = Object.assign({}, Art.LOOKS.p1);
  function dress(plain) { const L = Art.LOOKS.p1, w = G.wear, o = ITEMS[w.robe]; Object.assign(L, RED, { gem: null }); if (plain) return; if (w.robe !== 'plain') { L.robe = o.col; L.hat = o.hat; if (w.robe === 'weave') L.trim = '#ffffff'; } if (w.wand !== 'oak') L.gem = ITEMS[w.wand].col; }
  const rivalLook = () => flat() ? 'p2' : M.rival ? M.rival.id : 'dummy';

  /* ---------- places ---------- */
  const homes = () => M && M.mode === 'coop' ? [[W * 0.15, H * 0.64], [W / 2, H / 2 + 34 * u]] : HOMES[flat() ? 'two' : 'solo'](H).map((p, i) => [p[0] * W, p[1] * H - (i && M.lift ? M.lift * 30 * u : 0)]);
  const padTop = () => H * (flat() ? 0.665 : 0.655), rows = () => M && M.duel && M.duel.p[0].spells.length > 8 ? 2 : 1, stripH = () => (rows() > 1 ? 90 : 58) * u, stripTop = () => H - Math.max(sb, 14) - stripH();
  const wizScale = i => (M && M.mode === 'coop' && i ? 0.72 : M && M.mode === 'coop' ? 0.72 : flat() ? 0.8 : i ? 0.95 : 1.05) * u;
  function bodyAt(i) { const h = homes()[i]; const up = twoP() && i ? 1 : -1; return [h[0], h[1] + up * 50 * wizScale(i)]; }
  function wandAt(i) { const h = homes()[i], s = wizScale(i), f = i ? -1 : 1; return [h[0] + f * 52 * s, h[1] + (twoP() && i ? 1 : -1) * 66 * s]; }
  const petAt = i => { const h = homes()[i], f = i ? 1 : -1, z = wizScale(i); return [h[0] + f * 52 * z, h[1] + (twoP() && i ? 1 : -1) * 4 * z]; };
  function pathAt(from, k) { k = clamp(k, 0, 1); const x = from ? 1 - k : k, a = wandAt(0), b = wandAt(1), dx = b[0] - a[0], dy = b[1] - a[1], bow = Math.sin(Math.PI * x) * 26 * u; const l = Math.hypot(dx, dy) || 1;
    const e = bodyAt(1 - from), edge = clamp((k - 0.8) / 0.2, 0, 1); let X = a[0] + dx * x - dy / l * -bow, Y = a[1] + dy * x + dx / l * -bow; return [lerp(X, e[0], edge), lerp(Y, e[1], edge)]; }

  /* ---------- effects ---------- */
  const part = q => { if (M.flip) { q.x = W - q.x; q.y = H - q.y; q.vx = -q.vx; q.vy = -q.vy; } M.parts.push(q); };
  function burst(x, y, col, n, sp = 160, size = 6, kind = 0) { for (let i = 0; i < n && M.parts.length < 260; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random() * 0.9) * u; part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: 0.35 + Math.random() * 0.45, c: Array.isArray(col) ? col[i % col.length] : col, s: size * (0.5 + Math.random()) * u, kind }); } }
  function pop(text, x, y, who = 0, big = 0, col = '#fff') { if (M.co) { who = M.flip; if (who) { x = W - x; y = H - y; } } M.pops = M.pops.filter(p => p.who !== who || Math.abs(p.y - y) > 26 * u || p.t > 0.5); M.pops.push({ text, x: clamp(x, 80 * u, W - 80 * u), y, who, big, col, t: 0 }); }
  function popBoth(text, x, y, col) { if (twoP()) { pop(text, x, y + 16 * u, 0, 0, col); pop(text, x, y - 16 * u, 1, 0, col); } else pop(text, x, y, 0, 0, col); }
  const VERB = { ember: 'Ember melts Frost!', frost: 'Frost cracks Boulder!', boulder: 'Boulder grounds Thunder!', thunder: 'Thunder scatters Ember!' };
  function events() {
    const d = M.duel;
    for (const e of d.ev) {
      if (!twoP() && M.mode === 'duel') count(e, d);
      const s = M.side[e.i], at = e.i != null ? bodyAt(e.i) : null;
      if (e.type === 'trick') { Sound.play('trial'); s.cast = 1; s.glow = '#ffd23f'; pop(e.name, at[0], at[1] - 84 * u, 0, 1, '#ffd23f'); if (!S.taught.includes('t-' + e.id)) { M.side[0].note = { text: TRICKS[e.id].tip, t: -2.6, col: '#ffe9a8', small: 1 }; taught('t-' + e.id); } }
      else if (e.type === 'lock') { Sound.play(e.why === 'frozen' ? 'frost' : 'pilfer'); M.side[0].note = { text: SPELLS[e.id].name + (e.why === 'frozen' ? ' is frozen. Ember thaws it' : ' was stolen. Land a solid hit'), t: -1.4, col: e.why === 'frozen' ? '#c9f3ff' : '#dfe5ff' }; }
      else if (e.type === 'thaw' || e.type === 'returned') { Sound.play('block'); pop(SPELLS[e.id].name + ' is back!', at[0], at[1] - 40 * u, 0, 0, '#ffe9a8'); }
      else if (e.type === 'locked') { s.note = { text: SPELLS[e.id].name + (e.why === 'frozen' ? ' is frozen. Cast Ember' : ' is stolen. Hit them hard'), t: 0, col: '#ffb3a8' }; Sound.play('fizzle'); }
      else if (e.type === 'copied') pop('Seen that one!', at[0], at[1] - 84 * u, 0, 0, '#ffd3ec'); else if (e.type === 'shadow') pop('Lost in the dark', at[0], at[1], 0, 0, '#d9d2ff'); else if (e.type === 'planet') { Sound.play('clash'); pop('Planet hit!', at[0], at[1] - 40 * u, 0, 0, '#ffe9a8'); burst(at[0], at[1], ['#ffd23f', '#c98b5a'], 18, 200, 7); }
      else if (e.type === 'woke') pop('Rude awakening!', at[0], at[1] - 84 * u, 0, 1, '#ffd23f'); else if (e.type === 'broken') pop('Overcharge broken!', at[0], at[1] - 84 * u, 0, 1, '#ffd23f');
      else if (e.type === 'down') { s.ko = 0.01; Sound.play('lose'); M.shake = 12; M.saved = Math.max(M.saved || 0, 0); } else if (e.type === 'risen') { Sound.play('win'); s.ko = 0; pop('Back in the fight!', at[0], at[1] - 60 * u, 0, 0, '#ffd23f'); burst(at[0], at[1], ['#ffd23f', '#fff'], 36, 260, 8, 1); }
      else if (e.type === 'together') { Sound.play('star'); M.shake = 14; M.freeze = 0.15; pop('Together!', W / 2, H / 2 + 74 * u, 0, 1, '#ffd23f'); burst(W / 2, H / 2, ['#ffd23f', '#fff', '#5fd8c9', '#ff6b5e'], 40, 340, 9, 1); }
      else if (e.type === 'cast') { s.cast = 1; s.glow = SPELLS[e.id].color; Sound.play(e.id); const w = wandAt(e.i); burst(w[0], w[1], [SPELLS[e.id].color, '#fff'], 9, 120, 5, 1); const who = twoP() ? e.i : 0, high = at[1] - (twoP() && e.i ? -74 : 74) * u;
        if (e.combo) { Sound.play('combo'); pop(e.combo + '!', at[0], high, who, 1, '#ffd23f'); burst(w[0], w[1], ['#ffd23f', '#fff', SPELLS[e.id].color], 26, 240, 8, 1); if (e.i === 0 && !twoP() && !S.combos.includes(e.combo)) { S.combos.push(e.combo); save(); } } else if (e.charged) pop('Charged ' + SPELLS[e.id].name, at[0], high, who, 0, '#ffd23f');
        if (e.id === 'gale') for (let k = 0; k < 26; k++) part({ x: w[0], y: w[1] + (Math.random() - 0.5) * 60 * u, vx: (e.i ? -1 : 1) * (200 + Math.random() * 500) * u, vy: (e.i ? 1 : -1) * (100 + Math.random() * 380) * u, t: 0, l: 0.7, c: k % 2 ? '#e8fff2' : '#a8f0c6', s: 6 * u, kind: 0 });
        if (e.i === 0 && M.onCast) M.onCast(e); }
      else if (e.type === 'tangled') { pop('Wand tied up!', at[0], at[1], twoP() ? e.i : 0, 0, '#e6d3ff'); Sound.play('tangle'); }
      else if (e.type === 'dodge') pop('Missed!', at[0], at[1], 0, 0, '#d9d2ff'); else if (e.type === 'twin') pop('Twice!', at[0], at[1] - 60 * u, 0, 0, '#e6d3ff');
      else if (e.type === 'crack') { pop('Shell cracked!', at[0], at[1] - 70 * u, 0, 1, '#9fe6ff'); Sound.play('clash'); burst(at[0], at[1], ['#a08e7c', '#dff7ff'], 30, 240, 9); }
      else if (e.type === 'toohigh') { pop('Too high!', at[0], at[1], 0, 0, '#fff'); }
      else if (e.type === 'takeoff') { Sound.play('gale'); popBoth(M.rival.name + ' takes off!', W / 2, H * 0.45, '#fff3b0'); } else if (e.type === 'grounded') { pop('Blown to the ground!', at[0], at[1], 0, 1, '#a8f0c6'); M.shake = 9; Sound.play('boulder'); }
      else if (e.type === 'phase') { Sound.play('roar'); M.shake = 14; M.mad = true; pop(e.text, W / 2, H * 0.43, 0, 0, '#ffd9d2'); burst(at[0], at[1], ['#ff6b5e', '#ffd23f'], 50, 320, 9); }
      else if (e.type === 'trial') Sound.play('trial'); else if (e.type === 'trialstep') { Sound.play('block'); }
      else if (e.type === 'trialwin') { Sound.play('reflect'); burst(at[0], at[1], ['#ffd23f', '#fff', '#5fd8c9'], 46, 300, 9, 1); M.shake = 8; pop('Rune broken!', at[0], at[1] - 70 * u, 0, 1, '#ffd23f'); }
      else if (e.type === 'trialfail') { Sound.play('roar'); M.shake = 12; burst(at[0], at[1], [INK, '#8f62c9'], 40, 260, 10); pop('Too slow!', at[0], at[1], 0, 1, '#ffd9d2'); }
      else if (e.type === 'petshot') Sound.play('spark');
      else if (e.type === 'petgone') { const q = petAt(e.i); burst(q[0], q[1], ['#ffb35c', '#fff'], 14, 140, 6); }
      else if (e.type === 'impact') { Sound.play('impact'); burst(at[0], at[1], [SPELLS[e.id].color, '#fff', INK], e.d > 15 ? 34 : 16, e.d > 15 ? 260 : 170, e.d > 15 ? 9 : 6); M.shake = Math.max(M.shake, e.d > 15 ? 9 : e.d > 5 ? 4 : 1.5); if (e.d >= 5) M.freeze = Math.max(M.freeze || 0, Math.min(0.16, 0.04 + e.d * 0.004)); pop(e.armor ? 'Clunk! -' + Math.max(1, Math.round(e.d)) : '-' + Math.max(1, Math.round(e.d)), at[0], at[1] - (twoP() && e.i ? -44 : 44) * u, twoP() ? e.i : 0, e.d > 15 ? 1 : 0, '#ffd9d2'); if (e.id === 'frost') pop('Slowed', at[0], at[1], twoP() ? e.i : 0, 0, '#c9f3ff'); }
      else if (e.type === 'hit') s.hit = 1;
      else if (e.type === 'block') { Sound.play('block'); burst(at[0], at[1], ['#8ff5ea', '#fff'], 18, 190, 6, 1); if (e.perfect) { M.freeze = 0.13; Sound.play('reflect'); burst(at[0], at[1], ['#ffd23f', '#fff'], 24, 260, 7, 1); } pop(e.perfect ? 'Perfect block!' : e.big ? 'Half blocked' : 'Blocked!', at[0], at[1], twoP() ? e.i : 0, 0, '#b8fff6'); }
      else if (e.type === 'reflect') { Sound.play('reflect'); burst(at[0], at[1], ['#ffc2e6', '#fff'], 22, 210, 6, 1); pop('Right back at you!', at[0], at[1], twoP() ? e.i : 0, 0, '#ffd3ec'); }
      else if (e.type === 'clash') { Sound.play('clash'); const p = pathAt(0, e.k); burst(p[0], p[1], [SPELLS[e.a].color, SPELLS[e.b].color, '#fff'], 22, 200, 7); if (e.beat >= 0) popBoth(VERB[e.beat ? e.b : e.a], W / 2, p[1], '#fff3b0'); if (M.onClash) M.onClash(e); }
      else if (e.type === 'steal') { pop(e.g >= 1 ? 'Stole ' + Math.round(e.g) + ' mana' : 'Nothing to steal', at[0], at[1], twoP() ? 1 - e.i : 0, 0, '#dfe5ff'); }
      else if (e.type === 'phoenix') { burst(at[0], at[1], ['#ff6b35', '#ffd23f'], 40, 260, 9); pop('Phoenix Feather!', at[0], at[1], 0, 1, '#ffd23f'); Sound.play('star'); }
      else if (e.type === 'fizzle') { Sound.play('fizzle'); const w = wandAt(e.i); burst(w[0], w[1], '#9aa3bd', 10, 60, 7); }
      else if (e.type === 'nomana') { s.note = { text: 'Need ' + SPELLS[e.id].cost + ' mana', t: 0, col: '#ffb3a8' }; Sound.play('fizzle'); }
      else if (e.type === 'storm') popBoth('Mana storm! Everything speeds up', W / 2, H / 2, '#fff3b0');
      else if (e.type === 'ko' && M.co) s.ko = 0.01; else if (e.type === 'bothdown') s.ko = 1; else if (e.type === 'ko') { M.phase = 'end'; M.t = 0; M.rounds[1 - e.i]++; Sound.play(twoP() || e.i ? 'win' : 'lose'); M.shake = 12; burst(at[0], at[1], ['#ffd23f', '#ff6b5e', '#5fd8c9', '#fff'], 60, 320, 9); if (M.keep) M.keep(); }
    }
    d.ev.length = 0;
  }

  function count(e, d) { const t = M.tally, me = e.i === 0;
    if (e.type === 'cast' && me) { t.casts[e.id] = (t.casts[e.id] || 0) + 1; if (e.combo) t.combos++; if (e.quality) t.neat++; if (e.charged) t.charged++; }
    else if (e.type === 'block' && me && e.perfect) t.perfect++; else if (e.type === 'reflect' && me) t.reflect++; else if (e.type === 'clash' && e.beat === 0) t.beat++; else if (e.type === 'steal' && !me && e.g >= 1) t.steal++;
    else if (e.type === 'ko' && !me) { if (d.p[0].hp > 70) t.healthy++; if (d.t < 30) t.fast++; if (!d.p[0].stats.ward) t.noward++; } }

  /* ---------- drawing with a finger ---------- */
  const local = (i, x, y) => i && flat() ? [W - x, H - y] : [x, y]; // turn player 2 the right way round
  const sideOf = y => flat() ? (y > H / 2 ? 0 : 1) : 0;
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); Sound.wake(); if (!M || paused) return; const i = sideOf(e.clientY), s = M.side[i], now = performance.now();
    // one drawing finger each; a resting palm that has not moved gives way to a new finger
    if (s.pid !== null && now - s.last < (Runes.pathLen(s.stroke || []) > 18 ? 2500 : 60)) return; // 2500: never stay stuck if iOS loses a finger-up
    s.pid = e.pointerId; s.last = now; s.stroke = [local(i, e.clientX, e.clientY)]; s.ghost = null; s.charged = false; s.hold = { p: s.stroke[0], t: 0, n: 1 };
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  });
  cv.addEventListener('pointermove', e => {
    if (!M) return; const i = M.side.findIndex(s => s.pid === e.pointerId); if (i < 0) return; const s = M.side[i];
    const all = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const q of all.length ? all : [e]) { const p = local(i, q.clientX, q.clientY), l = s.stroke[s.stroke.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 1) { s.stroke.push(p); s.last = performance.now(); } }
    if (s.stroke.length > 1500) s.stroke.splice(0, 500);
  });
  const lift = (e, dropped) => { if (!M) return; const i = M.side.findIndex(s => s.pid === e.pointerId); if (i < 0) return; const s = M.side[i], pts = s.hold && s.hold.t > 0.15 && s.hold.n > 5 ? s.stroke.slice(0, s.hold.n) : s.stroke; s.pid = null; // trembling while holding still is not part of the rune
    s.stroke = null; const ch = s.charged; s.charged = false; if (!dropped && !paused) drawn(i, pts, ch); };
  cv.addEventListener('pointerup', e => { Sound.wake(); lift(e, false); }); cv.addEventListener('touchend', () => Sound.wake()); cv.addEventListener('pointercancel', e => lift(e, true));
  for (const n of ['touchstart', 'touchmove']) cv.addEventListener(n, e => e.preventDefault(), { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault());

  function drawn(i, pts, charged) {
    if (M.co && !M.inView) { M.inView = 1; view(i, () => drawn(0, pts, charged)); M.inView = 0; return; }
    const s = M.side[i], p = M.duel.p[i], r = Runes.recognize(pts, p.spells);
    if (r.why === 'tiny') { const q = pts[0]; if (q[1] > stripTop() - 8 * u) { let id = null; p.spells.forEach((k, n) => { const t = tile(n, p.spells.length); if (q[0] >= t.x - 4 * u && q[0] <= t.x + t.w + 4 * u && q[1] >= t.y - 5 * u && q[1] <= t.y + t.h + 14 * u) id = id || k; }); if (!id) return; s.ghost = { id, t: 0 }; Sound.play('tap'); } return; }
    const b = Runes.box(pts), sz = clamp(Math.max(b.w, b.h), 70 * u, 170 * u), mid = [clamp(b.x + b.w / 2, 60 * u, W - 60 * u), clamp(b.y + b.h / 2, padTop() + 70 * u, stripTop() - 50 * u)];
    if (M.phase !== 'play') { s.glyph = { id: r.id, raw: pts, x: mid[0], y: mid[1], s: sz, t: 0, idle: true }; return; }
    const mark = (note, bad) => { s.glyph = { id: r.id, raw: pts, x: mid[0], y: mid[1], s: sz, t: 0, bad }; s.note = note; };
    if (M.door) return doorDrawn(i, r, mark);
    if (M.co && p.down) { const ok = r.id && M.co.riseHit(M.flip, r.id); return mark({ text: ok ? 'Yes!' : 'Not that one', t: 0.4, col: ok ? '#ffd23f' : '#ffe9a8' }, !ok); }
    if (i === 0 && M.duel.trial && r.id && M.duel.trialHit(r.id)) { s.glyph = { id: r.id, raw: pts, x: mid[0], y: mid[1], s: sz, t: 0 }; s.note = { text: 'Yes!', t: 0.4, col: '#ffd23f' }; return; }
    if (M.target && r.id && r.id !== M.target) { s.glyph = { id: r.id, raw: pts, x: mid[0], y: mid[1], s: sz, t: 0, bad: true }; s.note = { text: 'That was ' + SPELLS[r.id].name + '. Try ' + SPELLS[M.target].name, t: 0, col: '#ffe9a8' }; Sound.play('fizzle'); return; }
    if (!r.id) { s.glyph = { id: null, raw: pts, x: mid[0], y: mid[1], s: sz, t: 0, bad: true }; s.note = { text: r.guess && r.score > 0.6 ? 'Almost ' + SPELLS[r.guess].name : 'Not a rune you know', t: 0, col: '#ffe9a8' }; Sound.play('fizzle'); return; }
    const neat = r.score >= NEAT[r.id] ? 1 : 0, res = M.duel.cast(i, r.id, neat, charged), worn = res === 'ok' && M.mode !== 'lesson' && M.mode !== 'free' && p.flair < 0.8;
    s.glyph = { id: r.id, raw: pts, x: mid[0], y: mid[1], s: sz, t: 0, bad: res === 'mana' || res === 'no' };
    if (worn) s.note = { text: SPELLS[r.id].name + ' again: weaker. Try another rune', t: 0, col: '#ffe9a8' };
    else if (res === 'ok' || res === 'wait') s.note = { text: res === 'wait' ? SPELLS[r.id].name + ' is on its way' : (neat ? 'Perfect ' : '') + SPELLS[r.id].name + '!', t: 0, col: neat ? '#ffd23f' : '#fff' };
    if (M.mode === 'free') s.note = { text: SPELLS[r.id].name + ', ' + Math.round(Math.min(1, r.score) * 100) + '% match', t: 0, col: '#fff' };
  }
  function tile(k, n) { const two = n > 8, cols = two ? Math.ceil(n / 2) : Math.max(n, 5), tw = (W - 16 * u) / cols, row = two ? Math.floor(k / cols) : 0, count = two ? (row ? n - cols : cols) : n; return { x: (W - tw * count) / 2 + (k - row * cols) * tw + 2 * u, y: stripTop() + row * 46 * u, w: tw - 4 * u, h: (two ? 43 : 58) * u, two }; }

  /* ---------- picture ---------- */
  function text(s, x, y, px, col, o = {}) { s = tr(s); c.font = `${o.w || 800} ${px}px ${FONT}`; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; if (o.line) { c.lineJoin = 'round'; c.lineWidth = o.line; c.strokeStyle = o.lc || INK; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
  const inkCol = () => { const q = INKS[G.ink].col; return q === 'rainbow' ? `hsl(${T * 160 % 360} 95% 75%)` : q; };
  const PADCOL = [['#33284f', '#ff6b5e'], ['#1b3b52', '#5fd8c9']];
  function hpBar(x, y, w, h, k, shown, col) {
    c.fillStyle = INK; c.beginPath(); c.roundRect(x - 3, y - 3, w + 6, h + 6, h); c.fill(); c.fillStyle = '#3a4272'; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill();
    if (shown > 0.01) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, Math.max(h, w * clamp(shown, 0, 1)), h, h / 2); c.fill(); }
    if (k > 0) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, Look.mix(col, '#ffffff', 0.28)); g.addColorStop(0.5, col); g.addColorStop(1, Look.mix(col, '#1a2148', 0.28)); c.fillStyle = g; c.beginPath(); c.roundRect(x, y, Math.max(h, w * k), h, h / 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.roundRect(x + 5, y + 2.5, Math.max(1, w * k - 10), h * 0.26, 3); c.fill(); }
  }
  function mana(x, y, w, h, p) { const g = 3 * u, n = MAXMANA, q = (w - g * (n - 1)) / n; for (let i = 0; i < n; i++) { const X = x + i * (q + g), f = clamp(p.mana - i, 0, 1); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.roundRect(X, y, q, h, 4 * u); c.fill(); if (f > 0) { c.fillStyle = f === 1 ? (p.chill > 0 ? '#9fdcf5' : '#5ab8ff') : '#3d74ab'; c.beginPath(); c.roundRect(X, y, q * f, h, 4 * u); c.fill(); } } }
  function drawPad(i) {
    const s = M.side[i], p = M.duel.p[i], who = M.co ? M.flip : i, y0 = padTop(), [bg, team] = PADCOL[who], x = 14 * u, w = W - 28 * u;
    c.drawImage(Look.pad(W, H, u, y0, bg, team, dpr), 0, y0 - 6 * u, W, H - y0 + 6 * u);
    if (M.door) doorPad(i, x, y0, w, team); else { hpBar(x + 3, y0 + 13 * u, w - 6, 13 * u, p.hp / p.max, s.hpShown, team); const mix = M.mode !== 'lesson' && M.mode !== 'free'; mana(x, y0 + 34 * u, w - (mix ? 66 * u : 0), 9 * u, p); if (mix) { const f = p.flair; text('Mix x' + f, x + w, y0 + 38.5 * u, 14 * u, f > 1 ? '#ffd23f' : f < 1 ? '#ff9d8f' : '#fff', { a: 'right' }); } }
    const a0 = y0 + 50 * u, a1 = stripTop() - 6 * u, mid = (a0 + a1) / 2;
    // rune to trace: from a lesson, or after tapping a tile
    const gid = M.target || (s.ghost && s.ghost.id);
    if (gid && !s.stroke && !(s.glyph && s.glyph.t < 0.5)) {
      const gs = Math.min(a1 - a0 - 54 * u, 150 * u), gy = mid - (M.target ? 0 : 12 * u), k = (T * 0.55) % 1.35;
      glyph(c, gid, W / 2, gy, gs, 'rgba(200,205,255,.2)', 11 * u); const e = Look.ink(c, gid, W / 2, gy, gs, SPELLS[gid].color, 7 * u, Math.min(1, k)); if (k < 1) { const ex = W / 2 + (e[0] / 100 - 0.5) * gs, ey = gy + (e[1] / 100 - 0.5) * gs; Look.glow(c, ex, ey, 34 * u, SPELLS[gid].color, 0.9); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex, ey, 7 * u, 0, TAU); c.fill(); }
      if (!M.target) text(SPELLS[gid].name + ', ' + p.cost(gid) + ' mana. ' + SPELLS[gid].tip, W / 2, a1 - 12 * u, fit(SPELLS[gid].name + ', ' + p.cost(gid) + ' mana. ' + SPELLS[gid].tip, 14), '#fff', { w: 600 });
    }
    if (s.glyph) {
      const g = s.glyph, k = g.t / 0.55; if (k < 1) {
        c.globalAlpha = clamp(1 - k * (g.id && !g.bad ? 2.4 : 1.1), 0, 1); c.beginPath(); g.raw.forEach((q, n) => { const j = g.bad ? k * 14 * u : 0; const X = q[0] + Math.sin(n * 1.7) * j, Y = q[1] + k * j; n ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.lineWidth = 8 * u; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = g.bad ? '#a3a9c4' : '#fff'; c.stroke(); c.globalAlpha = 1;
        if (g.id && !g.bad && !g.idle) { c.globalAlpha = 1 - k * k; const z = g.s * (1 + k * 0.16); const gc = SPELLS[g.id].color; Look.glow(c, g.x, g.y, z * (0.75 + k * 0.5), gc, 0.75 * (1 - k)); Look.ink(c, g.id, g.x, g.y, z, gc, 10 * u, 1, 0, 1.4); c.strokeStyle = gc; c.lineWidth = 5 * u * (1 - k); c.beginPath(); c.arc(g.x, g.y, z * (0.5 + k * 0.42), 0, TAU); c.stroke(); for (let q = 0; q < 14; q++) { const a = q * 2.4, d = z * (0.45 + k * (0.35 + (q % 4) * 0.12)); c.fillStyle = q % 2 ? '#fff' : gc; c.beginPath(); starPath(c, g.x + Math.cos(a) * d, g.y + Math.sin(a) * d, 7 * u * (1 - k), a); c.fill(); } c.globalAlpha = 1; }
      }
    }
    if (s.stroke && s.stroke.length > 1) { c.lineCap = c.lineJoin = 'round'; Look.trail(c, s.stroke, who ? '#8ff5ea' : inkCol(), 7.5 * u, T); }
    if (s.note) { c.globalAlpha = clamp((1.3 - s.note.t) * 3, 0, 1); text(s.note.text, W / 2, a0 + 14 * u, fit(s.note.text, 20), s.note.col, { line: 5 * u, lc: bg }); c.globalAlpha = 1; }
    // rune strip. A gold star marks the runes that would finish a combo right now
    const n = p.spells.length, live = p.last && M.duel.t - p.last.t < CHAIN ? p.last.id : null;
    p.spells.forEach((id, k) => {
      const t = tile(k, n), lk = p.lock && p.lock.id === id, can = p.mana >= p.cost(id) && !lk, hot = p.queue && p.queue.id === id, cb = live && combo(live, id);
      { const g = c.createLinearGradient(0, t.y, 0, t.y + t.h); g.addColorStop(0, cb ? '#8a6a24' : can ? 'rgba(170,165,255,.3)' : 'rgba(170,165,255,.08)'); g.addColorStop(1, cb ? '#4a3718' : can ? 'rgba(120,115,220,.13)' : 'rgba(120,115,220,.05)'); c.fillStyle = g; c.beginPath(); c.roundRect(t.x, t.y, t.w, t.h, 12 * u); c.fill(); if (can) { c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(t.x + 10 * u, t.y + 1, t.w - 20 * u, 1.4 * u); } } if (hot || cb || M.target === id) { c.strokeStyle = '#ffd23f'; c.lineWidth = 3 * u; c.stroke(); }
      c.globalAlpha = can ? 1 : 0.42;
      if (t.two) { Look.ink(c, id, t.x + t.w * 0.4, t.y + t.h / 2, Math.min(24 * u, t.w * 0.5), SPELLS[id].color, 3.2 * u, 1, 0, can ? 1 : 0); text(p.cost(id), t.x + t.w - 9 * u, t.y + t.h - 11 * u, 13 * u, '#fff'); }
      else { Look.ink(c, id, t.x + t.w / 2, t.y + 22 * u, Math.min(25 * u, t.w * 0.62), SPELLS[id].color, 3.4 * u, 1, 0, can ? 1 : 0); text(p.cost(id), t.x + t.w / 2, t.y + 47 * u, 14 * u, '#fff'); }
      c.globalAlpha = 1; if (lk) { c.fillStyle = p.lock.why === 'frozen' ? 'rgba(159,230,255,.75)' : 'rgba(20,15,38,.8)'; c.beginPath(); c.roundRect(t.x, t.y, t.w, t.h, 10 * u); c.fill(); text(Math.ceil(p.lock.t), t.x + t.w / 2, t.y + t.h / 2, 20 * u, p.lock.why === 'frozen' ? INK : '#fff'); }
      if (cb) { c.fillStyle = '#ffd23f'; c.beginPath(); starPath(c, t.x + t.w - 7 * u, t.y + 7 * u, 8 * u, T * 2); c.fill(); }
    });
    if (M.co && p.down && M.phase === 'play' && M.co.rise[who]) { const q = M.co.rise[who], n = q.runes.length, bw = Math.min(74 * u, w / n); text('Knocked out! Draw these to get up', W / 2, a0 + 12 * u, 19 * u, '#ffd23f'); q.runes.forEach((id, k) => { const X = W / 2 + (k - (n - 1) / 2) * bw; c.globalAlpha = k < q.k ? 0.2 : k === q.k ? 1 : 0.55; glyph(c, id, X, mid + 12 * u, bw * 0.62, k === q.k ? SPELLS[id].color : '#fff', 5 * u); }); c.globalAlpha = 1; }
    if (p.ink > 0) { c.globalAlpha = clamp(p.ink, 0, 1); for (let k = 0; k < 26; k++) { c.fillStyle = k % 3 ? '#140f26' : '#241a44'; c.beginPath(); c.ellipse((k * 73.7) % W, stripTop() + ((k * 37.3) % stripH()), (26 + k * 7 % 18) * u, (20 + k * 5 % 14) * u, k, 0, TAU); c.fill(); } text('Inked! Draw from memory', W / 2, stripTop() + stripH() / 2, 18 * u, '#e6d3ff'); c.globalAlpha = 1; }
    if (live && !s.stroke && !s.note && !M.target) { const next = p.spells.filter(id => combo(live, id)); if (next.length) text('Combo: ' + next.map(id => SPELLS[live].name + ' then ' + SPELLS[id].name).slice(0, 2).join(', or '), W / 2, a1 - 8 * u, 14 * u, '#ffe48a', { w: 700 }); }
    if (s.stroke && s.hold && s.hold.t > 0.18 && s.stroke.length > 6) { const q = s.stroke[s.stroke.length - 1], k = clamp((s.hold.t - 0.18) / 0.37, 0, 1); c.lineWidth = 7 * u; c.strokeStyle = s.charged ? '#ffd23f' : 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(q[0], q[1], (s.charged ? 46 + Math.sin(T * 20) * 3 : 42) * u, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); if (s.charged) text('Charged', clamp(q[0], 60 * u, W - 60 * u), q[1] - 64 * u, 19 * u, '#ffd23f', { line: 5 * u }); }
  }
  function fit(s, px) { s = tr(s); return Math.min(px * u, (W - 24 * u) / (s.length + 12) * 1.92); }

  function bubble(i) {
    const p = M.duel.p[i], b = bodyAt(i), r = 62 * wizScale(i);
    if (p.ward > 0) { const k = Math.min(1, p.ward * 3); c.globalAlpha = 0.35 * k; c.fillStyle = '#8ff5ea'; c.beginPath(); c.arc(b[0], b[1], r, 0, TAU); c.fill(); c.globalAlpha = k; c.lineWidth = 5 * u; c.strokeStyle = '#fff'; c.beginPath(); c.arc(b[0], b[1], r, 0, TAU); c.stroke(); c.lineWidth = 5 * u; c.strokeStyle = '#19b5a5'; c.beginPath(); c.arc(b[0], b[1], r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, p.ward / 2.4)); c.stroke(); c.globalAlpha = 1; }
    if (p.mirror > 0) { c.save(); c.translate(b[0], b[1]); c.rotate(T * 2.5); c.globalAlpha = 0.4; c.fillStyle = '#ffd3ec'; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05); } c.closePath(); c.fill(); c.globalAlpha = 1; c.lineWidth = 6 * u; c.strokeStyle = '#ee5fb4'; c.stroke(); c.restore(); }
    if (p.planets > 0) for (let k = 0; k < p.planets; k++) { const a = T * 2 + k * Math.PI, X = b[0] + Math.cos(a) * r * 1.1, Y = b[1] + Math.sin(a) * r * 0.45; c.fillStyle = k ? '#7bb8ff' : '#ffb35c'; c.strokeStyle = INK; c.lineWidth = 4 * u; c.beginPath(); c.arc(X, Y, 14 * u, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(X, Y, 22 * u, 6 * u, -0.4, 0, TAU); c.lineWidth = 3 * u; c.stroke(); }
    if (p.nap > 0) for (let k = 0; k < 3; k++) { const q = (T * 0.5 + k / 3) % 1; c.globalAlpha = 1 - q; text('Z', b[0] + (20 + q * 40) * u, b[1] - (50 + q * 60) * u, (16 + q * 14) * u, '#fff', { line: 5 * u }); c.globalAlpha = 1; }
    if (p.fast) { c.strokeStyle = '#ffe95c'; c.lineWidth = 4 * u; for (let k = 0; k < 4; k++) { const a = Math.floor(T * 14) * 1.7 + k * 1.57; c.beginPath(); c.moveTo(b[0] + Math.cos(a) * r * 0.7, b[1] + Math.sin(a) * r * 0.7); c.lineTo(b[0] + Math.cos(a + 0.2) * r * 0.95, b[1] + Math.sin(a + 0.2) * r * 0.95); c.lineTo(b[0] + Math.cos(a) * r * 1.2, b[1] + Math.sin(a) * r * 1.2); c.stroke(); } }
    if (p.tangled > 0) { c.save(); c.translate(b[0], b[1]); vines(c, r, T); c.restore(); }
    if (M.phase !== 'play') return;
    if (p.chill > 0 && Math.random() < 0.15) part({ x: b[0] + (Math.random() - 0.5) * 60 * u, y: b[1] - 20 * u, vx: 0, vy: 30 * u, t: 0, l: 0.8, c: '#e6faff', s: 5 * u, kind: 1 });
    if (p.burn > 0 && Math.random() < 0.3) part({ x: b[0] + (Math.random() - 0.5) * 50 * u, y: b[1] + 20 * u, vx: 0, vy: -70 * u, t: 0, l: 0.5, c: Math.random() < 0.5 ? '#ff6b35' : '#ffd23f', s: 6 * u, kind: 0 });
    if (p.mend > 0 && Math.random() < 0.25) part({ x: b[0] + (Math.random() - 0.5) * 70 * u, y: b[1] + 20 * u, vx: 0, vy: -50 * u, t: 0, l: 0.8, c: '#7bd850', s: 7 * u, kind: 2 });
  }
  function banner(big, small, col) {
    const f = () => { const y = H * (twoP() ? 0.575 : 0.44), k = clamp(M.t * 5, 0, 1), z = 1 + (1 - k) * 0.6; c.save(); c.globalAlpha = k; c.translate(W / 2, y); c.scale(z, z); text(big, 0, 0, (twoP() ? 40 : 52) * u, col || '#fff', { w: 900, line: 11 * u }); if (small) text(small, 0, (twoP() ? 32 : 42) * u, 18 * u, '#fff', { line: 6 * u }); c.restore(); }; return f;
  }
  function turned(f) { c.save(); c.translate(W, H); c.rotate(Math.PI); f(); c.restore(); }
  function pips(x, y, n, dir) { for (let k = 0; k < M.need; k++) { c.beginPath(); starPath(c, x + dir * k * 22 * u, y, 10 * u); c.fillStyle = k < n ? '#ffd23f' : 'rgba(255,255,255,.55)'; c.fill(); c.lineWidth = 3 * u; c.strokeStyle = INK; c.stroke(); } }
  const place = () => !flat() && !M.door && M.rival && Look.PLACES[M.rival.id] ? M.rival.id : M.sky; // everyone fights at home
  function render() {
    const two = flat(), co = M.co, key = [W, H, dpr, place(), M.mode === 'coop' || M.mode === 'door' ? M.mode : two].join(); if (key !== skyKey) { sky = backdrop(W, H, dpr, place(), co ? 'coop' : M.mode === 'door' ? 'door' : two ? 'two' : 'solo', u); skyKey = key; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); const hs = homes(); c.save(); if (M.shake > 0.2) c.translate(Math.sin(T * 70) * M.shake * u, Math.cos(T * 83) * M.shake * u * 0.7);
    c.drawImage(sky, 0, 0, W, H); if (!two) Look.air(c, W, H, u, T);
    const half = f => { if (co) { view(0, f); turned(() => view(1, f)); } else f(); };
    if (co) coopCast(hs); else if (!M.door) for (const i of [1, 0]) { const s = M.side[i], z = wizScale(i); c.save(); c.translate(hs[i][0], hs[i][1]); if (two && i) c.rotate(Math.PI); if (i && !two) c.scale(-1, 1); c.scale(z, z); if (M.duel.p[i].gone > 0) c.globalAlpha = 0.18; const pose = { joy: M.phase === 'end' && M.duel.winner === i ? clamp(M.t * 2, 0, 1) : 0, t: T + i * 1.7, cast: s.cast, hit: s.hit, ko: s.ko, glow: s.cast > 0.1 ? s.glow : s.charged ? '#ffd23f' : (s.stroke && s.stroke.length > 4) ? '#fff' : null }; if (i && M.boss) { const q = M.duel.p[1]; c.scale(1.12, 1.12); boss(c, M.boss.id, Object.assign(pose, { mad: M.mad, cracked: q.cracked > 0, fly: q.fly > 0 })); } else wizard(c, i ? rivalLook() : 'p1', pose); c.restore(); if (M.duel.p[i].pet) { const q = petAt(i); c.save(); c.translate(q[0], q[1]); if (two && i) c.rotate(Math.PI); if (i && !two) c.scale(-1, 1); c.scale(z, z); cat(c, T); c.restore(); } bubble(i); }
    if (M.door) doorScene();
    half(() => { for (const s of M.duel.shots) { if (s.k < 0) continue; const p = pathAt(s.from, s.k), q = pathAt(s.from, Math.min(1, s.k + 0.02)); if (Math.random() < 0.6 && M.parts.length < 220 && !paused) part({ x: p[0], y: p[1], vx: 0, vy: 0, t: 0, l: 0.35, c: SPELLS[s.id].color, s: 7 * u, kind: 0 }); c.save(); c.translate(p[0], p[1]); c.scale(u * (s.charged ? 1.25 : 1), u * (s.charged ? 1.25 : 1)); Look.glow(c, 0, 0, 62, SPELLS[s.id].color, 0.75); shot(c, s.id, 0, 0, Math.atan2(q[1] - p[1], q[0] - p[0]), T, s.dmg); c.restore(); } });
    for (const p of M.parts) { const k = 1 - p.t / p.l; c.fillStyle = p.c; c.globalAlpha = Math.min(1, k * 1.6); c.beginPath(); if (p.kind === 1) starPath(c, p.x, p.y, p.s * 1.3 * k + 0.1, p.t * 6); else if (p.kind === 2) { const s = p.s * 0.45; c.rect(p.x - s * 2, p.y - s * 0.7, s * 4, s * 1.4); c.rect(p.x - s * 0.7, p.y - s * 2, s * 1.4, s * 4); } else c.arc(p.x, p.y, p.s * k + 0.1, 0, TAU); c.fill(); if (p.kind !== 2 && p.s > 4 * u && p.c[0] === '#' && p.c.length === 7) Look.glow(c, p.x, p.y, p.s * 3.4 * k, p.c, 0.5); } c.globalAlpha = 1;
    // what the rival is drawing right now
    half(() => { const tr = M.duel.trial; if (tr) { const n = tr.runes.length, bw = 64 * u, x1 = co ? W - 12 * u : hs[1][0] - 70 * u, x0 = x1 - Math.max(98 * u, bw * n + 14 * u), y0 = co ? padTop() - 134 * u : HOMES.solo(H)[1][1] * H - 130 * u; c.fillStyle = '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 4.5 * u; c.beginPath(); c.roundRect(x0, y0, x1 - x0, 104 * u, 20 * u); c.fill(); c.stroke(); text(tr.k ? 'Next!' : 'Draw this!', (x0 + x1) / 2, y0 + 15 * u, 15 * u, INK); tr.runes.forEach((id, k) => { const x = (x0 + x1) / 2 + bw * (k - (n - 1) / 2), y = y0 + 54 * u; if (k === tr.k) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 28 * u, y - 28 * u, 56 * u, 56 * u, 14 * u); c.fill(); } c.globalAlpha = k < tr.k ? 0.25 : 1; glyph(c, id, x, y, 36 * u, INK, 8 * u); glyph(c, id, x, y, 36 * u, SPELLS[id].color, 4.5 * u); c.globalAlpha = 1; }); c.fillStyle = INK; c.beginPath(); c.roundRect(x0 + 12 * u, y0 + 88 * u, (x1 - x0 - 24 * u) * clamp(tr.t / tr.dur, 0, 1), 8 * u, 4 * u); c.fill(); }
    const bt = co ? co.bots[M.flip] : M.bot; if (bt && bt.now && M.weather !== 'fog' && !(co && (tr || M.duel.p[0].down))) { const n = bt.now, x = co ? W - 56 * u : hs[1][0] - 112 * u, y = co ? padTop() - 74 * u : hs[1][1] - (tr ? -36 : 74) * u; Look.glow(c, x, y, 78 * u, SPELLS[n.id].color, 0.3 + 0.35 * clamp(n.k, 0, 1)); const bg = c.createLinearGradient(0, y - 36 * u, 0, y + 36 * u); bg.addColorStop(0, '#40387e'); bg.addColorStop(1, '#1d1a48'); c.fillStyle = bg; c.strokeStyle = INK; c.lineWidth = 7 * u; c.beginPath(); c.roundRect(x - 36 * u, y - 36 * u, 72 * u, 72 * u, 20 * u); c.stroke(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.6 * u; c.stroke(); Look.ink(c, n.id, x, y, 42 * u, SPELLS[n.id].color, 5 * u, clamp(n.k, 0.02, 1)); }
    }); c.restore();
    if (!two && M.rival) { const s = M.side[1], p = M.duel.p[1], y = st + 26 * u, x = 74 * u, w = W - x - 18 * u; text(M.rival.name, x, y - 8 * u, 18 * u, '#fff', { a: 'left', line: 5 * u }); hpBar(x + 3, y + 8 * u, w - 6, 12 * u, p.hp / p.max, s.hpShown, '#5fd8c9'); mana(x, y + 28 * u, w * 0.62, 7 * u, p); if (M.need > 1) pips(W - 28 * u, y - 9 * u, M.rounds[1], -1); if (M.need > 1) pips(28 * u, padTop() - 24 * u, M.rounds[0], 1); if (M.floor) text('Floor ' + M.floor, W - 20 * u, y - 8 * u, 17 * u, '#fff', { a: 'right', line: 5 * u }); }
    if (M.weather && M.phase !== 'done') text(SKY[M.weather].name, W - 20 * u, st + 60 * u, 14 * u, '#fff3b0', { a: 'right', line: 4 * u });
    if (M.steps) { const y = st + 40 * u; text(M.title, W / 2, y, Math.min(28, 500 / tr(M.title).length) * u, '#fff', { w: 900, line: 8 * u }); const wd = tr(M.hint).split(' '), ln = ['']; for (const q of wd) { if ((ln[ln.length - 1] + q).length > 40) ln.push(''); ln[ln.length - 1] += q + ' '; } ln.forEach((q, n) => text(q.trim(), W / 2, y + (32 + n * 22) * u, 17 * u, '#fff', { w: 700, line: 5 * u })); const dy = (ln.length - 1) * 22 * u; for (let k = 0; k < M.steps; k++) { c.beginPath(); starPath(c, W / 2 + (k - (M.steps - 1) / 2) * 32 * u, y + 64 * u + dy, 13 * u); c.fillStyle = k < M.done ? '#ffd23f' : '#fff'; c.fill(); c.lineWidth = 3.5 * u; c.strokeStyle = INK; c.stroke(); } }
    if (co) half(() => { const x = 14 * u, y = padTop() - 21 * u; hpBar(x + 3, y, W - 34 * u, 9 * u, co.hp / co.max, M.side[1].hpShown, '#c99cff'); });
    if (two && !co && !M.door) { pips(28 * u, padTop() - 22 * u, M.rounds[0], 1); turned(() => pips(28 * u, padTop() - 22 * u, M.rounds[1], 1)); }
    if (co) half(() => drawPad(0)); else { drawPad(0); if (two) turned(() => drawPad(1)); }
    for (const p of M.pops) { const f = () => { const x = p.who && two ? W - p.x : p.x, y = p.who && two ? H - p.y : p.y, k = clamp(p.t * 8, 0, 1); c.globalAlpha = clamp((1.2 - p.t) * 3, 0, 1); text(p.text, x, y - p.t * 26 * u, (p.big ? 34 : 21) * (0.6 + 0.4 * k) * u, p.col, { w: 900, line: (p.big ? 8 : 6) * u }); c.globalAlpha = 1; }; p.who && two ? turned(f) : f(); }
    if (M.phase === 'intro') { const n = 3 - Math.floor(M.t / 0.75), f = banner(n > 0 ? String(n) : 'Draw!', n > 0 ? (M.need > 1 && !M.door ? 'Round ' + (M.rounds[0] + M.rounds[1] + 1) : '') : '', '#ffd23f'); const o = M.t; M.t = (o % 0.75) + 0.02; f(); if (two) turned(f); M.t = o; }
    if (M.phase === 'end' && co && M.t > 0.4) { const o = M.t; M.t -= 0.4; const f = banner(co.won ? 'You did it!' : 'Both down', co.won ? M.boss.name + ' gives up' : 'It had ' + Math.max(1, Math.round(co.hp / co.max * 100)) + '% left', co.won ? '#ffd23f' : '#fff'); f(); turned(f); M.t = o; }
    else if (M.phase === 'end' && !M.door && M.t > 0.5) { const w = M.duel.winner, last = M.rounds[w] >= M.need, a = i => banner(i === w ? (last ? (M.boss ? 'Boss down!' : 'You win!') : 'Round won!') : (last ? 'Defeated' : 'Round lost'), i === w ? '' : last ? '' : 'Shake it off', i === w ? '#ffd23f' : '#fff'); const o = M.t; M.t -= 0.5; a(0)(); if (two) turned(a(1)); M.t = o; }
  }

  /* ---------- clock ---------- */
  function update(dt) {
    T += dt; M.t += dt; M.lift = lerp(M.lift || 0, M.duel.p[1].fly > 0 ? 1 : 0, Math.min(1, dt * 5)); M.shake *= Math.pow(0.002, dt);
    const ease = () => {M.side.forEach((s, i) => { s.cast = Math.max(0, s.cast - dt * 2.6); s.hit = Math.max(0, s.hit - dt * 3.2); const p = M.duel.p[i]; if (p.hp <= 0 || (M.co && !i && p.down)) s.ko = Math.min(1, s.ko + dt * 2.4); const k = p.hp / p.max; s.hpShown = s.hpShown < k ? k : Math.max(k, s.hpShown - dt * 0.35); for (const n of ['glyph', 'note', 'ghost']) if (s[n]) { s[n].t += dt; if (s[n].t > (n === 'ghost' ? 5 : 1.3)) s[n] = null; } }); }; if (M.co) { view(0, ease); view(1, ease); } else ease();
    M.side.forEach(s => { if (!s.stroke || !s.hold) return; const q = s.stroke[s.stroke.length - 1]; if (Math.hypot(q[0] - s.hold.p[0], q[1] - s.hold.p[1]) > 11 * u) { s.hold = { p: q, t: 0, n: s.stroke.length }; s.charged = false; } else if ((s.hold.t += dt) > 0.55 && !s.charged && Runes.pathLen(s.stroke) > 70 * u) { s.charged = true; Sound.play('charge'); } });
    for (const p of M.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.05, dt); p.vy *= Math.pow(0.05, dt); } M.parts = M.parts.filter(p => p.t < p.l);
    for (const p of M.pops) p.t += dt; M.pops = M.pops.filter(p => p.t < 1.2);
    if (M.phase === 'intro') { const n = 3 - Math.floor(M.t / 0.75); if (n !== M.count) { M.count = n; Sound.play(n > 0 ? 'count' : 'go'); } if (M.t > 2.5) { M.phase = 'play'; M.t = 0; } }
    else if (M.phase === 'play') { if (M.freeze > 0) { M.freeze -= dt; return; } if (M.free) { const p = M.duel.p; p[0].mana = Math.min(10, p[0].mana + dt * 8); p[1].hp = p[1].max; } if (M.co) { M.co.step(dt); for (const h of [0, 1]) view(h, events); if (M.co.over) { M.phase = 'end'; M.t = 0; Sound.play(M.co.won ? 'win' : 'lose'); M.shake = 14; } return; } if (M.door) return doorStep(dt); if (M.bot) M.bot.step(dt); if (M.tick) M.tick(dt); M.duel.step(dt); events(); }
    else if (M.phase === 'end' && M.co) { if (M.t > 2.8) { M.phase = 'done'; Sound.music = false; window.PlayLog?.done({ win: !!M.co.won }); M.finish(M.co.won); } }
    else if (M.phase === 'end' && M.t > 2.6) { const w = M.duel.winner; if (M.rounds[w] >= M.need) { M.phase = 'done'; Sound.music = false; window.PlayLog?.done(M.mode === 'two' ? { who: w + 1 } : { win: w === 0 }); M.finish(w); } else newRound(); }
  }
  let last = 0;
  function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; Sound.tick(); if (M) { if (!paused) update(dt); render(); } else { T += dt; title(); } }
  function title() {
    const key = [W, H, dpr, 'title'].join(); if (key !== skyKey) { sky = backdrop(W, H, dpr, 0, 'title', u); skyKey = key; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.drawImage(sky, 0, 0, W, H); Look.air(c, W, H * 1.2, u, T, 20); if (!$('home').classList.contains('on')) return;
    const wide = W > H, z = (side ? 1.5 : wide ? 1.55 : 1.5) * u, hs = wide ? [[W * 0.6, H * 0.74], [W * 0.88, H * 0.56]] : [[W * 0.25, H * 0.665], [W * 0.77, H * 0.51]], ids = ['ember', 'frost', 'star', 'boulder', 'mirror'], n = Math.floor(T / 2.6), k = (T / 2.6) % 1, id = ids[n % 5], who = RIVALS[n % RIVALS.length].id, cast = clamp(1 - Math.abs(k - 0.64) * 5, 0, 1);
    for (const i of [1, 0]) { const y = hs[i][1] + Math.sin(T * 0.9 + i * 2) * 4 * u; Art.isle(c, hs[i][0], y, (i ? 176 : 200) * z / 1.5, i ? 'grass' : 'grass'); c.save(); c.translate(hs[i][0], y); const pop = i ? clamp(k * 9, 0, 1) * clamp((1 - k) * 12, 0, 1) : 1; c.scale((i ? -1 : 1) * z * (i ? 0.94 : 1.08) * (0.6 + 0.4 * pop), z * (i ? 0.94 : 1.08) * pop); wizard(c, i ? who : 'p1', { t: T + i, cast: i ? 0 : cast, hit: i ? clamp(1 - Math.abs(k - 0.86) * 9, 0, 1) : 0, cape0: 1, glow: i ? null : SPELLS[id].color }); c.restore(); }
    const x = (hs[0][0] * 0.55 + hs[1][0] * 0.45), y = wide ? H * 0.3 : H * 0.385, s = 92 * u, col = SPELLS[id].color, a = [hs[0][0] + 58 * z, hs[0][1] - 66 * z], e = [hs[1][0] - 14 * z, hs[1][1] - 56 * z];
    if (k < 0.62) { const q = clamp(k * 2.1, 0.02, 1); Look.glow(c, x, y, s * 1.2, col, 0.35 * q); Look.ink(c, id, x, y, s, col, 10 * u, q, k > 0.5 ? T : 0); } else if (k < 0.7) { c.globalAlpha = 1 - (k - 0.62) / 0.08; Look.ink(c, id, x, y, s * (1 + (k - 0.62) * 5), col, 10 * u, 1, 0, 1.6); c.globalAlpha = 1; }
    if (k > 0.64 && k < 0.86) { const q = (k - 0.64) / 0.22, X = lerp(a[0], e[0], q), Y = lerp(a[1], e[1], q) - Math.sin(q * Math.PI) * 40 * u; Look.glow(c, X, Y, 90 * u, col, 0.9); c.save(); c.translate(X, Y); c.scale(1.3 * u, 1.3 * u); shot(c, id === 'mirror' ? 'spark' : id, 0, 0, Math.atan2(e[1] - a[1], e[0] - a[0]), T, 10); c.restore(); }
    if (k > 0.86) { const q = (k - 0.86) / 0.14; Look.glow(c, e[0], e[1], 130 * u, col, 1 - q); for (let i = 0; i < 12; i++) { const r = i / 12 * TAU, d = (30 + q * 90) * u; c.globalAlpha = 1 - q; c.fillStyle = i % 2 ? '#fff' : col; c.beginPath(); starPath(c, e[0] + Math.cos(r) * d, e[1] + Math.sin(r) * d, 9 * u * (1 - q * 0.6), r); c.fill(); } c.globalAlpha = 1; }
    const g = wide ? c.createLinearGradient(0, 0, W * 0.5, 0) : c.createLinearGradient(0, H * 0.66, 0, H * 0.9); g.addColorStop(wide ? 1 : 0, 'rgba(14,20,74,0)'); g.addColorStop(wide ? 0 : 1, wide ? 'rgba(14,20,74,.5)' : 'rgba(14,20,74,.78)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }

  /* ---------- menus ---------- */
  function show(id) { for (const s of ['home', 'page']) $(s).classList.toggle('on', s === id); $('pop').classList.remove('on'); const pb = $('pause'); pb.classList.toggle('on', !id && !!M); if (flat()) { pb.style.left = 'max(12px,env(safe-area-inset-left))'; pb.style.top = H / 2 - 22 + 'px'; } else { pb.style.left = 'max(16px,env(safe-area-inset-left))'; pb.style.top = st + 14 * u + 'px'; } }
  function on(root, map) { for (const k in map) root.querySelectorAll('[data-do="' + k + '"]').forEach(b => b.onclick = () => { Sound.wake(); Sound.play('tap'); map[k](b.dataset.v); }); }
  const card = (html, map) => { put($('card'), html); $('pop').classList.add('on'); on($('card'), map); };
  function face(el, look, bg, dark) { const d = 3; el.width = el.height = 66 * d; const x = el.getContext('2d'); x.scale(d, d); x.fillStyle = Look.face(x, look, bg); x.fillRect(0, 0, 66, 66); const big = BOSSES.some(b => b.id === look); x.translate(big ? 31 : 32, big ? 62 : 79); x.scale(big ? 0.4 : 0.56, big ? 0.4 : 0.56); if (big) boss(x, look, { t: 1 }); else wizard(x, look, { t: 1 }); if (dark) { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = 'rgba(29,42,77,.72)'; x.fillRect(0, 0, el.width, el.height); } }
  function runeIcon(el, id) { const d = 3; el.width = el.height = 66 * d; const x = el.getContext('2d'); x.scale(d, d); const g = x.createLinearGradient(0, 0, 0, 66); g.addColorStop(0, '#463d8a'); g.addColorStop(1, '#1f1b4c'); x.fillStyle = g; x.fillRect(0, 0, 66, 66); Look.glow(x, 33, 33, 34, SPELLS[id].color, 0.35); Look.ink(x, id, 33, 33, 36, SPELLS[id].color, 5); }

  function home() {
    M = null; Sound.music = false; dress(); const nx = nextFoe();
    put($('home'), `<div class="bar">${/\/spell-draw\//.test(location.pathname) ? '<button class="chip" data-do="all">All games</button>' : '<span></span>'}<button class="chip" data-do="lang" aria-label="Language"><b class="${lang === 'en' ? 'l' : ''}">EN</b> <b class="${lang === 'ru' ? 'l' : ''}">РУ</b></button><button class="chip" data-do="set">Settings</button></div><h1 aria-label="Spell Draw">${Look.letters(lang === 'ru' ? 'Магия\nрун' : 'Spell\nDraw')}</h1><div class="push"></div>
      <div class="acts"><div class="rankline"><div class="split"><span>Rank ${G.rank}, ${TITLES[G.rank - 1]}</span><span>${Math.floor(G.dust)} stardust</span></div><div class="meter"><i style="width:${rankPct()}%"></i></div></div>
      <button class="btn a big" data-do="adv">Adventure<small>${nx ? (S.circle ? circleName() + '. ' : '') + 'Next: ' + nx.name : 'Every foe beaten'}</small></button>
      <div class="tidy"><button data-do="two"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="3.2"/><circle cx="16.5" cy="9" r="2.7"/><path d="M2.5 19c.6-3.6 2.7-5.3 5.5-5.300s4.9 1.7 5.5 5.300M15.5 14.200c3.2-.4 5.4 1.3 6 4.8"/></svg><span>Two players</span></button><button data-do="tower"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7 21V9h10v12M5 9V4h3v2h2.500V4h3v2H16V4h3v5zM10.5 21v-4a1.5 1.5 0 0 1 3 0v4"/></svg><span>Tower</span></button><button data-do="gear"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 15 9M13 5.500l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8zM19 3v3M17.5 4.500h3M20 12v2.500M18.7 13.200h2.6"/></svg><span>Gear</span>${G.fresh.length ? '<em></em>' : ''}</button><button data-do="book"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.500C10 4.8 7 4.5 3.5 5v13.500c3.5-.5 6.5-.2 8.5 1.5 2-1.7 5-2 8.5-1.500V5C17 4.5 14 4.8 12 6.500zM12 6.500V20"/></svg><span>Spellbook</span></button><button data-do="rush"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21V9.500a6 6 0 0 1 12 0V21M4 21h16"/><circle cx="14.5" cy="14.5" r=".9" fill="currentColor"/></svg><span>Doors</span></button></div></div>`);
    on($('home'), { all: () => { save(); location.href = '../../index.html'; }, lang: () => { setLang(lang === 'ru' ? 'en' : 'ru'); home(); }, set: settings, adv: () => S.taught.filter(k => START.includes(k)).length < 3 ? school() : ladder(), two: twoSetup, rush, tower: towerStart, gear: () => gear(), book: () => book() });
    if (START.some(k => !S.taught.includes(k))) $('home').querySelector('[data-do=rush]').disabled = true;
    if (S.beat < 3) $('home').querySelector('[data-do=tower]').disabled = true; show('home');
    if (S.gift) { const n = S.gift; S.gift = 0; save(); card(`<h2>Welcome back</h2><p>Duels now earn chests, stardust and ranks. Here ${n === 1 ? 'is a chest' : 'are ' + n + ' chests'} for the rivals you already beat.</p><button class="btn a" data-do="go">Open</button>`, { go: () => flow(Array(n).fill(openChest), home) }); }
  }
  function settings() {
    const chip = (on, a, v, t) => `<button class="chip ${on ? 'on' : ''}" style="flex:1" data-do="${a}" data-v="${v}">${t}</button>`;
    page('Settings', `<div class="list"><button class="btn b" data-do="how">How to play</button><h2 class="sub">Language</h2><div class="pair">${chip(lang === 'en', 'lang', 'en', 'English')}${chip(lang === 'ru', 'lang', 'ru', 'Русский')}</div><h2 class="sub">Sound</h2><div class="pair">${chip(S.sound, 'snd', 1, 'On')}${chip(!S.sound, 'snd', 0, 'Off')}</div><h2 class="sub">Start over</h2><p>Erases your progress in this game and begins again from the first lesson. Other games are not touched.</p><button class="btn" data-do="reset">Reset progress</button></div>`,
      { how: () => howTo(settings), lang: v => { setLang(v); settings(); }, snd: v => { S.sound = v === '1'; Sound.on = S.sound; save(); settings(); }, reset: () => card(`<h2>Erase everything?</h2><p>You will lose rank ${G.rank}, ${Object.keys(G.own).length - 2} pieces of gear, ${known().length} runes and every record, including two-player wins. This cannot be undone.</p><button class="btn b" data-do="no">Keep my progress</button><button class="btn a" data-do="yes">Erase everything</button>`, { no: () => $('pop').classList.remove('on'), yes: () => { wiped = true; try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); } }) });
  }
  function howTo(back = home) {
    const row = (ic, t, d) => `<div class="row">${ic.map(k => `<canvas data-r="${k}" style="width:${ic.length > 1 ? 44 : 60}px;height:${ic.length > 1 ? 44 : 60}px"></canvas>`).join('')}<div><b>${t}</b><span>${d}</span></div></div>`;
    page('How to play', `<div class="list">` + row(['ember'], '1. Draw a rune', 'Use one finger on the dark area. Any size works. Each rune is one line, without lifting.') + row(['spark'], '2. Watch your mana', 'The blue bar is mana. Every rune costs some. It refills by itself.') + row(['ward'], '3. Block', 'The box beside your rival shows the rune they are drawing. Draw a circle to block it.') + row(['ember', 'frost'], '4. Beat their rune', 'Ember beats Frost. Frost beats Boulder. Boulder beats Thunder. Thunder beats Ember.') + row(['spark', 'ember'], '5. Make combos', 'Some runes are stronger right after another. A gold star shows which one to draw next.') + row(['frost', 'boulder'], '6. Mix your runes', 'Repeating a rune makes it weaker. Using different runes makes them stronger.') + '<p>Forgot a shape? Tap a rune in the bottom row to see how to draw it.</p></div>', {}, back);
    $('page').querySelectorAll('[data-r]').forEach(el => runeIcon(el, el.dataset.r));
  }
  const rankPct = () => G.rank >= 20 ? 100 : G.xp / need(G.rank) * 100;
  const nextFoe = () => gate() || RIVALS[pos()];

  /* ---------- rewards ---------- */
  const flow = (q, done) => { const f = q.shift(); f ? f(() => flow(q, done)) : done(); }; // one card after another
  function icon(el, id) { const d = 3; el.width = el.height = 66 * d; const x = el.getContext('2d'); x.scale(d, d); item(x, id); }
  const icons = root => root.querySelectorAll('[data-i]').forEach(el => icon(el, el.dataset.i));
  function openChest(then) {
    G.fresh = G.fresh.filter(k => G.own[k]); card(`<h2>You earned a chest</h2><canvas id="ch" width="480" height="420" style="width:160px;height:140px"></canvas><button class="btn a" data-do="open">Open it</button>`, { open: () => { clearInterval(tm); reveal(then); } });
    const x = $('ch').getContext('2d'); let k = 0; const tm = setInterval(() => { if (!$('ch')) return clearInterval(tm); k += 0.033; x.setTransform(3, 0, 0, 3, 0, 0); x.clearRect(0, 0, 160, 140); chest(x, k, false); }, 33);
  }
  function reveal(then, forced) {
    const id = forced || Progress.loot(G, known()); Sound.play('chest');
    if (!id) { G.dust += 120; save(); card(`<h2>120 stardust</h2><p>You already own every piece of gear, so the chest was full of dust.</p><button class="btn a" data-do="go">Next</button>`, { go: then }); return; }
    const I = ITEMS[id], cur = G.wear[I.slot]; G.own[id] = 1; G.fresh.push(id); save(); const set = Object.values(SETS).find(q => q.items.includes(id));
    card(`<div class="reveal"><canvas data-i="${id}" style="width:120px;height:120px;border:4px solid var(--ink);border-radius:24px"></canvas></div><h2>${I.name}</h2><p style="margin-bottom:4px"><span class="tag" style="background:${TIERCOL[I.tier]}">${TIER[I.tier]} ${I.slot}</span></p><p>${I.tip(1)}.</p>${set ? `<p style="font-size:14px">${set.name}: ${set.items.filter(k => G.own[k]).length} of 3. Wear all three: ${set.tip.toLowerCase()}.</p>` : ''}<button class="btn a" data-do="wear">${cur === 'none' ? 'Put it on' : 'Wear instead of ' + ITEMS[cur].name}</button><button class="btn" data-do="keep">Keep it for later</button>`, { wear: () => { G.wear[I.slot] = id; G.fresh = G.fresh.filter(k => k !== id); save(); then(); }, keep: then }); icons($('card'));
  }
  function pickTwist(id, then) { card(`<canvas id="who" style="width:88px;height:88px;border-radius:20px"></canvas><h2>${SPELLS[id].name} mastered</h2><p>Choose how it changes. You can switch any time in the Spellbook.</p>` + twistsFor(id).map(t => `<button class="row" data-do="t" data-v="${t}"><div><b>${TWISTS[t].name}</b><span>${TWISTS[t].tip}</span></div></button>`).join(''), { t: v => { G.twist[id] = v; save(); Sound.play('level'); then(); } }); runeIcon($('who'), id); }
  function nearest() { // the closest thing to look forward to
    const l = []; for (const s of ['wand', 'robe', 'relic']) { const id = G.wear[s], c = upCost(id, G.own[id] || 1); if (c && ITEMS[id].tier) l.push([G.dust / c, G.dust >= c ? `You can upgrade ${ITEMS[id].name} now` : `${Math.ceil(c - G.dust)} stardust to upgrade ${ITEMS[id].name}`]); }
    for (const id of known()) { const n = G.casts[id] || 0, q = lvl(n); if (q < 5 && n) l.push([n / CASTS[q + 1], `${CASTS[q + 1] - n} more ${SPELLS[id].name} to reach level ${q + 1}${q === 2 ? ' and change how it works' : ''}`]); }
    const k = INKS.find(q => q.rank === G.rank + 1); if (k) l.push([rankPct() / 100, `${k.name} at rank ${k.rank}`]); if (G.rank === 4) l.push([0.9, 'Legendary gear from rank 5']);
    l.sort((a, b) => Math.min(b[0], 1) - Math.min(a[0], 1)); return l.length ? l[0][1] : '';
  }
  /* the one results screen for rivals, bosses and tower floors */
  function results(win, o) { // o: title, text, mult, boss, extra (cards), buttons [[label, class, action]]
    const g = Progress.settle(G, Object.assign(M.tally, { win: win ? 1 : 0 }), { win, mult: o.mult || 1, known: known(), taught: S.taught, boss: o.boss }); save();
    const q = []; for (let i = 0; i < g.chests; i++) q.push(openChest); for (const t of g.spells) if (t.l >= 3 && !G.twist[t.id]) q.push(n => pickTwist(t.id, n)); q.push(...(o.extra || []));
    card(`<h2>${o.title}</h2><p style="margin-bottom:2px">${o.text}</p>
      <div class="split"><span>${g.ranks ? 'Rank up! ' : ''}Rank ${G.rank}, ${TITLES[G.rank - 1]}</span><span>+${g.dust} stardust</span></div><div class="meter"><i id="rb" style="width:${g.ranks ? 0 : g.xp0 / need(G.rank) * 100}%"></i></div>
      <div class="split" style="align-items:center"><span>${g.chests ? (g.chests > 1 ? g.chests + ' chests earned!' : 'Chest earned!') : 'Next chest'}</span><span class="dots">${[0, 1, 2, 3, 4].map(i => `<i class="${g.chests || i < G.chest ? 'f' : ''}"></i>`).join('')}</span></div>
      ${g.spells.map(t => `<span class="up">${SPELLS[t.id].name} level ${t.l}</span>`).join('')}
      ${g.goals.map(t => `<div class="goal ok">Goal done: ${t}</div>`).join('')}${goalRows()}
      <p style="font-size:14px;margin:8px 0 12px">${nearest()}</p>` + o.buttons.map((b, i) => `<button class="btn ${b[1]}" data-do="b" data-v="${i}">${b[0]}</button>`).join(''), { b: v => flow(q, o.buttons[v][2]) });
    if (g.ranks) Sound.play('level'); requestAnimationFrame(() => requestAnimationFrame(() => { const e = $('rb'); if (e) e.style.width = rankPct() + '%'; }));
  }
  const goalRows = () => G.goals.map(g => { const q = GOALS[g.id]; return `<div class="goal">${q.text}${q.n > 1 ? ', ' + Math.floor(g.v) + ' of ' + q.n : ''}<div class="meter s t"><i style="width:${g.v / q.n * 100}%"></i></div></div>`; }).join('');

  /* ---------- gear ---------- */
  function gear() {
    M = null; Sound.music = false; dress(); const m = Progress.mods(G), slots = [['wand', 'Wands'], ['robe', 'Robes'], ['relic', 'Relics']];
    page('Gear', `<div class="row" style="background:#bfeaf5;padding:8px 14px"><canvas id="me" style="width:104px;height:104px"></canvas><div><b>Rank ${G.rank}, ${TITLES[G.rank - 1]}</b><span>${Math.round(100 + m.hp + (S.charms.includes('robes') ? 20 : 0))} health</span><span>${Math.floor(G.dust)} stardust</span><span>${m.set ? SETS[m.set].name + ': ' + SETS[m.set].tip : 'Wear 3 pieces of one set for a bonus'}</span></div></div><div class="list">` +
      slots.map(([s, t]) => { const all = Object.keys(ITEMS).filter(k => ITEMS[k].slot === s && ITEMS[k].tier), l = all.filter(k => G.own[k]); return `<h2 style="margin:10px 0 8px">${t}</h2>` + (l.length ? '' : '<p>None yet. Chests hold relics.</p>') + l.map(k => { const c = upCost(k, G.own[k]); return `<button class="row ${G.wear[s] === k ? 'now' : ''}" data-do="it" data-v="${k}"><canvas data-i="${k}"></canvas><div><b>${ITEMS[k].name}</b><span>${ITEMS[k].tip(G.own[k])}</span></div><div class="end">${G.wear[s] === k ? 'Worn' : G.fresh.includes(k) ? 'New' : ''}<br>Level ${G.own[k]}${c && G.dust >= c && G.wear[s] === k ? '<br>Upgrade' : ''}</div></button>`; }).join('') + (l.length < all.length ? `<div class="row lock" style="min-height:48px;padding-left:14px"><div><b>${all.length - l.length} more to find</b></div></div>` : ''); }).join('') +
      `<h2 style="margin:10px 0 8px">Ink</h2><div style="display:flex;flex-wrap:wrap;gap:8px">` + INKS.map((k, i) => `<button class="chip ${G.ink === i ? 'on' : ''}" ${k.rank > G.rank ? 'disabled style="opacity:.55"' : `data-do="ink" data-v="${i}"`}>${k.name}${k.rank > G.rank ? ', rank ' + k.rank : ''}</button>`).join('') + '</div></div>',
      { it: itemCard, ink: v => { G.ink = +v; save(); gear(); } });
    icons($('page')); G.fresh = []; save(); const el = $('me'); el.width = el.height = 312; const x = el.getContext('2d'); x.scale(3, 3); x.translate(46, 100); x.scale(0.66, 0.66); wizard(x, 'p1', { t: 1, cast: 0.2 });
  }
  function itemCard(id) {
    const I = ITEMS[id], l = G.own[id], c = upCost(id, l), worn = G.wear[I.slot] === id, set = Object.values(SETS).find(q => q.items.includes(id)), top = $('page').querySelector('.list').scrollTop, back = () => { gear(); $('page').querySelector('.list').scrollTop = top; };
    card(`<canvas data-i="${id}" style="width:96px;height:96px;border:4px solid var(--ink);border-radius:20px"></canvas><h2>${I.name}</h2><p style="margin-bottom:4px"><span class="tag" style="background:${TIERCOL[I.tier]}">${TIER[I.tier]} ${I.slot}, level ${l}</span></p><p>${I.tip(l)}.</p>${set ? `<p style="font-size:14px">${set.name}: ${set.items.map(k => ITEMS[k].name).join(', ')}. ${set.tip}.</p>` : ''}
      ${c ? `<p style="font-size:14px">Level ${l + 1}: ${I.tip(l + 1) === I.tip(l) ? (I.slot === 'wand' ? 'all spells hit harder' : I.slot === 'robe' ? '5 more health' : 'stronger') : I.tip(l + 1)}${I.slot === 'robe' && I.tip(l + 1) !== I.tip(l) ? ', and 5 more health' : ''}.</p><button class="btn c" data-do="up" ${G.dust < c ? 'disabled' : ''}>Upgrade for ${c}<small>You have ${Math.floor(G.dust)} stardust</small></button>` : ''}${worn ? '' : '<button class="btn a" data-do="wear">Wear it</button>'}<button class="btn" data-do="no">Close</button>`,
      { up: () => { G.dust -= c; G.own[id]++; save(); Sound.play('level'); itemCard(id); }, wear: () => { G.wear[I.slot] = id; save(); back(); }, no: back }); icons($('card'));
  }
  const page = (title, html, map, back = home) => { put($('page'), `<div class="bar"><button class="chip" data-do="back">Back</button><h2>${title}</h2><span style="width:62px"></span></div>` + html); on($('page'), Object.assign({ back }, map)); show('page'); };

  /* lessons: one rune, a two-rune combo, or a charged cast */
  function lesson(id, then, opt = {}) {
    const seq = opt.seq || [id], n = opt.n || 3; let at = 0;
    begin({ mode: 'lesson', sky: 0, target: seq[0], title: opt.title || 'New rune: ' + SPELLS[id].name, hint: opt.hint || SPELLS[id].tip, steps: n, done: 0, free: true, need: 9,
      opts: () => [{ spells: opt.spells || (seq.length > 1 || opt.charge ? seq : known().filter(k => START.includes(k)).concat(START.includes(id) ? [] : id)) }, {}], restart: () => lesson(id, then, opt),
      onCast(e) {
        if (M.done >= M.steps || e.id !== seq[at]) return;
        if (opt.charge && !e.charged) { M.side[0].note = { text: 'Keep still at the end, then lift', t: -1, col: '#ffe9a8' }; return; }
        if (at === seq.length - 1 && seq.length > 1 && !e.combo) { at = 0; M.target = seq[0]; M.side[0].note = { text: 'Too slow. Start again with ' + SPELLS[seq[0]].name, t: -1, col: '#ffe9a8' }; return; }
        at = (at + 1) % seq.length; M.target = seq[at]; if (at) return;
        if (++M.done >= M.steps) { const m = M; setTimeout(() => { if (M !== m) return; Sound.play('win'); taught(opt.key || id); M.target = null; then(); }, 1500); }
      } });
  }
  const taught = k => { if (!S.taught.includes(k)) S.taught.push(k); save(); };
  function school() { const id = START.find(k => !S.taught.includes(k)); if (!id) { card(`<h2>You know three runes</h2><p>The box beside your rival shows the rune they are drawing. Draw a circle to block it.</p><p>Use different runes. Repeating the same one makes it weaker.</p><button class="btn a" data-do="go">Next</button>`, { go: ladder }); return; } lesson(id, school, { n: 2, spells: START.slice(0, START.indexOf(id) + 1) }); }
  const teachCombo = (q, then, n = 2) => lesson(q.b, then, { key: 'combo', seq: [q.a, q.b], n, title: q.name, hint: SPELLS[q.a].name + ', then ' + SPELLS[q.b].name + ' within 4 seconds. ' + q.tip });
  const teachCharge = then => lesson('ember', then, { key: 'charge', charge: true, n: 2, title: 'Charged cast', hint: 'Draw the rune, keep your finger still until it glows, then lift it.' });
  function pending() { // something new the player has not been shown yet
    if (!S.taught.includes('combo')) return { key: 'combo', name: 'Combos', tip: 'Some runes are stronger right after another one. A gold star shows which one to draw next.', go: () => teachCombo(COMBOS[0], ladder) };
    const id = known().find(k => !S.taught.includes(k)); if (id) return { key: id, id, name: SPELLS[id].name, tip: SPELLS[id].tip, go: () => lesson(id, ladder) };
    if (S.beat >= 1 && !S.taught.includes('charge')) return { key: 'charge', name: 'Charged casts', tip: 'Keep your finger still at the end of a rune. The spell gets 50% stronger and costs 2 more mana.', go: () => teachCharge(ladder) };
    return null;
  }

  /* adventure */
  function ladder() {
    M = null; Sound.music = false;
    if (S.charms.length < S.beat && pickCharms(S.charms, known()).length) return show('page'), $('page').innerHTML = '', reward(RIVALS[S.beat - 1]); // app was closed before the charm was chosen
    if (!S.story && !S.circle) { S.story = 1; save(); show('page'); $('page').innerHTML = ''; card(`<h2>${Story.INTRO[0]}</h2><p>${Story.INTRO[1]}</p><button class="btn a" data-do="go">Find the moon</button>`, { go: ladder }); return; }
    const nw = pending(); if (nw) { show('page'); $('page').innerHTML = ''; card(`${nw.id ? '<canvas id="who" style="width:110px;height:110px;border-radius:24px"></canvas>' : ''}<h2>New move: ${nw.name}</h2><p>${nw.tip}</p><button class="btn a" data-do="go">Learn it</button><button class="btn" data-do="no">Skip</button>`, { go: nw.go, no: () => { taught(nw.key); ladder(); } }); if (nw.id) runeIcon($('who'), nw.id); return; }
    const g = gate(), p = pos(), rows = [];
    RIVALS.forEach((r, i) => { const open = i < p || (i === p && !g); rows.push({ r, i, open, now: open && i === p, end: S.gold.includes(r.id) && !S.circle ? 'Brutal<br>beaten' : i < p ? 'Beaten' : open ? 'Fight' : '' }); if (i % 3 === 1) { const k = S.circle * 10 + i, o = i < p, dn = S.doors.includes(k); rows.push({ r: { name: 'Locked door' }, door: k, open: o, end: dn ? 'Opened' : o ? 'Chest' : '', line: dn ? 'It swings open and says hello.' : o ? 'Answer five questions by drawing. Win a chest.' : 'Somewhere behind this rival' }); } const b = BOSSES.find(q => q.at === i + 1); if (b) { const o = p >= b.at; rows.push({ r: b, b, open: o, now: g === b, end: bossDone(b) ? 'Beaten' : 'Boss' }); } });
    page(S.circle ? circleName() : 'Adventure', `<div style="display:flex;gap:8px;margin-bottom:8px"><button class="chip ${S.brutal ? '' : 'on'}" style="flex:1" data-do="mode" data-v="0">Fair</button><button class="chip ${S.brutal ? 'on' : ''}" style="flex:1" data-do="mode" data-v="1">Brutal, 60% more dust</button></div><div class="list">` +
      rows.map((q, n) => `<button class="row ${q.now ? 'now' : q.open ? '' : 'lock'}" ${q.b && !q.open ? 'style="border-style:dashed"' : ''} data-do="r" data-v="${n}"><canvas></canvas><div><b>${q.open || q.b || q.door != null ? q.r.name : 'Rival ' + (q.i + 1)}</b><span>${q.door != null ? q.line : q.open ? q.r.line : q.b ? 'Boss. Guards the ' + ITEMS[q.b.drop].name + '.' : g && q.i === p ? 'Beat ' + g.name + ' first' : 'Beat rival ' + q.i + ' first'}</span></div><div class="end">${q.end}</div></button>`).join('') + `<h2 style="margin:12px 0 4px">Goals</h2>${goalRows()}</div>`,
      { mode: v => { S.brutal = v === '1'; save(); ladder(); }, r: v => { const q = rows[+v]; if (q.open) q.door != null ? doors(q.door) : q.b ? meetBoss(q.b) : meet(q.i); } });
    $('page').querySelectorAll('.row canvas').forEach((el, n) => { const q = rows[n]; if (q.door != null) { el.width = el.height = 198; const x = el.getContext('2d'); x.scale(3, 3); x.fillStyle = q.open ? '#c9c4ee' : '#b9b7ab'; x.fillRect(0, 0, 66, 66); doorArt(x, 33, 62, 0.42, S.doors.includes(q.door) ? 1 : 0, 0, null); } else if (q.b) face(el, q.b.id, q.open ? '#ffb9ae' : '#8f8a96', q.open ? 0 : 1); else if (!q.open) { const x = el.getContext('2d'); el.width = el.height = 66; x.fillStyle = '#b9b7ab'; x.fillRect(0, 0, 66, 66); x.fillStyle = '#5d6379'; x.font = '900 34px ' + FONT; x.textAlign = 'center'; x.fillText('?', 33, 45); } else face(el, q.r.id, ['#bfeaf5', '#ffd9a8', '#d8f0c0', '#c9c4ee'][n % 4]); });
    const now = $('page').querySelector('.now'); if (now) now.scrollIntoView({ block: 'center' });
  }
  const weatherFor = i => S.circle ? [null, 'wind', 'moon', null, 'fog', 'flood'][(i * 5 + S.circle) % 6] : null; // from Circle II, some duels have strange skies
  const myMods = foeId => { const m = Progress.mods(G); if (S.help === foeId) m.hp += Math.round((100 + m.hp) * 0.25); return m; };
  const lost = {}; // losses in a row, per foe
  function lossText(r) { const d = M.duel.p[1], left = Math.max(1, Math.round(d.hp / d.max * 100)); return left <= 25 ? `So close. ${r.name} had ${left}% left.` : tipFor(r); }
  function lossButtons(id, again) { lost[id] = (lost[id] || 0) + 1; const b = [['One more try', 'a', again]]; if (lost[id] >= 3 && S.help !== id) b.push(['Try with 25% more health', 'b', () => { S.help = id; save(); again(); }]); b.push(['Back', '', ladder]); return b; }
  function meet(i) {
    const r = RIVALS[i], kn = r.spells.map(s => SPELLS[s].name).join(', '), w = weatherFor(i);
    card(`<canvas id="who" style="width:132px;height:132px;border-radius:24px"></canvas><h2>${r.name}</h2><p>“${S.circle ? Story.LINES[r.id].again : Story.LINES[r.id].say}”</p>${tricksOf(r, S.circle).map(t => `<p style="font-size:15px;margin:4px 0"><b>${TRICKS[t].name}</b> ${TRICKS[t].tip}</p>`).join('')}<p style="font-size:14px">Runes: ${kn}</p>${w ? `<p><b>${SKY[w].name}.</b> ${SKY[w].tip}</p>` : ''}<button class="btn a" data-do="go">Duel, best of 3${S.brutal ? ', brutal' : ''}</button><button class="btn" data-do="no">Not yet</button>`, { go: () => fight(i), no: () => $('pop').classList.remove('on') });
    face($('who'), r.id, '#bfeaf5');
  }
  function fight(i) {
    const r = RIVALS[i], brutal = S.brutal, key = r.id + S.circle, old = S.match && S.match.id === key && S.match.brutal === brutal ? S.match.rounds : [0, 0];
    begin({ rival: r, tricks: tricksOf(r, S.circle), brain: tune(r.c, brutal, S.circle * 2), weather: weatherFor(i), sky: [0, 0, 2, 1, 1, 0, 2, 3, 3, 3][i], rounds: old.slice(), opts: () => [{ spells: known(), charms: S.charms, mods: myMods(r.id) }, foe(r, i, S.circle, brutal)], restart: () => { S.match = null; fight(i); },
      keep() { S.match = Math.max(...M.rounds) >= 2 ? null : { id: key, brutal, rounds: M.rounds.slice() }; save(); },
      finish(w) {
        const mult = (brutal ? 1.6 : 1) * (1 + S.circle * 0.25 + i * 0.04);
        if (w) return results(false, { title: r.name + ' wins this one', text: lossText(r), mult, buttons: lossButtons(r.id, () => fight(i)) });
        lost[r.id] = 0; S.help = null; const first = i === pos(); if (first) { if (S.circle) S.run++; else S.beat++; } if (brutal && !S.gold.includes(r.id)) S.gold.push(r.id);
        const extra = first && !S.circle ? [n => reward(r, n)] : [];
        results(true, { title: 'You beat ' + r.name + '!', text: first ? (S.circle ? r.name + ' wants to see how far you get.' : Story.LINES[r.id].after) : r.name + ' bows politely.', mult: first ? mult : mult * 0.8, extra, buttons: first ? [['Next', 'a', ladder]] : [['Duel again', 'a', () => fight(i)], ['Back', '', ladder]] });
      } });
  }
  function meetBoss(b) {
    card(`<canvas id="who" style="width:160px;height:160px;border-radius:24px"></canvas><h2>${b.name}</h2><p>“${b.line}”</p><p><b>${b.hint}</b></p>${G.own[b.drop] ? '' : `<p style="font-size:15px">Guards the ${ITEMS[b.drop].name}</p>`}<button class="btn a" data-do="go">Fight the boss${S.brutal ? ', brutal' : ''}</button><button class="btn" data-do="no">Not yet</button>`, { go: () => fightBoss(b), no: () => $('pop').classList.remove('on') }); face($('who'), b.id, '#ffb9ae');
  }
  function fightBoss(b) {
    const brutal = S.brutal;
    begin({ rival: b, boss: b, need: 1, brain: tune(b.c, brutal, S.circle), sky: { golem: 1, kraken: 2, dragon: 3 }[b.id], opts: () => [{ spells: known(), charms: S.charms, mods: myMods(b.id) }, foe(b, b.at, S.circle, brutal)], restart: () => fightBoss(b),
      finish(w) {
        const mult = (brutal ? 1.6 : 1) * (1 + S.circle * 0.25);
        if (w) return results(false, { title: b.name + ' is still standing', text: lossText(b), mult, buttons: lossButtons(b.id, () => fightBoss(b)) });
        lost[b.id] = 0; S.help = null; const first = !bossDone(b), end = first && b.id === 'dragon'; if (first) G.boss[b.id] = S.circle + 1;
        const extra = !G.own[b.drop] ? [n => reveal(n, b.drop)] : [], was = circleName(); if (end) { S.circle++; S.run = 0; }
        if (end) extra.push(n => { card(`<h2>${S.circle === 1 ? 'You are the Grand Magus!' : was + ' is complete!'}</h2><p>${S.circle === 1 ? Story.END + '</p><p>' : ''}${circleName()} opens. Every rival has learned a second trick. Your gear, runes and ranks stay with you.</p><button class="btn a" data-do="go">Onward</button>`, { go: n }); });
        results(true, { title: b.name + ' falls!', text: first && !S.circle || end && S.circle === 1 ? Story.LINES[b.id].after : first ? 'That one will be talked about.' : 'Down again.', mult, boss: true, extra, buttons: [['Next', 'a', ladder]] });
      } });
  }
  function tipFor(r) { if (r.hint) return 'Tip: ' + r.hint; const has = known(), cs = Object.entries(BEATS).filter(([a, b]) => has.includes(a) && r.spells.includes(b)).map(([a]) => VERB[a].replace('!', '')); if (cs.length && Math.random() < 0.7) return 'Tip: ' + cs[Math.floor(Math.random() * cs.length)] + '. Cast it while theirs is in the air.'; return 'Tip: keep 2 mana for a Ward, and watch the box beside your rival.'; }
  function pickCharms(have, spells) { const c = Object.keys(CHARMS).filter(k => !have.includes(k) && (!CHARMS[k].need || spells.includes(CHARMS[k].need))); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c.slice(0, 3); }
  const charmRows = l => l.map(k => `<button class="row" data-do="c" data-v="${k}"><div><b>${CHARMS[k].name}</b><span>${CHARMS[k].tip}</span></div></button>`).join('');
  function reward(r, next = ladder) {
    const l = pickCharms(S.charms, known()); if (!l.length) return next();
    card(`<h2>Choose a charm</h2><p>A keepsake from ${r.name}. It works in every duel from now on.</p>` + charmRows(l), { c: k => { S.charms.push(k); save(); next(); } });
  }

  /* tower: one health bar, no end, a boss on every fifth floor */
  const freshClimb = () => { const m = Progress.mods(G); S.tower = { floor: 1, hp: 100 + m.hp, charms: [] }; save(); };
  function towerStart() { if (S.beat < 3) return; if (S.tower) card(`<h2>Your climb is waiting</h2><p>Floor ${S.tower.floor}, ${Math.round(S.tower.hp)} health left.</p><button class="btn a" data-do="go">Keep climbing</button><button class="btn" data-do="new">Start over</button><button class="btn" data-do="no">Back</button>`, { go: climb, new: () => { S.tower = null; towerStart(); }, no: home }); else card(`<h2>The Tower</h2><p>Win duels to climb. Your health carries over, and each win heals you a little. Every fifth floor has a boss. How high can you get?</p><button class="btn a" data-do="go">Climb</button><button class="btn" data-do="no">Back</button>`, { go: () => { freshClimb(); climb(); }, no: home }); }
  function climb() {
    const w = S.tower, f = w.floor, b = f % 5 === 0 ? BOSSES[(f / 5 - 1) % 3] : null, r = b || RIVALS[(f * 7 + 2) % RIVALS.length], base = RIVALS[Math.min(9, f + 1)], kn = known(), op = b ? { spells: b.spells, hp: Math.round(b.hp * (0.55 + f * 0.03)), armor: b.armor } : { spells: r.spells, hp: 65 + f * 8 }; op.mods = { dmg: 0.95 + f * 0.035 };
    begin({ rival: r, boss: b, floor: f, need: 1, brain: b ? tune(b.c, false, Math.max(0, f - 10)) : Object.assign(tune(base.c, false, Math.max(0, f - 8)), { style: r.c.style }), sky: (f >> 1) % 4, opts: () => [{ spells: kn, charms: w.charms, now: w.hp, mods: Progress.mods(G) }, op], restart: null,
      finish(lose) {
        const mult = 0.8 + f * 0.05;
        if (lose) { const best = f > S.best; S.best = Math.max(S.best, f); S.tower = null; return results(false, { title: 'You reached floor ' + f, text: (best ? 'A new best! ' : 'Best so far: floor ' + S.best + '. ') + lossText(r), mult, buttons: [['Climb again', 'a', () => { freshClimb(); climb(); }], ['Menu', '', home]] }); }
        const p = M.duel.p[0]; w.hp = Math.min(p.max, p.hp + (b ? 60 : 30)); w.floor++; S.best = Math.max(S.best, w.floor); const l = f % 2 || b ? pickCharms(w.charms, kn) : [];
        const extra = l.length ? [n => card(`<h2>Choose a blessing</h2><p>It lasts for this climb.</p>` + charmRows(l), { c: k => { w.charms.push(k); if (k === 'robes') w.hp += 20; save(); n(); } })] : [];
        results(true, { title: `Floor ${f} cleared`, text: `${Math.round(w.hp)} health for floor ${f + 1}.${(f + 1) % 5 ? '' : ' A boss is waiting there.'}`, mult, boss: !!b, extra, buttons: [['Next floor', 'a', climb], ['Rest here', '', home]] });
      } });
  }

  /* two players, one phone: duel, race, or both against a boss */
  const HARD = ['Easy', 'Normal', 'Brutal'], TEAMRUNES = b => b.fly ? ['spark', 'ember', 'ward', 'mend', 'thunder', 'gale'] : EASY;
  function twoSetup() {
    const o = S.two, md = o.mode || 'boss', bs = BOSSES.find(b => b.id === o.boss) || BOSSES[0], hard = o.hard || 0, set = (k, v) => () => { o[k] = v; save(); twoSetup(); }, won = b => (S.team[b.id] || 0), row = (on, k, v, t, d, end = '') => `<button class="row ${on ? 'now' : ''}" data-do="set" data-v="${k}:${v}" style="padding-left:16px;min-height:62px"><div><b>${t}</b><span>${d}</span></div><div class="end">${end}</div></button>`;
    page('Two players', `<div class="list"><p>Put the phone flat between you. Each of you draws on your own end, at the same time.</p>
      <div style="display:flex;gap:8px;margin-bottom:12px">${[['boss', 'Together'], ['duel', 'Duel'], ['race', 'Race']].map(q => `<button class="chip ${md === q[0] ? 'on' : ''}" style="flex:1" data-do="set" data-v="mode:${q[0]}">${q[1]}</button>`).join('')}</div>` +
      (md === 'boss' ? `<p><b>1.</b> You are a team. Beat the boss in the middle.</p><p><b>2.</b> A yellow box shows a rune. Both of you draw your own to hit the boss hard.</p><p><b>3.</b> If one of you falls, the other keeps fighting until they get up.</p>` + BOSSES.map(b => row(b === bs, 'boss', b.id, b.name, b.hint, won(b) ? 'Beaten on ' + HARD[won(b) - 1] : '')).join('') + `<div style="display:flex;gap:8px;margin:2px 0 12px">${HARD.map((h, i) => `<button class="chip ${hard === i ? 'on' : ''}" style="flex:1" data-do="set" data-v="hard:${i}">${h}</button>`).join('')}</div>`
        : md === 'race' ? `<p>The same question appears on both ends. Draw the right rune first to get a point. After a wrong rune you wait one second. First to 7 wins.</p>` : `<p>Win 2 rounds to win the match. Use different runes: repeating one makes it weaker. A gold star shows a combo.</p>`) +
      row(!o.all, 'all', 0, 'A few runes', md === 'boss' ? 'A good first game: ' + TEAMRUNES(bs).map(k => SPELLS[k].name).join(', ') : '5 runes: Spark, Ember, Ward, Frost, Boulder') + row(o.all, 'all', 1, 'Full spellbook', 'All 15 runes and 12 combos') +
      `<p>${md === 'duel' && o.wins[0] + o.wins[1] ? `Matches won: red ${o.wins[0]}, green ${o.wins[1]}` : 'Tap any rune in the bottom row to see how to draw it.'}</p></div><button class="btn b" data-do="go">${md === 'boss' ? 'Fight ' + bs.name : md === 'race' ? 'Start race' : 'Start duel'}</button>`,
      { set: v => { const [k, x] = v.split(':'); set(k, k === 'all' ? x === '1' : k === 'hard' ? +x : x)(); }, go: md === 'boss' ? () => team(bs, hard) : md === 'race' ? race : duo });
  }
  function duo() { const sp = S.two.all ? ORDER : EASY; begin({ mode: 'two', sky: Math.floor(Math.random() * 3), opts: () => [{ spells: sp }, { spells: sp }], restart: duo, finish(w) { S.two.wins[w]++; save(); card(`<h2>${w ? 'Green' : 'Red'} wins the match</h2><p>Red ${S.two.wins[0]}, green ${S.two.wins[1]}</p><button class="btn b" data-do="go">Rematch</button><button class="btn" data-do="no">Menu</button>`, { go: duo, no: home }); } }); }
  function team(b, hard) {
    begin({ mode: 'coop', boss: b, hard, need: 1, spells: S.two.all ? ORDER : TEAMRUNES(b), sky: { golem: 1, kraken: 2, dragon: 3 }[b.id], restart: () => team(b, hard), finish(win) {
      const falls = M.co.falls[0] + M.co.falls[1], t = Math.round(M.co.t), nx = BOSSES[BOSSES.indexOf(b) + 1], first = win && (S.team[b.id] || 0) <= hard; if (first) S.team[b.id] = hard + 1; let dust = 0; if (win) { dust = 30 + hard * 20; G.dust += dust; } save();
      const left = Math.max(1, Math.round(M.co.hp / M.co.max * 100)), again = () => team(b, hard), b2 = win ? hard < 2 ? ['Try it on ' + HARD[hard + 1], () => { S.two.hard = hard + 1; team(b, hard + 1); }] : nx ? ['Next: ' + nx.name, () => { S.two.boss = nx.id; team(nx, hard); }] : null : hard ? ['Try it on ' + HARD[hard - 1], () => { S.two.hard = hard - 1; team(b, hard - 1); }] : null;
      card(`<h2>${win ? 'You beat ' + b.name + ' together' : b.name + ' is still standing'}</h2><p>${win ? `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')} on ${HARD[hard]}. ${falls ? 'You pulled each other up ' + falls + (falls > 1 ? ' times.' : ' time.') : 'Nobody fell!'} +${dust} stardust.` : `It had ${left}% left. ${b.hint}`}</p>${b2 ? `<button class="btn a" data-do="two">${b2[0]}</button>` : ''}<button class="btn b" data-do="go">Again</button><button class="btn" data-do="no">Menu</button>`, { two: b2 && b2[1], go: again, no: twoSetup });
    } });
  }
  function coopCast(hs) { // the boss turns to whoever it is dealing with
    const co = M.co, now = co.bots.map((b, i) => co.d[i].p[0].down ? -1 : b.now ? b.now.k + 0.01 : 0), want = now[1] > now[0] ? Math.PI : now[0] > now[1] ? 0 : M.want || 0; M.want = want; M.turn = lerp(M.turn || 0, want, 0.08);
    const s0 = M.bside[0], s1 = M.bside[1], q = co.d[0].p[1], z = wizScale(1) * (1 + (M.lift || 0) * 0.12); c.save(); c.translate(W / 2, H / 2); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(0, 0, 66 * u, 0, TAU); c.fill(); c.rotate(M.turn); c.translate(0, 34 * u); c.scale(z, z); boss(c, M.boss.id, { t: T, cast: Math.max(s0.cast, s1.cast), hit: Math.max(s0.hit, s1.hit), ko: co.won ? s0.ko : 0, mad: M.mad, cracked: q.cracked > 0, fly: q.fly > 0 }); c.restore();
    const one = () => { const s = M.side[0], z = wizScale(0), h = homes()[0], p = M.duel.p[0]; c.save(); c.translate(h[0], h[1]); c.scale(z, z); wizard(c, M.flip ? 'p2' : 'p1', { t: T + M.flip * 1.7, cast: s.cast, hit: s.hit, ko: s.ko, glow: s.cast > 0.1 ? s.glow : s.charged ? '#ffd23f' : s.stroke && s.stroke.length > 4 ? '#fff' : null }); c.restore(); if (p.pet) { const q = petAt(0); c.save(); c.translate(q[0], q[1]); c.scale(z, z); cat(c, T); c.restore(); } bubble(0); }; view(0, one); turned(() => view(1, one));
  }

  /* rune doors: questions answered by drawing. Alone for a chest or a record, or as a race */
  function doorArt(x, X, Y, z, open, glow, id) {
    x.save(); x.translate(X, Y); x.scale(z, z); x.lineJoin = 'round'; const arch = (w, h, col) => { x.fillStyle = col; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(-w, 0); x.lineTo(-w, -h + w); x.arc(0, -h + w, w, Math.PI, 0); x.lineTo(w, 0); x.closePath(); x.fill(); x.stroke(); };
    arch(62, 140, '#a08e7c'); arch(46, 122, open > 0.02 ? '#fff3b0' : '#4b3a6b'); x.save(); x.scale(Math.max(0.04, 1 - open), 1); x.translate(-46 * open, 0); arch(46, 122, '#b8743f'); x.lineWidth = 4; for (const k of [-16, 16]) { x.beginPath(); x.moveTo(k, -4); x.lineTo(k, -108); x.stroke(); } x.fillStyle = glow > 0 ? '#ffd23f' : '#ffe9a8'; x.beginPath(); x.arc(0, -66, 24 + glow * 6, 0, TAU); x.fill(); x.stroke(); if (id) glyph(x, id, 0, -66, 28, INK, 6); else { x.fillStyle = INK; x.beginPath(); x.arc(0, -70, 7, 0, TAU); x.fill(); x.fillRect(-3, -68, 6, 16); } x.restore(); x.restore();
  }
  function ask() { const D = M.door; D.q = Story.door(D.runes, D.level + D.n, Engine, D.q && D.q.text); D.k = [0, 0]; D.t = 0; D.busy = 0; D.lit = null; }
  function startDoors(o) { begin({ mode: o.race ? 'race' : 'door', need: 99, sky: o.sky || 0, door: Object.assign({ n: 0, lives: 3, score: [0, 0], jam: [0, 0], open: 0 }, o), opts: () => [{ spells: o.runes }, { spells: o.runes }], restart: o.again }); ask(); }
  function doorStep(dt) {
    const D = M.door, q = D.q; D.jam = D.jam.map(v => Math.max(0, v - dt)); D.t += dt; if (D.busy) { D.open = Math.min(1, D.open + dt * 3); if ((D.busy -= dt) <= 0) { D.busy = 0; D.open = 0; if (D.done) { M.phase = 'done'; Sound.music = false; window.PlayLog?.done(M.mode === 'race' ? { who: D.score[1] >= D.goal ? 2 : 1 } : D.goal > 900 ? { score: D.score[0] } : { win: D.score[0] >= D.goal }); D.finish(D); } else { D.n++; ask(); } } return; }
    if (D.t > (q.show || 0) + q.time * (D.race ? 1.6 : 1)) { Sound.play('fizzle'); miss(0, 'Too slow'); if (!D.race) return; D.busy = 1.3; D.lit = q.runes[0]; }
  }
  function miss(i, why) { const D = M.door, q = D.q; if (D.race) { D.jam[i] = 1.2; return; } D.lives--; M.shake = 9; D.busy = 1.5; D.lit = q.runes[D.k[0]]; D.wrong = true; M.side[0].note = { text: why + '. It was ' + SPELLS[D.lit].name, t: -0.5, col: '#ffb3a8' }; if (D.lives <= 0) D.done = true; }
  function doorDrawn(i, r, mark) {
    const D = M.door, q = D.q; if (D.busy || D.jam[i] > 0) return mark(D.busy ? null : { text: 'Wait', t: 0.6, col: '#ffb3a8' }, true); if (q.show && D.t < q.show) return mark({ text: 'Look first', t: 0.4, col: '#ffe9a8' }, true);
    if (!r.id) { Sound.play('fizzle'); return mark({ text: 'Not a rune. Try again', t: 0, col: '#ffe9a8' }, true); }
    if (r.id !== q.runes[D.k[i]]) { Sound.play('fizzle'); mark({ text: 'Not ' + SPELLS[r.id].name, t: 0, col: '#ffb3a8' }, true); miss(i, 'Not ' + SPELLS[r.id].name); return; }
    D.k[i]++; Sound.play('block'); mark({ text: D.k[i] < q.runes.length ? 'Yes! Next' : SPELLS[r.id].name + '!', t: 0.2, col: '#ffd23f' }, false); if (D.k[i] < q.runes.length) return;
    D.score[i]++; D.wrong = false; D.lit = r.id; D.busy = 0.8; Sound.play('win'); burst(W / 2, D.race ? H / 2 + (i ? -70 : 70) * u : H * 0.45, ['#ffd23f', '#fff', SPELLS[r.id].color], 34, 280, 8, 1); if (D.score[i] >= D.goal) D.done = true;
  }
  function doorPad(i, x, y0, w, team) { const D = M.door, q = D.q, look = q.show && D.t < q.show, f = look ? 1 - D.t / q.show : 1 - (D.t - (q.show || 0)) / (q.time * (D.race ? 1.6 : 1)); hpBar(x + 3, y0 + 13 * u, w - 6, 13 * u, clamp(D.busy ? 0 : f, 0, 1), 0, look ? '#8ff5ea' : f < 0.3 ? '#ff6b5e' : team);
    const n = D.race ? D.goal : 3, v = D.race ? D.score[i] : D.lives; for (let k = 0; k < n; k++) { c.beginPath(); starPath(c, W / 2 + (k - (n - 1) / 2) * 26 * u, y0 + 39 * u, 9 * u); c.fillStyle = k < v ? '#ffd23f' : 'rgba(255,255,255,.2)'; c.fill(); } }
  function doorScene() {
    const D = M.door, q = D.q, look = q.show && D.t < q.show, ask1 = (i, x, y, w) => { // the question card
      const h = (D.race ? 108 : 118) * u; c.fillStyle = '#fff6e0'; c.strokeStyle = INK; c.lineWidth = 5 * u; c.beginPath(); c.roundRect(x, y, w, h, 22 * u); c.fill(); c.stroke(); const cx = x + w / 2; if (M.phase === 'intro') { text(D.race ? 'First to ' + D.goal : 'Get ready', cx, y + h / 2, 24 * u, INK); return; }
      if (q.kind === 'memory') { const n = q.runes.length, bw = Math.min(64 * u, (w - 20 * u) / n); text(look ? 'Remember these' : 'Now draw them in order', cx, y + 22 * u, 18 * u, INK); q.runes.forEach((id, k) => { const X = cx + (k - (n - 1) / 2) * bw, on = look || k < D.k[i] || D.busy; if (on) glyph(c, id, X, y + 72 * u, bw * 0.6, look || k < D.k[i] ? SPELLS[id].color : '#a3a9c4', 6 * u); else text('?', X, y + 72 * u, 34 * u, k === D.k[i] ? '#ff6b5e' : '#a3a9c4'); }); return; }
      const wd = tr(q.text).split(' '), ln = ['']; for (const t of wd) { if ((ln[ln.length - 1] + t).length > 24) ln.push(''); ln[ln.length - 1] += t + ' '; } ln.forEach((t, k) => text(t.trim(), cx, y + h / 2 + (k - (ln.length - 1) / 2) * 28 * u, 23 * u, INK, { w: 900 })); };
    if (D.race) { const f = i => ask1(i, 14 * u, H / 2 + 28 * u, W - 28 * u); f(0); turned(() => f(1)); return; }
    const y = H * 0.6; c.save(); c.translate(W / 2, y); c.fillStyle = 'rgba(20,35,70,.25)'; c.beginPath(); c.ellipse(0, 4 * u, 110 * u, 14 * u, 0, 0, TAU); c.fill(); c.restore(); doorArt(c, W / 2, y, 1.5 * u, D.wrong ? 0 : D.open, D.lit ? 1 : 0, D.lit); text(D.title, W / 2, st + 38 * u, 24 * u, '#fff', { w: 900, line: 7 * u }); text(D.goal < 99 ? 'Door ' + Math.min(D.goal, D.score[0] + 1) + ' of ' + D.goal : D.score[0] + ' opened', W / 2, st + 68 * u, 18 * u, '#fff', { line: 5 * u }); ask1(0, 24 * u, st + 92 * u, W - 48 * u);
  }
  const race = () => startDoors({ race: true, runes: S.two.all ? ORDER : EASY, level: 2, goal: 7, sky: 1, again: race, finish(D) { const w = D.score[1] >= D.goal ? 1 : 0; card(`<h2>${w ? 'Green' : 'Red'} wins the race</h2><p>Red ${D.score[0]}, green ${D.score[1]}</p><button class="btn b" data-do="go">Again</button><button class="btn" data-do="no">Menu</button>`, { go: race, no: twoSetup }); } });
  function doors(k) { // a chest door on the adventure path
    if (S.doors.includes(k)) return rush(); const go = () => startDoors({ runes: known(), level: 1 + (k % 10) + S.circle * 5, goal: 5, title: 'Locked door', sky: 2, again: go, finish(D) { const ok = D.score[0] >= D.goal; if (ok) { S.doors.push(k); save(); } card(ok ? '<h2>The door opens</h2><p>Behind it is a very dusty chest.</p><button class="btn a" data-do="go">Take it</button>' : `<h2>The door stays shut</h2><p>You opened ${D.score[0]} of ${D.goal} locks. The questions change every time.</p><button class="btn a" data-do="go">Try again</button><button class="btn" data-do="no">Back</button>`, ok ? { go: () => openChest(ladder) } : { go, no: ladder }); } });
    card(`<h2>A locked door</h2><p>It asks five questions. Draw the right rune before time runs out. You can make two mistakes.</p><button class="btn a" data-do="go">Knock</button><button class="btn" data-do="no">Not now</button>`, { go, no: ladder });
  }
  function rush() { startDoors({ runes: known(), level: 1, goal: 999, title: 'Rune doors', sky: 3, again: rush, finish(D) { const n = D.score[0], best = n > S.rush, d = Math.min(60, n * 2); if (best) S.rush = n; G.dust += d; save(); card(`<h2>${n} doors opened</h2><p>${best ? 'A new best!' : 'Best so far: ' + S.rush + '.'} +${d} stardust.</p><button class="btn a" data-do="go">Again</button><button class="btn" data-do="no">Menu</button>`, { go: rush, no: home }); } }); }

  /* spellbook and practice */
  function book() {
    M = null; Sound.music = false; const kn = known(); page('Spellbook', `<div class="list"><button class="btn b" data-do="free">Practice on a dummy</button>
      <h2 style="margin:4px 0 8px">Moves</h2><button class="row" data-do="chg" style="padding-left:14px"><div><b>Charged cast</b><span>Draw a rune, keep your finger still until it glows, then lift it. 50% stronger, costs 2 more mana.</span></div><div class="end">Try it</div></button><div class="row" style="padding-left:14px"><div><b>Perfect block</b><span>Draw a Ward just before a spell hits you. You take no damage, gain mana and hit back.</span></div></div>
      <h2 style="margin:14px 0 8px">Combos</h2>` + COMBOS.map((q, n) => { const k = kn.includes(q.a) && kn.includes(q.b); return `<button class="row ${k ? '' : 'lock'}" ${k ? `data-do="cmb" data-v="${n}"` : ''}><canvas data-r="${q.a}" style="width:46px;height:46px"></canvas><canvas data-r="${q.b}" style="width:46px;height:46px;margin-left:-6px"></canvas><div><b>${q.name}</b><span>${q.tip}</span></div><div class="end">${!k ? 'Learn both runes' : S.combos.includes(q.name) ? 'Done' : 'Try it'}</div></button>`; }).join('') + '<h2 style="margin:14px 0 2px">Runes</h2><p style="font-size:14px">Runes level up as you cast them. At level 3 you choose how each one changes.</p>' + ORDER.map(id => { const k = kn.includes(id), s = SPELLS[id], b = BEATS[id], who = RIVALS.find(r => r.learn.includes(id)); const n = G.casts[id] || 0, L = lvl(n), t = G.twist[id]; return `<button class="row ${k ? '' : 'lock'}" ${k && L >= 3 ? `data-do="tw" data-v="${id}"` : ''}><canvas data-r="${id}"></canvas><div style="flex:1"><b>${s.name}${k ? ', level ' + L : ''}</b><span>${k ? s.tip : 'Beat ' + (RIVALS.indexOf(who) <= S.beat ? who.name : 'rival ' + (RIVALS.indexOf(who) + 1)) + ' to learn it, or use it in a two-player duel.'}</span>${k ? `<div class="meter s" style="margin-top:4px"><i style="width:${L >= 5 ? 100 : (n - CASTS[L]) / (CASTS[L + 1] - CASTS[L]) * 100}%"></i></div>` : ''}</div><div class="end">${s.cost} mana${t ? '<br>' + TWISTS[t].name : k && L >= 3 ? '<br>Choose' : ''}</div></button>`; }).join('') + (S.charms.length ? '<h2 style="margin:14px 0 8px">Charms</h2>' + S.charms.map(k => `<div class="row" style="padding-left:14px;min-height:56px"><div><b>${CHARMS[k].name}</b><span>${CHARMS[k].tip}</span></div></div>`).join('') : '') + '</div>', { free: practice, tw: v => pickTwist(v, book), chg: () => teachCharge(book), cmb: v => teachCombo(COMBOS[+v], book, 1) });
    $('page').querySelectorAll('[data-r]').forEach(el => runeIcon(el, el.dataset.r));
  }
  function practice() { begin({ mode: 'free', free: true, need: 99, phase: 'play', opts: () => [{ spells: ORDER }, {}], restart: practice }); M.phase = 'play'; M.side[0].note = { text: 'Tap a rune below to see it', t: -2, col: '#fff' }; }

  /* pause */
  function pause() { if (!M || paused || M.phase === 'done' || $('pop').classList.contains('on')) return; paused = true; M.side.forEach(s => { s.pid = null; s.stroke = null; }); card(`<h2>Paused</h2><p></p><button class="btn a" data-do="go">Keep going</button>${M.restart ? '<button class="btn" data-do="re">Restart</button>' : ''}<button class="btn" data-do="snd">${S.sound ? 'Sound on' : 'Sound off'}</button><button class="btn" data-do="no">Leave</button>`, { go: () => { paused = false; $('pop').classList.remove('on'); }, re: () => M.restart(), snd: () => { S.sound = !S.sound; Sound.on = S.sound; save(); $('pop').classList.remove('on'); paused = false; pause(); }, no: () => { paused = false; M.rival && !M.floor ? ladder() : M.mode === 'coop' || M.mode === 'race' ? twoSetup() : home(); } }); }
  $('pause').onclick = () => { Sound.wake(); pause(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); pause(); } }); addEventListener('pagehide', save); addEventListener('blur', () => { if (document.hidden) pause(); });

  Sound.on = S.sound; home(); requestAnimationFrame(frame);
  window.__sd = { get M() { return M; }, S, save, home, G, begin, fight, fightBoss, meetBoss, results, gear, openChest, itemCard, duo, lesson, climb, ladder, reward, practice, team, race, rush, doors, twoSetup, meet, settings, howTo, setLang, home, get lang() { return lang; } }; // used by the automated checks
})();
