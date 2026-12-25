// Every number of the rules. Times in ms, distances in u, speeds in u/s, angles as half angles in degrees.
// (O) = value of the original 3D edition. Balance runs (test/balance.mjs) may change values, never names.

export const HERO = {
  radius: 14, // (O)
  speed: 183, hp: 100, stamina: 100, staminaRate: 33, staminaRest: 290, // (O) per second, starts after this rest
  accelerate: 16, brake: 20, // (O) speed follows the stick with 1 - exp(-k * dt)
  safeAfterHit: 720, // (O)
  buffer: 140, // (O) a press this early still counts
  whileStriking: 0.48, whileGuarding: 0.46, whileRecovering: 0.72, whileCarrying: 0.85, // (O) speed factors
  shove: 60, // friends push each other with finishers, sweeps and landings, never damage
  aimHelp: 210, // without mouse or drag: nearest foe within this range
};

/** Co-op clock: hero against the garrison. */
export const COOP = {
  strike1: { stamina: 11, contact: 117, busy: 390, damage: 25, reach: 91, arc: 62, push: 0, stun: 0 }, // (O)
  strike2: { stamina: 11, contact: 117, busy: 390, damage: 31, reach: 91, arc: 62, push: 0, stun: 0 }, // (O)
  finisher: { stamina: 11, contact: 184, busy: 566, damage: 59, reach: 110, arc: 98, push: 183, stun: 270 }, // (O) leaders are not stunned
  counter: { stamina: 0, contact: 117, busy: 398, damage: 92, reach: 123, arc: 112, push: 254, stun: 660, window: 840 }, // (O) after a parry
  beat: { from: 300, to: 610, damage: 1.16, stamina: 10 }, // (O) next strike this long after the last one. Later than `drop` the chain starts again
  drop: 900,
  parry: { stamina: 13, busy: 330, early: 260, late: 60, arc: 83, again: 690, againAfterSuccess: 320, gainStamina: 42, gainRally: 12, stun: 970, stunLeader: 630 },
  brace: { hold: 250, drain: 12, block: 0.5, arc: 83 },
  dash: { stamina: 18, time: 275, safe: 420, cooldown: 1800, speed: 440, extra: 395 }, // (O) speed = 440 + 395 * sin(PI * share)
  weapon: { stamina: 23, contact: 184, busy: 566 }, // (O)
  rally: { cost: 100, busy: 190, damage: 42, radius: 263, stun: 1050, safe: 1100, heal: 5 }, // (O)
};
export const RALLY = { start: 35, firstMatch: 50, foe: 4.8, parry: 12, leader: 36, objective: 10 }; // (O) except objective

/** Megdan clock: hero against hero. Slower first beats, a person 80 ms away has to be able to answer. */
export const DUEL = {
  strike1: { stamina: 11, contact: 240, busy: 520, damage: 9, reach: 91, arc: 62, push: 30, parried: 550 },
  strike2: { stamina: 11, contact: 240, busy: 520, damage: 11, reach: 91, arc: 62, push: 30, parried: 550 },
  finisher: { stamina: 11, contact: 420, busy: 950, damage: 20, reach: 110, arc: 98, push: 110, parried: 900, feint: 200, feintStamina: 8 }, // blade glows gold until contact
  counter: { stamina: 0, contact: 160, busy: 450, damage: 24, reach: 123, arc: 112, push: 150, window: 840 }, // cannot be parried
  parry: { stamina: 13, early: 260, late: 60, arc: 83, busy: 330, whiff: 550, again: 690, againAfterSuccess: 320, gainStamina: 42 },
  dash: { stamina: 18, time: 275, safe: 420, cooldown: 1800, speed: 440, extra: 395, shove: 60 },
  rally: { cost: 100, contact: 300, busy: 600, damage: 12, radius: 180, push: 140 }, // can be parried
  yatagan: { contact: 360, busy: 760, damage: 14, push: 90 },
  ledenica: { contact: 350, busy: 700, damage: 5, push: 22 }, // three shots
  dzeferdar: { contact: 700, busy: 1050, damage: 22, push: 130 },
  gain: { hit: 10, parry: 15, takenFinisher: 10 }, // rally charge
  anger: 1.5, // push x (1 + anger x missing health share)
  safe: 450, // after a hit
  teeter: { window: 350, perRound: 1 }, // press Dash while the heels touch the edge
  hp: { vuk: 100, jela: 100, novak: 110, milica: 95, krsto: 105, stana: 100 },
  ring: { 2: 260, 3: 280, 4: 300 }, // radius per number of fighters
  burn: { after: 20000, perFighter: 3000, speed: 7 }, // the hay catches fire, the edge creeps in
  cabbage: { every: 4000, flight: 1100, radius: 34, push: 70 },
  ember: { damage: 0.06, push: -0.08, max: 3 }, // comeback flames, per lost round
  smallTeamHp: 0.2,
};

export const KOLO = {
  cost: 50, reach: 110, hold: 250,
  time: { 2: 4000, 3: 5000, 4: 6000 }, radius: { 2: 62, 3: 78, 4: 95 }, joinTime: 1000,
  speed: 165, damage: 22, push: 120, every: 300, boss: 0.5, armor: 0.5, spin: 5.2, // spin in rad/s
  hop: { pulses: 3, gap: 500, window: 180, damage: 40, radius: 220, heal: 40 }, // last pulse = end of the ring
  dizzy: 500, fall: 800,
};
export const BOOST = { time: 550, far: 330, again: 3000, damage: 70, radius: 95, stun: 800, wet: 1200 };
export const CARRY = { throw: 320, snap: 70, flight: 520, catchSpeed: 1.2, catchTime: 2000, stealAfter: 2000 };
export const TOGETHER = { every: 9000, contact: 1100, reach: 150, arc: 50, damage: 34, open: 4000, openAlone: 2000, bonus: 1.5, extra: 1000, heroes: 2 };

export const DOWN = {
  time: [20000, 15000, 10000], crawl: 45, trip: { every: 6000, reach: 60 },
  reach: 70, revive: 2000, two: 1100, jela: 1200, hp: 45,
  back: { hp: 60, wait: 25000 }, // carried off, returns at the next objective or after this time
};
export const LAST = { cooldown: 60000, time: 15000, stepBack: 1500, damage: 1.35, parry: 80, revive: 1000, cheer: 1, cheerPerSecond: 12, oathHp: 30 };
export const CANDLES = { start: 3, max: 4 };
export const INAT = { damage: 0.1, hp: 0.1, max: 3 };
export const SABRE = { damage: 1.2, glory: 1.25, hunted: 2 };
export const FRESH = { arrive: 10000, damage: 0.5, first: 90000, firstDamage: 0.5, slower: 250 }; // late joiner; first match ever

/** Netfeel */
export const NET = {
  hold: 140, // a hit on a remote hero waits at most this long for a parry or dash stamped before contact
  rewind: 220, tolerance: 12, // hero strikes are tested against what the attacker saw
  maxSpeed: 260, // createMoveGuard, dashes and pushes add their own allowance
  hostDelay: 60, // Megdan: the host's own presses wait for the median one-way delay, at most this
};

/** Mission budget, population and leader health per number of heroes (a bot counts 0.6). Index 0 is unused. */
export const SCALE = {
  points: [0, 1, 1.7, 2.3, 2.75], alive: [0, 28, 40, 52, 64], leader: [0, 1, 1.6, 2.1, 2.5], boss: [0, 1, 1.83, 2.6, 3.33], bot: 0.6,
  leg: [1, 1.15, 1.3],
};
export const DIFFICULTY = {
  story: { points: 0.75, damage: 0.6, flash: 100, parry: 100, hp: 1, speed: 1 },
  company: { points: 1, damage: 1, flash: 0, parry: 0, hp: 1, speed: 1 },
  heroic: { points: 1.25, damage: 1.25, flash: 0, parry: 0, hp: 1.42, speed: 1.18 },
};
/** At most this many soldiers strike at one hero at a time. The rest circle. Keeps 64 soldiers readable. */
export const CROWD = { attackers: 2, attackersHeroic: 3, aimsPerHero: 1, aims: 3, think: 100, space: 48, flash: 300 };
export const WEATHER = {
  mist: { sight: 420 }, rain: { mud: 0.7 }, wind: { drift: 40 }, snow: { dash: 1.4 }, clear: {},
};
export const ZONE = { spring: { heal: 6, every: 1000 }, embers: { speed: 1.15 }, bog: { speed: 0.62 } };
export const APPLE = { heal: 18, per: 21 }; // one per so many beaten foes

export const PHASE = { intro: 4000, tally: 8000, stop: 15000, vote: 10000, round: 3000, ko: 2600, twist: 5000, results: 25000, megdanMax: 60000 };

/** Pose freeze per event in ms and camera shake in u. Picture only, the rules never pause. */
export const JUICE = {
  hit: { hold: 40, shake: 1.5 }, finisher: { hold: 80, shake: 4 }, parry: { hold: 110, shake: 3 }, counter: { hold: 120, shake: 5 }, hurt: { hold: 60, shake: 5 }, down: { hold: 120, shake: 6 },
  hop: { hold: 140, shake: 7 }, land: { hold: 90, shake: 5 }, out: { hold: 160, shake: 4 }, splat: { hold: 40, shake: 1 }, broken: { hold: 140, shake: 7 }, clap: { hold: 0, shake: 1 }, light: { hold: 0, shake: 1 },
  max: 7,
};
export const rad = (degrees) => (degrees * Math.PI) / 180;
