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
const worm = await load('worm.glb', 3), scale = 210 / 1.19016;
const stat = (idx, label) => { const L = []; for (let t = 0; t < idx.length; t += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) L.push(Math.abs(worm.pos[idx[t + a] * 3 + 1] - worm.pos[idx[t + b] * 3 + 1]) * scale); L.sort((a, b) => a - b); const q = p => L[Math.floor(p * (L.length - 1))].toFixed(1); console.log(label, 'edge length along the body in units: median', q(.5), 'p90', q(.9), 'p99', q(.99), 'longest', q(1)); };
stat(worm.idx, 'original 180000');
for (const n of [24000, 18000, 6000]) { const r = reduce(worm, n); stat(r.idx, 'reduced ' + r.tris); }
// what an edge of length L does on the tightest bend: height of the gap between chord and arc
for (const [name, R] of [['hop crest, radius 55', 55], ['tightest cruise turn, radius 59', 59], ['dive entry, radius 30', 30]]) console.log(name, [4, 8, 14, 20].map(L => `edge ${L}: ${(R - Math.sqrt(R * R - L * L / 4)).toFixed(2)}`).join('  '));
