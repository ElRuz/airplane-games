/* Every sound is made in code. Starts only after a tap, as iPhones require. */
(function () {
  'use strict';
  let ac, out, noiseBuf, on = true, music = false, next = 0, step = 0;
  function wake() {
    if (!on) return;
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); const k = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = 0.5; out.connect(k); k.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      if (ac.state !== 'running') ac.resume().catch(() => {});
    } catch (e) { on = false; }
  }
  const live = () => on && ac && ac.state === 'running';
  function tone(f, f2, len, vol, type = 'sine', at = 0) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02); }
  function hiss(f, f2, len, vol, q = 1, at = 0) { const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len); }
  const FX = {
    tap: () => tone(620, 880, 0.08, 0.2, 'triangle'),
    spark: () => tone(1300, 700, 0.12, 0.18, 'triangle'),
    ember: () => { hiss(500, 1800, 0.4, 0.5); tone(240, 120, 0.35, 0.25, 'sawtooth'); },
    frost: () => [1760, 2217, 2637].forEach((f, i) => tone(f, f * 0.98, 0.35, 0.12, 'sine', i * 0.05)),
    thunder: () => { hiss(4000, 300, 0.35, 0.8, 0.5); tone(900, 60, 0.3, 0.25, 'square'); },
    boulder: () => { tone(120, 45, 0.6, 0.6, 'triangle'); hiss(200, 90, 0.5, 0.6); },
    ward: () => { tone(330, 660, 0.35, 0.25); tone(495, 990, 0.35, 0.15); },
    mirror: () => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, f, 0.3, 0.1, 'triangle', i * 0.04)),
    mend: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.45, 0.13, 'sine', i * 0.09)),
    pilfer: () => [0, 0.09, 0.18].forEach(a => tone(1500, 2300, 0.07, 0.14, 'square', a)),
    star: () => { [523, 784, 1047, 1568, 2093].forEach((f, i) => tone(f, f * 1.01, 0.7, 0.14, 'triangle', i * 0.07)); hiss(6000, 800, 0.9, 0.2); },
    gale: () => { hiss(300, 2600, 0.7, 0.5, 2); },
    serpent: () => { hiss(5000, 7000, 0.45, 0.3, 4); tone(300, 180, 0.4, 0.15, 'sawtooth'); },
    familiar: () => { tone(620, 980, 0.16, 0.2, 'triangle'); tone(980, 560, 0.28, 0.2, 'triangle', 0.16); },
    tide: () => { hiss(250, 1400, 0.9, 0.7, 0.7); },
    tangle: () => [300, 360, 300, 240].forEach((f, i) => tone(f, f * 1.3, 0.16, 0.16, 'triangle', i * 0.08)),
    combo: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.35, 0.14, 'square', i * 0.06)),
    chest: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, f, 0.6, 0.15, 'triangle', i * 0.08); tone(f * 2, f * 2, 0.3, 0.05, 'sine', i * 0.08 + 0.04); }),
    level: () => [659, 831, 988, 1319].forEach((f, i) => tone(f, f, 0.4, 0.14, 'triangle', i * 0.07)),
    roar: () => { tone(160, 60, 0.9, 0.5, 'sawtooth'); hiss(500, 120, 0.9, 0.6); },
    trial: () => [880, 660, 880].forEach((f, i) => tone(f, f, 0.14, 0.2, 'square', i * 0.12)),
    charge: () => tone(400, 1400, 0.4, 0.2, 'triangle'),
    impact: () => { tone(190, 50, 0.22, 0.55, 'triangle'); hiss(1200, 200, 0.18, 0.5); },
    block: () => { tone(700, 480, 0.2, 0.3, 'triangle'); tone(1400, 900, 0.14, 0.12); },
    reflect: () => { tone(600, 2400, 0.25, 0.25, 'triangle'); tone(900, 3000, 0.25, 0.12); },
    clash: () => { hiss(2500, 500, 0.25, 0.5); tone(480, 160, 0.2, 0.25, 'square'); },
    fizzle: () => { tone(300, 140, 0.25, 0.14, 'sawtooth'); },
    count: () => tone(523, 523, 0.14, 0.25, 'triangle'),
    go: () => [784, 1047].forEach(f => tone(f, f, 0.4, 0.2, 'triangle')),
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.5, 0.18, 'triangle', i * 0.11)),
    lose: () => [440, 392, 330, 262].forEach((f, i) => tone(f, f * 0.98, 0.5, 0.18, 'triangle', i * 0.16))
  };
  const BASS = [131, 98, 110, 87], NOTES = [0, 7, 12, 16, 12, 7, 19, 12];
  function tick() { // quiet music box under the duel
    if (!music || !live()) { next = 0; return; }
    const t = ac.currentTime; if (next < t) next = t + 0.05;
    while (next < t + 0.15) {
      const b = BASS[(step >> 3) % 4], f = b * 4 * Math.pow(2, NOTES[step % 8] / 12), at = next - t;
      if (step % 4 === 0) tone(b, b, 0.9, 0.12, 'triangle', at);
      tone(f, f, 0.45, 0.035, 'sine', at); next += 0.3; step++;
    }
  }
  window.Sound = { wake, tick, play(n) { if (live() && FX[n]) try { FX[n](); } catch (e) {} }, set on(v) { on = v; if (!v && ac) ac.suspend().catch(() => {}); else wake(); }, get on() { return on; }, set music(v) { music = v; } };
})();
