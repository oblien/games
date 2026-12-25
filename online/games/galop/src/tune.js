// Numbers of the simulation. Metres, seconds, stamina 0 to 100. Everything the host and the predicting pages must agree on.
export const TICK = 1 / 30; // one net step
export const SUB = 4; // moves per net step
export const STEP = TICK / SUB; // 1/120 s, the step the original was tuned for

export const LANE = 2.04; // five lanes, -2 to 2
export const EDGE = 5.52; // half the road
export const LEN = 2.76; // a horse
export const WID = 1.12;
export const G = 9.81;

/** How a horse turns the reins into metres. Straight from the original. */
export const MOVE = {
  spring: 10.7, air: 4.6, pull: 39, side: 6.95, sideDrag: 0.144,
  slow: 9, start: 6.6, push: 4.95, ease: 3.6, brake: 7.2, blockBrake: 14, gain: 2.4,
  hill: 6, tired: 1.65, wake: 30, kick: 2.35, draft: 13, draftDrain: 0.64, draftRest: 1.36,
  hitSpeed: 0.5, hitRattle: 0.72, wetSpeed: 0.66, wetRattle: 0.4, wetTime: 1.11, shoe: 13, streak: 22,
  jumpCost: 10, jumpRest: 0.85, // new: a jump that clears nothing costs breath and cannot be repeated at once
  field: 27, tail: 0.017, tailMax: 0.24, // new: fear gives wings. Whoever is more than `field` metres behind the wagon gets faster, per metre, at most
};

/** The sausages. */
export const HOLD = {
  sprint: 20.5, rein: 11.5, handling: 1.06, fumble: 0.9, safe: 3, reachD: 3.0, reachX: 1.32, clear: 0.3, burst: 0.9, verdict: 0.12, panic: 1.3,
  ole: 0.95, oleSpeed: 0.78, oleBreath: 14, oleKick: 0.8, // reaching for a rider who is in the air: a miss. The holder stumbles, the jumper gains breath and speed
};
/** What falls off the wagon. Seconds and metres. */
export const BASKET = { first: 4.5, every: 8.5, share: 0.5, reachD: 1.3, reachX: 1.1, high: 0.95, keep: 26 };
export const TOOL = {
  pepperKick: 2.1, pepperPower: 1.55, honeyTime: 9, honeyD: 1.7, honeyX: 1.05, honeyUses: 3, honeyGrace: 0.8, drag: 0.36, dragTime: 1.25,
  drumD: 7.5, drumX: 4.6, fright: 0.9, brave: 4, garlic: 5, ropeMin: 3, ropeMax: 24, ropeX: 2.6, ropeKick: 1.8, ropeTime: 1.05,
  howlD: 14, howlWait: 8.5,
};
export const SHOVE = { cost: 8, wait: 1.1, reachX: 1.2, rattle: 0.5, clash: 0.25, bush: 0.62 };
export const WOLF = {
  sprint: 20.4, cruise: 15.6, drain: 15, rest: 13, handling: 1.12, leap: 3.5, pounce: 4.2, pounceTime: 0.6, pounceWait: 2.6, reachD: 3.4, reachX: 1.15,
  slow: 0.22, slowTime: 1.5, wait: 4.5, tired: 1.6, bites: (wolves) => (wolves < 3 ? 2 : wolves < 7 ? 3 : wolves < 10 ? 4 : 5),
};
/** The wedding wagon with the band drives in front. Nobody can overtake it, so the pack stays together, and it gets faster with every howl. */
export const WAGON = { lead: 21, pace: 15.1, step: 0.28, max: 17, start: 5.2, gap: 0.4, leave: 26 };
export const RIDE = {
  ready: 3, free: 8, dash: 4, tag: (n) => (n >= 7 ? 15 : n >= 4 ? 14 : 12), strings: (n) => (n >= 10 ? 3 : n >= 7 ? 2 : 1),
  turn: 1.2, gate: 300, gateLook: 25, slowFrom: 0.05, slowTime: 0.8, slowRate: 0.4, over: 4,
  regroup: 1.6, home: 0.55, // last ride: seconds the wolves howl before they run, and how much breath the last rider needs
};
/** Fairness over the network, seconds. late: oldest press that still counts from its own time. trip: how long a crash of a distant player waits for his jump. */
export const FAIR = { late: 0.15, trip: 0.15 };
