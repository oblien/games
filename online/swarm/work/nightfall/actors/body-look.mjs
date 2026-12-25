import { createRequire } from 'node:module';
const require = createRequire('/home/games/package.json');
const THREE = await import(require.resolve('three').replace('three.cjs', 'three.module.js'));
import { draw, sheet, atlas } from './soft.mjs';
import { buildBody } from '/home/games/online/games/nightfall/src/actors/body.js';
import { Pose, writeBones, writeTexel, ROW, WIDTH } from '/home/games/online/games/nightfall/src/actors/rig.js';
import { linear, mix } from '/home/games/online/games/nightfall/src/actors/mesh.js';
import { COLORS, BOOTS } from '/home/games/online/games/nightfall/src/data/looks.js';
const at = await atlas(256), data = new Float32Array(WIDTH * 4 * 16), detail = Number(process.argv[2] ?? 1);
function meshOf(rows) {
  const g = buildBody(detail), geo = new THREE.InstancedBufferGeometry();
  for (const [k, n] of [['position', 3], ['normal', 3], ['tint', 3], ['bone', 3], ['weight', 3]]) geo.setAttribute(k, new THREE.BufferAttribute(g[k], n));
  if (g.hull) geo.setAttribute('hull', new THREE.BufferAttribute(g.hull, 3));
  geo.setAttribute('zone', new THREE.BufferAttribute(g.zone, 1)); geo.setIndex(new THREE.BufferAttribute(g.index, 1));
  geo.setAttribute('row', new THREE.InstancedBufferAttribute(new Float32Array(rows), 1)); geo.instanceCount = rows.length;
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial()), ink = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: 1 }));
  m.material.userData.kind = 'crowd', ink.material.userData.kind = 'ink', ink.material.userData.wide = { value: Number(process.argv[3] ?? 2) };
  m.userData.crowd = ink.userData.crowd = { data, width: WIDTH };
  const group = new THREE.Group(); group.add(m, ink); return group;
}
function dress(row, color, face = 0, boots = 0) {
  const skin = linear(COLORS[color].hex), gill = mix(skin, linear(['#e0304e','#0a9d92','#f08a00','#6a3fe0','#c11f1f','#2f9e2a','#1c66dd','#ff9db4','#6b3a24','#1d2647'][color]), 0.75);
  writeTexel(data, row, ROW.skin, ...skin, 1); writeTexel(data, row, ROW.gill, ...gill, 0); writeTexel(data, row, ROW.boot, ...linear(BOOTS[boots].hex), boots >= 2 ? boots - 1 : 0); writeTexel(data, row, ROW.boot2, ...linear(BOOTS[boots].hex2 ?? '#ffffff'), color);
  writeTexel(data, row, ROW.face, face, face, 0, 0); writeTexel(data, row, ROW.lids, 1, 0, 0, 0); writeTexel(data, row, ROW.suit, ...linear('#31437f'), 0); writeTexel(data, row, ROW.misc, color >= 8 ? 0.75 : 0.35, 0, 0, 0);
}
const pics = [], pose = new Pose();
const views = [['front', 0, 12, 4.6, 1], ['3/4', 0.7, 12, 4.6, 0], ['side', 1.57, 10, 4.6, 3], ['back', 3.14, 14, 4.6, 0], ['game south', 0, 55, 4.6, 0], ['game se', 0.8, 55, 4.6, 5], ['game east', 1.57, 55, 4.6, 6], ['game north', 3.14, 55, 4.6, 2]];
for (const [name, yaw, tilt, d, color] of views) {
  pose.rest();
  writeBones(pose, { x: 0, h: 0, z: 0, yaw, size: 1, key: 0, hat: [0, 0], gills: [0, 0, 0, 0, 0, 0] }, data, 0); dress(0, color, name === 'front' ? 1 : 0);
  const s = new THREE.Scene(); s.add(meshOf([0]));
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100), a = tilt * Math.PI / 180; cam.position.set(0, 0.85 + Math.sin(a) * d, Math.cos(a) * d); cam.lookAt(0, 0.85, 0);
  pics.push({ ...draw(s, cam, { width: 300, height: 300, at }), name });
}
await sheet(pics, 4, '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/nightfall/body.jpg');
console.log(pics[0].tris, 'triangles with outline');
