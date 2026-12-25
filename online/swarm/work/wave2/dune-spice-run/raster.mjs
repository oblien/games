// Tiny CPU rasteriser: look at the captured GLBs without a browser or Blender.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire('/home/games/package.json');
const sharp = require('sharp');
sharp.concurrency(1);
const root = process.argv[2], out = process.argv[3];
async function load(name, n) {
  const buf = Buffer.concat(Array.from({ length: n }, (_, i) => fs.readFileSync(`${root}/assets/${name}.${i}.bin`)));
  const jl = buf.readUInt32LE(12), json = JSON.parse(buf.toString('utf8', 20, 20 + jl)), base = 20 + jl + 8;
  const acc = i => { const a = json.accessors[i], v = json.bufferViews[a.bufferView]; const o = base + (v.byteOffset || 0) + (a.byteOffset || 0); const n = a.count * ({ SCALAR: 1, VEC2: 2, VEC3: 3 })[a.type]; const T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType]; const stride = v.byteStride; const comps = n / a.count; if (stride && stride !== comps * T.BYTES_PER_ELEMENT) { const r = new T(n); const dv = new DataView(buf.buffer, buf.byteOffset); for (let k = 0; k < a.count; k++) for (let c = 0; c < comps; c++) { const p = o + k * stride + c * T.BYTES_PER_ELEMENT; r[k * comps + c] = a.componentType === 5126 ? dv.getFloat32(p, true) : a.componentType === 5125 ? dv.getUint32(p, true) : dv.getUint16(p, true); } return r; } return new T(buf.buffer.slice(buf.byteOffset + o, buf.byteOffset + o + n * T.BYTES_PER_ELEMENT)); };
  const p = json.meshes[0].primitives[0];
  const pos = acc(p.attributes.POSITION), nor = acc(p.attributes.NORMAL), uv = acc(p.attributes.TEXCOORD_0), idx = acc(p.indices);
  // node rotation: +90 deg about X
  for (const a of [pos, nor]) for (let i = 0; i < a.length; i += 3) { const y = a[i + 1], z = a[i + 2]; a[i + 1] = -z; a[i + 2] = y; }
  const m = json.materials[0], t = json.textures[m.pbrMetallicRoughness.baseColorTexture.index];
  const im = json.images[t.extensions?.EXT_texture_webp?.source ?? t.source], bv = json.bufferViews[im.bufferView];
  const meta = await Promise.all(json.images.map(async i => { const b = json.bufferViews[i.bufferView]; const o = base + (b.byteOffset || 0); const md = await sharp(buf.subarray(o, o + b.byteLength)).metadata(); return `${i.name} ${md.width}x${md.height}`; }));
  console.log(name, meta);
  const tex = await sharp(buf.subarray(base + (bv.byteOffset || 0), base + (bv.byteOffset || 0) + bv.byteLength)).resize(1024, 1024).removeAlpha().raw().toBuffer();
  return { pos, nor, uv, idx, tex };
}
function view(m, W, H, right, up, fwd, center, scale) {
  const img = Buffer.alloc(W * H * 3, 205), z = new Float32Array(W * H).fill(-1e9), n = m.pos.length / 3;
  const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n), sh = new Float32Array(n);
  const L = [0.45, 0.75, 0.48];
  for (let i = 0; i < n; i++) {
    const x = m.pos[i * 3] - center[0], y = m.pos[i * 3 + 1] - center[1], zz = m.pos[i * 3 + 2] - center[2];
    sx[i] = W / 2 + (x * right[0] + y * right[1] + zz * right[2]) * scale; sy[i] = H / 2 - (x * up[0] + y * up[1] + zz * up[2]) * scale; sz[i] = x * fwd[0] + y * fwd[1] + zz * fwd[2];
    sh[i] = 0.45 + 0.75 * Math.max(0, m.nor[i * 3] * (right[0] * L[0] + up[0] * L[1] + fwd[0] * L[2]) + m.nor[i * 3 + 1] * (right[1] * L[0] + up[1] * L[1] + fwd[1] * L[2]) + m.nor[i * 3 + 2] * (right[2] * L[0] + up[2] * L[1] + fwd[2] * L[2]));
  }
  for (let t = 0; t < m.idx.length; t += 3) {
    const a = m.idx[t], b = m.idx[t + 1], c = m.idx[t + 2];
    const x0 = Math.max(0, Math.floor(Math.min(sx[a], sx[b], sx[c]))), x1 = Math.min(W - 1, Math.ceil(Math.max(sx[a], sx[b], sx[c])));
    const y0 = Math.max(0, Math.floor(Math.min(sy[a], sy[b], sy[c]))), y1 = Math.min(H - 1, Math.ceil(Math.max(sy[a], sy[b], sy[c])));
    const d = (sy[b] - sy[c]) * (sx[a] - sx[c]) + (sx[c] - sx[b]) * (sy[a] - sy[c]); if (Math.abs(d) < 1e-6) continue;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const u = ((sy[b] - sy[c]) * (x - sx[c]) + (sx[c] - sx[b]) * (y - sy[c])) / d, v = ((sy[c] - sy[a]) * (x - sx[c]) + (sx[a] - sx[c]) * (y - sy[c])) / d, w = 1 - u - v;
      if (u < -0.01 || v < -0.01 || w < -0.01) continue;
      const q = u * sz[a] + v * sz[b] + w * sz[c], k = y * W + x; if (q < z[k]) continue; z[k] = q;
      const s = u * sh[a] + v * sh[b] + w * sh[c];
      const tu = ((u * m.uv[a * 2] + v * m.uv[b * 2] + w * m.uv[c * 2]) % 1 + 1) % 1, tv = ((u * m.uv[a * 2 + 1] + v * m.uv[b * 2 + 1] + w * m.uv[c * 2 + 1]) % 1 + 1) % 1;
      const o = (Math.min(1023, Math.floor(tv * 1024)) * 1024 + Math.min(1023, Math.floor(tu * 1024))) * 3;
      for (let e = 0; e < 3; e++) img[k * 3 + e] = Math.min(255, m.tex[o + e] * s * 1.35);
    }
  }
  return sharp(img, { raw: { width: W, height: H, channels: 3 } });
}
const bbox = m => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < m.pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], m.pos[i]); hi[i % 3] = Math.max(hi[i % 3], m.pos[i]); } return { lo, hi, c: lo.map((v, i) => (v + hi[i]) / 2) }; };
const worm = await load('worm.glb', 3), rider = await load('fremen.glb', 2);
const wb = bbox(worm), rb = bbox(rider);
console.log('worm bbox', wb, 'rider bbox', rb);
const W = 700, H = 420;
const shots = [
  await view(worm, W, H, [0, 0, 1], [0, 1, 0], [-1, 0, 0], wb.c, 560),
  await view(worm, W, H, [0, 1, 0], [1, 0, 0], [0, 0, -1], wb.c, 560).png().toBuffer().then(b => sharp(b)),
  await view(worm, W, H, [1, 0, 0], [0, 1, 0], [0, 0, 1], [wb.c[0], wb.c[1], wb.hi[2]], 1900),
  await view(worm, W, H, [-1, 0, 0], [0, 1, 0], [0, 0, -1], [wb.c[0], wb.c[1], wb.lo[2]], 1900),
  await view(rider, W, H, [1, 0, 0], [0, 1, 0], [0, 0, 1], rb.c, 420),
  await view(rider, W, H, [0, 0, -1], [0, 1, 0], [1, 0, 0], rb.c, 420),
];
const tiles = await Promise.all(shots.map(async (s, i) => ({ input: await s.png().toBuffer(), left: (i % 2) * W, top: Math.floor(i / 2) * H })));
await sharp({ create: { width: W * 2, height: H * 3, channels: 3, background: '#888' } }).composite(tiles).jpeg({ quality: 85 }).toFile(out);
