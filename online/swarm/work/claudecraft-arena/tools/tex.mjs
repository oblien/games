import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const req = createRequire('/home/games/node_modules/'); const sharp = req('sharp'); sharp.concurrency(2);
const R = process.argv[2]; const rows = []; let vram = {};
for (const d of ['.', 'world/tex', 'world2/tex', 'ui', 'ui/frames', 'ui/portraits', 'ui/icons', 'ui/icons/liten']) { const D = path.join(R, d); const agg = {};
  for (const f of fs.readdirSync(D)) if (f.endsWith('.webp')) { const p = path.join(D, f); const m = await sharp(p).metadata(); const s = fs.statSync(p).size; const g = d.startsWith('ui/icons');
    if (g) { const k = `${m.width}x${m.height}`; (agg[k] ??= [0, 0]); agg[k][0]++; agg[k][1] += s; } else console.log(`${d}/${f} ${m.width}x${m.height} a=${m.hasAlpha ? 1 : 0} ${(s / 1024).toFixed(0)}K gpu=${(m.width * m.height * 4 * 1.333 / 1048576).toFixed(1)}MB`);
    vram[d] = (vram[d] ?? 0) + m.width * m.height * 4 * 1.333 / 1048576; }
  for (const k in agg) console.log(d, k, 'n=' + agg[k][0], (agg[k][1] / 1024).toFixed(0) + 'K'); }
console.log('VRAM(MB, rgba8+mips):', Object.entries(vram).map(([k, v]) => k + '=' + v.toFixed(0)).join(' '));
