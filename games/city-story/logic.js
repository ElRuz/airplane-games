'use strict';
// Story rules with no drawing: which row of a spot applies, what it does, and what a stuck player could do next.
const KEY = 'city-story.save', VER = 1;
const fresh = () => ({ v: VER, ch: 1, place: null, pos: null, f: {}, it: [], notes: {}, sp: 0, sparks: 0, motes: {}, done: {}, tiles: {}, ends: {}, solved: 0, hints: 0, box: {}, own: { coat: { teal: 1 }, cat: { ginger: 1 }, lan: { gold: 1 } }, use: { coat: 'teal', cat: 'ginger', lan: 'gold' }, opt: { music: 1, sfx: 1, dots: 1, dist: 16, big: 0 }, duo: 0, open: {}, half: {}, seen: {}, race: [0, 0], intro: 0, book: {} });
const MADE = CH.length - 1; // districts finished so far
let G = fresh();
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v) { const d = fresh(); G = { ...d, ...s, opt: { ...d.opt, ...s.opt }, own: { ...d.own, ...s.own }, use: { ...d.use, ...s.use } }; } } catch (e) { } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) { } };
const has = w => w[0] === '@' ? G.it.includes(w.slice(1)) : !!G.f[w];
const cond = s => !s || s.split(' ').every(w => w[0] === '!' ? !has(w.slice(1)) : has(w));
const rowOf = sp => cond(sp.if) ? sp.r.findIndex(r => cond(r.if)) : -1;
const spots = pl => PLACE[pl].spots.map(s => [s, rowOf(s)]).filter(a => a[1] >= 0).map(([s, i]) => ({ s, row: s.r[i], i }));
const addNote = n => { for (const x of [].concat(n)) if (!G.notes[x]) G.notes[x] = Date.now(); };
// Everything a row or a solved puzzle changes. Returns the new items and papers so the screen can show them.
function apply(r) { const o = { items: [], notes: [] }; if (r.use) for (const u of r.use.split(' ')) G.it = G.it.filter(x => x !== u); if (r.set) for (const f of r.set.split(' ')) f[0] === '-' ? delete G.f[f.slice(1)] : G.f[f] = 1; if (r.get) for (const g of r.get.split(' ')) if (!G.it.includes(g)) { G.it.push(g); o.items.push(g); } if (r.note) for (const n of [].concat(r.note)) { if (!G.notes[n]) o.notes.push(n); addNote(n); } return o; }
const puzReady = id => !(PZ[id].clue || []).some(n => !G.notes[n]);
const solved = id => !!G.f['p_' + id];
const chOf = pl => PLACE[pl].ch;
const dataOf = id => { const z = PZ[id]; if (!z.data) z.data = { ...(z.g ? K[z.k].gen(RNG(z.g[1]), z.g[0]) : {}), ...(z.d || {}) }; return z.data; };
// The nearest thing that moves the story on: used by the cat's advice and by the test that plays the whole story.
function nextStep(from, sides) {
  const seen = { [from]: [] }, q = [from]; let later = null;
  while (q.length) {
    const p = q.shift(), L = spots(p);
    for (const { s, row, i } of L) { const id = s.id; if (row.seek) continue; const z = row.puz && !solved(row.puz) ? row.puz : null; if (z && (!PZ[z].side || sides)) { const ok = puzReady(z) || (PZ[z].clue || []).every(n => G.notes[n] || [].concat(row.note || []).includes(n)); if (ok) return { place: p, spot: s, row, puz: z, path: seen[p] }; continue; } if (!row.puz && !row.go && (row.end || row.get || row.use || row.note && [].concat(row.note).some(n => !G.notes[n]) || row.set && row.set.split(' ').some(f => !G.f[f]))) return { place: p, spot: s, row, path: seen[p] }; }
    for (const { s, row } of L) if (row.go && !seen[row.go[0]]) { seen[row.go[0]] = [...seen[p], [p, s.id]]; q.push(row.go[0]); }
  }
  return later;
}
const chapterReset = c => { for (const k in G.f) { const m = k.match(/^p_s?(\d)/); if (m && +m[1] === c) delete G.f[k]; } for (const p in PLACE) if (PLACE[p].ch === c) for (const s of PLACE[p].spots) for (const r of [s, ...s.r]) if (r.set) r.set.split(' ').forEach(f => delete G.f[f]); for (const z in PZ) if (/^s?\d/.test(z) && +z.match(/\d/)[0] === c) { if (PZ[z].set) PZ[z].set.split(' ').forEach(f => delete G.f[f]); delete G.half[z]; } delete G.f['lamp' + c]; for (const n in NOTE) if (+n[1] === c) delete G.notes[n]; G.it = []; };
const count = { motes: () => Object.keys(G.motes).length, moteMax: () => Object.values(PLACE).reduce((a, p) => a + p.motes.length, 0), puz: () => Object.keys(PZ).filter(id => G.book[id]).length, puzMax: () => Object.keys(PZ).length, tiles: () => Object.keys(G.tiles).length };
