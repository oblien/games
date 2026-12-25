const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      'assets/sunRoad-QqPnIP5o.js',
      'assets/three.module-DmVVhVvg.js',
      'assets/map-BTntZ7Ml.js',
      'assets/looks-B8KAUUsr.js',
      'assets/changbaiLook-BCefswYW.js',
      'assets/toon-mYFpz2Z5.js',
      'assets/field-PjvKIDgU.js',
      'assets/cinderAssets-BjOfoaHH.js',
      'assets/sandwind-BOvoJMv8.js',
      'assets/stone-TEwUz6Hs.js',
      'assets/preload-helper-ckwbz45p.js',
      'assets/winterBanner-BrmZ5tN0.js',
      'assets/mergeScenery-DRBigSk7.js',
      'assets/resolve-C556_1NC.js',
    ]),
) => i.map((i) => d[i]);
import { _ as Xs } from './preload-helper-ckwbz45p.js';
import {
  G as Co,
  M as Ot,
  a as it,
  P as ge,
  C as Jt,
  b as k0,
  S as Jn,
  A as Ao,
  D as In,
  c as at,
  T as Q0,
  d as ft,
  e as X0,
  B as ts,
  I as $s,
  f as Cn,
  g as ut,
  V as B0,
  h as es,
  F as Ws,
  i as js,
  E as Zs,
  j as G0,
  k as pt,
  l as q0,
  m as Hs,
  L as qs,
  n as Ys,
  R as Ks,
  o as Vs,
  p as Qs,
  O as Js,
  q as An,
  U as ta,
  r as ea,
  W as oa,
  N as na,
  s as sa,
  t as aa,
  Q as os,
  u as Ro,
  v as ra,
  w as ia,
  x as ca,
  y as la,
  z as fa,
  H as ua,
  J as ha,
  K as da,
  X as pa,
  Y as ma,
  Z as ga,
} from './three.module-DmVVhVvg.js';
import { d as xa } from './winterBanner-BrmZ5tN0.js';
import { f as He } from './stone-TEwUz6Hs.js';
import {
  p as Ma,
  C as wa,
  t as zn,
  b as ba,
  a as ya,
  c as va,
  d as ka,
  m as Ln,
  e as Sa,
  f as Da,
} from './sandwind-BOvoJMv8.js';
import { c as Pa } from './changbaiLook-BCefswYW.js';
import { l as Ta } from './cinderAssets-BjOfoaHH.js';
import { l as Ia } from './field-PjvKIDgU.js';
import { m as ns, a as Ca, s as Aa } from './mergeScenery-DRBigSk7.js';
import {
  f as Je,
  t as _t,
  o as x0,
  a as J0,
  i as En,
  b as $o,
  r as H0,
  g as za,
  c as La,
  d as Ea,
  L as to,
} from './toon-mYFpz2Z5.js';
import { m as ss } from './resolve-C556_1NC.js';
import { D as No, M as Ga, a as Bo, b as Uo, c as ee, g as Fa } from './map-BTntZ7Ml.js';
import './daimac-1lPaM1-w.js';
let N0, as;
async function Or(r) {
  !Pa('daimac') || typeof Image > 'u' || ([as] = await Promise.all([Ta('daimac', r), _a()]));
}
async function _a() {
  if (!N0)
    try {
      const [{ dressCaravan: r, duneSkin: s, dressTent: n }, i] = await Promise.all([
        Xs(
          () => import('./sunRoad-QqPnIP5o.js'),
          __vite__mapDeps([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]),
        ),
        Ia('daimac', ['sand', 'grains', 'ruin', 'compass', 'khan', 'skull', '../../truongbach/cinder/cloth']),
      ]);
      i && (N0 = { duneSkin: s, dressTent: n, dress: (c, p) => r(c, i, p) });
    } catch (r) {
      console.warn('Caravan materials unavailable. Using the original desert.', r);
    }
}
const m0 = (r, s, n) => r + (s - r) * n,
  Ct = (r, s, n) => (r < s ? s : r > n ? n : r),
  D0 = (r, s, n) => {
    const i = Ct((n - r) / (s - r), 0, 1);
    return i * i * (3 - 2 * i);
  };
function qe(r, s, n) {
  let i = (Math.imul(r | 0, 668265261) ^ Math.imul(s | 0, 374761393) ^ Math.imul(n | 0, 2654435769)) | 0;
  return (
    (i = Math.imul(i ^ (i >>> 15), 2246822507)),
    (i = Math.imul(i ^ (i >>> 13), 3266489909)),
    ((i ^ (i >>> 16)) >>> 0) / 4294967296
  );
}
function Bt(r, s, n) {
  const i = Math.floor(r),
    c = Math.floor(s);
  let p = r - i,
    S = s - c;
  ((p = p * p * (3 - 2 * p)), (S = S * S * (3 - 2 * S)));
  const l = qe(i, c, n),
    k = qe(i + 1, c, n),
    C = qe(i, c + 1, n),
    N = qe(i + 1, c + 1, n);
  return l + (k - l) * p + (C - l) * S + (l - k - C + N) * p * S;
}
function mt(r, s, n, i = 4) {
  let c = 0,
    p = 0.5,
    S = 1,
    l = 0;
  for (let k = 0; k < i; k++) ((c += p * Bt(r * S, s * S, n + k * 17)), (l += p), (p *= 0.5), (S *= 2.03));
  return c / l;
}
function ao(r, s, n, i, c, p) {
  const S = c - n,
    l = p - i,
    k = S * S + l * l;
  let C = k > 0 ? ((r - n) * S + (s - i) * l) / k : 0;
  C = C < 0 ? 0 : C > 1 ? 1 : C;
  const N = n + S * C - r,
    W = i + l * C - s;
  return Math.sqrt(N * N + W * W);
}
function zo(r, s = 3) {
  let n = r.map((i) => i.slice());
  for (let i = 0; i < s; i++) {
    const c = [n[0]];
    for (let p = 0; p < n.length - 1; p++) {
      const S = n[p],
        l = n[p + 1];
      c.push(
        [S[0] * 0.75 + l[0] * 0.25, S[1] * 0.75 + l[1] * 0.25],
        [S[0] * 0.25 + l[0] * 0.75, S[1] * 0.25 + l[1] * 0.75],
      );
    }
    (c.push(n[n.length - 1]), (n = c));
  }
  return n;
}
const oe = new B0(),
  Gn = new B0(),
  eo = new os(),
  Fn = new aa(),
  ne = new B0(),
  ve = new k0(),
  rs = new B0(0, 1, 0);
function a0(r, s, n) {
  return (
    Fn.set(s ? s[0] : 0, s ? s[1] : 0, s ? s[2] : 0, (s && s[3]) || 'XYZ'),
    eo.setFromEuler(Fn),
    n === void 0 ? ne.set(1, 1, 1) : typeof n == 'number' ? ne.setScalar(n) : ne.set(n[0], n[1], n[2]),
    oe.set(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0),
    new ut().compose(oe, eo, ne)
  );
}
function j0(r, s) {
  oe.set(s[0] - r[0], s[1] - r[1], s[2] - r[2]);
  const n = oe.length();
  return (
    oe.divideScalar(n),
    eo.setFromUnitVectors(rs, oe),
    ne.set(1, n, 1),
    Gn.set((r[0] + s[0]) / 2, (r[1] + s[1]) / 2, (r[2] + s[2]) / 2),
    new ut().compose(Gn, eo, ne)
  );
}
function w0(r, s, n, i = 0) {
  const c = new ts(r, s, n);
  if (i) {
    const p = c.attributes.uv,
      S = [
        [n, s],
        [n, s],
        [r, n],
        [r, n],
        [r, s],
        [r, s],
      ];
    for (let l = 0; l < 6; l++)
      for (let k = 0; k < 4; k++) {
        const C = l * 4 + k;
        p.setXY(C, (p.getX(C) * S[l][0]) / i, (p.getY(C) * S[l][1]) / i);
      }
  }
  return c;
}
function Oa(r, s, n = s) {
  r.userData.uvScale = [s, n];
  const i = r.attributes.uv;
  for (let c = 0; c < i.count; c++) i.setXY(c, i.getX(c) * s, i.getY(c) * n);
  return r;
}
const V0 = (r, s, n = 8) => new at(r, s, 1, n),
  is = new Map(),
  cs = (r, s, n) => Math.round(r * 2048) * 4194304 + Math.round(s * 2048) * 2048 + Math.round(n * 2048);
function Wo(r, s) {
  const n = new k0(r);
  return (is.set(cs(n.r, n.g, n.b), s), r);
}
const ls = (r, s, n) => is.get(cs(r, s, n));
function Rt(r, s = null) {
  return Je(ns(r, s, ve, ls));
}
const Z0 = new k0();
function ie(r, s, n, i, c, p) {
  const S = typeof r == 'function' ? r(s, n, i, c, p) : r;
  return S && S.isColor ? S : Z0.set(S === void 0 ? 16777215 : S);
}
function _n(r, s, n = 1) {
  if (typeof r == 'number') return r;
  if (s <= r[0][0]) return r[0][n] ?? r[0][1];
  for (let c = 1; c < r.length; c++)
    if (s <= r[c][0]) {
      const p = r[c - 1],
        S = r[c],
        l = (s - p[0]) / (S[0] - p[0] || 1),
        k = l * l * (3 - 2 * l);
      return m0(p[n] ?? p[1], S[n] ?? S[1], k);
    }
  const i = r[r.length - 1];
  return i[n] ?? i[1];
}
function l0(r, s, n = {}) {
  const i = n.seg || 8,
    c = r.map((P) => new B0(P[0], P[1], P[2])),
    p = c.length > 2 ? new Hs(c, !1, 'centripetal') : new qs(c[0], c[1]),
    S = p.getLength(),
    l = n.steps || Math.max(1, Math.min(20, Math.round(S / (n.res || 0.25)))) + Math.max(0, c.length - 2),
    k = (P) => (typeof s == 'function' ? s(P) : typeof s == 'number' ? [s, s] : [_n(s, P, 1), _n(s, P, 2)]),
    C = new B0(...(n.up || [0, 1, 0])).normalize(),
    N = [];
  let W = null;
  for (let P = 0; P <= l; P++) {
    const Y = P / l,
      Z = p.getPointAt(Y),
      B = p.getTangentAt(Y).normalize();
    let X = new B0().crossVectors(B, C);
    (X.lengthSq() < 0.04 &&
      (X = W ? W.clone().addScaledVector(B, -W.dot(B)) : new B0().crossVectors(B, new B0(1, 0, 0))),
      X.normalize(),
      (W = X));
    const V = new B0().crossVectors(X, B).normalize(),
      [Q, s0] = k(Y);
    N.push({ p: Z, T: B, S: X, N: V, rx: Q, ry: s0, u: Y });
  }
  const K = n.caps || ['round', 'round'],
    g = (P, Y, Z) => {
      const B = [],
        X = n.capN || Math.max(1, Math.round(i / 4)),
        V = Math.max(P.rx, P.ry) * (n.capK ?? 1);
      for (let Q = 1; Q <= X; Q++) {
        const s0 = ((Q / X) * Math.PI) / 2,
          M0 = Math.cos(s0);
        B.push({
          p: P.p.clone().addScaledVector(P.T, Y * Math.sin(s0) * V),
          T: P.T,
          S: P.S,
          N: P.N,
          rx: P.rx * M0,
          ry: P.ry * M0,
          u: Z ? 1 + (Q / X) * 0.05 : -(Q / X) * 0.05,
        });
      }
      return B;
    };
  let D = N;
  (K[0] === 'round' && (D = [...g(N[0], -1, 0).reverse(), ...D]),
    K[1] === 'round' && (D = [...D, ...g(N[N.length - 1], 1, 1)]));
  const _ = [],
    H = [],
    R = [],
    L = [],
    J = [];
  for (const P of D) {
    const Y = Math.max(P.rx, P.ry) < 1e-4;
    J.push(_.length / 3);
    const Z = Y ? 1 : i + 1;
    for (let B = 0; B < Z; B++) {
      const X = Y ? 0 : (B / i) * c0 + (n.twist ? n.twist * P.u : 0);
      L.push(Y ? 0.5 : B / i, P.u * S);
      const V = Math.cos(X),
        Q = Math.sin(X),
        s0 = P.p.x + P.S.x * V * P.rx + P.N.x * Q * P.ry,
        M0 = P.p.y + P.S.y * V * P.rx + P.N.y * Q * P.ry,
        p0 = P.p.z + P.S.z * V * P.rx + P.N.z * Q * P.ry;
      _.push(s0, M0, p0);
      const d0 = ie(n.col, P.u, X, s0, M0, p0);
      H.push(d0.r, d0.g, d0.b);
    }
    P.pole = Y;
  }
  for (let P = 0; P + 1 < D.length; P++) {
    const Y = J[P],
      Z = J[P + 1],
      B = D[P].pole,
      X = D[P + 1].pole;
    if (!(B && X))
      for (let V = 0; V < i; V++) {
        const Q = V + 1;
        B
          ? R.push(Y, Z + V, Z + Q)
          : X
            ? R.push(Y + V, Z, Y + Q)
            : R.push(Y + V, Z + Q, Y + Q, Y + V, Z + V, Z + Q);
      }
  }
  const o0 = (P, Y) => {
    const Z = D[P];
    if (Z.pole) return;
    const B = _.length / 3;
    _.push(Z.p.x, Z.p.y, Z.p.z);
    const X = ie(n.col, Z.u, 0, Z.p.x, Z.p.y, Z.p.z);
    (H.push(X.r, X.g, X.b), L.push(0.5, Z.u * S));
    const V = _.length / 3;
    for (let Q = 0; Q < i; Q++) {
      const s0 = (J[P] + Q) * 3;
      (_.push(_[s0], _[s0 + 1], _[s0 + 2]),
        H.push(H[s0], H[s0 + 1], H[s0 + 2]),
        L.push(Q / i, Z.u * S + 0.1));
    }
    for (let Q = 0; Q < i; Q++) {
      const s0 = (Q + 1) % i;
      Y ? R.push(B, V + s0, V + Q) : R.push(B, V + Q, V + s0);
    }
  };
  (K[0] === 'flat' && o0(0, !1), K[1] === 'flat' && o0(D.length - 1, !0));
  const h = new pt();
  return (
    h.setAttribute('position', new q0(_, 3)),
    h.setAttribute('color', new q0(H, 3)),
    h.setAttribute('uv', new q0(L, 2)),
    h.setIndex(R),
    h.computeVertexNormals(),
    fs(
      h,
      D.map((P, Y) => (P.pole ? -1 : J[Y])),
      i,
    ),
    (h.userData.kit = !0),
    (h.userData.perim = Math.max(...N.map((P) => Math.PI * (P.rx + P.ry)))),
    h
  );
}
function fs(r, s, n) {
  const i = r.attributes.normal;
  for (const c of s) {
    if (c < 0) continue;
    const p = c + n,
      S = i.getX(c) + i.getX(p),
      l = i.getY(c) + i.getY(p),
      k = i.getZ(c) + i.getZ(p),
      C = Math.hypot(S, l, k) || 1;
    (i.setXYZ(c, S / C, l / C, k / C), i.setXYZ(p, S / C, l / C, k / C));
  }
}
function f0(r, s, n, i = 0, c = c0) {
  const p = [],
    S = [],
    l = [],
    k = [],
    C = [],
    N = [];
  let W = 0;
  r.forEach(([g, D], _) => {
    k.push(p.length / 3);
    const H = g < 1e-4;
    (C.push(H), _ && (W += Math.hypot(g - r[_ - 1][0], D - r[_ - 1][1])));
    for (let R = 0, L = H ? 1 : s + 1; R < L; R++) {
      const J = i + (R / s) * c,
        o0 = Math.sin(J) * g,
        h = Math.cos(J) * g;
      (p.push(o0, D, h), N.push(H ? 0.5 : R / s, W));
      const P = ie(n, _ / (r.length - 1), J, o0, D, h);
      S.push(P.r, P.g, P.b);
    }
  });
  for (let g = 0; g + 1 < r.length; g++) {
    const D = k[g],
      _ = k[g + 1];
    if (!((C[g] && C[g + 1]) || (r[g][0] === r[g + 1][0] && r[g][1] === r[g + 1][1])))
      for (let R = 0; R < s; R++) {
        const L = R + 1;
        C[g]
          ? l.push(D, _ + L, _ + R)
          : C[g + 1]
            ? l.push(D + R, D + L, _)
            : l.push(D + R, _ + L, _ + R, D + R, D + L, _ + L);
      }
  }
  const K = new pt();
  return (
    K.setAttribute('position', new q0(p, 3)),
    K.setAttribute('color', new q0(S, 3)),
    K.setAttribute('uv', new q0(N, 2)),
    K.setIndex(l),
    K.computeVertexNormals(),
    c >= c0 - 1e-6 &&
      fs(
        K,
        k.map((g, D) => (C[D] ? -1 : g)),
        s,
      ),
    (K.userData.kit = !0),
    (K.userData.perim = c * Math.max(...r.map(([g]) => g))),
    K
  );
}
const Lo = new Map();
function b0(r, s, n, i = 0.02, c = 16777215) {
  i = Math.max(0, Math.min(i, r / 2.2, s / 2.2, n / 2.2));
  const p = typeof c == 'function' ? null : [r, s, n, i, c].map((g) => +(+g).toFixed(4)).join();
  if (p && Lo.has(p)) return Lo.get(p);
  const S = new js(),
    l = r / 2 - i,
    k = s / 2 - i;
  (S.moveTo(-l, -k), S.lineTo(l, -k), S.lineTo(l, k), S.lineTo(-l, k), S.closePath());
  const C = new Zs(S, {
    depth: Math.max(1e-4, n - 2 * i),
    bevelEnabled: i > 1e-4,
    bevelThickness: i,
    bevelSize: i,
    bevelSegments: 1,
    curveSegments: 1,
  });
  (C.translate(0, 0, -(n - 2 * i) / 2), C.deleteAttribute('uv'));
  const N = C.index ? C.toNonIndexed() : C;
  (N.deleteAttribute('normal'), N.computeVertexNormals(), Ra(N, r >= s && r >= n ? 0 : s >= n ? 1 : 2));
  const W = N.attributes.position,
    K = new Float32Array(W.count * 3);
  for (let g = 0; g < W.count; g++) {
    const D = ie(c, 0, 0, W.getX(g), W.getY(g), W.getZ(g));
    ((K[g * 3] = D.r), (K[g * 3 + 1] = D.g), (K[g * 3 + 2] = D.b));
  }
  return (N.setAttribute('color', new G0(K, 3)), (N.userData.kit = !0), p && Lo.set(p, N), N);
}
function Ra(r, s) {
  const n = r.attributes.position.array,
    i = r.attributes.normal.array,
    c = n.length / 3,
    p = new Float32Array(c * 2);
  for (let S = 0; S < c; S += 3) {
    const l = S * 3,
      k = Math.abs(i[l] + i[l + 3] + i[l + 6]),
      C = Math.abs(i[l + 1] + i[l + 4] + i[l + 7]),
      N = Math.abs(i[l + 2] + i[l + 5] + i[l + 8]),
      W = k >= C && k >= N ? 0 : C >= N ? 1 : 2,
      K = W === s ? (s === 1 ? 2 : 1) : s,
      g = 3 - W - K;
    for (let D = 0; D < 3; D++)
      ((p[(S + D) * 2] = n[(S + D) * 3 + g]), (p[(S + D) * 2 + 1] = n[(S + D) * 3 + K]));
  }
  return (r.setAttribute('uv', new G0(p, 2)), r);
}
function tt(r, s, n, i = {}) {
  const [c, p] = Array.isArray(n) ? n : [n, n],
    S = r.clone();
  S.userData = { ...r.userData };
  const l = r.userData.perim ? Math.max(1, Math.round(r.userData.perim / c)) : 1 / c;
  return $o(S, { name: s, scale: [l, 1 / p], k: i.k ?? 1, accent: i.accent });
}
const y0 = (r, s = 0.85) => tt(r, 'wood', [0.5, 1.5], { k: s }),
  xe = (r, s = 0.6, n = 0.6) => tt(r, 'felt', n, { k: s }),
  Me = (r, s = 0.7, n = 0.2) => tt(r, 'weave', n, { k: s }),
  we = (r, s = 0.8, n = 0.3) => tt(r, 'leather', n, { k: s }),
  St = (r, s = 0.5, n = 0.85, i = 0.12) => tt(r, 'longfur', [i, s], { k: n }),
  Na = (r, s = 0.6, n = 0.18) => tt(r, 'fur', n, { k: s });
function Eo(r, s, n, i, c = 0.8, p = (S, l) => [S, l]) {
  const S = [],
    l = [],
    k = [],
    C = [];
  for (const W of [0, 1]) {
    const K = S.length / 3;
    for (let g = 0; g <= s; g++)
      for (let D = 0; D <= r; D++) {
        const _ = D / r,
          H = g / s,
          R = n(_, H),
          L = ie(i(_, H), _, 0, ...R),
          J = W ? c : 1;
        (S.push(...R), l.push(L.r * J, L.g * J, L.b * J), k.push(...p(_, H, R)));
      }
    for (let g = 0; g < s; g++)
      for (let D = 0; D < r; D++) {
        const _ = K + g * (r + 1) + D,
          H = _ + 1,
          R = _ + r + 1,
          L = R + 1;
        W ? C.push(_, H, R, H, L, R) : C.push(_, R, H, H, R, L);
      }
  }
  const N = new pt();
  return (
    N.setAttribute('position', new q0(S, 3)),
    N.setAttribute('color', new q0(l, 3)),
    N.setAttribute('uv', new q0(k, 2)),
    N.setIndex(C),
    N.computeVertexNormals(),
    N
  );
}
function Ba(r, s) {
  const n = r.attributes.position,
    i = r.attributes.normal,
    c = r.attributes.color;
  for (let p = 0; p < n.count; p++) {
    const S = s(n.getX(p), n.getY(p), n.getZ(p), i.getX(p), i.getY(p), i.getZ(p));
    c.setXYZ(p, c.getX(p) * S, c.getY(p) * S, c.getZ(p) * S);
  }
  return ((c.needsUpdate = !0), r);
}
const us =
  (r = 0.7, s = 0.82) =>
  (n, i, c, p, S) =>
    m0(r, 1, D0(0, 0.45, i)) * m0(s, 1.04, S * 0.5 + 0.5);
function Kt(r, s = us()) {
  const n = Rt(r);
  return (s && Ba(n, s), n);
}
const On = new Map(),
  nt = (r) => {
    let s = On.get(r);
    return (s || On.set(r, (s = new k0(r))), s);
  },
  A0 = (r, s = 0, n = 0, i = 0) => {
    const c = new k0(r),
      p = {};
    return (c.getHSL(p), c.setHSL(p.h + s, Ct(p.s + n, 0, 1), Ct(p.l + i, 0, 1)).getHex());
  },
  Ye = 24,
  Ua = 24,
  Xa = 12,
  $a = 12,
  Ke = (r, s, n = Ua) => (n <= 0 ? '0' : `${Math.floor((r + Xa) / n)},${Math.floor((s + $a) / n)}`),
  Rn = (r) => {
    const s = /^(-?\d+),(-?\d+)$/.exec(r);
    return s ? `${Math.floor(+s[1] / 2)},${Math.floor(+s[2] / 2)}` : r;
  },
  Nn = new WeakMap();
function Wa(r) {
  let s = Nn.get(r);
  if (s) return s;
  const n = r.parameters,
    i = (c, p) => (c <= p ? c : Math.max(p, Math.round(c * 0.6)));
  if (((s = r), n)) {
    switch (r.type) {
      case 'CylinderGeometry': {
        const c = Math.max(n.radiusTop, n.radiusBottom),
          p = c < 0.1 ? Math.min(n.radialSegments, 4) : i(n.radialSegments, 6);
        (p !== n.radialSegments || n.heightSegments !== 1) &&
          (s = new at(n.radiusTop, n.radiusBottom, n.height, p, 1, n.openEnded, n.thetaStart, n.thetaLength));
        break;
      }
      case 'ConeGeometry': {
        const c = n.radius < 0.1 ? Math.min(n.radialSegments, 4) : i(n.radialSegments, 6);
        (c !== n.radialSegments || n.heightSegments !== 1) &&
          (s = new ft(n.radius, n.height, c, 1, n.openEnded, n.thetaStart, n.thetaLength));
        break;
      }
      case 'SphereGeometry': {
        const c = n.radius < 0.1,
          p = c ? Math.min(n.widthSegments, 4) : i(n.widthSegments, 6),
          S = c ? Math.min(n.heightSegments, 3) : i(n.heightSegments, 4);
        (p !== n.widthSegments || S !== n.heightSegments) &&
          (s = new X0(n.radius, p, S, n.phiStart, n.phiLength, n.thetaStart, n.thetaLength));
        break;
      }
      case 'TorusGeometry': {
        const c = i(n.radialSegments, 3),
          p = i(n.tubularSegments, 6);
        (c !== n.radialSegments || p !== n.tubularSegments) && (s = new Q0(n.radius, n.tube, c, p, n.arc));
        break;
      }
      case 'LatheGeometry': {
        const c = i(n.segments, 5);
        c !== n.segments && (s = new pa(n.points, c, n.phiStart, n.phiLength));
        break;
      }
      case 'CircleGeometry': {
        const c = i(n.segments, 6);
        c !== n.segments && (s = new Jt(n.radius, c, n.thetaStart, n.thetaLength));
        break;
      }
    }
    s !== r && r.userData.uvScale && Oa(s, r.userData.uvScale[0], r.userData.uvScale[1]);
  }
  return (Nn.set(r, s), s);
}
const ja = (to.preset === 'bold' ? 1 : 0.8) * (to.line ?? 1),
  Bn = new Map([
    [x0, 0.02 * ja],
    [J0, (to.preset === 'bold' ? 0.045 : 0.03) * (to.line ?? 1)],
  ]),
  Za = new k0(2824980),
  be = new Ot({ vertexColors: !0 }),
  Ha = ga.prototype.onBeforeCompile,
  qa = [
    'side',
    'shadowSide',
    'transparent',
    'opacity',
    'alphaTest',
    'alphaHash',
    'alphaToCoverage',
    'blending',
    'premultipliedAlpha',
    'depthTest',
    'depthWrite',
    'depthFunc',
    'colorWrite',
    'stencilWrite',
    'polygonOffset',
    'clippingPlanes',
    'clipShadows',
    'fog',
    'toneMapped',
    'wireframe',
    'flatShading',
    'dithering',
    'visible',
    'forceSinglePass',
  ];
function Un(r, s) {
  if (r === s) return 'vc';
  if (r.vertexColors || r.map || r.alphaMap || r.aoMap || r.lightMap || r.envMap || r.onBeforeCompile !== Ha)
    return null;
  let n, i;
  if (r.type === 'MeshToonMaterial') {
    if (
      r.gradientMap !== s.gradientMap ||
      r.emissive.getHex() !== 0 ||
      r.emissiveIntensity !== 1 ||
      r.emissiveMap ||
      r.bumpMap ||
      r.normalMap ||
      r.displacementMap
    )
      return null;
    ((n = s), (i = 'toon'));
  } else if (r.type === 'MeshBasicMaterial') {
    if (r.specularMap) return null;
    ((n = be), (i = 'basic'));
  } else return null;
  for (const c of qa) if (r[c] !== n[c]) return null;
  return i;
}
const Xn = new WeakMap();
function Ya(r) {
  let s = Xn.get(r);
  return (
    s ||
    ((s = r.clone()),
    (s.onBeforeCompile = (n) => {
      ((n.uniforms.hullColor = { value: Za }),
        (n.vertexShader = n.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
attribute float flag;
varying float vFlag;`,
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
	vFlag = flag;`,
          )),
        (n.fragmentShader = n.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
uniform vec3 hullColor;
varying float vFlag;`,
          )
          .replace(
            '#include <lights_fragment_begin>',
            ma.lights_fragment_begin.replaceAll(
              'receiveShadow',
              '( receiveShadow && vFlag > 0.5 && vFlag < 1.5 )',
            ),
          )
          .replace(
            '#include <opaque_fragment>',
            `if ( vFlag > 1.5 ) outgoingLight = finInk( vColor );
	#include <opaque_fragment>`,
          )));
    }),
    (s.customProgramCacheKey = () => 'toon-vc-hull-v15'),
    Xn.set(r, s),
    s)
  );
}
function Ka(r, s, n, i, c) {
  ((c.drawRange.start = 0), (c.drawRange.count = s.userData.castCount));
}
function Va(r, s, n, i, c) {
  ((c.drawRange.start = s.userData.mainStart), (c.drawRange.count = 1 / 0));
}
function $n(r, s, n, i = 0) {
  ((r.castShadow = s > 0),
    r.geometry.setDrawRange(i, 1 / 0),
    s > 0 &&
      (s < n || i > 0) &&
      ((r.userData.castCount = s),
      (r.userData.mainStart = i),
      (r.onBeforeShadow = Ka),
      (r.onAfterShadow = Va)));
}
function Qa(r, s, n, i, c, p, S, l, k, C = null, N = null, W = null) {
  for (let K = 0; K < S; K += 3)
    for (let g = 0; g < 3; g++) {
      const D = (p + K + (g === 0 ? 0 : 3 - g)) * 3,
        _ = (n + K + g) * 3;
      C &&
        N &&
        ((C[_] = N[D] * (W ? W.r : 1)),
        (C[_ + 1] = N[D + 1] * (W ? W.g : 1)),
        (C[_ + 2] = N[D + 2] * (W ? W.b : 1)));
      const H = c[D],
        R = c[D + 1],
        L = c[D + 2],
        J = Math.hypot(H, R, L) || 1,
        o0 = i[D] + (H / J) * l,
        h = i[D + 1] + (R / J) * l,
        P = i[D + 2] + (L / J) * l;
      (k
        ? ((r[_] = k[0] * o0 + k[4] * h + k[8] * P + k[12]),
          (r[_ + 1] = k[1] * o0 + k[5] * h + k[9] * P + k[13]),
          (r[_ + 2] = k[2] * o0 + k[6] * h + k[10] * P + k[14]))
        : ((r[_] = o0), (r[_ + 1] = h), (r[_ + 2] = P)),
        (s[_] = H / J),
        (s[_ + 1] = R / J),
        (s[_ + 2] = L / J));
    }
  return n + S;
}
const Wn = l0,
  jn = f0,
  Zn = (r, s, n = {}) =>
    l0(r, s, {
      ...n,
      seg: Math.min(n.seg || 8, 4),
      res: Math.max(n.res || 0.25, 0.9),
      steps: n.steps ? Math.min(n.steps, 2) : void 0,
      capN: 1,
    }),
  Hn = (r, s, n) => f0(r, Math.min(s, 5), n);
function Go(r, s) {
  return (
    r.boundingSphere || r.computeBoundingSphere(),
    r.boundingSphere.radius * (s ? s.getMaxScaleOnAxis() : 1)
  );
}
const Ja = new Ro();
class ke {
  constructor() {
    ((this.groups = new Map()), (this.lowExtra = []), (this.inst = []), (this.contacts = []));
  }
  touch(s, n) {
    s.boundingBox || s.computeBoundingBox();
    const i = Ja.copy(s.boundingBox).applyMatrix4(n);
    if (i.min.y > 0.12 || i.max.y - i.min.y < 0.08) return;
    const c = (i.max.x - i.min.x) / 2,
      p = (i.max.z - i.min.z) / 2;
    Math.max(c, p) > 2.6 ||
      this.contacts.push([
        (i.min.x + i.max.x) / 2,
        (i.min.z + i.max.z) / 2,
        Math.min(c, p) * 0.6 + Math.max(c, p) * 0.4,
        Math.min(3, i.max.y),
        1,
      ]);
  }
  addInst(s, n, i, c = {}) {
    if (c.only !== 'mid' && (c.cast !== !1 || c.shadowOnly) && !c.noTouch)
      for (const p of i) this.touch(s, a0(p.p, p.r, p.s));
    this.inst.push({
      g: s,
      mat: n,
      tr: i,
      outline: c.outline || null,
      cast: c.cast !== !1,
      receive: !!c.receive,
      min: c.min,
      only: c.only,
      shadowOnly: !!c.shadowOnly,
      hg: c.hullGeo || null,
    });
  }
  addLow(s, n, i = null) {
    const c = !!s.attributes.color;
    for (const p of n)
      this.lowExtra.push({
        g: s,
        m: a0(p.p, p.r, p.s),
        t: c ? p.c : void 0,
        c: c ? void 0 : p.c === void 0 ? 16777215 : p.c,
        ol: i,
      });
  }
  add(s, n, i = {}) {
    const c = i.outline === void 0 ? x0 : i.outline,
      p = i.cast !== !1,
      S = i.receive !== !1,
      l = i.matrix ? i.matrix.clone() : a0(i.pos, i.rot, i.scale);
    (i.parent && l.premultiply(i.parent), i.cast !== !1 && i.min !== 'high' && this.touch(s, l));
    const k = i.chunk !== void 0 ? i.chunk : Ke(l.elements[12], l.elements[14], Ye),
      C = `${n.uuid}|${c ? c.uuid : '-'}|${p}|${S}|${k}`;
    let N = this.groups.get(C);
    (N || this.groups.set(C, (N = { mat: n, outline: c, cast: p, receive: S, items: [] })),
      N.items.push({
        g: s,
        m: l,
        c: i.color,
        f: i.faceColor,
        flat: i.flat,
        min: i.min,
        lo: i.lo,
        olLo: i.olLo,
        md: i.mid,
        ck: k,
        gl: i.gloss,
      }));
  }
  buildLow(s, n = new Map(), i = null) {
    const c = new Map(),
      p = new Map();
    for (const S of this.groups.values())
      for (const l of S.items) {
        if (
          l.min === 'mid' ||
          l.min === 'high' ||
          (l.lo === void 0 && l.g.userData.kit && Go(l.g, l.m) < 0.45)
        )
          continue;
        const k = l.lo !== void 0 ? (typeof l.lo == 'function' ? l.lo() : l.lo) : Wa(l.g);
        if (!k) continue;
        const C = l.olLo !== void 0 ? l.olLo : S.outline === J0 ? J0 : null,
          N = Rn(l.ck),
          W = n.get(S.mat),
          K = W !== void 0 ? i : S.mat,
          g = `${K.uuid}|${N}`;
        let D = c.get(g);
        if (
          (D || c.set(g, (D = { mat: K, outline: null, cast: !1, receive: !0, items: [] })),
          D.items.push({
            g: k,
            m: l.m,
            c: W !== void 0 ? W : l.c,
            f: W !== void 0 ? void 0 : l.f,
            flat: l.flat,
          }),
          C)
        ) {
          const _ = `${C.uuid}|${N}`;
          let H = p.get(_);
          (H || p.set(_, (H = { mat: C, outline: null, cast: !1, receive: !1, items: [] })),
            H.items.push({ g: k, m: l.m, c: 16777215, flat: l.flat }));
        }
      }
    for (const S of this.lowExtra) {
      const l = Rn(Ke(S.m.elements[12], S.m.elements[14], Ye)),
        k = `${i.uuid}|${l}`;
      let C = c.get(k);
      if (
        (C || c.set(k, (C = { mat: i, outline: null, cast: !1, receive: !0, items: [] })),
        C.items.push({ g: S.g, m: S.m, c: S.c, t: S.t }),
        S.ol)
      ) {
        const N = `${S.ol.uuid}|${l}`;
        let W = p.get(N);
        (W || p.set(N, (W = { mat: S.ol, outline: null, cast: !1, receive: !1, items: [] })),
          W.items.push({ g: S.g, m: S.m, c: 16777215 }));
      }
    }
    (ke.buildGroups(c, s), ke.buildGroups(p, s));
    for (const S of s.children) S.material.side === ra && (S.userData.isOutline = !0);
  }
  static buildGroups(s, n) {
    for (const i of s.values()) {
      const c = Rt(i.items);
      (c.deleteAttribute('patUv'), c.deleteAttribute('pat'));
      const p = new it(c, i.mat);
      if (((p.castShadow = i.cast), (p.receiveShadow = i.receive), (p.matrixAutoUpdate = !1), i.outline)) {
        const S = new it(c, i.outline);
        ((S.userData.isOutline = !0), (S.matrixAutoUpdate = !1), p.add(S));
      }
      n.add(p);
    }
  }
  *build(s, n, i = !1, c = 'high') {
    const p = (h) => c === 'mid' && h === 'high',
      S = (h, P, Y) => (h && P.userData.kit && Go(P, Y) < (c === 'mid' ? 0.45 : 0.22) ? 0 : h),
      k = new Map(),
      C = (h, P, Y, Z) => {
        const B = `${h.uuid}|${P}|${h === n || h === be ? '' : Y}`;
        let X = k.get(B);
        (X || k.set(B, (X = { mat: h, ck: P, items: [] })), (Z.receive = Y), (Z.ck = P), X.items.push(Z));
      };
    for (const h of this.groups.values()) {
      const P = Un(h.mat, n),
        Y = h.outline ? Bn.get(h.outline) : 0;
      if (Y === void 0) throw new Error('Batch.build: unknown outline material');
      const Z = P === 'basic' ? be : P ? n : h.mat,
        B = P === 'toon' || P === 'basic';
      for (const X of h.items)
        p(X.min) ||
          C(Z, X.ck, h.receive, {
            g: c === 'mid' && X.md ? (typeof X.md == 'function' ? (X.md = X.md()) : X.md) : X.g,
            m: X.m,
            c: B ? h.mat.color : X.c,
            f: B ? void 0 : X.f,
            flat: X.flat,
            cast: h.cast && !(X.g.userData.kit && Go(X.g, X.m) < 0.3),
            ol: S(Y, X.g, X.m),
            inst: !1,
            gl: X.gl,
            src: X.src,
          });
    }
    const N = new Map();
    for (const h of this.inst) {
      if (p(h.min) || (h.only && h.only !== c)) continue;
      if (h.shadowOnly) {
        const B = h.g.index ? h.g.toNonIndexed() : h.g,
          X = B.attributes.position.count;
        for (const V of h.tr) {
          const Q = new Float32Array(B.attributes.position.array),
            s0 = a0(V.p, V.r, V.s).elements;
          for (let d0 = 0; d0 < X * 3; d0 += 3) {
            const g0 = Q[d0],
              I0 = Q[d0 + 1],
              U0 = Q[d0 + 2];
            ((Q[d0] = s0[0] * g0 + s0[4] * I0 + s0[8] * U0 + s0[12]),
              (Q[d0 + 1] = s0[1] * g0 + s0[5] * I0 + s0[9] * U0 + s0[13]),
              (Q[d0 + 2] = s0[2] * g0 + s0[6] * I0 + s0[10] * U0 + s0[14]));
          }
          const M0 = Ke(V.p[0], V.p[2], Ye);
          let p0 = N.get(M0);
          (p0 || N.set(M0, (p0 = [])), p0.push({ P: Q, o: 0, n: X }));
        }
        continue;
      }
      const P = Un(h.mat, n),
        Y = h.outline ? Bn.get(h.outline) : 0;
      if (!P || Y === void 0 || (P === 'vc' && !h.g.attributes.color))
        throw new Error('Batch.addInst: unsupported material / outline');
      const Z = P === 'basic' ? be : n;
      for (const B of h.tr) {
        const X = {
          g: h.g,
          hg: h.hg,
          m: a0(B.p, B.r, B.s),
          cast: h.cast,
          ol: S(Y, h.g, null),
          inst: !0,
          noFlip: !0,
          src: h.src,
        };
        (P === 'vc' ? (X.t = B.c) : (X.c = B.c === void 0 ? h.mat.color : new k0(B.c).multiply(h.mat.color)),
          C(Z, Ke(B.p[0], B.p[2], Ye), h.receive, X));
      }
    }
    const W = (h) => (h.index ? h.index.count : h.attributes.position.count),
      K = new Map();
    for (const [h, P] of k)
      if (P.mat !== n) {
        const Y = K.get(P.mat) || [];
        (Y.push(h), K.set(P.mat, Y));
      }
    for (const h of K.values()) {
      if (h.length < 2) continue;
      const P = new Set(h.map((B) => B.slice(B.lastIndexOf('|'))));
      let Y = 0;
      for (const B of h) for (const X of k.get(B).items) Y += W(X.g);
      if (Y >= 3e3 || P.size > 1) continue;
      const Z = k.get(h[0]);
      for (const B of h.slice(1)) (Z.items.push(...k.get(B).items), k.delete(B));
      Z.ck = '*';
    }
    const g = new Map(),
      D = new Map(),
      _ = (h, P, Y, Z) =>
        h.forEach((B, X) => {
          if (!B.ol) return;
          let V = g.get(B.ck);
          if ((V || g.set(B.ck, (V = [])), B.inst)) {
            const Q = B.hg || B.g;
            let s0 = D.get(Q);
            (s0 || D.set(Q, (s0 = Q.index ? Q.toNonIndexed() : Q)),
              V.push({
                P: s0.attributes.position.array,
                N: s0.attributes.normal.array,
                C: s0.attributes.color ? s0.attributes.color.array : null,
                tint: B.t !== void 0 ? new k0(B.t) : B.c !== void 0 ? new k0(B.c) : null,
                o: 0,
                n: s0.attributes.position.count,
                w: B.ol,
                e: B.m.elements,
              }));
          } else {
            const Q = P[X],
              s0 = (X + 1 < h.length ? P[X + 1] : Y) - Q;
            V.push({
              P: Z.attributes.position.array,
              N: Z.attributes.normal.array,
              C: Z.attributes.color.array,
              o: Q,
              n: s0,
              w: B.ol,
            });
          }
        }),
      H = [];
    for (const h of k.values()) {
      yield;
      const P = [...h.items.filter((V) => V.cast), ...h.items.filter((V) => !V.cast)],
        Y = P.filter((V) => V.cast).length,
        Z = [],
        B = yield* ns(P, Z, ve, ls),
        X = B.attributes.position.count;
      (Z.push(X), _(P, Z, X, B), H.push({ grp: h, items: P, starts: Z, geo: B, nCastItems: Y, nCast: Z[Y] }));
    }
    const R = new Set([...g.keys(), ...H.filter((h) => h.grp.mat === n).map((h) => h.grp.ck)]),
      L = (h) =>
        h.side === n.side &&
        h.shadowSide === n.shadowSide &&
        !(h.alphaTest > 0) &&
        !h.displacementMap &&
        !(h.clippingPlanes && h.clippingPlanes.length) &&
        h.visible &&
        !h.wireframe,
      J = new Map(N);
    for (const h of H) {
      const { grp: P, items: Y, starts: Z, geo: B } = h;
      if (P.mat === n) continue;
      let X = h.nCast;
      if (X > 0 && L(P.mat) && Y.every((Q) => !Q.cast || R.has(Q.ck))) {
        for (let Q = 0; Q < h.nCastItems; Q++) {
          let s0 = J.get(Y[Q].ck);
          (s0 || J.set(Y[Q].ck, (s0 = [])),
            s0.push({ P: B.attributes.position.array, o: Z[Q], n: Z[Q + 1] - Z[Q] }));
        }
        X = 0;
      }
      P.mat === be && B.deleteAttribute('uv');
      const V = new it(B, P.mat);
      ($n(V, X, B.attributes.position.count),
        (V.receiveShadow = Y[0].receive),
        (V.matrixAutoUpdate = !1),
        s.add(V));
    }
    const o0 = new Map(H.filter((h) => h.grp.mat === n).map((h) => [h.grp.ck, h]));
    for (const h of R) {
      yield;
      const P = o0.get(h),
        Y = g.get(h) || [],
        Z = J.get(h) || [],
        B = P ? P.geo.attributes.position.count : 0;
      let X = 0,
        V = B;
      for (const g0 of Z) X += g0.n;
      for (const g0 of Y) V += g0.n;
      V += X;
      const Q = P ? P.items.every((g0) => g0.receive) : !1,
        s0 = P ? P.items.some((g0) => g0.receive) : !1,
        M0 = !Y.length && (Q || !s0);
      let p0 = P && P.geo;
      if ((P && i && (yield* La(P.geo, { radius: 0.35 })), !M0 || X)) {
        const g0 = new Float32Array(V * 3),
          I0 = new Float32Array(V * 3),
          U0 = new Float32Array(V * 3),
          P0 = M0 ? null : new Float32Array(V),
          Y0 = P && P.geo.attributes.occ,
          Xt = P && P.geo.attributes.gloss,
          xt = Y0 ? new Float32Array(V) : null,
          F0 = Xt ? new Float32Array(V) : null,
          st = P && P.geo.attributes.patUv,
          $0 = st ? new Float32Array(V * 2) : null,
          At = st ? new Float32Array(V * 2).fill(-1) : null;
        let _0 = 0;
        for (const L0 of Z) (g0.set(L0.P.subarray(L0.o * 3, (L0.o + L0.n) * 3), _0 * 3), (_0 += L0.n));
        (P &&
          (xt && xt.set(Y0.array, _0),
          F0 && F0.set(Xt.array, _0),
          $0 && ($0.set(st.array, _0 * 2), At.set(P.geo.attributes.pat.array, _0 * 2)),
          g0.set(P.geo.attributes.position.array, _0 * 3),
          I0.set(P.geo.attributes.normal.array, _0 * 3),
          U0.set(P.geo.attributes.color.array, _0 * 3),
          P0 &&
            P.items.forEach((L0, bt) => {
              L0.receive && P0.fill(1, _0 + P.starts[bt], _0 + P.starts[bt + 1]);
            }),
          (_0 += B)),
          P0 && P0.fill(2, _0));
        for (const L0 of Y) _0 = Qa(g0, I0, _0, L0.P, L0.N, L0.o, L0.n, L0.w, L0.e, U0, L0.C, L0.tint);
        (P && P.geo.dispose(),
          (p0 = new pt()),
          p0.setAttribute('position', new G0(g0, 3)),
          p0.setAttribute('normal', new G0(I0, 3)),
          p0.setAttribute('color', new G0(U0, 3)),
          P0 && p0.setAttribute('flag', new G0(P0, 1)),
          xt && p0.setAttribute('occ', new G0(xt, 1)),
          F0 && p0.setAttribute('gloss', new G0(F0, 1)),
          $0 && (p0.setAttribute('patUv', new G0($0, 2)), p0.setAttribute('pat', new G0(At, 2))),
          yield* Ca(p0, !1));
      } else p0.deleteAttribute('uv');
      const d0 = new it(p0, M0 ? n : Ya(n));
      ($n(d0, X + (P ? P.nCast : 0), V, X), (d0.receiveShadow = s0), (d0.matrixAutoUpdate = !1), s.add(d0));
    }
  }
}
function Nt(r, s) {
  const n = document.createElement('canvas');
  return ((n.width = r), (n.height = s), n);
}
function te(r, s = !0) {
  const n = new Ys(r);
  return ((n.colorSpace = Jn), s && (n.wrapS = n.wrapT = Ks), (n.anisotropy = 4), n);
}
const tr = {
    [da]: 'LinearToneMapping',
    [ha]: 'ReinhardToneMapping',
    [ua]: 'CineonToneMapping',
    [fa]: 'ACESFilmicToneMapping',
    [la]: 'AgXToneMapping',
    [ca]: 'NeutralToneMapping',
  },
  er = `
#include <common>
#include <fog_pars_vertex>
varying vec2 vUv;
void main() {
	vUv = uv;
	vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}`,
  or = `
uniform sampler2D map;
varying vec2 vUv;
#include <common>
#include <fog_pars_fragment>
void main() {
	gl_FragColor = vec4( texture2D( map, vUv ).rgb, 1.0 );
	#include <fog_fragment>
}`;
class nr {
  constructor(s, n) {
    ((this.renderer = s), (this.world = n), (this.surfaces = []), (this.was = [0, 0, 0, -1, 0]));
    const i = new pt();
    (i.setAttribute('position', new G0(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)),
      i.setAttribute('uv', new G0(new Float32Array([0, 0, 2, 0, 0, 2]), 2)),
      (this.white = new Vs(new Uint8Array([255, 255, 255, 255]), 1, 1)),
      (this.white.needsUpdate = !0),
      (this.bakeMat = null),
      (this.tone = -1),
      (this.quad = new it(i, null)),
      (this.quad.frustumCulled = !1),
      (this.scene = new Qs()),
      this.scene.add(this.quad),
      (this.cam = new Js(-1, 1, 1, -1, 0, 1)),
      (this.k = new B0()));
  }
  material() {
    const s = this.renderer.toneMapping;
    if (this.bakeMat && this.tone === s) return this.bakeMat;
    this.bakeMat && this.bakeMat.dispose();
    const n = tr[s];
    return (
      (this.tone = s),
      (this.bakeMat = new An({
        uniforms: { tSrc: { value: null }, uK: { value: new B0() } },
        vertexShader: `varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`,
        fragmentShader: `
uniform sampler2D tSrc;
uniform vec3 uK;
varying vec2 vUv;
#include <common>
#include <tonemapping_pars_fragment>
void main() {
	// (three.js puts its colour-space functions, sRGBTransferOETF among them, at the head of every shader)
	vec3 c = texture2D( tSrc, vUv ).rgb * uK;
	${n ? `c = ${n}( c );` : ''}
	gl_FragColor = sRGBTransferOETF( vec4( c, 1.0 ) );
}`,
        depthTest: !1,
        depthWrite: !1,
        toneMapped: !1,
      })),
      this.bakeMat
    );
  }
  surface(s, n = 16777215) {
    const i = new An({
        uniforms: ta.merge([ea.fog, { map: { value: null } }]),
        vertexShader: er,
        fragmentShader: or,
        fog: !0,
        toneMapped: !1,
      }),
      c = {
        src: null,
        version: -1,
        color: new k0(n),
        rt: null,
        material: i,
        setSource: (p) => {
          p !== c.src && ((c.src = p), (c.version = -1));
        },
      };
    return (c.setSource(s), this.surfaces.push(c), c);
  }
  light() {
    let s = null,
      n = null,
      i = !1;
    for (const p of this.world.children)
      !p.isLight ||
        !p.visible ||
        (p.isDirectionalLight && !s ? (s = p) : p.isHemisphereLight && !n ? (n = p) : (i = !0));
    if (i) return !1;
    const c = this.k.set(0, 0, 0);
    if (s) {
      const p = s.position.x - s.target.position.x,
        S = s.position.y - s.target.position.y,
        l = s.position.z - s.target.position.z,
        k = S / (Math.hypot(p, S, l) || 1),
        C = za.image,
        N = C.data[Math.min(C.width - 1, Math.max(0, Math.floor((k * 0.5 + 0.5) * C.width)))] / 255;
      c.set(s.color.r, s.color.g, s.color.b).multiplyScalar(s.intensity * N);
    }
    return (
      n &&
        ((c.x += n.color.r * n.intensity),
        (c.y += n.color.g * n.intensity),
        (c.z += n.color.b * n.intensity)),
      c.multiplyScalar(1 / Math.PI),
      !0
    );
  }
  bake() {
    const s = this.renderer,
      n = this.k,
      i = this.was,
      c =
        Math.abs(n.x - i[0]) > 5e-5 ||
        Math.abs(n.y - i[1]) > 5e-5 ||
        Math.abs(n.z - i[2]) > 5e-5 ||
        s.toneMapping !== i[3] ||
        s.toneMappingExposure !== i[4];
    c && ((i[0] = n.x), (i[1] = n.y), (i[2] = n.z), (i[3] = s.toneMapping), (i[4] = s.toneMappingExposure));
    let p = null,
      S = null,
      l = !1;
    for (const k of this.surfaces) {
      const C = k.src ? k.src.version : 0;
      if (!c && k.rt && C === k.version) continue;
      const N = k.src && k.src.image,
        W = N ? N.width : 1,
        K = N ? N.height : 1;
      if (!k.rt || k.rt.width !== W || k.rt.height !== K) {
        (k.rt && k.rt.dispose(), (k.rt = new oa(W, K, { depthBuffer: !1, colorSpace: na })));
        const g = k.rt.texture;
        ((g.name = 'world.flatLit'),
          N && ((g.generateMipmaps = !0), (g.minFilter = sa), (g.anisotropy = k.src.anisotropy)),
          (k.material.uniforms.map.value = g));
      }
      (p ||
        ((p = this.material()),
        (S = s.getRenderTarget()),
        (l = s.autoClear),
        (s.autoClear = !0),
        (this.quad.material = p)),
        (p.uniforms.tSrc.value = k.src || this.white),
        p.uniforms.uK.value.set(n.x * k.color.r, n.y * k.color.g, n.z * k.color.b),
        s.setRenderTarget(k.rt),
        s.render(this.scene, this.cam),
        (k.version = C),
        k.src && k.src.dispose());
    }
    p && (s.setRenderTarget(S), (s.autoClear = l));
  }
  dispose() {
    for (const s of this.surfaces) (s.rt && s.rt.dispose(), s.material.dispose());
    (this.bakeMat && this.bakeMat.dispose(), this.white.dispose(), this.quad.geometry.dispose());
  }
}
const sr = Ga.daimac,
  {
    BOUNDS: ct,
    GATES: ae,
    LANES: ht,
    ROUTES: Se,
    LINKS: ar,
    KING_SPOTS: wt,
    SHOPS: Ut,
    CAMPS: gt,
    HERO_SPAWN: z0,
    NPC_SPOTS: se,
  } = sr,
  Fo = ['low', 'mid', 'high'],
  E0 = ct.maxX,
  Dt = 184,
  Pt = Math.SQRT1_2,
  c0 = Math.PI * 2,
  rr = ([r, s], n = 1) => {
    for (let i = 0; i < (n & 3); i++) [r, s] = [-s, r];
    return [r, s];
  },
  Tt = [Pt, Pt],
  ir = { sweep: l0, lathe2: f0, cbox: b0, hsl: A0, lin3: nt, pat: tt },
  oo = [-40, 30, 24],
  _o = -oo[0] / oo[1],
  Oo = -oo[2] / oo[1],
  qn = { ne: [168, 44, 36], se: [44, 82, 150], sw: [56, 124, 64], nw: [206, 160, 40] },
  Yn = { kingArcher: 'kim', kingLancer: 'hoa', kingShaman: 'thuy', kingFalconer: 'moc' },
  lt = { x: 6.4, z: 6.4, r: 3 },
  De = ht.flatMap((r, s) => [
    { id: `road ${r.id}`, pts: Se[s][s], ends: [s] },
    { id: `road ${r.id} to the great tent`, pts: Se[s][ee], ends: [ee] },
    { id: `link ${r.id} to the great tent`, pts: ar[s][ee], ends: [s, ee] },
  ]),
  rt = 2.8,
  no = 6,
  hs = 2.2,
  ro = ht.map((r) => r.pts[0]),
  re = [
    ...wt.map((r) => ({ what: `king ground ${r.type}`, x: r.x, z: r.z, r: r.r })),
    ...gt.map((r) => ({ what: `lair ${r.id}`, x: r.x, z: r.z, r: r.r })),
  ],
  jo = (r) => {
    const s = Math.hypot(r.x, r.z) || 1;
    return [-r.x / s, -r.z / s];
  };
function It(r, s, n = De) {
  let i = 1 / 0;
  for (const c of n)
    for (let p = 0; p < c.pts.length - 1; p++) {
      const S = ao(r, s, c.pts[p][0], c.pts[p][1], c.pts[p + 1][0], c.pts[p + 1][1]);
      S < i && (i = S);
    }
  return i;
}
function cr(r, s, n) {
  const [i, c] = jo(n),
    p = r - n.x,
    S = s - n.z,
    l = Math.hypot(p, S);
  return l < 0.3 ? 0 : (p * i + S * c) / l >= Math.cos((80 * Math.PI) / 180) ? Math.max(0, l - hs) : l - 0.3;
}
function Vt(r, s, n, i = 0.05) {
  if (It(r, s) < rt + n + i) return !1;
  for (const [c, p] of ro) if (Math.hypot(r - c, s - p) < no + n + i) return !1;
  if (Math.hypot(r - z0.x, s - z0.z) < z0.r + n + i || Math.hypot(r - lt.x, s - lt.z) < lt.r + n + i)
    return !1;
  for (const c of Ut) if (cr(r, s, c) < n + i) return !1;
  for (const c of re) if (Math.hypot(r - c.x, s - c.z) < c.r + n + i) return !1;
  return !0;
}
function lr(r, s, n = {}) {
  const i = n.objective || null,
    c = [],
    p = Object.values(se),
    S = [
      ...r.map((l, k) => ({ kind: 'circle', i: k, c: l })),
      ...s.map((l, k) => ({ kind: 'box', i: k, b: l })),
    ];
  for (const l of S) {
    const k = (g, D) => (l.c ? Math.hypot(g - l.c.x, D - l.c.z) - l.c.r : ds(g, D, l.b)),
      C = l.c ? [l.c.x, l.c.z, l.c.r] : [l.b.minX, l.b.maxX, l.b.minZ, l.b.maxZ],
      N = i
        ? i.get(l.c || l.b)
        : l.c
          ? so(l.c.x, l.c.z, l.c.r)
          : so((l.b.minX + l.b.maxX) / 2, (l.b.minZ + l.b.maxZ) / 2);
    for (const g of De)
      if (!(N !== void 0 && N >= 0 && g.ends.includes(N)))
        for (let D = 0; D < g.pts.length - 1; D++) {
          const [_, H] = g.pts[D],
            [R, L] = g.pts[D + 1],
            J = l.c ? ao(l.c.x, l.c.z, _, H, R, L) - l.c.r : fr(_, H, R, L, l.b);
          J < rt - 1e-6 &&
            c.push({
              what: `${g.id} seg ${D}`,
              kind: l.kind,
              index: l.i,
              shape: C,
              dist: +J.toFixed(3),
              need: rt,
            });
        }
    for (const g of ht) {
      const D = k(g.pts[0][0], g.pts[0][1]);
      D < no - 1e-6 &&
        c.push({ what: `spawn ${g.id}`, kind: l.kind, index: l.i, shape: C, dist: +D.toFixed(3), need: no });
    }
    const W = k(z0.x, z0.z);
    W < z0.r - 1e-6 &&
      c.push({ what: 'hero spawn', kind: l.kind, index: l.i, shape: C, dist: +W.toFixed(3), need: z0.r });
    const K = k(lt.x, lt.z);
    K < lt.r - 1e-6 &&
      c.push({ what: 'lobby spot', kind: l.kind, index: l.i, shape: C, dist: +K.toFixed(3), need: lt.r });
    for (const g of re) {
      const D = k(g.x, g.z);
      D < g.r - 1e-6 &&
        c.push({ what: g.what, kind: l.kind, index: l.i, shape: C, dist: +D.toFixed(3), need: g.r });
    }
    for (const g of Ut) {
      const D = k(g.x, g.z);
      D < 0.3 - 1e-6 &&
        c.push({
          what: `shop ${g.id} keeper`,
          kind: l.kind,
          index: l.i,
          shape: C,
          dist: +D.toFixed(3),
          need: 0.3,
        });
      const [_, H] = jo(g),
        R = Math.atan2(H, _);
      for (const L of [0.6, 1.2, 1.8, hs])
        for (let J = -80; J <= 80; J += 10) {
          const o0 = R + (J * Math.PI) / 180,
            h = g.x + Math.cos(o0) * L,
            P = g.z + Math.sin(o0) * L,
            Y = k(h, P);
          if (Y < -1e-6) {
            c.push({
              what: `shop ${g.id} front`,
              kind: l.kind,
              index: l.i,
              shape: C,
              dist: +Y.toFixed(3),
              need: 0,
              at: [+h.toFixed(2), +P.toFixed(2)],
            });
            break;
          }
        }
    }
    for (const [g, D] of p) {
      const _ = k(g, D);
      _ < 0.6 - 1e-6 &&
        c.push({
          what: `npc spot ${g},${D}`,
          kind: l.kind,
          index: l.i,
          shape: C,
          dist: +_.toFixed(3),
          need: 0.6,
        });
    }
  }
  for (const l of Ut) {
    const k = It(l.x, l.z);
    k < rt + 0.3 - 1e-6 &&
      c.push({
        what: `shop ${l.id} keeper in a corridor`,
        kind: 'corridor',
        index: -1,
        shape: [l.x, l.z],
        dist: +k.toFixed(3),
        need: rt + 0.3,
      });
  }
  for (const [l, [k, C]] of Object.entries(se)) {
    const N = It(k, C);
    N < rt - 1e-6 &&
      c.push({
        what: `npc ${l} in a corridor`,
        kind: 'corridor',
        index: -1,
        shape: [k, C],
        dist: +N.toFixed(3),
        need: rt,
      });
  }
  {
    const l = It(z0.x, z0.z) - z0.r;
    l < rt - 1e-6 &&
      c.push({
        what: 'hero spawn in a corridor',
        kind: 'corridor',
        index: -1,
        shape: [z0.x, z0.z, z0.r],
        dist: +l.toFixed(3),
        need: rt,
      });
  }
  for (const l of wt) {
    const k = ht[l.lane];
    ((l.x - l.r < ct.minX || l.x + l.r > ct.maxX || l.z - l.r < ct.minZ || l.z + l.r > ct.maxZ) &&
      c.push({
        what: `king ground ${l.type} outside the bounds`,
        kind: 'zone',
        index: -1,
        shape: [l.x, l.z, l.r],
        dist: 0,
        need: l.r,
      }),
      k &&
        Math.hypot(k.pts[0][0] - l.x, k.pts[0][1] - l.z) < l.r - 1 &&
        c.push({
          what: `king ground ${l.type} over spawn ${k.id}`,
          kind: 'zone',
          index: -1,
          shape: [l.x, l.z, l.r],
          dist: 0,
          need: l.r - 1,
        }));
  }
  {
    const l = ur(r, s, z0, ct);
    for (const k of Ut)
      l.near(k.x, k.z, 1.5) ||
        c.push({
          what: `shop ${k.id} unreachable`,
          kind: 'nav',
          index: -1,
          shape: [k.x, k.z],
          dist: +l.dist(k.x, k.z).toFixed(3),
          need: 1.5,
        });
    for (const k of re)
      l.near(k.x, k.z, 1) ||
        c.push({
          what: `${k.what} unreachable`,
          kind: 'nav',
          index: -1,
          shape: [k.x, k.z],
          dist: +l.dist(k.x, k.z).toFixed(3),
          need: 1,
        });
    for (const k of ht) {
      const [C, N] = k.pts[0];
      l.near(C, N, 1) ||
        c.push({
          what: `spawn ${k.id} unreachable`,
          kind: 'nav',
          index: -1,
          shape: [C, N],
          dist: +l.dist(C, N).toFixed(3),
          need: 1,
        });
    }
    ae.forEach((k, C) => {
      const N = k.heart ? k.faces.map((W) => [W.nx * W.front, W.nz * W.front]) : [Fa(k)];
      for (const [W, K] of N)
        l.near(W, K, 1) ||
          c.push({
            what: `tent ${k.id} front unreachable`,
            kind: 'nav',
            index: C,
            shape: [W, K],
            dist: +l.dist(W, K).toFixed(3),
            need: 1,
          });
    });
  }
  return {
    violations: c,
    checked: {
      circles: r.length,
      boxes: s.length,
      lanes: ht.length,
      gateRoutes: De.length,
      zones: re.length,
      shops: Ut.length,
    },
  };
}
const Rr = lr,
  ds = (r, s, n) => Math.hypot(r - Ct(r, n.minX, n.maxX), s - Ct(s, n.minZ, n.maxZ));
function fr(r, s, n, i, c) {
  let p = 1 / 0;
  const S = Math.hypot(n - r, i - s),
    l = Math.max(1, Math.ceil(S / 0.02));
  for (let k = 0; k <= l; k++) {
    const C = k / l;
    p = Math.min(p, ds(r + (n - r) * C, s + (i - s) * C, c));
  }
  for (const [k, C] of [
    [c.minX, c.minZ],
    [c.maxX, c.minZ],
    [c.minX, c.maxZ],
    [c.maxX, c.maxZ],
  ])
    p = Math.min(p, ao(k, C, r, s, n, i));
  return p;
}
function ur(r, s, n, i, c = 1, p = 0.55) {
  const S = ss(i, r, s),
    l = i.minX,
    k = i.minZ,
    C = Math.floor((i.maxX - i.minX) / c) + 1,
    N = Math.floor((i.maxZ - i.minZ) / c) + 1,
    W = new Uint8Array(C * N),
    K = new Uint8Array(C * N),
    g = { x: 0, z: 0 };
  for (let R = 0; R < N; R++)
    for (let L = 0; L < C; L++)
      ((g.x = l + L * c),
        (g.z = k + R * c),
        S(g, p),
        (W[R * C + L] = Math.abs(g.x - (l + L * c)) + Math.abs(g.z - (k + R * c)) < 0.02 ? 1 : 0));
  let D = -1,
    _ = 1 / 0;
  for (let R = 0; R < C * N; R++)
    if (W[R]) {
      const L = Math.hypot(l + (R % C) * c - n.x, k + ((R / C) | 0) * c - n.z);
      L < _ && ((_ = L), (D = R));
    }
  if (D >= 0) {
    const R = [D];
    for (K[D] = 1; R.length;) {
      const L = R.pop(),
        J = L % C,
        o0 = (L / C) | 0;
      for (const [h, P] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const Y = J + h,
          Z = o0 + P,
          B = Z * C + Y;
        Y < 0 || Z < 0 || Y >= C || Z >= N || K[B] || !W[B] || ((K[B] = 1), R.push(B));
      }
    }
  }
  const H = (R, L) => {
    let J = 1 / 0;
    const o0 = Math.round((R - l) / c),
      h = Math.round((L - k) / c);
    for (let P = h - 3; P <= h + 3; P++)
      for (let Y = o0 - 3; Y <= o0 + 3; Y++)
        Y < 0 ||
          P < 0 ||
          Y >= C ||
          P >= N ||
          !K[P * C + Y] ||
          (J = Math.min(J, Math.hypot(l + Y * c - R, k + P * c - L)));
    return J;
  };
  return { dist: H, near: (R, L, J) => H(R, L) <= J };
}
function Ve(r, s = 0.8) {
  const { position: n, normal: i } = r.attributes,
    c = new Float32Array(2 * n.count);
  for (let p = 0; p < n.count; p++) {
    const S = n.getX(p),
      l = n.getZ(p),
      k = n.getY(p),
      C = Math.abs(i.getY(p)) > 0.65;
    ((c[2 * p] = C || Math.abs(i.getZ(p)) > Math.abs(i.getX(p)) ? S : l),
      (c[2 * p + 1] = C ? l + S * 0.27 : k * 1.42));
  }
  return (r.setAttribute('uv', new G0(c, 2)), $o(r, { name: 'stone', scale: s, k: 0.95 }));
}
function hr([r, s, n], i, c) {
  const p = (i - r) / n,
    S = (c - s) / n;
  if (p * p + S * S >= 1) return -1;
  const l = 0.16 * Math.sin(r * 0.37 + s * 0.54) - 0.12,
    k = S * Math.cos(l) - p * Math.sin(l),
    C = Math.sqrt(1 - k * k),
    N = (p * Math.cos(l) + S * Math.sin(l)) / C,
    W = 0.1 + 0.5 * k * k + 0.14 * Math.sin(k * 3.6 + r),
    K = N < W ? (N + 1) / (1 + W) : (1 - N) / (1 - W);
  return (0.56 * n + 0.12) * Math.pow(C, 1.65) * Math.pow(Math.max(0, K), N < W ? 1.32 : 1.6);
}
function Kn(r, s, n) {
  let i = -1,
    c = -1;
  for (const p of r) {
    const S = hr(p, s, n);
    S > i ? ((c = i), (i = S)) : S > c && (c = S);
  }
  if (i <= 0) return -0.09;
  if (c > 0) {
    const S = Math.max(2.2 - Math.abs(i - c), 0) / 2.2;
    i += S * S * 2.2 * 0.25;
  }
  return i;
}
function dr(r, s) {
  const n = Math.abs(r),
    i = Math.abs(s),
    c = Math.pow(Math.pow(Math.max(0, n - E0), 4) + Math.pow(Math.max(0, i - E0), 4), 0.25);
  if (c <= 0.6) return -0.09;
  const p = (r * Tt[0] + s * Tt[1]) / 13.5 + (mt(r * 0.03, s * 0.03, 81, 3) - 0.5) * 2.4,
    S = p - Math.floor(p),
    l = S < 0.78 ? Math.pow(Math.sin((S / 0.78) * Math.PI * 0.5), 1.6) : Math.pow(1 - (S - 0.78) / 0.22, 1.7),
    k = 0.45 + 0.75 * mt(r * 0.05 + 7, s * 0.05 - 3, 83, 3);
  let C = D0(0.6, 16, c) * (2.2 + 9 * D0(28, 70, c));
  const N = Math.max(r > E0 && s > -E0 - 5 ? r - E0 : 0, s > E0 && r > -E0 - 5 ? s - E0 : 0);
  N > 0 && (C = Math.min(C, 0.25 + N * 0.55));
  const W = D0(0.6, 6, c) * 0.6 * (mt(r * 0.09, s * 0.09, 85, 2) - 0.3);
  return Math.max(-0.09, C * (0.06 + 0.94 * l * k) + W);
}
const Qt = { light: [246, 219, 166], warm: [173, 133, 100] },
  Qe = [204, 173, 131];
function Zo(r, s) {
  return Math.hypot(r, s);
}
const pr = De.flatMap(({ pts: r }) =>
    r.slice(1).map(([s, n], i) => {
      const [c, p] = r[i];
      return {
        ax: c,
        az: p,
        bx: s,
        bz: n,
        x0: Math.min(c, s) - 5.8,
        x1: Math.max(c, s) + 5.8,
        z0: Math.min(p, n) - 5.8,
        z1: Math.max(p, n) + 5.8,
      };
    }),
  ),
  mr = [
    ...wt.map(({ x: r, z: s, r: n }) => ({ x: r, z: s, outer: n + 2.5, inner: n, strength: 1 })),
    ...ro.map(([r, s]) => ({ x: r, z: s, outer: 8, inner: 4, strength: 1 })),
    ...gt.map(({ x: r, z: s, r: n }) => ({ x: r, z: s, outer: n + 1.5, inner: n - 1, strength: 0.7 })),
  ];
function Xo(r, s) {
  let n = 5.8;
  for (const c of pr)
    r < c.x0 || r > c.x1 || s < c.z0 || s > c.z1 || (n = Math.min(n, ao(r, s, c.ax, c.az, c.bx, c.bz)));
  let i = Math.max(0.35 * D0(5.8, 1.5, n), D0(24, 17, Zo(r, s)) * 0.9);
  for (const c of mr) {
    const p = r - c.x,
      S = s - c.z;
    Math.abs(p) > c.outer ||
      Math.abs(S) > c.outer ||
      (i = Math.max(i, D0(c.outer, c.inner, Math.hypot(p, S)) * c.strength));
  }
  return i;
}
const ps = gt
  .filter((r) => r.look === 'badlands')
  .map((r) => ({ x: r.x - 2.2, z: r.z - 1.6, salt: r.id === 'oasis' }));
function Ho(r, s) {
  let n = 0;
  for (const i of ps)
    Math.abs(r - i.x) > 13 ||
      Math.abs(s - i.z) > 11 ||
      (n = Math.max(n, D0(11, 3.5, Math.hypot((r - i.x) * 0.9, s - i.z))));
  return n;
}
const dt = { ash: [], paths: [], scuffs: [] };
function* gr(r, s, n = Dt) {
  const i = [176, 148, 117],
    c = [224, 192, 143],
    p = [184, 151, 115];
  for (let S = 0; S < s; S++)
    for (let l = 0; l < s; l++) {
      l === 0 && S % 8 === 0 && (yield);
      const k = ((l + 0.5) / s - 0.5) * n,
        C = ((S + 0.5) / s - 0.5) * n,
        N = mt(k * 0.035, C * 0.035, 3),
        W = mt(k * 0.13, C * 0.13, 5, 3),
        K = mt(k * 0.02 + 40, C * 0.02, 9, 3);
      let g = m0(Qt.warm[0], Qt.light[0], N),
        D = m0(Qt.warm[1], Qt.light[1], N),
        _ = m0(Qt.warm[2], Qt.light[2], N);
      const H = (k + C) * 0.073 + 1.35 * W + 0.28 * Math.sin((k - C) * 0.31),
        R = H - Math.floor(H),
        L = D0(0, 0.74, R) - D0(0.74, 0.87, R),
        J = (W - 0.5) * 46 + (Bt(k * 1.4, C * 1.4, 51) - 0.5) * 21 + (L - 0.44) * 29;
      ((g += J), (D += J * 0.85), (_ += J * 0.48));
      const o0 = D0(0.6, 0.7, K) * (1 - D0(16, 24, -Zo(k, C) + 40));
      ((g = m0(g, i[0], o0 * 0.75)), (D = m0(D, i[1], o0 * 0.75)), (_ = m0(_, i[2], o0 * 0.75)));
      const h = D0(0.63, 0.7, mt(k * 0.045 - 20, C * 0.045 + 11, 13, 3)) * (1 - o0);
      ((g = m0(g, c[0], h * 0.8)), (D = m0(D, c[1], h * 0.8)), (_ = m0(_, c[2], h * 0.8)));
      const P = Xo(k, C);
      ((g = m0(g, p[0] + (W - 0.5) * 20, P * 0.45)),
        (D = m0(D, p[1] + (W - 0.5) * 16, P * 0.45)),
        (_ = m0(_, p[2] + (W - 0.5) * 12, P * 0.45)));
      const Y = Ho(k, C) * (0.88 - W * 0.65);
      ((g = m0(g, 238 + J, Y)), (D = m0(D, 198 + J, Y)), (_ = m0(_, 144 + J, Y)));
      const Z = D0(n / 2 - 9, n / 2 - 1, Math.max(Math.abs(k), Math.abs(C))),
        B = (S * s + l) * 4;
      ((r[B] = m0(g, Qe[0], Z)),
        (r[B + 1] = m0(D, Qe[1], Z)),
        (r[B + 2] = m0(_, Qe[2], Z)),
        (r[B + 3] = 255));
    }
}
function* Vn(r, s = 2048) {
  const n = s / r,
    i = Nt(s, s),
    c = i.getContext('2d'),
    p = (D) => (D / r + 0.5) * s,
    S = (D) => (D / r + 0.5) * s;
  let l = H0(31337);
  const k = (D, _, H, R, L, J) => {
      const o0 = p(_),
        h = S(H),
        P = Math.cos(J),
        Y = Math.sin(J),
        Z = 0.5523,
        B = P * R * n,
        X = Y * R * n,
        V = -Y * L * n,
        Q = P * L * n;
      (D.moveTo(o0 + B, h + X),
        D.bezierCurveTo(o0 + B + Z * V, h + X + Z * Q, o0 + Z * B + V, h + Z * X + Q, o0 + V, h + Q),
        D.bezierCurveTo(o0 - Z * B + V, h - Z * X + Q, o0 - B + Z * V, h - X + Z * Q, o0 - B, h - X),
        D.bezierCurveTo(o0 - B - Z * V, h - X - Z * Q, o0 - Z * B - V, h - Z * X - Q, o0 - V, h - Q),
        D.bezierCurveTo(o0 + Z * B - V, h + Z * X - Q, o0 + B - Z * V, h + X - Z * Q, o0 + B, h + X));
    },
    C = (D, _) => {
      ((c.fillStyle = _), c.fill(D));
    },
    N = (D, _, H) => {
      ((c.strokeStyle = _),
        (c.lineWidth = H * n),
        (c.lineCap = 'round'),
        (c.lineJoin = 'round'),
        c.stroke(D));
    },
    W = (D, _, H, R, L, J = 0.6) => {
      const o0 = c.createRadialGradient(p(D), S(_), 0, p(D), S(_), H * n);
      (o0.addColorStop(0, R),
        o0.addColorStop(J, R),
        o0.addColorStop(1, L),
        (c.fillStyle = o0),
        c.beginPath(),
        c.arc(p(D), S(_), H * n, 0, c0),
        c.fill());
    },
    K = Math.min(768, s / 4);
  let g = as;
  if (!g || g.naturalWidth !== K) {
    g = Nt(K, K);
    const D = g.getContext('2d'),
      _ = D.createImageData(K, K);
    (yield* gr(_.data, K, r), D.putImageData(_, 0, 0));
  }
  ((c.imageSmoothingEnabled = !0), c.drawImage(g, 0, 0, s, s), yield);
  {
    const D = new Path2D(),
      _ = new Path2D(),
      H = new Path2D();
    for (let R = 0; R < 900; R++) {
      const L = (l() - 0.5) * r * 0.96,
        J = (l() - 0.5) * r * 0.96,
        o0 = 1.5 + l() * 3.5,
        h = l(),
        P = h < 0.45 ? D : h < 0.8 ? _ : H,
        Y = 3 + ((l() * 3) | 0);
      for (let Z = 0; Z < Y; Z++)
        k(
          P,
          L + (l() - 0.5) * o0 * 2,
          J + (l() - 0.5) * o0 * 2,
          o0 * (0.5 + l() * 0.5),
          o0 * (0.18 + l() * 0.14),
          -Math.PI / 4 + (l() - 0.5) * 0.4,
        );
    }
    (C(D, 'rgba(240,214,168,0.16)'), C(_, 'rgba(192,136,88,0.1)'), C(H, 'rgba(170,150,150,0.08)'));
  }
  yield;
  {
    const D = new Path2D(),
      _ = new Path2D();
    for (let H = 0; H < 2350; H++) {
      const R = (l() - 0.5) * 170,
        L = (l() - 0.5) * 170;
      if (l() < Ho(R, L) || l() < 0.42 * Xo(R, L)) continue;
      const J = -Math.PI / 4 + 0.32 * Math.sin((R - L) * 0.23) + 0.21 * (l() - 0.5),
        o0 = Math.cos(J),
        h = Math.sin(J),
        P = (l() - 0.5) * 2.2,
        Y = 1.5 + l() * 4.7,
        Z = 0.35 + l() * 0.42,
        B = 3 + Math.floor(l() * 5);
      for (let X = 0; X < B; X++) {
        const V = Math.sin((Math.PI * (X + 1)) / (B + 1)),
          Q = X * Z,
          s0 = (l() - 0.5) * Y * 0.35,
          M0 = R + s0 * o0 - Q * h,
          p0 = L + s0 * h + Q * o0,
          d0 = Y * (0.25 + V * 0.26) * (0.7 + l() * 0.4),
          g0 = M0 - h * P * V,
          I0 = p0 + o0 * P * V,
          U0 = p(M0 - o0 * d0),
          P0 = S(p0 - h * d0),
          Y0 = p(M0 + o0 * d0),
          Xt = S(p0 + h * d0),
          xt = (F0, st) => {
            (F0.moveTo(U0, P0),
              F0.quadraticCurveTo(p(g0), S(I0), Y0, Xt),
              F0.quadraticCurveTo(p(g0 - h * st), S(I0 + o0 * st), U0, P0));
          };
        (xt(_, Z * 0.74 * V), xt(D, -Z * 0.46 * V));
      }
    }
    (C(_, 'rgba(140,78,49,0.21)'), C(D, 'rgba(255,239,185,0.43)'));
  }
  yield;
  {
    const D = new Path2D(),
      _ = new Path2D(),
      H = new Path2D(),
      R = new Path2D();
    for (let L = 0; L < 9e3; L++) {
      const J = (l() - 0.5) * r * 0.95,
        o0 = (l() - 0.5) * r * 0.95,
        h = D0(0.58, 0.68, mt(J * 0.02 + 40, o0 * 0.02, 9, 3));
      if (l() > h * 0.9 + 0.03) continue;
      const P = 0.05 + l() * 0.09,
        Y = P * (0.6 + l() * 0.3),
        Z = l() * 3;
      (k(D, J + 0.04, o0 - 0.03, P * 1.15, Y * 1.15, Z),
        k(l() < 0.5 ? _ : H, J, o0, P, Y, Z),
        k(R, J - P * 0.25, o0 + Y * 0.2, P * 0.5, Y * 0.45, Z));
    }
    (C(D, 'rgba(110,88,66,0.4)'),
      C(_, 'rgb(168,150,128)'),
      C(H, 'rgb(140,118,96)'),
      C(R, 'rgba(236,224,204,0.6)'));
  }
  {
    const D = new Path2D(),
      _ = new Path2D();
    for (let H = 0; H < 2600; H++) {
      const R = (l() - 0.5) * r * 0.94,
        L = (l() - 0.5) * r * 0.94,
        J = D0(0.64, 0.7, mt(R * 0.045 - 20, L * 0.045 + 11, 13, 3)) * (1 - Xo(R, L) * 0.8);
      if (J < 0.3 || l() > J) continue;
      let o0 = R,
        h = L,
        P = l() * c0;
      (D.moveTo(p(o0), S(h)), _.moveTo(p(o0 - 0.05), S(h + 0.05)));
      for (let Y = 0, Z = 3 + ((l() * 3) | 0); Y < Z; Y++)
        ((P += (l() - 0.5) * 1.6),
          (o0 += Math.cos(P) * (0.35 + l() * 0.35)),
          (h += Math.sin(P) * (0.35 + l() * 0.35)),
          D.lineTo(p(o0), S(h)),
          _.lineTo(p(o0 - 0.05), S(h + 0.05)));
    }
    (N(_, 'rgba(246,230,206,0.45)', 0.05), N(D, 'rgba(120,84,60,0.6)', 0.045));
  }
  yield;
  for (const { x: D, z: _, salt: H } of ps) {
    const R = new Path2D(),
      L = new Path2D();
    for (const { points: J, alpha: o0 } of va(H)) {
      const h = new Path2D();
      for (const P of [h, R, L]) {
        const Y = P === L ? 0.05 : 0,
          [Z, B] = J.at(-1);
        P.moveTo(p(D + Z - Y), S(_ + B + Y));
        for (const [X, V] of J) P.lineTo(p(D + X - Y), S(_ + V + Y));
      }
      C(h, 'rgba(255,239,210,' + o0 * (H ? 0.95 : 0.36) + ')');
    }
    (N(L, 'rgba(255,239,194,.47)', 0.056), N(R, 'rgba(112,65,47,.32)', 0.042));
  }
  (yield, (l = H0(233098904)));
  {
    const D = ht.map((Z, B) => zo(Se[B][ee], 3)),
      _ = [
        [44, 5],
        [52, 4],
        [54, -6],
        [60, -9],
        [63, -21],
        [57, -31],
        [57.5, -42],
      ];
    for (let Z = 0; Z < 4; Z++)
      D.push(
        zo(
          _.map((B) => rr(B, Z)),
          3,
        ),
      );
    for (const [Z, B] of ro)
      (W(Z, B, 8, 'rgba(160,122,86,0.24)', 'rgba(160,122,86,0)', 0.35),
        W(Z, B, 4.5, 'rgba(130,96,68,0.18)', 'rgba(130,96,68,0)', 0.4));
    const H = new Path2D(),
      R = new Path2D(),
      L = new Path2D(),
      J = new Path2D(),
      o0 = new Path2D(),
      h = new Path2D(),
      P = new Path2D(),
      Y = (Z, B, X) => {
        let V = 0;
        for (let Q = 0; Q < Z.length - 1; Q++) {
          const [s0, M0] = Z[Q],
            [p0, d0] = Z[Q + 1],
            g0 = Math.hypot(p0 - s0, d0 - M0);
          if (g0 < 1e-6) continue;
          const I0 = (p0 - s0) / g0,
            U0 = (d0 - M0) / g0;
          let P0 = V;
          for (; P0 < g0; P0 += X) B(s0 + I0 * P0, M0 + U0 * P0, I0, U0);
          V = P0 - g0;
        }
      };
    for (const Z of D) {
      for (const B of [-1, 1]) {
        let X = !0;
        Y(
          Z,
          (V, Q, s0, M0) => {
            if (Bt(V * 0.18, Q * 0.18, 319) < 0.48) {
              X = !0;
              return;
            }
            const p0 = B * 0.62 + (mt(V * 0.3, Q * 0.3, B > 0 ? 21 : 23, 2) - 0.5) * 0.5,
              d0 = V - M0 * p0,
              g0 = Q + s0 * p0;
            X
              ? (J.moveTo(p(d0), S(g0)), o0.moveTo(p(d0 - 0.07), S(g0 + 0.07)), (X = !1))
              : (J.lineTo(p(d0), S(g0)), o0.lineTo(p(d0 - 0.07), S(g0 + 0.07)));
          },
          0.5,
        );
      }
      Y(
        Z,
        (B, X, V, Q) => {
          for (let s0 = 0; s0 < 2; s0++) {
            const M0 = (l() - 0.5) * 5.2,
              p0 = B - Q * M0 + (l() - 0.5) * 0.6,
              d0 = X + V * M0 + (l() - 0.5) * 0.6,
              g0 = Math.atan2(Q, V) + (l() < 0.5 ? 0 : Math.PI) + (l() - 0.5) * 0.8;
            (k(H, p0, d0, 0.12, 0.1, g0), k(R, p0 - 0.05, d0 + 0.04, 0.09, 0.05, g0));
          }
          if (l() < 0.22) {
            const s0 = (l() - 0.5) * 4.5;
            k(L, B - Q * s0, X + V * s0, 0.13 + l() * 0.08, 0.1 + l() * 0.05, l() * 3);
          }
          if (l() < 0.05) {
            const s0 = (l() - 0.5) * 5,
              M0 = B - Q * s0,
              p0 = X + V * s0,
              d0 = l() * c0,
              g0 = 0.9;
            (h.moveTo(p(M0), S(p0)),
              h.lineTo(p(M0 + Math.cos(d0) * g0), S(p0 + Math.sin(d0) * g0)),
              k(P, M0 + Math.cos(d0) * g0 * 0.92, p0 + Math.sin(d0) * g0 * 0.92, 0.12, 0.05, d0));
          }
        },
        0.7,
      );
    }
    (N(o0, 'rgba(255,225,166,0.18)', 0.1),
      N(J, 'rgba(130,87,58,0.18)', 0.16),
      C(R, 'rgba(226,190,144,0.35)'),
      C(H, 'rgba(110,74,48,0.23)'),
      C(L, 'rgba(84,62,44,0.33)'),
      N(h, 'rgba(92,64,40,0.85)', 0.04),
      C(P, 'rgba(220,214,200,0.9)'));
  }
  yield;
  {
    for (let D = 0; D < 70; D++) {
      const _ = l() * c0,
        H = Math.sqrt(l()) * 19;
      W(
        Math.cos(_) * H,
        Math.sin(_) * H,
        2.5 + l() * 3,
        `rgba(${150 + l() * 20},${112 + l() * 14},${76 + l() * 10},0.12)`,
        'rgba(150,112,76,0)',
        0.3,
      );
    }
    for (const D of dt.paths) {
      const _ = new Path2D();
      (zo(D.pts, 2).forEach(([H, R], L) => (L ? _.lineTo(p(H), S(R)) : _.moveTo(p(H), S(R)))),
        N(_, 'rgba(164,130,96,0.052)', D.w * 1.3),
        N(_, 'rgba(150,118,86,0.065)', D.w * 0.8));
    }
    for (const [D, _, H] of dt.scuffs) W(D, _, H, 'rgba(150,108,72,0.3)', 'rgba(150,108,72,0)', 0.35);
    for (const [D, _, H] of dt.ash)
      (W(D, _, H * 2.1, 'rgba(120,100,84,0.35)', 'rgba(120,100,84,0)', 0.3),
        W(D, _, H * 1.25, 'rgba(118,112,108,0.75)', 'rgba(118,112,108,0)', 0.55),
        W(D, _, H * 0.7, 'rgba(52,46,44,0.85)', 'rgba(52,46,44,0)', 0.5));
  }
  {
    const D = new Path2D();
    for (const L of wt) {
      (W(L.x, L.z, L.r + 1.6, 'rgba(166,128,92,0.26)', 'rgba(166,128,92,0)', 0.7),
        W(L.x, L.z, L.r - 0.6, 'rgba(176,130,88,0.25)', 'rgba(176,130,88,0)', 0.6));
      for (let J = 0; J < 90; J++) {
        const o0 = l() * c0,
          h = L.r - 0.3 + (l() - 0.5) * 1.2;
        k(D, L.x + Math.cos(o0) * h, L.z + Math.sin(o0) * h, 0.12, 0.1, o0);
      }
    }
    C(D, 'rgba(104,70,46,0.4)');
    const _ = gt.find((L) => L.id === 'bones'),
      H = gt.find((L) => L.id === 'rocks'),
      R = gt.find((L) => L.id === 'wreck');
    (W(_.x, _.z - 2, 9, 'rgba(236,222,196,0.4)', 'rgba(236,222,196,0)', 0.4),
      W(H.x, H.z, 8, 'rgba(176,160,140,0.35)', 'rgba(176,160,140,0)', 0.5),
      W(R.x, R.z, 7.5, 'rgba(150,110,76,0.3)', 'rgba(150,110,76,0)', 0.5));
  }
  yield;
  for (const D of ye)
    for (const [_, H, R] of D)
      (W(
        _ - Tt[0] * R * 0.5,
        H - Tt[1] * R * 0.5,
        R * 1.5,
        'rgba(240,212,166,0.22)',
        'rgba(240,212,166,0)',
        0.5,
      ),
        W(
          _ + Tt[0] * R * 0.9,
          H + Tt[1] * R * 0.9,
          R * 1.2,
          'rgba(176,122,78,0.22)',
          'rgba(176,122,78,0)',
          0.4,
        ));
  return (ka(c, r, s, { gates: ae, hero: z0, shops: Ut, kings: wt, camps: gt }), te(i, !1));
}
const ye = Array.from({ length: No.length / 3 }, (r, s) => No.slice(s * 3, s * 3 + 3));
function xr(r, s, n) {
  const i = r.width,
    c = i / n,
    p = r.getContext('2d');
  for (const [S, l, k, C, N] of s) {
    const W =
        N === 2
          ? k + 0.75
          : N
            ? k * 0.85 + 0.2 + Math.min(0.25, C * 0.06)
            : k * 0.95 + 0.45 + Math.min(0.5, C * 0.06),
      K = (S / n + 0.5) * i,
      g = (l / n + 0.5) * i,
      D = N === 2 ? 0.42 : N ? Math.min(0.3, 0.16 + C * 0.05) : Math.min(0.48, 0.34 + C * 0.03),
      _ = p.createRadialGradient(K, g, 0, K, g, W * c);
    (_.addColorStop(0, `rgba(74,40,24,${D})`),
      _.addColorStop(Ct((N === 2 ? k : k * 0.8) / W, 0.05, 0.95), `rgba(74,40,24,${D * 0.9})`),
      _.addColorStop(1, 'rgba(74,40,24,0)'),
      (p.fillStyle = _),
      p.beginPath(),
      p.arc(K, g, W * c, 0, c0),
      p.fill());
  }
}
function Mr(r, s, n) {
  const i = r.width,
    c = i / n,
    p = r.getContext('2d'),
    S = Math.atan2(Oo, _o),
    l = Math.hypot(_o, Oo);
  for (const [k, C, N, W] of s) {
    const K = W * l * 0.9,
      g = (N * 1.1 + K * 0.5) * c,
      D = N * 1.05 * c,
      _ = (k + _o * W * 0.45) / n + 0.5,
      H = (C + Oo * W * 0.45) / n + 0.5;
    (p.save(), p.translate(_ * i, H * i), p.rotate(S), p.scale(g, D));
    const R = p.createRadialGradient(0, 0, 0, 0, 0, 1),
      L = Math.min(0.6, 0.4 + W * 0.04);
    (R.addColorStop(0, `rgba(70,44,40,${L})`),
      R.addColorStop(0.7, `rgba(70,44,40,${L * 0.85})`),
      R.addColorStop(1, 'rgba(70,44,40,0)'),
      (p.fillStyle = R),
      p.beginPath(),
      p.arc(0, 0, 1, 0, c0),
      p.fill(),
      p.restore());
  }
}
const m = {
  felt: 15656143,
  feltShade: 14208178,
  feltGrey: 12103068,
  feltDark: 4011314,
  feltDarker: 2893348,
  red: 9317412,
  redDark: 6168604,
  gold: 11569728,
  goldDark: 8281640,
  blue: 3033720,
  silk: 5930656,
  wood: 8016948,
  woodDark: 5125670,
  woodLight: 10648144,
  woodGrey: 9075304,
  iron: 3814964,
  ironLight: 7828332,
  leather: 6964264,
  leatherDark: 4861468,
  straw: 13149792,
  strawDark: 10124354,
  bone: 15129796,
  boneShade: 13154456,
  stone: 10129280,
  stoneDark: 7234648,
  stoneGreen: 8882556,
  clay: 10119754,
  sandstone: 11565650,
  sandstoneDark: 9067068,
  grass: 12755803,
  grassDry: 15975798,
  horseBay: 8014378,
  horseDun: 12095322,
  horseGrey: 12104360,
  horseBlack: 2761762,
  horseChestnut: 9719850,
  hair: 2234902,
  black: 1446417,
  rope: 6967352,
};
for (const r of [
  m.gold,
  m.goldDark,
  m.iron,
  m.ironLight,
  12358212,
  10121254,
  12095562,
  11558970,
  4867136,
  4735550,
  4867652,
  2893862,
  4077620,
])
  Wo(r, 1);
for (const r of [9316894, m.leather, m.leatherDark, 3810326, m.silk]) Wo(r, 0.5);
for (const r of [2901584, 12104876]) Wo(r, 1);
const wr = { 12095322: 12884578, 2761762: 8018494, 8014378: 10516042, 12104360: 14075554 },
  br = {
    moc: [
      [0.35, 2.6, 1.6],
      [0.3, 2, 1.2],
      [0.42, 1.5, 0.75],
    ],
    kim: [
      [1.1, 3.2, 10],
      [0.95, 2, 6],
      [0.9, 1.25, 2.4],
    ],
    hoa: [
      [1.25, 0.85, 1],
      [1.1, 0.8, 1],
      [1.05, 0.78, 0.7],
    ],
    thuy: [
      [0.25, 1.4, 6.5],
      [0.25, 1.2, 4.5],
      [0.55, 1, 2.2],
    ],
  };
class Qn {
  constructor(s, n) {
    for (const i of s) {
      const [c, p, S] = i.at,
        l = i.W + i.amp;
      i.bounds = new Ro(new B0(c - l, p - i.H - i.droop, S - l), new B0(c + l, p, S + l)).expandByScalar(
        0.01,
      );
    }
    ((this.entries = s), (this.mat = n), (this.res = null), (this.geos = {}), (this.mesh = null));
  }
  geometry(s) {
    const n = { high: [9, 14], mid: [6, 10], low: [4, 6] }[s],
      i = n.join('x');
    if (this.geos[i]) return this.geos[i];
    const [c, p] = n,
      S = (c + 1) * (p + 1),
      l = this.entries.length,
      k = new Float32Array(l * S * 3),
      C = new Float32Array(l * S * 3),
      N = new Float32Array(l * S * 2),
      W = [];
    this.entries.forEach((D, _) => {
      for (let H = 0; H <= p; H++)
        for (let R = 0; R <= c; R++) {
          const L = _ * S + H * (c + 1) + R;
          ((N[L * 2] = D.u0 + (R / c) * D.uw), (N[L * 2 + 1] = 1 - H / p));
        }
      for (let H = 0; H < p; H++)
        for (let R = 0; R < c; R++) {
          const L = _ * S + H * (c + 1) + R,
            J = L + c + 1;
          W.push(L, J, L + 1, L + 1, J, J + 1);
        }
    });
    const K = new pt();
    (K.setAttribute('position', new G0(k, 3)),
      K.setAttribute('normal', new G0(C, 3)),
      K.setAttribute('uv', new G0(N, 2)),
      K.setIndex(W));
    const g = new Ro();
    for (const D of this.entries)
      (g.expandByPoint(new B0(D.at[0] - D.W - 1, D.at[1] - D.H - 1, D.at[2] - D.W - 1)),
        g.expandByPoint(new B0(D.at[0] + D.W + 1, D.at[1] + 1, D.at[2] + D.W + 1)));
    return (
      (K.boundingBox = g),
      (K.boundingSphere = g.getBoundingSphere(new es())),
      (K.userData.res = n),
      (this.geos[i] = K),
      K
    );
  }
  build(s, n) {
    return (
      (this.mesh = new it(this.geometry('high'), this.mat)),
      (this.mesh.castShadow = !0),
      (this.mesh.frustumCulled = !0),
      s.add(this.mesh),
      n && (this.animate = xa(this.mesh, this.entries)),
      this.wave(0),
      this.mesh
    );
  }
  setTier(s) {
    const n = this.geometry(s);
    this.mesh.geometry !== n && ((this.mesh.geometry = n), this.wave(this.t || 0));
  }
  wave(s, n, i) {
    if (((this.t = s), this.animate)) return this.animate(s);
    const c = this.mesh.geometry,
      [p, S] = c.userData.res,
      l = (p + 1) * (S + 1),
      k = c.attributes.position.array,
      C = c.attributes.normal.array;
    let N = this.entries.length,
      W = 0;
    if (
      (this.entries.forEach((K, g) => {
        if (n && !n.intersectsBox(K.bounds) && !(i != null && i.intersectsBox(K.bounds))) return;
        ((N = Math.min(N, g)), (W = g + 1));
        const [D, _, H] = K.at,
          R = K.dir[0],
          L = K.dir[1],
          J = -L,
          o0 = R;
        for (let h = 0; h <= S; h++) {
          const P = h / S,
            Y = -P * K.H;
          let Z = 0;
          for (let B = 0; B <= p; B++) {
            const X = B / p,
              V =
                (Math.sin(s * 2.4 + K.seed - X * 4 + Y * 0.45) * 0.34 +
                  Math.sin(s * 3.9 + K.seed * 2 - X * 7 + Y * 0.9) * 0.1) *
                X *
                (0.6 + 0.4 * P) *
                K.amp,
              Q = (g * l + h * (p + 1) + B) * 3;
            ((k[Q] = D + R * X * K.W + J * V),
              (k[Q + 1] = _ + Y - X * K.droop),
              (k[Q + 2] = H + L * X * K.W + o0 * V));
            const s0 = B ? (V - Z) / (K.W / p) : 0;
            Z = V;
            let M0 = J - R * s0,
              p0 = o0 - L * s0;
            const d0 = Math.hypot(M0, p0) || 1;
            ((C[Q] = M0 / d0), (C[Q + 1] = 0), (C[Q + 2] = p0 / d0));
          }
        }
      }),
      !!W)
    )
      for (const K of [c.attributes.position, c.attributes.normal])
        (K.clearUpdateRanges(), K.addUpdateRange(N * l * 3, (W - N) * l * 3), (K.needsUpdate = !0));
  }
}
function Nr(r, s = {}) {
  return Je(yr(r, s));
}
function* yr(r, s = {}) {
  const n = new Co();
  ((n.name = 'world'), r.add(n));
  const i = H0(5150);
  let c = Fo.includes(s.tier) ? s.tier : 'high',
    p = s.time === 'night' ? 'night' : 'dusk';
  const S = [];
  function* l(t, e, o = !1) {
    if (!t.built[e]) {
      const f = yield* t.make(e);
      for (const d of f.children) (yield* Ea(d.geometry), yield);
      ((t.built[e] = f), (f.visible = !1), n.add(f));
    }
    if (!o) for (const f in t.built) t.built[f].visible = f === e;
  }
  function* k(t) {
    const e = { make: t, built: {} };
    (S.push(e), yield* l(e, c));
  }
  const C = [],
    N = [],
    W = (t, e, o, f) => N.push([t, e, o, f]),
    K = new Map(),
    g = new ke(),
    D = [],
    _ = [],
    H = [],
    R = new Map(),
    L = (t, e, o) => {
      (t > ct.minX - o &&
        t < ct.maxX + o &&
        e > ct.minZ - o &&
        e < ct.maxZ + o &&
        D.push({ x: t, z: e, r: o }),
        H.push({ x: t, z: e, r: o }));
    },
    J = (t, e, o) => H.push({ x: t, z: e, r: o }),
    o0 = (t, e, o) => !H.some((f) => Math.hypot(t - f.x, e - f.z) < f.r + o);
  ((dt.ash.length = 0), (dt.paths.length = 0), (dt.scuffs.length = 0));
  for (const [t, e, o] of No) (D.push({ x: t, z: e, r: o }), H.push({ x: t, z: e, r: o + 0.6 }));
  for (const t of re) J(t.x, t.z, t.r + 1);
  (J(z0.x, z0.z, z0.r + 1), J(lt.x, lt.z, lt.r + 0.5));
  for (let t = 9; t <= 13; t += 2) J(lt.x + t * Pt * 0.8, lt.z + t * Pt * 0.8, 2.2);
  for (const [t, e] of Object.values(se)) J(t, e, 1.2);
  for (const [t, e] of ro) J(t, e, no + 0.5);
  ae.forEach((t) => J(t.x, t.z, (t.heart ? Bo.r : Uo.r) + 1.6));
  const h = { vc: _t(16777215, { vertexColors: !0 }), plain: _t(16777215), dark: new Ot({ color: 1182730 }) },
    P = [
      [1.6, 18.6, 0.85],
      [20.2, 2.4, 0.8],
      [-20, -2.6, 0.8],
      [-1.4, -21.6, 0.75],
    ];
  for (const [t, e, o] of P) dt.ash.push([t, e, 0.95 * o]);
  (dt.paths.push(
    {
      pts: [
        [3.6, 3.6],
        [1.6, 7.5],
        [0, 11],
      ],
      w: 2,
    },
    {
      pts: [
        [0, 11],
        [-2.2, 14],
        [-1.5, 18.6],
      ],
      w: 1.4,
    },
    {
      pts: [
        [5.4, 0.4],
        [8.5, 0],
        [11, 0],
      ],
      w: 1.6,
    },
    {
      pts: [
        [-5.4, -0.4],
        [-8.5, 0],
        [-11, 0],
      ],
      w: 1.6,
    },
    {
      pts: [
        [0.4, -5.4],
        [0, -8.5],
        [0, -11],
      ],
      w: 1.6,
    },
    {
      pts: [
        [11.5, 0],
        [17, 1.5],
        [21.5, 2.5],
        [24, 2],
      ],
      w: 1.2,
    },
    {
      pts: [
        [-11.5, 0],
        [-17, -1.5],
        [-21.5, -2.5],
        [-24, -2],
      ],
      w: 1.2,
    },
    {
      pts: [
        [0, -11.5],
        [-1, -17],
        [-1.4, -21.6],
        [3, -22.5],
      ],
      w: 1.2,
    },
    {
      pts: [
        [0, 11],
        [6, 15],
        [10, 19.5],
      ],
      w: 1,
    },
    {
      pts: [
        [-17.5, 17.5],
        [-10, 18.5],
        [-1.5, 18.6],
      ],
      w: 1,
    },
    {
      pts: [
        [17.5, -17.5],
        [10, -21],
        [3, -22.5],
      ],
      w: 1,
    },
  ),
    dt.scuffs.push(
      [0, 11, 3.2],
      [11.5, 0, 2.6],
      [-11.5, 0, 2.6],
      [0, -11.5, 2.6],
      [24, 2.5, 4],
      [-24, -2.5, 4],
      [3, -22.5, 2.6],
    ),
    yield);
  const Y = typeof navigator < 'u' && navigator.deviceMemory && navigator.deviceMemory <= 2 ? 1024 : 2048,
    Z = Math.max(2048, Math.min(4096, +s.groundPx || 2048)),
    B = { low: Y, full: 2048, fine: Z },
    X = {},
    V = (t) => (t === 'low' ? 'low' : t === 'high' && Z > 2048 ? 'fine' : 'full');
  X[V(c)] = yield* Vn(Dt, B[V(c)]);
  let Q = !1,
    s0 = !1;
  const M0 = new WeakSet();
  function p0(t) {
    !s0 ||
      !t ||
      !t.image ||
      !t.image.getContext ||
      M0.has(t) ||
      (xr(t.image, [...N, ...gn, ...g.contacts], Dt), (t.needsUpdate = !0), M0.add(t));
  }
  function d0(t) {
    return Je(g0(t));
  }
  function* g0(t) {
    const e = V(t);
    let o = X[e];
    if (!o) {
      const f = X.fine || X.full;
      if (e === 'low' && f && f.image && f.image.width) {
        const d = Nt(Y, Y);
        (d.getContext('2d').drawImage(f.image, 0, 0, Y, Y), (o = te(d, !1)), M0.has(f) && M0.add(o));
      } else o = yield* Vn(Dt, B[e]);
      X[e] = o;
    }
    return (e === 'low' && !Q && s0 && (Mr(o.image, N, Dt), (o.needsUpdate = !0), (Q = !0)), p0(o), o);
  }
  const I0 = new it(new ge(Dt, Dt), _t(16777215, { map: X[V(c)], role: 'ground' }));
  ((I0.rotation.x = -Math.PI / 2),
    (I0.receiveShadow = !0),
    (I0.name = 'ground'),
    (I0.renderOrder = 0.5),
    n.add(I0));
  const U0 = Nt(1024, 1024);
  Ma(U0.getContext('2d'), U0.width);
  const P0 = new it(new Jt(wa, 160), _t(16777215, { map: te(U0, !1), role: 'ground' }));
  ((P0.name = 'caravan-compass'),
    P0.position.set(z0.x, 0.006, z0.z),
    (P0.rotation.x = -Math.PI / 2),
    (P0.receiveShadow = !0),
    (P0.renderOrder = 0.45),
    n.add(P0));
  const Y0 = new it(new ge(700, 700), _t(new k0().setRGB(...Qe.map((t) => t / 255), Jn), { role: 'ground' })),
    Xt = Y0.material.color.clone(),
    xt = [1.15, 1.18, 1.15];
  ((Y0.renderOrder = 0.6), (Y0.rotation.x = -Math.PI / 2), (Y0.position.y = -0.3), n.add(Y0));
  const F0 = I0.material,
    st = Y0.material;
  if (s.chibiPhone) for (const t of [F0, st, P0.material]) t.defines.FIN_PAVING = 1;
  const $0 = s.renderer && !N0 ? new nr(s.renderer, r) : null,
    At = $0 && $0.surface(null),
    _0 = $0 && $0.surface(null, st.color);
  let L0 = !!s.direct,
    bt = !1;
  function io() {
    ((bt = !!$0 && L0 && c === 'low' && $0.light()),
      bt
        ? (At.setSource(d0('low')), (I0.material = At.material), (Y0.material = _0.material), $0.bake())
        : ((I0.material = F0), (Y0.material = st), (F0.map = d0(c))));
  }
  yield;
  const co = (t, e, o, f, d = 12, x = 9) => {
      const u = [
          [0, 0],
          [0.5, 0.12],
          [0.6, 0.38],
          [0.48, 0.75],
          [0.24, 1.15],
          [0, 1.5],
        ],
        a = (T) => {
          for (let I = 1; I < u.length; I++)
            if (T <= u[I][1]) {
              const A = (T - u[I - 1][1]) / (u[I][1] - u[I - 1][1]);
              return m0(u[I - 1][0], u[I][0], A * A * (3 - 2 * A));
            }
          return 0;
        },
        M = [],
        w = [];
      for (let T = 0; T < x; T++) {
        const I = T / x,
          A = 1.5 * I;
        for (let G = 0; G < d; G++) {
          const U = (G / d) * c0,
            q = Math.cos(t * (U + e * I)),
            t0 = a(A) * (1 + o * q);
          M.push(Math.sin(U) * t0, A * (1 + f * Math.max(0, q) * I * I), Math.cos(U) * t0);
        }
      }
      const y = M.length / 3;
      M.push(0, 1.5 * (1 + f * 0.35), 0);
      for (let T = 0; T + 1 < x; T++)
        for (let I = 0; I < d; I++) {
          const A = T * d + I,
            G = T * d + ((I + 1) % d);
          w.push(A, G + d, G, A, A + d, G + d);
        }
      for (let T = 0; T < d; T++) w.push((x - 1) * d + T, y, (x - 1) * d + ((T + 1) % d));
      const v = new pt();
      return (v.setAttribute('position', new q0(M, 3)), v.setIndex(w), v.computeBoundingSphere(), v);
    },
    lo = Object.fromEntries(
      Object.entries({ high: [12, 6, 10, 5, 8, 4], mid: [10, 5, 8, 4, 6, 3], low: [8, 3, 6, 3, 6, 3] }).map(
        ([t, e]) => [
          t,
          [
            co(4, 1.9, 0.17, 0.24, e[0], e[1]),
            co(3, -2.4, 0.15, 0.2, e[2], e[3]),
            co(2, 1.4, 0.08, 0.08, e[4], e[5]),
          ],
        ],
      ),
    );
  lo.high[0];
  const qo = (t) => new Ot({ color: t, transparent: !0, blending: Ao, depthWrite: !1 }),
    Pe = {
      outer: qo(new k0(0.75, 0.2, 0.03)),
      mid: qo(new k0(1, 0.42, 0.06)),
      core: new Ot({ color: new k0(2.4, 1.45, 0.45) }),
    },
    fo = [[], [], []];
  function ce(t, e, o, f, d, x, u, a = null, M = null, w = null) {
    const y = { x: e, y: o, z: f, sx: d, ph: x, spin: u, grp: a, flare: M, tint: w };
    return (fo[t].push(y), y);
  }
  function Yo(t, e, o, f, d = null, x = null) {
    [
      [1, 0],
      [0.72, 1],
      [0.42, 2],
    ].forEach(([u, a]) => ce(a, t, e, o, u * f, i() * 10, 0.6 + i(), null, x, d ? d[a] : null));
  }
  const ms = (() => {
      const t = Nt(128, 128),
        e = t.getContext('2d'),
        o = e.createRadialGradient(64, 64, 0, 64, 64, 64);
      return (
        o.addColorStop(0, 'rgba(255,255,255,1)'),
        o.addColorStop(0.35, 'rgba(255,255,255,0.45)'),
        o.addColorStop(1, 'rgba(255,255,255,0)'),
        (e.fillStyle = o),
        e.fillRect(0, 0, 128, 128),
        te(t, !1)
      );
    })(),
    uo = [],
    le = (t, e, o, f = [1, 0.5, 0.16]) =>
      uo.push({ g: new ge(o * 2, o * 2), m: a0([t, 0.05, e], [-Math.PI / 2, 0, 0]), c: new k0(...f) }),
    Ko = new Ot({
      map: ms,
      vertexColors: !0,
      transparent: !0,
      blending: Ao,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    Te = new Ot({ color: new k0(1.6, 0.9, 0.4) }),
    i0 = (t, e, o, f = {}) => g.add(t, h.vc, { pos: o, color: e, ...f }),
    C0 = (t, e, o, f, d = {}) =>
      g.add(V0(o, d.r1 ?? o, d.seg ?? 5), h.vc, {
        matrix: j0(t, e),
        color: f,
        outline: d.outline ?? (o > 0.06 ? x0 : !1),
        cast: d.cast,
        min: d.min,
        parent: d.parent,
      }),
    Vo = (t, e, o = 0, f = 0) => a0([t, f, e], [0, o, 0]),
    Ie = (t, e) => Math.atan2(t, e),
    fe = (t, e = 8, o = 6) => new X0(t, e, o),
    Qo = [533, 192, 78, 96],
    Ce = Qo.map((t) => He(t, 'ochre', 'low')),
    ho = new Map(),
    gs = [0, 1.36, 1.3];
  function xs(t, e, o, f = !1) {
    const d = [t, e, o, f].join();
    if (ho.has(d)) return ho.get(d);
    const x = f === 'mid' ? 0.6 : f ? 0.34 : 0.74,
      u = (n0) => Math.max(f === !0 ? 3 : 4, Math.round(n0 * x)),
      a = f === 'mid' ? 0.4 : f ? 0.9 : 0.3,
      M = f === !0 ? Zn : Wn,
      w = f === !0 ? Hn : jn,
      y = new k0(t).getHSL({}).l > 0.55,
      v = new k0(t),
      T = A0(t, 0.01, 0.04, -0.07),
      I = A0(t, -0.01, -0.08, y ? 0.03 : 0.07),
      A = y ? 9076856 : A0(t, 0, -0.15, -0.16),
      G = y ? 9340798 : e,
      U = A0(G, 0, 0, 0.08),
      q = (n0, r0) => {
        const h0 = Math.sin(r0);
        return h0 > 0 ? Z0.set(t).lerp(nt(T), h0 * 0.6) : Z0.set(t).lerp(nt(I), -h0 * 0.8);
      },
      t0 = [],
      $ = [],
      j = (n0, r0) => t0.push({ g: n0, m: r0 || new ut() }),
      O = (n0, r0) => {
        f || $.push({ g: n0, m: r0 || new ut() });
      };
    if (
      (j(
        M(
          [
            [0, 1.04, -0.6],
            [0, 1, -0.15],
            [0, 1, 0.25],
            [0, 0.97, 0.56],
          ],
          [
            [0, 0.27, 0.29],
            [0.15, 0.33, 0.34],
            [0.5, 0.34, 0.37],
            [0.8, 0.31, 0.36],
            [1, 0.25, 0.29],
          ],
          { seg: u(12), res: a, capK: 0.85, col: q },
        ),
      ),
      j(
        M(
          [
            [0, 1.06, 0.3],
            [0, 1.36, 0.66],
            [0, 1.62, 0.9],
          ],
          [
            [0, 0.2, 0.27],
            [0.5, 0.15, 0.21],
            [1, 0.12, 0.15],
          ],
          { seg: u(10), res: a, caps: ['none', 'round'], col: q },
        ),
      ),
      j(
        M(
          [
            [0, 1.7, 0.92],
            [0, 1.56, 1.12],
            [0, 1.38, 1.3],
          ],
          [
            [0, 0.12, 0.14],
            [0.45, 0.1, 0.12],
            [0.75, 0.09, 0.1],
            [1, 0.1, 0.1],
          ],
          {
            seg: u(10),
            res: a,
            caps: ['round', 'round'],
            col: (n0) => Z0.set(t).lerp(nt(A), D0(0.62, 0.92, n0)),
          },
        ),
      ),
      j(
        M(
          [
            [0, 1.56, 0.96],
            [0, 1.5, 1.06],
          ],
          [
            [0, 0.11, 0.12],
            [1, 0.08, 0.08],
          ],
          { seg: u(8), col: t },
        ),
      ),
      !f)
    )
      for (const n0 of [-1, 1])
        (O(
          M(
            [
              [n0 * 0.05, 1.37, 1.38],
              [n0 * 0.055, 1.38, 1.4],
            ],
            0.02,
            { seg: 4, col: 2365974 },
          ),
        ),
          O(
            M(
              [
                [n0 * 0.105, 1.64, 1.04],
                [n0 * 0.115, 1.64, 1.06],
              ],
              [[0, 0.03, 0.026]],
              { seg: 5, up: [0, 1, 0], col: 1708560 },
            ),
          ),
          O(
            M(
              [
                [n0 * 0.128, 1.652, 1.06],
                [n0 * 0.13, 1.652, 1.062],
              ],
              0.0075,
              { seg: 3, capN: 1, col: 16051420 },
            ),
          ));
    for (const n0 of [-1, 1])
      j(
        M(
          [
            [n0 * 0.07, 1.74, 0.9],
            [n0 * 0.09, 1.86, 0.93],
            [n0 * 0.1, 1.96, 0.95],
          ],
          [
            [0, 0.04, 0.022],
            [0.55, 0.035, 0.018],
            [1, 0, 0],
          ],
          {
            seg: u(6),
            up: [0, 0, 1],
            caps: ['round', 'none'],
            col: (r0, h0) => (Math.cos(h0) * n0 < -0.3 && r0 > 0.2 ? A0(t, 0, 0, -0.18) : t),
          },
        ),
      );
    const E = (n0, r0, h0) => {
      const O0 = h0
          ? [
              [n0, 1.02, r0],
              [n0, 0.72, r0 + 0.1],
              [n0, 0.44, r0 - 0.08],
              [n0, 0.16, r0 - 0.02],
              [n0, 0.07, r0 + 0.02],
            ]
          : [
              [n0, 0.95, r0],
              [n0, 0.7, r0 - 0.02],
              [n0, 0.42, r0 + 0.01],
              [n0, 0.16, r0 + 0.02],
              [n0, 0.07, r0 + 0.05],
            ],
        ot = h0
          ? [
              [0, 0.13, 0.16],
              [0.25, 0.1, 0.12],
              [0.5, 0.06, 0.075],
              [0.62, 0.048, 0.055],
              [0.82, 0.058, 0.062],
              [1, 0.05, 0.052],
            ]
          : [
              [0, 0.11, 0.13],
              [0.3, 0.075, 0.085],
              [0.55, 0.062, 0.068],
              [0.68, 0.046, 0.052],
              [0.84, 0.056, 0.06],
              [1, 0.05, 0.052],
            ],
        W0 = !y && Math.abs(n0 * 7 + r0 * 3) % 1 > 0.55 && !f;
      j(
        M(O0, ot, {
          seg: u(7),
          res: a,
          up: [0, 0, 1],
          caps: ['none', 'flat'],
          col: (T0) => (W0 && T0 > 0.7 ? 15261904 : T0 > 0.6 ? Z0.set(t).lerp(nt(T), 0.5) : v),
        }),
      );
      const R0 = w(
        [
          [0.068, 0],
          [0.066, 0.02],
          [0.054, 0.085],
          [0, 0.09],
        ],
        u(7),
        2892316,
      );
      j(R0, a0([O0[4][0], 0, O0[4][2]]));
    };
    (E(-0.15, 0.4, !1), E(0.15, 0.4, !1), E(-0.15, -0.44, !0), E(0.15, -0.44, !0));
    const b = [
      [0, 1.73, 0.86],
      [0, 1.6, 0.74],
      [0, 1.43, 0.57],
      [0, 1.25, 0.4],
      [0, 1.16, 0.28],
    ];
    j(
      St(
        M(
          b,
          [
            [0, 0.04, 0.05],
            [0.5, 0.05, 0.06],
            [1, 0.035, 0.04],
          ],
          { seg: u(6), res: a, up: [0, 0.6, -0.8], col: G },
        ),
        0.25,
      ),
    );
    const z = f ? 4 : 7;
    for (let n0 = 0; n0 < z; n0++) {
      const r0 = (n0 + 0.5) / z,
        h0 = r0 * (b.length - 1),
        O0 = b[Math.floor(h0)],
        ot = b[Math.min(b.length - 1, Math.floor(h0) + 1)],
        W0 = h0 - Math.floor(h0),
        R0 = [m0(O0[0], ot[0], W0), m0(O0[1], ot[1], W0) + 0.02, m0(O0[2], ot[2], W0)],
        T0 = n0 % 2 ? 1 : -1;
      O(
        St(
          M(
            [
              R0,
              [R0[0] + T0 * 0.07, R0[1] - 0.06, R0[2] - 0.04],
              [R0[0] + T0 * 0.12, R0[1] - 0.2, R0[2] - 0.03],
            ],
            [
              [0, 0.045, 0.03],
              [0.6, 0.032, 0.02],
              [1, 0, 0],
            ],
            { seg: 4, res: a, caps: ['round', 'none'], up: [0, 0, 1], col: (vt) => (vt > 0.5 ? U : G) },
          ),
          0.25,
        ),
      );
    }
    if (
      (O(
        St(
          M(
            [
              [0, 1.78, 0.9],
              [0.02, 1.76, 0.98],
              [0.03, 1.68, 1.03],
            ],
            [
              [0, 0.04, 0.03],
              [1, 0, 0],
            ],
            { seg: 4, caps: ['round', 'none'], col: G },
          ),
          0.16,
        ),
      ),
      j(
        St(
          M(
            [
              [0, 1.02, -0.68],
              [0, 0.95, -0.82],
              [0, 0.66, -0.9],
              [0, 0.32, -0.86],
            ],
            [
              [0, 0.06, 0.06],
              [0.25, 0.09, 0.08],
              [0.7, 0.085, 0.06],
              [1, 0, 0],
            ],
            { seg: u(7), res: a, caps: ['round', 'none'], up: [0, 0, -1], col: (n0) => (n0 > 0.6 ? U : G) },
          ),
          0.7,
          0.9,
          0.1,
        ),
      ),
      !f)
    )
      for (const n0 of [-1, 1])
        O(
          St(
            M(
              [
                [0, 0.92, -0.8],
                [n0 * 0.06, 0.66, -0.9],
                [n0 * 0.08, 0.38, -0.84],
              ],
              [
                [0, 0.04, 0.035],
                [1, 0, 0],
              ],
              { seg: 4, caps: ['round', 'none'], col: U },
            ),
            0.6,
          ),
        );
    const F = 3810326,
      e0 = 12095562;
    O(
      M(
        [
          [0, 1.49, 1.22],
          [0.105, 1.43, 1.22],
          [0, 1.31, 1.25],
          [-0.105, 1.43, 1.22],
          [0, 1.49, 1.22],
        ],
        0.017,
        { seg: 4, res: 0.22, caps: ['none', 'none'], col: F },
      ),
    );
    for (const n0 of [-1, 1])
      O(
        M(
          [
            [n0 * 0.1, 1.44, 1.2],
            [n0 * 0.125, 1.6, 1.02],
            [n0 * 0.1, 1.76, 0.86],
            [0, 1.79, 0.84],
          ],
          0.015,
          { seg: 4, res: 0.22, caps: ['none', 'none'], col: F },
        ),
      );
    if (o !== null) {
      const W0 = A0(o, 0.04, -0.1, 0.22);
      (j(
        xe(
          Ae(0.99, 0.36, 0.39, -0.24, 0.3, 1.15, 0.035, u(10), 3, (T0, vt) =>
            Math.abs(T0) > 0.98 || vt < -0.24 + 0.05 || vt > 0.3 - 0.05 ? W0 : o,
          ),
          0.7,
          0.3,
        ),
      ),
        j(
          we(
            Ae(0.99, 0.36 + 0.035, 0.39 + 0.03, -0.12, 0.2, 0.62, 0.05, u(8), 2, () => m.leather),
            0.9,
            0.2,
          ),
        ));
      const R0 = 9316894;
      for (const [T0, vt, Pn] of [
        [0.21, 0.17, 0.7],
        [-0.13, 0.11, 0.62],
      ]) {
        const Tn = [];
        for (let kt = -2; kt <= 2; kt++) {
          const Ft = (kt / 2) * Pn;
          Tn.push([
            Math.sin(Ft) * (0.36 + 0.07),
            0.99 + Math.cos(Ft) * (0.39 + 0.06) + vt * (1 - Math.abs(kt / 2)) * 0.9,
            T0,
          ]);
        }
        if (
          (j(
            M(
              Tn,
              [
                [0, 0.03, 0.04],
                [0.5, 0.04, 0.05],
                [1, 0.03, 0.04],
              ],
              { seg: u(5), res: 0.22, up: [0, 0, 1], col: R0 },
            ),
          ),
          !f)
        )
          for (const kt of [-1, 1]) {
            const Ft = kt * Pn * 0.45;
            O(
              M(
                [
                  [
                    Math.sin(Ft) * (0.36 + 0.11),
                    0.99 + Math.cos(Ft) * (0.39 + 0.1) + vt * (1 - Math.abs(kt) * 0.45) * 0.9,
                    T0 + (T0 > 0 ? 0.035 : -0.035),
                  ],
                  [
                    Math.sin(Ft) * (0.36 + 0.115),
                    0.99 + Math.cos(Ft) * (0.39 + 0.105) + vt * (1 - Math.abs(kt) * 0.45) * 0.9,
                    T0 + (T0 > 0 ? 0.04 : -0.04),
                  ],
                ],
                0.018,
                { seg: 4, capN: 1, col: e0 },
              ),
            );
          }
      }
      O(
        M(
          [
            [-0.37, 1.02, 0.12],
            [-0.33, 0.72, 0.14],
            [0, 0.6, 0.15],
            [0.33, 0.72, 0.14],
            [0.37, 1.02, 0.12],
          ],
          [[0, 0.012, 0.035]],
          { seg: 4, res: 0.22, up: [0, 0, 1], caps: ['none', 'none'], col: F },
        ),
      );
      for (const T0 of [-1, 1])
        (O(
          M(
            [
              [T0 * 0.4, 1.2, 0.05],
              [T0 * 0.42, 0.95, 0.06],
              [T0 * 0.4, 0.74, 0.07],
            ],
            [[0, 0.01, 0.025]],
            { seg: 4, res: 0.22, up: [0, 0, 1], caps: ['none', 'none'], col: F },
          ),
        ),
          f || O($t(0.055, 0.012, 7236196, 3, 8), a0([T0 * 0.4, 0.68, 0.07], [0, Math.PI / 2, 0])));
    }
    const u0 = (n0, r0, h0, O0, ot) => m0(0.86, 1.03, ot * 0.5 + 0.5) * m0(0.8, 1, D0(0, 0.5, r0)),
      v0 = { main: Kt(t0, u0), det: $.length ? Kt($, u0) : null };
    return (ho.set(d, v0), v0);
  }
  const po = new Map(),
    Ms = [0, 1.72, 1.66];
  function ws(t, e, o = !1) {
    const f = [t, e, o].join();
    if (po.has(f)) return po.get(f);
    const d = o === 'mid' ? 0.6 : o ? 0.34 : 0.74,
      x = (E) => Math.max(o === !0 ? 3 : 4, Math.round(E * d)),
      u = o === 'mid' ? 0.4 : o ? 0.9 : 0.3,
      a = o === !0 ? Zn : Wn,
      M = o === !0 ? Hn : jn,
      w = A0(t, 0, 0.06, -0.14),
      y = A0(t, 0, 0.02, -0.05),
      v = A0(t, 0, -0.06, 0.06),
      T = A0(t, 0, 0.02, -0.06),
      I = (E, b) => {
        const z = Math.sin(b);
        return z > 0 ? Z0.set(t).lerp(nt(T), z * 0.5) : Z0.set(t).lerp(nt(v), -z * 0.8);
      },
      A = [],
      G = [],
      U = (E, b) => A.push({ g: E, m: b || new ut() }),
      q = (E, b) => {
        o || G.push({ g: E, m: new ut() });
      };
    U(
      a(
        [
          [0, 1.3, -0.72],
          [0, 1.25, -0.15],
          [0, 1.24, 0.3],
          [0, 1.16, 0.62],
        ],
        [
          [0, 0.28, 0.3],
          [0.2, 0.34, 0.38],
          [0.55, 0.37, 0.42],
          [0.85, 0.33, 0.4],
          [1, 0.27, 0.33],
        ],
        { seg: x(12), res: u, capK: 0.8, col: I },
      ),
    );
    for (const [E, b, z] of [
      [-0.36, 0.5, -0.12],
      [0.28, 0.46, 0.1],
    ]) {
      const F = Na(
        M(
          [
            [0.3, -0.05],
            [0.29, 0.1],
            [0.24, 0.26],
            [0.16, 0.38],
            [0.08, 0.45],
            [0, 0.47],
          ].map(([e0, u0]) => [e0, (u0 * b) / 0.47]),
          x(10),
          (e0) => (e0 > 0.55 ? w : e0 > 0.35 ? y : t),
        ),
        0.35,
        0.25,
      );
      U(F, a0([0, 1.56, E], [z, 0, 0], [1, 1, 1.15]));
    }
    U(
      a(
        [
          [0, 1.3, 0.5],
          [0, 1.08, 0.92],
          [0, 1.4, 1.26],
          [0, 1.82, 1.32],
        ],
        [
          [0, 0.2, 0.26],
          [0.35, 0.14, 0.17],
          [0.7, 0.11, 0.13],
          [1, 0.1, 0.11],
        ],
        { seg: x(9), res: u, caps: ['none', 'round'], col: t },
      ),
    );
    for (let E = 0; E < (o ? 3 : 6); E++) {
      const b = E / 5,
        z = [0, m0(1, 1.32, b) - 0.02, m0(0.8, 1.24, b)],
        F = E % 2 ? 0.05 : -0.05;
      q(
        St(
          a(
            [z, [z[0] + F, z[1] - 0.15, z[2] - 0.02], [z[0] + F * 1.4, z[1] - 0.28, z[2] - 0.03]],
            [
              [0, 0.07, 0.06],
              [1, 0, 0],
            ],
            { seg: 5, res: u, caps: ['round', 'none'], col: (e0) => (e0 > 0.5 ? y : w) },
          ),
          0.32,
        ),
      );
    }
    if (
      (U(
        a(
          [
            [0, 1.9, 1.24],
            [0, 1.88, 1.42],
            [0, 1.78, 1.62],
          ],
          [
            [0, 0.11, 0.12],
            [0.5, 0.085, 0.095],
            [1, 0.08, 0.085],
          ],
          { seg: x(9), res: u, col: (E) => Z0.set(t).lerp(nt(v), D0(0.6, 1, E) * 0.6) },
        ),
      ),
      U(
        a(
          [
            [0, 1.72, 1.56],
            [0, 1.69, 1.66],
          ],
          [[0, 0.06, 0.04]],
          { seg: 6, col: v },
        ),
      ),
      !o)
    )
      for (const E of [-1, 1])
        (q(
          a(
            [
              [E * 0.09, 1.93, 1.36],
              [E * 0.1, 1.93, 1.38],
            ],
            [[0, 0.028, 0.024]],
            { seg: 5, col: 1708560 },
          ),
        ),
          q(
            a(
              [
                [E * 0.112, 1.94, 1.385],
                [E * 0.114, 1.94, 1.387],
              ],
              0.007,
              { seg: 3, capN: 1, col: 16051420 },
            ),
          ),
          q(
            a(
              [
                [E * 0.06, 1.8, 1.65],
                [E * 0.065, 1.8, 1.67],
              ],
              0.014,
              { seg: 4, col: 2760216 },
            ),
          ));
    for (const E of [-1, 1])
      U(
        a(
          [
            [E * 0.08, 1.98, 1.22],
            [E * 0.13, 2.04, 1.2],
          ],
          [
            [0, 0.035, 0.025],
            [1, 0.02, 0.012],
          ],
          { seg: 5, up: [0, 0, 1], col: w },
        ),
      );
    q(
      a(
        [
          [0, 2, 1.2],
          [0, 2.03, 1.3],
        ],
        [
          [0, 0.06, 0.04],
          [1, 0.02, 0.02],
        ],
        { seg: 5, col: w },
      ),
    );
    const t0 = (E, b, z) => {
      const F = z
        ? [
            [E, 1.2, b],
            [E, 0.84, b + 0.12],
            [E, 0.5, b - 0.1],
            [E, 0.14, b - 0.02],
            [E, 0.07, b + 0.03],
          ]
        : [
            [E, 1.1, b],
            [E, 0.78, b - 0.02],
            [E, 0.48, b + 0.02],
            [E, 0.14, b + 0.03],
            [E, 0.07, b + 0.05],
          ];
      (U(
        a(
          F,
          z
            ? [
                [0, 0.15, 0.18],
                [0.25, 0.1, 0.13],
                [0.48, 0.065, 0.08],
                [0.62, 0.05, 0.055],
                [0.85, 0.055, 0.06],
                [1, 0.06, 0.06],
              ]
            : [
                [0, 0.12, 0.14],
                [0.3, 0.075, 0.085],
                [0.5, 0.068, 0.075],
                [0.62, 0.05, 0.055],
                [0.85, 0.052, 0.058],
                [1, 0.06, 0.06],
              ],
          {
            seg: x(7),
            res: u,
            up: [0, 0, 1],
            caps: ['none', 'flat'],
            col: (u0) => (u0 > 0.42 && u0 < 0.56 ? A0(t, 0, -0.1, -0.12) : t),
          },
        ),
      ),
        U(
          M(
            [
              [0, 0],
              [0.11, 0],
              [0.12, 0.03],
              [0.09, 0.07],
              [0.055, 0.09],
              [0, 0.09],
            ],
            x(8),
            A0(t, 0, -0.08, -0.15),
          ),
          a0([F[4][0], 0, F[4][2] + 0.03], null, [0.9, 1, 1.25]),
        ),
        z ||
          U(
            St(
              a(
                [
                  [E, 1.05, b],
                  [E * 1.05, 0.86, b + 0.02],
                  [E * 1.04, 0.74, b],
                ],
                [
                  [0, 0.15, 0.15],
                  [0.7, 0.12, 0.13],
                  [1, 0.08, 0.09],
                ],
                {
                  seg: x(7),
                  res: u,
                  up: [0, 0, 1],
                  caps: ['none', 'round'],
                  col: (u0) => (u0 > 0.6 ? y : w),
                },
              ),
              0.32,
              0.7,
              0.14,
            ),
          ));
    };
    (t0(-0.18, 0.46, !1),
      t0(0.18, 0.46, !1),
      t0(-0.18, -0.54, !0),
      t0(0.18, -0.54, !0),
      U(
        a(
          [
            [0, 1.3, -0.92],
            [0, 1.1, -1],
            [0, 0.82, -0.98],
          ],
          [
            [0, 0.04],
            [0.7, 0.03],
            [1, 0],
          ],
          { seg: 5, caps: ['round', 'none'], col: t },
        ),
      ),
      q(
        St(
          a(
            [
              [0, 0.92, -0.99],
              [0, 0.72, -0.98],
            ],
            [
              [0, 0.05, 0.045],
              [1, 0, 0],
            ],
            { seg: 5, caps: ['round', 'none'], col: w },
          ),
          0.22,
        ),
      ));
    const $ = 5909018;
    q(
      a(
        [
          [0, 1.85, 1.52],
          [0.09, 1.79, 1.52],
          [0, 1.72, 1.55],
          [-0.09, 1.79, 1.52],
          [0, 1.85, 1.52],
        ],
        0.014,
        { seg: 4, res: 0.22, caps: ['none', 'none'], col: $ },
      ),
    );
    for (const E of [-1, 1])
      q(
        a(
          [
            [E * 0.09, 1.8, 1.5],
            [E * 0.11, 1.92, 1.32],
            [0, 2, 1.2],
          ],
          0.013,
          { seg: 4, res: 0.22, caps: ['none', 'none'], col: $ },
        ),
      );
    if (e !== null) {
      const F = A0(e, 0.05, -0.1, 0.25);
      U(
        xe(
          Ae(1.24, 0.39, 0.44, -0.16, 0.12, 1.25, 0.03, x(10), 2, (e0, u0) => (Math.abs(e0) > 1.05 ? F : e)),
          0.7,
          0.3,
        ),
      );
      for (const e0 of [-1, 1])
        (U(
          y0(
            a(
              [
                [e0 * 0.36, 1.5, -0.42],
                [e0 * 0.42, 1.48, -0.02],
                [e0 * 0.36, 1.5, 0.36],
              ],
              [[0, 0.028, 0.035]],
              { seg: 5, res: 0.3, up: [0, 1, 0], col: K0(m.woodDark, 0.15) },
            ),
          ),
        ),
          U(
            Wt(0.82, 0.17, e0 > 0 ? m.felt : m.feltGrey, !0, e0 > 0 ? m.red : m.rope),
            a0([e0 * 0.5, 1.28, -0.02]),
          ),
          q(
            a(
              [
                [e0 * 0.36, 1.5, -0.25],
                [e0 * 0.6, 1.3, -0.25],
                [e0 * 0.5, 1.1, -0.25],
              ],
              0.012,
              { seg: 4, res: 0.22, caps: ['none', 'none'], col: m.rope },
            ),
          ),
          q(
            a(
              [
                [e0 * 0.36, 1.5, 0.2],
                [e0 * 0.6, 1.3, 0.2],
                [e0 * 0.5, 1.1, 0.2],
              ],
              0.012,
              { seg: 4, res: 0.22, caps: ['none', 'none'], col: m.rope },
            ),
          ));
      if (!o)
        for (let e0 = 0; e0 < 5; e0++) {
          const u0 = -0.3 + e0 * 0.15;
          q(
            a(
              [
                [u0, 1.04, -0.17],
                [u0 * 1.02, 0.92, -0.18],
              ],
              [
                [0, 0.02],
                [1, 0.006],
              ],
              { seg: 4, col: e0 % 2 ? 14263872 : F },
            ),
          );
        }
    }
    const j = (E, b, z, F, e0) => m0(0.86, 1.03, e0 * 0.5 + 0.5) * m0(0.8, 1, D0(0, 0.5, b)),
      O = { main: Kt(A, j), det: G.length ? Kt(G, j) : null };
    return (po.set(f, O), O);
  }
  function $t(t, e, o, f = 5, d = 12, x = c0) {
    const u = new Q0(t, e, f, d, x),
      a = u.attributes.position.count,
      M = new k0(o),
      w = new Float32Array(a * 3);
    for (let y = 0; y < a; y++) ((w[y * 3] = M.r), (w[y * 3 + 1] = M.g), (w[y * 3 + 2] = M.b));
    return (u.setAttribute('color', new G0(w, 3)), u);
  }
  function Ae(t, e, o, f, d, x, u, a, M, w) {
    const y = [],
      v = [],
      T = [],
      I = [],
      A = (b, z, F) => [
        Math.sin(b) * (e + F),
        t + Math.cos(b) * (o + F) - (Math.abs(b) > 0.9 ? (Math.abs(b) - 0.9) * 0.04 : 0),
        z,
      ],
      G = (b, z) => {
        const F = y.length / 3;
        for (let e0 = 0; e0 <= M; e0++)
          for (let u0 = 0; u0 <= a; u0++) {
            const v0 = -x + (2 * x * u0) / a,
              n0 = m0(f, d, e0 / M),
              r0 = A(v0, n0, b);
            y.push(...r0);
            const h0 = ie(w(v0, n0));
            (v.push(h0.r, h0.g, h0.b), I.push((v0 * (e + o)) / 2, n0));
          }
        for (let e0 = 0; e0 < M; e0++)
          for (let u0 = 0; u0 < a; u0++) {
            const v0 = F + e0 * (a + 1) + u0,
              n0 = v0 + 1,
              r0 = v0 + a + 1,
              h0 = r0 + 1;
            z ? T.push(v0, n0, r0, n0, h0, r0) : T.push(v0, r0, n0, n0, r0, h0);
          }
        return F;
      },
      U = G(u, !1),
      q = G(0.005, !0),
      t0 = (b, z) => {
        for (let F = 0; F + 1 < b.length; F++) T.push(b[F], z[F], b[F + 1], b[F + 1], z[F], z[F + 1]);
      },
      $ = (b, z) => Array.from({ length: a + 1 }, (F, e0) => b + z * (a + 1) + e0),
      j = (b, z) => Array.from({ length: M + 1 }, (F, e0) => b + e0 * (a + 1) + z);
    (t0($(q, 0), $(U, 0)), t0($(U, M), $(q, M)), t0(j(U, 0), j(q, 0)), t0(j(q, a), j(U, a)));
    const O = new pt();
    (O.setAttribute('position', new q0(y, 3)),
      O.setAttribute('color', new q0(v, 3)),
      O.setAttribute('uv', new q0(I, 2)),
      O.setIndex(T));
    const E = O.toNonIndexed();
    return (E.computeVertexNormals(), E);
  }
  function bs(t, e, o = 1.55) {
    (g.add(
      y0(
        l0(
          [
            [0, -0.05, 0],
            [0.015, o * 0.5, 0.01],
            [0, o, 0],
          ],
          [
            [0, 0.085, 0.08],
            [0.5, 0.07, 0.068],
            [1, 0.06, 0.058],
          ],
          {
            seg: 7,
            res: 0.3,
            caps: ['none', 'round'],
            capK: 0.6,
            col: (d, x) => Z0.set(6177328).lerp(nt(4074014), 0.35 + 0.35 * Math.sin(x * 3 + d * 9)),
          },
        ),
      ),
      h.vc,
      { pos: [t, 0, e], outline: x0 },
    ),
      g.add(
        l0(
          [
            [0, o - 0.2, 0],
            [0, o - 0.08, 0],
          ],
          0.074,
          {
            seg: 7,
            caps: ['none', 'none'],
            col: (d) => (Math.floor(d * 6) % 2 ? m.rope : A0(m.rope, 0, 0, -0.06)),
          },
        ),
        h.vc,
        { pos: [t, 0, e], outline: !1, min: 'mid' },
      ));
  }
  function* ze(t, e, o, f, d, x, u = {}) {
    const a = Math.hypot(o - t, f - e),
      M = (o - t) / a,
      w = (f - e) / a,
      y = -w * d,
      v = M * d;
    for (const [A, G] of [
      [t, e],
      [o, f],
    ])
      bs(A, G);
    g.add(
      l0(
        [
          [t, 1.4, e],
          [m0(t, o, 0.5), 1.25, m0(e, f, 0.5)],
          [o, 1.4, f],
        ],
        0.022,
        { seg: 5, res: 0.3, caps: ['none', 'none'], col: m.rope },
      ),
      h.vc,
      { outline: !1, cast: !1 },
    );
    const T = x.length,
      I = { hi: new Map() };
    x.forEach((A, G) => {
      const U = (G + 0.5) / T,
        q = t + (o - t) * U + y * 1.25,
        t0 = e + (f - e) * U + v * 1.25,
        $ = Ie(-y, -v) + (i() - 0.5) * 0.35,
        j = u.cloth ? u.cloth[G % u.cloth.length] : null,
        O = A + '|' + j;
      I.hi.has(O) || I.hi.set(O, { coat: A, cloth: j, list: [] });
      const E = (0.95 + i() * 0.1) * (u.camel ? 0.93 : 1),
        b = u.camel ? Ms : gs;
      I.hi.get(O).list.push({ p: [q, 0, t0], r: [0, $, 0], s: E });
      const z = q + Math.sin($) * b[2] * E,
        F = b[1] * E,
        e0 = t0 + Math.cos($) * b[2] * E,
        u0 = q - y * 1.25,
        v0 = t0 - v * 1.25;
      (g.add(
        l0(
          [
            [z, F, e0],
            [m0(z, u0, 0.5), Math.min(F, 1.3) - 0.22, m0(e0, v0, 0.5)],
            [u0, 1.31, v0],
          ],
          0.014,
          { seg: 4, res: 0.15, caps: ['none', 'none'], col: m.rope },
        ),
        h.vc,
        { outline: !1, cast: !1, min: 'mid' },
      ),
        W(q, t0, 0.8, 1.4));
    });
    for (const { coat: A, cloth: G, list: U } of I.hi.values()) {
      const q = u.camel ? (O) => ws(wr[A] ?? A, G, O) : (O) => xs(A, m.hair, G, O),
        t0 = !!u.far,
        $ = q(t0 ? 'mid' : !1);
      yield;
      const j = q(t0 ? !0 : 'mid');
      (g.addInst($.main, h.vc, U, { outline: x0, only: 'high', cast: !1, hullGeo: t0 ? null : j.main }),
        $.det && g.addInst($.det, h.vc, U, { outline: null, cast: !1, only: 'high' }),
        g.addInst(j.main, h.vc, U, { outline: t0 ? null : x0, only: 'mid', cast: !1, hullGeo: q(!0).main }),
        g.addInst(q(!0).main, h.vc, U, { shadowOnly: !0, noTouch: !0 }),
        g.addLow(q(!0).main, U),
        yield);
    }
    for (let A = 0; A <= 2; A++) {
      const G = A / 2;
      L(t + (o - t) * G + y * 0.9, e + (f - e) * G + v * 0.9, Math.min(1.5, a / 4 + 0.4));
    }
  }
  const K0 =
      (t, e = 0.14, o = 31) =>
      (f, d, x, u, a) =>
        Z0.set(t).multiplyScalar(
          1 - e + e * (0.5 + 0.5 * Math.sin((x * 0.7 + u * 0.4 + a) * o + Math.sin(d * 3 + f * 5) * 1.5)),
        ),
    mo = new Map();
  function go(t, e = 0.62) {
    const o = t + '|' + e;
    if (mo.has(o)) return mo.get(o);
    const f = [],
      d = new Q0(e, 0.052, t ? 3 : 4, t ? 10 : 18),
      x = d.attributes.position,
      u = new Float32Array(x.count * 3);
    for (let v = 0; v < x.count; v++) {
      const T = Math.hypot(x.getX(v), x.getY(v)),
        I =
          T > e + 0.03
            ? nt(4867136)
            : Z0.set(m.wood).multiplyScalar(0.9 + 0.1 * Math.sin(Math.atan2(x.getY(v), x.getX(v)) * 14));
      ((u[v * 3] = I.r), (u[v * 3 + 1] = I.g), (u[v * 3 + 2] = I.b));
    }
    (d.setAttribute('color', new G0(u, 3)), f.push({ g: d, m: a0(null, [Math.PI / 2, 0, 0], [1, 1, 1.5]) }));
    const a = [],
      M = t ? 6 : 8;
    for (let v = 0; v < M; v++) {
      const T = (v / M) * c0;
      a.push({
        g: y0(
          l0(
            [
              [Math.cos(T) * 0.1, 0, Math.sin(T) * 0.1],
              [Math.cos(T) * (e - 0.02), 0, Math.sin(T) * (e - 0.02)],
            ],
            [
              [0, 0.03, 0.036],
              [1, 0.019, 0.024],
            ],
            { seg: t ? 3 : 5, steps: 1, caps: ['none', 'none'], col: K0(m.woodLight, 0.12) },
          ),
        ),
      });
    }
    (a.push({
      g: f0(
        [
          [0, -0.19],
          [0.06, -0.18],
          [0.075, -0.13],
          [0.125, 0],
          [0.075, 0.13],
          [0.06, 0.18],
          [0, 0.19],
        ],
        t ? 6 : 8,
        (v) => (v < 0.2 || v > 0.8 ? 4735550 : m.wood),
      ),
    }),
      t ||
        a.push({
          g: l0(
            [
              [0, 0.21, 0.03],
              [0, 0.21, -0.03],
            ],
            0.014,
            { seg: 4, col: 4735550 },
          ),
        }));
    const w = (v) =>
        Rt(
          v.map((T) => ({ ...T, m: (T.m || new ut()).clone().premultiply(a0(null, [0, 0, -Math.PI / 2])) })),
        ),
      y = { rim: w(f), det: w(a), all: w([...f, ...a]) };
    return (mo.set(o, y), y);
  }
  function Wt(t, e, o, f, d = m.red) {
    const x = t / 2,
      u = f === 'mid' ? 7 : f ? 5 : 10,
      a = A0(o, 0, 0, -0.1),
      M = f ? [] : [0.35, 0.62].flatMap((I) => [[e * I, -x]]),
      w = [
        [0, -x],
        ...M,
        [e * 0.84, -x],
        [e * 0.97, -x + 0.03],
        [e, -x + 0.08],
        [e, x - 0.08],
        [e * 0.97, x - 0.03],
        [e * 0.84, x],
        ...M.map(([I]) => [I, x]).reverse(),
        [0, x],
      ],
      y = w.map(([I, A], G) => (Math.abs(Math.abs(A) - x) < 1e-6 && I < e * 0.8 && I > 0 && G % 2 ? a : o)),
      T = [
        {
          g: Me(
            f0(w, u, (I) => y[Math.round(I * (w.length - 1))]),
            0.6,
            0.18,
          ),
          m: a0(null, [Math.PI / 2, 0, 0]),
        },
      ];
    for (const I of [-0.32, 0.32]) T.push({ g: $t(e + 0.004, 0.022, d, 4, u), m: a0([0, 0, I * t]) });
    return Rt(T);
  }
  const Le = Da({ lathe2: f0, sweep: l0, mat4: a0, mergeGeos: Rt, pat: tt, colTorus: $t }),
    xo = new Map();
  function Mt(t, e, o, f = {}) {
    const d = (x) => {
      const u = t + x;
      return (xo.has(u) || xo.set(u, Le[t](x)), xo.get(u));
    };
    g.add(d('high'), h.vc, {
      pos: e,
      rot: [0, o, 0],
      outline: !1,
      mid: () => d('mid'),
      lo: () => d('low'),
      ...f,
    });
  }
  const Mo = new Map();
  function Ee(t, e) {
    const o = t + '|' + e;
    if (Mo.has(o)) return Mo.get(o);
    const f = [],
      d = [],
      x = (A, G) => f.push({ g: A, m: G || new ut() }),
      u = 0.86,
      a = -0.15,
      M = e ? 4 : 6,
      w = (A, G, U, q, t0) => y0(b0(A, G, U, e ? 0 : q, t0)),
      y = e === 'mid' ? () => {} : e ? x : (A, G) => d.push({ g: A, m: G || new ut() });
    for (const A of [-1, 1]) {
      if (
        (e
          ? x(go(!0).all, a0([A * 0.8, 0.66, a]))
          : (x(go(e).rim, a0([A * 0.8, 0.66, a])), y(go(e).det, a0([A * 0.8, 0.66, a]))),
        x(
          y0(
            l0(
              [
                [A * 0.56, u - 0.02, -1.22],
                [A * 0.56, u - 0.02, 0.8],
                [A * 0.5, u - 0.2, 1.7],
                [A * 0.42, 0.1, 2.85],
              ],
              [
                [0, 0.05, 0.065],
                [0.8, 0.045, 0.055],
                [1, 0.035, 0.04],
              ],
              { seg: M, res: 0.7, up: [0, 1, 0], caps: ['flat', 'round'], col: K0(m.woodDark, 0.16) },
            ),
          ),
        ),
        x(w(0.04, 0.16, 2, 0.012, K0(m.wood)), a0([A * 0.6, u + 0.12, a - 0.08])),
        !e)
      )
        for (const G of [-1.12, -0.15, 0.82])
          y(w(0.05, 0.42, 0.05, 0.01, m.woodDark), a0([A * 0.6, u + 0.23, G]));
      x(
        y0(
          l0(
            [
              [A * 0.6, u + 0.43, -1.16],
              [A * 0.6, u + 0.43, 0.86],
            ],
            0.028,
            { seg: 5, steps: 2, caps: ['round', 'round'], col: K0(m.wood) },
          ),
        ),
      );
    }
    x(
      y0(
        l0(
          [
            [-0.84, 0.66, a],
            [0.84, 0.66, a],
          ],
          0.045,
          { seg: 6, steps: 2, caps: ['flat', 'flat'], col: m.woodDark },
        ),
      ),
    );
    for (const A of [-1, 1]) x(w(0.12, 0.18, 0.32, 0.015, m.woodDark), a0([A * 0.46, 0.75, a]));
    for (const A of [-1, 0.65]) x(w(1.22, 0.07, 0.1, 0.012, m.woodDark), a0([0, u - 0.06, A]));
    const v = e ? 3 : 5;
    for (let A = 0; A < v; A++)
      (e ? x : y)(
        w(1.1 / v - 0.012, 0.04, 2.12, 0.01, K0([9068608, 8016948, 9660998][A % 3], 0.12, 23)),
        a0([-0.55 + (A + 0.5) * (1.1 / v), u + 0.03, a - 0.06]),
      );
    if ((x(w(1.18, 0.2, 0.04, 0.012, K0(m.wood)), a0([0, u + 0.13, -1.18])), t === 'felt')) {
      const A = u + 0.06,
        G = 0.58,
        U = 0.66,
        q = -1.12,
        t0 = 0.62,
        $ = m.felt,
        j = m.red;
      if (!e)
        for (const E of [-1, -0.45, 0.1, 0.55]) {
          const b = [];
          for (let z = -4; z <= 4; z++) {
            const F = (z / 4) * 1.58;
            b.push([Math.sin(F) * (G - 0.02), A + Math.cos(F) * (U - 0.02), E]);
          }
          y(y0(l0(b, 0.022, { seg: 4, res: 0.35, caps: ['none', 'none'], col: m.woodDark })));
        }
      x(
        Me(
          Ae(A, G, U, q, t0, 1.6, 0.035, e ? 8 : 12, e ? 2 : 3, (E, b) =>
            b > t0 - 0.12 || b < q + 0.1 ? A0($, 0, 0, -0.06) : Math.abs(b - (q + t0) / 2) < 0.07 ? j : $,
          ),
          0.55,
          0.22,
        ),
      );
      const O = (E, b, z) => {
        const F = [];
        for (let r0 = 0; r0 <= 12; r0++) {
          const h0 = -1.58 + (r0 / 12) * 3.16;
          F.push([Math.sin(h0) * G, A + Math.cos(h0) * U, E]);
        }
        const e0 = new pt(),
          u0 = [],
          v0 = [],
          n0 = nt(b);
        for (let r0 = 0; r0 < 12; r0++) {
          const h0 = F[r0],
            O0 = F[r0 + 1],
            ot = [0, A - 0.02, E];
          z ? u0.push(...ot, ...O0, ...h0) : u0.push(...ot, ...h0, ...O0);
          for (let W0 = 0; W0 < 3; W0++) v0.push(n0.r, n0.g, n0.b);
        }
        return (
          e0.setAttribute('position', new q0(u0, 3)),
          e0.setAttribute('color', new q0(v0, 3)),
          e0.computeVertexNormals(),
          e0
        );
      };
      (x(O(q + 0.02, A0($, 0, 0, -0.08), !0)), x(O(t0 - 0.08, 2759958, !1)));
      {
        const E = [];
        for (let b = -5; b <= 5; b++) {
          const z = (b / 5) * 1.5;
          E.push([Math.sin(z) * (G + 0.05), A + Math.cos(z) * (U + 0.05), t0 - 0.04]);
        }
        x(l0(E, 0.055, { seg: M, res: 0.35, caps: ['round', 'round'], col: A0($, 0, 0, -0.03) }));
      }
      if (!e)
        for (const E of [-0.75, -0.2, 0.32]) {
          const b = [];
          for (let z = -4; z <= 4; z++) {
            const F = (z / 4) * 1.5;
            b.push([Math.sin(F) * (G + 0.04), A + Math.cos(F) * (U + 0.04), E]);
          }
          y(l0(b, 0.014, { seg: 4, res: 0.35, caps: ['none', 'none'], col: m.rope }));
        }
    } else if (t === 'goods') {
      if (
        (x(Wt(1.25, 0.27, m.feltGrey, e, m.rope), a0([0, u + 0.32, 0.25], [0, Math.PI / 2, 0])),
        x(Wt(1.2, 0.25, m.felt, e, m.red), a0([0.02, u + 0.3, -0.3], [0, Math.PI / 2 + 0.05, 0])),
        x(w(0.62, 0.42, 0.5, 0.03, K0(9062958, 0.1)), a0([0.18, u + 0.27, -0.88], [0, 0.18, 0])),
        !e)
      )
        for (const A of [-0.17, 0.17])
          y(
            b0(0.64, 0.44, 0.04, 0.008, 4077620),
            a0([0.18, u + 0.27, -0.88], [0, 0.18, 0]).multiply(a0([0, 0, A])),
          );
      if (
        (e !== !0 && x(Le.sack(11, 13872506, e || 'high'), a0([-0.28, u + 0.52, 0], [0.5, 0.4, 0.2], 0.95)),
        e !== !0 && x(Le.sack(12, 16770476, e || 'high'), a0([-0.3, u + 0.05, -0.85], [0, 1.2, 0], 0.9)),
        !e)
      )
        for (const A of [-0.05, 0.45])
          y(
            l0(
              [
                [-0.6, u + 0.42, A],
                [-0.3, u + 0.62, A + 0.02],
                [0.3, u + 0.62, A + 0.02],
                [0.6, u + 0.42, A],
              ],
              0.014,
              { seg: 4, res: 0.35, caps: ['none', 'none'], col: m.rope },
            ),
          );
    } else
      for (const [A, G, U] of [
        [-0.25, -0.6, 10521178],
        [0.25, -0.15, 9072198],
      ])
        x(
          f0(
            [
              [0, 0],
              [0.2, 0],
              [0.24, 0.05],
              [0.27, 0.26],
              [0.29, 0.3],
              [0.29, 0.3],
              [0.26, 0.3],
              [0, 0.29],
            ],
            e ? 7 : 11,
            (q, t0) =>
              q > 0.8 ? 6191678 : Math.floor((t0 * 4) / Math.PI + q * 6) % 2 ? U : A0(U, 0, 0, -0.07),
          ),
          a0([A, u + 0.05, G]),
        );
    const T = us(0.75, 0.84),
      I = { main: Kt(f, T), det: d.length ? Kt(d, T) : null };
    return (Mo.set(o, I), I);
  }
  function zt(t, e, o, f = 'felt', d = 0) {
    const x = [{ p: [t, 0, e], r: [d, o, 0] }],
      u = Ee(f, !1);
    (g.addInst(u.main, h.vc, x, { outline: x0, cast: !1, only: 'high' }),
      u.det && g.addInst(u.det, h.vc, x, { outline: null, cast: !1, only: 'high' }),
      g.addInst(Ee(f, 'mid').main, h.vc, x, { outline: x0, cast: !1, only: 'mid' }),
      g.addInst(Ee(f, !0).main, h.vc, x, { shadowOnly: !0 }),
      g.addLow(Ee(f, !0).main, x),
      L(t, e, 1.15),
      W(t, e, 1.1, 1.2));
  }
  function ue(t, e, o, f = 3) {
    const d = Vo(t, e, o);
    for (let x = 0; x < f; x++) {
      const u = x < 2 ? 0.26 : 0.68,
        a = x < 2 ? (x - 0.5) * 0.56 : 0,
        M = [m.felt, m.feltGrey, m.feltShade][x % 3],
        w = a0([a, u - 0.01, 0], [0, x === 2 ? 0.08 : 0, 0]).premultiply(d);
      g.add(Wt(1.5, 0.27, M, !1, x === 1 ? m.rope : m.red), h.vc, {
        matrix: w,
        mid: () => Wt(1.5, 0.27, M, 'mid', x === 1 ? m.rope : m.red),
        lo: () => Wt(1.5, 0.27, M, !0),
      });
    }
    f >= 3 &&
      g.add(
        l0(
          [
            [-0.62, 0.02, 0.15],
            [-0.58, 0.5, 0.15],
            [-0.22, 0.95, 0.15],
            [0.22, 0.95, 0.15],
            [0.58, 0.5, 0.15],
            [0.62, 0.02, 0.15],
          ],
          0.016,
          { seg: 4, res: 0.1, caps: ['none', 'none'], col: m.rope },
        ),
        h.vc,
        { parent: d, outline: !1, cast: !1, min: 'mid' },
      );
  }
  const ys = [15848346, 14658160, 16772035];
  function Ge(t, e, o = 3) {
    const f = [];
    for (let d = 0; d < o; ++d) {
      const x = (d / o) * c0 + i();
      f.push({ dx: Math.cos(x) * 0.4, dz: Math.sin(x) * 0.4, yaw: i() - 0.5 });
    }
    (f.sort((d, x) => d.dz - x.dz),
      o === 3 && Mt('blanket', [t, 0, e], -0.17, { cast: !1 }),
      f.forEach(({ dx: d, dz: x, yaw: u }, a) => {
        const M = a === 2,
          w = (y) => Le.sack(300 + a + Math.round(t * 7), ys[a], y, M);
        g.add(w('high'), h.vc, {
          pos: [t + d, o === 3 ? 0.025 : 0, e + x],
          rot: [0, u, 0],
          scale: [1.02, a === 0 ? 1.15 : 0.97, 1],
          outline: !1,
          mid: () => w('mid'),
          lo: () => w('low'),
        });
      }));
  }
  function Jo(t, e, o, f = 'meat') {
    const d = Vo(t, e, o),
      x = H0(Math.round(t * 13 + e * 7)),
      u = (a, M, w, y) =>
        g.add(
          y0(
            l0(
              [
                a,
                [
                  (a[0] + M[0]) / 2 + (x() - 0.5) * 0.04,
                  (a[1] + M[1]) / 2,
                  (a[2] + M[2]) / 2 + (x() - 0.5) * 0.04,
                ],
                M,
              ],
              [
                [0, w],
                [1, y],
              ],
              { seg: 6, res: 0.3, caps: ['none', 'round'], col: K0(m.woodDark, 0.18, 9) },
            ),
          ),
          h.vc,
          { parent: d, outline: x0 },
        );
    for (const a of [-1.3, 1.3])
      (u([a, -0.05, -0.52], [a * 1.01, 1.86, 0.06], 0.055, 0.04),
        u([a, -0.05, 0.52], [a * 1.01, 1.86, -0.06], 0.055, 0.04),
        g.add(
          l0(
            [
              [a, 1.66, -0.06],
              [a, 1.74, 0.06],
            ],
            0.06,
            { seg: 6, steps: 2, caps: ['none', 'none'], col: m.rope },
          ),
          h.vc,
          { parent: d, outline: !1, min: 'mid' },
        ));
    g.add(
      y0(
        l0(
          [
            [-1.5, 1.7, 0],
            [0, 1.67, 0],
            [1.5, 1.7, 0],
          ],
          [
            [0, 0.045],
            [0.5, 0.05],
            [1, 0.042],
          ],
          { seg: 6, res: 0.3, caps: ['round', 'round'], col: K0(m.wood, 0.16, 9) },
        ),
      ),
      h.vc,
      { parent: d, outline: x0 },
    );
    for (let a = 0; a < 7; a++) {
      const M = -1.1 + a * 0.37;
      if (f === 'meat') {
        const w = 0.7 + i() * 0.25,
          y = (i() - 0.5) * 0.1,
          v = i() < 0.5 ? 8006178 : 6171168;
        g.add(
          l0(
            [
              [M, 1.72, 0.02],
              [M + y, 1.72 - w * 0.5, 0.05],
              [M + y * 1.6, 1.72 - w, 0.04],
            ],
            [
              [0, 0.07, 0.022],
              [0.7, 0.055, 0.018],
              [1, 0.03, 0.01],
            ],
            {
              seg: 6,
              res: 0.12,
              up: [0, 0, 1],
              caps: ['none', 'round'],
              col: (T, I) => (Math.abs(Math.cos(I)) > 0.85 ? 13144176 : v),
            },
          ),
          h.vc,
          { parent: d, outline: !1, min: a % 2 ? 'mid' : void 0 },
        );
      } else {
        const w = [11569754, 9069632, 13152394][a % 3];
        g.add(
          we(
            b0(0.36, 0.86, 0.025, 0.008, (y, v, T, I) =>
              Z0.set(w).multiplyScalar(0.88 + 0.12 * Math.sin(I * 9 + T * 20)),
            ),
            0.8,
            0.25,
          ),
          h.vc,
          { parent: d, pos: [M, 1.25, 0.03], rot: [0.04, 0, (a % 2 ? 1 : -1) * 0.03], outline: !1 },
        );
      }
    }
    L(t, e, 1.2);
  }
  const tn = (t, e) => {
      const o = H0(610 + t),
        d = f0(
          e
            ? [
                [0, -0.1],
                [1, 0.25],
                [0, 0.92],
              ]
            : [
                [0, -0.1],
                [0.8, -0.06],
                [1, 0.22],
                [0.84, 0.62],
                [0.42, 0.88],
                [0, 0.92],
              ],
          e ? 5 : 8,
          (a) => (a > 0.6 ? 15921128 : a < 0.2 ? 12104360 : 14605010),
        ),
        x = d.attributes.position,
        u = [o() * 6, o() * 6];
      for (let a = 0; a < x.count; a++) {
        const M = x.getX(a),
          w = x.getZ(a),
          y = Math.atan2(M, w),
          v = 1 + 0.12 * Math.sin(y * 2 + u[0]) + 0.07 * Math.sin(y * 3 + u[1]);
        (x.setX(a, M * v), x.setZ(a, w * v * 0.85));
      }
      return (d.computeVertexNormals(), d);
    },
    en = [0, 1, 2].map((t) => tn(t, !1)),
    he = [0, 1, 2].map((t) => tn(t, !0)),
    vs = f0(
      [
        [0, 0],
        [0.17, 0],
        [0.21, 0.02],
        [0.22, 0.045],
        [0.19, 0.07],
        [0, 0.075],
      ],
      8,
      (t) => (t > 0.7 ? 6968896 : 5127724),
    );
  function ks(t, e, o) {
    const f = [];
    for (let v = 0; v < 8; v++) {
      const T = (v / 8) * c0 + i() * 0.12,
        I = [i() * 0.21, i() * 3, i() * 0.23],
        A = i() < 0.5 ? 9992053 : 6706789;
      for (const G of [!1, !0]) {
        const U = T + (G ? Math.PI / 8 : 0),
          q = o * (G ? 0.74 : 1);
        f.push({
          p: [t + Math.cos(U) * 0.8 * o, 0.01, e + Math.sin(U) * 0.8 * o],
          r: I,
          s: [0.227 * q, 0.24 * q, 0.245 * q],
          c: G ? 11437669 : A,
        });
      }
    }
    for (let v = 0; v < 3; v++) {
      const T = f.filter((I, A) => A % 3 === v);
      (g.addInst(en[v], h.vc, T, { outline: x0, cast: !1, hullGeo: he[v], only: 'high' }),
        g.addInst(he[v], h.vc, T, { outline: x0, cast: !1, only: 'mid' }),
        g.addLow(he[v], T));
    }
    i0(
      f0(
        [
          [0.88, 0.009],
          [0.72, 0.02],
          [0.52, 0.036],
          [0.25, 0.048],
          [0, 0.052],
        ].map(([v, T]) => [v * o, T]),
        12,
        (v) => (v > 0.55 ? 3612193 : v > 0.2 ? 6505018 : 9794650),
      ),
      void 0,
      [t, 0, e],
      { outline: !1, cast: !1 },
    );
    for (let v = 0; v < 6; v++) {
      const T = i() * c0,
        I = i() * 0.45 * o;
      i0(vs, void 0, [t + Math.cos(T) * I, 0.04 + (v % 3) * 0.04, e + Math.sin(T) * I], {
        rot: [i() * 0.3, T, i() * 0.3],
        scale: [o, 1, o],
        outline: !1,
        cast: !1,
      });
    }
    {
      const v = H0(Math.round(t * 31 + e));
      for (let T = 0; T < 5; T++) {
        const I = v() * c0,
          A = v() * 0.32 * o;
        Be.push({
          g: f0(
            [
              [0, 0],
              [0.07, 0.01],
              [0.06, 0.04],
              [0, 0.05],
            ],
            6,
            16777215,
          ),
          m: a0(
            [t + Math.cos(I) * A, 0.07 + v() * 0.05, e + Math.sin(I) * A],
            [0, v() * 3, 0],
            o * (0.8 + v() * 0.6),
          ),
        });
      }
    }
    Mt('coals', [t, 0, e], 0.33, { scale: o, cast: !1 });
    const x = i() * c0;
    Mt('kindling', [t + Math.cos(x) * 1.74 * o, 0, e + Math.sin(x) * 1.74 * o], x);
    const u = [t, 1.75 * o, e];
    for (let v = 0; v < 3; v++) {
      const T = (v / 3) * c0 + 0.5,
        I = [t + Math.cos(T) * 1.05 * o, -0.04, e + Math.sin(T) * 1.05 * o],
        A = [u[0] - I[0], u[1] - I[1], u[2] - I[2]],
        G = [
          u[0] + A[0] * 0.13 - Math.cos(T) * 0.05,
          u[1] + A[1] * 0.13,
          u[2] + A[2] * 0.13 - Math.sin(T) * 0.05,
        ];
      g.add(
        l0(
          [
            I,
            [
              I[0] + A[0] * 0.5 + Math.cos(T) * 0.05,
              I[1] + A[1] * 0.5,
              I[2] + A[2] * 0.5 + Math.sin(T) * 0.05,
            ],
            u,
            G,
          ],
          [
            [0, 0.048],
            [0.85, 0.036],
            [1, 0.03],
          ],
          { seg: 5, res: 0.45, caps: ['none', 'round'], col: K0(m.wood, 0.24, 9) },
        ),
        h.vc,
        { outline: x0 },
      );
    }
    Mt('lash', [t, 0, e], -0.23, { scale: o, cast: !1 });
    const a = 1 * o,
      M = u[1] - 0.08,
      w = a + 0.36 * o,
      y = Math.max(3, Math.round((M - w) / 0.07));
    for (let v = 0; v < y; v++)
      g.add($t(0.035, 0.009, 3814964, 3, 6), h.vc, {
        pos: [t, M - (v + 0.5) * ((M - w) / y), e],
        rot: [0, v % 2 ? Math.PI / 2 : 0, 0],
        scale: [1, 1.5, 1],
        outline: !1,
        cast: !1,
        min: 'mid',
      });
    Mt('cauldron', [t, 0, e], -0.32, { scale: o });
    for (const [v, T] of [
      [0.379, 0],
      [0.275, 1],
      [0.175, 2],
    ]) {
      const I = i() * 10,
        A = 0.6 + i();
      ce(T, t, 0.09 * o, e, v * o, I, A);
      for (const G of [-1, 1])
        ce(T, t + G * 0.211 * o, 0.105 * o, e + G * 0.093 * o, v * o * 0.7, I + G * 2.2, A * 0.79);
    }
    return (le(t, e, 2.64 * o), L(t, e, 1.1 * o), W(t, e, 0.9 * o, 1.2), { x: t, y: 0.5 * o, z: e, size: o });
  }
  yield;
  const jt = {
    base: new k0(15186566),
    lite: new k0(16771773),
    lee: new k0(10048056),
    foot: new k0(14924947),
  };
  function on(t, e, o, f, d, x, u, a = 0) {
    const M = Math.max(2, Math.round((o - t) / d)),
      w = Math.max(2, Math.round((f - e) / d)),
      y = (t + o) / 2,
      v = (e + f) / 2,
      T = new Float32Array((M + 1) * (w + 1));
    for (let b = 0; b <= w; b++)
      for (let z = 0; z <= M; z++) T[b * (M + 1) + z] = x(t + ((o - t) * z) / M, e + ((f - e) * b) / w);
    const I = [],
      A = [],
      G = new Int32Array((M + 1) * (w + 1)).fill(-1),
      U = (b, z) => {
        const F = z * (M + 1) + b;
        return (
          G[F] < 0 &&
            ((G[F] = I.length / 3), I.push(t + ((o - t) * b) / M - y, T[F], e + ((f - e) * z) / w - v)),
          G[F]
        );
      };
    for (let b = 0; b < w; b++)
      for (let z = 0; z < M; z++) {
        const F = T[b * (M + 1) + z],
          e0 = T[b * (M + 1) + z + 1],
          u0 = T[(b + 1) * (M + 1) + z],
          v0 = T[(b + 1) * (M + 1) + z + 1];
        if (Math.max(F, e0, u0, v0) <= 0.001) continue;
        const n0 = U(z, b),
          r0 = U(z + 1, b),
          h0 = U(z, b + 1),
          O0 = U(z + 1, b + 1);
        A.push(n0, h0, r0, r0, h0, O0);
      }
    if (!A.length) return null;
    if (a) {
      const b = (z, F, e0, u0, v0) => {
        for (let n0 = 0; n0 < v0; n0++) {
          const r0 = z + e0 * n0,
            h0 = F + u0 * n0,
            O0 = h0 * (M + 1) + r0,
            ot = (h0 + u0) * (M + 1) + r0 + e0;
          if (G[O0] < 0 || G[ot] < 0) continue;
          const W0 = G[O0],
            R0 = G[ot],
            T0 = I.length / 3;
          (I.push(I[W0 * 3], I[W0 * 3 + 1] - a, I[W0 * 3 + 2], I[R0 * 3], I[R0 * 3 + 1] - a, I[R0 * 3 + 2]),
            A.push(W0, T0, R0, R0, T0, T0 + 1, W0, R0, T0, R0, T0 + 1, T0));
        }
      };
      (b(0, 0, 1, 0, M), b(0, w, 1, 0, M), b(0, 0, 0, 1, w), b(M, 0, 0, 1, w));
    }
    const q = new pt();
    (q.setAttribute('position', new q0(I, 3)), q.setIndex(A), q.computeVertexNormals());
    const t0 = q.attributes.position,
      $ = q.attributes.normal,
      j = new Float32Array(t0.count * 3),
      O = new k0(),
      E = new Float32Array(t0.count * 2);
    for (let b = 0; b < t0.count; b++) {
      const z = t0.getX(b) + y,
        F = t0.getY(b),
        e0 = t0.getZ(b) + v;
      (u(z, F, e0, $.getX(b), $.getY(b), $.getZ(b), O),
        (E[2 * b] = (z - e0) * 0.054),
        (E[2 * b + 1] = (z + e0) * 0.106 + F * 0.08 + Math.sin((z - e0) * 0.4) * 0.042),
        (j[b * 3] = O.r),
        (j[b * 3 + 1] = O.g),
        (j[b * 3 + 2] = O.b));
    }
    return (
      q.setAttribute('color', new G0(j, 3)),
      q.setAttribute('uv', new G0(E, 2)),
      $o(q, { name: 'stone', k: 0.32 }),
      (q.userData.center = [y, v]),
      q
    );
  }
  function nn(t, e, o, f, d, x, u, a = 4) {
    const M = D0(0.02, 0.63, f - x * 0.18),
      w = 0.5 + 0.5 * Math.sin((t * Tt[0] + o * Tt[1]) * 3.4 + Math.sin((o - t) * 0.45) * 1.4),
      y = Ct(e / a, 0, 1);
    (u
      .copy(jt.base)
      .lerp(jt.lite, y * (1 - M))
      .lerp(jt.lee, M * 0.87),
      M < 0.3 && e > 0.3 && u.multiplyScalar(0.82 + w * 0.26 + (Bt(t, o, 242) - 0.5) * 0.26),
      M < 0.15 && e > a * 0.72 && d > 0.8 && u.lerp(jt.lite, 0.5));
    const v = Math.sin(9 * e + (t - o) * 0.48 + Bt(t * 0.43, o * 0.43, 236) * 3.2),
      T = Bt(t * 2.5, o * 2.5, 67);
    (u.multiplyScalar(0.98 + v * 0.06 + (T - 0.5) * 0.16),
      v > 0.72 && e > 0.18 && u.lerp(jt.lite, 0.055),
      u.lerp(jt.foot, Ct(1 - e / 0.65, 0, 1)));
  }
  function* Ss(t, e) {
    const o = { high: 0.42, mid: 0.6, low: 0.85 }[e];
    for (const f of ye) {
      if ((yield, N0)) {
        const [y, v] = f[0],
          T = N0.duneSkin.ridge(f, e);
        t.add(T, h.vc, { pos: [y, 0, v], outline: null, cast: !0, receive: !0 });
        continue;
      }
      let d = 1 / 0,
        x = -1 / 0,
        u = 1 / 0,
        a = -1 / 0;
      for (const [y, v, T] of f)
        ((d = Math.min(d, y - T - 0.6)),
          (x = Math.max(x, y + T + 0.6)),
          (u = Math.min(u, v - T - 0.6)),
          (a = Math.max(a, v + T + 0.6)));
      const M = Math.max(...f.map((y) => 0.56 * y[2] + 0.12)),
        w = on(
          d,
          u,
          x,
          a,
          o,
          (y, v) => Kn(f, y, v),
          (y, v, T, I, A, G, U) => nn(y, v, T, I, A, G, U, M),
        );
      w &&
        t.add(w, h.vc, {
          pos: [w.userData.center[0], 0, w.userData.center[1]],
          outline: null,
          cast: !0,
          receive: !1,
        });
    }
  }
  for (const t of ye) for (const [e, o, f] of t) W(e + 0.1 * f, o, f * 0.85, 0.56 * f + 0.12);
  const Zt = H0(72612);
  if (!N0)
    for (const t of ye)
      for (const [e, o, f] of t) {
        if (f > 3.6 || Zt() < 0.45) continue;
        const d = Zt() > 0.5 ? 1 : -1;
        for (let x = 0; x < 4; x++) {
          const u = d * (0.68 + Zt() * 0.39),
            a = f * (0.72 + Zt() * 0.19),
            M = e + Math.cos(u) * a,
            w = o + Math.sin(u) * a,
            y = Math.max(0, Kn(t, M, w)),
            v = (0.17 + Zt() * 0.47) * Math.min(1, f / 4),
            T = 0.46 + Zt() * 0.35,
            I = f0(
              [
                [0.67, -0.9],
                [1, -0.17],
                [0.96, 0.18],
                [0.84, 0.28],
                [0.87, 0.33],
                [0.64, T],
                [0, T + 0.08],
              ],
              5,
              (A) => (A < 0.4 ? 8409686 : A < 0.6 ? 10709593 : A < 0.8 ? 12024417 : 15053953),
            );
          i0(I, void 0, [M, y, w], {
            scale: [v, v, v * 0.73],
            rot: [0.12, u, 0.25],
            outline: !1,
            cast: !1,
            flat: !0,
            min: 'mid',
          });
        }
      }
  const Fe = { minX: -160, maxX: 110, minZ: -160, maxZ: 110 },
    Ds = [
      ...wt.map((t) => [t.x + Math.sign(t.x) * 5, t.z + Math.sign(t.z) * 5, 13]),
      ...gt.map((t) => [t.x * 1.12, t.z * 1.12, 9]),
    ],
    sn = (t, e) => {
      let o = dr(t, e);
      if (o <= 0) return o;
      for (const [f, d, x] of Ds) o *= D0(x * 0.55, x, Math.hypot(t - f, e - d));
      return o < 0.02 ? -0.09 : o;
    };
  function Ps(t, e) {
    if (N0) return N0.duneSkin.rim(t, e, E0);
    const o = sn(t, e),
      f = Math.max(Math.abs(t), Math.abs(e));
    return o - D0(E0 + 11, E0 + 3, f) * (0.16 + 0.62 * Bt(t * 0.17, e * 0.17, 73));
  }
  function* Ts(t, e) {
    const f = { high: 1.5, mid: 2, low: 3 }[e],
      d = { high: 4, mid: 4.8, low: 6 }[e];
    for (let x = Math.floor((Fe.minZ + 12) / 24); x * 24 - 12 < Fe.maxZ; x++)
      for (let u = Math.floor((Fe.minX + 12) / 24); u * 24 - 12 < Fe.maxX; u++) {
        const a = u * 24 - 12,
          M = x * 24 - 12,
          w = a + 24,
          y = M + 24;
        if (a >= -E0 && w <= E0 && M >= -E0 && y <= E0) continue;
        yield;
        const v = Math.max(Math.abs(a + 12), Math.abs(M + 12)) - E0,
          T = v < 36 ? f : d,
          I = on(a, M, w, y, T, Ps, (A, G, U, q, t0, $, j) => nn(A, G, U, q, t0, $, j, 8), 1.2);
        I &&
          t.add(I, h.vc, {
            pos: [I.userData.center[0], 0, I.userData.center[1]],
            outline: null,
            cast: v < 20,
            receive: !1,
          });
      }
  }
  yield* k(function* (e) {
    const o = new ke(),
      f = new Co();
    return ((f.name = 'dunes-' + e), yield* Ss(o, e), yield* Ts(o, e), yield* o.build(f, h.vc), f);
  });
  function Is(t, e, o, f, d) {
    const x = H0(d),
      u = [0, x() * c0, 0],
      a = (M) => Ve(Ln(d, M), Math.min(3.5, o * 0.6));
    g.add(a(o < 6 ? 'high' : 'mid'), h.vc, {
      pos: [t, -0.12, e],
      rot: u,
      scale: [o, f, o * 1.24],
      outline: !1,
      cast: !1,
      mid: () => a('mid'),
      lo: () => Ln(d, 'low'),
    });
    for (let M = 0; M < 5; M++) {
      const w = x() * c0,
        y = o * (0.91 + x() * 0.35),
        v = Math.min(1.6, o * 0.23) * (0.64 + x());
      i0(Ce[M % 4], void 0, [t + Math.cos(w) * y, v * 0.24, e + Math.sin(w) * y], {
        scale: [v, v * 0.67, v],
        rot: [0, x() * c0, 0],
        outline: !1,
        cast: !1,
        min: 'mid',
      });
    }
  }
  ([
    [-62, -88, 9, 10, 1],
    [-96, -60, 12, 14, 2],
    [-78, -112, 14, 16, 3],
    [-118, -30, 11, 12, 4],
    [-40, -118, 10, 11, 5],
    [-104, -98, 15, 18, 6],
    [10, -92, 8, 9, 7],
    [-92, 18, 9, 10, 8],
    [44, -104, 10, 12, 9],
    [-120, 46, 12, 13, 10],
    [-82, -82, 4.5, 4.5, 11],
    [-81, 22, 3.5, 3.2, 12],
    [24, -82, 3.8, 3.6, 13],
  ].forEach(([t, e, o, f, d]) => Is(t, e, o, f, 900 + d)),
    yield);
  const an = [],
    rn = [],
    _e = [],
    Oe = [];
  for (const t of Ut) {
    const [e, o] = jo(t),
      f = Ie(e, o);
    an.push({ ...t, f: +f.toFixed(4) });
    const d = a0([t.x, 0, t.z], [0, f, 0]),
      x = (M, w) => {
        const y = Math.cos(f),
          v = Math.sin(f);
        return [t.x + M * y + w * v, t.z - M * v + w * y];
      },
      u = (M, w, y, v = 0, T = 0, I = 0, A = d, G = 1) => a0([M, w, y], [T, v, I], G).premultiply(A),
      a = (M, w, y = {}) => g.add(M, h.vc, { matrix: w, outline: x0, ...y });
    if (t.id === 'herb') {
      const [M, w] = x(0, -2.6);
      zt(M, w, f + Math.PI / 2, 'none');
      for (const $ of [-1.6, 1.6])
        (a(
          y0(
            l0(
              [
                [$, -0.05, -1.2],
                [$ * 1.004, 1.2, -1.21],
                [$, 2.28, -1.2],
              ],
              [
                [0, 0.062],
                [1, 0.046],
              ],
              { seg: 6, res: 0.6, caps: ['none', 'round'], col: K0(m.woodDark, 0.16, 9) },
            ),
          ),
          d,
        ),
          a(
            l0(
              [
                [$, 2.02, -1.2],
                [$, 2.14, -1.2],
              ],
              0.06,
              {
                seg: 6,
                steps: 1,
                caps: ['none', 'none'],
                col: (j) => (j > 0.5 ? m.rope : A0(m.rope, 0, 0, -0.06)),
              },
            ),
            d,
            { outline: !1, min: 'high' },
          ));
      a(
        y0(
          l0(
            [
              [-1.78, 2.17, -1.2],
              [0, 2.15, -1.2],
              [1.78, 2.17, -1.2],
            ],
            0.036,
            { seg: 6, res: 0.6, caps: ['round', 'round'], col: K0(m.wood, 0.14, 9) },
          ),
        ),
        d,
      );
      const y = ($, j) => {
        const O = m0(-1.78, 1.78, $);
        return [
          O,
          m0(2.2, 1.42, j) - 0.13 * Math.sin(Math.PI * j) * (1 - 0.4 * (O / 1.78) ** 2),
          m0(-1.14, -2.98, j),
        ];
      };
      for (let $ = 0; $ < 8; $++) {
        const j = $ / 8,
          O = ($ + 1) / 8,
          E = $ & 1 ? 10111542 : 14075038;
        a(
          Me(
            Eo(
              1,
              4,
              (b, z) => y(m0(j, O, b), z),
              () => E,
              0.72,
              (b, z, F) => [F[0], z * 1.95],
            ),
            0.7,
            0.22,
          ),
          d,
          { outline: x0 },
        );
      }
      a(
        tt(
          Eo(
            18,
            1,
            ($, j) => [
              m0(-1.78, 1.78, $),
              2.2 - j * (0.24 + 0.07 * Math.abs(Math.sin($ * 9 * Math.PI))),
              -1.12,
            ],
            () => m.red,
            0.7,
            ($, j, O) => [O[0], j],
          ),
          'border',
          [0.42, 1],
          { k: 0.85, accent: 13148240 },
        ),
        d,
        { outline: x0 },
      );
      for (const $ of [-1, 1])
        a(
          l0(
            [
              [$ * 1.78, 1.44, -2.98],
              [$ * 2.1, 0.7, -3.35],
              [$ * 2.3, 0.02, -3.6],
            ],
            0.012,
            { seg: 3, res: 0.6, caps: ['none', 'none'], col: m.rope },
          ),
          d,
          { outline: !1, cast: !1, min: 'high' },
        );
      const v = H0(7311),
        T = [7309894, 9083474, 10521162, 6257214].map(($, j) => {
          const O = f0(
              [
                [0, 0],
                [0.045, 0.03],
                [0.07, 0.14],
                [0.06, 0.28],
                [0.032, 0.38],
                [0.022, 0.42],
                [0.024, 0.45],
                [0, 0.46],
              ],
              6,
              (z) => (z > 0.68 ? 10126424 : z > 0.5 ? A0($, 0, -0.1, 0.05) : $),
            ),
            E = O.attributes.position,
            b = H0(90 + j);
          for (let z = 0; z < E.count; z++)
            if (E.getY(z) < 0.3) {
              const F = 1 + (b() - 0.5) * 0.45;
              (E.setX(z, E.getX(z) * F), E.setZ(z, E.getZ(z) * F), E.setY(z, E.getY(z) - b() * 0.025));
            }
          return (O.computeVertexNormals(), O);
        });
      for (let $ = 0; $ < 7; $++) {
        const j = -1.32 + $ * 0.44 + (v() - 0.5) * 0.08,
          O = 2.12;
        (a(
          l0(
            [
              [j, 2.16, -1.2],
              [j, O - 0.02, -1.2],
            ],
            0.006,
            { seg: 3, steps: 1, caps: ['none', 'none'], col: m.rope },
          ),
          d,
          { outline: !1, cast: !1, min: 'high' },
        ),
          a(T[$ % 4], u(j, O - 0.46, -1.2, v() * 3, 0, (v() - 0.5) * 0.12), { outline: x0, cast: !1 }));
      }
      const I = Me(
          f0(
            [
              [0, 0],
              [0.22, 0],
              [0.26, 0.04],
              [0.3, 0.3],
              [0.325, 0.37],
              [0.31, 0.4],
              [0.28, 0.37],
              [0, 0.35],
            ],
            10,
            ($) => ($ > 0.55 ? m.strawDark : m.straw),
          ),
          0.85,
          0.07,
        ),
        A = f0(
          [
            [0.29, 0],
            [0.25, 0.07],
            [0.15, 0.12],
            [0, 0.14],
          ],
          9,
          ($, j) => (Math.sin(j * 5) > 0.2 ? 7245382 : 8888406),
        );
      for (const [$, j, O] of [
        [-1.25, -0.9, !1],
        [1.3, -0.7, !0],
      ])
        if ((a(I, u($, 0, j, $)), a(A, u($, 0.35, j, $ * 2), { outline: !1, cast: !1 }), O))
          for (let E = 0; E < 4; E++) {
            const b = E * 1.7;
            a(
              l0(
                [
                  [$ + Math.cos(b) * 0.08, 0.44, j + Math.sin(b) * 0.08],
                  [$ + Math.cos(b) * 0.17, 0.56, j + Math.sin(b) * 0.17],
                  [$ + Math.cos(b) * 0.22, 0.52, j + Math.sin(b) * 0.22],
                ],
                [
                  [0, 0.022],
                  [1, 0.006],
                ],
                { seg: 4, res: 0.1, caps: ['round', 'none'], col: 12098154 },
              ),
              d,
              { outline: !1, cast: !1, min: 'high' },
            );
          }
      for (const [$, j, O, E] of [
        [1.75, -1.25, 1, 6961698],
        [2.02, -0.88, 0.75, 5925464],
      ])
        (a(
          f0(
            [
              [0, 0],
              [0.13, 0],
              [0.19, 0.07],
              [0.215, 0.19],
              [0.18, 0.33],
              [0.1, 0.39],
              [0.095, 0.43],
              [0.115, 0.455],
              [0.1, 0.47],
              [0, 0.465],
            ],
            9,
            (b) => (b < 0.12 ? 10508346 : E),
          ),
          u($, 0, j, $, 0, 0, d, O),
          { gloss: 0.6 },
        ),
          a(
            f0(
              [
                [0.125, 0.43],
                [0.13, 0.47],
                [0.08, 0.5],
                [0, 0.505],
              ],
              9,
              14075038,
            ),
            u($, 0, j, 0, 0, 0, d, O),
            { outline: !1, cast: !1, min: 'high' },
          ));
      (a(y0(b0(0.42, 0.3, 0.34, 0.02, K0(m.wood, 0.12))), u(-2.02, 0.15, -0.72, 0.3)),
        a(
          f0(
            [
              [0, 0.05],
              [0.1, 0.05],
              [0.12, 0],
              [0.135, 0.02],
              [0.125, 0.13],
              [0.105, 0.135],
              [0.08, 0.07],
              [0, 0.065],
            ],
            10,
            9077880,
          ),
          u(-2.02, 0.3, -0.72),
          { outline: x0 },
        ),
        a(
          l0(
            [
              [-2, 0.37, -0.72],
              [-1.93, 0.52, -0.66],
            ],
            [
              [0, 0.03],
              [1, 0.02],
            ],
            { seg: 5, steps: 1, caps: ['round', 'round'], col: m.woodLight },
          ),
          d,
          { outline: !1, min: 'high' },
        ));
      const [G, U] = x(1.6, -1.2);
      (a(
        f0(
          [
            [0.15, 0],
            [0.16, 0.02],
            [0.06, 0.11],
            [0.05, 0.13],
          ],
          8,
          m.iron,
        ),
        u(1.6, 1.9, -1.2),
        { outline: !1, min: 'high' },
      ),
        g.add(fe(0.13, 8, 6), Te, { pos: [G, 1.78, U], outline: !1, cast: !1 }));
      const [q, t0] = x(0, -2.2);
      L(q, t0, 1.45);
    } else if (t.id === 'book') {
      const M = a0([0, 0, -2.75], [0, 0, 0]).premultiply(d),
        w = Math.PI * 0.32,
        y = Math.PI * 1.36;
      (a(
        xe(
          f0(
            [
              [1.6, 0],
              [1.585, 0.12],
              [1.575, 0.6],
              [1.565, 1.2],
            ],
            16,
            (j, O, E, b) => (b < 0.1 ? 12891278 : Z0.set(m.felt).multiplyScalar(m0(0.84, 1, b / 1.2))),
            w,
            y,
          ),
          0.5,
        ),
        M,
        { outline: J0 },
      ),
        a(
          f0(
            [
              [1.55, 1.2],
              [1.56, 0.6],
              [1.575, 0],
            ],
            14,
            9075298,
            w,
            y,
          ),
          M,
          { outline: !1, cast: !1 },
        ),
        a(
          tt(
            f0(
              [
                [1.595, 1],
                [1.59, 1.2],
              ],
              16,
              m.blue,
              w,
              y,
            ),
            'border',
            [0.5, 0.2],
            { k: 0.85, accent: 13811604 },
          ),
          M,
          { outline: !1 },
        ));
      for (const j of [w, w + y]) {
        const O = Math.sin(j) * 1.58,
          E = Math.cos(j) * 1.58;
        (a(
          y0(
            l0(
              [
                [O, -0.02, E],
                [O, 1.24, E],
              ],
              0.05,
              { seg: 6, steps: 2, caps: ['none', 'round'], col: m.woodDark },
            ),
          ),
          M,
        ),
          a(
            xe(
              l0(
                [
                  [O * 1.02, 0.22, E * 1.02 + 0.06],
                  [O * 1.02, 1.16, E * 1.02 + 0.06],
                ],
                [
                  [0, 0.075],
                  [0.5, 0.085],
                  [1, 0.07],
                ],
                { seg: 6, steps: 2, capN: 1, caps: ['round', 'round'], col: m.feltShade },
              ),
              0.6,
              0.3,
            ),
            M,
            { outline: x0 },
          ));
        for (const b of [0.45, 0.95])
          a($t(0.088, 0.014, m.red, 3, 8), u(O * 1.02, b, E * 1.02 + 0.06, 0, Math.PI / 2, 0, M), {
            outline: !1,
            cast: !1,
            min: 'high',
          });
      }
      (a(
        xe(
          f0(
            [
              [1.8, 1.09],
              [1.76, 1.15],
              [1.3, 1.48],
              [0.8, 1.8],
              [0.3, 2.12],
              [0.25, 2.15],
            ],
            16,
            (j) => (j < 0.25 ? 12628112 : m.feltShade),
          ),
          0.5,
        ),
        M,
        { outline: J0 },
      ),
        a(
          f0(
            [
              [0.25, 2.13],
              [0.8, 1.78],
              [1.3, 1.46],
              [1.74, 1.13],
            ],
            12,
            6181444,
          ),
          M,
          { outline: !1, cast: !1 },
        ),
        a(
          tt(
            f0(
              [
                [1.63, 1.255],
                [1.46, 1.378],
              ],
              16,
              m.blue,
            ),
            'border',
            [0.45, 0.21],
            { k: 0.85, accent: 13811604 },
          ),
          M,
          { outline: !1 },
        ),
        a(
          f0(
            [
              [0.27, 2.08],
              [0.28, 2.17],
              [0.21, 2.21],
              [0.09, 2.24],
              [0, 2.255],
            ],
            10,
            m.woodDark,
          ),
          M,
          { outline: x0 },
        ),
        a(
          f0(
            [
              [0.035, 0],
              [0.05, 0.06],
              [0.03, 0.12],
              [0, 0.14],
            ],
            6,
            m.gold,
          ),
          u(0, 2.25, 0, 0, 0, 0, M),
          { outline: !1, min: 'high' },
        ));
      for (let j = 0; j < 6; j++) {
        const O = (j + 0.5) * (c0 / 6),
          E = Math.sin(O),
          b = Math.cos(O);
        a(
          l0(
            [
              [0.3, 2.135],
              [0.8, 1.815],
              [1.3, 1.495],
              [1.77, 1.155],
            ].map(([z, F]) => [E * z, F, b * z]),
            0.012,
            { seg: 3, res: 0.5, caps: ['none', 'none'], col: m.rope },
          ),
          M,
          { outline: !1, cast: !1, min: 'high' },
        );
      }
      (a(
        tt(
          f0(
            [
              [0, 0.016],
              [1.38, 0.016],
              [1.4, 0.004],
            ],
            16,
            9058858,
          ),
          'brocade',
          0.32,
          { k: 0.6, accent: 11832382 },
        ),
        M,
        { outline: !1, cast: !1 },
      ),
        a(y0(b0(0.92, 0.05, 0.42, 0.012, m.wood)), u(0, 0.32, -0.85, 0, 0, 0, M)));
      for (const [j, O] of [
        [-0.4, -1],
        [0.4, -1],
        [-0.4, -0.7],
        [0.4, -0.7],
      ])
        a(b0(0.05, 0.3, 0.05, 0, m.woodDark), u(j, 0.15, O, 0, 0, 0, M), { outline: !1, min: 'high' });
      ([
        [3033720, 0.02],
        [9317412, -0.1],
        [6969914, 0.08],
      ].forEach(([j, O], E) =>
        a(
          b0(0.24, 0.05, 0.18, 0.008, (b, z, F, e0, u0) =>
            Math.abs(F) < 0.11 && Math.abs(u0) < 0.08 && Math.abs(e0) < 0.02 ? 15129792 : j,
          ),
          u(-0.22, 0.37 + E * 0.05, -0.86, O, 0, 0, M),
          { outline: !1 },
        ),
      ),
        a(b0(0.36, 0.012, 0.26, 0, 15524552), u(0.2, 0.352, -0.84, -0.15, 0, 0, M), { outline: !1 }),
        a(
          tt(
            f0(
              [
                [0, 0],
                [0.26, 0],
                [0.3, 0.05],
                [0.26, 0.1],
                [0, 0.11],
              ],
              10,
              m.red,
            ),
            'brocade',
            0.2,
            { k: 0.6, accent: 11832382 },
          ),
          u(0, 0.02, -0.38, 0, 0, 0, M, [1, 0.8, 0.8]),
          { outline: !1, min: 'mid' },
        ));
      const v = [0, 1, 2].map((j) =>
        f0(
          [
            [0, -0.5],
            [0.064, -0.5],
            [0.064, 0.5],
            [0, 0.5],
          ],
          6,
          (O) => (O < 0.15 || O > 0.85 ? [3810326, 9317412, 3033720][j] : [15129792, 14206622, 12888186][j]),
        ),
      );
      for (const j of [-1, 1]) {
        const O = a0([j * 1.95, 0, -1.6], [0, -j * 0.5, 0]).premultiply(d);
        for (const E of [-0.45, 0.45])
          a(y0(b0(0.05, 1.5, 0.42, 0.012, m.woodDark)), u(E, 0.75, 0, 0, 0, 0, O));
        (a(y0(b0(1, 0.06, 0.46, 0.015, m.woodDark)), u(0, 1.53, 0, 0, 0, 0, O)),
          a(
            b0(1.08, 0.045, 0.5, 0.012, (E, b, z, F) => (F > 0.015 ? m.woodDark : 7217694)),
            u(0, 1.58, 0, 0, 0, 0, O),
            { outline: !1 },
          ),
          a(b0(0.92, 1.5, 0.025, 0, 3811870), u(0, 0.75, -0.2, 0, 0, 0, O), { outline: !1, cast: !1 }));
        for (const E of [0.1, 0.52, 0.94, 1.36])
          a(y0(b0(0.88, 0.03, 0.4, 0, m.wood)), u(0, E, 0, 0, 0, 0, O), { outline: !1 });
        for (let E = 0; E < 3; E++)
          for (let b = 0; b < 4; b++) {
            const z = -0.33 + b * 0.22,
              F = 0.32 + E * 0.42 - 0.13 + ((b * 7 + E * 3) % 3) * 0.02;
            a(v[(E + b) % 3], u(z, 0, 0, 0, 0, 0, O).multiply(j0([0, F, 0.22], [0, F, -0.14])), {
              outline: !1,
              cast: !1,
            });
          }
      }
      a(y0(b0(1.1, 0.06, 0.6, 0.015, m.wood)), u(-1.65, 0.42, -0.35));
      for (const [j, O] of [
        [-2.1, -0.55],
        [-1.2, -0.55],
        [-2.1, -0.15],
        [-1.2, -0.15],
      ])
        a(y0(b0(0.07, 0.4, 0.07, 0.012, m.woodDark)), u(j, 0.2, O), { outline: !1 });
      (a(b0(0.5, 0.012, 0.34, 0, 15524552), u(-1.62, 0.456, -0.35, 0.2), { outline: !1 }),
        a(b0(0.13, 0.03, 0.2, 0.008, 2762276), u(-1.3, 0.465, -0.25, -0.1), { outline: !1, gloss: 0.8 }),
        a(
          f0(
            [
              [0, 0],
              [0.05, 0],
              [0.055, 0.12],
              [0.05, 0.13],
              [0, 0.11],
            ],
            8,
            5925464,
          ),
          u(-2.05, 0.45, -0.5),
          { outline: !1, gloss: 0.6, min: 'high' },
        ));
      for (const [j, O] of [
        [0.01, 0.02],
        [-0.02, -0.01],
      ])
        a(
          l0(
            [
              [-2.05 + j, 0.5, -0.5 + O],
              [-2.05 + j * 4, 0.75, -0.5 + O * 4],
            ],
            [
              [0, 0.008],
              [0.85, 0.008],
              [0.9, 0.014],
              [1, 0.002],
            ],
            { seg: 4, steps: 3, caps: ['none', 'round'], col: (E) => (E > 0.86 ? 1709588 : 10521162) },
          ),
          d,
          { outline: !1, cast: !1, min: 'high' },
        );
      const [T, I] = x(-1.15, -1.95);
      (a(
        y0(
          l0(
            [
              [0, -0.02, 0],
              [0, 1.92, 0],
            ],
            [
              [0, 0.04],
              [1, 0.03],
            ],
            { seg: 6, steps: 3, caps: ['none', 'none'], col: m.woodDark },
          ),
        ),
        a0([T, 0, I]),
        { outline: !1 },
      ),
        a(
          f0(
            [
              [0.14, 0],
              [0.15, 0.02],
              [0.05, 0.1],
              [0, 0.12],
            ],
            8,
            m.iron,
          ),
          a0([T, 2.1, I]),
          { outline: !1, min: 'high' },
        ),
        g.add(fe(0.12, 8, 6), Te, { pos: [T, 2, I], outline: !1, cast: !1 }));
      const [A, G] = x(0, -2.75);
      L(A, G, 1.7);
      const [U, q] = x(1.95, -1.6),
        [t0, $] = x(-1.95, -1.6);
      (L(U, q, 0.55), L(t0, $, 0.55));
    } else if (t.id === 'arms') {
      const [M, w] = x(0.2, -2.3),
        y = a0([0.2, 0, -2.3], [0, 0, 0]).premultiply(d),
        v = (b) => tt(b, 'leather', 0.45, { k: 0.35 });
      a(
        v(
          f0(
            [
              [0, 0],
              [0.98, 0],
              [1, 0.05],
              [0.95, 0.12],
              [0.88, 0.62],
              [0.92, 0.7],
              [0.93, 0.8],
              [0.86, 0.86],
              [0.64, 0.86],
              [0.6, 0.8],
              [0, 0.78],
            ],
            13,
            (b, z, F, e0) =>
              b > 0.75
                ? 2760732
                : Z0.set(m.clay).lerp(nt(4861472), D0(0.4, 0.86, e0) * 0.55 + (e0 < 0.13 ? 0.3 : 0)),
          ),
        ),
        y,
        { outline: J0 },
      );
      {
        const b = H0(4401),
          z = [[], [], []];
        for (let F = 0; F < 8; F++) {
          const e0 = (F / 8) * c0 + b() * 0.2,
            [u0, v0] = x(0.2 + Math.sin(e0) * 1, -2.3 + Math.cos(e0) * 1);
          z[F % 3].push({
            p: [u0, 0.02, v0],
            r: [b() * 0.3, b() * 3, b() * 0.3],
            s: [0.2, 0.15, 0.17],
            c: b() < 0.5 ? 10130052 : 8288108,
          });
        }
        for (let F = 0; F < 3; F++)
          (g.addInst(he[F], h.vc, z[F], { outline: x0, cast: !1 }), g.addLow(he[F], z[F]));
      }
      {
        const b = H0(4402);
        for (let z = 0; z < 7; z++) {
          const F = b() * c0,
            e0 = b() * 0.42;
          rn.push({
            g: f0(
              [
                [0, 0],
                [0.08, 0.01],
                [0.07, 0.05],
                [0, 0.06],
              ],
              6,
              16777215,
            ),
            m: a0([Math.sin(F) * e0, 0.79, Math.cos(F) * e0], [0, b() * 3, 0]).premultiply(y),
          });
        }
      }
      (a(
        v(
          l0(
            [
              [0.42, 0.72, -0.56],
              [0.41, 1.5, -0.58],
              [0.4, 2.32, -0.6],
            ],
            [
              [0, 0.32, 0.28],
              [0.35, 0.22, 0.2],
              [1, 0.17, 0.16],
            ],
            {
              seg: 9,
              res: 0.4,
              caps: ['none', 'none'],
              col: (b) =>
                Z0.set(m.clay)
                  .lerp(nt(3023904), D0(0.45, 1, b) * 0.7)
                  .multiplyScalar(Math.floor(b * 7) % 2 ? 0.9 : 1),
            },
          ),
        ),
        y,
      ),
        a(
          f0(
            [
              [0.14, 0],
              [0.22, 0.04],
              [0.21, 0.09],
              [0.13, 0.08],
            ],
            9,
            3023904,
          ),
          u(0.4, 2.31, -0.6, 0, 0, 0, y),
          { outline: !1, min: 'high' },
        ),
        a(
          we(
            l0(
              [
                [-1.62, 0.55, -0.2],
                [-1.25, 0.55, -0.2],
                [-0.98, 0.58, -0.2],
              ],
              [
                [0, 0.17, 0.16],
                [0.55, 0.15, 0.14],
                [0.85, 0.07, 0.07],
                [1, 0.045, 0.045],
              ],
              {
                seg: 9,
                res: 0.08,
                caps: ['flat', 'none'],
                col: (b) => (Math.floor(b * 10) % 2 ? m.leather : m.leatherDark),
              },
            ),
            0.9,
            0.12,
          ),
          y,
          { outline: x0 },
        ));
      for (const [b, z] of [
        [0.72, -0.1],
        [0.38, 0.08],
      ])
        a(y0(b0(0.66, 0.035, 0.36, 0.01, m.wood)), u(-1.34, b, -0.2, 0, 0, z, y), { outline: !1 });
      (a(
        y0(
          l0(
            [
              [-1.66, 0.75, -0.2],
              [-1.86, 0.78, -0.2],
            ],
            0.022,
            { seg: 5, steps: 1, caps: ['none', 'round'], col: m.woodDark },
          ),
        ),
        y,
        { outline: !1, min: 'high' },
      ),
        a(
          l0(
            [
              [-1, 0.585, -0.2],
              [-0.84, 0.6, -0.19],
            ],
            [
              [0, 0.04],
              [1, 0.03],
            ],
            { seg: 6, steps: 1, caps: ['none', 'none'], col: m.iron },
          ),
          y,
          { outline: !1 },
        ));
      for (const b of [-1.6, -1.06])
        a(y0(b0(0.07, 0.38, 0.4, 0.01, m.woodDark)), u(b, 0.19, -0.2, 0, 0, 0, y), { outline: !1 });
      (Yo(M, 0.88, w, 0.42),
        le(M, w, 2.6, [1, 0.42, 0.12]),
        _e.push({ x: M, y: 1.3, z: w, size: 0.45 }),
        Oe.push({ x: M, y: 1.3, z: w, kind: 'fire', size: 0.45, place: 'shop:arms' }));
      const T = a0([1.5, 0, -0.9], [0, 0.3, 0]).premultiply(d);
      (a(
        y0(
          f0(
            [
              [0, 0],
              [0.37, 0],
              [0.39, 0.03],
              [0.35, 0.09],
              [0.33, 0.42],
              [0.345, 0.46],
              [0.31, 0.49],
              [0, 0.49],
            ],
            9,
            (b) => (b > 0.8 ? 10648144 : b > 0.7 ? 6965808 : 4863012),
          ),
        ),
        T,
        { outline: x0 },
      ),
        a(b0(0.38, 0.08, 0.26, 0.02, m.iron), u(0, 0.53, 0, 0, 0, 0, T)),
        a(b0(0.2, 0.13, 0.14, 0.015, m.iron), u(0, 0.635, 0, 0, 0, 0, T), { outline: !1 }),
        a(
          b0(0.52, 0.1, 0.22, 0.02, (b, z, F, e0) => (e0 > 0.04 ? m.ironLight : m.iron)),
          u(0, 0.75, 0, 0, 0, 0, T),
        ),
        a(
          l0(
            [
              [0.24, 0.76, 0],
              [0.4, 0.755, 0],
              [0.56, 0.72, 0],
            ],
            [
              [0, 0.055, 0.045],
              [1, 0.006, 0.006],
            ],
            { seg: 7, res: 0.1, caps: ['none', 'round'], col: m.iron },
          ),
          T,
        ),
        a(b0(0.09, 0.07, 0.15, 0.01, m.iron), u(-0.3, 0.765, 0, 0, 0, 0, T), { outline: !1 }),
        a(
          y0(
            l0(
              [
                [-0.06, 0.825, 0.03],
                [0.2, 0.83, 0.15],
              ],
              [
                [0, 0.018],
                [1, 0.015],
              ],
              { seg: 5, steps: 1, caps: ['round', 'round'], col: m.woodLight },
            ),
          ),
          T,
          { outline: !1, min: 'high' },
        ),
        a(b0(0.13, 0.05, 0.05, 0.01, m.iron), u(-0.08, 0.83, 0.02, -0.43, 0, 0, T), {
          outline: !1,
          min: 'high',
        }));
      for (const b of [-0.02, 0.02])
        a(
          l0(
            [
              [0.3, 0, 0.32 + b],
              [0.22, 0.4, 0.28],
              [0.18, 0.62, 0.26 + b * 2],
            ],
            0.012,
            { seg: 4, res: 0.2, caps: ['none', 'round'], col: m.iron },
          ),
          T,
          { outline: !1, cast: !1, min: 'high' },
        );
      const I = a0([-1.7, 0, -1.75], [0, 0.45, 0]).premultiply(d);
      for (const b of [-0.85, 0.85])
        (a(y0(b0(0.11, 1.95, 0.11, 0.02, m.woodDark)), u(b, 0.975, 0, 0, 0, 0, I)),
          a(y0(b0(0.14, 0.08, 0.5, 0.02, m.woodDark)), u(b, 0.04, 0, 0, 0, 0, I), { outline: !1 }),
          a(b0(0.16, 0.05, 0.16, 0.015, m.wood), u(b, 1.97, 0, 0, 0, 0, I), { outline: !1, min: 'high' }));
      for (const b of [1.15, 1.72])
        a(
          y0(
            l0(
              [
                [-0.92, b, 0],
                [0.92, b, 0],
              ],
              0.035,
              { seg: 6, steps: 2, caps: ['round', 'round'], col: K0(m.wood, 0.14, 9) },
            ),
          ),
          I,
        );
      for (let b = 0; b < 4; b++) {
        const z = -0.55 + b * 0.37,
          F = 0.075;
        (a(
          l0(
            [
              [z, 1.13, F],
              [z + 0.02, 0.86, F],
              [z + 0.07, 0.62, F],
              [z + 0.14, 0.44, F],
            ],
            [
              [0, 0.028, 0.006],
              [0.85, 0.024, 0.005],
              [1, 0.004, 0.002],
            ],
            {
              seg: 4,
              res: 0.2,
              up: [0, 0, 1],
              caps: ['none', 'round'],
              col: (e0, u0) => (Math.cos(u0) > 0.7 ? 12104876 : m.ironLight),
            },
          ),
          I,
          { outline: x0, cast: !1 },
        ),
          a(b0(0.11, 0.018, 0.035, 0.006, m.gold), u(z, 1.15, F, 0, 0, 0, I), { outline: !1, cast: !1 }),
          a(
            we(
              l0(
                [
                  [z, 1.16, F],
                  [z, 1.3, F],
                ],
                [
                  [0, 0.016],
                  [1, 0.014],
                ],
                { seg: 5, steps: 2, caps: ['none', 'none'], col: m.leatherDark },
              ),
              0.9,
              0.05,
            ),
            I,
            { outline: !1, cast: !1 },
          ),
          a(
            f0(
              [
                [0, 0],
                [0.022, 0.005],
                [0.02, 0.03],
                [0, 0.036],
              ],
              6,
              m.gold,
            ),
            u(z, 1.3, F, 0, 0, 0, I),
            { outline: !1, cast: !1, min: 'high' },
          ));
      }
      for (let b = 0; b < 2; b++) {
        const z = -0.3 + b * 0.6,
          F = 0.09 + b * 0.03;
        (a(
          y0(
            l0(
              [
                [z - 0.6, 1.57, F],
                [z - 0.5, 1.52, F],
                [z - 0.3, 1.63, F],
                [z, 1.73, F],
                [z + 0.3, 1.63, F],
                [z + 0.5, 1.52, F],
                [z + 0.6, 1.57, F],
              ],
              [
                [0, 0.012],
                [0.15, 0.02],
                [0.5, 0.03],
                [0.85, 0.02],
                [1, 0.012],
              ],
              {
                seg: 4,
                res: 0.3,
                caps: ['round', 'round'],
                col: (e0) =>
                  e0 < 0.05 || e0 > 0.95 ? m.bone : e0 > 0.45 && e0 < 0.55 ? m.leatherDark : 5913120,
              },
            ),
            0.7,
          ),
          I,
          { outline: x0, cast: !1 },
        ),
          a(
            l0(
              [
                [z - 0.6, 1.57, F],
                [z + 0.6, 1.57, F],
              ],
              0.004,
              { seg: 3, steps: 1, caps: ['none', 'none'], col: 14208178 },
            ),
            I,
            { outline: !1, cast: !1, min: 'high' },
          ));
      }
      const A = f0(
          [
            [0.012, -0.5],
            [0.03, -0.35],
            [0.046, -0.1],
            [0.03, 0.2],
            [0, 0.5],
          ],
          6,
          m.ironLight,
        ),
        G = f0(
          [
            [0, -0.5],
            [0.04, -0.3],
            [0.05, 0.2],
            [0.018, 0.5],
          ],
          6,
          m.red,
        );
      for (let b = 0; b < 2; b++) {
        const z = [1.04 + b * 0.16, 0, 0.36],
          F = [0.9 + b * 0.13, 2.42, -0.02],
          e0 = [F[0] - z[0], F[1] - z[1], F[2] - z[2]],
          u0 = Math.hypot(...e0),
          v0 = e0.map((n0) => n0 / u0);
        (a(
          y0(
            l0(
              [z, F],
              [
                [0, 0.024],
                [1, 0.02],
              ],
              { seg: 5, res: 0.6, caps: ['none', 'none'], col: m.wood },
            ),
          ),
          I,
          { cast: !1 },
        ),
          a(
            A,
            I.clone().multiply(
              j0(
                F,
                F.map((n0, r0) => n0 + v0[r0] * 0.34),
              ),
            ),
            { outline: x0, cast: !1 },
          ),
          a(
            G,
            I.clone().multiply(
              j0(
                F.map((n0, r0) => n0 - v0[r0] * 0.16),
                F,
              ),
            ),
            { outline: !1, cast: !1, min: 'high' },
          ));
      }
      (a(
        we(
          f0(
            [
              [0, 0.075],
              [0.18, 0.068],
              [0.3, 0.035],
              [0.345, 0],
              [0.32, -0.006],
              [0, 0],
            ],
            12,
            (b) => (b > 0.5 ? m.iron : m.leather),
          ),
          0.9,
          0.12,
        ),
        u(-1.06, 0.4, 0.2, 0.2, Math.PI / 2 - 0.3, 0, I),
      ),
        a(
          tt(
            f0(
              [
                [0, 0.06],
                [0.05, 0.05],
                [0.07, 0],
                [0, 0],
              ],
              8,
              m.gold,
            ),
            'engrave',
            0.06,
            { k: 0.85 },
          ),
          u(-1.06, 0.4, 0.2, 0.2, Math.PI / 2 - 0.3, 0, I).multiply(a0([0, 0.07, 0])),
          { outline: !1, min: 'high' },
        ));
      const U = a0([1.6, 0, -2.6], [0, 0, 0]).premultiply(d);
      for (const b of [-1, 1])
        a(y0(b0(1.1, 0.36, 0.05, 0.012, m.woodDark)), u(0, 0.21, b * 0.225, 0, 0, 0, U));
      for (const b of [-1, 1])
        a(y0(b0(0.05, 0.36, 0.42, 0.012, m.woodDark)), u(b * 0.53, 0.21, 0, 0, 0, 0, U), { outline: !1 });
      for (const b of [-1, 1])
        a(b0(0.12, 0.05, 0.56, 0.01, m.woodDark), u(b * 0.4, 0.025, 0, 0, 0, 0, U), {
          outline: !1,
          min: 'high',
        });
      for (const b of [-1, 1])
        a(b0(0.03, 0.37, 0.47, 0.005, m.iron), u(b * 0.3, 0.21, 0, 0, 0, 0, U), { outline: !1, min: 'high' });
      (a(b0(1.01, 0.02, 0.4, 0, 2901584), u(0, 0.33, 0, 0, 0, 0, U), { outline: !1, cast: !1, gloss: 1 }),
        a(
          f0(
            [
              [0, 0],
              [0.52, 0],
              [0.45, 0.1],
              [0.28, 0.27],
              [0.08, 0.35],
              [0, 0.36],
            ],
            10,
            (b, z) => (Math.sin(z * 4 + b * 9) > 0 ? 2235418 : 3813932),
          ),
          u(-0.9, 0, -3.2),
          { outline: x0 },
        ),
        a(
          Me(
            f0(
              [
                [0, 0],
                [0.18, 0],
                [0.22, 0.04],
                [0.24, 0.28],
                [0.25, 0.31],
                [0.22, 0.3],
                [0, 0.29],
              ],
              10,
              (b) => (b > 0.75 ? 2235418 : m.straw),
            ),
            0.85,
            0.06,
          ),
          u(-0.2, 0, -3.45),
        ),
        L(M, w, 1.15));
      const [q, t0] = x(1.5, -0.9),
        [$, j] = x(-1.7, -1.75),
        [O, E] = x(1.6, -2.6);
      (L(q, t0, 0.45), L($, j, 0.6), L(O, E, 0.6));
    }
    W(...x(0, -2.4), 1.6, 2.2);
  }
  const cn = 8,
    ln = (() => {
      const t = Nt(128 * cn, 320),
        e = t.getContext('2d'),
        o = H0(5151),
        f = (a, M, w, y, v) => {
          (e.save(),
            e.translate(a * 128, 0),
            e.beginPath(),
            e.rect(0, 0, 128, 320),
            e.clip(),
            (e.fillStyle = M),
            e.fillRect(0, 0, 110, 320),
            (e.fillStyle = w));
          for (let T = 0; T < 9; T++) {
            const I = (T / 9) * 320;
            (e.beginPath(), e.moveTo(110, I), e.lineTo(128, I + 17.8), e.lineTo(110, I + 35.6), e.fill());
          }
          if (
            (e.fillRect(0, 0, 110, 12),
            e.fillRect(0, 308, 110, 12),
            e.fillRect(102, 0, 8, 320),
            y(e, 55, 140),
            v)
          ) {
            e.globalCompositeOperation = 'destination-out';
            for (let T = 0; T < 7; T++)
              (e.beginPath(),
                e.ellipse(10 + o() * 90, 40 + o() * 250, 3 + o() * 6, 4 + o() * 11, o() * 3, 0, c0),
                e.fill());
            (e.beginPath(), e.moveTo(0, 320));
            for (let T = 0; T <= 128; T += 8) e.lineTo(T, 288 + o() * 32);
            (e.lineTo(128, 320), e.closePath(), e.fill(), (e.globalCompositeOperation = 'source-over'));
          }
          e.restore();
        };
      (f(0, '#8a2a22', '#b48c40', (a, M, w) => {
        ((a.strokeStyle = '#c49a48'),
          (a.fillStyle = '#c49a48'),
          (a.lineWidth = 6),
          a.beginPath(),
          a.arc(M, w, 40, 0, c0),
          a.stroke(),
          a.beginPath(),
          a.moveTo(M - 14, w - 26),
          a.quadraticCurveTo(M + 2, w - 30, M + 12, w - 12),
          a.lineTo(M + 26, w + 8),
          a.quadraticCurveTo(M + 28, w + 16, M + 18, w + 16),
          a.lineTo(M + 2, w + 6),
          a.quadraticCurveTo(M - 8, w + 14, M - 12, w + 30),
          a.lineTo(M - 24, w + 30),
          a.quadraticCurveTo(M - 22, w - 6, M - 14, w - 26),
          a.fill(),
          a.beginPath(),
          a.moveTo(M - 10, w - 26),
          a.lineTo(M - 6, w - 38),
          a.lineTo(M - 2, w - 25),
          a.fill(),
          (a.fillStyle = '#8a2a22'),
          a.beginPath(),
          a.arc(M + 4, w - 12, 3.5, 0, c0),
          a.fill(),
          (a.strokeStyle = '#c49a48'),
          (a.lineWidth = 4));
        for (let y = 0; y < 4; y++)
          (a.beginPath(),
            a.moveTo(M - 18 - y * 2, w - 20 + y * 12),
            a.lineTo(M - 28 - y * 2, w - 14 + y * 12),
            a.stroke());
        ((a.fillStyle = '#c49a48'), a.fillRect(M - 30, w + 70, 60, 7), a.fillRect(M - 30, w + 86, 60, 7));
      }),
        f(1, '#e8e0cc', '#8a2a22', (a, M, w) => {
          ((a.fillStyle = '#8a2a22'), a.fillRect(0, w - 10, 104, 20));
        }),
        f(
          2,
          '#1d1918',
          '#5a1a16',
          (a, M, w) => {
            ((a.strokeStyle = '#d8ccb0'),
              (a.lineWidth = 9),
              (a.lineCap = 'round'),
              a.beginPath(),
              a.moveTo(M, w + 60),
              a.lineTo(M, w - 50),
              a.moveTo(M - 30, w - 46),
              a.lineTo(M - 30, w - 10),
              a.quadraticCurveTo(M, w + 14, M + 30, w - 10),
              a.lineTo(M + 30, w - 46),
              a.moveTo(M - 20, w + 60),
              a.lineTo(M + 20, w + 60),
              a.stroke());
          },
          !0,
        ));
      const x = (a, M, w) => {
        a.fillStyle = '#e4ded0';
        for (const y of [-1, 1])
          (a.beginPath(),
            a.moveTo(M + y * 20, w - 16),
            a.quadraticCurveTo(M + y * 54, w - 28, M + y * 46, w - 70),
            a.quadraticCurveTo(M + y * 40, w - 36, M + y * 12, w - 28),
            a.closePath(),
            a.fill());
        (a.beginPath(),
          a.ellipse(M, w - 4, 28, 28, 0, 0, c0),
          a.fill(),
          a.fillRect(M - 16, w + 14, 32, 20),
          (a.fillStyle = '#1a0d0c'));
        for (const y of [-1, 1]) (a.beginPath(), a.ellipse(M + y * 11, w - 2, 7, 9, 0, 0, c0), a.fill());
        (a.beginPath(), a.moveTo(M - 4, w + 12), a.lineTo(M + 4, w + 12), a.lineTo(M, w + 4), a.fill());
      };
      return (
        ht.forEach((a, M) => {
          const [w, y, v] = qn[a.id];
          f(3 + M, `rgb(${(w * 0.62) | 0},${(y * 0.62) | 0},${(v * 0.62) | 0})`, '#140b0a', x, !0);
        }),
        te(t, !1)
      );
    })(),
    fn = _t(16777215, { map: ln, side: In, alphaTest: 0.5 }),
    Re = 1 / cn,
    un = [],
    Ht = (t, e, o, f, d, x) =>
      un.push({
        at: t,
        dir: e,
        W: o,
        H: f,
        u0: d * Re,
        uw: Re * (110 / 128 + 18 / 128) * 0.999,
        seed: x,
        amp: 1,
        droop: 0.15,
      });
  function Ne(t, e, o) {
    g.add(
      l0(
        [
          [t, -0.05, e],
          [t, 6.2, e],
        ],
        [
          [0, 0.1],
          [0.12, 0.085],
          [1, 0.065],
        ],
        {
          seg: 8,
          steps: 6,
          caps: ['none', 'flat'],
          col: (y) =>
            y > 0.86 && y < 0.88
              ? 12358212
              : y > 0.9
                ? 10121254
                : y < 0.12
                  ? m.woodDark
                  : Z0.set(8268318).lerp(nt(m.woodDark), 0.25 + 0.2 * Math.sin(y * 40)),
        },
      ),
      h.vc,
      { outline: x0, gloss: 0.5 },
    );
    const a = f0(
      [
        [0, 0],
        [0.065, 0.08],
        [0.085, 0.24],
        [0.06, 0.44],
        [0.025, 0.6],
        [0, 0.7],
      ],
      8,
      12358212,
    );
    g.add(a, h.vc, { pos: [t, 6.2 + 0.08, e], rot: [0, o, 0], scale: [1, 1, 0.4], outline: !1 });
    const M = [Math.cos(o + Math.PI / 2), Math.sin(o + Math.PI / 2)];
    for (const y of [-1, 1])
      g.add(
        l0(
          [
            [t, 6.2 + 0.1, e],
            [t + M[0] * y * 0.2, 6.2 + 0.14, e + M[1] * y * 0.2],
            [t + M[0] * y * 0.24, 6.2 + 0.4, e + M[1] * y * 0.24],
            [t + M[0] * y * 0.17, 6.2 + 0.55, e + M[1] * y * 0.17],
          ],
          [
            [0, 0.03],
            [0.8, 0.022],
            [1, 0],
          ],
          { seg: 4, res: 0.16, caps: ['none', 'none'], col: 12358212 },
        ),
        h.vc,
        { outline: !1, cast: !1 },
      );
    (g.add($t(0.09, 0.025, 12358212, 5, 12), h.vc, {
      pos: [t, 6.2 + 0.05, e],
      rot: [Math.PI / 2, 0, 0],
      outline: !1,
    }),
      g.add(
        f0(
          [
            [0, -0.03],
            [0.2, -0.03],
            [0.21, 0],
            [0.2, 0.03],
            [0, 0.04],
          ],
          12,
          12358212,
        ),
        h.vc,
        { pos: [t, 6.2 - 0.05, e], outline: !1 },
      ));
    const w = 11;
    for (let y = 0; y < w; y++) {
      const v = (y / w) * c0,
        T = 0.12,
        I = 0.75 + 0.1 * Math.sin(y * 2.3);
      g.add(
        l0(
          [
            [t + Math.cos(v) * T, 6.2 - 0.08, e + Math.sin(v) * T],
            [t + Math.cos(v) * T * 1.6, 6.2 - 0.08 - I * 0.5, e + Math.sin(v) * T * 1.6],
            [t + Math.cos(v) * T * 1.5, 6.2 - 0.08 - I, e + Math.sin(v) * T * 1.5],
          ],
          [
            [0, 0.06, 0.05],
            [0.5, 0.055, 0.04],
            [1, 0, 0],
          ],
          { seg: 4, res: 0.3, caps: ['none', 'none'], col: (A) => (A > 0.75 ? 13156016 : 15788250) },
        ),
        h.vc,
        { outline: y % 3 ? !1 : x0, cast: y % 3 === 0, min: y % 2 ? 'mid' : void 0 },
      );
    }
    (g.add(
      f0(
        [
          [0, 0],
          [0.16, 0.02],
          [0.2, 0.12],
          [0.15, 0.22],
          [0, 0.25],
        ],
        10,
        15788250,
      ),
      h.vc,
      { pos: [t, 6.2 - 0.3, e], outline: x0 },
    ),
      g.add(
        l0(
          [
            [t, 6.2 - 0.85, e],
            [t + Math.cos(o) * 1.75, 6.2 - 0.85, e + Math.sin(o) * 1.75],
          ],
          [
            [0, 0.035],
            [1, 0.03],
          ],
          { seg: 6, steps: 3, caps: ['flat', 'round'], col: m.woodDark },
        ),
        h.vc,
        { outline: !1 },
      ),
      g.add(
        l0(
          [
            [t, 6.2 - 0.92, e],
            [t, 6.2 - 0.78, e],
          ],
          0.075,
          { seg: 7, steps: 2, caps: ['round', 'round'], col: 10121254 },
        ),
        h.vc,
        { outline: !1, min: 'mid' },
      ));
    {
      const y = H0(Math.round(t * 17 + e * 5));
      for (let v = 0; v < 5; v++) {
        const T = (v / 5) * c0 + y();
        g.add(en[v % 3], h.vc, {
          pos: [t + Math.cos(T) * 0.22, -0.02, e + Math.sin(T) * 0.22],
          rot: [0, y() * 3, 0],
          scale: [0.16, 0.13, 0.15],
          color: v % 2 ? 10130052 : 8288108,
          outline: !1,
          cast: !1,
          min: 'mid',
        });
      }
    }
    (Ht(
      [t + Math.cos(o) * 0.1, 6.2 - 0.9, e + Math.sin(o) * 0.1],
      [Math.cos(o), Math.sin(o)],
      1.6,
      3.4,
      0,
      i() * 6,
    ),
      W(t, e, 0.35, 6.2 * 0.5));
  }
  function wo(t, e, o = 4.8) {
    (C0([t, 0, e], [t, o, e], 0.08, m.feltDarker, { r1: 0.065 }),
      i0(new ft(0.1, 0.7, 4), m.ironLight, [t, o + 0.38, e], { outline: x0 }));
    for (const f of [-1, 1])
      i0(new ft(0.05, 0.42, 4), m.ironLight, [t + f * 0.2, o + 0.2, e], {
        rot: [0, 0, -f * 0.25],
        outline: !1,
      });
    i0(new at(0.28, 0.28, 0.05, 12), m.iron, [t, o - 0.05, e], { outline: x0 });
    for (let f = 0; f < 10; f++) {
      const d = (f / 10) * c0;
      i0(new ft(0.08, 1.05, 4), m.hair, [t + Math.cos(d) * 0.17, o - 0.62, e + Math.sin(d) * 0.17], {
        rot: [Math.PI + Math.sin(d) * 0.22, 0, Math.cos(d) * 0.22],
        outline: !1,
      });
    }
    (i0(new X0(0.22, 8, 6), m.hair, [t, o - 0.2, e], { outline: x0 }), W(t, e, 0.3, o * 0.5));
  }
  function hn(t, e, o, f) {
    const d = a0([t, 0, e], [0, f, 0]);
    g.add(new at(o, o * 1.04, 1.15, 14, 1, !0), h.vc, {
      parent: d,
      pos: [0, 0.57, 0],
      color: m.feltDark,
      outline: J0,
    });
    const x = f0(
      [
        [o * 1.08, 1.14],
        [o * 1.04, 1.22],
        [o * 0.9, 1.38],
        [o * 0.85, 1.42],
        [0.42, 1.98],
        [0.24, 2.12],
        [0, 2.12],
      ],
      20,
      (u, a) =>
        u < 0.28
          ? 11089718
          : u < 0.4 || u > 0.72
            ? 13931335
            : Math.round((a * 10) / Math.PI) % 2
              ? 5585488
              : 4469832,
    );
    (g.add(x, h.vc, { parent: d, outline: J0 }),
      g.add(new Q0(o * 1.01, 0.05, 3, 16), h.vc, {
        parent: d,
        pos: [0, 0.95, 0],
        rot: [Math.PI / 2, 0, 0],
        color: m.redDark,
        outline: !1,
      }),
      g.add(new Q0(o * 1.03, 0.05, 3, 16), h.vc, {
        parent: d,
        pos: [0, 0.3, 0],
        rot: [Math.PI / 2, 0, 0],
        color: m.redDark,
        outline: !1,
        min: 'mid',
      }),
      g.add(new at(0.2, 0.24, 0.12, 8), h.vc, {
        parent: d,
        pos: [0, 2.13, 0],
        color: m.woodDark,
        outline: !1,
      }),
      g.add(w0(0.62, 0.95, 0.08), h.vc, { parent: d, pos: [0, 0.48, o + 0.02], color: 5904918 }),
      L(t, e, o),
      W(t, e, o, 1.8));
  }
  function dn(t, e, o, f) {
    C0([t, 0, e], [t, 0.9, e], 0.07, m.iron);
    for (let x = 0; x < 3; x++) {
      const u = (x / 3) * c0;
      C0(
        [t + Math.cos(u) * 0.4, 0, e + Math.sin(u) * 0.4],
        [t + Math.cos(u) * 0.1, 0.75, e + Math.sin(u) * 0.1],
        0.03,
        m.iron,
        { outline: !1 },
      );
    }
    (i0(new at(0.5, 0.25, 0.4, 10, 1, !0), m.iron, [t, 1.1, e], { outline: J0 }),
      Ue(t, 1.27, e, 0.42, !0),
      Yo(t, 1.2, e, 0.48, br[o] || null));
    const d = { kim: [0.9, 0.85, 0.5], hoa: [1, 0.35, 0.12], thuy: [0.25, 0.5, 1], moc: [0.35, 0.9, 0.4] }[
      o
    ] || [1, 0.5, 0.16];
    (le(t, e, 2.4, d),
      Oe.push({ x: t, y: 1.7, z: e, kind: 'fire', size: 0.6, element: o, place: `king:${f.type}` }),
      L(t, e, 0.45));
  }
  const Be = [...rn];
  function Ue(t, e, o, f, d = !1) {
    Be.push(
      d ? { g: new Jt(f, 10), m: a0([t, e, o], [-Math.PI / 2, 0, 0]) } : { g: fe(f, 8, 6), m: a0([t, e, o]) },
    );
  }
  for (let t = 0; t < 8; t++) {
    const e = ((t + 0.5) * c0) / 8,
      o = Math.cos(e) * 5.61,
      f = Math.sin(e) * 5.61,
      d = { outline: !1, cast: !1 };
    (i0(
      f0(
        [
          [0.35, 0],
          [0.35, 0.15],
          [0.26, 0.23],
          [0.18, 0.32],
          [0.13, 0.8],
          [0.24, 0.92],
          [0.29, 0.97],
          [0.28, 1.04],
        ],
        8,
        (u) => (u < 0.36 ? 5653585 : u > 0.74 ? 13275713 : 1530213),
      ),
      void 0,
      [o, 0, f],
      d,
    ),
      Be.push({ g: new at(0.224, 0.224, 0.48, 8), m: a0([o, 1.28, f]) }));
    for (let u = 0; u < 4; u++) {
      const a = (u * c0) / 4;
      i0(V0(0.023, 0.023, 4), 4729138, [o + Math.cos(a) * 0.23, 1.28, f + Math.sin(a) * 0.23], {
        ...d,
        scale: [1, 0.49, 1],
      });
    }
    (i0(
      f0(
        [
          [0.32, 1.5],
          [0.34, 1.56],
          [0.23, 1.6],
          [0.09, 1.74],
          [0.085, 1.84],
          [0, 1.94],
        ],
        8,
        (u) => (u < 0.28 || u > 0.76 ? 15183184 : 1333344),
      ),
      void 0,
      [o, 0, f],
      d,
    ),
      le(o, f, 2.35, [0.69, 0.25, 0.06]),
      uo.push({
        g: new ge(2.15, 2.15),
        m: a0([o + 0.14, 1.44, f + 0.14], [-0.73, Math.PI / 4, 0, 'YXZ']),
        c: new k0(0.65, 0.22, 0.036),
      }));
  }
  yield;
  for (const [t, e, o] of P) _e.push(ks(t, e, o));
  (yield* ze(24.6, -2.6, 24.6, 6.2, -1, [m.horseBay, m.horseDun, m.horseGrey, m.horseChestnut], {
    cloth: [m.red, m.blue, null],
  }),
    yield,
    zt(18.4, 8.8, 0.5, 'felt'),
    ue(27.4, 9.4, 0.3),
    Ge(21.6, -3.8, 3),
    yield);
  {
    (i0(new at(0.95, 1.05, 0.7, 12, 1, !0), m.stone, [4.2, 0.35, -21.6], { outline: J0 }),
      i0(new Q0(1, 0.12, 5, 14), m.stoneDark, [4.2, 0.7, -21.6], { rot: [Math.PI / 2, 0, 0] }),
      i0(new Jt(0.9, 12), 1712680, [4.2, 0.45, -21.6], { rot: [-Math.PI / 2, 0, 0], outline: !1, cast: !1 }));
    const o = 4.2 + 1.9,
      f = -21.6 - 0.4;
    C0([o, 0, f], [o, 2.7, f], 0.1, m.woodDark);
    for (const u of [-1, 1]) C0([o, 2.6, f], [o, 3, f + u * 0.22], 0.05, m.woodDark, { outline: !1 });
    const d = [4.2 - 0.1, 4.25, -21.6],
      x = [o + 2.6, 1.55, f - 0.6];
    (C0(d, x, 0.07, m.wood, { r1: 0.1 }),
      i0(Ce[1], m.stoneDark, [x[0] + 0.15, x[1] - 0.15, x[2]], { scale: 0.42 }),
      C0(d, [4.2 - 0.1, 1.45, -21.6], 0.015, 5916214, { outline: !1, cast: !1 }),
      i0(new at(0.2, 0.15, 0.3, 8), m.woodDark, [4.2 - 0.1, 1.3, -21.6]),
      i0(w0(1.6, 0.3, 0.5), m.woodDark, [4.2 - 0.2, 0.15, -21.6 + 1.6], { rot: [0, 0.2, 0] }),
      i0(w0(1.45, 0.03, 0.38), 3824234, [4.2 - 0.2, 0.3, -21.6 + 1.6], { rot: [0, 0.2, 0], outline: !1 }),
      L(4.2, -21.6, 1.15),
      L(o, f, 0.3),
      L(4.2 - 0.2, -21.6 + 1.6, 0.6),
      W(4.2, -21.6, 1, 1.2));
  }
  (Jo(-4.2, -26.4, 0.25, 'meat'),
    yield,
    zt(9.6, -27.4, -0.6, 'goods'),
    ue(-5.4, -21.2, 1.4, 2),
    yield,
    yield* ze(-24.6, 2.6, -24.6, -6.2, -1, [m.horseDun, m.horseBlack, m.horseBay, m.horseGrey], {
      cloth: [m.blue, null, m.red],
      camel: !0,
    }),
    Jo(-16.6, -9.4, 0.9, 'hides'),
    yield,
    zt(-29.6, -8.4, 2.2, 'felt'),
    ue(-19.4, 4.6, -0.4),
    Ge(-27.6, 4.6, 2),
    yield,
    zt(-9.4, 24.6, 2.6, 'goods'),
    ue(-6.2, 28.6, 0.9),
    Ge(4.6, 22.6, 3),
    Mt('stool', [3.4, 0, 20.2], -0.32),
    Mt('stool', [-0.4, 0, 20.4], 0.41),
    Mt('teaTray', [2.91, 0, 17.76], 0.36, { cast: !1 }),
    Mt('kettle', [3.02, 0.042, 17.72], 0.31),
    yield,
    Ne(29.6, 4.6, Math.PI * 0.25),
    yield,
    Ne(5.6, -30.6, Math.PI * 0.75),
    yield,
    Ne(-30.4, -4.4, -Math.PI * 0.25),
    yield,
    Ne(-4.4, 31.4, -Math.PI * 0.75));
  for (const [t, e] of [
    [29.6, 4.6],
    [5.6, -30.6],
    [-30.4, -4.4],
    [-4.4, 31.4],
  ])
    Vt(t, e, 0.3) && L(t, e, 0.3);
  yield;
  const Cs = (t, e, o) => {
    const f = e - t.x,
      d = o - t.z,
      x = Math.hypot(f, d);
    return x > 1e-6 ? (f + d) / (Math.SQRT2 * x) : 0;
  };
  for (const t of wt) {
    yield;
    const e = Yn[t.type],
      o = Math.sign(t.x) * Pt,
      f = Math.sign(t.z) * Pt,
      d = -f,
      x = o,
      u = (w, y) => [t.x + o * w + d * y, t.z + f * w + x * y],
      a = o + f > 1,
      M = (w, y) => Ie(t.x - w, t.z - y);
    if (a) {
      for (const v of [-1, 1]) wo(...u(-0.5, v * 8.6));
      for (const v of [-1, 1]) {
        const [T, I] = u(1.5, v * 12.4);
        hn(T, I, 1.8, M(T, I));
      }
      for (const v of [-1, 1]) dn(...u(1.2, v * 6.2), e, t);
      const [w, y] = u(-0.5, 8.6);
      Ht([w, 4.2, y], [o, f], 1.4, 2.6, 2, i() * 6);
    } else {
      for (const v of [-1, 1]) wo(...u(7.4, v * 4.8));
      for (const v of [-1, 1]) {
        const [T, I] = u(11.6, v * 6.4);
        hn(T, I, 1.9, M(T, I));
      }
      for (const v of [-1, 1]) dn(...u(5.9, v * 2.9), e, t);
      const [w, y] = u(7.4, 4.8);
      Ht([w, 4.2, y], [-d, -x], 1.4, 2.6, 2, i() * 6);
    }
    if (t.type === 'kingArcher') {
      for (const v of [-2.8, 0, 2.8]) {
        const [T, I] = u(7, v),
          A = M(T, I),
          G = a0([T, 0, I], [0, A, 0]);
        for (const q of [-0.45, 0.45])
          g.add(V0(0.05, 0.05, 5), h.vc, {
            parent: G,
            matrix: j0([q, 0, -0.5], [q * 0.7, 1.7, 0.05]),
            color: m.woodDark,
            outline: !1,
          });
        const U = a0([0, 1.15, 0.05], [-0.25, 0, 0]);
        g.add(new at(0.72, 0.72, 0.32, 16), h.vc, {
          parent: G,
          matrix: U.clone().multiply(a0(null, [Math.PI / 2, 0, 0])),
          color: m.straw,
          outline: J0,
        });
        for (const [q, t0] of [
          [0.6, 15261900],
          [0.42, 2763306],
          [0.24, m.red],
        ])
          g.add(new Jt(q, 16), h.vc, {
            parent: G,
            matrix: U.clone().multiply(a0([0, 0, 0.165 + (0.6 - q) * 0.02])),
            color: t0,
            outline: !1,
            cast: !1,
          });
        for (let q = 0; q < 4; q++) {
          const t0 = i() * c0,
            $ = i() * 0.45;
          g.add(V0(0.018, 0.018, 3), h.vc, {
            parent: G,
            matrix: U.clone().multiply(
              j0(
                [Math.cos(t0) * $, Math.sin(t0) * $, 0.1],
                [Math.cos(t0) * $ + (i() - 0.5) * 0.2, Math.sin(t0) * $ + (i() - 0.5) * 0.2, 0.75],
              ),
            ),
            color: m.woodLight,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        }
        L(T, I, 0.6);
      }
      const [w, y] = u(9.6, 0);
      C0([w, 0, y], [w, 6.4, y], 0.09, m.woodDark);
      for (let v = 0; v < 14; v++) {
        const T = (v / 14) * c0;
        i0(
          new ft(0.11, 1, 4),
          v % 2 ? 3811872 : 15261904,
          [w + Math.cos(T) * 0.35, 6.55, y + Math.sin(T) * 0.35],
          { rot: [Math.sin(T) * 0.55, 0, -Math.cos(T) * 0.55], scale: [1, 1, 0.35], outline: !1 },
        );
      }
      i0(new X0(0.2, 8, 6), m.gold, [w, 6.4, y], { outline: x0 });
      for (let v = 0; v < 3; v++)
        i0(w0(0.07, 1.4, 0.02), [m.gold, 15261900, m.red][v], [w + (v - 1) * 0.12, 5.6, y], {
          outline: !1,
          min: 'mid',
        });
      L(w, y, 0.3);
    } else if (t.type === 'kingLancer') {
      const [w, y] = u(8.2, -4),
        [v, T] = u(8.2, 4);
      yield* ze(w, y, v, T, 1, [m.horseBlack, m.horseChestnut, m.horseBlack], { cloth: [7217694], far: !0 });
      for (const U of [-1, 1]) {
        const [q, t0] = u(3.2, U * 6.6),
          $ = a0([q, 0, t0], [0, M(q, t0), 0]);
        for (const j of [-0.8, 0.8])
          g.add(w0(0.1, 1.3, 0.1), h.vc, { parent: $, pos: [j, 0.65, 0], color: m.woodDark });
        g.add(V0(0.04, 0.04, 5), h.vc, {
          parent: $,
          matrix: j0([-0.9, 1.15, 0], [0.9, 1.15, 0]),
          color: m.wood,
          outline: !1,
        });
        for (let j = 0; j < 5; j++) {
          const O = -0.6 + j * 0.3;
          (g.add(V0(0.03, 0.03, 4), h.vc, {
            parent: $,
            matrix: j0([O, 0, -0.45], [O + 0.05, 3.1, 0.25]),
            color: m.woodDark,
            outline: !1,
          }),
            g.add(new ft(0.05, 0.3, 4), h.vc, {
              parent: $,
              pos: [O + 0.05, 3.25, 0.28],
              rot: [0.22, 0, 0],
              color: m.ironLight,
              outline: !1,
            }),
            g.add(new ft(0.07, 0.22, 5), h.vc, {
              parent: $,
              pos: [O + 0.05, 2.98, 0.22],
              rot: [Math.PI, 0, 0],
              color: m.red,
              outline: !1,
              min: 'mid',
            }));
        }
        L(q, t0, 0.8);
      }
      const [I, A] = u(6.5, 0),
        G = a0([I, 0, A], [0, M(I, A) + Math.PI / 2, 0]);
      g.add(V0(0.07, 0.07, 6), h.vc, {
        parent: G,
        matrix: j0([-2.4, 0.62, 0], [2.4, 0.62, 0]),
        color: m.wood,
      });
      for (const U of [-2.2, 0, 2.2])
        g.add(w0(0.12, 0.62, 0.12), h.vc, { parent: G, pos: [U, 0.31, 0], color: m.woodDark, outline: !1 });
      for (let U = 0; U < 4; U++) {
        const q = -1.65 + U * 1.1;
        (g.add(w0(0.55, 0.16, 0.62), h.vc, { parent: G, pos: [q, 0.74, 0], color: m.leatherDark }),
          g.add(w0(0.5, 0.22, 0.08), h.vc, {
            parent: G,
            pos: [q, 0.88, 0.27],
            color: m.leather,
            outline: !1,
          }));
        for (const t0 of [-1, 1])
          g.add(w0(0.5, 0.42, 0.04), h.vc, {
            parent: G,
            pos: [q, 0.5, t0 * 0.33],
            rot: [t0 * 0.12, 0, 0],
            color: U % 2 ? 7232058 : 5130822,
            outline: !1,
            faceColor: ($, j) => ve.set(Math.round(j * 9) % 2 ? 5917236 : 9074256),
          });
      }
      L(I, A, 1.2);
    } else if (t.type === 'kingShaman') {
      const [w, y] = u(9, 0),
        v = [];
      for (let G = 0; G < 46; G++) {
        const U = G / 46,
          q = U * 2.1,
          t0 = (1 - U) * 2 + 0.25,
          $ = G * 2.4;
        v.push({
          p: [w + Math.cos($) * t0 * (0.6 + i() * 0.4), q + 0.15, y + Math.sin($) * t0 * (0.6 + i() * 0.4)],
          r: [i(), i() * 3, i()],
          s: 0.3 + (1 - U) * 0.35,
          c: [m.stone, m.stoneDark, 11049608][G % 3],
        });
      }
      (g.addInst(Ce[2], h.plain, v, { outline: x0 }),
        g.addLow(
          Ce[2],
          v.filter((G, U) => U % 2 === 0),
        ),
        i0(new ft(2.1, 2.2, 9), m.stoneDark, [w, 1, y], { outline: !1, cast: !0 }),
        C0([w, 1.5, y], [w, 5, y], 0.07, m.woodDark));
      for (let G = 0; G < 6; G++) {
        const U = (G / 6) * c0;
        C0(
          [w, 3.2 + (G % 3) * 0.5, y],
          [w + Math.cos(U) * 0.9, 4 + (G % 3) * 0.5, y + Math.sin(U) * 0.9],
          0.03,
          m.woodDark,
          { outline: !1 },
        );
      }
      for (let G = 0; G < 12; G++) {
        const U = (G / 12) * c0,
          q = 0.45 + (G % 3) * 0.2,
          t0 = 3.3 + (G % 4) * 0.35;
        i0(
          w0(0.14, 1.1, 0.02),
          G % 4 === 3 ? 15261900 : G % 2 ? m.silk : m.blue,
          [w + Math.cos(U) * q, t0 - 0.5, y + Math.sin(U) * q],
          { rot: [0.15, U, 0.1], outline: !1, cast: !1 },
        );
      }
      L(w, y, 2);
      const [T, I] = u(6.6, 3.4),
        A = a0([T, 0, I], [0, M(T, I), 0]);
      for (const G of [-1, 1])
        g.add(w0(0.12, 2.2, 0.12), h.vc, { parent: A, pos: [G, 1.1, 0], color: m.redDark });
      (g.add(w0(2.2, 0.12, 0.12), h.vc, { parent: A, pos: [0, 2.2, 0], color: m.redDark, outline: !1 }),
        g.add(new at(0.85, 0.85, 0.18, 20), h.vc, {
          parent: A,
          pos: [0, 1.25, 0],
          rot: [Math.PI / 2, 0, 0],
          color: 14206106,
          outline: J0,
        }),
        g.add(new Q0(0.86, 0.05, 4, 20), h.vc, {
          parent: A,
          pos: [0, 1.25, 0.1],
          color: m.redDark,
          outline: !1,
        }),
        g.add(new Jt(0.32, 12), h.vc, {
          parent: A,
          pos: [0, 1.25, 0.1],
          color: m.blue,
          outline: !1,
          cast: !1,
        }));
      for (let G = 0; G < 6; G++) {
        const U = (G / 6) * c0;
        g.add(w0(0.06, 0.4, 0.01), h.vc, {
          parent: A,
          pos: [Math.cos(U) * 0.55, 1.25 + Math.sin(U) * 0.55, 0.1],
          rot: [0, 0, U + Math.PI / 2],
          color: 9054752,
          outline: !1,
          cast: !1,
          min: 'mid',
        });
      }
      L(T, I, 0.7);
      for (const [G, U, q] of [
        [6.4, -3.6, 3],
        [10.6, 5.2, 3.6],
        [10.2, -5.4, 3.3],
      ]) {
        const [t0, $] = u(G, U);
        C0([t0, 0, $], [t0, q, $], 0.07, m.woodGrey);
        for (const j of [-1, 1])
          (C0([t0, q, $], [t0 + j * 0.55, q + 0.7, $ + 0.1], 0.04, m.bone, { outline: !1 }),
            C0([t0 + j * 0.3, q + 0.35, $ + 0.05], [t0 + j * 0.65, q + 0.45, $ - 0.2], 0.025, m.bone, {
              outline: !1,
              min: 'mid',
            }),
            C0([t0 + j * 0.45, q + 0.55, $ + 0.08], [t0 + j * 0.8, q + 0.95, $ + 0.25], 0.025, m.bone, {
              outline: !1,
              min: 'mid',
            }));
        (i0(w0(0.1, 0.7, 0.02), m.silk, [t0, q - 0.45, $ + 0.08], { outline: !1, cast: !1 }), L(t0, $, 0.25));
      }
    } else if (t.type === 'kingFalconer') {
      const [w, y] = u(9.4, 0);
      C0([w, 0, y], [w + 0.2, 3.4, y], 0.26, m.woodGrey, { r1: 0.18, seg: 7 });
      const v = [
        [0.2, 3.4, 0, 1.6, 5.4, 0.4],
        [0.2, 3.1, 0, -1.4, 4.6, -0.3],
        [0.1, 2.5, 0, -0.4, 4.2, 1.4],
        [1, 4.4, 0.2, 1.9, 4.8, -0.8],
        [-0.8, 4, -0.1, -1.6, 5.2, 0.6],
        [0.2, 3.4, 0, 0.5, 5.8, -0.4],
      ];
      for (const [T, I, A, G, U, q] of v) {
        C0([w + T, I, y + A], [w + G, U, y + q], 0.09, m.woodGrey, { r1: 0.04 });
        for (let t0 = 0; t0 < 2; t0++) {
          const $ = 0.5 + t0 * 0.3,
            j = w + T + (G - T) * $,
            O = I + (U - I) * $,
            E = y + A + (q - A) * $;
          i0(w0(0.05, 0.7, 0.015), t0 ? m.leather : m.red, [j, O - 0.35, E], {
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        }
      }
      L(w, y, 0.5);
      for (const T of [-3.2, 0, 3.2]) {
        const [I, A] = u(6.6, T),
          G = M(I, A);
        (C0([I, 0, A], [I, 1.55, A], 0.06, m.woodDark),
          i0(w0(0.9, 0.08, 0.08), m.wood, [I, 1.55, A], { rot: [0, G + Math.PI / 2, 0], outline: !1 }));
        const U = a0([I, 1.6, A], [0, G, 0]);
        (g.add(new X0(0.24, 8, 6), h.vc, {
          parent: U,
          pos: [0, 0.3, 0],
          scale: [1, 1.45, 0.9],
          rot: [0.2, 0, 0],
          color: 4862498,
        }),
          g.add(new X0(0.15, 8, 6), h.vc, { parent: U, pos: [0, 0.66, 0.06], color: 11569738 }),
          g.add(new X0(0.1, 6, 5), h.vc, {
            parent: U,
            pos: [0, 0.72, 0.08],
            scale: [1, 0.8, 1.1],
            color: m.redDark,
            outline: !1,
          }),
          g.add(new ft(0.05, 0.14, 4), h.vc, {
            parent: U,
            pos: [0, 0.62, 0.2],
            rot: [1.9, 0, 0],
            color: 3814448,
            outline: !1,
          }),
          g.add(new ft(0.14, 0.42, 5), h.vc, {
            parent: U,
            pos: [0, 0.02, -0.14],
            rot: [2.6, 0, 0],
            color: 3810840,
            outline: !1,
          }),
          L(I, A, 0.3));
      }
      for (const T of [-1, 1]) {
        const [I, A] = u(8.2, T * 6);
        C0([I, 0, A], [I, 3.3, A], 0.07, m.woodDark);
        for (let G = 0; G < 4; G++)
          i0(new ft(0.1, 0.8, 4), G % 2 ? 3811872 : 14209216, [I, 3 - G * 0.55, A], {
            rot: [0, G, 0.5 * (G % 2 ? 1 : -1)],
            scale: [1, 1, 0.3],
            outline: !1,
          });
        (i0(new X0(0.16, 8, 6), 4880954, [I, 3.4, A], { outline: x0 }), L(I, A, 0.25));
      }
    }
  }
  yield;
  const As = (() => {
      const t = Nt(256, 256),
        e = t.getContext('2d');
      (e.translate(128, 128),
        (e.strokeStyle = '#ffffff'),
        (e.fillStyle = '#ffffff'),
        (e.lineCap = 'round'),
        (e.lineWidth = 7),
        e.beginPath(),
        e.arc(0, 0, 118, 0, c0),
        e.stroke(),
        (e.lineWidth = 3),
        e.beginPath(),
        e.arc(0, 0, 98, 0, c0),
        e.stroke(),
        (e.lineWidth = 4),
        e.beginPath(),
        e.arc(0, 0, 40, 0, c0),
        e.stroke());
      for (let o = 0; o < 8; o++)
        (e.save(),
          e.rotate((o / 8) * c0),
          e.translate(0, -108),
          (e.lineWidth = 3.5),
          e.beginPath(),
          o % 2
            ? (e.moveTo(0, 7),
              e.lineTo(0, -7),
              e.moveTo(-6, -7),
              e.lineTo(-6, 0),
              e.quadraticCurveTo(0, 5, 6, 0),
              e.lineTo(6, -7))
            : (e.arc(0, 0, 5, 0, c0), e.moveTo(0, 5), e.lineTo(0, 9)),
          e.stroke(),
          e.restore());
      e.lineWidth = 5;
      for (let o = 0; o < 8; o++) {
        const f = (o / 8) * c0;
        (e.beginPath(),
          e.moveTo(Math.cos(f) * 40, Math.sin(f) * 40),
          e.lineTo(Math.cos(f) * 92, Math.sin(f) * 92),
          e.stroke());
      }
      return te(t, !1);
    })(),
    Lt = [],
    Xe = [];
  (ht.forEach((t, e) => {
    const [o, f] = t.pts[0],
      d = wt.find((O) => O.lane === e),
      x = t.pts[1][0] - o,
      u = t.pts[1][1] - f,
      a = Math.hypot(x, u),
      M = Math.atan2(u / a, x / a),
      w = [],
      y = (O, E, b, z, F = !1) => {
        for (const e0 of [E, E - 0.8, E + 1, E + 2.4])
          for (let u0 = 0; u0 <= 40; u0++) {
            const v0 = M + ((O + (u0 % 2 ? 1 : -1) * Math.ceil(u0 / 2) * 6) * Math.PI) / 180,
              n0 = o + Math.cos(v0) * e0,
              r0 = f + Math.sin(v0) * e0;
            if (
              !(It(n0, r0) < z + b) &&
              !re.some((h0) => Math.hypot(n0 - h0.x, r0 - h0.z) < h0.r + b + 0.6) &&
              !(F && d && Cs(d, n0, r0) > 0.35 && Math.hypot(n0 - d.x, r0 - d.z) < 16) &&
              !H.some(
                (h0) =>
                  Math.hypot(n0 - h0.x, r0 - h0.z) < h0.r + b && !(Math.hypot(h0.x - o, h0.z - f) < 0.5),
              ) &&
              !w.some(([h0, O0]) => Math.hypot(n0 - h0, r0 - O0) < 2.4)
            )
              return (w.push([n0, r0]), [n0, r0]);
          }
        return null;
      },
      v = [y(150, 7.6, 0.5, 3.4, !0), y(-150, 7.6, 0.5, 3.4, !0)].filter(Boolean),
      T = [y(140, 3.4, 0.4, 2.2), y(-140, 3.4, 0.4, 2.2)].filter(Boolean),
      I = [y(80, 5.2, 0.3, 3), y(-80, 5.2, 0.3, 3), y(180, 4.8, 0.3, 3)].filter(Boolean),
      A = [];
    (v.forEach(([O, E], b) => {
      wo(O, E, 6.4);
      const z = O - E < o - f ? 1 : -1,
        F = z * Pt,
        e0 = -z * Pt;
      (C0([O, 5.3, E], [O + F * 1.9, 5.3, E + e0 * 1.9], 0.04, m.feltDarker, { outline: !1 }),
        A.push({
          at: [O + F * 0.1, 5.25, E + e0 * 0.1],
          dir: [F, e0],
          W: 1.75,
          H: 3.6,
          u0: (3 + e) * Re,
          uw: Re * 0.999,
          seed: e * 2.1 + b,
          amp: 1,
          droop: 0.1,
        }),
        Vt(O, E, 0.3) ? L(O, E, 0.3) : J(O, E, 0.6));
    }),
      T.forEach(([O, E]) => {
        const b = Math.atan2(f - E, o - O);
        (C0([O, 0, E], [O, 2.5, E], 0.08, 3811872, { r1: 0.06 }),
          i0(w0(1, 0.09, 0.09), 3811872, [O, 2, E], { rot: [0, -b + Math.PI / 2, 0.12] }));
        const z = a0([O, 2.65, E], [0.15, -b + Math.PI / 2, 0]);
        (g.add(new X0(0.3, 9, 7), h.vc, { parent: z, scale: [1, 0.9, 1.05], color: m.bone }),
          g.add(w0(0.34, 0.2, 0.3), h.vc, { parent: z, pos: [0, -0.22, 0.08], color: m.bone }));
        for (const F of [-1, 1])
          (g.add(new X0(0.075, 6, 4), h.vc, {
            parent: z,
            pos: [F * 0.11, 0, 0.26],
            color: m.black,
            outline: !1,
          }),
            g.add(new Q0(0.36, 0.06, 4, 8, Math.PI * 0.7), h.vc, {
              parent: z,
              pos: [F * 0.48, 0.12, 0],
              rot: [0, F > 0 ? Math.PI : 0, 0.2],
              color: m.boneShade,
            }));
        for (const F of [-1, 1])
          i0(
            w0(0.12, 0.85, 0.02),
            F > 0 ? `rgb(${qn[t.id].join(',')})` : 2759190,
            [O + Math.cos(b + Math.PI / 2) * F * 0.45, 1.5, E + Math.sin(b + Math.PI / 2) * F * 0.45],
            { rot: [0, -b, 0.1 * F], outline: !1, cast: !1 },
          );
        (i0(V0(0.25, 0.32, 7), 4867136, [O, 0.08, E], { scale: [1, 0.16, 1], outline: !1 }), J(O, E, 0.8));
      }));
    const G = I.map(
        ([O, E]) => (
          C0([O, 0, E], [O, 2.1, E], 0.07, 3811872, { r1: 0.06 }),
          i0(new at(0.26, 0.14, 0.32, 8, 1, !0), m.iron, [O, 2.2, E], { outline: x0 }),
          Ue(O, 2.32, E, 0.22, !0),
          Vt(O, E, 0.25) ? L(O, E, 0.25) : J(O, E, 0.5),
          [O, 2.28, E]
        ),
      ),
      U = () => j.flare;
    G.forEach((O) =>
      [
        [1, 0],
        [0.72, 1],
        [0.42, 2],
      ].forEach(([E, b]) => ce(b, O[0], O[1], O[2], 0.5 * E, i() * 10, 0.9, null, U)),
    );
    const q = _t(16777215, { map: ln, side: In, alphaTest: 0.5, emissive: 0 });
    A.length && Xe.push(new Qn(A, q));
    const t0 = new Ot({
        map: As,
        color: 0,
        transparent: !0,
        blending: Ao,
        depthWrite: !1,
        polygonOffset: !0,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
      $ = new it(new ge(6.4, 6.4), t0);
    (($.rotation.x = -Math.PI / 2),
      $.position.set(o, 0.04, f),
      ($.visible = !1),
      ($.renderOrder = 2),
      n.add($));
    const j = {
      x: o,
      z: f,
      lane: t.id,
      on: !1,
      a: 0,
      flare: 0,
      dirty: !0,
      update(O, E) {
        const b = j.on ? 1 : 0;
        j.a !== b && ((j.a += Math.sign(b - j.a) * Math.min(Math.abs(b - j.a), O * 2.5)), (j.dirty = !0));
        const z = j.a,
          F = 0.78 + 0.22 * Math.sin(E * 5.2 + e);
        (j.dirty || z > 0) &&
          (q.emissive.setRGB(1.6 * z * F, 0.12 * z * F, 0.05 * z * F),
          t0.color.setRGB(2.6 * z * F, 0.3 * z * F, 0.1 * z * F),
          ($.visible = z > 0.01),
          ($.rotation.z = E * 0.25),
          (j.dirty = !1));
      },
    };
    Lt.push(j);
  }),
    yield);
  const bo = new Map();
  function qt(t, e) {
    const o = t + e;
    if (!bo.has(o)) {
      const f = Sa(t, e),
        d = ['crag', 'shelf', 'ledge', 'stack'].includes(t);
      bo.set(o, d ? Ve(f) : f);
    }
    return bo.get(o);
  }
  function de(t, e, o, f, d) {
    (g.add(qt(t, 'high'), h.vc, {
      pos: [e, 0, o],
      rot: [0, d, 0],
      scale: f,
      outline: !1,
      mid: () => qt(t, 'mid'),
      lo: () => qt(t, 'low'),
    }),
      L(e, o, 0.35),
      W(e, o, 0.68 * f, (t === 'column' ? 2 : 1) * f));
  }
  function yo(t, e, o) {
    const f = (u, a, M, w, y = 0) =>
      i0(w0(M, a - u, M), w, [t, (a + u) / 2, e], { rot: [0, y, 0], outline: !1 });
    (f(-0.08, 0.29, 1.62, 10248514), f(0.29, 0.51, 1.4, 14328935));
    const d = Math.ceil((o - 0.51) / 0.78),
      x = (o - 0.51) / d;
    for (let u = 0; u < d; u++)
      f(
        0.51 + x * u,
        0.51 + x * (u + 1),
        1.21,
        [12944978, 14722669, 12024146][u % 3],
        0.039 * Math.sin(t + u),
      );
    if (o > 2) {
      (f(o, o + 0.32, 1.34, 2122090),
        f(o + 0.32, o + 0.42, 1.42, 15842135),
        f(o + 0.42, o + 0.66, 1.59, 13140556));
      for (let u = -1; u <= 1; u++)
        i0(w0(0.17, 0.17, 0.05), 16764520, [t + u * 0.4, o + 0.16, e + 0.67], {
          rot: [0, 0, Math.PI / 4],
          outline: !1,
          cast: !1,
          min: 'mid',
        });
    }
    (L(t, e, 0.89), W(t, e, 0.8, o));
  }
  for (const t of gt)
    if ((yield, t.id === 'rocks')) {
      for (let o = 0; o < 9; o++) {
        const f = Math.PI * 0.32 + (o / 9) * Math.PI * 1.55 + (i() - 0.5) * 0.12,
          d = t.x + Math.cos(f) * 6.5,
          x = t.z + Math.sin(f) * 6.5,
          a = Math.cos(f - Math.PI / 4) > 0.45 ? 1 + i() * 0.3 : 2.2 + i() * 0.7,
          M = Ie(t.x - d, t.z - x),
          w = (i() - 0.5) * 0.12,
          y = new ts(0.66, a, 0.34, 1, 6, 1);
        (i0(y, m.stoneGreen, [d, a / 2 - 0.05, x], {
          rot: [w, M, w * 0.5],
          outline: J0,
          faceColor: (v, T, I, A, G) => {
            const U = (T + 0.05) / a;
            ve.set(
              G > 0.5
                ? 11053208
                : U > 0.6 && U < 0.72
                  ? 6185560
                  : U > 0.82
                    ? 10132624
                    : Math.floor(U * 7) % 2
                      ? 8224884
                      : 9211522,
            );
          },
        }),
          i0(new X0(0.34, 8, 4, 0, c0, 0, Math.PI / 2), m.stoneGreen, [d, a - 0.05, x], {
            rot: [w, M, 0],
            scale: [1, 0.5, 0.5],
            outline: !1,
          }),
          L(d, x, 0.45),
          W(d, x, 0.4, a));
      }
      for (let o = 0; o < 3; o++) {
        const f = Math.PI * 1.1 + o * 0.5,
          d = t.x + Math.cos(f) * 8.6,
          x = t.z + Math.sin(f) * 8.6;
        Vt(d, x, 0.6) &&
          (i0(w0(0.7, 0.32, 1.9), m.stoneGreen, [d, 0.12, x], { rot: [0.05, f, 0.08] }), L(d, x, 0.6));
      }
    } else if (t.id === 'wreck') {
      const e = a0([t.x - 6.6, 0, t.z + 2.4], [0, 0.6, 1.25]);
      (g.add(w0(1.25, 0.12, 2), h.vc, { matrix: e.clone().multiply(a0([0, 0.62, 0])), color: m.woodGrey }),
        g.add(w0(0.08, 0.32, 2), h.vc, { matrix: e.clone().multiply(a0([0.6, 0.82, 0])), color: m.woodDark }),
        g.add(new Q0(0.66, 0.065, 4, 16), h.vc, {
          matrix: e.clone().multiply(a0([0.78, 0.5, 0], [0, Math.PI / 2, 0])),
          color: m.woodDark,
        }),
        L(t.x - 6.6, t.z + 2.4, 1.2));
      const o = a0([t.x + 4.6, 0, t.z + 4.4], [0.35, -0.9, 0.05]);
      (g.add(w0(1.25, 0.12, 2), h.vc, { matrix: o.clone().multiply(a0([0, 0.55, 0])), color: m.woodGrey }),
        g.add(w0(0.08, 0.32, 1.9), h.vc, {
          matrix: o.clone().multiply(a0([-0.6, 0.75, 0])),
          color: m.woodDark,
        }),
        g.add(new Q0(0.66, 0.065, 4, 16), h.vc, {
          matrix: o.clone().multiply(a0([-0.78, 0.55, 0.2], [0, Math.PI / 2, 0])),
          color: m.woodDark,
        }));
      for (const f of [-0.5, 0.5])
        g.add(V0(0.045, 0.04, 5), h.vc, {
          matrix: o.clone().multiply(j0([f, 0.55, 0.95], [f * 0.8, 0.9, 2.2])),
          color: m.woodGrey,
          outline: !1,
        });
      (L(t.x + 4.6, t.z + 4.4, 1.1),
        i0(new Q0(0.66, 0.065, 4, 16), m.woodDark, [t.x - 5.6, 0.07, t.z - 3.2], {
          rot: [Math.PI / 2, 0, 0],
        }));
      for (let f = 0; f < 5; f++)
        i0(w0(0.05, 1.22, 0.05), m.woodDark, [t.x - 5.6, 0.07, t.z - 3.2], {
          rot: [Math.PI / 2, 0, (f / 5) * Math.PI],
          outline: !1,
          min: 'mid',
        });
      for (const [f, d, x, u, a] of [
        [-1.6, 6.4, 0.4, 0.3, 11573876],
        [1.6, 6.8, -0.3, -0.2, 10519648],
        [-7.2, -1.6, 1.2, 0.25, 12889476],
        [6.8, -0.6, 0.9, -0.3, 10124888],
        [-3.4, 7.6, 1.6, 0.15, 9069632],
      ])
        (i0(w0(1.1, 0.75, 0.8), a, [t.x + f, 0.12, t.z + d], { rot: [u, x, 0.1], outline: x0 }),
          i0(w0(1.12, 0.06, 0.82), 5916214, [t.x + f, 0.38, t.z + d], {
            rot: [u, x, 0.1],
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
          L(t.x + f, t.z + d, 0.6));
      (i0(w0(0.9, 0.55, 0.6), 7222308, [t.x + 2.6, 0.2, t.z - 5.6], { rot: [0.2, 0.7, 0] }),
        i0(w0(0.92, 0.05, 0.6), m.iron, [t.x + 2.6, 0.48, t.z - 5.6], { rot: [0.2, 0.7, 0], outline: !1 }),
        L(t.x + 2.6, t.z - 5.6, 0.5));
      for (let f = 0; f < 6; f++) {
        const d = i() * c0,
          x = 5.4 + i() * 3;
        i0(fe(0.2, 7, 5), [10115642, 9075304][f % 2], [t.x + Math.cos(d) * x, 0.12, t.z + Math.sin(d) * x], {
          scale: [1, 1.2, 1],
          rot: [1.2, i() * 3, 0],
          min: 'mid',
        });
      }
    } else if (t.id === 'ruins') {
      const { x: e, z: o } = t;
      for (const [f, d, x] of [
        [-5, -6.4, 4],
        [-1, -6.4, 4],
        [3, -6.4, 2.8],
        [6.4, -3, 1.5],
        [6.4, 1, 0.94],
        [6.4, 5, 0.66],
        [-5, 5, 1.14],
      ])
        yo(e + f, o + d, x);
      (i0(w0(5.9, 0.58, 1.18), 14195554, [e - 3, 4.95, o - 6.4]),
        i0(w0(6.2, 0.15, 1.38), 15845518, [e - 3, 5.31, o - 6.4], { outline: !1 }),
        Ht([e - 4.36, 4.62, o - 6.4], [1, 0], 1.56, 2.7, 2, 2));
    } else if (t.id === 'arch') {
      const e = t.x,
        o = t.z - 6.6;
      for (const f of [-1, 1]) (yo(e + f * 3, o, 2.7), yo(e + f * 6.8, o + 1.6, f < 0 ? 2.4 : 1.35));
      for (let f = 0; f < 13; f++) {
        const d = ((f + 0.5) * Math.PI) / 13,
          x = f === 6;
        i0(
          w0(x ? 1.62 : 1.14, 0.77, x ? 1.48 : 1.18),
          x ? 2517108 : f % 2 ? 13206605 : 15511410,
          [e + 3 * Math.cos(d), 3.36 + 3 * Math.sin(d), o],
          { rot: [0, 0, d], outline: !1 },
        );
      }
      (i0(new Q0(0.49, 0.1, 5, 14), 16763755, [e, 6.36, o + 0.8], { outline: !1 }),
        Ue(e, 6.36, o + 0.8, 0.29));
    } else if (t.id === 'caravan') {
      const { x: e, z: o } = t;
      (yield* ze(e - 3, o - 6.5, e + 3, o - 6.5, -1, [m.horseDun, m.horseGrey], {
        camel: !0,
        far: !0,
        cloth: [m.blue, null],
      }),
        zt(e - 6.7, o - 1, 0.27, 'goods'),
        zt(e + 6.5, o + 1.6, -0.68, 'felt'),
        Ge(e - 6.5, o - 3.2),
        L(e - 6.5, o - 3.2, 0.7),
        ue(e + 6.2, o - 0.9, -0.25),
        L(e + 6.2, o - 0.9, 0.73),
        C0([e - 5, 0, o - 5], [e - 5, 4.2, o - 5], 0.09, m.woodDark, { r1: 0.055, seg: 6 }),
        Ht([e - 5, 4.2, o - 5], [1, 0], 1.35, 2.36, 2, 3),
        L(e - 5, o - 5, 0.18));
    } else if (t.look === 'badlands')
      t.id === 'desertSpring'
        ? (de('column', t.x - 7.6, t.z - 3.5, 1.41, -0.14),
          de('barrel', t.x - 7.2, t.z + 2.5, 1.23, -0.6),
          de('crag', t.x - 3.5, t.z - 6.2, 1.56, 0.28))
        : (de('pear', t.x - 7.8, t.z - 4.6, 1.43, 0.26), de('stack', t.x - 5.4, t.z - 8.4, 1.62, -0.33));
    else if (t.id === 'bones') {
      const e = t.z - 8.7;
      for (let d = 0; d < 7; d++) {
        const x = t.x - 6.5 + d * 2.1,
          u = 2.2 + Math.sin((d / 6) * Math.PI) * 0.9;
        N0 ||
          (i0(new Q0(u, 0.17 - d * 0.008, 5, 14, Math.PI * 0.92), m.bone, [x, -0.2, e], {
            rot: [0, Math.PI / 2, 0.04 * (d - 3)],
            outline: J0,
            faceColor: (a, M) => ve.set(M < 0.6 ? m.boneShade : m.bone),
          }),
          i0(new X0(0.32, 7, 5), m.boneShade, [x, u - 0.25, e], { scale: [1.4, 0.8, 0.9] }));
        for (const a of [-1, 1]) L(x, e + a * u * 0.97, 0.3);
      }
      const o = t.x - 9.4,
        f = t.z - 3;
      if (!N0) {
        i0(V0(0.22, 0.22, 7), m.boneShade, [t.x + 0.6, -0.05, e], {
          matrix: j0([t.x - 8.4, 0.1, e], [t.x + 9.4, 0.4, e - 0.5]),
        });
        const d = a0([o, 0, f], [0, 0.9, 0]);
        (g.add(new X0(1, 12, 9), h.vc, {
          parent: d,
          pos: [0, 0.75, 0],
          scale: [0.95, 0.8, 1.35],
          color: m.bone,
          outline: J0,
        }),
          g.add(new X0(0.6, 10, 7), h.vc, {
            parent: d,
            pos: [0, 0.45, 1.25],
            scale: [0.85, 0.6, 1.1],
            color: m.bone,
          }));
        for (const x of [-1, 1])
          (g.add(new X0(0.24, 8, 6), h.vc, {
            parent: d,
            pos: [x * 0.5, 0.95, 0.75],
            color: 2760732,
            outline: !1,
          }),
            g.add(new Q0(0.9, 0.13, 5, 10, Math.PI * 0.8), h.vc, {
              parent: d,
              pos: [x * 0.45, 0.35, 1.5],
              rot: [0, x > 0 ? -0.3 : Math.PI + 0.3, -0.5],
              color: 15787728,
            }));
      }
      L(o, f, 1.3);
      for (let d = 0; d < 5; d++) {
        const x = i() * c0,
          u = 6 + i() * 2.5,
          a = t.x + Math.cos(x) * u,
          M = t.z - Math.abs(Math.sin(x)) * u;
        i0(new X0(0.28, 7, 5), m.boneShade, [a, 0.1, M], { scale: [1.3, 0.7, 1], min: 'mid' });
      }
      Oe.push({ x: t.x, y: 0.3, z: t.z, kind: 'mist', size: t.r, element: 'tho', place: 'camp:bones' });
    }
  yield;
  const S0 = H0(1578222266),
    $e = (t, e, o, f) =>
      !(
        Math.abs(t) > E0 + 8 ||
        Math.abs(e) > E0 + 8 ||
        sn(t, e) > 0.15 ||
        It(t, e) < rt + o + 0.4 ||
        (Zo(t, e) < 23 && S0() < 0.85) ||
        Ho(t, e) > 0.4 ||
        !o0(t, e, o + 0.2) ||
        (f && !Vt(t, e, o))
      ),
    zs = (t, e) => 0.18 + 0.82 * D0(26, E0 - 10, Math.max(Math.abs(t), Math.abs(e))),
    pe = [],
    pn = [[], [], [], []],
    vo = ['column', 'pear', 'barrel', 'crag', 'shelf', 'ledge', 'stack', 'shelf'],
    mn = Object.fromEntries(vo.map((t) => [t, []]));
  for (let t = 0; t < 3200; t++) {
    t % 256 === 0 && (yield);
    const e = (S0() - 0.5) * 156,
      o = (S0() - 0.5) * 156,
      f = zs(e, o),
      d = S0();
    if (!(S0() > f)) {
      if (d < 0.12) {
        const x = 0.8 + S0() * 0.7;
        if (!$e(e, o, 0.6 * x, !0)) continue;
        const u = vo[Math.floor(S0() * vo.length)],
          a = S0() * c0,
          M = u === 'column' ? Math.sin(a) * 0.64 : a;
        (mn[u].push({ p: [e, 0, o], r: [0, M, 0], s: x }),
          J(e, o, 0.9 * x),
          Math.abs(e) < E0 && Math.abs(o) < E0 && L(e, o, 0.45 * x),
          W(e, o, 0.6 * x, (u === 'column' ? 1.85 : 0.8) * x));
      } else if (d < 0.62)
        $e(e, o, 0.2, !1) &&
          pe.push({
            p: [e, 0, o],
            r: [0, S0() * c0, 0],
            s: 0.7 + S0() * 0.7,
            c: S0() < 0.5 ? m.grass : m.grassDry,
          });
      else if (d < 0.8) {
        const x = 0.25 + S0() * S0() * 1.1;
        $e(e, o, x, x > 0.6) &&
          (pn[(S0() * 4) | 0].push({
            p: [e, x * 0.25, o],
            r: [0, S0() * c0, 0],
            s: [x * (1 + S0() * 0.5), x, x],
            c: [m.sandstone, m.sandstoneDark, 10127992, m.stoneDark][(S0() * 4) | 0],
          }),
          J(e, o, x + 0.2),
          x > 0.6 && L(e, o, x * 0.95));
      } else if (d < 0.86 && $e(e, o, 0.3, !1)) {
        const x = S0() * c0;
        (i0(V0(0.05, 0.05, 5), m.bone, [e, 0.05, o], {
          matrix: j0([e, 0.06, o], [e + Math.cos(x) * 0.7, 0.06, o + Math.sin(x) * 0.7]),
          outline: !1,
          cast: !1,
          min: 'mid',
        }),
          i0(fe(0.07, 5, 4), m.bone, [e, 0.06, o], { outline: !1, cast: !1, min: 'mid' }));
      }
    }
  }
  for (const [t, e] of Object.entries(mn)) {
    if (!e.length) continue;
    const o = [],
      f = [];
    for (const a of e) (Math.hypot(a.p[0], a.p[2]) < 34 ? o : f).push(a);
    const d = (N0 && { column: 'crag', pear: 'ledge', barrel: 'shelf', stack: 'ledge' }[t]) || t;
    if (N0)
      for (const a of e) {
        const [M, , w] = a.p,
          y = a.s,
          v = Math.sin(M * 17.86 + w);
        ((a.r[2] = 0.31 * v),
          (a.p[1] = -0.14 * y),
          (a.s = [y, y * (0.79 + 0.24 * v), y]),
          (a.c = v > 0.3 ? 14271149 : 16771022));
      }
    const x = qt(d, 'mid'),
      u = qt(d, 'low');
    (o.length &&
      (g.addInst(qt(d, 'high'), h.vc, o, { cast: !1, only: 'high' }),
      g.addInst(x, h.vc, o, { cast: !1, only: 'mid' })),
      f.length &&
        (g.addInst(x, h.vc, f, { cast: !1, only: 'high' }), g.addInst(u, h.vc, f, { cast: !1, only: 'mid' })),
      g.addInst(u, h.vc, e, { shadowOnly: !0 }),
      g.addLow(u, e),
      yield);
  }
  if (pe.length) {
    const t = zn(4);
    (g.addInst(zn(6), h.vc, pe, { cast: !1, only: 'high' }),
      g.addInst(t, h.vc, pe, { cast: !1, only: 'mid' }),
      g.addLow(
        t,
        pe.filter((e, o) => o % 3 === 0),
      ));
  }
  for (const [t, e] of pn.entries()) {
    for (const [o, f] of [
      [m.sandstone, 'dune'],
      [m.sandstoneDark, 'ochre'],
      [10127992, 'flint'],
      [m.stoneDark, 'flint'],
    ]) {
      const d = Qo[t] + (o & 255),
        x = e.filter((w) => w.c === o).map((w) => ({ ...w, c: o === m.stoneDark ? 13421264 : 16777215 }));
      if (!x.length) continue;
      const u = x.filter((w) => w.s[1] >= 0.52),
        a = x.filter((w) => w.s[1] < 0.52),
        M = He(d, f, 'low');
      (u.length &&
        (g.addInst(Ve(He(d, f, 'high', 'sand')), h.vc, u, { only: 'high', cast: !1 }),
        g.addInst(Ve(He(d, f, 'mid')), h.vc, u, { only: 'mid', cast: !1 }),
        g.addInst(M, h.vc, u, { shadowOnly: !0 })),
        a.length && g.addInst(M, h.vc, a, { cast: !0 }),
        g.addLow(M, x));
    }
    yield;
  }
  for (let t = 0; t < 400 && t >= 0; t++) {
    const e = ht[t % 4],
      o = 1 + ((S0() * (e.pts.length - 2)) | 0),
      [f, d] = e.pts[o - 1],
      [x, u] = e.pts[o],
      a = S0(),
      M = f + (x - f) * a,
      w = d + (u - d) * a,
      y = Math.hypot(x - f, u - d),
      v = -(u - d) / y,
      T = (x - f) / y,
      I = (S0() < 0.5 ? -1 : 1) * (3.3 + S0() * 2),
      A = M + v * I,
      G = w + T * I;
    if (It(A, G) < rt + 0.3 || !o0(A, G, 0.2) || S0() < 0.75) continue;
    const U = S0() * c0,
      q = 0.5 + S0() * 0.5,
      t0 = S0() < 0.4 ? 0.45 : 0.85,
      $ = [A + Math.cos(U) * Math.sin(q) * t0, Math.cos(q) * t0, G + Math.sin(U) * Math.sin(q) * t0];
    (i0(V0(0.02, 0.02, 3), m.woodLight, null, {
      matrix: j0([A, -0.05, G], $),
      outline: !1,
      cast: !1,
      min: 'mid',
    }),
      t0 > 0.5 &&
        i0(w0(0.1, 0.16, 0.015), 15130832, $, { rot: [0, -U, 0], outline: !1, cast: !1, min: 'mid' }));
  }
  for (const [t, e, o] of [
    [-34, 26, 0.7],
    [30, -30.5, 2.4],
  ]) {
    if (!o0(t, e, 1.6) || It(t, e) < rt + 1.6) continue;
    const f = a0([t, 0, e], [0, o, 0]);
    for (let d = 0; d < 6; d++)
      g.add(new Q0(0.42 - Math.abs(d - 2.5) * 0.04, 0.035, 3, 8, Math.PI), h.vc, {
        parent: f,
        pos: [-0.6 + d * 0.24, 0, 0],
        rot: [0, Math.PI / 2, 0.15],
        color: m.bone,
        outline: !1,
      });
    (g.add(V0(0.05, 0.05, 5), h.vc, {
      parent: f,
      matrix: j0([-1, 0.4, 0], [0.9, 0.45, 0]),
      color: m.boneShade,
      outline: !1,
    }),
      g.add(V0(0.04, 0.04, 5), h.vc, {
        parent: f,
        matrix: j0([0.9, 0.45, 0], [1.5, 0.75, 0.1]),
        color: m.boneShade,
        outline: !1,
      }),
      g.add(new X0(0.2, 7, 5), h.vc, {
        parent: f,
        pos: [1.7, 0.18, 0.2],
        scale: [1.6, 0.8, 0.9],
        color: m.bone,
      }));
    for (let d = 0; d < 4; d++)
      g.add(V0(0.035, 0.035, 4), h.vc, {
        parent: f,
        matrix: j0([-0.8 + d * 0.5, 0.03, 0.5 + (d % 2) * 0.2], [-0.4 + d * 0.5, 0.03, 1.2]),
        color: m.bone,
        outline: !1,
        min: 'mid',
      });
    J(t, e, 1.6);
  }
  yield;
  const et = yield* ba({
      tier: c,
      gates: ae.map((t) => ({ ...t })),
      time: p,
      dressTent: N0 == null ? void 0 : N0.dressTent,
    }),
    gn = ae.map((t) => [t.x, t.z, (t.id === 'heart' || t.heart ? Bo.r : Uo.r) + 0.05, 2.6, 2]);
  n.add(et.group);
  for (const [t, e, o] of et.circles || []) {
    const f = { x: t, z: e, r: o };
    D.push(f);
    const d = so(t, e);
    d >= 0 && R.set(f, d);
  }
  for (const [t, e, o, f] of et.boxes || []) {
    const d = { minX: t, maxX: e, minZ: o, maxZ: f };
    _.push(d);
    const x = so((t + e) / 2, (o + f) / 2);
    x >= 0 && R.set(d, x);
  }
  C.push((t) => et.setDetail && et.setDetail(t));
  const yt = ya({
      THREE: ia,
      root: n,
      onDetail: C,
      rng: H0,
      renderer: s.renderer,
      chibiPhone: s.chibiPhone,
      level: 'soft',
      time: p,
      tier: c,
      lifted: !!N0,
    }),
    Et =
      N0 == null
        ? void 0
        : N0.dress(n, {
            add: i0,
            flag: Ht,
            lamp: Ue,
            glow: le,
            addFlame: ce,
            flames: Pe,
            fires: _e,
            spawnFx: Lt,
            blob: W,
            isFree: o0,
            laneOK: Vt,
            ground: I0,
            court: P0,
            outer: Y0,
            span: Dt,
            shadowBlobs: N,
            contactTents: gn,
            paths: De,
            footpaths: dt.paths,
            wind: yt,
            groups: ye,
            kit: ir,
            sheetGeo: Eo,
          });
  yield;
  const xn = [Pe.outer, Pe.mid, Pe.core].map((t, e) => {
    const o = new $s(lo[c][e], t, Math.max(1, fo[e].length));
    return (
      (o.count = 0),
      (o.castShadow = !1),
      (o.frustumCulled = !1),
      o.setColorAt(0, new k0(1, 1, 1)),
      o.instanceMatrix.setUsage(Cn),
      o.instanceColor.setUsage(Cn),
      (o.name = 'flames-' + e),
      (o.renderOrder = 2),
      n.add(o),
      o
    );
  });
  C.push((t) =>
    xn.forEach((e, o) => {
      e.geometry = lo[t][o];
    }),
  );
  const Ls = new ut(),
    Mn = new B0(),
    wn = new B0(),
    bn = new os(),
    Gt = new k0(),
    Es = { high: 80, mid: 70, low: 58 };
  let yn = 1;
  const ko = new es();
  function vn(t, e, o) {
    const f = Es[c] ** 2,
      d = e ? e.x : 0,
      x = e ? e.z : 0;
    for (let u = 0; u < 3; u++) {
      const a = xn[u],
        M = fo[u];
      if (c === 'low' && u === 1) {
        a.count = 0;
        continue;
      }
      let w = 0;
      for (let y = 0; y < M.length; y++) {
        const v = M[y],
          T = v.x - d,
          I = v.z - x;
        if (T * T + I * I > f) continue;
        const A = v.flare ? v.flare() : 0,
          G = (1 + 0.7 * A) * yn;
        if (
          o &&
          (ko.center.set(v.x, v.y + 1.27 * v.sx * G, v.z),
          (ko.radius = 1.5 * v.sx * G),
          !o.intersectsSphere(ko))
        )
          continue;
        const U =
          Math.sin(t * 11 + v.ph) * 0.5 +
          Math.sin(t * 17.3 + v.ph * 2) * 0.3 +
          Math.sin(t * 5.1 + v.ph) * 0.2;
        (Mn.set(v.x, v.y, v.z),
          bn.setFromAxisAngle(rs, t * v.spin + v.ph),
          wn.set(v.sx * G * (1 - U * 0.06), v.sx * G * (1 + U * 0.16 + 0.2 * A), v.sx * G * (1 - U * 0.06)),
          a.setMatrixAt(w, Ls.compose(Mn, bn, wn)),
          u === 2 ? Gt.setRGB(1 + 0.667 * A, 1 - 0.41 * A, 1 - 0.56 * A) : Gt.setRGB(1, 1, 1),
          v.tint && Gt.setRGB(Gt.r * v.tint[0], Gt.g * v.tint[1], Gt.b * v.tint[2]),
          a.setColorAt(w, Gt),
          w++);
      }
      if (((a.count = w), w))
        for (const y of [a.instanceMatrix, a.instanceColor])
          (y.clearUpdateRanges(), y.addUpdateRange(0, w * y.itemSize), (y.needsUpdate = !0));
    }
  }
  const Yt = new it(Rt(uo), Ko);
  (Yt.geometry.deleteAttribute('normal'),
    En(Yt.geometry),
    (Yt.name = 'fire-glow'),
    (Yt.renderOrder = 2),
    (Yt.matrixAutoUpdate = !1),
    n.add(Yt));
  const We = new it(Rt(Be), Te);
  (En(We.geometry), (We.name = 'lamps'), (We.matrixAutoUpdate = !1), n.add(We));
  const So = new Qn(un, fn);
  So.build(n, s.chibiPhone);
  for (const t of Xe) t.build(n, s.chibiPhone);
  const me = [So, ...Xe];
  (C.push((t) => {
    for (const e of me) e.setTier(t);
  }),
    yield,
    yield* k(function* (e) {
      const o = new Co();
      return (
        (o.name = e === 'high' ? 'scenery' : 'scenery-' + e),
        e === 'low'
          ? g.buildLow(o, new Map([[h.plain, 16777215]]), h.vc)
          : yield* g.build(o, h.vc, e === 'high', e),
        o
      );
    }));
  for (const t of me) for (const e in t.geos) K.set(t.geos[e], () => t.mesh.geometry === t.geos[e]);
  yield;
  const Gs = ss(ct, D, _);
  function kn() {
    const t = p === 'night';
    (Ko.color.setScalar(Et ? (t ? 0.7 : 0.32) : t ? 1.25 : 0.5),
      Te.color.setRGB(...(t ? [2.6, 1.5, 0.62] : [1.25, 0.78, 0.4])),
      fn.color.setScalar(t ? 0.62 : 1));
    for (const e of Xe) e.mat.color.setScalar(t ? 0.7 : 1);
    ((yn = t ? 1.18 : 1),
      F0.color.setRGB(...(t ? xt : [1, 1, 1])),
      P0.material.color.copy(F0.color),
      st.color.copy(Xt).multiply(F0.color),
      $0 && (At.color.copy(F0.color), _0.color.copy(st.color), (At.version = _0.version = -1)));
  }
  function Fs(t) {
    ((t = t === 'night' ? 'night' : 'dusk'),
      t !== p && ((p = t), kn(), et.setTime && et.setTime(t), yt.setTime && yt.setTime(t)));
  }
  kn();
  let je = 0,
    Do = null,
    Sn = 'battle',
    Po = !1;
  const Ze = new Ws(),
    _s = new ut(),
    To = new WeakMap();
  function Os(t, e, o = !!e) {
    if (n.visible) {
      Ze.setFromProjectionMatrix(_s.multiplyMatrices(t.projectionMatrix, t.matrixWorldInverse));
      for (const f of S) {
        const d = f.built[c];
        (To.has(d) || To.set(d, Aa(d, !1, s.chibiPhone)), To.get(d)(Ze, o, s.chibiPhone ? e : null));
      }
      if (((Po = !0), vn(je, Do, Ze), c === 'high')) for (const f of me) f.wave(je, Ze, e);
    }
  }
  function Io(t, e, o, f = 'battle') {
    ((je = e),
      (Do = o),
      (Sn = f),
      Et == null || Et.update(e, f, o),
      $0 && ((L0 && c === 'low' && $0.light()) !== bt ? io() : bt && $0.bake()));
    for (const d of Lt) d.flare = d.a;
    if ((Po || vn(e, o), c === 'high')) {
      if (!Po) for (const d of me) d.wave(e);
    } else {
      const d = c === 'mid' ? 70 : 55,
        x = o ? o.x : 0,
        u = o ? o.z : 0;
      for (const a of me) {
        const M = a.entries[0],
          w = M.at[0] - x,
          y = M.at[2] - u;
        (a === So || w * w + y * y < d * d) && a.wave(e);
      }
    }
    (et.update(t, e, o), yt.update(t, e, o, f));
    for (let d = 0; d < Lt.length; d++) Lt[d].update(t, e);
  }
  s0 = !0;
  for (const t in X) p0(X[t]);
  function Rs(t, e, o) {
    const f = t.built[e];
    f &&
      f.traverse((d) => {
        d.geometry && o.set(d.geometry, !0);
      });
  }
  function Ns() {
    const t = new Map(),
      e = new Map();
    for (const o of S) {
      const f = c;
      for (const d in o.built) Rs(o, d, d === f ? t : e);
    }
    for (const [o, f] of K) (f() ? t : e).set(o, !0);
    for (const o of e.keys()) t.has(o) || o.dispose();
    for (const o in X) (bt || X[o] !== F0.map) && X[o].dispose();
  }
  function Dn(t) {
    c = t;
    for (const e of S) Je(l(e, t));
    for (const e of C) e(t);
    (io(), Et == null || Et.setDetail(t));
  }
  function Bs(t) {
    t === c || !Fo.includes(t) || (Dn(t), Ns(), Io(0, je, Do, Sn));
  }
  Dn(c);
  for (const t of et.gates) t.setHealth(1);
  Io(0, 0, null);
  const Us = {
    spawn: [z0.x, z0.z],
    elder: se.elder.slice(),
    captain: se.captain.slice(),
    teaLady: se.teaLady.slice(),
    guards: [],
    wallGuards: [],
  };
  return {
    bounds: { ...ct },
    circles: D,
    boxes: _,
    resolve: Gs,
    roads: ht.flatMap((t, e) => [Se[e][ee].map((o) => o.slice()), Se[e][e].slice(-2).map((o) => o.slice())]),
    wallZ: null,
    safeZone: { x: 0, z: 0, r: 22 },
    spots: JSON.parse(JSON.stringify(Us)),
    shopSpots: an.map((t) => ({ ...t })),
    kingSpots: wt.map((t) => ({ ...t, element: Yn[t.type] })),
    campSpots: gt.map((t) => ({ ...t, mobs: t.mobs.map((e) => e.slice()) })),
    ambientEmitters: Oe.map((t) => ({ ...t })),
    fires: _e,
    update: Io,
    cullTrees: Os,
    gates: et.gates.map((t) => ({ ...t.point })),
    gateEmitters: et.gates.flatMap((t) => t.emitters),
    setGateHealth(t, e) {
      const o = et.gates[t];
      o && o.setHealth(e);
    },
    gateHit(t, e) {
      const o = et.gates[t];
      o && o.hit(e);
    },
    spawns: Lt.map((t, e) => ({ x: t.x, z: t.z, lane: t.lane, index: e })),
    setSpawnActive(t, e) {
      const o = Lt[t];
      o && (o.on = !!e);
    },
    *prepareDetail(t) {
      if (t === c || !Fo.includes(t)) return;
      for (const o of S) (yield* l(o, t, !0), yield);
      yield* et.prepareDetail(t);
      const e = yield* g0(t);
      return {
        texture: e === F0.map ? null : e,
        surfaces: [
          [I0, F0],
          [Y0, st],
        ],
      };
    },
    setDetail: Bs,
    setDirect(t) {
      ((t = !!t), t !== L0 && ((L0 = t), io()));
    },
    getDetail: () => c,
    setStorm(t) {
      yt.setLevel && yt.setLevel(t);
    },
    gust(t = 16) {
      yt.gust && yt.gust(t);
    },
    setTime: Fs,
    getTime: () => p,
    objective: R,
  };
}
function so(r, s, n) {
  let i = -1,
    c = 1 / 0;
  return (
    ae.forEach((p, S) => {
      const l = Math.hypot(r - p.x, s - p.z),
        k = (p.heart ? Bo.r : Uo.r) + 1.5;
      l < k && l < c && ((c = l), (i = S));
    }),
    i
  );
}
export {
  oo as DM_SUN_OFFSET,
  rt as LANE_CLEAR,
  hs as SHOP_FRONT,
  no as SPAWN_CLEAR,
  Nr as buildWorld,
  yr as buildWorldSteps,
  lr as daimacClearanceReport,
  Rr as laneClearanceReport,
  gr as paintSandBase,
  Or as prepareWorld,
  ir as v15kit,
};
