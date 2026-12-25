// Paints the 31.6 MB splat of the original stadium into a panorama strip: only what is farther than MIN metres from the centre spot,
// so the city at dusk stays and the blurry near stands go. Strip: 360 degrees wide, -14 to +62 degrees high, transparent where nothing is.
//   node tools/bake-skyline.mjs [width=4096] [minDistance=92] [eyeHeight=6]     writes art/export/arena/skyline.webp, about 30 s. Owner: arena.
import fs from 'node:fs'; import zlib from 'node:zlib'; import { join } from 'node:path'; import sharp from 'sharp';
import { library } from '../../../shared/build.mjs';
const raw = zlib.gunzipSync(fs.readFileSync(library('league-of-football/assets/atlas_stadium_v30_hq.spz')));
const n = raw.readUInt32LE(8), fb = raw[13]; let o = 16; const P = o; o += n * 9; const A = o; o += n; const C = o; o += n * 3; const S = o; o += n * 3; const Q = o;
const W = +(process.argv[2] ?? 4096), MIN = +(process.argv[3] ?? 92), EYE = +(process.argv[4] ?? 6);
const i24 = (k) => { const v = raw[k] | (raw[k + 1] << 8) | (raw[k + 2] << 16); return v & 0x800000 ? v - 0x1000000 : v; };
const eye = [0, EYE, 0], sc = [0.84, 0.8, 0.56], tr = [0, -0.6, 1.5], lo = -14 * Math.PI / 180, hi = 62 * Math.PI / 180, H = Math.round(W * (hi - lo) / (2 * Math.PI));
const px = new Float32Array(n * 3), dist = new Float32Array(n), f = 1 / (1 << fb), hist = {};
for (let i = 0; i < n; i++) { let d = 0; for (let k = 0; k < 3; k++) { const w = i24(P + i * 9 + k * 3) * f * sc[k] + tr[k]; const v = w - eye[k]; px[i * 3 + k] = v; d += v * v; } dist[i] = Math.sqrt(d); const b = Math.min(200, Math.floor(dist[i] / 10) * 10); hist[b] = (hist[b] || 0) + 1; }
console.log('splats per 10 m of distance', JSON.stringify(hist));
const idx = new Uint32Array(n); let m = 0; for (let i = 0; i < n; i++) if (dist[i] >= MIN && raw[A + i] >= 6) idx[m++] = i;
const ord = idx.subarray(0, m).sort((a, b) => dist[a] - dist[b]); console.log('kept', m);
const acc = new Float32Array(W * H * 3), T = new Float32Array(W * H).fill(1), kx = W / (2 * Math.PI), ky = H / (hi - lo);
for (let q = 0; q < m; q++) { const i = ord[q], D = dist[i], x = px[i * 3] / D, y = px[i * 3 + 1] / D, z = px[i * 3 + 2] / D, ph = Math.asin(y); if (ph < lo - 0.1 || ph > hi + 0.1) continue; const th = Math.atan2(x, -z), c = Math.max(0.2, Math.cos(ph));
  const ct = Math.cos(th), st = Math.sin(th), e1 = [ct, 0, st], e2 = [-Math.sin(ph) * st, Math.cos(ph), Math.sin(ph) * ct]; const qx = raw[Q + i * 3] / 127.5 - 1, qy = raw[Q + i * 3 + 1] / 127.5 - 1, qz = raw[Q + i * 3 + 2] / 127.5 - 1, qw = Math.sqrt(Math.max(0, 1 - qx * qx - qy * qy - qz * qz));
  const R = [1 - 2 * (qy * qy + qz * qz), 2 * (qx * qy - qz * qw), 2 * (qx * qz + qy * qw), 2 * (qx * qy + qz * qw), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz - qx * qw), 2 * (qx * qz - qy * qw), 2 * (qy * qz + qx * qw), 1 - 2 * (qx * qx + qy * qy)];
  let a = 0, b = 0, d2 = 0; for (let k = 0; k < 3; k++) { const s = Math.exp(raw[S + i * 3 + k] / 16 - 10) / D; let u = 0, v = 0; for (let r = 0; r < 3; r++) { const w = R[r * 3 + k] * sc[r]; u += e1[r] * w; v += e2[r] * w; } u *= s * kx / c; v *= s * ky; a += u * u; b += u * v; d2 += v * v; }
  a += 0.16; d2 += 0.16; const det = a * d2 - b * b; if (det <= 0) continue; const ia = d2 / det, ib = -b / det, id = a / det, rx = Math.min(200, 2.6 * Math.sqrt(a)), ry = Math.min(200, 2.6 * Math.sqrt(d2)), cx = (th + Math.PI) * kx, cy = (hi - ph) * ky, al = raw[A + i] / 255;
  const col = [0, 1, 2].map((k) => Math.max(0, Math.min(1, 0.5 + 0.2820948 * (raw[C + i * 3 + k] / 255 - 0.5) / 0.15)));
  for (let Y = Math.max(0, Math.ceil(cy - ry)); Y <= Math.min(H - 1, cy + ry); Y++) { const dy = -(Y - cy); for (let X = Math.ceil(cx - rx); X <= cx + rx; X++) { const p = Y * W + ((X % W) + W) % W; if (T[p] < 0.01) continue; const dx = X - cx, g = ia * dx * dx + 2 * ib * dx * dy + id * dy * dy; if (g > 6.8) continue; const w = al * Math.exp(-0.5 * g) * T[p]; acc[p * 3] += w * col[0]; acc[p * 3 + 1] += w * col[1]; acc[p * 3 + 2] += w * col[2]; T[p] -= w; } } }
const out = Buffer.alloc(W * H * 4); for (let p = 0; p < W * H; p++) { for (let k = 0; k < 3; k++) out[p * 4 + k] = Math.min(255, acc[p * 3 + k] * 255); out[p * 4 + 3] = 255 * (1 - T[p]); }
const img = sharp(out, { raw: { width: W, height: H, channels: 4 } }); const w = await img.webp({ quality: 82, alphaQuality: 70 }).toBuffer(); fs.writeFileSync(join(import.meta.dirname, '../art/export/arena/skyline.webp'), w); console.log('skyline.webp', w.length);
