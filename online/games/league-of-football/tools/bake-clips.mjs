// Converts the 19 clips of the original into plain local rotations for the 24 joints of the hero models, facing +Z.
// Runs the original rig (skinnedSomaRig.js, humanoidMotionBlender.js) in Node, so nothing of it ships. Owner: heroes.
//   node tools/bake-clips.mjs            writes art/export/heroes/clips.bin and clips.json
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { library } from '../../../shared/build.mjs';

const root = dirname(library('league-of-football/src')), out = join(import.meta.dirname, '../art/export/heroes'), three = join(dirname(createRequire(import.meta.url).resolve('three')), '..');
const FPS = 24;
// The original wants a page. A stub is enough, no picture is ever read.
const ctx = () => new Proxy({}, { get: (t, p) => (p === 'getImageData' || p === 'createImageData' ? (x, y, w, h) => { const W = p === 'createImageData' ? x : w, H = p === 'createImageData' ? y : h; return { data: new Uint8ClampedArray(W * H * 4), width: W, height: H }; } : /Gradient$|createPattern/.test(String(p)) ? () => ({ addColorStop() {} }) : p === 'measureText' ? () => ({ width: 40 }) : t[p] ?? (() => {})), set: (t, p, v) => ((t[p] = v), true) });
const canvas = () => { const c = { width: 300, height: 150, style: {}, addEventListener() {}, toDataURL: () => '' }; c.getContext = () => (c.ctx ??= Object.assign(ctx(), { canvas: c })); return c; };
const image = () => { const l = {}; return { style: {}, width: 64, height: 64, naturalWidth: 64, naturalHeight: 64, addEventListener(t, f) { l[t] = f; }, removeEventListener() {}, set src(v) { queueMicrotask(() => l.load?.call(this)); } }; };
Object.assign(globalThis, { window: globalThis, self: globalThis, innerWidth: 1280, innerHeight: 720, createImageBitmap: async () => ({ width: 64, height: 64, close() {} }) });
globalThis.document = { createElement: (t) => (t === 'canvas' ? canvas() : image()), createElementNS: (n, t) => (t === 'canvas' ? canvas() : image()), addEventListener() {}, body: { appendChild() {}, prepend() {} } };
const real = globalThis.fetch;
globalThis.fetch = async (u, o) => { const s = typeof u === 'string' ? u : u.url; return s.startsWith('blob:') || s.startsWith('data:') ? real(s, o) : new Response(readFileSync(join(root, s.replace(/^\.\//, '')))); };

const entry = `export * as THREE from 'three'; export { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; export { clone } from 'three/addons/utils/SkeletonUtils.js';
export { loadBakedSomaClips, placeSomaPose, slerpSomaPose } from '@src/humanoidMotionBlender.js'; export { SkinnedSomaCharacter } from '@src/skinnedSomaRig.js';`;
const bundle = await build({ stdin: { contents: entry, resolveDir: root }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'error', define: { 'import.meta.url': '"file:///bake/"' }, external: ['*.worker.js'], plugins: [{ name: 'original', setup(b) {
  b.onResolve({ filter: /^@src\// }, (a) => ({ path: join(root, 'src', a.path.slice(5)) }));
  b.onResolve({ filter: /^three$/ }, () => ({ path: join(three, 'build/three.module.js') }));
  b.onResolve({ filter: /^three\/addons\// }, (a) => ({ path: join(three, 'examples/jsm', a.path.slice(13)) }));
  b.onResolve({ filter: /^three-motionbricks$/ }, () => ({ path: join(root, 'vendor/motionbricks/index.mjs') }));
} }] });
const { THREE, GLTFLoader, clone, loadBakedSomaClips, placeSomaPose, slerpSomaPose, SkinnedSomaCharacter } = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));
const bank = await loadBakedSomaClips(), pose = new Float32Array(bank.rest.length), placed = new Float32Array(bank.rest.length);
if (!bank.loadedFromPack) throw Error('the original clip pack did not load');
console.log(Object.entries(bank.clips).map(([k, c]) => k + ' ' + (c.n / c.fps).toFixed(2) + ' s' + (c.loop ? ' loop' : '') + (c.baseSpeed ? ' ' + c.baseSpeed.toFixed(1) + ' m/s' : '')).join(', '));
function sample(name, u) { const c = bank.clips[name], f = c.loop ? (u % 1) * c.n : Math.min(1, u) * (c.n - 1), i = Math.floor(f); return slerpSomaPose(c.frames[i % c.n], c.frames[c.loop ? (i + 1) % c.n : Math.min(c.n - 1, i + 1)], f - i, pose); }

// Clips that the original made with overlays on top of other clips: [base clip, seconds, loop, overlay(u)]
const ease = (u, a, b) => { const t = Math.min(1, Math.max(0, (u - a) / (b - a))); return t * t * (3 - 2 * t); };
const MADE = {
  keep_ready: ['idle', 1.2, true, (u) => ({ gkActive: true, crouchDrop: 0.12 + 0.03 * Math.sin(u * 6.283), reachWeight: 0.15 })],
  keep_shuffle: ['idle', 0.6, true, (u) => ({ gkActive: true, crouchDrop: 0.1, gkShuffleAmp: 1, gkShufflePhase: u * Math.PI * 2 })],
  keep_diveL: ['idle', 0.95, false, (u) => ({ gkActive: true, gkDiveBlend: ease(u, 0, 0.25) * (1 - ease(u, 0.72, 1)), diveRollRad: -1.22 * ease(u, 0, 0.3) * (1 - ease(u, 0.72, 1)), reachWeight: ease(u, 0, 0.2) * (1 - ease(u, 0.7, 0.9)), gkRecoverBlend: ease(u, 0.62, 0.8) * (1 - ease(u, 0.85, 1)) })],
  keep_diveR: ['idle', 0.95, false, (u) => ({ gkActive: true, gkDiveBlend: ease(u, 0, 0.25) * (1 - ease(u, 0.72, 1)), diveRollRad: 1.22 * ease(u, 0, 0.3) * (1 - ease(u, 0.72, 1)), reachWeight: ease(u, 0, 0.2) * (1 - ease(u, 0.7, 0.9)), gkRecoverBlend: ease(u, 0.62, 0.8) * (1 - ease(u, 0.85, 1)) })],
  keep_hold: ['idle', 1, true, () => ({ gkActive: true, gkCatchCradle: 1 })],
  keep_throw: ['idle', 0.55, false, (u) => ({ gkActive: true, gkThrowSwing: Math.sin(Math.min(1, u * 1.2) * Math.PI), gkCatchCradle: 1 - ease(u, 0.1, 0.4) })],
  air_tuck: ['idle', 0.5, false, (u) => ({ grounded: false, jumpLiftY: 0.8 * Math.sin(u * Math.PI) })],
};
const CLEAN = { grounded: true, jumpLiftY: 0, dashLean: 0, kickSwing: 0, headerNod: 0, injuredBlend: 0, gkActive: false, gkDiveBlend: 0, gkRecoverBlend: 0, gkShuffleAmp: 0, gkShufflePhase: 0, gkCatchCradle: 0, gkThrowSwing: 0, gkBallTrackX: 0, diveRollRad: 0, crouchDrop: 0, reachWeight: 0, reachTargetWorld: null };

const head = { fps: FPS, joints: null, heroes: {} }, chunks = [];
let words = 0;
const v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), qp = new THREE.Quaternion(), scl = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
for (const id of ['kira', 'nova', 'zane']) {
  const buffer = readFileSync(join(root, 'assets/hero_' + id + '.glb'));
  const gltf = await new Promise((ok, no) => new GLTFLoader().parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.length), '', ok, no));
  const plain = clone(gltf.scene), driven = clone(gltf.scene), rig = new SkinnedSomaCharacter(driven, { shadows: false, kitVariant: 'hero_native' });
  const skin = (o) => { let s = null; o.traverse((x) => { if (x.isSkinnedMesh) s ??= x.skeleton; }); return s.bones; };
  const from = skin(driven), to = skin(plain);
  head.joints ??= to.map((b) => b.name);
  plain.updateMatrixWorld(true); rig.object.updateMatrixWorld(true);
  const place = (angle) => { rig.setPose(placeSomaPose(pose, 0, 0, angle, placed)); rig.object.updateMatrixWorld(true); };
  const bone = (list, name) => list.find((b) => b.name === name);
  // Which way does heading 0 look? forward = up x right
  rig.setAuthoredOverlay(CLEAN); sample('idle', 0); place(0);
  bone(from, 'RightUpLeg').getWorldPosition(v).sub(bone(from, 'LeftUpLeg').getWorldPosition(w)); v.y = 0;
  const f = up.clone().cross(v.normalize()), turn = -Math.atan2(f.x, f.z);
  const size = bone(from, 'Hips').getWorldScale(scl).x / bone(to, 'Hips').getWorldScale(w).x, hips = bone(to, 'Hips'), parentInv = hips.parent.matrixWorld.clone().invert(), parentQ = hips.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
  const hero = (head.heroes[id] = { scale: +size.toFixed(5), clips: {} });
  let worst = 0;
  const all = { ...Object.fromEntries(Object.entries(bank.clips).map(([k, c]) => [k, [k, c.n / c.fps, c.loop, () => ({})]])), ...MADE };
  for (const [name, [base, seconds, loop, overlay]] of Object.entries(all)) {
    const n = Math.max(2, Math.round(seconds * FPS) + (loop ? 0 : 1)), data = new Int16Array(n * (3 + from.length * 4));
    let k = 0, low = 9;
    for (let i = 0; i < n; i++) {
      const u = loop ? i / n : i / (n - 1);
      rig.setAuthoredOverlay({ ...CLEAN, ...overlay(u) });
      sample(base, loop && base === 'idle' && name !== 'idle' ? 0 : u);
      place(turn);
      const object = rig.object.matrixWorld.clone().invert();
      // Hips in character space, then into the parent of the untouched model.
      const m = object.multiply(from[0].matrixWorld); m.decompose(v, q, scl);
      v.divideScalar(size).applyMatrix4(parentInv); q.premultiply(parentQ);
      data[k++] = Math.round(v.x * 100); data[k++] = Math.round(v.y * 100); data[k++] = Math.round(v.z * 100);
      from.forEach((b, j) => { const r = j === 0 ? q : b.quaternion, s = r.w < 0 ? -1 : 1; for (const c of [r.x, r.y, r.z, r.w]) data[k++] = Math.round(c * s * 32767); });
      // Check: the untouched model with these numbers must stand like the original rig.
      from.forEach((b, j) => to[j].quaternion.copy(j === 0 ? q : b.quaternion)); to[0].position.copy(v); plain.updateMatrixWorld(true);
      from.forEach((b, j) => { b.getWorldPosition(v); rig.object.worldToLocal(v); to[j].getWorldPosition(w).multiplyScalar(size); worst = Math.max(worst, v.distanceTo(w)); low = Math.min(low, w.y); });
    }
    hero.clips[name] = { at: words, n, seconds: +(loop ? n / FPS : (n - 1) / FPS).toFixed(3), loop, speed: +(bank.clips[name]?.baseSpeed ?? 0).toFixed(2), low: +low.toFixed(2) };
    chunks.push(Buffer.from(data.buffer)); words += data.length;
  }
  to[0].getWorldPosition(v);
  console.log(id, 'root joint', from[0].name, 'scale', size.toFixed(4), 'turned', (turn * 57.3).toFixed(0) + ' degrees', 'largest joint error', (worst * 1000).toFixed(1), 'mm', 'clips', Object.keys(hero.clips).length);
}
writeFileSync(join(out, 'clips.bin'), Buffer.concat(chunks));
writeFileSync(join(out, 'clips.json'), JSON.stringify(head));
console.log('clips.bin', words * 2, 'bytes');
process.exit(0);
