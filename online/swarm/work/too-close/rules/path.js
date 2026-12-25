// Storm path of the captured game, from a seed.
// Original code. The number above each piece is its line in the captured simulation.js.
import { LONGEST, START, STEP, createFieldProbe, da, fieldAt, random, to } from './fields.js';

// 378
var no = createFieldProbe();
// 379
var ro = ({ x: e, z: t }, n, r) => {
    for (let i = n / STEP; i < r / STEP; i += 4) if (fieldAt(e[i] ?? 0, t[i] ?? 0, no).yard > 14) return !0;
    return !1;
  };
// 383
function tryPath(e) {
  let t = Math.ceil(LONGEST / STEP) + 2,
    n = new Float64Array(t),
    r = new Float64Array(t),
    i = random(e),
    a = START.x,
    o = START.z,
    s = -Math.PI / 2 + (i() - 0.5) * 0.5,
    c = 0,
    l = 0,
    u = 6,
    d = 17,
    f = 7;
  for (let e = 0; e < t; e++) {
    ((n[e] = a), (r[e] = o));
    for (let [t, i] of to) if (e === i / STEP && !ro({ x: n, z: r }, t, i)) return;
    let t = e * STEP;
    if (t >= f) {
      let e = 0.11 + i() * 0.2;
      ((l = i() < 0.5 ? -e : e), i() < 0.25 && (l *= 0.15), (d = 15.5 + i() * 5.5), (f = t + 5 + i() * 5));
    }
    let p = Math.sqrt(a * a + o * o) / 560;
    if (p > 0.55) {
      let e = -a,
        t = -o;
      ((l = (Math.cos(s) * t - Math.sin(s) * e > 0 ? 1 : -1) * 0.38),
        (Math.cos(s) * e + Math.sin(s) * t) / (p * 560) > 0.8 && (l *= 0.1));
    }
    ((c += (l - c) * 0.05),
      (u += (d - u) * 0.02),
      (s += c * STEP),
      (a += Math.cos(s) * u * STEP),
      (o += Math.sin(s) * u * STEP));
  }
  return { x: n, z: r };
}
// 419
function makePath(e) {
  for (let t = 0; ; t++) {
    let n = tryPath(e + t * 7919);
    if (n) return n;
  }
}
// 425
function sampleAt(e, t) {
  let n = Math.min(e.length - 2, Math.max(0, t / STEP)),
    r = Math.floor(n),
    i = e[r] ?? 0;
  return i + ((e[r + 1] ?? i) - i) * (n - r);
}
// 431
var LEAN_AHEAD = 1.5;
// 432
function stormAt(e, t, n) {
  var r = da.get(e);
  let i = (r || (da.size > 8 && da.clear(), (r = makePath(e)), da.set(e, r)), r);
  return (
    (n.x = sampleAt(i.x, t)),
    (n.z = sampleAt(i.z, t)),
    (n.vx = (sampleAt(i.x, t + 0.2) - n.x) / 0.2),
    (n.vz = (sampleAt(i.z, t + 0.2) - n.z) / 0.2),
    (n.leanX = (sampleAt(i.x, t + LEAN_AHEAD) - n.x) * 0.9),
    (n.leanZ = (sampleAt(i.z, t + LEAN_AHEAD) - n.z) * 0.9),
    n
  );
}

export { makePath, stormAt, tryPath };
