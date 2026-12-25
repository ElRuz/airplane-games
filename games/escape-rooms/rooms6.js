'use strict';
// Secret rooms: the cellar (30 golden moths) and the morning garden (after the ending)
item('net', 'i:lantern', ['Moth lantern', 'Фонарь для мотыльков']); item('spoon', 'i:honey', ['Jar of jam', 'Банка варенья']);
const JARS = () => R(0, 0, 400, 400, '#2a2420', 0) + [[100, 4], [200, 7], [300, 2]].map(([x, n]) => R(x - 40, 70, 80, 150, '#cfe3e633', 18, `stroke="${P.br}" stroke-width="4"`) + R(x - 34, 54, 68, 18, P.br, 4) + rng(n).map(i => IC('butterfly', x + (i % 2 ? 17 : -17), 96 + (i >> 1) * 33, 28, P.yel)).join('')).join('') + TXS(200, 280, ['From the emptiest jar', 'От самой пустой банки'], 29, P.wht) + TXS(200, 325, ['to the fullest', 'к самой полной'], 29, P.wht);
ROOMS.push({
  id: 'r21', fl: 6, name: ['The Moth Cellar', 'Подвал мотыльков'], ic: 'i:butterfly', lamp: 1, lockd: ['Find 30 golden moths to open this door.', 'Найди 30 золотых мотыльков, чтобы открыть эту дверь.'], open: () => mothN() >= 30,
  intro: ['So this is where the moths come from. Mind your head.', 'Так вот откуда берутся мотыльки. Береги голову.'],
  theme: { style: 'stone', wall: '#6a6052', wood: '#4a3420', trim: '#c9923a', floor: '#4a4236', fl: 'slab', ceil: '#2a241c', band: '#3a3020', glyph: ['i:butterfly', 'i:moon', 'i:leaf'], hemi: .95, key: '#ffd9a0', mote: '#ffd75a', lights: [[-2, 1.5, 0, '#ffc04a', 7], [2.2, 1.5, 1.5, '#ffc04a', 6]] },
  things: [
    { m: 'rug', w: 'c', o: { c: '#6b4a1c' } }, { id: 'door', m: 'door', w: 'n', x: 0, lock: 'door', o: { n: 'i:butterfly', c: '#4a3420' } }, { m: 'barrel', w: 'n', x: -1.6, o: { n: 'i:grapes' } }, { m: 'barrel', w: 'n', x: 1.7, o: { n: 'i:honey' } }, { m: 'crate', w: 'n', x: 2.4 },
    { id: 'jars', m: 'frame', w: 'e', x: .9, y: 1.7, card: 'jars', o: { w: .95, t: JARS } }, { id: 'safe', m: 'safe', w: 'e', x: -.9, lock: 'safe', o: { c: '#4a4436' } }, { m: 'rack', w: 'e', x: .9, y: .8, o: { it: ['#7c2f3a', '#3a5a3a', '#7c2f3a', '#8a6a2c'] } },
    { id: 'tunnels', m: 'chest', w: 's', x: 0, lock: 'tunnels', need: 'net', o: { c: '#4a3420' }, say: ['Something flutters inside. It is dark in there. A lantern would help.', 'Внутри что-то шуршит. Там темно. Пригодился бы фонарь.'] }, { m: 'pillar', w: 's', x: -1.7, o: { c: '#7a7060' } }, { m: 'pillar', w: 's', x: 1.7, o: { c: '#7a7060' } },
    { id: 'robot', m: 'robotM', w: 'w', x: 1.2, lock: 'robot' }, { id: 'key', m: 'machine', w: 'w', x: -.8, lock: 'key', o: { c: '#4a4032' } }
  ],
  cards: { jars: { n: ['Three jars', 'Три банки'], s: JARS } },
  locks: {
    safe: { see: ['jars'], k: 'wheel', p: code('247'), n: ['The cellar safe', 'Сейф в подвале'], h: [['Count the moths in each jar.', 'Посчитай мотыльков в каждой банке.'], ['2, 4, 7.', '2, 4, 7.']], gives: ['net'], say: ['A lantern that moths follow.', 'Фонарь, за которым летят мотыльки.'] },
    robot: { k: 'robot', p: G('robot', 'cellar', 2), n: ['The cellar robot', 'Робот в подвале'], h: [['Star first, flag second. Plan the way with your finger.', 'Сначала звезда, потом флажок. Проведи путь пальцем.'], ['Tap Go to test a part of the way.', 'Нажми «Старт», чтобы проверить часть пути.']] },
    key: { k: 'cut', p: G('cut', 'cellar', 2), n: ['The rusty key', 'Ржавый ключ'], h: [['Find a pin whose neighbours leave it only one gap.', 'Найди штифт, которому соседи оставляют только одну щель.'], ['From there work outwards, one step at most each time.', 'Оттуда иди к краям, каждый раз не больше чем на шаг.']] },
    tunnels: { k: 'maze', p: G('maze', 'moths', 2), n: ['Moth tunnels', 'Ходы мотыльков'], h: [['Follow one wall all the way.', 'Всё время иди вдоль одной стены.'], ['Seen the door already? Remember it and look for the key.', 'Дверь уже видно? Запомни её и ищи ключ.']] },
    door: { k: 'views', p: G('views', 'cellar', 2), n: ['The way out: stacked crates', 'Выход: башни из ящиков'], h: [['A 1 means the tallest stands right there. A 4 means 1, 2, 3, 4.', 'Цифра 1: самая высокая прямо здесь. Цифра 4: идут 1, 2, 3, 4.'], ['Then use the rule: every number once in each line.', 'Потом вспомни правило: каждое число один раз в линии.']] }
  },
  moths: [['n', -1.6, 1.05, .4], ['s', 1.7, .3, .55], ['w', 1.2, 2.1, .1, 1]],
  page: ['Every golden moth is one minute I stole from the clocks. I could not throw them away. So I let them fly.', 'Каждый золотой мотылёк это минута, которую я украла у часов. Я не смогла их выбросить. И отпустила летать.']
});
ROOMS.push({
  id: 'r22', fl: 6, name: ['The Morning After', 'Утро'], ic: 'i:sunflower', lockd: ['Open all one hundred locks first.', 'Сначала открой все сто замков.'], open: () => !!sv.end,
  intro: ['Sunlight. Coffee. An old woman waves at you from the garden table. She has made five more puzzles. Old habits.', 'Солнце. Кофе. Старая женщина машет тебе из-за садового столика. Она придумала ещё пять загадок. Привычка.'],
  theme: { style: 'glass', wall: '#8a6b50', wood: '#6b4a30', trim: '#9fc08a', floor: '#b0a888', fl: 'slab', ceil: '#7fb8d0', sky: '#cfeeff', gnd: '#5a8a45', hemi: 1.7, key: '#fff2c8', keyI: 48, mote: '#fff0a0', lights: [] },
  things: [
    { m: 'table', w: 'c', s: .8, o: { c: '#e8dcc0', r: .75 } }, { id: 'cup', m: 'pad', w: 'c', y: .64, x: 0, z: 0, o: { t: IC('cup', 200, 200, 300, P.br) }, say: ['Ada says: it is still warm. I had forgotten that tea can be warm.', 'Ада говорит: он ещё тёплый. А я и забыла, что чай бывает тёплым.'] },
    { id: 'door', m: 'door', w: 'n', x: 0, lock: 'door', o: { n: 'i:sun', c: '#6b8a4a' } }, { m: 'plant', w: 'n', x: -1.4, o: { fl: '#f3c53f' } }, { m: 'plant', w: 'n', x: 1.4, o: { fl: '#ee8fae' } }, { m: 'tree', w: 'n', x: 2.5, o: { c: '#6ba35c' } },
    { id: 'beds', m: 'crate', w: 'e', x: -1, lock: 'beds', o: { c: '#6b8a4a' } }, { id: 'menu', m: 'frame', w: 'e', x: .8, y: 1.7, card: 'menu', o: { w: .85, t: () => CARD('r22', 'menu') } }, { m: 'plant', w: 'e', x: 2.2, o: { fl: '#df5a45' } },
    { id: 'path', m: 'panel', w: 's', x: 0, y: 1.6, lock: 'path', o: { c: '#6b8a4a' } }, { m: 'tree', w: 's', x: 1.8, o: { c: '#ee8fae' } }, { m: 'tree', w: 's', x: -1.8, o: { c: '#8fc46a' } },
    { id: 'birds', m: 'cabinet', w: 'w', x: .9, lock: 'birds', o: { c: '#8a6b50' } }, { id: 'horse', m: 'machine', w: 'w', x: -.9, lock: 'horse', need: 'spoon', o: { c: '#6b8a4a' }, say: ['The garden gate squeaks for something sweet.', 'Садовая калитка скрипит и просит сладкого.'] }
  ],
  cards: { menu: { n: ['Breakfast menu', 'Меню завтрака'], s: () => PAPER([['Apples', 'Абрикосы'], ['Dates', 'Дыня'], ['Almonds', 'Апельсины'], ['Read what comes first!', 'Важно то, что в начале!']], { s: 38 }) } },
  locks: {
    birds: { k: 'reflect', p: G('reflect', 'birds', 2), n: ['Pictures in the pond', 'Картинки в пруду'], h: [['Turn it upright in your head first.', 'Сначала поверни картинку в уме ровно.'], ['The reflection looks the other way.', 'Отражение смотрит в другую сторону.']], gives: ['spoon'], say: ['Strawberry jam. The best key there is.', 'Клубничное варенье. Лучший ключ на свете.'] },
    beds: { k: 'flood', p: G('flood', 'garden', 2), n: ['The flower bed', 'Клумба'], h: [['Reach the middle first, then the far corner.', 'Сначала доберись до середины, потом до дальнего угла.'], ['Leave a colour for last if only small bits of it remain.', 'Цвет, от которого остались крошки, оставь напоследок.']] },
    path: { k: 'rune', p: G('rune', 'garden', 2), n: ['One walk through the garden', 'Одна прогулка по саду'], h: [['Start at a dot where an odd number of paths meet.', 'Начни с точки, где сходится нечётное число дорожек.'], ['Do not close a corner before you have used all its paths.', 'Не уходи из угла насовсем, пока не пройдены все его дорожки.']] },
    horse: { k: 'horse', p: G('horse', 'garden', 2), n: ['Tom’s wooden horse', 'Деревянный конь Тома'], h: [['Go first to the squares with the fewest ways out.', 'Сначала иди на клетки, откуда меньше всего ходов.'], ['Tap an earlier number to go back.', 'Нажми на прежнее число, чтобы вернуться.']] },
    door: { see: ['menu'], k: 'wheel', p: word('ADA', 'АДА'), how: ['Who made breakfast? Three letters.', 'Кто приготовил завтрак? Три буквы.'], n: ['The garden gate', 'Садовая калитка'], h: [['Look at the first letter of each dish.', 'Посмотри на первую букву каждого блюда.'], ['ADA.', 'АДА.']] }
  },
  moths: [['n', 2.5, 2.3, .6], ['s', -1.8, 1.9, .9], ['e', 2.2, 1.3, .5]],
  page: ['No more locks. From today I make doors.', 'Больше никаких замков. С сегодняшнего дня я делаю двери.']
});
