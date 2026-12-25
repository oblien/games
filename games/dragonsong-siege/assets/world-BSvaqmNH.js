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
import { _ as Ua } from './preload-helper-ckwbz45p.js';
import {
  c as N0,
  B as Qt,
  G as eo,
  V as Vt,
  M as To,
  b as St,
  a as vt,
  P as Gt,
  C as po,
  d as V0,
  e as R0,
  i as oo,
  ad as Bt,
  aG as Xa,
  aF as Fo,
  E as Ne,
  T as Lt,
  a9 as Xn,
  Q as Ss,
  g as Pe,
  D as ja,
  X as ye,
  aC as ke,
  ax as nr,
  A as Ha,
  F as qa,
  h as Va,
  k as pe,
  j as so,
  q as ea,
  aH as ar,
  I as na,
  n as sr,
  S as rr,
  R as cr,
  t as lr,
  w as jn,
  Y as ir,
  o as fr,
  p as dr,
  O as hr,
  U as pr,
  r as ur,
  W as mr,
  N as xr,
  s as gr,
  v as wr,
  l as Ja,
  as as Mr,
  x as br,
  y as vr,
  z as yr,
  H as kr,
  J as zr,
  K as Sr,
  aU as aa,
  Z as Pr,
} from './three.module-DmVVhVvg.js';
import { w as Tr } from './winterBanner-BrmZ5tN0.js';
import { s as Qa, f as Ir } from './stone-TEwUz6Hs.js';
import { m as Ps, a as Ya, s as Dr } from './mergeScenery-DRBigSk7.js';
import {
  f as Je,
  t as dt,
  a as G0,
  p as Ho,
  o as Ft,
  e as je,
  i as Cr,
  g as Lr,
  d as Ka,
  r as It,
} from './toon-mYFpz2Z5.js';
import {
  s as Ar,
  w as Er,
  i as _r,
  e as ts,
  c as Fr,
  d as Or,
  f as Rr,
  g as $r,
  m as ua,
  j as Gr,
  k as Wr,
  n as $t,
  o as Br,
  q as Nr,
  r as Zr,
  u as Ur,
  v as Xr,
  x as Ts,
  y as jr,
  z as Hr,
  A as qr,
  B as Vr,
  a as Hn,
  C as Jr,
  b as Qr,
  h as In,
  l as Yr,
  D as Kr,
  p as pn,
  E as tc,
  F as oc,
  G as ec,
  H as nc,
  I as os,
  J as ac,
  K as sc,
  L as rc,
  M as vo,
  N as cc,
  O as lc,
  P as ic,
  Q as fc,
  R as dc,
  S as hc,
  t as pc,
} from './passWoods-B-KZTmgu.js';
import { l as uc } from './cinderAssets-BjOfoaHH.js';
import { s as mc, b as xc } from './battleView-DuvLsIHW.js';
import { m as Is } from './resolve-C556_1NC.js';
import {
  ao as gc,
  n as es,
  ap as qn,
  T as Dn,
  g as wc,
  d as Mc,
  o as bn,
  m as bc,
  aq as vc,
} from './map-BTntZ7Ml.js';
import { E as sa } from './elements-QiB4Q42q.js';
import { p as yc, s as kc, b as zc, f as Sc } from './blizzard-CFjXk6La.js';
import { c as ra } from './changbaiLook-BCefswYW.js';
import { p as Pc, f as Tc, a as Ic, b as Dc } from './passWeather-B1jDYkiz.js';
import { p as Cc, a as Lc } from './passLanes-CF3-DP1V.js';
import './fx-SsD-wn0D.js';
import './stormLevel-BVg3CaNg.js';
const ma = gc,
  de = Mc,
  ze = xc(de),
  {
    LANES: yt,
    GATES: wt,
    GATE_PATHS: Ac,
    WALL_WALK: Wo,
    HERO_SPAWN: io,
    NPC_SPOTS: De,
    BOUNDS: Ec,
    KING_SPOTS: Io,
    SHOPS: Qe,
    CAMPS: qo,
    ROUTES: _c,
  } = ma,
  F = de === 'truongbach';
let Dt = null,
  un = null,
  Ds = null;
async function Fc() {
  if (!ra(de) || (!F && de !== 'lamdu')) return null;
  try {
    if (!F) {
      const { loadPass: r } = await Ua(
        async () => {
          const { loadPass: s } = await import('./pass-DC4iefiH.js');
          return { loadPass: s };
        },
        __vite__mapDeps([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
      );
      return await r();
    }
    const { loadCinderLake: t } = await Ua(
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
async function Rl(t) {
  typeof Image > 'u' || ([Dt, un, Ds] = await Promise.all([Yr(ra(de)), Fc(), ra(de) && uc(de, t)]));
}
const he = !!ma.expanded,
  Ot = he || F,
  vn = F ? ua.trails : Gr,
  Ze = (t, r) => cc(t, r, vn),
  le = Ot ? 216 : 180,
  qt = { ...Ec },
  Vn = ['low', 'mid', 'high'],
  Mt = -38,
  Pt = F ? bn.slice() : yt[0].pts[yt[0].pts.length - 1].slice(),
  Yo = F
    ? (() => {
        const t = [],
          r = new Set();
        return (
          _c.forEach((s, i) =>
            s.forEach((c, u) => {
              const C = c.slice(yt[i].pts.length - 1).map((h) => h.slice()),
                m = JSON.stringify(C);
              C.length > 1 &&
                !r.has(m) &&
                (r.add(m), t.push({ id: `route ${yt[i].id}>${wt[u].id}`, gate: u, pts: C }));
            }),
          ),
          t
        );
      })()
    : Ac.map((t, r) => ({ id: 'gate-' + wt[r].id, gate: r, pts: [Pt.slice(), ...t.map((s) => s.slice())] })),
  Cn = F
    ? (() => {
        const t = (i, c) =>
            [i, c]
              .map((u) => u.map((C) => C.toFixed(3)).join(','))
              .sort()
              .join('|'),
          r = new Set();
        for (const i of [...yt, ...Yo])
          for (let c = 0; c < i.pts.length - 1; c++) r.add(t(i.pts[c], i.pts[c + 1]));
        const s = [];
        return (
          (ma.LINKS || []).forEach((i, c) =>
            i.forEach((u, C) => {
              if (u)
                for (let m = 0; m < u.length - 1; m++) {
                  const h = t(u[m], u[m + 1]);
                  r.has(h) ||
                    (r.add(h),
                    s.push({
                      id: `link ${wt[c].id}>${wt[C].id}`,
                      gate: C,
                      pts: [u[m].slice(), u[m + 1].slice()],
                    }));
                }
            }),
          ),
          s
        );
      })()
    : [],
  Cs = [...yt, ...Yo, ...Cn],
  fe = wt.findIndex((t) => t.id === 'main') >= 0 ? wt.findIndex((t) => t.id === 'main') : 1,
  Zt = F ? Dn : null,
  Qo = F ? Dn.bridges.map((t, r) => bc(r)) : [],
  Ls = (t, r) => Math.hypot(t - Zt.x, r - Zt.z),
  xo = (t, r, s = 0) => {
    if (!F) return !1;
    const i = Ls(t, r);
    return i > Zt.r - s && i < Zt.R + s;
  },
  Ce = (t, r) => (F ? Math.max(t, r, (t + r + 14) * Math.SQRT1_2) : 1 / 0),
  Oc = (t, r, s) => {
    const [i, c] = Qo[s];
    return Bo(t, r, i[0], i[1], c[0], c[1]);
  },
  ns = (t, r, s = 0) => Qo.some((i, c) => Oc(t, r, c) < Dn.bridges[c].w + s),
  Rc = F ? [...yt, ...Yo, ...Cn].map((t) => t.pts.map((r) => r.slice())) : null,
  Ke = F
    ? Rc
    : (() => {
        const t = yt.find((c) => c.id === 'east') || yt[0],
          r = [...Yo[fe].pts.slice().reverse(), ...t.pts.slice().reverse().slice(1)].map((c) => c.slice()),
          s = (c) => r.some((u) => u[0] === c[0] && u[1] === c[1]),
          i = [r];
        for (const c of yt) {
          if (c === t) continue;
          const u = c.pts.findIndex(s);
          i.push(
            c.pts
              .slice(0, u < 0 ? c.pts.length : u + 1)
              .reverse()
              .map((C) => C.slice()),
          );
        }
        for (const c of Yo) c.gate !== fe && i.push(c.pts.map((u) => u.slice()));
        return i;
      })(),
  ca = F
    ? Ke.flatMap((t) => {
        const r = [];
        let s = [];
        for (let i = 0; i < t.length; i++) {
          s.push(t[i].slice());
          const c = Qo.find(([u, C]) => C[0] === t[i][0] && C[1] === t[i][1]);
          c &&
            i + 1 < t.length &&
            t[i + 1][0] === c[0][0] &&
            t[i + 1][1] === c[0][1] &&
            (r.push(s), (s = []));
        }
        return (r.push(s), r.filter((i) => i.length > 1));
      })
    : Ke.map((t, r) => {
        const s = t.map((u) => u.slice());
        r === 0 && (s[0] = [s[0][0], -36]);
        const i = s[s.length - 1],
          c = yt.find((u) => u.pts[0][0] === i[0] && u.pts[0][1] === i[1]);
        return (
          c && c.id === 'south' && s.push([-1, he ? 105 : 76]),
          c && c.id === 'west' && s.push([i[0] - 6.3, i[1] - 3.7]),
          !c && r > 0 && i[1] < -30 && s.push([i[0], -36]),
          s
        );
      }),
  At = F ? { x: io.x - 3.4, z: io.z + 0.6, r: 7.2 } : { x: 0, z: -24, r: 16 },
  yn = 900,
  Wt = F ? { x: yn, z: yn, r: 10.5 } : { x: yt[0].pts[0][0], z: yt[0].pts[0][1], r: 10.5 },
  gt = F ? { x: qn.x, z: qn.z, r: qn.r } : { x: -16, z: 46, r: 6.5 },
  xt = F ? { x: -yn, z: yn } : { x: yt[1].pts[0][0] - 10, z: yt[1].pts[0][1] - 4.5 },
  mo = (t) => t.look || t.id,
  Jn = [],
  ao = F
    ? []
    : [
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
he && (ao.unshift([110, -11], [93, -5], [81, 1], [74, 4]), ao.push([-76, 23], [-94, 22], [-111, 29]));
const Xt = 2.5;
function jt(t, r) {
  let s = 1 / 0;
  for (let i = 0; i < ao.length - 1; i++)
    s = Math.min(s, Bo(t, r, ao[i][0], ao[i][1], ao[i + 1][0], ao[i + 1][1]));
  return s;
}
const Se = yt
    .map((t) => {
      for (let r = 0; r < t.pts.length - 1; r++)
        for (let s = 0; s < ao.length - 1; s++) {
          const [i, c] = t.pts[r],
            [u, C] = t.pts[r + 1],
            [m, h] = ao[s],
            [M, L] = ao[s + 1],
            g0 = u - i,
            Z = C - c,
            _ = M - m,
            R = L - h,
            j = g0 * R - Z * _;
          if (Math.abs(j) < 1e-9) continue;
          const H = ((m - i) * R - (h - c) * _) / j,
            I = ((m - i) * Z - (h - c) * g0) / j;
          if (H >= 0 && H <= 1 && I >= 0 && I <= 1) {
            const z = Math.hypot(g0, Z);
            return { lane: t.id, x: i + g0 * H, z: c + Z * H, dx: g0 / z, dz: Z / z };
          }
        }
      return null;
    })
    .filter(Boolean),
  So = (t, r) => [Pt[0] + Math.cos((t * Math.PI) / 180) * r, Pt[1] + Math.sin((t * Math.PI) / 180) * r];
function as(t, r) {
  const [s, i] = t[r - 1],
    [c, u] = t[r],
    [C, m] = t[r + 1],
    h = Math.hypot(c - s, u - i),
    M = Math.hypot(C - c, m - u),
    L = (c - s) / h - (C - c) / M,
    g0 = (u - i) / h - (m - u) / M,
    Z = Math.hypot(L, g0);
  return Z < 0.35 ? null : [L / Z, g0 / Z];
}
function Vo(t, r) {
  const s = [];
  let i = 0,
    c = 0;
  for (let u = 0; u < t.length - 1; u++) {
    const [C, m] = t[u],
      [h, M] = t[u + 1],
      L = Math.hypot(h - C, M - m);
    if (!L) continue;
    const g0 = (h - C) / L,
      Z = (M - m) / L;
    let _ = c;
    for (; _ <= L; _ += r) s.push({ x: C + g0 * _, z: m + Z * _, dx: g0, dz: Z, s: i + _ });
    ((c = _ - L), (i += L));
  }
  return s;
}
const $c = -35,
  ss = (t) => (t > 0 ? (t < 0.25 ? 3 : t < 0.5 ? 2 : t < 0.75 ? 1 : 0) : 4),
  Go = {
    spawn: [io.x, io.z],
    elder: De.elder.slice(),
    captain: De.captain.slice(),
    teaLady: De.teaLady.slice(),
    guards: F
      ? wt.flatMap((t) =>
          [-1, 1].map((r) => {
            const s = r * (t.halfWidth + 2.4),
              i = 2;
            return [
              +(t.x - t.nz * s + t.nx * i).toFixed(3),
              +(t.z + t.nx * s + t.nz * i).toFixed(3),
              +Math.atan2(t.nx, t.nz).toFixed(4),
            ];
          }),
        )
      : [
          [-9.1, -34.75, 0.32],
          [9.1, -34.75, -0.32],
          ...wt
            .filter((t) => t.id !== 'main')
            .map((t) => [t.x - Math.sign(t.x) * 5, -34.75, -0.24 * Math.sign(t.x)]),
        ],
    wallGuards: F ? [] : wt.filter((t) => t.id !== 'main').map((t) => [t.x, 7.3, -35.85]),
    banditCamp: [34, 34],
    wolfDen: [-44, 26],
  },
  rs = [Go.spawn, Go.elder, Go.captain, Go.teaLady, ...Go.guards],
  yo = yt.map((t) => t.pts[0]),
  mn = {
    kingPipa: 'moc',
    kingSerpent: 'kim',
    kingSword: 'hoa',
    kingViper: 'moc',
    kingMantis: 'kim',
    kingMonkey: 'hoa',
  },
  kn = [
    ...Io.map((t) => ({ what: `king arena ${t.type}`, x: t.x, z: t.z, r: t.r })),
    ...qo.map((t) => ({ what: `camp ${t.id}`, x: t.x, z: t.z, r: t.r })),
  ],
  Eo = (t, r, s = 0) => kn.some((i) => Math.hypot(t - i.x, r - i.z) < i.r + s),
  cs = 2.2,
  Ye = { r: 11, cam: 14, low: 2 },
  He = (t, r, s) => {
    const i = r - t.x,
      c = s - t.z,
      u = Math.hypot(i, c);
    return u > 1e-6 ? (i + c) / (Math.SQRT2 * u) : 0;
  },
  As = (t, r, s) => Ye.r + (Ye.cam - Ye.r) * Math.min(1, Math.max(0, (He(t, r, s) - 0.2) / 0.5)),
  Oo = (t, r, s = 0) => Io.some((i) => Math.hypot(t - i.x, r - i.z) < As(i, t, r) + s),
  _o = (t, r, s = 0) => (Oo(t, r, s) ? Ye.low : 1 / 0),
  la = (t) => [t.x - 2.4, 2.6],
  Te = F ? { x: bn[0], z: bn[1] } : io,
  zn = (t) => {
    const r = Te.x - t.x,
      s = Te.z - t.z,
      i = Math.hypot(r, s) || 1;
    return [r / i, s / i];
  },
  uo = 2.8,
  Sn = 6,
  ia = { minX: -7, maxX: 7, minZ: -34.6, maxZ: -27 },
  Le = 0.6,
  xa = 1.6,
  Es = F
    ? []
    : wt
        .filter((t) => t.id !== 'main')
        .map((t) => ({
          minX: t.x - t.halfWidth - 1.2,
          maxX: t.x + t.halfWidth + 1.2,
          minZ: -34.6,
          maxZ: -27.5,
        })),
  fa = F ? null : { minX: -Wo.halfWidth, maxX: Wo.halfWidth, minZ: Wo.minZ, maxZ: Wo.maxZ },
  Gc = F
    ? []
    : wt.map((t) => ({
        minX: t.x - t.halfWidth,
        maxX: t.x + t.halfWidth,
        minZ: t.frontZ,
        maxZ: t.frontZ + xa,
      })),
  _s = F ? wt.map((t) => ({ g: t, hu: t.halfWidth + 1.2, v0: 0.6, v1: t.front + xa })) : [],
  Wc = F ? wt.map((t) => ({ g: t, hu: t.halfWidth, v0: t.front, v1: t.front + xa })) : [],
  xn = 7,
  Bc = 7.6,
  lo = 18;
function ga(t, r, s) {
  const { g: i } = s,
    c = t - i.x,
    u = r - i.z,
    C = -c * i.nz + u * i.nx,
    m = c * i.nx + u * i.nz;
  return Math.hypot(Math.max(0, Math.abs(C) - s.hu), Math.max(0, s.v0 - m, m - s.v1));
}
function Nc(t, r) {
  let s = 1 / 0;
  const i = Math.max(2, Math.ceil((t.maxX - t.minX) / 0.1)),
    c = Math.max(2, Math.ceil((t.maxZ - t.minZ) / 0.1));
  for (let C = 0; C <= i; C++)
    for (let m = 0; m <= c; m++)
      (C > 0 && C < i && m > 0 && m < c) ||
        (s = Math.min(s, ga(t.minX + ((t.maxX - t.minX) * C) / i, t.minZ + ((t.maxZ - t.minZ) * m) / c, r)));
  const { g: u } = r;
  for (const C of [-1, 1])
    for (const m of [r.v0, r.v1]) {
      const h = u.x - u.nz * C * r.hu + u.nx * m,
        M = u.z + u.nx * C * r.hu + u.nz * m;
      if (h >= t.minX && h <= t.maxX && M >= t.minZ && M <= t.maxZ) return -1;
    }
  return s;
}
const da = new WeakSet();
function bo(t, r) {
  let s = 1 / 0;
  for (const i of Cs)
    for (let c = 0; c < i.pts.length - 1; c++) {
      const u = Bo(t, r, i.pts[c][0], i.pts[c][1], i.pts[c + 1][0], i.pts[c + 1][1]);
      u < s && (s = u);
    }
  return s;
}
function Ut(t, r, s, i = 0.05) {
  if (bo(t, r) < uo + s + i) return !1;
  for (const [c, u] of yo) if (Math.hypot(t - c, r - u) < Sn + s + i) return !1;
  if (F) {
    for (const c of _s) if (ga(t, r, c) < s + i) return !1;
    if (xo(t, r, s + i) || Ce(t, r) < s + i + 0.5 || Math.hypot(t - Pt[0], r - Pt[1]) < xn + s + i) return !1;
  } else {
    for (const c of [ia, ...Es]) if (Ee(t, r, c) < s + i) return !1;
    if (Ee(t, r, fa) < Le + s + i) return !1;
  }
  return !(Math.hypot(t - io.x, r - io.z) < io.r + s + i);
}
const Ee = (t, r, s) => Math.hypot(t - vo(t, s.minX, s.maxX), r - vo(r, s.minZ, s.maxZ)),
  Zc = (t, r) => Math.max(t.minX - r.maxX, r.minX - t.maxX, t.minZ - r.maxZ, r.minZ - t.maxZ);
function Uc(t, r, s, i, c) {
  let u = 1 / 0;
  const C = Math.hypot(s - t, i - r),
    m = Math.max(1, Math.ceil(C / 0.02));
  for (let h = 0; h <= m; h++) {
    const M = h / m;
    u = Math.min(u, Ee(t + (s - t) * M, r + (i - r) * M, c));
  }
  for (const [h, M] of [
    [c.minX, c.minZ],
    [c.maxX, c.minZ],
    [c.minX, c.maxZ],
    [c.maxX, c.maxZ],
  ])
    u = Math.min(u, Bo(h, M, t, r, s, i));
  return u;
}
function $l(t, r, s = {}) {
  const i = s.lanes || yt,
    c = s.routes || (F ? [...Yo, ...Cn] : Yo),
    u = (Z) => (F ? da.has(Z) : Z.minX !== void 0 && Z.minZ <= Mt - 2 && Z.maxZ <= Wo.minZ - Le),
    C = [],
    m = s.heroSpawn || io,
    h = s.npcs || [...Object.values(De), ...Go.guards],
    M = s.zones || kn,
    L = s.shops || Qe,
    g0 = [
      ...t.map((Z, _) => ({ kind: 'circle', i: _, c: Z })),
      ...r.map((Z, _) => ({ kind: 'box', i: _, b: Z })),
    ];
  for (const Z of g0) {
    const _ = (z, o) => (Z.c ? Math.hypot(z - Z.c.x, o - Z.c.z) - Z.c.r : Ee(z, o, Z.b)),
      R = (z) => (Z.c ? Ee(Z.c.x, Z.c.z, z) - Z.c.r : Zc(Z.b, z)),
      j = Z.c ? [Z.c.x, Z.c.z, Z.c.r] : [Z.b.minX, Z.b.maxX, Z.b.minZ, Z.b.maxZ];
    if (fa) {
      const z = R(fa);
      z < Le - 1e-6 &&
        C.push({ what: 'wall walk', kind: Z.kind, index: Z.i, shape: j, dist: +z.toFixed(3), need: Le });
    }
    Gc.forEach((z, o) => {
      const $ = R(z);
      $ < 1e-6 &&
        C.push({
          what: `gate front ${wt[o].id}`,
          kind: Z.kind,
          index: Z.i,
          shape: j,
          dist: +$.toFixed(3),
          need: 0,
        });
    });
    const H = (z) => (Z.c ? ga(Z.c.x, Z.c.z, z) - Z.c.r : Nc(Z.b, z));
    if (
      (Wc.forEach((z, o) => {
        const $ = H(z);
        $ < 1e-6 &&
          C.push({
            what: `gate front ${wt[o].id}`,
            kind: Z.kind,
            index: Z.i,
            shape: j,
            dist: +$.toFixed(3),
            need: 0,
          });
      }),
      u(Z.c || Z.b))
    )
      continue;
    _s.forEach((z, o) => {
      const $ = H(z);
      $ < 1e-6 &&
        C.push({
          what: `gate court ${wt[o].id}`,
          kind: Z.kind,
          index: Z.i,
          shape: j,
          dist: +$.toFixed(3),
          need: 0,
        });
    });
    for (const z of [...i, ...c])
      for (let o = 0; o < z.pts.length - 1; o++) {
        const [$, o0] = z.pts[o],
          [s0, N] = z.pts[o + 1],
          m0 = Z.c ? Bo(Z.c.x, Z.c.z, $, o0, s0, N) - Z.c.r : Uc($, o0, s0, N, Z.b);
        m0 < uo - 1e-6 &&
          C.push({
            what: `${c.includes(z) ? '' : 'lane '}${z.id} seg ${o}`,
            kind: Z.kind,
            index: Z.i,
            shape: j,
            dist: +m0.toFixed(3),
            need: uo,
          });
      }
    for (const z of i) {
      const o = _(z.pts[0][0], z.pts[0][1]);
      o < Sn - 1e-6 &&
        C.push({ what: `spawn ${z.id}`, kind: Z.kind, index: Z.i, shape: j, dist: +o.toFixed(3), need: Sn });
    }
    for (const z of F ? [] : [ia, ...Es]) {
      const o = R(z);
      o < 0 &&
        C.push({
          what: z === ia ? 'gate forecourt' : `side gate court ${z.minX}..${z.maxX}`,
          kind: Z.kind,
          index: Z.i,
          shape: j,
          dist: +o.toFixed(3),
          need: 0,
        });
    }
    const I = _(m.x, m.z);
    if (
      (I < m.r - 1e-6 &&
        C.push({ what: 'hero spawn', kind: Z.kind, index: Z.i, shape: j, dist: +I.toFixed(3), need: m.r }),
      F)
    ) {
      const z = _(Pt[0], Pt[1]);
      z < xn - 1e-6 &&
        C.push({ what: 'court', kind: Z.kind, index: Z.i, shape: j, dist: +z.toFixed(3), need: xn });
    }
    for (const z of M) {
      const o = _(z.x, z.z);
      o < z.r - 1e-6 &&
        C.push({ what: z.what, kind: Z.kind, index: Z.i, shape: j, dist: +o.toFixed(3), need: z.r });
    }
    for (const z of L) {
      const o = _(z.x, z.z);
      o < 0.3 - 1e-6 &&
        C.push({
          what: `shop ${z.id} keeper`,
          kind: Z.kind,
          index: Z.i,
          shape: j,
          dist: +o.toFixed(3),
          need: 0.3,
        });
      const [$, o0] = zn(z),
        s0 = Math.atan2(o0, $);
      for (const N of [0.6, 1.2, 1.8, cs])
        for (let m0 = -80; m0 <= 80; m0 += 20) {
          const $0 = s0 + (m0 * Math.PI) / 180,
            J0 = z.x + Math.cos($0) * N,
            j0 = z.z + Math.sin($0) * N,
            ht = _(J0, j0);
          if (ht < -1e-6) {
            C.push({
              what: `shop ${z.id} front`,
              kind: Z.kind,
              index: Z.i,
              shape: j,
              dist: +ht.toFixed(3),
              need: 0,
              at: [+J0.toFixed(2), +j0.toFixed(2)],
            });
            break;
          }
        }
    }
    for (const [z, o] of h) {
      const $ = _(z, o);
      $ < 0.6 - 1e-6 &&
        C.push({
          what: `npc spot ${z},${o}`,
          kind: Z.kind,
          index: Z.i,
          shape: j,
          dist: +$.toFixed(3),
          need: 0.6,
        });
    }
  }
  if (F) {
    const Z = (R, j) => {
      let H = 1 / 0;
      for (const I of [...i, ...c])
        for (let z = 0; z < I.pts.length - 1; z++)
          H = Math.min(H, Bo(R, j, I.pts[z][0], I.pts[z][1], I.pts[z + 1][0], I.pts[z + 1][1]));
      return H;
    };
    for (const R of L) {
      const j = Z(R.x, R.z);
      j < uo + 0.3 - 1e-6 &&
        C.push({
          what: `shop ${R.id} keeper in a corridor`,
          kind: 'corridor',
          index: -1,
          shape: [R.x, R.z],
          dist: +j.toFixed(3),
          need: uo + 0.3,
        });
      const [H, I] = zn(R),
        z = Math.atan2(I, H);
      let o = 1 / 0,
        $ = null;
      for (const o0 of [0.6, 1.2, 1.8, cs])
        for (let s0 = -80; s0 <= 80; s0 += 20) {
          const N = z + (s0 * Math.PI) / 180,
            m0 = R.x + Math.cos(N) * o0,
            $0 = R.z + Math.sin(N) * o0,
            J0 = Z(m0, $0);
          J0 < o && ((o = J0), ($ = [+m0.toFixed(2), +$0.toFixed(2)]));
        }
      o < uo + 0.3 - 1e-6 &&
        C.push({
          what: `shop ${R.id} front in a corridor`,
          kind: 'corridor',
          index: -1,
          shape: [R.x, R.z],
          dist: +o.toFixed(3),
          need: uo + 0.3,
          at: $,
        });
    }
    for (const [R, [j, H]] of Object.entries(De)) {
      const I = Z(j, H);
      I < uo - 1e-6 &&
        C.push({
          what: `npc ${R} in a corridor`,
          kind: 'corridor',
          index: -1,
          shape: [j, H],
          dist: +I.toFixed(3),
          need: uo,
        });
    }
    const _ = Z(m.x, m.z) - m.r;
    _ < uo - 1e-6 &&
      C.push({
        what: 'hero spawn in a corridor',
        kind: 'corridor',
        index: -1,
        shape: [m.x, m.z, m.r],
        dist: +_.toFixed(3),
        need: uo,
      });
  }
  {
    const Z = Xc(t, r, m, s.bounds || qt);
    for (const _ of L)
      Z.near(_.x, _.z, 1.5) ||
        C.push({
          what: `shop ${_.id} unreachable`,
          kind: 'nav',
          index: -1,
          shape: [_.x, _.z],
          dist: +Z.dist(_.x, _.z).toFixed(3),
          need: 1.5,
        });
    for (const _ of M)
      Z.near(_.x, _.z, 1) ||
        C.push({
          what: `${_.what} unreachable`,
          kind: 'nav',
          index: -1,
          shape: [_.x, _.z],
          dist: +Z.dist(_.x, _.z).toFixed(3),
          need: 1,
        });
    if (F) {
      const _ = s.bounds || qt;
      for (const R of Io) {
        const j = `king court ${R.type}`,
          H = i[R.lane];
        ((R.x - R.r < _.minX || R.x + R.r > _.maxX || R.z - R.r < _.minZ || R.z + R.r > _.maxZ) &&
          C.push({
            what: `${j} outside the bounds`,
            kind: 'zone',
            index: -1,
            shape: [R.x, R.z, R.r],
            dist: 0,
            need: R.r,
          }),
          xo(R.x, R.z, R.r + 2) &&
            C.push({
              what: `${j} by the water`,
              kind: 'zone',
              index: -1,
              shape: [R.x, R.z, R.r],
              dist: +(Math.abs(Ls(R.x, R.z) - (Zt.r + Zt.R) / 2) - (Zt.R - Zt.r) / 2).toFixed(3),
              need: R.r + 2,
            }),
          H &&
            Math.hypot(H.pts[0][0] - R.x, H.pts[0][1] - R.z) < R.r - 1 &&
            C.push({
              what: `${j} over spawn ${H.id}`,
              kind: 'zone',
              index: -1,
              shape: [R.x, R.z, R.r],
              dist: 0,
              need: R.r - 1,
            }));
      }
      (Z.near(Pt[0], Pt[1], 1) ||
        C.push({
          what: 'court unreachable',
          kind: 'nav',
          index: -1,
          shape: Pt.slice(),
          dist: +Z.dist(Pt[0], Pt[1]).toFixed(3),
          need: 1,
        }),
        wt.forEach((R) => {
          const [j, H] = wc(R);
          Z.near(j, H, 1) ||
            C.push({
              what: `gate front ${R.id} unreachable`,
              kind: 'nav',
              index: -1,
              shape: [j, H],
              dist: +Z.dist(j, H).toFixed(3),
              need: 1,
            });
        }),
        Qo.forEach((R, j) =>
          R.forEach(([H, I], z) => {
            Z.near(H, I, 1) ||
              C.push({
                what: `bridge ${Dn.bridges[j].id} ${z ? 'far' : 'island'} end unreachable`,
                kind: 'nav',
                index: -1,
                shape: [H, I],
                dist: +Z.dist(H, I).toFixed(3),
                need: 1,
              });
          }),
        ));
      for (const R of i) {
        const [j, H] = R.pts[0];
        Z.near(j, H, 1) ||
          C.push({
            what: `spawn ${R.id} unreachable`,
            kind: 'nav',
            index: -1,
            shape: [j, H],
            dist: +Z.dist(j, H).toFixed(3),
            need: 1,
          });
      }
    }
  }
  return {
    violations: C,
    checked: {
      circles: t.length,
      boxes: r.length,
      lanes: i.length,
      gateRoutes: c.length,
      zones: M.length,
      shops: L.length,
      ...(F ? { gates: wt.length, bridges: Qo.length, court: xn } : {}),
    },
  };
}
function Xc(t, r, s, i, c = 1, u = 0.55) {
  const C = Is(i, t, r),
    m = i.minX,
    h = i.minZ,
    M = Math.floor((i.maxX - i.minX) / c) + 1,
    L = Math.floor((i.maxZ - i.minZ) / c) + 1,
    g0 = new Uint8Array(M * L),
    Z = new Uint8Array(M * L),
    _ = { x: 0, z: 0 };
  for (let I = 0; I < L; I++)
    for (let z = 0; z < M; z++)
      ((_.x = m + z * c),
        (_.z = h + I * c),
        C(_, u),
        (g0[I * M + z] = Math.abs(_.x - (m + z * c)) + Math.abs(_.z - (h + I * c)) < 0.02 ? 1 : 0));
  let R = -1,
    j = 1 / 0;
  for (let I = 0; I < M * L; I++)
    if (g0[I]) {
      const z = Math.hypot(m + (I % M) * c - s.x, h + ((I / M) | 0) * c - s.z);
      z < j && ((j = z), (R = I));
    }
  if (R >= 0) {
    const I = [R];
    for (Z[R] = 1; I.length;) {
      const z = I.pop(),
        o = z % M,
        $ = (z / M) | 0;
      for (const [o0, s0] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const N = o + o0,
          m0 = $ + s0,
          $0 = m0 * M + N;
        N < 0 || m0 < 0 || N >= M || m0 >= L || Z[$0] || !g0[$0] || ((Z[$0] = 1), I.push($0));
      }
    }
  }
  const H = (I, z) => {
    let o = 1 / 0;
    const $ = Math.round((I - m) / c),
      o0 = Math.round((z - h) / c);
    for (let s0 = o0 - 3; s0 <= o0 + 3; s0++)
      for (let N = $ - 3; N <= $ + 3; N++)
        N < 0 ||
          s0 < 0 ||
          N >= M ||
          s0 >= L ||
          !Z[s0 * M + N] ||
          (o = Math.min(o, Math.hypot(m + N * c - I, h + s0 * c - z)));
    return o;
  };
  return { dist: H, near: (I, z, o) => H(I, z) <= o };
}
const k = {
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
};
F &&
  Object.assign(k, {
    red: 9059126,
    redDark: 6564391,
    cream: 12433323,
    gold: 11110986,
    goldDark: 8021046,
    teal: 4024930,
    tealDark: 2771525,
    bracket: 3826800,
    blue: 3428462,
    wood: 6966326,
    woodDark: 4797480,
    woodLight: 8808010,
    cloth: 11641996,
    straw: 10258008,
    stone: 10134188,
    stoneDark: 7634312,
    stoneLight: 11975876,
    snow: 15002868,
    pine: 2379852,
    pineDark: 1785917,
    rock: 8358036,
  });
const Qn = (t, r, s, i) => In(Math.round(t * 97) + Math.round(s * 61) * 7919, Math.round(r * 89), i);
function Bo(t, r, s, i, c, u) {
  const C = c - s,
    m = u - i,
    h = C * C + m * m;
  let M = h > 0 ? ((t - s) * C + (r - i) * m) / h : 0;
  M = M < 0 ? 0 : M > 1 ? 1 : M;
  const L = s + C * M - t,
    g0 = i + m * M - r;
  return Math.sqrt(L * L + g0 * g0);
}
function no(t, r) {
  let s = 1 / 0;
  for (const i of ca)
    for (let c = 0; c < i.length - 1; c++) {
      const u = Bo(t, r, i[c][0], i[c][1], i[c + 1][0], i[c + 1][1]);
      u < s && (s = u);
    }
  return s;
}
function jc(t) {
  const r = Ke[0];
  for (let s = 0; s < r.length - 1; s++) {
    const [i, c] = r[s],
      [u, C] = r[s + 1];
    if (t >= Math.min(c, C) && t <= Math.max(c, C)) return $t(i, u, (t - c) / (C - c || 1));
  }
  return 0;
}
function gn(t, r = 3) {
  let s = t.map((i) => i.slice());
  for (let i = 0; i < r; i++) {
    const c = [s[0]];
    for (let u = 0; u < s.length - 1; u++) {
      const C = s[u],
        m = s[u + 1];
      c.push(
        [C[0] * 0.75 + m[0] * 0.25, C[1] * 0.75 + m[1] * 0.25],
        [C[0] * 0.25 + m[0] * 0.75, C[1] * 0.25 + m[1] * 0.75],
      );
    }
    (c.push(s[s.length - 1]), (s = c));
  }
  return s;
}
const Do = new Vt(),
  ls = new Vt(),
  Jo = new Ss(),
  is = new lr(),
  Ie = new Vt(),
  Fs = new St(),
  qe = new Vt(0, 1, 0);
function a0(t, r, s) {
  return (
    is.set(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0, (r && r[3]) || 'XYZ'),
    Jo.setFromEuler(is),
    s === void 0 ? Ie.set(1, 1, 1) : typeof s == 'number' ? Ie.setScalar(s) : Ie.set(s[0], s[1], s[2]),
    Do.set(t ? t[0] : 0, t ? t[1] : 0, t ? t[2] : 0),
    new Pe().compose(Do, Jo, Ie)
  );
}
function X0(t, r) {
  Do.set(r[0] - t[0], r[1] - t[1], r[2] - t[2]);
  const s = Do.length();
  return (
    Do.divideScalar(s),
    Jo.setFromUnitVectors(qe, Do),
    Ie.set(1, s, 1),
    ls.set((t[0] + r[0]) / 2, (t[1] + r[1]) / 2, (t[2] + r[2]) / 2),
    new Pe().compose(ls, Jo, Ie)
  );
}
function x0(t, r, s, i = 0) {
  const c = new Qt(t, r, s);
  if (i) {
    const u = c.attributes.uv,
      C = [
        [s, r],
        [s, r],
        [t, s],
        [t, s],
        [t, r],
        [t, r],
      ];
    for (let m = 0; m < 6; m++)
      for (let h = 0; h < 4; h++) {
        const M = m * 4 + h;
        u.setXY(M, (u.getX(M) * C[m][0]) / i, (u.getY(M) * C[m][1]) / i);
      }
  }
  return c;
}
function Mo(t, r, s = r) {
  t.userData.uvScale = [r, s];
  const i = t.attributes.uv;
  for (let c = 0; c < i.count; c++) i.setXY(c, i.getX(c) * r, i.getY(c) * s);
  return t;
}
const z0 = (t, r, s = 8) => new N0(t, r, 1, s);
function fs(t) {
  for (const r in t.attributes) {
    const s = t.attributes[r],
      i = s.itemSize,
      c = s.array;
    for (let u = 0; u < s.count; u += 3)
      for (let C = 0; C < i; C++) {
        const m = (u + 1) * i + C,
          h = (u + 2) * i + C,
          M = c[m];
        ((c[m] = c[h]), (c[h] = M));
      }
  }
}
function bt(t, r = null) {
  return Je(Ps(t, r, Fs, void 0, !r));
}
const wn = 24,
  wa = 24,
  ds = 0,
  Hc = 12,
  qc = 42,
  Ae = (t, r, s = wa) => (s <= 0 ? '0' : `${Math.floor((t + Hc) / s)},${Math.floor((r + qc) / s)}`),
  Yn = (t) => {
    const r = /^(-?\d+),(-?\d+)$/.exec(t);
    return r ? `${Math.floor(+r[1] / 2)},${Math.floor(+r[2] / 2)}` : t;
  },
  hs = new WeakMap();
function Mn(t) {
  let r = hs.get(t);
  if (r) return r;
  const s = t.parameters,
    i = (c, u) => (c <= u ? c : Math.max(u, Math.round(c * 0.6)));
  if (((r = t), s)) {
    switch (t.type) {
      case 'CylinderGeometry': {
        const c = Math.max(s.radiusTop, s.radiusBottom),
          u = c < 0.1 ? Math.min(s.radialSegments, 4) : i(s.radialSegments, 6);
        (u !== s.radialSegments || s.heightSegments !== 1) &&
          (r = new N0(s.radiusTop, s.radiusBottom, s.height, u, 1, s.openEnded, s.thetaStart, s.thetaLength));
        break;
      }
      case 'ConeGeometry': {
        const c = s.radius < 0.1 ? Math.min(s.radialSegments, 4) : i(s.radialSegments, 6);
        (c !== s.radialSegments || s.heightSegments !== 1) &&
          (r = new V0(s.radius, s.height, c, 1, s.openEnded, s.thetaStart, s.thetaLength));
        break;
      }
      case 'SphereGeometry': {
        const c = s.radius < 0.1,
          u = c ? Math.min(s.widthSegments, 4) : i(s.widthSegments, 6),
          C = c ? Math.min(s.heightSegments, 3) : i(s.heightSegments, 4);
        (u !== s.widthSegments || C !== s.heightSegments) &&
          (r = new R0(s.radius, u, C, s.phiStart, s.phiLength, s.thetaStart, s.thetaLength));
        break;
      }
      case 'TorusGeometry': {
        const c = i(s.radialSegments, 3),
          u = i(s.tubularSegments, 6);
        (c !== s.radialSegments || u !== s.tubularSegments) && (r = new Lt(s.radius, s.tube, c, u, s.arc));
        break;
      }
      case 'LatheGeometry': {
        const c = i(s.segments, 5);
        c !== s.segments && (r = new ye(s.points, c, s.phiStart, s.phiLength));
        break;
      }
      case 'CircleGeometry': {
        const c = i(s.segments, 6);
        c !== s.segments && (r = new po(s.radius, c, s.thetaStart, s.thetaLength));
        break;
      }
    }
    r !== t && t.userData.uvScale && Mo(r, t.userData.uvScale[0], t.userData.uvScale[1]);
  }
  return (hs.set(t, r), r);
}
const ha = new Map([
    [Ft, 0.02],
    [G0, 0.045],
  ]),
  Vc = new St(2824980),
  Ve = new To({ vertexColors: !0 }),
  Jc = Pr.prototype.onBeforeCompile,
  Qc = [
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
function ps(t, r) {
  if (t === r) return 'vc';
  if (t.vertexColors || t.map || t.alphaMap || t.aoMap || t.lightMap || t.envMap || t.onBeforeCompile !== Jc)
    return null;
  let s, i;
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
    ((s = r), (i = 'toon'));
  } else if (t.type === 'MeshBasicMaterial') {
    if (t.specularMap) return null;
    ((s = Ve), (i = 'basic'));
  } else return null;
  for (const c of Qc) if (t[c] !== s[c]) return null;
  return i;
}
const us = new WeakMap();
function Pn(t) {
  let r = us.get(t);
  return (
    r ||
    ((r = t.clone()),
    (r.onBeforeCompile = (s) => {
      ((s.uniforms.hullColor = { value: Vc }),
        (s.vertexShader = s.vertexShader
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
        (s.fragmentShader = s.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
uniform vec3 hullColor;
varying float vFlag;`,
          )
          .replace(
            '#include <lights_fragment_begin>',
            ir.lights_fragment_begin.replaceAll(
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
    us.set(t, r),
    r)
  );
}
function Yc(t, r, s, i, c) {
  ((c.drawRange.start = 0), (c.drawRange.count = r.userData.castCount));
}
function Kc(t, r, s, i, c) {
  ((c.drawRange.start = r.userData.mainStart), (c.drawRange.count = 1 / 0));
}
function pa(t, r, s, i = 0) {
  ((t.castShadow = r > 0),
    t.geometry.setDrawRange(i, 1 / 0),
    r > 0 &&
      (r < s || i > 0) &&
      ((t.userData.castCount = r),
      (t.userData.mainStart = i),
      (t.onBeforeShadow = Yc),
      (t.onAfterShadow = Kc)));
}
function Os(t, r, s, i, c, u, C, m, h) {
  for (let M = 0; M < C; M += 3)
    for (let L = 0; L < 3; L++) {
      const g0 = (u + M + (L === 0 ? 0 : 3 - L)) * 3,
        Z = (s + M + L) * 3,
        _ = c[g0],
        R = c[g0 + 1],
        j = c[g0 + 2],
        H = Math.hypot(_, R, j) || 1,
        I = i[g0] + (_ / H) * m,
        z = i[g0 + 1] + (R / H) * m,
        o = i[g0 + 2] + (j / H) * m;
      (h
        ? ((t[Z] = h[0] * I + h[4] * z + h[8] * o + h[12]),
          (t[Z + 1] = h[1] * I + h[5] * z + h[9] * o + h[13]),
          (t[Z + 2] = h[2] * I + h[6] * z + h[10] * o + h[14]))
        : ((t[Z] = I), (t[Z + 1] = z), (t[Z + 2] = o)),
        (r[Z] = _ / H),
        (r[Z + 1] = R / H),
        (r[Z + 2] = j / H));
    }
  return s + C;
}
function tl(t, r, s = !1) {
  const i = t.index ? t.toNonIndexed() : t,
    c = i.attributes.position.count,
    u = i.attributes.position.array,
    C = i.attributes.normal.array,
    m = new Float32Array(c * 6),
    h = new Float32Array(c * 6),
    M = new Float32Array(c * 6),
    L = new Float32Array(c * 2);
  (m.set(u),
    h.set(C),
    i.attributes.color ? M.set(i.attributes.color.array) : M.fill(1, 0, c * 3),
    Os(m, h, c, u, C, 0, c, r, null),
    s && L.fill(1, 0, c),
    L.fill(2, c),
    i !== t && i.dispose());
  const g0 = new pe();
  return (
    g0.setAttribute('position', new so(m, 3)),
    g0.setAttribute('normal', new so(h, 3)),
    g0.setAttribute('color', new so(M, 3)),
    g0.setAttribute('flag', new so(L, 1)),
    (g0.userData.bodyCount = c),
    g0
  );
}
function ol(t, r, s, i = {}) {
  const c = new eo(),
    u = s.length,
    C = new na(t, Pn(r), u),
    m = new Mr(),
    h = new St();
  for (let M = 0; M < u; M++) {
    const L = s[M];
    (m.position.set(L.p[0], L.p[1], L.p[2]),
      m.rotation.set(L.r ? L.r[0] : 0, L.r ? L.r[1] : 0, L.r ? L.r[2] : 0),
      L.s === void 0
        ? m.scale.setScalar(1)
        : typeof L.s == 'number'
          ? m.scale.setScalar(L.s)
          : m.scale.set(L.s[0], L.s[1], L.s[2]),
      m.updateMatrix(),
      C.setMatrixAt(M, m.matrix),
      L.c !== void 0 && C.setColorAt(M, h.set(L.c)));
  }
  return (
    pa(C, i.cast !== !1 ? t.userData.bodyCount : 0, t.attributes.position.count),
    (C.receiveShadow = !!i.receive),
    (C.instanceMatrix.needsUpdate = !0),
    C.instanceColor && (C.instanceColor.needsUpdate = !0),
    c.add(C),
    c
  );
}
class Tn {
  constructor() {
    ((this.groups = new Map()), (this.lowExtra = []), (this.inst = []));
  }
  addInst(r, s, i, c = {}) {
    this.inst.push({
      g: r,
      mat: s,
      tr: i,
      outline: c.outline || null,
      cast: c.cast !== !1,
      receive: !!c.receive,
    });
  }
  addLow(r, s, i = null) {
    const c = !!r.attributes.color;
    for (const u of s)
      this.lowExtra.push({
        g: r,
        m: a0(u.p, u.r, u.s),
        t: c ? u.c : void 0,
        c: c ? void 0 : u.c === void 0 ? 16777215 : u.c,
        ol: i,
      });
  }
  add(r, s, i = {}) {
    const c = i.outline === void 0 ? Ft : i.outline,
      u = i.cast !== !1,
      C = i.receive !== !1,
      m = i.matrix ? i.matrix.clone() : a0(i.pos, i.rot, i.scale);
    i.parent && m.premultiply(i.parent);
    const h = i.chunk !== void 0 ? i.chunk : Ae(m.elements[12], m.elements[14], wn),
      M = `${s.uuid}|${c ? c.uuid : '-'}|${u}|${C}|${h}`;
    let L = this.groups.get(M);
    (L || this.groups.set(M, (L = { mat: s, outline: c, cast: u, receive: C, items: [] })),
      L.items.push({
        g: r,
        m,
        c: i.color,
        f: i.faceColor,
        flat: i.flat,
        min: i.min,
        lo: i.lo,
        olLo: i.olLo,
        ck: h,
      }));
  }
  *buildLow(r, s = new Map(), i = null) {
    const c = new Map(),
      u = new Map();
    let C = 0;
    for (const m of this.groups.values())
      for (const h of m.items) {
        if ((++C % 256 || (yield), h.min === 'mid' || h.min === 'high')) continue;
        const M = h.lo !== void 0 ? (typeof h.lo == 'function' ? h.lo() : h.lo) : Mn(h.g);
        if (!M) continue;
        const L = h.olLo !== void 0 ? h.olLo : m.outline === G0 ? G0 : null,
          g0 = Yn(h.ck),
          Z = s.get(m.mat),
          _ = Z !== void 0 ? i : m.mat,
          R = `${_.uuid}|${g0}`;
        let j = c.get(R);
        if (
          (j || c.set(R, (j = { mat: _, outline: null, cast: !1, receive: !0, items: [] })),
          j.items.push({
            g: M,
            m: h.m,
            c: Z !== void 0 ? Z : h.c,
            f: Z !== void 0 ? void 0 : h.f,
            flat: h.flat,
          }),
          L)
        ) {
          const H = `${L.uuid}|${g0}`;
          let I = u.get(H);
          (I || u.set(H, (I = { mat: L, outline: null, cast: !1, receive: !1, items: [] })),
            I.items.push({ g: M, m: h.m, c: 16777215, flat: h.flat }));
        }
      }
    for (const m of this.lowExtra) {
      const h = Yn(Ae(m.m.elements[12], m.m.elements[14], wn)),
        M = `${i.uuid}|${h}`;
      let L = c.get(M);
      if (
        (L || c.set(M, (L = { mat: i, outline: null, cast: !1, receive: !0, items: [] })),
        L.items.push({ g: m.g, m: m.m, c: m.c, t: m.t }),
        m.ol)
      ) {
        const g0 = `${m.ol.uuid}|${h}`;
        let Z = u.get(g0);
        (Z || u.set(g0, (Z = { mat: m.ol, outline: null, cast: !1, receive: !1, items: [] })),
          Z.items.push({ g: m.g, m: m.m, c: 16777215 }));
      }
    }
    (yield* Tn.buildGroups(c, r), yield* Tn.buildGroups(u, r));
    for (const m of r.children) m.material.side === wr && (m.userData.isOutline = !0);
  }
  static *buildGroups(r, s) {
    for (const i of r.values()) {
      yield;
      const c = bt(i.items),
        u = new vt(c, i.mat);
      if (((u.castShadow = i.cast), (u.receiveShadow = i.receive), (u.matrixAutoUpdate = !1), i.outline)) {
        const C = new vt(c, i.outline);
        ((C.userData.isOutline = !0), (C.matrixAutoUpdate = !1), u.add(C));
      }
      s.add(u);
    }
  }
  *build(r, s, i = !1) {
    const c = i ? 18e3 : 3e3,
      u = new Map(),
      C = (I, z, o, $) => {
        i && !I.transparent && (z = Yn(z));
        const o0 = `${I.uuid}|${z}|${I === s || I === Ve ? '' : o}`;
        let s0 = u.get(o0);
        (s0 || u.set(o0, (s0 = { mat: I, ck: z, items: [] })), ($.receive = o), ($.ck = z), s0.items.push($));
      };
    for (const I of this.groups.values()) {
      const z = ps(I.mat, s),
        o = I.outline ? ha.get(I.outline) : 0;
      if (o === void 0) throw new Error('Batch.build: unknown outline material');
      const $ = z === 'basic' ? Ve : z ? s : I.mat,
        o0 = z === 'toon' || z === 'basic';
      for (const s0 of I.items)
        C($, s0.ck, I.receive, {
          g: s0.g,
          m: s0.m,
          c: o0 ? I.mat.color : s0.c,
          f: o0 ? void 0 : s0.f,
          flat: s0.flat,
          cast: I.cast,
          ol: o,
          inst: !1,
        });
    }
    for (const I of this.inst) {
      const z = ps(I.mat, s),
        o = I.outline ? ha.get(I.outline) : 0;
      if (!z || o === void 0 || (z === 'vc' && !I.g.attributes.color))
        throw new Error('Batch.addInst: unsupported material / outline');
      const $ = z === 'basic' ? Ve : s;
      for (const o0 of I.tr) {
        const s0 = { g: I.g, m: a0(o0.p, o0.r, o0.s), cast: I.cast, ol: o, inst: !0, noFlip: !0 };
        (z === 'vc'
          ? (s0.t = o0.c)
          : (s0.c = o0.c === void 0 ? I.mat.color : new St(o0.c).multiply(I.mat.color)),
          C($, Ae(o0.p[0], o0.p[2], wn), I.receive, s0));
      }
    }
    const m = (I) => (I.index ? I.index.count : I.attributes.position.count),
      h = new Map();
    for (const [I, z] of u)
      if (z.mat !== s) {
        const o = h.get(z.mat) || [];
        (o.push(I), h.set(z.mat, o));
      }
    for (const I of h.values()) {
      if (I.length < 2) continue;
      const z = new Set(I.map((o0) => o0.slice(o0.lastIndexOf('|'))));
      let o = 0;
      for (const o0 of I) for (const s0 of u.get(o0).items) o += m(s0.g);
      if (o >= c || z.size > 1) continue;
      const $ = u.get(I[0]);
      for (const o0 of I.slice(1)) ($.items.push(...u.get(o0).items), u.delete(o0));
      $.ck = '*';
    }
    const M = new Map(),
      L = new Map(),
      g0 = (I, z, o, $) =>
        I.forEach((o0, s0) => {
          if (!o0.ol) return;
          let N = M.get(o0.ck);
          if ((N || M.set(o0.ck, (N = [])), o0.inst)) {
            let m0 = L.get(o0.g);
            (m0 || L.set(o0.g, (m0 = o0.g.index ? o0.g.toNonIndexed() : o0.g)),
              N.push({
                P: m0.attributes.position.array,
                N: m0.attributes.normal.array,
                o: 0,
                n: m0.attributes.position.count,
                w: o0.ol,
                e: o0.m.elements,
              }));
          } else {
            const m0 = z[s0],
              $0 = (s0 + 1 < I.length ? z[s0 + 1] : o) - m0;
            N.push({ P: $.attributes.position.array, N: $.attributes.normal.array, o: m0, n: $0, w: o0.ol });
          }
        }),
      Z = [];
    for (const I of u.values()) {
      yield;
      const z = [...I.items.filter((N) => N.cast), ...I.items.filter((N) => !N.cast)],
        o = z.filter((N) => N.cast).length,
        $ = [],
        o0 = yield* Ps(z, $, Fs, void 0, !$),
        s0 = o0.attributes.position.count;
      ($.push(s0),
        g0(z, $, s0, o0),
        Z.push({ grp: I, items: z, starts: $, geo: o0, nCastItems: o, nCast: $[o] }));
    }
    const _ = new Set([...M.keys(), ...Z.filter((I) => I.grp.mat === s).map((I) => I.grp.ck)]),
      R = (I) =>
        I.side === s.side &&
        I.shadowSide === s.shadowSide &&
        !(I.alphaTest > 0) &&
        !I.displacementMap &&
        !(I.clippingPlanes && I.clippingPlanes.length) &&
        I.visible &&
        !I.wireframe,
      j = new Map();
    for (const I of Z) {
      yield;
      const { grp: z, items: o, starts: $, geo: o0 } = I;
      if (z.mat === s) continue;
      let s0 = I.nCast;
      if (s0 > 0 && R(z.mat) && o.every((m0) => !m0.cast || _.has(m0.ck))) {
        for (let m0 = 0; m0 < I.nCastItems; m0++) {
          let $0 = j.get(o[m0].ck);
          ($0 || j.set(o[m0].ck, ($0 = [])),
            $0.push({ P: o0.attributes.position.array, o: $[m0], n: $[m0 + 1] - $[m0] }));
        }
        s0 = 0;
      }
      z.mat === Ve && o0.deleteAttribute('uv');
      const N = new vt(o0, z.mat);
      (pa(N, s0, o0.attributes.position.count),
        yield* Ka(o0),
        yield* Ya(o0),
        (N.receiveShadow = o[0].receive),
        (N.matrixAutoUpdate = !1),
        r.add(N));
    }
    const H = new Map(Z.filter((I) => I.grp.mat === s).map((I) => [I.grp.ck, I]));
    for (const I of _) {
      yield;
      const z = H.get(I),
        o = M.get(I) || [],
        $ = j.get(I) || [],
        o0 = z ? z.geo.attributes.position.count : 0;
      let s0 = 0,
        N = o0;
      for (const ct of $) s0 += ct.n;
      for (const ct of o) N += ct.n;
      N += s0;
      const m0 = z ? z.items.every((ct) => ct.receive) : !1,
        $0 = z ? z.items.some((ct) => ct.receive) : !1,
        J0 = !o.length && (m0 || !$0);
      let j0 = z && z.geo;
      if (!J0 || s0) {
        const ct = new Float32Array(N * 3),
          nt = new Float32Array(N * 3),
          Ht = new Float32Array(N * 3),
          rt = J0 ? null : new Float32Array(N);
        let n = 0;
        for (const ot of $) (ct.set(ot.P.subarray(ot.o * 3, (ot.o + ot.n) * 3), n * 3), (n += ot.n));
        (z &&
          (ct.set(z.geo.attributes.position.array, n * 3),
          nt.set(z.geo.attributes.normal.array, n * 3),
          Ht.set(z.geo.attributes.color.array, n * 3),
          rt &&
            z.items.forEach((ot, Yt) => {
              ot.receive && rt.fill(1, n + z.starts[Yt], n + z.starts[Yt + 1]);
            }),
          (n += o0)),
          rt && rt.fill(2, n));
        for (const ot of o) n = Os(ct, nt, n, ot.P, ot.N, ot.o, ot.n, ot.w, ot.e);
        (z && z.geo.dispose(),
          (j0 = new pe()),
          j0.setAttribute('position', new so(ct, 3)),
          j0.setAttribute('normal', new so(nt, 3)),
          j0.setAttribute('color', new so(Ht, 3)),
          rt && j0.setAttribute('flag', new so(rt, 1)));
      } else j0.deleteAttribute('uv');
      const ht = new vt(j0, J0 ? s : Pn(s));
      (pa(ht, s0 + (z ? z.nCast : 0), N, s0),
        yield* Ka(j0),
        yield* Ya(j0, J0 && !s0),
        (ht.receiveShadow = $0),
        (ht.matrixAutoUpdate = !1),
        r.add(ht));
    }
  }
}
function Po(t, r, s, i, c = wa) {
  const u = new eo(),
    C = new Map();
  for (const m of s) {
    const h = Ae(m.p[0], m.p[2], c);
    let M = C.get(h);
    (M || C.set(h, (M = [])), M.push(m));
  }
  for (const m of C.values()) u.add(je(t, r, m, i));
  return u;
}
function Kn(t, r, s, i, c = wa) {
  const u = tl(t, ha.get(i.outline), !!i.receive);
  u !== t && t.dispose();
  const C = new eo(),
    m = new Map();
  for (const h of s) {
    const M = Ae(h.p[0], h.p[2], c);
    let L = m.get(M);
    (L || m.set(M, (L = [])), L.push(h));
  }
  for (const h of m.values()) C.add(ol(u, r, h, i));
  return (Cr(u), C);
}
const ko = (t, r, s, i = 1) => `rgba(${t | 0},${r | 0},${s | 0},${i})`;
function Et(t, r) {
  const s = document.createElement('canvas');
  return ((s.width = t), (s.height = r), s);
}
function Ct(t, r = !0) {
  const s = new sr(t);
  return ((s.colorSpace = rr), r && (s.wrapS = s.wrapT = cr), (s.anisotropy = 4), s);
}
const Ro = '"Kaiti SC", STKaiti, "Songti SC", serif';
function el(t) {
  const r = Et(256, 256),
    s = r.getContext('2d');
  ((s.fillStyle = '#5c5750'), s.fillRect(0, 0, 256, 256));
  const i = 64,
    c = 32;
  for (let u = 0; u < 8; u++) {
    const C = u & 1 ? i / 2 : 0,
      m = [0, 1, 2, 3].map(() => [0.8 + t() * 0.3, t() * 16]);
    for (let h = -1; h < 4; h++) {
      const [M, L] = m[(h + 4) % 4],
        g0 = h * i + C,
        Z = u * c;
      ((s.fillStyle = ko(142 * M + L, 135 * M + L * 0.6, 122 * M)),
        s.fillRect(g0 + 2, Z + 2, i - 4, c - 4),
        (s.fillStyle = 'rgba(255,250,240,0.10)'),
        s.fillRect(g0 + 2, Z + 2, i - 4, 3),
        (s.fillStyle = 'rgba(20,16,12,0.16)'),
        s.fillRect(g0 + 2, Z + c - 6, i - 4, 4));
    }
  }
  for (let u = 0; u < 1400; u++)
    ((s.fillStyle = t() < 0.55 ? 'rgba(40,34,30,0.10)' : 'rgba(255,250,240,0.07)'),
      s.fillRect(t() * 256, t() * 256, 1 + t() * 4, 1 + t() * 3));
  return Ct(r);
}
function nl(t) {
  const r = Et(256, 256),
    s = r.getContext('2d');
  ((s.fillStyle = '#6a655d'), s.fillRect(0, 0, 256, 256));
  const i = 4,
    c = 64;
  for (let u = 0; u < i; u++) {
    let C = t() * 60;
    const m = C;
    for (; C < m + 256;) {
      const h = Math.min(70 + t() * 60, m + 256 - C);
      if (h < 20) break;
      const M = 0.85 + t() * 0.2;
      for (const L of [0, -256])
        ((s.fillStyle = ko(176 * M, 170 * M, 156 * M)),
          s.fillRect(C + L + 3, u * c + 3, h - 6, c - 6),
          (s.fillStyle = 'rgba(255,255,250,0.10)'),
          s.fillRect(C + L + 3, u * c + 3, h - 6, 4),
          (s.fillStyle = 'rgba(30,25,20,0.16)'),
          s.fillRect(C + L + 3, u * c + c - 9, h - 6, 6));
      C += h;
    }
  }
  for (let u = 0; u < 1600; u++)
    ((s.fillStyle = t() < 0.5 ? 'rgba(50,44,38,0.08)' : 'rgba(255,255,255,0.06)'),
      s.fillRect(t() * 256, t() * 256, 1 + t() * 5, 1 + t() * 4));
  return Ct(r);
}
function ms(t, r, s = 5) {
  const i = Et(256, 256),
    c = i.getContext('2d'),
    u = 256 / s;
  for (let C = 0; C < s; C++) {
    const m = 0.85 + t() * 0.25;
    ((c.fillStyle = ko(r[0] * m, r[1] * m, r[2] * m)), c.fillRect(C * u, 0, u, 256));
    for (let h = 0; h < 7; h++) {
      ((c.strokeStyle = 'rgba(30,18,10,0.18)'), (c.lineWidth = 1 + t() * 1.5));
      const M = C * u + 4 + t() * (u - 8);
      (c.beginPath(),
        c.moveTo(M, 0),
        c.bezierCurveTo(M + 6 * (t() - 0.5), 90, M + 6 * (t() - 0.5), 170, M, 256),
        c.stroke());
    }
    ((c.fillStyle = 'rgba(20,12,8,0.55)'),
      c.fillRect(C * u, 0, 3, 256),
      (c.fillStyle = 'rgba(255,240,220,0.10)'),
      c.fillRect(C * u + 3, 0, 2, 256));
  }
  return Ct(i);
}
function al(t) {
  const r = Et(128, 128),
    s = r.getContext('2d');
  for (let i = 0; i < 4; i++) {
    const c = 0.85 + t() * 0.2;
    ((s.fillStyle = ko(150 * c, 108 * c, 66 * c)),
      s.fillRect(0, i * 32, 128, 32),
      (s.fillStyle = 'rgba(40,24,12,0.5)'),
      s.fillRect(0, i * 32, 128, 2));
  }
  ((s.strokeStyle = '#5a3b22'),
    (s.lineWidth = 14),
    s.strokeRect(7, 7, 114, 114),
    s.beginPath(),
    s.moveTo(10, 118),
    s.lineTo(118, 10),
    (s.lineWidth = 12),
    s.stroke(),
    (s.fillStyle = '#2a201a'));
  for (const [i, c] of [
    [8, 8],
    [120, 8],
    [8, 120],
    [120, 120],
  ])
    (s.beginPath(), s.arc(i, c, 3, 0, 7), s.fill());
  return Ct(r, !1);
}
function sl(t, r) {
  const s = Et(128, 128),
    i = s.getContext('2d');
  ((i.fillStyle = ko(...r)), i.fillRect(0, 0, 128, 128));
  for (let c = 0; c < 500; c++)
    ((i.fillStyle = t() < 0.5 ? 'rgba(80,60,40,0.07)' : 'rgba(255,255,240,0.06)'),
      i.fillRect(t() * 128, t() * 128, 2 + t() * 6, 1 + t() * 2));
  ((i.strokeStyle = 'rgba(70,52,34,0.45)'), (i.lineWidth = 2), i.setLineDash([5, 4]));
  for (const c of [32, 96]) (i.beginPath(), i.moveTo(c, 0), i.lineTo(c, 128), i.stroke());
  if (
    (i.setLineDash([]),
    (i.fillStyle = ko(r[0] * 0.82, r[1] * 0.8, r[2] * 0.76)),
    i.fillRect(44, 70, 30, 24),
    (i.strokeStyle = 'rgba(70,52,34,0.5)'),
    i.strokeRect(44, 70, 30, 24),
    !F)
  ) {
    const c = It(654);
    for (let u = 0; u < 180; u++)
      ((i.fillStyle = u % 2 ? 'rgba(246,247,255,.38)' : 'rgba(218,222,245,.25)'),
        i.fillRect(c() * 128, c() * 128, 2 + c() * 16, 1 + c() * 5));
  }
  return Ct(s);
}
function rl() {
  const t = Et(128, 32),
    r = t.getContext('2d');
  for (let s = 0; s < 8; s++) ((r.fillStyle = s % 2 ? '#dcccaa' : '#b23a2e'), r.fillRect(s * 16, 0, 16, 32));
  r.fillStyle = 'rgba(0,0,0,0.08)';
  for (let s = 0; s < 8; s++) r.fillRect(s * 16, 0, 2, 32);
  return Ct(t);
}
function cl() {
  const t = Et(128, 128),
    r = t.getContext('2d');
  ((r.fillStyle = '#3a2620'),
    r.fillRect(0, 0, 128, 128),
    (r.fillStyle = '#d9c9a2'),
    r.fillRect(12, 12, 104, 104),
    (r.strokeStyle = '#9c3127'),
    (r.lineWidth = 5));
  for (let s = 1; s < 6; s++)
    (r.beginPath(),
      r.moveTo(12 + (s * 104) / 6, 12),
      r.lineTo(12 + (s * 104) / 6, 116),
      r.stroke(),
      r.beginPath(),
      r.moveTo(12, 12 + (s * 104) / 6),
      r.lineTo(116, 12 + (s * 104) / 6),
      r.stroke());
  return ((r.lineWidth = 12), (r.strokeStyle = '#a3352a'), r.strokeRect(6, 6, 116, 116), Ct(t, !1));
}
function ll() {
  const t = Et(128, 128),
    r = t.getContext('2d');
  ((r.fillStyle = '#3f6068'), r.fillRect(0, 0, 128, 128));
  for (let s = 0; s < 8; s++)
    ((r.fillStyle = '#2a4249'),
      r.fillRect(s * 16, 0, 4, 128),
      (r.fillStyle = '#5a7c82'),
      r.fillRect(s * 16 + 8, 0, 3, 128));
  r.fillStyle = 'rgba(15,25,30,0.25)';
  for (let s = 0; s < 4; s++) r.fillRect(0, s * 32, 128, 3);
  if (!F) {
    const s = It(653);
    r.fillStyle = 'rgba(217,228,245,.76)';
    for (let i = 0; i < 8; i++)
      for (let c = 0; c < 4; c++)
        (r.fillRect(i * 16 + 8, c * 32 + 4, 2 + s() * 3, 8 + s() * 23),
          r.fillRect(i * 16 + 6, c * 32 + 2, 6 + s() * 5, 2));
  }
  return Ct(t);
}
function Ue(t, r, s, i, c, u, C, m = {}) {
  const h = Et(t, r),
    M = h.getContext('2d');
  if (
    ((M.fillStyle = s),
    M.fillRect(0, 0, t, r),
    i &&
      ((M.strokeStyle = i),
      (M.lineWidth = m.bw || 10),
      M.strokeRect(m.bw / 2 || 5, m.bw / 2 || 5, t - (m.bw || 10), r - (m.bw || 10))),
    m.inner && ((M.strokeStyle = m.inner), (M.lineWidth = 3), M.strokeRect(18, 18, t - 36, r - 36)),
    (M.fillStyle = c),
    (M.font = C),
    (M.textAlign = 'center'),
    (M.textBaseline = 'middle'),
    m.vertical)
  ) {
    const g0 = [...u],
      Z = r / (g0.length + 0.6);
    g0.forEach((_, R) => M.fillText(_, t / 2, Z * (R + 0.8)));
  } else M.fillText(u, t / 2, r / 2 + (m.dy || 0));
  return Ct(h, !1);
}
function Kt(t, r, s, i, c, u) {
  const h = Et(128, 320),
    M = h.getContext('2d'),
    L = 18;
  (M.clearRect(0, 0, 128, 320), (M.fillStyle = t));
  const g0 = c ? 0 : L,
    Z = c ? 128 - L : 128;
  (M.fillRect(g0, 0, Z - g0, 320), (M.fillStyle = r));
  const _ = 9;
  for (let H = 0; H < _; H++) {
    const I = (H / _) * 320;
    (M.beginPath(),
      c
        ? (M.moveTo(Z, I), M.lineTo(128, I + 320 / _ / 2), M.lineTo(Z, I + 320 / _))
        : (M.moveTo(g0, I), M.lineTo(0, I + 320 / _ / 2), M.lineTo(g0, I + 320 / _)),
      M.fill());
  }
  (M.fillRect(g0, 0, Z - g0, 12), M.fillRect(g0, 308, Z - g0, 12), M.fillRect(c ? Z - 8 : g0, 0, 8, 320));
  const R = (g0 + Z) / 2;
  return (
    u
      ? u(M, R, 320 * 0.45)
      : (M.beginPath(),
        M.arc(R, 320 * 0.42, 40, 0, Math.PI * 2),
        (M.fillStyle = r),
        M.fill(),
        M.beginPath(),
        M.arc(R, 320 * 0.42, 34, 0, Math.PI * 2),
        (M.fillStyle = t),
        M.fill(),
        (M.fillStyle = s),
        (M.font = `bold 56px ${Ro}`),
        (M.textAlign = 'center'),
        (M.textBaseline = 'middle'),
        M.fillText(i, R, 320 * 0.42 + 2)),
    !F && ['關', '西', '東', '令'].includes(i) && rc(M, c),
    Ct(h, !1)
  );
}
function xs(t, r, s) {
  ((t.fillStyle = '#e4ded0'),
    t.beginPath(),
    t.moveTo(r - 30, s - 10),
    t.lineTo(r - 34, s - 46),
    t.lineTo(r - 12, s - 26),
    t.closePath(),
    t.fill(),
    t.beginPath(),
    t.moveTo(r + 30, s - 10),
    t.lineTo(r + 34, s - 46),
    t.lineTo(r + 12, s - 26),
    t.closePath(),
    t.fill(),
    t.beginPath(),
    t.ellipse(r, s - 8, 32, 26, 0, 0, Math.PI * 2),
    t.fill(),
    t.beginPath(),
    t.moveTo(r - 20, s + 8),
    t.lineTo(r + 20, s + 8),
    t.lineTo(r + 11, s + 48),
    t.lineTo(r - 11, s + 48),
    t.closePath(),
    t.fill(),
    (t.fillStyle = '#161314'),
    t.beginPath(),
    t.moveTo(r - 22, s - 12),
    t.lineTo(r - 6, s - 6),
    t.lineTo(r - 18, s + 4),
    t.closePath(),
    t.fill(),
    t.beginPath(),
    t.moveTo(r + 22, s - 12),
    t.lineTo(r + 6, s - 6),
    t.lineTo(r + 18, s + 4),
    t.closePath(),
    t.fill(),
    t.beginPath(),
    t.moveTo(r - 5, s + 24),
    t.lineTo(r + 5, s + 24),
    t.lineTo(r, s + 31),
    t.closePath(),
    t.fill(),
    (t.fillStyle = '#e4ded0'));
  for (const i of [-1, 1])
    (t.beginPath(),
      t.moveTo(r + i * 9, s + 40),
      t.lineTo(r + i * 6, s + 58),
      t.lineTo(r + i * 3, s + 42),
      t.fill());
  ((t.strokeStyle = '#e4ded0'),
    (t.lineWidth = 8),
    (t.lineCap = 'round'),
    t.beginPath(),
    t.moveTo(r - 40, s + 74),
    t.lineTo(r + 40, s + 112),
    t.moveTo(r + 40, s + 74),
    t.lineTo(r - 40, s + 112),
    t.stroke());
}
function gs() {
  const t = Et(128, 128),
    r = t.getContext('2d');
  if (((r.fillStyle = F ? '#ffffff' : '#ffde96'), r.fillRect(0, 0, 128, 128), !F)) {
    const s = r.createLinearGradient(0, 0, 0, 128);
    (s.addColorStop(0, '#91402a'),
      s.addColorStop(0.35, '#ffe6a1'),
      s.addColorStop(0.68, '#fff3c0'),
      s.addColorStop(1, '#984734'),
      (r.fillStyle = s),
      r.fillRect(0, 0, 128, 128));
  }
  r.fillStyle = F ? 'rgba(120,40,30,0.55)' : '#241619';
  for (let s = 0; s < 8; s++) r.fillRect(s * 16, 0, F ? 3 : 3.8, 128);
  if (!F) for (const s of [27, 43, 83, 101]) r.fillRect(0, s, 128, 4);
  return (
    (r.fillStyle = '#e6b860'),
    r.fillRect(0, 0, 128, 10),
    r.fillRect(0, 118, 128, 10),
    (r.fillStyle = 'rgba(60,15,10,0.6)'),
    (r.font = `bold 44px ${Ro}`),
    (r.textAlign = 'center'),
    (r.textBaseline = 'middle'),
    r.fillText('福', 32, 66),
    r.fillText('福', 96, 66),
    Ct(t)
  );
}
function il(t) {
  const s = Et(512, 512),
    i = s.getContext('2d'),
    c = i.createRadialGradient(512 / 2, 512 / 2, 20, 512 / 2, 512 / 2, 512 / 2);
  (c.addColorStop(0, '#7fa8bf'),
    c.addColorStop(0.75, '#9cc0d2'),
    c.addColorStop(1, '#c4d8e2'),
    (i.fillStyle = c),
    i.fillRect(0, 0, 512, 512),
    (i.strokeStyle = 'rgba(235,245,250,0.35)'),
    (i.lineCap = 'round'));
  for (let u = 0; u < 9; u++) {
    i.lineWidth = 6 + t() * 14;
    const C = 80 + t() * 350,
      m = 60 + t() * 200;
    (i.beginPath(), i.moveTo(m, C), i.lineTo(m + 120 + t() * 140, C - 60 - t() * 50), i.stroke());
  }
  ((i.strokeStyle = 'rgba(240,248,255,0.65)'), (i.lineWidth = 1.6));
  for (let u = 0; u < 14; u++) {
    let C = 256 + (t() - 0.5) * 300,
      m = 512 / 2 + (t() - 0.5) * 300,
      h = t() * 6.28;
    (i.beginPath(), i.moveTo(C, m));
    for (let M = 0; M < 6; M++)
      ((h += (t() - 0.5) * 1.2), (C += Math.cos(h) * 22), (m += Math.sin(h) * 22), i.lineTo(C, m));
    i.stroke();
  }
  return Ct(s, !1);
}
const $o = (t, r) => ic(t, r, F, he);
function* ws(t, r, s = 2048, i = null) {
  const c = s / r,
    u = s / 2048,
    C = Et(s, s),
    m = C.getContext('2d'),
    h = (X) => (X / r + 0.5) * s,
    M = (X) => (X / r + 0.5) * s,
    L = It(70417),
    g0 = -Math.SQRT1_2,
    Z = Math.SQRT1_2,
    _ = Math.PI * 2,
    R = (X, q, d0, M0, f0, y0) => {
      const t0 = h(q),
        S0 = M(d0),
        I0 = Math.cos(y0),
        T0 = Math.sin(y0),
        k0 = 0.5523,
        C0 = I0 * M0 * c,
        _0 = T0 * M0 * c,
        W0 = -T0 * f0 * c,
        H0 = I0 * f0 * c;
      (X.moveTo(t0 + C0, S0 + _0),
        X.bezierCurveTo(
          t0 + C0 + k0 * W0,
          S0 + _0 + k0 * H0,
          t0 + k0 * C0 + W0,
          S0 + k0 * _0 + H0,
          t0 + W0,
          S0 + H0,
        ),
        X.bezierCurveTo(
          t0 - k0 * C0 + W0,
          S0 - k0 * _0 + H0,
          t0 - C0 + k0 * W0,
          S0 - _0 + k0 * H0,
          t0 - C0,
          S0 - _0,
        ),
        X.bezierCurveTo(
          t0 - C0 - k0 * W0,
          S0 - _0 - k0 * H0,
          t0 - k0 * C0 - W0,
          S0 - k0 * _0 - H0,
          t0 - W0,
          S0 - H0,
        ),
        X.bezierCurveTo(
          t0 + k0 * C0 - W0,
          S0 + k0 * _0 - H0,
          t0 + C0 - k0 * W0,
          S0 + _0 - k0 * H0,
          t0 + C0,
          S0 + _0,
        ));
    },
    j = (X, q) => {
      ((m.fillStyle = q), m.fill(X));
    },
    H = () => ({ sh: new Path2D(), lo: new Path2D(), hi: new Path2D(), lit: new Path2D() }),
    I = (X, q, d0, M0, f0, y0, t0) => {
      (R(X.sh, q + 0.05, d0 - 0.05, M0 * 1.1, f0 * 1.1, y0),
        R(t0 ? X.lo : X.hi, q, d0, M0, f0, y0),
        R(X.lit, q + g0 * M0 * 0.3, d0 + Z * f0 * 0.3, M0 * 0.52, f0 * 0.48, y0));
    },
    z = (X, [q, d0, M0, f0]) => {
      (j(X.sh, q), j(X.hi, d0), j(X.lo, M0), j(X.lit, f0));
    },
    o = s / 4;
  let $ = Ds;
  if (!$ || $.naturalWidth !== o || $.naturalHeight !== o) {
    $ = Et(o, o);
    const X = $.getContext('2d'),
      q = X.createImageData(o, o);
    (yield* Kr(q.data, o, r, F, he), X.putImageData(q, 0, 0));
  }
  ((m.imageSmoothingEnabled = !0), m.drawImage($, 0, 0, s, s), yield);
  {
    const X = new Path2D(),
      q = new Path2D(),
      d0 = new Path2D(),
      M0 = new Path2D();
    for (let f0 = 0; f0 < 1100; f0++) {
      const y0 = (L() - 0.5) * r * 0.94,
        t0 = (L() - 0.5) * r * 0.94,
        S0 = 1.2 + L() * 2.6,
        I0 = L(),
        T0 = L() * 3,
        k0 = $o(y0, t0),
        C0 = k0 < 0.2 ? (I0 < 0.5 ? X : q) : k0 > 0.85 ? (I0 < 0.55 ? d0 : M0) : null,
        _0 = 3 + ((L() * 4) | 0);
      for (let W0 = 0; W0 < _0; W0++) {
        const H0 = y0 + (L() - 0.5) * S0 * 1.6,
          ut = t0 + (L() - 0.5) * S0,
          Y0 = S0 * (0.35 + L() * 0.35),
          pt = L(),
          kt = (L() - 0.5) * 0.5;
        C0 === X || C0 === q
          ? R(C0, H0, ut, Y0, Y0 * (0.45 + pt * 0.3), T0 + kt)
          : C0 && R(C0, H0, ut, Y0 * 1.2, Y0 * (0.28 + pt * 0.22), (T0 / 3 - 0.5) * 0.4 + kt * 0.4);
      }
    }
    (j(X, 'rgba(186,168,110,0.13)'),
      j(q, 'rgba(96,98,58,0.14)'),
      j(d0, 'rgba(150,166,192,0.15)'),
      j(M0, 'rgba(242,246,250,0.2)'));
  }
  const o0 = (X, q, d0, M0, f0 = 10, y0 = 0.6) => {
      m.fillStyle = M0;
      for (let t0 = 0; t0 < f0; t0++) {
        const S0 = t() * 6.283,
          I0 = t() * d0 * y0;
        (m.beginPath(),
          m.ellipse(
            h(X + Math.cos(S0) * I0),
            M(q + Math.sin(S0) * I0),
            d0 * c * (0.35 + t() * 0.45),
            d0 * c * (0.3 + t() * 0.4),
            t() * 3,
            0,
            6.283,
          ),
          m.fill());
      }
    },
    s0 = (X, q, d0, M0, f0) => {
      const y0 = m.createRadialGradient(h(X), M(q), 0, h(X), M(q), d0 * c);
      (y0.addColorStop(0, M0),
        y0.addColorStop(0.65, M0),
        y0.addColorStop(1, f0),
        (m.fillStyle = y0),
        m.beginPath(),
        m.arc(h(X), M(q), d0 * c, 0, 6.283),
        m.fill());
    };
  if ((yield, !F)) {
    s0(At.x, At.z, At.r + 1, 'rgba(136,134,147,0.85)', 'rgba(153,164,189,0)');
    for (let X = 0; X < 60; X++) {
      const q = t() * 6.283,
        d0 = Math.sqrt(t()) * 14;
      o0(
        At.x + Math.cos(q) * d0,
        At.z + Math.sin(q) * d0,
        1.5 + t() * 2,
        t() < 0.5 ? 'rgba(96,86,91,0.16)' : 'rgba(224,232,255,0.22)',
        3,
      );
    }
    if ((s0(-5, -24, 3.2, 'rgba(70,58,48,0.6)', 'rgba(70,58,48,0)'), Dt)) {
      m.save();
      const X = pn(m, Dt.snow, c, 8.4, 29, !0);
      ((m.globalCompositeOperation = 'multiply'),
        (m.fillStyle = X),
        (m.globalAlpha = 0.7),
        m.fillRect(0, 0, s, s),
        m.restore());
    }
  }
  const N = 0.056,
    m0 = N * c,
    $0 = '#545361',
    J0 = (X) => {
      const q = new Path2D(),
        d0 = new Path2D(),
        M0 = new Path2D(),
        f0 = new Path2D(),
        y0 = new Path2D(),
        t0 = new Path2D(),
        S0 = (T0, k0, C0, _0, W0) => T0.rect(h(k0), M(C0), _0 * c, W0 * c),
        I0 = 0.075;
      for (const [T0, k0, C0, _0] of X) {
        (S0(q, T0, k0 + _0 - I0, C0, I0),
          S0(q, T0, k0, I0, _0 - I0),
          S0(d0, T0 + I0, k0, C0 - I0, I0),
          S0(d0, T0 + C0 - I0, k0 + I0, I0, _0 - 2 * I0));
        const W0 = L();
        if ((W0 < 0.2 ? S0(M0, T0, k0, C0, _0) : W0 < 0.38 && S0(f0, T0, k0, C0, _0), L() < 0.17)) {
          let H0 = T0 + C0 * (0.2 + L() * 0.6),
            ut = k0,
            Y0 = Math.PI / 2 + (L() - 0.5) * 0.9;
          y0.moveTo(h(H0), M(ut));
          for (let pt = 0, kt = 2 + ((L() * 3) | 0); pt < kt; pt++)
            ((Y0 += (L() - 0.5) * 1.1),
              (H0 = vo(H0 + Math.cos(Y0) * 0.22, T0 + 0.1, T0 + C0 - 0.1)),
              (ut = Math.min(ut + Math.abs(Math.sin(Y0)) * 0.22 + 0.04, k0 + _0 - 0.12)),
              y0.lineTo(h(H0), M(ut)));
        }
        if (L() < 0.13) {
          const H0 = (L() * 4) | 0,
            ut = H0 & 1 ? T0 + C0 : T0,
            Y0 = H0 & 2 ? k0 + _0 : k0,
            pt = H0 & 1 ? -1 : 1,
            kt = H0 & 2 ? -1 : 1,
            ro = 0.14 + L() * 0.16,
            go = 0.12 + L() * 0.14;
          (t0.moveTo(h(ut), M(Y0)),
            t0.lineTo(h(ut + pt * ro), M(Y0)),
            t0.lineTo(h(ut + pt * 0.03), M(Y0 + kt * 0.05)),
            t0.lineTo(h(ut), M(Y0 + kt * go)));
        }
      }
      (j(M0, 'rgba(160,128,92,0.12)'),
        j(f0, 'rgba(118,134,156,0.12)'),
        j(q, 'rgba(228,222,208,0.42)'),
        j(d0, 'rgba(72,66,60,0.3)'),
        j(t0, $0),
        (m.strokeStyle = 'rgba(82,76,68,0.75)'),
        (m.lineWidth = 0.045 * c),
        (m.lineCap = 'round'),
        (m.lineJoin = 'round'),
        m.stroke(y0));
    };
  if (!F) {
    (m.save(),
      m.beginPath(),
      m.rect(h(-10.5), M(-36), 21 * c, 6.2 * c),
      m.clip(),
      (m.fillStyle = $0),
      m.fillRect(h(-10.5), M(-36), 21 * c, 6.2 * c));
    const X = [];
    for (let q = 0; q < 6; q++) {
      let d0 = -10.5 - t() * 1.2;
      const M0 = -36 + q * 1.05;
      for (; d0 < 10.5;) {
        const f0 = 1.1 + t() * 1.1,
          y0 = 0.88 + t() * 0.18;
        ((m.fillStyle = ko(139 * y0, 137 * y0, 146 * y0)),
          m.fillRect(h(d0) + m0, M(M0) + m0, f0 * c - 2 * m0, 1.05 * c - 2 * m0),
          X.push([d0 + N, M0 + N, f0 - 2 * N, 1.05 - 2 * N]),
          (d0 += f0));
      }
    }
    (J0(X),
      Dt &&
        ((m.fillStyle = pn(m, Dt.paving, c, 6.8)),
        (m.globalAlpha = 0.94),
        m.fillRect(h(-10.5), M(-36), 21 * c, 6.2 * c)),
      m.restore(),
      (m.fillStyle = 'rgba(210,216,222,0.55)'),
      m.fillRect(h(-10.5), M(-30.2), 21 * c, 0.5 * c));
    for (const q of wt) {
      if (q.id === 'main') continue;
      const d0 = q.x - 4.6,
        M0 = 9.2,
        f0 = -36,
        y0 = 4.4;
      (m.save(),
        m.beginPath(),
        m.rect(h(d0), M(f0), M0 * c, y0 * c),
        m.clip(),
        (m.fillStyle = $0),
        m.fillRect(h(d0), M(f0), M0 * c, y0 * c));
      const t0 = [];
      for (let S0 = 0; S0 < 5; S0++) {
        let I0 = d0 - t() * 1.2;
        const T0 = f0 + S0 * 1;
        for (; I0 < d0 + M0;) {
          const k0 = 0.9 + t() * 1,
            C0 = 0.86 + t() * 0.18;
          ((m.fillStyle = ko(139 * C0, 137 * C0, 146 * C0)),
            m.fillRect(h(I0) + m0, M(T0) + m0, k0 * c - 2 * m0, 1 * c - 2 * m0),
            t0.push([I0 + N, T0 + N, k0 - 2 * N, 1 - 2 * N]),
            (I0 += k0));
        }
      }
      (J0(t0),
        m.restore(),
        (m.fillStyle = 'rgba(210,216,222,0.5)'),
        m.fillRect(h(d0), M(f0 + y0 - 0.35), M0 * c, 0.4 * c));
    }
  }
  s0(Wt.x, Wt.z, Wt.r + 2.5, 'rgba(66,54,46,0.92)', 'rgba(70,58,48,0)');
  for (let X = 0; X < 40; X++) {
    const q = t() * 6.283,
      d0 = Math.sqrt(t()) * 11;
    o0(
      Wt.x + Math.cos(q) * d0,
      Wt.z + Math.sin(q) * d0,
      1 + t() * 2,
      t() < 0.6 ? 'rgba(30,24,22,0.25)' : 'rgba(110,98,86,0.18)',
      3,
    );
  }
  (s0(xt.x + 3, xt.z + 1, 7, 'rgba(88,78,66,0.75)', 'rgba(88,78,66,0)'),
    s0(gt.x, gt.z, gt.r + 2.6, 'rgba(214,221,228,0.95)', 'rgba(214,221,228,0)'),
    F && s0(gt.x, gt.z, gt.r + 0.2, 'rgba(120,150,168,1)', 'rgba(120,150,168,1)'));
  for (const [X, q] of yo) {
    s0(X, q, 6.8, 'rgba(56,42,34,0.9)', 'rgba(56,42,34,0)');
    for (let d0 = 0; d0 < 30; d0++) {
      const M0 = t() * 6.283,
        f0 = Math.sqrt(t()) * 5.2;
      o0(
        X + Math.cos(M0) * f0,
        q + Math.sin(M0) * f0,
        0.5 + t() * 1.1,
        t() < 0.6 ? 'rgba(30,22,18,0.28)' : 'rgba(118,94,72,0.2)',
        3,
      );
    }
  }
  yield;
  const j0 = ca.map((X) => gn(X)),
    ht = (X, q, d0) => {
      ((m.strokeStyle = d0),
        (m.lineWidth = q * c),
        (m.lineCap = 'round'),
        (m.lineJoin = 'round'),
        m.beginPath(),
        m.moveTo(h(X[0][0]), M(X[0][1])));
      for (let M0 = 1; M0 < X.length; M0++) m.lineTo(h(X[M0][0]), M(X[M0][1]));
      m.stroke();
    };
  Ot && tc(m, h, M, c, Dt, vn, F ? ua.groves : void 0);
  const ct = Dt ? pn(m, Dt.mud, c, 5.4, -11, !0) : '#645b5c';
  for (let X = 8; X > 5; X -= 0.6)
    for (const q of j0) ht(q, X, F ? 'rgba(122,100,72,0.10)' : 'rgba(69,61,67,0.13)');
  for (const X of j0) ht(X, 5.1, ct);
  if (Dt) for (const X of j0) ht(X, 5.2, 'rgba(170,147,127,0.32)');
  for (const X of j0) ht(X, 3.2, F ? 'rgba(147,156,162,0.25)' : 'rgba(121,108,104,0.24)');
  {
    const X = new Path2D(),
      q = new Path2D(),
      d0 = new Path2D(),
      M0 = (f0, y0, t0, S0) =>
        ca.some((I0, T0) => {
          if (T0 === t0) return !1;
          for (let k0 = 0; k0 < I0.length - 1; k0++)
            if (Bo(f0, y0, I0[k0][0], I0[k0][1], I0[k0 + 1][0], I0[k0 + 1][1]) < S0) return !0;
          return !1;
        });
    (j0.forEach((f0, y0) => {
      for (const t0 of Vo(f0, 0.9)) {
        const S0 = L() < 0.45,
          I0 = (L() - 0.5) * 1.6,
          T0 = 0.5 + L() * 0.8,
          k0 = 0.3 + L() * 0.4,
          C0 = L() < 0.55 ? X : q,
          _0 = (L() - 0.5) * 0.4;
        S0 && R(C0, t0.x - t0.dz * I0, t0.z + t0.dx * I0, T0, k0, Math.atan2(t0.dz, t0.dx) + _0);
      }
      for (const t0 of Vo(f0, 0.3))
        for (const S0 of [-1, 1]) {
          const I0 = L() < 0.5,
            T0 = 2.4 + L() * 0.24,
            k0 = 0.16 + L() * 0.34,
            C0 = 0.09 + L() * 0.12;
          if (!I0) continue;
          const _0 = t0.x - t0.dz * S0 * T0,
            W0 = t0.z + t0.dx * S0 * T0;
          M0(_0, W0, y0, 2.9) || R(d0, _0, W0, k0, C0, Math.atan2(t0.dz, t0.dx));
        }
    }),
      j(X, F ? 'rgba(170,144,106,0.24)' : 'rgba(173,159,152,0.13)'),
      j(q, F ? 'rgba(108,84,60,0.2)' : 'rgba(50,49,65,0.19)'),
      j(d0, ct),
      oc({ lines: j0, resample: Vo, nearOther: M0, ell: R, fillWith: j, rng: It, mountain: F }));
  }
  const nt = (X, q) =>
    X.map((d0, M0) => {
      const f0 = X[Math.max(0, M0 - 1)],
        y0 = X[Math.min(X.length - 1, M0 + 1)],
        t0 = y0[0] - f0[0],
        S0 = y0[1] - f0[1],
        I0 = Math.hypot(t0, S0) || 1;
      return [d0[0] - (S0 / I0) * q, d0[1] + (t0 / I0) * q];
    });
  for (const X of j0)
    for (const q of [-1.05, 1.05]) ht(nt(X, q), 0.38, F ? 'rgba(92,72,52,0.45)' : 'rgba(44,37,45,0.46)');
  for (const X of j0)
    for (const q of [-1.05, 1.05])
      (m.setLineDash([6.5 * c, 0.5 * c, 3.8 * c, 0.9 * c]),
        (m.lineDashOffset = L() * 12 * c),
        ht(nt(X, q), 0.13, F ? 'rgba(78,60,44,0.6)' : 'rgba(43,34,40,0.54)'),
        m.setLineDash([4.5 * c, 2.5 * c, 7 * c, 1.6 * c]),
        (m.lineDashOffset = L() * 15 * c),
        ht(nt(X, q + Math.sign(q) * 0.3), 0.1, F ? 'rgba(180,154,116,0.42)' : 'rgba(195,183,187,0.33)'));
  (m.setLineDash([]), (m.lineDashOffset = 0));
  const Ht = H();
  for (const X of j0)
    for (let q = 0; q < X.length - 1; q++) {
      const [d0, M0] = X[q],
        [f0, y0] = X[q + 1],
        t0 = Math.hypot(f0 - d0, y0 - M0),
        S0 = -(y0 - M0) / (t0 || 1),
        I0 = (f0 - d0) / (t0 || 1);
      for (let T0 = 0; T0 < t0; T0 += 0.5) {
        const k0 = T0 / t0,
          C0 = $t(d0, f0, k0),
          _0 = $t(M0, y0, k0);
        for (let W0 = 0; W0 < 2; W0++) {
          const H0 = (t() * 2 - 1) * 2.4,
            ut = C0 + S0 * H0,
            Y0 = _0 + I0 * H0;
          t();
          const pt = t() < 0.5,
            kt = 0.06 + t() * 0.1,
            ro = 0.05 + t() * 0.07,
            go = t() * 3;
          L() < (Math.abs(H0) > 1.5 ? 0.42 : 0.1) && I(Ht, ut, Y0, kt * 1.3, ro * 1.3, go, pt);
        }
      }
    }
  z(Ht, ['rgba(72,54,40,0.45)', 'rgb(168,154,132)', 'rgb(118,106,92)', 'rgba(236,226,204,0.7)']);
  {
    const X = (q, d0, M0) => yo.some(([f0, y0]) => Math.hypot(q - f0, d0 - y0) < M0);
    ((m.lineCap = 'round'), (m.lineJoin = 'round'));
    for (const q of Cs) {
      if (Cn.includes(q)) continue;
      const d0 = yt.includes(q),
        M0 = Vo(gn(q.pts, 3), 0.25);
      let f0 = 0,
        y0 = 9;
      for (const t0 of M0) {
        if (
          (d0 || F) &&
          t0.s >= f0 &&
          ((f0 = t0.s + 1.5 + t() * 0.6),
          (F ? !xo(t0.x, t0.z, 4) && Ce(t0.x, t0.z) > 4.5 : t0.z > -8) &&
            !X(t0.x, t0.z, 7.5) &&
            jt(t0.x, t0.z) > Xt + 1.6)
        )
          for (const S0 of [-1, 1]) {
            if (t() < 0.3) continue;
            const I0 = t0.x - t0.dz * S0 * 2.85,
              T0 = t0.z + t0.dx * S0 * 2.85;
            if (bo(I0, T0) < 2.6) continue;
            const k0 = 0.75 + t() * 0.3;
            ((m.fillStyle = 'rgba(40,34,30,0.35)'),
              m.beginPath(),
              m.ellipse(h(I0 + 0.06), M(T0 + 0.08), 0.36 * c, 0.26 * c, t() * 3, 0, 6.283),
              m.fill(),
              (m.fillStyle = ko(176 * k0, 170 * k0, 160 * k0)),
              m.beginPath(),
              m.ellipse(h(I0), M(T0), 0.32 * c, 0.23 * c, t() * 3, 0, 6.283),
              m.fill());
          }
        if (t0.s >= y0) {
          if (
            ((y0 = t0.s + 9),
            X(t0.x, t0.z, 9) ||
              Math.hypot(t0.x - Pt[0], t0.z - Pt[1]) < 8 ||
              jt(t0.x, t0.z) < Xt + 3.2 ||
              t0.z < -30 ||
              Math.hypot(t0.x - io.x, t0.z - io.z) < 4 ||
              (F
                ? xo(t0.x, t0.z, 2.5) ||
                  wt.some((S0) => Math.hypot(t0.x - S0.x, t0.z - S0.z) < S0.front + 2.2)
                : Math.hypot(t0.x, t0.z + 16) < 3))
          )
            continue;
          ec(m, h(t0.x), M(t0.z), c, Math.atan2(t0.dz, t0.dx));
        }
      }
    }
  }
  if (!F) {
    let M0 = function (f0, y0, t0, S0) {
      ((f0.fillStyle = $0), f0.beginPath(), f0.arc(t0(X), S0(q), d0 * y0, 0, 6.283), f0.fill());
      const I0 = [];
      for (let T0 = 0.9; T0 < d0 - 0.3; T0 += 1.05) {
        const k0 = Math.max(3, Math.round((T0 * 6.283) / 1.3)),
          C0 = t() * 6.283;
        for (let _0 = 0; _0 < k0; _0++) {
          const W0 = 0.86 + t() * 0.2,
            H0 = C0 + (_0 / k0) * 6.283;
          ((f0.strokeStyle = ko(139 * W0, 138 * W0, 145 * W0)),
            (f0.lineWidth = 0.94 * y0),
            (f0.lineCap = 'butt'));
          const ut = H0 + N / T0,
            Y0 = H0 + 6.283 / k0 - N / T0;
          (f0.beginPath(), f0.arc(t0(X), S0(q), T0 * y0, ut, Y0), f0.stroke(), I0.push([T0, ut, Y0]));
        }
      }
      {
        const T0 = new Path2D(),
          k0 = new Path2D(),
          C0 = new Path2D(),
          _0 = new Path2D(),
          W0 = (Y0, pt) => [t0(X + Math.cos(pt) * Y0), S0(q + Math.sin(pt) * Y0)],
          H0 = (Y0, pt, kt, ro) => {
            (Y0.moveTo(...W0(pt, kt)), Y0.arc(t0(X), S0(q), pt * y0, kt, ro));
          },
          ut = 0.045;
        for (const [Y0, pt, kt] of I0) {
          const ro = (pt + kt) / 2,
            go = (Math.sin(ro) - Math.cos(ro)) * Math.SQRT1_2,
            fo = Y0 + 0.47 - ut,
            et = Y0 - 0.47 + ut;
          if (
            (Math.abs(go) > 0.15 && (H0(T0, go > 0 ? fo : et, pt, kt), H0(k0, go > 0 ? et : fo, pt, kt)),
            L() < 0.15)
          ) {
            let at = fo,
              Nt = pt + (kt - pt) * (0.25 + L() * 0.5);
            C0.moveTo(...W0(at, Nt));
            for (let Jt = 0; Jt < 3; Jt++)
              ((at -= 0.2 + L() * 0.08),
                (Nt += ((L() - 0.5) * 0.3) / Math.max(at, 0.6)),
                C0.lineTo(...W0(Math.max(at, et + 0.05), Nt)));
          }
          if (L() < 0.11) {
            const at = L() < 0.5,
              Nt = at ? Y0 + 0.47 : Y0 - 0.47,
              Jt = L() < 0.5 ? pt : kt,
              Oe = Jt === pt ? 1 : -1,
              Ko = 0.16 + L() * 0.14;
            (_0.moveTo(...W0(Nt, Jt)),
              _0.lineTo(...W0(Nt, Jt + (Oe * Ko) / Nt)),
              _0.lineTo(...W0(Nt + (at ? -Ko : Ko), Jt)));
          }
        }
        ((f0.lineCap = 'butt'),
          (f0.lineWidth = 2 * ut * y0),
          (f0.strokeStyle = 'rgba(228,222,208,0.4)'),
          f0.stroke(T0),
          (f0.strokeStyle = 'rgba(72,66,60,0.28)'),
          f0.stroke(k0),
          (f0.fillStyle = $0),
          f0.fill(_0),
          (f0.lineCap = 'round'),
          (f0.lineJoin = 'round'),
          (f0.strokeStyle = 'rgba(82,76,68,0.75)'),
          (f0.lineWidth = 0.045 * y0),
          f0.stroke(C0));
      }
      fc(f0, y0, t0, S0, X, q, Dt, I0, no);
    };
    const [X, q] = Pt,
      d0 = 7.4;
    if ((s0(X, q, d0 + 1.6, 'rgba(120,110,98,0.5)', 'rgba(120,110,98,0)'), i)) {
      const f0 = i.width / lo;
      (M0(
        i.getContext('2d'),
        f0,
        (y0) => i.width / 2 + (y0 - X) * f0,
        (y0) => i.height / 2 + (y0 - q) * f0,
      ),
        m.drawImage(i, h(X - lo / 2), M(q - lo / 2), lo * c, lo * c));
    } else M0(m, c, h, M);
    m.lineCap = 'round';
  }
  (ao.length &&
    nc({
      g: m,
      X: h,
      Y: M,
      k: c,
      R: t,
      Q: L,
      art: Dt,
      pts: Vo(gn(ao, 3), 0.5),
      half: Xt,
      bridges: Se,
      streamDist: jt,
    }),
    s0(Wt.x, Wt.z, 8.5, 'rgba(70,58,48,0.55)', 'rgba(70,58,48,0)'));
  for (let X = 0; X < 14; X++) {
    const q = t() * 6.283,
      d0 = Math.sqrt(t()) * 7;
    o0(Wt.x + Math.cos(q) * d0, Wt.z + Math.sin(q) * d0, 0.8 + t() * 1.4, 'rgba(36,30,26,0.22)', 3);
  }
  yield;
  const rt = [],
    n = new Path2D();
  for (let X = 0; X < 90; X++) {
    const q = (t() - 0.5) * 170,
      d0 = -14 + t() * 100,
      M0 = 1 + t() * 2.4;
    if (
      no(q, d0) < M0 * 1.3 + 3 ||
      Math.hypot(q - Wt.x, d0 - Wt.z) < 13 + M0 ||
      Math.hypot(q - At.x, d0 - At.z) < 15 ||
      xo(q, d0, M0 * 1.6 + 1) ||
      yo.some(([I0, T0]) => Math.hypot(q - I0, d0 - T0) < 6 + M0)
    )
      continue;
    const f0 = [];
    for (let I0 = 0; I0 < 6; I0++)
      f0.push([
        q + (t() - 0.5) * M0 * 1.6,
        d0 + (t() - 0.5) * M0 * 0.9,
        M0 * (0.3 + t() * 0.35),
        M0 * (0.2 + t() * 0.25),
        (t() - 0.5) * 0.6,
      ]);
    const y0 = new Path2D(),
      t0 = new Path2D(),
      S0 = new Path2D();
    for (const [I0, T0, k0, C0, _0] of f0) {
      (R(y0, I0 + 0.06, T0 - 0.02, k0 + 0.2, C0 + 0.16, _0), R(t0, I0, T0, k0, C0, _0));
      const W0 = Math.min(0.28, 0.05 + 0.12 * C0);
      (R(S0, I0 + g0 * W0 * 1.4, T0 + Z * W0, k0 * 0.9, C0 * 0.84, _0),
        rt.push([I0, T0, k0 + 0.25, C0 + 0.25, _0]));
    }
    (j(y0, 'rgba(160,176,196,0.45)'), j(t0, 'rgb(190,201,216)'), j(S0, 'rgba(220,227,234,0.97)'));
    for (let I0 = 0, T0 = 2 + ((L() * 3) | 0); I0 < T0; I0++) {
      const [k0, C0, _0, W0] = f0[(L() * f0.length) | 0],
        H0 = k0 + g0 * _0 * 0.3 + (L() - 0.5) * _0 * 0.8,
        ut = C0 + Z * W0 * 0.3 + (L() - 0.5) * W0 * 0.7,
        Y0 = 0.07 + L() * 0.05;
      (n.moveTo(h(H0 - Y0), M(ut)),
        n.lineTo(h(H0), M(ut - Y0 * 0.55)),
        n.lineTo(h(H0 + Y0), M(ut)),
        n.lineTo(h(H0), M(ut + Y0 * 0.55)));
    }
  }
  j(n, 'rgba(255,255,255,0.85)');
  {
    const X = new Path2D();
    for (const [q, d0] of [
      [2.5, 22],
      [0.75, 18],
      [1.75, 14],
    ]) {
      let M0 = q + (L() - 0.5) * 0.3,
        f0 = At.x + Math.cos(M0) * 15.5,
        y0 = At.z + Math.sin(M0) * 15.5,
        t0 = M0 + (L() - 0.5) * 0.6;
      for (let S0 = 0; S0 < d0; S0++) {
        t0 += (L() - 0.5) * 0.25;
        const I0 = Math.cos(t0),
          T0 = Math.sin(t0),
          k0 = S0 & 1 ? 1 : -1;
        ((f0 += I0 * 0.62), (y0 += T0 * 0.62));
        const C0 = f0 - T0 * k0 * 0.14,
          _0 = y0 + I0 * k0 * 0.14;
        $o(C0, _0) < 0.7 ||
          no(C0, _0) < 3 ||
          Math.hypot(C0 - At.x, _0 - At.z) < 14.5 ||
          _0 < -29.4 ||
          xo(C0, _0, 1) ||
          Ce(C0, _0) < 1 ||
          R(X, C0, _0, 0.16, 0.095, t0);
      }
    }
    j(X, 'rgba(138,154,180,0.55)');
  }
  if (((m.fillStyle = 'rgba(214,221,228,0.5)'), !F))
    for (let X = -90; X < 90; X += 1.2)
      Math.abs(X) > 10 &&
        wt.every((q) => Math.abs(X - q.x) > 5.2) &&
        (m.beginPath(),
        m.ellipse(h(X), M(-35.4), (1 + t()) * c, (0.6 + t() * 0.8) * c, 0, 0, 6.283),
        m.fill());
  yield;
  const ot = 4,
    Yt = new Map();
  for (const X of rt) {
    const q = X[2];
    for (let d0 = Math.floor((X[0] - q) / ot); d0 <= Math.floor((X[0] + q) / ot); d0++)
      for (let M0 = Math.floor((X[1] - q) / ot); M0 <= Math.floor((X[1] + q) / ot); M0++) {
        const f0 = d0 * 1e3 + M0;
        (Yt.has(f0) || Yt.set(f0, []), Yt.get(f0).push(X));
      }
  }
  const _e = (X, q) => {
      const d0 = Yt.get(Math.floor(X / ot) * 1e3 + Math.floor(q / ot));
      if (d0)
        for (const [M0, f0, y0, t0, S0] of d0) {
          const I0 = Math.cos(S0),
            T0 = Math.sin(S0),
            k0 = (X - M0) * I0 + (q - f0) * T0,
            C0 = -(X - M0) * T0 + (q - f0) * I0;
          if ((k0 * k0) / (y0 * y0) + (C0 * C0) / (t0 * t0) < 1) return !0;
        }
      return !1;
    },
    to = (X, q, d0, M0 = !1) =>
      q > -29.4 &&
      (M0 || (no(X, q) > d0 && jt(X, q) > Xt + 1.9)) &&
      Math.hypot(X - Pt[0], q - Pt[1]) > 8 &&
      Math.hypot(X - Wt.x, q - Wt.z) > 11.5 &&
      Math.hypot(X - gt.x, q - gt.z) > gt.r + 1 &&
      !yo.some(([f0, y0]) => Math.hypot(X - f0, q - y0) < 4.5) &&
      !_e(X, q) &&
      !xo(X, q, 0.6),
    zo = [
      [new Path2D(), new Path2D()],
      [new Path2D(), new Path2D()],
    ],
    No = (X, q, d0, M0, f0, y0) => {
      const t0 = h(q),
        S0 = M(d0);
      (X.moveTo(t0 - y0 * c, S0),
        X.lineTo(t0 + Math.cos(M0) * f0 * c, S0 + Math.sin(M0) * f0 * c),
        X.lineTo(t0 + y0 * c, S0));
    },
    ue = (X, q, d0, M0) => {
      for (const [f0, y0, t0] of M0) No(X[0], q + t0 + 0.04, d0 - 0.04, f0, y0, 0.075);
      for (let f0 = 0; f0 < M0.length - 1; f0++) {
        const [y0, t0, S0] = M0[f0],
          [I0, T0, k0] = M0[f0 + 1];
        No(X[1], q + (S0 + k0) / 2, d0 + 0.03, (y0 + I0) / 2, Math.min(t0, T0) * 0.74, 0.07);
      }
    };
  for (let X = 0; X < 42e3; X++) {
    X % 4e3 === 0 && (yield);
    const q = (t() - 0.5) * r * 0.98,
      d0 = (t() - 0.5) * r * 0.98,
      M0 = $o(q, d0);
    if (
      t() < M0 * 0.92 ||
      no(q, d0) < 2.7 ||
      Math.hypot(q - Wt.x, d0 - Wt.z) < 11.5 ||
      Math.hypot(q - gt.x, d0 - gt.z) < gt.r + 1 ||
      (Math.hypot(q - At.x, d0 - At.z) < 12 && t() < 0.8) ||
      (yo.some(([t0, S0]) => Math.hypot(q - t0, d0 - S0) < 4.5) && t() < 0.85)
    )
      continue;
    const f0 = (t() * 5) | 0,
      y0 = [];
    for (let t0 = 0; t0 < 3; t0++) {
      const S0 = -Math.PI / 2 + (t() - 0.5) * 1.3,
        I0 = 0.3 + t() * 0.4;
      y0.push([S0, I0, ((t() - 0.5) * 3 * 180) / 2048]);
    }
    L() < 0.3 &&
      to(q, d0, 2.7) &&
      ue(
        zo[f0 < 3 ? 0 : 1],
        q,
        d0,
        y0.sort((t0, S0) => t0[0] - S0[0]),
      );
  }
  for (let X = 0; X < 4200; X++) {
    const q = (L() - 0.5) * r * 0.97,
      d0 = (L() - 0.5) * r * 0.97,
      M0 = 3 + ((L() * 7) | 0),
      f0 = 0.45 + L() * 1,
      y0 = zo[L() < 0.4 ? 1 : 0],
      t0 = 0.4 + L() * 0.22,
      S0 = L(),
      I0 = os(0.3, 0.62, ac(q * 0.06, d0 * 0.06, 141, 3)),
      T0 = $o(q, d0);
    if (S0 >= (0.25 + I0 * 0.75) * (1 - os(0.25, 0.75, T0))) continue;
    const k0 = no(q, d0) > f0 + 2.45 && jt(q, d0) > f0 + Xt + 1.95;
    for (let C0 = 0; C0 < M0; C0++) {
      const _0 = L() * _,
        W0 = Math.sqrt(L()) * f0,
        H0 = q + Math.cos(_0) * W0,
        ut = d0 + Math.sin(_0) * W0,
        Y0 = 3 + ((L() * 3) | 0),
        pt = [];
      for (let kt = 0; kt < Y0; kt++)
        pt.push([
          -Math.PI / 2 + (kt / (Y0 - 1) - 0.5) * 1.4 + (L() - 0.5) * 0.3,
          t0 * (0.75 + L() * 0.5),
          (L() - 0.5) * 0.2,
        ]);
      to(H0, ut, 2.4, k0) &&
        ue(
          y0,
          H0,
          ut,
          pt.sort((kt, ro) => kt[0] - ro[0]),
        );
    }
  }
  (j(zo[0][0], 'rgb(100,102,60)'),
    j(zo[1][0], 'rgb(132,110,68)'),
    j(zo[0][1], 'rgb(158,154,90)'),
    j(zo[1][1], 'rgb(190,170,112)'));
  {
    const X = new Path2D(),
      q = new Path2D(),
      d0 = new Path2D(),
      M0 = H();
    for (let f0 = 0; f0 < 700; f0++) {
      const y0 = (L() - 0.5) * r * 0.95,
        t0 = (L() - 0.5) * r * 0.95,
        S0 = L(),
        I0 = L(),
        T0 = L(),
        k0 = L();
      if (!(!to(y0, t0, 2.8) || $o(y0, t0) > 0.6))
        if (S0 < 0.45) {
          const C0 = 0.55 + I0 * 0.35,
            _0 = (T0 - 0.5) * 0.35,
            W0 = y0 + _0,
            H0 = t0 - C0;
          (X.moveTo(h(y0), M(t0)),
            X.quadraticCurveTo(h(y0 + _0 * 0.2), M(t0 - C0 * 0.6), h(W0), M(H0)),
            R(q, W0, H0 + 0.04, 0.045, 0.1, k0 * 0.6 - 0.3));
        } else if (S0 < 0.8) I(M0, y0, t0, 0.1 + I0 * 0.12, 0.07 + T0 * 0.08, k0 * 3, I0 < 0.5);
        else {
          const C0 = I0 * _,
            _0 = 0.35 + T0 * 0.3,
            W0 = y0 + Math.cos(C0) * _0 * 0.5,
            H0 = t0 + Math.sin(C0) * _0 * 0.5;
          (d0.moveTo(h(y0), M(t0)),
            d0.lineTo(h(W0), M(H0)),
            d0.lineTo(h(W0 + Math.cos(C0 + 0.5) * _0 * 0.5), M(H0 + Math.sin(C0 + 0.5) * _0 * 0.5)),
            d0.moveTo(h(W0), M(H0)),
            d0.lineTo(h(W0 + Math.cos(C0 - 0.7) * _0 * 0.3), M(H0 + Math.sin(C0 - 0.7) * _0 * 0.3)));
        }
    }
    ((m.lineCap = 'round'),
      (m.lineJoin = 'round'),
      (m.strokeStyle = 'rgb(196,178,126)'),
      (m.lineWidth = 0.045 * c),
      m.stroke(X),
      j(q, 'rgb(152,120,78)'),
      (m.strokeStyle = 'rgba(88,66,48,0.85)'),
      (m.lineWidth = 0.05 * c),
      m.stroke(d0),
      z(M0, ['rgba(60,58,44,0.4)', 'rgb(168,166,156)', 'rgb(120,118,110)', 'rgba(232,232,226,0.7)']));
  }
  (yield, fl(m, h, M, c, u), F || Lc(m, h, M, c, qo), yield, (m.fillStyle = 'rgba(226,232,238,0.5)'));
  for (let X = 0; X < 9e3; X++) {
    const q = (t() - 0.5) * r,
      d0 = (t() - 0.5) * r;
    t() > $o(q, d0) || m.fillRect(h(q), M(d0), 1.5 * u, 1.5 * u);
  }
  if (
    (F &&
      ((m.globalCompositeOperation = 'color'),
      (m.fillStyle = 'rgba(150,178,212,0.62)'),
      m.fillRect(0, 0, s, s),
      (m.globalCompositeOperation = 'screen'),
      (m.fillStyle = 'rgba(70,82,104,0.42)'),
      m.fillRect(0, 0, s, s),
      (m.globalCompositeOperation = 'source-over')),
    F &&
      (sc(m, h, M, c, u),
      Dt &&
        (m.save(),
        (m.globalCompositeOperation = 'multiply'),
        (m.globalAlpha = 0.69),
        (m.fillStyle = pn(m, Dt.snow, c, 9.4, -27, !0)),
        m.fillRect(0, 0, s, s),
        m.restore()),
      i))
  ) {
    const [X, q] = bn;
    m.drawImage(i, h(X - lo / 2), M(q - lo / 2), lo * c, lo * c);
  }
  const Fe = Ct(C, !1);
  return ((Fe.anisotropy = s >= 2048 ? 8 : 4), Fe);
}
const Ms = {
  moc: [92, 200, 110],
  kim: [236, 226, 180],
  hoa: [242, 104, 58],
  tho: [207, 166, 92],
  thuy: [78, 170, 242],
};
function fl(t, r, s, i, c) {
  const u = It(5309),
    C = Math.PI * 2,
    m = (_, R, j, H) => {
      ((t.fillStyle = H), t.beginPath(), t.arc(r(_), s(R), j * i, 0, C), t.fill());
    },
    h = (_, R, j, H, I, z = 0.6) => {
      const o = t.createRadialGradient(r(_), s(R), 0, r(_), s(R), j * i);
      (o.addColorStop(0, H),
        o.addColorStop(z, H),
        o.addColorStop(1, I),
        (t.fillStyle = o),
        t.beginPath(),
        t.arc(r(_), s(R), j * i, 0, C),
        t.fill());
    },
    M = (_, R, j, H, I, z) => {
      ((t.fillStyle = z), t.beginPath(), t.ellipse(r(_), s(R), j * i, H * i, I, 0, C), t.fill());
    },
    L = (_, R, j, H, I) => {
      ((t.strokeStyle = I), (t.lineWidth = H * i), t.beginPath(), t.arc(r(_), s(R), j * i, 0, C), t.stroke());
    },
    g0 = (_, R, j, H, I, z, o) => {
      ((t.strokeStyle = z), (t.lineWidth = o), t.beginPath(), t.moveTo(r(_), s(R)));
      for (let $ = 0; $ < H; $++)
        ((j += (u() - 0.5) * 1.1), (_ += Math.cos(j) * I), (R += Math.sin(j) * I), t.lineTo(r(_), s(R)));
      t.stroke();
    },
    Z = (_, R, j, H, I, z) => {
      (t.save(),
        t.translate(r(_), s(R)),
        t.rotate(-ze.yaw),
        (t.font = `bold ${Math.round(H * i)}px ${Ro}`),
        (t.textAlign = 'center'),
        (t.textBaseline = 'middle'),
        z && ((t.fillStyle = z), t.fillText(j, 0.06 * i, 0.1 * i)),
        (t.fillStyle = I),
        t.fillText(j, 0, 0),
        t.restore());
    };
  ((t.lineCap = 'round'), (t.lineJoin = 'round'));
  for (const _ of F ? [] : Io) {
    const R = mn[_.type] || 'hoa',
      [j, H, I] = Ms[R],
      z = _.r;
    (h(_.x, _.z, z + 2.6, 'rgba(46,38,34,0.62)', 'rgba(46,38,34,0)', 0.55),
      m(_.x, _.z, z + 0.2, 'rgb(64,60,57)'),
      m(_.x, _.z, z - 0.1, 'rgb(96,92,86)'));
    for (let o = 0.75; o < z - 0.35; o += 0.92) {
      const $ = Math.max(4, Math.round((o * C) / 1.15)),
        o0 = u() * C;
      ((t.lineWidth = 0.78 * i), (t.lineCap = 'butt'));
      for (let s0 = 0; s0 < $; s0++) {
        if (u() < 0.07) continue;
        const N = 0.8 + u() * 0.22,
          m0 = o0 + (s0 / $) * C;
        ((t.strokeStyle = ko(146 * N, 140 * N, 130 * N)),
          t.beginPath(),
          t.arc(r(_.x), s(_.z), o * i, m0 + 0.035, m0 + C / $ - 0.035),
          t.stroke());
      }
    }
    ((t.lineCap = 'round'),
      L(_.x, _.z, z - 0.05, 0.3, 'rgb(58,54,50)'),
      L(_.x, _.z, z - 0.5, 0.2, `rgba(${j},${H},${I},0.85)`),
      L(_.x, _.z, 1.85, 0.16, `rgba(${j},${H},${I},0.8)`),
      (t.strokeStyle = `rgba(${j},${H},${I},0.5)`),
      (t.lineWidth = 0.1 * i));
    for (let o = 0; o < 8; o++) {
      const $ = (o / 8) * C + Math.PI / 8;
      (t.beginPath(),
        t.moveTo(r(_.x + Math.cos($) * 1.95), s(_.z + Math.sin($) * 1.95)),
        t.lineTo(r(_.x + Math.cos($) * (z - 0.6)), s(_.z + Math.sin($) * (z - 0.6))),
        t.stroke());
    }
    ((t.strokeStyle = `rgba(${j},${H},${I},0.75)`), (t.lineWidth = 0.12 * i), (t.lineCap = 'butt'));
    for (let o = 0; o < 8; o++) {
      const $ = (o / 8) * C,
        o0 = Math.cos($),
        s0 = Math.sin($),
        N = -s0,
        m0 = o0;
      for (let $0 = 0; $0 < 3; $0++) {
        const J0 = z - 1.55 + $0 * 0.27,
          ht =
            ((o >> $0) & 1) === 0
              ? [[-0.42, 0.42]]
              : [
                  [-0.42, -0.08],
                  [0.08, 0.42],
                ];
        for (const [ct, nt] of ht)
          (t.beginPath(),
            t.moveTo(r(_.x + o0 * J0 + N * ct), s(_.z + s0 * J0 + m0 * ct)),
            t.lineTo(r(_.x + o0 * J0 + N * nt), s(_.z + s0 * J0 + m0 * nt)),
            t.stroke());
      }
    }
    ((t.lineCap = 'round'),
      m(_.x, _.z, 1.7, 'rgba(40,36,34,0.55)'),
      Z(_.x, _.z, sa[R].glyph, 2.3, `rgba(${j},${H},${I},0.92)`, 'rgba(20,16,14,0.7)'));
    for (let o = 0; o < 9; o++) {
      const $ = u() * C,
        o0 = 1.9 + u() * (z - 2.4);
      (g0(
        _.x + Math.cos($) * o0,
        _.z + Math.sin($) * o0,
        $ + (u() - 0.5),
        4 + ((u() * 4) | 0),
        0.42,
        'rgba(26,20,18,0.75)',
        1.6 * c,
      ),
        R === 'hoa' &&
          o % 2 === 0 &&
          g0(_.x + Math.cos($) * o0, _.z + Math.sin($) * o0, $, 3, 0.4, 'rgba(255,120,50,0.55)', 0.9 * c));
    }
    for (let o = 0; o < 26; o++) {
      const $ = u() * C,
        o0 = Math.sqrt(u()) * (z + 0.6),
        s0 =
          R === 'moc'
            ? 'rgba(74,104,58,0.35)'
            : R === 'kim'
              ? 'rgba(210,204,180,0.3)'
              : 'rgba(40,30,28,0.35)';
      M(_.x + Math.cos($) * o0, _.z + Math.sin($) * o0, 0.3 + u() * 0.5, 0.2 + u() * 0.3, u() * 3, s0);
    }
  }
  if (!F) {
    for (const _ of Io) dc(t, i, r, s, _, Dt, no);
    for (const [_, R] of yo) Ts(t, r(_), s(R), i);
  }
  for (const _ of Qe) {
    const R = Math.hypot(Te.x - _.x, Te.z - _.z) || 1,
      j = (Te.x - _.x) / R,
      H = (Te.z - _.z) / R,
      [I, z] = _.id === 'book' ? (F ? la(_) : [7.6, -27.6]) : [_.x - j * 1.6, _.z - H * 1.6];
    h(
      I,
      z,
      4.6,
      _.id === 'arms' ? 'rgba(92,84,76,0.6)' : 'rgba(150,132,104,0.5)',
      'rgba(150,132,104,0)',
      0.45,
    );
    for (let o = 0; o < 40; o++) {
      const $ = u() * C,
        o0 = Math.sqrt(u()) * 3.6;
      M(
        I + Math.cos($) * o0,
        z + Math.sin($) * o0,
        0.1 + u() * 0.25,
        0.06 + u() * 0.14,
        u() * 3,
        _.id === 'arms'
          ? u() < 0.6
            ? 'rgba(34,30,28,0.5)'
            : 'rgba(120,110,100,0.4)'
          : u() < 0.5
            ? 'rgba(120,100,76,0.4)'
            : 'rgba(206,210,212,0.35)',
      );
    }
  }
  for (const _ of qo) {
    const { x: R, z: j, r: H } = _;
    if (!F && mo(_) === 'pond') {
      hc(t, r, s, i, R, j, u, Dt);
      continue;
    }
    if (mo(_) === 'pond') {
      h(R, j, H + 1.8, 'rgba(98,94,72,0.55)', 'rgba(98,94,72,0)', 0.5);
      for (let I = 0; I < 9; I++) {
        const z = (I / 9) * C;
        M(R + Math.cos(z) * 0.7, j + Math.sin(z) * 0.5, 3.6, 2.9, z, 'rgba(214,221,228,0.95)');
      }
      for (let I = 0; I < 7; I++) {
        const z = (I / 7) * C + 0.3;
        M(R + Math.cos(z) * 0.5, j + Math.sin(z) * 0.35, 3, 2.35, z * 0.5, 'rgb(150,184,204)');
      }
      (M(R + 0.2, j - 0.1, 2.5, 1.85, 0.4, 'rgba(124,162,186,0.9)'),
        M(R + 0.35, j + 0.15, 1.75, 1.2, 0.5, 'rgba(206,228,238,0.7)'),
        M(R + 0.35, j + 0.15, 1.55, 1.02, 0.5, 'rgb(44,74,88)'),
        M(R + 0.6, j - 0.1, 0.9, 0.5, 0.6, 'rgba(70,108,124,0.8)'));
      for (let I = 0; I < 6; I++) {
        const z = u() * C,
          o = 0.3 + u() * 0.9;
        M(
          R + 0.35 + Math.cos(z) * o,
          j + 0.15 + Math.sin(z) * o * 0.7,
          0.18 + u() * 0.2,
          0.12 + u() * 0.12,
          u() * 3,
          'rgba(214,232,240,0.9)',
        );
      }
      for (let I = 0; I < 10; I++) {
        const z = u() * C,
          o = 1.9 + u() * 1.1;
        g0(
          R + Math.cos(z) * o,
          j + Math.sin(z) * o * 0.8,
          z + 1.4,
          4,
          0.35,
          'rgba(238,246,252,0.75)',
          1.2 * c,
        );
      }
      for (let I = 0; I < 40; I++) {
        const z = u() * C,
          o = 3.2 + u() * 1.6;
        M(
          R + Math.cos(z) * o,
          j + Math.sin(z) * o,
          0.2 + u() * 0.3,
          0.1 + u() * 0.15,
          u() * 3,
          u() < 0.5 ? 'rgba(96,88,58,0.55)' : 'rgba(150,140,92,0.5)',
        );
      }
    } else if (mo(_) === 'nest') {
      h(R, j, H + 1.2, 'rgba(56,42,30,0.88)', 'rgba(56,42,30,0)', 0.62);
      const I = [
        'rgba(150,82,40,0.85)',
        'rgba(176,120,52,0.8)',
        'rgba(110,70,40,0.85)',
        'rgba(128,112,58,0.8)',
        'rgba(84,60,40,0.9)',
      ];
      for (let z = 0; z < 900; z++) {
        const o = u() * C,
          $ = Math.sqrt(u()) * (H + 0.4);
        M(
          R + Math.cos(o) * $,
          j + Math.sin(o) * $,
          0.09 + u() * 0.1,
          0.05 + u() * 0.05,
          u() * 3,
          I[(u() * I.length) | 0],
        );
      }
      for (let z = 0; z < 9; z++) {
        const o = (z / 9) * C + u() * 0.4;
        let $ = R + Math.cos(o) * (H + 1.6),
          o0 = j + Math.sin(o) * (H + 1.6),
          s0 = o + Math.PI;
        for (const [N, m0] of [
          [0.3, 'rgba(46,32,22,0.9)'],
          [0.16, 'rgba(92,66,44,0.9)'],
        ]) {
          let $0 = $,
            J0 = o0,
            j0 = s0;
          ((t.strokeStyle = m0), (t.lineWidth = N * i), t.beginPath(), t.moveTo(r($0), s(J0)));
          const ht = It(77 + z);
          for (let ct = 0; ct < 8; ct++)
            ((j0 += (ht() - 0.5) * 0.7),
              ($0 += Math.cos(j0) * 0.42),
              (J0 += Math.sin(j0) * 0.42),
              t.lineTo(r($0), s(J0)));
          t.stroke();
        }
      }
      for (let z = 0; z < 5; z++) {
        const o = u() * C,
          $ = 0.8 + u() * (H - 2);
        let o0 = R + Math.cos(o) * $,
          s0 = j + Math.sin(o) * $,
          N = u() * C;
        const m0 = [[o0, s0]];
        for (let $0 = 0; $0 < 9; $0++)
          ((N += (u() - 0.3) * 0.7),
            (o0 += Math.cos(N) * 0.32),
            (s0 += Math.sin(N) * 0.32),
            m0.push([o0, s0]));
        for (const [$0, J0, j0] of [
          [0.16, 'rgba(206,196,160,0.8)', null],
          [0.07, 'rgba(130,120,86,0.6)', [2 * c, 3 * c]],
        ]) {
          ((t.strokeStyle = J0),
            (t.lineWidth = $0 * i),
            t.setLineDash(j0 || []),
            t.beginPath(),
            t.moveTo(r(m0[0][0]), s(m0[0][1])));
          for (const [ht, ct] of m0) t.lineTo(r(ht), s(ct));
          t.stroke();
        }
        t.setLineDash([]);
      }
      for (let z = 0; z < 12; z++) {
        const o = u() * C,
          $ = H - 0.5 + u() * 1.6;
        M(
          R + Math.cos(o) * $,
          j + Math.sin(o) * $,
          0.4 + u() * 0.5,
          0.25 + u() * 0.3,
          u() * 3,
          'rgba(70,96,52,0.45)',
        );
      }
    } else if (mo(_) === 'cairn') {
      (h(R, j, H + 2.2, 'rgba(122,112,86,0.6)', 'rgba(122,112,86,0)', 0.6),
        L(R, j, H + 0.95, 1.1, 'rgba(98,88,70,0.5)'),
        m(R, j, H - 0.3, 'rgba(134,126,98,0.45)'));
      const [I, z, o] = Ms.tho;
      (L(R, j, H - 0.7, 0.16, `rgba(${I},${z},${o},0.75)`),
        t.save(),
        t.translate(r(R), s(j)),
        t.rotate(Math.PI / 4),
        (t.strokeStyle = `rgba(${I},${z},${o},0.7)`),
        (t.lineWidth = 0.15 * i));
      for (const $ of [1.6, 2.6]) t.strokeRect(-$ * i, -$ * i, $ * 2 * i, $ * 2 * i);
      (t.restore(), Z(R, j, sa.tho.glyph, 1.7, `rgba(${I},${z},${o},0.85)`, 'rgba(40,30,20,0.55)'));
      for (let $ = 0; $ < 70; $++) {
        const o0 = u() * C,
          s0 = Math.sqrt(u()) * (H + 1);
        M(
          R + Math.cos(o0) * s0,
          j + Math.sin(o0) * s0,
          0.08 + u() * 0.16,
          0.06 + u() * 0.1,
          u() * 3,
          u() < 0.5 ? 'rgba(170,176,120,0.55)' : 'rgba(90,86,70,0.45)',
        );
      }
    } else if (mo(_) === 'marsh') {
      h(R, j, H + 2.4, 'rgba(70,72,50,0.85)', 'rgba(70,72,50,0)', 0.6);
      for (let z = 0; z < 26; z++) {
        const o = u() * C,
          $ = Math.sqrt(u()) * (H + 1);
        M(
          R + Math.cos(o) * $,
          j + Math.sin(o) * $,
          0.5 + u() * 0.8,
          0.3 + u() * 0.5,
          u() * 3,
          u() < 0.5 ? 'rgba(52,54,38,0.45)' : 'rgba(96,98,66,0.4)',
        );
      }
      const I = [
        [0.4, 0.2, 1.7, 1.1, 0.3],
        [-2.2, -1.6, 1.1, 0.75, 1.2],
        [2.3, -1.9, 1, 0.6, 2.2],
        [-1.9, 2.3, 1.2, 0.7, 0.6],
        [2.6, 2.4, 0.8, 0.5, 1.9],
        [-3.6, 0.4, 0.7, 0.45, 0.2],
        [0.6, -3.5, 0.75, 0.45, 2.8],
      ];
      for (const [z, o, $, o0, s0] of I) {
        const N = [[0, 0, 1, 1]];
        for (let m0 = 0; m0 < 3; m0++)
          N.push([(u() - 0.5) * $ * 0.9, (u() - 0.5) * o0 * 0.9, 0.5 + u() * 0.3, 0.5 + u() * 0.3]);
        for (const [m0, $0, J0, j0] of N)
          M(R + z + m0, j + o + $0, $ * J0 + 0.25, o0 * j0 + 0.2, s0, 'rgba(96,112,78,0.6)');
        for (const [m0, $0, J0, j0] of N) M(R + z + m0, j + o + $0, $ * J0, o0 * j0, s0, 'rgb(56,86,72)');
        M(R + z - $ * 0.15, j + o - o0 * 0.2, $ * 0.6, o0 * 0.35, s0, 'rgba(146,192,156,0.42)');
        for (let m0 = 0; m0 < 8; m0++)
          M(
            R + z + (u() - 0.5) * $ * 1.4,
            j + o + (u() - 0.5) * o0 * 1.4,
            0.05 + u() * 0.08,
            0.04 + u() * 0.05,
            0,
            'rgba(168,200,120,0.65)',
          );
      }
      ((t.strokeStyle = 'rgba(120,112,70,0.6)'), (t.lineWidth = 1.2 * c));
      for (let z = 0; z < 160; z++) {
        const o = u() * C,
          $ = 1 + u() * (H + 1.2),
          o0 = r(R + Math.cos(o) * $),
          s0 = s(j + Math.sin(o) * $);
        (t.beginPath(),
          t.moveTo(o0, s0),
          t.lineTo(o0 + (u() - 0.5) * 4 * c, s0 - (3 + u() * 5) * c),
          t.stroke());
      }
    }
  }
}
const ta = 20 / 35,
  oa = -12 / 35;
function dl(t, r, s) {
  const i = t.width,
    c = i / s,
    u = t.getContext('2d'),
    C = Math.atan2(oa, ta),
    m = Math.hypot(ta, oa);
  for (const [h, M, L, g0] of r) {
    const Z = g0 * m * 0.9,
      _ = (L * 1.1 + Z * 0.5) * c,
      R = L * 1.05 * c,
      j = (h + ta * g0 * 0.45) / s + 0.5,
      H = (M + oa * g0 * 0.45) / s + 0.5;
    (u.save(), u.translate(j * i, H * i), u.rotate(C), u.scale(_, R));
    const I = u.createRadialGradient(0, 0, 0, 0, 0, 1),
      z = Math.min(0.72, 0.5 + g0 * 0.05);
    (I.addColorStop(0, `rgba(30,34,52,${z})`),
      I.addColorStop(0.7, `rgba(30,34,52,${z * 0.85})`),
      I.addColorStop(1, 'rgba(30,34,52,0)'),
      (u.fillStyle = I),
      u.beginPath(),
      u.arc(0, 0, 1, 0, 6.283),
      u.fill(),
      u.restore());
  }
}
function ho(t, r, s, i, c = 0.3, u = 2, C = 12, m = 7) {
  const h = t / 2,
    M = r / 2,
    L = Math.max(0, (t - r) / 2),
    g0 = [
      { e0: [-h, M], e1: [h, M], r0: [-L, 0], r1: [L, 0], dir: [1, 0] },
      { e0: [h, -M], e1: [-h, -M], r0: [L, 0], r1: [-L, 0], dir: [-1, 0] },
      { e0: [h, M], e1: [h, -M], r0: [L, 0], r1: [L, 0], dir: [0, -1] },
      { e0: [-h, -M], e1: [-h, M], r0: [-L, 0], r1: [-L, 0], dir: [0, 1] },
    ],
    Z = Math.hypot(M, s),
    _ = ($, o0, s0, N) => {
      let m0 = $t($t($.e0[0], $.e1[0], o0), $t($.r0[0], $.r1[0], o0), s0),
        $0 = $t($t($.e0[1], $.e1[1], o0), $t($.r0[1], $.r1[1], o0), s0);
      const J0 = Math.abs(o0 * 2 - 1),
        j0 = (1 - s0) * (1 - s0),
        ht = i * Math.pow(J0, 3) * j0,
        ct = 0.45 * i * Math.pow(J0, 4) * j0;
      ((m0 += Math.sign(m0) * ct), ($0 += Math.sign($0) * ct));
      let nt = s * (0.28 * s0 + 0.72 * s0 * s0) + ht;
      return (
        N && (nt -= c * (1 - 0.5 * s0)),
        [m0, nt, $0, (m0 * $.dir[0] + $0 * $.dir[1]) / u, (s0 * Z) / u]
      );
    },
    R = [],
    j = [],
    H = ($, o0, s0) => {
      const N = o0[0] - $[0],
        m0 = o0[1] - $[1],
        $0 = o0[2] - $[2],
        J0 = s0[0] - $[0],
        j0 = s0[1] - $[1],
        ht = s0[2] - $[2],
        ct = m0 * ht - $0 * j0,
        nt = $0 * J0 - N * ht,
        Ht = N * j0 - m0 * J0;
      if (!(ct * ct + nt * nt + Ht * Ht < 1e-10))
        for (const rt of [$, o0, s0]) (R.push(rt[0], rt[1], rt[2]), j.push(rt[3], rt[4]));
    };
  for (const $ of g0)
    for (let o0 = 0; o0 < C; o0++)
      for (let s0 = 0; s0 < m; s0++) {
        const N = o0 / C,
          m0 = (o0 + 1) / C,
          $0 = s0 / m,
          J0 = (s0 + 1) / m,
          j0 = _($, N, $0),
          ht = _($, m0, $0),
          ct = _($, m0, J0),
          nt = _($, N, J0);
        (H(j0, ht, ct), H(j0, ct, nt));
        const Ht = _($, N, $0, 1),
          rt = _($, m0, $0, 1),
          n = _($, m0, J0, 1),
          ot = _($, N, J0, 1);
        (H(Ht, n, rt), H(Ht, ot, n), s0 === 0 && (H(j0, Ht, rt), H(j0, rt, ht)));
      }
  const I = new pe();
  (I.setAttribute('position', new Ja(R, 3)), I.setAttribute('uv', new Ja(j, 2)), I.computeVertexNormals());
  const z = g0.map(($) => _($, 1, 0).slice(0, 3)),
    o = g0.map(($) => [0, 0.25, 0.5, 0.75, 1].map((o0) => _($, 1, o0).slice(0, 3)));
  return { geo: I, corners: z, hips: o, H: s, hr: L };
}
function bs(t, r, s) {
  (t.moveTo(-r, 0), t.lineTo(-r, s), t.absarc(0, s, r, Math.PI, 0, !0), t.lineTo(r, 0));
}
function hl(t) {
  const r = [{ g: new N0(0.2, 0.3, 1.7, 6), m: a0([0, 0.85, 0]), c: 5914672 }],
    s = [
      [2, 2.5, 2.25],
      [1.6, 2.2, 3.45],
      [1.12, 1.9, 4.6],
    ],
    i = new St(k.pine),
    c = new St(k.pineDark),
    u = new St(13884386);
  return (
    s.forEach(([C, m, h], M) => {
      const L = h - m / 2;
      r.push({
        g: new V0(C, m, 8, 3),
        m: a0([0, h, 0], [0, M * 0.4 + t, 0]),
        f: (g0, Z, _, R, j, H, I, z) => {
          const o = (Z - L) / m,
            $ = In(I, M, (t * 100) | 0);
          o > 0.6 || (o > 0.3 && $ < 0.45) ? z.copy(u) : z.copy($ < 0.5 ? i : c);
        },
      });
    }),
    bt(r)
  );
}
function vs(t, r, s = 'high') {
  return Ir(t, 'slate', s, r ? 'snow' : 'bare');
}
function pl(t) {
  const r = [];
  let s = 0;
  for (const c of t) ((s += c.attributes.position.count), r.push(s));
  const i = new pe();
  for (const [c, u] of [
    ['position', 3],
    ['normal', 3],
    ['uv', 2],
    ['color', 3],
  ]) {
    const C = new Float32Array(s * u);
    let m = 0;
    for (const h of t) (C.set(h.attributes[c].array, m), (m += h.attributes[c].array.length));
    i.setAttribute(c, new so(C, u));
  }
  for (const c of t) c.dispose();
  return (i.computeBoundingSphere(), i.computeBoundingBox(), { geo: i, ends: r });
}
function ys(t) {
  const r = () => {
      const i = new pe();
      for (const [c, u] of [
        ['position', 3],
        ['normal', 3],
        ['uv', 2],
        ['color', 3],
      ])
        i.setAttribute(c, new so(new Float32Array(0), u));
      return i;
    },
    s = t.map((i) => (i.length ? bt(i) : r()));
  return pl(s);
}
function ie(t, r, s, i, c = 0.35) {
  const u = [];
  for (let C = 0; C < s; C++) {
    const m = (C / s) * Math.PI * 2,
      h = 1 - c + i() * c * 2;
    u.push(new Bt(Math.cos(m) * t * h, Math.sin(m) * r * h));
  }
  return new Fo(new oo(u));
}
function Xe(t, r, s, i, c, u, C, m, h, M = 1841174, L = null) {
  for (let g0 = 0; g0 < c; g0++) {
    i += (h() - 0.5) * 1.1;
    const Z = u * (0.7 + h() * 0.6),
      _ = r + Math.cos(i) * Z,
      R = s + Math.sin(i) * Z,
      j = a0([(r + _) / 2, (s + R) / 2, m], [0, 0, i - Math.PI / 2], [C * (1 - g0 / (c + 1)), Z + C, 1]);
    (L && j.premultiply(L), t.push({ g: Rs, m: j, c: M }), (r = _), (s = R));
  }
}
const Rs = new Gt(1, 1);
function ks(t) {
  return bt(
    t
      ? [
          { g: new N0(0.032, 0.032, 1, 3, 1, !0), m: a0([0, 0, 0.5], [Math.PI / 2, 0, 0]), c: k.woodLight },
          { g: new Gt(0.17, 0.3), m: a0([0, 0.07, 0.86], [0, Math.PI / 2, 0]), c: 15262418 },
        ]
      : [
          { g: z0(0.032, 0.032, 4), m: a0([0, 0, 0.5], [Math.PI / 2, 0, 0]), c: k.woodLight },
          { g: x0(0.02, 0.17, 0.3), m: a0([0, 0.07, 0.86]), c: 15262418 },
          { g: x0(0.17, 0.02, 0.3), m: a0([0.07, 0, 0.86]), c: 11680302 },
        ],
  );
}
function zs({ hw: t, h: r, back: s, front: i, lo: c, seed: u, n: C }) {
  const m = It(u),
    h = [],
    M = c ? new aa(1, 0) : new ke(1, 0),
    L = (i - s) / 2,
    g0 = (i + s) / 2,
    Z = [k.stone, k.stoneDark, k.stoneLight, 9143418, 6117459, 3814449],
    _ = new R0(1, c ? 8 : 12, c ? 3 : 5, 0, Math.PI * 2, 0, Math.PI / 2);
  h.push({
    g: _,
    m: a0([0, -0.05, L], null, [t, r * 0.86, g0]),
    flat: !0,
    f: (H, I, z, o, $, o0, s0, N) => {
      N.setHex(In(s0, 7, u) < 0.5 ? 7235423 : 5722443);
    },
  });
  const R = C || (c ? 16 : 30);
  for (let H = 0; H < R; H++) {
    let I, z;
    do ((I = m() * 2 - 1), (z = m() * 2 - 1));
    while (I * I + z * z > 1);
    const o = Math.sqrt(Math.max(0, 1 - I * I - z * z)) * r * 0.86,
      $ = (0.22 + m() * 0.32) * (1.25 - (0.5 * o) / r) * Math.min(1.3, t / 2.2 + 0.2);
    h.push({
      g: M,
      m: a0(
        [I * t * 1.02, o + $ * 0.15, L + z * g0],
        [m() * 3, m() * 3, m() * 3],
        [$ * (1 + m() * 0.5), $ * (0.7 + m() * 0.4), $ * (1 + m() * 0.4)],
      ),
      flat: !0,
      c: Z[(m() * Z.length) | 0],
    });
  }
  const j = [k.woodDark, 2892832, k.wood, 3811872];
  for (let H = 0; H < (c ? 4 : 6); H++) {
    const I = (m() * 2 - 1) * 0.8,
      z = (m() * 2 - 1) * 0.7,
      o = Math.sqrt(Math.max(0, 1 - I * I - z * z)) * r * 0.8,
      $ = (1.5 + m() * 1.4) * Math.min(1.25, t / 2.2 + 0.25),
      o0 = m() * Math.PI * 2,
      s0 = 0.25 + m() * 0.6;
    h.push({
      g: new Qt(0.2, 0.2, $),
      m: a0([I * t, o, L + z * g0], [s0, o0, m() * 0.3, 'YXZ']),
      c: j[H % j.length],
    });
  }
  for (let H = 0; H < 3; H++) {
    const I = (H - 1) * 0.55 + (m() - 0.5) * 0.2,
      z = 0.25 + m() * 0.45,
      o = Math.sqrt(Math.max(0, 1 - I * I - z * z)) * r * 0.86,
      $ = (0.9 + m() * 0.6) * Math.min(1.3, t / 2),
      o0 = (1.1 + m() * 0.7) * Math.min(1.3, t / 2);
    (h.push({
      g: new Qt($, o0, 0.14),
      m: a0([I * t, o * 0.9 + 0.1, L + z * g0], [-0.9 - m() * 0.4, (m() - 0.5) * 1.2, (m() - 0.5) * 0.8]),
      c: H === 1 ? 4858392 : 6958110,
    }),
      h.push({
        g: new Qt($ * 0.9, 0.12, 0.05),
        m: a0([I * t, o * 0.9 + 0.1, L + z * g0], [-0.9 - m() * 0.4, (m() - 0.5) * 1.2, (m() - 0.5) * 0.8]),
        c: k.iron,
      }));
  }
  return (
    h.push({
      g: new po(1, c ? 8 : 12),
      m: a0([0, 0.025, L + g0 * 0.35], [-Math.PI / 2, 0, 0], [t * 1.45, g0 * 1.15, 1]),
      c: 2827296,
    }),
    h
  );
}
const ul = {
    [Sr]: 'LinearToneMapping',
    [zr]: 'ReinhardToneMapping',
    [kr]: 'CineonToneMapping',
    [yr]: 'ACESFilmicToneMapping',
    [vr]: 'AgXToneMapping',
    [br]: 'NeutralToneMapping',
  },
  ml = `
#include <common>
#include <fog_pars_vertex>
varying vec2 vUv;
void main() {
	vUv = uv;
	vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}`,
  xl = `
uniform sampler2D map;
varying vec2 vUv;
#include <common>
#include <fog_pars_fragment>
void main() {
	gl_FragColor = vec4( texture2D( map, vUv ).rgb, 1.0 );
	#include <fog_fragment>
}`;
class gl {
  constructor(r, s) {
    ((this.renderer = r), (this.world = s), (this.surfaces = []), (this.was = [0, 0, 0, -1, 0]));
    const i = new pe();
    (i.setAttribute('position', new so(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)),
      i.setAttribute('uv', new so(new Float32Array([0, 0, 2, 0, 0, 2]), 2)),
      (this.white = new fr(new Uint8Array([255, 255, 255, 255]), 1, 1)),
      (this.white.needsUpdate = !0),
      (this.bakeMat = null),
      (this.tone = -1),
      (this.quad = new vt(i, null)),
      (this.quad.frustumCulled = !1),
      (this.scene = new dr()),
      this.scene.add(this.quad),
      (this.cam = new hr(-1, 1, 1, -1, 0, 1)),
      (this.k = new Vt()));
  }
  material() {
    const r = this.renderer.toneMapping;
    if (this.bakeMat && this.tone === r) return this.bakeMat;
    this.bakeMat && this.bakeMat.dispose();
    const s = ul[r];
    return (
      (this.tone = r),
      (this.bakeMat = new ea({
        uniforms: { tSrc: { value: null }, uK: { value: new Vt() } },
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
	${s ? `c = ${s}( c );` : ''}
	gl_FragColor = sRGBTransferOETF( vec4( c, 1.0 ) );
}`,
        depthTest: !1,
        depthWrite: !1,
        toneMapped: !1,
      })),
      this.bakeMat
    );
  }
  surface(r, s = 16777215) {
    const i = new ea({
        uniforms: pr.merge([ur.fog, { map: { value: null } }]),
        vertexShader: ml,
        fragmentShader: xl,
        fog: !0,
        toneMapped: !1,
      }),
      c = {
        src: null,
        version: -1,
        color: new St(s),
        rt: null,
        material: i,
        setSource: (u) => {
          u !== c.src && ((c.src = u), (c.version = -1));
        },
      };
    return (c.setSource(r), this.surfaces.push(c), c);
  }
  light() {
    let r = null,
      s = null,
      i = !1;
    for (const u of this.world.children)
      !u.isLight ||
        !u.visible ||
        (u.isDirectionalLight && !r ? (r = u) : u.isHemisphereLight && !s ? (s = u) : (i = !0));
    if (i) return !1;
    const c = this.k.set(0, 0, 0);
    if (r) {
      const u = r.position.x - r.target.position.x,
        C = r.position.y - r.target.position.y,
        m = r.position.z - r.target.position.z,
        h = C / (Math.hypot(u, C, m) || 1),
        M = Lr.image,
        L = M.data[Math.min(M.width - 1, Math.max(0, Math.floor((h * 0.5 + 0.5) * M.width)))] / 255;
      c.set(r.color.r, r.color.g, r.color.b).multiplyScalar(r.intensity * L);
    }
    return (
      s &&
        ((c.x += s.color.r * s.intensity),
        (c.y += s.color.g * s.intensity),
        (c.z += s.color.b * s.intensity)),
      c.multiplyScalar(1 / Math.PI),
      !0
    );
  }
  bake() {
    const r = this.renderer,
      s = this.k,
      i = this.was,
      c =
        Math.abs(s.x - i[0]) > 5e-5 ||
        Math.abs(s.y - i[1]) > 5e-5 ||
        Math.abs(s.z - i[2]) > 5e-5 ||
        r.toneMapping !== i[3] ||
        r.toneMappingExposure !== i[4];
    c && ((i[0] = s.x), (i[1] = s.y), (i[2] = s.z), (i[3] = r.toneMapping), (i[4] = r.toneMappingExposure));
    let u = null,
      C = null,
      m = !1;
    for (const h of this.surfaces) {
      const M = h.src ? h.src.version : 0;
      if (!c && h.rt && M === h.version) continue;
      const L = h.src && h.src.image,
        g0 = L ? L.width : 1,
        Z = L ? L.height : 1;
      if (!h.rt || h.rt.width !== g0 || h.rt.height !== Z) {
        (h.rt && h.rt.dispose(), (h.rt = new mr(g0, Z, { depthBuffer: !1, colorSpace: xr })));
        const _ = h.rt.texture;
        ((_.name = 'world.flatLit'),
          L && ((_.generateMipmaps = !0), (_.minFilter = gr), (_.anisotropy = h.src.anisotropy)),
          (h.material.uniforms.map.value = _));
      }
      (u ||
        ((u = this.material()),
        (C = r.getRenderTarget()),
        (m = r.autoClear),
        (r.autoClear = !0),
        (this.quad.material = u)),
        (u.uniforms.tSrc.value = h.src || this.white),
        u.uniforms.uK.value.set(s.x * h.color.r, s.y * h.color.g, s.z * h.color.b),
        r.setRenderTarget(h.rt),
        r.render(this.scene, this.cam),
        (h.version = M),
        h.src && h.src.dispose());
    }
    u && (r.setRenderTarget(C), (r.autoClear = m));
  }
  dispose() {
    for (const r of this.surfaces) (r.rt && r.rt.dispose(), r.material.dispose());
    (this.bakeMat && this.bakeMat.dispose(), this.white.dispose(), this.quad.geometry.dispose());
  }
}
function Gl(t, r = {}) {
  return Je(wl(t, r));
}
function* wl(t, r = {}) {
  const s = r.chibiPhone || r.chibiSnow,
    i = new eo();
  ((i.name = 'world'), (i.matrixAutoUpdate = !1), t.add(i));
  const c = un == null ? void 0 : un(i, r.cinderPhone),
    u = F ? null : c;
  let C = It(910),
    m = 0;
  const h = () => (m++, C());
  let M = Vn.includes(r.tier) ? r.tier : 'high';
  const L = [],
    g0 = (e, l) => {
      let a = l;
      for (; typeof e.make[a] == 'string';) a = e.make[a];
      return a;
    };
  function* Z(e, l, a = !1) {
    const f = g0(e, l);
    if (e.make[f] && !(f in e.built)) {
      const p = e.make[f](),
        d = p != null && p.next ? yield* p : p;
      ((e.built[f] = d), d && ((d.visible = !1), e.parent.add(d)));
    }
    if (!a) for (const p in e.built) e.built[p] && (e.built[p].visible = p === f);
  }
  function _(e, l) {
    const a = { parent: e, make: l, built: {} };
    return (L.push(a), Je(Z(a, M)), a);
  }
  const R = [],
    j = [],
    H = (e, l, a, f) => j.push([e, l, a, f]),
    I = new Map();
  function z(e, l = Mn) {
    const a = e.geometry;
    let f = null;
    const p = e.children.filter((d) => d.isMesh && d.geometry === a);
    (R.push((d) => {
      d === 'low' && !f && ((f = l(a)), f !== a && I.set(f, () => M === 'low'));
      const b = d === 'low' ? f : a;
      e.geometry = b;
      for (const D of p) D.geometry = b;
    }),
      I.set(a, () => M !== 'low' || f === a));
  }
  const o = new Tn(),
    $ = [],
    o0 = [],
    s0 = [],
    N = (e, l, a) => {
      ($.push({ x: e, z: l, r: a }), s0.push({ x: e, z: l, r: a }));
    },
    m0 = (e, l, a) => s0.push({ x: e, z: l, r: a }),
    $0 = (e, l, a, f) => o0.push({ minX: e, maxX: l, minZ: a, maxZ: f }),
    J0 = [],
    j0 = [],
    ht = [],
    ct = [],
    nt = F ? null : Pc(),
    Ht = he ? new Vt(0, 1.28, 0) : null;
  for (const e of kn) m0(e.x, e.z, e.r + 1.2);
  if ((F && m0(At.x, At.z, At.r), F))
    for (const [e, l, a] of [
      [2.9, 2.9, 3],
      [5.6, 5.6, 3.2],
      [8.6, 8.6, 3.4],
      [5.6, 1.4, 2.4],
      [1.4, 5.6, 2.4],
    ])
      m0(e, l, a);
  for (const e of Qe) {
    const [l, a] = zn(e);
    e.id === 'book' && !F
      ? m0(8.9, -28, 2.4)
      : e.id === 'book'
        ? (m0(...la(e), 2.9), m0(e.x, e.z, 1.6))
        : m0(e.x - l * 1.9, e.z - a * 1.9, 3.6);
  }
  const rt = {
    brick: el(h),
    stone: nl(h),
    plank: ms(h, [124, 84, 52]),
    door: ms(h, [112, 48, 34], 4),
    crate: al(h),
    tent: sl(h, [200, 184, 148]),
    stripe: rl(),
    lattice: cl(),
    roof: ll(),
  };
  if (Dt) {
    for (const e of ['stone', 'door', 'tent', 'stripe', 'roof']) rt[e] = Ct(Dt[e]);
    (rt.stone.repeat.set(0.75, 0.75),
      rt.tent.repeat.set(0.62, 0.68),
      rt.door.repeat.set(0.55, 0.4),
      rt.roof.repeat.set(1.26, 0.87));
  }
  c != null && c.stone && (rt.stone = c.stone);
  const n = {
      vc: dt(16777215, { vertexColors: !0 }),
      brick: dt(F ? 14279920 : 16777215, { map: rt.brick }),
      stone: dt(F ? 14542576 : Dt ? new St(1.42, 1.44, 1.48) : 16777215, { map: rt.stone }),
      plank: dt(F ? 11118766 : 16777215, { map: rt.plank }),
      door: dt(F ? 12894142 : 16777215, { map: rt.door }),
      crate: dt(F ? 11579058 : 16777215, { map: rt.crate }),
      tent: dt(F ? 13026240 : 16777215, { map: rt.tent }),
      stripe: dt(F ? 9343126 : 16777215, { map: rt.stripe }),
      lattice: dt(F ? 12894400 : 16777215, { map: rt.lattice }),
      roof: dt(F ? 8956062 : 16777215, { map: rt.roof }),
      plain: dt(16777215),
      dark: new To({ color: 920330 }),
    },
    ot = new To({ color: F ? new St(2.3, 1.35, 0.55) : new St(3.4, 1.04, 0.19) });
  c && ot.color.setRGB(4.8, 1.55, 0.26);
  const Yt = Ar(o, n.vc, It);
  Er(rt.brick, Dt == null ? void 0 : Dt.stone);
  const _e = [];
  function to(e, l, a, f, p, d = !1) {
    _e.push({ x: e, y: l, z: a, radius: f, power: p, gate: d });
  }
  function zo(e, l, a, f, p) {
    const d = a0(l, [0, a, 0]).premultiply(e),
      b = (x, g, y, G, Q, n0) =>
        o.add(x0(G, Q, n0), n.vc, { parent: d, pos: [x, g, y], color: k.woodDark, outline: !1, cast: !1 });
    (b(0, 0, 0, f + 0.16, p + 0.16, 0.14),
      o.add(new Gt(f, p), ot, { parent: d, pos: [0, 0, 0.08], outline: !1, cast: !1 }));
    for (const x of [-1, 1]) b((x * f) / 6, 0, 0.102, 0.045, p, 0.04);
    b(0, 0, 0.102, f, 0.048, 0.04);
    const D = new Vt(0, 0, 0.2).applyMatrix4(d);
    to(D.x, D.y, D.z, 2.2, 0.63);
  }
  yield;
  const No = typeof navigator < 'u' && navigator.deviceMemory && navigator.deviceMemory <= 2 ? 1024 : 2048,
    ue = Math.max(2048, Math.min(4096, +r.groundPx || 2048)),
    Fe = { low: No, full: 2048, fine: ue },
    X = m,
    q = {},
    d0 = (e) => (e === 'low' ? 'low' : e === 'high' && ue > 2048 ? 'fine' : 'full'),
    M0 = ue >= 4096 && M === 'high' ? 1536 : M === 'low' ? 768 : 1024,
    f0 = Et(M0, M0);
  (c != null && c.paintCourt ? c.paintCourt(f0, lo) : F && yc(f0, lo, Dt),
    (q[d0(M)] = yield* ws(h, le, Fe[d0(M)], f0)));
  let y0 = !1;
  function t0(e) {
    return Je(S0(e));
  }
  function* S0(e) {
    const l = d0(e);
    let a = q[l];
    if (!a) {
      const f = q.fine || q.full;
      if (l === 'low' && f) {
        const p = Et(No, No);
        (p.getContext('2d').drawImage(f.image, 0, 0, No, No), (a = Ct(p, !1)), (a.anisotropy = 4));
      } else {
        const p = It(910);
        for (let d = 0; d < X; d++) p();
        a = yield* ws(p, le, Fe[l], F ? f0 : null);
      }
      q[l] = a;
    }
    return (l === 'low' && !y0 && I0 && (dl(a.image, j, le), (a.needsUpdate = !0), (y0 = !0)), a);
  }
  let I0 = !1;
  const T0 = new vt(F ? _r(jn, le, Zt) : new Gt(le, le), dt(16777215, { map: q[d0(M)] }));
  if (
    (F || (T0.material.defines.FIN_PAVING = 1),
    r.cinderPhone && F && ((T0.material.defines.WINTER_PLAIN = 1), (Pn(n.vc).defines.WINTER_PLAIN = 1)),
    s)
  ) {
    F && (T0.material.defines.WINTER_PLAIN = 1);
    const e = Pn(n.vc);
    e.defines.WINTER_PLAIN = e.defines.WINTER_INK = 1;
  }
  if (
    (F || (T0.rotation.x = -Math.PI / 2),
    (T0.receiveShadow = !0),
    (T0.name = 'ground'),
    (T0.renderOrder = 0.5),
    i.add(T0),
    f0)
  ) {
    const e = F ? 7.55 : 7.39,
      l = Ct(f0, !1);
    (l.repeat.setScalar((2 * e) / lo), l.offset.setScalar(0.5 - e / lo));
    const a = new vt(
      new po(e, 128),
      dt(16777215, { map: l, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    );
    ((a.name = F ? 'crane-terrace' : 'pass-compass'),
      (a.material.defines.FIN_PAVING = 1),
      (a.rotation.x = -Math.PI / 2),
      a.position.set(Pt[0], 0.002, Pt[1]),
      (a.renderOrder = 0.45),
      (a.receiveShadow = !0),
      i.add(a));
  }
  const k0 = new vt(new Gt(700, 700), dt(12897232));
  ((k0.material.defines.FIN_PAVING = 1),
    (k0.renderOrder = 0.6),
    (k0.rotation.x = -Math.PI / 2),
    (k0.position.y = F ? -3 : -0.25),
    i.add(k0));
  const C0 = T0.material,
    _0 = k0.material,
    W0 = r.renderer && !c ? new gl(r.renderer, t) : null,
    H0 = W0 && W0.surface(null),
    ut = W0 && W0.surface(null, _0.color);
  let Y0 = !!r.direct,
    pt = !1;
  function kt() {
    ((pt = !!W0 && Y0 && M === 'low' && W0.light()),
      pt
        ? (H0.setSource(t0('low')), (T0.material = H0.material), (k0.material = ut.material), W0.bake())
        : ((T0.material = C0), (k0.material = _0), (C0.map = t0(M))));
  }
  yield;
  const ro = 5.88,
    go = 4,
    fo = [];
  if (!F) {
    for (const [e, l] of [
      [-84, -7.5],
      [7.5, 84],
    ]) {
      const a = l - e,
        f = (e + l) / 2;
      (o.add(x0(a, ro, go, 3), n.brick, { pos: [f, ro / 2, Mt], outline: G0 }),
        o.add(x0(a, 1, go + 0.5, 3), n.stone, { pos: [f, 0.5, Mt] }),
        o.add(x0(a, 0.12, go - 0.2, 2), n.stone, { pos: [f, 5.94, Mt], outline: !1 }),
        o.add(x0(a, 0.55, 0.4, 3), n.brick, { pos: [f, 6.27, Mt - 1.8] }),
        o.add(x0(a, 0.7, 0.36, 3), n.brick, { pos: [f, 6.35, Mt + 1.82] }),
        o.add(x0(a, 0.12, 0.5, 2), n.vc, { pos: [f, 6.76, Mt + 1.82], color: k.snow, outline: !1 }));
      for (let p = e + 0.9; p < l; p += 1.8)
        Math.abs(Math.abs(p) - 40) < 4.2 ||
          wt.some((d) => d.id !== 'main' && Math.abs(p - d.x) < 4.7) ||
          fo.push({ p: [p, 6.95, Mt - 1.8], s: [0.95, 0.85, 0.42] });
    }
    $0(-84, 84, Mt - 2.25, Mt + 2.25);
    for (const e of [-40, 40]) {
      (o.add(x0(7.4, 8.6, 7.4, 3), n.brick, { pos: [e, 4.3, Mt], outline: G0 }),
        o.add(x0(8, 1.1, 8, 3), n.stone, { pos: [e, 0.55, Mt] }),
        o.add(x0(7.9, 0.35, 7.9, 3), n.stone, { pos: [e, 8.6, Mt] }),
        o.add(x0(0.35, 1.1, 0.1), n.dark, { pos: [e - 1.6, 5.4, Mt + 3.71], outline: !1 }),
        o.add(x0(0.35, 1.1, 0.1), n.dark, { pos: [e + 1.6, 5.4, Mt + 3.71], outline: !1 }));
      for (let a = 0; a < 5; a++) {
        const f = -3.2 + a * 1.6;
        (fo.push(
          { p: [e + f, 9.2, Mt + 3.6], s: [0.8, 0.85, 0.42] },
          { p: [e + f, 9.2, Mt - 3.6], s: [0.8, 0.85, 0.42] },
        ),
          a > 0 &&
            a < 4 &&
            fo.push(
              { p: [e + 3.6, 9.2, Mt + f], s: [0.42, 0.85, 0.8] },
              { p: [e - 3.6, 9.2, Mt + f], s: [0.42, 0.85, 0.8] },
            ));
      }
      for (const [a, f] of [
        [-1.6, -1.6],
        [1.6, -1.6],
        [-1.6, 1.6],
        [1.6, 1.6],
      ])
        o.add(z0(0.13, 0.15, 6), n.vc, { pos: [e + a, 9.85, Mt + f], scale: [1, 2.1, 1], color: k.red });
      const l = ho(5.2, 5.2, 1.6, 0.55, 0.22, 1.6);
      o.add(l.geo, n.roof, {
        pos: [e, 10.9, Mt],
        outline: G0,
        lo: () => ho(5.2, 5.2, 1.6, 0.55, 0.22, 1.6, 6, 3).geo,
      });
      for (const a of l.corners)
        o.add(new V0(0.09, 0.4, 5), n.vc, {
          pos: [e + a[0], 10.9 + a[1] + 0.12, Mt + a[2]],
          rot: [Math.sign(a[2]) * 0.6, 0, -Math.sign(a[0]) * 0.6],
          color: k.gold,
        });
      (o.add(new R0(0.22, 8, 6), n.vc, { pos: [e, 12.6, Mt], color: k.gold }),
        $0(e - 4, e + 4, Mt - 4, Mt + 4));
    }
  }
  yield;
  const et = Mt,
    at = et + 3.5,
    Nt = 9.03,
    Jt = [],
    Oe = [],
    Ko = 17;
  if (!F) {
    {
      const e = x0(16, 9, 7, 4),
        l = e.groups[4],
        a = Array.from(e.index.array);
      (e.setIndex(a.filter((b, D) => D < l.start || D >= l.start + l.count)),
        o.add(e, n.stone, { pos: [0, 4.5, et], outline: G0 }));
      const f = new oo([new Bt(-8, 0), new Bt(8, 0), new Bt(8, 9), new Bt(-8, 9)]),
        p = new Xa();
      (p.moveTo(-2.5, 0),
        p.lineTo(-2.5, 3.5),
        p.absarc(0, 3.5, 2.5, Math.PI, 0, !0),
        p.lineTo(2.5, 0),
        p.lineTo(-2.5, 0),
        f.holes.push(p));
      const d = new Fo(f, 20);
      (Mo(d, 0.25), o.add(d, n.stone, { pos: [0, 0, et + 3.5], outline: !1 }));
    }
    for (const e of [-1, 1])
      (o.add(x0(5.8, 1, 7.6, 4), n.stone, { pos: [e * 5.4, 0.5, et] }),
        Yt.wall(e * 5.68, 1, at + 0.12, 5),
        Yt.wall(e * 5.68, 0.13, at + 0.55, 5));
    (Yt.wall(0, 9.07, at + 0.17, 16.7),
      o.add(x0(16.7, 0.36, 7.7, 4), n.vc, { pos: [0, 8.85, et], color: k.stoneDark }),
      $0(-8.3, 8.3, et - 3.8, Math.min(et + 3.8, Wo.minZ - Le - 0.05)));
    for (let e = 0; e < 10; e++) {
      const l = -7.2 + e * 1.6;
      fo.push(
        { p: [l, Nt + 0.45, at - 0.25], s: [0.85, 0.9, 0.4] },
        { p: [l, Nt + 0.45, et - 3.25], s: [0.85, 0.9, 0.4] },
      );
    }
    {
      const e = new oo();
      (e.moveTo(-3.2, 0),
        e.lineTo(-3.2, 3.5),
        e.absarc(0, 3.5, 3.2, Math.PI, 0, !0),
        e.lineTo(3.2, 0),
        e.lineTo(2.5, 0),
        e.lineTo(2.5, 3.5),
        e.absarc(0, 3.5, 2.5, 0, Math.PI, !1),
        e.lineTo(-2.5, 0),
        e.lineTo(-3.2, 0));
      const l = new Ne(e, { depth: 0.6, bevelEnabled: !1, curveSegments: 20 });
      (Mo(l, 0.25), o.add(l, n.stone, { pos: [0, 0, at], outline: G0 }));
      for (let a = 0; a <= 14; a++) {
        const f = (a * Math.PI) / 14;
        o.add(x0(0.69, 0.046, 0.025), n.vc, {
          pos: [2.85 * Math.cos(f), 3.5 + 2.85 * Math.sin(f), at + 0.61],
          rot: [0, 0, f],
          color: k.stoneDark,
          outline: !1,
          cast: !1,
        });
      }
      for (const a of [-2.85, 2.85])
        for (const f of [0.88, 1.75, 2.62])
          o.add(x0(0.69, 0.052, 0.025), n.vc, {
            pos: [a, f, at + 0.61],
            color: k.stoneDark,
            outline: !1,
            cast: !1,
          });
      if (
        (o.add(x0(0.8, 1, 0.75), n.vc, { pos: [0, 6.45, at + 0.36], color: k.stoneLight }),
        o.add(x0(7, 0.3, 1.2), n.vc, { pos: [0, 0.15, at + 0.6], color: k.stoneDark, outline: !1 }),
        !F)
      ) {
        for (let a = -4; a <= 4; a++)
          o.add(x0(0.75, 0.17, 1.04), n.vc, {
            pos: [a * 0.77, 0.301, at + 0.64],
            color: a % 2 ? 9474462 : 8881817,
            outline: !1,
          });
        for (const a of [-1, 1])
          for (let f = 0; f < 8; f++) {
            const p = (3.63 + 0.4 * f) * a,
              d = at + 0.22 + 0.46 * Math.cos(2 * f) ** 2;
            o.add(x0(0.32 + 0.21 * Math.sin(f) ** 2, 0.21 + (f % 3) * 0.095, 0.42), n.vc, {
              pos: [p, 0.14, d],
              rot: [0.12 * f, 0.35 * f, 0.14],
              color: f % 2 ? 7827830 : 10062990,
              outline: !1,
            });
          }
      }
    }
    {
      const e = new oo();
      (e.moveTo(-2.5, 0),
        e.lineTo(-0.03, 0),
        e.lineTo(-0.03, 5.98),
        e.absarc(0, 3.5, 2.5, Math.PI / 2 + 0.012, Math.PI, !1),
        e.lineTo(-2.5, 0));
      const l = new oo();
      (l.moveTo(0.03, 0),
        l.lineTo(2.5, 0),
        l.lineTo(2.5, 3.5),
        l.absarc(0, 3.5, 2.5, 0, Math.PI / 2 - 0.012, !1),
        l.lineTo(0.03, 0));
      {
        for (const x of [-1, 1])
          o.add(new Gt(3.2, 3.5), n.vc, {
            pos: [x * 2.5, 1.75, at - 3.2 / 2],
            rot: [0, (-x * Math.PI) / 2, 0],
            color: 5920078,
            outline: !1,
            cast: !1,
          });
        const d = new N0(2.5, 2.5, 3.2, 16, 1, !0, -Math.PI / 2, Math.PI).toNonIndexed();
        fs(d);
        const b = d.attributes.normal.array;
        for (let x = 0; x < b.length; x++) b[x] = -b[x];
        (o.add(d, n.vc, {
          pos: [0, 3.5, at - 3.2 / 2],
          rot: [-Math.PI / 2, 0, 0],
          color: 4867648,
          outline: !1,
          cast: !1,
        }),
          o.add(new Gt(5, 3.2), n.vc, {
            pos: [0, 0.02, at - 3.2 / 2],
            rot: [-Math.PI / 2, 0, 0],
            color: 5130563,
            outline: !1,
            cast: !1,
          }));
        const D = new oo();
        (bs(D, 2.5, 3.5), o.add(new Fo(D, 16), n.dark, { pos: [0, 0, at - 3.2], outline: !1, cast: !1 }));
      }
      const a = new R0(0.085, 6, 4);
      [e, l].forEach((f, p) => {
        const d = p === 0 ? -1 : 1,
          b = d * 2.5,
          D = at + 0.175,
          x = new Ne(f, { depth: 0.25, bevelEnabled: !1, curveSegments: 16 });
        (Mo(x, 0.45), x.translate(-b, 0, -0.125));
        const g = new eo();
        ((g.name = p === 0 ? 'gateLeafL' : 'gateLeafR'), g.position.set(b, 0, D));
        const y = Ho(x, n.door, {});
        g.add(y);
        const G = [];
        for (const A0 of [0.7, 1.5, 2.3, 3.1, 3.9, 4.7, 5.4])
          for (const Y of [0.42, 0.98, 1.54, 2.1]) {
            const E = A0 - 3.5;
            (E > 0 && Y * Y + E * E > 2.15 * 2.15) ||
              G.push({ g: a, m: a0([d * Y - b, A0, 0.145]), c: A0 < 1.6 ? 8744006 : 13014864 });
          }
        for (const A0 of [1.1, 3.3])
          G.push({ g: x0(2.3, 0.2, 0.06), m: a0([d * 1.3 - b, A0, 0.135]), c: k.iron });
        const Q = new Lt(0.2, 0.045, 6, 12);
        (ts(G, a0, d * 0.42 - b, 2.83, 1), G.push({ g: Q, m: a0([d * 0.42 - b, 2.57, 0.28]), c: 14988641 }));
        const n0 = new vt(bt(G), n.vc);
        z(n0, () => bt(G.map((A0) => (A0.g === a ? { ...A0, g: new R0(0.085, 4, 2) } : A0))));
        const h0 = new vt(bt([{ g: Q, m: a0([d * 0.42 - b, 2.57, 0.28]) }]), Ft);
        ((h0.userData.isOutline = !0), n0.add(h0));
        const B0 = u == null ? void 0 : u.door(g, f, b);
        (B0 || g.add(n0),
          i.add(g),
          Jt.push({ grp: g, sx: d, hingeX: b, zc: D, shape: f, plank: y, guardian: B0 }));
      });
    }
    {
      o.add(x0(4.7, 1.75, 0.18), n.vc, { pos: [0, 7.7, at + 0.1], color: k.gold, outline: G0 });
      const e = Ue(512, 180, '#1f2e58', '#d8ae4a', '#ecc764', '臨渝關', `bold 118px ${Ro}`, {
        bw: 10,
        inner: 'rgba(216,174,74,0.6)',
        dy: 6,
      });
      o.add(new Gt(4.3, 1.5), dt(16777215, { map: e }), { pos: [0, 7.7, at + 0.2], outline: !1, cast: !1 });
    }
    {
      const e = gs(),
        l = new To({ map: e, color: new St(3.2, 0.68, 0.095) });
      for (const a of [-1, 1]) {
        const f = a * 4.5;
        o.add(x0(0.22, 0.22, 1.25), n.vc, { pos: [f, 6.55, at + 0.6], color: k.woodDark });
        const p = new eo();
        p.position.set(f, 6.5, at + 1.1);
        const d = Ho(new R0(0.62, 16, 12), l, { pos: [0, -1.35, 0], scale: [1, 1.12, 1], cast: !1 });
        (p.add(d),
          p.add(Ho(new N0(0.34, 0.38, 0.16, 12), dt(k.goldDark), { pos: [0, -0.62, 0], cast: !1 })),
          p.add(Ho(new N0(0.38, 0.34, 0.16, 12), dt(k.goldDark), { pos: [0, -2.08, 0], cast: !1 })),
          p.add(Ho(new N0(0.02, 0.02, 0.6, 4), dt(k.iron), { pos: [0, -0.28, 0], outline: !1, cast: !1 })),
          p.add(
            Ho(new V0(0.12, 0.55, 6), dt(k.red), {
              pos: [0, -2.4, 0],
              rot: [Math.PI, 0, 0],
              outline: !1,
              cast: !1,
            }),
          ),
          i.add(p));
        const b = p.children.slice();
        let D = null,
          x = [];
        R.push((G) => {
          const Q = G !== 'high';
          if (Q && !D) {
            const n0 = new vt(new R0(0.62, 10, 7), l);
            (n0.position.set(0, -1.35, 0), n0.scale.set(1, 1.12, 1));
            const h0 = new vt(
              bt([
                { g: new N0(0.34, 0.38, 0.16, 8), m: a0([0, -0.62, 0]), c: k.goldDark },
                { g: new N0(0.38, 0.34, 0.16, 8), m: a0([0, -2.08, 0]), c: k.goldDark },
                { g: new N0(0.02, 0.02, 0.6, 3, 1, !0), m: a0([0, -0.28, 0]), c: k.iron },
                { g: new V0(0.12, 0.55, 5), m: a0([0, -2.4, 0], [Math.PI, 0, 0]), c: k.red },
              ]),
              n.vc,
            );
            D = [n0, h0];
            for (const B0 of D) {
              B0.castShadow = !1;
              const A0 = new vt(B0.geometry, Ft);
              ((A0.userData.isOutline = !0),
                B0.add(A0),
                x.push(A0),
                p.add(B0),
                I.set(B0.geometry, () => M !== 'high'));
            }
          }
          for (const n0 of b) n0.visible = !Q;
          if (D) for (const n0 of D) n0.visible = Q;
          for (const n0 of x) n0.visible = G === 'mid';
        });
        for (const G of b) G.traverse((Q) => I.set(Q.geometry, () => M === 'high'));
        (ht.push({ o: p, ph: a * 1.7 }), to(f, 5.15, at + 1.1, 4.25, 0.94, !0));
        const g = new Xn(16750926, Ko, 16, 2);
        (g.position.set(f, 4.9, at + 1.9), i.add(g));
        const y = { light: g, base: Ko, ph: a * 3, amt: 0.06 };
        (J0.push(y), Oe.push({ grp: p, fl: y }));
      }
    }
    {
      const e = Nt;
      o.add(x0(13.2, 0.5, 5.4, 3), n.stone, { pos: [0, e + 0.25, et], outline: G0 });
      const l = e + 0.5,
        a = 3;
      for (const G of [-5.7, -3.42, -1.14, 1.14, 3.42, 5.7])
        for (const Q of [-2.2, 2.2])
          o.add(z0(0.2, 0.24, 8), n.vc, { pos: [G, l + a / 2, et + Q], scale: [1, a, 1], color: k.red });
      for (const G of [-0.75, 0.75])
        for (const Q of [-5.7, 5.7])
          o.add(z0(0.2, 0.24, 8), n.vc, { pos: [Q, l + a / 2, et + G], scale: [1, a, 1], color: k.red });
      o.add(x0(11.2, a, 4), n.vc, { pos: [0, l + a / 2, et], color: k.cream, outline: G0 });
      for (const G of [-4.56, -2.28, 2.28, 4.56])
        o.add(new Gt(1.75, 1.6), n.lattice, { pos: [G, l + 1.65, et + 2.02], outline: !1 });
      (o.add(new Gt(1.8, 2.5), n.lattice, { pos: [0, l + 1.25, et + 2.02], outline: !1 }),
        o.add(x0(12, 0.36, 4.75), n.vc, { pos: [0, l + a - 0.1, et], color: k.red }),
        o.add(x0(12.6, 0.42, 5.3), n.vc, { pos: [0, l + a + 0.3, et], color: k.bracket }),
        o.add(x0(12.7, 0.08, 5.4), n.vc, { pos: [0, l + a + 0.1, et], color: k.gold, outline: !1 }));
      const f = l + a + 0.5,
        p = ho(15.4, 8, 2.3, 0.95, 0.32);
      o.add(p.geo, n.roof, {
        pos: [0, f, et],
        outline: G0,
        lo: () => ho(15.4, 8, 2.3, 0.95, 0.32, 2, 8, 4).geo,
      });
      const d = f + 0.2,
        b = 3.1;
      o.add(x0(8.6, b, 3.4), n.vc, { pos: [0, d + b / 2, et], color: k.cream, outline: G0 });
      for (const G of [-4.35, -1.45, 1.45, 4.35])
        for (const Q of [-1.75, 1.75])
          o.add(z0(0.17, 0.2, 8), n.vc, {
            pos: [G, d + b / 2 + 0.25, et + Q],
            scale: [1, b - 0.5, 1],
            color: k.red,
          });
      for (const G of [-2.9, 0, 2.9])
        o.add(new Gt(1.9, 1.35), n.lattice, { pos: [G, d + 1.9, et + 1.72], outline: !1 });
      (o.add(x0(9.2, 0.32, 3.85), n.vc, { pos: [0, d + b - 0.05, et], color: k.red }),
        o.add(x0(9.8, 0.4, 4.4), n.vc, { pos: [0, d + b + 0.3, et], color: k.bracket }));
      const D = d + b + 0.5,
        x = ho(12.6, 6.8, 3, 1.05, 0.32);
      o.add(x.geo, n.roof, {
        pos: [0, D, et],
        outline: G0,
        lo: () => ho(12.6, 6.8, 3, 1.05, 0.32, 2, 8, 4).geo,
      });
      for (const [G, Q] of [
        [p, f],
        [x, D],
      ]) {
        for (const n0 of G.corners) {
          const h0 = Math.sign(n0[0]),
            B0 = Math.sign(n0[2]);
          (Do.set(h0 * 0.8, 1, B0 * 0.8).normalize(), Jo.setFromUnitVectors(qe, Do));
          const A0 = new Pe().compose(
            new Vt(n0[0] + h0 * 0.15, Q + n0[1] + 0.2, et + n0[2] + B0 * 0.15),
            Jo,
            new Vt(1, 1, 1),
          );
          o.add(new V0(0.13, 0.75, 6), n.vc, { matrix: A0, color: k.gold });
        }
        for (const n0 of G.hips)
          for (let h0 = 0; h0 < n0.length - 1; h0++) {
            const B0 = [n0[h0][0], Q + n0[h0][1] + 0.1, et + n0[h0][2]],
              A0 = [n0[h0 + 1][0], Q + n0[h0 + 1][1] + 0.1, et + n0[h0 + 1][2]];
            o.add(z0(0.12, 0.12, 6), n.vc, { matrix: X0(B0, A0), color: k.tealDark });
          }
      }
      o.add(x0(p.hr * 2 + 0.4, 0.4, 0.4), n.vc, { pos: [0, f + p.H + 0.1, et], color: k.tealDark });
      const g = D + x.H;
      (o.add(x0(x.hr * 2 + 0.6, 0.55, 0.45), n.vc, {
        pos: [0, g + 0.15, et],
        color: k.tealDark,
        outline: G0,
      }),
        o.add(x0(x.hr * 2 + 0.6, 0.08, 0.5), n.vc, { pos: [0, g + 0.44, et], color: k.gold, outline: !1 }));
      for (const G of [-1, 1]) {
        const Q = G * (x.hr + 0.25);
        (o.add(new Lt(0.42, 0.14, 6, 10, Math.PI * 1.25), n.vc, {
          pos: [Q, g + 0.75, et],
          rot: [0, 0, G > 0 ? -0.2 : Math.PI * 0.95],
          color: k.gold,
          outline: G0,
        }),
          o.add(x0(0.4, 0.6, 0.5), n.vc, { pos: [Q, g + 0.45, et], color: k.tealDark }));
      }
      (o.add(new R0(0.32, 10, 8), n.vc, { pos: [0, g + 0.75, et], color: k.gold, outline: G0 }),
        o.add(new V0(0.16, 0.5, 6), n.vc, { pos: [0, g + 1.2, et], color: k.gold }));
      const y = Ue(256, 96, '#1f2e58', '#d8ae4a', '#ecc764', '鎮北樓', `bold 60px ${Ro}`, { bw: 8, dy: 3 });
      (o.add(x0(2.4, 0.95, 0.12), n.vc, { pos: [0, d + 2.65, et + 1.76], color: k.gold }),
        o.add(new Gt(2.2, 0.8), dt(16777215, { map: y }), {
          pos: [0, d + 2.65, et + 1.83],
          outline: !1,
          cast: !1,
        }));
    }
    {
      const e = Kt('#b3262a', '#e0b048', '#f0c860', '關', !0),
        l = Kt('#b3262a', '#e0b048', '#f0c860', '關', !1);
      for (const a of [-1, 1]) {
        const f = a * 10.7,
          p = -35.15;
        (o.add(x0(0.9, 0.6, 0.9, 2), n.stone, { pos: [f, 0.3, p] }),
          o.add(z0(0.13, 0.16, 8), n.vc, { pos: [f, 6.4, p], scale: [1, 12.2, 1], color: k.woodDark }),
          o.add(new V0(0.2, 0.7, 6), n.vc, { pos: [f, 12.85, p], color: k.gold }),
          o.add(new R0(0.2, 8, 6), n.vc, { pos: [f, 12.45, p], color: k.gold }),
          o.add(z0(0.06, 0.06, 6), n.vc, {
            matrix: X0([f, 11.8, p], [f + a * 2.5, 11.8, p]),
            color: k.woodDark,
          }));
        const d = Co(
          a > 0 ? e : l,
          2.2,
          5,
          a,
          [f + a * 0.12, 11.75, p],
          a * 2.1,
          u == null ? void 0 : u.banner(),
        );
        (ct.push(d), N(f, p, 0.45));
      }
    }
  }
  function Ma(e, l, a, f, p) {
    const d = new Gt(e, l, f, p);
    return (
      d.translate((a * e) / 2, -l / 2, 0),
      (d.boundingSphere = new Va(new Vt((a * e) / 2, -l / 2, 0), Math.hypot(e, l) / 2 + 0.6)),
      { geo: d, base: Float32Array.from(d.attributes.position.array), nx: f, ny: p }
    );
  }
  function Co(e, l, a, f, p, d, b) {
    const D = Ma(l, a, f, 10, 18);
    r.cinderPhone && b && (b = b.clone());
    const x = Ho(D.geo, b || dt(16777215, { map: e, side: ja, alphaTest: 0.5 }), { outline: !1, pos: p });
    i.add(x);
    const g = {
      geo: D.geo,
      base: D.base,
      nx: D.nx,
      ny: D.ny,
      W: l,
      H: a,
      seed: d,
      mesh: x,
      sign: f,
      x: p[0],
      z: p[2],
      cloth: { high: D },
    };
    return (
      I.set(D.geo, () => g.geo === D.geo),
      ((s && !b) || r.cinderPhone) && ((g.wave = Tr(g)), g.wave(0, 0)),
      j0.push(g),
      x
    );
  }
  const ba = { high: [10, 18], mid: [6, 12], low: [4, 8] };
  (R.push((e) => {
    for (const l of j0) {
      let a = l.cloth[e];
      (a ||
        ((a = l.cloth[e] = Ma(l.W, l.H, l.sign, ba[e][0], ba[e][1])), I.set(a.geo, () => l.geo === a.geo)),
        (l.geo = a.geo),
        (l.base = a.base),
        (l.nx = a.nx),
        (l.ny = a.ny),
        (l.mesh.geometry = a.geo),
        (l.waved = !1));
    }
  }),
    yield);
  const $s = new ye(
      [
        [0, 0],
        [0.5, 0.12],
        [0.6, 0.38],
        [0.48, 0.75],
        [0.24, 1.15],
        [0, 1.5],
      ].map(([e, l]) => new Bt(e, l)),
      7,
    ),
    va = (e) => new To({ color: e, transparent: !0, blending: Ha, depthWrite: !1 }),
    Re = {
      outer: va(new St(0.75, 0.2, 0.03)),
      mid: va(new St(1, 0.42, 0.06)),
      core: new To({ color: new St(2.4, 1.45, 0.45) }),
    };
  if (nt) for (const e of Object.values(Re)) Tc(e, nt);
  const te = [[], [], []];
  function me(e, l, a, f, p, d, b, D = null, x = null, g = null) {
    const y = { x: l, y: a, z: f, sx: p, ph: d, spin: b, grp: D, flare: x, tint: g };
    return (te[e].push(y), y);
  }
  function Zo(e, l, a, f, p = null, d = null, b = h) {
    [
      [1, 0],
      [0.72, 1],
      [0.42, 2],
    ].forEach(([D, x]) => me(x, e, l, a, D * f, b() * 10, 0.6 + b(), p, null, d ? d[x] : null));
  }
  const ya = {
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
  function $e(e, l, a, f = 0, p = 0) {
    const d = a0([e, l, a], [p, f, 0]);
    for (let b = 0; b < 9; b++) {
      const D = (b / 9) * Math.PI * 2,
        x = b === 0 ? 0 : 0.09,
        g = Math.cos(D) * x,
        y = Math.sin(D) * x;
      (o.add(z0(0.026, 0.026, 3), n.vc, {
        parent: d,
        matrix: X0([g * 1.6, 0, y * 1.6], [g * 2.8, 1.15, y * 2.8]),
        color: k.woodLight,
        outline: !1,
        cast: !1,
        min: 'mid',
      }),
        o.add(x0(0.12, 0.22, 0.02), n.vc, {
          parent: d,
          pos: [g * 2.8, 1.08, y * 2.8],
          rot: [0, D, 0],
          color: b % 3 ? 15130832 : k.red,
          outline: !1,
          cast: !1,
          min: 'mid',
        }));
    }
    o.add(z0(0.13, 0.13, 8), n.vc, {
      parent: d,
      pos: [0, 0.45, 0],
      scale: [1, 0.12, 1],
      color: 7230006,
      outline: !1,
      cast: !1,
      min: 'mid',
    });
  }
  const Gs = F ? null : Ws();
  function Ws() {
    const e = at;
    for (const e0 of [-1, 1]) {
      const w0 = e0 * 7.15,
        l0 = at - 0.95,
        i0 = Nt;
      o.add(z0(0.09, 0.11, 6), n.vc, { pos: [w0, i0 + 0.55, l0], scale: [1, 1.1, 1], color: k.iron });
      for (let q0 = 0; q0 < 3; q0++) {
        const st = (q0 / 3) * Math.PI * 2 + 0.4;
        o.add(z0(0.04, 0.04, 4), n.vc, {
          matrix: X0(
            [w0 + Math.cos(st) * 0.5, i0, l0 + Math.sin(st) * 0.5],
            [w0 + Math.cos(st) * 0.15, i0 + 1, l0 + Math.sin(st) * 0.15],
          ),
          color: k.iron,
          outline: !1,
        });
      }
      const P0 = new N0(0.62, 0.32, 0.5, 10, 1, !0);
      (o.add(P0, n.vc, { pos: [w0, i0 + 1.32, l0], color: 2893862, outline: G0 }),
        o.add(new Lt(0.62, 0.06, 5, 12), n.vc, {
          pos: [w0, i0 + 1.57, l0],
          rot: [Math.PI / 2, 0, 0],
          color: k.goldDark,
          outline: !1,
        }),
        o.add(new po(0.58, 10), ot, {
          pos: [w0, i0 + 1.5, l0],
          rot: [-Math.PI / 2, 0, 0],
          outline: !1,
          cast: !1,
        }),
        Zo(w0, i0 + 1.42, l0, 0.95));
    }
    {
      const w0 = at - 1,
        l0 = Nt;
      for (const P0 of [-0.75, 0.75])
        o.add(x0(0.12, 1.2, 0.12), n.vc, { pos: [5.55 + P0, l0 + 0.6, w0], color: k.redDark });
      o.add(x0(1.7, 0.12, 0.14), n.vc, { pos: [5.55, l0 + 0.3, w0], color: k.redDark, outline: !1 });
      const i0 = new N0(0.62, 0.62, 0.9, 16, 1);
      o.add(i0, n.vc, { pos: [5.55, l0 + 1.15, w0], rot: [Math.PI / 2, 0, 0.5], color: k.red, outline: G0 });
      for (const P0 of [-1, 1])
        o.add(new po(0.6, 16), n.vc, {
          pos: [5.55 + P0 * 0.47 * Math.sin(0.5), l0 + 1.15, w0 + P0 * 0.455 * Math.cos(0.5) * 1],
          rot: [0, 0.5 + (P0 < 0 ? Math.PI : 0), 0],
          color: 14864292,
          outline: !1,
          cast: !1,
        });
      for (const P0 of [-1, 1])
        o.add(new Lt(0.63, 0.04, 4, 16), n.vc, {
          pos: [5.55 + P0 * 0.42 * Math.sin(0.5), l0 + 1.15, w0 + P0 * 0.42 * Math.cos(0.5)],
          rot: [0, 0.5, 0],
          color: k.gold,
          outline: !1,
          cast: !1,
        });
      for (const P0 of [-1, 1])
        o.add(z0(0.03, 0.04, 5), n.vc, {
          matrix: X0(
            [5.55 + P0 * 0.2 + 0.55, l0 + 0.05, w0 + 0.55],
            [5.55 + P0 * 0.32 + 0.4, l0 + 0.62, w0 + 0.42],
          ),
          color: k.woodLight,
          outline: !1,
          cast: !1,
          min: 'mid',
        });
    }
    ($e(-6.2, Nt, at - 0.85, 0.3), $e(-5.75, Nt, at - 1.1, 1.1, 0.12), $e(6.65, Nt, at - 1.75, 0.6));
    const l = [[], [], [], [], []],
      a = [],
      f = new eo();
    ((f.name = 'gateDamage'), i.add(f));
    const p = It(4711),
      d = Et(256, 320),
      b = d.getContext('2d'),
      D = Ct(d, !1),
      x = dt(16777215, {
        map: D,
        transparent: !0,
        depthWrite: !1,
        polygonOffset: !0,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
      g = Jt.map((e0) => {
        const w0 = new Fo(e0.shape, 16),
          l0 = w0.attributes.position,
          i0 = w0.attributes.uv;
        for (let q0 = 0; q0 < l0.count; q0++) i0.setXY(q0, (l0.getX(q0) + 2.5) / 5, l0.getY(q0) / 6);
        w0.translate(-e0.hingeX, 0, e0.guardian ? 0.146 : 0.128);
        const P0 = new vt(w0, x);
        return ((P0.castShadow = !1), (P0.visible = !1), e0.grp.add(P0), P0);
      }),
      y = (e0) => ((e0 + 2.5) / 5) * 256,
      G = (e0) => (1 - e0 / 6) * 320;
    function Q(e0) {
      if ((b.clearRect(0, 0, 256, 320), e0 <= 0)) return;
      const w0 = It(97),
        l0 = (st, it, J, V) => {
          const v0 = b.createRadialGradient(y(st), G(it), 0, y(st), G(it), J * 51);
          (v0.addColorStop(0, `rgba(18,10,6,${V})`),
            v0.addColorStop(0.55, `rgba(30,16,8,${V * 0.6})`),
            v0.addColorStop(1, 'rgba(30,16,8,0)'),
            (b.fillStyle = v0),
            b.beginPath(),
            b.arc(y(st), G(it), J * 51, 0, 6.283),
            b.fill());
        },
        i0 = (st, it, J) => {
          const V = w0() * 3,
            v0 = [];
          for (let D0 = 0; D0 < 9; D0++) {
            const F0 = (D0 / 9) * 6.283,
              Q0 = 0.55 + w0() * 0.6;
            v0.push([y(st) + Math.cos(F0 + V) * J * 60 * Q0, G(it) + Math.sin(F0 + V) * J * 34 * Q0]);
          }
          ((b.fillStyle = 'rgba(226,186,132,0.95)'),
            b.beginPath(),
            v0.forEach(([D0, F0], Q0) => (Q0 ? b.lineTo(D0, F0) : b.moveTo(D0, F0))),
            b.closePath(),
            b.fill(),
            (b.fillStyle = 'rgba(40,20,10,0.75)'),
            b.beginPath(),
            b.ellipse(y(st), G(it), J * 22, J * 9, V, 0, 6.283),
            b.fill());
        },
        P0 = (st, it, J, V, v0) => {
          ((b.strokeStyle = 'rgba(12,6,4,0.9)'), (b.lineWidth = v0), (b.lineCap = 'round'));
          let D0 = y(st),
            F0 = G(it),
            Q0 = V;
          (b.beginPath(), b.moveTo(D0, F0));
          for (let _t = 0; _t < 7; _t++)
            ((Q0 += (w0() - 0.5) * 1.1),
              (D0 += Math.cos(Q0) * J * 7),
              (F0 += Math.sin(Q0) * J * 7),
              b.lineTo(D0, F0),
              w0() < 0.3 && b.moveTo(D0, F0));
          b.stroke();
        },
        q0 = (st, it, J, V) => {
          const v0 = [];
          for (let D0 = 0; D0 < 14; D0++) {
            const F0 = (D0 / 14) * 6.283,
              Q0 = 0.6 + w0() * 0.5;
            v0.push([
              y(st) + Math.cos(F0) * J * 51 * Q0,
              G(it) + Math.sin(F0) * V * 53 * Q0 * (D0 % 2 ? 1.25 : 0.8),
            ]);
          }
          ((b.fillStyle = 'rgba(214,172,120,0.95)'),
            b.beginPath(),
            v0.forEach(([D0, F0], Q0) =>
              Q0
                ? b.lineTo(D0 * 1 + (D0 - y(st)) * 0.18, F0 + (F0 - G(it)) * 0.18)
                : b.moveTo(D0 + (D0 - y(st)) * 0.18, F0 + (F0 - G(it)) * 0.18),
            ),
            b.closePath(),
            b.fill(),
            (b.fillStyle = '#060404'),
            b.beginPath(),
            v0.forEach(([D0, F0], Q0) => (Q0 ? b.lineTo(D0, F0) : b.moveTo(D0, F0))),
            b.closePath(),
            b.fill());
        };
      (l0(-1.3, 1, 1.6, 0.85), l0(1.5, 2.3, 1.3, 0.75), l0(0.2, 0.3, 1.8, 0.8), l0(-0.9, 3.3, 0.9, 0.6));
      for (const [st, it] of [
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
        i0(st, it, 0.17 + w0() * 0.08);
      (e0 >= 2 &&
        (P0(-0.5, 2.6, 2.6, 2.2, 3),
        P0(1, 3.6, 2.4, 0.8, 3),
        P0(-1.8, 1.4, 2, -0.6, 2.5),
        P0(1.6, 0.9, 2, -1.9, 2.5),
        q0(1.35, 2, 0.42, 0.32),
        l0(-0.8, 3.2, 1.2, 0.5),
        l0(1, 0.6, 1.4, 0.6)),
        e0 >= 3 &&
          (l0(0, 1.4, 2.4, 0.75),
          l0(-1.5, 3.8, 1.3, 0.6),
          l0(1.4, 4.2, 1.3, 0.55),
          q0(-1.2, 1.3, 0.55, 0.45),
          q0(0.6, 3.4, 0.5, 0.42),
          q0(-0.4, 0.55, 0.45, 0.3),
          P0(-1.6, 4.6, 2.8, 0.4, 3.5),
          P0(1.9, 2.6, 2.8, 2.6, 3.5),
          P0(0.1, 5.2, 2.2, 1.6, 3)),
        (D.needsUpdate = !0));
    }
    const n0 = bt([
        { g: z0(0.032, 0.032, 4), m: a0([0, 0, 0.5], [Math.PI / 2, 0, 0], [1, 1, 1]), c: k.woodLight },
        { g: x0(0.02, 0.17, 0.3), m: a0([0, 0.07, 0.86]), c: 15262418 },
        { g: x0(0.17, 0.02, 0.3), m: a0([0.07, 0, 0.86]), c: 11680302 },
      ]),
      h0 = (e0, w0) => {
        const l0 = [];
        for (let q0 = 0; q0 < e0; q0++) l0.push(w0(q0));
        const i0 = je(n0, n.vc, l0, { cast: !1 }),
          P0 = i0.children[0];
        return (
          P0.computeBoundingSphere(),
          (P0.boundingSphere.radius += 1),
          (P0.count = 0),
          { g: i0, im: P0, n: e0 }
        );
      },
      B0 = Jt.map((e0, w0) => {
        const l0 = h0(10, (i0) => {
          const P0 = e0.sx * (0.35 + p() * 1.9) - e0.hingeX,
            q0 = 0.6 + p() * 4.2;
          return { p: [P0, q0, 0.13], r: [(p() - 0.6) * 0.5, (p() - 0.5) * 0.7, 0] };
        });
        return (e0.grp.add(l0.g), l0);
      }),
      A0 = h0(16, () => {
        const e0 = (p() - 0.5) * 12,
          w0 = -33.2 + p() * 5.5;
        return { p: [e0, -0.12, w0], r: [0.75 + p() * 0.45, (p() - 0.5) * 0.8 + Math.PI, 0], s: 1 };
      });
    f.add(A0.g);
    const Y = h0(12, () => {
      let e0 = (p() - 0.5) * 14;
      return (
        Math.abs(e0) < 3.4 && (e0 = Math.sign(e0 || 1) * (3.4 + p() * 2)),
        { p: [e0, 1.2 + p() * 6.5, e + 0.02], r: [(p() - 0.6) * 0.5, (p() - 0.5) * 0.6, 0] }
      );
    });
    f.add(Y.g);
    const E = (e0) => {
        const w0 = e0 >= 1,
          l0 = Et(512, 384),
          i0 = l0.getContext('2d'),
          P0 = It(31);
        if (e0 >= 2) {
          const it = (J, V) => [(J + 8) * 32, (12 - V) * 32];
          for (const [J, V, v0, D0] of [
            [0, 6.4, 3.4, 0.85],
            [-1.2, 8.6, 2.6, 0.7],
            [1.4, 9.4, 2.4, 0.6],
            [0.3, 11.2, 2.2, 0.5],
            [-3.2, 5, 1.8, 0.6],
            [3.3, 4.6, 1.8, 0.6],
          ]) {
            const [F0, Q0] = it(J, V),
              _t = i0.createRadialGradient(F0, Q0, 0, F0, Q0, v0 * 32);
            (_t.addColorStop(0, `rgba(14,10,8,${D0})`),
              _t.addColorStop(0.6, `rgba(22,16,12,${D0 * 0.6})`),
              _t.addColorStop(1, 'rgba(22,16,12,0)'),
              (i0.fillStyle = _t),
              i0.beginPath(),
              i0.arc(F0, Q0, v0 * 32, 0, 6.283),
              i0.fill());
          }
        }
        ((i0.lineCap = 'round'), (i0.lineJoin = 'round'));
        const q0 = (it, J, V, v0, D0) => {
            ((i0.strokeStyle = 'rgba(30,26,24,0.92)'), (i0.lineWidth = D0), i0.beginPath(), i0.moveTo(it, J));
            for (let F0 = 0; F0 < v0; F0++)
              ((V += (P0() - 0.5) * 1.1),
                (it += Math.cos(V) * 15),
                (J += Math.sin(V) * 15),
                i0.lineTo(it, J),
                P0() < 0.28 &&
                  (i0.stroke(),
                  q0(it, J, V + (P0() < 0.5 ? -1 : 1) * (0.6 + P0() * 0.6), 3, Math.max(1.5, D0 * 0.6)),
                  (i0.strokeStyle = 'rgba(30,26,24,0.92)'),
                  (i0.lineWidth = D0),
                  i0.beginPath(),
                  i0.moveTo(it, J)));
            i0.stroke();
          },
          st = (it, J) => [(it + 8) * 32, (12 - J) * 32];
        for (const [it, J, V] of [
          [-2.85, 6, -2.3],
          [2.7, 5.9, -0.8],
          [0.25, 6.85, -1.5],
          [-2.9, 1.6, -1.7],
          [2.95, 2.9, -1.2],
        ])
          q0(...st(it, J), V, w0 ? 8 : 5, w0 ? 4.5 : 3.5);
        if (w0)
          for (const [it, J, V] of [
            [-6, 5.2, -0.5],
            [6.4, 7.4, -2.6],
            [-4.6, 8.2, -1.2],
            [4.9, 3.6, 0.3],
            [-5.2, 1.2, -1.4],
            [1.6, 8.2, -0.4],
          ])
            q0(...st(it, J), V, 9, 4);
        return Ct(l0, !1);
      },
      O = new oo();
    (O.moveTo(-3.2, 0),
      O.lineTo(-3.2, 3.5),
      O.absarc(0, 3.5, 3.2, Math.PI, 0, !0),
      O.lineTo(3.2, 0),
      O.lineTo(2.5, 0),
      O.lineTo(2.5, 3.5),
      O.absarc(0, 3.5, 2.5, 0, Math.PI, !1),
      O.lineTo(-2.5, 0),
      O.lineTo(-3.2, 0));
    const v = new Fo(O, 20);
    {
      const e0 = v.attributes.position,
        w0 = v.attributes.uv;
      for (let l0 = 0; l0 < e0.count; l0++) w0.setXY(l0, (e0.getX(l0) + 8) / 16, e0.getY(l0) / 12);
    }
    for (const e0 of [0, 1, 2]) {
      const w0 = dt(16777215, {
          map: E(e0),
          transparent: !0,
          depthWrite: !1,
          polygonOffset: !0,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
        l0 = new eo(),
        i0 = new vt(new Gt(16, 12), w0);
      i0.position.set(0, 6, e + 0.01);
      const P0 = new vt(v, w0);
      (P0.position.set(0, 0, e + 0.61), l0.add(i0, P0), f.add(l0), a.push([l0, e0 + 2]));
    }
    const T = new eo();
    (f.add(T), l[2].push(T));
    {
      const e0 = new vt(x0(0.42, 0.08, 2.1, 1.5), n.door);
      (e0.position.set(2.4, 0.33, e + 1.35),
        e0.rotation.set(0.05, 0.9, 0.18),
        (e0.castShadow = !0),
        e0.add(Object.assign(new vt(e0.geometry, Ft), { userData: { isOutline: !0 } })),
        T.add(e0));
      const w0 = [];
      for (let i0 = 0; i0 < 7; i0++) {
        const P0 = (i0 / 7) * Math.PI * 2;
        w0.push({
          g: new V0(0.035, 0.32 + (i0 % 3) * 0.1, 3),
          m: a0(
            [1.35 + Math.cos(P0) * 0.36, 2 + Math.sin(P0) * 0.3, e + 0.36],
            [Math.PI / 2 - 0.2, 0, P0 - Math.PI / 2],
          ),
          c: 14200954,
        });
      }
      for (let i0 = 0; i0 < 6; i0++)
        w0.push({
          g: x0(0.06, 0.03, 0.3 + p() * 0.4),
          m: a0([1.2 + p() * 2.2, 0.32, e + 0.9 + p() * 1.4], [0, p() * 3, 0]),
          c: i0 % 2 ? 9058854 : 13146730,
        });
      const l0 = new vt(bt(w0), n.vc);
      T.add(l0);
    }
    {
      const e0 = [];
      for (let l0 = 0; l0 < 11; l0++) {
        const i0 = (p() < 0.5 ? -1 : 1) * (2.4 + p() * 2.4),
          P0 = e + 0.7 + p() * 1.8,
          q0 = 0.16 + p() * 0.26;
        e0.push({
          p: [i0, q0 * 0.5 + 0.3 * (Math.abs(i0) < 3.5 ? 1 : 0), P0],
          r: [p() * 3, p() * 3, p() * 3],
          s: [q0 * 1.3, q0, q0 * 1.1],
          c: p() < 0.5 ? k.stone : k.stoneDark,
        });
      }
      const w0 = je(new ke(1, 0), n.plain, e0, { outline: Ft, cast: !1 });
      (f.add(w0), l[3].push(w0));
    }
    const P = (e0) => {
        const w0 = new eo();
        f.add(w0);
        for (const [l0, i0, P0, q0] of e0) Zo(l0, i0, P0, q0, w0);
        return w0;
      },
      A = P([
        [11.4, 9.7, -35.05, 0.6],
        [12.15, 8.3, -35.1, 0.75],
        [12.55, 10.7, -35.05, 0.5],
        [11.6, 7.1, -35.1, 0.5],
      ]);
    l[2].push(A);
    const w = P([
      [-1.3, 0.3, e + 0.62, 0.85],
      [0.9, 0.3, e + 0.66, 0.6],
      [-0.2, 0.25, e + 0.75, 0.45],
    ]);
    a.push([w, 3]);
    const S = P([
      [-1.4, 2.3, e + 1, 0.95],
      [1.3, 1.6, e + 1.5, 0.8],
      [0.2, 3.4, e + 0.4, 0.7],
      [-2.6, 0.7, e + 1.7, 0.55],
      [2.7, 0.6, e + 1.4, 0.5],
      [-11.6, 8.4, -35.05, 0.7],
      [-12.3, 10.2, -35.05, 0.5],
    ]);
    a.push([S, 4]);
    const W = [
        ['fire', -7.15, Nt + 2, at - 0.95, 0.7, 0],
        ['fire', 7.15, Nt + 2, at - 0.95, 0.7, 0],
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
      B = W.map(([e0, w0, l0, i0, P0]) => ({
        x: w0,
        y: l0,
        z: i0,
        size: P0,
        kind: e0,
        active: !1,
        gate: fe,
      })),
      U = {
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
      r0 = (e0) => bt(zs({ hw: 3.3, h: 4.3, back: 1.9, front: 1.7, lo: e0, seed: 4242, n: e0 ? 20 : 40 })),
      c0 = new vt(r0(!1), n.vc);
    (c0.position.set(0, 0, e), (c0.castShadow = !0), (c0.receiveShadow = !0), (c0.visible = !1));
    const K = new vt(c0.geometry, Ft);
    ((K.userData.isOutline = !0),
      c0.add(K),
      f.add(c0),
      z(c0, () => r0(!0)),
      R.push((e0) => {
        K.visible = e0 !== 'low';
      }));
    let u0 = -1,
      b0 = 0,
      E0 = -1;
    const L0 = dt(6969938, { map: rt.door }),
      O0 = Jt.map((e0) => ({ rx: 0, ry: 0, rz: 0, x: e0.hingeX, y: 0, z: e0.zc }));
    for (const e0 of Jt) e0.grp.rotation.order = 'YXZ';
    function Z0(e0) {
      const w0 = u0;
      ((u0 = e0),
        (E0 = e0 === 4 && w0 >= 0 && w0 < 4 ? 0 : -1),
        E0 === 0 && Ln.start(0, e + 1.4, 1.6),
        Q(e0));
      for (const i0 of g) i0.visible = e0 > 0;
      for (let i0 = 0; i0 < 5; i0++) for (const P0 of l[i0]) P0.visible = e0 >= i0;
      for (const [i0, P0] of a) i0.visible = e0 === P0;
      const l0 = [0, 3, 6, 10, 10][e0];
      (B0.forEach((i0, P0) => {
        i0.im.count = e0 === 4 && P0 === 1 ? 0 : l0;
      }),
        (A0.im.count = [0, 5, 10, 16, 16][e0]),
        (Y.im.count = [0, 4, 8, 12, 12][e0]));
      for (const i0 of [...B0, A0, Y]) i0.g.visible = i0.im.count > 0;
      (W.forEach((i0, P0) => {
        B[P0].active = i0[6] !== void 0 ? e0 === i0[6] : e0 >= i0[5];
      }),
        Jt.forEach((i0, P0) => {
          const [q0, st, it, J, V, v0] = U[e0][P0],
            D0 = O0[P0];
          Object.assign(D0, { rx: q0, ry: st, rz: it, x: i0.hingeX + J, y: V, z: i0.zc + v0 });
        }));
      for (const i0 of Jt)
        ((i0.plank.material = e0 === 4 ? L0 : n.door), i0.guardian && (i0.guardian.visible = e0 < 4));
      ct.forEach((i0, P0) => {
        const q0 = P0 === 1 ? e0 >= 2 : e0 >= 4,
          st = e0 >= 4 ? 0.26 : 0.42;
        ((i0.scale.y = q0 ? Math.max(0.44, 1 - e0 * 0.137) : 1),
          i0.material.color.setRGB(q0 ? st : 1, q0 ? st * 0.72 : 1, q0 ? st * 0.62 : 1));
      });
      for (const i0 of Oe) ((i0.grp.visible = e0 < 4), (i0.fl.base = e0 < 4 ? Ko : 0));
      ((c0.visible = e0 === 4), (c0.scale.y = 1), tt(0));
    }
    const p0 = U[3],
      U0 = (e0) => e0 * e0 * (3 - 2 * e0);
    function tt(e0) {
      Jt.forEach((w0, l0) => {
        let i0 = O0[l0];
        if (E0 >= 0) {
          const it = U0(vo(E0 / 0.4, 0, 1)),
            J = p0[l0],
            V = U[4][l0],
            v0 = J.map((D0, F0) => $t(D0, V[F0], it));
          i0 = { rx: v0[0], ry: v0[1], rz: v0[2], x: w0.hingeX + v0[3], y: v0[4], z: w0.zc + v0[5] };
        }
        const P0 = u0 === 4 ? 0 : b0,
          q0 = Math.sin(e0 * 41 + l0 * 1.7) * P0,
          st = Math.sin(e0 * 29 + l0) * P0;
        (w0.grp.rotation.set(i0.rx + st * 0.01, i0.ry + q0 * 0.05 * (l0 ? -1 : 1), i0.rz + st * 0.012),
          w0.grp.position.set(i0.x + st * 0.02, i0.y, i0.z - Math.abs(q0) * 0.06));
      });
    }
    return {
      emitters: B,
      setHealth(e0) {
        const w0 = ss(e0);
        w0 !== u0 && (Z0(w0), za(fe, w0));
      },
      hit(e0) {
        u0 < 4 && (b0 = Math.min(1.2, Math.max(b0, vo(+e0 || 0, 0, 1))));
      },
      update(e0, w0) {
        E0 >= 0
          ? ((E0 += e0),
            (c0.scale.y = 0.08 + 0.92 * U0(vo((E0 - 0.1) / 0.55, 0, 1))),
            E0 > 0.8 && ((E0 = -1), (c0.scale.y = 1)),
            tt(w0))
          : b0 > 0.002
            ? ((b0 *= Math.exp(-e0 * 5.5)), tt(w0))
            : b0 !== 0 && ((b0 = 0), tt(w0));
      },
      point: { x: 0, y: 3, z: at + 0.3 },
    };
  }
  yield;
  const Ln = F
      ? { update() {} }
      : (() => {
          const e = It(77),
            l = [];
          for (let b = 0; b < 9; b++) {
            const D = (b / 9) * Math.PI * 2 + e();
            l.push({
              g: new nr(1, 1),
              m: a0(
                [Math.cos(D) * (0.9 + e() * 0.9), 0.5 + e() * 1.6, Math.sin(D) * (0.5 + e() * 0.6) + 0.4],
                null,
                0.7 + e() * 0.6,
              ),
            });
          }
          const a = new To({ color: 12892326, transparent: !0, opacity: 0, depthWrite: !1 }),
            f = new vt(bt(l), a);
          ((f.visible = !1), (f.castShadow = !1), (f.renderOrder = 2), (f.name = 'gateDust'), i.add(f));
          let p = -1,
            d = 1;
          return {
            start(b, D, x) {
              (f.position.set(b, 0, D), (d = x), (p = 0), (f.visible = !0));
            },
            update(b) {
              if (p < 0) return;
              p += b;
              const D = p / 1.7;
              if (D >= 1) {
                ((p = -1), (f.visible = !1));
                return;
              }
              const x = 1 - (1 - D) ** 3;
              (f.scale.set(d * (0.5 + 1.5 * x), d * (0.4 + 1.3 * x), d * (0.5 + 1 * x)),
                (a.opacity = 0.8 * (1 - D) ** 1.6));
            },
          };
        })(),
    ka = F
      ? {}
      : {
          lantern: gs(),
          plaque: (() => {
            const e = Et(512, 160),
              l = e.getContext('2d');
            return (
              ['西門', '東門'].forEach((a, f) => {
                const p = f * 256;
                ((l.fillStyle = '#1f2e58'),
                  l.fillRect(p, 0, 256, 160),
                  (l.strokeStyle = '#d8ae4a'),
                  (l.lineWidth = 10),
                  l.strokeRect(p + 5, 5, 246, 150),
                  (l.strokeStyle = 'rgba(216,174,74,0.6)'),
                  (l.lineWidth = 3),
                  l.strokeRect(p + 18, 18, 220, 124),
                  (l.fillStyle = '#ecc764'),
                  (l.font = `bold 96px ${Ro}`),
                  (l.textAlign = 'center'),
                  (l.textBaseline = 'middle'),
                  l.fillText(a, p + 128, 86));
              }),
              Ct(e, !1)
            );
          })(),
        },
    tn = F
      ? {}
      : {
          plaque: dt(16777215, { map: ka.plaque }),
          lantern: new To({ map: ka.lantern, color: new St(3.2, 0.68, 0.095) }),
        },
    Bs = F
      ? []
      : [Kt('#b3262a', '#e0b048', '#f0c860', '西', !1), Kt('#b3262a', '#e0b048', '#f0c860', '東', !0)];
  function Ns(e) {
    const l = wt[e],
      a = l.x,
      f = Math.sign(a) || 1,
      p = -f,
      d = $c,
      b = 8.4,
      D = 7,
      x = 5.6,
      g = d - x / 2,
      y = 1.8,
      G = 2.6,
      Q = 2.6,
      n0 = Ae(f * 40, Mt, wn),
      h0 = (J, V, v0 = {}) => o.add(J, V, { chunk: n0, ...v0 }),
      B0 = (J, V) => new Bt(J, V);
    {
      const J = x0(b, D, x, 4),
        V = J.groups[4],
        v0 = Array.from(J.index.array);
      (J.setIndex(v0.filter((_t, jo) => jo < V.start || jo >= V.start + V.count)),
        h0(J, n.stone, { pos: [a, D / 2, g], outline: G0 }));
      const D0 = new oo([B0(-b / 2, 0), B0(b / 2, 0), B0(b / 2, D), B0(-b / 2, D)]),
        F0 = new Xa();
      (F0.moveTo(-y, 0),
        F0.lineTo(-y, G),
        F0.absarc(0, G, y, Math.PI, 0, !0),
        F0.lineTo(y, 0),
        F0.lineTo(-y, 0),
        D0.holes.push(F0));
      const Q0 = new Fo(D0, 12);
      (Mo(Q0, 0.25), h0(Q0, n.stone, { pos: [a, 0, d], outline: !1 }));
    }
    for (const J of [-1, 1])
      h0(x0(2.15, 0.8, x + 0.5, 4), n.stone, { pos: [a + J * (b / 2 + 0.25 - 1.075), 0.4, g] });
    h0(x0(b + 0.3, 0.3, x + 0.3, 4), n.vc, { pos: [a, D + 0.15, g], color: k.stoneDark });
    for (let J = 0; J < 7; J++)
      J !== 3 && fo.push({ p: [a - 3.6 + J * 1.2, D + 0.3 + 0.42, d - 0.3], s: [0.82, 0.84, 0.4] });
    for (const J of [-1, 1])
      for (const V of [-1.4, -2.8, -4.2])
        fo.push({ p: [a + J * (b / 2 - 0.05), D + 0.72, d + V], s: [0.4, 0.84, 0.8] });
    {
      const J = new oo(),
        V = y + 0.55;
      (J.moveTo(-V, 0),
        J.lineTo(-V, G),
        J.absarc(0, G, V, Math.PI, 0, !0),
        J.lineTo(V, 0),
        J.lineTo(y, 0),
        J.lineTo(y, G),
        J.absarc(0, G, y, 0, Math.PI, !1),
        J.lineTo(-y, 0),
        J.lineTo(-V, 0));
      const v0 = new Ne(J, { depth: 0.4, bevelEnabled: !1, curveSegments: 10 });
      (Mo(v0, 0.25),
        h0(v0, n.stone, { pos: [a, 0, d], outline: G0 }),
        h0(x0(0.62, 0.8, 0.55), n.vc, { pos: [a, G + y + 0.25, d + 0.27], color: k.stoneLight }),
        h0(x0(2 * y + 0.9, 0.2, 0.8), n.vc, { pos: [a, 0.1, d + 0.4], color: k.stoneDark, outline: !1 }));
    }
    {
      for (const F0 of [-1, 1])
        h0(new Gt(Q, G), n.vc, {
          pos: [a + F0 * y, G / 2, d - Q / 2],
          rot: [0, (-F0 * Math.PI) / 2, 0],
          color: 5920078,
          outline: !1,
          cast: !1,
        });
      const V = new N0(y, y, Q, 10, 1, !0, -Math.PI / 2, Math.PI).toNonIndexed();
      fs(V);
      const v0 = V.attributes.normal.array;
      for (let F0 = 0; F0 < v0.length; F0++) v0[F0] = -v0[F0];
      (h0(V, n.vc, {
        pos: [a, G, d - Q / 2],
        rot: [-Math.PI / 2, 0, 0],
        color: 4867648,
        outline: !1,
        cast: !1,
      }),
        h0(new Gt(2 * y, Q), n.vc, {
          pos: [a, 0.02, d - Q / 2],
          rot: [-Math.PI / 2, 0, 0],
          color: 5130563,
          outline: !1,
          cast: !1,
        }));
      const D0 = new oo();
      (bs(D0, y, G), h0(new Fo(D0, 10), n.dark, { pos: [a, 0, d - Q], outline: !1, cast: !1 }));
    }
    {
      const J = G + y + 1.25;
      h0(x0(2.6, 1.05, 0.16), n.vc, { pos: [a, J, d + 0.08], color: k.gold, outline: G0 });
      const V = new Gt(2.36, 0.84),
        v0 = V.attributes.uv,
        D0 = e < fe ? 0 : 0.5;
      for (let F0 = 0; F0 < v0.count; F0++) v0.setX(F0, D0 + v0.getX(F0) * 0.5);
      h0(V, tn.plaque, { pos: [a, J, d + 0.17], outline: !1, cast: !1 });
    }
    for (const J of [-1, 1]) {
      const V = a + J * 2.95;
      (to(V, 3.95, d + 0.85, 3.6, 0.84),
        h0(x0(0.16, 0.16, 0.95), n.vc, { pos: [V, 5, d + 0.47], color: k.woodDark }),
        h0(z0(0.015, 0.015, 3), n.vc, {
          pos: [V, 4.72, d + 0.85],
          scale: [1, 0.5, 1],
          color: k.iron,
          outline: !1,
          cast: !1,
          min: 'mid',
        }),
        h0(new R0(0.46, 12, 9), tn.lantern, {
          pos: [V, 3.95, d + 0.85],
          scale: [1, 1.12, 1],
          outline: !1,
          cast: !1,
        }),
        h0(new N0(0.26, 0.29, 0.13, 10), n.vc, { pos: [V, 4.5, d + 0.85], color: k.goldDark, outline: !1 }),
        h0(new N0(0.29, 0.26, 0.13, 10), n.vc, { pos: [V, 3.4, d + 0.85], color: k.goldDark, outline: !1 }),
        h0(new V0(0.09, 0.4, 5), n.vc, {
          pos: [V, 3.12, d + 0.85],
          rot: [Math.PI, 0, 0],
          color: k.red,
          outline: !1,
          cast: !1,
          min: 'mid',
        }));
    }
    const A0 = D + 0.3,
      Y = g + 0.25,
      E = 2.2;
    {
      for (const D0 of [-2.75, 2.75])
        for (const F0 of [-1.35, 1.35])
          h0(z0(0.15, 0.18, 8), n.vc, { pos: [a + D0, A0 + E / 2, Y + F0], scale: [1, E, 1], color: k.red });
      h0(x0(4.6, 1.95, 2.2), n.vc, { pos: [a, A0 + 0.97, Y], color: k.cream, outline: G0 });
      for (const D0 of [-1.3, 1.3])
        h0(x0(1, 0.9, 0.06), n.vc, {
          pos: [a + D0, A0 + 1.15, Y + 1.11],
          color: k.redDark,
          outline: !1,
          cast: !1,
        });
      (h0(x0(1, 1.55, 0.06), n.dark, { pos: [a, A0 + 0.78, Y + 1.11], outline: !1, cast: !1 }),
        h0(x0(6, 0.28, 3.15), n.vc, { pos: [a, A0 + E - 0.1, Y], color: k.red }),
        h0(x0(6.4, 0.32, 3.55), n.vc, { pos: [a, A0 + E + 0.18, Y], color: k.bracket }),
        h0(x0(6.5, 0.07, 3.65), n.vc, { pos: [a, A0 + E + 0.03, Y], color: k.gold, outline: !1 }));
      const J = A0 + E + 0.34,
        V = ho(7, 4.6, 1.7, 0.8, 0.26, 2, 10, 5);
      h0(V.geo, n.roof, { pos: [a, J, Y], outline: G0, lo: () => ho(7, 4.6, 1.7, 0.8, 0.26, 2, 5, 2).geo });
      for (const D0 of V.corners) {
        const F0 = Math.sign(D0[0]),
          Q0 = Math.sign(D0[2]);
        (Do.set(F0 * 0.8, 1, Q0 * 0.8).normalize(), Jo.setFromUnitVectors(qe, Do));
        const _t = new Pe().compose(
          new Vt(a + D0[0] + F0 * 0.12, J + D0[1] + 0.16, Y + D0[2] + Q0 * 0.12),
          Jo,
          new Vt(1, 1, 1),
        );
        h0(new V0(0.1, 0.55, 5), n.vc, { matrix: _t, color: k.gold });
      }
      for (const D0 of V.hips)
        for (const [F0, Q0] of [
          [0, 2],
          [2, 4],
        ])
          h0(z0(0.1, 0.1, 5), n.vc, {
            matrix: X0(
              [a + D0[F0][0], J + D0[F0][1] + 0.08, Y + D0[F0][2]],
              [a + D0[Q0][0], J + D0[Q0][1] + 0.08, Y + D0[Q0][2]],
            ),
            color: k.tealDark,
            min: 'mid',
          });
      const v0 = J + V.H;
      h0(x0(V.hr * 2 + 0.5, 0.36, 0.36), n.vc, { pos: [a, v0 + 0.1, Y], color: k.tealDark, outline: G0 });
      for (const D0 of [-1, 1])
        h0(new Lt(0.3, 0.1, 5, 8, Math.PI * 1.25), n.vc, {
          pos: [a + D0 * (V.hr + 0.2), v0 + 0.48, Y],
          rot: [0, 0, D0 > 0 ? -0.2 : Math.PI * 0.95],
          color: k.gold,
          min: 'mid',
        });
      h0(new R0(0.24, 8, 6), n.vc, { pos: [a, v0 + 0.5, Y], color: k.gold, outline: G0 });
    }
    const O = a + f * 5.4,
      v = -35.2;
    (h0(x0(0.8, 0.5, 0.8, 2), n.stone, { pos: [O, 0.25, v] }),
      h0(z0(0.11, 0.14, 8), n.vc, { pos: [O, 5.3, v], scale: [1, 10.6, 1], color: k.woodDark }),
      h0(new V0(0.17, 0.6, 6), n.vc, { pos: [O, 10.9, v], color: k.gold }),
      h0(z0(0.05, 0.05, 6), n.vc, { matrix: X0([O, 10.15, v], [O + f * 1.95, 10.15, v]), color: k.woodDark }),
      N(O, v, 0.45));
    const T = Co(
        Bs[e < fe ? 0 : 1],
        1.75,
        4,
        f,
        [O + f * 0.12, 10.1, v],
        a * 0.13,
        u == null ? void 0 : u.banner(),
      ),
      P = O + f * 0.95;
    $0(a - b / 2 - 0.25, a + b / 2 + 0.25, g - x / 2 - 0.25, Math.min(d + 0.4, Wo.minZ - Le - 0.05));
    const A = d + 0.12;
    function w(J) {
      const V = It(600 + e),
        v0 = [[], [], [], []],
        D0 = ks(J),
        F0 = new aa(0.075, 0),
        Q0 = (Tt) => G + Math.sqrt(Math.max(0, y * y - Tt * Tt));
      for (const Tt of [-1, 1]) {
        const K0 = new oo();
        (Tt < 0
          ? (K0.moveTo(-y, 0),
            K0.lineTo(-0.025, 0),
            K0.lineTo(-0.025, G + y - 0.01),
            K0.absarc(0, G, y, Math.PI / 2 + 0.014, Math.PI, !1),
            K0.lineTo(-y, 0))
          : (K0.moveTo(0.025, 0),
            K0.lineTo(y, 0),
            K0.lineTo(y, G),
            K0.absarc(0, G, y, 0, Math.PI / 2 - 0.014, !1),
            K0.lineTo(0.025, 0)),
          v0[0].push({
            g: new Ne(K0, { depth: 0.2, bevelEnabled: !1, curveSegments: J ? 5 : 9 }),
            m: a0([0, 0, -0.1]),
            c: 9321e3,
          }));
        for (let ft = 1; ft < 4; ft++) {
          const lt = Tt * y * (ft / 4),
            zt = Q0(lt) - 0.06;
          v0[0].push({ g: Rs, m: a0([lt, zt / 2, 0.104], null, [0.04, zt, 1]), c: 4856852 });
        }
        for (const ft of [0.85, 2.7])
          v0[0].push({ g: x0(y - 0.12, 0.17, 0.05), m: a0([Tt * (y / 2 + 0.03), ft, 0.115]), c: k.iron });
        if (!J)
          for (const ft of [0.45, 1.3, 1.85, 3.15, 3.7])
            for (const lt of [0.38, 0.88, 1.38]) {
              const zt = ft - G;
              (zt > 0 && lt * lt + zt * zt > (y - 0.28) ** 2) ||
                v0[0].push({ g: F0, m: a0([Tt * lt, ft, 0.13]), c: k.gold });
            }
        (J || ts(v0[0], a0, Tt * 0.32, 2.05, 0.75),
          v0[0].push({
            g: new Lt(0.16, 0.04, J ? 3 : 5, J ? 6 : 10),
            m: a0([Tt * 0.32, 1.85, 0.255]),
            c: 13014864,
          }));
      }
      const _t = (Tt, K0, ft, lt, zt = 1) =>
          v0[Tt].push({
            g: ie(lt, lt * 0.85, J ? 7 : 11, V),
            m: a0([K0, ft, 0.12 + Tt * 0.002]),
            c: zt > 0.8 ? 2234386 : 3811872,
          }),
        jo = (Tt, K0, ft) => {
          (v0[Tt].push({ g: ie(0.17, 0.1, 7, V), m: a0([K0, ft, 0.126], [0, 0, V() * 3]), c: 14726786 }),
            v0[Tt].push({ g: ie(0.07, 0.035, 5, V), m: a0([K0, ft, 0.128], [0, 0, V() * 3]), c: 3809812 }));
        },
        ce = (Tt, K0, ft, lt) => {
          if (
            (v0[Tt].push({ g: ie(lt * 1.25, lt * 1.1, 9, V, 0.4), m: a0([K0, ft, 0.127]), c: 14068340 }),
            v0[Tt].push({ g: ie(lt, lt * 0.85, 9, V, 0.4), m: a0([K0, ft, 0.13]), c: 460037 }),
            !J)
          )
            for (let zt = 0; zt < 5; zt++) {
              const wo = (zt / 5) * Math.PI * 2 + V();
              v0[Tt].push({
                g: new V0(0.03, 0.26 + V() * 0.12, 3),
                m: a0(
                  [K0 + Math.cos(wo) * lt * 1.05, ft + Math.sin(wo) * lt * 0.9, 0.2],
                  [Math.PI / 2 - 0.3, 0, wo - Math.PI / 2],
                ),
                c: 14200954,
              });
            }
        },
        ve = (Tt, K0) => {
          for (let ft = 0; ft < K0; ft++) {
            const lt = (V() * 2 - 1) * (y - 0.3),
              zt = 0.5 + V() * (Q0(lt) - 1);
            v0[Tt].push({ g: D0, m: a0([lt, zt, 0.1], [(V() - 0.6) * 0.5, (V() - 0.5) * 0.7, 0]) });
          }
        };
      (_t(1, -0.7, 0.9, 0.55), _t(1, 0.8, 1.9, 0.45, 0.7), _t(1, 0.1, 0.35, 0.7));
      for (const [Tt, K0] of [
        [-1.1, 2.1],
        [0.6, 2.9],
        [1.2, 1],
        [-0.4, 1.6],
      ])
        jo(1, Tt, K0);
      return (
        ve(1, 3),
        Xe(v0[2], -0.4, 2.3, 1.9, 4, 0.32, 0.05, 0.132, V, 1182728),
        Xe(v0[2], 0.9, 2.9, 0.9, 4, 0.3, 0.05, 0.132, V, 1182728),
        ce(2, 0.95, 1.5, 0.3),
        _t(2, -0.9, 2.8, 0.45, 0.6),
        ve(2, 3),
        _t(3, 0, 1.2, 0.85),
        ce(3, -0.9, 1, 0.36),
        ce(3, 0.35, 2.75, 0.32),
        Xe(v0[3], -1.2, 3.4, 0.4, 4, 0.32, 0.06, 0.134, V, 1182728),
        Xe(v0[3], 1.4, 2.1, 2.6, 4, 0.3, 0.06, 0.134, V, 1182728),
        ve(3, 3),
        ys(v0)
      );
    }
    function S(J) {
      const V = It(700 + e),
        v0 = [[], [], [], []],
        D0 = ks(J),
        F0 = J ? new aa(1, 0) : new ke(1, 0),
        Q0 = (K0, ft) => {
          const lt = K0 - a;
          return (ft > G ? Math.hypot(lt, ft - G) : Math.abs(lt)) <= y + 0.6 ? d + 0.42 : d + 0.02;
        },
        _t = (K0, ft, lt, zt, wo = 2761245) =>
          v0[K0].push({
            g: ie(zt, zt * 0.8, J ? 7 : 12, V, 0.3),
            m: a0([ft, lt, Q0(ft, lt) + K0 * 0.003]),
            c: wo,
          }),
        jo = (K0, ft) => {
          for (let lt = 0; lt < ft; lt++) {
            let zt = (V() * 2 - 1) * 3.7;
            (Math.abs(zt) < y + 0.7 && (zt = Math.sign(zt || 1) * (y + 0.7 + V() * 1)),
              v0[K0].push({
                g: D0,
                m: a0([a + zt, 1 + V() * 5.3, d + 0.02], [(V() - 0.6) * 0.5, (V() - 0.5) * 0.6, 0]),
              }));
          }
        },
        ce = (K0, ft) => {
          for (let lt = 0; lt < ft; lt++)
            v0[K0].push({
              g: D0,
              m: a0(
                [a + (V() - 0.5) * 7, -0.12, d + 0.9 + V() * 3.6],
                [0.75 + V() * 0.45, (V() - 0.5) * 0.8 + Math.PI, 0],
              ),
            });
        },
        ve = (K0, ft, lt, zt) => {
          for (let wo = 0; wo < ft; wo++) {
            const Zn = a + (V() < 0.5 ? -1 : 1) * (y * 0.6 + V() * lt),
              Un = d + 0.5 + V() * 1.4,
              hn = zt * (0.6 + V() * 0.7);
            v0[K0].push({
              g: F0,
              m: a0([Zn, hn * 0.4, Un], [V() * 3, V() * 3, V() * 3], [hn * 1.3, hn, hn * 1.1]),
              c: V() < 0.5 ? k.stone : k.stoneDark,
              flat: !0,
            });
          }
        },
        Tt = (K0, ft, lt) => {
          for (const [zt, wo, Zn, Un] of ft)
            Xe(v0[K0], a + zt, wo, Zn, Un, 0.42, lt, Q0(a + zt, wo) + 0.006, V);
        };
      (_t(1, a - 2.9, 1.1, 0.7),
        _t(1, a + 3, 2.4, 0.55),
        _t(1, a - 0.4, G + y + 0.3, 0.5, 3813417),
        jo(1, 3),
        ce(1, 4),
        Tt(
          2,
          [
            [-y - 0.7, 3.4, 2.4, 5],
            [y + 0.7, 3.2, 0.6, 5],
            [0.4, G + y + 0.65, 1.4, 4],
          ],
          0.07,
        ),
        v0[2].push({
          g: ie(0.42, 0.3, 8, V),
          m: a0([a + 1.55, G + 1.25, d + 0.425], [0, 0, 0.7]),
          c: 4867392,
        }));
      for (let K0 = 0; K0 < 2; K0++)
        v0[2].push({
          g: x0(0.34, 0.07, 1.5 + V() * 0.6),
          m: a0([a + (K0 ? 1.9 : -2.2), 0.1, d + 1.2 + V() * 0.8], [0.04, 0.6 + V() * 1.4, 0.12]),
          c: K0 ? 9058854 : 7222308,
        });
      return (
        ve(2, 3, 1.4, 0.2),
        jo(2, 2),
        ce(2, 3),
        Tt(
          3,
          [
            [-3.4, 1.4, 1.2, 5],
            [3.3, 5.6, -2.2, 5],
            [-2.4, 6.4, -1.2, 4],
            [2.6, 1, 1.9, 4],
          ],
          0.09,
        ),
        _t(3, a, G + y + 0.65, 0.95),
        _t(3, a - 0.8, G + y + 1.6, 0.8, 3813417),
        _t(3, a + 0.7, G + y + 2.2, 0.7, 3813417),
        ve(3, 7, 2, 0.26),
        jo(3, 2),
        ce(3, 3),
        ys(v0.slice(1))
      );
    }
    const W = (J) =>
        bt(zs({ hw: 2.35, h: 3.3, back: 1.6, front: 1.55, lo: J, seed: 900 + e, n: J ? 14 : 28 })),
      B = {},
      U = (J) => {
        const V = J === 'low' ? 'lo' : 'hi';
        if (!B[V]) {
          const v0 = V === 'lo';
          B[V] = { doors: w(v0), dmg: S(v0), heap: W(v0) };
          for (const D0 of ['doors', 'dmg']) I.set(B[V][D0].geo, () => (M === 'low') === v0);
          I.set(B[V].heap, () => (M === 'low') === v0);
        }
        return B[V];
      },
      r0 = U(M),
      c0 = new vt(r0.doors.geo, n.vc);
    (c0.position.set(a, 0, A), (c0.castShadow = !0), (c0.receiveShadow = !0), (c0.rotation.order = 'YXZ'));
    const K = new vt(r0.doors.geo, Ft);
    ((K.userData.isOutline = !0), c0.add(K));
    const u0 = new vt(r0.dmg.geo, n.vc);
    ((u0.castShadow = !1), (u0.receiveShadow = !0), (u0.visible = !1), (u0.matrixAutoUpdate = !1));
    const b0 = new vt(r0.heap, n.vc);
    (b0.position.set(a, 0, d), (b0.castShadow = !0), (b0.receiveShadow = !0), (b0.visible = !1));
    const E0 = new vt(r0.heap, Ft);
    ((E0.userData.isOutline = !0), b0.add(E0));
    const L0 = new eo();
    ((L0.name = 'sideGate-' + l.id), L0.add(c0, u0, b0), i.add(L0));
    let O0 = -1,
      Z0 = 0,
      p0 = -1;
    const U0 = (J, V) => J.geo.setDrawRange(0, V <= 0 ? J.ends[0] : J.ends[Math.min(V, J.ends.length - 1)]),
      tt = (J, V) => J.geo.setDrawRange(0, V <= 0 ? 0 : J.ends[Math.min(V, 3) - 1]);
    function e0() {
      for (const J in B) (U0(B[J].doors, Math.min(O0, 3)), tt(B[J].dmg, O0));
    }
    R.push((J) => {
      const V = U(J);
      ((c0.geometry = K.geometry = V.doors.geo),
        (u0.geometry = V.dmg.geo),
        (b0.geometry = E0.geometry = V.heap),
        (K.visible = E0.visible = J !== 'low'),
        e0());
    });
    const w0 = (J) => {
        const V = { visible: !1 };
        for (const [v0, D0, F0, Q0] of J) Zo(v0, D0, F0, Q0, V);
        return V;
      },
      l0 = {
        banner: w0([
          [P - f * 0.3, 8.5, v + 0.06, 0.55],
          [P + f * 0.35, 7.3, v + 0.06, 0.65],
        ]),
        door: w0([
          [a - 0.9, 0.25, d + 0.55, 0.75],
          [a + 0.7, 0.25, d + 0.6, 0.55],
        ]),
        heap: w0([
          [a - 0.9, 1.9, d + 0.7, 0.85],
          [a + 1, 1.3, d + 1.2, 0.7],
          [a + 0.1, 2.9, d + 0.1, 0.6],
          [a - 1.9, 0.5, d + 1.4, 0.45],
          [a + p * 2.1, A0 + E + 1, Y + 1.4, 0.75],
          [a + p * 1.2, A0 + E + 1.5, Y + 0.9, 0.55],
        ]),
      },
      i0 = [
        ['smoke', a + 0.5, 1.6, d + 0.5, 0.5, 1],
        ['fire', P, 7.8, v + 0.1, 0.9, 2],
        ['smoke', P, 9.8, v + 0.1, 1.3, 2],
        ['fire', a - 0.5, 0.5, d + 0.7, 0.9, 3, 3],
        ['smoke', a, 2.8, d + 0.8, 1.7, 3],
        ['fire', a - 0.8, 2.1, d + 0.8, 1.1, 4, 4],
        ['fire', a + 0.9, 1.5, d + 1.3, 0.9, 4, 4],
        ['smoke', a, 3.6, d + 0.6, 2.4, 4, 4],
        ['fire', a + p * 1.7, A0 + E + 1.4, Y + 1.2, 0.9, 4, 4],
        ['smoke', a + p * 1.5, A0 + E + 2.6, Y + 1, 2, 4, 4],
      ],
      P0 = i0.map(([J, V, v0, D0, F0]) => ({ x: V, y: v0, z: D0, size: F0, kind: J, active: !1, gate: e })),
      q0 = (J) => J * J * (3 - 2 * J);
    function st(J) {
      const V = O0 >= 3 ? -0.04 : O0 === 2 ? -0.012 : 0;
      if (p0 >= 0) {
        const F0 = vo(p0 / 0.32, 0, 1),
          Q0 = F0 * F0;
        ((c0.visible = p0 < 0.42),
          c0.rotation.set($t(V, -1.35, Q0), f * 0.12 * Q0, p * 0.1 * Q0),
          c0.position.set(a, -0.25 * Q0, A - 0.5 * Q0));
        return;
      }
      const v0 = Math.sin(J * 41 + e) * Z0,
        D0 = Math.sin(J * 29 + e * 2) * Z0;
      (c0.rotation.set(V + D0 * 0.014 - Math.abs(v0) * 0.02, v0 * 0.012, D0 * 0.01),
        c0.position.set(a + D0 * 0.025, 0, A - Math.abs(v0) * 0.06));
    }
    function it(J) {
      const V = O0;
      ((O0 = J),
        (p0 = J === 4 && V >= 0 && V < 4 ? 0 : -1),
        p0 === 0 && Ln.start(a, d + 1.3, 1.25),
        e0(),
        (u0.visible = J >= 1),
        (c0.visible = J < 4 || p0 >= 0),
        (b0.visible = J === 4),
        (b0.scale.y = p0 >= 0 ? 0.05 : 1),
        (l0.banner.visible = J >= 2),
        (l0.door.visible = J === 3),
        (l0.heap.visible = J === 4),
        i0.forEach((D0, F0) => {
          P0[F0].active = D0[6] !== void 0 ? J === D0[6] : J >= D0[5];
        }));
      const v0 = J >= 4 ? 0.24 : J >= 2 ? 0.45 : 1;
      (T.material.color.setRGB(v0, v0 * (J >= 2 ? 0.72 : 1), v0 * (J >= 2 ? 0.62 : 1)),
        (T.scale.y = J >= 2 ? 1 - 0.115 * J : 1),
        J >= 4 && (Z0 = 0),
        st(0));
    }
    return {
      emitters: P0,
      point: { x: a, y: 2.2, z: d + 0.5 },
      setHealth(J) {
        const V = ss(J);
        V !== O0 && (it(V), za(e, V));
      },
      hit(J) {
        O0 < 4 && (Z0 = Math.min(1.2, Math.max(Z0, vo(+J || 0, 0, 1))));
      },
      update(J, V) {
        p0 >= 0
          ? ((p0 += J),
            (b0.scale.y = 0.05 + 0.95 * q0(vo((p0 - 0.12) / 0.5, 0, 1))),
            p0 > 0.8 ? ((p0 = -1), (b0.scale.y = 1), (c0.visible = !1)) : st(V))
          : Z0 > 0.002
            ? ((Z0 *= Math.exp(-J * 5.5)), st(V))
            : Z0 !== 0 && ((Z0 = 0), st(V));
      },
    };
  }
  const co = F
    ? yield* Fr({
        tier: M,
        wall: es.map((e) => e.slice()),
        gates: wt.map((e) => ({ ...e })),
        doorSkin: c == null ? void 0 : c.doorSkin,
      })
    : null;
  if (co) {
    i.add(co.group);
    for (const e of co.circles || []) {
      const l = Array.isArray(e) ? { x: e[0], z: e[1], r: e[2] } : { x: e.x, z: e.z, r: e.r };
      ($.push(l), s0.push(l), da.add(l));
    }
    for (const e of co.boxes || []) {
      const l = Array.isArray(e)
        ? { minX: e[0], maxX: e[1], minZ: e[2], maxZ: e[3] }
        : { minX: e.minX, maxX: e.maxX, minZ: e.minZ, maxZ: e.maxZ };
      (o0.push(l), da.add(l));
    }
    for (const e of co.lights || []) e.parent || i.add(e);
    R.push((e) => co.setDetail && co.setDetail(e));
  }
  F && kc({ B: o, M: n, mat4: a0, lamp: to, gates: wt, glowWarm: ot });
  const oe = F ? co.gates : wt.map((e, l) => (l === fe ? Gs : Ns(l))),
    Zs = oe.flatMap((e) => e.emitters),
    za = F ? null : Or({ B: o, vc: n.vc, gates: wt, mergeGeos: bt, mat4: a0, root: i });
  yield;
  const Sa = new ke(1, 0);
  function An(e, l, a, f) {
    const p = [],
      d = Math.round(9 * a);
    for (let D = 0; D < d; D++) {
      const x = (D / d) * Math.PI * 2;
      p.push({
        p: [e + Math.cos(x) * 0.95 * a, 0.12 * a, l + Math.sin(x) * 0.95 * a],
        r: [h(), h() * 3, h()],
        s: [0.3 * a, 0.22 * a, 0.26 * a],
        c: h() < 0.5 ? 9078656 : 7302246,
      });
    }
    (o.addInst(Sa, n.plain, p, { outline: Ft, cast: !1 }), o.addLow(Sa, p));
    for (let D = 0; D < 5; D++) {
      const x = (D / 5) * Math.PI * 2 + 0.3;
      o.add(z0(0.13 * a, 0.15 * a, 6), n.vc, {
        matrix: X0(
          [e + Math.cos(x) * 0.75 * a, 0.08, l + Math.sin(x) * 0.75 * a],
          [e + Math.cos(x) * 0.08 * a, 0.75 * a, l + Math.sin(x) * 0.08 * a],
        ),
        color: D % 2 ? k.woodDark : 3811870,
      });
    }
    (o.add(new po(0.7 * a, 10), n.vc, {
      pos: [e, 0.03, l],
      rot: [-Math.PI / 2, 0, 0],
      color: 2760732,
      outline: !1,
      cast: !1,
    }),
      [
        [1, 0],
        [0.74, 1],
        [0.45, 2],
      ].forEach(([D, x]) => me(x, e, 0.12 * a, l, D * a, h() * 10, 0.6 + h())));
    for (let D = 0; D < 3; D++) {
      const x = (D / 3) * Math.PI * 2 + 0.5;
      me(1, e + Math.cos(x) * 0.32 * a, 0.1 * a, l + Math.sin(x) * 0.32 * a, 0.45 * a, h() * 10, 1.2);
    }
    const b = new Xn(16751178, f, 18 * Math.sqrt(a), 2);
    return (
      b.position.set(e, 1.6 + a, l),
      i.add(b),
      J0.push({ light: b, base: f, ph: h() * 10, amt: 0.22 }),
      N(e, l, 1.2 * a),
      F && to(e, 0.73 * a, l, 5.35 * a, 1.3),
      { x: e, y: 0.9 * a, z: l, size: a }
    );
  }
  const Ge = F ? [] : [An(-5, -24, 1, 22)];
  if (!F) {
    (Rr(o, n.vc, ot, X0), to(-5, 0.67, -24, 5.75, 1.48));
    for (let l = 0; l < 7; l++) {
      const a = l * 2.4;
      me(
        l % 2,
        -5 + 0.4 * Math.cos(a),
        0.27,
        -24 + 0.35 * Math.sin(a),
        0.37 + 0.29 * Math.sin(a) ** 2,
        a,
        1.45,
      );
    }
    const e = new Xn(16759156, 23, 14, 2);
    (e.position.set(4, 3.6, -21.6), i.add(e));
  }
  if (!F)
    for (const [e, l] of [
      [3.5, 2.2],
      [1.3, 2],
    ]) {
      const a = -5 + Math.cos(e) * 2.6,
        f = -24 + Math.sin(e) * 2.6;
      (o.add(z0(0.28, 0.28, 8), n.vc, {
        matrix: X0(
          [a - (Math.sin(e) * l) / 2, 0.28, f + (Math.cos(e) * l) / 2],
          [a + (Math.sin(e) * l) / 2, 0.28, f - (Math.cos(e) * l) / 2],
        ),
        color: k.wood,
      }),
        N(a, f, 0.7));
    }
  const Rt = $r({ B: o, M: n, mat4: a0, matBetween: X0, glowWarm: ot, lamp: to, windowPane: zo });
  function En(e, l, a) {
    const f = a0([e, 0, l], [0, a, 0]);
    if (Rt) (Rt.ridge(f), Yt.ridge(f));
    else {
      const b = new oo([new Bt(-1.9, 0), new Bt(1.9, 0), new Bt(0, 2.6)]),
        D = new Ne(b, { depth: 4.4, bevelEnabled: !1 });
      (Mo(D, 0.45), o.add(D, n.tent, { parent: f, pos: [0, 0, -2.2], outline: G0 }));
      const x = new oo([new Bt(-0.8, 0), new Bt(0.8, 0), new Bt(0, 1.75)]);
      o.add(new Fo(x), n.dark, { parent: f, pos: [0, 0.01, 2.23], outline: !1, cast: !1 });
      for (const g of [-1, 1]) {
        const y = new oo([new Bt(0, 0), new Bt(g * 0.85, 0), new Bt(0, 1.8)]);
        o.add(new Fo(y), n.vc, {
          parent: f,
          pos: [g * 0.8, 0.02, 2.26],
          rot: [0, g * 0.5, 0],
          color: 11771772,
          outline: !1,
        });
      }
      o.add(z0(0.07, 0.07, 6), n.vc, {
        parent: f,
        matrix: X0([0, 2.62, -2.6], [0, 2.62, 2.6]),
        color: k.woodDark,
      });
      for (const g of [-1, 1])
        for (const y of [-1, 1])
          (o.add(z0(0.018, 0.018, 3), n.vc, {
            parent: f,
            matrix: X0([0, 2.6, g * 2.5], [y * 1.2, 0.05, g * 3.4]),
            color: 9075296,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
            o.add(z0(0.05, 0.03, 4), n.vc, {
              parent: f,
              matrix: X0([y * 1.2, -0.05, g * 3.4], [y * 1.15, 0.35, g * 3.35]),
              color: k.woodDark,
              outline: !1,
              min: 'mid',
            }));
    }
    const p = Math.sin(a),
      d = Math.cos(a);
    for (const b of [-1.3, 0, 1.3]) (N(e + p * b, l + d * b, 1.75), H(e + p * b, l + d * b, 1.7, 2.4));
  }
  function Pa(e, l, a, f, p, d, b) {
    const D = a0([e, 0, l], [0, a, 0]);
    if (Rt) (Rt.yurt(D, f), Yt.round(D, f * 1.18));
    else {
      const x = new N0(f, f * 1.05, 1.7, 14, 1, !0);
      (Mo(x, 3, 1),
        b
          ? o.add(x, n.tent, { parent: D, pos: [0, 0.85, 0], outline: G0 })
          : o.add(x, n.vc, { parent: D, pos: [0, 0.85, 0], color: p, outline: G0 }));
      const g = new V0(f * 1.18, 1.9, 14, 1, !0);
      (b
        ? o.add(Mo(g, 3, 1), n.tent, { parent: D, pos: [0, 1.7 + 0.95, 0], outline: G0 })
        : o.add(g, n.vc, { parent: D, pos: [0, 2.65, 0], color: d, outline: G0 }),
        o.add(new po(f * 1, 14), n.vc, {
          parent: D,
          pos: [0, 1.69, 0],
          rot: [Math.PI / 2, 0, 0],
          color: 2761244,
          outline: !1,
          cast: !1,
        }),
        o.add(x0(1.1, 1.5, 0.2), n.dark, { parent: D, pos: [0, 0.75, f - 0.02], outline: !1 }),
        o.add(x0(1.4, 0.18, 0.3), n.vc, { parent: D, pos: [0, 1.55, f + 0.05], color: k.woodDark }),
        o.add(z0(0.06, 0.06, 5), n.vc, {
          parent: D,
          pos: [0, 3.75, 0],
          scale: [1, 0.8, 1],
          color: k.woodDark,
        }));
    }
    (N(e, l, f + 0.3), H(e, l, f + 0.2, 3.4));
  }
  F ||
    ((n.tent.vertexColors = n.stripe.vertexColors = !0),
    En(-12.4, -26.2, Math.atan2(7, 4)),
    En(-15.6, -12.4, 0.885),
    Pa(13.5, -26.9, Math.atan2(-0.35, 1), 2.3));
  function Ta(e, l, a) {
    const f = a0([e, 0, l], [0, a, 0]),
      p = (x, g) => [e + x * Math.cos(a) + g * Math.sin(a), l - x * Math.sin(a) + g * Math.cos(a)],
      d = [
        [-2.15, -0.5, 2.92],
        [2.15, -0.5, 2.92],
        [-2.15, -2.15, 3.46],
        [2.15, -2.15, 3.46],
      ];
    for (const [x, g, y] of d) {
      o.add(z0(0.08, 0.1, 6), n.vc, { parent: f, pos: [x, y / 2, g], scale: [1, y, 1], color: k.woodDark });
      const [G, Q] = p(x, g);
      N(G, Q, 0.22);
    }
    if (Rt) (Rt.tea(f), Yt.awning(f));
    else {
      const x = Math.atan2(0.62, 1.95);
      (o.add(Mo(x0(5, 0.08, 2.3), 1.5, 1), n.stripe, {
        parent: f,
        pos: [0, 3.22, -1.32],
        rot: [x, 0, 0],
        outline: G0,
      }),
        o.add(Mo(x0(5, 0.24, 0.05), 1.5, 1), n.stripe, { parent: f, pos: [0, 2.84, -0.22] }));
    }
    if (
      (o.add(x0(4.5, 0.12, 0.12), n.vc, { parent: f, pos: [0, 2.88, -0.5], color: k.woodDark }),
      o.add(x0(4.5, 0.12, 0.12), n.vc, { parent: f, pos: [0, 3.42, -2.15], color: k.woodDark }),
      o.add(x0(4.2, 2.4, 0.08, 1.5), n.plank, { parent: f, pos: [0, 2.1, -2.2] }),
      o.add(x0(4.2, 0.6, 0.06), n.vc, { parent: f, pos: [0, 0.3, -2.2], color: k.woodDark }),
      o.add(x0(3.6, 0.08, 0.36), n.vc, { parent: f, pos: [0, 1.75, -2], color: k.wood }),
      F)
    )
      for (let x = 0; x < 7; x++) {
        const g = -1.6 + x * 0.52;
        x % 3 !== 1
          ? o.add(new N0(0.11, 0.14, 0.32, 8), n.vc, {
              parent: f,
              pos: [g, 1.95, -2],
              color: x % 2 ? 9065014 : 6262656,
            })
          : o.add(new N0(0.06, 0.045, 0.09, 8), n.vc, { parent: f, pos: [g, 1.84, -1.98], color: 14933195 });
      }
    for (let x = 0; x < 5; x++) {
      const [g, y] = p(-2 + x, -2.25);
      N(g, y, 0.35);
    }
    for (const x of [-1.4, 0, 1.4]) {
      const [g, y] = p(x, -1.3);
      H(g, y, 1.4, 3);
    }
    const b = 0.5;
    o.add(x0(2.8, 0.12, 0.95, 1.5), n.plank, { parent: f, pos: [0, 0.86, b] });
    for (const [x, g] of [
      [-1.25, b - 0.38],
      [1.25, b - 0.38],
      [-1.25, b + 0.38],
      [1.25, b + 0.38],
    ])
      o.add(x0(0.1, 0.8, 0.1), n.vc, { parent: f, pos: [x, 0.4, g], color: k.woodDark });
    o.add(x0(2.6, 0.45, 0.05), n.vc, { parent: f, pos: [0, 0.55, b + 0.45], color: 10238510, outline: !1 });
    for (const x of [-0.7, 0.1, 0.9]) {
      const [g, y] = p(x, b);
      N(g, y, 0.5);
    }
    if (F) {
      (o.add(new R0(0.17, 12, 8), n.vc, {
        parent: f,
        pos: [-0.55, 1.06, b],
        scale: [1, 0.82, 1],
        color: 6262656,
      }),
        o.add(new R0(0.06, 8, 6), n.vc, { parent: f, pos: [-0.55, 1.2, b], color: 6262656 }),
        o.add(z0(0.025, 0.04, 6), n.vc, {
          parent: f,
          matrix: X0([-0.42, 1.03, b], [-0.26, 1.16, b]),
          color: 6262656,
        }),
        o.add(new Lt(0.08, 0.02, 5, 10, Math.PI), n.vc, {
          parent: f,
          pos: [-0.7, 1.08, b],
          rot: [0, 0, Math.PI / 2],
          color: 6262656,
        }));
      for (const [x, g] of [
        [-0.1, 0.12],
        [0.18, -0.1],
        [0.45, 0.15],
        [0.75, -0.05],
      ])
        o.add(new N0(0.06, 0.045, 0.09, 8), n.vc, { parent: f, pos: [x, 0.965, b + g], color: 14933195 });
      o.add(x0(0.5, 0.06, 0.32), n.vc, { parent: f, pos: [1.05, 0.95, b], color: 6965808 });
    }
    for (const x of [-1.9, 1.9]) {
      o.add(new N0(0.26, 0.22, 0.48, 10), n.vc, { parent: f, pos: [x, 0.24, b + 0.05], color: k.woodLight });
      const [g, y] = p(x, b + 0.05);
      N(g, y, 0.3);
    }
    for (const [x, g, y] of [
      [-1.75, -1.5, 1],
      [-1.3, -1.8, 0.8],
    ])
      (o.add(new R0(0.34, 10, 8), n.vc, {
        parent: f,
        pos: [x, 0.32 * y, g],
        scale: [y, y * 1.05, y],
        color: 8079922,
      }),
        o.add(new N0(0.16 * y, 0.2 * y, 0.14, 8), n.vc, {
          parent: f,
          pos: [x, 0.66 * y, g],
          color: 6962730,
        }));
    {
      const [x, g] = p(-1.55, -1.6);
      N(x, g, 0.55);
    }
    (o.add(new N0(0.3, 0.36, 0.6, 8), n.vc, { parent: f, pos: [1.7, 0.3, -1.55], color: 9067072 }),
      F &&
        (o.add(new R0(0.2, 10, 8), n.vc, {
          parent: f,
          pos: [1.7, 0.72, -1.55],
          scale: [1, 0.8, 1],
          color: 3025448,
        }),
        o.add(z0(0.02, 0.03, 5), n.vc, {
          parent: f,
          matrix: X0([1.85, 0.7, -1.55], [2, 0.84, -1.55]),
          color: 3025448,
        })),
      o.add(x0(0.16, 0.1, 0.02), ot, { parent: f, pos: [1.7, 0.2, -1.24], outline: !1, cast: !1 }));
    {
      const [x, g] = p(1.7, -1.55);
      N(x, g, 0.42);
    }
    const D = Ue(128, 168, '#e2d2ac', '#8e2a22', '#2a1a14', '茶', `bold 104px ${Ro}`, { bw: 12, dy: 6 });
    for (const x of [1.5, 1.95])
      o.add(z0(0.012, 0.012, 3), n.vc, {
        parent: f,
        pos: [x, 2.68, -0.45],
        scale: [1, 0.36, 1],
        color: k.iron,
        outline: !1,
      });
    (o.add(x0(0.68, 0.88, 0.06), n.vc, { parent: f, pos: [1.72, 2.06, -0.45], color: k.woodDark }),
      o.add(new Gt(0.58, 0.78), dt(16777215, { map: D }), {
        parent: f,
        pos: [1.72, 2.06, -0.414],
        outline: !1,
        cast: !1,
      }));
  }
  F || Ta(9.6, -21.5, Math.PI / 4);
  const _n = new ye(
    [
      [0, 0],
      [0.42, 0],
      [0.5, 0.45],
      [0.42, 0.95],
      [0, 0.95],
    ].map(([e, l]) => new Bt(e, l)),
    12,
  );
  function on(e, l, a = 1) {
    o.add(_n, n.vc, { pos: [e, 0, l], scale: a, color: k.wood });
    for (const f of [0.18, 0.77])
      o.add(new Lt(0.46, 0.03, 4, 14), n.vc, {
        pos: [e, f * a, l],
        rot: [Math.PI / 2, 0, 0],
        scale: a,
        color: k.iron,
        outline: !1,
      });
    (N(e, l, 0.5 * a), H(e, l, 0.5 * a, 1 * a));
  }
  function xe(e, l, a, f = 0, p = 0, d = !0) {
    (o.add(new Qt(a, a, a), n.crate, { pos: [e, p + a / 2, l], rot: [0, f, 0] }),
      d && N(e, l, a * 0.68),
      p || H(e, l, a * 0.72, a));
  }
  if ((F || (Rt.drum(a0([-12.2, 0, -28.95])), N(-12.2, -28.95, 0.45), H(-12.2, -28.95, 0.45, 0.9)), !F))
    for (const [e, l] of [[11.4, -10.7]]) (Rt.crate(a0([e, 0, l], [0, -0.37, 0])), N(e, l, 0.4));
  if (!F) {
    for (const a of [-1.2, 1.2])
      o.add(z0(0.08, 0.09, 6), n.vc, { pos: [-9.6 + a, 0.9, -29.2], scale: [1, 1.8, 1], color: k.woodDark });
    for (const a of [0.55, 1.55]) o.add(x0(2.6, 0.12, 0.14), n.vc, { pos: [-9.6, a, -29.2], color: k.wood });
    for (let a = 0; a < 5; a++) {
      const f = -10.549999999999999 + a * 0.47,
        p = a === 2;
      (o.add(z0(0.035, 0.035, 5), n.vc, {
        matrix: X0([f, 0.05, -29.2 + 0.25], [f + 0.05, 2.6, -29.2 - 0.12]),
        color: k.woodLight,
      }),
        p
          ? o.add(x0(0.06, 0.45, 0.28), n.vc, { pos: [f + 0.05, 2.6, -29.2 - 0.12], color: 11580600 })
          : o.add(new V0(0.06, 0.32, 4), n.vc, { pos: [f + 0.05, 2.75, -29.2 - 0.13], color: 11580600 }),
        o.add(new R0(0.06, 6, 4), n.vc, {
          pos: [f + 0.05, 2.38, -29.2 - 0.1],
          color: k.red,
          outline: !1,
          min: 'mid',
        }));
    }
    (o.add(new N0(0.48, 0.48, 0.08, 14), n.vc, {
      pos: [-9.6 + 1.7, 0.5, -29.2 + 0.2],
      rot: [Math.PI / 2 - 0.25, 0, 0.1],
      color: k.red,
    }),
      o.add(new R0(0.12, 8, 6), n.vc, { pos: [-9.6 + 1.7, 0.52, -29.2 + 0.27], color: k.gold }),
      $0(-9.6 - 1.45, -9.6 + 2.2, -29.2 - 0.35, -29.2 + 0.65),
      H(-9.6, -29.2, 1.3, 1.6));
  }
  function en(e, l, a, f, p, d = !1) {
    const b = a0([e, 0, l], [0, a, 0]);
    (d && Rt.damaged(b, f),
      o.add(z0(0.15, 0.15, 7), n.vc, {
        parent: b,
        matrix: X0([-f / 2, 0.62, 0], [f / 2, 0.62, 0]),
        color: k.woodDark,
      }));
    const D = Math.max(2, Math.round(f / 0.55));
    for (let x = 0; x <= D; x++) {
      if (d && x === 2) continue;
      const g = -f / 2 + 0.15 + (x / D) * (f - 0.3),
        y = x % 2 ? 0.75 : -0.75,
        G = Math.cos(y),
        Q = Math.sin(y),
        n0 = 0.95;
      (o.add(z0(0.05, 0.06, 5), n.vc, {
        parent: b,
        matrix: X0([g, 0.62 - G * n0, -Q * n0], [g, 0.62 + G * n0 * 0.9, Q * n0 * 0.9]),
        color: k.wood,
      }),
        o.add(new V0(0.06, 0.26, 5), n.vc, {
          parent: b,
          pos: [g, 0.62 + G * (n0 * 0.9 + 0.1), Q * (n0 * 0.9 + 0.1)],
          rot: [y, 0, 0],
          color: k.woodLight,
          outline: !1,
        }));
    }
    if (p)
      for (let x = -f / 2 + 0.5; x <= f / 2 - 0.5 + 1e-6; x += Math.max(0.6, (f - 1) / 3)) {
        const g = e + Math.cos(a) * x,
          y = l - Math.sin(a) * x;
        Ut(g, y, 0.7) && N(g, y, 0.7);
      }
  }
  function Ia(e, l = 2, a = !0) {
    const f = new R0(0.42, 9, 6);
    for (let p = 0; p < e.length - 1; p++) {
      const [d, b] = e[p],
        [D, x] = e[p + 1],
        g = Math.hypot(D - d, x - b),
        y = Math.atan2(-(x - b), D - d);
      for (let G = 0; G < l; G++) {
        const Q = Math.max(1, Math.floor((g - (G ? 0.35 : 0)) / 0.7));
        for (let n0 = 0; n0 < Q; n0++) {
          const h0 = ((n0 + 0.5 + (G ? 0.5 : 0)) * 0.7) / g;
          if (h0 > 1) continue;
          const B0 = $t(d, D, h0),
            A0 = $t(b, x, h0);
          o.add(f, n.vc, {
            pos: [B0, 0.2 + G * 0.32, A0],
            rot: [0, y + (h() - 0.5) * 0.3, (h() - 0.5) * 0.12],
            scale: [0.95, 0.45, 0.62],
            color: (n0 + G) % 3 ? k.cloth : 12100220,
          });
        }
      }
      if (a)
        for (let G = 0.2; G < g; G += 0.8) {
          const Q = $t(d, D, G / g),
            n0 = $t(b, x, G / g);
          Ut(Q, n0, 0.5) && N(Q, n0, 0.5);
        }
    }
  }
  function Us(e, l, a, f) {
    const p = Math.hypot(a - e, f - l),
      d = -(f - l) / p,
      b = (a - e) / p;
    for (const [D, x] of [
      [0.26, 0],
      [0.7, 0.04],
      [1.12, -0.02],
    ])
      o.add(z0(0.25, 0.25, 8), n.vc, {
        matrix: X0([e + d * x, D, l + b * x], [a + d * x, D, f + b * x]),
        color: D > 1 ? k.wood : k.woodDark,
      });
    for (const D of [0.12, 0.88]) {
      const x = $t(e, a, D),
        g = $t(l, f, D);
      (o.add(z0(0.09, 0.1, 6), n.vc, {
        pos: [x + d * 0.32, 0.75, g + b * 0.32],
        scale: [1, 1.5, 1],
        color: k.woodDark,
      }),
        o.add(z0(0.07, 0.07, 5), n.vc, {
          matrix: X0([x - d * 0.9, 0.02, g - b * 0.9], [x - d * 0.1, 1.1, g - b * 0.1]),
          color: k.wood,
        }));
    }
    for (let D = 0.35; D < p; D += 0.9) {
      const x = $t(e, a, D / p),
        g = $t(l, f, D / p);
      Ut(x, g, 0.55) && N(x, g, 0.55);
    }
  }
  if (!F) {
    (en(-3.96, -28.66, Math.PI / 2 + 0.16, 2.54, !1, !0),
      $e(-6.4, 0, -29.2, 1.2, -0.1),
      Us(...So(181, 10.6), ...So(199, 10.6)));
    const [e, l] = So(181, 10.6);
    (Rt.milestone(a0([e, 0, l], [0, 0.74, -0.087])),
      Ia([So(337, 10.4), So(346, 10.8), So(355, 10.4)], 2),
      en(...So(205, 14), (-115 * Math.PI) / 180, 2.2, !0, !0),
      $e(...So(192, 12.4).flatMap((a, f) => (f ? [0, a] : [a])), 0.2, 0.1));
  }
  function Fn(e, l, a, f = !1, p = !0, d = n.plank) {
    const b = f ? a0([e, 0.62, l], [1.3, a, 0, 'YXZ']) : a0([e, 0, l], [0, a, 0]);
    if (Rt && !f) Rt.cart(b);
    else {
      o.add(x0(2.3, 0.14, 1.25, 1.5), d, { parent: b, pos: [0, 0.78, 0], color: k.wood });
      for (const D of [-1, 1])
        o.add(x0(2.3, 0.35, 0.08, 1.5), d, { parent: b, pos: [0, 1, D * 0.6], color: k.wood });
      o.add(x0(0.08, 0.35, 1.25, 1.5), d, { parent: b, pos: [1.11, 1, 0], color: k.wood });
      for (const D of [-1, 1]) {
        const x = new N0(0.55, 0.55, 0.12, 12);
        (o.add(x, n.vc, {
          parent: b,
          pos: [0.2, 0.55, D * 0.72],
          rot: [Math.PI / 2, 0, 0],
          color: k.woodDark,
        }),
          o.add(new N0(0.12, 0.12, 0.16, 8), n.vc, {
            parent: b,
            pos: [0.2, 0.55, D * 0.74],
            rot: [Math.PI / 2, 0, 0],
            color: k.iron,
          }),
          o.add(z0(0.05, 0.05, 5), n.vc, {
            parent: b,
            matrix: X0([-1, 0.85, D * 0.5], [-2.3, 0.35, D * 0.5]),
            color: k.wood,
          }));
      }
      p &&
        (o.add(new R0(0.45, 10, 8), n.vc, {
          parent: b,
          pos: [0.4, 1.08, -0.15],
          scale: [1, 0.7, 0.85],
          color: k.cloth,
        }),
        o.add(new R0(0.4, 10, 8), n.vc, {
          parent: b,
          pos: [-0.45, 1.05, 0.2],
          scale: [1, 0.7, 0.85],
          color: 12560253,
        }),
        o.add(_n, n.vc, { parent: b, pos: [0.1, 0.85, 0.3], scale: 0.55, color: k.wood }));
    }
    if (!f && a === 0) $0(e - 2.3, e + 1.25, l - 0.85, l + 0.85);
    else for (const D of [-1.6, -0.45, 0.7]) N(e + Math.cos(a) * D, l - Math.sin(a) * D, 0.85);
    H(e - Math.cos(a) * 0.2, l + Math.sin(a) * 0.2, 1.3, 1.3);
  }
  F || Fn(12.6, -12.2, 0);
  {
    const e = [];
    (e.push({ g: new Qt(0.85, 0.26, 0.85), m: a0([0, 0.13, 0]), c: 10262412 }),
      e.push({ g: new N0(0.16, 0.2, 1.05, 6), m: a0([0, 0.78, 0]), c: 10262412 }),
      e.push({ g: new Qt(0.78, 0.12, 0.78), m: a0([0, 1.33, 0]), c: 10262412 }));
    for (const [x, g] of [
      [-0.31, -0.31],
      [0.31, -0.31],
      [-0.31, 0.31],
      [0.31, 0.31],
    ])
      e.push({ g: new Qt(0.11, 0.44, 0.11), m: a0([x, 1.6, g]), c: 10262412 });
    if (!F) {
      e.push({ g: x0(0.58, 0.045, 0.58), m: a0([0, 1.6, 0]), c: 7301731 });
      for (const x of [-0.09, 0.09])
        (e.push({ g: x0(0.04, 0.44, 0.58), m: a0([x, 1.6, 0]), c: 7301731 }),
          e.push({ g: x0(0.58, 0.44, 0.04), m: a0([0, 1.6, x]), c: 7301731 }));
    }
    (e.push({ g: new V0(0.66, 0.5, 4), m: a0([0, 2.07, 0], [0, Math.PI / 4, 0]), c: 7301731 }),
      F || e.push({ g: new V0(0.55, 0.416, 4), m: a0([0, 2.17, 0], [0, Math.PI / 4, 0]), c: k.snow }),
      e.push({ g: new R0(0.1, 6, 4), m: a0([0, 2.38, 0]), c: 7301731 }));
    const f = bt(e),
      p = [],
      d = [],
      b = [];
    if (!F) for (const x of [-25.8, -18]) for (const g of [-1, 1]) b.push([jc(x) + g * 3.4, x]);
    for (const x of Se) {
      const g = (Q, n0) => [x.x + x.dx * Q * 4.9 - x.dz * n0 * 3.75, x.z + x.dz * Q * 4.9 + x.dx * n0 * 3.75],
        y = (Q) => Ut(Q[0], Q[1], 0.5),
        G = [
          [g(1, 1), g(-1, -1)],
          [g(1, -1), g(-1, 1)],
        ].find((Q) => Q.every(y));
      b.push(...(G || [g(1, 1), g(-1, -1), g(1, -1), g(-1, 1)].filter(y).slice(0, 2)));
    }
    for (const x of yt)
      for (let g = 2; g < x.pts.length - 1; g += 2) {
        const y = as(x.pts, g);
        if (!y) continue;
        const G = x.pts[g][0] + y[0] * 3.9,
          Q = x.pts[g][1] + y[1] * 3.9;
        Ut(G, Q, 0.5) &&
          !Eo(G, Q, 0.55) &&
          jt(G, Q) > Xt + 1 &&
          Math.hypot(G - Pt[0], Q - Pt[1]) > 9 &&
          b.push([G, Q]);
      }
    if (Ot)
      for (const x of vn)
        for (let g = 1; g < x.length - 1; g += 2) {
          const [y, G] = x[g],
            Q = x[g + 1][0] - x[g - 1][0],
            n0 = x[g + 1][1] - x[g - 1][1],
            h0 = 2.58 / Math.hypot(Q, n0);
          for (const B0 of [1, -1]) {
            const A0 = y + B0 * h0 * n0,
              Y = G - B0 * h0 * Q;
            if (!(
              Ze(A0, Y) < 1.88 ||
              jt(A0, Y) < Xt + 1 ||
              !Ut(A0, Y, 0.54) ||
              Eo(A0, Y, 1.1) ||
              b.some(([E, O]) => Math.hypot(A0 - E, Y - O) < 9) ||
              s0.some((E) => Math.hypot(A0 - E.x, Y - E.z) < E.r + 1)
            )) {
              b.push([A0, Y]);
              break;
            }
          }
        }
    for (const [x, g] of b)
      (p.push({ p: [x, 0, g], r: [0, h() * 0.3, 0] }),
        d.push({ p: [x, 1.6, g] }),
        to(x, 1.6, g, 3.95, F ? 1.18 : 1.48),
        N(x, g, 0.5),
        H(x, g, 0.55, 2.3));
    (o.addInst(f, n.vc, p, { outline: Ft }),
      o.addLow(bt(e.slice(0, -1).map((x) => ({ ...x, g: Mn(x.g) }))), p, G0));
    const D = F ? new Qt(0.5, 0.4, 0.5) : new Qt(0.555, 0.4, 0.555);
    (o.addInst(D, F ? ot : new To({ color: new St(6.8, 2.05, 0.28) }), d, { cast: !1 }),
      _(i, { high: null, mid: null, low: () => je(D, ot, d, { cast: !1 }) }));
  }
  if (!F) {
    const [e, l] = So(190, 6.6);
    (o.add(z0(0.12, 0.14, 6), n.vc, { pos: [e, 1.5, l], scale: [1, 3, 1], color: k.wood }),
      o.add(new V0(0.17, 0.3, 6), n.vc, { pos: [e, 3.13, l], color: k.woodDark }));
    const a = Et(256, 192),
      f = a.getContext('2d'),
      p = [],
      d = (x, g, y, G) => {
        let Q = Math.atan2(-y, g),
          n0 = !1;
        (Math.sin(Q) + Math.cos(Q) < 0 && ((Q += Math.PI), (n0 = !0)),
          p.push({ label: x, th: Q, left: n0, y: G }));
      };
    (d('臨渝關', 0, -1, 2.65),
      d('狼林', -1, 0.35, 2.2),
      d('山寨', 1, 0.35, 1.75),
      p.forEach((x, g) => {
        const y = g * 64;
        ((f.fillStyle = '#b89268'),
          f.fillRect(0, y, 256, 64),
          (f.fillStyle = 'rgba(60,40,20,0.25)'),
          f.fillRect(0, y + 60, 256, 4),
          (f.fillStyle = '#2b1a12'),
          (f.font = `bold 40px ${Ro}`),
          (f.textAlign = 'center'),
          (f.textBaseline = 'middle'),
          f.fillText(x.label, 128 + (x.left ? 18 : -18), y + 34),
          f.beginPath(),
          x.left
            ? (f.moveTo(14, y + 32), f.lineTo(44, y + 14), f.lineTo(44, y + 50))
            : (f.moveTo(242, y + 32), f.lineTo(212, y + 14), f.lineTo(212, y + 50)),
          f.fill());
      }));
    const b = Ct(a, !1),
      D = dt(16777215, { map: b });
    (p.forEach((x, g) => {
      const y = a0([e, x.y, l], [0, x.th, 0]),
        G = x.left ? -0.75 : 0.75;
      o.add(x0(1.75, 0.42, 0.08), n.vc, { parent: y, pos: [G, 0, 0], color: k.woodDark });
      const Q = new Gt(1.7, 0.4),
        n0 = Q.attributes.uv;
      for (let h0 = 0; h0 < n0.count; h0++) n0.setY(h0, 1 - (g + 1 - n0.getY(h0)) / 3);
      o.add(Q, D, { parent: y, pos: [G, 0, 0.045], outline: !1, cast: !1 });
    }),
      N(e, l, 0.3));
  }
  yield;
  const nn = F ? null : Wr(i, Io, yo),
    mt = F ? null : Cc(o, n.vc, a0, X0);
  if (!F) {
    const { x: e, z: l, r: a } = Wt,
      f = yt.find((E) => E.id === 'east') || yt[0],
      p = Math.atan2(f.pts[1][1] - l, f.pts[1][0] - e),
      d = (25 * Math.PI) / 180,
      b = ((p - Math.atan2(-5, -10)) * 180) / Math.PI,
      D = 0.7 / a,
      x = Math.floor((Math.PI * 2 - d * 2) / D),
      g = [];
    for (let E = 0; E <= x; E++) g.push(p + d + E * ((Math.PI * 2 - d * 2) / x));
    const y = g.map((E) => {
        let O = a;
        for (let v = 0; v < 40; v++) {
          const T = e + Math.cos(E) * O,
            P = l + Math.sin(E) * O;
          let A = !0;
          for (const [w, S] of Jn) Math.hypot(T - w, P - S) < 4.7 && (A = !1);
          if (A) break;
          O -= 0.15;
        }
        return O;
      }),
      G = y.map((E, O) => {
        let v = 1 / 0;
        for (let T = -5; T <= 5; T++) {
          const P = O + T;
          P >= 0 && P < y.length && (v = Math.min(v, y[P]));
        }
        return v;
      }),
      Q = G.map((E, O) => {
        let v = 0,
          T = 0;
        for (let P = -3; P <= 3; P++) {
          const A = O + P;
          A >= 0 && A < G.length && ((v += G[A]), T++);
        }
        return v / T;
      }),
      n0 = [],
      h0 = g.map((E, O) => Eo(e + Math.cos(E) * Q[O], l + Math.sin(E) * Q[O], 0.55)),
      B0 = g.map((E, O) => {
        const v = e + Math.cos(E) * Q[O],
          T = l + Math.sin(E) * Q[O];
        return Io.some((P) => {
          const A = Math.hypot(v - P.x, T - P.z),
            w = He(P, v, T);
          return (A < Ye.r + 0.5 && w > 0) || A < As(P, v, T) + 0.5;
        });
      });
    g.forEach((E, O) => {
      if (h0[O]) return;
      const v = Q[O],
        T = e + Math.cos(E) * v,
        P = l + Math.sin(E) * v,
        A = h0[O - 1] || h0[O + 1],
        w = !B0[O] && (O === 0 || O === g.length - 1 || (A && !Oo(T, P))),
        S = w ? 4.2 : 2.5 + h() * 0.9,
        W = B0[O] ? 0.6 + (S - 2.5) * 0.5 : S;
      (n0.push({
        p: [T, 0, P],
        r: [(h() - 0.5) * 0.08, h() * 6, (h() - 0.5) * 0.08],
        s: [w ? 1.25 : 0.9 + h() * 0.2, W, w ? 1.25 : 0.9 + h() * 0.2],
        c: h() < 0.5 ? 7228980 : 5980464,
      }),
        N(T, P, 0.45),
        H(T, P, 0.5, W * 1.3),
        w &&
          o.add(new R0(0.32, 8, 6), n.vc, {
            pos: [T, W * 1.32 + 0.1, P],
            scale: [1, 0.85, 1.2],
            color: k.ivory,
          }));
    });
    const A0 = new ye(
      [
        [0, 0],
        [0.34, 0],
        [0.34, 1],
        [0, 1.3],
      ].map(([E, O]) => new Bt(E, O)),
      7,
    );
    (mt.stockade(n0, e, l),
      o.addInst(A0, n.plain, n0, { outline: Ft }),
      o.addLow(
        new ye(
          [
            [0.34, 0],
            [0.34, 1],
            [0, 1.3],
          ].map(([E, O]) => new Bt(E, O)),
          5,
        ),
        n0,
        G0,
      ));
    for (let E = 0; E < g.length - 1; E += 1) {
      if (h0[E] || h0[E + 1] || B0[E] || B0[E + 1]) continue;
      const O = g[E],
        v = g[E + 1],
        T = [e + Math.cos(O) * (Q[E] + 0.3), 1.5, l + Math.sin(O) * (Q[E] + 0.3)],
        P = [e + Math.cos(v) * (Q[E + 1] + 0.3), 1.5, l + Math.sin(v) * (Q[E + 1] + 0.3)];
      o.add(z0(0.05, 0.05, 4), n.vc, { matrix: X0(T, P), color: 7035458, outline: !1, cast: !1, min: 'mid' });
    }
    const Y = (E, O) => [
      e + Math.cos(((E + b) * Math.PI) / 180) * O,
      l + Math.sin(((E + b) * Math.PI) / 180) * O,
    ];
    {
      const [E, O] = Y(-30, 8.45);
      Ge.push(An(E, O, 1.6, 11));
    }
    for (const [E, O] of [
      [-80, 8.4],
      [16, 14.6],
    ]) {
      let v = E;
      for (; v > E - 90 && Oo(...Y(v, O), 2.1);) v -= 6;
      const [T, P] = Y(v, O);
      (mt.wagon(T, P, E > 0), N(T, P, 2.1), H(T, P, 2, 3.4));
    }
    {
      const [E, O] = Y(-105.5, 9.25);
      for (const [T, P] of [
        [-0.95, -0.95],
        [0.95, -0.95],
        [-0.95, 0.95],
        [0.95, 0.95],
      ])
        o.add(z0(0.13, 0.15, 6), n.vc, {
          pos: [E + T, 2.3, O + P],
          scale: [1, 4.6, 1],
          rot: [0, 0, 0],
          color: k.woodDark,
        });
      o.add(x0(2.6, 0.2, 2.6, 1.3), n.plank, { pos: [E, 3.2, O] });
      for (const T of [-1, 1])
        (o.add(x0(2.4, 0.1, 0.1), n.vc, { pos: [E, 4.1, O + T * 0.95], color: k.wood }),
          o.add(x0(0.1, 0.1, 2.4), n.vc, { pos: [E + T * 0.95, 4.1, O], color: k.wood }),
          o.add(z0(0.05, 0.05, 4), n.vc, {
            matrix: X0([E - 0.95, 0.4, O + T * 0.95], [E + 0.95, 3, O + T * 0.95]),
            color: k.wood,
          }));
      const v = [E - 1.35, O + 1.5];
      for (const T of [-0.3, 0.3])
        o.add(z0(0.05, 0.05, 4), n.vc, {
          matrix: X0([v[0] + T, 0, v[1]], [v[0] + T, 3.3, O + 0.95]),
          color: k.wood,
        });
      for (let T = 1; T < 7; T++) {
        const P = T / 7;
        o.add(x0(0.66, 0.06, 0.06), n.vc, {
          pos: [v[0], 3.3 * P, $t(v[1], O + 0.95, P)],
          color: k.wood,
          outline: !1,
        });
      }
      (mt.watchtower(E, O), N(E, O, 1.4), H(E, O, 1.5, 4.6));
    }
    {
      const [E, O] = Y(176, 9.1);
      (o.add(z0(0.12, 0.14, 6), n.vc, { pos: [E, 3.5, O], scale: [1, 7, 1], color: 3811872 }),
        o.add(z0(0.05, 0.05, 5), n.vc, { matrix: X0([E, 6.7, O], [E + 2.1, 6.7, O]), color: 3811872 }),
        o.add(new R0(0.22, 8, 6), n.vc, { pos: [E, 7.1, O], scale: [1, 0.85, 1.25], color: k.ivory }));
      const v = Kt('#9b251b', '#e7b460', '#f2d59a', '', !0, xs);
      (Co(v, 1.9, 4.2, 1, [E + 0.1, 6.65, O], 5.3), N(E, O, 0.4));
    }
    {
      const [E, O] = Y(128, 8.3);
      (xe(E, O, 1.1, 0.4), xe(E + 1.25, O - 0.5, 0.9, -0.2), xe(E + 0.1, O + 0.05, 0.75, 0.9, 1.1, !1));
      const [v, T] = Y(110, 8.5);
      (o.add(x0(1.2, 0.6, 0.75), n.vc, { pos: [v, 0.3, T], rot: [0, 0.3, 0], color: 7027236 }),
        o.add(new N0(0.375, 0.375, 1.2, 10, 1, !1, 0, Math.PI), n.vc, {
          pos: [v, 0.6, T],
          rot: [0, 0.3, Math.PI / 2],
          color: 7027236,
        }),
        o.add(x0(1.24, 0.1, 0.79), n.vc, { pos: [v, 0.45, T], rot: [0, 0.3, 0], color: k.gold, outline: !1 }),
        N(v, T, 0.75));
      for (const [w, S] of [
        [-0.9, 0.9],
        [0.3, 1.1],
      ])
        (o.add(new R0(0.4, 10, 8), n.vc, {
          pos: [v + w, 0.28, T + S],
          scale: [1, 0.72, 0.85],
          color: 10257762,
        }),
          N(v + w, T + S, 0.38));
      const [P, A] = Y(150, 9);
      (on(P, A), on(P + 0.9, A + 0.6, 0.85));
    }
    m0(e, l, a + 1.5);
  }
  const ge = [],
    we = [],
    On = [];
  if (!F) {
    const e = [
      [xt.x, xt.z, 3.6, 2.6, 3.4, 0.2],
      [xt.x - 2.2, xt.z - 2.6, 2.6, 2.2, 2.4, 1.1],
      [xt.x - 2.5, xt.z + 2.6, 2.6, 1.9, 2.2, 2.3],
      [xt.x + 1.8, xt.z - 2.8, 1.5, 1.6, 1.4, 0.7],
      [xt.x + 2, xt.z + 2, 1.1, 1.25, 1, 1.9],
      [xt.x - 4.2, xt.z + 0.3, 2.4, 2.8, 2.4, 0.4],
    ];
    for (const [p, d, b, D, x, g] of e) {
      const y = Math.min(D, _o(p, d, Math.max(b, x) * 0.6) / 1.75);
      (On.push({ p: [p, y * 0.45, d], r: [0, g, 0], s: [b, y, x], c: 12106948 }),
        N(p, d, Math.min(b, x) * 0.95));
    }
    const l = _o(xt.x, xt.z) < 3;
    (o.add(new R0(1.5, 14, 10), n.dark, {
      pos: [xt.x + 2.85, 0.35, xt.z + 0.5],
      rot: [0, -0.35, 0],
      scale: [0.55, l ? 0.95 : 1.35, 1.4],
      outline: !1,
      cast: !1,
    }),
      ge.push({
        p: [xt.x + 2.5, l ? 1.25 : 2.4, xt.z + 0.2],
        r: [0.3, 0.8, 0.2],
        s: [1.4, l ? 0.5 : 0.7, 2.2],
        c: 16777215,
      }));
    const a = [];
    for (let p = 0; p < 14; p++) {
      const d = -0.9 + h() * 1.8,
        b = 3.6 + h() * 3,
        D = xt.x + 1 + Math.cos(d) * b,
        x = xt.z + Math.sin(d) * b;
      Math.hypot(D - Go.wolfDen[0], x - Go.wolfDen[1]) < 0.8 ||
        Eo(D, x, 0.4) ||
        a.push({ p: [D, 0.06, x], r: [Math.PI / 2, h() * 6, 0], s: 0.8 + h() * 0.5 });
    }
    const f = bt([
      { g: new N0(0.045, 0.045, 0.6, 5), c: k.ivory },
      { g: new R0(0.08, 6, 4), m: a0([0.04, 0.3, 0]), c: k.ivory },
      { g: new R0(0.08, 6, 4), m: a0([-0.04, 0.3, 0]), c: k.ivory },
      { g: new R0(0.08, 6, 4), m: a0([0.04, -0.3, 0]), c: k.ivory },
      { g: new R0(0.08, 6, 4), m: a0([-0.04, -0.3, 0]), c: k.ivory },
    ]);
    (o.addInst(f, n.vc, a, { outline: Ft, cast: !1 }),
      o.addLow(
        bt([
          { g: new N0(0.05, 0.05, 0.6, 4, 1, !0), c: k.ivory },
          { g: new R0(0.1, 4, 2), m: a0([0, 0.3, 0]), c: k.ivory },
          { g: new R0(0.1, 4, 2), m: a0([0, -0.3, 0]), c: k.ivory },
        ]),
        a,
      ));
    for (const [p, d, b] of [
      [xt.x + 4.6, xt.z - 2.4, 0.4],
      [xt.x + 6.6, xt.z + 3.2, 2.2],
    ])
      (o.add(new R0(0.22, 8, 6), n.vc, {
        pos: [p, 0.17, d],
        scale: [0.9, 0.8, 1.2],
        rot: [0, b, 0],
        color: k.ivory,
      }),
        o.add(x0(0.12, 0.08, 0.3), n.vc, {
          pos: [p + Math.sin(b) * 0.25, 0.1, d + Math.cos(b) * 0.25],
          rot: [0, b, 0],
          color: k.ivory,
        }));
    (m0(xt.x, xt.z, 6), m0(xt.x + 6.5, xt.z + 3.5, 3.2));
  }
  {
    const e = [];
    F || (i.add(Br(gt, h, Dt, o, n.vc)), Nr(Vo(gn(ao), 3.4), e, bo, Eo));
    for (let a = 0; a < (F ? 0 : 46); a++) {
      const f = h() * Math.PI * 2;
      if (Math.sin(f) < -0.6 && h() < 0.7) continue;
      const p = gt.r + 0.2 + h() * 1;
      e.push({
        p: [gt.x + Math.cos(f) * p, 0, gt.z + Math.sin(f) * p],
        r: [(h() - 0.5) * 0.3, h() * 6, (h() - 0.5) * 0.3],
        s: 0.8 + h() * 0.6,
        c: h() < 0.5 ? 11770466 : 10126418,
      });
    }
    {
      const a = It(7717);
      for (const f of qo) {
        const p =
          mo(f) === 'pond'
            ? [
                [30, 3.6],
                [95, 3.4],
                [150, 3.9],
                [215, 3.7],
                [330, 3.8],
              ]
            : mo(f) === 'marsh'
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
        for (const [d, b] of p) {
          const D = (d * Math.PI) / 180,
            x = f.x + Math.cos(D) * b,
            g = f.z + Math.sin(D) * b,
            y = 5 + ((a() * 4) | 0);
          for (let G = 0; G < y; G++) {
            const Q = x + (a() - 0.5) * 1.1,
              n0 = g + (a() - 0.5) * 1.1;
            bo(Q, n0) < 3 ||
              e.push({
                p: [Q, 0, n0],
                r: [(a() - 0.5) * 0.35, a() * 6, (a() - 0.5) * 0.35],
                s: 0.7 + a() * 0.55,
                c: mo(f) === 'marsh' ? (a() < 0.5 ? 9411162 : 8030800) : a() < 0.5 ? 11770466 : 10126418,
              });
          }
        }
      }
    }
    const l = bt([
      { g: new V0(0.03, 1.4, 3), m: a0([0, 0.7, 0]), c: 16777215 },
      { g: new V0(0.03, 1.1, 3), m: a0([0.12, 0.55, 0.05], [0, 0, -0.2]), c: 16777215 },
      { g: new V0(0.03, 1.2, 3), m: a0([-0.1, 0.6, -0.04], [0.15, 0, 0.18]), c: 16777215 },
      { g: new N0(0.055, 0.055, 0.28, 5), m: a0([0, 1.1, 0]), c: 5913124 },
    ]);
    (o.addInst(l, n.vc, e, { cast: !1 }),
      o.addLow(
        bt([
          { g: new V0(0.035, 1.4, 3, 1, !0), m: a0([0, 0.7, 0]), c: 16777215 },
          { g: new V0(0.035, 1.15, 3, 1, !0), m: a0([0.11, 0.57, 0.05], [0, 0, -0.2]), c: 16777215 },
          { g: new N0(0.055, 0.055, 0.28, 4, 1), m: a0([0, 1.1, 0]), c: 5913124 },
        ]),
        e,
      ),
      F || N(gt.x, gt.z, gt.r),
      F || m0(gt.x, gt.z, gt.r + 1.5));
  }
  yield;
  {
    let n0 = function (Y, E, O, v, T) {
      const P = -v,
        A = O,
        w = Math.atan2(-A, P);
      for (const [S, W] of [
        [-T / 2, -0.55],
        [0.5, T / 2 - 0.3],
      ]) {
        const B = Math.max(1, Math.round((W - S) / 0.62));
        for (let U = 0; U < B; U++) {
          const r0 = S + ((U + 0.5) * (W - S)) / B,
            c0 = Y + P * r0,
            K = E + A * r0;
          if (bo(c0, K) < 3) continue;
          const u0 = 0.5 + h() * 0.5 - (U === 0 || U === B - 1 ? 0.2 : 0);
          (o.add(x0((W - S) / B + 0.05, u0, 0.55), n.vc, {
            pos: [c0, u0 / 2, K],
            rot: [0, w + (h() - 0.5) * 0.08, 0],
            color: h() < 0.5 ? k.stone : k.stoneDark,
          }),
            h() < 0.55 &&
              o.add(x0((W - S) / B - 0.05, 0.08, 0.5), n.vc, {
                pos: [c0, u0 + 0.04, K],
                rot: [0, w, 0],
                color: k.snow,
                outline: !1,
                cast: !1,
                min: 'mid',
              }));
        }
        for (let U = S + 0.3; U <= W - 0.25 + 1e-6; U += 0.7) {
          const r0 = Y + P * U,
            c0 = E + A * U;
          Ut(r0, c0, 0.4) && N(r0, c0, 0.4);
        }
      }
      for (let S = 0; S < 3; S++)
        o.add(x, n.vc, {
          pos: [Y + P * (h() - 0.5) * 0.8 + O * 0.5, 0.1, E + A * (h() - 0.5) * 0.8 + v * 0.5],
          rot: [h(), h() * 6, 0],
          scale: [1.1, 0.7, 0.9],
          color: k.stoneDark,
          outline: !1,
          cast: !1,
          min: 'mid',
        });
      (H(Y, E, T * 0.45, 1), m0(Y, E, T / 2 + 0.4));
    };
    const e = (Y, E, O) => {
        const [v, T] = Y[E],
          [P, A] = Y[E + 1],
          w = Math.hypot(P - v, A - T),
          S = (P - v) / w,
          W = (A - T) / w;
        return { x: v + (P - v) * O, z: T + (A - T) * O, dx: S, dz: W, nx: -W, nz: S, L: w };
      },
      l = (Y, E, O) => [Y.x + Y.dx * E + Y.nx * O, Y.z + Y.dz * E + Y.nz * O],
      a = (Y) => Math.atan2(-Y.dz, Y.dx),
      f = (Y, E) => Math.min(...yo.map(([O, v]) => Math.hypot(Y - O, E - v))),
      p = (Y, E) => Math.hypot(Y - Pt[0], E - Pt[1]),
      d = (Y, E, O, v = 0.3) => {
        for (const T of s0) if (Math.hypot(Y - T.x, E - T.z) < T.r + O + v) return !1;
        return !0;
      },
      b = (Y, E) => {
        const O = Y + h() * (E - Y);
        return new St(O, O, O * (0.97 + h() * 0.06)).getHex();
      },
      D = [],
      x = new ke(0.3, 0),
      g = 14,
      y = Se.length ? Zr(g, Dt) : null;
    for (const Y of Se) {
      const E = { x: Y.x, z: Y.z, dx: Y.dx, dz: Y.dz, nx: -Y.dz, nz: Y.dx },
        O = a0([Y.x, 0, Y.z], [0, a(E), 0]),
        v = 8.6,
        T = 3.3;
      Ur({ B: o, vc: n.vc, deck: y, par: O, R: h, n: g, length: v, width: T, matBetween: X0 });
      for (const P of [-1, 1]) {
        for (const A of [-v / 2 + 0.35, 0, v / 2 - 0.35]) {
          const [w, S] = l(E, A, P * T);
          Ut(w, S, 0.2) && N(w, S, 0.2);
        }
        for (const A of [-1, 1]) {
          const [w, S] = l(E, A * (v / 2 + 0.35), P * (T + 0.15));
          Ut(w, S, 0.45) && N(w, S, 0.45);
        }
      }
      (H(Y.x, Y.z, 3.2, 0.5), m0(Y.x, Y.z, v / 2 + 1.2), D.push([Y.x, Y.z, 7]));
    }
    const G = F
      ? []
      : [
          ['east', 2, 0.5],
          ['west', 3, 0.55],
        ];
    for (const [Y, E, O] of G) {
      const v = yt.find((A) => A.id === Y);
      if (!v || E >= v.pts.length - 1) continue;
      const T = e(v.pts, E, O),
        P = {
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
      for (const A of [-1, 1])
        for (const [w, S, W, B] of P[A]) {
          const U = 0.92 * S,
            [r0, c0] = l(T, w, A * (uo + U + 0.15 + B));
          !Ut(r0, c0, U) ||
            jt(r0, c0) < Xt + U ||
            (we.push({
              p: [r0, S * W * 0.32, c0],
              r: [h() * 0.3, h() * 6, h() * 0.3],
              s: [S * (1 + h() * 0.15), S * W, S * (1 + h() * 0.15)],
              c: b(0.86, 1.02),
            }),
            B === 0 && w < -2 && !Oo(r0, c0, 1) && mt.marker(Y, r0, c0, 0.73 * S * W, A > 0 ? 0.83 : 1.06),
            N(r0, c0, U));
        }
      for (let A = 0; A < 6; A++) {
        const w = A % 2 ? 1 : -1,
          [S, W] = l(T, (h() - 0.5) * 9, w * (3 + h() * 0.5));
        bo(S, W) < 2.95 ||
          o.add(x, n.vc, {
            pos: [S, 0.08, W],
            rot: [h(), h() * 6, 0],
            scale: [1 + h() * 0.6, 0.6, 1 + h() * 0.4],
            color: k.stoneDark,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
      }
      D.push([T.x, T.z, 8]);
    }
    if (!F) {
      const Y = yt.find((E) => E.id === 'south');
      if (Y) {
        const E = e(Y.pts, 1, 0.5),
          O = a({ dx: E.nx, dz: E.nz }),
          v = Xr(o, n.vc, X0),
          T = [
            [3.3, 6],
            [9.2, 11.6],
            [14.8, 16],
            [-3.3, -5.9],
            [-9.1, -11.4],
          ];
        for (const [P, A] of T) {
          const w = Math.max(2, Math.round(Math.abs(A - P) / 0.5));
          for (let B = 0; B <= w; B++) {
            const U = $t(P, A, B / w);
            if (B > 0 && B < w && h() < 0.14) continue;
            const [r0, c0] = l(E, (h() - 0.5) * 0.12, U),
              K = B === 0 && Math.abs(P) < 3.5,
              u0 = K ? 3.2 : 1.5 + h() * 1 - (B === w ? 0.6 : 0),
              b0 = (h() - 0.5) * 0.16 + (B === w ? Math.sign(A - P) * 0.35 : 0),
              E0 = a0([r0, 0, c0], [b0, O, (h() - 0.5) * 0.12, 'YXZ']);
            v.stake(E0, u0, K, h() < 0.5);
          }
          v.brace(l(E, -0.21, P), l(E, -0.21, A), Math.abs(A) > 12);
          for (let B = 0; B <= 1 + 1e-6; B += 0.8 / Math.abs(A - P)) {
            const [U, r0] = l(E, 0, $t(P, A, Math.min(1, B)));
            Ut(U, r0, 0.32) && N(U, r0, 0.32);
          }
          const [S, W] = l(E, 0, (P + A) / 2);
          ((P === -9.1 || P === 3.3) && mt.wreck(S, W, O, P > 0 ? 0.87 : 1.08, _o(S, W, 1.5)),
            m0(S, W, Math.abs(A - P) / 2 + 0.6),
            H(S, W, Math.abs(A - P) / 2 + 0.4, 2));
        }
        for (const [P, A] of [
          [7.6, 0.4],
          [-7.4, -0.3],
          [12.9, 0.9],
        ]) {
          const [w, S] = l(E, 0.8, P);
          v.fallen(w, S, A);
        }
        D.push([E.x, E.z, 9]);
      }
    }
    for (const [Y, E] of Qo) for (const [O, v] of [Y, E]) D.push([O, v, 6]);
    const Q = (Y, E, O = 0) =>
        D.some(([v, T, P]) => Math.hypot(Y - v, E - T) < P + O) ||
        xo(Y, E, 2 + O) ||
        Ce(Y, E) < 3 + O ||
        (Ot && Ze(Y, E) < 2.9 + O),
      h0 = F ? [...yt, ...Yo] : yt;
    for (const Y of h0)
      for (let E = 1; E < Y.pts.length - 1; E += 2) {
        const O = as(Y.pts, E);
        if (!O) continue;
        const v = Y.pts[E][0] + O[0] * 4.4,
          T = Y.pts[E][1] + O[1] * 4.4;
        f(v, T) < 9 ||
          p(v, T) < 10 ||
          jt(v, T) < Xt + 2.5 ||
          Q(v, T, 2) ||
          !d(v, T, 2.2) ||
          (n0(v, T, O[0], O[1], 4.4),
          mt && !Oo(v, T, 1.8) && mt.marker(Y.id, v + O[1] * 1.28, T - O[0] * 1.28, 0.16, 0.83));
      }
    let B0 = 1;
    for (const Y of h0)
      for (let E = 0; E < Y.pts.length - 1; E++) {
        const O = e(Y.pts, E, 0.5);
        if (O.L < 11) continue;
        B0 = -B0;
        const [v, T] = l(O, 0, B0 * 3.7);
        if (f(v, T) < 9 || p(v, T) < 11 || jt(v, T) < Xt + 2 || Q(v, T) || !d(v, T, 1.8)) continue;
        for (let w = 0; w < 6; w++) {
          const S = -1.5 + w * 0.6,
            [W, B] = l(O, S, B0 * (3.7 + (h() - 0.5) * 0.1));
          if (bo(W, B) < 3.2) continue;
          const U = 1.2 + h() * 0.5 - (w === 5 ? 0.4 : 0);
          mt && w === 0 && !Oo(W, B, 1) && (Y.id !== 'west' || E < 3) && mt.marker(Y.id, W, B, 0, 0.78);
          const r0 = a0([W, 0, B], [B0 * 0.12, a(O), (h() - 0.5) * 0.1, 'YXZ']);
          (o.add(z0(0.12, 0.14, 5), n.vc, {
            parent: r0,
            pos: [0, U / 2, 0],
            scale: [1, U, 1],
            color: h() < 0.5 ? 7228980 : 5980464,
          }),
            o.add(new V0(0.13, 0.3, 5), n.vc, {
              parent: r0,
              pos: [0, U + 0.14, 0],
              color: 8018492,
              outline: !1,
              min: 'mid',
            }));
        }
        const P = l(O, -1.5, B0 * 3.7),
          A = l(O, 1.5, B0 * 3.7);
        (mt == null || mt.fence(Y.id, v, T, a(O), B0),
          o.add(z0(0.05, 0.05, 4), n.vc, {
            matrix: X0([P[0], 0.85, P[1]], [A[0], 0.85, A[1]]),
            color: 7035458,
            outline: !1,
            cast: !1,
            min: 'mid',
          }));
        for (const w of [-1.2, 0, 1.2]) {
          const [S, W] = l(O, w, B0 * 3.7);
          Ut(S, W, 0.3) && N(S, W, 0.3);
        }
        (m0(v, T, 2), H(v, T, 1.6, 1.5));
      }
    for (const Y of h0) {
      let E = 1,
        O = 3 + h() * 3;
      for (const v of Vo(Y.pts, 0.75)) {
        if (v.s < O) continue;
        const T = 3 + Math.floor(h() * 3);
        ((E = -E), (O = v.s + T * 0.75 + 4 + h() * 4));
        for (let P = 0; P < T; P++) {
          const A = v.x + v.dx * P * 0.75,
            w = v.z + v.dz * P * 0.75,
            S = E * (3 + h() * 0.15),
            W = A - v.dz * S,
            B = w + v.dx * S;
          bo(W, B) < 2.95 ||
            f(W, B) < 7 ||
            p(W, B) < 8.5 ||
            jt(W, B) < Xt + 1.2 ||
            Q(W, B, -2) ||
            !d(W, B, 0.3, 0) ||
            o.add(x, n.vc, {
              pos: [W, 0.07, B],
              rot: [0, h() * 6, 0],
              scale: [0.95 + h() * 0.3, 0.5, 0.75],
              color: h() < 0.3 ? k.stoneLight : k.stone,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
        }
      }
    }
    const A0 = (Y, E, O, v, T = []) => {
      for (let P = O; P < O + 8; P += 0.25)
        for (let A = Y; A <= E; A += 3) {
          const w = So(A, P);
          if (Ut(w[0], w[1], v) && T.every((S) => Math.hypot(w[0] - S[0], w[1] - S[1]) > 3)) return w;
        }
      return null;
    };
    if (!F) {
      const Y = A0(100, 116, 8.5, 0.35),
        E = A0(78, 135, 9, 0.9, Y ? [Y] : []);
      if (E) {
        const [O, v] = E,
          T = ze.yaw,
          P = a0([O, 0, v], [0, T, 0]);
        (o.add(new R0(0.85, 10, 7), n.vc, {
          parent: P,
          pos: [0, 0.22, 0],
          scale: [1, 0.42, 1.25],
          color: k.stoneDark,
        }),
          o.add(new R0(0.3, 8, 6), n.vc, {
            parent: P,
            pos: [0, 0.32, 1.1],
            scale: [0.9, 0.8, 1.1],
            color: k.stoneDark,
          }),
          o.add(x0(1.05, 1.9, 0.3), n.vc, { parent: P, pos: [0, 1.38, 0], color: k.stone }),
          o.add(x0(0.62, 1.3, 0.04), n.vc, { parent: P, pos: [0, 1.36, 0.16], color: 5920334, outline: !1 }),
          o.add(x0(1.25, 0.32, 0.42), n.vc, { parent: P, pos: [0, 2.46, 0], color: k.stoneLight }),
          o.add(x0(1.05, 0.08, 0.36), n.vc, {
            parent: P,
            pos: [0, 2.66, 0],
            color: k.snow,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
          N(O, v, 0.9),
          H(O, v, 1, 2.6));
      }
      if (Y) {
        const [O, v] = Y;
        (o.add(z0(0.13, 0.17, 6), n.vc, { pos: [O, 4, v], scale: [1, 8, 1], color: k.redDark }),
          o.add(new V0(0.2, 0.5, 6), n.vc, { pos: [O, 8.25, v], color: k.gold }),
          o.add(z0(0.05, 0.05, 5), n.vc, { matrix: X0([O, 7.6, v], [O - 1.85, 7.6, v]), color: k.woodDark }),
          o.add(z0(0.3, 0.38, 7), n.vc, { pos: [O, 0.2, v], scale: [1, 0.4, 1], color: k.stoneDark }),
          Co(
            Kt('#b3262a', '#e0b048', '#f0c860', '令', !1),
            1.6,
            3.8,
            -1,
            [O, 7.55, v],
            7.7,
            u == null ? void 0 : u.banner(),
          ),
          N(O, v, 0.35),
          H(O, v, 0.5, 8));
      }
    }
    if (!F) {
      const Y = yt.find((E) => E.id === 'south');
      if (Y) {
        const [E, O] = Y.pts[0];
        (Fn(E + 8, O + 4.6, -0.45, !0, !1),
          mt.wreck(E + 7.36, O + 4.35, -0.45, 0.95, _o(E + 7.36, O + 4.35, 1.5)),
          xe(E + 4.6, O + 6.6, 0.95, 0.5),
          xe(E + 3.3, O + 7.7, 0.8, -0.3),
          on(E + 7.8, O + 1.2, 0.9),
          en(E - 5.6, O + 5.4, 0.35, 2.6, !0),
          mt.wreck(E - 5.6, O + 5.4, 0.35, 0.72, _o(E - 5.6, O + 5.4, 1.5)));
      }
    }
  }
  yield;
  const We = [];
  {
    const e = (x, g, y) => {
        x.fillStyle = '#e4ded0';
        for (const G of [-1, 1])
          (x.beginPath(),
            x.moveTo(g + G * 22, y - 18),
            x.quadraticCurveTo(g + G * 58, y - 30, g + G * 50, y - 74),
            x.quadraticCurveTo(g + G * 44, y - 40, g + G * 14, y - 30),
            x.closePath(),
            x.fill());
        (x.beginPath(),
          x.ellipse(g, y - 6, 30, 30, 0, 0, Math.PI * 2),
          x.fill(),
          x.fillRect(g - 17, y + 14, 34, 22),
          (x.fillStyle = '#1a0d0c'));
        for (const G of [-1, 1])
          (x.beginPath(), x.ellipse(g + G * 12, y - 4, 8, 10, 0, 0, Math.PI * 2), x.fill());
        (x.beginPath(), x.moveTo(g - 4, y + 12), x.lineTo(g + 4, y + 12), x.lineTo(g, y + 4), x.fill());
        for (let G = -2; G <= 2; G++) x.fillRect(g + G * 7 - 1, y + 22, 2, 14);
        ((x.strokeStyle = '#e4ded0'),
          (x.lineWidth = 8),
          (x.lineCap = 'round'),
          x.beginPath(),
          x.moveTo(g - 44, y + 66),
          x.lineTo(g + 44, y + 112),
          x.moveTo(g + 44, y + 66),
          x.lineTo(g - 44, y + 112),
          x.stroke());
      },
      l = (x, g) => {
        const y = Kt(g, '#140b0a', '#e4ded0', '', !0, x),
          G = y.image,
          Q = G.getContext('2d'),
          n0 = It(5150);
        Q.globalCompositeOperation = 'destination-out';
        for (let h0 = 0; h0 < 9; h0++)
          (Q.beginPath(),
            Q.ellipse(10 + n0() * 90, 40 + n0() * 260, 3 + n0() * 7, 4 + n0() * 12, n0() * 3, 0, 6.283),
            Q.fill());
        (Q.beginPath(), Q.moveTo(0, 320));
        for (let h0 = 0; h0 <= 128; h0 += 8) Q.lineTo(h0, 286 + n0() * 34);
        return (
          Q.lineTo(128, 320),
          Q.closePath(),
          Q.fill(),
          (Q.globalCompositeOperation = 'source-over'),
          (y.needsUpdate = !0),
          y
        );
      },
      a = (() => {
        const x = Et(256, 256),
          g = x.getContext('2d');
        if (!F) return (Ts(g, 128, 128, 40, !0), Ct(x, !1));
        (g.translate(128, 128),
          (g.strokeStyle = '#ffffff'),
          (g.fillStyle = '#ffffff'),
          (g.lineCap = 'round'),
          (g.lineWidth = 7),
          g.beginPath(),
          g.arc(0, 0, 118, 0, 6.283),
          g.stroke(),
          (g.lineWidth = 3),
          g.beginPath(),
          g.arc(0, 0, 100, 0, 6.283),
          g.stroke(),
          (g.lineWidth = 4),
          g.beginPath(),
          g.arc(0, 0, 50, 0, 6.283),
          g.stroke());
        for (let G = 0; G < 12; G++) {
          const Q = (G / 12) * 6.283;
          (g.save(),
            g.rotate(Q),
            g.translate(0, -109),
            (g.lineWidth = 3),
            g.beginPath(),
            g.moveTo(-5, -6),
            g.lineTo(0, 6),
            g.lineTo(5, -6),
            g.moveTo(0, 6),
            g.lineTo(0, -7),
            g.stroke(),
            g.restore());
        }
        g.lineWidth = 5;
        for (let G = 0; G < 5; G++) {
          const Q = (G / 5) * 6.283 - Math.PI / 2,
            n0 = ((G + 2) / 5) * 6.283 - Math.PI / 2;
          (g.beginPath(),
            g.moveTo(Math.cos(Q) * 98, Math.sin(Q) * 98),
            g.lineTo(Math.cos(n0) * 98, Math.sin(n0) * 98),
            g.stroke());
        }
        return Ct(x, !1);
      })(),
      f = {
        east: { tex: () => l(e, '#5e1714'), seed: 1.3 },
        west: { tex: () => l(xs, '#2a1414'), seed: 4.1 },
        south: { tex: () => l(e, '#4a1210'), seed: 2.7 },
      },
      p = (x, g, y) => {
        const G = Math.atan2(y.pts[1][1] - g, y.pts[1][0] - x),
          Q = s0.filter((B0) => Math.hypot(B0.x - x, B0.z - g) < 1.5),
          n0 = [],
          h0 = (B0, A0, Y, E, O = 2.4, v = !1) => {
            for (const T of v ? [A0, A0 - 0.9, A0 + 1.1, A0 + 3, A0 + 5] : [A0, A0 - 0.9, A0 + 1.1])
              for (let P = 0; P <= (v ? 60 : 30); P++) {
                const A = G + ((B0 + (P % 2 ? 1 : -1) * Math.ceil(P / 2) * 6) * Math.PI) / 180,
                  w = x + Math.cos(A) * T,
                  S = g + Math.sin(A) * T;
                if (
                  !(bo(w, S) < E || jt(w, S) < Xt + 1) &&
                  !(Ot && Ze(w, S) < Y + 1.15) &&
                  !(
                    v &&
                    (Oo(w, S, 1.2) || Io.some((W) => He(W, w, S) > 0.5 && Math.hypot(w - W.x, S - W.z) < 19))
                  ) &&
                  !s0.some((W) => !Q.includes(W) && Math.hypot(w - W.x, S - W.z) < W.r + Y + 0.3) &&
                  !n0.some(([W, B, U]) => Math.hypot(w - W, S - B) < (U === O ? O : 2.4))
                )
                  return (n0.push([w, S, O]), [w, S]);
              }
            return null;
          };
        return {
          banners: [h0(150, 7.4, 0.5, 3.6, 6, !0), h0(-150, 7.4, 0.5, 3.6, 6, !0)].filter(Boolean),
          totems: [h0(140, 3.3, 0.4, 2.2), h0(-140, 3.3, 0.4, 2.2)].filter(Boolean),
          torches: [h0(80, 5, 0.3, 2.8), h0(-80, 5, 0.3, 2.8), h0(180, 4.6, 0.3, 2.8)].filter(Boolean),
        };
      },
      d = bt([
        { g: new R0(0.3, 10, 8), m: a0([0, 0, 0], null, [1, 0.9, 1.05]), c: k.ivory },
        { g: new Qt(0.34, 0.2, 0.3), m: a0([0, -0.22, 0.08]), c: k.ivory },
        { g: new R0(0.075, 6, 4), m: a0([-0.11, 0, 0.26]), c: k.black },
        { g: new R0(0.075, 6, 4), m: a0([0.11, 0, 0.26]), c: k.black },
        { g: new Lt(0.36, 0.07, 5, 10, Math.PI * 0.75), m: a0([-0.5, 0.12, 0], [0, 0, 0.2]), c: 13616038 },
        {
          g: new Lt(0.36, 0.07, 5, 10, Math.PI * 0.75),
          m: a0([0.5, 0.12, 0], [0, Math.PI, 0.2]),
          c: 13616038,
        },
      ]);
    let b = null;
    const D = () =>
      (b ??= bt([
        { g: new R0(0.3, 6, 4), m: a0([0, 0, 0], null, [1, 0.9, 1.05]), c: k.ivory },
        { g: new Qt(0.34, 0.2, 0.3), m: a0([0, -0.22, 0.08]), c: k.ivory },
        { g: new Qt(0.1, 0.1, 0.06), m: a0([-0.11, 0, 0.27]), c: k.black },
        { g: new Qt(0.1, 0.1, 0.06), m: a0([0.11, 0, 0.27]), c: k.black },
        { g: new Lt(0.36, 0.07, 3, 5, Math.PI * 0.75), m: a0([-0.5, 0.12, 0], [0, 0, 0.2]), c: 13616038 },
        {
          g: new Lt(0.36, 0.07, 3, 5, Math.PI * 0.75),
          m: a0([0.5, 0.12, 0], [0, Math.PI, 0.2]),
          c: 13616038,
        },
      ]));
    yt.forEach((x, g) => {
      const [y, G] = x.pts[0];
      m0(y + 4.5, G + 4.5, 3.2);
      const Q = { ...(f[x.id] || f.south), ...p(y, G, x) },
        n0 = Q.tex(),
        h0 = dt(16777215, { map: n0, side: ja, alphaTest: 0.5, emissive: 0 }),
        B0 = new eo();
      ((B0.name = 'spawn-' + x.id),
        i.add(B0),
        Q.banners.forEach(([P, A], w) => {
          const S = Math.atan2(G - A, y - P),
            W = ze.right(y - P, G - A) > 0 ? 1 : -1;
          o.add(z0(0.12, 0.15, 6), n.vc, { pos: [P, 3.7, A], scale: [1, 7.4, 1], color: 3023388 });
          const B = W * ze.downZ,
            U = -W * ze.downX;
          (o.add(z0(0.05, 0.05, 5), n.vc, {
            matrix: X0([P, 6.9, A], [P + B * 1.9, 6.9, A + U * 1.9]),
            color: 3023388,
          }),
            o.add(d, n.vc, { pos: [P, 7.65, A], rot: [0, -S + Math.PI / 2, 0], scale: 0.9, lo: D }));
          const r0 = Co(n0, 1.85, 4.3, 1, [P, 6.85, A], Q.seed + w * 2.2, h0);
          ((r0.rotation.y = -Math.atan2(U, B)),
            Ut(P, A, 0.3) && P > qt.minX - 1 && P < qt.maxX + 1 && A > qt.minZ - 1 && A < qt.maxZ + 1
              ? N(P, A, 0.3)
              : m0(P, A, 0.6));
        }),
        Q.totems.forEach(([P, A]) => {
          const w = Math.atan2(G - A, y - P),
            S = Math.min(1, (_o(P, A, 0.5) - 0.25) / 2.9);
          (o.add(z0(0.09, 0.12, 6), n.vc, { pos: [P, 1.35 * S, A], scale: [1, 2.7 * S, 1], color: 3811872 }),
            o.add(x0(1.1, 0.1, 0.1), n.vc, {
              pos: [P, 2.1 * S, A],
              rot: [0, -w + Math.PI / 2, 0.15],
              color: 3811872,
            }),
            o.add(d, n.vc, { pos: [P, 2.85 * S, A], rot: [0.15, -w + Math.PI / 2, 0], lo: D }));
          for (const W of [-1, 1])
            o.add(x0(0.14, 0.9 * S, 0.03), n.vc, {
              pos: [
                P + Math.cos(w + Math.PI / 2) * W * 0.5,
                1.6 * S,
                A + Math.sin(w + Math.PI / 2) * W * 0.5,
              ],
              rot: [0, -w, 0.1 * W],
              color: W > 0 ? 8003096 : 2759190,
              outline: !1,
              cast: !1,
            });
          (o.add(z0(0.25, 0.32, 7), n.vc, { pos: [P, 0.1, A], scale: [1, 0.2, 1], color: 4867136 }),
            m0(P, A, 0.8));
        }));
      const A0 = Q.torches.map(
          ([P, A]) => (
            o.add(z0(0.07, 0.09, 5), n.vc, { pos: [P, 1.05, A], scale: [1, 2.1, 1], color: 3811872 }),
            o.add(new N0(0.26, 0.14, 0.32, 8, 1, !0), n.vc, { pos: [P, 2.2, A], color: k.iron, outline: Ft }),
            o.add(new po(0.24, 8), ot, {
              pos: [P, 2.32, A],
              rot: [-Math.PI / 2, 0, 0],
              outline: !1,
              cast: !1,
            }),
            m0(P, A, 0.5),
            [P, 2.28, A]
          ),
        ),
        Y = A0.map(() => h() * 10),
        E = () => T.a;
      A0.forEach((P, A) =>
        [
          [1, 0],
          [0.72, 1],
          [0.42, 2],
        ].forEach(([w, S]) => me(S, P[0], P[1], P[2], 0.5 * w, Y[A], 0.9, null, E)),
      );
      const O = new To({
          map: a,
          color: 0,
          transparent: !0,
          blending: Ha,
          depthWrite: !1,
          polygonOffset: !0,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
        v = new vt(new Gt(6.4, 6.4), O);
      ((v.rotation.x = -Math.PI / 2),
        v.position.set(y, 0.04, G),
        (v.visible = !1),
        B0.add(v),
        m0(y, G, Sn + 0.8));
      const T = {
        x: y,
        z: G,
        lane: x.id,
        on: !1,
        incoming: !1,
        a: 0,
        dirty: !0,
        update(P, A) {
          const w = T.on ? (!F && T.incoming ? 0.24 : 1) : 0;
          T.a !== w && ((T.a += Math.sign(w - T.a) * Math.min(Math.abs(w - T.a), P * 2.5)), (T.dirty = !0));
          const S = T.a,
            W = 0.78 + 0.22 * Math.sin(A * 5.2 + g);
          if (T.dirty || S > 0) {
            const B = S * W;
            (h0.emissive.setRGB((F ? 2.4 : 0.21) * B, (F ? 0.1 : 0.036) * B, (F ? 0.04 : 0.009) * B),
              O.color.setRGB((F ? 2.6 : 0.86) * B, (F ? 0.22 : 0.17) * B, (F ? 0.1 : 0.035) * B),
              (v.visible = S > 0.01),
              F && (v.rotation.z = A * 0.25),
              (T.dirty = !1));
          }
        },
      };
      We.push(T);
    });
  }
  yield;
  let Rn = null;
  F &&
    ((Rn = jr({
      standard: c == null ? void 0 : c.standard,
      root: i,
      R: h,
      detail: M,
      B: o,
      M: n,
      C: k,
      toon: dt,
      onDetail: R,
      blob: H,
      solid: N,
      reserve: m0,
      makeBanner: Co,
      bannerTex: Kt,
      textBoard: Ue,
      glowWarm: ot,
      mat4: a0,
      matBetween: X0,
      mergeGeos: bt,
      boxGeo: x0,
      roofGeo: ho,
      cylY: z0,
      canvasTex: Ct,
      makeCanvas: Et,
      fire: An,
      fires: Ge,
      ridgeTent: En,
      roundTent: Pa,
      teaStall: Ta,
      barrel: on,
      crate: xe,
      cart: Fn,
      sandbags: Ia,
      chevaux: en,
      laneOK: Ut,
      SHOPS: Qe,
      HERO_SPAWN: io,
      NPC: De,
      ISLE: Zt,
      BRIDGE_ENDS: Qo,
      WATER: vc,
      occupied: s0,
      circles: $,
      outlineThin: Ft,
      outlineMed: G0,
    })),
    yield,
    Hr({
      birches: c == null ? void 0 : c.birches,
      THREE: jn,
      root: i,
      R: h,
      rng: It,
      detail: M,
      B: o,
      M: n,
      T: rt,
      C: k,
      toon: dt,
      part: Ho,
      instanced: je,
      variant: _,
      lowSwap: z,
      onDetail: R,
      blob: H,
      solid: N,
      solidBox: $0,
      reserve: m0,
      flick: J0,
      banners: j0,
      makeBanner: Co,
      bannerTex: Kt,
      textBoard: Ue,
      addFlame: me,
      smallFire: Zo,
      mat4: a0,
      matBetween: X0,
      mergeGeos: bt,
      boxGeo: x0,
      roofGeo: ho,
      rockGeo: vs,
      pineGeo: hl,
      canvasTex: Ct,
      makeCanvas: Et,
      iceTex: il,
      laneOK: Ut,
      laneDist: bo,
      inClearZone: Eo,
      tallCap: _o,
      segDist: Bo,
      LANES: yt,
      GATES: wt,
      CAMPS: qo,
      COURT: Pt,
      SPAWN_PTS: yo,
      LAKE: gt,
      ISLE: Zt,
      BOUNDS: qt,
      WALL_Z: Mt,
      occupied: s0,
      circles: $,
      boxes: o0,
      glowWarm: ot,
      simplifyGeo: Mn,
      cylY: z0,
      roadDist: no,
      tieredGeos: I,
    }));
  function an(e, l, a, f) {
    if (
      no(e, l) < f ||
      (Ot && Ze(e, l) < 1.66 + a) ||
      !Ut(e, l, a + 0.6) ||
      Math.hypot(e - At.x, l - At.z) < At.r + 1 + a ||
      Math.hypot(e - Wt.x, l - Wt.z) < Wt.r + 1.5 + a ||
      (!F && l < -29 && Math.abs(e) < Wo.halfWidth + 4) ||
      (F && (xo(e, l, a + 0.8) || Ce(e, l) < a + 1.5 || ns(e, l, a + 1))) ||
      jt(e, l) < Xt + a + 0.4
    )
      return !1;
    for (const [p, d] of Jn) if (Math.hypot(e - p, l - d) < 4 + a + 0.2) return !1;
    for (const [p, d] of rs) if (Math.hypot(e - p, l - d) < 3 + a) return !1;
    for (const p of s0) if (Math.hypot(e - p.x, l - p.z) < p.r + a + 0.6) return !1;
    for (const p of o0)
      if (Math.hypot(e - vo(e, p.minX, p.maxX), l - vo(l, p.minZ, p.maxZ)) < a + 0.8) return !1;
    return !0;
  }
  const Be = (e, l) => e > qt.minX - 1 && e < qt.maxX + 1 && l > qt.minZ - 1 && l < qt.maxZ + 1;
  (yield, Ot && (C = It(3051395533)));
  const Lo = [],
    ee = [],
    Ao = [],
    sn = (e, l, a, f, p) => {
      const d = { p: [e, 0, l], r: [0, h() * Math.PI * 2, 0], s: f, c: p };
      Oo(e, l, 1.7 * f) ||
        (F && (Ca(e, l, f) || Da(e, l, f))) ||
        ((a === 0 ? Lo : a === 1 ? ee : Ao).push(d),
        Be(e, l) ? N(e, l, 0.6 * Math.max(1, f)) : m0(e, l, 1.2));
    };
  function Da(e, l, a) {
    return [{ x: Pt[0], z: Pt[1], r: Bc }, io].some((f) => {
      const p = e - f.x,
        d = l - f.z,
        b = (p + d) * Math.SQRT1_2,
        D = (p - d) * Math.SQRT1_2;
      return b > -f.r && b < f.r + 6.6 * a && Math.abs(D) < f.r + 1.7 * a;
    });
  }
  function Ca(e, l, a) {
    return qo.some((f) => {
      const p = e - f.x,
        d = l - f.z,
        b = Math.hypot(p, d);
      return b < f.r + 5 + 1.7 * a && (p + d) / (Math.SQRT2 * (b || 1)) > 0.35;
    });
  }
  const ne = (e, l) => {
    const a = e + h() * (l - e);
    return new St(a, a, a * (0.97 + h() * 0.06));
  };
  for (let e = -55; e <= -13; e += 2.9)
    for (let l = 1; l <= 44; l += 2.9) {
      const a = e + (h() - 0.5) * 2.2,
        f = l + (h() - 0.5) * 2.2;
      an(a, f, 0.7, 5) && (h() < 0.12 || sn(a, f, h() < 0.9 ? 0 : 2, 0.9 + h() * 0.45, ne(0.82, 1)));
    }
  {
    let e = 0,
      l = 0;
    for (; e < 26 && l++ < 4e3;) {
      const a = -54 + h() * 108,
        f = -33 + h() * 87;
      if ((a < -13 && f > 0 && f < 45) || !an(a, f, 0.7, 5)) continue;
      let p = !1;
      for (const D of [...Lo, ...ee, ...Ao])
        if (Math.hypot(D.p[0] - a, D.p[2] - f) < 6) {
          p = !0;
          break;
        }
      if (p) continue;
      const d = h(),
        b = d < 0.6 ? 0 : d < 0.85 ? 1 : 2;
      (sn(a, f, b, 0.85 + h() * 0.4, b === 1 ? ne(0.85, 1.05) : ne(0.82, 1)), e++);
    }
  }
  Ot &&
    qr(
      (e, l, a, f) => {
        Math.abs(e) > 78.75 ||
          l < -31 ||
          l > 91 ||
          Math.hypot(e, l + 6) < 8.65 ||
          Da(e, l, f) ||
          Ca(e, l, f) ||
          Oo(e, l, 1.7 * f) ||
          (an(e, l, Math.max(0.92, 0.83 * f), 3.36 + 0.66 * f) && sn(e, l, a, f, ne(0.84, 1.02)));
      },
      F ? ua.groves : void 0,
    );
  const La = Ot ? 103 : 82,
    Aa = Ot ? 4.1 : 3.3;
  for (let e = -La; e <= La; e += Aa)
    for (let l = -30; l <= (Ot ? 110 : 84); l += Aa) {
      const a = e + (h() - 0.5) * 2.6,
        f = l + (h() - 0.5) * 2.6,
        p = Math.abs(a);
      if (
        !(Ot ? p >= 83 || f >= 96 : (a < 0 ? p >= 58 : p >= 60) || f >= 60) ||
        f < -24 ||
        no(a, f) < 4 ||
        h() < 0.12
      )
        continue;
      const b = h(),
        D = b < 0.82 ? 0 : b < 0.94 ? 1 : 2;
      sn(a, f, D, 1 + h() * 0.55, ne(0.78, 1));
    }
  yield;
  const Uo = (Rt == null ? void 0 : Rt.emitters) ?? [];
  if (he)
    for (let e = 0; e < Lo.length; e += 6) {
      const {
        p: [l, , a],
        s: f,
      } = Lo[e];
      Be(l, a) && Uo.push({ x: l, y: 3.7 * f, z: a, kind: 'bough' });
    }
  const Ea = [];
  {
    const e = It(6151),
      l = new Set(s0.filter((v) => kn.some((T) => v.x === T.x && v.z === T.z))),
      a = new Set($.map((v) => `${v.x},${v.z},${v.r}`)),
      f = (v, T, P, A = !1, w = !1) =>
        Ut(v, T, P, 0.1) &&
        !Eo(v, T, P + 0.05) &&
        (A || jt(v, T) > Xt + P + 0.2) &&
        (!Ot || Ze(v, T) > P + 1.15) &&
        !s0.some(
          (S) =>
            !l.has(S) &&
            !(w && S.r >= 5 && !a.has(`${S.x},${S.z},${S.r}`)) &&
            Math.hypot(v - S.x, T - S.z) < S.r + P + 0.15,
        ) &&
        !o0.some((S) => Ee(v, T, S) < P + 0.3) &&
        v > qt.minX - 4 &&
        v < qt.maxX + 4 &&
        T > qt.minZ &&
        T < qt.maxZ + 4,
      p = (v, T, P, A, w = 60, S = !1) => {
        for (const W of [P, P + 0.6, P + 1.2])
          for (let B = 0; B <= w / 5; B++)
            for (const U of B ? [1, -1] : [1]) {
              const r0 = ((T + U * B * 5) * Math.PI) / 180,
                c0 = v.x + Math.cos(r0) * W,
                K = v.z + Math.sin(r0) * W;
              if (f(c0, K, A, S)) return [c0, K, r0];
            }
        return null;
      },
      d = (v, T, P) => new Qt(v, T, P),
      b = (v, T, P) => ({
        par: a0([v, 0, T], [0, P, 0]),
        w: (A, w) => [v + A * Math.cos(P) + w * Math.sin(P), T - A * Math.sin(P) + w * Math.cos(P)],
      }),
      D = {
        herb: ['藥鋪', '#24452e', '#d8b866', '#f0dca0'],
        book: ['書坊', '#1f2e58', '#d8ae4a', '#ecc764'],
        arms: ['兵器', '#2a1c18', '#c0392b', '#e8d5a8'],
      },
      x = (() => {
        const v = Et(256, 288),
          T = v.getContext('2d');
        return (
          Object.values(D).forEach(([P, A, w, S], W) => {
            const B = W * 96;
            ((T.fillStyle = A),
              T.fillRect(0, B, 256, 96),
              (T.strokeStyle = w),
              (T.lineWidth = 8),
              T.strokeRect(4, B + 4, 248, 88),
              (T.strokeStyle = w),
              (T.globalAlpha = 0.5),
              (T.lineWidth = 2),
              T.strokeRect(14, B + 14, 228, 68),
              (T.globalAlpha = 1),
              (T.fillStyle = S),
              (T.font = `bold 60px ${Ro}`),
              (T.textAlign = 'center'),
              (T.textBaseline = 'middle'),
              T.fillText(P, 128, B + 51));
          }),
          Ct(v, !1)
        );
      })(),
      g = dt(16777215, { map: x }),
      y = (v, T, P) => {
        const A = Object.keys(D).indexOf(v),
          w = new Gt(T, P),
          S = w.attributes.uv;
        for (let W = 0; W < S.count; W++) S.setY(W, 1 - (A + 1 - S.getY(W)) / 3);
        return w;
      },
      G = (v, T, P, A, w, S, W = 1.5, B = 0.56) => {
        const U = a0([P, A, w], [0, S, 0]).premultiply(v);
        (o.add(d(W + 0.14, B + 0.14, 0.08), n.vc, {
          parent: U,
          color: D[T][2] === '#c0392b' ? 7216664 : k.goldDark,
          olLo: G0,
        }),
          o.add(y(T, W, B), g, { parent: U, pos: [0, 0, 0.045], outline: !1, cast: !1, chunk: '0,0' }));
      },
      Q = (v, T, P, A, w, S, W, B, U, r0 = k.woodDark, c0 = null, K = null) => {
        (o.add(z0(0.1, 0.13, 6), n.vc, { pos: [v, P / 2, T], scale: [1, P, 1], color: r0 }),
          o.add(z0(0.22, 0.28, 7), n.vc, {
            pos: [v, 0.12, T],
            scale: [1, 0.24, 1],
            color: k.stoneDark,
            min: 'mid',
          }));
        const u0 = Math.hypot(A, w) || 1,
          b0 = A / u0,
          E0 = w / u0;
        (o.add(z0(0.045, 0.045, 5), n.vc, {
          matrix: X0([v, P - 0.35, T], [v + b0 * (W + 0.25), P - 0.35, T + E0 * (W + 0.25)]),
          color: r0,
        }),
          c0 ? c0(v, P, T) : o.add(new V0(0.15, 0.5, 6), n.vc, { pos: [v, P + 0.22, T], color: k.gold }));
        const L0 = ze.down(-E0, b0) > 0,
          O0 = Co(S(L0), W, B, L0 ? 1 : -1, [v + b0 * 0.12, P - 0.4, T + E0 * 0.12], U);
        O0.rotation.y = L0 ? -Math.atan2(E0, b0) : -Math.atan2(-E0, -b0);
        const [Z0, p0] = K ?? [v, T];
        (N(Z0, p0, 0.22), H(Z0, p0, 0.4, P));
      },
      n0 = (v, T, P, A, w, S, W = k.woodDark) => {
        (o.add(new R0(0.34, 10, 7), n.vc, {
          parent: v,
          pos: [T, P + 0.32 * w, A],
          scale: [w, w * 1.08, w],
          color: S,
        }),
          o.add(new N0(0.17 * w, 0.21 * w, 0.12 * w, 8), n.vc, {
            parent: v,
            pos: [T, P + 0.66 * w, A],
            color: W,
            min: 'mid',
          }));
      },
      h0 = (v, T, P, A, w, S = 14263361) => {
        (o.add(new R0(0.2, 9, 7), n.vc, { parent: v, pos: [T, P + 0.2 * w, A], scale: w, color: S }),
          o.add(new R0(0.13, 8, 6), n.vc, { parent: v, pos: [T, P + 0.47 * w, A], scale: w, color: S }),
          o.add(z0(0.03, 0.03, 4), n.vc, {
            parent: v,
            pos: [T, P + 0.63 * w, A],
            scale: [w, 0.12 * w, w],
            color: 7031338,
            outline: !1,
            cast: !1,
            min: 'mid',
          }));
      };
    for (const v of Qe) {
      const [T, P] = zn(v),
        A = Math.atan2(T, P);
      if ((Ea.push({ ...v, f: +A.toFixed(4) }), v.id === 'herb')) {
        const { par: w, w: S } = b(v.x, v.z, A),
          W = 4160846,
          B = 6266467,
          U = 7228980;
        for (const [p0, U0, tt] of [
          [-2.1, -1, 2.55],
          [2.1, -1, 2.55],
          [-2.1, -3.05, 3.15],
          [2.1, -3.05, 3.15],
        ])
          (o.add(z0(0.09, 0.11, 6), n.vc, {
            parent: w,
            pos: [p0, tt / 2, U0],
            scale: [1, tt, 1],
            color: k.woodDark,
          }),
            N(...S(p0, U0), 0.18));
        if (Rt) Rt.herbs(w);
        else {
          const p0 = Math.atan2(0.6, 2.05);
          o.add(d(4.9, 0.07, 2.5), n.vc, {
            parent: w,
            pos: [0, 2.9, -2.02],
            rot: [p0, 0, 0],
            color: W,
            olLo: G0,
          });
          for (let U0 = 0; U0 < 4; U0++)
            o.add(d(0.5, 0.02, 2.5), n.vc, {
              parent: w,
              pos: [-1.8 + U0 * 1.2, 2.94, -2.02],
              rot: [p0, 0, 0],
              color: B,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
          (o.add(d(4.9, 0.36, 0.05), n.vc, { parent: w, pos: [0, 2.48, -0.8], color: W }),
            o.add(d(4.9, 0.06, 0.07), n.vc, {
              parent: w,
              pos: [0, 2.32, -0.79],
              color: 14206346,
              outline: !1,
              cast: !1,
            }));
          for (let U0 = 0; U0 < 9; U0++)
            o.add(new V0(0.05, 0.22, 4), n.vc, {
              parent: w,
              pos: [-2.2 + U0 * 0.55, 2.18, -0.78],
              rot: [Math.PI, 0, 0],
              color: 14206346,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
        }
        (o.add(d(4.9, 0.12, 0.12), n.vc, { parent: w, pos: [0, 2.6, -1], color: k.woodDark }),
          o.add(d(4.3, 2.75, 0.1), n.vc, { parent: w, pos: [0, 1.38, -3.12], color: U }),
          o.add(d(2.1, 1.5, 0.5), n.vc, { parent: w, pos: [-1, 0.75, -2.82], color: 8016948, olLo: G0 }));
        for (let p0 = 0; p0 < 4; p0++)
          for (let U0 = 0; U0 < 3; U0++)
            (o.add(d(0.44, 0.38, 0.03), n.vc, {
              parent: w,
              pos: [-1.73 + p0 * 0.49, 0.32 + U0 * 0.44, -2.56],
              color: (p0 + U0) % 2 ? 10187081 : 10845264,
              outline: !1,
              cast: !1,
            }),
              o.add(new R0(0.035, 5, 4), n.vc, {
                parent: w,
                pos: [-1.73 + p0 * 0.49, 0.32 + U0 * 0.44, -2.53],
                color: k.gold,
                outline: !1,
                cast: !1,
                min: 'mid',
              }));
        for (const p0 of [1.75, 2.35])
          o.add(d(4, 0.07, 0.38), n.vc, { parent: w, pos: [0, p0, -2.95], color: k.wood });
        o.add(d(1.8, 0.07, 0.38), n.vc, { parent: w, pos: [1.05, 1.1, -2.95], color: k.wood });
        const r0 = [8367770, 9065014, 14274740, 6262656, 8079922];
        for (const [p0, U0] of [
          [1.79, 7],
          [2.39, 7],
        ])
          for (let tt = 0; tt < U0; tt++) {
            const e0 = -1.75 + tt * 0.58;
            (tt + U0 + Math.round(p0 * 10)) % 3 === 0
              ? h0(w, e0, p0, -2.92, 0.62)
              : o.add(new N0(0.12, 0.14, 0.32, 8), n.vc, {
                  parent: w,
                  pos: [e0, p0 + 0.16, -2.92],
                  color: r0[(tt * 3 + U0) % r0.length],
                });
          }
        for (let p0 = 0; p0 < 3; p0++)
          o.add(new N0(0.13, 0.15, 0.36, 8), n.vc, {
            parent: w,
            pos: [0.5 + p0 * 0.5, 1.32, -2.92],
            color: r0[(p0 + 2) % 5],
          });
        (o.add(d(3.4, 0.9, 0.68), n.vc, { parent: w, pos: [0, 0.45, -1.55], color: 8016948, olLo: G0 }),
          o.add(d(3.6, 0.08, 0.82), n.vc, { parent: w, pos: [0, 0.94, -1.55], color: k.woodLight }),
          o.add(d(3, 0.52, 0.03), n.vc, { parent: w, pos: [0, 0.6, -1.2], color: W, outline: !1, cast: !1 }),
          o.add(d(3, 0.05, 0.035), n.vc, {
            parent: w,
            pos: [0, 0.34, -1.19],
            color: 14206346,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
          o.add(new N0(0.17, 0.13, 0.2, 9), n.vc, { parent: w, pos: [-1.1, 1.08, -1.5], color: 9078396 }),
          o.add(z0(0.035, 0.05, 5), n.vc, {
            parent: w,
            matrix: X0([-1.1, 1.1, -1.5], [-0.95, 1.42, -1.42]),
            color: 9078396,
            min: 'mid',
          }));
        for (const [p0, U0] of [
          [-0.45, 14933195],
          [-0.25, 14206878],
          [0.05, 14933195],
        ])
          o.add(d(0.2, 0.08, 0.16), n.vc, {
            parent: w,
            pos: [p0, 1.02, -1.42],
            rot: [0, p0 * 2, 0],
            color: U0,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        (o.add(z0(0.02, 0.02, 4), n.vc, {
          parent: w,
          pos: [0.6, 1.28, -1.6],
          scale: [1, 0.6, 1],
          color: k.woodDark,
          min: 'mid',
        }),
          o.add(z0(0.015, 0.015, 4), n.vc, {
            parent: w,
            matrix: X0([0.25, 1.5, -1.6], [0.95, 1.6, -1.6]),
            color: k.woodDark,
            min: 'mid',
          }),
          o.add(new N0(0.13, 0.13, 0.025, 8), n.vc, {
            parent: w,
            pos: [0.3, 1.2, -1.6],
            color: k.gold,
            min: 'mid',
          }));
        for (let p0 = 0; p0 < 3; p0++)
          o.add(new V0(0.08, 0.42, 5), n.vc, {
            parent: w,
            pos: [1.05 + p0 * 0.2, 1.03, -1.6 + p0 * 0.05],
            rot: [0, 0.3 * p0, Math.PI / 2],
            color: [7311178, 9083474, 10123850][p0],
            outline: !1,
            cast: !1,
          });
        for (const p0 of [-1.1, 0, 1.1]) N(...S(p0, -1.55), 0.5);
        for (const p0 of [-1.4, 0, 1.4]) N(...S(p0, -2.85), 0.45);
        const c0 = 3.15;
        for (const p0 of [-0.8, -2.8])
          for (const U0 of [-1, 1])
            o.add(z0(0.05, 0.06, 5), n.vc, {
              parent: w,
              matrix: X0([c0 + U0 * 0.45, 0, p0], [c0, 2.15, p0]),
              color: k.wood,
            });
        for (const [p0, U0] of [
          [2.05, 0],
          [1.45, 0.18],
        ])
          o.add(z0(0.04, 0.04, 5), n.vc, {
            parent: w,
            matrix: X0([c0 + U0, p0, -0.65], [c0 + U0, p0, -2.95]),
            color: k.woodLight,
          });
        const K = [7311178, 9083474, 10123850, 8018544, 6257220, 10521168];
        for (const [p0, U0, tt] of [
          [2.05, 0, 6],
          [1.45, 0.18, 5],
        ])
          for (let e0 = 0; e0 < tt; e0++) {
            const w0 = -0.85 - e0 * (2 / (tt - 1)),
              l0 = K[(e0 * 2 + tt) % K.length];
            (o.add(new V0(0.11, 0.48, 5), n.vc, {
              parent: w,
              pos: [c0 + U0, p0 - 0.3, w0],
              rot: [Math.PI, e0, 0],
              color: l0,
              outline: !1,
              cast: !1,
            }),
              o.add(z0(0.03, 0.03, 4), n.vc, {
                parent: w,
                pos: [c0 + U0, p0 - 0.05, w0],
                scale: [1, 0.08, 1],
                color: 11770466,
                outline: !1,
                cast: !1,
                min: 'mid',
              }));
          }
        for (const p0 of [-0.9, -1.85, -2.75]) N(...S(c0, p0), 0.42);
        for (const [p0, U0] of [
          [-1.3, 0.55],
          [-2.3, 0.4],
        ])
          (o.add(new N0(0.42, 0.42, 0.06, 12), n.vc, {
            parent: w,
            pos: [c0 + 0.75, U0, p0],
            rot: [0, 0, 1.25],
            color: 11770466,
            min: 'mid',
          }),
            o.add(new N0(0.34, 0.34, 0.07, 10), n.vc, {
              parent: w,
              pos: [c0 + 0.77, U0, p0],
              rot: [0, 0, 1.25],
              color: 8227402,
              outline: !1,
              cast: !1,
              min: 'mid',
            }));
        (n0(w, -2.85, 0, -1.25, 1.25, 8079922),
          n0(w, -2.95, 0, -2.3, 1.05, 7315084, 5140064),
          n0(w, -2.55, 0, -3.15, 0.85, 9065014));
        for (const [p0, U0] of [
          [-1.25, 0.5],
          [-2.3, 0.45],
          [-3.15, 0.36],
        ])
          N(...S(-2.88, p0), U0);
        for (const [p0, U0] of [
          [-2.35, -0.25],
          [2.3, 0.15],
        ])
          (o.add(new N0(0.36, 0.3, 0.24, 10), n.vc, { parent: w, pos: [p0, 0.12, U0], color: 11044430 }),
            o.add(new R0(0.3, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), n.vc, {
              parent: w,
              pos: [p0, 0.2, U0],
              scale: [1, 0.45, 1],
              color: p0 < 0 ? 7311178 : 10119738,
              outline: !1,
              cast: !1,
            }));
        (o.add(z0(0.012, 0.012, 3), n.vc, {
          parent: w,
          pos: [-2.1, 2.05, -0.8],
          scale: [1, 0.5, 1],
          color: k.red,
          outline: !1,
          cast: !1,
        }),
          h0(w, -2.1, 1.1, -0.8, 1.55, 14263361),
          o.add(z0(0.05, 0.05, 4), n.vc, {
            parent: w,
            pos: [-2.1, 1.82, -0.8],
            scale: [1, 0.12, 1],
            color: k.red,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
          G(w, 'herb', 0, 3.42, -0.95, 0, 1.6, 0.6),
          o.add(d(0.07, 0.4, 0.07), n.vc, {
            parent: w,
            pos: [-0.6, 3.05, -0.95],
            color: k.woodDark,
            outline: !1,
            cast: !1,
          }),
          o.add(d(0.07, 0.4, 0.07), n.vc, {
            parent: w,
            pos: [0.6, 3.05, -0.95],
            color: k.woodDark,
            outline: !1,
            cast: !1,
          }));
        const [u0, b0] = S(-2.85, -3.75),
          [E0, L0] = S(-3.85, -3.75);
        Q(
          u0,
          b0,
          6.2,
          E0 - u0,
          L0 - b0,
          (p0) => Kt('#2d5a39', '#d8c58a', '#f2e6b8', '藥', p0),
          1.5,
          3.4,
          3.3,
        );
        const [O0, Z0] = S(0, -2);
        H(O0, Z0, 2.6, 3);
      } else if (v.id === 'book') {
        const [w, S] = F ? la(v) : [8.9, -28],
          { par: W, w: B } = b(w, S, 0),
          U = F ? W : a0([w + 0.38, 0, S - 0.51], [0, Math.PI / 4, 0], [0.87, 1, 0.87]);
        (o.add(d(3.5, 0.22, 3), n.vc, { parent: U, pos: [0, 0.11, 0], color: 9275260, olLo: G0 }),
          o.add(d(1.4, 0.12, 0.4), n.vc, { parent: U, pos: [-0.7, 0.06, 1.68], color: 9275260 }));
        for (const [K, u0] of [
          [-1.42, -1.22],
          [1.42, -1.22],
          [-1.42, 1.22],
          [1.42, 1.22],
        ])
          o.add(z0(0.12, 0.14, 8), n.vc, { parent: U, pos: [K, 1.38, u0], scale: [1, 2.5, 1], color: k.red });
        for (const K of [-1.22, 1.22])
          o.add(d(3.1, 0.22, 0.22), n.vc, { parent: U, pos: [0, 2.6, K], color: k.red });
        for (const K of [-1.42, 1.42])
          o.add(d(0.22, 0.22, 2.7), n.vc, { parent: U, pos: [K, 2.6, 0], color: k.red });
        (o.add(d(3.3, 0.06, 0.26), n.vc, {
          parent: U,
          pos: [0, 2.45, 1.22],
          color: k.gold,
          outline: !1,
          cast: !1,
        }),
          o.add(d(3.4, 0.24, 3), n.vc, { parent: U, pos: [0, 2.83, 0], color: k.bracket }));
        const r0 = ho(4.1, 3.8, 1.35, 0.55, 0.22, 1.6);
        (F || Yt.roof(U, r0.hips),
          o.add(r0.geo, n.roof, {
            parent: U,
            pos: [0, 2.95, 0],
            outline: G0,
            lo: () => ho(4.1, 3.8, 1.35, 0.55, 0.22, 1.6, 6, 3).geo,
          }));
        for (const K of r0.corners)
          o.add(new V0(0.08, 0.38, 5), n.vc, {
            parent: U,
            pos: [K[0], 2.95 + K[1] + 0.12, K[2]],
            rot: [Math.sign(K[2]) * 0.6, 0, -Math.sign(K[0]) * 0.6],
            color: k.gold,
          });
        (o.add(d(r0.hr * 2 + 0.3, 0.26, 0.26), n.vc, {
          parent: U,
          pos: [0, 2.95 + r0.H + 0.05, 0],
          color: k.tealDark,
        }),
          o.add(new R0(0.17, 8, 6), n.vc, { parent: U, pos: [0, 2.95 + r0.H + 0.3, 0], color: k.gold }),
          ((K, u0, b0, E0) => {
            const L0 = a0([K, 0, u0], [0, E0, 0]).premultiply(U);
            (o.add(d(b0, 2.05, 0.46), n.vc, { parent: L0, pos: [0, 1.25, 0], color: 5910050, olLo: G0 }),
              o.add(d(b0 - 0.16, 1.82, 0.04), n.vc, {
                parent: L0,
                pos: [0, 1.25, 0.16],
                color: 3021332,
                outline: !1,
                cast: !1,
              }));
            const O0 = [0.55, 1.13, 1.71],
              Z0 = [2837106, 3824186, 8005152, 9071146, 3029594];
            for (const p0 of O0) {
              o.add(d(b0 - 0.12, 0.05, 0.42), n.vc, {
                parent: L0,
                pos: [0, p0 - 0.03, 0.02],
                color: 7223848,
                outline: !1,
                cast: !1,
              });
              const U0 = Math.floor((b0 - 0.3) / 0.13);
              for (let tt = 0; tt < U0; tt++) {
                const e0 = -b0 / 2 + 0.22 + tt * 0.13 + ((p0 * 7) % 0.05),
                  w0 = (tt + Math.round(p0 * 10)) % 7;
                w0 < 3
                  ? (o.add(new N0(0.06, 0.06, 0.4, 6), n.vc, {
                      parent: L0,
                      pos: [e0, p0 + 0.07 + (w0 === 1 ? 0.11 : 0), 0.04],
                      rot: [Math.PI / 2, 0, 0],
                      color: 15129792,
                      outline: !1,
                      cast: !1,
                    }),
                    o.add(new N0(0.035, 0.035, 0.03, 5), n.vc, {
                      parent: L0,
                      pos: [e0, p0 + 0.07 + (w0 === 1 ? 0.11 : 0), 0.25],
                      rot: [Math.PI / 2, 0, 0],
                      color: w0 === 2 ? k.red : 8016948,
                      outline: !1,
                      cast: !1,
                      min: 'mid',
                    }))
                  : o.add(d(0.1, 0.34 + (tt % 3) * 0.04, 0.32), n.vc, {
                      parent: L0,
                      pos: [e0, p0 + 0.18, 0.03],
                      rot: [0, 0, (tt % 4 === 3) * 0.2],
                      color: Z0[tt % Z0.length],
                      outline: !1,
                      cast: !1,
                    });
              }
            }
            o.add(d(b0 + 0.08, 0.1, 0.5), n.vc, { parent: L0, pos: [0, 2.3, 0], color: 7223848 });
          })(0, -0.98, 2.6, 0),
          o.add(d(1.25, 0.08, 0.62), n.vc, { parent: U, pos: [-0.55, 0.62, 0.45], color: 7223848 }));
        for (const [K, u0] of [
          [-1.1, 0.2],
          [0, 0.2],
          [-1.1, 0.7],
          [0, 0.7],
        ])
          o.add(d(0.07, 0.4, 0.07), n.vc, {
            parent: U,
            pos: [K, 0.42, u0],
            color: 4860448,
            outline: !1,
            cast: !1,
          });
        for (const K of [-1, 1])
          o.add(d(0.36, 0.025, 0.46), n.vc, {
            parent: U,
            pos: [-0.62 + K * 0.18, 0.69, 0.45],
            rot: [0, 0, -K * 0.12],
            color: 15919830,
            outline: !1,
            cast: !1,
          });
        (o.add(d(0.03, 0.03, 0.44), n.vc, {
          parent: U,
          pos: [-0.62, 0.68, 0.45],
          color: 2837106,
          outline: !1,
          cast: !1,
          min: 'mid',
        }),
          o.add(d(0.22, 0.05, 0.3), n.vc, {
            parent: U,
            pos: [-0.12, 0.69, 0.4],
            color: 1841690,
            outline: !1,
            cast: !1,
          }),
          o.add(z0(0.012, 0.012, 3), n.vc, {
            parent: U,
            matrix: X0([-0.2, 0.7, 0.62], [0.05, 0.74, 0.3]),
            color: 3811872,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
          o.add(new N0(0.3, 0.32, 0.12, 10), n.vc, {
            parent: U,
            pos: [-0.55, 0.28, -0.15],
            color: k.red,
            outline: !1,
            cast: !1,
          }),
          o.add(new N0(0.28, 0.24, 0.85, 10), n.vc, { parent: U, pos: [0.95, 0.65, 0.75], color: 15262938 }),
          o.add(new N0(0.285, 0.285, 0.12, 10), n.vc, {
            parent: U,
            pos: [0.95, 0.75, 0.75],
            color: 2837106,
            outline: !1,
            cast: !1,
          }));
        for (let K = 0; K < 6; K++) {
          const u0 = (K / 6) * 6.283;
          o.add(z0(0.04, 0.04, 5), n.vc, {
            parent: U,
            matrix: X0(
              [0.95 + Math.cos(u0) * 0.1, 0.9, 0.75 + Math.sin(u0) * 0.1],
              [0.95 + Math.cos(u0) * 0.22, 1.5 + (K % 2) * 0.12, 0.75 + Math.sin(u0) * 0.22],
            ),
            color: K % 2 ? 15129792 : 14207136,
            outline: !1,
            cast: !1,
          });
        }
        for (let K = 0; K < 4; K++)
          o.add(d(0.42, 0.08, 0.3), n.vc, {
            parent: U,
            pos: [1, 0.27 + K * 0.085, -0.15],
            rot: [0, K * 0.15, 0],
            color: [2837106, 8005152, 3824186, 3029594][K],
            outline: !1,
            cast: !1,
          });
        if (!F) {
          const K = new Vt(-1.42, 1.9, 1.42).applyMatrix4(U);
          (to(K.x, K.y, K.z, 2.6, 0.9),
            Rt.books(U),
            zo(U, [1.43, 1.84, -0.31], Math.PI / 2, 1.43, 0.71),
            zo(U, [1.04, 1.62, 1.21], 0, 0.57, 0.84));
        }
        (o.add(z0(0.012, 0.012, 3), n.vc, {
          parent: U,
          pos: [-1.42, 2.3, 1.42],
          scale: [1, 0.35, 1],
          color: k.iron,
          outline: !1,
          cast: !1,
        }),
          o.add(new N0(0.2, 0.2, 0.42, 8), n.vc, {
            parent: U,
            pos: [-1.42, 1.9, 1.42],
            color: k.red,
            outline: Ft,
          }),
          o.add(new N0(0.21, 0.21, 0.26, 8), ot, {
            parent: U,
            pos: [-1.42, 1.9, 1.42],
            outline: !1,
            cast: !1,
          }));
        for (const K of [1.66, 2.14])
          o.add(new N0(0.15, 0.15, 0.05, 8), n.vc, {
            parent: U,
            pos: [-1.42, K, 1.42],
            color: k.goldDark,
            outline: !1,
            cast: !1,
          });
        G(U, 'book', 0, 2.25, 1.36, 0, 1.45, 0.52);
        {
          const K = a0([1.35, 0, 2.15], [0, Math.PI / 4, 0]).premultiply(W);
          for (const u0 of [-1, 1])
            o.add(d(0.08, 1.45, 0.08), n.vc, {
              parent: K,
              pos: [u0 * 0.62, 0.72, -0.05],
              rot: [-0.08, 0, 0],
              color: k.woodDark,
            });
          (G(K, 'book', 0, 1.1, 0, 0, 1.15, 0.43), F ? N(...B(1.35, 2.15), 0.3) : N(w + 1.35, S + 2.15, 0.3));
        }
        if (F)
          for (const [K, u0] of [
            [-0.85, -0.7],
            [0.85, -0.7],
            [-0.85, 0.6],
            [0.85, 0.6],
          ])
            N(...B(K, u0), 0.95);
        else $0(w - 1.65, w + 1.65, S - 1.42, S + 1.4);
        if ((H(w, S, 2.1, 3.6), F)) {
          const [K, u0] = B(-1.6, 1.65),
            [b0, E0] = B(-2.6, 1.65);
          Q(
            K,
            u0,
            5.4,
            b0 - K,
            E0 - u0 + 1e-4,
            (L0) => Kt('#1f2e58', '#d8ae4a', '#ecc764', '書', L0),
            1.4,
            3,
            6.1,
            k.redDark,
          );
        } else
          (Rt.parcel(a0([7.3, 0, -26.35], [0, 0.68, 0]), !0),
            Q(
              9.97,
              -29.18,
              5.4,
              1,
              -0.38,
              (K) => Kt('#1f2e58', '#d8ae4a', '#ecc764', '書', K),
              1.24,
              2.28,
              6.1,
              k.redDark,
              null,
              [7.3, -26.35],
            ));
      } else if (v.id === 'arms') {
        const { par: w, w: S } = b(v.x, v.z, A);
        for (const [l0, i0, P0] of [
          [-0.45, -1, 2.6],
          [-0.45, -3.85, 2.6],
          [-2.5, -1, 3.1],
          [-2.5, -3.85, 3.1],
        ])
          (o.add(z0(0.1, 0.12, 6), n.vc, {
            parent: w,
            pos: [l0, P0 / 2, i0],
            scale: [1, P0, 1],
            color: k.woodDark,
          }),
            N(...S(l0, i0), 0.18));
        const W = -Math.atan2(0.5, 2.05);
        (Rt && Rt.forge(w, W),
          o.add(d(2.6, 0.12, 3.45), n.vc, {
            parent: w,
            pos: [-1.47, 2.9, -2.42],
            rot: [0, 0, W],
            color: 4869973,
            olLo: G0,
          }));
        for (let l0 = 0; l0 < 6; l0++)
          o.add(d(2.6, 0.07, 0.1), n.vc, {
            parent: w,
            pos: [-1.47, 2.97, -0.9 - l0 * 0.6],
            rot: [0, 0, W],
            color: 3817028,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        (o.add(d(0.14, 0.14, 3), n.vc, { parent: w, pos: [-0.45, 2.6, -2.42], color: k.woodDark }),
          o.add(d(0.1, 2.75, 3), n.vc, { parent: w, pos: [-2.55, 1.38, -2.42], color: 5126698 }));
        for (const [l0, i0] of [
          [-1.5, 0.55],
          [-1.75, 0.42],
          [-3.2, 0.6],
          [-3.45, 0.5],
        ])
          o.add(d(0.04, i0, 0.08), n.vc, {
            parent: w,
            pos: [-2.48, 2 - i0 / 2, l0],
            color: k.iron,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        for (const l0 of [-1.2, -2, -2.8, -3.6]) N(...S(-2.55, l0), 0.3);
        const B = -1.75,
          U = -2.15;
        (o.add(d(1.3, 0.95, 1.45), n.vc, { parent: w, pos: [B, 0.475, U], color: 7301731, olLo: G0 }),
          o.add(d(1.45, 0.12, 1.6), n.vc, { parent: w, pos: [B, 0.98, U], color: 6117715 }),
          o.add(d(0.85, 0.06, 1.05), ot, {
            parent: w,
            pos: [B + 0.05, 1.05, U],
            outline: !1,
            cast: !1,
            chunk: '0,0',
          }),
          o.add(d(0.05, 0.32, 0.62), ot, {
            parent: w,
            pos: [B + 0.66, 0.55, U],
            outline: !1,
            cast: !1,
            chunk: '0,0',
          }),
          o.add(d(0.08, 0.08, 0.8), n.vc, {
            parent: w,
            pos: [B + 0.67, 0.75, U],
            color: 3814964,
            outline: !1,
            cast: !1,
          }));
        for (let l0 = 0; l0 < 5; l0++)
          o.add(new ke(0.1, 0), n.vc, {
            parent: w,
            pos: [B - 0.25 + ((l0 * 37) % 5) * 0.12, 1.1, U - 0.4 + l0 * 0.2],
            color: 1841174,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        (o.add(new N0(0.3, 0.8, 0.7, 4, 1, !0), n.vc, {
          parent: w,
          pos: [B, 2.05, U],
          rot: [0, Math.PI / 4, 0],
          color: 5196614,
          olLo: G0,
        }),
          o.add(d(0.48, 1.9, 0.48), n.vc, { parent: w, pos: [B, 3.3, U], color: 6117715, olLo: G0 }),
          o.add(d(0.6, 0.12, 0.6), n.vc, { parent: w, pos: [B, 4.27, U], color: 3814964 }),
          o.add(d(0.75, 0.32, 0.5), n.vc, {
            parent: w,
            pos: [B, 0.66, U - 1.15],
            rot: [0.1, 0, 0],
            color: 5913126,
          }),
          o.add(d(0.8, 0.4, 0.06), n.vc, {
            parent: w,
            pos: [B, 0.66, U - 0.88],
            color: k.wood,
            outline: !1,
            cast: !1,
            min: 'mid',
          }));
        const [r0, c0] = S(B + 0.05, U);
        (Zo(r0, 1.02, c0, 0.42, null, null, e),
          Ge.push({ x: r0, y: 1.3, z: c0, size: 0.45 }),
          Uo.push({ x: r0, y: 1.3, z: c0, kind: 'fire', size: 0.45, place: 'shop:arms' }),
          N(...S(B, U), 0.82),
          N(...S(B, U - 1.15), 0.4));
        const K = 0.1,
          u0 = -2;
        (o.add(new N0(0.33, 0.38, 0.55, 9), n.vc, { parent: w, pos: [K, 0.275, u0], color: 6965808 }),
          o.add(d(0.3, 0.16, 0.22), n.vc, {
            parent: w,
            pos: [K, 0.63, u0],
            rot: [0, 0.5, 0],
            color: 3025963,
            outline: !1,
            cast: !1,
          }),
          o.add(d(0.7, 0.22, 0.3), n.vc, { parent: w, pos: [K, 0.8, u0], rot: [0, 0.5, 0], color: 3814964 }),
          o.add(d(0.64, 0.03, 0.26), n.vc, {
            parent: w,
            pos: [K, 0.92, u0],
            rot: [0, 0.5, 0],
            color: 9078400,
            outline: !1,
            cast: !1,
          }),
          o.add(new V0(0.12, 0.42, 6), n.vc, {
            parent: w,
            pos: [K + Math.cos(0.5) * 0.52, 0.82, u0 - Math.sin(0.5) * 0.52],
            rot: [0, 0.5, -Math.PI / 2],
            color: 3814964,
          }),
          o.add(z0(0.025, 0.025, 4), n.vc, {
            parent: w,
            matrix: X0([K - 0.05, 0.97, u0 + 0.05], [K - 0.35, 0.98, u0 + 0.4]),
            color: k.woodLight,
            outline: !1,
            cast: !1,
          }),
          o.add(d(0.1, 0.1, 0.2), n.vc, {
            parent: w,
            pos: [K - 0.03, 0.99, u0 + 0.02],
            rot: [0, 0.9, 0],
            color: 3814964,
            outline: !1,
            cast: !1,
          }),
          N(...S(K, u0), 0.45),
          o.add(_n, n.vc, { parent: w, pos: [0.85, 0, -3.15], scale: 0.78, color: k.wood }),
          o.add(new po(0.34, 10), n.vc, {
            parent: w,
            pos: [0.85, 0.72, -3.15],
            rot: [-Math.PI / 2, 0, 0],
            color: 2765880,
            outline: !1,
            cast: !1,
          }),
          o.add(d(0.05, 0.75, 0.12), n.vc, {
            parent: w,
            pos: [0.9, 0.95, -3.1],
            rot: [0.15, 0, 0.12],
            color: 11580600,
            outline: !1,
            cast: !1,
          }),
          N(...S(0.85, -3.15), 0.42));
        const b0 = -4.15;
        for (const l0 of [-2.1, 1.5])
          o.add(z0(0.07, 0.08, 6), n.vc, {
            parent: w,
            pos: [l0, 1, b0],
            scale: [1, 2, 1],
            color: k.woodDark,
          });
        for (const l0 of [0.5, 1.75])
          o.add(d(3.75, 0.12, 0.12), n.vc, { parent: w, pos: [-0.3, l0, b0], color: k.wood });
        for (let l0 = 0; l0 < 8; l0++) {
          const i0 = -1.85 + l0 * 0.45,
            P0 = 2.7 + (l0 % 2) * 0.4,
            q0 = l0 % 3;
          (o.add(z0(0.03, 0.03, 5), n.vc, {
            parent: w,
            matrix: X0([i0, 0.05, b0 - 0.22], [i0, P0, b0 + 0.06]),
            color: q0 === 1 ? 5910050 : k.woodLight,
            outline: !1,
            cast: !1,
          }),
            q0 === 0
              ? o.add(new V0(0.06, 0.36, 4), n.vc, {
                  parent: w,
                  pos: [i0, P0 + 0.16, b0 + 0.07],
                  color: 12896460,
                })
              : q0 === 1
                ? o.add(new Lt(0.22, 0.06, 3, 8, Math.PI * 0.8), n.vc, {
                    parent: w,
                    pos: [i0 + 0.05, P0 - 0.05, b0 + 0.06],
                    rot: [0, 0, 0.5],
                    color: 12896460,
                  })
                : (o.add(new V0(0.05, 0.32, 4), n.vc, {
                    parent: w,
                    pos: [i0, P0 + 0.14, b0 + 0.07],
                    color: 12896460,
                  }),
                  o.add(d(0.3, 0.08, 0.03), n.vc, {
                    parent: w,
                    pos: [i0 + 0.12, P0 - 0.12, b0 + 0.06],
                    color: 12896460,
                    outline: !1,
                    cast: !1,
                  })),
            o.add(new R0(0.055, 5, 4), n.vc, {
              parent: w,
              pos: [i0, P0 - 0.25, b0 + 0.05],
              color: k.red,
              outline: !1,
              cast: !1,
              min: 'mid',
            }));
        }
        (o.add(new N0(0.45, 0.45, 0.07, 12), n.vc, {
          parent: w,
          pos: [1.15, 0.6, b0 + 0.25],
          rot: [Math.PI / 2 - 0.25, 0, 0],
          color: k.red,
        }),
          o.add(new R0(0.11, 7, 5), n.vc, {
            parent: w,
            pos: [1.15, 0.6, b0 + 0.3],
            color: k.gold,
            outline: !1,
            cast: !1,
          }));
        for (const l0 of [-1.8, -0.9, 0, 0.9]) N(...S(l0, b0), 0.32);
        (N(...S(1.15, b0 + 0.25), 0.35),
          o.add(d(0.12, 0.1, 1.5), n.vc, { parent: w, pos: [2.45, 0.85, -2.3], color: k.wood }));
        for (const l0 of [-1.65, -2.95])
          o.add(d(0.1, 0.85, 0.1), n.vc, {
            parent: w,
            pos: [2.45, 0.42, l0],
            color: k.woodDark,
            outline: !1,
            cast: !1,
          });
        for (let l0 = 0; l0 < 4; l0++) {
          const i0 = -1.8 - l0 * 0.33;
          (o.add(d(0.04, 0.95, 0.08), n.vc, {
            parent: w,
            pos: [2.55, 0.55, i0],
            rot: [0, 0, 0.12],
            color: 12896460,
            outline: !1,
            cast: !1,
          }),
            o.add(d(0.06, 0.05, 0.24), n.vc, {
              parent: w,
              pos: [2.49, 1.05, i0],
              rot: [0, 0, 0.12],
              color: k.gold,
              outline: !1,
              cast: !1,
            }),
            o.add(d(0.05, 0.24, 0.05), n.vc, {
              parent: w,
              pos: [2.47, 1.2, i0],
              rot: [0, 0, 0.12],
              color: 3811872,
              outline: !1,
              cast: !1,
              min: 'mid',
            }));
        }
        for (const l0 of [-1.75, -2.85]) N(...S(2.45, l0), 0.32);
        const E0 = 1.4,
          L0 = -3.25;
        (o.add(z0(0.04, 0.04, 5), n.vc, {
          parent: w,
          pos: [E0, 0.75, L0],
          scale: [1, 1.5, 1],
          color: k.woodDark,
        }),
          o.add(d(0.6, 0.72, 0.34), n.vc, {
            parent: w,
            pos: [E0, 1.35, L0],
            rot: [0, 0.7, 0],
            color: 8005152,
            olLo: G0,
          }));
        for (let l0 = 0; l0 < 4; l0++)
          o.add(d(0.62, 0.05, 0.36), n.vc, {
            parent: w,
            pos: [E0, 1.1 + l0 * 0.16, L0],
            rot: [0, 0.7, 0],
            color: l0 % 2 ? k.gold : 3814964,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        for (const l0 of [-1, 1])
          o.add(new R0(0.18, 8, 6), n.vc, {
            parent: w,
            pos: [E0 + l0 * 0.36 * Math.cos(0.7), 1.62, L0 - l0 * 0.36 * Math.sin(0.7)],
            scale: [1, 0.7, 1.1],
            color: 3814964,
          });
        (o.add(new R0(0.2, 9, 7, 0, Math.PI * 2, 0, Math.PI * 0.6), n.vc, {
          parent: w,
          pos: [E0, 1.85, L0],
          color: 3814964,
        }),
          o.add(new V0(0.06, 0.3, 5), n.vc, {
            parent: w,
            pos: [E0, 2.12, L0],
            color: k.red,
            outline: !1,
            cast: !1,
          }),
          N(...S(E0, L0), 0.4),
          G(w, 'arms', -0.36, 2.2, -2.42, Math.PI / 2, 1.3, 0.48));
        const [O0, Z0] = S(2.75, -0.55),
          [p0, U0] = S(3.45, 0.15),
          tt = (l0) => Kt('#2a1c18', '#c0392b', '#e8d5a8', '兵', l0);
        F
          ? Q(O0, Z0, 6, p0 - O0, U0 - Z0, tt, 1.45, 3.3, 8.7, 2761760)
          : (Rt.parcel(a0([O0, 0, Z0], [0, 0.29, 0]), !1),
            Q(...S(-2.35, -3.65), 6, 1, -0.34, tt, 1.32, 2.65, 8.7, 2761760, null, [O0, Z0]));
        const [e0, w0] = S(-0.2, -2.4);
        H(e0, w0, 2.6, 3.2);
      }
    }
    const B0 = (v, T, P, A, w) => {
        const S = Kt(v, T, T, P, w),
          W = S.image,
          B = W.getContext('2d'),
          U = It(A);
        B.globalCompositeOperation = 'destination-out';
        for (let r0 = 0; r0 < 7; r0++)
          (B.beginPath(),
            B.ellipse(10 + U() * 90, 40 + U() * 250, 3 + U() * 6, 4 + U() * 10, U() * 3, 0, 6.283),
            B.fill());
        (B.beginPath(), B.moveTo(0, 320));
        for (let r0 = 0; r0 <= 128; r0 += 8) B.lineTo(r0, 290 + U() * 30);
        return (
          B.lineTo(128, 320),
          B.closePath(),
          B.fill(),
          (B.globalCompositeOperation = 'source-over'),
          (S.needsUpdate = !0),
          S
        );
      },
      A0 = {
        moc: { bg: '#16301c', edge: '#5cc86e', col: 6080622, dark: 3037750 },
        kim: { bg: '#2e2b22', edge: '#ece6c8', col: 15129776, dark: 9076832 },
        hoa: { bg: '#3e120c', edge: '#f2643c', col: 15885372, dark: 8005144 },
      },
      Y = {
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
      },
      E = {
        moc: { bg: '#1c4a32', edge: '#86e49a', ink: '#d8f4dc' },
        kim: { bg: '#ece4cc', edge: '#b48c2c', ink: '#3a3020' },
        hoa: { bg: '#8a1e12', edge: '#f6a640', ink: '#ffe2b0' },
      },
      O = (v, T) => {
        const P = lc[v.type] || { el: mn[v.type] || 'hoa', beast: '王' },
          A = P.el,
          w = A0[A],
          S = E[A],
          W = [],
          B = {},
          U = (K) => (B[K] ??= Kt(S.bg, S.edge, S.ink, P.beast, K));
        [200, 250].forEach((K, u0) => {
          let b0 = null;
          for (const tt of [v.r + 1.1, v.r + 1.7, v.r + 2.3])
            for (let e0 = 0; !b0 && e0 <= 18; e0++)
              for (const w0 of e0 ? [1, -1] : [1]) {
                const l0 = ((K + w0 * e0 * 5) * Math.PI) / 180,
                  i0 = v.x + Math.cos(l0) * tt,
                  P0 = v.z + Math.sin(l0) * tt;
                !b0 &&
                  He(v, i0, P0) < -0.05 &&
                  !W.some(([q0, st]) => Math.hypot(i0 - q0, P0 - st) < 4) &&
                  f(i0, P0, 0.25, !1, !0) &&
                  (b0 = [i0, P0, l0]);
              }
          if (!b0) return;
          W.push(b0);
          const [E0, L0, O0] = b0,
            Z0 = u0 ? 1 : -1,
            p0 = -Math.sin(O0) * Z0,
            U0 = Math.cos(O0) * Z0;
          Q(E0, L0, 7.2, p0, U0, U, 1.5, 3.9, 13.1 + T * 2.3 + u0, 3812388, (tt, e0, w0) => {
            (o.add(new R0(0.2, 8, 6), n.vc, { pos: [tt, e0 + 0.05, w0], color: k.gold }),
              o.add(new V0(0.13, 0.55, 6), n.vc, { pos: [tt, e0 + 0.42, w0], color: w.col }));
            for (const l0 of [-1, 1])
              o.add(z0(0.03, 0.03, 4), n.vc, {
                pos: [tt + l0 * 0.24, e0 - 0.75, w0],
                scale: [1, 0.9, 1],
                color: w.col,
                outline: !1,
                cast: !1,
                min: 'mid',
              });
          });
        });
        for (const K of [140, 225, 310]) {
          const u0 = p(v, K, v.r + 0.85, 0.6, 40);
          if (!u0) continue;
          const [b0, E0] = u0;
          (o.add(d(0.95, 0.5, 0.95), n.vc, {
            pos: [b0, 0.25, E0],
            rot: [0, Math.PI / 4, 0],
            color: 10134706,
            olLo: G0,
          }),
            o.add(d(1.08, 0.1, 1.08), n.vc, {
              pos: [b0, 0.55, E0],
              rot: [0, Math.PI / 4, 0],
              color: 14213354,
              outline: !1,
              cast: !1,
            }));
          for (let L0 = 0; L0 < 3; L0++) {
            const O0 = (L0 / 3) * 6.283 + 0.5;
            o.add(z0(0.05, 0.06, 5), n.vc, {
              matrix: X0(
                [b0 + Math.cos(O0) * 0.3, 0.92, E0 + Math.sin(O0) * 0.3],
                [b0 + Math.cos(O0) * 0.4, 0.58, E0 + Math.sin(O0) * 0.4],
              ),
              color: 6968372,
              outline: !1,
            });
          }
          (o.add(new N0(0.55, 0.3, 0.45, 10, 1, !0), n.vc, {
            pos: [b0, 1.12, E0],
            color: 9071162,
            outline: Ft,
          }),
            o.add(new Lt(0.55, 0.05, 4, 12), n.vc, {
              pos: [b0, 1.34, E0],
              rot: [Math.PI / 2, 0, 0],
              color: k.gold,
              outline: !1,
              cast: !1,
              min: 'mid',
            }),
            o.add(new po(0.5, 10), n.vc, {
              pos: [b0, 1.24, E0],
              rot: [-Math.PI / 2, 0, 0],
              color: w.dark,
              outline: !1,
              cast: !1,
            }),
            Zo(b0, 1.2, E0, 0.62, null, ya[A], e),
            Uo.push({ x: b0, y: 1.7, z: E0, kind: 'fire', size: 0.6, element: A, place: `king:${v.type}` }),
            N(b0, E0, 0.66),
            H(b0, E0, 0.75, 1.4));
        }
        const r0 = p(v, 268, v.r + 1, 0.7, 50);
        if (r0) {
          const [K, u0, b0] = r0,
            E0 = -b0 - Math.PI / 2,
            L0 = a0([K, 0, u0], [0, E0, 0]);
          if (A === 'moc') {
            o.add(new N0(0.6, 0.68, 0.6, 12), n.vc, {
              parent: L0,
              pos: [0, 0.3, 0],
              color: 10134706,
              olLo: G0,
            });
            for (let O0 = 0; O0 < 3; O0++)
              o.add(new Lt(0.46 - O0 * 0.12, 0.12 - O0 * 0.015, 5, 14), n.vc, {
                parent: L0,
                pos: [0, 0.7 + O0 * 0.2, 0],
                rot: [Math.PI / 2, 0, O0 * 1.3],
                color: O0 % 2 ? 3971676 : 5026924,
              });
            (o.add(z0(0.09, 0.11, 6), n.vc, {
              parent: L0,
              matrix: X0([0, 1.1, 0], [0, 1.65, 0.28]),
              color: 5026924,
            }),
              o.add(new R0(0.16, 8, 6), n.vc, {
                parent: L0,
                pos: [0, 1.7, 0.36],
                scale: [1, 0.7, 1.4],
                color: 6080636,
              }));
            for (const O0 of [-1, 1])
              o.add(new R0(0.035, 5, 4), n.vc, {
                parent: L0,
                pos: [O0 * 0.08, 1.75, 0.5],
                color: 15913546,
                outline: !1,
                cast: !1,
                min: 'mid',
              });
            N(K, u0, 0.72);
          } else if (A === 'kim') {
            for (const O0 of [-1, 1])
              o.add(d(0.14, 1.5, 0.14), n.vc, { parent: L0, pos: [O0 * 0.85, 0.75, 0], color: 5916210 });
            (o.add(d(1.9, 0.1, 0.14), n.vc, { parent: L0, pos: [0, 1.45, 0], color: 5916210 }),
              o.add(d(1.9, 0.08, 0.3), n.vc, {
                parent: L0,
                pos: [0, 0.3, 0.05],
                color: 5916210,
                outline: !1,
              }));
            for (let O0 = 0; O0 < 4; O0++) {
              const Z0 = -0.6 + O0 * 0.4,
                p0 = 1.55 + (O0 % 2) * 0.25;
              (o.add(d(0.06, p0, 0.05), n.vc, {
                parent: L0,
                pos: [Z0, 0.3 + p0 / 2, 0.12],
                rot: [0.1, 0, 0],
                color: 14998716,
              }),
                O0 % 2 === 0
                  ? o.add(new Lt(0.13, 0.03, 4, 8, Math.PI), n.vc, {
                      parent: L0,
                      pos: [Z0 - 0.13, 0.3 + p0, 0.14],
                      color: 15525060,
                      outline: !1,
                    })
                  : o.add(new V0(0.06, 0.24, 4), n.vc, {
                      parent: L0,
                      pos: [Z0, 0.42 + p0, 0.14],
                      color: 15919820,
                      outline: !1,
                    }),
                o.add(d(0.2, 0.05, 0.08), n.vc, {
                  parent: L0,
                  pos: [Z0, 0.55, 0.13],
                  color: k.gold,
                  outline: !1,
                  cast: !1,
                  min: 'mid',
                }));
            }
            N(K, u0, 0.75);
          } else {
            o.add(d(1.5, 0.12, 0.8), n.vc, { parent: L0, pos: [0, 0.78, 0], color: k.red, olLo: G0 });
            for (const Z0 of [-1, 1])
              for (const p0 of [-1, 1])
                o.add(d(0.1, 0.72, 0.1), n.vc, {
                  parent: L0,
                  pos: [Z0 * 0.62, 0.36, p0 * 0.3],
                  color: k.redDark,
                  outline: !1,
                });
            o.add(new R0(0.34, 10, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), n.vc, {
              parent: L0,
              pos: [-0.2, 1.08, 0],
              color: 10123834,
              outline: Ft,
            });
            for (const [Z0, p0, U0] of [
              [-0.32, 1.12, -0.08],
              [-0.1, 1.12, 0.08],
              [-0.2, 1.3, -0.02],
              [-0.05, 1.1, -0.14],
            ])
              (o.add(new R0(0.13, 8, 6), n.vc, { parent: L0, pos: [Z0, p0, U0], color: 16030330 }),
                o.add(new R0(0.06, 5, 3), n.vc, {
                  parent: L0,
                  pos: [Z0 + 0.05, p0 + 0.1, U0 + 0.03],
                  scale: [1.4, 0.4, 0.8],
                  color: 5020236,
                  outline: !1,
                  cast: !1,
                  min: 'mid',
                }));
            o.add(z0(0.05, 0.05, 6), n.vc, {
              parent: L0,
              matrix: X0([0.55, 0, 0.5], [0.6, 2.05, -0.05]),
              color: 3814964,
            });
            const O0 = (Z0) => [0.55 + 0.05 * Z0, 2.05 * Z0, 0.5 - 0.55 * Z0];
            for (const Z0 of [0.02, 0.9])
              o.add(z0(0.075, 0.075, 6), n.vc, {
                parent: L0,
                matrix: X0(O0(Z0), O0(Z0 + 0.08)),
                color: k.gold,
                outline: !1,
              });
            N(K, u0, 0.8);
          }
          H(K, u0, 0.9, 1.6);
        }
        const c0 = It(733 + T);
        for (let K = 0; K < 9; K++) {
          const u0 = Math.PI * 1.25 + (c0() - 0.5) * Math.PI * 1.3,
            b0 = v.r + 0.5 + c0() * 1.4,
            E0 = v.x + Math.cos(u0) * b0,
            L0 = v.z + Math.sin(u0) * b0;
          f(E0, L0, 0.3) &&
            o.add(new R0(1, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2), n.vc, {
              pos: [E0, 0, L0],
              rot: [0, -u0, 0],
              scale: [0.5 + c0() * 0.4, 0.16 + c0() * 0.12, 1 + c0() * 0.8],
              color: 15660024,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
        }
      };
    Io.forEach((v, T) => {
      if (F) {
        O(v, T);
        return;
      }
      const P = mn[v.type] || 'hoa',
        A = A0[P],
        w = Y[v.type] || Y.kingSword,
        S = [],
        W = {},
        B = (U) => (W[U] ??= B0(A.bg, A.edge, sa[P].glyph, 911 + T, U));
      (w.banners.forEach((U, r0) => {
        let c0 = null;
        for (const Z0 of [v.r + 1, v.r + 1.6, v.r + 2.2])
          for (let p0 = 0; !c0 && p0 <= 18; p0++)
            for (const U0 of p0 ? [1, -1] : [1]) {
              const tt = ((U + U0 * p0 * 5) * Math.PI) / 180,
                e0 = v.x + Math.cos(tt) * Z0,
                w0 = v.z + Math.sin(tt) * Z0;
              !c0 &&
                He(v, e0, w0) < -0.05 &&
                !S.some(([l0, i0]) => Math.hypot(e0 - l0, w0 - i0) < 4) &&
                f(e0, w0, 0.25, !1, !0) &&
                (c0 = [e0, w0, tt]);
            }
        if (!c0) return;
        S.push(c0);
        const [K, u0, b0] = c0,
          E0 = r0 ? 1 : -1,
          L0 = -Math.sin(b0) * E0,
          O0 = Math.cos(b0) * E0;
        Q(K, u0, 7.4, L0, O0, B, 1.55, 4, 11.3 + T * 2.1 + r0, 2761760, (Z0, p0, U0) => {
          (o.add(new V0(0.17, 0.62, 6), n.vc, { pos: [Z0, p0 + 0.28, U0], color: A.col }),
            o.add(new R0(0.16, 7, 5), n.vc, { pos: [Z0, p0 - 0.02, U0], color: k.gold }));
        });
      }),
        Vr(o, n.vc, v, S, a0),
        mt.court(v, S),
        w.braziers.forEach((U) => {
          const r0 = p(v, U, v.r + 0.75, 0.55, 45);
          if (!r0) return;
          const [c0, K] = r0;
          (o.add(d(0.85, 0.75, 0.85), n.vc, {
            pos: [c0, 0.375, K],
            rot: [0, 0.3, 0],
            color: 6117715,
            olLo: G0,
          }),
            o.add(d(1, 0.12, 1), n.vc, { pos: [c0, 0.79, K], rot: [0, 0.3, 0], color: 4867908 }),
            o.add(new N0(0.56, 0.32, 0.42, 10, 1, !0), n.vc, {
              pos: [c0, 1.06, K],
              color: 7035450,
              outline: Ft,
            }),
            o.add(new po(0.5, 10), n.vc, {
              pos: [c0, 1.18, K],
              rot: [-Math.PI / 2, 0, 0],
              color: A.dark,
              outline: !1,
              cast: !1,
            }));
          for (let u0 = 0; u0 < 3; u0++) {
            const b0 = (u0 / 3) * 6.283;
            o.add(new R0(0.07, 5, 4), n.vc, {
              pos: [c0 + Math.cos(b0) * 0.55, 1.22, K + Math.sin(b0) * 0.55],
              color: k.gold,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
          }
          (Zo(c0, 1.12, K, 0.6, null, ya[P], e),
            Uo.push({ x: c0, y: 1.6, z: K, kind: 'fire', size: 0.6, element: P, place: `king:${v.type}` }),
            N(c0, K, 0.62),
            H(c0, K, 0.7, 1.3));
        }),
        w.plinths.forEach((U, r0) => {
          const c0 = p(v, U, v.r + 0.95, 0.8, 50);
          if (!c0) return;
          const [K, u0, b0] = c0,
            E0 = -b0 + Math.PI / 2,
            L0 = a0([K, 0, u0], [0, E0, 0]);
          (o.add(d(1.35, 0.85, 1.35), n.vc, { parent: L0, pos: [0, 0.425, 0], color: 9406846, olLo: G0 }),
            o.add(d(1.5, 0.14, 1.5), n.vc, { parent: L0, pos: [0, 0.9, 0], color: 8025452 }),
            o.add(d(1.36, 0.06, 0.3), n.vc, {
              parent: L0,
              pos: [0, 0.6, 0.67],
              color: A.col,
              outline: !1,
              cast: !1,
            }));
          for (const O0 of [-1, 1])
            o.add(d(0.36, 0.48, 0.58), n.vc, { parent: L0, pos: [O0 * 0.26, 1.21, 0.08], color: 10327947 });
          if (
            (o.add(new N0(0.22, 0.26, 0.55 + r0 * 0.35, 6), n.vc, {
              parent: L0,
              pos: [-0.26, 1.6 + r0 * 0.17, 0.05],
              rot: [0.08, 0, -0.06],
              color: 10327947,
            }),
            o.add(new V0(0.2, 0.32, 5), n.vc, {
              parent: L0,
              pos: [-0.26, 1.98 + r0 * 0.35, 0.05],
              rot: [0.3, 0, 0.5],
              color: 9077882,
              outline: !1,
              cast: !1,
              min: 'mid',
            }),
            o.add(d(1.2, 0.07, 1.2), n.vc, {
              parent: L0,
              pos: [0.15, 0.99, -0.1],
              color: k.snow,
              outline: !1,
              cast: !1,
              min: 'mid',
            }),
            N(K, u0, 0.92),
            H(K, u0, 1, 2),
            r0 === 0)
          ) {
            const O0 = K + Math.cos(b0 + 0.9) * 1.55,
              Z0 = u0 + Math.sin(b0 + 0.9) * 1.55;
            if (f(O0, Z0, 0.55)) {
              const p0 = a0([O0, 0.42, Z0], [0.5, E0 + 1.2, 0.35]);
              (o.add(new R0(0.5, 10, 8), n.vc, {
                parent: p0,
                scale: [1, 1.05, 0.95],
                color: 10327947,
                olLo: G0,
              }),
                o.add(d(0.7, 0.14, 0.2), n.vc, { parent: p0, pos: [0, 0.12, 0.42], color: 8025452 }),
                o.add(new R0(0.09, 6, 4), n.vc, {
                  parent: p0,
                  pos: [-0.17, 0, 0.46],
                  color: 2762276,
                  outline: !1,
                  cast: !1,
                }),
                o.add(new R0(0.09, 6, 4), n.vc, {
                  parent: p0,
                  pos: [0.17, 0, 0.46],
                  color: 2762276,
                  outline: !1,
                  cast: !1,
                }),
                o.add(new V0(0.16, 0.5, 5), n.vc, { parent: p0, pos: [0, 0.6, -0.05], color: A.col }),
                o.add(new R0(0.56, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.42), n.vc, {
                  parent: p0,
                  pos: [0, 0.05, 0],
                  color: 8025452,
                  outline: !1,
                  cast: !1,
                }),
                N(O0, Z0, 0.55));
            }
          }
        }));
      {
        const U = p(v, w.incense, v.r + 0.7, 0.5, 60);
        if (U) {
          const [r0, c0] = U;
          (o.add(new N0(0.5, 0.38, 0.5, 10), n.vc, { pos: [r0, 0.62, c0], color: 6246966, olLo: G0 }),
            o.add(new Lt(0.5, 0.05, 4, 12), n.vc, {
              pos: [r0, 0.87, c0],
              rot: [Math.PI / 2, 0, 0],
              color: 8022596,
              outline: !1,
              cast: !1,
            }));
          for (let K = 0; K < 3; K++) {
            const u0 = (K / 3) * 6.283 + 0.4;
            o.add(z0(0.05, 0.06, 5), n.vc, {
              matrix: X0(
                [r0 + Math.cos(u0) * 0.32, 0.4, c0 + Math.sin(u0) * 0.32],
                [r0 + Math.cos(u0) * 0.42, 0, c0 + Math.sin(u0) * 0.42],
              ),
              color: 6246966,
            });
          }
          for (const K of [-1, 1])
            o.add(new Lt(0.12, 0.035, 4, 8), n.vc, {
              pos: [r0 + K * 0.42, 0.98, c0],
              rot: [0, Math.PI / 2, 0],
              color: 8022596,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
          for (let K = 0; K < 5; K++)
            o.add(z0(0.012, 0.012, 3), n.vc, {
              pos: [r0 + (K - 2) * 0.08, 1.12, c0 + (((K * 3) % 5) - 2) * 0.05],
              scale: [1, 0.5, 1],
              color: 11754042,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
          (N(r0, c0, 0.55),
            Uo.push({ x: r0, y: 1.4, z: c0, kind: 'smoke', size: 0.3, element: P, place: `king:${v.type}` }));
        }
      }
      {
        const U = p(v, w.accent, v.r + 0.8, 0.5, 70);
        if (U) {
          const [r0, c0, K] = U;
          if (P === 'hoa') {
            for (let u0 = 0; u0 < 3; u0++) {
              const b0 = r0 + Math.cos(K + 1.57) * (u0 - 1) * 0.55,
                E0 = c0 + Math.sin(K + 1.57) * (u0 - 1) * 0.55,
                L0 = 0.9 + u0 * 0.25,
                O0 = a0([b0, 0, E0], [0.25 - u0 * 0.18, K + u0, 0.15, 'YXZ']);
              (o.add(d(0.07, L0, 0.2), n.vc, { parent: O0, pos: [0, L0 / 2 - 0.1, 0], color: 11054256 }),
                o.add(d(0.1, 0.07, 0.42), n.vc, {
                  parent: O0,
                  pos: [0, L0 - 0.08, 0],
                  color: 8005144,
                  outline: !1,
                  cast: !1,
                }),
                o.add(d(0.06, 0.28, 0.06), n.vc, {
                  parent: O0,
                  pos: [0, L0 + 0.08, 0],
                  color: 3811872,
                  outline: !1,
                  cast: !1,
                  min: 'mid',
                }));
            }
            N(r0, c0, 0.5);
          } else if (P === 'kim') {
            o.add(new N0(0.55, 0.62, 0.55, 10), n.vc, { pos: [r0, 0.275, c0], color: 9406846, olLo: G0 });
            for (let u0 = 0; u0 < 2; u0++)
              o.add(new Lt(0.42 - u0 * 0.12, 0.11, 5, 12), n.vc, {
                pos: [r0, 0.62 + u0 * 0.2, c0],
                rot: [Math.PI / 2, 0, u0],
                color: 13617056,
              });
            (o.add(new V0(0.12, 0.4, 5), n.vc, {
              pos: [r0 + 0.05, 1.05, c0],
              rot: [0.5, 0, 0.3],
              color: 13617056,
            }),
              N(r0, c0, 0.65));
          } else {
            o.add(new N0(0.32, 0.45, 1.3, 7), n.vc, { pos: [r0, 0.65, c0], color: 4864556, olLo: G0 });
            for (let u0 = 0; u0 < 4; u0++)
              o.add(new V0(0.1, 0.4, 4), n.vc, {
                pos: [r0 + Math.cos(u0 * 1.6) * 0.22, 1.42, c0 + Math.sin(u0 * 1.6) * 0.22],
                rot: [Math.cos(u0) * 0.3, 0, Math.sin(u0) * 0.3],
                color: 5916214,
                outline: !1,
                cast: !1,
              });
            (o.add(new Lt(0.4, 0.05, 4, 14), n.vc, {
              pos: [r0, 0.5, c0],
              rot: [Math.PI / 2 - 0.3, 0, 0],
              color: A.dark,
              outline: !1,
              cast: !1,
            }),
              o.add(new Lt(0.36, 0.05, 4, 14), n.vc, {
                pos: [r0, 0.95, c0],
                rot: [Math.PI / 2 + 0.25, 0, 0],
                color: A.dark,
                outline: !1,
                cast: !1,
                min: 'mid',
              }),
              N(r0, c0, 0.5));
          }
          H(r0, c0, 0.7, 1.2);
        }
      }
    });
    for (const v of qo) {
      const T = v;
      if ((mt == null || mt.habitat(v), mo(v) === 'pond')) {
        for (const [A, w] of [
          [200, 1.1],
          [300, 0.85],
          [20, 0.75],
        ]) {
          const S = p(T, A, T.r + w * 0.95 + 0.1, w * 0.95, 60);
          S &&
            (ge.push({
              p: [S[0], w * 0.3, S[1]],
              r: [e(), e() * 6, e() * 0.3],
              s: [w * 1.15, w * 0.8, w],
              c: new St(0.86, 0.95, 0.82),
            }),
            N(S[0], S[1], w * 0.95));
        }
        const P = p(T, 250, T.r + 0.7, 0.45, 70);
        if (P) {
          const [A, w, S] = P,
            W = -Math.sin(S),
            B = Math.cos(S);
          (o.add(z0(0.32, 0.36, 8), n.vc, {
            matrix: X0([A - W * 1.2, 0.18, w - B * 1.2], [A + W * 1.2, 0.26, w + B * 1.2]),
            color: 5980464,
          }),
            o.add(new R0(0.2, 6, 4), n.vc, {
              pos: [A + W * 0.3, 0.5, w + B * 0.3],
              scale: [1.4, 0.5, 1],
              color: 6257220,
              outline: !1,
              cast: !1,
              min: 'mid',
            }));
          for (const U of [-0.8, 0.8]) f(A + W * U, w + B * U, 0.4) && N(A + W * U, w + B * U, 0.4);
        }
        Uo.push({ x: T.x, y: 0.3, z: T.z, kind: 'mist', size: 2.2, element: 'thuy', place: 'camp:pond' });
      } else if (mo(v) === 'nest') {
        for (const [P, A] of [
          [205, 2.1],
          [265, 1.5],
          [330, 1.1],
          [150, 1.7],
        ]) {
          const w = p(T, P, T.r + 0.75, 0.6, 40);
          if (!w) continue;
          const [S, W] = w;
          o.add(new N0(0.42, 0.55, A, 8), n.vc, { pos: [S, A / 2, W], color: 5126698, olLo: G0 });
          for (let B = 0; B < 4; B++) {
            const U = B * 1.57 + A;
            o.add(new V0(0.13, 0.45 + (B % 2) * 0.3, 4), n.vc, {
              pos: [S + Math.cos(U) * 0.25, A + 0.15, W + Math.sin(U) * 0.25],
              rot: [Math.sin(U) * 0.25, 0, -Math.cos(U) * 0.25],
              color: 7230528,
              outline: !1,
              cast: !1,
            });
          }
          for (let B = 0; B < 3; B++) {
            const U = B * 2.1 + 0.5;
            o.add(z0(0.09, 0.14, 5), n.vc, {
              matrix: X0(
                [S + Math.cos(U) * 0.3, 0.3, W + Math.sin(U) * 0.3],
                [S + Math.cos(U) * 0.95, 0, W + Math.sin(U) * 0.95],
              ),
              color: 5126698,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
          }
          (o.add(new R0(0.3, 6, 4), n.vc, {
            pos: [S + 0.2, A * 0.45, W + 0.3],
            scale: [1.2, 0.6, 0.8],
            color: 5204538,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
            N(S, W, 0.6),
            mt == null || mt.stump(S, W, A),
            H(S, W, 0.7, A));
        }
        for (const P of [235, 300]) {
          const A = p(T, P, T.r + 1.6, 0.45, 40);
          if (!A) continue;
          const [w, S, W] = A,
            B = -Math.sin(W),
            U = Math.cos(W),
            r0 = 1.4;
          if (!(!f(w + B * r0, S + U * r0, 0.4) || !f(w - B * r0, S - U * r0, 0.4))) {
            (o.add(z0(0.34, 0.38, 8), n.vc, {
              matrix: X0([w - B * r0, 0.34, S - U * r0], [w + B * r0, 0.36, S + U * r0]),
              color: 5980464,
              olLo: G0,
            }),
              o.add(new po(0.34, 8), n.vc, {
                pos: [w + B * (r0 + 0.01), 0.36, S + U * (r0 + 0.01)],
                rot: [0, Math.atan2(B, U), 0],
                color: 10189394,
                outline: !1,
                cast: !1,
                min: 'mid',
              }));
            for (const c0 of [-r0 + 0.4, 0, r0 - 0.4]) N(w + B * c0, S + U * c0, 0.42);
            H(w, S, 1.4, 0.8);
          }
        }
        for (let P = 0; P < 6; P++) {
          const A = (P / 6) * 6.283 + 0.4,
            w = T.r - 0.2 + (P % 2) * 0.6,
            S = T.x + Math.cos(A) * w,
            W = T.z + Math.sin(A) * w;
          bo(S, W) < 3.4 ||
            jt(S, W) < Xt ||
            o.add(new Lt(0.55 + (P % 3) * 0.15, 0.08, 4, 9, Math.PI), n.vc, {
              pos: [S, -0.05, W],
              rot: [0, -A + Math.PI / 2, 0],
              color: 4863526,
              outline: !1,
              cast: !1,
            });
        }
        for (let P = 0; P < 2; P++) {
          const A = P * 2.6 + 0.9,
            w = 1.6 + P * 1.1;
          o.add(new Lt(0.62, 0.045, 3, 12, Math.PI * 0.9), n.vc, {
            pos: [T.x + Math.cos(A) * w, 0.03, T.z + Math.sin(A) * w],
            rot: [Math.PI / 2, 0, A],
            scale: [1.4, 0.55, 0.35],
            color: 13616802,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        }
        for (let P = 0; P < 5; P++)
          o.add(new R0(0.09, 6, 4), n.vc, {
            pos: [T.x - 0.6 + (P % 3) * 0.17, 0.07, T.z + 0.9 + ((P / 3) | 0) * 0.16],
            scale: [1, 0.8, 1.25],
            color: 15393484,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
      } else if (mo(v) === 'cairn') {
        const P = [];
        for (let S = 0; S < 11; S++) {
          const W = (S / 11) * 6.283 + 0.2,
            B = T.r + 0.9,
            U = T.x + Math.cos(W) * B,
            r0 = T.z + Math.sin(W) * B;
          f(U, r0, 0.55) && P.push([U, r0, W, S]);
        }
        const A = P.findIndex(
          (S, W) => W < P.length - 1 && P[W + 1][3] === S[3] + 1 && Math.sin(S[2]) < -0.5,
        );
        if (
          (P.forEach(([S, W, B, U], r0) => {
            const c0 = r0 === A || r0 === A + 1,
              K = U % 5 === 3 && !(mt && c0),
              u0 = K ? 0.6 : c0 ? 2.4 : 1.6 + ((U * 7) % 5) * 0.22,
              b0 = K
                ? a0([S, 0.3, W], [Math.PI / 2 - 0.1, -B, 0.2, 'YXZ'])
                : a0([S, 0, W], [((U % 3) - 1) * 0.06, -B + Math.PI / 2, ((U % 2) - 0.5) * 0.08, 'YXZ']),
              E0 = K ? 2 : u0;
            if (
              (o.add(Qa(U, E0), n.vc, {
                parent: b0,
                pos: [0, K ? 0 : E0 / 2, 0],
                outline: !1,
                lo: () => Qa(U, E0, !0),
              }),
              !K && mt)
            )
              mt.cairn(b0, E0);
            else if (!K) {
              const L0 = { parent: b0, outline: !1, cast: !1 };
              for (const O0 of [-1, 1]) {
                const Z0 = { ...L0, rot: [0, 0, Math.PI / 4] };
                (o.add(d(0.39, 0.39, 0.036), n.vc, {
                  ...Z0,
                  pos: [0, E0 * 0.62, O0 * 0.253],
                  color: 5850423,
                }),
                  o.add(d(0.29, 0.29, 0.025), n.vc, {
                    ...Z0,
                    pos: [0, E0 * 0.62, O0 * 0.274],
                    color: 14133863,
                  }),
                  o.add(d(0.15, 0.15, 0.022), n.vc, {
                    ...Z0,
                    pos: [0, E0 * 0.62, O0 * 0.29],
                    color: 7619376,
                    min: 'mid',
                  }));
              }
              o.add(vs(U + 2, !0, 'low'), n.vc, {
                ...L0,
                pos: [0, E0 - 0.024, 0],
                scale: [0.47, 0.145, 0.28],
                min: 'mid',
              });
            }
            (N(S, W, 0.55), H(S, W, 0.6, E0));
          }),
          A >= 0)
        ) {
          const [S, W] = P[A],
            [B, U] = P[A + 1];
          mt == null || mt.lintel(S, W, B, U);
          const r0 = (B - S) / Math.hypot(B - S, U - W),
            c0 = (U - W) / Math.hypot(B - S, U - W);
          o.add(d(0.62, 1, 0.5), n.vc, {
            matrix: X0([S - r0 * 0.45, 2.62, W - c0 * 0.45], [B + r0 * 0.45, 2.62, U + c0 * 0.45]),
            color: 9078653,
            olLo: G0,
          });
        }
        const w = p(T, 300, T.r + 1.6, 0.8, 60);
        if (w) {
          const [S, W, B] = w;
          o.add(d(1.3, 0.45, 1.1), n.vc, { pos: [S, 0.225, W], rot: [0, -B, 0], color: 7828074, olLo: G0 });
          const U = a0([S + Math.cos(B) * 0.4, 0.42, W + Math.sin(B) * 0.4], [0.2, -B + 0.4, 1.35]);
          (o.add(d(0.85, 1, 0.75), n.vc, { parent: U, color: 10327947, olLo: G0 }),
            o.add(d(0.45, 0.55, 0.05), n.vc, {
              parent: U,
              pos: [0, 0.05, 0.39],
              color: 2762276,
              outline: !1,
              cast: !1,
            }),
            o.add(new V0(0.85, 0.55, 4), n.vc, {
              pos: [S + Math.cos(B + 1.2) * 1.2, 0.3, W + Math.sin(B + 1.2) * 1.2],
              rot: [0.4, 0.785 - B, 0.9],
              color: 5917242,
              olLo: G0,
            }),
            o.add(d(0.5, 0.06, 0.3), n.vc, {
              pos: [S - 0.2, 0.47, W + 0.1],
              rot: [0, -B, 0],
              color: 13608540,
              outline: !1,
              cast: !1,
              min: 'mid',
            }),
            N(S, W, 0.85));
          const r0 = S + Math.cos(B + 1.2) * 1.2,
            c0 = W + Math.sin(B + 1.2) * 1.2;
          (f(r0, c0, 0.6) && N(r0, c0, 0.6), H(S, W, 1.2, 1.4));
        }
      } else if (mo(v) === 'marsh') {
        const P = [
          [-5.6, 3.2],
          [-3.2, 2],
          [-1.2, 1.4],
          [0.6, 0],
          [1.7, -1.3],
        ].map(([w, S]) => [T.x + w, T.z + S]);
        Vo(P, 0.42).forEach((w, S) => {
          if (S % 7 === 5 || S % 11 === 8) return;
          const W = S % 4 === 2 ? 0.05 : 0;
          if (
            (o.add(d(1.25 - (S % 3) * 0.08, 0.07, 0.3), n.vc, {
              pos: [w.x, 0.08 - W, w.z],
              rot: [
                ((S % 5) - 2) * 0.03,
                Math.atan2(w.dx, w.dz) + ((S % 3) - 1) * 0.07,
                ((S % 4) - 1.5) * 0.05,
              ],
              color: [6970442, 5918272, 7497042][S % 3],
              outline: !1,
              cast: !1,
            }),
            S % 5 === 0)
          )
            for (const B of [-1, 1])
              o.add(z0(0.06, 0.07, 5), n.vc, {
                pos: [w.x - w.dz * B * 0.7, 0.18, w.z + w.dx * B * 0.7],
                scale: [1, 0.36 + (S % 3) * 0.08, 1],
                color: 5128756,
                outline: !1,
                cast: !1,
                min: 'mid',
              });
        });
        for (const [w, S] of [
          [160, 3.2],
          [255, 2.6],
        ]) {
          const W = p(T, w, T.r + 1, 0.7, 50);
          W &&
            (Ao.push({ p: [W[0], 0, W[1]], r: [0, e() * 6.283, 0], s: S / 3, c: new St(0.72, 0.72, 0.7) }),
            N(W[0], W[1], 0.6));
        }
        for (const w of [300, 40, 110]) {
          const S = p(T, w, T.r + 0.7, 0.5, 50);
          if (!S) continue;
          const [W, B] = S;
          (mt == null || mt.stump(W, B, 0.75),
            o.add(new N0(0.32, 0.5, 0.75, 7), n.vc, {
              pos: [W, 0.375, B],
              color: 4866100,
              outline: !1,
              cast: !1,
              olLo: G0,
            }),
            o.add(new R0(0.3, 6, 4), n.vc, {
              pos: [W, 0.78, B],
              scale: [1.1, 0.4, 1.1],
              color: 6257220,
              outline: !1,
              cast: !1,
              min: 'mid',
            }),
            N(W, B, 0.5));
        }
        Uo.push({ x: T.x, y: 0.3, z: T.z, kind: 'mist', size: T.r, element: 'moc', place: 'camp:marsh' });
      }
    }
  }
  const _a = [];
  function Xo(e, l, a = !1) {
    return (
      _a.push(pc(e, l, a, !1, s || (r.cinderPhone && F))),
      e.traverse((f) => {
        (f.updateMatrix(), (f.matrixAutoUpdate = !1));
      }),
      e
    );
  }
  const Me = new qa(),
    Xs = new Pe(),
    js = new qa();
  let rn,
    $n = !1;
  const ae = new Va();
  function Hs(e, l, a = !!l) {
    if (!i.visible) return;
    Me.setFromProjectionMatrix(Xs.multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse));
    const f = (s || r.cinderPhone) && M === 'high' && l ? mc(Me, l, js) : null;
    for (const p of _a) p(Me, l, null, f, e);
    if ((rn == null || rn(Me, a, l), ($n = !0), M === 'high')) {
      Oa(dn, Me);
      for (const p of j0)
        (ae.center.copy(p.mesh.position),
          (ae.radius = Math.hypot(p.W, p.H, 1.3)),
          (Me.intersectsSphere(ae) || (l != null && l.intersectsSphere(ae))) && Bn(p, dn));
    }
  }
  if (F) {
    const e = [
      ['pine', Lo],
      ['maple', ee],
      ['bare', Ao],
    ];
    c && e.push(['birch', c.birches]);
    for (const [l, a] of e) {
      const f = (d) => Sc(Hn(l, d));
      if (c && l !== 'pine') {
        const d = (b) => {
          const { wood: D, crown: x } = c.winterTree(b, l),
            g = { cast: b !== 'low', receive: b !== 'low' },
            y = Po(D, n.vc, a, g);
          return (x && y.add(Po(x, l === 'birch' ? c.goldLeaves : c.leaves, a, g)), Xo(y, 0));
        };
        _(i, { high: () => d('high'), mid: () => d('mid'), low: () => d('low') });
        continue;
      }
      const p = (d) =>
        c && l === 'pine'
          ? Xo(Po(c.firCrown(d), c.needles, a, { cast: !0, receive: !0 }), 0)
          : Xo(Kn(f(d), n.vc, a, { outline: Ft }), 0, r.chibiSnow && l === 'pine' && d === 'high');
      _(i, {
        high: () => p('high'),
        mid: () => p('mid'),
        low: () => Xo(Po(f('low'), n.vc, a, { cast: !1 }), 0),
      });
    }
  } else {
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
    ].map(([p, d, b]) => ({ p: [p, 0, d], s: b, r: [0, p * 4, 0] }));
    for (const {
      p: [p, , d],
      s: b,
    } of Ao)
      Be(p, d) && e.push({ p: [p - b * 0.59, 0, d + 0.33], s: 0.86 * b, r: [0, d, 0] });
    o.addInst(Hn('brush', 'high'), n.vc, e, { receive: !0 });
    const l = dt(16777215, { vertexColors: !0 });
    s && (l.defines.WINTER_PLAIN = 1);
    const a = Ic(l, nt, Ht),
      f = u == null ? void 0 : u.trees(nt, Ht, Po);
    for (const [p, d] of [
      ['pine', Lo],
      ['maple', ee],
      ['bare', Ao],
    ]) {
      const b = d.map((x) => {
          const g = Math.sin(x.p[0] * 11 + x.p[2] * 5) * 0.12;
          return { ...x, s: [x.s * (0.93 + g), x.s * (1 - g * 0.78), x.s * (0.93 - g * 0.6)] };
        }),
        D = (x) => {
          const g = f
            ? f(p, x, b)
            : a((y) => Po(Hn(p, x), y, b, { cast: x !== 'low', receive: x !== 'low' }));
          return Xo(g);
        };
      _(i, { high: () => D('high'), mid: () => D('mid'), low: () => D('low') });
    }
  }
  for (const e of [...Lo, ...ee, ...Ao]) {
    const l = typeof e.s == 'number' ? e.s : 1;
    H(e.p[0], e.p[2], 1.25 * l, 4.2 * l);
  }
  yield;
  {
    let e = 0,
      l = 0;
    for (; e < (Ot ? 61 : 30) && l++ < 3e3;) {
      const a = Ot ? -78 + h() * 156 : -54 + h() * 108,
        f = -33 + h() * (Ot ? 123 : 88),
        p = Math.min(0.45 + h() * 1.2, _o(a, f, 1) / 1.45);
      if (!an(a, f, p, 3.4 + p)) continue;
      (($o(a, f) > 0.5 || h() < 0.4 ? we : ge).push({
        p: [a, p * 0.3, f],
        r: [h(), h() * 6, h() * 0.4],
        s: [p * (1 + h() * 0.4), p * (0.7 + h() * 0.4), p * (1 + h() * 0.3)],
        c: ne(0.85, 1.05),
      }),
        p > 0.6 ? N(a, f, p * 0.95) : m0(a, f, p),
        e++);
    }
    for (let a = 0; a < 60; a++) {
      const f = h() < 0.33 ? 0 : h() < 0.5 ? 1 : 2,
        p = f === 0 ? -60 - h() * 22 : f === 1 ? 61 + h() * 22 : -80 + h() * 160,
        d = f === 2 ? 60 + h() * 22 : -25 + h() * 105,
        b = Math.min(0.8 + h() * 1.8, _o(p, d, 2) / 1.15),
        D = { p: [p, b * 0.3, d], r: [h(), h() * 6, h() * 0.3], s: [b, b * 0.8, b * 1.1], c: ne(0.85, 1.05) };
      (F && s0.some((x) => Math.hypot(p - x.x, d - x.z) < x.r + b)) || (Ot && Be(p, d)) || we.push(D);
    }
  }
  const qs = F || s ? (...e) => Xo(Po(...e), 0) : Po;
  (yield,
    Jr({ root: i, variant: _, instancedChunks: qs, art: Dt, plain: ge, snow: we, den: On, B: o, vc: n.vc }));
  for (const e of [...ge, ...we, ...On]) H(e.p[0], e.p[2], Math.max(e.s[0], e.s[2]) * 0.95, e.s[1] * 1.1);
  {
    const e = [];
    if (!F)
      for (let p = -82; p < 82; p += 3 + h() * 3)
        Math.abs(p) < 11 ||
          Math.abs(Math.abs(p) - 40) < 4.5 ||
          wt.some((d) => Math.abs(p - d.x) < 6.5) ||
          e.push({
            p: [p, 0, -35.6],
            r: [0, h() * 0.4, 0],
            s: [1.2 + h() * 1, 0.4 + h() * 0.25, 0.7 + h() * 0.3],
          });
    const l = [...Lo, ...ee, ...Ao, ...ge, ...we].filter((p) => Be(p.p[0], p.p[2]));
    for (const p of l) {
      const [d, , b] = p.p;
      if (h() < 0.45 || $o(d, b) < 0.25) continue;
      const D = Math.PI * (0.65 + h() * 0.5),
        x = 0.9 + h() * 0.5,
        g = d + Math.cos(D) * x,
        y = b + Math.sin(D) * x;
      if (no(g, y) < 3.4 || Eo(g, y, 0.8) || xo(g, y, 1.2)) continue;
      let G = !1;
      for (const [Q, n0] of [...Jn, ...rs]) Math.hypot(g - Q, y - n0) < 2.5 && (G = !0);
      G ||
        e.push({
          p: [g, 0, y],
          r: [0, -D + h() * 0.6, 0],
          s: [0.9 + h() * 0.7, 0.22 + h() * 0.12, 0.6 + h() * 0.3],
        });
    }
    const a = (p, d, b = 16777215) => {
        const D = () => new R0(1, p, d, 0, Math.PI * 2, 0, Math.PI / 2);
        return bt([
          { g: D(), c: b },
          { g: D(), m: a0([0.75, 0, 0.2], null, [0.6, 0.8, 0.7]), c: b },
          { g: D(), m: a0([-0.7, 0, -0.15], null, [0.55, 0.7, 0.6]), c: b },
        ]);
      },
      f = dt(14081508);
    (_(i, {
      high: () => Xo(Kn(a(10, 5, f.color), n.vc, e, { cast: !1, receive: !0, outline: Ft }, ds), 0),
      mid: () =>
        Kn(
          a(7, 3, f.color),
          n.vc,
          e.filter((p, d) => p.p[2] === -35.6 || d % 3 !== 0),
          { cast: !1, receive: !0, outline: Ft },
          48,
        ),
      low: null,
    }),
      o.addLow(
        a(6, 2),
        e.filter((p) => p.p[2] === -35.6).map((p) => ({ ...p, c: 14081508 })),
      ));
  }
  {
    const e = [];
    let l = 0;
    for (; e.length < (F ? 720 : 420) && l++ < 8e3;) {
      l % 512 === 0 && (yield);
      const p = F ? -80 + h() * 160 : -60 + h() * 120,
        d = -33 + h() * (F ? 125 : 95);
      if (
        h() < $o(p, d) * 0.8 ||
        no(p, d) < 3 ||
        Math.hypot(p - At.x, d - At.z) < 11 ||
        Math.hypot(p - Wt.x, d - Wt.z) < 12 ||
        Math.hypot(p - gt.x, d - gt.z) < gt.r + 0.7 ||
        (F ? xo(p, d, 0.4) || Ce(p, d) < 0.5 : d < -30 && Math.abs(p) < Wo.halfWidth + 1) ||
        yo.some(([x, g]) => Math.hypot(p - x, d - g) < 4.5) ||
        jt(p, d) < Xt + 0.3 ||
        Eo(p, d, 0.3)
      )
        continue;
      let b = !1;
      for (const x of $)
        if (Math.hypot(p - x.x, d - x.z) < x.r + 0.2) {
          b = !0;
          break;
        }
      if (b) continue;
      const D = [10194773, 11901532, 8355148, 12757096, 9335880];
      e.push({ p: [p, 0, d], r: [0, h() * 6, 0], s: 0.7 + h() * 0.7, c: D[(h() * D.length) | 0] });
    }
    if (F)
      for (let p = e.length - 1; p >= 0; --p) {
        const [d, , b] = e[p].p;
        Math.hypot(d - Pt[0], b - Pt[1]) < 7.65 && e.splice(p, 1);
      }
    const a = [];
    for (let p = 0; p < 5; p++) {
      const d = (p / 5) * Math.PI * 2;
      a.push({
        g: new V0(0.045, 0.6 + (p % 2) * 0.2, 3),
        m: a0([Math.cos(d) * 0.08, 0.3, Math.sin(d) * 0.08], [Math.sin(d) * 0.35, 0, -Math.cos(d) * 0.35]),
      });
    }
    const f = [];
    for (let p = 0; p < 3; p++) {
      const d = (p / 3) * Math.PI * 2;
      f.push({
        g: new V0(0.05, 0.62 + (p % 2) * 0.2, 3, 1, !0),
        m: a0([Math.cos(d) * 0.08, 0.31, Math.sin(d) * 0.08], [Math.sin(d) * 0.35, 0, -Math.cos(d) * 0.35]),
      });
    }
    _(i, {
      high: () => Xo(Po(bt(a), n.plain, e, { cast: !1 }, ds), 0),
      mid: () => Po(bt(f), n.plain, e, { cast: !1 }, 48),
      low: null,
    });
  }
  yield;
  const Gn = (e) => {
    const l = [],
      a = new St(7568006),
      f = new St(6252146),
      p = new St(13226972),
      d = new St(12043215),
      b = (y, G, Q, n0, h0, B0 = 1, A0 = 1, Y = 0.55, E = 9) => {
        const O =
            e === 'high'
              ? new V0(Q, n0, E, 5, !0)
              : e === 'mid'
                ? new V0(Q, n0, E, 3, !0)
                : new V0(Q, n0, Math.max(5, E - 3), 2, !0),
          v = O.attributes.position;
        for (let P = 0; P < v.count; P++) {
          const A = v.getX(P),
            w = v.getY(P),
            S = v.getZ(P),
            W = (w + n0 / 2) / n0;
          if (W > 0.99) {
            v.setXYZ(P, A + (Qn(1, 2, 3, h0) - 0.5) * Q * 0.25, w, S);
            continue;
          }
          const B = Qn(A, w, S, h0),
            U = Qn(A, w, S, h0 + 9),
            r0 = 0.78 + B * 0.44;
          v.setXYZ(P, A * r0, w + (U - 0.5) * n0 * 0.09 * (1 - W), S * r0);
        }
        (O.translate(0, n0 / 2 - 1.5, 0), O.rotateY(h0));
        const T = n0;
        l.push({
          g: O,
          m: a0([y, 0, G], null, [B0, 1, A0]),
          flat: !0,
          f: (P, A, w, S, W, B, U, r0) => {
            const c0 = (A + 1.5) / T,
              K = In(U, h0 | 0, 5);
            c0 > Y + (K - 0.5) * 0.14 && W > 0.15 ? r0.copy(K < 0.5 ? p : d) : r0.copy(K < 0.5 ? a : f);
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
    ].forEach(([y, G, Q, n0], h0) => b(y, G, Q, n0, 11 + h0 * 3.1, 1.35, 0.85));
    for (let y = -84, G = 0; y <= 84; y += 12, G++)
      b(y + (G % 2) * 3, -52 - (G % 3) * 1.5, 9, 9 + ((G * 7) % 6), 40 + G * 1.7, 1.3, 0.9, 0.62, 7);
    for (const y of [-1, 1])
      (b(y * (Ot ? 89 : 72), -40, 13, 24, 7 + y, 1, 1.1, 0.62, 8),
        b(y * (Ot ? 98 : 82), -27, 12, 18, 13 + y, 1, 1.2, 0.62, 8),
        b(y * 66, -52, 11, 20, 17 + y, 1, 1, 0.6, 7));
    for (let y = -16; y <= 112; y += 16)
      (b((Ot ? -108 : -96) - (y % 3) * 3, y, 16, 15 + ((y * 7) % 9), 31 + y, 1, 1.4, 0.58),
        b((Ot ? 108 : 97) + (y % 4) * 2, y + 6, 16, 14 + ((y * 5) % 10), 57 + y, 1, 1.4, 0.58));
    for (let y = -90; y <= 90; y += 17)
      b(
        y + ((y * 3) % 5),
        (Ot ? 124 : 98) + ((y * 7) % 6),
        17,
        13 + Math.abs((y * 11) % 9),
        83 + y,
        1.4,
        1,
        0.58,
      );
    if (F)
      for (const [y, G, Q, n0, h0, B0] of [
        [-64, -5, 10, 17, 1, 1.2],
        [-66, -22, 12, 22, 1, 1],
        [-56, -40, 13, 27, 1.1, 1],
        [-36, -52, 14, 30, 1.2, 0.9],
        [-14, -56, 12, 24, 1.2, 0.85],
        [6, -51, 8, 15, 1, 0.9],
        [24, -52, 10, 18, 1.2, 0.9],
        [-48, -58, 12, 34, 1, 1],
        [-24, -66, 14, 38, 1.2, 1],
      ])
        b(y, G, Q, n0, 140 + y * 0.37 + G * 0.11, h0, B0, 0.5, 8);
    const x = bt(l),
      g = new vt(x, n.vc);
    return ((g.name = 'mountains'), (g.receiveShadow = !1), (g.castShadow = !1), g);
  };
  _(i, { high: () => Gn('high'), mid: () => Gn('mid'), low: () => Gn('low') });
  {
    const e = new Qt(1, 1, 1),
      l = dt(10130053);
    (o.addInst(e, l, fo, { outline: Ft }),
      o.addLow(
        e,
        fo.map((a) => ({ ...a, c: 10130053 })),
        G0,
      ));
  }
  (yield,
    c == null ||
      c.dress({
        B: o,
        M: n,
        matBetween: X0,
        mat4: a0,
        mergeGeos: bt,
        smallFire: Zo,
        lamp: to,
        lamps: _e,
        glowWarm: ot,
        shadowBlobs: j,
        makeBanner: Co,
        flames: Re,
        roads: Ke,
        span: le,
        fires: Ge,
        onBridge: ns,
        inWater: xo,
        roadDist: no,
        pines: Lo,
        bares: Ao,
        autumns: ee,
        bridges: Se,
        ice: { stream: ao, width: Xt, pond: gt, distance: jt },
      }));
  const se = (() => {
      if (F) {
        for (let g = 0; g < 1500 * 4; g++) h();
        return zc({
          THREE: jn,
          root: i,
          onDetail: R,
          rng: It,
          emitters: [
            ...wt.map((g) => [g.x - g.nx * 1.2, g.id === 'main' ? 8.6 : 7.4, g.z - g.nz * 1.2]),
            [-16.6, 9.5, -2.2],
            [-2.2, 9.5, -16.6],
            ...[15, 30, 62, 78, 112, 135, -25].map((g) => [
              Zt.x + Math.cos((g * Math.PI) / 180) * (Zt.r - 0.6),
              0.4,
              Zt.z + Math.sin((g * Math.PI) / 180) * (Zt.r - 0.6),
            ]),
          ],
          level: r.storm,
          flakeScale: c ? 0.58 : 1,
        });
      }
      const e = 2300,
        l = 64,
        a = 22,
        f = It(10722),
        p = new Float32Array(e * 3),
        d = new Float32Array(e);
      for (let g = 0; g < e; g++) {
        const y = g < 1500 ? h : f;
        ((p[g * 3] = (y() - 0.5) * l),
          (p[g * 3 + 1] = y() * a),
          (p[g * 3 + 2] = (y() - 0.5) * l),
          (d[g] = y()));
      }
      const b = new pe();
      (b.setAttribute('position', new so(p, 3)), b.setAttribute('aRand', new so(d, 1)));
      const D = new ea({
          uniforms: {
            uTime: { value: 0 },
            uFlow: nt.flow,
            uFocus: { value: new Vt() },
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
          p.y = mod(p.y - t * (0.8 + aRand * 0.8), ${a.toFixed(1)});
          float gust = sin(t * .91 + p.z * .15 + p.y * .34);
          p.xz += uFlow.zw * (.86 + .29 * aRand);
          p.x += sin(t * .64 + aRand * 40.) * .65 + gust * (.46 + .37 * aRand);
          p.z += cos(t * 0.45 + aRand * 25.0) * 0.6;
          vec2 rel = mod(p.xz - uFocus.xz + ${(l / 2).toFixed(1)}, ${l.toFixed(1)}) - ${(l / 2).toFixed(1)};
          vec4 mv = viewMatrix * vec4(uFocus.x + rel.x, p.y, uFocus.z + rel.y, 1.0);
          gl_Position = projectionMatrix * mv;
          float dist = max(-mv.z, 0.1);
          gl_PointSize = clamp((.045 + aRand * aRand * .082) * uScale / dist, 1.0, uMaxSize);
          vA = smoothstep(0.0, 1.5, p.y) * (1.0 - smoothstep(${(a - 4).toFixed(1)}, ${a.toFixed(1)}, p.y))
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
        x = new ar(b, D);
      return (
        (x.frustumCulled = !1),
        (x.renderOrder = 10),
        (x.onBeforeRender = (g, y, G) => {
          D.uniforms.uScale.value = G.projectionMatrix.elements[5] * g.domElement.height * 0.5;
        }),
        i.add(x),
        R.push((g) => {
          (b.setDrawRange(0, g === 'high' ? e : g === 'mid' ? 1180 : 460),
            (D.uniforms.uMaxSize.value = g === 'high' ? 9 : g === 'mid' ? 7 : 5));
        }),
        D
      );
    })(),
    be = [Re.outer, Re.mid, Re.core].map((e, l) => {
      const a = new na($s, e, Math.max(1, te[l].length));
      return (
        (a.count = te[l].length),
        (a.castShadow = !1),
        (a.frustumCulled = !1),
        a.setColorAt(0, new St(1, 1, 1)),
        (a.name = 'flames-' + l),
        i.add(a),
        a
      );
    }),
    Fa = new Pe(),
    cn = new Vt(),
    ln = new Vt(),
    fn = new Ss(),
    re = new St();
  function Oa(e, l) {
    for (let a = 0; a < 3; a++) {
      const f = be[a],
        p = te[a];
      let d = 0;
      for (let b = 0; b < p.length; b++) {
        const D = p[b];
        if (D.grp && !D.grp.visible) continue;
        const x = D.flare ? D.flare() : 0,
          g = 1 + 0.7 * x;
        if (
          l &&
          (ae.center.set(D.x, D.y, D.z), (ae.radius = D.sx * g * (4 + x) + 1.1), !l.intersectsSphere(ae))
        )
          continue;
        const y =
          Math.sin(e * 11 + D.ph) * 0.5 +
          Math.sin(e * 17.3 + D.ph * 2) * 0.3 +
          Math.sin(e * 5.1 + D.ph) * 0.2;
        (cn.set(D.x, D.y, D.z),
          fn.setFromAxisAngle(qe, e * D.spin + D.ph),
          ln.set(D.sx * g * (1 - y * 0.06), D.sx * g * (1 + y * 0.16 + 0.2 * x), D.sx * g * (1 - y * 0.06)),
          f.setMatrixAt(d, Fa.compose(cn, fn, ln)),
          Ra(f, d++, a, D, x));
      }
      ((f.count = d),
        (f.visible = d > 0),
        d && ((f.instanceMatrix.needsUpdate = !0), (f.instanceColor.needsUpdate = !0)));
    }
  }
  function Ra(e, l, a, f, p) {
    (a === 2 ? re.setRGB(1 + 0.667 * p, 1 - 0.41 * p, 1 - 0.56 * p) : re.setRGB(1, 1, 1),
      f.tint && re.setRGB(re.r * f.tint[0], re.g * f.tint[1], re.b * f.tint[2]),
      e.setColorAt(l, re));
  }
  const Wn = (() => {
    const e = new ye(
      [
        [0, 0],
        [0.56, 0.22],
        [0.42, 0.85],
        [0, 1.5],
      ].map(([a, f]) => new Bt(a, f)),
      5,
    );
    let l = null;
    return {
      geo: e,
      get built() {
        return !!l;
      },
      meshes() {
        return (
          l ||
          ((l = [0, 2].map((a) => {
            const f = new na(e, be[a].material, Math.max(1, te[a].length));
            return (
              (f.count = 0),
              (f.castShadow = !1),
              (f.frustumCulled = !1),
              f.setColorAt(0, new St(1, 1, 1)),
              (f.name = 'flames-lo-' + a),
              i.add(f),
              f
            );
          })),
          I.set(e, () => M === 'low'),
          l)
        );
      },
    };
  })();
  for (const e of be) I.set(e.geometry, () => M !== 'low');
  const $a = { mid: 72, low: 58 },
    Vs = [0, 1, 2],
    Js = [0, 2];
  function Ga(e, l, a, f) {
    const p = $a[M] * $a[M],
      d = l ? l.x : 0,
      b = l ? l.z : 0;
    for (let D = 0; D < a.length; D++) {
      const x = a[D],
        g = f[D],
        y = te[g];
      let G = 0;
      for (let Q = 0; Q < y.length; Q++) {
        const n0 = y[Q];
        if (n0.grp && !n0.grp.visible) continue;
        const h0 = n0.x - d,
          B0 = n0.z - b;
        if (h0 * h0 + B0 * B0 > p) continue;
        const A0 = n0.flare ? n0.flare() : 0,
          Y = 1 + 0.7 * A0,
          E =
            Math.sin(e * 11 + n0.ph) * 0.5 +
            Math.sin(e * 17.3 + n0.ph * 2) * 0.3 +
            Math.sin(e * 5.1 + n0.ph) * 0.2;
        (cn.set(n0.x, n0.y, n0.z),
          fn.setFromAxisAngle(qe, e * n0.spin + n0.ph),
          ln.set(
            n0.sx * Y * (1 - E * 0.06),
            n0.sx * Y * (1 + E * 0.16 + 0.2 * A0),
            n0.sx * Y * (1 - E * 0.06),
          ),
          x.setMatrixAt(G, Fa.compose(cn, fn, ln)),
          Ra(x, G, g, n0, A0),
          G++);
      }
      ((x.count = G),
        (x.instanceMatrix.needsUpdate = !0),
        x.instanceColor && (x.instanceColor.needsUpdate = !0));
    }
  }
  (R.push((e) => {
    const l = e === 'low';
    for (let a = 0; a < 3; a++) ((be[a].visible = !l), e === 'high' && (be[a].count = te[a].length));
    if (l || Wn.built) for (const a of Wn.meshes()) a.visible = l;
  }),
    yield);
  function* Wa() {
    const e = new eo();
    return (
      (e.name = 'scenery'),
      (e.matrixAutoUpdate = !1),
      yield* o.build(e, n.vc, s || r.cinderPhone),
      (rn = Dr(e, !1, (F && r.cinderPhone) || s)),
      e
    );
  }
  const Qs = M === 'low' ? null : yield* Wa();
  (_(i, {
    high: () => Qs || Wa(),
    mid: 'high',
    *low() {
      const e = new eo();
      return (
        (e.name = 'scenery-low'),
        yield* o.buildLow(
          e,
          new Map([
            [n.crate, 9069632],
            [n.plank, 8148534],
            [n.lattice, 13152390],
            [n.door, 7222308],
            [tn.plaque, 2043480],
            [tn.lantern, 14172202],
          ]),
          n.vc,
        ),
        e
      );
    },
  }),
    yield);
  const Ys = Is(qt, $, o0);
  function Bn(e, l) {
    const a = e.geo.attributes.position.array,
      f = e.geo.attributes.normal.array,
      p = e.base,
      d = nt ? nt.strength : 0;
    if ((nt && (l = nt.phase / 2.4), e.wave)) return e.wave(l, d);
    const b = e.nx + 1,
      D = e.ny + 1;
    for (let x = 0; x < D; x++)
      for (let g = 0; g < b; g++) {
        const y = (x * b + g) * 3,
          G = p[y],
          Q = p[y + 1],
          n0 = Math.abs(G) / e.W,
          h0 =
            Math.sin(l * 2.4 + e.seed - n0 * 4 + Q * 0.45) * 0.34 +
            Math.sin(l * 3.9 + e.seed * 2 - n0 * 7 + Q * 0.9) * 0.1;
        a[y + 2] = (h0 * (1 + 0.88 * d) + 0.08 * d) * n0 * (0.6 + 0.4 * (-Q / e.H));
      }
    for (let x = 0; x < D; x++)
      for (let g = 0; g < b; g++) {
        const y = (x * b + g) * 3,
          G = g > 0 ? g - 1 : g,
          Q = g < e.nx ? g + 1 : g,
          n0 = x > 0 ? x - 1 : x,
          h0 = x < e.ny ? x + 1 : x,
          B0 = (x * b + G) * 3,
          A0 = (x * b + Q) * 3,
          Y = (n0 * b + g) * 3,
          E = (h0 * b + g) * 3,
          O = (a[A0 + 2] - a[B0 + 2]) / (p[A0] - p[B0]),
          v = (a[E + 2] - a[Y + 2]) / (p[E + 1] - p[Y + 1]),
          T = Math.sqrt(O * O + v * v + 1);
        ((f[y] = -O / T), (f[y + 1] = -v / T), (f[y + 2] = 1 / T));
      }
    ((e.geo.attributes.position.needsUpdate = !0), (e.geo.attributes.normal.needsUpdate = !0));
  }
  const Ks = Qr(i, _e, c ? 0.52 : 1);
  let dn = 0,
    Ba = null,
    Na = 'battle';
  function Nn(e, l, a, f = Na) {
    ((dn = l),
      (Ba = a),
      (Na = f),
      c == null || c.update(l, a, f),
      nt == null || nt.update(e),
      Ht && a && Ht.set(a.x, 1.28, a.z),
      Ks(l, F || Oe[0].grp.visible, (nt == null ? void 0 : nt.strength) ?? 0.28),
      W0 && ((Y0 && M === 'low' && W0.light()) !== pt ? kt() : pt && W0.bake()),
      M === 'high' ? $n || Oa(l) : M === 'mid' ? Ga(l, a, be, Vs) : Ga(l, a, Wn.meshes(), Js));
    for (let p = 0; p < J0.length; p++) {
      const d = J0[p],
        b =
          Math.sin(l * 9.3 + d.ph) * 0.5 +
          Math.sin(l * 14.7 + d.ph * 1.7) * 0.3 +
          Math.sin(l * 3.1 + d.ph) * 0.2;
      d.light.intensity = d.base * (1 + b * d.amt);
    }
    for (let p = 0; p < ht.length; p++) {
      const d = ht[p];
      ((d.o.rotation.z = Math.sin(l * 1.3 + d.ph) * 0.04),
        nt && (d.o.rotation.z += (0.08 + 0.06 * Math.sin(nt.phase + d.ph)) * nt.strength),
        (d.o.rotation.x = Math.sin(l * 0.9 + d.ph * 2) * 0.03));
    }
    if (M === 'high') {
      if (!$n) for (const p of j0) Bn(p, l);
    } else {
      const p = M === 'mid' ? 70 : 55,
        d = a ? a.x : 0,
        b = a ? a.z : 0;
      for (let D = 0; D < j0.length; D++) {
        const x = j0[D],
          g = x.x - d,
          y = x.z - b;
        (g * g + y * y < p * p || !x.waved) && (Bn(x, l), (x.waved = !0));
      }
    }
    se.update
      ? se.update(e, l, a, f)
      : ((se.uniforms.uTime.value = l), a && se.uniforms.uFocus.value.copy(a));
    for (let p = 0; p < oe.length; p++) oe[p].update(e, l);
    (co && co.update && co.update(e, l, a),
      Rn && Rn.update(e, l, a),
      Ln.update(e),
      nn == null || nn.update(e, l));
    for (let p = 0; p < We.length; p++) We[p].update(e, l);
  }
  for (const e of oe) e.setHealth(1);
  I0 = !0;
  function tr(e, l, a) {
    const f = e.built[l];
    f &&
      f.traverse((p) => {
        p.geometry && a.set(p.geometry, !0);
      });
  }
  function or() {
    const e = new Map(),
      l = new Map();
    for (const a of L) {
      const f = g0(a, M);
      for (const p in a.built) tr(a, p, p === f ? e : l);
    }
    for (const [a, f] of I) (f() ? e : l).set(a, !0);
    for (const a of l.keys()) e.has(a) || a.dispose();
    for (const a in q) (pt || q[a] !== C0.map) && q[a].dispose();
  }
  function Za(e) {
    M = e;
    for (const l of L) Je(Z(l, e));
    for (const l of R) l(e);
    (kt(), c == null || c.setDetail(e));
  }
  function er(e) {
    e === M || !Vn.includes(e) || (Za(e), or(), Nn(0, dn, Ba));
  }
  return (
    Za(M),
    Nn(0, 0, null),
    {
      bounds: { ...qt },
      circles: $,
      boxes: o0,
      resolve: Ys,
      roads: Ke.map((e) => e.map((l) => l.slice())),
      trails: Ot ? vn : void 0,
      wallZ: F ? null : Mt,
      ...(F
        ? {
            wall: es.map((e) => e.slice()),
            isle: { x: Zt.x, z: Zt.z, r: Zt.r, R: Zt.R },
            bridges: Qo.map((e) => e.map((l) => l.slice())),
          }
        : {}),
      safeZone: { x: At.x, z: At.z, r: At.r },
      spots: JSON.parse(JSON.stringify(Go)),
      shopSpots: Ea.map((e) => ({ ...e })),
      kingSpots: Io.map((e) => ({ ...e, element: mn[e.type] })),
      campSpots: qo.map((e) => ({ ...e, mobs: e.mobs.map((l) => l.slice()) })),
      ambientEmitters: Uo.map((e) => ({ ...e })),
      fires: Ge,
      update: Nn,
      cullTrees: Hs,
      ...(!F && {
        wind: nt,
        gust: (e) => nt.gust(e),
        setKingActive(e, l) {
          nn.setActive(e, l);
        },
        surfaceAt: Dc(Se, (e, l) => jt(e, l) < Xt || (e - gt.x) ** 2 + (l - gt.z) ** 2 < gt.r ** 2, no),
      }),
      gates: oe.map((e) => ({ ...e.point })),
      gateEmitters: Zs,
      setGateHealth(e, l) {
        const a = oe[e];
        a && a.setHealth(l);
      },
      gateHit(e, l) {
        const a = oe[e];
        a && a.hit(l);
      },
      spawns: We.map((e) => ({ x: e.x, z: e.z, lane: e.lane })),
      setSpawnActive(e, l, a = !1) {
        const f = We[e];
        (f && ((f.on = !!l), (f.incoming = a)), c == null || c.setLane(e, l, a));
      },
      *prepareDetail(e) {
        if (e === M || !Vn.includes(e)) return;
        for (const a of L) (yield* Z(a, e, !0), yield);
        co && (yield* co.prepareDetail(e));
        const l = yield* S0(e);
        return {
          texture: l === C0.map ? null : l,
          surfaces: [
            [T0, C0],
            [k0, _0],
          ],
        };
      },
      setDetail: er,
      setDirect(e) {
        ((e = !!e), e !== Y0 && ((Y0 = e), kt()));
      },
      getDetail: () => M,
      setStorm(e) {
        se.setLevel && se.setLevel(e);
      },
      stormFog: se.stormFog,
    }
  );
}
export {
  k as C,
  Ro as CJK,
  ia as FORECOURT,
  xa as GATE_FRONT_DEPTH,
  uo as LANE_CLEAR,
  Sn as SPAWN_CLEAR,
  xn as TB_COURT_R,
  Le as WALK_MARGIN,
  x0 as boxGeo,
  Gl as buildWorld,
  wl as buildWorldSteps,
  Ct as canvasTex,
  z0 as cylY,
  In as hash2,
  Po as instancedChunks,
  Kn as instancedChunksHull,
  $l as laneClearanceReport,
  Et as makeCanvas,
  a0 as mat4,
  X0 as matBetween,
  bt as mergeGeos,
  hl as pineGeo,
  Rl as prepareWorld,
  vs as rockGeo,
};
