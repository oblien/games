// One atlas for all ability, boon and award icons plus class portraits: node art/tools/icons.mjs
// Out: art/export/ui/icons.webp (12 columns, 128 px cells) and src/ui/icons.js { ICONS: { name: index }, COLUMNS, CELL }, portraits.webp (5 x 256 px)
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { library } from '../../../../shared/build.mjs';
import { ABILITIES, STRIKE_ICONS } from '../../src/data/abilities.js';
import { AWARDS } from '../../src/data/awards.js';
import { BOONS, TWISTS } from '../../src/data/boons.js';
import { CLASSES, CLASS_IDS } from '../../src/data/classes.js';

const here = dirname(fileURLToPath(import.meta.url)), out = join(here, '../export/ui'), source = library('claudecraft-arena/assets/ui');
const FILES = { icebolt: 'frostbolt' }, CELL = 128, COLUMNS = 12;
mkdirSync(out, { recursive: true });
sharp.concurrency(2);
const names = [...new Set([...Object.values(ABILITIES).map((a) => a.icon), ...Object.values(STRIKE_ICONS), 'brytfri', 'krigsbrol', 'forvandling', 'avvaepning', ...BOONS.map((b) => b.icon), ...TWISTS.map((t) => t.icon), ...AWARDS.map((a) => a.icon)])];
const cells = await Promise.all(names.map((n) => sharp(join(source, 'icons', (FILES[n] ?? n) + '.webp')).resize(CELL, CELL, { fit: 'cover' }).toBuffer()));
const atlas = sharp({ create: { width: COLUMNS * CELL, height: Math.ceil(names.length / COLUMNS) * CELL, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } });
await atlas.composite(cells.map((input, i) => ({ input, left: (i % COLUMNS) * CELL, top: Math.floor(i / COLUMNS) * CELL }))).webp({ quality: 82, effort: 5 }).toFile(join(out, 'icons.webp'));
const faces = await Promise.all(CLASS_IDS.map((c) => sharp(join(source, 'portraits', CLASSES[c].model + '.webp')).resize(256, 256, { fit: 'cover' }).toBuffer()));
await sharp({ create: { width: 256 * faces.length, height: 256, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(faces.map((input, i) => ({ input, left: i * 256, top: 0 }))).webp({ quality: 86, effort: 5 }).toFile(join(out, 'portraits.webp'));
await sharp(join(source, 'kart.webp')).resize(256).webp({ quality: 82 }).toFile(join(out, 'map-tusk.webp'));
await sharp(join(source, 'kart-lovegarden.webp')).resize(256).webp({ quality: 82 }).toFile(join(out, 'map-lion.webp'));
await sharp(join(source, 'laster.webp')).resize(1280).webp({ quality: 78 }).toFile(join(out, 'gate.webp'));
writeFileSync(join(here, '../../src/ui/icons.js'), `// Written by art/tools/icons.mjs. Cell of an icon in assets/ui/icons.webp, ${COLUMNS} columns of ${CELL} px. Portraits: assets/ui/portraits.webp, order of CLASS_IDS, 256 px.\nexport const COLUMNS = ${COLUMNS}, CELL = ${CELL}, ROWS = ${Math.ceil(names.length / COLUMNS)};\nexport const ICONS = ${JSON.stringify(Object.fromEntries(names.map((n, i) => [n, i])))};\n`);
console.log(names.length + ' icons');
