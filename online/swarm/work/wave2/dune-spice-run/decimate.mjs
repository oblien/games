import fs from 'node:fs'; import { createRequire } from 'node:module';
const require = createRequire('/home/games/package.json'); const sharp = require('sharp'); sharp.concurrency(1);
const { MeshoptSimplifier: S } = await import('/home/games/node_modules/meshoptimizer/index.js').catch(() => import('/home/games/node_modules/meshoptimizer/meshopt_simplifier.module.js'));
await S.ready;
const root = process.argv[2], out = process.argv[3];
async function load(name, n) {
  const b = Buffer.concat(Array.from({ length: n }, (_, i) => fs.readFileSync(`${root}/assets/${name}.${i}.bin`))), jl = b.readUInt32LE(12), j = JSON.parse(b.toString('utf8', 20, 20 + jl)), base = 20 + jl + 8;
  const get = i => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], c = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type], T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType], sz = T.BYTES_PER_ELEMENT, st = v.byteStride || c * sz, o = base + (v.byteOffset || 0) + (a.byteOffset || 0), r = new T(a.count * c), d = new DataView(b.buffer, b.byteOffset); for (let k = 0; k < a.count; k++) for (let e = 0; e < c; e++) { const p = o + k * st + e * sz; r[k * c + e] = sz === 2 ? d.getUint16(p, true) : a.componentType === 5126 ? d.getFloat32(p, true) : d.getUint32(p, true); } return r; };
  const p = j.meshes[0].primitives[0], im = j.images[(t => t.extensions?.EXT_texture_webp?.source ?? t.source)(j.textures[j.materials[0].pbrMetallicRoughness.baseColorTexture.index])], bv = j.bufferViews[im.bufferView];
  const raw = b.subarray(base + (bv.byteOffset || 0), base + (bv.byteOffset || 0) + bv.byteLength);
  return { pos: get(p.attributes.POSITION), nor: get(p.attributes.NORMAL), uv: get(p.attributes.TEXCOORD_0), idx: Uint32Array.from(get(p.indices)), raw, tex: await sharp(raw).resize(1024, 1024).removeAlpha().raw().toBuffer() };
}
function reduce(m, tris) { const at = new Float32Array(m.pos.length / 3 * 5); for (let i = 0; i < m.pos.length / 3; i++) { at.set(m.nor.subarray(i * 3, i * 3 + 3), i * 5); at.set(m.uv.subarray(i * 2, i * 2 + 2), i * 5 + 3); } const [idx, err] = S.simplifyWithAttributes(m.idx, m.pos, 3, at, 5, [.4, .4, .4, .6, .6], null, tris * 3, .08); return { idx, err, tris: idx.length / 3, verts: new Set(idx).size }; }
function draw(m, idx, W, H, R, U, F, c, k) {
  const img = Buffer.alloc(W * H * 3, 205), z = new Float32Array(W * H).fill(-1e9), P = i => { const x = m.pos[i * 3] - c[0], y = m.pos[i * 3 + 1] - c[1], q = m.pos[i * 3 + 2] - c[2]; return [W / 2 + (x * R[0] + y * R[1] + q * R[2]) * k, H / 2 - (x * U[0] + y * U[1] + q * U[2]) * k, x * F[0] + y * F[1] + q * F[2]]; };
  const L = [0, 1, 2].map(e => R[e] * .45 + U[e] * .7 + F[e] * .55), sh = i => .42 + .8 * Math.max(0, m.nor[i * 3] * L[0] + m.nor[i * 3 + 1] * L[1] + m.nor[i * 3 + 2] * L[2]);
  for (let t = 0; t < idx.length; t += 3) { const [a, b, d] = [idx[t], idx[t + 1], idx[t + 2]], A = P(a), B = P(b), C = P(d), D = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(D) < 1e-6) continue; const sa = sh(a), sb = sh(b), sc = sh(d);
    for (let y = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))); y <= Math.min(H - 1, Math.ceil(Math.max(A[1], B[1], C[1]))); y++) for (let x = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))); x <= Math.min(W - 1, Math.ceil(Math.max(A[0], B[0], C[0]))); x++) { const u = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (y - C[1])) / D, v = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / D, w = 1 - u - v; if (u < -.002 || v < -.002 || w < -.002) continue; const q = u * A[2] + v * B[2] + w * C[2], o = y * W + x; if (q < z[o]) continue; z[o] = q;
      const tu = u * m.uv[a * 2] + v * m.uv[b * 2] + w * m.uv[d * 2], tv = u * m.uv[a * 2 + 1] + v * m.uv[b * 2 + 1] + w * m.uv[d * 2 + 1], e = (Math.min(1023, Math.max(0, Math.floor(tv * 1024))) * 1024 + Math.min(1023, Math.max(0, Math.floor(tu * 1024)))) * 3, s = (u * sa + v * sb + w * sc) * 1.35; for (let g = 0; g < 3; g++) img[o * 3 + g] = Math.min(255, m.tex[e + g] * s); } }
  return sharp(img, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer();
}
const worm = await load('worm.glb', 3), rider = await load('fremen.glb', 2), W = 480, H = 330, tiles = [];
// source axes: x right, z = -up, y = length (head at -y after the +90 deg node turn: world z = y, world y = -z)
const side = [[0, 1, 0], [0, 0, -1], [-1, 0, 0]], front = [[1, 0, 0], [0, 0, -1], [0, 1, 0]];
let row = 0;
for (const n of [180000, 18000, 6000]) { const r = n === 180000 ? { idx: worm.idx, tris: 180000, verts: worm.pos.length / 3, err: 0 } : reduce(worm, n); console.log('worm target', n, '->', r.tris, 'triangles', r.verts, 'vertices, relative error', r.err.toFixed(4)); tiles.push([await draw(worm, r.idx, W, H, ...side, [0, .28, -.097], 1500), 0, row], [await draw(worm, r.idx, W, H, ...front, [0, .4, -.097], 1500), 1, row]); row++; }
row = 0; for (const n of [89990, 6000, 2500]) { const r = n === 89990 ? { idx: rider.idx, tris: n, verts: rider.pos.length / 3, err: 0 } : reduce(rider, n); console.log('rider target', n, '->', r.tris, 'triangles', r.verts, 'vertices, relative error', r.err.toFixed(4)); tiles.push([await draw(rider, r.idx, W, H, ...front, [.03, .128, -.475], 330), 2, row]); row++; }
await sharp({ create: { width: W * 3, height: H * 3, channels: 3, background: '#777' } }).composite(tiles.map(([input, x, y]) => ({ input, left: x * W, top: y * H }))).jpeg({ quality: 86 }).toFile(out);
for (const [n, m] of [['worm', worm], ['rider', rider]]) for (const s of [2048, 1024]) console.log(n, 'colour texture at', s, (await sharp(m.raw).resize(s, s).webp({ quality: 80 }).toBuffer()).length >> 10, 'KB');
const atlas = await sharp(`${root}/assets/effects/sand-atlas.png`).metadata(); console.log('sand atlas', atlas.width, atlas.height, atlas.channels, 'channels; as webp', (await sharp(`${root}/assets/effects/sand-atlas.png`).webp({ quality: 82, alphaQuality: 85 }).toBuffer()).length >> 10, 'KB');
