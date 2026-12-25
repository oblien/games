// 1) Does the battle client bundle as ONE iife when shared/three.js is static?  2) Does it run on three 0.180 (the copy shared/gfx.js will use)?
// 3) Are all shader-chunk anchors that the game patches still present in 0.180?
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const req = createRequire('/home/games/node_modules/'), esbuild = req('esbuild'); const A = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/archery/', V = A + 'src/vendor/three/';
const N180 = path.dirname(req.resolve('three')) + '/..'; console.log('npm three', JSON.parse(fs.readFileSync(N180 + '/package.json')).version);
const plug = v => ({ name: 'three', setup(b) {
  b.onResolve({ filter: /^three$/ }, () => ({ path: v === 180 ? N180 + '/build/three.module.js' : V + 'three.module.min.js' }));
  b.onResolve({ filter: /^three\/addons\// }, a => ({ path: v === 180 ? N180 + '/examples/jsm/' + a.path.slice(13) : V + a.path.slice(13) }));
  b.onLoad({ filter: /src\/shared\/three\.js$/ }, () => ({ resolveDir: A + 'src/shared', contents: `import * as THREE from 'three'; import { FBXLoader } from 'three/addons/loaders/FBXLoader.js'; import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
    export const filesPending = () => 0; export { THREE, FBXLoader, SkeletonUtils }; export default THREE;` })); } });
for (const v of [160, 180]) for (const format of ['iife', 'esm']) { const node = format === 'esm';
  try { const r = await esbuild.build({ entryPoints: ['entry-war.mjs'], bundle: true, minify: !node, format, globalName: 'X', outfile: node ? `war-static-${v}.mjs` : `war-${v}.iife.js`, plugins: [plug(v)], platform: node ? 'neutral' : 'browser', target: 'es2022', logLevel: 'silent' });
    console.log('three', v, format, 'OK', (fs.statSync(node ? `war-static-${v}.mjs` : `war-${v}.iife.js`).size / 1024).toFixed(0) + 'K', r.warnings.map(w => w.text).join(' | ').slice(0, 200)); }
  catch (e) { console.log('three', v, format, 'FAIL', (e.errors || [e]).slice(0, 4).map(x => (x.location ? x.location.file.replace(/^.*src\//, '') + ':' + x.location.line + ' ' : '') + x.text).join(' || ')); } }
// anchors: every string literal handed to .replace( inside files that use onBeforeCompile, plus chunk includes
const T = { 160: await import(V + 'three.module.min.js'), 180: await import(N180 + '/build/three.module.js') };
const text = t => Object.values(t.ShaderChunk).join('\n') + Object.values(t.ShaderLib).map(s => s.vertexShader + s.fragmentShader).join('\n'); const lib = { 160: text(T[160]), 180: text(T[180]) };
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === 'vendor' ? [] : e.isDirectory() ? walk(d + '/' + e.name) : e.name.endsWith('.js') ? [d + '/' + e.name] : []);
let n = 0; const miss = [], files = new Set(); for (const f of walk(A + 'src')) { const s = fs.readFileSync(f, 'utf8'); if (!/onBeforeCompile|ShaderChunk|ShaderLib/.test(s)) continue; files.add(f.replace(A + 'src/', ''));
  for (const m of s.matchAll(/\.replace\(\s*(['"`])((?:(?!\1).)*)\1/gs)) { const a = m[2].replace(/\\n/g, '\n'); if (!/#include|gl_|vec|float|=/.test(a)) continue; n++; const r = [160, 180].map(v => lib[v].includes(a)); if (!r[1]) miss.push(f.replace(A + 'src/', '') + ' :: ' + JSON.stringify(a.slice(0, 90)) + ' in160=' + r[0] + ' in180=' + r[1]); } }
console.log('shader patches:', n, 'anchors in', files.size, 'files:', [...files].join(' ')); console.log('missing in 0.180:', miss.length ? '\n  ' + miss.join('\n  ') : 'none');
fs.writeFileSync('warnode180.mjs', fs.readFileSync('warnode2.mjs', 'utf8').replace("import('./war-node.mjs')", "import('./war-static-180.mjs')"));
