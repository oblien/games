// Where everything in a stadium stands. Pure numbers (no three.js, no DOM): shared by geometry, crowd, camera and tests. Owner: arena.
import { ARENAS } from '../../data/arenas.js';

/**
 * A bowl is one path around the pitch (rounded rectangle) and a profile that is swept along it.
 * side / end: free ground between the pitch and the first seat. round: corner radius of that path.
 * d = metres outward from the path. lower / upper: { d, y, rows, deep, rise }.
 */
export const BOWLS = {
  colosseum: { side: 4.6, end: 9.4, round: 10, bay: 4.6, front: 1.5, lower: { d: 0.5, y: 1.05, rows: 8, deep: 1, rise: 0.56 }, wall: 8.6, upper: { d: 7.9, y: 8.95, rows: 7, deep: 0.95, rise: 0.74 }, crown: 14.75, top: 18.9, gap: 13.2 },
  skyforge: { side: 4.6, end: 9.4, round: 9, bay: 4.6, front: 1.2, lower: null, wall: 0, upper: null, crown: 0, top: 0, gap: 0 },
  undercage: { side: 1.6, end: 7.2, round: 4, bay: 4, front: 0.9, lower: { d: 0.4, y: 0.8, rows: 5, deep: 0.95, rise: 0.7 }, wall: 5.4, upper: null, crown: 0, top: 9.6, gap: 0 },
};

/** Points of the path with outward normals: { x, z, nx, nz, s metres along, part 'side' | 'end' | 'corner' }. The last one equals the first. */
export function bowlPath(id) {
  const a = ARENAS[id], b = BOWLS[id], A = a.halfW + b.side, B = a.halfL + b.end, R = b.round, out = [];
  let s = 0;
  const add = (x, z, nx, nz, part) => { const p = out.at(-1); if (p) s += Math.hypot(x - p.x, z - p.z); out.push({ x, z, nx, nz, s, part }); };
  const line = (x0, z0, x1, z1, nx, nz, part) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / b.bay / 2) * 2); for (let i = 0; i < n; i++) add(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, nx, nz, part); };
  const bend = (cx, cz, from) => { for (let i = 0; i < 6; i++) { const t = from + (i / 6) * (Math.PI / 2); add(cx + Math.cos(t) * R, cz + Math.sin(t) * R, Math.cos(t), Math.sin(t), 'corner'); } };
  line(A, -(B - R), A, B - R, 1, 0, 'side'); bend(A - R, B - R, 0);
  line(A - R, B, -(A - R), B, 0, 1, 'end'); bend(-(A - R), B - R, Math.PI / 2);
  line(-A, B - R, -A, -(B - R), -1, 0, 'side'); bend(-(A - R), -(B - R), Math.PI);
  line(-(A - R), -B, A - R, -B, 0, -1, 'end'); bend(A - R, -(B - R), -Math.PI / 2);
  add(A, -(B - R), 1, 0, 'side');
  return out;
}

/** Metres outside the front of the stands at a place, negative on the free ground. */
export function outside(id, x, z) {
  const a = ARENAS[id], b = BOWLS[id], A = a.halfW + b.side - b.round, B = a.halfL + b.end - b.round, dx = Math.abs(x) - A, dz = Math.abs(z) - B;
  return Math.hypot(Math.max(0, dx), Math.max(0, dz)) + Math.min(0, Math.max(dx, dz)) - b.round;
}

/** Height of what stands there, heads of the people included. 0 on the free ground, Infinity where nothing may ever be (walls, upper tier). */
export function solidHeight(id, x, z) {
  const d = outside(id, x, z), b = BOWLS[id];
  if (d < -0.4) return 0;
  if (!b.lower) return d > 6 ? Infinity : 2;
  if (d > b.wall - 1.2) return Infinity;
  return Math.max(b.front, b.lower.y + (Math.floor(Math.max(0, d - b.lower.d + 0.6) / b.lower.deep) + 1) * b.lower.rise + 1.5);
}

/**
 * Keeps a camera in the free air: above heads, in front of the upper tier, below a roof. Moves p and returns it.
 * room: metres of distance to everything.
 */
export function keepFree(id, p, room = 0.7) {
  const a = ARENAS[id], b = BOWLS[id], limit = b.lower ? b.wall - 1.9 : 4;
  const d = outside(id, p.x, p.z);
  if (d > limit) {
    // Slide back towards the centre until it fits. A few halvings are exact enough and cost nothing.
    let lo = 0, hi = 1;
    for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (outside(id, p.x * m, p.z * m) > limit) hi = m; else lo = m; }
    p.x *= lo; p.z *= lo;
  }
  const h = solidHeight(id, p.x, p.z);
  if (Number.isFinite(h) && h > 0) p.y = Math.max(p.y, h + room);
  p.y = Math.max(p.y, 0.35);
  if (a.roof) p.y = Math.min(p.y, a.roof - room);
  return p;
}

/** Places of the statues and gate towers in the Colosseum, for geometry, crowd gaps and tests. */
export const STATUES = [
  { who: 'kira', x: -9.2, z: -35.4, yaw: 0.22 }, { who: 'nova', x: 9.2, z: -35.4, yaw: -0.22 },
  { who: 'nova', x: -9.2, z: 35.4, yaw: Math.PI - 0.22 }, { who: 'kira', x: 9.2, z: 35.4, yaw: Math.PI + 0.22 },
  { who: 'zane', x: -26.6, y: 6.9, z: 0, yaw: Math.PI / 2, tunnel: true },
];
export const PLINTH = { half: 2.3, top: 2.5 };

/** Everything that has seats: rows of [path point pair] with height. Returns { x, y, z, yaw, side, row } per card, in random order so that any first n look even. */
export function crowdSeats(id, spacing = 0.86, random = seeded(5)) {
  const b = BOWLS[id], path = bowlPath(id), seats = [];
  const tier = (t, upper) => {
    for (let row = 0; row < t.rows; row++) {
      const d = t.d + (row + 0.55) * t.deep, y = t.y + row * t.rise;
      let carry = random() * spacing;
      for (let i = 0; i + 1 < path.length; i++) {
        const p = path[i], q = path[i + 1];
        if (upper && p.part === 'end') continue;
        const x0 = p.x + p.nx * d, z0 = p.z + p.nz * d, x1 = q.x + q.nx * d, z1 = q.z + q.nz * d, len = Math.hypot(x1 - x0, z1 - z0);
        for (; carry < len; carry += spacing * (0.9 + random() * 0.25)) {
          const u = carry / len, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, aisle = Math.min(u, 1 - u) * len < 0.75 && i % 2 === 0;
          if (aisle || blocked(id, x, z, y)) continue;
          seats.push({ x, y: y + (random() - 0.5) * 0.12, z, yaw: Math.atan2(-(p.nx + (q.nx - p.nx) * u), -(p.nz + (q.nz - p.nz) * u)), side: z > 0 ? 0 : 1, row: row + (upper ? t.rows : 0) });
        }
        carry -= len;
      }
    }
  };
  if (b.lower) tier(b.lower, false);
  if (b.upper) tier(b.upper, true);
  for (let i = seats.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [seats[i], seats[j]] = [seats[j], seats[i]]; }
  return seats;
}
/** No seats inside statues, plinths and the tunnel. */
export function blocked(id, x, z, y) {
  if (id !== 'colosseum') return false;
  for (const s of STATUES) {
    if (s.tunnel ? Math.abs(z - s.z) < 4.3 && x < -22 && y < 7.4 : Math.abs(x - s.x) < PLINTH.half + 0.7 && Math.abs(z - s.z) < PLINTH.half + 2.4 && y < 5) return true;
  }
  return false;
}
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Corners of the pitch wall, counter-clockwise seen from above, starting at the +x side. The ball bounces exactly here. */
export function wallCorners(id) {
  const { halfW: X, halfL: Z, corner: c } = ARENAS[id];
  return [[X, -(Z - c)], [X, Z - c], [X - c, Z], [-(X - c), Z], [-X, Z - c], [-X, -(Z - c)], [-(X - c), -Z], [X - c, -Z]];
}
