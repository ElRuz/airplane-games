'use strict';
// English / Russian for a whole game. Source: games-src/shared/lang.js. Load it before the game's scripts, then the game's words file, which calls Lang.add({ english: russian }).
// Nothing in the game has to change: text on the page and text drawn on a canvas is swapped just before it appears.
// Keys: numbers become # ("Level #. # coins"), {} stands for any other text and is translated too ("Next rival: {}.").
// Values: # puts the numbers back in order (#2 = the second one), {1} {2} the texts, [монета|монеты|монет] picks the form for the number before it.
const Lang = (() => {
  const KEY = 'plane-games-lang'; let ru = false; try { ru = localStorage.getItem(KEY) === 'ru'; } catch (e) {} if (/[?&]lang=ru/.test(location.search)) ru = true;
  const D = new Map(), PAT = [], missing = new Set(); let cache = new Map();
  const NUM = /\d+(?:[.,:]\d+)*/g, esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function add(o) { for (const k in o) if (k.includes('{}') || /#/.test(k) && /\d/.test(k)) PAT.push([new RegExp('^' + k.split('{}').map(p => esc(p).replace(/#/g, '(\\d+(?:[.,:]\\d+)*)')).join('([\\s\\S]*?)') + '$'), k, o[k]]); else D.set(k, o[k]); cache = new Map(); if (ru) { missing.clear(); node(document.documentElement); } }
  const form = (n, f) => { const v = parseFloat(String(n).replace(',', '.')), a = Math.abs(v) % 100, b = a % 10; return f[v % 1 ? 1 : a > 10 && a < 20 ? 2 : b === 1 ? 0 : b > 1 && b < 5 ? 1 : 2]; };
  const fill = (v, nums, txt) => { let i = 0, last = nums[0]; return v.replace(/#(\d)?|\{(\d)\}|\[([^\]|]*\|[^\]]*)\]/g, (m, n, t, f) => t ? txt[t - 1] : f ? form(last, f.split('|')) : last = nums[n ? n - 1 : i++]); };
  function core(s) { // s has no spaces around it. Returns undefined when unknown
    let v = exact(s), m; if (v !== undefined) return v;
    if (/^[a-z]/.test(s) && (v = exact(s[0].toUpperCase() + s.slice(1))) !== undefined) return v[0].toLowerCase() + v.slice(1);
    if ((m = /^([,.;:(•+♛★]+\s*)([\s\S]+)$/.exec(s)) && (v = join(m[2])) !== undefined) return m[1] + v;
    if ((m = /^([\s\S]*[^,.;:!?)•\s])(\s*[,.;:!?)•]+)$/.exec(s)) && (v = core(m[1])) !== undefined) return v + m[2];
  }
  function exact(s) {
    if (/^e?s$/.test(s)) return ''; // the English plural ending, when a text was built as chest + s
    if (!/[A-Za-z]/.test(s) || /^([LR][123]?|PS|II|\d+x)$/.test(s) || /[а-яё]/i.test(s)) return s; let v = D.get(s); if (v !== undefined) return /[#[]/.test(v) ? fill(v, [], []) : v;
    const nums = s.match(NUM) || []; if (nums.length && (v = D.get(s.replace(NUM, '#'))) !== undefined) return fill(v, nums, []);
    for (const [r, k, val] of PAT) { const m = r.exec(s); if (!m) continue; const n = [], t = []; let i = 1; for (const c of k.match(/#|\{\}/g)) c === '#' ? n.push(m[i++]) : t.push(m[i++]); const T = t.map(x => join(x)); if (T.some(x => x === undefined)) continue; return fill(val, n, T); }
  }
  function join(s) { // a sentence at a time, then the parts of a list
    const a = /^\s*/.exec(s)[0], b = /\s*$/.exec(s)[0], x = s.trim(); if (!x) return s; let v = core(x); if (v !== undefined) return a + v + b;
    for (const cut of [/(?<=[.!?]['’"”]?)\s+/, /(?<=:)\s+/, /(?<=,)\s+/]) { const p = x.split(cut); if (p.length < 2) continue; const q = p.map(y => { let w = core(y); if (w === undefined && /[,:.]$/.test(y)) { w = core(y.slice(0, -1)); if (w !== undefined) w += y.slice(-1); } if (w === undefined && cut !== p && /[.!?]\s|[,:]\s/.test(y) && y.length < x.length) w = join(y); return w; }); if (q.every(y => y !== undefined)) return a + q.join(' ') + b; }
  }
  function t(s) { if (!ru || typeof s !== 'string' || !s) return s; let v = cache.get(s); if (v === undefined) { v = join(s); if (v === undefined) { missing.add(s.trim()); v = s; } if (cache.size > 4000) cache.clear(); cache.set(s, v); } return v; }
  const node = n => { if (n.nodeType === 3) { const p = n.parentNode; if (p && (p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE')) return; const v = t(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } else if (n.nodeType === 1 && n.nodeName !== 'SCRIPT' && n.nodeName !== 'STYLE') for (const c of n.childNodes) node(c); };
  function start() { document.documentElement.lang = 'ru'; new MutationObserver(L => { for (const m of L) m.type === 'characterData' ? node(m.target) : m.addedNodes.forEach(node); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true }); node(document.documentElement);
    const P = CanvasRenderingContext2D.prototype; for (const k of ['fillText', 'strokeText', 'measureText']) { const f = P[k]; P[k] = function (s, ...a) { return f.call(this, t(typeof s === 'string' ? s : String(s)), ...a); }; } }
  if (ru) start();
  const set = v => { try { localStorage.setItem(KEY, v); } catch (e) {} location.reload(); };
  // removes only this game's own saves. Writing is switched off first, because games save once more when the page closes
  const wipe = (...pre) => { try { const L = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k !== KEY && pre.some(p => k.startsWith(p))) L.push(k); } L.forEach(k => localStorage.removeItem(k)); Storage.prototype.setItem = () => {}; } catch (e) {} location.reload(); };
  return { get ru() { return ru; }, t, add, set, toggle: () => set(ru ? 'en' : 'ru'), label: () => ru ? 'English / <b>Русский</b>' : '<b>English</b> / Русский', wipe, missing };
})();
window.Lang = Lang;
