// intonation of every instrument: measured pitch against the wanted note, in cents
import { synthKernel } from '/home/games/online/shared/audio-library.js';
import { instrumentKernel, instruments } from '/home/games/online/shared/music-engine.js';
import { fft } from './analyse.mjs';
const dsp = synthKernel(), band = instrumentKernel(dsp), only = process.argv.slice(2);
function pitch(x, sr, f0) {
  const N = 65536, re = new Float64Array(N), im = new Float64Array(N), skip = Math.min(Math.round(sr * 0.03), x.length >> 3), n = Math.min(x.length - skip, Math.round(sr * 0.9));
  for (let i = 0; i < n; i++) re[i] = x[skip + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
  fft(re, im);
  const mag = (k) => Math.hypot(re[k], im[k]);
  let best = null;
  for (const h of [1, 2, 3]) { // strongest partial decides
    const lo = Math.floor((f0 * h * 0.955 * N) / sr), hi = Math.ceil((f0 * h * 1.045 * N) / sr);
    let num = 0, den = 0, top = 0, at = lo;
    for (let k = lo; k <= hi; k++) if (mag(k) > top) { top = mag(k); at = k; }
    const wide = Math.max(3, Math.round((3 * N) / n));
    for (let k = at - wide; k <= at + wide; k++) { const p = mag(k) ** 2; num += k * p; den += p; }
    const f = ((num / den) * sr) / N, score = top / h ** 0.3;
    if (!best || score > best.score) best = { score, cents: 1200 * Math.log2(f / (f0 * h)), h };
  }
  return best;
}
for (const [name, spec] of Object.entries(instruments)) {
  if (only.length && !only.includes(name)) continue;
  const bassy = ['bass', 'upright', 'slap', 'synthbass', 'sub', 'tuba', 'chipbass', 'timpani'].includes(name), out = [];
  for (const midi of bassy ? [28, 32, 36, 40, 44, 48, 52] : [48, 52, 56, 60, 64, 68, 72, 76, 80, 84]) {
    const r = band.render(spec, midi, 44100, 1), b = pitch(r.channels[0], r.sampleRate, r.hz);
    out.push(b.cents.toFixed(1) + (b.h > 1 ? '(' + b.h + ')' : ''));
  }
  const worst = Math.max(...out.map((v) => Math.abs(parseFloat(v))));
  console.log(name.padEnd(12), worst > 6 ? '!!' : '  ', out.join('  '));
}
