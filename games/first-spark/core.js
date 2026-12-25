'use strict';
// ---------- helpers ----------
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const approach = (v, t, d) => v < t ? Math.min(v + d, t) : Math.max(v - d, t);
const hyp = Math.hypot;
const $ = s => document.querySelector(s);
function RNG(seed) {
  let s = (seed >>> 0) || 1;
  const f = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.range = (a, b) => a + (b - a) * f();
  f.int = (a, b) => Math.floor(a + (b - a + 1) * f());
  f.pick = a => a[Math.floor(f() * a.length)];
  f.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return f;
}
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = x => { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), f * f * (3 - 2 * f)); };
function mix(c1, c2, t) {
  const p = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = p(c1), b = p(c2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], clamp(t))).toString(16).padStart(2, '0')).join('');
}

// ---------- save ----------
const SAVE_KEY = 'first-spark:save', SET_KEY = 'first-spark:settings';
const Store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const Settings = Object.assign({ music: 0.6, sfx: 0.8, diff: 1, left: false, shake: true, big: false, pic: 0 }, Store.get(SET_KEY) || {});
const saveSettings = () => Store.set(SET_KEY, Settings);

// ---------- sound: everything is synthesised ----------
const Snd = {
  ctx: null, danger: 0, era: 1, next: 0, step: 0,
  scales: [[0, 3, 5, 7, 10], [0, 2, 4, 7, 9], [0, 2, 5, 7, 9], [0, 2, 4, 7, 11], [0, 3, 5, 7, 8], [0, 2, 3, 7, 9], [0, 3, 5, 7, 10]],
  roots: [196, 220, 207.65, 196, 164.81, 174.61, 185],
  init() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      try { this.ctx = new C(); } catch (e) { return; }
      const c = this.ctx;
      this.master = c.createGain(); this.master.gain.value = 0.9;
      const comp = c.createDynamicsCompressor(); this.master.connect(comp); comp.connect(c.destination);
      this.mus = c.createGain(); this.fx = c.createGain();
      const d = c.createDelay(1), fb = c.createGain(), wet = c.createGain();
      d.delayTime.value = 0.38; fb.gain.value = 0.35; wet.gain.value = 0.4;
      this.mus.connect(this.master); this.mus.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(this.master);
      this.fx.connect(this.master);
      const b = c.createBuffer(1, c.sampleRate, c.sampleRate), ch = b.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      this.noise = b; this.vol();
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => { });
  },
  vol() { if (this.ctx) { this.mus.gain.value = Settings.music * 0.5; this.fx.gain.value = Settings.sfx; } },
  tone(f, dur, { type = 'sine', vol = 0.2, to = f, at = 0, out, attack = 0.005 } = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out || this.fx); o.start(t); o.stop(t + dur + 0.05);
  },
  hiss(dur, { f = 1200, q = 1, vol = 0.2, to = f, at = 0, type = 'bandpass', out } = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(out || this.fx); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  },
  play(n) {
    if (!this.ctx) return;
    const T = this.tone.bind(this), H = this.hiss.bind(this);
    switch (n) {
      case 'jump': T(260, .13, { to: 480, vol: .1, type: 'triangle' }); break;
      case 'land': H(.09, { f: 300, vol: .16 }); break;
      case 'step': H(.04, { f: 700, vol: .04 }); break;
      case 'grab': H(.05, { f: 1800, vol: .1 }); T(330, .06, { vol: .06 }); break;
      case 'splash': H(.35, { f: 900, to: 300, vol: .22 }); break;
      case 'swish': H(.14, { f: 900, to: 2200, vol: .12 }); break;
      case 'eat': H(.06, { f: 2000, vol: .15 }); H(.06, { f: 1500, vol: .15, at: .1 }); T(520, .12, { to: 660, at: .18, vol: .1 }); break;
      case 'pick': T(600, .08, { to: 800, vol: .1, type: 'triangle' }); break;
      case 'crack': H(.07, { f: 2600, vol: .3, q: .6 }); T(180, .08, { vol: .2, to: 90 }); break;
      case 'miss': T(160, .2, { to: 90, type: 'triangle', vol: .15 }); break;
      case 'hurt': T(300, .28, { to: 90, type: 'sawtooth', vol: .13 }); H(.12, { f: 500, vol: .2 }); break;
      case 'warn': T(740, .09, { type: 'square', vol: .06 }); T(740, .09, { type: 'square', vol: .06, at: .13 }); break;
      case 'growl': T(95, .5, { to: 60, type: 'sawtooth', vol: .16 }); H(.4, { f: 240, vol: .12 }); break;
      case 'call': { const l = [420, 480, 380, 300, 260, 240, 900][this.era] || 400; T(l, .16, { to: l * 1.5, type: 'triangle', vol: .18 }); T(l * 1.4, .22, { to: l * .9, type: 'triangle', vol: .16, at: .16 }); break; }
      case 'spark': [0, 4, 7, 12].forEach((s, i) => T(660 * 2 ** (s / 12), .3, { at: i * .06, vol: .08 })); break;
      case 'level': [0, 5, 9, 12].forEach((s, i) => T(392 * 2 ** (s / 12), .45, { at: i * .09, vol: .11, type: 'triangle' })); break;
      case 'feat': [0, 4, 7, 12, 16].forEach((s, i) => T(330 * 2 ** (s / 12), .6, { at: i * .1, vol: .11, type: 'triangle' })); break;
      case 'ui': T(520, .05, { vol: .06 }); break;
      case 'fire': H(.5, { f: 600, to: 1600, vol: .15 }); break;
      case 'rumble': H(.8, { f: 90, vol: .5, q: .5 }); break;
      case 'die': [0, -3, -7, -12].forEach((s, i) => T(330 * 2 ** (s / 12), .5, { at: i * .18, vol: .13, type: 'triangle' })); break;
    }
  },
  note(n) { this.tone(262 * 2 ** (n / 12), .4, { type: 'triangle', vol: .2 }); },
  music(dt) { // soft generative score: plucks, pad and a pulse that wakes up near danger
    const c = this.ctx; if (!c || c.state !== 'running' || Settings.music <= 0) return;
    const beat = 0.3 - this.danger * 0.08; if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.15) {
      const at = this.next - c.currentTime, sc = this.scales[this.era], root = this.roots[this.era], s = this.step++;
      const bar = Math.floor(s / 16), phrase = hash(bar % 4 + Math.floor(bar / 8) * 7 + this.era * 31);
      const deg = [0, 3, 4, 2][bar % 4];
      const f = d => root * 2 ** ((sc[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5)) / 12);
      if (s % 16 === 0) for (const k of [0, 2, 4]) this.tone(f(deg + k) / 2, beat * 17, { vol: .05, attack: beat * 5, out: this.mus, at, type: 'triangle' });
      const h = hash(s % 32 + bar % 2 * 50 + Math.floor(bar / 4) * 9 + this.era * 100);
      if (h > 0.62 && phrase > .15) this.tone(f(deg + Math.floor(h * 37) % 6), .7, { vol: .1, out: this.mus, at, type: this.era === 4 ? 'triangle' : 'sine' });
      if (s % 8 === 0 && this.era > 0) this.tone(74, .16, { to: 46, vol: .14 + this.danger * .2, out: this.mus, at });
      if (this.danger > .3 && s % 2 === 0) this.hiss(.05, { f: 4000, vol: .05 * this.danger, out: this.mus, at });
      if (this.danger > .3 && s % 8 === 5) this.tone(98, .14, { to: 60, vol: .3 * this.danger, out: this.mus, at });
      this.next += beat;
    }
  }
};

// ---------- input: touch first, then controller and keyboard ----------
const Input = {
  x: 0, y: 0, btn: { jump: false, act: false, call: false }, hit: {}, rel: {}, keys: {}, stick: null, pads: {}, padIdx: -1, padWas: {}, layout: [], source: 'touch',
  resetAll() { this.x = this.y = 0; this.stick = null; this.pads = {}; this.keys = {}; for (const k in this.btn) this.btn[k] = false; this.hit = {}; this.rel = {}; },
  bind(cv) {
    const pos = e => ({ x: e.clientX, y: e.clientY });
    cv.addEventListener('pointerdown', e => {
      e.preventDefault(); Snd.init(); this.source = 'touch'; const p = pos(e);
      try { cv.setPointerCapture(e.pointerId); } catch (_) { }
      if (this.onPoint && this.onPoint('down', p, e.pointerId)) return;
      for (const b of this.layout) if (hyp(p.x - b.x, p.y - b.y) < b.r * 1.3) { this.pads[e.pointerId] = b.id; return; }
      const W = innerWidth, left = Settings.left ? p.x > W * .5 : p.x < W * .5;
      if (left && !this.stick) this.stick = { id: e.pointerId, ox: p.x, oy: p.y, x: p.x, y: p.y };
    });
    cv.addEventListener('pointermove', e => {
      const p = pos(e); if (this.onPoint && this.onPoint('move', p, e.pointerId)) return;
      const s = this.stick; if (!s || s.id !== e.pointerId) return;
      s.x = p.x; s.y = p.y; const d = hyp(s.x - s.ox, s.y - s.oy), m = 52;
      if (d > m) { s.ox = s.x - (s.x - s.ox) / d * m; s.oy = s.y - (s.y - s.oy) / d * m; }
    });
    const up = e => {
      if (this.onPoint) this.onPoint('up', pos(e), e.pointerId);
      delete this.pads[e.pointerId]; if (this.stick && this.stick.id === e.pointerId) this.stick = null;
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
    addEventListener('keydown', e => { if (!e.repeat) { this.keys[e.code] = true; this.source = 'keys'; } });
    addEventListener('keyup', e => { this.keys[e.code] = false; });
    addEventListener('blur', () => this.resetAll());
    addEventListener('gamepaddisconnected', e => { if (e.gamepad.index === this.padIdx) { this.padIdx = -1; if (window.UI) UI.pause(); } });
  },
  poll() {
    let x = 0, y = 0; const now = { jump: false, act: false, call: false }, k = this.keys;
    if (this.stick) { const s = this.stick; x = (s.x - s.ox) / 44; y = (s.y - s.oy) / 44; }
    for (const id in this.pads) now[this.pads[id]] = true;
    if (k.ArrowLeft || k.KeyA) x = -1; if (k.ArrowRight || k.KeyD) x = 1; if (k.ArrowUp || k.KeyW) y = -1; if (k.ArrowDown || k.KeyS) y = 1;
    if (k.Space) now.jump = true; if (k.KeyJ || k.KeyX) now.act = true; if (k.KeyK || k.KeyC) now.call = true;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    if (this.padIdx < 0) for (const g of pads) if (g && g.buttons.some(b => b.pressed)) { this.padIdx = g.index; if (window.PadGuide) PadGuide.hint(); break; }
    const g = this.padIdx >= 0 ? pads[this.padIdx] : null, pn = {};
    if (g && !(window.PadGuide && PadGuide.busy())) {
      const ax = g.axes[0] || 0, ay = g.axes[1] || 0, b = i => !!(g.buttons[i] && g.buttons[i].pressed);
      if (hyp(ax, ay) > .2) { x = ax * 1.15; y = ay * 1.15; }
      if (b(14)) x = -1; if (b(15)) x = 1; if (b(12)) y = -1; if (b(13)) y = 1; const play = window.UI && !UI.screen && !G.mini; if (play && b(6)) y = -1; if (play && b(1)) y = 1; pn.l3 = b(10); pn.r3 = b(11);
      pn.jump = b(0); pn.act = b(2) || b(7); pn.call = b(3) || b(4) || b(5); pn.back = b(1); pn.menu = b(9); pn.body = b(8);
      pn.up = b(12) || ay < -.6; pn.down = b(13) || ay > .6; pn.left = b(14) || ax < -.6; pn.right = b(15) || ax > .6;
      for (const n of ['jump', 'act', 'call']) if (pn[n]) now[n] = true;
      if (Object.values(pn).some(v => v)) this.source = 'pad';
    }
    this.padHit = {}; for (const n in pn) this.padHit[n] = pn[n] && !this.padWas[n]; this.padWas = pn;
    if (this.bot) { const b = this.bot; x = b.x || 0; y = b.y || 0; now.jump = !!b.jump; now.act = !!b.act; now.call = !!b.call; }
    this.x = clamp(x, -1, 1); this.y = clamp(y, -1, 1); if (Math.abs(this.x) < .2) this.x = 0;
    for (const n in now) { if (now[n] && !this.btn[n]) this.hit[n] = true; if (!now[n] && this.btn[n]) this.rel[n] = true; this.btn[n] = now[n]; }
  },
  clearEdges() { this.hit = {}; this.rel = {}; }
};
