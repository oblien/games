// Rival Stores: shoppers appear in the street, think, choose a side, and can be carried over the other doormat.
import { NS } from '../protocol.js';
import { NPC } from '../data/people.js';
import { CREW, RIVAL } from '../data/shift.js';
import { stockOf, moveNpc, npcFree } from '../sim/api.js';
import { fact } from '../sim/emit.js';
import { has } from '../sim/state.js';
import { clamp, doorOf, left, since, teamAt } from './kit.js';
import { lose } from './nav.js';
import { inside, spawnShopper, walk } from './shoppers.js';

/** How much a store attracts people right now. Long lines push them to the other side, so a leader never runs away. */
export function pull(S, team, first) {
  const line = S.tills.reduce((n, t) => n + (S.layout.tills[t.i].team === team ? t.queue.length : 0), 0);
  return ((RIVAL.base + RIVAL.perStar * S.life.rating[team]) * (stockOf(S, first, team) > 0 ? 1 : RIVAL.noStock) * (has(S, 'billboard', team) ? 1.2 : 1)) / (1 + RIVAL.queue * line);
}
export function startStreet(S) {
  S.life.dir.arrive = 0.6;
}
export function stepStreet(S, dt) {
  const L = S.life, D = L.dir, r = S.round, street = S.layout.street;
  if ((D.arrive -= dt) <= 0 && left(S) > 9 && S.npcs.length < 24) {
    const crew = clamp(S.clerks.length, 2, 8);
    D.arrive = D.burst > 0 ? (D.burst--, 0.4) : (60 / (CREW.perMinute[crew] * 1.45)) * (since(S) < 15 ? 0.8 : 1) * S.rng.range(0.7, 1.3);
    if (street && inside(S, 0) + inside(S, 1) < 20) {
      const top = S.rng.chance(0.5), spot = { x: S.rng.range(street.x0 + 1, street.x1 - 1), z: top ? street.z0 - 0.6 : street.z1 + 0.6 };
      const n = spawnShopper(S, { team: 0, at: spot });
      Object.assign(n.b, { role: 'street', stop: { x: S.rng.range(street.x0 + 1.5, street.x1 - 1.5), z: S.rng.range(street.z0 + 3, street.z1 - 3) }, think: RIVAL.think, once: false });
      n.yaw = top ? 0 : Math.PI;
    }
  }
  void r;
}
/** People in the street: walk in, think, choose. After that they are ordinary shoppers of that team. */
export function stepStreetShopper(S, n, dt) {
  const b = n.b;
  if (!npcFree(n)) return void (b.wasHeld = n.st === NS.CARRIED || b.wasHeld);
  const inStreet = S.layout.street && n.x > S.layout.street.x0 + 0.2 && n.x < S.layout.street.x1 - 0.2;
  if (!inStreet && b.wasHeld) return escorted(S, n);
  b.wasHeld = false;
  const d = Math.hypot(b.stop.x - n.x, b.stop.z - n.z);
  n.st = NS.WALK;
  if (d > 0.4 && b.think >= RIVAL.think) return walk(S, n, { x: (b.stop.x - n.x) / d, z: (b.stop.z - n.z) / d }, dt);
  n.st = NS.WAIT;
  moveNpc(S, n, 0, 0, 1, dt);
  n.yaw += Math.sin(S.t / 300) * dt * 2;
  if ((b.think -= dt) > 0) return;
  const a = pull(S, 0, b.list[0]), c = pull(S, 1, b.list[0]);
  join(S, n, S.rng.chance(a / (a + c)) ? 0 : 1);
}
function join(S, n, team) {
  Object.assign(n.b, { role: null, team, mode: 'shop', rack: -1, t: 0 });
  lose(n.b.nav);
}
/** Carried through a door that was not their idea. Oh well. */
function escorted(S, n) {
  const team = teamAt(S, n.x), by = n.by ?? -1;
  n.b.pat *= 0.7;
  n.b.once = true;
  join(S, n, team);
  fact(S, 'escort', { npc: n.id, by, team });
}
/** Shoppers who are still undecided and cross the street, or who were dragged out of a store. */
export function stepEscort(S, n) {
  const b = n.b, team = teamAt(S, n.x);
  if (b.role || b.once || !npcFree(n) || !b.heldIn) return;
  if (team !== b.team && Math.abs(n.x - doorOf(S, team).x) > 0.2 && !(n.x > S.layout.street.x0 && n.x < S.layout.street.x1)) escorted(S, n);
  b.heldIn = false;
}
void NPC;
