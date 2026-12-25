// Size of the proposed snapshot, measured with the shared packer. Milliseconds of work.
import { struct, list, uint, int, range, bool, encode, decode } from '/home/games/online/shared/pack.js';
const Rider = struct({ i: uint(4), form: uint(2), ack: uint(6), lane: uint(3), d: range(0, 3400, 0.05), x: range(-6, 6, 0.02), vx: range(-7, 7, 0.1), v: range(0, 26, 0.1),
  h: range(0, 1.6, 0.02), vy: range(-6, 6, 0.1), e: range(0, 100, 1), rattle: range(0, 1.2, 0.05), kick: range(0, 2, 0.1), hop: range(0, 1.3, 0.05), safe: range(0, 2.5, 0.1),
  push: bool, spent: bool, hot: bool, bitten: bool, armed: bool });
const Wolf = struct({ d: range(0, 3400, 0.05), x: range(-6, 6, 0.02), v: range(0, 26, 0.1), pose: uint(2) });
const Snap = struct({ r: list(Rider, 12), w: list(Wolf, 4) });
const rider = (i) => ({ i, form: i % 3, ack: 11 + i, lane: i % 5, d: 1234.55 + i * 1.7, x: -4 + (i % 5) * 2.04, vx: 1.3, v: 18.2, h: 0.4, vy: 2.2, e: 63, rattle: 0.2, kick: 0.6, hop: 0.8, safe: 1.1, push: true, spent: false, hot: i === 3, bitten: false, armed: true });
for (const n of [6, 8, 12]) {
  const text = encode(Snap, { r: Array.from({ length: n }, (_, i) => rider(i)), w: Array.from({ length: 4 }, (_, i) => ({ d: 1200 + i, x: 5, v: 17, pose: 1 })) });
  const guests = n - 1, acks = Array.from({ length: guests }, (_, k) => [k + 1, 1234, 57, 33]).flat();
  const frame = JSON.stringify({ t: 's', e: 123456789, n: 1845, m: 123456, d: text, a: acks });
  console.log(n + ' riders: packed ' + text.length + ' characters, whole frame ' + frame.length + ' bytes, at 15/s ' + ((frame.length * 15) / 1024).toFixed(1) + ' KB/s, guest input rate ' + Math.max(4, Math.min(15, (120 * 0.95 - 15) / guests)).toFixed(1) + ' Hz');
  if (n === 12) console.log('round trip d', decode(Snap, text).r[5].d.toFixed(2), 'x', decode(Snap, text).r[5].x.toFixed(2));
}
console.log('input frame', JSON.stringify({ t: 'i', n: 1234, d: { g: 1 }, p: [[57, 'l', 123456]] }).length, 'bytes');
