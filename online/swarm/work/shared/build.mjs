import { createRequire } from 'node:module';
import { writeFile, readFile } from 'node:fs/promises';
const require = createRequire('/home/games/node_modules/x.js');
const esbuild = require('esbuild');
const dir = '/tmp/claude-0/s/473610495019/scratchpad/work/shared/';
export async function bundle(entry, name, { minify = true } = {}) {
  const out = await esbuild.build({ entryPoints: [dir + entry], bundle: true, format: 'iife', target: 'es2022', minify, write: false, nodePaths: ['/home/games/node_modules'], logLevel: 'error' });
  const js = out.outputFiles[0].text;
  const html = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;overflow:hidden;background:#000}</style></head><body><script>' + js.replace(/<\/script/gi, '<\\/script') + '</script></body></html>';
  await writeFile(dir + 'out/' + name + '.html', html);
  return { bytes: js.length, path: dir + 'out/' + name + '.html' };
}
if (process.argv[1].endsWith('build.mjs')) console.log(await bundle('demo/main.js', 'demo'));
