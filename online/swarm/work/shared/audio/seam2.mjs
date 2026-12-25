import { library, groups, renderRecipe } from '/home/games/online/shared/audio-library.js';
const [sr, ...seeds] = process.argv.slice(2).map(Number); let bad = 0, count = 0;
for (const seed of seeds) for (const [n, r] of Object.entries(library.loops)) {
  const o = renderRecipe({ ...groups.loops, ...r }, { sampleRate: sr, seed });
  for (const c of o.channels) { count++; let worst = 0, step = 0; for (let i = 2; i < c.length; i++) { worst = Math.max(worst, Math.abs(c[i] - 2 * c[i - 1] + c[i - 2])); step = Math.max(step, Math.abs(c[i] - c[i - 1])); }
    const a = c.at(-2), b = c.at(-1), e = c[0], f = c[1], bend = Math.max(Math.abs(e - 2 * b + a), Math.abs(f - 2 * e + b)), seam = Math.abs(e - b); if (bend > worst * 0.9 || seam > step * 0.95) { bad++; console.log(sr, seed, n, 'seam', seam.toFixed(4), 'of', step.toFixed(4), 'bend', bend.toFixed(4), 'of', worst.toFixed(4)); } }
}
console.log(count, 'loop channels at', sr, 'bad:', bad);
