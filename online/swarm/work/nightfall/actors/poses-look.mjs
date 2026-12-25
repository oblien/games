import { createRequire } from 'node:module';
const require = createRequire('/home/games/package.json');
const THREE = await import(require.resolve('three').replace('three.cjs', 'three.module.js'));
import { draw, sheet, atlas } from './soft.mjs';
import { buildBody } from '/home/games/online/games/nightfall/src/actors/body.js';
import { Pose, writeBones, writeTexel, ROW, WIDTH } from '/home/games/online/games/nightfall/src/actors/rig.js';
import { linear, mix } from '/home/games/online/games/nightfall/src/actors/mesh.js';
import { COLORS, BOOTS, POSES, FACES } from '/home/games/online/games/nightfall/src/data/looks.js';
import { MOVES } from '/home/games/online/games/nightfall/src/actors/poses.js';
const at = await atlas(192), data = new Float32Array(WIDTH * 4 * 16);
const g = buildBody(1), geo = new THREE.InstancedBufferGeometry();
for (const [k, n] of [['position', 3], ['normal', 3], ['hull', 3], ['tint', 3], ['bone', 3], ['weight', 3]]) geo.setAttribute(k, new THREE.BufferAttribute(g[k], n));
geo.setAttribute('zone', new THREE.BufferAttribute(g.zone, 1)); geo.setIndex(new THREE.BufferAttribute(g.index, 1));
geo.setAttribute('row', new THREE.InstancedBufferAttribute(new Float32Array([0, 1]), 1)); geo.instanceCount = 2;
const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial()), ink = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: 1 }));
m.material.userData.kind = 'crowd', ink.material.userData.kind = 'ink', ink.material.userData.wide = { value: 1.3 };
m.userData.crowd = ink.userData.crowd = { data, width: WIDTH };
const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#2f6f96' })), scene = new THREE.Scene(); scene.add(floor, m, ink);
const GILLS = ['#e0304e','#0a9d92','#f08a00','#6a3fe0','#c11f1f','#2f9e2a','#1c66dd','#ff9db4','#6b3a24','#1d2647'];
function dress(row, color, face) {
  const skin = linear(COLORS[color].hex), gill = mix(skin, linear(GILLS[color]), 0.75);
  writeTexel(data, row, ROW.skin, ...skin, 1); writeTexel(data, row, ROW.gill, ...gill, 0); writeTexel(data, row, ROW.boot, ...linear(BOOTS[0].hex), 0); writeTexel(data, row, ROW.boot2, ...linear('#ffffff'), color);
  writeTexel(data, row, ROW.face, face, face, 0, 0); writeTexel(data, row, ROW.lids, 1, 0, 0, 0); writeTexel(data, row, ROW.suit, ...linear('#31437f'), 0); writeTexel(data, row, ROW.misc, color >= 8 ? 0.75 : 0.35, 0, 0, 0);
}
const FACE = { panic: 'screaming', lunge: 'angry', fall: 'dizzy', swell: 'shocked', balloon: 'dizzy', slapped: 'dizzy', point: 'suspicious', shrug: 'smug', bang: 'angry', wave: 'happy', cheer: 'laughing', dance: 'laughing', sleep: 'sleepy', cry: 'crying', laugh: 'laughing', shock: 'shocked', angry: 'angry', push: 'angry', blind: 'crying', pulled: 'screaming', dangle: 'angry', glass: 'crying' };
const TIME = { idle: [0.4, 5], walk: [1, 1.15], run: [1, 1.12], enter: [0.12, 0.26], exit: [0.08, 0.2], lunge: [0.1, 0.24], fall: [0.25, 0.9], balloon: [0.1, 0.5], slapped: [0.14, 0.34], point: [0.1, 0.4], bang: [0.12, 0.25], throw: [0.2, 0.36], whack: [0.09, 0.17], shrug: [0.1, 0.6], shock: [0.12, 0.5], skid: [0.02, 0.2] };
const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null, list = only ?? [...POSES, ...Object.keys(MOVES).filter((k) => !POSES.includes(k))], px = Number(process.argv[3] ?? 200), out = process.argv[4] ?? 'poses', TILT = Number(process.argv[5] ?? 0.24), UP = Number(process.argv[6] ?? 0.3);
const o = new Pose(), pics = [], none = [0, 0, 0, 0, 0, 0];
for (const [n, name] of list.entries()) {
  const times = TIME[name] ?? [0.6, 0.85];
  [0, 1].forEach((k) => {
    const t = times[k];
    o.rest();
    MOVES[name](o, t, { phase: t * 21, go: ['walk', 'run', 'panic', 'carry', 'drag', 'ghost', 'swell'].includes(name) ? 1 : 0, seed: 0.3, dance: 0, seated: ['point', 'shrug', 'bang'].includes(name), side: 1 });
    writeBones(o, { x: k ? 1.05 : -1.05, h: 0, z: k ? 0.1 : -0.1, yaw: k ? 0.9 : 0.15, size: 1, key: 0, hat: null, gills: none, tilt: TILT, up: UP }, data, k);
    dress(k, (n + k * 3) % 10, FACES.indexOf(FACE[name] ?? 'neutral'));
  });
  const cam = new THREE.PerspectiveCamera(30, 1.6, 0.1, 100), a = 55 * Math.PI / 180, d = 6.2; cam.position.set(0, 0.6 + Math.sin(a) * d, Math.cos(a) * d); cam.lookAt(0, 0.6, 0);
  pics.push({ ...draw(scene, cam, { width: Math.round(px * 1.6), height: px, at, over: 2 }), name });
}
await sheet(pics, only ? Math.min(4, pics.length) : 6, `/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/nightfall/${out}.jpg`);
