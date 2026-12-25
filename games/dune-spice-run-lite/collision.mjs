import { clamp, heightAt } from './rules.mjs';

export function collideRock(before, after, rock, radius = 17) {
  const dx = after.x - before.x, dz = after.z - before.z;
  const ox = before.x - rock.x, oz = before.z - rock.z, boundary = rock.radius + radius;
  const a = dx * dx + dz * dz, b = 2 * (ox * dx + oz * dz), c = ox * ox + oz * oz - boundary * boundary;
  let entry = 0, exit = 1;
  if (a < .000001) { if (c > 0) return null; }
  else {
    const discriminant = b * b - 4 * a * c;
    if (discriminant < 0) return null;
    const root = Math.sqrt(discriminant);
    entry = Math.max(0, (-b - root) / (2 * a)); exit = Math.min(1, (-b + root) / (2 * a));
    if (entry > exit) return null;
  }
  const y0 = heightAt(before.x, before.z) - 5 + before.offset;
  const y1 = heightAt(after.x, after.z) - 5 + after.offset, dy = y1 - y0;
  const low = rock.minY - radius, high = rock.maxY + radius;
  let verticalEntry = 0, verticalExit = 1;
  if (Math.abs(dy) < .000001) { if (y0 < low || y0 > high) return null; }
  else {
    const t0 = (low - y0) / dy, t1 = (high - y0) / dy;
    verticalEntry = Math.max(0, Math.min(t0, t1)); verticalExit = Math.min(1, Math.max(t0, t1));
    if (verticalEntry > verticalExit) return null;
  }
  const t = Math.max(entry, verticalEntry);
  if (t > Math.min(exit, verticalExit)) return null;
  if (verticalEntry > entry && dy < 0) return { x: after.x, z: after.z, y: high + .08, top: true, nx: 0, nz: 0, impact: Math.max(0, -after.verticalSpeed || 0) };
  const hx = before.x + dx * t, hz = before.z + dz * t;
  const length = Math.hypot(hx - rock.x, hz - rock.z);
  const nx = length > .001 ? (hx - rock.x) / length : -Math.sin(after.heading);
  const nz = length > .001 ? (hz - rock.z) / length : -Math.cos(after.heading);
  const inward = Math.min(0, dx * nx + dz * nz), remaining = 1 - clamp(t, 0, 1);
  return {
    x: rock.x + nx * (boundary + .08) + (dx - inward * nx) * remaining,
    z: rock.z + nz * (boundary + .08) + (dz - inward * nz) * remaining,
    y: y0 + dy * t, nx, nz, top: false,
    impact: after.speed * -inward / Math.max(.001, Math.sqrt(a))
  };
}
