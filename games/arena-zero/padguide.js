'use strict';
// Controller guide shared by every game that reads a controller. Source: games-src/shared/padguide.js; each build gets a copy.
// PadGuide.setup({ game, host, inset, rot, theme, pages, who }) once, then PadGuide.open(). While PadGuide.busy() is true the game must ignore controllers.
// A row is [keys, action, note]. In keys: X O S T L1 R1 L2 R2 L3 R3 LS RS DP DU DD DL DR OP CR are drawn as buttons, '>' means "then", anything else is plain text (_ for a space).
const PadGuide = (() => {
  const IDX = ['X', 'O', 'S', 'T', 'L1', 'R1', 'L2', 'R2', 'CR', 'OP', 'L3', 'R3', 'DU', 'DD', 'DL', 'DR'];
  const NAME = { X: 'Cross', O: 'Circle', S: 'Square', T: 'Triangle', L1: 'L1', R1: 'R1', L2: 'L2', R2: 'R2', CR: 'Create', OP: 'Options', L3: 'L3 (click the left stick)', R3: 'R3 (click the right stick)', DU: 'Up', DD: 'Down', DL: 'Left', DR: 'Right', LS: 'Left stick', RS: 'Right stick', DP: 'Direction pad' };
  const FACE = { X: ['#8db8ff', 'M-5-5 5 5M5-5-5 5'], O: ['#ff8a8a', 'M-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0'], S: ['#f0a6e4', 'M-5-5H5V5H-5Z'], T: ['#6fe0ba', 'M0-6.500 6.200 4.800H-6.200Z'] };
  const ARM = { DU: 'M-3-3V-9H3V-3L0 0Z', DD: 'M-3 3V9H3V3L0 0Z', DL: 'M-3-3H-9V3H-3L0 0Z', DR: 'M3-3H9V3H3L0 0Z' };
  const MENU = 'M-5-4H5M-5 0H5M-5 4H5', RAYS = 'M0-6V-1M-6-4-3 1M6-4 3 1';
  const svg = (w, b) => `<svg viewBox="${-w / 2} -13 ${w} 26" width="${w}" height="26" aria-hidden="true">${b}</svg>`, dark = '#262a33';
  function key(t) {
    let s = ''; if (FACE[t]) s = svg(26, `<circle r="12.500" fill="${dark}"/><path d="${FACE[t][1]}" fill="none" stroke="${FACE[t][0]}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"/>`);
    else if (t === 'LS' || t === 'RS' || t === 'L3' || t === 'R3') s = svg(28, `<circle r="12.500" fill="${dark}"/><circle r="8.500" fill="none" stroke="#fff" stroke-width="1.500"/><text y="4" text-anchor="middle" fill="#fff" font-size="${t[1] === 'S' ? 11 : 9.5}" font-weight="700" font-family="system-ui,sans-serif">${t[1] === 'S' ? t[0] : t}</text>`);
    else if (t === 'DP' || ARM[t]) s = svg(26, `<circle r="12.500" fill="${dark}"/>${Object.keys(ARM).map(k => `<path d="${ARM[k]}" fill="${t === 'DP' || t === k ? '#fff' : '#646b7a'}" stroke="${dark}" stroke-width=".8"/>`).join('')}`);
    else if (t === 'OP' || t === 'CR') s = svg(22, `<rect x="-10" y="-12.500" width="20" height="25" rx="9" fill="${dark}"/><path d="${t === 'OP' ? MENU : RAYS}" stroke="#fff" stroke-width="1.800" stroke-linecap="round" fill="none"/>`);
    else if (/^[LR][12]$/.test(t)) s = svg(34, `<rect x="-16.500" y="-11.500" width="33" height="23" rx="7" fill="${dark}"/><text y="4.500" text-anchor="middle" fill="#fff" font-size="13" font-weight="700" font-family="system-ui,sans-serif">${t}</text>`);
    return s && `<span class="pgk" data-k="${t}" role="img" aria-label="${NAME[t]}">${s}</span>`;
  }
  const toks = s => s.split(' ').filter(Boolean), keys = s => toks(s).map(t => key(t) || `<span class="pgw">${L_(t === '>' ? 'then' : t.replace(/_/g, ' '))}</span>`).join('');
  const L_ = s => window.Lang ? Lang.t(s) : s, inline = s => L_(s).replace(/\[(\w+)\]/g, (m, t) => key(t) || m); // [X] inside a sentence draws the button
  const DRAW = () => {
    const face = (t, x, y) => `<g class="pgb" data-b="${t}" transform="translate(${x} ${y})"><circle r="12.500"/><path d="${FACE[t][1]}" fill="none" stroke="${FACE[t][0]}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/></g>`;
    const sh = (t, x, y, w, h) => `<g class="pgb" data-b="${t}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/><text x="${x + w / 2}" y="${y + h / 2 + 4.5}">${t}</text></g>`, stick = (t, x) => `<g class="pgb" data-b="${t}" transform="translate(${x} 128)"><circle r="23"/><g class="pgs" data-s="${t}"><circle r="15.500" fill="none" stroke="#8b93a5" stroke-width="2"/><text y="4.500">${t === 'L3' ? 'L' : 'R'}</text></g></g>`;
    return `<svg class="pgpad" viewBox="0 0 360 232" aria-hidden="true">${sh('L2', 52, 4, 62, 24)}${sh('R2', 246, 4, 62, 24)}${sh('L1', 46, 31, 74, 17)}${sh('R1', 240, 31, 74, 17)}
      <path d="M62 50C38 54 26 84 16 132C6 178 10 224 36 226C60 228 72 196 92 178C106 166 122 164 180 164C238 164 254 166 268 178C288 196 300 228 324 226C350 224 354 178 344 132C334 84 322 54 298 50C270 45 250 52 236 52H124C110 52 90 45 62 50Z" fill="#eef0f4" stroke="#aab1bf" stroke-width="1.500"/><path d="M126 52H234L226 100C224 108 220 110 214 110H146C140 110 136 108 134 100Z" fill="#dfe3ea" stroke="#aab1bf" stroke-width="1.500"/>
      <g class="pgb" data-b="CR" transform="translate(114 70)"><rect x="-6" y="-11" width="12" height="22" rx="6"/><path d="${RAYS}" transform="scale(.7)" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/></g><g class="pgb" data-b="OP" transform="translate(246 70)"><rect x="-6" y="-11" width="12" height="22" rx="6"/><path d="${MENU}" transform="scale(.7)" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/></g>
      <g transform="translate(73 94) scale(2.300)">${Object.keys(ARM).map(k => `<path class="pgb" data-b="${k}" d="${ARM[k]}" stroke="#eef0f4" stroke-width="1"/>`).join('')}</g>${face('T', 287, 69)}${face('X', 287, 119)}${face('S', 262, 94)}${face('O', 312, 94)}${stick('L3', 128)}${stick('R3', 232)}<circle cx="180" cy="134" r="8" fill="#c9ced8"/><text x="180" y="137.500" style="font-size:8px;fill:#4a5160">PS</text></svg>`;
  };
  const CONNECT = ['Connect', [
    { h: 'First time', steps: ['Turn the controller off: hold the PS button until its lights go out.', 'Hold [CR] Create and the PS button together until the light bar flashes. Create is the small button left of the touchpad.', 'On the iPhone, open Settings, then Bluetooth. Tap DualSense Wireless Controller.', 'Come back to the game and press any button.'] },
    { h: 'On the plane', steps: ['Turn on airplane mode.', 'If Bluetooth went off, turn it on again in Settings.', 'Press the PS button once to wake the controller.'] },
    { h: 'Good to know', p: ['Pair at home and charge the controller before you leave.', 'In a game, leave the PS button alone. The iPhone may use it for itself.', 'Not reacting? Press any button once more. The game only sees a controller after a press.', 'To use it with your PS5 again, plug it into the console with a USB cable and press PS.'] }]];
  const CSS = `.pg{position:absolute;inset:0;z-index:80;display:flex;flex-direction:column;background:var(--pgbg);color:var(--pgink);font:500 16px/1.3 var(--pgfont);text-align:left;touch-action:none;-webkit-user-select:none;user-select:none;padding:var(--pgi)}.pg *{box-sizing:border-box;touch-action:none}
.pg button{all:unset;box-sizing:border-box;cursor:pointer;touch-action:none}.pgtop{display:flex;align-items:center;gap:10px;padding:6px 0 8px;flex:none}.pgtop h2{all:unset;flex:1;font:700 26px/1 var(--pghead);white-space:nowrap}.pg .pgx{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:22px;background:var(--pgcard);font-weight:700}
.pgtabs{display:flex;gap:4px;align-items:center;flex:none;margin-bottom:10px}.pg .pgtabs button{flex:1;min-height:44px;display:flex;align-items:center;justify-content:center;text-align:center;border-radius:10px;background:var(--pgcard);font-weight:700;font-size:15px;line-height:1.05;padding:0 6px}.pg .pgtabs button.on{background:var(--pgink);color:var(--pgbg)}
.pgbody{flex:1;min-height:0;display:flex;flex-direction:column;gap:12px}.pgleft{flex:none;display:flex;flex-direction:column;align-items:center;gap:6px}.pgpad{width:100%;max-width:330px;display:block}.pgpad text{font:700 11px system-ui,sans-serif;fill:#fff;text-anchor:middle}.pgb{fill:#3a404d}.pgb text{fill:#fff}.pgb.on{fill:var(--pghot)}
.pgsay{width:100%;min-height:58px;border-radius:12px;background:var(--pgcard);padding:8px 14px;text-align:center;display:flex;flex-direction:column;justify-content:center}.pgsay b{font-size:18px}.pgsay span{font-size:14px;opacity:.85}.pgscroll{flex:1;min-height:0;overflow:hidden;-webkit-mask:linear-gradient(#000 calc(100% - 26px),transparent);mask:linear-gradient(#000 calc(100% - 26px),transparent);padding-bottom:26px}
.pg h3{all:unset;display:block;font:700 19px/1.1 var(--pghead);margin:16px 0 4px}.pg h3:first-child{margin-top:0}.pgr{display:grid;grid-template-columns:var(--pgc,118px) 1fr;gap:12px;align-items:center;padding:6px 8px;margin:0 -8px;border-radius:9px;min-height:40px;border-bottom:1px solid var(--pgline)}.pgr.on{background:var(--pghot);color:#fff}.pgr>div:first-child{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.pgr b{display:block;font-weight:700}.pgr small{display:block;font-size:14px;line-height:1.25;opacity:.85}
.pgk{display:inline-flex;vertical-align:middle}.pgk svg{display:block}.pgw{font-size:14px;font-weight:600}.pgn{margin:4px 0;opacity:.9}.pg ol{margin:2px 0;padding:0;list-style:none;counter-reset:a}.pg li{counter-increment:a;display:grid;grid-template-columns:28px 1fr;padding:5px 0}.pg li:before{content:counter(a);font-weight:700}
.pg.wide .pgbody.two{flex-direction:row;gap:26px}.pg.wide .two .pgleft{width:40%}.pg.wide .pgtop{padding:0 0 6px}.pg.wide .pgtabs{flex:none;margin:0}.pg.wide .pgtabs button{padding:0 14px}.pg.wide .pgcols{columns:2;column-gap:30px}.pg.wide .pgcols>section{break-inside:avoid;padding-bottom:12px}
.pgask{background:rgba(0,0,0,.6)!important;align-items:center;justify-content:center;padding:20px!important;z-index:90}.pgask>div{background:var(--pgbg);border-radius:16px;padding:22px 20px;width:100%;max-width:400px;display:flex;flex-direction:column;gap:12px}.pgask h2{all:unset;font:700 25px/1.1 var(--pghead)}.pgask p{margin:0}.pg.pgask button{min-height:50px;border-radius:12px;background:var(--pgcard);text-align:center;font-weight:700;padding:8px 14px}.pg.pgask [data-yes]{background:#b3261e;color:#fff}.pg.pgask .pgsel{outline:3px solid var(--pghot);outline-offset:2px}
.pgpill{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 24px);transform:translateX(-50%);z-index:79;display:flex;gap:8px;align-items:center;white-space:nowrap;background:#14161c;color:#fff;font:600 15px/1 system-ui,sans-serif;padding:8px 14px;border-radius:22px;pointer-events:none;transition:opacity .4s}`;
  let C = null, root = null, page = 0, wait = false, was = {}, raf = 0, sc = null, drag = null, dragged = false, stickOff = 0;
  const pads = () => { try { return [...navigator.getGamepads()].filter(g => g && g.connected !== false); } catch (e) { return []; } }, down = (g, i) => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > .4));
  const mem = v => { const k = C.game + '.padguide'; try { if (v === undefined) return +localStorage.getItem(k) || 0; localStorage.setItem(k, v); } catch (e) { return 9; } };
  const host = () => typeof C.host === 'function' ? C.host() : C.host || document.body, list = () => C.pages().concat([CONNECT]);
  const css = () => { if (document.getElementById('pgcss')) return; const s = document.createElement('style'); s.id = 'pgcss'; s.textContent = CSS; document.head.append(s); };
  const row = r => `<div class="pgr" data-t="${toks(r[0]).filter(t => NAME[t]).join(' ')}"><div>${keys(r[0])}</div><div><b>${L_(r[1])}</b>${r[2] ? `<small>${inline(r[2])}</small>` : ''}</div></div>`;
  const sect = s => `<section${s.w ? ` style="--pgc:${s.w}px"` : ''}>${s.h ? `<h3>${L_(s.h)}</h3>` : ''}${(s.p || []).map(t => `<p class="pgn" style="margin-top:4px">${inline(t)}</p>`).join('')}${s.steps ? `<ol>${s.steps.map(t => `<li><span>${inline(t)}</span></li>`).join('')}</ol>` : ''}${(s.rows || []).map(row).join('')}</section>`;
  function render() {
    const L = list(); page = (page + L.length) % L.length; const [, S] = L[page], first = page === 0, wide = host().clientWidth > host().clientHeight; root.classList.toggle('wide', wide);
    const tabs = `<div class="pgtabs">${L.map((q, i) => `<button data-pg="${i}" class="${i === page ? 'on' : ''}">${q[0]}</button>`).join('')}${key('CR')}</div>`;
    root.innerHTML = `<div class="pgtop"><h2>${wide ? 'Controller' : 'PS5 controller'}</h2>${wide ? tabs : ''}<button class="pgx" data-pg="x">${key('OP')}Close</button></div>${wide ? '' : tabs}<div class="pgbody ${first ? 'two' : ''}">${first ? `<div class="pgleft">${DRAW()}<div class="pgsay" role="status"></div></div>` : ''}<div class="pgscroll"><div class="${first ? '' : 'pgcols'}">${S.map(sect).join('')}</div></div></div>`;
    sc = root.querySelector('.pgscroll'); if (first) say();
  }
  function say(t, g) {
    const e = root.querySelector('.pgsay'); if (!e) return; if (!t) { e.innerHTML = pads().length ? '<b>Press any button</b><span>It lights up and shows what it does</span>' : '<b>No controller yet</b><span>Press any button on it, or open the Connect page</span>'; return; }
    const r = [...root.querySelectorAll('.pgr')].filter(q => q.dataset.t.split(' ').includes(t)); root.querySelectorAll('.pgr.on').forEach(q => q.classList.remove('on')); const who = C.who && g ? C.who(g.index) : ''; let q = r.find(q => q.dataset.t.split(' ').length === 1) || r[0]; if (!q && t[0] === 'D') q = [...root.querySelectorAll('.pgr')].find(q => q.dataset.t.split(' ').includes('DP'));
    e.innerHTML = `<b>${q ? q.querySelector('b').textContent : 'Not used in this game'}</b><span>${who ? who + ': ' : ''}${NAME[t]}</span>`; if (q) { q.classList.add('on'); const a = q.offsetTop - sc.offsetTop; if (a < sc.scrollTop) sc.scrollTop = a; else if (a + q.offsetHeight > sc.scrollTop + sc.clientHeight - 30) sc.scrollTop = a + q.offsetHeight - sc.clientHeight + 30; }
  }
  function tick() {
    if (!root) return; raf = requestAnimationFrame(tick); const P = pads(), lit = {}; let any = false;
    for (const g of P) {
      const w = was[g.index], now = IDX.map((_, i) => down(g, i)); was[g.index] = now; const hit = i => w ? now[i] && !w[i] : now[i]; now.forEach((v, i) => { if (v) { lit[IDX[i]] = 1; any = true; } });
      if (!wait) { if (hit(9)) return close(); if (hit(8)) { page++; render(); continue; } if (hit(1) && page) return close(); if (!page) for (let i = 0; i < 16; i++) if (hit(i)) say(IDX[i], g); }
      const y = g.axes[1] || 0, y2 = g.axes[3] || 0, m = Math.abs(y) > Math.abs(y2) ? y : y2; if (Math.abs(m) > .3) sc.scrollTop += m * 11; else if (page && (now[12] || now[13])) sc.scrollTop += now[13] ? 9 : -9;
      root.querySelectorAll('.pgs').forEach(e => { const a = e.dataset.s === 'L3' ? 0 : 2; e.setAttribute('transform', `translate(${((g.axes[a] || 0) * 7).toFixed(1)} ${((g.axes[a + 1] || 0) * 7).toFixed(1)})`); }); for (const [t, a] of [['LS', 0], ['RS', 2]]) { const on = Math.hypot(g.axes[a] || 0, g.axes[a + 1] || 0) > .6, k = g.index + t; if (on && !was[k] && !page) say(t, g); was[k] = on; }
    }
    if (wait && !any) wait = false; root.querySelectorAll('.pgb').forEach(e => e.classList.toggle('on', !!lit[e.dataset.b])); if (!page && P.length !== stickOff) { stickOff = P.length; say(); }
  }
  function open(p = 0) {
    if (root || q || !C) return; mem(9); page = p; const H = host(), T = C.theme; root = document.createElement('div'); root.className = 'pg'; if (H === document.body) root.style.position = 'fixed';
    for (const k in T) root.style.setProperty('--pg' + k, T[k]); root.style.setProperty('--pgi', C.inset || 'max(12px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left))');
    css();
    // the finger scrolls the page here, because the browser scrolls the wrong way when the whole game is turned sideways
    const along = e => C.rot && C.rot() ? -e.clientX : e.clientY; root.addEventListener('pointerdown', e => { dragged = false; drag = { y: along(e) }; }); root.addEventListener('pointermove', e => { if (!drag) return; const y = along(e), d = drag.y - y; if (!dragged && Math.abs(d) < 7) return; dragged = true; sc.scrollTop += d; drag.y = y; });
    for (const n of ['pointerup', 'pointercancel']) root.addEventListener(n, () => { drag = null; }); for (const n of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'keydown']) root.addEventListener(n, e => e.stopPropagation());
    root.addEventListener('wheel', e => { sc.scrollTop += e.deltaY; e.stopPropagation(); }, { passive: true }); root.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-pg]'); if (!b || dragged) return; if (b.dataset.pg === 'x') return close(); page = +b.dataset.pg; render(); });
    was = {}; stickOff = pads().length; wait = true; H.append(root); render(); hide(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  function close() { if (!root) return; root.remove(); root = sc = drag = null; cancelAnimationFrame(raf); wait = true; }
  // true while the guide is open, and after it until every button is let go, so the closing press does nothing in the game
  function busy() { if (root || q) return true; if (wait && pads().some(g => IDX.some((_, i) => down(g, i)))) return true; wait = false; return false; }
  // A yes or no question that works by touch and by controller. The safe answer is chosen first.
  let q = null; function ask({ title, text, yes, no, onYes }) {
    if (q || root) return; css(); const H = host(), e = document.createElement('div'); e.className = 'pg pgask'; if (H === document.body) e.style.position = 'fixed'; for (const k in C.theme) e.style.setProperty('--pg' + k, C.theme[k]);
    e.innerHTML = `<div><h2>${title}</h2><p>${text}</p><button data-no class="pgsel">${no}</button><button data-yes>${yes}</button></div>`; for (const n of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'keydown']) e.addEventListener(n, v => v.stopPropagation());
    const end = ok => { e.remove(); q = null; wait = true; if (ok) onYes(); }; e.addEventListener('click', v => { v.stopPropagation(); if (v.target.closest('[data-yes]')) end(true); else if (v.target.closest('[data-no]')) end(false); }); H.append(e); q = e; wait = true; was = {}; let ax = {};
    const step = () => { if (q !== e) return; requestAnimationFrame(step); let any = false; for (const g of pads()) { const w = was[g.index] || [], now = IDX.map((_, i) => down(g, i)); was[g.index] = now; const y = Math.abs(g.axes[1] || 0) > .5; any = any || now.some(Boolean); if (!wait) { if (now[12] && !w[12] || now[13] && !w[13] || y && !ax[g.index]) e.querySelectorAll('button').forEach(b => b.classList.toggle('pgsel')); if (now[1] && !w[1]) return end(false); if (now[0] && !w[0]) return end(e.querySelector('.pgsel').hasAttribute('data-yes')); } ax[g.index] = y; } if (wait && !any) wait = false; }; requestAnimationFrame(step);
  }
  // Moves through any menu with a controller: stick or direction pad picks the nearest control, X presses it, sliders move left and right, the right stick scrolls.
  const nav = { was: {}, at: {} }; function menu(box, o = {}) {
    if (busy()) return; const now0 = performance.now(), sel = o.cls || 'sel'; for (const g of pads()) {
      const w = nav.was[g.index], b = IDX.map((_, i) => down(g, i)), ax = g.axes[0] || 0, ay = g.axes[1] || 0, m = Math.hypot(ax, ay); nav.was[g.index] = b; const hit = i => w && b[i] && !w[i];
      const d = m > .55 ? (Math.abs(ax) > Math.abs(ay) ? [Math.sign(ax), 0] : [0, Math.sign(ay)]) : b[12] ? [0, -1] : b[13] ? [0, 1] : b[14] ? [-1, 0] : b[15] ? [1, 0] : null, a = nav.at[g.index] || (nav.at[g.index] = { t: 0 }), fresh = d && (!a.d || now0 > a.t); if (d && !a.d) a.t = now0 + 380; else if (fresh) a.t = now0 + 130; a.d = d;
      const L = [...box.querySelectorAll('button,input[type=range]')].filter(e => !e.disabled && !e.hidden && e.getClientRects().length), rs = g.axes[3] || 0, scr = o.scroll || box; if (Math.abs(rs) > .25) scr.scrollTop += rs * 14; if (!L.length) { if (hit(1) && o.back) o.back(); continue; }
      let cur = box.querySelector('.' + sel); if (!L.includes(cur)) { if (cur) cur.classList.remove(sel); cur = null; } const pick = e => { if (cur) cur.classList.remove(sel); e.classList.add(sel); cur = e; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (o.sound) o.sound(); };
      if (fresh) { if (!cur) pick(o.first && L.find(e => e.matches(o.first)) || L[0]); else if (cur.type === 'range' && d[0]) { cur.value = +cur.value + d[0] * (cur.max - cur.min) / 10; cur.dispatchEvent(new Event('input', { bubbles: true })); } else {
        const c = cur.getBoundingClientRect(); let best = null, bs = 1e9; for (const e of L) { if (e === cur) continue; const r = e.getBoundingClientRect(), gap = d[0] ? (d[0] > 0 ? r.left - c.right : c.left - r.right) : d[1] > 0 ? r.top - c.bottom : c.top - r.bottom; if (gap < -8) continue; const off = d[0] ? Math.max(0, r.top - c.bottom, c.top - r.bottom) + Math.abs(r.top + r.height / 2 - c.top - c.height / 2) * .2 : Math.max(0, r.left - c.right, c.left - r.right) + Math.abs(r.left + r.width / 2 - c.left - c.width / 2) * .2, s = Math.max(0, gap) + off * 2.4; if (s < bs) { bs = s; best = e; } }
        if (best) pick(best); else if (d[1]) scr.scrollTop += d[1] * 90; } }
      if (hit(0)) { if (cur) return cur.click(); pick(o.first && L.find(e => e.matches(o.first)) || L[0]); } else if (hit(1) && o.back) return o.back(); else if (hit(9) && o.menu) return o.menu(); else if (hit(8)) return open();
    }
  }
  let pill = null; const hide = () => { if (pill) pill.remove(); pill = null; };
  function hint() { const n = mem(); if (n >= 3 || root || pill) return; mem(n + 1); css(); const e = pill = document.createElement('div'); e.className = 'pgpill'; e.innerHTML = `${key('CR')}Create shows what every button does`; if (host() === document.body) e.style.position = 'fixed'; host().append(e); setTimeout(() => { e.style.opacity = 0; }, 6000); setTimeout(() => { if (pill === e) hide(); }, 6500); }
  addEventListener('resize', () => { if (root) setTimeout(() => root && render(), 60); });
  return { setup(c) { C = c; }, key, open, close, busy, hint, ask, menu, get on() { return !!root; } };
})();
window.PadGuide = PadGuide;
