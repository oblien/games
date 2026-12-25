import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const req = createRequire('/home/games/node_modules/'), esbuild = req('esbuild');
const A = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/archery/';
const N = path.dirname(req.resolve('three')) + '/..';
const plug = { name: 'p', setup(b) {
  b.onResolve({ filter: /^@a\// }, a => ({ path: A + 'src/' + a.path.slice(3) }));
  b.onResolve({ filter: /^three$/ }, () => ({ path: N + '/build/three.module.js' }));
  b.onResolve({ filter: /^three\/addons\// }, a => ({ path: N + '/examples/jsm/' + a.path.slice(13) }));
  b.onResolve({ filter: /\?v=/ }, a => ({ path: path.resolve(a.resolveDir, a.path.replace(/\?.*/, '')) }));
  b.onLoad({ filter: /src\/shared\/three\.js$/ }, () => ({ resolveDir: A + 'src/shared', contents: `import * as THREE from 'three'; import { FBXLoader } from 'three/addons/loaders/FBXLoader.js'; import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
    export const filesPending = () => 0; export { THREE, FBXLoader, SkeletonUtils }; export default THREE;` }));
  b.onLoad({ filter: /src\/.*\.js$/ }, a => a.path.endsWith('shared/three.js') ? null : ({ contents: fs.readFileSync(a.path, 'utf8').replace(/import\.meta\.url/g, 'location.href').replace(/new URL\('(?:\.\.\/)+(assets\/[^']+)', location\.href\)/g, "new URL('$1', location.href)"), resolveDir: path.dirname(a.path) })); } };
await esbuild.build({ entryPoints: ['entry.mjs'], bundle: true, format: 'iife', globalName: 'X', outfile: 'war.js', plugins: [plug], target: 'es2022', logLevel: 'error' });
console.log('bundle', fs.statSync('war.js').size);
