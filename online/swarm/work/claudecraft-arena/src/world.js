import {
  n as e
} from './lang-D9csGyPz.js';
var t = {
    units: `meters, Y up, north = -Z, south = +Z, west = -X`,
    bounds: {
      type: `ellipse`,
      rx: 30,
      rz: 36
    },
    pillars: [{
        id: `nw`,
        x: -12.5,
        z: -14,
        baseRadius: 3,
        shaftRadius: 2,
        baseHeight: 2.5,
        height: 8.5
      },
      {
        id: `ne`,
        x: 12.5,
        z: -14,
        baseRadius: 3,
        shaftRadius: 2,
        baseHeight: 2.5,
        height: 8.5
      },
      {
        id: `sw`,
        x: -12.5,
        z: 14,
        baseRadius: 3,
        shaftRadius: 2,
        baseHeight: 2.5,
        height: 8.5
      },
      {
        id: `se`,
        x: 12.5,
        z: 14,
        baseRadius: 3,
        shaftRadius: 2,
        baseHeight: 2.5,
        height: 8.5
      },
    ],
    ringStones: {
      inner: 7.5,
      outer: 10.5
    },
    gates: [{
        id: `south`,
        x: 0,
        z: 36,
        width: 8,
        height: 6.5,
        team: 0
      },
      {
        id: `north`,
        x: 0,
        z: -36,
        width: 8,
        height: 6.5,
        team: 1
      },
    ],
    startRooms: [{
        team: 0,
        x: 0,
        z: 42,
        halfX: 5,
        halfZ: 4.5,
        yaw: 3.14159
      },
      {
        team: 1,
        x: 0,
        z: -42,
        halfX: 5,
        halfZ: 4.5,
        yaw: 0
      },
    ],
    fenceHeight: 4.2,
    sun: {
      dirToSun: [-0.6, 0.62, -0.5],
      color: `#ffd9a0`,
      kelvinFeel: `warm late afternoon`
    },
  },
  n = {
    units: `meters, Y up, north = -Z, south = +Z, west = -X`,
    bounds: {
      type: `ellipse`,
      rx: 30,
      rz: 36
    },
    pillars: [{
        id: `nw`,
        kind: `bal`,
        x: -12,
        z: -17,
        baseRadius: 2.2,
        shaftRadius: 1.3,
        baseHeight: 2.5,
        height: 6.2,
      },
      {
        id: `ne`,
        kind: `statue`,
        x: 9,
        z: -7,
        baseRadius: 3.5,
        shaftRadius: 1.8,
        baseHeight: 2.7,
        height: 9.5,
      },
      {
        id: `sw`,
        kind: `statue`,
        x: -9,
        z: 7,
        baseRadius: 3.5,
        shaftRadius: 1.8,
        baseHeight: 2.7,
        height: 9.5,
      },
      {
        id: `se`,
        kind: `bal`,
        x: 12,
        z: 17,
        baseRadius: 2.2,
        shaftRadius: 1.3,
        baseHeight: 2.5,
        height: 6.2,
      },
    ],
    ringStones: {
      inner: 4.6,
      outer: 5.6
    },
    gates: [{
        id: `south`,
        x: 0,
        z: 36,
        width: 8,
        height: 6.5,
        team: 0
      },
      {
        id: `north`,
        x: 0,
        z: -36,
        width: 8,
        height: 6.5,
        team: 1
      },
    ],
    startRooms: [{
        team: 0,
        x: 0,
        z: 42,
        halfX: 5,
        halfZ: 4.5,
        yaw: 3.14159
      },
      {
        team: 1,
        x: 0,
        z: -42,
        halfX: 5,
        halfZ: 4.5,
        yaw: 0
      },
    ],
    fenceHeight: 4.6,
    sun: {
      dirToSun: [0.8, 0.43, 0.36],
      color: `#ffc68c`,
      intensity: 5,
      kelvinFeel: `low golden winter sun from the east side`,
    },
  },
  r = `stottannringen`,
  i = {
    stottannringen: {
      id: `stottannringen`,
      name: e(`Støttannringen`, `The Tusk Ring`),
      layout: t,
      dir: `assets/world/`,
      map: `kart.webp`,
      ready: !0,
    },
    lovegarden: {
      id: `lovegarden`,
      name: e(`Løvegården`, `Lion Court`),
      layout: n,
      dir: `assets/world2/`,
      map: `kart-lovegarden.webp`,
      ready: !0,
    },
  },
  a = () => Object.values(i).filter((e) => e.ready),
  o = (e, t = Math.random()) => {
    let n = a();
    return (
      n.find((t) => t.id === e) ??
      (e === `tilfeldig` ?
        n[Math.min(n.length - 1, Math.floor(t * n.length))] :
        (n.find((e) => e.id === `stottannringen`) ?? n[0]))
    );
  },
  s,
  c,
  l,
  u,
  d,
  f,
  p,
  m,
  h,
  g;

function _(e = r) {
  let t = i[e];
  if (!t) throw Error(`Ukjent arena: ` + e);
  return (
    (s = e),
    (c = t.layout),
    (l = c.bounds.rx),
    (u = c.bounds.rz),
    (d = c.pillars.map((e) => ({
      ...e,
      baseHeight: e.baseHeight ?? 2.6
    }))),
    (f = c.gates[0].width / 2),
    (p = Math.abs(c.gates[0].z)),
    (m = c.startRooms[0]),
    (h = Math.abs(m.z) - m.halfZ),
    (g = Math.abs(m.z) + m.halfZ),
    t
  );
}
_();

function v(e, t, n, r, i) {
  let a = Math.abs(e),
    o = Math.abs(t),
    s = Math.SQRT1_2,
    c = Math.SQRT1_2;
  for (let e = 0; e < 4; e++) {
    let e = ((n * n - r * r) * s * s * s) / n,
      t = ((r * r - n * n) * c * c * c) / r,
      i = n * s - e,
      l = r * c - t,
      u = a - e,
      d = o - t,
      f = Math.hypot(i, l),
      p = Math.hypot(u, d) || 1e-9;
    ((s = Math.min(1, Math.max(0, ((u * f) / p + e) / n))),
      (c = Math.min(1, Math.max(0, ((d * f) / p + t) / r))));
    let m = Math.hypot(s, c) || 1;
    ((s /= m), (c /= m));
  }
  return ((i.x = e < 0 ? -n * s : n * s), (i.z = t < 0 ? -r * c : r * c), i);
}
var y = (e, t, n = 0) => {
    let r = l - n,
      i = u - n;
    return (e * e) / (r * r) + (t * t) / (i * i) <= 1;
  },
  b = {
    x: 0,
    z: 0
  };

function x(e, t, n, r, i, a) {
  let o = !1;
  if (r === `room`) {
    let r = e.z * i,
      s = (t, n, i) => ({
        x: Math.max(-t, Math.min(t, e.x)),
        z: Math.max(n, Math.min(i, r))
      }),
      c = s(m.halfX - n, h + n, g - n),
      l = s(f - n, a ? p - 4 : p + n + 0.35, g - n),
      u = Math.hypot(c.x - e.x, c.z - r),
      d = Math.hypot(l.x - e.x, l.z - r),
      _ = u <= d ? c : l,
      v = Math.min(u, d);
    if (v > 1e-6) {
      let n = (_.x - e.x) / v,
        a = ((_.z - r) / v) * i;
      if (((e.x = _.x), (e.z = _.z * i), (o = !0), t)) {
        let e = t.x * n + t.z * a;
        e < 0 && ((t.x -= e * n), (t.z -= e * a));
      }
    }
    return o;
  }
  for (let r = 0; r < 2; r++) {
    for (let r of d) {
      let i = e.x - r.x,
        a = e.z - r.z,
        s = r.baseRadius + n,
        c = i * i + a * a;
      if (c >= s * s) continue;
      let l = Math.sqrt(c) || 1e-6,
        u = i / l,
        d = a / l;
      if (((e.x = r.x + u * s), (e.z = r.z + d * s), (o = !0), t)) {
        let e = t.x * u + t.z * d;
        e < 0 && ((t.x -= e * u), (t.z -= e * d));
      }
    }
    let r = l - n,
      i = u - n;
    if ((e.x * e.x) / (r * r) + (e.z * e.z) / (i * i) > 1) {
      v(e.x, e.z, r, i, b);
      let n = -b.x / (r * r),
        a = -b.z / (i * i),
        s = Math.hypot(n, a);
      if (((n /= s), (a /= s), (e.x = b.x), (e.z = b.z), (o = !0), t)) {
        let e = t.x * n + t.z * a;
        e < 0 && ((t.x -= e * n), (t.z -= e * a));
      }
    } else break;
  }
  return o;
}

function S(e, t, n, r, i, a, o, s) {
  let c = n - e,
    l = r - t,
    u = e - i,
    d = t - a,
    f = c * c + l * l,
    p = 2 * (u * c + d * l),
    m = u * u + d * d - o * o;
  if (f < 1e-9) return m < 0 && ((s[0] = 0), (s[1] = 1), !0);
  let h = p * p - 4 * f * m;
  if (h <= 0) return !1;
  let g = Math.sqrt(h),
    _ = (-p - g) / (2 * f),
    v = (-p + g) / (2 * f);
  return v <= 0 || _ >= 1 ? !1 : ((s[0] = Math.max(0, _)), (s[1] = Math.min(1, v)), !0);
}
var C = [0, 0],
  w = 0.12;

function T(e, t, n, r, i, a) {
  for (let o of d)
    if (S(e, n, r, a, o.x, o.z, o.baseRadius - w, C)) {
      let s = t + (i - t) * C[0],
        c = t + (i - t) * C[1];
      if (Math.min(s, c) < o.baseHeight) return !1;
      if (S(e, n, r, a, o.x, o.z, o.shaftRadius - w, C)) {
        let e = t + (i - t) * C[0],
          n = t + (i - t) * C[1];
        if (Math.min(e, n) < o.height) return !1;
      }
    }
  return !0;
}

function E(e, t, n, r) {
  for (let i of d)
    if (S(e, t, n, r, i.x, i.z, i.baseRadius - w, C)) return !1;
  return !0;
}

function D(e, t, n) {
  for (let r of d)
    for (let [i, a] of [
        [r.baseRadius - 0.25, r.baseHeight],
        [r.shaftRadius - 0.1, r.height],
      ])
      if (S(e.x, e.z, t.x, t.z, r.x, r.z, i, C)) {
        let i = e.y + (t.y - e.y) * C[0];
        if (i < a)
          return ((n.x = e.x + (t.x - e.x) * C[0]), (n.y = i), (n.z = e.z + (t.z - e.z) * C[0]), r);
      }
  return null;
}
export {
  t as _,
  D as a,
  T as c,
  S as d,
  _ as f,
  a as g,
  o as h,
  s as i,
  x as l,
  r as m,
  l as n,
  y as o,
  i as p,
  u as r,
  c as s,
  d as t,
  E as u,
};