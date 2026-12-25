// sample memory and synthesis time per song
import { synthKernel } from '/home/games/online/shared/audio-library.js';
import { instrumentKernel, instruments, drums, songs, createComposer } from '/home/games/online/shared/music-engine.js';
const dsp = synthKernel(), band = instrumentKernel(dsp), only = process.argv.slice(2);
for (const [id, song] of Object.entries(songs)) {
  if (only.length && !only.includes(id)) continue;
  const needs = new Map();
  for (const heat of [0, 0.5, 1]) { const c = createComposer(song, 7); let bars = 0; for (const f of c.form) bars += c.section(f).bars; for (let i = 0; i < bars; i++) for (const n of c.next(heat).notes) { const spec = n.lane ? { type: 'drum', recipe: drums[n.lane].recipe } : instruments[n.track.inst], grid = spec.grid ?? 4, root = n.lane ? 60 : Math.round(n.midi / grid) * grid; for (let k = 0; k < (n.lane ? 2 : 1); k++) needs.set((n.lane || n.track.inst) + ':' + root + ':' + k, [spec, root, k + 1, n.lane || n.track.inst]); } }
  const by = {}; let bytes = 0; const t = process.cpuUsage();
  for (const [spec, root, seed, name] of needs.values()) { const r = band.render(spec, root, 44100, seed), b = r.channels.length * r.channels[0].length * 4; bytes += b; (by[name] ??= [0, 0])[0] += b; by[name][1]++; }
  const u = process.cpuUsage(t);
  console.log(id.padEnd(12), String(needs.size).padStart(4), 'samples', (bytes / 1048576).toFixed(1).padStart(5), 'MB', ((u.user + u.system) / 1000).toFixed(0).padStart(5), 'ms cpu  ', Object.entries(by).sort((a, b) => b[1][0] - a[1][0]).slice(0, 6).map(([k, v]) => `${k} ${(v[0] / 1048576).toFixed(1)}/${v[1]}`).join(', '));
}
