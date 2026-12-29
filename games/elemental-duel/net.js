/* Elemental Duel on two phones over the internet. line.js carries the messages; the fight itself is the same step-by-step fight that Bluetooth uses:
   both phones run the whole match, and a moment is played only when the buttons of both players for it are there.
   Buttons go out on a fast line that may lose some, so every message repeats all the buttons the other phone has not confirmed yet.
   That also carries the fight on after a dropped connection. index.html calls in here in few places: search it for DuelNet. */
'use strict';
const DuelNet = (() => {
  const L = window.DuelLine, T = (en, ru) => Lang.ru ? ru : en, MAXD = 13;
  let on = false, state = '', me = null, peer = null, ver = '', bad = false, code = '', match = 0, done = 0, theyPause = false, stallAt = 0, late = 0, lateSeen = 0, lateSum = 0, lateF = 0;
  let D = 5, D0 = 5, snd = 0, got = 0, ackd = 0, mine = [], sentAt = 0, sums = new Map(), wake = null, noteKey = '', overAt = 0;
  const $q = s => document.querySelector(s), inMatch = () => on && G && G.net && !G.over ? match : 0;

  // ---------- both phones need the same version, or the two fights would drift apart ----------
  const version = () => { if (!ver) { let h = 2166136261; for (const s of document.scripts) if (!s.src && s.id !== 'fit') { const t = s.textContent; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); } ver = '1.' + (h >>> 0).toString(36); } return ver; };

  // ---------- screens ----------
  const CSS = `.nt{flex-direction:column;justify-content:space-between;gap:8px}.nt .mid{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:12px}.nt h2{font-size:30px}.nt p{max-width:60ch}.nt .two{display:flex;gap:14px;flex-wrap:wrap}.nt .two button{flex:0 1 300px;min-height:84px;text-align:left}.nt .two b{display:block;font:500 23px/1.15 Optima,Candara,"Noto Sans",sans-serif}.nt .two span{font-size:14px;font-weight:500;opacity:.85}
.nt .code{font:600 62px/1 "Avenir Next","Helvetica Neue",sans-serif;letter-spacing:.14em;color:#ffe9b0}.nt .st{color:#9ff0b8;font-weight:600;min-height:1.4em}.nt .st.no{color:#ff9f8f}.nt .jn{display:flex;gap:28px;align-items:center}.nt .jn>div:first-child{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}.nt .keys{display:grid;grid-template-columns:repeat(3,72px);gap:7px;flex:none}.nt .keys button{padding:0;min-height:46px;font-size:21px}
#ntnote{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);display:none;align-items:center;gap:16px;background:#05070cf0;border:1px solid #ffffff3a;border-radius:4px;padding:12px 18px;font-weight:600;z-index:30;max-width:80%}#ntnote.on{display:flex}#ntnote button{flex:none}
#ntyou{position:absolute;display:none;top:calc(var(--t) + 46px);font:600 13px/1 "Avenir Next","Helvetica Neue",sans-serif;background:#f4f1ea;color:#0b0f18;border-radius:2px;padding:4px 8px;pointer-events:none}
#heroes.nt-on #h1 .hg,#heroes.nt-on #h1 .mvr{visibility:hidden}#heroes.nt-on #h1.wait .hbig{opacity:.25}#h1 .nt-ok{color:#9ff0b8}
#heroes.nt-on.nt-low{padding-top:var(--t);padding-bottom:var(--b)}#heroes.nt-low .hbig{width:104px!important;height:105px!important}#heroes.nt-low .ht{gap:2px}#heroes.nt-low .ht h2{font-size:18px}#heroes.nt-low .ht b{font-size:14px}#heroes.nt-low .ht p{display:none}#heroes.nt-low .half{gap:6px}#heroes.nt-low .hg{gap:4px}#heroes.nt-low .hc{min-height:0}#heroes.nt-low .mvs{padding:6px 10px;font-size:14px}`;
  function build() {
    if ($q('#ntnet')) return; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    const s = document.createElement('section'); s.className = 'scr full nt'; s.id = 'ntnet'; const n = document.createElement('div'); n.id = 'ntnote'; const y = document.createElement('div'); y.id = 'ntyou'; stage.append(s, n, y);
  }
  const tap = f => () => { SND.init(); SND.play('tap'); f(); };
  function draw(html, acts, back) { // one section for every screen here
    build(); if (!G || G.mode !== 'demo') demo(); show('ntnet'); const s = $q('#ntnet'); s.innerHTML = `<button class="back" data-back>${T('Back', 'Назад')}</button><div class="mid">${html}</div>`; s.querySelector('[data-back]').onclick = tap(back);
    s.querySelectorAll('[data-a]').forEach(b => { b.onclick = tap(() => acts[b.dataset.a](b)); });
  }
  const big = (a, h, p, go) => `<button data-a="${a}"${go ? ' class="go"' : ''}><b>${h}</b><span>${p}</span></button>`;
  function choose() { // Two players: which way?
    draw(`<h2>${T('Two players', 'Два игрока')}</h2><div class="two">${big('net', T('Two phones', 'Два телефона'), T('Each of you on your own phone. Both need internet.', 'Каждый на своём телефоне. Обоим нужен интернет.'), 1)}${big('one', T('This device', 'Одно устройство'), T('You share one screen. No internet needed.', 'Один экран на двоих. Интернет не нужен.'))}</div>`, { net: home, one: () => { save.vo = 1; store(); save.vk ? fighters() : vsPick(); } }, title);
  }
  function home() {
    end(); draw(`<h2>${T('Two phones', 'Два телефона')}</h2><p>${T('One of you creates a fight. The other joins it.', 'Один создаёт бой, другой присоединяется.')}</p><div class="two">${big('new', T('Create a fight', 'Создать бой'), T('You get a code and a link to send.', 'Ты получишь код и ссылку.'), 1)}${big('join', T('Join a fight', 'Присоединиться'), T('Type the code from the other phone.', 'Введи код с другого телефона.'))}</div>`, { new: create, join: () => { code = ''; keypad(); } }, choose);
  }
  const SAY = () => ({ opening: T('Connecting…', 'Подключаюсь…'), waiting: T('Waiting for the other phone…', 'Жду второй телефон…'), nobody: T('No fight with this code yet. Still looking…', 'Боя с таким кодом пока нет. Ищу дальше…'), offline: T('No connection. Check the internet on this phone.', 'Нет связи. Проверь интернет на этом телефоне.'), old: T('This browser is too old for two phones.', 'Этот браузер слишком старый для игры на двух телефонах.'), busy: T('Two players are already in this fight.', 'В этом бою уже два игрока.') }[state] || T('Connecting…', 'Подключаюсь…'));
  const status = () => { const e = $q('#ntnet .st'); if (e) { e.textContent = SAY(); e.classList.toggle('no', ['offline', 'old', 'busy', 'nobody'].includes(state)); } const c = $q('#ntnet .code.host'); if (c && L.code) c.textContent = L.code; };
  function open(role) { on = true; state = 'opening'; peer = null; bad = false; theyPause = false; match = done = 0; vsWins = [0, 0]; me = { k: save.vf[0], ready: 0 }; save.vk = 1; NET.me = role; NET.pick2 = 0; awake(); }
  function create() {
    open(0); L.host(); draw(`<h2>${T('Your fight', 'Твой бой')}</h2><div class="code host">${L.code}</div><p class="st"></p><p>${T('On the other phone: open Elemental Duel, Two players, Two phones, Join a fight. Or send the link.', 'На другом телефоне: Дуэль стихий, Два игрока, Два телефона, Присоединиться. Или отправь ссылку.')}</p><div class="row"><button data-a="send" class="go">${T('Send the link', 'Отправить ссылку')}</button></div>`, { send }, home); status();
  }
  async function send(b) {
    const u = new URL('./', location.href); u.search = u.hash = ''; u.searchParams.set('join', L.code); const url = u.href;
    try { if (navigator.share) return await navigator.share({ title: 'Elemental Duel', text: T('Fight me in Elemental Duel', 'Сразись со мной в «Дуэли стихий»'), url }); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); b.textContent = T('Link copied', 'Ссылка скопирована'); } catch (e) { toast(url, 8000); }
  }
  function keypad() {
    draw(`<div class="jn"><div><h2>${T('Join a fight', 'Присоединиться')}</h2><p>${T('Type the five numbers from the other phone.', 'Введи пять цифр с другого телефона.')}</p><div class="code"></div><p class="st"></p></div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="n" data-n="${n}">${n}</button>`).join('')}<button data-a="del" aria-label="${T('Delete', 'Стереть')}">⌫</button><button data-a="n" data-n="0">0</button></div></div>`,
      { n: b => { if (on) { end(); code = ''; } if (code.length < 5) code += b.dataset.n; digits(); if (code.length === 5) join(code); }, del: () => { end(); code = code.slice(0, -1); digits(); } }, home); digits(); if (on) status();
  }
  const digits = () => { const c = $q('#ntnet .code'); if (c) c.textContent = (code + '·····').slice(0, 5); const s = $q('#ntnet .st'); if (s && !on) s.textContent = ''; };
  function join(c) { code = c; open(1); L.join(c); status(); }

  // ---------- the room: each picks on their own phone ----------
  const hello = () => L.send({ m: 'me', v: version(), k: me.k, ready: me.ready, fight: inMatch(), done, at: screen === 'result' ? 'result' : 'pick' });
  function room() { if (!on) return title(); G && G.net && (G = null); me.ready = 0; fighters(); hello(); }
  function before() { const h = $q('#heroes'); build(); h.classList.toggle('nt-on', on); h.classList.toggle('nt-low', on && stage.clientHeight < 430); $q('#h1').classList.remove('wait'); if (on && me.k !== save.vf[0]) { me.k = save.vf[0]; me.ready = 0; hello(); } }
  function foot() { // the fighter screen, when the other phone is linked
    $q('#hp0').textContent = 'Your fighter'; const h1 = $q('#h1'); h1.style.visibility = ''; const ok = peer && KITS[peer.k], tall = $q('#stage').clientHeight > 560; h1.classList.toggle('wait', !ok);
    $q('#hp1').textContent = T('Rival', 'Соперник') + (peer && peer.ready ? T(': ready', ': готов') : ''); $q('#hp1').classList.toggle('nt-ok', !!(peer && peer.ready));
    if (ok) { const K = KITS[peer.k]; drawCard($q('#hb1'), peer.k, peer.k === save.vf[0] ? 'angry' : 'calm', tall ? 190 : 150, tall ? 262 : 152, true, 1.05); $q('#hb1').style.borderColor = KCOL[peer.k].c; $q('#hn1').textContent = K.n; $q('#hs1').textContent = K.style; $q('#hs1').style.color = KCOL[peer.k].c; $q('#hu1').textContent = K.plus; $q('#hd1').textContent = K.minus; }
    const wait = !L.live, b = []; if (!NET.me) b.push([`Arena: ${PLACES[save.va][0]}`, () => { save.va = (save.va + 1) % PLACES.length; store(); refoc(fighters); }]);
    b.push([wait ? T('Reconnecting…', 'Восстанавливаю связь…') : me.ready ? T('Waiting for the other player…', 'Жду второго игрока…') : T('Ready to fight', 'Готов к бою'), () => { me.ready = me.ready ? 0 : 1; hello(); refoc(fighters); go(); }, !me.ready]); btns($q('#hf'), b); if (wait) $q('#hf').lastChild.disabled = true;
  }
  function again() { me.ready = 1; hello(); const b = $q('#rb').firstChild; if (b) { b.textContent = T('Waiting for the other player…', 'Жду второго игрока…'); b.disabled = true; } go(); }
  function go() { // phone 1 starts the match, for both
    if (NET.me || !me.ready || !peer || !peer.ready || !L.live || bad) return; start();
  }
  function start(replay) {
    const a = me.k, b = peer.k; let sc = PLACES[save.va][1]; if (!sc) sc = KITS[Math.random() < .5 ? a : b].home; const half = (L.rtt || 80) / 2;
    const o = { delay: Math.max(3, Math.min(10, Math.ceil((half + 8) / 16.7) + 1)), walk: match || replay ? 0 : 1, a: fighter(a), b: fighter(b), scene: sc, arena: RULE[sc] || '', seed: 1 + Math.floor(Math.random() * 1e6), id: 1 + Math.floor(Math.random() * 1e9) }; L.send({ m: 'go', o }); begun(o);
  }
  function begun(o) {
    match = o.id; me.ready = 0; if (peer) peer.ready = 0; theyPause = false; D = D0 = o.delay; snd = got = ackd = D; mine = []; sums = new Map(); stallAt = 0; late = lateSeen = lateSum = lateF = 0; NET.go(o); G.id = o.id; mark();
  }
  const side = () => NET.me ? T('You are on the right', 'Ты справа') : T('You are on the left', 'Ты слева');
  function mark() { const y = $q('#ntyou'); y.textContent = T('You', 'Ты'); y.style.left = NET.me ? '' : 'calc(var(--l) + 6px)'; y.style.right = NET.me ? 'calc(var(--r) + 6px)' : ''; toast(side(), 2600); }

  // ---------- the fight ----------
  const packIn = i => (i.x + 1) | (i.y + 1) << 2 | (i.p ? 16 : 0) | (i.k ? 32 : 0) | (i.b ? 64 : 0) | (i.z ? 128 : 0) | (i.t ? 256 : 0) | (i.d ? 512 : 0) | (i.art ? 1024 : 0) | ((i.fx || 0) + 1) << 11 | ((i.fy || 0) + 1) << 13 | (i.g ? 32768 : 0);
  const HOLD = 3 | 12 | 32768, NONE = 1 << 11 | 1 << 13; // what stays pressed when one moment is stretched over two
  const open1 = v => { if (v === undefined) return blank(); const b = n => v & n ? 1 : 0; return { x: (v & 3) - 1, y: (v >> 2 & 3) - 1, p: b(16), k: b(32), b: b(64), z: b(128), t: b(256), d: b(512), art: b(1024), fx: (v >> 11 & 3) - 1, fy: (v >> 13 & 3) - 1, g: b(32768) }; };
  function ready(P2) {
    if (G.over) return true; const f = NET.f, my = NET.box[NET.me], their = NET.box[1 - NET.me];
    if (NET.last <= f) { let v = packIn(inputs(P2)[NET_IN]); while (snd <= f + D) { my[snd] = mine[snd] = v; snd++; v = v & HOLD | NONE; } NET.last = f + 1; push(); }
    const ok = f < D0 || my[f] !== undefined && their[f] !== undefined; if (ok) stallAt = 0; else { G.acc = Math.min(G.acc, 34); if (!stallAt) stallAt = Date.now(); if (f > 60 && L.live && !theyPause && Date.now() - stallAt < 70) late++; } return ok;
  }
  const NET_IN = 0; // on two phones each player uses the first set of controls
  function push() { if (!match || !L.live) return; sentAt = Date.now(); const from = Math.max(ackd, snd - 240), last = [...sums].slice(-1)[0]; L.fast(JSON.stringify({ n: match, f: from, i: mine.slice(from, snd), a: got, c: last, l: late })); }
  function fast(d) {
    let m; try { m = JSON.parse(d); } catch (e) { return; } if (!on || !match || m.n !== match || !Array.isArray(m.i)) return; const box = NET.box[1 - NET.me];
    m.i.forEach((v, k) => { const f = m.f + k; if (f >= got && Number.isInteger(v)) box[f] = v; }); while (box[got] !== undefined) got++; if (m.a > ackd) { for (let f = ackd; f < m.a; f++) delete mine[f]; ackd = m.a; } if (m.i.length && Date.now() - sentAt > 50) push(); // so it knows they arrived
    // the other phone keeps waiting for my buttons: send them a little further ahead
    if (m.l > lateSeen) { if (NET.f - lateF > 150) { lateF = NET.f; lateSum = 0; } lateSum += m.l - lateSeen; lateSeen = m.l; if (lateSum > 7 && D < MAXD) { D++; lateSum = 0; lateF = NET.f; } }
    if (m.c && inMatch()) { const s = sums.get(m.c[0]); if (s !== undefined && s !== m.c[1]) drift(); }
  }
  function drift() { if (!inMatch()) return; toast('The two devices fell out of step. The match starts over.', 3000); if (NET.me) L.send({ m: 'drift', n: match }); else if (peer) start(1); }
  function take() {
    const f = NET.f; if (f % 60 === 0 && G.S.phase === 'fight') { let h = 7; for (const q of G.S.f) for (const v of [q.x, q.y, q.hp, q.dir, q.bars || 0]) h = Math.imul(h ^ Math.round(v * 64), 16777619) >>> 0; sums.set(f, h); if (sums.size > 6) sums.delete(sums.keys().next().value); }
    NET.f++; const r = NET.box.map(b => open1(b[f])); delete NET.box[0][f]; delete NET.box[1][f]; return r;
  }

  // ---------- what the other phone says ----------
  function told(m) {
    if (!on || !m) return; if (m.m === 'busy') { state = 'busy'; L.close(); on = false; status(); return; }
    if (m.m === 'bye') { L.close(); on = false; rest(); paused = false; title(); toast('The other player left.', 3500); return; }
    if (m.m === 'me') {
      if (m.v !== version()) { if (bad) return; bad = true; end(); paused = false; draw(`<h2>${T('The two phones have different versions', 'На телефонах разные версии')}</h2><p>${T('On both phones, open the main games menu with internet on and tap Update. Then try again.', 'На обоих телефонах открой главное меню игр с интернетом и нажми «Обновить». Потом попробуй ещё раз.')}</p>`, {}, home); return; }
      const was = peer; peer = { k: KITS[m.k] ? m.k : 'monk', ready: m.ready ? 1 : 0, fight: m.fight, at: m.at }; const mineNow = inMatch();
      if (mineNow && m.fight !== mineNow && m.done !== mineNow) { paused = false; room(); toast(T('The other phone opened the game again. Get ready for a new match.', 'Второй телефон открыл игру заново. Приготовьтесь к новому бою.'), 3500); return; }
      if (screen === 'ntnet') { me.ready = 0; fighters(); if (!was) SND.play('chime'); } else if (screen === 'heroes') refoc(fighters); else if (screen === 'result') { if (peer.ready && !(was && was.ready)) toast(T('The other player wants a rematch.', 'Второй игрок хочет реванш.'), 3000); else if (peer.at === 'pick' && was && was.at !== 'pick') toast(T('The other player is choosing a fighter.', 'Второй игрок выбирает бойца.'), 3000); }
      go(); return;
    }
    if (m.m === 'go' && NET.me && m.o) { paused = false; begun(m.o); return; }
    if (m.m === 'drift' && !NET.me && m.n === match) return drift();
    if (m.m === 'pause' && m.n === match) theyPause = !!m.on;
  }
  function live(yes) { if (!on) return; state = yes ? 'linked' : 'opening'; if (yes) { hello(); if (inMatch()) { L.send({ m: 'pause', n: match, on: paused ? 1 : 0 }); push(); } } else if (peer) peer.ready = 0; if (screen === 'heroes' && peer) refoc(fighters); else if (screen === 'ntnet') status(); }
  if (L) { L.on.state = s => { if (on && !L.live) { state = s; status(); } }; L.on.live = live; L.on.msg = told; L.on.fast = fast; }

  // ---------- one line over the fight: why nothing moves ----------
  function note() {
    const n = $q('#ntnote'), y = $q('#ntyou'); if (!n) return; const m = inMatch(); y.style.display = m && screen === 'fight' && G.S.phase === 'fight' ? 'block' : 'none';
    const k = !m || paused ? '' : !L.live ? 'lost' : theyPause ? 'pause' : stallAt && Date.now() - stallAt > 900 ? 'slow' : ''; if (k === noteKey) return; noteKey = k; n.classList.toggle('on', !!k); if (!k) return;
    n.innerHTML = `<span>${{ lost: T('Connection lost. Reconnecting… The fight will carry on.', 'Связь пропала. Восстанавливаю… Бой продолжится.'), pause: T('The other player paused.', 'Второй игрок поставил паузу.'), slow: T('Waiting for the other phone…', 'Жду второй телефон…') }[k]}</span><button>${T('Leave', 'Выйти')}</button>`; n.lastChild.onclick = tap(title);
  }
  setInterval(() => { if (!on) { if (noteKey) note(); return; } note(); if (match && G && G.net && Date.now() - sentAt > 60 && (!G.over || Date.now() - overAt < 8000) && (snd > ackd || stallAt)) push(); }, 60);
  async function awake() { try { if (on && navigator.wakeLock && !document.hidden && (!wake || wake.released)) wake = await navigator.wakeLock.request('screen'); } catch (e) {} }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && on) { L.wake(); awake(); } });

  function end() { if (!on) return; on = false; peer = null; match = 0; L.quit({ m: 'bye' }); rest(); }
  function rest() { match = 0; peer = null; if (wake) { try { wake.release(); } catch (e) {} wake = null; } note(); }
  return {
    get on() { return on; }, choose, home, room, before, foot, again, ready, take, end,
    paused(p) { if (inMatch()) L.send({ m: 'pause', n: match, on: p }); }, over() { done = match; overAt = Date.now(); },
    // the link from the other phone opens the game with ?join=12345
    boot() { const c = new URLSearchParams(location.search).get('join'); if (!/^\d{5}$/.test(c || '')) return; history.replaceState(null, '', location.pathname); code = c; keypad(); join(c); },
    get _dbg() { return { D, D0, snd, got, ackd, late, match, sums, peer, state }; }
  };
})();
