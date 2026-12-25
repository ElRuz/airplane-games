// Twinlock devices: the thing in the middle of the room that you turn and work with your hands.
// Each builder returns { group, hits, tap(id), panel(), act(name, value), tick(), cam }. `s` is the saved state of this lock.
(function () {
  'use strict';
  const TL = window.TL, L = TL.L, N = TL.N, S = TL.Stage, T = S.T, Z = TL.Puzzles, P = Z.P, D = TL.Dev = {};
  const ic = TL.ic = (n, s) => `<svg class="ic" viewBox="0 0 512 512" width="${s || 28}" height="${s || 28}"><path d="${TL.ICON[n]}" fill="currentColor"/></svg>`;
  TL.ICON.echo = TL.ICON.masks;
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
      panel: () => { const q = left(); return `<p class="say">${TL.T(TL.INFO.loom.own)}</p>${api.l ? `<p class="note">${L('Turn it with your finger. On the back there is an animal and some candles. Tell your partner about them too.', 'Поверни пальцем. Сзади есть животное и свечи. Расскажи напарнику и о них.')}</p>` : ''}<div class="threads">${q.map((t, k) => `<button data-a="th" data-v="${t.i}" class="${sel === t.i ? 'sel' : ''}"><b>${k + 1}</b><i style="--c:${TL.COLS[t.c]}"></i><small>${TL.ru ? { red: 'красная', gold: 'жёлтая', blue: 'синяя', white: 'белая', green: 'зелёная' }[t.c] : N(t.c)}</small><small>${t.k === 'plain' ? '&nbsp;' : N(t.k)}</small></button>`).join('')}</div><div class="row"><b>${L('Cuts left:', 'Осталось разрезов:')} ${op.cuts - s.cut.length}</b><button class="go" data-a="cut" ${sel < 0 ? 'disabled' : ''}>${sel < 0 ? L('Tap a thread', 'Нажми на нить') : L('Cut thread ', 'Режь нить ') + (q.findIndex((x) => x.i === sel) + 1)}</button></div>`; },
      act(a, v) { if (a === 'th') return this.tap(+v); if (a !== 'cut' || sel < 0) return; const q = left(), j = P.loom.step({ ...op, t: q }, z.guide.rules); if (q[j].i === sel) { s.cut.push(sel); drop(sel); th[sel].mark.material.opacity = 0; sel = -1; if (s.cut.length >= op.cuts) api.solve(); else api.good(L('Right! The threads have new numbers. Start again from rule 1.', 'Верно! У нитей новые номера. Начните снова с правила 1.')); } else api.fault(L('Wrong thread. Check the rules again.', 'Не та нить. Проверьте правила ещё раз.')); api.redraw(); },
      next: () => { const q = left(), k = P.loom.step({ ...op, t: q }, z.guide.rules); return L(`Cut thread ${k + 1}.`, `Режь нить ${k + 1}.`); },
      tick(t) { cs.forEach((c, i) => c.userData.flame.scale.setScalar(.75 + Math.sin(t * .011 + i * 2) * .08)); } };
  };
  // The practice lock: four gems, one tap.
  D.gem = (z, s, api) => {
    const op = z.op, g = new T.Group(), hits = [], sol = P.gem.solve(op, z.guide)[0]; g.add(S.mesh(S.slab(3, .3, 1.1, .06), S.m.dark, 0, .15, -.1));
    const HX = { red: 0xe03a2a, blue: 0x2f6bea, gold: 0xf2b81c, green: 0x2fa84c };
    op.g.forEach((q, i) => { const o = id(new T.Group(), i); o.add(S.mesh(S.lathe([[0, 0], [.3, 0], [.3, .1], [.18, .2], [.18, .5], [.3, .62], [.3, .7], [0, .7]], 24), S.m.stone)); const m = S.mesh(new T.OctahedronGeometry(.42, 0), new T.MeshStandardMaterial({ color: HX[q.c], emissive: HX[q.c], emissiveIntensity: .45, roughness: .12, metalness: .2 }), 0, 1.22, 0); m.scale.y = 1.25; const gl = S.glow(HX[q.c], 1.3, .4); gl.position.y = 1.22; const pl = S.mesh(S.slab(.56, .56, .08, .03), S.solid(0xfff2d4, .8), 0, .38, .3); const d = S.decal(S.iconTex(q.s, '#3a1408'), .44, .44); d.position.set(0, .38, .35); o.add(m, gl, pl, d); o.userData.m = m; o.position.set((i - 1.5) * .74, .3, Math.abs(i - 1.5) * -.12); g.add(o); hits.push(o); });
    return { group: g, hits, cam: { dist: 9.2, ty: 1.15, pitch: .18, lim: .6, pmax: .6 }, sol,
      tap(i) { if (s.done) return; if (i === sol) { S.to(hits[i].position, 'y', .75, 500); S.burst(HX[op.g[i].c], 1.5); api.solve(); } else api.fault(L('Not this gem. Ask your partner again.', 'Не этот камень. Спроси напарника ещё раз.')); api.redraw(); },
      panel: () => `<p class="say">${TL.T(TL.INFO.gem.own)}</p><p class="note">${L('Your partner will ask you a question. Answer, and then tap the gem they name.', 'Напарник задаст тебе вопрос. Ответь, а потом нажми камень, который он назовёт.')}</p>`,
      next: () => L(`Tap the ${N(op.g[sol].c)} gem.`, `Нажми камень ${TL.colOf(op.g[sol].c)}.`), tick(t) { hits.forEach((o, i) => { o.userData.m.rotation.y = t * .0008 + i; }); } };
  };
  D._h = { ic, css, token, id, TH };
})();
