import { clamp, trailPoint } from './rules.mjs';

// The worms choose exactly the same ways as in the original. Only the work is smaller:
// a hazard that is too far away to change the answer is skipped, and so is a course that has already lost.
// The original measured everything against everything, which stopped the game for up to a quarter of a second.
// tools/check-rules.mjs plays long flights with both versions and compares every number.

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
// Something to keep away from: the line from a to b, with room around it. x, z and reach describe a circle around all of it.
const length = (x, z) => Math.sqrt(x * x + z * z);
const hazard = (a, b, radius) => ({ a, b, radius, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, reach: length(b.x - a.x, b.z - a.z) / 2 + radius });
const rockHazard = rock => hazard(rock, rock, rock.radius + rockMargin);

// The body of a worm as hazards. The other worms ask for it again and again, so it is kept until the worm moves.
const bodies = new WeakMap();
function bodyOf(worm) {
  const { x, z, traveled, trail } = worm, end = trail.at(-1), known = bodies.get(worm);
  if (known && known.x === x && known.z === z && known.traveled === traveled && known.trail === trail && known.end === end && known.points === trail.length) return known;
  const path = wormBody(worm), body = { x, z, traveled, trail, end, points: trail.length, head: path[0], hazards: [] };
  for (let i = 1; i < path.length; i++) body.hazards.push(hazard(path[i - 1], path[i], wormMargin));
  bodies.set(worm, body); return body;
}
// Everything that comes closer than `room` to the head of a worm. `ahead` also counts where the other worms will be soon.
function hazardsFor(worm, obstacles, others, room, ahead = false) {
  const hazards = [];
  const near = (x, z, reach) => { const dx = x - worm.x, dz = z - worm.z, far = reach + room; return dx * dx + dz * dz < far * far; };
  for (const rock of obstacles) if (near(rock.x, rock.z, rock.radius + rockMargin)) hazards.push(rockHazard(rock));
  for (const other of others) {
    if (other === worm) continue;
    const body = bodyOf(other); for (const h of body.hazards) if (near(h.x, h.z, h.reach)) hazards.push(h);
    if (!ahead || !other.health) continue;
    const h = hazard(body.head, {
      x: other.x + Math.sin(other.heading) * other.speed * 1.2,
      z: other.z + Math.cos(other.heading) * other.speed * 1.2
    }, wormMargin + 5);
    if (near(h.x, h.z, h.reach)) hazards.push(h);
  }
  return hazards;
}
// How much room the line from a to b leaves. `gap` is the least room known so far. A hazard that cannot leave less than that is not measured.
function clearance(a, b, hazards, gap) {
  const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, half = length(b.x - a.x, b.z - a.z) / 2 + .001; // .001: more than all rounding errors.
  for (const h of hazards) {
    const near = gap + half + h.reach, dx = h.x - x, dz = h.z - z;
    if (near <= 0 || dx * dx + dz * dz >= near * near) continue;
    gap = Math.min(gap, Math.sqrt(segmentDistance2(a, b, h.a, h.b)) - h.radius);
  }
  return gap;
}

export function placeWorm(worm, obstacles = [], others = []) {
  const origin = { x: worm.x, z: worm.z }, fx = Math.sin(worm.heading), fz = Math.cos(worm.heading);
  const hazards = [...obstacles.map(rockHazard), ...others.flatMap(other => bodyOf(other).hazards)]; // One list for all tries.
  function place(x, z) {
    const tail = { x: x - fx * bodyLength, z: z - fz * bodyLength };
    const forward = { x: x + fx * 160, z: z + fz * 160 };
    if (clearance(tail, forward, hazards, 8) < 8) return false;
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
    const hazards = hazardsFor(worm, obstacles, others, worm.speed * .28 * 12 + 56, true); // As far as 12 steps go, and the room it likes to keep.
    let best = Infinity, selected = nav.course;
    for (const offset of [0, -.25, .25, -.5, .5, -.8, .8, -1.15, 1.15, -1.6, 1.6, -2.2, 2.2, Math.PI]) {
      const goal = angle(nav.course + offset), effort = Math.abs(offset) * .75 + Math.abs(angle(goal - worm.heading)) * .25;
      const costWith = gap => effort + Math.max(0, 55 - gap) * .025 + (gap < 0 ? 100 - gap * 2 : 0); // More room than 55 is worth nothing extra.
      let heading = worm.heading, p = { x: worm.x, z: worm.z }, gap = 55;
      for (let i = 0; i < 12 && costWith(gap) < best; i++) { // Less room only makes a course worse, so one that has lost stays lost.
        heading = angle(heading + clamp(angle(goal - heading), -turnRate * .28, turnRate * .28));
        const next = { x: p.x + Math.sin(heading) * worm.speed * .28, z: p.z + Math.cos(heading) * worm.speed * .28 };
        gap = clearance(p, next, hazards, gap); p = next;
      }
      const cost = costWith(gap);
      if (cost < best) { best = cost; selected = goal; }
    }
    nav.heading = selected;
  }
  const turn = clamp(angle(nav.heading - worm.heading), -turnRate * dt, turnRate * dt);
  worm.heading = angle(worm.heading + turn);
  if (Math.abs(turn) > .00001) nav.turns++;
  const next = { x: worm.x + Math.sin(worm.heading) * worm.speed * dt, z: worm.z + Math.cos(worm.heading) * worm.speed * dt };
  if (clearance(worm, next, hazardsFor(worm, obstacles, others, worm.speed * dt + 1), 0) < 0) {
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
