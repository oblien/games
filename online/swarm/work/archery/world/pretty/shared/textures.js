// OWNER: architect. Procedural canvas texture helper (no downloaded assets).
import THREE from './three.js';
import {
  ANISO
} from './gfx.js';
export function canvasTex(size, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.max(8, ANISO);
  t.repeat.set(rx, ry);
  return t;
}
export function texFor(src, rx, ry) {
  const t = src.clone();
  t.needsUpdate = true;
  t.repeat.set(rx, ry);
  return t;
}
// Seeded LCG for repeatable procedural dressing
export function makeRng(seed) {
  let rs = seed;
  return () => (rs = (rs * 16807) % 2147483647) / 2147483647;
}