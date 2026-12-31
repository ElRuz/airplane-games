/* Elemental Masters: the line between the two phones, from Arena Zero's net.js. A public meeting point (PeerJS) helps them find each other by a code. After that the match goes
   straight from phone to phone, encrypted, or through a relay when a mobile network does not allow that. 
   Nothing here touches the internet until the player opens "Two phones". */
(function () {
'use strict';
const PRE = 'plane-games-elemental-masters-1-', MAX = 2, CUT = 12000, QUIET = 6000, rid = () => Math.random().toString(36).slice(2, 12);
/* links: who is on the line now. The host knows a guest by its token, so the same phone gets its place back. A guest has one line, called host */
let peer = null, role = null, code = '', token = '', tick = 0, tryT = 0, again = 0, gen = 0, loading = null; const links = new Map();
/* the page can be closed and opened again in the middle of a match: the same phone then gets its player back */
const same = c => { const K = 'elemental-masters.line'; let t = null; try { const o = JSON.parse(localStorage.getItem(K)); if (o && o.c === c && Date.now() - o.at < 6 * 36e5) t = o.t; } catch (e) {} t = t || rid(); try { localStorage.setItem(K, JSON.stringify({ c, t, at: Date.now() })); } catch (e) {} return t; };
const put = (l, s) => { try { if (l.c.open) l.c.send(s); } catch (e) {} };
const N = window.DuelLine = {
  MAX, rtt: 0, on: {}, get role() { return role; }, get code() { return code; }, get live() { return links.size > 0; }, has: id => links.has(id),
  host() { close(); role = 'host'; code = String(Math.floor(1e4 + Math.random() * 9e4)); token = rid(); start(); },
  join(c) { close(); role = 'guest'; code = c; token = same(c); start(); },
  /* without id: to everyone */
  send(o, id) { const s = JSON.stringify(o); for (const l of id === undefined ? links.values() : [links.get(id)]) { if (!l) continue; if (s.length <= CUT) put(l, '=' + s); else for (let i = 0; i < s.length; i += CUT) put(l, (i + CUT < s.length ? '+' : '=') + s.slice(i, i + CUT)); } },
  fast(b, id) { const l = role === 'guest' ? links.get('host') : [...links.values()][0]; if (l && l.f.readyState === 'open' && l.f.bufferedAmount < 60000) try { l.f.send(b); } catch (e) {} },
  drop(id) { const l = links.get(id); if (l) cut(l); },
  close, wake,
  /* says a last word, then hangs up. A new line can be opened at once */
  quit(o) { const L = [...links.values()], p = peer, s = '=' + JSON.stringify(o); links.clear(); peer = null; role = null; gen++; again = tryT = 0; for (const l of L) put(l, s); setTimeout(() => { for (const l of L) try { l.c.close(); } catch (e) {} if (p) try { p.destroy(); } catch (e) {} }, 300); },
};
const say = (k, v, id) => { if (N.on[k]) N.on[k](v, id); };
const lib = () => window.Peer ? Promise.resolve() : loading || (loading = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = ok; s.onerror = () => { loading = null; no(); }; document.head.append(s); }));
function start() {
  const g = ++gen; say('state', 'opening'); if (peer) { const p = peer; peer = null; try { p.destroy(); } catch (e) {} }
  lib().then(() => {
    if (g !== gen) return; const p = peer = new window.Peer(role === 'host' ? PRE + code : PRE + 'g' + rid(), Object.assign({ token, debug: 0 }, window.__netOpts)); again = Date.now() + 12000;
    p.on('open', () => { if (p !== peer) return; again = 0; if (role === 'host') { if (!N.live) say('state', 'waiting'); } else reach(); });
    p.on('connection', c => { if (p !== peer) return c.close(); if (role === 'host') take(c, c.metadata && c.metadata.token || c.peer); });
    p.on('disconnected', () => { if (p === peer) again = Date.now() + 1500; });
    p.on('error', e => { if (p !== peer) return; if (e.type === 'peer-unavailable') { say('state', 'nobody'); tryT = Date.now() + 2500; return; } if (e.type === 'unavailable-id' && role === 'host') { if (N.live) return; code = String(Math.floor(1e4 + Math.random() * 9e4)); say('state', 'opening'); again = Date.now() + 300; return; } if (e.type === 'browser-incompatible') return say('state', 'old'); if (!N.live) say('state', 'offline'); if (!again) again = Date.now() + 3000; });
  }).catch(() => { if (g === gen) { say('state', 'offline'); again = Date.now() + 4000; } });
}
/* guest: knock on the host's door */
function reach() { if (!peer || peer.disconnected || N.live) return; tryT = Date.now() + 9000; const c = peer.connect(PRE + code, { reliable: true, serialization: 'raw', metadata: { token } }); if (c) take(c, 'host'); }
function take(c, id) {
  const l = { c, id, f: null, part: '', heard: 0, early: [] }, on = () => links.get(id) === l, retry = () => { if (on()) lost(l); else if (role === 'guest' && !N.live) tryT = Date.now() + 1500; };
  const ready = () => {
    if (on() || !c.open || !l.f || l.f.readyState !== 'open' || !role) return; const old = links.get(id);
    /* one phone too many gets turned away. The same phone coming back takes its place again */
    if (!old && role === 'host' && links.size >= MAX - 1) { put(l, '={"m":"busy"}'); setTimeout(() => c.close(), 500); return; }
    if (old) { links.delete(id); try { old.c.close(); } catch (e) {} } links.set(id, l); l.heard = Date.now(); say('live', true, id);
    /* its first words can come before our own fast line reports open */ const L = l.early; l.early = []; for (const s of L) read(l, s);
  };
  c.on('open', () => { l.f = c.peerConnection.createDataChannel('fast', { negotiated: true, id: 200, ordered: false, maxRetransmits: 0 }); l.f.binaryType = 'arraybuffer'; l.f.onopen = ready; l.f.onmessage = e => { if (on()) { l.heard = Date.now(); say('fast', e.data, id); } }; ready(); });
  c.on('data', s => { if (typeof s !== 'string') return; if (on()) return read(l, s); if (s === '={"m":"busy"}' && role === 'guest') return say('msg', { m: 'busy' }, id); if (l.early.length < 50) l.early.push(s); });
  c.on('close', retry); c.on('error', retry);
}
function read(l, s) { if (links.get(l.id) !== l) return; l.heard = Date.now(); l.part += s.slice(1); if (l.part.length > 4e6) return lost(l); if (s[0] === '+') return; let o; const t = l.part; l.part = ''; try { o = JSON.parse(t); } catch (e) { return; } if (!o) return; if (o.m === 'ping') return N.send({ m: 'pong', t: o.t }, l.id); if (o.m === 'pong') { N.rtt = Math.round(performance.now() - o.t); return; } say('msg', o, l.id); }
function cut(l) { if (links.get(l.id) === l) links.delete(l.id); /* let the last words out first */ setTimeout(() => { try { l.c.close(); } catch (e) {} }, 60); }
function lost(l) { cut(l); say('live', false, l.id); if (role === 'guest') tryT = Date.now() + 700; }
function close() { gen++; role = null; again = tryT = 0; for (const l of [...links.values()]) { links.delete(l.id); try { l.c.close(); } catch (e) {} } if (peer) { const p = peer; peer = null; try { p.destroy(); } catch (e) {} } }
/* back from another app: iPhone may have cut the line while the page slept */
function wake() { if (!role) return; if (!peer || peer.disconnected || peer.destroyed || !peer.open) { if (N.live && peer && !peer.destroyed) again = Date.now(); else start(); } }
setInterval(() => { if (!role) return; const t = Date.now(), slept = t - tick > 4000; tick = t; for (const l of [...links.values()]) { if (slept) l.heard = Math.max(l.heard, t - QUIET + 3000); N.send({ m: 'ping', t: performance.now() }, l.id); if (t - l.heard > QUIET) lost(l); } if (again && t > again) { again = 0; if (peer && peer.disconnected && !peer.destroyed) { again = t + 6000; try { peer.reconnect(); } catch (e) { start(); } } else if (!peer || !peer.open) start(); } if (role === 'guest' && !N.live && tryT && t > tryT && peer && peer.open) reach(); }, 1000);
addEventListener('online', wake);
})();
