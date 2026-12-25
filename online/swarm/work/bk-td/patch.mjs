// Make "puppet.wasm": the original module with the match tick ($350) replaced by an empty body.
import fs from 'node:fs';
const [src, dst, target = '350'] = process.argv.slice(2);
const b = fs.readFileSync(src);
let p = 8;
const uleb = () => { let r = 0, s = 0, x; do { x = b[p++]; r += (x & 127) * 2 ** s; s += 7; } while (x & 128); return r; };
const enc = (n) => { const o = []; do { let x = n % 128; n = Math.floor(n / 128); if (n) x |= 128; o.push(x); } while (n); return Buffer.from(o); };
const out = [b.subarray(0, 8)];
let nImp = 0;
while (p < b.length) {
  const start = p, id = b[p++], len = uleb(), body = p, end = p + len;
  if (id === 2) { let c = uleb(); for (; c > 0; c--) { for (let i = 0; i < 2; i++) { const l = uleb(); p += l; } const k = b[p++]; if (k !== 0) throw Error('only function imports expected'); uleb(); nImp++; } }
  if (id === 10) {
    const count = uleb(); const parts = [enc(count)];
    for (let i = 0; i < count; i++) { const sz = uleb(); const code = b.subarray(p, p + sz); p += sz; const rep = i + nImp === Number(target) ? Buffer.from([0x00, 0x0b]) : code; parts.push(enc(rep.length), rep); }
    const s = Buffer.concat(parts); out.push(Buffer.from([10]), enc(s.length), s);
  } else out.push(b.subarray(start, end));
  p = end;
}
const r = Buffer.concat(out); fs.writeFileSync(dst, r); console.log('valid', WebAssembly.validate(r), b.length, '->', r.length);
