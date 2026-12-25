// Small questions that every rule asks, and the two shared formulas of movement: how fast somebody runs and how a knock flies.
// Pure. The device of a player uses pace(), knockDrive() and gate() too, so prediction and host agree.
import { createRng } from '../../../../shared/rng.js';
import { ability, ABILITIES } from '../data/abilities.js';
import { BOON, TWIST } from '../data/boons.js';
import { CLASSES } from '../data/classes.js';
import { CHICKEN, COMBAT, ROUND, RUSH } from '../data/rules.js';

/** Still in the fight. Somebody who was turned into a chicken by a mage is alive too. */
export const alive = (u) => !!u && u.hp > 0 && u.form !== 'out' && u.form !== 'egg';
export const fighting = (u) => alive(u) && u.form === 'fighter';
/** Fallen, late or waiting: a chicken without health. Cannot be hurt, cannot win. */
export const poultry = (u) => !!u && u.form === 'chicken' && !(u.hp > 0);
/** Turned into a chicken by Cluck!, wakes up when it hurts. */
export const clucked = (u) => !!u && u.form === 'chicken' && u.hp > 0;
export const enemies = (S, u) => S.slots.filter((v) => v.team !== u.team && alive(v));
export const allies = (S, u) => S.slots.filter((v) => v.team === u.team && alive(v));
export const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const boon = (u, id) => (u.boons.includes(id) ? BOON[id] : null);
export const twist = (S) => TWIST[S.m.twist] ?? TWIST.none;
export const nearest = (list, at, reach = Infinity) => {
  let best = null, d = reach;
  for (const u of list) {
    const now = gap(u.body ?? u, at);
    if (now <= d) (best = u), (d = now);
  }
  return best;
};
export const angleTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
export const angleOff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** One seeded stream inside the state, so a saved match goes on with the same luck. */
export function dice(S) {
  const rng = createRng({ state: S.rng });
  const keep = (fn) => (...args) => {
    const out = fn(...args);
    S.rng = rng.state;
    return out;
  };
  return { next: keep(() => rng()), range: keep(rng.range), int: keep(rng.int), pick: keep(rng.pick), shuffle: keep(rng.shuffle), chance: keep(rng.chance) };
}

/** All kinds of slow are equally strong, so every device knows its own speed. */
export const SLOW = 0.3;
/**
 * Metres per second at full stick.
 * @param {{ cls: string, form: string, act: string, boons: string[], held?: boolean, root?: boolean, slow?: boolean, dizzy?: boolean, carry?: boolean, still?: boolean }} p
 *   held: stunned or down. still: nobody may move now (3-2-1)
 */
export function pace(p) {
  if (p.still || p.held || p.form === 'egg' || p.form === 'out' || p.act === 'fall') return 0;
  if (p.form === 'chicken') return CHICKEN.speed * (p.dizzy ? 0.4 : 1);
  if (p.root || p.act === 'flex' || p.act === 'dizzy') return 0;
  const c = CLASSES[p.cls];
  let v = c.speed * (p.boons.includes('dinner') ? BOON.dinner.speed : 1);
  if (p.act === 'cast' || p.act === 'channel') v *= ability(p.cls, 'big').move ?? COMBAT.castMove;
  else if (p.act === 'smash') v *= 0.5;
  else if (p.act === 'ult') v *= 0.35;
  else if (p.act.startsWith('strike')) v *= c.strike.slow;
  if (p.slow) v *= 1 - SLOW;
  if (p.carry) v *= RUSH.carry;
  return v;
}

/** Everybody flies the same way: fast at first, a small arc. The event carries speed and time. */
export const KNOCK = { drag: 0.8, hop: 0.9 }, PUNT = { time: 0.9, hop: 2.4 };
export const knockDrive = (vx, vz, ms, hop = KNOCK.hop) => ({ kind: 'knock', vx, vz, left: ms / 1000, time: ms / 1000, hop, drag: KNOCK.drag });
export const knockTime = (metres) => Math.min(0.75, Math.max(0.26, 0.24 + metres * 0.06));

/**
 * The room behind the gate, first round only.
 * @param {string} phase @param {number} since seconds since the phase began @param {number} clock seconds since FIGHT @param {number} z of the body
 * @returns {0|1|2} 0 the body is on the sand and the gate is no way back, 1 in the room and the gate is open, 2 the gate is closed
 */
export function gate(phase, since, clock, z) {
  if (Math.abs(z) <= 32) return 0;
  if (phase === 'intro') return since < 3 ? 2 : 1;
  return phase === 'fight' && clock < 4 ? 1 : 0;
}
/** Keeps a body behind the closed gate. */
export const holdGate = (b) => {
  const side = Math.sign(b.z) || 1;
  if (Math.abs(b.z) < 38) (b.z = 38 * side), (b.vz = 0);
};

/** Nobody runs during 3-2-1 and after the match. */
export const stillPhase = (phase) => phase === 'ready' || phase === 'over' || phase === 'none';

export const DASHES = Object.fromEntries(Object.keys(CLASSES).map((c) => [c, ABILITIES[c + '.dash']]));
/** How far a body stops in front of somebody it runs into. */
export const CONTACT = 0.45;
export const spawnShift = ROUND.spawnApart / 2;
