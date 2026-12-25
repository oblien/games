// Reduced index lists for the original kid mesh (40k triangles with every hairstyle). The vertices stay in place, so the original
// skinning and shaders keep working. Output: lod.bin.gz = u32 header length, JSON header, u16 indices.
//   header: { near|far|tiny: { "<part>": [first, count] } } — one range per mesh part, engine/index.js joins those that are in use.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { MeshoptSimplifier } from 'meshoptimizer';

/** Share of the triangles that stays, by level. Face, eyes and shoes carry the character, hair and cloth can lose more. */
const KEEP = {
  near: (part) => (part === 0 ? 0.62 : part === 1 || part === 2 ? 0.7 : part >= 32 ? 0.5 : 0.55),
  far: (part) => (part === 0 ? 0.24 : part >= 32 && part < 48 ? 0.2 : 0.2),
  tiny: () => 0.075,
};
const ERROR = { near: 0.004, far: 0.014, tiny: 0.05 };

export async function buildLods(dir, { log = false } = {}) {
  await MeshoptSimplifier.ready;
  const f = gunzipSync(readFileSync(join(dir, 'Forward.gz'))), t = gunzipSync(readFileSync(join(dir, 'Triangles.gz')));
  const n = f.readUInt32LE(0), attributes = f.readUInt32LE(4), at = 8 + n * 24, map = at + attributes * 16;
  const index = new Uint16Array(t.buffer.slice(t.byteOffset, t.byteOffset + 141732 * 2));
  const position = new Float32Array(n * 3), part = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) position[i * 3 + k] = f.readFloatLE(8 + i * 24 + k * 4);
    part[i] = f[at + f.readUInt16LE(map + i * 2) * 16 + 13];
  }
  const groups = {};
  for (let i = 0; i < index.length; i += 3) (groups[part[index[i]]] ??= []).push(index[i], index[i + 1], index[i + 2]);
  const header = { full: {}, near: {}, far: {}, tiny: {} }, chunks = [];
  let first = 0;
  const table = [];
  for (const [id, list] of Object.entries(groups)) {
    const row = [id, list.length / 3];
    for (const level of ['near', 'far', 'tiny']) {
      const want = Math.max(36, Math.floor((list.length / 3) * KEEP[level](+id)) * 3);
      let [out] = MeshoptSimplifier.simplify(new Uint32Array(list), position, 3, Math.min(want, list.length), ERROR[level], ['LockBorder']);
      if (level === 'tiny' && out.length > want * 1.6) [out] = MeshoptSimplifier.simplifySloppy(new Uint32Array(list), position, 3, null, Math.min(want, list.length), 0.2);
      header[level][id] = [first, out.length];
      chunks.push(Uint16Array.from(out));
      first += out.length;
      row.push(out.length / 3);
    }
    table.push(row);
  }
  delete header.full;
  if (log) { console.log('part full near far tiny'); for (const r of table) console.log(r.join('\t')); console.log('sum', [1, 2, 3, 4].map((k) => table.reduce((s, r) => s + r[k], 0)).join(' ')); }
  const json = Buffer.from(JSON.stringify(header)), pad = Buffer.alloc((4 - ((4 + json.length) % 4)) % 4, 32), head = Buffer.alloc(4);
  head.writeUInt32LE(json.length + pad.length);
  writeFileSync(join(dir, 'lod.bin.gz'), gzipSync(Buffer.concat([head, json, pad, ...chunks.map((c) => Buffer.from(c.buffer))]), { level: 9 }));
}
if (process.argv[1]?.endsWith('lod.mjs')) await buildLods(join(import.meta.dirname, '../.cache/assets'), { log: true });
