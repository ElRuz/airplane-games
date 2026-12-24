// Twinlock devices: the thing in the middle of the room that you turn and work with your hands.
// Each builder returns { group, hits, tap(id), panel(), act(name, value), tick(), cam }. `s` is the saved state of this lock.
(function () {
  'use strict';
  const TL = window.TL, S = TL.Stage, T = S.T, Z = TL.Puzzles, P = Z.P, D = TL.Dev = {};
  const ic = TL.ic = (n, s) => `<svg class="ic" viewBox="0 0 512 512" width="${s || 28}" height="${s || 28}"><path d="${TL.ICON[n]}" fill="currentColor"/></svg>`;
  const css = (n) => '#' + new T.Color(n).getHexString();
  const TH = { red: 0xd9342b, gold: 0xf0ac18, blue: 0x2b62d9, white: 0xf4f0e4, green: 0x2f9a45 };
  const token = (name, r, mat) => { const g = new T.Group(), c = S.mesh(S.lathe([[0, 0], [r * .92, 0], [r, .03], [r, .13], [r * .9, .17], [0, .17]], 28), mat || S.m.stone); g.add(c); const d = S.decal(S.iconTex(name, S.pal.ink), r * 1.5, r * 1.5); d.rotation.x = -Math.PI / 2; d.position.y = .175; g.add(d); return g; };
  const id = (o, i) => { o.userData.id = i; return o; };

  D.loom = (z, s, api) => {
    const op = z.op, g = new T.Group(), n = op.t.length, w = 2.3, x0 = -w / 2 + .32, dx = (w - .64) / (n - 1), hits = []; s.cut = s.cut || []; let sel = -1; const th = [];
    [-1, 1].forEach((k) => { g.add(S.mesh(S.lathe([[.22, 0], [.22, .12], [.13, .2], [.11, .5], [.15, .6], [.11, .7], [.1, 2.3], [.16, 2.4], [.16, 2.55], [0, 2.75]], 18), S.m.stone, k * w / 2, 0, 0)); });
    g.add(S.mesh(S.slab(w + .5, .24, .34), S.m.dark, 0, 2.45, 0), S.mesh(S.slab(w + .3, .16, .3), S.m.dark, 0, .2, 0), S.mesh(S.slab(w + .1, .05, .36, .01), S.m.trim, 0, 2.6, 0));
    const lamp = S.mesh(new T.SphereGeometry(.13, 16, 12), S.m.lit, -w / 2, 2.84, 0); lamp.castShadow = false; const lg = S.glow(S.pal.glow, 1); lg.position.copy(lamp.position); g.add(lamp, lg);
    const med = S.mesh(S.cyl(.46, .5, .14, 32), S.m.trim, 0, 2.62, -.2); med.rotation.x = -Math.PI / 2; g.add(med); const bd = S.decal(S.iconTex(op.beast, S.role ? '#0c2236' : '#5a1f0c'), .72, .72); bd.rotation.y = Math.PI; bd.position.set(0, 2.62, -.285); g.add(bd);
    const cs = []; for (let i = 0; i < op.candles; i++) { const a = Math.PI + (i - (op.candles - 1) / 2) * .42, c = S.candle(.3 + (i * 37 % 5) * .07); c.position.set(Math.sin(a) * 1.55, 0, Math.cos(a) * 1.55); g.add(c); cs.push(c); }
    op.t.forEach((t, i) => {
      const o = id(new T.Group(), i), m = S.solid(TH[t.c], .75), up = S.mesh(S.cyl(.055, .055, 1.08, 10), m, 0, -.54, 0), lo = S.mesh(S.cyl(.055, .055, 1.08, 10), m, 0, .54, 0), a = new T.Group(), b = new T.Group(); a.position.y = 2.36; b.position.y = .24; a.add(up); b.add(lo);
      if (t.k === 'knotted') { const k = S.mesh(new T.TorusKnotGeometry(.1, .045, 48, 8), m, 0, -.62, 0); a.add(k); } if (t.k === 'beaded') [-.3, -.55, -.8].forEach((y) => a.add(S.mesh(new T.SphereGeometry(.105, 16, 12), S.m.trim, 0, y, 0)));
      const hit = new T.Mesh(new T.BoxGeometry(Math.max(.26, dx * .92), 2.1, .5), new T.MeshBasicMaterial({ visible: false })); hit.position.y = 1.3; const mark = S.glow(S.pal.glow, .7, 0); mark.position.y = 1.3;
      o.add(a, b, hit, mark); o.position.x = x0 + i * dx; g.add(o); hits.push(o); th.push({ a, b, mark });
    });
    const drop = (i) => { const q = th[i]; S.to(q.b.scale, 'y', .12, 400); q.b.scale.uuid = 'b' + i; S.to(q.b.scale, 'y', .12, 400); q.a.scale.uuid = 'a' + i; S.to(q.a.scale, 'y', .3, 500); };
    s.cut.forEach((i) => { th[i].b.scale.y = .12; th[i].a.scale.y = .3; });
    const left = () => op.t.map((x, i) => ({ ...x, i })).filter((x) => !s.cut.includes(x.i));
    return { group: g, hits, cam: { dist: 8.6, ty: 1.35, pitch: .16, pmax: .7 },
      tap(i) { if (s.done || s.cut.includes(i)) return; sel = i; th.forEach((q, k) => { q.mark.material.opacity = k === i ? .9 : 0; }); api.redraw(); },
      panel: () => `<p class="say">Turn the loom with your finger. Look at every side of it.</p><div class="row"><b>Cuts left: ${op.cuts - s.cut.length}</b><button class="go" data-a="cut" ${sel < 0 ? 'disabled' : ''}>${sel < 0 ? 'Tap a thread' : 'Cut the ' + op.t[sel].c + ' thread'}</button></div>`,
      act(a) { if (a !== 'cut' || sel < 0) return; const L = left(), j = P.loom.step({ ...op, t: L }, z.guide.rules); if (L[j].i === sel) { s.cut.push(sel); drop(sel); th[sel].mark.material.opacity = 0; sel = -1; if (s.cut.length >= op.cuts) api.solve(); else api.good('The thread falls. The laws are read again from the top.'); } else api.fault('The loom hums. That was not the thread.'); api.redraw(); },
      next: () => { const L = left(), t = L[P.loom.step({ ...op, t: L }, z.guide.rules)], k = L.indexOf(t); return `Cut the ${Z.ORD[k]} thread from the lamp post, the ${t.c} one.`; },
      tick(t) { cs.forEach((c, i) => c.userData.flame.scale.setScalar(.75 + Math.sin(t * .011 + i * 2) * .08)); } };
  };
  D._h = { ic, css, token, id, TH };
})();
