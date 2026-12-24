/* Every sound is made in code and starts only after a tap, as iPhones require. */
(function () {
  'use strict';
  let ac, out, buf, on = true, wind;
  function wake() { if (!on) return; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .45; out.connect(ac.destination); buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); s.buffer = buf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 340; f.Q.value = 1.4; g.gain.value = .05; l.frequency.value = .11; lg.gain.value = 170; l.connect(lg); lg.connect(f.frequency); s.connect(f); f.connect(g); g.connect(out); s.start(); l.start(); wind = g; }
    if (ac.state !== 'running') ac.resume().catch(() => {}); } catch (e) { on = false; } }
  function tone(f, f2, len, vol, type, at) { const t = ac.currentTime + (at || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02); }
  function hiss(f, f2, len, vol, q, at) { const t = ac.currentTime + (at || 0), s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; b.type = 'bandpass'; b.Q.value = q || 1; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + len); }
  const FX = {
    tap: () => { tone(420, 300, .06, .16, 'triangle'); }, key: () => { tone(900, 700, .04, .12, 'square'); hiss(2400, 1800, .04, .2); }, paper: () => { hiss(3000, 5200, .16, .35, .7); hiss(4200, 2200, .14, .25, .7, .1); },
    knock: () => [0, .22, .44].forEach(a => { tone(150, 80, .13, .7, 'triangle', a); hiss(500, 200, .06, .5, 1, a); }), bad: () => { tone(190, 130, .2, .3, 'sawtooth'); tone(150, 100, .25, .3, 'sawtooth', .14); },
    scan: () => { tone(300, 1500, .6, .16, 'sine'); for (let i = 0; i < 6; i++) tone(1400, 1400, .03, .1, 'square', i * .1); }, stamp: () => { tone(120, 55, .14, .8, 'triangle'); hiss(900, 250, .1, .6); },
    open: () => { hiss(180, 700, .8, .6, 1.5); tone(70, 130, .8, .5, 'sawtooth'); [392, 523, 659].forEach((f, i) => tone(f, f, .5, .12, 'triangle', .5 + i * .09)); }, shut: () => { hiss(700, 160, .5, .6, 1.5); tone(120, 40, .5, .8, 'triangle', .42); hiss(300, 90, .4, .8, .8, .42); },
    alarm: () => [0, .5, 1].forEach(a => { tone(520, 390, .4, .2, 'square', a); }), good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .5, .15, 'triangle', i * .09)), fail: () => [330, 294, 247, 196].forEach((f, i) => tone(f, f * .97, .45, .2, 'triangle', i * .14)),
    win: () => [392, 523, 659, 784, 1047].forEach((f, i) => { tone(f, f, .7, .15, 'triangle', i * .12); tone(f / 2, f / 2, .7, .1, 'sine', i * .12); })
  };
  window.Sound = { wake, play(n) { if (on && ac && ac.state === 'running' && FX[n]) try { FX[n](); } catch (e) {} }, get on() { return on; }, set on(v) { on = v; if (!v && ac) ac.suspend().catch(() => {}); else wake(); } };
})();
