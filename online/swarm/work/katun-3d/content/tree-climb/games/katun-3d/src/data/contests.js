// Contests on the threshing floor between the seasons. Everybody plays, 11 seconds.
// Rules live in src/sim/contests/<id>.js, the props in src/actors/contest.js.

export const CONTESTS = Object.freeze([
  { id: 'ring', name: 'Ram Ring', how: 'Bato charges whoever shouted last. Stay inside!', key: 'shout', radius: 6.5, chargeMs: 1600 },
  { id: 'stone', name: 'Stone Throw', how: 'Hold USE, let go in the gold', key: 'use', swingMs: 900, gold: [0.78, 0.9], throws: 2 },
  { id: 'shear', name: 'Shear Derby', how: 'Hold USE beside your giant ewe', key: 'use', needMs: 6000, boltMs: 1200 },
  { id: 'cheese', name: 'Hold the Cheese', how: 'Have it when the horn blows', key: 'use' },
]);
export const CONTEST_IDS = Object.freeze(CONTESTS.map((c) => c.id));
export const contest = (id) => CONTESTS.find((c) => c.id === id) ?? CONTESTS[0];
/** One Village plays them against a target instead of other houses: share of the best possible result that wins the bonus card. */
export const PAR = Object.freeze({ ring: 0.5, stone: 0.75, shear: 0.8, cheese: 0.4 });
