import { ARENAS, GARDENS, buildArena, homesFor, collide, distAt, surfaceAt, setProp, cellsOf, WHAT, sizeFor } from '/home/games/online/games/rainbow-mower/src/sim/arenas.js';
import { Lawn, paintHomes, encodeCells, decodeCells, encodeLawn, decodeLawn } from '/home/games/online/games/rainbow-mower/src/sim/lawn.js';
const pic = (a, homes = []) => {
  const sym = ['.', '#', '~', '%', 'H', 'h', '$', 's', 'i', '=', 'p', 'G', 'O', '&', '8'];
  const rows = [];
  for (let j = 0; j < a.H; j += 2) { let r = ''; for (let i = 0; i < a.W; i++) { const k = j * a.W + i; r += a.what[k] ? sym[a.what[k]] : a.size[0] === 'g' ? String(a.bed[k]) : '.'; } rows.push(r.split('')); }
  const put = (x, z, c) => { const j = Math.floor((z + a.h / 2) / 0.5 / 2), i = Math.floor((x + a.w / 2) / 0.5); if (rows[j]) rows[j][i] = c; };
  homes.forEach((h, k) => put(h.x, h.z, String.fromCharCode(65 + k)));
  a.spots.forEach((h) => put(h.x, h.z, '*'));
  a.golds.forEach((h) => put(h.x, h.z, '+'));
  return rows.map((r) => r.join('')).join('\n');
};
for (const id of Object.keys(ARENAS)) for (const [size, n] of [['s', 3], ['m', 5], ['l', 6], ['xl', 8]]) {
  const t = performance.now(), a = buildArena(id, size), ms = performance.now() - t;
  const homes = homesFor(a, Array.from({ length: n }, () => ({ team: 0 })));
  let min = 99; for (let i = 0; i < homes.length; i++) for (let j = 0; j < i; j++) min = Math.min(min, Math.hypot(homes[i].x - homes[j].x, homes[i].z - homes[j].z));
  console.log(a.key, a.w + 'x' + a.h, 'N', a.N, 'mow', a.mowable, 'spots', a.spots.length, 'golds', a.golds.length, 'stalls', a.stalls.length, 'homeDist', min.toFixed(1), 'homeRoom', Math.min(...homes.map((h) => distAt(a, h.x, h.z))).toFixed(1), ms.toFixed(1) + 'ms');
  if (size === 'l') console.log(pic(a, homes));
}
for (const [size, n] of [['f1', 2], ['f2', 4], ['f3', 8]]) { const a = buildArena('moat', size); const homes = homesFor(a, Array.from({ length: n }, (_, k) => ({ team: k % 2 }))); console.log(a.key, a.w + 'x' + a.h, 'mow', a.mowable, 'spots', a.spots.length); if (size === 'f2') console.log(pic(a, homes)); }
for (const [size, n] of [['g1', 1], ['g4', 4], ['g8', 8]]) { const a = buildArena('prism', size); const homes = homesFor(a, Array.from({ length: n }, () => ({ team: 0 }))); const c = {}; for (let i = 0; i < a.N; i++) if (a.grass[i]) c[a.bed[i]] = (c[a.bed[i]] || 0) + 1; console.log(a.key, a.w + 'x' + a.h, 'mow', a.mowable, JSON.stringify(c)); if (size === 'g4') console.log(pic(a, homes)); }
