import { sheet } from './sheet.mjs';
import { library, groups, renderRecipe } from '/home/games/online/shared/audio-library.js';
const [out, ...want] = process.argv.slice(2), items = [];
for (const [g, set] of Object.entries(library)) for (const [n, r] of Object.entries(set)) if (want.includes(g) || want.includes(n)) { const pcm = renderRecipe({ ...groups[g], ...r }); items.push({ label: `${n} ${(pcm.channels[0].length / pcm.sampleRate).toFixed(2)}s`, pcm }); }
await sheet(`wav/${out}.png`, items, { cols: 7, w: 230, h: 170 });
console.log(items.length);
