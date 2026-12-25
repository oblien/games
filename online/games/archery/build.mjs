// Builds the ONVO package. node build.mjs            -> dist/        what gets published
//                          node build.mjs --as core  -> dist-core/   a private build, so that several people can work and test at the same time
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { build, library } from '../../shared/build.mjs';

const dir = import.meta.dirname, files = {}, at = process.argv.indexOf('--as'), as = at > 0 ? process.argv[at + 1].replace(/[^a-z0-9-]/g, '') : '';
// art/files/*.mjs: unchanged files of the captured game, copied from the library. art/export/<folder>/: everything we baked or encoded ourselves.
for (const name of readdirSync(join(dir, 'art/files')).filter((f) => f.endsWith('.mjs')).sort()) Object.assign(files, (await import('./art/files/' + name)).default(library));
if (existsSync(join(dir, 'art/export')) && readdirSync(join(dir, 'art/export')).length) files['assets/'] = 'art/export/';
if (as) {
  // A game folder of its own: openLab({ game: '<this folder>/dist-core' }) finds manifest and build in it.
  mkdirSync(join(dir, 'dist-' + as), { recursive: true });
  copyFileSync(join(dir, 'onvo.json'), join(dir, 'dist-' + as, 'onvo.json'));
}
await build({ dir, format: 'html', entry: 'src/main.js', files, background: '#cfe6f5', maxMB: 25, out: as ? 'dist-' + as + '/dist' : 'dist' });
