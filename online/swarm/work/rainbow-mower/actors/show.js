// Showroom: figures on a plain lawn with the light of the game.
import * as THREE from 'three';
import { toonMaterial } from '/home/games/online/shared/gfx.js';
import { createRig } from '/home/games/online/games/rainbow-mower/src/view/actors/rig.js';
import { inkScale } from '/home/games/online/games/rainbow-mower/src/view/bake.js';
import { GARDENERS, MOWERS, HATS, LAWN } from '/home/games/online/games/rainbow-mower/src/content.js';
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setClearColor('#5cae45');
document.body.style.margin = 0;
document.body.append(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 0.5, 400);
const sun = new THREE.DirectionalLight('#fff4dc', 2.2), sky = new THREE.HemisphereLight('#ffffff', '#8fae7a', 1.6);
sun.position.set(0.45, 0.8, 0.4).multiplyScalar(50);
const items = new THREE.Group();
scene.add(sun, sky, items);
const toon = toonMaterial({ steps: 4, vertexColors: true });
function size(w, h) { renderer.setPixelRatio(1); renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
function clear() { items.clear(); }
function setWidth(rig, width) { const w = width - rig.spec.inset; rig.bones.bar.scale.x = w; rig.bones.capL.position.x = -w / 2; rig.bones.capR.position.x = w / 2; }
function pose(rig) {
  const b = rig.bones, p = rig.spec.pose;
  if (p === 'sit') { b.legL.rotation.x = b.legR.rotation.x = -1.35; b.body.position.y = 0; }
  if (p === 'stand') { b.legL.position.z = 0.18; b.legR.position.z = -0.18; }
  if (p === 'surf') { b.legL.position.z = 0.2; b.legR.position.z = -0.2; b.body.rotation.y = 0.5; b.armL.rotation.set(0, 0.9, 0); b.armR.rotation.set(0, -1.2, 0); }
  if (p === 'run') { b.legL.rotation.x = 0.7; b.legR.rotation.x = -0.7; }
}
function add(look, color, x, z, yaw) { const r = createRig(look, LAWN[color], toon); r.object.position.set(x, 0, z); r.object.rotation.y = yaw; setWidth(r, MOWERS[look[1]].saw); pose(r); items.add(r.object); return r; }
window.show = {
  async rigs({ w = 1500, h = 900, yaw = 0.5, dist = 19, pitch = 30, hats = false, looks = null, cols = 4, gap = 3.9, row = 4.4, ink = 1, fov = 30 } = {}) {
    size(w, h); clear();
    camera.fov = fov; camera.updateProjectionMatrix();
    const list = looks ?? Array.from({ length: 8 }, (_, i) => [[i, [0, 0, 2, 3, 1, 4, 5, 0][i], hats ? 1 + i : 0, 0, 0, 0, 0], i]);
    list.forEach(([look, color], i) => { const c = i % cols, r = Math.floor(i / cols); add(look, color, (c - (cols - 1) / 2) * gap, (r - (Math.ceil(list.length / cols) - 1) / 2) * row, yaw); });
    const a = (pitch * Math.PI) / 180;
    camera.position.set(0, Math.sin(a) * dist + 1, Math.cos(a) * dist); camera.lookAt(0, 0.7, 0);
    inkScale.value = ink;
    renderer.render(scene, camera);
    return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
  },
};
window.ready = true;
