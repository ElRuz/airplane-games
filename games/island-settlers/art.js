'use strict';
// Every picture in the game is drawn from these shapes, on the page (svg) and on the board (canvas).
const Art = (() => {
  const RES_COLOR = ['#2f7a4b', '#bf4f2a', '#7fb24a', '#e2a51f', '#6d7a90'], PLAYER = ['#e2382f', '#2563d9', '#8a3fd1', '#f4f1e8', '#ff8a00', '#ff62b0', '#1d2226', '#35d6f2'], PLAYER_INK = ['#fff', '#fff', '#fff', '#1c2b33', '#2b1600', '#3a0720', '#fff', '#06303a'];
  const I = { // 32 x 32, [path, colour]
    wood: [['M6 18.500h17v8H6z', '#8a5630'], ['M10 9.500h17v8H10z', '#a56a3c'], ['M23 18.500a3 4 0 1 1 0 8a3 4 0 1 1 0-8', '#e8c08d'], ['M27 9.500a3 4 0 1 1 0 8a3 4 0 1 1 0-8', '#e8c08d'], ['M23 21a1 1.500 0 1 1 0 3a1 1.500 0 1 1 0-3M27 12a1 1.500 0 1 1 0 3a1 1.500 0 1 1 0-3', '#a56a3c']],
    brick: [['M3 18h12v8H3zM17 18h12v8H17z', '#f0895f'], ['M10 8h12v8H10z', '#ffa87f'], ['M3 23.500h12V26H3zM17 23.500h12V26H17zM10 13.500h12V16H10z', '#c25a33']],
    wool: [['M9 22h3v6H9zM19 22h3v6h-3z', '#3b3a3f'], ['M8 24a5 5 0 0 1-3-8a5 5 0 0 1 5-7a5.500 5.500 0 0 1 10-1a5 5 0 0 1 5 7a5 5 0 0 1-3 9a5 5 0 0 1-7 1a5 5 0 0 1-7-1z', '#fffdf6'], ['M23 11c4-1 7 1 7 4s-2 6-4 6s-4-3-4-6z', '#3b3a3f'], ['M26.500 14.500a1 1 0 1 1 0 2a1 1 0 1 1 0-2', '#fff']],
    grain: [['M15 12h2v18h-2z', '#b97a10'], ['M16 2c3 3 3 6 0 9c-3-3-3-6 0-9zM15 14c-5 0-7-2-7-6c5 0 7 2 7 6zM17 14c5 0 7-2 7-6c-5 0-7 2-7 6zM15 20c-5 0-7-2-7-6c5 0 7 2 7 6zM17 20c5 0 7-2 7-6c-5 0-7 2-7 6zM15 26c-5 0-7-2-7-6c5 0 7 2 7 6zM17 26c5 0 7-2 7-6c-5 0-7 2-7 6z', '#fff0b0']],
    ore: [['M3 25l5-13l8-5l6 6l7 12z', '#aab6c9'], ['M8 12l8-5l1 9l-8 9H3z', '#dfe7f3'], ['M17 16l5-3l7 12H9z', '#7c89a0'], ['M20 21l3-2l1 3z', '#ffd76a']],
    road: [['M12 4h8l5 24H7z', 'currentColor'], ['M15 7h2v4h-2zM14.700 14h2.600v5h-2.600zM14.300 22h3.400v5h-3.400z', 'var(--cut,#fff)']],
    roads: [['M5 4h7l2 24H2zM20 4h7l3 24H18z', 'currentColor'], ['M7.700 7h1.700v4H7.700zM7.500 14h2v5h-2zM7.300 22h2.400v5H7.300zM22.700 7h1.700v4h-1.700zM22.600 14h2v5h-2zM22.500 22h2.400v5h-2.400z', 'var(--cut,#fff)']],
    village: [['M16 5L28 16H25V27H7V16H4z', 'currentColor'], ['M13 19h6v8h-6z', 'var(--cut,#fff)']],
    town: [['M10 3l7 7v5h9l3 4v9H3V10z', 'currentColor'], ['M8 13h4v4H8zM8 21h4v7H8zM18 20h3v3h-3zM23 20h3v3h-3z', 'var(--cut,#fff)']],
    guard: [['M16 3l11 4v8c0 7-5 11-11 14C10 26 5 22 5 15V7z', 'currentColor'], ['M16 8l1.800 4.500L22 13l-3.200 3l1 4.500L16 18l-3.800 2.500l1-4.500L10 13l4.200-.5z', 'var(--cut,#fff)']],
    card: [['M8 3h16a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'currentColor'], ['M16 9l2 5l5 .5l-4 3.500l1.500 5l-4.500-3l-4.500 3l1.500-5l-4-3.500l5-.5z', 'var(--cut,#fff)']],
    landmark: [['M4 28h24v-3H4zM6 23h20v-2H6zM8 20h3v-8H8zM14.500 20h3v-8h-3zM21 20h3v-8h-3zM4 11h24L16 3z', 'currentColor']],
    harvest: [['M5 16h22l-3 12H8z', 'currentColor'], ['M8 14a5 5 0 0 1 8-6a5 5 0 0 1 8 6z', 'currentColor'], ['M11 19h2v6h-2zM19 19h2v6h-2z', 'var(--cut,#fff)']],
    market: [['M5 5h22l2 8a4 4 0 0 1-6 2a5 5 0 0 1-7 0a5 5 0 0 1-7 0a4 4 0 0 1-6-2zM6 18h20v10H6z', 'currentColor'], ['M10 20h6v8h-6z', 'var(--cut,#fff)']],
    hand: [['M4 9l9-3l5 17l-9 3zM19 6l9 3l-5 17l-4-1z', 'currentColor']],
    trade: [['M20 4l8 7l-8 7v-4H5V8h15zM12 15l-8 6l8 7v-4h15v-5H12z', 'currentColor']],
    ship: [['M4 21h24l-4 7H8zM15 3h2v17h-2z', 'currentColor'], ['M18 5l9 13h-9zM14 7v11H6z', 'currentColor']],
    diary: [['M7 3h16a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H7z', 'currentColor'], ['M11 9h11v2.500H11zM11 14h11v2.500H11zM11 19h7v2.500h-7z', 'var(--cut,#fff)']],
    eye: [['M2 16C6 9 11 6.500 16 6.500S26 9 30 16C26 23 21 25.500 16 25.500S6 23 2 16z', 'currentColor'], ['M16 10.500a5.500 5.500 0 1 1 0 11a5.500 5.500 0 1 1 0-11', 'var(--cut,#fff)'], ['M16 13.500a2.500 2.500 0 1 1 0 5a2.500 2.500 0 1 1 0-5', 'currentColor']],
    people: [['M11 5a5 5 0 1 1 0 10a5 5 0 1 1 0-10M2 27c0-7 4-10 9-10s9 3 9 10zM22 7a4 4 0 1 1 0 8a4 4 0 1 1 0-8M22 17c5 0 8 3 8 9h-7.500c0-4-1-7-3-8.500z', 'currentColor']],
    plus: [['M13.500 6h5v7.500H26v5h-7.500V26h-5v-7.500H6v-5h7.500z', 'currentColor']], minus: [['M6 13.500h20v5H6z', 'currentColor']],
    menu: [['M5 7h22v3.500H5zM5 14.200h22v3.500H5zM5 21.500h22V25H5z', 'currentColor']],
    back: [['M19 5l3 3l-8 8l8 8l-3 3L8 16z', 'currentColor']],
    robber: [['M16 3a6 6 0 0 1 4 10.500C24 16 25 21 25 28H7c0-7 1-12 5-14.500A6 6 0 0 1 16 3z', 'currentColor']],
    star: [['M16 3l4 9l9.500 1l-7 6.500l2 9.500L16 24l-8.500 5l2-9.500l-7-6.500L12 12z', 'currentColor']]
  };
  const svg = (k, s = 24, cls = '') => `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">${I[k].map(([d, c]) => `<path d="${d}" fill="${c}"/>`).join('')}</svg>`;
  // a resource on its own coloured tile, readable on any background
  const chip = (r, s = 24) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="${RES_COLOR[r]}"/><g transform="translate(2.500 2.500) scale(.84)">${I[['wood', 'brick', 'wool', 'grain', 'ore'][r]].map(([d, c]) => `<path d="${d}" fill="${c}"/>`).join('')}</g></svg>`;
  const draw = (g, k, x, y, s, ink = '#fff') => { g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 32, s / 32); for (const [d, c] of I[k]) { g.fillStyle = c[0] === '#' ? c : ink; g.fill(new Path2D(d)); } g.restore(); };
  const dieFace = (n, s = 44) => { const P = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [0, 2], [2, 0], [2, 2]], 5: [[0, 0], [0, 2], [2, 0], [2, 2], [1, 1]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]] }[n]; return `<svg class="die" width="${s}" height="${s}" viewBox="0 0 44 44"><rect x="1.500" y="1.500" width="41" height="41" rx="10" fill="#fffdf6" stroke="#0b3a47" stroke-width="2"/>${P.map(([x, y]) => `<circle cx="${12 + x * 10}" cy="${12 + y * 10}" r="4" fill="${n === 1 ? '#d9322a' : '#12303b'}"/>`).join('')}</svg>`; };
  return { RES_COLOR, PLAYER, PLAYER_INK, svg, chip, draw, dieFace };
})();
window.Art = Art;
