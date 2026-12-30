'use strict';
// All words, English and Russian side by side. L(en, ru) picks one.
const RU = Lang.ru, L = (en, ru) => RU ? ru : en;
const pl = (n, en1, en2, a, b, c) => RU ? (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && !(n % 100 > 11 && n % 100 < 15) ? b : c) : n === 1 ? en1 : en2;
const TX = {
  title: L('Saltwind Isle', 'Остров Солёных Ветров'), res: RU ? ['Дерево', 'Глина', 'Шерсть', 'Зерно', 'Руда'] : ['Wood', 'Brick', 'Wool', 'Grain', 'Ore'],
  things: { road: L('Road', 'Дорога'), village: L('Village', 'Деревня'), town: L('Town', 'Город'), card: L('Secret card', 'Тайная карта') },
  afford: RU ? { road: 'дорогу', village: 'деревню', town: 'город', card: 'тайную карту' } : {},
  cards: {
    guard: [L('Guard', 'Стража'), L('Move the bandit to another tile. Then take one random card from a player living next to it.', 'Перенеси разбойника на другую клетку. Затем возьми случайную карту у того, кто живёт рядом с ней.')],
    roads: [L('Road crew', 'Дорожники'), L('Build two roads for free.', 'Построй две дороги бесплатно.')],
    harvest: [L('Windfall', 'Подарок'), L('Take any two resources from the bank.', 'Возьми из банка любые два ресурса.')],
    market: [L('Buyout', 'Скупка'), L('Name one resource. Everyone gives you all of theirs.', 'Назови один ресурс. Все отдают тебе весь этот ресурс.')],
    landmark: [L('Landmark', 'Чудо острова'), L('Worth 1 point. It stays secret and counts by itself, you never have to play it.', 'Даёт 1 очко. Остаётся в тайне и считается само, играть её не нужно.')]
  },
  longRoad: L('Longest Road', 'Самая длинная дорога'), bigGuard: L('Largest Guard', 'Самая большая стража'), bots: RU ? ['Финн', 'Рута', 'Бо', 'Ида', 'Отто', 'Мила', 'Нильс'] : ['Finn', 'Ruta', 'Bo', 'Ida', 'Otto', 'Mila', 'Nils'],
  land: { forest: L('Forest', 'Лес'), hills: L('Clay hills', 'Глиняные холмы'), pasture: L('Pasture', 'Пастбище'), fields: L('Fields', 'Поля'), mountains: L('Mountains', 'Горы'), desert: L('Desert', 'Пустыня') }
};
