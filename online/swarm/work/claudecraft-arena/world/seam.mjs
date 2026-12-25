// One-off: remove the bright line at azimuth 0 and 180 from the pictures already painted.
import { createRequire } from 'node:module';
const require = createRequire('/home/games/package.json'); const sharp = require('sharp');
const E = '/home/games/online/games/claudecraft-arena/art/export/world/';
for (const id of ['tusk', 'lion']) for (const [k, left] of [[0, true], [1, false], [2, true], [3, false]]) {
  const f = E + id + '/pano_' + k + '.webp', { data, info } = await sharp(f).raw().toBuffer({ resolveWithObject: true }), { width: w, height: h, channels: c } = info;
  for (let y = 0; y < h; y++) for (let n = 0; n < 4; n++) { const x = left ? n : w - 1 - n, from = left ? 5 : w - 6; for (let i = 0; i < c; i++) data[(y * w + x) * c + i] = data[(y * w + from) * c + i]; }
  await sharp(data, { raw: info }).webp({ quality: 86, effort: 5, smartSubsample: true }).toFile(f);
}
