// how long does starting a song block now? longest single slice on the main thread, in CPU time
import { FakeContext } from './strict-ctx.mjs';
import { createSongPlayer, songs } from '/home/games/online/shared/music-engine.js';
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
for (let round = 0; round < 2; round++) for (const [id, song] of Object.entries(songs)) {
  const ctx = new FakeContext(); let jobs = 0, worst = 0, slices = 0, t = cpu();
  const real = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => real(() => { const c = cpu(); f(...a); queueMicrotask(() => queueMicrotask(() => { worst = Math.max(worst, cpu() - c); slices++; })); }, ms);
  const p = createSongPlayer({ ctx, song, out: ctx.createGain(), render: () => (jobs++, new Promise((r) => real(() => r({ channels: [new Float32Array(10)], sampleRate: 44100, loop: false, hz: 440 }), 1))), toBuffer: () => ctx.createBuffer(1, 10, 44100), seed: 7 });
  const first = cpu() - t; await p.ready; const soon = jobs; await new Promise((r) => real(r, 250)); globalThis.setTimeout = real;
  if (round || id === 'sunny') console.log(round ? 'warm' : 'cold', id.padEnd(12), 'first', first.toFixed(1), 'ms, longest later slice', worst.toFixed(1), 'ms,', slices, 'slices,', soon, 'samples before start,', jobs, 'in all');
  p.stop(0);
}
process.exit(0);
