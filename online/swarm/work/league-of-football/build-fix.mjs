import { createRequire } from 'node:module';
const require = createRequire('/home/games/node_modules/'); const esbuild = require('esbuild');
const R = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/league-of-football/';
export const plugin = { name: 'orig', setup(b) { if (process.env.FIX) b.onLoad({ filter: /characters\.js$/ }, async (a) => ({ contents: (await import('node:fs')).readFileSync(a.path, 'utf8').replaceAll("typeof localStorage !== 'undefined' ? localStorage : null", 'null') }));
  b.onResolve({ filter: /^@src\// }, (a) => ({ path: R + 'src/' + a.path.slice(5) }));
  b.onResolve({ filter: /^three$/ }, () => ({ path: R + 'vendor/three/three.module.js' }));
  b.onResolve({ filter: /^three\/addons\// }, (a) => ({ path: R + 'vendor/three/addons/' + a.path.slice(13) }));
  b.onResolve({ filter: /^three-motionbricks$/ }, () => ({ path: R + 'vendor/motionbricks/index.mjs' })); } };
export { esbuild, R };
const [, , entry, out, plat = 'node', min] = process.argv;
if (entry) { const r = await esbuild.build({ entryPoints: [entry], outfile: out, bundle: true, format: 'esm', platform: plat, minify: !!min, plugins: [plugin], logLevel: 'error', metafile: true, external: ['*.worker.js'] }); const o = Object.values(r.metafile.outputs)[0]; console.log(out, o.bytes, 'bytes'); if (min) console.log(Object.entries(o.inputs).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput).slice(0, 14).map(([k, v]) => '  ' + k.split('league-of-football/').pop() + ' ' + v.bytesInOutput).join('\n')); }
