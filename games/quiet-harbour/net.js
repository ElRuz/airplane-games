/* Quiet Harbour: the lines between the phones, after Arena Zero's. A public meeting point (PeerJS) helps them find each other by a code; after that everything
   goes straight from phone to phone, encrypted, or through a relay when a mobile network needs one. Every guest has one line to the host.
   Nothing here touches the internet until the player opens a table or joins one. */
(function () {
'use strict';
const PRE = 'plane-games-quiet-harbour-1-', MAX = 30, CUT = 12000, QUIET = 9000, KEY = 'quiet-harbour.line', rid = () => Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8), newCode = () => String(Math.floor(1e4 + Math.random() * 9e4));
let peer = null, role = null, code = '', fixed = false, token = '', tick = 0, tryT = 0, again = 0, gen = 0, loading = null; const links = new Map();
/* the same phone gets the same place back after closing the page */
const same = c => { let t = null; try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.c === c && Date.now() - o.at < 24 * 36e5) t = o.t; } catch (e) {} t = t || rid(); try { localStorage.setItem(KEY, JSON.stringify({ c, t, at: Date.now() })); } catch (e) {} return t; };
const put = (l, s) => { try { if (l.c.open) l.c.send(s); } catch (e) {} };
const N = window.NET = {
  MAX, on: {}, get role() { return role; }, get code() { return code; }, get live() { return links.size > 0; }, has: id => links.has(id),
  /* with a code: open the same table again */
  host(c) { close(); role = 'host'; fixed = !!c; code = c || newCode(); token = rid(); start(); },
  join(c) { close(); role = 'guest'; code = c; token = same(c); start(); },
  keep() { fixed = true; },
  send(o, id) { const s = JSON.stringify(o); for (const l of id === undefined ? links.values() : [links.get(id)]) { if (!l) continue; for (let i = 0; i < s.length; i += CUT) put(l, (i + CUT < s.length ? '+' : '=') + s.slice(i, i + CUT)); } },
  drop(id) { const l = links.get(id); if (l) cut(l); }, close, wake
};
const say = (k, v, id) => { if (N.on[k]) N.on[k](v, id); };
const lib = () => window.Peer ? Promise.resolve() : loading || (loading = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = ok; s.onerror = () => { loading = null; no(); }; document.head.append(s); }));
function start() {
  const g = ++gen; say('state', 'opening'); if (peer) { const p = peer; peer = null; try { p.destroy(); } catch (e) {} }
  lib().then(() => {
    if (g !== gen) return; const p = peer = new window.Peer(role === 'host' ? PRE + code : PRE + 'g' + rid(), Object.assign({ token, debug: 0 }, window.__netOpts)); again = Date.now() + 12000;
    p.on('open', () => { if (p !== peer) return; again = 0; if (role === 'host') say('state', 'waiting'); else reach(); });
    p.on('connection', c => { if (p !== peer || role !== 'host') return c.close(); take(c, String(c.metadata && c.metadata.token || c.peer).slice(0, 40)); });
    p.on('disconnected', () => { if (p === peer) again = Date.now() + 1500; });
    p.on('error', e => { if (p !== peer) return; if (e.type === 'peer-unavailable') { say('state', 'nobody'); tryT = Date.now() + 2500; return; } if (e.type === 'unavailable-id' && role === 'host') { if (N.live) return; /* a table that is already known keeps its code: the meeting point frees it within a minute */ if (!fixed) code = newCode(); say('state', 'opening'); again = Date.now() + (fixed ? 4000 : 300); return; } if (e.type === 'browser-incompatible') return say('state', 'old'); if (!N.live) say('state', 'offline'); if (!again) again = Date.now() + 3000; });
  }).catch(() => { if (g === gen) { say('state', 'offline'); again = Date.now() + 4000; } });
}
function reach() { if (!peer || peer.disconnected || N.live) return; tryT = Date.now() + 9000; const c = peer.connect(PRE + code, { reliable: true, serialization: 'raw', metadata: { token } }); if (c) take(c, 'host'); }
function take(c, id) {
  const l = { c, id, part: '', heard: 0 }, on = () => links.get(id) === l, retry = () => { if (on()) lost(l); else if (role === 'guest' && !N.live) tryT = Date.now() + 1500; };
  c.on('open', () => {
    if (on() || !role) return; const old = links.get(id);
    if (!old && role === 'host' && links.size >= MAX + 2) { put(l, '={"m":"no","why":"full"}'); setTimeout(() => c.close(), 500); return; }
    if (old) { links.delete(id); try { old.c.close(); } catch (e) {} } links.set(id, l); l.heard = Date.now(); say('live', true, id);
  });
  c.on('data', s => { if (typeof s === 'string' && on()) read(l, s); }); c.on('close', retry); c.on('error', retry);
}
function read(l, s) { l.heard = Date.now(); l.part += s.slice(1); if (l.part.length > (role === 'host' ? 2e4 : 1e6)) return lost(l); if (s[0] === '+') return; let o; const t = l.part; l.part = ''; try { o = JSON.parse(t); } catch (e) { return; } if (!o || typeof o !== 'object' || o.m === 'ping') return; say('msg', o, l.id); }
function cut(l) { if (links.get(l.id) === l) links.delete(l.id); setTimeout(() => { try { l.c.close(); } catch (e) {} }, 80); }
function lost(l) { cut(l); say('live', false, l.id); if (role === 'guest') tryT = Date.now() + 700; }
function close() { gen++; role = null; again = tryT = 0; for (const l of [...links.values()]) cut(l); if (peer) { const p = peer; peer = null; setTimeout(() => { try { p.destroy(); } catch (e) {} }, 120); } }
/* back from another app: the phone may have cut the line while the page slept */
function wake() { if (!role) return; if (!peer || peer.disconnected || peer.destroyed || !peer.open) { if (N.live && peer && !peer.destroyed) again = Date.now(); else start(); } }
setInterval(() => { if (!role) return; const t = Date.now(), slept = t - tick > 5000; tick = t; for (const l of [...links.values()]) { if (slept) l.heard = Math.max(l.heard, t - QUIET + 4000); put(l, '={"m":"ping"}'); if (t - l.heard > QUIET) lost(l); } if (again && t > again) { again = 0; if (peer && peer.disconnected && !peer.destroyed) { again = t + 6000; try { peer.reconnect(); } catch (e) { start(); } } else if (!peer || !peer.open) start(); } if (role === 'guest' && !N.live && tryT && t > tryT && peer && peer.open) reach(); }, 1500);
addEventListener('online', wake); document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
})();
