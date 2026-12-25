// Water: where the droplets go and what they meet. The shooter's own screen, the host and everybody else use this one file, so all of
// them draw the same spray. The host adds the rewind (targets as the shooter saw them), the rest is identical.
import { createRng, hash } from '../../../../shared/rng.js';
import { DEG, TURN, lookDir } from './math.js';
import { CATS } from './tables.js';
import { MOVER, footprint, rayHit, upright } from './space.js';
import { HITS } from './wire.js';

/** 'wall' -> 1 ... index in HITS */
export const HIT = Object.fromEntries(HITS.map((name, i) => [name, i]));

/**
 * Directions of one pull. One droplet flies in the middle, the others stand around it in a ring.
 * @param {any} b row of BLASTERS @param {number} seat @param {number} q the shooter's running number
 * @returns {number[][]}
 */
export function sprayDirs(b, seat, q, yaw, pitch) {
  if (b.drops < 2) return [lookDir(yaw, pitch)];
  const rng = createRng(hash('spray', seat, q)), out = [lookDir(yaw, pitch)], turn = rng() * TURN, side = 1 / Math.max(0.3, Math.cos(pitch));
  for (let n = 1; n < b.drops; n++) {
    const a = turn + ((n + rng.range(-0.3, 0.3)) / (b.drops - 1)) * TURN, r = (b.spread / 2) * DEG * rng.range(0.55, 1);
    out.push(lookDir(yaw + Math.cos(a) * r * side, pitch + Math.sin(a) * r));
  }
  return out;
}
/** A disguise as a target. m: { id, kind, x, y, z, yaw } */
export const moverTarget = (m) => ({ what: 'hider', id: MOVER + m.id, item: footprint(m.kind, m.x, m.y, m.z, m.yaw, MOVER + m.id) });
/** A cat as a target. A little wider than its collision body: whiskers count. */
export const catTarget = (what, seat, x, y, z) => ({ what, id: seat, item: upright(seat, x, y, z, CATS[what === 'patrol' ? 'patrol' : 'hider'].r + 0.05, CATS[what === 'patrol' ? 'patrol' : 'hider'].h, 'cat') });

/** Furniture the nozzle is inside of. It never stops the own shot, no matter whether a cat sits in it. */
export function atNozzle(space, o, grow) {
  const near = [];
  space.around(o.x, o.z, 0.3, (i) => void near.push(i));
  return near.filter((i) => rayHit(i, o.x, o.y, o.z, 0, 0, -1, grow) === 0 && rayHit(i, o.x, o.y, o.z, 0, 0, 1, grow) === 0).map((i) => i.id);
}
/**
 * One droplet through the world.
 * @param {any} space @param {{x:number,y:number,z:number}} o origin @param {number[]} dir @param {any} b blaster
 * @param {{what:string, id:number, item:any}[]} targets things that are not in the space, or not where the shooter saw them
 * @param {Set<number>} skip ids in the space that do not count (the host skips all movers there and passes them as targets)
 * @returns {{t:number, what:string, id:number, x:number, y:number, z:number}} what = name in HITS
 */
export function traceDrop(space, o, dir, b, targets, skip) {
  const [dx, dy, dz] = dir, w = space.ray(o.x, o.y, o.z, dx, dy, dz, b.range, { radius: b.radius, skip });
  let t = w.t, what = w.kind === 'prop' ? 'prop' : w.kind === 'none' ? 'none' : 'wall', id = w.kind === 'prop' ? w.id : -1;
  for (const c of targets) {
    const d = rayHit(c.item, o.x, o.y, o.z, dx, dy, dz, b.radius);
    if (d < t) [t, what, id] = [d, c.what, c.id];
  }
  return { t, what, id, x: o.x + dx * t, y: o.y + dy * t, z: o.z + dz * t };
}
/** Soak of one droplet. Only the Long Drop depends on the charge. */
export const soakOf = (b, charge = 1) => (b.charge ? b.soakMin + (b.soak - b.soakMin) * Math.max(0, Math.min(1, charge)) : b.soak);
