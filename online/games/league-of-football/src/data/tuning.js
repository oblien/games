// Every number of the football itself. Metres, seconds, m/s, degrees where the name says so. Owner: core.
// Tuning happens here and in the other files of src/data, never inside the simulation code.

export const TICK = 60;

/** Running, energy, jumping. Hero factors (data/heroes.js) and boost mods multiply these. */
export const MOVE = {
  run: 6.4, sprint: 9.6, withBall: 0.92, accel: 24, brake: 22, airControl: 0.4,
  radius: 0.42, height: 1.8, gravity: 14,
  hopHeight: 0.78, hopTime: 0.68, hopCooldown: 0.9,
  leapHeight: 2.35, leapTime: 1.32, leapCost: 25,
  separation: 0.9,
};
export const FLUX = { max: 100, sprintCost: 20, regain: 16, regainDelay: 0.6, pass: 18, steal: 24, goal: 45 };

export const BALL = {
  radius: 0.22, gravity: 7.2, airDrag: 0.06, rollDrag: 0.32, rollFriction: 1.1, turfBounce: 0.72, wallBounce: 0.74, postBounce: 0.72, postRadius: 0.09,
  curve: 0.052, spinDecay: 1.1, maxSpeed: 40,
  carryRun: 0.56, carrySprint: 0.95,
};

export const PLAY = {
  trapRadius: 1.2, trapHeight: 1.2, trapSpeed: 22, blockKeep: 0.35, retrap: 0.28, grace: 0.85,
  trapFast: 0.78, trapSlow: 9,    // radius left for a ball at trapSpeed, and the speed up to which the full radius counts
  trapWanted: 1.15,               // the friend a pass is meant for reaches a little further
  trapFresh: 0.48, freshTime: 0.26, // a rival next to the kicker needs his body in the lane during the first moment
  floorKick: 1.1,                 // lying on the grass: one kick at a ball this near
  passBase: 8.2, passPerMetre: 0.64, passMin: 12, passMax: 24, passCone: 50, passMinDistance: 4, // cone: degrees to each side of the aim
  openPass: 13,                   // nobody in the cone: metres into the open, or against a wall
  nudgeAfter: 3.5,                // a ball nobody reaches is pulled back towards the centre
  lobHold: 0.25, lobMin: 3.2, lobMax: 5.2,
  shotTap: 20, shotFull: 27, shotLoad: 0.8, perfectFrom: 0.78, perfectTo: 0.88, perfectBonus: 1.05,
  loadTime: 0.8, perfect: [0.78, 0.88], // the same two numbers under the names the interface reads
  aimError: 1.5, aimErrorSprint: 2, aimErrorPressed: 2.5, pressedWithin: 1.5,
  aftertouch: 11, aftertouchTime: 0.8,
  oneTouch: 0.35, oneTouchBonus: 1.08, volleyReach: 1.6, volleyMin: 24, volleyMax: 30,
  pokeReach: 1.3, pokeCooldown: 0.8,
  slideWindup: 0.24, slideSpeed: 12, slideLength: 4.2, slideReach: 0.95, slideHitDown: 0.9, slideMissDown: 0.7, slideSafeFrom: 0.08, slideSafeTo: 0.56, slideCooldown: 1.6,
  shoulderRadius: 0.58, shoulderTime: 0.12,
  clashWindow: 0.1, clashClosing: 2.2, clashRecoil: 8.5, clashCooldown: 1.6,
  shotGrace: 0.12, hitConfirm: 0.1, rewind: 0.2, // rewind: a tackle counts against what the attacker saw, this many seconds back at most
  callTime: 2,
};

/** The Flux Chain. Index = charge. */
export const CHAIN = {
  shot: [1, 1.1, 1.2, 1.32], value: [1, 1, 1, 2],
  fuse: 5, fuseSurge: 4,
  wallWindow: 2, wallEvery: 1.5, ankleDistance: 1.2, crowdWait: 12, crowdEvery: 4,
  coolAfter: 4, coolEvery: 2,
  blastRadius: 5.5, blastInner: 7, blastOuter: 3.5, blastDown: 1.4, carrierUp: 7.5, carrierDown: 2, ballPop: 9,
};

export const STATUS_RULES = { immune: 1, repeatWindow: 4, repeatFactor: 0.5, mash: 0.1, mashMax: 0.6 };

export const ULT = { max: 100, passive: 0.3, pass: 4, receive: 2, steal: 6, shot: 5, goal: 14, assist: 11, save: 10, ankle: 7, conceded: 5, blown: 6, trailing: [0, 0.12, 0.25, 0.4], surge: 1.6 };

/** Goalkeeper. Bot skill comes from data/bots.js. */
export const WARDEN = {
  speed: 6.2, line: 1.6, hold: 3, reach: 1, bodyReach: 0.55, diveLength: 3.2, diveTime: 0.5, recover: 0.45, jumpReach: 2.6, stand: 2.05,
  jump: 0.6, diveTop: 1.75,       // height of the jumping catch, highest ball a dive reaches
  lean: 0.42, leanTime: 0.9,      // idle stick: share of his speed towards the right side, once a shot is this many seconds away
  tear: 0.4,                      // chance that a parried Flux shot goes on into the net
  puntMin: 10, puntMax: 21, puntUp: 7.4,
  catchSpeed: 21, throwSpeed: 17, puntSpeed: 23, fist: { cooldown: 10, reach: 9, speed: 20, down: 0.6 }, mitts: { time: 5, reach: 2 },
};

/** Match flow in seconds. */
export const FLOW = {
  countdown: 3.5, intro: 4, kickoff: 3, kickoffAfterGoal: 2.2, goalSlow: 0.8, goalCheer: 3, goalReplay: 3.2, goalReset: 1.5, half: 12, halfPick: 8, end: 3.5, results: 24,
  surge: 45, mercy: 6, goldenGrow: 8, goldenWidth: 0.8, goldenHeight: 0.2, goldenMaxWidth: 12.8, goldenMaxHeight: 4, emptyNets: 40,
  lastShot: 2,                    // the whistle waits this long for a shot that is in the air
  resume: 2,                      // count after a host change, everybody keeps his place
  crystal: 9, crystalLow: 2.6, circle: 6, idle: 12, chaosEvery: 40, chaosReel: 3, chaosCard: 25, duelLimit: 240, duelTarget: 5, duelPick: 5,
};
