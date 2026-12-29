'use strict';
// Computer players. They decide from what everyone at the table can see: opponents' hands are judged by `est`, the running count a careful player keeps, never by the real cards.
(function (root) {
  const E = typeof module !== 'undefined' ? require('./engine.js') : root.E, { COST, LIMIT, hexes, corners, edges, pips, sum, zero, has } = E;
  const W = [1, 1.05, .85, 1.1, 1.1], add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), clamp = a => a.map(v => Math.max(0, v));
  const noise = L => L === 'easy' ? .55 + Math.random() * .9 : .97 + Math.random() * .06;

  function income(S, p) { const inc = zero(), P = S.players[p]; hexes.forEach((h, i) => { const r = E.LAND[S.land[i]]; if (r === undefined) return; const m = h.c.reduce((n, c) => n + (P.villages.includes(c) ? 1 : P.towns.includes(c) ? 2 : 0), 0); inc[r] += m * pips(S.num[i]) / 36 * (i === S.robber ? .5 : 1); }); return inc; }
  // how good a corner is to live on, given what already comes in
  function cornerValue(S, c, inc, setup) {
    let v = 0; const seen = new Set(), nums = new Set();
    corners[c].h.forEach(h => { const r = E.LAND[S.land[h]]; if (r === undefined) return; const n = pips(S.num[h]); v += n * W[r] * (inc[r] < .04 ? 1.45 : inc[r] < .12 ? 1.15 : .9); if (!seen.has(r)) v += 1; seen.add(r); if (!nums.has(n)) v += .3; nums.add(n); });
    E.PORT_AT.forEach((e, i) => { if (edges[e].a !== c && edges[e].b !== c) return; const t = S.ports[i]; v += t < 0 ? 1.6 : inc[t] > .14 ? 3.5 : .8; }); return v * (setup ? 1 : .9);
  }
  // rolls needed until `cost` can be paid, trading what is left over with the bank
  function eta(hand, cost, inc, rate) {
    for (let t = 0; t <= 60; t += t < 8 ? 1 : 3) { let need = 0, spare = 0; for (let r = 0; r < 5; r++) { const d = hand[r] + inc[r] * t - cost[r]; if (d < -.001) need -= d; else spare += t ? d / rate[r] * .9 : Math.floor(d / rate[r]); } if (need <= spare + .001) return t; } return 70;
  }
  function goals(S, p) {
    const P = S.players[p], inc = income(S, p), out = [], pts = E.points(S, p);
    if (P.villages.length < LIMIT.village) { // walk outwards over free edges, at most three roads
      const start = new Set(); P.roads.forEach(e => [edges[e].a, edges[e].b].forEach(c => { const o = E.owner(S, c); if (o < 0 || o === p) start.add(c); })); P.villages.concat(P.towns).forEach(c => start.add(c));
      const dist = new Map([...start].map(c => [c, []])); let q = [...start]; for (let d = 0; d <= 3; d++) { const nx = []; for (const c of q) { if (E.farEnough(S, c)) { const path = dist.get(c); if (P.roads.length + path.length <= LIMIT.road) out.push({ k: 'village', c, path, cost: add(COST.village, COST.road, path.length), v: 1.1 + cornerValue(S, c, inc) / 14 - path.length * .12 }); } if (d === 3 || E.owner(S, c) >= 0 && E.owner(S, c) !== p) continue; for (const e of corners[c].e) { if (E.roadOwner(S, e) >= 0) continue; const n = edges[e].a === c ? edges[e].b : edges[e].a; if (!dist.has(n)) { dist.set(n, dist.get(c).concat(e)); nx.push(n); } } } q = nx; }
    }
    if (P.towns.length < LIMIT.town) P.villages.forEach(c => out.push({ k: 'town', c, path: [], cost: COST.town, v: 1.15 + cornerValue(S, c, inc) / 16 }));
    const lead = S.bigGuard < 0 ? 2 : S.players[S.bigGuard].guards, gap = lead + 1 - P.guards - P.cards.filter(c => c.k === 'guard').length;
    if (S.deck.length) out.push({ k: 'card', path: [], cost: COST.card, v: .75 + (S.bigGuard !== p && gap > 0 && gap <= 2 ? .4 / gap : 0) + (pts >= E.goalOf(S) - 2 ? .3 : 0) });
    if (S.longRoad !== p) { const goal = Math.max(5, ...S.players.map((Q, i) => i === p ? 0 : Q.roadLen + 1)), k = goal - P.roadLen; if (k > 0 && k <= 3 && P.roads.length + k <= LIMIT.road) { const e = longer(S, p); if (e >= 0) out.push({ k: 'line', path: [e], cost: COST.road.map(v => v * k), v: 1.5 + (pts >= E.goalOf(S) - 3 ? .8 : 0) - k * .1 }); } }
    return out;
  }
  function longer(S, p) { const P = S.players[p]; let best = -1, b = P.roadLen; for (const e of E.roadSpots(S, p)) { P.roads.push(e); const n = E.roadLength(S, p); P.roads.pop(); if (n > b) { b = n; best = e; } } return best; }
  const rank = (S, p, hand, G, inc, rate) => { let m = 0; for (const g of G) { g.t = eta(hand, g.cost, inc, rate); g.s = g.v / (g.t + 3); if (g.s > m) m = g.s; } return m; };
  function useOf(S, p) { const G = goals(S, p), inc = income(S, p).map(v => v), rate = E.rates(S, p); return hand => rank(S, p, hand, G, inc, rate) + .004 * Math.min(8, sum(hand)); }

  function setupCorner(S, p, L) { const inc = income(S, p); let best = -1, b = -1; for (const c of E.setupSpots(S)) { const v = cornerValue(S, c, inc, true) * noise(L); if (v > b) { b = v; best = c; } } return best; }
  function setupRoad(S, p) { const c = S.last, inc = income(S, p); let best = -1, b = -1; for (const e of corners[c].e) { if (E.roadOwner(S, e) >= 0) continue; const n = edges[e].a === c ? edges[e].b : edges[e].a; let v = .1; corners[n].n.forEach(m => { if (m !== c && E.farEnough(S, m)) v = Math.max(v, cornerValue(S, m, inc)); }); if (v > b) { b = v; best = e; } } return best; }
  function discard(S, p) { const h = S.players[p].res.slice(), out = zero(), use = useOf(S, p); for (let k = S.owe[p]; k > 0; k--) { let best = -1, b = -1; for (let r = 0; r < 5; r++) if (h[r]) { h[r]--; const u = use(h) + h[r] * .0005; h[r]++; if (u > b) { b = u; best = r; } } h[best]--; out[best]++; } return out; }
  function robberHex(S, p, L) {
    let best = -1, b = -1e9; hexes.forEach((h, i) => { if (i === S.robber) return; let v = S.land[i] === 'desert' ? 0 : .1, take = 0; h.c.forEach(c => { const o = E.owner(S, c); if (o < 0) return; const m = S.players[o].towns.includes(c) ? 2 : 1, n = pips(S.num[i]) * m; if (o === p) v -= n * 3; else { v += n * (.6 + E.openPoints(S, o) / 8 + (E.openPoints(S, o) >= E.goalOf(S) - 2 ? .8 : 0)); if (sum(S.players[o].res)) take = 2; } }); v = (v + take) * (v > 0 ? noise(L) : 1); if (v > b) { b = v; best = i; } }); return best;
  }
  const victim = S => E.victims(S).map(o => [o, E.openPoints(S, o) + Math.min(4, sum(S.players[o].res)) * .8 + (sum(S.players[o].res) ? 5 : 0)]).sort((a, b) => b[1] - a[1])[0][0];
  const guardUseful = (S, p) => { const P = S.players[p]; if (!E.playable(S, 'guard')) return false; if (hexes[S.robber].c.some(c => E.owner(S, c) === p)) return true; const lead = S.bigGuard < 0 ? 2 : S.players[S.bigGuard].guards; return S.bigGuard !== p && P.guards + P.cards.filter(c => c.k === 'guard').length > lead || S.players.some((Q, i) => i !== p && E.openPoints(S, i) >= E.goalOf(S) - 3); };

  // The next thing the current computer player does. mem lasts one turn and remembers refused offers. May return { t: 'offer', give, get }: ask the table.
  function decide(S, mem, L = 'normal') {
    const p = S.cur, P = S.players[p], ph = S.phase;
    if (/^village/.test(ph)) return { t: 'setVillage', c: setupCorner(S, p, L) }; if (/^road[12]$/.test(ph)) return { t: 'setRoad', e: setupRoad(S, p) };
    if (ph === 'robber') return { t: 'robber', h: robberHex(S, p, L) }; if (ph === 'steal') return { t: 'steal', from: victim(S) };
    if (ph === 'pre') return guardUseful(S, p) ? { t: 'play', k: 'guard' } : { t: 'roll' };
    if (ph === 'roads') { const G = goals(S, p).filter(g => g.path.length && g.k !== 'card').sort((a, b) => b.v - a.v); const e = G.length ? G[0].path[0] : E.roadSpots(S, p)[0]; return { t: 'road', e }; }
    if (ph !== 'main') return null;
    const G = goals(S, p), inc = income(S, p), rate = E.rates(S, p); rank(S, p, P.res, G, inc, rate); G.forEach(g => { g.s *= noise(L); }); G.sort((a, b) => b.s - a.s); const best = G[0]; if (!best) return { t: 'end' };
    if (guardUseful(S, p)) return { t: 'play', k: 'guard' };
    const lack = g => clamp(add(g.cost, P.res, -1)), miss = lack(best), short = sum(miss);
    if (short && short <= 2 && E.playable(S, 'harvest')) { const res = []; miss.forEach((n, r) => { while (n-- > 0) res.push(r); }); while (res.length < 2) res.push(P.res[4] <= P.res[3] ? 4 : 3); const w = zero(); res.forEach(r => w[r]++); if (has(S.bank, w)) return { t: 'play', k: 'harvest', res }; }
    if (E.playable(S, 'market')) { const tot = zero(); S.players.forEach((Q, i) => { if (i !== p) Q.est.forEach((n, r) => { tot[r] += n; }); }); let r = 0; tot.forEach((n, i) => { if (n * (miss[i] ? 1.5 : 1) > tot[r] * (miss[r] ? 1.5 : 1)) r = i; }); if (tot[r] >= 3.2 || miss[r] && tot[r] >= miss[r] && short === miss[r] && tot[r] > 1.5) return { t: 'play', k: 'market', r }; }
    if (E.playable(S, 'roads') && G.some(g => g.k === 'line' && sum(g.cost) <= 4 || g.k === 'village' && g.path.length)) return { t: 'play', k: 'roads' };
    const doIt = g => { if (g.path.length) return has(P.res, COST.road) && !E.blocked(S, 'road') ? { t: 'road', e: g.path[0] } : null; if (g.k === 'card') return E.blocked(S, 'card') ? null : { t: 'buy' }; return E.blocked(S, g.k) ? null : { t: g.k, c: g.c }; };
    if (!short || best.path.length && best.t <= 6) { const a = doIt(best); if (a) return a; }
    if (best.t === 0 && short) for (let give = 0; give < 5; give++) if (P.res[give] - best.cost[give] >= rate[give]) { const get = miss.findIndex((n, r) => n > 0 && S.bank[r] > 0); if (get >= 0) return { t: 'bank', give, get }; }
    // ask the others for a card, offering what this player needs least
    if (short && !mem.noTrade && (mem.asked || 0) < 2) {
      const use = useOf(S, p), now = use(P.res); let top = null, ts = now * 1.06; mem.no = mem.no || {};
      for (let get = 0; get < 5; get++) if (miss[get] && S.players.some((Q, i) => i !== p && Q.est[get] >= .75)) for (let give = 0; give < 5; give++) for (const n of [1, 2]) { if (give === get || P.res[give] < n || n === 2 && P.res[give] - best.cost[give] < 2 || mem.no[give + '' + n + get]) continue; const h = P.res.slice(); h[give] -= n; h[get]++; const u = use(h) * (n === 1 ? 1 : .97); if (u > ts) { ts = u; top = [give, n, get]; } }
      if (top) { mem.no[top.join('')] = 1; mem.asked = (mem.asked || 0) + 1; const give = zero(), get = zero(); give[top[0]] = top[1]; get[top[2]] = 1; return { t: 'offer', give, get }; }
    }
    // otherwise spend on something else that is ready, if it is nearly as good or the hand is getting risky
    const risky = sum(P.res) > 7; for (const g of G.slice(1)) { if (sum(lack(g)) && !g.path.length) continue; if (g.s < best.s * (risky ? .25 : .72)) continue; const a = doIt(g); if (a) return a; }
    if (risky) for (let give = 0; give < 5; give++) if (P.res[give] - best.cost[give] >= rate[give]) { const get = miss.findIndex((n, r) => n > 0 && S.bank[r] > 0); if (get >= 0) return { t: 'bank', give, get }; }
    return { t: 'end' };
  }
  // Building between turns: what computer player p would build now with the cards in hand, or null. The state is only looked at, S.cur and S.phase are put back
  function special(S, p) {
    const c = S.cur, ph = S.phase, P = S.players[p]; S.cur = p; S.phase = 'special';
    try {
      const G = goals(S, p).filter(g => g.k !== 'line' && has(P.res, g.cost)).sort((a, b) => b.v - a.v), g = G.find(x => x.k !== 'card') || (sum(P.res) > 6 ? G[0] : null); if (!g) return null;
      const a = g.path.length ? { t: 'road', e: g.path[0] } : g.k === 'card' ? { t: 'buy' } : { t: g.k, c: g.c }; return E.blocked(S, a.t === 'buy' ? 'card' : a.t) ? null : a;
    } finally { S.cur = c; S.phase = ph; }
  }
  // Would computer player q take this? The player on turn gives `give` and wants `get`.
  function accepts(S, q, give, get, L = 'normal') {
    const Q = S.players[q]; if (!has(Q.res, get)) return false; const pts = E.openPoints(S, S.cur); if (pts >= E.goalOf(S) - 2) return false;
    const use = useOf(S, q), a = use(Q.res), b = use(add(add(Q.res, get, -1), give)); return b > a * (L === 'easy' ? 1 : pts >= E.goalOf(S) - 3 ? 1.25 : 1.04) + (sum(give) < sum(get) ? .01 : 0);
  }
  // A better price this player would say yes to, or null
  function counter(S, q, give, get, L) {
    const P = S.players[S.cur]; for (let r = 0; r < 5; r++) { if (get[r] || P.est[r] < give[r] + .8) continue; const g = give.slice(); g[r]++; if (accepts(S, q, g, get, L)) return { give: g, get }; }
    if (sum(give) === 1 && has(S.players[q].res, get)) for (let r = 0; r < 5; r++) { if (get[r] || give[r] || P.est[r] < .8) continue; const g = zero(); g[r] = 1; if (accepts(S, q, g, get, L)) return { give: g, get }; } return null;
  }
  const AI = { decide, special, accepts, counter, discard, setupCorner, setupRoad, robberHex, income, cornerValue };
  if (typeof module !== 'undefined') module.exports = AI; else root.AI = AI;
})(typeof window === 'undefined' ? globalThis : window);
