import { fakes } from '/tmp/claude-0/s/473610495019/scratchpad/work/posljednji-junak-3d/scripts/fakedom.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const { g } = fakes();
globalThis.document = g.document; try { globalThis.window = g; } catch {}
const { build } = await import('/home/games/node_modules/esbuild/lib/main.js');
const r = await build({ stdin: { contents: "export * from './sim-more.mjs'; export * from './view-more.mjs';", resolveDir: process.cwd() }, bundle: true, format: 'esm', write: false, nodePaths: ['/home/games/node_modules'], platform: 'neutral', mainFields: ['module', 'main'] });
writeFileSync('bundle.mjs', r.outputFiles[0].text);
const L = await import('./bundle.mjs');
L.Vo(); L.DM(); L.Lx();
const M = L._e;
const old = JSON.parse(readFileSync('/tmp/claude-0/s/473610495019/scratchpad/work/posljednji-junak-3d/baked-rocks.json', 'utf8'));
let same = 0, special = 0, bridge = 0;
M.forEach((m, i) => { if (m.rocks.length === old[i].length && m.rocks.every((r, k) => r.x === old[i][k].x && r.y === old[i][k].y && r.r === old[i][k].r && r.kind === old[i][k].kind)) same++; for (const r of m.rocks) { if (L.Gm.get(r)) special++; if (L.ro.get(r)) bridge++; } });
console.log('maps', M.length, 'same colliders as the baked list', same, 'special places', special, 'bridge parts', bridge);
console.log(Object.keys(M[0]), Object.keys(M[20]));
console.log(JSON.stringify(M.map((m) => [m.place, m.title, m.mission, m.weather, m.intensity, m.par, m.tone, m.night, m.roads.length])));
console.log(JSON.stringify(M[2]).slice(0, 1500));
globalThis.__L = L;
export { L };
