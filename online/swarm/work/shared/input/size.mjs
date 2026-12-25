import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
const run = async (code) => (await build({ stdin: { contents: code, resolveDir: '/home/games/online/shared' }, bundle: true, write: false, minify: true, format: 'esm', target: 'es2022' })).outputFiles[0].text;
for (const [name, code] of Object.entries({
  'createInput': "import { createInput } from './input.js'; console.log(createInput)",
  'stickVector only': "import { stickVector } from './input.js'; console.log(stickVector)",
  'toWorld + keyLabel': "import { toWorld, keyLabel } from './input.js'; console.log(toWorld, keyLabel)",
  'imported, unused': "import './input.js'; import { createInput } from './input.js'",
})) { const out = await run(code); console.log(name.padEnd(20), (out.length / 1024).toFixed(1) + ' KB min', (gzipSync(out).length / 1024).toFixed(1) + ' KB gz'); }
