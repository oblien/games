// Real size of the proposed pose with the shared pack.js.
import { struct, uint, range, angle, list, encode, decode } from '/home/games/online/shared/pack.js';
export const Pose = struct({
  t: uint(16),
  s: range(0, 655, 0.005), lat: range(-10, 10, 0.01), h: range(0, 10, 0.02),
  v: range(0, 31, 0.125), vl: range(-7.9, 7.9, 0.125), vy: range(-15.9, 15.9, 0.125),
  heading: angle(8), pitch: range(-1.5, 1.5, 0.025), lean: range(-1.5, 1.5, 0.025), bar: range(-0.6, 0.6, 0.04),
  flags: uint(7), crank: uint(5),
});
const Rider = struct({ i: uint(4), pose: Pose });
const Riders = list(Rider, 12);
const pose = { t: 41234, s: 317.42, lat: -1.37, h: 0.62, v: 12.4, vl: 0.6, vy: -2.1, heading: 0.12, pitch: -0.3, lean: 0.21, bar: 0.08, flags: 37, crank: 11 };
console.log('one pose', encode(Pose, pose).length, 'characters; input frame', JSON.stringify({ t: 'i', n: 12345, d: encode(Pose, pose) }).length, 'bytes');
for (const n of [4, 8, 12]) {
  const text = encode(Riders, Array.from({ length: n }, (_, i) => ({ i, pose })));
  const frame = JSON.stringify({ t: 's', e: 1, n: 12345, m: 123456, d: { r: text, g: 0 }, a: Array.from({ length: (n - 1) * 4 }, () => 1234) });
  console.log(n, 'riders', text.length, 'characters; whole snapshot frame', frame.length, 'bytes');
}
console.log('round trip', JSON.stringify(decode(Pose, encode(Pose, pose))));
