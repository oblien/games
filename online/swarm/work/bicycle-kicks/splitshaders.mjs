import fs from 'node:fs';
for (const n of ['Forward', 'Optics', 'Pitch', 'Viewfinder']) {
  const b = fs.readFileSync(`extract/${n}.shader.bin`); const s = b.toString('latin1');
  let i = 0, g = 0; const out = [];
  while (i < b.length) { let j = i; while (j < b.length && ((b[j] >= 32 && b[j] < 127) || b[j] === 10 || b[j] === 9 || b[j] === 13)) j++;
    if (j - i > 200) { let t = s.substr(i, j - i); let name;
      if (t.startsWith('#version')) { name = `${n}.${g++}.glsl`; }
      else if (t.includes('metal_stdlib')) name = `${n}.metal`; else if (/@(vertex|fragment)/.test(t)) name = `${n}.wgsl`; else { name = null; }
      if (name) { fs.writeFileSync('shaders/' + name, t); out.push(name + ':' + t.length); } }
    i = j + 1; }
  console.log(n, out.join('  '));
}
