// Two languages. Each phone has its own; names keep the same picture, so an English and a Russian phone can play together.
(function () {
  const TL = window.TL = window.TL || {}; const KEY = 'plane-games-lang';
  const read = () => { try { return localStorage.getItem(KEY) === 'ru'; } catch (e) { return false; } };
  TL.ru = read(); TL.L = (en, ru) => (TL.ru ? ru : en);
  TL.setLang = (ru) => { TL.ru = ru; document.documentElement.lang = ru ? 'ru' : 'en'; try { localStorage.setItem(KEY, ru ? 'ru' : 'en'); } catch (e) { /* private mode */ } };
  document.documentElement.lang = TL.ru ? 'ru' : 'en';
  const D = { // inner name: [English, Russian]
    Owl: ['Owl', 'Сова'], Fox: ['Fox', 'Лиса'], Carp: ['Fish', 'Рыба'], Stag: ['Deer', 'Олень'], Snake: ['Snake', 'Змея'], Turtle: ['Turtle', 'Черепаха'], Raven: ['Raven', 'Ворон'], Wolf: ['Wolf', 'Волк'], Rabbit: ['Rabbit', 'Заяц'], Bear: ['Bear', 'Медведь'],
    Salt: ['Salt', 'Соль'], Honey: ['Honey', 'Мёд'], Moss: ['Leaf', 'Лист'], Bone: ['Bone', 'Кость'], Feather: ['Feather', 'Перо'], Pearl: ['Pearls', 'Жемчуг'], Ember: ['Fire', 'Огонь'], Venom: ['Poison', 'Яд'],
    Shield: ['Shield', 'Щит'], Mirror: ['Mirror', 'Зеркало'], Spear: ['Spear', 'Копьё'], Song: ['Harp', 'Арфа'], Chain: ['Chain', 'Цепь'], Leap: ['Jump', 'Прыжок'],
    Ash: ['Fire', 'Огонь'], Brook: ['Wave', 'Волна'], Gale: ['Wind', 'Ветер'], Flint: ['Stone', 'Камень'], Thorn: ['Leaf', 'Лист'], Echo: ['Bell', 'Колокол'],
    Tiger: ['Tiger', 'Тигр'], Heron: ['Heron', 'Цапля'], Monkey: ['Monkey', 'Обезьяна'], Ox: ['Bull', 'Бык'], Moth: ['Butterfly', 'Бабочка'], Toad: ['Frog', 'Лягушка'],
    Flame: ['Fire', 'Огонь'], Wave: ['Wave', 'Волна'], Leaf: ['Leaf', 'Лист'], Star: ['Star', 'Звезда'], Moon: ['Moon', 'Луна'], Key: ['Key', 'Ключ'], Sun: ['Sun', 'Солнце'], Crown: ['Throne', 'Трон'],
    red: ['red', 'красный'], gold: ['yellow', 'жёлтый'], blue: ['blue', 'синий'], white: ['white', 'белый'], green: ['green', 'зелёный'], violet: ['purple', 'фиолетовый'],
    fire: ['fire', 'огонь'], water: ['water', 'вода'], wind: ['wind', 'ветер'], stone: ['stone', 'камень'],
    knotted: ['with a knot', 'с узлом'], beaded: ['with beads', 'с бусинами'], plain: ['plain', 'гладкая'],
    'no horns': ['no horns', 'без рогов'], 'two horns': ['two horns', 'два рога'], 'a crown': ['a crown', 'корона'], open: ['open', 'открыта'], shut: ['closed', 'закрыта'] };
  TL.N = (k) => (D[k] ? D[k][TL.ru ? 1 : 0] : k); TL.DICT = D;
  const G = { red: 'красного', gold: 'жёлтого', blue: 'синего', white: 'белого', green: 'зелёного', violet: 'фиолетового' }, PL = { red: 'красные', gold: 'жёлтые', green: 'зелёные', white: 'белые' };
  TL.colOf = (c) => `${G[c]} цвета`; TL.eyes = (c) => (TL.ru ? PL[c] : TL.N(c));
})();
