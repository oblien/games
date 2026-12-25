// The same two loops, grades and junctions drive the map, physics and road paint.
const { sin, cos, atan2, hypot, abs, min, max, PI } = Math;
export const tau = 2 * PI;
export const span = 212;
export const radius = (a, inner = false) =>
  inner ? 87 + 4 * sin(4 * a) : 135 + 12 * sin(3 * a) + 6 * cos(5 * a) - 4 * sin(7 * a);
export function route(a, offset = 0, inner = false) {
  const r = radius(a, inner) + offset;
  const dr = inner ? 16 * cos(4 * a) : 36 * cos(3 * a) - 30 * sin(5 * a) - 28 * cos(7 * a);
  return { x: r * sin(a), z: r * cos(a), yaw: PI / 2 - a + atan2(dr, r) };
}
const fade = (low, high, x) => {
  const t = max(0, min(1, (x - low) / (high - low)));
  return t * t * (3 - 2 * t);
};
export const arena = { x: 101, z: 38 };
export const targets = [
  [-8, -9.6],
  [-4, -12],
  [0, -10],
  [4, -12],
  [8, -9.6],
].map(([x, z]) => [arena.x + x, arena.z + z]);
export const gates = [
  'Blossom bay',
  'Honey fields',
  'Fox hollow',
  'Red cliffs',
  'North star',
  'High pines',
  'Lagoon',
  'Sunset pier',
].map((name, i) => ({
  ...route(0.19 + (tau * i) / 8),
  name,
}));
export const animals = [
  ['Deer', 0.43],
  ['Rabbit', 0.82],
  ['Fox', 1.97],
  ['Sheep', 2.45],
  ['Deer', 3.65],
  ['Fox', 4.24],
  ['Sheep', 5.04],
  ['Rabbit', 5.65],
].map(([name, a], i) => ({ ...route(a, i % 2 ? 13 : -13), name }));
export const jumps = [0.3, 2.67, 4.93].map((a) => route(a, 1.9, true));
export const cars = [
  { x: -4.6, z: 12.38, yaw: PI - 0.095 },
  route(0.02, 2),
  route(0.055, -2.1),
  route(0.2, 1.9, true),
  route(1.71, -2.1),
  route(2.98, -2.1),
  route(4.5, -2.1),
  route(5.58, -2.1, true),
];
export const carNames = ['Pepper', 'Sundrop', 'Glacier', 'Tangerine', 'Koi', 'Mulberry', 'Kiwi', 'Salt'];
export const paintJobs = [
  [0xfff0cf, 0xe8392e, 0x148b82],
  [0xffb11e, 0xfff5dc, 0xfa4627],
  [0x37bfc2, 0xfef5de, 0xff6836],
  [0xf04d24, 0xffe6a3, 0x16465b],
  [0xfcebd6, 0xc41c42, 0xfd9820],
  [0x9152bb, 0xffc7d7, 0x51227d],
  [0xafdc32, 0x28504c, 0xfffddd],
  [0x92d8ee, 0x185388, 0xf04a27],
];
export function lanes(x, z, r = hypot(x, z)) {
  const a = atan2(x, z);
  const outer = r - radius(a);
  const inner = r - radius(a, true);
  const cross = max(min(abs(x + (z > 0 ? 2 : 0)), abs(z)), -inner, outer);
  return [outer, inner, cross];
}
export function onJumpRoad({ x, z, yaw }) {
  const a = atan2(x, z);
  return abs(hypot(x, z) - radius(a, true)) < 9 && abs(cos(yaw - route(a, 0, true).yaw)) > 0.5;
}
export function asphalt(x, z, r = hypot(x, z)) {
  if (r < 72) return z > 14 && abs(x + 2) < 3.9;
  const [a, b, c] = lanes(x, z, r);
  return min(abs(a), abs(b), c) < 5 || (z > 68 && z < 93 && abs(x + 2) < 4.4);
}
// An open channel separates the original meadow from the new countryside.
export function mainland(x, z, r = hypot(x, z)) {
  if (r < 66 || r > 204) return -3.4;
  const a = atan2(x, z);
  const outer = r - radius(a),
    inner = r - radius(a, true);
  const road = min(abs(outer), abs(inner), max(min(abs(x + (z > 0 ? 2 : 0)), abs(z)), -inner, outer));
  const rough = fade(5, 22, road);
  const dunes = 2.85 + 1.6 * sin(a * 3 + 0.38) + 0.7 * cos(0.087 * x + 0.054 * z);
  const high = 6.1 + 3.45 * cos(a * 3 + 0.4) + 2.4 * sin(a * 5 - 0.8) + 1.2 * sin(7 * a);
  const t = fade(0, 1, inner / (inner - outer));
  let land =
    dunes * (1 - t) +
    high * t +
    rough * (1.9 * sin(0.12 * x) * cos(0.19 * z) + 1.3 * sin(0.07 * z - 0.04 * x) + 1.9);
  land += fade(11, 39, outer) * (4 + 14 * fade(-0.5, 1, sin(a * 6.5 + 0.25))) * fade(190, 166, r);
  const edge = min(r - 71 - 2 * sin(a * 9), 189 - r + 5 * sin(7 * a) + 4 * cos(11 * a));
  land = -3.4 + (max(0.98, land) + 3.4) * fade(-5, 8, edge);
  const plaza = fade(20, 14, hypot(x - arena.x, z - arena.z));
  land += (4.8 - land) * plaza;
  if (z > 65 && z < 99 && abs(x + 2) < 12)
    land += (2.3 - land) * fade(11, 5, abs(x + 2)) * fade(68, 76, z) * fade(98, 83, z);
  return land;
}
export function bridgeHeight(z) {
  return 2.3 + 2.8 * sin((PI * (z - 40)) / 40) ** 2;
}
export const districts = [
  ['Orchard', 0.42],
  ['Cove', 1.57],
  ['Cliffs', 2.55],
  ['Summit', 3.65],
  ['Lagoon', 4.72],
  ['Harbor', 5.6],
].map(([name, a]) => ({ ...route(a), name }));
export function animalAt(i, t) {
  const home = animals[i];
  const phase = t * 0.54 + i * 1.837;
  return {
    x: home.x + sin(phase) * 1.48,
    z: home.z + sin(phase * 2) * 0.79,
    yaw: atan2(cos(phase) * 1.48, -cos(phase * 2) * 1.58),
  };
}
