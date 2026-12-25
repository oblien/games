// Tough grass. The same functions run on the host (rules) and on every page (prediction), so they only touch the lawn they get.
import { GRASS, SHOP, GARDEN } from '../../content-garden.js';
import { SAW, DRIVE } from '../../tune.js';
import { groundOf } from '../drive.js';
import { MOWN } from '../lawn.js';

/** Damage of one hit. A Meadow tuft has 1 toughness. */
export const damage = (powerLevel, frenzy) => GARDEN.power ** powerLevel * (frenzy ? GARDEN.frenzy : 1);
/** Toughness of a cell. hard: factor of the difficulty */
export const toughness = (arena, i, hard = 1) => GRASS[arena.grass[i] - 1].hits * hard;
/** Speed without load */
export const baseSpeed = (level) => SHOP[4].base + SHOP[4].step * level;

/**
 * A blade is on cell i at second t. A tuft can be hit every 0.1 s, however often the sweep visits it.
 * lawn.hp keeps what is left of it (1..0), lawn.hit when it was hit last: the view draws it shorter and flashing.
 * @returns {number} 0 nothing there, 1 it fell, 2 it still stands
 */
export function chew(lawn, i, t, power, hits) {
  if (lawn.own[i] === MOWN) return 0;
  const since = t - lawn.hit[i];
  if (since > GARDEN.hitEvery - 0.012 || since < 0) {
    lawn.hit[i] = t;
    lawn.hp[i] -= power / hits;
    if (lawn.hp[i] <= 0.001) return (lawn.hp[i] = 0), 1;
  }
  return 2;
}
/** Hits a standing tuft still takes */
export const hitsLeft = (lawn, i, power, hits) => Math.ceil((lawn.hp[i] * hits) / power - 0.01);

// Fastest speed at which everything under the saw still falls in this pass. Collected while one saw sweeps, read by push() right after.
const grind = { key: null, t: 0, speed: 0, base: 1 };
/** Tell push() about a tuft that still stands. key and t name the sweep */
export function resist(key, lawn, i, pose, t, power, hits, base) {
  if (grind.key !== key || grind.t !== t) (grind.key = key), (grind.t = t), (grind.speed = 99);
  grind.base = base;
  const along = (lawn.x(i) - pose.x) * Math.sin(pose.yaw) + (lawn.z(i) - pose.z) * Math.cos(pose.yaw) - SAW.ahead;
  const way = Math.max(0, along + SAW.depth / 2 - 0.12);
  const time = (hitsLeft(lawn, i, power, hits) - 1) * GARDEN.hitEvery + Math.max(0, GARDEN.hitEvery - (t - lawn.hit[i]));
  grind.speed = Math.min(grind.speed, way / Math.max(time, 0.02));
}
/** Hook ground: speed factor. Soft grass barely brakes, hopeless grass nearly stops you. */
export function push(seen) {
  const { speed, base } = grind;
  grind.key = null;
  return seen.tough ? Math.min(DRIVE.cutting, Math.max(GARDEN.tough, speed / base)) : groundOf(seen);
}
