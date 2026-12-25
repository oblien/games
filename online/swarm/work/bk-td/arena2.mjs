import fs from 'node:fs';
const b = fs.readFileSync('arena_1500.bin'); const n = b.length / 40; const f = (i, k) => b.readFloatLE(i * 40 + k * 4);
// group consecutive vertices by attr.z kind
let g = null; const out = [];
for (let i = 0; i < n; i++) { const kind = f(i, 5); const key = kind; if (!g || g.key !== key) { g = { key, from: i, n: 0, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], a: [1e9, 1e9, -1e9, -1e9], t: [f(i, 6), f(i, 7), f(i, 8), f(i, 9)] }; out.push(g); } g.n++; for (let k = 0; k < 3; k++) { g.lo[k] = Math.min(g.lo[k], f(i, k)); g.hi[k] = Math.max(g.hi[k], f(i, k)); } g.a[0] = Math.min(g.a[0], f(i, 3)); g.a[1] = Math.min(g.a[1], f(i, 4)); g.a[2] = Math.max(g.a[2], f(i, 3)); g.a[3] = Math.max(g.a[3], f(i, 4)); }
const r = (a) => a.map(x => +x.toFixed(2)).join(',');
for (const g of out) console.log('kind', g.key, 'from', g.from, 'n', g.n, 'lo', r(g.lo), 'hi', r(g.hi), 'attrxy', r(g.a), 'tint', r(g.t));
