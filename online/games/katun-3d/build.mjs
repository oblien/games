// node build.mjs                 dist/site, ready to upload
import fs from 'node:fs';
import path from 'node:path';
import { build, library } from '../../shared/build.mjs';

const from = (file) => library('katun/3d/' + file);
/** Pictures made by dev/actors-pictures.mjs, as soon as they exist */
const pictures = Object.fromEntries(['portraits', 'cards'].filter((name) => fs.existsSync(path.join(import.meta.dirname, 'art', name))).map((name) => ['assets/' + name + '/', 'art/' + name + '/']));
await build({
  dir: import.meta.dirname, format: 'html', entry: 'src/main.js', background: '#dcebd8', maxMB: 25,
  files: {
    'assets/licences.txt': 'art/licences.txt',
    ...pictures,
    'assets/music/valley.mp3': from('media-2JHMD3N4.mp3'),
    // Every family has two files: plain Latin, and the letters of Šarko, Đoko and Kuči.
    'assets/fonts/vollkorn.woff2': from('media-PJXOXPUE.woff2'),
    'assets/fonts/vollkorn-ext.woff2': from('media-PPOXWGFZ.woff2'),
    'assets/fonts/source.woff2': from('media-ILI3Y2TR.woff2'),
    'assets/fonts/source-ext.woff2': from('media-BXY22JBL.woff2'),
    ...Object.fromEntries(Array.from({ length: 21 }, (_, i) => 'wav-' + String(i + 1).padStart(2, '0') + '.wav').map((f) => ['assets/sfx/' + f, from('audio/' + f)])),
  },
});
