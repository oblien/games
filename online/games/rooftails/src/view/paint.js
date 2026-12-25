// The one texture of the game, painted by code: overlapping brush strokes with bristles, their slopes, and soft blotches.
// R = stroke tone, G B = slope of the paint relief, A = large soft noise. Tiles in both directions. Pure data, runs in Node.
export function paintPixels(size = 512, seed = 7) {
  let a = (seed * 2654435761) >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const n = size * size, m = size - 1, tone = new Float32Array(n).fill(0.5), soft = new Float32Array(n);
  // Blotches: value noise, five octaves
  for (let period = 4, gain = 1; period <= 128; period *= 2, gain *= 0.55) {
    const grid = Float32Array.from({ length: period * period }, rnd);
    for (let y = 0; y < size; y++) {
      const gy = (y / size) * period, y0 = gy | 0, ty = gy - y0, sy = ty * ty * (3 - 2 * ty), r0 = y0 * period, r1 = ((y0 + 1) % period) * period;
      for (let x = 0; x < size; x++) {
        const gx = (x / size) * period, x0 = gx | 0, tx = gx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % period;
        const p = grid[r0 + x0] + (grid[r0 + x1] - grid[r0 + x0]) * sx, q = grid[r1 + x0] + (grid[r1 + x1] - grid[r1 + x0]) * sx;
        soft[y * size + x] += (p + (q - p) * sy) * gain;
      }
    }
  }
  const stretch = (d) => {
    let lo = Infinity, hi = -Infinity;
    for (const v of d) {
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    for (let i = 0; i < d.length; i++) d[i] = (d[i] - lo) / (hi - lo || 1);
  };
  stretch(soft);
  // Strokes: mostly along x, long and thin, each with its own tone and bristle marks
  const strokes = Math.round((size * size) / 84);
  for (let s = 0; s < strokes; s++) {
    const cx = rnd() * size, cy = rnd() * size, turn = (rnd() - 0.5) * 1.15 + (rnd() < 0.16 ? 1.4 : 0), long = 22 + rnd() * 62, wide = 3 + rnd() * 8, value = 0.5 + (rnd() - 0.5) * 0.8, cover = 0.3 + rnd() * 0.45, bend = (rnd() - 0.5) * 0.012;
    const hairs = Array.from({ length: Math.ceil(wide) + 2 }, () => (rnd() - 0.5) * 0.34);
    for (let u = 0; u < long; u += 0.8) {
      const t = turn + bend * u, c = Math.cos(t), e = Math.sin(t), end = Math.min(1, Math.min(u, long - u) / 6), dry = 1 - (u / long) * 0.45;
      for (let v = 0; v < wide; v += 0.8) {
        const x = (cx + c * u - e * v) & m, y = (cy + e * u + c * v) & m, i = y * size + x, edge = Math.min(1, Math.min(v + 0.6, wide - v) / 1.6), k = cover * end * edge * dry;
        tone[i] += (value + hairs[v | 0] - tone[i]) * k;
      }
    }
  }
  stretch(tone);
  const out = new Uint8Array(n * 4), at = (x, y) => tone[(y & m) * size + (x & m)] * 0.8 + soft[(y & m) * size + (x & m)] * 0.5, byte = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      out[i * 4] = byte(tone[i] * 255);
      out[i * 4 + 1] = byte(127.5 + (at(x + 1, y) - at(x - 1, y)) * 330);
      out[i * 4 + 2] = byte(127.5 + (at(x, y + 1) - at(x, y - 1)) * 330);
      out[i * 4 + 3] = byte(soft[i] * 255);
    }
  return out;
}
