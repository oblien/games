// CPU time of one body per frame, by part. Uses the CPU clock, so a busy computer does not matter much.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
const R = 'file:///home/games/online/games/claudecraft-arena/';
const { decodeClips } = await import(R + 'src/fighters/clips.js'), { Animator } = await import(R + 'src/fighters/animator.js'), { Cloth } = await import(R + 'src/fighters/cloth.js'), { CLASSES, CLASS_IDS } = await import(R + 'src/data/classes.js');
const { prepareClass, Body } = await import(R + 'src/fighters/body.js'), { assets } = await import(R + 'test/helpers/stage3d.mjs'), { WEAPONS } = await import(R + 'src/fighters/acts.js');
const clips = decodeClips(await assets.bytes('fighters/clips.bin'), await assets.json('fighters/clips.json')), parent = new THREE.Group();
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
for (const cls of CLASS_IDS) {
  const base = 'fighters/' + CLASSES[cls].model, files = { body: await assets.glb(base + '.glb'), weapons: {} };
  for (const f of new Set(Object.values(WEAPONS[cls]))) files.weapons[f] = await assets.glb(base + '-' + f + '.glb');
  const kit = prepareClass(cls, CLASSES[cls].model, clips, files), body = new Body(kit, parent), a = body.animator, v = { x: 0, y: 0, z: 0, yaw: 0, grounded: true, dead: false, stunned: false, stealth: false, window: null, hover: false };
  const N = 3000, look = { x: 3, y: 1, z: 40 };
  const time = (fn) => { for (let i = 0; i < 400; i++) fn(i); const t = cpu(); for (let i = 0; i < N; i++) fn(i); return ((cpu() - t) / N) * 1000; };
  const move = () => { v.z += 7 / 60; };
  const A = time((i) => { move(); if (i % 45 === 0) a.play('attack_1', { hitIn: 0.12 }); a.update(1 / 60, v, look); }), C = time(() => { move(); a.update(1 / 60, v, look); body.cloth.update(1 / 60, a.jumped); }) , W = time(() => body.write(0, 0, 0, 1, 1, 1, 1)), run = time(() => { move(); a.update(1 / 60, v, look); });
  console.log(cls.padEnd(8), 'bones', kit.count, 'animator with strikes', A.toFixed(0), 'us, running', run.toFixed(0), 'us, cloth', (C - run).toFixed(0), 'us, matrices', W.toFixed(0), 'us, chains', body.cloth.chains.length);
}
process.exit(0);
