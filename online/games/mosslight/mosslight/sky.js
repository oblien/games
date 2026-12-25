// Coordinates use x, altitude, z. The last ring value is its heading in radians.
export const isles = [
  { x: 2, y: 11.5, z: -53, r: 8.8, name: 'Chime Garden' },
  { x: 51, y: 19, z: -7, r: 8.4, name: 'Sunspire' },
  { x: -23, y: 22, z: 48, r: 9.2, name: 'Balloon Bluff' },
];
export const rings = [
  [-0.8, 13, -2, 0.065],
  [0.55, 13.4, -23, 0.065],
  [21, 17, -37, 1.24],
  [43, 19, -25, 2.52],
  [42, 21, 14, 3.8],
  [15, 19, 36, 4.4],
  [-14, 21, 31, 5],
  [-40, 22, 12, 5.78],
  [-36, 23, -23, 0.48],
];
export const balloons = Array.from({ length: 7 }, (_, i) => [
  -23 + (i - 3) * 2.85,
  27.7 + ((i * 3) % 4) * 1.48,
  31.7 - Math.abs(i - 3) * 1.8,
]);
export const notes = [
  [-3.5, 2.6],
  [-3.5, -2.6],
  [3.5, -2.6],
  [3.5, 2.6],
];
export const colors = [0xff6473, 0xffbb33, 0x24d599, 0x648aff];
export const songs = [
  [0, 1, 2, 3, 0],
  [1, 3, 2, 0, 1],
  [2, 1, 0, 3, 2],
];
export const tones = [392, 494, 587, 784];
export const flowers = [
  [3.5, 8],
  [-15, 5],
  [21, -4],
  [-5, 28],
];
export const gateAt = (i) => (i === isles[2] ? [i.x + 6, i.y, i.z + 4.1] : [i.x + 4.15, i.y, i.z + 5.36]);
export const boxAt = ({ x, y, z }) => [x, y, z - 5.7];
export const seaLimit = 208;
export const ceiling = 40;
const { sin, cos, hypot } = Math;
export const isleAt = (x, z) => isles.find((i) => hypot(i.x - x, i.z - z) < i.r);
export const near = (p, [x, y, z], r) => hypot(x - p.x, y - p.y, z - p.z) < r;
export const onIsle = (p) =>
  isles.find((i) => Math.abs(p.y - i.y) < 0.6 && hypot(i.x - p.x, i.z - p.z) < i.r);
export const padAt = (p) =>
  notes.findIndex(([a, b]) => near(p, [isles[0].x + a, isles[0].y, isles[0].z + b], 1.54));
export const songFor = (data) => songs[(data.songs ?? 0) % songs.length];
export const nextPad = (data) => songFor(data)[data.beat ?? 0];
export const ringStart = (id) => {
  const [x, y, z, yaw] = rings[id];
  return { x: x - 10 * sin(yaw), y: y - 1.2, z: z + 10 * cos(yaw), yaw };
};
export function takeOff(p) {
  p.flying = true;
  p.glide = false;
  p.grounded = false;
  p.vy = 2;
  p.flightHeight = Math.min(ceiling, Math.max(11.8, p.y + 5));
}
export function fold(p) {
  p.flying = false;
  p.vy = Math.min(0, p.vy);
  p.boost = 0;
  p.bank = 0;
}
export function dash(p) {
  if (!p.flying || p.cooldown > 0) return false;
  p.boost = 0.84;
  p.cooldown = 2.4;
  return true;
}
// Check the segment against the aperture. Crossing a plane from either side
// counts once, hovering next to a gate or flying past the rim does not.
export function through(p, prev, [x, y, z, a]) {
  const d = (pos) => (pos.x - x) * sin(a) - (pos.z - z) * cos(a);
  const b = d(prev),
    e = d(p);
  if (!((b < 0 && e >= 0) || (b > 0 && e <= 0))) return false;
  const t = b / (b - e);
  const u = prev.x + (p.x - prev.x) * t - x,
    v = prev.z + (p.z - prev.z) * t - z;
  return hypot(u, v, prev.y + 1.2 + (p.y - prev.y) * t - y) < 3.15;
}
export function skyValid(data) {
  const set = (items, n) =>
    items === undefined ||
    (Array.isArray(items) &&
      items.length <= n &&
      new Set(items).size === items.length &&
      items.every((i) => Number.isInteger(i) && i >= 0 && i < n));
  const count = (i, max) => i === undefined || (Number.isInteger(i) && i >= 0 && i <= max);
  return (
    set(data.rings, rings.length) &&
    set(data.chests, isles.length) &&
    set(data.popped, balloons.length) &&
    count(data.beat, 4) &&
    count(data.songs, 9999) &&
    count(data.rounds, 9999) &&
    count(data.loops, 9999) &&
    (data.night === undefined || typeof data.night === 'boolean') &&
    (data.bolt === undefined ||
      (Array.isArray(data.bolt) &&
        data.bolt.length === 3 &&
        data.bolt.every((n) => Number.isFinite(n) && Math.abs(n) < 80)))
  );
}
export function skyAction(data, p) {
  if (!p.grounded || p.flying) return;
  const chest = isles.findIndex((i, id) => !(data.chests ?? []).includes(id) && near(p, boxAt(i), 2.85));
  if (chest >= 0) return { kind: 'chest', id: chest, title: 'Open' };
  const island = onIsle(p);
  if (island && near(p, gateAt(island), 1.9)) return { kind: 'portal', title: 'Travel' };
  if (island === isles[2] && data.popped?.length === balloons.length)
    return { kind: 'refill', title: 'Replay' };
}
export function skyApply(data, action, p) {
  const { kind, id } = action;
  if (kind === 'ring' && p.flying && Number.isInteger(id) && rings[id] && !data.rings?.includes(id)) {
    const prev = action.prev;
    if (
      !prev ||
      ![prev.x, prev.y, prev.z].every(Number.isFinite) ||
      !near(p, [prev.x, prev.y, prev.z], 0.75) ||
      !through(p, prev, rings[id])
    )
      return;
    return { ...data, rings: [...(data.rings ?? []), id] };
  }
  if (
    kind === 'chest' &&
    Number.isInteger(id) &&
    isles[id] &&
    p.grounded &&
    !p.flying &&
    near(p, boxAt(isles[id]), 3) &&
    !data.chests?.includes(id)
  )
    return { ...data, chests: [...(data.chests ?? []), id] };
  if (
    kind === 'note' &&
    p.grounded &&
    !p.flying &&
    padAt(p) === id &&
    id === nextPad(data) &&
    action.beat === (data.beat ?? 0) &&
    action.songs === (data.songs ?? 0)
  ) {
    const beat = (data.beat ?? 0) + 1;
    return beat === 5 ? { ...data, beat: 0, songs: ((data.songs ?? 0) + 1) % 10000 } : { ...data, beat };
  }
  if (
    kind === 'pop' &&
    Number.isInteger(id) &&
    balloons[id] &&
    !data.popped?.includes(id) &&
    near(p, balloons[id], 27)
  ) {
    return { ...data, popped: [...(data.popped ?? []), id], bolt: [p.x, p.y + 1.3, p.z] };
  }
  if (kind === 'refill' && data.popped?.length === balloons.length && onIsle(p) === isles[2])
    return { ...data, popped: [], rounds: ((data.rounds ?? 0) + 1) % 10000 };
  if (kind === 'restartRings' && data.rings?.length === rings.length)
    return { ...data, rings: [], loops: ((data.loops ?? 0) + 1) % 10000 };
}
