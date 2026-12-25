import { buildArena, homesFor, sizeFor, WHAT } from '/home/games/online/games/rainbow-mower/src/sim/arenas.js';
const [id, mode, n] = process.argv.slice(2);
const a = buildArena(id, sizeFor(mode, Number(n)));
const homes = homesFor(a, Array.from({ length: Number(n) }, (_, i) => ({ team: i % 2 })));
const count = Array(9).fill(0);
for (let i = 0; i < a.N; i++) if (a.grass[i]) count[a.bed[i]]++;
console.log(a.key, a.w, a.h, 'mowable', a.mowable, 'beds', count.join(' '), 'props', a.props.length);
const ch = ' #~L=H▒.*__G@$S';
for (let j = 0; j < a.H; j += 2) {
  let row = '';
  for (let i = 0; i < a.W; i++) {
    const k = j * a.W + i, x = (i + 0.5) / 2 - a.w / 2, z = (j + 0.5) / 2 - a.h / 2;
    const h = homes.findIndex((q) => Math.hypot(q.x - x, q.z - z) < 0.8);
    const s = a.spots.findIndex((q) => Math.hypot(q.x - x, q.z - z) < 0.6), g = a.golds.findIndex((q) => Math.hypot(q.x - x, q.z - z) < 0.6);
    row += h >= 0 ? 'P' : s >= 0 ? 'o' : g >= 0 ? '+' : a.grass[k] ? (a.bed[k] ? String(a.bed[k]) : a.block[k] ? '|' : ',') : ch[a.what[k]];
  }
  console.log(row);
}
