// Packed sizes for the proposed Too Close messages. Arithmetic only: random values, no game code.
import { struct, uint, int, range, angle, bool, maybe, list, encode, decode } from '/home/games/online/shared/pack.js';
const rnd = (a, b) => a + Math.random() * (b - a);
const pos = range(-760, 760, 0.02), vel = range(-48, 48, 0.1);
const Lift = struct({ angle: angle(8), radius: range(0, 40, 0.25), tumble: bool, vy: range(-32, 32, 0.25), y: range(0, 60, 0.1) });
const Body = { x: pos, z: pos, vx: vel, vz: vel, yaw: angle(10), yawRate: range(-3.6, 3.6, 0.06), steer: int(5), mode: uint(2), modeAge: range(0, 10, 0.02),
  boosting: bool, drifting: bool, boost: uint(6), loose: range(0, 1.6, 0.05), slamAge: range(0, 2.54, 0.01), slamSide: bool, air: maybe(Lift) };
const Own = struct({ at: uint(20), ...Body, throttle: int(3), seq: uint(8) });
const Car = struct({ ...Body, atAge: range(0, 1.27, 0.01), shoved: maybe(struct({ age: range(0, 3.1, 0.05), by: uint(4), rolls: bool })), points: uint(15), horn: uint(2) });
const Storm = struct({ from: uint(12), path: list(struct({ x: pos, z: pos }), 20), surge: range(0, 12, 0.05), gulp: range(0, 12, 0.05) });
const Snap = struct({ cars: list(Car, 12), storm: maybe(Storm), top: list(uint(4), 3), phase: uint(2) });
const car = (air, hit) => ({ x: rnd(-700, 700), z: rnd(-700, 700), vx: rnd(-38, 38), vz: rnd(-38, 38), yaw: rnd(-3, 3), yawRate: rnd(-3, 3), steer: 3, mode: air ? 1 : 0, modeAge: 3,
  boosting: true, drifting: false, boost: 40, loose: 0.4, slamAge: 1.1, slamSide: true, air: air ? { angle: 1, radius: 20, tumble: true, vy: 4, y: 12 } : null,
  atAge: 0.08, shoved: hit ? { age: 1, by: 3, rolls: false } : null, points: 12000, horn: 1, at: 812345, throttle: 3, seq: 77 });
const show = (name, text) => console.log(name.padEnd(46), text.length, 'chars');
show('own car, ground', encode(Own, car(false)));
show('own car, in the air', encode(Own, car(true)));
for (const n of [2, 8, 12]) for (const steered of [false, true]) {
  const cars = Array.from({ length: n }, (_, i) => car(i % 4 === 3, i % 3 === 0));
  const storm = steered ? { from: 900, path: Array.from({ length: 15 }, () => ({ x: rnd(-600, 600), z: rnd(-600, 600) })), surge: 3, gulp: 4 } : null;
  const text = encode(Snap, { cars, storm, top: [1, 2, 3], phase: 1 });
  if (!decode(Snap, text)) throw Error('did not decode');
  show(`snapshot, ${n} cars${steered ? ' + 1.5 s of steered storm path' : ''}`, text);
}
const Coarse = struct({ points: list(struct({ x: range(-760, 760, 0.5), z: range(-760, 760, 0.5) }), 400) });
show('whole storm path at 2 per second (360 points)', encode(Coarse, { points: Array.from({ length: 360 }, () => ({ x: rnd(-600, 600), z: rnd(-600, 600) })) }));
