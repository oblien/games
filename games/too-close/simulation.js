import { QualityLevel as e, useSettings as t } from '@spawnite/engine';
import {
  ConnectionState as n,
  ConnectionTrait as r,
  ControlledTrait as i,
  GamepadAxis as a,
  GamepadButton as o,
  Phase as s,
  PlayerTrait as c,
  Reach as l,
  Role as u,
  Simulation as d,
  TransformTrait as f,
  addTrait as p,
  axisInput as m,
  boolean as h,
  buttonInput as g,
  control as _,
  core as ee,
  createQuery as v,
  defineCommand as te,
  definePlugin as ne,
  defineRoom as y,
  defineSystem as re,
  defineTrait as ie,
  destroy as ae,
  findEntity as oe,
  grantPredicted as se,
  inputContext as ce,
  isPageLoaded as le,
  isRoomKind as ue,
  pageAction as de,
  randomInt as et,
  readCommands as tt,
  readControlled as b,
  readEach as nt,
  readGameSeconds as rt,
  readInput as x,
  readLocalPlayer as it,
  readMatch as at,
  readPlayerId as ot,
  readPlayerName as st,
  readPlayers as ct,
  readPrivateRoom as lt,
  readSecondsSince as ut,
  readTrait as dt,
  removeTrait as en,
  setTrait as S,
  spawn as tn,
  teleport as nn,
} from '@spawnite/engine/core';
import { Quaternion as C, Vector3 as w } from 'three';
var rn = 1.4;
function an(e, t, n) {
  let r, i;
  for (let n of e) n.canHold && (n.seat === t && (r = n), !i || n.distance < i.distance) && (i = n);
  return !r || !i ? (i?.seat ?? -1) : r.distance - i.distance > (n < 1 ? 2.5 : 1) ? i.seat : t;
}
var on = { shares: [1, 0.5, 0.25] };
function sn(e, t, n, r = on.shares.length) {
  let i = e,
    a = [];
  for (let e = 0; e < r; e++) {
    let r = an(i, t[e] ?? -1, n[e] ?? 0);
    (a.push(r), (i = i.filter((e) => e.seat !== r)));
  }
  return a;
}
var T = (function (e) {
    return ((e.Ready = `ready`), (e.Storm = `storm`), (e.Over = `over`), e);
  })({}),
  E = (function (e) {
    return ((e.Off = `off`), (e.Waiting = `waiting`), (e.Next = `next`), e);
  })({}),
  cn = (function (e) {
    return (
      (e.None = `none`),
      (e.Open = `open`),
      (e.Asking = `asking`),
      (e.Searching = `searching`),
      (e.Found = `found`),
      (e.Stopping = `stopping`),
      (e.Failed = `failed`),
      e
    );
  })({}),
  ln = (e) => e === `asking` || e === `searching` || e === `found` || e === `stopping`,
  un = (function (e) {
    return (
      (e.None = `none`),
      (e.Asking = `asking`),
      (e.Searching = `searching`),
      (e.Found = `found`),
      (e.Home = `home`),
      (e.Refused = `refused`),
      e
    );
  })({}),
  dn = [
    { within: 28, times: 3 },
    { within: 36, times: 2 },
  ],
  er = (e) => dn.find((t) => Math.round(e) <= t.within)?.times ?? 1,
  tr = (e) => 50 * er(e),
  D = ie(
    `round`,
    {
      seed: 1,
      phase: `ready`,
      line: `off`,
      starter: -1,
      hasDrivers: !0,
      isQuick: !1,
      quick: `none`,
      searchedAt: 0,
      shownAt: 0,
      quickAt: 0,
      isListed: !1,
      startedAt: 0,
      phaseAt: 0,
      leader: -1,
      leaderAt: 0,
      second: -1,
      secondAt: 0,
      third: -1,
      thirdAt: 0,
      leaderDistance: 0,
      winner: -1,
    },
    { reach: l.Everyone },
  ),
  O = ie(
    `standing`,
    {
      seat: 0,
      name: ``,
      points: 0,
      distance: 999,
      throws: 0,
      paint: 0,
      body: 0,
      isPerson: !0,
      after: `none`,
      afterAt: 0,
    },
    { reach: l.Everyone },
  ),
  nr = (e) => [e.leader, e.second, e.third].slice(0, on.shares.length),
  rr = v(D);
function ir(e) {
  return oe(e, rr);
}
var ar = v(O);
function or(e) {
  let t = it(e);
  return t ? b(e, t, O)[0] : void 0;
}
var sr = (e) => or(e)?.get(O);
function cr(e) {
  let t = new Set();
  nt(e, ar, ([e]) => {
    t.add(e.seat);
  });
  let n = 0;
  for (; t.has(n);) n++;
  return n;
}
function lr(e) {
  return { x: (e % 2 == 0 ? -1 : 1) * (2.3 + Math.floor(e / 2) * 4.6), z: 105, yaw: 0 };
}
var ur = 5.2;
function k(e) {
  let t = e / 220;
  return Math.abs(t - Math.round(t)) * 220;
}
function dr(e, t, n) {
  let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
  return r * r * (3 - 2 * r);
}
function A(e, t) {
  let n =
      2.1 * Math.sin(e * 0.0131 + 1.3) * Math.sin(t * 0.0113 + 0.4) +
      0.75 * Math.sin(e * 0.031 + t * 0.019) +
      0.4 * Math.sin(t * 0.047 - e * 0.023 + 2.1),
    r = Math.min(k(e), k(t)),
    i = 1 - dr(5.8, 10.2, r),
    a = dr(7.2, 11.2, r) * (1 - dr(11.2, 16.2, r));
  return n + i * 0.75 - a * 0.45;
}
function ei(e, t) {
  return Math.min(k(e), k(t)) < 5.7;
}
var ti = (function (e) {
    return (
      (e[(e.Pasture = 0)] = `Pasture`),
      (e[(e.Wheat = 1)] = `Wheat`),
      (e[(e.Rows = 2)] = `Rows`),
      (e[(e.Plowed = 3)] = `Plowed`),
      (e[(e.Hay = 4)] = `Hay`),
      (e[(e.Stubble = 5)] = `Stubble`),
      e
    );
  })({}),
  ni = 1540,
  ri = 12.6,
  ii = (e, t) => ((e % t) + t) % t,
  ai = (Math.PI * 2) / ni,
  oi = (e) =>
    118 + 46 * Math.sin(e * ai * 2 + 0.6) + 21 * Math.sin(e * ai * 5 + 2.1) + 8 * Math.sin(e * ai * 13),
  si = (e) =>
    -372 + 52 * Math.sin(e * ai * 2 + 3.9) + 19 * Math.sin(e * ai * 7 + 1) + 7 * Math.sin(e * ai * 15 + 2),
  ci = (e) => ii(e + ni / 2, ni) - ni / 2;
function li(e) {
  let t = new Map();
  return (n) => {
    let r = t.get(n);
    if (!r) {
      let i = (e(n + 1) - e(n - 1)) / 2;
      ((r = [e(n), Math.sqrt(1 + i * i)]), t.size > 4096 && t.clear(), t.set(n, r));
    }
    return r;
  };
}
var ui = li(oi),
  di = li(si);
function ea(e, t) {
  let [n, r] = ui(e),
    [i, a] = di(t);
  return Math.min(Math.abs(ci(t - n)) / r, Math.abs(ci(e - i)) / a);
}
var j = ri,
  M = 220 - ri;
function ta(e, t) {
  let n = (function (e) {
      let t = (e * 48271 + 11) % 0x7fffffff,
        n = () => (t = (t * 16807) % 0x7fffffff) / 0x7fffffff;
      return (n(), n(), n);
    })(e * 131 + t * 17 + 5),
    r = [],
    i = [],
    a = Math.floor(n() * 6),
    o = () => {
      let e = n(),
        t;
      return (
        (t = e < 0.26 ? 1 : e < 0.47 ? 2 : e < 0.63 ? 3 : e < 0.79 ? 4 : e < 0.9 ? 0 : 5) === a &&
          (t = (t + 1 + Math.floor(n() * 4)) % 6),
        (a = t),
        t
      );
    },
    s = (e, t, i, a, o, s, c = 0, l = 0) =>
      r.push({ x0: e, z0: t, x1: i, z1: a, crop: o, isAlongZ: s, bend: c, round: l, seed: n() }),
    c = 1.7,
    l = n() < 0.5,
    u = n();
  if (u < 0.27) {
    let e = 5 + Math.floor(n() * 4),
      t = (M - j) / e,
      r = n() < 0.65 ? 5 + n() * 9 : 0,
      i = [o(), o(), o()];
    for (let a = 0; a < e; a++) {
      let e = j + a * t + 0.7,
        o = e + t - 1.4,
        c = i[(a + +(n() < 0.2)) % 3] ?? 1;
      l ? s(e, j, o, M, c, !0, r) : s(j, e, M, o, c, !1, r);
    }
  } else if (u < 0.4) {
    s(j, j, M, M, n() < 0.5 ? 0 : 5, l);
    let e = (M - j) / 2 - 2;
    s(110 - e, 110 - e, 110 + e, 110 + e, n() < 0.7 ? 2 : 1, l, 0, e);
  } else if (u < 0.66) {
    let e = 78 + n() * 64,
      t = o(),
      r = o();
    l
      ? (s(j, j, e - 3, M, t, !0),
        s(e + 3, j, M, M, r, n() < 0.7),
        i.push({ x0: e, z0: 0, x1: e, z1: 220 }))
      : (s(j, j, M, e - 3, t, !1),
        s(j, e + 3, M, M, r, n() < 0.3),
        i.push({ x0: 0, z0: e, x1: 220, z1: e }));
  } else {
    let e = 84 + n() * 52,
      t = 80 + n() * 60;
    l
      ? (s(j, j, e - c, M, o(), !0),
        s(e + c, j, M, t - c, o(), n() < 0.5),
        s(e + c, t + c, M, M, o(), n() < 0.5))
      : (s(j, j, M, e - c, o(), !1),
        s(j, e + c, t - c, M, o(), n() < 0.5),
        s(t + c, e + c, M, M, o(), n() < 0.5));
  }
  let d,
    f = n() < 0.66;
  for (let r = 0; f && !d && r < 8; r++) {
    let r = n() < 0.5,
      a = r ? 74 : 62,
      o = r ? 62 : 74,
      s = n() < 0.5,
      c = n() < 0.5,
      l = 17.6,
      u = 16 + n() * 40,
      f = r ? (s ? l : 202.4 - a) : s ? u : 220 - u - a,
      p = r ? (c ? u : 220 - u - o) : c ? l : 202.4 - o,
      m = 1 / 0;
    for (let n = 0; n <= 1; n += 0.25)
      for (let r = 0; r <= 1; r += 0.25) m = Math.min(m, ea(e * 220 + f + a * n, t * 220 + p + o * r));
    if (m < 15) continue;
    d = { x0: f, z0: p, x1: f + a, z1: p + o, isAlongX: r, seed: n() };
    let h = f + a / 2,
      g = p + o / 2;
    i.push(r ? { x0: s ? 0 : 220, z0: g, x1: h, z1: g } : { x0: h, z0: c ? 0 : 220, x1: h, z1: g });
  }
  return { fields: r, yard: d, lanes: i };
}
var na = [];
for (let e = 0; e < 7; e++) for (let t = 0; t < 7; t++) na.push(ta(t, e));
function ra(e, t) {
  let n = na[ii(t, 7) * 7 + ii(e, 7)];
  if (!n) throw Error(`no square ${e}, ${t}`);
  return n;
}
var ia = (e, t, n) => {
    let r = Math.max(n.x0 - e, e - n.x1),
      i = Math.max(n.z0 - t, t - n.z1);
    return r > 0 || i > 0 ? -Math.hypot(Math.max(r, 0), Math.max(i, 0)) : -Math.max(r, i);
  },
  aa = (e, t, n) => {
    let r = n.x1 - n.x0,
      i = n.z1 - n.z0,
      a = Math.min(1, Math.max(0, ((e - n.x0) * r + (t - n.z0) * i) / (r * r + i * i)));
    return Math.hypot(e - n.x0 - r * a, t - n.z0 - i * a);
  },
  oa = (e, t) => e * Math.sin((t / 220) * Math.PI * 2);
function sa(e, t, n) {
  let r = Math.floor(e / 220),
    i = Math.floor(t / 220),
    a = ra(r, i),
    o = e - r * 220,
    s = t - i * 220;
  ((n.field = void 0), (n.edge = -99));
  for (let e of a.fields) {
    let t = e.bend ? oa(e.bend, e.isAlongZ ? s : o) : 0,
      r = ia(e.isAlongZ ? o - t : o, e.isAlongZ ? s : s - t, e);
    (e.bend && (r = Math.min(r, o - j, M - o, s - j, M - s)),
      e.round && (r = e.round - Math.hypot(o - (e.x0 + e.x1) / 2, s - (e.z0 + e.z1) / 2)),
      e.round && r < 0
        ? (n.edge = Math.min(n.edge, -r))
        : (e.round || r > n.edge) && ((n.edge = r), (n.field = e)));
  }
  ((n.creek = ea(e, t)), (n.edge = Math.min(n.edge, n.creek - 9)), (n.lane = 99));
  for (let e of a.lanes) n.lane = Math.min(n.lane, aa(o, s, e));
  return (
    (n.edge = Math.min(n.edge, n.lane - 2.6)),
    (n.yard = a.yard ? ia(o, s, a.yard) : -99),
    (n.edge = Math.min(n.edge, -n.yard - 1.5)),
    n
  );
}
var ca = () => ({ edge: 0, lane: 0, yard: 0, creek: 0 }),
  N = 0.1,
  la = 260;
function ua(e) {
  let t = (e * 0x9e3779b1) >>> 0 || 1;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    return (((e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e) ^ (e >>> 14)) >>> 0) / 4294967296;
  };
}
var da = new Map(),
  eo = { x: 0, z: -40 },
  to = [
    [13, 32],
    [70, 140],
  ],
  no = ca(),
  ro = ({ x: e, z: t }, n, r) => {
    for (let i = n / N; i < r / N; i += 4) if (sa(e[i] ?? 0, t[i] ?? 0, no).yard > 14) return !0;
    return !1;
  };
function io(e) {
  let t = Math.ceil(la / N) + 2,
    n = new Float64Array(t),
    r = new Float64Array(t),
    i = ua(e),
    a = eo.x,
    o = eo.z,
    s = -Math.PI / 2 + (i() - 0.5) * 0.5,
    c = 0,
    l = 0,
    u = 6,
    d = 17,
    f = 7;
  for (let e = 0; e < t; e++) {
    ((n[e] = a), (r[e] = o));
    for (let [t, i] of to) if (e === i / N && !ro({ x: n, z: r }, t, i)) return;
    let t = e * N;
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
      (s += c * N),
      (a += Math.cos(s) * u * N),
      (o += Math.sin(s) * u * N));
  }
  return { x: n, z: r };
}
function ao(e) {
  for (let t = 0; ; t++) {
    let n = io(e + t * 7919);
    if (n) return n;
  }
}
function oo(e, t) {
  let n = Math.min(e.length - 2, Math.max(0, t / N)),
    r = Math.floor(n),
    i = e[r] ?? 0;
  return i + ((e[r + 1] ?? i) - i) * (n - r);
}
var so = 1.5;
function P(e, t, n) {
  var r = da.get(e);
  let i = (r || (da.size > 8 && da.clear(), (r = ao(e)), da.set(e, r)), r);
  return (
    (n.x = oo(i.x, t)),
    (n.z = oo(i.z, t)),
    (n.vx = (oo(i.x, t + 0.2) - n.x) / 0.2),
    (n.vz = (oo(i.z, t + 0.2) - n.z) / 0.2),
    (n.leanX = (oo(i.x, t + so) - n.x) * 0.9),
    (n.leanZ = (oo(i.z, t + so) - n.z) * 0.9),
    n
  );
}
function co() {
  return { x: 0, z: 0, vx: 0, vz: 0, leanX: 0, leanZ: 0 };
}
var F = (function (e) {
    return ((e[(e.Ground = 0)] = `Ground`), (e[(e.Air = 1)] = `Air`), (e[(e.Lifted = 2)] = `Lifted`), e);
  })({}),
  I = {
    topSpeed: 28,
    roadTopSpeed: 31,
    boostTopSpeed: 38,
    reverseSpeed: 8,
    push: 17,
    boostPush: 7.5,
    brake: 19,
    coast: 4.5,
    grip: 5.6,
    driftGrip: 2.1,
    driftTurn: 3.1,
    driftDrag: 9,
    driftFills: 3.2,
    cornering: 35,
    looseGrip: 1.1,
    gravity: 21,
    rideHeight: 0,
    boostSeconds: 2.6,
    boostRefillSeconds: 7,
  },
  L = {
    windUp: 0.95,
    lunge: 0.3,
    closing: 0.14,
    speed: 15,
    cooldown: 2.4,
    along: 3.4,
    across: 3.7,
    pass: 8,
    counterShove: 13,
    counterHop: 10.4,
    missLoose: 0.9,
    shove: 21,
    hop: 4.6,
    spin: 1.6,
    shoveLoose: 0.95,
    slides: 1.5,
    slidesNear: 31,
  };
function lo(e, t, n) {
  return {
    position: new w(e, A(e, t), t),
    velocity: new w(),
    yaw: n,
    yawRate: 0,
    steer: 0,
    mode: 0,
    modeAt: -10,
    boost: 1,
    isBoosting: !1,
    isDrifting: !1,
    loose: 0,
    slamAt: -1,
    slamSide: 0,
    slamLanded: !1,
    shovedAt: -10,
    shovedBy: -1,
    liftAngle: 0,
    liftRadius: 0,
    tumbleTurns: 0,
    flightSeconds: 1,
    rolls: 0,
    leans: 0,
    at: 0,
  };
}
var R = co(),
  z = new w(),
  uo = new w(),
  es = (e, t, n) => Math.min(n, Math.max(t, e)),
  ts = (e, t, n) => (e < t ? Math.min(t, e + n) : Math.max(t, e - n)),
  ns = 1.9,
  rs = 50;
function is(e, t, n, r, i) {
  P(n, r, R);
  let a = es(t / ns, 0, 1),
    o = e.liftAngle + 1.05 * t + 0.06 * t * t,
    s = e.liftRadius + (19 - e.liftRadius) * Math.min(1, t * 1.6) + a * a * 13,
    c = 3 * t + 36 * a * a * (3 - 2 * a),
    l = Math.min(1, c / 165);
  return (
    i.set(R.x + R.leanX * l + Math.cos(o) * s, c, R.z + R.leanZ * l + Math.sin(o) * s),
    (i.y += A(i.x, i.z)),
    i
  );
}
var as = 24,
  os = 1.9,
  ss = (e) => (Math.abs(e) > 720 ? -Math.sign(e) : 0);
function cs(e, t) {
  let n = Math.abs(e) - 720;
  if (n <= 0) return t;
  let r = I.boostTopSpeed * Math.max(0, 1 - n / as);
  return Math.sign(e) * Math.min(Math.sign(e) * t, r);
}
var ls = new w();
function us(e, t, n, r) {
  let { now: i } = n;
  e.at = i;
  let a = n.stormSeconds >= 0;
  if ((a && P(n.seed, n.stormSeconds, R), e.mode === 2)) {
    ds(e, t, n, r);
    return;
  }
  let { position: o, velocity: s } = e,
    c = e.mode === 0;
  ((i - e.shovedAt < L.slides && Math.hypot(o.x - R.x, o.z - R.z) < L.slidesNear) ||
    (e.loose = Math.max(0, e.loose - r)),
    z.set(-Math.sin(e.yaw), 0, -Math.cos(e.yaw)),
    uo.set(-z.z, 0, z.x));
  let l = e.slamAt < 0 ? 99 : i - e.slamAt;
  if ((t.slamLeft || t.slamRight) && l > L.cooldown && c && !n.isHeld)
    ((e.slamAt = i), (e.slamSide = t.slamRight ? 1 : -1), (e.slamLanded = !1));
  else if (e.slamAt >= 0 && c) {
    let t = l,
      n = t - r;
    n < L.windUp && t >= L.windUp && s.addScaledVector(uo, e.slamSide * L.speed);
    let i = L.windUp + L.lunge;
    n < i && t >= i && !e.slamLanded && (e.loose = Math.max(e.loose, L.missLoose));
  }
  let u = l >= L.windUp && l < L.windUp + L.lunge,
    d = s.x * z.x + s.z * z.z,
    f = s.x * uo.x + s.z * uo.z,
    p = ei(o.x, o.z),
    m = n.isHeld ? 0 : t.throttle,
    h = !n.isHeld && t.boost && e.boost > 0.01;
  if (
    ((e.isBoosting = h),
    (e.boost = es(
      e.boost +
        (h
          ? -r / I.boostSeconds
          : (r / I.boostRefillSeconds) * (e.isDrifting && Math.abs(f) > 4 ? I.driftFills : 1)),
      0,
      1,
    )),
    (e.isDrifting = t.drift && c && Math.abs(d) > 6),
    (e.steer = ts(e.steer, t.steer, r * (e.steer * (t.steer - e.steer) < 0 ? 10 : 4.5))),
    c)
  ) {
    let t = h ? I.boostTopSpeed : p ? I.roadTopSpeed : I.topSpeed,
      n = h ? 1 : m;
    if (n > 0) {
      if (d < 0) d += I.brake * r;
      else if (d < t) {
        let e = 1 - (d / t) ** 2.2;
        d = Math.min(t, d + (I.push * n * e + (h ? I.boostPush : 0)) * r);
      } else d = ts(d, t, 7 * r);
    } else
      d =
        n < 0
          ? d > 0.5
            ? Math.max(0, d - I.brake * r)
            : Math.max(-I.reverseSpeed, d - I.push * r)
          : ts(d, 0, I.coast * r);
    e.isDrifting && (d = ts(d, 0, I.driftDrag * r));
    let i = Math.abs(d),
      a = u ? 0.4 : e.loose > 0 ? I.looseGrip : e.isDrifting ? I.driftGrip : I.grip,
      o = f * Math.max(0, 1 - a * r);
    (u ||
      (d =
        Math.sign(d) *
        Math.min(
          Math.sqrt(d * d + f * f - o * o),
          Math.abs(d) + Math.abs(f - o) * (e.isDrifting ? 0.3 : 0.75),
        )),
      (f = o));
    let s =
        (e.isDrifting
          ? Math.min(I.driftTurn, i * 0.3)
          : Math.min(i * 0.18, 1.8, Math.max(1.12, I.cornering / Math.max(i, 1)))) *
        (e.loose > 0 ? 0.6 : 1),
      c = -e.steer * s * (d < -0.5 ? -1 : 1);
    e.yawRate = ts(e.yawRate, c, (e.loose > 0 ? 4 : e.isDrifting ? 13 : 7.5) * r);
  } else if (((e.yawRate = ts(e.yawRate, -t.steer * 1.4, 6 * r)), e.tumbleTurns === 0)) {
    f += t.steer * 13 * r;
    let e = (h ? 15 : 4 * m) * r;
    (e < 0 || d < I.boostTopSpeed) && (d = Math.min(d + e, Math.max(d, I.boostTopSpeed)));
  }
  let g = ss(o.x),
    _ = ss(o.z);
  if (c && (g !== 0 || _ !== 0) && z.x * g + z.z * _ < 0.35) {
    let t = z.z * g - z.x * _,
      n = Math.abs(t) > 0.05 ? Math.sign(t) : e.steer > 0 ? -1 : 1;
    e.yawRate = ts(e.yawRate, n * os, 9 * r);
  }
  e.yaw += e.yawRate * r;
  let ee = s.y;
  if ((s.set(z.x * d + uo.x * f, ee, z.z * d + uo.z * f), a && !n.isHeld)) {
    let t = R.x - o.x,
      n = R.z - o.z,
      a = Math.sqrt(t * t + n * n) || 1,
      l = es((92 - a) / 70, 0, 1),
      u = e.loose > 0 && i - e.shovedAt < L.slides ? (a < L.slidesNear ? 3.2 : 2) : 1,
      d = l * l * (c ? 7 * u : 5) * r,
      f = t / a,
      p = n / a;
    if (
      ((s.x += (f * 0.8 - p * -0.75) * d),
      (s.z += (p * 0.8 + f * -0.75) * d),
      a < 22 && o.y - A(o.x, o.z) < 12)
    ) {
      ((e.mode = 2),
        (e.modeAt = i),
        (e.liftAngle = Math.atan2(-n, -t)),
        (e.liftRadius = a),
        (e.slamAt = -1),
        (e.rolls = 0),
        (e.loose = 0));
      return;
    }
  }
  ((s.x = cs(o.x, s.x)), (s.z = cs(o.z, s.z)), (o.x += s.x * r), (o.z += s.z * r));
  let v = A(o.x, o.z);
  if (c) {
    let t = (v - o.y) / r;
    t < s.y - I.gravity * r - 2.6 && s.y > 0.6
      ? ((e.mode = 1), (e.modeAt = i), (e.tumbleTurns = 0), (o.y += s.y * r))
      : ((o.y = v), (s.y = es(t, -14, 14)));
  } else if (
    ((s.y -= I.gravity * r),
    (o.y += s.y * r),
    o.y <= v &&
      ((o.y = v),
      (s.y = 0),
      (e.mode = 0),
      (e.modeAt = i),
      e.rolls !== 0 && ((e.rolls = 0), (e.loose = L.shoveLoose)),
      e.tumbleTurns !== 0))
  ) {
    if (a) {
      let e = R.x + R.vx * 1.5 - o.x,
        t = R.z + R.vz * 1.5 - o.z,
        n = Math.sqrt(e * e + t * t) || 1;
      ((s.x = R.vx * 0.9 + (e / n) * 7), (s.z = R.vz * 0.9 + (t / n) * 7));
    }
    ((e.yaw = Math.atan2(-s.x, -s.z)), (e.yawRate = 0), (e.loose = 0), (e.boost = 1), (e.tumbleTurns = 0));
  }
}
function ds(e, t, n, r) {
  let i = n.now - e.modeAt;
  (ls.copy(e.position),
    is(e, i, n.seed, Math.max(0, n.stormSeconds), e.position),
    e.velocity.subVectors(e.position, ls).divideScalar(r),
    (e.yaw = Math.atan2(-e.velocity.x, -e.velocity.z)),
    (e.boost = 1));
  let a = i > 0.7 && (t.boost || t.drift || t.slamLeft || t.slamRight);
  if (i < 1.9 && !a && n.stormSeconds >= 0) return;
  e.velocity.y = 9;
  let o = Math.max(1, e.position.y - A(e.position.x, e.position.z));
  ((e.flightSeconds = (9 + Math.sqrt(81 + 2 * I.gravity * o)) / I.gravity),
    P(n.seed, Math.max(0, n.stormSeconds), R));
  let s = e.velocity.x - R.vx,
    c = e.velocity.z - R.vz,
    l = Math.sqrt(s * s + c * c) || 1,
    u = e.position.x + (R.vx * 0.9 + (s / l) * 15) * e.flightSeconds,
    d = e.position.z + (R.vz * 0.9 + (c / l) * 15) * e.flightSeconds;
  P(n.seed, Math.max(0, n.stormSeconds) + e.flightSeconds, R);
  let f = u - R.x,
    p = d - R.z,
    m = Math.sqrt(R.vx * R.vx + R.vz * R.vz) || 1,
    h = (f * R.vx + p * R.vz) / m;
  h > 0 && ((f -= (R.vx / m) * h * 0.85), (p -= (R.vz / m) * h * 0.85));
  let g = Math.sqrt(f * f + p * p) || 1,
    _ = Math.max(rs, g);
  ((e.velocity.x = (R.x + (f / g) * _ - e.position.x) / e.flightSeconds),
    (e.velocity.z = (R.z + (p / g) * _ - e.position.z) / e.flightSeconds),
    (e.tumbleTurns = 1),
    (e.mode = 1),
    (e.modeAt = n.now),
    (e.yawRate = 0));
}
var B = ne(() => ({
    name: `driving`,
    inputs: {
      throttle: m(-1, 1, {
        keys: { negative: [`KeyS`, `ArrowDown`], positive: [`KeyW`, `ArrowUp`] },
        gamepad: { negative: [o.LeftTrigger], positive: [o.RightTrigger] },
        displayName: `Drive and brake`,
      }),
      steer: m(-1, 1, {
        keys: { negative: [`KeyA`, `ArrowLeft`], positive: [`KeyD`, `ArrowRight`] },
        gamepad: a.LeftStickX,
        displayName: `Steer`,
      }),
      boost: g({
        keys: [`ShiftLeft`],
        gamepad: [o.South],
        touch: { label: `Boost` },
        displayName: `Boost`,
      }),
      drift: g({ keys: [`Space`], gamepad: [o.West], touch: { label: `Slide` }, displayName: `Drift` }),
      slamLeft: g({ keys: [`KeyQ`], gamepad: [o.LeftShoulder], displayName: `Slam left` }),
      slamRight: g({ keys: [`KeyE`], gamepad: [o.RightShoulder], displayName: `Slam right` }),
      horn: g({ keys: [`KeyH`], gamepad: [o.North], displayName: `Horn` }),
    },
    actions: {
      slam: de({ keys: [], touch: { label: `Slam` } }),
      honk: de({ keys: [], touch: { label: `Horn` } }),
    },
    contexts: {
      car: ce({
        priority: 10,
        inputs: [`throttle`, `steer`, `boost`, `drift`, `slamLeft`, `slamRight`, `horn`],
      }),
    },
  })),
  ec = 0.06,
  V = ie(
    `stormCar`,
    {
      position: () => new w(),
      velocity: () => new w(),
      yaw: 0,
      yawRate: 0,
      steer: 0,
      mode: 0,
      modeAt: -10,
      boost: 1,
      isBoosting: !1,
      isDrifting: !1,
      loose: 0,
      slamAt: -1,
      slamSide: 0,
      slamLanded: !1,
      shovedAt: -10,
      shovedBy: -1,
      liftAngle: 0,
      liftRadius: 0,
      tumbleTurns: 0,
      flightSeconds: 1,
      rolls: 0,
      leans: 0,
      at: 0,
    },
    {
      predicted: {
        tolerance: {
          position: 0.35,
          velocity: 0.8,
          yaw: 0.03,
          yawRate: 0.1,
          steer: ec,
          modeAt: 0.02,
          boost: ec,
          loose: ec,
          slamAt: 0.02,
          liftAngle: 0.05,
          liftRadius: 0.5,
          flightSeconds: 0.1,
          leans: 0.3,
          at: 0.02,
        },
      },
      reach: l.Everyone,
      anyEntity: !0,
    },
  ),
  tc = ie(
    `horn`,
    { honkedAt: -10, hornOffAt: -10, down: 0 },
    { predicted: !0, reach: l.Everyone, anyEntity: !0 },
  ),
  nc = v(V, f),
  rc = v(V, O),
  ic = v(V, O, tc),
  ac = new w(0, 1, 0),
  oc = (e, t) => t.setFromAxisAngle(ac, e);
function sc(e, t, n) {
  t.has(i) ? se(e, t, V, n) : S(e, t, V, n);
}
function cc(e, t) {
  let n = rt(e),
    r = { honkedAt: n, hornOffAt: n };
  t.has(i) ? se(e, t, tc, r) : S(e, t, tc, r);
}
function lc(e, t, n) {
  let r = lo(n.x, n.z, n.yaw);
  (nn(e, t, { position: r.position.clone(), rotation: oc(n.yaw, new C()) }), sc(e, t, r));
}
function uc(e) {
  let t = it(e);
  if (!t) return;
  let [n] = b(e, t, V);
  return n;
}
var dc = { listed: !1 },
  el = { listed: !1 },
  tl = y({
    tickRate: 60,
    minTickRate: 60,
    maxPlayers: 12,
    textChat: !1,
    voice: !0,
    kinds: { lobby: dc, quick: el },
    queues: {
      quick: { kind: `quick`, minPlayers: 1, maxGroupSize: 12, waitForFullSeconds: 10, backfill: `manual` },
    },
    play: { own: `lobby` },
    buttons: { quick: { queue: `quick`, label: `Quick play` } },
  }),
  nl = [
    { id: `body.wagon`, kind: `body`, name: `Wagon`, model: `wagon` },
    { id: `body.pickup`, kind: `body`, name: `Pickup`, model: `pickup` },
    { id: `body.hatch`, kind: `body`, name: `Hatchback`, model: `hatch` },
  ],
  rl = [
    { id: `paint.red`, kind: `paint`, name: `Red`, color: `#dd2a1b`, panel: 0 },
    { id: `paint.orange`, kind: `paint`, name: `Orange`, color: `#ff8420`, panel: 11 },
    { id: `paint.blue`, kind: `paint`, name: `Blue`, color: `#2475ea`, panel: 3 },
    { id: `paint.yellow`, kind: `paint`, name: `Yellow`, color: `#f5c211`, panel: 1 },
    { id: `paint.teal`, kind: `paint`, name: `Teal`, color: `#13ab93`, panel: 0 },
    { id: `paint.bone`, kind: `paint`, name: `White`, color: `#eae6dc`, panel: 3 },
    { id: `paint.purple`, kind: `paint`, name: `Purple`, color: `#a722cf`, panel: 13 },
    { id: `paint.lime`, kind: `paint`, name: `Lime`, color: `#93c91f`, panel: 11 },
    { id: `paint.pink`, kind: `paint`, name: `Pink`, color: `#ff7fb0`, panel: 11 },
    { id: `paint.sky`, kind: `paint`, name: `Sky blue`, color: `#39c8f2`, panel: 0 },
    { id: `paint.rust`, kind: `paint`, name: `Brown`, color: `#6b3517`, panel: 12 },
    { id: `paint.tar`, kind: `paint`, name: `Black`, color: `#3d3f45`, panel: 11 },
  ],
  il = (e, t) => e.findIndex((e) => e.id === t),
  al = (e, t) => ((e % t) + t) % t,
  ol = (e) => nl[al(e, nl.length)],
  sl = (e) => rl[al(e, rl.length)],
  cl = 0.95,
  ll = 2.2,
  ul = 1.35,
  dl = 6,
  eu = 0.07,
  tu = 21,
  nu = 2,
  ru = 4,
  iu = () => ({
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: 0,
    yawRate: 0,
    mode: F.Ground,
    gives: 1,
    leans: 0,
    isLeaning: !1,
    left: 0,
  }),
  H = { x: 0, z: 0 };
function au(e, t) {
  let n = e.x - t.x,
    r = e.z - t.z,
    i = e.yaw - t.yaw,
    a = Math.abs(Math.cos(i)),
    o = Math.abs(Math.sin(i)),
    s = ll + ll * a + cl * o,
    c = cl + ll * o + cl * a,
    l = 1 / 0;
  for (let { yaw: i } of [e, t]) {
    let e = -Math.sin(i),
      t = -Math.cos(i),
      a = n * e + r * t,
      o = r * e - n * t;
    if (s - Math.abs(a) < l) {
      l = s - Math.abs(a);
      let n = a < 0 ? -1 : 1;
      ((H.x = e * n), (H.z = t * n));
    }
    if (c - Math.abs(o) < l) {
      l = c - Math.abs(o);
      let n = o < 0 ? -1 : 1;
      ((H.x = -t * n), (H.z = e * n));
    }
  }
  return l;
}
var ou = (e, t) => Math.max(-1, Math.min(1, (e + t) / 2 / ll));
function su(e, t) {
  let n = (t.x - e.x) * -Math.sin(e.yaw) - (t.z - e.z) * Math.cos(e.yaw),
    r = e.yaw - t.yaw,
    i = ll * Math.abs(Math.cos(r)) + cl * Math.abs(Math.sin(r));
  return ou(Math.max(-2.2, n - i), Math.min(ll, n + i));
}
function cu(e, t, n, r, i) {
  let a = n * Math.cos(e.yaw) - r * Math.sin(e.yaw);
  e.yawRate -= a * t * Math.min(i, 6) * 0.09;
}
function lu(e, t, n, r = eu) {
  for (let n = 0; n < t; n++) {
    let t = e[n];
    ((t.left = r), (t.isLeaning = !1));
  }
  for (let r = 0; r < dl; r++) {
    let i = !1;
    for (let a = 0; a < t; a++) for (let o = a + 1; o < t; o++) uu(e[a], e[o], n, r === 0) && (i = !0);
    if (!i) break;
  }
  for (let r = 0; r < t; r++) {
    let t = e[r];
    t.leans = t.isLeaning ? t.leans + n : Math.max(0, t.leans - n * 2);
  }
}
function uu(e, t, n, r) {
  if (e.mode === F.Lifted || t.mode === F.Lifted) return !1;
  let i = e.x - t.x,
    a = e.z - t.z,
    o = Math.abs(e.y - t.y) - ul;
  if (o > 0) return (r && td(e.y > t.y ? e : t, e.y > t.y ? t : e, o, n), !1);
  if (i * i + a * a >= 22.970000000000002) return !1;
  let s = au(e, t);
  if (s <= 0.001) return !1;
  let { x: c, z: l } = H,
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
      cu(e, su(e, t), c, l, r * d),
      cu(t, su(t, e), -c, -l, r * (1 - d)));
  }
  r &&
    ((e.isLeaning = t.isLeaning = !0),
    Math.min(e.leans, t.leans) > nu &&
      ((e.leans = t.leans = 0), (e.vx += c * ru), (e.vz += l * ru), (t.vx -= c * ru), (t.vz -= l * ru)));
  let p = Math.min(s * d, e.left),
    m = Math.min(s * (1 - d), t.left);
  return ((e.left -= p), (t.left -= m), (e.x += c * p), (e.z += l * p), (t.x -= c * m), (t.z -= l * m), !0);
}
var du = { x: 0, z: 0, yaw: 0 },
  ed = { x: 0, z: 0, yaw: 0 };
function td(e, t, n, r) {
  let i = e.vy - t.vy,
    a = (i + Math.sqrt(i * i + 42 * n)) / tu;
  ((du.x = e.x + e.vx * a),
    (du.z = e.z + e.vz * a),
    (du.yaw = e.yaw + e.yawRate * a),
    (ed.x = t.x + t.vx * a),
    (ed.z = t.z + t.vz * a),
    (ed.yaw = t.yaw + t.yawRate * a));
  let o = au(du, ed) + 0.15;
  if (o <= 0) return;
  let s = Math.min(e.left, (o * r) / Math.max(a, r)) * e.gives;
  ((e.left -= s), (e.x += H.x * s), (e.z += H.z * s));
}
var nd = (function (e) {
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
  })({}),
  rd = (function (e) {
    return (
      (e[(e.Cottonwood = 0)] = `Cottonwood`),
      (e[(e.Oak = 1)] = `Oak`),
      (e[(e.Cedar = 2)] = `Cedar`),
      (e[(e.Dead = 3)] = `Dead`),
      (e[(e.Willow = 4)] = `Willow`),
      e
    );
  })({}),
  id = {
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
function ad(e) {
  let t = e;
  return () => (t = (t * 16807) % 0x7fffffff) / 0x7fffffff;
}
var od = 4,
  sd = (function () {
    let e = ad(90210),
      t = (t) => (e() - 0.5) * 2 * t,
      n = [],
      r = new Map(),
      i = (t, i, a, o, s, c, l = 0, u = e()) => {
        let d = r.get(t) ?? 0;
        (r.set(t, d + 1),
          n.push({
            kind: t,
            look: l,
            x: i,
            y: A(i, a),
            z: a,
            yaw: o,
            size: s,
            reach: c,
            slot: d,
            seed: u,
          }));
      },
      a = ca(),
      o = (t, n, r, o) => {
        (sa(t, n, a),
          Math.min(k(t), k(n)) < 10.5 ||
            a.lane < 3.4 ||
            a.creek < 2.6 ||
            i(3, t, n, e() * 6.28, o * (0.82 + e() * 0.42), 1.1, r));
      },
      s = ad(4711),
      c = (e, t, a, c, l, u) => {
        let d = e * Math.abs(u) + t * Math.abs(l),
          f = e * Math.abs(l) + t * Math.abs(u),
          p = Math.sin(d * 0.083 + f + 0.9) + 0.6 * Math.sin(d * 0.21 + f * 1.7),
          m = s() ** 1.6 * 4.2,
          h = (s() - 0.5) * 3.4,
          g = p < -0.95 || s() < 0.08,
          _ = s() < 0.34,
          ee = 0.34 + s() * 0.26,
          v = s() * 6.28,
          te = s(),
          ne = n.length;
        o(e, t, a, c * (0.97 + p * 0.16));
        let y = n[ne];
        y &&
          (g
            ? (n.pop(), r.set(3, y.slot))
            : ((y.x += l * m + Math.abs(u) * h), (y.z += u * m + Math.abs(l) * h), (y.y = A(y.x, y.z))),
          _ &&
            i(
              3,
              e + l * (2.4 - m * 0.4) + Math.abs(u) * 2.7,
              t + u * (2.4 - m * 0.4) + Math.abs(l) * 2.7,
              v,
              ee,
              0.7,
              a === 3 ? 2 : a,
              te,
            ));
      };
    for (let n = -4; n < od; n++)
      for (let r = -4; r < od; r++) {
        let s = ra(n, r),
          l = n * 220,
          u = r * 220,
          { yard: d } = s;
        if (d) {
          let n = (d.x0 + d.x1) / 2,
            r = (d.z0 + d.z1) / 2,
            a = d.isAlongX ? n < 110 : r < 110,
            s = a ? 1 : -1,
            c = d.isAlongX ? (s * Math.PI) / 2 : a ? 0 : Math.PI,
            f = d.seed < 0.5 ? 1 : -1,
            p = (e, t, a, p, m, h, g = 0) => {
              let _ = t - 37,
                ee = a * f,
                v = l + n + (d.isAlongX ? _ * s : ee),
                te = u + r + (d.isAlongX ? ee : _ * s);
              e === 3 ? o(v, te, g, m) : i(e, v, te, c + p, m, h, g);
            },
            m = d.seed < 0.62 ? 0 : d.seed < 0.82 ? 2 : 1;
          (p(0, 53, -13, e() < 0.5 ? Math.PI : Math.PI / 2, 0.98 + e() * 0.24, 7.5, m),
            p(1, 65, -23, 0, 0.95 + e() * 0.3, 3.4),
            e() < 0.5 && p(1, 65.5, -16, 0, 0.8 + e() * 0.2, 3.2),
            p(2, 19, 15, f > 0 ? -Math.PI / 2 : Math.PI / 2, 1, 5.5, +(e() < 0.6)),
            p(9, 50, 18, Math.PI, 1, 5.2, e() < 0.5 ? 2 : 0),
            p(10, 66, 3, e() * 6, 0.95 + e() * 0.15, 3.4),
            e() < 0.65 && p(10, 66, 10.5, e() * 6, 0.95 + e() * 0.15, 3.4),
            p(11, 31, 25, Math.PI / 2, 1, 1.6),
            p(12, 10, 25, 0.2 + t(0.3), 1, 2),
            e() < 0.7 && p(8, 32, -24, e() * 6, 0.95 + e() * 0.2, 1.8));
          for (let e = 0; e < 5; e++) p(6, 39 + (e % 3) * 1.75, 25 + Math.floor(e / 3) * 1.6, 0, 0.95, 1.5);
          (p(3, 8, 8, 0, 1.15, 1, 1),
            p(3, 29, 7 + e() * 3, 0, 1, 1, 1),
            p(3, 14, 29, 0, 1.1, 1, 0),
            e() < 0.5 && p(3, 12, -20, 0, 1, 1, e() < 0.3 ? 3 : 0));
          for (let e = 0; e < 11; e++)
            p(
              3,
              76 + t(1.2) + Math.sin(e * 2.4) * 1.5,
              -30 + e * 6 + t(1) + Math.sin(e * 4.1) * 1.4,
              0,
              0.95 + Math.sin(e * 1.9) * 0.2,
              1,
              e % 3 == 1 ? 0 : 2,
            );
        }
        if (e() < 0.5) {
          let n = e() < 0.5,
            r = e() < 0.5 ? ri + 1.5 : 220 - ri - 1.5,
            i = e() < 0.4 ? 2 : e() < 0.6 ? 0 : 1,
            a = 24 + e() * 60,
            o = a + 50 + e() * 90;
          for (let s = a; s < Math.min(o, 198); s += i === 2 ? 5.4 : 8.6) {
            if (e() < 0.12) continue;
            let a = r + t(0.8),
              o = r < 110 ? 1 : -1;
            c(l + (n ? a : s + t(1)), u + (n ? s + t(1) : a), e() < 0.06 ? 3 : i, 1, n ? o : 0, n ? 0 : o);
          }
        }
        for (let t of s.lanes) {
          if (Math.hypot(t.x1 - t.x0, t.z1 - t.z0) < 150) continue;
          let n = t.x0 === t.x1;
          for (let r = 26; r < 196; r += 13 + e() * 34) {
            let i = (e() < 0.5 ? -1 : 1) * 4.4;
            o(l + (n ? t.x0 + i : r), u + (n ? r : t.z0 + i), e() < 0.62 ? 1 : e() < 0.3 ? 3 : 0, 1.02);
          }
        }
        for (let n of s.fields) {
          if (n.crop === ti.Pasture && !n.round && e() < 0.55) {
            let t = n.x0 + (n.x1 - n.x0) * (0.25 + e() * 0.5),
              r = n.z0 + (n.z1 - n.z0) * (0.25 + e() * 0.5);
            (o(l + t, u + r, 1, 1.3), e() < 0.4 && i(8, l + t + 16, u + r + 9, e() * 6, 1, 1.8));
          }
          if (n.crop !== ti.Hay) continue;
          let r = n.isAlongZ ? n.x1 - n.x0 : n.z1 - n.z0,
            s = n.isAlongZ ? n.z1 - n.z0 : n.x1 - n.x0;
          for (let o = 10; o < r - 8; o += 13.2)
            for (let r = 10 + e() * 14; r < s - 10; r += 21 + e() * 17) {
              let s = Math.round(((n.isAlongZ ? n.x0 : n.z0) + o) / 6.6) * 6.6,
                c = l + (n.isAlongZ ? s : n.x0 + r),
                d = u + (n.isAlongZ ? n.z0 + r : s);
              (sa(c, d, a),
                a.edge < 3 ||
                  a.field !== n ||
                  i(6, c, d, (n.isAlongZ ? 0 : Math.PI / 2) + t(0.35), 0.95 + e() * 0.2, 1.5));
            }
        }
      }
    let l = od * 220 - 30;
    for (let t of [!0, !1])
      for (let n = -l; n < l; n += 6.2 + e() * 5) {
        if (Math.sin(n * 0.021 + (t ? 1 : 4)) + Math.sin(n * 0.057) > 1.05) continue;
        let r = t ? oi(n) : si(n),
          i = (e() < 0.5 ? -1 : 1) * (4 + e() * 5.4),
          a = e(),
          s = a < 0.44 ? 4 : a < 0.8 ? 0 : a < 0.95 ? 1 : 3;
        o(t ? n : r + i, t ? r + i : n, s, 1);
      }
    for (let e = -3; e <= 3; e++)
      for (let t = -748; t <= 748; t += 44) k(t) < 12 || i(4, e * 220 + 8.6, t, 0, 1, 0.7);
    for (let t = -3; t <= 3; t++)
      for (let n of [-1, 1])
        for (let r of [!0, !1]) {
          let o = e() < 0.4;
          for (let s = -700; s <= 700; s += 3.6) {
            if ((e() < 0.03 && (o = !o), o || k(s) < 15)) continue;
            let c = t * 220 + n * 11.6,
              l = r ? c : s,
              u = r ? s : c;
            (sa(l, u, a), a.lane < 5 || a.creek < 4.4 || i(5, l, u, r ? 0 : Math.PI / 2, 1, 1.9));
          }
        }
    for (let [t, n] of [
      [27, -238],
      [-196, -88],
      [205, 126],
      [-190, 205],
      [262, 30],
    ])
      i(7, t, n, e() * 1.5, 0.95 + e() * 0.2, 4.6);
    for (let [n, r] of [
      [-150, -735],
      [-700, -420],
      [420, -730],
      [745, -60],
      [610, 560],
      [-60, 740],
      [-650, 520],
      [-760, 40],
    ]) {
      let a = Math.abs(r) > Math.abs(n),
        o = (e, t, o, s, c, l, u = 0) =>
          i(e, n + (a ? t : o), r + (a ? o : t), s + (a ? 0 : Math.PI / 2), c, l, u);
      (o(7, 44 + e() * 30, 20 + e() * 20, 0, 1.45, 6), o(13, -46, 8, 0, 1 + e() * 0.2, 9));
      for (let e = 0; e < 4; e++) o(10, -28 + e * 7.6, 10, 0, 1.5, 5);
      o(14, 12 + e() * 10, -14, 0, 1.1, 6);
      for (let n = 0; n < 11; n++)
        o(
          n % 6 == 5 ? 0 : 2,
          -90 + n * 17 + t(4),
          t(26),
          e() < 0.5 ? 0 : Math.PI / 2,
          1 + e() * 0.25,
          7,
          +(e() < 0.6),
        );
      for (let o = 0; o < 16; o++)
        i(3, n + t(a ? 120 : 36), r + t(a ? 36 : 120), e() * 6, 1 + e() * 0.4, 1.1, o % 3);
    }
    return n;
  })(),
  cd = 40,
  ld = (e, t) => Math.floor(e / cd) * 4096 + Math.floor(t / cd),
  ud = new Map();
sd.forEach((e, t) => {
  let n = ld(e.x, e.z),
    r = ud.get(n);
  r ? r.push(t) : ud.set(n, [t]);
});
function dd(e, t, n) {
  for (let r = -1; r <= 1; r++)
    for (let i = -1; i <= 1; i++) for (let a of ud.get(ld(e + r * cd, t + i * cd)) ?? []) n(a);
}
var ef = co();
function tf(e, t) {
  let n = new Float64Array(sd.length).fill(1 / 0);
  for (let r = 0; r <= t; r += 0.2)
    (P(e, r, ef),
      dd(ef.x, ef.z, (e) => {
        let t = sd[e];
        t &&
          n[e] === 1 / 0 &&
          Math.hypot(t.x - ef.x, t.z - ef.z) < id[t.kind] &&
          (n[e] = r + t.seed * 0.35);
      }));
  return n;
}
var U = { throttle: 0, steer: 0, drift: !1, boost: !1, slamLeft: !1, slamRight: !1 };
function nf(e) {
  ((U.throttle = x(e, B.inputs.throttle)),
    (U.steer = x(e, B.inputs.steer)),
    (U.drift = x(e, B.inputs.drift)),
    (U.boost = x(e, B.inputs.boost)),
    (U.slamLeft = x(e, B.inputs.slamLeft)),
    (U.slamRight = x(e, B.inputs.slamRight)));
}
var rf = [],
  af = [];
function of(e, t) {
  return !e || e.phase === T.Ready ? -1 : Math.max(0, t - e.startedAt);
}
function sf(e) {
  let t = rt(e),
    n = ir(e.world)?.get(D),
    r = { now: t, seed: n?.seed ?? 1, stormSeconds: of(n, t), isHeld: n?.phase !== T.Storm };
  e.updateEachPredicted(nc, ([t], n) => {
    (nf(n), us(t, U, r, e.deltaSeconds));
  });
  let i = 0;
  (nt(e.world, rc, ([e], n) => {
    let r = Math.min(0.5, Math.max(0, t - e.at)),
      { position: a, velocity: o } = e,
      s = (rf[i] ??= iu());
    ((af[i++] = n),
      (s.vx = o.x),
      (s.vy = o.y),
      (s.vz = o.z),
      (s.x = a.x + s.vx * r),
      (s.y = a.y + (e.mode === F.Air ? s.vy * r : 0)),
      (s.z = a.z + s.vz * r),
      (s.yaw = e.yaw + e.yawRate * r),
      (s.yawRate = e.yawRate),
      (s.mode = e.mode),
      (s.leans = e.leans));
  }),
    lu(rf, i, e.deltaSeconds),
    e.updateEachPredicted(nc, ([e, t], n) => {
      let r = rf[af.indexOf(n)];
      (r && r.leans !== e.leans && (e.leans = r.leans),
        r &&
          (r.x !== e.position.x || r.z !== e.position.z) &&
          ((e.position.x = r.x),
          (e.position.z = r.z),
          (e.velocity.x = r.vx),
          (e.velocity.z = r.vz),
          (e.yawRate = r.yawRate),
          e.mode === F.Ground && (e.position.y = A(r.x, r.z))),
        t.position.copy(e.position),
        oc(e.yaw, t.rotation));
    }));
}
var cf = 82,
  lf = 126,
  uf = 9,
  df = 0.5,
  ep = 3,
  W = co();
function tp(e, t, n, r) {
  for (let i = 0; i <= uf; i += df) {
    P(e, t + i, W);
    let a = Math.hypot(W.x - n, W.z - r);
    if (a < cf || a > lf) return i;
  }
  return uf;
}
function np(e, t, n, r) {
  return (P(e, t, W), Math.atan2(n - W.x, r - W.z));
}
function rp(e, t, n) {
  let r = ir(e)?.get(D),
    i = of(r, n);
  if (!r || i < 3) return lr(t);
  P(r.seed, i, W);
  let { x: a, z: o } = W,
    s = lr(t),
    c = -1 / 0;
  for (let n of [96, 108, 120])
    for (let l = 0; l < 24; l++) {
      let u = t * 0.8 + (l * Math.PI) / 12,
        d = a + Math.cos(u) * n,
        f = o + Math.sin(u) * n,
        p = Math.atan2(d - a, f - o),
        m = (ap(e, t, d, f) ? 100 : 0) + tp(r.seed, i, d, f) + (ip(d, f, p) ? 4 : 0);
      m <= c || ((c = m), (s = { x: d, z: f, yaw: p }));
    }
  return s;
}
function ip(e, t, n) {
  let r = !0;
  for (let i = -8; i <= 40; i += 6) {
    let a = e - Math.sin(n) * i,
      o = t - Math.cos(n) * i;
    dd(a, o, (e) => {
      let t = sd[e];
      t && Math.hypot(t.x - a, t.z - o) < t.reach + 3 && (r = !1);
    });
  }
  return r;
}
function ap(e, t, n, r) {
  let i = !0;
  return (
    dd(n, r, (e) => {
      let t = sd[e];
      t && Math.hypot(t.x - n, t.z - r) < t.reach + 5 && (i = !1);
    }),
    nt(e, rc, ([e, a]) => {
      a.seat !== t && Math.hypot(e.position.x - n, e.position.z - r) < 14 && (i = !1);
    }),
    i
  );
}
var G = ie(`lateCar`, { cameAt: 0, seenAt: 0, isShowing: !1 }, { reach: l.Authority }),
  op = v(G, V, O),
  sp = 90,
  cp = (e) => {
    let { throttle: t, steer: n, boost: r, drift: i, slamLeft: a, slamRight: o } = B.inputs;
    return x(e, t) !== 0 || x(e, n) !== 0 || [r, i, a, o].some((t) => x(e, t));
  };
function lp(e) {
  let t = rt(e),
    n = ir(e.world)?.get(D),
    r = n?.phase === T.Storm,
    i = n?.phase === T.Ready && ue(e.world, el);
  for (let t of tt(e, dp.commands.pageShows)) {
    let [n] = b(e.world, t.player, V);
    (n?.has(G) && S(e, n, G, { isShowing: !0 }), t.accept());
  }
  let a = [];
  nt(e.world, op, ([e, , { seat: t }], n) => {
    a.push({ entity: n, seat: t, cameAt: e.cameAt, seenAt: e.seenAt, isShowing: e.isShowing });
  });
  for (let { entity: o, seat: s, cameAt: c, seenAt: l, isShowing: u } of a) {
    let a = ct(e.world).find((t) => b(e.world, t, V)[0] === o),
      d = !!a && le(e, a);
    if ((!r && !i) || cp(o)) {
      en(e, o, G);
      continue;
    }
    if ((d && l === 0 && S(e, o, G, { seenAt: t }), !r || d || u || t - c > sp)) continue;
    let f = t - n.startedAt;
    if (f <= 3) continue;
    let { position: p, yaw: m } = o.get(V);
    if (tp(n.seed, f, p.x, p.z) >= Math.min(ep, 180 - f)) {
      let t = np(n.seed, f, p.x, p.z);
      Math.abs(Math.sin((t - m) / 2)) > 0.1 && sc(e, o, { yaw: t });
    } else lc(e, o, rp(e.world, s, t));
  }
}
function up(e, t) {
  let n = new Set(),
    r = new Set();
  nt(e, rc, ([, { paint: e, isPerson: t }]) => {
    (n.add(e), t && r.add(e));
  });
  for (let e of [n, r]) for (let n = t; n < rl.length; n++) if (!e.has(n)) return n;
  return 0;
}
var dp = ne(() => ({
    name: `cars`,
    commands: { pageShows: te({}, { refusals: [] }) },
    onPlayerJoin: ({ step: e, player: t }) => {
      let n = cr(e.world),
        r = dt(t, c)?.role === u.Bot,
        i = (function (e, t, n) {
          let r = lo(t.x, t.z, t.yaw);
          return tn(e, {
            position: r.position.clone(),
            rotation: oc(t.yaw, new C()),
            traits: [V(r), tc, O(n)],
          });
        })(e, rp(e.world, n, rt(e)), {
          seat: n,
          name: st(t),
          paint: up(e.world, r ? 2 : 0),
          body: n % nl.length,
          isPerson: !r,
        });
      (function (e, t, n) {
        _(e, t, n, {
          simulation: d.Predicted,
          context: B.contexts.car,
          viewTarget: !0,
          poseTolerance: { position: 0.4, rotationRadians: 0.05 },
          smoothing: { snapDistance: 14 },
        });
      })(e, t, i);
      let a = ir(e.world)?.get(D)?.phase === T.Storm;
      !r && (a || ue(e.world, el)) && p(e, i, G, { cameAt: rt(e) });
    },
    onPlayerLeave: ({ step: e, player: t }) => {
      for (let n of b(e.world, t, V)) ae(e, n);
    },
    systems: [
      re({ name: `placeLate`, phase: s.Rules, answers: [`pageShows`], run: lp }),
      re({ name: `drive`, phase: s.Physics, before: [ee.systems.physics], predicted: !0, run: sf }),
    ],
  })),
  K = {},
  em = (e) => dt(e, r)?.state === n.Held;
function tm(e, t) {
  let [n] = b(e.world, t, O);
  return n?.get(O)?.seat ?? -1;
}
function nm(e) {
  let t = lt(e.world)?.leaderPlayerId,
    n = K.TAKE_MAKER,
    r = ct(e.world).find((e) => (t ? ot(e) === t : n && st(e) === n));
  return !r || em(r) ? -1 : tm(e, r);
}
function rm(e, t) {
  if (!t) return e;
  let n = new Set(
      t.flatMap(({ members: e }) => e.filter(({ isBackfill: e }) => !e).map(({ playerId: e }) => e)),
    ),
    r = e.filter((e) => n.has(e));
  return r.length > 0 ? r : e;
}
function im({ since: e, sinceShown: t, isAssembled: n, isAllShown: r }) {
  return (n && r) || t >= 10 || e >= 25;
}
function am(e) {
  let t = at(e),
    n = ct(e.world).filter((e) => dt(e, c)?.role !== u.Bot),
    r = rm(n.map(ot), t?.groups),
    i = n.filter((e) => r.includes(ot(e))),
    a = i.filter((t) => le(e, t)).length;
  return { isAssembled: !t || t.assembled !== null, isShown: a > 0, isAllShown: a === i.length };
}
var om = co();
function sm(e) {
  let t = [];
  return (
    nt(e.world, rc, ([e, n], r) => {
      t.push({
        entity: r,
        seat: n.seat,
        x: e.position.x,
        z: e.position.z,
        yaw: e.yaw,
        mode: e.mode,
        isFalling: e.mode === F.Air && e.tumbleTurns !== 0,
        slamAt: e.slamAt,
        slamSide: e.slamSide,
        slamLanded: e.slamLanded,
        shovedAt: e.shovedAt,
        vx: e.velocity.x,
        vz: e.velocity.z,
        points: n.points,
        throws: n.throws,
        distance: n.distance,
        modeAt: e.modeAt,
        isPerson: n.isPerson,
      });
    }),
    t
  );
}
function cm(e, t, n) {
  for (let r of t) {
    let i = n - r.slamAt;
    if (
      r.slamAt < 0 ||
      r.slamLanded ||
      r.mode !== F.Ground ||
      i < L.windUp + L.closing ||
      i > L.windUp + L.lunge
    )
      continue;
    let a = -Math.sin(r.yaw),
      o = -Math.cos(r.yaw),
      s = -o,
      c = a,
      l,
      u = L.across;
    for (let e of t) {
      if (e === r || e.mode !== F.Ground) continue;
      let t = e.x - r.x,
        n = e.z - r.z,
        i = t * a + n * o,
        d = (t * s + n * c) * r.slamSide,
        f = (e.vx - r.vx) * a + (e.vz - r.vz) * o;
      Math.abs(f) > L.pass || Math.abs(i) > L.along || d < 0.2 || d > u || ((l = e), (u = d));
    }
    if (!l) continue;
    let { velocity: d } = lm(l.entity),
      f = n - l.slamAt;
    if (
      l.slamAt >= 0 &&
      !l.slamLanded &&
      f <= L.windUp + L.lunge &&
      ((r.x - l.x) * Math.cos(l.yaw) - (r.z - l.z) * Math.sin(l.yaw)) * l.slamSide > 0
    ) {
      let t = l.slamAt >= r.slamAt,
        i = t ? l : r,
        a = t ? r : l,
        o = L.counterShove * (t ? -r.slamSide : r.slamSide);
      (sc(e, i.entity, { slamAt: -1, slamLanded: !0 }),
        sc(e, a.entity, {
          velocity: d.clone().set(a.vx + s * o, L.counterHop, a.vz + c * o),
          mode: F.Air,
          modeAt: n,
          tumbleTurns: 0,
          rolls: -Math.sign(o),
          flightSeconds: (2 * L.counterHop) / I.gravity,
          yawRate: 0,
          loose: L.shoveLoose,
          shovedAt: n,
          shovedBy: i.seat,
          slamAt: -1,
          slamLanded: !0,
        }));
      continue;
    }
    let p = L.shove * r.slamSide;
    (sc(e, l.entity, {
      velocity: d.clone().set(l.vx + s * p, L.hop, l.vz + c * p),
      mode: F.Air,
      modeAt: n,
      tumbleTurns: 0,
      yawRate: -L.spin * r.slamSide,
      loose: L.shoveLoose,
      shovedAt: n,
      shovedBy: r.seat,
      slamAt: -1,
    }),
      sc(e, r.entity, {
        slamLanded: !0,
        velocity: d.clone().set(r.vx - s * p * 0.35, 0, r.vz - c * p * 0.35),
      }));
  }
}
function lm(e) {
  let t = e.get(V);
  if (!t) throw Error(`A car in the round has no state.`);
  return t;
}
var um = (e) => Number(K.TAKE_SEED ?? et(e, 0, 9972));
function dm(e, t, n, r) {
  S(e, t, D, {
    seed: um(e),
    phase: T.Ready,
    phaseAt: n,
    line: r,
    startedAt: n + (r === E.Off ? 5 : 10),
    leader: -1,
    second: -1,
    third: -1,
    leaderDistance: 0,
    winner: -1,
  });
  let i = sm(e).sort((e, t) => Number(t.isPerson) - Number(e.isPerson) || e.seat - t.seat);
  for (let [t, n] of i.entries())
    (lc(e, n.entity, lr(t)), S(e, n.entity, O, { seat: t, points: 0, throws: 0, distance: 999 }));
}
function eh(e, t, n) {
  let r = nm(e);
  S(e, t, D, { starter: r });
  for (let i of tt(e, rh.commands.start)) {
    let { line: a, quick: o, phase: s, isQuick: c } = t.get(D),
      l = s === T.Over && !c;
    a !== E.Waiting && !l
      ? i.refuse(`already-started`)
      : ln(o)
        ? i.refuse(`searching`)
        : r >= 0 && tm(e, i.player) !== r
          ? i.refuse(`not-the-maker`)
          : (l ? dm(e, t, n, E.Off) : S(e, t, D, { line: E.Off, phaseAt: n, startedAt: n + 5 }),
            i.accept());
  }
}
function th(e, t) {
  for (let n of tt(e, rh.commands.drivers)) {
    let { line: r, starter: i } = t.get(D);
    r !== E.Waiting || ue(e.world, el)
      ? n.refuse(`already-started`)
      : i >= 0 && tm(e, n.player) !== i
        ? n.refuse(`not-the-maker`)
        : (S(e, t, D, { hasDrivers: n.payload.isOn }), n.accept());
  }
}
function nh(e) {
  let t = rt(e),
    n = ir(e.world);
  if (!n) {
    tn(e, {
      traits: [
        D({
          seed: um(e),
          phaseAt: t,
          line: K.TAKE_WAIT ? E.Off : E.Waiting,
          startedAt: t + Number(K.TAKE_WAIT ?? 0),
        }),
      ],
    });
    return;
  }
  (eh(e, n, t), th(e, n));
  let r = n.get(D);
  if (!r) return;
  let i = sm(e).some((e) => e.isPerson);
  if (r.line === E.Waiting) {
    if (!ue(e.world, el)) return;
    let { isAssembled: a, isShown: o, isAllShown: s } = am(e),
      c = i ? r.searchedAt || t : 0,
      l = i ? r.shownAt || (o ? t : 0) : 0;
    i && im({ since: ut(e, c), sinceShown: l > 0 ? ut(e, l) : 0, isAssembled: a, isAllShown: s })
      ? S(e, n, D, { line: E.Off, phaseAt: t, startedAt: t + 5 })
      : (c !== r.searchedAt || l !== r.shownAt) && S(e, n, D, { searchedAt: c, shownAt: l });
    return;
  }
  if (!i && !K.TAKE_WAIT) {
    (dm(e, n, t, E.Waiting), S(e, n, D, { searchedAt: 0, shownAt: 0 }));
    return;
  }
  if (r.phase === T.Ready) {
    (r.line === E.Next && t >= r.startedAt - 5 && S(e, n, D, { line: E.Off }),
      t >= r.startedAt && S(e, n, D, { phase: T.Storm, phaseAt: t }));
    return;
  }
  if (r.phase === T.Over) {
    t - r.phaseAt >= 12 && !ue(e.world, el) && dm(e, n, t, E.Waiting);
    return;
  }
  let a = sm(e);
  cm(e, a, t);
  let o = t - r.startedAt;
  P(r.seed, o, om);
  for (let e of a) e.distance = Math.hypot(e.x - om.x, e.z - om.z);
  let s = nr(r),
    c = sn(
      a.map(({ entity: e, seat: n, distance: i, mode: a, isFalling: o, shovedAt: s }) => ({
        seat: n,
        distance: i,
        canHold:
          a !== F.Lifted &&
          !o &&
          t - s > 1.4 &&
          !(function (e, t) {
            let n = e.get(G);
            return !!n && (n.seenAt === 0 || n.seenAt > t);
          })(e, r.startedAt),
      })),
      s,
      [r.leaderAt, r.secondAt, r.thirdAt].map((e) => t - e),
    ),
    [l = -1, u = -1, d = -1] = c,
    f = a.find((e) => e.seat === l);
  for (let n of a) {
    let r = on.shares[c.indexOf(n.seat)] ?? 0,
      i = n.mode === F.Lifted && n.modeAt >= t - e.deltaSeconds * 0.5;
    S(e, n.entity, O, {
      distance: Math.round(n.distance * 10) / 10,
      ...(r > 0 ? { points: n.points + tr(n.distance) * r * e.deltaSeconds } : {}),
      ...(i ? { throws: n.throws + 1 } : {}),
    });
  }
  if (
    (S(e, n, D, {
      leader: l,
      ...(l === r.leader ? {} : { leaderAt: t }),
      second: u,
      ...(u === r.second ? {} : { secondAt: t }),
      third: d,
      ...(d === r.third ? {} : { thirdAt: t }),
      leaderDistance: Math.round((f?.distance ?? 0) * 10) / 10,
    }),
    o >= Number(K.TAKE_STORM ?? 180))
  ) {
    let r = a.sort((e, t) => t.points - e.points)[0];
    S(e, n, D, { phase: T.Over, phaseAt: t, winner: r?.seat ?? -1 });
  }
}
var rh = ne(() => ({
    name: `rounds`,
    commands: {
      start: te({}, { refusals: [`already-started`, `not-the-maker`, `searching`] }),
      drivers: te({ isOn: h() }, { refusals: [`already-started`, `not-the-maker`] }),
    },
    systems: [re({ name: `run`, phase: s.Rules, answers: [`start`, `drivers`], run: nh })],
  })),
  ih = {
    storm: [110, 36],
    sky: 0.75,
    skyRatio: 4,
    isCoarse: !1,
    sunMap: 8192,
    plants: 1,
    whole: 2.6,
    bits: 1,
    hasFineGround: !0,
    clods: 1,
    thick: 1,
    cars: `film`,
    isBare: !1,
    view: 1 / 0,
  },
  ah = {
    storm: [60, 20],
    sky: 0.5,
    skyRatio: 1.5,
    isCoarse: !1,
    sunMap: 2048,
    plants: 1,
    whole: 1,
    bits: 1,
    hasFineGround: !0,
    clods: 1,
    thick: 1,
    cars: `whole`,
    isBare: !1,
    view: 1 / 0,
  },
  oh = {
    [e.Minimum]: {
      storm: [15, 6],
      sky: 0.3,
      skyRatio: 1.25,
      isCoarse: !0,
      sunMap: 1024,
      plants: 1,
      whole: 0.2,
      bits: 0.2,
      hasFineGround: !1,
      clods: 0,
      thick: 1.8,
      cars: `bare`,
      isBare: !0,
      view: 620,
    },
    [e.Low]: {
      storm: [32, 11],
      sky: 0.32,
      skyRatio: 1.25,
      isCoarse: !0,
      sunMap: 1024,
      plants: 0.55,
      whole: 0.6,
      bits: 0.6,
      hasFineGround: !0,
      clods: 0.3,
      thick: 1,
      cars: `plain`,
      isBare: !1,
      view: 1 / 0,
    },
    [e.Medium]: {
      storm: [40, 15],
      sky: 0.36,
      skyRatio: 1.25,
      isCoarse: !1,
      sunMap: 1536,
      plants: 0.8,
      whole: 0.8,
      bits: 0.8,
      hasFineGround: !0,
      clods: 1,
      thick: 1,
      cars: `whole`,
      isBare: !1,
      view: 1 / 0,
    },
  },
  sh = (e) => ({
    ...e,
    storm: [12, 5],
    sky: e.sky * 0.85,
    view: 440,
    plants: 0.55,
    whole: 0.14,
    bits: 0.12,
    thick: 3,
  }),
  ch = (e) => oh[e] ?? ah,
  lh = { isBare: !1 },
  uh = [e.Minimum, e.Low, e.Medium, e.High],
  dh = (e, t) => (t && e <= 3 ? 2 : 1),
  eg = () => (screen.width * screen.height * window.devicePixelRatio ** 2) / 1e6,
  tg = ({ held: e, active: t, isTouch: n }) =>
    e ??
    Math.max(
      0,
      Math.min(
        n ? 0 : 2,
        uh.findIndex((e) => e === t),
      ),
    ),
  ng = { [e.Minimum]: 900, [e.Low]: 680, [e.Medium]: 780 },
  rg = [ng[e.Minimum], 756, 600, 540],
  ig = (e, t) => Math.round((e / Math.max(1, t)) * 100) / 100,
  ag = (e, t) => ig(ng[e], t),
  og = () => Math.min(screen.width, screen.height) || Math.min(window.innerWidth, window.innerHeight),
  sg = (e) => Math.max(0, rg.filter((t) => t >= e - 1).length - 1),
  cg = `too-close.sharp`;
function lg() {
  try {
    let e = Number(localStorage.getItem(cg) ?? 0);
    return e in rg ? Math.max(0, e - 1) : 0;
  } catch {
    return 0;
  }
}
function ug(e) {
  try {
    localStorage.setItem(cg, String(e));
  } catch {}
}
var dg = `too-close.leaner`;
function e_() {
  try {
    return localStorage.getItem(dg) === `1`;
  } catch {
    return !1;
  }
}
function t_() {
  try {
    localStorage.setItem(dg, `1`);
  } catch {}
}
var n_ = `too-close.held`;
function r_() {
  try {
    let e = localStorage.getItem(n_);
    return e !== null && Number(e) in uh ? Number(e) : void 0;
  } catch {}
}
function i_(e) {
  try {
    localStorage.setItem(n_, String(e));
  } catch {}
}
var a_ = new Map(),
  o_ = 0.04,
  s_ = { x: 0, z: 0, yaw: 0 },
  c_ = { x: 0, z: 0, yaw: 0 },
  l_ = 0.22,
  u_ = 0;
function d_(e, t) {
  u_++;
  for (let n of e) n.contactAge += t;
  for (let n = 0; n < e.length; n++) for (let r = n + 1; r < e.length; r++) e1(e[n], e[r], t);
  for (let [e, t] of a_) t.seen !== u_ && a_.delete(e);
}
function e1(e, t, n) {
  let r = t.position.x - e.position.x,
    i = t.position.z - e.position.z;
  if (
    r * r + i * i > 64 ||
    e.mode === F.Lifted ||
    t.mode === F.Lifted ||
    Math.abs(t.position.y - e.position.y) > 1.5
  )
    return;
  ((c_.x = r), (c_.z = i), (s_.yaw = e.yaw), (c_.yaw = t.yaw));
  let a = -au(s_, c_),
    o = Math.min(e.seat, t.seat) * 64 + Math.max(e.seat, t.seat),
    s = a_.get(o);
  s || a_.set(o, (s = { gap: a, closing: 0, apart: 9, seen: u_ }));
  let c = Math.hypot(t.velocity.x - e.velocity.x, t.velocity.z - e.velocity.z) + 2,
    l = Math.min(c, (s.gap - a) / Math.max(n, 0.004));
  ((s.closing += (l - s.closing) * Math.min(1, n * 24)),
    (s.gap = a),
    (s.seen = u_),
    a > o_
      ? (s.apart += n)
      : (s.apart > l_ && s.closing > 0.6 && (t1(e, t, r, i, s.closing), t1(t, e, -r, -i, s.closing)),
        (s.apart = 0)));
}
function t1(e, t, n, r, i) {
  let a = -Math.sin(e.yaw) * n - Math.cos(e.yaw) * r,
    o = Math.cos(e.yaw) * n - Math.sin(e.yaw) * r;
  ((e.contactAge = 0),
    (e.contactSeat = t.seat),
    (e.contactSpeed = i),
    (e.contactSide = Math.abs(a) > 2.6 ? 0 : Math.sign(o)));
}
var q = {
    frame: 0,
    clock: 0,
    delta: 1 / 60,
    frameMs: 16,
    stormClock: -1,
    seed: 1,
    phase: T.Ready,
    phaseAge: 0,
    isLined: !1,
    leader: -1,
    winner: -1,
    storm: co(),
    cars: [],
    mine: void 0,
    closest: void 0,
  },
  n1 = (e, t) =>
    !t || e.mode === F.Lifted || e.isTumbling
      ? 0
      : e === q.closest
        ? 1
        : e.share >= 0.5
          ? 0.62
          : e.share > 0
            ? 0.4
            : 0;
function r1(e) {
  q.closest = q.cars.find((e) => e.seat === q.leader && e.mode !== F.Lifted && !e.isTumbling);
  let t = q.phase === T.Storm;
  for (let n of q.cars) {
    n.reading += (n1(n, t) - n.reading) * Math.min(1, e * 7);
    let { told: r } = n,
      i = n.points,
      a = tr(n.distance) * n.share;
    n.points =
      t && n.share > 0 && n.mode !== F.Lifted && !n.isTumbling
        ? Math.min(r, Math.max(i + e * a, r - a * 0.12))
        : r;
    let o = t && n.share > 0;
    (o && !n.wasPaid ? (n.run = 0) : o && (n.run += Math.max(0, n.points - i)), (n.wasPaid = o));
  }
}
var i1 = () => !q.isLined && q.phase !== T.Over,
  a1 = (e) => {
    let t = 1 - Math.max(0, Math.min(1, (e.distance - 22) / 24));
    return e.mode === F.Ground ? t * t : 0;
  },
  o1 = new Map(),
  s1;
function c1(e) {
  return {
    entity: e,
    seat: 0,
    name: ``,
    paint: 0,
    body: 0,
    honkedAt: -10,
    honkAge: 99,
    isHornHeld: !1,
    isMine: !1,
    position: new w(),
    velocity: new w(),
    rotation: new C(),
    yaw: 0,
    yawRate: 0,
    steer: 0,
    speed: 0,
    slide: 0,
    mode: 0,
    modeAge: 0,
    isTumbling: !1,
    isRolling: !1,
    isBoosting: !1,
    isDrifting: !1,
    loose: 0,
    boost: 1,
    slamAge: 99,
    slamSide: 0,
    shovedAge: 99,
    shovedBy: -1,
    shovedSide: 1,
    blowAge: 99,
    struckAge: 9,
    struckSide: 1,
    contactAge: 99,
    contactSeat: -1,
    contactSpeed: 0,
    contactSide: 0,
    joinedX: 0,
    joinedZ: 0,
    leadX: 0,
    leadZ: 0,
    aimX: 0,
    aimZ: 0,
    told: 0,
    share: 0,
    points: 0,
    run: 0,
    wasPaid: !1,
    throws: 0,
    reading: 0,
    distance: 999,
    pitch: 0,
    roll: 0,
    pitchRate: 0,
    rollRate: 0,
    lastSpeed: 0,
    wheelTurn: 0,
    offset: new w(),
    yawOffset: 0,
    carried: new C(),
    carriedAge: 9,
    carriedFor: 1,
    landedAge: 99,
    above: 0,
    falling: 0,
    rising: 0,
    climb: 0,
    isComingDown: !1,
    wasAt: new w(),
    seenFrame: 0,
    isFresh: !0,
  };
}
var J = new w(),
  l1 = new C(),
  u1 = new C(),
  d1 = new C(),
  Y = new w(),
  e0 = new w(),
  t0 = new w(0, 1, 0),
  n0 = new w(1, 0, 0),
  r0 = new w(0, 0, 1),
  X = new C(),
  Z = new C(),
  i0 = (e) => e - Math.PI * 2 * Math.round(e / (Math.PI * 2)),
  Q = (e) => {
    let t = Math.min(1, Math.max(0, e));
    return t * t * (3 - 2 * t);
  };
function a0(e, t) {
  let n = Math.min(t, 0.1);
  (q.frame++, (q.delta = n), (q.frameMs += (t * 1e3 - q.frameMs) * 0.05));
  let r = rt(e);
  q.clock += n;
  let i = r - q.clock;
  Math.abs(i) > 0.25 ? (q.clock = r) : (q.clock += i * Math.min(1, n * 4));
  let a = q.clock,
    o = ir(e)?.get(D);
  ((q.stormClock = of(o, a)),
    o &&
      ((q.seed = o.seed),
      (q.phase = o.phase),
      (q.isLined = o.line !== E.Off),
      (q.phaseAge = a - o.phaseAt),
      (q.leader = o.leader),
      (q.winner = o.winner)));
  let s = o ? nr(o) : [],
    c = Math.max(0, q.stormClock);
  P(q.seed, c, q.storm);
  let l = it(e),
    [u] = l ? b(e, l, V) : [];
  ((q.cars.length = 0),
    (q.mine = void 0),
    e !== s1 && o1.clear(),
    (s1 = e),
    nt(e, ic, ([e, t, r], i) => {
      let o = o1.get(i);
      (o || ((o = c1(i)), o1.set(i, o)),
        (o.seenFrame = q.frame),
        (o.struckAge += n),
        (o.position.x -= o.joinedX),
        (o.position.z -= o.joinedZ),
        (o.joinedX = o.joinedZ = 0),
        (o.seat = t.seat),
        (o.name = t.name),
        (o.paint = t.paint),
        (o.body = t.body),
        (o.honkedAt = r.honkedAt),
        (o.honkAge = a - r.honkedAt),
        (o.isHornHeld = r.hornOffAt < r.honkedAt),
        (o.told = t.points),
        (o.share = on.shares[s.indexOf(t.seat)] ?? 0),
        (o.throws = t.throws),
        (o.isMine = i === u));
      let l = Math.min(0.45, Math.max(-0.05, a - e.at)),
        d = o.mode,
        f = o.isTumbling,
        p = o.yaw,
        m = o.isFresh;
      ((o.mode = e.mode),
        (o.modeAge = a - e.modeAt),
        (o.isTumbling = e.tumbleTurns !== 0),
        (o.isRolling = e.rolls !== 0),
        o.velocity.copy(e.velocity),
        (o.steer = e.steer),
        (o.isBoosting = e.isBoosting),
        (o.isDrifting = e.isDrifting),
        (o.loose = Math.max(0, e.loose - l)),
        (o.boost = e.boost),
        (o.slamAge = e.slamAt < 0 ? 99 : a - e.slamAt),
        (o.slamSide = e.slamSide),
        (o.blowAge += n),
        a - e.shovedAt < Math.min(0.6, o.shovedAge - 0.05) && (o.blowAge = 0),
        (o.shovedAge = a - e.shovedAt),
        (o.shovedBy = e.shovedBy),
        o.shovedAge < 0.2 && e.yawRate !== 0 && (o.shovedSide = Math.sign(e.yawRate)),
        (o.yawRate = e.yawRate));
      let h = e.yaw + e.yawRate * l;
      if (e.mode === F.Lifted) is(e, o.modeAge, q.seed, c, J);
      else {
        let t = e.yawRate * l * 0.5,
          n = Math.cos(t),
          r = Math.sin(t),
          { x: i, z: a } = e.velocity;
        (J.copy(e.position), (J.x += (i * n + a * r) * l), (J.z += (a * n - i * r) * l));
        let s = e.at - e.slamAt;
        if (e.slamAt >= 0 && s < L.windUp && o.slamAge > L.windUp && e.mode === F.Ground) {
          let t = (o.slamAge - L.windUp) * L.speed * e.slamSide;
          ((J.x += Math.cos(h) * t), (J.z += -Math.sin(h) * t));
        }
        e.mode === F.Air
          ? ((J.y += e.velocity.y * l - 0.5 * I.gravity * l * l), (J.y = Math.max(J.y, A(J.x, J.z))))
          : (J.y = A(J.x, J.z));
      }
      o.landedAge += n;
      let g = o.position.y;
      if (
        (d === F.Lifted && e.mode === F.Air && !m
          ? (o.rising = Math.max(0, Math.min(34, o.climb - e.velocity.y)))
          : (o.rising = e.mode === F.Air ? o.rising * Math.exp(-n * 7) : 0),
        d === F.Air && e.mode === F.Ground && !m
          ? ((o.above = Math.max(0, g - J.y)), (o.isComingDown = f))
          : e.mode !== F.Ground && ((o.above = 0), (o.isComingDown = !1)),
        o.above > 0 && ((o.falling += I.gravity * n), (o.above = Math.max(0, o.above - o.falling * n))),
        o.isFresh || o.wasAt.distanceToSquared(J) > 900)
      )
        (o.offset.set(0, 0, 0), (o.yawOffset = 0), (o.isFresh = !1));
      else {
        Y.copy(o.velocity).multiplyScalar(n);
        let t = o.position.x + Y.x - J.x,
          r = o.position.z + Y.z - J.z,
          i = o.position.y - J.y,
          a = Math.min(o.blowAge, o.struckAge) < 0.6,
          s = Math.exp(-n * (a ? (o.isMine ? 7 : 2.4) : o.isMine ? 16 : 7)),
          c = Math.hypot(t, r),
          l = c > c0 * 4 ? 0 : c > c0 ? s : Math.max(s, 1 - (o0 * n) / Math.max(c, 0.001));
        (o.offset.set(t * l, 0, r * l),
          (o.offset.y =
            e.mode === F.Ground ? o.above : (i + o.rising * n) * Math.exp(-n * (o.rising > 1 ? 5 : 9))),
          (o.yawOffset =
            i0(o.yaw + e.yawRate * n - h) *
            Math.exp(-n * (o.isComingDown || o.landedAge < 1.3 ? 3.4 : o.isMine ? 20 : 9))));
      }
      (o.wasAt.copy(J),
        o.position.copy(J).add(o.offset),
        (o.climb = (o.position.y - g) / Math.max(n, 0.004)),
        e.mode === F.Air &&
          (o.falling = Math.min(26, Math.max(4, (g - o.position.y) / Math.max(n, 0.004)))),
        (h += o.yawOffset),
        (o.yaw = h),
        l1.setFromAxisAngle(t0, p).invert().multiply(o.rotation),
        ey(o, e, n));
      let _ = ty(o, !m && d !== o.mode, n);
      o.isComingDown && o.above <= _ && ((o.isComingDown = !1), (o.landedAge = 0));
      let ee = o.position.x - q.storm.x,
        v = o.position.z - q.storm.z;
      ((o.distance = Math.sqrt(ee * ee + v * v)), q.cars.push(o), o.isMine && (q.mine = o));
    }));
  for (let [e, t] of o1) t.seenFrame !== q.frame && o1.delete(e);
  (d_(q.cars, n), nv(n), lv(q.cars, n), r1(n));
}
var o0 = 10,
  s0 = 14,
  c0 = 3,
  l0 = 0.1,
  u0 = 0.42,
  d0 = 1.7,
  ev = 0.3,
  $ = { x: 0, z: 0, side: 1, across: 0, along: 0 };
function tv(e, t, n) {
  let r = t.position.x + t.aimX - e.position.x,
    i = t.position.z + t.aimZ - e.position.z,
    a = Math.cos(e.yaw),
    o = Math.sin(e.yaw);
  (($.across = r * a - i * o), ($.along = -r * o - i * a), ($.side = Math.sign($.across) || 1));
  let s = Math.min(2.2, Math.max(0, Math.abs($.across) - sv - n)) * $.side,
    c = Math.min(2.4, Math.max(0, Math.abs($.along) - d0)) * Math.sign($.along);
  (($.x = a * s - o * c), ($.z = -o * s - a * c));
}
function nv(e) {
  for (let e of q.cars) e.aimX = e.aimZ = 0;
  for (let e of q.cars) {
    let t = e.blowAge;
    if (t > u0) continue;
    let n = q.cars.find((t) => t !== e && t.seat === e.shovedBy);
    if (!n || n.mode !== F.Ground) continue;
    let r = (t < l0 ? t : l0 * (1 - Q((t - l0) / 0.31999999999999995))) * 0.95;
    if (
      ((e.aimX -= e.velocity.x * r),
      (e.aimZ -= e.velocity.z * r),
      tv(n, e, 0),
      t < 0.12 && ((n.struckAge = t), (n.struckSide = $.side)),
      Math.hypot($.across, $.along) > 9)
    )
      continue;
    let i = t < l0 ? 1 : 1 - Q((t - l0) / 0.26);
    ((n.aimX += $.x * i), (n.aimZ += $.z * i));
  }
  for (let e of q.cars) {
    let t = e.slamAge - L.windUp;
    if (e.mode !== F.Ground || e.struckAge < 0.6 || t < -0.3 || t > L.lunge) continue;
    let n,
      r = 5.2;
    for (let t of q.cars) {
      if (t === e || t.mode !== F.Ground) continue;
      tv(e, t, 0);
      let i = Math.hypot($.across, $.along);
      $.side !== e.slamSide || Math.abs($.along) > 4 || i > r || ((n = t), (r = i));
    }
    if (!n) continue;
    tv(e, n, 0.35);
    let i = Q((t + ev) / 0.4);
    ((e.aimX += $.x * i), (e.aimZ += $.z * i));
  }
  for (let t of q.cars) {
    let n = Math.min(t.blowAge, t.struckAge) < 0.14,
      r = 1 - Math.exp(-e * (n ? 48 : 16)),
      i = Math.hypot(t.aimX - t.leadX, t.aimZ - t.leadZ),
      a = Math.min(r, (s0 * e) / Math.max(i, 0.001));
    ((t.leadX += (t.aimX - t.leadX) * a),
      (t.leadZ += (t.aimZ - t.leadZ) * a),
      (t.joinedX = t.leadX),
      (t.joinedZ = t.leadZ),
      (t.position.x += t.joinedX),
      (t.position.z += t.joinedZ));
  }
  for (let e of q.cars) {
    if (e.blowAge >= l0) continue;
    let t = q.cars.find((t) => t !== e && t.seat === e.shovedBy);
    t && t.mode === F.Ground && av(t, e);
  }
}
var rv = 1.2,
  iv = ({ position: e, yaw: t }) => ({ x: e.x, z: e.z, yaw: t });
function av(e, t) {
  let n = rv,
    r = e.isMine ? 0.25 : t.isMine ? 0.75 : 0.5;
  for (let i = 0; i < 3 && n > 0; i++) {
    let i = Math.min(n, -au(iv(e), iv(t)));
    if (i <= 0) return;
    ((n -= i), ov(e, -H.x * i * r, -H.z * i * r), ov(t, H.x * i * (1 - r), H.z * i * (1 - r)));
  }
}
function ov(e, t, n) {
  ((e.leadX += t),
    (e.leadZ += n),
    (e.joinedX = e.leadX),
    (e.joinedZ = e.leadZ),
    (e.position.x += t),
    (e.position.z += n));
}
var sv = cl * 2,
  cv = [];
function lv(e, t) {
  for (let [t, n] of e.entries()) {
    let e = (cv[t] ??= iu());
    ((e.x = n.position.x),
      (e.y = n.position.y),
      (e.z = n.position.z),
      (e.vx = n.velocity.x),
      (e.vy = n.velocity.y),
      (e.vz = n.velocity.z),
      (e.yaw = n.yaw),
      (e.mode = n.mode),
      (e.gives = +!n.isMine));
  }
  lu(cv, e.length, t, 9);
  for (let [t, n] of e.entries()) {
    let e = cv[t];
    ((n.position.x = e.x), (n.position.z = e.z));
  }
}
function uv(e) {
  return e < 0 || e > 1.5
    ? 0
    : e < 0.09
      ? 0.86 * Q(e / 0.09)
      : e < 0.6
        ? 0.86 * (1 - ((e - 0.09) / 0.51) ** 1.6)
        : -0.17 * Math.sin((e - 0.6) * 12) * Math.exp((0.6 - e) * 4.5);
}
function dv(e) {
  let t = e.blowAge;
  if (t > 1.1) return;
  let n = t < 0.16 ? Q(t / 0.16) : 1 - Q((t - 0.16) / 0.94),
    r = Math.sin(t * 95) * Math.exp(-t * 11);
  (X.setFromAxisAngle(t0, e.shovedSide * n * 0.42),
    Z.setFromAxisAngle(n0, -0.2 * n + r * 0.05),
    e.rotation.multiply(X).multiply(Z),
    Z.setFromAxisAngle(r0, r * 0.11),
    e.rotation.multiply(Z));
}
function ey(e, t, n) {
  (Y.set(-Math.sin(e.yaw), 0, -Math.cos(e.yaw)),
    e0.set(-Y.z, 0, Y.x),
    (e.speed = e.velocity.x * Y.x + e.velocity.z * Y.z),
    (e.slide = e.velocity.x * e0.x + e.velocity.z * e0.z));
  let r = (e.speed - e.lastSpeed) / Math.max(n, 0.004);
  ((e.lastSpeed = e.speed), (e.wheelTurn += (e.speed * n) / 0.4));
  let i = 0,
    a = 0;
  if (e.mode === F.Ground) {
    let { x: t, z: n } = e.position,
      o = A(t + Y.x * 1.5, n + Y.z * 1.5),
      s = A(t - Y.x * 1.5, n - Y.z * 1.5),
      c = A(t + e0.x * 0.9, n + e0.z * 0.9),
      l = A(t - e0.x * 0.9, n - e0.z * 0.9);
    ((i = Math.atan2(o - s, 3)),
      (a = Math.atan2(c - l, 1.8)),
      (i += Math.max(-0.085, Math.min(0.1, r * 0.0056))));
    let u = -e.yawRate * e.speed;
    if (
      ((a += Math.max(-0.16, Math.min(0.16, u * 0.007))),
      (a += Math.max(-0.1, Math.min(0.1, -e.slide * 0.014))),
      e.slamAge < L.windUp)
    ) {
      let t = Q(e.slamAge / 0.42);
      a += e.slamSide * t * 0.42;
    } else e.slamAge < L.windUp + L.lunge && (a -= e.slamSide * 0.3);
    a +=
      e.shovedSide * uv(e.blowAge) +
      (function (e) {
        return e.struckAge > 0.9
          ? 0
          : e.struckSide * -0.24 * Math.sin(e.struckAge * 10.5) * Math.exp(-e.struckAge * 3.6);
      })(e);
    let d = a1(e);
    if (d > 0.01) {
      let t = q.clock + e.seat * 3.7,
        n = Math.sin(t * 7.3) * Math.sin(t * 2.9 + 1) + Math.sin(t * 17.1) * 0.45;
      ((a += n * d * 0.075), (i += Math.sin(t * 11.7 + 2) * Math.sin(t * 3.7) * d * 0.03));
    }
  } else
    e.mode === F.Air && t.tumbleTurns === 0
      ? ((i = Math.max(-0.5, Math.min(0.35, e.velocity.y * 0.02))),
        e.blowAge < 0.8 && t.rolls === 0 && (a = e.shovedSide * uv(e.blowAge)))
      : e.mode === F.Lifted && (a = e.shovedSide * uv(e.blowAge));
  e.pitchRate += ((i - e.pitch) * 120 - e.pitchRate * 12) * n;
  let o = e.blowAge < 0.7;
  if (
    ((e.rollRate += ((a - e.roll) * (o ? 700 : 105) - e.rollRate * (o ? 34 : 11)) * Math.min(n, 0.03)),
    (e.pitch += e.pitchRate * n),
    (e.roll += e.rollRate * n),
    e.rotation.setFromAxisAngle(t0, e.yaw),
    X.setFromAxisAngle(n0, e.pitch),
    Z.setFromAxisAngle(r0, e.roll),
    e.rotation.multiply(X).multiply(Z),
    e.mode === F.Lifted)
  ) {
    let t = Q(e.modeAge * 1.4);
    (X.setFromAxisAngle(r0, t * (0.5 + e.modeAge * 1.5)),
      Z.setFromAxisAngle(n0, t * Math.sin(e.modeAge * 1.2) * 0.6),
      e.rotation.multiply(X).multiply(Z));
  } else if (e.mode === F.Air && t.rolls !== 0) {
    let n = Math.min(1, e.modeAge / t.flightSeconds);
    (X.setFromAxisAngle(r0, t.rolls * Math.PI * 2 * (1 - (1 - n) ** 1.35)),
      Z.setFromAxisAngle(t0, t.rolls * Math.sin(n * Math.PI) * 0.5),
      e.rotation.multiply(Z).multiply(X));
  } else if (e.mode === F.Air && t.tumbleTurns !== 0) {
    let n = Math.min(1, e.modeAge / t.flightSeconds),
      r = 1 - (1 - n) ** 1.7;
    (X.setFromAxisAngle(n0, -r * t.tumbleTurns * Math.PI * 2),
      Z.setFromAxisAngle(r0, Math.sin(n * Math.PI) * 0.7 + n * n * (t.liftAngle > 0 ? 0.62 : -0.62)),
      e.rotation.multiply(X).multiply(Z),
      X.setFromAxisAngle(n0, n * n * 0.24),
      e.rotation.multiply(X));
  }
  t.rolls === 0 && dv(e);
}
function ty(e, t, n) {
  t
    ? (d1.setFromAxisAngle(t0, e.yaw).invert().multiply(e.rotation).invert(),
      e.carried.copy(d1).multiply(l1),
      (e.carriedAge = 0),
      (e.carriedFor = e.mode === F.Air ? 0.8 : e.isComingDown ? 0.55 : 0.35))
    : (e.carriedAge += n);
  let r = 1 - Q(e.carriedAge / e.carriedFor);
  if (r <= 0) return 0;
  if ((e.rotation.multiply(u1.identity().slerp(e.carried, r)), e.mode === F.Ground)) {
    let { x: t, z: n } = e.rotation,
      i = Math.min(1, 2 * Math.sqrt((t * t + n * n) * Math.max(0, 1 - t * t - n * n))) * 0.8 * r;
    return ((e.position.y += Math.max(0, i - e.above)), i);
  }
  return 0;
}
var ny = {},
  ry = (e, t, n) => n === null || e - t >= (1e3 / n) * 0.88,
  iy = { busy: 0, limit: 30 };
function ay() {
  let e = window.requestAnimationFrame.bind(window),
    n = window.cancelAnimationFrame.bind(window),
    r = 1e9,
    i = -1 / 0,
    a = !1,
    o = new Map(),
    s = () => {
      a || ((a = !0), e(c));
    },
    c = (e) => {
      if (((a = !1), !ry(e, i, t.getState().frameRateCap ?? iy.limit))) return s();
      i = e;
      let n = o;
      o = new Map();
      let r = performance.now();
      for (let [t, r] of n)
        if (n.delete(t)) {
          l = n;
          try {
            r(e);
          } catch (e) {
            reportError(e);
          }
        }
      iy.busy = performance.now() - r;
    },
    l = o;
  ((window.requestAnimationFrame = (e) => (o.set(++r, e), s(), r)),
    (window.cancelAnimationFrame = (e) => {
      if (e < 1e9) return n(e);
      (o.delete(e), l.delete(e));
    }),
    t.subscribe((e, t) => {
      e.frameRateCap !== t.frameRateCap && setTimeout(() => window.dispatchEvent(new Event(`resize`)), 50);
    }));
}
export {
  uc as $,
  tm as A,
  or as At,
  cl as B,
  og as C,
  cn as Ct,
  rh as D,
  ir as Dt,
  sh as E,
  O as Et,
  rd as F,
  ar as Ft,
  rl as G,
  au as H,
  sd as I,
  rn as It,
  el as J,
  ol as K,
  tf as L,
  G as M,
  er as Mt,
  dp as N,
  nr as Nt,
  em as O,
  ln as Ot,
  nd as P,
  lr as Pt,
  rc as Q,
  dd as R,
  lg as S,
  E as St,
  rg as T,
  D as Tt,
  nl as U,
  H as V,
  il as W,
  V as X,
  tl as Y,
  tc as Z,
  sg as _,
  ei as _t,
  i1 as a,
  L as at,
  ch as b,
  ur as bt,
  lh as c,
  ti as ct,
  t_ as d,
  oi as dt,
  lc as et,
  ug as f,
  ca as ft,
  tg as g,
  ri as gt,
  eg as h,
  ra as ht,
  a1 as i,
  I as it,
  K as j,
  sr as jt,
  nm as k,
  dn as kt,
  ih as l,
  oa as lt,
  ig as m,
  sa as mt,
  ay as n,
  B as nt,
  q as o,
  co as ot,
  dh as p,
  ni as pt,
  sl as q,
  ny as r,
  F as rt,
  a0 as s,
  P as st,
  iy as t,
  cc as tt,
  i_ as u,
  si as ut,
  r_ as v,
  k as vt,
  uh as w,
  T as wt,
  ag as x,
  un as xt,
  e_ as y,
  A as yt,
  ll as z,
};
