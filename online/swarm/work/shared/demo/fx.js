// All particle presets on a labelled grid.
import * as THREE from 'three';
import { createWorld, createLabels, PARTICLES, createTopDownCamera } from '/home/games/online/shared/gfx.js';
const arg = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
const t0 = performance.now();
const world = createWorld(document.body, { look: arg.look ?? 'day', fov: 40, quality: { start: arg.q ?? 'high', auto: false }, particles: 4000, shadowArea: 50 });
const { scene, camera, particles, gfx } = world;
const names = Object.keys(PARTICLES);
const half = Number(arg.half ?? 0), columns = 4, gap = 3.1;
const shown = names.slice(half * 12, half * 12 + 12);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: arg.floor ?? '#7f9a6a' }));
floor.receiveShadow = true;
scene.add(floor);
const labels = createLabels(scene, { minPixels: 9 });
const spots = shown.map((name, i) => {
  const at = new THREE.Vector3(((i % columns) - (columns - 1) / 2) * gap, 0, (Math.floor(i / columns) - 1) * gap * 1.05);
  const post = new THREE.Object3D(); post.position.copy(at).add(new THREE.Vector3(0, 0, 0.95)); scene.add(post);
  labels.tag(name, { follow: post, height: 0.0, size: 0.55 });
  return at;
});
camera.position.set(0, 7.6, 11.6);
camera.lookAt(0, 0.55, 0.4);
world.frame((dt) => labels.update(dt, camera));
const drawFrame = gfx.render;
if (window.__HOLD__) gfx.render = () => {};
const HEIGHT = { dust: 0.1, step: 0.05, splash: 0.05, shockwave: 0.08, snow: 2.4, leaves: 2.2, petals: 2.2, confetti: 1, fire: 0.2, smoke: 0.3, steam: 0.3, bubbles: 0.3 };
window.demo = {
  world, THREE, names, build: performance.now() - t0,
  fire(options) { particles.clear(); shown.forEach((name, i) => { const at = spots[i].clone(); at.y = HEIGHT[name] ?? 0.9; particles.emit(name, at, { floor: 0.03, ...options }); }); },
  view() {},
  draw: () => drawFrame.call(gfx, scene, camera),
};
