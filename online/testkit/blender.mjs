// Headless Blender with a CPU slot. node blender.mjs script.py [-- args for the script]
import { spawn } from 'node:child_process';
import { acquire } from './slots.mjs';
import { blenderPath as bin } from './config.mjs';

const [script, ...rest] = process.argv.slice(2);
if (!script) throw Error('Usage: node blender.mjs script.py [-- args]');
const seconds = Number(process.env.BLENDER_SECONDS || 240);
const release = await acquire('blender ' + script.split('/').pop(), { kind: 'cpu' });
const child = spawn('nice', ['-n', '10', bin, '--background', '--factory-startup', '--threads', '3', '--python-exit-code', '1', '--python', script, ...rest], {
  stdio: ['ignore', 'pipe', 'pipe'],
});
const timer = setTimeout(() => {
  console.error('Blender time limit of ' + seconds + ' s reached');
  child.kill('SIGKILL');
}, seconds * 1000);
// Blender prints a line per sample and per saved part. Keep the useful ones.
const quiet = /^(Fra:|Saved:|\s*$|Time:|Blender \d|Read prefs|\d\d:\d\d:\d\d \| INFO: (Draco|Extracting|Primitives))/;
for (const stream of [child.stdout, child.stderr]) {
  let rest = '';
  stream.on('data', (d) => {
    const lines = (rest + d).split('\n');
    rest = lines.pop();
    for (const l of lines) if (!quiet.test(l)) console.log(l);
  });
}
child.on('close', (code) => {
  clearTimeout(timer);
  release();
  process.exit(code ?? 1);
});
