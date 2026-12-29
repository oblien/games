import { circuits, height } from './map.js';
import { enamel, skinOK } from './garage.js';
import { clamp } from '../island.js';
const { hypot, cos, sin, atan2, abs, min, max } = Math;
export const delta = (a, b) => atan2(sin(b - a), cos(b - a));
export const dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
export const lerp = (a, b, t) => a + (b - a) * t;
export const paint = (n) => '#' + n.toString(16).padStart(6, '0');
export const clock = (s) =>
  Math.floor(Math.round(s * 100) / 6000) +
  ':' +
  ((Math.round(s * 100) % 6000) / 100).toFixed(2).padStart(5, '0');
export const ordinal = (n) => n + (['', 'st', 'nd', 'rd'][n] || 'th');
export const keyFor = (course, laps, pro) => course + '-' + laps + '-' + Number(pro);

// Positive yaw is a right turn, as on Mosslight. Preserve the exact layout
// of the three Clover Bay circuits and project onto their actual polylines.
function makeTrack({ name, points }) {
  const count = points.length;
  let total = 0;
  const edges = points.map((a, i) => {
    const b = points[(i + 1) % count],
      p = points[(i + count - 1) % count];
    const start = total,
      dx = b.x - a.x,
      dz = b.z - a.z,
      length = hypot(dx, dz);
    total += length;
    return { start, dx, dz, length, x: a.x, z: a.z, yaw: atan2(b.x - p.x, p.z - b.z) };
  });
  const spacing = total / 10;
  function index(m) {
    let i = Math.min(count - 1, Math.floor((count * m) / total));
    while (i > 0 && edges[i].start > m) i--;
    while (i < count - 1 && edges[i + 1].start <= m) i++;
    return i;
  }
  function at(m, lane = 0) {
    m = ((m % total) + total) % total;
    const i = index(m),
      a = edges[i],
      b = edges[(i + 1) % count];
    const k = (m - a.start) / a.length;
    const yaw = a.yaw + delta(a.yaw, b.yaw) * k;
    return { x: a.x + a.dx * k + lane * cos(yaw), z: a.z + a.dz * k + lane * sin(yaw), yaw };
  }
  // An ordered gate sequence bounds the search. Shortcuts don't earn credit
  // for a different stretch of road passing close to a junction.
  function project(p, from = 0, to = total) {
    let best = Infinity,
      m = from;
    const end = index(to);
    for (let i = index(from); i <= end; i++) {
      const e = edges[i],
        x = p.x - e.x,
        z = p.z - e.z;
      const t = clamp(
        (x * e.dx + z * e.dz) / e.length,
        max(0, from - e.start),
        min(e.length, to - e.start),
      );
      const d = (x - (e.dx * t) / e.length) ** 2 + (z - (e.dz * t) / e.length) ** 2;
      if (d < best) {
        best = d;
        m = e.start + t;
      }
    }
    return { m, error: best };
  }
  const gates = Array.from({ length: 10 }, (_, i) => at((i + 1) * spacing));
  return { name, total, spacing, points, at, project, gates };
}
export const tracks = circuits.map(makeTrack);
export const stamps = tracks.flatMap((line, j) =>
  [0.16, 0.38, 0.61, 0.83].map((k, i) => ({
    ...line.at(line.total * (j === 1 && i === 0 ? 0.235 : k), (i % 2 === 0 ? 1 : -1) * 3.05),
    id: j * 4 + i,
  })),
);
export const quay = { x: 97.8, z: 7.6 };
// Turn parked vehicles inland so the first few metres clear the quay.
export const dock = { x: 96.88, z: 11.18, yaw: -2.04 };
export const destinations = [
  { name: 'Old Town', x: 0, z: 60, yaw: 0 },
  { name: 'Clover Mill', x: -31, z: 25, yaw: -0.21 },
  { name: 'Snowdrop Pass', x: -5, z: -83, yaw: 1.75 },
  { name: 'Marina', x: 80, z: 0, yaw: Math.PI },
  { name: 'Lantern Point', x: 39, z: 72, yaw: -2.1 },
];
export const deliveries = [
  {
    name: 'Pie express',
    detail: 'Take a warm pie from the market to the mill.',
    stops: [
      { x: -4.7, z: 47, name: 'Pick up the pie' },
      { x: -35.2, z: 27, name: 'Clover Mill' },
    ],
  },
  {
    name: 'Duck taxi',
    detail: 'Pick up three ducklings and take them to the lighthouse.',
    stops: [
      { x: 83.1, z: 5, name: 'Find the ducklings' },
      { x: 61.5, z: 38, name: 'Pick up a friend' },
      { x: 53.4, z: 62, name: 'One more duck' },
      { x: 60, z: 70, name: 'Lantern Point' },
    ],
  },
  {
    name: 'Sky mail',
    detail: 'Ride a dragon through the rings above Snowdrop.',
    flight: true,
    stops: [
      { x: 0, z: 32, y: 14, name: 'Market rooftops' },
      { x: 0, z: 3, y: 15, name: 'The crossroads' },
      { x: 0, z: -24, y: 18, name: 'Pine valley' },
      { x: 0, z: -51, y: 28, name: 'Summit beacon' },
      { x: 0, z: -77, y: 27, name: 'Snowdrop Lodge' },
    ],
  },
];
export const ramps = [
  { x: -28, z: 42, yaw: -0.24 },
  { x: 39, z: 7, yaw: -0.34 },
];
// A handful of nearby objects per cell instead of a full island sweep for
// each suspension/contact query. Models are identical across graphics tiers.
export function barriers(objects) {
  const cells = new Map(),
    address = (x, z) => Math.floor(x / 10) + Math.floor(z / 10) * 64;
  const none = [];
  for (const o of objects) {
    const base = height(o.x, o.z);
    const top =
      base +
      (o.name === 'Lantern Point'
        ? 15
        : o.name === 'Clover Mill'
          ? 11
          : o.r > 1
            ? 8
            : o.name === 'Fir'
              ? 9
              : o.name === 'Orchard'
                ? 6
                : 3);
    const margin = o.r + 3;
    for (let i = Math.floor((o.x - margin) / 10); i <= Math.floor((o.x + margin) / 10); i++)
      for (let j = Math.floor((o.z - margin) / 10); j <= Math.floor((o.z + margin) / 10); j++) {
        const key = i + 64 * j;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push({ ...o, top });
      }
  }
  return (x, z) => cells.get(address(x, z)) ?? none;
}

export const preferencesKey = 'mosslight.clover.1';
export function profile(raw) {
  const o = {
    skin: 1,
    quality: 'auto',
    dusk: false,
    course: 0,
    laps: 1,
    pro: false,
    fps: false,
    dragon: 0,
    found: [],
    done: [],
    wins: [],
    best: {},
    sound: true,
  };
  if (!raw || typeof raw !== 'object') return o;
  if (skinOK(raw.skin)) o.skin = raw.skin;
  if (['auto', 'lite', 'balanced', 'high'].includes(raw.quality)) o.quality = raw.quality;
  for (const k of ['pro', 'dusk', 'fps', 'sound']) if (typeof raw[k] === 'boolean') o[k] = raw[k];
  for (const k of ['course', 'dragon']) if ([0, 1, 2].includes(raw[k])) o[k] = raw[k];
  if (raw.laps === 2) o.laps = 2;
  for (const k of ['found', 'done', 'wins'])
    if (Array.isArray(raw[k]))
      o[k] = [
        ...new Set(raw[k].filter((i) => Number.isInteger(i) && i >= 0 && i < (k === 'found' ? 12 : 3))),
      ];
  if (raw.best)
    for (const [k, v] of Object.entries(raw.best))
      if (/^[012]-[12]-[01]$/.test(k) && Number.isFinite(v) && v > 0 && v < 86400) o.best[k] = v;
  return o;
}
export function readProfile() {
  try {
    return profile(JSON.parse(localStorage.getItem(preferencesKey)));
  } catch {
    return profile();
  }
}
export function saveProfile(o) {
  try {
    localStorage.setItem(preferencesKey, JSON.stringify(o));
    return true;
  } catch {
    return false;
  }
}

// Each autonomous car sends a tiny sample 12 times a second. Only the
// smoothed display pose is delayed, never gate scoring or finish times.
export class Samples {
  frames = [];
  push(f) {
    if (this.frames.length && f.time <= this.frames.at(-1).time) return;
    this.frames.push(f);
    if (this.frames.length > 6) this.frames.shift();
  }
  sample(t) {
    let i = this.frames.length - 1;
    while (i > 0 && this.frames[i].time > t) i--;
    const a = this.frames[i],
      b = this.frames[i + 1];
    if (!b) return a;
    const k = clamp((t - a.time) / (b.time - a.time), 0, 1);
    return {
      ...a,
      x: lerp(a.x, b.x, k),
      z: lerp(a.z, b.z, k),
      yaw: a.yaw + delta(a.yaw, b.yaw) * k,
      speed: lerp(a.speed, b.speed, k),
      steer: lerp(a.steer, b.steer, k),
    };
  }
}
export function traffic(course, skin, now = 0) {
  const race = course !== null;
  const choices = [4, 2, 7, 5].filter((n) => n !== skin % 8);
  return ['Pip', 'Mochi', 'Basil'].map((name, i) => {
    const line = tracks[race ? course : i === 2 ? 1 : i];
    const travel = race ? [0, -4.75, -4.75][i] : [7, 14, 31][i];
    const lane = race ? [1.59, -1.59, 1.59][i] : [-2.15, 1.9, -1.8][i];
    const stream = new Samples();
    const pose = { ...line.at(travel, lane), time: now, speed: 0, steer: 0 };
    stream.push(pose);
    return {
      name,
      skin: choices[i] + [0, 8, 16][i],
      color: enamel[choices[i]],
      line,
      lane,
      offset: lane,
      travel,
      speed: 0,
      stream,
      pose,
      finish: 0,
      reply: 0,
    };
  });
}
