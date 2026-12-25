// Walk cycle, sabre poses and smoothed positions.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { clamp, lerp, smooth, wrap } from '../kit/original.js';

export function stepPose(t, e, n) {
  let i = wrap(t, 1),
    r = lerp(0.57, 0.309, n),
    a = e * r * 0.5;
  if (i <= r) return { along: a - i * e, lift: 0, flex: 0, air: 0 };
  let s = (i - r) / (1 - r),
    o = Math.sin(Math.PI * s);
  return {
    along: e * (smooth(s) - (i - r)) - a,
    lift: o * o * (lerp(5.6, 13.9, n) + Math.cos(Math.PI * s) * (3.6 + 5.7 * n)),
    flex:
      o * (0.45 + 0.53 * n + Math.cos(Math.PI * s) * 0.83) -
      0.38 * Math.sin(Math.PI * smooth((s - 0.63) / 0.37)),
    air: o,
  };
}

export function gaitOf(t, e, n) {
  if (!t) return new Gait().advance(e, n);
  let i = gaits.get(t);
  return (i || gaits.set(t, (i = new Gait())), i.advance(e, n));
}

export function lastYaw(t, e) {
  return gaits.get(t)?.yaw ?? e;
}

export function sabrePose(t, e, n, i = 0, r = 0, a = 0) {
  let s = clamp(t),
    o = clamp(e, 0.2, 0.82),
    l = s < o ? s / o : 1 + (s - o) / (1 - o),
    d = n === 2,
    c = n === 3,
    h = n === 4,
    u = d ? -1 : 1,
    f = smooth(l / (h ? 0.74 : d ? 0.795 : 0.69)),
    g = smooth((l - 1.202) / 0.798),
    b = lerp(f, smooth((l - 0.28) / 0.72), r) * (1 - g),
    p = (s - o) / Math.min(0.319, o * 0.874, (1 - o) * 0.83),
    m = 1 - smooth(Math.abs(p) * 0.856),
    M = smooth(0.5 * (p + 1.228)),
    x = 2 * smooth(0.5 * (p + 1.084)) - 1,
    v = 2 * smooth(0.5 * (p + 1)) - 1,
    T = 1 - x * x,
    A = u * (M - 0.564) * (c ? 1.05 : h ? 0.65 : 0.94),
    _ = h ? 1 - m : 0,
    E = smooth((p - 0.08) / 0.92),
    L = smooth(-p / 0.96),
    y = {
      power: b,
      twist: A * b,
      tilt: b * ((c ? 0.235 : h ? 0.253 : 0.155) * m + (M - 0.48) * 0.111),
      roll: u * b * (0.071 - x * 0.078),
      shift: b * (m * (h ? 6.2 : c ? 5 : 3.7) + (M - 0.62) * 2.6),
      lower: b * (1.66 + (c ? 3.05 : 1.26) * m),
      x: h ? -2.83 - 6.3 * _ : -6.4 + 1.94 * m + x * u * (c ? 6.2 : 7.87),
      y: h
        ? 16.8 - 7.72 * _
        : 18.22 - x * (d ? 4.8 : c ? 11.2 : 7.4) + 0.97 * T - 2.1 * E - (d ? 6.4 : c ? 0 : 2.6) * L,
      z: h ? 22.3 - 9.42 * _ : 14.95 + T * 6.77 + (d ? 0.81 : 0) * E,
      yaw: h ? -0.201 * _ : u * v * (c ? 0.58 : d ? 0.914 : 1.072),
      pitch: h ? 1.683 - 0.51 * _ : 1.605 + v * (c ? 1.085 - 0.435 * v : d ? 0.73 - 0.63 * E : 0.58),
      edge: h ? 0.89 - 0.44 * _ : u * (c ? 0.324 : 1.01 + 0.064 * m - 0.105 * E),
      elbow: h
        ? -1.57
        : d
          ? 2.05 - 1.04 * L + 0.24 * E
          : c
            ? -2.18 + 0.78 * L
            : -1.92 + 1.03 * L + 0.12 * E,
      trail: smooth((p + 1.03) / 0.77) * (1 - smooth((p - 0.27) / 0.62)),
    },
    R = a * m;
  if (((y.shift *= 1 - 0.78 * R), (y.z -= 9.8 * R), (y.x -= 0.87 * R), i > 0)) {
    let C = i * m;
    ((y.shift *= 1 - C),
      (y.tilt *= 1 - C),
      (y.twist = lerp(y.twist, -u * 0.18, C)),
      (y.x = lerp(y.x, d ? -0.48 : -9.34, C)),
      (y.y = lerp(y.y, 16.22, C)),
      (y.z = lerp(y.z, 11.64 - 5.4 * a, C)),
      (y.yaw = lerp(y.yaw, u * 0.43, C)),
      (y.pitch = lerp(y.pitch, 1.42, C)),
      (y.elbow = lerp(y.elbow, u * -1.25, C)));
  }
  return y;
}

export const turnTo = (t, e) => Math.atan2(Math.sin(e - t), Math.cos(e - t));
export const approach = (t, e) => 1 - Math.exp(-t * e);
export class SmoothBodies {
  last = new WeakMap();
  fraction = 1;
  capture(e) {
    let n = this.last.get(e);
    (n || this.last.set(e, (n = { x: e.x, y: e.y })),
      (n.x = e.x),
      (n.y = e.y),
      (n.vx = e.vx),
      (n.vy = e.vy));
  }
  at(e) {
    let n = this.last.get(e);
    return n && this.fraction < 1 && (n.x - e.x) ** 2 + (n.y - e.y) ** 2 < 48 ** 2
      ? { x: lerp(n.x, e.x, this.fraction), y: lerp(n.y, e.y, this.fraction) }
      : e;
  }
  velocity(e) {
    let n = this.last.get(e);
    return {
      vx: lerp(n?.vx ?? e.vx, e.vx, this.fraction),
      vy: lerp(n?.vy ?? e.vy, e.vy, this.fraction),
    };
  }
}
export const REST_POSE = sabrePose(0, 0.37, 1);
export class Gait {
  phase = 0;
  length = 43;
  activity = 0;
  run = 0;
  travel = 0;
  yaw = 0;
  stride = 0;
  bank = 0;
  brace = 0;
  inside = 0;
  hurt = 0;
  lunge = 0;
  drive = 0;
  across = 0;
  kick = 0;
  strike = REST_POSE;
  cut = REST_POSE;
  lastCut = -1 / 0;
  hold = 0;
  check = 0;
  pivot = 0;
  time = -1 / 0;
  x = 0;
  z = 0;
  /** Where a foot is in the walk cycle */
  foot(right) {
    return stepPose(this.phase + (right ? 0.5 : 0), this.length, this.run);
  }
  /** Counter swing of hips and arms */
  get swing() {
    return Math.cos((this.phase + 0.068) * Math.PI * 2) * this.activity * (1 - 0.93 * this.lunge) * (1 - 0.39 * this.strike.power);
  }
  advance(e, n) {
    let i = e.size ?? 1,
      r = e.x - this.x,
      a = e.z - this.z,
      s = Math.hypot(r, a) / i,
      o = this.time === this.lastCut,
      l = n - this.time,
      d = l > 0.24 || l < 0 || s > 133;
    ((this.time = n), (this.x = e.x), (this.z = e.z));
    let c = e.pace ?? 0,
      h = !!e.checked,
      u = e.range !== void 0 ? clamp((46 - e.range) / 20) : !d && e.attack && o ? this.inside : 0;
    if (
      ((this.inside = d ? u : lerp(this.inside, u, approach(28, l))),
      (d || e.gun) && ((this.lastCut = -1 / 0), (this.pivot = 0)),
      !e.gun && e.attack !== void 0 && e.attack > 0)
    )
      ((d || !o) && (this.pivot = d ? 0 : smooth((Math.abs(turnTo(this.yaw, e.yaw)) - 0.62) / 1.51)),
        (this.check = d ? Number(h) : lerp(this.check, h ? 1 : 0, approach(h ? 29 : 16, l))),
        (this.cut = sabrePose(
          1 - e.attack,
          e.contact ?? 0.37,
          e.beat ?? 1,
          this.check,
          this.pivot,
          this.inside,
        )),
        (this.lastCut = n),
        (this.strike = this.cut));
    else if (n - this.lastCut < 0.105 && this.cut.power > 0.02) {
      let L = 1 - smooth((n - this.lastCut) / 0.105),
        y = this.cut;
      this.strike = {
        ...y,
        power: y.power * L,
        tilt: y.tilt * L,
        twist: y.twist * L,
        roll: y.roll * L,
        shift: y.shift * L,
        lower: y.lower * L,
        trail: 0,
      };
    } else ((this.check = 0), (this.strike = REST_POSE));
    if (d)
      return (
        (this.yaw = e.yaw),
        (this.stride = e.stride ?? e.yaw),
        (this.activity = smooth(c * 2)),
        (this.run = smooth((c - 0.3) / 0.7)),
        (this.length = lerp(43, 92, this.run)),
        (this.travel = (e.travel ?? 0) / i),
        (this.phase = wrap(this.travel / this.length + (e.offset ?? 0), 1)),
        (this.bank = this.drive = 0),
        (this.across = e.across ? 1 : 0),
        (this.kick = e.gun && e.attack ? e.attack : 0),
        (this.hurt = e.stagger ?? 0),
        (this.hold = this.brace = e.guard ? 1 : 0),
        (this.lunge = e.dash || e.charging ? 1 : 0),
        this
      );
    if (l <= 0) return this;
    let f = s / l,
      g = s > 0.005 ? Math.atan2(r, a) : this.stride,
      b = e.dash || e.charging,
      p = turnTo(this.yaw, e.yaw),
      m = e.guard ? 33 : e.attack ? 35 + 20 * this.pivot : b ? 26 : e.player ? 19 : 14,
      M = (e.guard ? 21 : e.attack ? 25 + 8 * this.pivot : b ? 23 : e.player ? 17 : 12) * l,
      x = clamp(p * approach(m, l), -M, M);
    ((this.yaw += x),
      (this.bank = lerp(this.bank, clamp((x / l) * 0.064, -1, 1), approach(12, l))),
      (this.stride += turnTo(this.stride, g) * approach(30, l)));
    let v = smooth((f - 57) / 98),
      T = smooth(f / 30);
    ((this.run = lerp(this.run, v, approach(13, l))),
      (this.activity = lerp(this.activity, T, approach(T > this.activity ? 22 : 15, l))));
    let A = lerp(37 + 9 * clamp(f / 63), 84 + 15 * clamp((f - 145) / 97), this.run);
    ((this.length = lerp(this.length, A, approach(18, l))),
      (this.phase = wrap(this.phase + Math.min(s / this.length, l * (b ? 1.42 : 2.55)), 1)),
      (this.travel += s),
      (this.lunge = lerp(this.lunge, b ? 1 : 0, approach(b ? 29 : 18, l))),
      (this.hold = lerp(this.hold, e.guard ? 1 : 0, approach(e.guard ? 34 : 21, l))),
      (this.brace = lerp(this.brace, this.hold, approach(e.guard ? 37 : 24, l))),
      (this.across = lerp(this.across, e.across ? 1 : 0, approach(e.across ? 19 : 13, l))));
    let _ = e.gun ? (e.attack ?? 0) : 0;
    this.kick = lerp(this.kick, _, approach(_ > this.kick ? 46 : 24, l));
    let E = e.stagger ?? 0;
    return (
      (this.hurt = lerp(this.hurt, E, approach(E > this.hurt ? 35 : 21, l))),
      (this.drive = lerp(this.drive, clamp((f - 87) / 116), approach(11, l))),
      this
    );
  }
}
export const gaits = new WeakMap();
/** Forget the walk of a pooled object that got another id */
export const forgetGait = (key) => gaits.delete(key);
