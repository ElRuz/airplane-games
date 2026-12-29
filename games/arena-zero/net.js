/* Arena Zero: the line between two phones. A public meeting point (PeerJS) helps them find each other by a code. After that the match goes
   straight from phone to phone, encrypted, or through a relay when a mobile network does not allow that.
   Nothing here touches the internet until the player opens "Two phones". */
(function () {
'use strict';
const PRE = 'plane-games-arena-zero-1-', CUT = 12000, QUIET = 6000, rid = () => Math.random().toString(36).slice(2, 12);
let peer = null, conn = null, fast = null, role = null, code = '', token = '', live = false, heard = 0, part = '', tick = 0, tryT = 0, again = 0, gen = 0, loading = null;
const N = window.NET = {
  rtt: 0, on: {}, get role() { return role; }, get code() { return code; }, get live() { return live; },
  host() { close(); role = 'host'; code = String(Math.floor(1e4 + Math.random() * 9e4)); token = rid(); start(); },
  join(c) { close(); role = 'guest'; code = c; token = rid(); start(); },
  send(o) { if (!conn || !conn.open) return; const s = JSON.stringify(o); try { if (s.length <= CUT) conn.send('=' + s); else for (let i = 0; i < s.length; i += CUT) conn.send((i + CUT < s.length ? '+' : '=') + s.slice(i, i + CUT)); } catch (e) {} },
  fast(b) { if (fast && fast.readyState === 'open' && fast.bufferedAmount < 60000) try { fast.send(b); } catch (e) {} },
  close, wake,
};
const say = (k, v) => { if (N.on[k]) N.on[k](v); };
const lib = () => window.Peer ? Promise.resolve() : loading || (loading = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = ok; s.onerror = () => { loading = null; no(); }; document.head.append(s); }));
function start() {
  const g = ++gen; say('state', 'opening'); if (peer) { const p = peer; peer = null; try { p.destroy(); } catch (e) {} }
  lib().then(() => {
    if (g !== gen) return; const p = peer = new window.Peer(role === 'host' ? PRE + code : PRE + 'g' + token + g, Object.assign({ token, debug: 0 }, window.__netOpts)); again = Date.now() + 12000;
    p.on('open', () => { if (p !== peer) return; again = 0; if (role === 'host') { if (!live) say('state', 'waiting'); } else reach(); });
    p.on('connection', c => { if (p !== peer) return c.close(); if (role === 'host') take(c); });
    p.on('disconnected', () => { if (p === peer) again = Date.now() + 1500; });
    p.on('error', e => { if (p !== peer) return; if (e.type === 'peer-unavailable') { say('state', 'nobody'); tryT = Date.now() + 2500; return; } if (e.type === 'unavailable-id' && role === 'host') { if (live) return; code = String(Math.floor(1e4 + Math.random() * 9e4)); say('state', 'opening'); again = Date.now() + 300; return; } if (e.type === 'browser-incompatible') return say('state', 'old'); if (!live) say('state', 'offline'); if (!again) again = Date.now() + 3000; });
  }).catch(() => { if (g === gen) { say('state', 'offline'); again = Date.now() + 4000; } });
}
/* guest: knock on the host's door */
function reach() { if (!peer || peer.disconnected || live) return; tryT = Date.now() + 9000; const c = peer.connect(PRE + code, { reliable: true, serialization: 'raw', metadata: { token } }); if (c) take(c); }
function take(c) {
  /* a third phone gets turned away. The same phone coming back takes its place again */
  if (role === 'host' && live && conn && conn.metadata && c.metadata && conn.metadata.token !== c.metadata.token) { c.on('open', () => { try { c.send('=' + JSON.stringify({ m: 'busy' })); } catch (e) {} setTimeout(() => c.close(), 500); }); return; }
  const old = conn; if (old && old !== c && (role === 'guest' || live)) { drop(); }
  let f = null; const ready = () => { if (c.open && f && f.readyState === 'open' && conn !== c) { conn = c; fast = f; live = true; part = ''; heard = Date.now(); say('live', true); } else if (conn === c && f.readyState === 'open' && !live) { live = true; heard = Date.now(); say('live', true); } };
  c.on('open', () => { const pc = c.peerConnection; f = pc.createDataChannel('fast', { negotiated: true, id: 200, ordered: false, maxRetransmits: 0 }); f.binaryType = 'arraybuffer'; f.onopen = ready; f.onmessage = e => { if (conn === c) { heard = Date.now(); say('fast', e.data); } }; ready(); });
  c.on('data', s => { if (typeof s !== 'string') return; if (s === '={"m":"busy"}' && role === 'guest') return say('msg', { m: 'busy' }); if (conn !== c && f && c.open) { /* its first words can come before our own fast line reports open */ (c.early = c.early || []).push(s); const w = setInterval(() => { if (conn === c) { clearInterval(w); const L = c.early || []; c.early = null; L.forEach(q => read(c, q)); } else if (!c.open) clearInterval(w); }, 20); return; } if (conn === c && c.early) { const L = c.early; c.early = null; L.forEach(q => read(c, q)); } read(c, s); });
  c.on('close', () => { if (conn === c) lost(); else if (role === 'guest' && !live) tryT = Date.now() + 1500; }); c.on('error', () => { if (conn === c) lost(); else if (role === 'guest' && !live) tryT = Date.now() + 1500; });
}
function read(c, s) { if (conn !== c) return; heard = Date.now(); part += s.slice(1); if (s[0] === '+') return; let o; const t = part; part = ''; try { o = JSON.parse(t); } catch (e) { return; } if (o.m === 'ping') return N.send({ m: 'pong', t: o.t }); if (o.m === 'pong') { N.rtt = Math.round(performance.now() - o.t); return; } say('msg', o); }
function drop() { const c = conn; conn = null; fast = null; live = false; if (c) try { c.close(); } catch (e) {} }
function lost() { const was = live; drop(); if (was) say('live', false); if (role === 'guest') tryT = Date.now() + 700; }
function close() { gen++; role = null; again = tryT = 0; drop(); if (peer) { const p = peer; peer = null; try { p.destroy(); } catch (e) {} } }
/* back from another app: iPhone may have cut the line while the page slept */
function wake() { if (!role) return; if (!peer || peer.disconnected || peer.destroyed || !peer.open) start(); }
setInterval(() => { if (!role) return; const t = Date.now(), slept = t - tick > 4000; tick = t; if (slept) heard = Math.max(heard, t - QUIET + 3000); if (live) { N.send({ m: 'ping', t: performance.now() }); if (t - heard > QUIET) lost(); } if (again && t > again) { again = 0; if (peer && peer.disconnected && !peer.destroyed) { again = t + 6000; try { peer.reconnect(); } catch (e) { start(); } } else if (!peer || !peer.open) start(); } if (role === 'guest' && !live && tryT && t > tryT && peer && peer.open) reach(); }, 1000);
addEventListener('online', wake); addEventListener('pagehide', () => { if (role && conn) N.send({ m: 'away' }); });
})();
