import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
const esbuild = createRequire('/home/games/node_modules/x.js')('esbuild');
const G = '/home/games/online/shared/gfx.js', A = '/home/games/online/shared/assets.js';
const cases = {
  'assets.js: createAssets2D': `import {createAssets2D} from '${A}'; console.log(createAssets2D)`,
  'assets.js: installStorageShim': `import {installStorageShim} from '${A}'; console.log(installStorageShim)`,
  'assets.js: createAssets (with three core, GLTFLoader, meshopt)': `import {createAssets} from '${A}'; console.log(createAssets)`,
  'three alone: renderer, scene, mesh': `import {WebGLRenderer,Scene,Mesh,PerspectiveCamera} from 'three'; console.log(WebGLRenderer,Scene,Mesh,PerspectiveCamera)`,
  'gfx.js: createRenderer + createQuality': `import {createRenderer,createQuality} from '${G}'; console.log(createRenderer,createQuality)`,
  'gfx.js: createWorld': `import {createWorld} from '${G}'; console.log(createWorld)`,
  'gfx.js: everything': `import * as g from '${G}'; console.log(g)`,
  'both, everything': `import * as g from '${G}'; import * as a from '${A}'; console.log(g,a)`,
  'side effects only (import without use)': `import '${G}'; import '${A}';`,
};
for (const [name, contents] of Object.entries(cases)) {
  const { outputFiles, warnings } = await esbuild.build({ stdin: { contents, resolveDir: '/home/games' }, bundle: true, write: false, minify: true, format: 'iife', target: 'es2022', legalComments: 'none', nodePaths: ['/home/games/node_modules'], logLevel: 'silent' });
  const code = outputFiles[0].contents;
  console.log(name.padEnd(64), (code.length / 1024).toFixed(1) + ' KB', 'gzip ' + (gzipSync(code).length / 1024).toFixed(1) + ' KB', warnings.length ? warnings.length + ' warnings' : '');
}
