// The old coastline opens onto a second island to the north. These coordinates
// are shared by the landscape, collision, map, breath effects and room rules.
const { hypot, abs, min, max, sin, cos } = Math;
export const dragons = [
  {
    name: 'Cinder',
    element: 'Fire',
    skill: 'Flame',
    key: 'fire',
    x: -39,
    body: 0xc9332d,
    back: 0x591e35,
    belly: 0xffb33e,
    wing: 0xff5727,
    tip: 0xffdf8b,
    glow: 0xff6419,
    rune: 'Forge',
  },
  {
    name: 'Skadi',
    element: 'Frost',
    skill: 'Frost',
    key: 'frost',
    x: 0,
    body: 0x1987af,
    back: 0x164477,
    belly: 0xd9fff9,
    wing: 0x60dcf5,
    tip: 0xdfffff,
    glow: 0x66edff,
    rune: 'Spring',
  },
  {
    name: 'Veyra',
    element: 'Storm',
    skill: 'Bolt',
    key: 'storm',
    x: 39,
    body: 0x5d418d,
    back: 0x241d50,
    belly: 0xc290ff,
    wing: 0xaa61e1,
    tip: 0xffdf83,
    glow: 0xc997ff,
    rune: 'Spire',
  },
].map((d) => ({ ...d, z: -249, y: 11 }));
export const shrines = dragons.flatMap((d, i) => [
  { x: d.x, y: 14, z: -276, dragon: i, name: 'Lower ' + d.rune },
  { x: d.x + (i - 1) * 7, y: 21, z: -324, dragon: i, name: 'High ' + d.rune },
]);
export const towerSites = [
  [-16, -300, 4, 23],
  [16, -300, 4, 23],
  [-24, -312, 4.4, 32],
  [24, -312, 4.4, 32],
  [-12, -335, 5, 21],
  [12, -335, 5, 21],
  [0, -347, 7, 32],
  [-65, -277, 4, 26],
  [65, -277, 4, 26],
];
export const dragonCeiling = 76;
export const inNorth = (x, z) => z < -161 && x * x + (z + 280) ** 2 < 113 * 113;
export const onDragon = (p) => Number.isInteger(p?.dragon) && !!dragons[p.dragon];
export const atNest = (p) =>
  !p.flying && p.grounded && !onDragon(p) && p.vehicle < 0
    ? dragons.findIndex((d) => hypot(d.x - p.x, d.z - p.z) < 8.7 && abs(p.y - d.y) < 2.6)
    : -1;
const fall = (t) => {
  t = min(1, max(0, t));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
export function dragonLand(x, z) {
  const a = z + 280,
    r = hypot(x, a);
  if (r > 91) return -3.4;
  const q = abs(x);
  const valley = fall((a - 5) / 12);
  const rise = fall((-a - 6) / 35);
  let h = 9 + rise * 7 + 1.6 * sin(0.2 * x + 0.1 * a) * cos(0.19 * a) + 0.84 * sin(0.33 * x - 0.17 * a);
  h += fall((q - 49) / 17) * (13 + 4 * sin(0.27 * a) + 4 * cos(0.43 * x + 0.23 * a));
  h += fall((-a - 52) / 16) * (11 + 4 * sin(0.29 * x));
  // Carve a lagoon between the two stepped terraces.
  h = mix(h, -3.4, fall((-a - 2) / 11) * fall((a + 38) / 10) * fall((57 - q) / 14));
  h = mix(h, 11, valley * fall((60 - q) / 10));
  for (const d of dragons) {
    const u = x - d.x;
    if (abs(u) < 15) h = mix(h, 11, fall((15 - hypot(u, z - d.z)) / 5));
  }
  for (const s of shrines) {
    if (abs(s.x - x) < 12 && abs(s.z - z) < 12)
      h = mix(h, s.y - 4, fall((12 - hypot(s.x - x, s.z - z)) / 6));
  }
  return mix(-3.4, h, fall((80 + 3 * sin(0.14 * x + 0.11 * a) + 3 * cos(0.21 * a) - r) / 9));
}
export function icePath(data, x, z) {
  if (abs(x) > 3.45 || z > -275 || z < -325) return -10;
  if (z >= -301 ? !data.sigils?.includes(2) : !data.sigils?.includes(3)) return -10;
  const u = (-z - 275) / 50;
  return 10.1 + 7 * u + 1.36 * sin(Math.PI * u);
}
export function nextShrine(data, p) {
  if (!onDragon(p)) return -1;
  const i = p.dragon * 2;
  if (!data.sigils?.includes(i)) return i;
  return data.sigils?.includes(i + 1) ? -1 : i + 1;
}
export function validShrines(data) {
  const ids = data.sigils;
  return (
    ids === undefined ||
    (Array.isArray(ids) &&
      ids.length <= shrines.length &&
      new Set(ids).size === ids.length &&
      ids.every((i) => Number.isInteger(i) && !!shrines[i]))
  );
}
