// main-thread cost of starting a song: how long does createSongPlayer block?
import { FakeContext } from './strict-ctx.mjs';
import { createSongPlayer, songs } from '/home/games/online/shared/music-engine.js';
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
for (let round = 0; round < 2; round++) for (const [id, song] of Object.entries(songs)) {
  const ctx = new FakeContext(), t = cpu(); let jobs = 0;
  const p = createSongPlayer({ ctx, song, out: ctx.createGain(), render: () => (jobs++, new Promise(() => {})), toBuffer: (x) => x, seed: 7 });
  if (round) console.log(id.padEnd(12), (cpu() - t).toFixed(1).padStart(6), 'ms cpu', jobs, 'jobs'); else if (id === 'sunny') console.log('cold first song', (cpu() - t).toFixed(1), 'ms cpu');
  p.stop(0);
}
process.exit(0);
