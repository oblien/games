import { clamp } from './map.js';
import { choosing } from './deployment.js';

const { cos, sin, exp, abs, hypot, max, min } = Math;
export const flightDuration = 14;
export const wingHealth = 95;
export const wallCost = 35;
export const bloomCost = 25;
export const mounted = (p) => p?.mount >= 0;
export const ticking = (p, key, dt) => (p[key] = max(0, (p[key] || 0) - dt));

export function release(p) {
  if (!mounted(p)) return;
  p.mount = -1;
  p.wingHP = p.flight = p.dash = 0;
  p.rest = 17;
  p.vy = 1.5;
  p.glide = p.autoGlide = true;
  p.cool = 0.26;
  p.aim = false;
  p.grounded = false;
}
export function callDragon(p) {
  if (mounted(p)) {
    release(p);
    return;
  }
  if (!p.bonds || p.rest > 0 || p.chute || p.heal > 0) return;
  p.mount = p.element;
  p.wingHP = wingHealth;
  p.flight = flightDuration;
  p.chill = p.slide = p.mantle = p.reload = p.crouch = p.aim = 0;
  p.cool = 0.32;
  p.vy = 12;
  p.grounded = false;
  p.glide = p.autoGlide = false;
  p.altitude = Math.max(9, p.y + 6);
}
export function cycleElement(p) {
  if (!p.bonds || mounted(p)) return;
  for (let n = 1; n <= 3; n++) {
    const i = (p.element + n) % 3;
    if (p.bonds & (1 << i)) {
      p.element = i;
      return;
    }
  }
}
function fly(p, i, dt, field, dx, dz) {
  const d = hypot(dx, dz);
  if (i.jump && !p.dashWait) {
    p.dash = 0.36;
    p.dashWait = 2.3;
    p.altitude = min(21, p.altitude + 1.6);
  }
  if (i.lift || i.crouch) p.altitude = clamp(p.altitude + (+!!i.lift - +!!i.crouch) * dt * 9.5, 4, 22);
  const speed = p.dash ? 24 : i.aim ? 6.6 : i.fast ? 14.4 : 11;
  const x = p.dash ? sin(p.yaw) : dx,
    z = p.dash ? -cos(p.yaw) : dz;
  const friction = 1 - exp(-dt * (p.dash ? 12 : 5.8));
  p.vx += (x * speed - p.vx) * friction;
  p.vz += (z * speed - p.vz) * friction;
  p.move = d > 0.035 || p.dash > 0;
  p.fast = p.dash > 0 || (i.fast && p.move);
  const u = p.x + p.vx * dt,
    v = p.z + p.vz * dt;
  const atTop = field.floor(u, v, Infinity, 0.72);
  // Keep the wings over the canopy. Pull up first when approaching a tower.
  const forward = field.floor(p.x + p.vx * 0.27, p.z + p.vz * 0.27, Infinity, 0.86);
  const target = max(atTop + 2.25, forward + 2.25, p.altitude);
  p.vy += (clamp((target - p.y) * 5, -8, 14) - p.vy) * (1 - exp(-dt * 11));
  p.y = max(field.ground(p.x, p.z) + 1.2, p.y + p.vy * dt);
  if (p.y > atTop + 1.12 && field.insideMap(u, v, 1.42)) {
    p.x = u;
    p.z = v;
  } else if (field.fits(u, v, p.y - 1.15, 0.42, 3.8)) {
    p.x = u;
    p.z = v;
  }
  p.bank += (clamp(-i.x * 0.48, -0.48, 0.48) - p.bank) * (1 - exp(-dt * 5));
  p.grounded = p.crouch = p.swim = false;
}

// Simulated at 40 Hz, also used to predict the local guest. Move against the
// footprint, rather than a single point at the centre of the avatar.
export function islandMotion(p, i, dt, s) {
  const f = s.field;
  if (p.chute && choosing(s)) {
    i.jump = false;
    return;
  }
  const len = hypot(i.x, i.z);
  const n = 1 / max(1, len),
    u = cos(i.yaw),
    v = sin(i.yaw);
  const dx = (i.x * u + i.z * v) * n,
    dz = (i.x * v - i.z * u) * n;
  p.yaw = i.yaw;
  p.pitch = i.pitch;
  p.aim = !!i.aim && !p.chute && !p.cut;
  for (const name of [
    'slide',
    'slideWait',
    'mantle',
    'jumpBuffer',
    'grace',
    'springWait',
    'dash',
    'dashWait',
    'chill',
    'buildWait',
    'rest',
  ])
    ticking(p, name, dt);
  p.energy = min(100, p.energy + dt * 4.3);
  if (mounted(p)) {
    if (ticking(p, 'flight', dt) > 0) {
      fly(p, i, dt, f, dx, dz);
      return;
    }
    release(p);
  }
  p.bank = 0;
  const speed = hypot(p.vx, p.vz);
  if (p.grounded) p.grace = 0.107;
  if (i.jump) p.jumpBuffer = 0.14;
  if (i.crouch && !p.heldCrouch && p.grounded && !p.swim && speed > 6.25 && !p.slideWait) {
    p.slide = 0.63;
    p.slideWait = 1.32;
    const gain = 12.8 / speed;
    p.vx *= gain;
    p.vz *= gain;
  }
  p.heldCrouch = i.crouch;
  p.crouch = !p.chute && (i.crouch || p.slide > 0 || !f.fits(p.x, p.z, p.y, 0.395, 2.1));
  p.move = len > 0.045 || p.slide > 0;
  p.fast = !!i.fast && p.move && !p.aim && !p.crouch && !i.fire && !p.chute && !p.heal;
  if (!p.grounded && i.lift && p.vy < -0.8 && !p.chute) p.glide = true;
  if (i.fire || i.aim || p.cut || (!i.lift && !p.autoGlide)) p.glide = p.autoGlide = false;
  if (
    p.grounded &&
    !p.springWait &&
    s.field.blooms.some((a) => abs(a.y - p.y) < 1.9 && hypot(a.x - p.x, a.z - p.z) < 1.31)
  ) {
    p.vy = 16;
    p.springWait = 1.94;
    p.grace = p.jumpBuffer = p.slide = 0;
    p.grounded = false;
  } else if (p.grace > 0 && p.jumpBuffer > 0 && !p.chute) {
    p.vy = p.swim ? 6.35 : p.slide ? 9.25 : 8.2;
    p.grounded = p.crouch = false;
    p.grace = p.jumpBuffer = p.slide = 0;
  }
  const motion = p.chute
    ? f.wide
      ? 15.6
      : 9.8
    : p.heal
      ? 2.45
      : p.swim
        ? 4.7
        : p.aim
          ? 3.7
          : p.crouch
            ? 3.2
            : p.fast
              ? 10.3
              : 6.25;
  const gain = motion * (p.chill ? 0.54 : 1);
  // A slide retains its entry velocity and sheds speed more slowly downhill.
  const slope =
    p.grounded && speed > 1
      ? clamp(
          (f.ground(p.x + p.vx * 0.065, p.z + p.vz * 0.065) - f.ground(p.x, p.z)) / (speed * 0.065),
          -0.8,
          0.8,
        )
      : 0;
  const response = p.slide
    ? 1.38 + slope
    : p.chute
      ? 4
      : p.swim
        ? 6
        : p.grounded
          ? p.move
            ? 15.7
            : 23
          : len
            ? 5.3
            : 1.55;
  const g = 1 - exp(-dt * response);
  p.vx += (gain * dx - p.vx) * g;
  p.vz += (gain * dz - p.vz) * g;
  const y = p.y;
  if (p.chute) {
    // Smoothly open the chute and flare just above the landing surface.
    const altitude = max(0, y - f.floor(p.x, p.z, y, 0.395));
    const fall = f.wide ? 4.8 + (i.fast ? 11.6 : 3.8) * min(1, altitude / 6) : i.fast ? 11.6 : 5.86;
    p.vy += (-fall - p.vy) * (1 - exp(-dt * 7.4));
  } else if (p.glide && p.vy < 0) p.vy += (-2.44 - p.vy) * (1 - exp(-dt * 13));
  else p.vy = max(-27, p.vy - 21 * dt);
  const h = p.crouch ? 1.46 : 2.08;
  // A small sweep prevents a slide from crossing thin cover. If the full
  // move fails, keep the tangent velocity, so tree trunks don't trap runners.
  const rx = p.vx * dt,
    rz = p.vz * dt;
  const move = (x, z) => {
    const b = f.ground(x, z);
    if (b > p.y + 0.55 && !p.chute && b > f.ground(p.x, p.z) + 0.55) return false;
    return f.fits(x, z, max(y, b), 0.395, h);
  };
  if (move(p.x + rx, p.z + rz)) {
    p.x += rx;
    p.z += rz;
  } else {
    // A held jump catches a reachable ledge once on the way up. Add
    // vertical speed to clear its lip, retaining the usual ceiling and
    // footprint tests for every step. A blocked landing never warps us.
    if (
      !p.cut &&
      !p.climbed &&
      !p.chute &&
      !p.grounded &&
      p.vy > -0.5 &&
      p.vy < 6.3 &&
      i.lift &&
      !i.fire &&
      !p.aim &&
      !p.heal &&
      len > 0.35 &&
      speed > 0.1
    ) {
      const x = p.x + dx * 0.42,
        z = p.z + dz * 0.42;
      const lip = f.floor(x, z, Infinity, 0.36);
      const climb = lip - y;
      if (
        climb > 0.48 &&
        climb < 1.78 &&
        f.fits(x, z, lip, 0.402, 2.38) &&
        f.fits(p.x, p.z, y, 0.395, climb + 2.35)
      ) {
        p.climbed = true;
        p.vy = Math.sqrt(42 * (climb + 0.23));
        p.mantle = p.vy / 21;
        p.slide = p.grace = p.jumpBuffer = 0;
        p.glide = p.autoGlide = false;
      }
    }
    let slipped = false;
    if (p.move && speed > 1 && !p.chute) {
      // Only accept a real deflection, never push someone sideways when
      // pressing straight into a broad wall.
      for (const side of [1, -1]) {
        const a = rx * 0.71 - rz * 0.7 * side,
          b = rz * 0.71 + rx * 0.7 * side;
        if (!move(p.x + a, p.z + b)) continue;
        p.x += a;
        p.z += b;
        p.vx = (a / dt) * 0.81;
        p.vz = (b / dt) * 0.81;
        slipped = true;
        break;
      }
    }
    if (!slipped) {
      if (move(p.x + rx, p.z)) p.x += rx;
      else p.vx = 0;
      if (move(p.x, p.z + rz)) p.z += rz;
      else p.vz = 0;
    }
  }
  const floor = f.floor(p.x, p.z, y, 0.395);
  let next = y + p.vy * dt;
  if (p.vy > 0 && !f.fits(p.x, p.z, next, 0.392, h)) {
    next = y;
    p.vy = 0;
  }
  const landed = p.vy <= 0 && (next <= floor || (p.grounded && floor >= y - 0.21));
  p.grounded = landed;
  if (landed) {
    next = floor;
    p.vy = p.mantle = 0;
    p.climbed = p.chute = p.autoGlide = p.glide = false;
  }
  p.y = next;
  p.swim = landed && next < -0.28;
}
