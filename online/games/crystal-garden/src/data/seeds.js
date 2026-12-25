// What a crystal can become. Drops are W water, I iron, C copper, M manganese, S sulphur.
// Treasures are the original 7-dose recipes, shortened to four drops. Every seed has three, all different within the seed.
export const DROPS = Object.freeze([
  { id: 'W', name: 'Water', color: '#289bce', shape: 'drop', weight: 30 },
  { id: 'I', name: 'Iron', color: '#d0533a', shape: 'square', weight: 17.5 },
  { id: 'C', name: 'Copper', color: '#1f9e84', shape: 'triangle', weight: 17.5 },
  { id: 'M', name: 'Manganese', color: '#9967c3', shape: 'diamond', weight: 17.5 },
  { id: 'S', name: 'Sulphur', color: '#e8b021', shape: 'circle', weight: 17.5 },
]);
export const W = 0, I = 1, C = 2, M = 3, S = 4;
const n = (text) => { const c = [0, 0, 0, 0, 0]; for (const ch of text) c['WICMS'.indexOf(ch)]++; return Object.freeze(c); };
const seed = (name, color, treasures, plain, myth) => Object.freeze({
  name, color, myth, plain: Object.freeze(plain),
  treasures: Object.freeze(treasures.map(([kind, drops, points]) => Object.freeze({ kind, drops, need: n(drops), points }))),
});
/** plain: gem by the most common drop W I C M S */
export const SEEDS = Object.freeze([
  seed('Morning Dew', '#1eb9ed', [[34, 'WWCM', 10], [35, 'CCWS', 8], [39, 'CCWW', 8]], [0, 13, 19, 5, 4], 24),
  seed('Sun Dapple', '#fba331', [[40, 'SSWW', 8], [44, 'MMWW', 6], [30, 'IIWM', 8]], [16, 8, 10, 21, 3], 25),
  seed('Sunset Glow', '#fe6188', [[31, 'WSSI', 8], [38, 'IIMM', 8], [45, 'SSMM', 10]], [2, 18, 12, 6, 22], 26),
  seed('Dusk', '#9a58ed', [[36, 'MMWC', 10], [41, 'CCWS', 10], [46, 'WWCC', 8]], [15, 17, 23, 5, 9], 27),
  seed('Young Leaf', '#14cc94', [[32, 'WWIC', 6], [33, 'SSIC', 6], [42, 'IIWW', 6]], [20, 1, 11, 7, 8], 28),
  seed('Snowflake', '#72a7dc', [[29, 'WWMM', 6], [37, 'WWCS', 10], [43, 'WWSS', 8]], [14, 4, 0, 15, 19], 24),
]);
