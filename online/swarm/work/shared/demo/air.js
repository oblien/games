// Weather types, trails and labels close up.
import * as THREE from 'three';
import { createWorld, createLabels, createWeather, createTrails, makeTree } from '/home/games/online/shared/gfx.js';
const world = createWorld(document.body, { look: 'day', fov: 50, quality: { start: 'high', auto: false }, particles: 500, shadowArea: 40 });
const { scene, camera, gfx } = world;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#7fa055' }));
ground.receiveShadow = true;
scene.add(ground);
const leaf = new THREE.MeshLambertMaterial({ vertexColors: true });
for (const [x, z, kind] of [[-4, -3, 'round'], [4.5, -5, 'pine'], [8, -9, 'birch'], [-9, -9, 'pine'], [0.5, -12, 'round']]) {
  const tree = new THREE.Mesh(makeTree({ kind, seed: x + 20 }), leaf);
  tree.position.set(x, 0, z);
  tree.castShadow = true;
  scene.add(tree);
}
const labels = createLabels(scene);
const plain = new THREE.Vector3(-1.2, 0, 2);
const tag = labels.tag('Žana', { follow: plain, height: 1.9, color: '#ffffff', bar: 0.7 });
const hero = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 0.9, 6, 16), new THREE.MeshStandardMaterial({ color: '#e2574c', roughness: 0.6 }));
hero.position.set(-1.2, 0.85, 2);
hero.castShadow = true;
scene.add(hero);
const trails = createTrails(scene);
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 }));
const blade = new THREE.Object3D();
scene.add(ball, blade);
trails.add(ball, { color: '#ffb547', width: 0.3, life: 0.5 });
trails.add(blade, { color: '#8fe6ff', width: 0.25, life: 0.3 });
const hilt = new THREE.Vector3(), edge = new THREE.Vector3();
trails.add(hilt, { tip: edge, color: '#ffd36b', life: 0.16 });
let weather = null;
let time = 0;
camera.position.set(0, 2.6, 9);
camera.lookAt(0, 1.7, 0);
const step = (dt) => {
  time += dt;
  ball.position.set(1.8 + Math.sin(time * 4) * 2.2, 1.2 + Math.abs(Math.cos(time * 5)) * 1.1, 1.5);
  blade.position.set(-1.2 + Math.cos(time * 14) * 1.4, 1.1, 2 + Math.sin(time * 14) * 1.4);
  const turn = Math.sin(time * 11) * 1.7 + 0.6;
  hilt.set(3.2 + Math.cos(turn) * 0.35, 1.0 + Math.sin(turn) * 0.3, 4.2 + Math.sin(turn) * 0.2);
  edge.set(3.2 + Math.cos(turn) * 1.35, 1.0 + Math.sin(turn) * 1.2, 4.2 + Math.sin(turn) * 0.8);
  trails.update(dt, camera);
  labels.update(dt, camera);
};
const drawFrame = gfx.render;
world.frame(() => {});
if (window.__HOLD__) gfx.render = () => {};
window.demo = {
  world, THREE, labels, pause: 420,
  async show(type, look) {
    if (look) world.setLook(look);
    weather?.dispose();
    weather = createWeather(scene, { type });
  },
  draw() { for (let i = 0; i < 60; i++) step(1 / 60); drawFrame.call(gfx, scene, camera); },
};
