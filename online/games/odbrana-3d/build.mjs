// node build.mjs -> dist/site (the ONVO package)
import { build, library } from '../../shared/build.mjs';

const from = 'odbrana/3d/', files = { 'audio/track.mp3': library(from + 'audio/track.mp3') };
for (let i = 1; i <= 15; i++) files[`audio/${String(i).padStart(2, '0')}.wav`] = library(from + `audio/wav-${String(i).padStart(2, '0')}.wav`);
for (let i = 1; i <= 4; i++) files[`fonts/${i}.woff2`] = library(from + `fonts/woff2-0${i}.woff2`);
await build({ dir: import.meta.dirname, format: 'html', entry: 'src/main.js', css: 'src/style.css', background: '#7fa15b', maxMB: 12, files });
