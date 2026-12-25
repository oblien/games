// node build.mjs             ->  dist/site (html package) and dist/cover.jpg
// node build.mjs demo cast   ->  dist-demo-cast/site from test/demo/cast.js, one part of the game on its own
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../../shared/build.mjs';

const dir = import.meta.dirname, models = join(dir, 'art/export');
const [what, name = 'cast'] = process.argv.slice(2), demo = what === 'demo';
await build({
  dir,
  format: 'html',
  entry: demo ? 'test/demo/' + name + '.js' : 'src/main.js',
  css: existsSync(join(dir, 'src/style.css')) ? 'src/style.css' : null,
  out: demo ? 'dist-demo-' + name : undefined,
  background: '#0f2b33',
  // This folder has a node_modules of its own. Without the alias the bundle would carry three twice.
  alias: { three: join(dir, 'node_modules/three') },
  files: existsSync(models) ? { 'assets/': 'art/export/' } : {},
});
