// Every number a designer may want to change. Metres, seconds, coins. (M) = tuned with tools/original/balance-sim.mjs.
// Host and clients read the same file, so prediction and rules can not drift apart.

export const TICK = 30; // simulation steps per second
export const SLOTS = 8;

export const DRIVE = {
  accel: 46,
  brake: 62,
  turn: 9, // rad/s with the narrowest saw
  turnWide: 6.5, // with the widest
  radius: 0.7, // body circle
  reverseKick: 0.12, // part of the speed kept when sliding along a wall
  own: 1.12, // on your own lawn
  cutting: 0.92, // on anything else that grows
  sand: 0.55,
  bridge: 1.2,
  iceGrip: 0.3, // 1 = rails
  iceTurn: 0.6,
};

export const SAW = {
  width: 2.6,
  depth: 1.05,
  ahead: 1.35, // centre of the saw in front of the driver
  tick: 0.1, // tough grass is hit this often
};

export const BOOST = {
  time: 0.55,
  speed: 14,
  cool: 4,
  turn: 3.2, // rad/s while dashing
  grace: 0.25, // the host still accepts dash speed this long after the end (lag)
  rocket: 0.25, // pressing BOOST this close to MOW! gives a rocket start
  skip: 0.3, // Lily Hover bounces on over water like a flat stone: seconds per extra hop
  skips: 5, // at most this many
};

export const TURF = {
  regrow: 8, // a painted cell pays again after this time
  home: 3, // radius of the safe patch around a porch
  sawPrediction: 0.12, // clients predict cuts with a saw this much narrower per side
};

export const LOOP = {
  minFresh: 10, // new cells before a closing check
  oldAge: 1, // turf older than this closes a ring
  checkEvery: 0.25,
  fresh: 12, // the edge counts as "your ring" when it was cut this recently
  edge: 0.5, // share of the coloured edge that must be fresh
  cap: 0.1, // largest share of the lawn one loop can take
  tidy: 16, // smaller pockets are cleaned up silently
  shout: 0.02, // from this share on: LOOP!, Zoomies
  launch: 40, // cells. Rivals inside are thrown into the air
  pay: 0.5, // claimed grown grass pays this part of its clippings
  few: { edge: 0.75, fresh: 8, cap: 0.05 }, // with 2 or 3 mowers (M)
  wave: 14, // m/s, how fast the colour runs across the claimed land
};

export const PACK = {
  clippings: 70, // per bale (M)
  coin: 10,
  gold: 30,
  goldCells: 25, // golden cells per golden bale
  sizes: [14, 19, 24, 30], // by pack upgrade
  slow: [0.35, 0.22, 0.1], // speed lost with a full pack, by strength upgrade
  sellPerSecond: 8,
  pickup: 1.7, // reach for loose bales
  freeAfter: 0.5,
  vanish: 10,
  maxLoose: 48,
};

export const RAM = {
  reach: 1.6, // from the saw centre to the victim
  lag: 0.25, // victims are also tested where a guest saw them, up to this many seconds ago
  share: [0.35, 0.45, 0.55], // bales lost, by power upgrade
  cool: [4, 3.5, 3], // BOOST cooldown, by power upgrade
  min: 2,
  stun: 0.7,
  slide: 3.5,
  safe: 4, // seconds without another hit
  rear: 1, // extra bales from behind
  revenge: 3, // extra bales from whoever robbed you most in the last round, once
  clang: 4, // metres both bounce when two boosts meet
  throwMin: 2,
  throwMax: 5,
};

// minCells: grass that has to fall within 0.1 s to keep the combo alive
export const COMBO = { fill: 30, grace: 1.1, drain: 0.3, minCells: 3, steps: [0.18, 0.38, 0.58, 0.78], frenzy: 6, frenzySpeed: 1.2, frenzySaw: 1.35 };
export const ZOOM = { time: 3, speed: 1.2 };

/** Coins earned in total that unlock the next upgrade card. */
export const PICK_AT = [110, 250, 420, 620, 850, 1110, 1400];
export const PICK_TIME = 8;

export const RUMBLE = {
  length: 180,
  // The third entries only happen in the 4 minute match.
  rentAt: [60, 120, 185],
  rent: 12, // coins per percent of lawn
  goldAt: [40, 125, 192],
  goldWarn: 6,
  goldRadius: 4.5,
  gooseAt: [70, 135, 200],
  eventAt: 90,
  rushFor: 30, // last seconds
  rushSaw: 1.3,
  rushCool: 0.5,
  bubbleBack: 14,
  bubbleReach: 1.6, // metres
  magnetEvery: 0.15, // seconds between two bales that jump onto the tower
};

// wake: seconds it stands and hisses before it runs. eggLife: seconds the golden egg waits for somebody
export const GOOSE = { speed: 8.4, time: 14, bite: 3, noBack: 2, reach: 1.1, egg: 3, wake: 1.2, far: 18, eggLife: 18, hop: 0.6 };

export const FEUD = {
  rounds: 2, // wins needed
  length: 75,
  fenceAt: 12,
  goldAt: 35,
  gooseAt: 45,
  rushFor: 20,
  sweep: 0.65,
  sweepFor: 5,
  draft: 10,
  market: 1.5, // the stall in the middle pays this much more
};

export const LOBBY = { tower: 6, refill: 3 };
export const RESUME = 3; // seconds of 3, 2, 1 after the host changed or came back
/** Joining a running match. late: seconds left below which a newcomer waits for the next round. */
export const JOIN = { late: 20, radius: 3, bales: 3 };
export const IDLE_AFTER = 12; // seconds without input until the autopilot takes over
export const LOST_AFTER = 3; // seconds without any message from a player's page
