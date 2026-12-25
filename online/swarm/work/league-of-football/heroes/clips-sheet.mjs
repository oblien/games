import { readFileSync } from 'node:fs';
const G = '/home/games/online/games/league-of-football/';
const { loadGlb, modelPath, decode, skin, Raster, sheet } = await import(G + 'tools/render-portraits.mjs');
const { createPoser, parseClips } = await import(G + 'src/view/heroes/rig.js');
const head = JSON.parse(readFileSync(G + 'art/export/heroes/clips.json')), raw = readFileSync(G + 'art/export/heroes/clips.bin');
const bank = parseClips(head, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const id = process.argv[2] ?? 'kira', names = (process.argv[3] ?? 'idle,run').split(','), n = +(process.argv[4] ?? 8), side = process.argv[5] ?? 'side';
const m = loadGlb(modelPath(id)), tex = await decode(m.image, 512), p = createPoser(m, bank, ['kira','nova','zane'].includes(id) ? id : 'kira');
const cells = [];
for (const name of names) for (let i = 0; i < n; i++) {
  p.start(); const c = p.clips[name]; p.frame(name, c.loop ? i / n : i / (n - 1)); p.fk();
  const eye = side === 'side' ? [3.6, 1.3, 1.2] : side === 'front' ? [0.6, 1.2, 3.8] : [-1.2, 1.6, -3.6];
  const r = new Raster(190, 220, { eye, at: [0, 0.8, 0], fov: 34 });
  r.mesh({ ...skin(m, p.P, p.Q), uv: m.uv, index: m.index }, { tex }); r.floor();
  cells.push({ raster: r, label: name + ' ' + (c.loop ? (i / n).toFixed(2) : (i / (n - 1)).toFixed(2)) });
}
await sheet(cells, n, process.argv[6] ?? '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/league-of-football/clips.jpg');
