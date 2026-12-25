// Wasps: the friends of the ants that fly.
//
// 1. A wasp flies in a straight line over fences, trees, ponds and buildings.
// 2. High in the air only towers, the nest, spitters and other wasps can hit it.
// 3. It has to come down to sting. While it stings, every ant next to it can bite it.
// 4. A rival sends its own wasps at whatever its target guards least.
//
// Price, health and damage are under `wasp` in rules.js. How many the rival keeps
// is `wasps` in difficulty.js.
import { hypot } from './exact.js';
import { alive, finished, tell } from './rules.js';
import { orderTroop } from './march.js';
import { homeOf, playing } from './field.js';

export const LIMIT = 6; // wasps per colony
export const HIGH = 2.5; // how high they fly
const LOW = 1.3; // seconds a wasp stays low after a sting
const far = (a, b) => hypot(a.x - b.x, a.z - b.z);

export const flies = (kind) => kind === 'wasp';
const shoots = (kind) => kind === 'spitter' || kind === 'tower' || kind === 'nest' || flies(kind);

// Can `u` hit `foe` now, or is it too high?
export function canHit(state, u, foe) {
  return !flies(foe.kind) || shoots(u.kind) || state.time - (foe.stung ?? -9) < LOW;
}

// Wasps of a colony, with those in training.
export function wasps(state, team) {
  let n = 0;
  for (const e of state.entities)
    if (e.team === team && e.hp > 0) n += flies(e.kind) ? 1 : (e.queue?.filter((q) => flies(q.kind)).length ?? 0);
  return n;
}

/* ---- The wasps of a rival ---- */

// What a building or worker is worth to a rival, in steps of distance.
const WORTH = { worker: 0, farm: 4, lodge: 6, nursery: 8, shrine: 12, barracks: 14 };

// The place where a colony is guarded least.
export function weakSpot(state, team = 0) {
  const mine = state.entities.filter((e) => e.team === team && alive(e)),
    guards = mine.filter((e) => shoots(e.kind) && finished(e)),
    nest = mine.find((e) => e.kind === 'nest');
  let best,
    least = Infinity;
  for (const e of mine) {
    if (WORTH[e.kind] === undefined) continue;
    let danger = WORTH[e.kind] + (nest ? far(e, nest) * 0.1 : 0);
    for (const g of guards) {
      const reach = { tower: 11, nest: 8 }[g.kind] ?? 7;
      if (far(e, g) < reach + 1) danger += g.kind === 'spitter' ? 6 : 12;
    }
    if (danger < least) ((least = danger), (best = e));
  }
  return best;
}

// Sends the wasps of a rival when enough of them wait at home. Called with its decisions.
export function sendWasps(state, world, plan, team) {
  if (!plan.wasps) return;
  const ai = state.sides[team].ai,
    home = homeOf(state, team);
  const all = world.armies[team].filter((u) => flies(u.kind) && alive(u)),
    ready = all.filter((u) => !u.order && !alive(world.all.get(u.target)));
  if (!ready.length) return;
  const away = ready.filter((u) => far(u, home) > 34);
  // Those already over your colony look for the next target themselves.
  const go = away.length ? away : ready.length >= Math.min(3, plan.wasps) && state.time >= (ai.fly ?? 0) ? ready : [];
  // Those already away stay with the colony they are flying over.
  const foe = away.length && playing(state, ai.flyTo) ? ai.flyTo : ai.foe,
    target = go.length && weakSpot(state, foe);
  if (!target) return;
  if (!away.length) {
    ai.fly = state.time + plan.period;
    ai.flyTo = foe;
    tell(state, 'alert', { ...home, team }, (p) => p === foe && 'Wasps are flying to your colony!');
  }
  orderTroop(state, go, target, 'fight', world, target);
}
