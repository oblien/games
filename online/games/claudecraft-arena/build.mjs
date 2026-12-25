import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../../shared/build.mjs';

const dir = import.meta.dirname;
// Every package writes its converted files into its own folder of art/export. art/tools has the converters.
const folders = ['world', 'fighters', 'fx', 'ui', 'sound'].filter((name) => existsSync(join(dir, 'art/export', name)) && readdirSync(join(dir, 'art/export', name)).length);
await build({ dir, format: 'html', files: Object.fromEntries(folders.map((name) => ['assets/' + name + '/', 'art/export/' + name + '/'])), background: '#1a100a', maxMB: 40 });
