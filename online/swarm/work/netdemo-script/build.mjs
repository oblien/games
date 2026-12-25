import { build, library } from '/home/games/online/shared/build.mjs';
await build({ dir: import.meta.dirname, format: process.argv[2] ?? 'html', files: process.argv[2] === 'script' ? {} : { 'assets/': 'files/' } });
if (process.argv[3]) console.log(library('archery/index.html').slice(-30));
