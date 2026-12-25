// Archers in the light of the game, without the castle: cheap pictures to judge faces, armour and poses.
import * as THREE from 'three';
import { createActors } from '@game/view/actors/index.js';
import { createLight, createReflections, DAY, paintLight } from '@game/view/world/look.js';
import { createPost } from '@game/view/world/post.js';
import { createAssets } from '/home/games/online/shared/assets.js';
import { HEROES } from '@game/data/heroes.js';
import { ACT, FLAG } from '@game/config.js';
import { getMap } from '@game/data/maps.js';
paintLight({ phone: false });
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, stencil: false });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.setSize(innerWidth, innerHeight); document.body.append(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.08, 400);
scene.add(camera);
const post = createPost(renderer); post.setup(2); post.fit();
scene.background = new THREE.Color('#A9D3F2'); scene.environment = createReflections(renderer).make(); scene.environmentIntensity = 0.8;
const light = createLight(scene, { phone: false }); light.set(DAY, 26); light.quality(2048, 1);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: '#6FAE3C', roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const stone = new THREE.MeshStandardMaterial({ color: '#D9CDB4', roughness: 0.9 });
for (const [x, y, z, w, h, d] of [[0, 1.6, -9, 40, 3.2, 1], [-7, 0.55, -4, 3, 1.1, 0.8], [7.5, 1.7, -5, 2.5, 3.4, 2.5]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stone); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); }
const assets = createAssets({ base: './assets/' }), settings = { phone: false, tier: 2, reducedMotion: false };
const actors = createActors({ THREE, renderer, scene, camera, assets, settings, head: () => false, bow: () => false, burst: () => {}, shake() {}, punch() {} });
const map = { ...getMap('sunCourt'), solids: [] };
const base = (o = {}) => ({ n: 1, mode: 'heist', map, cut: 0, rules: { teams: true }, me: null, armed: '', archers: [], loose: [], stands: [], movers: [], events: [], zones: [], ...o });
export const man = (i, x, z, yaw, o = {}) => ({ i, x, y: 0, z, yaw, pitch: 0, draw: 0, act: 0, actTime: 0, flags: FLAG.ALIVE, alive: true, out: false, team: i % 2, hero: HEROES[i % 8].id, look: 0, hats: [], vx: 0, vz: 0, me: false, bot: true, ...o });
function play(view, frames, each) { for (let f = 0; f < frames; f++) { each?.(view, f); actors.update(view, 1 / 60); view.events = []; } }
function look(x, y, z, tx, ty, tz, fov = 32) { camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(x, y, z); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld(); }
function shoot() { light.follow(0, 0, 0, true); renderer.info.autoReset = false; renderer.info.reset(); post.render(scene, camera); window.__jpg = renderer.domElement.toDataURL('image/jpeg', 0.92); return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, programs: renderer.info.programs.length }; }
let n = 1;
const D = Math.PI / 180, ready = async () => { await actors.ready; await new Promise((r) => setTimeout(r, 400)); };
const hatsOf = (count, seed = 0, owner = (i) => (i + seed) % 8) => Array.from({ length: count }, (_, i) => ({ k: (i * 7 + seed * 5) % 24, o: owner(i) }));
window.shots = {
  async lineup() {
    await ready();
    const v = base({ n: n++ }); look(0, 1.45, 8.2, 0, 0.93, 0, 32);
    HEROES.forEach((h, i) => v.archers.push(man(i, (i - 3.5) * 1.12, 0, 90 * D - (i - 3.5) * 0.07)));
    play(v, 50); return shoot();
  },
  async faces() {
    await ready();
    const v = base({ n: n++ }); look(0, 1.72, 3.1, 0, 1.42, 0, 32);
    HEROES.forEach((h, i) => v.archers.push(man(i, ((i % 4) - 1.5) * 0.74, i > 3 ? -1.5 : 0, 90 * D, { y: i > 3 ? 0.62 : 0 })));
    play(v, 50); return shoot();
  },
  async fight() {
    await ready();
    const v = base({ n: n++ }); look(-2.6, 1.7, 5.4, 0.4, 1.25, -0.6, 46);
    v.archers = [man(0, -1.5, 1.7, -35 * D, { draw: 1, hats: hatsOf(5, 1, () => 1), hero: 'fox' }), man(1, 3.3, -1.8, 170 * D, { draw: 1, hats: hatsOf(9, 2, () => 0), hero: 'raven' }), man(2, 1.1, 0.4, 60 * D, { hats: hatsOf(3, 3, () => 1), hero: 'wren', gx: 5.5, gz: 3.4 }), man(3, 0.3, -3.6, 120 * D, { hats: hatsOf(7, 4, () => 0), hero: 'rook', gx: -3.5, gz: 5 }), man(5, 5.2, -4.4, 160 * D, { hats: hatsOf(2, 6), hero: 'snowdrop', draw: 1 })];
    const X = v.archers.map((a) => [a.x, a.z]);
    v.loose = [{ id: 1, k: 12, o: 1, x: 0.4, y: 0, z: 2.1, f: 1, s: 1 }, { id: 2, k: 23, o: 0, x: 2.6, y: 0, z: 1.2, f: 1, s: 1 }];
    play(v, 70, (q, f) => q.archers.forEach((a, i) => { if (a.gx) (a.x = X[i][0] - (a.gx * (69 - f)) / 60), (a.z = X[i][1] - (a.gz * (69 - f)) / 60); else a.draw = Math.min(1, f / 25); }));
    return shoot();
  },
};
