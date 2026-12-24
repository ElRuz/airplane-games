/* Rune reader. Works on one finger stroke, fully offline.
   Method: resample -> centre -> scale -> compare with every template at its best small tilt
   (closed-form angle, as in the Protractor recogniser). Templates are drawn here by hand;
   none of them come from other people's handwriting. */
(function (root) {
  'use strict';
  const N = 48, TILT = 0.6; // about 34 degrees of forgiveness either way
  const arc = (cx, cy, r, a0, a1, n = 40, ry = r) => Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + ry * Math.sin(a)];
  });
  const star = []; for (let i = 0; i <= 5; i++) { const a = (126 + i * 144) * Math.PI / 180; star.push([50 + 50 * Math.cos(a), 50 + 50 * Math.sin(a)]); }

  const outline = k => Array.from({ length: 11 }, (_, i) => { const a = (-90 + i * 36) * Math.PI / 180, q = i % 2 ? 50 * k : 50; return [50 + q * Math.cos(a), 50 + q * Math.sin(a)]; });
  // figure eight, starting at the top
  const eight = (w1, w2) => Array.from({ length: 61 }, (_, i) => { const a = i / 60 * 2 * Math.PI; return [50 - (w1 + w2) / 1.6 * Math.sin(2 * a), 50 - 50 * Math.cos(a)]; });

  // Art = what the player sees and copies. alt = other ways people draw the same rune.
  const RUNES = {
    ember:   { art: [[0, 100], [50, 0], [100, 100]], alt: [[[0, 60], [50, 0], [100, 60]], [[0, 100], [30, 0], [60, 100]], [[0, 100], [38, 12], [50, 0], [62, 12], [100, 100]]] },
    frost:   { art: [[0, 0], [50, 100], [100, 0]], alt: [[[0, 0], [50, 60], [100, 0]], [[0, 0], [30, 100], [60, 0]], [[0, 0], [38, 88], [50, 100], [62, 88], [100, 0]], [[0, 45], [30, 100], [100, 0]]] },
    thunder: { art: [[5, 0], [95, 0], [5, 100], [95, 100]], alt: [[[15, 0], [85, 0], [15, 100], [85, 100]], [[30, 0], [90, 55], [20, 45], [75, 100]], [[0, 100], [15, 0], [85, 100], [100, 0]], [[10, 15], [90, 0], [10, 100], [90, 85]]] },
    boulder: { closed: true, art: [[50, 0], [0, 92], [100, 92], [50, 0]], alt: [[[50, 0], [0, 60], [100, 60], [50, 0]], [[50, 0], [15, 100], [85, 100], [50, 0]], [[25, 0], [0, 80], [100, 80], [25, 0]], [[75, 0], [0, 80], [100, 80], [75, 0]]] },
    ward:    { closed: true, art: arc(50, 50, 50, -90, 270), alt: [arc(50, 50, 50, -90, 310), arc(50, 50, 50, -90, 230), arc(50, 50, 50, -90, 270, 40, 36), arc(50, 50, 36, -90, 270, 40, 50)] },
    mirror:  { art: [[0, 78], [22, 76], [44, 62], [60, 40], [62, 18], [50, 6], [36, 16], [32, 40], [42, 64], [62, 76], [82, 77], [100, 70]],
      alt: [[[0, 95], [25, 88], [55, 55], [66, 20], [52, 2], [36, 14], [32, 50], [40, 85], [58, 98], [95, 88]],
            [[0, 60], [30, 58], [50, 45], [62, 25], [52, 12], [40, 22], [40, 45], [55, 62], [78, 62], [100, 45]],
            [[0, 80], [30, 78], [58, 72], [72, 50], [66, 22], [48, 10], [30, 22], [26, 50], [40, 72], [68, 78], [100, 80]]] },
    pilfer:  { art: [[14, 28], [22, 8], [46, 0], [72, 8], [80, 28], [68, 46], [50, 60], [46, 78], [46, 100]],
      alt: [[[20, 34], [24, 8], [50, 0], [76, 12], [74, 36], [50, 52], [44, 56], [46, 100]],
            [[10, 25], [35, 0], [72, 6], [76, 30], [56, 52], [38, 74], [40, 100]],
            [[16, 20], [40, 0], [84, 10], [88, 42], [60, 62], [54, 82], [54, 100]],
            [[22, 48], [6, 26], [26, 2], [60, 0], [84, 20], [76, 46], [50, 60], [50, 82]],
            [[30, 40], [16, 28], [26, 6], [52, 0], [78, 14], [76, 38], [52, 56], [48, 100]]] },
    mend:    { art: eight(26, 24), alt: [eight(34, 22), [[95, 0], [5, 100], [95, 100], [5, 0]], [[90, 0], [5, 100], [95, 100], [10, 0], [90, 0]], [[50, 0], [10, 12], [20, 40], [85, 65], [75, 95], [25, 95], [15, 65], [80, 40], [90, 12], [50, 0]],
              eight(26, 24).map(p => [p[1], p[0]]), eight(26, 24).map(p => [p[1], 100 - p[0]])], mirrorToo: true, starts: true },
    star:    { closed: true, art: star, alt: [outline(0.42), outline(0.55)] },
    gale:    { art: [[0, 50], [100, 50], [68, 18], [100, 50], [68, 82]], turns: [0, -40, 40],
      alt: [[[0, 50], [100, 50], [68, 82], [100, 50], [68, 18]], [[0, 50], [100, 50], [50, 10], [100, 50], [50, 90]], [[0, 50], [100, 50], [80, 28], [100, 50], [80, 72]], [[0, 50], [100, 50], [60, 14], [92, 44], [96, 62], [70, 88]], [[0, 50], [100, 50], [72, 16], [68, 84], [100, 50]]] },
    serpent: { art: [[86, 16], [66, 2], [36, 2], [16, 16], [18, 34], [44, 47], [74, 58], [86, 76], [70, 95], [38, 99], [12, 86]],
      alt: [[[90, 0], [10, 0], [10, 48], [90, 52], [90, 100], [10, 100]], [[80, 5], [20, 25], [80, 70], [15, 100]], [[70, 10], [50, 0], [32, 14], [40, 40], [62, 60], [68, 84], [50, 100], [28, 90]]] },
    tide:    { art: [[0, 0], [25, 100], [50, 25], [75, 100], [100, 0]], alt: [[[0, 0], [25, 60], [50, 5], [75, 60], [100, 0]], [[0, 0], [22, 100], [50, 60], [78, 100], [100, 0]], [[0, 0], [12, 85], [25, 100], [38, 85], [50, 25], [62, 85], [75, 100], [88, 85], [100, 0]]] },
    familiar: { art: [[0, 100], [14, 0], [50, 58], [86, 0], [100, 100]], alt: [[[0, 100], [25, 0], [50, 75], [75, 0], [100, 100]], [[0, 60], [25, 0], [50, 55], [75, 0], [100, 60]], [[0, 0], [0, 100], [0, 25], [18, 3], [42, 14], [50, 85], [54, 22], [74, 2], [98, 18], [100, 100]], [[0, 100], [10, 15], [25, 0], [42, 20], [50, 80], [58, 20], [75, 0], [90, 15], [100, 100]]] },
    tangle:  { art: Array.from({ length: 91 }, (_, i) => { const a = i / 90 * 2.6 * 2 * Math.PI, q = 4 + 46 * i / 90; return [50 + q * Math.cos(a), 50 + q * Math.sin(a)]; }), coil: true, alt: [] },
    spark:   { line: true, art: [[50, 100], [50, 0]], alt: [] }
  };

  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const pathLen = p => { let d = 0; for (let i = 1; i < p.length; i++) d += dist(p[i - 1], p[i]); return d; };
  function resample(pts, n) {
    const I = pathLen(pts) / (n - 1); if (!(I > 0)) return null;
    const out = [pts[0].slice()]; let D = 0, prev = pts[0];
    for (let i = 1; i < pts.length;) {
      const d = dist(prev, pts[i]);
      if (D + d >= I && d > 0) { const t = (I - D) / d; prev = [prev[0] + t * (pts[i][0] - prev[0]), prev[1] + t * (pts[i][1] - prev[1])]; out.push(prev); D = 0; }
      else { D += d; prev = pts[i]; i++; }
    }
    while (out.length < n) out.push(pts[pts.length - 1].slice());
    out.length = n; return out;
  }
  function box(p) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } return { x: a, y: b, w: c - a, h: d - b }; }
  function norm(p) { // squash is corrected, but only up to 1.7x so thin shapes stay thin
    const b = box(p), m = Math.max(b.w, b.h) || 1, sx = 1 / Math.max(b.w, m / 1.7), sy = 1 / Math.max(b.h, m / 1.7);
    let cx = 0, cy = 0; for (const q of p) { cx += q[0]; cy += q[1]; } cx /= p.length; cy /= p.length;
    const v = new Float64Array(p.length * 2); let s = 0;
    p.forEach((q, i) => { v[2 * i] = (q[0] - cx) * sx; v[2 * i + 1] = (q[1] - cy) * sy; });
    for (const x of v) s += x * x; s = Math.sqrt(s) || 1; for (let i = 0; i < v.length; i++) v[i] /= s;
    return v;
  }
  function match(a, b) {
    let c = 0, s = 0; for (let i = 0; i < a.length; i += 2) { c += a[i] * b[i] + a[i + 1] * b[i + 1]; s += a[i] * b[i + 1] - a[i + 1] * b[i]; }
    let t = Math.atan2(s, c); if (t > TILT) t = TILT; else if (t < -TILT) t = -TILT;
    return c * Math.cos(t) + s * Math.sin(t) - 0.03 * Math.abs(t);
  }
  const T = [];
  for (const id in RUNES) {
    const r = RUNES[id]; if (r.line || r.coil) continue;
    let shapes = [r.art, ...r.alt];
    if (r.turns) shapes = shapes.flatMap(p => r.turns.map(d => { const c = Math.cos(d * Math.PI / 180), s = Math.sin(d * Math.PI / 180); return p.map(q => [50 + (q[0] - 50) * c - (q[1] - 50) * s, 50 + (q[0] - 50) * s + (q[1] - 50) * c]); }));
    if (r.mirrorToo) shapes = shapes.concat(shapes.map(p => p.map(q => [100 - q[0], q[1]])));
    for (const shape of shapes) for (const dir of [0, 1]) {
      const p = dir ? shape.slice().reverse() : shape;
      if (r.closed) { // may be started from any point on the outline
        const ring = resample(p, 97), closed = dist(p[0], p[p.length - 1]) < 1; const steps = closed ? (id === 'star' ? 10 : 16) : 16;
        for (let k = 0; k < steps; k++) {
          let q;
          if (closed) { const o = Math.round(k * 96 / steps); q = ring.slice(0, 96); q = q.slice(o).concat(q.slice(0, o)); q.push(q[0]); }
          else { const a = k * 2 * Math.PI / steps, c = Math.cos(a), s = Math.sin(a); q = p.map(v => [50 + (v[0] - 50) * c - (v[1] - 50) * s, 50 + (v[0] - 50) * s + (v[1] - 50) * c]); }
          T.push({ id, v: norm(resample(q, N)) });
        }
      } else {
        T.push({ id, v: norm(resample(p, N)) });
        if (r.starts && dist(p[0], p[p.length - 1]) < 1) { // same outline begun a little earlier or later
          const ring = resample(p, 97).slice(0, 96);
          for (const o of [6, 12, 24, 48, 72, 84, 90]) { const q = ring.slice(o).concat(ring.slice(0, o)); q.push(q[0]); T.push({ id, v: norm(resample(q, N)) }); }
        }
      }
    }
  }
  // does the stroke cross itself with a real loop on both sides (figure 8), not just at a sloppy join?
  function midCross(q) {
    const n = q.length;
    for (let i = 0; i < n - 3; i++) for (let j = i + 2; j < n - 1; j++) {
      const f = (j - i) / (n - 1); if (f < 0.2 || f > 0.78) continue;
      const [a, b, c, d] = [q[i], q[i + 1], q[j], q[j + 1]], o = (p, r, t) => (r[0] - p[0]) * (t[1] - p[1]) - (r[1] - p[1]) * (t[0] - p[0]);
      if (o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0) return true;
    }
    return false;
  }
  // how many times the finger went round in smooth curves (sharp corners do not count), plus left-right reversals
  function habits(pts) {
    const q = resample(pts, 128), ang = []; for (let i = 2; i < q.length; i += 2) ang.push(Math.atan2(q[i][1] - q[i - 2][1], q[i][0] - q[i - 2][0]));
    let round = 0; for (let i = 1; i < ang.length; i++) { let d = ang[i] - ang[i - 1]; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; if (Math.abs(d) < 1.2) round += d; }
    return { round: Math.abs(round) / (2 * Math.PI) };
  }
  /* returns {id, score, second, why}. id is null when nothing is close enough.
     allowed: list of spell ids the player knows. */
  function recognize(raw, allowed) {
    const pts = []; for (const p of raw) if (!pts.length || dist(p, pts[pts.length - 1]) > 1.5) pts.push(p);
    const b = box(raw), size = Math.max(b.w, b.h), len = pathLen(pts);
    if (pts.length < 2 || size < 26) return { id: null, score: 0, why: 'tiny' };
    const ok = id => !allowed || allowed.includes(id);
    const round = habits(pts).round; if (ok('tangle')) { if (round > 1.55) return { id: 'tangle', score: 0.95, second: 0 }; }
    // straight swipe: ends far apart compared with ink used, and never far from the straight line
    const a = pts[0], z = pts[pts.length - 1], chord = dist(a, z);
    let dev = 0; if (chord > 1) for (const p of pts) dev = Math.max(dev, Math.abs((z[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (z[1] - a[1])) / chord);
    const calm = pathLen(resample(pts, 12) || pts); // bumps ignored
    if (chord / calm > 0.84 && dev / chord < 0.25) return ok('spark') ? { id: 'spark', score: 1 - dev / chord, second: 0 } : { id: null, score: 0, why: 'unknown' };
    const gap = chord / size, open = 0.22 * Math.max(0, gap - 0.45); // rings and triangles should roughly close
    const rs = resample(pts, N), v = norm(rs), best = {}, cross = midCross(rs);
    const adjust = { ward: -open - (cross ? 0.1 : 0), boulder: -open - (cross ? 0.1 : 0), mend: cross ? 0 : -0.12, mirror: cross ? 0 : -0.04, gale: round > 0.65 ? -0.1 : 0 };
    for (const t of T) { if (!ok(t.id)) continue; const s = match(v, t.v) + (adjust[t.id] || 0); if (!(best[t.id] >= s)) best[t.id] = s; }
    const rank = Object.entries(best).sort((p, q) => q[1] - p[1]);
    if (!rank.length) return { id: null, score: 0, why: 'unknown' };
    const [id, score] = rank[0], second = rank[1] ? rank[1][1] : 0;
    return { id: score >= Runes.min ? id : null, guess: id, score, second, runner: rank[1] && rank[1][0], why: 'unclear' };
  }
  const Runes = { RUNES, recognize, resample, box, pathLen, min: 0.80, templates: T.length };
  root.Runes = Runes; if (typeof module !== 'undefined') module.exports = Runes;
})(typeof window !== 'undefined' ? window : globalThis);
