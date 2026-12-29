// North is -Z. World positions, sight tests and the tactical map use metres.
export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export const mix = (a, b, t) => a + (b - a) * t;
export const delta = (to, from) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function random(seed) {
  let x = seed | 0;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) | 0;
    return (x >>> 0) / 4294967296;
  };
}
export const sectors = [
  { name: 'Bellhaven', x: 0, z: 0, y: 4.2, r: 28 },
  { name: 'Beacon Hill', x: -39, z: -72, y: 11, r: 17 },
  { name: 'East Yard', x: 72, z: -21, y: 2.1, r: 21 },
  { name: 'Clover Farm', x: -68, z: 24, y: 5.8, r: 21 },
  { name: 'Sunmill', x: 24, z: 68, y: 7.6, r: 18 },
  { name: 'The Ruins', x: 33, z: -63, y: 6.4, r: 14 },
];
export const roads = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [1, 5],
  [2, 5],
  [2, 4],
  [3, 4],
  [3, 1],
];
export const coast = (x, z) =>
  114 + 4 * Math.sin(x * 0.117) + 3 * Math.sin(z * 0.125) + 3 * Math.cos(0.144 * (x + z));
const smooth = (t) => t * t * (3 - 2 * t);
export function ground(x, z) {
  let y =
    4.25 +
    1.6 * Math.sin(x * 0.076 + z * 0.038) +
    1.55 * Math.cos(z * 0.095 - x * 0.046) +
    0.75 * Math.sin(0.126 * x + 0.085 * z);
  for (const p of sectors) {
    const dx = x - p.x,
      dz = z - p.z;
    if (Math.abs(dx) > p.r + 19 || Math.abs(dz) > p.r + 19) continue;
    const d = Math.sqrt(dx * dx + dz * dz) - p.r;
    if (d <= 0) return p.y;
    if (d < 19) y = mix(p.y, y, smooth(d / 19));
  }
  const r = Math.sqrt(x * x + z * z);
  if (r > 91) y = mix(y, -1.7, smooth(clamp((r - 91) / (coast(x, z) + 3 - 91), 0, 1)));
  return y;
}
export function roadDistance(x, z) {
  let min = 1e5;
  for (const [a, b] of roads) {
    const p = sectors[a],
      q = sectors[b],
      u = q.x - p.x,
      v = q.z - p.z,
      dx = x - p.x,
      dz = z - p.z;
    const t = clamp((dx * u + dz * v) / (u * u + v * v), 0, 1);
    min = Math.min(min, (dx - u * t) ** 2 + (dz - v * t) ** 2);
  }
  return Math.sqrt(min);
}
export const houses = [],
  objects = [],
  solids = [],
  lootSpots = [];
const rng = random(8587);
function block(x, z, w, d, b, t, type) {
  solids.push({ x, z, w, d, b, t, l: x - w / 2, r: x + w / 2, n: z - d / 2, s: z + d / 2, type });
}
function house(x, z, tint) {
  const y = ground(x, z);
  houses.push({ x, y, z, tint });
  // Two open doorways, four shooting windows and a solid roof.
  for (let k of [-1, 1]) {
    for (let i of [-1, 1]) block(x + i * 2.52, z + k * 3.1, 3.16, 0.22, y - 0.3, y + 3.45, 'wall');
    block(x, z + k * 3.1, 2, 0.22, y + 2.55, y + 3.45, 'wall');
    block(x + k * 4, z, 0.22, 6.1, y - 0.3, y + 0.94, 'wall');
    block(x + k * 4, z, 0.22, 6.1, y + 2.12, y + 3.45, 'wall');
    for (let i of [-1, 0, 1]) block(x + k * 4, z + i * 2.73, 0.22, 0.75, y + 0.94, y + 2.12, 'wall');
  }
  block(x, z, 8.35, 6.7, y + 3.36, y + 4.1, 'roof');
  lootSpots.push([x - 1.6, z], [x + 1.7, z + 0.5]);
}
function prop(type, x, z, w, d, h, k = 0, solid = true) {
  const y = ground(x, z);
  objects.push({ type, x, y, z, w, d, h, k });
  if (solid) block(x, z, w, d, y - 1, y + h, type);
}
for (const [x, z, c] of [
  [-13, -8, 0],
  [12, -9, 2],
  [-13, 9, 1],
  [13, 10, 0],
  [1, -19, 1],
  [0, 19, 2],
  [-48, -67, 0],
  [-30, -73, 1],
  [62, -12, 1],
  [-76, 14, 2],
  [-61, 33, 0],
  [12, 67, 0],
  [33, 75, 1],
])
  house(x, z, c);
prop('beacon', -40, -79, 5.6, 5.6, 19);
prop('clock', 0, 0, 4.2, 4.2, 10.5);
prop('mill', 23, 61, 5, 5, 10);
prop('silo', -67, 14, 4.6, 4.6, 8);
prop('silo', -72, 14, 3, 3, 6);
prop('crane', 82, -27, 2.1, 2.1, 14);
for (let i = 0; i < 9; i++) {
  const x = 61 + (i % 3) * 10,
    z = -34 + Math.floor(i / 3) * 10;
  if (i !== 6) prop('container', x, z, 6.2, 2.6, 2.75, i % 3);
}
for (const [x, z, w, d, h] of [
  [24, -62, 1, 7, 3],
  [31, -55, 9, 1, 1.3],
  [40, -65, 1, 9, 4],
  [32, -72, 8, 1, 2],
  [35, -61, 2, 2, 3.4],
  [29, -64, 2, 2, 1.1],
])
  prop('stone', x, z, w, d, h);
for (const [x, z, w, d] of [
  [5, 5, 5, 0.65],
  [-5, -4, 4, 0.65],
  [4, -9, 0.65, 6],
  [-4, 10, 0.65, 6],
  [-22, 1, 0.65, 10],
  [22, 1, 0.65, 9],
  [10, 20, 6, 0.65],
  [-10, -19, 6, 0.65],
  [-34, -63, 6, 0.65],
  [-62, 21, 0.65, 7],
  [30, 65, 6, 0.65],
  [-77, 29, 6, 0.65],
])
  prop('stone', x, z, w, d, 1.12);
for (let i = 0; i < 7; i++) prop('hay', -80 + i * 3.9, 22 + Math.sin(i) * 3.2, 2.4, 1.65, 1.46, i);
const vacant = (x, z, margin) =>
  !solids.some((b) => x > b.l - margin && x < b.r + margin && z > b.n - margin && z < b.s + margin);
for (const a of sectors) {
  for (let i = 0; i < 44; i++) {
    let x = a.x + (rng() - 0.5) * a.r * 1.93,
      z = a.z + (rng() - 0.5) * a.r * 1.93;
    if (!vacant(x, z, 2.3) || houses.some((h) => Math.abs(h.x - x) < 5.4 && Math.abs(h.z - z) < 6))
      continue;
    if (i % 3 === 0) lootSpots.push([x, z]);
    else if (roadDistance(x, z) > 2.7) prop('box', x, z, 1.65, 1.65, i % 7 ? 1.36 : 2.73, i % 3);
  }
}
// Scatter in clusters, leaving sight lines across trails and clearings.
for (let k = 0; k < 200; k++) {
  const angle = rng() * Math.PI * 2,
    r = 25 + rng() * 79,
    cx = Math.sin(angle) * r,
    cz = Math.cos(angle) * r;
  for (let j = 0; j < 5; j++) {
    const x = cx + 10 * rng() - 5,
      z = cz + 10 * rng() - 5;
    if (
      ground(x, z) < 0.85 ||
      roadDistance(x, z) < 3.7 ||
      sectors.some((p) => Math.hypot(p.x - x, p.z - z) < p.r - 0.6) ||
      !vacant(x, z, 2.3)
    )
      continue;
    const a = rng(),
      sz = 0.66 + rng() * 0.78;
    if (a < 0.26) prop('boulder', x, z, sz * 2.8, sz * 2.3, sz * 1.85, j);
    else if (a < 0.35) prop('bush', x, z, sz, sz, sz, j, false);
    else prop(a < 0.54 ? 'oak' : 'pine', x, z, 0.7 * sz, 0.7 * sz, sz * 7.9, j);
    if (j === 0 && vacant(x + 2, z + 2, 1) && ground(x + 2, z + 2) > 0.4) lootSpots.push([x + 2, z + 2]);
  }
}
for (const [x, z] of [
  [0, 47],
  [-23, 42],
  [45, 22],
  [-47, -21],
  [6, -46],
  [80, 11],
  [-12, 77],
]) {
  if (vacant(x, z, 1.3)) {
    prop('box', x, z, 1.65, 1.65, 1.4, 1);
    lootSpots.push([x + 1.8, z]);
  }
}
const cells = new Map(),
  key = (x, z) => x + z * 80;
for (const b of solids) {
  for (let x = Math.floor(b.l / 8); x <= Math.floor(b.r / 8); x++)
    for (let z = Math.floor(b.n / 8); z <= Math.floor(b.s / 8); z++) {
      const i = key(x, z);
      if (!cells.has(i)) cells.set(i, []);
      cells.get(i).push(b);
    }
}
export function fits(x, z, y, r = 0.41, height = 2.06) {
  if (x * x + z * z > 112 * 112 || ground(x, z) < -0.42) return false;
  for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++)
    for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++) {
      const list = cells.get(key(i, j));
      if (list)
        for (const b of list) {
          if (
            b.t > y + 0.07 &&
            b.b < y + height &&
            x > b.l - r &&
            x < b.r + r &&
            z > b.n - r &&
            z < b.s + r
          )
            return false;
        }
    }
  return true;
}
// Keep feet supported until the full collider clears a ledge. Otherwise a
// slow step off a roof can drop the player partway into its side.
export function floor(x, z, y, r = 0) {
  let h = ground(x, z);
  for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++)
    for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++) {
      const list = cells.get(key(i, j));
      if (list)
        for (const b of list) {
          if (x > b.l - r && x < b.r + r && z > b.n - r && z < b.s + r && b.t <= y + 0.14)
            h = Math.max(h, b.t);
        }
    }
  return h;
}
export function clearPoint(x, z, margin = 0.7) {
  for (let j = 0; j < 140; j++) {
    let x1 = x + Math.sin(j * 2.4) * Math.sqrt(j) * 1.23,
      z1 = z + Math.cos(j * 2.4) * Math.sqrt(j) * 1.23;
    if (ground(x1, z1) > 0.25 && fits(x1, z1, ground(x1, z1), margin, 25)) return { x: x1, z: z1 };
  }
  return { x: 0, z: 6 };
}
// Slab tests keep camera, bullets and bot sight consistent. Terrain is smooth.
export function obstruction(x, y, z, dx, dy, dz, max, cam = false) {
  const a = 1 / (dx || 1e-10),
    b = 1 / (dy || 1e-10),
    c = 1 / (dz || 1e-10);
  let dist = max;
  const x2 = x + dx * max,
    z2 = z + dz * max;
  const lx = Math.min(x, x2),
    hx = Math.max(x, x2),
    lz = Math.min(z, z2),
    hz = Math.max(z, z2);
  for (const s of solids) {
    if (s.l > hx || s.r < lx || s.n > hz || s.s < lz) continue;
    const u = (s.l - x) * a,
      v = (s.r - x) * a,
      w = (s.b - y) * b,
      q = (s.t - y) * b,
      r = (s.n - z) * c,
      t = (s.s - z) * c;
    const near = Math.max(Math.min(u, v), Math.min(w, q), Math.min(r, t), 0);
    if (near >= dist || Math.min(Math.max(u, v), Math.max(w, q), Math.max(r, t)) < near) continue;
    dist = near;
  }
  for (let d = 0.15; d < dist; d += cam ? 0.19 : 0.68) {
    if (y + dy * d < ground(x + dx * d, z + dz * d) + (cam ? 0.18 : 0)) return d;
  }
  return dist;
}
export function visible(a, b, h = 1.48) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    dy = b.y + (b.crouch ? 0.94 : 1.36) - a.y - h;
  const d = Math.hypot(dx, dz, dy) || 0.001;
  return obstruction(a.x, a.y + h, a.z, dx / d, dy / d, dz / d, d) >= d - 0.02;
}
