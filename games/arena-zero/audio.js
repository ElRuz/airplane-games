/* All sound is made in code. Nothing is loaded. */
(function () {
'use strict';
let ac, out, mus, noise, on = true, music = true; const last = {};
function start() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); const cmp = ac.createDynamicsCompressor(); cmp.threshold.value = -14; cmp.ratio.value = 5; cmp.connect(ac.destination); out = ac.createGain(); out.gain.value = .8; out.connect(cmp); mus = ac.createGain(); mus.gain.value = .3; mus.connect(cmp);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
function env(g, t, a, d) { g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); }
function nz(t, vol, dur, f0, f1, type, dest) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type || 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); env(g, t, vol, dur); s.connect(f); f.connect(g); g.connect(dest || out); s.start(t, Math.random() * .4, dur + .02); }
function tone(t, vol, dur, f0, f1, type, dest) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); env(g, t, vol, dur); o.connect(g); g.connect(dest || out); o.start(t); o.stop(t + dur + .02); }
const GUN = {
  warden: (t, v) => { nz(t, .5 * v, .13, 5200, 500); tone(t, .45 * v, .09, 210, 60, 'triangle'); },
  kestrel: (t, v) => { nz(t, .36 * v, .08, 7000, 1100); tone(t, .3 * v, .06, 290, 90, 'triangle'); },
  bastion: (t, v) => { nz(t, .9 * v, .3, 3600, 160); tone(t, .8 * v, .2, 150, 36); },
  wasp: (t, v) => { nz(t, .4 * v, .1, 6200, 800); tone(t, .4 * v, .07, 260, 75, 'square'); },
  verdict: (t, v) => { nz(t, .8 * v, .22, 4300, 220); tone(t, .7 * v, .15, 190, 42); },
  meridian: (t, v) => { nz(t, .9 * v, .42, 6500, 130); tone(t, .8 * v, .24, 170, 30); nz(t + .16, .1 * v, .5, 1400, 200); },
  prism: (t, v) => { nz(t, .2 * v, .07, 7000, 2000); tone(t, .32 * v, .13, 920, 260, 'triangle'); },
  anvil: (t, v) => { nz(t, .5 * v, .12, 2900, 260); tone(t, .5 * v, .1, 130, 45); },
  comet: (t, v) => { nz(t, .6 * v, .36, 900, 3000); tone(t, .5 * v, .2, 120, 50); },
};
const S = {
  swing: t => nz(t, .4, .14, 900, 4200, 'bandpass'), eshot: t => { nz(t, .16, .09, 2200, 400); tone(t, .14, .08, 340, 130, 'triangle'); }, ebig: t => { nz(t, .4, .2, 2600, 200); tone(t, .35, .18, 180, 60); },
  hit: t => tone(t, .22, .045, 1900, 1300, 'square'), kill: t => { tone(t, .3, .07, 1250, 1250, 'square'); tone(t + .065, .3, .12, 1880, 1700, 'square'); }, hurt: t => { tone(t, .5, .14, 170, 70, 'sawtooth'); nz(t, .3, .1, 900, 200); },
  block: t => { tone(t, .2, .1, 2600, 1700, 'triangle'); nz(t, .12, .05, 8000, 4000, 'highpass'); }, ping: t => tone(t, .14, .1, 2300, 3100), blast: t => { nz(t, 1, .55, 2200, 60); tone(t, 1, .4, 120, 26); }, dash: t => nz(t, .28, .18, 700, 3600, 'bandpass'),
  reload: t => { nz(t, .22, .04, 3000, 1200, 'bandpass'); nz(t + .12, .2, .04, 2200, 900, 'bandpass'); }, loaded: t => { nz(t, .3, .035, 4200, 1800, 'bandpass'); tone(t, .14, .05, 700, 500, 'square'); }, swap: t => nz(t, .24, .05, 2600, 1500, 'bandpass'), dry: t => tone(t, .1, .03, 900, 700, 'square'),
  gadget: t => { tone(t, .22, .16, 420, 900, 'triangle'); }, stim: t => { [523, 659, 784].forEach((f, i) => tone(t + i * .06, .18, .2, f, f)); }, wave: t => { tone(t, .3, .4, 196, 196, 'sawtooth'); tone(t + .18, .3, .5, 294, 294, 'sawtooth'); }, boss: t => { tone(t, .5, 1.1, 98, 62, 'sawtooth'); tone(t + .02, .4, 1.1, 147, 92, 'sawtooth'); },
  clear: t => [392, 523, 659, 784].forEach((f, i) => tone(t + i * .08, .2, .3, f, f, 'triangle')), win: t => [392, 523, 659, 784, 1046].forEach((f, i) => tone(t + i * .11, .24, .5, f, f, 'triangle')), lose: t => [330, 262, 196].forEach((f, i) => tone(t + i * .17, .26, .5, f, f * .97, 'triangle')),
  ui: t => tone(t, .12, .045, 760, 620, 'square'), pick: t => { tone(t, .2, .1, 520, 780, 'triangle'); tone(t + .07, .2, .16, 780, 1040, 'triangle'); }, tick: t => tone(t, .28, .08, 660, 640, 'square'), go: t => tone(t, .34, .28, 1320, 1300, 'square'), zero: t => { tone(t, .5, .8, 700, 60, 'sawtooth'); nz(t, .3, .7, 4000, 100); }, zeroEnd: t => tone(t, .3, .4, 80, 500, 'sawtooth'), ready: t => { tone(t, .2, .12, 880, 880, 'triangle'); tone(t + .1, .2, .22, 1320, 1320, 'triangle'); }, rung: t => { tone(t, .22, .09, 660, 660, 'triangle'); tone(t + .08, .22, .18, 990, 990, 'triangle'); }, low: t => tone(t, .3, .12, 62, 44), tele: t => tone(t, .1, .25, 500, 1300, 'triangle'),
};
function play(n, vol) { if (!on || !ac || ac.state !== 'running') return; const t = ac.currentTime; if (t - (last[n] || -1) < .035) return; last[n] = t; if (GUN[n]) GUN[n](t, vol === undefined ? 1 : vol); else if (S[n]) S[n](t); }
/* music: a dry 16-step pulse that thickens with the fight */
let step = 0, next = 0; const root = [0, 0, 0, 0, 3, 3, -2, -2];
function tick(level) { if (!ac || ac.state !== 'running' || !music || level < 0) { next = 0; return; } const now = ac.currentTime; if (!next || next < now - .2) next = now + .05; const len = 60 / 124 / 4;
  while (next < now + .12) { const s = step % 16, bar = (step / 16 | 0) % 8, t = next, n = 49 * Math.pow(2, root[bar] / 12);
    if (s % 4 === 0 && (level > 0 || s === 0)) tone(t, .75, .16, 130, 38, 'sine', mus); if (level > 0 && s % 8 === 4) nz(t, .3, .12, 3500, 900, 'bandpass', mus); if (level > 0 && s % 2 === (level > 1 ? s % 2 : 0)) nz(t, s % 4 === 2 ? .15 : .07, .035, 9000, 7000, 'highpass', mus);
    if ([0, 3, 6, 8, 11, 14].includes(s)) tone(t, level > 0 ? .36 : .2, .14, n * (s === 11 ? 2 : 1), n * (s === 11 ? 2 : 1), 'sawtooth', mus); if (level > 1 && s % 4 === 2) tone(t, .1, .1, n * [8, 9.51, 11.99, 8][s >> 2], n * 8, 'triangle', mus); step++; next += len; } }
window.SFX = { start, play, tick, set(a, b) { on = a; music = b; }, pause() { if (ac && ac.state === 'running') ac.suspend().catch(() => {}); }, get state() { return ac ? ac.state : 'none'; } };
})();
