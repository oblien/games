// Collision against map data: standing circles, floors, flight segments, lines of sight. Pure functions, no allocation in hot paths.
// `cut` is how many outer pairs of Aqueduct segments have fallen (0 to 3), always 0 on other maps.
import { CFG } from '../config.js';
import { leftOf } from '../data/maps.js';

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const gone = (s, cut) => s.seg > 0 && s.seg <= cut;

/** Is there floor (or arena) under this point? pad shrinks the area. */
export function inside(map, cut, x, z, pad = 0) {
  const b = map.bounds;
  if (z < b.z0 + pad || z > b.z1 - pad || x < b.x0 + pad || x > b.x1 - pad) return false;
  if (map.segment) return Math.abs(x) <= leftOf(map, cut) - pad;
  return map.shape.type !== 'oct' || Math.abs(x) + Math.abs(z) <= map.shape.cut - pad * Math.SQRT2;
}

/** Keep a point inside the arena. Changes p.x and p.z, returns true if it had to. */
export function clampInside(map, cut, p, pad = CFG.BODY_R) {
  const b = map.bounds, x = p.x, z = p.z, half = map.segment ? leftOf(map, cut) : Infinity;
  p.x = clamp(p.x, Math.max(b.x0, -half) + pad, Math.min(b.x1, half) - pad);
  p.z = clamp(p.z, b.z0 + pad, b.z1 - pad);
  if (map.shape.type === 'oct') {
    const over = Math.abs(p.x) + Math.abs(p.z) - (map.shape.cut - pad * Math.SQRT2);
    if (over > 0) {
      p.x -= (Math.sign(p.x) * over) / 2;
      p.z -= (Math.sign(p.z) * over) / 2;
    }
  }
  return p.x !== x || p.z !== z;
}

/** Push a standing circle out of everything taller than a step above p.y. Returns the last solid touched, or null. */
export function pushOut(map, cut, p, r = CFG.BODY_R) {
  let touched = null;
  for (const s of map.solids) {
    if (s.h <= p.y + CFG.STEP_UP || gone(s, cut)) continue;
    if (s.type === 'cyl') {
      const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), need = s.r + r;
      if (d >= need) continue;
      touched = s;
      if (d < 1e-6) p.x = s.x + need;
      else {
        p.x = s.x + (dx / d) * need;
        p.z = s.z + (dz / d) * need;
      }
      continue;
    }
    const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1), dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    touched = s;
    if (d2 > 1e-9) {
      const d = Math.sqrt(d2);
      p.x = cx + (dx / d) * r;
      p.z = cz + (dz / d) * r;
    } else {
      const w = p.x - s.x0, e = s.x1 - p.x, n = p.z - s.z0, o = s.z1 - p.z, m = Math.min(w, e, n, o);
      if (m === w) p.x = s.x0 - r;
      else if (m === e) p.x = s.x1 + r;
      else if (m === n) p.z = s.z0 - r;
      else p.z = s.z1 + r;
    }
  }
  return touched;
}

/** Height of the highest surface a body at height y can stand on here. -Infinity over the void. */
export function floorAt(map, cut, x, z, y) {
  let floor = map.edge === 'wall' || inside(map, cut, x, z) ? 0 : -Infinity;
  for (const s of map.solids) {
    if (s.h <= floor || s.h > y + CFG.STEP_UP || gone(s, cut)) continue;
    if (s.type === 'cyl' ? (x - s.x) ** 2 + (z - s.z) ** 2 <= s.r * s.r : x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) floor = s.h;
  }
  return floor;
}

/**
 * First surface between a and b. Returns the fraction 0..1, or 2 when the way is free.
 * out receives { solid: index or -1 for the ground, nx, ny, nz }.
 */
export function sweep(map, cut, ax, ay, az, bx, by, bz, out = null) {
  const dx = bx - ax, dy = by - ay, dz = bz - az;
  let first = 2;
  if (by <= 0 && ay >= 0 && dy < 0) {
    const t = -ay / dy;
    if (map.edge === 'wall' || inside(map, cut, ax + dx * t, az + dz * t)) {
      first = t;
      if (out) set(out, -1, 0, 1, 0);
    }
  }
  for (const s of map.solids) {
    if (Math.min(ay, by) > s.h || gone(s, cut)) continue;
    if (s.type === 'cyl') {
      const ox = ax - s.x, oz = az - s.z, a = dx * dx + dz * dz, b = ox * dx + oz * dz, c = ox * ox + oz * oz - s.r * s.r;
      let t = 2, top = false;
      if (c > 0 && a > 1e-12) {
        const disc = b * b - a * c;
        if (disc >= 0) t = (-b - Math.sqrt(disc)) / a;
        if (t < 0 || t > 1 || ay + dy * t > s.h || ay + dy * t < 0) t = 2;
      }
      if (dy < 0 && ay >= s.h) {
        const k = (s.h - ay) / dy, x = ox + dx * k, z = oz + dz * k;
        if (k <= 1 && x * x + z * z <= s.r * s.r && k < t) {
          t = k;
          top = true;
        }
      }
      if (t < first) {
        first = t;
        if (out) top ? set(out, s.i, 0, 1, 0) : set(out, s.i, (ox + dx * t) / s.r, 0, (oz + dz * t) / s.r);
      }
      continue;
    }
    if (Math.min(ax, bx) > s.x1 || Math.max(ax, bx) < s.x0 || Math.min(az, bz) > s.z1 || Math.max(az, bz) < s.z0) continue;
    let enter = 0, exit = 1, face = 0;
    if (dx) {
      const p = (s.x0 - ax) / dx, q = (s.x1 - ax) / dx, lo = Math.min(p, q);
      if (lo > enter) (enter = lo), (face = 1);
      exit = Math.min(exit, Math.max(p, q));
    }
    if (dz) {
      const p = (s.z0 - az) / dz, q = (s.z1 - az) / dz, lo = Math.min(p, q);
      if (lo > enter) (enter = lo), (face = 2);
      exit = Math.min(exit, Math.max(p, q));
    }
    if (dy < 0) {
      const t = (s.h - ay) / dy;
      if (t > enter) (enter = t), (face = 3);
    } else if (dy > 0) exit = Math.min(exit, (s.h - ay) / dy);
    if (enter <= exit && enter < first) {
      first = enter;
      if (out) face === 3 ? set(out, s.i, 0, 1, 0) : face === 2 ? set(out, s.i, 0, 0, -Math.sign(dz)) : set(out, s.i, -Math.sign(dx), 0, 0);
    }
  }
  return first;
}
function set(out, solid, nx, ny, nz) {
  out.solid = solid;
  out.nx = nx;
  out.ny = ny;
  out.nz = nz;
}
/** Nothing solid between two points? */
export const sight = (map, cut, ax, ay, az, bx, by, bz) => sweep(map, cut, ax, ay, az, bx, by, bz) > 1;

/**
 * Entry of the segment (o, o + d) into an upright cylinder standing at the origin between y0 and y1. Infinity when it misses.
 * For a moving target subtract the target's own path from both ends first, then the test is exact inside the step.
 */
export function enterCylinder(ox, oy, oz, dx, dy, dz, r, y0, y1) {
  const a = dx * dx + dz * dz;
  let lo = 0, hi = 1;
  if (a > 1e-12) {
    const cross = ox * dz - oz * dx, disc = r * r * a - cross * cross;
    if (disc < 0) return Infinity;
    const mid = -(ox * dx + oz * dz), root = Math.sqrt(disc);
    lo = Math.max(lo, (mid - root) / a);
    hi = Math.min(hi, (mid + root) / a);
  } else if (ox * ox + oz * oz > r * r) return Infinity;
  if (Math.abs(dy) > 1e-9) {
    const p = (y0 - oy) / dy, q = (y1 - oy) / dy;
    lo = Math.max(lo, Math.min(p, q));
    hi = Math.min(hi, Math.max(p, q));
  } else if (oy < y0 || oy > y1) return Infinity;
  return lo <= hi ? lo : Infinity;
}

/**
 * Where does the crosshair point, and in which direction must the bow shoot to hit that spot?
 * eye, dir: camera position and unit view direction. body: the shooter. targets: visible archers ({x,y,z,tower}) the ray may stop at.
 * @returns {{yaw:number,pitch:number,x:number,y:number,z:number,far:number}}
 */
export function solveAim(map, cut, eye, dir, body, targets = [], reach = 90) {
  let far = Math.min(1, sweep(map, cut, eye.x, eye.y, eye.z, eye.x + dir.x * reach, eye.y + dir.y * reach, eye.z + dir.z * reach)) * reach;
  if (far >= reach) far = 45; // open sky: far enough to be straight, near enough to stay stable
  for (const t of targets) {
    const k = enterCylinder(eye.x - t.x, eye.y - t.y, eye.z - t.z, dir.x * far, dir.y * far, dir.z * far, CFG.BODY_R + 0.05, 0, CFG.BODY_H + (t.tower || 0));
    if (k <= 1 && k * far > 1.5) far *= k;
  }
  const x = eye.x + dir.x * far, y = eye.y + dir.y * far, z = eye.z + dir.z * far;
  const yaw = Math.atan2(z - body.z, x - body.x), flat = Math.max(0.3, Math.hypot(x - body.x, z - body.z) - CFG.BOW_OUT);
  return { yaw, pitch: Math.atan2(y - (body.y + CFG.BOW_Y), flat), x, y, z, far };
}
