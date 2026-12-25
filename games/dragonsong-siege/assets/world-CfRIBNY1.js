const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      'assets/pass-DC4iefiH.js',
      'assets/three.module-DmVVhVvg.js',
      'assets/toon-mYFpz2Z5.js',
      'assets/map-BTntZ7Ml.js',
      'assets/passWeather-B1jDYkiz.js',
      'assets/field-PjvKIDgU.js',
      'assets/changbaiLook-BCefswYW.js',
      'assets/cinderAssets-BjOfoaHH.js',
      'assets/firelight-BSdzo6cN.js',
      'assets/maple-B_QncDZ7.js',
      'assets/cinderLake-CbuLbnbs.js',
      'assets/looks-B8KAUUsr.js',
      'assets/stone-TEwUz6Hs.js',
    ]),
) => i.map((i) => d[i]);
import { _ as Ma } from './preload-helper-ckwbz45p.js';
import {
  n as $s,
  S as Ws,
  R as Bs,
  t as Ns,
  Q as Ka,
  V as Zt,
  g as ge,
  G as Kt,
  B as Jt,
  c as $0,
  b as vt,
  d as Z0,
  k as oe,
  j as to,
  I as Fn,
  as as Zs,
  M as xo,
  a as xt,
  P as At,
  C as io,
  e as R0,
  i as Qt,
  ad as Ot,
  aG as ba,
  aF as yo,
  E as Ee,
  T as Gt,
  a9 as Pn,
  D as va,
  X as pe,
  aC as ue,
  ax as Us,
  A as ya,
  F as ka,
  h as za,
  q as On,
  aH as Xs,
  Y as Hs,
  v as qs,
  o as js,
  p as Vs,
  O as Js,
  U as Qs,
  r as Ks,
  W as Ys,
  N as tr,
  s as or,
  l as Sa,
  x as er,
  y as nr,
  z as ar,
  H as sr,
  J as rr,
  K as cr,
  aU as Gn,
  Z as lr,
} from './three.module-DmVVhVvg.js';
import { w as ir } from './winterBanner-BrmZ5tN0.js';
import { s as Pa, f as fr } from './stone-TEwUz6Hs.js';
import { m as Ya, a as Ta, s as dr } from './mergeScenery-DRBigSk7.js';
import {
  i as hr,
  f as Re,
  o as $t,
  a as G0,
  t as ht,
  r as It,
  p as Vo,
  e as Ke,
  d as Ia,
  g as pr,
} from './toon-mYFpz2Z5.js';
import {
  h as pn,
  s as ur,
  w as mr,
  e as Da,
  d as xr,
  f as gr,
  g as wr,
  j as Mr,
  k as br,
  n as Dt,
  o as vr,
  q as yr,
  r as kr,
  u as zr,
  v as Sr,
  x as ts,
  A as Pr,
  B as Tr,
  a as Ca,
  C as Ir,
  b as Dr,
  l as Cr,
  D as Ar,
  p as Tn,
  E as Lr,
  F as Er,
  G as _r,
  H as Fr,
  I as Aa,
  J as Or,
  L as Gr,
  M as fo,
  N as Rr,
  P as $r,
  Q as Wr,
  R as Br,
  S as Nr,
  t as Zr,
} from './passWoods-B-KZTmgu.js';
import { l as Ur } from './cinderAssets-BjOfoaHH.js';
import { b as Xr, s as Hr } from './battleView-DuvLsIHW.js';
import { m as os } from './resolve-C556_1NC.js';
import { M as qr, T as jr } from './map-BTntZ7Ml.js';
import { E as Rn } from './elements-QiB4Q42q.js';
import { c as $n } from './changbaiLook-BCefswYW.js';
import { p as Vr, f as Jr, a as Qr, b as Kr } from './passWeather-B1jDYkiz.js';
import { p as Yr, a as tc } from './passLanes-CF3-DP1V.js';
import './fx-SsD-wn0D.js';
const es = 'lamdu',
  ns = qr[es],
  Yo = es,
  me = Xr(Yo),
  {
    LANES: Pt,
    GATES: Ut,
    GATE_PATHS: oc,
    WALL_WALK: Io,
    HERO_SPAWN: vo,
    NPC_SPOTS: Ye,
    BOUNDS: ec,
    KING_SPOTS: Po,
    SHOPS: an,
    CAMPS: Ko,
    ROUTES: rl,
  } = ns,
  Do = Yo === 'truongbach';
let Ct = null,
  tn = null,
  as = null;
async function nc() {
  if (!$n(Yo) || Yo !== 'lamdu') return null;
  try {
    if (!Do) {
      const { loadPass: r } = await Ma(
        async () => {
          const { loadPass: a } = await import('./pass-DC4iefiH.js');
          return { loadPass: a };
        },
        __vite__mapDeps([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
      );
      return await r();
    }
    const { loadCinderLake: t } = await Ma(
      async () => {
        const { loadCinderLake: r } = await import('./cinderLake-CbuLbnbs.js');
        return { loadCinderLake: r };
      },
      __vite__mapDeps([10, 1, 7, 3, 8, 2, 11, 6, 12, 9]),
    );
    return await t();
  } catch (t) {
    return (console.warn('Optional materials unavailable. Using the winter terrain.', t), null);
  }
}
async function cl(t) {
  typeof Image > 'u' || ([Ct, tn, as] = await Promise.all([Cr($n(Yo)), nc(), $n(Yo) && Ur(Yo, t)]));
}
const te = !!ns.expanded,
  St = te || Do,
  sn = Mr,
  _e = (t, r) => Rr(t, r, sn),
  de = St ? 216 : 180,
  Vt = { ...ec },
  In = ['low', 'mid', 'high'],
  Mt = -38,
  qt = Pt[0].pts[Pt[0].pts.length - 1].slice(),
  rn = oc.map((t, r) => ({ id: 'gate-' + Ut[r].id, gate: r, pts: [qt.slice(), ...t.map((a) => a.slice())] })),
  ss = [],
  rs = [...Pt, ...rn, ...ss],
  Qo = Ut.findIndex((t) => t.id === 'main') >= 0 ? Ut.findIndex((t) => t.id === 'main') : 1,
  jn = [],
  be = (t, r, a = 0) => !1,
  cs = (t, r) => 1 / 0,
  ac = (t, r, a) => {
    const [f, l] = jn[a];
    return ee(t, r, f[0], f[1], l[0], l[1]);
  },
  sc = (t, r, a = 0) => jn.some((f, l) => ac(t, r, l) < jr.bridges[l].w + a),
  cn = (() => {
    const t = Pt.find((l) => l.id === 'east') || Pt[0],
      r = [...rn[Qo].pts.slice().reverse(), ...t.pts.slice().reverse().slice(1)].map((l) => l.slice()),
      a = (l) => r.some((m) => m[0] === l[0] && m[1] === l[1]),
      f = [r];
    for (const l of Pt) {
      if (l === t) continue;
      const m = l.pts.findIndex(a);
      f.push(
        l.pts
          .slice(0, m < 0 ? l.pts.length : m + 1)
          .reverse()
          .map((_) => _.slice()),
      );
    }
    for (const l of rn) l.gate !== Qo && f.push(l.pts.map((m) => m.slice()));
    return f;
  })(),
  Wn = cn.map((t, r) => {
    const a = t.map((m) => m.slice());
    r === 0 && (a[0] = [a[0][0], -36]);
    const f = a[a.length - 1],
      l = Pt.find((m) => m.pts[0][0] === f[0] && m.pts[0][1] === f[1]);
    return (
      l && l.id === 'south' && a.push([-1, te ? 105 : 76]),
      l && l.id === 'west' && a.push([f[0] - 6.3, f[1] - 3.7]),
      !l && r > 0 && f[1] < -30 && a.push([f[0], -36]),
      a
    );
  }),
  Et = { x: 0, z: -24, r: 16 },
  Lt = { x: Pt[0].pts[0][0], z: Pt[0].pts[0][1], r: 10.5 },
  kt = { x: -16, z: 46, r: 6.5 },
  mt = { x: Pt[1].pts[0][0] - 10, z: Pt[1].pts[0][1] - 4.5 },
  so = (t) => t.look || t.id,
  Dn = [],
  Yt = [
    [66, 7],
    [50, 9],
    [37.2, 10],
    [28, 12],
    [19, 12],
    [8, 16],
    [-5.6, 20],
    [-18, 23],
    [-33, 22],
    [-42, 19],
    [-52, 17],
    [-66, 18],
  ];
te && (Yt.unshift([110, -11], [93, -5], [81, 1], [74, 4]), Yt.push([-76, 23], [-94, 22], [-111, 29]));
const Wt = 2.5;
function Bt(t, r) {
  let a = 1 / 0;
  for (let f = 0; f < Yt.length - 1; f++)
    a = Math.min(a, ee(t, r, Yt[f][0], Yt[f][1], Yt[f + 1][0], Yt[f + 1][1]));
  return a;
}
const xe = Pt.map((t) => {
    for (let r = 0; r < t.pts.length - 1; r++)
      for (let a = 0; a < Yt.length - 1; a++) {
        const [f, l] = t.pts[r],
          [m, _] = t.pts[r + 1],
          [g, d] = Yt[a],
          [b, A] = Yt[a + 1],
          h0 = m - f,
          N = _ - l,
          F = b - g,
          o0 = A - d,
          j = h0 * o0 - N * F;
        if (Math.abs(j) < 1e-9) continue;
        const t0 = ((g - f) * o0 - (d - l) * F) / j,
          C = ((g - f) * N - (d - l) * h0) / j;
        if (t0 >= 0 && t0 <= 1 && C >= 0 && C <= 1) {
          const T = Math.hypot(h0, N);
          return { lane: t.id, x: f + h0 * t0, z: l + N * t0, dx: h0 / T, dz: N / T };
        }
      }
    return null;
  }).filter(Boolean),
  uo = (t, r) => [qt[0] + Math.cos((t * Math.PI) / 180) * r, qt[1] + Math.sin((t * Math.PI) / 180) * r];
function La(t, r) {
  const [a, f] = t[r - 1],
    [l, m] = t[r],
    [_, g] = t[r + 1],
    d = Math.hypot(l - a, m - f),
    b = Math.hypot(_ - l, g - m),
    A = (l - a) / d - (_ - l) / b,
    h0 = (m - f) / d - (g - m) / b,
    N = Math.hypot(A, h0);
  return N < 0.35 ? null : [A / N, h0 / N];
}
function Oo(t, r) {
  const a = [];
  let f = 0,
    l = 0;
  for (let m = 0; m < t.length - 1; m++) {
    const [_, g] = t[m],
      [d, b] = t[m + 1],
      A = Math.hypot(d - _, b - g);
    if (!A) continue;
    const h0 = (d - _) / A,
      N = (b - g) / A;
    let F = l;
    for (; F <= A; F += r) a.push({ x: _ + h0 * F, z: g + N * F, dx: h0, dz: N, s: f + F });
    ((l = F - A), (f += A));
  }
  return a;
}
const rc = -35,
  Ea = (t) => (t > 0 ? (t < 0.25 ? 3 : t < 0.5 ? 2 : t < 0.75 ? 1 : 0) : 4),
  To = {
    spawn: [vo.x, vo.z],
    elder: Ye.elder.slice(),
    captain: Ye.captain.slice(),
    teaLady: Ye.teaLady.slice(),
    guards: [
      [-9.1, -34.75, 0.32],
      [9.1, -34.75, -0.32],
      ...Ut.filter((t) => t.id !== 'main').map((t) => [
        t.x - Math.sign(t.x) * 5,
        -34.75,
        -0.24 * Math.sign(t.x),
      ]),
    ],
    wallGuards: Ut.filter((t) => t.id !== 'main').map((t) => [t.x, 7.3, -35.85]),
    banditCamp: [34, 34],
    wolfDen: [-44, 26],
  },
  _a = [To.spawn, To.elder, To.captain, To.teaLady, ...To.guards],
  Mo = Pt.map((t) => t.pts[0]),
  Bn = {
    kingPipa: 'moc',
    kingSerpent: 'kim',
    kingSword: 'hoa',
    kingViper: 'moc',
    kingMantis: 'kim',
    kingMonkey: 'hoa',
  },
  ln = [
    ...Po.map((t) => ({ what: `king arena ${t.type}`, x: t.x, z: t.z, r: t.r })),
    ...Ko.map((t) => ({ what: `camp ${t.id}`, x: t.x, z: t.z, r: t.r })),
  ],
  _o = (t, r, a = 0) => ln.some((f) => Math.hypot(t - f.x, r - f.z) < f.r + a),
  cc = 2.2,
  $e = { r: 11, cam: 14, low: 2 },
  on = (t, r, a) => {
    const f = r - t.x,
      l = a - t.z,
      m = Math.hypot(f, l);
    return m > 1e-6 ? (f + l) / (Math.SQRT2 * m) : 0;
  },
  ls = (t, r, a) => $e.r + ($e.cam - $e.r) * Math.min(1, Math.max(0, (on(t, r, a) - 0.2) / 0.5)),
  ko = (t, r, a = 0) => Po.some((f) => Math.hypot(t - f.x, r - f.z) < ls(f, t, r) + a),
  Fo = (t, r, a = 0) => (ko(t, r, a) ? $e.low : 1 / 0),
  lc = (t) => [t.x - 2.4, 2.6],
  we = vo,
  Nn = (t) => {
    const r = we.x - t.x,
      a = we.z - t.z,
      f = Math.hypot(r, a) || 1;
    return [r / f, a / f];
  },
  fn = 2.8,
  dn = 6,
  Zn = { minX: -7, maxX: 7, minZ: -34.6, maxZ: -27 },
  ve = 0.6,
  ic = 1.6,
  is = Ut.filter((t) => t.id !== 'main').map((t) => ({
    minX: t.x - t.halfWidth - 1.2,
    maxX: t.x + t.halfWidth + 1.2,
    minZ: -34.6,
    maxZ: -27.5,
  })),
  Un = { minX: -Io.halfWidth, maxX: Io.halfWidth, minZ: Io.minZ, maxZ: Io.maxZ },
  fc = Ut.map((t) => ({
    minX: t.x - t.halfWidth,
    maxX: t.x + t.halfWidth,
    minZ: t.frontZ,
    maxZ: t.frontZ + ic,
  })),
  dc = [],
  hc = [],
  ll = 7,
  pc = 7.6,
  Go = 18;
function fs(t, r, a) {
  const { g: f } = a,
    l = t - f.x,
    m = r - f.z,
    _ = -l * f.nz + m * f.nx,
    g = l * f.nx + m * f.nz;
  return Math.hypot(Math.max(0, Math.abs(_) - a.hu), Math.max(0, a.v0 - g, g - a.v1));
}
function uc(t, r) {
  let a = 1 / 0;
  const f = Math.max(2, Math.ceil((t.maxX - t.minX) / 0.1)),
    l = Math.max(2, Math.ceil((t.maxZ - t.minZ) / 0.1));
  for (let _ = 0; _ <= f; _++)
    for (let g = 0; g <= l; g++)
      (_ > 0 && _ < f && g > 0 && g < l) ||
        (a = Math.min(a, fs(t.minX + ((t.maxX - t.minX) * _) / f, t.minZ + ((t.maxZ - t.minZ) * g) / l, r)));
  const { g: m } = r;
  for (const _ of [-1, 1])
    for (const g of [r.v0, r.v1]) {
      const d = m.x - m.nz * _ * r.hu + m.nx * g,
        b = m.z + m.nx * _ * r.hu + m.nz * g;
      if (d >= t.minX && d <= t.maxX && b >= t.minZ && b <= t.maxZ) return -1;
    }
  return a;
}
function wo(t, r) {
  let a = 1 / 0;
  for (const f of rs)
    for (let l = 0; l < f.pts.length - 1; l++) {
      const m = ee(t, r, f.pts[l][0], f.pts[l][1], f.pts[l + 1][0], f.pts[l + 1][1]);
      m < a && (a = m);
    }
  return a;
}
function Ht(t, r, a, f = 0.05) {
  if (wo(t, r) < fn + a + f) return !1;
  for (const [l, m] of Mo) if (Math.hypot(t - l, r - m) < dn + a + f) return !1;
  {
    for (const l of [Zn, ...is]) if (ke(t, r, l) < a + f) return !1;
    if (ke(t, r, Un) < ve + a + f) return !1;
  }
  return !(Math.hypot(t - vo.x, r - vo.z) < vo.r + a + f);
}
const ke = (t, r, a) => Math.hypot(t - fo(t, a.minX, a.maxX), r - fo(r, a.minZ, a.maxZ)),
  mc = (t, r) => Math.max(t.minX - r.maxX, r.minX - t.maxX, t.minZ - r.maxZ, r.minZ - t.maxZ);
function xc(t, r, a, f, l) {
  let m = 1 / 0;
  const _ = Math.hypot(a - t, f - r),
    g = Math.max(1, Math.ceil(_ / 0.02));
  for (let d = 0; d <= g; d++) {
    const b = d / g;
    m = Math.min(m, ke(t + (a - t) * b, r + (f - r) * b, l));
  }
  for (const [d, b] of [
    [l.minX, l.minZ],
    [l.maxX, l.minZ],
    [l.minX, l.maxZ],
    [l.maxX, l.maxZ],
  ])
    m = Math.min(m, ee(d, b, t, r, a, f));
  return m;
}
function il(t, r, a = {}) {
  const f = a.lanes || Pt,
    l = a.routes || rn,
    m = (N) => N.minX !== void 0 && N.minZ <= Mt - 2 && N.maxZ <= Io.minZ - ve,
    _ = [],
    g = a.heroSpawn || vo,
    d = a.npcs || [...Object.values(Ye), ...To.guards],
    b = a.zones || ln,
    A = a.shops || an,
    h0 = [
      ...t.map((N, F) => ({ kind: 'circle', i: F, c: N })),
      ...r.map((N, F) => ({ kind: 'box', i: F, b: N })),
    ];
  for (const N of h0) {
    const F = (T, o) => (N.c ? Math.hypot(T - N.c.x, o - N.c.z) - N.c.r : ke(T, o, N.b)),
      o0 = (T) => (N.c ? ke(N.c.x, N.c.z, T) - N.c.r : mc(N.b, T)),
      j = N.c ? [N.c.x, N.c.z, N.c.r] : [N.b.minX, N.b.maxX, N.b.minZ, N.b.maxZ];
    if (Un) {
      const T = o0(Un);
      T < ve - 1e-6 &&
        _.push({ what: 'wall walk', kind: N.kind, index: N.i, shape: j, dist: +T.toFixed(3), need: ve });
    }
    fc.forEach((T, o) => {
      const O = o0(T);
      O < 1e-6 &&
        _.push({
          what: `gate front ${Ut[o].id}`,
          kind: N.kind,
          index: N.i,
          shape: j,
          dist: +O.toFixed(3),
          need: 0,
        });
    });
    const t0 = (T) => (N.c ? fs(N.c.x, N.c.z, T) - N.c.r : uc(N.b, T));
    if (
      (hc.forEach((T, o) => {
        const O = t0(T);
        O < 1e-6 &&
          _.push({
            what: `gate front ${Ut[o].id}`,
            kind: N.kind,
            index: N.i,
            shape: j,
            dist: +O.toFixed(3),
            need: 0,
          });
      }),
      m(N.c || N.b))
    )
      continue;
    dc.forEach((T, o) => {
      const O = t0(T);
      O < 1e-6 &&
        _.push({
          what: `gate court ${Ut[o].id}`,
          kind: N.kind,
          index: N.i,
          shape: j,
          dist: +O.toFixed(3),
          need: 0,
        });
    });
    for (const T of [...f, ...l])
      for (let o = 0; o < T.pts.length - 1; o++) {
        const [O, J] = T.pts[o],
          [e0, $] = T.pts[o + 1],
          f0 = N.c ? ee(N.c.x, N.c.z, O, J, e0, $) - N.c.r : xc(O, J, e0, $, N.b);
        f0 < fn - 1e-6 &&
          _.push({
            what: `${l.includes(T) ? '' : 'lane '}${T.id} seg ${o}`,
            kind: N.kind,
            index: N.i,
            shape: j,
            dist: +f0.toFixed(3),
            need: fn,
          });
      }
    for (const T of f) {
      const o = F(T.pts[0][0], T.pts[0][1]);
      o < dn - 1e-6 &&
        _.push({ what: `spawn ${T.id}`, kind: N.kind, index: N.i, shape: j, dist: +o.toFixed(3), need: dn });
    }
    for (const T of [Zn, ...is]) {
      const o = o0(T);
      o < 0 &&
        _.push({
          what: T === Zn ? 'gate forecourt' : `side gate court ${T.minX}..${T.maxX}`,
          kind: N.kind,
          index: N.i,
          shape: j,
          dist: +o.toFixed(3),
          need: 0,
        });
    }
    const C = F(g.x, g.z);
    C < g.r - 1e-6 &&
      _.push({ what: 'hero spawn', kind: N.kind, index: N.i, shape: j, dist: +C.toFixed(3), need: g.r });
    for (const T of b) {
      const o = F(T.x, T.z);
      o < T.r - 1e-6 &&
        _.push({ what: T.what, kind: N.kind, index: N.i, shape: j, dist: +o.toFixed(3), need: T.r });
    }
    for (const T of A) {
      const o = F(T.x, T.z);
      o < 0.3 - 1e-6 &&
        _.push({
          what: `shop ${T.id} keeper`,
          kind: N.kind,
          index: N.i,
          shape: j,
          dist: +o.toFixed(3),
          need: 0.3,
        });
      const [O, J] = Nn(T),
        e0 = Math.atan2(J, O);
      for (const $ of [0.6, 1.2, 1.8, cc])
        for (let f0 = -80; f0 <= 80; f0 += 20) {
          const E0 = e0 + (f0 * Math.PI) / 180,
            J0 = T.x + Math.cos(E0) * $,
            N0 = T.z + Math.sin(E0) * $,
            it = F(J0, N0);
          if (it < -1e-6) {
            _.push({
              what: `shop ${T.id} front`,
              kind: N.kind,
              index: N.i,
              shape: j,
              dist: +it.toFixed(3),
              need: 0,
              at: [+J0.toFixed(2), +N0.toFixed(2)],
            });
            break;
          }
        }
    }
    for (const [T, o] of d) {
      const O = F(T, o);
      O < 0.6 - 1e-6 &&
        _.push({
          what: `npc spot ${T},${o}`,
          kind: N.kind,
          index: N.i,
          shape: j,
          dist: +O.toFixed(3),
          need: 0.6,
        });
    }
  }
  {
    const N = gc(t, r, g, a.bounds || Vt);
    for (const F of A)
      N.near(F.x, F.z, 1.5) ||
        _.push({
          what: `shop ${F.id} unreachable`,
          kind: 'nav',
          index: -1,
          shape: [F.x, F.z],
          dist: +N.dist(F.x, F.z).toFixed(3),
          need: 1.5,
        });
    for (const F of b)
      N.near(F.x, F.z, 1) ||
        _.push({
          what: `${F.what} unreachable`,
          kind: 'nav',
          index: -1,
          shape: [F.x, F.z],
          dist: +N.dist(F.x, F.z).toFixed(3),
          need: 1,
        });
  }
  return {
    violations: _,
    checked: {
      circles: t.length,
      boxes: r.length,
      lanes: f.length,
      gateRoutes: l.length,
      zones: b.length,
      shops: A.length,
    },
  };
}
function gc(t, r, a, f, l = 1, m = 0.55) {
  const _ = os(f, t, r),
    g = f.minX,
    d = f.minZ,
    b = Math.floor((f.maxX - f.minX) / l) + 1,
    A = Math.floor((f.maxZ - f.minZ) / l) + 1,
    h0 = new Uint8Array(b * A),
    N = new Uint8Array(b * A),
    F = { x: 0, z: 0 };
  for (let C = 0; C < A; C++)
    for (let T = 0; T < b; T++)
      ((F.x = g + T * l),
        (F.z = d + C * l),
        _(F, m),
        (h0[C * b + T] = Math.abs(F.x - (g + T * l)) + Math.abs(F.z - (d + C * l)) < 0.02 ? 1 : 0));
  let o0 = -1,
    j = 1 / 0;
  for (let C = 0; C < b * A; C++)
    if (h0[C]) {
      const T = Math.hypot(g + (C % b) * l - a.x, d + ((C / b) | 0) * l - a.z);
      T < j && ((j = T), (o0 = C));
    }
  if (o0 >= 0) {
    const C = [o0];
    for (N[o0] = 1; C.length;) {
      const T = C.pop(),
        o = T % b,
        O = (T / b) | 0;
      for (const [J, e0] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const $ = o + J,
          f0 = O + e0,
          E0 = f0 * b + $;
        $ < 0 || f0 < 0 || $ >= b || f0 >= A || N[E0] || !h0[E0] || ((N[E0] = 1), C.push(E0));
      }
    }
  }
  const t0 = (C, T) => {
    let o = 1 / 0;
    const O = Math.round((C - g) / l),
      J = Math.round((T - d) / l);
    for (let e0 = J - 3; e0 <= J + 3; e0++)
      for (let $ = O - 3; $ <= O + 3; $++)
        $ < 0 ||
          e0 < 0 ||
          $ >= b ||
          e0 >= A ||
          !N[e0 * b + $] ||
          (o = Math.min(o, Math.hypot(g + $ * l - C, d + e0 * l - T)));
    return o;
  };
  return { dist: t0, near: (C, T, o) => t0(C, T) <= o };
}
const S = {
    red: 11023915,
    redDark: 8005152,
    cream: 14536878,
    gold: 13934652,
    goldDark: 10253352,
    teal: 4087398,
    tealDark: 2835274,
    bracket: 3829864,
    blue: 2837106,
    wood: 8016948,
    woodDark: 5519911,
    woodLight: 10187081,
    woodGrey: 7232588,
    iron: 3814964,
    stone: 10327947,
    stoneDark: 7828074,
    stoneLight: 11841183,
    snow: 13687008,
    ivory: 14077368,
    black: 1446417,
    cloth: 13481873,
    hide: 5127987,
    hideDark: 3813417,
    straw: 11901016,
    pine: 3102541,
    pineDark: 2377279,
    rock: 8356489,
  },
  Cn = (t, r, a, f) => pn(Math.round(t * 97) + Math.round(a * 61) * 7919, Math.round(r * 89), f);
function ee(t, r, a, f, l, m) {
  const _ = l - a,
    g = m - f,
    d = _ * _ + g * g;
  let b = d > 0 ? ((t - a) * _ + (r - f) * g) / d : 0;
  b = b < 0 ? 0 : b > 1 ? 1 : b;
  const A = a + _ * b - t,
    h0 = f + g * b - r;
  return Math.sqrt(A * A + h0 * h0);
}
function eo(t, r) {
  let a = 1 / 0;
  for (const f of Wn)
    for (let l = 0; l < f.length - 1; l++) {
      const m = ee(t, r, f[l][0], f[l][1], f[l + 1][0], f[l + 1][1]);
      m < a && (a = m);
    }
  return a;
}
function wc(t) {
  const r = cn[0];
  for (let a = 0; a < r.length - 1; a++) {
    const [f, l] = r[a],
      [m, _] = r[a + 1];
    if (t >= Math.min(l, _) && t <= Math.max(l, _)) return Dt(f, m, (t - l) / (_ - l || 1));
  }
  return 0;
}
function en(t, r = 3) {
  let a = t.map((f) => f.slice());
  for (let f = 0; f < r; f++) {
    const l = [a[0]];
    for (let m = 0; m < a.length - 1; m++) {
      const _ = a[m],
        g = a[m + 1];
      l.push(
        [_[0] * 0.75 + g[0] * 0.25, _[1] * 0.75 + g[1] * 0.25],
        [_[0] * 0.25 + g[0] * 0.75, _[1] * 0.25 + g[1] * 0.75],
      );
    }
    (l.push(a[a.length - 1]), (a = l));
  }
  return a;
}
const bo = new Zt(),
  Fa = new Zt(),
  Ro = new Ka(),
  Oa = new Ns(),
  Me = new Zt(),
  ds = new vt(),
  Oe = new Zt(0, 1, 0);
function Y(t, r, a) {
  return (
    Oa.set(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0, (r && r[3]) || 'XYZ'),
    Ro.setFromEuler(Oa),
    a === void 0 ? Me.set(1, 1, 1) : typeof a == 'number' ? Me.setScalar(a) : Me.set(a[0], a[1], a[2]),
    bo.set(t ? t[0] : 0, t ? t[1] : 0, t ? t[2] : 0),
    new ge().compose(bo, Ro, Me)
  );
}
function U0(t, r) {
  bo.set(r[0] - t[0], r[1] - t[1], r[2] - t[2]);
  const a = bo.length();
  return (
    bo.divideScalar(a),
    Ro.setFromUnitVectors(Oe, bo),
    Me.set(1, a, 1),
    Fa.set((t[0] + r[0]) / 2, (t[1] + r[1]) / 2, (t[2] + r[2]) / 2),
    new ge().compose(Fa, Ro, Me)
  );
}
function i0(t, r, a, f = 0) {
  const l = new Jt(t, r, a);
  if (f) {
    const m = l.attributes.uv,
      _ = [
        [a, r],
        [a, r],
        [t, a],
        [t, a],
        [t, r],
        [t, r],
      ];
    for (let g = 0; g < 6; g++)
      for (let d = 0; d < 4; d++) {
        const b = g * 4 + d;
        m.setXY(b, (m.getX(b) * _[g][0]) / f, (m.getY(b) * _[g][1]) / f);
      }
  }
  return l;
}
function go(t, r, a = r) {
  t.userData.uvScale = [r, a];
  const f = t.attributes.uv;
  for (let l = 0; l < f.count; l++) f.setXY(l, f.getX(l) * r, f.getY(l) * a);
  return t;
}
const z0 = (t, r, a = 8) => new $0(t, r, 1, a);
function Ga(t) {
  for (const r in t.attributes) {
    const a = t.attributes[r],
      f = a.itemSize,
      l = a.array;
    for (let m = 0; m < a.count; m += 3)
      for (let _ = 0; _ < f; _++) {
        const g = (m + 1) * f + _,
          d = (m + 2) * f + _,
          b = l[g];
        ((l[g] = l[d]), (l[d] = b));
      }
  }
}
function bt(t, r = null) {
  return Re(Ya(t, r, ds, void 0, !r));
}
const nn = 24,
  Vn = 24,
  Ra = 0,
  Mc = 12,
  bc = 42,
  ye = (t, r, a = Vn) => (a <= 0 ? '0' : `${Math.floor((t + Mc) / a)},${Math.floor((r + bc) / a)}`),
  An = (t) => {
    const r = /^(-?\d+),(-?\d+)$/.exec(t);
    return r ? `${Math.floor(+r[1] / 2)},${Math.floor(+r[2] / 2)}` : t;
  },
  $a = new WeakMap();
function Xn(t) {
  let r = $a.get(t);
  if (r) return r;
  const a = t.parameters,
    f = (l, m) => (l <= m ? l : Math.max(m, Math.round(l * 0.6)));
  if (((r = t), a)) {
    switch (t.type) {
      case 'CylinderGeometry': {
        const l = Math.max(a.radiusTop, a.radiusBottom),
          m = l < 0.1 ? Math.min(a.radialSegments, 4) : f(a.radialSegments, 6);
        (m !== a.radialSegments || a.heightSegments !== 1) &&
          (r = new $0(a.radiusTop, a.radiusBottom, a.height, m, 1, a.openEnded, a.thetaStart, a.thetaLength));
        break;
      }
      case 'ConeGeometry': {
        const l = a.radius < 0.1 ? Math.min(a.radialSegments, 4) : f(a.radialSegments, 6);
        (l !== a.radialSegments || a.heightSegments !== 1) &&
          (r = new Z0(a.radius, a.height, l, 1, a.openEnded, a.thetaStart, a.thetaLength));
        break;
      }
      case 'SphereGeometry': {
        const l = a.radius < 0.1,
          m = l ? Math.min(a.widthSegments, 4) : f(a.widthSegments, 6),
          _ = l ? Math.min(a.heightSegments, 3) : f(a.heightSegments, 4);
        (m !== a.widthSegments || _ !== a.heightSegments) &&
          (r = new R0(a.radius, m, _, a.phiStart, a.phiLength, a.thetaStart, a.thetaLength));
        break;
      }
      case 'TorusGeometry': {
        const l = f(a.radialSegments, 3),
          m = f(a.tubularSegments, 6);
        (l !== a.radialSegments || m !== a.tubularSegments) && (r = new Gt(a.radius, a.tube, l, m, a.arc));
        break;
      }
      case 'LatheGeometry': {
        const l = f(a.segments, 5);
        l !== a.segments && (r = new pe(a.points, l, a.phiStart, a.phiLength));
        break;
      }
      case 'CircleGeometry': {
        const l = f(a.segments, 6);
        l !== a.segments && (r = new io(a.radius, l, a.thetaStart, a.thetaLength));
        break;
      }
    }
    r !== t && t.userData.uvScale && go(r, t.userData.uvScale[0], t.userData.uvScale[1]);
  }
  return ($a.set(t, r), r);
}
const Hn = new Map([
    [$t, 0.02],
    [G0, 0.045],
  ]),
  vc = new vt(2824980),
  Ge = new xo({ vertexColors: !0 }),
  yc = lr.prototype.onBeforeCompile,
  kc = [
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
function Wa(t, r) {
  if (t === r) return 'vc';
  if (t.vertexColors || t.map || t.alphaMap || t.aoMap || t.lightMap || t.envMap || t.onBeforeCompile !== yc)
    return null;
  let a, f;
  if (t.type === 'MeshToonMaterial') {
    if (
      t.gradientMap !== r.gradientMap ||
      t.emissive.getHex() !== 0 ||
      t.emissiveIntensity !== 1 ||
      t.emissiveMap ||
      t.bumpMap ||
      t.normalMap ||
      t.displacementMap
    )
      return null;
    ((a = r), (f = 'toon'));
  } else if (t.type === 'MeshBasicMaterial') {
    if (t.specularMap) return null;
    ((a = Ge), (f = 'basic'));
  } else return null;
  for (const l of kc) if (t[l] !== a[l]) return null;
  return f;
}
const Ba = new WeakMap();
function Jn(t) {
  let r = Ba.get(t);
  return (
    r ||
    ((r = t.clone()),
    (r.onBeforeCompile = (a) => {
      ((a.uniforms.hullColor = { value: vc }),
        (a.vertexShader = a.vertexShader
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
        (a.fragmentShader = a.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
uniform vec3 hullColor;
varying float vFlag;`,
          )
          .replace(
            '#include <lights_fragment_begin>',
            Hs.lights_fragment_begin.replaceAll(
              'receiveShadow',
              '( receiveShadow && vFlag > 0.5 && vFlag < 1.5 )',
            ),
          )
          .replace(
            '#include <opaque_fragment>',
            `if ( vFlag > 1.5 ) outgoingLight = hullColor;
	#include <opaque_fragment>`,
          )));
    }),
    (r.customProgramCacheKey = () => 'toon-vc-hull'),
    Ba.set(t, r),
    r)
  );
}
function zc(t, r, a, f, l) {
  ((l.drawRange.start = 0), (l.drawRange.count = r.userData.castCount));
}
function Sc(t, r, a, f, l) {
  ((l.drawRange.start = r.userData.mainStart), (l.drawRange.count = 1 / 0));
}
function qn(t, r, a, f = 0) {
  ((t.castShadow = r > 0),
    t.geometry.setDrawRange(f, 1 / 0),
    r > 0 &&
      (r < a || f > 0) &&
      ((t.userData.castCount = r),
      (t.userData.mainStart = f),
      (t.onBeforeShadow = zc),
      (t.onAfterShadow = Sc)));
}
function hs(t, r, a, f, l, m, _, g, d) {
  for (let b = 0; b < _; b += 3)
    for (let A = 0; A < 3; A++) {
      const h0 = (m + b + (A === 0 ? 0 : 3 - A)) * 3,
        N = (a + b + A) * 3,
        F = l[h0],
        o0 = l[h0 + 1],
        j = l[h0 + 2],
        t0 = Math.hypot(F, o0, j) || 1,
        C = f[h0] + (F / t0) * g,
        T = f[h0 + 1] + (o0 / t0) * g,
        o = f[h0 + 2] + (j / t0) * g;
      (d
        ? ((t[N] = d[0] * C + d[4] * T + d[8] * o + d[12]),
          (t[N + 1] = d[1] * C + d[5] * T + d[9] * o + d[13]),
          (t[N + 2] = d[2] * C + d[6] * T + d[10] * o + d[14]))
        : ((t[N] = C), (t[N + 1] = T), (t[N + 2] = o)),
        (r[N] = F / t0),
        (r[N + 1] = o0 / t0),
        (r[N + 2] = j / t0));
    }
  return a + _;
}
function Pc(t, r, a = !1) {
  const f = t.index ? t.toNonIndexed() : t,
    l = f.attributes.position.count,
    m = f.attributes.position.array,
    _ = f.attributes.normal.array,
    g = new Float32Array(l * 6),
    d = new Float32Array(l * 6),
    b = new Float32Array(l * 6),
    A = new Float32Array(l * 2);
  (g.set(m),
    d.set(_),
    f.attributes.color ? b.set(f.attributes.color.array) : b.fill(1, 0, l * 3),
    hs(g, d, l, m, _, 0, l, r, null),
    a && A.fill(1, 0, l),
    A.fill(2, l),
    f !== t && f.dispose());
  const h0 = new oe();
  return (
    h0.setAttribute('position', new to(g, 3)),
    h0.setAttribute('normal', new to(d, 3)),
    h0.setAttribute('color', new to(b, 3)),
    h0.setAttribute('flag', new to(A, 1)),
    (h0.userData.bodyCount = l),
    h0
  );
}
function Tc(t, r, a, f = {}) {
  const l = new Kt(),
    m = a.length,
    _ = new Fn(t, Jn(r), m),
    g = new Zs(),
    d = new vt();
  for (let b = 0; b < m; b++) {
    const A = a[b];
    (g.position.set(A.p[0], A.p[1], A.p[2]),
      g.rotation.set(A.r ? A.r[0] : 0, A.r ? A.r[1] : 0, A.r ? A.r[2] : 0),
      A.s === void 0
        ? g.scale.setScalar(1)
        : typeof A.s == 'number'
          ? g.scale.setScalar(A.s)
          : g.scale.set(A.s[0], A.s[1], A.s[2]),
      g.updateMatrix(),
      _.setMatrixAt(b, g.matrix),
      A.c !== void 0 && _.setColorAt(b, d.set(A.c)));
  }
  return (
    qn(_, f.cast !== !1 ? t.userData.bodyCount : 0, t.attributes.position.count),
    (_.receiveShadow = !!f.receive),
    (_.instanceMatrix.needsUpdate = !0),
    _.instanceColor && (_.instanceColor.needsUpdate = !0),
    l.add(_),
    l
  );
}
class hn {
  constructor() {
    ((this.groups = new Map()), (this.lowExtra = []), (this.inst = []));
  }
  addInst(r, a, f, l = {}) {
    this.inst.push({
      g: r,
      mat: a,
      tr: f,
      outline: l.outline || null,
      cast: l.cast !== !1,
      receive: !!l.receive,
    });
  }
  addLow(r, a, f = null) {
    const l = !!r.attributes.color;
    for (const m of a)
      this.lowExtra.push({
        g: r,
        m: Y(m.p, m.r, m.s),
        t: l ? m.c : void 0,
        c: l ? void 0 : m.c === void 0 ? 16777215 : m.c,
        ol: f,
      });
  }
  add(r, a, f = {}) {
    const l = f.outline === void 0 ? $t : f.outline,
      m = f.cast !== !1,
      _ = f.receive !== !1,
      g = f.matrix ? f.matrix.clone() : Y(f.pos, f.rot, f.scale);
    f.parent && g.premultiply(f.parent);
    const d = f.chunk !== void 0 ? f.chunk : ye(g.elements[12], g.elements[14], nn),
      b = `${a.uuid}|${l ? l.uuid : '-'}|${m}|${_}|${d}`;
    let A = this.groups.get(b);
    (A || this.groups.set(b, (A = { mat: a, outline: l, cast: m, receive: _, items: [] })),
      A.items.push({
        g: r,
        m: g,
        c: f.color,
        f: f.faceColor,
        flat: f.flat,
        min: f.min,
        lo: f.lo,
        olLo: f.olLo,
        ck: d,
      }));
  }
  *buildLow(r, a = new Map(), f = null) {
    const l = new Map(),
      m = new Map();
    let _ = 0;
    for (const g of this.groups.values())
      for (const d of g.items) {
        if ((++_ % 256 || (yield), d.min === 'mid' || d.min === 'high')) continue;
        const b = d.lo !== void 0 ? (typeof d.lo == 'function' ? d.lo() : d.lo) : Xn(d.g);
        if (!b) continue;
        const A = d.olLo !== void 0 ? d.olLo : g.outline === G0 ? G0 : null,
          h0 = An(d.ck),
          N = a.get(g.mat),
          F = N !== void 0 ? f : g.mat,
          o0 = `${F.uuid}|${h0}`;
        let j = l.get(o0);
        if (
          (j || l.set(o0, (j = { mat: F, outline: null, cast: !1, receive: !0, items: [] })),
          j.items.push({
            g: b,
            m: d.m,
            c: N !== void 0 ? N : d.c,
            f: N !== void 0 ? void 0 : d.f,
            flat: d.flat,
          }),
          A)
        ) {
          const t0 = `${A.uuid}|${h0}`;
          let C = m.get(t0);
          (C || m.set(t0, (C = { mat: A, outline: null, cast: !1, receive: !1, items: [] })),
            C.items.push({ g: b, m: d.m, c: 16777215, flat: d.flat }));
        }
      }
    for (const g of this.lowExtra) {
      const d = An(ye(g.m.elements[12], g.m.elements[14], nn)),
        b = `${f.uuid}|${d}`;
      let A = l.get(b);
      if (
        (A || l.set(b, (A = { mat: f, outline: null, cast: !1, receive: !0, items: [] })),
        A.items.push({ g: g.g, m: g.m, c: g.c, t: g.t }),
        g.ol)
      ) {
        const h0 = `${g.ol.uuid}|${d}`;
        let N = m.get(h0);
        (N || m.set(h0, (N = { mat: g.ol, outline: null, cast: !1, receive: !1, items: [] })),
          N.items.push({ g: g.g, m: g.m, c: 16777215 }));
      }
    }
    (yield* hn.buildGroups(l, r), yield* hn.buildGroups(m, r));
    for (const g of r.children) g.material.side === qs && (g.userData.isOutline = !0);
  }
  static *buildGroups(r, a) {
    for (const f of r.values()) {
      yield;
      const l = bt(f.items),
        m = new xt(l, f.mat);
      if (((m.castShadow = f.cast), (m.receiveShadow = f.receive), (m.matrixAutoUpdate = !1), f.outline)) {
        const _ = new xt(l, f.outline);
        ((_.userData.isOutline = !0), (_.matrixAutoUpdate = !1), m.add(_));
      }
      a.add(m);
    }
  }
  *build(r, a, f = !1) {
    const l = f ? 18e3 : 3e3,
      m = new Map(),
      _ = (C, T, o, O) => {
        f && !C.transparent && (T = An(T));
        const J = `${C.uuid}|${T}|${C === a || C === Ge ? '' : o}`;
        let e0 = m.get(J);
        (e0 || m.set(J, (e0 = { mat: C, ck: T, items: [] })), (O.receive = o), (O.ck = T), e0.items.push(O));
      };
    for (const C of this.groups.values()) {
      const T = Wa(C.mat, a),
        o = C.outline ? Hn.get(C.outline) : 0;
      if (o === void 0) throw new Error('Batch.build: unknown outline material');
      const O = T === 'basic' ? Ge : T ? a : C.mat,
        J = T === 'toon' || T === 'basic';
      for (const e0 of C.items)
        _(O, e0.ck, C.receive, {
          g: e0.g,
          m: e0.m,
          c: J ? C.mat.color : e0.c,
          f: J ? void 0 : e0.f,
          flat: e0.flat,
          cast: C.cast,
          ol: o,
          inst: !1,
        });
    }
    for (const C of this.inst) {
      const T = Wa(C.mat, a),
        o = C.outline ? Hn.get(C.outline) : 0;
      if (!T || o === void 0 || (T === 'vc' && !C.g.attributes.color))
        throw new Error('Batch.addInst: unsupported material / outline');
      const O = T === 'basic' ? Ge : a;
      for (const J of C.tr) {
        const e0 = { g: C.g, m: Y(J.p, J.r, J.s), cast: C.cast, ol: o, inst: !0, noFlip: !0 };
        (T === 'vc'
          ? (e0.t = J.c)
          : (e0.c = J.c === void 0 ? C.mat.color : new vt(J.c).multiply(C.mat.color)),
          _(O, ye(J.p[0], J.p[2], nn), C.receive, e0));
      }
    }
    const g = (C) => (C.index ? C.index.count : C.attributes.position.count),
      d = new Map();
    for (const [C, T] of m)
      if (T.mat !== a) {
        const o = d.get(T.mat) || [];
        (o.push(C), d.set(T.mat, o));
      }
    for (const C of d.values()) {
      if (C.length < 2) continue;
      const T = new Set(C.map((J) => J.slice(J.lastIndexOf('|'))));
      let o = 0;
      for (const J of C) for (const e0 of m.get(J).items) o += g(e0.g);
      if (o >= l || T.size > 1) continue;
      const O = m.get(C[0]);
      for (const J of C.slice(1)) (O.items.push(...m.get(J).items), m.delete(J));
      O.ck = '*';
    }
    const b = new Map(),
      A = new Map(),
      h0 = (C, T, o, O) =>
        C.forEach((J, e0) => {
          if (!J.ol) return;
          let $ = b.get(J.ck);
          if (($ || b.set(J.ck, ($ = [])), J.inst)) {
            let f0 = A.get(J.g);
            (f0 || A.set(J.g, (f0 = J.g.index ? J.g.toNonIndexed() : J.g)),
              $.push({
                P: f0.attributes.position.array,
                N: f0.attributes.normal.array,
                o: 0,
                n: f0.attributes.position.count,
                w: J.ol,
                e: J.m.elements,
              }));
          } else {
            const f0 = T[e0],
              E0 = (e0 + 1 < C.length ? T[e0 + 1] : o) - f0;
            $.push({ P: O.attributes.position.array, N: O.attributes.normal.array, o: f0, n: E0, w: J.ol });
          }
        }),
      N = [];
    for (const C of m.values()) {
      yield;
      const T = [...C.items.filter(($) => $.cast), ...C.items.filter(($) => !$.cast)],
        o = T.filter(($) => $.cast).length,
        O = [],
        J = yield* Ya(T, O, ds, void 0, !O),
        e0 = J.attributes.position.count;
      (O.push(e0),
        h0(T, O, e0, J),
        N.push({ grp: C, items: T, starts: O, geo: J, nCastItems: o, nCast: O[o] }));
    }
    const F = new Set([...b.keys(), ...N.filter((C) => C.grp.mat === a).map((C) => C.grp.ck)]),
      o0 = (C) =>
        C.side === a.side &&
        C.shadowSide === a.shadowSide &&
        !(C.alphaTest > 0) &&
        !C.displacementMap &&
        !(C.clippingPlanes && C.clippingPlanes.length) &&
        C.visible &&
        !C.wireframe,
      j = new Map();
    for (const C of N) {
      yield;
      const { grp: T, items: o, starts: O, geo: J } = C;
      if (T.mat === a) continue;
      let e0 = C.nCast;
      if (e0 > 0 && o0(T.mat) && o.every((f0) => !f0.cast || F.has(f0.ck))) {
        for (let f0 = 0; f0 < C.nCastItems; f0++) {
          let E0 = j.get(o[f0].ck);
          (E0 || j.set(o[f0].ck, (E0 = [])),
            E0.push({ P: J.attributes.position.array, o: O[f0], n: O[f0 + 1] - O[f0] }));
        }
        e0 = 0;
      }
      T.mat === Ge && J.deleteAttribute('uv');
      const $ = new xt(J, T.mat);
      (qn($, e0, J.attributes.position.count),
        yield* Ia(J),
        yield* Ta(J),
        ($.receiveShadow = o[0].receive),
        ($.matrixAutoUpdate = !1),
        r.add($));
    }
    const t0 = new Map(N.filter((C) => C.grp.mat === a).map((C) => [C.grp.ck, C]));
    for (const C of F) {
      yield;
      const T = t0.get(C),
        o = b.get(C) || [],
        O = j.get(C) || [],
        J = T ? T.geo.attributes.position.count : 0;
      let e0 = 0,
        $ = J;
      for (const at of O) e0 += at.n;
      for (const at of o) $ += at.n;
      $ += e0;
      const f0 = T ? T.items.every((at) => at.receive) : !1,
        E0 = T ? T.items.some((at) => at.receive) : !1,
        J0 = !o.length && (f0 || !E0);
      let N0 = T && T.geo;
      if (!J0 || e0) {
        const at = new Float32Array($ * 3),
          K0 = new Float32Array($ * 3),
          Nt = new Float32Array($ * 3),
          tt = J0 ? null : new Float32Array($);
        let s = 0;
        for (const nt of O) (at.set(nt.P.subarray(nt.o * 3, (nt.o + nt.n) * 3), s * 3), (s += nt.n));
        (T &&
          (at.set(T.geo.attributes.position.array, s * 3),
          K0.set(T.geo.attributes.normal.array, s * 3),
          Nt.set(T.geo.attributes.color.array, s * 3),
          tt &&
            T.items.forEach((nt, jt) => {
              nt.receive && tt.fill(1, s + T.starts[jt], s + T.starts[jt + 1]);
            }),
          (s += J)),
          tt && tt.fill(2, s));
        for (const nt of o) s = hs(at, K0, s, nt.P, nt.N, nt.o, nt.n, nt.w, nt.e);
        (T && T.geo.dispose(),
          (N0 = new oe()),
          N0.setAttribute('position', new to(at, 3)),
          N0.setAttribute('normal', new to(K0, 3)),
          N0.setAttribute('color', new to(Nt, 3)),
          tt && N0.setAttribute('flag', new to(tt, 1)));
      } else N0.deleteAttribute('uv');
      const it = new xt(N0, J0 ? a : Jn(a));
      (qn(it, e0 + (T ? T.nCast : 0), $, e0),
        yield* Ia(N0),
        yield* Ta(N0, J0 && !e0),
        (it.receiveShadow = E0),
        (it.matrixAutoUpdate = !1),
        r.add(it));
    }
  }
}
function he(t, r, a, f, l = Vn) {
  const m = new Kt(),
    _ = new Map();
  for (const g of a) {
    const d = ye(g.p[0], g.p[2], l);
    let b = _.get(d);
    (b || _.set(d, (b = [])), b.push(g));
  }
  for (const g of _.values()) m.add(Ke(t, r, g, f));
  return m;
}
function Na(t, r, a, f, l = Vn) {
  const m = Pc(t, Hn.get(f.outline), !!f.receive);
  m !== t && t.dispose();
  const _ = new Kt(),
    g = new Map();
  for (const d of a) {
    const b = ye(d.p[0], d.p[2], l);
    let A = g.get(b);
    (A || g.set(b, (A = [])), A.push(d));
  }
  for (const d of g.values()) _.add(Tc(m, r, d, f));
  return (hr(m), _);
}
const ho = (t, r, a, f = 1) => `rgba(${t | 0},${r | 0},${a | 0},${f})`;
function Ft(t, r) {
  const a = document.createElement('canvas');
  return ((a.width = t), (a.height = r), a);
}
function _t(t, r = !0) {
  const a = new $s(t);
  return ((a.colorSpace = Ws), r && (a.wrapS = a.wrapT = Bs), (a.anisotropy = 4), a);
}
const zo = '"Kaiti SC", STKaiti, "Songti SC", serif';
function Ic(t) {
  const r = Ft(256, 256),
    a = r.getContext('2d');
  ((a.fillStyle = '#5c5750'), a.fillRect(0, 0, 256, 256));
  const f = 64,
    l = 32;
  for (let m = 0; m < 8; m++) {
    const _ = m & 1 ? f / 2 : 0,
      g = [0, 1, 2, 3].map(() => [0.8 + t() * 0.3, t() * 16]);
    for (let d = -1; d < 4; d++) {
      const [b, A] = g[(d + 4) % 4],
        h0 = d * f + _,
        N = m * l;
      ((a.fillStyle = ho(142 * b + A, 135 * b + A * 0.6, 122 * b)),
        a.fillRect(h0 + 2, N + 2, f - 4, l - 4),
        (a.fillStyle = 'rgba(255,250,240,0.10)'),
        a.fillRect(h0 + 2, N + 2, f - 4, 3),
        (a.fillStyle = 'rgba(20,16,12,0.16)'),
        a.fillRect(h0 + 2, N + l - 6, f - 4, 4));
    }
  }
  for (let m = 0; m < 1400; m++)
    ((a.fillStyle = t() < 0.55 ? 'rgba(40,34,30,0.10)' : 'rgba(255,250,240,0.07)'),
      a.fillRect(t() * 256, t() * 256, 1 + t() * 4, 1 + t() * 3));
  return _t(r);
}
function Dc(t) {
  const r = Ft(256, 256),
    a = r.getContext('2d');
  ((a.fillStyle = '#6a655d'), a.fillRect(0, 0, 256, 256));
  const f = 4,
    l = 64;
  for (let m = 0; m < f; m++) {
    let _ = t() * 60;
    const g = _;
    for (; _ < g + 256;) {
      const d = Math.min(70 + t() * 60, g + 256 - _);
      if (d < 20) break;
      const b = 0.85 + t() * 0.2;
      for (const A of [0, -256])
        ((a.fillStyle = ho(176 * b, 170 * b, 156 * b)),
          a.fillRect(_ + A + 3, m * l + 3, d - 6, l - 6),
          (a.fillStyle = 'rgba(255,255,250,0.10)'),
          a.fillRect(_ + A + 3, m * l + 3, d - 6, 4),
          (a.fillStyle = 'rgba(30,25,20,0.16)'),
          a.fillRect(_ + A + 3, m * l + l - 9, d - 6, 6));
      _ += d;
    }
  }
  for (let m = 0; m < 1600; m++)
    ((a.fillStyle = t() < 0.5 ? 'rgba(50,44,38,0.08)' : 'rgba(255,255,255,0.06)'),
      a.fillRect(t() * 256, t() * 256, 1 + t() * 5, 1 + t() * 4));
  return _t(r);
}
function Za(t, r, a = 5) {
  const f = Ft(256, 256),
    l = f.getContext('2d'),
    m = 256 / a;
  for (let _ = 0; _ < a; _++) {
    const g = 0.85 + t() * 0.25;
    ((l.fillStyle = ho(r[0] * g, r[1] * g, r[2] * g)), l.fillRect(_ * m, 0, m, 256));
    for (let d = 0; d < 7; d++) {
      ((l.strokeStyle = 'rgba(30,18,10,0.18)'), (l.lineWidth = 1 + t() * 1.5));
      const b = _ * m + 4 + t() * (m - 8);
      (l.beginPath(),
        l.moveTo(b, 0),
        l.bezierCurveTo(b + 6 * (t() - 0.5), 90, b + 6 * (t() - 0.5), 170, b, 256),
        l.stroke());
    }
    ((l.fillStyle = 'rgba(20,12,8,0.55)'),
      l.fillRect(_ * m, 0, 3, 256),
      (l.fillStyle = 'rgba(255,240,220,0.10)'),
      l.fillRect(_ * m + 3, 0, 2, 256));
  }
  return _t(f);
}
function Cc(t) {
  const r = Ft(128, 128),
    a = r.getContext('2d');
  for (let f = 0; f < 4; f++) {
    const l = 0.85 + t() * 0.2;
    ((a.fillStyle = ho(150 * l, 108 * l, 66 * l)),
      a.fillRect(0, f * 32, 128, 32),
      (a.fillStyle = 'rgba(40,24,12,0.5)'),
      a.fillRect(0, f * 32, 128, 2));
  }
  ((a.strokeStyle = '#5a3b22'),
    (a.lineWidth = 14),
    a.strokeRect(7, 7, 114, 114),
    a.beginPath(),
    a.moveTo(10, 118),
    a.lineTo(118, 10),
    (a.lineWidth = 12),
    a.stroke(),
    (a.fillStyle = '#2a201a'));
  for (const [f, l] of [
    [8, 8],
    [120, 8],
    [8, 120],
    [120, 120],
  ])
    (a.beginPath(), a.arc(f, l, 3, 0, 7), a.fill());
  return _t(r, !1);
}
function Ac(t, r) {
  const a = Ft(128, 128),
    f = a.getContext('2d');
  ((f.fillStyle = ho(...r)), f.fillRect(0, 0, 128, 128));
  for (let l = 0; l < 500; l++)
    ((f.fillStyle = t() < 0.5 ? 'rgba(80,60,40,0.07)' : 'rgba(255,255,240,0.06)'),
      f.fillRect(t() * 128, t() * 128, 2 + t() * 6, 1 + t() * 2));
  ((f.strokeStyle = 'rgba(70,52,34,0.45)'), (f.lineWidth = 2), f.setLineDash([5, 4]));
  for (const l of [32, 96]) (f.beginPath(), f.moveTo(l, 0), f.lineTo(l, 128), f.stroke());
  (f.setLineDash([]),
    (f.fillStyle = ho(r[0] * 0.82, r[1] * 0.8, r[2] * 0.76)),
    f.fillRect(44, 70, 30, 24),
    (f.strokeStyle = 'rgba(70,52,34,0.5)'),
    f.strokeRect(44, 70, 30, 24));
  {
    const l = It(654);
    for (let m = 0; m < 180; m++)
      ((f.fillStyle = m % 2 ? 'rgba(246,247,255,.38)' : 'rgba(218,222,245,.25)'),
        f.fillRect(l() * 128, l() * 128, 2 + l() * 16, 1 + l() * 5));
  }
  return _t(a);
}
function Lc() {
  const t = Ft(128, 32),
    r = t.getContext('2d');
  for (let a = 0; a < 8; a++) ((r.fillStyle = a % 2 ? '#dcccaa' : '#b23a2e'), r.fillRect(a * 16, 0, 16, 32));
  r.fillStyle = 'rgba(0,0,0,0.08)';
  for (let a = 0; a < 8; a++) r.fillRect(a * 16, 0, 2, 32);
  return _t(t);
}
function Ec() {
  const t = Ft(128, 128),
    r = t.getContext('2d');
  ((r.fillStyle = '#3a2620'),
    r.fillRect(0, 0, 128, 128),
    (r.fillStyle = '#d9c9a2'),
    r.fillRect(12, 12, 104, 104),
    (r.strokeStyle = '#9c3127'),
    (r.lineWidth = 5));
  for (let a = 1; a < 6; a++)
    (r.beginPath(),
      r.moveTo(12 + (a * 104) / 6, 12),
      r.lineTo(12 + (a * 104) / 6, 116),
      r.stroke(),
      r.beginPath(),
      r.moveTo(12, 12 + (a * 104) / 6),
      r.lineTo(116, 12 + (a * 104) / 6),
      r.stroke());
  return ((r.lineWidth = 12), (r.strokeStyle = '#a3352a'), r.strokeRect(6, 6, 116, 116), _t(t, !1));
}
function _c() {
  const t = Ft(128, 128),
    r = t.getContext('2d');
  ((r.fillStyle = '#3f6068'), r.fillRect(0, 0, 128, 128));
  for (let a = 0; a < 8; a++)
    ((r.fillStyle = '#2a4249'),
      r.fillRect(a * 16, 0, 4, 128),
      (r.fillStyle = '#5a7c82'),
      r.fillRect(a * 16 + 8, 0, 3, 128));
  r.fillStyle = 'rgba(15,25,30,0.25)';
  for (let a = 0; a < 4; a++) r.fillRect(0, a * 32, 128, 3);
  {
    const a = It(653);
    r.fillStyle = 'rgba(217,228,245,.76)';
    for (let f = 0; f < 8; f++)
      for (let l = 0; l < 4; l++)
        (r.fillRect(f * 16 + 8, l * 32 + 4, 2 + a() * 3, 8 + a() * 23),
          r.fillRect(f * 16 + 6, l * 32 + 2, 6 + a() * 5, 2));
  }
  return _t(t);
}
function Ln(t, r, a, f, l, m, _, g = {}) {
  const d = Ft(t, r),
    b = d.getContext('2d');
  if (
    ((b.fillStyle = a),
    b.fillRect(0, 0, t, r),
    f &&
      ((b.strokeStyle = f),
      (b.lineWidth = g.bw || 10),
      b.strokeRect(g.bw / 2 || 5, g.bw / 2 || 5, t - (g.bw || 10), r - (g.bw || 10))),
    g.inner && ((b.strokeStyle = g.inner), (b.lineWidth = 3), b.strokeRect(18, 18, t - 36, r - 36)),
    (b.fillStyle = l),
    (b.font = _),
    (b.textAlign = 'center'),
    (b.textBaseline = 'middle'),
    g.vertical)
  ) {
    const h0 = [...m],
      N = r / (h0.length + 0.6);
    h0.forEach((F, o0) => b.fillText(F, t / 2, N * (o0 + 0.8)));
  } else b.fillText(m, t / 2, r / 2 + (g.dy || 0));
  return _t(d, !1);
}
function lo(t, r, a, f, l, m) {
  const d = Ft(128, 320),
    b = d.getContext('2d'),
    A = 18;
  (b.clearRect(0, 0, 128, 320), (b.fillStyle = t));
  const h0 = l ? 0 : A,
    N = l ? 128 - A : 128;
  (b.fillRect(h0, 0, N - h0, 320), (b.fillStyle = r));
  const F = 9;
  for (let t0 = 0; t0 < F; t0++) {
    const C = (t0 / F) * 320;
    (b.beginPath(),
      l
        ? (b.moveTo(N, C), b.lineTo(128, C + 320 / F / 2), b.lineTo(N, C + 320 / F))
        : (b.moveTo(h0, C), b.lineTo(0, C + 320 / F / 2), b.lineTo(h0, C + 320 / F)),
      b.fill());
  }
  (b.fillRect(h0, 0, N - h0, 12), b.fillRect(h0, 308, N - h0, 12), b.fillRect(l ? N - 8 : h0, 0, 8, 320));
  const o0 = (h0 + N) / 2;
  return (
    m
      ? m(b, o0, 320 * 0.45)
      : (b.beginPath(),
        b.arc(o0, 320 * 0.42, 40, 0, Math.PI * 2),
        (b.fillStyle = r),
        b.fill(),
        b.beginPath(),
        b.arc(o0, 320 * 0.42, 34, 0, Math.PI * 2),
        (b.fillStyle = t),
        b.fill(),
        (b.fillStyle = a),
        (b.font = `bold 56px ${zo}`),
        (b.textAlign = 'center'),
        (b.textBaseline = 'middle'),
        b.fillText(f, o0, 320 * 0.42 + 2)),
    ['關', '西', '東', '令'].includes(f) && Gr(b, l),
    _t(d, !1)
  );
}
function Ua(t, r, a) {
  ((t.fillStyle = '#e4ded0'),
    t.beginPath(),
    t.moveTo(r - 30, a - 10),
    t.lineTo(r - 34, a - 46),
    t.lineTo(r - 12, a - 26),
    t.closePath(),
    t.fill(),
    t.beginPath(),
    t.moveTo(r + 30, a - 10),
    t.lineTo(r + 34, a - 46),
    t.lineTo(r + 12, a - 26),
    t.closePath(),
    t.fill(),
    t.beginPath(),
    t.ellipse(r, a - 8, 32, 26, 0, 0, Math.PI * 2),
    t.fill(),
    t.beginPath(),
    t.moveTo(r - 20, a + 8),
    t.lineTo(r + 20, a + 8),
    t.lineTo(r + 11, a + 48),
    t.lineTo(r - 11, a + 48),
    t.closePath(),
    t.fill(),
    (t.fillStyle = '#161314'),
    t.beginPath(),
    t.moveTo(r - 22, a - 12),
    t.lineTo(r - 6, a - 6),
    t.lineTo(r - 18, a + 4),
    t.closePath(),
    t.fill(),
    t.beginPath(),
    t.moveTo(r + 22, a - 12),
    t.lineTo(r + 6, a - 6),
    t.lineTo(r + 18, a + 4),
    t.closePath(),
    t.fill(),
    t.beginPath(),
    t.moveTo(r - 5, a + 24),
    t.lineTo(r + 5, a + 24),
    t.lineTo(r, a + 31),
    t.closePath(),
    t.fill(),
    (t.fillStyle = '#e4ded0'));
  for (const f of [-1, 1])
    (t.beginPath(),
      t.moveTo(r + f * 9, a + 40),
      t.lineTo(r + f * 6, a + 58),
      t.lineTo(r + f * 3, a + 42),
      t.fill());
  ((t.strokeStyle = '#e4ded0'),
    (t.lineWidth = 8),
    (t.lineCap = 'round'),
    t.beginPath(),
    t.moveTo(r - 40, a + 74),
    t.lineTo(r + 40, a + 112),
    t.moveTo(r + 40, a + 74),
    t.lineTo(r - 40, a + 112),
    t.stroke());
}
function Xa() {
  const t = Ft(128, 128),
    r = t.getContext('2d');
  ((r.fillStyle = '#ffde96'), r.fillRect(0, 0, 128, 128));
  {
    const a = r.createLinearGradient(0, 0, 0, 128);
    (a.addColorStop(0, '#91402a'),
      a.addColorStop(0.35, '#ffe6a1'),
      a.addColorStop(0.68, '#fff3c0'),
      a.addColorStop(1, '#984734'),
      (r.fillStyle = a),
      r.fillRect(0, 0, 128, 128));
  }
  r.fillStyle = '#241619';
  for (let a = 0; a < 8; a++) r.fillRect(a * 16, 0, 3.8, 128);
  for (const a of [27, 43, 83, 101]) r.fillRect(0, a, 128, 4);
  return (
    (r.fillStyle = '#e6b860'),
    r.fillRect(0, 0, 128, 10),
    r.fillRect(0, 118, 128, 10),
    (r.fillStyle = 'rgba(60,15,10,0.6)'),
    (r.font = `bold 44px ${zo}`),
    (r.textAlign = 'center'),
    (r.textBaseline = 'middle'),
    r.fillText('福', 32, 66),
    r.fillText('福', 96, 66),
    _t(t)
  );
}
const So = (t, r) => $r(t, r, Do, te);
function* Ha(t, r, a = 2048, f = null) {
  const l = a / r,
    m = a / 2048,
    _ = Ft(a, a),
    g = _.getContext('2d'),
    d = (B) => (B / r + 0.5) * a,
    b = (B) => (B / r + 0.5) * a,
    A = It(70417),
    h0 = -Math.SQRT1_2,
    N = Math.SQRT1_2,
    F = Math.PI * 2,
    o0 = (B, Z, a0, p0, n0, x0) => {
      const Q = d(Z),
        w0 = b(a0),
        M0 = Math.cos(x0),
        b0 = Math.sin(x0),
        g0 = 0.5523,
        y0 = M0 * p0 * l,
        T0 = b0 * p0 * l,
        L0 = -b0 * n0 * l,
        B0 = M0 * n0 * l;
      (B.moveTo(Q + y0, w0 + T0),
        B.bezierCurveTo(
          Q + y0 + g0 * L0,
          w0 + T0 + g0 * B0,
          Q + g0 * y0 + L0,
          w0 + g0 * T0 + B0,
          Q + L0,
          w0 + B0,
        ),
        B.bezierCurveTo(
          Q - g0 * y0 + L0,
          w0 - g0 * T0 + B0,
          Q - y0 + g0 * L0,
          w0 - T0 + g0 * B0,
          Q - y0,
          w0 - T0,
        ),
        B.bezierCurveTo(
          Q - y0 - g0 * L0,
          w0 - T0 - g0 * B0,
          Q - g0 * y0 - L0,
          w0 - g0 * T0 - B0,
          Q - L0,
          w0 - B0,
        ),
        B.bezierCurveTo(
          Q + g0 * y0 - L0,
          w0 + g0 * T0 - B0,
          Q + y0 - g0 * L0,
          w0 + T0 - g0 * B0,
          Q + y0,
          w0 + T0,
        ));
    },
    j = (B, Z) => {
      ((g.fillStyle = Z), g.fill(B));
    },
    t0 = () => ({ sh: new Path2D(), lo: new Path2D(), hi: new Path2D(), lit: new Path2D() }),
    C = (B, Z, a0, p0, n0, x0, Q) => {
      (o0(B.sh, Z + 0.05, a0 - 0.05, p0 * 1.1, n0 * 1.1, x0),
        o0(Q ? B.lo : B.hi, Z, a0, p0, n0, x0),
        o0(B.lit, Z + h0 * p0 * 0.3, a0 + N * n0 * 0.3, p0 * 0.52, n0 * 0.48, x0));
    },
    T = (B, [Z, a0, p0, n0]) => {
      (j(B.sh, Z), j(B.hi, a0), j(B.lo, p0), j(B.lit, n0));
    },
    o = a / 4;
  let O = as;
  if (!O || O.naturalWidth !== o || O.naturalHeight !== o) {
    O = Ft(o, o);
    const B = O.getContext('2d'),
      Z = B.createImageData(o, o);
    (yield* Ar(Z.data, o, r, Do, te), B.putImageData(Z, 0, 0));
  }
  ((g.imageSmoothingEnabled = !0), g.drawImage(O, 0, 0, a, a), yield);
  {
    const B = new Path2D(),
      Z = new Path2D(),
      a0 = new Path2D(),
      p0 = new Path2D();
    for (let n0 = 0; n0 < 1100; n0++) {
      const x0 = (A() - 0.5) * r * 0.94,
        Q = (A() - 0.5) * r * 0.94,
        w0 = 1.2 + A() * 2.6,
        M0 = A(),
        b0 = A() * 3,
        g0 = So(x0, Q),
        y0 = g0 < 0.2 ? (M0 < 0.5 ? B : Z) : g0 > 0.85 ? (M0 < 0.55 ? a0 : p0) : null,
        T0 = 3 + ((A() * 4) | 0);
      for (let L0 = 0; L0 < T0; L0++) {
        const B0 = x0 + (A() - 0.5) * w0 * 1.6,
          pt = Q + (A() - 0.5) * w0,
          q0 = w0 * (0.35 + A() * 0.35),
          ft = A(),
          gt = (A() - 0.5) * 0.5;
        y0 === B || y0 === Z
          ? o0(y0, B0, pt, q0, q0 * (0.45 + ft * 0.3), b0 + gt)
          : y0 && o0(y0, B0, pt, q0 * 1.2, q0 * (0.28 + ft * 0.22), (b0 / 3 - 0.5) * 0.4 + gt * 0.4);
      }
    }
    (j(B, 'rgba(186,168,110,0.13)'),
      j(Z, 'rgba(96,98,58,0.14)'),
      j(a0, 'rgba(150,166,192,0.15)'),
      j(p0, 'rgba(242,246,250,0.2)'));
  }
  const J = (B, Z, a0, p0, n0 = 10, x0 = 0.6) => {
      g.fillStyle = p0;
      for (let Q = 0; Q < n0; Q++) {
        const w0 = t() * 6.283,
          M0 = t() * a0 * x0;
        (g.beginPath(),
          g.ellipse(
            d(B + Math.cos(w0) * M0),
            b(Z + Math.sin(w0) * M0),
            a0 * l * (0.35 + t() * 0.45),
            a0 * l * (0.3 + t() * 0.4),
            t() * 3,
            0,
            6.283,
          ),
          g.fill());
      }
    },
    e0 = (B, Z, a0, p0, n0) => {
      const x0 = g.createRadialGradient(d(B), b(Z), 0, d(B), b(Z), a0 * l);
      (x0.addColorStop(0, p0),
        x0.addColorStop(0.65, p0),
        x0.addColorStop(1, n0),
        (g.fillStyle = x0),
        g.beginPath(),
        g.arc(d(B), b(Z), a0 * l, 0, 6.283),
        g.fill());
    };
  yield;
  {
    e0(Et.x, Et.z, Et.r + 1, 'rgba(136,134,147,0.85)', 'rgba(153,164,189,0)');
    for (let B = 0; B < 60; B++) {
      const Z = t() * 6.283,
        a0 = Math.sqrt(t()) * 14;
      J(
        Et.x + Math.cos(Z) * a0,
        Et.z + Math.sin(Z) * a0,
        1.5 + t() * 2,
        t() < 0.5 ? 'rgba(96,86,91,0.16)' : 'rgba(224,232,255,0.22)',
        3,
      );
    }
    if ((e0(-5, -24, 3.2, 'rgba(70,58,48,0.6)', 'rgba(70,58,48,0)'), Ct)) {
      g.save();
      const B = Tn(g, Ct.snow, l, 8.4, 29, !0);
      ((g.globalCompositeOperation = 'multiply'),
        (g.fillStyle = B),
        (g.globalAlpha = 0.7),
        g.fillRect(0, 0, a, a),
        g.restore());
    }
  }
  const $ = 0.056,
    f0 = $ * l,
    E0 = '#545361',
    J0 = (B) => {
      const Z = new Path2D(),
        a0 = new Path2D(),
        p0 = new Path2D(),
        n0 = new Path2D(),
        x0 = new Path2D(),
        Q = new Path2D(),
        w0 = (b0, g0, y0, T0, L0) => b0.rect(d(g0), b(y0), T0 * l, L0 * l),
        M0 = 0.075;
      for (const [b0, g0, y0, T0] of B) {
        (w0(Z, b0, g0 + T0 - M0, y0, M0),
          w0(Z, b0, g0, M0, T0 - M0),
          w0(a0, b0 + M0, g0, y0 - M0, M0),
          w0(a0, b0 + y0 - M0, g0 + M0, M0, T0 - 2 * M0));
        const L0 = A();
        if ((L0 < 0.2 ? w0(p0, b0, g0, y0, T0) : L0 < 0.38 && w0(n0, b0, g0, y0, T0), A() < 0.17)) {
          let B0 = b0 + y0 * (0.2 + A() * 0.6),
            pt = g0,
            q0 = Math.PI / 2 + (A() - 0.5) * 0.9;
          x0.moveTo(d(B0), b(pt));
          for (let ft = 0, gt = 2 + ((A() * 3) | 0); ft < gt; ft++)
            ((q0 += (A() - 0.5) * 1.1),
              (B0 = fo(B0 + Math.cos(q0) * 0.22, b0 + 0.1, b0 + y0 - 0.1)),
              (pt = Math.min(pt + Math.abs(Math.sin(q0)) * 0.22 + 0.04, g0 + T0 - 0.12)),
              x0.lineTo(d(B0), b(pt)));
        }
        if (A() < 0.13) {
          const B0 = (A() * 4) | 0,
            pt = B0 & 1 ? b0 + y0 : b0,
            q0 = B0 & 2 ? g0 + T0 : g0,
            ft = B0 & 1 ? -1 : 1,
            gt = B0 & 2 ? -1 : 1,
            oo = 0.14 + A() * 0.16,
            ro = 0.12 + A() * 0.14;
          (Q.moveTo(d(pt), b(q0)),
            Q.lineTo(d(pt + ft * oo), b(q0)),
            Q.lineTo(d(pt + ft * 0.03), b(q0 + gt * 0.05)),
            Q.lineTo(d(pt), b(q0 + gt * ro)));
        }
      }
      (j(p0, 'rgba(160,128,92,0.12)'),
        j(n0, 'rgba(118,134,156,0.12)'),
        j(Z, 'rgba(228,222,208,0.42)'),
        j(a0, 'rgba(72,66,60,0.3)'),
        j(Q, E0),
        (g.strokeStyle = 'rgba(82,76,68,0.75)'),
        (g.lineWidth = 0.045 * l),
        (g.lineCap = 'round'),
        (g.lineJoin = 'round'),
        g.stroke(x0));
    };
  {
    (g.save(),
      g.beginPath(),
      g.rect(d(-10.5), b(-36), 21 * l, 6.2 * l),
      g.clip(),
      (g.fillStyle = E0),
      g.fillRect(d(-10.5), b(-36), 21 * l, 6.2 * l));
    const B = [];
    for (let Z = 0; Z < 6; Z++) {
      let a0 = -10.5 - t() * 1.2;
      const p0 = -36 + Z * 1.05;
      for (; a0 < 10.5;) {
        const n0 = 1.1 + t() * 1.1,
          x0 = 0.88 + t() * 0.18;
        ((g.fillStyle = ho(139 * x0, 137 * x0, 146 * x0)),
          g.fillRect(d(a0) + f0, b(p0) + f0, n0 * l - 2 * f0, 1.05 * l - 2 * f0),
          B.push([a0 + $, p0 + $, n0 - 2 * $, 1.05 - 2 * $]),
          (a0 += n0));
      }
    }
    (J0(B),
      Ct &&
        ((g.fillStyle = Tn(g, Ct.paving, l, 6.8)),
        (g.globalAlpha = 0.94),
        g.fillRect(d(-10.5), b(-36), 21 * l, 6.2 * l)),
      g.restore(),
      (g.fillStyle = 'rgba(210,216,222,0.55)'),
      g.fillRect(d(-10.5), b(-30.2), 21 * l, 0.5 * l));
    for (const Z of Ut) {
      if (Z.id === 'main') continue;
      const a0 = Z.x - 4.6,
        p0 = 9.2,
        n0 = -36,
        x0 = 4.4;
      (g.save(),
        g.beginPath(),
        g.rect(d(a0), b(n0), p0 * l, x0 * l),
        g.clip(),
        (g.fillStyle = E0),
        g.fillRect(d(a0), b(n0), p0 * l, x0 * l));
      const Q = [];
      for (let w0 = 0; w0 < 5; w0++) {
        let M0 = a0 - t() * 1.2;
        const b0 = n0 + w0 * 1;
        for (; M0 < a0 + p0;) {
          const g0 = 0.9 + t() * 1,
            y0 = 0.86 + t() * 0.18;
          ((g.fillStyle = ho(139 * y0, 137 * y0, 146 * y0)),
            g.fillRect(d(M0) + f0, b(b0) + f0, g0 * l - 2 * f0, 1 * l - 2 * f0),
            Q.push([M0 + $, b0 + $, g0 - 2 * $, 1 - 2 * $]),
            (M0 += g0));
        }
      }
      (J0(Q),
        g.restore(),
        (g.fillStyle = 'rgba(210,216,222,0.5)'),
        g.fillRect(d(a0), b(n0 + x0 - 0.35), p0 * l, 0.4 * l));
    }
  }
  e0(Lt.x, Lt.z, Lt.r + 2.5, 'rgba(66,54,46,0.92)', 'rgba(70,58,48,0)');
  for (let B = 0; B < 40; B++) {
    const Z = t() * 6.283,
      a0 = Math.sqrt(t()) * 11;
    J(
      Lt.x + Math.cos(Z) * a0,
      Lt.z + Math.sin(Z) * a0,
      1 + t() * 2,
      t() < 0.6 ? 'rgba(30,24,22,0.25)' : 'rgba(110,98,86,0.18)',
      3,
    );
  }
  (e0(mt.x + 3, mt.z + 1, 7, 'rgba(88,78,66,0.75)', 'rgba(88,78,66,0)'),
    e0(kt.x, kt.z, kt.r + 2.6, 'rgba(214,221,228,0.95)', 'rgba(214,221,228,0)'));
  for (const [B, Z] of Mo) {
    e0(B, Z, 6.8, 'rgba(56,42,34,0.9)', 'rgba(56,42,34,0)');
    for (let a0 = 0; a0 < 30; a0++) {
      const p0 = t() * 6.283,
        n0 = Math.sqrt(t()) * 5.2;
      J(
        B + Math.cos(p0) * n0,
        Z + Math.sin(p0) * n0,
        0.5 + t() * 1.1,
        t() < 0.6 ? 'rgba(30,22,18,0.28)' : 'rgba(118,94,72,0.2)',
        3,
      );
    }
  }
  yield;
  const N0 = Wn.map((B) => en(B)),
    it = (B, Z, a0) => {
      ((g.strokeStyle = a0),
        (g.lineWidth = Z * l),
        (g.lineCap = 'round'),
        (g.lineJoin = 'round'),
        g.beginPath(),
        g.moveTo(d(B[0][0]), b(B[0][1])));
      for (let p0 = 1; p0 < B.length; p0++) g.lineTo(d(B[p0][0]), b(B[p0][1]));
      g.stroke();
    };
  St && Lr(g, d, b, l, Ct, sn, void 0);
  const at = Ct ? Tn(g, Ct.mud, l, 5.4, -11, !0) : '#645b5c';
  for (let B = 8; B > 5; B -= 0.6) for (const Z of N0) it(Z, B, 'rgba(69,61,67,0.13)');
  for (const B of N0) it(B, 5.1, at);
  if (Ct) for (const B of N0) it(B, 5.2, 'rgba(170,147,127,0.32)');
  for (const B of N0) it(B, 3.2, 'rgba(121,108,104,0.24)');
  {
    const B = new Path2D(),
      Z = new Path2D(),
      a0 = new Path2D(),
      p0 = (n0, x0, Q, w0) =>
        Wn.some((M0, b0) => {
          if (b0 === Q) return !1;
          for (let g0 = 0; g0 < M0.length - 1; g0++)
            if (ee(n0, x0, M0[g0][0], M0[g0][1], M0[g0 + 1][0], M0[g0 + 1][1]) < w0) return !0;
          return !1;
        });
    (N0.forEach((n0, x0) => {
      for (const Q of Oo(n0, 0.9)) {
        const w0 = A() < 0.45,
          M0 = (A() - 0.5) * 1.6,
          b0 = 0.5 + A() * 0.8,
          g0 = 0.3 + A() * 0.4,
          y0 = A() < 0.55 ? B : Z,
          T0 = (A() - 0.5) * 0.4;
        w0 && o0(y0, Q.x - Q.dz * M0, Q.z + Q.dx * M0, b0, g0, Math.atan2(Q.dz, Q.dx) + T0);
      }
      for (const Q of Oo(n0, 0.3))
        for (const w0 of [-1, 1]) {
          const M0 = A() < 0.5,
            b0 = 2.4 + A() * 0.24,
            g0 = 0.16 + A() * 0.34,
            y0 = 0.09 + A() * 0.12;
          if (!M0) continue;
          const T0 = Q.x - Q.dz * w0 * b0,
            L0 = Q.z + Q.dx * w0 * b0;
          p0(T0, L0, x0, 2.9) || o0(a0, T0, L0, g0, y0, Math.atan2(Q.dz, Q.dx));
        }
    }),
      j(B, 'rgba(173,159,152,0.13)'),
      j(Z, 'rgba(50,49,65,0.19)'),
      j(a0, at),
      Er({ lines: N0, resample: Oo, nearOther: p0, ell: o0, fillWith: j, rng: It, mountain: Do }));
  }
  const K0 = (B, Z) =>
    B.map((a0, p0) => {
      const n0 = B[Math.max(0, p0 - 1)],
        x0 = B[Math.min(B.length - 1, p0 + 1)],
        Q = x0[0] - n0[0],
        w0 = x0[1] - n0[1],
        M0 = Math.hypot(Q, w0) || 1;
      return [a0[0] - (w0 / M0) * Z, a0[1] + (Q / M0) * Z];
    });
  for (const B of N0) for (const Z of [-1.05, 1.05]) it(K0(B, Z), 0.38, 'rgba(44,37,45,0.46)');
  for (const B of N0)
    for (const Z of [-1.05, 1.05])
      (g.setLineDash([6.5 * l, 0.5 * l, 3.8 * l, 0.9 * l]),
        (g.lineDashOffset = A() * 12 * l),
        it(K0(B, Z), 0.13, 'rgba(43,34,40,0.54)'),
        g.setLineDash([4.5 * l, 2.5 * l, 7 * l, 1.6 * l]),
        (g.lineDashOffset = A() * 15 * l),
        it(K0(B, Z + Math.sign(Z) * 0.3), 0.1, 'rgba(195,183,187,0.33)'));
  (g.setLineDash([]), (g.lineDashOffset = 0));
  const Nt = t0();
  for (const B of N0)
    for (let Z = 0; Z < B.length - 1; Z++) {
      const [a0, p0] = B[Z],
        [n0, x0] = B[Z + 1],
        Q = Math.hypot(n0 - a0, x0 - p0),
        w0 = -(x0 - p0) / (Q || 1),
        M0 = (n0 - a0) / (Q || 1);
      for (let b0 = 0; b0 < Q; b0 += 0.5) {
        const g0 = b0 / Q,
          y0 = Dt(a0, n0, g0),
          T0 = Dt(p0, x0, g0);
        for (let L0 = 0; L0 < 2; L0++) {
          const B0 = (t() * 2 - 1) * 2.4,
            pt = y0 + w0 * B0,
            q0 = T0 + M0 * B0;
          t();
          const ft = t() < 0.5,
            gt = 0.06 + t() * 0.1,
            oo = 0.05 + t() * 0.07,
            ro = t() * 3;
          A() < (Math.abs(B0) > 1.5 ? 0.42 : 0.1) && C(Nt, pt, q0, gt * 1.3, oo * 1.3, ro, ft);
        }
      }
    }
  T(Nt, ['rgba(72,54,40,0.45)', 'rgb(168,154,132)', 'rgb(118,106,92)', 'rgba(236,226,204,0.7)']);
  {
    const B = (Z, a0, p0) => Mo.some(([n0, x0]) => Math.hypot(Z - n0, a0 - x0) < p0);
    ((g.lineCap = 'round'), (g.lineJoin = 'round'));
    for (const Z of rs) {
      if (ss.includes(Z)) continue;
      const a0 = Pt.includes(Z),
        p0 = Oo(en(Z.pts, 3), 0.25);
      let n0 = 0,
        x0 = 9;
      for (const Q of p0) {
        if (
          (a0 || Do) &&
          Q.s >= n0 &&
          ((n0 = Q.s + 1.5 + t() * 0.6), Q.z > -8 && !B(Q.x, Q.z, 7.5) && Bt(Q.x, Q.z) > Wt + 1.6)
        )
          for (const w0 of [-1, 1]) {
            if (t() < 0.3) continue;
            const M0 = Q.x - Q.dz * w0 * 2.85,
              b0 = Q.z + Q.dx * w0 * 2.85;
            if (wo(M0, b0) < 2.6) continue;
            const g0 = 0.75 + t() * 0.3;
            ((g.fillStyle = 'rgba(40,34,30,0.35)'),
              g.beginPath(),
              g.ellipse(d(M0 + 0.06), b(b0 + 0.08), 0.36 * l, 0.26 * l, t() * 3, 0, 6.283),
              g.fill(),
              (g.fillStyle = ho(176 * g0, 170 * g0, 160 * g0)),
              g.beginPath(),
              g.ellipse(d(M0), b(b0), 0.32 * l, 0.23 * l, t() * 3, 0, 6.283),
              g.fill());
          }
        if (Q.s >= x0) {
          if (
            ((x0 = Q.s + 9),
            B(Q.x, Q.z, 9) ||
              Math.hypot(Q.x - qt[0], Q.z - qt[1]) < 8 ||
              Bt(Q.x, Q.z) < Wt + 3.2 ||
              Q.z < -30 ||
              Math.hypot(Q.x - vo.x, Q.z - vo.z) < 4 ||
              Math.hypot(Q.x, Q.z + 16) < 3)
          )
            continue;
          _r(g, d(Q.x), b(Q.z), l, Math.atan2(Q.dz, Q.dx));
        }
      }
    }
  }
  {
    let p0 = function (n0, x0, Q, w0) {
      ((n0.fillStyle = E0), n0.beginPath(), n0.arc(Q(B), w0(Z), a0 * x0, 0, 6.283), n0.fill());
      const M0 = [];
      for (let b0 = 0.9; b0 < a0 - 0.3; b0 += 1.05) {
        const g0 = Math.max(3, Math.round((b0 * 6.283) / 1.3)),
          y0 = t() * 6.283;
        for (let T0 = 0; T0 < g0; T0++) {
          const L0 = 0.86 + t() * 0.2,
            B0 = y0 + (T0 / g0) * 6.283;
          ((n0.strokeStyle = ho(139 * L0, 138 * L0, 145 * L0)),
            (n0.lineWidth = 0.94 * x0),
            (n0.lineCap = 'butt'));
          const pt = B0 + $ / b0,
            q0 = B0 + 6.283 / g0 - $ / b0;
          (n0.beginPath(), n0.arc(Q(B), w0(Z), b0 * x0, pt, q0), n0.stroke(), M0.push([b0, pt, q0]));
        }
      }
      {
        const b0 = new Path2D(),
          g0 = new Path2D(),
          y0 = new Path2D(),
          T0 = new Path2D(),
          L0 = (q0, ft) => [Q(B + Math.cos(ft) * q0), w0(Z + Math.sin(ft) * q0)],
          B0 = (q0, ft, gt, oo) => {
            (q0.moveTo(...L0(ft, gt)), q0.arc(Q(B), w0(Z), ft * x0, gt, oo));
          },
          pt = 0.045;
        for (const [q0, ft, gt] of M0) {
          const oo = (ft + gt) / 2,
            ro = (Math.sin(oo) - Math.cos(oo)) * Math.SQRT1_2,
            ao = q0 + 0.47 - pt,
            Q0 = q0 - 0.47 + pt;
          if (
            (Math.abs(ro) > 0.15 && (B0(b0, ro > 0 ? ao : Q0, ft, gt), B0(g0, ro > 0 ? Q0 : ao, ft, gt)),
            A() < 0.15)
          ) {
            let Y0 = ao,
              Rt = ft + (gt - ft) * (0.25 + A() * 0.5);
            y0.moveTo(...L0(Y0, Rt));
            for (let Xt = 0; Xt < 3; Xt++)
              ((Y0 -= 0.2 + A() * 0.08),
                (Rt += ((A() - 0.5) * 0.3) / Math.max(Y0, 0.6)),
                y0.lineTo(...L0(Math.max(Y0, Q0 + 0.05), Rt)));
          }
          if (A() < 0.11) {
            const Y0 = A() < 0.5,
              Rt = Y0 ? q0 + 0.47 : q0 - 0.47,
              Xt = A() < 0.5 ? ft : gt,
              Pe = Xt === ft ? 1 : -1,
              $o = 0.16 + A() * 0.14;
            (T0.moveTo(...L0(Rt, Xt)),
              T0.lineTo(...L0(Rt, Xt + (Pe * $o) / Rt)),
              T0.lineTo(...L0(Rt + (Y0 ? -$o : $o), Xt)));
          }
        }
        ((n0.lineCap = 'butt'),
          (n0.lineWidth = 2 * pt * x0),
          (n0.strokeStyle = 'rgba(228,222,208,0.4)'),
          n0.stroke(b0),
          (n0.strokeStyle = 'rgba(72,66,60,0.28)'),
          n0.stroke(g0),
          (n0.fillStyle = E0),
          n0.fill(T0),
          (n0.lineCap = 'round'),
          (n0.lineJoin = 'round'),
          (n0.strokeStyle = 'rgba(82,76,68,0.75)'),
          (n0.lineWidth = 0.045 * x0),
          n0.stroke(y0));
      }
      Wr(n0, x0, Q, w0, B, Z, Ct, M0, eo);
    };
    const [B, Z] = qt,
      a0 = 7.4;
    if ((e0(B, Z, a0 + 1.6, 'rgba(120,110,98,0.5)', 'rgba(120,110,98,0)'), f)) {
      const n0 = f.width / Go;
      (p0(
        f.getContext('2d'),
        n0,
        (x0) => f.width / 2 + (x0 - B) * n0,
        (x0) => f.height / 2 + (x0 - Z) * n0,
      ),
        g.drawImage(f, d(B - Go / 2), b(Z - Go / 2), Go * l, Go * l));
    } else p0(g, l, d, b);
    g.lineCap = 'round';
  }
  (Yt.length &&
    Fr({
      g,
      X: d,
      Y: b,
      k: l,
      R: t,
      Q: A,
      art: Ct,
      pts: Oo(en(Yt, 3), 0.5),
      half: Wt,
      bridges: xe,
      streamDist: Bt,
    }),
    e0(Lt.x, Lt.z, 8.5, 'rgba(70,58,48,0.55)', 'rgba(70,58,48,0)'));
  for (let B = 0; B < 14; B++) {
    const Z = t() * 6.283,
      a0 = Math.sqrt(t()) * 7;
    J(Lt.x + Math.cos(Z) * a0, Lt.z + Math.sin(Z) * a0, 0.8 + t() * 1.4, 'rgba(36,30,26,0.22)', 3);
  }
  yield;
  const tt = [],
    s = new Path2D();
  for (let B = 0; B < 90; B++) {
    const Z = (t() - 0.5) * 170,
      a0 = -14 + t() * 100,
      p0 = 1 + t() * 2.4;
    if (
      eo(Z, a0) < p0 * 1.3 + 3 ||
      Math.hypot(Z - Lt.x, a0 - Lt.z) < 13 + p0 ||
      Math.hypot(Z - Et.x, a0 - Et.z) < 15 ||
      be(Z, a0, p0 * 1.6 + 1) ||
      Mo.some(([M0, b0]) => Math.hypot(Z - M0, a0 - b0) < 6 + p0)
    )
      continue;
    const n0 = [];
    for (let M0 = 0; M0 < 6; M0++)
      n0.push([
        Z + (t() - 0.5) * p0 * 1.6,
        a0 + (t() - 0.5) * p0 * 0.9,
        p0 * (0.3 + t() * 0.35),
        p0 * (0.2 + t() * 0.25),
        (t() - 0.5) * 0.6,
      ]);
    const x0 = new Path2D(),
      Q = new Path2D(),
      w0 = new Path2D();
    for (const [M0, b0, g0, y0, T0] of n0) {
      (o0(x0, M0 + 0.06, b0 - 0.02, g0 + 0.2, y0 + 0.16, T0), o0(Q, M0, b0, g0, y0, T0));
      const L0 = Math.min(0.28, 0.05 + 0.12 * y0);
      (o0(w0, M0 + h0 * L0 * 1.4, b0 + N * L0, g0 * 0.9, y0 * 0.84, T0),
        tt.push([M0, b0, g0 + 0.25, y0 + 0.25, T0]));
    }
    (j(x0, 'rgba(160,176,196,0.45)'), j(Q, 'rgb(190,201,216)'), j(w0, 'rgba(220,227,234,0.97)'));
    for (let M0 = 0, b0 = 2 + ((A() * 3) | 0); M0 < b0; M0++) {
      const [g0, y0, T0, L0] = n0[(A() * n0.length) | 0],
        B0 = g0 + h0 * T0 * 0.3 + (A() - 0.5) * T0 * 0.8,
        pt = y0 + N * L0 * 0.3 + (A() - 0.5) * L0 * 0.7,
        q0 = 0.07 + A() * 0.05;
      (s.moveTo(d(B0 - q0), b(pt)),
        s.lineTo(d(B0), b(pt - q0 * 0.55)),
        s.lineTo(d(B0 + q0), b(pt)),
        s.lineTo(d(B0), b(pt + q0 * 0.55)));
    }
  }
  j(s, 'rgba(255,255,255,0.85)');
  {
    const B = new Path2D();
    for (const [Z, a0] of [
      [2.5, 22],
      [0.75, 18],
      [1.75, 14],
    ]) {
      let p0 = Z + (A() - 0.5) * 0.3,
        n0 = Et.x + Math.cos(p0) * 15.5,
        x0 = Et.z + Math.sin(p0) * 15.5,
        Q = p0 + (A() - 0.5) * 0.6;
      for (let w0 = 0; w0 < a0; w0++) {
        Q += (A() - 0.5) * 0.25;
        const M0 = Math.cos(Q),
          b0 = Math.sin(Q),
          g0 = w0 & 1 ? 1 : -1;
        ((n0 += M0 * 0.62), (x0 += b0 * 0.62));
        const y0 = n0 - b0 * g0 * 0.14,
          T0 = x0 + M0 * g0 * 0.14;
        So(y0, T0) < 0.7 ||
          eo(y0, T0) < 3 ||
          Math.hypot(y0 - Et.x, T0 - Et.z) < 14.5 ||
          T0 < -29.4 ||
          be(y0, T0, 1) ||
          cs() < 1 ||
          o0(B, y0, T0, 0.16, 0.095, Q);
      }
    }
    j(B, 'rgba(138,154,180,0.55)');
  }
  g.fillStyle = 'rgba(214,221,228,0.5)';
  for (let B = -90; B < 90; B += 1.2)
    Math.abs(B) > 10 &&
      Ut.every((Z) => Math.abs(B - Z.x) > 5.2) &&
      (g.beginPath(), g.ellipse(d(B), b(-35.4), (1 + t()) * l, (0.6 + t() * 0.8) * l, 0, 0, 6.283), g.fill());
  yield;
  const nt = 4,
    jt = new Map();
  for (const B of tt) {
    const Z = B[2];
    for (let a0 = Math.floor((B[0] - Z) / nt); a0 <= Math.floor((B[0] + Z) / nt); a0++)
      for (let p0 = Math.floor((B[1] - Z) / nt); p0 <= Math.floor((B[1] + Z) / nt); p0++) {
        const n0 = a0 * 1e3 + p0;
        (jt.has(n0) || jt.set(n0, []), jt.get(n0).push(B));
      }
  }
  const ze = (B, Z) => {
      const a0 = jt.get(Math.floor(B / nt) * 1e3 + Math.floor(Z / nt));
      if (a0)
        for (const [p0, n0, x0, Q, w0] of a0) {
          const M0 = Math.cos(w0),
            b0 = Math.sin(w0),
            g0 = (B - p0) * M0 + (Z - n0) * b0,
            y0 = -(B - p0) * b0 + (Z - n0) * M0;
          if ((g0 * g0) / (x0 * x0) + (y0 * y0) / (Q * Q) < 1) return !0;
        }
      return !1;
    },
    no = (B, Z, a0, p0 = !1) =>
      Z > -29.4 &&
      (p0 || (eo(B, Z) > a0 && Bt(B, Z) > Wt + 1.9)) &&
      Math.hypot(B - qt[0], Z - qt[1]) > 8 &&
      Math.hypot(B - Lt.x, Z - Lt.z) > 11.5 &&
      Math.hypot(B - kt.x, Z - kt.z) > kt.r + 1 &&
      !Mo.some(([n0, x0]) => Math.hypot(B - n0, Z - x0) < 4.5) &&
      !ze(B, Z) &&
      !be(B, Z, 0.6),
    po = [
      [new Path2D(), new Path2D()],
      [new Path2D(), new Path2D()],
    ],
    Co = (B, Z, a0, p0, n0, x0) => {
      const Q = d(Z),
        w0 = b(a0);
      (B.moveTo(Q - x0 * l, w0),
        B.lineTo(Q + Math.cos(p0) * n0 * l, w0 + Math.sin(p0) * n0 * l),
        B.lineTo(Q + x0 * l, w0));
    },
    ne = (B, Z, a0, p0) => {
      for (const [n0, x0, Q] of p0) Co(B[0], Z + Q + 0.04, a0 - 0.04, n0, x0, 0.075);
      for (let n0 = 0; n0 < p0.length - 1; n0++) {
        const [x0, Q, w0] = p0[n0],
          [M0, b0, g0] = p0[n0 + 1];
        Co(B[1], Z + (w0 + g0) / 2, a0 + 0.03, (x0 + M0) / 2, Math.min(Q, b0) * 0.74, 0.07);
      }
    };
  for (let B = 0; B < 42e3; B++) {
    B % 4e3 === 0 && (yield);
    const Z = (t() - 0.5) * r * 0.98,
      a0 = (t() - 0.5) * r * 0.98,
      p0 = So(Z, a0);
    if (
      t() < p0 * 0.92 ||
      eo(Z, a0) < 2.7 ||
      Math.hypot(Z - Lt.x, a0 - Lt.z) < 11.5 ||
      Math.hypot(Z - kt.x, a0 - kt.z) < kt.r + 1 ||
      (Math.hypot(Z - Et.x, a0 - Et.z) < 12 && t() < 0.8) ||
      (Mo.some(([Q, w0]) => Math.hypot(Z - Q, a0 - w0) < 4.5) && t() < 0.85)
    )
      continue;
    const n0 = (t() * 5) | 0,
      x0 = [];
    for (let Q = 0; Q < 3; Q++) {
      const w0 = -Math.PI / 2 + (t() - 0.5) * 1.3,
        M0 = 0.3 + t() * 0.4;
      x0.push([w0, M0, ((t() - 0.5) * 3 * 180) / 2048]);
    }
    A() < 0.3 &&
      no(Z, a0, 2.7) &&
      ne(
        po[n0 < 3 ? 0 : 1],
        Z,
        a0,
        x0.sort((Q, w0) => Q[0] - w0[0]),
      );
  }
  for (let B = 0; B < 4200; B++) {
    const Z = (A() - 0.5) * r * 0.97,
      a0 = (A() - 0.5) * r * 0.97,
      p0 = 3 + ((A() * 7) | 0),
      n0 = 0.45 + A() * 1,
      x0 = po[A() < 0.4 ? 1 : 0],
      Q = 0.4 + A() * 0.22,
      w0 = A(),
      M0 = Aa(0.3, 0.62, Or(Z * 0.06, a0 * 0.06, 141, 3)),
      b0 = So(Z, a0);
    if (w0 >= (0.25 + M0 * 0.75) * (1 - Aa(0.25, 0.75, b0))) continue;
    const g0 = eo(Z, a0) > n0 + 2.45 && Bt(Z, a0) > n0 + Wt + 1.95;
    for (let y0 = 0; y0 < p0; y0++) {
      const T0 = A() * F,
        L0 = Math.sqrt(A()) * n0,
        B0 = Z + Math.cos(T0) * L0,
        pt = a0 + Math.sin(T0) * L0,
        q0 = 3 + ((A() * 3) | 0),
        ft = [];
      for (let gt = 0; gt < q0; gt++)
        ft.push([
          -Math.PI / 2 + (gt / (q0 - 1) - 0.5) * 1.4 + (A() - 0.5) * 0.3,
          Q * (0.75 + A() * 0.5),
          (A() - 0.5) * 0.2,
        ]);
      no(B0, pt, 2.4, g0) &&
        ne(
          x0,
          B0,
          pt,
          ft.sort((gt, oo) => gt[0] - oo[0]),
        );
    }
  }
  (j(po[0][0], 'rgb(100,102,60)'),
    j(po[1][0], 'rgb(132,110,68)'),
    j(po[0][1], 'rgb(158,154,90)'),
    j(po[1][1], 'rgb(190,170,112)'));
  {
    const B = new Path2D(),
      Z = new Path2D(),
      a0 = new Path2D(),
      p0 = t0();
    for (let n0 = 0; n0 < 700; n0++) {
      const x0 = (A() - 0.5) * r * 0.95,
        Q = (A() - 0.5) * r * 0.95,
        w0 = A(),
        M0 = A(),
        b0 = A(),
        g0 = A();
      if (!(!no(x0, Q, 2.8) || So(x0, Q) > 0.6))
        if (w0 < 0.45) {
          const y0 = 0.55 + M0 * 0.35,
            T0 = (b0 - 0.5) * 0.35,
            L0 = x0 + T0,
            B0 = Q - y0;
          (B.moveTo(d(x0), b(Q)),
            B.quadraticCurveTo(d(x0 + T0 * 0.2), b(Q - y0 * 0.6), d(L0), b(B0)),
            o0(Z, L0, B0 + 0.04, 0.045, 0.1, g0 * 0.6 - 0.3));
        } else if (w0 < 0.8) C(p0, x0, Q, 0.1 + M0 * 0.12, 0.07 + b0 * 0.08, g0 * 3, M0 < 0.5);
        else {
          const y0 = M0 * F,
            T0 = 0.35 + b0 * 0.3,
            L0 = x0 + Math.cos(y0) * T0 * 0.5,
            B0 = Q + Math.sin(y0) * T0 * 0.5;
          (a0.moveTo(d(x0), b(Q)),
            a0.lineTo(d(L0), b(B0)),
            a0.lineTo(d(L0 + Math.cos(y0 + 0.5) * T0 * 0.5), b(B0 + Math.sin(y0 + 0.5) * T0 * 0.5)),
            a0.moveTo(d(L0), b(B0)),
            a0.lineTo(d(L0 + Math.cos(y0 - 0.7) * T0 * 0.3), b(B0 + Math.sin(y0 - 0.7) * T0 * 0.3)));
        }
    }
    ((g.lineCap = 'round'),
      (g.lineJoin = 'round'),
      (g.strokeStyle = 'rgb(196,178,126)'),
      (g.lineWidth = 0.045 * l),
      g.stroke(B),
      j(Z, 'rgb(152,120,78)'),
      (g.strokeStyle = 'rgba(88,66,48,0.85)'),
      (g.lineWidth = 0.05 * l),
      g.stroke(a0),
      T(p0, ['rgba(60,58,44,0.4)', 'rgb(168,166,156)', 'rgb(120,118,110)', 'rgba(232,232,226,0.7)']));
  }
  (yield, Fc(g, d, b, l, m), tc(g, d, b, l, Ko), yield, (g.fillStyle = 'rgba(226,232,238,0.5)'));
  for (let B = 0; B < 9e3; B++) {
    const Z = (t() - 0.5) * r,
      a0 = (t() - 0.5) * r;
    t() > So(Z, a0) || g.fillRect(d(Z), b(a0), 1.5 * m, 1.5 * m);
  }
  const Se = _t(_, !1);
  return ((Se.anisotropy = a >= 2048 ? 8 : 4), Se);
}
const qa = {
  moc: [92, 200, 110],
  kim: [236, 226, 180],
  hoa: [242, 104, 58],
  tho: [207, 166, 92],
  thuy: [78, 170, 242],
};
function Fc(t, r, a, f, l) {
  const m = It(5309),
    _ = Math.PI * 2,
    g = (F, o0, j, t0) => {
      ((t.fillStyle = t0), t.beginPath(), t.arc(r(F), a(o0), j * f, 0, _), t.fill());
    },
    d = (F, o0, j, t0, C, T = 0.6) => {
      const o = t.createRadialGradient(r(F), a(o0), 0, r(F), a(o0), j * f);
      (o.addColorStop(0, t0),
        o.addColorStop(T, t0),
        o.addColorStop(1, C),
        (t.fillStyle = o),
        t.beginPath(),
        t.arc(r(F), a(o0), j * f, 0, _),
        t.fill());
    },
    b = (F, o0, j, t0, C, T) => {
      ((t.fillStyle = T), t.beginPath(), t.ellipse(r(F), a(o0), j * f, t0 * f, C, 0, _), t.fill());
    },
    A = (F, o0, j, t0, C) => {
      ((t.strokeStyle = C),
        (t.lineWidth = t0 * f),
        t.beginPath(),
        t.arc(r(F), a(o0), j * f, 0, _),
        t.stroke());
    },
    h0 = (F, o0, j, t0, C, T, o) => {
      ((t.strokeStyle = T), (t.lineWidth = o), t.beginPath(), t.moveTo(r(F), a(o0)));
      for (let O = 0; O < t0; O++)
        ((j += (m() - 0.5) * 1.1), (F += Math.cos(j) * C), (o0 += Math.sin(j) * C), t.lineTo(r(F), a(o0)));
      t.stroke();
    },
    N = (F, o0, j, t0, C, T) => {
      (t.save(),
        t.translate(r(F), a(o0)),
        t.rotate(-me.yaw),
        (t.font = `bold ${Math.round(t0 * f)}px ${zo}`),
        (t.textAlign = 'center'),
        (t.textBaseline = 'middle'),
        T && ((t.fillStyle = T), t.fillText(j, 0.06 * f, 0.1 * f)),
        (t.fillStyle = C),
        t.fillText(j, 0, 0),
        t.restore());
    };
  ((t.lineCap = 'round'), (t.lineJoin = 'round'));
  for (const F of Po) {
    const o0 = Bn[F.type] || 'hoa',
      [j, t0, C] = qa[o0],
      T = F.r;
    (d(F.x, F.z, T + 2.6, 'rgba(46,38,34,0.62)', 'rgba(46,38,34,0)', 0.55),
      g(F.x, F.z, T + 0.2, 'rgb(64,60,57)'),
      g(F.x, F.z, T - 0.1, 'rgb(96,92,86)'));
    for (let o = 0.75; o < T - 0.35; o += 0.92) {
      const O = Math.max(4, Math.round((o * _) / 1.15)),
        J = m() * _;
      ((t.lineWidth = 0.78 * f), (t.lineCap = 'butt'));
      for (let e0 = 0; e0 < O; e0++) {
        if (m() < 0.07) continue;
        const $ = 0.8 + m() * 0.22,
          f0 = J + (e0 / O) * _;
        ((t.strokeStyle = ho(146 * $, 140 * $, 130 * $)),
          t.beginPath(),
          t.arc(r(F.x), a(F.z), o * f, f0 + 0.035, f0 + _ / O - 0.035),
          t.stroke());
      }
    }
    ((t.lineCap = 'round'),
      A(F.x, F.z, T - 0.05, 0.3, 'rgb(58,54,50)'),
      A(F.x, F.z, T - 0.5, 0.2, `rgba(${j},${t0},${C},0.85)`),
      A(F.x, F.z, 1.85, 0.16, `rgba(${j},${t0},${C},0.8)`),
      (t.strokeStyle = `rgba(${j},${t0},${C},0.5)`),
      (t.lineWidth = 0.1 * f));
    for (let o = 0; o < 8; o++) {
      const O = (o / 8) * _ + Math.PI / 8;
      (t.beginPath(),
        t.moveTo(r(F.x + Math.cos(O) * 1.95), a(F.z + Math.sin(O) * 1.95)),
        t.lineTo(r(F.x + Math.cos(O) * (T - 0.6)), a(F.z + Math.sin(O) * (T - 0.6))),
        t.stroke());
    }
    ((t.strokeStyle = `rgba(${j},${t0},${C},0.75)`), (t.lineWidth = 0.12 * f), (t.lineCap = 'butt'));
    for (let o = 0; o < 8; o++) {
      const O = (o / 8) * _,
        J = Math.cos(O),
        e0 = Math.sin(O),
        $ = -e0,
        f0 = J;
      for (let E0 = 0; E0 < 3; E0++) {
        const J0 = T - 1.55 + E0 * 0.27,
          it =
            ((o >> E0) & 1) === 0
              ? [[-0.42, 0.42]]
              : [
                  [-0.42, -0.08],
                  [0.08, 0.42],
                ];
        for (const [at, K0] of it)
          (t.beginPath(),
            t.moveTo(r(F.x + J * J0 + $ * at), a(F.z + e0 * J0 + f0 * at)),
            t.lineTo(r(F.x + J * J0 + $ * K0), a(F.z + e0 * J0 + f0 * K0)),
            t.stroke());
      }
    }
    ((t.lineCap = 'round'),
      g(F.x, F.z, 1.7, 'rgba(40,36,34,0.55)'),
      N(F.x, F.z, Rn[o0].glyph, 2.3, `rgba(${j},${t0},${C},0.92)`, 'rgba(20,16,14,0.7)'));
    for (let o = 0; o < 9; o++) {
      const O = m() * _,
        J = 1.9 + m() * (T - 2.4);
      (h0(
        F.x + Math.cos(O) * J,
        F.z + Math.sin(O) * J,
        O + (m() - 0.5),
        4 + ((m() * 4) | 0),
        0.42,
        'rgba(26,20,18,0.75)',
        1.6 * l,
      ),
        o0 === 'hoa' &&
          o % 2 === 0 &&
          h0(F.x + Math.cos(O) * J, F.z + Math.sin(O) * J, O, 3, 0.4, 'rgba(255,120,50,0.55)', 0.9 * l));
    }
    for (let o = 0; o < 26; o++) {
      const O = m() * _,
        J = Math.sqrt(m()) * (T + 0.6),
        e0 =
          o0 === 'moc'
            ? 'rgba(74,104,58,0.35)'
            : o0 === 'kim'
              ? 'rgba(210,204,180,0.3)'
              : 'rgba(40,30,28,0.35)';
      b(F.x + Math.cos(O) * J, F.z + Math.sin(O) * J, 0.3 + m() * 0.5, 0.2 + m() * 0.3, m() * 3, e0);
    }
  }
  {
    for (const F of Po) Br(t, f, r, a, F, Ct, eo);
    for (const [F, o0] of Mo) ts(t, r(F), a(o0), f);
  }
  for (const F of an) {
    const o0 = Math.hypot(we.x - F.x, we.z - F.z) || 1,
      j = (we.x - F.x) / o0,
      t0 = (we.z - F.z) / o0,
      [C, T] = F.id === 'book' ? [7.6, -27.6] : [F.x - j * 1.6, F.z - t0 * 1.6];
    d(
      C,
      T,
      4.6,
      F.id === 'arms' ? 'rgba(92,84,76,0.6)' : 'rgba(150,132,104,0.5)',
      'rgba(150,132,104,0)',
      0.45,
    );
    for (let o = 0; o < 40; o++) {
      const O = m() * _,
        J = Math.sqrt(m()) * 3.6;
      b(
        C + Math.cos(O) * J,
        T + Math.sin(O) * J,
        0.1 + m() * 0.25,
        0.06 + m() * 0.14,
        m() * 3,
        F.id === 'arms'
          ? m() < 0.6
            ? 'rgba(34,30,28,0.5)'
            : 'rgba(120,110,100,0.4)'
          : m() < 0.5
            ? 'rgba(120,100,76,0.4)'
            : 'rgba(206,210,212,0.35)',
      );
    }
  }
  for (const F of Ko) {
    const { x: o0, z: j, r: t0 } = F;
    if (so(F) === 'pond') {
      Nr(t, r, a, f, o0, j, m, Ct);
      continue;
    }
    if (so(F) === 'pond') {
      d(o0, j, t0 + 1.8, 'rgba(98,94,72,0.55)', 'rgba(98,94,72,0)', 0.5);
      for (let C = 0; C < 9; C++) {
        const T = (C / 9) * _;
        b(o0 + Math.cos(T) * 0.7, j + Math.sin(T) * 0.5, 3.6, 2.9, T, 'rgba(214,221,228,0.95)');
      }
      for (let C = 0; C < 7; C++) {
        const T = (C / 7) * _ + 0.3;
        b(o0 + Math.cos(T) * 0.5, j + Math.sin(T) * 0.35, 3, 2.35, T * 0.5, 'rgb(150,184,204)');
      }
      (b(o0 + 0.2, j - 0.1, 2.5, 1.85, 0.4, 'rgba(124,162,186,0.9)'),
        b(o0 + 0.35, j + 0.15, 1.75, 1.2, 0.5, 'rgba(206,228,238,0.7)'),
        b(o0 + 0.35, j + 0.15, 1.55, 1.02, 0.5, 'rgb(44,74,88)'),
        b(o0 + 0.6, j - 0.1, 0.9, 0.5, 0.6, 'rgba(70,108,124,0.8)'));
      for (let C = 0; C < 6; C++) {
        const T = m() * _,
          o = 0.3 + m() * 0.9;
        b(
          o0 + 0.35 + Math.cos(T) * o,
          j + 0.15 + Math.sin(T) * o * 0.7,
          0.18 + m() * 0.2,
          0.12 + m() * 0.12,
          m() * 3,
          'rgba(214,232,240,0.9)',
        );
      }
      for (let C = 0; C < 10; C++) {
        const T = m() * _,
          o = 1.9 + m() * 1.1;
        h0(
          o0 + Math.cos(T) * o,
          j + Math.sin(T) * o * 0.8,
          T + 1.4,
          4,
          0.35,
          'rgba(238,246,252,0.75)',
          1.2 * l,
        );
      }
      for (let C = 0; C < 40; C++) {
        const T = m() * _,
          o = 3.2 + m() * 1.6;
        b(
          o0 + Math.cos(T) * o,
          j + Math.sin(T) * o,
          0.2 + m() * 0.3,
          0.1 + m() * 0.15,
          m() * 3,
          m() < 0.5 ? 'rgba(96,88,58,0.55)' : 'rgba(150,140,92,0.5)',
        );
      }
    } else if (so(F) === 'nest') {
      d(o0, j, t0 + 1.2, 'rgba(56,42,30,0.88)', 'rgba(56,42,30,0)', 0.62);
      const C = [
        'rgba(150,82,40,0.85)',
        'rgba(176,120,52,0.8)',
        'rgba(110,70,40,0.85)',
        'rgba(128,112,58,0.8)',
        'rgba(84,60,40,0.9)',
      ];
      for (let T = 0; T < 900; T++) {
        const o = m() * _,
          O = Math.sqrt(m()) * (t0 + 0.4);
        b(
          o0 + Math.cos(o) * O,
          j + Math.sin(o) * O,
          0.09 + m() * 0.1,
          0.05 + m() * 0.05,
          m() * 3,
          C[(m() * C.length) | 0],
        );
      }
      for (let T = 0; T < 9; T++) {
        const o = (T / 9) * _ + m() * 0.4;
        let O = o0 + Math.cos(o) * (t0 + 1.6),
          J = j + Math.sin(o) * (t0 + 1.6),
          e0 = o + Math.PI;
        for (const [$, f0] of [
          [0.3, 'rgba(46,32,22,0.9)'],
          [0.16, 'rgba(92,66,44,0.9)'],
        ]) {
          let E0 = O,
            J0 = J,
            N0 = e0;
          ((t.strokeStyle = f0), (t.lineWidth = $ * f), t.beginPath(), t.moveTo(r(E0), a(J0)));
          const it = It(77 + T);
          for (let at = 0; at < 8; at++)
            ((N0 += (it() - 0.5) * 0.7),
              (E0 += Math.cos(N0) * 0.42),
              (J0 += Math.sin(N0) * 0.42),
              t.lineTo(r(E0), a(J0)));
          t.stroke();
        }
      }
      for (let T = 0; T < 5; T++) {
        const o = m() * _,
          O = 0.8 + m() * (t0 - 2);
        let J = o0 + Math.cos(o) * O,
          e0 = j + Math.sin(o) * O,
          $ = m() * _;
        const f0 = [[J, e0]];
        for (let E0 = 0; E0 < 9; E0++)
          (($ += (m() - 0.3) * 0.7), (J += Math.cos($) * 0.32), (e0 += Math.sin($) * 0.32), f0.push([J, e0]));
        for (const [E0, J0, N0] of [
          [0.16, 'rgba(206,196,160,0.8)', null],
          [0.07, 'rgba(130,120,86,0.6)', [2 * l, 3 * l]],
        ]) {
          ((t.strokeStyle = J0),
            (t.lineWidth = E0 * f),
            t.setLineDash(N0 || []),
            t.beginPath(),
            t.moveTo(r(f0[0][0]), a(f0[0][1])));
          for (const [it, at] of f0) t.lineTo(r(it), a(at));
          t.stroke();
        }
        t.setLineDash([]);
      }
      for (let T = 0; T < 12; T++) {
        const o = m() * _,
          O = t0 - 0.5 + m() * 1.6;
        b(
          o0 + Math.cos(o) * O,
          j + Math.sin(o) * O,
          0.4 + m() * 0.5,
          0.25 + m() * 0.3,
          m() * 3,
          'rgba(70,96,52,0.45)',
        );
      }
    } else if (so(F) === 'cairn') {
      (d(o0, j, t0 + 2.2, 'rgba(122,112,86,0.6)', 'rgba(122,112,86,0)', 0.6),
        A(o0, j, t0 + 0.95, 1.1, 'rgba(98,88,70,0.5)'),
        g(o0, j, t0 - 0.3, 'rgba(134,126,98,0.45)'));
      const [C, T, o] = qa.tho;
      (A(o0, j, t0 - 0.7, 0.16, `rgba(${C},${T},${o},0.75)`),
        t.save(),
        t.translate(r(o0), a(j)),
        t.rotate(Math.PI / 4),
        (t.strokeStyle = `rgba(${C},${T},${o},0.7)`),
        (t.lineWidth = 0.15 * f));
      for (const O of [1.6, 2.6]) t.strokeRect(-O * f, -O * f, O * 2 * f, O * 2 * f);
      (t.restore(), N(o0, j, Rn.tho.glyph, 1.7, `rgba(${C},${T},${o},0.85)`, 'rgba(40,30,20,0.55)'));
      for (let O = 0; O < 70; O++) {
        const J = m() * _,
          e0 = Math.sqrt(m()) * (t0 + 1);
        b(
          o0 + Math.cos(J) * e0,
          j + Math.sin(J) * e0,
          0.08 + m() * 0.16,
          0.06 + m() * 0.1,
          m() * 3,
          m() < 0.5 ? 'rgba(170,176,120,0.55)' : 'rgba(90,86,70,0.45)',
        );
      }
    } else if (so(F) === 'marsh') {
      d(o0, j, t0 + 2.4, 'rgba(70,72,50,0.85)', 'rgba(70,72,50,0)', 0.6);
      for (let T = 0; T < 26; T++) {
        const o = m() * _,
          O = Math.sqrt(m()) * (t0 + 1);
        b(
          o0 + Math.cos(o) * O,
          j + Math.sin(o) * O,
          0.5 + m() * 0.8,
          0.3 + m() * 0.5,
          m() * 3,
          m() < 0.5 ? 'rgba(52,54,38,0.45)' : 'rgba(96,98,66,0.4)',
        );
      }
      const C = [
        [0.4, 0.2, 1.7, 1.1, 0.3],
        [-2.2, -1.6, 1.1, 0.75, 1.2],
        [2.3, -1.9, 1, 0.6, 2.2],
        [-1.9, 2.3, 1.2, 0.7, 0.6],
        [2.6, 2.4, 0.8, 0.5, 1.9],
        [-3.6, 0.4, 0.7, 0.45, 0.2],
        [0.6, -3.5, 0.75, 0.45, 2.8],
      ];
      for (const [T, o, O, J, e0] of C) {
        const $ = [[0, 0, 1, 1]];
        for (let f0 = 0; f0 < 3; f0++)
          $.push([(m() - 0.5) * O * 0.9, (m() - 0.5) * J * 0.9, 0.5 + m() * 0.3, 0.5 + m() * 0.3]);
        for (const [f0, E0, J0, N0] of $)
          b(o0 + T + f0, j + o + E0, O * J0 + 0.25, J * N0 + 0.2, e0, 'rgba(96,112,78,0.6)');
        for (const [f0, E0, J0, N0] of $) b(o0 + T + f0, j + o + E0, O * J0, J * N0, e0, 'rgb(56,86,72)');
        b(o0 + T - O * 0.15, j + o - J * 0.2, O * 0.6, J * 0.35, e0, 'rgba(146,192,156,0.42)');
        for (let f0 = 0; f0 < 8; f0++)
          b(
            o0 + T + (m() - 0.5) * O * 1.4,
            j + o + (m() - 0.5) * J * 1.4,
            0.05 + m() * 0.08,
            0.04 + m() * 0.05,
            0,
            'rgba(168,200,120,0.65)',
          );
      }
      ((t.strokeStyle = 'rgba(120,112,70,0.6)'), (t.lineWidth = 1.2 * l));
      for (let T = 0; T < 160; T++) {
        const o = m() * _,
          O = 1 + m() * (t0 + 1.2),
          J = r(o0 + Math.cos(o) * O),
          e0 = a(j + Math.sin(o) * O);
        (t.beginPath(),
          t.moveTo(J, e0),
          t.lineTo(J + (m() - 0.5) * 4 * l, e0 - (3 + m() * 5) * l),
          t.stroke());
      }
    }
  }
}
const En = 20 / 35,
  _n = -12 / 35;
function Oc(t, r, a) {
  const f = t.width,
    l = f / a,
    m = t.getContext('2d'),
    _ = Math.atan2(_n, En),
    g = Math.hypot(En, _n);
  for (const [d, b, A, h0] of r) {
    const N = h0 * g * 0.9,
      F = (A * 1.1 + N * 0.5) * l,
      o0 = A * 1.05 * l,
      j = (d + En * h0 * 0.45) / a + 0.5,
      t0 = (b + _n * h0 * 0.45) / a + 0.5;
    (m.save(), m.translate(j * f, t0 * f), m.rotate(_), m.scale(F, o0));
    const C = m.createRadialGradient(0, 0, 0, 0, 0, 1),
      T = Math.min(0.72, 0.5 + h0 * 0.05);
    (C.addColorStop(0, `rgba(30,34,52,${T})`),
      C.addColorStop(0.7, `rgba(30,34,52,${T * 0.85})`),
      C.addColorStop(1, 'rgba(30,34,52,0)'),
      (m.fillStyle = C),
      m.beginPath(),
      m.arc(0, 0, 1, 0, 6.283),
      m.fill(),
      m.restore());
  }
}
function mo(t, r, a, f, l = 0.3, m = 2, _ = 12, g = 7) {
  const d = t / 2,
    b = r / 2,
    A = Math.max(0, (t - r) / 2),
    h0 = [
      { e0: [-d, b], e1: [d, b], r0: [-A, 0], r1: [A, 0], dir: [1, 0] },
      { e0: [d, -b], e1: [-d, -b], r0: [A, 0], r1: [-A, 0], dir: [-1, 0] },
      { e0: [d, b], e1: [d, -b], r0: [A, 0], r1: [A, 0], dir: [0, -1] },
      { e0: [-d, -b], e1: [-d, b], r0: [-A, 0], r1: [-A, 0], dir: [0, 1] },
    ],
    N = Math.hypot(b, a),
    F = (O, J, e0, $) => {
      let f0 = Dt(Dt(O.e0[0], O.e1[0], J), Dt(O.r0[0], O.r1[0], J), e0),
        E0 = Dt(Dt(O.e0[1], O.e1[1], J), Dt(O.r0[1], O.r1[1], J), e0);
      const J0 = Math.abs(J * 2 - 1),
        N0 = (1 - e0) * (1 - e0),
        it = f * Math.pow(J0, 3) * N0,
        at = 0.45 * f * Math.pow(J0, 4) * N0;
      ((f0 += Math.sign(f0) * at), (E0 += Math.sign(E0) * at));
      let K0 = a * (0.28 * e0 + 0.72 * e0 * e0) + it;
      return (
        $ && (K0 -= l * (1 - 0.5 * e0)),
        [f0, K0, E0, (f0 * O.dir[0] + E0 * O.dir[1]) / m, (e0 * N) / m]
      );
    },
    o0 = [],
    j = [],
    t0 = (O, J, e0) => {
      const $ = J[0] - O[0],
        f0 = J[1] - O[1],
        E0 = J[2] - O[2],
        J0 = e0[0] - O[0],
        N0 = e0[1] - O[1],
        it = e0[2] - O[2],
        at = f0 * it - E0 * N0,
        K0 = E0 * J0 - $ * it,
        Nt = $ * N0 - f0 * J0;
      if (!(at * at + K0 * K0 + Nt * Nt < 1e-10))
        for (const tt of [O, J, e0]) (o0.push(tt[0], tt[1], tt[2]), j.push(tt[3], tt[4]));
    };
  for (const O of h0)
    for (let J = 0; J < _; J++)
      for (let e0 = 0; e0 < g; e0++) {
        const $ = J / _,
          f0 = (J + 1) / _,
          E0 = e0 / g,
          J0 = (e0 + 1) / g,
          N0 = F(O, $, E0),
          it = F(O, f0, E0),
          at = F(O, f0, J0),
          K0 = F(O, $, J0);
        (t0(N0, it, at), t0(N0, at, K0));
        const Nt = F(O, $, E0, 1),
          tt = F(O, f0, E0, 1),
          s = F(O, f0, J0, 1),
          nt = F(O, $, J0, 1);
        (t0(Nt, s, tt), t0(Nt, nt, s), e0 === 0 && (t0(N0, Nt, tt), t0(N0, tt, it)));
      }
  const C = new oe();
  (C.setAttribute('position', new Sa(o0, 3)), C.setAttribute('uv', new Sa(j, 2)), C.computeVertexNormals());
  const T = h0.map((O) => F(O, 1, 0).slice(0, 3)),
    o = h0.map((O) => [0, 0.25, 0.5, 0.75, 1].map((J) => F(O, 1, J).slice(0, 3)));
  return { geo: C, corners: T, hips: o, H: a, hr: A };
}
function ja(t, r, a) {
  (t.moveTo(-r, 0), t.lineTo(-r, a), t.absarc(0, a, r, Math.PI, 0, !0), t.lineTo(r, 0));
}
function fl(t) {
  const r = [{ g: new $0(0.2, 0.3, 1.7, 6), m: Y([0, 0.85, 0]), c: 5914672 }],
    a = [
      [2, 2.5, 2.25],
      [1.6, 2.2, 3.45],
      [1.12, 1.9, 4.6],
    ],
    f = new vt(S.pine),
    l = new vt(S.pineDark),
    m = new vt(13884386);
  return (
    a.forEach(([_, g, d], b) => {
      const A = d - g / 2;
      r.push({
        g: new Z0(_, g, 8, 3),
        m: Y([0, d, 0], [0, b * 0.4 + t, 0]),
        f: (h0, N, F, o0, j, t0, C, T) => {
          const o = (N - A) / g,
            O = pn(C, b, (t * 100) | 0);
          o > 0.6 || (o > 0.3 && O < 0.45) ? T.copy(m) : T.copy(O < 0.5 ? f : l);
        },
      });
    }),
    bt(r)
  );
}
function Gc(t, r, a = 'high') {
  return fr(t, 'slate', a, r ? 'snow' : 'bare');
}
function Rc(t) {
  const r = [];
  let a = 0;
  for (const l of t) ((a += l.attributes.position.count), r.push(a));
  const f = new oe();
  for (const [l, m] of [
    ['position', 3],
    ['normal', 3],
    ['uv', 2],
    ['color', 3],
  ]) {
    const _ = new Float32Array(a * m);
    let g = 0;
    for (const d of t) (_.set(d.attributes[l].array, g), (g += d.attributes[l].array.length));
    f.setAttribute(l, new to(_, m));
  }
  for (const l of t) l.dispose();
  return (f.computeBoundingSphere(), f.computeBoundingBox(), { geo: f, ends: r });
}
function Va(t) {
  const r = () => {
      const f = new oe();
      for (const [l, m] of [
        ['position', 3],
        ['normal', 3],
        ['uv', 2],
        ['color', 3],
      ])
        f.setAttribute(l, new to(new Float32Array(0), m));
      return f;
    },
    a = t.map((f) => (f.length ? bt(f) : r()));
  return Rc(a);
}
function Jo(t, r, a, f, l = 0.35) {
  const m = [];
  for (let _ = 0; _ < a; _++) {
    const g = (_ / a) * Math.PI * 2,
      d = 1 - l + f() * l * 2;
    m.push(new Ot(Math.cos(g) * t * d, Math.sin(g) * r * d));
  }
  return new yo(new Qt(m));
}
function Fe(t, r, a, f, l, m, _, g, d, b = 1841174, A = null) {
  for (let h0 = 0; h0 < l; h0++) {
    f += (d() - 0.5) * 1.1;
    const N = m * (0.7 + d() * 0.6),
      F = r + Math.cos(f) * N,
      o0 = a + Math.sin(f) * N,
      j = Y([(r + F) / 2, (a + o0) / 2, g], [0, 0, f - Math.PI / 2], [_ * (1 - h0 / (l + 1)), N + _, 1]);
    (A && j.premultiply(A), t.push({ g: ps, m: j, c: b }), (r = F), (a = o0));
  }
}
const ps = new At(1, 1);
function Ja(t) {
  return bt(
    t
      ? [
          { g: new $0(0.032, 0.032, 1, 3, 1, !0), m: Y([0, 0, 0.5], [Math.PI / 2, 0, 0]), c: S.woodLight },
          { g: new At(0.17, 0.3), m: Y([0, 0.07, 0.86], [0, Math.PI / 2, 0]), c: 15262418 },
        ]
      : [
          { g: z0(0.032, 0.032, 4), m: Y([0, 0, 0.5], [Math.PI / 2, 0, 0]), c: S.woodLight },
          { g: i0(0.02, 0.17, 0.3), m: Y([0, 0.07, 0.86]), c: 15262418 },
          { g: i0(0.17, 0.02, 0.3), m: Y([0.07, 0, 0.86]), c: 11680302 },
        ],
  );
}
function Qa({ hw: t, h: r, back: a, front: f, lo: l, seed: m, n: _ }) {
  const g = It(m),
    d = [],
    b = l ? new Gn(1, 0) : new ue(1, 0),
    A = (f - a) / 2,
    h0 = (f + a) / 2,
    N = [S.stone, S.stoneDark, S.stoneLight, 9143418, 6117459, 3814449],
    F = new R0(1, l ? 8 : 12, l ? 3 : 5, 0, Math.PI * 2, 0, Math.PI / 2);
  d.push({
    g: F,
    m: Y([0, -0.05, A], null, [t, r * 0.86, h0]),
    flat: !0,
    f: (t0, C, T, o, O, J, e0, $) => {
      $.setHex(pn(e0, 7, m) < 0.5 ? 7235423 : 5722443);
    },
  });
  const o0 = _ || (l ? 16 : 30);
  for (let t0 = 0; t0 < o0; t0++) {
    let C, T;
    do ((C = g() * 2 - 1), (T = g() * 2 - 1));
    while (C * C + T * T > 1);
    const o = Math.sqrt(Math.max(0, 1 - C * C - T * T)) * r * 0.86,
      O = (0.22 + g() * 0.32) * (1.25 - (0.5 * o) / r) * Math.min(1.3, t / 2.2 + 0.2);
    d.push({
      g: b,
      m: Y(
        [C * t * 1.02, o + O * 0.15, A + T * h0],
        [g() * 3, g() * 3, g() * 3],
        [O * (1 + g() * 0.5), O * (0.7 + g() * 0.4), O * (1 + g() * 0.4)],
      ),
      flat: !0,
      c: N[(g() * N.length) | 0],
    });
  }
  const j = [S.woodDark, 2892832, S.wood, 3811872];
  for (let t0 = 0; t0 < (l ? 4 : 6); t0++) {
    const C = (g() * 2 - 1) * 0.8,
      T = (g() * 2 - 1) * 0.7,
      o = Math.sqrt(Math.max(0, 1 - C * C - T * T)) * r * 0.8,
      O = (1.5 + g() * 1.4) * Math.min(1.25, t / 2.2 + 0.25),
      J = g() * Math.PI * 2,
      e0 = 0.25 + g() * 0.6;
    d.push({
      g: new Jt(0.2, 0.2, O),
      m: Y([C * t, o, A + T * h0], [e0, J, g() * 0.3, 'YXZ']),
      c: j[t0 % j.length],
    });
  }
  for (let t0 = 0; t0 < 3; t0++) {
    const C = (t0 - 1) * 0.55 + (g() - 0.5) * 0.2,
      T = 0.25 + g() * 0.45,
      o = Math.sqrt(Math.max(0, 1 - C * C - T * T)) * r * 0.86,
      O = (0.9 + g() * 0.6) * Math.min(1.3, t / 2),
      J = (1.1 + g() * 0.7) * Math.min(1.3, t / 2);
    (d.push({
      g: new Jt(O, J, 0.14),
      m: Y([C * t, o * 0.9 + 0.1, A + T * h0], [-0.9 - g() * 0.4, (g() - 0.5) * 1.2, (g() - 0.5) * 0.8]),
      c: t0 === 1 ? 4858392 : 6958110,
    }),
      d.push({
        g: new Jt(O * 0.9, 0.12, 0.05),
        m: Y([C * t, o * 0.9 + 0.1, A + T * h0], [-0.9 - g() * 0.4, (g() - 0.5) * 1.2, (g() - 0.5) * 0.8]),
        c: S.iron,
      }));
  }
  return (
    d.push({
      g: new io(1, l ? 8 : 12),
      m: Y([0, 0.025, A + h0 * 0.35], [-Math.PI / 2, 0, 0], [t * 1.45, h0 * 1.15, 1]),
      c: 2827296,
    }),
    d
  );
}
const $c = {
    [cr]: 'LinearToneMapping',
    [rr]: 'ReinhardToneMapping',
    [sr]: 'CineonToneMapping',
    [ar]: 'ACESFilmicToneMapping',
    [nr]: 'AgXToneMapping',
    [er]: 'NeutralToneMapping',
  },
  Wc = `
#include <common>
#include <fog_pars_vertex>
varying vec2 vUv;
void main() {
	vUv = uv;
	vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}`,
  Bc = `
uniform sampler2D map;
varying vec2 vUv;
#include <common>
#include <fog_pars_fragment>
void main() {
	gl_FragColor = vec4( texture2D( map, vUv ).rgb, 1.0 );
	#include <fog_fragment>
}`;
class Nc {
  constructor(r, a) {
    ((this.renderer = r), (this.world = a), (this.surfaces = []), (this.was = [0, 0, 0, -1, 0]));
    const f = new oe();
    (f.setAttribute('position', new to(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)),
      f.setAttribute('uv', new to(new Float32Array([0, 0, 2, 0, 0, 2]), 2)),
      (this.white = new js(new Uint8Array([255, 255, 255, 255]), 1, 1)),
      (this.white.needsUpdate = !0),
      (this.bakeMat = null),
      (this.tone = -1),
      (this.quad = new xt(f, null)),
      (this.quad.frustumCulled = !1),
      (this.scene = new Vs()),
      this.scene.add(this.quad),
      (this.cam = new Js(-1, 1, 1, -1, 0, 1)),
      (this.k = new Zt()));
  }
  material() {
    const r = this.renderer.toneMapping;
    if (this.bakeMat && this.tone === r) return this.bakeMat;
    this.bakeMat && this.bakeMat.dispose();
    const a = $c[r];
    return (
      (this.tone = r),
      (this.bakeMat = new On({
        uniforms: { tSrc: { value: null }, uK: { value: new Zt() } },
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
	${a ? `c = ${a}( c );` : ''}
	gl_FragColor = sRGBTransferOETF( vec4( c, 1.0 ) );
}`,
        depthTest: !1,
        depthWrite: !1,
        toneMapped: !1,
      })),
      this.bakeMat
    );
  }
  surface(r, a = 16777215) {
    const f = new On({
        uniforms: Qs.merge([Ks.fog, { map: { value: null } }]),
        vertexShader: Wc,
        fragmentShader: Bc,
        fog: !0,
        toneMapped: !1,
      }),
      l = {
        src: null,
        version: -1,
        color: new vt(a),
        rt: null,
        material: f,
        setSource: (m) => {
          m !== l.src && ((l.src = m), (l.version = -1));
        },
      };
    return (l.setSource(r), this.surfaces.push(l), l);
  }
  light() {
    let r = null,
      a = null,
      f = !1;
    for (const m of this.world.children)
      !m.isLight ||
        !m.visible ||
        (m.isDirectionalLight && !r ? (r = m) : m.isHemisphereLight && !a ? (a = m) : (f = !0));
    if (f) return !1;
    const l = this.k.set(0, 0, 0);
    if (r) {
      const m = r.position.x - r.target.position.x,
        _ = r.position.y - r.target.position.y,
        g = r.position.z - r.target.position.z,
        d = _ / (Math.hypot(m, _, g) || 1),
        b = pr.image,
        A = b.data[Math.min(b.width - 1, Math.max(0, Math.floor((d * 0.5 + 0.5) * b.width)))] / 255;
      l.set(r.color.r, r.color.g, r.color.b).multiplyScalar(r.intensity * A);
    }
    return (
      a &&
        ((l.x += a.color.r * a.intensity),
        (l.y += a.color.g * a.intensity),
        (l.z += a.color.b * a.intensity)),
      l.multiplyScalar(1 / Math.PI),
      !0
    );
  }
  bake() {
    const r = this.renderer,
      a = this.k,
      f = this.was,
      l =
        Math.abs(a.x - f[0]) > 5e-5 ||
        Math.abs(a.y - f[1]) > 5e-5 ||
        Math.abs(a.z - f[2]) > 5e-5 ||
        r.toneMapping !== f[3] ||
        r.toneMappingExposure !== f[4];
    l && ((f[0] = a.x), (f[1] = a.y), (f[2] = a.z), (f[3] = r.toneMapping), (f[4] = r.toneMappingExposure));
    let m = null,
      _ = null,
      g = !1;
    for (const d of this.surfaces) {
      const b = d.src ? d.src.version : 0;
      if (!l && d.rt && b === d.version) continue;
      const A = d.src && d.src.image,
        h0 = A ? A.width : 1,
        N = A ? A.height : 1;
      if (!d.rt || d.rt.width !== h0 || d.rt.height !== N) {
        (d.rt && d.rt.dispose(), (d.rt = new Ys(h0, N, { depthBuffer: !1, colorSpace: tr })));
        const F = d.rt.texture;
        ((F.name = 'world.flatLit'),
          A && ((F.generateMipmaps = !0), (F.minFilter = or), (F.anisotropy = d.src.anisotropy)),
          (d.material.uniforms.map.value = F));
      }
      (m ||
        ((m = this.material()),
        (_ = r.getRenderTarget()),
        (g = r.autoClear),
        (r.autoClear = !0),
        (this.quad.material = m)),
        (m.uniforms.tSrc.value = d.src || this.white),
        m.uniforms.uK.value.set(a.x * d.color.r, a.y * d.color.g, a.z * d.color.b),
        r.setRenderTarget(d.rt),
        r.render(this.scene, this.cam),
        (d.version = b),
        d.src && d.src.dispose());
    }
    m && (r.setRenderTarget(_), (r.autoClear = g));
  }
  dispose() {
    for (const r of this.surfaces) (r.rt && r.rt.dispose(), r.material.dispose());
    (this.bakeMat && this.bakeMat.dispose(), this.white.dispose(), this.quad.geometry.dispose());
  }
}
function dl(t, r = {}) {
  return Re(Zc(t, r));
}
function* Zc(t, r = {}) {
  const a = r.chibiPhone || r.chibiSnow,
    f = new Kt();
  ((f.name = 'world'), (f.matrixAutoUpdate = !1), t.add(f));
  const l = tn == null ? void 0 : tn(f, r.cinderPhone),
    m = l;
  let _ = It(910),
    g = 0;
  const d = () => (g++, _());
  let b = In.includes(r.tier) ? r.tier : 'high';
  const A = [],
    h0 = (e, c) => {
      let n = c;
      for (; typeof e.make[n] == 'string';) n = e.make[n];
      return n;
    };
  function* N(e, c, n = !1) {
    const i = h0(e, c);
    if (e.make[i] && !(i in e.built)) {
      const p = e.make[i](),
        h = p != null && p.next ? yield* p : p;
      ((e.built[i] = h), h && ((h.visible = !1), e.parent.add(h)));
    }
    if (!n) for (const p in e.built) e.built[p] && (e.built[p].visible = p === i);
  }
  function F(e, c) {
    const n = { parent: e, make: c, built: {} };
    return (A.push(n), Re(N(n, b)), n);
  }
  const o0 = [],
    j = [],
    t0 = (e, c, n, i) => j.push([e, c, n, i]),
    C = new Map();
  function T(e, c = Xn) {
    const n = e.geometry;
    let i = null;
    const p = e.children.filter((h) => h.isMesh && h.geometry === n);
    (o0.push((h) => {
      h === 'low' && !i && ((i = c(n)), i !== n && C.set(i, () => b === 'low'));
      const v = h === 'low' ? i : n;
      e.geometry = v;
      for (const D of p) D.geometry = v;
    }),
      C.set(n, () => b !== 'low' || i === n));
  }
  const o = new hn(),
    O = [],
    J = [],
    e0 = [],
    $ = (e, c, n) => {
      (O.push({ x: e, z: c, r: n }), e0.push({ x: e, z: c, r: n }));
    },
    f0 = (e, c, n) => e0.push({ x: e, z: c, r: n }),
    E0 = (e, c, n, i) => J.push({ minX: e, maxX: c, minZ: n, maxZ: i }),
    J0 = [],
    N0 = [],
    it = [],
    at = [],
    K0 = Vr(),
    Nt = te ? new Zt(0, 1.28, 0) : null;
  for (const e of ln) f0(e.x, e.z, e.r + 1.2);
  for (const e of an) {
    const [c, n] = Nn(e);
    e.id === 'book' && !Do
      ? f0(8.9, -28, 2.4)
      : e.id === 'book'
        ? (f0(...lc(e), 2.9), f0(e.x, e.z, 1.6))
        : f0(e.x - c * 1.9, e.z - n * 1.9, 3.6);
  }
  const tt = {
    brick: Ic(d),
    stone: Dc(d),
    plank: Za(d, [124, 84, 52]),
    door: Za(d, [112, 48, 34], 4),
    crate: Cc(d),
    tent: Ac(d, [200, 184, 148]),
    stripe: Lc(),
    lattice: Ec(),
    roof: _c(),
  };
  if (Ct) {
    for (const e of ['stone', 'door', 'tent', 'stripe', 'roof']) tt[e] = _t(Ct[e]);
    (tt.stone.repeat.set(0.75, 0.75),
      tt.tent.repeat.set(0.62, 0.68),
      tt.door.repeat.set(0.55, 0.4),
      tt.roof.repeat.set(1.26, 0.87));
  }
  l != null && l.stone && (tt.stone = l.stone);
  const s = {
      vc: ht(16777215, { vertexColors: !0 }),
      brick: ht(16777215, { map: tt.brick }),
      stone: ht(Ct ? new vt(1.42, 1.44, 1.48) : 16777215, { map: tt.stone }),
      plank: ht(16777215, { map: tt.plank }),
      door: ht(16777215, { map: tt.door }),
      crate: ht(16777215, { map: tt.crate }),
      tent: ht(16777215, { map: tt.tent }),
      stripe: ht(16777215, { map: tt.stripe }),
      lattice: ht(16777215, { map: tt.lattice }),
      roof: ht(16777215, { map: tt.roof }),
      plain: ht(16777215),
      dark: new xo({ color: 920330 }),
    },
    nt = new xo({ color: new vt(3.4, 1.04, 0.19) });
  l && nt.color.setRGB(4.8, 1.55, 0.26);
  const jt = ur(o, s.vc, It);
  mr(tt.brick, Ct == null ? void 0 : Ct.stone);
  const ze = [];
  function no(e, c, n, i, p, h = !1) {
    ze.push({ x: e, y: c, z: n, radius: i, power: p, gate: h });
  }
  function po(e, c, n, i, p) {
    const h = Y(c, [0, n, 0]).premultiply(e),
      v = (x, k, z, R, V, K) =>
        o.add(i0(R, V, K), s.vc, { parent: h, pos: [x, k, z], color: S.woodDark, outline: !1, cast: !1 });
    (v(0, 0, 0, i + 0.16, p + 0.16, 0.14),
      o.add(new At(i, p), nt, { parent: h, pos: [0, 0, 0.08], outline: !1, cast: !1 }));
    for (const x of [-1, 1]) v((x * i) / 6, 0, 0.102, 0.045, p, 0.04);
    v(0, 0, 0.102, i, 0.048, 0.04);
    const D = new Zt(0, 0, 0.2).applyMatrix4(h);
    no(D.x, D.y, D.z, 2.2, 0.63);
  }
  yield;
  const Co = typeof navigator < 'u' && navigator.deviceMemory && navigator.deviceMemory <= 2 ? 1024 : 2048,
    ne = Math.max(2048, Math.min(4096, +r.groundPx || 2048)),
    Se = { low: Co, full: 2048, fine: ne },
    B = g,
    Z = {},
    a0 = (e) => (e === 'low' ? 'low' : e === 'high' && ne > 2048 ? 'fine' : 'full'),
    p0 = ne >= 4096 && b === 'high' ? 1536 : b === 'low' ? 768 : 1024,
    n0 = Ft(p0, p0);
  (l != null && l.paintCourt && l.paintCourt(n0, Go), (Z[a0(b)] = yield* Ha(d, de, Se[a0(b)], n0)));
  let x0 = !1;
  function Q(e) {
    return Re(w0(e));
  }
  function* w0(e) {
    const c = a0(e);
    let n = Z[c];
    if (!n) {
      const i = Z.fine || Z.full;
      if (c === 'low' && i) {
        const p = Ft(Co, Co);
        (p.getContext('2d').drawImage(i.image, 0, 0, Co, Co), (n = _t(p, !1)), (n.anisotropy = 4));
      } else {
        const p = It(910);
        for (let h = 0; h < B; h++) p();
        n = yield* Ha(p, de, Se[c], null);
      }
      Z[c] = n;
    }
    return (c === 'low' && !x0 && M0 && (Oc(n.image, j, de), (n.needsUpdate = !0), (x0 = !0)), n);
  }
  let M0 = !1;
  const b0 = new xt(new At(de, de), ht(16777215, { map: Z[a0(b)] }));
  if (((b0.material.defines.FIN_PAVING = 1), r.cinderPhone, a)) {
    const e = Jn(s.vc);
    e.defines.WINTER_PLAIN = e.defines.WINTER_INK = 1;
  }
  if (
    ((b0.rotation.x = -Math.PI / 2),
    (b0.receiveShadow = !0),
    (b0.name = 'ground'),
    (b0.renderOrder = 0.5),
    f.add(b0),
    n0)
  ) {
    const c = _t(n0, !1);
    (c.repeat.setScalar((2 * 7.39) / Go), c.offset.setScalar(0.5 - 7.39 / Go));
    const n = new xt(
      new io(7.39, 128),
      ht(16777215, { map: c, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    );
    ((n.name = 'pass-compass'),
      (n.material.defines.FIN_PAVING = 1),
      (n.rotation.x = -Math.PI / 2),
      n.position.set(qt[0], 0.002, qt[1]),
      (n.renderOrder = 0.45),
      (n.receiveShadow = !0),
      f.add(n));
  }
  const g0 = new xt(new At(700, 700), ht(12897232));
  ((g0.material.defines.FIN_PAVING = 1),
    (g0.renderOrder = 0.6),
    (g0.rotation.x = -Math.PI / 2),
    (g0.position.y = -0.25),
    f.add(g0));
  const y0 = b0.material,
    T0 = g0.material,
    L0 = r.renderer && !l ? new Nc(r.renderer, t) : null,
    B0 = L0 && L0.surface(null),
    pt = L0 && L0.surface(null, T0.color);
  let q0 = !!r.direct,
    ft = !1;
  function gt() {
    ((ft = !!L0 && q0 && b === 'low' && L0.light()),
      ft
        ? (B0.setSource(Q('low')), (b0.material = B0.material), (g0.material = pt.material), L0.bake())
        : ((b0.material = y0), (g0.material = T0), (y0.map = Q(b))));
  }
  yield;
  const oo = 5.88,
    ro = 4,
    ao = [];
  {
    for (const [e, c] of [
      [-84, -7.5],
      [7.5, 84],
    ]) {
      const n = c - e,
        i = (e + c) / 2;
      (o.add(i0(n, oo, ro, 3), s.brick, { pos: [i, oo / 2, Mt], outline: G0 }),
        o.add(i0(n, 1, ro + 0.5, 3), s.stone, { pos: [i, 0.5, Mt] }),
        o.add(i0(n, 0.12, ro - 0.2, 2), s.stone, { pos: [i, 5.94, Mt], outline: !1 }),
        o.add(i0(n, 0.55, 0.4, 3), s.brick, { pos: [i, 6.27, Mt - 1.8] }),
        o.add(i0(n, 0.7, 0.36, 3), s.brick, { pos: [i, 6.35, Mt + 1.82] }),
        o.add(i0(n, 0.12, 0.5, 2), s.vc, { pos: [i, 6.76, Mt + 1.82], color: S.snow, outline: !1 }));
      for (let p = e + 0.9; p < c; p += 1.8)
        Math.abs(Math.abs(p) - 40) < 4.2 ||
          Ut.some((h) => h.id !== 'main' && Math.abs(p - h.x) < 4.7) ||
          ao.push({ p: [p, 6.95, Mt - 1.8], s: [0.95, 0.85, 0.42] });
    }
    E0(-84, 84, Mt - 2.25, Mt + 2.25);
    for (const e of [-40, 40]) {
      (o.add(i0(7.4, 8.6, 7.4, 3), s.brick, { pos: [e, 4.3, Mt], outline: G0 }),
        o.add(i0(8, 1.1, 8, 3), s.stone, { pos: [e, 0.55, Mt] }),
        o.add(i0(7.9, 0.35, 7.9, 3), s.stone, { pos: [e, 8.6, Mt] }),
        o.add(i0(0.35, 1.1, 0.1), s.dark, { pos: [e - 1.6, 5.4, Mt + 3.71], outline: !1 }),
        o.add(i0(0.35, 1.1, 0.1), s.dark, { pos: [e + 1.6, 5.4, Mt + 3.71], outline: !1 }));
      for (let n = 0; n < 5; n++) {
        const i = -3.2 + n * 1.6;
        (ao.push(
          { p: [e + i, 9.2, Mt + 3.6], s: [0.8, 0.85, 0.42] },
          { p: [e + i, 9.2, Mt - 3.6], s: [0.8, 0.85, 0.42] },
        ),
          n > 0 &&
            n < 4 &&
            ao.push(
              { p: [e + 3.6, 9.2, Mt + i], s: [0.42, 0.85, 0.8] },
              { p: [e - 3.6, 9.2, Mt + i], s: [0.42, 0.85, 0.8] },
            ));
      }
      for (const [n, i] of [
        [-1.6, -1.6],
        [1.6, -1.6],
        [-1.6, 1.6],
        [1.6, 1.6],
      ])
        o.add(z0(0.13, 0.15, 6), s.vc, { pos: [e + n, 9.85, Mt + i], scale: [1, 2.1, 1], color: S.red });
      const c = mo(5.2, 5.2, 1.6, 0.55, 0.22, 1.6);
      o.add(c.geo, s.roof, {
        pos: [e, 10.9, Mt],
        outline: G0,
        lo: () => mo(5.2, 5.2, 1.6, 0.55, 0.22, 1.6, 6, 3).geo,
      });
      for (const n of c.corners)
        o.add(new Z0(0.09, 0.4, 5), s.vc, {
          pos: [e + n[0], 10.9 + n[1] + 0.12, Mt + n[2]],
          rot: [Math.sign(n[2]) * 0.6, 0, -Math.sign(n[0]) * 0.6],
          color: S.gold,
        });
      (o.add(new R0(0.22, 8, 6), s.vc, { pos: [e, 12.6, Mt], color: S.gold }),
        E0(e - 4, e + 4, Mt - 4, Mt + 4));
    }
  }
  yield;
  const Q0 = Mt,
    Y0 = Q0 + 3.5,
    Rt = 9.03,
    Xt = [],
    Pe = [],
    $o = 17;
  {
    {
      const e = i0(16, 9, 7, 4),
        c = e.groups[4],
        n = Array.from(e.index.array);
      (e.setIndex(n.filter((v, D) => D < c.start || D >= c.start + c.count)),
        o.add(e, s.stone, { pos: [0, 4.5, Q0], outline: G0 }));
      const i = new Qt([new Ot(-8, 0), new Ot(8, 0), new Ot(8, 9), new Ot(-8, 9)]),
        p = new ba();
      (p.moveTo(-2.5, 0),
        p.lineTo(-2.5, 3.5),
        p.absarc(0, 3.5, 2.5, Math.PI, 0, !0),
        p.lineTo(2.5, 0),
        p.lineTo(-2.5, 0),
        i.holes.push(p));
      const h = new yo(i, 20);
      (go(h, 0.25), o.add(h, s.stone, { pos: [0, 0, Q0 + 3.5], outline: !1 }));
    }
    for (const e of [-1, 1])
      (o.add(i0(5.8, 1, 7.6, 4), s.stone, { pos: [e * 5.4, 0.5, Q0] }),
        jt.wall(e * 5.68, 1, Y0 + 0.12, 5),
        jt.wall(e * 5.68, 0.13, Y0 + 0.55, 5));
    (jt.wall(0, 9.07, Y0 + 0.17, 16.7),
      o.add(i0(16.7, 0.36, 7.7, 4), s.vc, { pos: [0, 8.85, Q0], color: S.stoneDark }),
      E0(-8.3, 8.3, Q0 - 3.8, Math.min(Q0 + 3.8, Io.minZ - ve - 0.05)));
    for (let e = 0; e < 10; e++) {
      const c = -7.2 + e * 1.6;
      ao.push(
        { p: [c, Rt + 0.45, Y0 - 0.25], s: [0.85, 0.9, 0.4] },
        { p: [c, Rt + 0.45, Q0 - 3.25], s: [0.85, 0.9, 0.4] },
      );
    }
    {
      const e = new Qt();
      (e.moveTo(-3.2, 0),
        e.lineTo(-3.2, 3.5),
        e.absarc(0, 3.5, 3.2, Math.PI, 0, !0),
        e.lineTo(3.2, 0),
        e.lineTo(2.5, 0),
        e.lineTo(2.5, 3.5),
        e.absarc(0, 3.5, 2.5, 0, Math.PI, !1),
        e.lineTo(-2.5, 0),
        e.lineTo(-3.2, 0));
      const c = new Ee(e, { depth: 0.6, bevelEnabled: !1, curveSegments: 20 });
      (go(c, 0.25), o.add(c, s.stone, { pos: [0, 0, Y0], outline: G0 }));
      for (let n = 0; n <= 14; n++) {
        const i = (n * Math.PI) / 14;
        o.add(i0(0.69, 0.046, 0.025), s.vc, {
          pos: [2.85 * Math.cos(i), 3.5 + 2.85 * Math.sin(i), Y0 + 0.61],
          rot: [0, 0, i],
          color: S.stoneDark,
          outline: !1,
          cast: !1,
        });
      }
      for (const n of [-2.85, 2.85])
        for (const i of [0.88, 1.75, 2.62])
          o.add(i0(0.69, 0.052, 0.025), s.vc, {
            pos: [n, i, Y0 + 0.61],
            color: S.stoneDark,
            outline: !1,
            cast: !1,
          });
      (o.add(i0(0.8, 1, 0.75), s.vc, { pos: [0, 6.45, Y0 + 0.36], color: S.stoneLight }),
        o.add(i0(7, 0.3, 1.2), s.vc, { pos: [0, 0.15, Y0 + 0.6], color: S.stoneDark, outline: !1 }));
      {
        for (let n = -4; n <= 4; n++)
          o.add(i0(0.75, 0.17, 1.04), s.vc, {
            pos: [n * 0.77, 0.301, Y0 + 0.64],
            color: n % 2 ? 9474462 : 8881817,
            outline: !1,
          });
        for (const n of [-1, 1])
          for (let i = 0; i < 8; i++) {
            const p = (3.63 + 0.4 * i) * n,
              h = Y0 + 0.22 + 0.46 * Math.cos(2 * i) ** 2;
            o.add(i0(0.32 + 0.21 * Math.sin(i) ** 2, 0.21 + (i % 3) * 0.095, 0.42), s.vc, {
              pos: [p, 0.14, h],
              rot: [0.12 * i, 0.35 * i, 0.14],
              color: i % 2 ? 7827830 : 10062990,
              outline: !1,
            });
          }
      }
    }
    {
      const e = new Qt();
      (e.moveTo(-2.5, 0),
        e.lineTo(-0.03, 0),
        e.lineTo(-0.03, 5.98),
        e.absarc(0, 3.5, 2.5, Math.PI / 2 + 0.012, Math.PI, !1),
        e.lineTo(-2.5, 0));
      const c = new Qt();
      (c.moveTo(0.03, 0),
        c.lineTo(2.5, 0),
        c.lineTo(2.5, 3.5),
        c.absarc(0, 3.5, 2.5, 0, Math.PI / 2 - 0.012, !1),
        c.lineTo(0.03, 0));
      {
        for (const x of [-1, 1])
          o.add(new At(3.2, 3.5), s.vc, {
            pos: [x * 2.5, 1.75, Y0 - 3.2 / 2],
            rot: [0, (-x * Math.PI) / 2, 0],
            color: 5920078,
            outline: !1,
            cast: !1,
          });
        const h = new $0(2.5, 2.5, 3.2, 16, 1, !0, -Math.PI / 2, Math.PI).toNonIndexed();
        Ga(h);
        const v = h.attributes.normal.array;
        for (let x = 0; x < v.length; x++) v[x] = -v[x];
        (o.add(h, s.vc, {
          pos: [0, 3.5, Y0 - 3.2 / 2],
          rot: [-Math.PI / 2, 0, 0],
          color: 4867648,
          outline: !1,
          cast: !1,
        }),
          o.add(new At(5, 3.2), s.vc, {
            pos: [0, 0.02, Y0 - 3.2 / 2],
            rot: [-Math.PI / 2, 0, 0],
            color: 5130563,
            outline: !1,
            cast: !1,
          }));
        const D = new Qt();
        (ja(D, 2.5, 3.5), o.add(new yo(D, 16), s.dark, { pos: [0, 0, Y0 - 3.2], outline: !1, cast: !1 }));
      }
      const n = new R0(0.085, 6, 4);
      [e, c].forEach((i, p) => {
        const h = p === 0 ? -1 : 1,
          v = h * 2.5,
          D = Y0 + 0.175,
          x = new Ee(i, { depth: 0.25, bevelEnabled: !1, curveSegments: 16 });
        (go(x, 0.45), x.translate(-v, 0, -0.125));
        const k = new Kt();
        ((k.name = p === 0 ? 'gateLeafL' : 'gateLeafR'), k.position.set(v, 0, D));
        const z = Vo(x, s.door, {});
        k.add(z);
        const R = [];
        for (const S0 of [0.7, 1.5, 2.3, 3.1, 3.9, 4.7, 5.4])
          for (const q of [0.42, 0.98, 1.54, 2.1]) {
            const M = S0 - 3.5;
            (M > 0 && q * q + M * M > 2.15 * 2.15) ||
              R.push({ g: n, m: Y([h * q - v, S0, 0.145]), c: S0 < 1.6 ? 8744006 : 13014864 });
          }
        for (const S0 of [1.1, 3.3])
          R.push({ g: i0(2.3, 0.2, 0.06), m: Y([h * 1.3 - v, S0, 0.135]), c: S.iron });
        const V = new Gt(0.2, 0.045, 6, 12);
        (Da(R, Y, h * 0.42 - v, 2.83, 1), R.push({ g: V, m: Y([h * 0.42 - v, 2.57, 0.28]), c: 14988641 }));
        const K = new xt(bt(R), s.vc);
        T(K, () => bt(R.map((S0) => (S0.g === n ? { ...S0, g: new R0(0.085, 4, 2) } : S0))));
        const r0 = new xt(bt([{ g: V, m: Y([h * 0.42 - v, 2.57, 0.28]) }]), $t);
        ((r0.userData.isOutline = !0), K.add(r0));
        const F0 = m == null ? void 0 : m.door(k, i, v);
        (F0 || k.add(K),
          f.add(k),
          Xt.push({ grp: k, sx: h, hingeX: v, zc: D, shape: i, plank: z, guardian: F0 }));
      });
    }
    {
      o.add(i0(4.7, 1.75, 0.18), s.vc, { pos: [0, 7.7, Y0 + 0.1], color: S.gold, outline: G0 });
      const e = Ln(512, 180, '#1f2e58', '#d8ae4a', '#ecc764', '臨渝關', `bold 118px ${zo}`, {
        bw: 10,
        inner: 'rgba(216,174,74,0.6)',
        dy: 6,
      });
      o.add(new At(4.3, 1.5), ht(16777215, { map: e }), { pos: [0, 7.7, Y0 + 0.2], outline: !1, cast: !1 });
    }
    {
      const e = Xa(),
        c = new xo({ map: e, color: new vt(3.2, 0.68, 0.095) });
      for (const n of [-1, 1]) {
        const i = n * 4.5;
        o.add(i0(0.22, 0.22, 1.25), s.vc, { pos: [i, 6.55, Y0 + 0.6], color: S.woodDark });
        const p = new Kt();
        p.position.set(i, 6.5, Y0 + 1.1);
        const h = Vo(new R0(0.62, 16, 12), c, { pos: [0, -1.35, 0], scale: [1, 1.12, 1], cast: !1 });
        (p.add(h),
          p.add(Vo(new $0(0.34, 0.38, 0.16, 12), ht(S.goldDark), { pos: [0, -0.62, 0], cast: !1 })),
          p.add(Vo(new $0(0.38, 0.34, 0.16, 12), ht(S.goldDark), { pos: [0, -2.08, 0], cast: !1 })),
          p.add(Vo(new $0(0.02, 0.02, 0.6, 4), ht(S.iron), { pos: [0, -0.28, 0], outline: !1, cast: !1 })),
          p.add(
            Vo(new Z0(0.12, 0.55, 6), ht(S.red), {
              pos: [0, -2.4, 0],
              rot: [Math.PI, 0, 0],
              outline: !1,
              cast: !1,
            }),
          ),
          f.add(p));
        const v = p.children.slice();
        let D = null,
          x = [];
        o0.push((R) => {
          const V = R !== 'high';
          if (V && !D) {
            const K = new xt(new R0(0.62, 10, 7), c);
            (K.position.set(0, -1.35, 0), K.scale.set(1, 1.12, 1));
            const r0 = new xt(
              bt([
                { g: new $0(0.34, 0.38, 0.16, 8), m: Y([0, -0.62, 0]), c: S.goldDark },
                { g: new $0(0.38, 0.34, 0.16, 8), m: Y([0, -2.08, 0]), c: S.goldDark },
                { g: new $0(0.02, 0.02, 0.6, 3, 1, !0), m: Y([0, -0.28, 0]), c: S.iron },
                { g: new Z0(0.12, 0.55, 5), m: Y([0, -2.4, 0], [Math.PI, 0, 0]), c: S.red },
              ]),
              s.vc,
            );
            D = [K, r0];
            for (const F0 of D) {
              F0.castShadow = !1;
              const S0 = new xt(F0.geometry, $t);
              ((S0.userData.isOutline = !0),
                F0.add(S0),
                x.push(S0),
                p.add(F0),
                C.set(F0.geometry, () => b !== 'high'));
            }
          }
          for (const K of v) K.visible = !V;
          if (D) for (const K of D) K.visible = V;
          for (const K of x) K.visible = R === 'mid';
        });
        for (const R of v) R.traverse((V) => C.set(V.geometry, () => b === 'high'));
        (it.push({ o: p, ph: n * 1.7 }), no(i, 5.15, Y0 + 1.1, 4.25, 0.94, !0));
        const k = new Pn(16750926, $o, 16, 2);
        (k.position.set(i, 4.9, Y0 + 1.9), f.add(k));
        const z = { light: k, base: $o, ph: n * 3, amt: 0.06 };
        (J0.push(z), Pe.push({ grp: p, fl: z }));
      }
    }
    {
      const e = Rt;
      o.add(i0(13.2, 0.5, 5.4, 3), s.stone, { pos: [0, e + 0.25, Q0], outline: G0 });
      const c = e + 0.5,
        n = 3;
      for (const R of [-5.7, -3.42, -1.14, 1.14, 3.42, 5.7])
        for (const V of [-2.2, 2.2])
          o.add(z0(0.2, 0.24, 8), s.vc, { pos: [R, c + n / 2, Q0 + V], scale: [1, n, 1], color: S.red });
      for (const R of [-0.75, 0.75])
        for (const V of [-5.7, 5.7])
          o.add(z0(0.2, 0.24, 8), s.vc, { pos: [V, c + n / 2, Q0 + R], scale: [1, n, 1], color: S.red });
      o.add(i0(11.2, n, 4), s.vc, { pos: [0, c + n / 2, Q0], color: S.cream, outline: G0 });
      for (const R of [-4.56, -2.28, 2.28, 4.56])
        o.add(new At(1.75, 1.6), s.lattice, { pos: [R, c + 1.65, Q0 + 2.02], outline: !1 });
      (o.add(new At(1.8, 2.5), s.lattice, { pos: [0, c + 1.25, Q0 + 2.02], outline: !1 }),
        o.add(i0(12, 0.36, 4.75), s.vc, { pos: [0, c + n - 0.1, Q0], color: S.red }),
        o.add(i0(12.6, 0.42, 5.3), s.vc, { pos: [0, c + n + 0.3, Q0], color: S.bracket }),
        o.add(i0(12.7, 0.08, 5.4), s.vc, { pos: [0, c + n + 0.1, Q0], color: S.gold, outline: !1 }));
      const i = c + n + 0.5,
        p = mo(15.4, 8, 2.3, 0.95, 0.32);
      o.add(p.geo, s.roof, {
        pos: [0, i, Q0],
        outline: G0,
        lo: () => mo(15.4, 8, 2.3, 0.95, 0.32, 2, 8, 4).geo,
      });
      const h = i + 0.2,
        v = 3.1;
      o.add(i0(8.6, v, 3.4), s.vc, { pos: [0, h + v / 2, Q0], color: S.cream, outline: G0 });
      for (const R of [-4.35, -1.45, 1.45, 4.35])
        for (const V of [-1.75, 1.75])
          o.add(z0(0.17, 0.2, 8), s.vc, {
            pos: [R, h + v / 2 + 0.25, Q0 + V],
            scale: [1, v - 0.5, 1],
            color: S.red,
          });
      for (const R of [-2.9, 0, 2.9])
        o.add(new At(1.9, 1.35), s.lattice, { pos: [R, h + 1.9, Q0 + 1.72], outline: !1 });
      (o.add(i0(9.2, 0.32, 3.85), s.vc, { pos: [0, h + v - 0.05, Q0], color: S.red }),
        o.add(i0(9.8, 0.4, 4.4), s.vc, { pos: [0, h + v + 0.3, Q0], color: S.bracket }));
      const D = h + v + 0.5,
        x = mo(12.6, 6.8, 3, 1.05, 0.32);
      o.add(x.geo, s.roof, {
        pos: [0, D, Q0],
        outline: G0,
        lo: () => mo(12.6, 6.8, 3, 1.05, 0.32, 2, 8, 4).geo,
      });
      for (const [R, V] of [
        [p, i],
        [x, D],
      ]) {
        for (const K of R.corners) {
          const r0 = Math.sign(K[0]),
            F0 = Math.sign(K[2]);
          (bo.set(r0 * 0.8, 1, F0 * 0.8).normalize(), Ro.setFromUnitVectors(Oe, bo));
          const S0 = new ge().compose(
            new Zt(K[0] + r0 * 0.15, V + K[1] + 0.2, Q0 + K[2] + F0 * 0.15),
            Ro,
            new Zt(1, 1, 1),
          );
          o.add(new Z0(0.13, 0.75, 6), s.vc, { matrix: S0, color: S.gold });
        }
        for (const K of R.hips)
          for (let r0 = 0; r0 < K.length - 1; r0++) {
            const F0 = [K[r0][0], V + K[r0][1] + 0.1, Q0 + K[r0][2]],
              S0 = [K[r0 + 1][0], V + K[r0 + 1][1] + 0.1, Q0 + K[r0 + 1][2]];
            o.add(z0(0.12, 0.12, 6), s.vc, { matrix: U0(F0, S0), color: S.tealDark });
          }
      }
      o.add(i0(p.hr * 2 + 0.4, 0.4, 0.4), s.vc, { pos: [0, i + p.H + 0.1, Q0], color: S.tealDark });
      const k = D + x.H;
      (o.add(i0(x.hr * 2 + 0.6, 0.55, 0.45), s.vc, {
        pos: [0, k + 0.15, Q0],
        color: S.tealDark,
        outline: G0,
      }),
        o.add(i0(x.hr * 2 + 0.6, 0.08, 0.5), s.vc, { pos: [0, k + 0.44, Q0], color: S.gold, outline: !1 }));
      for (const R of [-1, 1]) {
        const V = R * (x.hr + 0.25);
        (o.add(new Gt(0.42, 0.14, 6, 10, Math.PI * 1.25), s.vc, {
          pos: [V, k + 0.75, Q0],
          rot: [0, 0, R > 0 ? -0.2 : Math.PI * 0.95],
          color: S.gold,
          outline: G0,
        }),
          o.add(i0(0.4, 0.6, 0.5), s.vc, { pos: [V, k + 0.45, Q0], color: S.tealDark }));
      }
      (o.add(new R0(0.32, 10, 8), s.vc, { pos: [0, k + 0.75, Q0], color: S.gold, outline: G0 }),
        o.add(new Z0(0.16, 0.5, 6), s.vc, { pos: [0, k + 1.2, Q0], color: S.gold }));
      const z = Ln(256, 96, '#1f2e58', '#d8ae4a', '#ecc764', '鎮北樓', `bold 60px ${zo}`, { bw: 8, dy: 3 });
      (o.add(i0(2.4, 0.95, 0.12), s.vc, { pos: [0, h + 2.65, Q0 + 1.76], color: S.gold }),
        o.add(new At(2.2, 0.8), ht(16777215, { map: z }), {
          pos: [0, h + 2.65, Q0 + 1.83],
          outline: !1,
          cast: !1,
        }));
    }
    {
      const e = lo('#b3262a', '#e0b048', '#f0c860', '關', !0),
        c = lo('#b3262a', '#e0b048', '#f0c860', '關', !1);
      for (const n of [-1, 1]) {
        const i = n * 10.7,
          p = -35.15;
        (o.add(i0(0.9, 0.6, 0.9, 2), s.stone, { pos: [i, 0.3, p] }),
          o.add(z0(0.13, 0.16, 8), s.vc, { pos: [i, 6.4, p], scale: [1, 12.2, 1], color: S.woodDark }),
          o.add(new Z0(0.2, 0.7, 6), s.vc, { pos: [i, 12.85, p], color: S.gold }),
          o.add(new R0(0.2, 8, 6), s.vc, { pos: [i, 12.45, p], color: S.gold }),
          o.add(z0(0.06, 0.06, 6), s.vc, {
            matrix: U0([i, 11.8, p], [i + n * 2.5, 11.8, p]),
            color: S.woodDark,
          }));
        const h = Wo(
          n > 0 ? e : c,
          2.2,
          5,
          n,
          [i + n * 0.12, 11.75, p],
          n * 2.1,
          m == null ? void 0 : m.banner(),
        );
        (at.push(h), $(i, p, 0.45));
      }
    }
  }
  function Qn(e, c, n, i, p) {
    const h = new At(e, c, i, p);
    return (
      h.translate((n * e) / 2, -c / 2, 0),
      (h.boundingSphere = new za(new Zt((n * e) / 2, -c / 2, 0), Math.hypot(e, c) / 2 + 0.6)),
      { geo: h, base: Float32Array.from(h.attributes.position.array), nx: i, ny: p }
    );
  }
  function Wo(e, c, n, i, p, h, v) {
    const D = Qn(c, n, i, 10, 18);
    r.cinderPhone && v && (v = v.clone());
    const x = Vo(D.geo, v || ht(16777215, { map: e, side: va, alphaTest: 0.5 }), { outline: !1, pos: p });
    f.add(x);
    const k = {
      geo: D.geo,
      base: D.base,
      nx: D.nx,
      ny: D.ny,
      W: c,
      H: n,
      seed: h,
      mesh: x,
      sign: i,
      x: p[0],
      z: p[2],
      cloth: { high: D },
    };
    return (
      C.set(D.geo, () => k.geo === D.geo),
      ((a && !v) || r.cinderPhone) && ((k.wave = ir(k)), k.wave(0, 0)),
      N0.push(k),
      x
    );
  }
  const Kn = { high: [10, 18], mid: [6, 12], low: [4, 8] };
  (o0.push((e) => {
    for (const c of N0) {
      let n = c.cloth[e];
      (n ||
        ((n = c.cloth[e] = Qn(c.W, c.H, c.sign, Kn[e][0], Kn[e][1])), C.set(n.geo, () => c.geo === n.geo)),
        (c.geo = n.geo),
        (c.base = n.base),
        (c.nx = n.nx),
        (c.ny = n.ny),
        (c.mesh.geometry = n.geo),
        (c.waved = !1));
    }
  }),
    yield);
  const us = new pe(
      [
        [0, 0],
        [0.5, 0.12],
        [0.6, 0.38],
        [0.48, 0.75],
        [0.24, 1.15],
        [0, 1.5],
      ].map(([e, c]) => new Ot(e, c)),
      7,
    ),
    Yn = (e) => new xo({ color: e, transparent: !0, blending: ya, depthWrite: !1 }),
    Te = {
      outer: Yn(new vt(0.75, 0.2, 0.03)),
      mid: Yn(new vt(1, 0.42, 0.06)),
      core: new xo({ color: new vt(2.4, 1.45, 0.45) }),
    };
  if (K0) for (const e of Object.values(Te)) Jr(e, K0);
  const Bo = [[], [], []];
  function Ie(e, c, n, i, p, h, v, D = null, x = null, k = null) {
    const z = { x: c, y: n, z: i, sx: p, ph: h, spin: v, grp: D, flare: x, tint: k };
    return (Bo[e].push(z), z);
  }
  function ae(e, c, n, i, p = null, h = null, v = d) {
    [
      [1, 0],
      [0.72, 1],
      [0.42, 2],
    ].forEach(([D, x]) => Ie(x, e, c, n, D * i, v() * 10, 0.6 + v(), p, null, h ? h[x] : null));
  }
  const ms = {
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
  };
  function De(e, c, n, i = 0, p = 0) {
    const h = Y([e, c, n], [p, i, 0]);
    for (let v = 0; v < 9; v++) {
      const D = (v / 9) * Math.PI * 2,
        x = v === 0 ? 0 : 0.09,
        k = Math.cos(D) * x,
        z = Math.sin(D) * x;
      (o.add(z0(0.026, 0.026, 3), s.vc, {
        parent: h,
        matrix: U0([k * 1.6, 0, z * 1.6], [k * 2.8, 1.15, z * 2.8]),
        color: S.woodLight,
        outline: !1,
        cast: !1,
        min: 'mid',
      }),
        o.add(i0(0.12, 0.22, 0.02), s.vc, {
          parent: h,
          pos: [k * 2.8, 1.08, z * 2.8],
          rot: [0, D, 0],
          color: v % 3 ? 15130832 : S.red,
          outline: !1,
          cast: !1,
          min: 'mid',
        }));
    }
    o.add(z0(0.13, 0.13, 8), s.vc, {
      parent: h,
      pos: [0, 0.45, 0],
      scale: [1, 0.12, 1],
      color: 7230006,
      outline: !1,
      cast: !1,
      min: 'mid',
    });
  }
  const xs = gs();
  function gs() {
    const e = Y0;
    for (const s0 of [-1, 1]) {
      const k0 = s0 * 7.15,
        I0 = Y0 - 0.95,
        d0 = Rt;
      o.add(z0(0.09, 0.11, 6), s.vc, { pos: [k0, d0 + 0.55, I0], scale: [1, 1.1, 1], color: S.iron });
      for (let X0 = 0; X0 < 3; X0++) {
        const et = (X0 / 3) * Math.PI * 2 + 0.4;
        o.add(z0(0.04, 0.04, 4), s.vc, {
          matrix: U0(
            [k0 + Math.cos(et) * 0.5, d0, I0 + Math.sin(et) * 0.5],
            [k0 + Math.cos(et) * 0.15, d0 + 1, I0 + Math.sin(et) * 0.15],
          ),
          color: S.iron,
          outline: !1,
        });
      }
      const D0 = new $0(0.62, 0.32, 0.5, 10, 1, !0);
      (o.add(D0, s.vc, { pos: [k0, d0 + 1.32, I0], color: 2893862, outline: G0 }),
        o.add(new Gt(0.62, 0.06, 5, 12), s.vc, {
          pos: [k0, d0 + 1.57, I0],
          rot: [Math.PI / 2, 0, 0],
          color: S.goldDark,
          outline: !1,
        }),
        o.add(new io(0.58, 10), nt, {
          pos: [k0, d0 + 1.5, I0],
          rot: [-Math.PI / 2, 0, 0],
          outline: !1,
          cast: !1,
        }),
        ae(k0, d0 + 1.42, I0, 0.95));
    }
    {
      const k0 = Y0 - 1,
        I0 = Rt;
      for (const D0 of [-0.75, 0.75])
        o.add(i0(0.12, 1.2, 0.12), s.vc, { pos: [5.55 + D0, I0 + 0.6, k0], color: S.redDark });
      o.add(i0(1.7, 0.12, 0.14), s.vc, { pos: [5.55, I0 + 0.3, k0], color: S.redDark, outline: !1 });
      const d0 = new $0(0.62, 0.62, 0.9, 16, 1);
      o.add(d0, s.vc, { pos: [5.55, I0 + 1.15, k0], rot: [Math.PI / 2, 0, 0.5], color: S.red, outline: G0 });
      for (const D0 of [-1, 1])
        o.add(new io(0.6, 16), s.vc, {
          pos: [5.55 + D0 * 0.47 * Math.sin(0.5), I0 + 1.15, k0 + D0 * 0.455 * Math.cos(0.5) * 1],
          rot: [0, 0.5 + (D0 < 0 ? Math.PI : 0), 0],
          color: 14864292,
          outline: !1,
          cast: !1,
        });
      for (const D0 of [-1, 1])
        o.add(new Gt(0.63, 0.04, 4, 16), s.vc, {
          pos: [5.55 + D0 * 0.42 * Math.sin(0.5), I0 + 1.15, k0 + D0 * 0.42 * Math.cos(0.5)],
          rot: [0, 0.5, 0],
          color: S.gold,
          outline: !1,
          cast: !1,
        });
      for (const D0 of [-1, 1])
        o.add(z0(0.03, 0.04, 5), s.vc, {
          matrix: U0(
            [5.55 + D0 * 0.2 + 0.55, I0 + 0.05, k0 + 0.55],
            [5.55 + D0 * 0.32 + 0.4, I0 + 0.62, k0 + 0.42],
          ),
          color: S.woodLight,
          outline: !1,
          cast: !1,
          min: 'mid',
        });
    }
    (De(-6.2, Rt, Y0 - 0.85, 0.3), De(-5.75, Rt, Y0 - 1.1, 1.1, 0.12), De(6.65, Rt, Y0 - 1.75, 0.6));
    const c = [[], [], [], [], []],
      n = [],
      i = new Kt();
    ((i.name = 'gateDamage'), f.add(i));
    const p = It(4711),
      h = Ft(256, 320),
      v = h.getContext('2d'),
      D = _t(h, !1),
      x = ht(16777215, {
        map: D,
        transparent: !0,
        depthWrite: !1,
        polygonOffset: !0,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
      k = Xt.map((s0) => {
        const k0 = new yo(s0.shape, 16),
          I0 = k0.attributes.position,
          d0 = k0.attributes.uv;
        for (let X0 = 0; X0 < I0.count; X0++) d0.setXY(X0, (I0.getX(X0) + 2.5) / 5, I0.getY(X0) / 6);
        k0.translate(-s0.hingeX, 0, s0.guardian ? 0.146 : 0.128);
        const D0 = new xt(k0, x);
        return ((D0.castShadow = !1), (D0.visible = !1), s0.grp.add(D0), D0);
      }),
      z = (s0) => ((s0 + 2.5) / 5) * 256,
      R = (s0) => (1 - s0 / 6) * 320;
    function V(s0) {
      if ((v.clearRect(0, 0, 256, 320), s0 <= 0)) return;
      const k0 = It(97),
        I0 = (et, ct, H, U) => {
          const m0 = v.createRadialGradient(z(et), R(ct), 0, z(et), R(ct), H * 51);
          (m0.addColorStop(0, `rgba(18,10,6,${U})`),
            m0.addColorStop(0.55, `rgba(30,16,8,${U * 0.6})`),
            m0.addColorStop(1, 'rgba(30,16,8,0)'),
            (v.fillStyle = m0),
            v.beginPath(),
            v.arc(z(et), R(ct), H * 51, 0, 6.283),
            v.fill());
        },
        d0 = (et, ct, H) => {
          const U = k0() * 3,
            m0 = [];
          for (let v0 = 0; v0 < 9; v0++) {
            const P0 = (v0 / 9) * 6.283,
              H0 = 0.55 + k0() * 0.6;
            m0.push([z(et) + Math.cos(P0 + U) * H * 60 * H0, R(ct) + Math.sin(P0 + U) * H * 34 * H0]);
          }
          ((v.fillStyle = 'rgba(226,186,132,0.95)'),
            v.beginPath(),
            m0.forEach(([v0, P0], H0) => (H0 ? v.lineTo(v0, P0) : v.moveTo(v0, P0))),
            v.closePath(),
            v.fill(),
            (v.fillStyle = 'rgba(40,20,10,0.75)'),
            v.beginPath(),
            v.ellipse(z(et), R(ct), H * 22, H * 9, U, 0, 6.283),
            v.fill());
        },
        D0 = (et, ct, H, U, m0) => {
          ((v.strokeStyle = 'rgba(12,6,4,0.9)'), (v.lineWidth = m0), (v.lineCap = 'round'));
          let v0 = z(et),
            P0 = R(ct),
            H0 = U;
          (v.beginPath(), v.moveTo(v0, P0));
          for (let zt = 0; zt < 7; zt++)
            ((H0 += (k0() - 0.5) * 1.1),
              (v0 += Math.cos(H0) * H * 7),
              (P0 += Math.sin(H0) * H * 7),
              v.lineTo(v0, P0),
              k0() < 0.3 && v.moveTo(v0, P0));
          v.stroke();
        },
        X0 = (et, ct, H, U) => {
          const m0 = [];
          for (let v0 = 0; v0 < 14; v0++) {
            const P0 = (v0 / 14) * 6.283,
              H0 = 0.6 + k0() * 0.5;
            m0.push([
              z(et) + Math.cos(P0) * H * 51 * H0,
              R(ct) + Math.sin(P0) * U * 53 * H0 * (v0 % 2 ? 1.25 : 0.8),
            ]);
          }
          ((v.fillStyle = 'rgba(214,172,120,0.95)'),
            v.beginPath(),
            m0.forEach(([v0, P0], H0) =>
              H0
                ? v.lineTo(v0 * 1 + (v0 - z(et)) * 0.18, P0 + (P0 - R(ct)) * 0.18)
                : v.moveTo(v0 + (v0 - z(et)) * 0.18, P0 + (P0 - R(ct)) * 0.18),
            ),
            v.closePath(),
            v.fill(),
            (v.fillStyle = '#060404'),
            v.beginPath(),
            m0.forEach(([v0, P0], H0) => (H0 ? v.lineTo(v0, P0) : v.moveTo(v0, P0))),
            v.closePath(),
            v.fill());
        };
      (I0(-1.3, 1, 1.6, 0.85), I0(1.5, 2.3, 1.3, 0.75), I0(0.2, 0.3, 1.8, 0.8), I0(-0.9, 3.3, 0.9, 0.6));
      for (const [et, ct] of [
        [-1.7, 2.7],
        [-0.6, 1.9],
        [0.8, 3],
        [1.9, 1.3],
        [-1.1, 4.1],
        [1.2, 4.4],
        [0.4, 1.2],
        [-2, 1.4],
        [1.7, 3.6],
      ])
        d0(et, ct, 0.17 + k0() * 0.08);
      (s0 >= 2 &&
        (D0(-0.5, 2.6, 2.6, 2.2, 3),
        D0(1, 3.6, 2.4, 0.8, 3),
        D0(-1.8, 1.4, 2, -0.6, 2.5),
        D0(1.6, 0.9, 2, -1.9, 2.5),
        X0(1.35, 2, 0.42, 0.32),
        I0(-0.8, 3.2, 1.2, 0.5),
        I0(1, 0.6, 1.4, 0.6)),
        s0 >= 3 &&
          (I0(0, 1.4, 2.4, 0.75),
          I0(-1.5, 3.8, 1.3, 0.6),
          I0(1.4, 4.2, 1.3, 0.55),
          X0(-1.2, 1.3, 0.55, 0.45),
          X0(0.6, 3.4, 0.5, 0.42),
          X0(-0.4, 0.55, 0.45, 0.3),
          D0(-1.6, 4.6, 2.8, 0.4, 3.5),
          D0(1.9, 2.6, 2.8, 2.6, 3.5),
          D0(0.1, 5.2, 2.2, 1.6, 3)),
        (D.needsUpdate = !0));
    }
    const K = bt([
        { g: z0(0.032, 0.032, 4), m: Y([0, 0, 0.5], [Math.PI / 2, 0, 0], [1, 1, 1]), c: S.woodLight },
        { g: i0(0.02, 0.17, 0.3), m: Y([0, 0.07, 0.86]), c: 15262418 },
        { g: i0(0.17, 0.02, 0.3), m: Y([0.07, 0, 0.86]), c: 11680302 },
      ]),
      r0 = (s0, k0) => {
        const I0 = [];
        for (let X0 = 0; X0 < s0; X0++) I0.push(k0(X0));
        const d0 = Ke(K, s.vc, I0, { cast: !1 }),
          D0 = d0.children[0];
        return (
          D0.computeBoundingSphere(),
          (D0.boundingSphere.radius += 1),
          (D0.count = 0),
          { g: d0, im: D0, n: s0 }
        );
      },
      F0 = Xt.map((s0, k0) => {
        const I0 = r0(10, (d0) => {
          const D0 = s0.sx * (0.35 + p() * 1.9) - s0.hingeX,
            X0 = 0.6 + p() * 4.2;
          return { p: [D0, X0, 0.13], r: [(p() - 0.6) * 0.5, (p() - 0.5) * 0.7, 0] };
        });
        return (s0.grp.add(I0.g), I0);
      }),
      S0 = r0(16, () => {
        const s0 = (p() - 0.5) * 12,
          k0 = -33.2 + p() * 5.5;
        return { p: [s0, -0.12, k0], r: [0.75 + p() * 0.45, (p() - 0.5) * 0.8 + Math.PI, 0], s: 1 };
      });
    i.add(S0.g);
    const q = r0(12, () => {
      let s0 = (p() - 0.5) * 14;
      return (
        Math.abs(s0) < 3.4 && (s0 = Math.sign(s0 || 1) * (3.4 + p() * 2)),
        { p: [s0, 1.2 + p() * 6.5, e + 0.02], r: [(p() - 0.6) * 0.5, (p() - 0.5) * 0.6, 0] }
      );
    });
    i.add(q.g);
    const M = (s0) => {
        const k0 = s0 >= 1,
          I0 = Ft(512, 384),
          d0 = I0.getContext('2d'),
          D0 = It(31);
        if (s0 >= 2) {
          const ct = (H, U) => [(H + 8) * 32, (12 - U) * 32];
          for (const [H, U, m0, v0] of [
            [0, 6.4, 3.4, 0.85],
            [-1.2, 8.6, 2.6, 0.7],
            [1.4, 9.4, 2.4, 0.6],
            [0.3, 11.2, 2.2, 0.5],
            [-3.2, 5, 1.8, 0.6],
            [3.3, 4.6, 1.8, 0.6],
          ]) {
            const [P0, H0] = ct(H, U),
              zt = d0.createRadialGradient(P0, H0, 0, P0, H0, m0 * 32);
            (zt.addColorStop(0, `rgba(14,10,8,${v0})`),
              zt.addColorStop(0.6, `rgba(22,16,12,${v0 * 0.6})`),
              zt.addColorStop(1, 'rgba(22,16,12,0)'),
              (d0.fillStyle = zt),
              d0.beginPath(),
              d0.arc(P0, H0, m0 * 32, 0, 6.283),
              d0.fill());
          }
        }
        ((d0.lineCap = 'round'), (d0.lineJoin = 'round'));
        const X0 = (ct, H, U, m0, v0) => {
            ((d0.strokeStyle = 'rgba(30,26,24,0.92)'), (d0.lineWidth = v0), d0.beginPath(), d0.moveTo(ct, H));
            for (let P0 = 0; P0 < m0; P0++)
              ((U += (D0() - 0.5) * 1.1),
                (ct += Math.cos(U) * 15),
                (H += Math.sin(U) * 15),
                d0.lineTo(ct, H),
                D0() < 0.28 &&
                  (d0.stroke(),
                  X0(ct, H, U + (D0() < 0.5 ? -1 : 1) * (0.6 + D0() * 0.6), 3, Math.max(1.5, v0 * 0.6)),
                  (d0.strokeStyle = 'rgba(30,26,24,0.92)'),
                  (d0.lineWidth = v0),
                  d0.beginPath(),
                  d0.moveTo(ct, H)));
            d0.stroke();
          },
          et = (ct, H) => [(ct + 8) * 32, (12 - H) * 32];
        for (const [ct, H, U] of [
          [-2.85, 6, -2.3],
          [2.7, 5.9, -0.8],
          [0.25, 6.85, -1.5],
          [-2.9, 1.6, -1.7],
          [2.95, 2.9, -1.2],
        ])
          X0(...et(ct, H), U, k0 ? 8 : 5, k0 ? 4.5 : 3.5);
        if (k0)
          for (const [ct, H, U] of [
            [-6, 5.2, -0.5],
            [6.4, 7.4, -2.6],
            [-4.6, 8.2, -1.2],
            [4.9, 3.6, 0.3],
            [-5.2, 1.2, -1.4],
            [1.6, 8.2, -0.4],
          ])
            X0(...et(ct, H), U, 9, 4);
        return _t(I0, !1);
      },
      w = new Qt();
    (w.moveTo(-3.2, 0),
      w.lineTo(-3.2, 3.5),
      w.absarc(0, 3.5, 3.2, Math.PI, 0, !0),
      w.lineTo(3.2, 0),
      w.lineTo(2.5, 0),
      w.lineTo(2.5, 3.5),
      w.absarc(0, 3.5, 2.5, 0, Math.PI, !1),
      w.lineTo(-2.5, 0),
      w.lineTo(-3.2, 0));
    const P = new yo(w, 20);
    {
      const s0 = P.attributes.position,
        k0 = P.attributes.uv;
      for (let I0 = 0; I0 < s0.count; I0++) k0.setXY(I0, (s0.getX(I0) + 8) / 16, s0.getY(I0) / 12);
    }
    for (const s0 of [0, 1, 2]) {
      const k0 = ht(16777215, {
          map: M(s0),
          transparent: !0,
          depthWrite: !1,
          polygonOffset: !0,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
        I0 = new Kt(),
        d0 = new xt(new At(16, 12), k0);
      d0.position.set(0, 6, e + 0.01);
      const D0 = new xt(P, k0);
      (D0.position.set(0, 0, e + 0.61), I0.add(d0, D0), i.add(I0), n.push([I0, s0 + 2]));
    }
    const L = new Kt();
    (i.add(L), c[2].push(L));
    {
      const s0 = new xt(i0(0.42, 0.08, 2.1, 1.5), s.door);
      (s0.position.set(2.4, 0.33, e + 1.35),
        s0.rotation.set(0.05, 0.9, 0.18),
        (s0.castShadow = !0),
        s0.add(Object.assign(new xt(s0.geometry, $t), { userData: { isOutline: !0 } })),
        L.add(s0));
      const k0 = [];
      for (let d0 = 0; d0 < 7; d0++) {
        const D0 = (d0 / 7) * Math.PI * 2;
        k0.push({
          g: new Z0(0.035, 0.32 + (d0 % 3) * 0.1, 3),
          m: Y(
            [1.35 + Math.cos(D0) * 0.36, 2 + Math.sin(D0) * 0.3, e + 0.36],
            [Math.PI / 2 - 0.2, 0, D0 - Math.PI / 2],
          ),
          c: 14200954,
        });
      }
      for (let d0 = 0; d0 < 6; d0++)
        k0.push({
          g: i0(0.06, 0.03, 0.3 + p() * 0.4),
          m: Y([1.2 + p() * 2.2, 0.32, e + 0.9 + p() * 1.4], [0, p() * 3, 0]),
          c: d0 % 2 ? 9058854 : 13146730,
        });
      const I0 = new xt(bt(k0), s.vc);
      L.add(I0);
    }
    {
      const s0 = [];
      for (let I0 = 0; I0 < 11; I0++) {
        const d0 = (p() < 0.5 ? -1 : 1) * (2.4 + p() * 2.4),
          D0 = e + 0.7 + p() * 1.8,
          X0 = 0.16 + p() * 0.26;
        s0.push({
          p: [d0, X0 * 0.5 + 0.3 * (Math.abs(d0) < 3.5 ? 1 : 0), D0],
          r: [p() * 3, p() * 3, p() * 3],
          s: [X0 * 1.3, X0, X0 * 1.1],
          c: p() < 0.5 ? S.stone : S.stoneDark,
        });
      }
      const k0 = Ke(new ue(1, 0), s.plain, s0, { outline: $t, cast: !1 });
      (i.add(k0), c[3].push(k0));
    }
    const u = (s0) => {
        const k0 = new Kt();
        i.add(k0);
        for (const [I0, d0, D0, X0] of s0) ae(I0, d0, D0, X0, k0);
        return k0;
      },
      y = u([
        [11.4, 9.7, -35.05, 0.6],
        [12.15, 8.3, -35.1, 0.75],
        [12.55, 10.7, -35.05, 0.5],
        [11.6, 7.1, -35.1, 0.5],
      ]);
    c[2].push(y);
    const E = u([
      [-1.3, 0.3, e + 0.62, 0.85],
      [0.9, 0.3, e + 0.66, 0.6],
      [-0.2, 0.25, e + 0.75, 0.45],
    ]);
    n.push([E, 3]);
    const I = u([
      [-1.4, 2.3, e + 1, 0.95],
      [1.3, 1.6, e + 1.5, 0.8],
      [0.2, 3.4, e + 0.4, 0.7],
      [-2.6, 0.7, e + 1.7, 0.55],
      [2.7, 0.6, e + 1.4, 0.5],
      [-11.6, 8.4, -35.05, 0.7],
      [-12.3, 10.2, -35.05, 0.5],
    ]);
    n.push([I, 4]);
    const G = [
        ['fire', -7.15, Rt + 2, Y0 - 0.95, 0.7, 0],
        ['fire', 7.15, Rt + 2, Y0 - 0.95, 0.7, 0],
        ['smoke', 0.7, 1.8, e + 0.5, 0.6, 1],
        ['fire', 10.8, 8.6, -33.4, 1.1, 2],
        ['smoke', 10.8, 10.8, -33.4, 1.6, 2],
        ['smoke', 1.35, 2.1, e + 0.5, 1, 2],
        ['fire', -0.6, 0.6, e + 0.8, 1.1, 3],
        ['smoke', 0, 3.4, e + 0.9, 2, 3],
        ['smoke', -2.8, 6.6, e + 0.8, 1.3, 3],
        ['fire', -1.3, 2.4, e + 1.1, 1.2, 4, 4],
        ['fire', 1.3, 1.7, e + 1.6, 1, 4, 4],
        ['smoke', 0, 4.2, e + 0.6, 2.6, 4, 4],
        ['smoke', -1.8, 2.2, e + 1.6, 1.8, 4, 4],
        ['fire', -12, 9, -35, 1, 4, 4],
        ['smoke', -12, 11, -35, 1.5, 4, 4],
      ],
      X = G.map(([s0, k0, I0, d0, D0]) => ({
        x: k0,
        y: I0,
        z: d0,
        size: D0,
        kind: s0,
        active: !1,
        gate: Qo,
      })),
      W = {
        0: [
          [0, 0, 0, 0, 0, 0],
          [0, 0, 0, 0, 0, 0],
        ],
        1: [
          [0, 0.015, 0, 0, 0, 0],
          [0, -0.01, 0, 0, 0, 0],
        ],
        2: [
          [0, 0.05, -0.012, 0, 0, 0],
          [0, -0.035, 0.015, 0, 0, 0],
        ],
        3: [
          [0.03, 0.16, -0.06, 0, -0.02, 0],
          [-0.05, -0.3, 0.12, 0, -0.06, 0.02],
        ],
        4: [
          [-0.1, 1.15, -0.12, 0.15, -0.1, -0.2],
          [-1.2, -0.35, 0.18, -0.4, -0.05, -0.55],
        ],
      },
      c0 = (s0) => bt(Qa({ hw: 3.3, h: 4.3, back: 1.9, front: 1.7, lo: s0, seed: 4242, n: s0 ? 20 : 40 })),
      l0 = new xt(c0(!1), s.vc);
    (l0.position.set(0, 0, e), (l0.castShadow = !0), (l0.receiveShadow = !0), (l0.visible = !1));
    const O0 = new xt(l0.geometry, $t);
    ((O0.userData.isOutline = !0),
      l0.add(O0),
      i.add(l0),
      T(l0, () => c0(!0)),
      o0.push((s0) => {
        O0.visible = s0 !== 'low';
      }));
    let _0 = -1,
      W0 = 0,
      j0 = -1;
    const rt = ht(6969938, { map: tt.door }),
      u0 = Xt.map((s0) => ({ rx: 0, ry: 0, rz: 0, x: s0.hingeX, y: 0, z: s0.zc }));
    for (const s0 of Xt) s0.grp.rotation.order = 'YXZ';
    function A0(s0) {
      const k0 = _0;
      ((_0 = s0),
        (j0 = s0 === 4 && k0 >= 0 && k0 < 4 ? 0 : -1),
        j0 === 0 && un.start(0, e + 1.4, 1.6),
        V(s0));
      for (const d0 of k) d0.visible = s0 > 0;
      for (let d0 = 0; d0 < 5; d0++) for (const D0 of c[d0]) D0.visible = s0 >= d0;
      for (const [d0, D0] of n) d0.visible = s0 === D0;
      const I0 = [0, 3, 6, 10, 10][s0];
      (F0.forEach((d0, D0) => {
        d0.im.count = s0 === 4 && D0 === 1 ? 0 : I0;
      }),
        (S0.im.count = [0, 5, 10, 16, 16][s0]),
        (q.im.count = [0, 4, 8, 12, 12][s0]));
      for (const d0 of [...F0, S0, q]) d0.g.visible = d0.im.count > 0;
      (G.forEach((d0, D0) => {
        X[D0].active = d0[6] !== void 0 ? s0 === d0[6] : s0 >= d0[5];
      }),
        Xt.forEach((d0, D0) => {
          const [X0, et, ct, H, U, m0] = W[s0][D0],
            v0 = u0[D0];
          Object.assign(v0, { rx: X0, ry: et, rz: ct, x: d0.hingeX + H, y: U, z: d0.zc + m0 });
        }));
      for (const d0 of Xt)
        ((d0.plank.material = s0 === 4 ? rt : s.door), d0.guardian && (d0.guardian.visible = s0 < 4));
      at.forEach((d0, D0) => {
        const X0 = D0 === 1 ? s0 >= 2 : s0 >= 4,
          et = s0 >= 4 ? 0.26 : 0.42;
        ((d0.scale.y = X0 ? Math.max(0.44, 1 - s0 * 0.137) : 1),
          d0.material.color.setRGB(X0 ? et : 1, X0 ? et * 0.72 : 1, X0 ? et * 0.62 : 1));
      });
      for (const d0 of Pe) ((d0.grp.visible = s0 < 4), (d0.fl.base = s0 < 4 ? $o : 0));
      ((l0.visible = s0 === 4), (l0.scale.y = 1), dt(0));
    }
    const ot = W[3],
      C0 = (s0) => s0 * s0 * (3 - 2 * s0);
    function dt(s0) {
      Xt.forEach((k0, I0) => {
        let d0 = u0[I0];
        if (j0 >= 0) {
          const ct = C0(fo(j0 / 0.4, 0, 1)),
            H = ot[I0],
            U = W[4][I0],
            m0 = H.map((v0, P0) => Dt(v0, U[P0], ct));
          d0 = { rx: m0[0], ry: m0[1], rz: m0[2], x: k0.hingeX + m0[3], y: m0[4], z: k0.zc + m0[5] };
        }
        const D0 = _0 === 4 ? 0 : W0,
          X0 = Math.sin(s0 * 41 + I0 * 1.7) * D0,
          et = Math.sin(s0 * 29 + I0) * D0;
        (k0.grp.rotation.set(d0.rx + et * 0.01, d0.ry + X0 * 0.05 * (I0 ? -1 : 1), d0.rz + et * 0.012),
          k0.grp.position.set(d0.x + et * 0.02, d0.y, d0.z - Math.abs(X0) * 0.06));
      });
    }
    return {
      emitters: X,
      setHealth(s0) {
        const k0 = Ea(s0);
        k0 !== _0 && (A0(k0), oa(Qo, k0));
      },
      hit(s0) {
        _0 < 4 && (W0 = Math.min(1.2, Math.max(W0, fo(+s0 || 0, 0, 1))));
      },
      update(s0, k0) {
        j0 >= 0
          ? ((j0 += s0),
            (l0.scale.y = 0.08 + 0.92 * C0(fo((j0 - 0.1) / 0.55, 0, 1))),
            j0 > 0.8 && ((j0 = -1), (l0.scale.y = 1)),
            dt(k0))
          : W0 > 0.002
            ? ((W0 *= Math.exp(-s0 * 5.5)), dt(k0))
            : W0 !== 0 && ((W0 = 0), dt(k0));
      },
      point: { x: 0, y: 3, z: Y0 + 0.3 },
    };
  }
  yield;
  const un = (() => {
      const e = It(77),
        c = [];
      for (let v = 0; v < 9; v++) {
        const D = (v / 9) * Math.PI * 2 + e();
        c.push({
          g: new Us(1, 1),
          m: Y(
            [Math.cos(D) * (0.9 + e() * 0.9), 0.5 + e() * 1.6, Math.sin(D) * (0.5 + e() * 0.6) + 0.4],
            null,
            0.7 + e() * 0.6,
          ),
        });
      }
      const n = new xo({ color: 12892326, transparent: !0, opacity: 0, depthWrite: !1 }),
        i = new xt(bt(c), n);
      ((i.visible = !1), (i.castShadow = !1), (i.renderOrder = 2), (i.name = 'gateDust'), f.add(i));
      let p = -1,
        h = 1;
      return {
        start(v, D, x) {
          (i.position.set(v, 0, D), (h = x), (p = 0), (i.visible = !0));
        },
        update(v) {
          if (p < 0) return;
          p += v;
          const D = p / 1.7;
          if (D >= 1) {
            ((p = -1), (i.visible = !1));
            return;
          }
          const x = 1 - (1 - D) ** 3;
          (i.scale.set(h * (0.5 + 1.5 * x), h * (0.4 + 1.3 * x), h * (0.5 + 1 * x)),
            (n.opacity = 0.8 * (1 - D) ** 1.6));
        },
      };
    })(),
    ta = {
      lantern: Xa(),
      plaque: (() => {
        const e = Ft(512, 160),
          c = e.getContext('2d');
        return (
          ['西門', '東門'].forEach((n, i) => {
            const p = i * 256;
            ((c.fillStyle = '#1f2e58'),
              c.fillRect(p, 0, 256, 160),
              (c.strokeStyle = '#d8ae4a'),
              (c.lineWidth = 10),
              c.strokeRect(p + 5, 5, 246, 150),
              (c.strokeStyle = 'rgba(216,174,74,0.6)'),
              (c.lineWidth = 3),
              c.strokeRect(p + 18, 18, 220, 124),
              (c.fillStyle = '#ecc764'),
              (c.font = `bold 96px ${zo}`),
              (c.textAlign = 'center'),
              (c.textBaseline = 'middle'),
              c.fillText(n, p + 128, 86));
          }),
          _t(e, !1)
        );
      })(),
    },
    We = {
      plaque: ht(16777215, { map: ta.plaque }),
      lantern: new xo({ map: ta.lantern, color: new vt(3.2, 0.68, 0.095) }),
    },
    ws = [lo('#b3262a', '#e0b048', '#f0c860', '西', !1), lo('#b3262a', '#e0b048', '#f0c860', '東', !0)];
  function Ms(e) {
    const c = Ut[e],
      n = c.x,
      i = Math.sign(n) || 1,
      p = -i,
      h = rc,
      v = 8.4,
      D = 7,
      x = 5.6,
      k = h - x / 2,
      z = 1.8,
      R = 2.6,
      V = 2.6,
      K = ye(i * 40, Mt, nn),
      r0 = (H, U, m0 = {}) => o.add(H, U, { chunk: K, ...m0 }),
      F0 = (H, U) => new Ot(H, U);
    {
      const H = i0(v, D, x, 4),
        U = H.groups[4],
        m0 = Array.from(H.index.array);
      (H.setIndex(m0.filter((zt, Eo) => Eo < U.start || Eo >= U.start + U.count)),
        r0(H, s.stone, { pos: [n, D / 2, k], outline: G0 }));
      const v0 = new Qt([F0(-v / 2, 0), F0(v / 2, 0), F0(v / 2, D), F0(-v / 2, D)]),
        P0 = new ba();
      (P0.moveTo(-z, 0),
        P0.lineTo(-z, R),
        P0.absarc(0, R, z, Math.PI, 0, !0),
        P0.lineTo(z, 0),
        P0.lineTo(-z, 0),
        v0.holes.push(P0));
      const H0 = new yo(v0, 12);
      (go(H0, 0.25), r0(H0, s.stone, { pos: [n, 0, h], outline: !1 }));
    }
    for (const H of [-1, 1])
      r0(i0(2.15, 0.8, x + 0.5, 4), s.stone, { pos: [n + H * (v / 2 + 0.25 - 1.075), 0.4, k] });
    r0(i0(v + 0.3, 0.3, x + 0.3, 4), s.vc, { pos: [n, D + 0.15, k], color: S.stoneDark });
    for (let H = 0; H < 7; H++)
      H !== 3 && ao.push({ p: [n - 3.6 + H * 1.2, D + 0.3 + 0.42, h - 0.3], s: [0.82, 0.84, 0.4] });
    for (const H of [-1, 1])
      for (const U of [-1.4, -2.8, -4.2])
        ao.push({ p: [n + H * (v / 2 - 0.05), D + 0.72, h + U], s: [0.4, 0.84, 0.8] });
    {
      const H = new Qt(),
        U = z + 0.55;
      (H.moveTo(-U, 0),
        H.lineTo(-U, R),
        H.absarc(0, R, U, Math.PI, 0, !0),
        H.lineTo(U, 0),
        H.lineTo(z, 0),
        H.lineTo(z, R),
        H.absarc(0, R, z, 0, Math.PI, !1),
        H.lineTo(-z, 0),
        H.lineTo(-U, 0));
      const m0 = new Ee(H, { depth: 0.4, bevelEnabled: !1, curveSegments: 10 });
      (go(m0, 0.25),
        r0(m0, s.stone, { pos: [n, 0, h], outline: G0 }),
        r0(i0(0.62, 0.8, 0.55), s.vc, { pos: [n, R + z + 0.25, h + 0.27], color: S.stoneLight }),
        r0(i0(2 * z + 0.9, 0.2, 0.8), s.vc, { pos: [n, 0.1, h + 0.4], color: S.stoneDark, outline: !1 }));
    }
    {
      for (const P0 of [-1, 1])
        r0(new At(V, R), s.vc, {
          pos: [n + P0 * z, R / 2, h - V / 2],
          rot: [0, (-P0 * Math.PI) / 2, 0],
          color: 5920078,
          outline: !1,
          cast: !1,
        });
      const U = new $0(z, z, V, 10, 1, !0, -Math.PI / 2, Math.PI).toNonIndexed();
      Ga(U);
      const m0 = U.attributes.normal.array;
      for (let P0 = 0; P0 < m0.length; P0++) m0[P0] = -m0[P0];
      (r0(U, s.vc, {
        pos: [n, R, h - V / 2],
        rot: [-Math.PI / 2, 0, 0],
        color: 4867648,
        outline: !1,
        cast: !1,
      }),
        r0(new At(2 * z, V), s.vc, {
          pos: [n, 0.02, h - V / 2],
          rot: [-Math.PI / 2, 0, 0],
          color: 5130563,
          outline: !1,
          cast: !1,
        }));
      const v0 = new Qt();
      (ja(v0, z, R), r0(new yo(v0, 10), s.dark, { pos: [n, 0, h - V], outline: !1, cast: !1 }));
    }
    {
      const H = R + z + 1.25;
      r0(i0(2.6, 1.05, 0.16), s.vc, { pos: [n, H, h + 0.08], color: S.gold, outline: G0 });
      const U = new At(2.36, 0.84),
        m0 = U.attributes.uv,
        v0 = e < Qo ? 0 : 0.5;
      for (let P0 = 0; P0 < m0.count; P0++) m0.setX(P0, v0 + m0.getX(P0) * 0.5);
      r0(U, We.plaque, { pos: [n, H, h + 0.17], outline: !1, cast: !1 });
    }
    for (const H of [-1, 1]) {
      const U = n + H * 2.95;
      (no(U, 3.95, h + 0.85, 3.6, 0.84),
        r0(i0(0.16, 0.16, 0.95), s.vc, { pos: [U, 5, h + 0.47], color: S.woodDark }),
        r0(z0(0.015, 0.015, 3), s.vc, {
          pos: [U, 4.72, h + 0.85],
          scale: [1, 0.5, 1],
          color: S.iron,
          outline: !1,
          cast: !1,
          min: 'mid',
        }),
        r0(new R0(0.46, 12, 9), We.lantern, {
          pos: [U, 3.95, h + 0.85],
          scale: [1, 1.12, 1],
          outline: !1,
          cast: !1,
        }),
        r0(new $0(0.26, 0.29, 0.13, 10), s.vc, { pos: [U, 4.5, h + 0.85], color: S.goldDark, outline: !1 }),
        r0(new $0(0.29, 0.26, 0.13, 10), s.vc, { pos: [U, 3.4, h + 0.85], color: S.goldDark, outline: !1 }),
        r0(new Z0(0.09, 0.4, 5), s.vc, {
          pos: [U, 3.12, h + 0.85],
          rot: [Math.PI, 0, 0],
          color: S.red,
          outline: !1,
          cast: !1,
          min: 'mid',
        }));
    }
    const S0 = D + 0.3,
      q = k + 0.25,
      M = 2.2;
    {
      for (const v0 of [-2.75, 2.75])
        for (const P0 of [-1.35, 1.35])
          r0(z0(0.15, 0.18, 8), s.vc, { pos: [n + v0, S0 + M / 2, q + P0], scale: [1, M, 1], color: S.red });
      r0(i0(4.6, 1.95, 2.2), s.vc, { pos: [n, S0 + 0.97, q], color: S.cream, outline: G0 });
      for (const v0 of [-1.3, 1.3])
        r0(i0(1, 0.9, 0.06), s.vc, {
          pos: [n + v0, S0 + 1.15, q + 1.11],
          color: S.redDark,
          outline: !1,
          cast: !1,
        });
      (r0(i0(1, 1.55, 0.06), s.dark, { pos: [n, S0 + 0.78, q + 1.11], outline: !1, cast: !1 }),
        r0(i0(6, 0.28, 3.15), s.vc, { pos: [n, S0 + M - 0.1, q], color: S.red }),
        r0(i0(6.4, 0.32, 3.55), s.vc, { pos: [n, S0 + M + 0.18, q], color: S.bracket }),
        r0(i0(6.5, 0.07, 3.65), s.vc, { pos: [n, S0 + M + 0.03, q], color: S.gold, outline: !1 }));
      const H = S0 + M + 0.34,
        U = mo(7, 4.6, 1.7, 0.8, 0.26, 2, 10, 5);
      r0(U.geo, s.roof, { pos: [n, H, q], outline: G0, lo: () => mo(7, 4.6, 1.7, 0.8, 0.26, 2, 5, 2).geo });
      for (const v0 of U.corners) {
        const P0 = Math.sign(v0[0]),
          H0 = Math.sign(v0[2]);
        (bo.set(P0 * 0.8, 1, H0 * 0.8).normalize(), Ro.setFromUnitVectors(Oe, bo));
        const zt = new ge().compose(
          new Zt(n + v0[0] + P0 * 0.12, H + v0[1] + 0.16, q + v0[2] + H0 * 0.12),
          Ro,
          new Zt(1, 1, 1),
        );
        r0(new Z0(0.1, 0.55, 5), s.vc, { matrix: zt, color: S.gold });
      }
      for (const v0 of U.hips)
        for (const [P0, H0] of [
          [0, 2],
          [2, 4],
        ])
          r0(z0(0.1, 0.1, 5), s.vc, {
            matrix: U0(
              [n + v0[P0][0], H + v0[P0][1] + 0.08, q + v0[P0][2]],
              [n + v0[H0][0], H + v0[H0][1] + 0.08, q + v0[H0][2]],
            ),
            color: S.tealDark,
            min: 'mid',
          });
      const m0 = H + U.H;
      r0(i0(U.hr * 2 + 0.5, 0.36, 0.36), s.vc, { pos: [n, m0 + 0.1, q], color: S.tealDark, outline: G0 });
      for (const v0 of [-1, 1])
        r0(new Gt(0.3, 0.1, 5, 8, Math.PI * 1.25), s.vc, {
          pos: [n + v0 * (U.hr + 0.2), m0 + 0.48, q],
          rot: [0, 0, v0 > 0 ? -0.2 : Math.PI * 0.95],
          color: S.gold,
          min: 'mid',
        });
      r0(new R0(0.24, 8, 6), s.vc, { pos: [n, m0 + 0.5, q], color: S.gold, outline: G0 });
    }
    const w = n + i * 5.4,
      P = -35.2;
    (r0(i0(0.8, 0.5, 0.8, 2), s.stone, { pos: [w, 0.25, P] }),
      r0(z0(0.11, 0.14, 8), s.vc, { pos: [w, 5.3, P], scale: [1, 10.6, 1], color: S.woodDark }),
      r0(new Z0(0.17, 0.6, 6), s.vc, { pos: [w, 10.9, P], color: S.gold }),
      r0(z0(0.05, 0.05, 6), s.vc, { matrix: U0([w, 10.15, P], [w + i * 1.95, 10.15, P]), color: S.woodDark }),
      $(w, P, 0.45));
    const L = Wo(
        ws[e < Qo ? 0 : 1],
        1.75,
        4,
        i,
        [w + i * 0.12, 10.1, P],
        n * 0.13,
        m == null ? void 0 : m.banner(),
      ),
      u = w + i * 0.95;
    E0(n - v / 2 - 0.25, n + v / 2 + 0.25, k - x / 2 - 0.25, Math.min(h + 0.4, Io.minZ - ve - 0.05));
    const y = h + 0.12;
    function E(H) {
      const U = It(600 + e),
        m0 = [[], [], [], []],
        v0 = Ja(H),
        P0 = new Gn(0.075, 0),
        H0 = (yt) => R + Math.sqrt(Math.max(0, z * z - yt * yt));
      for (const yt of [-1, 1]) {
        const V0 = new Qt();
        (yt < 0
          ? (V0.moveTo(-z, 0),
            V0.lineTo(-0.025, 0),
            V0.lineTo(-0.025, R + z - 0.01),
            V0.absarc(0, R, z, Math.PI / 2 + 0.014, Math.PI, !1),
            V0.lineTo(-z, 0))
          : (V0.moveTo(0.025, 0),
            V0.lineTo(z, 0),
            V0.lineTo(z, R),
            V0.absarc(0, R, z, 0, Math.PI / 2 - 0.014, !1),
            V0.lineTo(0.025, 0)),
          m0[0].push({
            g: new Ee(V0, { depth: 0.2, bevelEnabled: !1, curveSegments: H ? 5 : 9 }),
            m: Y([0, 0, -0.1]),
            c: 9321e3,
          }));
        for (let lt = 1; lt < 4; lt++) {
          const st = yt * z * (lt / 4),
            wt = H0(st) - 0.06;
          m0[0].push({ g: ps, m: Y([st, wt / 2, 0.104], null, [0.04, wt, 1]), c: 4856852 });
        }
        for (const lt of [0.85, 2.7])
          m0[0].push({ g: i0(z - 0.12, 0.17, 0.05), m: Y([yt * (z / 2 + 0.03), lt, 0.115]), c: S.iron });
        if (!H)
          for (const lt of [0.45, 1.3, 1.85, 3.15, 3.7])
            for (const st of [0.38, 0.88, 1.38]) {
              const wt = lt - R;
              (wt > 0 && st * st + wt * wt > (z - 0.28) ** 2) ||
                m0[0].push({ g: P0, m: Y([yt * st, lt, 0.13]), c: S.gold });
            }
        (H || Da(m0[0], Y, yt * 0.32, 2.05, 0.75),
          m0[0].push({
            g: new Gt(0.16, 0.04, H ? 3 : 5, H ? 6 : 10),
            m: Y([yt * 0.32, 1.85, 0.255]),
            c: 13014864,
          }));
      }
      const zt = (yt, V0, lt, st, wt = 1) =>
          m0[yt].push({
            g: Jo(st, st * 0.85, H ? 7 : 11, U),
            m: Y([V0, lt, 0.12 + yt * 0.002]),
            c: wt > 0.8 ? 2234386 : 3811872,
          }),
        Eo = (yt, V0, lt) => {
          (m0[yt].push({ g: Jo(0.17, 0.1, 7, U), m: Y([V0, lt, 0.126], [0, 0, U() * 3]), c: 14726786 }),
            m0[yt].push({ g: Jo(0.07, 0.035, 5, U), m: Y([V0, lt, 0.128], [0, 0, U() * 3]), c: 3809812 }));
        },
        jo = (yt, V0, lt, st) => {
          if (
            (m0[yt].push({ g: Jo(st * 1.25, st * 1.1, 9, U, 0.4), m: Y([V0, lt, 0.127]), c: 14068340 }),
            m0[yt].push({ g: Jo(st, st * 0.85, 9, U, 0.4), m: Y([V0, lt, 0.13]), c: 460037 }),
            !H)
          )
            for (let wt = 0; wt < 5; wt++) {
              const co = (wt / 5) * Math.PI * 2 + U();
              m0[yt].push({
                g: new Z0(0.03, 0.26 + U() * 0.12, 3),
                m: Y(
                  [V0 + Math.cos(co) * st * 1.05, lt + Math.sin(co) * st * 0.9, 0.2],
                  [Math.PI / 2 - 0.3, 0, co - Math.PI / 2],
                ),
                c: 14200954,
              });
            }
        },
        fe = (yt, V0) => {
          for (let lt = 0; lt < V0; lt++) {
            const st = (U() * 2 - 1) * (z - 0.3),
              wt = 0.5 + U() * (H0(st) - 1);
            m0[yt].push({ g: v0, m: Y([st, wt, 0.1], [(U() - 0.6) * 0.5, (U() - 0.5) * 0.7, 0]) });
          }
        };
      (zt(1, -0.7, 0.9, 0.55), zt(1, 0.8, 1.9, 0.45, 0.7), zt(1, 0.1, 0.35, 0.7));
      for (const [yt, V0] of [
        [-1.1, 2.1],
        [0.6, 2.9],
        [1.2, 1],
        [-0.4, 1.6],
      ])
        Eo(1, yt, V0);
      return (
        fe(1, 3),
        Fe(m0[2], -0.4, 2.3, 1.9, 4, 0.32, 0.05, 0.132, U, 1182728),
        Fe(m0[2], 0.9, 2.9, 0.9, 4, 0.3, 0.05, 0.132, U, 1182728),
        jo(2, 0.95, 1.5, 0.3),
        zt(2, -0.9, 2.8, 0.45, 0.6),
        fe(2, 3),
        zt(3, 0, 1.2, 0.85),
        jo(3, -0.9, 1, 0.36),
        jo(3, 0.35, 2.75, 0.32),
        Fe(m0[3], -1.2, 3.4, 0.4, 4, 0.32, 0.06, 0.134, U, 1182728),
        Fe(m0[3], 1.4, 2.1, 2.6, 4, 0.3, 0.06, 0.134, U, 1182728),
        fe(3, 3),
        Va(m0)
      );
    }
    function I(H) {
      const U = It(700 + e),
        m0 = [[], [], [], []],
        v0 = Ja(H),
        P0 = H ? new Gn(1, 0) : new ue(1, 0),
        H0 = (V0, lt) => {
          const st = V0 - n;
          return (lt > R ? Math.hypot(st, lt - R) : Math.abs(st)) <= z + 0.6 ? h + 0.42 : h + 0.02;
        },
        zt = (V0, lt, st, wt, co = 2761245) =>
          m0[V0].push({
            g: Jo(wt, wt * 0.8, H ? 7 : 12, U, 0.3),
            m: Y([lt, st, H0(lt, st) + V0 * 0.003]),
            c: co,
          }),
        Eo = (V0, lt) => {
          for (let st = 0; st < lt; st++) {
            let wt = (U() * 2 - 1) * 3.7;
            (Math.abs(wt) < z + 0.7 && (wt = Math.sign(wt || 1) * (z + 0.7 + U() * 1)),
              m0[V0].push({
                g: v0,
                m: Y([n + wt, 1 + U() * 5.3, h + 0.02], [(U() - 0.6) * 0.5, (U() - 0.5) * 0.6, 0]),
              }));
          }
        },
        jo = (V0, lt) => {
          for (let st = 0; st < lt; st++)
            m0[V0].push({
              g: v0,
              m: Y(
                [n + (U() - 0.5) * 7, -0.12, h + 0.9 + U() * 3.6],
                [0.75 + U() * 0.45, (U() - 0.5) * 0.8 + Math.PI, 0],
              ),
            });
        },
        fe = (V0, lt, st, wt) => {
          for (let co = 0; co < lt; co++) {
            const zn = n + (U() < 0.5 ? -1 : 1) * (z * 0.6 + U() * st),
              Sn = h + 0.5 + U() * 1.4,
              Qe = wt * (0.6 + U() * 0.7);
            m0[V0].push({
              g: P0,
              m: Y([zn, Qe * 0.4, Sn], [U() * 3, U() * 3, U() * 3], [Qe * 1.3, Qe, Qe * 1.1]),
              c: U() < 0.5 ? S.stone : S.stoneDark,
              flat: !0,
            });
          }
        },
        yt = (V0, lt, st) => {
          for (const [wt, co, zn, Sn] of lt)
            Fe(m0[V0], n + wt, co, zn, Sn, 0.42, st, H0(n + wt, co) + 0.006, U);
        };
      (zt(1, n - 2.9, 1.1, 0.7),
        zt(1, n + 3, 2.4, 0.55),
        zt(1, n - 0.4, R + z + 0.3, 0.5, 3813417),
        Eo(1, 3),
        jo(1, 4),
        yt(
          2,
          [
            [-z - 0.7, 3.4, 2.4, 5],
            [z + 0.7, 3.2, 0.6, 5],
            [0.4, R + z + 0.65, 1.4, 4],
          ],
          0.07,
        ),
        m0[2].push({
          g: Jo(0.42, 0.3, 8, U),
          m: Y([n + 1.55, R + 1.25, h + 0.425], [0, 0, 0.7]),
          c: 4867392,
        }));
      for (let V0 = 0; V0 < 2; V0++)
        m0[2].push({
          g: i0(0.34, 0.07, 1.5 + U() * 0.6),
          m: Y([n + (V0 ? 1.9 : -2.2), 0.1, h + 1.2 + U() * 0.8], [0.04, 0.6 + U() * 1.4, 0.12]),
          c: V0 ? 9058854 : 7222308,
        });
      return (
        fe(2, 3, 1.4, 0.2),
        Eo(2, 2),
        jo(2, 3),
        yt(
          3,
          [
            [-3.4, 1.4, 1.2, 5],
            [3.3, 5.6, -2.2, 5],
            [-2.4, 6.4, -1.2, 4],
            [2.6, 1, 1.9, 4],
          ],
          0.09,
        ),
        zt(3, n, R + z + 0.65, 0.95),
        zt(3, n - 0.8, R + z + 1.6, 0.8, 3813417),
        zt(3, n + 0.7, R + z + 2.2, 0.7, 3813417),
        fe(3, 7, 2, 0.26),
        Eo(3, 2),
        jo(3, 3),
        Va(m0.slice(1))
      );
    }
    const G = (H) =>
        bt(Qa({ hw: 2.35, h: 3.3, back: 1.6, front: 1.55, lo: H, seed: 900 + e, n: H ? 14 : 28 })),
      X = {},
      W = (H) => {
        const U = H === 'low' ? 'lo' : 'hi';
        if (!X[U]) {
          const m0 = U === 'lo';
          X[U] = { doors: E(m0), dmg: I(m0), heap: G(m0) };
          for (const v0 of ['doors', 'dmg']) C.set(X[U][v0].geo, () => (b === 'low') === m0);
          C.set(X[U].heap, () => (b === 'low') === m0);
        }
        return X[U];
      },
      c0 = W(b),
      l0 = new xt(c0.doors.geo, s.vc);
    (l0.position.set(n, 0, y), (l0.castShadow = !0), (l0.receiveShadow = !0), (l0.rotation.order = 'YXZ'));
    const O0 = new xt(c0.doors.geo, $t);
    ((O0.userData.isOutline = !0), l0.add(O0));
    const _0 = new xt(c0.dmg.geo, s.vc);
    ((_0.castShadow = !1), (_0.receiveShadow = !0), (_0.visible = !1), (_0.matrixAutoUpdate = !1));
    const W0 = new xt(c0.heap, s.vc);
    (W0.position.set(n, 0, h), (W0.castShadow = !0), (W0.receiveShadow = !0), (W0.visible = !1));
    const j0 = new xt(c0.heap, $t);
    ((j0.userData.isOutline = !0), W0.add(j0));
    const rt = new Kt();
    ((rt.name = 'sideGate-' + c.id), rt.add(l0, _0, W0), f.add(rt));
    let u0 = -1,
      A0 = 0,
      ot = -1;
    const C0 = (H, U) => H.geo.setDrawRange(0, U <= 0 ? H.ends[0] : H.ends[Math.min(U, H.ends.length - 1)]),
      dt = (H, U) => H.geo.setDrawRange(0, U <= 0 ? 0 : H.ends[Math.min(U, 3) - 1]);
    function s0() {
      for (const H in X) (C0(X[H].doors, Math.min(u0, 3)), dt(X[H].dmg, u0));
    }
    o0.push((H) => {
      const U = W(H);
      ((l0.geometry = O0.geometry = U.doors.geo),
        (_0.geometry = U.dmg.geo),
        (W0.geometry = j0.geometry = U.heap),
        (O0.visible = j0.visible = H !== 'low'),
        s0());
    });
    const k0 = (H) => {
        const U = { visible: !1 };
        for (const [m0, v0, P0, H0] of H) ae(m0, v0, P0, H0, U);
        return U;
      },
      I0 = {
        banner: k0([
          [u - i * 0.3, 8.5, P + 0.06, 0.55],
          [u + i * 0.35, 7.3, P + 0.06, 0.65],
        ]),
        door: k0([
          [n - 0.9, 0.25, h + 0.55, 0.75],
          [n + 0.7, 0.25, h + 0.6, 0.55],
        ]),
        heap: k0([
          [n - 0.9, 1.9, h + 0.7, 0.85],
          [n + 1, 1.3, h + 1.2, 0.7],
          [n + 0.1, 2.9, h + 0.1, 0.6],
          [n - 1.9, 0.5, h + 1.4, 0.45],
          [n + p * 2.1, S0 + M + 1, q + 1.4, 0.75],
          [n + p * 1.2, S0 + M + 1.5, q + 0.9, 0.55],
        ]),
      },
      d0 = [
        ['smoke', n + 0.5, 1.6, h + 0.5, 0.5, 1],
        ['fire', u, 7.8, P + 0.1, 0.9, 2],
        ['smoke', u, 9.8, P + 0.1, 1.3, 2],
        ['fire', n - 0.5, 0.5, h + 0.7, 0.9, 3, 3],
        ['smoke', n, 2.8, h + 0.8, 1.7, 3],
        ['fire', n - 0.8, 2.1, h + 0.8, 1.1, 4, 4],
        ['fire', n + 0.9, 1.5, h + 1.3, 0.9, 4, 4],
        ['smoke', n, 3.6, h + 0.6, 2.4, 4, 4],
        ['fire', n + p * 1.7, S0 + M + 1.4, q + 1.2, 0.9, 4, 4],
        ['smoke', n + p * 1.5, S0 + M + 2.6, q + 1, 2, 4, 4],
      ],
      D0 = d0.map(([H, U, m0, v0, P0]) => ({ x: U, y: m0, z: v0, size: P0, kind: H, active: !1, gate: e })),
      X0 = (H) => H * H * (3 - 2 * H);
    function et(H) {
      const U = u0 >= 3 ? -0.04 : u0 === 2 ? -0.012 : 0;
      if (ot >= 0) {
        const P0 = fo(ot / 0.32, 0, 1),
          H0 = P0 * P0;
        ((l0.visible = ot < 0.42),
          l0.rotation.set(Dt(U, -1.35, H0), i * 0.12 * H0, p * 0.1 * H0),
          l0.position.set(n, -0.25 * H0, y - 0.5 * H0));
        return;
      }
      const m0 = Math.sin(H * 41 + e) * A0,
        v0 = Math.sin(H * 29 + e * 2) * A0;
      (l0.rotation.set(U + v0 * 0.014 - Math.abs(m0) * 0.02, m0 * 0.012, v0 * 0.01),
        l0.position.set(n + v0 * 0.025, 0, y - Math.abs(m0) * 0.06));
    }
    function ct(H) {
      const U = u0;
      ((u0 = H),
        (ot = H === 4 && U >= 0 && U < 4 ? 0 : -1),
        ot === 0 && un.start(n, h + 1.3, 1.25),
        s0(),
        (_0.visible = H >= 1),
        (l0.visible = H < 4 || ot >= 0),
        (W0.visible = H === 4),
        (W0.scale.y = ot >= 0 ? 0.05 : 1),
        (I0.banner.visible = H >= 2),
        (I0.door.visible = H === 3),
        (I0.heap.visible = H === 4),
        d0.forEach((v0, P0) => {
          D0[P0].active = v0[6] !== void 0 ? H === v0[6] : H >= v0[5];
        }));
      const m0 = H >= 4 ? 0.24 : H >= 2 ? 0.45 : 1;
      (L.material.color.setRGB(m0, m0 * (H >= 2 ? 0.72 : 1), m0 * (H >= 2 ? 0.62 : 1)),
        (L.scale.y = H >= 2 ? 1 - 0.115 * H : 1),
        H >= 4 && (A0 = 0),
        et(0));
    }
    return {
      emitters: D0,
      point: { x: n, y: 2.2, z: h + 0.5 },
      setHealth(H) {
        const U = Ea(H);
        U !== u0 && (ct(U), oa(e, U));
      },
      hit(H) {
        u0 < 4 && (A0 = Math.min(1.2, Math.max(A0, fo(+H || 0, 0, 1))));
      },
      update(H, U) {
        ot >= 0
          ? ((ot += H),
            (W0.scale.y = 0.05 + 0.95 * X0(fo((ot - 0.12) / 0.5, 0, 1))),
            ot > 0.8 ? ((ot = -1), (W0.scale.y = 1), (l0.visible = !1)) : et(U))
          : A0 > 0.002
            ? ((A0 *= Math.exp(-H * 5.5)), et(U))
            : A0 !== 0 && ((A0 = 0), et(U));
      },
    };
  }
  const No = Ut.map((e, c) => (c === Qo ? xs : Ms(c))),
    bs = No.flatMap((e) => e.emitters),
    oa = xr({ B: o, vc: s.vc, gates: Ut, mergeGeos: bt, mat4: Y, root: f });
  yield;
  const ea = new ue(1, 0);
  function na(e, c, n, i) {
    const p = [],
      h = Math.round(9 * n);
    for (let D = 0; D < h; D++) {
      const x = (D / h) * Math.PI * 2;
      p.push({
        p: [e + Math.cos(x) * 0.95 * n, 0.12 * n, c + Math.sin(x) * 0.95 * n],
        r: [d(), d() * 3, d()],
        s: [0.3 * n, 0.22 * n, 0.26 * n],
        c: d() < 0.5 ? 9078656 : 7302246,
      });
    }
    (o.addInst(ea, s.plain, p, { outline: $t, cast: !1 }), o.addLow(ea, p));
    for (let D = 0; D < 5; D++) {
      const x = (D / 5) * Math.PI * 2 + 0.3;
      o.add(z0(0.13 * n, 0.15 * n, 6), s.vc, {
        matrix: U0(
          [e + Math.cos(x) * 0.75 * n, 0.08, c + Math.sin(x) * 0.75 * n],
          [e + Math.cos(x) * 0.08 * n, 0.75 * n, c + Math.sin(x) * 0.08 * n],
        ),
        color: D % 2 ? S.woodDark : 3811870,
      });
    }
    (o.add(new io(0.7 * n, 10), s.vc, {
      pos: [e, 0.03, c],
      rot: [-Math.PI / 2, 0, 0],
      color: 2760732,
      outline: !1,
      cast: !1,
    }),
      [
        [1, 0],
        [0.74, 1],
        [0.45, 2],
      ].forEach(([D, x]) => Ie(x, e, 0.12 * n, c, D * n, d() * 10, 0.6 + d())));
    for (let D = 0; D < 3; D++) {
      const x = (D / 3) * Math.PI * 2 + 0.5;
      Ie(1, e + Math.cos(x) * 0.32 * n, 0.1 * n, c + Math.sin(x) * 0.32 * n, 0.45 * n, d() * 10, 1.2);
    }
    const v = new Pn(16751178, i, 18 * Math.sqrt(n), 2);
    return (
      v.position.set(e, 1.6 + n, c),
      f.add(v),
      J0.push({ light: v, base: i, ph: d() * 10, amt: 0.22 }),
      $(e, c, 1.2 * n),
      { x: e, y: 0.9 * n, z: c, size: n }
    );
  }
  const Be = [na(-5, -24, 1, 22)];
  {
    (gr(o, s.vc, nt, U0), no(-5, 0.67, -24, 5.75, 1.48));
    for (let c = 0; c < 7; c++) {
      const n = c * 2.4;
      Ie(
        c % 2,
        -5 + 0.4 * Math.cos(n),
        0.27,
        -24 + 0.35 * Math.sin(n),
        0.37 + 0.29 * Math.sin(n) ** 2,
        n,
        1.45,
      );
    }
    const e = new Pn(16759156, 23, 14, 2);
    (e.position.set(4, 3.6, -21.6), f.add(e));
  }
  for (const [e, c] of [
    [3.5, 2.2],
    [1.3, 2],
  ]) {
    const n = -5 + Math.cos(e) * 2.6,
      i = -24 + Math.sin(e) * 2.6;
    (o.add(z0(0.28, 0.28, 8), s.vc, {
      matrix: U0(
        [n - (Math.sin(e) * c) / 2, 0.28, i + (Math.cos(e) * c) / 2],
        [n + (Math.sin(e) * c) / 2, 0.28, i - (Math.cos(e) * c) / 2],
      ),
      color: S.wood,
    }),
      $(n, i, 0.7));
  }
  const Tt = wr({ B: o, M: s, mat4: Y, matBetween: U0, glowWarm: nt, lamp: no, windowPane: po });
  function aa(e, c, n) {
    const i = Y([e, 0, c], [0, n, 0]);
    if (Tt) (Tt.ridge(i), jt.ridge(i));
    else {
      const v = new Qt([new Ot(-1.9, 0), new Ot(1.9, 0), new Ot(0, 2.6)]),
        D = new Ee(v, { depth: 4.4, bevelEnabled: !1 });
      (go(D, 0.45), o.add(D, s.tent, { parent: i, pos: [0, 0, -2.2], outline: G0 }));
      const x = new Qt([new Ot(-0.8, 0), new Ot(0.8, 0), new Ot(0, 1.75)]);
      o.add(new yo(x), s.dark, { parent: i, pos: [0, 0.01, 2.23], outline: !1, cast: !1 });
      for (const k of [-1, 1]) {
        const z = new Qt([new Ot(0, 0), new Ot(k * 0.85, 0), new Ot(0, 1.8)]);
        o.add(new yo(z), s.vc, {
          parent: i,
          pos: [k * 0.8, 0.02, 2.26],
          rot: [0, k * 0.5, 0],
          color: 11771772,
          outline: !1,
        });
      }
      o.add(z0(0.07, 0.07, 6), s.vc, {
        parent: i,
        matrix: U0([0, 2.62, -2.6], [0, 2.62, 2.6]),
        color: S.woodDark,
      });
      for (const k of [-1, 1])
        for (const z of [-1, 1])
          (o.add(z0(0.018, 0.018, 3), s.vc, {
            parent: i,
            matrix: U0([0, 2.6, k * 2.5], [z * 1.2, 0.05, k * 3.4]),
            color: 9075296,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
            o.add(z0(0.05, 0.03, 4), s.vc, {
              parent: i,
              matrix: U0([z * 1.2, -0.05, k * 3.4], [z * 1.15, 0.35, k * 3.35]),
              color: S.woodDark,
              outline: !1,
              min: 'mid',
            }));
    }
    const p = Math.sin(n),
      h = Math.cos(n);
    for (const v of [-1.3, 0, 1.3]) ($(e + p * v, c + h * v, 1.75), t0(e + p * v, c + h * v, 1.7, 2.4));
  }
  function vs(e, c, n, i, p, h, v) {
    const D = Y([e, 0, c], [0, n, 0]);
    if (Tt) (Tt.yurt(D, i), jt.round(D, i * 1.18));
    else {
      const x = new $0(i, i * 1.05, 1.7, 14, 1, !0);
      (go(x, 3, 1), o.add(x, s.vc, { parent: D, pos: [0, 0.85, 0], color: p, outline: G0 }));
      const k = new Z0(i * 1.18, 1.9, 14, 1, !0);
      (o.add(k, s.vc, { parent: D, pos: [0, 2.65, 0], color: h, outline: G0 }),
        o.add(new io(i * 1, 14), s.vc, {
          parent: D,
          pos: [0, 1.69, 0],
          rot: [Math.PI / 2, 0, 0],
          color: 2761244,
          outline: !1,
          cast: !1,
        }),
        o.add(i0(1.1, 1.5, 0.2), s.dark, { parent: D, pos: [0, 0.75, i - 0.02], outline: !1 }),
        o.add(i0(1.4, 0.18, 0.3), s.vc, { parent: D, pos: [0, 1.55, i + 0.05], color: S.woodDark }),
        o.add(z0(0.06, 0.06, 5), s.vc, {
          parent: D,
          pos: [0, 3.75, 0],
          scale: [1, 0.8, 1],
          color: S.woodDark,
        }));
    }
    ($(e, c, i + 0.3), t0(e, c, i + 0.2, 3.4));
  }
  ((s.tent.vertexColors = s.stripe.vertexColors = !0),
    aa(-12.4, -26.2, Math.atan2(7, 4)),
    aa(-15.6, -12.4, 0.885),
    vs(13.5, -26.9, Math.atan2(-0.35, 1), 2.3));
  function ys(e, c, n) {
    const i = Y([e, 0, c], [0, n, 0]),
      p = (x, k) => [e + x * Math.cos(n) + k * Math.sin(n), c - x * Math.sin(n) + k * Math.cos(n)],
      h = [
        [-2.15, -0.5, 2.92],
        [2.15, -0.5, 2.92],
        [-2.15, -2.15, 3.46],
        [2.15, -2.15, 3.46],
      ];
    for (const [x, k, z] of h) {
      o.add(z0(0.08, 0.1, 6), s.vc, { parent: i, pos: [x, z / 2, k], scale: [1, z, 1], color: S.woodDark });
      const [R, V] = p(x, k);
      $(R, V, 0.22);
    }
    if (Tt) (Tt.tea(i), jt.awning(i));
    else {
      const x = Math.atan2(0.62, 1.95);
      (o.add(go(i0(5, 0.08, 2.3), 1.5, 1), s.stripe, {
        parent: i,
        pos: [0, 3.22, -1.32],
        rot: [x, 0, 0],
        outline: G0,
      }),
        o.add(go(i0(5, 0.24, 0.05), 1.5, 1), s.stripe, { parent: i, pos: [0, 2.84, -0.22] }));
    }
    (o.add(i0(4.5, 0.12, 0.12), s.vc, { parent: i, pos: [0, 2.88, -0.5], color: S.woodDark }),
      o.add(i0(4.5, 0.12, 0.12), s.vc, { parent: i, pos: [0, 3.42, -2.15], color: S.woodDark }),
      o.add(i0(4.2, 2.4, 0.08, 1.5), s.plank, { parent: i, pos: [0, 2.1, -2.2] }),
      o.add(i0(4.2, 0.6, 0.06), s.vc, { parent: i, pos: [0, 0.3, -2.2], color: S.woodDark }),
      o.add(i0(3.6, 0.08, 0.36), s.vc, { parent: i, pos: [0, 1.75, -2], color: S.wood }));
    for (let x = 0; x < 5; x++) {
      const [k, z] = p(-2 + x, -2.25);
      $(k, z, 0.35);
    }
    for (const x of [-1.4, 0, 1.4]) {
      const [k, z] = p(x, -1.3);
      t0(k, z, 1.4, 3);
    }
    const v = 0.5;
    o.add(i0(2.8, 0.12, 0.95, 1.5), s.plank, { parent: i, pos: [0, 0.86, v] });
    for (const [x, k] of [
      [-1.25, v - 0.38],
      [1.25, v - 0.38],
      [-1.25, v + 0.38],
      [1.25, v + 0.38],
    ])
      o.add(i0(0.1, 0.8, 0.1), s.vc, { parent: i, pos: [x, 0.4, k], color: S.woodDark });
    o.add(i0(2.6, 0.45, 0.05), s.vc, { parent: i, pos: [0, 0.55, v + 0.45], color: 10238510, outline: !1 });
    for (const x of [-0.7, 0.1, 0.9]) {
      const [k, z] = p(x, v);
      $(k, z, 0.5);
    }
    for (const x of [-1.9, 1.9]) {
      o.add(new $0(0.26, 0.22, 0.48, 10), s.vc, { parent: i, pos: [x, 0.24, v + 0.05], color: S.woodLight });
      const [k, z] = p(x, v + 0.05);
      $(k, z, 0.3);
    }
    for (const [x, k, z] of [
      [-1.75, -1.5, 1],
      [-1.3, -1.8, 0.8],
    ])
      (o.add(new R0(0.34, 10, 8), s.vc, {
        parent: i,
        pos: [x, 0.32 * z, k],
        scale: [z, z * 1.05, z],
        color: 8079922,
      }),
        o.add(new $0(0.16 * z, 0.2 * z, 0.14, 8), s.vc, {
          parent: i,
          pos: [x, 0.66 * z, k],
          color: 6962730,
        }));
    {
      const [x, k] = p(-1.55, -1.6);
      $(x, k, 0.55);
    }
    (o.add(new $0(0.3, 0.36, 0.6, 8), s.vc, { parent: i, pos: [1.7, 0.3, -1.55], color: 9067072 }),
      o.add(i0(0.16, 0.1, 0.02), nt, { parent: i, pos: [1.7, 0.2, -1.24], outline: !1, cast: !1 }));
    {
      const [x, k] = p(1.7, -1.55);
      $(x, k, 0.42);
    }
    const D = Ln(128, 168, '#e2d2ac', '#8e2a22', '#2a1a14', '茶', `bold 104px ${zo}`, { bw: 12, dy: 6 });
    for (const x of [1.5, 1.95])
      o.add(z0(0.012, 0.012, 3), s.vc, {
        parent: i,
        pos: [x, 2.68, -0.45],
        scale: [1, 0.36, 1],
        color: S.iron,
        outline: !1,
      });
    (o.add(i0(0.68, 0.88, 0.06), s.vc, { parent: i, pos: [1.72, 2.06, -0.45], color: S.woodDark }),
      o.add(new At(0.58, 0.78), ht(16777215, { map: D }), {
        parent: i,
        pos: [1.72, 2.06, -0.414],
        outline: !1,
        cast: !1,
      }));
  }
  ys(9.6, -21.5, Math.PI / 4);
  const mn = new pe(
    [
      [0, 0],
      [0.42, 0],
      [0.5, 0.45],
      [0.42, 0.95],
      [0, 0.95],
    ].map(([e, c]) => new Ot(e, c)),
    12,
  );
  function xn(e, c, n = 1) {
    o.add(mn, s.vc, { pos: [e, 0, c], scale: n, color: S.wood });
    for (const i of [0.18, 0.77])
      o.add(new Gt(0.46, 0.03, 4, 14), s.vc, {
        pos: [e, i * n, c],
        rot: [Math.PI / 2, 0, 0],
        scale: n,
        color: S.iron,
        outline: !1,
      });
    ($(e, c, 0.5 * n), t0(e, c, 0.5 * n, 1 * n));
  }
  function Ce(e, c, n, i = 0, p = 0, h = !0) {
    (o.add(new Jt(n, n, n), s.crate, { pos: [e, p + n / 2, c], rot: [0, i, 0] }),
      h && $(e, c, n * 0.68),
      p || t0(e, c, n * 0.72, n));
  }
  (Tt.drum(Y([-12.2, 0, -28.95])), $(-12.2, -28.95, 0.45), t0(-12.2, -28.95, 0.45, 0.9));
  for (const [e, c] of [[11.4, -10.7]]) (Tt.crate(Y([e, 0, c], [0, -0.37, 0])), $(e, c, 0.4));
  {
    for (const n of [-1.2, 1.2])
      o.add(z0(0.08, 0.09, 6), s.vc, { pos: [-9.6 + n, 0.9, -29.2], scale: [1, 1.8, 1], color: S.woodDark });
    for (const n of [0.55, 1.55]) o.add(i0(2.6, 0.12, 0.14), s.vc, { pos: [-9.6, n, -29.2], color: S.wood });
    for (let n = 0; n < 5; n++) {
      const i = -10.549999999999999 + n * 0.47,
        p = n === 2;
      (o.add(z0(0.035, 0.035, 5), s.vc, {
        matrix: U0([i, 0.05, -29.2 + 0.25], [i + 0.05, 2.6, -29.2 - 0.12]),
        color: S.woodLight,
      }),
        p
          ? o.add(i0(0.06, 0.45, 0.28), s.vc, { pos: [i + 0.05, 2.6, -29.2 - 0.12], color: 11580600 })
          : o.add(new Z0(0.06, 0.32, 4), s.vc, { pos: [i + 0.05, 2.75, -29.2 - 0.13], color: 11580600 }),
        o.add(new R0(0.06, 6, 4), s.vc, {
          pos: [i + 0.05, 2.38, -29.2 - 0.1],
          color: S.red,
          outline: !1,
          min: 'mid',
        }));
    }
    (o.add(new $0(0.48, 0.48, 0.08, 14), s.vc, {
      pos: [-9.6 + 1.7, 0.5, -29.2 + 0.2],
      rot: [Math.PI / 2 - 0.25, 0, 0.1],
      color: S.red,
    }),
      o.add(new R0(0.12, 8, 6), s.vc, { pos: [-9.6 + 1.7, 0.52, -29.2 + 0.27], color: S.gold }),
      E0(-9.6 - 1.45, -9.6 + 2.2, -29.2 - 0.35, -29.2 + 0.65),
      t0(-9.6, -29.2, 1.3, 1.6));
  }
  function gn(e, c, n, i, p, h = !1) {
    const v = Y([e, 0, c], [0, n, 0]);
    (h && Tt.damaged(v, i),
      o.add(z0(0.15, 0.15, 7), s.vc, {
        parent: v,
        matrix: U0([-i / 2, 0.62, 0], [i / 2, 0.62, 0]),
        color: S.woodDark,
      }));
    const D = Math.max(2, Math.round(i / 0.55));
    for (let x = 0; x <= D; x++) {
      if (h && x === 2) continue;
      const k = -i / 2 + 0.15 + (x / D) * (i - 0.3),
        z = x % 2 ? 0.75 : -0.75,
        R = Math.cos(z),
        V = Math.sin(z),
        K = 0.95;
      (o.add(z0(0.05, 0.06, 5), s.vc, {
        parent: v,
        matrix: U0([k, 0.62 - R * K, -V * K], [k, 0.62 + R * K * 0.9, V * K * 0.9]),
        color: S.wood,
      }),
        o.add(new Z0(0.06, 0.26, 5), s.vc, {
          parent: v,
          pos: [k, 0.62 + R * (K * 0.9 + 0.1), V * (K * 0.9 + 0.1)],
          rot: [z, 0, 0],
          color: S.woodLight,
          outline: !1,
        }));
    }
    if (p)
      for (let x = -i / 2 + 0.5; x <= i / 2 - 0.5 + 1e-6; x += Math.max(0.6, (i - 1) / 3)) {
        const k = e + Math.cos(n) * x,
          z = c - Math.sin(n) * x;
        Ht(k, z, 0.7) && $(k, z, 0.7);
      }
  }
  function ks(e, c = 2, n = !0) {
    const i = new R0(0.42, 9, 6);
    for (let p = 0; p < e.length - 1; p++) {
      const [h, v] = e[p],
        [D, x] = e[p + 1],
        k = Math.hypot(D - h, x - v),
        z = Math.atan2(-(x - v), D - h);
      for (let R = 0; R < c; R++) {
        const V = Math.max(1, Math.floor((k - (R ? 0.35 : 0)) / 0.7));
        for (let K = 0; K < V; K++) {
          const r0 = ((K + 0.5 + (R ? 0.5 : 0)) * 0.7) / k;
          if (r0 > 1) continue;
          const F0 = Dt(h, D, r0),
            S0 = Dt(v, x, r0);
          o.add(i, s.vc, {
            pos: [F0, 0.2 + R * 0.32, S0],
            rot: [0, z + (d() - 0.5) * 0.3, (d() - 0.5) * 0.12],
            scale: [0.95, 0.45, 0.62],
            color: (K + R) % 3 ? S.cloth : 12100220,
          });
        }
      }
      if (n)
        for (let R = 0.2; R < k; R += 0.8) {
          const V = Dt(h, D, R / k),
            K = Dt(v, x, R / k);
          Ht(V, K, 0.5) && $(V, K, 0.5);
        }
    }
  }
  function zs(e, c, n, i) {
    const p = Math.hypot(n - e, i - c),
      h = -(i - c) / p,
      v = (n - e) / p;
    for (const [D, x] of [
      [0.26, 0],
      [0.7, 0.04],
      [1.12, -0.02],
    ])
      o.add(z0(0.25, 0.25, 8), s.vc, {
        matrix: U0([e + h * x, D, c + v * x], [n + h * x, D, i + v * x]),
        color: D > 1 ? S.wood : S.woodDark,
      });
    for (const D of [0.12, 0.88]) {
      const x = Dt(e, n, D),
        k = Dt(c, i, D);
      (o.add(z0(0.09, 0.1, 6), s.vc, {
        pos: [x + h * 0.32, 0.75, k + v * 0.32],
        scale: [1, 1.5, 1],
        color: S.woodDark,
      }),
        o.add(z0(0.07, 0.07, 5), s.vc, {
          matrix: U0([x - h * 0.9, 0.02, k - v * 0.9], [x - h * 0.1, 1.1, k - v * 0.1]),
          color: S.wood,
        }));
    }
    for (let D = 0.35; D < p; D += 0.9) {
      const x = Dt(e, n, D / p),
        k = Dt(c, i, D / p);
      Ht(x, k, 0.55) && $(x, k, 0.55);
    }
  }
  {
    (gn(-3.96, -28.66, Math.PI / 2 + 0.16, 2.54, !1, !0),
      De(-6.4, 0, -29.2, 1.2, -0.1),
      zs(...uo(181, 10.6), ...uo(199, 10.6)));
    const [e, c] = uo(181, 10.6);
    (Tt.milestone(Y([e, 0, c], [0, 0.74, -0.087])),
      ks([uo(337, 10.4), uo(346, 10.8), uo(355, 10.4)], 2),
      gn(...uo(205, 14), (-115 * Math.PI) / 180, 2.2, !0, !0),
      De(...uo(192, 12.4).flatMap((n, i) => (i ? [0, n] : [n])), 0.2, 0.1));
  }
  function sa(e, c, n, i = !1, p = !0, h = s.plank) {
    const v = i ? Y([e, 0.62, c], [1.3, n, 0, 'YXZ']) : Y([e, 0, c], [0, n, 0]);
    if (Tt && !i) Tt.cart(v);
    else {
      o.add(i0(2.3, 0.14, 1.25, 1.5), h, { parent: v, pos: [0, 0.78, 0], color: S.wood });
      for (const D of [-1, 1])
        o.add(i0(2.3, 0.35, 0.08, 1.5), h, { parent: v, pos: [0, 1, D * 0.6], color: S.wood });
      o.add(i0(0.08, 0.35, 1.25, 1.5), h, { parent: v, pos: [1.11, 1, 0], color: S.wood });
      for (const D of [-1, 1]) {
        const x = new $0(0.55, 0.55, 0.12, 12);
        (o.add(x, s.vc, {
          parent: v,
          pos: [0.2, 0.55, D * 0.72],
          rot: [Math.PI / 2, 0, 0],
          color: S.woodDark,
        }),
          o.add(new $0(0.12, 0.12, 0.16, 8), s.vc, {
            parent: v,
            pos: [0.2, 0.55, D * 0.74],
            rot: [Math.PI / 2, 0, 0],
            color: S.iron,
          }),
          o.add(z0(0.05, 0.05, 5), s.vc, {
            parent: v,
            matrix: U0([-1, 0.85, D * 0.5], [-2.3, 0.35, D * 0.5]),
            color: S.wood,
          }));
      }
      p &&
        (o.add(new R0(0.45, 10, 8), s.vc, {
          parent: v,
          pos: [0.4, 1.08, -0.15],
          scale: [1, 0.7, 0.85],
          color: S.cloth,
        }),
        o.add(new R0(0.4, 10, 8), s.vc, {
          parent: v,
          pos: [-0.45, 1.05, 0.2],
          scale: [1, 0.7, 0.85],
          color: 12560253,
        }),
        o.add(mn, s.vc, { parent: v, pos: [0.1, 0.85, 0.3], scale: 0.55, color: S.wood }));
    }
    if (!i && n === 0) E0(e - 2.3, e + 1.25, c - 0.85, c + 0.85);
    else for (const D of [-1.6, -0.45, 0.7]) $(e + Math.cos(n) * D, c - Math.sin(n) * D, 0.85);
    t0(e - Math.cos(n) * 0.2, c + Math.sin(n) * 0.2, 1.3, 1.3);
  }
  sa(12.6, -12.2, 0);
  {
    const e = [];
    (e.push({ g: new Jt(0.85, 0.26, 0.85), m: Y([0, 0.13, 0]), c: 10262412 }),
      e.push({ g: new $0(0.16, 0.2, 1.05, 6), m: Y([0, 0.78, 0]), c: 10262412 }),
      e.push({ g: new Jt(0.78, 0.12, 0.78), m: Y([0, 1.33, 0]), c: 10262412 }));
    for (const [x, k] of [
      [-0.31, -0.31],
      [0.31, -0.31],
      [-0.31, 0.31],
      [0.31, 0.31],
    ])
      e.push({ g: new Jt(0.11, 0.44, 0.11), m: Y([x, 1.6, k]), c: 10262412 });
    {
      e.push({ g: i0(0.58, 0.045, 0.58), m: Y([0, 1.6, 0]), c: 7301731 });
      for (const x of [-0.09, 0.09])
        (e.push({ g: i0(0.04, 0.44, 0.58), m: Y([x, 1.6, 0]), c: 7301731 }),
          e.push({ g: i0(0.58, 0.44, 0.04), m: Y([0, 1.6, x]), c: 7301731 }));
    }
    (e.push({ g: new Z0(0.66, 0.5, 4), m: Y([0, 2.07, 0], [0, Math.PI / 4, 0]), c: 7301731 }),
      e.push({ g: new Z0(0.55, 0.416, 4), m: Y([0, 2.17, 0], [0, Math.PI / 4, 0]), c: S.snow }),
      e.push({ g: new R0(0.1, 6, 4), m: Y([0, 2.38, 0]), c: 7301731 }));
    const i = bt(e),
      p = [],
      h = [],
      v = [];
    for (const x of [-25.8, -18]) for (const k of [-1, 1]) v.push([wc(x) + k * 3.4, x]);
    for (const x of xe) {
      const k = (V, K) => [x.x + x.dx * V * 4.9 - x.dz * K * 3.75, x.z + x.dz * V * 4.9 + x.dx * K * 3.75],
        z = (V) => Ht(V[0], V[1], 0.5),
        R = [
          [k(1, 1), k(-1, -1)],
          [k(1, -1), k(-1, 1)],
        ].find((V) => V.every(z));
      v.push(...(R || [k(1, 1), k(-1, -1), k(1, -1), k(-1, 1)].filter(z).slice(0, 2)));
    }
    for (const x of Pt)
      for (let k = 2; k < x.pts.length - 1; k += 2) {
        const z = La(x.pts, k);
        if (!z) continue;
        const R = x.pts[k][0] + z[0] * 3.9,
          V = x.pts[k][1] + z[1] * 3.9;
        Ht(R, V, 0.5) &&
          !_o(R, V, 0.55) &&
          Bt(R, V) > Wt + 1 &&
          Math.hypot(R - qt[0], V - qt[1]) > 9 &&
          v.push([R, V]);
      }
    if (St)
      for (const x of sn)
        for (let k = 1; k < x.length - 1; k += 2) {
          const [z, R] = x[k],
            V = x[k + 1][0] - x[k - 1][0],
            K = x[k + 1][1] - x[k - 1][1],
            r0 = 2.58 / Math.hypot(V, K);
          for (const F0 of [1, -1]) {
            const S0 = z + F0 * r0 * K,
              q = R - F0 * r0 * V;
            if (!(
              _e(S0, q) < 1.88 ||
              Bt(S0, q) < Wt + 1 ||
              !Ht(S0, q, 0.54) ||
              _o(S0, q, 1.1) ||
              v.some(([M, w]) => Math.hypot(S0 - M, q - w) < 9) ||
              e0.some((M) => Math.hypot(S0 - M.x, q - M.z) < M.r + 1)
            )) {
              v.push([S0, q]);
              break;
            }
          }
        }
    for (const [x, k] of v)
      (p.push({ p: [x, 0, k], r: [0, d() * 0.3, 0] }),
        h.push({ p: [x, 1.6, k] }),
        no(x, 1.6, k, 3.95, 1.48),
        $(x, k, 0.5),
        t0(x, k, 0.55, 2.3));
    (o.addInst(i, s.vc, p, { outline: $t }),
      o.addLow(bt(e.slice(0, -1).map((x) => ({ ...x, g: Xn(x.g) }))), p, G0));
    const D = new Jt(0.555, 0.4, 0.555);
    (o.addInst(D, new xo({ color: new vt(6.8, 2.05, 0.28) }), h, { cast: !1 }),
      F(f, { high: null, mid: null, low: () => Ke(D, nt, h, { cast: !1 }) }));
  }
  {
    const [e, c] = uo(190, 6.6);
    (o.add(z0(0.12, 0.14, 6), s.vc, { pos: [e, 1.5, c], scale: [1, 3, 1], color: S.wood }),
      o.add(new Z0(0.17, 0.3, 6), s.vc, { pos: [e, 3.13, c], color: S.woodDark }));
    const n = Ft(256, 192),
      i = n.getContext('2d'),
      p = [],
      h = (x, k, z, R) => {
        let V = Math.atan2(-z, k),
          K = !1;
        (Math.sin(V) + Math.cos(V) < 0 && ((V += Math.PI), (K = !0)),
          p.push({ label: x, th: V, left: K, y: R }));
      };
    (h('臨渝關', 0, -1, 2.65),
      h('狼林', -1, 0.35, 2.2),
      h('山寨', 1, 0.35, 1.75),
      p.forEach((x, k) => {
        const z = k * 64;
        ((i.fillStyle = '#b89268'),
          i.fillRect(0, z, 256, 64),
          (i.fillStyle = 'rgba(60,40,20,0.25)'),
          i.fillRect(0, z + 60, 256, 4),
          (i.fillStyle = '#2b1a12'),
          (i.font = `bold 40px ${zo}`),
          (i.textAlign = 'center'),
          (i.textBaseline = 'middle'),
          i.fillText(x.label, 128 + (x.left ? 18 : -18), z + 34),
          i.beginPath(),
          x.left
            ? (i.moveTo(14, z + 32), i.lineTo(44, z + 14), i.lineTo(44, z + 50))
            : (i.moveTo(242, z + 32), i.lineTo(212, z + 14), i.lineTo(212, z + 50)),
          i.fill());
      }));
    const v = _t(n, !1),
      D = ht(16777215, { map: v });
    (p.forEach((x, k) => {
      const z = Y([e, x.y, c], [0, x.th, 0]),
        R = x.left ? -0.75 : 0.75;
      o.add(i0(1.75, 0.42, 0.08), s.vc, { parent: z, pos: [R, 0, 0], color: S.woodDark });
      const V = new At(1.7, 0.4),
        K = V.attributes.uv;
      for (let r0 = 0; r0 < K.count; r0++) K.setY(r0, 1 - (k + 1 - K.getY(r0)) / 3);
      o.add(V, D, { parent: z, pos: [R, 0, 0.045], outline: !1, cast: !1 });
    }),
      $(e, c, 0.3));
  }
  yield;
  const Ne = br(f, Po, Mo),
    ut = Yr(o, s.vc, Y, U0);
  {
    const { x: e, z: c, r: n } = Lt,
      i = Pt.find((M) => M.id === 'east') || Pt[0],
      p = Math.atan2(i.pts[1][1] - c, i.pts[1][0] - e),
      h = (25 * Math.PI) / 180,
      v = ((p - Math.atan2(-5, -10)) * 180) / Math.PI,
      D = 0.7 / n,
      x = Math.floor((Math.PI * 2 - h * 2) / D),
      k = [];
    for (let M = 0; M <= x; M++) k.push(p + h + M * ((Math.PI * 2 - h * 2) / x));
    const z = k.map((M) => {
        let w = n;
        for (let P = 0; P < 40; P++) {
          const L = e + Math.cos(M) * w,
            u = c + Math.sin(M) * w;
          let y = !0;
          for (const [E, I] of Dn) Math.hypot(L - E, u - I) < 4.7 && (y = !1);
          if (y) break;
          w -= 0.15;
        }
        return w;
      }),
      R = z.map((M, w) => {
        let P = 1 / 0;
        for (let L = -5; L <= 5; L++) {
          const u = w + L;
          u >= 0 && u < z.length && (P = Math.min(P, z[u]));
        }
        return P;
      }),
      V = R.map((M, w) => {
        let P = 0,
          L = 0;
        for (let u = -3; u <= 3; u++) {
          const y = w + u;
          y >= 0 && y < R.length && ((P += R[y]), L++);
        }
        return P / L;
      }),
      K = [],
      r0 = k.map((M, w) => _o(e + Math.cos(M) * V[w], c + Math.sin(M) * V[w], 0.55)),
      F0 = k.map((M, w) => {
        const P = e + Math.cos(M) * V[w],
          L = c + Math.sin(M) * V[w];
        return Po.some((u) => {
          const y = Math.hypot(P - u.x, L - u.z),
            E = on(u, P, L);
          return (y < $e.r + 0.5 && E > 0) || y < ls(u, P, L) + 0.5;
        });
      });
    k.forEach((M, w) => {
      if (r0[w]) return;
      const P = V[w],
        L = e + Math.cos(M) * P,
        u = c + Math.sin(M) * P,
        y = r0[w - 1] || r0[w + 1],
        E = !F0[w] && (w === 0 || w === k.length - 1 || (y && !ko(L, u))),
        I = E ? 4.2 : 2.5 + d() * 0.9,
        G = F0[w] ? 0.6 + (I - 2.5) * 0.5 : I;
      (K.push({
        p: [L, 0, u],
        r: [(d() - 0.5) * 0.08, d() * 6, (d() - 0.5) * 0.08],
        s: [E ? 1.25 : 0.9 + d() * 0.2, G, E ? 1.25 : 0.9 + d() * 0.2],
        c: d() < 0.5 ? 7228980 : 5980464,
      }),
        $(L, u, 0.45),
        t0(L, u, 0.5, G * 1.3),
        E &&
          o.add(new R0(0.32, 8, 6), s.vc, {
            pos: [L, G * 1.32 + 0.1, u],
            scale: [1, 0.85, 1.2],
            color: S.ivory,
          }));
    });
    const S0 = new pe(
      [
        [0, 0],
        [0.34, 0],
        [0.34, 1],
        [0, 1.3],
      ].map(([M, w]) => new Ot(M, w)),
      7,
    );
    (ut.stockade(K, e, c),
      o.addInst(S0, s.plain, K, { outline: $t }),
      o.addLow(
        new pe(
          [
            [0.34, 0],
            [0.34, 1],
            [0, 1.3],
          ].map(([M, w]) => new Ot(M, w)),
          5,
        ),
        K,
        G0,
      ));
    for (let M = 0; M < k.length - 1; M += 1) {
      if (r0[M] || r0[M + 1] || F0[M] || F0[M + 1]) continue;
      const w = k[M],
        P = k[M + 1],
        L = [e + Math.cos(w) * (V[M] + 0.3), 1.5, c + Math.sin(w) * (V[M] + 0.3)],
        u = [e + Math.cos(P) * (V[M + 1] + 0.3), 1.5, c + Math.sin(P) * (V[M + 1] + 0.3)];
      o.add(z0(0.05, 0.05, 4), s.vc, { matrix: U0(L, u), color: 7035458, outline: !1, cast: !1, min: 'mid' });
    }
    const q = (M, w) => [
      e + Math.cos(((M + v) * Math.PI) / 180) * w,
      c + Math.sin(((M + v) * Math.PI) / 180) * w,
    ];
    {
      const [M, w] = q(-30, 8.45);
      Be.push(na(M, w, 1.6, 11));
    }
    for (const [M, w] of [
      [-80, 8.4],
      [16, 14.6],
    ]) {
      let P = M;
      for (; P > M - 90 && ko(...q(P, w), 2.1);) P -= 6;
      const [L, u] = q(P, w);
      (ut.wagon(L, u, M > 0), $(L, u, 2.1), t0(L, u, 2, 3.4));
    }
    {
      const [M, w] = q(-105.5, 9.25);
      for (const [L, u] of [
        [-0.95, -0.95],
        [0.95, -0.95],
        [-0.95, 0.95],
        [0.95, 0.95],
      ])
        o.add(z0(0.13, 0.15, 6), s.vc, {
          pos: [M + L, 2.3, w + u],
          scale: [1, 4.6, 1],
          rot: [0, 0, 0],
          color: S.woodDark,
        });
      o.add(i0(2.6, 0.2, 2.6, 1.3), s.plank, { pos: [M, 3.2, w] });
      for (const L of [-1, 1])
        (o.add(i0(2.4, 0.1, 0.1), s.vc, { pos: [M, 4.1, w + L * 0.95], color: S.wood }),
          o.add(i0(0.1, 0.1, 2.4), s.vc, { pos: [M + L * 0.95, 4.1, w], color: S.wood }),
          o.add(z0(0.05, 0.05, 4), s.vc, {
            matrix: U0([M - 0.95, 0.4, w + L * 0.95], [M + 0.95, 3, w + L * 0.95]),
            color: S.wood,
          }));
      const P = [M - 1.35, w + 1.5];
      for (const L of [-0.3, 0.3])
        o.add(z0(0.05, 0.05, 4), s.vc, {
          matrix: U0([P[0] + L, 0, P[1]], [P[0] + L, 3.3, w + 0.95]),
          color: S.wood,
        });
      for (let L = 1; L < 7; L++) {
        const u = L / 7;
        o.add(i0(0.66, 0.06, 0.06), s.vc, {
          pos: [P[0], 3.3 * u, Dt(P[1], w + 0.95, u)],
          color: S.wood,
          outline: !1,
        });
      }
      (ut.watchtower(M, w), $(M, w, 1.4), t0(M, w, 1.5, 4.6));
    }
    {
      const [M, w] = q(176, 9.1);
      (o.add(z0(0.12, 0.14, 6), s.vc, { pos: [M, 3.5, w], scale: [1, 7, 1], color: 3811872 }),
        o.add(z0(0.05, 0.05, 5), s.vc, { matrix: U0([M, 6.7, w], [M + 2.1, 6.7, w]), color: 3811872 }),
        o.add(new R0(0.22, 8, 6), s.vc, { pos: [M, 7.1, w], scale: [1, 0.85, 1.25], color: S.ivory }));
      const P = lo('#9b251b', '#e7b460', '#f2d59a', '', !0, Ua);
      (Wo(P, 1.9, 4.2, 1, [M + 0.1, 6.65, w], 5.3), $(M, w, 0.4));
    }
    {
      const [M, w] = q(128, 8.3);
      (Ce(M, w, 1.1, 0.4), Ce(M + 1.25, w - 0.5, 0.9, -0.2), Ce(M + 0.1, w + 0.05, 0.75, 0.9, 1.1, !1));
      const [P, L] = q(110, 8.5);
      (o.add(i0(1.2, 0.6, 0.75), s.vc, { pos: [P, 0.3, L], rot: [0, 0.3, 0], color: 7027236 }),
        o.add(new $0(0.375, 0.375, 1.2, 10, 1, !1, 0, Math.PI), s.vc, {
          pos: [P, 0.6, L],
          rot: [0, 0.3, Math.PI / 2],
          color: 7027236,
        }),
        o.add(i0(1.24, 0.1, 0.79), s.vc, { pos: [P, 0.45, L], rot: [0, 0.3, 0], color: S.gold, outline: !1 }),
        $(P, L, 0.75));
      for (const [E, I] of [
        [-0.9, 0.9],
        [0.3, 1.1],
      ])
        (o.add(new R0(0.4, 10, 8), s.vc, {
          pos: [P + E, 0.28, L + I],
          scale: [1, 0.72, 0.85],
          color: 10257762,
        }),
          $(P + E, L + I, 0.38));
      const [u, y] = q(150, 9);
      (xn(u, y), xn(u + 0.9, y + 0.6, 0.85));
    }
    f0(e, c, n + 1.5);
  }
  const se = [],
    re = [],
    wn = [];
  {
    const e = [
      [mt.x, mt.z, 3.6, 2.6, 3.4, 0.2],
      [mt.x - 2.2, mt.z - 2.6, 2.6, 2.2, 2.4, 1.1],
      [mt.x - 2.5, mt.z + 2.6, 2.6, 1.9, 2.2, 2.3],
      [mt.x + 1.8, mt.z - 2.8, 1.5, 1.6, 1.4, 0.7],
      [mt.x + 2, mt.z + 2, 1.1, 1.25, 1, 1.9],
      [mt.x - 4.2, mt.z + 0.3, 2.4, 2.8, 2.4, 0.4],
    ];
    for (const [p, h, v, D, x, k] of e) {
      const z = Math.min(D, Fo(p, h, Math.max(v, x) * 0.6) / 1.75);
      (wn.push({ p: [p, z * 0.45, h], r: [0, k, 0], s: [v, z, x], c: 12106948 }),
        $(p, h, Math.min(v, x) * 0.95));
    }
    const c = Fo(mt.x, mt.z) < 3;
    (o.add(new R0(1.5, 14, 10), s.dark, {
      pos: [mt.x + 2.85, 0.35, mt.z + 0.5],
      rot: [0, -0.35, 0],
      scale: [0.55, c ? 0.95 : 1.35, 1.4],
      outline: !1,
      cast: !1,
    }),
      se.push({
        p: [mt.x + 2.5, c ? 1.25 : 2.4, mt.z + 0.2],
        r: [0.3, 0.8, 0.2],
        s: [1.4, c ? 0.5 : 0.7, 2.2],
        c: 16777215,
      }));
    const n = [];
    for (let p = 0; p < 14; p++) {
      const h = -0.9 + d() * 1.8,
        v = 3.6 + d() * 3,
        D = mt.x + 1 + Math.cos(h) * v,
        x = mt.z + Math.sin(h) * v;
      Math.hypot(D - To.wolfDen[0], x - To.wolfDen[1]) < 0.8 ||
        _o(D, x, 0.4) ||
        n.push({ p: [D, 0.06, x], r: [Math.PI / 2, d() * 6, 0], s: 0.8 + d() * 0.5 });
    }
    const i = bt([
      { g: new $0(0.045, 0.045, 0.6, 5), c: S.ivory },
      { g: new R0(0.08, 6, 4), m: Y([0.04, 0.3, 0]), c: S.ivory },
      { g: new R0(0.08, 6, 4), m: Y([-0.04, 0.3, 0]), c: S.ivory },
      { g: new R0(0.08, 6, 4), m: Y([0.04, -0.3, 0]), c: S.ivory },
      { g: new R0(0.08, 6, 4), m: Y([-0.04, -0.3, 0]), c: S.ivory },
    ]);
    (o.addInst(i, s.vc, n, { outline: $t, cast: !1 }),
      o.addLow(
        bt([
          { g: new $0(0.05, 0.05, 0.6, 4, 1, !0), c: S.ivory },
          { g: new R0(0.1, 4, 2), m: Y([0, 0.3, 0]), c: S.ivory },
          { g: new R0(0.1, 4, 2), m: Y([0, -0.3, 0]), c: S.ivory },
        ]),
        n,
      ));
    for (const [p, h, v] of [
      [mt.x + 4.6, mt.z - 2.4, 0.4],
      [mt.x + 6.6, mt.z + 3.2, 2.2],
    ])
      (o.add(new R0(0.22, 8, 6), s.vc, {
        pos: [p, 0.17, h],
        scale: [0.9, 0.8, 1.2],
        rot: [0, v, 0],
        color: S.ivory,
      }),
        o.add(i0(0.12, 0.08, 0.3), s.vc, {
          pos: [p + Math.sin(v) * 0.25, 0.1, h + Math.cos(v) * 0.25],
          rot: [0, v, 0],
          color: S.ivory,
        }));
    (f0(mt.x, mt.z, 6), f0(mt.x + 6.5, mt.z + 3.5, 3.2));
  }
  {
    const e = [];
    (f.add(vr(kt, d, Ct, o, s.vc)), yr(Oo(en(Yt), 3.4), e, wo, _o));
    for (let n = 0; n < 46; n++) {
      const i = d() * Math.PI * 2;
      if (Math.sin(i) < -0.6 && d() < 0.7) continue;
      const p = kt.r + 0.2 + d() * 1;
      e.push({
        p: [kt.x + Math.cos(i) * p, 0, kt.z + Math.sin(i) * p],
        r: [(d() - 0.5) * 0.3, d() * 6, (d() - 0.5) * 0.3],
        s: 0.8 + d() * 0.6,
        c: d() < 0.5 ? 11770466 : 10126418,
      });
    }
    {
      const n = It(7717);
      for (const i of Ko) {
        const p =
          so(i) === 'pond'
            ? [
                [30, 3.6],
                [95, 3.4],
                [150, 3.9],
                [215, 3.7],
                [330, 3.8],
              ]
            : so(i) === 'marsh'
              ? [
                  [10, 2.6],
                  [70, 3.4],
                  [130, 2.2],
                  [190, 3.6],
                  [250, 2.9],
                  [300, 4.2],
                  [0, 5.6],
                  [120, 5.4],
                  [220, 5.8],
                ]
              : [];
        for (const [h, v] of p) {
          const D = (h * Math.PI) / 180,
            x = i.x + Math.cos(D) * v,
            k = i.z + Math.sin(D) * v,
            z = 5 + ((n() * 4) | 0);
          for (let R = 0; R < z; R++) {
            const V = x + (n() - 0.5) * 1.1,
              K = k + (n() - 0.5) * 1.1;
            wo(V, K) < 3 ||
              e.push({
                p: [V, 0, K],
                r: [(n() - 0.5) * 0.35, n() * 6, (n() - 0.5) * 0.35],
                s: 0.7 + n() * 0.55,
                c: so(i) === 'marsh' ? (n() < 0.5 ? 9411162 : 8030800) : n() < 0.5 ? 11770466 : 10126418,
              });
          }
        }
      }
    }
    const c = bt([
      { g: new Z0(0.03, 1.4, 3), m: Y([0, 0.7, 0]), c: 16777215 },
      { g: new Z0(0.03, 1.1, 3), m: Y([0.12, 0.55, 0.05], [0, 0, -0.2]), c: 16777215 },
      { g: new Z0(0.03, 1.2, 3), m: Y([-0.1, 0.6, -0.04], [0.15, 0, 0.18]), c: 16777215 },
      { g: new $0(0.055, 0.055, 0.28, 5), m: Y([0, 1.1, 0]), c: 5913124 },
    ]);
    (o.addInst(c, s.vc, e, { cast: !1 }),
      o.addLow(
        bt([
          { g: new Z0(0.035, 1.4, 3, 1, !0), m: Y([0, 0.7, 0]), c: 16777215 },
          { g: new Z0(0.035, 1.15, 3, 1, !0), m: Y([0.11, 0.57, 0.05], [0, 0, -0.2]), c: 16777215 },
          { g: new $0(0.055, 0.055, 0.28, 4, 1), m: Y([0, 1.1, 0]), c: 5913124 },
        ]),
        e,
      ),
      $(kt.x, kt.z, kt.r),
      f0(kt.x, kt.z, kt.r + 1.5));
  }
  yield;
  {
    let K = function (q, M, w, P, L) {
      const u = -P,
        y = w,
        E = Math.atan2(-y, u);
      for (const [I, G] of [
        [-L / 2, -0.55],
        [0.5, L / 2 - 0.3],
      ]) {
        const X = Math.max(1, Math.round((G - I) / 0.62));
        for (let W = 0; W < X; W++) {
          const c0 = I + ((W + 0.5) * (G - I)) / X,
            l0 = q + u * c0,
            O0 = M + y * c0;
          if (wo(l0, O0) < 3) continue;
          const _0 = 0.5 + d() * 0.5 - (W === 0 || W === X - 1 ? 0.2 : 0);
          (o.add(i0((G - I) / X + 0.05, _0, 0.55), s.vc, {
            pos: [l0, _0 / 2, O0],
            rot: [0, E + (d() - 0.5) * 0.08, 0],
            color: d() < 0.5 ? S.stone : S.stoneDark,
          }),
            d() < 0.55 &&
              o.add(i0((G - I) / X - 0.05, 0.08, 0.5), s.vc, {
                pos: [l0, _0 + 0.04, O0],
                rot: [0, E, 0],
                color: S.snow,
                outline: !1,
                cast: !1,
                min: 'mid',
              }));
        }
        for (let W = I + 0.3; W <= G - 0.25 + 1e-6; W += 0.7) {
          const c0 = q + u * W,
            l0 = M + y * W;
          Ht(c0, l0, 0.4) && $(c0, l0, 0.4);
        }
      }
      for (let I = 0; I < 3; I++)
        o.add(x, s.vc, {
          pos: [q + u * (d() - 0.5) * 0.8 + w * 0.5, 0.1, M + y * (d() - 0.5) * 0.8 + P * 0.5],
          rot: [d(), d() * 6, 0],
          scale: [1.1, 0.7, 0.9],
          color: S.stoneDark,
          outline: !1,
          cast: !1,
          min: 'mid',
        });
      (t0(q, M, L * 0.45, 1), f0(q, M, L / 2 + 0.4));
    };
    const e = (q, M, w) => {
        const [P, L] = q[M],
          [u, y] = q[M + 1],
          E = Math.hypot(u - P, y - L),
          I = (u - P) / E,
          G = (y - L) / E;
        return { x: P + (u - P) * w, z: L + (y - L) * w, dx: I, dz: G, nx: -G, nz: I, L: E };
      },
      c = (q, M, w) => [q.x + q.dx * M + q.nx * w, q.z + q.dz * M + q.nz * w],
      n = (q) => Math.atan2(-q.dz, q.dx),
      i = (q, M) => Math.min(...Mo.map(([w, P]) => Math.hypot(q - w, M - P))),
      p = (q, M) => Math.hypot(q - qt[0], M - qt[1]),
      h = (q, M, w, P = 0.3) => {
        for (const L of e0) if (Math.hypot(q - L.x, M - L.z) < L.r + w + P) return !1;
        return !0;
      },
      v = (q, M) => {
        const w = q + d() * (M - q);
        return new vt(w, w, w * (0.97 + d() * 0.06)).getHex();
      },
      D = [],
      x = new ue(0.3, 0),
      k = 14,
      z = xe.length ? kr(k, Ct) : null;
    for (const q of xe) {
      const M = { x: q.x, z: q.z, dx: q.dx, dz: q.dz, nx: -q.dz, nz: q.dx },
        w = Y([q.x, 0, q.z], [0, n(M), 0]),
        P = 8.6,
        L = 3.3;
      zr({ B: o, vc: s.vc, deck: z, par: w, R: d, n: k, length: P, width: L, matBetween: U0 });
      for (const u of [-1, 1]) {
        for (const y of [-P / 2 + 0.35, 0, P / 2 - 0.35]) {
          const [E, I] = c(M, y, u * L);
          Ht(E, I, 0.2) && $(E, I, 0.2);
        }
        for (const y of [-1, 1]) {
          const [E, I] = c(M, y * (P / 2 + 0.35), u * (L + 0.15));
          Ht(E, I, 0.45) && $(E, I, 0.45);
        }
      }
      (t0(q.x, q.z, 3.2, 0.5), f0(q.x, q.z, P / 2 + 1.2), D.push([q.x, q.z, 7]));
    }
    const R = [
      ['east', 2, 0.5],
      ['west', 3, 0.55],
    ];
    for (const [q, M, w] of R) {
      const P = Pt.find((y) => y.id === q);
      if (!P || M >= P.pts.length - 1) continue;
      const L = e(P.pts, M, w),
        u = {
          1: [
            [-3.6, 1.5, 1, 0],
            [0.1, 2.2, 1.35, 0],
            [3.9, 1.6, 1, 0],
            [1.6, 1.8, 1.7, 2.6],
            [-2, 1.3, 1.2, 2.8],
          ],
          [-1]: [
            [-2.3, 2, 1.25, 0],
            [2, 1.7, 1.15, 0],
            [5.4, 1.1, 0.8, 0],
            [-0.4, 1.7, 1.6, 2.7],
            [3.6, 1.2, 1.1, 2.6],
          ],
        };
      for (const y of [-1, 1])
        for (const [E, I, G, X] of u[y]) {
          const W = 0.92 * I,
            [c0, l0] = c(L, E, y * (fn + W + 0.15 + X));
          !Ht(c0, l0, W) ||
            Bt(c0, l0) < Wt + W ||
            (re.push({
              p: [c0, I * G * 0.32, l0],
              r: [d() * 0.3, d() * 6, d() * 0.3],
              s: [I * (1 + d() * 0.15), I * G, I * (1 + d() * 0.15)],
              c: v(0.86, 1.02),
            }),
            X === 0 && E < -2 && !ko(c0, l0, 1) && ut.marker(q, c0, l0, 0.73 * I * G, y > 0 ? 0.83 : 1.06),
            $(c0, l0, W));
        }
      for (let y = 0; y < 6; y++) {
        const E = y % 2 ? 1 : -1,
          [I, G] = c(L, (d() - 0.5) * 9, E * (3 + d() * 0.5));
        wo(I, G) < 2.95 ||
          o.add(x, s.vc, {
            pos: [I, 0.08, G],
            rot: [d(), d() * 6, 0],
            scale: [1 + d() * 0.6, 0.6, 1 + d() * 0.4],
            color: S.stoneDark,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
      }
      D.push([L.x, L.z, 8]);
    }
    {
      const q = Pt.find((M) => M.id === 'south');
      if (q) {
        const M = e(q.pts, 1, 0.5),
          w = n({ dx: M.nx, dz: M.nz }),
          P = Sr(o, s.vc, U0),
          L = [
            [3.3, 6],
            [9.2, 11.6],
            [14.8, 16],
            [-3.3, -5.9],
            [-9.1, -11.4],
          ];
        for (const [u, y] of L) {
          const E = Math.max(2, Math.round(Math.abs(y - u) / 0.5));
          for (let X = 0; X <= E; X++) {
            const W = Dt(u, y, X / E);
            if (X > 0 && X < E && d() < 0.14) continue;
            const [c0, l0] = c(M, (d() - 0.5) * 0.12, W),
              O0 = X === 0 && Math.abs(u) < 3.5,
              _0 = O0 ? 3.2 : 1.5 + d() * 1 - (X === E ? 0.6 : 0),
              W0 = (d() - 0.5) * 0.16 + (X === E ? Math.sign(y - u) * 0.35 : 0),
              j0 = Y([c0, 0, l0], [W0, w, (d() - 0.5) * 0.12, 'YXZ']);
            P.stake(j0, _0, O0, d() < 0.5);
          }
          P.brace(c(M, -0.21, u), c(M, -0.21, y), Math.abs(y) > 12);
          for (let X = 0; X <= 1 + 1e-6; X += 0.8 / Math.abs(y - u)) {
            const [W, c0] = c(M, 0, Dt(u, y, Math.min(1, X)));
            Ht(W, c0, 0.32) && $(W, c0, 0.32);
          }
          const [I, G] = c(M, 0, (u + y) / 2);
          ((u === -9.1 || u === 3.3) && ut.wreck(I, G, w, u > 0 ? 0.87 : 1.08, Fo(I, G, 1.5)),
            f0(I, G, Math.abs(y - u) / 2 + 0.6),
            t0(I, G, Math.abs(y - u) / 2 + 0.4, 2));
        }
        for (const [u, y] of [
          [7.6, 0.4],
          [-7.4, -0.3],
          [12.9, 0.9],
        ]) {
          const [E, I] = c(M, 0.8, u);
          P.fallen(E, I, y);
        }
        D.push([M.x, M.z, 9]);
      }
    }
    for (const [q, M] of jn) for (const [w, P] of [q, M]) D.push([w, P, 6]);
    const V = (q, M, w = 0) =>
        D.some(([P, L, u]) => Math.hypot(q - P, M - L) < u + w) ||
        be(q, M, 2 + w) ||
        cs() < 3 + w ||
        (St && _e(q, M) < 2.9 + w),
      r0 = Pt;
    for (const q of r0)
      for (let M = 1; M < q.pts.length - 1; M += 2) {
        const w = La(q.pts, M);
        if (!w) continue;
        const P = q.pts[M][0] + w[0] * 4.4,
          L = q.pts[M][1] + w[1] * 4.4;
        i(P, L) < 9 ||
          p(P, L) < 10 ||
          Bt(P, L) < Wt + 2.5 ||
          V(P, L, 2) ||
          !h(P, L, 2.2) ||
          (K(P, L, w[0], w[1], 4.4),
          ut && !ko(P, L, 1.8) && ut.marker(q.id, P + w[1] * 1.28, L - w[0] * 1.28, 0.16, 0.83));
      }
    let F0 = 1;
    for (const q of r0)
      for (let M = 0; M < q.pts.length - 1; M++) {
        const w = e(q.pts, M, 0.5);
        if (w.L < 11) continue;
        F0 = -F0;
        const [P, L] = c(w, 0, F0 * 3.7);
        if (i(P, L) < 9 || p(P, L) < 11 || Bt(P, L) < Wt + 2 || V(P, L) || !h(P, L, 1.8)) continue;
        for (let E = 0; E < 6; E++) {
          const I = -1.5 + E * 0.6,
            [G, X] = c(w, I, F0 * (3.7 + (d() - 0.5) * 0.1));
          if (wo(G, X) < 3.2) continue;
          const W = 1.2 + d() * 0.5 - (E === 5 ? 0.4 : 0);
          ut && E === 0 && !ko(G, X, 1) && (q.id !== 'west' || M < 3) && ut.marker(q.id, G, X, 0, 0.78);
          const c0 = Y([G, 0, X], [F0 * 0.12, n(w), (d() - 0.5) * 0.1, 'YXZ']);
          (o.add(z0(0.12, 0.14, 5), s.vc, {
            parent: c0,
            pos: [0, W / 2, 0],
            scale: [1, W, 1],
            color: d() < 0.5 ? 7228980 : 5980464,
          }),
            o.add(new Z0(0.13, 0.3, 5), s.vc, {
              parent: c0,
              pos: [0, W + 0.14, 0],
              color: 8018492,
              outline: !1,
              min: 'mid',
            }));
        }
        const u = c(w, -1.5, F0 * 3.7),
          y = c(w, 1.5, F0 * 3.7);
        (ut == null || ut.fence(q.id, P, L, n(w), F0),
          o.add(z0(0.05, 0.05, 4), s.vc, {
            matrix: U0([u[0], 0.85, u[1]], [y[0], 0.85, y[1]]),
            color: 7035458,
            outline: !1,
            cast: !1,
            min: 'mid',
          }));
        for (const E of [-1.2, 0, 1.2]) {
          const [I, G] = c(w, E, F0 * 3.7);
          Ht(I, G, 0.3) && $(I, G, 0.3);
        }
        (f0(P, L, 2), t0(P, L, 1.6, 1.5));
      }
    for (const q of r0) {
      let M = 1,
        w = 3 + d() * 3;
      for (const P of Oo(q.pts, 0.75)) {
        if (P.s < w) continue;
        const L = 3 + Math.floor(d() * 3);
        ((M = -M), (w = P.s + L * 0.75 + 4 + d() * 4));
        for (let u = 0; u < L; u++) {
          const y = P.x + P.dx * u * 0.75,
            E = P.z + P.dz * u * 0.75,
            I = M * (3 + d() * 0.15),
            G = y - P.dz * I,
            X = E + P.dx * I;
          wo(G, X) < 2.95 ||
            i(G, X) < 7 ||
            p(G, X) < 8.5 ||
            Bt(G, X) < Wt + 1.2 ||
            V(G, X, -2) ||
            !h(G, X, 0.3, 0) ||
            o.add(x, s.vc, {
              pos: [G, 0.07, X],
              rot: [0, d() * 6, 0],
              scale: [0.95 + d() * 0.3, 0.5, 0.75],
              color: d() < 0.3 ? S.stoneLight : S.stone,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
        }
      }
    }
    const S0 = (q, M, w, P, L = []) => {
      for (let u = w; u < w + 8; u += 0.25)
        for (let y = q; y <= M; y += 3) {
          const E = uo(y, u);
          if (Ht(E[0], E[1], P) && L.every((I) => Math.hypot(E[0] - I[0], E[1] - I[1]) > 3)) return E;
        }
      return null;
    };
    {
      const q = S0(100, 116, 8.5, 0.35),
        M = S0(78, 135, 9, 0.9, q ? [q] : []);
      if (M) {
        const [w, P] = M,
          L = me.yaw,
          u = Y([w, 0, P], [0, L, 0]);
        (o.add(new R0(0.85, 10, 7), s.vc, {
          parent: u,
          pos: [0, 0.22, 0],
          scale: [1, 0.42, 1.25],
          color: S.stoneDark,
        }),
          o.add(new R0(0.3, 8, 6), s.vc, {
            parent: u,
            pos: [0, 0.32, 1.1],
            scale: [0.9, 0.8, 1.1],
            color: S.stoneDark,
          }),
          o.add(i0(1.05, 1.9, 0.3), s.vc, { parent: u, pos: [0, 1.38, 0], color: S.stone }),
          o.add(i0(0.62, 1.3, 0.04), s.vc, { parent: u, pos: [0, 1.36, 0.16], color: 5920334, outline: !1 }),
          o.add(i0(1.25, 0.32, 0.42), s.vc, { parent: u, pos: [0, 2.46, 0], color: S.stoneLight }),
          o.add(i0(1.05, 0.08, 0.36), s.vc, {
            parent: u,
            pos: [0, 2.66, 0],
            color: S.snow,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
          $(w, P, 0.9),
          t0(w, P, 1, 2.6));
      }
      if (q) {
        const [w, P] = q;
        (o.add(z0(0.13, 0.17, 6), s.vc, { pos: [w, 4, P], scale: [1, 8, 1], color: S.redDark }),
          o.add(new Z0(0.2, 0.5, 6), s.vc, { pos: [w, 8.25, P], color: S.gold }),
          o.add(z0(0.05, 0.05, 5), s.vc, { matrix: U0([w, 7.6, P], [w - 1.85, 7.6, P]), color: S.woodDark }),
          o.add(z0(0.3, 0.38, 7), s.vc, { pos: [w, 0.2, P], scale: [1, 0.4, 1], color: S.stoneDark }),
          Wo(
            lo('#b3262a', '#e0b048', '#f0c860', '令', !1),
            1.6,
            3.8,
            -1,
            [w, 7.55, P],
            7.7,
            m == null ? void 0 : m.banner(),
          ),
          $(w, P, 0.35),
          t0(w, P, 0.5, 8));
      }
    }
    {
      const q = Pt.find((M) => M.id === 'south');
      if (q) {
        const [M, w] = q.pts[0];
        (sa(M + 8, w + 4.6, -0.45, !0, !1),
          ut.wreck(M + 7.36, w + 4.35, -0.45, 0.95, Fo(M + 7.36, w + 4.35, 1.5)),
          Ce(M + 4.6, w + 6.6, 0.95, 0.5),
          Ce(M + 3.3, w + 7.7, 0.8, -0.3),
          xn(M + 7.8, w + 1.2, 0.9),
          gn(M - 5.6, w + 5.4, 0.35, 2.6, !0),
          ut.wreck(M - 5.6, w + 5.4, 0.35, 0.72, Fo(M - 5.6, w + 5.4, 1.5)));
      }
    }
  }
  yield;
  const Ae = [];
  {
    const e = (x, k, z) => {
        x.fillStyle = '#e4ded0';
        for (const R of [-1, 1])
          (x.beginPath(),
            x.moveTo(k + R * 22, z - 18),
            x.quadraticCurveTo(k + R * 58, z - 30, k + R * 50, z - 74),
            x.quadraticCurveTo(k + R * 44, z - 40, k + R * 14, z - 30),
            x.closePath(),
            x.fill());
        (x.beginPath(),
          x.ellipse(k, z - 6, 30, 30, 0, 0, Math.PI * 2),
          x.fill(),
          x.fillRect(k - 17, z + 14, 34, 22),
          (x.fillStyle = '#1a0d0c'));
        for (const R of [-1, 1])
          (x.beginPath(), x.ellipse(k + R * 12, z - 4, 8, 10, 0, 0, Math.PI * 2), x.fill());
        (x.beginPath(), x.moveTo(k - 4, z + 12), x.lineTo(k + 4, z + 12), x.lineTo(k, z + 4), x.fill());
        for (let R = -2; R <= 2; R++) x.fillRect(k + R * 7 - 1, z + 22, 2, 14);
        ((x.strokeStyle = '#e4ded0'),
          (x.lineWidth = 8),
          (x.lineCap = 'round'),
          x.beginPath(),
          x.moveTo(k - 44, z + 66),
          x.lineTo(k + 44, z + 112),
          x.moveTo(k + 44, z + 66),
          x.lineTo(k - 44, z + 112),
          x.stroke());
      },
      c = (x, k) => {
        const z = lo(k, '#140b0a', '#e4ded0', '', !0, x),
          R = z.image,
          V = R.getContext('2d'),
          K = It(5150);
        V.globalCompositeOperation = 'destination-out';
        for (let r0 = 0; r0 < 9; r0++)
          (V.beginPath(),
            V.ellipse(10 + K() * 90, 40 + K() * 260, 3 + K() * 7, 4 + K() * 12, K() * 3, 0, 6.283),
            V.fill());
        (V.beginPath(), V.moveTo(0, 320));
        for (let r0 = 0; r0 <= 128; r0 += 8) V.lineTo(r0, 286 + K() * 34);
        return (
          V.lineTo(128, 320),
          V.closePath(),
          V.fill(),
          (V.globalCompositeOperation = 'source-over'),
          (z.needsUpdate = !0),
          z
        );
      },
      n = (() => {
        const x = Ft(256, 256),
          k = x.getContext('2d');
        return (ts(k, 128, 128, 40, !0), _t(x, !1));
      })(),
      i = {
        east: { tex: () => c(e, '#5e1714'), seed: 1.3 },
        west: { tex: () => c(Ua, '#2a1414'), seed: 4.1 },
        south: { tex: () => c(e, '#4a1210'), seed: 2.7 },
      },
      p = (x, k, z) => {
        const R = Math.atan2(z.pts[1][1] - k, z.pts[1][0] - x),
          V = e0.filter((F0) => Math.hypot(F0.x - x, F0.z - k) < 1.5),
          K = [],
          r0 = (F0, S0, q, M, w = 2.4, P = !1) => {
            for (const L of P ? [S0, S0 - 0.9, S0 + 1.1, S0 + 3, S0 + 5] : [S0, S0 - 0.9, S0 + 1.1])
              for (let u = 0; u <= (P ? 60 : 30); u++) {
                const y = R + ((F0 + (u % 2 ? 1 : -1) * Math.ceil(u / 2) * 6) * Math.PI) / 180,
                  E = x + Math.cos(y) * L,
                  I = k + Math.sin(y) * L;
                if (
                  !(wo(E, I) < M || Bt(E, I) < Wt + 1) &&
                  !(St && _e(E, I) < q + 1.15) &&
                  !(
                    P &&
                    (ko(E, I, 1.2) || Po.some((G) => on(G, E, I) > 0.5 && Math.hypot(E - G.x, I - G.z) < 19))
                  ) &&
                  !e0.some((G) => !V.includes(G) && Math.hypot(E - G.x, I - G.z) < G.r + q + 0.3) &&
                  !K.some(([G, X, W]) => Math.hypot(E - G, I - X) < (W === w ? w : 2.4))
                )
                  return (K.push([E, I, w]), [E, I]);
              }
            return null;
          };
        return {
          banners: [r0(150, 7.4, 0.5, 3.6, 6, !0), r0(-150, 7.4, 0.5, 3.6, 6, !0)].filter(Boolean),
          totems: [r0(140, 3.3, 0.4, 2.2), r0(-140, 3.3, 0.4, 2.2)].filter(Boolean),
          torches: [r0(80, 5, 0.3, 2.8), r0(-80, 5, 0.3, 2.8), r0(180, 4.6, 0.3, 2.8)].filter(Boolean),
        };
      },
      h = bt([
        { g: new R0(0.3, 10, 8), m: Y([0, 0, 0], null, [1, 0.9, 1.05]), c: S.ivory },
        { g: new Jt(0.34, 0.2, 0.3), m: Y([0, -0.22, 0.08]), c: S.ivory },
        { g: new R0(0.075, 6, 4), m: Y([-0.11, 0, 0.26]), c: S.black },
        { g: new R0(0.075, 6, 4), m: Y([0.11, 0, 0.26]), c: S.black },
        { g: new Gt(0.36, 0.07, 5, 10, Math.PI * 0.75), m: Y([-0.5, 0.12, 0], [0, 0, 0.2]), c: 13616038 },
        {
          g: new Gt(0.36, 0.07, 5, 10, Math.PI * 0.75),
          m: Y([0.5, 0.12, 0], [0, Math.PI, 0.2]),
          c: 13616038,
        },
      ]);
    let v = null;
    const D = () =>
      (v ??= bt([
        { g: new R0(0.3, 6, 4), m: Y([0, 0, 0], null, [1, 0.9, 1.05]), c: S.ivory },
        { g: new Jt(0.34, 0.2, 0.3), m: Y([0, -0.22, 0.08]), c: S.ivory },
        { g: new Jt(0.1, 0.1, 0.06), m: Y([-0.11, 0, 0.27]), c: S.black },
        { g: new Jt(0.1, 0.1, 0.06), m: Y([0.11, 0, 0.27]), c: S.black },
        { g: new Gt(0.36, 0.07, 3, 5, Math.PI * 0.75), m: Y([-0.5, 0.12, 0], [0, 0, 0.2]), c: 13616038 },
        { g: new Gt(0.36, 0.07, 3, 5, Math.PI * 0.75), m: Y([0.5, 0.12, 0], [0, Math.PI, 0.2]), c: 13616038 },
      ]));
    Pt.forEach((x, k) => {
      const [z, R] = x.pts[0];
      f0(z + 4.5, R + 4.5, 3.2);
      const V = { ...(i[x.id] || i.south), ...p(z, R, x) },
        K = V.tex(),
        r0 = ht(16777215, { map: K, side: va, alphaTest: 0.5, emissive: 0 }),
        F0 = new Kt();
      ((F0.name = 'spawn-' + x.id),
        f.add(F0),
        V.banners.forEach(([u, y], E) => {
          const I = Math.atan2(R - y, z - u),
            G = me.right(z - u, R - y) > 0 ? 1 : -1;
          o.add(z0(0.12, 0.15, 6), s.vc, { pos: [u, 3.7, y], scale: [1, 7.4, 1], color: 3023388 });
          const X = G * me.downZ,
            W = -G * me.downX;
          (o.add(z0(0.05, 0.05, 5), s.vc, {
            matrix: U0([u, 6.9, y], [u + X * 1.9, 6.9, y + W * 1.9]),
            color: 3023388,
          }),
            o.add(h, s.vc, { pos: [u, 7.65, y], rot: [0, -I + Math.PI / 2, 0], scale: 0.9, lo: D }));
          const c0 = Wo(K, 1.85, 4.3, 1, [u, 6.85, y], V.seed + E * 2.2, r0);
          ((c0.rotation.y = -Math.atan2(W, X)),
            Ht(u, y, 0.3) && u > Vt.minX - 1 && u < Vt.maxX + 1 && y > Vt.minZ - 1 && y < Vt.maxZ + 1
              ? $(u, y, 0.3)
              : f0(u, y, 0.6));
        }),
        V.totems.forEach(([u, y]) => {
          const E = Math.atan2(R - y, z - u),
            I = Math.min(1, (Fo(u, y, 0.5) - 0.25) / 2.9);
          (o.add(z0(0.09, 0.12, 6), s.vc, { pos: [u, 1.35 * I, y], scale: [1, 2.7 * I, 1], color: 3811872 }),
            o.add(i0(1.1, 0.1, 0.1), s.vc, {
              pos: [u, 2.1 * I, y],
              rot: [0, -E + Math.PI / 2, 0.15],
              color: 3811872,
            }),
            o.add(h, s.vc, { pos: [u, 2.85 * I, y], rot: [0.15, -E + Math.PI / 2, 0], lo: D }));
          for (const G of [-1, 1])
            o.add(i0(0.14, 0.9 * I, 0.03), s.vc, {
              pos: [
                u + Math.cos(E + Math.PI / 2) * G * 0.5,
                1.6 * I,
                y + Math.sin(E + Math.PI / 2) * G * 0.5,
              ],
              rot: [0, -E, 0.1 * G],
              color: G > 0 ? 8003096 : 2759190,
              outline: !1,
              cast: !1,
            });
          (o.add(z0(0.25, 0.32, 7), s.vc, { pos: [u, 0.1, y], scale: [1, 0.2, 1], color: 4867136 }),
            f0(u, y, 0.8));
        }));
      const S0 = V.torches.map(
          ([u, y]) => (
            o.add(z0(0.07, 0.09, 5), s.vc, { pos: [u, 1.05, y], scale: [1, 2.1, 1], color: 3811872 }),
            o.add(new $0(0.26, 0.14, 0.32, 8, 1, !0), s.vc, { pos: [u, 2.2, y], color: S.iron, outline: $t }),
            o.add(new io(0.24, 8), nt, {
              pos: [u, 2.32, y],
              rot: [-Math.PI / 2, 0, 0],
              outline: !1,
              cast: !1,
            }),
            f0(u, y, 0.5),
            [u, 2.28, y]
          ),
        ),
        q = S0.map(() => d() * 10),
        M = () => L.a;
      S0.forEach((u, y) =>
        [
          [1, 0],
          [0.72, 1],
          [0.42, 2],
        ].forEach(([E, I]) => Ie(I, u[0], u[1], u[2], 0.5 * E, q[y], 0.9, null, M)),
      );
      const w = new xo({
          map: n,
          color: 0,
          transparent: !0,
          blending: ya,
          depthWrite: !1,
          polygonOffset: !0,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
        P = new xt(new At(6.4, 6.4), w);
      ((P.rotation.x = -Math.PI / 2),
        P.position.set(z, 0.04, R),
        (P.visible = !1),
        F0.add(P),
        f0(z, R, dn + 0.8));
      const L = {
        x: z,
        z: R,
        lane: x.id,
        on: !1,
        incoming: !1,
        a: 0,
        dirty: !0,
        update(u, y) {
          const E = L.on ? (L.incoming ? 0.24 : 1) : 0;
          L.a !== E && ((L.a += Math.sign(E - L.a) * Math.min(Math.abs(E - L.a), u * 2.5)), (L.dirty = !0));
          const I = L.a,
            G = 0.78 + 0.22 * Math.sin(y * 5.2 + k);
          if (L.dirty || I > 0) {
            const X = I * G;
            (r0.emissive.setRGB(0.21 * X, 0.036 * X, 0.009 * X),
              w.color.setRGB(0.86 * X, 0.17 * X, 0.035 * X),
              (P.visible = I > 0.01),
              (L.dirty = !1));
          }
        },
      };
      Ae.push(L);
    });
  }
  yield;
  function Ze(e, c, n, i) {
    if (
      eo(e, c) < i ||
      (St && _e(e, c) < 1.66 + n) ||
      !Ht(e, c, n + 0.6) ||
      Math.hypot(e - Et.x, c - Et.z) < Et.r + 1 + n ||
      Math.hypot(e - Lt.x, c - Lt.z) < Lt.r + 1.5 + n ||
      (c < -29 && Math.abs(e) < Io.halfWidth + 4) ||
      Bt(e, c) < Wt + n + 0.4
    )
      return !1;
    for (const [p, h] of Dn) if (Math.hypot(e - p, c - h) < 4 + n + 0.2) return !1;
    for (const [p, h] of _a) if (Math.hypot(e - p, c - h) < 3 + n) return !1;
    for (const p of e0) if (Math.hypot(e - p.x, c - p.z) < p.r + n + 0.6) return !1;
    for (const p of J)
      if (Math.hypot(e - fo(e, p.minX, p.maxX), c - fo(c, p.minZ, p.maxZ)) < n + 0.8) return !1;
    return !0;
  }
  const Le = (e, c) => e > Vt.minX - 1 && e < Vt.maxX + 1 && c > Vt.minZ - 1 && c < Vt.maxZ + 1;
  (yield, St && (_ = It(3051395533)));
  const Ao = [],
    ce = [],
    Lo = [],
    Ue = (e, c, n, i, p) => {
      const h = { p: [e, 0, c], r: [0, d() * Math.PI * 2, 0], s: i, c: p };
      ko(e, c, 1.7 * i) ||
        ((n === 0 ? Ao : n === 1 ? ce : Lo).push(h),
        Le(e, c) ? $(e, c, 0.6 * Math.max(1, i)) : f0(e, c, 1.2));
    };
  function Ss(e, c, n) {
    return [{ x: qt[0], z: qt[1], r: pc }, vo].some((i) => {
      const p = e - i.x,
        h = c - i.z,
        v = (p + h) * Math.SQRT1_2,
        D = (p - h) * Math.SQRT1_2;
      return v > -i.r && v < i.r + 6.6 * n && Math.abs(D) < i.r + 1.7 * n;
    });
  }
  function Ps(e, c, n) {
    return Ko.some((i) => {
      const p = e - i.x,
        h = c - i.z,
        v = Math.hypot(p, h);
      return v < i.r + 5 + 1.7 * n && (p + h) / (Math.SQRT2 * (v || 1)) > 0.35;
    });
  }
  const Zo = (e, c) => {
    const n = e + d() * (c - e);
    return new vt(n, n, n * (0.97 + d() * 0.06));
  };
  for (let e = -55; e <= -13; e += 2.9)
    for (let c = 1; c <= 44; c += 2.9) {
      const n = e + (d() - 0.5) * 2.2,
        i = c + (d() - 0.5) * 2.2;
      Ze(n, i, 0.7, 5) && (d() < 0.12 || Ue(n, i, d() < 0.9 ? 0 : 2, 0.9 + d() * 0.45, Zo(0.82, 1)));
    }
  {
    let e = 0,
      c = 0;
    for (; e < 26 && c++ < 4e3;) {
      const n = -54 + d() * 108,
        i = -33 + d() * 87;
      if ((n < -13 && i > 0 && i < 45) || !Ze(n, i, 0.7, 5)) continue;
      let p = !1;
      for (const D of [...Ao, ...ce, ...Lo])
        if (Math.hypot(D.p[0] - n, D.p[2] - i) < 6) {
          p = !0;
          break;
        }
      if (p) continue;
      const h = d(),
        v = h < 0.6 ? 0 : h < 0.85 ? 1 : 2;
      (Ue(n, i, v, 0.85 + d() * 0.4, v === 1 ? Zo(0.85, 1.05) : Zo(0.82, 1)), e++);
    }
  }
  St &&
    Pr(
      (e, c, n, i) => {
        Math.abs(e) > 78.75 ||
          c < -31 ||
          c > 91 ||
          Math.hypot(e, c + 6) < 8.65 ||
          Ss(e, c, i) ||
          Ps(e, c, i) ||
          ko(e, c, 1.7 * i) ||
          (Ze(e, c, Math.max(0.92, 0.83 * i), 3.36 + 0.66 * i) && Ue(e, c, n, i, Zo(0.84, 1.02)));
      },
      void 0,
    );
  const ra = St ? 103 : 82,
    ca = St ? 4.1 : 3.3;
  for (let e = -ra; e <= ra; e += ca)
    for (let c = -30; c <= (St ? 110 : 84); c += ca) {
      const n = e + (d() - 0.5) * 2.6,
        i = c + (d() - 0.5) * 2.6,
        p = Math.abs(n);
      if (
        !(St ? p >= 83 || i >= 96 : (n < 0 ? p >= 58 : p >= 60) || i >= 60) ||
        i < -24 ||
        eo(n, i) < 4 ||
        d() < 0.12
      )
        continue;
      const v = d(),
        D = v < 0.82 ? 0 : v < 0.94 ? 1 : 2;
      Ue(n, i, D, 1 + d() * 0.55, Zo(0.78, 1));
    }
  yield;
  const Uo = (Tt == null ? void 0 : Tt.emitters) ?? [];
  if (te)
    for (let e = 0; e < Ao.length; e += 6) {
      const {
        p: [c, , n],
        s: i,
      } = Ao[e];
      Le(c, n) && Uo.push({ x: c, y: 3.7 * i, z: n, kind: 'bough' });
    }
  const la = [];
  {
    const e = It(6151),
      c = new Set(e0.filter((M) => ln.some((w) => M.x === w.x && M.z === w.z))),
      n = new Set(O.map((M) => `${M.x},${M.z},${M.r}`)),
      i = (M, w, P, L = !1, u = !1) =>
        Ht(M, w, P, 0.1) &&
        !_o(M, w, P + 0.05) &&
        (L || Bt(M, w) > Wt + P + 0.2) &&
        (!St || _e(M, w) > P + 1.15) &&
        !e0.some(
          (y) =>
            !c.has(y) &&
            !(u && y.r >= 5 && !n.has(`${y.x},${y.z},${y.r}`)) &&
            Math.hypot(M - y.x, w - y.z) < y.r + P + 0.15,
        ) &&
        !J.some((y) => ke(M, w, y) < P + 0.3) &&
        M > Vt.minX - 4 &&
        M < Vt.maxX + 4 &&
        w > Vt.minZ &&
        w < Vt.maxZ + 4,
      p = (M, w, P, L, u = 60, y = !1) => {
        for (const E of [P, P + 0.6, P + 1.2])
          for (let I = 0; I <= u / 5; I++)
            for (const G of I ? [1, -1] : [1]) {
              const X = ((w + G * I * 5) * Math.PI) / 180,
                W = M.x + Math.cos(X) * E,
                c0 = M.z + Math.sin(X) * E;
              if (i(W, c0, L, y)) return [W, c0, X];
            }
        return null;
      },
      h = (M, w, P) => new Jt(M, w, P),
      v = (M, w, P) => ({
        par: Y([M, 0, w], [0, P, 0]),
        w: (L, u) => [M + L * Math.cos(P) + u * Math.sin(P), w - L * Math.sin(P) + u * Math.cos(P)],
      }),
      D = {
        herb: ['藥鋪', '#24452e', '#d8b866', '#f0dca0'],
        book: ['書坊', '#1f2e58', '#d8ae4a', '#ecc764'],
        arms: ['兵器', '#2a1c18', '#c0392b', '#e8d5a8'],
      },
      x = (() => {
        const M = Ft(256, 288),
          w = M.getContext('2d');
        return (
          Object.values(D).forEach(([P, L, u, y], E) => {
            const I = E * 96;
            ((w.fillStyle = L),
              w.fillRect(0, I, 256, 96),
              (w.strokeStyle = u),
              (w.lineWidth = 8),
              w.strokeRect(4, I + 4, 248, 88),
              (w.strokeStyle = u),
              (w.globalAlpha = 0.5),
              (w.lineWidth = 2),
              w.strokeRect(14, I + 14, 228, 68),
              (w.globalAlpha = 1),
              (w.fillStyle = y),
              (w.font = `bold 60px ${zo}`),
              (w.textAlign = 'center'),
              (w.textBaseline = 'middle'),
              w.fillText(P, 128, I + 51));
          }),
          _t(M, !1)
        );
      })(),
      k = ht(16777215, { map: x }),
      z = (M, w, P) => {
        const L = Object.keys(D).indexOf(M),
          u = new At(w, P),
          y = u.attributes.uv;
        for (let E = 0; E < y.count; E++) y.setY(E, 1 - (L + 1 - y.getY(E)) / 3);
        return u;
      },
      R = (M, w, P, L, u, y, E = 1.5, I = 0.56) => {
        const G = Y([P, L, u], [0, y, 0]).premultiply(M);
        (o.add(h(E + 0.14, I + 0.14, 0.08), s.vc, {
          parent: G,
          color: D[w][2] === '#c0392b' ? 7216664 : S.goldDark,
          olLo: G0,
        }),
          o.add(z(w, E, I), k, { parent: G, pos: [0, 0, 0.045], outline: !1, cast: !1, chunk: '0,0' }));
      },
      V = (M, w, P, L, u, y, E, I, G, X = S.woodDark, W = null, c0 = null) => {
        (o.add(z0(0.1, 0.13, 6), s.vc, { pos: [M, P / 2, w], scale: [1, P, 1], color: X }),
          o.add(z0(0.22, 0.28, 7), s.vc, {
            pos: [M, 0.12, w],
            scale: [1, 0.24, 1],
            color: S.stoneDark,
            min: 'mid',
          }));
        const l0 = Math.hypot(L, u) || 1,
          O0 = L / l0,
          _0 = u / l0;
        (o.add(z0(0.045, 0.045, 5), s.vc, {
          matrix: U0([M, P - 0.35, w], [M + O0 * (E + 0.25), P - 0.35, w + _0 * (E + 0.25)]),
          color: X,
        }),
          W ? W(M, P, w) : o.add(new Z0(0.15, 0.5, 6), s.vc, { pos: [M, P + 0.22, w], color: S.gold }));
        const W0 = me.down(-_0, O0) > 0,
          j0 = Wo(y(W0), E, I, W0 ? 1 : -1, [M + O0 * 0.12, P - 0.4, w + _0 * 0.12], G);
        j0.rotation.y = W0 ? -Math.atan2(_0, O0) : -Math.atan2(-_0, -O0);
        const [rt, u0] = c0 ?? [M, w];
        ($(rt, u0, 0.22), t0(rt, u0, 0.4, P));
      },
      K = (M, w, P, L, u, y, E = S.woodDark) => {
        (o.add(new R0(0.34, 10, 7), s.vc, {
          parent: M,
          pos: [w, P + 0.32 * u, L],
          scale: [u, u * 1.08, u],
          color: y,
        }),
          o.add(new $0(0.17 * u, 0.21 * u, 0.12 * u, 8), s.vc, {
            parent: M,
            pos: [w, P + 0.66 * u, L],
            color: E,
            min: 'mid',
          }));
      },
      r0 = (M, w, P, L, u, y = 14263361) => {
        (o.add(new R0(0.2, 9, 7), s.vc, { parent: M, pos: [w, P + 0.2 * u, L], scale: u, color: y }),
          o.add(new R0(0.13, 8, 6), s.vc, { parent: M, pos: [w, P + 0.47 * u, L], scale: u, color: y }),
          o.add(z0(0.03, 0.03, 4), s.vc, {
            parent: M,
            pos: [w, P + 0.63 * u, L],
            scale: [u, 0.12 * u, u],
            color: 7031338,
            outline: !1,
            cast: !1,
            min: 'mid',
          }));
      };
    for (const M of an) {
      const [w, P] = Nn(M),
        L = Math.atan2(w, P);
      if ((la.push({ ...M, f: +L.toFixed(4) }), M.id === 'herb')) {
        const { par: u, w: y } = v(M.x, M.z, L),
          E = 4160846,
          I = 6266467,
          G = 7228980;
        for (const [u0, A0, ot] of [
          [-2.1, -1, 2.55],
          [2.1, -1, 2.55],
          [-2.1, -3.05, 3.15],
          [2.1, -3.05, 3.15],
        ])
          (o.add(z0(0.09, 0.11, 6), s.vc, {
            parent: u,
            pos: [u0, ot / 2, A0],
            scale: [1, ot, 1],
            color: S.woodDark,
          }),
            $(...y(u0, A0), 0.18));
        if (Tt) Tt.herbs(u);
        else {
          const u0 = Math.atan2(0.6, 2.05);
          o.add(h(4.9, 0.07, 2.5), s.vc, {
            parent: u,
            pos: [0, 2.9, -2.02],
            rot: [u0, 0, 0],
            color: E,
            olLo: G0,
          });
          for (let A0 = 0; A0 < 4; A0++)
            o.add(h(0.5, 0.02, 2.5), s.vc, {
              parent: u,
              pos: [-1.8 + A0 * 1.2, 2.94, -2.02],
              rot: [u0, 0, 0],
              color: I,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
          (o.add(h(4.9, 0.36, 0.05), s.vc, { parent: u, pos: [0, 2.48, -0.8], color: E }),
            o.add(h(4.9, 0.06, 0.07), s.vc, {
              parent: u,
              pos: [0, 2.32, -0.79],
              color: 14206346,
              outline: !1,
              cast: !1,
            }));
          for (let A0 = 0; A0 < 9; A0++)
            o.add(new Z0(0.05, 0.22, 4), s.vc, {
              parent: u,
              pos: [-2.2 + A0 * 0.55, 2.18, -0.78],
              rot: [Math.PI, 0, 0],
              color: 14206346,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
        }
        (o.add(h(4.9, 0.12, 0.12), s.vc, { parent: u, pos: [0, 2.6, -1], color: S.woodDark }),
          o.add(h(4.3, 2.75, 0.1), s.vc, { parent: u, pos: [0, 1.38, -3.12], color: G }),
          o.add(h(2.1, 1.5, 0.5), s.vc, { parent: u, pos: [-1, 0.75, -2.82], color: 8016948, olLo: G0 }));
        for (let u0 = 0; u0 < 4; u0++)
          for (let A0 = 0; A0 < 3; A0++)
            (o.add(h(0.44, 0.38, 0.03), s.vc, {
              parent: u,
              pos: [-1.73 + u0 * 0.49, 0.32 + A0 * 0.44, -2.56],
              color: (u0 + A0) % 2 ? 10187081 : 10845264,
              outline: !1,
              cast: !1,
            }),
              o.add(new R0(0.035, 5, 4), s.vc, {
                parent: u,
                pos: [-1.73 + u0 * 0.49, 0.32 + A0 * 0.44, -2.53],
                color: S.gold,
                outline: !1,
                cast: !1,
                min: 'mid',
              }));
        for (const u0 of [1.75, 2.35])
          o.add(h(4, 0.07, 0.38), s.vc, { parent: u, pos: [0, u0, -2.95], color: S.wood });
        o.add(h(1.8, 0.07, 0.38), s.vc, { parent: u, pos: [1.05, 1.1, -2.95], color: S.wood });
        const X = [8367770, 9065014, 14274740, 6262656, 8079922];
        for (const [u0, A0] of [
          [1.79, 7],
          [2.39, 7],
        ])
          for (let ot = 0; ot < A0; ot++) {
            const C0 = -1.75 + ot * 0.58;
            (ot + A0 + Math.round(u0 * 10)) % 3 === 0
              ? r0(u, C0, u0, -2.92, 0.62)
              : o.add(new $0(0.12, 0.14, 0.32, 8), s.vc, {
                  parent: u,
                  pos: [C0, u0 + 0.16, -2.92],
                  color: X[(ot * 3 + A0) % X.length],
                });
          }
        for (let u0 = 0; u0 < 3; u0++)
          o.add(new $0(0.13, 0.15, 0.36, 8), s.vc, {
            parent: u,
            pos: [0.5 + u0 * 0.5, 1.32, -2.92],
            color: X[(u0 + 2) % 5],
          });
        (o.add(h(3.4, 0.9, 0.68), s.vc, { parent: u, pos: [0, 0.45, -1.55], color: 8016948, olLo: G0 }),
          o.add(h(3.6, 0.08, 0.82), s.vc, { parent: u, pos: [0, 0.94, -1.55], color: S.woodLight }),
          o.add(h(3, 0.52, 0.03), s.vc, { parent: u, pos: [0, 0.6, -1.2], color: E, outline: !1, cast: !1 }),
          o.add(h(3, 0.05, 0.035), s.vc, {
            parent: u,
            pos: [0, 0.34, -1.19],
            color: 14206346,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
          o.add(new $0(0.17, 0.13, 0.2, 9), s.vc, { parent: u, pos: [-1.1, 1.08, -1.5], color: 9078396 }),
          o.add(z0(0.035, 0.05, 5), s.vc, {
            parent: u,
            matrix: U0([-1.1, 1.1, -1.5], [-0.95, 1.42, -1.42]),
            color: 9078396,
            min: 'mid',
          }));
        for (const [u0, A0] of [
          [-0.45, 14933195],
          [-0.25, 14206878],
          [0.05, 14933195],
        ])
          o.add(h(0.2, 0.08, 0.16), s.vc, {
            parent: u,
            pos: [u0, 1.02, -1.42],
            rot: [0, u0 * 2, 0],
            color: A0,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        (o.add(z0(0.02, 0.02, 4), s.vc, {
          parent: u,
          pos: [0.6, 1.28, -1.6],
          scale: [1, 0.6, 1],
          color: S.woodDark,
          min: 'mid',
        }),
          o.add(z0(0.015, 0.015, 4), s.vc, {
            parent: u,
            matrix: U0([0.25, 1.5, -1.6], [0.95, 1.6, -1.6]),
            color: S.woodDark,
            min: 'mid',
          }),
          o.add(new $0(0.13, 0.13, 0.025, 8), s.vc, {
            parent: u,
            pos: [0.3, 1.2, -1.6],
            color: S.gold,
            min: 'mid',
          }));
        for (let u0 = 0; u0 < 3; u0++)
          o.add(new Z0(0.08, 0.42, 5), s.vc, {
            parent: u,
            pos: [1.05 + u0 * 0.2, 1.03, -1.6 + u0 * 0.05],
            rot: [0, 0.3 * u0, Math.PI / 2],
            color: [7311178, 9083474, 10123850][u0],
            outline: !1,
            cast: !1,
          });
        for (const u0 of [-1.1, 0, 1.1]) $(...y(u0, -1.55), 0.5);
        for (const u0 of [-1.4, 0, 1.4]) $(...y(u0, -2.85), 0.45);
        const W = 3.15;
        for (const u0 of [-0.8, -2.8])
          for (const A0 of [-1, 1])
            o.add(z0(0.05, 0.06, 5), s.vc, {
              parent: u,
              matrix: U0([W + A0 * 0.45, 0, u0], [W, 2.15, u0]),
              color: S.wood,
            });
        for (const [u0, A0] of [
          [2.05, 0],
          [1.45, 0.18],
        ])
          o.add(z0(0.04, 0.04, 5), s.vc, {
            parent: u,
            matrix: U0([W + A0, u0, -0.65], [W + A0, u0, -2.95]),
            color: S.woodLight,
          });
        const c0 = [7311178, 9083474, 10123850, 8018544, 6257220, 10521168];
        for (const [u0, A0, ot] of [
          [2.05, 0, 6],
          [1.45, 0.18, 5],
        ])
          for (let C0 = 0; C0 < ot; C0++) {
            const dt = -0.85 - C0 * (2 / (ot - 1)),
              s0 = c0[(C0 * 2 + ot) % c0.length];
            (o.add(new Z0(0.11, 0.48, 5), s.vc, {
              parent: u,
              pos: [W + A0, u0 - 0.3, dt],
              rot: [Math.PI, C0, 0],
              color: s0,
              outline: !1,
              cast: !1,
            }),
              o.add(z0(0.03, 0.03, 4), s.vc, {
                parent: u,
                pos: [W + A0, u0 - 0.05, dt],
                scale: [1, 0.08, 1],
                color: 11770466,
                outline: !1,
                cast: !1,
                min: 'mid',
              }));
          }
        for (const u0 of [-0.9, -1.85, -2.75]) $(...y(W, u0), 0.42);
        for (const [u0, A0] of [
          [-1.3, 0.55],
          [-2.3, 0.4],
        ])
          (o.add(new $0(0.42, 0.42, 0.06, 12), s.vc, {
            parent: u,
            pos: [W + 0.75, A0, u0],
            rot: [0, 0, 1.25],
            color: 11770466,
            min: 'mid',
          }),
            o.add(new $0(0.34, 0.34, 0.07, 10), s.vc, {
              parent: u,
              pos: [W + 0.77, A0, u0],
              rot: [0, 0, 1.25],
              color: 8227402,
              outline: !1,
              cast: !1,
              min: 'mid',
            }));
        (K(u, -2.85, 0, -1.25, 1.25, 8079922),
          K(u, -2.95, 0, -2.3, 1.05, 7315084, 5140064),
          K(u, -2.55, 0, -3.15, 0.85, 9065014));
        for (const [u0, A0] of [
          [-1.25, 0.5],
          [-2.3, 0.45],
          [-3.15, 0.36],
        ])
          $(...y(-2.88, u0), A0);
        for (const [u0, A0] of [
          [-2.35, -0.25],
          [2.3, 0.15],
        ])
          (o.add(new $0(0.36, 0.3, 0.24, 10), s.vc, { parent: u, pos: [u0, 0.12, A0], color: 11044430 }),
            o.add(new R0(0.3, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), s.vc, {
              parent: u,
              pos: [u0, 0.2, A0],
              scale: [1, 0.45, 1],
              color: u0 < 0 ? 7311178 : 10119738,
              outline: !1,
              cast: !1,
            }));
        (o.add(z0(0.012, 0.012, 3), s.vc, {
          parent: u,
          pos: [-2.1, 2.05, -0.8],
          scale: [1, 0.5, 1],
          color: S.red,
          outline: !1,
          cast: !1,
        }),
          r0(u, -2.1, 1.1, -0.8, 1.55, 14263361),
          o.add(z0(0.05, 0.05, 4), s.vc, {
            parent: u,
            pos: [-2.1, 1.82, -0.8],
            scale: [1, 0.12, 1],
            color: S.red,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
          R(u, 'herb', 0, 3.42, -0.95, 0, 1.6, 0.6),
          o.add(h(0.07, 0.4, 0.07), s.vc, {
            parent: u,
            pos: [-0.6, 3.05, -0.95],
            color: S.woodDark,
            outline: !1,
            cast: !1,
          }),
          o.add(h(0.07, 0.4, 0.07), s.vc, {
            parent: u,
            pos: [0.6, 3.05, -0.95],
            color: S.woodDark,
            outline: !1,
            cast: !1,
          }));
        const [l0, O0] = y(-2.85, -3.75),
          [_0, W0] = y(-3.85, -3.75);
        V(
          l0,
          O0,
          6.2,
          _0 - l0,
          W0 - O0,
          (u0) => lo('#2d5a39', '#d8c58a', '#f2e6b8', '藥', u0),
          1.5,
          3.4,
          3.3,
        );
        const [j0, rt] = y(0, -2);
        t0(j0, rt, 2.6, 3);
      } else if (M.id === 'book') {
        const [u, y] = [8.9, -28],
          { par: E } = v(u, y, 0),
          I = Y([u + 0.38, 0, y - 0.51], [0, Math.PI / 4, 0], [0.87, 1, 0.87]);
        (o.add(h(3.5, 0.22, 3), s.vc, { parent: I, pos: [0, 0.11, 0], color: 9275260, olLo: G0 }),
          o.add(h(1.4, 0.12, 0.4), s.vc, { parent: I, pos: [-0.7, 0.06, 1.68], color: 9275260 }));
        for (const [W, c0] of [
          [-1.42, -1.22],
          [1.42, -1.22],
          [-1.42, 1.22],
          [1.42, 1.22],
        ])
          o.add(z0(0.12, 0.14, 8), s.vc, { parent: I, pos: [W, 1.38, c0], scale: [1, 2.5, 1], color: S.red });
        for (const W of [-1.22, 1.22])
          o.add(h(3.1, 0.22, 0.22), s.vc, { parent: I, pos: [0, 2.6, W], color: S.red });
        for (const W of [-1.42, 1.42])
          o.add(h(0.22, 0.22, 2.7), s.vc, { parent: I, pos: [W, 2.6, 0], color: S.red });
        (o.add(h(3.3, 0.06, 0.26), s.vc, {
          parent: I,
          pos: [0, 2.45, 1.22],
          color: S.gold,
          outline: !1,
          cast: !1,
        }),
          o.add(h(3.4, 0.24, 3), s.vc, { parent: I, pos: [0, 2.83, 0], color: S.bracket }));
        const G = mo(4.1, 3.8, 1.35, 0.55, 0.22, 1.6);
        (jt.roof(I, G.hips),
          o.add(G.geo, s.roof, {
            parent: I,
            pos: [0, 2.95, 0],
            outline: G0,
            lo: () => mo(4.1, 3.8, 1.35, 0.55, 0.22, 1.6, 6, 3).geo,
          }));
        for (const W of G.corners)
          o.add(new Z0(0.08, 0.38, 5), s.vc, {
            parent: I,
            pos: [W[0], 2.95 + W[1] + 0.12, W[2]],
            rot: [Math.sign(W[2]) * 0.6, 0, -Math.sign(W[0]) * 0.6],
            color: S.gold,
          });
        (o.add(h(G.hr * 2 + 0.3, 0.26, 0.26), s.vc, {
          parent: I,
          pos: [0, 2.95 + G.H + 0.05, 0],
          color: S.tealDark,
        }),
          o.add(new R0(0.17, 8, 6), s.vc, { parent: I, pos: [0, 2.95 + G.H + 0.3, 0], color: S.gold }),
          ((W, c0, l0, O0) => {
            const _0 = Y([W, 0, c0], [0, O0, 0]).premultiply(I);
            (o.add(h(l0, 2.05, 0.46), s.vc, { parent: _0, pos: [0, 1.25, 0], color: 5910050, olLo: G0 }),
              o.add(h(l0 - 0.16, 1.82, 0.04), s.vc, {
                parent: _0,
                pos: [0, 1.25, 0.16],
                color: 3021332,
                outline: !1,
                cast: !1,
              }));
            const W0 = [0.55, 1.13, 1.71],
              j0 = [2837106, 3824186, 8005152, 9071146, 3029594];
            for (const rt of W0) {
              o.add(h(l0 - 0.12, 0.05, 0.42), s.vc, {
                parent: _0,
                pos: [0, rt - 0.03, 0.02],
                color: 7223848,
                outline: !1,
                cast: !1,
              });
              const u0 = Math.floor((l0 - 0.3) / 0.13);
              for (let A0 = 0; A0 < u0; A0++) {
                const ot = -l0 / 2 + 0.22 + A0 * 0.13 + ((rt * 7) % 0.05),
                  C0 = (A0 + Math.round(rt * 10)) % 7;
                C0 < 3
                  ? (o.add(new $0(0.06, 0.06, 0.4, 6), s.vc, {
                      parent: _0,
                      pos: [ot, rt + 0.07 + (C0 === 1 ? 0.11 : 0), 0.04],
                      rot: [Math.PI / 2, 0, 0],
                      color: 15129792,
                      outline: !1,
                      cast: !1,
                    }),
                    o.add(new $0(0.035, 0.035, 0.03, 5), s.vc, {
                      parent: _0,
                      pos: [ot, rt + 0.07 + (C0 === 1 ? 0.11 : 0), 0.25],
                      rot: [Math.PI / 2, 0, 0],
                      color: C0 === 2 ? S.red : 8016948,
                      outline: !1,
                      cast: !1,
                      min: 'mid',
                    }))
                  : o.add(h(0.1, 0.34 + (A0 % 3) * 0.04, 0.32), s.vc, {
                      parent: _0,
                      pos: [ot, rt + 0.18, 0.03],
                      rot: [0, 0, (A0 % 4 === 3) * 0.2],
                      color: j0[A0 % j0.length],
                      outline: !1,
                      cast: !1,
                    });
              }
            }
            o.add(h(l0 + 0.08, 0.1, 0.5), s.vc, { parent: _0, pos: [0, 2.3, 0], color: 7223848 });
          })(0, -0.98, 2.6, 0),
          o.add(h(1.25, 0.08, 0.62), s.vc, { parent: I, pos: [-0.55, 0.62, 0.45], color: 7223848 }));
        for (const [W, c0] of [
          [-1.1, 0.2],
          [0, 0.2],
          [-1.1, 0.7],
          [0, 0.7],
        ])
          o.add(h(0.07, 0.4, 0.07), s.vc, {
            parent: I,
            pos: [W, 0.42, c0],
            color: 4860448,
            outline: !1,
            cast: !1,
          });
        for (const W of [-1, 1])
          o.add(h(0.36, 0.025, 0.46), s.vc, {
            parent: I,
            pos: [-0.62 + W * 0.18, 0.69, 0.45],
            rot: [0, 0, -W * 0.12],
            color: 15919830,
            outline: !1,
            cast: !1,
          });
        (o.add(h(0.03, 0.03, 0.44), s.vc, {
          parent: I,
          pos: [-0.62, 0.68, 0.45],
          color: 2837106,
          outline: !1,
          cast: !1,
          min: 'mid',
        }),
          o.add(h(0.22, 0.05, 0.3), s.vc, {
            parent: I,
            pos: [-0.12, 0.69, 0.4],
            color: 1841690,
            outline: !1,
            cast: !1,
          }),
          o.add(z0(0.012, 0.012, 3), s.vc, {
            parent: I,
            matrix: U0([-0.2, 0.7, 0.62], [0.05, 0.74, 0.3]),
            color: 3811872,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
          o.add(new $0(0.3, 0.32, 0.12, 10), s.vc, {
            parent: I,
            pos: [-0.55, 0.28, -0.15],
            color: S.red,
            outline: !1,
            cast: !1,
          }),
          o.add(new $0(0.28, 0.24, 0.85, 10), s.vc, { parent: I, pos: [0.95, 0.65, 0.75], color: 15262938 }),
          o.add(new $0(0.285, 0.285, 0.12, 10), s.vc, {
            parent: I,
            pos: [0.95, 0.75, 0.75],
            color: 2837106,
            outline: !1,
            cast: !1,
          }));
        for (let W = 0; W < 6; W++) {
          const c0 = (W / 6) * 6.283;
          o.add(z0(0.04, 0.04, 5), s.vc, {
            parent: I,
            matrix: U0(
              [0.95 + Math.cos(c0) * 0.1, 0.9, 0.75 + Math.sin(c0) * 0.1],
              [0.95 + Math.cos(c0) * 0.22, 1.5 + (W % 2) * 0.12, 0.75 + Math.sin(c0) * 0.22],
            ),
            color: W % 2 ? 15129792 : 14207136,
            outline: !1,
            cast: !1,
          });
        }
        for (let W = 0; W < 4; W++)
          o.add(h(0.42, 0.08, 0.3), s.vc, {
            parent: I,
            pos: [1, 0.27 + W * 0.085, -0.15],
            rot: [0, W * 0.15, 0],
            color: [2837106, 8005152, 3824186, 3029594][W],
            outline: !1,
            cast: !1,
          });
        {
          const W = new Zt(-1.42, 1.9, 1.42).applyMatrix4(I);
          (no(W.x, W.y, W.z, 2.6, 0.9),
            Tt.books(I),
            po(I, [1.43, 1.84, -0.31], Math.PI / 2, 1.43, 0.71),
            po(I, [1.04, 1.62, 1.21], 0, 0.57, 0.84));
        }
        (o.add(z0(0.012, 0.012, 3), s.vc, {
          parent: I,
          pos: [-1.42, 2.3, 1.42],
          scale: [1, 0.35, 1],
          color: S.iron,
          outline: !1,
          cast: !1,
        }),
          o.add(new $0(0.2, 0.2, 0.42, 8), s.vc, {
            parent: I,
            pos: [-1.42, 1.9, 1.42],
            color: S.red,
            outline: $t,
          }),
          o.add(new $0(0.21, 0.21, 0.26, 8), nt, {
            parent: I,
            pos: [-1.42, 1.9, 1.42],
            outline: !1,
            cast: !1,
          }));
        for (const W of [1.66, 2.14])
          o.add(new $0(0.15, 0.15, 0.05, 8), s.vc, {
            parent: I,
            pos: [-1.42, W, 1.42],
            color: S.goldDark,
            outline: !1,
            cast: !1,
          });
        R(I, 'book', 0, 2.25, 1.36, 0, 1.45, 0.52);
        {
          const W = Y([1.35, 0, 2.15], [0, Math.PI / 4, 0]).premultiply(E);
          for (const c0 of [-1, 1])
            o.add(h(0.08, 1.45, 0.08), s.vc, {
              parent: W,
              pos: [c0 * 0.62, 0.72, -0.05],
              rot: [-0.08, 0, 0],
              color: S.woodDark,
            });
          (R(W, 'book', 0, 1.1, 0, 0, 1.15, 0.43), $(u + 1.35, y + 2.15, 0.3));
        }
        (E0(u - 1.65, u + 1.65, y - 1.42, y + 1.4),
          t0(u, y, 2.1, 3.6),
          Tt.parcel(Y([7.3, 0, -26.35], [0, 0.68, 0]), !0),
          V(
            9.97,
            -29.18,
            5.4,
            1,
            -0.38,
            (W) => lo('#1f2e58', '#d8ae4a', '#ecc764', '書', W),
            1.24,
            2.28,
            6.1,
            S.redDark,
            null,
            [7.3, -26.35],
          ));
      } else if (M.id === 'arms') {
        const { par: u, w: y } = v(M.x, M.z, L);
        for (const [C0, dt, s0] of [
          [-0.45, -1, 2.6],
          [-0.45, -3.85, 2.6],
          [-2.5, -1, 3.1],
          [-2.5, -3.85, 3.1],
        ])
          (o.add(z0(0.1, 0.12, 6), s.vc, {
            parent: u,
            pos: [C0, s0 / 2, dt],
            scale: [1, s0, 1],
            color: S.woodDark,
          }),
            $(...y(C0, dt), 0.18));
        const E = -Math.atan2(0.5, 2.05);
        (Tt && Tt.forge(u, E),
          o.add(h(2.6, 0.12, 3.45), s.vc, {
            parent: u,
            pos: [-1.47, 2.9, -2.42],
            rot: [0, 0, E],
            color: 4869973,
            olLo: G0,
          }));
        for (let C0 = 0; C0 < 6; C0++)
          o.add(h(2.6, 0.07, 0.1), s.vc, {
            parent: u,
            pos: [-1.47, 2.97, -0.9 - C0 * 0.6],
            rot: [0, 0, E],
            color: 3817028,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        (o.add(h(0.14, 0.14, 3), s.vc, { parent: u, pos: [-0.45, 2.6, -2.42], color: S.woodDark }),
          o.add(h(0.1, 2.75, 3), s.vc, { parent: u, pos: [-2.55, 1.38, -2.42], color: 5126698 }));
        for (const [C0, dt] of [
          [-1.5, 0.55],
          [-1.75, 0.42],
          [-3.2, 0.6],
          [-3.45, 0.5],
        ])
          o.add(h(0.04, dt, 0.08), s.vc, {
            parent: u,
            pos: [-2.48, 2 - dt / 2, C0],
            color: S.iron,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        for (const C0 of [-1.2, -2, -2.8, -3.6]) $(...y(-2.55, C0), 0.3);
        const I = -1.75,
          G = -2.15;
        (o.add(h(1.3, 0.95, 1.45), s.vc, { parent: u, pos: [I, 0.475, G], color: 7301731, olLo: G0 }),
          o.add(h(1.45, 0.12, 1.6), s.vc, { parent: u, pos: [I, 0.98, G], color: 6117715 }),
          o.add(h(0.85, 0.06, 1.05), nt, {
            parent: u,
            pos: [I + 0.05, 1.05, G],
            outline: !1,
            cast: !1,
            chunk: '0,0',
          }),
          o.add(h(0.05, 0.32, 0.62), nt, {
            parent: u,
            pos: [I + 0.66, 0.55, G],
            outline: !1,
            cast: !1,
            chunk: '0,0',
          }),
          o.add(h(0.08, 0.08, 0.8), s.vc, {
            parent: u,
            pos: [I + 0.67, 0.75, G],
            color: 3814964,
            outline: !1,
            cast: !1,
          }));
        for (let C0 = 0; C0 < 5; C0++)
          o.add(new ue(0.1, 0), s.vc, {
            parent: u,
            pos: [I - 0.25 + ((C0 * 37) % 5) * 0.12, 1.1, G - 0.4 + C0 * 0.2],
            color: 1841174,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        (o.add(new $0(0.3, 0.8, 0.7, 4, 1, !0), s.vc, {
          parent: u,
          pos: [I, 2.05, G],
          rot: [0, Math.PI / 4, 0],
          color: 5196614,
          olLo: G0,
        }),
          o.add(h(0.48, 1.9, 0.48), s.vc, { parent: u, pos: [I, 3.3, G], color: 6117715, olLo: G0 }),
          o.add(h(0.6, 0.12, 0.6), s.vc, { parent: u, pos: [I, 4.27, G], color: 3814964 }),
          o.add(h(0.75, 0.32, 0.5), s.vc, {
            parent: u,
            pos: [I, 0.66, G - 1.15],
            rot: [0.1, 0, 0],
            color: 5913126,
          }),
          o.add(h(0.8, 0.4, 0.06), s.vc, {
            parent: u,
            pos: [I, 0.66, G - 0.88],
            color: S.wood,
            outline: !1,
            cast: !1,
            min: 'mid',
          }));
        const [X, W] = y(I + 0.05, G);
        (ae(X, 1.02, W, 0.42, null, null, e),
          Be.push({ x: X, y: 1.3, z: W, size: 0.45 }),
          Uo.push({ x: X, y: 1.3, z: W, kind: 'fire', size: 0.45, place: 'shop:arms' }),
          $(...y(I, G), 0.82),
          $(...y(I, G - 1.15), 0.4));
        const c0 = 0.1,
          l0 = -2;
        (o.add(new $0(0.33, 0.38, 0.55, 9), s.vc, { parent: u, pos: [c0, 0.275, l0], color: 6965808 }),
          o.add(h(0.3, 0.16, 0.22), s.vc, {
            parent: u,
            pos: [c0, 0.63, l0],
            rot: [0, 0.5, 0],
            color: 3025963,
            outline: !1,
            cast: !1,
          }),
          o.add(h(0.7, 0.22, 0.3), s.vc, { parent: u, pos: [c0, 0.8, l0], rot: [0, 0.5, 0], color: 3814964 }),
          o.add(h(0.64, 0.03, 0.26), s.vc, {
            parent: u,
            pos: [c0, 0.92, l0],
            rot: [0, 0.5, 0],
            color: 9078400,
            outline: !1,
            cast: !1,
          }),
          o.add(new Z0(0.12, 0.42, 6), s.vc, {
            parent: u,
            pos: [c0 + Math.cos(0.5) * 0.52, 0.82, l0 - Math.sin(0.5) * 0.52],
            rot: [0, 0.5, -Math.PI / 2],
            color: 3814964,
          }),
          o.add(z0(0.025, 0.025, 4), s.vc, {
            parent: u,
            matrix: U0([c0 - 0.05, 0.97, l0 + 0.05], [c0 - 0.35, 0.98, l0 + 0.4]),
            color: S.woodLight,
            outline: !1,
            cast: !1,
          }),
          o.add(h(0.1, 0.1, 0.2), s.vc, {
            parent: u,
            pos: [c0 - 0.03, 0.99, l0 + 0.02],
            rot: [0, 0.9, 0],
            color: 3814964,
            outline: !1,
            cast: !1,
          }),
          $(...y(c0, l0), 0.45),
          o.add(mn, s.vc, { parent: u, pos: [0.85, 0, -3.15], scale: 0.78, color: S.wood }),
          o.add(new io(0.34, 10), s.vc, {
            parent: u,
            pos: [0.85, 0.72, -3.15],
            rot: [-Math.PI / 2, 0, 0],
            color: 2765880,
            outline: !1,
            cast: !1,
          }),
          o.add(h(0.05, 0.75, 0.12), s.vc, {
            parent: u,
            pos: [0.9, 0.95, -3.1],
            rot: [0.15, 0, 0.12],
            color: 11580600,
            outline: !1,
            cast: !1,
          }),
          $(...y(0.85, -3.15), 0.42));
        const O0 = -4.15;
        for (const C0 of [-2.1, 1.5])
          o.add(z0(0.07, 0.08, 6), s.vc, {
            parent: u,
            pos: [C0, 1, O0],
            scale: [1, 2, 1],
            color: S.woodDark,
          });
        for (const C0 of [0.5, 1.75])
          o.add(h(3.75, 0.12, 0.12), s.vc, { parent: u, pos: [-0.3, C0, O0], color: S.wood });
        for (let C0 = 0; C0 < 8; C0++) {
          const dt = -1.85 + C0 * 0.45,
            s0 = 2.7 + (C0 % 2) * 0.4,
            k0 = C0 % 3;
          (o.add(z0(0.03, 0.03, 5), s.vc, {
            parent: u,
            matrix: U0([dt, 0.05, O0 - 0.22], [dt, s0, O0 + 0.06]),
            color: k0 === 1 ? 5910050 : S.woodLight,
            outline: !1,
            cast: !1,
          }),
            k0 === 0
              ? o.add(new Z0(0.06, 0.36, 4), s.vc, {
                  parent: u,
                  pos: [dt, s0 + 0.16, O0 + 0.07],
                  color: 12896460,
                })
              : k0 === 1
                ? o.add(new Gt(0.22, 0.06, 3, 8, Math.PI * 0.8), s.vc, {
                    parent: u,
                    pos: [dt + 0.05, s0 - 0.05, O0 + 0.06],
                    rot: [0, 0, 0.5],
                    color: 12896460,
                  })
                : (o.add(new Z0(0.05, 0.32, 4), s.vc, {
                    parent: u,
                    pos: [dt, s0 + 0.14, O0 + 0.07],
                    color: 12896460,
                  }),
                  o.add(h(0.3, 0.08, 0.03), s.vc, {
                    parent: u,
                    pos: [dt + 0.12, s0 - 0.12, O0 + 0.06],
                    color: 12896460,
                    outline: !1,
                    cast: !1,
                  })),
            o.add(new R0(0.055, 5, 4), s.vc, {
              parent: u,
              pos: [dt, s0 - 0.25, O0 + 0.05],
              color: S.red,
              outline: !1,
              cast: !1,
              min: 'mid',
            }));
        }
        (o.add(new $0(0.45, 0.45, 0.07, 12), s.vc, {
          parent: u,
          pos: [1.15, 0.6, O0 + 0.25],
          rot: [Math.PI / 2 - 0.25, 0, 0],
          color: S.red,
        }),
          o.add(new R0(0.11, 7, 5), s.vc, {
            parent: u,
            pos: [1.15, 0.6, O0 + 0.3],
            color: S.gold,
            outline: !1,
            cast: !1,
          }));
        for (const C0 of [-1.8, -0.9, 0, 0.9]) $(...y(C0, O0), 0.32);
        ($(...y(1.15, O0 + 0.25), 0.35),
          o.add(h(0.12, 0.1, 1.5), s.vc, { parent: u, pos: [2.45, 0.85, -2.3], color: S.wood }));
        for (const C0 of [-1.65, -2.95])
          o.add(h(0.1, 0.85, 0.1), s.vc, {
            parent: u,
            pos: [2.45, 0.42, C0],
            color: S.woodDark,
            outline: !1,
            cast: !1,
          });
        for (let C0 = 0; C0 < 4; C0++) {
          const dt = -1.8 - C0 * 0.33;
          (o.add(h(0.04, 0.95, 0.08), s.vc, {
            parent: u,
            pos: [2.55, 0.55, dt],
            rot: [0, 0, 0.12],
            color: 12896460,
            outline: !1,
            cast: !1,
          }),
            o.add(h(0.06, 0.05, 0.24), s.vc, {
              parent: u,
              pos: [2.49, 1.05, dt],
              rot: [0, 0, 0.12],
              color: S.gold,
              outline: !1,
              cast: !1,
            }),
            o.add(h(0.05, 0.24, 0.05), s.vc, {
              parent: u,
              pos: [2.47, 1.2, dt],
              rot: [0, 0, 0.12],
              color: 3811872,
              outline: !1,
              cast: !1,
              min: 'mid',
            }));
        }
        for (const C0 of [-1.75, -2.85]) $(...y(2.45, C0), 0.32);
        const _0 = 1.4,
          W0 = -3.25;
        (o.add(z0(0.04, 0.04, 5), s.vc, {
          parent: u,
          pos: [_0, 0.75, W0],
          scale: [1, 1.5, 1],
          color: S.woodDark,
        }),
          o.add(h(0.6, 0.72, 0.34), s.vc, {
            parent: u,
            pos: [_0, 1.35, W0],
            rot: [0, 0.7, 0],
            color: 8005152,
            olLo: G0,
          }));
        for (let C0 = 0; C0 < 4; C0++)
          o.add(h(0.62, 0.05, 0.36), s.vc, {
            parent: u,
            pos: [_0, 1.1 + C0 * 0.16, W0],
            rot: [0, 0.7, 0],
            color: C0 % 2 ? S.gold : 3814964,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        for (const C0 of [-1, 1])
          o.add(new R0(0.18, 8, 6), s.vc, {
            parent: u,
            pos: [_0 + C0 * 0.36 * Math.cos(0.7), 1.62, W0 - C0 * 0.36 * Math.sin(0.7)],
            scale: [1, 0.7, 1.1],
            color: 3814964,
          });
        (o.add(new R0(0.2, 9, 7, 0, Math.PI * 2, 0, Math.PI * 0.6), s.vc, {
          parent: u,
          pos: [_0, 1.85, W0],
          color: 3814964,
        }),
          o.add(new Z0(0.06, 0.3, 5), s.vc, {
            parent: u,
            pos: [_0, 2.12, W0],
            color: S.red,
            outline: !1,
            cast: !1,
          }),
          $(...y(_0, W0), 0.4),
          R(u, 'arms', -0.36, 2.2, -2.42, Math.PI / 2, 1.3, 0.48));
        const [j0, rt] = y(2.75, -0.55),
          u0 = (C0) => lo('#2a1c18', '#c0392b', '#e8d5a8', '兵', C0);
        (Tt.parcel(Y([j0, 0, rt], [0, 0.29, 0]), !1),
          V(...y(-2.35, -3.65), 6, 1, -0.34, u0, 1.32, 2.65, 8.7, 2761760, null, [j0, rt]));
        const [A0, ot] = y(-0.2, -2.4);
        t0(A0, ot, 2.6, 3.2);
      }
    }
    const F0 = (M, w, P, L, u) => {
        const y = lo(M, w, w, P, u),
          E = y.image,
          I = E.getContext('2d'),
          G = It(L);
        I.globalCompositeOperation = 'destination-out';
        for (let X = 0; X < 7; X++)
          (I.beginPath(),
            I.ellipse(10 + G() * 90, 40 + G() * 250, 3 + G() * 6, 4 + G() * 10, G() * 3, 0, 6.283),
            I.fill());
        (I.beginPath(), I.moveTo(0, 320));
        for (let X = 0; X <= 128; X += 8) I.lineTo(X, 290 + G() * 30);
        return (
          I.lineTo(128, 320),
          I.closePath(),
          I.fill(),
          (I.globalCompositeOperation = 'source-over'),
          (y.needsUpdate = !0),
          y
        );
      },
      S0 = {
        moc: { bg: '#16301c', edge: '#5cc86e', col: 6080622, dark: 3037750 },
        kim: { bg: '#2e2b22', edge: '#ece6c8', col: 15129776, dark: 9076832 },
        hoa: { bg: '#3e120c', edge: '#f2643c', col: 15885372, dark: 8005144 },
      },
      q = {
        kingPipa: { banners: [165, 290], braziers: [-10, 82], plinths: [140, -70], incense: 40, accent: 160 },
        kingSerpent: {
          banners: [200, 262],
          braziers: [160, 300],
          plinths: [120, 335],
          incense: 230,
          accent: 95,
        },
        kingSword: {
          banners: [200, 250],
          braziers: [160, 290],
          plinths: [118, 325],
          incense: 225,
          accent: 90,
        },
      };
    Po.forEach((M, w) => {
      const P = Bn[M.type] || 'hoa',
        L = S0[P],
        u = q[M.type] || q.kingSword,
        y = [],
        E = {},
        I = (G) => (E[G] ??= F0(L.bg, L.edge, Rn[P].glyph, 911 + w, G));
      (u.banners.forEach((G, X) => {
        let W = null;
        for (const rt of [M.r + 1, M.r + 1.6, M.r + 2.2])
          for (let u0 = 0; !W && u0 <= 18; u0++)
            for (const A0 of u0 ? [1, -1] : [1]) {
              const ot = ((G + A0 * u0 * 5) * Math.PI) / 180,
                C0 = M.x + Math.cos(ot) * rt,
                dt = M.z + Math.sin(ot) * rt;
              !W &&
                on(M, C0, dt) < -0.05 &&
                !y.some(([s0, k0]) => Math.hypot(C0 - s0, dt - k0) < 4) &&
                i(C0, dt, 0.25, !1, !0) &&
                (W = [C0, dt, ot]);
            }
        if (!W) return;
        y.push(W);
        const [c0, l0, O0] = W,
          _0 = X ? 1 : -1,
          W0 = -Math.sin(O0) * _0,
          j0 = Math.cos(O0) * _0;
        V(c0, l0, 7.4, W0, j0, I, 1.55, 4, 11.3 + w * 2.1 + X, 2761760, (rt, u0, A0) => {
          (o.add(new Z0(0.17, 0.62, 6), s.vc, { pos: [rt, u0 + 0.28, A0], color: L.col }),
            o.add(new R0(0.16, 7, 5), s.vc, { pos: [rt, u0 - 0.02, A0], color: S.gold }));
        });
      }),
        Tr(o, s.vc, M, y, Y),
        ut.court(M, y),
        u.braziers.forEach((G) => {
          const X = p(M, G, M.r + 0.75, 0.55, 45);
          if (!X) return;
          const [W, c0] = X;
          (o.add(h(0.85, 0.75, 0.85), s.vc, {
            pos: [W, 0.375, c0],
            rot: [0, 0.3, 0],
            color: 6117715,
            olLo: G0,
          }),
            o.add(h(1, 0.12, 1), s.vc, { pos: [W, 0.79, c0], rot: [0, 0.3, 0], color: 4867908 }),
            o.add(new $0(0.56, 0.32, 0.42, 10, 1, !0), s.vc, {
              pos: [W, 1.06, c0],
              color: 7035450,
              outline: $t,
            }),
            o.add(new io(0.5, 10), s.vc, {
              pos: [W, 1.18, c0],
              rot: [-Math.PI / 2, 0, 0],
              color: L.dark,
              outline: !1,
              cast: !1,
            }));
          for (let l0 = 0; l0 < 3; l0++) {
            const O0 = (l0 / 3) * 6.283;
            o.add(new R0(0.07, 5, 4), s.vc, {
              pos: [W + Math.cos(O0) * 0.55, 1.22, c0 + Math.sin(O0) * 0.55],
              color: S.gold,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
          }
          (ae(W, 1.12, c0, 0.6, null, ms[P], e),
            Uo.push({ x: W, y: 1.6, z: c0, kind: 'fire', size: 0.6, element: P, place: `king:${M.type}` }),
            $(W, c0, 0.62),
            t0(W, c0, 0.7, 1.3));
        }),
        u.plinths.forEach((G, X) => {
          const W = p(M, G, M.r + 0.95, 0.8, 50);
          if (!W) return;
          const [c0, l0, O0] = W,
            _0 = -O0 + Math.PI / 2,
            W0 = Y([c0, 0, l0], [0, _0, 0]);
          (o.add(h(1.35, 0.85, 1.35), s.vc, { parent: W0, pos: [0, 0.425, 0], color: 9406846, olLo: G0 }),
            o.add(h(1.5, 0.14, 1.5), s.vc, { parent: W0, pos: [0, 0.9, 0], color: 8025452 }),
            o.add(h(1.36, 0.06, 0.3), s.vc, {
              parent: W0,
              pos: [0, 0.6, 0.67],
              color: L.col,
              outline: !1,
              cast: !1,
            }));
          for (const j0 of [-1, 1])
            o.add(h(0.36, 0.48, 0.58), s.vc, { parent: W0, pos: [j0 * 0.26, 1.21, 0.08], color: 10327947 });
          if (
            (o.add(new $0(0.22, 0.26, 0.55 + X * 0.35, 6), s.vc, {
              parent: W0,
              pos: [-0.26, 1.6 + X * 0.17, 0.05],
              rot: [0.08, 0, -0.06],
              color: 10327947,
            }),
            o.add(new Z0(0.2, 0.32, 5), s.vc, {
              parent: W0,
              pos: [-0.26, 1.98 + X * 0.35, 0.05],
              rot: [0.3, 0, 0.5],
              color: 9077882,
              outline: !1,
              cast: !1,
              min: 'mid',
            }),
            o.add(h(1.2, 0.07, 1.2), s.vc, {
              parent: W0,
              pos: [0.15, 0.99, -0.1],
              color: S.snow,
              outline: !1,
              cast: !1,
              min: 'mid',
            }),
            $(c0, l0, 0.92),
            t0(c0, l0, 1, 2),
            X === 0)
          ) {
            const j0 = c0 + Math.cos(O0 + 0.9) * 1.55,
              rt = l0 + Math.sin(O0 + 0.9) * 1.55;
            if (i(j0, rt, 0.55)) {
              const u0 = Y([j0, 0.42, rt], [0.5, _0 + 1.2, 0.35]);
              (o.add(new R0(0.5, 10, 8), s.vc, {
                parent: u0,
                scale: [1, 1.05, 0.95],
                color: 10327947,
                olLo: G0,
              }),
                o.add(h(0.7, 0.14, 0.2), s.vc, { parent: u0, pos: [0, 0.12, 0.42], color: 8025452 }),
                o.add(new R0(0.09, 6, 4), s.vc, {
                  parent: u0,
                  pos: [-0.17, 0, 0.46],
                  color: 2762276,
                  outline: !1,
                  cast: !1,
                }),
                o.add(new R0(0.09, 6, 4), s.vc, {
                  parent: u0,
                  pos: [0.17, 0, 0.46],
                  color: 2762276,
                  outline: !1,
                  cast: !1,
                }),
                o.add(new Z0(0.16, 0.5, 5), s.vc, { parent: u0, pos: [0, 0.6, -0.05], color: L.col }),
                o.add(new R0(0.56, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.42), s.vc, {
                  parent: u0,
                  pos: [0, 0.05, 0],
                  color: 8025452,
                  outline: !1,
                  cast: !1,
                }),
                $(j0, rt, 0.55));
            }
          }
        }));
      {
        const G = p(M, u.incense, M.r + 0.7, 0.5, 60);
        if (G) {
          const [X, W] = G;
          (o.add(new $0(0.5, 0.38, 0.5, 10), s.vc, { pos: [X, 0.62, W], color: 6246966, olLo: G0 }),
            o.add(new Gt(0.5, 0.05, 4, 12), s.vc, {
              pos: [X, 0.87, W],
              rot: [Math.PI / 2, 0, 0],
              color: 8022596,
              outline: !1,
              cast: !1,
            }));
          for (let c0 = 0; c0 < 3; c0++) {
            const l0 = (c0 / 3) * 6.283 + 0.4;
            o.add(z0(0.05, 0.06, 5), s.vc, {
              matrix: U0(
                [X + Math.cos(l0) * 0.32, 0.4, W + Math.sin(l0) * 0.32],
                [X + Math.cos(l0) * 0.42, 0, W + Math.sin(l0) * 0.42],
              ),
              color: 6246966,
            });
          }
          for (const c0 of [-1, 1])
            o.add(new Gt(0.12, 0.035, 4, 8), s.vc, {
              pos: [X + c0 * 0.42, 0.98, W],
              rot: [0, Math.PI / 2, 0],
              color: 8022596,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
          for (let c0 = 0; c0 < 5; c0++)
            o.add(z0(0.012, 0.012, 3), s.vc, {
              pos: [X + (c0 - 2) * 0.08, 1.12, W + (((c0 * 3) % 5) - 2) * 0.05],
              scale: [1, 0.5, 1],
              color: 11754042,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
          ($(X, W, 0.55),
            Uo.push({ x: X, y: 1.4, z: W, kind: 'smoke', size: 0.3, element: P, place: `king:${M.type}` }));
        }
      }
      {
        const G = p(M, u.accent, M.r + 0.8, 0.5, 70);
        if (G) {
          const [X, W, c0] = G;
          if (P === 'hoa') {
            for (let l0 = 0; l0 < 3; l0++) {
              const O0 = X + Math.cos(c0 + 1.57) * (l0 - 1) * 0.55,
                _0 = W + Math.sin(c0 + 1.57) * (l0 - 1) * 0.55,
                W0 = 0.9 + l0 * 0.25,
                j0 = Y([O0, 0, _0], [0.25 - l0 * 0.18, c0 + l0, 0.15, 'YXZ']);
              (o.add(h(0.07, W0, 0.2), s.vc, { parent: j0, pos: [0, W0 / 2 - 0.1, 0], color: 11054256 }),
                o.add(h(0.1, 0.07, 0.42), s.vc, {
                  parent: j0,
                  pos: [0, W0 - 0.08, 0],
                  color: 8005144,
                  outline: !1,
                  cast: !1,
                }),
                o.add(h(0.06, 0.28, 0.06), s.vc, {
                  parent: j0,
                  pos: [0, W0 + 0.08, 0],
                  color: 3811872,
                  outline: !1,
                  cast: !1,
                  min: 'mid',
                }));
            }
            $(X, W, 0.5);
          } else if (P === 'kim') {
            o.add(new $0(0.55, 0.62, 0.55, 10), s.vc, { pos: [X, 0.275, W], color: 9406846, olLo: G0 });
            for (let l0 = 0; l0 < 2; l0++)
              o.add(new Gt(0.42 - l0 * 0.12, 0.11, 5, 12), s.vc, {
                pos: [X, 0.62 + l0 * 0.2, W],
                rot: [Math.PI / 2, 0, l0],
                color: 13617056,
              });
            (o.add(new Z0(0.12, 0.4, 5), s.vc, {
              pos: [X + 0.05, 1.05, W],
              rot: [0.5, 0, 0.3],
              color: 13617056,
            }),
              $(X, W, 0.65));
          } else {
            o.add(new $0(0.32, 0.45, 1.3, 7), s.vc, { pos: [X, 0.65, W], color: 4864556, olLo: G0 });
            for (let l0 = 0; l0 < 4; l0++)
              o.add(new Z0(0.1, 0.4, 4), s.vc, {
                pos: [X + Math.cos(l0 * 1.6) * 0.22, 1.42, W + Math.sin(l0 * 1.6) * 0.22],
                rot: [Math.cos(l0) * 0.3, 0, Math.sin(l0) * 0.3],
                color: 5916214,
                outline: !1,
                cast: !1,
              });
            (o.add(new Gt(0.4, 0.05, 4, 14), s.vc, {
              pos: [X, 0.5, W],
              rot: [Math.PI / 2 - 0.3, 0, 0],
              color: L.dark,
              outline: !1,
              cast: !1,
            }),
              o.add(new Gt(0.36, 0.05, 4, 14), s.vc, {
                pos: [X, 0.95, W],
                rot: [Math.PI / 2 + 0.25, 0, 0],
                color: L.dark,
                outline: !1,
                cast: !1,
                min: 'mid',
              }),
              $(X, W, 0.5));
          }
          t0(X, W, 0.7, 1.2);
        }
      }
    });
    for (const M of Ko) {
      const w = M;
      if ((ut == null || ut.habitat(M), so(M) === 'pond')) {
        for (const [L, u] of [
          [200, 1.1],
          [300, 0.85],
          [20, 0.75],
        ]) {
          const y = p(w, L, w.r + u * 0.95 + 0.1, u * 0.95, 60);
          y &&
            (se.push({
              p: [y[0], u * 0.3, y[1]],
              r: [e(), e() * 6, e() * 0.3],
              s: [u * 1.15, u * 0.8, u],
              c: new vt(0.86, 0.95, 0.82),
            }),
            $(y[0], y[1], u * 0.95));
        }
        const P = p(w, 250, w.r + 0.7, 0.45, 70);
        if (P) {
          const [L, u, y] = P,
            E = -Math.sin(y),
            I = Math.cos(y);
          (o.add(z0(0.32, 0.36, 8), s.vc, {
            matrix: U0([L - E * 1.2, 0.18, u - I * 1.2], [L + E * 1.2, 0.26, u + I * 1.2]),
            color: 5980464,
          }),
            o.add(new R0(0.2, 6, 4), s.vc, {
              pos: [L + E * 0.3, 0.5, u + I * 0.3],
              scale: [1.4, 0.5, 1],
              color: 6257220,
              outline: !1,
              cast: !1,
              min: 'mid',
            }));
          for (const G of [-0.8, 0.8]) i(L + E * G, u + I * G, 0.4) && $(L + E * G, u + I * G, 0.4);
        }
        Uo.push({ x: w.x, y: 0.3, z: w.z, kind: 'mist', size: 2.2, element: 'thuy', place: 'camp:pond' });
      } else if (so(M) === 'nest') {
        for (const [P, L] of [
          [205, 2.1],
          [265, 1.5],
          [330, 1.1],
          [150, 1.7],
        ]) {
          const u = p(w, P, w.r + 0.75, 0.6, 40);
          if (!u) continue;
          const [y, E] = u;
          o.add(new $0(0.42, 0.55, L, 8), s.vc, { pos: [y, L / 2, E], color: 5126698, olLo: G0 });
          for (let I = 0; I < 4; I++) {
            const G = I * 1.57 + L;
            o.add(new Z0(0.13, 0.45 + (I % 2) * 0.3, 4), s.vc, {
              pos: [y + Math.cos(G) * 0.25, L + 0.15, E + Math.sin(G) * 0.25],
              rot: [Math.sin(G) * 0.25, 0, -Math.cos(G) * 0.25],
              color: 7230528,
              outline: !1,
              cast: !1,
            });
          }
          for (let I = 0; I < 3; I++) {
            const G = I * 2.1 + 0.5;
            o.add(z0(0.09, 0.14, 5), s.vc, {
              matrix: U0(
                [y + Math.cos(G) * 0.3, 0.3, E + Math.sin(G) * 0.3],
                [y + Math.cos(G) * 0.95, 0, E + Math.sin(G) * 0.95],
              ),
              color: 5126698,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
          }
          (o.add(new R0(0.3, 6, 4), s.vc, {
            pos: [y + 0.2, L * 0.45, E + 0.3],
            scale: [1.2, 0.6, 0.8],
            color: 5204538,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
            $(y, E, 0.6),
            ut == null || ut.stump(y, E, L),
            t0(y, E, 0.7, L));
        }
        for (const P of [235, 300]) {
          const L = p(w, P, w.r + 1.6, 0.45, 40);
          if (!L) continue;
          const [u, y, E] = L,
            I = -Math.sin(E),
            G = Math.cos(E),
            X = 1.4;
          if (!(!i(u + I * X, y + G * X, 0.4) || !i(u - I * X, y - G * X, 0.4))) {
            (o.add(z0(0.34, 0.38, 8), s.vc, {
              matrix: U0([u - I * X, 0.34, y - G * X], [u + I * X, 0.36, y + G * X]),
              color: 5980464,
              olLo: G0,
            }),
              o.add(new io(0.34, 8), s.vc, {
                pos: [u + I * (X + 0.01), 0.36, y + G * (X + 0.01)],
                rot: [0, Math.atan2(I, G), 0],
                color: 10189394,
                outline: !1,
                cast: !1,
                min: 'mid',
              }));
            for (const W of [-X + 0.4, 0, X - 0.4]) $(u + I * W, y + G * W, 0.42);
            t0(u, y, 1.4, 0.8);
          }
        }
        for (let P = 0; P < 6; P++) {
          const L = (P / 6) * 6.283 + 0.4,
            u = w.r - 0.2 + (P % 2) * 0.6,
            y = w.x + Math.cos(L) * u,
            E = w.z + Math.sin(L) * u;
          wo(y, E) < 3.4 ||
            Bt(y, E) < Wt ||
            o.add(new Gt(0.55 + (P % 3) * 0.15, 0.08, 4, 9, Math.PI), s.vc, {
              pos: [y, -0.05, E],
              rot: [0, -L + Math.PI / 2, 0],
              color: 4863526,
              outline: !1,
              cast: !1,
            });
        }
        for (let P = 0; P < 2; P++) {
          const L = P * 2.6 + 0.9,
            u = 1.6 + P * 1.1;
          o.add(new Gt(0.62, 0.045, 3, 12, Math.PI * 0.9), s.vc, {
            pos: [w.x + Math.cos(L) * u, 0.03, w.z + Math.sin(L) * u],
            rot: [Math.PI / 2, 0, L],
            scale: [1.4, 0.55, 0.35],
            color: 13616802,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        }
        for (let P = 0; P < 5; P++)
          o.add(new R0(0.09, 6, 4), s.vc, {
            pos: [w.x - 0.6 + (P % 3) * 0.17, 0.07, w.z + 0.9 + ((P / 3) | 0) * 0.16],
            scale: [1, 0.8, 1.25],
            color: 15393484,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
      } else if (so(M) === 'cairn') {
        const P = [];
        for (let y = 0; y < 11; y++) {
          const E = (y / 11) * 6.283 + 0.2,
            I = w.r + 0.9,
            G = w.x + Math.cos(E) * I,
            X = w.z + Math.sin(E) * I;
          i(G, X, 0.55) && P.push([G, X, E, y]);
        }
        const L = P.findIndex(
          (y, E) => E < P.length - 1 && P[E + 1][3] === y[3] + 1 && Math.sin(y[2]) < -0.5,
        );
        if (
          (P.forEach(([y, E, I, G], X) => {
            const W = X === L || X === L + 1,
              c0 = G % 5 === 3 && !(ut && W),
              l0 = c0 ? 0.6 : W ? 2.4 : 1.6 + ((G * 7) % 5) * 0.22,
              O0 = c0
                ? Y([y, 0.3, E], [Math.PI / 2 - 0.1, -I, 0.2, 'YXZ'])
                : Y([y, 0, E], [((G % 3) - 1) * 0.06, -I + Math.PI / 2, ((G % 2) - 0.5) * 0.08, 'YXZ']),
              _0 = c0 ? 2 : l0;
            if (
              (o.add(Pa(G, _0), s.vc, {
                parent: O0,
                pos: [0, c0 ? 0 : _0 / 2, 0],
                outline: !1,
                lo: () => Pa(G, _0, !0),
              }),
              !c0 && ut)
            )
              ut.cairn(O0, _0);
            else if (!c0) {
              const W0 = { parent: O0, outline: !1, cast: !1 };
              for (const j0 of [-1, 1]) {
                const rt = { ...W0, rot: [0, 0, Math.PI / 4] };
                (o.add(h(0.39, 0.39, 0.036), s.vc, {
                  ...rt,
                  pos: [0, _0 * 0.62, j0 * 0.253],
                  color: 5850423,
                }),
                  o.add(h(0.29, 0.29, 0.025), s.vc, {
                    ...rt,
                    pos: [0, _0 * 0.62, j0 * 0.274],
                    color: 14133863,
                  }),
                  o.add(h(0.15, 0.15, 0.022), s.vc, {
                    ...rt,
                    pos: [0, _0 * 0.62, j0 * 0.29],
                    color: 7619376,
                    min: 'mid',
                  }));
              }
              o.add(Gc(G + 2, !0, 'low'), s.vc, {
                ...W0,
                pos: [0, _0 - 0.024, 0],
                scale: [0.47, 0.145, 0.28],
                min: 'mid',
              });
            }
            ($(y, E, 0.55), t0(y, E, 0.6, _0));
          }),
          L >= 0)
        ) {
          const [y, E] = P[L],
            [I, G] = P[L + 1];
          ut == null || ut.lintel(y, E, I, G);
          const X = (I - y) / Math.hypot(I - y, G - E),
            W = (G - E) / Math.hypot(I - y, G - E);
          o.add(h(0.62, 1, 0.5), s.vc, {
            matrix: U0([y - X * 0.45, 2.62, E - W * 0.45], [I + X * 0.45, 2.62, G + W * 0.45]),
            color: 9078653,
            olLo: G0,
          });
        }
        const u = p(w, 300, w.r + 1.6, 0.8, 60);
        if (u) {
          const [y, E, I] = u;
          o.add(h(1.3, 0.45, 1.1), s.vc, { pos: [y, 0.225, E], rot: [0, -I, 0], color: 7828074, olLo: G0 });
          const G = Y([y + Math.cos(I) * 0.4, 0.42, E + Math.sin(I) * 0.4], [0.2, -I + 0.4, 1.35]);
          (o.add(h(0.85, 1, 0.75), s.vc, { parent: G, color: 10327947, olLo: G0 }),
            o.add(h(0.45, 0.55, 0.05), s.vc, {
              parent: G,
              pos: [0, 0.05, 0.39],
              color: 2762276,
              outline: !1,
              cast: !1,
            }),
            o.add(new Z0(0.85, 0.55, 4), s.vc, {
              pos: [y + Math.cos(I + 1.2) * 1.2, 0.3, E + Math.sin(I + 1.2) * 1.2],
              rot: [0.4, 0.785 - I, 0.9],
              color: 5917242,
              olLo: G0,
            }),
            o.add(h(0.5, 0.06, 0.3), s.vc, {
              pos: [y - 0.2, 0.47, E + 0.1],
              rot: [0, -I, 0],
              color: 13608540,
              outline: !1,
              cast: !1,
              min: 'mid',
            }),
            $(y, E, 0.85));
          const X = y + Math.cos(I + 1.2) * 1.2,
            W = E + Math.sin(I + 1.2) * 1.2;
          (i(X, W, 0.6) && $(X, W, 0.6), t0(y, E, 1.2, 1.4));
        }
      } else if (so(M) === 'marsh') {
        const P = [
          [-5.6, 3.2],
          [-3.2, 2],
          [-1.2, 1.4],
          [0.6, 0],
          [1.7, -1.3],
        ].map(([u, y]) => [w.x + u, w.z + y]);
        Oo(P, 0.42).forEach((u, y) => {
          if (y % 7 === 5 || y % 11 === 8) return;
          const E = y % 4 === 2 ? 0.05 : 0;
          if (
            (o.add(h(1.25 - (y % 3) * 0.08, 0.07, 0.3), s.vc, {
              pos: [u.x, 0.08 - E, u.z],
              rot: [
                ((y % 5) - 2) * 0.03,
                Math.atan2(u.dx, u.dz) + ((y % 3) - 1) * 0.07,
                ((y % 4) - 1.5) * 0.05,
              ],
              color: [6970442, 5918272, 7497042][y % 3],
              outline: !1,
              cast: !1,
            }),
            y % 5 === 0)
          )
            for (const I of [-1, 1])
              o.add(z0(0.06, 0.07, 5), s.vc, {
                pos: [u.x - u.dz * I * 0.7, 0.18, u.z + u.dx * I * 0.7],
                scale: [1, 0.36 + (y % 3) * 0.08, 1],
                color: 5128756,
                outline: !1,
                cast: !1,
                min: 'mid',
              });
        });
        for (const [u, y] of [
          [160, 3.2],
          [255, 2.6],
        ]) {
          const E = p(w, u, w.r + 1, 0.7, 50);
          E &&
            (Lo.push({ p: [E[0], 0, E[1]], r: [0, e() * 6.283, 0], s: y / 3, c: new vt(0.72, 0.72, 0.7) }),
            $(E[0], E[1], 0.6));
        }
        for (const u of [300, 40, 110]) {
          const y = p(w, u, w.r + 0.7, 0.5, 50);
          if (!y) continue;
          const [E, I] = y;
          (ut == null || ut.stump(E, I, 0.75),
            o.add(new $0(0.32, 0.5, 0.75, 7), s.vc, {
              pos: [E, 0.375, I],
              color: 4866100,
              outline: !1,
              cast: !1,
              olLo: G0,
            }),
            o.add(new R0(0.3, 6, 4), s.vc, {
              pos: [E, 0.78, I],
              scale: [1.1, 0.4, 1.1],
              color: 6257220,
              outline: !1,
              cast: !1,
              min: 'mid',
            }),
            $(E, I, 0.5));
        }
        Uo.push({ x: w.x, y: 0.3, z: w.z, kind: 'mist', size: w.r, element: 'moc', place: 'camp:marsh' });
      }
    }
  }
  const ia = [];
  function Xe(e, c, n = !1) {
    return (
      ia.push(Zr(e, c, n, !1, a || (r.cinderPhone && Do))),
      e.traverse((i) => {
        (i.updateMatrix(), (i.matrixAutoUpdate = !1));
      }),
      e
    );
  }
  const le = new ka(),
    Ts = new ge(),
    Is = new ka();
  let He,
    Mn = !1;
  const Xo = new za();
  function Ds(e, c, n = !!c) {
    if (!f.visible) return;
    le.setFromProjectionMatrix(Ts.multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse));
    const i = (a || r.cinderPhone) && b === 'high' && c ? Hr(le, c, Is) : null;
    for (const p of ia) p(le, c, null, i, e);
    if ((He == null || He(le, n, c), (Mn = !0), b === 'high')) {
      da(Je, le);
      for (const p of N0)
        (Xo.center.copy(p.mesh.position),
          (Xo.radius = Math.hypot(p.W, p.H, 1.3)),
          (le.intersectsSphere(Xo) || (c != null && c.intersectsSphere(Xo))) && yn(p, Je));
    }
  }
  {
    const e = [
      [-24.6, -16.5, 1.16],
      [-23.4, -16.9, 0.72],
      [-22, -15.9, 0.84],
      [-21.8, -12, 0.95],
      [-19.6, -12.3, 0.61],
      [-17.3, -10, 1.08],
      [-15.2, -7.7, 0.72],
      [-13.5, -8.5, 0.82],
      [17.3, -10.6, 0.78],
      [20.9, -13.2, 1.1],
      [23.1, -15.5, 0.67],
    ].map(([p, h, v]) => ({ p: [p, 0, h], s: v, r: [0, p * 4, 0] }));
    for (const {
      p: [p, , h],
      s: v,
    } of Lo)
      Le(p, h) && e.push({ p: [p - v * 0.59, 0, h + 0.33], s: 0.86 * v, r: [0, h, 0] });
    o.addInst(Ca('brush', 'high'), s.vc, e, { receive: !0 });
    const c = ht(16777215, { vertexColors: !0 });
    a && (c.defines.WINTER_PLAIN = 1);
    const n = Qr(c, K0, Nt),
      i = m == null ? void 0 : m.trees(K0, Nt, he);
    for (const [p, h] of [
      ['pine', Ao],
      ['maple', ce],
      ['bare', Lo],
    ]) {
      const v = h.map((x) => {
          const k = Math.sin(x.p[0] * 11 + x.p[2] * 5) * 0.12;
          return { ...x, s: [x.s * (0.93 + k), x.s * (1 - k * 0.78), x.s * (0.93 - k * 0.6)] };
        }),
        D = (x) => {
          const k = i
            ? i(p, x, v)
            : n((z) => he(Ca(p, x), z, v, { cast: x !== 'low', receive: x !== 'low' }));
          return Xe(k);
        };
      F(f, { high: () => D('high'), mid: () => D('mid'), low: () => D('low') });
    }
  }
  for (const e of [...Ao, ...ce, ...Lo]) {
    const c = typeof e.s == 'number' ? e.s : 1;
    t0(e.p[0], e.p[2], 1.25 * c, 4.2 * c);
  }
  yield;
  {
    let e = 0,
      c = 0;
    for (; e < (St ? 61 : 30) && c++ < 3e3;) {
      const n = St ? -78 + d() * 156 : -54 + d() * 108,
        i = -33 + d() * (St ? 123 : 88),
        p = Math.min(0.45 + d() * 1.2, Fo(n, i, 1) / 1.45);
      if (!Ze(n, i, p, 3.4 + p)) continue;
      ((So(n, i) > 0.5 || d() < 0.4 ? re : se).push({
        p: [n, p * 0.3, i],
        r: [d(), d() * 6, d() * 0.4],
        s: [p * (1 + d() * 0.4), p * (0.7 + d() * 0.4), p * (1 + d() * 0.3)],
        c: Zo(0.85, 1.05),
      }),
        p > 0.6 ? $(n, i, p * 0.95) : f0(n, i, p),
        e++);
    }
    for (let n = 0; n < 60; n++) {
      const i = d() < 0.33 ? 0 : d() < 0.5 ? 1 : 2,
        p = i === 0 ? -60 - d() * 22 : i === 1 ? 61 + d() * 22 : -80 + d() * 160,
        h = i === 2 ? 60 + d() * 22 : -25 + d() * 105,
        v = Math.min(0.8 + d() * 1.8, Fo(p, h, 2) / 1.15),
        D = { p: [p, v * 0.3, h], r: [d(), d() * 6, d() * 0.3], s: [v, v * 0.8, v * 1.1], c: Zo(0.85, 1.05) };
      (St && Le(p, h)) || re.push(D);
    }
  }
  const Cs = a ? (...e) => Xe(he(...e), 0) : he;
  (yield,
    Ir({ root: f, variant: F, instancedChunks: Cs, art: Ct, plain: se, snow: re, den: wn, B: o, vc: s.vc }));
  for (const e of [...se, ...re, ...wn]) t0(e.p[0], e.p[2], Math.max(e.s[0], e.s[2]) * 0.95, e.s[1] * 1.1);
  {
    const e = [];
    for (let p = -82; p < 82; p += 3 + d() * 3)
      Math.abs(p) < 11 ||
        Math.abs(Math.abs(p) - 40) < 4.5 ||
        Ut.some((h) => Math.abs(p - h.x) < 6.5) ||
        e.push({
          p: [p, 0, -35.6],
          r: [0, d() * 0.4, 0],
          s: [1.2 + d() * 1, 0.4 + d() * 0.25, 0.7 + d() * 0.3],
        });
    const c = [...Ao, ...ce, ...Lo, ...se, ...re].filter((p) => Le(p.p[0], p.p[2]));
    for (const p of c) {
      const [h, , v] = p.p;
      if (d() < 0.45 || So(h, v) < 0.25) continue;
      const D = Math.PI * (0.65 + d() * 0.5),
        x = 0.9 + d() * 0.5,
        k = h + Math.cos(D) * x,
        z = v + Math.sin(D) * x;
      if (eo(k, z) < 3.4 || _o(k, z, 0.8) || be(k, z, 1.2)) continue;
      let R = !1;
      for (const [V, K] of [...Dn, ..._a]) Math.hypot(k - V, z - K) < 2.5 && (R = !0);
      R ||
        e.push({
          p: [k, 0, z],
          r: [0, -D + d() * 0.6, 0],
          s: [0.9 + d() * 0.7, 0.22 + d() * 0.12, 0.6 + d() * 0.3],
        });
    }
    const n = (p, h, v = 16777215) => {
        const D = () => new R0(1, p, h, 0, Math.PI * 2, 0, Math.PI / 2);
        return bt([
          { g: D(), c: v },
          { g: D(), m: Y([0.75, 0, 0.2], null, [0.6, 0.8, 0.7]), c: v },
          { g: D(), m: Y([-0.7, 0, -0.15], null, [0.55, 0.7, 0.6]), c: v },
        ]);
      },
      i = ht(14081508);
    (F(f, {
      high: () => Xe(Na(n(10, 5, i.color), s.vc, e, { cast: !1, receive: !0, outline: $t }, Ra), 0),
      mid: () =>
        Na(
          n(7, 3, i.color),
          s.vc,
          e.filter((p, h) => p.p[2] === -35.6 || h % 3 !== 0),
          { cast: !1, receive: !0, outline: $t },
          48,
        ),
      low: null,
    }),
      o.addLow(
        n(6, 2),
        e.filter((p) => p.p[2] === -35.6).map((p) => ({ ...p, c: 14081508 })),
      ));
  }
  {
    const e = [];
    let c = 0;
    for (; e.length < 420 && c++ < 8e3;) {
      c % 512 === 0 && (yield);
      const p = -60 + d() * 120,
        h = -33 + d() * 95;
      if (
        d() < So(p, h) * 0.8 ||
        eo(p, h) < 3 ||
        Math.hypot(p - Et.x, h - Et.z) < 11 ||
        Math.hypot(p - Lt.x, h - Lt.z) < 12 ||
        Math.hypot(p - kt.x, h - kt.z) < kt.r + 0.7 ||
        (h < -30 && Math.abs(p) < Io.halfWidth + 1) ||
        Mo.some(([x, k]) => Math.hypot(p - x, h - k) < 4.5) ||
        Bt(p, h) < Wt + 0.3 ||
        _o(p, h, 0.3)
      )
        continue;
      let v = !1;
      for (const x of O)
        if (Math.hypot(p - x.x, h - x.z) < x.r + 0.2) {
          v = !0;
          break;
        }
      if (v) continue;
      const D = [10194773, 11901532, 8355148, 12757096, 9335880];
      e.push({ p: [p, 0, h], r: [0, d() * 6, 0], s: 0.7 + d() * 0.7, c: D[(d() * D.length) | 0] });
    }
    const n = [];
    for (let p = 0; p < 5; p++) {
      const h = (p / 5) * Math.PI * 2;
      n.push({
        g: new Z0(0.045, 0.6 + (p % 2) * 0.2, 3),
        m: Y([Math.cos(h) * 0.08, 0.3, Math.sin(h) * 0.08], [Math.sin(h) * 0.35, 0, -Math.cos(h) * 0.35]),
      });
    }
    const i = [];
    for (let p = 0; p < 3; p++) {
      const h = (p / 3) * Math.PI * 2;
      i.push({
        g: new Z0(0.05, 0.62 + (p % 2) * 0.2, 3, 1, !0),
        m: Y([Math.cos(h) * 0.08, 0.31, Math.sin(h) * 0.08], [Math.sin(h) * 0.35, 0, -Math.cos(h) * 0.35]),
      });
    }
    F(f, {
      high: () => Xe(he(bt(n), s.plain, e, { cast: !1 }, Ra), 0),
      mid: () => he(bt(i), s.plain, e, { cast: !1 }, 48),
      low: null,
    });
  }
  yield;
  const bn = (e) => {
    const c = [],
      n = new vt(7568006),
      i = new vt(6252146),
      p = new vt(13226972),
      h = new vt(12043215),
      v = (z, R, V, K, r0, F0 = 1, S0 = 1, q = 0.55, M = 9) => {
        const w =
            e === 'high'
              ? new Z0(V, K, M, 5, !0)
              : e === 'mid'
                ? new Z0(V, K, M, 3, !0)
                : new Z0(V, K, Math.max(5, M - 3), 2, !0),
          P = w.attributes.position;
        for (let u = 0; u < P.count; u++) {
          const y = P.getX(u),
            E = P.getY(u),
            I = P.getZ(u),
            G = (E + K / 2) / K;
          if (G > 0.99) {
            P.setXYZ(u, y + (Cn(1, 2, 3, r0) - 0.5) * V * 0.25, E, I);
            continue;
          }
          const X = Cn(y, E, I, r0),
            W = Cn(y, E, I, r0 + 9),
            c0 = 0.78 + X * 0.44;
          P.setXYZ(u, y * c0, E + (W - 0.5) * K * 0.09 * (1 - G), I * c0);
        }
        (w.translate(0, K / 2 - 1.5, 0), w.rotateY(r0));
        const L = K;
        c.push({
          g: w,
          m: Y([z, 0, R], null, [F0, 1, S0]),
          flat: !0,
          f: (u, y, E, I, G, X, W, c0) => {
            const l0 = (y + 1.5) / L,
              O0 = pn(W, r0 | 0, 5);
            l0 > q + (O0 - 0.5) * 0.14 && G > 0.15 ? c0.copy(O0 < 0.5 ? p : h) : c0.copy(O0 < 0.5 ? n : i);
          },
        });
      };
    [
      [-128, -70, 24, 34],
      [-104, -66, 22, 32],
      [-80, -72, 24, 42],
      [-56, -66, 22, 34],
      [-32, -74, 26, 46],
      [-8, -68, 22, 36],
      [14, -78, 26, 46],
      [36, -68, 22, 34],
      [58, -74, 24, 42],
      [82, -66, 22, 32],
      [104, -72, 24, 38],
      [128, -66, 22, 31],
      [-92, -98, 30, 50],
      [-46, -102, 32, 52],
      [0, -104, 32, 48],
      [46, -100, 32, 54],
      [92, -98, 30, 46],
    ].forEach(([z, R, V, K], r0) => v(z, R, V, K, 11 + r0 * 3.1, 1.35, 0.85));
    for (let z = -84, R = 0; z <= 84; z += 12, R++)
      v(z + (R % 2) * 3, -52 - (R % 3) * 1.5, 9, 9 + ((R * 7) % 6), 40 + R * 1.7, 1.3, 0.9, 0.62, 7);
    for (const z of [-1, 1])
      (v(z * (St ? 89 : 72), -40, 13, 24, 7 + z, 1, 1.1, 0.62, 8),
        v(z * (St ? 98 : 82), -27, 12, 18, 13 + z, 1, 1.2, 0.62, 8),
        v(z * 66, -52, 11, 20, 17 + z, 1, 1, 0.6, 7));
    for (let z = -16; z <= 112; z += 16)
      (v((St ? -108 : -96) - (z % 3) * 3, z, 16, 15 + ((z * 7) % 9), 31 + z, 1, 1.4, 0.58),
        v((St ? 108 : 97) + (z % 4) * 2, z + 6, 16, 14 + ((z * 5) % 10), 57 + z, 1, 1.4, 0.58));
    for (let z = -90; z <= 90; z += 17)
      v(
        z + ((z * 3) % 5),
        (St ? 124 : 98) + ((z * 7) % 6),
        17,
        13 + Math.abs((z * 11) % 9),
        83 + z,
        1.4,
        1,
        0.58,
      );
    const x = bt(c),
      k = new xt(x, s.vc);
    return ((k.name = 'mountains'), (k.receiveShadow = !1), (k.castShadow = !1), k);
  };
  F(f, { high: () => bn('high'), mid: () => bn('mid'), low: () => bn('low') });
  {
    const e = new Jt(1, 1, 1),
      c = ht(10130053);
    (o.addInst(e, c, ao, { outline: $t }),
      o.addLow(
        e,
        ao.map((n) => ({ ...n, c: 10130053 })),
        G0,
      ));
  }
  (yield,
    l == null ||
      l.dress({
        B: o,
        M: s,
        matBetween: U0,
        mat4: Y,
        mergeGeos: bt,
        smallFire: ae,
        lamp: no,
        lamps: ze,
        glowWarm: nt,
        shadowBlobs: j,
        makeBanner: Wo,
        flames: Te,
        roads: cn,
        span: de,
        fires: Be,
        onBridge: sc,
        inWater: be,
        roadDist: eo,
        pines: Ao,
        bares: Lo,
        autumns: ce,
        bridges: xe,
        ice: { stream: Yt, width: Wt, pond: kt, distance: Bt },
      }));
  const Ho = (() => {
      const i = It(10722),
        p = new Float32Array(2300 * 3),
        h = new Float32Array(2300);
      for (let k = 0; k < 2300; k++) {
        const z = k < 1500 ? d : i;
        ((p[k * 3] = (z() - 0.5) * 64),
          (p[k * 3 + 1] = z() * 22),
          (p[k * 3 + 2] = (z() - 0.5) * 64),
          (h[k] = z()));
      }
      const v = new oe();
      (v.setAttribute('position', new to(p, 3)), v.setAttribute('aRand', new to(h, 1)));
      const D = new On({
          uniforms: {
            uTime: { value: 0 },
            uFlow: K0.flow,
            uFocus: { value: new Zt() },
            uScale: { value: 800 },
            uMaxSize: { value: 9 },
          },
          vertexShader: `
        uniform vec4 uFlow;
        uniform float uTime; uniform vec3 uFocus; uniform float uScale; uniform float uMaxSize;
        attribute float aRand; varying float vA;
        void main() {
          vec3 p = position;
          float t = uTime;
          p.y = mod(p.y - t * (0.8 + aRand * 0.8), ${(22).toFixed(1)});
          float gust = sin(t * .91 + p.z * .15 + p.y * .34);
          p.xz += uFlow.zw * (.86 + .29 * aRand);
          p.x += sin(t * .64 + aRand * 40.) * .65 + gust * (.46 + .37 * aRand);
          p.z += cos(t * 0.45 + aRand * 25.0) * 0.6;
          vec2 rel = mod(p.xz - uFocus.xz + ${(64 / 2).toFixed(1)}, ${(64).toFixed(1)}) - ${(64 / 2).toFixed(1)};
          vec4 mv = viewMatrix * vec4(uFocus.x + rel.x, p.y, uFocus.z + rel.y, 1.0);
          gl_Position = projectionMatrix * mv;
          float dist = max(-mv.z, 0.1);
          gl_PointSize = clamp((.045 + aRand * aRand * .082) * uScale / dist, 1.0, uMaxSize);
          vA = smoothstep(0.0, 1.5, p.y) * (1.0 - smoothstep(${(18).toFixed(1)}, ${(22).toFixed(1)}, p.y))
             * smoothstep(5.0, 14.0, dist) * (1.0 - smoothstep(60.0, 110.0, dist))
             * (1.0 - smoothstep(24.0, 32.0, length(rel)));
        }`,
          fragmentShader: `
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = (1. - smoothstep(.09, .5, d)) * vA * .72;
          if (a < 0.01) discard;
          gl_FragColor = vec4(0.9, 0.93, 0.97, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
          transparent: !0,
          depthWrite: !1,
        }),
        x = new Xs(v, D);
      return (
        (x.frustumCulled = !1),
        (x.renderOrder = 10),
        (x.onBeforeRender = (k, z, R) => {
          D.uniforms.uScale.value = R.projectionMatrix.elements[5] * k.domElement.height * 0.5;
        }),
        f.add(x),
        o0.push((k) => {
          (v.setDrawRange(0, k === 'high' ? 2300 : k === 'mid' ? 1180 : 460),
            (D.uniforms.uMaxSize.value = k === 'high' ? 9 : k === 'mid' ? 7 : 5));
        }),
        D
      );
    })(),
    ie = [Te.outer, Te.mid, Te.core].map((e, c) => {
      const n = new Fn(us, e, Math.max(1, Bo[c].length));
      return (
        (n.count = Bo[c].length),
        (n.castShadow = !1),
        (n.frustumCulled = !1),
        n.setColorAt(0, new vt(1, 1, 1)),
        (n.name = 'flames-' + c),
        f.add(n),
        n
      );
    }),
    fa = new ge(),
    qe = new Zt(),
    je = new Zt(),
    Ve = new Ka(),
    qo = new vt();
  function da(e, c) {
    for (let n = 0; n < 3; n++) {
      const i = ie[n],
        p = Bo[n];
      let h = 0;
      for (let v = 0; v < p.length; v++) {
        const D = p[v];
        if (D.grp && !D.grp.visible) continue;
        const x = D.flare ? D.flare() : 0,
          k = 1 + 0.7 * x;
        if (
          c &&
          (Xo.center.set(D.x, D.y, D.z), (Xo.radius = D.sx * k * (4 + x) + 1.1), !c.intersectsSphere(Xo))
        )
          continue;
        const z =
          Math.sin(e * 11 + D.ph) * 0.5 +
          Math.sin(e * 17.3 + D.ph * 2) * 0.3 +
          Math.sin(e * 5.1 + D.ph) * 0.2;
        (qe.set(D.x, D.y, D.z),
          Ve.setFromAxisAngle(Oe, e * D.spin + D.ph),
          je.set(D.sx * k * (1 - z * 0.06), D.sx * k * (1 + z * 0.16 + 0.2 * x), D.sx * k * (1 - z * 0.06)),
          i.setMatrixAt(h, fa.compose(qe, Ve, je)),
          ha(i, h++, n, D, x));
      }
      ((i.count = h),
        (i.visible = h > 0),
        h && ((i.instanceMatrix.needsUpdate = !0), (i.instanceColor.needsUpdate = !0)));
    }
  }
  function ha(e, c, n, i, p) {
    (n === 2 ? qo.setRGB(1 + 0.667 * p, 1 - 0.41 * p, 1 - 0.56 * p) : qo.setRGB(1, 1, 1),
      i.tint && qo.setRGB(qo.r * i.tint[0], qo.g * i.tint[1], qo.b * i.tint[2]),
      e.setColorAt(c, qo));
  }
  const vn = (() => {
    const e = new pe(
      [
        [0, 0],
        [0.56, 0.22],
        [0.42, 0.85],
        [0, 1.5],
      ].map(([n, i]) => new Ot(n, i)),
      5,
    );
    let c = null;
    return {
      geo: e,
      get built() {
        return !!c;
      },
      meshes() {
        return (
          c ||
          ((c = [0, 2].map((n) => {
            const i = new Fn(e, ie[n].material, Math.max(1, Bo[n].length));
            return (
              (i.count = 0),
              (i.castShadow = !1),
              (i.frustumCulled = !1),
              i.setColorAt(0, new vt(1, 1, 1)),
              (i.name = 'flames-lo-' + n),
              f.add(i),
              i
            );
          })),
          C.set(e, () => b === 'low'),
          c)
        );
      },
    };
  })();
  for (const e of ie) C.set(e.geometry, () => b !== 'low');
  const pa = { mid: 72, low: 58 },
    As = [0, 1, 2],
    Ls = [0, 2];
  function ua(e, c, n, i) {
    const p = pa[b] * pa[b],
      h = c ? c.x : 0,
      v = c ? c.z : 0;
    for (let D = 0; D < n.length; D++) {
      const x = n[D],
        k = i[D],
        z = Bo[k];
      let R = 0;
      for (let V = 0; V < z.length; V++) {
        const K = z[V];
        if (K.grp && !K.grp.visible) continue;
        const r0 = K.x - h,
          F0 = K.z - v;
        if (r0 * r0 + F0 * F0 > p) continue;
        const S0 = K.flare ? K.flare() : 0,
          q = 1 + 0.7 * S0,
          M =
            Math.sin(e * 11 + K.ph) * 0.5 +
            Math.sin(e * 17.3 + K.ph * 2) * 0.3 +
            Math.sin(e * 5.1 + K.ph) * 0.2;
        (qe.set(K.x, K.y, K.z),
          Ve.setFromAxisAngle(Oe, e * K.spin + K.ph),
          je.set(K.sx * q * (1 - M * 0.06), K.sx * q * (1 + M * 0.16 + 0.2 * S0), K.sx * q * (1 - M * 0.06)),
          x.setMatrixAt(R, fa.compose(qe, Ve, je)),
          ha(x, R, k, K, S0),
          R++);
      }
      ((x.count = R),
        (x.instanceMatrix.needsUpdate = !0),
        x.instanceColor && (x.instanceColor.needsUpdate = !0));
    }
  }
  (o0.push((e) => {
    const c = e === 'low';
    for (let n = 0; n < 3; n++) ((ie[n].visible = !c), e === 'high' && (ie[n].count = Bo[n].length));
    if (c || vn.built) for (const n of vn.meshes()) n.visible = c;
  }),
    yield);
  function* ma() {
    const e = new Kt();
    return (
      (e.name = 'scenery'),
      (e.matrixAutoUpdate = !1),
      yield* o.build(e, s.vc, a || r.cinderPhone),
      (He = dr(e, !1, a)),
      e
    );
  }
  const Es = b === 'low' ? null : yield* ma();
  (F(f, {
    high: () => Es || ma(),
    mid: 'high',
    *low() {
      const e = new Kt();
      return (
        (e.name = 'scenery-low'),
        yield* o.buildLow(
          e,
          new Map([
            [s.crate, 9069632],
            [s.plank, 8148534],
            [s.lattice, 13152390],
            [s.door, 7222308],
            [We.plaque, 2043480],
            [We.lantern, 14172202],
          ]),
          s.vc,
        ),
        e
      );
    },
  }),
    yield);
  const _s = os(Vt, O, J);
  function yn(e, c) {
    const n = e.geo.attributes.position.array,
      i = e.geo.attributes.normal.array,
      p = e.base,
      h = K0 ? K0.strength : 0;
    if ((K0 && (c = K0.phase / 2.4), e.wave)) return e.wave(c, h);
    const v = e.nx + 1,
      D = e.ny + 1;
    for (let x = 0; x < D; x++)
      for (let k = 0; k < v; k++) {
        const z = (x * v + k) * 3,
          R = p[z],
          V = p[z + 1],
          K = Math.abs(R) / e.W,
          r0 =
            Math.sin(c * 2.4 + e.seed - K * 4 + V * 0.45) * 0.34 +
            Math.sin(c * 3.9 + e.seed * 2 - K * 7 + V * 0.9) * 0.1;
        n[z + 2] = (r0 * (1 + 0.88 * h) + 0.08 * h) * K * (0.6 + 0.4 * (-V / e.H));
      }
    for (let x = 0; x < D; x++)
      for (let k = 0; k < v; k++) {
        const z = (x * v + k) * 3,
          R = k > 0 ? k - 1 : k,
          V = k < e.nx ? k + 1 : k,
          K = x > 0 ? x - 1 : x,
          r0 = x < e.ny ? x + 1 : x,
          F0 = (x * v + R) * 3,
          S0 = (x * v + V) * 3,
          q = (K * v + k) * 3,
          M = (r0 * v + k) * 3,
          w = (n[S0 + 2] - n[F0 + 2]) / (p[S0] - p[F0]),
          P = (n[M + 2] - n[q + 2]) / (p[M + 1] - p[q + 1]),
          L = Math.sqrt(w * w + P * P + 1);
        ((i[z] = -w / L), (i[z + 1] = -P / L), (i[z + 2] = 1 / L));
      }
    ((e.geo.attributes.position.needsUpdate = !0), (e.geo.attributes.normal.needsUpdate = !0));
  }
  const Fs = Dr(f, ze, l ? 0.52 : 1);
  let Je = 0,
    xa = null,
    ga = 'battle';
  function kn(e, c, n, i = ga) {
    ((Je = c),
      (xa = n),
      (ga = i),
      l == null || l.update(c, n, i),
      K0 == null || K0.update(e),
      Nt && n && Nt.set(n.x, 1.28, n.z),
      Fs(c, Pe[0].grp.visible, (K0 == null ? void 0 : K0.strength) ?? 0.28),
      L0 && ((q0 && b === 'low' && L0.light()) !== ft ? gt() : ft && L0.bake()),
      b === 'high' ? Mn || da(c) : b === 'mid' ? ua(c, n, ie, As) : ua(c, n, vn.meshes(), Ls));
    for (let p = 0; p < J0.length; p++) {
      const h = J0[p],
        v =
          Math.sin(c * 9.3 + h.ph) * 0.5 +
          Math.sin(c * 14.7 + h.ph * 1.7) * 0.3 +
          Math.sin(c * 3.1 + h.ph) * 0.2;
      h.light.intensity = h.base * (1 + v * h.amt);
    }
    for (let p = 0; p < it.length; p++) {
      const h = it[p];
      ((h.o.rotation.z = Math.sin(c * 1.3 + h.ph) * 0.04),
        K0 && (h.o.rotation.z += (0.08 + 0.06 * Math.sin(K0.phase + h.ph)) * K0.strength),
        (h.o.rotation.x = Math.sin(c * 0.9 + h.ph * 2) * 0.03));
    }
    if (b === 'high') {
      if (!Mn) for (const p of N0) yn(p, c);
    } else {
      const p = b === 'mid' ? 70 : 55,
        h = n ? n.x : 0,
        v = n ? n.z : 0;
      for (let D = 0; D < N0.length; D++) {
        const x = N0[D],
          k = x.x - h,
          z = x.z - v;
        (k * k + z * z < p * p || !x.waved) && (yn(x, c), (x.waved = !0));
      }
    }
    Ho.update
      ? Ho.update(e, c, n, i)
      : ((Ho.uniforms.uTime.value = c), n && Ho.uniforms.uFocus.value.copy(n));
    for (let p = 0; p < No.length; p++) No[p].update(e, c);
    (un.update(e), Ne == null || Ne.update(e, c));
    for (let p = 0; p < Ae.length; p++) Ae[p].update(e, c);
  }
  for (const e of No) e.setHealth(1);
  M0 = !0;
  function Os(e, c, n) {
    const i = e.built[c];
    i &&
      i.traverse((p) => {
        p.geometry && n.set(p.geometry, !0);
      });
  }
  function Gs() {
    const e = new Map(),
      c = new Map();
    for (const n of A) {
      const i = h0(n, b);
      for (const p in n.built) Os(n, p, p === i ? e : c);
    }
    for (const [n, i] of C) (i() ? e : c).set(n, !0);
    for (const n of c.keys()) e.has(n) || n.dispose();
    for (const n in Z) (ft || Z[n] !== y0.map) && Z[n].dispose();
  }
  function wa(e) {
    b = e;
    for (const c of A) Re(N(c, e));
    for (const c of o0) c(e);
    (gt(), l == null || l.setDetail(e));
  }
  function Rs(e) {
    e === b || !In.includes(e) || (wa(e), Gs(), kn(0, Je, xa));
  }
  return (
    wa(b),
    kn(0, 0, null),
    {
      bounds: { ...Vt },
      circles: O,
      boxes: J,
      resolve: _s,
      roads: cn.map((e) => e.map((c) => c.slice())),
      trails: St ? sn : void 0,
      wallZ: Mt,
      safeZone: { x: Et.x, z: Et.z, r: Et.r },
      spots: JSON.parse(JSON.stringify(To)),
      shopSpots: la.map((e) => ({ ...e })),
      kingSpots: Po.map((e) => ({ ...e, element: Bn[e.type] })),
      campSpots: Ko.map((e) => ({ ...e, mobs: e.mobs.map((c) => c.slice()) })),
      ambientEmitters: Uo.map((e) => ({ ...e })),
      fires: Be,
      update: kn,
      cullTrees: Ds,
      wind: K0,
      gust: (e) => K0.gust(e),
      setKingActive(e, c) {
        Ne.setActive(e, c);
      },
      surfaceAt: Kr(xe, (e, c) => Bt(e, c) < Wt || (e - kt.x) ** 2 + (c - kt.z) ** 2 < kt.r ** 2, eo),
      gates: No.map((e) => ({ ...e.point })),
      gateEmitters: bs,
      setGateHealth(e, c) {
        const n = No[e];
        n && n.setHealth(c);
      },
      gateHit(e, c) {
        const n = No[e];
        n && n.hit(c);
      },
      spawns: Ae.map((e) => ({ x: e.x, z: e.z, lane: e.lane })),
      setSpawnActive(e, c, n = !1) {
        const i = Ae[e];
        (i && ((i.on = !!c), (i.incoming = n)), l == null || l.setLane(e, c, n));
      },
      *prepareDetail(e) {
        if (e === b || !In.includes(e)) return;
        for (const n of A) (yield* N(n, e, !0), yield);
        const c = yield* w0(e);
        return {
          texture: c === y0.map ? null : c,
          surfaces: [
            [b0, y0],
            [g0, T0],
          ],
        };
      },
      setDetail: Rs,
      setDirect(e) {
        ((e = !!e), e !== q0 && ((q0 = e), gt()));
      },
      getDetail: () => b,
      setStorm(e) {
        Ho.setLevel && Ho.setLevel(e);
      },
      stormFog: Ho.stormFog,
    }
  );
}
export {
  S as C,
  zo as CJK,
  Zn as FORECOURT,
  ic as GATE_FRONT_DEPTH,
  fn as LANE_CLEAR,
  dn as SPAWN_CLEAR,
  ll as TB_COURT_R,
  ve as WALK_MARGIN,
  i0 as boxGeo,
  dl as buildWorld,
  Zc as buildWorldSteps,
  _t as canvasTex,
  z0 as cylY,
  pn as hash2,
  he as instancedChunks,
  Na as instancedChunksHull,
  il as laneClearanceReport,
  Ft as makeCanvas,
  Y as mat4,
  U0 as matBetween,
  bt as mergeGeos,
  fl as pineGeo,
  cl as prepareWorld,
  Gc as rockGeo,
};
