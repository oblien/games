// Does the finished audio say the chords that were written? Chroma of rendered bars against the chord symbols, plus roughness and rhythm regularity.
import { readFileSync } from 'node:fs';
import { fft } from './analyse.mjs';
import { songs, createComposer, parseChord } from '/home/games/online/shared/music-engine.js';
export function readWav(p) { const b = readFileSync(p), ch = b.readUInt16LE(22), sr = b.readUInt32LE(24), n = (b.length - 44) / 2 / ch, x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = (b.readInt16LE(44 + i * ch * 2) + (ch > 1 ? b.readInt16LE(46 + i * ch * 2) : 0)) / 65536; return { x, sr }; }
const names = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'], heat = process.argv[2] || '0.5', only = process.argv.slice(3);
if (process.argv[1].includes('harmony')) for (const [id, song] of Object.entries(songs)) {
  if (only.length && !only.includes(id)) continue;
  let w; try { w = readWav(`wav/${id}-${heat}.wav`); } catch { console.log(id, 'no wav'); continue; }
  const c = createComposer(song, 7), out = []; let t = 0.08, good = 0, bars = 0, sum = 0;
  while (t < 18.5) {
    const b = c.next(+heat), text = (song.chords[b.section] ?? song.chords[b.section[0]] ?? song.chords['*']).split('|')[b.bar].trim().split(/\s+/);
    text.forEach((name, i) => {
      const len = b.seconds / text.length, at = Math.round((t + i * len) * w.sr), N = 32768, n = Math.min(Math.round(len * w.sr), N), re = new Float64Array(N), im = new Float64Array(N);
      for (let k = 0; k < n; k++) re[k] = (w.x[at + k] || 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * k) / n));
      fft(re, im);
      const chroma = new Float64Array(12);
      for (let k = Math.ceil((90 * N) / w.sr); k < (2000 * N) / w.sr; k++) { const f = (k * w.sr) / N, m = 69 + 12 * Math.log2(f / 440), r = Math.round(m); if (Math.abs(m - r) < 0.35) chroma[((r % 12) + 12) % 12] += re[k] ** 2 + im[k] ** 2; }
      const total = chroma.reduce((a, v) => a + v, 0), ch = parseChord(name), pcs = new Set([...ch.tones.map((q) => (ch.root + q) % 12), ch.bass]);
      const inside = [...pcs].reduce((a, pc) => a + chroma[pc], 0) / total; sum += inside; bars++; if (inside > 0.6) good++;
      out.push(name + ':' + (inside * 100).toFixed(0));
    });
    t += b.seconds;
  }
  console.log(id.padEnd(12), 'energy on chord tones', ((sum / bars) * 100).toFixed(0) + '%', `(${good}/${bars} chords over 60%)`, out.slice(0, 12).join(' '));
}
