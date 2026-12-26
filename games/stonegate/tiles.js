'use strict';
// The land tiles: 24 kinds, 72 tiles with the start tile. Counts checked against the 2008 rulebook table and an independent list.
// [how many, zones, sides N E S W]. Zones: C city (s: shield), R road, F field (c: the city zones it touches), B abbey.
// Sides list zones clockwise; three zones mean field, road, field.
const KINDS = (() => {
  const C = (s = 0) => s ? { k: 'C', s } : { k: 'C' }, R = { k: 'R' }, B = { k: 'B' }, F = (...c) => ({ k: 'F', c });
  return [
    [2, [F(), R, B], [[0], [0], [0, 1, 0], [0]]],                                             // 0 abbey with a road
    [4, [F(), B], [[0], [0], [0], [0]]],                                                      // 1 abbey
    [1, [C(1)], [[0], [0], [0], [0]]],                                                        // 2 all city
    [4, [C(), F(0), R, F()], [[0], [1, 2, 3], [3], [3, 2, 1]]],                               // 3 city, road straight past it (one is the start)
    [5, [C(), F(0)], [[0], [1], [1], [1]]],                                                   // 4 one city side
    [2, [C(1), F(0), F(0)], [[1], [0], [2], [0]]],                                            // 5 city across, shield
    [1, [C(), F(0), F(0)], [[1], [0], [2], [0]]],                                             // 6 city across
    [3, [C(), C(), F(0, 1)], [[2], [0], [2], [1]]],                                           // 7 two cities, facing
    [2, [C(), C(), F(0, 1)], [[0], [1], [2], [2]]],                                           // 8 two cities, side by side
    [3, [C(), F(0), R, F()], [[0], [1, 2, 3], [3, 2, 1], [1]]],                               // 9 city, road turns right
    [3, [C(), F(0), R, F()], [[0], [1], [1, 2, 3], [3, 2, 1]]],                               // 10 city, road turns left
    [3, [C(), F(0), R, F(), R, F(), R], [[0], [1, 2, 3], [3, 4, 5], [5, 6, 1]]],              // 11 city, village
    [2, [C(1), F(0)], [[0], [1], [1], [0]]],                                                  // 12 corner city, shield
    [3, [C(), F(0)], [[0], [1], [1], [0]]],                                                   // 13 corner city
    [2, [C(1), F(0), R, F()], [[0], [1, 2, 3], [3, 2, 1], [0]]],                              // 14 corner city, road, shield
    [3, [C(), F(0), R, F()], [[0], [1, 2, 3], [3, 2, 1], [0]]],                               // 15 corner city, road
    [1, [C(1), F(0)], [[0], [0], [1], [0]]],                                                  // 16 three city sides, shield
    [3, [C(), F(0)], [[0], [0], [1], [0]]],                                                   // 17 three city sides
    [2, [C(1), F(0), R, F(0)], [[0], [0], [1, 2, 3], [0]]],                                   // 18 three city sides, gate, shield
    [1, [C(), F(0), R, F(0)], [[0], [0], [1, 2, 3], [0]]],                                    // 19 three city sides, gate
    [8, [F(), R, F()], [[0, 1, 2], [2], [2, 1, 0], [0]]],                                     // 20 straight road
    [9, [F(), R, F()], [[0], [0], [0, 1, 2], [2, 1, 0]]],                                     // 21 road turns
    [4, [F(), R, F(), R, F(), R], [[0], [0, 1, 2], [2, 3, 4], [4, 5, 0]]],                    // 22 village, three roads
    [1, [F(), R, F(), R, F(), R, F(), R], [[0, 1, 2], [2, 3, 4], [4, 5, 6], [6, 7, 0]]]       // 23 village, four roads
  ];
})();
const TILES = KINDS.map(k => [k[1], k[2]]);
if (typeof module !== 'undefined') module.exports = { TILES, KINDS };
