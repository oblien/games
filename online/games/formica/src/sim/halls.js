// The shape of the halls, where ants may walk and how they find their way. Pure numbers, runs in Node and in the page.
import { createRng } from '../../../../shared/rng.js';

/** What a place gives and takes. The loads real ants carry between them are in crowd.js. */
export const PLACES = ['pantry', 'queen', 'nursery', 'garden'];

// Ellipses [x, z, half width, half depth] are united, pillars [x, z, radius] are cut out. Keep every gap wider than 2.6, or ants jam.
// Cracks lie on the wall, at least 6.5 from the pantry on foot. test/halls.test.mjs checks all of this.
export const HALLS = {
  queen: {
    ellipses: [[0, 0, 12, 8.5]],
    pillars: [[0, 0, 1.7], [-5.2, 3.4, 0.8], [5.2, -3.4, 0.8]],
    places: { pantry: [-8.8, -1.2], queen: [8.8, 1.2], nursery: [-1.2, -6], garden: [1.2, 6] },
    cracks: [[-5, 7.25], [5, -7.25], [11.05, -2.6], [7.9, 6], [-5.2, -7.15]],
  },
  larder: {
    ellipses: [[-6.2, 0, 8, 7.4], [6.2, 0, 8, 7.4]],
    pillars: [[0, 0, 1.5], [-7, 3.2, 0.7], [7, -3.2, 0.7]],
    places: { pantry: [-11.2, 0.6], queen: [11, -0.6], nursery: [-4.4, -4.9], garden: [4.4, 4.9] },
    cracks: [[-7.6, 7], [-2.2, 6.2], [2.2, -6.2], [8.2, -6.95], [12.2, 4.6]],
  },
  mushroom: {
    ellipses: [[0, 0, 10.4, 10.4]],
    pillars: [[-3.4, -2.2, 0.95], [3.4, 2.2, 0.95], [2.4, -4.6, 0.75], [-2.4, 4.6, 0.75], [6.6, -2.4, 0.65], [-6.2, 2.6, 0.65]],
    places: { pantry: [-7.6, -3.4], queen: [7.6, 4.2], nursery: [0.4, -7.9], garden: [-0.6, 7.9] },
    cracks: [[-7.3, 7.1], [5.6, 8.5], [9.95, -2], [6, -8.2], [-5.4, -8.6]],
  },
};
export const HALL_IDS = Object.keys(HALLS);

const STEP = 0.5;
const seg = (x, z, a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz + 1e-9)));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
};
export const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const cache = new Map();
/**
 * @returns {{id:string, field:(x:number,z:number)=>number, places:Record<string,number[]>, cracks:number[][], pillars:number[][], ellipses:number[][],
 *   half:number[], goals:Record<string,number[]>, route:Function, clear:Function, sees:Function, way:Function, stray:(x:number,z:number)=>number}}
 */
export function buildHall(id) {
  if (cache.has(id)) return cache.get(id);
  const def = HALLS[id] ?? HALLS.queen;
  /** Distance to the nearest wall or pillar, negative inside the earth. */
  const field = (x, z) => {
    let v = -99;
    for (const [cx, cz, a, b] of def.ellipses) {
      const r = (1 - Math.hypot((x - cx) / a, (z - cz) / b)) * Math.min(a, b);
      if (r > v) v = r;
    }
    for (const [px, pz, r] of def.pillars) {
      const d = Math.hypot(x - px, z - pz) - r;
      if (d < v) v = d;
    }
    return v;
  };
  const half = [0, 0];
  for (const [cx, cz, a, b] of def.ellipses) (half[0] = Math.max(half[0], Math.abs(cx) + a)), (half[1] = Math.max(half[1], Math.abs(cz) + b));
  const nx = Math.ceil((half[0] * 2) / STEP) + 1, nz = Math.ceil((half[1] * 2) / STEP) + 1;
  const X = (i) => -half[0] + (i % nx) * STEP, Z = (i) => -half[1] + Math.floor(i / nx) * STEP;
  const open = new Float32Array(nx * nz).map((_, i) => field(X(i), Z(i)));
  const cell = (x, z) => Math.max(0, Math.min(nz - 1, Math.round((z + half[1]) / STEP))) * nx + Math.max(0, Math.min(nx - 1, Math.round((x + half[0]) / STEP)));

  /** Walking distance to one goal from every cell. Walls cost extra, so trails keep to the middle. */
  function flood(goal) {
    const dist = new Float32Array(nx * nz).fill(1e9), from = cell(...goal);
    // A ring of buckets instead of a heap: steps are short, so a cell is settled when its bucket comes up.
    const buckets = [[from]];
    dist[from] = 0;
    for (let b = 0; b < buckets.length; b++) for (const i of buckets[b] ?? []) {
      const d = dist[i];
      if (Math.floor(d * 8) !== b) continue;
      const cx = i % nx, cz = Math.floor(i / nx);
      for (let dz = -1; dz <= 1; dz++)
        for (let dx = -1; dx <= 1; dx++) {
          const x = cx + dx, z = cz + dz, j = z * nx + x;
          if ((!dx && !dz) || x < 0 || z < 0 || x >= nx || z >= nz) continue;
          if (open[j] < 0.35 && Math.hypot(X(j) - goal[0], Z(j) - goal[1]) > 1.1) continue;
          const next = d + Math.hypot(dx, dz) * STEP * (1 + 0.5 / Math.max(0.3, open[j]));
          if (next < dist[j] - 1e-5) (dist[j] = next), (buckets[Math.floor(next * 8)] ??= []).push(j);
        }
    }
    return dist;
  }
  const goals = { ...def.places };
  def.cracks.forEach((c, i) => (goals['crack' + i] = c));
  const floods = {};
  const floodOf = (key) => (floods[key] ??= flood(goals[key]));
  const way = (x, z, key) => floodOf(key)[cell(x, z)];

  /** Nothing in the way between two points, with room for a body. */
  const clear = (x0, z0, x1, z1, room = 0.5) => {
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.35);
    for (let k = 1; k < n; k++) if (field(x0 + ((x1 - x0) * k) / n, z0 + ((z1 - z0) * k) / n) < room) return false;
    return true;
  };
  /** Can somebody at (x0, z0) see the floor at (x1, z1)? Only pillars and walls hide something. */
  const sees = (x0, z0, x1, z1) => def.pillars.every(([px, pz, r]) => seg(px, pz, [x0, z0], [x1, z1]) >= r) && (def.ellipses.length < 2 || clear(x0, z0, x1, z1, -0.2));

  /** Corner points of a walk from (x, z) to a goal such as 'queen' or 'crack2'. side: how far this ant keeps off the middle of the trail. */
  function route(x, z, key, side = 0) {
    const dist = floodOf(key), goal = goals[key], raw = [[x, z]];
    let i = cell(x, z);
    for (let guard = 0; guard < 160 && dist[i] > STEP; guard++) {
      let best = i;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const cx = (i % nx) + dx, cz = Math.floor(i / nx) + dz, j = cz * nx + cx;
        if (cx >= 0 && cz >= 0 && cx < nx && cz < nz && dist[j] < dist[best]) best = j;
      }
      if (best === i) break;
      raw.push([X((i = best)), Z(i)]);
    }
    raw.push(goal);
    const out = [];
    for (let a = 0; a < raw.length - 1; ) {
      let b = a + 1;
      while (b + 1 < raw.length && clear(...raw[a], ...raw[b + 1], 0.75)) b++;
      out.push(raw[(a = b)]);
    }
    // Long legs get a middle point, then everything but the goal moves to this ant's side of the trail.
    const full = [];
    let last = [x, z];
    for (const p of out) {
      if (near(last, p) > 5) full.push([(last[0] + p[0]) / 2, (last[1] + p[1]) / 2]);
      full.push((last = p));
    }
    last = [x, z];
    return full.map((p, k) => {
      const prev = last;
      last = p;
      if (k === full.length - 1) return [...p];
      const l = near(prev, p) || 1, q = [p[0] - ((p[1] - prev[1]) / l) * side, p[1] + ((p[0] - prev[0]) / l) * side];
      return field(...q) > 0.6 ? q : [...p];
    });
  }
  /** How many units of detour a crumb at (x, z) means for an honest ant, 0 on the trails pantry -> queen and pantry -> nursery. The best public clue there is. */
  const stray = (x, z) => {
    const from = way(x, z, 'pantry');
    let best = 99;
    for (const k of ['queen', 'nursery']) best = Math.min(best, from + way(x, z, k) - way(...def.places.pantry, k));
    return Math.max(0, best);
  };
  const hall = { id: HALLS[id] ? id : 'queen', field, half, places: def.places, cracks: def.cracks, pillars: def.pillars, ellipses: def.ellipses, goals, route, clear, sees, way, stray };
  cache.set(id, hall);
  return hall;
}

/** A random free spot, for the start of a round. */
export function anywhere(hall, rng, room = 0.8) {
  for (let i = 0; i < 200; i++) {
    const x = rng.range(-hall.half[0], hall.half[0]), z = rng.range(-hall.half[1], hall.half[1]);
    if (hall.field(x, z) > room) return [x, z];
  }
  return [3, 3];
}
/** Inside the crack, facing the hall: where bodies come out. */
export function mouth(hall, c, inset = 0.35) {
  const [x, z] = hall.cracks[c], e = 0.05;
  const gx = hall.field(x + e, z) - hall.field(x - e, z), gz = hall.field(x, z + e) - hall.field(x, z - e), l = Math.hypot(gx, gz) || 1;
  return { x: x + (gx / l) * inset, z: z + (gz / l) * inset, yaw: Math.atan2(gx, gz) };
}
export { createRng };
