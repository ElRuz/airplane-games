'use strict';
const $ = s => document.querySelector(s), main = $('#main'), dlg = $('#dlg'), tip = $('#tip'), SAMPLE = location.search.includes('sample') || window.ONLY_SAMPLE;
const NAMES = { 'elemental-duel': 'Elemental Duel', 'elemental-masters': 'Elemental Masters', 'quiet-harbour': 'Quiet Harbour', 'shelter-nine': 'Shelter Nine', 'shelter-ten': 'Shelter Ten', 'spys-ticket': "The Spy's Ticket", 'first-spark': 'First Spark', 'titan-towers': 'Titan Towers', 'shadow-courier': 'Shadow Courier', 'spell-draw': 'Spell Draw', 'arena-zero': 'Arena Zero', 'night-float': 'Night Float', twinlock: 'Twinlock', oathbound: 'Oathbound', bunker: 'The Last Door', 'escape-rooms': 'Hotel of a Hundred Locks', 'city-story': 'The City That Forgot', 'island-settlers': 'Saltwind Isle', 'number-tiles': 'Majolica', 'stone-age-tiles': 'Mammoth Valley', stonegate: 'Stonegate' };
const name = g => NAMES[g] || (g ? g.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase()) : 'Home page');
const MODE = { camp: 'Campaign', hunt: 'Hunts', two: 'Two players', versus: 'Two players, versus', tdm: 'Team match', ffa: 'Everyone for themselves', royale: 'Last one standing', night: 'Night waves', raid: 'Operation', people: 'People only', coop: 'Two against a boss', door: 'Rune doors', race: 'Rune race', duo: 'Two phones' }, modeName = m => MODE[m] || m.replace(/^./, c => c.toUpperCase());
const FEW = 10; // below this many matches a share says little, so it is greyed and never used for advice
let days = 28, D = null, metric = 'matches', sort = ['matches', -1];
// Everything from the collector goes in as text, never as markup.
const el = (tag, o = {}, ...kids) => { const e = document.createElement(tag); for (const k in o) { if (k === 'cls') e.className = o[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), o[k]); else if (o[k] === true) e.setAttribute(k, ''); else if (o[k] !== false && o[k] !== undefined && o[k] !== null) e.setAttribute(k, o[k]); } e.append(...kids.flat(Infinity).filter(x => x !== null && x !== undefined && x !== false)); return e; };
const svg = (tag, o = {}, ...kids) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in o) k.startsWith('on') ? e.addEventListener(k.slice(2), o[k]) : e.setAttribute(k, o[k]); e.append(...kids); return e; };
const n0 = n => Math.round(n || 0).toLocaleString('en-US'), pct = (a, b) => b ? Math.round(a / b * 100) : null, plural = (n, w, ws = w + (/ch$/.test(w) ? 'es' : 's')) => `${n0(n)} ${n === 1 ? w : ws}`;
const time = s => s < 60 ? `${Math.round(s || 0)} sec` : s < 5970 ? `${Math.round(s / 60)} min` : s < 36000 ? `${(s / 3600).toFixed(1)} h` : `${n0(s / 3600)} h`;
const dayOf = (d, o = { day: 'numeric', month: 'short' }) => new Date(d * 864e5).toLocaleDateString('en-US', { ...o, timeZone: 'UTC' });
const ago = t => { const m = (D.now - t) / 6e4; return m < 60 ? 'just now' : m < 1440 ? `${Math.round(m / 60)} h ago` : `${plural(Math.round(m / 1440), 'day')} ago`; };
const period = () => days ? `the last ${days} days` : 'all time';

async function api(path, body) {
  const r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}), j = await r.json().catch(() => ({ error: 'broken' }));
  if (!r.ok) throw Object.assign(new Error(j.error), { code: j.error }); return j;
}
async function load() {
  document.querySelectorAll('[data-days]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.days === days)));
  const want = days; main.setAttribute('aria-busy', 'true');
  try { const got = SAMPLE ? window.sampleStats(days) : await api(`stats?days=${days}&tz=${-new Date().getTimezoneOffset()}`); if (want !== days) return; D = got; $('#login').hidden = true; $('#app').hidden = false; draw(); }
  catch (e) {
    if (e.code === 'login' || e.code === 'setup') { $('#app').hidden = true; $('#login').hidden = false; $('#err').textContent = e.code === 'setup' ? 'The password is missing or shorter than 12 characters. In Cloudflare, open this Worker, then Settings, Variables and Secrets, and set ADMIN_PASSWORD.' : ''; if (!e.was) $('#pw').focus(); return; }
    $('#app').hidden = false; main.replaceChildren(el('section', { cls: 'empty' }, el('h2', {}, 'The numbers did not load'), el('p', {}, navigator.onLine ? 'The collector did not answer. Your counts are safe.' : 'You are offline. Connect and try again.'), el('p', {}, el('button', { cls: 'ghost', onclick: load }, 'Try again'))));
  } finally { main.removeAttribute('aria-busy'); }
}

// ---------- pieces
function change(now, was, points) {
  if (!days) return el('small', {}, D.head.first ? `since ${new Date(D.head.first).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''); if (now === null) return el('small', {}, 'Not enough plays yet');
  if (!was) return el('small', {}, was === null || !now ? '' : 'None in the period before');
  const d = points ? now - was : Math.round((now - was) / was * 100); return el('small', { cls: d > 0 ? 'up' : d < 0 ? 'down' : '' }, d === 0 ? 'Same as before' : `${d > 0 ? 'Up' : 'Down'} ${Math.abs(d)}${points ? (Math.abs(d) === 1 ? ' point' : ' points') : '%'}`);
}
const kpi = (label, value, small) => el('div', {}, el('span', {}, label), el('b', {}, value), small || '');
const share = (a, b) => b ? el('span', { cls: b < FEW ? 'few' : '', title: b < FEW ? `Only ${plural(b, 'match')}` : false }, pct(a, b) + '%', el('span', { cls: 'meter opt', 'aria-hidden': 'true' }, el('i', { style: `width:${pct(a, b)}%` }))) : el('span', { cls: 'few' }, 'None yet');
const bars = rows => { const top = Math.max(...rows.map(r => r[1]), 1), all = rows.reduce((a, r) => a + r[1], 0); return el('dl', { cls: 'hb' }, rows.map(([k, v]) => [el('dt', {}, k), el('dd', {}, el('div', { cls: 'b', style: `width:${v / top * 100}%` })), el('dd', { cls: 'v' }, `${n0(v)} (${pct(v, all)}%)`)])); };
const showTip = (e, text) => { tip.textContent = text; tip.hidden = false; const r = e.currentTarget.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = Math.max(8, r.top - 44) + 'px'; }, noTip = () => { tip.hidden = true; };

const METRIC = { matches: ['Matches', v => plural(v, 'match')], players: ['Players', v => plural(v, 'player')], secs: ['Time played', time] };
function trend() {
  const by = new Map(D.daily.map(r => [r.day, r])), first = days ? D.today - days + 1 : Math.min(D.today - 6, ...D.daily.map(r => r.day)), all = [];
  for (let d = first; d <= D.today; d++) all.push({ a: d, b: d, v: (by.get(d) || {})[metric] || 0 });
  // Long periods are added up by week. Players cannot be added up, because the same people come back, so the busiest day stands for the week.
  const week = all.length > 62; let pts = all; if (week) { pts = []; for (let i = all.length; i > 0; i -= 7) { const w = all.slice(Math.max(0, i - 7), i); pts.unshift({ a: w[0].a, b: w[w.length - 1].b, v: metric === 'players' ? Math.max(...w.map(x => x.v)) : w.reduce((s, x) => s + x.v, 0) }); } }
  const W = Math.max(300, Math.min(document.body.classList.contains('inv') ? 1106 : 720, innerWidth - 64)), H = 230, L = 44, B = 24, unit = metric === 'secs' ? 3600 : 1, max = Math.max(...pts.map(p => p.v / unit)), pow = 10 ** Math.floor(Math.log10(Math.max(max, 1) / 3 || 1)), step = Math.max(metric === 'secs' ? .1 : 1, [1, 2, 5, 10].map(k => k * pow).find(s => s * 4 >= max) || 10 * pow), lines = Math.max(1, Math.ceil(max / step)), y = v => (H - B) - v / unit / (lines * step) * (H - B - 12), bw = (W - L) / pts.length, g = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${METRIC[metric][0]} over ${period()}` });
  for (let i = 0; i <= lines; i++) { const v = i * step; g.append(svg('line', { class: 'grid', x1: L, x2: W, y1: y(v * unit), y2: y(v * unit) }), svg('text', { x: L - 8, y: y(v * unit) + 4, 'text-anchor': 'end' }, `${+v.toFixed(1)}${metric === 'secs' ? ' h' : ''}`)); }
  const every = Math.ceil(pts.length / (W < 480 ? 4 : 7));
  pts.forEach((p, i) => {
    const x = L + i * bw, w = Math.min(28, Math.max(2, bw - 2)), h = H - B - y(p.v), r = Math.min(4, w / 2, h), x0 = x + (bw - w) / 2, text = `${p.a === p.b ? dayOf(p.a, { weekday: 'short', day: 'numeric', month: 'short' }) : dayOf(p.a) + ' to ' + dayOf(p.b)}: ${week && metric === 'players' ? 'up to ' : ''}${METRIC[metric][1](p.v)}${week && metric === 'players' ? ' a day' : ''}`, on = { onpointerenter: e => showTip(e, text), onpointerleave: noTip, onfocus: e => showTip(e, text), onblur: noTip };
    g.append(svg('rect', { class: 'hit', x, y: 0, width: bw, height: H - B, tabindex: 0, role: 'img', 'aria-label': text, ...on }), svg('path', { class: 'bar', 'pointer-events': 'none', d: h > 0 ? `M${x0} ${H - B}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z` : '' }));
    if ((pts.length - 1 - i) % every === 0) g.append(svg('text', { x: Math.min(W - 18, x + bw / 2), y: H - 5, 'text-anchor': 'middle' }, dayOf(p.a)));
  });
  return el('section', {}, el('div', { cls: 'top' }, el('h2', {}, `${METRIC[metric][0]} ${week ? 'by week' : 'by day'}`), el('div', { cls: 'seg', role: 'group', 'aria-label': 'What to show' }, Object.keys(METRIC).map(k => el('button', { 'aria-pressed': String(k === metric), onclick: () => { metric = k; draw(); } }, METRIC[k][0])))), g,
    el('details', { cls: 'own' }, el('summary', {}, 'Show as a table'), el('div', { cls: 'scroll' }, el('table', {}, el('tbody', {}, pts.slice().reverse().map(p => el('tr', {}, el('td', {}, p.a === p.b ? dayOf(p.a) : `${dayOf(p.a)} to ${dayOf(p.b)}`), el('td', {}, METRIC[metric][1](p.v)))))))));
}

// Plain advice from the numbers. Nothing is said about a game with too few matches.
function advice() {
  const out = [], G = D.games, add = (h, t, g) => out.push(el('li', {}, el('button', { onclick: () => game(g) }, el('b', {}, h), el('span', {}, t)))), big = G.filter(g => g.matches >= FEW), rate = g => g.finished / g.matches;
  const bug = D.bugs.find(b => b.g); if (bug) add(`Fix first: ${name(bug.g)}`, `${bug.e}. Seen on ${plural(bug.phones, 'phone')}.`, bug.g);
  const total = big.reduce((a, g) => a + g.matches, 0), mean = total ? big.reduce((a, g) => a + g.finished, 0) / total : 0, low = big.slice().sort((a, b) => rate(a) - rate(b))[0]; if (low && rate(low) < mean - .1) add(`People leave ${name(low.g)} early`, `${pct(low.finished, low.matches)}% of matches are finished. The average is ${Math.round(mean * 100)}%.`, low.g);
  const on = Object.fromEntries(D.online.map(r => [r.g, r.n])), drop = Object.entries(D.drops.reduce((a, r) => (a[r.g] = (a[r.g] || 0) + r.n, a), {})).filter(([g, n]) => on[g] >= FEW && n / on[g] > .1).sort((a, b) => b[1] / on[b[0]] - a[1] / on[a[0]])[0]; if (drop) add(`Connections break in ${name(drop[0])}`, `${plural(drop[1], 'break')} in ${plural(on[drop[0]], 'online match', 'online matches')}.`, drop[0]);
  const back = Object.fromEntries(D.gameBack.map(r => [r.g, r.back])), love = G.filter(g => g.players >= 5 && back[g.g]).sort((a, b) => back[b.g] / b.players - back[a.g] / a.players)[0]; if (love) add(`People come back to ${name(love.g)}`, `${back[love.g]} of ${love.players} players opened it on more than one day.`, love.g);
  return el('section', { cls: 'own' }, el('div', { cls: 'top' }, el('h2', {}, 'Worth a look')), out.length ? el('ul', { cls: 'look' }, out) : el('p', { cls: 'note' }, `Nothing stands out yet. A game needs at least ${FEW} matches before its numbers can be trusted.`));
}

const COLS = [['name', 'Game', g => el('button', { cls: 'name' }, name(g.g)), g => name(g.g)], ['players', 'Players', g => n0(g.players), g => g.players], ['matches', 'Matches', g => n0(g.matches), g => g.matches], ['secs', 'Time played', g => time(g.secs), g => g.secs], ['finished', 'Finished', g => share(g.finished, g.matches), g => g.matches ? g.finished / g.matches : -1], ['len', 'Usual match', g => g.len ? time(g.len) : '', g => g.len || 0], ['back', 'Came back', g => g.players ? el('span', { cls: g.players < 5 ? 'few' : '' }, `${n0(g.back)} of ${n0(g.players)}`) : '', g => g.players ? g.back / g.players : -1], ['bad', 'Problems', g => g.bugs + g.drops ? el('span', { cls: 'tag ' + (g.bugs ? 'bad' : 'warn') }, n0(g.bugs + g.drops)) : '0', g => g.bugs + g.drops, 'own']];
function games() {
  const back = Object.fromEntries(D.gameBack.map(r => [r.g, r.back])), c = COLS.find(c => c[0] === sort[0]), rows = D.games.map(g => ({ ...g, back: back[g.g] || 0 })).sort((a, b) => { const x = c[3](a), y = c[3](b); return (x > y ? 1 : x < y ? -1 : 0) * sort[1]; });
  return el('section', { cls: 'full' }, el('div', { cls: 'top' }, el('h2', {}, 'Games'), el('button', { cls: 'ghost own', onclick: csv }, 'Download for Excel')), el('div', { cls: 'scroll' }, el('table', {}, el('thead', {}, el('tr', {}, COLS.map(c => el('th', { cls: c[4] || '' }, el('button', { 'aria-sort': c[0] === sort[0] ? (sort[1] < 0 ? 'descending' : 'ascending') : false, onclick: () => { sort = [c[0], c[0] === sort[0] ? -sort[1] : c[0] === 'name' ? 1 : -1]; draw(); } }, c[1] + (c[0] === sort[0] ? (sort[1] < 0 ? ' ↓' : ' ↑') : '')))))),
    el('tbody', {}, rows.map(g => el('tr', { cls: 'go', onclick: () => game(g.g) }, COLS.map(c => el('td', { cls: c[4] || '' }, c[2](g)))))))), el('p', { cls: 'note own' }, 'Tap a game for its details. Grey numbers come from too few matches to trust.'));
}
function csv() {
  const back = Object.fromEntries(D.gameBack.map(r => [r.g, r.back])), rows = [['Game', 'Players', 'Matches', 'Finished', 'Hours played', 'Usual match, minutes', 'Came back', 'Errors', 'Connection problems'], ...D.games.map(g => [name(g.g), g.players, g.matches, g.finished, (g.secs / 3600).toFixed(2), g.len ? (g.len / 60).toFixed(1) : '', back[g.g] || 0, g.bugs, g.drops])];
  const a = el('a', { download: `plane-games-${days ? days + '-days' : 'all-time'}.csv`, href: URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""').replace(/^[=+@-]/, "'$&")}"`).join(',')).join('\r\n')], { type: 'text/csv' })) }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const sizes = list => { const b = { '1 player': 0, '2 players': 0, '3 or 4': 0, '5 to 8': 0, '9 or more': 0 }; for (const r of list) b[r.p <= 1 ? '1 player' : r.p === 2 ? '2 players' : r.p <= 4 ? '3 or 4' : r.p <= 8 ? '5 to 8' : '9 or more'] += r.n; return Object.entries(b); };
const links = list => { const b = { 'One device': 0, 'Side by side': 0, 'Over the internet': 0 }; for (const r of list) if (r.p > 1) b[r.l === 'net' ? 'Over the internet' : r.l === 'near' ? 'Side by side' : 'One device'] += r.n; return Object.entries(b); };
const some = (rows, none) => rows.some(r => r[1]) ? bars(rows) : el('p', { cls: 'note' }, none);
function groups() { return el('section', {}, el('div', { cls: 'top' }, el('h2', {}, 'Playing together')), el('h3', {}, 'People in a match'), some(sizes(D.groups), 'No matches yet.'), el('h3', {}, 'How groups play'), some(links(D.groups), 'No group matches yet.')); }
function devices() {
  const e = D.extra, line = (a, b, t) => el('p', { cls: 'note' }, `${pct(a, b) || 0}% ${t}`);
  return el('section', {}, el('div', { cls: 'top' }, el('h2', {}, 'Devices')), el('h3', {}, 'What people play on'), some(D.devs.map(r => [r.dev || 'Other', r.n]), 'No devices yet.'), line(e.inst, e.n, 'have the app on their Home Screen'), line(e.ru, e.n, 'use it in Russian'), e.off === null ? '' : line(e.off, 1, 'of matches were played with no internet'));
}
const DROP = { lost: 'The connection broke during a match', never: 'Two phones could not connect' };
const probRows = (bugs, drops, short) => el('div', { cls: 'scroll' }, el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, 'Problem'), short ? '' : el('th', { cls: 'l' }, 'Game'), el('th', {}, 'Times'), el('th', {}, 'Phones'), el('th', { cls: 'l' }, 'Seen on'), el('th', {}, 'Last'))), el('tbody', {}, [...bugs.map(b => ({ ...b, h: b.e, more: [b.f, b.vers && 'version ' + b.vers.split(',').filter(Boolean).join(', ')].filter(Boolean).join(', '), tag: 'bad', kind: 'Error' })), ...drops.map(b => ({ ...b, h: DROP[b.m] || b.m, more: '', tag: 'warn', kind: 'Connection' }))].map(b => el('tr', {}, el('td', { cls: 'wrap' }, el('span', { cls: 'tag ' + b.tag }, b.kind), ' ', b.h, b.more ? el('div', { cls: 'few' }, b.more) : ''), short ? '' : el('td', { cls: 'l' }, name(b.g)), el('td', {}, n0(b.n)), el('td', {}, n0(b.phones)), el('td', { cls: 'l' }, (b.devs || '').split(',').join(', ')), el('td', {}, ago(b.last)))))));
function problems() { return el('section', { cls: 'full own' }, el('div', { cls: 'top' }, el('h2', {}, 'Problems')), D.bugs.length + D.drops.length ? probRows(D.bugs, D.drops) : el('p', { cls: 'note' }, `No errors or broken connections in ${period()}.`)); }
function phones() {
  return el('section', { cls: 'full own' }, el('div', { cls: 'top' }, el('h2', {}, 'Phones')), el('p', { cls: 'note', style: 'margin:0 0 14px' }, 'Leave out your own test phones, so the numbers show real players. To find a phone\'s code, open My results in Plane Games on that phone.'), el('div', { cls: 'scroll' }, el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, 'Code'), el('th', { cls: 'l' }, 'Device'), el('th', {}, 'Matches'), el('th', { cls: 'opt' }, 'Version'), el('th', { cls: 'opt' }, 'Last seen'), el('th', {}, ''))),
    el('tbody', {}, D.phones.map(p => el('tr', { cls: p.skip ? 'skip' : '' }, el('td', {}, p.who.slice(0, 5).toUpperCase()), el('td', { cls: 'l' }, p.dev || 'Other'), el('td', {}, n0(p.matches)), el('td', { cls: 'opt' }, p.v || ''), el('td', { cls: 'opt' }, ago(p.last)), el('td', {}, el('button', { cls: 'hide', onclick: async e => { if (SAMPLE) { p.skip = p.skip ? 0 : 1; return draw(); } e.target.disabled = true; try { await api('skip', { who: p.who, skip: !p.skip }); await load(); } catch (x) { e.target.disabled = false; e.target.textContent = 'Try again'; } } }, p.skip ? 'Count it again' : 'Leave out'))))))));
}

function game(g) {
  const r = D.games.find(x => x.g === g); if (!r) return; const of = k => D[k].filter(x => x.g === g), back = (of('gameBack')[0] || {}).back || 0, modes = of('modes').filter(m => m.m), stages = of('stages'), q = of('quits'), lab = ['Under 1 minute', '1 to 5 minutes', '5 to 15 minutes', 'Later'];
  dlg.replaceChildren(el('div', {}, el('div', { cls: 'top' }, el('h2', { id: 'dh', style: 'font-size:22px' }, name(g)), el('button', { cls: 'ghost', onclick: () => dlg.close() }, 'Close')), el('p', { cls: 'note', style: 'margin:0' }, period().replace(/^./, c => c.toUpperCase())),
    el('div', { cls: 'kpi' }, kpi('Players', n0(r.players)), kpi('Matches', n0(r.matches)), kpi('Finished', r.matches ? pct(r.finished, r.matches) + '%' : 'None'), kpi('Time played', time(r.secs))),
    el('p', { cls: 'note' }, [`${n0(back)} of ${plural(r.players, 'player')} came back on another day.`, r.len ? `A finished match takes about ${time(r.len)}.` : '', r.wins + r.losses ? `Playing alone, people win ${pct(r.wins, r.wins + r.losses)}% of the time.` : ''].filter(Boolean).join(' ')),
    modes.length ? [el('h3', {}, 'What they play'), bars(modes.slice(0, 10).map(m => [modeName(m.m), m.n]))] : '',
    q.length ? [el('h3', {}, 'When people stop without finishing'), bars(lab.map((l, i) => [l, (q.find(x => x.b === i) || {}).n || 0]))] : '', stages.length ? [el('h3', {}, 'Where they stop'), bars(stages.slice(0, 8).map(s => [s.q.replace(/^./, c => c.toUpperCase()), s.n]))] : '',
    of('groups').length ? [el('h3', {}, 'People in a match'), bars(sizes(of('groups')).filter(x => x[1]))] : '', of('bugs').length + of('drops').length ? [el('h3', {}, 'Problems'), probRows(of('bugs'), of('drops'), true)] : ''));
  dlg.showModal(); dlg.scrollTop = 0;
}

function draw() {
  noTip(); const h = D.head, p = D.prev, b = D.back, bp = D.backPrev, inv = document.body.classList.contains('inv');
  $('#title').textContent = inv ? 'Plane Games' : 'Plane Games numbers'; $('#sub').textContent = inv ? `How people play, ${period()}` : `${period().replace(/^./, c => c.toUpperCase())}${D.hidden.n ? `, without ${plural(D.hidden.n, 'phone')} you left out` : ''}`;
  const badge = SAMPLE ? el('div', { cls: 'badge' }, 'Sample data. These are not real players.') : '';
  if (!h.players && !D.phones.length) return main.replaceChildren(badge, el('section', { cls: 'empty' }, el('h2', {}, 'No plays yet'), el('p', {}, 'Counts arrive when a phone with the new version is online. Open Plane Games on your iPhone, play a match, and load this page again.')));
  main.replaceChildren(badge, el('div', { cls: 'kpi' }, kpi('Players', n0(h.players), change(h.players, p.players)), kpi('Matches', n0(h.matches), change(h.matches, p.matches)), kpi('Time played', time(h.secs), change(h.secs, p.secs)), kpi('Came back', b.n ? pct(b.back, b.n) + '%' : 'None', days ? change(pct(b.back, b.n), pct(bp.back, bp.n), true) : el('small', {}, 'on another day')), kpi('Finished', h.matches ? pct(h.finished, h.matches) + '%' : 'None', change(pct(h.finished, h.matches), pct(p.finished, p.matches), true))),
    el('div', { cls: 'cols lead' }, trend(), advice()), games(), el('div', { cls: 'cols even' }, groups(), devices()), problems(), phones(),
    el('p', { cls: 'note' }, 'A player is one device. Somebody who uses two devices counts twice, and several people on one phone count once. Came back means the same device opened a game on two or more days. Devices that are offline are counted once they are online again.'));
}

document.querySelectorAll('[data-days]').forEach(b => b.addEventListener('click', () => { days = +b.dataset.days; load(); }));
$('#inv').onclick = () => { const on = document.body.classList.toggle('inv'); $('#inv').setAttribute('aria-pressed', String(on)); $('#print').hidden = !on; $('#out').hidden = on || SAMPLE; draw(); };
$('#print').onclick = () => print(); $('#out').hidden = !!SAMPLE; $('#out').onclick = async () => { await api('logout', {}).catch(() => {}); location.reload(); };
dlg.addEventListener('click', e => { if (e.target === dlg && e.clientX < dlg.getBoundingClientRect().left) dlg.close(); });
$('#login').addEventListener('submit', async e => { e.preventDefault(); $('#err').textContent = ''; try { await api('login', { password: $('#pw').value }); $('#pw').value = ''; load(); } catch (x) { $('#err').textContent = { wrong: 'That password is not right.', wait: 'Too many tries. Wait 15 minutes.', setup: 'The password is missing or shorter than 12 characters. Set ADMIN_PASSWORD in Cloudflare.' }[x.code] || 'That did not work. Check your connection and try again.'; } });
let wide = innerWidth; addEventListener('resize', () => { if (D && Math.abs(innerWidth - wide) > 20) { wide = innerWidth; draw(); } }); addEventListener('scroll', noTip, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && D && !SAMPLE && Date.now() - D.now > 300000 && !dlg.open) load(); });
load();
