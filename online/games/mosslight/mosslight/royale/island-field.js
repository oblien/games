// An Arena borrows the actual island. Only temporary cover, caches and loot
// belong to a round. A pillar that stops a ranger also stops a round or a ray.
import {
  base,
  beacons,
  bridges,
  deck,
  floor as surface,
  landmarks,
  path,
  river,
  terrain,
  trees,
} from '../island.js';
import { random } from './map.js';

export const modes = ['Island Arena', 'Dragon Hunt', 'Verdant Isle'];
export const ARENA = 0,
  HUNT = 1,
  CLASSIC = 2;
export const coastLimit = 58;
export const sectors = [
  { name: 'Mill meadow', x: -5, z: -5 },
  { name: 'Cape light', x: 28, z: -18 },
  { name: 'Orchard', x: -20, z: 14 },
  { name: 'Boathouse', x: 21, z: 11 },
  { name: 'South bridge', x: -2, z: 35 },
  { name: 'Summit', x: -25, z: -25 },
];
export const ground = (x, z) => Math.max(-0.56, surface(x, z));
const cell = (x, z) => Math.floor(x / 6) * 32 + Math.floor(z / 6);
const low = Math.floor;
const none = [];
const tau = Math.PI * 2;
const { sin, cos, hypot, abs, min, max } = Math;
const grid = new Map();
function insert(grid, item) {
  const { x, z, rx, rz } = item;
  for (let i = low((x - rx - 1.6) / 6); i <= low((x + rx + 1.6) / 6); i++)
    for (let j = low((z - rz - 1.6) / 6); j <= low((z + rz + 1.6) / 6); j++) {
      const k = i * 32 + j;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(item);
    }
}
function prop(x, z, rx, rz, h, round = false, offset = -1.2) {
  const y = terrain(x, z);
  const a = { x, z, rx, rz, b: y + offset, t: y + h, round };

  insert(grid, a);
}
for (const [j, [x, z, r]] of landmarks.entries()) {
  if (j === 0 || j === 3) {
    prop(x, z, r + 0.27, r + 0.27, j === 0 ? 12 : 17, true);
  } else {
    prop(x, z, 2.61, 2.39, 3.38);
    prop(x, z, 1.9, 2.9, 4.27, false, 3.2);
    prop(x, z, 0.94, 2.9, 5.17, false, 4.2);
  }
}
for (const [x, z] of beacons) prop(x, z, 0.79, 0.79, 2.72, true);
for (const { x, z, size } of trees) prop(x, z, 0.31 * size, 0.31 * size, 4.84 * size, true);

// The low wooden fence on the path is real cover and can be vaulted.
for (let i = 0; i < 26; i++) {
  const x = -12.3 + i * 0.93,
    z = -3.6 + sin(i * 0.28) * 0.52;
  if (abs(x - path(z)) >= 2.8 && terrain(x, z) >= 0.85) prop(x, z, 0.507, 0.105, 1.05);
}
for (const z of bridges) {
  const mid = river(z);
  for (let i = -16; i <= 16; i += 4) {
    const x = mid + i * 0.505;
    if (z === 29 && abs(x + 2) < 3.54) continue;
    for (const sign of [-1, 1]) {
      const rail = z + sign * 1.85;
      prop(x, rail, 0.115, 0.115, deck(x, z) + 1.08 - terrain(x, rail));
    }
  }
}

function inside(a, x, z, r = 0) {
  let dx = x - a.x,
    dz = z - a.z;
  if (a.round) return dx * dx + dz * dz < (a.rx + r) ** 2;
  if (a.axis !== undefined) {
    const c = a.c,
      s = a.s;
    [dx, dz] = [c * dx + s * dz, -s * dx + c * dz];
  }
  dx = max(0, abs(dx) - a.rx);
  dz = max(0, abs(dz) - a.rz);
  return dx * dx + dz * dz < max(r * r, 1e-10);
}
function crosses(list, x, z, y, r, h) {
  for (const a of list) if (a.hp !== 0 && a.t > y + 0.06 && a.b < y + h && inside(a, x, z, r)) return true;
  return false;
}
function support(list, x, z, y, r, best) {
  for (const a of list) if (a.hp !== 0 && a.t > best && a.t <= y + 0.15 && inside(a, x, z, r)) best = a.t;
  return best;
}
function intersect(a, x, y, z, dx, dy, dz, maxDist, margin) {
  if (a.hp === 0 || (y > a.t + margin && dy >= 0) || (y < a.b - margin && dy <= 0)) return maxDist;
  const invY = 1 / (dy || 1e-10);
  let u = (a.b - margin - y) * invY,
    v = (a.t + margin - y) * invY;
  let near = max(0, min(u, v)),
    far = min(maxDist, max(u, v));
  if (far < near) return maxDist;
  let ox = x - a.x,
    oz = z - a.z;
  if (a.round) {
    const l = dx * dx + dz * dz,
      c = ox * ox + oz * oz - (a.rx + margin) ** 2;
    if (l < 1e-12) return c <= 0 ? near : maxDist;
    const b = dx * ox + dz * oz,
      det = b * b - l * c;
    if (det < 0) return maxDist;
    const h = Math.sqrt(det);
    near = max(near, (-b - h) / l);
    far = min(far, (-b + h) / l);
  } else {
    if (a.axis !== undefined) {
      const c = a.c,
        s = a.s;
      [ox, oz, dx, dz] = [c * ox + s * oz, -s * ox + c * oz, c * dx + s * dz, -s * dx + c * dz];
    }
    const ix = 1 / (dx || 1e-10),
      iz = 1 / (dz || 1e-10);
    u = (-a.rx - margin - ox) * ix;
    v = (a.rx + margin - ox) * ix;
    const w = (-a.rz - margin - oz) * iz,
      q = (a.rz + margin - oz) * iz;
    near = max(near, min(u, v), min(w, q));
    far = min(far, max(u, v), max(w, q));
  }
  return near <= far ? near : maxDist;
}

// Cover orientation is quantized to 16 directions, identical on every client.
export function wall(x, z, axis, owner, time, hp = 175) {
  const angle = (axis * tau) / 16,
    y = ground(x, z);
  return {
    x,
    z,
    y,
    rx: 1.9,
    rz: 0.24,
    b: y - 0.58,
    t: y + 2.35,
    axis,
    owner,
    c: cos(angle),
    s: sin(angle),
    born: time,
    hp,
  };
}
const crateSites = [
  [-5, 24],
  [3, 18],
  [-10, 9],
  [-14, -1],
  [0, -13],
  [5, -24],
  [-12, -23],
  [20, -11],
  [27, 3],
  [16, 8],
  [7, 22],
  [-13, 31],
  [-24, 22],
  [-32, -11],
  [-22, -4],
  [23, 23],
];
function cache(x, z, index) {
  const y = ground(x, z);
  return { x, z, y, rx: 0.91, rz: 0.81, b: y - 0.44, t: y + 1.22, index, hp: 64 };
}

export function islandField(save) {
  const blocks = [],
    cells = new Map(),
    walls = [],
    blooms = [],
    crates = [];
  for (const [x, z, n, style] of save?.blocks || []) {
    if (hypot(x, z) > coastLimit + 2) continue;
    const y = base(x, z) + n;
    const r = style === 2 ? 0.31 : style === 3 ? 0.395 : 0.5;
    const box = { x, z, b: y - 0.04, t: y + (style === 2 ? 0.8 : 1), rx: r, rz: r };
    blocks.push(box);
    insert(cells, box);
  }
  const field = {
    island: true,
    ground,
    floor,
    fits,
    clearPoint,
    obstruction,
    visible,
    blocks,
    crates,
    walls,
    blooms,
    sectors,
    lootSpots: [],
    extent: 128,
    radius: coastLimit,
  };
  function nearby(x, z) {
    return grid.get(cell(x, z)) || none;
  }
  function placed(x, z) {
    return cells.get(cell(x, z)) || none;
  }
  function fits(x, z, y, r = 0.41, h = 2.06) {
    if (x * x + z * z > (coastLimit - r) ** 2) return false;
    return (
      !crosses(nearby(x, z), x, z, y, r, h) &&
      !crosses(placed(x, z), x, z, y, r, h) &&
      !crosses(crates, x, z, y, r, h) &&
      !crosses(walls, x, z, y, r, h)
    );
  }
  function floor(x, z, y = Infinity, r = 0) {
    let high = ground(x, z);
    high = support(nearby(x, z), x, z, y, r, high);
    high = support(placed(x, z), x, z, y, r, high);
    high = support(crates, x, z, y, r, high);
    return support(walls, x, z, y, r, high);
  }
  function clearPoint(x, z, margin = 0.72) {
    for (let j = 0; j < 620; j++) {
      const u = x + sin(j * 2.4) * Math.sqrt(j) * 1.12,
        v = z + cos(j * 2.4) * Math.sqrt(j) * 1.12;
      if (u * u + v * v > 51 * 51) continue;
      const h = ground(u, v);
      if (h > 0.23 && fits(u, v, h, margin, 25)) return { x: u, z: v };
    }
    return { x: -2, z: 16 };
  }
  function visible(a, b, h = 1.48) {
    const dx = b.x - a.x,
      dz = b.z - a.z,
      dy = b.y + (b.crouch ? 0.94 : 1.36) - a.y - h;
    const d = hypot(dx, dy, dz) || 0.001;
    return obstruction(a.x, a.y + h, a.z, dx / d, dy / d, dz / d, d) >= d - 0.02;
  }
  function obstruction(x, y, z, dx, dy, dz, range, camera = false, hit) {
    let dist = range;
    const margin = camera ? 0.13 : 0;
    let obj = null;
    // 6 m cells are padded by 1.6 m so this traversal cannot miss a corner.
    let oldKey = 1e9;
    for (let d = 0; d < dist + 1.3; d += 2.6) {
      const k = cell(x + dx * d, z + dz * d);
      if (k === oldKey) continue;
      oldKey = k;
      for (const list of [grid.get(k), cells.get(k)]) {
        if (!list) continue;
        for (const a of list) {
          const t = intersect(a, x, y, z, dx, dy, dz, dist, margin);
          if (t < dist) {
            dist = t;
            obj = a;
          }
        }
      }
    }
    for (const list of [crates, walls]) {
      for (const a of list) {
        const t = intersect(a, x, y, z, dx, dy, dz, dist, margin);
        if (t < dist) {
          dist = t;
          obj = a;
        }
      }
    }
    const stride = camera ? 0.14 : 0.43;
    for (let d = 0.05; d < dist; d += stride) {
      const px = x + dx * d,
        pz = z + dz * d;
      if (px * px + pz * pz > 62 * 62) break;
      if (y + dy * d > 11) {
        if (dy >= 0) break;
        d += max(0, (11 - y - dy * d) / dy - stride);
      } else if (y + dy * d < surface(px, pz) + (camera ? 0.19 : 0)) {
        dist = d;
        obj = null;
        break;
      }
    }
    if (hit) hit.cover = obj;
    return dist;
  }
  for (const [a, b] of crateSites) {
    const { x, z } = clearPoint(a, b, 1.34);
    crates.push(cache(x, z, crates.length));
  }
  const rng = random(46729);
  for (let j = 0; j < 240 && field.lootSpots.length < 59; j++) {
    const a = 6.28 * rng(),
      r = 7 + 41 * Math.sqrt(rng());
    const { x, z } = clearPoint(sin(a) * r, cos(a) * r, 0.95);
    if (field.lootSpots.every(([u, v]) => (x - u) ** 2 + (z - v) ** 2 > 21)) field.lootSpots.push([x, z]);
  }
  return field;
}

export function buildPosition(s, p) {
  const axis = ((Math.round((p.yaw * 16) / tau) % 16) + 16) % 16;
  const a = (axis * tau) / 16;
  const x = Math.round((p.x + sin(a) * 2.85) * 10) / 10,
    z = Math.round((p.z - cos(a) * 2.85) * 10) / 10;
  const candidate = wall(x, z, axis, p.index, s.time);
  if (candidate.y < -0.15 || hypot(x, z) > coastLimit - 3) return;
  for (const u of [-1.57, -0.8, 0, 0.8, 1.57]) {
    const px = x + u * candidate.c,
      pz = z + u * candidate.s;
    if (abs(ground(px, pz) - candidate.y) > 0.75 || !s.field.fits(px, pz, candidate.y - 0.52, 0.46, 2.95))
      return;
  }
  for (const a of s.players) {
    if (a.hp && a.y < candidate.t + 0.18 && a.y + 2 > candidate.b && inside(candidate, a.x, a.z, 0.62))
      return;
  }
  return candidate;
}
