// Test page: all archers in several poses, driven through createActors with made-up ViewStates.
import * as THREE from 'three';
import { createActors } from '@game/view/actors/index.js';
import { createAssets } from '/home/games/online/shared/assets.js';
import { HEROES } from '@game/data/heroes.js';
import { ACT, FLAG } from '@game/config.js';
import { getMap } from '@game/data/maps.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.append(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.08, 400);
scene.background = new THREE.Color('#9fcbea');
const sun = new THREE.DirectionalLight('#FFE2B0', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, far: 80 }); sun.position.set(-14, 22, 16);
scene.add(sun, new THREE.HemisphereLight('#8FC7FF', '#C9D98A', 1.6));
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: '#6FAE3C', roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const wall = new THREE.Mesh(new THREE.BoxGeometry(3, 1.4, 0.4), new THREE.MeshStandardMaterial({ color: '#D9CDB4' })); wall.visible = false; scene.add(wall);
const assets = createAssets({ base: './assets/' });
const settings = { phone: false, tier: 2, reducedMotion: false };
const actors = createActors({ THREE, renderer, scene, camera, assets, settings, head: () => false, bow: () => false, burst: () => {}, shake() {}, punch() {} });
const map = { ...getMap('greens'), solids: [] };
let t0 = performance.now();
const ready = actors.ready.then(() => console.log('ready after', Math.round(performance.now() - t0), 'ms'));
const base = (o = {}) => ({ n: 1, mode: 'heist', map, cut: 0, rules: { teams: true }, me: null, armed: '', archers: [], loose: [], stands: [], movers: [], events: [], zones: [], ...o });
const man = (i, x, z, yaw, o = {}) => ({ i, x, y: 0, z, yaw, pitch: 0, draw: 0, act: 0, actTime: 0, flags: FLAG.ALIVE, alive: true, out: false, team: i % 2, hero: HEROES[i % 8].id, look: 0, hats: [], vx: 0, vz: 0, me: false, bot: true, ...o });
function play(view, frames, each) { for (let f = 0; f < frames; f++) { each?.(view, f); actors.update(view, 1 / 60); view.events = []; } }
function look(x, y, z, tx, ty, tz, fov = 32) { camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(x, y, z); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld(); }
function shoot() { renderer.info.autoReset = false; renderer.info.reset(); renderer.render(scene, camera); return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, programs: renderer.info.programs.length }; }
let n = 1;
const D = Math.PI / 180;
window.shots = {
  async lineup() {
    await ready; await new Promise((r) => setTimeout(r, 300));
    const v = base({ n: n++ });
    look(0, 1.5, 11.5, 0, 0.92, 0);
    HEROES.forEach((h, i) => v.archers.push(man(i, (i - 3.5) * 1.25, 0, 90 * D - (i % 2 ? 0.35 : -0.35))));
    play(v, 40);
    return shoot();
  },
  async aim() {
    const v = base({ n: n++ });
    look(0, 1.7, 13, 0, 0.9, 0);
    HEROES.forEach((h, i) => { v.archers.push(man(i, (i - 3.5) * 1.55, i < 4 ? 0 : 0, i < 4 ? 20 * D : 120 * D, { draw: 1, pitch: i % 3 === 2 ? 0.4 : 0 })); });
    play(v, 40, (q, f) => q.archers.forEach((a) => (a.draw = Math.min(1, 0.02 + f / 25))));
    return shoot();
  },
  async acts() {
    const v = base({ n: n++ });
    look(0, 2.6, 15, 0, 1, 0);
    const list = [[ACT.RUN, 6.6, 0], [ACT.ROLL, 9, 0.17], [ACT.VAULT, 6, 0.17], [ACT.AIR, 5, 0.4], [ACT.PAD, 5, 0.3], [ACT.SLIP, 3, 0.35], [ACT.BALL, 0, 1], [ACT.RUN, 3, 0]];
    list.forEach(([act, s, t], i) => v.archers.push(man(i, (i - 3.5) * 1.9, 0, 0, { act: 0, actTime: t, go: s, want: act, hats: Array.from({ length: 3 + i }, (_, k) => ({ k: (k * 5 + i) % 24, o: (k + i) % 8 })), flags: FLAG.ALIVE | (i === 7 ? FLAG.DIZZY | FLAG.SLOWED : 0) })));
    const X = v.archers.map((a) => a.x);
    play(v, 50, (q, f) => q.archers.forEach((a, i) => { a.x = X[i] - (a.go * (49 - f)) / 60; const from = 50 - Math.round(list[i][2] * 60); if (f >= from && list[i][0]) { a.act = a.want; a.actTime = (f - from) / 60; if (a.act === ACT.PAD || a.act === ACT.AIR) a.y = 1.4 * Math.sin(a.actTime * 3); } }));
    return shoot();
  },
};
