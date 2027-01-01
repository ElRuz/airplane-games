// Twinlock stage: one renderer, one room kit, one set of materials. Every lock is built from these parts.
(function () {
  'use strict';
  const T = THREE, TL = window.TL, ICON = TL.ICON;
  const PAL = [ // the same temple by sunlight and by moonlight
    { bg: 0x9c3f1c, fog: 0xb85424, stone: '#e2a765', stone2: '#b8683a', dark: '#5a2415', trim: 0xf6c453, glow: 0xffd76a, ink: '#4a1a0c', key: 0xffe2a8, keyI: 3.1, sky: 0xffc58a, gnd: 0x8a3216, hemi: 1.5, orb: 0xfff0b8 },
    { bg: 0x071a2c, fog: 0x0b2a42, stone: '#5f8ba0', stone2: '#335a75', dark: '#0c2236', trim: 0xa9d8e6, glow: 0x7df0e0, ink: '#06182a', key: 0xbfe4ff, keyI: 2.5, sky: 0x5f9ec4, gnd: 0x0b1c33, hemi: 1.35, orb: 0xe8f8ff }];
  // every part of the temple has its own stone and light
  const HUES = [[{}, { bg: 0x7c2f3c, fog: 0xa8484a, stone: '#e8b48a', stone2: '#a85a52', dark: '#4a1a26', trim: 0xf2c878, glow: 0xffc27a, sky: 0xffb8a0, gnd: 0x6e2436, wall: 0xb8605a, w2: 0xc97c74, dk: 0x7c3344 }, { bg: 0x3a1f4e, fog: 0x7a3f62, stone: '#d9a98c', stone2: '#7d4a6e', dark: '#2c1238', trim: 0xf0c060, glow: 0xffb46a, sky: 0xe8a0b8, gnd: 0x45204e, key: 0xffd0a0, wall: 0x8a4a72, w2: 0xa2648a, dk: 0x56285e }],
    [{}, { bg: 0x06251f, fog: 0x0b3a33, stone: '#6d9c8c', stone2: '#2f6a5c', dark: '#0a2a24', trim: 0xc2e0c0, glow: 0x8af0b8, sky: 0x66b8a0, gnd: 0x082a26, wall: 0x3f7f6e, w2: 0x6aa08e, dk: 0x2c5c50 }, { bg: 0x120f33, fog: 0x231c52, stone: '#7d7fb0', stone2: '#46427e', dark: '#17133c', trim: 0xc8c4f0, glow: 0xa8a0ff, sky: 0x7a74c8, gnd: 0x130f36, wall: 0x524c96, w2: 0x7a74b8, dk: 0x3a3474 }]];
  const WING = [{ acc: 0x2fb7a6 }, { acc: 0xff7a35 }, { acc: 0xb06bff }];
  const LIQC = { red: 0xe23b2e, gold: 0xf2b01e, green: 0x3fae4a, blue: 0x2f6fe4, violet: 0x9a46d8, white: 0xf3f1ea };
  const S = { T, PAL, LIQC, pal: PAL[0], role: 0 };
  let ren, scene, cam, room, dev, W = 1, H = 1, shift = 0, wantShift = 0, tex = {}, mats = {}, motes, orbMesh, env;
  const orbit = { yaw: 0, pitch: .3, dist: 8, ty: 1.1, vy: 0, auto: 0, lim: 9, pmin: .02, pmax: 1.2 };

  // ---- drawing helpers
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  S.canvas = canvas;
  S.iconPath = (name) => new Path2D(ICON[name]);
  S.drawIcon = (g, name, x, y, s, col) => { g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 512, s / 512); g.fillStyle = col; g.fill(S.iconPath(name)); g.restore(); };
  function stoneTex(p) {
    return canvas(512, 512, (g) => {
      const R = TL.Core.Rng('stone'); g.fillStyle = p.stone; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 260; i++) { const x = R() * 512, y = R() * 512, r = 10 + R() * 70, a = .05 + R() * .07; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, (R() < .5 ? 'rgba(255,240,215,' : 'rgba(40,10,10,') + a + ')'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      for (let i = 0; i < 1500; i++) { g.fillStyle = R() < .5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.10)'; g.fillRect(R() * 512, R() * 512, 1 + R() * 2.5, 1 + R() * 2); }
      g.lineWidth = 1.4; for (let i = 0; i < 9; i++) { let x = R() * 512, y = R() * 512, a = R() * 6; g.strokeStyle = 'rgba(30,8,5,.32)'; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { a += (R() - .5) * 1.3; x += Math.cos(a) * 16; y += Math.sin(a) * 16; g.lineTo(x, y); } g.stroke(); }
    });
  }
  // big cut blocks with worn edges for the round wall
  function wallTex(p) {
    return canvas(1024, 1024, (g) => {
      const R = TL.Core.Rng('wall'); g.fillStyle = '#3a2a22'; g.fillRect(0, 0, 1024, 1024); const rows = [0, 118, 236, 344, 462, 580, 688, 806, 916, 1024];
      for (let r = 0; r < 9; r++) { const y = rows[r], h = rows[r + 1] - y, band = r === 3 || r === 6; let x = r % 2 ? -64 : 0; while (x < 1024) { const w = band ? 128 : 128 + (r % 2 ? 0 : 0), v = R(); g.fillStyle = band ? p.stone : p.stone; g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, h - 8, 7); g.fill(); g.fillStyle = v < .5 ? `rgba(30,8,10,${.06 + v * .4})` : `rgba(255,240,215,${(v - .5) * .3})`; g.fill();
          const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(255,245,225,.34)'); q.addColorStop(.12, 'rgba(255,245,225,0)'); q.addColorStop(.82, 'rgba(20,5,5,0)'); q.addColorStop(1, 'rgba(20,5,5,.42)'); g.fillStyle = q; g.fill();
          if (band) S.drawIcon(g, ['sun', 'Moon'][Math.round(x / 128 + 1) % 2], x + w / 2, y + h / 2, 66, 'rgba(40,10,8,.42)'), S.drawIcon(g, ['sun', 'Moon'][Math.round(x / 128 + 1) % 2], x + w / 2 + 1.5, y + h / 2 + 2, 66, 'rgba(255,235,200,.18)'); x += w; } }
      for (let i = 0; i < 2600; i++) { g.fillStyle = R() < .5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.09)'; g.fillRect(R() * 1024, R() * 1024, 1 + R() * 3, 1 + R() * 2.5); }
      for (let i = 0; i < 26; i++) { const x = R() * 1024, y = R() * 1024, q = g.createRadialGradient(x, y, 0, x, y, 90 + R() * 130); q.addColorStop(0, 'rgba(20,6,6,.16)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024); }
    });
  }
  function floorTex(p, acc) {
    return canvas(1024, 1024, (g) => {
      g.fillStyle = p.stone2; g.fillRect(0, 0, 1024, 1024); g.translate(512, 512); const R = TL.Core.Rng('floor');
      [500, 400, 300, 205].forEach((r, k) => { const n = [32, 24, 16, 12][k], r2 = [402, 302, 207, 0][k]; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, v = R(); g.beginPath(); g.arc(0, 0, r, a, b); g.arc(0, 0, r2, b, a, true); g.closePath(); g.fillStyle = v < .5 ? `rgba(0,0,0,${.05 + v * .3})` : `rgba(255,235,200,${(v - .5) * .3})`; g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 4; g.stroke(); g.save(); g.clip(); g.strokeStyle = 'rgba(255,240,215,.14)'; g.lineWidth = 9; g.stroke(); g.restore(); } });
      for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; g.save(); g.rotate(a); S.drawIcon(g, i % 2 ? 'Moon' : 'sun', 0, -352, 44, 'rgba(255,225,160,.34)'); g.restore(); }
      g.strokeStyle = '#' + new T.Color(acc).getHexString(); g.lineWidth = 7; [402, 302].forEach((r) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); });
      const q = g.createRadialGradient(0, 0, 130, 0, 0, 512); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.7)'); g.fillStyle = q; g.fillRect(-512, -512, 1024, 1024);
    });
  }
  const softDot = () => canvas(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.3, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });

  // ---- geometry helpers
  S.slab = (w, h, d, b) => { b = b === undefined ? Math.min(w, h, d) * .16 : b; const s = new T.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, steps: 1 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; };
  S.lathe = (pts, n) => new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), n || 40);
  S.cyl = (r1, r2, h, n) => new T.CylinderGeometry(r1, r2, h, n || 24);
  S.mesh = (g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; return o; };
  S.decal = (tx, w, h, o) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial(Object.assign({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false }, o || {}))); m.renderOrder = 2; return m; };
  S.iconTex = (name, col, bg) => { const k = 'i' + name + col + (bg || ''); return tex[k] || (tex[k] = canvas(256, 256, (g) => { if (bg) { g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); } S.drawIcon(g, name, 128, 128, bg ? 176 : 236, col); })); };
  S.textTex = (txt, col, o) => { o = o || {}; const w = o.w || 512, h = o.h || 160, k = 't' + txt + col + w + h + (o.font || ''); return tex[k] || (tex[k] = canvas(w, h, (g) => { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = o.size || h * .72; const f = o.font || 'Text'; do { g.font = `800 ${s}px ${f}, "Alegreya Sans", sans-serif`; s -= 4; } while (g.measureText(txt).width > w * .94); g.fillText(txt, w / 2, h * .54); })); };
  S.glyphTex = (id, col) => { const k = 'g' + id + col; return tex[k] || (tex[k] = canvas(256, 256, (g) => { g.translate(28, 28); g.scale(2, 2); g.strokeStyle = col; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; const q = TL.glyph(id); if (q.tf) { g.translate(50, 50); q.tf === 'r180' ? g.rotate(Math.PI) : q.tf === 'r90' ? g.rotate(Math.PI / 2) : g.scale(-1, 1); g.translate(-50, -50); } g.stroke(new Path2D(q.d)); })); };
  S.glow = (col, s, op) => { const m = new T.Sprite(new T.SpriteMaterial({ map: tex.dot, color: col, blending: T.AdditiveBlending, transparent: true, opacity: op === undefined ? .8 : op, depthWrite: false, fog: false })); m.scale.setScalar(s); return m; };
  S.emis = (col, k) => new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: k === undefined ? 1 : k, roughness: .5 });
  S.solid = (col, r, m) => new T.MeshStandardMaterial({ color: col, roughness: r === undefined ? .6 : r, metalness: m || 0 });
  S.m = mats;
  S.candle = (h, lit) => { const g = new T.Group(); g.add(S.mesh(S.cyl(.09, .1, h, 12), mats.wax, 0, h / 2, 0)); if (lit !== false) { const f = S.mesh(new T.SphereGeometry(.05, 10, 8), mats.flame, 0, h + .1, 0); f.scale.y = 1.9; f.castShadow = false; const gl = S.glow(0xffa040, .8, .7); gl.position.y = h + .1; g.add(f, gl); g.userData.flame = gl; } return g; };

  // ---- room
  function build() {
    if (room) { scene.remove(room); S.drop(room); }
    const p = S.pal, acc = WING[S.wing % 3].acc; S.acc = acc;
    Object.values(tex).forEach((t) => t.dispose()); tex = { dot: softDot() }; tex.stone = stoneTex(p);
    tex.stone.wrapS = tex.stone.wrapT = T.RepeatWrapping;
    mats.stone = new T.MeshStandardMaterial({ map: tex.stone, bumpMap: tex.stone, bumpScale: 1.6, roughness: .7, envMapIntensity: .7 });
    mats.stone2 = new T.MeshStandardMaterial({ map: tex.stone, bumpMap: tex.stone, bumpScale: 1.6, color: p.w2 || (S.role ? 0x7f9db0 : 0xc98a62), roughness: .9, envMapIntensity: .4 });
    mats.dark = new T.MeshStandardMaterial({ map: tex.stone, bumpMap: tex.stone, bumpScale: 1.4, color: p.dk || (S.role ? 0x35566e : 0x83402a), roughness: .42, metalness: .18, envMapIntensity: .9 });
    mats.trim = new T.MeshStandardMaterial({ color: p.trim, roughness: .24, metalness: 1, envMapIntensity: 1.7 });
    mats.iron = new T.MeshStandardMaterial({ color: S.role ? 0x2a3d52 : 0x4a2c22, roughness: .36, metalness: .85, envMapIntensity: 1.3 });
    mats.wax = new T.MeshStandardMaterial({ color: 0xf5e6c8, roughness: .6, emissive: 0x402008 }); mats.flame = new T.MeshBasicMaterial({ color: 0xffe9a0, fog: false });
    mats.lit = new T.MeshStandardMaterial({ color: p.glow, emissive: p.glow, emissiveIntensity: 1.1 }); mats.acc = new T.MeshStandardMaterial({ color: acc, emissive: acc, emissiveIntensity: .8, roughness: .4 });
    scene.background = new T.Color(p.bg); scene.fog = new T.Fog(p.fog, 9, 26);
    room = new T.Group(); scene.add(room);
    const fl = new T.Mesh(new T.CircleGeometry(9, 64), (() => { const t = floorTex(p, acc); return new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.5, roughness: .34, metalness: .1, envMapIntensity: .95 }); })()); fl.rotation.x = -Math.PI / 2; fl.position.y = -1.3; fl.receiveShadow = true; room.add(fl);
    // plinth
    room.add(S.mesh(S.lathe([[0, -1.3], [2.5, -1.3], [2.5, -1.12], [2.15, -1.05], [2.0, -.9], [1.86, -.35], [2.0, -.22], [2.12, -.15], [2.12, -.02], [2.06, 0], [0, 0]], 48), mats.stone));
    const ring = S.mesh(new T.TorusGeometry(2.09, .045, 10, 72), mats.trim, 0, -.08, 0); ring.rotation.x = Math.PI / 2; room.add(ring);
    // curved wall with arches, twelve columns
    const wall = new T.Mesh(new T.CylinderGeometry(9, 9, 12, 48, 1, true), (() => { const t = wallTex(p); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 1.3); return new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 3, color: p.wall || (S.role ? 0x46708a : 0xb0653c), side: T.BackSide, roughness: .95 }); })()); wall.position.y = 4; room.add(wall);
    const cg = S.lathe([[.62, 0], [.62, .3], [.48, .42], [.44, .6], [.38, 5], [.5, 5.3], [.66, 5.5], [.66, 5.8]], 14), cols = new T.InstancedMesh(cg, mats.stone2, 12), M = new T.Matrix4();
    for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * 6.2832; M.makeTranslation(Math.sin(a) * 7.4, -1.3, Math.cos(a) * 7.4); cols.setMatrixAt(i, M); } room.add(cols);
    const ag = new T.TorusGeometry(1.85, .22, 8, 20, Math.PI), ar = new T.InstancedMesh(ag, mats.stone, 12); const q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; M.compose(new T.Vector3(Math.sin(a) * 7.3, 4.4, Math.cos(a) * 7.3), q.setFromAxisAngle(up, a), new T.Vector3(1, 1, 1)); ar.setMatrixAt(i, M); } room.add(ar);
    // gold collars on the columns, a jewelled rim on the plinth, fire bowls at the back
    { const tg = new T.TorusGeometry(.5, .055, 8, 24), ti = new T.InstancedMesh(tg, mats.trim, 24), qx = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2); for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * 6.2832; [-.62, 4].forEach((y, k) => { M.compose(new T.Vector3(Math.sin(a) * 7.4, y, Math.cos(a) * 7.4), qx, new T.Vector3(1, 1, 1).multiplyScalar(k ? .98 : 1)); ti.setMatrixAt(i * 2 + k, M); }); } room.add(ti);
      const gm = new T.MeshStandardMaterial({ color: acc, emissive: acc, emissiveIntensity: .35, roughness: .08, metalness: .25, envMapIntensity: 2.2 }), gi = new T.InstancedMesh(new T.OctahedronGeometry(.085, 0), gm, 20), co = new T.InstancedMesh(new T.TorusGeometry(.085, .02, 6, 18), mats.trim, 20); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832; q.setFromAxisAngle(up, a); M.compose(new T.Vector3(Math.sin(a) * 1.93, -.56, Math.cos(a) * 1.93), q, new T.Vector3(1, 1.25, .8)); gi.setMatrixAt(i, M); M.compose(new T.Vector3(Math.sin(a) * 1.9, -.56, Math.cos(a) * 1.9), q, new T.Vector3(1, 1.2, 1)); co.setMatrixAt(i, M); } room.add(gi, co);
      S.fires = []; [-1, 1].forEach((k) => { const f = new T.Group(); f.add(S.mesh(S.lathe([[0, 0], [.5, 0], [.5, .16], [.3, .28], [.24, 1.5], [.34, 1.7], [0, 1.7]], 18), mats.stone2), S.mesh(S.lathe([[0, 1.7], [.2, 1.72], [.5, 1.95], [.62, 2.2], [.56, 2.2], [.4, 1.98], [0, 1.9]], 24), mats.trim)); const c = S.role ? 0x58e0ff : 0xff9a3a, fl = [0, 1, 2].map((i) => { const x = S.glow(c, 1.1 - i * .22, .9); x.position.set((i - 1) * .16, 2.4 + i * .16, .1); f.add(x); return x; }), big = S.glow(c, 3.4, .35); big.position.y = 2.5; f.add(big); const l = new T.PointLight(c, 14, 7, 1.8); l.position.set(0, 2.7, .3); f.add(l); f.position.set(k * 3.25, -1.3, -3.1); room.add(f); S.fires.push({ fl, l, big, s: k }); }); }
    // the sky window in every second arch, with the sun or the moon behind it
    const sky = canvas(256, 512, (g) => { const q = g.createLinearGradient(0, 0, 0, 512); if (S.role) { q.addColorStop(0, '#0a2f55'); q.addColorStop(1, '#3f8fa6'); } else { q.addColorStop(0, '#ffb84a'); q.addColorStop(1, '#fff0c0'); } g.fillStyle = q; g.fillRect(0, 0, 256, 512); const R = TL.Core.Rng('sky'); if (S.role) for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(230,250,255,${.3 + R() * .7})`; g.fillRect(R() * 256, R() * 330, 2, 2); } g.fillStyle = S.role ? '#123a55' : '#e08a3a'; g.beginPath(); g.moveTo(0, 512); g.lineTo(0, 420); for (let i = 0; i <= 8; i++) g.lineTo(i * 32, 390 + (i % 2 ? 40 : 0) + R() * 30); g.lineTo(256, 512); g.fill(); });
    const sh = new T.Shape(); sh.moveTo(-1.25, 0); sh.lineTo(1.25, 0); sh.lineTo(1.25, 4.6); sh.absarc(0, 4.6, 1.25, 0, Math.PI, false); sh.lineTo(-1.25, 0);
    const wg = new T.ShapeGeometry(sh, 14), uv = wg.attributes.uv, ps = wg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) + 1.25) / 2.5, ps.getY(i) / 5.9);
    const win = new T.InstancedMesh(wg, new T.MeshBasicMaterial({ map: sky, fog: false }), 6); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; M.compose(new T.Vector3(Math.sin(a) * 8.75, -.3, Math.cos(a) * 8.75), q.setFromAxisAngle(up, a + Math.PI), new T.Vector3(1, 1, 1)); win.setMatrixAt(i, M); } room.add(win);
    orbMesh = new T.Group(); const orb = new T.Mesh(new T.CircleGeometry(.82, 48), new T.MeshBasicMaterial({ color: p.orb, fog: false })); orbMesh.add(orb); const og = S.glow(p.orb, 5, .7); og.position.z = 1.6; orbMesh.add(og); if (S.role) { const c = new T.Mesh(new T.CircleGeometry(.7, 40), new T.MeshBasicMaterial({ color: 0x1b5672, fog: false })); c.position.set(.34, .16, .02); orbMesh.add(c); } orbMesh.position.set(0, 3.9, -8.4); room.add(orbMesh);
    // light shafts
    const bt = canvas(64, 256, (g) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.35, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 256); const e = g.createLinearGradient(0, 0, 64, 0); g.globalCompositeOperation = 'destination-in'; e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(.5, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(0, 0, 64, 256); });
    for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.PlaneGeometry(1.5, 9), new T.MeshBasicMaterial({ map: bt, color: p.key, transparent: true, opacity: S.role ? .16 : .24, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); b.position.set(-1.6 + i * 1.7, 2.4, -4.6); b.rotation.set(.75, 0, .12 - i * .12); room.add(b); }
    // motes
    const n = 70, pos = new Float32Array(n * 3), R = TL.Core.Rng('motes'); for (let i = 0; i < n; i++) { pos[i * 3] = (R() - .5) * 8; pos[i * 3 + 1] = R() * 6 - 1; pos[i * 3 + 2] = (R() - .5) * 8; } const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); motes = new T.Points(pg, new T.PointsMaterial({ map: tex.dot, size: .07, color: p.glow, transparent: true, opacity: .75, depthWrite: false, blending: T.AdditiveBlending })); room.add(motes);
    // lights
    room.add(new T.HemisphereLight(p.sky, p.gnd, p.hemi)); const k = new T.DirectionalLight(p.key, p.keyI); k.position.set(-3.2, 6.5, 4.6); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); const c = k.shadow.camera; c.left = -3.4; c.right = 3.4; c.top = 3.8; c.bottom = -3; c.far = 16; k.shadow.bias = -.0012; k.shadow.normalBias = .03; k.shadow.radius = 3; room.add(k);
    const rim = new T.DirectionalLight(acc, 1.5); rim.position.set(3.5, 3, -5); room.add(rim);
    // small sky for reflections
    const es = new T.Scene(), eb = new T.Mesh(new T.SphereGeometry(5, 24, 12), new T.MeshBasicMaterial({ side: T.BackSide, map: canvas(64, 128, (g) => { const q = g.createLinearGradient(0, 0, 0, 128); (S.role ? ['#d6f4ff', '#3d86a8', '#0b2438', '#04101c'] : ['#fff6d8', '#ffb45e', '#8a3a1c', '#2c0f08']).forEach((x, i) => q.addColorStop(i / 3, x)); g.fillStyle = q; g.fillRect(0, 0, 64, 128); g.fillStyle = '#fff'; g.fillRect(8, 26, 9, 20); g.fillRect(38, 18, 14, 9); g.fillStyle = S.role ? '#9fe8ff' : '#ffd28a'; g.fillRect(24, 44, 6, 14); g.fillRect(56, 40, 5, 18); }) })); es.add(eb); const pm = new T.PMREMGenerator(ren); if (env) env.dispose(); env = pm.fromScene(es, .04); scene.environment = env.texture; pm.dispose();
    S.dirty();
  }
  S.drop = (o) => o.traverse((x) => { if (x.geometry) x.geometry.dispose(); });
  S.dirty = () => { if (ren) ren.shadowMap.needsUpdate = true; };
  S.setRoom = (role, wing, lamp) => { if (S.role === role && S.wing === wing && S.lamp === lamp && room) return; S.role = role; S.wing = wing; S.lamp = lamp; S.pal = Object.assign({}, PAL[role], HUES[role][wing % 3], lamp ? { glow: lamp, trim: lamp } : {}); build(); };

  // ---- easing: move a value toward a target; shadows follow while anything moves
  const tws = new Map();
  S.to = (o, k, v, ms, done) => { const id = o.uuid || (o.uuid = Math.random() + ''); const key = id + k; if (Math.abs(o[k] - v) < 1e-5) { tws.delete(key); o[k] = v; if (done) done(); return; } tws.set(key, { o, k, a: o[k], b: v, t: 0, d: ms || 350, done }); };
  S.move = (o, x, y, z, ms, done) => { o.position.uuid = o.uuid + 'p'; S.to(o.position, 'x', x, ms); S.to(o.position, 'y', y, ms); S.to(o.position, 'z', z, ms); if (done) setTimeout(done, ms || 350); };
  S.turn = (o, k, v, ms) => { const r = o.userData.rot || (o.userData.rot = { uuid: o.uuid + 'r', get x() { return o.rotation.x; }, set x(q) { o.rotation.x = q; }, get y() { return o.rotation.y; }, set y(q) { o.rotation.y = q; }, get z() { return o.rotation.z; }, set z(q) { o.rotation.z = q; } }); S.to(r, k, v, ms); };
  let shakeT = 0; S.shake = () => { shakeT = 1; };
  const fx = []; const addFx = (o, life, f) => { scene.add(o); fx.push({ o, t: 0, life, f }); };
  const sparks = (col, y, n, v, life) => { const p = new Float32Array(n * 3), d = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.2832, e = Math.random() * 2 - .7, k = v * (.35 + Math.random()); d.push([Math.cos(a) * k, e * k * .9 + v * .35, Math.sin(a) * k * .6 + v * .25]); p[i * 3 + 1] = y; p[i * 3 + 2] = .3; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ map: tex.dot, size: .17, color: col, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); m.frustumCulled = false; addFx(m, life, (x, t) => { for (let i = 0; i < n; i++) { p[i * 3] = d[i][0] * t; p[i * 3 + 1] = y + d[i][1] * t - 1.5 * t * t; p[i * 3 + 2] = .3 + d[i][2] * t; } g.attributes.position.needsUpdate = true; m.material.opacity = 1 - x * x; m.material.size = .17 * (1 - x * .5); }); };
  const wave = (col, y, r, life, z) => { const m = new T.Mesh(new T.RingGeometry(.95, 1, 72), new T.MeshBasicMaterial({ color: col, transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, fog: false })); m.position.set(0, y, z || .4); addFx(m, life, (x) => { m.scale.setScalar(.2 + r * (1 - Math.pow(1 - x, 3))); m.material.opacity = .8 * (1 - x); }); };
  const flare = (col, y, s, life, z) => { const m = S.glow(col, 1, 1); m.position.set(0, y, z || .8); addFx(m, life, (x) => { m.scale.setScalar(1 + s * (1 - Math.pow(1 - x, 2))); m.material.opacity = 1 - x; }); };
  S.burst = (col, y) => { y = y || 1.2; flare(col, y, 9, 600); wave(col, y, 3.2, 700); sparks(col, y, 46, 3, 1100); };
  const wait = (ms, f) => { const d = dev; setTimeout(() => { if (dev === d) f(); }, ms); };
  S.grand = (y) => { S.shake(); const a = 0xffc040, b = 0x8fe8ff; flare(0xffd890, y, 9, 1100); [[0, a], [220, b], [440, 0xffffff], [900, a]].forEach(([d, c], i) => wait(d, () => { wave(c, y, 5.5 + i, 1300); sparks(c, y, 70, 4 + i * .6, 1900); }));
    const rays = new T.Group(); for (let i = 0; i < 14; i++) { const h = new T.Mesh(new T.PlaneGeometry(.5, 9), new T.MeshBasicMaterial({ map: rayTex(), color: i % 2 ? b : a, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })), q = new T.Group(); h.position.y = 4.2; q.add(h); q.rotation.z = i / 14 * 6.2832; rays.add(q); } rays.position.set(0, y, -.2); addFx(rays, 5200, (x, t) => { rays.rotation.z = t * .12; const o = .5 * Math.min(1, x * 5) * (1 - x); rays.children.forEach((c, i) => { c.children[0].material.opacity = o * (.6 + .4 * Math.sin(t * 3 + i * 2)); }); }); };
  const rayTex = () => tex.ray || (tex.ray = canvas(64, 256, (g) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(255,255,255,.9)'); g.fillStyle = q; g.beginPath(); g.moveTo(26, 256); g.lineTo(38, 256); g.lineTo(64, 0); g.lineTo(0, 0); g.fill(); }));

  S.setDevice = (d) => { if (dev) { scene.remove(dev.group); S.drop(dev.group); } tws.clear(); dev = d; if (!d) return; scene.add(d.group); const c = Object.assign({ yaw: 0, pitch: .3, dist: 8, ty: 1.1, lim: 9, pmin: .02, pmax: 1.2 }, d.cam || {}); Object.assign(orbit, c, { vy: 0 }); orbit.home = c; S.dirty(); ren.compile && ren.compile(scene, cam); };
  S.panel = (px) => { wantShift = px; };
  S.home = () => { orbit.yaw = orbit.home.yaw; orbit.pitch = orbit.home.pitch; };

  // ---- input: drag turns the device, a short tap picks a part
  const ray = new T.Raycaster(); let pd = null;
  function pick(x, y) { if (!dev || !dev.hits) return null; const r = ren.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), cam); const h = ray.intersectObjects(dev.hits, true).filter((q) => !q.object.isSprite); if (!h.length) return null; let o = h[0].object; while (o && o.userData.id === undefined) o = o.parent; return o; }
  S.project = (o) => { const v = new T.Vector3(); o.getWorldPosition(v); v.project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  S.hits = () => (dev && dev.hits) || [];

  // ---- frame loop with automatic quality
  let last = 0, slow = 0, q = 2, acc2 = 0, frames = 0; S.fps = 0; const QS = [1, 1.35, 1.7]; let on = false;
  function size() { W = innerWidth; H = innerHeight; ren.setPixelRatio(Math.min(devicePixelRatio || 1, QS[q])); ren.setSize(W, H, false); cam.aspect = W / H; }
  S.frame = (now) => {
    const dt = Math.min(50, now - last); last = now; frames++; acc2 += dt; if (acc2 > 1000) { S.fps = Math.round(frames * 1000 / acc2); if (S.fps < 48) { if (++slow > 2 && q > 0) { q--; slow = 0; size(); } } else slow = 0; acc2 = 0; frames = 0; }
    if (tws.size) { tws.forEach((w, k) => { w.t += dt; const x = Math.min(1, w.t / w.d), e = 1 - Math.pow(1 - x, 3); w.o[w.k] = w.a + (w.b - w.a) * e; if (x >= 1) { tws.delete(k); if (w.done) w.done(); } }); S.dirty(); }
    if (dev && dev.tick) dev.tick(now, dt);
    if (!pd) { orbit.yaw += orbit.vy * dt; orbit.vy *= Math.pow(.994, dt); }
    orbit.yaw = Math.max(-orbit.lim, Math.min(orbit.lim, orbit.yaw)); shift += (wantShift - shift) * Math.min(1, dt / 120);
    const side = W > H && H <= 520, vis = side ? H - 60 : H - shift, d = orbit.dist * Math.max(1, .47 / ((side ? W * .45 : W) / vis) * .93), cy = Math.cos(orbit.pitch); let sx = 0; if (shakeT > .01) { shakeT *= Math.pow(.99, dt); sx = Math.sin(now * .06) * shakeT * .12; }
    cam.position.set(Math.sin(orbit.yaw) * cy * d + sx, orbit.ty + Math.sin(orbit.pitch) * d, Math.cos(orbit.yaw) * cy * d); if (cam.position.y < -.9) cam.position.y = -.9; cam.lookAt(sx, orbit.ty, 0);
    const full = 2 * Math.atan(Math.tan(20 * Math.PI / 180) * H / vis) * 180 / Math.PI; cam.fov = full; cam.setViewOffset(W, H, side ? W * .27 : 0, side ? -22 : shift / 2, W, H);
    // the camera may leave the round room when far away; hide the near wall by clipping
    cam.near = Math.max(.1, d - 6.2); cam.far = 40; cam.updateProjectionMatrix();
    if (motes) { motes.rotation.y = now * .00002; motes.position.y = Math.sin(now * .0002) * .3; }
    for (let i = fx.length - 1; i >= 0; i--) { const e = fx[i]; e.t += dt; const x = Math.min(1, e.t / e.life); e.f(x, e.t / 1000); if (x >= 1) { scene.remove(e.o); S.drop(e.o); e.o.traverse((c) => { if (c.material) c.material.dispose(); }); fx.splice(i, 1); } }
    if (S.fires) S.fires.forEach((f) => { const k = Math.sin(now * .011 + f.s) * .12 + Math.sin(now * .023 + f.s * 2) * .08; f.l.intensity = 14 * (1 + k); f.fl.forEach((x, i) => { x.scale.setScalar((1.1 - i * .22) * (1 + k * (1 + i))); x.position.x = (i - 1) * .16 + Math.sin(now * .006 + i * 2 + f.s) * .06; }); });
    if (S.lazy && frames % 6) return;
    ren.render(scene, cam);
  };
  S.run = (v) => { if (v === on) return; on = v; if (v) { last = performance.now(); const f = (n) => { if (!on) return; S.frame(n); requestAnimationFrame(f); }; requestAnimationFrame(f); } };
  S.init = (el) => {
    ren = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' }); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.06;
    scene = new T.Scene(); cam = new T.PerspectiveCamera(40, 1, .1, 40); S.scene = scene; S.ren = ren; S.orbit = orbit; size(); addEventListener('resize', size);
    el.addEventListener('pointerdown', (e) => { pd = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, m: 0, id: e.pointerId }; orbit.vy = 0; });
    addEventListener('pointermove', (e) => { if (!pd || e.pointerId !== pd.id) return; const dx = e.clientX - pd.lx, dy = e.clientY - pd.ly; pd.lx = e.clientX; pd.ly = e.clientY; pd.m = Math.max(pd.m, Math.hypot(e.clientX - pd.x, e.clientY - pd.y)); if (pd.m < 8) return; orbit.yaw -= dx * .008; orbit.vy = -dx * .0004; orbit.pitch = Math.max(orbit.pmin, Math.min(orbit.pmax, orbit.pitch + dy * .005)); });
    addEventListener('pointerup', (e) => { if (!pd || e.pointerId !== pd.id) return; const p = pd; pd = null; if (p.m < 8) { orbit.vy = 0; const o = pick(e.clientX, e.clientY); if (o && dev.tap) dev.tap(o.userData.id, o); } });
    addEventListener('pointercancel', () => { pd = null; });
  };
  TL.Stage = S;
})();
