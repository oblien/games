import { build } from '../build.mjs';

await build({ dir: import.meta.dirname, format: process.argv[2] ?? 'script' });
