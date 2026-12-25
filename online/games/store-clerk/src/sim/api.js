// What core offers to life (shoppers, villains, director, bots). life changes the physical world only through these functions.
import { HOLD } from '../protocol.js';
import { isBoss } from '../data/people.js';
import { TUNE } from '../data/tune.js';
import { collide, pushApart, walk } from './body.js';
import { onIce } from './layout.js';
import { mem } from './state.js';
import { isDown } from './items.js';
import { clearTill } from './tills.js';

export { addItem, addSpill, isDown, putSlot, removeItem, takeSlot } from './items.js';
export { dropHold, isClerk, knock, launch, npcFree, stumble, wearHen } from './people.js';
export { pushRack } from './racks.js';
export { addBig, removeBig } from './bigs.js';
export { startScan } from './tills.js';

/** Units of a product on standing racks of a team where it belongs. */
export const stockOf = (S, good, team = 0) =>
  S.layout.racks.reduce((n, spot) => n + (spot.good === good && (spot.team === team || spot.team < 0) && !isDown(S, spot.i) ? S.racks[spot.i].slots.filter((s) => s === good + 1).length : 0), 0);
/** Racks where a product belongs, for a team. */
export const racksFor = (S, good, team = 0) => S.layout.racks.filter((r) => r.good === good && (r.team === team || r.team < 0));

/** Walk an npc one step towards a direction with walls, shelves and speed. Call it once per step for every npc that npcFree() allows, also with 0, 0 to stand still. */
export function moveNpc(S, n, mx, mz, speed, dt) {
  const solids = S.core.solids ?? S.layout.solids, m = mem(n);
  const hit = walk(n, mx, mz, dt, { speed: S.t < m.sticky ? speed * TUNE.walk.sticky : speed, solids, r: 0.3, ice: onIce(S.layout, n.x, n.z), pull: (S.env.deck || 0) * TUNE.walk.deck * 0.5 });
  // Clerks elbow their way through. Mr. Crumb does not notice.
  if (!isBoss(n.kind)) {
    const x = n.x, z = n.z;
    for (const c of S.clerks) if (c.hold?.k !== HOLD.NPC && Math.abs(c.x - x) < 0.7 && Math.abs(c.z - z) < 0.7) pushApart(n, [c], 0.3, 0.55);
    if (n.x !== x || n.z !== z) collide(n, 0.3, solids);
  }
  return hit;
}

/** Queueing. The till with the shortest line of a team, or null while all lines are full. Adds the npc to till.queue. */
export function joinQueue(S, npc, team = 0) {
  const open = S.tills.filter((t) => S.layout.tills[t.i].team === team && t.queue.length < S.layout.tills[t.i].queue.length);
  const best = open.sort((a, b) => a.queue.length - b.queue.length || (b.cashier >= 0) - (a.cashier >= 0))[0];
  best?.queue.push(npc.id);
  return best ?? null;
}
export function leaveQueue(S, npc) {
  for (const t of S.tills) {
    if (t.queue.includes(npc.id)) t.queue = t.queue.filter((id) => id !== npc.id);
    if (t.npc === npc.id) clearTill(t);
  }
}
/** Where an npc in the line should stand. The first one stands at the belt. */
export function queueSpot(S, npc) {
  for (const t of S.tills) {
    const k = t.queue.indexOf(npc.id);
    if (k >= 0) return S.layout.tills[t.i].queue[Math.min(k, S.layout.tills[t.i].queue.length - 1)];
  }
  return null;
}
