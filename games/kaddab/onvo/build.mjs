// Makes upload/, the version of Kaddab for ONVO: online only, without bots. It connects to nothing and changes nothing in the game.
// Run from the repository folder, the first line only once:
//   npm ci --prefix games/kaddab/onvo
//   node games/kaddab/onvo/build.mjs
import { build, transform } from 'esbuild';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const from = fileURLToPath(new URL('../', import.meta.url)), out = fileURLToPath(new URL('upload/', import.meta.url));
await rm(out, { recursive: true, force: true });
await mkdir(out + 'fonts', { recursive: true });
const plugin = {
  name: 'for-onvo',
  setup(b) {
    // Nobody plays against the computer here, so its brain stays at home.
    b.onLoad({ filter: /\/bots\.js$/ }, () => ({ contents: 'export const pickTemper = () => null, decide = () => ({ call: true });', loader: 'js' }));
    // Inside ONVO's frame a script has no folder of its own: files are found from the page.
    b.onLoad({ filter: /\/(stage|folk|human|sound)\.js$/ }, async ({ path }) => {
      const text = await readFile(path, 'utf8'), next = text.replace(/new URL\('\.\.\/(\w+)\/', import\.meta\.url\)\.href/g, (_, folder) => `'./${folder}/'`);
      if (next === text) throw Error('nothing to replace in ' + path);
      return { contents: next, loader: 'js' };
    });
    // The rule text about bots is only for the version at home.
    b.onLoad({ filter: /\/words\.js$/ }, async ({ path }) => ({ contents: (await readFile(path, 'utf8')).replace(/^\s+(alone|aloneInfo|players|offline): .*\n/gm, (l) => (/offline/.test(l) ? l : '')), loader: 'js' }));
  },
};
const { outputFiles: [js] } = await build({ entryPoints: [from + 'assets/main.js'], bundle: true, format: 'iife', target: 'es2022', minify: true, write: false, charset: 'utf8', legalComments: 'inline', define: { 'globalThis.ONLY_ROOMS': 'true' }, plugins: [plugin] });
if (/import\.meta|with bots|ضد الكمبيوتر/.test(js.text)) throw Error('something of the version at home is still in it');
await writeFile(out + 'game.js', js.text);
const css = await transform((await readFile(from + 'fonts/fonts.css', 'utf8')).replaceAll('url(font_', 'url(fonts/font_') + (await readFile(from + 'assets/style.css', 'utf8')).replaceAll('url(../places/', 'url(places/'), { loader: 'css', minify: true, target: 'safari16' });
await writeFile(out + 'style.css', css.code);
for (const f of await readdir(from + 'fonts')) if (f.endsWith('.woff2') && css.code.includes(f)) await cp(from + 'fonts/' + f, out + 'fonts/' + f);
for (const f of ['folk', 'places', 'voices']) await cp(from + f, out + f, { recursive: true });
await cp(from + 'licenses', out + 'licenses', { recursive: true });
await cp(from + 'CREDITS.md', out + 'licenses/CREDITS.md');
let page = await readFile(from + 'index.html', 'utf8');
for (const [a, b] of [
  ['    <link rel="stylesheet" href="fonts/fonts.css" />\n', ''],
  ['href="assets/style.css"', 'href="style.css"'],
  ['    <link rel="icon" type="image/svg+xml" href="mark.svg" />\n', ''],
  ['<script type="module" src="assets/main.js"></script>', '<script src="game.js"></script>'],
]) { if (!page.includes(a)) throw Error('index.html has changed: ' + a); page = page.replace(a, b); }
await writeFile(out + 'index.html', page);
let all = 0;
for (const f of await readdir(out, { recursive: true, withFileTypes: true })) if (f.isFile()) all += (await readFile(f.parentPath + '/' + f.name)).length;
console.log('upload/', (all / 1e6).toFixed(2), 'MB · for ONVO, without bots');
