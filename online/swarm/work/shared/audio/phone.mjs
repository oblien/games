// how much of each effect survives a phone speaker (12 dB/oct highpass at 450 Hz)?
import { library, groups, synthKernel, renderRecipe } from '/home/games/online/shared/audio-library.js';
const dsp = synthKernel();
const rows = [];
for (const [group, set] of Object.entries(library)) for (const [name, r] of Object.entries(set)) {
  const recipe = { ...groups[group], ...r }, out = renderRecipe(recipe), full = dsp.loudness(out.channels, out.sampleRate, !!recipe.loop);
  const small = out.channels.map((c) => { const d = c.slice(); dsp.filter(d, 'hp', 450, 0.7, out.sampleRate); return d; });
  rows.push([group, name, full, dsp.loudness(small, out.sampleRate, !!recipe.loop) - full]);
}
rows.sort((a, b) => a[3] - b[3]);
console.log(rows.slice(0, +(process.argv[2] || 45)).map((r) => `${r[0]}/${r[1]} ${r[2].toFixed(0)} drop ${r[3].toFixed(1)}`).join('\n'));
