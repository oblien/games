// Every number of the game. Metres, seconds, radians. Rules read them, the view reads sizes and times. OWNER: core.
export const TICK = 30;

/** Two reefs: up to six nests, seven or eight nests. ring: distance of the nests from the middle. */
export const SIZES = {
  small: { R: 6.5, ring: 5.1, nests: 6, rocks: 5, clams: 11, holes: 3 },
  large: { R: 8, ring: 6.4, nests: 8, rocks: 7, clams: 15, holes: 4 },
};
export const CEIL = 4.6; // swimmers are pushed down above this height

export const ROUND = { day: 140, dusk: 8, night: 82, call: 10, results: 14 };

/** People and bots. cruise and sprint are the original's. */
export const FISH = {
  size: 0.18, body: 0.06, cruise: 1.55, sprint: 3.3, accel: 3.5, dash: 5.25, coast: 1.7,
  breath: 3.2, recover: 2.6, load: 0.05, // share of speed lost per pearl
  string: 5, // most pearls on a string
};
export const RAM = {
  speed: 5, time: 0.34, cool: 2.4, reach: 1.7, cone: 0.62, turn: 7, hit: 0.23,
  stun: 0.8, push: 2.3, safe: 1.5, // seconds nobody can hit you again after a tumble
};
export const PEARL = { white: 1, black: 3, grab: 0.26, wait: 0.45, own: 1.1, life: 14, max: 24 };
export const CLAM = { touch: 0.24, slow: 1.2, pick: 0.4, hear: 1.05, loud: 2.35, shut: 3.6, trap: 1.8, grow: [11, 17], height: 0.14 };
export const GIANT = { first: 20, every: 45, open: 14, warn: 4 };
export const NEST = { r: 0.55, up: 0.24, store: 0.14, safe: 2, rob: 0.8, sting: 2.6, angry: 6 };
export const SHARK = {
  size: 1.3, body: 0.36, cruise: 2.1, lunge: 4.7, time: 0.7, cool: 3.4, turn: 2.6, lungeTurn: 1.7, mouth: 0.5, bite: 0.33, tail: 0.42,
  quarter: 0.25, most: 4, stun: 1.3, spit: 1, cover: 0.75, safe: 2.5, gone: 3,
};
export const EEL = { reach: 0.9, arm: 0.7, rest: 10 };
export const HUNTER = { at: 88, stay: 24, size: 0.7, body: 0.2, cruise: 2.3, lunge: 5.2, time: 0.8, aim: 0.65, turn: 2.4, bite: 0.24, rest: 3.5 };
export const CURRENT = { r: 0.55, push: 2.4 };
