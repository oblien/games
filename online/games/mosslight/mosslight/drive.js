import { floor, blocked, clamp, validPose, surface } from './island.js';
import { cars, gates, animals, jumps, asphalt, targets, route, lanes } from './county.js';
const { sin, cos, hypot, abs, max, min } = Math;
export const deltaAngle = (a, b) => Math.atan2(sin(a - b), cos(a - b));
const round = (v) => Math.round(v * 100) / 100;
const member = (id) => id === 'solo' || (typeof id === 'string' && /^[a-f0-9]{20}$/.test(id));
export const parked = ({ x, z, yaw }) => ({
  x: round(x),
  z: round(z),
  yaw: round(deltaAngle(yaw, 0)),
  driver: null,
  rider: null,
});
export const garage = cars.map(parked);
export function countyValid(data) {
  const seen = new Set();
  const unique = (list, n) =>
    list === undefined ||
    (Array.isArray(list) &&
      list.length <= n &&
      new Set(list).size === list.length &&
      list.every((i) => Number.isInteger(i) && i >= 0 && i < n));
  return (
    unique(data.fed, animals.length) &&
    unique(data.stamps, gates.length) &&
    unique(data.targets, targets.length) &&
    unique(data.tricks, jumps.length) &&
    (data.tags === undefined ||
      (Array.isArray(data.tags) &&
        data.tags.length <= 8 &&
        data.tags.every(
          (v) =>
            Array.isArray(v) &&
            v.length === 2 &&
            member(v[0]) &&
            Number.isInteger(v[1]) &&
            v[1] >= 0 &&
            v[1] <= 999,
        ))) &&
    (data.fleet === undefined ||
      (Array.isArray(data.fleet) &&
        data.fleet.length === cars.length &&
        data.fleet.every((c) => {
          if (
            !c ||
            ![c.x, c.z, c.yaw].every(Number.isFinite) ||
            hypot(c.x, c.z) > 195 ||
            abs(c.yaw) > 3.15 ||
            floor(c.x, c.z) < 0.06 ||
            (!c.driver && c.rider)
          )
            return false;
          for (const id of [c.driver, c.rider])
            if (id !== null) {
              if (!member(id) || seen.has(id)) return false;
              seen.add(id);
            }
          return true;
        })))
  );
}
export const seat = (fleet, id) => fleet.findIndex((c) => c.driver === id || c.rider === id);
export function carAt(c, i, lookup) {
  const moving = c.driver && lookup(c.driver);
  return moving?.vehicle === i && validPose(moving) ? moving : c;
}
export function releaseMissing(fleet, players, lookup) {
  return fleet.map((c, i) => {
    if (c.driver && !players.includes(c.driver)) {
      const q = parked(carAt(c, i, lookup));
      return hypot(q.x, q.z) <= 195 && floor(q.x, q.z) >= 0.06 ? q : parked(c);
    }
    if (c.rider && !players.includes(c.rider)) return { ...c, rider: null };
    return c;
  });
}
export function nearCar(fleet, p, lookup) {
  let best = -1,
    dist = 5.8;
  for (const [i, c] of fleet.entries()) {
    if (c.rider) continue;
    const q = carAt(c, i, lookup),
      d = hypot(q.x - p.x, q.z - p.z);
    if (d < dist && abs(p.y - (q.y ?? floor(q.x, q.z))) < 2.8 && abs(q.speed || 0) < 3) {
      best = i;
      dist = d;
    }
  }
  return best;
}
export function driveAction(data, cmd, p, who, players, lookup) {
  if (!validPose(p) || !member(who) || !players.includes(who) || !cmd) return;
  const fleet = releaseMissing(data.fleet ?? garage, players, lookup);
  const slot = seat(fleet, who),
    car = fleet[slot],
    { kind, id } = cmd;
  if (kind === 'park') {
    if (!car) return;
    if (car.driver === who) {
      const q = parked(p);
      if (p.vehicle !== slot || hypot(q.x, q.z) > 195 || floor(q.x, q.z) < 0.06) return;
      fleet[slot] = q;
    } else fleet[slot] = { ...car, rider: null };
    return { ...data, fleet };
  }
  if (kind === 'board') {
    if (car || p.flying || !p.grounded || !Number.isInteger(id) || !fleet[id]) return;
    const state = fleet[id],
      q = carAt(state, id, lookup);
    if (
      state.rider ||
      hypot(p.x - q.x, p.z - q.z) > 6.1 ||
      abs(p.y - (q.y ?? floor(q.x, q.z))) > 2.82 ||
      abs(q.speed || 0) > 3
    )
      return;
    if (cmd.ride !== !!state.driver) return;
    fleet[id] = { ...state, [state.driver ? 'rider' : 'driver']: who };
    return { ...data, fleet };
  }
  if (kind === 'feed') {
    const v = animals[id];
    if (
      car ||
      p.flying ||
      !p.grounded ||
      !Number.isInteger(id) ||
      !v ||
      data.fed?.includes(id) ||
      hypot(p.x - v.x, p.z - v.z) > 5.6 ||
      abs(p.y - floor(p.x, p.z)) > 2.8
    )
      return;
    return { ...data, fed: [...(data.fed ?? []), id] };
  }
  if (kind === 'stamp' || kind === 'trick') {
    const target = (kind === 'stamp' ? gates : jumps)[id];
    const k = kind === 'stamp' ? 'stamps' : 'tricks';
    if (
      !Number.isInteger(id) ||
      !target ||
      car?.driver !== who ||
      p.vehicle !== slot ||
      data[k]?.includes(id)
    )
      return;
    if (hypot(p.x - target.x, p.z - target.z) > 7.8 || abs(p.y - floor(p.x, p.z)) > 4.5) return;
    if (kind === 'trick' && !(p.speed > 9 && p.speed <= 40)) return;
    return { ...data, [k]: [...(data[k] ?? []), id] };
  }
  if (kind === 'replayJumps' && data.tricks?.length === jumps.length) return { ...data, tricks: [] };
  if (kind === 'replayTrail' && data.fed?.length === animals.length) return { ...data, fed: [] };
  if (kind === 'replayDrive' && data.stamps?.length === gates.length) return { ...data, stamps: [] };
  if (kind === 'refillRange' && data.targets?.length === targets.length) return { ...data, targets: [] };
}
// Follow a lane only with the wheel centered. Manual input takes priority,
// including when cutting across the infield or deliberately leaving a bend.
function laneTurn(p, dt, cruise) {
  const { x, z, yaw, speed } = p;
  if (speed < 0.35) return;
  const look = 5 + speed * 0.29;
  const r = hypot(x, z),
    [outer, inner] = lanes(x, z, r);
  let target;
  if (abs(x + 2) < 4.8 && z > 11 && z < 138 && abs(Math.sin(yaw)) < 0.55) {
    const south = cos(yaw) < 0;
    if (south && cruise && z >= 125) target = route(0.085, 1.9);
    else target = { x: -2, z: z + (south ? look : -look) };
  } else {
    const inside = abs(inner) < abs(outer),
      gap = inside ? inner : outer;
    if (abs(gap) > 5.45) return;
    const a = Math.atan2(x, z);
    const dot = cos(route(a, 0, inside).yaw - yaw);
    if (abs(dot) < 0.77 && !(cruise && abs(x) < 12 && z > 129)) return;
    target = route(a + (Math.sign(dot) * look) / r, gap >= 0 ? 1.95 : -1.95, inside);
  }
  const change = deltaAngle(Math.atan2(target.x - x, z - target.z), yaw);
  p.yaw += clamp(change * 4.8, -1.7, 1.7) * dt * min(1, speed * 0.3);
}
// Ground movement is substepped at 60 Hz. Steering follows the front axle,
// while the travel direction lags through a handbrake turn.
export function drive(p, dt, throttle, steer, brake, data, carsAround, cruise = false) {
  const paved = asphalt(p.x, p.z);
  const v = p.speed,
    sign = Math.sign(v);
  const accelerating = throttle * sign >= 0;
  const cap = paved ? 29 : 15;
  const drag = (brake ? 13 : !throttle ? 8 : 1.55) + v * v * 0.012;
  p.speed = sign * max(0, abs(v) - drag * dt);
  p.speed += throttle * (accelerating ? 15 : 31) * dt;
  p.speed = clamp(p.speed, -10, max(cap, v - dt * 20));
  if (abs(steer) < 0.065 && !brake && abs(p.steer) < 0.18) laneTurn(p, dt, cruise);
  p.steer += (steer - p.steer) * (1 - Math.exp(-dt * 9.5));
  p.yaw += p.steer * clamp(p.speed * 0.26, -1, 1) * dt * (brake ? 2.54 : 1.86 - (0.65 * abs(v)) / 29);
  p.slip += deltaAngle(p.yaw, p.slip) * (1 - Math.exp(-dt * (brake ? 2.9 : 10.4)));
  const x = p.x + sin(p.slip) * p.speed * dt,
    z = p.z - cos(p.slip) * p.speed * dt;
  const y = floor(x, z),
    last = floor(p.x, p.z);
  const intersects =
    y < 0.16 ||
    y - last > 0.45 ||
    blocked(x, z, p.y, 0.87, p, data) ||
    (z > 40 && z < 80 && abs(x + 2) > 3.12 && abs(x + 2) < 5.4 && abs(x + 2) > abs(p.x + 2)) ||
    surface(data, x, z) > y + 0.5 ||
    carsAround.some(
      (q) =>
        (q.x - x) ** 2 + (q.z - z) ** 2 < 5.4 &&
        (q.x - x) ** 2 + (q.z - z) ** 2 < (q.x - p.x) ** 2 + (q.z - p.z) ** 2,
    );
  if (intersects) {
    p.speed *= -0.19;
    p.slip = p.yaw;
  } else {
    p.x = x;
    p.z = z;
  }
  const level = intersects ? last : y;
  let trick = -1;
  if (p.grounded && p.speed > 10) {
    trick = jumps.findIndex((j) => hypot(j.x - p.x, j.z - p.z) < 2.64);
    if (trick >= 0) {
      p.vy = 9.6;
      p.grounded = false;
    }
  }
  if (!p.grounded) {
    p.vy -= dt * 21;
    p.y += p.vy * dt;
    if (p.y <= level) p.grounded = true;
  }
  if (p.grounded) {
    p.y = level;
    p.vy = 0;
  }
  p.walk += abs(p.speed) * dt;
  return trick;
}
export function seatPlayer(p, car, i) {
  Object.assign(p, {
    x: car.x,
    y: floor(car.x, car.z),
    z: car.z,
    yaw: car.yaw,
    vehicle: i,
    slip: car.yaw,
    speed: 0,
    steer: 0,
    vy: 0,
    grounded: true,
    flying: false,
    glide: false,
    bank: 0,
    boost: 0,
    armed: false,
  });
}
export function dismount(p, data, side = 1) {
  for (const v of [side, -side, 2, -2]) {
    const x = p.x + cos(p.yaw) * 1.99 * v,
      z = p.z + sin(p.yaw) * 1.99 * v;
    if (floor(x, z) > 0.12 && !blocked(x, z, p.y, 0.18, null, data)) {
      p.x = x;
      p.z = z;
      break;
    }
  }
  p.vehicle = -1;
  p.speed = 0;
  p.steer = 0;
  p.vy = 0;
  p.grounded = true;
  p.y = surface(data, p.x, p.z);
}
export function nearbyAnimal(p) {
  if (p.flying || !p.grounded) return -1;
  return animals.findIndex((a) => hypot(a.x - p.x, a.z - p.z) < 5.32);
}
// Resolve the nearest intersection on the host. A client supplies a direction,
// never a hit, score or victim ID. Shots stop at terrain, builds and trunks.
export function spray(data, p, aim, who, players, lookup) {
  if (
    !validPose(p) ||
    !p.armed ||
    p.flying ||
    p.vehicle >= 0 ||
    !players.includes(who) ||
    !Array.isArray(aim) ||
    aim.length !== 3 ||
    !aim.every(Number.isFinite)
  )
    return;
  const [dx, dy, dz] = aim;
  if (abs(hypot(...aim) - 1) > 0.01) return;
  const a = [p.x, p.y + 1.34, p.z];
  let reach = 27,
    target = null;
  function hit(x, y, z, r, mark) {
    const u = x - a[0],
      v = y - a[1],
      w = z - a[2],
      d = u * dx + v * dy + w * dz;
    if (d < 0.15 || d > reach || u * u + v * v + w * w - d * d > r * r) return;
    reach = d;
    target = mark;
  }
  for (const id of players) {
    if (id === who) continue;
    const peer = lookup(id);
    if (peer && validPose(peer) && !(peer.vehicle >= 0)) hit(peer.x, peer.y + 1.12, peer.z, 0.94, id);
  }
  targets.forEach(([x, z], i) => {
    if (!data.targets?.includes(i)) hit(x, floor(x, z) + 1.67, z, 1, i);
  });
  for (let d = 0.55; d < reach - 0.2; d += 0.38) {
    const x = p.x + d * dx,
      y = a[1] + d * dy,
      z = p.z + d * dz;
    if (y < max(0, surface(data, x, z)) || blocked(x, z, y, -0.09, null, data)) {
      reach = d;
      target = null;
      break;
    }
  }
  return { kind: 'water', from: who, start: a, end: aim.map((v, i) => a[i] + v * reach), target };
}
export function scoreSplash(data, hit, players) {
  if (typeof hit.target === 'number') return { ...data, targets: [...(data.targets ?? []), hit.target] };
  if (typeof hit.target !== 'string') return;
  const scores = new Map((data.tags ?? []).filter(([id]) => players.includes(id)));
  scores.set(hit.from, min(999, (scores.get(hit.from) ?? 0) + 1));
  return { ...data, tags: [...scores] };
}
