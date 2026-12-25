// Measures the proposed snapshot with the real pack.js. Worst case: every swarm full, 24 foods, random positions.
import { struct, list, uint, range, angle, bool, encode, decode } from '/home/games/online/shared/pack.js';
const P05 = range(0, 102.35, 0.05), P1 = range(0, 102.3, 0.1);
const Ant = struct({ k: uint(3), s: uint(2), x: P1, z: P1 });
// mask: which of the queen's slots are filled, so a slot keeps its ant between snapshots
const Queen = struct({ i: uint(4), x: P05, z: P05, yaw: angle(6), s: uint(3), item: uint(5), heave: uint(3), surge: bool, lo: uint(20), hi: uint(20), ants: list(Ant, 40) });
const Item = struct({ n: uint(5), k: uint(4), x: P05, z: P05, yaw: angle(5), sq: uint(2), ten: uint(4) });
const Snap = struct({ q: list(Queen, 12), f: list(Item, 24) });
const r = (n) => Math.random() * n;
const cap = (n) => (n <= 6 ? 40 : n <= 8 ? 30 : n <= 10 ? 24 : 20);
for (const n of [2, 4, 6, 8, 10, 12]) {
  const c = cap(n);
  const v = { q: Array.from({ length: n }, (_, i) => ({ i, x: r(100), z: r(100), yaw: r(6), s: 1, item: 3, heave: 2, surge: false, lo: 2 ** Math.min(20, c) - 1, hi: c > 20 ? 2 ** (c - 20) - 1 : 0, ants: Array.from({ length: c }, () => ({ k: 1, s: 1, x: r(100), z: r(100) })) })),
    f: Array.from({ length: 24 }, (_, i) => ({ n: i, k: 2, x: r(100), z: r(100), yaw: r(6), sq: 1, ten: 7 })) };
  const d = encode(Snap, v), acks = [];
  for (let i = 1; i < n; i++) acks.push(i, 123456, 1234, 66);
  const frame = JSON.stringify({ t: 's', e: 'k3f9a2', n: 123456, m: 1234567, d, a: acks });
  let t = performance.now(); for (let i = 0; i < 200; i++) encode(Snap, v); const enc = (performance.now() - t) / 200;
  t = performance.now(); for (let i = 0; i < 200; i++) decode(Snap, d); const dec = (performance.now() - t) / 200;
  console.log(`${n} players x ${c} ants: packed ${d.length} chars, whole frame ${Buffer.byteLength(frame)} B, encode ${enc.toFixed(2)} ms, decode ${dec.toFixed(2)} ms, round trip ok ${decode(Snap, d).q.length === n && decode(Snap, d).q[n - 1].ants.length === c}`);
}
const input = JSON.stringify({ t: 'i', n: 123456, p: 1234, d: { x: 48.35, z: 51.2, a: 3.14, m: 0.86, v: [0.71, -0.7] }, w: 1234567 });
console.log('guest input about', input.length, 'B');
