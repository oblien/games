// Roads. The same seed gives the same road, obstacles and horseshoes on every page.
import { createRng, hash } from '../../../../shared/rng.js';
import { modsOf } from '../data/twists.js';
import { EDGE, LANE } from '../tune.js';

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
export const HEIGHT = { water: 0.18, rail: 0.53, hay: 0.61 };

/**
 * @typedef {{at:number, kind:'rail'|'hay'|'water', left:number, right:number, height:number}} Obstacle lanes left to right, both included
 * @typedef {{seed:number, look:number, twist:number, length:number, obstacles:Obstacle[], shoes:{at:number,lane:number}[], bridges:[number,number][], bend:(d:number)=>number, rise:(d:number)=>number}} Track
 */
/** The endless road of a ride. */
export function makeRoad({ seed, look = 0, twist = 0, length = 4200, calm = 95 }) {
  const rng = createRng(hash('road', seed, look)), mods = modsOf(twist);
  const obstacles = [], shoes = [], bridges = [];
  let last = null;
  for (let at = calm + rng.range(0, 12); at < length - 60; at += rng.range(...mods.gap)) {
    let kind = rng.weighted(mods.kinds ?? [['hay', 5], ['rail', 3], ['water', 2]]);
    if (!mods.kinds && kind === last && rng.chance(0.6)) kind = kind === 'hay' ? 'rail' : 'hay';
    last = kind;
    // Across the whole road only one time in five. Otherwise two or three lanes, so there is always a way round and a reason to change lanes.
    const whole = kind !== 'hay' && rng.chance(kind === 'rail' ? 0.42 : 0.3);
    const width = whole ? 5 : rng.int(2, 3), left = whole ? -2 : rng.int(-2, 3 - width);
    obstacles.push({ at: Math.round(at), kind, left, right: left + width - 1, height: HEIGHT[kind] });
  }
  let lane = 0;
  for (let at = 34; mods.shoes && at < length - 40; at += rng.range(38, 62)) {
    lane = clamp(lane + rng.pick([-2, -1, 1, 2]), -2, 2);
    const n = rng.chance(0.4) ? 3 : 2;
    for (let k = 0; k < n; k++) {
      const spot = Math.round(at + k * 10);
      if (!obstacles.some((o) => Math.abs(o.at - spot) < 9)) shoes.push({ at: spot, lane });
    }
  }
  shoes.sort((a, b) => a.at - b.at);
  for (let at = 420 + rng.range(0, 200); at < length - 200; at += rng.range(420, 800)) bridges.push([Math.round(at), Math.round(at) + rng.int(26, 40)]);
  const p = rng() * 9, q = rng() * 9, k = 0.022 + 0.0024 * look;
  const ramp = (d) => smooth((d + 10) / 94);
  return {
    seed, look, twist, length, obstacles, shoes, bridges,
    bend: (d) => ramp(d) * ((9.2 + look * 0.7) * Math.sin(d * k + p) + 2.6 * Math.sin(d * 0.049 + q) + 9 * Math.sin(d * 0.0071 + q)),
    rise: (d) => ramp(d) * (1.05 * Math.sin(d * 0.035 + p) + 2.15 * Math.sin(d * 0.019 - q)),
  };
}
/** True when somebody at x rides past beside the obstacle. */
export const beside = (o, x) => x < (o.left - 0.57) * LANE || x > (o.right + 0.57) * LANE;
export const onRoad = (x) => Math.abs(x) <= EDGE;
export { clamp, smooth };
