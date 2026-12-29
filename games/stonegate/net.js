/* Stonegate: the lines between the phones, from Arena Zero's net.js. A public meeting point (PeerJS) helps them find each other by a code. After that everything
   goes straight from phone to phone, encrypted, or through a relay when a mobile network does not allow that. Every guest has one line to the host.
   Nothing here touches the internet until someone opens an online game. */
(function () {
'use strict';
const PRE = 'plane-games-stonegate-1-', MAX = 14, CUT = 12000, QUIET = 8000, rid = () => Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8), five = () => String(Math.floor(1e4 + Math.random() * 9e4));
/* links: who is on the line now. The host knows a guest by its token, so the same phone gets its place back. A guest has one line, called host */
let peer = null, role = null, code = '', token = '', tick = 0, tryT = 0, again = 0, gen = 0, loading = null, taken = 0, fixed = false; const links = new Map();
const put = (l, s) => { try { if (l.c.open) l.c.send(s); } catch (e) {} };
const N = window.Net = {
  on: {}, rid, get role() { return role; }, get code() { return code; }, get token() { return token; }, get live() { return links.size > 0; }, get open() { return !!(peer && peer.open); }, has: id => links.has(id),
  /* c, t: the code and token of a game that goes on */
  host(c, t) { close(); role = 'host'; fixed = !!c; taken = 0; code = c || five(); token = t || rid(); start(); },
  join(c, t) { close(); role = 'guest'; code = c; token = t; start(); },
  /* without id: to everyone */
  send(o, id) { const s = JSON.stringify(o); for (const l of id === undefined ? links.values() : [links.get(id)]) { if (!l) continue; if (s.length <= CUT) put(l, '=' + s); else for (let i = 0; i < s.length; i += CUT) put(l, (i + CUT < s.length ? '+' : '=') + s.slice(i, i + CUT)); } },
  drop(id) { const l = links.get(id); if (l) cut(l); },
  close, wake,
};
const say = (k, v, id) => { if (N.on[k]) N.on[k](v, id); };
const lib = () => window.Peer ? Promise.resolve() : loading || (loading = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = ok; s.onerror = () => { loading = null; no(); }; document.head.append(s); }));
function start() {
  const g = ++gen; say('state', 'opening'); if (peer) { const p = peer; peer = null; try { p.destroy(); } catch (e) {} }
  lib().then(() => {
    if (g !== gen) return; const p = peer = new window.Peer(role === 'host' ? PRE + code : PRE + 'g' + rid(), Object.assign({ token, debug: 0 }, window.__netOpts)); again = Date.now() + 12000;
    p.on('open', () => { if (p !== peer) return; again = 0; taken = 0; if (role === 'host') { fixed = true; say('state', 'open'); } else reach(); });
    p.on('connection', c => { if (p !== peer) return c.close(); if (role === 'host') take(c, c.metadata && c.metadata.token || c.peer); });
    p.on('disconnected', () => { if (p === peer) again = Date.now() + 1500; });
    p.on('error', e => {
      if (p !== peer) return; if (e.type === 'peer-unavailable') { say('state', 'nobody'); tryT = Date.now() + 2500; return; }
      /* a new game takes another code at once. A game that goes on waits for its own code first: the meeting point may still hold it for the old page */
      if (e.type === 'unavailable-id' && role === 'host') { if (!fixed || ++taken > 12) { code = five(); taken = 0; } say('state', 'opening'); again = Date.now() + (fixed ? 5000 : 300); return; }
      if (e.type === 'browser-incompatible') return say('state', 'old'); if (!N.live) say('state', 'offline'); if (!again) again = Date.now() + 3000;
    });
  }).catch(() => { if (g === gen) { say('state', 'offline'); again = Date.now() + 4000; } });
}
/* guest: knock on the host's door */
function reach() { if (!peer || peer.disconnected || N.live) return; tryT = Date.now() + 9000; const c = peer.connect(PRE + code, { reliable: true, serialization: 'raw', metadata: { token } }); if (c) take(c, 'host'); }
function take(c, id) {
  const l = { c, id, part: '', heard: 0 }, on = () => links.get(id) === l, retry = () => { if (on()) lost(l); else if (role === 'guest' && !N.live) tryT = Date.now() + 1500; };
  c.on('open', () => {
    if (on() || !role) return; const old = links.get(id); if (!old && role === 'host' && links.size >= MAX) return c.close();
    /* the same phone coming back takes its place again */
    if (old) { links.delete(id); try { old.c.close(); } catch (e) {} } links.set(id, l); l.heard = Date.now(); say('live', true, id);
  });
  c.on('data', s => { if (typeof s === 'string' && on()) read(l, s); });
  c.on('close', retry); c.on('error', retry);
}
function read(l, s) { l.heard = Date.now(); l.part += s.slice(1); if (l.part.length > 1e6) return lost(l); if (s[0] === '+') return; let o; const t = l.part; l.part = ''; try { o = JSON.parse(t); } catch (e) { return; } if (!o || typeof o !== 'object') return; if (o.m === 'ping') return N.send({ m: 'pong' }, l.id); if (o.m !== 'pong') say('msg', o, l.id); }
function cut(l) { if (links.get(l.id) === l) links.delete(l.id); /* let the last words out first */ setTimeout(() => { try { l.c.close(); } catch (e) {} }, 200); }
function lost(l) { cut(l); say('live', false, l.id); if (role === 'guest') tryT = Date.now() + 700; }
function close() { gen++; role = null; again = tryT = 0; for (const l of [...links.values()]) { links.delete(l.id); try { l.c.close(); } catch (e) {} } if (peer) { const p = peer; peer = null; try { p.destroy(); } catch (e) {} } }
/* back from another app: iPhone may have cut the line while the page slept */
function wake() { if (!role) return; if (!peer || peer.disconnected || peer.destroyed || !peer.open) { if (N.live && peer && !peer.destroyed) again = Date.now(); else start(); } }
setInterval(() => { if (!role) return; const t = Date.now(), slept = t - tick > 4000; tick = t; for (const l of [...links.values()]) { if (slept) l.heard = Math.max(l.heard, t - QUIET + 4000); N.send({ m: 'ping' }, l.id); if (t - l.heard > QUIET) lost(l); } if (again && t > again) { again = 0; if (peer && peer.disconnected && !peer.destroyed) { again = t + 6000; try { peer.reconnect(); } catch (e) { start(); } } else if (!peer || !peer.open) start(); } if (role === 'guest' && !N.live && tryT && t > tryT && peer && peer.open) reach(); }, 1000);
addEventListener('online', wake); document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
})();
