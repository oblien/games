// node build.mjs               the game          -> dist/
// node build.mjs --dev world   one dev page      -> dist/dev/world/dist/   (src/dev/world.js, runs on the puppet show, no net)
//   look at it: node /home/games/online/testkit/cli.mjs shot <this folder>/dist/dev/world --solo --view desktop,phone --out <dir>
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { build, library } from '../../shared/build.mjs';

const dir = import.meta.dirname;
const files = {
  'assets/snd/': library('store-clerk/snd'),
  'assets/fonts/': library('store-clerk/fonts'),
};
const at = process.argv.indexOf('--dev');
if (at < 0) await build({ dir, format: 'html', files, background: '#ff6f5e' });
else {
  const key = process.argv[at + 1];
  if (!/^[a-z-]+$/.test(key ?? '')) throw Error('node build.mjs --dev <name of a file in src/dev>');
  const home = join('dist', 'dev', key);
  mkdirSync(join(dir, home), { recursive: true });
  copyFileSync(join(dir, 'onvo.json'), join(dir, home, 'onvo.json'));
  await build({ dir, format: 'html', entry: 'src/dev/' + key + '.js', files, background: '#ff6f5e', out: join(home, 'dist') });
}
