// peak and loudest 100 ms of every take
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire('/home/games/node_modules/'); const ffmpeg = require('ffmpeg-static');
const d = '/home/games/online/games/claudecraft-arena/art/export/sound/', bin = readFileSync(d + 'sfx.bin'), sfx = JSON.parse(readFileSync(d + 'sfx.json')), loops = JSON.parse(readFileSync(d + 'loops.json')), out = {};
const measure = (data) => {
  const pcm = execFileSync(ffmpeg, ['-loglevel', 'error', '-i', 'pipe:0', '-f', 'f32le', '-ac', '1', '-ar', '32000', 'pipe:1'], { input: data, maxBuffer: 1e9 });
  const f = new Float32Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + (pcm.length & ~3)));
  let peak = 0, best = 0, lead = -1;
  for (let i = 0; i < f.length; i++) { const a = Math.abs(f[i]); if (a > peak) peak = a; if (lead < 0 && a > 0.004) lead = i / 32; }
  for (let i = 0; i + 3200 <= Math.max(f.length, 3200); i += 800) { let s = 0; for (let k = i; k < Math.min(f.length, i + 3200); k++) s += f[k] * f[k]; best = Math.max(best, s / 3200); }
  return [Math.round(20 * Math.log10(peak + 1e-9)), Math.round(10 * Math.log10(best + 1e-9)), Math.round(lead)];
};
for (const [k, v] of Object.entries(sfx)) out[k] = v.map(([o, n]) => measure(bin.subarray(o, o + n)).join('/')).join(' ');
for (const [k, [o, n]] of Object.entries(loops)) out['L ' + k] = measure(bin.subarray(o, o + n)).join('/');
console.log(Object.entries(out).map(([k, v]) => k + ' ' + v).join(', '));
