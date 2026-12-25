// Builds the ONVO package into dist/. The original game file is unpacked once into .cache/ (git-ignored) and copied from there.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../../shared/build.mjs';
import { extract } from './tools/extract.mjs';

const dir = import.meta.dirname;
/** Everything the game loads with fetch('./assets/...'). */
const files = { 'assets/': await extract() };
if (existsSync(join(dir, 'art/export'))) files['assets/x/'] = 'art/export/'; // our own baked files: portraits, clips, thumbnails
await build({ dir, format: 'html', entry: 'src/main.js', files, background: '#fef7dd', maxMB: 25 });
