'use strict';
// The island in 3D. It draws only when something changes or moves, so it doesn't heat the phone or drain the battery.
const Board = (() => {
  const T = THREE, TILT = .56, TOP = .24, SEA = 0x1a7f8e; let R, scene, cam, el, W = 0, H = 0, k = 1, land, pieces, robber, glow, seen = new Set(), anims = [], raf = 0, drawn = '', S = null, OY = 0, Z = 1, PX = 0, PY = 0, sun, onview = null;
  const mat = o => new T.MeshLambertMaterial(Object.assign({ flatShading: true }, o)), box = (w, h, d) => new T.BoxGeometry(w, h, d);
  let lit;
  // many small coloured shapes joined into one mesh
  function soup() {
    const pos = [], col = [], c = new T.Color(), v = new T.Vector3();
    return { add(geo, color, x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, sc = Array.isArray(s) ? s : [s, s, s], m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')).scale(new T.Vector3(...sc)).setPosition(x, y, z); c.set(color);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } return this; },
      mesh(m = lit) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; } };
  }
  const rand = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function hexPrism(r, h, bevel = 0) { const s = new T.Shape(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: h - bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1 }); g.rotateX(-Math.PI / 2); return g; }
  function face(size, paint) { const c = document.createElement('canvas'); c.width = c.height = size; paint(c.getContext('2d'), size); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
  const flat = (tex, r) => { const g = new T.CircleGeometry(r, 40); g.rotateX(-Math.PI / 2); return new T.Mesh(g, new T.MeshBasicMaterial({ map: tex, transparent: true })); };
  const GROUND = { forest: 0x3f8a4c, pasture: 0x94cc58, fields: 0xf0bd3c, hills: 0xd06a3d, mountains: 0x8d98a8, desert: 0xead6a0 }, SIDE = { forest: 0x2f6b3b, pasture: 0x72a842, fields: 0xc9952a, hills: 0xa54e2a, mountains: 0x6c7788, desert: 0xcdb67c };
  // scenery stands in a ring, so the number in the middle and the corners stay free
  function scenery(q, type, X, Z, r) {
    const ring = (n, f, a0 = r() * 6) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2 + (r() - .5) * .25, d = .57 + (r() - .5) * .1; f(X + Math.cos(a) * d, Z + Math.sin(a) * d, a, i); } }, cone = new T.ConeGeometry(1, 1, 7), ball = new T.IcosahedronGeometry(1, 1), cyl = new T.CylinderGeometry(1, 1, 1, 7);
    if (type === 'forest') ring(11, (x, z) => { const h = .3 + r() * .16, g = [0x1f5c38, 0x276b40, 0x1a5133][r() * 3 | 0]; q.add(cyl, 0x6b4226, x, TOP + .03, z, 0, [.025, .08, .025]).add(cone, g, x, TOP + h * .42, z, r() * 3, [.125, h * .8, .125]).add(cone, g + 0x0a140a, x, TOP + h * .75, z, r() * 3, [.09, h * .6, .09]); });
    if (type === 'pasture') { ring(5, (x, z, a) => { const t = r() * 6, u = Math.cos(t), v = -Math.sin(t); q.add(ball, 0xfffdf5, x, TOP + .1, z, t, [.105, .08, .075]).add(ball, 0x3a3940, x + u * .1, TOP + .125, z + v * .1, t, [.042, .042, .036]); for (const [m, n] of [[.05, .035], [.05, -.035], [-.05, .035], [-.05, -.035]]) q.add(cyl, 0x3a3940, x + u * m - v * n, TOP + .025, z + v * m + u * n, 0, [.012, .06, .012]); }); ring(7, (x, z) => q.add(ball, 0x6fae3f, x, TOP, z, 0, [.07, .04, .06])); }
    if (type === 'fields') for (let i = -3; i <= 3; i++) for (let j = -5; j <= 5; j++) { const x = i * .21, z = j * .125, d = Math.hypot(x, z); if (d < .45 || d > .75) continue; q.add(cone, r() < .5 ? 0xffdc70 : 0xe39f1d, X + x + (r() - .5) * .03, TOP + .085, Z + z, r() * 3, [.055, .17 + r() * .05, .045]); }
    if (type === 'hills') { ring(6, (x, z, a, i) => q.add(ball, i % 2 ? 0xb95029 : 0xdd7a4b, x, TOP - .02, z, r() * 3, [.2, .13 + r() * .08, .17])); ring(3, (x, z, a) => { for (let i = 0; i < 5; i++) q.add(box(.11, .05, .06), i % 2 ? 0xf29a72 : 0xe98355, x + (i % 3 - 1) * .115 * (i < 3 ? 1 : .5), TOP + .16 + (i < 3 ? 0 : .052), z, 0); }, .5); }
    if (type === 'mountains') ring(6, (x, z, a, i) => { const h = .36 + (i % 2) * .16 + r() * .08, w = .17 + r() * .05, t = r() * 3; q.add(new T.ConeGeometry(1, 1, 6), i % 2 ? 0x6b7688 : 0x7e899c, x, TOP + h / 2, z, t, [w, h, w]).add(new T.ConeGeometry(1, 1, 6), 0xffffff, x, TOP + h * .84, z, t, [w * .36, h * .36, w * .36]); });
    if (type === 'desert') { ring(5, (x, z) => q.add(ball, 0xf5e6b8, x, TOP - .01, z, r() * 3, [.2, .06, .1])); ring(3, (x, z) => q.add(cyl, 0x4f9150, x, TOP + .13, z, 0, [.03, .26, .03]).add(cyl, 0x4f9150, x + .055, TOP + .15, z, 0, [.02, .1, .02]).add(cyl, 0x4f9150, x + .035, TOP + .11, z, 0, [.035, .02, .02])); }
  }
  function buildLand(st) {
    if (land) scene.remove(land); land = new T.Group(); const q = soup(), sand = soup(), shoal = soup(), r = rand(st.num.reduce((a, n, i) => a * 31 + n + st.land[i].length | 0, 7)), tile = hexPrism(.985, TOP, .035), beach = hexPrism(1.12, .1, .03), low = hexPrism(1.36, .01);
    const toks = {}; E.hexes.forEach((h, i) => { const t = st.land[i]; shoal.add(low, 0x3aa3a8, h.x, -.03, h.z); sand.add(beach, 0xf3deab, h.x, -.02, h.z); q.add(tile, GROUND[t], h.x, 0, h.z); q.add(hexPrism(.96, .12), SIDE[t], h.x, 0, h.z); scenery(q, t, h.x, h.z, r);
      const n = st.num[i]; if (!n) return; q.add(new T.CylinderGeometry(.385, .4, .07, 32), 0xd9c08c, h.x, TOP + .03, h.z); toks[n] = toks[n] || face(192, (g, s) => { const red = n === 6 || n === 8; g.fillStyle = '#fff6de'; g.beginPath(); g.arc(s / 2, s / 2, s / 2 - 1, 0, 7); g.fill(); g.strokeStyle = red ? '#d12a22' : '#c9ad73'; g.lineWidth = red ? 11 : 6; g.beginPath(); g.arc(s / 2, s / 2, s / 2 - 8, 0, 7); g.stroke(); g.fillStyle = red ? '#c8211a' : '#17303a'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `800 ${red ? 112 : 100}px Commissioner,system-ui,sans-serif`; g.fillText(n, s / 2, s * .665); const m = E.pips(n); for (let j = 0; j < m; j++) { g.beginPath(); g.arc(s / 2 + (j - (m - 1) / 2) * 18, s * .8, 6.500, 0, 7); g.fill(); } });
      const f = flat(toks[n], .38); f.position.set(h.x, TOP + .07, h.z); land.add(f); });
    E.PORT_AT.forEach((e, i) => { const { x, z, h } = E.edges[e], c = E.hexes[h[0]], dx = (x - c.x) / .866, dz = (z - c.z) / .866, px = x + dx * .64, pz = z + dz * .64, t = st.ports[i];
      for (const v of [E.edges[e].a, E.edges[e].b]) { const p = E.corners[v], ax = px - dx * .2 - p.x, az = pz - dz * .2 - p.z, L = Math.hypot(ax, az), a = -Math.atan2(az, ax); sand.add(box(L, .035, .09), 0x9a6a3e, p.x + ax / 2, .1, p.z + az / 2, a); for (let j = 1; j < 6; j++) sand.add(box(.02, .04, .1), 0x6f4826, p.x + ax * j / 6, .102, p.z + az * j / 6, a); }
      sand.add(new T.CylinderGeometry(.37, .33, .12, 24), 0x7c5230, px, .06, pz);
      const f = flat(face(192, (g, s) => { g.fillStyle = t < 0 ? '#fffaf0' : Art.RES_COLOR[t]; g.beginPath(); g.arc(s / 2, s / 2, s / 2 - 1, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(s / 2, s / 2, s / 2 - 8, 0, 7); g.stroke(); g.textAlign = 'center'; g.fillStyle = t < 0 ? '#17303a' : '#fff'; g.font = '800 58px Commissioner,system-ui,sans-serif'; if (t < 0) { Art.draw(g, 'ship', s / 2, s * .34, 78, '#1a7f8e'); g.fillText('3:1', s / 2, s * .8); } else { Art.draw(g, E.RES[t], s / 2, s * .35, 92); g.fillText('2:1', s / 2, s * .84); } }), .36); f.position.set(px, .125, pz); land.add(f); });
    const sm = shoal.mesh(new T.MeshBasicMaterial({ vertexColors: true })); sm.castShadow = false; sm.receiveShadow = false; land.add(sm, sand.mesh(), q.mesh()); scene.add(land);
  }
  function piece(kind, color) {
    const q = soup(), c = new T.Color(color), dk = c.clone().multiplyScalar(.62), lt = c.clone().lerp(new T.Color('#fff'), .16), ink = 0x12262e, roof = (w, d, h) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
    if (kind === 'road') q.add(box(.66, .05, .2), ink, 0, .015, 0).add(box(.62, .11, .15), lt, 0, .07, 0).add(box(.6, .02, .05), dk, 0, .126, 0);
    if (kind === 'village') q.add(box(.4, .04, .36), ink, 0, .02, 0).add(box(.33, .2, .29), lt, 0, .13, 0).add(roof(.42, .35, .19), dk, 0, .23, 0).add(box(.07, .11, .01), 0xffe9b0, 0, .095, .148);
    if (kind === 'town') q.add(box(.6, .04, .42), ink, 0, .02, 0).add(box(.3, .24, .33), lt, .13, .15, 0).add(roof(.36, .38, .19), dk, .13, .27, 0).add(box(.24, .44, .33), lt, -.15, .25, 0).add(new T.ConeGeometry(.235, .24, 4), dk, -.15, .59, 0, Math.PI / 4).add(box(.06, .09, .01), 0xffe9b0, -.15, .36, .168).add(box(.06, .09, .01), 0xffe9b0, -.15, .19, .168).add(box(.07, .12, .01), 0xffe9b0, .13, .1, .168);
    return q.mesh();
  }
  const cache = {}; const make = (kind, color) => { const m = (cache[kind + color] = cache[kind + color] || piece(kind, color)).clone(), s = kind === 'road' ? [1, 1.1, 1.25] : [1.28, 1.28, 1.28]; m.base = s; m.scale.set(...s); return m; };
  function init(host) {
    el = document.createElement('canvas'); el.className = 'sea'; host.prepend(el); R = new T.WebGLRenderer({ canvas: el, antialias: true, alpha: true, powerPreference: 'low-power' }); R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
    scene = new T.Scene(); lit = mat({ vertexColors: true }); cam = new T.OrthographicCamera(-5, 5, 5, -5, .1, 60); cam.position.set(0, Math.cos(TILT) * 25, Math.sin(TILT) * 25); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
    scene.add(new T.HemisphereLight(0xffffff, 0xb9c7a8, 1.9)); sun = new T.DirectionalLight(0xfff1d6, 2.3); sun.position.set(-6, 13, -3.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6.500, right: 6.500, top: 6.500, bottom: -6.500, near: 1, far: 30 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 3; scene.add(sun);
    const p = new T.Mesh(new T.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .16 })); p.position.y = -.015; p.receiveShadow = true; scene.add(p);
    pieces = new T.Group(); scene.add(pieces); robber = soup().add(new T.CylinderGeometry(.17, .2, .05, 20), 0x0d1418, 0, .025, 0).add(new T.CylinderGeometry(.075, .16, .34, 16), 0x232c33, 0, .21, 0).add(new T.SphereGeometry(.115, 18, 14), 0x2d3840, 0, .45, 0).add(box(.19, .05, .06), 0xe2382f, 0, .455, .085).mesh(); robber.visible = false; scene.add(robber);
    glow = new T.Group(); scene.add(glow); el.addEventListener('webglcontextlost', e => e.preventDefault()); el.addEventListener('webglcontextrestored', () => { R.shadowMap.needsUpdate = true; dirty(); }); size(); document.fonts.ready.then(() => { if (S) { buildLand(S); dirty(); } });
  }
  function size() { const b = el.parentNode.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; R.setPixelRatio(Math.min(3, window.devicePixelRatio || 1)); R.setSize(W, H, false); el.style.width = W + 'px'; el.style.height = H + 'px';
    frameIt(); }
  // The whole island fits the screen at zoom 1. Zoomed in, PX and PY move it, never past its own edge
  function frameIt() {
    const c = Math.cos(TILT), w = E.now.w, h = E.now.h, k1 = Math.min(W / (w + 2.09), H / ((h + 2.5) * c + .5)); k = k1 * Z; OY = -Math.max(0, Math.min(30, (H - (h + 1.6) * c * k1) / 2 - 4));
    const mx = Math.max(0, ((w + 2.09) * k - W) / 2), my = Math.max(0, ((h + 2.5) * c * k - H) / 2); PX = Math.max(-mx, Math.min(mx, PX)); PY = Math.max(-my, Math.min(my, PY));
    Object.assign(cam, { left: (-W / 2 - PX) / k, right: (W / 2 - PX) / k, top: (H / 2 + OY + PY) / k, bottom: (-H / 2 + OY + PY) / k }); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); dirty(); if (onview) onview();
  }
  // zoom to z, keeping the point under x, y (inside the board, CSS pixels) where it is; pan moves the island with the finger
  function zoom(z, x = W / 2, y = H / 2) { z = Math.max(1, Math.min(3, z)); const f = z / Z, cx = W / 2, cy = H / 2 + OY; PX = x - cx - (x - cx - PX) * f; PY = y - cy - (y - cy - PY) * f; Z = z; if (z === 1) PX = PY = 0; frameIt(); }
  function pan(dx, dy) { PX += dx; PY += dy; frameIt(); }
  const fit = () => { const b = el.parentNode.getBoundingClientRect(); if (Math.abs(b.height - H) > 1 || Math.abs(b.width - W) > 1) size(); };
  // where a place on the island is on the screen, in CSS pixels
  const at = (x, z, y = TOP) => [W / 2 + PX + x * k, H / 2 + OY + PY + (z * Math.cos(TILT) - y * Math.sin(TILT)) * k];
  function dirty() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame(now) { raf = 0; for (const a of anims.slice()) { a.t0 = a.t0 || now; const t = Math.min(1, (now - a.t0) / a.ms); a.f(t); if (t === 1) { anims.splice(anims.indexOf(a), 1); if (a.end) a.end(); } } if (anims.length || drawn === 'shadow') R.shadowMap.needsUpdate = true; drawn = ''; R.render(scene, cam); if (anims.length) dirty(); }
  const anim = (ms, f, end) => { anims.push({ ms, f, end }); dirty(); };
  const robAt = h => [E.hexes[h].x + (S.num[h] ? .5 : 0), E.hexes[h].z + (S.num[h] ? .3 : .1)];
  // show(state): shows the state; pieces that weren't there before drop into place
  function show(st, quiet) {
    if (E.now.size !== (st.size || 'small') || !sun.fits) { E.use(st.size); sun.fits = true; const m = Math.max(E.now.w, E.now.h) / 2 + 2; Object.assign(sun.shadow.camera, { left: -m, right: m, top: m, bottom: -m }); sun.shadow.camera.updateProjectionMatrix(); Z = 1; PX = PY = 0; if (W) frameIt(); }
    const id = st.land.join() + st.num + st.ports; if (!S || S.id !== id) { S = Object.assign({ id }, { num: st.num, land: st.land, ports: st.ports }); buildLand(st); seen = new Set(); quiet = true; robber.pos = null; } drawn = 'shadow'; pieces.clear(); const now = new Set();
    st.players.forEach(P => { const col = Art.PLAYER[P.color], put = (kind, i, x, z, ry) => { const m = make(kind, col), key = kind + i; now.add(key); m.position.set(x, TOP, z); m.rotation.y = ry; pieces.add(m); if (!quiet && !seen.has(key)) anim(420, t => { const u = 1 - t; m.position.y = TOP + u * u * 1.6; const v = t < 1 ? .6 + .4 * t + Math.sin(t * Math.PI) * .12 : 1; m.scale.set(...m.base.map(x => x * v)); }); };
      P.roads.forEach(e => { const g = E.edges[e], a = E.corners[g.a], b = E.corners[g.b]; put('road', e, g.x, g.z, -Math.atan2(b.z - a.z, b.x - a.x)); }); P.villages.forEach(c => put('village', c, E.corners[c].x, E.corners[c].z, 0)); P.towns.forEach(c => put('town', c, E.corners[c].x, E.corners[c].z, 0)); }); seen = now;
    const [x, z] = robAt(st.robber); robber.visible = true; if (robber.pos && !quiet && (robber.pos[0] !== x || robber.pos[1] !== z)) { const [x0, z0] = robber.pos; anim(620, t => { const s = t * t * (3 - 2 * t); robber.position.set(x0 + (x - x0) * s, TOP + Math.sin(t * Math.PI) * 1.4, z0 + (z - z0) * s); }); } else robber.position.set(x, TOP, z); robber.pos = [x, z]; dirty();
  }
  function light(list, ms = 1500) { glow.clear(); const g = new T.RingGeometry(.8, .985, 6, 1).rotateX(-Math.PI / 2).rotateY(Math.PI / 6), m = new T.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, depthTest: false }); list.forEach(h => { const o = new T.Mesh(g, m); o.position.set(E.hexes[h].x, TOP + .02, E.hexes[h].z); o.renderOrder = 3; glow.add(o); }); if (list.length) anim(ms, t => { m.opacity = Math.min(1, (1 - t) * 1.8) * (.65 + .35 * Math.sin(t * 16)); }, () => { glow.clear(); dirty(); }); else dirty(); }
  return { init, size, zoom, pan, get z() { return Z; }, set onview(f) { onview = f; }, fit, at, show, light, dirty, get k() { return k; }, get idle() { return !anims.length; } };
})();
window.Board = Board;
