import { burnAge, burnTime } from './groves.js';
import { clamp, footing, blocked, validPose, nearbyTrees, forest } from './island.js';
import { dragonCeiling, dragons, shrines, inNorth, onDragon, atNest } from './dragon-lands.js';
import { seaLimit, isleAt } from './sky.js';
const { min, max, sin, cos, hypot, abs, atan2 } = Math;

export function saddle(p, parked) {
  const id = parked?.dragon ?? atNest(p);
  if (id < 0) return false;
  const d = parked ?? dragons[id];
  Object.assign(p, {
    dragon: id,
    downed: false,
    x: d.x,
    z: d.z,
    y: d.y,
    yaw: d.yaw ?? 0,
    wingSpeed: 0,
    landing: false,
    vy: 0,
    flying: true,
    grounded: false,
    flightHeight: d.y + 10,
    boost: 0,
    cooldown: 0,
    bank: 0,
    armed: false,
    glide: false,
  });
  return true;
}
export function flap(p) {
  if (!onDragon(p) || p.downed) return;
  if (!p.flying || p.landing) {
    p.flying = true;
    p.landing = false;
    p.grounded = false;
    p.flightHeight = min(dragonCeiling, p.y + 10);
    p.vy = max(2, p.vy);
  } else {
    p.landing = true;
    p.boost = 0;
  }
}
export function rush(p) {
  if (!onDragon(p) || p.downed || p.cooldown > 0 || p.landing || !p.flying) return false;
  p.boost = 1.08;
  p.cooldown = 3.2;
  return true;
}
export function dragonStep(p, dx, dz, dt, vertical, data, region) {
  p.cooldown = max(0, p.cooldown - dt);
  p.boost = max(0, p.boost - dt);
  if (p.downed) {
    dx = dz = vertical = p.boost = 0;
    p.landing = true;
  }
  const flight = p.flying;
  if (vertical > 0 && (!flight || p.landing)) flap(p);
  const input = hypot(dx, dz);
  const turn = input ? atan2(dx, -dz) - p.yaw : 0;
  const err = atan2(sin(turn), cos(turn));
  const spin = clamp(err * 4.4, -3.6, 3.6);
  p.yaw += spin * dt;
  p.bank += (clamp(-spin * 0.22, -0.66, 0.66) - p.bank) * (1 - Math.exp(-dt * 5.2));
  const fast = p.boost > 0;
  const lifted = data.sigils?.some((i) => i >= 4 && hypot(shrines[i].x - p.x, shrines[i].z - p.z) < 10);
  const top = flight
    ? (fast ? [37, 34, 44][p.dragon] : [20, 18, 23][p.dragon]) +
      (data.sigils?.length === shrines.length ? 4 : 0)
    : 7;
  const speed = top * (fast ? 1 : min(input, 1)) * max(0.08, cos(err));
  p.wingSpeed += (speed - p.wingSpeed) * (1 - Math.exp(-dt * (input ? 4.6 : 6.7)));
  const step = p.wingSpeed * dt;
  const ground = (x, z) => (region ? region.height(x, z) : footing(data, x, z, p.y));
  const move = (x, z) => {
    if (
      region
        ? region.blocked(x, z, p)
        : (hypot(x, z) > seaLimit && !inNorth(x, z)) || blocked(x, z, p.y, 0.98, p, data)
    )
      return;
    const isle = !region && isleAt(x, z);
    if (isle && p.y < isle.y - 0.52 && p.y > isle.y - 7) return;
    const dest = ground(x, z);
    if (dest > p.y + (flight ? 1.1 : 0.62)) return;
    p.x = x;
    p.z = z;
  };
  if (step > 0.00001) {
    move(p.x + sin(p.yaw) * step, p.z);
    move(p.x, p.z - cos(p.yaw) * step);
    p.walk += step * 1.35;
  }
  const floor = max(0.04, ground(p.x, p.z));
  if (!p.flying) {
    p.y = floor;
    return;
  }
  const isle = !region && isleAt(p.x, p.z);
  const limit = isle && p.y < isle.y - 0.52 ? max(floor, isle.y - 7) : dragonCeiling;
  // Hover at the chosen altitude and rise ahead of slopes. Landing works
  // over shorelines, player-built platforms, and the original sky gardens.
  if (vertical !== 0) p.flightHeight = clamp(p.y + vertical * 4.8, floor, limit);
  if (p.landing) p.flightHeight = floor;
  else if (!vertical) {
    const ahead = ground(p.x + sin(p.yaw) * step * 23, p.z - cos(p.yaw) * step * 23);
    p.flightHeight = max(p.flightHeight, min(limit, max(floor, ahead) + 2.4));
    if (lifted) p.flightHeight = max(p.flightHeight, 38);
  }
  const target = clamp(p.flightHeight, floor, limit);
  p.vy += (clamp((target - p.y) * 3, -13, 15) - p.vy) * (1 - Math.exp(-dt * 8));
  p.y = clamp(p.y + p.vy * dt, floor, limit);
  if (vertical !== 0) p.flightHeight = p.y;
  if ((vertical < 0 || p.landing) && p.y <= floor + 0.13) {
    Object.assign(p, { flying: false, landing: false, grounded: true, y: floor, vy: 0, bank: 0, boost: 0 });
  }
}

// Resolve a cast from a direction. The caller cannot select its endpoint
// or name the shrine it wants to light. Solid objects block the beam.
export const reach = [42, 43, 46];
export function breath(data, p, angle, tilt, opponents = [], now = Date.now()) {
  if (
    !validPose(p) ||
    !onDragon(p) ||
    p.downed ||
    ![angle, tilt].every(Number.isFinite) ||
    abs(angle) > 1e7 ||
    abs(tilt) > 1.5
  )
    return;
  const type = p.dragon;
  const start = [p.x, p.y + 4, p.z];
  const range = reach[type];
  let victim = null;
  let mark = -1,
    best = Infinity;
  let dx = sin(angle) * cos(tilt),
    dz = -cos(angle) * cos(tilt),
    dy = -sin(tilt);
  // Aiming tolerance grows slowly with range. Pick a nearer dragon in
  // the stream before a farther one. Never accept a player ID from the shooter.
  for (const { id, q } of opponents) {
    if (!onDragon(q) || !validPose(q)) continue;
    const x = q.x - start[0],
      y = q.y + 2.55 - start[1],
      z = q.z - start[2];
    const dist = hypot(x, y, z);
    if (dist < 1.5 || dist > range || dist >= best) continue;
    const along = x * dx + y * dy + z * dz;
    if (along <= dist * 0.81 || dist * dist - along * along > (2.8 + dist * 0.068) ** 2) continue;
    victim = { id, q };
    best = dist;
  }
  for (const [i, s] of shrines.entries()) {
    if (s.dragon !== type || data.sigils?.includes(i)) continue;
    const x = s.x - start[0],
      y = s.y + 1.6 - start[1],
      z = s.z - start[2],
      dist = hypot(x, y, z);
    if (dist < 2 || dist > range || dist > best) continue;
    const alignment = (x * dx + y * dy + z * dz) / dist;
    // Give the updraft some vertical forgiveness, without a broad horizontal snap.
    const facing = (sin(angle) * x - cos(angle) * z) / max(0.001, hypot(x, z));
    if (facing < 0.93 || alignment < 0.795 || (victim && alignment < 0.988)) continue;
    victim = null;
    best = dist;
    mark = i;
  }
  let prop = null;
  // A canopy can intercept a miss. Frost can also target the blackened stump.
  if (!victim && mark < 0) {
    let error = 1;
    for (const t of nearbyTrees(p.x, p.z, range)) {
      const age = burnAge(data, t.id, now);
      if (type !== 1 && age >= burnTime) continue;
      const x = t.x - start[0],
        y = t.y + (age >= burnTime ? 0.84 : t.h * 0.58) - start[1],
        z = t.z - start[2];
      const dist = hypot(x, y, z),
        along = x * dx + y * dy + z * dz;
      if (dist < 2 || dist > range || along < dist * 0.92) continue;
      const margin = (type === 1 && age >= 0 ? 5.7 : Math.max(1.7, t.h * 0.23)) + dist * 0.044;
      const miss = (dist * dist - along * along) / (margin * margin);
      if (miss > error) continue;
      prop = t.id;
      best = dist;
      error = miss;
    }
  }
  if (prop !== null) {
    const t = forest[prop];
    dx = (t.x - start[0]) / best;
    dz = (t.z - start[2]) / best;
    dy = (t.y + (burnAge(data, t.id, now) >= burnTime ? 0.84 : t.h * 0.58) - start[1]) / best;
  } else if (victim) {
    const { q } = victim;
    dx = (q.x - start[0]) / best;
    dy = (q.y + 2.55 - start[1]) / best;
    dz = (q.z - start[2]) / best;
  } else if (mark >= 0) {
    const s = shrines[mark];
    dx = (s.x - start[0]) / best;
    dy = (s.y + 1.6 - start[1]) / best;
    dz = (s.z - start[2]) / best;
  } else best = range;
  let end,
    impact = false;
  for (let d = 0.65; d < best + 0.65; d += 0.65) {
    const t = min(d, best);
    end = [start[0] + t * dx, start[1] + t * dy, start[2] + t * dz];
    const [x, y, z] = end;
    if (y <= max(0.1, footing(data, x, z, y)) || blocked(x, z, y, 0, null, data, now)) {
      // Mark solid contact. Open air and sea never start a ground fire.
      impact = y > 0.11;
      victim = null;
      if (prop !== null && hypot(x - forest[prop].x, z - forest[prop].z) > 2) prop = null;
      mark = -1;
      break;
    }
  }
  return { kind: 'element', type, start, end, mark, prop, impact, victim: victim?.id ?? null };
}
export function awaken(data, cast) {
  if (
    !cast ||
    cast.mark < 0 ||
    shrines[cast.mark]?.dragon !== cast.type ||
    data.sigils?.includes(cast.mark)
  )
    return;
  return { ...data, sigils: [...(data.sigils ?? []), cast.mark] };
}
