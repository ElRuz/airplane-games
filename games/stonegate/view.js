'use strict';
// Shows the board as a model world on a wooden table, and moves the camera. It knows nothing about turns: game.js fills View.scene.
// It draws only when something changes or moves, so it doesn't heat the phone or drain the battery.
const View = (() => {
  const E = Engine, G = THREE, cv = document.getElementById('board'), lab = document.getElementById('labels'), g2 = lab.getContext('2d'); let W = 0, H = 0, dpr = 1, dirty = true; const cam = { x: .5, y: .5, z: 90 }, to = { x: .5, y: .5, z: 90 }; let area = { t: 0, b: 0 };
  const scene = { board: [], occ: [], spots: null, ghost: null, glow: null, tints: null, chips: null, picks: null, frame: -1, pulse: false }, TABLE = -.085, FOV = 24, PLAY = .6;
  let R, eye, world, small, land, tex = new Map(), pose = { tilt: PLAY, yaw: 0 }, show = null, anims = [], wood = null;
  const tiles = new Map(), men = new Map(), key = b => b.x + ',' + b.y + ',' + b.t + ',' + b.r;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, texture = c => { const t = new G.CanvasTexture(c); t.colorSpace = G.SRGBColorSpace; t.anisotropy = 8; return t; };

  // ---------- the room: a walnut table in low warm sun
  function planks() { const n = 1024, c = canvas(n, n), g = c.getContext('2d'); let s = 5; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; const row = n / 5; for (let i = 0; i < 5; i++) { const l = 21 + r() * 5; g.fillStyle = `hsl(${19 + r() * 5},${29 + r() * 5}%,${l}%)`; g.fillRect(0, i * row, n, row); g.save(); g.beginPath(); g.rect(0, i * row, n, row); g.clip(); for (let k = 0; k < 90; k++) { const y = i * row + r() * row, a = 2 + r() * 7, f = 1 + (r() * 2 | 0), ph = r() * 7; g.strokeStyle = r() < .6 ? `rgba(40,20,8,${.05 + r() * .13})` : `rgba(255,205,150,${.03 + r() * .06})`; g.lineWidth = .6 + r() * 2.4; g.beginPath(); for (let x = 0; x <= n; x += 32) { const v = y + Math.sin(x / n * Math.PI * 2 * f + ph) * a; x ? g.lineTo(x, v) : g.moveTo(x, v); } g.stroke(); } g.restore(); g.fillStyle = 'rgba(20,9,3,.6)'; g.fillRect(0, i * row, n, 2.5); g.fillStyle = 'rgba(255,215,165,.12)'; g.fillRect(0, i * row + 3, n, 2); } const t = texture(c); t.wrapS = t.wrapT = G.RepeatWrapping; return t; }
  let mat; function room(span) {
    const s = new G.Scene(); s.add(new G.HemisphereLight(0xfff4e2, 0xb48a5e, 1.75)); const sun = new G.DirectionalLight(0xffe2b4, 2.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .012; sun.shadow.radius = 2.5; s.add(sun, sun.target); s.sun = sun; aim(s, .5, .5, span);
    const tb = new G.Mesh(new G.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new G.MeshLambertMaterial({ map: wood })); tb.position.y = TABLE; tb.receiveShadow = true; s.add(tb); return s;
  }
  function aim(s, x, y, span) { const L = s.sun, c = L.shadow.camera; L.position.set(x - 9, 13, y - 6); L.target.position.set(x, 0, y); L.target.updateMatrixWorld(); c.left = c.bottom = -span; c.right = c.top = span; c.near = 1; c.far = 34; c.updateProjectionMatrix(); s.span = span; R.shadowMap.needsUpdate = true; }

  // ---------- one tile
  const groundOf = b => { const k = b.t + ':' + b.r + ':' + (b.x & 1) + (b.y & 1); let t = tex.get(k); if (!t) { if (tex.size > 230) for (const [q, o] of tex) if (!o.used) { o.dispose(); tex.delete(q); break; } tex.set(k, t = texture(Art.ground(b.t, b.r, b.x, b.y))); t.used = 0; } return t; };
  let slab, top; function build(b) {
    slab = slab || (() => { const s = new G.Shape(), a = .497, r = .02; s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a); s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a); return new G.ExtrudeGeometry(s, { depth: .078, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -.08, 0); })(); top = top || new G.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const M = Art.model(b.t), o = new G.Group(), t = groundOf(b), gm = new G.Mesh(top, new G.MeshLambertMaterial({ map: t })), sl = new G.Mesh(slab, mat.edge), up = new G.Group(); t.used++; o.tex = t; gm.receiveShadow = true; sl.castShadow = sl.receiveShadow = true; o.add(gm, sl, up); up.rotation.y = -Math.PI / 2 * b.r;
    if (M.body) { const m = new G.Mesh(M.body, mat.lit); m.position.set(-.5, 0, -.5); m.castShadow = m.receiveShadow = true; up.add(m); }
    o.city = M.city.map(c => { const q = new G.Group(); q.position.set(-.5, 0, -.5); if (c.flags) { const f = new G.Mesh(c.flags, mat.lit); f.castShadow = true; q.add(f); } if (c.lamps) q.add(new G.Mesh(c.lamps, mat.lamp)); q.visible = false; up.add(q); return { z: c.z, q }; });
    const cr = Art.crestAt(b.t, b.r); if (cr) { const m = new G.Mesh(mat.crest, mat.lit); m.position.set(cr[0] - .5, 0, cr[1] - .5); m.castShadow = true; o.add(m); }
    o.position.set(b.x + .5, 0, b.y + .5); return o;
  }
  function scrap(o) { o.tex.used--; o.children[0].material.dispose(); if (o.wash) { o.wash.material.map.dispose(); o.wash.material.dispose(); } if (o.shine) { o.shine.material.map.dispose(); o.shine.material.dispose(); } o.removeFromParent(); }
  // colours laid over the zones of one tile: list of [zone, 'r,g,b', strength]
  function cover(o, name, b, list) {
    const sig = list && list.length ? list.join(';') : ''; let m = o[name]; if (!sig) { if (m) m.visible = false; return; } if (m && m.sig === sig) { m.visible = true; return; }
    if (!m) { m = o[name] = new G.Mesh(top, new G.MeshBasicMaterial({ map: texture(canvas(64, 64)), transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = name === 'wash' ? 3 : 4; o.add(m); } m.sig = sig; m.visible = true;
    const c = m.material.map.image, g = c.getContext('2d'), im = g.createImageData(64, 64), Z = Art.zones(b.t, b.r), P = {}; for (const [z, col, a] of list) { const [r, gg, bb] = col.split(',').map(Number), o = P[z]; if (!o) P[z] = [r, gg, bb, a]; else { const A = a + o[3] * (1 - a); P[z] = [[r, 0], [gg, 1], [bb, 2]].map(([v, i]) => (v * a + o[i] * o[3] * (1 - a)) / A).concat(A); } }
    for (let i = 0; i < 4096; i++) { const q = P[Z[i]]; if (!q) continue; im.data[i * 4] = q[0]; im.data[i * 4 + 1] = q[1]; im.data[i * 4 + 2] = q[2]; im.data[i * 4 + 3] = q[3] * 255; } g.putImageData(im, 0, 0); m.material.map.needsUpdate = true;
  }

  // ---------- keeping the picture equal to View.scene
  let spots, ring, ghostOf = null, lastBoard = null, finished = '';
  function anim(ms, f, end) { anims.push({ t0: performance.now(), ms, f, end }); dirty = true; }
  const bounce = t => t < .55 ? 1 - (t / .55) ** 2 : t < .8 ? .12 * (1 - ((t - .675) / .125) ** 2) : 0;
  function sync() {
    const S = scene, want = new Set(), full = lastBoard && Math.abs(lastBoard - S.board.length) > 1; let changed = false;
    S.board.forEach((b, i) => { const k = key(b); want.add(k); let o = tiles.get(k); if (!o) { o = build(b); land.add(o); tiles.set(k, o); changed = true; if (lastBoard && !full && ghostOf && ghostOf.k === k) { const y0 = .2; anim(420, t => { o.position.y = y0 * bounce(t); R.shadowMap.needsUpdate = true; }, () => dust(b.x + .5, b.y + .5)); } } o.i = i; o.b = b; });
    for (const [k, o] of tiles) if (!want.has(k)) { scrap(o); tiles.delete(k); changed = true; } lastBoard = S.board.length;
    const gh = S.ghost, gk = gh && key(gh); if (ghostOf && ghostOf.k !== gk) { scrap(ghostOf.o); ghostOf = null; changed = true; } if (gh && !ghostOf) { const o = build(gh); o.position.y = .2; land.add(o); ghostOf = { k: gk, o }; changed = true; if (last_g && last_g.x === gh.x && last_g.y === gh.y && last_g.t === gh.t) { const d = ((gh.r - last_g.r + 5) % 4 - 1) * Math.PI / 2; anim(200, t => { o.rotation.y = d * (1 - t) ** 2; R.shadowMap.needsUpdate = true; }); } else anim(180, t => { o.position.y = .2 + .25 * (1 - t) ** 2; R.shadowMap.needsUpdate = true; }); } last_g = gh && { ...gh };
    // finished cities raise their flags and light their windows
    if (changed || finished === null) { const A = S.board.length ? E.areas({ board: S.board, occ: [] }) : null; for (const o of tiles.values()) for (const c of o.city) { const on = !A.of[o.i * 10 + c.z].open; if (on && !c.q.visible && lastBoard && !full) { c.q.scale.y = .01; anim(700, t => { c.q.scale.y = Math.max(.01, 1 - Math.pow(1 - t, 3)); R.shadowMap.needsUpdate = true; }); } c.q.visible = on; } finished = '';
      if (S.board.length) { const xs = S.board.map(b => b.x), ys = S.board.map(b => b.y), a = Math.min(...xs), c = Math.max(...xs) + 1, d = Math.min(...ys), e = Math.max(...ys) + 1; aim(world, (a + c) / 2, (d + e) / 2, Math.max(4, Math.hypot(c - a, e - d) / 2 + 1.5)); } }
    // people
    const seen = new Set(); for (const o of S.occ) { const k = o.p + ':' + o.c; seen.add(k); let m = men.get(k); const b = S.board[o.c / 10 | 0]; if (!b) continue; if (!m) { m = person(o.p, E.zone(S, o.c).k); men.set(k, m); land.add(m); if (S.picks === null && moving) anim(380, t => { m.lift = .7 * bounce(t); m.set && m.set(); R.shadowMap.needsUpdate = true; }); changed = true; } const [x, y] = Art.stand(b.t, b.r, o.c % 10); m.at = [b.x + x, b.y + y]; }
    for (const [k, m] of men) if (!seen.has(k)) { m.removeFromParent(); men.delete(k); changed = true; } moving = true;
    // colours over the land
    const lit = S.glow && new Set(S.glow), per = new Map(), add = (c, col, a) => { const i = c / 10 | 0; per.has(i) || per.set(i, []); per.get(i).push([c % 10, col, a]); }; if (S.tints) for (const q of S.tints) for (const c of q.zones) add(c, q.col, q.a || .5); if (lit) S.board.forEach((b, i) => E.T[b.t][0].forEach((_, j) => { if (!lit.has(i * 10 + j)) add(i * 10 + j, '30,16,8', .55); }));
    for (const o of tiles.values()) { cover(o, 'wash', o.b, per.get(o.i)); cover(o, 'shine', o.b, lit ? E.T[o.b.t][0].map((_, j) => j).filter(j => lit.has(o.i * 10 + j)).map(j => [j, '255,226,120', .8]) : null); }
    // free places
    let n = 0; if (S.spots) for (const k of S.spots.keys()) { const [x, y] = k.split(',').map(Number); if (S.ghost && S.ghost.x === x && S.ghost.y === y) continue; let m = spots.children[n]; if (!m) { m = new G.Mesh(top, mat.spot); m.renderOrder = 1; spots.add(m); } m.visible = true; m.position.set(x + .5, TABLE + .012, y + .5); n++; } for (; n < spots.children.length; n++) spots.children[n].visible = false;
    const f = S.ghost || S.board[S.frame]; ring.visible = !!f; if (f) { ring.position.set(f.x + .5, S.ghost ? .2 : .004, f.y + .5); ring.material.color.set(S.ghost ? 0xffd169 : 0xfff6da); }
    if (changed) R.shadowMap.needsUpdate = true;
  }
  let last_g = null, moving = false; function person(p, role) { const m = new G.Group(), a = new G.Mesh(Art.peg(p), mat.man); a.castShadow = true; m.add(a); m.role = role; m.lift = 0; if (role === 'F') { a.rotation.set(0, .5, Math.PI / 2, 'YXZ'); a.position.set(.42, .3, -.1); } return m; }
  const manSize = () => Math.max(.27, Math.min(.62, 25 / cam.z));

  // ---------- small celebrations
  const bits = []; function dust(x, y) { burst(x, y, 12, 0xe9d3a8, .5, .02); }
  function burst(x, y, n, col, r, h, ms = 520) { const m = new G.InstancedMesh(Art.kit().ball, new G.MeshBasicMaterial({ color: col, transparent: true }), n), M = new G.Matrix4(), D = Array.from({ length: n }, (_, i) => [i / n * 6.283 + Math.random() * .4, .6 + Math.random() * .5, .5 + Math.random()]); land.add(m); bits.push(m); anim(ms, t => { D.forEach(([a, d, s], i) => { const q = r * d * (1 - (1 - t) ** 2) + .35 * (r < .6), z = .035 * s * (1 - t) + .0001; M.makeScale(z, z, z).setPosition(x + Math.cos(a) * q, h * 20 * t * (1 - t) * s + .01, y + Math.sin(a) * q); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; m.material.opacity = 1 - t * t; }, () => { m.removeFromParent(); m.material.dispose(); m.dispose(); }); }
  function party() { const B = scene.board; for (let i = 0; i < 12; i++) { const b = B[Math.random() * B.length | 0]; setTimeout(() => burst(b.x + .5, b.y + .5, 20, [0xffcf4a, 0xd9694a, 0x4b78a0, 0xfff3cf][i % 4], .9, .09, 1100), i * 120); } }
  function cheer(zones) { const done = new Set(); let n = 0; for (const c of zones) { const i = c / 10 | 0, b = scene.board[i]; if (!b || done.has(i) || n > 14) continue; done.add(i); const [x, y] = Art.stand(b.t, b.r, c % 10); setTimeout(() => burst(b.x + x, b.y + y, 16, [0xffcf4a, 0xfff3cf, 0xe58a5c][n % 3], .55, .06, 900), n++ * 90); } }

  // ---------- camera
  const cy = () => (area.t + H - area.b) / 2, cx = () => (W - (area.r || 0)) / 2, v3 = () => new G.Vector3();
  function lens(c, x, y, z, w, h, mx, my, tilt, yaw) { const d = h / 2 / Math.tan(FOV * Math.PI / 360) / z; c.fov = FOV; c.aspect = w / h; c.near = Math.max(.1, d * .2); c.far = d * 6 + 20; const st = Math.sin(tilt) * d; c.position.set(x + Math.sin(yaw) * st, Math.cos(tilt) * d, y + Math.cos(yaw) * st); c.up.set(0, 1, 0); c.lookAt(x, 0, y); if (mx !== undefined) c.setViewOffset(w, h, w / 2 - mx, h / 2 - my, w, h); else c.clearViewOffset(); c.updateProjectionMatrix(); c.updateMatrixWorld(true); }
  const place = () => lens(eye, cam.x, cam.y, cam.z, W, H, cx(), cy(), pose.tilt, pose.yaw), P3 = new G.Vector3();
  const at = (x, y, h = 0) => { P3.set(x, h, y).project(eye); return [(P3.x + 1) / 2 * W, (1 - P3.y) / 2 * H]; };
  function inv(px, py) { const a = P3.set(px / W * 2 - 1, 1 - py / H * 2, .5).unproject(eye).sub(eye.position), t = -eye.position.y / a.y; return [eye.position.x + a.x * t, eye.position.z + a.z * t]; }
  function size() { dpr = Math.min(3, devicePixelRatio || 1); W = innerWidth; H = innerHeight; const q = Math.min(2.5, dpr); if (R) { R.setPixelRatio(q); R.setSize(W, H, false); } lab.width = W * dpr; lab.height = H * dpr; if (eye) place(); dirty = true; }
  function draw(now) {
    if (stale) { stale = false; sync(); } const S = scene, wave = .5 + .5 * Math.sin(now / 330); place(); const z = manSize(); for (const m of men.values()) { (m.set = () => m.position.set(m.at[0], m.lift, m.at[1]))(); if (m.z !== z) { m.z = z; m.scale.setScalar(z); R.shadowMap.needsUpdate = true; } }
    mat.spot.opacity = S.ghost ? .45 : .62 + wave * .38; for (const o of tiles.values()) if (o.shine) o.shine.material.opacity = .16 + wave * .26; R.render(world, eye); labels(wave);
  }
  // signs that must stay readable: people to choose from, and the points of each area
  function labels(wave) {
    const S = scene, g = g2; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (S.picks) S.picks.list.forEach((q, i) => { const [x, y] = pickAt(q), on = i === S.picks.at, r = on ? 31 : 24, I = Art.INK[S.picks.p]; g.save(); g.shadowColor = 'rgba(20,8,0,.55)'; g.shadowBlur = 10; g.shadowOffsetY = 4 * dpr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = on ? '#fff3cf' : 'rgba(255,243,212,.94)'; g.fill(); g.restore(); g.lineWidth = on ? 4 : 2.5; g.strokeStyle = on ? '#e0962a' : I[1]; g.stroke(); if (on) { g.beginPath(); g.arc(x, y, r + 5 + wave * 4, 0, 7); g.strokeStyle = `rgba(255,214,110,${.9 - wave * .6})`; g.stroke(); } Art.icon(g, q.a, x, y, r * 1.12, I[0], I[1], 1.5); });
    if (S.chips) for (const q of S.chips) { const b = S.board[q.c / 10 | 0], p = Art.stand(b.t, b.r, q.c % 10), [x, y] = at(b.x + p[0], b.y + p[1], manSize() * 1.1), s = Math.max(15, Math.min(24, cam.z * .2)), yy = y - s; g.font = `700 ${s}px Golos,sans-serif`; const w = g.measureText(q.s).width + s * .9; g.fillStyle = q.on ? '#ffd169' : '#fff3d6'; g.strokeStyle = '#2d2116'; g.lineWidth = 2; g.beginPath(); g.roundRect(x - w / 2, yy - s * .72, w, s * 1.4, s * .5); g.fill(); g.stroke(); g.fillStyle = '#2d2116'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(q.s, x, yy + s * .04); }
  }
  // two pieces that may stand close to each other are pushed apart, so a finger can choose
  function spread(list, b) { const P = list.map(q => { return Art.stand(b.t, b.r, q.c % 10).slice(); }); for (let n = 0; n < 60; n++) for (let i = 0; i < P.length; i++) { for (let j = 0; j < i; j++) { let dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy); if (d > .27) continue; if (d < .001) { dx = .7; dy = .7; d = 1; } const m = (.275 - Math.min(d, .27)) / 2; P[i][0] += dx / d * m; P[i][1] += dy / d * m; P[j][0] -= dx / d * m; P[j][1] -= dy / d * m; } P[i] = P[i].map(v => Math.max(.1, Math.min(.9, v))); } list.forEach((q, i) => { q.at = P[i]; }); return list; }
  const pickAt = q => { const b = scene.board[q.c / 10 | 0]; return at(b.x + q.at[0], b.y + q.at[1], .06); };

  // ---------- a small picture made from real tiles. board: [tile, turns, x, y], occ: [board place, zone, player], glow: [board place, zone] to light up
  function snap(c, board, occ = [], glow = [], wide) {
    const box = c.getBoundingClientRect(), w = Math.round(Math.min(cv.width, Math.max(160, (box.width || 330) * R.getPixelRatio()))), xs = board.map(b => b[2]), ys = board.map(b => b[3]), x0 = Math.min(...xs), x1 = Math.max(...xs) + 1, y0 = Math.min(...ys), y1 = Math.max(...ys) + 1, one = board.length === 1, tilt = one ? .32 : .72, h = one ? w : Math.min(cv.height, Math.round(w * Math.min(.95, ((y1 - y0) * Math.cos(tilt) + .55) / (x1 - x0 + .5))));
    small = small || room(3); const grp = new G.Group(), made = board.map(([t, r, x, y]) => { const o = build({ t, r, x, y }); grp.add(o); return o; }); const A = E.areas({ board: board.map(([t, r, x, y]) => ({ t, r, x, y })), occ: [] }); made.forEach((o, i) => o.city.forEach(q => { q.q.visible = !one && !A.of[i * 10 + q.z].open; }));
    board.forEach((b, i) => { const Z = glow.filter(q => q[0] === i); if (Z.length) { cover(made[i], 'shine', { t: b[0], r: b[1] }, Z.map(q => [q[1], '255,226,110', .85])); made[i].shine.material.opacity = .45; } }); for (const [i, z, p] of occ) { const b = board[i], q = Art.stand(b[0], b[1], z), m = person(p, TILES[b[0]][0][z].k); m.scale.setScalar(.34); m.position.set(b[2] + q[0], 0, b[3] + q[1]); grp.add(m); }
    small.add(grp); aim(small, (x0 + x1) / 2, (y0 + y1) / 2, Math.max(1.2, Math.hypot(x1 - x0, y1 - y0) / 2 + .6)); const e = new G.PerspectiveCamera(); lens(e, (x0 + x1) / 2, (y0 + y1) / 2 - (one ? .015 : .05), one ? w / 1.07 : w / (x1 - x0 + .45), w, h, undefined, undefined, tilt, 0);
const q = R.getPixelRatio(); R.setViewport(0, 0, w / q, h / q); R.setScissor(0, 0, w / q, h / q); R.setScissorTest(true); R.render(small, e); c.width = w; c.height = h; c.getContext('2d').drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h); R.setScissorTest(false); R.setViewport(0, 0, W, H); made.forEach(scrap); grp.removeFromParent(); R.shadowMap.needsUpdate = true; dirty = true; draw(performance.now());
  }

  // ---------- the clock
  let last = 0, drawn = 0, tick = null, stale = true, t0h = 0; function loop(now) {
    requestAnimationFrame(loop); const dt = Math.min(50, now - last); last = now; let mv = false; const k = 1 - Math.pow(.0022, dt / 1000 * 2.2); for (const a of ['x', 'y', 'z']) { const d = to[a] - cam[a]; if (Math.abs(d) > (a === 'z' ? .08 : .001)) { cam[a] += d * k; mv = true; } else cam[a] = to[a]; }
    const want = show ? show(now) : { tilt: PLAY, yaw: 0 }; for (const a of ['tilt', 'yaw']) { const d = want[a] - pose[a]; if (Math.abs(d) > .0004) { pose[a] += show ? d : d * k * 1.4; mv = true; } else pose[a] = want[a]; }
    if (anims.length) { mv = true; const L = anims; anims = []; for (const a of L) { const t = Math.min(1, (now - a.t0) / a.ms); a.f(Math.max(0, t)); if (t < 1) anims.push(a); else if (a.end) a.end(); } }
    if (tick) tick(now); if ((mv && (!show || now - drawn > 30)) || dirty || scene.pulse && now - drawn > 32) { dirty = false; drawn = now; draw(now); } }
  const clampZ = z => Math.max(26, Math.min(330, z)), jump = () => { cam.x = to.x; cam.y = to.y; cam.z = to.z; dirty = true; if (eye) place(); };
  function fit(list, lo = 40, hi = 120, pad = .35) { if (!list.length) return; const xs = list.map(b => b.x), ys = list.map(b => b.y), x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + 1 + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + 1 + pad, h = (y1 - y0) * Math.cos(PLAY) + .15; to.x = (x0 + x1) / 2; to.y = (y0 + y1) / 2; to.z = Math.max(lo, Math.min(hi, (W - (area.r || 0)) / (x1 - x0) * .95, (H - area.t - area.b) / h)); }
  const look = (x, y, z) => { to.x = x; to.y = y; if (z) to.z = clampZ(z); };
  // the first page: the camera glides slowly around the land, and rests after a while to save the battery
  function stage(on) { if (!on) { if (show) { show = null; pose.yaw = 0; pose.tilt = PLAY; } return; } const s0 = performance.now(), still = matchMedia('(prefers-reduced-motion:reduce)').matches; show = now => { const t = still ? 0 : Math.min(90, (now - s0) / 1000), e = t < 80 ? t : 80 + (t - 80) - (t - 80) ** 2 / 20; return { tilt: 1.0, yaw: -.42 + Math.sin(e * .06) * .34 }; }; const p = show(performance.now()); pose = { ...p }; dirty = true; }
  // fingers: one moves the land, two zoom, a short touch chooses
  const P = new Map(); let moved = 0, pinch = 0, onTap = null;
  cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (q) {} if (!P.size) { moved = 0; to.x = cam.x; to.y = cam.y; to.z = cam.z; } P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size > 1) moved = 99; pinch = 0; });
  cv.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY], dx = n[0] - o[0], dy = n[1] - o[1]; if (P.size === 1) { moved += Math.hypot(dx, dy); if (moved < 9) return; const a = inv(...o), b = inv(...n); P.set(e.pointerId, n); pan(a[0] - b[0], a[1] - b[1]); jump(); } else { P.set(e.pointerId, n); const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (pinch) { const w = inv(pinch[1], pinch[2]); to.z = clampZ(cam.z * d / pinch[0]); jump(); const q = inv(...m); to.x += w[0] - q[0]; to.y += w[1] - q[1]; hold(); jump(); } pinch = [d, ...m]; } });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { const o = P.get(e.pointerId); if (!o) return; P.delete(e.pointerId); pinch = 0; if (n === 'pointerup' && moved < 9 && !P.size && onTap) onTap(...inv(...o), o[0], o[1]); });
  for (const n of ['touchstart', 'touchmove', 'gesturestart']) cv.addEventListener(n, e => e.preventDefault(), { passive: false }); cv.addEventListener('wheel', e => { to.z = clampZ(to.z * Math.exp(-e.deltaY / 500)); e.preventDefault(); }, { passive: false });
  function hold() { const B = scene.board; if (!B.length) return; to.x = Math.max(Math.min(...B.map(b => b.x)) - 1, Math.min(Math.max(...B.map(b => b.x)) + 2, to.x)); to.y = Math.max(Math.min(...B.map(b => b.y)) - 1, Math.min(Math.max(...B.map(b => b.y)) + 2, to.y)); }
  const pan = (dx, dy) => { to.x += dx; to.y += dy; hold(); }; addEventListener('resize', () => { size(); View.onsize && View.onsize(); });

  function start() {
    R = new G.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' }); R.shadowMap.enabled = true; R.shadowMap.type = G.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = G.NeutralToneMapping; R.toneMappingExposure = 1.02; wood = planks(); wood.repeat.set(66, 66);
    const frame = (w, a) => { const c = canvas(256, 256), g = c.getContext('2d'); g.beginPath(); g.roundRect(20, 20, 216, 216, 26); if (a) { g.fillStyle = `rgba(255,214,120,${a})`; g.fill(); } g.lineWidth = w; g.strokeStyle = '#ffd98a'; g.stroke(); return texture(c); };
    mat = { lit: new G.MeshLambertMaterial({ vertexColors: true }), man: new G.MeshStandardMaterial({ vertexColors: true, roughness: .42, transparent: true }), lamp: new G.MeshBasicMaterial({ vertexColors: true }), edge: new G.MeshLambertMaterial({ color: 0xe0bd86 }), crest: Art.crest(), spot: new G.MeshBasicMaterial({ map: frame(12, .3), transparent: true, depthWrite: false, toneMapped: false }) };
    eye = new G.PerspectiveCamera(); world = room(6); land = new G.Group(); spots = new G.Group(); const rc = canvas(256, 256), rg = rc.getContext('2d'); rg.lineWidth = 9; rg.strokeStyle = '#fff'; rg.beginPath(); rg.roundRect(6, 6, 244, 244, 12); rg.stroke(); ring = new G.Mesh(new G.PlaneGeometry(1.02, 1.02).rotateX(-Math.PI / 2), new G.MeshBasicMaterial({ map: texture(rc), transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); ring.renderOrder = 5; world.add(land, spots, ring);
    cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { R.shadowMap.needsUpdate = true; dirty = true; }); size(); last = performance.now(); requestAnimationFrame(loop);
  }
  return { scene, cam, to, fit, look, pan, jump, spread, pickAt, snap, cheer, party, stage, size, at, zoom: k => { to.z = clampZ(to.z * k); }, set area(a) { area = a; dirty = true; }, get area() { return area; }, set tap(f) { onTap = f; }, set tick(f) { tick = f; }, touch: () => { stale = dirty = true; }, fresh: () => { lastBoard = null; moving = false; }, detail(n) { const v = n > 100 ? 192 : 256; if (Art.N !== v) { Art.N = v; for (const o of tiles.values()) scrap(o); tiles.clear(); for (const t of tex.values()) t.dispose(); tex.clear(); lastBoard = null; stale = true; } }, start, get info() { return R.info.render; }, get W() { return W; }, get H() { return H; } };
})();
