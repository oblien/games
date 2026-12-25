// node build.mjs            dist/site, ready to upload
import { existsSync, readdirSync } from 'node:fs';
import { build, library } from '../../shared/build.mjs';

const original = (file) => library('posljednji-junak/3d/' + file);
const portraits = import.meta.dirname + '/art/portraits/'; // <hero>.webp, painted by dev/actors-portraits.mjs
await build({
  dir: import.meta.dirname, format: 'html', entry: 'src/main.js', background: '#101c25', maxMB: 12,
  files: {
    'assets/music/track.mp3': original('audio/track.mp3'),
    'assets/fonts/vollkorn.woff2': original('fonts/woff2-02.woff2'),
    'assets/fonts/source.woff2': original('fonts/woff2-04.woff2'),
    'assets/fonts/vollkorn-ext.woff2': original('fonts/woff2-01.woff2'),
    'assets/fonts/source-ext.woff2': original('fonts/woff2-03.woff2'),
    'LICENSES.txt': 'art/LICENSES.txt',
    ...Object.fromEntries((existsSync(portraits) ? readdirSync(portraits) : []).filter((f) => f.endsWith('.webp')).map((f) => ['assets/portraits/' + f, 'art/portraits/' + f])),
    ...Object.fromEntries(Array.from({ length: 21 }, (_, i) => 'wav-' + String(i + 1).padStart(2, '0') + '.wav').map((f) => ['assets/sfx/' + f, original('audio/' + f)])),
  },
});
