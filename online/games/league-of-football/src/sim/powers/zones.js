// Things that lie or stand on the pitch, and the one rule where people may land. Owner: powers.
import { ARENAS } from '../../data/arenas.js';
import { ZONE } from '../../protocol.js';
import { keepInside } from '../body.js';
import { clamp } from '../state.js';

/** What the snapshot can carry. */
export const MAX_ZONES = 15;
/** When the list is full the least important goes first: burnt grass, then ice strips, then ice floors. */
const RANK = { [ZONE.scorch]: 0, [ZONE.iceLane]: 1, [ZONE.iceFloor]: 2 };
const rank = (z) => RANK[z.type] ?? 9;

/**
 * r = radius, or half width of lanes and walls. d = half length along yaw (lanes, walls), otherwise a free second value.
 * @returns the zone. Its fields may be changed while it lives, clients see it in the next snapshot
 */
export function addZone(w, { type, team = 0, x, z, yaw = 0, r, d = 0, seconds, by = -1 }) {
  while (w.zones.length >= MAX_ZONES) {
    let worst = 0;
    for (let i = 1; i < w.zones.length; i++) if (rank(w.zones[i]) < rank(w.zones[worst])) worst = i;
    w.zones.splice(worst, 1);
  }
  const zone = { id: w.nextId++ & 63, type, team, x, z, yaw, r, d, at: w.time, until: w.time + seconds * 1000, by };
  w.zones.push(zone);
  return zone;
}
export const zoneById = (w, id) => w.zones.find((z) => z.id === id) ?? null;

/** Pure: the nearest point where a body can stand, never in a goal, a wall or a cut corner. */
export function landing(x, z, arena, margin = 0.9) {
  const a = ARENAS[arena] ?? ARENAS.colosseum, most = a.halfL - margin, k = { x, z: clamp(z, -most, most), vx: 0, vz: 0 };
  keepInside(k, a, margin);
  k.z = clamp(k.z, -most, most);
  return { x: k.x, z: k.z };
}
