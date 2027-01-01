// Counts how the games are played, and keeps each player's own results on this phone.
// Loaded first on the menu and on every game page (build.mjs adds it). Games call:
//   window.PlayLog?.play(id, { mode, p, link, guest })  a match began. The same id again means it goes on. id null: always a new match.
//   window.PlayLog?.go()                                a saved match goes on
//   window.PlayLog?.at('stage')                         how far the match has come, to see where people stop
//   window.PlayLog?.done({ win, who, score })           it ended. win: true, false or null (a draw, or nobody against anybody). who: winner's seat or name
//   window.PlayLog?.stop(moved)                         it broke off without an end. moved: another phone counts it from here
// link: '' one phone, 'near' two phones side by side, 'net' over the internet. guest: another phone already counts this match.
// Names never leave the phone. What is sent: a random number for this phone, the game, times, counts, kind of phone and error texts.
(() => {
  const TO = ''; // address of the collector. Empty: the counts wait on the phone.
  const ROOT = new URL('.', document.currentScript.src), HERE = location.pathname.slice(ROOT.pathname.length);
  const game = (HERE.match(/^games\/([a-z0-9-]+)\//) || [])[1] || '', local = /^(localhost|127\.)/.test(location.hostname);
  const get = k => { try { return JSON.parse(localStorage.getItem('pg.' + k)); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v === null) localStorage.removeItem('pg.' + k); else localStorage.setItem('pg.' + k, JSON.stringify(v)); } catch (e) { /* storage full or blocked: play goes on uncounted */ } };
  const rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => 'abcdefghijkmnpqrstuvwxyz23456789'[b & 31]).join('');
  const safe = f => (...a) => { try { return f(...a); } catch (e) { /* counting must never break a game */ } };
  const to = () => local ? get('to') || '' : TO, off = () => get('off') === 1;
  const who = () => { let w = get('who'); if (!w) put('who', w = rnd(16)); return w; };
  const ua = navigator.userAgent, pad = /iPad/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const dev = pad ? 'iPad' : /iPhone/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Other';
  const os = (ua.match(/(?:Version\/|Android )(\d+)/) || [])[1] || '';
  const inst = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches ? 1 : 0;
  const lang = () => { try { return localStorage.getItem('plane-games-lang') === 'ru' ? 'ru' : 'en'; } catch (e) { return 'en'; } };

  // ---------- the queue: one entry per record, written again as it grows. The collector keeps the longest version.
  const MAX = 1500, queued = () => { const l = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('pg.q.')) l.push(k.slice(3)); } return l; };
  const rec = (k, o) => Object.assign({ i: rnd(14), k, t: Date.now(), g: game, v: get('ver') || '' }, o);
  const keep = r => { if (!off()) put('q.' + r.i, Object.assign({}, r, { o: navigator.onLine ? 0 : 1 })); };
  function trim() { const l = queued(); if (l.length > MAX) l.map(k => [k, (get(k) || {}).t || 0]).sort((a, b) => a[1] - b[1]).slice(0, l.length - MAX).forEach(([k]) => put(k, null)); }
  let busy = false;
  async function send() {
    const url = to(); if (!url || busy || off() || !navigator.onLine) return; busy = true;
    try {
      for (let n = 0; n < 20; n++) {
        const part = queued().slice(0, 80).map(k => [k, get(k)]).filter(x => x[1]); if (!part.length) break;
        const stop = new AbortController(), late = setTimeout(() => stop.abort(), 15000);
        let ok; try { ok = (await (await fetch(url + '/in', { method: 'POST', keepalive: true, credentials: 'omit', signal: stop.signal, body: JSON.stringify({ who: who(), dev, os, inst, lang: lang(), recs: part.map(x => x[1]) }) })).json()).ok; } finally { clearTimeout(late); }
        if (ok !== true) break;
        for (const [k, r] of part) { const now = get(k); if (now && now.s === r.s && now.d === r.d) put(k, null); } // it may have grown while it was on its way
        if (part.length < 80) break;
      }
    } catch (e) { /* stays on the phone until the next try */ } finally { busy = false; }
  }

  // ---------- this phone's own results
  const mine = f => { const m = get('mine') || { games: {}, log: [] }; f(m, m.games[game] = Object.assign({ n: 0, d: 0, w: 0, l: 0, s: 0, t: 0, who: {} }, m.games[game])); put('mine', m); };

  // ---------- time on this page and in the current match
  let page = null, live = game ? get('live.' + game) : null, on = !!live && Date.now() - live.r.t - live.r.s * 1000 < 864e5, last = Date.now(), input = Date.now(), fresh = 0;
  const beat = 'beat.' + rnd(6);
  const store = () => {
    if (page) keep(page); if (game && fresh) { const s = fresh; fresh = 0; mine((m, g) => { g.s += s; g.t = Date.now(); }); }
    if (live && on) { put('live.' + game, live); keep(live.r); }
  };
  const tick = () => {
    const now = Date.now(), dt = Math.min(10, (now - last) / 1000); last = now;
    if (document.hidden || now - input > 600000) return; // a phone left lying for 10 minutes is not play
    page.s = Math.round((page.s + dt) * 10) / 10; fresh += dt; if (live && on) live.r.s = Math.round((live.r.s + dt) * 10) / 10;
  };
  const open = () => { page = rec('open', { s: 0 }); last = input = Date.now(); keep(page); };
  const hide = () => { tick(); store(); put(beat, null); send(); };
  let gone = 0;
  const show = () => { last = input = Date.now(); if (gone && Date.now() - gone > 1800000) open(); gone = 0; put(beat, { g: game, t: Date.now() }); send(); };

  const PlayLog = window.PlayLog = {
    play: safe((id, o = {}) => {
      id = id === null || id === undefined ? null : String(id);
      if (id && live && live.id === id) { on = true; if (o.guest !== undefined) live.r.c = o.guest ? 1 : 0; return; } // the game may have moved to this phone
      if (!game || id && get('over.' + game) === id) return;
      live = { id, r: rec('play', { s: 0, d: 0, m: String(o.mode === undefined ? '' : o.mode).slice(0, 24), p: o.p || 1, l: o.link || '', c: o.guest ? 1 : 0 }) }; on = true;
      mine((m, g) => { g.n++; g.t = Date.now(); }); put('live.' + game, live); keep(live.r); trim();
    }),
    live: () => !!live,
    go: safe(() => { if (live) on = true; }),
    at: safe(q => { if (live) { live.r.q = String(q).slice(0, 24); store(); } }),
    stop: safe(moved => { if (!live) return; tick(); if (moved) live.r.c = 1; keep(live.r); put('live.' + game, null); if (live.id) put('over.' + game, live.id); live = null; on = false; send(); }),
    done: safe((o = {}) => {
      if (!live) return; tick(); const r = live.r, two = o.who !== undefined && o.who !== null && o.win === undefined;
      r.d = 1; r.w = o.win === true ? 'win' : o.win === false ? 'loss' : two ? 'two' : ''; if (two && typeof o.who === 'number') r.n = o.who; if (typeof o.score === 'number' && isFinite(o.score)) r.x = Math.round(o.score);
      keep(r); put('live.' + game, null); if (live.id) put('over.' + game, live.id); live = null; on = false;
      mine((m, g) => {
        g.d++; if (r.w === 'win') g.w++; if (r.w === 'loss') g.l++; if (r.x !== undefined) g.b = Math.max(g.b === undefined ? -Infinity : g.b, r.x);
        if (two) { const w = String(o.who); g.who[w] = (g.who[w] || 0) + 1; }
        m.log.unshift({ g: game, t: Date.now(), s: Math.round(r.s), m: r.m, p: r.p, w: r.w, who: two ? String(o.who) : undefined, x: r.x }); m.log.length = Math.min(m.log.length, 60);
      });
      send();
    }),
    off: v => { if (v === undefined) return off(); put('off', v ? 1 : null); if (v) { queued().forEach(k => put(k, null)); put('who', null); } },
    code: () => who().slice(0, 5).toUpperCase(), mine: () => get('mine') || { games: {}, log: [] }, forget: () => put('mine', null), waiting: () => queued().length, send,
  };

  // ---------- problems: errors, pages that stopped suddenly, lost connections
  const told = new Set();
  const bug = safe((msg, place) => {
    msg = String(msg || '').replace(/"[^"]*"/g, '"…"').replace(/https?:\/\/\S+/g, '…').slice(0, 140); // texts in quotes could be something a player typed
    if (!msg || told.size >= 5 || told.has(msg) || /^Script error|ResizeObserver|AbortError|NotAllowedError|The operation was aborted|The play\(\) request/.test(msg)) return;
    told.add(msg); keep(rec('bug', { e: msg, f: String(place || '').slice(0, 60) }));
  });
  const where = s => { const m = String(s || '').match(/([\w.-]+\.(?:js|html)|\/)(?:\?[^:]*)?:(\d+)/); return m ? (m[1] === '/' ? 'index.html' : m[1]) + ':' + m[2] : ''; };
  addEventListener('error', e => { if (e.message) bug(e.message, e.filename ? (e.filename.split('?')[0].split('/').pop() || 'index.html') + ':' + e.lineno : ''); });
  addEventListener('unhandledrejection', e => { const r = e.reason; bug(r && r.name ? r.name + ': ' + r.message : r, where(r && r.stack)); });
  const RTC = window.RTCPeerConnection;
  if (RTC && game) window.RTCPeerConnection = class extends RTC {
    constructor(...a) {
      super(...a); let met = false, told1 = false, timer, seen = 0;
      const lost = safe(how => { if (told1 || met && (!live || !on) || document.hidden || Date.now() - last > 30000) return; told1 = true; keep(rec('drop', { m: how })); });
      this.addEventListener('connectionstatechange', safe(() => {
        const s = this.connectionState; clearTimeout(timer);
        if (s === 'connected') { met = true; if (live && on && !live.r.l) live.r.l = 'net'; }
        else if (s === 'failed') lost(met ? 'lost' : 'never');
        else if (s === 'disconnected' && met) timer = setTimeout(() => lost('lost'), 6000);
      }));
    }
  };

  safe(() => {
    for (let i = localStorage.length - 1; i >= 0; i--) { // another page that was on screen and never said goodbye
      const k = localStorage.key(i); if (!k || !k.startsWith('pg.beat.')) continue; const b = get(k.slice(3)); if (b && Date.now() - b.t < 45000) continue;
      put(k.slice(3), null); if (b && Date.now() - b.t < 864e5 * 30) keep(rec('bug', { g: b.g, t: b.t, e: 'The page stopped suddenly', f: '' }));
    }
    open(); if (!document.hidden) put(beat, { g: game, t: Date.now() });
    let n = 0; setInterval(safe(() => { tick(); if (!document.hidden && ++n % 3 === 0) { store(); put(beat, { g: game, t: Date.now() }); } }), 5000);
    for (const e of ['pointerdown', 'keydown', 'touchstart']) addEventListener(e, () => { input = Date.now(); }, { passive: true, capture: true });
    setInterval(() => { if ([...(navigator.getGamepads?.() || [])].some(p => p && p.buttons.some(b => b.pressed))) input = Date.now(); }, 2000);
    document.addEventListener('visibilitychange', safe(() => { if (document.hidden) { hide(); gone = Date.now(); } else show(); }));
    addEventListener('pagehide', safe(hide)); addEventListener('pageshow', safe(e => { if (e.persisted) show(); })); addEventListener('online', () => setTimeout(send, 1500));
    setTimeout(send, 2500); setInterval(send, 300000);
    if (!game) fetch(new URL('build.json', ROOT)).then(r => r.json()).then(b => put('ver', b.cache.slice(-4).toUpperCase())).catch(() => {});
  })();
})();
