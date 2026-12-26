'use strict';
// Sounds are made in code and start only after a tap, as iPhones require.
const Sound = (() => {
  let ac, out, buf, on = true;
  function wake() { if (!on) return; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .4; out.connect(ac.destination); buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (ac.state !== 'running') ac.resume().catch(() => {}); } catch (e) { on = false; } }
  const tone = (f, f2, len, vol, type = 'triangle', at = 0) => { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02); };
  const hiss = (f, len, vol, at = 0, q = 1) => { const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * .4); s.stop(t + len); };
  const FX = {
    tap: () => tone(520, 380, .05, .14), roll: () => [0, .07, .13, .22, .28, .36].forEach((a, i) => { hiss(1500 + i * 180, .05, .7, a, 2); tone(260 + i * 20, 160, .05, .25, 'triangle', a); }), gain: () => [660, 880].forEach((f, i) => tone(f, f, .16, .13, 'triangle', i * .07)),
    build: () => { [0, .13].forEach(a => { tone(190, 90, .09, .6, 'triangle', a); hiss(900, .05, .5, a); }); tone(523, 523, .25, .12, 'triangle', .26); }, robber: () => { tone(160, 70, .5, .35, 'sawtooth'); tone(233, 110, .5, .2, 'sawtooth', .08); }, trade: () => { [1300, 1700, 1500].forEach((f, i) => tone(f, f, .1, .08, 'sine', i * .06)); },
    card: () => { hiss(3400, .12, .4); hiss(4600, .1, .3, .08); }, award: () => [523, 659, 784].forEach((f, i) => tone(f, f, .35, .15, 'triangle', i * .1)), turn: () => { tone(392, 392, .18, .14); tone(587, 587, .3, .14, 'triangle', .13); }, no: () => tone(180, 130, .18, .25, 'square'), win: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, f, .7, .15, 'triangle', i * .12); tone(f / 2, f / 2, .7, .1, 'sine', i * .12); })
  };
  return { wake, play(n) { if (on && ac && ac.state === 'running') try { FX[n](); } catch (e) {} }, get on() { return on; }, set on(v) { on = v; if (!v) { if (ac) ac.suspend().catch(() => {}); } else wake(); } };
})();
window.Sound = Sound;
