import * as THREE from 'three';
import { HATS } from '@game/data/hats.js';
import { createHatBatch } from '@game/view/actors/hats/batch.js';
import { createBeams } from '@game/view/actors/hats/beams.js';
import { Tower, newPose } from '@game/view/actors/hats/tower.js';
import { SLOT_COLORS, TEAMS } from '@game/config.js';
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight); document.body.append(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#9fcdf0');
scene.add(new THREE.HemisphereLight('#8FC7FF', '#C9D98A', 1.6)); const sun = new THREE.DirectionalLight('#FFE2B0', 3.2); sun.position.set(-6, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; scene.add(sun);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#7dbb4a', roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const cam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 200), batch = createHatBatch(THREE), beams = createBeams(THREE); scene.add(beams.mesh);
const col = (i) => new THREE.Color(SLOT_COLORS[i % 8]), team = (i) => new THREE.Color(TEAMS[i].color);
const draw = () => { renderer.info.reset(); renderer.render(scene, cam); const p = new Uint8Array(4); renderer.getContext().readPixels(0, 0, 1, 1, 6408, 5121, p); return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; };
const pose = (x, y, z, yaw = Math.PI / 2, s = 1) => Object.assign(newPose(), { x, y, z, yaw, s });
(async () => {
  const t = performance.now(); scene.add(await batch.build(async () => {})); console.log('hats built', Math.round(performance.now() - t), 'ms');
  const grid = (far, turn) => { batch.begin(); HATS.forEach((h, i) => batch.push(i, pose((i % 7 - 3) * 1.12, 0.02, (Math.floor(i / 7) - 1.5) * 1.35, Math.PI / 2 + turn), i === 24 ? new THREE.Color('#FFC93C') : col(i), { far })); batch.end(); beams.begin(0); beams.end(); };
  window.shots = {
    grid: () => { grid(false, -0.45); cam.position.set(0, 5.2, 9.6); cam.lookAt(0, 0.05, 0); return draw(); },
    towers: () => { batch.begin(); beams.begin(1.3); let n = 0;
      for (let a = 0; a < 6; a++) { const tw = new Tower(), hats = Array.from({ length: [12, 9, 6, 12, 5, 3][a] }, (_, i) => ({ k: (a * 5 + i) % 24, o: (a + i) % 8 })), poses = []; let x = 0, v = 0;
        for (let i = 0; i < 60; i++) { const tt = i / 60; v = a === 0 ? 0 : a === 1 ? 6.6 : a === 2 ? (tt < 0.8 ? 6.6 : 0) : a === 3 ? 6.6 * Math.sin(tt * 9) : a === 4 ? 3 : 0; x += v / 60; tw.step(1 / 60, x, 0, hats.length, { vx: v, vz: 0, rolling: a === 4 && tt > 0.7 ? 1 : 0 }); if (a === 5 && i === 56) tw.bump(1); }
        tw.layout({ x: (a - 2.5) * 1.5, y: 0.9, z: 0, ux: 0, uy: 1, uz: 0, yaw: Math.PI / 2 - 0.3 }, hats, poses); hats.forEach((h, i) => { batch.push(h.k, poses[i], team(h.o % 2), { fade: a === 0 && i > 8 ? 0.65 : 0, glow: a === 5 ? 0.8 : 0 }); n++; }); }
      for (let i = 0; i < 6; i++) { const p = pose((i - 2.5) * 1.5, 0.12, 1.9, i); batch.push(i * 4, p, team(i % 2)); beams.push(p.x, 0, p.z, team(i % 2), i % 2 === 0, i === 5); }
      batch.end(); beams.end(); cam.position.set(0, 2.6, 11.5); cam.lookAt(0, 1.75, 0); return { ...draw(), n }; },
    far: () => { grid(true, 0.5); cam.position.set(0, 5.2, 9.6); cam.lookAt(0, 0.05, 0); return draw(); },
  };
})();
