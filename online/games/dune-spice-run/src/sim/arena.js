// Places to play: ground height, rocks, amber spots. Pure data and functions, the same on every page.
import { ROCK, field } from '../tune.js';

const TAU = Math.PI * 2;
/**
 * Dunes as a sum of waves, so that any page and any shader can compute the same ground.
 * wave: [height, x per metre, z per metre, phase]. ridge: the same, but with sharp crests (0..1 to the power of sharp).
 */
export const MAPS = {
  basin: {
    name: 'Sunset Basin', blurb: 'Wide dunes and seven rocks to hide behind.',
    waves: [[1.3, 0.03, 0.011, 0.4], [0.55, 0.073, 0.03, 0], [1.5, 0.0033, -0.005, 1.2]],
    ridges: [[6.2, 0.0467, -0.06, 0.9, 2.8]],
    rocks: (radius, n) => ring(n, radius, 0.35, 0.68, 0.4),
  },
};
/** n rocks on two rings, inner and outer in turn. */
function ring(n, radius, inner, outer, turn) {
  return Array.from({ length: n }, (_, i) => {
    const a = turn + (i * TAU) / n, d = radius * (i % 2 ? outer : inner);
    return { x: Math.sin(a) * d, z: Math.cos(a) * d };
  });
}

/** @returns {{id:string, map:any, radius:number, rocks:any[], ground:(x:number,z:number)=>number, floor:(x:number,z:number)=>number}} */
export function createArena(id, people) {
  const map = MAPS[id] ?? MAPS.basin, { radius, worms } = field(people);
  const W = Float64Array.from(map.waves.flat()), R = Float64Array.from(map.ridges.flat());
  const ground = (x, z) => {
    let h = 0;
    for (let i = 0; i < W.length; i += 4) h += W[i] * Math.sin(W[i + 1] * x + W[i + 2] * z + W[i + 3]);
    for (let i = 0; i < R.length; i += 5) h += R[i] * Math.pow(0.5 + 0.5 * Math.sin(R[i + 1] * x + R[i + 2] * z + R[i + 3]), R[i + 4]);
    return h;
  };
  const rocks = map.rocks(radius, 6 + worms).map((q, i) => ({ i, x: q.x, z: q.z, load: 0, sunk: 0, gone: 0 }));
  /** What people stand on: the sand, or the flat top of a rock. */
  const floor = (x, z) => {
    const h = ground(x, z);
    for (const q of rocks) if (q.gone <= 0 && (q.x - x) ** 2 + (q.z - z) ** 2 < ROCK.radius ** 2) return Math.max(h, ground(q.x, q.z) + ROCK.top - q.sunk * (ROCK.top + 1));
    return h;
  };
  return { id: map === MAPS[id] ? id : 'basin', map, radius, worms, rocks, ground, floor };
}
export const rockAt = (arena, x, z, more = 0) => arena.rocks.find((q) => q.gone <= 0 && (q.x - x) ** 2 + (q.z - z) ** 2 < (ROCK.radius + more) ** 2) ?? null;
