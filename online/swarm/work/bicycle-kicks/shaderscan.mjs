import fs from 'node:fs';
for (const n of ['Forward', 'Optics', 'Pitch', 'Viewfinder']) {
  const b = fs.readFileSync(`extract/${n}.shader.bin`); const s = b.toString('latin1');
  const count = re => (s.match(re) || []).length;
  console.log(`== ${n} ${b.length}  #version:${count(/#version/g)}  @vertex:${count(/@vertex/g)}  @fragment:${count(/@fragment/g)}  metal_stdlib:${count(/metal_stdlib/g)}  DXBC:${count(/DXBC/g)}  DXIL:${count(/DXIL/g)}  SPIRV:${count(/\x03\x02\x23\x07/g)} void main:${count(/void main/g)} MTLB:${count(/MTLB/g)} cbuffer:${count(/cbuffer/g)}`);
  // printable runs > 200 chars
  let i = 0; const runs = []; while (i < b.length) { let j = i; while (j < b.length && ((b[j] >= 32 && b[j] < 127) || b[j] === 10 || b[j] === 9 || b[j] === 13)) j++; if (j - i > 200) runs.push([i, j - i]); i = j + 1; }
  for (const [o, l] of runs) console.log(`  run @${o} len ${l} : ${JSON.stringify(s.substr(o, 110))}`);
}
