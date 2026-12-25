import { posekit, joint } from '../bicycle-kicks/posekit.mjs';
import fs from 'node:fs';
const t0 = Date.now(); const k = await posekit(); console.log('boot ms', Date.now() - t0);
const PAIRS = [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 6], [0, 7], [7, 8], [8, 9], [2, 10], [10, 11], [2, 12], [12, 13]];
const NAMES = ['hips', 'belly', 'chest', 'head', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR', 'armL', 'handL', 'armR', 'handR'];
const frames = [];
const rec = (ath, n, fn, warm = 40) => { k.reset(); for (let i = 0; i < warm; i++) k.frame({ a: { [ath]: fn(-warm + i) } }); for (let i = 0; i < n; i++) { const r = k.frame({ a: { [ath]: fn(i) } }); frames.push({ m: Array.from({ length: 15 }, (_, j) => Array.from(joint(r, ath, j))) }); } };
const at = (o) => { const a = []; return { x: 0, z: 0, face: 1, ...o }; };
const A = 0;
rec(A, 60, (i) => ({ x: 0 + 6.2 * i / 60, z: 0, vx: 6.2, vz: 0, face: 1, phase: i / 60 * 6.2 * 0.405 }));      // run
rec(A, 60, () => ({ x: 0, z: 0, face: 1 }));                                                                       // idle
rec(A, 52, (i) => ({ x: 0, z: 0, face: 1, bike: Math.max(0, 52 - Math.max(0, i)) }), 20);                          // bicycle
rec(A, 40, (i) => ({ x: i * 0.05, z: 0, face: 1, slide: i < 0 ? 0 : Math.max(0, 36 - i), sx: 1, sz: 0 }), 20);     // slide
console.log('frames', frames.length);
const sub = (a, b) => a.map((x, i) => x - b[i]);
// scale per bone
const col = (m, c) => m.slice(c * 4, c * 4 + 3), len = (v) => Math.hypot(...v);
const sc = NAMES.map((_, j) => { let lo = 9, hi = 0; for (const f of frames) for (let c = 0; c < 3; c++) { const l = len(col(f.m[j], c)); lo = Math.min(lo, l); hi = Math.max(hi, l); } return [lo, hi].map((x) => +x.toFixed(3)); });
console.log('scale range per bone', NAMES.map((n, i) => n + ':' + sc[i]).join(' '));
function solve(a, b) { // minimise |(A-B) p| with p = (x,y,z,1): normal equations 3x3
  const N = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], r = [0, 0, 0]; let rows = 0;
  for (const f of frames) for (let row = 0; row < 3; row++) { const d = [0, 1, 2, 3].map((c) => f.m[a][c * 4 + row] - f.m[b][c * 4 + row]); for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) N[i][j] += d[i] * d[j]; r[i] -= d[i] * d[3]; } rows++; }
  for (let i = 0; i < 3; i++) N[i][i] += 1e-6;
  const M = N.map((q, i) => [...q, r[i]]); for (let i = 0; i < 3; i++) { let p = i; for (let j = i + 1; j < 3; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < 3; j++) if (j !== i) { const q = M[j][i] / M[i][i]; for (let c = i; c < 4; c++) M[j][c] -= q * M[i][c]; } }
  const p = [0, 1, 2].map((i) => M[i][3] / M[i][i]); let worst = 0, sum = 0;
  for (const f of frames) { const e = [0, 1, 2].map((row) => [0, 1, 2, 3].reduce((s, c) => s + (f.m[a][c * 4 + row] - f.m[b][c * 4 + row]) * (c < 3 ? p[c] : 1), 0)); const l = len(e); worst = Math.max(worst, l); sum += l; }
  return { p: p.map((x) => +x.toFixed(4)), mean: +(sum / frames.length).toFixed(4), worst: +worst.toFixed(4) };
}
for (const [a, b] of PAIRS) { const s = solve(a, b); console.log(NAMES[a].padEnd(7), '->', NAMES[b].padEnd(7), 'pivot', s.p.join(', ').padEnd(26), 'residual mean', s.mean, 'worst', s.worst); }
console.log('idle hips', frames[90].m[0].map((x) => +x.toFixed(3)).join(','));
fs.writeFileSync('frames.json', JSON.stringify(frames.map((f) => f.m.map((m) => m.map((x) => +x.toFixed(5))))));
console.log('entry14 run', frames[20].m[14].map((x) => +x.toFixed(3)).join(',')); console.log('entry14 idle', frames[100].m[14].map((x) => +x.toFixed(3)).join(',')); console.log('entry14 bike', frames[130].m[14].map((x) => +x.toFixed(3)).join(','));
console.log('ms', Date.now() - t0);
