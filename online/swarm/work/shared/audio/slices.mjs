// how long does one uninterruptible piece take? (cpu time)
import { library, groups, synthKernel } from '/home/games/online/shared/audio-library.js';
import { instrumentKernel, instruments, createComposer, songs } from '/home/games/online/shared/music-engine.js';
const dsp = synthKernel(), band = instrumentKernel(dsp), rows = [];
for (let pass = 0; pass < 2; pass++) { rows.length = 0; for (const [g, set] of Object.entries(library)) for (const [n, r] of Object.entries(set)) { const w = dsp.steps({ ...groups[g], ...r }, 44100, 1); let worst = 0, total = 0, x; do { const a = process.cpuUsage(); x = w.next(); const b = process.cpuUsage(a), ms = (b.user + b.system) / 1000; worst = Math.max(worst, ms); total += ms; } while (!x.done); rows.push([n, worst, total]); } }
rows.sort((a, b) => b[1] - a[1]);
console.log(rows.slice(0, 12).map((r) => `${r[0]} worst ${r[1].toFixed(0)} of ${r[2].toFixed(0)}`).join('\n'));
const n = []; for (const [k, i] of Object.entries(instruments)) { const a = process.cpuUsage(); band.render(i, 60, 44100, 1); const b = process.cpuUsage(a); n.push([k, (b.user + b.system) / 1000]); }
n.sort((a, b) => b[1] - a[1]); console.log('notes', n.slice(0, 10).map((r) => r[0] + ' ' + r[1].toFixed(0)).join(', '));
