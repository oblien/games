import { existsSync } from 'node:fs';
import sharp from '/home/games/node_modules/sharp/lib/index.js';
const G = '/home/games/online/games/league-of-football/';
const { loadGlb, modelPath, decode, skin, Raster, sheet, hex } = await import(G + 'tools/render-portraits.mjs');
const { createPoser } = await import(G + 'src/view/heroes/rig.js');
const { bank } = await import('./pose-sheet.mjs');
const TEAM = ['#2e8bff', '#ff3b4e'].map(hex), ACC = { kira: '#ffffff', nova: '#160a22', zane: '#ffd84d' };
const ids = (process.argv[2] ?? 'kira,nova,zane').split(','), out = process.argv[3] ?? '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/league-of-football/kits.jpg';
const cells = [];
for (const id of ids) {
  const m = loadGlb(modelPath(id)), tex = await decode(m.image, 512), mask = await decode(G + 'art/export/heroes/mask_' + id + '.webp'), p = createPoser(m, bank, ['kira', 'nova', 'zane'].includes(id) ? id : 'kira');
  p.start(); p.frame('idle', 0); p.fk(); const g = { ...skin(m, p.P, p.Q), uv: m.uv, index: m.index };
  for (const team of [0, 1]) for (const yaw of [0.35, Math.PI + 0.35]) { const r = new Raster(230, 330, { eye: [0, 1.15, 3.9], at: [0, 0.9, 0], fov: 29 }); r.floor(); r.mesh(g, { tex, mask, main: TEAM[team], trim: hex(ACC[id] ?? '#ffffff'), yaw }); r.ink(0.03, 0.4); cells.push({ raster: r, label: id + ' ' + (team ? 'red' : 'blue') }); }
  // 40 px test
  const small = new Raster(230, 330, { eye: [0, 5.8, 10.5], at: [0, 0.6, 0], fov: 48 * 330 / 720 * 1.0 }); small.floor([0.03, 0.14, 0.06]);
  for (const [i, x] of [-1.6, -0.55, 0.55, 1.6].entries()) small.mesh(g, { tex, mask, main: TEAM[i & 1], trim: hex(ACC[id] ?? '#ffffff'), at: [x, 0, i > 1 ? 0 : -0.3], yaw: i > 1 ? Math.PI : 0.3 });
  cells.push({ raster: small, label: id + ' game size' });
}
await sheet(cells, 5, out);
