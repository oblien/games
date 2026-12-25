// Reads the name table of woff2 files: node fontnames.mjs <files>
import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
const TAGS = 'cmap head hhea hmtx maxp name OS/2 post cvt_ fpgm glyf loca prep CFF_ VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG_ sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill'.split(' ');
for (const file of process.argv.slice(2)) {
  const b = readFileSync(file);
  let p = 48;
  const number = () => { let v = 0; for (let i = 0; i < 5; i++) { const c = b[p++]; v = v * 128 + (c & 127); if (!(c & 128)) break; } return v; };
  const tables = [];
  for (let i = 0; i < b.readUInt16BE(12); i++) {
    const flag = b[p++], version = flag >> 6;
    let tag = TAGS[flag & 63];
    if ((flag & 63) === 63) { tag = b.toString('latin1', p, p + 4); p += 4; }
    let size = number();
    if (tag === 'glyf' || tag === 'loca' ? version === 0 : version !== 0) size = number();
    tables.push([tag, size]);
  }
  const data = brotliDecompressSync(b.subarray(p, p + b.readUInt32BE(20)));
  let at = 0;
  for (const [tag, size] of tables) {
    if (tag === 'name') {
      const t = data.subarray(at, at + size), base = t.readUInt16BE(4), seen = {};
      for (let i = 0; i < t.readUInt16BE(2); i++) {
        const r = 6 + i * 12, id = t.readUInt16BE(r + 6);
        const raw = t.subarray(base + t.readUInt16BE(r + 10), base + t.readUInt16BE(r + 10) + t.readUInt16BE(r + 8));
        if (t.readUInt16BE(r) === 3) seen[id] ??= Buffer.from(raw).swap16().toString('utf16le');
      }
      console.log(file.split('/').pop(), '|', seen[4], '|', seen[0], '|', (seen[13] ?? '').slice(0, 90));
    }
    at += size;
  }
}
