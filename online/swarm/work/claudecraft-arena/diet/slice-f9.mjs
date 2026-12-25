import { v as Z, u as od, d as _u } from './classes-BBJhPp0P.js';
import { F as as, V as nc, en as gc, on as eu, an as dc, $t as go } from './parts-rNNH5cEj.js';
import { t as $, _ as dd } from './abilities-BijQv1Pl.js';
import { rn as _n, Sn as z, P as N, R as R, an as me, gt as ut, q as hn, lt as K, Zt as U, W as H, dt as it, nn as ln, un as ir, St as B, ln as G, Xt as se, ur as ar, wr as dr, $r as t } from './nodes-CZbcYd5U.js';
import { l as ui, i as li, t as _i, d as ai, n as fi, r as hi } from './world-3qRJ45ut.js';
var r5 = 0.25;
var i5 = 0.45;
var a5 = {
    stottannringen: {
      fence: {
        top: 4.6,
        tips: 6.4,
        thick: 0.9
      },
      edge: 8.3,
      foot: 2.1,
      port: [
        [3.75, 6.1, 0, 9.8, 35.25, 38.2],
        [4, 6.3, 0, 1.8, 38.2, 47.5],
      ],
      house: [
        [4.9, 7.1, 0, 5.4, 42.9, 44.2]
      ],
      solid: [
        [6, 8.3, 0, 6.9, 34.7, 37.3],
        [6.75, 7.15, 4.4, 5.4, 42.9, 44.2],
      ],
      beam: [0, 4, 3.4, 6.7, 35.5, 37.2],
      grid: [0, 4, 0, 5.3, 35.75, 36.45],
      pillar: {
        stein: [
          [3.1, 0, 1.3],
          [2.75, 1.3, 2.9],
          [2.05, 2.9, 8.8],
          [2.65, 3.5, 4.9],
          [2.75, 6.8, 8.8],
        ],
      },
    },
    lovegarden: {
      fence: {
        top: 3.7,
        tips: 5.5,
        thick: 2
      },
      edge: 8,
      clear: !0,
      foot: 1.8,
      port: [
        [3.55, 8, 0, 14, 34.9, 38.3],
        [4, 6.5, 0, 1.7, 38.2, 39.8],
        [5.4, 6.5, 0, 1.4, 39.7, 46.6],
      ],
      house: [
        [4.6, 7.1, 0, 4, 46.4, 49]
      ],
      solid: [],
      beam: [0, 4, 3.4, 7.4, 35.4, 38.1],
      grid: [0, 4, 0, 5.3, 35.7, 36.3],
      pillar: {
        bal: [
          [2.15, 0, 2.9],
          [1.2, 2.9, 4.5],
          [1.55, 4.5, 6.2],
        ],
        statue: [
          [3.45, 0, 2.9],
          [2.7, 2.8, 3.3],
          [2.1, 3.2, 6.4],
          [2.35, 6.4, 7.7],
          [2, 7.6, 8.9],
        ],
      },
    },
  };
var o5 = [0, 0];
var s5 = [0, 0];
function c5(e, t, n, r, i) {
  if (e + t * n < i) return n;
  if (t >= 0) return 1 / 0;
  let a = (i - e) / t;
  return a < r ? a : 1 / 0;
};
function l5(e) {
  if (!e?.heightAt) return () => 0;
  let t = new Float32Array(40401).fill(-1e3);
  return (
    e.root.updateMatrixWorld(!0),
    e.root.traverse((e) => {
      if (
        !e.isMesh ||
        (!/^land\d+/.test(e.name + `|` + (e.parent?.name ?? ``)) &&
          !/^land\d+/.test(e.parent?.name ?? ``))
      )
        return;
      let n = e.geometry.attributes.position,
        r = e.geometry.index,
        i = e.matrixWorld.elements,
        a = r ? r.count : n.count,
        o = [0, 0, 0],
        s = [0, 0, 0],
        c = [0, 0, 0];
      for (let e = 0; e + 2 < a; e += 3) {
        for (let t = 0; t < 3; t++) {
          let a = r ? r.getX(e + t) : e + t,
            l = n.getX(a),
            u = n.getY(a),
            d = n.getZ(a);
          ((o[t] = i[0] * l + i[4] * u + i[8] * d + i[12]),
            (s[t] = i[1] * l + i[5] * u + i[9] * d + i[13]),
            (c[t] = i[2] * l + i[6] * u + i[10] * d + i[14]));
        }
        let a = Math.max(-100, Math.floor(Math.min(...o))),
          l = Math.min(100, Math.ceil(Math.max(...o))),
          u = Math.max(-100, Math.floor(Math.min(...c))),
          d = Math.min(100, Math.ceil(Math.max(...c))),
          f = (c[1] - c[2]) * (o[0] - o[2]) + (o[2] - o[1]) * (c[0] - c[2]);
        if (!(a > l || u > d || Math.abs(f) < 1e-9))
          for (let e = u; e <= d; e++)
            for (let n = a; n <= l; n++) {
              let r = ((c[1] - c[2]) * (n - o[2]) + (o[2] - o[1]) * (e - c[2])) / f,
                i = ((c[2] - c[0]) * (n - o[2]) + (o[0] - o[2]) * (e - c[2])) / f,
                a = 1 - r - i;
              if (r < -0.01 || i < -0.01 || a < -0.01) continue;
              let l = r * s[0] + i * s[1] + a * s[2],
                u = (e + 100) * 201 + n + 100;
              l > t[u] && (t[u] = l);
            }
      }
    }),
    (n, r) => {
      if (Math.abs(n) < 43.5 && Math.abs(r) < 55.5) return e.heightAt(n, r);
      let i = Math.min(199.999, Math.max(0, n + 100)),
        a = Math.min(199.999, Math.max(0, r + 100)),
        o = i | 0,
        s = (a | 0) * 201 + o,
        c = Math.max(t[s], t[s + 1], t[s + 201], t[s + 201 + 1]);
      return c > -900 ? c : e.heightAt(n, r);
    }
  );
};
function u5(e, t, n, r, i, a) {
  if (Math.abs(t) < 1e-9) return e > i && e < a ? n : 1 / 0;
  let o = (i - e) / t,
    s = (a - e) / t,
    c = Math.max(n, Math.min(o, s));
  return c < Math.min(r, Math.max(o, s)) ? c : 1 / 0;
};
function d5(e) {
  let t = l5(e),
    n = a5[li] ?? a5.stottannringen,
    {
      top: r,
      tips: i,
      thick: a
    } = n.fence,
    o = n.edge,
    s = Array(8).fill(!1),
    c = (e, t, n, r) => (e * e) / (n * n) + (t * t) / (r * r),
    l = [],
    u = [],
    d = [];
  for (let e of [1, -1]) {
    let t = (t) => (e > 0 ? [t[4], t[5]] : [-t[5], -t[4]]),
      r = (e) => [1, -1].map((n) => [...(n > 0 ? [e[0], e[1]] : [-e[1], -e[0]]), e[2], e[3], ...t(e)]);
    for (let e of n.solid) l.push(...r(e));
    for (let [t, i] of [
        [n.port, 4],
        [n.house ?? [], 6],
      ])
      for (let a of t)
        for (let t of r(a))
          u.push({
            b: t,
            foot: [t[0], t[1], 0, Math.min(t[3], n.foot + 0.3), t[4], t[5]],
            k: e > 0 ? i : i + 1,
          });
    for (let [r, i] of [
        [n.beam, !1],
        [n.grid, !0],
      ])
      d.push([
        [-r[1], r[1], r[2], r[3], ...t(r)], e > 0 ? 4 : 5, i
      ]);
  }
  let f = _i.map((e) => n.pillar[e.kind] ?? Object.values(n.pillar)[0]),
    p = n.beam[4];
  return {
    cast: function(e, m, h, g, _ = !1, v = r5) {
      let y = h,
        b = _ === !0,
        x = e.x + m.x * h,
        S = e.z + m.z * h;
      _i.forEach((t, n) => {
        s[n] = !1;
        let r = Math.hypot(e.x - t.x, e.z - t.z);
        for (let [i, a, o] of f[n]) {
          let c = i + v + (b && r > i + v + i5 ? i5 : 0);
          if (!ai(e.x, e.z, x, S, t.x, t.z, c, o5) || o5[0] <= 0) continue;
          let l = u5(e.y, m.y, o5[0] * h, o5[1] * h, a - v, o + v);
          l !== 1 / 0 && ((s[n] = !0), b || (y = Math.min(y, l)));
        }
      });
      let C = fi - v,
        w = hi - v,
        T = fi + a + v,
        E = hi + a + v,
        D = c(e.x, e.z, C, w) < 1,
        O = f5(e, m, h, C, w, s5),
        k = s5[0],
        A = s5[1],
        j = f5(e, m, h, T, E, s5),
        M = s5[0],
        N = s5[1],
        P = (t, n) => {
          (Math.abs(e.x + m.x * t) < o &&
            Math.abs(e.z + m.z * t) > 30 &&
            (t = Math.abs(m.x) < 1e-6 ? 1 / 0 : Math.max(t, ((m.x > 0 ? o : -o) - e.x) / m.x)),
            n <= t ||
            ((y = Math.min(y, c5(e.y, m.y, t, n, r + v))),
              D && h - t < 4 + a && c5(e.y, m.y, t, h, i + v) < 1 / 0 && (y = Math.min(y, t))));
        };
      if (
        (j && (O ? (!D && M > 0 && P(M, k), A < h && P(A, N)) : P(M, N)),
          s.fill(!1, 4),
          Math.max(Math.abs(e.z), Math.abs(S)) > 34)
      ) {
        for (let t of l) y = Math.min(y, p5(e, m, h, t, v));
        let t = _ && Math.abs(e.z) > p - 1,
          r = [];
        for (let i of u) {
          let a = p5(e, m, h, i.b, v);
          if (a === 1 / 0) continue;
          let o = i.b[3] > n.foot;
          if (!_ || (!t && !(n.clear && o) && a >= 2.5)) {
            y = Math.min(y, a);
            continue;
          }
          o && r.push(i.k, a);
          let s = t || (n.clear && i.k > 5) ? p5(e, m, h, i.foot, v) : 1 / 0;
          s >= 2.5 && (y = Math.min(y, s));
        }
        for (let e = 0; e < r.length; e += 2) r[e + 1] < y && (s[r[e]] = !0);
        for (let [t, n, r] of d) {
          if (!_) {
            if (!r || !g) {
              let r = p5(e, m, h, t, v);
              r < 1 / 0 && ((s[n] = !0), (y = Math.min(y, r)));
            }
            continue;
          }
          let i = n === 4 ? 1 : -1,
            a = e.z * i,
            o = (e.z + m.z * y) * i;
          Math.min(a, o) < p && Math.max(a, o) > p && (s[n] = !0);
        }
      }
      if (
        (m.y < 0 && (y = Math.min(y, Math.max(0, (e.y - v) / -m.y))),
          Math.max(Math.abs(x) - fi, Math.abs(S) - hi) > 0 || c(x, S, fi, hi) > 1)
      ) {
        let n = (n) => e.y + m.y * n < t(e.x + m.x * n, e.z + m.z * n) + v;
        for (let e = 1; e < y + 1; e += 1) {
          let t = Math.min(e, y);
          if (!n(t)) continue;
          let r = t - 1,
            i = t;
          for (let e = 0; e < 6; e++) {
            let e = (r + i) / 2;
            n(e) ? (i = e) : (r = e);
          }
          y = Math.max(0, r);
          break;
        }
      }
      return Math.max(0, y);
    },
    gap: function(e, n, i) {
      let s = (e) => i?.[e] < 0.02,
        p = e.y - t(e.x, e.z);
      if (
        (_i.forEach((t, n) => {
            for (let [r, i, a] of f[n]) {
              let n = Math.hypot(e.x - t.x, e.z - t.z) - r,
                o = Math.max(i - e.y, e.y - a);
              p = Math.min(p, n > 0 && o > 0 ? Math.hypot(n, o) : Math.max(n, o));
            }
          }),
          e.y < r && !(Math.abs(e.x) < o && Math.abs(e.z) > 30))
      ) {
        let t = (1 - Math.sqrt(c(e.x, e.z, fi, hi))) * fi,
          n = (Math.sqrt(c(e.x, e.z, fi + a, hi + a)) - 1) * fi;
        p = Math.min(p, Math.max(t, n));
      }
      for (let t of [
          ...l,
          ...u.map((e) => (s(e.k) ? e.foot : e.b)),
          ...d.filter((e) => !s(e[1]) && (!e[2] || !n)).map((e) => e[0]),
        ]) {
        let n = [t[0] - e.x, e.x - t[1], t[2] - e.y, e.y - t[3], t[4] - e.z, e.z - t[5]],
          r = Math.max(...n);
        p = Math.min(
          p,
          r > 0 ?
          Math.hypot(Math.max(n[0], n[1], 0), Math.max(n[2], n[3], 0), Math.max(n[4], n[5], 0)) :
          r,
        );
      }
      return p;
    },
    ground: t,
    blocked: s,
    inside: (e) => Math.abs(e.z) > p,
  };
};
function f5(e, t, n, r, i, a) {
  a[0] = a[1] = 0;
  let o = e.x / r,
    s = e.z / i,
    c = t.x / r,
    l = t.z / i,
    u = c * c + l * l,
    d = o * c + s * l,
    f = o * o + s * s - 1,
    p = d * d - u * f;
  if (u < 1e-9) return (f < 0 && (a[1] = n), f < 0);
  if (p <= 0) return !1;
  let m = Math.sqrt(p),
    h = (-d - m) / u,
    g = (-d + m) / u;
  return g <= 0 || h >= n ? !1 : ((a[0] = Math.max(0, h)), (a[1] = Math.min(n, g)), !0);
};
function p5(e, t, n, r, i = r5) {
  let a = 0,
    o = n;
  for (let [n, s, c, l] of [
      [e.x, t.x, r[0], r[1]],
      [e.y, t.y, r[2], r[3]],
      [e.z, t.z, r[4], r[5]],
    ]) {
    let e = c - i,
      t = l + i;
    if (Math.abs(s) < 1e-9) {
      if (n < e || n > t) return 1 / 0;
      continue;
    }
    let r = (e - n) / s,
      u = (t - n) / s;
    if (((a = Math.max(a, Math.min(r, u))), (o = Math.min(o, Math.max(r, u))), a > o)) return 1 / 0;
  }
  return a > 0 ? a : 1 / 0;
};
var m5 = 0.9;
var h5 = 0.06;
var g5 = 60;
var _5 = 20;
var e7 = (89 * Math.PI) / 180;
var t7 = 1.2;
var n7 = 2;
var r7 = 0.11;
var i7 = 0.08;
var a7 = {
    far: 0.36,
    rays: 14,
    plan: 40,
    speed: 54,
    fade: 0.09,
    spin: 9,
    run: 13
  };
var o7 = Math.PI;
var s7 = Math.PI / 2;
var c7 = {
    dist: 7,
    pitch: (12 * Math.PI) / 180,
    time: 1.2,
    longest: 2.2,
    turn: (75 * Math.PI) / 180,
    front: 0.6,
    grace: 0.35,
    slip: 0.05,
  };
var l7 = {
    after: 1.5,
    glide: 0.8,
    next: 0.8,
    turn: (70 * Math.PI) / 180,
    calm: 0.35
  };
var u7 = (e) => (1 - Math.cos(Math.PI * go(e, 0, 1))) / 2;
var d7 = (e) => ((s7 / Math.hypot(e, 1)) * 180) / Math.PI;
function p7(e, n, {
  arena: r
} = {}) {
  let i = e.camera,
    a = d5(r),
    o = Z.get(`camera`),
    s = go((o.pitch * Math.PI) / 180, -e7, e7),
    c = go(o.dist, 0, 39),
    l = c,
    u = !1,
    d = n.height * m5,
    f = !1,
    p = !0,
    m = null,
    h = null,
    g = 0,
    _ = null,
    v = null,
    y = 0,
    b = null,
    x = 0,
    S = null,
    C = {
      x: 0,
      z: 0,
      px: 0,
      pz: 0
    },
    w = Array(8).fill(!1),
    T = {
      x: 0,
      y: 0,
      z: 0
    },
    E = {
      x: 0,
      y: 0,
      z: 0
    },
    D = Array(8).fill(1),
    O = new t(),
    k = new t(),
    A = new t(),
    j = new t(),
    M = {
      o: i.position,
      d: new t()
    },
    N = {
      x: 0,
      y: 0,
      z: 0
    },
    P = {
      yaw: n.yaw,
      orbit: 0,
      dist: c,
      pivot: N,
      world: a,
      fade: D,
      fadePillars: !1,
      get pitch() {
        return s;
      },
      get wish() {
        return c;
      },
      zoomSteps(e, t = !1) {
        e && (F(), (c = go(c + e, 0, 39)), t && c < 0.65 && (c = e < 0 ? 0 : 0.65), (u = t), (g = 1));
      },
      zoomBy(e) {
        (F(), (c = l = go(Math.max(0.6, l) * e, 0, 39)) < 0.65 && e < 1 && (c = l = 0), (g = 1));
      },
      tilt(e) {
        e && ((s = go(s + e, -e7, e7)), (g = 1));
      },
      follow() {
        Math.abs(P.orbit) > 0.01 &&
          (m = {
            from: P.orbit,
            t: 0,
            dur: go(Math.abs(P.orbit) / o7, 0.1, 2)
          });
      },
      stay() {
        m = null;
      },
      reset(e) {
        ((P.yaw = e), (P.orbit = 0), (f = !1), (S = null), (h = m = _ = v = null), (y = 0));
      },
      get watching() {
        return v && !_ ? v.u : null;
      },
      watchNext(e = !1) {
        let t = te();
        if (!v || !t.length) return;
        let n = b.list,
          r = n.indexOf(v.u),
          i = n.length;
        for (let a = 1; a <= i; a++) {
          let o = n[(r + (e ? -a : a) + i * 2) % i];
          if (t.includes(o)) {
            o !== v.u && B(o);
            return;
          }
        }
      },
      get ending() {
        return _;
      },
      ray(e, t) {
        return (M.d.set(e, t, 0.5).unproject(i).sub(i.position).normalize(), M);
      },
      update: function(t, o, y) {
        if (
          ((t = Math.min(t, 0.1)),
            (p = y.gatesOpen),
            (b = y),
            ne(t, o),
            y.phase === `over` && !_ && f && R(y),
            _ &&
            ((_.t += t),
              (g = 0),
              !_.free &&
              (_.t > c7.grace &&
                ((_.slip += Math.abs(dc(o + P.orbit - _.last)) + Math.abs(s - _.tip)),
                  _.slip > c7.slip && (_.free = !0)),
                !_.free)))
        ) {
          let t = (e) => (_.still ? (_.t < c7.time ? 0 : 1) : u7(_.t / e)),
            n = t(c7.time);
          (_.still && n && !_.cut && ((_.cut = !0), e.cut?.()),
            (_.last = dc(_.from.yaw + _.turn * t(_.spin))),
            (P.orbit = dc(_.last - o)),
            (_.tip = s = _.from.pitch + (c7.pitch - _.from.pitch) * n),
            (c = l = _.from.dist + (_.dist - _.from.dist) * n),
            (m = h = null));
        }
        (m &&
          ((m.t += t),
            (P.orbit = m.from * (1 - u7(m.t / m.dur))),
            m.t >= m.dur && ((P.orbit = 0), (m = null))),
          (P.yaw = dc(o + P.orbit)));
        let x = n.view,
          S = I(n);
        if (
          (f || ((d = S), (f = !0), e.cut?.()),
            (d += go(S - d, -1.2 * t, t7 * t)),
            (N.x = x.x),
            (N.y = x.y + d),
            (N.z = x.z),
            v && !_)
        ) {
          let e = v,
            t = e.u.view,
            n = u7(e.t / l7.glide);
          ((N.x = e.x + (t.x - e.x) * n),
            (N.y = e.y + (t.y + I(e.u) - e.y) * n),
            (N.z = e.z + (t.z - e.z) * n));
        }
        if (_) {
          let e = _.hero.view,
            t = _.still ? (_.t < c7.time ? 0 : 1) : u7(_.t / c7.time),
            n = _.from;
          ((N.x = n.x + (e.x - n.x) * t),
            (N.y = n.y + (e.y + I(_.hero) - n.y) * t),
            (N.z = n.z + (e.z - n.z) * t));
        }
        let C = c - l,
          T = (u ? g5 : _5) * t;
        ((l += go(u && Math.abs(C) > 0.002 ? C * (1 - Math.exp(-t / h5)) : C, -T, T)),
          (v || _) && (e.focus = j.set(N.x, (_?.hero ?? v.u).view.y, N.z)));
        let E = Math.cos(s),
          M = Math.sin(s),
          F = Math.sin(P.yaw),
          ee = Math.cos(P.yaw);
        k.set(-F * E, M, -ee * E);
        let L = P.fadePillars || _ ? !0 : `port`,
          te = re(t, L),
          z = l > 0.05 ? a.cast(N, k, l, p, L) : l;
        for (let e = 0; e < 8; e++)
          D[e] += go(
            ((L === !0 || e > 3) && l > 0.05 && (a.blocked[e] || w[e]) ? 0 : 1) - D[e],
            -t / i7,
            t / i7,
          );
        r?.fadePillars?.(D);
        let B = l;
        h &&
          ((h.t += t), (B = h.from + (l - h.from) * u7(h.t / n7)), h.t >= n7 || h.from >= l) &&
          ((h = null), (B = l));
        let V = Math.max(0, Math.min(z, te));
        (B - V > r7 || (h && B > V) ?
          ((V = Math.max(V, P.dist - a7.speed * t)) > z &&
            a.cast(N, k, V, p, L, 0.03) < V &&
            (V = Math.max(0, z)),
            B > V && ((B = V), (h = {
              from: B,
              t: 0
            }))) :
          (V = Math.max(0, z)),
          (P.dist = B = Math.min(B, Math.max(V, 0))),
          O.set(N.x + k.x * B, N.y + k.y * B, N.z + k.z * B),
          i.position.copy(O),
          i.lookAt(A.copy(O).sub(k)));
        let ie = d7(i.aspect);
        (Math.abs(i.fov - ie) > 1e-4 && ((i.fov = ie), i.updateProjectionMatrix()),
          i.updateMatrixWorld(),
          g &&
          (g -= t) <= 0 &&
          ((g = 0),
            Z.set(`camera.dist`, Math.round(c * 10) / 10),
            Z.set(`camera.pitch`, Math.round((s * 1800) / Math.PI) / 10)));
      },
      dispose() {
        r?.fadePillars?.(Array(8).fill(1));
      },
      get gap() {
        return a.gap(i.position, p, D);
      },
    },
    F = () => {
      _ && _.t > c7.grace && (_.free = !0);
    },
    I = (e) => (e.dead ? Math.min(0.9, e.height * m5) : e.height * m5);

  function ee(e) {
    if (e.winner == null || (!n.dead && n.team === e.winner)) return n;
    let t = e.list.reduce((e, t) => (t.dead && (!e || t.deadAt > e.deadAt) ? t : e), null),
      r = e.recaps?.[t?.id]?.killer,
      i = e.list.filter((t) => !t.dead && t.team === e.winner);
    return (
      i.find((e) => e.id === r) ??
      i.find((e) => e === v?.u) ??
      i.sort(
        (e, t) =>
        Math.hypot(e.view.x - n.view.x, e.view.z - n.view.z) -
        Math.hypot(t.view.x - n.view.x, t.view.z - n.view.z),
      )[0] ??
      n
    );
  }

  function L(e, n, r) {
    let i = {
        x: n.view.x,
        y: n.view.y + I(n),
        z: n.view.z
      },
      o = new t(),
      s = Math.cos(c7.pitch),
      c = P.yaw,
      l = c,
      u = 1 / 0;
    for (let t = 0; t < 48; t++) {
      let d = dc(c + (t / 48) * Math.PI * 2),
        f = Math.abs(dc(d - n.view.yaw - Math.PI));
      o.set(-Math.sin(d) * s, Math.sin(c7.pitch), -Math.cos(d) * s);
      let m =
        Math.abs(f - c7.front) * +!n.dead + Math.abs(dc(d - c)) * 0.35 + (r - a.cast(i, o, r, p)) * 1.5;
      for (let t of e.list)
        if (t !== n && !t.dead) {
          let e = t.view.x - i.x,
            n = t.view.z - i.z,
            a = -(e * Math.sin(d) + n * Math.cos(d)),
            o = Math.abs(e * Math.cos(d) - n * Math.sin(d));
          a > 0 && a < r + 1 && o < 1.3 && (m += 1.3 - o);
        }
      m < u && ((u = m), (l = d));
    }
    return l;
  }

  function R(e) {
    let t = ee(e),
      n = c7.dist * go(t.height / 2, 0.75, 1),
      r = L(e, t, n),
      i = dc(r - P.yaw);
    ((_ = {
        t: 0,
        hero: t,
        dist: n,
        turn: i,
        free: !1,
        slip: 0,
        from: {
          yaw: P.yaw,
          pitch: s,
          dist: P.dist,
          x: N.x,
          y: N.y,
          z: N.z
        },
        spin: go(Math.abs(i) / c7.turn, c7.time, c7.longest),
        still: !!Z.get(`calm`),
        last: P.yaw,
        tip: s,
      }),
      (m = h = null));
  }
  let te = () => (b?.list ?? []).filter((e) => e !== n && e.team === n.team && !e.dead),
    z = (e) =>
    te().sort(
      (t, n) =>
      Math.hypot(t.view.x - e.x, t.view.z - e.z) - Math.hypot(n.view.x - e.x, n.view.z - e.z),
    )[0];

  function B(t) {
    let n = !!Z.get(`calm`);
    ((v = {
        u: t,
        t: n ? l7.glide : 0,
        gone: 0,
        slip: 0,
        still: n,
        hands: n,
        last: null,
        x: N.x,
        y: N.y,
        z: N.z,
      }),
      n && e.cut?.());
  }

  function ne(e, t) {
    if (n.dead && b.phase === `fight`) {
      if (((y += e), !v)) {
        if (y < l7.after) return;
        let e = z(n.view);
        if (!e) return;
        B(e);
      }
      if (((v.t += e), v.u.dead)) {
        v.gone += e;
        let t = v.gone > l7.next && z(v.u.view);
        t && B(t);
      }
      if (
        (v.last !== null &&
          !v.hands &&
          ((v.slip += Math.abs(dc(t + P.orbit - v.last))), v.slip > c7.slip && (v.hands = !0)),
          !v.hands && !v.u.dead)
      ) {
        let r = v.u.view,
          i = b.units?.get(v.u.targetId),
          a =
          i && !i.dead && i.team !== n.team && b.canSee(n.id, i.id) ?
          Math.atan2(i.view.x - r.x, i.view.z - r.z) :
          r.yaw,
          o = dc(a - t - P.orbit),
          s = Math.sign(o) * Math.max(0, Math.abs(o) - l7.calm);
        P.orbit = dc(P.orbit + go(s * 1.5, -l7.turn, l7.turn) * e * Math.min(1, v.t / l7.glide));
      }
      v.last = dc(t + P.orbit);
    }
  }

  function re(e, t) {
    w.fill(!1);
    let r = S === null || e <= 0 ? 0 : dc(P.yaw - S) / e,
      i = 1 - Math.exp(-e / 0.03),
      o = S === null || e <= 0 ? 0 : (N.x - C.px) / e,
      c = S === null || e <= 0 ? 0 : (N.z - C.pz) / e,
      u = Math.hypot(o, c) > a7.run;
    ((x += (go(r, -a7.spin, a7.spin) - x) * i),
      (C.x += ((u ? 0 : o) - C.x) * i),
      (C.z += ((u ? 0 : c) - C.z) * i),
      (S = P.yaw),
      (C.px = N.x),
      (C.pz = N.z));
    let d = Math.hypot(C.x, C.z) > 0.5,
      f = Math.abs(x) > Math.abs(r) ? r : x;
    if (!(l > 0.05) || (Math.abs(f) < 0.05 && !d)) return 1 / 0;
    let m = Math.cos(s),
      h = a7.far / a7.rays,
      g = 1 / 0;
    ((E.y = k.y), (T.y = N.y));
    for (let e = 1; e <= a7.rays; e++) {
      let r = e * h,
        i = P.yaw + go(f * r, -Math.PI * 0.6, Math.PI * 0.6),
        o = a7.plan * (r - h);
      if (o >= g || o >= l) break;
      ((E.x = -Math.sin(i) * m),
        (E.z = -Math.cos(i) * m),
        (T.x = N.x),
        (T.z = N.z),
        d &&
        !_ &&
        !v &&
        ((T.x += C.x * r),
          (T.z += C.z * r),
          ui(T, null, n.radius ?? 0.62, n.area ?? `arena`, Math.sign(N.z), p)));
      let s = a.cast(T, E, l, p, t);
      if (r <= a7.fade + h)
        for (let e = 0; e < 8; e++)
          w[e] ||= a.blocked[e] && (!d || (e !== 4 && e !== 5) || !a.inside(N));
      s < l && (g = Math.min(g, s + o));
    }
    return g;
  }
  return P;
};
var m7 = {
  sure: 200,
  max: 800,
  x: 9.2,
  y: 16.3
};
function h7(e, t, n, r) {
  let i = e.ownerDocument,
    a = i.defaultView,
    o = /Electron/.test(a.navigator.userAgent),
    s = /Mac/.test(a.navigator.platform),
    c = {
      l: !1,
      r: !1,
      free: !1,
      x: 0,
      y: 0,
      seen: !1,
      dx: 0,
      dy: 0,
      get locked() {
        return i.pointerLockElement === e;
      },
      get looking() {
        return c.l || c.r || c.free;
      },
      take: function() {
        let e = {
          x: c.dx,
          y: c.dy
        };
        return ((c.dx = c.dy = 0), e);
      },
      release: g,
      setFree: _,
    },
    l = null,
    u = null,
    d = !1,
    f = -1e9,
    p = !1;

  function m() {
    if (c.locked || performance.now() - f < 250) return;
    f = performance.now();
    let t = (t) => {
      try {
        return e.requestPointerLock?.(t);
      } catch {
        return null;
      }
    };
    r() ?
      t({
        unadjustedMovement: !0
      })?.catch?.((e) => {
        e?.name === `NotSupportedError` && t()?.catch?.(() => {});
      }) :
      t()?.catch?.(() => {});
  }

  function h() {
    ((f = -1e9), (l = null), (e.style.cursor = ``), c.locked && ((p = !0), i.exitPointerLock()));
  }

  function g() {
    ((c.l = c.r = c.free = !1), (u = null), (c.dx = c.dy = 0), h());
  }

  function _(t) {
    t !== c.free && ((c.free = t), t ? ((e.style.cursor = `none`), m()) : !c.l && !c.r && h());
  }
  return (
    t(e, `mousedown`, (t) => {
      if (n.blocked() || (t.button !== 0 && t.button !== 2)) return;
      (t.preventDefault(), i.activeElement && i.activeElement !== i.body && i.activeElement.blur?.());
      let r = t.button === 2 || (s && t.ctrlKey);
      (t.button === 0 && (d = r),
        c.locked ||
        ((c.x = t.clientX), (c.y = t.clientY), (c.seen = !0), (l = {
          x: t.screenX,
          y: t.screenY
        })),
        n.press(r ? 2 : 0, t) !== !1 &&
        ((u = c.l || c.r ? null : {
            t: t.timeStamp,
            x: 0,
            y: 0
          }),
          r ? (c.r = !0) : (c.l = !0),
          (e.style.cursor = `none`),
          o || !u) &&
        m());
    }),
    t(a, `mouseup`, (e) => {
      let t = e.button === 2 || (e.button === 0 && d);
      if ((e.button !== 0 && e.button !== 2) || (e.button === 0 && (d = !1), !(t ? c.r : c.l))) return;
      t ? (c.r = !1) : (c.l = !1);
      let r = u ? e.timeStamp - u.t : 1e9,
        i = r < m7.sure || (r < m7.max && u.x < m7.x && u.y < m7.y);
      ((u = null), c.looking ? c.free && m() : h(), n.release(t ? 2 : 0, i && !c.l && !c.r, e));
    }),
    t(a, `mousemove`, (e) => {
      let t = c.locked,
        n = e.movementX,
        r = e.movementY;
      (t ||
        (e.isTrusted && ((n = l ? e.screenX - l.x : 0), (r = l ? e.screenY - l.y : 0)),
          (l = {
            x: e.screenX,
            y: e.screenY
          }),
          (c.x = e.clientX),
          (c.y = e.clientY),
          (c.seen = !0)),
        c.looking &&
        (e.isTrusted && !c.free && e.buttons === 0 ?
          g() :
          (n || r) &&
          (u && ((u.x += Math.abs(n)), (u.y += Math.abs(r))), (c.dx += n), (c.dy += r), t || m())));
    }),
    t(i, `pointerlockchange`, () => {
      if (c.locked)((p = !1), c.looking || h());
      else {
        let e = p;
        ((p = !1), (l = null), c.free && (e ? m() : _(!1)));
      }
    }),
    t(e, `contextmenu`, (e) => e.preventDefault()),
    t(a, `contextmenu`, (e) => {
      c.looking && e.preventDefault();
    }),
    c
  );
};
function g7(e) {
  let t = _n(new z(0xff8a3c)),
    n = _n(0),
    r = _n(0),
    i = new N({
      transparent: !0,
      depthWrite: !1,
      side: 2
    }),
    a = R(() => {
      let e = me().sub(0.5).mul(2.1).toVar(),
        i = ut(e).toVar(),
        a = hn(e.y, e.x),
        o = K(0.012),
        s = (e, t) => U(t.add(o), t, H(i.sub(e))),
        c = s(K(1), K(0.018)),
        l = s(K(0.86), K(0.007)).mul(0.55),
        u = s(K(0.93), K(0.045))
        .mul(
          U(
            0.1,
            0.07,
            H(
              it(
                a
                .div(Math.PI * 2)
                .mul(24)
                .add(ln.mul(0.35)),
              ).sub(0.5),
            ),
          ),
        )
        .mul(0.8),
        d = U(0.02, 0.008, H(e.x))
        .add(U(0.02, 0.008, H(e.y)))
        .mul(U(0.16, 0.1, i))
        .mul(0.9),
        f = U(1, 0.2, i)
        .oneMinus()
        .mul(U(1, 0.98, i))
        .mul(0.26)
        .add(U(1, 0.98, i).mul(0.07)),
        p = s(it(r.mul(0.8)), K(0.03))
        .mul(U(1, 0.7, it(r.mul(0.8))))
        .mul(0.25),
        m = c.add(l).add(u).add(d).add(f).add(p).min(1);
      return ir(B(t, G(1, 0.95, 0.85), c.mul(0.35)).mul(K(1.35).add(se(ln.mul(5)).mul(0.1))), m.mul(n));
    })();
  ((i.colorNode = a.rgb), (i.opacityNode = a.a));
  let o = new ar(new dr(2.1, 2.1).rotateX(-Math.PI / 2), i);
  ((o.name = `bakkesikte`),
    (o.position.y = 0.06),
    (o.visible = !1),
    (o.renderOrder = 5),
    e.scene.add(o));
  let s = new z(0xff8a3c),
    c = new z(0xd21f1f),
    l = !1;
  return {
    show(e, n, i, a) {
      (l || ((l = !0), (r.value = 0)),
        (o.visible = !0),
        (o.position.x = e),
        (o.position.z = n),
        o.scale.set(i, 1, i),
        t.value.copy(a ? s : c));
    },
    hide() {
      l = !1;
    },
    update(e) {
      ((r.value += e),
        (n.value += (+!!l - n.value) * (1 - Math.exp(-e * 22))),
        !l && n.value < 0.01 && (o.visible = !1));
    },
    dispose() {
      (e.scene.remove(o), o.geometry.dispose(), i.dispose());
    },
  };
};
var _7 = 40;
var e9 = 90;
var t9 = 180;
var n9 = (e, t) => [1, t, t / 2].some((t) => Math.abs(e * t - Math.round(e * t)) < 1e-4);
function r9(
  e = globalThis.navigator,
  t = globalThis.WheelEvent,
  n = () => globalThis.devicePixelRatio ?? 1,
) {
  let r = /Mac/.test(e?.platform ?? e?.userAgent ?? ``),
    i = !!t && `momentum` in t.prototype,
    a = !1,
    o = {
      t: -1e9,
      way: null,
      x: 0,
      y: 0,
      rest: 0
    },
    s = {
      t: -1e9,
      size: 0,
      falls: 0,
      peak: 0,
      tail: !1
    };

  function c(e, t) {
    return (
      e.timeStamp - s.t > 90 && (s = {
        t: 0,
        size: 0,
        falls: 0,
        peak: 0,
        tail: !1
      }),
      t > s.size * 1.15 + 1 ? ((s.falls = 0), (s.tail = !1), (s.peak = t)) : t <= s.size && s.falls++,
      (s.peak = Math.max(s.peak, t)),
      (s.size = t),
      (s.t = e.timeStamp),
      s.falls >= 7 && t < s.peak * 0.75 && (s.tail = !0),
      s.tail
    );
  }
  return {
    read: function(e, t = `auto`) {
      let {
        deltaX: s,
        deltaY: l
      } = e,
      u = n(),
        d = n9(s, u) && n9(l, u);
      if (e.ctrlKey && !a)
        return {
          kind: `pinch`,
          factor: Math.exp(Math.max(-50, Math.min(50, l)) / 100),
          device: `flate`,
        };
      let f = e.deltaMode === 0 && ((s !== 0 && l !== 0) || (r ? d : d && Math.abs(l) < 60)),
        p = f ? `flate` : `mus`;
      if (f && (i ? e.momentum === !0 : c(e, Math.hypot(s, l)) && (t === `flate` || o.way === `pan`)))
        return {
          kind: `tail`,
          device: null
        };
      if (!f) {
        let t = Math.abs(l || s) / (e.deltaMode === 1 ? 3 : r ? _7 : 100);
        return (
          (o.t = -1e9), {
            kind: `zoom`,
            steps: Math.sign(l || s) * Math.max(1, Math.min(4, Math.round(t))),
            device: p
          }
        );
      }
      if (t !== `flate`) {
        if (
          (e.timeStamp - o.t > t9 && (o = {
              t: 0,
              way: null,
              x: 0,
              y: 0,
              rest: 0
            }),
            (o.t = e.timeStamp),
            (o.x = o.x * 0.9 + Math.abs(s)),
            (o.y = o.y * 0.9 + Math.abs(l)),
            t === `mus` ?
            (o.way ??= `zoom`) :
            (o.way === `zoom` ? o.x > 14 && o.x > o.y * 2 : o.way === null && o.x + o.y >= 3) &&
            (o.way = o.x > o.y ? `pan` : `zoom`),
            o.way === null)
        )
          return ((o.rest += l), {
            kind: `zoom`,
            steps: 0,
            device: null
          });
        if (o.way === `zoom`) {
          let t = (o.rest + l) / e9;
          return ((o.rest = 0), {
            kind: `zoom`,
            steps: t,
            glide: !0,
            device: e.buttons ? `mus` : null
          });
        }
      }
      let m = e.webkitDirectionInvertedFromDevice === !1 ? 1 : -1;
      return {
        kind: `pan`,
        dx: s * m,
        dy: l * m,
        device: p
      };
    },
    moved: (e) =>
      e.timeStamp - o.t < 50 && o.way === `zoom` && Math.abs(e.movementX) + Math.abs(e.movementY) > 1 ?
      `mus` :
      null,
    mac: r,
    key(e) {
      a = e.type === `keydown` ? a || /^Control/.test(e.code) : !/^Control/.test(e.code) && a;
    },
    clear() {
      a = !1;
    },
  };
};
var i9 = Math.PI;
var a9 = 0.75;
var o9 = Math.PI / 180;
var s9 = 0.225 * o9;
var c9 = 0.15 * o9;
var l9 = 0.4;
var u9 = {
    dance: `dans`,
    flex: `flex`,
    cheer: `victory`
  };
var d9 = [`fwd`, `back`, `left`, `right`, `strafeLeft`, `strafeRight`];
function f9(e, t, n, {
  canvas: r,
  arena: i,
  onEmote: a
}) {
  let o = t.units.get(n),
    s = r.ownerDocument,
    c = s.defaultView,
    l = new Set(),
    u = new Map(),
    d = [],
    f = (e, t, n, r) => {
      (e.addEventListener(t, n, r), d.push(() => e.removeEventListener(t, n, r)));
    },
    p = () => s.body.dataset.meny === `1`,
    m = p7(e, o, {
      arena: i
    }),
    h = g7(e),
    g = r9(c.navigator, c.WheelEvent),
    _ = {
      dx: 0,
      dy: 0,
      at: -9,
      steering: !1
    },
    v = o.yaw,
    y = o.faceSeq,
    b = !1,
    x = null,
    S = !1,
    C = [],
    w = 0,
    T = !1,
    E = [],
    D = null,
    O = !1,
    k = !1,
    A = !1,
    j = 0,
    M = null,
    N = !1,
    P = null,
    F = null;
  m.reset(v);
  let I = () => !(o.dead || o.flags.stunned || o.flags.feared || o.flags.locked || o.motion),
    ee = (e, t) => +!!l.has(e) - !!l.has(t),
    L = () => {
      let e = Z.get(`input`);
      return e === `auto` ? (Z.get(`lastDevice`) ?? (g.mac ? `flate` : `mus`)) : e;
    },
    R = (e) => {
      let t = Z.get(e);
      return t === `pa` || (t === `auto` && L() === `flate`);
    },
    te = (e) => {
      e && Z.get(`lastDevice`) !== e && Z.set(`lastDevice`, e);
    },
    z = () => ge.r || ge.free || !!D?.look,
    B = () => z() || _.steering || Z.get(`keyTurn`) === `side`,
    ne = () =>
    O ||
    (ge.l && ge.r) ||
    l.has(`fwd`) ||
    l.has(`back`) ||
    l.has(`strafeLeft`) ||
    l.has(`strafeRight`) ||
    (B() && (l.has(`left`) || l.has(`right`))) ||
    !!(D?.fwd || D?.strafe),
    re = {
      use(e) {
        if (p()) return !1;
        let r = typeof e == `number` ? as(o.klass)[e] : e,
          i = nc(r),
          a = i?.target ?? `maal`,
          s = i ? i.ability : r,
          c = $[s];
        if (!c || !dd(o.klass, s) || o.dead) return !1;
        if (c.target === `ground`) {
          if (a === `meg` || a === `peker`) {
            let e = a === `meg` ? o.pos : ue(c.range - 0.2);
            return (U(), t.setInput(n, {
              ability: s,
              ground: {
                x: e.x,
                z: e.z
              }
            }), !0);
          }
          return x?.id === s ?
            fe() :
            (o.cooldowns[s] ?? 0) > t.time + 0.4 || o.res < c.cost || t.phase !== `fight` ?
            (t.setInput(n, {
              ability: s,
              ground: {
                x: o.pos.x,
                z: o.pos.z
              }
            }), !1) :
            ((x = {
              id: s,
              a: c,
              ok: !1,
              x: 0,
              z: 0
            }), ge.free && ((S = !0), ge.setFree(!1)), !0);
        }
        let l = a === `maal` ? void 0 : oe(a);
        return (
          l !== null &&
          (U(),
            c.target === `enemy` ? V(c.range, l) : c.cone && V(c.radius, l),
            t.setInput(n, {
              ability: s,
              on: l
            }),
            !0)
        );
      },
      target(e) {
        p() || t.setInput(n, {
          targetId: e ?? null
        });
      },
      nextTarget: () => ce(),
      targetSelf() {
        t.setInput(n, {
          targetId: n
        });
      },
      cancel() {
        return x ?
          (U(), !0) :
          o.cast ?
          (t.setInput(n, {
            cancel: !0
          }), !0) :
          o.targetId ?
          (t.setInput(n, {
            targetId: null
          }), !0) :
          !1;
      },
      wantsEsc: () => !!(x || o.cast || o.targetId),
      get aiming() {
        return x?.id ?? null;
      },
      get focus() {
        return P && !t.units.get(P)?.dead ? P : null;
      },
      get focusId() {
        return re.focus;
      },
      setFocus(e = o.targetId) {
        P = e ?? null;
      },
      targetFocus() {
        se(re.focus);
      },
      get autorun() {
        return O;
      },
      freeLook(e) {
        (e && (p() || o.dead)) || (x ? (S = !!e) : ge.setFree(!!e));
      },
      looking: () => (ge.free || (x && S) ? `fri` : ge.l || ge.r ? `drag` : null),
      hover(e) {
        F = e ?? null;
      },
      get hoverId() {
        return F ?? (ge.seen && !ge.locked ? le(ge.x, ge.y)?.id : null) ?? null;
      },
      get device() {
        return L();
      },
    };

  function V(e, n = o.targetId) {
    if (!R(`faceTarget`) || z() || !I() || ne()) return;
    let r = t.units.get(n);
    if (!r || r.team === o.team || r.dead || gc(r.pos, o.pos) > e + 3) return;
    let i = eu(o.pos, r.pos);
    Math.abs(dc(i - v)) > 1 && ie(i);
  }

  function ie(e) {
    ((m.orbit = dc(m.orbit + v - e)), (v = e));
  }
  let H = () => t.list.filter((e) => e.team !== o.team && !e.dead && t.canSee(n, e.id)),
    ae = (e, r) => t.list.filter((t) => t.id !== n && (t.team === o.team) === e)[r - 1]?.id ?? null;

  function oe(e) {
    let r =
      e === `meg` ?
      n :
      e === `fokus` ?
      re.focus :
      e === `peker` ?
      re.hoverId :
      ae(e.startsWith(`venn`), +e.slice(-1)),
      i = t.units.get(r);
    return i && !i.dead && t.canSee(n, r) ? r : null;
  }

  function se(e) {
    let r = t.units.get(e);
    r && !r.dead && t.canSee(n, e) && t.setInput(n, {
      targetId: e
    });
  }

  function ce(e = !1) {
    let r = t.time;
    if ((r - w > 4 && (C = []), (w = r), e && C.length > 1)) {
      (C.pop(), se(C.at(-1)));
      return;
    }
    let i = m.yaw,
      a = (e) => {
        let n = gc(e.pos, o.pos),
          r = Math.abs(dc(eu(o.pos, e.pos) - i));
        return n * 0.8 + r * 14 + (r > 1.2 ? 60 : 0) + (t.los(o, e) ? 0 : 12);
      },
      s = H().sort((e, t) => a(e) - a(t));
    if (!s.length) return;
    let c = s.find((e) => !C.includes(e.id) && e.id !== o.targetId);
    ((c ||= ((C = []), s.find((e) => e.id !== o.targetId) ?? s[0])),
      C.push(c.id),
      t.setInput(n, {
        targetId: c.id
      }));
  }

  function le(e, i) {
    let a = r.getBoundingClientRect(),
      o = m.ray(((e - a.left) / a.width) * 2 - 1, 1 - ((i - a.top) / a.height) * 2),
      s = null,
      c = 1;
    for (let e of t.list) {
      if (e.id === n || !t.canSee(n, e.id)) continue;
      let r = e.view,
        i = r.y + e.height,
        a = o.o.x - r.x,
        l = o.o.z - r.z,
        u = o.d.x * o.d.x + o.d.z * o.d.z || 1e-6,
        d = -(a * o.d.x + l * o.d.z) / u;
      if (d < 0.5) continue;
      let f = o.o.y + o.d.y * d,
        p = Math.hypot(a + o.d.x * d, l + o.d.z * d),
        m = Math.max(0, f - i, r.y - f),
        h = e.radius + 0.25 + d * 0.012,
        g = Math.hypot(p, m) / h + (e.dead ? 0.5 : 0);
      g < c && ((c = g), (s = e));
    }
    return s;
  }

  function ue(e) {
    let t = r.getBoundingClientRect(),
      n = ge.seen ? ((ge.x - t.left) / t.width) * 2 - 1 : 0,
      i = ge.seen ? 1 - ((ge.y - t.top) / t.height) * 2 : -0.1,
      a = m.ray(n, i),
      s = o.view,
      c,
      l;
    if (a.d.y < -0.01) {
      let e = -a.o.y / a.d.y;
      ((c = a.o.x + a.d.x * e), (l = a.o.z + a.d.z * e));
    } else((c = s.x + a.d.x * 200), (l = s.z + a.d.z * 200));
    let u = c - s.x,
      d = l - s.z,
      f = Math.hypot(u, d);
    return f > e ? {
      x: s.x + (u / f) * e,
      z: s.z + (d / f) * e
    } : {
      x: c,
      z: l
    };
  }

  function de() {
    if (!x) {
      h.hide();
      return;
    }
    if (o.dead || o.flags.locked) {
      U();
      return;
    }
    let {
      x: e,
      z: n
    } = ue(x.a.range - 0.2);
    ((x.x = e),
      (x.z = n),
      (x.ok = t.check(o, x.a, null, {
        x: e,
        z: n
      }) !== `los`),
      h.show(e, n, x.a.radius, x.ok));
  }

  function U() {
    x && ((x = null), S && ((S = !1), ge.setFree(!0)));
  }

  function fe() {
    return x ?
      (R(`faceTarget`) && !z() && !ne() && I() && ie(Math.atan2(x.x - o.pos.x, x.z - o.pos.z)),
        t.setInput(n, {
          ability: x.id,
          ground: {
            x: x.x,
            z: x.z
          }
        }),
        U(),
        !0) :
      !1;
  }
  let pe = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable;

  function me(e, r) {
    (l.add(e),
      u.set(r, e),
      (e === `fwd` || e === `back`) && (O = !1),
      d9.includes(e) && ((A = !0), j - _.at < l9 && (_.steering = !0)),
      e.startsWith(`ability`) ?
      re.use(e.slice(7) - 1) :
      m.watching && (e === `nextTarget` || e === `prevTarget`) ?
      m.watchNext(e === `prevTarget`) :
      e === `nextTarget` ?
      ce() :
      e === `targetSelf` ?
      re.targetSelf() :
      e === `prevTarget` ?
      ce(!0) :
      e === `focusSet` ?
      re.setFocus(o.targetId === P ? null : o.targetId) :
      e === `focusTarget` ?
      re.targetFocus() :
      /^(foe|ally)\d$/.test(e) ?
      se(ae(e.startsWith(`ally`), +e.at(-1))) :
      e === `jump` ?
      t.setInput(n, {
        jump: !0
      }) :
      e === `autorun` ?
      ((O = !O && I()), (A = O)) :
      e === `freeLook` ?
      ge.setFree(!ge.free) :
      u9[e] && a?.(u9[e]));
  }

  function he(e) {
    let t = u.get(e);
    t && (u.delete(e), [...u.values()].includes(t) || l.delete(t));
  }
  (f(c, `keydown`, (e) => {
      if ((g.key(e), p() || pe(e))) return;
      if (e.code === `Escape`) {
        e.repeat || re.cancel();
        return;
      }
      let t = od(e);
      t &&
        !t.startsWith(`panel`) &&
        ((!/^(Key|Digit)/.test(e.code) || e.ctrlKey || e.altKey) && e.preventDefault(),
          e.repeat || me(t, e.code));
    }),
    f(c, `keyup`, (e) => {
      (g.key(e), /^Meta/.test(e.code) ? (l.clear(), u.clear()) : he(e.code));
    }));
  for (let e of [`mousedown`, `mouseup`, `auxclick`])
    f(c, e, (t) => {
      if (t.button !== 1 && t.button !== 3 && t.button !== 4) return;
      t.preventDefault();
      let n = _u(t, !0);
      if ((e === `mouseup` && he(n), e !== `mousedown` || p())) return;
      t.button !== 1 && te(`mus`);
      let r = od(t);
      r && !r.startsWith(`panel`) && me(r, n);
    });
  let ge = h7(
      r,
      f, {
        blocked: p,
        press(e, t) {
          if (e === 0 && x) return (fe(), !1);
          ((M = le(t.clientX, t.clientY)), (e === 0 ? ge.r : ge.l) && ((k = !0), (O = !1)));
        },
        release(e, r) {
          (e === 0 && Z.get(`follow`) && ne() && !ge.r && m.follow(),
            r &&
            !p() &&
            (e === 2 && x ?
              U() :
              M && !M.dead ?
              t.setInput(n, {
                targetId: M.id,
                attack: e === 2 && M.team !== o.team
              }) :
              e === 0 && !M && t.setInput(n, {
                targetId: null
              })));
        },
      },
      () => Z.get(`rawMouse`),
    ),
    _e = () => {
      (l.clear(), u.clear(), g.clear(), (_.dx = _.dy = 0), (_.steering = !1), ge.release());
    };
  (f(c, `blur`, _e),
    f(s, `visibilitychange`, () => {
      s.hidden && _e();
    }),
    f(
      c,
      `wheel`,
      (e) => {
        if (p()) return;
        e.preventDefault();
        let t = g.read(e, Z.get(`input`));
        (t.kind !== `tail` && te(t.device),
          t.kind === `pan` ?
          ((_.dx += t.dx), (_.dy += t.dy), (_.at = j)) :
          t.kind === `zoom` ?
          m.zoomSteps(t.steps, t.glide) :
          t.kind === `pinch` && m.zoomBy(t.factor));
      }, {
        passive: !1
      },
    ),
    f(c, `mousemove`, (e) => te(g.moved(e))),
    f(c, `mousedown`, (e) => {
      (e.button === 1 || e.button > 2) && te(`mus`);
    }));
  let et = s.documentElement.style,
    tt = et.overscrollBehavior;
  ((et.overscrollBehavior = `none`),
    d.push(() => {
      et.overscrollBehavior = tt;
    }));
  let nt = {
    2: 0,
    3: 1,
    1: 2,
    4: 3,
    5: 4,
    6: 5,
    7: 6,
    12: 7,
    13: 9,
    10: 8
  };

  function rt(e) {
    let r = c.navigator.getGamepads?.().find?.((e) => e?.connected && e.mapping === `standard`);
    if (((D = null), !r)) return;
    let [i, a, o, s] = r.axes.map((e) => (Math.abs(e) < 0.16 ? 0 : (e - Math.sign(e) * 0.16) / 0.84));
    (r.buttons.forEach((e, r) => {
        (e.pressed &&
          !E[r] &&
          (r === 0 ?
            t.setInput(n, {
              jump: !0
            }) :
            r === 11 || r === 15 ?
            ce() :
            r === 14 ?
            re.targetSelf() :
            r === 8 ?
            re.cancel() :
            nt[r] !== void 0 && re.use(nt[r])),
          (E[r] = e.pressed));
      }),
      (i || a || o || s) &&
      (D = {
        fwd: -a,
        strafe: i,
        look: !0,
        x: -o * Math.abs(o) * 3.4 * e,
        y: s * Math.abs(s) * 1.8 * e,
      }));
  }

  function it() {
    let e = !!(o.flags.feared || o.motion);
    (e || b ? ie(o.yaw) : o.faceSeq !== y && (v = o.yaw), (y = o.faceSeq), (b = e));
  }
  return {
    update: function(e) {
      if (((j += e), p())) {
        (T || (_e(), (x = null), (S = O = !1)), (T = !0), t.setInput(n, {
          fwd: 0,
          strafe: 0
        }));
        return;
      }
      ((T = !1), rt(e), it());
      let r = I(),
        i = ge.l && ge.r;
      r ? o.flags.rooted && (O = !1) : (ie(o.yaw), o.motion || (O = !1));
      let a = ge.take(),
        s = Z.get(`invertX`) ? -1 : 1,
        c = Z.get(`invertY`) ? -1 : 1,
        u = Z.get(`pad`),
        d = Z.get(`mouse`),
        f = -a.x * s9 * d * s + (D?.x ?? 0),
        h = a.y * c9 * d * c + (D?.y ?? 0) * c,
        g = -_.dx * s9 * u * s,
        y = _.dy * c9 * u * c;
      _.dx = _.dy = 0;
      let b = ne(),
        C = !o.grounded,
        w = dc(v + m.orbit + f + g),
        E = k;
      ((k = !1),
        (f || h || g || y) && m.stay(),
        (f || h) && z() && (E = !0),
        (g || y) && (b || C) && ((_.steering = b), (E = !0)),
        A && !ge.l && ne() && !N && (_.steering || L() === `flate`) && (E = !0),
        f && ge.l && !ge.r ? (N = !0) : (g || E) && (N = !1),
        m.tilt(h + y),
        E && r ? ((v = w), (m.orbit = 0)) : (m.orbit = dc(w - v)));
      let M = B() || !r ? 0 : ee(`left`, `right`);
      if (M) {
        let t = M * i9 * (b || C ? a9 : 1) * e;
        ((v = dc(v + t)), ge.l && (m.orbit = dc(m.orbit - t)));
      }
      let P = go((i || O || l.has(`fwd`) ? 1 : 0) - !!l.has(`back`), -1, 1),
        F = go(ee(`strafeRight`, `strafeLeft`) + (B() ? ee(`right`, `left`) : 0), -1, 1);
      if (
        (D && (D.fwd || D.strafe) && ((P = D.fwd), (F = D.strafe)),
          r && o.cast && R(`faceTarget`) && !z() && !M && !P && !F)
      ) {
        let n = t.units.get(o.cast.dst);
        if (n && n !== o) {
          let t = dc(eu(o.view, n.view) - v);
          Math.abs(t) > 0.12 && ie(dc(v + t * (1 - Math.exp(-e * 10))));
        }
      }
      (Z.get(`follow`) && (A && !ge.looking && m.follow(), P || F || M || m.stay()),
        (A = !1),
        !d9.some((e) => l.has(e)) && !O && (_.steering = !1),
        t.setInput(n, r ? {
          fwd: P,
          strafe: F,
          yaw: v
        } : {
          fwd: P,
          strafe: F
        }));
    },
    lateUpdate: function(e) {
      (it(), (m.fadePillars = R(`pillars`)), m.update(e, v, t), p() ? h.hide() : de(), h.update(e));
    },
    actions: re,
    camera: m,
    dispose() {
      (_e(), m.dispose());
      for (let e of d) e();
      ((d.length = 0), h.dispose());
    },
  };
};
export { f9 };
