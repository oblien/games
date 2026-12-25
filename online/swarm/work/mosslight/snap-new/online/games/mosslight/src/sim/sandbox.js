// The Open Island: every activity of the old game, decided on the host with the old, tested rules.
// One pure step: command + pose -> new world. Was `submit()` in the old main.js.
import { apply, validPose } from '../rules/island.js';
import { driveAction, releaseMissing, seat as carSeat, garage, spray, scoreSplash } from '../rules/drive.js';
import { castAt, stableAction } from '../rules/dragon-world.js';

const DRIVE = new Set(['board', 'park', 'feed', 'stamp', 'trick', 'replayDrive', 'replayJumps', 'replayTrail', 'refillRange']);
const STABLE = new Set(['mount', 'settle', 'hitch']);

/**
 * @param {any} world
 * @param {any} cmd { kind, ... } as in src/rules
 * @param {any} pose the body it was made from
 * @param {{id:string, ids:string[], lookup:(id:string) => any, now:number, host:boolean}} o
 * @returns {{world?:any, hit?:any}|null} null: refused
 */
export function reduce(world, cmd, pose, { id, ids, lookup, now, host }) {
  const kind = cmd?.kind;
  if (typeof kind !== 'string' || !validPose(pose)) return null;
  const inCar = carSeat(world.fleet ?? garage, id) >= 0;
  if (kind === 'breath') {
    if (inCar) return null;
    const r = castAt(world, pose, cmd.angle, cmd.tilt, id, ids, ids, lookup, now);
    return r ? { world: r.next, hit: r.hit } : null;
  }
  let next;
  if (STABLE.has(kind)) next = inCar ? undefined : stableAction(world, kind, pose, id, ids, now);
  else if (kind === 'resetShrines') next = world.sigils?.length === 6 ? { ...world, sigils: [] } : undefined;
  else if (kind === 'skyTime') next = host ? { ...world, night: !world.night } : undefined;
  else if (DRIVE.has(kind)) next = driveAction(world, cmd, pose, id, ids, lookup);
  else if (!inCar) next = apply(world, cmd, pose, id, ids);
  return next ? { world: next } : null;
}

/** One shot on the island: people, range targets. The caller decides whether a hit person gets a drop. */
export function islandShot(world, pose, aim, id, ids, lookup) {
  const hit = spray(world, pose, aim, id, ids, lookup);
  if (!hit) return null;
  return { hit, world: scoreSplash(world, hit, ids) };
}

/** People who left free their car, their dragon and their duckling. */
export function release(world, ids, lookup) {
  let next = world;
  if (world.fleet) {
    const fleet = releaseMissing(world.fleet, ids, lookup);
    if (fleet.some((c, i) => c !== world.fleet[i])) next = { ...next, fleet };
  }
  if (world.parked?.some((row) => !ids.includes(row[0]))) next = { ...next, parked: world.parked.filter((row) => ids.includes(row[0])) };
  return next;
}
/** A solo island that becomes a room keeps the car and the dragon of its creator. */
export function rename(world, from, to) {
  const swap = (id) => (id === from ? to : id);
  return {
    ...world,
    ...(world.fleet ? { fleet: world.fleet.map((c) => ({ ...c, driver: swap(c.driver), rider: swap(c.rider) })) } : {}),
    ...(world.parked ? { parked: world.parked.map(([id, ...rest]) => [swap(id), ...rest]) } : {}),
    ...(world.ducks ? { ducks: world.ducks.map(swap) } : {}),
    ...(world.tags ? { tags: world.tags.map(([id, n]) => [swap(id), n]) } : {}),
  };
}
