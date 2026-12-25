// longest single note render per instrument type (matters only where workers are refused)
import { synthKernel } from '/home/games/online/shared/audio-library.js';
import { instrumentKernel, instruments, drums } from '/home/games/online/shared/music-engine.js';
const dsp = synthKernel(), band = instrumentKernel(dsp), rows = [];
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
for (let r = 0; r < 2; r++) for (const [n, s] of [...Object.entries(instruments), ...Object.entries(drums).map(([k, v]) => ['drum ' + k, { type: 'drum', recipe: v.recipe }])]) { const t = cpu(); band.render(s, 48, 44100, 1); if (r) rows.push([cpu() - t, n]); }
rows.sort((a, b) => b[0] - a[0]); console.log(rows.slice(0, 14).map(([t, n]) => `${n} ${t.toFixed(0)}ms`).join(', '), '| median', rows[rows.length >> 1][0].toFixed(1));
