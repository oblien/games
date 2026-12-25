// Makes the three giant statues from the original hero models: posed, thinned out, light and shadow baked per vertex, textures turned into marble, granite and gold.
//   node art/blender/arena/bake-statues.mjs [preview.jpg]      about 20 s, no browser and no Blender needed. Owner: arena.
// Writes art/export/arena/statues.bin (header + arrays, read by src/view/arena/statues.js) and statues.webp (three pictures side by side).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { MeshoptSimplifier } from 'meshoptimizer';
import { library } from '../../../../../shared/build.mjs';
import { Raster, loadGlb, sheet, skin } from '../../../tools/render-portraits.mjs';
import { B, createPoser, parseClips } from '../../../src/view/heroes/rig.js';
import { createPuppet } from '../../../src/view/heroes/moves.js';

const root = join(import.meta.dirname, '../../..'), out = join(root, 'art/export/arena'), preview = process.argv[2];
const head = JSON.parse(readFileSync(join(root, 'art/export/heroes/clips.json'))), raw = readFileSync(join(root, 'art/export/heroes/clips.bin'));
const bank = parseClips(head, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const TRIANGLES = 4200, SIZE = 512;

/** pose(u) bends the puppet. ball, gem: joint it belongs to and offset in cm. */
const STATUES = [
  { id: 'kira', pose(u) { u.hips(5, -1, 0); u.tilt(0, 0, 0.05); u.back(-0.12, 0.12, -0.04); u.head(-0.28, 0.1, -0.05); u.foot(1, 12, 0, 6, { open: 0.35 }); u.foot(-1, 17, 0, -12, { open: 0.5 }); u.arm(-1, [0.42, 0.9, 0.12], [0.02, 1, 0.16]); u.arm(1, [0.75, -0.62, -0.12], [-0.62, -0.12, 0.42]); }, gem: { joint: B.handR, at: [0, 36, 3], glow: true } },
  { id: 'nova', pose(u) { u.hips(-3, -2, 0); u.back(-0.12, -0.08, 0); u.head(0.04, 0.12, 0); u.foot(1, 21, 0, -4, { open: 0.5 }); u.foot(-1, 13, 33, 27, { open: 0.25, pitch: -0.08 }); u.arm(1, [0.5, -0.74, 0.42], [-0.9, 0.14, 0.36]); u.arm(-1, [0.55, -0.64, 0.46], [-0.9, 0.02, 0.44]); }, ball: { joint: B.footR, at: [0, -26, 7] } },
  { id: 'zane', pose(u) { u.hips(0, -5, 3); u.tilt(0.02, 0, 0); u.back(-0.2, 0.1, 0); u.head(-0.18, 0.08, 0); u.foot(1, 24, 0, 11, { open: 0.45 }); u.foot(-1, 23, 0, -13, { open: 0.6 }); u.arm(1, [0.93, 0.22, 0.12], [0.5, 0.86, 0.12]); u.arm(-1, [0.93, 0.05, 0.3], [0.62, 0.52, 0.68]); }, gem: { joint: B.handR, at: [-6, 31, 9], glow: true } },
];

/** Football as a sphere with a soft panel pattern, all gold. */
function ball(center, r) {
  const pos = [], nor = [], index = [], N = 14, M = 20;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = (i / N) * Math.PI, b = (j / M) * Math.PI * 2, n = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; nor.push(...n); pos.push(center[0] + n[0] * r, center[1] + n[1] * r, center[2] + n[2] * r); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j; if (i) index.push(a, a + 1, a + M + 1); if (i < N - 1) index.push(a + 1, a + M + 2, a + M + 1); }
  return { pos, nor, index };
}
/** The Flux Crystal in the hand of a statue: flat faces, glows. */
function gem(center, w, h) {
  const pos = [], nor = [], index = [], ring = [0, 1, 2, 3, 4, 5].map((i) => [Math.cos((i / 6) * Math.PI * 2) * w, 0, Math.sin((i / 6) * Math.PI * 2) * w]);
  for (let i = 0; i < 6; i++) for (const [a, b, c] of [[ring[(i + 1) % 6], ring[i], [0, h, 0]], [ring[i], ring[(i + 1) % 6], [0, -h, 0]]]) {
    const e = [0, 1, 2].map((k) => b[k] - a[k]), f = [0, 1, 2].map((k) => c[k] - a[k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n), at = pos.length / 3;
    for (const q of [a, b, c]) { pos.push(q[0] + center[0], q[1] + center[1], q[2] + center[2]); nor.push(n[0] / l, n[1] / l, n[2] / l); }
    index.push(at, at + 1, at + 2);
  }
  return { pos, nor, index };
}
/** Share of the sky that a point sees, by rays against a coarse grid of triangles. */
function shade(pos, nor, index, rays = 40, reach = 0.75) {
  const cell = 0.09, grid = new Map(), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512), n = pos.length / 3, open = new Float32Array(n);
  for (let t = 0; t < index.length; t += 3) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) { const v = pos[index[t + k] * 3 + c]; lo[c] = Math.min(lo[c], v); hi[c] = Math.max(hi[c], v); }
    for (let x = Math.floor(lo[0] / cell); x <= hi[0] / cell; x++) for (let y = Math.floor(lo[1] / cell); y <= hi[1] / cell; y++) for (let z = Math.floor(lo[2] / cell); z <= hi[2] / cell; z++) { const k = key(x, y, z), l = grid.get(k); if (l) l.push(t); else grid.set(k, [t]); }
  }
  const dirs = Array.from({ length: rays }, (_, i) => { const y = Math.sqrt((i + 0.5) / rays), r = Math.sqrt(1 - y * y), a = i * 2.399963; return [r * Math.cos(a), y, r * Math.sin(a)]; });
  for (let i = 0; i < n; i++) {
    const nx = nor[i * 3], ny = nor[i * 3 + 1], nz = nor[i * 3 + 2], ax = Math.abs(ny) > 0.9 ? 1 : 0, ay = ax ? 0 : 1;
    let tx = ay * nz, ty = -ax * nz, tz = ax * ny - ay * nx; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
    const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx, ox = pos[i * 3] + nx * 0.012, oy = pos[i * 3 + 1] + ny * 0.012, oz = pos[i * 3 + 2] + nz * 0.012;
    let free = 0;
    for (const [a, b, c] of dirs) {
      const dx = tx * a + nx * b + bx * c, dy = ty * a + ny * b + by * c, dz = tz * a + nz * b + bz * c;
      let hit = oy + dy * reach < 0 && dy < 0 ? 0.5 : 0;
      const seen = new Set();
      for (let s = 0; s < reach && hit < 1; s += cell * 0.6) {
        const list = grid.get(key(Math.floor((ox + dx * s) / cell), Math.floor((oy + dy * s) / cell), Math.floor((oz + dz * s) / cell)));
        if (!list) continue;
        for (const t of list) {
          if (seen.has(t)) continue;
          seen.add(t);
          const A = index[t] * 3, C = index[t + 1] * 3, D = index[t + 2] * 3, e1x = pos[C] - pos[A], e1y = pos[C + 1] - pos[A + 1], e1z = pos[C + 2] - pos[A + 2], e2x = pos[D] - pos[A], e2y = pos[D + 1] - pos[A + 1], e2z = pos[D + 2] - pos[A + 2];
          const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
          if (Math.abs(det) < 1e-9) continue;
          const vx = ox - pos[A], vy = oy - pos[A + 1], vz = oz - pos[A + 2], u = (vx * px + vy * py + vz * pz) / det;
          if (u < 0 || u > 1) continue;
          const qx = vy * e1z - vz * e1y, qy = vz * e1x - vx * e1z, qz = vx * e1y - vy * e1x, v = (dx * qx + dy * qy + dz * qz) / det;
          if (v < 0 || u + v > 1) continue;
          const d = (e2x * qx + e2y * qy + e2z * qz) / det;
          if (d > 0.004 && d < reach) { hit = 1; break; }
        }
      }
      free += 1 - hit;
    }
    open[i] = free / rays;
  }
  return open;
}

await MeshoptSimplifier.ready;
const parts = [], cells = [], atlas = Buffer.alloc(SIZE * 3 * SIZE * 3);
for (const [slot, s] of STATUES.entries()) {
  const m = loadGlb(library('league-of-football/assets/hero_' + s.id + '.glb')), p = createPoser(m, bank, s.id), u = createPuppet(p);
  p.start(); p.add('idle', 0); s.pose(u); p.fk();
  const g = skin(m, p.P, p.Q), n = g.pos.length / 3, uv = m.uv;
  // Thin out. Keeps seams because positions, normals and picture coordinates count.
  const extra = new Float32Array(n * 5); for (let i = 0; i < n; i++) extra.set([g.nor[i * 3], g.nor[i * 3 + 1], g.nor[i * 3 + 2], uv[i * 2], uv[i * 2 + 1]], i * 5);
  const [index] = MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(m.index), g.pos, 3, extra, 5, [0.35, 0.35, 0.35, 0.8, 0.8], null, TRIANGLES * 3, 0.03);
  const used = new Map(), pos = [], nor = [], tex = [], gold = [], idx = [];
  for (const i of index) { let k = used.get(i); if (k === undefined) { k = used.size; used.set(i, k); pos.push(g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]); nor.push(g.nor[i * 3], g.nor[i * 3 + 1], g.nor[i * 3 + 2]); tex.push(uv[i * 2], uv[i * 2 + 1]); gold.push(0); } idx.push(k); }
  if (s.ball) {
    const j = s.ball.joint * 3, c = [0, 1, 2].map((k) => (p.P[j + k] + s.ball.at[k]) / 100), b = ball(c, 0.17), base = pos.length / 3;
    pos.push(...b.pos); nor.push(...b.nor); for (let i = 0; i < b.pos.length / 3; i++) { tex.push(0, 0); gold.push(1); } idx.push(...b.index.map((v) => v + base));
  }
  let shine = -1;
  if (s.gem) {
    const j = s.gem.joint * 3, c = [0, 1, 2].map((k) => (p.P[j + k] + s.gem.at[k]) / 100), b = gem(c, 0.13, 0.27);
    shine = pos.length / 3; pos.push(...b.pos); nor.push(...b.nor); for (let i = 0; i < b.pos.length / 3; i++) { tex.push(0, 0); gold.push(2); } idx.push(...b.index.map((v) => v + shine));
  }
  let low = 1e9, high = -1e9; for (let i = 1; i < pos.length; i += 3) { low = Math.min(low, pos[i]); high = Math.max(high, pos[i]); }
  for (let i = 1; i < pos.length; i += 3) pos[i] -= low;
  high -= low;
  const open = shade(pos, nor, idx), light = new Float32Array(pos.length);
  for (let i = 0; i < pos.length / 3; i++) {
    const x = nor[i * 3], y = nor[i * 3 + 1], z = nor[i * 3 + 2], h = pos[i * 3 + 1] / high, ao = 0.25 + 0.85 * open[i] ** 1.35;
    // Floodlights in front and above, violet evening from the back, a cold lamp at the feet.
    const key = Math.max(0, x * 0.42 + y * 0.52 + z * 0.74), sky = 0.5 + 0.5 * y, back = Math.max(0, -x * 0.5 + y * 0.25 - z * 0.6) , up = Math.max(0, z * 0.8 - y * 0.6) * Math.exp(-h * 3.2);
    light[i * 3] = ao * (0.13 + 0.12 * sky + 0.98 * key ** 1.25 + 0.42 * back + 0.05 * up);
    light[i * 3 + 1] = ao * (0.13 + 0.13 * sky + 0.88 * key ** 1.25 + 0.24 * back + 0.42 * up);
    light[i * 3 + 2] = ao * (0.24 + 0.25 * sky + 0.7 * key ** 1.25 + 0.52 * back + 0.55 * up);
    if (gold[i] === 2) { const f = 0.75 + 0.35 * y + 0.25 * x; light[i * 3] = f; light[i * 3 + 1] = f; light[i * 3 + 2] = f; }
  }
  parts.push({ id: s.id, height: high, pos, tex, gold, light, idx });
  // Marble, granite and gold instead of skin, cloth and trim.
  const { data } = await sharp(m.image).resize(SIZE, SIZE).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = (y * SIZE + x) * 3, r = data[i] / 255, gg = data[i + 1] / 255, b = data[i + 2] / 255, max = Math.max(r, gg, b), min = Math.min(r, gg, b), sat = max > 0 ? (max - min) / max : 0, lum = 0.3 * r + 0.59 * gg + 0.11 * b;
    const skinny = r > gg && gg > b && r > 0.42 && sat > 0.2 && sat < 0.62 ? 1 : 0;
    const accent = s.id === 'nova' ? (r > 0.36 && gg < r * 0.42 ? 1 : 0) : s.id === 'zane' ? (r > 0.5 && gg > r * 0.62 && b < r * 0.55 && !(sat < 0.45) ? 1 : 0) : 0;
    const vein = 0.93 + 0.1 * Math.sin(x * 0.045 + 3 * Math.sin(y * 0.031 + slot)) * Math.sin(y * 0.06 + 2 * Math.sin(x * 0.027)), grain = 0.96 + 0.08 * (((x * 73856093) ^ (y * 19349663)) % 97) / 97;
    let c;
    if (accent) c = [0.95 * (0.55 + 0.55 * lum), 0.66 * (0.55 + 0.6 * lum), 0.27 * (0.5 + 0.6 * lum)];
    else if (skinny) { const v = (0.44 + 0.62 * lum) * vein * grain; c = [0.72 * v, 0.74 * v, 0.88 * v]; }
    else if (s.id === 'kira' && sat < 0.35) { const v = (0.4 + 0.6 * lum) * vein * grain; c = [0.78 * v, 0.8 * v, 0.92 * v]; }
    else { const v = (0.5 + 1.5 * lum) * vein * grain; c = [0.2 * v, 0.24 * v, 0.44 * v]; }
    const o = (y * SIZE * 3 + slot * SIZE + x) * 3; for (let k = 0; k < 3; k++) atlas[o + k] = Math.max(0, Math.min(255, Math.round(c[k] * 255)));
  }
  if (preview) for (const eye of [[1.6, 0.5, 4.6], [-2.4, 0.4, 3.8]]) {
    const r = new Raster(340, 440, { eye, at: [0, 1.08, 0], fov: 32 }), col = new Float32Array(pos.length), t = (i, k) => atlas[(Math.min(SIZE - 1, Math.floor((tex[i * 2 + 1] % 1) * SIZE)) * SIZE * 3 + slot * SIZE + Math.min(SIZE - 1, Math.floor((tex[i * 2] % 1) * SIZE))) * 3 + k] / 255;
    for (let i = 0; i < pos.length / 3; i++) for (let k = 0; k < 3; k++) col[i * 3 + k] = light[i * 3 + k] * (gold[i] ? (gold[i] === 2 ? [0.2, 0.9, 1.2] : [0.9, 0.55, 0.16])[k] : t(i, k) ** 2.2) * 1.4;
    r.mesh({ pos: Float32Array.from(pos), nor: Float32Array.from(nor), index: idx }, { color: col, rim: [0, 0, 0] });
    cells.push({ raster: r, label: s.id + ' ' + idx.length / 3 + ' triangles' });
  }
}
await sharp(atlas, { raw: { width: SIZE * 3, height: SIZE, channels: 3 } }).webp({ quality: 78 }).toFile(join(out, 'statues.webp'));
// Header: count, then per statue: height x 1000, vertices, indices. Arrays: position Int16 x 3 (1/8000 m), uv Uint16 x 2 (atlas), light Uint8 x 3 (128 = 1), kind Uint8 (0 stone, 128 glowing crystal, 255 gold), index Uint16. Padded to 4 bytes.
const chunks = [], push = (a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); chunks.push(b); if (b.length % 4) chunks.push(Buffer.alloc(4 - (b.length % 4))); };
push(Uint32Array.from([parts.length, ...parts.flatMap((q) => [Math.round(q.height * 1000), q.pos.length / 3, q.idx.length])]));
for (const [slot, q] of parts.entries()) {
  const n = q.pos.length / 3, uv = new Uint16Array(n * 2), light = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { uv[i * 2] = Math.round(((slot + 0.004 + (q.tex[i * 2] - Math.floor(q.tex[i * 2])) * 0.992) / 3) * 65535); uv[i * 2 + 1] = Math.round((1 - (q.tex[i * 2 + 1] - Math.floor(q.tex[i * 2 + 1]))) * 65535); for (let k = 0; k < 3; k++) light[i * 4 + k] = Math.min(255, Math.round(q.light[i * 3 + k] * 128)); light[i * 4 + 3] = q.gold[i] === 2 ? 128 : q.gold[i] ? 255 : 0; }
  push(Int16Array.from(q.pos, (v) => Math.round(v * 8000))); push(uv); push(light); push(Uint16Array.from(q.idx));
}
const file = Buffer.concat(chunks); writeFileSync(join(out, 'statues.bin'), file);
if (preview) await sheet(cells, 6, preview);
console.log(parts.map((q) => q.id + ' ' + q.idx.length / 3 + ' triangles, ' + q.pos.length / 3 + ' points, ' + q.height.toFixed(2) + ' m').join('; '), Math.round(file.length / 1024) + ' KB');
