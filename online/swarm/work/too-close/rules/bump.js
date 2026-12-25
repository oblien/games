// Cars against cars.
// Original code. The number above each piece is its line in the captured simulation.js.
import { MODE } from './car.js';
import { HALF_LENGTH, HALF_WIDTH, dl, eu, nu, ru, tu, ul } from './looks.js';

// 884
var createBox = () => ({
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: 0,
    yawRate: 0,
    mode: MODE.Ground,
    gives: 1,
    leans: 0,
    isLeaning: !1,
    left: 0,
  });
// 899
var pushAxis = { x: 0, z: 0 };
// 900
function overlap(e, t) {
  let n = e.x - t.x,
    r = e.z - t.z,
    i = e.yaw - t.yaw,
    a = Math.abs(Math.cos(i)),
    o = Math.abs(Math.sin(i)),
    s = HALF_LENGTH + HALF_LENGTH * a + HALF_WIDTH * o,
    c = HALF_WIDTH + HALF_LENGTH * o + HALF_WIDTH * a,
    l = 1 / 0;
  for (let { yaw: i } of [e, t]) {
    let e = -Math.sin(i),
      t = -Math.cos(i),
      a = n * e + r * t,
      o = r * e - n * t;
    if (s - Math.abs(a) < l) {
      l = s - Math.abs(a);
      let n = a < 0 ? -1 : 1;
      ((pushAxis.x = e * n), (pushAxis.z = t * n));
    }
    if (c - Math.abs(o) < l) {
      l = c - Math.abs(o);
      let n = o < 0 ? -1 : 1;
      ((pushAxis.x = -t * n), (pushAxis.z = e * n));
    }
  }
  return l;
}
// 927
var ou = (e, t) => Math.max(-1, Math.min(1, (e + t) / 2 / HALF_LENGTH));
// 928
function hitPoint(e, t) {
  let n = (t.x - e.x) * -Math.sin(e.yaw) - (t.z - e.z) * Math.cos(e.yaw),
    r = e.yaw - t.yaw,
    i = HALF_LENGTH * Math.abs(Math.cos(r)) + HALF_WIDTH * Math.abs(Math.sin(r));
  return ou(Math.max(-2.2, n - i), Math.min(HALF_LENGTH, n + i));
}
// 934
function turnByHit(e, t, n, r, i) {
  let a = n * Math.cos(e.yaw) - r * Math.sin(e.yaw);
  e.yawRate -= a * t * Math.min(i, 6) * 0.09;
}
// 938
function bumpAll(e, t, n, r = eu) {
  for (let n = 0; n < t; n++) {
    let t = e[n];
    ((t.left = r), (t.isLeaning = !1));
  }
  for (let r = 0; r < dl; r++) {
    let i = !1;
    for (let a = 0; a < t; a++) for (let o = a + 1; o < t; o++) bump(e[a], e[o], n, r === 0) && (i = !0);
    if (!i) break;
  }
  for (let r = 0; r < t; r++) {
    let t = e[r];
    t.leans = t.isLeaning ? t.leans + n : Math.max(0, t.leans - n * 2);
  }
}
// 953
function bump(e, t, n, r) {
  if (e.mode === MODE.Lifted || t.mode === MODE.Lifted) return !1;
  let i = e.x - t.x,
    a = e.z - t.z,
    o = Math.abs(e.y - t.y) - ul;
  if (o > 0) return (r && fallBeside(e.y > t.y ? e : t, e.y > t.y ? t : e, o, n), !1);
  if (i * i + a * a >= 22.970000000000002) return !1;
  let s = overlap(e, t);
  if (s <= 0.001) return !1;
  let { x: c, z: l } = pushAxis,
    u = e.gives + t.gives;
  if (u === 0) return !1;
  let d = e.gives / u,
    f = (e.vx - t.vx) * c + (e.vz - t.vz) * l;
  if (f < 0) {
    ((e.left -= f * n * d), (t.left -= f * n * (1 - d)));
    let r = -f * 1.1;
    ((e.vx += c * r * d),
      (e.vz += l * r * d),
      (t.vx -= c * r * (1 - d)),
      (t.vz -= l * r * (1 - d)),
      turnByHit(e, hitPoint(e, t), c, l, r * d),
      turnByHit(t, hitPoint(t, e), -c, -l, r * (1 - d)));
  }
  r &&
    ((e.isLeaning = t.isLeaning = !0),
    Math.min(e.leans, t.leans) > nu &&
      ((e.leans = t.leans = 0), (e.vx += c * ru), (e.vz += l * ru), (t.vx -= c * ru), (t.vz -= l * ru)));
  let p = Math.min(s * d, e.left),
    m = Math.min(s * (1 - d), t.left);
  return ((e.left -= p), (t.left -= m), (e.x += c * p), (e.z += l * p), (t.x -= c * m), (t.z -= l * m), !0);
}
// 985
var du = { x: 0, z: 0, yaw: 0 };
// 986
var ed = { x: 0, z: 0, yaw: 0 };
// 987
function fallBeside(e, t, n, r) {
  let i = e.vy - t.vy,
    a = (i + Math.sqrt(i * i + 42 * n)) / tu;
  ((du.x = e.x + e.vx * a),
    (du.z = e.z + e.vz * a),
    (du.yaw = e.yaw + e.yawRate * a),
    (ed.x = t.x + t.vx * a),
    (ed.z = t.z + t.vz * a),
    (ed.yaw = t.yaw + t.yawRate * a));
  let o = overlap(du, ed) + 0.15;
  if (o <= 0) return;
  let s = Math.min(e.left, (o * r) / Math.max(a, r)) * e.gives;
  ((e.left -= s), (e.x += pushAxis.x * s), (e.z += pushAxis.z * s));
}
// 1001
var PROP = (function (e) {
    return (
      (e[(e.Barn = 0)] = `Barn`),
      (e[(e.Silo = 1)] = `Silo`),
      (e[(e.House = 2)] = `House`),
      (e[(e.Tree = 3)] = `Tree`),
      (e[(e.Pole = 4)] = `Pole`),
      (e[(e.Fence = 5)] = `Fence`),
      (e[(e.Bale = 6)] = `Bale`),
      (e[(e.Tower = 7)] = `Tower`),
      (e[(e.Pump = 8)] = `Pump`),
      (e[(e.Shed = 9)] = `Shed`),
      (e[(e.Bin = 10)] = `Bin`),
      (e[(e.Tank = 11)] = `Tank`),
      (e[(e.Wash = 12)] = `Wash`),
      (e[(e.Elevator = 13)] = `Elevator`),
      (e[(e.Church = 14)] = `Church`),
      e
    );
  })({});
// 1021
var TREE = (function (e) {
    return (
      (e[(e.Cottonwood = 0)] = `Cottonwood`),
      (e[(e.Oak = 1)] = `Oak`),
      (e[(e.Cedar = 2)] = `Cedar`),
      (e[(e.Dead = 3)] = `Dead`),
      (e[(e.Willow = 4)] = `Willow`),
      e
    );
  })({});
// 1031
var BREAK_DISTANCE = {
    0: 37,
    1: 27,
    2: 30,
    3: 24,
    4: 25,
    5: 27,
    6: 28,
    7: 31,
    8: 26,
    9: 34,
    10: 29,
    11: 23,
    12: 40,
    13: 24,
    14: 30,
  };

export { BREAK_DISTANCE, PROP, TREE, bump, bumpAll, createBox, fallBeside, overlap, pushAxis };
