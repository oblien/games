// Contact sheet of log-frequency spectrograms + waveforms
import sharp from '/home/games/node_modules/sharp/lib/index.js';
import { fft } from './analyse.mjs';
export async function sheet(path, items, { cols = 6, w = 250, h = 190, lo = 40, hi = 16000, floor = -78 } = {}) {
  const rows = Math.ceil(items.length / cols), W = cols * w, H = rows * h, px = Buffer.alloc(W * H * 3, 18);
  const texts = [];
  items.forEach((it, idx) => {
    const ox = (idx % cols) * w, oy = Math.floor(idx / cols) * h, { channels, sampleRate: sr } = it.pcm, x = channels[0];
    const iw = w - 8, waveH = 34, specH = h - waveH - 22, N = 2048;
    const win = new Float64Array(N); for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
    const span = it.seconds ? it.seconds * sr : x.length;
    const cols2 = [];
    let top = -200;
    for (let c = 0; c < iw; c++) { const at = Math.floor((c / iw) * span) - N / 2, re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = (x[at + i] || 0) * win[i]; fft(re, im); const col = new Float64Array(specH); for (let y = 0; y < specH; y++) { const f1 = lo * (hi / lo) ** ((specH - 1 - y) / specH), f2 = lo * (hi / lo) ** ((specH - y) / specH); const a = Math.max(1, Math.floor((f1 * N) / sr)), b = Math.max(a, Math.floor((f2 * N) / sr)); let m = 0; for (let k = a; k <= b && k < N / 2; k++) m = Math.max(m, Math.hypot(re[k], im[k])); col[y] = 20 * Math.log10(m / (N / 4) + 1e-9); top = Math.max(top, col[y]); } cols2.push(col); }
    for (let c = 0; c < iw; c++) for (let y = 0; y < specH; y++) { const v = Math.max(0, Math.min(1, (cols2[c][y] - top - floor) / -floor)); const p = ((oy + 18 + y) * W + ox + 4 + c) * 3; px[p] = 255 * Math.min(1, v * 1.7) ** 1.3; px[p + 1] = 255 * Math.max(0, v * 1.6 - 0.55); px[p + 2] = 255 * (v < 0.4 ? v * 1.5 : Math.max(0.1, 1 - v)); }
    let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
    for (let c = 0; c < iw; c++) { let mn = 0, mx = 0; for (let i = Math.floor((c / iw) * span), e = Math.floor(((c + 1) / iw) * span); i < e; i++) { mn = Math.min(mn, x[i] || 0); mx = Math.max(mx, x[i] || 0); } const mid = oy + 18 + specH + waveH / 2; for (let y = Math.round(mid - (mx / (peak || 1)) * waveH / 2); y <= Math.round(mid - (mn / (peak || 1)) * waveH / 2); y++) { const p = (y * W + ox + 4 + c) * 3; px[p] = 120; px[p + 1] = 200; px[p + 2] = 255; } }
    texts.push(`<text x="${ox + 6}" y="${oy + 13}" font-family="sans-serif" font-size="12" fill="#fff">${it.label}</text>`);
  });
  for (const f of [100, 1000, 10000]) {}
  await sharp(px, { raw: { width: W, height: H, channels: 3 } }).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${texts.join('')}</svg>`) }]).png().toFile(path);
}
