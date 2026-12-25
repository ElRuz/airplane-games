'use strict';
// Floor 4: Dreams
item('bulb', 'i:lamp', ['Stage lamp', 'Лампа для сцены']); item('battery', 'i:battery', ['Battery', 'Батарейка']); item('handmirror', 'i:mirror', ['Silver mirror', 'Серебряное зеркало']); item('wand', 'i:wand', ['Magic wand', 'Волшебная палочка']);
const MASKTALK = i => () => PAPER([[['Only ONE mask', 'Только ОДНА маска'], ['tells the truth.', 'говорит правду.'], ['Sun: “It is under me.”', 'Солнце: «Она подо мной.»'], ['Moon: “Not under me.”', 'Луна: «Она не подо мной.»'], ['Star: “Not under Sun.”', 'Звезда: «Не под Солнцем.»']], [['Now only ONE mask', 'Теперь только ОДНА'], ['tells a lie.', 'маска лжёт.'], ['Sun: “Not under me.”', 'Солнце: «Она не подо мной.»'], ['Moon: “Not under me.”', 'Луна: «Она не подо мной.»'], ['Star: “Under me or Moon.”', 'Звезда: «Подо мной или Луной.»']]][i], { s: 30 });
const HATS = i => { const L = MASKTALK(i)(); return `<svg x="60" y="24" width="280" height="238" viewBox="0 0 400 400" preserveAspectRatio="none">${L}</svg>`; };
const CROSS9 = rng(9).map(i => rng(9).filter(j => j !== i && (j % 3 === i % 3 || (j / 3 | 0) === (i / 3 | 0))));
const SPOTS = (() => { const a = [0, 4, 5, 7], v = Array(9).fill(1); a.forEach(i => [i, ...CROSS9[i]].forEach(j => v[j] ^= 1)); return { n: 3, f: 'i:lamp', link: CROSS9, from: v, a }; })();
ROOMS.push({
  id: 'r13', fl: 4, name: ['The Sleeping Theatre', 'Спящий театр'], ic: 'i:mask', lamp: 1,
  intro: ['Red velvet, golden dust, an empty stage. The show stopped in the middle of a sentence.', 'Красный бархат, золотая пыль, пустая сцена. Спектакль оборвался на полуслове.'],
  theme: { style: 'drape', wall: '#6e2030', wood: '#4a2417', trim: '#dba545', floor: '#6b4026', fl: 'plank', ceil: '#3a1a22', key: '#ffd9a0', lights: [[0, 2.5, -1.5, '#ffd27a', 8], [-2.3, 1.5, 1.8, '#ff9a5a', 5], [2.3, 1.5, 1.8, '#ff9a5a', 5]] },
  things: [
    { m: 'rug', w: 'c', o: { c: '#7c2f3a' } }, { id: 'door', m: 'door', w: 'n', x: 0, lock: 'door', o: { n: '13', c: '#4a1a22' } }, { m: 'curtain', w: 'n', x: -1.95 }, { m: 'curtain', w: 'n', x: 1.95 },
    { id: 'spots', m: 'machine', w: 'e', x: -1.1, lock: 'spots', need: 'bulb', o: { c: '#3a2a2c' }, say: ['The light desk. One lamp is missing.', 'Световой пульт. Не хватает одной лампы.'] }, { id: 'bill', m: 'frame', w: 'e', x: .7, y: 1.8, card: 'bill', o: { w: .9, t: () => CARD('r13', 'bill') } }, { m: 'seat', w: 'e', x: 2, o: { c: '#7c2f3a', w: 1.1 } },
    { id: 'masks', m: 'cabinet', w: 's', x: 0, lock: 'masks', o: { c: '#4a2417' } }, { m: 'statue', w: 's', x: 1.7, o: { c: '#c9a04a' } }, { m: 'statue', w: 's', x: -1.7, o: { c: '#c9a04a' } },
    { id: 'ropes', m: 'panel', w: 'w', x: 1, y: 1.75, lock: 'ropes', o: { c: '#4a2417', w: .9 } }, { id: 'acts', m: 'desk', w: 'w', x: -1, lock: 'acts', o: {} }, { m: 'sconce', w: 'w', x: 0, y: 2 }, { m: 'sconce', w: 'e', x: 1.55, y: 2 }
  ],
  cards: { bill: { n: ['Programme', 'Программа'], s: () => PAPER([['It opens with the masks.', 'Начало: бал масок.'], ['The crown comes last.', 'Корона в самом конце.'], ['The letter comes', 'Письмо приходит'], ['before the love scene.', 'раньше сцены любви.'], ['Right after love: a duel.', 'Сразу после любви: дуэль.']], { s: 29 }) } },
  locks: {
    masks: { k: 'pick', p: { q: [{ fig: '', opts: ['i:sun', 'i:moon', 'i:star'], a: 1, dyn: 0 }, { fig: '', opts: ['i:sun', 'i:moon', 'i:star'], a: 1, dyn: 1 }].map(q => ({ ...q, get fig() { return HATS(q.dyn); } })) }, n: ['Three masks', 'Три маски'], how: ['Under which mask is the lamp hidden? Read what they say. Two rounds.', 'Под какой маской спрятана лампа? Прочти, что они говорят. Два раунда.'], h: [['Try each mask in turn: if the lamp were there, who would tell the truth?', 'Проверь каждую маску: если лампа под ней, кто тогда говорит правду?'], ['Round 1: if it is under Moon, only Star tells the truth. In round 2 check Moon again.', 'Раунд 1: если лампа под Луной, правду говорит только Звезда. Во 2 раунде снова проверь Луну.']], gives: ['bulb'], say: ['Under the mask: a stage lamp.', 'Под маской лежит лампа для сцены.'] },
    ropes: { k: 'ropes', p: G('ropes', 'stage', 1), n: ['Ropes above the stage', 'Верёвки над сценой'], h: [['Start at the star and trace the rope with your finger. Three tangles.', 'Начни от звезды и веди пальцем по верёвке. Клубков три.'], ['Ropes never turn sharply. At a crossing go straight on.', 'Верёвки не ломаются резко. На перекрёстке веди прямо.']] },
    acts: { see: ['bill'], k: 'arrange', p: { a: [0, 1, 2, 3, 4], from: [3, 0, 4, 2, 1], face: icFace(['i:mask', 'i:scroll', 'i:heart', 'i:swords', 'i:crown'], P.yel) }, n: ['The mixed-up play', 'Перепутанная пьеса'], h: [['The programme tells you the order of the scenes.', 'Порядок сцен есть в программе.'], ['Masks, letter, love, duel, crown.', 'Маски, письмо, любовь, дуэль, корона.']] },
    spots: { k: 'lights', p: SPOTS, n: ['Stage lights', 'Огни сцены'], how: ['A tap flips the whole row and the whole column. Light all nine lamps.', 'Нажатие меняет всю строку и весь столбец. Зажги все девять ламп.'], h: [['The order does not matter, and tapping twice does nothing.', 'Порядок не важен, а двойное нажатие ничего не меняет.'], ['Tap the first lamp, the middle one, the one right of it, and the one below the middle.', 'Нажми первую лампу, среднюю, ту, что справа от неё, и ту, что под средней.']] },
    door: { k: 'slide', p: { ...G('slide', 'mask', 0), sc: 2 }, n: ['The way out: the torn poster', 'Выход: разрезанная афиша'], h: [['Do the top row first, then the left column. Then turn the last pieces in a circle.', 'Собери сначала верхний ряд, потом левый столбец. Последние детали двигай по кругу.'], ['The small picture shows how it must look. The gap ends up bottom right.', 'На маленькой картинке видно, что должно выйти. Пустое место окажется справа внизу.']] }
  },
  moths: [['s', 1.7, 1.95, .5], ['e', 2, 1.15, .5], ['w', 0, 2.9, .05, 1]],
  page: ['Tom always clapped at the wrong moment. I would give this whole theatre to hear it once more.', 'Том всегда хлопал не вовремя. Я бы отдала весь этот театр, чтобы услышать это ещё раз.']
});
ROOMS.push({
  id: 'r14', fl: 4, name: ['The Toy Room', 'Комната игрушек'], ic: 'i:bear',
  intro: ['Nobody has played here since 1926. The toys are a little offended.', 'Здесь никто не играл с 1926 года. Игрушки немного обижены.'],
  theme: { style: 'stripe', wall: '#5f94a8', wood: '#8a5a34', trim: '#f0c25a', floor: '#b07a4a', fl: 'plank', ceil: '#e8d9b0', hemi: 1.35, lights: [[0, 2.4, 0, '#ffe0a0', 7]] },
  things: [
    { m: 'rug', w: 'c', o: { c: '#a8465a' } }, { m: 'toy', w: 'c' }, { id: 'door', m: 'door', w: 'n', x: 0, lock: 'door', o: { n: '14', c: '#7a4526' } }, { id: 'robot', m: 'robotM', w: 'n', x: 1.8, lock: 'robot', need: 'battery', say: ['A tin robot. The battery slot in its back is empty.', 'Жестяной робот. Гнездо для батарейки на спине пустое.'] }, { m: 'bed', w: 'n', x: -2, s: .8 },
    { id: 'blocks', m: 'table', w: 'e', x: 0, z: .1, s: .85, lock: 'blocks', o: { c: '#8a5a34', r: .7 } }, { m: 'window', w: 'e', x: 0, y: 2, o: { cur: '#a8465a' } }, { m: 'shelf', w: 'e', x: -1.9, o: { seed: 'toy' } }, { m: 'plant', w: 'e', x: 2 },
    { id: 'marbles', m: 'chest', w: 's', x: -1, lock: 'marbles', o: { c: '#a8465a' } }, { m: 'cabinet', w: 's', x: 1.2, o: { c: '#4f7f8f' } }, { m: 'frame', w: 's', x: -1, y: 1.85, o: { w: .8, bg: '#274d6d', t: () => IC('bear', 200, 200, 300, P.yel) } },
    { id: 'puzzle', m: 'frame', w: 'w', x: 0, y: 1.75, lock: 'puzzle', o: { w: 1.2, bg: '#3a2348', t: () => IC('dragon', 200, 200, 320, P.org) } }, { m: 'seat', w: 'w', x: 0, o: { c: '#4f7f8f', w: 1.4 } }, { m: 'lamp', w: 'w', x: 1.9 }, { m: 'clock', w: 'w', x: -1.8 }
  ],
  cards: {},
  locks: {
    marbles: { k: 'peg', p: G('peg', 'toy', 0), n: ['Jumping marbles', 'Прыгающие шарики'], h: [['Bring marbles from the edge towards the others.', 'Веди шарики с края к остальным.'], ['Do not leave one alone in a corner: nobody can jump over it. Use Start over freely.', 'Не оставляй шарик одного в углу: через него никто не прыгнет. Смело начинай заново.']], gives: ['battery'], say: ['Under the marbles lies a battery.', 'Под шариками лежит батарейка.'] },
    puzzle: { k: 'jig', p: { ...G('jig', 'dragon', 1), sc: 1 }, n: ['The turned picture', 'Повёрнутая картина'], h: [['Begin with the corners: star, moon, fire and gem.', 'Начни с углов: звезда, луна, огонь и камень.'], ['Each corner picture must stand upright. Then join the circle and the dragon.', 'Каждая угловая картинка должна стоять ровно. Потом соедини круг и дракона.']] },
    blocks: { k: 'views', p: G('views', 'city', 1), n: ['Towers of blocks', 'Башни из кубиков'], h: [['A 4 at the edge means 1, 2, 3, 4 going up. A 1 means the tallest tower stands first.', 'Цифра 4 с краю: башни растут 1, 2, 3, 4. Цифра 1: первой стоит самая высокая.'], ['An edge number turns green when its line is full and right.', 'Число с краю зеленеет, когда линия заполнена верно.']] },
    robot: { k: 'robot', p: G('robot', 'tin', 0), n: ['The tin robot', 'Жестяной робот'], h: [['Turn arrows only turn the robot. The straight arrow walks one step.', 'Кривые стрелки только поворачивают робота. Прямая ведёт на один шаг.'], ['Tap Go early to see how far your orders take it. The red line shows the way.', 'Нажимай «Старт» и раньше: красная линия покажет, куда дошёл робот.']] },
    door: { k: 'horse', p: G('horse', 'rocking', 1), n: ['The way out: the wooden horse', 'Выход: деревянный конь'], h: [['Go first to the squares that have the fewest ways out.', 'Сначала иди на клетки, откуда меньше всего ходов.'], ['Tap an earlier number to go back to it.', 'Нажми на прежнее число, чтобы вернуться к нему.']] }
  },
  moths: [['e', 2, 1, .5], ['s', 1.2, 2.15, .35], ['n', -1.05, 2.8, .05, 1]],
  page: ['When I was nine, Tom gave me his tin robot because I was afraid of the dark. He was afraid too. He did not say so.', 'Когда мне было девять, Том отдал мне своего жестяного робота, потому что я боялась темноты. Он тоже боялся. Но не сказал.']
});
const MIRTXT = () => R(0, 0, 400, 400, '#cfe3e6', 0) + R(20, 20, 360, 360, 'none', 20, `stroke="${P.br}" stroke-width="8"`) + `<g transform="translate(400 0) scale(-1 1)">${TX(200, 190, '7254', 130, '#274d6d')}${LN('M70 280H330', '#274d6d', 5)}</g>`;
ROOMS.push({
  id: 'r15', fl: 4, name: ['The Hall of Mirrors', 'Зеркальный зал'], ic: 'i:mirror', lamp: 1,
  intro: ['A hundred of you look back. One of them smiles a second too late.', 'На тебя смотрит сотня твоих отражений. Одно из них улыбается на секунду позже.'],
  theme: { style: 'tile', wall: '#7f9fae', wood: '#3a4a5a', trim: '#cfe3e6', floor: '#4a5f6e', fl: 'check', ceil: '#223540', key: '#dff2ff', hemi: 1.1, lights: [[-2, 2.2, -2, '#9ad8ff', 6], [2, 2.2, 2, '#d0a8ff', 6]] },
  things: [
    { id: 'door', m: 'door', w: 'n', x: 0, lock: 'door', o: { n: '15', c: '#2f4a5a' } }, { m: 'mirror', w: 'n', x: -1.6, y: 1.55 }, { m: 'mirror', w: 'n', x: 1.6, y: 1.55 },
    { id: 'beam', m: 'lens', w: 'c', s: .62, lock: 'beam', need: 'handmirror', say: ['A light cannon. One of its mirrors is missing.', 'Световая пушка. Не хватает одного зеркала.'] },
    { id: 'twins', m: 'mirror', w: 'e', x: 0, y: 1.6, lock: 'twins', o: { w: 1.3, h: 1.9 } }, { m: 'pillar', w: 'e', x: -1.8, o: { c: '#a8bcc6' } }, { m: 'pillar', w: 'e', x: 1.8, o: { c: '#a8bcc6' } },
    { id: 'odd', m: 'chest', w: 's', x: 0, lock: 'odd', o: { c: '#3a4a5a' } }, { m: 'mirror', w: 's', x: -1.6, y: 1.55 }, { m: 'mirror', w: 's', x: 1.6, y: 1.55 }, { m: 'mirror', w: 's', x: 0, y: 1.85, o: { w: .9, h: 1 } },
    { id: 'back', m: 'frame', w: 'w', x: 1.2, y: 1.8, card: 'back', o: { w: .95, t: MIRTXT } }, { id: 'safe', m: 'safe', w: 'w', x: -.6, lock: 'safe', o: { c: '#2f4a5a' } }, { m: 'crystal', w: 'w', x: -2.1, o: { c: '#a8d8ff' } }
  ],
  cards: { back: { n: ['Number in the glass', 'Число в зеркале'], s: MIRTXT } },
  locks: {
    odd: { k: 'reflect', p: G('reflect', 'hall', 1), n: ['The false reflection', 'Ложное отражение'], h: [['Turn the picture in your head until it stands upright.', 'Поверни картинку в уме, чтобы она встала ровно.'], ['Only the mirror image then looks the other way.', 'Только отражение будет смотреть в другую сторону.']], gives: ['handmirror'], say: ['In the chest lies a small silver mirror.', 'В сундуке лежит маленькое серебряное зеркало.'] },
    safe: { see: ['back'], k: 'wheel', p: code('7254'), n: ['The mirror safe', 'Зеркальный сейф'], h: [['The number on the wall is written as in a mirror.', 'Число на стене написано, как в зеркале.'], ['Read it from right to left: 7, 2, 5, 4.', 'Прочти справа налево: 7, 2, 5, 4.']] },
    twins: { k: 'twins', p: G('twins', 'glass', 0), n: ['You and your reflection', 'Ты и твоё отражение'], h: [['Use a wall to hold one of you still while the other walks on.', 'Пусть стена держит одного на месте, пока другой идёт.'], ['Get the row right with up and down first, then work on left and right.', 'Сначала выставь ряды ходами вверх и вниз, потом займись лево и право.']] },
    beam: { k: 'laser', p: G('laser', 'hall2', 2), n: ['The light cannon', 'Световая пушка'], h: [['Follow the light and turn the first mirror where it goes wrong.', 'Иди за светом и поверни первое зеркало, где он сбивается.'], ['Look at a gem: which mirrors are in its row or column?', 'Посмотри на камень: какие зеркала стоят в его строке или столбце?']] },
    door: { k: 'spin', p: G('spin', 'hall', 2), n: ['The way out: four wheels', 'Выход: четыре колеса'], h: [['Three turns forward are the same as one turn back.', 'Три поворота вперёд равны одному назад.'], ['Finish one corner of the picture, then turn only wheels that do not touch it.', 'Собери один угол картинки, потом крути колёса, которые его не задевают.']] }
  },
  moths: [['w', -2.1, 1.35, .5], ['s', 1.6, .55, .15], ['n', -1.6, 2.75, .05, 1]],
  page: ['I built the mirrors so Tom would never be alone. He said: Ada, I would rather have one of you.', 'Я построила зеркала, чтобы Том никогда не был один. Он сказал: Ада, лучше бы ты была одна, но рядом.']
});
ROOMS.push({
  id: 'r16', fl: 4, name: ['The Wizard’s Tower', 'Башня волшебника'], ic: 'i:hatwiz',
  intro: ['The hotel magician checked in for one night. The bill is now nine metres long.', 'Фокусник заселился в отель на одну ночь. Его счёт уже длиной девять метров.'],
  theme: { style: 'stone', wall: '#6a5f8a', wood: '#46305a', trim: '#e0b85a', floor: '#4d4664', fl: 'slab', ceil: '#241f3a', band: '#33285a', glyph: ['i:star', 'i:moon', 'i:potion', 'i:owl', 'i:spellbook', 'i:crystal'], key: '#e0c8ff', hemi: 1, mote: '#d8b8ff', lights: [[-2.1, 1.6, 1.8, '#b58cff', 7], [2.2, 1.6, -1.6, '#6ad0ff', 6]] },
  things: [
    { m: 'rug', w: 'c', o: { c: '#3a2a6a' } }, { m: 'cauldron', w: 'c' }, { id: 'door', m: 'door', w: 'n', x: 0, lock: 'door', o: { n: '16', c: '#46305a' } }, { m: 'shelf', w: 'n', x: -1.8, o: { seed: 'wz' } }, { m: 'crystal', w: 'n', x: 1.7, o: { c: '#b58cff' } },
    { id: 'square', m: 'cabinet', w: 'e', x: -.9, lock: 'square', o: { c: '#46305a' } }, { m: 'window', w: 'e', x: .9, y: 2, o: { t: NIGHTWIN } }, { m: 'plant', w: 'e', x: 2.2, o: { p: '#5a3a7a' } },
    { id: 'ball', m: 'table', w: 's', x: 0, z: .1, s: .9, lock: 'ball', o: { c: '#46305a', r: .6 } }, { id: 'orb', m: 'globe', w: 's', x: 0, y: .72, z: .45 }, { m: 'pillar', w: 's', x: 1.8, o: { c: '#8a80a8' } }, { m: 'pillar', w: 's', x: -1.8, o: { c: '#8a80a8' } },
    { id: 'rune', m: 'frame', w: 'w', x: 1, y: 1.75, lock: 'rune', need: 'wand', o: { w: 1.1, bg: '#241f3a', t: () => IC('spellbook', 200, 200, 300, '#b58cff') }, say: ['A sign glows on the wall and waits for a wand.', 'На стене мерцает знак и ждёт волшебную палочку.'] }, { id: 'scale', m: 'desk', w: 'w', x: -1.1, lock: 'scale', o: {} }
  ],
  cards: {},
  locks: {
    square: { k: 'magic', p: G('magic', 'wizard', 1), n: ['The magic square', 'Магический квадрат'], h: [['Find a line with two numbers. What is missing to make 15?', 'Найди линию, где уже есть два числа. Сколько не хватает до 15?'], ['The middle is always 5, and the corners are always 2, 4, 6 and 8.', 'В центре всегда 5, а в углах всегда 2, 4, 6 и 8.']], gives: ['wand'], say: ['A magic wand. It hums a little.', 'Волшебная палочка. Она тихонько гудит.'] },
    scale: { k: 'rank', p: G('rank', 'wizard', 1), n: ['The animal scales', 'Весы для зверей'], h: [['Who is never on the heavy side? That one is the lightest.', 'Кто ни разу не перевесил? Он самый лёгкий.'], ['Build a chain: each scale joins two neighbours.', 'Построй цепочку: каждые весы соединяют двух соседей.']] },
    ball: { k: 'mm', p: G('mm', 'crystal', 1), n: ['The crystal ball', 'Хрустальный шар'], h: [['Change only one or two signs at a time and watch the dots.', 'Меняй по одному или два знака и смотри на точки.'], ['The same sign may appear twice.', 'Один и тот же знак может встретиться дважды.']] },
    rune: { k: 'rune', p: G('rune', 'tower', 1), n: ['The sign on the wall', 'Знак на стене'], h: [['Count the lines at each dot. Start at a dot with an odd number of lines.', 'Посчитай линии у каждой точки. Начни с точки, где их нечётное число.'], ['Two dots have an odd number. You start at one and end at the other.', 'Таких точек две. На одной начнёшь, на другой закончишь.']] },
    door: { k: 'tubes', p: G('tubes', 'wizard', 2), n: ['The way out: coloured potions', 'Выход: цветные зелья'], h: [['Empty one glass completely as soon as you can.', 'Как можно скорее полностью освободи один стакан.'], ['Never pour onto a colour you will need again soon.', 'Не лей на цвет, который скоро понадобится.']] }
  },
  moths: [['n', 1.7, 1.4, .5], ['e', 2.2, 1.1, .5], ['s', 0, 2.9, .05, 1]],
  page: ['The magician knew every trick except one: how to say goodbye. We had that in common.', 'Фокусник знал все фокусы, кроме одного: как прощаться. В этом мы были похожи.']
});
