// Every number of the rules in one place.
// Axes everywhere (simulation, network, three.js): x east, y up, z south. Metres. Seconds, unless a name ends in Ms.
// A yaw of 0 looks east. Looking direction = (cos yaw * cos pitch, sin pitch, sin yaw * cos pitch).

export const CFG = {
  TICK: 30, SNAPSHOT_HZ: 15, INPUT_HZ: 14,

  // Archer. The same shape for every hero.
  BODY_R: 0.42, BODY_H: 1.8, HEAD_Y: 1.45, EYE_Y: 1.6,
  BOW_Y: 1.5, BOW_OUT: 0.4, // an arrow starts here, in front of the chest
  HP: 100, RESPAWN: 3.5, SAFE: 1.5,

  // Movement
  RUN: 6.6, ACCEL: 18, AIR_ACCEL: 8, GRAVITY: 22, STEP_UP: 0.3,
  ROLL_DIST: 3.8, ROLL_T: 0.34, ROLL_SAFE: 0.26, ROLL_CD: 1.5, SLIDE_DIST: 8, SLIDE_T: 0.8,
  VAULT_H: 1.1, VAULT_T: 0.35, VAULT_THICK: 1.2,
  PAD_R: 1.0, KNOCK_DECAY: 6, EDGE: 0.12, DEEP: -14, // falling below DEEP is a defeat
  SLIP_T: 0.8, DIZZY_T: 0.6, PEEL_R: 0.6,

  // Bow
  TAP: 0.45, SHOT_GAP: 0.3, GOLDEN: 0.18, GOLDEN_SPEED: 1.2, SWAY_AFTER: 2.5, SWAY: 1, // SWAY: degrees at most
  ASSIST: { SLOW: 0.55, CONE: 3, BEND: 1.2, NEAR: 0.5 }, // touch and gamepad only: look speed near a rival, within these degrees, bend of a release in degrees, metres beside a body
  ARROW_R: 0.16, ARROW_R_FAR: 0.24, ARROW_FAR: 25, ARROW_LIFE: 2.5, PUSH: 2.5,

  ULT: { MAX: 100, BODY: 4, HEAD: 8, DEFEAT: 8, BANK: 3, SAVE: 3, TIP: 8, PER_SECOND: 0.25, CHEER: 1.5, CHEER_GAP: 5 },
  TIP_T: 0.9, TIP_WINDOW: 5,

  HAT: { SIZE: 0.26, MAX: 12, RADIUS: 0.3, REACH: 1.1, LIFE: 12, BLINK: 3, LOSER_WAIT: 1, LAND_T: 0.6, LAND_MIN: 1, LAND_MAX: 2.5, ROLL_DROP: 5, SAVE_HEAL: 20 },
  STAND: { RADIUS: 2.2, FIRST: 0.25, EVERY: 0.3, HIT_PAUSE: 0.5, ROB_EVERY: 0.9, ROB_MAX: 4, CLOSE: 6, CLOSE_HATS: 4 }, // CLOSE: so near the own stand, losing that many hats hurts (award So Close)
  PIE: { HEAL: 50, BACK: 18, REACH: 1.2 }, CRATE: { BACK: 25, REACH: 1.2 },
  TOMATO: { EVERY: 2.5, SPEED: 15, PUSH: 3, SPLAT: 1.2, RADIUS: 0.35 },

  // Fair arrows (docs/DESIGN.md section 10). Milliseconds. The rewind covers the delay of the picture plus half the round trip.
  // Measured with test/fair.test.mjs: 250 loses every fourth true hit at 160 ms round trip, 400 keeps 97 % up to 220 ms.
  FAIR: { REWIND_MAX: 400, CLAIM_MAX: 400, HOST_DELAY: 130, DRAW_SLACK: 50, GAP_SLACK: 45, ROLL_SLACK: 60, WALL_GRACE: 120, VERDICT_WAIT: 120, START_SLACK: 0.9 },
};

/** What an archer's body is doing. Sent in every snapshot, chosen by whoever moves the archer. */
export const ACT = { RUN: 0, ROLL: 1, VAULT: 2, AIR: 3, PAD: 4, SLIP: 5, FALL: 6, BALL: 7 };

/** Bits in ArcherView.flags and in the snapshot. */
export const FLAG = {
  ALIVE: 1, SAFE: 2, DRAWING: 4, SPECIAL: 8, ULT: 16, ROOTED: 32, SLOWED: 64, DIZZY: 128, CRACKLE: 256, REVEALED: 512,
  TIPPING: 1024, AWAY: 2048, BUSY: 4096, OUT: 8192, HIDDEN: 16384,
};
/** Status names used by the simulation (archer.st[name] = end time in ms) and the bit each one shows as. */
export const STATUS = { rooted: FLAG.ROOTED, slowed: FLAG.SLOWED, dizzy: FLAG.DIZZY, crackle: FLAG.CRACKLE, revealed: FLAG.REVEALED, tipping: FLAG.TIPPING, hidden: FLAG.HIDDEN };

export const TEAMS = [
  { id: 0, name: 'Blue', color: '#3E8BFF', crest: 'falcon' },
  { id: 1, name: 'Red', color: '#FF5A3C', crest: 'dragon' },
];
/** Free-for-all colours by archer slot. */
export const SLOT_COLORS = ['#F4C542', '#E4572E', '#4EA8DE', '#B07CD8', '#59C27A', '#FF9F43', '#F178B6', '#7FE0D4'];
export const PALETTE = { navy: '#09131E', gold: '#DCB97E', drum: '#E35BB0', crown: '#FFC93C', sun: '#FFE2B0', sky: '#8FC7FF', bounce: '#C9D98A', haze: '#CFE6F5' };
