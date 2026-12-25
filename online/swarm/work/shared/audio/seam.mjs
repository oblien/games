import { library, groups, renderRecipe } from '/home/games/online/shared/audio-library.js';
for (const sr of [44100, 48000, 22050]) for (const seed of [1, 2, 3]) for (const [n, r] of Object.entries(library.loops)) {
  const o = renderRecipe({ ...groups.loops, ...r }, { sampleRate: sr, seed });
  for (const c of o.channels) { let step = 0, sum = 0; const d = []; for (let i = 1; i < c.length; i++) d.push(Math.abs(c[i] - c[i - 1])); step = Math.max(...d.slice(0, 1e5)); d.sort((a, b) => a - b); const seam = Math.abs(c[0] - c[c.length - 1]); const rank = d.filter((v) => v < seam).length / d.length; 
    // second difference compares slope before and after the seam
    const a = c.at(-2), b = c.at(-1), e = c[0], f = c[1]; const bend = Math.abs((e - b) - (b - a)); let worst = 0; for (let i = 2; i < c.length; i++) worst = Math.max(worst, Math.abs(c[i] - 2 * c[i - 1] + c[i - 2]));
    if (rank > 0.98 || bend > worst * 0.6) console.log(sr, seed, n, 'seam', seam.toFixed(4), 'rank', rank.toFixed(3), 'max step', step.toFixed(4), 'bend', bend.toFixed(4), 'worst', worst.toFixed(4)); }
}
