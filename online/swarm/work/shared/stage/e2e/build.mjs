import { build } from '/home/games/online/shared/build.mjs';

await build({ dir: import.meta.dirname, format: process.argv[2] ?? 'script' });
