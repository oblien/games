// Numbers and names of the rules. Seconds and metres everywhere. Contract: append, never rename.
// Lines marked "original" are values of the captured game and were tuned by its makers. Change them last.

export const TICK = 60; // steps per second for cars and storm, on every page

/** Car state. */
export const MODE = Object.freeze({ Ground: 0, Air: 1, Lifted: 2 });
export const PHASE = Object.freeze({ Ready: 'ready', Storm: 'storm', Over: 'over' });
/** Only for the original view code: are we standing on the start line? */
export const LINE = Object.freeze({ Off: 'off', Waiting: 'waiting', Next: 'next' });

export const CAR = Object.freeze({ // original
  topSpeed: 28, roadTopSpeed: 31, boostTopSpeed: 38, reverseSpeed: 8,
  push: 17, boostPush: 7.5, brake: 19, coast: 4.5,
  grip: 5.6, driftGrip: 2.1, driftTurn: 3.1, driftDrag: 9, driftFills: 3.2, cornering: 35, looseGrip: 1.1,
  gravity: 21, rideHeight: 0, boostSeconds: 2.6, boostRefillSeconds: 7,
});
export const SLAM = Object.freeze({ // original
  windUp: 0.95, lunge: 0.3, closing: 0.14, speed: 15, cooldown: 2.4,
  along: 3.4, across: 3.7, pass: 8,
  counterShove: 13, counterHop: 10.4, missLoose: 0.9,
  shove: 21, hop: 4.6, spin: 1.6, shoveLoose: 0.95, slides: 1.5, slidesNear: 31,
});
export const EDGE = 720; // original. Beyond it a car is turned back

/** The storm pulls within PULL_FAR and lifts below LIFT. */
export const PULL_FAR = 92; // original
export const LIFT = 22; // original
export const RIDE_SECONDS = 1.9; // original
export const BREAK_FREE_AFTER = 0.7; // original
export const THROW_DISTANCE = 50; // original
export const THROW_UP = 9; // original

export const RINGS = Object.freeze([{ within: 28, times: 3 }, { within: 36, times: 2 }]); // original
export const timesFor = (distance) => RINGS.find((r) => Math.round(distance) <= r.within)?.times ?? 1;
/** Share of the points for the three closest cars. */
export const PAY = Object.freeze([1, 0.5, 0.25]); // original
export const RATE = 50; // original, points per second
export const rateFor = (distance) => RATE * timesFor(distance);

export const BODIES = Object.freeze([
  { id: 'wagon', name: 'Wagon', model: 'wagon' },
  { id: 'pickup', name: 'Pickup', model: 'pickup' },
  { id: 'hatch', name: 'Hatchback', model: 'hatch' },
]);
export const PAINTS = Object.freeze([
  { id: 'red', name: 'Red', color: '#dd2a1b', panel: 0 },
  { id: 'orange', name: 'Orange', color: '#ff8420', panel: 11 },
  { id: 'blue', name: 'Blue', color: '#2475ea', panel: 3 },
  { id: 'yellow', name: 'Yellow', color: '#f5c211', panel: 1 },
  { id: 'teal', name: 'Teal', color: '#13ab93', panel: 0 },
  { id: 'bone', name: 'White', color: '#eae6dc', panel: 3 },
  { id: 'purple', name: 'Purple', color: '#a722cf', panel: 13 },
  { id: 'lime', name: 'Lime', color: '#93c91f', panel: 11 },
  { id: 'pink', name: 'Pink', color: '#ff7fb0', panel: 11 },
  { id: 'sky', name: 'Sky blue', color: '#39c8f2', panel: 0 },
  { id: 'rust', name: 'Brown', color: '#6b3517', panel: 12 },
  { id: 'tar', name: 'Black', color: '#3d3f45', panel: 11 },
]);
const wrap = (i, n) => ((i % n) + n) % n;
export const bodyOf = (i) => BODIES[wrap(i, BODIES.length)];
export const paintOf = (i) => PAINTS[wrap(i, PAINTS.length)];
