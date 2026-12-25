// Mowing patterns and emblems of the eight lawn colours, as distance-based pictures. One byte per pixel, no canvas needed.
// Layers 0..7: patterns in the order of LAWN, tileable. Layers 8..15: emblems. y grows down the screen.
import * as THREE from 'three';
import { LAWN } from '../../content.js';

const TAU = Math.PI * 2, { abs, sin, cos, hypot, min, max, atan2, floor } = Math;
const fract = (v) => v - floor(v);
const tri = (v) => abs(fract(v) - 0.5) * 2; // 1 at whole numbers, 0 in between
const band = (v, part) => part / 2 - abs(fract(v) - 0.5); // > 0 inside a stripe that fills `part`

/** Positive inside. x, y in 0..1, both edges match. The unit is one tile. */
export const PATTERNS = {
  dots: (x, y) => max(0.17 - hypot(x - 0.25, y - 0.25), 0.17 - hypot(x - 0.75, y - 0.75), 0.17 - hypot(x - 1.25, y - 0.25), 0.17 - hypot(x - 0.25, y - 1.25)),
  waves: (x, y) => band(y * 2 + 0.16 * sin(x * TAU * 2), 0.46) / 2,
  stripes: (x) => band(x * 2, 0.5) / 2,
  checks: (x, y) => min(abs(fract(x * 2) - 0.5) < 0.5 ? 0.5 - abs(fract(x * 2) - 0.5) : 0, 0.5 - abs(fract(y * 2) - 0.5)) * 0.5 * ((floor(x * 2) + floor(y * 2)) % 2 ? 1 : -1),
  diagonals: (x, y) => band((x + y) * 2, 0.46) / 2.8,
  chevrons: (x, y) => band(y * 2 + tri(x) * 0.8, 0.44) / 2.6,
  zigzag: (x, y) => band(y * 2 + tri(x * 2) * 0.6, 0.36) / 3,
  diamonds: (x, y) => max(0.2 - (abs(x - 0.25) + abs(y - 0.25)), 0.2 - (abs(x - 0.75) + abs(y - 0.75))) * 0.7,
};

const circle = (x, y, cx, cy, r) => r - hypot(x - cx, y - cy);
const box = (x, y, cx, cy, w, h) => min(w - abs(x - cx), h - abs(y - cy));
/** Positive inside. x, y from -0.5 to 0.5, y down. */
export const EMBLEMS = {
  flower(x, y) {
    let d = -1;
    for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU - TAU / 4; d = max(d, circle(x, y, cos(a) * 0.23, sin(a) * 0.23, 0.155)); }
    return min(d, -circle(x, y, 0, 0, 0.1)) > 0 || hypot(x, y) < 0.055 ? max(0.02, min(d, hypot(x, y) - 0.1)) : min(d, hypot(x, y) - 0.1);
  },
  drop(x, y) {
    const body = y < -0.42 ? -1 : y < 0.12 ? 0.255 * ((y + 0.42) / 0.54) ** 0.85 - abs(x) : circle(x, y, 0, 0.12, 0.26);
    return min(body, -circle(x, y, -0.09, 0.16, 0.055));
  },
  sun(x, y) {
    const r = hypot(x, y), a = fract((atan2(y, x) / TAU) * 8 + 0.5) - 0.5;
    return max(0.2 - r, min(0.44 - r, r - 0.25, (0.44 - r) * 0.42 + 0.02 - abs(a) * r * 0.785));
  },
  grapes(x, y) {
    let d = max(box(x, y, 0.01, -0.36, 0.025, 0.08), circle(x, y, 0.12, -0.35, 0.09));
    for (const [cx, cy] of [[-0.21, -0.15], [0, -0.17], [0.21, -0.15], [-0.11, 0.04], [0.11, 0.04], [0, 0.23]]) d = max(d, circle(x, y, cx, cy, 0.105));
    return d;
  },
  heart: (x, y) => max(circle(abs(x), y, 0.145, -0.12, 0.185), min((0.35 - y - abs(x) * 1.28) / 1.62, y + 0.12, 0.3 - abs(x))),
  anchor(x, y) {
    const ring = min(circle(x, y, 0, -0.32, 0.105), hypot(x, y + 0.32) - 0.045), arc = y > 0.04 ? min(circle(x, y, 0, 0.02, 0.36), hypot(x, y - 0.02) - 0.26) : -1;
    const tip = min(0.13 - abs(abs(x) - 0.31) - (y - 0.02) * 0.001 + (y < 0.04 ? -(0.04 - y) * 1.1 : -(y - 0.04) * 2), 0.2 - abs(y - 0.05));
    return max(ring, arc, tip, box(x, y, 0, 0.06, 0.045, 0.3), box(x, y, 0, -0.14, 0.17, 0.042));
  },
  orange(x, y) {
    const r = hypot(x, y), a = abs(fract((atan2(y, x) / TAU) * 6) - 0.5);
    return max(min(0.43 - r, r - 0.36), min(0.31 - r, (0.5 - a) * r * 1.05 - 0.024, r - 0.04));
  },
  cloud: (x, y) => max(circle(x, y, -0.21, 0.07, 0.16), circle(x, y, -0.03, -0.07, 0.2), circle(x, y, 0.2, 0.05, 0.17), box(x, y, 0, 0.13, 0.22, 0.1)),
};

/** All sixteen layers in one array. */
export function bakeMarks(size = 96) {
  const data = new Uint8Array(size * size * 16), soft = 1.1 / size;
  const put = (layer, inside) => {
    let k = layer * size * size;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) data[k++] = max(0, min(1, 0.5 + inside((x + 0.5) / size, (y + 0.5) / size) / (2 * soft))) * 255;
  };
  LAWN.forEach((c, i) => {
    put(i, PATTERNS[c.pattern]);
    put(8 + i, (x, y) => EMBLEMS[c.emblem]((x - 0.5) * 1.06, (y - 0.5) * 1.06));
  });
  return { data, size };
}

/** @returns {THREE.DataArrayTexture} */
export function marksTexture() {
  const { data, size } = bakeMarks(), map = new THREE.DataArrayTexture(data, size, size, 16);
  map.format = THREE.RedFormat;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}
