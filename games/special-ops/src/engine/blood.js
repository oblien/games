// blood.js: the blood decals' picture, made here once and shared by fx.js (spatter, drops and pools on the map) and
// soldier.js (wounds on the bodies). Four cells of 256 px in a 512 px square:
//   0, 1  a spatter thrown toward +u (on a wall behind a hit; the streaks run on along the bullet's way)
//   2     drops (a drip, the scatter under a hit)
//   3     a pool (under the fallen; a soaked patch on clothes)
// Colour in sRGB (a deep red, darkest where the blood is thickest), coverage in alpha.
//
// Exported API
//   bloodTexture() -> THREE.DataTexture   the same texture for every caller (never disposed: it lives with the page)
//   BLOOD_CELL_UV(cell) -> [u0, v0]       the corner of a cell; each cell is 0.5 x 0.5 of the texture

import { THREE } from '../three.js';

const PI = Math.PI;
const N = 512;
const C = 256;
let shared = null;

export const BLOOD_CELL_UV = (cell) => [(cell & 1) * 0.5, (cell >> 1) * 0.5];

export function bloodTexture() {
  if (shared) return shared;
  const cov = new Float32Array(N * N);
  const den = new Float32Array(N * N);
  let s = 0x51ed27;
  const r = () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
  // an ellipse of coverage with an edge a pixel soft, long axis along a; stays inside its cell (coordinates in a
  // 128 px cell, drawn at twice that)
  const blob = (cell, cx, cy, rx, ry, a, d) => {
    cx *= 2; cy *= 2; rx *= 2; ry *= 2;
    const ox = (cell & 1) * C;
    const oy = (cell >> 1) * C;
    const c = Math.cos(a);
    const sn = Math.sin(a);
    const R = Math.max(rx, ry) + 2;
    const x0 = Math.max(3, Math.floor(cx - R));
    const x1 = Math.min(C - 4, Math.ceil(cx + R));
    const y0 = Math.max(3, Math.floor(cy - R));
    const y1 = Math.min(C - 4, Math.ceil(cy + R));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const u = (dx * c + dy * sn) / rx;
        const v = (-dx * sn + dy * c) / ry;
        const q = Math.sqrt(u * u + v * v);
        const edge = (1 - q) * Math.min(rx, ry);
        const k = edge >= 1 ? 1 : edge <= -1 ? 0 : (edge + 1) / 2;
        const i = (oy + y) * N + ox + x;
        if (k > cov[i]) cov[i] = k;
        if (k > 0) den[i] = Math.max(den[i], d * Math.max(0, 1 - q));
      }
    }
  };
  // 0, 1: spatter
  for (let cell = 0; cell < 2; cell++) {
    const cx = 40 + r() * 8;
    const cy = 60 + r() * 8;
    for (let i = 0; i < 6; i++) blob(cell, cx + (r() - 0.3) * 14, cy + (r() - 0.5) * 14, 7 + r() * 9, 6 + r() * 7, r() * PI, 0.85);
    const streaks = 14 + ((r() * 8) | 0);
    for (let i = 0; i < streaks; i++) {
      const a = (r() - 0.5) * 1.5;
      const d = 14 + r() * 52;
      const len = 3 + r() * 10;
      const wid = 1.1 + r() * 2.2;
      blob(cell, cx + Math.cos(a) * d, cy + Math.sin(a) * d, len, wid, a, 0.35);
      blob(cell, cx + Math.cos(a) * (d + len), cy + Math.sin(a) * (d + len), wid * 1.35, wid * 1.35, 0, 0.45);
    }
    for (let i = 0; i < 60; i++) {
      const a = (r() - 0.5) * 2.3;
      const d = 8 + r() * 66;
      const rr = 0.7 + r() * 2.1;
      blob(cell, cx + Math.cos(a) * d, cy + Math.sin(a) * d, rr, rr, 0, 0.25);
    }
    // runs: a few drops that slid down the wall, toward +v (fx.js turns a wall's decal so that +v is down)
    for (let i = 0; i < 4; i++) {
      const x = cx + (r() - 0.4) * 20;
      const len = 8 + r() * 22;
      blob(cell, x, cy + 8 + len / 2, 1.1 + r() * 0.8, len / 2, 0, 0.55);
      blob(cell, x, cy + 8 + len, 1.8, 2.2, 0, 0.7);
    }
  }
  // 2: drops
  for (let i = 0; i < 18; i++) {
    const a = r() * PI * 2;
    const d = Math.sqrt(r()) * 42;
    const rr = 2 + r() * 5.5;
    blob(2, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, rr * (1 + r() * 0.3), rr, r() * PI, 0.7);
    if (r() < 0.6) blob(2, 64 + Math.cos(a) * (d + rr + 2), 64 + Math.sin(a) * (d + rr + 2), 1 + r(), 1 + r(), 0, 0.25);
  }
  // 3: a pool, thick in the middle with a lobed edge and a few satellites
  for (let i = 0; i < 9; i++) {
    const a = r() * PI * 2;
    const d = r() * 18;
    blob(3, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 15 + r() * 17, 12 + r() * 15, r() * PI, 1);
  }
  for (let i = 0; i < 14; i++) {
    const a = r() * PI * 2;
    const d = 30 + r() * 20;
    const rr = 1.5 + r() * 3.4;
    blob(3, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, rr, rr, 0, 0.45);
  }
  const data = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) {
    const k = Math.min(1, den[i]);
    data[i * 4] = Math.round(118 - 66 * k);
    data[i * 4 + 1] = Math.round(10 - 7 * k);
    data[i * 4 + 2] = Math.round(9 - 6 * k);
    data[i * 4 + 3] = Math.round(255 * cov[i] * (0.8 + 0.2 * k));
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  shared = tex;
  return tex;
}
