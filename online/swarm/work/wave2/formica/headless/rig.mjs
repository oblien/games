// Can the captured ant be reduced without losing its skin weights? meshoptimizer keeps original vertices, so skin.bin stays valid by index.
import { readFileSync } from 'node:fs';
import { MeshoptSimplifier as S } from '/home/games/node_modules/meshoptimizer/meshopt_simplifier.js';
const root = process.argv[2]; const raw = readFileSync(root + '/assets/ant/worker.glb'); const n = raw.readUInt32LE(12), g = JSON.parse(raw.subarray(20, 20 + n)), bin = raw.subarray(28 + n);
const get = (i, C, k) => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], o = (v.byteOffset ?? 0) + (a.byteOffset ?? 0); return new C(new Uint8Array(bin.subarray(o, o + a.count * k * C.BYTES_PER_ELEMENT)).buffer); };
const p = g.meshes[0].primitives[0]; const pos = get(p.attributes.POSITION, Float32Array, 3), nor = get(p.attributes.NORMAL, Float32Array, 3), uv = get(p.attributes.TEXCOORD_0, Float32Array, 2);
const ia = g.accessors[p.indices]; const idx = new Uint32Array(get(p.indices, ia.componentType === 5125 ? Uint32Array : Uint16Array, 1));
await S.ready; const at = new Float32Array(pos.length / 3 * 5); for (let i = 0; i < pos.length / 3; i++) at.set([nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2], uv[i * 2], uv[i * 2 + 1]], i * 5);
const seen = new Map(); let twins = 0; for (let i = 0; i < pos.length; i += 3) { const k = pos[i] + ',' + pos[i + 1] + ',' + pos[i + 2]; if (seen.has(k)) twins++; else seen.set(k, 1); }
console.log('triangles', idx.length / 3, 'vertices', pos.length / 3, 'split vertices (same position)', twins);
for (const t of [5000, 1600, 500]) for (const [name, fn] of [['with normals+uv', () => S.simplifyWithAttributes(idx, pos, 3, at, 5, [0.3, 0.3, 0.3, 0.6, 0.6], null, t * 3, 0.2, [])], ['shape only', () => S.simplify(idx, pos, 3, t * 3, 0.2, [])], ['sloppy', () => S.simplifySloppy(idx, pos, 3, null, t * 3, 0.3)]]) { try { const [o, e] = fn(); console.log('target', t, name, '->', o.length / 3, 'triangles, relative error', e.toFixed(4), 'vertices', new Set(o).size); } catch (x) { console.log(name, 'failed', x.message); } }
