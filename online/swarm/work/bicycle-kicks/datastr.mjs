import fs from 'node:fs';
const b = fs.readFileSync(process.argv[2]); let p = 8;
const uleb = () => { let r = 0, s = 0, x; do { x = b[p++]; r += (x & 127) * 2 ** s; s += 7; } while (x & 128); return r; };
const sleb = () => { let r = 0, s = 0, x; do { x = b[p++]; r |= (x & 127) << s; s += 7; } while (x & 128); if (s < 32 && (x & 64)) r |= -1 << s; return r; };
export const segs = [];
while (p < b.length) { const id = b[p++]; const n = uleb(); const end = p + n; if (id === 11) { const c = uleb(); for (let i = 0; i < c; i++) { const fl = uleb(); let off = 0; if (fl === 0) { p++; off = sleb(); p++; } else if (fl === 2) { uleb(); p++; off = sleb(); p++; } const len = uleb(); segs.push({ off, data: b.subarray(p, p + len) }); p += len; } } p = end; }
let max = 0; for (const s of segs) max = Math.max(max, s.off + s.data.length);
export const mem = Buffer.alloc(max + 16); for (const s of segs) s.data.copy(mem, s.off);
export const strings = [];
for (let a = 0; a + 20 < max; a += 4) { const rtId = mem.readUInt32LE(a + 12), sz = mem.readUInt32LE(a + 16); if (rtId === 2 && sz > 0 && sz % 2 === 0 && sz < 40000 && a + 20 + sz <= max) { const s = mem.subarray(a + 20, a + 20 + sz).toString('utf16le'); if (/^[\x09\x0a\x0d\x20-\x7e\u00a0-\uffff]*$/.test(s)) strings.push([a + 20, s]); } }
if (process.argv[1].endsWith('datastr.mjs')) { console.log('segments', segs.length, 'memMax', max, 'strings', strings.length); for (const [a, s] of strings) console.log(a + '\t' + JSON.stringify(s)); }
