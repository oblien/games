// Every number that shapes the game. No logic here. Units: 1 unit is about 1 cm, an ant is 1.1 long. Seconds, radians.
export const SLOTS = 8; // people and bots who steal
export const MAX_ANTS = 64; // places in the ant list. Which place belongs to whom is secret
export const TICK = 30;

export const MOVE = {
  walk: 2.4, // the pace of every ant and every suit
  run: 4.1, // only suits run. Nobody else ever does, except ants that chase
  bare: 4.7, // a bug without its suit
  chase: 3.9, // ants after a bare bug
  heavy: 3.0, // fastest pace with royal jelly or three crumbs
  guard: 3.3, // the inspector
  turn: 3.4, // most radians per second, for everybody
  accel: 11,
  body: 0.31, // ants push each other apart below two bodies
};

export const ROUND = {
  len: 210,
  thinAt: 0.5, // from this share of the round on, real ants go to bed and do not come back
  thinTo: 0.45, // share of the ants that is left at the end
  jellyAt: 50, // seconds before the end the queen puts out royal jelly
  jellyAgain: 9, // seconds after one was brought home
};
/** Real ants at the start for 1..8 suits, bots included. */
export const CROWD = [24, 26, 28, 30, 32, 36, 40, 44];

/** crumbs[n]: what a load of n crumbs pays. Real ants never carry more than one. */
export const POINTS = { crumbs: [0, 1, 3, 6], unzip: 3, crown: 5, grab: 1, caught: -1, torn: -1, jelly: 5, check: 2 };

export const SUIT = {
  reach: 1.35, // bite distance from centre to centre
  cone: 1.1, // half angle in front of you that a bite covers
  lunge: 0.45, // seconds everybody can see you bite
  biteCool: 1.2,
  hold: 0.7, // seconds you stand still after a successful unzip
  work: 0.5, // picking up and putting down
  squeeze: 0.45, // going into a crack with nothing
  stuck: [0, 0.75, 1.05, 1.35], // extra seconds with 1, 2, 3 crumbs. Your behind wiggles in the wall. This is when they get you
  away: 1.6, // seconds behind the wall before you come out of another crack
  awayCaught: 2.4,
  bareMax: 6, // then the ants have you
  chasers: 5,
  chaseFrom: 7, // units
};

/** Your antennae tingle while another person is this close. Both feel it. Shrinks with the number of suits, so it stays rare enough to mean something. */
export const TINGLE = { base: 6.3, min: 2.2, on: 1.2, off: 0.6 };
export const tingleRadius = (people) => Math.max(TINGLE.min, TINGLE.base / Math.sqrt(Math.max(1, people - 1)));

/** The queen's drum. A ring runs over the floor, every ant answers when it passes. People press DO. */
export const RING = {
  speed: 14,
  react: [0.36, 0.09], // mean and deviation of a real ant's answer
  sleepy: 0.03, // share of real ants that are really late, so that being late is a hint and not a proof
  early: 0.25, // pressing this much before the ring counts as in time
  hush: 1.3, // seconds of standing still
  bow: 1.1,
};
export const DAY = { first: 9, gap: [15, 19], gapLate: [10, 13], dark: 3.2 };

/** Inspector mode: one person after the other is the guard. */
export const GUARD = {
  shift: [0, 60, 50, 60, 52, 48, 44, 40, 38], // seconds per shift by number of guards in the rota
  change: 4.5, // seconds between two shifts
  drumCool: 11,
  checkCool: 0.8,
  sorry: 2.6, // seconds of apologising after a wrong check. Everybody else runs
  reach: 1.7,
};
