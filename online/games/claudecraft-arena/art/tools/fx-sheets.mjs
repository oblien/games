// Shrinks the captured effect sheets: node art/tools/fx-sheets.mjs   Out: art/export/fx/{shapes,puff,ground,circles,noise}.webp
import { mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { library } from '../../../../shared/build.mjs';

const out = join(dirname(fileURLToPath(import.meta.url)), '../export/fx'), source = library('claudecraft-arena/assets'), files = readdirSync(source);
mkdirSync(out, { recursive: true });
sharp.concurrency(2);
for (const [name, size, quality] of [['shapes', 1024, 80], ['puff', 1024, 78], ['ground', 1024, 78], ['circles', 1024, 80], ['noise', 512, 80]]) {
  const file = files.find((f) => f.startsWith(name + '-') && f.endsWith('.webp')), image = sharp(join(source, file)), meta = await image.metadata();
  const info = await image.resize({ width: size, withoutEnlargement: true }).webp({ quality, alphaQuality: 88, effort: 5 }).toFile(join(out, name + '.webp'));
  console.log(name, meta.width + 'x' + meta.height, '->', info.width + 'x' + info.height, (info.size / 1024).toFixed(0) + ' KB', meta.hasAlpha ? 'alpha' : '');
}
