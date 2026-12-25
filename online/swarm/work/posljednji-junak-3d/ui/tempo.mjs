// Tempo and beat offset of the music track, by onset strength and autocorrelation.
import { readFileSync } from 'node:fs';
const b = readFileSync('track.f32'), x = new Float32Array(b.buffer, b.byteOffset, b.length >> 2), sr = 11025, hop = 128, win = 512;
const n = Math.floor((x.length - win) / hop), bands = [[1, 4], [4, 12], [12, 40], [40, 120], [120, 250]];
// small DFT magnitude via FFT
function fft(re, im) { const N = re.length; for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let len = 2; len <= N; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < N; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k, q = p + len / 2, tr = re[q] * c - im[q] * s, ti = re[q] * s + im[q] * c; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; } } }
const on = new Float32Array(n); let last = new Float32Array(win / 2);
const low = new Float32Array(n);
for (let i = 0; i < n; i++) { const re = new Float64Array(win), im = new Float64Array(win); for (let k = 0; k < win; k++) re[k] = x[i * hop + k] * (0.5 - 0.5 * Math.cos(2 * Math.PI * k / win)); fft(re, im); let s = 0, l = 0; const mag = new Float32Array(win / 2); for (let k = 1; k < win / 2; k++) { mag[k] = Math.log1p(100 * Math.hypot(re[k], im[k])); const d = mag[k] - last[k]; if (d > 0) { s += d; if (k < 8) l += d; } } last = mag; on[i] = s; low[i] = l; }
const mean = on.reduce((a, c) => a + c, 0) / n; const o = on.map((v) => v - mean); const fps = sr / hop;
let best = [];
for (let bpm = 50; bpm <= 200; bpm += 0.1) { const lag = fps * 60 / bpm; let s = 0; for (const m of [1, 2, 4, 8]) { const L = lag * m; let c = 0, cnt = 0; for (let i = 0; i + L + 1 < n; i++) { const j = Math.floor(i + L), f = i + L - j; c += o[i] * (o[j] * (1 - f) + o[j + 1] * f); cnt++; } s += c / cnt; } best.push([s, bpm]); }
best.sort((a, b) => b[0] - a[0]);
console.log('tempo candidates', best.filter((r, i) => !best.slice(0, i).some((q) => Math.abs(q[1] - r[1]) < 2)).slice(0, 8).map((r) => r[1].toFixed(1) + ':' + r[0].toFixed(0)).join('  '));
globalThis.data = { on, low, fps, n };
const bpm = Number(process.argv[2] || best[0][1]);
// fine search of bpm and phase over whole track
let top = [-1, 0, 0];
for (let q = bpm - 1; q <= bpm + 1; q += 0.01) { const p = fps * 60 / q; for (let ph = 0; ph < 1; ph += 0.02) { let s = 0, c = 0; for (let t = ph * p; t < n - 1; t += p) { const j = Math.floor(t), f = t - j; s += on[j] * (1 - f) + on[j + 1] * f; c++; } s /= c; if (s > top[0]) top = [s, q, ph * p / fps]; } }
console.log('beat', top[1].toFixed(2), 'bpm, first beat at', top[2].toFixed(3), 's strength', (top[0] / mean).toFixed(2));
// downbeat: strength of low band per beat position
const p = fps * 60 / top[1]; for (const m of [2, 3, 4, 7, 8]) { const acc = Array(m).fill(0), cnt = Array(m).fill(0); let k = 0; for (let t = top[2] * fps; t < n - 1; t += p, k++) { let v = 0; for (let d = -2; d <= 2; d++) v = Math.max(v, low[Math.max(0, Math.round(t) + d)] + on[Math.max(0, Math.round(t) + d)] * 0.2); acc[k % m] += v; cnt[k % m]++; } console.log('meter', m, acc.map((v, i) => (v / cnt[i]).toFixed(1)).join(' ')); }
// level over time
const lev = []; for (let s = 0; s < x.length / sr; s += 5) { let e = 0; for (let i = s * sr; i < Math.min(x.length, (s + 5) * sr); i++) e += x[i] * x[i]; lev.push((10 * Math.log10(e / (5 * sr) + 1e-9)).toFixed(0)); } console.log('level per 5 s', lev.join(' '));
