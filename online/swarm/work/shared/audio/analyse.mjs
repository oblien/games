// Render the whole library in Node: peak, loudness, centroid, edges, loop seam, time. Optional spectrogram sheet.
import { library, renderRecipe, synthKernel, groups } from '/home/games/online/shared/audio-library.js';
import { writeFileSync } from 'node:fs';
const dsp = synthKernel();
export function fftMag(x) { const n = x.length; const re = Float64Array.from(x), im = new Float64Array(n); fft(re, im); const m = new Float64Array(n / 2); for (let i = 0; i < n / 2; i++) m[i] = Math.hypot(re[i], im[i]); return m; }
export function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let s = 2; s <= n; s <<= 1) { const a = -2 * Math.PI / s, h = s >> 1; const cr = Math.cos(a), ci = Math.sin(a); for (let i = 0; i < n; i += s) { let wr = 1, wi = 0; for (let k = 0; k < h; k++) { const p = i + k, q = p + h; const tr = re[q] * wr - im[q] * wi, ti = re[q] * wi + im[q] * wr; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; const t = wr * cr - wi * ci; wi = wr * ci + wi * cr; wr = t; } } } }
export function spectrumStats(ch, sr) { const N = 2048; let num = 0, den = 0, hi = 0, harsh = 0; for (let i = 0; i + N <= Math.max(N, ch.length); i += N / 2) { const w = new Float64Array(N); for (let j = 0; j < N && i + j < ch.length; j++) w[j] = ch[i + j] * (0.5 - 0.5 * Math.cos(2 * Math.PI * j / N)); const m = fftMag(w); for (let k = 1; k < N / 2; k++) { const f = k * sr / N, p = m[k] * m[k]; num += f * p; den += p; if (f > 8000) hi += p; if (f > 2500 && f < 5500) harsh += p; } } return { centroid: num / den, hi: hi / den, harsh: harsh / den }; }
export function stats(r) { const { channels, sampleRate: sr } = r; let peak = 0, nan = 0, sum = 0, dc = 0; for (const c of channels) for (const v of c) { if (!(Math.abs(v) <= 10)) nan++; peak = Math.max(peak, Math.abs(v)); sum += v * v; dc += v; } const n = channels[0].length * channels.length; const c = channels[0]; let step = 0; for (let i = 1; i < c.length; i++) step = Math.max(step, Math.abs(c[i] - c[i - 1])); return { dur: c.length / sr, peak, rms: Math.sqrt(sum / n), dc: dc / n, nan, first: Math.max(...channels.map((c) => Math.abs(c[0]))), last: Math.max(...channels.map((c) => Math.abs(c[c.length - 1]))), seam: Math.max(...channels.map((c) => Math.abs(c[0] - c[c.length - 1]))), step, loud: dsp.loudness(channels, sr, r.loop), ...spectrumStats(c, sr) }; }
if (process.argv[1].endsWith('analyse.mjs')) {
  const only = process.argv.slice(2);
  let total = 0, count = 0, bytes = 0;
  for (const [g, set] of Object.entries(library)) for (const [name, r] of Object.entries(set)) {
    if (only.length && !only.includes(name) && !only.includes(g)) continue;
    const recipe = { ...groups[g], ...r };
    const t = performance.now();
    let out;
    try { out = renderRecipe(recipe, { seed: 3 }); } catch (e) { console.log(name.padEnd(16), 'ERROR', e.message); continue; }
    const ms = performance.now() - t; total += ms; count++;
    bytes += out.channels.length * out.channels[0].length * 4;
    const s = stats(out);
    const bad = [];
    if (s.nan) bad.push('NaN'); if (s.peak > 0.97) bad.push('PEAK'); if (s.first > 0.01 && !out.loop) bad.push('START'); if (s.last > 0.004 && !out.loop) bad.push('END'); if (out.loop && s.seam > s.step * 1.05) bad.push('SEAM'); if (Math.abs(s.loud - r.level) > 1.5) bad.push('LOUD'); if (Math.abs(s.dc) > 0.004) bad.push('DC'); if (s.hi > .35) bad.push('HISS'); if (s.harsh > .75) bad.push('HARSH');
    console.log(name.padEnd(16), out.channels.length + 'ch', s.dur.toFixed(2) + 's', 'pk', s.peak.toFixed(2), 'loud', s.loud.toFixed(1), 'want', r.level, 'cent', s.centroid.toFixed(0).padStart(5), 'hi', s.hi.toFixed(2), 'harsh', s.harsh.toFixed(2), ms.toFixed(0) + 'ms', bad.join(' '));
  }
  console.log(count, 'sounds', total.toFixed(0), 'ms', (bytes / 1e6).toFixed(1), 'MB');
}
