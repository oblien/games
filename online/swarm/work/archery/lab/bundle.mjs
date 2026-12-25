import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const req = createRequire('/home/games/node_modules/'); const esbuild = req('esbuild');
const A = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/archery/', V = A + 'src/vendor/three/';
const three = { name: 'three', setup(b) {
  b.onResolve({ filter: /^three$/ }, () => ({ path: V + 'three.module.min.js' }));
  b.onResolve({ filter: /^three\/addons\// }, a => ({ path: V + a.path.slice('three/addons/'.length) }));
  b.onResolve({ filter: /\?v=/ }, a => ({ path: path.resolve(a.resolveDir, a.path.replace(/\?.*/, '')) }));
} };
const S = A + 'src/';
fs.writeFileSync('entry-war.mjs', `
export { default as THREE } from '${S}shared/three.js'; export { createWar } from '${S}war/index.js'; export { createCosmetics } from '${S}cosmetics/index.js';
export { createProfile } from '${S}profile.js'; export { bus } from '${S}shared/events.js'; export * as input from '${S}shared/input.js'; export { loadCharacters, areModelsReady } from '${S}shared/characters.js';
export { styleScene } from '${S}shared/style.js'; export { W } from '${S}war/ctx.js'; export { gfx } from '${S}shared/gfx.js'; export { default as Sim, CFG } from '${S}sim.js'; export { encodeView } from '${S}net/codec.js'; export { viewMode } from '${S}shared/follow.js';`);
const base = { bundle: true, write: false, plugins: [three], logLevel: 'silent', platform: 'browser', target: 'es2022', loader: { '.css': 'empty' } };
const size = async (name, o) => { try { const r = await esbuild.build({ ...base, minify: true, metafile: true, ...o }); const bytes = r.outputFiles[0].contents.length;
  const inp = Object.entries(Object.values(r.metafile.outputs)[0].inputs).map(([k, v]) => [k.replace(/^.*archery\//, ''), v.bytesInOutput]); const three = inp.filter(x => /vendor/.test(x[0])).reduce((a, b) => a + b[1], 0);
  console.log(name.padEnd(28), 'OK', (bytes / 1024).toFixed(0) + 'K minified, vendor', (three / 1024).toFixed(0) + 'K, game code', ((bytes - three) / 1024).toFixed(0) + 'K, modules', inp.length, 'warnings', r.warnings.map(w => w.text).join(' | ').slice(0, 200)); return inp; }
  catch (e) { console.log(name.padEnd(28), 'FAIL', (e.errors || [e]).slice(0, 3).map(x => (x.location ? x.location.file.replace(/^.*archery\//, '') + ':' + x.location.line + ' ' : '') + x.text).join(' || ')); } };
await size('full game, esm', { entryPoints: [S + 'main.js'], format: 'esm' });
await size('full game, iife', { entryPoints: [S + 'main.js'], format: 'iife' });
const inp = await size('war client only, esm', { entryPoints: ['entry-war.mjs'], format: 'esm' });
await size('war client only, iife', { entryPoints: ['entry-war.mjs'], format: 'iife', globalName: 'X' });
await size('sim only, iife', { entryPoints: [S + 'sim.js'], format: 'iife', globalName: 'X' });
console.log('war client pulls these town/progress/net modules:', inp.filter(x => /src\/(town|progress|net|ui|chat|fx)\//.test(x[0])).map(x => x[0].replace('src/', '') + ' ' + (x[1] / 1024).toFixed(1) + 'K').join(', '));
await esbuild.build({ ...base, write: true, outfile: 'war-node.mjs', entryPoints: ['entry-war.mjs'], format: 'esm', platform: 'neutral', logLevel: 'error' });
console.log('node bundle', (fs.statSync('war-node.mjs').size / 1024).toFixed(0) + 'K');
