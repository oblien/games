import { createRequire } from 'node:module';
const { build } = createRequire('/home/games/package.json')('esbuild');
const r = await build({ entryPoints: [process.argv[2]], bundle: true, write: false, format: 'esm', platform: 'neutral', target: 'es2022', minify: true, metafile: true, logLevel: 'silent' }).catch((e) => e);
if (r.errors?.length) console.log('ERRORS', r.errors.map((e) => e.text));
else { const code = r.outputFiles[0].text; console.log('sim bundle KB', (code.length / 1024).toFixed(0), 'inputs', Object.keys(r.metafile.inputs).map((f) => f.split('/').at(-1)).join(' '), '| browser words:', [...new Set(code.match(/\b(document|window|location|localStorage|navigator|requestAnimationFrame|THREE)\b/g) ?? [])].join(',') || 'none'); }
