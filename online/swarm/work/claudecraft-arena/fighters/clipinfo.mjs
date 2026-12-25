// Height of hips and head through a clip, per class
import { readFileSync } from 'node:fs';
const R = 'file:///home/games/online/games/claudecraft-arena/';
const { decodeClips, samplePose, POSE_SIZE } = await import(R + 'src/fighters/clips.js'), { Rig, solve } = await import(R + 'src/fighters/rig.js'), { CLASSES, CLASS_IDS } = await import(R + 'src/data/classes.js');
const D = '/home/games/online/games/claudecraft-arena/art/export/fighters/', bin = readFileSync(D + 'clips.bin'), lib = decodeClips(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length), JSON.parse(readFileSync(D + 'clips.json')));
const names = process.argv.slice(2);
for (const cls of CLASS_IDS) {
  const model = CLASSES[cls].model;
  if (names[0] === 'list') { console.log(cls, lib.names(model).map((n) => { const c = lib.get(model, n); return n + ':' + c.dur.toFixed(2) + (c.hitAt ? '@' + c.hitAt.toFixed(2) : '') + (c.loop ? 'L' : '') + (c.noLock ? 'N' : ''); }).join(' ')); continue; }
  const rig = new Rig(lib.classes[model].bones), pose = rig.pose(), p = new Float32Array(POSE_SIZE), at = rig.index, map = lib.bones.map((b) => at[b]);
  for (const name of names) {
    const c = lib.get(model, name);
    if (!c) { console.log(cls, name, 'missing'); continue; }
    const row = [];
    for (let i = 0; i <= 14; i++) {
      samplePose(c, (i / 14) * c.dur * 0.999, p);
      for (let k = 0; k < map.length; k++) for (let e = 0; e < 4; e++) pose.q[map[k] * 4 + e] = p[3 + k * 4 + e];
      pose.p[0] = p[0]; pose.p[1] = p[1]; pose.p[2] = p[2];
      solve(rig, pose, 0);
      row.push(((i / 14) * c.dur).toFixed(2) + ':' + pose.wp[at.pelvis * 3 + 1].toFixed(2) + '/' + pose.wp[at.head * 3 + 1].toFixed(2) + '(' + pose.wp[at.head * 3 + 2].toFixed(1) + ')');
    }
    console.log(cls, name, 'dur', c.dur.toFixed(2), row.join(' '));
  }
}
