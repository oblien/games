import fs from 'node:fs';
const b = fs.readFileSync(process.argv[2]); let p = 8;
const uleb = () => { let r = 0, s = 0, x; do { x = b[p++]; r += (x & 127) * 2 ** s; s += 7; } while (x & 128); return r; };
const str = () => { const n = uleb(); const s = b.subarray(p, p + n).toString('utf8'); p += n; return s; };
const VT = { 0x7f: 'i32', 0x7e: 'i64', 0x7d: 'f32', 0x7c: 'f64', 0x7b: 'v128', 0x70: 'funcref', 0x6f: 'externref' };
const types = [], imports = [], funcs = [], exports_ = []; const secs = [];
while (p < b.length) {
  const id = b[p++]; const n = uleb(); const end = p + n; let label = id;
  if (id === 0) { const nm = str(); label = 'custom:' + nm; }
  if (id === 1) { const c = uleb(); for (let i = 0; i < c; i++) { p++; const a = uleb(); const ps = []; for (let j = 0; j < a; j++) ps.push(VT[b[p++]]); const r = uleb(); const rs = []; for (let j = 0; j < r; j++) rs.push(VT[b[p++]]); types.push(`(${ps})->${rs}`); } }
  if (id === 2) { const c = uleb(); for (let i = 0; i < c; i++) { const m = str(), nm = str(); const k = b[p++]; let d; if (k === 0) d = 'func ' + types[uleb()]; else if (k === 1) { p++; const fl = uleb(); uleb(); if (fl & 1) uleb(); d = 'table'; } else if (k === 2) { const fl = uleb(); const mn = uleb(); let mx; if (fl & 1) mx = uleb(); d = `memory min${mn} max${mx} flags${fl}`; } else { p += 2; d = 'global'; } imports.push([m, nm, d]); } }
  if (id === 3) { const c = uleb(); for (let i = 0; i < c; i++) funcs.push(uleb()); }
  if (id === 7) { const c = uleb(); for (let i = 0; i < c; i++) { const nm = str(); const k = b[p++]; const ix = uleb(); exports_.push([nm, k, ix]); } }
  if (id === 5) { const c = uleb(); const fl = uleb(); const mn = uleb(); let mx; if (fl & 1) mx = uleb(); label += ` memory min=${mn} max=${mx}`; }
  secs.push([label, n]); p = end;
}
const imf = imports.filter(i => i[2].startsWith('func'));
console.log('sections', secs.map(s => s.join(' ')).join(' | '));
console.log('imports', imports.length, 'funcs', funcs.length);
const nImp = imf.length;
console.log(imports.map(i => i.join(' . ')).join('\n'));
console.log('EXPORTS'); console.log(exports_.map(e => `${e[0]} [${['func', 'table', 'mem', 'global'][e[1]]} ${e[2]}] ${e[1] === 0 ? types[e[2] < nImp ? 0 : funcs[e[2] - nImp]] : ''}`).join('\n'));
