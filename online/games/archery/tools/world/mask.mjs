// Ground mask, one picture per map: red bare earth, green contact shade, blue paving. The ground material and the grass read it.
import { createRequire } from 'node:module';
const sharp = createRequire(import.meta.url)('sharp');

/** @param {{x:number,z:number,size:number,pixels?:number}} area centre and width in metres */
export function createMask({ x, z, size, pixels = 1024 }) {
  const data = new Float32Array(pixels * pixels * 3), scale = pixels / size, X0 = x - size / 2, Z0 = z - size / 2;
  const each = (x0, z0, x1, z1, fn) => {
    const a = Math.max(0, Math.floor((x0 - X0) * scale)), b = Math.min(pixels - 1, Math.ceil((x1 - X0) * scale)), c = Math.max(0, Math.floor((z0 - Z0) * scale)), d = Math.min(pixels - 1, Math.ceil((z1 - Z0) * scale));
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) fn((j * pixels + i) * 3, X0 + (i + 0.5) / scale, Z0 + (j + 0.5) / scale);
  };
  const m = {
    data,
    /** A trodden way through points, soft at the edges. */
    way(points, half = 0.45, soft = 1.15) {
      const list = [];
      for (let j = 0; j < points.length - 1; j++) {
        const [ax, az] = j ? [(points[j][0] + points[j - 1][0]) / 2, (points[j][1] + points[j - 1][1]) / 2] : points[0], [bx, bz] = points[j], [cx, cz] = j < points.length - 2 ? [(points[j][0] + points[j + 1][0]) / 2, (points[j][1] + points[j + 1][1]) / 2] : points[points.length - 1];
        for (let k = 0; k < 24; k++) { const t = k / 24, u = 1 - t; list.push([u * u * ax + 2 * u * t * bx + t * t * cx, u * u * az + 2 * u * t * bz + t * t * cz]); }
      }
      list.push(points[points.length - 1]);
      const r = half + soft;
      for (let k = 0; k < list.length - 1; k++) {
        const [ax, az] = list[k], [bx, bz] = list[k + 1], dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1;
        each(Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r, (i, px, pz) => {
          const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l)), d = Math.hypot(px - ax - dx * t, pz - az - dz * t);
          data[i] = Math.max(data[i], Math.min(1, (r - d) / soft));
        });
      }
      return m;
    },
    /** Worn or burnt spot. */
    spot(px, pz, r, bare, burnt = 0) {
      each(px - r * 1.4, pz - r * 1.4, px + r * 1.4, pz + r * 1.4, (i, ax, az) => {
        const d = Math.hypot(ax - px, az - pz) / (r * 1.35);
        if (d < 1) data[i] = Math.min(1, data[i] + bare * (1 - d * d)), (data[i + 1] = Math.max(data[i + 1], burnt * (1 - d * d)));
      });
      return m;
    },
    /** Shade along the foot of a wall. */
    foot(s, strength = 0.8, reach = 1.1) {
      const b = s.type === 'cyl' ? { x0: s.x - s.r, x1: s.x + s.r, z0: s.z - s.r, z1: s.z + s.r } : s;
      each(b.x0 - reach, b.z0 - reach, b.x1 + reach, b.z1 + reach, (i, ax, az) => {
        const d = s.type === 'cyl' ? Math.max(0, Math.hypot(ax - s.x, az - s.z) - s.r) : Math.hypot(Math.max(s.x0 - ax, 0, ax - s.x1), Math.max(s.z0 - az, 0, az - s.z1)), k = 1 - d / reach;
        if (k > 0) data[i + 1] = Math.max(data[i + 1], strength * k * k);
      });
      return m;
    },
    /** Stone floor: a circle with a wobbling edge, or any function returning metres inside (negative outside). */
    paved(px, pz, r, wobble = 0.12, seed = 1) {
      const edge = (a) => r * (1 + wobble * (0.5 * Math.sin(a * 3 + seed * 1.7) + 0.32 * Math.sin(a * 7 + seed * 2.9) + 0.18 * Math.sin(a * 13 + seed)));
      each(px - r * 1.2, pz - r * 1.2, px + r * 1.2, pz + r * 1.2, (i, ax, az) => {
        const k = (edge(Math.atan2(az - pz, ax - px)) - Math.hypot(ax - px, az - pz)) * 5 + 0.5;
        if (k > 0) data[i + 2] = Math.max(data[i + 2], Math.min(1, k));
      });
      return m;
    },
    region(fn, soft = 0.2) {
      each(X0, Z0, X0 + size, Z0 + size, (i, ax, az) => { const k = fn(ax, az) / soft + 0.5; if (k > 0) data[i + 2] = Math.max(data[i + 2], Math.min(1, k)); });
      return m;
    },
    at(px, pz, c) {
      const i = Math.floor((px - X0) * scale), j = Math.floor((pz - Z0) * scale);
      return i < 0 || j < 0 || i >= pixels || j >= pixels ? 0 : data[(j * pixels + i) * 3 + c];
    },
    async save(file, quality = 82) {
      const raw = Buffer.alloc(pixels * pixels * 3);
      for (let i = 0; i < raw.length; i++) raw[i] = Math.round(Math.max(0, Math.min(1, data[i])) * 255);
      await sharp(raw, { raw: { width: pixels, height: pixels, channels: 3 } }).webp({ quality, smartSubsample: true }).toFile(file);
    },
  };
  return m;
}
