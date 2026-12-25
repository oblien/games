// node build.mjs            the game -> dist/site, dist/referee.mjs
// node build.mjs --lab hud  the real HUD with stand-ins for everything else -> dist-lab/hud (also: world, actors, jobs, audio, plain, or several: --lab world,actors)
import { mkdirSync, copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as esbuild } from 'esbuild';
import { build, library } from '../../shared/build.mjs';

const dir = dirname(fileURLToPath(import.meta.url)), PARTS = ['world', 'actors', 'hud', 'jobs', 'audio'];
const at = process.argv.indexOf('--lab'), lab = at > 0 ? process.argv[at + 1] : null, real = lab ? lab.split(',') : PARTS;
const alias = Object.fromEntries(PARTS.map((part) => ['@' + part, join(dir, real.includes(part) ? 'src/' + part + '/index.js' : 'dev/plain/' + part + '.js')]));
// Packaged files: path in the package -> source. Every one of them is listed in art/CREDITS.md.
const files = {
  'fonts/lilita.woff2': library('rainbow-mower/assets/lilita-one-latin-400-normal-87r-Z-Re.woff2'),
  'fonts/nunito-800.woff2': library('rainbow-mower/assets/nunito-latin-800-normal-Dz8SOQK_.woff2'),
};
if (existsSync(join(dir, 'art/package'))) files['art/'] = 'art/package';

const out = lab ? 'dist-lab/' + lab.replaceAll(',', '-') + '/dist' : 'dist';
await build({ dir, format: 'html', entry: 'src/main.js', css: null, files, background: '#071733', alias, out, maxMB: 12, quiet: !!lab });
if (lab) {
  copyFileSync(join(dir, 'onvo.json'), join(dir, out, '../onvo.json'));
  console.log('Lab build: ' + join(dir, out, '..'));
} else {
  // The trusted referee for operators: one file, no dependencies.
  mkdirSync(join(dir, 'dist'), { recursive: true });
  const result = await esbuild({ absWorkingDir: dir, entryPoints: ['src/net/referee-entry.mjs'], bundle: true, write: false, format: 'esm', platform: 'node', target: 'node22', legalComments: 'none' });
  writeFileSync(join(dir, 'dist/referee.mjs'), result.outputFiles[0].text);
}
