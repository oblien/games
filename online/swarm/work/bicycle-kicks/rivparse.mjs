// Minimal .riv binary reader: header, ToC, then a flat list of objects {typeKey, props}
import fs from 'node:fs';
export class Reader {
  constructor(buf) { this.b = buf; this.p = 0; this.dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength); }
  u8() { return this.b[this.p++]; }
  varuint() { let r = 0, m = 1, x; do { x = this.b[this.p++]; r += (x & 0x7f) * m; m *= 128; } while (x & 0x80); return r; }
  u32() { const v = this.dv.getUint32(this.p, true); this.p += 4; return v; }
  f32() { const v = this.dv.getFloat32(this.p, true); this.p += 4; return v; }
  bytes() { const n = this.varuint(); const s = this.b.subarray(this.p, this.p + n); this.p += n; return s; }
}
export function parse(path, extraTypes = {}) {
  const buf = fs.readFileSync(path);
  const r = new Reader(buf);
  const magic = buf.subarray(0, 4).toString('latin1'); r.p = 4;
  const major = r.varuint(), minor = r.varuint(), fileId = r.varuint();
  const keys = []; for (let k = r.varuint(); k !== 0; k = r.varuint()) keys.push(k);
  const type = {}; let cur = 0, bit = 8;
  for (const k of keys) { if (bit === 8) { cur = r.u32(); bit = 0; } type[k] = (cur >> bit) & 3; bit += 2; }
  Object.assign(type, extraTypes);
  const objs = []; const start = r.p;
  while (r.p < buf.length) {
    const off = r.p; const tk = r.varuint(); const props = [];
    for (;;) {
      const po = r.p; const pk = r.varuint(); if (pk === 0) break;
      const t = type[pk];
      if (t === undefined) { return { magic, major, minor, fileId, keys, type, objs, start, error: { at: po, typeKey: tk, propKey: pk, objIndex: objs.length, props }, buf }; }
      let v; if (t === 0) v = r.varuint(); else if (t === 1) v = r.bytes(); else if (t === 2) v = r.f32(); else v = r.u32();
      props.push([pk, v]);
    }
    objs.push({ off, end: r.p, typeKey: tk, props });
  }
  return { magic, major, minor, fileId, keys, type, objs, start, buf };
}
