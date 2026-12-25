// Shared by the menu and the phone check: language choice and moving around with a controller.
const LANG_KEY = 'plane-games-lang';
const getLang = () => { try { return localStorage.getItem(LANG_KEY) === 'ru' ? 'ru' : 'en'; } catch (e) { return 'en'; } };
function applyText(texts) {
  const lang = getLang();
  document.documentElement.lang = lang;
  // Text with a list or bold words is written as markup in the page's own TEXT table, never from outside.
  document.querySelectorAll('[data-t]').forEach(e => { e.innerHTML = texts[lang][e.dataset.t]; });
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  return texts[lang];
}
function langSwitch(onChange) {
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    try { localStorage.setItem(LANG_KEY, b.dataset.lang); } catch (e) { /* the choice lasts until the page closes */ }
    onChange();
  }));
}

// D-pad or left stick moves, Cross opens. A button must be let go before it counts, so the press
// that left a game does not open the next one.
function padMenu() {
  let armed = false, nextMove = 0;
  const items = () => [...document.querySelectorAll('a[href], button, summary')].filter(e => e.offsetParent && !e.disabled);
  const move = (dx, dy) => {
    const list = items(), now = document.activeElement;
    document.body.classList.add('pad');
    if (!list.includes(now)) { (document.querySelector('.pass') || list[0])?.focus(); return; }
    const a = now.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, score = Infinity;
    for (const e of list) {
      if (e === now) continue;
      const b = e.getBoundingClientRect(), x = b.left + b.width / 2 - ax, y = b.top + b.height / 2 - ay;
      const along = dx ? x * dx : y * dy, side = Math.abs(dx ? y : x);
      if (along < 4 || (dx && side > a.height)) continue;
      const s = along + side * .3; if (s < score) { score = s; best = e; }
    }
    if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  };
  const tick = t => {
    const pads = [...(navigator.getGamepads?.() || [])].filter(p => p && p.connected);
    const on = i => pads.some(p => p.buttons[i]?.pressed), ax = i => pads.map(p => p.axes[i] || 0).find(v => Math.abs(v) > .6) || 0;
    const dy = on(12) || ax(1) < 0 ? -1 : on(13) || ax(1) > 0 ? 1 : 0, dx = dy ? 0 : on(14) || ax(0) < 0 ? -1 : on(15) || ax(0) > 0 ? 1 : 0;
    if (!dx && !dy) nextMove = 0;
    else if (t >= nextMove) { move(dx, dy); nextMove = t + (nextMove ? 170 : 380); }
    if (!on(0)) armed = pads.length > 0;
    else if (armed) { armed = false; const e = document.activeElement; if (items().includes(e)) e.click(); else move(0, 1); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  addEventListener('pointerdown', () => document.body.classList.remove('pad'));
}
