/** Cloth slots; the shader in fantasy.js gives each its colour. */
export const DYE = 10, DARK = 11, LEATHER = 12, TRIM = 13, SHIRT = 14, TROUSER = 15, STEEL = 16, FLETCH = 17;
export const HIPS = 3, ABDOMEN = 4, TORSO = 5, NECK = 6, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
/** Linear lookup over [key, v0, v1, ...] rows. */
export const table = (rows, k) => {
  const n = rows.length - 1;
  if (k <= rows[0][0]) return rows[0];
  if (k >= rows[n][0]) return rows[n];
  let i = 1; while (k > rows[i][0]) i++;
  const a = rows[i - 1], b = rows[i], t = (k - a[0]) / (b[0] - a[0]);
  return a.map((v, j) => lerp(v, b[j], t));
};

/* ---------- skin weights: [bone, weight, ...] ---------- */
export const spine = y => y < 112 ? [HIPS, 1]
  : y < 135 ? [HIPS, 1 - .7 * ss(112, 135, y), ABDOMEN, .7 * ss(112, 135, y)]
  : y < 160 ? [ABDOMEN, .7 * (1 - ss(135, 156, y)), HIPS, .3 * (1 - ss(135, 148, y)), TORSO, ss(135, 156, y)] : [TORSO, 1];
export const arm = x => {
  const a = Math.abs(x), b = x > 0 ? 8 : 16, up = ss(26, 42, a), low = ss(64, 78, a), fist = ss(111, 121, a);
  return [b, 1 - up, b + 1, up * (1 - low), b + 2, low * (1 - fist), b + 3, fist];
};
export const leg = (side, y) => { const b = side > 0 ? 25 : 27, k = 1 - ss(52, 70, y); return [b, 1 - k, b + 1, k]; };
/** Hangs from the hips and is pushed by the thighs. */
export const skirt = (x, y) => {
  const t = ss(117, 86, y) * .94, l = ss(-13, 13, x), k = ss(70, 34, y) * .8;
  return [HIPS, 1 - t, 25, t * l * (1 - k), 27, t * (1 - l) * (1 - k), l > .5 ? 26 : 28, t * (l > .5 ? l : 1 - l) * k];
};
export const yoke = (x) => { const u = ss(20, 46, Math.abs(x)), b = x > 0 ? 8 : 16; return [TORSO, 1 - .85 * u, b, .4 * u, b + 1, .45 * u]; };
export const pad = side => side > 0 ? [8, .5, 9, .5] : [16, .5, 17, .5];

