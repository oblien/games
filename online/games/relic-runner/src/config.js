// Every number of the rules. Nothing in here touches the DOM. Change balance here, never inside the simulation.
// Units: metres, seconds, unless a name ends in K (ticks of the body clock).

/** The body clock. A body is a deterministic machine that advances in ticks of 1/60 s on the device of its wearer. */
export const HZ = 60;
export const DT = 1 / HZ;
export const ticks = (seconds) => Math.round(seconds * HZ);

export const LANE = 2.3; // distance between lane centres. Lanes are -1, 0, 1

export const RUN = {
  length: 104, // seconds from the first step to the gate
  finale: 74, // drums, faster traps
  v0: 18, // m/s at the start
  v1: 30, // m/s at `finale`
  v2: 33, // m/s in the finale, reached after `ramp`
  ramp: 3,
  calm: 4, // no trap in the first seconds
  lastTrap: 1.3, // no trap that would be met later than this before the gate
};

export const BODY = {
  steer: 12, // lane change: x closes in with exp(-steer * t), as in the original
  jump: 11, // m/s
  gravity: 30, // airtime 0.73 s, height 2 m
  dive: -17, // m/s when down is pressed in the air
  slide: 0.7,
  buffer: 0.14, // a jump pressed this early before landing still counts
  pull: 0.1, // per second: how fast the pack closes up. Offsets fade by this share
  front: 13, // furthest offset ahead of the pace line
  back: -17,
  coin: 0.45, // metres forward for one coin
  charm: 40, // coins for a jade charm
  stumble: 5, // metres lost by a shove into the wall
  tackle: 7, // metres lost by a slide tackle
  lunge: 2.6, // metres a slide carries forward (given back afterwards)
  safe: 2, // seconds of protection for a new wearer
  shoveReach: 2.2, // metres along the road
  tackleReach: 3.6,
};

/** Loose masks hover in front of the pack and look back at it. */
export const MASK = {
  lead: 1.25, // seconds ahead of the pace line
  extra: 2, // metres on top
  steer: 14, // lane change of a mask, exp(-steer * t)
  minWarn: 0.95, // seconds the leader must have at least when a stone is accepted
  seen: 0.55, // a stone known for a shorter time than this passes through its victim
};

/** The dive: a mask throws itself at the pack. Who is in its lane at the moment of contact loses the body. */
export const DIVE = {
  windup: 0.3, // it rears back and shrieks. Hides the delay of the network
  flight: 0.9, // from there to the first runner in line
  commit: 0.42, // steering ends this long before the next runner in line. The runner has the last word
  half: 1.15, // hits within this distance: half a lane
  goldHalf: 2.25, // the same for a golden mask. It flies between two lanes and covers both, one side lane stays free
  gold: 18, // seconds without a body until a mask turns golden
  home: 1.3, // seconds to fly back to its place in front
  recharge: 3.2, // seconds until one mask can dive again, at least. The rate below can make it longer,
  slowest: 5.5, // but never longer than this
  gap: 0.5, // seconds between two dives of different masks
  close: 0.35, // a lane change this shortly before contact is a close call
};
/** Dives and stones per second on the whole road, shared by all loose masks. */
export const RATE = { dive0: 0.45, dive1: 0.6, diveFinale: 0.8, stone0: 0.35, stone1: 0.55, stoneFinale: 0.7, minStone: 2.4, wrath: 16 };

/** How many bodies run: at the start and after each bell. Index = number of players. */
export const BODIES = {
  1: [1], 2: [1], 3: [2, 1], 4: [3, 2, 1], 5: [3, 2, 1], 6: [4, 3, 2, 1], 7: [5, 3, 2, 1], 8: [5, 4, 2, 1],
};
export const BELL = { first: 26, warn: 8, lastSmall: 74, lastBig: 88 };
export const POINTS = { escape: 5, bell: 2, snatch: 1, gold: 2 };
