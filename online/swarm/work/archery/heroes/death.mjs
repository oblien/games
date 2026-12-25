import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { ACT, CFG, FLAG } from '/home/games/online/games/archery/src/config.js';
import { HEROES } from '/home/games/online/games/archery/src/data/heroes.js';
import { createRig, Pose } from '/home/games/online/games/archery/src/view/actors/pose.js';
import { unpack } from '/home/games/online/games/archery/src/view/actors/unpack.js';
const DIR = '/home/games/online/games/archery/art/export/heroes/';
const open = (f) => { const b = readFileSync(DIR + f); return unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rig = createRig(await open('rig.bin'));
const still = { x: 3, y: 0, z: -2, yaw: 0.7, pitch: 0, speed: 0, travel: 0, draw: 0, drawTime: 0.45, act: ACT.RUN, actTime: 0, alive: true, flags: FLAG.ALIVE };
for (const h of HEROES) {
  const p = new Pose(rig, h.id), top = new THREE.Vector3(), up = new THREE.Vector3(), q = new THREE.Vector3(); p.setBow((await open(h.id + '.bin')).head.bow);
  for (let f = 0; f < 60; f++) p.update(1 / 60, still);
  const row = [];
  for (let f = 0; f < 120; f++) { p.update(1 / 60, { ...still, alive: false }); if (f % 15 === 14) { p.crown(top, up); row.push(top.y.toFixed(2)); } }
  const y = (n) => q.setFromMatrixPosition(p.bones[rig.at[n]].matrixWorld).y.toFixed(2);
  console.log(h.id, 'head', row.join(' '), 'head bone', y('Head'), 'torso', y('Torso'), 'hips', y('Hips'), 'feet', y('FootL'), y('FootR'), 'lift', p.lift().toFixed(2), 'model y', p.model.position.y.toFixed(2), 'fit', p.fit1.toFixed(2), JSON.stringify(rig.heroes[h.id].lift.Death?.slice(-3)), JSON.stringify(rig.ground.Death?.c?.slice(-3)));
}
console.log(rig.clips);
