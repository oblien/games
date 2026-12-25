// Bakes the maps: node tools/world/bake.mjs [sunCourt|aqueduct|fountainSquare|kit ...] [--quick: no contact shade] [--reuse: keep the slow steps of the last run]
// Reads the original from the offline library, runs its building kit in Node and writes art/export/world/<map>.glb (and the ground mask as WebP).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './stub.mjs';
import { bundle, ORIGINAL } from './original.mjs';
import { patch } from './patches.mjs';

const G = path.resolve(import.meta.dirname, '../..'), out = path.join(G, 'art/export/world'), work = process.env.WORLD_WORK ?? path.join(os.tmpdir(), 'archery-world');
fs.mkdirSync(work, { recursive: true });
fs.mkdirSync(out, { recursive: true });
const code = path.join(work, 'original.mjs');
await bundle(path.join(import.meta.dirname, 'entry.js'), code, { patch });
const X = await import(code), args = process.argv.slice(2), names = args.filter((a) => !a.startsWith('-')), quick = args.includes('--quick'), reuse = args.includes('--reuse');
for (const name of names.length ? names : ['kit', 'sunCourt', 'aqueduct', 'fountainSquare']) {
  const t = Date.now(), { default: make } = await import('./' + name + '.mjs');
  await make({ X, THREE: X.THREE, ORIGINAL, out, work, quick, reuse });
  console.log(name, 'done in', ((Date.now() - t) / 1000).toFixed(1), 's');
}
process.exit(0);
