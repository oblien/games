import { V as S, Q as K, g as an, au as rn, t as sn } from './three.module-DmVVhVvg.js';
function cn(t, e) {
  const { Pelvis: y, Spine: a, Gourd: m } = t;
  if (!y || (a == null ? void 0 : a.parent) !== y || (m == null ? void 0 : m.parent) !== y) return;
  const A = [];
  function g(c) {
    return (A.push({ value: c, old: c.clone() }), c);
  }
  const G = g(y.position),
    q = [];
  let L = 1 / 0;
  for (const c of ['R', 'L']) {
    const l = t['Hip' + c],
      u = t['Knee' + c],
      o = t['Foot' + c];
    if (
      (l == null ? void 0 : l.parent) !== y ||
      (u == null ? void 0 : u.parent) !== l ||
      (o == null ? void 0 : o.parent) !== u
    )
      return;
    const w = u.position.length(),
      M = o.position.length();
    if (!w || !M) return;
    ((L = Math.min(L, w + M)),
      q.push({
        hip: g(l.quaternion),
        knee: g(u.quaternion),
        foot: g(o.quaternion),
        upper: u.position,
        shin: o.position,
        reach: w + M,
        twice: 2 * w * M,
        sum: w * w + M * M,
        local: new S(),
        ankle: new S(),
      }));
  }
  const R = a.quaternion.clone().invert(),
    n = R.clone().multiply(m.quaternion),
    h = m.position.clone().sub(a.position).applyQuaternion(R);
  (g(m.position), g(m.quaternion), t.LooseL && g(t.LooseL.quaternion), t.LockL && g(t.LockL.quaternion));
  const z = new S(0.038, 0.046, 0.014).multiplyScalar(L),
    D = new S(),
    v = new S(),
    B = new S(),
    I = new S(),
    T = new S(1, 0, 0),
    Y = new S(0, 0, 1),
    F = new K(),
    P = new K(),
    k = new K(),
    j = new K();
  let x = !1;
  function s() {
    if (x)
      for (let c = 0; c < A.length; c++) {
        const { value: l, old: u } = A[c],
          o = l.isQuaternion ? F : D;
        (o.copy(l), l.copy(u), u.copy(o));
      }
  }
  function V(c) {
    if (((x = c.stance > 0), !!x)) {
      for (let u = 0; u < A.length; u++) A[u].old.copy(A[u].value);
      (H(c), N(c));
    }
  }
  function H(c) {
    const l = c.stance;
    (F.multiplyQuaternions(a.quaternion, n),
      (c.fraction = l),
      l === 1 ? m.quaternion.copy(F) : e(m.quaternion, m.quaternion, F, c, k),
      D.copy(h).applyQuaternion(a.quaternion).add(a.position),
      m.position.lerp(D, l),
      t.LooseL && t.LooseL.quaternion.multiply(F.setFromAxisAngle(T, 0.11 * l)),
      t.LockL &&
        t.LockL.quaternion.multiply(
          F.setFromAxisAngle(T, 0.2 * l).multiply(k.setFromAxisAngle(Y, 0.31 * l)),
        ));
  }
  function N(c) {
    D.copy(z).applyQuaternion(F.copy(y.quaternion).invert());
    let l = c.stance;
    for (let u = 0; u < q.length; u++) {
      const o = q[u];
      (o.ankle.copy(o.shin).applyQuaternion(o.knee).add(o.upper),
        o.local.copy(D).applyQuaternion(F.copy(o.hip).invert()));
      const w = o.ankle.dot(o.local),
        M = o.local.lengthSq(),
        O = o.reach * o.reach - o.ankle.lengthSq();
      M * l * l - 2 * w * l > O &&
        (l = Math.min(l, Math.max(0, (w + Math.sqrt(Math.max(0, w * w + M * O))) / M)));
    }
    if (l) {
      G.addScaledVector(z, l);
      for (let u = 0; u < q.length; u++) {
        const o = q[u],
          w = o.ankle.addScaledVector(o.local, -l);
        (B.copy(o.shin).applyQuaternion(o.knee), v.crossVectors(o.upper, B));
        const M = Math.atan2(v.length(), o.upper.dot(B)),
          O = (w.lengthSq() - o.sum) / o.twice;
        (P.setFromAxisAngle(v.normalize(), Math.acos(Math.max(-1, Math.min(1, O))) - M),
          I.copy(B).applyQuaternion(P).add(o.upper).normalize(),
          k.setFromUnitVectors(I, w.normalize()),
          j.multiplyQuaternions(o.knee, o.foot),
          o.hip.multiply(k),
          o.knee.premultiply(P),
          o.foot.multiplyQuaternions(F.multiplyQuaternions(k, o.knee).invert(), j));
      }
    }
  }
  return { apply: V, swap: s };
}
const en = 'AB',
  pn = [
    [
      [
        [1.03, -1.81, 0.38, 0.44, -0.24, -1, 109, 5, 0, 0.87],
        [0.492, -1.24, 0.48, 0.91, -0.45, -1, 70, -7, 4, 0.55],
      ],
      [
        [0.52, -1.19, 1.18, 0.7, -0.85, -0.35, 105, 6, 2, 0.64],
        [0.41, -0.97, 1, 0.7, -1, -0.33, 60, 9, 1, 0.81],
      ],
      [
        [0.28, -0.9, 0.902, 0.95, -0.54, -0.46, 16, 5, 3, 0.79],
        [0.415, -1.27, 1.08, 0.68, -0.65, -0.62, 114, 1, 1, 0.84],
      ],
    ],
    [
      [
        [1.08, -1.86, 0.4, 0.54, -0.2, -1, 73, 6, -4, 1],
        [0.18, -0.56, 0.76, 0.28, -1, -0.24, 85, -28, -9, 0.23],
      ],
      [
        [0.315, -1.077, 0.622, 1.06, -0.45, -0.65, 68, 10, 3, 0.6],
        [0.235, -1.22, 0.603, 1.65, -0.55, -0.7, 75, 10, -9, 0.55],
      ],
      [
        [1.14, -1.83, 0.48, 0.48, -0.1, -1, 77, 5, -3, 1],
        [1.02, -1.77, 0.71, 0.56, -0.15, -1, 111, 5, -8, 0.79],
      ],
    ],
  ],
  _ = Math.PI / 180,
  un = [
    [
      [0.78, -0.58, 1.49, 0.68, -1, -0.65, 47, -34, -3, 0.385],
      [0.47, -0.8, 1.06, 0.43, -1, -0.36, 59, -24, 1, 0.5],
    ],
    [
      [0.78, -1.36, 0.94, 0.57, -0.6, -0.65, 88, 3, 2, 0.78],
      [0.69, -0.65, 1.26, 0.42, -1, -0.45, 65, -31, -3, 0.39],
    ],
  ];
function nn(t, e, y, a) {
  const [m, A, g, G, q, L, R, n, h, z, D = 0.009] = y,
    v = e === 'L' ? 1 : -1,
    B = t['Arm' + e],
    T = t['Elbow' + e].position.length(),
    Y = t['Hand' + e].position.length() / T,
    F = new S(v * m - B.position.x / T, A, g),
    P = Math.min(F.length(), (1 + Y) * 0.993),
    k = F.clone().normalize(),
    j = (P * P + 1 - Y * Y) / (2 * P);
  F.setLength(P);
  const x = new S(v * G, q, L);
  x.addScaledVector(k, -k.dot(x))
    .normalize()
    .multiplyScalar(Math.sqrt(Math.max(0, 1 - j * j)))
    .addScaledVector(k, j);
  const s = F.sub(x).normalize(),
    V = x.angleTo(s),
    H = x.clone().negate(),
    N = H.clone().cross(s).normalize(),
    c = N.clone().cross(H),
    l = (o, w = 0, M = 0) => new K().setFromEuler(new sn(o, w, M));
  a('Arm' + e, new K().setFromRotationMatrix(new an().makeBasis(N, H, c)));
  const u = v * R * _;
  (a('Elbow' + e, l(-V).multiply(l(0, 0.32 * u))),
    a('Fold' + e, l(-V / 2)),
    a('roll' + e, l(0, 0.68 * u)),
    a('Hand' + e, l(_ * n, 0, v * _ * h)));
  for (let o = 0; o < 4; o++) {
    const w = e + o;
    (a('finger' + w, l(z * (0.24 + 0.061 * o), 0, v * (o - 1.4) * D)),
      a('tip' + w, l(z * (0.32 + 0.072 * o))),
      a('end' + w, l(z * (0.19 + 0.043 * o))));
  }
  (a('thumb' + e, l(0.3, -v * 0.4, -v * 0.5)), a('thumbTip' + e, l(0.1, 0, v * 0.29)));
}
function fn(t) {
  var m;
  const e = t.Gourd ? 0 : 1,
    y = pn[e]['ABC'.indexOf(en[e])],
    a = [];
  for (const [A, g] of ['R', 'L'].entries()) {
    const G = t['Arm' + g],
      q = t['Elbow' + g],
      L = t['roll' + g],
      R = t['Hand' + g];
    if (
      !G ||
      !q ||
      !L ||
      !R ||
      !t['Palm' + g] ||
      !t['Fold' + g] ||
      q.parent !== G ||
      L.parent !== q ||
      R.parent !== L ||
      !q.position.lengthSq() ||
      !R.position.lengthSq()
    )
      return;
    const n = {};
    (nn(t, g, ((m = G.userData) == null ? void 0 : m.foldedPalm) ?? y[A], (h, z) => {
      n[h] = z;
    }),
      nn(t, g, un[e][A], (h, z) => {
        t[h] && a.push({ q: t[h].quaternion, low: n[h], high: z, raw: new K(), from: new K() });
      }));
  }
  return a;
}
const { smoothstep: J, clamp: hn } = rn;
function tn(t, e, y) {
  if (!(t != null && t.pos) || t.dead || t.gone || t.unseen) return !1;
  const a = t.pos.x - e.x,
    m = t.pos.z - e.z,
    A = y + (t.radius || 0);
  return a * a + m * m <= A * A;
}
function W(t, e, y, a, m) {
  const A = a.fraction,
    g = e.dot(y),
    G = g < 0 ? -1 : 1,
    q = Math.acos(Math.min(1, Math.abs(g))),
    L = q < 1e-6 ? 1 - A : Math.sin((1 - A) * q),
    R = G * (q < 1e-6 ? A : Math.sin(A * q));
  (m.set(e.x * L + y.x * R, e.y * L + y.y * R, e.z * L + y.z * R, e.w * L + y.w * R), t.copy(m.normalize()));
}
function gn(t, e, y) {
  var $, b;
  const a = fn(e);
  if (!a) return;
  const { update: m, play: A, flash: g, cancelAction: G, setDead: q, getAnchor: L, group: R } = t,
    n = (t.palms = {
      owner: null,
      weight: 0,
      stance: 0,
      fraction: 0,
      age: 0,
      hold: 0,
      rise: 0,
      x: NaN,
      z: NaN,
      hp: NaN,
    }),
    h = new K(),
    z = R.position,
    D = new S(0, 1, 0),
    v = new S(0, 0, 1),
    B = new S(1, 0, 0),
    I = e.Gourd && en[0] === 'A' ? cn(e, W) : null,
    T = !!(($ = e.ArmR.userData) != null && $.foldedPalm && (b = e.ArmL.userData) != null && b.foldedPalm),
    Y = new S();
  function F(i, r, Q, f, U) {
    const C = -Y.copy(r.position).applyQuaternion(i.quaternion).z,
      E = -0.456 * U;
    (i.quaternion.premultiply(h.setFromAxisAngle(B, -U * (0.136 + 0.41 * J(C, 0.014, 0.21)))),
      i.quaternion.premultiply(h.setFromAxisAngle(v, f * 0.128 * U)),
      r.quaternion.premultiply(h.setFromAxisAngle(B, E)),
      Q.quaternion.premultiply(h.setFromAxisAngle(B, E * 0.5)));
  }
  let P = 0,
    k = 0,
    j = 0,
    x = !1,
    s = 'idle',
    V = 0,
    H = 0,
    N = !1,
    c = 1 / 0;
  function l() {
    if (x) {
      I == null || I.swap();
      for (let i = 0; i < a.length; i++) {
        const r = a[i];
        (h.copy(r.q), r.q.copy(r.raw), r.raw.copy(h));
      }
    }
  }
  function u(i) {
    const r = n.owner;
    let Q = !1;
    if (r != null && r.game.started && !r.game.over) {
      const C = 1.65 * t.height,
        E = r.game.enemies,
        Z = r.frac ?? r.hp;
      if (
        (r.combatT > 2 && (n.hold = Math.max(n.hold, r.combatT - 2)),
        (Q = Z < n.hp || tn(r.target, z, C)),
        (n.hp = Z),
        E)
      )
        for (let p = 0; p < 8 && p < E.length && !Q; p++) (H >= E.length && (H = 0), (Q = tn(E[H++], z, C)));
    }
    const f = n.x - z.x,
      U = n.z - z.z;
    (f * f + U * U > t.height * t.height && y() === 'idle' && (n.hold = 0),
      (n.x = z.x),
      (n.z = z.z),
      (n.hold = Math.max(Q ? 2.75 : 0, n.hold - i)),
      (n.rise = hn(n.rise + (n.hold ? i / 0.34 : -i / 0.91), 0, 1)),
      (n.weight = J(n.rise, 0, 1)));
  }
  function o(i) {
    const r = y();
    if (
      r !== s &&
      ((j = n.stance),
      (k = P),
      (N = r === 'move' || s === 'move'),
      (V = r === 'idle' ? 0.24 : r === 'move' ? 0.155 : 0),
      T && r === 'idle' && (V = N || s === 'spin' ? 0.36 : 0.29),
      (n.age = r === 'idle' && !N && !x ? -i : 0),
      (s = r),
      (c = 1 / 0),
      V)
    )
      for (let p = 0; p < a.length; p++) {
        const d = a[p];
        d.from.copy(x ? d.raw : d.q);
      }
    const Q = (n.age += i),
      f = Q < V ? J(Q, 0, V) : 1;
    P = (1 - f) * k + (s === 'move' ? f : 0);
    const U = Q > c ? J(Q - c, 0, 0.16) : 0;
    if (
      ((n.stance = (1 - f) * j + (s === 'idle' ? f * (1 - n.weight) : 0)),
      I == null || I.apply(n),
      (x = s === 'idle' || f < 1 || U > 0 || (T && s === 'move')),
      !x)
    )
      return;
    for (let p = 0; p < a.length; p++) {
      const d = a[p];
      (d.raw.copy(d.q),
        s === 'idle'
          ? n.weight === 1
            ? d.q.copy(d.high)
            : n.weight
              ? ((n.fraction = n.weight), W(d.q, d.low, d.high, n, h))
              : d.q.copy(d.low)
          : U && ((n.fraction = U), W(d.q, d.q, d.high, n, h)),
        f < 1 && ((n.fraction = 1 - f), W(d.q, d.q, d.from, n, h)));
    }
    T && s === 'move' && (F(e.ArmL, e.ElbowL, e.FoldL, 1, f), F(e.ArmR, e.ElbowR, e.FoldR, -1, f));
    const C = T && N,
      E = s === 'idle' ? k : 1 - k,
      Z = C ? E * E : 1;
    if (e.BowL && f < 1 && n.weight < 1) {
      const p = s === 'idle' ? 1 - f : f,
        d = C && s === 'idle',
        X = d ? J(E, 0, 0.22) : Z,
        on = d ? (0.47 + 2.55 * (p * (1 - E)) ** 2) * (1 - p) ** 2 : 0,
        ln = (s === 'idle' ? 2.35 : 1.32) * (1 - p) ** 5 + on;
      e.ArmR.quaternion.premultiply(h.setFromAxisAngle(B, -ln * X * p * (1 - n.weight)));
    }
    if (e.BowL && s === 'idle' && n.weight > 0 && n.weight < 1) {
      const p = n.weight;
      (e.ArmR.quaternion.premultiply(h.setFromAxisAngle(B, -0.215 * f * 4 * p * (1 - p))),
        e.ArmR.quaternion.premultiply(h.setFromAxisAngle(D, -0.22 * f * 4 * p * (1 - p))));
    }
    if (
      (f < 1 &&
        e.BowL &&
        !N &&
        s !== 'idle' &&
        s !== 'fall' &&
        s !== 'dash' &&
        e.ArmR.quaternion.premultiply(h.setFromAxisAngle(B, -1.37 * f * (1 - f) ** 2)),
      e.Gourd && f < 1 && !N && s !== 'idle')
    ) {
      const p = 4 * f * (1 - f);
      s === 'vow' ? e.ArmL.rotateY(0.17 * p) : e.ArmL.rotateZ(0.1 * p);
    }
    if (f < 1 && (N || s === 'dash' || s === 'fall')) {
      const p = 4 * f * (1 - f) * Z,
        d = C ? 0.067 : e.Gourd ? 0.17 : 0.21;
      if ((e.ArmL.quaternion.premultiply(h.setFromAxisAngle(v, d * p)), s === 'idle')) {
        const X = (C ? 0.059 : 0.28) * (1 - n.weight) + (e.Gourd ? 0.11 * n.weight : 0);
        e.ArmL.quaternion.premultiply(h.setFromAxisAngle(B, -X * p));
      } else e.BowL && e.ArmR.quaternion.premultiply(h.setFromAxisAngle(D, -0.14 * p));
      e.BowL && e.ArmR.quaternion.premultiply(h.setFromAxisAngle(v, -(C ? 0.064 : 0.24) * p));
    }
  }
  function w() {
    if (x) for (let i = 0; i < a.length; i++) a[i].from.copy(a[i].q);
    l();
  }
  function M(i) {
    (l(), (j = n.stance), (n.age = 0), (V = x ? i : 0), (s = y()), (k = P), (N = !1), (c = 1 / 0));
  }
  function O() {
    ((j = n.stance = n.age = n.hold = n.rise = V = n.weight = H = 0),
      (P = k = 0),
      (N = !1),
      (c = 1 / 0),
      (n.x = n.z = n.hp = NaN),
      (s = 'idle'),
      (x = !1),
      o(0));
  }
  ((t.update = function (i) {
    (l(), m.call(t, i), s !== 'fall' && u(i), o(i));
  }),
    (t.play = function (i, r, Q) {
      (w(),
        A.call(t, i, r, Q),
        M(i === 'hit' ? 0.109 : i === 'dash' ? 0.117 : Q == null ? 0.116 : 0.096),
        (i === 'attack' || i === 'attack2') && (c = ((r ?? 0.36) * 2) / 3),
        (i === 'hit' || i === 'dash') && (c = (r ?? 0.5) * 0.42),
        (n.hold = 2.75 + (r ?? 0.5)));
    }),
    (t.flash = function (i) {
      ((n.hold = 2.75), g.call(t, i));
    }),
    (t.setDead = function (i) {
      !!i != (s === 'fall') && (w(), q.call(t, i), i ? (M(0.29), (n.hold = n.rise = n.weight = 0)) : O());
    }),
    (t.cancelAction = function () {
      (l(), G.call(t), O());
    }),
    (t.getAnchor = function (i, r) {
      if (!x || (!I && i !== 'handR' && i !== 'handL' && i !== 'weaponTip')) return L.call(t, i, r);
      l();
      const Q = L.call(t, i, r);
      return (l(), Q);
    }),
    O());
}
export { gn as bindPalms };
