// Trial encodes only (into work/diet): how small does each group get at a phone-safe resolution? node diet.mjs <assets>
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const req = createRequire('/home/games/node_modules/'); const sharp = req('sharp'); sharp.concurrency(2);
const R = process.argv[2], O = process.argv[3]; const tot = {};
const add = (g, a, b, px) => { const t = (tot[g] ??= [0, 0, 0]); t[0] += a; t[1] += b; t[2] += px * 4 * 1.333 / 1048576; };
for (const [g, d, max] of [['world', 'world/tex', 2048], ['world2', 'world2/tex', 2048], ['vfx', '.', 1024]]) for (const f of fs.readdirSync(path.join(R, d)).filter(f => f.endsWith('.webp'))) { const p = path.join(R, d, f); const m = await sharp(p).metadata(); const normal = /_n\.webp$/.test(f), lm = /^lm_|_maske|_mask|noise/.test(f), sky = /^sky/.test(f);
  const cap = sky ? 4096 : lm ? 2048 : m.width >= 4096 ? max : m.width >= 2048 ? max / 2 : 1024; const k = Math.min(1, cap / m.width); const w = Math.round(m.width * k), h = Math.round(m.height * k);
  const b = await sharp(p).resize(w, h, { kernel: 'lanczos3', fastShrinkOnLoad: false }).webp({ quality: normal ? 82 : lm ? 90 : 78, alphaQuality: 80, effort: 4, smartSubsample: normal }).toBuffer(); fs.mkdirSync(path.join(O, g), { recursive: true }); fs.writeFileSync(path.join(O, g, f), b); add(g, fs.statSync(p).size, b.length, w * h); }
{ // icon atlas 128px, all 175 in one file; 64px variant is just the same atlas downscaled by CSS
  const fsx = fs.readdirSync(R + '/ui/icons').filter(f => f.endsWith('.webp')); const S = 128, C = 14, rows = Math.ceil(fsx.length / C); const comp = []; for (const [i, f] of fsx.entries()) comp.push({ input: await sharp(path.join(R, 'ui/icons', f)).resize(S, S).toBuffer(), left: (i % C) * S, top: Math.floor(i / C) * S });
  const b = await sharp({ create: { width: C * S, height: rows * S, channels: 4, background: '#0000' } }).composite(comp).webp({ quality: 82, effort: 4 }).toBuffer(); fs.writeFileSync(O + '/icons.webp', b); add('icons(305->1 file)', fsx.reduce((s, f) => s + fs.statSync(path.join(R, 'ui/icons', f)).size, 0) + 355980, b.length, C * S * rows * S); }
for (const g in tot) console.log(g.padEnd(20), (tot[g][0] / 1048576).toFixed(2) + 'MB ->', (tot[g][1] / 1048576).toFixed(2) + 'MB', 'gpu', tot[g][2].toFixed(0) + 'MB');
