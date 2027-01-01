/* Not a Parrot: all pictures, drawn as flat cut shapes. Six parrots, leaves, fruit, feathers, icons. */
(function () {
'use strict';
/* a: body, b: dark side, c and d: wing bands, f: face, k: beak, g: the screen during the turn, h: its dark part, i: text on it, x: crest */
const TEAM = [
  { a: '#e5322b', b: '#a5142b', c: '#ffc52e', d: '#1f6fe0', f: '#fff4e6', k: '#f6ead6', k2: '#16262b', g: '#d3331f', h: '#a31d1d', i: '#fff', x: 0 },
  { a: '#1f78ea', b: '#1148a5', c: '#3fb0f2', d: '#0c2f74', f: '#fff4e6', k: '#16262b', k2: '#16262b', belly: '#ffc52e', g: '#1c62d0', h: '#1146a0', i: '#fff', x: 0 },
  { a: '#2bab5b', b: '#0e6b47', c: '#e5322b', d: '#10498f', f: '#ffd84a', k: '#f2dcb4', k2: '#5b4636', g: '#137a49', h: '#0b5836', i: '#fff', x: 1 },
  { a: '#ffc21f', b: '#f08413', c: '#2c9d55', d: '#14614a', f: '#ff8a2a', k: '#2b2a2e', k2: '#2b2a2e', g: '#ffc42b', h: '#f2a100', i: '#10302d', x: 0 },
  { a: '#f4649a', b: '#c52a6a', c: '#cfd6e4', d: '#8e98b3', f: '#ffdbe6', k: '#f6ead6', k2: '#8d7c70', wing: '#a9b3c9', g: '#cf2c6d', h: '#9f1c50', i: '#fff', x: 2 },
  { a: '#7d46d6', b: '#4a2299', c: '#2fc9b8', d: '#176e86', f: '#f3c4ff', k: '#16262b', k2: '#16262b', g: '#6836bc', h: '#4b2392', i: '#fff', x: 1 },
];
const scal = (y, n, w, x0, h, col) => { let s = ''; for (let i = 0; i < n; i++) s += `<path d="M${(x0 + i * w).toFixed(1)} ${y}h${(w + .6).toFixed(1)}v${h * .45}a${w / 2} ${h * .55} 0 0 1-${w} 0z" fill="${col}"/>`; return s; };
const lens = (l, w, c, r, x = 0, y = 0, rib = '') => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0C${l * .25} ${-w} ${l * .7} ${-w} ${l} 0C${l * .7} ${w} ${l * .25} ${w} 0 0Z" fill="${c}"/>${rib ? `<path d="M0 0C${l * .25} ${w} ${l * .7} ${w} ${l} 0Z" fill="${rib}"/>` : ''}</g>`;
let uid = 0;
/* One parrot on a perch, 200 by 330, feet at y 222. o.tie: a ribbon round the beak. o.talk: the beak is open. */
function bird(n, o = {}) {
  const t = TEAM[n], id = 'w' + (++uid), wing = 'M84 96C58 112 48 150 56 190C62 222 78 246 92 264C106 240 118 206 117 168C116 128 106 104 84 96Z';
  const crest = t.x === 2 ? [[-172, 46], [-155, 56], [-138, 60], [-121, 54], [-104, 42]].map(([r, l], i) => lens(l, 8, i % 2 ? t.a : t.f, r, 110, 44)).join('') : t.x === 1 && n === 5 ? [[-178, 34], [-160, 40], [-142, 36]].map(([r, l], i) => lens(l, 7, i % 2 ? t.c : t.b, r, 100, 48)).join('') : '';
  const tail = [[-17, t.b], [-7, t.d], [3, t.c === '#cfd6e4' ? t.d : t.c], [11, t.a]].map(([r, c], i) => `<path d="M90 196C78 236 ${74 + i * 3} 286 86 ${328 - i * 9}C102 286 110 236 108 198Z" fill="${c}" transform="rotate(${r * -.55} 98 200)"/>`).join('');
  const lines = t.x ? '' : `<g stroke="${n === 3 ? '#c4511a' : n ? '#16262b' : '#d3331f'}" stroke-width="2" stroke-linecap="round"><path d="M119 84q11 6 24 3M118 91q11 6 23 4M119 98q9 5 19 4"/></g>`;
  const upper = `<path d="M146 46C168 42 186 58 186 82C186 96 181 106 176 112C174 100 167 92 150 92C144 78 142 60 146 46Z" fill="${t.k}"/><path d="M186 82C186 96 181 106 176 112C175 104 172 99 167 96C178 92 180 84 181 68C184 72 186 76 186 82Z" fill="${t.k2}"/>`;
  const lower = `<path class="lower" d="M149 93C162 93 169 98 171 107C162 113 151 110 146 102Z" fill="${t.k2}"/>`;
  const tie = o.tie ? `<g class="tie"><path d="M155 43L168 46C172 66 170 90 163 112L150 108C158 88 160 64 155 43Z" fill="#18b8b0"/><path d="M163 45L168 46C172 66 170 90 163 112L158 110.500C165 90 167 66 163 45Z" fill="#0a8087"/><path d="M161 42C146 18 124 20 127 34C129 46 148 47 161 44Z M163 42C168 14 192 10 194 24C195 38 176 45 163 45Z" fill="#18b8b0"/><path d="M161 43C150 32 138 28 133 33C138 41 150 43 161 43ZM163 43C172 30 183 21 188 25C187 34 175 41 163 43Z" fill="#0a8087"/><path d="M158 44L140 66L151 65L154 75L165 46Z M164 45L184 62L183 50L194 50L168 41Z" fill="#18b8b0"/><circle cx="162" cy="43" r="7" fill="#10302d"/></g>` : '';
  return `<svg class="bird ${o.head ? 'head' : o.cls || ''}" viewBox="${o.box || '0 -8 200 340'}" aria-hidden="true">${o.head ? '' : tail}${crest}
<path d="M66 96C60 56 88 30 120 32C148 34 162 58 158 92C156 134 142 192 104 222C76 200 68 146 66 96Z" fill="${t.a}"/>
<path d="M158 92C156 134 142 192 104 222C100 219 96 215 93 211C122 186 134 148 132 106C142 112 152 104 158 92Z" fill="${t.belly || t.b}"/>
${t.belly ? `<path d="M118 104C134 112 150 104 158 92C157 108 154 126 148 144C136 138 124 124 118 104Z" fill="${t.belly}"/>` : ''}
<path d="M116 52C130 44 146 48 150 62C154 82 148 100 136 106C120 102 108 84 116 52Z" fill="${t.f}"/>${lines}
${n === 2 ? `<path d="M118 33C136 32 150 44 155 58C146 50 132 46 116 52C112 46 112 38 118 33Z" fill="#ffd84a"/>` : ''}
<clipPath id="${id}"><path d="${wing}"/></clipPath><path d="${wing}" fill="${t.wing || t.b}"/><g clip-path="url(#${id})">${scal(206, 5, 16, 46, 60, t.d)}${scal(176, 5, 15, 48, 44, t.wing || t.a)}${scal(150, 6, 13.400, 44, 40, t.c)}${scal(126, 7, 11.500, 42, 34, t.wing || t.a)}<path d="M40 90h90v40c-20 14-62 14-90 0z" fill="${t.wing || t.a}"/>${[0, 1, 2, 3].map(i => `<path d="M${62 + i * 13} 120v9" stroke="${t.b}" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>
${lower}${upper}${tie}
<g class="eye"><circle cx="129" cy="68" r="11.500" fill="#fff"/><circle cx="129" cy="68" r="11.500" fill="none" stroke="#16262b" stroke-width="2"/><circle class="pupil" cx="${o.look === 'up' ? 130 : 132}" cy="${o.look === 'up' ? 63.500 : 69}" r="5.500" fill="#16262b"/>${o.cross ? `<path d="M115 62C120 52 136 52 142 64L142 54L116 50Z" fill="${t.f}"/><path d="M116 60L142 65" stroke="#16262b" stroke-width="3.500" stroke-linecap="round"/>` : ''}</g>
${o.head ? '' : `<g fill="#3b3b40"><path d="M88 212h9v13a4.500 4.500 0 0 1-9 0zM98 214h9v13a4.500 4.500 0 0 1-9 0zM112 211h9v13a4.500 4.500 0 0 1-9 0zM122 209h8v13a4 4 0 0 1-8 0z"/></g>`}</svg>`;
}
/* leaves: lens shapes from one point */
const fan = (x, y, n, from, to, l, w, c, rib) => Array.from({ length: n }, (_, i) => { const k = n > 1 ? i / (n - 1) : .5; return lens(l * (1 - Math.abs(k - .5) * .45), w, c, from + (to - from) * k, x, y, rib); }).join('');
/* a banana leaf with cuts in its edge */
function banana(x, y, l, w, r, c, rib) { let cuts = ''; for (let i = 1; i < 9; i++) { const k = i / 9, e = w * Math.sin(Math.PI * k) * .98; cuts += `<path d="M${l * k} ${e * .25}L${l * k + 16} ${e * .9}L${l * k + 7} ${e}Z M${l * k} ${-e * .25}L${l * k + 16} ${-e * .9}L${l * k + 7} ${-e}Z" fill="var(--hole)"/>`; } return `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0C${l * .2} ${-w * 1.300} ${l * .75} ${-w * 1.300} ${l} 0C${l * .75} ${w * 1.300} ${l * .2} ${w * 1.300} 0 0Z" fill="${c}"/><path d="M0 0C${l * .2} ${w * 1.300} ${l * .75} ${w * 1.300} ${l} 0Z" fill="${rib}"/>${cuts}<path d="M-20 0H${l * .96}" stroke="var(--hole)" stroke-width="3"/></g>`; }
const mango = (s = 1) => `<g transform="scale(${s})"><path d="M0-4C4-16 12-22 22-22C18-12 10-6 0-4Z" fill="#1d8f6a"/><path d="M0-4C18-10 30 6 26 24C22 42 2 48-12 38C-28 26-22 0 0-4Z" fill="#ff8a1f"/><path d="M0-4C18-10 30 6 26 24C22 42 2 48-12 38C10 36 20 16 0-4Z" fill="#e5322b"/></g>`;
/* y is where the feet stand */
const place = (svg, x, feet, w, flip, y = feet - w * 1.130) => svg.replace('<svg ', `<svg x="${flip ? 0 : x}" y="${y}" width="${w}" height="${w * 1.700}" `).replace(/^/, flip ? `<g transform="translate(${x + w} 0) scale(-1 1)">` : '') + (flip ? '</g>' : '');
/* the opening picture. Portrait is 390 by 844, wide is 844 by 390 */
function scene(wide) {
  const G = ['#0d4f47', '#137a5c', '#1f9a6c', '#0b3f3a'];
  if (wide) return `<svg class="scene" style="--hole:#ff9db0" viewBox="0 0 844 390" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><rect width="844" height="390" fill="#ff9db0"/><circle cx="610" cy="170" r="140" fill="#ffd23f"/>
${fan(844, 60, 9, 110, 215, 250, 17, G[2], G[1])}${banana(470, 420, 250, 44, -62, G[1], G[0])}${banana(850, 410, 260, 46, -128, G[1], G[0])}
<path d="M420 322C540 300 700 306 844 288V304C700 322 540 318 420 336Z" fill="#6b3326"/><path d="M420 330C540 311 700 316 844 297V304C700 322 540 318 420 336Z" fill="#4a1f1c"/>
${place(bird(1), 712, 302, 92, true)}${place(bird(2), 452, 316, 88)}${place(bird(0, { tie: 1, cross: 1 }), 536, 308, 196)}
${fan(440, 400, 7, -150, -30, 130, 13, G[3], G[0])}${fan(800, 410, 8, -165, -40, 150, 14, G[3], G[0])}</svg>`;
  return `<svg class="scene" style="--hole:#ff9db0" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect x="-400" width="1200" height="844" fill="#ff9db0"/><circle cx="205" cy="424" r="150" fill="#ffd23f"/>
${fan(404, 318, 9, 92, 196, 236, 17, G[2], G[1])}${fan(-14, 356, 8, -42, 66, 180, 15, G[2], G[1])}${banana(-30, 690, 250, 46, -58, G[1], G[0])}${banana(420, 720, 270, 48, -124, G[1], G[0])}
<path d="M-400 590C0 566 220 582 800 548V572C220 606 0 590-400 616Z" fill="#6b3326"/><path d="M-400 604C0 579 220 595 800 561V572C220 606 0 590-400 616Z" fill="#4a1f1c"/>
${place(bird(1), 288, 572, 108, true)}${place(bird(2), -8, 580, 100)}${place(bird(0, { tie: 1, cross: 1 }), 72, 580, 240)}
${fan(20, 850, 9, -150, -15, 210, 18, G[3], G[0])}${fan(370, 860, 9, -165, -30, 230, 19, G[3], G[0])}</svg>`;
}
const P = { back: 'M15 5l-7 7 7 7', up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', check: 'M5 13l4.500 4.500L19 7', pause: 'M8 5v14M16 5v14', play: 'M8 5l11 7-11 7z', sound: 'M4 9.500h3.500L12 6v12l-4.500-3.500H4zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', mute: 'M4 9.500h3.500L12 6v12l-4.500-3.500H4zM16 9.500l5 5M21 9.500l-5 5', ban: 'M4.500 12a7.500 7.500 0 1 0 15 0a7.500 7.500 0 1 0-15 0M6.700 6.700l10.600 10.600', crown: 'M4 8l4 4 4-7 4 7 4-4-1.500 10h-13z', hand: 'M8 12V6.500a1.500 1.500 0 0 1 3 0V11M11 10.500V5a1.500 1.500 0 0 1 3 0v5.500M14 11V6.500a1.500 1.500 0 0 1 3 0V14c0 4-2 6-5.500 6S7 18.500 5 14.500c-.8-1.800 1-3 2.200-1.500L8 14', one: 'M9 8l3-2.500V19M8.500 19h7', air: 'M4 17c3-9 6-11 7-8s-3 7 0 7 4-9 9-10', pen: 'M5 19l1-4L16.500 4.500l3 3L9 18z' };
const icon = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const feather = c => `<svg viewBox="0 0 20 60" aria-hidden="true"><path d="M10 0C20 14 20 34 10 50C0 34 0 14 10 0Z" fill="${c}"/><path d="M10 8V60" stroke="#fff8" stroke-width="1.500"/></svg>`;
window.Art = { TEAM, bird, scene, mango, icon, feather, lens, fan, banana, place };
})();
