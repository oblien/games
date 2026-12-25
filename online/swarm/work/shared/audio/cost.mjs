import { library, groups, synthKernel } from '/home/games/online/shared/audio-library.js';
import { instrumentKernel, instruments, drums } from '/home/games/online/shared/music-engine.js';
const cpu = (f) => { const a = process.cpuUsage(); f(); const b = process.cpuUsage(a); return (b.user + b.system) / 1000; };
const dsp = synthKernel(), band = instrumentKernel(dsp);
const all = []; for (const [g, set] of Object.entries(library)) for (const [n, r] of Object.entries(set)) all.push([n, { ...groups[g], ...r }]);
const only = process.argv[2];
for (let pass = 0; pass < 2; pass++) {
  const rows = [];
  for (const [n, r] of all) { if (only && n !== only) continue; rows.push([n, cpu(() => dsp.render(r, 44100, 1))]); }
  rows.sort((a, b) => b[1] - a[1]);
  console.log('pass', pass, 'total cpu', rows.reduce((a, r) => a + r[1], 0).toFixed(0), 'ms; slowest', rows.slice(0, 8).map((r) => r[0] + ' ' + r[1].toFixed(0)).join(', '));
}
const x = new Float32Array(44100 * 4).map(() => Math.random() - 0.5);
console.log('loudness 4s', cpu(() => dsp.loudness([x], 44100)).toFixed(1), 'filter 4s', cpu(() => dsp.filter(x.slice(), 'hp', 450, 0.7, 44100)).toFixed(1), 'presence', cpu(() => dsp.presence([x.slice()], 44100, false, -40)).toFixed(1));
