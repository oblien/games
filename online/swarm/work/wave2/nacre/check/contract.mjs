import { struct, list, uint, range, angle, encode, decode } from '/home/games/online/shared/pack.js';
const H = range(-9, 9, 0.005), V = range(-1, 5, 0.005);
const Fish = struct({ i: uint(4), x: H, z: H, y: V, yaw: angle(8), pitch: range(-1.25, 1.25, 0.02), v: range(0, 6.2, 0.2), f: uint(6), n: uint(3), k: uint(2) });
const Loose = struct({ i: uint(5), x: range(-9, 9, 0.01), z: range(-9, 9, 0.01), y: range(-1, 5, 0.01), c: uint(2) });
const Npc = struct({ k: uint(2), x: H, z: H, y: V, yaw: angle(8), pitch: range(-1.25, 1.25, 0.02), jaw: uint(3), v: range(0, 6.2, 0.2) });
const Snap = struct({ fish: list(Fish, 12), loose: list(Loose, 16), clams: list(uint(4), 16), eels: list(struct({ s: uint(2), t: uint(12) }), 3), npc: list(Npc, 2) });
const Pose = struct({ x: H, z: H, y: V, yaw: angle(8), pitch: range(-1.25, 1.25, 0.02), v: range(0, 6.2, 0.2), f: uint(4), at: uint(16) });
const rnd = (a, b) => a + Math.random() * (b - a);
const fish = (i) => ({ i, x: rnd(-8, 8), z: rnd(-8, 8), y: rnd(0, 4), yaw: rnd(-3, 3), pitch: rnd(-1, 1), v: rnd(0, 5), f: 5, n: 3, k: 1 });
const npc = () => ({ ...fish(0), jaw: 2, k: 1 });
for (const [n, c, l, p] of [[2, 6, 6, 1], [6, 11, 10, 1], [8, 15, 12, 2], [12, 15, 16, 2]]) {
  const d = encode(Snap, { fish: Array.from({ length: n }, (_, i) => fish(i)), loose: Array.from({ length: l }, (_, i) => ({ ...fish(i), c: 1 })), clams: Array(c).fill(3), eels: Array(3).fill({ s: 1, t: 900 }), npc: Array.from({ length: p }, npc) });
  const frame = JSON.stringify({ t: 's', e: 3, n: 123456, m: 230000, d, a: Array.from({ length: n - 1 }, (_, i) => [i, 12345, 3, 20]).flat() });
  const back = decode(Snap, d);
  console.log(n + ' fish:', d.length, 'chars, whole message', frame.length, 'bytes,', (frame.length * 15 / 1024).toFixed(1), 'KB/s, decoded', back.fish.length, back.loose.length, back.clams.length, back.npc.length);
}
const pose = encode(Pose, { ...fish(1), f: 3, at: 4000 });
console.log('pose', pose.length, 'chars, message', JSON.stringify({ t: 'i', n: 12345, d: pose }).length, 'bytes; max position error', Math.max(...Array.from({ length: 500 }, () => { const a = fish(1), b = decode(Pose, encode(Pose, { ...a, at: 1 })); return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); })).toFixed(4), 'm');
