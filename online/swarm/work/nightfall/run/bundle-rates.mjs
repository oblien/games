import { build } from '/home/games/node_modules/esbuild/lib/main.js';
await build({ entryPoints: [process.argv[2] + '/rates.ts'], bundle: true, platform: 'node', format: 'esm', outfile: 'rates.mjs', packages: 'external', logLevel: 'error' });
