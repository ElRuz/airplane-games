'use strict';
// A playable board: shows one puzzle in an svg, takes taps, remembers steps for Undo, and says when it is solved.
const jc = o => JSON.parse(JSON.stringify(o));
function Board(el, k, p, o = {}) {
  const q = K[k], u = o.uid || 'b'; let s = o.state ? jc(o.state) : q.init(p), hist = [], done = false, busy = 0, dragId = null;
  const draw = () => { const f = el.querySelector('.foc'), id = f && f.dataset.t; el.innerHTML = q.draw(s, p, u); if (id) { const e = el.querySelector(`[data-t="${id}"]`); if (e) e.classList.add('foc'); } };
  const flash = () => { const f = q.flash && q.flash(s, p); if (!f) return; const my = ++busy; el.classList.add('dimp'); f.forEach((i, n) => { setTimeout(() => { if (my !== busy || !el.isConnected) return; const e = el.querySelector(`[data-t="${i}"]`); if (e) { e.classList.add('lit'); e.firstChild.style.opacity = 1; } if (!o.mute) SND.play('note', String(i).replace(/\D/g, '') * 2); }, 500 + n * 620); setTimeout(() => { if (my !== busy || !el.isConnected) return; const e = el.querySelector(`[data-t="${i}"]`); if (e) { e.classList.remove('lit'); e.firstChild.style.opacity = ''; } if (n === f.length - 1) { busy = 0; el.classList.remove('dimp'); } }, 950 + n * 620); }); };
  const api = {
    get state() { return s; }, get done() { return done; },
    tap(id) { if (done || busy) return; const before = JSON.stringify(s), r = q.tap(s, p, String(id)); if (JSON.stringify(s) !== before) { hist.push(before); if (hist.length > 400) hist.shift(); } const nt = q.tone && q.tone(s, p, id); if (r === 'bad') { SND.play('bad'); el.classList.remove('bad'); void el.getBoundingClientRect(); el.classList.add('bad'); } else if (nt !== undefined) SND.play('note', nt); else SND.play('click'); draw(); if (q.win(s, p)) { done = true; el.classList.add('won'); if (o.win) o.win(); } else { if (o.change) o.change(s); flash(); } },
    undo() { if (done || !hist.length) return; busy = 0; s = JSON.parse(hist.pop()); draw(); SND.play('click'); if (o.change) o.change(s); }, reset() { if (done) return; busy = 0; hist.push(JSON.stringify(s)); s = q.init(p); draw(); SND.play('click'); if (o.change) o.change(s); flash(); }, draw
  };
  const at = e => { const t = document.elementFromPoint(e.clientX, e.clientY); const g = t && t.closest && t.closest('[data-t]'); return g && el.contains(g) ? g.dataset.t : null; };
  el.onpointerdown = e => { e.preventDefault(); SND.boot(); const id = at(e); dragId = id; if (id != null) api.tap(id); if (q.drag) try { el.setPointerCapture(e.pointerId); } catch (x) { } }; el.onpointermove = e => { if (!q.drag || dragId == null || !e.buttons) return; const id = at(e); if (id != null && id !== dragId) { dragId = id; api.tap(id); } }; el.onpointerup = el.onpointercancel = () => { dragId = null; };
  draw(); setTimeout(flash, 350); return api;
}
