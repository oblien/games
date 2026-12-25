// One step of the physical world. The parts live in their own files:
//   clerks.js  own feet, shove, slap       people.js  stumbling, flying, carrying     items.js  loose things       racks.js  shelves
//   tills.js   belt and scanner            carts.js   bigs.js   floor.js   tugs.js    verbs.js  press()            target.js "what would GRAB do"
import { NS, PHASE } from '../protocol.js';
import { stepLife } from '../life/index.js';
import { stepBigs } from './bigs.js';
import { stepCarts } from './carts.js';
import { stepClerks } from './clerks.js';
import { stepFloor, stepPallets } from './floor.js';
import { stepItems } from './items.js';
import { busAt, solidsNow } from './layout.js';
import { isClerk, launch, npcFree, stepBumps, stepCarried, stepForced, stepSlip } from './people.js';
import { stepRacks } from './racks.js';
import { mem } from './state.js';
import { stepTills } from './tills.js';
import { stepTugs } from './tugs.js';

export { press } from './verbs.js';

/**
 * Order: solids, clerks (input, states), carried and flying people, puddles, bumps, ropes, items, shelves, carts and big objects, floor, pallets, tills,
 * then life (npcs, director, flow, score). While round.phase is 'card' nobody can walk or press. c.work is cleared in stepClerks and set by whoever makes progress.
 */
export function stepWorld(S, dt, ctx) {
  S.t = ctx.time;
  stepPhysics(S, dt);
  stepLife(S, dt, ctx);
}
/** Everything but life. Tests of the physical rules call this one, after setting S.t */
export function stepPhysics(S, dt) {
  // solids: what stops people and things. fixed: the same without big objects, for those who carry one
  S.core.solids = S.core.fixed = solidsNow(S.layout, S.bigs.length ? { ...S, bigs: [] } : S);
  if (S.bigs.length) S.core.solids = solidsNow(S.layout, S);
  stepClerks(S, dt);
  stepCarried(S, dt);
  for (const c of S.clerks) stepForced(S, c, dt);
  for (const n of S.npcs) npcFree(n) ? stepSlip(S, n, dt) : stepForced(S, n, dt);
  stepBumps(S);
  stepTugs(S, dt);
  if (S.env.bus > 0) stepBus(S);
  stepItems(S, dt);
  stepRacks(S, dt);
  stepCarts(S, dt);
  stepBigs(S, dt);
  stepFloor(S, dt);
  stepPallets(S, dt);
  stepTills(S, dt);
}

/** The bus does not brake. It does not hurt either, one just arrives somewhere else. */
function stepBus(S) {
  const bus = busAt(S.layout, S.env.bus);
  if (!bus || S.round.phase === PHASE.CARD) return;
  const inWay = (b, r) => Math.abs(b.x - bus.x) < 1.25 + r && Math.abs(b.z - bus.z) < bus.half + r;
  for (const b of [...S.clerks, ...S.npcs]) {
    if (b.y > 1.2 || !inWay(b, 0.2) || S.t < (mem(b).busAt ?? 0) || (!isClerk(b) && b.st === NS.CARRIED)) continue;
    mem(b).busAt = S.t + 2500;
    const side = b.x < bus.x ? -1 : 1;
    launch(S, b, side * S.rng.range(6, 8), 8, S.rng.range(1, 3.5), -1);
  }
  for (const it of S.items) if (!it.fly && inWay(it, 0)) Object.assign(it, { fly: true, air: false, soft: true, y: 0.1, vx: (it.x < bus.x ? -1 : 1) * 6, vy: 5, vz: 4 });
  for (const k of S.carts) if (k.by < 0 && inWay(k, 0.3)) Object.assign(k, { vx: (k.x < bus.x ? -1 : 1) * 6, vz: 3 });
}
