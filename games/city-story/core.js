'use strict';
// Shared helpers: language, random numbers, small icon set.
let LANG = 'en';
const T = a => a == null ? '' : typeof a === 'string' ? a : (a[LANG === 'ru' ? 1 : 0] ?? a[0]);
const RNG = seed => { let a = seed >>> 0; const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.i = n => Math.floor(f() * n); f.pick = a => a[f.i(a.length)]; f.shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = f.i(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }; return f; };
const range = n => [...Array(n).keys()];
const PAL = { ink: '#0d2030', deep: '#123246', line: '#2c5a70', ivory: '#f4ead3', gold: '#f3b63f', turq: '#2bb3a6', cobalt: '#3f6fd8', pome: '#d2453f', plum: '#8d5bb5', leaf: '#6fae4e', sky: '#8fd0e8', dim: '#6f8b98' };
const COLS = [PAL.pome, PAL.cobalt, PAL.gold, PAL.turq, PAL.plum, PAL.leaf, '#ef8f55', PAL.sky];
const COLN = [['red', 'красный'], ['blue', 'синий'], ['yellow', 'жёлтый'], ['teal', 'бирюзовый'], ['purple', 'лиловый'], ['green', 'зелёный'], ['orange', 'оранжевый'], ['pale blue', 'голубой']];
// 24 x 24 filled icons
const ICONS = {
  sun: 'M12 7a5 5 0 1 1 0 10a5 5 0 1 1 0-10M11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM3.500 5l1.500-1.500 2.800 2.800-1.500 1.500zM16.200 17.700l1.500-1.500 2.800 2.800-1.500 1.500zM19 3.500 20.500 5l-2.800 2.800-1.500-1.500zM6.300 16.200l1.500 1.500L5 20.500 3.500 19z',
  moon: 'M15.500 2.500A10 10 0 1 0 21.500 16A8 8 0 0 1 15.500 2.500z',
  star: 'M12 1.500l3.100 7 7.600.8-5.700 5.100 1.600 7.500L12 18l-6.600 3.900L7 14.400 1.300 9.300l7.600-.8z',
  fish: 'M2 12c3-6 10-7 14-2l5-4v12l-5-4c-4 5-11 4-14-2zM6.500 9.700a1.300 1.300 0 1 0 .1 0z',
  key: 'M7 5a6 6 0 1 1-1 12A6 6 0 0 1 7 5zm0 4a2 2 0 1 0 0 4a2 2 0 0 0 0-4zM12 9.700h11v5h-3V12h-2v2.500h-2.500V12H12z',
  cat: 'M4 2l5 4h6l5-4v10c0 6-4 10-8 10S4 18 4 12zM8.500 11a1.500 2 0 1 0 .1 0zM15.500 11a1.500 2 0 1 0 .1 0zM10.500 16h3L12 18z',
  leaf: 'M21 2C9 2 3 8 4 18l-2 3 1.500 1L6 19.500C16 20 21 13 21 2zM7 17C9 12 12 9 16 7 12 11 10 13 8 17.500z',
  eye: 'M1 12C5 5 19 5 23 12 19 19 5 19 1 12zm11-4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zm0 2.200a1.800 1.800 0 1 1 0 3.600a1.800 1.800 0 0 1 0-3.600z',
  anchor: 'M12 1a3 3 0 0 1 1.500 5.600V9H17v2.500h-3.500V19c3-.5 5-2.300 5.500-5l-2 .5 3-4.500 2.500 5-1.800-.4C20 19 16.500 22 12 23 7.500 22 4 19 3.300 14.600L1.500 15 4 10l3 4.500-2-.5c.5 2.700 2.500 4.500 5.500 5v-7.500H7V9h3.500V6.600A3 3 0 0 1 12 1z',
  bird: 'M1 6l8 3c2-5 7-6 10-3l4 1-3.500 2c0 8-6 11-11 11l-3 3v-4C3 18 3 14 5 13z',
  drop: 'M12 1C8 8 5 11 5 15.500a7 7 0 0 0 14 0C19 11 16 8 12 1z',
  flame: 'M13 1c1 5 6 7 6 13a7 7 0 0 1-14 0c0-3 2-5 3-7 .5 2 1 3 2 3.500C10 7 10 4 13 1z',
  crown: 'M2 6l5 5 5-8 5 8 5-5-2 13H4zM4 20.500h16V23H4z',
  bell: 'M12 1.500a2 2 0 0 1 2 2C18 5 19 9 19 13l2.500 5h-19L5 13c0-4 1-8 5-9.500a2 2 0 0 1 2-2zM9 19.500h6a3 3 0 0 1-6 0z',
  ship: 'M11 2h2v2l7 8h-7v2h9l-3 7H5l-3-7h9z',
  tower: 'M8 23V10L6 9V4h2v2h2V4h4v2h2V4h2v5l-2 1v13h-3v-5a1 1 0 0 0-2 0v5z',
  hand: 'M7 22c-3-3-5-7-5-9 1-1.500 2.500-.5 4 2V4c0-2 2.500-2 2.500 0V2.500c0-2 2.500-2 2.500 0V4c0-2 2.500-2 2.500 0v2c0-2 2.500-2 2.500 0v9c0 4-2 6-3 7z',
  snake: 'M4 20c8 2 9-3 6-6S5 8 9 5s9-1 9 1.500a2 2 0 0 1-3.500 1C12 6 10 7.500 13 10s6 6 2 10-11 3-11 0z',
};
const SYMN = { sun: ['sun', 'солнце'], moon: ['moon', 'луна'], star: ['star', 'звезда'], fish: ['fish', 'рыба'], key: ['key', 'ключ'], cat: ['cat', 'кошка'], leaf: ['leaf', 'лист'], eye: ['eye', 'глаз'], anchor: ['anchor', 'якорь'], bird: ['bird', 'птица'], drop: ['drop', 'капля'], flame: ['flame', 'огонь'], crown: ['crown', 'корона'], bell: ['bell', 'колокол'], ship: ['ship', 'корабль'], tower: ['tower', 'башня'], hand: ['hand', 'рука'], snake: ['snake', 'змея'] };
const icon = (n, x, y, s, c = PAL.ivory) => `<path d="${ICONS[n]}" fill="${c}" fill-rule="evenodd" transform="translate(${x - s / 2} ${y - s / 2}) scale(${s / 24})"/>`;
const txt = (s, x, y, z = 18, c = PAL.ivory, extra = '') => `<text x="${x}" y="${y}" font-size="${z}" fill="${c}" text-anchor="middle" ${extra}>${s}</text>`;
// Breaks a long label into centred lines
const wrap = (s, x, y, z, max, c = PAL.ivory) => { const L = ['']; for (const w of String(s).split(' ')) { if ((L[L.length - 1] + ' ' + w).length > max && L[L.length - 1]) L.push(w); else L[L.length - 1] = (L[L.length - 1] + ' ' + w).trim(); } const h = z * 1.1; return L.map((l, i) => txt(l, x, y + (i - (L.length - 1) / 2) * h + z * .34, z, c)).join(''); };
if (typeof window !== 'undefined') window.CORE = 1;
