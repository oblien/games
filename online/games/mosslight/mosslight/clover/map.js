// Clover Bay uses metres. North is -Z. The physics, roads and map share these samples.

export const waterLevel = 0;
export const roadWidth = 9.6;

const { sin, cos, exp, sqrt } = Math;
function ramp(t) {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
}

// Positive distances run inland. A band of gently sloping sand rings the island.
export function shore(x, z) {
  const d = sqrt(x * x + z * z * 1.058);
  return (
    112 -
    d +
    4.7 * sin(x * 0.083 + z * 0.031) * cos(z * 0.072) +
    3.1 * cos(z * 0.143 - x * 0.042) +
    1.4 * sin(x * 0.157 + z * 0.124) +
    0.68 * sin(x * 0.234 - z * 0.196) -
    11 * exp(-((x - 99) ** 2 + (z - 11) ** 2) / 800) -
    8 * exp(-((x + 24) ** 2 + (z - 105) ** 2) / 410)
  );
}

export function driveable(x, z) {
  return shore(x, z) > 1.9;
}

export function height(x, z) {
  const s = shore(x, z);
  if (s < 0) return s * 0.15;
  const knolls =
    0.62 * sin(0.081 * x + 0.02 * z) * cos(0.105 * z) +
    0.38 * sin(x * 0.134 - z * 0.076) +
    0.26 * cos(z * 0.158 + x * 0.072);
  const fields =
    1.8 * exp(-((x + 52) ** 2 + (z - 9) ** 2) / 800) + 1.5 * exp(-((x - 39) ** 2 + (z - 19) ** 2) / 600);
  const ridge =
    6.6 * ramp((-z - 11) / 52) +
    6.8 * exp(-((x - 3) ** 2 / 560 + (z + 48) ** 2 / 240)) +
    2.8 * exp(-((x + 40) ** 2 / 530 + (z + 67) ** 2 / 320));
  return 2.4 * (1 - exp(-s / 14)) + ramp((s - 5) / 26) * (knolls + fields + ridge);
}

function curve(knots, closed = true) {
  const n = knots.length;
  const at = (i) => knots[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  const result = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const count = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.85);
    for (let j = 0; j < count; j++) {
      const t = j / count,
        u = 1 - t;
      const coord = (k) =>
        b[k] + t * t * (1 + 2 * u) * (c[k] - b[k]) + 0.5 * u * t * (u * (c[k] - a[k]) - t * (d[k] - b[k]));
      result.push({ x: coord(0), z: coord(1) });
    }
  }
  if (!closed) result.push({ x: knots[n - 1][0], z: knots[n - 1][1] });
  if (!closed) return result;
  // Ease the apexes without moving the starting grid. Resample uniformly so
  // driving opponents follow the same target speed on every bend.
  const path = result.map(({ x, z }, i) => {
    if (i === 0 || (knots[0][1] === 60 && x === 0 && z < 64)) return { x, z };
    const point = { x: 0, z: 0 };
    for (let k = -5; k <= 5; k++) {
      const v = result[(i + k + result.length) % result.length];
      point.x += v.x / 11;
      point.z += v.z / 11;
    }
    return point;
  });
  path.push(path[0]);
  const lengths = [0];
  for (let i = 1; i < path.length; i++)
    lengths.push(lengths[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].z - path[i - 1].z));
  const length = lengths[lengths.length - 1],
    count = Math.ceil(length / 1.9);
  let edge = 1;
  return Array.from({ length: count }, (_, i) => {
    const s = (i * length) / count;
    while (lengths[edge] < s) edge++;
    const t = (s - lengths[edge - 1]) / (lengths[edge] - lengths[edge - 1]);
    const a = path[edge - 1],
      b = path[edge];
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
  });
}
const main = [
  [0, 60],
  [0, 42],
  [0, 23],
  [0, 9],
];
export const circuits = [
  {
    name: 'Orchard Run',
    points: curve([
      ...main,
      [-5, -4],
      [-25, -15],
      [-46, -32],
      [-67, -33],
      [-83, -13],
      [-81, 7],
      [-65, 23],
      [-64, 45],
      [-42, 65],
      [-24, 81],
      [-7, 78],
      [0, 68],
    ]),
  },
  {
    name: 'Sunfish Coast',
    points: curve([
      ...main,
      [5, -4],
      [25, -15],
      [52, -35],
      [73, -26],
      [80, -4],
      [75, 20],
      [60, 35],
      [57, 54],
      [39, 72],
      [20, 83],
      [5, 76],
      [0, 68],
    ]),
  },
  {
    name: 'Snowdrop Pass',
    points: curve([
      [0, -9],
      [-25, -15],
      [-46, -32],
      [-57, -52],
      [-33, -73],
      [-5, -83],
      [24, -70],
      [47, -61],
      [52, -35],
      [25, -15],
    ]),
  },
];
// Loop closure is explicit here. Circuits omit it for the lap and waypoint logic.
export const roads = [
  ...circuits.map(({ points }) => [...points, points[0]]),
  curve(
    [
      [-65, 23],
      [-43, 13],
      [-21, 17],
      [0, 9],
      [22, 14],
      [41, 28],
      [60, 35],
    ],
    false,
  ),
  curve(
    [
      [-42, 65],
      [-28, 42],
      [-31, 25],
      [-34, 12],
      [-25, -15],
    ],
    false,
  ),
  curve(
    [
      [39, 72],
      [31, 51],
      [41, 28],
      [39, 7],
      [25, -15],
    ],
    false,
  ),
];

// Cache only the segments capable of being nearest in each 10 m cell.
// The distance to a segment changes by at most the distance travelled.
const links = roads.flatMap((line) =>
  line.slice(1).map(({ x, z }, i) => {
    const a = line[i],
      dx = x - a.x,
      dz = z - a.z;
    return { x: a.x, z: a.z, dx, dz, inv: 1 / (dx * dx + dz * dz) };
  }),
);

function squared(x, z, link) {
  x -= link.x;
  z -= link.z;
  const t = Math.max(0, Math.min(1, (x * link.dx + z * link.dz) * link.inv));
  return (x - t * link.dx) ** 2 + (z - t * link.dz) ** 2;
}
const cells = [];
export function roadDistance(x, z) {
  const i = Math.floor(x / 10) + 13,
    j = Math.floor(z / 10) + 13;
  let candidates = links;
  if (i >= 0 && i < 26 && j >= 0 && j < 26) {
    const key = i + j * 26;
    if (!cells[key]) {
      const cx = i * 10 - 125,
        cz = j * 10 - 125;
      let min = Infinity;
      for (const l of links) min = Math.min(min, squared(cx, cz, l));
      const limit = (sqrt(min) + Math.SQRT2 * 10) ** 2;
      cells[key] = links.filter((l) => squared(cx, cz, l) <= limit);
    }
    candidates = cells[key];
  }
  let best = Infinity;
  for (const l of candidates) best = Math.min(best, squared(x, z, l));
  return sqrt(best);
}
