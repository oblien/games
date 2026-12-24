import { K as D } from './chibi-yW9gdNv3.js';
import { c as Kn } from './defs-CM7LMm90.js';
import { s as jn, i as Yn, h as Bn, c as bn, a as Ln } from './carve-CQ-KlVJI.js';
const { smooth: m } = D,
  { BY: an, BX: pn, BZ: fn, BF: V, TX: O, TY: U, TZ: dn, HX: J, HY: N, HZ: Sn, X1: kn, WR: g, WL: Xn } = D.CI,
  { abs: rn, min: A, max: _, sin: H, cos: I, PI: E } = Math;
function Rn(s, e, n, i, t) {
  let a = (Math.imul(s, 2654435769) >>> 0) / 4294967296;
  const r = m(0.18, 0.62, i);
  return t
    ? a < 0.29 + 0.062 * r - 0.02 * n
      ? 'toss'
      : a < 0.65 + 0.02 * r - 0.03 * rn(e)
        ? 'buckle'
        : 'roll'
    : (a -= 0.34 * r) < 0
      ? 'fling'
      : (a -= 0.22 + 0.115 * _(0, -n) - 0.055 * r) < 0
        ? 'back'
        : (a -= 0.21 + 0.115 * _(0, n) - 0.096 * r) < 0
          ? 'fold'
          : a < 0.215 + 0.115 * rn(e) - 0.067 * r
            ? 'turn'
            : 'knees';
}
function Q(s, e, n, i, t) {
  ((s.x = n),
    (s.z = i),
    (s.weight = A(1, t)),
    (s.side = rn(n) > 0.12 ? Math.sign(n) : e & 1 ? 1 : -1),
    (s.kind = Rn(e, n, i, s.weight, s.quad)));
}
function In(s, e, n, i) {
  var l;
  const t = e.game;
  let a,
    r = 0,
    u = 0;
  if (n.e === 'volley') a = t.gatePos[n.g];
  else if (n.e === 'allyhit') a = (l = t.master) == null ? void 0 : l.to;
  else if (n.pid === 0) a = t.blastOrigin;
  else if (n.pid) {
    const d = t.impactPlayers;
    for (let v = 0; d && v < d.length; v++)
      if (d[v][0] === n.pid) {
        ((r = i.x - d[v][1]), (u = i.z - d[v][2]));
        break;
      }
  }
  a && ((r = i.x - a.x), (u = i.z - a.z));
  const h = r * r + u * u < 0.0625 ? 4 : Math.round(((Math.atan2(r, u) - e.facing) * 4) / E) & 7;
  Q(s, e.id, H((h * E) / 4), I((h * E) / 4), Math.round((16 * n.d) / e.maxHp) / 16);
}
const Wn = new Set(['kingSpider', 'spiderling', 'duneScorpion', 'sunScarab', 'jadeMantis', 'reefCrab']),
  Dn = new Set([
    'wolf',
    'fox',
    'boar',
    'toad',
    'spawnling',
    'wolfKing',
    'greatKhan',
    'kingLancer',
    'mantis',
    'kingMantis',
    'brassKoi',
    'lotusSprite',
    'pearlPuffer',
    'petalMoth',
  ]),
  Fn = new Set(['peacockKing', 'craneSage', 'rimeCrane']),
  An = new Set([
    'kingPipa',
    'kingSword',
    'kingIncense',
    'kingPainter',
    'gateWater',
    'gateLake',
    'kingShaman',
  ]),
  Cn = {
    bullKing: 0.46,
    bearKing: 0.44,
    tigerVanguard: 0.43,
    kingMonkey: 0.38,
    rhinoKing: 0.4,
    mantis: 0.55,
    kingMantis: 0.55,
    starTortoise: 0.53,
    moonBear: 0.47,
    boar: 0.34,
    kilnLion: 0.41,
    pearlPuffer: 0.39,
    petalMoth: 0.34,
    brassKoi: 0.32,
    kingViper: 0.28,
    ironArms: 0.39,
  },
  Gn = { croc: 0.11, rhinoKing: 0.12, quill: 0.09, bomber: 0.12, duneRam: 0.12, tigerVanguard: 0.045 },
  En = { bomber: 0.17, quill: 0.13, archer: 0.086, hoopoe: 0.095 },
  Qn = { warEagle: 6.65, hawk: 7.62, woodKite: 9.2, tideGull: 5.94, craneFencer: 6.6 };
function Vn(s, e, n) {
  const i = n.actor,
    t = Kn[e];
  ((n.boss = !!t.boss),
    (n.wide = Wn.has(e)),
    (n.quad = !!i.p.forelegs || Dn.has(e) || n.wide),
    (n.fly = !!t.fly),
    (n.coil = e === 'viper'),
    (n.hopper = e === 'toad' || e === 'spawnling'),
    (n.shoulder = Gn[e] || 0),
    (n.pack = En[e] || 0),
    (n.breast = e === 'tideGull' || e === 'craneFencer' ? 0.114 : e === 'hawk' ? 0.235 : 0.19),
    (n.train = Fn.has(e)),
    (n.court = An.has(e)),
    (s.lowBody = n.quad),
    (n.beat = Qn[e]));
  const a = i.p.skull.position;
  ((n.rake = A(0.84, Math.atan2(a.z, a.y) + i.p.spine.rotation.x)),
    (n.width = Cn[e] ?? _(n.quad ? 0.14 : 0.218, i.pelvisY * (n.quad ? 0.39 : 0.34), i.p.hipSpan || 0)),
    (n.hit = -1),
    (n.until = 0),
    (n.start = -1),
    Q(n, 0, 0, -1, 0.1));
  let r, u, h;
  ((s.bindRaider = (p) => {
    ((r = p), (u = null), Q(n, p.id, 0, -1, 0.1));
  }),
    (s.onReport = (p) => {
      !r ||
        i.dead ||
        i.act === 'collapse' ||
        (p.e === 'die' && u && h === r.stamp && (!u.pid || p.by === u.pid) && In(n, r, u, p),
        (p.e === 'hit' && !p.w) || p.e === 'volley' || p.e === 'doorhurt' || p.e === 'allyhit'
          ? ((u = p), (h = r.stamp))
          : (u = null));
    }),
    (n.stride = 0.95 + 0.15 * I(i.seed * 4.27)),
    (n.lean = 0.077 * H(i.seed * 1.68)),
    (n.cant = 0.05 * I(i.seed * 2.32)),
    (i.runHz *= 1 + 0.087 * H(i.seed * 3.73)),
    (s.impact = (p, q, M, o, X = !1, c = s.group.rotation.y, $ = !1) => {
      if (i.dead || i.act === 'collapse') return;
      const x = s.group.rotation.y,
        k = Math.hypot(q, M);
      (k > 1e-4 ? ((q /= k), (M /= k)) : ((q = -H(c)), (M = -I(c))),
        $ || Q(n, p, q * I(c) - M * H(c), q * H(c) + M * I(c), o),
        !X &&
          ((n.hitX = q * I(x) - M * H(x)),
          (n.hitZ = q * H(x) + M * I(x)),
          (n.strength = m(0.01, n.boss ? 0.18 : 0.48, o)),
          (n.hit = i.time),
          (n.duration = n.boss ? 0.185 : 0.22 + 0.205 * n.strength),
          (n.until = n.hit + n.duration)));
    }),
    (s.onBlow = (p, q, M, o, X) => {
      const c = o && (o.x || o.z);
      s.impact(
        p.id,
        c ? o.x : M ? p.pos.x - M.x : 0,
        c ? o.z : M ? p.pos.z - M.z : 0,
        q / p.maxHp,
        X,
        p.facing,
        !0,
      );
    }));
  const l = (n.entry = {
      time: -1,
      tx: 0,
      ty: 0,
      tz: 0,
      hx: 0,
      hy: 0,
      hz: 0,
      x: 0,
      run: 1,
      carry: 0,
      recover: 0,
      align: 0,
      sn: 0,
      cs: 1,
    }),
    { setDead: d, cancelAction: v, play: Y, dispose: P } = s;
  let y = !1;
  ((s.dispose = () => {
    ((y = !0), (u = r = null), P());
  }),
    (s.play = (p, q) => {
      i.act === 'collapse' || (p === 'hit' && n.hit === i.time) || Y(p, q);
    }),
    (s.cancelAction = () => {
      if (i.act === 'collapse') return !1;
      ((n.until = 0), (l.time = -1), v());
    }),
    (n.span = n.boss ? (n.quad ? 1.72 : 1.84) : n.fly ? 0.53 : 0.79),
    n.boss && (s.fallTime = n.span));
  for (const p of s.group.children)
    p.isSkinnedMesh && ((n.bound ??= p.boundingSphere), (p.boundingSphere = n.bound));
  const z = n.bound.center.y,
    b = n.bound.radius,
    f = s.group.position.clone();
  (Object.defineProperty(s, 'bodyPos', {
    get() {
      if (!i.dead && i.act !== 'collapse') return null;
      const { rig: p, spinG: q, inner: M, root: o } = i.p;
      return (
        f
          .copy(p.position)
          .applyQuaternion(q.quaternion)
          .multiply(M.scale)
          .multiply(o.scale)
          .applyQuaternion(o.quaternion)
          .add(o.position),
        (f.y = 0),
        f
      );
    },
  }),
    (s.setDead = (p) => {
      if (!!p !== i.dead) {
        if (((n.until = 0), p)) {
          const q = i.act === 'collapse';
          if (
            (q && (n.kind = n.quad ? 'buckle' : 'knees'),
            (l.carry = q ? i.actT : 0),
            (n.start = i.time - l.carry),
            (l.recover = m(n.span + 0.06, n.span + 0.55, l.carry)),
            (l.x = 0),
            (l.run = 1),
            !q && l.time === i.time)
          ) {
            const { rig: o, move: X } = i.p,
              c = i.P;
            ((l.x = o.position.x),
              i.run && (l.run = X.run / (i.run * n.stride)),
              (c[an] = X.rise),
              (c[V] = o.position.z),
              (c[pn] = o.rotation.x),
              (c[fn] = o.rotation.z),
              (c[O] = l.tx),
              (c[U] = l.ty),
              (c[dn] = l.tz),
              (c[J] = l.hx),
              (c[N] = l.hy),
              (c[Sn] = l.hz),
              (c[kn] = X.swing),
              (c[g] = X.cast),
              (c[Xn] = X.slash));
          }
          const M = r && !q ? r.facing - s.group.rotation.y : 0;
          if (
            ((l.align = Math.atan2(H(M), I(M))),
            (l.sn = H(M)),
            (l.cs = I(M)),
            (n.floor = n.fly ? -s.group.position.y / i.p.inner.scale.y : 0),
            n.coil && (n.bound.radius = b + 0.36 * i.p.inner.scale.y),
            (n.heading = Math.atan2(-n.x, -n.z)),
            n.fly)
          ) {
            const o = (i.seed + i.time) * n.beat;
            n.glide = ((2 * E + (0.22 - (o % (2 * E)))) % (2 * E)) / n.beat;
          }
        } else
          ((l.time = -1),
            (l.x = 0),
            (l.run = 1),
            n.bound.center.set(0, z, 0),
            (n.bound.radius = b),
            Q(n, (r == null ? void 0 : r.id) ?? 0, 0, -1, 0.1));
        d(p);
      }
    }),
    (s.act = (p) =>
      !n.boss || y || i.dead || i.act === 'collapse' || (p !== 'entrance' && p !== 'roar' && p !== 'collapse')
        ? !1
        : ((i.act = p),
          (i.actT = 0),
          (i.actDur = p === 'entrance' ? 1.18 : p === 'roar' ? 1.31 : n.span + 0.55),
          !0)));
}
function On(s, e, n, i) {
  const { rig: t, spine: a, skull: r } = s.p,
    u = n.entry,
    h = (s.time - n.hit) / n.duration,
    l = n.strength,
    d = m(0, 0.18, h) * (1 - m(0.19, 0.91, h)),
    v = m(0.16, 0.49, h) * (1 - m(0.54, 1, h)),
    Y = d * (n.boss ? 0.115 + 0.084 * l : 0.246 + 0.29 * l),
    P = Y * (n.quad ? 0.7 : 1),
    y = n.hitX * Y,
    z = n.hitZ * P,
    b = s.pelvisY * (n.boss ? 0.108 * d : 0.042 * d + 0.175 * l * v),
    f = Y * (n.boss ? 0.21 : n.quad ? 0.48 : 0.35) + 0.072 * l * v;
  ((i.rise -= b),
    (i.run *= 1 - 0.46 * l * v),
    (i.cast += n.boss ? 0.32 * d : 0.095 * l * d),
    (i.swing -= 0.28 * Y),
    (i.slash += 0.46 * y),
    t.position.set(n.hitX * f, s.pelvisY + i.rise, e[V] + n.hitZ * f),
    t.rotation.set(e[pn] + 0.27 * z, 0, e[fn] - 0.29 * y),
    a.rotation.set(e[O] + 0.76 * z + (n.boss ? 0.065 : 0.14 * l) * v, e[U] + 0.47 * y, e[dn] - 0.81 * y),
    r.rotation.set(e[J] + 0.66 * z + 0.17 * v, e[N] + 0.64 * y, e[Sn] - 0.65 * y),
    (u.time = s.time),
    (u.tx = a.rotation.x),
    (u.ty = a.rotation.y),
    (u.tz = a.rotation.z),
    (u.hx = r.rotation.x),
    (u.hy = r.rotation.y),
    (u.hz = r.rotation.z));
}
function Un(s, e, n, i) {
  const t = s.act === 'roar',
    a = m(0, 0.15, i) * (1 - m(0.15, 0.37, i)),
    r = m(0.17, 0.39, i) * (1 - m(t ? 0.68 : 0.43, 0.91, i)),
    u = t ? 0 : m(0.4, 0.55, i) * (1 - m(0.55, 0.88, i)),
    h = t ? H(48 * i) * r : 0,
    l = t ? (n.quad ? 0.39 : 0.46) : 0.28;
  ((e[an] += s.pelvisY * (0.11 * r - 0.19 * a - 0.24 * u)),
    (e[V] += 0.18 * u - 0.075 * a),
    (e[pn] += 0.13 * u - 0.088 * r),
    (e[fn] += 0.067 * n.side * (a - u)),
    (e[O] += 0.42 * a - l * r + 0.54 * u),
    (e[U] += n.side * ((t ? 0.16 : 0.48) * r - 0.28 * a - 0.34 * u)),
    (e[J] += 0.31 * a - (n.quad ? 0.38 : l) * r + 0.29 * u + 0.055 * h),
    (e[N] -= n.side * (0.37 * r + 0.06 * h)),
    (e[g] = r + 0.17 * a),
    (e[Xn] = n.side * (0.53 * r - 0.62 * u)),
    (e[kn] = 0.88 * u - 0.53 * a + (t ? 0.39 : -0.31) * r),
    n.court
      ? ((e[U] += n.side * (0.39 * a - 0.48 * u)),
        (e[dn] += 0.21 * n.side * r),
        (e[kn] += 0.58 * a - 0.43 * u),
        (e[g] += 0.47 * u))
      : n.quad
        ? ((e[O] += 0.15 * r - 0.24 * u), (e[V] += 0.16 * u), (e[J] -= 0.21 * r))
        : n.train && ((e[g] += 0.33 * u), (e[N] += 0.67 * n.side * u)));
}
function Jn(s, e, n, i) {
  const { rig: t, spine: a, skull: r } = s.p,
    u = s.pelvisY,
    h = n.entry,
    l = s.dead ? s.time - n.start : s.actT,
    d = A(1, l / n.span);
  let v = 1;
  s.dead
    ? h.recover && (v -= h.recover * (1 - m(0, 0.38, l - h.carry)))
    : (v -= m(n.span + 0.06, n.span + 0.55, l));
  const Y = (n.boss ? m(0.27, 1, d) : d) * v,
    P = m(0, 0.074, d) * (1 - m(0.09, n.boss ? 0.31 : 0.38, d)) * v,
    y = n.boss ? m(0.09, 0.26, d) * (1 - m(0.26, 0.51, d)) * v : 0,
    z = n.boss ? m(0.26, 0.43, d) * (1 - m(0.43, 0.62, d)) * v : 0,
    b = s.dead ? n.kind : n.quad ? 'buckle' : 'knees',
    f = n.side,
    p = b === 'fling' || b === 'toss',
    q = b === 'knees' || b === 'buckle',
    M = p ? 0.62 : 0.79,
    o = m(q ? 0.38 : 0.095, M, Y),
    X = m(M, M + 0.063, Y) * (1 - m(M + 0.063, M + 0.165, Y)),
    c = m(0.05, 0.34, Y) * (1 - m(0.41, 0.78, Y)),
    $ = 0.28 * P + 0.11 * y,
    x = 1 - m(0, 0.17, d) * v;
  let k = 0,
    S = 0,
    B = 0,
    T = 0,
    Z = 0,
    F = 0,
    j = 0,
    L = (0.12 + 0.21 * n.weight) * o,
    C = 0,
    G = q ? 0.425 * c : 0.11 * c,
    R = n.width;
  if (b === 'back')
    ((k = -1.64 * o),
      (B = -0.54 * n.x * o),
      (T = -0.34 * c + (0.22 - n.rake * 0.69) * o),
      (R *= 0.78),
      (F = -u * 0.82 * o));
  else if (b === 'fold')
    ((k = 1.45 * o),
      (B = 0.45 * n.x * o),
      (T = 0.86 * c * (1 - o) + (0.053 - n.rake) * o),
      (Z = f * 0.95 * o),
      (F = u * 0.79 * o),
      (G = 0.27 * c));
  else if (b === 'turn')
    ((B = f * 4.36 * m(0.01, 0.87, Y)),
      (S = f * 1.53 * o),
      (j = f * 0.84 * o),
      (T = 0.51 * c + 0.19 * o),
      (Z = -f * 0.33 * o),
      (L += 0.32 * o));
  else if (b === 'knees')
    ((S = -f * 1.53 * o),
      (j = -f * 0.81 * o),
      (k = 0.17 * c),
      (T = 0.47 * c + 0.32 * o),
      (B = f * 0.39 * o),
      (L += 0.26 * o));
  else if (p) {
    const W = A(1, Y / M),
      Hn = 1 - A(1, (1 - Y) / (1 - M)) ** 3;
    ((L = ((0.37 + 0.44 * n.weight) * W + (0.12 + 0.29 * n.weight) * Hn) * (n.boss ? 0.74 : 1)),
      (C = 4 * W * (1 - W) * (0.18 + 0.39 * n.weight)),
      n.quad
        ? ((S = -f * 1.69 * o), (k = -0.43 * c), (B = f * 0.46 * o))
        : ((k = -1.65 * o), (B = n.heading * o), (R *= 0.78)),
      (T = -0.29 * c + (n.quad ? 0.12 : 0.22 - n.rake * 0.69) * o));
  } else
    b === 'roll'
      ? ((S = -f * 1.66 * o), (B = f * 0.39 * o), (T = 0.21 * c), (L += 0.28 * o))
      : ((k = 0.24 * c),
        (S = -f * 1.43 * o),
        (T = 0.083 * c),
        (G = 0.31 * c),
        (B = -f * 0.24 * o),
        (F = 0.21 * o));
  n.fly
    ? ((R = n.floor + n.breast),
      (k = 0.34 * c + 0.14 * o),
      (S = -f * (0.54 * c + 0.09 * o)),
      (B += f * 0.74 * o),
      (T = j = 0))
    : n.coil
      ? ((R = 0.105),
        (k = 0.48 * o - 0.23 * c),
        (S = -f * 0.19 * c),
        (T = j = F = 0),
        (Z = f * 0.68 * o),
        (B += f * 0.82 * o),
        (L *= 0.54))
      : n.train && b !== 'fold'
        ? ((b === 'back' || p) && ((B -= f * 0.78 * o), (k = -0.46 * c), (S = f * 1.54 * o)),
          (j = 0),
          (R = n.width + 0.07))
        : n.hopper
          ? ((k *= 0.45), (S *= q ? 0.16 : 1.8), (R = q ? 0.234 : 0.295), q || (C += 0.185 * rn(H(S))))
          : n.wide
            ? ((S *= 0.29), (k *= 0.47), (R = A(u * 0.74, 0.32)))
            : b === 'back' || b === 'fling'
              ? ((R += n.pack * 0.72), (T += n.pack * o))
              : b !== 'fold' && b !== 'buckle' && (R += n.shoulder);
  const zn = _(0.27 * z, G * (1 - o)),
    Pn = (R - u) * o + u * (0.075 * y - zn) + C + 0.062 * X;
  let hn = n.x * (L + $ * 0.43),
    w = F + n.z * (L + $ * 0.43);
  if (s.dead && h.align) {
    const W = hn;
    ((hn = W * h.cs + w * h.sn), (w = w * h.cs - W * h.sn), (B += h.align * o));
  }
  if ((t.position.set(hn + h.x * x, u + Pn + e[an] * x, w + e[V] * x), s.dead)) {
    const W = n.bound.center.copy(t.position);
    (s.spinAng && W.applyQuaternion(s.p.spinG.quaternion), W.multiply(s.p.inner.scale));
  }
  (t.rotation.set(k + e[pn] * x + n.z * $ * 0.33, B, S + e[fn] * x - n.x * $ * 0.36, 'YXZ'),
    a.rotation.set(
      e[O] * x + T + n.z * $ - 0.34 * y + (n.quad ? 0.14 : 0.31) * z - 0.08 * X,
      e[U] * x + f * (0.18 * c + 0.24 * y) + j,
      e[dn] * x - n.x * $,
    ),
    r.rotation.set(
      e[J] * x + 0.33 * c + (n.coil ? 0.85 : 0.25) * o - 0.4 * y + 0.31 * z + 0.62 * n.z * $ + 0.17 * X,
      e[N] * x + Z,
      e[Sn] * x + f * 0.19 * o - 0.63 * n.x * $,
    ),
    (i.run *= x * h.run));
  const Zn = n.quad || n.fly ? 0 : b === 'fold' ? -0.68 : j ? 0.24 : -0.43;
  ((i.swing = i.swing * x - 0.32 * P + 0.41 * y - 0.21 * z + 0.21 * c + Zn * o),
    (i.slash = i.slash * x + f * (0.38 * c - 0.22 * y) + 0.26 * j),
    (i.cast = i.cast * x + 0.87 * y + 0.14 * P),
    (i.rise = e[an] * x + u * (0.06 * y - zn + 0.085 * o)),
    (i.dead = Y > 0.48),
    (i.bank = k),
    (i.settle = o),
    s.dead &&
      (i.time = s.seed + n.start + (n.fly ? n.glide * m(0, 0.72, d) : _(h.carry, A(l, n.span * 0.76)))));
}
const {
    BY: ln,
    BX: $n,
    BZ: Tn,
    BF: nn,
    TX: en,
    TY: yn,
    TZ: xn,
    HX: sn,
    HY: mn,
    HZ: qn,
    X1: Mn,
    WR: tn,
    WL: on,
  } = D.CI,
  { sin: K, cos: cn, PI: un, max: vn } = Math;
function ee(s, e, n) {
  const i = D.finish(s, { ...n, pose: Nn, apply: _n, deadRot: 0, deadLift: 0 });
  return (Vn(i, e, s.gait), i);
}
function Nn(s, e) {
  const { gait: n } = s.p;
  if (!s.time) {
    ((n.actor = s), (s.clock = 0), e.fill(0), (e[sn] = -0.085));
    return;
  }
  const i = (s.clock = s.seed + s.time);
  if (s.dead) {
    e.fill(0);
    return;
  }
  e[nn] = e[qn] = e[Mn] = e[tn] = e[on] = 0;
  const t = s.runPh,
    a = s.run,
    r = K(t),
    u = K(i * 2.7),
    h = (1 - a) * K(i * 1.12);
  if (
    ((e[ln] = 0.017 * u + n.bounce * a * (n.hop ? vn(0, r) : r * r)),
    (e[$n] = 0.035 * a * (1 - 2 * r * r)),
    (e[Tn] = 0.064 * a * cn(t) + 0.033 * h),
    (e[en] = 0.123 * a + 0.026 * u + n.lean),
    (e[yn] = 0.162 * a * r + 0.061 * h),
    (e[xn] = n.cant - 0.068 * h),
    (e[sn] = -0.085 - 0.08 * a + 0.05 * K(i * 1.8) - 0.57 * n.lean),
    (e[mn] = 0.19 * (1 - a) * K(i * 0.95)),
    !s.act)
  )
    return;
  const l = s.actT / s.actDur;
  if (s.act === 'hit') {
    const p = K(un * Math.sqrt(l));
    ((e[en] -= 0.29 * p), (e[nn] -= 0.15 * p), (e[qn] += 0.23 * p));
    return;
  }
  if (s.act === 'entrance' || s.act === 'roar') return Un(s, e, n, l);
  if (s.act === 'collapse') return;
  const d = s.act === 'castUp' || s.act === 'cast',
    v = s.act === 'dash',
    Y = d ? 0.63 : 0.24,
    P = d ? 0.84 : 0.4,
    y = D.smooth(0, Y, l) * (1 - D.smooth(Y, P, l)),
    z = D.smooth(Y, P, l) * (1 - D.smooth(P, 1, l)),
    b = z - 1.09 * y,
    f = s.act === 'attack2' ? -1 : 1;
  ((e[Mn] = b),
    (e[tn] = d || s.act === 'spin' ? K(un * l) : 0),
    (e[on] = d ? 0 : f * b),
    (e[ln] += y * (d ? 0.2 : -0.086) - z * 0.045),
    (e[nn] += (v ? 0.43 : 0.26) * z - 0.157 * y),
    (e[en] += (d ? 0.49 : 0.35) * b + (v ? 0.25 : 0)),
    (e[yn] += 0.59 * e[on]),
    (e[xn] -= 0.13 * f * z),
    (e[sn] += 0.17 * b - 0.25 * e[tn] + 0.29 * y),
    (e[mn] += 0.32 * f * y));
}
function _n(s, e) {
  const { rig: n, spine: i, skull: t, move: a, gait: r } = s.p;
  if (
    ((a.bank = a.settle = 0),
    (a.time = s.clock),
    (a.phase = s.runPh),
    (a.run = s.run * (r.stride ?? 1)),
    (a.swing = e[Mn]),
    (a.cast = e[tn]),
    (a.slash = e[on]),
    (a.rise = e[ln]),
    (a.dead = !1),
    s.dead || s.act === 'collapse')
  )
    return Jn(s, e, r, a);
  if (s.time < r.until) return On(s, e, r, a);
  (n.position.set(0, s.pelvisY + e[ln], e[nn]),
    n.rotation.set(e[$n], 0, e[Tn], 'XYZ'),
    i.rotation.set(e[en], e[yn], e[xn]),
    t.rotation.set(e[sn], e[mn], e[qn]));
}
function se(
  s,
  {
    x: e,
    z: n,
    h: i,
    width: t,
    coat: a,
    hoof: r = !1,
    foot: u = Yn,
    mat: h = 'fur',
    front: l = !1,
    plate: d = !1,
    bird: v = !1,
    spotted: Y = !1,
    boot: P = !1,
  },
) {
  const { body: y, p: z, joint: b, shape: f, oval: p, ring: q, animate: M } = s;
  (l && (z.forelegs = !0), (z.hipSpan = vn(z.hipSpan || 0, e + t * 0.83)));
  for (const o of jn) {
    const X = b(y, [o * e, 0, n]),
      c = i * 0.535,
      $ = b(X, [0, -c, 0]),
      x = b($, [0, -c, 0]);
    if (
      (f(
        X,
        a,
        [
          [0, t * 0.85, 0, t * 0.42],
          [0, 0, 0, t * 1.18, t * 1.31],
          [0, -c * 0.51, 0, t, t * 1.08],
          [0, -c, 0, t * 0.67],
        ],
        h,
      ),
      Y && s.level)
    )
      for (let k = 0; k < 14; k++) {
        const S = 0.05 + (0.73 * k) / 14,
          B = k * 2.4,
          T = (1.14 - 0.455 * S) * t,
          Z = t * (0.156 + 0.037 * K(k));
        p(X, Yn, [cn(B) * T, -c * S, K(B) * T * 1.09], [Z, Z * 1.26, Z], 'fur');
      }
    if (
      (f(
        $,
        d ? Bn : a,
        [
          [0, 0.05, 0, t * 0.67],
          [0, -0.25 * c, 0, t * 0.78],
          [0, -c * 0.92, 0, t * 0.47],
          [0, -c, 0, t * 0.45],
        ],
        d ? 'iron' : h,
      ),
      d &&
        (q($, bn, [0, -c * 0.2, 0], t * 0.77, 0.022),
        s.level && q($, bn, [0, -c * 0.82, 0], t * 0.54, 0.015)),
      p(x, u, [0, 0, t * 0.37], [t * 0.87, t * 0.63, t * (r ? 0.95 : 1.32)], r ? 'bone' : 'hide'),
      P)
    ) {
      const k = d ? Bn : u;
      (f(
        x,
        k,
        [
          [0, 0, -0.76 * t, 0.29 * t, 0.39 * t],
          [0, 0, -0.29 * t, t * 0.88, t * 0.69],
          [0, -0.07 * t, 1.14 * t, t * 0.94, t * 0.51],
          [0, 0.03 * t, 1.74 * t, t * 0.51, t * 0.334],
          [0, 0.11 * t, 1.88 * t, 0],
        ],
        'hide',
        9,
      ),
        s.level &&
          (q(x, bn, [0, 0.12 * t, 0.68 * t], 0.72 * t, 0.083 * t, [0, 0, 0], [1.22, 0.68, 1]),
          q($, k, [0, -c * 0.813, 0], 0.616 * t, 0.017)));
    } else if (v)
      for (const k of [-1, 0, 1]) {
        const S = k * t * 1.46,
          B = t * (3.04 - k * k * 0.48);
        s.shape(
          x,
          u,
          [
            [0, 0, 0, t * 0.39],
            [S * 0.38, -t * 0.2, B * 0.64, t * 0.29],
            [S, -t * 0.35, B, t * 0.19],
            [S, -t * 0.62, B + t * 0.44, 0],
          ],
          'bone',
          6,
        );
      }
    else if (r)
      for (const k of [-1, 1])
        p(x, u, [k * t * 0.36, -0.19 * t, t * 0.96], [t * 0.456, t * 0.49, t * 0.69], 'bone');
    else if (s.level)
      for (const k of [-1, 0, 1]) {
        const S = k * t * 0.43;
        (p(x, a, [S, -0.16 * t, 1.22 * t], [0.34 * t, 0.43 * t, 0.54 * t], h),
          s.tip(x, Ln, [S, 0, 1.34 * t], [S, -0.42 * t, 1.98 * t], 0.185 * t, [0, 0.03, 0], 'bone', 0.88));
      }
    M(() => {
      const { phase: k, run: S, rise: B, bank: T, settle: Z } = z.move,
        F = z.gait.hop,
        j = k + (F ? (l ? un : 0) : (o * (l ? -1 : 1) * un) / 2),
        L = S * K(j) * i * 0.42 + o * 0.058 + Z * i * (o * 0.105 + 0.16 * T),
        C = i - t * 0.61 + B - S * i * 0.27 * vn(0, cn(j)) - Z * i * (0.26 + 0.078 * o) - n * T,
        G = Math.acos(Math.min(1, Math.hypot(L, C) / (2 * c))) * (l ? -1 : 1);
      ((X.rotation.x = -Math.atan2(L, C) - G),
        ($.rotation.x = G * 2),
        x.rotation.set(-X.rotation.x - $.rotation.x + 0.37 * Z, o * (0.13 + 0.2 * Z), 0));
    });
  }
}
function te(s, e, n, i = 'fur') {
  let t = s.body;
  for (let a = 0; a < e.length - 1; a++) {
    const [r, u, h, l] = e[a],
      [d, v, Y, P] = e[a + 1],
      y = e[a - 1] || [0, 0, 0],
      z = [d - r, v - u, Y - h],
      b = s.joint(t, [r - y[0], u - y[1], h - y[2]]);
    (s.shape(
      b,
      n[a % n.length],
      [
        [0, 0, 0, l],
        [...z.map((f) => f * 0.46), Math.max(l, P) * 1.04],
        [...z, P],
      ],
      i,
      8,
    ),
      a && s.oval(b, n[a % n.length], [0, 0, 0], [l, l, l], i),
      s.animate(() => {
        const f = s.p.move;
        ((b.rotation.y = 0.145 * K(f.time * 2.45 - a * 0.68) + f.run * 0.086 * K(f.phase - a * 0.4)),
          (b.rotation.x = 0.063 * cn(f.time * 2 - a * 0.6) + f.cast * 0.083));
      }),
      (t = b),
      a === e.length - 2 && s.anchor('tail', b, z));
  }
}
export { ee as f, se as l, te as t };
