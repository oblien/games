// Every number of the rules, in metres, seconds and radians. OWNER: core.
// Measured with tools/matches.mjs. Change a number only together with a run of it, docs/DESIGN.md section 6 lists the targets.

export const TICK = 30, SNAPSHOT_HZ = 15, INPUT_HZ = 15, MAX_PEOPLE = 12;

export const WORM = {
  length: 64, radius: 5, sit: -1.2, // sit: centre of the body above the sand
  seat: 6.5, // the saddle, metres behind the mouth
  step: 0.5, keep: 192, // the path of the head: one point every 0.5 m, 96 m
  cruise: 15, turn: 1, reins: 5, // reins: how fast the steering follows the stick
  // A bite: it roars and turns to its prey by itself (wind, track). Then the eyes flash, the line is fixed and it shoots forward (lunge).
  wind: 0.55, windSpeed: 11, track: 1.5, smell: 36, cone: 0.75,
  lunge: 31.5, lungeTime: 1, lungeTurn: 0.2, tired: 0.8, tiredSpeed: 11,
  mouth: 4.6, mouthFront: 3.6, mouthBack: 1.2, ole: 5, // ole: a dash that ends this close beside the mouth was a show
  buck: 14, gravity: 17, buckEvery: 1.1,
  deep: -6.6, dive: 2.5,
  stun: 3.5, rage: 1.4, // seconds it lies still after a crash, after a tantrum
};
export const TEMPER = { ride: 2, bite: 5, buck: 7, dive: 9, meal: -40, calm: 12, limit: 100 };

export const FOOT = { speed: 7.2, accel: 60, uphill: 0.5, dash: 6.6, dashTime: 0.25, dashSafe: 0.34, dashEvery: 3, radius: 0.5 };
export const BACK = {
  speed: 7.8, side: 5, windy: 0.4, // windy: share of the speed that is left while the worm lunges
  edge: 1.15, slope: 0.62, slide: 6, whip: 0.16, // beyond edge you fall. From slope on you slide. whip: how hard a bend throws you outwards
  rise: 8.4, buried: -3.6, late: 0.12, // body rises faster than this or is deeper than this: hold on, or fly. late: seconds of mercy
  hold: 2.2, regain: 0.8, again: 0.4, // seconds of grip, seconds regained per second, grip needed before you can hold again
};
export const HOOK = { range: 18, time: 0.45, every: 3, miss: 1.2, after: 3 }; // after: seconds until the rope is coiled again when you were thrown
export const SHOVE = { reach: 2.7, push: 4.8, every: 0.7, stun: 0.35, holdCost: 0.6, wide: 1.1, footPush: 7 };
export const SEAT = { grips: 4, regrip: 4, kick: 3.6, kickPush: 6.6, kickEvery: 1.6, kickStun: 0.5, safe: 1, near: 1.3, wide: 0.45 }; // safe: seconds nobody can shove a new rider
export const AIR = { gravity: 22, up: 10.5, side: 6.5, stun: 0.35, spitUp: 19, spitSide: 9, belly: 2.5, safe: 1.5 };
export const ROCK = { radius: 6, top: 1.5, sinkAfter: 8, sink: 1.2, gone: 25, extra: 3.6 };
export const POINTS = { seat: 1, eat: 5, leader: 10, again: 2, dethrone: 5, matador: 5, ole: 2, amber: 1.25, horn: 10, lastCall: 3 };
export const ROUND = { seconds: 240, lastCall: 20 };
export const AMBER = { radius: 7, size: 15, count: 2 };

/** Arena radius and number of worms for a field of n people. */
export const field = (n) => (n <= 5 ? { worms: 1, radius: 90 } : n <= 9 ? { worms: 2, radius: 105 } : { worms: 3, radius: 118 });
