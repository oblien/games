import * as THREE from 'three';
import { createGround, createScatter, makeGrass, noiseTexture } from '/home/games/online/shared/gfx.js';
noiseTexture();
const scene = new THREE.Scene();
const data = new Uint8Array(64 * 64 * 4).fill(0);
for (let y = 0; y < 64; y++) for (let x = 28; x < 36; x++) data[(y * 64 + x) * 4] = 255;
const mask = new THREE.DataTexture(data, 64, 64);
const ground = createGround({ base: '#5f9a3c', accent: '#a8cc58', path: '#c9a26c', mask, maskArea: [-50, -50, 100, 100], sandHeight: [0, 0.6] });
const height = (x, z) => 1 + Math.sin(x * 0.1) * Math.cos(z * 0.1);
for (const g of [null, ground]) {
  const t = performance.now();
  const grass = createScatter(scene, { geometry: makeGrass(), ground: g, push: true, count: 30000, area: [-50, -50, 50, 50], height });
  console.log(g ? 'with ground' : 'plain', grass.count, (performance.now() - t).toFixed(0) + ' ms', 'tiles', grass.group.children.length);
}
const c = new THREE.Color();
console.log('path', ground.colorAt(0, 1, 0, 1, c).getHexString(), 'grass', ground.colorAt(30, 1, 5, 1, c).getHexString(), 'sand', ground.colorAt(30, -0.5, 5, 1, c).getHexString(), 'rock', ground.colorAt(30, 1, 5, 0.3, c).getHexString());
