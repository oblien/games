// Pictures of the actors without a browser: node dev/actors-sheet.mjs modes page=1 [distance=9] [at=3,-2] [pitch=52] [fov=34] [size=960x540] [seconds=1.5] [out=folder]
// Scenes: everything of src/dev/puppet.js plus the ones in dev/actors-scenes.mjs. Prints triangles per batch and the time for posing.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createPuppet, SCENE_NAMES } from '../src/dev/puppet.js';
import { fakeInk, raster } from './actors-raster.mjs';
import { STAGES } from './actors-scenes.mjs';

const { createActors } = await import(process.env.ACTORS ?? '../src/actors/actors.js');
const args = process.argv.slice(2), names = args.filter((a) => !a.includes('=')), o = Object.fromEntries(args.filter((a) => a.includes('=')).map((a) => { const [k, v] = a.split('='); return [k, ['out', 'size', 'name', 'load'].includes(k) ? v : v.includes(',') ? v.split(',').map(Number) : Number(v)]; }));
const out = path.resolve(o.out ?? path.join(process.env.KATUN_OUT ?? os.tmpdir(), 'actors')), [width, height] = (o.size ?? '960x540').split('x').map(Number);
fs.mkdirSync(out, { recursive: true });
for (const name of names) {
  const ink = fakeInk(), world = { ink, parts: null, camera: { shake() {} }, freeze() {} }, actors = createActors(world), stage = STAGES[name], show = createPuppet(SCENE_NAMES.includes(name) ? name : stage?.scene ?? 'spring', { page: o.page });
  stage?.set?.(show, o);
  let view, spent = 0, frames = 0;
  for (let t = 0; t < (o.seconds ?? stage?.seconds ?? 1.5); t += 1 / 60) {
    stage?.step?.(show, t, o);
    view = show.frame(1 / 60);
    for (const [event, data] of show.events()) actors.event(event, data, view);
    const t0 = performance.now();
    actors.update(view, 1 / 60);
    if (t > 0.3) { spent += performance.now() - t0; frames++; }
  }
  const at = o.at ?? stage?.at ?? [0, 2], d = o.distance ?? stage?.distance ?? 25, pitch = ((o.pitch ?? stage?.pitch ?? 52) * Math.PI) / 180, yaw = ((o.yaw ?? stage?.yaw ?? 0) * Math.PI) / 180, y = view.ground.height(...at) + (o.y ?? stage?.y ?? 0.7), { camera } = ink;
  camera.fov = o.fov ?? stage?.fov ?? 34;
  camera.position.set(at[0] + Math.sin(yaw) * Math.cos(pitch) * d, y + Math.sin(pitch) * d, at[1] + Math.cos(yaw) * Math.cos(pitch) * d);
  camera.lookAt(at[0], y, at[1]);
  const file = path.join(out, (o.name ?? [name, ...Object.entries(o).filter(([k]) => !['out', 'size'].includes(k)).map(([k, v]) => k + v)].join('-').replace(/[^a-z0-9-]+/gi, '_')) + '.jpg');
  const made = await raster(ink, { width, height, camera, file, ground: view.ground.height, floor: view.match.season === 3 ? 0xc4d6e2 : view.match.season === 2 ? 0xc99a45 : 0x8fae58 });
  console.log(file, Math.round(made.triangles / 100) / 10 + 'k triangles', 'posing', (spent / Math.max(1, frames)).toFixed(2) + ' ms', JSON.stringify(actors.report?.() ?? {}));
}
