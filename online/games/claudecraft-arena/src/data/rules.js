// Numbers that belong to the match and not to one class. Tuning happens here.

export const TICK = 30;
/** Modes that are finished. The lobby offers only these. Add 'rush' when Chicken Rush is complete. */
export const READY_MODES = ['arena', 'ring', 'ringteams'];

export const COMBAT = {
  lockRange: 22, lockStick: 1.3, stepIn: 1.6,
  castMove: 0.25,
  /** A Big One lands this long after its bar is full, hidden by the release animation. A Hush that was pressed in time but travelled slowly still counts. */
  castGrace: 0.25, hushWindow: 0.4, dashCancelCd: 3,
  hushHitCd: 5, hushHype: 20, hushMinCd: 6,
  breakCd: 30, breakImmune: 1,
  rangeSlack: 0.8,
  control: { stun: 1.2, root: 1.5, down: 1.0, disarm: 3, chicken: 3.5 }, controlWindow: 12, controlHalf: 0.5,
  bonkSpeed: 5, bonkEvery: 1,
  assist: 8, leaveFight: 4,
};
/** Hazards of the arenas. damage once, or per second with `time`. */
export const HAZARDS = {
  spikes: { damage: 120, stun: 0.6, sign: 'SPIKED!' },
  pillar: { damage: 60, stun: 0.4, sign: 'BONK!' },
  statue: { damage: 60, stun: 0.4, sign: 'BONK!' },
  fence: { damage: 40, stun: 0.3, sign: 'BONK!' },
  brazier: { damage: 35, time: 4, sign: 'ROASTED!' },
  barrel: { damage: 90, down: 1.0, sign: 'BARRELED!' },
};
export const HYPE = {
  perSecond: 1, dealt: 0.04, taken: 0.015, hush: 20, friendCombo: 15, ownPop: 6, bonk: 12, rescue: 10, punt: 5,
  flex: 15, flexTime: 1.2, flexCd: 10, flexRange: 20, flexFail: -10,
  outnumbered: 1.35, outnumberedMax: 1.7, carry: 0.5, carryMax: 60,
};
export const CHICKEN = {
  hatch: 1, radius: 0.35, speed: 8.2,
  peck: { damage: 14, range: 1.1, every: 1.2, delay: 0.3, delays: 2 },
  egg: { cd: 10, max: 2, life: 20, slip: 3, down: 0.8, radius: 0.55, arm: 0.6 },
  flutter: { distance: 4, height: 1.4, cd: 3 },
  bawk: { cd: 0.8 },
  punt: { distance: 12, dizzy: 2.5 },
};
/** Arena mode. Seconds since the round started. */
export const ROUND = {
  toWin: 3, intro: 5, ready: 3, limit: 130,
  dampenAt: 30, dampenPerSecond: 0.013,
  eventFirst: 20, eventEvery: 30, eventWarn: 2.5,
  drumstickAt: 35, drumstick: { heal: 0.2, time: 2, radius: 1.2 },
  burnAt: 70, burnToRing: 105, burnRing: 7.5, burnEnd: 120, burnDamage: 0.06, burnGrow: 0.02,
  endPause: 3.5, draft: 8, draftCards: 3, draftBehind: 4, behindHype: 25,
  suddenHealth: 0.4, staleAfter: 15, staleDrain: 2,
  spawnApart: 26,
};
export const RING = {
  radius: 7, point: 1, takedown: 2, assist: 1, dethrone: 5, limit: 240, overtime: 30,
  moves: [75, 150], warn: 5, spots: [[0, 0], [0, -22], [0, 22]],
  respawn: 4, protect: 1.5, goal: { two: 40, ffa: 40, teams: 80 },
  spawns: [[0, 30], [0, -30], [22, 12], [-22, -12], [22, -12], [-22, 12], [18, 24], [-18, -24]],
};
export const RUSH = {
  goals: 3, limit: 240, flee: 5, carry: 0.88, throwDistance: 14, throwTime: 0.7, dropDamage: 240, regrab: 1,
  respawn: 5, respawnBehind: 3, home: 12, gate: 4, gateZ: 34.6,
};
/** Points for the match hero and for progress. */
export const FAME = { takedown: 10, assist: 5, combo: 6, hush: 6, rescue: 5, bonk: 4, peckdown: 15, flex: 2, goal: 15, ring: 1, win: 25, played: 20 };
export const MAX_UNITS = 12;
export const MAX_PEOPLE = 8;
