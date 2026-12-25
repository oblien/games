import fs from 'node:fs'; import { parse } from './rivparse.mjs'; import { base } from './dump2.mjs';
const f = parse(process.argv[2], base); const out = process.argv[3];
let last = null; const rows = [];
for (const o of f.objs) {
  const g = k => (o.props.find(p => p[0] === k) || [])[1];
  if (o.typeKey === 106) {
    const b = g(212); if (!b) continue; const h = Buffer.from(b.subarray(0, 12)); const s = h.toString('latin1');
    let ext = 'bin';
    if (h[0] === 0xff && h[1] === 0xd8) ext = 'jpg'; else if (s.startsWith('RIFF') && s.includes('WEBP')) ext = 'webp'; else if (s.startsWith('RIFF')) ext = 'wav';
    else if (s.startsWith('fLaC')) ext = 'flac'; else if (s.startsWith('ID3')) ext = 'mp3'; else if (s.startsWith('\0asm')) ext = 'wasm'; else if (h.readUInt32BE(0) === 0x00010000 && last?.t === 141) ext = 'ttf'; else if (last?.t === 970) ext = 'shader.bin';
    const name = (last?.name || 'unnamed').replace(/[^\w.-]+/g, '_'); fs.writeFileSync(`${out}/${name}.${ext}`, b); rows.push([last?.t, name + '.' + ext, b.length]);
  } else { const n = g(203); if (n) last = { t: o.typeKey, name: Buffer.from(n).toString() }; }
}
console.log(rows.map(r => r.join('\t')).join('\n'));
