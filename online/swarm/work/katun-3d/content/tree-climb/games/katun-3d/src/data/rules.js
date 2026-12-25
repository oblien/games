// Every gameplay number of Katun that is not tied to one season, villager or building.
// Units: metres, seconds, milliseconds (names end in Ms), stars. No imports, no side effects.
// Tuning happens here and nowhere else.

const deg = (d) => (d * Math.PI) / 180;

/** Simulation steps per second. */
export const TICK = 30;

/** A villager's body. Villager talents (data/villagers.js) and loads (LOADS) multiply on top. */
export const BODY = Object.freeze({
  radius: 0.42,
  run: 5.6,
  /** velocity follows the stick with this rate (1/s): full speed after about 0.15 s */
  grip: 14,
  /** the same on ice and in mud */
  gripIce: 1.4,
  mudSpeed: 0.7,
  turn: 16,
  /** USE looks for a target this far away and inside this cone in front */
  reach: 1.5,
  reachCos: Math.cos(deg(60)),
  /** hands-on range of stations (stack, larder, vat, fire, site) measured from their edge */
  station: 1.1,
  /** walking over loose goods collects them */
  pickup: 0.85,
  /** one item leaves the back this often at a station */
  unloadMs: 120,
  gravity: 16,
  jumpUp: 5.2,
  /** cliffs cannot be climbed. Whoever steps on one slides down with this pull and lands sitting */
  cliffPull: 13,
  slideDownMs: 450,
  idleMs: 20000,
  /** a lost connection becomes a cousin after this time */
  ghostMs: 3000,
});

/** Shove, shout and the empty-hands lunge. */
export const SHOVE = Object.freeze({
  lunge: 2.4,
  lungeMs: 180,
  radius: 1.1,
  fly: 2.6,
  downMs: 700,
  immuneMs: 1500,
  cooldownMs: 1200,
  /** team mates only stumble */
  mateStumbleMs: 250,
  /** target of a second big move or shove inside this window is spared */
  bigImmuneMs: 3000,
});
export const SHOUT = Object.freeze({
  range: 8,
  cos: Math.cos(deg(35)),
  cooldownMs: 2500,
  panicMs: 1600,
  flinchMs: 1000,
  /** two houses must hit the bear inside this window */
  duoMs: 1500,
});
/** Throwing, by load kind: how far it goes on flat ground and how long the flight lasts. */
export const THROW = Object.freeze({
  ewe: { far: 4.5, ms: 620 },
  zvonko: { far: 4, ms: 620 },
  lamb: { far: 7, ms: 640 },
  hay: { far: 6, ms: 560 },
  log: { far: 5, ms: 520 },
  stone: { far: 5, ms: 520 },
  wheel: { far: 0, ms: 0, roll: 6 },
  snowball: { far: 9, ms: 420 },
  torch: { far: 5, ms: 480 },
  body: { far: 7, ms: 760 },
  /** aim help: turn at most this much towards a rival, mate or own station inside this range */
  helpCos: Math.cos(deg(25)),
  helpRange: 3,
  /** something thrown knocks a person down for this long */
  hitDownMs: 600,
});

/**
 * What a back can hold. One kind at a time.
 * max: pieces. slow: speed multiplier of the first piece. each: further multiplier per extra piece.
 * item: true when it lies on the ground after it was dropped. alive: the pieces are animals.
 * tilt: the load sways and topples from this many pieces on.
 */
export const LOADS = Object.freeze({
  none: { max: 0, slow: 1, each: 1 },
  ewe: { max: 1, slow: 0.62, each: 1, alive: true },
  zvonko: { max: 1, slow: 0.55, each: 1, alive: true },
  lamb: { max: 2, slow: 0.9, each: 0.95, alive: true },
  hay: { max: 5, slow: 0.96, each: 0.96, item: true, tilt: 4 },
  log: { max: 3, slow: 0.94, each: 0.94, item: true },
  stone: { max: 2, slow: 0.9, each: 0.9, item: true },
  milk: { max: 3, slow: 1, each: 1 },
  wheel: { max: 1, slow: 0.75, each: 0.85, item: true },
  torch: { max: 1, slow: 1, each: 1 },
  snowball: { max: 1, slow: 1, each: 1 },
  /** Petar only: a villager or Bato overhead */
  body: { max: 1, slow: 0.85, each: 1 },
});
/** Order on the wire. Append only. */
export const LOAD_KINDS = Object.freeze(Object.keys(LOADS));

/** Things that lie, roll or fly. Order on the wire. Append only. `r`: radius. */
export const ITEMS = Object.freeze({
  hay: { r: 0.42, load: 'hay' },
  log: { r: 0.3, load: 'log' },
  stone: { r: 0.32, load: 'stone' },
  wheel: { r: 0.45, load: 'wheel', rolls: true },
  salt: { r: 0.3 },
  slipper: { r: 0.3 },
  snowball: { r: 0.2 },
  torch: { r: 0.2 },
  hat: { r: 0.2 },
});
export const ITEM_KINDS = Object.freeze(Object.keys(ITEMS));
/** Loose things are capped. The oldest resting hay disappears first, wheels never do. */
export const MAX_ITEMS = 48;

export const WHEEL = Object.freeze({
  roll: 6,
  gullyMin: 7,
  gullyMax: 9,
  /** loses this much speed per second on flat ground */
  drag: 1.5,
  pull: 9,
  /** knocks people over above this speed */
  hit: 3,
  downMs: 900,
});

/** Sheep and their colleagues. pays: stars at the bell. */
export const ANIMALS = Object.freeze({
  ewe: { r: 0.45, walk: 1.1, run: 5.0, pays: 2 },
  lamb: { r: 0.32, walk: 1.6, run: 6.2, pays: 1 },
  zvonko: { r: 0.5, walk: 1.0, run: 4.2, pays: 4 },
  bato: { r: 0.6, walk: 1.2, run: 8.5, pays: 3 },
});
export const ANIMAL_KINDS = Object.freeze(Object.keys(ANIMALS));
export const FLOCK = Object.freeze({
  /** ewes and lambs on the map with three houses / two houses */
  ewes: [18, 14],
  lambs: [6, 4],
  /** walks away from people, runs from runners */
  shy: 2.2,
  scare: 3.2,
  /** neighbours inside this range copy this share of the direction */
  copyRange: 4,
  copy: 0.35,
  apart: 1.0,
  /** pull into an open gate from this far away */
  gatePull: 0.4,
  gateRange: 3,
  /** sheep that are driven bend towards the own open gate of the shepherd: from this far, by this share far away and close to the gate */
  funnel: 60,
  funnelFar: 0.35,
  funnelNear: 0.8,
  /** and they keep trotting that way for a moment */
  keepGoingMs: 1800,
  driveSpeed: 3.4,
  /** ewes drift after Zvonko inside this range */
  bellRange: 9,
  /** a lamb trots after whoever carried it last */
  followMs: 12000,
  collarMs: 1000,
  /** animals per fold with three houses / two houses. One too many hops out every hopMs */
  fold: [12, 14],
  hopMs: 3000,
  /** tug of sheep */
  tugWindowMs: 300,
  tugMs: 1500,
  /** a person faster than this frightens sheep, slower ones only push them along */
  runner: 3.4,
  dodge: 1.9,
  fleeMs: 700,
  /** fat ewes are lazy, and nobody runs from the own shepherd in the own fold */
  lazy: 0.45,
  /** the pull aims this far inside the gate */
  gateDeep: 1.6,
  bellSpeed: 2.5,
  lambSpeed: 4.8,
  /** on their own way up to the clover */
  climbSpeed: 3.4,
  saltSpeed: 3.3,
  dogSpeed: 4.3,
  floatSpeed: 2.2,
  /** share of calm walks that may lead out of an open fold */
  leak: 0.12,
  /** a sheep saved from water or wolves is worth a thank-you for this long */
  savedMs: 30000,
});
export const BATO = Object.freeze({
  scrapeMs: 900,
  lockMs: 600,
  charge: 8.5,
  far: 12,
  fly: 5,
  hayOut: 3,
  holeMs: 8000,
  hole: 1.5,
  dazedMs: 2000,
  calmMs: 4000,
  hit: 1.05,
  downMs: 900,
});

/** Wolves, the old one, the bear and the dogs. Speeds in m/s. */
export const WOLF = Object.freeze({
  run: 4.8, sneak: 2.3, flee: 6.5, greyRun: 4.1, greyDrag: 3.1,
  /** starts to grab from this close, keeps this far from torches, is burnt from this close */
  reach: 0.95, torch: 3, burn: 1.5, burnMs: 900,
  hit: 1.25, knock: 1.7, hurtMs: 650,
  /** share of wolves that come for the leading house */
  leader: 0.5,
  greyGrabMs: 1500,
});
export const BEAR = Object.freeze({ reach: 2.5, windMs: 450, cooldownMs: 1700, fly: 5, downMs: 900, eat: 2, eatMs: 2600, bonkMs: 2600 });
export const DOG = Object.freeze({ run: 7.5 });
/** Stations are used from their edge plus BODY.station */
export const STATIONS = Object.freeze({ stack: 0.95, pile: 0.6, fire: 0.55, vat: 0.6, rack: 0.5, larder: 0.5, site: 1, caravan: 1.3 });
export const YARD = Object.freeze({
  /** no more logs than this burn or lie on the pile, no more milk in the vat */
  fireMax: 8, pileMax: 12, vatMax: 6,
  /** hay tower: a turn of this many radians away from the last half second drops the top bundle at this share of the full speed */
  sway: 1.35, swaySpeed: 0.62, swayMs: 900,
  /** thrown things hit people closer than this */
  thrown: 0.8, catch: 1.25,
  /** a falling tree is this long */
  tree: 3.6,
});

/** Yard work, by what is worked on. Milliseconds are per blow or per piece. */
export const WORK = Object.freeze({
  gateOwnMs: 300,
  gateRivalMs: 1200,
  gateStoneMs: 3000,
  /** lifting a sheep out over somebody's fence */
  overFenceMs: 800,
  milkMs: 800,
  /** one stroke of the scythe */
  mowMs: 350,
  chopMs: 420,
  chops: 3,
  logsPerTree: 2,
  mineMs: 420,
  blows: 4,
  stonesPerRock: 2,
  hammerMs: 350,
  hammers: 8,
  stealHayMs: 1000,
  stealWheelMs: 1000,
  stealPartMs: 800,
  /** two people on the forest saw */
  sawMs: 2000,
  sawLogs: 5,
  torchMs: 15000,
  snowballMs: 500,
  /** own things: a wheel off the own rack, a log or a bundle off the own pile */
  takeMs: 220,
  torchLightMs: 250,
  /** nodes grow back after this many seasons */
  regrow: 1,
});

/** Stars. See docs/PLAN.md 2.6 for where each one is paid. */
export const STARS = Object.freeze({
  winterFactor: 2,
  wheel: 4,
  bundle: 1,
  tallest: 5,
  wish: 4,
  wishDuo: 7,
  /** by rank, three houses / two houses */
  contest: [[8, 4, 2], [8, 3]],
  blueprint: 3,
  bear: 3,
  greyHit: 1,
  greyMax: 4,
  greyLast: 4,
  goodNeighbour: 4,
});

/** The last house gets help at the start of Summer, Autumn and Winter when it is this far behind. */
export const MOBA = Object.freeze({ behind: 8, cousins: 3, ms: 25000 });

/** Match phases between seasons. */
export const CLOCK = Object.freeze({
  introMs: 5000,
  countMs: 5000,
  contestTitleMs: 2000,
  contestPlayMs: 11000,
  contestEndMs: 3000,
  pickMs: 6000,
  finalCountMs: 8000,
  feastMs: 30000,
  goldenMs: 20000,
  /** horn, faster music, red clock ring */
  hornMs: 10000,
});

export const HOUSES = Object.freeze([
  { id: 'red', name: 'Red', crest: 'ram', color: '#C4492F', soft: '#E8836B', collar: 'plain' },
  { id: 'gold', name: 'Gold', crest: 'sun', color: '#E0A531', soft: '#F3CC74', collar: 'striped' },
  { id: 'blue', name: 'Blue', crest: 'eagle', color: '#3F6EA8', soft: '#86AEDD', collar: 'dotted' },
]);
export const MAX_BODIES = 12;
export const EWE_NAMES = Object.freeze(['Biserka', 'Rumenka', 'Šara', 'Đurđa', 'Pega', 'Belka', 'Zora', 'Ruža', 'Cveta', 'Mrkva', 'Jagoda', 'Sivka', 'Garava', 'Lepa', 'Vidra', 'Sofka', 'Malina', 'Stojka']);
export const LAMB_NAMES = Object.freeze(['Đoko', 'Mrvica', 'Tufna', 'Pužić', 'Bobi', 'Grudva']);
export const COUSINS = Object.freeze(['Luka', 'Zorka', 'Vuk', 'Danica', 'Radule', 'Mila', 'Savo', 'Blažo', 'Neda', 'Pero', 'Ikonija', 'Đuro']);
