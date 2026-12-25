import { build } from '/home/games/online/shared/build.mjs';
await build({ dir: import.meta.dirname, format: 'html' });
await build({ dir: import.meta.dirname, format: 'html', variant: 'night' });
