import { posekit, joint } from './posekit.mjs';
const k = await posekit(); const N = 90;
// play one clip for one slot at an origin, facing f; ball kept at the same offset in front
const clip = (slot, x0, z0, f, make) => { k.reset(); const out = []; for (let i = 0; i < N; i++) { const t = make(i / 60, i); const a = {}; const x = x0 + f * t.x, z = z0 + f * t.z; a[slot] = { ...t, x, z, vx: f * (t.vx || 0), vz: f * (t.vz || 0), face: f }; out.push({ x, z, f, rig: k.frame({ a, ball: [x + f * (t.bx ?? 12), z, t.by ?? 0.112] }).slice() }); } return out; };
const run = (t) => ({ x: 6.2 * t, z: 0, vx: 6.2, phase: t * 6.2 * 0.405 });
const diag = (t) => ({ x: 4.4 * t, z: 4.4 * t, vx: 4.4, vz: 4.4, phase: t * 6.2 * 0.405 });
const bike = (t, i) => ({ x: 0, z: 0, bike: Math.max(0, 52 - i), bx: 0.2, by: 1.7 }); const slide = (t, i) => ({ x: 0, z: 0, slide: Math.max(0, 36 - i), vx: 5 * Math.max(0, 1 - i / 36) });
// compare clip B with clip A after moving A's matrices: R = rotation by 0 or 180 degrees about y, or mirror
const cmp = (A, B, sa, sb, mode) => { let e = 0, eT = 0, at = ''; for (let i = 30; i < N; i++) for (let j = 0; j < 14; j++) { const a = joint(A[i].rig, sa, j), b = joint(B[i].rig, sb, j); const s = mode === 'rot' ? -1 : 1; for (let c = 0; c < 4; c++) { const px = c === 3 ? A[i].x : 0, pz = c === 3 ? A[i].z : 0, qx = c === 3 ? B[i].x : 0, qz = c === 3 ? B[i].z : 0; const sz = mode === 'mirror' ? 1 : s, sx = mode === 'mirror' ? -1 : s; const v = [sx * (a[c * 4] - px) + qx, a[c * 4 + 1], sz * (a[c * 4 + 2] - pz) + qz]; for (let r = 0; r < 3; r++) { const d = Math.abs(v[r] - b[c * 4 + r]); if (c < 3 ? d > e : d > eT) { if (c < 3) e = d; else eT = d; at = `f${i} j${j}`; } } } } return `rot err ${e.toFixed(4)} pos err ${eT.toFixed(4)} m (${at})`; };
const m0 = joint(k.frame({ a: { 0: { x: 0, z: 0 } } }), 0, 0); console.log('hips matrix at origin', [...m0].map(v => v.toFixed(2)).join(' '));
for (const [n, f] of [['run', run], ['diagonal run', diag], ['bicycle', bike], ['slide', slide]]) {
  const A = clip(0, 0, 0, 1, f), A2 = clip(0, 0, 0, 1, f), B = clip(0, 5, -4, 1, f), C = clip(0, 5, -4, -1, f), D = clip(1, 0, 0, 1, f), E = clip(3, 0, 0, 1, f);
  console.log(n.padEnd(13), '\n   same clip twice   ', cmp(A, A2, 0, 0), '\n   moved (5,-4)      ', cmp(A, B, 0, 0), '\n   facing -x, rotated', cmp(A, C, 0, 0, 'rot'), '\n   facing -x, mirror ', cmp(A, C, 0, 0, 'mirror'), '\n   slot 0 vs slot 1  ', cmp(A, D, 0, 1), '\n   slot 0 vs slot 3  ', cmp(A, E, 0, 3));
}
