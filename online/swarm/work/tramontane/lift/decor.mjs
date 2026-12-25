import { lift, cut, idents } from './lift.mjs';
import { writeFileSync } from 'node:fs';
const G = '/home/games/online/games/tramontane/';
// 1. rock, stump and trunk shapes as compact data
const data = new Function(`const ${cut('o', 1258, 3391).replace(/^\s*/, '').replace(/,\s*$/, ';')} return { q0, C0, _0 };`)();
const line = (rows) => '[' + rows.map((r) => '[' + r.join(',') + ']').join(',') + ']';
writeFileSync(G + 'src/sim/shapes.js', `// Outlines the original measured on its own models, so that wheels hit what the eye sees.
// ROCKS[kind] and STUMP: points [x, y, z] of the mesh at size 1. TRUNKS[kind]: [height, x, z, radius] up the stem of each tree model.
export const ROCKS = [
${data.q0.map((r) => '  ' + line(r)).join(',\n')},
];
export const STUMP = ${line(data.C0)};
export const TRUNKS = [
${data._0.map((r) => '  ' + line(r)).join(',\n')},
];
`);
const N = { W: 'noise', D: 'fbm', j: 'hash', E: 'clamp', L: 'smooth', e0: 'mix' };
// 2. where everything stands
lift({ out: G + 'src/sim/decor.js',
  parts: ['const ' + cut('o', 3392, 3412).trim().replace(/;$/, ';'), cut('o', 3414, 3466), cut('o', 4031, 4036), cut('o', 4038, 4322)],
  dedent: 2,
  table: { ...N, _: 'CONTOUR', z0: 'TURN', w0: 'trunkAt', _0: 'TRUNKS', k0: 'fitTree', A0: 'fitRock', s0: 'woods', G0: 'scatter', U0: 'rockShape', H0: 'STUMP' },
  head: `// Where trees, rocks, stumps, ferns, posts, tape, flags and spectators stand. Lifted from the original's world worker.
// No random numbers: everything follows from the trail and hash(), so host, guest, worker and tests get the same forest.
// scatter(track) -> { arbres, rochers, petits, piquets, rubans, segments, poteaux, drapeaux, public, panneaux }. Obstacles takes exactly this object.
import { fbm, hash, clamp, smooth } from './noise.js';
import { ROCKS, STUMP, TRUNKS } from './shapes.js';
const rockShape = (kind) => ROCKS[kind];
`, foot: `
export { scatter, woods };
` });
// 3. meshes of ground and grass, only used by the worker
lift({ out: G + 'src/world/worker/terrain.js', parts: [cut('o', 4323, 4332), cut('o', 4333, 4658)], dedent: 2, table: { ...N, s0: 'woods', W0: 'Terrain', X: 'TILE', Y: 'FAR_TILE' },
  head: `// Ground meshes in tiles, near and far. Lifted from the original's world worker, unchanged.
import { noise, fbm, clamp, smooth, mix } from '../../sim/noise.js';
import { woods } from '../../sim/decor.js';
`, foot: `
export { Terrain };
` });
lift({ out: G + 'src/world/worker/grass.js', parts: ['const K = 32, u0 = 0.4;', cut('o', 4659, 4684), cut('o', 4685, 4851)], dedent: 2, table: { ...N, s0: 'woods', V0: 'Grass' },
  head: `// Grass blades along the trail, one buffer per stretch. Lifted from the original's world worker, unchanged.
import { noise, fbm, hash, clamp, smooth, mix } from '../../sim/noise.js';
import { woods } from '../../sim/decor.js';
`, foot: `
export { Grass };
` });
