// Seeded random numbers. Same seed, same game on every device. Never use Math.random in a simulation.

/** Mix any strings and numbers into a 32-bit seed. */
export function hash(...parts) {
  let h = 2166136261;
  for (const part of parts) {
    const s = String(part);
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    h = Math.imul(h ^ (h >>> 13), 1540483477);
  }
  return (h ^ (h >>> 15)) >>> 0;
}

/**
 * const rng = createRng('map-7'); rng(); rng.int(1, 6); rng.pick(list); rng.state // save and restore
 * @param {number|string|{state:number}} seed
 */
export function createRng(seed = 1) {
  let a = typeof seed === 'object' ? seed.state >>> 0 : typeof seed === 'number' ? seed >>> 0 : hash(seed);
  const rng = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  /** float in [min, max) */
  rng.range = (min, max) => min + rng() * (max - min);
  /** whole number from min to max, both included */
  rng.int = (min, max) => min + Math.floor(rng() * (max - min + 1));
  rng.chance = (p) => rng() < p;
  rng.sign = () => (rng() < 0.5 ? -1 : 1);
  rng.pick = (list) => list[Math.floor(rng() * list.length)];
  /** New shuffled array */
  rng.shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  /** rng.weighted([['common', 8], ['rare', 1]]) */
  rng.weighted = (rows) => {
    let left = rng() * rows.reduce((sum, r) => sum + r[1], 0);
    for (const [value, weight] of rows) if ((left -= weight) < 0) return value;
    return rows.at(-1)[0];
  };
  rng.gauss = (mean = 0, deviation = 1) => mean + deviation * Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(6.283185307179586 * rng());
  /** Independent stream, so adding a call in one system does not change another */
  rng.fork = (label) => createRng(hash(a, label));
  Object.defineProperty(rng, 'state', { get: () => a, set: (v) => (a = v >>> 0) });
  return rng;
}

/** Smooth 2D value noise in [0, 1]. */
export function createNoise(seed = 1) {
  const s = typeof seed === 'number' ? seed : hash(seed);
  const at = (x, y) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ s;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ease = (t) => t * t * (3 - 2 * t);
  const noise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = ease(x - ix), fy = ease(y - iy);
    const top = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * fx;
    const bottom = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * fx;
    return top + (bottom - top) * fy;
  };
  /** Several octaves, still in [0, 1] */
  noise.fbm = (x, y, octaves = 4) => {
    let sum = 0, amplitude = 0.5, total = 0;
    for (let i = 0; i < octaves; i++) {
      sum += noise(x, y) * amplitude;
      total += amplitude;
      amplitude /= 2;
      x = x * 2 + 17.3;
      y = y * 2 + 9.7;
    }
    return sum / total;
  };
  return noise;
}
