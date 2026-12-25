// The original game module becomes a "puppet": its match rules (function 350) and its pose solver (function 482) are replaced
// by empty bodies. What is left builds the town, the grass, the light and the camera effects from the state that we write.
const uleb = (b, at) => { let r = 0, s = 0, x; do { x = b[at.p++]; r += (x & 127) * 2 ** s; s += 7; } while (x & 128); return r; };
const enc = (n) => { const o = []; do { let x = n % 128; n = Math.floor(n / 128); if (n) x |= 128; o.push(x); } while (n); return Buffer.from(o); };

export function puppet(b, empty = [350, 482]) {
  const at = { p: 8 }, out = [b.subarray(0, 8)];
  let imports = 0;
  while (at.p < b.length) {
    const start = at.p, id = b[at.p++], len = uleb(b, at), end = at.p + len;
    if (id === 2) for (let c = uleb(b, at); c > 0; c--) { for (let i = 0; i < 2; i++) { const l = uleb(b, at); at.p += l; } if (b[at.p++] !== 0) throw Error('only function imports expected'); uleb(b, at); imports++; }
    if (id === 10) {
      const count = uleb(b, at), parts = [enc(count)];
      for (let i = 0; i < count; i++) { const size = uleb(b, at); const code = empty.includes(i + imports) ? Buffer.from([0x00, 0x0b]) : b.subarray(at.p, at.p + size); at.p += size; parts.push(enc(code.length), code); }
      const s = Buffer.concat(parts);
      out.push(Buffer.from([10]), enc(s.length), s);
    } else out.push(b.subarray(start, end));
    at.p = end;
  }
  const r = Buffer.concat(out);
  if (!WebAssembly.validate(r)) throw Error('patched module is not valid');
  return r;
}
