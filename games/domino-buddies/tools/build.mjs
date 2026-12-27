// Puts the whole game into one file, index.html.   node games/domino-buddies/tools/build.mjs
// Needs esbuild once, from the root of the repository:   npm install --no-save esbuild@0.28.2
import { build, transform } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), read = (f) => readFileSync(new URL(f, root), 'utf8');
const font = (name) => `data:font/woff2;base64,${readFileSync(new URL(`fonts/baloo-bhaijaan-2-${name}.woff2`, root)).toString('base64')}`;
const css = (await transform(read('src/style.css'), { loader: 'css', minify: true, target: 'safari16' })).code.replace('LATIN', () => font('latin')).replace('ARABIC', () => font('arabic'));
const { outputFiles: [js] } = await build({ entryPoints: [new URL('src/main.js', root).pathname], bundle: true, format: 'iife', target: 'es2022', minify: true, write: false, charset: 'utf8' });
const page = read('src/index.html').replace('/*STYLE*/', () => css).replace('/*SCRIPT*/', () => js.text.replace(/<\/script/gi, '<\\/script'));
if (/https?:\/\/(?!www\.w3\.org)/.test(page.replace(/base64,[^)]*/g, ''))) throw Error('the page asks for something outside');
writeFileSync(new URL('index.html', root), page);
console.log('index.html', (page.length / 1024).toFixed(0), 'kB');
