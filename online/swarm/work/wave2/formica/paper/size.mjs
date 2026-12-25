// Real packed size of the proposed snapshot, using the shared packer (read only import).
import { struct, list, uint, range, angle, encode, decode } from '/home/games/online/shared/pack.js';
const Ant = struct({ i: uint(4), x: range(-24, 24, 0.012), z: range(-17, 17, 0.012), yaw: angle(8), st: uint(4), item: uint(5), grip: uint(6), effort: uint(3), h: uint(4) });
const Food = struct({ id: uint(5), type: uint(4), x: range(-24, 24, 0.012), z: range(-17, 17, 0.012), yaw: angle(8), h: uint(6), torn: uint(5), pull: uint(5) });
const Snap = struct({ ants: list(Ant, 14), food: list(Food, 24), beat: uint(3) });
const r = Math.random; // sizes only
const make = (a, f) => ({ beat: 1, ants: Array.from({ length: a }, (_, i) => ({ i, x: r() * 40 - 20, z: r() * 28 - 14, yaw: r() * 6, st: 3, item: 7, grip: 12, effort: 3, h: 1 })), food: Array.from({ length: f }, (_, id) => ({ id, type: 2, x: r() * 40 - 20, z: r() * 28 - 14, yaw: r() * 6, h: 3, torn: 4, pull: 9 })) });
for (const [a, f] of [[4, 8], [6, 12], [8, 14], [12, 16], [13, 24]]) { const t = encode(Snap, make(a, f)); console.log(a, 'ants', f, 'food:', t.length, 'characters per snapshot,', ((t.length + 60) * 15 / 1024).toFixed(1), 'KB/s host upload to the room at 15 Hz', decode(Snap, t).ants.length === a ? 'ok' : 'BAD'); }
const input = { x: 12.34, z: -4.56, a: 1.23, m: 0.98, h: 3 }; console.log('input frame about', JSON.stringify({ t: 'i', n: 12345, d: input, p: [[1, 'ram', 0]] }).length, 'bytes');
for (const p of [2, 4, 6, 8, 12]) console.log(p, 'people: guest input rate', Math.min(15, (120 * 0.95 - 15) / (p - 1)).toFixed(1), 'Hz');
