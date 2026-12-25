// Bundles modules of the captured original ("@a/..." = archery/src/...) for Node or for a test page, on our three 0.180.
// The original is only read from the offline library, never copied into this repository.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { library } from '../../../../shared/build.mjs';

const req = createRequire(import.meta.url), esbuild = req('esbuild');
export const ORIGINAL = path.dirname(library('archery/src/sim.js')) + '/';
const THREE_DIR = path.join(path.dirname(req.resolve('three')), '..');

/** @param {string} entry file with imports from '@a/...' @param {string} outfile @param {{format?:'esm'|'iife', patch?: Record<string,(code:string)=>string>}} [o] patch: path below src -> edit */
export async function bundle(entry, outfile, { format = 'esm', patch = {} } = {}) {
  const plugin = {
    name: 'original',
    setup(b) {
      b.onResolve({ filter: /^@a\// }, (a) => ({ path: ORIGINAL + a.path.slice(3) }));
      b.onResolve({ filter: /^three$/ }, () => ({ path: THREE_DIR + '/build/three.module.js' }));
      b.onResolve({ filter: /^three\/addons\// }, (a) => ({ path: THREE_DIR + '/examples/jsm/' + a.path.slice(13) }));
      b.onResolve({ filter: /\?v=/ }, (a) => ({ path: path.resolve(a.resolveDir, a.path.replace(/\?.*/, '')) }));
      b.onLoad({ filter: /src\/.*\.js$/ }, (a) => {
        if (!a.path.startsWith(ORIGINAL)) return null;
        const name = a.path.slice(ORIGINAL.length);
        if (name === 'shared/three.js') return { resolveDir: THREE_DIR, contents: `import * as THREE from 'three'; export const filesPending = () => 0; const FBXLoader = null, SkeletonUtils = null; export { THREE, FBXLoader, SkeletonUtils }; export default THREE;` };
        let code = fs.readFileSync(a.path, 'utf8').replace(/import\.meta\.url/g, 'location.href').replace(/new URL\('(?:\.\.\/)+(assets\/[^']+)', location\.href\)/g, "new URL('$1', location.href)");
        if (patch[name]) code = patch[name](code);
        return { contents: code, resolveDir: path.dirname(a.path) };
      });
    },
  };
  await esbuild.build({ entryPoints: [entry], bundle: true, format, globalName: 'X', outfile, plugins: [plugin], target: 'es2022', logLevel: 'error', legalComments: 'none' });
}
