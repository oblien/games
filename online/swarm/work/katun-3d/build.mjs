// builds the valley in Node with a fake renderer and counts what the camera would draw
import * as THREE from '/home/games/node_modules/three/build/three.module.js';
import { createGround } from '/home/games/online/games/katun-3d/src/sim/ground.js';
import { buildValley } from '/home/games/online/games/katun-3d/src/world/valley.js';
import { GroundMask } from '/home/games/online/games/katun-3d/src/engine/mask.js';
import { MATERIALS } from '/home/games/online/games/katun-3d/src/engine/shaders.js';
const m = (k) => Object.assign(new THREE.MeshBasicMaterial(), { name: k });
for (const id of ['kuci', 'durmitor']) for (const phone of [false, true]) {
  const ink = { phone, env: new THREE.Object3D(), props: new THREE.Object3D(), cast: new THREE.Object3D(), ground: new GroundMask(), mat: Object.fromEntries(MATERIALS.map((k) => [k, m(k)])), touch() {}, uniforms: { road: { value: Array.from({ length: 8 }, () => new THREE.Vector2()) }, clover: { value: [0, 1, 2].map(() => new THREE.Vector3()) } } };
  const t = process.cpuUsage(), parts = buildValley(ink, createGround(id), null);
  const cam = new THREE.PerspectiveCamera(phone ? 56 : 34, phone ? 0.5 : 1.78, 0.3, 420), f = new THREE.Frustum(), tri = (o) => ((o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1);
  console.log('\n' + id, phone ? 'phone' : 'desktop', Math.round(process.cpuUsage(t).user / 1000) + ' ms');
  const all = {};
  for (const layer of ['env', 'props']) ink[layer].traverse((o) => { if (o.isMesh) { const k = layer + ' ' + o.material.name; (all[k] ??= [0, 0])[0]++; all[k][1] += tri(o); } });
  console.log('  total', Object.entries(all).map(([k, v]) => k + ': ' + v[0] + ' x, ' + Math.round(v[1])).join(' | '));
  for (const [x, z] of [[-14, 3], [0, 2], [18, 3], [0, 14], [-12, -24], [28, 20], [0, 24]]) {
    const p = (phone ? 56 : 52) * Math.PI / 180, d = phone ? 26 : 25;
    cam.position.set(x, Math.sin(p) * d + (z < -18 ? 4 : 0), z + Math.cos(p) * d);
    cam.lookAt(x, z < -18 ? 4 : 0, z); cam.updateMatrixWorld(); f.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let n = 0, c = 0; const by = {};
    for (const layer of ['env', 'props']) ink[layer].traverse((o) => { if (o.isMesh && (!o.frustumCulled || (o.isInstancedMesh ? (o.computeBoundingSphere(), f.intersectsSphere(o.boundingSphere)) : f.intersectsObject(o)))) { n++; c += tri(o); by[o.material.name] = (by[o.material.name] ?? 0) + Math.round(tri(o)); } });
    console.log('  view', x, z, n, 'draws', Math.round(c), JSON.stringify(by));
  }
}
