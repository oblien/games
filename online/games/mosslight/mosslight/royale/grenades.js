import { clamp } from './map.js';
import { aimVector, eye } from './combat.js';
import { event, hitCover, hurt, alive } from './rules.js';

const { max, abs, ceil, hypot, round } = Math;
export const fuseTime = 1.75,
  blastRadius = 9;
export function grenade(p, yaw = p.yaw, pitch = p.pitch) {
  const d = aimVector(yaw, clamp(pitch + 0.32, -0.4, 1.38));
  return {
    x: p.x,
    y: p.y + eye(p),
    z: p.z,
    u: d.x * 22,
    v: d.y * 22,
    w: d.z * 22,
    fuse: fuseTime,
    by: p.index,
  };
}

// Preview and live grenades share one integrator. Each sweep is shorter
// than the grenade diameter, including a fast throw across thin cover.
export function bounce(f, g, dt) {
  g.fuse = max(0, g.fuse - dt);
  if (g.fuse < 1e-6) g.fuse = 0;
  const n = max(1, ceil((hypot(g.u, g.v, g.w) * dt) / 0.21));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    const dx = g.u * h,
      dz = g.w * h;
    const x = g.x + dx,
      z = g.z + dz;
    if (f.fits(x, z, g.y, 0.11, 0.14)) {
      g.x = x;
      g.z = z;
    } else {
      const slideX = f.fits(x, g.z, g.y, 0.11, 0.14),
        slideZ = f.fits(g.x, z, g.y, 0.11, 0.14);
      // Preserve most of the tangential speed on a glancing blow.
      if (slideX && (!slideZ || abs(dx) > abs(dz))) {
        g.x = x;
        g.w *= -0.51;
        g.u *= 0.86;
      } else if (slideZ) {
        g.z = z;
        g.u *= -0.51;
        g.w *= 0.86;
      } else {
        g.u *= -0.44;
        g.w *= -0.44;
      }
    }
    const floor = f.floor(g.x, g.z, g.y, 0.085) + 0.11;
    const y = g.y + g.v * h - 9 * h * h;
    g.v -= 18 * h;
    if (y < floor) {
      g.y = floor;
      g.v = g.v < -0.7 ? -g.v * 0.37 : 0;
      const friction = g.v ? 0.66 : Math.exp(-h * 7.8);
      g.u *= friction;
      g.w *= friction;
    } else if (g.v > 0 && !f.fits(g.x, g.z, y, 0.11, 0.14)) {
      g.v = -g.v * 0.42;
    } else g.y = y;
  }
}
// The launch starts at the player's eye. Allow the outgoing throw half
// a second to clear the warning radius. Still warn about a short toss or
// a rebound with more than a second left to move, even on a remote client
// where the packet contains a fuse and position but no projectile velocity.
export function nearbyGrenade(s, p) {
  let nearest = null;
  for (const g of s.grenades) {
    if (g.by === p.index ? g.fuse > fuseTime - 0.5 : s.players[g.by]?.team === p.team) continue;
    if (nearest && nearest.fuse <= g.fuse) continue;
    if (hypot(g.x - p.x, g.z - p.z, g.y - p.y - 1) < blastRadius + 1) nearest = g;
  }
  return nearest;
}

function explode(s, g) {
  const { obstruction, walls, crates, island } = s.field;
  const owner = s.players[g.by];
  event(s, 'blast', round(g.x * 10), round(g.y * 10), round(g.z * 10));
  const victims = alive(s);
  if (s.boss?.hp) victims.push(s.boss);
  for (const p of victims) {
    if (p.team === owner.team && p !== owner) continue;
    const dx = p.x - g.x,
      dy = p.y + (p.boss ? 0 : 1) - g.y,
      dz = p.z - g.z;
    const d = max(0.001, hypot(dx, dy, dz));
    if (d >= blastRadius || obstruction(g.x, g.y, g.z, dx / d, dy / d, dz / d, d) < d - 0.1) continue;
    const intensity = 1 - d / blastRadius;
    const botScale = owner.bot && !p.bot && island ? [0.41, 0.63, 0.85][s.level] : 1;
    hurt(s, owner, p, max(1, round(165 * intensity * botScale)), -2);
    if (island && p.hp && !p.boss) {
      const push = intensity * 7;
      p.vx += (dx / d) * push;
      p.vz += (dz / d) * push;
      if (p.grounded && intensity > 0.35) {
        p.vy = max(p.vy, push * 0.74);
        p.grounded = false;
      }
    }
  }
  // Existing cover absorbs this blast even if it breaks in the process.
  if (island)
    for (const obj of [...walls, ...crates]) {
      const d = hypot(g.x - obj.x, g.z - obj.z, g.y - obj.y);
      if (d < 6) hitCover(s, obj, round(215 * (1 - d / 6)));
    }
}
export function grenades(s, dt) {
  if (!s.grenades.length) return;
  for (const g of s.grenades) {
    bounce(s.field, g, dt);
    if (!g.fuse) explode(s, g);
  }
  s.grenades = s.grenades.filter((g) => g.fuse > 0);
}
