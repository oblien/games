// Every number of the physical game. Metres, seconds, dollars. Rules read them from here and nowhere else.
// Sources: DESIGN.md 2.2-2.6 and the original game (CODEMAP.md 5). Tune here, not inside the rules.

export const TUNE = {
  /** Shared by the host, the guests' own prediction and the bots. Must be identical everywhere. */
  walk: {
    r: 0.32, // radius of a person
    speed: 4.6,
    grip: 16, // how fast velocity follows the stick, divided by (1 + 0.28 x mass carried)
    iceGrip: 1.6,
    slickGrip: 3.2, // in a puddle
    turn: 14,
    box: 0.88, // speed factors
    drag: 0.7,
    wind: 0.55,
    suit: 0.9,
    sticky: 0.45, stickyFor: 2,
    fast: 1.1, fastFor: 8, // high five
    jitter: 1.5, coffee: 1.25,
    allHands: 1.15,
    guard: 8.2, // m/s the host accepts from a reported position (fastest legal walk plus slack)
    deck: 34, // m/s2 of sideways pull at full tilt of the ferry. Shoes hold 16 per m/s, so somebody who stands still slides at 2 m/s
  },
  grab: { reach: 1.15, person: 1.1, liftHold: 0.25, slack: 0.7 /* extra metres the host allows for lag */ },
  throw: {
    tap: 0.2, // a press shorter than this places, a longer one throws
    full: 0.9,
    goods: [3, 9], box: [2.5, 6.5], person: [2, 5], // metres at no and full wind-up
    snap: 1.3, // landing spot snaps to a valid target this close
    spin: 0.6, // bonus for whirling a person around first
    suit: 1.5,
    gravity: 20,
    flatLight: 0.32, flatHeavy: 0.7, // launch slope for light and heavy (mass >= 1.15) things
    flight: 0.6, // seconds a thrown person is in the air
  },
  catch: { r: 1.1, streakFor: 4 },
  shove: { lunge: 1.6, time: 0.18, reach: 1.35, cd: 0.7, stumble: 0.6, down: 1.6, push: 5, cart: 11 },
  slap: { reach: 1.3, cd: 0.42, combo: 3, comboFor: 1.3, flinch: 0.25 },
  tug: { time: 3, step: 0.12, maxPerSec: 10 },
  held: { free: 2, mashed: 0.9, mash: 0.22 }, // seconds until a lifted clerk breaks free
  down: { lie: 0.8, item: 1.2, immuneRival: 0.9, immuneFriend: 4, max: 3.9 /* never without control longer than this */ },
  bump: { speed: 5, stumble: 0.2 },
  sorry: { alone: 1.5, two: 0.4, reach: 1.6 },
  heave: { alone: 3, two: 1.2, three: 0.7, reach: 1.1 },
  mop: { work: 2.2, moving: 1.7, standing: 0.8, wet: 5, reach: 0.95 },
  item: {
    r: 0.18, bounce: 0.35, friction: 5, breakAt: 6.5, // speed at which breakables break
    max: 48, // loose things in the world at once, the oldest resting one rolls away
    hitsAbove: 4, // m/s from which a flying thing hits people
    knock: (mass) => 0.55 + 0.3 * mass, // knockdown power, below 0.3 (after x speed / 9) it only makes people flinch
    fishJump: 3, // seconds until a fish leaves the hands
    rocket: 1.5, // soda
  },
  rack: {
    size: 10, fall: 100, bolted: 170, drain: 35, fallTime: 0.55, skid: 0.7, drop: 6, len: 4, deep: 1, height: 1.35,
    push: { slap: 12, shove: 35, run: 55, melon: 45, crate: 90, body: 110, cartBase: 40, cartPerMs: 14, cartFrom: 4, max: 160 },
    chain: 0.8, chainReach: 2.1,
    creak: 0.4,
    swallow: 1.3, // a thing that lands this close to its own shelf goes in by itself
  },
  box: { units: 5, jumbo: 7, brokenChance: 0.4 },
  pallet: { stack: 3, big: 4, every: 10, bigEvery: 6, sharedEvery: 16 },
  spill: { max: 14, r: [0.55, 0.8], slipSpeed: 2.6, slipIn: 0.5, slipLie: 1.1, footprints: 6 },
  cart: { goods: 6, boxes: 4, speed: 5.4, turn: 140 /* degrees per second */, crash: 4.6, crashSlow: 2.4 /* slower contacts do nothing */, ram: 11, r: 0.42, reach: 1.2, drag: 1.6, ahead: 0.92 /* the basket rolls this far in front of the clerk */ },
  big: { two: 3.4, one: 1.2, bump: 3, tiltFor: 2, r: 0.6, reach: 1.3 },
  till: {
    item: 1.5, // seconds per item without a good tap
    line: 0.75, // the item crosses the red line this long after it appeared
    window: 0.22, perfect: 0.09,
    fastest: 0.5, // the host refuses anything quicker
    streak: 5, tip: 5,
    forget: 0.2, // share of shoppers who forgot something
    reach: 0.9, // distance from the clerk spot that still counts as standing at the till
  },
  gate: { open: 5, every: 16 },
  deck: { period: 14, waves: [40, 85, 125, 165], warn: 3, slide: 7 },
  power: { cuts: [45, 130], time: 20, fuse: 2 },
  leak: { alone: 3, two: 1.2, every: 6 },
  suit: { time: 20, long: 40, happy: 4 },
  highFive: { r: 1.5, every: 20 },
  afk: { say: 20, nap: 45 },
};
