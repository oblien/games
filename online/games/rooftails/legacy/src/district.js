// Coordinates are in metres. The same surfaces drive rendering, movement,
// line-of-sight queries, camera collision and the navigation graph.
export const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
export const mix = (a, b, t) => a + (b - a) * t;
export const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function random(seed = 37) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const roofs = [],
  objects = [],
  bridges = [],
  spots = [],
  solids = [];
const grid = new Map();
const cell = (x, z) => Math.floor(x / 4) * 100 + Math.floor(z / 4);
function solid(x, z, w, d, b, h, extra = {}) {
  const o = {
    x,
    z,
    w,
    d,
    b,
    h,
    top: b + h,
    x0: x - w / 2,
    x1: x + w / 2,
    z0: z - d / 2,
    z1: z + d / 2,
    ...extra,
  };
  solids.push(o);
  for (let i = Math.floor((o.x0 - 1) / 4); i <= Math.floor((o.x1 + 1) / 4); i++)
    for (let j = Math.floor((o.z0 - 1) / 4); j <= Math.floor((o.z1 + 1) / 4); j++) {
      const k = i * 100 + j;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(o);
    }
  return o;
}
const region = (x, z) => grid.get(cell(x, z)) || [];
function roof(x, z, w, d, y, name) {
  roofs.push(solid(x, z, w, d, -15, 15 + y, { name, type: 'roof' }));
}
roof(0, 3, 14, 20, 0, 'Lantern Row');
roof(-15, 3, 11, 20, 1.05, 'Tea Gardens');
roof(15, 3, 11, 20, 0.5, 'Relay Station');
roof(0, -15, 14, 12, 1.45, 'Moon Market');
roof(-15, -15, 11, 12, 0.55, 'The Laundry');
roof(15, -15, 11, 12, 1.75, 'Kite Terrace');
export function neighborhood(x, z) {
  return roofs.reduce((a, b) => (dist({ x, z }, a) < dist({ x, z }, b) ? a : b)).name;
}
function bridge(x, z, len, w, axis, from, to) {
  const b = solid(
    x,
    z,
    axis === 'x' ? len : w,
    axis === 'x' ? w : len,
    Math.min(from, to) - 0.18,
    0.18 + Math.abs(to - from),
    { type: 'bridge', axis, from, to, len, width: w },
  );
  bridges.push(b);
}
for (const side of [-1, 1]) {
  const y = side === 1 ? 0.5 : 1.05,
    back = side === 1 ? 1.75 : 0.55;
  for (const z of [-4.6, 9.3])
    bridge(8.25 * side, z, 2.7, z < 0 ? 2.45 : 2.9, 'x', side === 1 ? 0 : y, side === 1 ? y : 0);
  for (const z of [-12, -19])
    bridge(8.25 * side, z, 2.7, 1.9, 'x', side === 1 ? 1.45 : back, side === 1 ? back : 1.45);
  for (const x of [11.4, 18.3]) bridge(x * side, -8, 2.2, 2.2, 'z', back, y);
}
bridge(0, -8, 2.2, 3.8, 'z', 1.45, 0);
export function surface(o, x, z) {
  if (!o.axis) return o.top;
  const p = o.axis === 'x' ? x - o.x : z - o.z;
  return mix(o.from, o.to, clamp(0.5 + p / o.len, 0, 1));
}
function overlap(o, x, z, r = 0) {
  return x >= o.x0 - r && x <= o.x1 + r && z >= o.z0 - r && z <= o.z1 + r;
}
export function floor(x, z, ceiling = 100, r = 0) {
  let y = -20;
  for (const o of region(x, z))
    if (overlap(o, x, z, r)) {
      const h = surface(o, x, z);
      if (h <= ceiling && h > y) y = h;
    }
  return y;
}
function prop(type, x, z, w, d, h, angle = 0, style = 0) {
  const b = floor(x, z);
  const o = solid(x, z, w, d, b, h, { type, angle, style });
  objects.push(o);
  return o;
}
// Shop front direction rotates from +z towards +x in quarter turns.
const shop = (x, z, w, d, h, angle, style) => prop('shop', x, z, w, d, h, angle, style);
const ac = (x, z, angle = 0) =>
  prop('fan', x, z, angle % 2 ? 0.87 : 1.6, angle % 2 ? 1.6 : 0.87, 1.12, angle);
const box = (x, z, h = 0.68) => prop('crate', x, z, 0.88, 0.85, h);
const vent = (x, z, w = 2, d = 1) => prop('duct', x, z, w, d, 0.58);
const bush = (x, z) => prop('planter', x, z, 1.48, 0.52, 0.45);
const drum = (x, z) => prop('tank', x, z, 2.2, 2.2, 3.8);
function nest(x, z, angle = 0) {
  const style = ['Tea chest', 'Locker', 'Basket', 'Carton', 'Fish cooler'][spots.length % 5];
  const height = style === 'Locker' ? 1.66 : style === 'Basket' ? 1.07 : 0.93;
  const o = prop('nest', x, z, 1.04, 1.04, height, angle, style);
  o.index = spots.length;
  spots.push(o);
}
shop(-5.4, 2.5, 3.2, 9.6, 7.8, 1, 0);
shop(5.25, 2.25, 3.5, 9.3, 5.25, -1, 1);
shop(-4.8, 12, 4, 1.95, 3.1, 2, 2);
shop(5.2, 12, 3, 1.98, 2.35, 2, 3);
nest(-2.95, 5.35, 1);
bush(-2.86, 6.65);
ac(-3.3, 1.6, 1);
box(2.84, 5.4);
box(2.85, 4.4, 1.1);
nest(2.8, -1.45, -1);
ac(3, 1.7, -1);
vent(-1.6, -2.62, 2.8, 1.18);
box(-3.47, -2.96, 1.13);
bush(2.8, 7.34);
ac(2.6, -5.95);
box(-4, 8.35);
box(-5, 8.39, 1);
vent(2.31, 12.4, 2.22, 0.95);
shop(-18.85, 2.1, 3.3, 7.8, 4, 1, 4);
shop(-13, 1.45, 3.7, 3.42, 2.58, 2, 2);
bush(-10.2, 1.2);
nest(-12, 3.86);
ac(-14, 3.7);
ac(-15.53, 5, 1);
for (const x of [-18.8, -16.8, -14.8]) bush(x, 8.3);
drum(-18.6, 11.3);
nest(-16.5, 11);
box(-14.76, 10.6);
vent(-12, 7.1, 3.2, 0.95);
ac(-14.5, -2.85);
box(-15.1, -1.94);
for (const x of [-17, -15, -13.1]) bush(x, -5.7);
nest(-19.1, -2.62, 2);
box(-11, -1.85);
shop(18, 9.5, 4.45, 4.2, 5, -1, 3);
shop(13.45, 3.2, 3.63, 3.2, 2.6, -1, 1);
drum(18.9, -4.2);
drum(15.95, -4.2);
ac(19.2, 0.7, -1);
ac(19.2, 2.4, -1);
nest(17.2, 4.72, -1);
box(11.1, 3.4);
vent(14, 5.5, 2.4, 1.3);
ac(13, 11.15);
nest(15, 10.84);
box(14.98, 11.8);
bush(18.85, 6.72);
vent(11, -1.75, 2.3, 0.96);
ac(12.6, -4.95, 1);
nest(14.2, -4.66, 2);
shop(-3, -17, 4.35, 5.2, 5.2, 1, 4);
shop(5.3, -15.58, 3.3, 3.8, 3, -1, 0);
nest(-0.18, -16.9, 1);
ac(-0.35, -15.3, 1);
bush(-3.55, -13.9);
vent(0.45, -12.49, 3.55, 1.24);
box(2.74, -12.4);
box(3.69, -12.4, 1.2);
ac(-4, -10.04);
nest(-5.6, -10, 2);
nest(5.35, -18.52, 2);
bush(2.8, -19.94);
ac(1.1, -19.88);
shop(-18.84, -17.35, 3.24, 5.8, 5.4, 1, 3);
for (const z of [-16, -14.32]) ac(-13, z, 1);
drum(-14.14, -19.45);
nest(-15.77, -15.28, 1);
box(-11.1, -17.2);
vent(-11.35, -11.2, 2.7, 0.84);
bush(-16.9, -10.75);
nest(-19.1, -12, 1);
shop(17.4, -19.45, 5.7, 3, 3.2, 0, 4);
ac(17.36, -17.35);
bush(18.92, -17.4);
nest(19.4, -15.8, -1);
drum(12.1, -15);
box(11, -13.35);
vent(16.55, -13.8, 3.15, 1);
box(14.56, -13.5, 1.12);
ac(14.46, -10.34);
nest(13, -10.62, 2);
// Ordinary market crates are usable too. Every container looks identical
// before and after entry. Its collision remains solid while occupied.
for (const o of objects)
  if (o.type === 'crate') {
    o.index = spots.length;
    o.style = 'Crate';
    spots.push(o);
  }
solid(0, -6.5, 2.32, 0.27, 3.01, 0.86, { type: 'gate' });
// The outer handrails stop running cats. The gaps between decks remain open.
for (const r of roofs) {
  solid(r.x, r.z === 3 ? 12.95 : -20.95, r.w, 0.09, r.top, 0.81, { type: 'rail' });
  if (r.x) solid(Math.sign(r.x) * 20.45, r.z, 0.09, r.d, r.top, 0.81, { type: 'rail' });
}
for (const x of [-2.27, 2.27]) solid(x, -6.5, 0.28, 0.22, 0, 3.55, { type: 'post' });
for (const [x, z, width] of [
  [-3.15, -0.35, 0.72],
  [-3.14, 3.4, 0.63],
  [3.02, 3.65, 0.74],
  [2.98, -0.15, 0.73],
  [-5, 7.66, 0.86],
])
  prop('planter', x, z, width, 0.52, 0.45);
export function ramp(x, y, z) {
  return region(x, z).find((o) => o.axis && overlap(o, x, z, 0.05) && Math.abs(surface(o, x, z) - y) < 0.13);
}
export const radius = 0.205;
export function clear(x, y, z, r = radius) {
  for (const o of region(x, z)) {
    if (o.axis || o.b > y + 0.42 || o.top < y + (o.type === 'roof' ? 0.232 : 0.16)) continue;
    const u = x - clamp(x, o.x0, o.x1),
      v = z - clamp(z, o.z0, o.z1);
    if (u * u + v * v < r * r) return false;
  }
  return true;
}
export function blocked(x, y, z, pad = 0, camera = false) {
  for (const o of region(x, z)) {
    if (y <= o.b - pad || !overlap(o, x, z, pad)) continue;
    // Foliage can cover the camera even though the cat can jump through it.
    const leaves = camera && o.type === 'planter' ? 0.6 : 0;
    if (y < surface(o, x, z) + pad + leaves) return true;
  }
  return false;
}
export function sight(a, b, lift = 0.32) {
  const n = Math.ceil(dist(a, b) / 0.19);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (blocked(mix(a.x, b.x, t), mix(a.y, b.y, t) + lift, mix(a.z, b.z, t))) return false;
  }
  return true;
}
// Kinematic controller. In small fixed steps horizontal movement is resolved
// independently from vertical motion, so landing and edge grace are repeatable.
// Choose a legal exit with enough space for the cat. Prefer the side the
// player approached from. The stable fallback is also used after a handoff.
export function exitPoint(index, from) {
  const o = spots[index];
  if (!o) return;
  const dir = from ? Math.atan2(from.x - o.x, from.z - o.z) : (o.angle * Math.PI) / 2;
  for (let k = 0; k < 16; k++) {
    const a = dir + (Math.ceil(k / 2) * (k % 2 ? 1 : -1) * Math.PI) / 8;
    const x = o.x + Math.sin(a),
      z = o.z + Math.cos(a),
      y = floor(x, z, o.b + 0.24);
    if (Math.abs(y - o.b) < 0.24 && clear(x, y, z, 0.23)) return { x, y, z };
  }
}
export function approach(c) {
  if (!c.grounded || c.flying || c.out) return -1;
  let best = -1,
    range = 1.65;
  for (const o of spots) {
    if (Math.abs(c.y - o.b) > 0.31) continue;
    const d = dist(c, o);
    if (d >= range) continue;
    // Stop the ray just before the container face. A wall or another
    // container in the way blocks both hiding and inspecting.
    const tx = clamp(c.x, o.x0 - 0.015, o.x1 + 0.015),
      tz = clamp(c.z, o.z0 - 0.015, o.z1 + 0.015);
    if (!sight(c, { x: tx, z: tz, y: o.b })) continue;
    best = o.index;
    range = d;
  }
  return best;
}
export function move(c, dt) {
  for (const axis of ['x', 'z']) {
    const v = 'v' + axis,
      old = c[axis];
    c[axis] += c[v] * dt;
    c[axis] = clamp(c[axis], axis === 'x' ? -20.12 : -20.62, axis === 'x' ? 20.12 : 12.62);
    const y = floor(c.x, c.z, c.y + 0.17, 0.075);
    if (!clear(c.x, Math.max(c.y, y), c.z)) {
      c[axis] = old;
      c[v] = 0;
    }
  }
  const h = floor(c.x, c.z, c.y + 0.18, 0.075);
  if (!c.flying) c.vy = Math.max(-16, c.vy - 17.6 * dt);
  if (
    c.vy > 0 &&
    region(c.x, c.z).some(
      (o) =>
        o.type === 'gate' && overlap(o, c.x, c.z, 0.19) && o.b >= c.y + 0.37 && o.b <= c.y + 0.46 + c.vy * dt,
    )
  )
    c.vy = 0;
  c.y += c.vy * dt;
  c.grounded = c.vy <= 0 && c.y <= h + (c.grounded ? 0.16 : 0.005);
  if (c.grounded) {
    c.y = h;
    c.flying = false;
    c.lift = 0;
    c.vy = 0;
    c.grace = 0.11;
  } else c.grace = Math.max(0, c.grace - dt);
  if (
    c.grounded &&
    h > -2 &&
    dist(c, c.safe) > 0.42 &&
    region(c.x, c.z).some((o) => o.type === 'roof' && overlap(o, c.x, c.z, -0.37))
  )
    c.safe = { x: c.x, y: h, z: c.z };
  if (c.y < -3.2) {
    Object.assign(c, c.safe, { flying: false, lift: 0, vx: 0, vz: 0, vy: 0, grounded: true, stun: 0.55 });
    return true;
  }
  return false;
}
