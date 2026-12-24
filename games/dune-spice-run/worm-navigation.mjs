import { clamp, trailPoint } from './rules.mjs';

const bodyLength = 210, rockMargin = 25, wormMargin = 54, turnRate = .6;
const angle = value => Math.atan2(Math.sin(value), Math.cos(value));

function pointDistance2(p, a, b) {
  const x = b.x - a.x, z = b.z - a.z;
  const t = clamp(((p.x - a.x) * x + (p.z - a.z) * z) / Math.max(.0001, x * x + z * z), 0, 1);
  return (p.x - a.x - x * t) ** 2 + (p.z - a.z - z * t) ** 2;
}
function segmentDistance2(a, b, c, d) {
  const x = b.x - a.x, z = b.z - a.z, u = d.x - c.x, v = d.z - c.z;
  const determinant = x * v - z * u;
  if (Math.abs(determinant) > .00001) {
    const qx = c.x - a.x, qz = c.z - a.z;
    const t = (qx * v - qz * u) / determinant, s = (qx * z - qz * x) / determinant;
    if (t >= 0 && t <= 1 && s >= 0 && s <= 1) return 0;
  }
  return Math.min(pointDistance2(a, c, d), pointDistance2(b, c, d), pointDistance2(c, a, b), pointDistance2(d, a, b));
}
export function wormBody(worm) {
  const points = [{ x: worm.x, z: worm.z }];
  for (let along = 14; along < bodyLength; along += 14) points.push(trailPoint(worm.trail, worm.traveled - along));
  points.push(trailPoint(worm.trail, worm.traveled - bodyLength));
  return points;
}
function hazardsFor(worm, obstacles, others, predict = false) {
  const hazards = [];
  for (const rock of obstacles) if (Math.hypot(worm.x - rock.x, worm.z - rock.z) < rock.radius + 650)
    hazards.push({ a: rock, b: rock, radius: rock.radius + rockMargin });
  for (const other of others) {
    if (other === worm) continue;
    if (Math.hypot(worm.x - other.x, worm.z - other.z) > 850) continue;
    const path = wormBody(other);
    for (let i = 1; i < path.length; i++) hazards.push({ a: path[i - 1], b: path[i], radius: wormMargin });
    if (predict && other.health) hazards.push({ a: path[0], b: {
      x: other.x + Math.sin(other.heading) * other.speed * 1.2,
      z: other.z + Math.cos(other.heading) * other.speed * 1.2
    }, radius: wormMargin + 5 });
  }
  return hazards;
}
function clearance(a, b, hazards) {
  let gap = Infinity;
  for (const h of hazards) gap = Math.min(gap, Math.sqrt(segmentDistance2(a, b, h.a, h.b)) - h.radius);
  return gap;
}

export function placeWorm(worm, obstacles = [], others = []) {
  const origin = { x: worm.x, z: worm.z }, fx = Math.sin(worm.heading), fz = Math.cos(worm.heading);
  function place(x, z) {
    const head = { x, z }, tail = { x: x - fx * bodyLength, z: z - fz * bodyLength };
    const forward = { x: x + fx * 160, z: z + fz * 160 };
    const hazards = hazardsFor(head, obstacles, others);
    if (clearance(tail, forward, hazards) < 8) return false;
    worm.x = x; worm.z = z;
    worm.trail = [{ distance: -350, x: x - fx * 350, z: z - fz * 350, offset: 9 }, { distance: 0, x, z, offset: 9 }];
    return true;
  }
  if (place(origin.x, origin.z)) return;
  for (let ring = 1; ring <= 16; ring++) for (let lane = -ring; lane <= ring; lane++) {
    for (const ahead of [0, ring * 90]) {
      if (place(origin.x + fz * lane * 85 + fx * ahead, origin.z - fx * lane * 85 + fz * ahead)) return;
    }
  }
  let edge = origin.x;
  for (const rock of obstacles) edge = Math.max(edge, rock.x + rock.radius + rockMargin);
  for (const other of others) for (const p of wormBody(other)) edge = Math.max(edge, p.x + wormMargin);
  place(edge + bodyLength + 260, origin.z);
}

export function moveWorm(worm, dt, obstacles = [], others = []) {
  const nav = worm.navigation ||= { course: worm.heading, heading: worm.heading, timer: 0, turns: 0, stops: 0 };
  nav.timer -= dt;
  if (nav.timer <= 0) {
    nav.timer = .16;
    const hazards = hazardsFor(worm, obstacles, others, true);
    let best = Infinity, selected = nav.course;
    for (const offset of [0, -.25, .25, -.5, .5, -.8, .8, -1.15, 1.15, -1.6, 1.6, -2.2, 2.2, Math.PI]) {
      const goal = angle(nav.course + offset);
      let heading = worm.heading, p = { x: worm.x, z: worm.z }, gap = Infinity;
      for (let i = 0; i < 12; i++) {
        heading = angle(heading + clamp(angle(goal - heading), -turnRate * .28, turnRate * .28));
        const next = { x: p.x + Math.sin(heading) * worm.speed * .28, z: p.z + Math.cos(heading) * worm.speed * .28 };
        gap = Math.min(gap, clearance(p, next, hazards)); p = next;
      }
      const cost = Math.abs(offset) * .75 + Math.abs(angle(goal - worm.heading)) * .25
        + Math.max(0, 55 - gap) * .025 + (gap < 0 ? 100 - gap * 2 : 0);
      if (cost < best) { best = cost; selected = goal; }
    }
    nav.heading = selected;
  }
  const turn = clamp(angle(nav.heading - worm.heading), -turnRate * dt, turnRate * dt);
  worm.heading = angle(worm.heading + turn);
  if (Math.abs(turn) > .00001) nav.turns++;
  const next = { x: worm.x + Math.sin(worm.heading) * worm.speed * dt, z: worm.z + Math.cos(worm.heading) * worm.speed * dt };
  if (clearance(worm, next, hazardsFor(worm, obstacles, others)) < 0) {
    nav.timer = 0; nav.stops++; return;
  }
  worm.x = next.x; worm.z = next.z;
}

export function recordWormPath(worm) {
  if (worm.traveled > worm.trail.at(-1).distance + .6)
    worm.trail.push({ distance: worm.traveled, x: worm.x, z: worm.z, offset: worm.offset });
  else worm.trail.at(-1).offset = worm.offset;
  while (worm.trail.length > 2 && worm.trail[1].distance < worm.traveled - bodyLength - 80) worm.trail.shift();
}
