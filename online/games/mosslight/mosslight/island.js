import {
  dragons,
  dragonCeiling,
  dragonLand,
  inNorth,
  icePath,
  onDragon,
  towerSites,
  validShrines,
} from './dragon-lands.js';
import { northernProps, groveIndex, burnAge, burnTime, validGroves } from './groves.js';
import { validWounds } from './dragon-battle.js';
import { mainland, bridgeHeight, asphalt, animals, arena, lanes, cars } from './county.js';
import { ceiling, seaLimit, isleAt, onIsle, skyValid, skyAction, skyApply, fold, flowers } from './sky.js';
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export function random(seed) {
  let x = seed;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}
export function smooth(a, b, n) {
  const x = clamp((n - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
}
const { sin, cos, hypot } = Math;
export const river = (z) => 7.9 + 3.45 * sin(z * 0.157) - 0.135 * z;
export const bridges = [5, -21, 29];
export const landmarks = [
  [-6, -9, 2.38, 'Windmill'],
  [-15, 12, 3.3, 'Apple cottage'],
  [21, 11, 3.15, 'Boathouse'],
  [28, -18, 2.45, 'Lighthouse'],
  [-25, -25, 2.7, 'Summit lodge'],
];
export const beacons = [
  [-9, 0, 'Mill meadow'],
  [23, -14, 'Cape lantern'],
  [-24, -20, 'High orchard'],
];
export const path = (z) => -1.6 + Math.sin(z * 0.26) * 1.76;
export function road(x, z) {
  const lane = Math.min(
    Math.max(Math.abs(x + 2) - 1.96, 15 - z, z - 44),
    Math.max(Math.abs(x - path(z)), -z - 15, z - 39),
    Math.max(Math.abs(z - 5 - 0.54 * Math.sin(x * 0.32)), x - 30, -x - 15),
    Math.max(Math.abs(z + 21 - 0.95 * Math.sin(x * 0.28)), x - 27, -x - 26),
    Math.max(Math.abs(x - (21 + Math.sin(z * 0.22) * 2)), z - 12, -z - 20),
    Math.max(Math.abs(x - (-19 + 1.9 * Math.sin(z * 0.24))), z - 9, -z - 23),
    Math.max(Math.abs(z - 29), x - 19, -x - 1),
  );
  return lane;
}
export function terrain(x, z) {
  if (z < -195) return dragonLand(x, z);
  const radial = hypot(x, z);
  if (radial >= 65) return mainland(x, z, radial);
  const coast = 53 + 2.6 * sin(0.18 * x) + 2.4 * sin(z * 0.29 + x * 0.08) - hypot(x, z);
  const stream = Math.abs(x - river(z));
  const mountain = 8 * smooth(27, 4, hypot(x + 26, z + 23)) + 4.5 * smooth(24, 7, hypot(x - 28, z + 18));
  const meadow =
    1.48 +
    sin(x * 0.23 + z * 0.13) * 0.38 +
    cos(z * 0.32) * 0.27 +
    sin(z * 0.54 + x * 0.31) * 0.12 +
    2.2 * smooth(16, 3, hypot(x + 7, z + 10)) +
    1.9 * smooth(23, 5, hypot(x + 26, z - 23));
  const level = meadow + mountain;
  const bed = -1.65 + smooth(0, 4.7, stream) * 2.1;
  const land = bed + (level - 0.45) * smooth(3.9, 8.5, stream);
  const h = -3.4 + (land + 3.4) * smooth(-4, 7, coast);
  if (z > 15 && z < 48 && Math.abs(x + 2) < 6)
    return h + (2.3 - h) * smooth(6, 3.8, Math.abs(x + 2)) * smooth(15, 35, z) * smooth(48, 41, z);
  return h;
}
export function deck(x, z) {
  if (x >= 9.16 && x <= 12.95 && Math.abs(z - 16.76) <= 1.06) return 0.57;
  if (z >= 40 && z <= 80 && Math.abs(x + 2) <= 4.28) return bridgeHeight(z);
  for (const axis of bridges) {
    const d = Math.abs(x - river(axis));
    if (Math.abs(z - axis) < 1.86 && d < 8.5) {
      const start = river(axis) - 8.5;
      const u = (x - start) / 17;
      const arch =
        0.08 + terrain(start, axis) * (1 - u) + terrain(start + 17, axis) * u + 1.3 * sin(Math.PI * u);
      // The orchard crossing meets the village road at grade.
      if (axis === 29) {
        const edge = smooth(3.2, 6, Math.abs(x + 2));
        return (terrain(x, z) + 0.065) * (1 - edge) + arch * edge;
      }
      return arch;
    }
  }
  return -10;
}
export const floor = (x, z) => Math.max(terrain(x, z), deck(x, z));
export const distance = (p, x, z) => hypot(p.x - x, p.z - z);
export function byWater(p) {
  const level = floor(p.x, p.z);
  return level < 0.62 || (level < 3.12 && hypot(p.x, p.z) < 60 && Math.abs(p.x - river(p.z)) < 5.6);
}
export function spawn(index = 0) {
  const x = -2 + [0, -1.55, 1.55, -3.1][index % 4];
  const z = 16 + Math.floor(index / 4) * 1.95;
  return {
    x,
    z,
    y: floor(x, z),
    yaw: 0,
    vy: 0,
    walk: 0,
    runSpeed: 0,
    swimming: false,
    sprinting: false,
    grounded: true,
    glide: false,
    flying: false,
    bank: 0,
    boost: 0,
    cooldown: 0,
    flightHeight: 0,
    dragon: -1,
    downed: false,
    landing: false,
    wingSpeed: 0,
    vehicle: -1,
    speed: 0,
    steer: 0,
    armed: false,
    brake: false,
  };
}
export const fish = ['Sun perch', 'Bluefin', 'Moon koi'];
export const materials = ['Cedar', 'Moss', 'Lantern', 'Sapling'];
export const shards = [
  [-3.2, 14.4],
  [-2, 6],
  [-8, 4],
  [-14, -3],
  [-4, -14],
  [4, -23],
  [17, -20],
  [21, -7],
  [23, 4],
  [32, -23],
  [17, 15],
  [-19, -19],
  [-26, -30],
  [-31, -15],
  [-15, 20],
  [-3, 30],
  [15, 26],
  [28, 19],
];
export const trees = [];
const rng = random(8386);
function plant(x, z, kind, size) {
  if (
    road(x, z) < 2.7 ||
    terrain(x, z) < 0.88 ||
    deck(x, z) > 0 ||
    [...beacons, ...shards].some(([a, b]) => hypot(a - x, b - z) < 2.3) ||
    landmarks.some(([a, b, r]) => hypot(a - x, b - z) < r + 2.2) ||
    trees.some((t) => hypot(t.x - x, t.z - z) < 2.95)
  )
    return;
  trees.push({ x, z, kind, size });
}
plant(-8.1, 11, 'pink', 1.18);
plant(4.2, 10.8, 'green', 1.16);
plant(-8.1, 17.4, 'green', 1.53);
plant(4.4, 16.9, 'pink', 1.21);
for (let i = 0; i < 960; i++) {
  const x = rng() * 100 - 50,
    z = rng() * 100 - 50;
  if ((x > -12 && x < 17 && z > -14 && z < 23) || (x > 15 && z < 6 && z > -18)) continue;
  const kind = x < -12 && z > -21 ? 'pink' : rng() < 0.36 ? 'pine' : rng() < 0.26 ? 'gold' : 'green';
  plant(x, z, kind, 0.63 + rng() * 0.82);
  if (trees.length >= 226) break;
}
export const woods = [];
const woodland = random(17029);
const stations = [
  { x: 18, z: 118 },
  { x: -18, z: 118 },
];
const clearings = [...animals, ...cars, ...stations, arena];
for (let i = 0; i < 3200; i++) {
  const a = woodland() * 6.283,
    r = 75 + woodland() * 111;
  const x = Math.sin(a) * r,
    z = Math.cos(a) * r;
  const [outer, inner, cross] = lanes(x, z, r);
  if (
    Math.min(Math.abs(outer), Math.abs(inner), cross) < 7.8 ||
    (z > 60 && z < 90 && Math.abs(x + 2) < 7.5)
  )
    continue;
  if (
    clearings.some((p) => Math.abs(p.x - x) < 20 && Math.hypot(p.x - x, p.z - z) < (p === arena ? 18 : 6))
  )
    continue;
  if (Math.sin(x * 0.117 + z * 0.051) + Math.cos(z * 0.135) < -0.38 && woodland() < 0.87) continue;
  const y = mainland(x, z, r);
  if (y < 0.84 || woods.some((p) => Math.abs(p.x - x) < 3 && Math.abs(p.z - z) < 3)) continue;
  woods.push({ x, y, z, h: 4.1 + woodland() * 6, seed: i + 13 });
}
export const northProps = northernProps(random);
export const northernTrees = northProps.filter((t) => t.kind === 'pine' || t.kind === 'crate');
for (const t of trees) {
  t.y = terrain(t.x, t.z);
  t.h = 5.6 * t.size;
}
export const forest = [...trees, ...woods, ...northernTrees];
export const nearbyTrees = groveIndex(forest);
export const mooring = { x: 1.1, z: 8.05 };
export const scenery = [
  ...landmarks.map(([x, z, r]) => [x, z, r + 0.27]),
  ...beacons.map(([x, z]) => [x, z, 0.83]),
  ...trees.map((t) => [t.x, t.z, 0.36 * t.size + 0.27]),
  ...woods.map((t) => [t.x, t.z, 0.68]),
  ...northernTrees.map((t) => [t.x, t.z, t.kind === 'crate' ? 1.5 : 0.65, t.h]),
  ...towerSites,
  ...dragons.flatMap((d) => [-1, 1].map((side) => [d.x + side * 9.52, d.z - 5, 1.05, 9.5])),
  ...[-20, 20].flatMap((x) => [-261, -269].map((z) => [x, z, 1.65, 11])),
  ...northProps.filter((t) => t.kind === 'rock').map((t) => [t.x, t.z, t.width * 0.64, t.h * 0.65]),
  [mooring.x, mooring.z, 1.04, 5.4],
  ...stations.flatMap((s) =>
    [-1, 0, 1].flatMap((k) => [
      [s.x + k * 3.59, s.z, 3.2],
      [s.x + k * 3.59, s.z - 8, 0.52],
    ]),
  ),
];
// Query only props touching this cell. The camera sweeps dozens of points per frame.
const grid = new Map();
const key = (x, z) => Math.floor(x / 10) * 96 + Math.floor(z / 10);
scenery.forEach(([x, z, r, height], i) => {
  const h =
    i === 0
      ? 12
      : i === 3
        ? 17
        : i < landmarks.length
          ? 6
          : i < landmarks.length + beacons.length
            ? 2.8
            : 5.7;
  const tree = i - landmarks.length - beacons.length;
  const item = [x, z, r, terrain(x, z) + (height ?? h), forest[tree]?.id];
  for (let a = Math.floor((x - r - 2) / 10); a <= Math.floor((x + r + 2) / 10); a++)
    for (let b = Math.floor((z - r - 2) / 10); b <= Math.floor((z + r + 2) / 10); b++) {
      const k = a * 96 + b;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(item);
    }
});
const none = [];
export const closeProps = (x, z) => grid.get(key(x, z)) ?? none;
export function blocked(x, z, y, padding = 0, from, data, now) {
  for (const [a, b, r, h, tree] of closeProps(x, z)) {
    if (y >= h || (x - a) ** 2 + (z - b) ** 2 >= (r + padding) ** 2) continue;
    if (tree !== undefined && data?.burns && burnAge(data, tree, now ?? Date.now()) >= burnTime) continue;
    if (!from || (x - a) ** 2 + (z - b) ** 2 < (from.x - a) ** 2 + (from.z - b) ** 2) return true;
  }
  return false;
}
export const ducklings = [
  [0.32, 10.6],
  [-12, 17],
  [22, 0],
];
export const nest = [15.2, 12];
export const empty = () => ({ blocks: [], picked: [], lights: [], fish: [0, 0, 0], ducks: [0, 0, 0] });
// A lost bird is 0, an escorted one carries its player ID, and 1 is home.
// If a guide leaves, another player can find the bird at its original spot.
export function flock(data, players) {
  return (data.ducks ?? [0, 0, 0]).map((owner) => (owner === 1 || players.includes(owner) ? owner : 0));
}
export function duckPosition(i, owner, lookup) {
  const guide = owner && owner !== 1 ? lookup(owner) : null;
  if (guide)
    return [
      guide.x - 1.42 * sin(guide.yaw) + 0.82 * cos(guide.yaw),
      guide.z + 1.42 * cos(guide.yaw) + 0.82 * sin(guide.yaw),
    ];
  if (owner === 1) return [nest[0] + cos(i * 2.1) * 1.04, nest[1] + sin(i * 2.1) * 1.04];
  return ducklings[i];
}
const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
export function valid(data) {
  if (
    !data ||
    !validShrines(data) ||
    !validWounds(data.wounds) ||
    !validGroves(data, forest) ||
    !skyValid(data) ||
    !Array.isArray(data.blocks) ||
    data.blocks.length > 330
  )
    return false;
  const ids = (a, max) =>
    Array.isArray(a) &&
    a.length <= max &&
    a.every((i) => whole(i, 0, max - 1)) &&
    new Set(a).size === a.length;
  const ducks = data.ducks ?? [0, 0, 0];
  if (
    !Array.isArray(ducks) ||
    ducks.length !== ducklings.length ||
    ducks.some((v) => v !== 0 && v !== 1 && !(typeof v === 'string' && /^(solo|[a-f0-9]{20})$/.test(v)))
  )
    return false;
  return (
    (data.crown === undefined || typeof data.crown === 'boolean') &&
    (data.bonds === undefined || whole(data.bonds, 0, 7)) &&
    ids(data.picked, shards.length) &&
    ids(data.lights, beacons.length) &&
    data.lights.length * 3 <= data.picked.length &&
    Array.isArray(data.fish) &&
    data.fish.length === 3 &&
    data.fish.every((v) => whole(v, 0, 999)) &&
    data.blocks.every(
      (b) =>
        Array.isArray(b) &&
        b.length === 4 &&
        whole(b[0], -195, 195) &&
        whole(b[1], -195, 195) &&
        whole(b[2], 0, 6) &&
        whole(b[3], 0, 3),
    )
  );
}
export function column(data, x, z) {
  let highest;
  for (const b of data.blocks) if (b[0] === x && b[1] === z && (!highest || highest[2] < b[2])) highest = b;
  return highest;
}
export const base = (x, z) => Math.max(floor(x, z), -0.48);
export function surface(data, x, z) {
  const a = Math.round(x),
    b = Math.round(z),
    top = column(data, a, b);
  return top ? Math.max(floor(x, z), base(a, b) + top[2] + (top[3] === 2 ? 0.8 : 1)) : floor(x, z);
}
export function site(data, p, yaw, type) {
  const x = Math.round(p.x + Math.sin(yaw) * 2.06),
    z = Math.round(p.z - Math.cos(yaw) * 2.06);
  const top = column(data, x, z),
    height = top ? top[2] + 1 : 0;
  const allowed =
    !p.flying &&
    !onIsle(p) &&
    height < 7 &&
    (!top || top[3] < 2) &&
    Math.hypot(x, z) < 195 &&
    !(z >= 20 && z < 80 && Math.abs(x + 2) < 4.4) &&
    !(Math.hypot(x, z) > 65 && asphalt(x, z)) &&
    !closeProps(x, z).some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.4) &&
    !ducklings.some(([a, b], i) => !data.ducks?.[i] && Math.hypot(x - a, z - b) < 0.82) &&
    Math.hypot(x - nest[0], z - nest[1]) > 1.3 &&
    !shards.some(([a, b], i) => !data.picked.includes(i) && Math.hypot(x - a, z - b) < 0.77);
  return { x, z, height, top, allowed, type };
}
export function activity(data, p, who = 'solo', players = [who]) {
  const extra = skyAction(data, p);
  if (extra) return extra;
  if (p.flying || onIsle(p) || p.y > surface(data, p.x, p.z) + 3.6) return { kind: 'wave', title: 'Wave' };
  const birds = flock(data, players);
  const following = birds.indexOf(who);
  if (following >= 0 && distance(p, ...nest) < 3.8)
    return { kind: 'return', id: following, title: 'Reunite' };
  const lost = ducklings.findIndex(([a, b], i) => birds[i] === 0 && distance(p, a, b) < 2.44);
  if (lost >= 0 && following < 0) return { kind: 'guide', id: lost, title: 'Befriend' };
  const shrine = beacons.findIndex(([a, b], i) => !data.lights.includes(i) && distance(p, a, b) < 3.5);
  const gem = shards.findIndex(([a, b], i) => !data.picked.includes(i) && distance(p, a, b) < 2.78);
  if (gem !== -1) return { kind: 'gem', id: gem, title: 'Gather' };
  if (shrine !== -1) return { kind: 'light', id: shrine, title: 'Light shrine' };
  if (byWater(p)) return { kind: 'cast', title: 'Fish' };
  return { kind: 'wave', title: 'Wave' };
}
// All actions, including the host's own, use the same validated state transition.
export function apply(data, action, p, who = 'solo', players = [who]) {
  if (!action || !p) return;
  const { kind, id } = action;
  if (['chest', 'pop', 'note', 'ring', 'restartRings', 'refill'].includes(kind))
    return skyApply(data, action, p);
  if (p.flying || onIsle(p) || p.y > surface(data, p.x, p.z) + 3.6) return;
  if (kind === 'guide' || kind === 'return') {
    if (!players.includes(who) || !whole(id, 0, ducklings.length - 1)) return;
    const birds = flock(data, players);
    if (kind === 'guide') {
      if (birds[id] !== 0 || birds.includes(who) || distance(p, ...ducklings[id]) >= 2.8) return;
      birds[id] = who;
    } else {
      if (birds[id] !== who || distance(p, ...nest) >= 4.1) return;
      birds[id] = 1;
    }
    return { ...data, ducks: birds };
  }
  if (
    kind === 'gem' &&
    whole(id, 0, shards.length - 1) &&
    !data.picked.includes(id) &&
    distance(p, ...shards[id]) < 3.6
  ) {
    return { ...data, picked: [...data.picked, id] };
  }
  if (
    kind === 'light' &&
    whole(id, 0, 2) &&
    distance(p, ...beacons[id]) < 4.2 &&
    !data.lights.includes(id) &&
    data.picked.length - data.lights.length * 3 >= 3
  )
    return { ...data, lights: [...data.lights, id] };
  if (kind === 'catch' && whole(id, 0, 2) && byWater(p) && data.fish[id] < 999) {
    const counts = data.fish.slice();
    counts[id]++;
    return { ...data, fish: counts };
  }
  if (kind !== 'add' && kind !== 'remove') return;
  if (!Number.isFinite(action.yaw) || !whole(action.type, 0, 3)) return;
  const { x, z, height, top, allowed } = site(data, p, action.yaw, action.type);
  if (x !== action.x || z !== action.z || height !== action.height) return;
  if (kind === 'remove' && top) return { ...data, blocks: data.blocks.filter((b) => b !== top) };
  if (kind === 'add' && allowed && data.blocks.length < 330)
    return { ...data, blocks: [...data.blocks, [x, z, height, action.type]] };
}
// A sky island is a landing surface from above, with open sea underneath.
export function footing(data, x, z, altitude) {
  if (z < -195) return Math.max(icePath(data, x, z), floor(x, z));
  const island = isleAt(x, z);
  if (island && altitude >= island.y - 0.52) return island.y;
  return surface(data, x, z);
}
// Local steering and jump timers never travel in a pose or an island save.
const motion = new WeakMap();
const walkingSpeed = 7.6;
const footRadius = 0.26;
export function resetMotion(p) {
  motion.delete(p);
  p.runSpeed = 0;
  p.swimming = p.sprinting = p.sliding = false;
}

// A foot can stay on the edge of a placed tile. Check the same footprint
// against its sides so a slow step off a ledge can't leave a player embedded.
function support(data, x, z, y) {
  if (z < -195 || !data.blocks.length) return Math.max(-0.36, footing(data, x, z, y));
  const isle = isleAt(x, z);
  if (isle && y >= isle.y - 0.52) return isle.y;
  let height = Math.max(-0.36, floor(x, z));
  for (const [a, b, layer, kind] of data.blocks) {
    if (Math.abs(x - a) > 0.5 + footRadius || Math.abs(z - b) > 0.5 + footRadius) continue;
    const half = kind === 2 ? 0.305 : kind === 3 ? 0.395 : 0.5;
    const dx = Math.max(0, Math.abs(x - a) - half),
      dz = Math.max(0, Math.abs(z - b) - half);
    if (dx * dx + dz * dz < footRadius * footRadius)
      height = Math.max(height, base(a, b) + layer + (kind === 2 ? 0.8 : 1));
  }
  return height;
}

function canStep(p, data, x, z) {
  if (hypot(x, z) > seaLimit && !inNorth(x, z)) return false;
  const island = isleAt(x, z);
  if (island && p.y < island.y - 0.52 && p.y > island.y - 7) return false;
  if (blocked(x, z, p.y, 0, p, data)) return false;
  return support(data, x, z, p.y) <= p.y + (p.grounded ? 0.52 : 0.025);
}

// Remove just the inward component of velocity on contact. Using the surface
// normal lets a glancing blow slide around a trunk instead of catching on it.
function advance(p, data, m, x, z) {
  for (const [a, b, r, h, tree] of closeProps(p.x, p.z)) {
    if (p.y >= h) continue;
    const u = x - a,
      v = z - b;
    if (u * u + v * v >= r * r) continue;
    const d = hypot(u, v),
      old = hypot(p.x - a, p.z - b);
    if (d >= old) continue; // Allow an exit after landing inside a prop.
    if (tree !== undefined && data.burns && burnAge(data, tree, Date.now()) >= burnTime) continue;
    const nx = d > 1e-6 ? u / d : (p.x - a) / old,
      nz = d > 1e-6 ? v / d : (p.z - b) / old;
    const separation = Math.min(r + 1e-6, old);
    x = a + nx * separation;
    z = b + nz * separation;
    const inward = Math.min(0, nx * m.vx + nz * m.vz);
    m.vx -= nx * inward;
    m.vz -= nz * inward;
  }
  if (canStep(p, data, x, z)) {
    p.x = x;
    p.z = z;
  } else if (x !== p.x && canStep(p, data, x, p.z)) {
    p.x = x;
    m.vz = 0;
  } else if (z !== p.z && canStep(p, data, p.x, z)) {
    p.z = z;
    m.vx = 0;
  } else m.vx = m.vz = 0;
}

function travel(p, m, dx, dz, dt, data, sprint) {
  // Sliding trades immediate steering for a short burst of momentum.
  // Steer only the direction, so a diagonal cannot add energy.
  const sliding = m.rush > 0;
  if (sliding) {
    const v = Math.max(1, hypot(m.vx, m.vz));
    const turn = clamp((dx * m.vz - dz * m.vx) / v, -1, 1) * dt * 2.45;
    dx = (m.vx * cos(turn) + m.vz * sin(turn)) / v;
    dz = (m.vz * cos(turn) - m.vx * sin(turn)) / v;
  }
  const magnitude = hypot(dx, dz);
  const { swimming, grounded } = p;
  const running = sprint && !swimming;
  const speed = sliding
    ? (6.4 + 12.5 * m.rush) * m.grade
    : swimming
      ? sprint
        ? 6.1
        : 4.6
      : p.glide
        ? 9.5
        : (running ? 11 : walkingSpeed) * m.grade;
  const scale = speed / Math.max(1, magnitude);
  let control = running ? 11 : 17;
  if (sliding) control = 25;
  else if (swimming) control = 6.5;
  else if (!grounded) control = magnitude ? 5.4 : 1.15;
  else if (!magnitude) control = 30;
  else if (m.vx * dx + m.vz * dz < 0) control = 13;
  // Integrate an exponential response analytically. Input strength controls
  // target speed, while ground, air and water determine grip and braking.
  const k = 1 - Math.exp(-control * dt);
  const vx = dx * scale,
    vz = dz * scale;
  const sx = vx * dt + ((m.vx - vx) * k) / control,
    sz = vz * dt + ((m.vz - vz) * k) / control;
  m.vx += (vx - m.vx) * k;
  m.vz += (vz - m.vz) * k;
  if (!magnitude && m.vx * m.vx + m.vz * m.vz < 0.0004) m.vx = m.vz = 0;
  if (sx || sz) advance(p, data, m, p.x + sx, p.z + sz);
  if (magnitude) {
    const turn = Math.atan2(dx, -dz) - p.yaw;
    p.yaw += Math.atan2(sin(turn), cos(turn)) * (1 - Math.exp(-dt * 17));
  }
  const stride = hypot(p.x - m.x, p.z - m.z);
  p.runSpeed = stride / dt;
  p.sprinting = sliding || (running && p.runSpeed > walkingSpeed);
  p.walk += (stride * 13) / walkingSpeed;
}

function walk(p, dx, dz, dt, jump, soar, data, sprint, slide) {
  let m = motion.get(p);
  if (!m || m.x !== p.x || m.z !== p.z || m.y !== p.y) {
    m = { x: p.x, y: p.y, z: p.z, vx: 0, vz: 0, grade: 1, queue: 0, grace: 0, rush: 0, recovery: 0 };
    motion.set(p, m);
  }
  // Accept a jump just before touchdown or just after a step off a ledge.
  // Consuming both timers prevents a second jump in the air.
  if (p.grounded) m.grace = 0.105;
  if (jump && !m.pressed) m.queue = 0.13;
  m.pressed = jump;
  p.swimming = p.grounded && p.y <= -0.35;
  m.recovery = Math.max(0, m.recovery - dt);
  if (slide && !m.slid && !m.recovery && p.grounded && !p.swimming && sprint && hypot(m.vx, m.vz) > 7.5) {
    m.rush = 0.66;
    m.recovery = 1.28;
  }
  m.slid = slide;
  const spring = p.grounded && p.y < 10 && flowers.some(([x, z]) => distance(p, x, z) < 1.17);
  if (spring || (m.queue > 0 && m.grace > 0)) {
    p.vy = spring ? 20 : p.swimming ? 6.8 : m.rush ? 9.5 : 8.6;
    m.rush = 0;
    p.grounded = p.swimming = false;
    m.queue = m.grace = 0;
  }
  m.grace = Math.max(0, m.grace - dt);
  m.queue = Math.max(0, m.queue - dt);
  travel(p, m, dx, dz, dt, data, sprint);
  const level = support(data, p.x, p.z, p.y);
  const isle = isleAt(p.x, p.z);
  const limit = isle && p.y < isle.y - 0.52 ? Math.max(level, isle.y - 7) : ceiling;
  const onSlope = p.grounded && p.y - level < 0.24;
  // Climbing a steep bank takes effort. Bridge decks keep a steady pace.
  const slope = onSlope && p.runSpeed > 0.25 && deck(p.x, p.z) < 0 ? (level - p.y) / (p.runSpeed * dt) : 0;
  m.grade = 1 - clamp((slope - clamp(slope, -0.25, 0.25)) * 0.35, -0.06, 0.25);
  const before = p.vy;
  p.glide = soar && !p.grounded && before < -0.5;
  if (p.glide) p.vy += (-1.25 - before) * (1 - Math.exp(-16 * dt));
  else p.vy = Math.max(-32, before - dt * 21);
  p.y += (before + p.vy) * 0.5 * dt;
  if (p.y > limit) {
    p.y = limit;
    p.vy = 0;
  }
  p.grounded = onSlope || p.y <= level;
  if (p.grounded) {
    p.y = level;
    p.vy = 0;
    p.glide = false;
  }
  p.swimming = p.grounded && level <= -0.35;
  if (!p.grounded || p.swimming || p.runSpeed < 3) m.rush = 0;
  m.rush = Math.max(0, m.rush - dt);
  p.sliding = m.rush > 0;
  m.x = p.x;
  m.y = p.y;
  m.z = p.z;
}

export function step(p, dx, dz, dt, jump, soar, data, vertical = 0, sprint = false, slide = false) {
  if (dt <= 0 || !Number.isFinite(dt)) return;
  p.boost = Math.max(0, p.boost - dt);
  p.cooldown = Math.max(0, p.cooldown - dt);
  if (!p.flying) {
    // At sprint speed these sweeps stay below the foot radius even after a
    // dropped render frame. Existing 60 Hz simulation ticks take one pass.
    const elapsed = Math.min(dt, 0.27);
    const count = Math.ceil(elapsed * 60);
    for (let i = 0; i < count; i++) walk(p, dx, dz, elapsed / count, jump, soar, data, sprint, slide);
    return;
  }
  if (motion.has(p)) resetMotion(p);
  const speed = p.boost > 0 ? 24 : 12.5;
  const move = (x, z) => {
    if (Math.hypot(x, z) > seaLimit && !inNorth(x, z)) return;
    const island = isleAt(x, z);
    if (island && p.y < island.y - 0.52 && p.y > island.y - 7) return;
    // Walking out of a tree or a roof after landing must always be possible.
    if (blocked(x, z, p.y, 0, p, data)) return;
    const next = footing(data, x, z, p.y);
    if (next > p.y + 0.52) return;
    p.x = x;
    p.z = z;
  };
  if (dx || dz) {
    move(p.x + dx * dt * speed, p.z);
    move(p.x, p.z + dz * dt * speed);
    const target = Math.atan2(dx, -dz);
    const turn = Math.atan2(sin(target - p.yaw), cos(target - p.yaw));
    p.bank += (clamp(-turn, -0.59, 0.59) - p.bank) * Math.min(1, dt * 8);
    p.yaw += turn * Math.min(1, dt * 6);
    p.walk += dt * 13 * Math.hypot(dx, dz);
  }
  const level = Math.max(footing(data, p.x, p.z, p.y), -0.36);
  // The rock below a hanging garden has a solid underside. Leave a clear
  // path to move out sideways if the player takes off from the sea below it.
  const island = isleAt(p.x, p.z);
  const limit = island && p.y < island.y - 0.52 ? Math.max(level, island.y - 7) : ceiling;
  if (!dx && !dz) p.bank *= Math.exp(-dt * 7);
  if (vertical !== 0) p.flightHeight = clamp(p.y + vertical * 3.4, level, limit);
  p.vy += (clamp((p.flightHeight - p.y) * 3, -10, 11) - p.vy) * Math.min(1, dt * 12);
  p.y = clamp(p.y + p.vy * dt, level, limit);
  if (p.y === limit && p.vy > 0) p.vy = 0;
  if (vertical !== 0) p.flightHeight = p.y;
  if (vertical < 0 && p.y <= level + 0.06) {
    fold(p);
    p.grounded = true;
    p.vy = 0;
    p.y = level;
  }
}
export function validPose(p) {
  return (
    p &&
    [p.x, p.z, p.y, p.yaw, p.walk].every(Number.isFinite) &&
    Math.abs(p.yaw) < 1e7 &&
    p.walk >= 0 &&
    p.walk < 1e8 &&
    (Math.hypot(p.x, p.z) <= seaLimit + 0.1 || inNorth(p.x, p.z)) &&
    (p.dragon === undefined || p.dragon === -1 || (onDragon(p) && p.vehicle === -1 && !p.armed)) &&
    (p.wingSpeed === undefined || (Number.isFinite(p.wingSpeed) && p.wingSpeed >= 0 && p.wingSpeed < 50)) &&
    (p.vehicle === undefined || whole(p.vehicle, -1, 7)) &&
    (p.armed === undefined || typeof p.armed === 'boolean') &&
    (p.brake === undefined || typeof p.brake === 'boolean') &&
    (p.speed === undefined || (Number.isFinite(p.speed) && Math.abs(p.speed) <= 41)) &&
    (p.steer === undefined || (Number.isFinite(p.steer) && Math.abs(p.steer) <= 1.01)) &&
    p.y >= -0.5 &&
    p.y <= (onDragon(p) ? dragonCeiling : ceiling) + 0.1 &&
    (p.bank === undefined || (Number.isFinite(p.bank) && Math.abs(p.bank) <= 1))
  );
}
