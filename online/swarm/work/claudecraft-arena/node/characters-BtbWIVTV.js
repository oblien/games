import {
  n as e,
  t
} from './meshopt_decoder.module-DcjYmQN6.js';
import {
  $r as n,
  At as r,
  Br as i,
  Dt as a,
  F as o,
  Fn as s,
  Lt as c,
  Ot as l,
  P as u,
  Pt as d,
  Qr as f,
  R as p,
  Rr as m,
  Rt as h,
  S as g,
  Sn as _,
  St as v,
  Tn as y,
  Ur as b,
  Vr as x,
  X as S,
  Xt as C,
  Yn as w,
  Zt as T,
  _n as E,
  an as D,
  br as O,
  cr as k,
  dt as A,
  ei as j,
  en as M,
  fn as N,
  ft as P,
  gn as F,
  jn as ee,
  kr as I,
  ln as L,
  lr as R,
  lt as te,
  mn as z,
  nn as ne,
  o as re,
  ot as ie,
  rn as B,
  un as ae,
  ur as oe,
  ut as se,
  wn as ce,
  yr as le,
  yt as ue,
  z as de,
  zt as et,
} from './nodes-CZbcYd5U.js';
import {
  t as tt
} from './abilities-BijQv1Pl.js';
var nt = [
    ...[
      `root`,
      `pelvis`,
      `spine_01`,
      `spine_02`,
      `spine_03`,
      `neck_01`,
      `head`,
      ...[`l`, `r`].flatMap((e) => [`clavicle_${e}`, `upperarm_${e}`, `lowerarm_${e}`, `hand_${e}`]),
      ...[`l`, `r`].flatMap((e) => [`thigh_${e}`, `calf_${e}`, `foot_${e}`, `ball_${e}`]),
      ...[`l`, `r`].flatMap((e) => [`thumb`, `index`, `middle`].flatMap((t) => [1, 2, 3].map((n) => `${t}_0${n}_${e}`)), ),
    ].slice(1),
    `weapon_l`,
    `weapon_r`,
  ],
  rt = class {
    constructor(e) {
      ((this.N = e.length),
        (this.names = e.map((e) => e.name)),
        (this.idx = Object.fromEntries(this.names.map((e, t) => [e, t]))),
        (this.parent = new Int16Array(e.map((e) => (e.parent ? this.idx[e.parent] : -1)))),
        (this.off = new Float32Array(this.N * 3)),
        (this.rest = new Float32Array(this.N * 4)),
        e.forEach((e, t) => {
          (this.off.set(e.t, t * 3), this.rest.set(e.q, t * 4));
        }));
      let t = this.idx;
      this.PEL = t.pelvis;
      let n = (e) => Math.hypot(this.off[t[e] * 3], this.off[t[e] * 3 + 1], this.off[t[e] * 3 + 2]);
      this.limbs = {};
      for (let e of [`l`, `r`])
        ((this.limbs[`leg_` + e] = {
            a: t[`thigh_` + e],
            b: t[`calf_` + e],
            c: t[`foot_` + e],
            d: t[`ball_` + e],
            l1: n(`calf_` + e),
            l2: n(`foot_` + e),
          }),
          (this.limbs[`arm_` + e] = {
            a: t[`upperarm_` + e],
            b: t[`lowerarm_` + e],
            c: t[`hand_` + e],
            l1: n(`lowerarm_` + e),
            l2: n(`hand_` + e),
          }));
      ((this.legLen = this.limbs.leg_l.l1 + this.limbs.leg_l.l2),
        (this.armLen = this.limbs.arm_l.l1 + this.limbs.arm_l.l2));
    }
    pose() {
      return {
        q: new Float32Array(this.rest),
        p: new Float32Array(this.off.subarray(this.PEL * 3, this.PEL * 3 + 3)),
        wq: new Float32Array(this.N * 4),
        wp: new Float32Array(this.N * 3),
      };
    }
  };

function it(e, t, n = 0, r = e.N) {
  let {
    parent: i,
    off: a,
    PEL: o
  } = e, {
    q: s,
    p: c,
    wq: l,
    wp: u
  } = t;
  for (let e = n; e < r; e++) {
    let t = e * 4,
      n = e * 3,
      r = i[e],
      d = s[t],
      f = s[t + 1],
      p = s[t + 2],
      m = s[t + 3];
    if (r < 0) {
      ((l[t] = d),
        (l[t + 1] = f),
        (l[t + 2] = p),
        (l[t + 3] = m),
        (u[n] = a[n]),
        (u[n + 1] = a[n + 1]),
        (u[n + 2] = a[n + 2]));
      continue;
    }
    let h = r * 4,
      g = r * 3,
      _ = l[h],
      v = l[h + 1],
      y = l[h + 2],
      b = l[h + 3],
      x,
      S,
      C;
    e === o ? ((x = c[0]), (S = c[1]), (C = c[2])) : ((x = a[n]), (S = a[n + 1]), (C = a[n + 2]));
    let w = 2 * (v * C - y * S),
      T = 2 * (y * x - _ * C),
      E = 2 * (_ * S - v * x);
    ((u[n] = u[g] + x + b * w + v * E - y * T),
      (u[n + 1] = u[g + 1] + S + b * T + y * w - _ * E),
      (u[n + 2] = u[g + 2] + C + b * E + _ * T - v * w),
      (l[t] = b * d + _ * m + v * p - y * f),
      (l[t + 1] = b * f - _ * p + v * m + y * d),
      (l[t + 2] = b * p + _ * f - v * d + y * m),
      (l[t + 3] = b * m - _ * d - v * f - y * p));
  }
}

function at(e, t, n, r, i, a, o) {
  let s = e.parent[n] * 4,
    c = t.wq,
    l = n * 4,
    u = -c[s],
    d = -c[s + 1],
    f = -c[s + 2],
    p = c[s + 3],
    m = p * r + u * o + d * a - f * i,
    h = p * i - u * a + d * o + f * r,
    g = p * a + u * i - d * r + f * o,
    _ = p * o - u * r - d * i - f * a,
    v = 1 / Math.sqrt(m * m + h * h + g * g + _ * _);
  ((t.q[l] = m * v),
    (t.q[l + 1] = h * v),
    (t.q[l + 2] = g * v),
    (t.q[l + 3] = _ * v),
    (c[l] = r),
    (c[l + 1] = i),
    (c[l + 2] = a),
    (c[l + 3] = o));
}

function ot(e, t, n, r, i, a, o) {
  let s = n * 4,
    c = t.wq,
    l = c[s],
    u = c[s + 1],
    d = c[s + 2],
    f = c[s + 3];
  at(
    e,
    t,
    n,
    o * l + r * f + i * d - a * u,
    o * u - r * d + i * f + a * l,
    o * d + r * u - i * l + a * f,
    o * f - r * l - i * u - a * d,
  );
}
var st = ot;

function ct(e, t, n, r, i, a, o = null, s = 0, c = 0.03) {
  let l = t.wp,
    {
      a: u,
      b: d,
      c: f,
      l1: p,
      l2: m
    } = n,
    h = u * 3,
    g = d * 3,
    _ = f * 3,
    v = l[h],
    y = l[h + 1],
    b = l[h + 2],
    x = r - v,
    S = i - y,
    C = a - b,
    w = Math.sqrt(x * x + S * S + C * C) || 1e-6,
    T = p + m,
    E = w,
    D = T * c,
    O = T - D;
  (w > O && D > 0 && (w = O + D * (1 - Math.exp(-(w - O) / D))), (w = Math.min(w, T * 0.9995)));
  let k = Math.abs(p - m) * 1.02 + 0.02 * T;
  (w < k && (w = k), (x /= E), (S /= E), (C /= E));
  let A = l[g] - v,
    j = l[g + 1] - y,
    M = l[g + 2] - b,
    N = l[_] - v,
    P = l[_ + 1] - y,
    F = l[_ + 2] - b,
    ee = Math.sqrt(N * N + P * P + F * F) || 1;
  ((N /= ee), (P /= ee), (F /= ee));
  let I = A * N + j * P + M * F;
  ((A -= I * N), (j -= I * P), (M -= I * F));
  let L = Math.sqrt(A * A + j * j + M * M);
  if (L > 1e-5) {
    ((A /= L), (j /= L), (M /= L));
    let e = P * C - F * S,
      t = F * x - N * C,
      n = N * S - P * x,
      r = 1 + N * x + P * S + F * C,
      i = Math.sqrt(e * e + t * t + n * n + r * r);
    if (i > 1e-6) {
      ((e /= i), (t /= i), (n /= i), (r /= i));
      let a = 2 * (t * M - n * j),
        o = 2 * (n * A - e * M),
        s = 2 * (e * j - t * A);
      ((A += r * a + t * s - n * o), (j += r * o + n * a - e * s), (M += r * s + e * o - t * a));
    }
  }
  if (o && s > 0) {
    let e = o[0],
      t = o[1],
      n = o[2];
    ((I = e * x + t * S + n * C), (e -= I * x), (t -= I * S), (n -= I * C));
    let r = Math.sqrt(e * e + t * t + n * n) || 1,
      i = L > 1e-5 ? s : 1;
    ((A = A * (1 - i) + (e / r) * i), (j = j * (1 - i) + (t / r) * i), (M = M * (1 - i) + (n / r) * i));
  }
  ((I = A * x + j * S + M * C),
    (A -= I * x),
    (j -= I * S),
    (M -= I * C),
    (L = Math.sqrt(A * A + j * j + M * M) || 1),
    (A /= L),
    (j /= L),
    (M /= L));
  let R = Math.max(-1, Math.min(1, (p * p + w * w - m * m) / (2 * p * w))),
    te = Math.sqrt(1 - R * R),
    z = v + (x * R + A * te) * p,
    ne = y + (S * R + j * te) * p,
    re = b + (C * R + M * te) * p,
    ie = v + x * w,
    B = y + S * w,
    ae = b + C * w;
  return (
    lt(e, t, u, l[g] - v, l[g + 1] - y, l[g + 2] - b, z - v, ne - y, re - b),
    it(e, t, d, d + 1),
    it(e, t, f, f + 1),
    lt(
      e,
      t,
      d,
      l[_] - l[g],
      l[_ + 1] - l[g + 1],
      l[_ + 2] - l[g + 2],
      ie - l[g],
      B - l[g + 1],
      ae - l[g + 2],
    ),
    it(e, t, f, f + 1),
    E - w
  );
}

function lt(e, t, n, r, i, a, o, s, c) {
  let l = 1 / (Math.sqrt(r * r + i * i + a * a) || 1),
    u = 1 / (Math.sqrt(o * o + s * s + c * c) || 1);
  ((r *= l), (i *= l), (a *= l), (o *= u), (s *= u), (c *= u));
  let d = i * c - a * s,
    f = a * o - r * c,
    p = r * s - i * o,
    m = 1 + r * o + i * s + a * c,
    h = Math.sqrt(d * d + f * f + p * p + m * m);
  h < 1e-7 || ot(e, t, n, d / h, f / h, p / h, m / h);
}
var ut = 3 + nt.length * 4,
  dt = `/assets/anims/`,
  en = null;

function tn(e = dt) {
  return (en ??= (async () => {
    let [t, n] = await Promise.all([
      fetch(e + `anims.json?v=2`).then((e) => e.json()),
      fetch(e + `clips.bin`).then((e) => e.arrayBuffer()),
    ]);
    return nn(t, new Int16Array(n));
  })().catch((e) => {
    throw ((en = null), e);
  }));
}

function nn(e, t) {
  let n = {};
  for (let [r, i] of Object.entries(e.clips))
    n[r] = {
      name: r,
      ...i,
      data: t.subarray(i.off, i.off + i.frames * ut),
      cont: Uint8Array.from(i.contacts ?? ``, (e) => +e),
    };
  return {
    meta: e,
    clips: n,
    get: (e, t) => n[`${e}/${t}`] ?? null
  };
}
var rn = 1e-4;

function an(e, t, n) {
  let r = e.frames - 1,
    i = e.dur > 0 ? t / e.dur : 0,
    a = (e.loop ? i - Math.floor(i) : i < 0 ? 0 : i > 1 ? 1 : i) * r,
    o = Math.min(r, a | 0),
    s = o < r ? o + 1 : o,
    c = a - o,
    l = 1 - c,
    u = e.data,
    d = o * ut,
    f = s * ut;
  ((n[0] = (u[d] * l + u[f] * c) * rn),
    (n[1] = (u[d + 1] * l + u[f + 1] * c) * rn),
    (n[2] = (u[d + 2] * l + u[f + 2] * c) * rn));
  for (let e = 3; e < ut; e += 4) {
    let t = u[d + e] * l + u[f + e] * c,
      r = u[d + e + 1] * l + u[f + e + 1] * c,
      i = u[d + e + 2] * l + u[f + e + 2] * c,
      a = u[d + e + 3] * l + u[f + e + 3] * c,
      o = 1 / Math.sqrt(t * t + r * r + i * i + a * a || 1);
    ((n[e] = t * o), (n[e + 1] = r * o), (n[e + 2] = i * o), (n[e + 3] = a * o));
  }
  return n;
}
var on = (e, t) => {
  let n = e.frames - 1,
    r = t / e.dur;
  return (
    (r = e.loop ? r - Math.floor(r) : Math.min(1, Math.max(0, r))),
    e.cont[Math.round(r * n)] ?? 0
  );
};

function V(e, t, n, r, i, a) {
  let o = n[r],
    s = n[r + 1],
    c = n[r + 2],
    l = n[r + 3],
    u = i[a],
    d = i[a + 1],
    f = i[a + 2],
    p = i[a + 3];
  ((e[t] = l * u + o * p + s * f - c * d),
    (e[t + 1] = l * d - o * f + s * p + c * u),
    (e[t + 2] = l * f + o * d - s * u + c * p),
    (e[t + 3] = l * p - o * u - s * d - c * f));
}

function sn(e, t, n, r, i, a) {
  let o = n[r],
    s = n[r + 1],
    c = n[r + 2],
    l = n[r + 3],
    u = i[a],
    d = i[a + 1],
    f = i[a + 2],
    p = 2 * (s * f - c * d),
    m = 2 * (c * u - o * f),
    h = 2 * (o * d - s * u);
  ((e[t] += u + l * p + s * h - c * m),
    (e[t + 1] += d + l * m + c * p - o * h),
    (e[t + 2] += f + l * h + o * m - s * p));
}

function H(e, t, n = 0, r = 0) {
  return Math.sqrt(e * e + t * t + n * n + r * r);
}
var cn = nt,
  ln = cn.length,
  un = Object.fromEntries(cn.map((e, t) => [e, t])),
  dn = Math.PI * 2,
  er = Math.PI / 180,
  tr = Math.LN2,
  {
    sin: U,
    cos: W,
    abs: nr,
    min: G,
    max: K,
    sqrt: rr,
    exp: ir,
    atan2: ar
  } = Math,
  q = (e, t, n) => (e < t ? t : e > n ? n : e),
  or = (e) => q(e, 0, 1),
  sr = (e) => (e = or(e)) * e * (3 - 2 * e),
  cr = (e) => ((e = (e + Math.PI) % dn) < 0 ? e + dn : e) - Math.PI,
  J = (e, t) => 1 - ir((-tr * t) / e),
  lr = 3,
  ur = [`l`, `r`],
  dr = cn.map((e) => !/pelvis|thigh|calf|foot|ball/.test(e)),
  ei = un.spine_01,
  ti = un.pelvis,
  ni = cn.map((e) =>
    e === `pelvis` ?
    0.85 :
    /spine/.test(e) ?
    0.95 :
    /head|neck/.test(e) ?
    1.3 :
    /hand/.test(e) ?
    1.2 :
    /lowerarm/.test(e) ?
    1.1 :
    /thumb|index|middle/.test(e) ?
    0.8 :
    1,
  );

function ri(e, t, n, r, i, a) {
  let o = -n[r],
    s = -n[r + 1],
    c = -n[r + 2],
    l = n[r + 3],
    u = i[a],
    d = i[a + 1],
    f = i[a + 2],
    p = i[a + 3];
  ((e[t] = l * u + o * p + s * f - c * d),
    (e[t + 1] = l * d - o * f + s * p + c * u),
    (e[t + 2] = l * f + o * d - s * u + c * p),
    (e[t + 3] = l * p - o * u - s * d - c * f));
}

function ii(e, t, n, r, i, a, o) {
  let s = n[r] * i[a] + n[r + 1] * i[a + 1] + n[r + 2] * i[a + 2] + n[r + 3] * i[a + 3] < 0 ? -o : o,
    c = 1 - o,
    l = n[r] * c + i[a] * s,
    u = n[r + 1] * c + i[a + 1] * s,
    d = n[r + 2] * c + i[a + 2] * s,
    f = n[r + 3] * c + i[a + 3] * s,
    p = 1 / rr(l * l + u * u + d * d + f * f || 1);
  ((e[t] = l * p), (e[t + 1] = u * p), (e[t + 2] = d * p), (e[t + 3] = f * p));
}

function ai(e, t, n) {
  ((e[t] = 0), (e[t + 1] = U(n / 2)), (e[t + 2] = 0), (e[t + 3] = W(n / 2)));
}
var oi = (e, t) => {
  let n = e[t],
    r = e[t + 1],
    i = e[t + 2],
    a = e[t + 3];
  return ar(2 * (n * r - a * i), 1 - 2 * (n * n + i * i));
};

function si(e, t, n, r, i) {
  let a = U(n / 2),
    o = W(n / 2),
    s = U(r / 2),
    c = W(r / 2),
    l = U(i / 2),
    u = W(i / 2),
    d = c * a,
    f = s * o,
    p = -s * a,
    m = c * o;
  ((e[t] = d * u + f * l),
    (e[t + 1] = f * u - d * l),
    (e[t + 2] = p * u + m * l),
    (e[t + 3] = m * u - p * l));
}
var ci = new Float64Array(72),
  li = class {
    constructor(e, t, n) {
      ((this.klass = e),
        (this.lib = n),
        (this.rig = new rt(t.nodes)),
        (this.P = this.rig.pose()),
        (this.h = t.h));
      let r = this.rig.idx,
        i = this.rig;
      ((this.I = r),
        (this.map = Int16Array.from(cn, (e) => r[e])),
        (this.LL = i.legLen),
        (this.size = i.legLen / 0.95));
      let a = () => new Float32Array(ut);
      ((this.T = a()),
        (this.A = a()),
        (this.G = [a(), a(), a(), a()]),
        (this.out = a()),
        (this.prev = a()),
        (this.prev2 = a()),
        (this.off = new Float32Array(ln * 3)),
        (this.vel = new Float32Array(ln * 3)),
        (this.pO = new Float32Array(3)),
        (this.pV = new Float32Array(3)),
        (this.half = 0.08),
        (this.live = !1),
        (this.kicked = null),
        (this.legs = ur.map((e) => ({
          th: r[`thigh_` + e] * 3,
          ca: r[`calf_` + e] * 3,
          fo: r[`foot_` + e] * 3,
          ba: r[`ball_` + e] * 3,
          cth: 3 + un[`thigh_` + e] * 4,
          cca: 3 + un[`calf_` + e] * 4,
          cfo: 3 + un[`foot_` + e] * 4,
          L: i.limbs[`leg_` + e],
          foot: r[`foot_` + e],
          ball: r[`ball_` + e],
        }))),
        (this.F = new Float32Array(14)),
        (this.FA = new Float32Array(14)),
        (this.FT = new Float32Array(14)),
        (this.feet = ur.map(() => ({
          locked: !1,
          x: 0,
          y: 0,
          z: 0,
          yaw: 0,
          ox: 0,
          oy: 0,
          oz: 0,
          ux: 0,
          uy: 0,
          uz: 0,
          tx: 0,
          tz: 0,
          r: new Float32Array(3),
          rv: new Float32Array(3),
          step: -1,
          sd: 0.2,
          sl: 0.1,
          fx: 0,
          fy: 0,
          fz: 0,
          wx: 0,
          wy: 0,
          wz: 0,
          wyaw: 0,
          q: new Float32Array([0, 0, 0, 1]),
          contact: !1,
          swingT: 0,
        }))),
        (this.x = this.y = this.z = this.yaw = 0),
        (this.vx = this.vz = 0),
        (this.speed = 0),
        (this.first = !0),
        (this.mode = `stand`),
        (this.modeT = 0),
        (this.gset = `F`),
        (this.phase = 0),
        (this.dir = 0),
        (this.gait = null),
        (this.baseClip = null),
        (this.baseT = 0),
        (this.stillT = 0),
        (this.act = null),
        (this.wL = 1),
        (this.combatT = 0),
        (this.stop = 0),
        (this.frozen = !1),
        (this.air = !1),
        (this.knock = null),
        (this.chargeT = 0),
        (this.shake = 0),
        (this.landK = 0),
        (this.plant = 0),
        (this.lean = {
          x: 0,
          z: 0,
          vx: 0,
          vz: 0,
          bx: 0,
          bz: 0,
          bvx: 0,
          bvz: 0
        }),
        (this.hit = {
          p: 0,
          y: 0,
          r: 0,
          vp: 0,
          vy: 0,
          vr: 0
        }),
        (this.dip = 0),
        (this.dipV = 0),
        (this.drop = 0),
        (this.look = {
          y: 0,
          p: 0,
          vy: 0,
          vp: 0,
          w: 1
        }),
        (this.grip = 0),
        (this.gripV = 0),
        (this.gl = 0.8),
        (this.gripOff = null),
        (this.sx = this.sz = 0),
        (this.t = 0),
        (this.info = new Map()));
    }
    clip(e) {
      return this.lib.get(this.klass, e) ?? this.lib.get(`orc-warrior`, e);
    }
    kick(e) {
      ((e = K(e, this.mykT > 0 ? 0.05 : 0.004)),
        (this.kicked = this.kicked === null ? e : G(this.kicked, e)),
        (this.nyFot = !0));
    }
    play(
      e, {
        hitIn: t,
        loop: n,
        hold: r = !1,
        half: i,
        prio: a = 1,
        full: o = !1,
        after: s,
        look: c,
        rate: l = 1,
        id: u,
      } = {},
    ) {
      let d = this.clip(e);
      if (!d) return null;
      this.act?.id === `emote` && u !== `emote` && (this.mykT = 0.3);
      let f = d.hitAt ?? 0,
        p = 0,
        m = l;
      return (
        t !== void 0 &&
        f > 0 &&
        (t >= f ?
          (m = K(0.7, f / t)) :
          ((m = G(1.55, f / K(t, 0.001))), (p = K(0, f - K(t, 0.03) * m)))),
        (this.act = {
          c: d,
          name: e,
          t: p,
          r: m,
          h: f,
          loop: n ?? d.loop,
          hold: r,
          prio: a,
          full: o || !!d.noLock,
          after: s,
          look: c ?? 1,
          id: u,
          held: 0,
        }),
        (this.wL = this.speed < 0.7 || this.act.full ? 1 : 0),
        this.kick(i ?? (t === void 0 ? 0.07 : q(t * 0.24, 0.028, 0.065))),
        this.act
      );
    }
    end(e = 0.11) {
      this.act && ((this.act = null), this.kick(e));
    }
    impulse(e, t) {
      let n = e - this.yaw,
        r = this.hit;
      ((r.vp += W(n) * 9 * t),
        (r.vr -= U(n) * 7 * t),
        (r.vy += (U(n) * 5 + (Math.random() - 0.5) * 4) * t),
        (this.dipV -= 0.5 * t * this.size));
    }
    teleport(e, t, n) {
      for (let t of this.feet)
        ((t.x += e), (t.z += n), (t.fx += e), (t.fz += n), (t.lx += e), (t.lz += n));
      this.jumped = [e, t, n];
    }
    gaitInfo(e) {
      let t = this.info.get(e.name);
      if (t) return t;
      let n = this.G[3];
      t = new Float32Array(6);
      for (let r = 0; r < 2; r++)
        (an(e, ((e.phase + r * 0.5 + e.duty * 0.5) % 1) * e.dur, n),
          this.feetFK(n, this.F),
          t.set(this.F.subarray(r * 7, r * 7 + 3), r * 3));
      return (this.info.set(e.name, t), t);
    }
    feetFK(e, t) {
      let n = this.rig.off,
        r = ci;
      for (let i = 0; i < 2; i++) {
        let a = this.legs[i],
          o = i * 7;
        ((t[o] = e[0]),
          (t[o + 1] = e[1]),
          (t[o + 2] = e[2]),
          sn(t, o, e, 3 + ti * 4, n, a.th),
          V(r, 0, e, 3 + ti * 4, e, a.cth),
          sn(t, o, r, 0, n, a.ca),
          V(r, 4, r, 0, e, a.cca),
          sn(t, o, r, 4, n, a.fo),
          V(r, 8, r, 4, e, a.cfo),
          sn(t, o, r, 8, n, a.ba),
          (t[o + 3] = r[8]),
          (t[o + 4] = r[9]),
          (t[o + 5] = r[10]),
          (t[o + 6] = r[11]));
      }
    }
    sammeFot(e) {
      let t = this.G[1],
        n = this.F,
        r = this.clip(
          this.gset === `B` ? `run_b` : nr(e) < 45 * er ? `run_f` : e > 0 ? `strafe_l` : `strafe_r`,
        ),
        i = q(cr(e - r.dir * er), -1, 1),
        a = W(i),
        o = U(i),
        s = 1 / 0,
        c = this.phase;
      for (let e = 0; e < 24; e++) {
        let i = e / 24;
        (an(r, ((i + r.phase) % 1) * r.dur, t), this.feetFK(t, n));
        let l = 0;
        for (let e = 0; e < 2; e++) {
          let t = this.feet[e],
            s = e * 7,
            c = t.x - this.x,
            u = t.z - this.z,
            d = c * this.cs - u * this.sn,
            f = c * this.sn + u * this.cs,
            p = (i + e * 0.5) % 1;
          ((l +=
              (n[s] * a + n[s + 2] * o - d) ** 2 +
              (n[s + 2] * a - n[s] * o - f) ** 2 +
              (n[s + 1] + this.y - t.y) ** 2),
            t.locked !== p < r.duty && (l += 0.03 * this.size * this.size));
        }
        l < s && ((s = l), (c = i));
      }
      this.phase = c;
    }
    mixSample(e, t, n) {
      let r = 1 - n;
      ((e[0] = e[0] * r + t[0] * n), (e[1] = e[1] * r + t[1] * n), (e[2] = e[2] * r + t[2] * n));
      for (let r = 3; r < ut; r += 4) ii(e, r, e, r, t, r, n);
    }
    evalGait(e, t, n, r) {
      let i = this.speed,
        a = (this.vs += (i - this.vs) * J(0.05, e)),
        o = this.gset === `B`,
        s = this.dir,
        c = (this.glist ??= [null, null, null, null]),
        l = (this.gw ??= new Float64Array(4)),
        u = 0,
        d = (e, t) => {
          t > 0.004 && ((c[u] = this.clip(e)), (l[u++] = t));
        };
      if (r === `fear`) d(`fear_run`, 1);
      else if (r === `charge`) d(`charge`, 1);
      else if (o) d(`run_b`, 1);
      else {
        let e = G(nr(s), Math.PI / 2),
          t = U(e) / (U(e) + W(e)),
          n = 1 - t;
        if (r === `stealth`) d(`stealth_run`, n);
        else {
          let e = sr((a - 2.2) / 2.8),
            t = sr((a - 7.7) / 2);
          (d(`walk_f`, n * (1 - e)),
            this.wRun ?
            d(this.window + `_run`, n * e) :
            (d(`run_f`, n * e * (1 - t)), d(`sprint`, n * e * t)));
        }
        d(s > 0 ? `strafe_l` : `strafe_r`, t);
      }
      let f = 0,
        p = 0,
        m = 0,
        h = 0,
        g = 0,
        _ = 0,
        v = 0,
        y = 0,
        b = 0;
      for (let e = 0; e < u; e++) f += l[e];
      for (let e = 0; e < u; e++) {
        let t = c[e],
          n = (l[e] /= f),
          r = t.speed * t.dur,
          i = t.dir * er;
        ((p += n * r * U(i)), (m += n * r * W(i)), (h += n / t.dur), (g += n * t.duty));
        let a = this.gaitInfo(t);
        ((_ += n * a[0]), (v += n * a[2]), (y += n * a[3]), (b += n * a[5]));
      }
      let x = H(p, m),
        S = i / (h * x),
        C = r === `charge` ? q(S, 0.8, 1.6) : q(S ** 0.55, 0.78, 1.32),
        w = h * C,
        T = q(i / (w * x), 0.05, 1.5),
        E = this.stride ?? T,
        D = (this.stride = T < E ? E + (T - E) * J(0.035, e) : T);
      ((this.phase = (this.phase + w * e) % 1), (this.freq = w), (this.duty = g));
      let O = 0;
      for (let e = 0; e < u; e++) {
        let r = c[e],
          i = e ? this.G[1] : t;
        (an(r, ((this.phase + r.phase) % 1) * r.dur, i), (O += l[e]), this.feetFK(i, this.F));
        let a = l[e] / O;
        if (e) {
          this.mixSample(t, i, a);
          for (let e = 0; e < 14; e += 7) {
            for (let t = 0; t < 3; t++) n[e + t] += (this.F[e + t] - n[e + t]) * a;
            ii(n, e + 3, n, e + 3, this.F, e + 3, a);
          }
        } else n.set(this.F);
      }
      let k = p / x,
        A = m / x;
      for (let e = 0; e < 2; e++) {
        let t = e * 7,
          r = n[t] - (e ? y : _),
          i = n[t + 2] - (e ? b : v),
          a = (r * k + i * A) * (D - 1);
        ((n[t] += k * a), (n[t + 2] += A * a), D < 0.6 && (n[t + 1] = ta(n[t + 1], this.toeY, D)));
      }
      let j = cr(s - ar(p, m));
      if (((j = q(j, -1, 1)), (this.warp = j), nr(j) > 0.001)) {
        let e = ci;
        ai(e, 20, j);
        let r = W(j),
          i = U(j),
          a = t[0],
          o = t[2];
        ((t[0] = a * r + o * i), (t[2] = o * r - a * i));
        let s = 3 + ti * 4,
          c = 3 + ei * 4;
        (V(e, 24, t, s, t, c),
          V(t, s, e, 20, t, s),
          ai(e, 28, j * 0.3),
          V(e, 32, e, 28, e, 24),
          ri(t, c, t, s, e, 32));
        for (let t = 0; t < 14; t += 7)
          ((a = n[t]),
            (o = n[t + 2]),
            (n[t] = a * r + o * i),
            (n[t + 2] = o * r - a * i),
            V(n, t + 3, e, 20, n, t + 3));
      }
      let M = this.phase;
      ((this.cL = M < g), (this.cR = M >= 0.5 && M < 0.5 + g));
    }
    update(e, t, n = null) {
      this.t += e;
      let r = this.first;
      ((this.jumped = null),
        r && ((this.first = !1), (this.x = t.x), (this.y = t.y), (this.z = t.z), (this.yaw = t.yaw)));
      let i = t.x - this.x,
        a = t.y - this.y,
        o = t.z - this.z,
        s = cr(t.yaw - this.yaw);
      if (((this.x = t.x), (this.y = t.y), (this.z = t.z), (this.yaw = t.yaw), i * i + o * o > 4.8))
        this.teleport(i, a, o);
      else if (e > 1e-4) {
        let t = J(0.022, e),
          n = i / e,
          r = o / e;
        ((this.raw = H(n, r)), (this.vx += (n - this.vx) * t), (this.vz += (r - this.vz) * t));
      }
      let c = U(this.yaw),
        l = W(this.yaw);
      ((this.sn = c),
        (this.cs = l),
        (this.speed = H(this.vx, this.vz)),
        this.plant > 0 && ((this.plant -= e), (this.vx *= 0.5), (this.vz *= 0.5), (this.speed = 0)));
      let u = this.speed;
      this.yawV = e > 0 ? s / e : 0;
      let d = this.vx * l - this.vz * c,
        f = this.vx * c + this.vz * l;
      ((this.mykT = K(0, (this.mykT ?? 0) - e)),
        (this.combatT = K(0, this.combatT - e)),
        (this.chargeT = K(0, this.chargeT - e)));
      let p = this.stop > 0;
      this.stop = K(0, this.stop - e);
      let m = this.frozen ? 0 : p ? e * 0.04 : e,
        h = !t.grounded && t.y > 0.02;
      this.knock &&
        ((this.knock.t += m),
          !this.knock.landed &&
          this.knock.t > 0.12 &&
          !h &&
          ((this.knock.landed = !0), (this.knock.at = this.knock.t)),
          this.knock.landed &&
          this.knock.t - this.knock.at > 0.16 &&
          u > 1.2 &&
          !t.stunned &&
          (this.knock = null));
      let g = u > (this.mode === `move` ? 0.25 : 0.45),
        _;
      _ = t.dead ?
        `dead` :
        this.knock ?
        `knock` :
        t.stunned && !t.feared ?
        `stun` :
        h ?
        `air` :
        g ?
        `move` :
        `stand`;
      let v = this.chargeT > 0 ? `charge` : t.feared ? `fear` : t.stealth ? `stealth` : `run`;
      (_ !== this.mode || (_ === `move` && v !== this.style)) && this.enter(_, v, d, f);
      let y = t.window && this.lib.get(this.klass, t.window + `_idle`) ? t.window : null;
      (y !== this.window &&
        ((this.window = y),
          (this.baseName = _ === `stand` ? `` : this.baseName),
          (this.wRun = y && this.lib.get(this.klass, y + `_run`)),
          (this.wFly = y && this.lib.get(this.klass, y + `_fly`)),
          this.kick(0.13)),
        (this.modeT += e),
        _ === `stand` ? (this.stillT += e) : (this.stillT = 0));
      let b = this.T,
        x = this.FT,
        S = this.act,
        C = 1;
      if (((this.toeY ??= this.standToe()), _ === `move`)) {
        this.dv = this.modeT <= e ? u : (this.dv ?? u) + (u - (this.dv ?? u)) * J(0.08, e);
        let t = 0.05 * q(this.dv / K(u, 0.1), 0.05, 1),
          n = ar(d, f),
          r = nr(n),
          i =
          v === `fear` || v === `charge` ?
          `F` :
          this.gset === `F` ?
          r > 112 * er ?
          `B` :
          `F` :
          r < 104 * er ?
          `F` :
          `B`;
        if (
          (i !== this.gset && ((this.gset = i), (this.dir = n), this.sammeFot(n), this.kick(0.085)),
            i === `F`)
        ) {
          let r = q(n, -110 * er, 110 * er);
          this.dir += (r - this.dir) * J(t, e);
        } else {
          let r = cr(n - Math.PI),
            i = cr(this.dir - Math.PI);
          this.dir = cr(i + (r - i) * J(t, e) + Math.PI);
        }
        this.wFly && v === `run` ?
          this.fly(e, b, x) :
          (this.evalGait(e, b, x, v), this.wRun && v === `run` && this.upper(this.wRun));
      } else {
        this.baseT += _ === `dead` ? e : m;
        let n = this.baseClip,
          r = this.baseT;
        if (_ === `stand`) {
          let e = t.stealth ?
            `stealth_idle` :
            this.calm && !S && this.lib.get(this.klass, `rest`) ?
            `rest` :
            y ?
            y + `_idle` :
            this.combatT > 0 ?
            `idle_combat` :
            this.stillT > lr && !S && this.lib.get(this.klass, `rest`) ?
            `rest` :
            `idle`;
          if (!n || this.baseName !== e) {
            let t = e === `rest`;
            ((this.baseName = e),
              (n = this.baseClip = this.clip(e)),
              t && (r = this.baseT = 0),
              this.kick(t ? 0.26 : 0.12));
          }
        } else if (_ === `air`) {
          let e = this.clip(`jump_start`);
          this.baseName === `jump_start` &&
            r >= e.dur &&
            ((this.baseName = `jump_loop`),
              (n = this.baseClip = this.clip(`jump_loop`)),
              (r = this.baseT = 0),
              this.kick(0.06));
        } else if (_ === `knock`) {
          let e = this.knock,
            t = e.dur;
          (r = e.landed ? 0.33 + (e.t - (e.at ??= e.t)) * 1.3 : G(0.32, (e.t / t) * 0.32)) >= n.dur &&
            ((this.knock = null), (r = n.dur));
        }
        (an(n, r, b), this.feetFK(b, x));
        let i = on(n, r);
        if (
          ((this.cL = !!(i & 1)),
            (this.cR = !!(i & 2)),
            _ === `air` && ((this.cL = this.cR = !1), this.sveve(e, a, x)),
            (C = +(_ === `stand` || _ === `air`)),
            n.away)
        ) {
          let e = r % n.dur;
          C *= 1 - sr((e - n.away[0]) / 0.5) * sr((n.away[1] - e) / 0.5);
        }
      }
      let w = this.act,
        T = 0;
      if (w) {
        w.t += m * (w.t < w.h ? w.r : w.r > 1 ? 1 : w.r);
        let t = w.full || (w.c.float && this.wFly) ? 1 : this.wFly ? 0 : +(u < 0.7 && _ === `stand`);
        if (
          ((this.wL += (t - this.wL) * J(0.045, e)),
            (T = this.wL),
            _ === `dead` || _ === `stun` || _ === `knock` || (v === `fear` && _ === `move`))
        )
          (this.end(0.08), (T = 0));
        else if (!w.loop && w.t >= w.c.dur - (w.hold ? 0 : 0.02)) {
          if (w.hold) w.t = w.c.dur;
          else {
            let e = w.after;
            (this.end(0.1), e && e());
          }
        }
        this.act === w && (this.layer(w, T), w.c.turn && (this.spin(w, m), (C = 0)));
      } else this.wL = +(u < 0.7);
      (this.act &&
        (C *= w.look * (w.c.name.includes(`/cast_loop`) && this.klass === `human-paladin` ? 0 : 0.85)),
        this.inertia(this.frozen ? 0 : p ? e * 0.25 : e),
        this.additive(e, d, f, _),
        this.solveFeet(e, _, r),
        this.body(e, t, n, C, _));
    }
    sveve(e, t, n) {
      let r = e > 1e-4 ? q(t / e, -12, 12) : 0;
      this.vy = (this.vy ?? 0) + (r - (this.vy ?? 0)) * J(0.02, e);
      let i = this.vy / 3.4,
        a = this.size,
        o = or(this.modeT / 0.1),
        s = ir(-i * i) * o,
        c = sr(-this.vy / 6) * o;
      this.luftL = 0.1 * s - 0.05 * c;
      let l = n[2] < n[9] ? 0 : 7,
        u = 7 - l;
      ((n[l + 1] += a * (0.17 * s - 0.03 * c)),
        (n[l + 2] += a * (0.1 * s + 0.16 * c)),
        (n[u + 1] += a * (0.12 * s - 0.05 * c)),
        (n[u + 2] += a * 0.06 * c));
      let d = this.y - (this.bakke ?? 0),
        f = this.vy < -1 ? sr(1 - d / (-this.vy * 0.17)) * o : 0;
      if (f > 0)
        for (let e = 0; e < 14; e += 7) {
          let t = e === u ? f : f * (1 - or(this.speed * 0.5));
          t <= 0 ||
            ((n[e + 1] += (this.toeY - n[e + 1]) * t),
              this.speed > 1 && (n[e + 2] += (G(n[e + 2], 0.26 * a) - n[e + 2]) * t),
              ii(n, e + 3, n, e + 3, this.flat, e + 3, t));
        }
    }
    standToe() {
      let e = this.G[2];
      return (
        an(this.clip(`idle_combat`), 0, e),
        this.feetFK(e, this.F),
        (this.flat = Float32Array.from(this.F)),
        G(this.F[1], this.F[8])
      );
    }
    enter(e, t, n, r) {
      let i = this.mode;
      ((this.mode = e),
        (this.style = t),
        (this.nyFot = !0),
        (this.modeT = 0),
        (this.baseT = 0),
        (this.baseName = ``));
      let a = 0.08;
      if (e === `move`) {
        if (
          ((a = i === `move` ? 0.08 : i === `knock` ? 0.1 : 0.055),
            i !== `move` && (this.vs = K(this.speed, G(this.raw ?? 0, 12))),
            i !== `move`)
        ) {
          let e = H(n, r) || 1,
            a = this.FT,
            o = (a[0] * n + a[2] * r) / e,
            s = (a[7] * n + a[9] * r) / e,
            c = i === `air` ? o >= s : this.feet[0].locked && (!this.feet[1].locked || o >= s);
          this.phase = (c ? 0 : 0.5) + 0.03925;
          let l = ar(n, r);
          ((this.gset = nr(l) > 110 * er && t !== `fear` ? `B` : `F`),
            (this.dir = this.gset === `F` ? q(l, -110 * er, 110 * er) : l));
        }
      } else if (e === `stand`) {
        if (((a = i === `air` ? 0.05 : i === `move` ? 0.075 : 0.11), i === `move`))
          for (let e of this.feet) e.locked || this.startStep(e, 0.17, 0.05);
      } else
        e === `air` ?
        ((this.baseName = `jump_start`),
          (this.baseClip = this.clip(`jump_start`)),
          (a = 0.04),
          (this.baseT = this.y > 0.3 ? 0.1 : 0)) :
        e === `stun` ?
        ((this.baseName = `stun_loop`), (this.baseClip = this.clip(`stun_loop`)), (a = 0.09)) :
        e === `knock` ?
        ((this.baseName = `knockdown`), (this.baseClip = this.clip(`knockdown`)), (a = 0.045)) :
        e === `dead` &&
        ((this.baseName = `death`),
          (this.baseClip = this.clip(`death`)),
          (a = 0.06),
          (this.act = null));
      if (
        (i === `air` && e !== `dead` && (this.dipV -= (2.6 + 1.2 * G(1, this.landK)) * this.size),
          i === `dead`)
      ) {
        this.first = !0;
        for (let e of this.feet) e.locked = !1;
      }
      this.kick(a);
    }
    spin(e, t) {
      let n = this.T,
        r = this.FT,
        i = ci,
        a = 3 + ti * 4,
        o = (e.spin = cr((e.spin ?? 0) + e.c.turn * er * t * or(e.t / 0.09))),
        s = W(o),
        c = U(o);
      (ai(i, 40, o), V(n, a, i, 40, n, a));
      let l = n[0];
      ((n[0] = l * s + n[2] * c), (n[2] = n[2] * s - l * c));
      for (let e = 0; e < 14; e += 7)
        ((l = r[e]),
          (r[e] = l * s + r[e + 2] * c),
          (r[e + 2] = r[e + 2] * s - l * c),
          V(r, e + 3, i, 40, r, e + 3));
    }
    upper(e) {
      let t = this.T,
        n = this.A,
        r = ci,
        i = 3 + ti * 4,
        a = 3 + ei * 4;
      (an(e, ((this.phase + e.phase) % 1) * e.dur, n), V(r, 36, n, i, n, a), ri(t, a, t, i, r, 36));
      for (let e = 0; e < ln; e++)
        if (dr[e] && e !== ei) {
          let r = 3 + e * 4;
          ((t[r] = n[r]), (t[r + 1] = n[r + 1]), (t[r + 2] = n[r + 2]), (t[r + 3] = n[r + 3]));
        }
    }
    fly(e, t, n) {
      this.baseT += e;
      let r = this.clip(this.window + `_idle`),
        i = this.wFly,
        a = this.G[1];
      an(r, this.baseT, t);
      let o = sr(this.speed / 6) * or(W(this.dir) * 1.2);
      (o > 0.002 && (an(i, this.baseT, a), this.mixSample(t, a, o)),
        this.feetFK(t, n),
        (this.cL = this.cR = !1),
        (this.warp = 0),
        (this.stride = 1));
    }
    layer(e, t) {
      let n = this.T,
        r = this.A,
        i = ci,
        a = 3 + ti * 4,
        o = 3 + ei * 4;
      if ((an(e.c, e.t, r), V(i, 36, r, a, r, o), t > 0.002)) {
        this.feetFK(r, this.FA);
        let i = this.FT,
          a = this.FA;
        for (let e = 0; e < 14; e += 7) {
          for (let n = 0; n < 3; n++) i[e + n] += (a[e + n] - i[e + n]) * t;
          ii(i, e + 3, i, e + 3, a, e + 3, t);
        }
        for (let e = 0; e < 3; e++) n[e] += (r[e] - n[e]) * t;
        for (let e = 0; e < ln; e++) dr[e] || ii(n, 3 + e * 4, n, 3 + e * 4, r, 3 + e * 4, t);
        if (t > 0.5) {
          let t = on(e.c, e.t);
          ((this.cL = !!(t & 1)), (this.cR = !!(t & 2)));
        }
      }
      (t < 0.998 &&
        (ii(n, a, n, a, r, a, (1 - t) * 0.22),
          (n[1] += (r[1] - this.clip(`idle_combat`).data[1] / 1e4) * (1 - t) * 0.4)),
        ri(n, o, n, a, i, 36));
      for (let e = 0; e < ln; e++)
        if (dr[e] && e !== ei) {
          let t = 3 + e * 4;
          ((n[t] = r[t]), (n[t + 1] = r[t + 1]), (n[t + 2] = r[t + 2]), (n[t + 3] = r[t + 3]));
        }
    }
    inertia(e) {
      let t = this.T,
        n = this.out,
        r = this.off,
        i = this.vel,
        a = ci;
      if (this.kicked !== null && ((this.half = this.kicked), (this.kicked = null), this.seen)) {
        let e = this.lastDt > 1e-4 ? 1 / this.lastDt : 0;
        this.live = !0;
        for (let o = 0; o < ln; o++) {
          let s = 3 + o * 4,
            c = o * 3,
            l =
            n[s] * t[s] + n[s + 1] * t[s + 1] + n[s + 2] * t[s + 2] + n[s + 3] * t[s + 3] < 0 ? -1 : 1,
            u = -t[s],
            d = -t[s + 1],
            f = -t[s + 2],
            p = t[s + 3],
            m = n[s],
            h = n[s + 1],
            g = n[s + 2],
            _ = n[s + 3];
          (ra(
              r,
              c,
              l * (_ * u + m * p + h * f - g * d),
              l * (_ * d - m * f + h * p + g * u),
              l * (_ * f + m * d - h * u + g * p),
              l * (_ * p - m * u - h * d - g * f),
            ),
            ia(a, n, this.prev2, s),
            ra(i, c, a[0], a[1], a[2], a[3]));
          for (let t = 0; t < 3; t++) i[c + t] = q(i[c + t] * e * 0.6, -9, 9);
        }
        for (let r = 0; r < 3; r++)
          ((this.pO[r] = n[r] - t[r]), (this.pV[r] = q((n[r] - this.prev2[r]) * e * 0.6, -1.5, 1.5)));
      }
      if ((this.prev2.set(n), this.live)) {
        let o = 0,
          s = this.half;
        for (let c = 0; c < ln; c++) {
          let l = c * 3,
            u = 3 + c * 4,
            d = (2 * tr) / (s * ni[c]),
            f = ir(-d * e),
            p = 0;
          for (let t = l; t < l + 3; t++) {
            let n = r[t],
              a = i[t],
              o = a + n * d;
            ((r[t] = (n + o * e) * f), (i[t] = (a - o * d * e) * f), (p += r[t] * r[t]));
          }
          p > o && (o = p);
          let m = rr(p),
            h = m > 1e-6 ? U(m / 2) / m : 0.5;
          ((a[0] = r[l] * h),
            (a[1] = r[l + 1] * h),
            (a[2] = r[l + 2] * h),
            (a[3] = W(m / 2)),
            V(n, u, a, 0, t, u));
        }
        let c = (2 * tr) / s,
          l = ir(-c * e);
        for (let r = 0; r < 3; r++) {
          let i = this.pO[r],
            a = this.pV[r],
            s = a + i * c;
          ((this.pO[r] = (i + s * e) * l),
            (this.pV[r] = (a - s * c * e) * l),
            (n[r] = t[r] + this.pO[r]),
            (o = K(o, this.pO[r] ** 2 * 4)));
        }
        o < 1e-7 && (this.live = !1);
      } else n.set(t);
      (e > 0 && (this.lastDt = e), (this.seen = !0));
    }
    additive(e, t, n, r) {
      let i = this.lean,
        a = e > 0.017 ? 2 : 1,
        o = e / a;
      for (let e = 0; e < a; e++) {
        let e = 10.5,
          t = 0.62;
        ((i.bvx += ((this.vx - i.bx) * e * e - 2 * t * e * i.bvx) * o),
          (i.bx += i.bvx * o),
          (i.bvz += ((this.vz - i.bz) * e * e - 2 * t * e * i.bvz) * o),
          (i.bz += i.bvz * o));
        let n = this.hit;
        ((n.vp += (-330 * n.p - 15 * n.vp) * o),
          (n.p += n.vp * o),
          (n.vy += (-330 * n.y - 15 * n.vy) * o),
          (n.y += n.vy * o),
          (n.vr += (-330 * n.r - 15 * n.vr) * o),
          (n.r += n.vr * o),
          (this.dipV += (-190 * this.dip - 19 * this.dipV) * o),
          (this.dip += this.dipV * o));
      }
      let s = this.vx - i.bx,
        c = this.vz - i.bz,
        l = r === `dead` ? 0 : 1,
        u = 0.03 * l;
      ((this.lf = q((s * this.sn + c * this.cs) * u, -0.24, 0.26)),
        (this.ls = q((s * this.cs - c * this.sn) * u, -0.24, 0.24)));
      let d = q(this.yawV, -6, 6) * G(this.speed, 7) * 0.0035 * l;
      if (
        ((this.tl = (this.tl ?? 0) + (d - (this.tl ?? 0)) * J(0.07, e)),
          (this.ls = q(this.ls + this.tl, -0.26, 0.26)),
          this.wFly && r === `move` && this.style === `run`)
      ) {
        let e = G(1, this.speed / 7);
        ((this.ls = q(this.ls + 0.2 * e * U(this.dir), -0.32, 0.32)),
          (this.lf = q(this.lf + 0.14 * e * G(0, W(this.dir)), -0.3, 0.3)));
      }
      (r === `air` && (this.lf += this.luftL ?? 0), (this.dip = K(this.dip, -0.22 * this.size)));
    }
    avvik(e, t, n, r) {
      let i = this.fdt;
      ((e.ox = e.x + (e.vx ?? 0) * i - t),
        (e.oy = e.y - (e.li ?? 0) - n),
        (e.oz = e.z + (e.vz ?? 0) * i - r),
        (e.ux = e.uy = e.uz = 0));
    }
    startStep(e, t, n) {
      ((e.step = 0),
        (e.sd = t),
        (e.sl = n * this.size),
        (e.fx = e.x),
        (e.fy = e.y),
        (e.fz = e.z),
        (e.locked = !1),
        (e.ox = e.oy = e.oz = 0));
    }
    solveFeet(e, t, n) {
      let r = this.FT,
        i = ci,
        {
          sn: a,
          cs: o
        } = this,
        s = t === `move` && !(this.act && this.wL > 0.5),
        c = this.act?.c.noLock,
        l = t === `dead` || t === `knock` || t === `air` || (c && this.speed < 1);
      (ai(i, 40, this.yaw), (this.slip = 0), (this.fdt = e));
      for (let u = 0; u < 2; u++) {
        let d = this.feet[u],
          f = this.feet[1 - u],
          p = u * 7,
          m = u ? this.cR : this.cL,
          h = this.x + r[p] * o + r[p + 2] * a,
          g = this.z + r[p + 2] * o - r[p] * a,
          _ = this.y + r[p + 1];
        V(i, 44, i, 40, r, p + 3);
        let v = oi(i, 44);
        (n || (this.jumped && !s)) &&
        ((d.x = d.lx = h),
          (d.y = _),
          (d.z = d.lz = g),
          (d.lyaw = v),
          (d.locked = m),
          (d.step = -1),
          (d.ox = d.oy = d.oz = 0),
          d.r.fill(0),
          d.rv.fill(0),
          (d.pq = null));
        let y = d.pq ? 1 - nr(d.pq[0] * i[44] + d.pq[1] * i[45] + d.pq[2] * i[46] + d.pq[3] * i[47]) : 0,
          b = d.pq !== null && (this.nyFot || (s && y > 0.02 * K(1, (0.71 * this.freq * 60 * e) ** 2))),
          x = +!!d.locked + (d.step >= 0 ? 2 : 0),
          S = d.pq === null;
        if (
          (b && !d.locked && d.step < 0 && this.avvik(d, h, _, g),
            b && d.step >= 0 && !l && H(r[p] - d.tx, r[p + 2] - d.tz) > 0.05 * this.size)
        ) {
          let e = d.sd * (1 - d.step),
            t = d.sl / this.size;
          this.startStep(d, K(0.09, e), t * 0.6);
        }
        ((d.tx = r[p]), (d.tz = r[p + 2]), (d.pq ??= new Float32Array(4)).set(i.subarray(44, 48)));
        let C,
          w = _,
          T,
          E = !1,
          D = v;
        if (
          (l &&
            ((d.locked = !1), (!this.wasFree || d.step >= 0) && this.avvik(d, h, _, g), (d.step = -1)),
            d.step >= 0)
        ) {
          d.step += e / d.sd;
          let t = d.step;
          if (s && !m)((d.step = -1), this.avvik(d, h, _, g));
          else if (t >= 1)((d.step = -1), (d.locked = !0), (d.lx = h), (d.lz = g), (d.lyaw = v));
          else {
            let e = sr(t),
              n = 4 * t * (1 - t) * (1 - 0.35 * t);
            ((C = d.fx + (h - d.fx) * e),
              (T = d.fz + (g - d.fz) * e),
              (w = d.fy + (_ - d.fy) * e + d.sl * n));
          }
        }
        if (d.step < 0) {
          if (m && !l) {
            d.locked ||
              ((d.locked = !0),
                (d.lx = h + d.ox),
                (d.lz = g + d.oz),
                (d.lyaw = v),
                (d.oy = d.y - _),
                (d.li = 0),
                H(d.lx - d.x, d.lz - d.z) > 0.03 * this.size && ((d.lx = d.x), (d.lz = d.z)));
            let t = d.lx - h,
              n = d.lz - g,
              r = H(t, n),
              i = nr(cr(d.lyaw - v)),
              a = this.size;
            if (s)
              (r > 0.42 * a || i > 1.1) &&
              (this.startStep(d, 0.11, 0.05), (C = d.x), (T = d.z), (w = d.y));
            else {
              let e = this.stillT > 0.32 && this.speed < 0.3 && !this.act,
                t = c ? 0.34 * a : e ? 0.05 * a : 0.15 * a,
                n = c ? 1.2 : e ? 0.16 : 0.5,
                o = f.step >= 0 && f.step < 0.75;
              if ((r > t || i > n) && (!o || r > 0.55 * a)) {
                let e = or(r / (0.6 * a));
                (this.startStep(d, (c ? 0.12 : 0.17 + 0.07 * e) * rr(a), 0.05 + 0.08 * e),
                  (C = d.x),
                  (T = d.z),
                  (w = d.y));
              }
            }
            d.locked &&
              ((C = d.lx),
                (T = d.lz),
                (D = d.lyaw),
                (E = !0),
                (d.ox = t),
                (d.oz = n),
                (d.oy *= ir((-tr * e) / 0.03)),
                (w = K(_ + d.oy, this.y + this.toeY)));
          } else {
            d.locked &&
              ((d.locked = !1),
                this.avvik(d, h, _, g),
                (d.ox = d.lx - h),
                (d.oz = d.lz - g),
                (d.li = 0));
            let n = (2 * tr) / 0.045,
              r = ir(-n * e),
              i = d.ux + d.ox * n;
            ((d.ox = (d.ox + i * e) * r),
              (d.ux = (d.ux - i * n * e) * r),
              (i = d.uz + d.oz * n),
              (d.oz = (d.oz + i * e) * r),
              (d.uz = (d.uz - i * n * e) * r),
              (i = d.uy + d.oy * n),
              (d.oy = (d.oy + i * e) * r),
              (d.uy = (d.uy - i * n * e) * r),
              (C = h + d.ox),
              (T = g + d.oz),
              (d.li =
                (d.li ?? 0) +
                ((t === `move` ? G(0.1 * this.size, H(d.ox, d.oz) * 0.55) : 0) - (d.li ?? 0)) *
                J(0.018, e)),
              (w = K(_ + d.oy, this.y + this.toeY) + d.li));
          }
        }
        if (
          (E && !n && (this.slip = K(this.slip, H(C - d.x, T - d.z))),
            l && t !== `air` && (w = K(w, this.y + this.toeY * 0.6)),
            e > 1e-4 && ((d.vx = E || n ? 0 : (C - d.x) / e), (d.vz = E || n ? 0 : (T - d.z) / e)),
            (d.x = C),
            (d.y = w),
            (d.z = T),
            (d.contact = E),
            ai(i, 60, cr(D - v)),
            V(i, 48, i, 60, i, 44),
            !S && (b || x !== +!!d.locked + (d.step >= 0 ? 2 : 0)))
        ) {
          let e = d.q,
            t = e[0] * i[48] + e[1] * i[49] + e[2] * i[50] + e[3] * i[51] < 0 ? -1 : 1;
          ((i[52] = -i[48]),
            (i[53] = -i[49]),
            (i[54] = -i[50]),
            (i[55] = i[51]),
            V(i, 64, e, 0, i, 52),
            ra(d.r, 0, t * i[64], t * i[65], t * i[66], t * i[67]),
            d.rv.fill(0));
        }
        let O = (2 * tr) / 0.045,
          k = ir(-O * e),
          A = d.r,
          j = d.rv;
        for (let t = 0; t < 3; t++) {
          let n = j[t] + A[t] * O;
          ((A[t] = (A[t] + n * e) * k), (j[t] = (j[t] - n * O * e) * k));
        }
        let M = H(A[0], A[1], A[2]),
          N = M > 1e-6 ? U(M / 2) / M : 0.5;
        ((i[56] = A[0] * N),
          (i[57] = A[1] * N),
          (i[58] = A[2] * N),
          (i[59] = W(M / 2)),
          V(d.q, 0, i, 56, i, 48));
      }
      ((this.wasFree = l), (this.nyFot = !1), t !== `air` && (this.bakke = this.y));
    }
    body(e, t, n, r, i) {
      let {
        rig: a,
        P: o,
        I: s,
        out: c,
        map: l,
        sn: u,
        cs: d
      } = this,
      f = ci,
        p = this.hit,
        m = o.wp;
      o.wq;
      for (let e = 0; e < ln; e++) {
        let t = l[e] * 4,
          n = 3 + e * 4;
        ((o.q[t] = c[n]), (o.q[t + 1] = c[n + 1]), (o.q[t + 2] = c[n + 2]), (o.q[t + 3] = c[n + 3]));
      }
      let h = s.pelvis * 4;
      (si(f, 0, this.lf * 0.55 + p.p * 0.25, 0, -this.ls * 0.55 + p.r * 0.25), V(f, 4, f, 0, o.q, h));
      for (let e = 0; e < 4; e++) o.q[h + e] = f[4 + e];
      let g = 0,
        _ = 0;
      if (i === `stand`) {
        for (let e = 0; e < 2; e++) {
          let t = this.feet[e],
            n = e * 7,
            r = this.FT,
            i = t.x - this.x,
            a = t.z - this.z;
          ((g += i * d - a * u - r[n]), (_ += i * u + a * d - r[n + 2]));
        }
        ((g = q(g * 0.2, -0.13, 0.13) * this.size), (_ = q(_ * 0.2, -0.13, 0.13) * this.size));
      }
      let v = J(0.05, e);
      ((this.sx += (g - this.sx) * v), (this.sz += (_ - this.sz) * v));
      let y = (this.pf ??= new Float64Array([c[0], c[1], c[2], 0, 0, 0])),
        b = 0.012 * (i === `move` && !this.act ? 0 : this.wL);
      if (b < 0.001 || this.first)
        for (let e = 0; e < 3; e++)((y[e] = c[e]), (y[e + 3] = 0));
      else {
        let t = (2 * tr) / b,
          n = ir(-t * e);
        for (let r = 0; r < 3; r++) {
          let i = y[r] - c[r],
            a = y[r + 3] + i * t;
          ((y[r] = c[r] + (i + a * e) * n), (y[r + 3] = (y[r + 3] - a * t * e) * n));
        }
      }
      let x = y[0] + this.sx - this.ls * 0.1 * this.size,
        S = y[1] + this.dip,
        C = y[2] + this.sz - this.lf * 0.1 * this.size;
      if (this.stop > 0 && this.shake > 0) {
        let e = G(0.017 * this.size, this.shake * this.stop * 0.5);
        ((x += U(this.t * 105) * e), (C += W(this.t * 88) * e));
      }
      let w = 0,
        T = (this.tq ??= new Float64Array(16)),
        E = a.off;
      ai(f, 8, -this.yaw);
      for (let e = 0; e < 2; e++) {
        let t = this.feet[e],
          n = this.legs[e],
          r = e * 8,
          i = t.x - this.x,
          a = t.z - this.z;
        ((T[r] = i * d - a * u),
          (T[r + 1] = t.y - this.y),
          (T[r + 2] = i * u + a * d),
          V(T, r + 4, f, 8, t.q, 0),
          (f[12] = f[13] = f[14] = 0),
          sn(f, 12, T, r + 4, E, n.ba),
          (T[r] -= f[12]),
          (T[r + 1] -= f[13]),
          (T[r + 2] -= f[14]),
          (f[12] = x),
          (f[13] = S),
          (f[14] = C),
          sn(f, 12, o.q, h, E, n.th));
        let s = (T[r] - f[12]) ** 2 + (T[r + 2] - f[14]) ** 2,
          c = this.LL * 0.985,
          l = f[13] - T[r + 1],
          p = s < c * c ? rr(c * c - s) : 0.3 * c;
        l > p && (w = K(w, (l - p) * (t.contact || t.step >= 0 ? 1 : 0.5)));
      }
      ((w = G(w, 0.3 * this.LL)),
        (this.drop += G(
          (w - this.drop) * J(w > this.drop ? 0.012 : 0.06, e),
          (0.8 + 2.2 * or((7 - this.speed) * 0.4)) * this.size * e,
        )),
        i !== `dead` && i !== `knock` && (S -= this.drop),
        (o.p[0] = x),
        (o.p[1] = S),
        (o.p[2] = C));
      for (let [e, t] of di) {
        let n = s[e] * 4;
        (si(f, 0, this.lf * t.l + p.p * t.h, p.y * t.h, -this.ls * t.l + p.r * t.h),
          V(f, 4, o.q, n, f, 0),
          (o.q[n] = f[4]),
          (o.q[n + 1] = f[5]),
          (o.q[n + 2] = f[6]),
          (o.q[n + 3] = f[7]));
      }
      s.spine_03;
      for (let e = 0; e <= s.head; e++) it(a, o, e, e + 1);
      let D = this.look,
        O = 0,
        k = 0;
      if (n && r > 0.01) {
        let e = n.x - this.x,
          t = n.z - this.z,
          r = H(e, t);
        if (r > 0.4) {
          let i = cr(ar(e, t) - this.yaw);
          ((O = nr(i) < 2.3 ? q(i, -1.15, 1.15) : 0),
            (k = q(-ar(n.y - (this.y + m[s.head * 3 + 1]), r), -0.6, 0.6)));
        }
      }
      ((O *= r), (k *= r));
      let A = (2 * tr) / 0.085,
        j = ir(-A * e),
        M = D.vy + (D.y - O) * A;
      ((D.y = O + (D.y - O + M * e) * j),
        (D.vy = (D.vy - M * A * e) * j),
        (M = D.vp + (D.p - k) * A),
        (D.p = k + (D.p - k + M * e) * j),
        (D.vp = (D.vp - M * A * e) * j));
      let N = (this.back =
        (this.back ?? 0) +
        ((i === `move` && !this.act ? (this.warp ?? 0) * 0.3 : 0) - (this.back ?? 0)) * J(0.05, e));
      if (nr(D.y) + nr(D.p) + nr(N) > 0.001)
        for (let [e, t, n, r] of ea) {
          let i = s[e];
          (si(f, 0, D.p * n, D.y * t - N * r, 0), st(a, o, i, f[0], f[1], f[2], f[3]));
          for (let e = i + 1; e <= s.head; e++) it(a, o, e, e + 1);
        }
      it(a, o, s.head + 1, a.N);
      for (let e = 0; e < 2; e++) {
        let t = this.legs[e],
          n = e * 8;
        (ct(a, o, t.L, T[n], T[n + 1], T[n + 2], null, 0, 0.02),
          at(a, o, t.foot, T[n + 4], T[n + 5], T[n + 6], T[n + 7]),
          it(a, o, t.ball, t.ball + 1));
      }
      this.twoHand(e);
    }
    twoHand(e) {
      let t = this.act ?
        this.act.c :
        this.mode === `move` ?
        this.wRun || this.clip(`run_f`) :
        this.baseClip,
        n = 0,
        r = 0;
      if (t && t.gl !== void 0 && this.mode !== `dead` && this.mode !== `knock`) {
        let e = this.act ? this.act.t : this.baseT;
        ((n = na(t, t.gl, e)), (r = t.glw === void 0 ? 1 : na(t, t.glw, e)));
      }
      if (r < this.grip)((this.grip += (r - this.grip) * J(0.01, e)), (this.gripV = 0));
      else {
        let t = (2 * tr) / (this.mykT > 0 ? 0.075 : 0.04),
          n = ir(-t * e),
          i = this.grip - r,
          a = this.gripV + i * t;
        ((this.grip = r + (i + a * e) * n), (this.gripV = (this.gripV - a * t * e) * n));
      }
      if (
        (r > 0.05 && (this.gl += (n - this.gl) * (this.grip < 0.15 ? 1 : J(0.03, e))), this.grip < 0.01)
      )
        return;
      let {
        rig: i,
        P: a,
        I: o
      } = this,
      s = ci,
        c = a.wp,
        l = a.wq,
        u = o.weapon_r,
        d = o.weapon_l,
        f = o.hand_l,
        p = this.gl * i.armLen,
        m = s;
      ((m[0] = m[1] = m[2] = 0),
        (m[4] = 0),
        (m[5] = 1),
        (m[6] = 0),
        sn(m, 0, l, u * 4, m, 4),
        (m[8] = m[9] = m[10] = 0),
        sn(m, 8, l, d * 4, m, 4));
      let h = m[0] * m[8] + m[1] * m[9] + m[2] * m[10],
        g = m[9] * m[2] - m[10] * m[1],
        _ = m[10] * m[0] - m[8] * m[2],
        v = m[8] * m[1] - m[9] * m[0],
        y = 1 + h,
        b = H(g, _, v, y);
      if (b < 1e-4) return;
      let x = this.grip;
      ((g *= x / b),
        (_ *= x / b),
        (v *= x / b),
        (y = rr(K(0, 1 - g * g - _ * _ - v * v))),
        (s[12] = g),
        (s[13] = _),
        (s[14] = v),
        (s[15] = y),
        V(s, 16, s, 12, l, f * 4));
      let S = 1 / H(s[16], s[17], s[18], s[19]);
      for (let e = 16; e < 20; e++) s[e] *= S;
      ((s[20] = s[21] = s[22] = 0), sn(s, 20, s, 16, i.off, d * 3));
      let C = c[u * 3] + m[0] * p - s[20],
        w = c[u * 3 + 1] + m[1] * p - s[21],
        T = c[u * 3 + 2] + m[2] * p - s[22],
        E = f * 3;
      (ct(
          i,
          a,
          i.limbs.arm_l,
          c[E] + (C - c[E]) * x,
          c[E + 1] + (w - c[E + 1]) * x,
          c[E + 2] + (T - c[E + 2]) * x,
          null,
          0,
          0.01,
        ),
        at(i, a, f, s[16], s[17], s[18], s[19]));
      for (let e of (this.handKids ??= ui(i, f))) it(i, a, e, e + 1);
      this.gripErr = H(
        c[d * 3] - (c[u * 3] + m[0] * p),
        c[d * 3 + 1] - (c[u * 3 + 1] + m[1] * p),
        c[d * 3 + 2] - (c[u * 3 + 2] + m[2] * p),
      );
    }
  },
  ui = (e, t) => {
    let n = new Set([t]),
      r = [];
    for (let i = t + 1; i < e.N; i++) n.has(e.parent[i]) && (n.add(i), r.push(i));
    return r;
  },
  di = [
    [`spine_01`, {
      l: 0.2,
      h: 0.35
    }],
    [`spine_02`, {
      l: 0.15,
      h: 0.4
    }],
    [`spine_03`, {
      l: 0.1,
      h: 0.45
    }],
    [`head`, {
      l: -0.35,
      h: -0.7
    }],
  ],
  ea = [
    [`spine_03`, 0.18, 0.12, 1],
    [`neck_01`, 0.32, 0.35, 0],
    [`head`, 0.5, 0.53, 0],
  ],
  ta = (e, t, n) => t + (e - t) * (0.3 + 0.7 * or(n / 0.6));

function na(e, t, n) {
  if (typeof t == `number`) return t;
  let r = t.length - 1,
    i = n / e.dur;
  i = e.loop ? i - Math.floor(i) : or(i);
  let a = i * r,
    o = G(r, a | 0),
    s = G(r, o + 1);
  return t[o] + (t[s] - t[o]) * (a - o);
}

function ra(e, t, n, r, i, a) {
  a < 0 && ((n = -n), (r = -r), (i = -i), (a = -a));
  let o = H(n, r, i),
    s = o > 1e-7 ? (2 * ar(o, a)) / o : 2;
  ((e[t] = n * s), (e[t + 1] = r * s), (e[t + 2] = i * s));
}

function ia(e, t, n, r) {
  let i = -n[r],
    a = -n[r + 1],
    o = -n[r + 2],
    s = n[r + 3],
    c = t[r],
    l = t[r + 1],
    u = t[r + 2],
    d = t[r + 3];
  ((e[0] = d * i + c * s + l * o - u * a),
    (e[1] = d * a - c * o + l * s + u * i),
    (e[2] = d * o + c * a - l * i + u * s),
    (e[3] = d * s - c * i - l * a - u * o));
}
var {
  sin: aa,
  cos: oa,
  sqrt: sa,
  exp: ca,
  max: la,
  min: ua
} = Math,
da = {
    cloth_f: [0, 1],
    robef_l: [0.3, 0.954],
    robef_r: [-0.3, 0.954],
    skirt_l: [1, 0],
    skirt_r: [-1, 0],
    robeb_l: [0.3, -0.954],
    robeb_r: [-0.3, -0.954],
    cloth_b: [0, -1],
  },
  eo = {
    takt: 14,
    demp: 1.8,
    luft: 2,
    vind: 0.35,
    treg: 0.15,
    tyngde: 10,
    fart: 0,
    kap: [`thigh`, `calf`],
    r: 0.016,
    brett: 0.82,
    rot: 0.1,
  },
  to = {
    robef: eo,
    robeb: eo,
    cloth: {
      takt: 10,
      demp: 0.9,
      luft: 1,
      vind: 0.5,
      treg: 0.15,
      rot: 0.1,
      fart: 0,
      tyngde: 7,
      kap: [`thigh`, `calf`],
      r: 0.012,
      brett: 0.87,
    },
    skirt: {
      takt: 11,
      demp: 0.9,
      luft: 1,
      vind: 0.4,
      treg: 0.15,
      rot: 0.1,
      fart: 0,
      tyngde: 7,
      kap: [`thigh`],
      r: 0.012,
      brett: 0.87,
    },
    cape: {
      takt: 6,
      demp: 0.9,
      luft: 1.5,
      vind: 0.6,
      treg: 0.2,
      rot: 0.3,
      fart: 8,
      tyngde: 2,
      kap: [`torso`, `thigh`, `calf`],
      r: 0.02,
      brett: 0.87,
    },
    hair: {
      takt: 15,
      demp: 1,
      luft: 1.5,
      vind: 0.5,
      treg: 0.08,
      rot: 0.8,
      fart: 7,
      tyngde: 3,
      kap: [`torso`, `neck`],
      r: 0.03,
      brett: 0.76,
    },
    braid: {
      takt: 10,
      demp: 0.85,
      luft: 1.5,
      vind: 0.5,
      treg: 0.12,
      rot: 0.4,
      fart: 8,
      tyngde: 3,
      kap: [`torso`],
      r: 0.03,
      brett: 0.76,
    },
  },
  no = [0.95, 0.78, 0.36],
  ro = [0.45, 0.72, 1],
  io = [0.4, 0.75],
  ao = {
    'orc-warrior': [1.22, 1.3],
    'orc-shaman': [1.02, 1.05],
    'undead-rogue': [0.78, 0.85],
    'gnome-mage': [0.62, 0.66],
    'human-paladin': [1.05, 1.1],
  },
  oo = class {
    constructor(e, t) {
      this.f = e;
      let {
        rig: n,
        I: r
      } = e,
      i = t.joints.pelvis[1],
        [a, o] = ao[e.klass] ?? [1, 1],
        s = t.radii ?? {};
      this.chains = [];
      for (let e of n.names) {
        let i = /^(cloth|skirt|robef|robeb|cape|hair|braid)(_[a-z])?_01$/.exec(e);
        if (!i) continue;
        let a = e.slice(0, -3),
          o = [];
        for (let e = 1; r[`${a}_0${e}`] !== void 0; e++) o.push(r[`${a}_0${e}`]);
        let s = o.map((e) => t.lens[n.names[e]]),
          c = o.length;
        this.chains.push({
          name: a,
          kind: r.robef_l_01 !== void 0 && /cloth|skirt/.test(i[1]) ? eo : to[i[1]],
          ut: da[a],
          n: new Float64Array(3),
          b: o,
          len: s,
          p: new Float64Array(c * 3),
          q: new Float64Array(c * 3),
          c: new Float64Array(c * 3),
          d: new Float64Array(c * 3),
          a: new Float64Array(3),
          ok: !1,
        });
      }
      let c = (e, t, n, i) => ({
        tag: e,
        a: r[t] * 3,
        b: r[n] * 3,
        r: i
      });
      this.caps = [];
      for (let e of [`l`, `r`])
        this.caps.push(
          c(`thigh`, `thigh_` + e, `calf_` + e, s.thigh ?? 0.108 * a * i),
          c(`calf`, `calf_` + e, `foot_` + e, s.calf ?? 0.09 * a * i),
        );
      (s.rygg && this.caps.push(c(`rygg`, `spine_01`, `neck_01`, s.rygg)),
        this.caps.push(
          c(`torso`, `spine_01`, `neck_01`, s.torso ?? 0.15 * o * i),
          c(`neck`, `neck_01`, `head`, s.neck ?? 0.08 * a * i),
        ));
      for (let e of this.caps) e.z = e.tag === `torso` || e.tag === `rygg` ? 0.8 : 1;
      ((this.pauldrons = [`l`, `r`]
          .map((e) => ({
            i: r[`pauldron_` + e],
            u: r[`upperarm_` + e],
            c: r[`clavicle_` + e],
            v: new Float64Array(6),
          }))
          .filter((e) => e.i !== void 0)),
        (this.capOf = new Map()));
      for (let e of this.chains)
        this.capOf.set(
          e,
          this.caps.filter(
            (t) => e.kind.kap.includes(t.tag) || (t.tag === `rygg` && e.kind === to.hair),
          ),
        );
      ((this.hp = 1 / 120),
        (this.t = 0),
        (this.U = new Float64Array(3)),
        (this.robe = this.chains.some((e) => e.kind === eo)),
        (this.G = new Float64Array(5)),
        (this.V = new Float64Array(3)),
        (this.har = !1),
        (this.luft = 0.055 * i));
    }
    reset() {
      for (let e of this.chains) e.ok = !1;
      this.har = !1;
    }
    legs(e, t) {
      let n = (this.sph ??= new Float64Array(40)),
        r = 0,
        i = this.f.I.pelvis * 4,
        a = t[i],
        o = t[i + 1],
        s = t[i + 2],
        c = t[i + 3],
        l = 1 - 2 * (a * a + s * s),
        u = l > 0.75 ? 1 : l < 0.35 ? 0 : (l - 0.35) / 0.4,
        d = this.U,
        f = 2 * (a * o - c * s) * (1 - u),
        p = l + (1 - l) * u,
        m = 2 * (o * s + c * a) * (1 - u),
        h = 1 / (H(f, p, m) || 1);
      ((f *= h), (p *= h), (m *= h), (d[0] = f), (d[1] = p), (d[2] = m));
      let g = 2 * (a * s + c * o),
        _ = 2 * (o * s - c * a),
        v = 1 - 2 * (a * a + o * o),
        y = g * f + _ * p + v * m;
      ((g -= f * y),
        (_ -= p * y),
        (v -= m * y),
        (h = 1 / (H(g, _, v) || 1)),
        (g *= h),
        (_ *= h),
        (v *= h));
      let b = p * v - m * _,
        x = m * g - f * v,
        S = f * _ - p * g;
      for (let e of this.chains)
        if (e.ut) {
          let t = e.ut[0],
            n = e.ut[1];
          ((e.n[0] = t * b + n * g), (e.n[1] = t * x + n * _), (e.n[2] = t * S + n * v));
        }
      for (let t of this.caps) {
        if (t.tag !== `thigh` && t.tag !== `calf`) continue;
        let i = t.tag === `thigh`;
        for (let a of i ? ro : io) {
          for (let i = 0; i < 3; i++) n[r + i] = e[t.a + i] + (e[t.b + i] - e[t.a + i]) * a;
          ((n[r + 3] = t.r * (a > 0.9 && !i ? 0.7 : 1)), (r += 4));
        }
      }
      this.ns = r;
    }
    knee(e) {
      let t = this.sph,
        n = this.U,
        r = X[0],
        i = X[1],
        a = X[2],
        o = 0;
      for (let s = 0; s < this.ns; s += 4) {
        let c = t[s + 3] + this.luft,
          l = r - t[s],
          u = i - t[s + 1],
          d = a - t[s + 2],
          f = l * n[0] + u * n[1] + d * n[2];
        if (f >= c || f <= -c) continue;
        let p = l * e[0] + u * e[1] + d * e[2],
          m = l * l + u * u + d * d - f * f - p * p,
          h = sa(c * c - f * f) - 0.75 * la(0, (m > 0 ? sa(m) : 0) - 0.45 * c) - p;
        h > o && (o = h);
      }
      X[3] = ua(o, 0.25);
    }
    update(e, t) {
      let {
        f: n
      } = this, {
        rig: r,
        P: i
      } = n,
      a = i.wp,
        o = i.wq, {
          x: s,
          y: c,
          z: l,
          sn: u,
          cs: d
        } = n;
      if (t)
        for (let e of this.chains)
          for (let n = 0; n < e.p.length; n += 3)
            for (let r of [e.p, e.q])((r[n] += t[0]), (r[n + 1] += t[1]), (r[n + 2] += t[2]));
      let f = this.G;
      t && ((f[0] += t[0]), (f[1] += t[1]), (f[2] += t[2]));
      let p = f[3] * d - f[4] * u,
        m = f[4] * d + f[3] * u,
        h = this.har ? Math.atan2(-p, m) : 0;
      if (this.har)
        for (let e of this.chains) {
          if (!e.ok) continue;
          let t = 1 - e.kind.treg,
            n = h * t,
            r = oa(n),
            i = aa(n),
            a = (s - f[0]) * t,
            o = (c - f[1]) * t,
            u = (l - f[2]) * t;
          for (let t = 0; t < 3; t++) {
            let n = t === 0 ? e.p : t === 1 ? e.q : e.a;
            for (let e = 0; e < n.length; e += 3) {
              let t = n[e] - f[0],
                s = n[e + 2] - f[2];
              ((n[e] = f[0] + a + t * r + s * i),
                (n[e + 1] += o),
                (n[e + 2] = f[2] + u + s * r - t * i));
            }
          }
        }
      let g = this.V;
      if (e > 0) {
        let t = this.har ? 1 - ca(-6 * e) : 0,
          n = 1 / e;
        for (let e = 0; e < 3; e++) {
          let r = ((e === 0 ? s : e === 1 ? c : l) - f[e]) * n;
          g[e] += (la(-12, ua(12, r)) - g[e]) * t;
        }
      }
      let _ = g[0] * d - g[2] * u,
        v = g[1],
        y = g[0] * u + g[2] * d;
      ((f[0] = s),
        (f[1] = c),
        (f[2] = l),
        (f[3] = u),
        (f[4] = d),
        (this.har = !0),
        this.robe && this.legs(a, o),
        (this.t += e));
      let b = e <= 0 ? 0 : ua(4, Math.ceil(e * 110)),
        x = b ? ua(e, 0.05) / b : 0,
        S = x / (this.hp || x || 1);
      for (let e of this.chains) {
        let {
          b: t,
          len: n,
          p: i,
          q: f,
          c: p,
          d: m,
          a: h,
          kind: g
        } = e,
        C = t.length,
          w = r.parent[t[0]],
          T = this.capOf.get(e),
          E = r.off,
          D = t[0] * 3;
        ((Y[0] = a[w * 3]), (Y[1] = a[w * 3 + 1]), (Y[2] = a[w * 3 + 2]), sn(Y, 0, o, w * 4, E, D));
        let O = Y[0],
          k = Y[1],
          A = Y[2];
        if (!e.ok) {
          let a = O,
            p = k,
            m = A,
            g = w * 4,
            _ = o;
          for (let e = 0; e < C; e++) {
            V(Y, 8, _, g, r.rest, t[e] * 4);
            for (let t = 0; t < 4; t++) Y[16 + e * 4 + t] = Y[8 + t];
            ((_ = Y),
              (g = 16 + e * 4),
              (a += 2 * (Y[8] * Y[9] - Y[11] * Y[10]) * n[e]),
              (p += (1 - 2 * (Y[8] ** 2 + Y[10] ** 2)) * n[e]),
              (m += 2 * (Y[9] * Y[10] + Y[11] * Y[8]) * n[e]));
            let o = s + a * d + m * u,
              h = l + m * d - a * u;
            ((i[e * 3] = f[e * 3] = o),
              (i[e * 3 + 1] = f[e * 3 + 1] = c + p),
              (i[e * 3 + 2] = f[e * 3 + 2] = h));
          }
          ((h[0] = s + O * d + A * u), (h[1] = c + k), (h[2] = l + A * d - O * u), (e.ok = !0));
        }
        for (let e = 0; e < C; e++) {
          let t = e * 3,
            n = i[t] - s,
            r = i[t + 2] - l;
          ((p[t] = n * d - r * u),
            (p[t + 1] = i[t + 1] - c),
            (p[t + 2] = n * u + r * d),
            (n = f[t] - s),
            (r = f[t + 2] - l),
            (m[t] = n * d - r * u),
            (m[t + 1] = f[t + 1] - c),
            (m[t + 2] = n * u + r * d));
        }
        let j = (h[0] - s) * d - (h[2] - l) * u,
          M = h[1] - c,
          N = (h[0] - s) * u + (h[2] - l) * d,
          P = ca(-2 * g.demp * g.takt * x),
          F = ca(-g.luft * x),
          ee = g.takt * g.takt * x * x,
          I = b ? (O - j) / b : 0,
          L = b ? (k - M) / b : 0,
          R = b ? (A - N) / b : 0,
          te = 0.5 * aa(this.t * 1.7 + s * 0.3) + 0.35 * aa(this.t * 2.9 + l * 0.4 + 1);
        for (let i = 1; i <= b; i++) {
          let s = i / b,
            l = j + (O - j) * s,
            f = M + (k - M) * s,
            h = N + (A - N) * s,
            E = o,
            D = w * 4,
            z = i === 1 ? S : 1,
            ne = l - I,
            re = f - L,
            ie = h - R,
            B = g.fart * x;
          for (let i = 0; i < C; i++) {
            let o = i * 3,
              s = n[i];
            V(Y, 8, E, D, r.rest, t[i] * 4);
            let b = 2 * (Y[8] * Y[9] - Y[11] * Y[10]),
              S = 1 - 2 * (Y[8] ** 2 + Y[10] ** 2),
              C = 2 * (Y[9] * Y[10] + Y[11] * Y[8]),
              w = p[o] + (I + ((p[o] - m[o]) * z - I) * P) * F,
              O = p[o + 1] + (L + ((p[o + 1] - m[o + 1]) * z - L) * P) * F - g.tyngde * x * x,
              k = p[o + 2] + (R + ((p[o + 2] - m[o + 2]) * z - R) * P) * F;
            ((w += (te * d - _ * g.vind) * x * x),
              (O -= v * g.vind * x * x),
              (k += (te * u - y * g.vind) * x * x),
              (m[o] = p[o]),
              (m[o + 1] = p[o + 1]),
              (m[o + 2] = p[o + 2]));
            let A = 0,
              j = 0,
              M = 0;
            ((w += (l + b * s - w) * ee), (O += (f + S * s - O) * ee), (k += (h + C * s - k) * ee));
            for (let t = 0; t < 2; t++) {
              if (((X[0] = w), (X[1] = O), (X[2] = k), g === eo)) {
                let t = e.n;
                this.knee(t);
                let n = ua(X[3], la(0, (l - w) * t[0] + (f - O) * t[1] + (h - k) * t[2] + no[i] * s));
                ((w += t[0] * n),
                  (O += t[1] * n),
                  (k += t[2] * n),
                  (A += t[0] * n),
                  (j += t[1] * n),
                  (M += t[2] * n));
              } else {
                for (let e = 0; e < T.length; e++) so(T[e], a, g.r);
                ((A += X[0] - w), (j += X[1] - O), (M += X[2] - k), (w = X[0]), (O = X[1]), (k = X[2]));
              }
              let t = w - l,
                n = O - f,
                r = k - h,
                o = 1 / (H(t, n, r) || 1);
              ((t *= o), (n *= o), (r *= o));
              let c = t * b + n * S + r * C,
                u = i ? g.brett : g.rot;
              if (c < u) {
                let e = t - b * c,
                  i = n - S * c,
                  a = r - C * c,
                  o = sa(1 - u * u) / (H(e, i, a) || 1);
                ((t = b * u + e * o), (n = S * u + i * o), (r = C * u + a * o));
              }
              ((w = l + t * s), (O = f + n * s), (k = h + r * s));
            }
            if (B > 0) {
              let e = p[o] - ne,
                t = p[o + 1] - re,
                n = p[o + 2] - ie,
                r = w - l - e,
                i = O - f - t,
                a = k - h - n,
                c = H(r, i, a),
                u = B * s;
              if (((ne = p[o]), (re = p[o + 1]), (ie = p[o + 2]), c > u)) {
                let o = u / c;
                ((w = l + e + r * o), (O = f + t + i * o), (k = h + n + a * o));
                let d = s / (H(w - l, O - f, k - h) || 1);
                ((w = l + (w - l) * d), (O = f + (O - f) * d), (k = h + (k - h) * d));
              }
            }
            (O + c < 0.02 && (O = 0.02 - c),
              (p[o] = w),
              (p[o + 1] = O),
              (p[o + 2] = k),
              (m[o] += A * 0.9),
              (m[o + 1] += j * 0.9),
              (m[o + 2] += M * 0.9),
              (Z[0] = b),
              (Z[1] = S),
              (Z[2] = C),
              (Z[3] = w - l),
              (Z[4] = O - f),
              (Z[5] = k - h),
              co(Y, 16 + i * 4, Y, 8),
              (E = Y),
              (D = 16 + i * 4),
              (l = w),
              (f = O),
              (h = k));
          }
        }
        if (!b) {
          let e = O,
            n = k,
            i = A,
            a = o,
            s = w * 4;
          for (let o = 0; o < C; o++) {
            let c = o * 3;
            (V(Y, 8, a, s, r.rest, t[o] * 4),
              (Z[0] = 2 * (Y[8] * Y[9] - Y[11] * Y[10])),
              (Z[1] = 1 - 2 * (Y[8] ** 2 + Y[10] ** 2)),
              (Z[2] = 2 * (Y[9] * Y[10] + Y[11] * Y[8])),
              (Z[3] = p[c] - e),
              (Z[4] = p[c + 1] - n),
              (Z[5] = p[c + 2] - i),
              co(Y, 16 + o * 4, Y, 8),
              (a = Y),
              (s = 16 + o * 4),
              (e = p[c]),
              (n = p[c + 1]),
              (i = p[c + 2]));
          }
        }
        let z = O,
          ne = k,
          re = A;
        for (let e = 0; e < C; e++) {
          let n = e * 3,
            r = t[e];
          ((a[r * 3] = z), (a[r * 3 + 1] = ne), (a[r * 3 + 2] = re));
          for (let t = 0; t < 4; t++) o[r * 4 + t] = Y[16 + e * 4 + t];
          ((z = p[n]), (ne = p[n + 1]), (re = p[n + 2]));
          let h = s + z * d + re * u,
            g = l + re * d - z * u;
          ((i[n] = h), (i[n + 1] = ne + c), (i[n + 2] = g));
          let _ = m[n],
            v = m[n + 2];
          ((f[n] = s + _ * d + v * u), (f[n + 1] = m[n + 1] + c), (f[n + 2] = l + v * d - _ * u));
        }
        ((h[0] = s + O * d + A * u), (h[1] = c + k), (h[2] = l + A * d - O * u));
      }
      x && (this.hp = x);
      for (let e of this.pauldrons) {
        V(Y, 0, o, e.c * 4, r.rest, e.u * 4);
        let t = o,
          n = e.u * 4,
          i = 2 * (Y[0] * Y[1] - Y[3] * Y[2]),
          a = 1 - 2 * (Y[0] ** 2 + Y[2] ** 2),
          s = 2 * (Y[1] * Y[2] + Y[3] * Y[0]),
          c = e.v,
          l = 2 * (t[n] * t[n + 1] - t[n + 3] * t[n + 2]),
          u = 1 - 2 * (t[n] ** 2 + t[n + 2] ** 2),
          d = 2 * (t[n + 1] * t[n + 2] + t[n + 3] * t[n]),
          f = i + (l - i) * 0.45,
          p = a + la(-0.1, u - a) * 0.45,
          m = s + (d - s) * 0.25;
        e.on || ((e.on = !0), (c[0] = f), (c[1] = p), (c[2] = m));
        for (let e = 0; e < b; e++)
          for (let e = 0; e < 3; e++) {
            let t = e === 0 ? f : e === 1 ? p : m;
            ((c[3 + e] += ((t - c[e]) * 480 - c[3 + e] * 42) * x), (c[e] += c[3 + e] * x));
          }
        for (let t = 0; t < 4; t++) Y[8 + t] = o[e.i * 4 + t];
        ((Z[0] = i),
          (Z[1] = a),
          (Z[2] = s),
          (Z[3] = c[0]),
          (Z[4] = c[1]),
          (Z[5] = c[2]),
          co(Y, 12, Y, 8));
        for (let t = 0; t < 4; t++) o[e.i * 4 + t] = Y[12 + t];
      }
    }
  },
  Y = new Float64Array(64),
  X = new Float64Array(4),
  Z = new Float64Array(6);

function so(e, t, n) {
  let r = t[e.a],
    i = t[e.a + 1],
    a = t[e.a + 2],
    o = t[e.b] - r,
    s = t[e.b + 1] - i,
    c = t[e.b + 2] - a,
    l = X[0],
    u = X[1],
    d = X[2],
    f = ((l - r) * o + (u - i) * s + (d - a) * c) / (o * o + s * s + c * c);
  f = f < 0 ? 0 : f > 1 ? 1 : f;
  let p = l - r - o * f,
    m = u - i - s * f,
    h = (d - a - c * f) / e.z,
    g = sa(p * p + m * m + h * h) || 1e-6,
    _ = e.r + n;
  if (g < _) {
    let t = (_ - g) / g;
    ((X[0] += p * t), (X[1] += m * t), (X[2] += h * t * e.z));
  }
}

function co(e, t, n, r) {
  let i = Z[0],
    a = Z[1],
    o = Z[2],
    s = Z[3],
    c = Z[4],
    l = Z[5],
    u = 1 / (H(s, c, l) || 1),
    d = 1 / (H(i, a, o) || 1);
  ((s *= u), (c *= u), (l *= u), (i *= d), (a *= d), (o *= d));
  let f = a * l - o * c,
    p = o * s - i * l,
    m = i * c - a * s,
    h = 1 + i * s + a * c + o * l,
    g = H(f, p, m, h);
  if (g < 1e-6) {
    ((e[t] = n[r]), (e[t + 1] = n[r + 1]), (e[t + 2] = n[r + 2]), (e[t + 3] = n[r + 3]));
    return;
  }
  ((f /= g), (p /= g), (m /= g), (h /= g));
  let _ = n[r],
    v = n[r + 1],
    y = n[r + 2],
    b = n[r + 3];
  ((e[t] = h * _ + f * b + p * y - m * v),
    (e[t + 1] = h * v - f * y + p * b + m * _),
    (e[t + 2] = h * y + f * v - p * _ + m * b),
    (e[t + 3] = h * b - f * _ - p * v - m * y));
}
var lo = new Map(),
  uo = () =>
  new Promise((e) => {
    let t = new MessageChannel();
    ((t.port1.onmessage = () => {
        (t.port1.close(), e());
      }),
      t.port2.postMessage(0));
  }),
  es = [
    [20, {}],
    [40, {
      v: [0, 7]
    }],
    [24, {
      v: [7, 0]
    }],
    [16, {
      v: [0, -4.5]
    }],
    [16, {
      v: [0, 7],
      y: 1
    }],
    [16, {
      stunned: !0
    }],
    [16, {
      v: [0, 7],
      feared: !0
    }],
    [20, {
      v: [0, 5],
      stealth: !0
    }],
    [24, {
      v: [0, 7],
      window: `avvaepning`
    }],
    [16, {
      window: `avvaepning`
    }],
    [16, {
      knock: !0,
      y: 0.5
    }],
    [24, {
      dead: !0
    }],
  ];

function ts(e, t, n) {
  return (
    lo.has(e) ||
    lo.set(
      e,
      (async () => {
        let r = new li(e, t, n),
          i = new oo(r, t),
          a = Object.keys(n.clips)
          .filter((t) => t.startsWith(e + `/`))
          .map((t) => t.slice(e.length + 1)),
          o = {
            x: 0,
            y: 0,
            z: 0,
            yaw: 0,
            grounded: !0
          },
          s = {
            x: 2,
            y: 1.6,
            z: 9
          },
          c = 1 / 60,
          l = 0,
          u = performance.now();
        for (let [e, t] of es) {
          (Object.assign(o, {
              stunned: !!t.stunned,
              feared: !!t.feared,
              stealth: !!t.stealth,
              dead: !!t.dead,
              window: t.window ?? null,
              y: t.y ?? 0,
              grounded: !t.y,
            }),
            t.knock && (r.knock = {
              t: 0,
              dur: 0.5,
              landed: !1
            }));
          for (let n = 0; n < e; n++, l++)
            (t.v && ((o.x += t.v[0] * c), (o.z += t.v[1] * c), (o.yaw = Math.sin(l * 0.05) * 0.2)),
              l % 6 == 3 && !t.dead && r.play(a[(l * 7) % a.length], {
                hitIn: 0.1,
                prio: 3
              }),
              l % 25 == 9 && r.impulse(1, 0.5),
              r.update(c, o, s),
              i.update(c, r.jumped),
              performance.now() - u > 4 && (await uo(), (u = performance.now())));
        }
      })().catch((e) => {
        console.warn(`Oppvarming av figuren ble hoppet over`, e);
      }),
    ),
    lo.get(e)
  );
}
var ns = {
    'orc-warrior': {
      skin: 8032042,
      cloth: 3812130,
      main: 0x9c2a1c,
      metal: 0x9a9a9c,
      hair: 1840920,
      boot: 4863014,
      bulk: 1.22,
      chest: 1.3,
      head: 0.125,
    },
    'orc-shaman': {
      skin: 8361518,
      cloth: 4868684,
      main: 8008996,
      metal: 0xb08a52,
      hair: 2365980,
      boot: 5257258,
      bulk: 1.02,
      chest: 1.05,
      head: 0.115,
    },
    'undead-rogue': {
      skin: 9410733,
      cloth: 2761264,
      main: 5579839,
      metal: 0xa08048,
      hair: 0xb9b4b0,
      boot: 3352107,
      bulk: 0.78,
      chest: 0.85,
      head: 0.105,
    },
    'gnome-mage': {
      skin: 0xd99a7c,
      cloth: 3680350,
      main: 2438824,
      metal: 0xd9a531,
      hair: 0xe2600f,
      boot: 4994608,
      bulk: 0.62,
      chest: 0.66,
      head: 0.17,
    },
    'human-paladin': {
      skin: 0xd0926c,
      cloth: 5591130,
      main: 2308256,
      metal: 0xc4c6d2,
      hair: 0xc9962f,
      boot: 0x9fa2b2,
      bulk: 1.05,
      chest: 1.1,
      head: 0.11,
    },
  },
  rs = (e) => new n(...e);

function is(e, t) {
  let n = new _(t),
    r = e.attributes.position.count,
    i = new Float32Array(r * 3);
  for (let e = 0; e < r; e++) i.set([n.r, n.g, n.b], e * 3);
  return (e.setAttribute(`color`, new E(i, 3)), e.deleteAttribute(`uv`), e.index ? e.toNonIndexed() : e);
}

function Q(e, t, r, i, a = 1, o = 1) {
  let s = rs(e),
    c = rs(t),
    l = s.distanceTo(c),
    u = [];
  for (let e = 0; e <= 7; e++) {
    let t = ((e / 7) * Math.PI) / 2;
    u.push(new f(Math.sin(t) * r, -Math.cos(t) * r));
  }
  for (let e = 0; e <= 7; e++) {
    let t = ((e / 7) * Math.PI) / 2;
    u.push(new f(Math.cos(t) * i, l + Math.sin(t) * i));
  }
  let d = new w(u, 14);
  return (
    d.scale(a, 1, o),
    d.applyQuaternion(new I().setFromUnitVectors(new n(0, 1, 0), c.clone().sub(s).normalize())),
    d.translate(s.x, s.y, s.z),
    d
  );
}
var as = (e, t, n = [1, 1, 1]) => {
    let r = new b(t, 18, 12);
    return (r.scale(...n), r.translate(...e), r);
  },
  os = (e, t, n = [0, 0, 0]) => {
    let r = new F(...t, 1, 1, 1);
    return (r.rotateX(n[0]), r.rotateY(n[1]), r.rotateZ(n[2]), r.translate(...e), r);
  };

function ss(e, t = 1) {
  let n = [],
    r = (e, t) => n.push(is(e, t)),
    i = (e, t, n, i) => {
      let a = new y(n, n, t - e, 10);
      (a.translate(0, (e + t) / 2, 0), r(a, i));
    };
  if (e === `axe`) {
    (i(-0.35, 1.25, 0.032, 5910306), i(-0.4, -0.33, 0.05, 0x9a9a9c), i(0.82, 1.18, 0.05, 0x9a9a9c));
    let e = new m();
    (e.moveTo(0.03, 0.86),
      e.lineTo(0.2, 0.82),
      e.quadraticCurveTo(0.36, 0.7, 0.42, 0.55),
      e.quadraticCurveTo(0.62, 1, 0.4, 1.46),
      e.quadraticCurveTo(0.32, 1.25, 0.2, 1.17),
      e.lineTo(0.03, 1.14));
    let t = new ee(e, {
      depth: 0.03,
      bevelEnabled: !1
    });
    (t.translate(0, 0, -0.015), t.rotateY(-Math.PI / 2), r(t, 0xb9b9bd));
    let n = new ce(0.05, 0.2, 6);
    (n.rotateX(-Math.PI / 2), n.translate(0, 1, -0.13), r(n, 0x9a9a9c));
  }
  if (e === `dagger`) {
    (i(-0.09, 0.09, 0.017, 3810352), r(os([0, 0.1, 0], [0.035, 0.03, 0.12]), 0xb98a35));
    let e = new m();
    (e.moveTo(-0.03, 0.11),
      e.lineTo(0.035, 0.11),
      e.quadraticCurveTo(0.08, 0.3, 0.14, 0.52),
      e.quadraticCurveTo(-0.01, 0.36, -0.03, 0.11));
    let t = new ee(e, {
      depth: 0.012,
      bevelEnabled: !1
    });
    (t.translate(0, 0, -0.006), t.rotateY(-Math.PI / 2), r(t, 0xc9c6cc));
  }
  if (
    (e === `mace` &&
      (i(-0.2, 0.62, 0.028, 5977378),
        i(0.5, 0.92, 0.12, 0x9a6638),
        r(new O(0.11).translate(0, 1, 0), 3525056),
        r(os([0, 0.72, 0.17], [0.05, 0.2, 0.16]), 8008996)),
      e === `hammer` &&
      (i(-0.17, 0.62, 0.028, 2569594),
        r(os([0, 0.72, 0], [0.22, 0.24, 0.42]), 0xb9bcc8),
        r(os([0, 0.72, 0.2], [0.24, 0.26, 0.05]), 0xd9a531),
        r(os([0, 0.72, -0.2], [0.24, 0.26, 0.05]), 0xd9a531)),
      e === `staff`)
  ) {
    (i(-0.42, 0.52, 0.022, 4863536), i(0.44, 0.56, 0.05, 0xd9a531));
    let e = new O(0.1);
    (e.scale(0.8, 1.35, 0.8), e.translate(0, 0.7, 0), r(e, 4892927));
  }
  if (e === `shield`) {
    let e = new m();
    (e.moveTo(0, 0.42),
      e.lineTo(0.29, 0.31),
      e.lineTo(0.27, -0.12),
      e.lineTo(0, -0.52),
      e.lineTo(-0.27, -0.12),
      e.lineTo(-0.29, 0.31));
    let t = new ee(e, {
      depth: 0.04,
      bevelEnabled: !0,
      bevelSize: 0.02,
      bevelThickness: 0.015,
      bevelSegments: 2,
    });
    (t.translate(0, 0, 0.06), r(t, 2308256));
    let n = new ee(e, {
      depth: 0.02,
      bevelEnabled: !1
    });
    (n.scale(0.55, 0.55, 1), n.translate(0, 0, 0.11), r(n, 0xd9a531));
  }
  let a = re(n);
  return (a.scale(t, t, t), a);
}
var cs = {
    'gnome-mage': 0.68
  },
  ls = {
    'orc-warrior': {
      r: `axe`
    },
    'orc-shaman': {
      r: `mace`
    },
    'undead-rogue': {
      r: `dagger`,
      l: `dagger`
    },
    'gnome-mage': {
      r: `staff`
    },
    'human-paladin': {
      r: `hammer`,
      l: `shield`
    },
  };

function us(e, t, r) {
  let a = ns[e],
    c = t.joints,
    l = Object.fromEntries(t.nodes.map((e, t) => [e.name, t])),
    u = c.pelvis[1],
    d = a.bulk,
    f = [],
    p = (e, t, n, r) => {
      e = is(e, t);
      let i = e.attributes.position.count,
        a = new Uint16Array(i * 4),
        o = new Float32Array(i * 4);
      for (let t = 0; t < i; t++)
        if (r) {
          let [n, i, s] = r(
            e.attributes.position.getX(t),
            e.attributes.position.getY(t),
            e.attributes.position.getZ(t),
          );
          ((a[t * 4] = l[n]), (a[t * 4 + 1] = l[i]), (o[t * 4] = 1 - s), (o[t * 4 + 1] = s));
        } else((a[t * 4] = l[n]), (o[t * 4] = 1));
      (e.setAttribute(`skinIndex`, new E(a, 4)), e.setAttribute(`skinWeight`, new E(o, 4)), f.push(e));
    },
    m = (e, t, n) => e.map((e, r) => e + (t[r] - e) * n);
  (p(
      Q(m(c.pelvis, c.spine_01, -0.3), c.spine_01, 0.17 * d * u, 0.165 * d * u, 1, 0.75),
      a.cloth,
      `pelvis`,
    ),
    p(os([0, c.spine_01[1] - 0.02 * u, 0], [0.42 * d * u, 0.1 * u, 0.33 * d * u]), a.metal, `pelvis`),
    p(Q(c.spine_01, c.spine_02, 0.16 * d * u, 0.165 * d * u, 1, 0.75), a.main, `spine_01`),
    p(Q(c.spine_02, c.spine_03, 0.165 * d * u, 0.19 * a.chest * u, 1, 0.75), a.main, `spine_02`),
    p(
      Q(c.spine_03, m(c.spine_03, c.neck_01, 0.75), 0.2 * a.chest * u, 0.17 * a.chest * u, 1.12, 0.78),
      a.main,
      `spine_03`,
    ),
    p(
      os([0, c.spine_03[1] + 0.03 * u, 0.15 * a.chest * u], [0.16 * u, 0.2 * u, 0.04 * u]),
      a.metal,
      `spine_03`,
    ),
    p(Q(m(c.spine_03, c.neck_01, 0.8), c.head, 0.085 * d * u, 0.075 * d * u), a.skin, `neck_01`));
  let h = c.head_top[1] - c.head[1],
    g = [0, c.head[1] + h * 0.5, 0.02 * u];
  (p(as(g, h * 0.56, [0.82, 1, 0.92]), a.skin, `head`),
    p(as([0, g[1] - h * 0.05, g[2] + h * 0.52], h * 0.13, [0.8, 1, 1]), a.skin, `head`),
    p(as([0, g[1] + h * 0.12, g[2] - h * 0.12], h * 0.57, [0.86, 0.95, 0.95]), a.hair, `head`),
    p(as([h * 0.17, g[1] + h * 0.08, g[2] + h * 0.46], h * 0.07), 0xffd040, `head`),
    p(as([-h * 0.17, g[1] + h * 0.08, g[2] + h * 0.46], h * 0.07), 0xffd040, `head`));
  for (let e of [`l`, `r`]) {
    let t = (t) => c[`${t}_${e}`],
      n = e === `l` ? 1 : -1;
    (p(
        Q(m(c.spine_03, t(`upperarm`), 0.45), t(`upperarm`), 0.1 * d * u, 0.09 * d * u),
        a.cloth,
        `clavicle_` + e,
      ),
      p(Q(t(`upperarm`), t(`lowerarm`), 0.085 * d * u, 0.07 * d * u), a.skin, `upperarm_` + e),
      p(Q(t(`lowerarm`), t(`hand`), 0.068 * d * u, 0.05 * d * u), a.skin, `lowerarm_` + e),
      p(
        Q(
          m(t(`lowerarm`), t(`hand`), 0.25),
          m(t(`lowerarm`), t(`hand`), 0.88),
          0.088 * d * u,
          0.075 * d * u,
        ),
        a.metal,
        `lowerarm_` + e,
      ));
    let r = c.upperarm_l[0] * 0.62;
    (p(
        as([t(`upperarm`)[0] + n * 0.03 * u, t(`upperarm`)[1] + 0.05 * u, 0], r, [1.05, 0.72, 0.95]),
        a.main,
        `pauldron_` + e,
      ),
      p(
        Q(
          [t(`upperarm`)[0], t(`upperarm`)[1] + r * 0.5, 0],
          [t(`upperarm`)[0] + n * 0.06 * u, t(`upperarm`)[1] + r * 1.25, 0],
          0.035 * u,
          0.006 * u,
        ),
        a.metal,
        `pauldron_` + e,
      ));
    let i = rs(t(`middle_tip`)).distanceTo(rs(t(`hand`)));
    p(Q(t(`hand`), m(t(`hand`), t(`middle_01`), 0.85), i * 0.2, i * 0.25, 1, 1), a.skin, `hand_` + e);
    for (let [n, r] of [
        [`index`, 0.095],
        [`middle`, 0.13],
        [`thumb`, 0.095],
      ])
      for (let o = 1; o <= 3; o++) {
        let s = t(`${n}_0${o}`),
          c = t(o < 3 ? `${n}_0${o + 1}` : `${n}_tip`);
        if (n === `middle`)
          for (let t of [0.09, -0.09, -0.24])
            p(
              Q([s[0], s[1], s[2] + t * i], [c[0], c[1], c[2] + t * i], i * 0.085, i * 0.08),
              a.skin,
              `middle_0${o}_${e}`,
            );
        else p(Q(s, c, i * r, i * r * 0.9), a.skin, `${n}_0${o}_${e}`);
      }
      (p(Q(t(`thigh`), t(`calf`), 0.115 * d * u, 0.085 * d * u), a.cloth, `thigh_` + e),
        p(Q(t(`calf`), t(`foot`), 0.08 * d * u, 0.07 * d * u), a.boot, `calf_` + e),
        p(
          Q(m(t(`calf`), t(`foot`), 0.05), m(t(`calf`), t(`foot`), 0.75), 0.1 * d * u, 0.088 * d * u),
          a.main,
          `calf_` + e,
        ),
        p(
          as(
            t(`calf`).map((e, t) => e + (t === 2 ? 0.055 * d * u : 0)),
            0.065 * d * u,
          ),
          a.metal,
          `calf_` + e,
        ));
    let o = 0.12 * d * u,
      s = t(`foot`),
      l = t(`ball`),
      f = t(`toe`),
      h = s[1];
    (p(
        os([s[0], h * 0.45, (s[2] - 0.07 * u + l[2]) / 2], [o, h * 0.9, l[2] - s[2] + 0.07 * u]),
        a.boot,
        `foot_` + e,
      ),
      p(
        Q(
          [l[0], h * 0.4, l[2] - 0.01],
          [f[0], h * 0.32, f[2] - h * 0.1],
          h * 0.4,
          h * 0.32,
          (o / h) * 1.25,
          1,
        ),
        a.boot,
        `ball_` + e,
      ));
  }
  for (let [e, r, i, o] of [
      [`cloth_f`, 0.13, 0.1, a.main],
      [`cloth_b`, 0.13, 0.1, a.main],
      [`skirt_l`, 0.12, 0.16, a.main],
      [`skirt_r`, 0.12, 0.16, a.main],
      [`cape`, 0.16, 0.26, a.cloth],
      [`hair`, 0.06, 0.02, a.hair],
      [`braid_l`, 0.035, 0.03, a.hair],
      [`braid_r`, 0.035, 0.03, a.hair],
    ]) {
    let a = [];
    for (let t = 1; l[`${e}_0${t}`] !== void 0; t++) a.push(`${e}_0${t}`);
    if (!a.length) continue;
    let s = a.map((e) => ds(t, l, e).p),
      c = ds(t, l, a.at(-1));
    s.push(new n(0, t.lens[a.at(-1)], 0).applyQuaternion(c.q).add(c.p));
    let p = s.length - 1,
      m = e.startsWith(`skirt`),
      h = /hair|braid/.test(e),
      g = p * 4,
      _ = new F(1, 1, 1, 3, g, 1),
      v = _.attributes.position,
      y = new Float32Array(v.count);
    for (let e = 0; e < v.count; e++) {
      let t = 0.5 - v.getY(e),
        n = Math.min(p - 1e-4, t * p),
        a = Math.floor(n),
        o = n - a,
        c = s[a].clone().lerp(s[a + 1], o),
        l = (r + (i - r) * t) * u * (h ? 1 : d),
        f = h ? l : 0.018 * u;
      y[e] = t;
      let g = v.getX(e) * l * (h ? 1.6 : 1.5),
        _ = v.getZ(e) * f * (h ? 1.6 : 1);
      m
        ?
        v.setXYZ(e, c.x + _, c.y, c.z + g * 1.3) :
        h ?
        v.setXYZ(e, c.x + g, c.y + (Math.abs(s[0].z - s[1].z) > 0.06 ? _ : 0), c.z + _) :
        v.setXYZ(e, c.x + g, c.y, c.z + _);
    }
    _.computeVertexNormals();
    let b = is(_, o),
      x = b.attributes.position,
      S = x.count,
      C = new Uint16Array(S * 4),
      w = new Float32Array(S * 4),
      T = s[0],
      D = s.at(-1).clone().sub(T),
      O = D.lengthSq();
    for (let e = 0; e < S; e++) {
      let t = k.clamp(new n(x.getX(e), x.getY(e), x.getZ(e)).sub(T).dot(D) / O, 0, 1) * p - 0.5,
        r = Math.max(0, Math.min(p - 1, Math.floor(t))),
        i = Math.min(p - 1, r + 1),
        o = k.clamp(t - r, 0, 1);
      ((C[e * 4] = l[a[r]]), (C[e * 4 + 1] = l[a[i]]), (w[e * 4] = 1 - o), (w[e * 4 + 1] = o));
    }
    (b.setAttribute(`skinIndex`, new E(C, 4)), b.setAttribute(`skinWeight`, new E(w, 4)), f.push(b));
  }
  let _ = re(f),
    v = new x(_, r ?? new o({
      vertexColors: !0,
      roughness: 0.65,
      metalness: 0.05
    })),
    y = t.nodes.map((e) => {
      let t = new z();
      return ((t.name = e.name), t.position.fromArray(e.t), t.quaternion.fromArray(e.q), t);
    });
  t.nodes.forEach((e, t) => e.parent && y[l[e.parent]].add(y[t]));
  let b = new s();
  return (
    b.add(y[0], v),
    b.updateMatrixWorld(!0),
    v.bind(new i(y)),
    (v.frustumCulled = !1),
    (v.castShadow = v.receiveShadow = !0), {
      root: b,
      mesh: v,
      bones: y
    }
  );
}

function ds(e, t, r) {
  let i = e.nodes[t[r]],
    a = new n(...i.t),
    o = new I(...i.q);
  for (; i.parent;) {
    i = e.nodes[t[i.parent]];
    let r = new I(...i.q);
    (a.applyQuaternion(r).add(new n(...i.t)), o.premultiply(r));
  }
  return {
    p: a,
    q: o
  };
}
var $ = {
    fill: B(0.56),
    steel: B(0.56),
    sun: 0.91,
    red: 0.9,
    redSat: 0.3,
    skinSat: -0.22,
    warmTint: B(new _(0.88, 1.1, 1.75)),
    blueSun: 0.68,
    blueFill: 1.7,
    greenSat: 0.34,
    rim: B(1),
    edge: B(1.6),
    metal: 0.28,
    ao: 0.5,
    sky: B(new _(0.8, 0.94, 1.2)),
    ground: B(new _(1.02, 0.72, 0.5)),
  },
  ec = {
    'human-paladin': {
      hud: [0.74, 0.97, 1.03, 1.1],
      har: [0.93, 0.92, 1.22, 1.3],
      gb: [0.12, 0.2, 0.6],
      hode: [1.655, 0.135],
    },
    'gnome-mage': {
      hud: [0.82, 1.03, 1.12, 1],
      har: [1, 1.03, 1.16, 1],
      gb: [0.02, 0.05, 0.27],
      hode: [0.72, 0.5],
    },
  };
for (let e of Object.values(ec))
  for (let t of [`hud`, `har`]) e[t] && (e[t] = B(new j(...e[t])));
var tc = {
    'orc-warrior': {
      fra: `rød`,
      lag: 1,
      ansikt: [1.62, 0.05, 0.17],
      skaft: 0.74,
      gul: 0.3
    },
    'orc-shaman': {
      fra: `rød`,
      lag: 1,
      ansikt: [1.5, 0.02, 0.15]
    },
    'undead-rogue': {
      fra: `plomme`,
      lag: 1
    },
    'human-paladin': {
      fra: `blå`,
      lag: 0
    },
    'gnome-mage': {
      fra: `blå`,
      lag: 0,
      skaft: 9
    },
  },
  nc = [`#d65949`, `#3d49be`];

function rc(e, t) {
  ((e.painted.value = +!!t), t && e.paint.value.set(t).multiplyScalar(2));
}

function ic(e, t, n) {
  if (((e.steeled.value = +!!t), t)) {
    let n = e.steel.value.set(t);
    n.multiplyScalar(
      (1 / Math.max(0.05, n.r, n.g, n.b)) * Math.min(1.25, 0.2 + Math.max(n.r, n.g, n.b) * 1.3),
    );
  }
  ((e.glowing.value = +!!n), n && e.glow.value.set(n));
}

function ac(e, t, n) {
  let r = tc[e];
  if (!r) return te(0);
  let i = t.r.max(t.g).max(t.b),
    a = i.max(0.01),
    o = i.sub(t.r.min(t.g).min(t.b)).div(a),
    s = t.r.sub(t.g).div(a),
    c = t.g.sub(t.b).div(a),
    l =
    r.fra === `rød` ?
    T(0.62, 0.72, s)
    .mul(T(r.gul ?? 0.17, (r.gul ?? 0.17) - 0.07, c))
    .mul(T(0.72, 0.84, o)) :
    r.fra === `plomme` ?
    T(-0.05, -0.13, c).mul(T(0.42, 0.6, o)) :
    T(-0.1, -0.24, c)
    .mul(T(0.34, 0.5, o))
    .mul(T(0.32, 0.2, t.g.div(a)));
  return (
    n ?
    r.skaft && (l = l.mul(T(r.skaft, r.skaft + 0.04, d.y))) :
    r.ansikt &&
    (l = l.mul(
      T(r.ansikt[0], r.ansikt[0] + 0.03, d.y)
      .mul(T(r.ansikt[1], r.ansikt[1] + 0.03, d.z))
      .mul(T(r.ansikt[2] + 0.02, r.ansikt[2], d.x.abs()))
      .oneMinus(),
    )),
    l.toConst()
  );
}

function oc(e, t, n, r, i = ac(t, n, r)) {
  if (!tc[t]) return n;
  let a = n.r.max(n.g).max(n.b),
    o = a.sub(n.r.min(n.g).min(n.b)).div(a.max(0.01)),
    s = e.paint.r.max(e.paint.g).max(e.paint.b);
  return v(n, v(L(s), e.paint, T(0, 0.62, o)).mul(a), i.mul(e.painted)).toConst();
}

function sc() {
  return {
    painted: B(0),
    paint: B(new _(1, 1, 1)),
    steeled: B(0),
    steel: B(new _(1, 1, 1)),
    glowing: B(0),
    glow: B(new _(1, 1, 1)),
    flash: B(0),
    flashColor: B(new _(1, 0.86, 0.7)),
    tint: B(new _(1, 1, 1)),
    tintAmt: B(0),
    dissolve: B(0),
    rim: B(1),
    ghost: B(new _(0.45, 0.62, 1)),
    alpha: B(1),
    mine: B(0),
    cool: B(0),
    size: B(1),
  };
}
var cc = {
    'orc-warrior': [0.35, 0.8],
    'orc-shaman': [0.2, 0.5],
    'undead-rogue': [0.04, 0.16],
    'gnome-mage': [0.3, 0.75],
    'human-paladin': [0.15, 0.45],
  },
  lc = p(([e]) => A(C(ie(e, L(127.1, 311.7, 74.7))).mul(43758.5453))),
  uc = p(([e]) => {
    let t = se(e).toConst(),
      n = A(e).toConst(),
      r = n.mul(n).mul(n.mul(-2).add(3)).toConst(),
      i = (e, n, r) => lc(t.add(L(e, n, r)));
    return v(
      v(v(i(0, 0, 0), i(1, 0, 0), r.x), v(i(0, 1, 0), i(1, 1, 0), r.x), r.y),
      v(v(i(0, 0, 1), i(1, 0, 1), r.x), v(i(0, 1, 1), i(1, 1, 1), r.x), r.y),
      r.z,
    );
  });

function dc(
  e, {
    map: t,
    normalMap: n,
    orm: i,
    emissiveMap: s,
    vertexColors: c = !1,
    thin: u = 0.35,
    roughness: f = 0.72,
    metalness: m = 0.05,
    side: _,
    klass: y,
    weapon: b = !1,
  } = {},
) {
  let x = new o({
    roughness: f,
    metalness: m
  });
  _ !== void 0 && ((x.side = _), (x.shadowSide = 1));
  let S = t ? M(t, D()) : ae(c ? N().rgb : ue, 1),
    w = t ? ac(y, S.rgb, b) : te(0),
    E = t ? oc(e, y, S.rgb, b, w) : S.rgb;
  ((x.userData.alb = E), (x.userData.map = t));
  let O = E.r.max(E.g).max(E.b),
    k = O.sub(E.r.min(E.g).min(E.b)).div(O.max(0.01)),
    A = T(0.45, 0.75, E.r.sub(E.g.max(E.b)).div(E.r.max(0.01))),
    j = T(-0.12, 0.06, E.g.sub(E.r).div(O.max(0.01))).mul(T(0.35, 0.7, k)),
    P = T(0.1, 0.22, E.g.sub(E.b).div(O.max(0.01)))
    .mul(T(0.8, 0.62, E.r.sub(E.g).div(O.max(0.01))))
    .mul(T(0.03, 0.13, O)),
    F = T(0.45, 0.75, E.b.sub(E.r.max(E.g)).div(O.max(0.01))),
    ee = P.mul(T(0.94, 0.8, k)).mul(i ? T(0.5, 0.2, M(i, D()).b) : 1),
    I = E.dot(L(0.2126, 0.7152, 0.0722)),
    R = v(L(I), E, ee.mul($.skinSat).add(A.mul($.redSat)).add(j.mul($.greenSat)).add(1))
    .mul(v(L(1), L(0.94, 1.05, 0.95), j))
    .mul(v(L(1), v($.warmTint, L(1, 1.02, 1.5), ee), P))
    .mul(v(L(1), L(0.92, 1.25, 1.12), F))
    .max(0.002),
    z = t && ec[y];
  if (z) {
    let e = E.g.sub(E.b).div(O.max(0.01)),
      t = E.r.sub(E.g).div(O.max(0.01)),
      n = (e) => v(L(I), E, e.x).mul(e.yzw),
      r = T(0.965, 0.93, k)
      .mul(T(0.62, 0.72, k))
      .mul(T(0.05, 0.09, e))
      .mul(T(0.31, 0.26, e))
      .mul(T(0.4, 0.48, t))
      .mul(T(0.08, 0.2, O));
    ((R = v(R, n(z.hud), r)),
      z.har &&
      (R = v(
        R,
        n(z.har),
        T(0.93, 0.965, k)
        .mul(T(z.gb[0], z.gb[1], e))
        .mul(T(z.gb[2] + 0.05, z.gb[2], e))
        .mul(T(z.hode[0], z.hode[0] + 0.03, d.y))
        .mul(T(z.hode[1] + 0.012, z.hode[1], d.x.abs())),
      )),
      (R = R.max(0.002).toConst()));
  }
  let re = uc(d.mul(te(9).div(e.size)))
    .mul(0.7)
    .add(uc(d.mul(te(26).div(e.size))).mul(0.3));
  x.maskNode = p(() => {
    let t = te(1).toVar();
    return (
      de(e.dissolve.greaterThan(0.001), () => {
        t.assign(re.sub(e.dissolve.mul(1.12).sub(0.06)));
      }),
      t.greaterThan(0)
    );
  })();
  let ie = i ? M(i, D()).b : te(m),
    B = i ? M(i, D()).g : te(f),
    oe = i ? v(1, M(i, D()).r, $.ao) : te(1),
    se = T(0.45, 0.85, ie)
    .mul(T(0.86, 0.6, k))
    .mul(T(0.06, 0.17, O));
  if (i && t) {
    let t = L(R.dot(L(0.3, 0.55, 0.15)))
      .mul(e.steel)
      .mul(1.35);
    R = v(
      R,
      t,
      T(0.4, 0.8, ie)
      .mul(T(0.03, 0.12, O))
      .mul(w.oneMinus())
      .mul(e.steeled)
      .mul(0.88),
    ).toConst();
  }
  if (b && s) {
    let t = M(s, D()).rgb;
    R = v(R, e.glow.mul(O), T(0.02, 0.15, t.r.max(t.g).max(t.b)).mul(e.glowing)).toConst();
  }
  let ce = R.mul($.sun)
    .mul(v(1, $.red, A))
    .mul(v(1, $.blueSun, F))
    .mul(v(1, 0.72, se.mul(T(0.55, 0.95, r.y))));
  if (
    ((x.colorNode = p(() =>
        v(
          ce,
          R.dot(L(0.3, 0.55, 0.15))
          .mul(1.25)
          .mul(e.tint),
          e.tintAmt,
        ),
      )()),
      i)
  ) {
    let e = M(i, D());
    ((x.aoNode = oe),
      (x.roughnessNode = e.g.mul(v(1, 0.72, e.b)).clamp(0.18, 1)),
      (x.metalnessNode = e.b.mul(v($.metal, 0.95, k.mul(k)))));
  }
  return (
    n && (x.normalNode = a(M(n, D()))),
    (x.emissiveNode = p(() => {
      let t = l.dot(h).saturate(),
        n = t.oneMinus(),
        i = el().dot(g.dir).negate().saturate(),
        a = r.y.mul(0.5).add(0.5),
        o = n.pow(2.6).mul(a.mul(0.75).add(0.25)).mul($.edge),
        c = n.pow(2.2).mul(r.dot(g.dir).add(0.45).saturate()).mul(i.mul(1.2).add(0.12)),
        f = R.mul(1.3)
        .add(0.018)
        .mul(
          v(L(0.86, 0.95, 1), L(1), k)
          .mul(o)
          .add(L(1, 0.78, 0.48).mul(c)),
        )
        .mul(e.rim)
        .mul($.rim),
        p = R.mul(R)
        .mul(L(1.5, 0.75, 0.42))
        .mul(r.dot(g.dir).negate().saturate())
        .mul(i)
        .mul(n.mul(0.8).add(0.2))
        .mul(u),
        m = v($.ground, $.sky, a),
        _ = v(m, L(m.dot(L(0.3, 0.5, 0.2))).mul(L(1.06, 1, 0.94)), k.mul(0.7)),
        x = r.dot(g.dir).mul(-0.42).add(0.58).saturate(),
        S = R.mul(_).mul(x).mul(t.mul(0.45).add(0.55)).mul(oe).mul($.fill),
        w = el().negate().reflect(r),
        E = B.mul(0.75).add(0.12),
        O = v($.ground.mul(0.62), $.sky, T(E.negate(), E, w.y)).mul(v(1, 0.5, T(0.35, 0.95, w.y))),
        A = R.mul(1.1).add(0.02).mul(O).mul(se).mul(oe).mul($.steel),
        j = f
        .add(p)
        .add(S.mul(v(1, $.blueFill, F)).mul(v(1, 0.72, se.mul(a))))
        .add(A)
        .toVar();
      if (s) {
        let t = M(s, D()).rgb;
        j.addAssign((b ? v(t, e.glow.mul(t.r.max(t.g).max(t.b)), e.glowing) : t).mul(4));
      }
      return (
        b &&
        de(e.glowing.greaterThan(0.5), () => {
          let t = d,
            r = uc(t.mul(L(9, 5.5, 9)).sub(L(0, ne.mul(1.5), 0)))
            .mul(0.62)
            .add(uc(t.mul(L(21, 12, 21)).sub(L(0, ne.mul(2.7), 0))).mul(0.38)),
            i = C(ne.mul(2.1)).mul(0.12).add(0.88),
            a = T(cc[y]?.[0] ?? 0.1, cc[y]?.[1] ?? 0.4, t.y.abs()),
            o = T(0.5, 0.78, r),
            s = n.pow(3);
          (j.addAssign(
              e.glow
              .mul(o.pow(1.6).mul(2.1).add(s.mul(1.1)).add(0.035))
              .mul(a)
              .mul(i),
            ),
            j.addAssign(
              v(e.glow, L(1, 0.92, 0.8), 0.6)
              .mul(o.pow(4))
              .mul(a)
              .mul(1.3),
            ));
        }),
        j.addAssign(
          e.flashColor.mul(R.mul(0.5).add(0.5)).mul(n.pow(1.4).mul(0.9).add(0.1)).mul(e.flash),
        ),
        de(e.dissolve.greaterThan(0.001), () => {
          let t = T(0.09, 0, re.sub(e.dissolve.mul(1.12).sub(0.06)));
          j.addAssign(L(1, 0.42, 0.12).mul(t.pow(1.5)).mul(6));
        }),
        j
      );
    })()),
    x
  );
}
var el = () => et.sub(tl()).normalize().negate(),
  tl = () => S;

function nl(e, {
  map: t,
  vertexColors: n = !1,
  klass: i,
  weapon: a = !1,
  side: o
} = {}) {
  let s = new u({
    transparent: !0,
    depthWrite: !1
  });
  (o !== void 0 && (s.side = o), (s.forceSinglePass = !0));
  let d = t ? M(t, D()).rgb : n ? N().rgb : L(0.6),
    f = l.dot(h).saturate().oneMinus(),
    p = uc(et.mul(L(3.2, 2, 3.2)).sub(L(0, ne.mul(0.7), 0))),
    m = r.y.mul(0.35).add(0.65),
    _ = e.flashColor.mul(e.flash).mul(0.6),
    y = t ? oc(e, i, d, a) : d,
    b = r.y.mul(0.5).add(0.5),
    x = r.dot(g.dir).mul(-0.42).add(0.58).saturate(),
    S = y.mul(
      g.color
      .mul(r.dot(g.dir).saturate())
      .mul(($.sun * 0.75) / Math.PI)
      .add(v($.ground, $.sky, b).mul(x).mul($.fill).mul(1.15)),
    ),
    C = T(0.25, 0.75, f)
    .mul(T(0.78, 1, f).mul(-0.8).add(1))
    .toConst(),
    w = v(S, L(S.dot(L(0.3, 0.55, 0.15))).mul(L(0.55, 0.85, 1.55)), 0.42)
    .mul(1.15)
    .add(e.ghost.mul(C).mul(0.38))
    .add(e.ghost.mul(p).mul(0.04)),
    E = e.mine.greaterThan(0.5);
  s.colorNode = E.select(
    v(S, w, e.cool),
    v(d.mul(m).mul(0.55), e.ghost, f.pow(1.6).mul(0.85).add(0.15)).mul(p.mul(0.35).add(0.8)),
  ).add(_);
  let O = T(0.5, 1.8, c.z.negate()).mul(0.75).add(0.25);
  return (
    (s.opacityNode = E.select(
      e.alpha.mul(C.mul(e.cool).mul(0.35).add(1)).mul(O),
      f
      .pow(1.8)
      .mul(0.62)
      .add(0.26)
      .add(p.sub(0.5).mul(0.14))
      .clamp(0, 1)
      .mul(e.alpha)
      .mul(P.select(1, 0)),
    ).clamp(0, 1)),
    s
  );
}

function rl() {
  let e = new u({
    transparent: !0,
    depthWrite: !0
  });
  return (
    (e.shadowSide = 1),
    (e.polygonOffset = !0),
    (e.polygonOffsetFactor = 0.15),
    (e.polygonOffsetUnits = 1),
    (e.colorWrite = !1),
    e
  );
}
var il = (e) =>
  fetch(e).then((t) => {
    if (!t.ok) throw Error(`${e}: ${t.status}`);
    return t.json();
  }),
  al = null,
  ol = new Map(),
  sl = new WeakMap(),
  cl = () =>
  (al ??= Promise.all([
    tn(),
    il(`/assets/anims/skeletons.json`),
    il(`/assets/anims/rigged.json`),
  ]).then(
    ([e, t, n]) => ({
      lib: e,
      skels: t,
      rigged: n
    }),
    (e) => {
      throw ((al = null), e);
    },
  )),
  ll = 0.5,
  ul = {
    nevestot: `punch`,
    livstotem: `totem`,
    spark: `kick`,
    frostnova: `nova`,
    isblokk: `iceblock`,
    skjoldkast: `shield_throw`,
    innvigelse: `consecrate`,
    lenketotem: `totem`,
    vekketotem: `totem`,
    slukertotem: `totem`,
  },
  dl = {
    meteor: `meteor`
  },
  eu = new Set([
    `krigsrus`,
    `stormand`,
    `nattenstime`,
    `arkanglod`,
    `gyllenvrede`,
    `speilvern`,
    `oksevern`,
    `helligskjerm`,
  ]),
  tu = 0.15,
  nu = 0.64,
  ru = (e) => (e = Math.max(0, Math.min(1, e))) * e * (3 - 2 * e),
  iu = 0.05,
  au = new Set([`storm`, `kjempesprang`, `dekkvenn`]),
  ou = new Set([`hogg`, `nadestot`, `korsslag`, `bakhold`, `innvollsstikk`, `storm`, `virvel`]),
  su = new Set([`isblokk`, `isfengsel`]),
  cu = [`weapon_r`, `weapon_l`, `hand_r`, `hand_l`, `chest`, `head`, `feet`, `overhead`],
  lu = (n) => (
    ol.has(n) ||
    ol.set(
      n,
      new e()
      .setMeshoptDecoder(t)
      .loadAsync(n)
      .catch((e) => {
        throw (ol.delete(n), e);
      }),
    ),
    ol.get(n)
  );
async function uu(e, t) {
  let n = {};
  for (let r of Object.keys(ls[e])) {
    let i = t[e]?.[r];
    if (!i) continue;
    let a = await lu(`/assets/characters/${e}/${i}`);
    (a.scene.updateMatrixWorld(!0),
      (n[r] = a.userData.deler ??= []),
      n[r].length ||
      a.scene.traverse((e) => {
        if (!e.isMesh) return;
        let t = e.material;
        n[r].push({
          geometry: e.geometry.applyMatrix4(e.matrixWorld),
          maps: {
            map: t.map,
            normalMap: t.normalMap,
            orm: t.roughnessMap,
            emissiveMap: t.emissiveMap,
            side: t.side,
            vertexColors: !!e.geometry.attributes.color && !t.map,
          },
        });
      }));
  }
  return n;
}
async function du(e, t) {
  let n = globalThis.__modell?.[e];
  return !n && !t[e]?.model ? null : lu(n ?? `/assets/characters/${e}/rigged.glb`);
}
async function ed(e, {
  engine: t = null,
  team: n = 0,
  paint: r = null,
  look: i = null
} = {}) {
  let {
    lib: a,
    skels: o,
    rigged: s
  } = await cl(),
    c = o[e];
  if (!c) throw Error(`Ukjent klasse: ` + e);
  let [l, u] = await Promise.all([du(e, s), uu(e, s), ts(e, c, a)]);
  return new td(e, {
    engine: t,
    team: n,
    paint: r,
    look: i,
    lib: a,
    skel: c,
    gltf: l,
    weapons: u
  });
}
var td = class {
    constructor(
      e, {
        engine: t,
        team: n,
        paint: r = null,
        look: i = null,
        lib: a,
        skel: o,
        gltf: c,
        weapons: l = {}
      },
    ) {
      ((this.klass = e),
        (this.team = n),
        (this.height = o.h),
        (this.engine = t),
        (this.root = new s()),
        (this.root.name = e));
      let u = (this.fig = new li(e, o, a));
      this.springs = new oo(u, o);
      let d = (this.u = sc());
      ((d.size.value = o.h / 2),
        (this.parts = []),
        (this.ghosts = []),
        (this.disposables = []),
        (this.bones = u.rig.names.map((e) => {
          let t = new z();
          return ((t.name = e), (t.matrixAutoUpdate = t.matrixWorldAutoUpdate = !1), t);
        })),
        (this.inv = null));
      let f = c ? this.fromGltf(c) : this.fromDummy(o);
      for (let {
          mesh: e,
          maps: t
        }
        of f) this.addMesh(e, t);
      this.sock = {};
      for (let e of cu) {
        let t = new le();
        ((t.name = e),
          (t.matrixAutoUpdate = t.matrixWorldAutoUpdate = !1),
          this.root.add(t),
          (this.sock[e] = t));
      }
      this.weapons = {};
      for (let [t, n] of Object.entries(ls[e])) {
        if (l[t]) {
          for (let e of l[t]) this.addWeapon(t, e.geometry, e.maps);
          continue;
        }
        let r = ss(n, cs[e] ?? 1);
        (this.disposables.push(r), this.addWeapon(t, r, {
          vertexColors: !0
        }));
      }
      ((this.cast = null),
        (this.mine = !1),
        (this.cool = 0),
        (this.stealth = 0),
        (this.ghost = !1),
        (this.icy = 0),
        (this.deadT = 0),
        (this.hideL = 0),
        (this.thrown = new Set()),
        (this.thrownT = 0),
        (this.lookPoint = null),
        (this.reactCd = 0),
        (this.disarmed = this.caught = !1),
        (this.disarmT = 0),
        (this.s = {}),
        (this.lookV = {
          x: 0,
          y: 0,
          z: 0
        }),
        (this.log = null),
        (this.crowd = null),
        t && (sl.has(t) || sl.set(t, new Map()), (this.crowd = sl.get(t))),
        (this.paint = null),
        (i || r) && this.setLook(i ?? {
          paint: r
        }),
        this.update(0, {
          view: {
            x: 0,
            y: 0,
            z: 0,
            yaw: 0
          },
          grounded: !0,
          flags: {}
        }, 1),
        (u.first = !0));
    }
    fromDummy(e) {
      let t = us(this.klass, e);
      return (
        this.disposables.push(t.mesh.geometry),
        t.mesh.material.dispose(),
        [{
          mesh: t.mesh,
          inverses: t.mesh.skeleton.boneInverses,
          maps: {
            vertexColors: !0
          }
        }]
      );
    }
    fromGltf(e) {
      let t = [];
      return (
        e.scene.traverse((e) => {
          if (!e.isSkinnedMesh) return;
          let n = e.material;
          t.push({
            mesh: e,
            maps: {
              map: n.map,
              normalMap: n.normalMap,
              orm: n.roughnessMap,
              emissiveMap: n.emissiveMap,
              side: n.side,
              vertexColors: !!e.geometry.attributes.color && !n.map,
            },
          });
        }),
        t
      );
    }
    addMesh(e, t) {
      let n = e.skeleton.bones.map((e) => e.name),
        r = this.fig.rig.idx,
        a = n.map((e) => {
          if (r[e] === void 0) throw Error(`Ukjent bein i modellen: ${e}`);
          return this.bones[r[e]];
        }),
        o = new i(a, e.skeleton.boneInverses);
      this.skeletons = (this.skeletons ?? []).concat(o);
      let c = (t, n) => {
          let r = new x(e.geometry, t);
          return (
            (r.bindMode = `detached`),
            r.bind(o, new R()),
            (r.frustumCulled = !1),
            (r.matrixAutoUpdate = !1),
            this.root.add(r),
            n.push(r),
            r
          );
        },
        l = c(dc(this.u, {
          ...t,
          klass: this.klass
        }), this.parts);
      l.castShadow = l.receiveShadow = !0;
      let u = c(rl(), this.ghosts),
        d = c(nl(this.u, {
          ...t,
          klass: this.klass
        }), this.ghosts);
      ((u.renderOrder = 1),
        (d.renderOrder = 2),
        (u.visible = d.visible = !1),
        this.skygge ||
        ((this.skygge = new s()), (this.skygge.name = `snikskygge`), this.root.add(this.skygge)),
        this.skygge.add(u),
        (u.castShadow = !0));
      for (let e of [l, u, d]) e.matrixWorldAutoUpdate = !1;
    }
    addWeapon(e, t, n, r = 1) {
      let i = this.sock[`weapon_` + e],
        a = new oe(t, dc(this.u, {
          ...n,
          klass: this.klass,
          weapon: !0
        })),
        o = new oe(t, nl(this.u, {
          ...n,
          klass: this.klass,
          weapon: !0
        }));
      ((a.castShadow = a.receiveShadow = !0),
        (o.visible = !1),
        (o.renderOrder = 2),
        a.scale.setScalar(r),
        o.scale.setScalar(r),
        i.add(a, o),
        this.parts.push(a),
        this.ghosts.push(o),
        (this.weapons[e] ??= []).push(a, o));
    }
    socket(e) {
      return this.sock[e] ?? this.root;
    }
    play(e, t = {}) {
      return (
        e === `victory` && ((this.fig.calm = !0), (t = {
          ...t,
          hold: !1
        })),
        !!this.fig.play(e, {
          prio: 3,
          ...t
        })
      );
    }
    lookAt(e) {
      this.lookPoint = e;
    }
    emote(e) {
      let t = this.fig,
        n = this.s;
      return e ?
        t.mode !== `stand` ||
        t.speed > 0.4 ||
        (t.act &&
          t.act !== this.emo &&
          t.act.name !== `jump_land` &&
          t.act.name !== `intro` &&
          t.act.name !== `victory` &&
          t.act.id !== `react`) ||
        t.knock ||
        this.cast ||
        n.dead ||
        n.stunned ||
        n.feared ||
        n.window ||
        this.disarmed ||
        !t.lib.get(this.klass, e) ?
        !1 :
        ((this.emo = t.play(e, {
            loop: e === `dans`,
            prio: 0,
            half: iu,
            look: 0,
            id: `emote`
          })),
          !!this.emo) :
        (this.emo && ((t.mykT = 0.3), t.act === this.emo ? t.end(iu) : t.kick(iu)),
          (this.emo = null),
          !1);
    }
    own(e, t = ``) {
      return this.fig.lib.get(this.klass, e + t) ? e + t : null;
    }
    setTint(e, t = 0.6) {
      e == null ? (this.tintGoal = 0) : (this.u.tint.value.set(e), (this.tintGoal = t));
    }
    setGhost(e) {
      ((this.ghost = !!e), this.show());
    }
    setPaint(e) {
      ((this.paint = e?.til ?? e ?? null), rc(this.u, this.paint), this.mirror());
    }
    setLook(e) {
      (ic(this.u, e?.steel ?? null, e?.glow ?? null), this.setPaint(e?.paint ?? null));
    }
    mirror() {
      let e = this.crowd ? [...this.crowd.values()] : [];
      for (let t of e)
        t.paint ||
        rc(
          t.u,
          tc[t.klass]?.lag === t.team &&
          e.some((e) => e.klass === t.klass && e.team !== t.team && !e.paint) ?
          nc[t.team] :
          null,
        );
    }
    setBeast(e) {
      ((this.beast = !!e), this.show());
    }
    loose(e) {
      return !!this.weapons[e] && ls[this.klass][e] !== `shield`;
    }
    setStealth(e) {
      e !== this.stealth && ((this.stealth = e), this.show());
    }
    show() {
      let e = this.stealth,
        t = e >= 0.97 || !!this.beast,
        n = e > 0.02 || this.ghost;
      this.root.visible = !t;
      let r = n && !t,
        i = this.mine && !this.ghost,
        a = !r || (i && e < tu);
      if (this.id !== void 0)
        for (let e of this.skygge?.children ?? []) e.castShadow = i;
      ((this.u.mine.value = +!!i),
        (this.u.alpha.value = i ?
          e < tu ?
          ru((e - 0.02) / 0.13) :
          e <= 0.6 ?
          1 - 0.36 * ru((e - tu) / 0.44999999999999996) :
          nu * Math.max(0, (0.97 - e) / 0.37) :
          this.ghost ?
          0.9 :
          Math.min(1, 1.5 - e * 1.1) * (e > 0.62 ? Math.max(0, (0.97 - e) / 0.35) : 1)));
      for (let e of this.parts) e.visible = a;
      for (let e of this.ghosts) e.visible = r;
      if ((this.hideL > 0 || this.thrown.size) && this.weapons.l)
        for (let e of this.weapons.l) e.visible = !1;
      if (this.disarmed) {
        for (let e in this.weapons)
          if (this.loose(e))
            for (let t of this.weapons[e]) t.visible = !1;
      }
      this.shown = r;
    }
    onEvent(e) {
      let t = this.id,
        n = this.fig,
        r = e.src === t,
        i = e.dst === t,
        a = tt[e.ability];
      if (t === void 0) return;
      let o = e.hitAt !== void 0 && e.t !== void 0 ? Math.max(0, e.hitAt - e.t) : void 0;
      switch (e.type) {
        case `swing`:
          if (!r) break;
          {
            n.combatT = 6;
            let t = e.ability === `auto`,
              r = n.act;
            if ((t && r && (r.prio > 1 || r.id === `auto`) && r.t < r.h + 0.12) || (t && this.cast))
              break;
            let i = this.own(e.ability) ?? ul[e.ability] ?? e.slot;
            n.play(i, {
              hitIn: o ?? 0,
              prio: t ? 1 : 2,
              id: e.ability
            });
          }
          break;
        case `castStart`:
          if (!r) break;
          {
            n.combatT = 6;
            let t = a?.anim ?? {},
              r = e.channel ?
              (this.own(e.ability, `_loop`) ?? t.channel ?? `cast_channel`) :
              (this.own(e.ability, `_loop`) ?? t.cast ?? `cast_loop`);
            ((this.cast = {
                id: e.ability,
                left: e.dur,
                channel: !!e.channel,
                release: e.channel ?
                  null :
                  (this.own(e.ability, `_release`) ?? dl[e.ability] ?? t.release ?? `cast_release`),
                pre: !1,
              }),
              n.play(r, {
                loop: !0,
                prio: 2,
                half: 0.075,
                id: e.ability
              }));
          }
          break;
        case `castStop`:
          if (!r || !this.cast) break;
          {
            let t = this.cast;
            (e.reason !== `done` || t.channel) &&
            ((this.cast = null), n.act?.id === t.id && n.end(e.reason === `interrupt` ? 0.05 : 0.1));
          }
          break;
        case `castRelease`:
          if (!r) break;
          {
            n.combatT = 6;
            let t = this.cast;
            if (
              ((this.cast = null),
                (t?.pre && n.act?.id === e.ability) || e.slot === `stealth_idle` || au.has(e.ability))
            )
              break;
            let r = (t ? t.release : null) ?? this.own(e.ability) ?? ul[e.ability] ?? e.slot;
            (e.ability === `brytfri` && ((this.freeT = 0.12), (n.combatT = 6)),
              n.play(r, {
                hitIn: t ? 0 : (a?.windup ?? 0),
                prio: 2,
                id: e.ability,
                hold: e.ability === `isblokk`,
              }));
          }
          break;
        case `charge`:
          r && ((n.combatT = 6), (n.chargeT = e.dur + 0.05));
          break;
        case `leap`:
          if (r) {
            n.combatT = 6;
            let t = this.own(e.ability);
            t && n.play(t, {
              hitIn: e.dur,
              prio: 2,
              full: !0,
              id: e.ability
            });
          }
          break;
        case `blink`:
          r && (this.blinked = !0);
          break;
        case `damage`:
          if ((i && this.hurt(e, a), r && !i && !e.dot)) {
            n.combatT = 6;
            let t = n.act;
            if (
              t &&
              (t.id === e.ability || t.name === `whirlwind`) &&
              a?.school !== `ild` &&
              (e.ability === `auto` || a?.school === `fysisk` || e.ability === `korsslag`)
            ) {
              let r = e.crit || e.heavy || ou.has(e.ability);
              ((n.stop = Math.max(n.stop, e.ability === `virvel` ? 0.025 : r ? 0.075 : 0.04)),
                this.log && this.log.push({
                  ability: e.ability,
                  avvik: t.t - t.h
                }));
            }
          }
          break;
        case `block`:
        case `parry`:
          i &&
            ((n.combatT = 6),
              !n.act && !this.cast ?
              n.play(`block_hit`, {
                prio: 0,
                id: `react`
              }) :
              n.impulse(this.from(e), 0.35));
          break;
        case `dodge`:
          i &&
            ((n.combatT = 6),
              (n.hit.vp -= 5),
              (n.hit.vr += Math.random() < 0.5 ? 5 : -5),
              (n.dipV -= 0.9 * n.size));
          break;
        case `interrupt`:
          i && ((this.cast = null), n.end(0.04), n.impulse(this.from(e), 0.9), (n.combatT = 6));
          break;
        case `knockback`:
          i &&
            ((this.cast = null),
              n.end(0.04),
              (n.knock = {
                t: 0,
                dur: e.dur ?? 0.6,
                landed: !1
              }),
              (n.combatT = 6));
          break;
        case `land`:
          if (r) {
            if (n.act?.id === `kjempesprang`) {
              ((n.act.full = !1),
                (n.act.t = Math.max(n.act.t, n.act.h)),
                (n.plant = 0.1),
                (n.combatT = 6),
                (n.landK = 1.5));
              break;
            }
            ((n.landK = Math.min(1.5, Math.abs(e.amount ?? 6) / 8)),
              !e.knocked &&
              n.speed < 0.7 &&
              !n.act &&
              n.play(`jump_land`, {
                prio: 0,
                half: 0.045,
                id: `react`
              }));
          }
          break;
        case `auraOn`:
          (i &&
            e.aura === `avvaepning` &&
            ((this.disarmT = e.dur ?? 4),
              (this.caught = !1),
              (n.combatT = 6),
              this.cast ||
              n.play(`avvaepning_hit`, {
                hitIn: 0,
                half: 0.03,
                prio: 2,
                id: `avvaepning_hit`
              })),
            r && e.aura === `dekkvenn` && n.play(`dekkvenn`, {
              hitIn: 0.1,
              prio: 2,
              id: `dekkvenn`
            }),
            i && su.has(e.aura) && (this.frost = e.aura === `isblokk` ? 0.16 : 0.02));
          break;
        case `auraOff`:
          i &&
            su.has(e.aura) &&
            ((this.frost = void 0),
              (n.frozen = !1),
              (this.icyGoal = 0),
              n.act?.hold && n.end(0.09),
              (n.hit.vp += 3));
          break;
        case `projectile`:
          r &&
            e.ability === `skjoldkast` &&
            (this.thrown.add(e.projectileId), (this.thrownT = 2.5), (this.hideL = 0), this.show());
          break;
        case `projectileHit`:
          r &&
            this.thrown.delete(e.projectileId) &&
            !this.thrown.size &&
            ((this.hideL = this.s.dead ? 0 : ll), this.show());
      }
    }
    from(e) {
      return e.dir ?? this.fig.yaw + Math.PI;
    }
    hurt(e, t) {
      this.emo && this.emote(null);
      let n = this.fig,
        r = e.heavy || e.crit,
        i = e.dot;
      ((n.combatT = 6),
        (this.u.flash.value = Math.max(this.u.flash.value, i ? 0.1 : r ? 0.6 : 0.38)),
        n.impulse(this.from(e), i ? 0.12 : r ? 1.1 : 0.6),
        i ||
        ((t?.school === `fysisk` || e.ability === `auto` || ou.has(e.ability)) &&
          ((n.stop = Math.max(n.stop, r ? 0.085 : 0.045)), (n.shake = r ? 0.55 : 0.3)),
          !n.act &&
          !this.cast &&
          this.reactCd <= 0 &&
          n.mode === `stand` &&
          (n.play(r ? `hit_heavy` : `hit_front`, {
              prio: 0,
              half: 0.035,
              id: `react`
            }),
            (this.reactCd = r ? 1.1 : 0.9))));
    }
    update(e, t, n = 1) {
      let r = this.fig,
        i = this.s,
        a = t.view,
        o = t.flags ?? {};
      if (
        (t.id !== void 0 &&
          this.id !== t.id &&
          ((this.id = t.id),
            t.team !== void 0 && (this.team = t.team),
            this.crowd?.set(t.id, this),
            this.mirror()),
          (i.x = a.x),
          (i.y = a.y),
          (i.z = a.z),
          (i.yaw = a.yaw),
          (i.grounded = t.grounded !== !1),
          (i.dead = !!t.dead),
          (i.stunned = !!(o.stunned || o.locked) && !(this.freeT > 0)),
          (this.freeT -= e),
          (i.feared = !!o.feared),
          (i.stealth = !!t.stealth),
          (i.window = null),
          t.auras)
      )
        for (let e of t.auras) eu.has(e.id) && (i.window = e.id);
      (this.emo &&
        (r.act !== this.emo ||
          !i.grounded ||
          i.dead ||
          i.stunned ||
          i.feared ||
          i.window ||
          o.disarmed ||
          this.cast ||
          r.stop > 0 ||
          Math.hypot(i.x - r.x, i.z - r.z) > 0.25 * e) &&
        this.emote(null),
        this.disarmed !== !!o.disarmed && ((this.disarmed = !!o.disarmed), this.show()),
        o.disarmed &&
        ((i.window = `avvaepning`),
          (this.disarmT -= e) <= 0.32 &&
          !this.caught &&
          !i.dead &&
          ((this.caught = !0),
            !r.act &&
            !this.cast &&
            r.play(`avvaepning_grip`, {
              hitIn: Math.max(0.05, this.disarmT),
              prio: 1,
              id: `avvaepning_grip`,
            }))));
      let s = this.cast;
      if (s) {
        if (((s.left -= e), s.release && !s.pre)) {
          let t = r.clip(s.release)?.hitAt ?? 0.1;
          s.left <= t + e * 0.5 &&
            ((s.pre = !0), r.play(s.release, {
              hitIn: Math.max(0, s.left),
              prio: 2,
              id: s.id
            }));
        }
        s.left < -0.35 && ((this.cast = null), r.act?.loop && r.end());
      }
      (this.frost !== void 0 &&
        ((this.frost -= e),
          this.frost <= 0 && ((r.frozen = !0), (this.icyGoal = 1)),
          r.act?.hold && (i.stunned = !1)),
        (this.reactCd -= e),
        r.update(e, i, this.lookTarget(t)),
        this.springs.update(r.frozen ? 0 : r.stop > 0 ? e * 0.3 : e, r.jumped));
      let c = this.u;
      ((this.cool += (+!!i.stealth - this.cool) * (1 - Math.exp(-e * 9))), (c.cool.value = this.cool));
      let l = t.control === `player` && (i.stealth || this.cool > 0.02);
      if (
        (l !== this.mine && ((this.mine = l), this.show()),
          (c.flash.value *= Math.exp(-e * 17)),
          c.flash.value < 0.004 && (c.flash.value = 0),
          (this.icy += ((this.icyGoal ?? 0) - this.icy) * (1 - Math.exp(-e * 10))),
          this.icy > 0.01)
      )
        (c.tint.value.setRGB(0.55, 0.85, 1.15), (c.tintAmt.value = this.icy * 0.75));
      else {
        let t = this.tintGoal ?? 0;
        ((c.tintAmt.value += (t - c.tintAmt.value) * (1 - Math.exp(-e * 10))),
          c.tintAmt.value < 0.002 && (c.tintAmt.value = 0));
      }
      if (t.dead) {
        ((this.deadT += e),
          this.deadT >= 3 && !c.dissolve.value && this.beaten() && (this.deadT = 2.99),
          (c.dissolve.value = Math.max(0, Math.min(1, (this.deadT - 3) / 2.2))));
        let t = c.dissolve.value < 0.55;
        for (let e of this.parts) e.castShadow = t;
        c.dissolve.value >= 1 && (this.root.visible = !1);
      } else if (this.deadT) {
        ((this.deadT = 0), (c.dissolve.value = 0));
        for (let e of this.parts) e.castShadow = !0;
        this.show();
      }
      (this.thrown.size && (this.thrownT -= e) <= 0 && (this.thrown.clear(), this.show()),
        this.hideL > 0 && ((this.hideL -= e), this.hideL <= 0 && this.show()),
        this.write());
    }
    beaten() {
      if (this.crowd) {
        for (let e of this.crowd.values())
          if (e.team === this.team && !e.s.dead) return !1;
      }
      return !0;
    }
    lookTarget(e) {
      if ((e.id === `preview` && (this.fig.calm = !0), this.fig.calm)) {
        let e = this.engine?.camera?.position;
        if (e && !this.lookPoint) return e;
      }
      if (this.lookPoint) return this.lookPoint;
      let t = e.targetId != null && e.targetId !== e.id ? this.crowd?.get(e.targetId) : null;
      if (!t || t.stealth >= 0.97 || t.deadT > 0.5) return null;
      let n = t.fig.P.wp,
        r = t.fig.I.head * 3,
        i = t.fig,
        a = this.lookV;
      return (
        (a.x = i.x + n[r] * i.cs + n[r + 2] * i.sn),
        (a.y = i.y + n[r + 1] * 0.96),
        (a.z = i.z + n[r + 2] * i.cs - n[r] * i.sn),
        a
      );
    }
    write() {
      let e = this.fig,
        {
          wp: t,
          wq: n
        } = e.P,
        {
          x: r,
          y: i,
          z: a
        } = e,
        o = Math.sin(e.yaw / 2),
        s = Math.cos(e.yaw / 2),
        c = e.sn,
        l = e.cs,
        u = this.root;
      (u.position.set(r, i, a), u.rotation.set(0, e.yaw, 0), u.updateMatrix());
      let d = (e, u) => {
        let d = u * 4,
          f = u * 3,
          p = n[d],
          m = n[d + 1],
          h = n[d + 2],
          g = n[d + 3],
          _ = s * p + o * h,
          v = s * m + o * g,
          y = s * h - o * p,
          b = s * g - o * m,
          x = _ + _,
          S = v + v,
          C = y + y,
          w = _ * x,
          T = _ * S,
          E = _ * C,
          D = v * S,
          O = v * C,
          k = y * C,
          A = b * x,
          j = b * S,
          M = b * C;
        ((e[0] = 1 - D - k),
          (e[1] = T + M),
          (e[2] = E - j),
          (e[3] = 0),
          (e[4] = T - M),
          (e[5] = 1 - w - k),
          (e[6] = O + A),
          (e[7] = 0),
          (e[8] = E + j),
          (e[9] = O - A),
          (e[10] = 1 - w - D),
          (e[11] = 0));
        let N = t[f],
          P = t[f + 2];
        ((e[12] = r + N * l + P * c), (e[13] = i + t[f + 1]), (e[14] = a + P * l - N * c), (e[15] = 1));
      };
      for (let e = 0; e < this.bones.length; e++) d(this.bones[e].matrixWorld.elements, e);
      let f = e.I,
        p = this.sock;
      (d(p.weapon_r.matrixWorld.elements, f.weapon_r),
        d(p.weapon_l.matrixWorld.elements, f.weapon_l),
        d(p.hand_r.matrixWorld.elements, f.hand_r),
        d(p.hand_l.matrixWorld.elements, f.hand_l),
        d(p.chest.matrixWorld.elements, f.spine_03),
        d(p.head.matrixWorld.elements, f.head),
        nd(p.hand_r.matrixWorld.elements, 0, 0.09 * e.size, 0),
        nd(p.hand_l.matrixWorld.elements, 0, 0.09 * e.size, 0),
        nd(p.chest.matrixWorld.elements, 0, 0.12 * e.size, 0.06 * e.size),
        nd(p.head.matrixWorld.elements, 0, 0.12 * e.size, 0.02));
      let m = (e, t) => {
        (e.fill(0),
          (e[0] = l),
          (e[2] = -c),
          (e[5] = 1),
          (e[8] = c),
          (e[10] = l),
          (e[15] = 1),
          (e[12] = r),
          (e[13] = i + t),
          (e[14] = a));
      };
      (m(p.feet.matrixWorld.elements, 0),
        m(p.overhead.matrixWorld.elements, this.height * (e.mode === `dead` ? 0.45 : 1.12)));
    }
    bench() {
      (this.crowd?.get(this.id) === this && this.crowd.delete(this.id),
        (this.id = void 0),
        (this.emo = null),
        (this.fig.act = null),
        (this.fig.first = !0),
        this.springs.reset(),
        this.root.removeFromParent());
    }
    dispose() {
      (this.crowd?.get(this.id) === this && (this.crowd.delete(this.id), this.mirror()),
        this.root.removeFromParent());
      for (let e of [...this.parts, ...this.ghosts]) e.material.dispose();
      for (let e of this.skeletons ?? []) e.dispose();
      for (let e of this.disposables) e.dispose();
      this.parts.length = this.ghosts.length = 0;
    }
  },
  nd = (e, t, n, r) => {
    ((e[12] += e[0] * t + e[4] * n + e[8] * r),
      (e[13] += e[1] * t + e[5] * n + e[9] * r),
      (e[14] += e[2] * t + e[6] * n + e[10] * r));
  };
export {
  ed as loadCharacter
};