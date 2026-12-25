import * as THREE from 'three';
import { createGround, createScatter, makeGrass, makeTree, noiseTexture } from '/home/games/online/shared/gfx.js';
const cpu = () => process.cpuUsage().user / 1000;
let t = cpu(); noiseTexture(); console.log('noise', (cpu() - t).toFixed(0), 'ms cpu');
const scene = new THREE.Scene();
const ground = createGround({ sandHeight: [0, 0.6] });
const height = (x, z) => 1 + Math.sin(x * 0.1) * Math.cos(z * 0.1);
for (const [name, g] of [['plain', null], ['ground', ground], ['plain', null], ['ground', ground]]) {
  t = cpu();
  createScatter(scene, { geometry: makeGrass(), ground: g, push: true, count: 30000, area: [-50, -50, 50, 50], height });
  console.log(name, (cpu() - t).toFixed(0), 'ms cpu');
}
t = cpu(); for (let i = 0; i < 6; i++) makeTree({ seed: i }); console.log('6 trees', (cpu() - t).toFixed(0), 'ms cpu');
