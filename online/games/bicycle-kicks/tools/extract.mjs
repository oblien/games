// Unpacks what we need from the captured original (file.riv) into .cache/assets. Runs at build time, nothing binary is copied into src or art.
//   node tools/extract.mjs [--force]
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { library } from '../../../shared/build.mjs';
import { embedded } from './riv.mjs';
import { puppet } from './wasm.mjs';
import { buildLods } from './lod.mjs';
import { recordClips } from './clips.mjs';

const dir = join(import.meta.dirname, '..');
export const cache = join(dir, '.cache/assets');
/** Bump when the output of this file changes. */
const VERSION = 1;

const MESHES = ['Town', 'TownFaces', 'TownNear', 'Forward', 'Triangles', 'Voices'];
const SHADERS = ['Forward', 'Pitch', 'Optics', 'Viewfinder'];
const SOUNDS = ['kick', 'perfect', 'tap', 'trap', 'bounce', 'steal', 'save', 'net', 'post', 'grass', 'street'].flatMap((n) => [n, n + '2', n + '3'])
  .concat(['dash', 'select', 'goal', 'parkAir', 'effort', 'effort2', 'effort3', 'effort4', 'giggle', 'woohoo', 'whoop', 'aha', 'dismay', 'frustrated']);
const ext = (b) => (b.toString('latin1', 0, 4) === 'fLaC' ? 'flac' : b.toString('latin1', 0, 4) === 'RIFF' ? 'wav' : 'mp3');

export async function extract({ force = false } = {}) {
  const source = library('bicycle-kicks/file.riv');
  const stamp = join(cache, '../stamp'), key = VERSION + ':' + createHash('md5').update(readFileSync(source)).digest('hex');
  if (!force && existsSync(stamp) && readFileSync(stamp, 'utf8') === key) return cache;
  rmSync(cache, { recursive: true, force: true });
  mkdirSync(join(cache, 'snd'), { recursive: true });
  const all = embedded(source);
  const need = (name) => all.get(name) ?? (() => { throw Error('missing in file.riv: ' + name); })();
  const gz = (name, body) => writeFileSync(join(cache, name + '.gz'), gzipSync(body, { level: 9 }));
  // Script and shader payloads carry one extra leading byte.
  gz('puppet.wasm', puppet(need('scripts_as').subarray(1)));
  for (const n of SHADERS) gz(n + '.shader', need(n + '.shader').subarray(1));
  for (const n of MESHES) gz(n, need(n));
  for (const n of ['Park', 'Floodlit']) writeFileSync(join(cache, n + '.jpg'), need(n));
  writeFileSync(join(cache, 'lettering.webp'), need('Bicycle Kicks lettering'));
  for (const n of ['Bangers', 'Barlow', 'Hand']) writeFileSync(join(cache, n + '.ttf'), need(n));
  for (const n of SOUNDS) { const b = need(n); writeFileSync(join(cache, 'snd', n + '.' + ext(b)), b); }
  await buildLods(cache);
  await recordClips(cache);
  writeFileSync(stamp, key);
  return cache;
}
if (process.argv[1]?.endsWith('extract.mjs')) console.log(await extract({ force: process.argv.includes('--force') }));
