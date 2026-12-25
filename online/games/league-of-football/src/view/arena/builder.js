// Collects quads with texture, baked light and colour into one buffer. Pure arrays, so tests can count triangles without WebGL. Owner: arena.

/** Rows of assets/arena/trim.webp in pixels [top, height], painted by art/blender/arena/bake-atlas.mjs. 1024 px along = 9.2 m. */
export const SHEET = { w: 1024, h: 1280, metres: 9.2 };
export const TRIM = { barrier: [1, 110], facade: [117, 298], step: [421, 58], gold: [485, 38], stone: [529, 138], pylon: [673, 222], coffer: [901, 118], people: [1026, 226], dark: [28, 4] };

/** @param {(x:number,y:number,z:number,nx:number,ny:number,nz:number)=>[number,number,number]} light baked light of a point */
export function createBuilder(light = () => [1, 1, 1]) {
  const pos = [], uv = [], col = [], nor = [], idx = [];
  const api = {
    pos, uv, col, nor, idx,
    get triangles() { return idx.length / 3; },
    /** Any quad a b c d (counter-clockwise from outside), uv per corner in pixels of the sheet, tint multiplies the light. */
    face(p, t, tint = null) {
      const n = normal(p[0], p[1], p[2]) ?? normal(p[0], p[2], p[3] ?? p[1]) ?? [0, 1, 0], base = pos.length / 3;
      for (let i = 0; i < p.length; i++) {
        const [x, y, z] = p[i], l = light(x, y, z, n[0], n[1], n[2]);
        pos.push(x, y, z); nor.push(n[0], n[1], n[2]); uv.push(t[i][0] / SHEET.w, 1 - t[i][1] / SHEET.h);
        for (let k = 0; k < 3; k++) col.push(l[k] * (tint ? (tint[i]?.[k] ?? tint[k]) : 1));
      }
      for (let i = 2; i < p.length; i++) idx.push(base, base + i - 1, base + i);
      return api;
    },
    /** Upright or sloped strip from a..b (bottom edge) to c..d (top edge above b, a) with a row of the sheet. u0, u1 in metres along. */
    strip(a, b, c, d, row, u0, u1, tint, v0 = 0, v1 = 1) {
      const [top, h] = TRIM[row], k = SHEET.w / SHEET.metres, y0 = top + h * (1 - v0), y1 = top + h * (1 - v1);
      return api.face([a, b, c, d], [[u0 * k, y0], [u1 * k, y0], [u1 * k, y1], [u0 * k, y1]], tint);
    },
    /** Box with a sheet row on every side. skip: string of faces to leave out: t b n s e w */
    box(x, y, z, w, h, d, row = 'stone', { skip = 'b', yaw = 0, top = 'gold', tint = null, taper = 1 } = {}) {
      const c = Math.cos(yaw), s = Math.sin(yaw), at = (px, py, pz) => { const q = py > 0.5 ? taper : 1, X = px * w * 0.5 * q, Z = pz * d * 0.5 * q; return [x + X * c + Z * s, y + py * h, z - X * s + Z * c]; };
      const side = (ax, az, bx, bz, len) => api.strip(at(ax, 0, az), at(bx, 0, bz), at(bx, 1, bz), at(ax, 1, az), row, 0, len, tint);
      if (!skip.includes('s')) side(-1, 1, 1, 1, w);
      if (!skip.includes('e')) side(1, 1, 1, -1, d);
      if (!skip.includes('n')) side(1, -1, -1, -1, w);
      if (!skip.includes('w')) side(-1, -1, -1, 1, d);
      if (!skip.includes('t')) api.strip(at(-1, 1, 1), at(1, 1, 1), at(1, 1, -1), at(-1, 1, -1), top, 0, w, tint);
      if (!skip.includes('b')) api.strip(at(-1, 0, -1), at(1, 0, -1), at(1, 0, 1), at(-1, 0, 1), 'coffer', 0, w, tint);
      return api;
    },
    /** Ready for BufferGeometry. */
    arrays() {
      const n = pos.length / 3;
      return { position: new Float32Array(pos), normal: new Float32Array(nor), uv: new Float32Array(uv), color: new Float32Array(col), index: n > 65535 ? new Uint32Array(idx) : new Uint16Array(idx) };
    },
  };
  return api;
}
function normal(a, b, c) {
  const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2];
  const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2, l = Math.hypot(x, y, z);
  return l < 1e-9 ? null : [x / l, y / l, z / l];
}
