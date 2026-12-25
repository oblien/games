import { play } from '/home/games/online/games/dune-spice-run/tools/matches.mjs';
const n = +process.argv[2] || 8; const L = [0.5, 0.35, 0.65, 0.45, 0.55, 0.4, 0.6, 0.5, 0.3, 0.7, 0.5, 0.45];
const c0 = process.cpuUsage(); play(3, n, L.slice(0, n), +process.argv[3] || 120); const c = process.cpuUsage(c0);
console.log(n, 'people', ((c.user + c.system) / 1000 / ((+process.argv[3] || 120) * 30)).toFixed(3), 'ms CPU per step');
