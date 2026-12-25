const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      'assets/cinderLake-CbuLbnbs.js',
      'assets/three.module-DmVVhVvg.js',
      'assets/cinderAssets-BjOfoaHH.js',
      'assets/map-BTntZ7Ml.js',
      'assets/firelight-BSdzo6cN.js',
      'assets/toon-mYFpz2Z5.js',
      'assets/looks-B8KAUUsr.js',
      'assets/changbaiLook-BCefswYW.js',
      'assets/stone-TEwUz6Hs.js',
      'assets/maple-B_QncDZ7.js',
    ]),
) => i.map((i) => d[i]);
import { _ as Ra } from './preload-helper-ckwbz45p.js';
import {
  c as Lt,
  B as zo,
  G as ce,
  V as Ao,
  M as xe,
  b as jt,
  a as Fo,
  w as I0,
  C as Wo,
  P as ae,
  X as o0,
  ad as So,
  aC as D0,
  d as Gt,
  e as At,
  T as bo,
  D as Tn,
  A as Cn,
  F as In,
  g as r0,
  h as Dn,
  I as W0,
  n as Wa,
  S as Ua,
  R as Za,
  t as Xa,
  Q as aa,
  v as ja,
  k as M0,
  j as Oo,
  Y as Ha,
  o as qa,
  p as Ja,
  O as Ka,
  q as Ln,
  U as Qa,
  r as Va,
  W as Ya,
  N as ts,
  s as os,
  l as An,
  as as es,
  x as ns,
  y as as,
  z as ss,
  H as rs,
  J as is,
  K as cs,
  Z as ls,
  a9 as fs,
  i as L0,
  E as ds,
  aF as En,
} from './three.module-DmVVhVvg.js';
import { w as hs } from './winterBanner-BrmZ5tN0.js';
import { s as _n, f as ps } from './stone-TEwUz6Hs.js';
import { m as sa, a as Fn, s as us } from './mergeScenery-DRBigSk7.js';
import {
  f as $e,
  t as Kt,
  r as go,
  o as vo,
  a as Ft,
  e as U0,
  i as ms,
  d as On,
  g as xs,
  p as $n,
} from './toon-mYFpz2Z5.js';
import {
  s as gs,
  w as ws,
  i as Ms,
  c as bs,
  g as vs,
  m as tn,
  r as ys,
  u as ks,
  y as Ss,
  z as zs,
  A as Ps,
  C as Ts,
  b as Cs,
  h as on,
  l as Is,
  D as Ds,
  E as Ls,
  p as Bn,
  F as As,
  G as Es,
  H as _s,
  I as Nn,
  J as Fs,
  K as Os,
  N as $s,
  M as i0,
  O as Bs,
  P as Ns,
  n as To,
  t as Gs,
  a as Rs,
} from './passWoods-B-KZTmgu.js';
import { l as Ws } from './cinderAssets-BjOfoaHH.js';
import { s as Us, b as Zs } from './battleView-DuvLsIHW.js';
import { m as ra } from './resolve-C556_1NC.js';
import { M as Xs, T as b0, n as Gn, ap as A0, aq as js, g as Hs, o as c0, m as qs } from './map-BTntZ7Ml.js';
import { E as Rn } from './elements-QiB4Q42q.js';
import { p as Js, s as Ks, b as Qs, f as Vs } from './blizzard-CFjXk6La.js';
import { c as Z0 } from './changbaiLook-BCefswYW.js';
import './fx-SsD-wn0D.js';
import './stormLevel-BVg3CaNg.js';
const ia = 'truongbach',
  en = Xs[ia],
  ve = ia,
  Ee = Zs(ve),
  {
    LANES: wo,
    GATES: no,
    GATE_PATHS: ei,
    WALL_WALK: ni,
    HERO_SPAWN: Io,
    NPC_SPOTS: ye,
    BOUNDS: Ys,
    KING_SPOTS: ke,
    SHOPS: Be,
    CAMPS: se,
    ROUTES: tr,
  } = en,
  Eo = ve === 'truongbach';
let fo = null,
  e0 = null,
  ca = null;
async function or() {
  if (!Z0(ve) || !Eo) return null;
  try {
    const { loadCinderLake: t } = await Ra(
      async () => {
        const { loadCinderLake: a } = await import('./cinderLake-CbuLbnbs.js');
        return { loadCinderLake: a };
      },
      __vite__mapDeps([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
    );
    return await t();
  } catch (t) {
    return (console.warn('Optional materials unavailable. Using the winter terrain.', t), null);
  }
}
async function ai(t) {
  typeof Image > 'u' || ([fo, e0, ca] = await Promise.all([Is(Z0(ve)), or(), Z0(ve) && Ws(ve, t)]));
}
const ze = !!en.expanded,
  Xt = ze || Eo,
  l0 = tn.trails,
  Le = (t, a) => $s(t, a, l0),
  Ae = Xt ? 216 : 180,
  ao = { ...Ys },
  E0 = ['low', 'mid', 'high'],
  er = -38,
  Ut = c0.slice(),
  Ge = (() => {
    const t = [],
      a = new Set();
    return (
      tr.forEach((e, s) =>
        e.forEach((i, d) => {
          const y = i.slice(wo[s].pts.length - 1).map((m) => m.slice()),
            r = JSON.stringify(y);
          y.length > 1 &&
            !a.has(r) &&
            (a.add(r), t.push({ id: `route ${wo[s].id}>${no[d].id}`, gate: d, pts: y }));
        }),
      ),
      t
    );
  })(),
  v0 = (() => {
    const t = (s, i) =>
        [s, i]
          .map((d) => d.map((y) => y.toFixed(3)).join(','))
          .sort()
          .join('|'),
      a = new Set();
    for (const s of [...wo, ...Ge])
      for (let i = 0; i < s.pts.length - 1; i++) a.add(t(s.pts[i], s.pts[i + 1]));
    const e = [];
    return (
      (en.LINKS || []).forEach((s, i) =>
        s.forEach((d, y) => {
          if (d)
            for (let r = 0; r < d.length - 1; r++) {
              const m = t(d[r], d[r + 1]);
              a.has(m) ||
                (a.add(m),
                e.push({
                  id: `link ${no[i].id}>${no[y].id}`,
                  gate: y,
                  pts: [d[r].slice(), d[r + 1].slice()],
                }));
            }
        }),
      ),
      e
    );
  })(),
  la = [...wo, ...Ge, ...v0];
no.findIndex((t) => t.id === 'main') >= 0 && no.findIndex((t) => t.id === 'main');
const Yt = b0,
  Zo = b0.bridges.map((t, a) => qs(a)),
  fa = (t, a) => Math.hypot(t - Yt.x, a - Yt.z),
  Co = (t, a, e = 0) => {
    const s = fa(t, a);
    return s > Yt.r - e && s < Yt.R + e;
  },
  Se = (t, a) => Math.max(t, a, (t + a + 14) * Math.SQRT1_2),
  nr = (t, a, e) => {
    const [s, i] = Zo[e];
    return No(t, a, s[0], s[1], i[0], i[1]);
  },
  Wn = (t, a, e = 0) => Zo.some((s, i) => nr(t, a, i) < b0.bridges[i].w + e),
  ar = [...wo, ...Ge, ...v0].map((t) => t.pts.map((a) => a.slice())),
  X0 = ar,
  j0 = X0.flatMap((t) => {
    const a = [];
    let e = [];
    for (let s = 0; s < t.length; s++) {
      e.push(t[s].slice());
      const i = Zo.find(([d, y]) => y[0] === t[s][0] && y[1] === t[s][1]);
      i && s + 1 < t.length && t[s + 1][0] === i[0][0] && t[s + 1][1] === i[0][1] && (a.push(e), (e = []));
    }
    return (a.push(e), a.filter((s) => s.length > 1));
  }),
  to = { x: Io.x - 3.4, z: Io.z + 0.6, r: 7.2 },
  f0 = 900,
  Qt = { x: f0, z: f0, r: 10.5 },
  Vt = { x: A0.x, z: A0.z, r: A0.r },
  Un = { x: -f0, z: f0 },
  Do = (t) => t.look || t.id,
  Zn = [],
  yo = [];
ze && (yo.unshift([110, -11], [93, -5], [81, 1], [74, 4]), yo.push([-76, 23], [-94, 22], [-111, 29]));
const so = 2.5;
function ro(t, a) {
  let e = 1 / 0;
  for (let s = 0; s < yo.length - 1; s++)
    e = Math.min(e, No(t, a, yo[s][0], yo[s][1], yo[s + 1][0], yo[s + 1][1]));
  return e;
}
const _e = wo
  .map((t) => {
    for (let a = 0; a < t.pts.length - 1; a++)
      for (let e = 0; e < yo.length - 1; e++) {
        const [s, i] = t.pts[a],
          [d, y] = t.pts[a + 1],
          [r, m] = yo[e],
          [w, k] = yo[e + 1],
          ot = d - s,
          D = y - i,
          S = w - r,
          L = k - m,
          T = ot * L - D * S;
        if (Math.abs(T) < 1e-9) continue;
        const U = ((r - s) * L - (m - i) * S) / T,
          v = ((r - s) * D - (m - i) * ot) / T;
        if (U >= 0 && U <= 1 && v >= 0 && v <= 1) {
          const o = Math.hypot(ot, D);
          return { lane: t.id, x: s + ot * U, z: i + D * U, dx: ot / o, dz: D / o };
        }
      }
    return null;
  })
  .filter(Boolean);
function Xn(t, a) {
  const [e, s] = t[a - 1],
    [i, d] = t[a],
    [y, r] = t[a + 1],
    m = Math.hypot(i - e, d - s),
    w = Math.hypot(y - i, r - d),
    k = (i - e) / m - (y - i) / w,
    ot = (d - s) / m - (r - d) / w,
    D = Math.hypot(k, ot);
  return D < 0.35 ? null : [k / D, ot / D];
}
function re(t, a) {
  const e = [];
  let s = 0,
    i = 0;
  for (let d = 0; d < t.length - 1; d++) {
    const [y, r] = t[d],
      [m, w] = t[d + 1],
      k = Math.hypot(m - y, w - r);
    if (!k) continue;
    const ot = (m - y) / k,
      D = (w - r) / k;
    let S = i;
    for (; S <= k; S += a) e.push({ x: y + ot * S, z: r + D * S, dx: ot, dz: D, s: s + S });
    ((i = S - k), (s += k));
  }
  return e;
}
const ie = {
    spawn: [Io.x, Io.z],
    elder: ye.elder.slice(),
    captain: ye.captain.slice(),
    teaLady: ye.teaLady.slice(),
    guards: no.flatMap((t) =>
      [-1, 1].map((a) => {
        const e = a * (t.halfWidth + 2.4),
          s = 2;
        return [
          +(t.x - t.nz * e + t.nx * s).toFixed(3),
          +(t.z + t.nx * e + t.nz * s).toFixed(3),
          +Math.atan2(t.nx, t.nz).toFixed(4),
        ];
      }),
    ),
    wallGuards: [],
    banditCamp: [34, 34],
    wolfDen: [-44, 26],
  },
  jn = [ie.spawn, ie.elder, ie.captain, ie.teaLady, ...ie.guards],
  Bo = wo.map((t) => t.pts[0]),
  H0 = {
    kingPipa: 'moc',
    kingSerpent: 'kim',
    kingSword: 'hoa',
    kingViper: 'moc',
    kingMantis: 'kim',
    kingMonkey: 'hoa',
  },
  d0 = [
    ...ke.map((t) => ({ what: `king arena ${t.type}`, x: t.x, z: t.z, r: t.r })),
    ...se.map((t) => ({ what: `camp ${t.id}`, x: t.x, z: t.z, r: t.r })),
  ],
  me = (t, a, e = 0) => d0.some((s) => Math.hypot(t - s.x, a - s.z) < s.r + e),
  Hn = 2.2,
  n0 = { r: 11, cam: 14, low: 2 },
  q0 = (t, a, e) => {
    const s = a - t.x,
      i = e - t.z,
      d = Math.hypot(s, i);
    return d > 1e-6 ? (s + i) / (Math.SQRT2 * d) : 0;
  },
  sr = (t, a, e) => n0.r + (n0.cam - n0.r) * Math.min(1, Math.max(0, (q0(t, a, e) - 0.2) / 0.5)),
  Fe = (t, a, e = 0) => ke.some((s) => Math.hypot(t - s.x, a - s.z) < sr(s, t, a) + e),
  Ye = (t, a, e = 0) => (Fe(t, a, e) ? n0.low : 1 / 0),
  J0 = (t) => [t.x - 2.4, 2.6],
  we = { x: c0[0], z: c0[1] },
  h0 = (t) => {
    const a = we.x - t.x,
      e = we.z - t.z,
      s = Math.hypot(a, e) || 1;
    return [a / s, e / s];
  },
  Po = 2.8,
  p0 = 6,
  rr = { minX: -7, maxX: 7, minZ: -34.6, maxZ: -27 },
  si = 0.6,
  da = 1.6,
  ir = [],
  ha = no.map((t) => ({ g: t, hu: t.halfWidth + 1.2, v0: 0.6, v1: t.front + da })),
  cr = no.map((t) => ({ g: t, hu: t.halfWidth, v0: t.front, v1: t.front + da })),
  a0 = 7,
  lr = 7.6,
  Uo = 18;
function nn(t, a, e) {
  const { g: s } = e,
    i = t - s.x,
    d = a - s.z,
    y = -i * s.nz + d * s.nx,
    r = i * s.nx + d * s.nz;
  return Math.hypot(Math.max(0, Math.abs(y) - e.hu), Math.max(0, e.v0 - r, r - e.v1));
}
function fr(t, a) {
  let e = 1 / 0;
  const s = Math.max(2, Math.ceil((t.maxX - t.minX) / 0.1)),
    i = Math.max(2, Math.ceil((t.maxZ - t.minZ) / 0.1));
  for (let y = 0; y <= s; y++)
    for (let r = 0; r <= i; r++)
      (y > 0 && y < s && r > 0 && r < i) ||
        (e = Math.min(e, nn(t.minX + ((t.maxX - t.minX) * y) / s, t.minZ + ((t.maxZ - t.minZ) * r) / i, a)));
  const { g: d } = a;
  for (const y of [-1, 1])
    for (const r of [a.v0, a.v1]) {
      const m = d.x - d.nz * y * a.hu + d.nx * r,
        w = d.z + d.nx * y * a.hu + d.nz * r;
      if (m >= t.minX && m <= t.maxX && w >= t.minZ && w <= t.maxZ) return -1;
    }
  return e;
}
const K0 = new WeakSet();
function _o(t, a) {
  let e = 1 / 0;
  for (const s of la)
    for (let i = 0; i < s.pts.length - 1; i++) {
      const d = No(t, a, s.pts[i][0], s.pts[i][1], s.pts[i + 1][0], s.pts[i + 1][1]);
      d < e && (e = d);
    }
  return e;
}
function uo(t, a, e, s = 0.05) {
  if (_o(t, a) < Po + e + s) return !1;
  for (const [i, d] of Bo) if (Math.hypot(t - i, a - d) < p0 + e + s) return !1;
  {
    for (const i of ha) if (nn(t, a, i) < e + s) return !1;
    if (Co(t, a, e + s) || Se(t, a) < e + s + 0.5 || Math.hypot(t - Ut[0], a - Ut[1]) < a0 + e + s) return !1;
  }
  return !(Math.hypot(t - Io.x, a - Io.z) < Io.r + e + s);
}
const u0 = (t, a, e) => Math.hypot(t - i0(t, e.minX, e.maxX), a - i0(a, e.minZ, e.maxZ)),
  dr = (t, a) => Math.max(t.minX - a.maxX, a.minX - t.maxX, t.minZ - a.maxZ, a.minZ - t.maxZ);
function hr(t, a, e, s, i) {
  let d = 1 / 0;
  const y = Math.hypot(e - t, s - a),
    r = Math.max(1, Math.ceil(y / 0.02));
  for (let m = 0; m <= r; m++) {
    const w = m / r;
    d = Math.min(d, u0(t + (e - t) * w, a + (s - a) * w, i));
  }
  for (const [m, w] of [
    [i.minX, i.minZ],
    [i.maxX, i.minZ],
    [i.minX, i.maxZ],
    [i.maxX, i.maxZ],
  ])
    d = Math.min(d, No(m, w, t, a, e, s));
  return d;
}
function ri(t, a, e = {}) {
  const s = e.lanes || wo,
    i = e.routes || [...Ge, ...v0],
    d = (D) => K0.has(D),
    y = [],
    r = e.heroSpawn || Io,
    m = e.npcs || [...Object.values(ye), ...ie.guards],
    w = e.zones || d0,
    k = e.shops || Be,
    ot = [
      ...t.map((D, S) => ({ kind: 'circle', i: S, c: D })),
      ...a.map((D, S) => ({ kind: 'box', i: S, b: D })),
    ];
  for (const D of ot) {
    const S = (o, z) => (D.c ? Math.hypot(o - D.c.x, z - D.c.z) - D.c.r : u0(o, z, D.b)),
      L = (o) => (D.c ? u0(D.c.x, D.c.z, o) - D.c.r : dr(D.b, o)),
      T = D.c ? [D.c.x, D.c.z, D.c.r] : [D.b.minX, D.b.maxX, D.b.minZ, D.b.maxZ];
    ir.forEach((o, z) => {
      const C = L(o);
      C < 1e-6 &&
        y.push({
          what: `gate front ${no[z].id}`,
          kind: D.kind,
          index: D.i,
          shape: T,
          dist: +C.toFixed(3),
          need: 0,
        });
    });
    const U = (o) => (D.c ? nn(D.c.x, D.c.z, o) - D.c.r : fr(D.b, o));
    if (
      (cr.forEach((o, z) => {
        const C = U(o);
        C < 1e-6 &&
          y.push({
            what: `gate front ${no[z].id}`,
            kind: D.kind,
            index: D.i,
            shape: T,
            dist: +C.toFixed(3),
            need: 0,
          });
      }),
      d(D.c || D.b))
    )
      continue;
    ha.forEach((o, z) => {
      const C = U(o);
      C < 1e-6 &&
        y.push({
          what: `gate court ${no[z].id}`,
          kind: D.kind,
          index: D.i,
          shape: T,
          dist: +C.toFixed(3),
          need: 0,
        });
    });
    for (const o of [...s, ...i])
      for (let z = 0; z < o.pts.length - 1; z++) {
        const [C, G] = o.pts[z],
          [P, J] = o.pts[z + 1],
          nt = D.c ? No(D.c.x, D.c.z, C, G, P, J) - D.c.r : hr(C, G, P, J, D.b);
        nt < Po - 1e-6 &&
          y.push({
            what: `${i.includes(o) ? '' : 'lane '}${o.id} seg ${z}`,
            kind: D.kind,
            index: D.i,
            shape: T,
            dist: +nt.toFixed(3),
            need: Po,
          });
      }
    for (const o of s) {
      const z = S(o.pts[0][0], o.pts[0][1]);
      z < p0 - 1e-6 &&
        y.push({ what: `spawn ${o.id}`, kind: D.kind, index: D.i, shape: T, dist: +z.toFixed(3), need: p0 });
    }
    for (const o of []) {
      const z = L(o);
      z < 0 &&
        y.push({
          what: o === rr ? 'gate forecourt' : `side gate court ${o.minX}..${o.maxX}`,
          kind: D.kind,
          index: D.i,
          shape: T,
          dist: +z.toFixed(3),
          need: 0,
        });
    }
    const v = S(r.x, r.z);
    v < r.r - 1e-6 &&
      y.push({ what: 'hero spawn', kind: D.kind, index: D.i, shape: T, dist: +v.toFixed(3), need: r.r });
    {
      const o = S(Ut[0], Ut[1]);
      o < a0 - 1e-6 &&
        y.push({ what: 'court', kind: D.kind, index: D.i, shape: T, dist: +o.toFixed(3), need: a0 });
    }
    for (const o of w) {
      const z = S(o.x, o.z);
      z < o.r - 1e-6 &&
        y.push({ what: o.what, kind: D.kind, index: D.i, shape: T, dist: +z.toFixed(3), need: o.r });
    }
    for (const o of k) {
      const z = S(o.x, o.z);
      z < 0.3 - 1e-6 &&
        y.push({
          what: `shop ${o.id} keeper`,
          kind: D.kind,
          index: D.i,
          shape: T,
          dist: +z.toFixed(3),
          need: 0.3,
        });
      const [C, G] = h0(o),
        P = Math.atan2(G, C);
      for (const J of [0.6, 1.2, 1.8, Hn])
        for (let nt = -80; nt <= 80; nt += 20) {
          const ut = P + (nt * Math.PI) / 180,
            yt = o.x + Math.cos(ut) * J,
            It = o.z + Math.sin(ut) * J,
            Rt = S(yt, It);
          if (Rt < -1e-6) {
            y.push({
              what: `shop ${o.id} front`,
              kind: D.kind,
              index: D.i,
              shape: T,
              dist: +Rt.toFixed(3),
              need: 0,
              at: [+yt.toFixed(2), +It.toFixed(2)],
            });
            break;
          }
        }
    }
    for (const [o, z] of m) {
      const C = S(o, z);
      C < 0.6 - 1e-6 &&
        y.push({
          what: `npc spot ${o},${z}`,
          kind: D.kind,
          index: D.i,
          shape: T,
          dist: +C.toFixed(3),
          need: 0.6,
        });
    }
  }
  {
    const D = (L, T) => {
      let U = 1 / 0;
      for (const v of [...s, ...i])
        for (let o = 0; o < v.pts.length - 1; o++)
          U = Math.min(U, No(L, T, v.pts[o][0], v.pts[o][1], v.pts[o + 1][0], v.pts[o + 1][1]));
      return U;
    };
    for (const L of k) {
      const T = D(L.x, L.z);
      T < Po + 0.3 - 1e-6 &&
        y.push({
          what: `shop ${L.id} keeper in a corridor`,
          kind: 'corridor',
          index: -1,
          shape: [L.x, L.z],
          dist: +T.toFixed(3),
          need: Po + 0.3,
        });
      const [U, v] = h0(L),
        o = Math.atan2(v, U);
      let z = 1 / 0,
        C = null;
      for (const G of [0.6, 1.2, 1.8, Hn])
        for (let P = -80; P <= 80; P += 20) {
          const J = o + (P * Math.PI) / 180,
            nt = L.x + Math.cos(J) * G,
            ut = L.z + Math.sin(J) * G,
            yt = D(nt, ut);
          yt < z && ((z = yt), (C = [+nt.toFixed(2), +ut.toFixed(2)]));
        }
      z < Po + 0.3 - 1e-6 &&
        y.push({
          what: `shop ${L.id} front in a corridor`,
          kind: 'corridor',
          index: -1,
          shape: [L.x, L.z],
          dist: +z.toFixed(3),
          need: Po + 0.3,
          at: C,
        });
    }
    for (const [L, [T, U]] of Object.entries(ye)) {
      const v = D(T, U);
      v < Po - 1e-6 &&
        y.push({
          what: `npc ${L} in a corridor`,
          kind: 'corridor',
          index: -1,
          shape: [T, U],
          dist: +v.toFixed(3),
          need: Po,
        });
    }
    const S = D(r.x, r.z) - r.r;
    S < Po - 1e-6 &&
      y.push({
        what: 'hero spawn in a corridor',
        kind: 'corridor',
        index: -1,
        shape: [r.x, r.z, r.r],
        dist: +S.toFixed(3),
        need: Po,
      });
  }
  {
    const D = pr(t, a, r, e.bounds || ao);
    for (const S of k)
      D.near(S.x, S.z, 1.5) ||
        y.push({
          what: `shop ${S.id} unreachable`,
          kind: 'nav',
          index: -1,
          shape: [S.x, S.z],
          dist: +D.dist(S.x, S.z).toFixed(3),
          need: 1.5,
        });
    for (const S of w)
      D.near(S.x, S.z, 1) ||
        y.push({
          what: `${S.what} unreachable`,
          kind: 'nav',
          index: -1,
          shape: [S.x, S.z],
          dist: +D.dist(S.x, S.z).toFixed(3),
          need: 1,
        });
    {
      const S = e.bounds || ao;
      for (const L of ke) {
        const T = `king court ${L.type}`,
          U = s[L.lane];
        ((L.x - L.r < S.minX || L.x + L.r > S.maxX || L.z - L.r < S.minZ || L.z + L.r > S.maxZ) &&
          y.push({
            what: `${T} outside the bounds`,
            kind: 'zone',
            index: -1,
            shape: [L.x, L.z, L.r],
            dist: 0,
            need: L.r,
          }),
          Co(L.x, L.z, L.r + 2) &&
            y.push({
              what: `${T} by the water`,
              kind: 'zone',
              index: -1,
              shape: [L.x, L.z, L.r],
              dist: +(Math.abs(fa(L.x, L.z) - (Yt.r + Yt.R) / 2) - (Yt.R - Yt.r) / 2).toFixed(3),
              need: L.r + 2,
            }),
          U &&
            Math.hypot(U.pts[0][0] - L.x, U.pts[0][1] - L.z) < L.r - 1 &&
            y.push({
              what: `${T} over spawn ${U.id}`,
              kind: 'zone',
              index: -1,
              shape: [L.x, L.z, L.r],
              dist: 0,
              need: L.r - 1,
            }));
      }
      (D.near(Ut[0], Ut[1], 1) ||
        y.push({
          what: 'court unreachable',
          kind: 'nav',
          index: -1,
          shape: Ut.slice(),
          dist: +D.dist(Ut[0], Ut[1]).toFixed(3),
          need: 1,
        }),
        no.forEach((L) => {
          const [T, U] = Hs(L);
          D.near(T, U, 1) ||
            y.push({
              what: `gate front ${L.id} unreachable`,
              kind: 'nav',
              index: -1,
              shape: [T, U],
              dist: +D.dist(T, U).toFixed(3),
              need: 1,
            });
        }),
        Zo.forEach((L, T) =>
          L.forEach(([U, v], o) => {
            D.near(U, v, 1) ||
              y.push({
                what: `bridge ${b0.bridges[T].id} ${o ? 'far' : 'island'} end unreachable`,
                kind: 'nav',
                index: -1,
                shape: [U, v],
                dist: +D.dist(U, v).toFixed(3),
                need: 1,
              });
          }),
        ));
      for (const L of s) {
        const [T, U] = L.pts[0];
        D.near(T, U, 1) ||
          y.push({
            what: `spawn ${L.id} unreachable`,
            kind: 'nav',
            index: -1,
            shape: [T, U],
            dist: +D.dist(T, U).toFixed(3),
            need: 1,
          });
      }
    }
  }
  return {
    violations: y,
    checked: {
      circles: t.length,
      boxes: a.length,
      lanes: s.length,
      gateRoutes: i.length,
      zones: w.length,
      shops: k.length,
      gates: no.length,
      bridges: Zo.length,
      court: a0,
    },
  };
}
function pr(t, a, e, s, i = 1, d = 0.55) {
  const y = ra(s, t, a),
    r = s.minX,
    m = s.minZ,
    w = Math.floor((s.maxX - s.minX) / i) + 1,
    k = Math.floor((s.maxZ - s.minZ) / i) + 1,
    ot = new Uint8Array(w * k),
    D = new Uint8Array(w * k),
    S = { x: 0, z: 0 };
  for (let v = 0; v < k; v++)
    for (let o = 0; o < w; o++)
      ((S.x = r + o * i),
        (S.z = m + v * i),
        y(S, d),
        (ot[v * w + o] = Math.abs(S.x - (r + o * i)) + Math.abs(S.z - (m + v * i)) < 0.02 ? 1 : 0));
  let L = -1,
    T = 1 / 0;
  for (let v = 0; v < w * k; v++)
    if (ot[v]) {
      const o = Math.hypot(r + (v % w) * i - e.x, m + ((v / w) | 0) * i - e.z);
      o < T && ((T = o), (L = v));
    }
  if (L >= 0) {
    const v = [L];
    for (D[L] = 1; v.length;) {
      const o = v.pop(),
        z = o % w,
        C = (o / w) | 0;
      for (const [G, P] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const J = z + G,
          nt = C + P,
          ut = nt * w + J;
        J < 0 || nt < 0 || J >= w || nt >= k || D[ut] || !ot[ut] || ((D[ut] = 1), v.push(ut));
      }
    }
  }
  const U = (v, o) => {
    let z = 1 / 0;
    const C = Math.round((v - r) / i),
      G = Math.round((o - m) / i);
    for (let P = G - 3; P <= G + 3; P++)
      for (let J = C - 3; J <= C + 3; J++)
        J < 0 ||
          P < 0 ||
          J >= w ||
          P >= k ||
          !D[P * w + J] ||
          (z = Math.min(z, Math.hypot(r + J * i - v, m + P * i - o)));
    return z;
  };
  return { dist: U, near: (v, o, z) => U(v, o) <= z };
}
const X = {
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
Object.assign(X, {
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
const _0 = (t, a, e, s) => on(Math.round(t * 97) + Math.round(e * 61) * 7919, Math.round(a * 89), s);
function No(t, a, e, s, i, d) {
  const y = i - e,
    r = d - s,
    m = y * y + r * r;
  let w = m > 0 ? ((t - e) * y + (a - s) * r) / m : 0;
  w = w < 0 ? 0 : w > 1 ? 1 : w;
  const k = e + y * w - t,
    ot = s + r * w - a;
  return Math.sqrt(k * k + ot * ot);
}
function Lo(t, a) {
  let e = 1 / 0;
  for (const s of j0)
    for (let i = 0; i < s.length - 1; i++) {
      const d = No(t, a, s[i][0], s[i][1], s[i + 1][0], s[i + 1][1]);
      d < e && (e = d);
    }
  return e;
}
function F0(t, a = 3) {
  let e = t.map((s) => s.slice());
  for (let s = 0; s < a; s++) {
    const i = [e[0]];
    for (let d = 0; d < e.length - 1; d++) {
      const y = e[d],
        r = e[d + 1];
      i.push(
        [y[0] * 0.75 + r[0] * 0.25, y[1] * 0.75 + r[1] * 0.25],
        [y[0] * 0.25 + r[0] * 0.75, y[1] * 0.25 + r[1] * 0.75],
      );
    }
    (i.push(e[e.length - 1]), (e = i));
  }
  return e;
}
const Me = new Ao(),
  qn = new Ao(),
  m0 = new aa(),
  Jn = new Xa(),
  be = new Ao(),
  pa = new jt(),
  Q0 = new Ao(0, 1, 0);
function xt(t, a, e) {
  return (
    Jn.set(a ? a[0] : 0, a ? a[1] : 0, a ? a[2] : 0, (a && a[3]) || 'XYZ'),
    m0.setFromEuler(Jn),
    e === void 0 ? be.set(1, 1, 1) : typeof e == 'number' ? be.setScalar(e) : be.set(e[0], e[1], e[2]),
    Me.set(t ? t[0] : 0, t ? t[1] : 0, t ? t[2] : 0),
    new r0().compose(Me, m0, be)
  );
}
function Ot(t, a) {
  Me.set(a[0] - t[0], a[1] - t[1], a[2] - t[2]);
  const e = Me.length();
  return (
    Me.divideScalar(e),
    m0.setFromUnitVectors(Q0, Me),
    be.set(1, e, 1),
    qn.set((t[0] + a[0]) / 2, (t[1] + a[1]) / 2, (t[2] + a[2]) / 2),
    new r0().compose(qn, m0, be)
  );
}
function Wt(t, a, e, s = 0) {
  const i = new zo(t, a, e);
  if (s) {
    const d = i.attributes.uv,
      y = [
        [e, a],
        [e, a],
        [t, e],
        [t, e],
        [t, a],
        [t, a],
      ];
    for (let r = 0; r < 6; r++)
      for (let m = 0; m < 4; m++) {
        const w = r * 4 + m;
        d.setXY(w, (d.getX(w) * y[r][0]) / s, (d.getY(w) * y[r][1]) / s);
      }
  }
  return i;
}
function ge(t, a, e = a) {
  t.userData.uvScale = [a, e];
  const s = t.attributes.uv;
  for (let i = 0; i < s.count; i++) s.setXY(i, s.getX(i) * a, s.getY(i) * e);
  return t;
}
const vt = (t, a, e = 8) => new Lt(t, a, 1, e);
function mo(t, a = null) {
  return $e(sa(t, a, pa, void 0, !a));
}
const O0 = 24,
  an = 24,
  Kn = 0,
  ur = 12,
  mr = 42,
  Ne = (t, a, e = an) => (e <= 0 ? '0' : `${Math.floor((t + ur) / e)},${Math.floor((a + mr) / e)}`),
  $0 = (t) => {
    const a = /^(-?\d+),(-?\d+)$/.exec(t);
    return a ? `${Math.floor(+a[1] / 2)},${Math.floor(+a[2] / 2)}` : t;
  },
  Qn = new WeakMap();
function s0(t) {
  let a = Qn.get(t);
  if (a) return a;
  const e = t.parameters,
    s = (i, d) => (i <= d ? i : Math.max(d, Math.round(i * 0.6)));
  if (((a = t), e)) {
    switch (t.type) {
      case 'CylinderGeometry': {
        const i = Math.max(e.radiusTop, e.radiusBottom),
          d = i < 0.1 ? Math.min(e.radialSegments, 4) : s(e.radialSegments, 6);
        (d !== e.radialSegments || e.heightSegments !== 1) &&
          (a = new Lt(e.radiusTop, e.radiusBottom, e.height, d, 1, e.openEnded, e.thetaStart, e.thetaLength));
        break;
      }
      case 'ConeGeometry': {
        const i = e.radius < 0.1 ? Math.min(e.radialSegments, 4) : s(e.radialSegments, 6);
        (i !== e.radialSegments || e.heightSegments !== 1) &&
          (a = new Gt(e.radius, e.height, i, 1, e.openEnded, e.thetaStart, e.thetaLength));
        break;
      }
      case 'SphereGeometry': {
        const i = e.radius < 0.1,
          d = i ? Math.min(e.widthSegments, 4) : s(e.widthSegments, 6),
          y = i ? Math.min(e.heightSegments, 3) : s(e.heightSegments, 4);
        (d !== e.widthSegments || y !== e.heightSegments) &&
          (a = new At(e.radius, d, y, e.phiStart, e.phiLength, e.thetaStart, e.thetaLength));
        break;
      }
      case 'TorusGeometry': {
        const i = s(e.radialSegments, 3),
          d = s(e.tubularSegments, 6);
        (i !== e.radialSegments || d !== e.tubularSegments) && (a = new bo(e.radius, e.tube, i, d, e.arc));
        break;
      }
      case 'LatheGeometry': {
        const i = s(e.segments, 5);
        i !== e.segments && (a = new o0(e.points, i, e.phiStart, e.phiLength));
        break;
      }
      case 'CircleGeometry': {
        const i = s(e.segments, 6);
        i !== e.segments && (a = new Wo(e.radius, i, e.thetaStart, e.thetaLength));
        break;
      }
    }
    a !== t && t.userData.uvScale && ge(a, t.userData.uvScale[0], t.userData.uvScale[1]);
  }
  return (Qn.set(t, a), a);
}
const V0 = new Map([
    [vo, 0.02],
    [Ft, 0.045],
  ]),
  xr = new jt(2824980),
  Oe = new xe({ vertexColors: !0 }),
  gr = ls.prototype.onBeforeCompile,
  wr = [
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
function Vn(t, a) {
  if (t === a) return 'vc';
  if (t.vertexColors || t.map || t.alphaMap || t.aoMap || t.lightMap || t.envMap || t.onBeforeCompile !== gr)
    return null;
  let e, s;
  if (t.type === 'MeshToonMaterial') {
    if (
      t.gradientMap !== a.gradientMap ||
      t.emissive.getHex() !== 0 ||
      t.emissiveIntensity !== 1 ||
      t.emissiveMap ||
      t.bumpMap ||
      t.normalMap ||
      t.displacementMap
    )
      return null;
    ((e = a), (s = 'toon'));
  } else if (t.type === 'MeshBasicMaterial') {
    if (t.specularMap) return null;
    ((e = Oe), (s = 'basic'));
  } else return null;
  for (const i of wr) if (t[i] !== e[i]) return null;
  return s;
}
const Yn = new WeakMap();
function x0(t) {
  let a = Yn.get(t);
  return (
    a ||
    ((a = t.clone()),
    (a.onBeforeCompile = (e) => {
      ((e.uniforms.hullColor = { value: xr }),
        (e.vertexShader = e.vertexShader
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
        (e.fragmentShader = e.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
uniform vec3 hullColor;
varying float vFlag;`,
          )
          .replace(
            '#include <lights_fragment_begin>',
            Ha.lights_fragment_begin.replaceAll(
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
    (a.customProgramCacheKey = () => 'toon-vc-hull'),
    Yn.set(t, a),
    a)
  );
}
function Mr(t, a, e, s, i) {
  ((i.drawRange.start = 0), (i.drawRange.count = a.userData.castCount));
}
function br(t, a, e, s, i) {
  ((i.drawRange.start = a.userData.mainStart), (i.drawRange.count = 1 / 0));
}
function Y0(t, a, e, s = 0) {
  ((t.castShadow = a > 0),
    t.geometry.setDrawRange(s, 1 / 0),
    a > 0 &&
      (a < e || s > 0) &&
      ((t.userData.castCount = a),
      (t.userData.mainStart = s),
      (t.onBeforeShadow = Mr),
      (t.onAfterShadow = br)));
}
function ua(t, a, e, s, i, d, y, r, m) {
  for (let w = 0; w < y; w += 3)
    for (let k = 0; k < 3; k++) {
      const ot = (d + w + (k === 0 ? 0 : 3 - k)) * 3,
        D = (e + w + k) * 3,
        S = i[ot],
        L = i[ot + 1],
        T = i[ot + 2],
        U = Math.hypot(S, L, T) || 1,
        v = s[ot] + (S / U) * r,
        o = s[ot + 1] + (L / U) * r,
        z = s[ot + 2] + (T / U) * r;
      (m
        ? ((t[D] = m[0] * v + m[4] * o + m[8] * z + m[12]),
          (t[D + 1] = m[1] * v + m[5] * o + m[9] * z + m[13]),
          (t[D + 2] = m[2] * v + m[6] * o + m[10] * z + m[14]))
        : ((t[D] = v), (t[D + 1] = o), (t[D + 2] = z)),
        (a[D] = S / U),
        (a[D + 1] = L / U),
        (a[D + 2] = T / U));
    }
  return e + y;
}
function vr(t, a, e = !1) {
  const s = t.index ? t.toNonIndexed() : t,
    i = s.attributes.position.count,
    d = s.attributes.position.array,
    y = s.attributes.normal.array,
    r = new Float32Array(i * 6),
    m = new Float32Array(i * 6),
    w = new Float32Array(i * 6),
    k = new Float32Array(i * 2);
  (r.set(d),
    m.set(y),
    s.attributes.color ? w.set(s.attributes.color.array) : w.fill(1, 0, i * 3),
    ua(r, m, i, d, y, 0, i, a, null),
    e && k.fill(1, 0, i),
    k.fill(2, i),
    s !== t && s.dispose());
  const ot = new M0();
  return (
    ot.setAttribute('position', new Oo(r, 3)),
    ot.setAttribute('normal', new Oo(m, 3)),
    ot.setAttribute('color', new Oo(w, 3)),
    ot.setAttribute('flag', new Oo(k, 1)),
    (ot.userData.bodyCount = i),
    ot
  );
}
function yr(t, a, e, s = {}) {
  const i = new ce(),
    d = e.length,
    y = new W0(t, x0(a), d),
    r = new es(),
    m = new jt();
  for (let w = 0; w < d; w++) {
    const k = e[w];
    (r.position.set(k.p[0], k.p[1], k.p[2]),
      r.rotation.set(k.r ? k.r[0] : 0, k.r ? k.r[1] : 0, k.r ? k.r[2] : 0),
      k.s === void 0
        ? r.scale.setScalar(1)
        : typeof k.s == 'number'
          ? r.scale.setScalar(k.s)
          : r.scale.set(k.s[0], k.s[1], k.s[2]),
      r.updateMatrix(),
      y.setMatrixAt(w, r.matrix),
      k.c !== void 0 && y.setColorAt(w, m.set(k.c)));
  }
  return (
    Y0(y, s.cast !== !1 ? t.userData.bodyCount : 0, t.attributes.position.count),
    (y.receiveShadow = !!s.receive),
    (y.instanceMatrix.needsUpdate = !0),
    y.instanceColor && (y.instanceColor.needsUpdate = !0),
    i.add(y),
    i
  );
}
class g0 {
  constructor() {
    ((this.groups = new Map()), (this.lowExtra = []), (this.inst = []));
  }
  addInst(a, e, s, i = {}) {
    this.inst.push({
      g: a,
      mat: e,
      tr: s,
      outline: i.outline || null,
      cast: i.cast !== !1,
      receive: !!i.receive,
    });
  }
  addLow(a, e, s = null) {
    const i = !!a.attributes.color;
    for (const d of e)
      this.lowExtra.push({
        g: a,
        m: xt(d.p, d.r, d.s),
        t: i ? d.c : void 0,
        c: i ? void 0 : d.c === void 0 ? 16777215 : d.c,
        ol: s,
      });
  }
  add(a, e, s = {}) {
    const i = s.outline === void 0 ? vo : s.outline,
      d = s.cast !== !1,
      y = s.receive !== !1,
      r = s.matrix ? s.matrix.clone() : xt(s.pos, s.rot, s.scale);
    s.parent && r.premultiply(s.parent);
    const m = s.chunk !== void 0 ? s.chunk : Ne(r.elements[12], r.elements[14], O0),
      w = `${e.uuid}|${i ? i.uuid : '-'}|${d}|${y}|${m}`;
    let k = this.groups.get(w);
    (k || this.groups.set(w, (k = { mat: e, outline: i, cast: d, receive: y, items: [] })),
      k.items.push({
        g: a,
        m: r,
        c: s.color,
        f: s.faceColor,
        flat: s.flat,
        min: s.min,
        lo: s.lo,
        olLo: s.olLo,
        ck: m,
      }));
  }
  *buildLow(a, e = new Map(), s = null) {
    const i = new Map(),
      d = new Map();
    let y = 0;
    for (const r of this.groups.values())
      for (const m of r.items) {
        if ((++y % 256 || (yield), m.min === 'mid' || m.min === 'high')) continue;
        const w = m.lo !== void 0 ? (typeof m.lo == 'function' ? m.lo() : m.lo) : s0(m.g);
        if (!w) continue;
        const k = m.olLo !== void 0 ? m.olLo : r.outline === Ft ? Ft : null,
          ot = $0(m.ck),
          D = e.get(r.mat),
          S = D !== void 0 ? s : r.mat,
          L = `${S.uuid}|${ot}`;
        let T = i.get(L);
        if (
          (T || i.set(L, (T = { mat: S, outline: null, cast: !1, receive: !0, items: [] })),
          T.items.push({
            g: w,
            m: m.m,
            c: D !== void 0 ? D : m.c,
            f: D !== void 0 ? void 0 : m.f,
            flat: m.flat,
          }),
          k)
        ) {
          const U = `${k.uuid}|${ot}`;
          let v = d.get(U);
          (v || d.set(U, (v = { mat: k, outline: null, cast: !1, receive: !1, items: [] })),
            v.items.push({ g: w, m: m.m, c: 16777215, flat: m.flat }));
        }
      }
    for (const r of this.lowExtra) {
      const m = $0(Ne(r.m.elements[12], r.m.elements[14], O0)),
        w = `${s.uuid}|${m}`;
      let k = i.get(w);
      if (
        (k || i.set(w, (k = { mat: s, outline: null, cast: !1, receive: !0, items: [] })),
        k.items.push({ g: r.g, m: r.m, c: r.c, t: r.t }),
        r.ol)
      ) {
        const ot = `${r.ol.uuid}|${m}`;
        let D = d.get(ot);
        (D || d.set(ot, (D = { mat: r.ol, outline: null, cast: !1, receive: !1, items: [] })),
          D.items.push({ g: r.g, m: r.m, c: 16777215 }));
      }
    }
    (yield* g0.buildGroups(i, a), yield* g0.buildGroups(d, a));
    for (const r of a.children) r.material.side === ja && (r.userData.isOutline = !0);
  }
  static *buildGroups(a, e) {
    for (const s of a.values()) {
      yield;
      const i = mo(s.items),
        d = new Fo(i, s.mat);
      if (((d.castShadow = s.cast), (d.receiveShadow = s.receive), (d.matrixAutoUpdate = !1), s.outline)) {
        const y = new Fo(i, s.outline);
        ((y.userData.isOutline = !0), (y.matrixAutoUpdate = !1), d.add(y));
      }
      e.add(d);
    }
  }
  *build(a, e, s = !1) {
    const i = s ? 18e3 : 3e3,
      d = new Map(),
      y = (v, o, z, C) => {
        s && !v.transparent && (o = $0(o));
        const G = `${v.uuid}|${o}|${v === e || v === Oe ? '' : z}`;
        let P = d.get(G);
        (P || d.set(G, (P = { mat: v, ck: o, items: [] })), (C.receive = z), (C.ck = o), P.items.push(C));
      };
    for (const v of this.groups.values()) {
      const o = Vn(v.mat, e),
        z = v.outline ? V0.get(v.outline) : 0;
      if (z === void 0) throw new Error('Batch.build: unknown outline material');
      const C = o === 'basic' ? Oe : o ? e : v.mat,
        G = o === 'toon' || o === 'basic';
      for (const P of v.items)
        y(C, P.ck, v.receive, {
          g: P.g,
          m: P.m,
          c: G ? v.mat.color : P.c,
          f: G ? void 0 : P.f,
          flat: P.flat,
          cast: v.cast,
          ol: z,
          inst: !1,
        });
    }
    for (const v of this.inst) {
      const o = Vn(v.mat, e),
        z = v.outline ? V0.get(v.outline) : 0;
      if (!o || z === void 0 || (o === 'vc' && !v.g.attributes.color))
        throw new Error('Batch.addInst: unsupported material / outline');
      const C = o === 'basic' ? Oe : e;
      for (const G of v.tr) {
        const P = { g: v.g, m: xt(G.p, G.r, G.s), cast: v.cast, ol: z, inst: !0, noFlip: !0 };
        (o === 'vc' ? (P.t = G.c) : (P.c = G.c === void 0 ? v.mat.color : new jt(G.c).multiply(v.mat.color)),
          y(C, Ne(G.p[0], G.p[2], O0), v.receive, P));
      }
    }
    const r = (v) => (v.index ? v.index.count : v.attributes.position.count),
      m = new Map();
    for (const [v, o] of d)
      if (o.mat !== e) {
        const z = m.get(o.mat) || [];
        (z.push(v), m.set(o.mat, z));
      }
    for (const v of m.values()) {
      if (v.length < 2) continue;
      const o = new Set(v.map((G) => G.slice(G.lastIndexOf('|'))));
      let z = 0;
      for (const G of v) for (const P of d.get(G).items) z += r(P.g);
      if (z >= i || o.size > 1) continue;
      const C = d.get(v[0]);
      for (const G of v.slice(1)) (C.items.push(...d.get(G).items), d.delete(G));
      C.ck = '*';
    }
    const w = new Map(),
      k = new Map(),
      ot = (v, o, z, C) =>
        v.forEach((G, P) => {
          if (!G.ol) return;
          let J = w.get(G.ck);
          if ((J || w.set(G.ck, (J = [])), G.inst)) {
            let nt = k.get(G.g);
            (nt || k.set(G.g, (nt = G.g.index ? G.g.toNonIndexed() : G.g)),
              J.push({
                P: nt.attributes.position.array,
                N: nt.attributes.normal.array,
                o: 0,
                n: nt.attributes.position.count,
                w: G.ol,
                e: G.m.elements,
              }));
          } else {
            const nt = o[P],
              ut = (P + 1 < v.length ? o[P + 1] : z) - nt;
            J.push({ P: C.attributes.position.array, N: C.attributes.normal.array, o: nt, n: ut, w: G.ol });
          }
        }),
      D = [];
    for (const v of d.values()) {
      yield;
      const o = [...v.items.filter((J) => J.cast), ...v.items.filter((J) => !J.cast)],
        z = o.filter((J) => J.cast).length,
        C = [],
        G = yield* sa(o, C, pa, void 0, !C),
        P = G.attributes.position.count;
      (C.push(P),
        ot(o, C, P, G),
        D.push({ grp: v, items: o, starts: C, geo: G, nCastItems: z, nCast: C[z] }));
    }
    const S = new Set([...w.keys(), ...D.filter((v) => v.grp.mat === e).map((v) => v.grp.ck)]),
      L = (v) =>
        v.side === e.side &&
        v.shadowSide === e.shadowSide &&
        !(v.alphaTest > 0) &&
        !v.displacementMap &&
        !(v.clippingPlanes && v.clippingPlanes.length) &&
        v.visible &&
        !v.wireframe,
      T = new Map();
    for (const v of D) {
      yield;
      const { grp: o, items: z, starts: C, geo: G } = v;
      if (o.mat === e) continue;
      let P = v.nCast;
      if (P > 0 && L(o.mat) && z.every((nt) => !nt.cast || S.has(nt.ck))) {
        for (let nt = 0; nt < v.nCastItems; nt++) {
          let ut = T.get(z[nt].ck);
          (ut || T.set(z[nt].ck, (ut = [])),
            ut.push({ P: G.attributes.position.array, o: C[nt], n: C[nt + 1] - C[nt] }));
        }
        P = 0;
      }
      o.mat === Oe && G.deleteAttribute('uv');
      const J = new Fo(G, o.mat);
      (Y0(J, P, G.attributes.position.count),
        yield* On(G),
        yield* Fn(G),
        (J.receiveShadow = z[0].receive),
        (J.matrixAutoUpdate = !1),
        a.add(J));
    }
    const U = new Map(D.filter((v) => v.grp.mat === e).map((v) => [v.grp.ck, v]));
    for (const v of S) {
      yield;
      const o = U.get(v),
        z = w.get(v) || [],
        C = T.get(v) || [],
        G = o ? o.geo.attributes.position.count : 0;
      let P = 0,
        J = G;
      for (const Mt of C) P += Mt.n;
      for (const Mt of z) J += Mt.n;
      J += P;
      const nt = o ? o.items.every((Mt) => Mt.receive) : !1,
        ut = o ? o.items.some((Mt) => Mt.receive) : !1,
        yt = !z.length && (nt || !ut);
      let It = o && o.geo;
      if (!yt || P) {
        const Mt = new Float32Array(J * 3),
          l = new Float32Array(J * 3),
          Bt = new Float32Array(J * 3),
          Ht = yt ? null : new Float32Array(J);
        let qt = 0;
        for (const $t of C) (Mt.set($t.P.subarray($t.o * 3, ($t.o + $t.n) * 3), qt * 3), (qt += $t.n));
        (o &&
          (Mt.set(o.geo.attributes.position.array, qt * 3),
          l.set(o.geo.attributes.normal.array, qt * 3),
          Bt.set(o.geo.attributes.color.array, qt * 3),
          Ht &&
            o.items.forEach(($t, jo) => {
              $t.receive && Ht.fill(1, qt + o.starts[jo], qt + o.starts[jo + 1]);
            }),
          (qt += G)),
          Ht && Ht.fill(2, qt));
        for (const $t of z) qt = ua(Mt, l, qt, $t.P, $t.N, $t.o, $t.n, $t.w, $t.e);
        (o && o.geo.dispose(),
          (It = new M0()),
          It.setAttribute('position', new Oo(Mt, 3)),
          It.setAttribute('normal', new Oo(l, 3)),
          It.setAttribute('color', new Oo(Bt, 3)),
          Ht && It.setAttribute('flag', new Oo(Ht, 1)));
      } else It.deleteAttribute('uv');
      const Rt = new Fo(It, yt ? e : x0(e));
      (Y0(Rt, P + (o ? o.nCast : 0), J, P),
        yield* On(It),
        yield* Fn(It, yt && !P),
        (Rt.receiveShadow = ut),
        (Rt.matrixAutoUpdate = !1),
        a.add(Rt));
    }
  }
}
function ee(t, a, e, s, i = an) {
  const d = new ce(),
    y = new Map();
  for (const r of e) {
    const m = Ne(r.p[0], r.p[2], i);
    let w = y.get(m);
    (w || y.set(m, (w = [])), w.push(r));
  }
  for (const r of y.values()) d.add(U0(t, a, r, s));
  return d;
}
function B0(t, a, e, s, i = an) {
  const d = vr(t, V0.get(s.outline), !!s.receive);
  d !== t && t.dispose();
  const y = new ce(),
    r = new Map();
  for (const m of e) {
    const w = Ne(m.p[0], m.p[2], i);
    let k = r.get(w);
    (k || r.set(w, (k = [])), k.push(m));
  }
  for (const m of r.values()) y.add(yr(d, a, m, s));
  return (ms(d), y);
}
const Xo = (t, a, e, s = 1) => `rgba(${t | 0},${a | 0},${e | 0},${s})`;
function eo(t, a) {
  const e = document.createElement('canvas');
  return ((e.width = t), (e.height = a), e);
}
function oo(t, a = !0) {
  const e = new Wa(t);
  return ((e.colorSpace = Ua), a && (e.wrapS = e.wrapT = Za), (e.anisotropy = 4), e);
}
const w0 = '"Kaiti SC", STKaiti, "Songti SC", serif';
function kr(t) {
  const a = eo(256, 256),
    e = a.getContext('2d');
  ((e.fillStyle = '#5c5750'), e.fillRect(0, 0, 256, 256));
  const s = 64,
    i = 32;
  for (let d = 0; d < 8; d++) {
    const y = d & 1 ? s / 2 : 0,
      r = [0, 1, 2, 3].map(() => [0.8 + t() * 0.3, t() * 16]);
    for (let m = -1; m < 4; m++) {
      const [w, k] = r[(m + 4) % 4],
        ot = m * s + y,
        D = d * i;
      ((e.fillStyle = Xo(142 * w + k, 135 * w + k * 0.6, 122 * w)),
        e.fillRect(ot + 2, D + 2, s - 4, i - 4),
        (e.fillStyle = 'rgba(255,250,240,0.10)'),
        e.fillRect(ot + 2, D + 2, s - 4, 3),
        (e.fillStyle = 'rgba(20,16,12,0.16)'),
        e.fillRect(ot + 2, D + i - 6, s - 4, 4));
    }
  }
  for (let d = 0; d < 1400; d++)
    ((e.fillStyle = t() < 0.55 ? 'rgba(40,34,30,0.10)' : 'rgba(255,250,240,0.07)'),
      e.fillRect(t() * 256, t() * 256, 1 + t() * 4, 1 + t() * 3));
  return oo(a);
}
function Sr(t) {
  const a = eo(256, 256),
    e = a.getContext('2d');
  ((e.fillStyle = '#6a655d'), e.fillRect(0, 0, 256, 256));
  const s = 4,
    i = 64;
  for (let d = 0; d < s; d++) {
    let y = t() * 60;
    const r = y;
    for (; y < r + 256;) {
      const m = Math.min(70 + t() * 60, r + 256 - y);
      if (m < 20) break;
      const w = 0.85 + t() * 0.2;
      for (const k of [0, -256])
        ((e.fillStyle = Xo(176 * w, 170 * w, 156 * w)),
          e.fillRect(y + k + 3, d * i + 3, m - 6, i - 6),
          (e.fillStyle = 'rgba(255,255,250,0.10)'),
          e.fillRect(y + k + 3, d * i + 3, m - 6, 4),
          (e.fillStyle = 'rgba(30,25,20,0.16)'),
          e.fillRect(y + k + 3, d * i + i - 9, m - 6, 6));
      y += m;
    }
  }
  for (let d = 0; d < 1600; d++)
    ((e.fillStyle = t() < 0.5 ? 'rgba(50,44,38,0.08)' : 'rgba(255,255,255,0.06)'),
      e.fillRect(t() * 256, t() * 256, 1 + t() * 5, 1 + t() * 4));
  return oo(a);
}
function ta(t, a, e = 5) {
  const s = eo(256, 256),
    i = s.getContext('2d'),
    d = 256 / e;
  for (let y = 0; y < e; y++) {
    const r = 0.85 + t() * 0.25;
    ((i.fillStyle = Xo(a[0] * r, a[1] * r, a[2] * r)), i.fillRect(y * d, 0, d, 256));
    for (let m = 0; m < 7; m++) {
      ((i.strokeStyle = 'rgba(30,18,10,0.18)'), (i.lineWidth = 1 + t() * 1.5));
      const w = y * d + 4 + t() * (d - 8);
      (i.beginPath(),
        i.moveTo(w, 0),
        i.bezierCurveTo(w + 6 * (t() - 0.5), 90, w + 6 * (t() - 0.5), 170, w, 256),
        i.stroke());
    }
    ((i.fillStyle = 'rgba(20,12,8,0.55)'),
      i.fillRect(y * d, 0, 3, 256),
      (i.fillStyle = 'rgba(255,240,220,0.10)'),
      i.fillRect(y * d + 3, 0, 2, 256));
  }
  return oo(s);
}
function zr(t) {
  const a = eo(128, 128),
    e = a.getContext('2d');
  for (let s = 0; s < 4; s++) {
    const i = 0.85 + t() * 0.2;
    ((e.fillStyle = Xo(150 * i, 108 * i, 66 * i)),
      e.fillRect(0, s * 32, 128, 32),
      (e.fillStyle = 'rgba(40,24,12,0.5)'),
      e.fillRect(0, s * 32, 128, 2));
  }
  ((e.strokeStyle = '#5a3b22'),
    (e.lineWidth = 14),
    e.strokeRect(7, 7, 114, 114),
    e.beginPath(),
    e.moveTo(10, 118),
    e.lineTo(118, 10),
    (e.lineWidth = 12),
    e.stroke(),
    (e.fillStyle = '#2a201a'));
  for (const [s, i] of [
    [8, 8],
    [120, 8],
    [8, 120],
    [120, 120],
  ])
    (e.beginPath(), e.arc(s, i, 3, 0, 7), e.fill());
  return oo(a, !1);
}
function Pr(t, a) {
  const e = eo(128, 128),
    s = e.getContext('2d');
  ((s.fillStyle = Xo(...a)), s.fillRect(0, 0, 128, 128));
  for (let i = 0; i < 500; i++)
    ((s.fillStyle = t() < 0.5 ? 'rgba(80,60,40,0.07)' : 'rgba(255,255,240,0.06)'),
      s.fillRect(t() * 128, t() * 128, 2 + t() * 6, 1 + t() * 2));
  ((s.strokeStyle = 'rgba(70,52,34,0.45)'), (s.lineWidth = 2), s.setLineDash([5, 4]));
  for (const i of [32, 96]) (s.beginPath(), s.moveTo(i, 0), s.lineTo(i, 128), s.stroke());
  return (
    s.setLineDash([]),
    (s.fillStyle = Xo(a[0] * 0.82, a[1] * 0.8, a[2] * 0.76)),
    s.fillRect(44, 70, 30, 24),
    (s.strokeStyle = 'rgba(70,52,34,0.5)'),
    s.strokeRect(44, 70, 30, 24),
    oo(e)
  );
}
function Tr() {
  const t = eo(128, 32),
    a = t.getContext('2d');
  for (let e = 0; e < 8; e++) ((a.fillStyle = e % 2 ? '#dcccaa' : '#b23a2e'), a.fillRect(e * 16, 0, 16, 32));
  a.fillStyle = 'rgba(0,0,0,0.08)';
  for (let e = 0; e < 8; e++) a.fillRect(e * 16, 0, 2, 32);
  return oo(t);
}
function Cr() {
  const t = eo(128, 128),
    a = t.getContext('2d');
  ((a.fillStyle = '#3a2620'),
    a.fillRect(0, 0, 128, 128),
    (a.fillStyle = '#d9c9a2'),
    a.fillRect(12, 12, 104, 104),
    (a.strokeStyle = '#9c3127'),
    (a.lineWidth = 5));
  for (let e = 1; e < 6; e++)
    (a.beginPath(),
      a.moveTo(12 + (e * 104) / 6, 12),
      a.lineTo(12 + (e * 104) / 6, 116),
      a.stroke(),
      a.beginPath(),
      a.moveTo(12, 12 + (e * 104) / 6),
      a.lineTo(116, 12 + (e * 104) / 6),
      a.stroke());
  return ((a.lineWidth = 12), (a.strokeStyle = '#a3352a'), a.strokeRect(6, 6, 116, 116), oo(t, !1));
}
function Ir() {
  const t = eo(128, 128),
    a = t.getContext('2d');
  ((a.fillStyle = '#3f6068'), a.fillRect(0, 0, 128, 128));
  for (let e = 0; e < 8; e++)
    ((a.fillStyle = '#2a4249'),
      a.fillRect(e * 16, 0, 4, 128),
      (a.fillStyle = '#5a7c82'),
      a.fillRect(e * 16 + 8, 0, 3, 128));
  a.fillStyle = 'rgba(15,25,30,0.25)';
  for (let e = 0; e < 4; e++) a.fillRect(0, e * 32, 128, 3);
  return oo(t);
}
function N0(t, a, e, s, i, d, y, r = {}) {
  const m = eo(t, a),
    w = m.getContext('2d');
  if (
    ((w.fillStyle = e),
    w.fillRect(0, 0, t, a),
    s &&
      ((w.strokeStyle = s),
      (w.lineWidth = r.bw || 10),
      w.strokeRect(r.bw / 2 || 5, r.bw / 2 || 5, t - (r.bw || 10), a - (r.bw || 10))),
    r.inner && ((w.strokeStyle = r.inner), (w.lineWidth = 3), w.strokeRect(18, 18, t - 36, a - 36)),
    (w.fillStyle = i),
    (w.font = y),
    (w.textAlign = 'center'),
    (w.textBaseline = 'middle'),
    r.vertical)
  ) {
    const ot = [...d],
      D = a / (ot.length + 0.6);
    ot.forEach((S, L) => w.fillText(S, t / 2, D * (L + 0.8)));
  } else w.fillText(d, t / 2, a / 2 + (r.dy || 0));
  return oo(m, !1);
}
function ne(t, a, e, s, i, d) {
  const m = eo(128, 320),
    w = m.getContext('2d'),
    k = 18;
  (w.clearRect(0, 0, 128, 320), (w.fillStyle = t));
  const ot = i ? 0 : k,
    D = i ? 128 - k : 128;
  (w.fillRect(ot, 0, D - ot, 320), (w.fillStyle = a));
  const S = 9;
  for (let U = 0; U < S; U++) {
    const v = (U / S) * 320;
    (w.beginPath(),
      i
        ? (w.moveTo(D, v), w.lineTo(128, v + 320 / S / 2), w.lineTo(D, v + 320 / S))
        : (w.moveTo(ot, v), w.lineTo(0, v + 320 / S / 2), w.lineTo(ot, v + 320 / S)),
      w.fill());
  }
  (w.fillRect(ot, 0, D - ot, 12), w.fillRect(ot, 308, D - ot, 12), w.fillRect(i ? D - 8 : ot, 0, 8, 320));
  const L = (ot + D) / 2;
  return (
    d
      ? d(w, L, 320 * 0.45)
      : (w.beginPath(),
        w.arc(L, 320 * 0.42, 40, 0, Math.PI * 2),
        (w.fillStyle = a),
        w.fill(),
        w.beginPath(),
        w.arc(L, 320 * 0.42, 34, 0, Math.PI * 2),
        (w.fillStyle = t),
        w.fill(),
        (w.fillStyle = e),
        (w.font = `bold 56px ${w0}`),
        (w.textAlign = 'center'),
        (w.textBaseline = 'middle'),
        w.fillText(s, L, 320 * 0.42 + 2)),
    oo(m, !1)
  );
}
function Dr(t, a, e) {
  ((t.fillStyle = '#e4ded0'),
    t.beginPath(),
    t.moveTo(a - 30, e - 10),
    t.lineTo(a - 34, e - 46),
    t.lineTo(a - 12, e - 26),
    t.closePath(),
    t.fill(),
    t.beginPath(),
    t.moveTo(a + 30, e - 10),
    t.lineTo(a + 34, e - 46),
    t.lineTo(a + 12, e - 26),
    t.closePath(),
    t.fill(),
    t.beginPath(),
    t.ellipse(a, e - 8, 32, 26, 0, 0, Math.PI * 2),
    t.fill(),
    t.beginPath(),
    t.moveTo(a - 20, e + 8),
    t.lineTo(a + 20, e + 8),
    t.lineTo(a + 11, e + 48),
    t.lineTo(a - 11, e + 48),
    t.closePath(),
    t.fill(),
    (t.fillStyle = '#161314'),
    t.beginPath(),
    t.moveTo(a - 22, e - 12),
    t.lineTo(a - 6, e - 6),
    t.lineTo(a - 18, e + 4),
    t.closePath(),
    t.fill(),
    t.beginPath(),
    t.moveTo(a + 22, e - 12),
    t.lineTo(a + 6, e - 6),
    t.lineTo(a + 18, e + 4),
    t.closePath(),
    t.fill(),
    t.beginPath(),
    t.moveTo(a - 5, e + 24),
    t.lineTo(a + 5, e + 24),
    t.lineTo(a, e + 31),
    t.closePath(),
    t.fill(),
    (t.fillStyle = '#e4ded0'));
  for (const s of [-1, 1])
    (t.beginPath(),
      t.moveTo(a + s * 9, e + 40),
      t.lineTo(a + s * 6, e + 58),
      t.lineTo(a + s * 3, e + 42),
      t.fill());
  ((t.strokeStyle = '#e4ded0'),
    (t.lineWidth = 8),
    (t.lineCap = 'round'),
    t.beginPath(),
    t.moveTo(a - 40, e + 74),
    t.lineTo(a + 40, e + 112),
    t.moveTo(a + 40, e + 74),
    t.lineTo(a - 40, e + 112),
    t.stroke());
}
function Lr(t) {
  const e = eo(512, 512),
    s = e.getContext('2d'),
    i = s.createRadialGradient(512 / 2, 512 / 2, 20, 512 / 2, 512 / 2, 512 / 2);
  (i.addColorStop(0, '#7fa8bf'),
    i.addColorStop(0.75, '#9cc0d2'),
    i.addColorStop(1, '#c4d8e2'),
    (s.fillStyle = i),
    s.fillRect(0, 0, 512, 512),
    (s.strokeStyle = 'rgba(235,245,250,0.35)'),
    (s.lineCap = 'round'));
  for (let d = 0; d < 9; d++) {
    s.lineWidth = 6 + t() * 14;
    const y = 80 + t() * 350,
      r = 60 + t() * 200;
    (s.beginPath(), s.moveTo(r, y), s.lineTo(r + 120 + t() * 140, y - 60 - t() * 50), s.stroke());
  }
  ((s.strokeStyle = 'rgba(240,248,255,0.65)'), (s.lineWidth = 1.6));
  for (let d = 0; d < 14; d++) {
    let y = 256 + (t() - 0.5) * 300,
      r = 512 / 2 + (t() - 0.5) * 300,
      m = t() * 6.28;
    (s.beginPath(), s.moveTo(y, r));
    for (let w = 0; w < 6; w++)
      ((m += (t() - 0.5) * 1.2), (y += Math.cos(m) * 22), (r += Math.sin(m) * 22), s.lineTo(y, r));
    s.stroke();
  }
  return oo(e, !1);
}
const $o = (t, a) => Ns(t, a, Eo, ze);
function* oa(t, a, e = 2048, s = null) {
  const i = e / a,
    d = e / 2048,
    y = eo(e, e),
    r = y.getContext('2d'),
    m = (R) => (R / a + 0.5) * e,
    w = (R) => (R / a + 0.5) * e,
    k = go(70417),
    ot = -Math.SQRT1_2,
    D = Math.SQRT1_2,
    S = Math.PI * 2,
    L = (R, W, q, at, rt, j) => {
      const V = m(W),
        ct = w(q),
        pt = Math.cos(j),
        Pt = Math.sin(j),
        ft = 0.5523,
        dt = pt * at * i,
        gt = Pt * at * i,
        Dt = -Pt * rt * i,
        Tt = pt * rt * i;
      (R.moveTo(V + dt, ct + gt),
        R.bezierCurveTo(
          V + dt + ft * Dt,
          ct + gt + ft * Tt,
          V + ft * dt + Dt,
          ct + ft * gt + Tt,
          V + Dt,
          ct + Tt,
        ),
        R.bezierCurveTo(
          V - ft * dt + Dt,
          ct - ft * gt + Tt,
          V - dt + ft * Dt,
          ct - gt + ft * Tt,
          V - dt,
          ct - gt,
        ),
        R.bezierCurveTo(
          V - dt - ft * Dt,
          ct - gt - ft * Tt,
          V - ft * dt - Dt,
          ct - ft * gt - Tt,
          V - Dt,
          ct - Tt,
        ),
        R.bezierCurveTo(
          V + ft * dt - Dt,
          ct + ft * gt - Tt,
          V + dt - ft * Dt,
          ct + gt - ft * Tt,
          V + dt,
          ct + gt,
        ));
    },
    T = (R, W) => {
      ((r.fillStyle = W), r.fill(R));
    },
    U = () => ({ sh: new Path2D(), lo: new Path2D(), hi: new Path2D(), lit: new Path2D() }),
    v = (R, W, q, at, rt, j, V) => {
      (L(R.sh, W + 0.05, q - 0.05, at * 1.1, rt * 1.1, j),
        L(V ? R.lo : R.hi, W, q, at, rt, j),
        L(R.lit, W + ot * at * 0.3, q + D * rt * 0.3, at * 0.52, rt * 0.48, j));
    },
    o = (R, [W, q, at, rt]) => {
      (T(R.sh, W), T(R.hi, q), T(R.lo, at), T(R.lit, rt));
    },
    z = e / 4;
  let C = ca;
  if (!C || C.naturalWidth !== z || C.naturalHeight !== z) {
    C = eo(z, z);
    const R = C.getContext('2d'),
      W = R.createImageData(z, z);
    (yield* Ds(W.data, z, a, Eo, ze), R.putImageData(W, 0, 0));
  }
  ((r.imageSmoothingEnabled = !0), r.drawImage(C, 0, 0, e, e), yield);
  {
    const R = new Path2D(),
      W = new Path2D(),
      q = new Path2D(),
      at = new Path2D();
    for (let rt = 0; rt < 1100; rt++) {
      const j = (k() - 0.5) * a * 0.94,
        V = (k() - 0.5) * a * 0.94,
        ct = 1.2 + k() * 2.6,
        pt = k(),
        Pt = k() * 3,
        ft = $o(j, V),
        dt = ft < 0.2 ? (pt < 0.5 ? R : W) : ft > 0.85 ? (pt < 0.55 ? q : at) : null,
        gt = 3 + ((k() * 4) | 0);
      for (let Dt = 0; Dt < gt; Dt++) {
        const Tt = j + (k() - 0.5) * ct * 1.6,
          ho = V + (k() - 0.5) * ct,
          io = ct * (0.35 + k() * 0.35),
          ko = k(),
          co = (k() - 0.5) * 0.5;
        dt === R || dt === W
          ? L(dt, Tt, ho, io, io * (0.45 + ko * 0.3), Pt + co)
          : dt && L(dt, Tt, ho, io * 1.2, io * (0.28 + ko * 0.22), (Pt / 3 - 0.5) * 0.4 + co * 0.4);
      }
    }
    (T(R, 'rgba(186,168,110,0.13)'),
      T(W, 'rgba(96,98,58,0.14)'),
      T(q, 'rgba(150,166,192,0.15)'),
      T(at, 'rgba(242,246,250,0.2)'));
  }
  const G = (R, W, q, at, rt = 10, j = 0.6) => {
      r.fillStyle = at;
      for (let V = 0; V < rt; V++) {
        const ct = t() * 6.283,
          pt = t() * q * j;
        (r.beginPath(),
          r.ellipse(
            m(R + Math.cos(ct) * pt),
            w(W + Math.sin(ct) * pt),
            q * i * (0.35 + t() * 0.45),
            q * i * (0.3 + t() * 0.4),
            t() * 3,
            0,
            6.283,
          ),
          r.fill());
      }
    },
    P = (R, W, q, at, rt) => {
      const j = r.createRadialGradient(m(R), w(W), 0, m(R), w(W), q * i);
      (j.addColorStop(0, at),
        j.addColorStop(0.65, at),
        j.addColorStop(1, rt),
        (r.fillStyle = j),
        r.beginPath(),
        r.arc(m(R), w(W), q * i, 0, 6.283),
        r.fill());
    };
  (yield, P(Qt.x, Qt.z, Qt.r + 2.5, 'rgba(66,54,46,0.92)', 'rgba(70,58,48,0)'));
  for (let R = 0; R < 40; R++) {
    const W = t() * 6.283,
      q = Math.sqrt(t()) * 11;
    G(
      Qt.x + Math.cos(W) * q,
      Qt.z + Math.sin(W) * q,
      1 + t() * 2,
      t() < 0.6 ? 'rgba(30,24,22,0.25)' : 'rgba(110,98,86,0.18)',
      3,
    );
  }
  (P(Un.x + 3, Un.z + 1, 7, 'rgba(88,78,66,0.75)', 'rgba(88,78,66,0)'),
    P(Vt.x, Vt.z, Vt.r + 2.6, 'rgba(214,221,228,0.95)', 'rgba(214,221,228,0)'),
    P(Vt.x, Vt.z, Vt.r + 0.2, 'rgba(120,150,168,1)', 'rgba(120,150,168,1)'));
  for (const [R, W] of Bo) {
    P(R, W, 6.8, 'rgba(56,42,34,0.9)', 'rgba(56,42,34,0)');
    for (let q = 0; q < 30; q++) {
      const at = t() * 6.283,
        rt = Math.sqrt(t()) * 5.2;
      G(
        R + Math.cos(at) * rt,
        W + Math.sin(at) * rt,
        0.5 + t() * 1.1,
        t() < 0.6 ? 'rgba(30,22,18,0.28)' : 'rgba(118,94,72,0.2)',
        3,
      );
    }
  }
  yield;
  const J = j0.map((R) => F0(R)),
    nt = (R, W, q) => {
      ((r.strokeStyle = q),
        (r.lineWidth = W * i),
        (r.lineCap = 'round'),
        (r.lineJoin = 'round'),
        r.beginPath(),
        r.moveTo(m(R[0][0]), w(R[0][1])));
      for (let at = 1; at < R.length; at++) r.lineTo(m(R[at][0]), w(R[at][1]));
      r.stroke();
    };
  Xt && Ls(r, m, w, i, fo, l0, tn.groves);
  const ut = fo ? Bn(r, fo.mud, i, 5.4, -11, !0) : '#645b5c';
  for (let R = 8; R > 5; R -= 0.6) for (const W of J) nt(W, R, 'rgba(122,100,72,0.10)');
  for (const R of J) nt(R, 5.1, ut);
  if (fo) for (const R of J) nt(R, 5.2, 'rgba(170,147,127,0.32)');
  for (const R of J) nt(R, 3.2, 'rgba(147,156,162,0.25)');
  {
    const R = new Path2D(),
      W = new Path2D(),
      q = new Path2D(),
      at = (rt, j, V, ct) =>
        j0.some((pt, Pt) => {
          if (Pt === V) return !1;
          for (let ft = 0; ft < pt.length - 1; ft++)
            if (No(rt, j, pt[ft][0], pt[ft][1], pt[ft + 1][0], pt[ft + 1][1]) < ct) return !0;
          return !1;
        });
    (J.forEach((rt, j) => {
      for (const V of re(rt, 0.9)) {
        const ct = k() < 0.45,
          pt = (k() - 0.5) * 1.6,
          Pt = 0.5 + k() * 0.8,
          ft = 0.3 + k() * 0.4,
          dt = k() < 0.55 ? R : W,
          gt = (k() - 0.5) * 0.4;
        ct && L(dt, V.x - V.dz * pt, V.z + V.dx * pt, Pt, ft, Math.atan2(V.dz, V.dx) + gt);
      }
      for (const V of re(rt, 0.3))
        for (const ct of [-1, 1]) {
          const pt = k() < 0.5,
            Pt = 2.4 + k() * 0.24,
            ft = 0.16 + k() * 0.34,
            dt = 0.09 + k() * 0.12;
          if (!pt) continue;
          const gt = V.x - V.dz * ct * Pt,
            Dt = V.z + V.dx * ct * Pt;
          at(gt, Dt, j, 2.9) || L(q, gt, Dt, ft, dt, Math.atan2(V.dz, V.dx));
        }
    }),
      T(R, 'rgba(170,144,106,0.24)'),
      T(W, 'rgba(108,84,60,0.2)'),
      T(q, ut),
      As({ lines: J, resample: re, nearOther: at, ell: L, fillWith: T, rng: go, mountain: Eo }));
  }
  const yt = (R, W) =>
    R.map((q, at) => {
      const rt = R[Math.max(0, at - 1)],
        j = R[Math.min(R.length - 1, at + 1)],
        V = j[0] - rt[0],
        ct = j[1] - rt[1],
        pt = Math.hypot(V, ct) || 1;
      return [q[0] - (ct / pt) * W, q[1] + (V / pt) * W];
    });
  for (const R of J) for (const W of [-1.05, 1.05]) nt(yt(R, W), 0.38, 'rgba(92,72,52,0.45)');
  for (const R of J)
    for (const W of [-1.05, 1.05])
      (r.setLineDash([6.5 * i, 0.5 * i, 3.8 * i, 0.9 * i]),
        (r.lineDashOffset = k() * 12 * i),
        nt(yt(R, W), 0.13, 'rgba(78,60,44,0.6)'),
        r.setLineDash([4.5 * i, 2.5 * i, 7 * i, 1.6 * i]),
        (r.lineDashOffset = k() * 15 * i),
        nt(yt(R, W + Math.sign(W) * 0.3), 0.1, 'rgba(180,154,116,0.42)'));
  (r.setLineDash([]), (r.lineDashOffset = 0));
  const It = U();
  for (const R of J)
    for (let W = 0; W < R.length - 1; W++) {
      const [q, at] = R[W],
        [rt, j] = R[W + 1],
        V = Math.hypot(rt - q, j - at),
        ct = -(j - at) / (V || 1),
        pt = (rt - q) / (V || 1);
      for (let Pt = 0; Pt < V; Pt += 0.5) {
        const ft = Pt / V,
          dt = To(q, rt, ft),
          gt = To(at, j, ft);
        for (let Dt = 0; Dt < 2; Dt++) {
          const Tt = (t() * 2 - 1) * 2.4,
            ho = dt + ct * Tt,
            io = gt + pt * Tt;
          t();
          const ko = t() < 0.5,
            co = 0.06 + t() * 0.1,
            Ho = 0.05 + t() * 0.07,
            Re = t() * 3;
          k() < (Math.abs(Tt) > 1.5 ? 0.42 : 0.1) && v(It, ho, io, co * 1.3, Ho * 1.3, Re, ko);
        }
      }
    }
  o(It, ['rgba(72,54,40,0.45)', 'rgb(168,154,132)', 'rgb(118,106,92)', 'rgba(236,226,204,0.7)']);
  {
    const R = (W, q, at) => Bo.some(([rt, j]) => Math.hypot(W - rt, q - j) < at);
    ((r.lineCap = 'round'), (r.lineJoin = 'round'));
    for (const W of la) {
      if (v0.includes(W)) continue;
      wo.includes(W);
      const q = re(F0(W.pts, 3), 0.25);
      let at = 0,
        rt = 9;
      for (const j of q) {
        if (
          j.s >= at &&
          ((at = j.s + 1.5 + t() * 0.6),
          !Co(j.x, j.z, 4) && Se(j.x, j.z) > 4.5 && !R(j.x, j.z, 7.5) && ro(j.x, j.z) > so + 1.6)
        )
          for (const V of [-1, 1]) {
            if (t() < 0.3) continue;
            const ct = j.x - j.dz * V * 2.85,
              pt = j.z + j.dx * V * 2.85;
            if (_o(ct, pt) < 2.6) continue;
            const Pt = 0.75 + t() * 0.3;
            ((r.fillStyle = 'rgba(40,34,30,0.35)'),
              r.beginPath(),
              r.ellipse(m(ct + 0.06), w(pt + 0.08), 0.36 * i, 0.26 * i, t() * 3, 0, 6.283),
              r.fill(),
              (r.fillStyle = Xo(176 * Pt, 170 * Pt, 160 * Pt)),
              r.beginPath(),
              r.ellipse(m(ct), w(pt), 0.32 * i, 0.23 * i, t() * 3, 0, 6.283),
              r.fill());
          }
        if (j.s >= rt) {
          if (
            ((rt = j.s + 9),
            R(j.x, j.z, 9) ||
              Math.hypot(j.x - Ut[0], j.z - Ut[1]) < 8 ||
              ro(j.x, j.z) < so + 3.2 ||
              j.z < -30 ||
              Math.hypot(j.x - Io.x, j.z - Io.z) < 4 ||
              Co(j.x, j.z, 2.5) ||
              no.some((V) => Math.hypot(j.x - V.x, j.z - V.z) < V.front + 2.2))
          )
            continue;
          Es(r, m(j.x), w(j.z), i, Math.atan2(j.dz, j.dx));
        }
      }
    }
  }
  (yo.length &&
    _s({
      g: r,
      X: m,
      Y: w,
      k: i,
      R: t,
      Q: k,
      art: fo,
      pts: re(F0(yo, 3), 0.5),
      half: so,
      bridges: _e,
      streamDist: ro,
    }),
    P(Qt.x, Qt.z, 8.5, 'rgba(70,58,48,0.55)', 'rgba(70,58,48,0)'));
  for (let R = 0; R < 14; R++) {
    const W = t() * 6.283,
      q = Math.sqrt(t()) * 7;
    G(Qt.x + Math.cos(W) * q, Qt.z + Math.sin(W) * q, 0.8 + t() * 1.4, 'rgba(36,30,26,0.22)', 3);
  }
  yield;
  const Rt = [],
    Mt = new Path2D();
  for (let R = 0; R < 90; R++) {
    const W = (t() - 0.5) * 170,
      q = -14 + t() * 100,
      at = 1 + t() * 2.4;
    if (
      Lo(W, q) < at * 1.3 + 3 ||
      Math.hypot(W - Qt.x, q - Qt.z) < 13 + at ||
      Math.hypot(W - to.x, q - to.z) < 15 ||
      Co(W, q, at * 1.6 + 1) ||
      Bo.some(([pt, Pt]) => Math.hypot(W - pt, q - Pt) < 6 + at)
    )
      continue;
    const rt = [];
    for (let pt = 0; pt < 6; pt++)
      rt.push([
        W + (t() - 0.5) * at * 1.6,
        q + (t() - 0.5) * at * 0.9,
        at * (0.3 + t() * 0.35),
        at * (0.2 + t() * 0.25),
        (t() - 0.5) * 0.6,
      ]);
    const j = new Path2D(),
      V = new Path2D(),
      ct = new Path2D();
    for (const [pt, Pt, ft, dt, gt] of rt) {
      (L(j, pt + 0.06, Pt - 0.02, ft + 0.2, dt + 0.16, gt), L(V, pt, Pt, ft, dt, gt));
      const Dt = Math.min(0.28, 0.05 + 0.12 * dt);
      (L(ct, pt + ot * Dt * 1.4, Pt + D * Dt, ft * 0.9, dt * 0.84, gt),
        Rt.push([pt, Pt, ft + 0.25, dt + 0.25, gt]));
    }
    (T(j, 'rgba(160,176,196,0.45)'), T(V, 'rgb(190,201,216)'), T(ct, 'rgba(220,227,234,0.97)'));
    for (let pt = 0, Pt = 2 + ((k() * 3) | 0); pt < Pt; pt++) {
      const [ft, dt, gt, Dt] = rt[(k() * rt.length) | 0],
        Tt = ft + ot * gt * 0.3 + (k() - 0.5) * gt * 0.8,
        ho = dt + D * Dt * 0.3 + (k() - 0.5) * Dt * 0.7,
        io = 0.07 + k() * 0.05;
      (Mt.moveTo(m(Tt - io), w(ho)),
        Mt.lineTo(m(Tt), w(ho - io * 0.55)),
        Mt.lineTo(m(Tt + io), w(ho)),
        Mt.lineTo(m(Tt), w(ho + io * 0.55)));
    }
  }
  T(Mt, 'rgba(255,255,255,0.85)');
  {
    const R = new Path2D();
    for (const [W, q] of [
      [2.5, 22],
      [0.75, 18],
      [1.75, 14],
    ]) {
      let at = W + (k() - 0.5) * 0.3,
        rt = to.x + Math.cos(at) * 15.5,
        j = to.z + Math.sin(at) * 15.5,
        V = at + (k() - 0.5) * 0.6;
      for (let ct = 0; ct < q; ct++) {
        V += (k() - 0.5) * 0.25;
        const pt = Math.cos(V),
          Pt = Math.sin(V),
          ft = ct & 1 ? 1 : -1;
        ((rt += pt * 0.62), (j += Pt * 0.62));
        const dt = rt - Pt * ft * 0.14,
          gt = j + pt * ft * 0.14;
        $o(dt, gt) < 0.7 ||
          Lo(dt, gt) < 3 ||
          Math.hypot(dt - to.x, gt - to.z) < 14.5 ||
          gt < -29.4 ||
          Co(dt, gt, 1) ||
          Se(dt, gt) < 1 ||
          L(R, dt, gt, 0.16, 0.095, V);
      }
    }
    T(R, 'rgba(138,154,180,0.55)');
  }
  ((r.fillStyle = 'rgba(214,221,228,0.5)'), yield);
  const l = 4,
    Bt = new Map();
  for (const R of Rt) {
    const W = R[2];
    for (let q = Math.floor((R[0] - W) / l); q <= Math.floor((R[0] + W) / l); q++)
      for (let at = Math.floor((R[1] - W) / l); at <= Math.floor((R[1] + W) / l); at++) {
        const rt = q * 1e3 + at;
        (Bt.has(rt) || Bt.set(rt, []), Bt.get(rt).push(R));
      }
  }
  const Ht = (R, W) => {
      const q = Bt.get(Math.floor(R / l) * 1e3 + Math.floor(W / l));
      if (q)
        for (const [at, rt, j, V, ct] of q) {
          const pt = Math.cos(ct),
            Pt = Math.sin(ct),
            ft = (R - at) * pt + (W - rt) * Pt,
            dt = -(R - at) * Pt + (W - rt) * pt;
          if ((ft * ft) / (j * j) + (dt * dt) / (V * V) < 1) return !0;
        }
      return !1;
    },
    qt = (R, W, q, at = !1) =>
      W > -29.4 &&
      (at || (Lo(R, W) > q && ro(R, W) > so + 1.9)) &&
      Math.hypot(R - Ut[0], W - Ut[1]) > 8 &&
      Math.hypot(R - Qt.x, W - Qt.z) > 11.5 &&
      Math.hypot(R - Vt.x, W - Vt.z) > Vt.r + 1 &&
      !Bo.some(([rt, j]) => Math.hypot(R - rt, W - j) < 4.5) &&
      !Ht(R, W) &&
      !Co(R, W, 0.6),
    $t = [
      [new Path2D(), new Path2D()],
      [new Path2D(), new Path2D()],
    ],
    jo = (R, W, q, at, rt, j) => {
      const V = m(W),
        ct = w(q);
      (R.moveTo(V - j * i, ct),
        R.lineTo(V + Math.cos(at) * rt * i, ct + Math.sin(at) * rt * i),
        R.lineTo(V + j * i, ct));
    },
    Go = (R, W, q, at) => {
      for (const [rt, j, V] of at) jo(R[0], W + V + 0.04, q - 0.04, rt, j, 0.075);
      for (let rt = 0; rt < at.length - 1; rt++) {
        const [j, V, ct] = at[rt],
          [pt, Pt, ft] = at[rt + 1];
        jo(R[1], W + (ct + ft) / 2, q + 0.03, (j + pt) / 2, Math.min(V, Pt) * 0.74, 0.07);
      }
    };
  for (let R = 0; R < 42e3; R++) {
    R % 4e3 === 0 && (yield);
    const W = (t() - 0.5) * a * 0.98,
      q = (t() - 0.5) * a * 0.98,
      at = $o(W, q);
    if (
      t() < at * 0.92 ||
      Lo(W, q) < 2.7 ||
      Math.hypot(W - Qt.x, q - Qt.z) < 11.5 ||
      Math.hypot(W - Vt.x, q - Vt.z) < Vt.r + 1 ||
      (Math.hypot(W - to.x, q - to.z) < 12 && t() < 0.8) ||
      (Bo.some(([V, ct]) => Math.hypot(W - V, q - ct) < 4.5) && t() < 0.85)
    )
      continue;
    const rt = (t() * 5) | 0,
      j = [];
    for (let V = 0; V < 3; V++) {
      const ct = -Math.PI / 2 + (t() - 0.5) * 1.3,
        pt = 0.3 + t() * 0.4;
      j.push([ct, pt, ((t() - 0.5) * 3 * 180) / 2048]);
    }
    k() < 0.3 &&
      qt(W, q, 2.7) &&
      Go(
        $t[rt < 3 ? 0 : 1],
        W,
        q,
        j.sort((V, ct) => V[0] - ct[0]),
      );
  }
  for (let R = 0; R < 4200; R++) {
    const W = (k() - 0.5) * a * 0.97,
      q = (k() - 0.5) * a * 0.97,
      at = 3 + ((k() * 7) | 0),
      rt = 0.45 + k() * 1,
      j = $t[k() < 0.4 ? 1 : 0],
      V = 0.4 + k() * 0.22,
      ct = k(),
      pt = Nn(0.3, 0.62, Fs(W * 0.06, q * 0.06, 141, 3)),
      Pt = $o(W, q);
    if (ct >= (0.25 + pt * 0.75) * (1 - Nn(0.25, 0.75, Pt))) continue;
    const ft = Lo(W, q) > rt + 2.45 && ro(W, q) > rt + so + 1.95;
    for (let dt = 0; dt < at; dt++) {
      const gt = k() * S,
        Dt = Math.sqrt(k()) * rt,
        Tt = W + Math.cos(gt) * Dt,
        ho = q + Math.sin(gt) * Dt,
        io = 3 + ((k() * 3) | 0),
        ko = [];
      for (let co = 0; co < io; co++)
        ko.push([
          -Math.PI / 2 + (co / (io - 1) - 0.5) * 1.4 + (k() - 0.5) * 0.3,
          V * (0.75 + k() * 0.5),
          (k() - 0.5) * 0.2,
        ]);
      qt(Tt, ho, 2.4, ft) &&
        Go(
          j,
          Tt,
          ho,
          ko.sort((co, Ho) => co[0] - Ho[0]),
        );
    }
  }
  (T($t[0][0], 'rgb(100,102,60)'),
    T($t[1][0], 'rgb(132,110,68)'),
    T($t[0][1], 'rgb(158,154,90)'),
    T($t[1][1], 'rgb(190,170,112)'));
  {
    const R = new Path2D(),
      W = new Path2D(),
      q = new Path2D(),
      at = U();
    for (let rt = 0; rt < 700; rt++) {
      const j = (k() - 0.5) * a * 0.95,
        V = (k() - 0.5) * a * 0.95,
        ct = k(),
        pt = k(),
        Pt = k(),
        ft = k();
      if (!(!qt(j, V, 2.8) || $o(j, V) > 0.6))
        if (ct < 0.45) {
          const dt = 0.55 + pt * 0.35,
            gt = (Pt - 0.5) * 0.35,
            Dt = j + gt,
            Tt = V - dt;
          (R.moveTo(m(j), w(V)),
            R.quadraticCurveTo(m(j + gt * 0.2), w(V - dt * 0.6), m(Dt), w(Tt)),
            L(W, Dt, Tt + 0.04, 0.045, 0.1, ft * 0.6 - 0.3));
        } else if (ct < 0.8) v(at, j, V, 0.1 + pt * 0.12, 0.07 + Pt * 0.08, ft * 3, pt < 0.5);
        else {
          const dt = pt * S,
            gt = 0.35 + Pt * 0.3,
            Dt = j + Math.cos(dt) * gt * 0.5,
            Tt = V + Math.sin(dt) * gt * 0.5;
          (q.moveTo(m(j), w(V)),
            q.lineTo(m(Dt), w(Tt)),
            q.lineTo(m(Dt + Math.cos(dt + 0.5) * gt * 0.5), w(Tt + Math.sin(dt + 0.5) * gt * 0.5)),
            q.moveTo(m(Dt), w(Tt)),
            q.lineTo(m(Dt + Math.cos(dt - 0.7) * gt * 0.3), w(Tt + Math.sin(dt - 0.7) * gt * 0.3)));
        }
    }
    ((r.lineCap = 'round'),
      (r.lineJoin = 'round'),
      (r.strokeStyle = 'rgb(196,178,126)'),
      (r.lineWidth = 0.045 * i),
      r.stroke(R),
      T(W, 'rgb(152,120,78)'),
      (r.strokeStyle = 'rgba(88,66,48,0.85)'),
      (r.lineWidth = 0.05 * i),
      r.stroke(q),
      o(at, ['rgba(60,58,44,0.4)', 'rgb(168,166,156)', 'rgb(120,118,110)', 'rgba(232,232,226,0.7)']));
  }
  (yield, Ar(r, m, w, i, d), yield, (r.fillStyle = 'rgba(226,232,238,0.5)'));
  for (let R = 0; R < 9e3; R++) {
    const W = (t() - 0.5) * a,
      q = (t() - 0.5) * a;
    t() > $o(W, q) || r.fillRect(m(W), w(q), 1.5 * d, 1.5 * d);
  }
  if (
    ((r.globalCompositeOperation = 'color'),
    (r.fillStyle = 'rgba(150,178,212,0.62)'),
    r.fillRect(0, 0, e, e),
    (r.globalCompositeOperation = 'screen'),
    (r.fillStyle = 'rgba(70,82,104,0.42)'),
    r.fillRect(0, 0, e, e),
    (r.globalCompositeOperation = 'source-over'),
    Os(r, m, w, i, d),
    fo &&
      (r.save(),
      (r.globalCompositeOperation = 'multiply'),
      (r.globalAlpha = 0.69),
      (r.fillStyle = Bn(r, fo.snow, i, 9.4, -27, !0)),
      r.fillRect(0, 0, e, e),
      r.restore()),
    s)
  ) {
    const [R, W] = c0;
    r.drawImage(s, m(R - Uo / 2), w(W - Uo / 2), Uo * i, Uo * i);
  }
  const le = oo(y, !1);
  return ((le.anisotropy = e >= 2048 ? 8 : 4), le);
}
const ea = {
  moc: [92, 200, 110],
  kim: [236, 226, 180],
  hoa: [242, 104, 58],
  tho: [207, 166, 92],
  thuy: [78, 170, 242],
};
function Ar(t, a, e, s, i) {
  const d = go(5309),
    y = Math.PI * 2,
    r = (S, L, T, U) => {
      ((t.fillStyle = U), t.beginPath(), t.arc(a(S), e(L), T * s, 0, y), t.fill());
    },
    m = (S, L, T, U, v, o = 0.6) => {
      const z = t.createRadialGradient(a(S), e(L), 0, a(S), e(L), T * s);
      (z.addColorStop(0, U),
        z.addColorStop(o, U),
        z.addColorStop(1, v),
        (t.fillStyle = z),
        t.beginPath(),
        t.arc(a(S), e(L), T * s, 0, y),
        t.fill());
    },
    w = (S, L, T, U, v, o) => {
      ((t.fillStyle = o), t.beginPath(), t.ellipse(a(S), e(L), T * s, U * s, v, 0, y), t.fill());
    },
    k = (S, L, T, U, v) => {
      ((t.strokeStyle = v), (t.lineWidth = U * s), t.beginPath(), t.arc(a(S), e(L), T * s, 0, y), t.stroke());
    },
    ot = (S, L, T, U, v, o, z) => {
      ((t.strokeStyle = o), (t.lineWidth = z), t.beginPath(), t.moveTo(a(S), e(L)));
      for (let C = 0; C < U; C++)
        ((T += (d() - 0.5) * 1.1), (S += Math.cos(T) * v), (L += Math.sin(T) * v), t.lineTo(a(S), e(L)));
      t.stroke();
    },
    D = (S, L, T, U, v, o) => {
      (t.save(),
        t.translate(a(S), e(L)),
        t.rotate(-Ee.yaw),
        (t.font = `bold ${Math.round(U * s)}px ${w0}`),
        (t.textAlign = 'center'),
        (t.textBaseline = 'middle'),
        o && ((t.fillStyle = o), t.fillText(T, 0.06 * s, 0.1 * s)),
        (t.fillStyle = v),
        t.fillText(T, 0, 0),
        t.restore());
    };
  ((t.lineCap = 'round'), (t.lineJoin = 'round'));
  for (const S of []) {
    const L = H0[S.type] || 'hoa',
      [T, U, v] = ea[L],
      o = S.r;
    (m(S.x, S.z, o + 2.6, 'rgba(46,38,34,0.62)', 'rgba(46,38,34,0)', 0.55),
      r(S.x, S.z, o + 0.2, 'rgb(64,60,57)'),
      r(S.x, S.z, o - 0.1, 'rgb(96,92,86)'));
    for (let z = 0.75; z < o - 0.35; z += 0.92) {
      const C = Math.max(4, Math.round((z * y) / 1.15)),
        G = d() * y;
      ((t.lineWidth = 0.78 * s), (t.lineCap = 'butt'));
      for (let P = 0; P < C; P++) {
        if (d() < 0.07) continue;
        const J = 0.8 + d() * 0.22,
          nt = G + (P / C) * y;
        ((t.strokeStyle = Xo(146 * J, 140 * J, 130 * J)),
          t.beginPath(),
          t.arc(a(S.x), e(S.z), z * s, nt + 0.035, nt + y / C - 0.035),
          t.stroke());
      }
    }
    ((t.lineCap = 'round'),
      k(S.x, S.z, o - 0.05, 0.3, 'rgb(58,54,50)'),
      k(S.x, S.z, o - 0.5, 0.2, `rgba(${T},${U},${v},0.85)`),
      k(S.x, S.z, 1.85, 0.16, `rgba(${T},${U},${v},0.8)`),
      (t.strokeStyle = `rgba(${T},${U},${v},0.5)`),
      (t.lineWidth = 0.1 * s));
    for (let z = 0; z < 8; z++) {
      const C = (z / 8) * y + Math.PI / 8;
      (t.beginPath(),
        t.moveTo(a(S.x + Math.cos(C) * 1.95), e(S.z + Math.sin(C) * 1.95)),
        t.lineTo(a(S.x + Math.cos(C) * (o - 0.6)), e(S.z + Math.sin(C) * (o - 0.6))),
        t.stroke());
    }
    ((t.strokeStyle = `rgba(${T},${U},${v},0.75)`), (t.lineWidth = 0.12 * s), (t.lineCap = 'butt'));
    for (let z = 0; z < 8; z++) {
      const C = (z / 8) * y,
        G = Math.cos(C),
        P = Math.sin(C),
        J = -P,
        nt = G;
      for (let ut = 0; ut < 3; ut++) {
        const yt = o - 1.55 + ut * 0.27,
          Rt =
            ((z >> ut) & 1) === 0
              ? [[-0.42, 0.42]]
              : [
                  [-0.42, -0.08],
                  [0.08, 0.42],
                ];
        for (const [Mt, l] of Rt)
          (t.beginPath(),
            t.moveTo(a(S.x + G * yt + J * Mt), e(S.z + P * yt + nt * Mt)),
            t.lineTo(a(S.x + G * yt + J * l), e(S.z + P * yt + nt * l)),
            t.stroke());
      }
    }
    ((t.lineCap = 'round'),
      r(S.x, S.z, 1.7, 'rgba(40,36,34,0.55)'),
      D(S.x, S.z, Rn[L].glyph, 2.3, `rgba(${T},${U},${v},0.92)`, 'rgba(20,16,14,0.7)'));
    for (let z = 0; z < 9; z++) {
      const C = d() * y,
        G = 1.9 + d() * (o - 2.4);
      (ot(
        S.x + Math.cos(C) * G,
        S.z + Math.sin(C) * G,
        C + (d() - 0.5),
        4 + ((d() * 4) | 0),
        0.42,
        'rgba(26,20,18,0.75)',
        1.6 * i,
      ),
        L === 'hoa' &&
          z % 2 === 0 &&
          ot(S.x + Math.cos(C) * G, S.z + Math.sin(C) * G, C, 3, 0.4, 'rgba(255,120,50,0.55)', 0.9 * i));
    }
    for (let z = 0; z < 26; z++) {
      const C = d() * y,
        G = Math.sqrt(d()) * (o + 0.6),
        P =
          L === 'moc'
            ? 'rgba(74,104,58,0.35)'
            : L === 'kim'
              ? 'rgba(210,204,180,0.3)'
              : 'rgba(40,30,28,0.35)';
      w(S.x + Math.cos(C) * G, S.z + Math.sin(C) * G, 0.3 + d() * 0.5, 0.2 + d() * 0.3, d() * 3, P);
    }
  }
  for (const S of Be) {
    const L = Math.hypot(we.x - S.x, we.z - S.z) || 1,
      T = (we.x - S.x) / L,
      U = (we.z - S.z) / L,
      [v, o] = S.id === 'book' ? J0(S) : [S.x - T * 1.6, S.z - U * 1.6];
    m(
      v,
      o,
      4.6,
      S.id === 'arms' ? 'rgba(92,84,76,0.6)' : 'rgba(150,132,104,0.5)',
      'rgba(150,132,104,0)',
      0.45,
    );
    for (let z = 0; z < 40; z++) {
      const C = d() * y,
        G = Math.sqrt(d()) * 3.6;
      w(
        v + Math.cos(C) * G,
        o + Math.sin(C) * G,
        0.1 + d() * 0.25,
        0.06 + d() * 0.14,
        d() * 3,
        S.id === 'arms'
          ? d() < 0.6
            ? 'rgba(34,30,28,0.5)'
            : 'rgba(120,110,100,0.4)'
          : d() < 0.5
            ? 'rgba(120,100,76,0.4)'
            : 'rgba(206,210,212,0.35)',
      );
    }
  }
  for (const S of se) {
    const { x: L, z: T, r: U } = S;
    if (Do(S) === 'pond') {
      m(L, T, U + 1.8, 'rgba(98,94,72,0.55)', 'rgba(98,94,72,0)', 0.5);
      for (let v = 0; v < 9; v++) {
        const o = (v / 9) * y;
        w(L + Math.cos(o) * 0.7, T + Math.sin(o) * 0.5, 3.6, 2.9, o, 'rgba(214,221,228,0.95)');
      }
      for (let v = 0; v < 7; v++) {
        const o = (v / 7) * y + 0.3;
        w(L + Math.cos(o) * 0.5, T + Math.sin(o) * 0.35, 3, 2.35, o * 0.5, 'rgb(150,184,204)');
      }
      (w(L + 0.2, T - 0.1, 2.5, 1.85, 0.4, 'rgba(124,162,186,0.9)'),
        w(L + 0.35, T + 0.15, 1.75, 1.2, 0.5, 'rgba(206,228,238,0.7)'),
        w(L + 0.35, T + 0.15, 1.55, 1.02, 0.5, 'rgb(44,74,88)'),
        w(L + 0.6, T - 0.1, 0.9, 0.5, 0.6, 'rgba(70,108,124,0.8)'));
      for (let v = 0; v < 6; v++) {
        const o = d() * y,
          z = 0.3 + d() * 0.9;
        w(
          L + 0.35 + Math.cos(o) * z,
          T + 0.15 + Math.sin(o) * z * 0.7,
          0.18 + d() * 0.2,
          0.12 + d() * 0.12,
          d() * 3,
          'rgba(214,232,240,0.9)',
        );
      }
      for (let v = 0; v < 10; v++) {
        const o = d() * y,
          z = 1.9 + d() * 1.1;
        ot(
          L + Math.cos(o) * z,
          T + Math.sin(o) * z * 0.8,
          o + 1.4,
          4,
          0.35,
          'rgba(238,246,252,0.75)',
          1.2 * i,
        );
      }
      for (let v = 0; v < 40; v++) {
        const o = d() * y,
          z = 3.2 + d() * 1.6;
        w(
          L + Math.cos(o) * z,
          T + Math.sin(o) * z,
          0.2 + d() * 0.3,
          0.1 + d() * 0.15,
          d() * 3,
          d() < 0.5 ? 'rgba(96,88,58,0.55)' : 'rgba(150,140,92,0.5)',
        );
      }
    } else if (Do(S) === 'nest') {
      m(L, T, U + 1.2, 'rgba(56,42,30,0.88)', 'rgba(56,42,30,0)', 0.62);
      const v = [
        'rgba(150,82,40,0.85)',
        'rgba(176,120,52,0.8)',
        'rgba(110,70,40,0.85)',
        'rgba(128,112,58,0.8)',
        'rgba(84,60,40,0.9)',
      ];
      for (let o = 0; o < 900; o++) {
        const z = d() * y,
          C = Math.sqrt(d()) * (U + 0.4);
        w(
          L + Math.cos(z) * C,
          T + Math.sin(z) * C,
          0.09 + d() * 0.1,
          0.05 + d() * 0.05,
          d() * 3,
          v[(d() * v.length) | 0],
        );
      }
      for (let o = 0; o < 9; o++) {
        const z = (o / 9) * y + d() * 0.4;
        let C = L + Math.cos(z) * (U + 1.6),
          G = T + Math.sin(z) * (U + 1.6),
          P = z + Math.PI;
        for (const [J, nt] of [
          [0.3, 'rgba(46,32,22,0.9)'],
          [0.16, 'rgba(92,66,44,0.9)'],
        ]) {
          let ut = C,
            yt = G,
            It = P;
          ((t.strokeStyle = nt), (t.lineWidth = J * s), t.beginPath(), t.moveTo(a(ut), e(yt)));
          const Rt = go(77 + o);
          for (let Mt = 0; Mt < 8; Mt++)
            ((It += (Rt() - 0.5) * 0.7),
              (ut += Math.cos(It) * 0.42),
              (yt += Math.sin(It) * 0.42),
              t.lineTo(a(ut), e(yt)));
          t.stroke();
        }
      }
      for (let o = 0; o < 5; o++) {
        const z = d() * y,
          C = 0.8 + d() * (U - 2);
        let G = L + Math.cos(z) * C,
          P = T + Math.sin(z) * C,
          J = d() * y;
        const nt = [[G, P]];
        for (let ut = 0; ut < 9; ut++)
          ((J += (d() - 0.3) * 0.7), (G += Math.cos(J) * 0.32), (P += Math.sin(J) * 0.32), nt.push([G, P]));
        for (const [ut, yt, It] of [
          [0.16, 'rgba(206,196,160,0.8)', null],
          [0.07, 'rgba(130,120,86,0.6)', [2 * i, 3 * i]],
        ]) {
          ((t.strokeStyle = yt),
            (t.lineWidth = ut * s),
            t.setLineDash(It || []),
            t.beginPath(),
            t.moveTo(a(nt[0][0]), e(nt[0][1])));
          for (const [Rt, Mt] of nt) t.lineTo(a(Rt), e(Mt));
          t.stroke();
        }
        t.setLineDash([]);
      }
      for (let o = 0; o < 12; o++) {
        const z = d() * y,
          C = U - 0.5 + d() * 1.6;
        w(
          L + Math.cos(z) * C,
          T + Math.sin(z) * C,
          0.4 + d() * 0.5,
          0.25 + d() * 0.3,
          d() * 3,
          'rgba(70,96,52,0.45)',
        );
      }
    } else if (Do(S) === 'cairn') {
      (m(L, T, U + 2.2, 'rgba(122,112,86,0.6)', 'rgba(122,112,86,0)', 0.6),
        k(L, T, U + 0.95, 1.1, 'rgba(98,88,70,0.5)'),
        r(L, T, U - 0.3, 'rgba(134,126,98,0.45)'));
      const [v, o, z] = ea.tho;
      (k(L, T, U - 0.7, 0.16, `rgba(${v},${o},${z},0.75)`),
        t.save(),
        t.translate(a(L), e(T)),
        t.rotate(Math.PI / 4),
        (t.strokeStyle = `rgba(${v},${o},${z},0.7)`),
        (t.lineWidth = 0.15 * s));
      for (const C of [1.6, 2.6]) t.strokeRect(-C * s, -C * s, C * 2 * s, C * 2 * s);
      (t.restore(), D(L, T, Rn.tho.glyph, 1.7, `rgba(${v},${o},${z},0.85)`, 'rgba(40,30,20,0.55)'));
      for (let C = 0; C < 70; C++) {
        const G = d() * y,
          P = Math.sqrt(d()) * (U + 1);
        w(
          L + Math.cos(G) * P,
          T + Math.sin(G) * P,
          0.08 + d() * 0.16,
          0.06 + d() * 0.1,
          d() * 3,
          d() < 0.5 ? 'rgba(170,176,120,0.55)' : 'rgba(90,86,70,0.45)',
        );
      }
    } else if (Do(S) === 'marsh') {
      m(L, T, U + 2.4, 'rgba(70,72,50,0.85)', 'rgba(70,72,50,0)', 0.6);
      for (let o = 0; o < 26; o++) {
        const z = d() * y,
          C = Math.sqrt(d()) * (U + 1);
        w(
          L + Math.cos(z) * C,
          T + Math.sin(z) * C,
          0.5 + d() * 0.8,
          0.3 + d() * 0.5,
          d() * 3,
          d() < 0.5 ? 'rgba(52,54,38,0.45)' : 'rgba(96,98,66,0.4)',
        );
      }
      const v = [
        [0.4, 0.2, 1.7, 1.1, 0.3],
        [-2.2, -1.6, 1.1, 0.75, 1.2],
        [2.3, -1.9, 1, 0.6, 2.2],
        [-1.9, 2.3, 1.2, 0.7, 0.6],
        [2.6, 2.4, 0.8, 0.5, 1.9],
        [-3.6, 0.4, 0.7, 0.45, 0.2],
        [0.6, -3.5, 0.75, 0.45, 2.8],
      ];
      for (const [o, z, C, G, P] of v) {
        const J = [[0, 0, 1, 1]];
        for (let nt = 0; nt < 3; nt++)
          J.push([(d() - 0.5) * C * 0.9, (d() - 0.5) * G * 0.9, 0.5 + d() * 0.3, 0.5 + d() * 0.3]);
        for (const [nt, ut, yt, It] of J)
          w(L + o + nt, T + z + ut, C * yt + 0.25, G * It + 0.2, P, 'rgba(96,112,78,0.6)');
        for (const [nt, ut, yt, It] of J) w(L + o + nt, T + z + ut, C * yt, G * It, P, 'rgb(56,86,72)');
        w(L + o - C * 0.15, T + z - G * 0.2, C * 0.6, G * 0.35, P, 'rgba(146,192,156,0.42)');
        for (let nt = 0; nt < 8; nt++)
          w(
            L + o + (d() - 0.5) * C * 1.4,
            T + z + (d() - 0.5) * G * 1.4,
            0.05 + d() * 0.08,
            0.04 + d() * 0.05,
            0,
            'rgba(168,200,120,0.65)',
          );
      }
      ((t.strokeStyle = 'rgba(120,112,70,0.6)'), (t.lineWidth = 1.2 * i));
      for (let o = 0; o < 160; o++) {
        const z = d() * y,
          C = 1 + d() * (U + 1.2),
          G = a(L + Math.cos(z) * C),
          P = e(T + Math.sin(z) * C);
        (t.beginPath(), t.moveTo(G, P), t.lineTo(G + (d() - 0.5) * 4 * i, P - (3 + d() * 5) * i), t.stroke());
      }
    }
  }
}
const G0 = 20 / 35,
  R0 = -12 / 35;
function Er(t, a, e) {
  const s = t.width,
    i = s / e,
    d = t.getContext('2d'),
    y = Math.atan2(R0, G0),
    r = Math.hypot(G0, R0);
  for (const [m, w, k, ot] of a) {
    const D = ot * r * 0.9,
      S = (k * 1.1 + D * 0.5) * i,
      L = k * 1.05 * i,
      T = (m + G0 * ot * 0.45) / e + 0.5,
      U = (w + R0 * ot * 0.45) / e + 0.5;
    (d.save(), d.translate(T * s, U * s), d.rotate(y), d.scale(S, L));
    const v = d.createRadialGradient(0, 0, 0, 0, 0, 1),
      o = Math.min(0.72, 0.5 + ot * 0.05);
    (v.addColorStop(0, `rgba(30,34,52,${o})`),
      v.addColorStop(0.7, `rgba(30,34,52,${o * 0.85})`),
      v.addColorStop(1, 'rgba(30,34,52,0)'),
      (d.fillStyle = v),
      d.beginPath(),
      d.arc(0, 0, 1, 0, 6.283),
      d.fill(),
      d.restore());
  }
}
function t0(t, a, e, s, i = 0.3, d = 2, y = 12, r = 7) {
  const m = t / 2,
    w = a / 2,
    k = Math.max(0, (t - a) / 2),
    ot = [
      { e0: [-m, w], e1: [m, w], r0: [-k, 0], r1: [k, 0], dir: [1, 0] },
      { e0: [m, -w], e1: [-m, -w], r0: [k, 0], r1: [-k, 0], dir: [-1, 0] },
      { e0: [m, w], e1: [m, -w], r0: [k, 0], r1: [k, 0], dir: [0, -1] },
      { e0: [-m, -w], e1: [-m, w], r0: [-k, 0], r1: [-k, 0], dir: [0, 1] },
    ],
    D = Math.hypot(w, e),
    S = (C, G, P, J) => {
      let nt = To(To(C.e0[0], C.e1[0], G), To(C.r0[0], C.r1[0], G), P),
        ut = To(To(C.e0[1], C.e1[1], G), To(C.r0[1], C.r1[1], G), P);
      const yt = Math.abs(G * 2 - 1),
        It = (1 - P) * (1 - P),
        Rt = s * Math.pow(yt, 3) * It,
        Mt = 0.45 * s * Math.pow(yt, 4) * It;
      ((nt += Math.sign(nt) * Mt), (ut += Math.sign(ut) * Mt));
      let l = e * (0.28 * P + 0.72 * P * P) + Rt;
      return (J && (l -= i * (1 - 0.5 * P)), [nt, l, ut, (nt * C.dir[0] + ut * C.dir[1]) / d, (P * D) / d]);
    },
    L = [],
    T = [],
    U = (C, G, P) => {
      const J = G[0] - C[0],
        nt = G[1] - C[1],
        ut = G[2] - C[2],
        yt = P[0] - C[0],
        It = P[1] - C[1],
        Rt = P[2] - C[2],
        Mt = nt * Rt - ut * It,
        l = ut * yt - J * Rt,
        Bt = J * It - nt * yt;
      if (!(Mt * Mt + l * l + Bt * Bt < 1e-10))
        for (const Ht of [C, G, P]) (L.push(Ht[0], Ht[1], Ht[2]), T.push(Ht[3], Ht[4]));
    };
  for (const C of ot)
    for (let G = 0; G < y; G++)
      for (let P = 0; P < r; P++) {
        const J = G / y,
          nt = (G + 1) / y,
          ut = P / r,
          yt = (P + 1) / r,
          It = S(C, J, ut),
          Rt = S(C, nt, ut),
          Mt = S(C, nt, yt),
          l = S(C, J, yt);
        (U(It, Rt, Mt), U(It, Mt, l));
        const Bt = S(C, J, ut, 1),
          Ht = S(C, nt, ut, 1),
          qt = S(C, nt, yt, 1),
          $t = S(C, J, yt, 1);
        (U(Bt, qt, Ht), U(Bt, $t, qt), P === 0 && (U(It, Bt, Ht), U(It, Ht, Rt)));
      }
  const v = new M0();
  (v.setAttribute('position', new An(L, 3)), v.setAttribute('uv', new An(T, 2)), v.computeVertexNormals());
  const o = ot.map((C) => S(C, 1, 0).slice(0, 3)),
    z = ot.map((C) => [0, 0.25, 0.5, 0.75, 1].map((G) => S(C, 1, G).slice(0, 3)));
  return { geo: v, corners: o, hips: z, H: e, hr: k };
}
function _r(t) {
  const a = [{ g: new Lt(0.2, 0.3, 1.7, 6), m: xt([0, 0.85, 0]), c: 5914672 }],
    e = [
      [2, 2.5, 2.25],
      [1.6, 2.2, 3.45],
      [1.12, 1.9, 4.6],
    ],
    s = new jt(X.pine),
    i = new jt(X.pineDark),
    d = new jt(13884386);
  return (
    e.forEach(([y, r, m], w) => {
      const k = m - r / 2;
      a.push({
        g: new Gt(y, r, 8, 3),
        m: xt([0, m, 0], [0, w * 0.4 + t, 0]),
        f: (ot, D, S, L, T, U, v, o) => {
          const z = (D - k) / r,
            C = on(v, w, (t * 100) | 0);
          z > 0.6 || (z > 0.3 && C < 0.45) ? o.copy(d) : o.copy(C < 0.5 ? s : i);
        },
      });
    }),
    mo(a)
  );
}
function na(t, a, e = 'high') {
  return ps(t, 'slate', e, a ? 'snow' : 'bare');
}
new ae(1, 1);
const Fr = {
    [cs]: 'LinearToneMapping',
    [is]: 'ReinhardToneMapping',
    [rs]: 'CineonToneMapping',
    [ss]: 'ACESFilmicToneMapping',
    [as]: 'AgXToneMapping',
    [ns]: 'NeutralToneMapping',
  },
  Or = `
#include <common>
#include <fog_pars_vertex>
varying vec2 vUv;
void main() {
	vUv = uv;
	vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}`,
  $r = `
uniform sampler2D map;
varying vec2 vUv;
#include <common>
#include <fog_pars_fragment>
void main() {
	gl_FragColor = vec4( texture2D( map, vUv ).rgb, 1.0 );
	#include <fog_fragment>
}`;
class Br {
  constructor(a, e) {
    ((this.renderer = a), (this.world = e), (this.surfaces = []), (this.was = [0, 0, 0, -1, 0]));
    const s = new M0();
    (s.setAttribute('position', new Oo(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)),
      s.setAttribute('uv', new Oo(new Float32Array([0, 0, 2, 0, 0, 2]), 2)),
      (this.white = new qa(new Uint8Array([255, 255, 255, 255]), 1, 1)),
      (this.white.needsUpdate = !0),
      (this.bakeMat = null),
      (this.tone = -1),
      (this.quad = new Fo(s, null)),
      (this.quad.frustumCulled = !1),
      (this.scene = new Ja()),
      this.scene.add(this.quad),
      (this.cam = new Ka(-1, 1, 1, -1, 0, 1)),
      (this.k = new Ao()));
  }
  material() {
    const a = this.renderer.toneMapping;
    if (this.bakeMat && this.tone === a) return this.bakeMat;
    this.bakeMat && this.bakeMat.dispose();
    const e = Fr[a];
    return (
      (this.tone = a),
      (this.bakeMat = new Ln({
        uniforms: { tSrc: { value: null }, uK: { value: new Ao() } },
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
	${e ? `c = ${e}( c );` : ''}
	gl_FragColor = sRGBTransferOETF( vec4( c, 1.0 ) );
}`,
        depthTest: !1,
        depthWrite: !1,
        toneMapped: !1,
      })),
      this.bakeMat
    );
  }
  surface(a, e = 16777215) {
    const s = new Ln({
        uniforms: Qa.merge([Va.fog, { map: { value: null } }]),
        vertexShader: Or,
        fragmentShader: $r,
        fog: !0,
        toneMapped: !1,
      }),
      i = {
        src: null,
        version: -1,
        color: new jt(e),
        rt: null,
        material: s,
        setSource: (d) => {
          d !== i.src && ((i.src = d), (i.version = -1));
        },
      };
    return (i.setSource(a), this.surfaces.push(i), i);
  }
  light() {
    let a = null,
      e = null,
      s = !1;
    for (const d of this.world.children)
      !d.isLight ||
        !d.visible ||
        (d.isDirectionalLight && !a ? (a = d) : d.isHemisphereLight && !e ? (e = d) : (s = !0));
    if (s) return !1;
    const i = this.k.set(0, 0, 0);
    if (a) {
      const d = a.position.x - a.target.position.x,
        y = a.position.y - a.target.position.y,
        r = a.position.z - a.target.position.z,
        m = y / (Math.hypot(d, y, r) || 1),
        w = xs.image,
        k = w.data[Math.min(w.width - 1, Math.max(0, Math.floor((m * 0.5 + 0.5) * w.width)))] / 255;
      i.set(a.color.r, a.color.g, a.color.b).multiplyScalar(a.intensity * k);
    }
    return (
      e &&
        ((i.x += e.color.r * e.intensity),
        (i.y += e.color.g * e.intensity),
        (i.z += e.color.b * e.intensity)),
      i.multiplyScalar(1 / Math.PI),
      !0
    );
  }
  bake() {
    const a = this.renderer,
      e = this.k,
      s = this.was,
      i =
        Math.abs(e.x - s[0]) > 5e-5 ||
        Math.abs(e.y - s[1]) > 5e-5 ||
        Math.abs(e.z - s[2]) > 5e-5 ||
        a.toneMapping !== s[3] ||
        a.toneMappingExposure !== s[4];
    i && ((s[0] = e.x), (s[1] = e.y), (s[2] = e.z), (s[3] = a.toneMapping), (s[4] = a.toneMappingExposure));
    let d = null,
      y = null,
      r = !1;
    for (const m of this.surfaces) {
      const w = m.src ? m.src.version : 0;
      if (!i && m.rt && w === m.version) continue;
      const k = m.src && m.src.image,
        ot = k ? k.width : 1,
        D = k ? k.height : 1;
      if (!m.rt || m.rt.width !== ot || m.rt.height !== D) {
        (m.rt && m.rt.dispose(), (m.rt = new Ya(ot, D, { depthBuffer: !1, colorSpace: ts })));
        const S = m.rt.texture;
        ((S.name = 'world.flatLit'),
          k && ((S.generateMipmaps = !0), (S.minFilter = os), (S.anisotropy = m.src.anisotropy)),
          (m.material.uniforms.map.value = S));
      }
      (d ||
        ((d = this.material()),
        (y = a.getRenderTarget()),
        (r = a.autoClear),
        (a.autoClear = !0),
        (this.quad.material = d)),
        (d.uniforms.tSrc.value = m.src || this.white),
        d.uniforms.uK.value.set(e.x * m.color.r, e.y * m.color.g, e.z * m.color.b),
        a.setRenderTarget(m.rt),
        a.render(this.scene, this.cam),
        (m.version = w),
        m.src && m.src.dispose());
    }
    d && (a.setRenderTarget(y), (a.autoClear = r));
  }
  dispose() {
    for (const a of this.surfaces) (a.rt && a.rt.dispose(), a.material.dispose());
    (this.bakeMat && this.bakeMat.dispose(), this.white.dispose(), this.quad.geometry.dispose());
  }
}
function ii(t, a = {}) {
  return $e(Nr(t, a));
}
function* Nr(t, a = {}) {
  const e = a.chibiPhone || a.chibiSnow,
    s = new ce();
  ((s.name = 'world'), (s.matrixAutoUpdate = !1), t.add(s));
  const i = e0 == null ? void 0 : e0(s, a.cinderPhone);
  let d = go(910),
    y = 0;
  const r = () => (y++, d());
  let m = E0.includes(a.tier) ? a.tier : 'high';
  const w = [],
    k = (n, f) => {
      let c = f;
      for (; typeof n.make[c] == 'string';) c = n.make[c];
      return c;
    };
  function* ot(n, f, c = !1) {
    const p = k(n, f);
    if (n.make[p] && !(p in n.built)) {
      const x = n.make[p](),
        u = x != null && x.next ? yield* x : x;
      ((n.built[p] = u), u && ((u.visible = !1), n.parent.add(u)));
    }
    if (!c) for (const x in n.built) n.built[x] && (n.built[x].visible = x === p);
  }
  function D(n, f) {
    const c = { parent: n, make: f, built: {} };
    return (w.push(c), $e(ot(c, m)), c);
  }
  const S = [],
    L = [],
    T = (n, f, c, p) => L.push([n, f, c, p]),
    U = new Map();
  function v(n, f = s0) {
    const c = n.geometry;
    let p = null;
    const x = n.children.filter((u) => u.isMesh && u.geometry === c);
    (S.push((u) => {
      u === 'low' && !p && ((p = f(c)), p !== c && U.set(p, () => m === 'low'));
      const F = u === 'low' ? p : c;
      n.geometry = F;
      for (const N of x) N.geometry = F;
    }),
      U.set(c, () => m !== 'low' || p === c));
  }
  const o = new g0(),
    z = [],
    C = [],
    G = [],
    P = (n, f, c) => {
      (z.push({ x: n, z: f, r: c }), G.push({ x: n, z: f, r: c }));
    },
    J = (n, f, c) => G.push({ x: n, z: f, r: c }),
    nt = (n, f, c, p) => C.push({ minX: n, maxX: f, minZ: c, maxZ: p }),
    ut = [],
    yt = [],
    It = [],
    Rt = ze ? new Ao(0, 1.28, 0) : null;
  for (const n of d0) J(n.x, n.z, n.r + 1.2);
  J(to.x, to.z, to.r);
  for (const [n, f, c] of [
    [2.9, 2.9, 3],
    [5.6, 5.6, 3.2],
    [8.6, 8.6, 3.4],
    [5.6, 1.4, 2.4],
    [1.4, 5.6, 2.4],
  ])
    J(n, f, c);
  for (const n of Be) {
    const [f, c] = h0(n);
    (n.id === 'book' && !Eo) ||
      (n.id === 'book' ? (J(...J0(n), 2.9), J(n.x, n.z, 1.6)) : J(n.x - f * 1.9, n.z - c * 1.9, 3.6));
  }
  const Mt = {
    brick: kr(r),
    stone: Sr(r),
    plank: ta(r, [124, 84, 52]),
    door: ta(r, [112, 48, 34], 4),
    crate: zr(r),
    tent: Pr(r, [200, 184, 148]),
    stripe: Tr(),
    lattice: Cr(),
    roof: Ir(),
  };
  if (fo) {
    for (const n of ['stone', 'door', 'tent', 'stripe', 'roof']) Mt[n] = oo(fo[n]);
    (Mt.stone.repeat.set(0.75, 0.75),
      Mt.tent.repeat.set(0.62, 0.68),
      Mt.door.repeat.set(0.55, 0.4),
      Mt.roof.repeat.set(1.26, 0.87));
  }
  i != null && i.stone && (Mt.stone = i.stone);
  const l = {
      vc: Kt(16777215, { vertexColors: !0 }),
      brick: Kt(14279920, { map: Mt.brick }),
      stone: Kt(14542576, { map: Mt.stone }),
      plank: Kt(11118766, { map: Mt.plank }),
      door: Kt(12894142, { map: Mt.door }),
      crate: Kt(11579058, { map: Mt.crate }),
      tent: Kt(13026240, { map: Mt.tent }),
      stripe: Kt(9343126, { map: Mt.stripe }),
      lattice: Kt(12894400, { map: Mt.lattice }),
      roof: Kt(8956062, { map: Mt.roof }),
      plain: Kt(16777215),
      dark: new xe({ color: 920330 }),
    },
    Bt = new xe({ color: new jt(2.3, 1.35, 0.55) });
  i && Bt.color.setRGB(4.8, 1.55, 0.26);
  const Ht = gs(o, l.vc, go);
  ws(Mt.brick, fo == null ? void 0 : fo.stone);
  const qt = [];
  function $t(n, f, c, p, x, u = !1) {
    qt.push({ x: n, y: f, z: c, radius: p, power: x, gate: u });
  }
  function jo(n, f, c, p, x) {
    const u = xt(f, [0, c, 0]).premultiply(n),
      F = (g, M, E, K, Y, tt) =>
        o.add(Wt(K, Y, tt), l.vc, { parent: u, pos: [g, M, E], color: X.woodDark, outline: !1, cast: !1 });
    (F(0, 0, 0, p + 0.16, x + 0.16, 0.14),
      o.add(new ae(p, x), Bt, { parent: u, pos: [0, 0, 0.08], outline: !1, cast: !1 }));
    for (const g of [-1, 1]) F((g * p) / 6, 0, 0.102, 0.045, x, 0.04);
    F(0, 0, 0.102, p, 0.048, 0.04);
    const N = new Ao(0, 0, 0.2).applyMatrix4(u);
    $t(N.x, N.y, N.z, 2.2, 0.63);
  }
  yield;
  const Go = typeof navigator < 'u' && navigator.deviceMemory && navigator.deviceMemory <= 2 ? 1024 : 2048,
    le = Math.max(2048, Math.min(4096, +a.groundPx || 2048)),
    R = { low: Go, full: 2048, fine: le },
    W = y,
    q = {},
    at = (n) => (n === 'low' ? 'low' : n === 'high' && le > 2048 ? 'fine' : 'full'),
    rt = le >= 4096 && m === 'high' ? 1536 : m === 'low' ? 768 : 1024,
    j = eo(rt, rt);
  (i != null && i.paintCourt ? i.paintCourt(j, Uo) : Js(j, Uo, fo),
    (q[at(m)] = yield* oa(r, Ae, R[at(m)], j)));
  let V = !1;
  function ct(n) {
    return $e(pt(n));
  }
  function* pt(n) {
    const f = at(n);
    let c = q[f];
    if (!c) {
      const p = q.fine || q.full;
      if (f === 'low' && p) {
        const x = eo(Go, Go);
        (x.getContext('2d').drawImage(p.image, 0, 0, Go, Go), (c = oo(x, !1)), (c.anisotropy = 4));
      } else {
        const x = go(910);
        for (let u = 0; u < W; u++) x();
        c = yield* oa(x, Ae, R[f], j);
      }
      q[f] = c;
    }
    return (f === 'low' && !V && Pt && (Er(c.image, L, Ae), (c.needsUpdate = !0), (V = !0)), c);
  }
  let Pt = !1;
  const ft = new Fo(Ms(I0, Ae, Yt), Kt(16777215, { map: q[at(m)] }));
  if (
    (a.cinderPhone && Eo && ((ft.material.defines.WINTER_PLAIN = 1), (x0(l.vc).defines.WINTER_PLAIN = 1)), e)
  ) {
    ft.material.defines.WINTER_PLAIN = 1;
    const n = x0(l.vc);
    n.defines.WINTER_PLAIN = n.defines.WINTER_INK = 1;
  }
  if (((ft.receiveShadow = !0), (ft.name = 'ground'), (ft.renderOrder = 0.5), s.add(ft), j)) {
    const f = oo(j, !1);
    (f.repeat.setScalar((2 * 7.55) / Uo), f.offset.setScalar(0.5 - 7.55 / Uo));
    const c = new Fo(
      new Wo(7.55, 128),
      Kt(16777215, { map: f, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    );
    ((c.name = 'crane-terrace'),
      (c.material.defines.FIN_PAVING = 1),
      (c.rotation.x = -Math.PI / 2),
      c.position.set(Ut[0], 0.002, Ut[1]),
      (c.renderOrder = 0.45),
      (c.receiveShadow = !0),
      s.add(c));
  }
  const dt = new Fo(new ae(700, 700), Kt(12897232));
  ((dt.material.defines.FIN_PAVING = 1),
    (dt.renderOrder = 0.6),
    (dt.rotation.x = -Math.PI / 2),
    (dt.position.y = -3),
    s.add(dt));
  const gt = ft.material,
    Dt = dt.material,
    Tt = a.renderer && !i ? new Br(a.renderer, t) : null,
    ho = Tt && Tt.surface(null),
    io = Tt && Tt.surface(null, Dt.color);
  let ko = !!a.direct,
    co = !1;
  function Ho() {
    ((co = !!Tt && ko && m === 'low' && Tt.light()),
      co
        ? (ho.setSource(ct('low')), (ft.material = ho.material), (dt.material = io.material), Tt.bake())
        : ((ft.material = gt), (dt.material = Dt), (gt.map = ct(m))));
  }
  yield;
  const Re = [];
  yield;
  function sn(n, f, c, p, x) {
    const u = new ae(n, f, p, x);
    return (
      u.translate((c * n) / 2, -f / 2, 0),
      (u.boundingSphere = new Dn(new Ao((c * n) / 2, -f / 2, 0), Math.hypot(n, f) / 2 + 0.6)),
      { geo: u, base: Float32Array.from(u.attributes.position.array), nx: p, ny: x }
    );
  }
  function Pe(n, f, c, p, x, u, F) {
    const N = sn(f, c, p, 10, 18);
    a.cinderPhone && F && (F = F.clone());
    const g = $n(N.geo, F || Kt(16777215, { map: n, side: Tn, alphaTest: 0.5 }), { outline: !1, pos: x });
    s.add(g);
    const M = {
      geo: N.geo,
      base: N.base,
      nx: N.nx,
      ny: N.ny,
      W: f,
      H: c,
      seed: u,
      mesh: g,
      sign: p,
      x: x[0],
      z: x[2],
      cloth: { high: N },
    };
    return (
      U.set(N.geo, () => M.geo === N.geo),
      ((e && !F) || a.cinderPhone) && ((M.wave = hs(M)), M.wave(0, 0)),
      yt.push(M),
      g
    );
  }
  const rn = { high: [10, 18], mid: [6, 12], low: [4, 8] };
  (S.push((n) => {
    for (const f of yt) {
      let c = f.cloth[n];
      (c ||
        ((c = f.cloth[n] = sn(f.W, f.H, f.sign, rn[n][0], rn[n][1])), U.set(c.geo, () => f.geo === c.geo)),
        (f.geo = c.geo),
        (f.base = c.base),
        (f.nx = c.nx),
        (f.ny = c.ny),
        (f.mesh.geometry = c.geo),
        (f.waved = !1));
    }
  }),
    yield);
  const ma = new o0(
      [
        [0, 0],
        [0.5, 0.12],
        [0.6, 0.38],
        [0.48, 0.75],
        [0.24, 1.15],
        [0, 1.5],
      ].map(([n, f]) => new So(n, f)),
      7,
    ),
    cn = (n) => new xe({ color: n, transparent: !0, blending: Cn, depthWrite: !1 }),
    We = {
      outer: cn(new jt(0.75, 0.2, 0.03)),
      mid: cn(new jt(1, 0.42, 0.06)),
      core: new xe({ color: new jt(2.4, 1.45, 0.45) }),
    },
    qo = [[], [], []];
  function Te(n, f, c, p, x, u, F, N = null, g = null, M = null) {
    const E = { x: f, y: c, z: p, sx: x, ph: u, spin: F, grp: N, flare: g, tint: M };
    return (qo[n].push(E), E);
  }
  function Ue(n, f, c, p, x = null, u = null, F = r) {
    [
      [1, 0],
      [0.72, 1],
      [0.42, 2],
    ].forEach(([N, g]) => Te(g, n, f, c, N * p, F() * 10, 0.6 + F(), x, null, u ? u[g] : null));
  }
  const xa = {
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
  yield;
  const ln = {},
    Mo = yield* bs({
      tier: m,
      wall: Gn.map((n) => n.slice()),
      gates: no.map((n) => ({ ...n })),
      doorSkin: i == null ? void 0 : i.doorSkin,
    });
  if (Mo) {
    s.add(Mo.group);
    for (const n of Mo.circles || []) {
      const f = Array.isArray(n) ? { x: n[0], z: n[1], r: n[2] } : { x: n.x, z: n.z, r: n.r };
      (z.push(f), G.push(f), K0.add(f));
    }
    for (const n of Mo.boxes || []) {
      const f = Array.isArray(n)
        ? { minX: n[0], maxX: n[1], minZ: n[2], maxZ: n[3] }
        : { minX: n.minX, maxX: n.maxX, minZ: n.minZ, maxZ: n.maxZ };
      (C.push(f), K0.add(f));
    }
    for (const n of Mo.lights || []) n.parent || s.add(n);
    S.push((n) => Mo.setDetail && Mo.setDetail(n));
  }
  Ks({ B: o, M: l, mat4: xt, lamp: $t, gates: no, glowWarm: Bt });
  const Jo = Mo.gates,
    ga = Jo.flatMap((n) => n.emitters);
  yield;
  const fn = new D0(1, 0);
  function wa(n, f, c, p) {
    const x = [],
      u = Math.round(9 * c);
    for (let N = 0; N < u; N++) {
      const g = (N / u) * Math.PI * 2;
      x.push({
        p: [n + Math.cos(g) * 0.95 * c, 0.12 * c, f + Math.sin(g) * 0.95 * c],
        r: [r(), r() * 3, r()],
        s: [0.3 * c, 0.22 * c, 0.26 * c],
        c: r() < 0.5 ? 9078656 : 7302246,
      });
    }
    (o.addInst(fn, l.plain, x, { outline: vo, cast: !1 }), o.addLow(fn, x));
    for (let N = 0; N < 5; N++) {
      const g = (N / 5) * Math.PI * 2 + 0.3;
      o.add(vt(0.13 * c, 0.15 * c, 6), l.vc, {
        matrix: Ot(
          [n + Math.cos(g) * 0.75 * c, 0.08, f + Math.sin(g) * 0.75 * c],
          [n + Math.cos(g) * 0.08 * c, 0.75 * c, f + Math.sin(g) * 0.08 * c],
        ),
        color: N % 2 ? X.woodDark : 3811870,
      });
    }
    (o.add(new Wo(0.7 * c, 10), l.vc, {
      pos: [n, 0.03, f],
      rot: [-Math.PI / 2, 0, 0],
      color: 2760732,
      outline: !1,
      cast: !1,
    }),
      [
        [1, 0],
        [0.74, 1],
        [0.45, 2],
      ].forEach(([N, g]) => Te(g, n, 0.12 * c, f, N * c, r() * 10, 0.6 + r())));
    for (let N = 0; N < 3; N++) {
      const g = (N / 3) * Math.PI * 2 + 0.5;
      Te(1, n + Math.cos(g) * 0.32 * c, 0.1 * c, f + Math.sin(g) * 0.32 * c, 0.45 * c, r() * 10, 1.2);
    }
    const F = new fs(16751178, p, 18 * Math.sqrt(c), 2);
    return (
      F.position.set(n, 1.6 + c, f),
      s.add(F),
      ut.push({ light: F, base: p, ph: r() * 10, amt: 0.22 }),
      P(n, f, 1.2 * c),
      $t(n, 0.73 * c, f, 5.35 * c, 1.3),
      { x: n, y: 0.9 * c, z: f, size: c }
    );
  }
  const Ze = [],
    lo = vs({ B: o, M: l, mat4: xt, matBetween: Ot, glowWarm: Bt, lamp: $t, windowPane: jo });
  function Ma(n, f, c) {
    const p = xt([n, 0, f], [0, c, 0]);
    if (lo) (lo.ridge(p), Ht.ridge(p));
    else {
      const F = new L0([new So(-1.9, 0), new So(1.9, 0), new So(0, 2.6)]),
        N = new ds(F, { depth: 4.4, bevelEnabled: !1 });
      (ge(N, 0.45), o.add(N, l.tent, { parent: p, pos: [0, 0, -2.2], outline: Ft }));
      const g = new L0([new So(-0.8, 0), new So(0.8, 0), new So(0, 1.75)]);
      o.add(new En(g), l.dark, { parent: p, pos: [0, 0.01, 2.23], outline: !1, cast: !1 });
      for (const M of [-1, 1]) {
        const E = new L0([new So(0, 0), new So(M * 0.85, 0), new So(0, 1.8)]);
        o.add(new En(E), l.vc, {
          parent: p,
          pos: [M * 0.8, 0.02, 2.26],
          rot: [0, M * 0.5, 0],
          color: 11771772,
          outline: !1,
        });
      }
      o.add(vt(0.07, 0.07, 6), l.vc, {
        parent: p,
        matrix: Ot([0, 2.62, -2.6], [0, 2.62, 2.6]),
        color: X.woodDark,
      });
      for (const M of [-1, 1])
        for (const E of [-1, 1])
          (o.add(vt(0.018, 0.018, 3), l.vc, {
            parent: p,
            matrix: Ot([0, 2.6, M * 2.5], [E * 1.2, 0.05, M * 3.4]),
            color: 9075296,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
            o.add(vt(0.05, 0.03, 4), l.vc, {
              parent: p,
              matrix: Ot([E * 1.2, -0.05, M * 3.4], [E * 1.15, 0.35, M * 3.35]),
              color: X.woodDark,
              outline: !1,
              min: 'mid',
            }));
    }
    const x = Math.sin(c),
      u = Math.cos(c);
    for (const F of [-1.3, 0, 1.3]) (P(n + x * F, f + u * F, 1.75), T(n + x * F, f + u * F, 1.7, 2.4));
  }
  function ba(n, f, c, p, x, u, F) {
    const N = xt([n, 0, f], [0, c, 0]);
    if (lo) (lo.yurt(N, p), Ht.round(N, p * 1.18));
    else {
      const g = new Lt(p, p * 1.05, 1.7, 14, 1, !0);
      (ge(g, 3, 1),
        F
          ? o.add(g, l.tent, { parent: N, pos: [0, 0.85, 0], outline: Ft })
          : o.add(g, l.vc, { parent: N, pos: [0, 0.85, 0], color: x, outline: Ft }));
      const M = new Gt(p * 1.18, 1.9, 14, 1, !0);
      (F
        ? o.add(ge(M, 3, 1), l.tent, { parent: N, pos: [0, 1.7 + 0.95, 0], outline: Ft })
        : o.add(M, l.vc, { parent: N, pos: [0, 2.65, 0], color: u, outline: Ft }),
        o.add(new Wo(p * 1, 14), l.vc, {
          parent: N,
          pos: [0, 1.69, 0],
          rot: [Math.PI / 2, 0, 0],
          color: 2761244,
          outline: !1,
          cast: !1,
        }),
        o.add(Wt(1.1, 1.5, 0.2), l.dark, { parent: N, pos: [0, 0.75, p - 0.02], outline: !1 }),
        o.add(Wt(1.4, 0.18, 0.3), l.vc, { parent: N, pos: [0, 1.55, p + 0.05], color: X.woodDark }),
        o.add(vt(0.06, 0.06, 5), l.vc, {
          parent: N,
          pos: [0, 3.75, 0],
          scale: [1, 0.8, 1],
          color: X.woodDark,
        }));
    }
    (P(n, f, p + 0.3), T(n, f, p + 0.2, 3.4));
  }
  function va(n, f, c) {
    const p = xt([n, 0, f], [0, c, 0]),
      x = (g, M) => [n + g * Math.cos(c) + M * Math.sin(c), f - g * Math.sin(c) + M * Math.cos(c)],
      u = [
        [-2.15, -0.5, 2.92],
        [2.15, -0.5, 2.92],
        [-2.15, -2.15, 3.46],
        [2.15, -2.15, 3.46],
      ];
    for (const [g, M, E] of u) {
      o.add(vt(0.08, 0.1, 6), l.vc, { parent: p, pos: [g, E / 2, M], scale: [1, E, 1], color: X.woodDark });
      const [K, Y] = x(g, M);
      P(K, Y, 0.22);
    }
    if (lo) (lo.tea(p), Ht.awning(p));
    else {
      const g = Math.atan2(0.62, 1.95);
      (o.add(ge(Wt(5, 0.08, 2.3), 1.5, 1), l.stripe, {
        parent: p,
        pos: [0, 3.22, -1.32],
        rot: [g, 0, 0],
        outline: Ft,
      }),
        o.add(ge(Wt(5, 0.24, 0.05), 1.5, 1), l.stripe, { parent: p, pos: [0, 2.84, -0.22] }));
    }
    (o.add(Wt(4.5, 0.12, 0.12), l.vc, { parent: p, pos: [0, 2.88, -0.5], color: X.woodDark }),
      o.add(Wt(4.5, 0.12, 0.12), l.vc, { parent: p, pos: [0, 3.42, -2.15], color: X.woodDark }),
      o.add(Wt(4.2, 2.4, 0.08, 1.5), l.plank, { parent: p, pos: [0, 2.1, -2.2] }),
      o.add(Wt(4.2, 0.6, 0.06), l.vc, { parent: p, pos: [0, 0.3, -2.2], color: X.woodDark }),
      o.add(Wt(3.6, 0.08, 0.36), l.vc, { parent: p, pos: [0, 1.75, -2], color: X.wood }));
    for (let g = 0; g < 7; g++) {
      const M = -1.6 + g * 0.52;
      g % 3 !== 1
        ? o.add(new Lt(0.11, 0.14, 0.32, 8), l.vc, {
            parent: p,
            pos: [M, 1.95, -2],
            color: g % 2 ? 9065014 : 6262656,
          })
        : o.add(new Lt(0.06, 0.045, 0.09, 8), l.vc, { parent: p, pos: [M, 1.84, -1.98], color: 14933195 });
    }
    for (let g = 0; g < 5; g++) {
      const [M, E] = x(-2 + g, -2.25);
      P(M, E, 0.35);
    }
    for (const g of [-1.4, 0, 1.4]) {
      const [M, E] = x(g, -1.3);
      T(M, E, 1.4, 3);
    }
    const F = 0.5;
    o.add(Wt(2.8, 0.12, 0.95, 1.5), l.plank, { parent: p, pos: [0, 0.86, F] });
    for (const [g, M] of [
      [-1.25, F - 0.38],
      [1.25, F - 0.38],
      [-1.25, F + 0.38],
      [1.25, F + 0.38],
    ])
      o.add(Wt(0.1, 0.8, 0.1), l.vc, { parent: p, pos: [g, 0.4, M], color: X.woodDark });
    o.add(Wt(2.6, 0.45, 0.05), l.vc, { parent: p, pos: [0, 0.55, F + 0.45], color: 10238510, outline: !1 });
    for (const g of [-0.7, 0.1, 0.9]) {
      const [M, E] = x(g, F);
      P(M, E, 0.5);
    }
    {
      (o.add(new At(0.17, 12, 8), l.vc, {
        parent: p,
        pos: [-0.55, 1.06, F],
        scale: [1, 0.82, 1],
        color: 6262656,
      }),
        o.add(new At(0.06, 8, 6), l.vc, { parent: p, pos: [-0.55, 1.2, F], color: 6262656 }),
        o.add(vt(0.025, 0.04, 6), l.vc, {
          parent: p,
          matrix: Ot([-0.42, 1.03, F], [-0.26, 1.16, F]),
          color: 6262656,
        }),
        o.add(new bo(0.08, 0.02, 5, 10, Math.PI), l.vc, {
          parent: p,
          pos: [-0.7, 1.08, F],
          rot: [0, 0, Math.PI / 2],
          color: 6262656,
        }));
      for (const [g, M] of [
        [-0.1, 0.12],
        [0.18, -0.1],
        [0.45, 0.15],
        [0.75, -0.05],
      ])
        o.add(new Lt(0.06, 0.045, 0.09, 8), l.vc, { parent: p, pos: [g, 0.965, F + M], color: 14933195 });
      o.add(Wt(0.5, 0.06, 0.32), l.vc, { parent: p, pos: [1.05, 0.95, F], color: 6965808 });
    }
    for (const g of [-1.9, 1.9]) {
      o.add(new Lt(0.26, 0.22, 0.48, 10), l.vc, { parent: p, pos: [g, 0.24, F + 0.05], color: X.woodLight });
      const [M, E] = x(g, F + 0.05);
      P(M, E, 0.3);
    }
    for (const [g, M, E] of [
      [-1.75, -1.5, 1],
      [-1.3, -1.8, 0.8],
    ])
      (o.add(new At(0.34, 10, 8), l.vc, {
        parent: p,
        pos: [g, 0.32 * E, M],
        scale: [E, E * 1.05, E],
        color: 8079922,
      }),
        o.add(new Lt(0.16 * E, 0.2 * E, 0.14, 8), l.vc, {
          parent: p,
          pos: [g, 0.66 * E, M],
          color: 6962730,
        }));
    {
      const [g, M] = x(-1.55, -1.6);
      P(g, M, 0.55);
    }
    (o.add(new Lt(0.3, 0.36, 0.6, 8), l.vc, { parent: p, pos: [1.7, 0.3, -1.55], color: 9067072 }),
      o.add(new At(0.2, 10, 8), l.vc, {
        parent: p,
        pos: [1.7, 0.72, -1.55],
        scale: [1, 0.8, 1],
        color: 3025448,
      }),
      o.add(vt(0.02, 0.03, 5), l.vc, {
        parent: p,
        matrix: Ot([1.85, 0.7, -1.55], [2, 0.84, -1.55]),
        color: 3025448,
      }),
      o.add(Wt(0.16, 0.1, 0.02), Bt, { parent: p, pos: [1.7, 0.2, -1.24], outline: !1, cast: !1 }));
    {
      const [g, M] = x(1.7, -1.55);
      P(g, M, 0.42);
    }
    const N = N0(128, 168, '#e2d2ac', '#8e2a22', '#2a1a14', '茶', `bold 104px ${w0}`, { bw: 12, dy: 6 });
    for (const g of [1.5, 1.95])
      o.add(vt(0.012, 0.012, 3), l.vc, {
        parent: p,
        pos: [g, 2.68, -0.45],
        scale: [1, 0.36, 1],
        color: X.iron,
        outline: !1,
      });
    (o.add(Wt(0.68, 0.88, 0.06), l.vc, { parent: p, pos: [1.72, 2.06, -0.45], color: X.woodDark }),
      o.add(new ae(0.58, 0.78), Kt(16777215, { map: N }), {
        parent: p,
        pos: [1.72, 2.06, -0.414],
        outline: !1,
        cast: !1,
      }));
  }
  const y0 = new o0(
    [
      [0, 0],
      [0.42, 0],
      [0.5, 0.45],
      [0.42, 0.95],
      [0, 0.95],
    ].map(([n, f]) => new So(n, f)),
    12,
  );
  function ya(n, f, c = 1) {
    o.add(y0, l.vc, { pos: [n, 0, f], scale: c, color: X.wood });
    for (const p of [0.18, 0.77])
      o.add(new bo(0.46, 0.03, 4, 14), l.vc, {
        pos: [n, p * c, f],
        rot: [Math.PI / 2, 0, 0],
        scale: c,
        color: X.iron,
        outline: !1,
      });
    (P(n, f, 0.5 * c), T(n, f, 0.5 * c, 1 * c));
  }
  function ka(n, f, c, p = 0, x = 0, u = !0) {
    (o.add(new zo(c, c, c), l.crate, { pos: [n, x + c / 2, f], rot: [0, p, 0] }),
      u && P(n, f, c * 0.68),
      x || T(n, f, c * 0.72, c));
  }
  function Sa(n, f, c, p, x, u = !1) {
    const F = xt([n, 0, f], [0, c, 0]);
    (u && lo.damaged(F, p),
      o.add(vt(0.15, 0.15, 7), l.vc, {
        parent: F,
        matrix: Ot([-p / 2, 0.62, 0], [p / 2, 0.62, 0]),
        color: X.woodDark,
      }));
    const N = Math.max(2, Math.round(p / 0.55));
    for (let g = 0; g <= N; g++) {
      if (u && g === 2) continue;
      const M = -p / 2 + 0.15 + (g / N) * (p - 0.3),
        E = g % 2 ? 0.75 : -0.75,
        K = Math.cos(E),
        Y = Math.sin(E),
        tt = 0.95;
      (o.add(vt(0.05, 0.06, 5), l.vc, {
        parent: F,
        matrix: Ot([M, 0.62 - K * tt, -Y * tt], [M, 0.62 + K * tt * 0.9, Y * tt * 0.9]),
        color: X.wood,
      }),
        o.add(new Gt(0.06, 0.26, 5), l.vc, {
          parent: F,
          pos: [M, 0.62 + K * (tt * 0.9 + 0.1), Y * (tt * 0.9 + 0.1)],
          rot: [E, 0, 0],
          color: X.woodLight,
          outline: !1,
        }));
    }
    if (x)
      for (let g = -p / 2 + 0.5; g <= p / 2 - 0.5 + 1e-6; g += Math.max(0.6, (p - 1) / 3)) {
        const M = n + Math.cos(c) * g,
          E = f - Math.sin(c) * g;
        uo(M, E, 0.7) && P(M, E, 0.7);
      }
  }
  function za(n, f = 2, c = !0) {
    const p = new At(0.42, 9, 6);
    for (let x = 0; x < n.length - 1; x++) {
      const [u, F] = n[x],
        [N, g] = n[x + 1],
        M = Math.hypot(N - u, g - F),
        E = Math.atan2(-(g - F), N - u);
      for (let K = 0; K < f; K++) {
        const Y = Math.max(1, Math.floor((M - (K ? 0.35 : 0)) / 0.7));
        for (let tt = 0; tt < Y; tt++) {
          const kt = ((tt + 0.5 + (K ? 0.5 : 0)) * 0.7) / M;
          if (kt > 1) continue;
          const Et = To(u, N, kt),
            Q = To(F, g, kt);
          o.add(p, l.vc, {
            pos: [Et, 0.2 + K * 0.32, Q],
            rot: [0, E + (r() - 0.5) * 0.3, (r() - 0.5) * 0.12],
            scale: [0.95, 0.45, 0.62],
            color: (tt + K) % 3 ? X.cloth : 12100220,
          });
        }
      }
      if (c)
        for (let K = 0.2; K < M; K += 0.8) {
          const Y = To(u, N, K / M),
            tt = To(F, g, K / M);
          uo(Y, tt, 0.5) && P(Y, tt, 0.5);
        }
    }
  }
  function Pa(n, f, c, p = !1, x = !0, u = l.plank) {
    const F = p ? xt([n, 0.62, f], [1.3, c, 0, 'YXZ']) : xt([n, 0, f], [0, c, 0]);
    if (lo && !p) lo.cart(F);
    else {
      o.add(Wt(2.3, 0.14, 1.25, 1.5), u, { parent: F, pos: [0, 0.78, 0], color: X.wood });
      for (const N of [-1, 1])
        o.add(Wt(2.3, 0.35, 0.08, 1.5), u, { parent: F, pos: [0, 1, N * 0.6], color: X.wood });
      o.add(Wt(0.08, 0.35, 1.25, 1.5), u, { parent: F, pos: [1.11, 1, 0], color: X.wood });
      for (const N of [-1, 1]) {
        const g = new Lt(0.55, 0.55, 0.12, 12);
        (o.add(g, l.vc, {
          parent: F,
          pos: [0.2, 0.55, N * 0.72],
          rot: [Math.PI / 2, 0, 0],
          color: X.woodDark,
        }),
          o.add(new Lt(0.12, 0.12, 0.16, 8), l.vc, {
            parent: F,
            pos: [0.2, 0.55, N * 0.74],
            rot: [Math.PI / 2, 0, 0],
            color: X.iron,
          }),
          o.add(vt(0.05, 0.05, 5), l.vc, {
            parent: F,
            matrix: Ot([-1, 0.85, N * 0.5], [-2.3, 0.35, N * 0.5]),
            color: X.wood,
          }));
      }
      x &&
        (o.add(new At(0.45, 10, 8), l.vc, {
          parent: F,
          pos: [0.4, 1.08, -0.15],
          scale: [1, 0.7, 0.85],
          color: X.cloth,
        }),
        o.add(new At(0.4, 10, 8), l.vc, {
          parent: F,
          pos: [-0.45, 1.05, 0.2],
          scale: [1, 0.7, 0.85],
          color: 12560253,
        }),
        o.add(y0, l.vc, { parent: F, pos: [0.1, 0.85, 0.3], scale: 0.55, color: X.wood }));
    }
    if (!p && c === 0) nt(n - 2.3, n + 1.25, f - 0.85, f + 0.85);
    else for (const N of [-1.6, -0.45, 0.7]) P(n + Math.cos(c) * N, f - Math.sin(c) * N, 0.85);
    T(n - Math.cos(c) * 0.2, f + Math.sin(c) * 0.2, 1.3, 1.3);
  }
  {
    const n = [];
    (n.push({ g: new zo(0.85, 0.26, 0.85), m: xt([0, 0.13, 0]), c: 10262412 }),
      n.push({ g: new Lt(0.16, 0.2, 1.05, 6), m: xt([0, 0.78, 0]), c: 10262412 }),
      n.push({ g: new zo(0.78, 0.12, 0.78), m: xt([0, 1.33, 0]), c: 10262412 }));
    for (const [g, M] of [
      [-0.31, -0.31],
      [0.31, -0.31],
      [-0.31, 0.31],
      [0.31, 0.31],
    ])
      n.push({ g: new zo(0.11, 0.44, 0.11), m: xt([g, 1.6, M]), c: 10262412 });
    (n.push({ g: new Gt(0.66, 0.5, 4), m: xt([0, 2.07, 0], [0, Math.PI / 4, 0]), c: 7301731 }),
      n.push({ g: new At(0.1, 6, 4), m: xt([0, 2.38, 0]), c: 7301731 }));
    const p = mo(n),
      x = [],
      u = [],
      F = [];
    for (const g of _e) {
      const M = (Y, tt) => [g.x + g.dx * Y * 4.9 - g.dz * tt * 3.75, g.z + g.dz * Y * 4.9 + g.dx * tt * 3.75],
        E = (Y) => uo(Y[0], Y[1], 0.5),
        K = [
          [M(1, 1), M(-1, -1)],
          [M(1, -1), M(-1, 1)],
        ].find((Y) => Y.every(E));
      F.push(...(K || [M(1, 1), M(-1, -1), M(1, -1), M(-1, 1)].filter(E).slice(0, 2)));
    }
    for (const g of wo)
      for (let M = 2; M < g.pts.length - 1; M += 2) {
        const E = Xn(g.pts, M);
        if (!E) continue;
        const K = g.pts[M][0] + E[0] * 3.9,
          Y = g.pts[M][1] + E[1] * 3.9;
        uo(K, Y, 0.5) &&
          !me(K, Y, 0.55) &&
          ro(K, Y) > so + 1 &&
          Math.hypot(K - Ut[0], Y - Ut[1]) > 9 &&
          F.push([K, Y]);
      }
    if (Xt)
      for (const g of l0)
        for (let M = 1; M < g.length - 1; M += 2) {
          const [E, K] = g[M],
            Y = g[M + 1][0] - g[M - 1][0],
            tt = g[M + 1][1] - g[M - 1][1],
            kt = 2.58 / Math.hypot(Y, tt);
          for (const Et of [1, -1]) {
            const Q = E + Et * kt * tt,
              it = K - Et * kt * Y;
            if (!(
              Le(Q, it) < 1.88 ||
              ro(Q, it) < so + 1 ||
              !uo(Q, it, 0.54) ||
              me(Q, it, 1.1) ||
              F.some(([O, I]) => Math.hypot(Q - O, it - I) < 9) ||
              G.some((O) => Math.hypot(Q - O.x, it - O.z) < O.r + 1)
            )) {
              F.push([Q, it]);
              break;
            }
          }
        }
    for (const [g, M] of F)
      (x.push({ p: [g, 0, M], r: [0, r() * 0.3, 0] }),
        u.push({ p: [g, 1.6, M] }),
        $t(g, 1.6, M, 3.95, 1.18),
        P(g, M, 0.5),
        T(g, M, 0.55, 2.3));
    (o.addInst(p, l.vc, x, { outline: vo }),
      o.addLow(mo(n.slice(0, -1).map((g) => ({ ...g, g: s0(g.g) }))), x, Ft));
    const N = new zo(0.5, 0.4, 0.5);
    (o.addInst(N, Bt, u, { cast: !1 }),
      D(s, { high: null, mid: null, low: () => U0(N, Bt, u, { cast: !1 }) }));
  }
  yield;
  const Ta = null,
    Ce = [],
    fe = [],
    dn = [];
  {
    const n = [];
    for (let c = 0; c < 0; c++) {
      const p = r() * Math.PI * 2;
      if (Math.sin(p) < -0.6 && r() < 0.7) continue;
      const x = Vt.r + 0.2 + r() * 1;
      n.push({
        p: [Vt.x + Math.cos(p) * x, 0, Vt.z + Math.sin(p) * x],
        r: [(r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3],
        s: 0.8 + r() * 0.6,
        c: r() < 0.5 ? 11770466 : 10126418,
      });
    }
    {
      const c = go(7717);
      for (const p of se) {
        const x =
          Do(p) === 'pond'
            ? [
                [30, 3.6],
                [95, 3.4],
                [150, 3.9],
                [215, 3.7],
                [330, 3.8],
              ]
            : Do(p) === 'marsh'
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
        for (const [u, F] of x) {
          const N = (u * Math.PI) / 180,
            g = p.x + Math.cos(N) * F,
            M = p.z + Math.sin(N) * F,
            E = 5 + ((c() * 4) | 0);
          for (let K = 0; K < E; K++) {
            const Y = g + (c() - 0.5) * 1.1,
              tt = M + (c() - 0.5) * 1.1;
            _o(Y, tt) < 3 ||
              n.push({
                p: [Y, 0, tt],
                r: [(c() - 0.5) * 0.35, c() * 6, (c() - 0.5) * 0.35],
                s: 0.7 + c() * 0.55,
                c: Do(p) === 'marsh' ? (c() < 0.5 ? 9411162 : 8030800) : c() < 0.5 ? 11770466 : 10126418,
              });
          }
        }
      }
    }
    const f = mo([
      { g: new Gt(0.03, 1.4, 3), m: xt([0, 0.7, 0]), c: 16777215 },
      { g: new Gt(0.03, 1.1, 3), m: xt([0.12, 0.55, 0.05], [0, 0, -0.2]), c: 16777215 },
      { g: new Gt(0.03, 1.2, 3), m: xt([-0.1, 0.6, -0.04], [0.15, 0, 0.18]), c: 16777215 },
      { g: new Lt(0.055, 0.055, 0.28, 5), m: xt([0, 1.1, 0]), c: 5913124 },
    ]);
    (o.addInst(f, l.vc, n, { cast: !1 }),
      o.addLow(
        mo([
          { g: new Gt(0.035, 1.4, 3, 1, !0), m: xt([0, 0.7, 0]), c: 16777215 },
          { g: new Gt(0.035, 1.15, 3, 1, !0), m: xt([0.11, 0.57, 0.05], [0, 0, -0.2]), c: 16777215 },
          { g: new Lt(0.055, 0.055, 0.28, 4, 1), m: xt([0, 1.1, 0]), c: 5913124 },
        ]),
        n,
      ));
  }
  yield;
  {
    let tt = function (Q, it, O, I, $) {
      const Z = -I,
        h = O,
        b = Math.atan2(-h, Z);
      for (const [A, _] of [
        [-$ / 2, -0.55],
        [0.5, $ / 2 - 0.3],
      ]) {
        const B = Math.max(1, Math.round((_ - A) / 0.62));
        for (let et = 0; et < B; et++) {
          const ht = A + ((et + 0.5) * (_ - A)) / B,
            H = Q + Z * ht,
            mt = it + h * ht;
          if (_o(H, mt) < 3) continue;
          const lt = 0.5 + r() * 0.5 - (et === 0 || et === B - 1 ? 0.2 : 0);
          (o.add(Wt((_ - A) / B + 0.05, lt, 0.55), l.vc, {
            pos: [H, lt / 2, mt],
            rot: [0, b + (r() - 0.5) * 0.08, 0],
            color: r() < 0.5 ? X.stone : X.stoneDark,
          }),
            r() < 0.55 &&
              o.add(Wt((_ - A) / B - 0.05, 0.08, 0.5), l.vc, {
                pos: [H, lt + 0.04, mt],
                rot: [0, b, 0],
                color: X.snow,
                outline: !1,
                cast: !1,
                min: 'mid',
              }));
        }
        for (let et = A + 0.3; et <= _ - 0.25 + 1e-6; et += 0.7) {
          const ht = Q + Z * et,
            H = it + h * et;
          uo(ht, H, 0.4) && P(ht, H, 0.4);
        }
      }
      for (let A = 0; A < 3; A++)
        o.add(g, l.vc, {
          pos: [Q + Z * (r() - 0.5) * 0.8 + O * 0.5, 0.1, it + h * (r() - 0.5) * 0.8 + I * 0.5],
          rot: [r(), r() * 6, 0],
          scale: [1.1, 0.7, 0.9],
          color: X.stoneDark,
          outline: !1,
          cast: !1,
          min: 'mid',
        });
      (T(Q, it, $ * 0.45, 1), J(Q, it, $ / 2 + 0.4));
    };
    const n = (Q, it, O) => {
        const [I, $] = Q[it],
          [Z, h] = Q[it + 1],
          b = Math.hypot(Z - I, h - $),
          A = (Z - I) / b,
          _ = (h - $) / b;
        return { x: I + (Z - I) * O, z: $ + (h - $) * O, dx: A, dz: _, nx: -_, nz: A, L: b };
      },
      f = (Q, it, O) => [Q.x + Q.dx * it + Q.nx * O, Q.z + Q.dz * it + Q.nz * O],
      c = (Q) => Math.atan2(-Q.dz, Q.dx),
      p = (Q, it) => Math.min(...Bo.map(([O, I]) => Math.hypot(Q - O, it - I))),
      x = (Q, it) => Math.hypot(Q - Ut[0], it - Ut[1]),
      u = (Q, it, O, I = 0.3) => {
        for (const $ of G) if (Math.hypot(Q - $.x, it - $.z) < $.r + O + I) return !1;
        return !0;
      },
      F = (Q, it) => {
        const O = Q + r() * (it - Q);
        return new jt(O, O, O * (0.97 + r() * 0.06)).getHex();
      },
      N = [],
      g = new D0(0.3, 0),
      M = 14,
      E = _e.length ? ys(M, fo) : null;
    for (const Q of _e) {
      const it = { x: Q.x, z: Q.z, dx: Q.dx, dz: Q.dz, nx: -Q.dz, nz: Q.dx },
        O = xt([Q.x, 0, Q.z], [0, c(it), 0]),
        I = 8.6,
        $ = 3.3;
      ks({ B: o, vc: l.vc, deck: E, par: O, R: r, n: M, length: I, width: $, matBetween: Ot });
      for (const Z of [-1, 1]) {
        for (const h of [-I / 2 + 0.35, 0, I / 2 - 0.35]) {
          const [b, A] = f(it, h, Z * $);
          uo(b, A, 0.2) && P(b, A, 0.2);
        }
        for (const h of [-1, 1]) {
          const [b, A] = f(it, h * (I / 2 + 0.35), Z * ($ + 0.15));
          uo(b, A, 0.45) && P(b, A, 0.45);
        }
      }
      (T(Q.x, Q.z, 3.2, 0.5), J(Q.x, Q.z, I / 2 + 1.2), N.push([Q.x, Q.z, 7]));
    }
    const K = [];
    for (const [Q, it, O] of K) {
      const I = wo.find((h) => h.id === Q);
      if (!I || it >= I.pts.length - 1) continue;
      const $ = n(I.pts, it, O),
        Z = {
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
      for (const h of [-1, 1])
        for (const [b, A, _, B] of Z[h]) {
          const et = 0.92 * A,
            [ht, H] = f($, b, h * (Po + et + 0.15 + B));
          !uo(ht, H, et) ||
            ro(ht, H) < so + et ||
            (fe.push({
              p: [ht, A * _ * 0.32, H],
              r: [r() * 0.3, r() * 6, r() * 0.3],
              s: [A * (1 + r() * 0.15), A * _, A * (1 + r() * 0.15)],
              c: F(0.86, 1.02),
            }),
            B === 0 && b < -2 && !Fe(ht, H, 1) && Ta.marker(Q, ht, H, 0.73 * A * _, h > 0 ? 0.83 : 1.06),
            P(ht, H, et));
        }
      for (let h = 0; h < 6; h++) {
        const b = h % 2 ? 1 : -1,
          [A, _] = f($, (r() - 0.5) * 9, b * (3 + r() * 0.5));
        _o(A, _) < 2.95 ||
          o.add(g, l.vc, {
            pos: [A, 0.08, _],
            rot: [r(), r() * 6, 0],
            scale: [1 + r() * 0.6, 0.6, 1 + r() * 0.4],
            color: X.stoneDark,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
      }
      N.push([$.x, $.z, 8]);
    }
    for (const [Q, it] of Zo) for (const [O, I] of [Q, it]) N.push([O, I, 6]);
    const Y = (Q, it, O = 0) =>
        N.some(([I, $, Z]) => Math.hypot(Q - I, it - $) < Z + O) ||
        Co(Q, it, 2 + O) ||
        Se(Q, it) < 3 + O ||
        (Xt && Le(Q, it) < 2.9 + O),
      kt = [...wo, ...Ge];
    for (const Q of kt)
      for (let it = 1; it < Q.pts.length - 1; it += 2) {
        const O = Xn(Q.pts, it);
        if (!O) continue;
        const I = Q.pts[it][0] + O[0] * 4.4,
          $ = Q.pts[it][1] + O[1] * 4.4;
        p(I, $) < 9 ||
          x(I, $) < 10 ||
          ro(I, $) < so + 2.5 ||
          Y(I, $, 2) ||
          !u(I, $, 2.2) ||
          tt(I, $, O[0], O[1], 4.4);
      }
    let Et = 1;
    for (const Q of kt)
      for (let it = 0; it < Q.pts.length - 1; it++) {
        const O = n(Q.pts, it, 0.5);
        if (O.L < 11) continue;
        Et = -Et;
        const [I, $] = f(O, 0, Et * 3.7);
        if (p(I, $) < 9 || x(I, $) < 11 || ro(I, $) < so + 2 || Y(I, $) || !u(I, $, 1.8)) continue;
        for (let b = 0; b < 6; b++) {
          const A = -1.5 + b * 0.6,
            [_, B] = f(O, A, Et * (3.7 + (r() - 0.5) * 0.1));
          if (_o(_, B) < 3.2) continue;
          const et = 1.2 + r() * 0.5 - (b === 5 ? 0.4 : 0),
            ht = xt([_, 0, B], [Et * 0.12, c(O), (r() - 0.5) * 0.1, 'YXZ']);
          (o.add(vt(0.12, 0.14, 5), l.vc, {
            parent: ht,
            pos: [0, et / 2, 0],
            scale: [1, et, 1],
            color: r() < 0.5 ? 7228980 : 5980464,
          }),
            o.add(new Gt(0.13, 0.3, 5), l.vc, {
              parent: ht,
              pos: [0, et + 0.14, 0],
              color: 8018492,
              outline: !1,
              min: 'mid',
            }));
        }
        const Z = f(O, -1.5, Et * 3.7),
          h = f(O, 1.5, Et * 3.7);
        o.add(vt(0.05, 0.05, 4), l.vc, {
          matrix: Ot([Z[0], 0.85, Z[1]], [h[0], 0.85, h[1]]),
          color: 7035458,
          outline: !1,
          cast: !1,
          min: 'mid',
        });
        for (const b of [-1.2, 0, 1.2]) {
          const [A, _] = f(O, b, Et * 3.7);
          uo(A, _, 0.3) && P(A, _, 0.3);
        }
        (J(I, $, 2), T(I, $, 1.6, 1.5));
      }
    for (const Q of kt) {
      let it = 1,
        O = 3 + r() * 3;
      for (const I of re(Q.pts, 0.75)) {
        if (I.s < O) continue;
        const $ = 3 + Math.floor(r() * 3);
        ((it = -it), (O = I.s + $ * 0.75 + 4 + r() * 4));
        for (let Z = 0; Z < $; Z++) {
          const h = I.x + I.dx * Z * 0.75,
            b = I.z + I.dz * Z * 0.75,
            A = it * (3 + r() * 0.15),
            _ = h - I.dz * A,
            B = b + I.dx * A;
          _o(_, B) < 2.95 ||
            p(_, B) < 7 ||
            x(_, B) < 8.5 ||
            ro(_, B) < so + 1.2 ||
            Y(_, B, -2) ||
            !u(_, B, 0.3, 0) ||
            o.add(g, l.vc, {
              pos: [_, 0.07, B],
              rot: [0, r() * 6, 0],
              scale: [0.95 + r() * 0.3, 0.5, 0.75],
              color: r() < 0.3 ? X.stoneLight : X.stone,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
        }
      }
    }
  }
  yield;
  const Ie = [];
  {
    const n = (g, M, E) => {
        g.fillStyle = '#e4ded0';
        for (const K of [-1, 1])
          (g.beginPath(),
            g.moveTo(M + K * 22, E - 18),
            g.quadraticCurveTo(M + K * 58, E - 30, M + K * 50, E - 74),
            g.quadraticCurveTo(M + K * 44, E - 40, M + K * 14, E - 30),
            g.closePath(),
            g.fill());
        (g.beginPath(),
          g.ellipse(M, E - 6, 30, 30, 0, 0, Math.PI * 2),
          g.fill(),
          g.fillRect(M - 17, E + 14, 34, 22),
          (g.fillStyle = '#1a0d0c'));
        for (const K of [-1, 1])
          (g.beginPath(), g.ellipse(M + K * 12, E - 4, 8, 10, 0, 0, Math.PI * 2), g.fill());
        (g.beginPath(), g.moveTo(M - 4, E + 12), g.lineTo(M + 4, E + 12), g.lineTo(M, E + 4), g.fill());
        for (let K = -2; K <= 2; K++) g.fillRect(M + K * 7 - 1, E + 22, 2, 14);
        ((g.strokeStyle = '#e4ded0'),
          (g.lineWidth = 8),
          (g.lineCap = 'round'),
          g.beginPath(),
          g.moveTo(M - 44, E + 66),
          g.lineTo(M + 44, E + 112),
          g.moveTo(M + 44, E + 66),
          g.lineTo(M - 44, E + 112),
          g.stroke());
      },
      f = (g, M) => {
        const E = ne(M, '#140b0a', '#e4ded0', '', !0, g),
          K = E.image,
          Y = K.getContext('2d'),
          tt = go(5150);
        Y.globalCompositeOperation = 'destination-out';
        for (let kt = 0; kt < 9; kt++)
          (Y.beginPath(),
            Y.ellipse(10 + tt() * 90, 40 + tt() * 260, 3 + tt() * 7, 4 + tt() * 12, tt() * 3, 0, 6.283),
            Y.fill());
        (Y.beginPath(), Y.moveTo(0, 320));
        for (let kt = 0; kt <= 128; kt += 8) Y.lineTo(kt, 286 + tt() * 34);
        return (
          Y.lineTo(128, 320),
          Y.closePath(),
          Y.fill(),
          (Y.globalCompositeOperation = 'source-over'),
          (E.needsUpdate = !0),
          E
        );
      },
      c = (() => {
        const g = eo(256, 256),
          M = g.getContext('2d');
        (M.translate(128, 128),
          (M.strokeStyle = '#ffffff'),
          (M.fillStyle = '#ffffff'),
          (M.lineCap = 'round'),
          (M.lineWidth = 7),
          M.beginPath(),
          M.arc(0, 0, 118, 0, 6.283),
          M.stroke(),
          (M.lineWidth = 3),
          M.beginPath(),
          M.arc(0, 0, 100, 0, 6.283),
          M.stroke(),
          (M.lineWidth = 4),
          M.beginPath(),
          M.arc(0, 0, 50, 0, 6.283),
          M.stroke());
        for (let K = 0; K < 12; K++) {
          const Y = (K / 12) * 6.283;
          (M.save(),
            M.rotate(Y),
            M.translate(0, -109),
            (M.lineWidth = 3),
            M.beginPath(),
            M.moveTo(-5, -6),
            M.lineTo(0, 6),
            M.lineTo(5, -6),
            M.moveTo(0, 6),
            M.lineTo(0, -7),
            M.stroke(),
            M.restore());
        }
        M.lineWidth = 5;
        for (let K = 0; K < 5; K++) {
          const Y = (K / 5) * 6.283 - Math.PI / 2,
            tt = ((K + 2) / 5) * 6.283 - Math.PI / 2;
          (M.beginPath(),
            M.moveTo(Math.cos(Y) * 98, Math.sin(Y) * 98),
            M.lineTo(Math.cos(tt) * 98, Math.sin(tt) * 98),
            M.stroke());
        }
        return oo(g, !1);
      })(),
      p = {
        east: { tex: () => f(n, '#5e1714'), seed: 1.3 },
        west: { tex: () => f(Dr, '#2a1414'), seed: 4.1 },
        south: { tex: () => f(n, '#4a1210'), seed: 2.7 },
      },
      x = (g, M, E) => {
        const K = Math.atan2(E.pts[1][1] - M, E.pts[1][0] - g),
          Y = G.filter((Et) => Math.hypot(Et.x - g, Et.z - M) < 1.5),
          tt = [],
          kt = (Et, Q, it, O, I = 2.4, $ = !1) => {
            for (const Z of $ ? [Q, Q - 0.9, Q + 1.1, Q + 3, Q + 5] : [Q, Q - 0.9, Q + 1.1])
              for (let h = 0; h <= ($ ? 60 : 30); h++) {
                const b = K + ((Et + (h % 2 ? 1 : -1) * Math.ceil(h / 2) * 6) * Math.PI) / 180,
                  A = g + Math.cos(b) * Z,
                  _ = M + Math.sin(b) * Z;
                if (
                  !(_o(A, _) < O || ro(A, _) < so + 1) &&
                  !(Xt && Le(A, _) < it + 1.15) &&
                  !(
                    $ &&
                    (Fe(A, _, 1.2) || ke.some((B) => q0(B, A, _) > 0.5 && Math.hypot(A - B.x, _ - B.z) < 19))
                  ) &&
                  !G.some((B) => !Y.includes(B) && Math.hypot(A - B.x, _ - B.z) < B.r + it + 0.3) &&
                  !tt.some(([B, et, ht]) => Math.hypot(A - B, _ - et) < (ht === I ? I : 2.4))
                )
                  return (tt.push([A, _, I]), [A, _]);
              }
            return null;
          };
        return {
          banners: [kt(150, 7.4, 0.5, 3.6, 6, !0), kt(-150, 7.4, 0.5, 3.6, 6, !0)].filter(Boolean),
          totems: [kt(140, 3.3, 0.4, 2.2), kt(-140, 3.3, 0.4, 2.2)].filter(Boolean),
          torches: [kt(80, 5, 0.3, 2.8), kt(-80, 5, 0.3, 2.8), kt(180, 4.6, 0.3, 2.8)].filter(Boolean),
        };
      },
      u = mo([
        { g: new At(0.3, 10, 8), m: xt([0, 0, 0], null, [1, 0.9, 1.05]), c: X.ivory },
        { g: new zo(0.34, 0.2, 0.3), m: xt([0, -0.22, 0.08]), c: X.ivory },
        { g: new At(0.075, 6, 4), m: xt([-0.11, 0, 0.26]), c: X.black },
        { g: new At(0.075, 6, 4), m: xt([0.11, 0, 0.26]), c: X.black },
        { g: new bo(0.36, 0.07, 5, 10, Math.PI * 0.75), m: xt([-0.5, 0.12, 0], [0, 0, 0.2]), c: 13616038 },
        {
          g: new bo(0.36, 0.07, 5, 10, Math.PI * 0.75),
          m: xt([0.5, 0.12, 0], [0, Math.PI, 0.2]),
          c: 13616038,
        },
      ]);
    let F = null;
    const N = () =>
      (F ??= mo([
        { g: new At(0.3, 6, 4), m: xt([0, 0, 0], null, [1, 0.9, 1.05]), c: X.ivory },
        { g: new zo(0.34, 0.2, 0.3), m: xt([0, -0.22, 0.08]), c: X.ivory },
        { g: new zo(0.1, 0.1, 0.06), m: xt([-0.11, 0, 0.27]), c: X.black },
        { g: new zo(0.1, 0.1, 0.06), m: xt([0.11, 0, 0.27]), c: X.black },
        { g: new bo(0.36, 0.07, 3, 5, Math.PI * 0.75), m: xt([-0.5, 0.12, 0], [0, 0, 0.2]), c: 13616038 },
        {
          g: new bo(0.36, 0.07, 3, 5, Math.PI * 0.75),
          m: xt([0.5, 0.12, 0], [0, Math.PI, 0.2]),
          c: 13616038,
        },
      ]));
    wo.forEach((g, M) => {
      const [E, K] = g.pts[0];
      J(E + 4.5, K + 4.5, 3.2);
      const Y = { ...(p[g.id] || p.south), ...x(E, K, g) },
        tt = Y.tex(),
        kt = Kt(16777215, { map: tt, side: Tn, alphaTest: 0.5, emissive: 0 }),
        Et = new ce();
      ((Et.name = 'spawn-' + g.id),
        s.add(Et),
        Y.banners.forEach(([h, b], A) => {
          const _ = Math.atan2(K - b, E - h),
            B = Ee.right(E - h, K - b) > 0 ? 1 : -1;
          o.add(vt(0.12, 0.15, 6), l.vc, { pos: [h, 3.7, b], scale: [1, 7.4, 1], color: 3023388 });
          const et = B * Ee.downZ,
            ht = -B * Ee.downX;
          (o.add(vt(0.05, 0.05, 5), l.vc, {
            matrix: Ot([h, 6.9, b], [h + et * 1.9, 6.9, b + ht * 1.9]),
            color: 3023388,
          }),
            o.add(u, l.vc, { pos: [h, 7.65, b], rot: [0, -_ + Math.PI / 2, 0], scale: 0.9, lo: N }));
          const H = Pe(tt, 1.85, 4.3, 1, [h, 6.85, b], Y.seed + A * 2.2, kt);
          ((H.rotation.y = -Math.atan2(ht, et)),
            uo(h, b, 0.3) && h > ao.minX - 1 && h < ao.maxX + 1 && b > ao.minZ - 1 && b < ao.maxZ + 1
              ? P(h, b, 0.3)
              : J(h, b, 0.6));
        }),
        Y.totems.forEach(([h, b]) => {
          const A = Math.atan2(K - b, E - h),
            _ = Math.min(1, (Ye(h, b, 0.5) - 0.25) / 2.9);
          (o.add(vt(0.09, 0.12, 6), l.vc, { pos: [h, 1.35 * _, b], scale: [1, 2.7 * _, 1], color: 3811872 }),
            o.add(Wt(1.1, 0.1, 0.1), l.vc, {
              pos: [h, 2.1 * _, b],
              rot: [0, -A + Math.PI / 2, 0.15],
              color: 3811872,
            }),
            o.add(u, l.vc, { pos: [h, 2.85 * _, b], rot: [0.15, -A + Math.PI / 2, 0], lo: N }));
          for (const B of [-1, 1])
            o.add(Wt(0.14, 0.9 * _, 0.03), l.vc, {
              pos: [
                h + Math.cos(A + Math.PI / 2) * B * 0.5,
                1.6 * _,
                b + Math.sin(A + Math.PI / 2) * B * 0.5,
              ],
              rot: [0, -A, 0.1 * B],
              color: B > 0 ? 8003096 : 2759190,
              outline: !1,
              cast: !1,
            });
          (o.add(vt(0.25, 0.32, 7), l.vc, { pos: [h, 0.1, b], scale: [1, 0.2, 1], color: 4867136 }),
            J(h, b, 0.8));
        }));
      const Q = Y.torches.map(
          ([h, b]) => (
            o.add(vt(0.07, 0.09, 5), l.vc, { pos: [h, 1.05, b], scale: [1, 2.1, 1], color: 3811872 }),
            o.add(new Lt(0.26, 0.14, 0.32, 8, 1, !0), l.vc, { pos: [h, 2.2, b], color: X.iron, outline: vo }),
            o.add(new Wo(0.24, 8), Bt, {
              pos: [h, 2.32, b],
              rot: [-Math.PI / 2, 0, 0],
              outline: !1,
              cast: !1,
            }),
            J(h, b, 0.5),
            [h, 2.28, b]
          ),
        ),
        it = Q.map(() => r() * 10),
        O = () => Z.a;
      Q.forEach((h, b) =>
        [
          [1, 0],
          [0.72, 1],
          [0.42, 2],
        ].forEach(([A, _]) => Te(_, h[0], h[1], h[2], 0.5 * A, it[b], 0.9, null, O)),
      );
      const I = new xe({
          map: c,
          color: 0,
          transparent: !0,
          blending: Cn,
          depthWrite: !1,
          polygonOffset: !0,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
        $ = new Fo(new ae(6.4, 6.4), I);
      (($.rotation.x = -Math.PI / 2),
        $.position.set(E, 0.04, K),
        ($.visible = !1),
        Et.add($),
        J(E, K, p0 + 0.8));
      const Z = {
        x: E,
        z: K,
        lane: g.id,
        on: !1,
        incoming: !1,
        a: 0,
        dirty: !0,
        update(h, b) {
          const A = Z.on ? 1 : 0;
          Z.a !== A && ((Z.a += Math.sign(A - Z.a) * Math.min(Math.abs(A - Z.a), h * 2.5)), (Z.dirty = !0));
          const _ = Z.a,
            B = 0.78 + 0.22 * Math.sin(b * 5.2 + M);
          if (Z.dirty || _ > 0) {
            const et = _ * B;
            (kt.emissive.setRGB(2.4 * et, 0.1 * et, 0.04 * et),
              I.color.setRGB(2.6 * et, 0.22 * et, 0.1 * et),
              ($.visible = _ > 0.01),
              ($.rotation.z = b * 0.25),
              (Z.dirty = !1));
          }
        },
      };
      Ie.push(Z);
    });
  }
  yield;
  let k0 = null;
  ((k0 = Ss({
    standard: i == null ? void 0 : i.standard,
    root: s,
    R: r,
    detail: m,
    B: o,
    M: l,
    C: X,
    toon: Kt,
    onDetail: S,
    blob: T,
    solid: P,
    reserve: J,
    makeBanner: Pe,
    bannerTex: ne,
    textBoard: N0,
    glowWarm: Bt,
    mat4: xt,
    matBetween: Ot,
    mergeGeos: mo,
    boxGeo: Wt,
    roofGeo: t0,
    cylY: vt,
    canvasTex: oo,
    makeCanvas: eo,
    fire: wa,
    fires: Ze,
    ridgeTent: Ma,
    roundTent: ba,
    teaStall: va,
    barrel: ya,
    crate: ka,
    cart: Pa,
    sandbags: za,
    chevaux: Sa,
    laneOK: uo,
    SHOPS: Be,
    HERO_SPAWN: Io,
    NPC: ye,
    ISLE: Yt,
    BRIDGE_ENDS: Zo,
    WATER: js,
    occupied: G,
    circles: z,
    outlineThin: vo,
    outlineMed: Ft,
  })),
    yield,
    zs({
      birches: i == null ? void 0 : i.birches,
      THREE: I0,
      root: s,
      R: r,
      rng: go,
      detail: m,
      B: o,
      M: l,
      T: Mt,
      C: X,
      toon: Kt,
      part: $n,
      instanced: U0,
      variant: D,
      lowSwap: v,
      onDetail: S,
      blob: T,
      solid: P,
      solidBox: nt,
      reserve: J,
      flick: ut,
      banners: yt,
      makeBanner: Pe,
      bannerTex: ne,
      textBoard: N0,
      addFlame: Te,
      smallFire: Ue,
      mat4: xt,
      matBetween: Ot,
      mergeGeos: mo,
      boxGeo: Wt,
      roofGeo: t0,
      rockGeo: na,
      pineGeo: _r,
      canvasTex: oo,
      makeCanvas: eo,
      iceTex: Lr,
      laneOK: uo,
      laneDist: _o,
      inClearZone: me,
      tallCap: Ye,
      segDist: No,
      LANES: wo,
      GATES: no,
      CAMPS: se,
      COURT: Ut,
      SPAWN_PTS: Bo,
      LAKE: Vt,
      ISLE: Yt,
      BOUNDS: ao,
      WALL_Z: er,
      occupied: G,
      circles: z,
      boxes: C,
      glowWarm: Bt,
      simplifyGeo: s0,
      cylY: vt,
      roadDist: Lo,
      tieredGeos: U,
    }));
  function Xe(n, f, c, p) {
    if (
      Lo(n, f) < p ||
      (Xt && Le(n, f) < 1.66 + c) ||
      !uo(n, f, c + 0.6) ||
      Math.hypot(n - to.x, f - to.z) < to.r + 1 + c ||
      Math.hypot(n - Qt.x, f - Qt.z) < Qt.r + 1.5 + c ||
      Co(n, f, c + 0.8) ||
      Se(n, f) < c + 1.5 ||
      Wn(n, f, c + 1) ||
      ro(n, f) < so + c + 0.4
    )
      return !1;
    for (const [x, u] of Zn) if (Math.hypot(n - x, f - u) < 4 + c + 0.2) return !1;
    for (const [x, u] of jn) if (Math.hypot(n - x, f - u) < 3 + c) return !1;
    for (const x of G) if (Math.hypot(n - x.x, f - x.z) < x.r + c + 0.6) return !1;
    for (const x of C)
      if (Math.hypot(n - i0(n, x.minX, x.maxX), f - i0(f, x.minZ, x.maxZ)) < c + 0.8) return !1;
    return !0;
  }
  const je = (n, f) => n > ao.minX - 1 && n < ao.maxX + 1 && f > ao.minZ - 1 && f < ao.maxZ + 1;
  (yield, Xt && (d = go(3051395533)));
  const Ro = [],
    de = [],
    Ko = [],
    He = (n, f, c, p, x) => {
      const u = { p: [n, 0, f], r: [0, r() * Math.PI * 2, 0], s: p, c: x };
      Fe(n, f, 1.7 * p) ||
        pn(n, f, p) ||
        hn(n, f, p) ||
        ((c === 0 ? Ro : c === 1 ? de : Ko).push(u), je(n, f) ? P(n, f, 0.6 * Math.max(1, p)) : J(n, f, 1.2));
    };
  function hn(n, f, c) {
    return [{ x: Ut[0], z: Ut[1], r: lr }, Io].some((p) => {
      const x = n - p.x,
        u = f - p.z,
        F = (x + u) * Math.SQRT1_2,
        N = (x - u) * Math.SQRT1_2;
      return F > -p.r && F < p.r + 6.6 * c && Math.abs(N) < p.r + 1.7 * c;
    });
  }
  function pn(n, f, c) {
    return se.some((p) => {
      const x = n - p.x,
        u = f - p.z,
        F = Math.hypot(x, u);
      return F < p.r + 5 + 1.7 * c && (x + u) / (Math.SQRT2 * (F || 1)) > 0.35;
    });
  }
  const Qo = (n, f) => {
    const c = n + r() * (f - n);
    return new jt(c, c, c * (0.97 + r() * 0.06));
  };
  for (let n = -55; n <= -13; n += 2.9)
    for (let f = 1; f <= 44; f += 2.9) {
      const c = n + (r() - 0.5) * 2.2,
        p = f + (r() - 0.5) * 2.2;
      Xe(c, p, 0.7, 5) && (r() < 0.12 || He(c, p, r() < 0.9 ? 0 : 2, 0.9 + r() * 0.45, Qo(0.82, 1)));
    }
  {
    let n = 0,
      f = 0;
    for (; n < 26 && f++ < 4e3;) {
      const c = -54 + r() * 108,
        p = -33 + r() * 87;
      if ((c < -13 && p > 0 && p < 45) || !Xe(c, p, 0.7, 5)) continue;
      let x = !1;
      for (const N of [...Ro, ...de, ...Ko])
        if (Math.hypot(N.p[0] - c, N.p[2] - p) < 6) {
          x = !0;
          break;
        }
      if (x) continue;
      const u = r(),
        F = u < 0.6 ? 0 : u < 0.85 ? 1 : 2;
      (He(c, p, F, 0.85 + r() * 0.4, F === 1 ? Qo(0.85, 1.05) : Qo(0.82, 1)), n++);
    }
  }
  Xt &&
    Ps((n, f, c, p) => {
      Math.abs(n) > 78.75 ||
        f < -31 ||
        f > 91 ||
        Math.hypot(n, f + 6) < 8.65 ||
        hn(n, f, p) ||
        pn(n, f, p) ||
        Fe(n, f, 1.7 * p) ||
        (Xe(n, f, Math.max(0.92, 0.83 * p), 3.36 + 0.66 * p) && He(n, f, c, p, Qo(0.84, 1.02)));
    }, tn.groves);
  const un = Xt ? 103 : 82,
    mn = Xt ? 4.1 : 3.3;
  for (let n = -un; n <= un; n += mn)
    for (let f = -30; f <= (Xt ? 110 : 84); f += mn) {
      const c = n + (r() - 0.5) * 2.6,
        p = f + (r() - 0.5) * 2.6,
        x = Math.abs(c);
      if (
        !(Xt ? x >= 83 || p >= 96 : (c < 0 ? x >= 58 : x >= 60) || p >= 60) ||
        p < -24 ||
        Lo(c, p) < 4 ||
        r() < 0.12
      )
        continue;
      const F = r(),
        N = F < 0.82 ? 0 : F < 0.94 ? 1 : 2;
      He(c, p, N, 1 + r() * 0.55, Qo(0.78, 1));
    }
  yield;
  const he = (lo == null ? void 0 : lo.emitters) ?? [];
  if (ze)
    for (let n = 0; n < Ro.length; n += 6) {
      const {
        p: [f, , c],
        s: p,
      } = Ro[n];
      je(f, c) && he.push({ x: f, y: 3.7 * p, z: c, kind: 'bough' });
    }
  const xn = [];
  {
    const n = go(6151),
      f = new Set(G.filter((O) => d0.some((I) => O.x === I.x && O.z === I.z))),
      c = new Set(z.map((O) => `${O.x},${O.z},${O.r}`)),
      p = (O, I, $, Z = !1, h = !1) =>
        uo(O, I, $, 0.1) &&
        !me(O, I, $ + 0.05) &&
        (Z || ro(O, I) > so + $ + 0.2) &&
        (!Xt || Le(O, I) > $ + 1.15) &&
        !G.some(
          (b) =>
            !f.has(b) &&
            !(h && b.r >= 5 && !c.has(`${b.x},${b.z},${b.r}`)) &&
            Math.hypot(O - b.x, I - b.z) < b.r + $ + 0.15,
        ) &&
        !C.some((b) => u0(O, I, b) < $ + 0.3) &&
        O > ao.minX - 4 &&
        O < ao.maxX + 4 &&
        I > ao.minZ &&
        I < ao.maxZ + 4,
      x = (O, I, $, Z, h = 60, b = !1) => {
        for (const A of [$, $ + 0.6, $ + 1.2])
          for (let _ = 0; _ <= h / 5; _++)
            for (const B of _ ? [1, -1] : [1]) {
              const et = ((I + B * _ * 5) * Math.PI) / 180,
                ht = O.x + Math.cos(et) * A,
                H = O.z + Math.sin(et) * A;
              if (p(ht, H, Z, b)) return [ht, H, et];
            }
        return null;
      },
      u = (O, I, $) => new zo(O, I, $),
      F = (O, I, $) => ({
        par: xt([O, 0, I], [0, $, 0]),
        w: (Z, h) => [O + Z * Math.cos($) + h * Math.sin($), I - Z * Math.sin($) + h * Math.cos($)],
      }),
      N = {
        herb: ['藥鋪', '#24452e', '#d8b866', '#f0dca0'],
        book: ['書坊', '#1f2e58', '#d8ae4a', '#ecc764'],
        arms: ['兵器', '#2a1c18', '#c0392b', '#e8d5a8'],
      },
      g = (() => {
        const O = eo(256, 288),
          I = O.getContext('2d');
        return (
          Object.values(N).forEach(([$, Z, h, b], A) => {
            const _ = A * 96;
            ((I.fillStyle = Z),
              I.fillRect(0, _, 256, 96),
              (I.strokeStyle = h),
              (I.lineWidth = 8),
              I.strokeRect(4, _ + 4, 248, 88),
              (I.strokeStyle = h),
              (I.globalAlpha = 0.5),
              (I.lineWidth = 2),
              I.strokeRect(14, _ + 14, 228, 68),
              (I.globalAlpha = 1),
              (I.fillStyle = b),
              (I.font = `bold 60px ${w0}`),
              (I.textAlign = 'center'),
              (I.textBaseline = 'middle'),
              I.fillText($, 128, _ + 51));
          }),
          oo(O, !1)
        );
      })(),
      M = Kt(16777215, { map: g }),
      E = (O, I, $) => {
        const Z = Object.keys(N).indexOf(O),
          h = new ae(I, $),
          b = h.attributes.uv;
        for (let A = 0; A < b.count; A++) b.setY(A, 1 - (Z + 1 - b.getY(A)) / 3);
        return h;
      },
      K = (O, I, $, Z, h, b, A = 1.5, _ = 0.56) => {
        const B = xt([$, Z, h], [0, b, 0]).premultiply(O);
        (o.add(u(A + 0.14, _ + 0.14, 0.08), l.vc, {
          parent: B,
          color: N[I][2] === '#c0392b' ? 7216664 : X.goldDark,
          olLo: Ft,
        }),
          o.add(E(I, A, _), M, { parent: B, pos: [0, 0, 0.045], outline: !1, cast: !1, chunk: '0,0' }));
      },
      Y = (O, I, $, Z, h, b, A, _, B, et = X.woodDark, ht = null, H = null) => {
        (o.add(vt(0.1, 0.13, 6), l.vc, { pos: [O, $ / 2, I], scale: [1, $, 1], color: et }),
          o.add(vt(0.22, 0.28, 7), l.vc, {
            pos: [O, 0.12, I],
            scale: [1, 0.24, 1],
            color: X.stoneDark,
            min: 'mid',
          }));
        const mt = Math.hypot(Z, h) || 1,
          lt = Z / mt,
          St = h / mt;
        (o.add(vt(0.045, 0.045, 5), l.vc, {
          matrix: Ot([O, $ - 0.35, I], [O + lt * (A + 0.25), $ - 0.35, I + St * (A + 0.25)]),
          color: et,
        }),
          ht ? ht(O, $, I) : o.add(new Gt(0.15, 0.5, 6), l.vc, { pos: [O, $ + 0.22, I], color: X.gold }));
        const wt = Ee.down(-St, lt) > 0,
          Ct = Pe(b(wt), A, _, wt ? 1 : -1, [O + lt * 0.12, $ - 0.4, I + St * 0.12], B);
        Ct.rotation.y = wt ? -Math.atan2(St, lt) : -Math.atan2(-St, -lt);
        const [_t, st] = H ?? [O, I];
        (P(_t, st, 0.22), T(_t, st, 0.4, $));
      },
      tt = (O, I, $, Z, h, b, A = X.woodDark) => {
        (o.add(new At(0.34, 10, 7), l.vc, {
          parent: O,
          pos: [I, $ + 0.32 * h, Z],
          scale: [h, h * 1.08, h],
          color: b,
        }),
          o.add(new Lt(0.17 * h, 0.21 * h, 0.12 * h, 8), l.vc, {
            parent: O,
            pos: [I, $ + 0.66 * h, Z],
            color: A,
            min: 'mid',
          }));
      },
      kt = (O, I, $, Z, h, b = 14263361) => {
        (o.add(new At(0.2, 9, 7), l.vc, { parent: O, pos: [I, $ + 0.2 * h, Z], scale: h, color: b }),
          o.add(new At(0.13, 8, 6), l.vc, { parent: O, pos: [I, $ + 0.47 * h, Z], scale: h, color: b }),
          o.add(vt(0.03, 0.03, 4), l.vc, {
            parent: O,
            pos: [I, $ + 0.63 * h, Z],
            scale: [h, 0.12 * h, h],
            color: 7031338,
            outline: !1,
            cast: !1,
            min: 'mid',
          }));
      };
    for (const O of Be) {
      const [I, $] = h0(O),
        Z = Math.atan2(I, $);
      if ((xn.push({ ...O, f: +Z.toFixed(4) }), O.id === 'herb')) {
        const { par: h, w: b } = F(O.x, O.z, Z),
          A = 4160846,
          _ = 6266467,
          B = 7228980;
        for (const [st, zt, Nt] of [
          [-2.1, -1, 2.55],
          [2.1, -1, 2.55],
          [-2.1, -3.05, 3.15],
          [2.1, -3.05, 3.15],
        ])
          (o.add(vt(0.09, 0.11, 6), l.vc, {
            parent: h,
            pos: [st, Nt / 2, zt],
            scale: [1, Nt, 1],
            color: X.woodDark,
          }),
            P(...b(st, zt), 0.18));
        if (lo) lo.herbs(h);
        else {
          const st = Math.atan2(0.6, 2.05);
          o.add(u(4.9, 0.07, 2.5), l.vc, {
            parent: h,
            pos: [0, 2.9, -2.02],
            rot: [st, 0, 0],
            color: A,
            olLo: Ft,
          });
          for (let zt = 0; zt < 4; zt++)
            o.add(u(0.5, 0.02, 2.5), l.vc, {
              parent: h,
              pos: [-1.8 + zt * 1.2, 2.94, -2.02],
              rot: [st, 0, 0],
              color: _,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
          (o.add(u(4.9, 0.36, 0.05), l.vc, { parent: h, pos: [0, 2.48, -0.8], color: A }),
            o.add(u(4.9, 0.06, 0.07), l.vc, {
              parent: h,
              pos: [0, 2.32, -0.79],
              color: 14206346,
              outline: !1,
              cast: !1,
            }));
          for (let zt = 0; zt < 9; zt++)
            o.add(new Gt(0.05, 0.22, 4), l.vc, {
              parent: h,
              pos: [-2.2 + zt * 0.55, 2.18, -0.78],
              rot: [Math.PI, 0, 0],
              color: 14206346,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
        }
        (o.add(u(4.9, 0.12, 0.12), l.vc, { parent: h, pos: [0, 2.6, -1], color: X.woodDark }),
          o.add(u(4.3, 2.75, 0.1), l.vc, { parent: h, pos: [0, 1.38, -3.12], color: B }),
          o.add(u(2.1, 1.5, 0.5), l.vc, { parent: h, pos: [-1, 0.75, -2.82], color: 8016948, olLo: Ft }));
        for (let st = 0; st < 4; st++)
          for (let zt = 0; zt < 3; zt++)
            (o.add(u(0.44, 0.38, 0.03), l.vc, {
              parent: h,
              pos: [-1.73 + st * 0.49, 0.32 + zt * 0.44, -2.56],
              color: (st + zt) % 2 ? 10187081 : 10845264,
              outline: !1,
              cast: !1,
            }),
              o.add(new At(0.035, 5, 4), l.vc, {
                parent: h,
                pos: [-1.73 + st * 0.49, 0.32 + zt * 0.44, -2.53],
                color: X.gold,
                outline: !1,
                cast: !1,
                min: 'mid',
              }));
        for (const st of [1.75, 2.35])
          o.add(u(4, 0.07, 0.38), l.vc, { parent: h, pos: [0, st, -2.95], color: X.wood });
        o.add(u(1.8, 0.07, 0.38), l.vc, { parent: h, pos: [1.05, 1.1, -2.95], color: X.wood });
        const et = [8367770, 9065014, 14274740, 6262656, 8079922];
        for (const [st, zt] of [
          [1.79, 7],
          [2.39, 7],
        ])
          for (let Nt = 0; Nt < zt; Nt++) {
            const Zt = -1.75 + Nt * 0.58;
            (Nt + zt + Math.round(st * 10)) % 3 === 0
              ? kt(h, Zt, st, -2.92, 0.62)
              : o.add(new Lt(0.12, 0.14, 0.32, 8), l.vc, {
                  parent: h,
                  pos: [Zt, st + 0.16, -2.92],
                  color: et[(Nt * 3 + zt) % et.length],
                });
          }
        for (let st = 0; st < 3; st++)
          o.add(new Lt(0.13, 0.15, 0.36, 8), l.vc, {
            parent: h,
            pos: [0.5 + st * 0.5, 1.32, -2.92],
            color: et[(st + 2) % 5],
          });
        (o.add(u(3.4, 0.9, 0.68), l.vc, { parent: h, pos: [0, 0.45, -1.55], color: 8016948, olLo: Ft }),
          o.add(u(3.6, 0.08, 0.82), l.vc, { parent: h, pos: [0, 0.94, -1.55], color: X.woodLight }),
          o.add(u(3, 0.52, 0.03), l.vc, { parent: h, pos: [0, 0.6, -1.2], color: A, outline: !1, cast: !1 }),
          o.add(u(3, 0.05, 0.035), l.vc, {
            parent: h,
            pos: [0, 0.34, -1.19],
            color: 14206346,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
          o.add(new Lt(0.17, 0.13, 0.2, 9), l.vc, { parent: h, pos: [-1.1, 1.08, -1.5], color: 9078396 }),
          o.add(vt(0.035, 0.05, 5), l.vc, {
            parent: h,
            matrix: Ot([-1.1, 1.1, -1.5], [-0.95, 1.42, -1.42]),
            color: 9078396,
            min: 'mid',
          }));
        for (const [st, zt] of [
          [-0.45, 14933195],
          [-0.25, 14206878],
          [0.05, 14933195],
        ])
          o.add(u(0.2, 0.08, 0.16), l.vc, {
            parent: h,
            pos: [st, 1.02, -1.42],
            rot: [0, st * 2, 0],
            color: zt,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        (o.add(vt(0.02, 0.02, 4), l.vc, {
          parent: h,
          pos: [0.6, 1.28, -1.6],
          scale: [1, 0.6, 1],
          color: X.woodDark,
          min: 'mid',
        }),
          o.add(vt(0.015, 0.015, 4), l.vc, {
            parent: h,
            matrix: Ot([0.25, 1.5, -1.6], [0.95, 1.6, -1.6]),
            color: X.woodDark,
            min: 'mid',
          }),
          o.add(new Lt(0.13, 0.13, 0.025, 8), l.vc, {
            parent: h,
            pos: [0.3, 1.2, -1.6],
            color: X.gold,
            min: 'mid',
          }));
        for (let st = 0; st < 3; st++)
          o.add(new Gt(0.08, 0.42, 5), l.vc, {
            parent: h,
            pos: [1.05 + st * 0.2, 1.03, -1.6 + st * 0.05],
            rot: [0, 0.3 * st, Math.PI / 2],
            color: [7311178, 9083474, 10123850][st],
            outline: !1,
            cast: !1,
          });
        for (const st of [-1.1, 0, 1.1]) P(...b(st, -1.55), 0.5);
        for (const st of [-1.4, 0, 1.4]) P(...b(st, -2.85), 0.45);
        const ht = 3.15;
        for (const st of [-0.8, -2.8])
          for (const zt of [-1, 1])
            o.add(vt(0.05, 0.06, 5), l.vc, {
              parent: h,
              matrix: Ot([ht + zt * 0.45, 0, st], [ht, 2.15, st]),
              color: X.wood,
            });
        for (const [st, zt] of [
          [2.05, 0],
          [1.45, 0.18],
        ])
          o.add(vt(0.04, 0.04, 5), l.vc, {
            parent: h,
            matrix: Ot([ht + zt, st, -0.65], [ht + zt, st, -2.95]),
            color: X.woodLight,
          });
        const H = [7311178, 9083474, 10123850, 8018544, 6257220, 10521168];
        for (const [st, zt, Nt] of [
          [2.05, 0, 6],
          [1.45, 0.18, 5],
        ])
          for (let Zt = 0; Zt < Nt; Zt++) {
            const po = -0.85 - Zt * (2 / (Nt - 1)),
              bt = H[(Zt * 2 + Nt) % H.length];
            (o.add(new Gt(0.11, 0.48, 5), l.vc, {
              parent: h,
              pos: [ht + zt, st - 0.3, po],
              rot: [Math.PI, Zt, 0],
              color: bt,
              outline: !1,
              cast: !1,
            }),
              o.add(vt(0.03, 0.03, 4), l.vc, {
                parent: h,
                pos: [ht + zt, st - 0.05, po],
                scale: [1, 0.08, 1],
                color: 11770466,
                outline: !1,
                cast: !1,
                min: 'mid',
              }));
          }
        for (const st of [-0.9, -1.85, -2.75]) P(...b(ht, st), 0.42);
        for (const [st, zt] of [
          [-1.3, 0.55],
          [-2.3, 0.4],
        ])
          (o.add(new Lt(0.42, 0.42, 0.06, 12), l.vc, {
            parent: h,
            pos: [ht + 0.75, zt, st],
            rot: [0, 0, 1.25],
            color: 11770466,
            min: 'mid',
          }),
            o.add(new Lt(0.34, 0.34, 0.07, 10), l.vc, {
              parent: h,
              pos: [ht + 0.77, zt, st],
              rot: [0, 0, 1.25],
              color: 8227402,
              outline: !1,
              cast: !1,
              min: 'mid',
            }));
        (tt(h, -2.85, 0, -1.25, 1.25, 8079922),
          tt(h, -2.95, 0, -2.3, 1.05, 7315084, 5140064),
          tt(h, -2.55, 0, -3.15, 0.85, 9065014));
        for (const [st, zt] of [
          [-1.25, 0.5],
          [-2.3, 0.45],
          [-3.15, 0.36],
        ])
          P(...b(-2.88, st), zt);
        for (const [st, zt] of [
          [-2.35, -0.25],
          [2.3, 0.15],
        ])
          (o.add(new Lt(0.36, 0.3, 0.24, 10), l.vc, { parent: h, pos: [st, 0.12, zt], color: 11044430 }),
            o.add(new At(0.3, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), l.vc, {
              parent: h,
              pos: [st, 0.2, zt],
              scale: [1, 0.45, 1],
              color: st < 0 ? 7311178 : 10119738,
              outline: !1,
              cast: !1,
            }));
        (o.add(vt(0.012, 0.012, 3), l.vc, {
          parent: h,
          pos: [-2.1, 2.05, -0.8],
          scale: [1, 0.5, 1],
          color: X.red,
          outline: !1,
          cast: !1,
        }),
          kt(h, -2.1, 1.1, -0.8, 1.55, 14263361),
          o.add(vt(0.05, 0.05, 4), l.vc, {
            parent: h,
            pos: [-2.1, 1.82, -0.8],
            scale: [1, 0.12, 1],
            color: X.red,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
          K(h, 'herb', 0, 3.42, -0.95, 0, 1.6, 0.6),
          o.add(u(0.07, 0.4, 0.07), l.vc, {
            parent: h,
            pos: [-0.6, 3.05, -0.95],
            color: X.woodDark,
            outline: !1,
            cast: !1,
          }),
          o.add(u(0.07, 0.4, 0.07), l.vc, {
            parent: h,
            pos: [0.6, 3.05, -0.95],
            color: X.woodDark,
            outline: !1,
            cast: !1,
          }));
        const [mt, lt] = b(-2.85, -3.75),
          [St, wt] = b(-3.85, -3.75);
        Y(
          mt,
          lt,
          6.2,
          St - mt,
          wt - lt,
          (st) => ne('#2d5a39', '#d8c58a', '#f2e6b8', '藥', st),
          1.5,
          3.4,
          3.3,
        );
        const [Ct, _t] = b(0, -2);
        T(Ct, _t, 2.6, 3);
      } else if (O.id === 'book') {
        const [h, b] = J0(O),
          { par: A, w: _ } = F(h, b, 0),
          B = A;
        (o.add(u(3.5, 0.22, 3), l.vc, { parent: B, pos: [0, 0.11, 0], color: 9275260, olLo: Ft }),
          o.add(u(1.4, 0.12, 0.4), l.vc, { parent: B, pos: [-0.7, 0.06, 1.68], color: 9275260 }));
        for (const [H, mt] of [
          [-1.42, -1.22],
          [1.42, -1.22],
          [-1.42, 1.22],
          [1.42, 1.22],
        ])
          o.add(vt(0.12, 0.14, 8), l.vc, { parent: B, pos: [H, 1.38, mt], scale: [1, 2.5, 1], color: X.red });
        for (const H of [-1.22, 1.22])
          o.add(u(3.1, 0.22, 0.22), l.vc, { parent: B, pos: [0, 2.6, H], color: X.red });
        for (const H of [-1.42, 1.42])
          o.add(u(0.22, 0.22, 2.7), l.vc, { parent: B, pos: [H, 2.6, 0], color: X.red });
        (o.add(u(3.3, 0.06, 0.26), l.vc, {
          parent: B,
          pos: [0, 2.45, 1.22],
          color: X.gold,
          outline: !1,
          cast: !1,
        }),
          o.add(u(3.4, 0.24, 3), l.vc, { parent: B, pos: [0, 2.83, 0], color: X.bracket }));
        const et = t0(4.1, 3.8, 1.35, 0.55, 0.22, 1.6);
        o.add(et.geo, l.roof, {
          parent: B,
          pos: [0, 2.95, 0],
          outline: Ft,
          lo: () => t0(4.1, 3.8, 1.35, 0.55, 0.22, 1.6, 6, 3).geo,
        });
        for (const H of et.corners)
          o.add(new Gt(0.08, 0.38, 5), l.vc, {
            parent: B,
            pos: [H[0], 2.95 + H[1] + 0.12, H[2]],
            rot: [Math.sign(H[2]) * 0.6, 0, -Math.sign(H[0]) * 0.6],
            color: X.gold,
          });
        (o.add(u(et.hr * 2 + 0.3, 0.26, 0.26), l.vc, {
          parent: B,
          pos: [0, 2.95 + et.H + 0.05, 0],
          color: X.tealDark,
        }),
          o.add(new At(0.17, 8, 6), l.vc, { parent: B, pos: [0, 2.95 + et.H + 0.3, 0], color: X.gold }),
          ((H, mt, lt, St) => {
            const wt = xt([H, 0, mt], [0, St, 0]).premultiply(B);
            (o.add(u(lt, 2.05, 0.46), l.vc, { parent: wt, pos: [0, 1.25, 0], color: 5910050, olLo: Ft }),
              o.add(u(lt - 0.16, 1.82, 0.04), l.vc, {
                parent: wt,
                pos: [0, 1.25, 0.16],
                color: 3021332,
                outline: !1,
                cast: !1,
              }));
            const Ct = [0.55, 1.13, 1.71],
              _t = [2837106, 3824186, 8005152, 9071146, 3029594];
            for (const st of Ct) {
              o.add(u(lt - 0.12, 0.05, 0.42), l.vc, {
                parent: wt,
                pos: [0, st - 0.03, 0.02],
                color: 7223848,
                outline: !1,
                cast: !1,
              });
              const zt = Math.floor((lt - 0.3) / 0.13);
              for (let Nt = 0; Nt < zt; Nt++) {
                const Zt = -lt / 2 + 0.22 + Nt * 0.13 + ((st * 7) % 0.05),
                  po = (Nt + Math.round(st * 10)) % 7;
                po < 3
                  ? (o.add(new Lt(0.06, 0.06, 0.4, 6), l.vc, {
                      parent: wt,
                      pos: [Zt, st + 0.07 + (po === 1 ? 0.11 : 0), 0.04],
                      rot: [Math.PI / 2, 0, 0],
                      color: 15129792,
                      outline: !1,
                      cast: !1,
                    }),
                    o.add(new Lt(0.035, 0.035, 0.03, 5), l.vc, {
                      parent: wt,
                      pos: [Zt, st + 0.07 + (po === 1 ? 0.11 : 0), 0.25],
                      rot: [Math.PI / 2, 0, 0],
                      color: po === 2 ? X.red : 8016948,
                      outline: !1,
                      cast: !1,
                      min: 'mid',
                    }))
                  : o.add(u(0.1, 0.34 + (Nt % 3) * 0.04, 0.32), l.vc, {
                      parent: wt,
                      pos: [Zt, st + 0.18, 0.03],
                      rot: [0, 0, (Nt % 4 === 3) * 0.2],
                      color: _t[Nt % _t.length],
                      outline: !1,
                      cast: !1,
                    });
              }
            }
            o.add(u(lt + 0.08, 0.1, 0.5), l.vc, { parent: wt, pos: [0, 2.3, 0], color: 7223848 });
          })(0, -0.98, 2.6, 0),
          o.add(u(1.25, 0.08, 0.62), l.vc, { parent: B, pos: [-0.55, 0.62, 0.45], color: 7223848 }));
        for (const [H, mt] of [
          [-1.1, 0.2],
          [0, 0.2],
          [-1.1, 0.7],
          [0, 0.7],
        ])
          o.add(u(0.07, 0.4, 0.07), l.vc, {
            parent: B,
            pos: [H, 0.42, mt],
            color: 4860448,
            outline: !1,
            cast: !1,
          });
        for (const H of [-1, 1])
          o.add(u(0.36, 0.025, 0.46), l.vc, {
            parent: B,
            pos: [-0.62 + H * 0.18, 0.69, 0.45],
            rot: [0, 0, -H * 0.12],
            color: 15919830,
            outline: !1,
            cast: !1,
          });
        (o.add(u(0.03, 0.03, 0.44), l.vc, {
          parent: B,
          pos: [-0.62, 0.68, 0.45],
          color: 2837106,
          outline: !1,
          cast: !1,
          min: 'mid',
        }),
          o.add(u(0.22, 0.05, 0.3), l.vc, {
            parent: B,
            pos: [-0.12, 0.69, 0.4],
            color: 1841690,
            outline: !1,
            cast: !1,
          }),
          o.add(vt(0.012, 0.012, 3), l.vc, {
            parent: B,
            matrix: Ot([-0.2, 0.7, 0.62], [0.05, 0.74, 0.3]),
            color: 3811872,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
          o.add(new Lt(0.3, 0.32, 0.12, 10), l.vc, {
            parent: B,
            pos: [-0.55, 0.28, -0.15],
            color: X.red,
            outline: !1,
            cast: !1,
          }),
          o.add(new Lt(0.28, 0.24, 0.85, 10), l.vc, { parent: B, pos: [0.95, 0.65, 0.75], color: 15262938 }),
          o.add(new Lt(0.285, 0.285, 0.12, 10), l.vc, {
            parent: B,
            pos: [0.95, 0.75, 0.75],
            color: 2837106,
            outline: !1,
            cast: !1,
          }));
        for (let H = 0; H < 6; H++) {
          const mt = (H / 6) * 6.283;
          o.add(vt(0.04, 0.04, 5), l.vc, {
            parent: B,
            matrix: Ot(
              [0.95 + Math.cos(mt) * 0.1, 0.9, 0.75 + Math.sin(mt) * 0.1],
              [0.95 + Math.cos(mt) * 0.22, 1.5 + (H % 2) * 0.12, 0.75 + Math.sin(mt) * 0.22],
            ),
            color: H % 2 ? 15129792 : 14207136,
            outline: !1,
            cast: !1,
          });
        }
        for (let H = 0; H < 4; H++)
          o.add(u(0.42, 0.08, 0.3), l.vc, {
            parent: B,
            pos: [1, 0.27 + H * 0.085, -0.15],
            rot: [0, H * 0.15, 0],
            color: [2837106, 8005152, 3824186, 3029594][H],
            outline: !1,
            cast: !1,
          });
        (o.add(vt(0.012, 0.012, 3), l.vc, {
          parent: B,
          pos: [-1.42, 2.3, 1.42],
          scale: [1, 0.35, 1],
          color: X.iron,
          outline: !1,
          cast: !1,
        }),
          o.add(new Lt(0.2, 0.2, 0.42, 8), l.vc, {
            parent: B,
            pos: [-1.42, 1.9, 1.42],
            color: X.red,
            outline: vo,
          }),
          o.add(new Lt(0.21, 0.21, 0.26, 8), Bt, {
            parent: B,
            pos: [-1.42, 1.9, 1.42],
            outline: !1,
            cast: !1,
          }));
        for (const H of [1.66, 2.14])
          o.add(new Lt(0.15, 0.15, 0.05, 8), l.vc, {
            parent: B,
            pos: [-1.42, H, 1.42],
            color: X.goldDark,
            outline: !1,
            cast: !1,
          });
        K(B, 'book', 0, 2.25, 1.36, 0, 1.45, 0.52);
        {
          const H = xt([1.35, 0, 2.15], [0, Math.PI / 4, 0]).premultiply(A);
          for (const mt of [-1, 1])
            o.add(u(0.08, 1.45, 0.08), l.vc, {
              parent: H,
              pos: [mt * 0.62, 0.72, -0.05],
              rot: [-0.08, 0, 0],
              color: X.woodDark,
            });
          (K(H, 'book', 0, 1.1, 0, 0, 1.15, 0.43), P(..._(1.35, 2.15), 0.3));
        }
        for (const [H, mt] of [
          [-0.85, -0.7],
          [0.85, -0.7],
          [-0.85, 0.6],
          [0.85, 0.6],
        ])
          P(..._(H, mt), 0.95);
        T(h, b, 2.1, 3.6);
        {
          const [H, mt] = _(-1.6, 1.65),
            [lt, St] = _(-2.6, 1.65);
          Y(
            H,
            mt,
            5.4,
            lt - H,
            St - mt + 1e-4,
            (wt) => ne('#1f2e58', '#d8ae4a', '#ecc764', '書', wt),
            1.4,
            3,
            6.1,
            X.redDark,
          );
        }
      } else if (O.id === 'arms') {
        const { par: h, w: b } = F(O.x, O.z, Z);
        for (const [bt, Jt, xo] of [
          [-0.45, -1, 2.6],
          [-0.45, -3.85, 2.6],
          [-2.5, -1, 3.1],
          [-2.5, -3.85, 3.1],
        ])
          (o.add(vt(0.1, 0.12, 6), l.vc, {
            parent: h,
            pos: [bt, xo / 2, Jt],
            scale: [1, xo, 1],
            color: X.woodDark,
          }),
            P(...b(bt, Jt), 0.18));
        const A = -Math.atan2(0.5, 2.05);
        (lo && lo.forge(h, A),
          o.add(u(2.6, 0.12, 3.45), l.vc, {
            parent: h,
            pos: [-1.47, 2.9, -2.42],
            rot: [0, 0, A],
            color: 4869973,
            olLo: Ft,
          }));
        for (let bt = 0; bt < 6; bt++)
          o.add(u(2.6, 0.07, 0.1), l.vc, {
            parent: h,
            pos: [-1.47, 2.97, -0.9 - bt * 0.6],
            rot: [0, 0, A],
            color: 3817028,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        (o.add(u(0.14, 0.14, 3), l.vc, { parent: h, pos: [-0.45, 2.6, -2.42], color: X.woodDark }),
          o.add(u(0.1, 2.75, 3), l.vc, { parent: h, pos: [-2.55, 1.38, -2.42], color: 5126698 }));
        for (const [bt, Jt] of [
          [-1.5, 0.55],
          [-1.75, 0.42],
          [-3.2, 0.6],
          [-3.45, 0.5],
        ])
          o.add(u(0.04, Jt, 0.08), l.vc, {
            parent: h,
            pos: [-2.48, 2 - Jt / 2, bt],
            color: X.iron,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        for (const bt of [-1.2, -2, -2.8, -3.6]) P(...b(-2.55, bt), 0.3);
        const _ = -1.75,
          B = -2.15;
        (o.add(u(1.3, 0.95, 1.45), l.vc, { parent: h, pos: [_, 0.475, B], color: 7301731, olLo: Ft }),
          o.add(u(1.45, 0.12, 1.6), l.vc, { parent: h, pos: [_, 0.98, B], color: 6117715 }),
          o.add(u(0.85, 0.06, 1.05), Bt, {
            parent: h,
            pos: [_ + 0.05, 1.05, B],
            outline: !1,
            cast: !1,
            chunk: '0,0',
          }),
          o.add(u(0.05, 0.32, 0.62), Bt, {
            parent: h,
            pos: [_ + 0.66, 0.55, B],
            outline: !1,
            cast: !1,
            chunk: '0,0',
          }),
          o.add(u(0.08, 0.08, 0.8), l.vc, {
            parent: h,
            pos: [_ + 0.67, 0.75, B],
            color: 3814964,
            outline: !1,
            cast: !1,
          }));
        for (let bt = 0; bt < 5; bt++)
          o.add(new D0(0.1, 0), l.vc, {
            parent: h,
            pos: [_ - 0.25 + ((bt * 37) % 5) * 0.12, 1.1, B - 0.4 + bt * 0.2],
            color: 1841174,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        (o.add(new Lt(0.3, 0.8, 0.7, 4, 1, !0), l.vc, {
          parent: h,
          pos: [_, 2.05, B],
          rot: [0, Math.PI / 4, 0],
          color: 5196614,
          olLo: Ft,
        }),
          o.add(u(0.48, 1.9, 0.48), l.vc, { parent: h, pos: [_, 3.3, B], color: 6117715, olLo: Ft }),
          o.add(u(0.6, 0.12, 0.6), l.vc, { parent: h, pos: [_, 4.27, B], color: 3814964 }),
          o.add(u(0.75, 0.32, 0.5), l.vc, {
            parent: h,
            pos: [_, 0.66, B - 1.15],
            rot: [0.1, 0, 0],
            color: 5913126,
          }),
          o.add(u(0.8, 0.4, 0.06), l.vc, {
            parent: h,
            pos: [_, 0.66, B - 0.88],
            color: X.wood,
            outline: !1,
            cast: !1,
            min: 'mid',
          }));
        const [et, ht] = b(_ + 0.05, B);
        (Ue(et, 1.02, ht, 0.42, null, null, n),
          Ze.push({ x: et, y: 1.3, z: ht, size: 0.45 }),
          he.push({ x: et, y: 1.3, z: ht, kind: 'fire', size: 0.45, place: 'shop:arms' }),
          P(...b(_, B), 0.82),
          P(...b(_, B - 1.15), 0.4));
        const H = 0.1,
          mt = -2;
        (o.add(new Lt(0.33, 0.38, 0.55, 9), l.vc, { parent: h, pos: [H, 0.275, mt], color: 6965808 }),
          o.add(u(0.3, 0.16, 0.22), l.vc, {
            parent: h,
            pos: [H, 0.63, mt],
            rot: [0, 0.5, 0],
            color: 3025963,
            outline: !1,
            cast: !1,
          }),
          o.add(u(0.7, 0.22, 0.3), l.vc, { parent: h, pos: [H, 0.8, mt], rot: [0, 0.5, 0], color: 3814964 }),
          o.add(u(0.64, 0.03, 0.26), l.vc, {
            parent: h,
            pos: [H, 0.92, mt],
            rot: [0, 0.5, 0],
            color: 9078400,
            outline: !1,
            cast: !1,
          }),
          o.add(new Gt(0.12, 0.42, 6), l.vc, {
            parent: h,
            pos: [H + Math.cos(0.5) * 0.52, 0.82, mt - Math.sin(0.5) * 0.52],
            rot: [0, 0.5, -Math.PI / 2],
            color: 3814964,
          }),
          o.add(vt(0.025, 0.025, 4), l.vc, {
            parent: h,
            matrix: Ot([H - 0.05, 0.97, mt + 0.05], [H - 0.35, 0.98, mt + 0.4]),
            color: X.woodLight,
            outline: !1,
            cast: !1,
          }),
          o.add(u(0.1, 0.1, 0.2), l.vc, {
            parent: h,
            pos: [H - 0.03, 0.99, mt + 0.02],
            rot: [0, 0.9, 0],
            color: 3814964,
            outline: !1,
            cast: !1,
          }),
          P(...b(H, mt), 0.45),
          o.add(y0, l.vc, { parent: h, pos: [0.85, 0, -3.15], scale: 0.78, color: X.wood }),
          o.add(new Wo(0.34, 10), l.vc, {
            parent: h,
            pos: [0.85, 0.72, -3.15],
            rot: [-Math.PI / 2, 0, 0],
            color: 2765880,
            outline: !1,
            cast: !1,
          }),
          o.add(u(0.05, 0.75, 0.12), l.vc, {
            parent: h,
            pos: [0.9, 0.95, -3.1],
            rot: [0.15, 0, 0.12],
            color: 11580600,
            outline: !1,
            cast: !1,
          }),
          P(...b(0.85, -3.15), 0.42));
        const lt = -4.15;
        for (const bt of [-2.1, 1.5])
          o.add(vt(0.07, 0.08, 6), l.vc, {
            parent: h,
            pos: [bt, 1, lt],
            scale: [1, 2, 1],
            color: X.woodDark,
          });
        for (const bt of [0.5, 1.75])
          o.add(u(3.75, 0.12, 0.12), l.vc, { parent: h, pos: [-0.3, bt, lt], color: X.wood });
        for (let bt = 0; bt < 8; bt++) {
          const Jt = -1.85 + bt * 0.45,
            xo = 2.7 + (bt % 2) * 0.4,
            De = bt % 3;
          (o.add(vt(0.03, 0.03, 5), l.vc, {
            parent: h,
            matrix: Ot([Jt, 0.05, lt - 0.22], [Jt, xo, lt + 0.06]),
            color: De === 1 ? 5910050 : X.woodLight,
            outline: !1,
            cast: !1,
          }),
            De === 0
              ? o.add(new Gt(0.06, 0.36, 4), l.vc, {
                  parent: h,
                  pos: [Jt, xo + 0.16, lt + 0.07],
                  color: 12896460,
                })
              : De === 1
                ? o.add(new bo(0.22, 0.06, 3, 8, Math.PI * 0.8), l.vc, {
                    parent: h,
                    pos: [Jt + 0.05, xo - 0.05, lt + 0.06],
                    rot: [0, 0, 0.5],
                    color: 12896460,
                  })
                : (o.add(new Gt(0.05, 0.32, 4), l.vc, {
                    parent: h,
                    pos: [Jt, xo + 0.14, lt + 0.07],
                    color: 12896460,
                  }),
                  o.add(u(0.3, 0.08, 0.03), l.vc, {
                    parent: h,
                    pos: [Jt + 0.12, xo - 0.12, lt + 0.06],
                    color: 12896460,
                    outline: !1,
                    cast: !1,
                  })),
            o.add(new At(0.055, 5, 4), l.vc, {
              parent: h,
              pos: [Jt, xo - 0.25, lt + 0.05],
              color: X.red,
              outline: !1,
              cast: !1,
              min: 'mid',
            }));
        }
        (o.add(new Lt(0.45, 0.45, 0.07, 12), l.vc, {
          parent: h,
          pos: [1.15, 0.6, lt + 0.25],
          rot: [Math.PI / 2 - 0.25, 0, 0],
          color: X.red,
        }),
          o.add(new At(0.11, 7, 5), l.vc, {
            parent: h,
            pos: [1.15, 0.6, lt + 0.3],
            color: X.gold,
            outline: !1,
            cast: !1,
          }));
        for (const bt of [-1.8, -0.9, 0, 0.9]) P(...b(bt, lt), 0.32);
        (P(...b(1.15, lt + 0.25), 0.35),
          o.add(u(0.12, 0.1, 1.5), l.vc, { parent: h, pos: [2.45, 0.85, -2.3], color: X.wood }));
        for (const bt of [-1.65, -2.95])
          o.add(u(0.1, 0.85, 0.1), l.vc, {
            parent: h,
            pos: [2.45, 0.42, bt],
            color: X.woodDark,
            outline: !1,
            cast: !1,
          });
        for (let bt = 0; bt < 4; bt++) {
          const Jt = -1.8 - bt * 0.33;
          (o.add(u(0.04, 0.95, 0.08), l.vc, {
            parent: h,
            pos: [2.55, 0.55, Jt],
            rot: [0, 0, 0.12],
            color: 12896460,
            outline: !1,
            cast: !1,
          }),
            o.add(u(0.06, 0.05, 0.24), l.vc, {
              parent: h,
              pos: [2.49, 1.05, Jt],
              rot: [0, 0, 0.12],
              color: X.gold,
              outline: !1,
              cast: !1,
            }),
            o.add(u(0.05, 0.24, 0.05), l.vc, {
              parent: h,
              pos: [2.47, 1.2, Jt],
              rot: [0, 0, 0.12],
              color: 3811872,
              outline: !1,
              cast: !1,
              min: 'mid',
            }));
        }
        for (const bt of [-1.75, -2.85]) P(...b(2.45, bt), 0.32);
        const St = 1.4,
          wt = -3.25;
        (o.add(vt(0.04, 0.04, 5), l.vc, {
          parent: h,
          pos: [St, 0.75, wt],
          scale: [1, 1.5, 1],
          color: X.woodDark,
        }),
          o.add(u(0.6, 0.72, 0.34), l.vc, {
            parent: h,
            pos: [St, 1.35, wt],
            rot: [0, 0.7, 0],
            color: 8005152,
            olLo: Ft,
          }));
        for (let bt = 0; bt < 4; bt++)
          o.add(u(0.62, 0.05, 0.36), l.vc, {
            parent: h,
            pos: [St, 1.1 + bt * 0.16, wt],
            rot: [0, 0.7, 0],
            color: bt % 2 ? X.gold : 3814964,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        for (const bt of [-1, 1])
          o.add(new At(0.18, 8, 6), l.vc, {
            parent: h,
            pos: [St + bt * 0.36 * Math.cos(0.7), 1.62, wt - bt * 0.36 * Math.sin(0.7)],
            scale: [1, 0.7, 1.1],
            color: 3814964,
          });
        (o.add(new At(0.2, 9, 7, 0, Math.PI * 2, 0, Math.PI * 0.6), l.vc, {
          parent: h,
          pos: [St, 1.85, wt],
          color: 3814964,
        }),
          o.add(new Gt(0.06, 0.3, 5), l.vc, {
            parent: h,
            pos: [St, 2.12, wt],
            color: X.red,
            outline: !1,
            cast: !1,
          }),
          P(...b(St, wt), 0.4),
          K(h, 'arms', -0.36, 2.2, -2.42, Math.PI / 2, 1.3, 0.48));
        const [Ct, _t] = b(2.75, -0.55),
          [st, zt] = b(3.45, 0.15),
          Nt = (bt) => ne('#2a1c18', '#c0392b', '#e8d5a8', '兵', bt);
        Y(Ct, _t, 6, st - Ct, zt - _t, Nt, 1.45, 3.3, 8.7, 2761760);
        const [Zt, po] = b(-0.2, -2.4);
        T(Zt, po, 2.6, 3.2);
      }
    }
    const Et = {
        moc: { bg: '#16301c', edge: '#5cc86e', col: 6080622, dark: 3037750 },
        kim: { bg: '#2e2b22', edge: '#ece6c8', col: 15129776, dark: 9076832 },
        hoa: { bg: '#3e120c', edge: '#f2643c', col: 15885372, dark: 8005144 },
      },
      Q = {
        moc: { bg: '#1c4a32', edge: '#86e49a', ink: '#d8f4dc' },
        kim: { bg: '#ece4cc', edge: '#b48c2c', ink: '#3a3020' },
        hoa: { bg: '#8a1e12', edge: '#f6a640', ink: '#ffe2b0' },
      },
      it = (O, I) => {
        const $ = Bs[O.type] || { el: H0[O.type] || 'hoa', beast: '王' },
          Z = $.el,
          h = Et[Z],
          b = Q[Z],
          A = [],
          _ = {},
          B = (H) => (_[H] ??= ne(b.bg, b.edge, b.ink, $.beast, H));
        [200, 250].forEach((H, mt) => {
          let lt = null;
          for (const Nt of [O.r + 1.1, O.r + 1.7, O.r + 2.3])
            for (let Zt = 0; !lt && Zt <= 18; Zt++)
              for (const po of Zt ? [1, -1] : [1]) {
                const bt = ((H + po * Zt * 5) * Math.PI) / 180,
                  Jt = O.x + Math.cos(bt) * Nt,
                  xo = O.z + Math.sin(bt) * Nt;
                !lt &&
                  q0(O, Jt, xo) < -0.05 &&
                  !A.some(([De, Ga]) => Math.hypot(Jt - De, xo - Ga) < 4) &&
                  p(Jt, xo, 0.25, !1, !0) &&
                  (lt = [Jt, xo, bt]);
              }
          if (!lt) return;
          A.push(lt);
          const [St, wt, Ct] = lt,
            _t = mt ? 1 : -1,
            st = -Math.sin(Ct) * _t,
            zt = Math.cos(Ct) * _t;
          Y(St, wt, 7.2, st, zt, B, 1.5, 3.9, 13.1 + I * 2.3 + mt, 3812388, (Nt, Zt, po) => {
            (o.add(new At(0.2, 8, 6), l.vc, { pos: [Nt, Zt + 0.05, po], color: X.gold }),
              o.add(new Gt(0.13, 0.55, 6), l.vc, { pos: [Nt, Zt + 0.42, po], color: h.col }));
            for (const bt of [-1, 1])
              o.add(vt(0.03, 0.03, 4), l.vc, {
                pos: [Nt + bt * 0.24, Zt - 0.75, po],
                scale: [1, 0.9, 1],
                color: h.col,
                outline: !1,
                cast: !1,
                min: 'mid',
              });
          });
        });
        for (const H of [140, 225, 310]) {
          const mt = x(O, H, O.r + 0.85, 0.6, 40);
          if (!mt) continue;
          const [lt, St] = mt;
          (o.add(u(0.95, 0.5, 0.95), l.vc, {
            pos: [lt, 0.25, St],
            rot: [0, Math.PI / 4, 0],
            color: 10134706,
            olLo: Ft,
          }),
            o.add(u(1.08, 0.1, 1.08), l.vc, {
              pos: [lt, 0.55, St],
              rot: [0, Math.PI / 4, 0],
              color: 14213354,
              outline: !1,
              cast: !1,
            }));
          for (let wt = 0; wt < 3; wt++) {
            const Ct = (wt / 3) * 6.283 + 0.5;
            o.add(vt(0.05, 0.06, 5), l.vc, {
              matrix: Ot(
                [lt + Math.cos(Ct) * 0.3, 0.92, St + Math.sin(Ct) * 0.3],
                [lt + Math.cos(Ct) * 0.4, 0.58, St + Math.sin(Ct) * 0.4],
              ),
              color: 6968372,
              outline: !1,
            });
          }
          (o.add(new Lt(0.55, 0.3, 0.45, 10, 1, !0), l.vc, {
            pos: [lt, 1.12, St],
            color: 9071162,
            outline: vo,
          }),
            o.add(new bo(0.55, 0.05, 4, 12), l.vc, {
              pos: [lt, 1.34, St],
              rot: [Math.PI / 2, 0, 0],
              color: X.gold,
              outline: !1,
              cast: !1,
              min: 'mid',
            }),
            o.add(new Wo(0.5, 10), l.vc, {
              pos: [lt, 1.24, St],
              rot: [-Math.PI / 2, 0, 0],
              color: h.dark,
              outline: !1,
              cast: !1,
            }),
            Ue(lt, 1.2, St, 0.62, null, xa[Z], n),
            he.push({ x: lt, y: 1.7, z: St, kind: 'fire', size: 0.6, element: Z, place: `king:${O.type}` }),
            P(lt, St, 0.66),
            T(lt, St, 0.75, 1.4));
        }
        const et = x(O, 268, O.r + 1, 0.7, 50);
        if (et) {
          const [H, mt, lt] = et,
            St = -lt - Math.PI / 2,
            wt = xt([H, 0, mt], [0, St, 0]);
          if (Z === 'moc') {
            o.add(new Lt(0.6, 0.68, 0.6, 12), l.vc, {
              parent: wt,
              pos: [0, 0.3, 0],
              color: 10134706,
              olLo: Ft,
            });
            for (let Ct = 0; Ct < 3; Ct++)
              o.add(new bo(0.46 - Ct * 0.12, 0.12 - Ct * 0.015, 5, 14), l.vc, {
                parent: wt,
                pos: [0, 0.7 + Ct * 0.2, 0],
                rot: [Math.PI / 2, 0, Ct * 1.3],
                color: Ct % 2 ? 3971676 : 5026924,
              });
            (o.add(vt(0.09, 0.11, 6), l.vc, {
              parent: wt,
              matrix: Ot([0, 1.1, 0], [0, 1.65, 0.28]),
              color: 5026924,
            }),
              o.add(new At(0.16, 8, 6), l.vc, {
                parent: wt,
                pos: [0, 1.7, 0.36],
                scale: [1, 0.7, 1.4],
                color: 6080636,
              }));
            for (const Ct of [-1, 1])
              o.add(new At(0.035, 5, 4), l.vc, {
                parent: wt,
                pos: [Ct * 0.08, 1.75, 0.5],
                color: 15913546,
                outline: !1,
                cast: !1,
                min: 'mid',
              });
            P(H, mt, 0.72);
          } else if (Z === 'kim') {
            for (const Ct of [-1, 1])
              o.add(u(0.14, 1.5, 0.14), l.vc, { parent: wt, pos: [Ct * 0.85, 0.75, 0], color: 5916210 });
            (o.add(u(1.9, 0.1, 0.14), l.vc, { parent: wt, pos: [0, 1.45, 0], color: 5916210 }),
              o.add(u(1.9, 0.08, 0.3), l.vc, {
                parent: wt,
                pos: [0, 0.3, 0.05],
                color: 5916210,
                outline: !1,
              }));
            for (let Ct = 0; Ct < 4; Ct++) {
              const _t = -0.6 + Ct * 0.4,
                st = 1.55 + (Ct % 2) * 0.25;
              (o.add(u(0.06, st, 0.05), l.vc, {
                parent: wt,
                pos: [_t, 0.3 + st / 2, 0.12],
                rot: [0.1, 0, 0],
                color: 14998716,
              }),
                Ct % 2 === 0
                  ? o.add(new bo(0.13, 0.03, 4, 8, Math.PI), l.vc, {
                      parent: wt,
                      pos: [_t - 0.13, 0.3 + st, 0.14],
                      color: 15525060,
                      outline: !1,
                    })
                  : o.add(new Gt(0.06, 0.24, 4), l.vc, {
                      parent: wt,
                      pos: [_t, 0.42 + st, 0.14],
                      color: 15919820,
                      outline: !1,
                    }),
                o.add(u(0.2, 0.05, 0.08), l.vc, {
                  parent: wt,
                  pos: [_t, 0.55, 0.13],
                  color: X.gold,
                  outline: !1,
                  cast: !1,
                  min: 'mid',
                }));
            }
            P(H, mt, 0.75);
          } else {
            o.add(u(1.5, 0.12, 0.8), l.vc, { parent: wt, pos: [0, 0.78, 0], color: X.red, olLo: Ft });
            for (const _t of [-1, 1])
              for (const st of [-1, 1])
                o.add(u(0.1, 0.72, 0.1), l.vc, {
                  parent: wt,
                  pos: [_t * 0.62, 0.36, st * 0.3],
                  color: X.redDark,
                  outline: !1,
                });
            o.add(new At(0.34, 10, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), l.vc, {
              parent: wt,
              pos: [-0.2, 1.08, 0],
              color: 10123834,
              outline: vo,
            });
            for (const [_t, st, zt] of [
              [-0.32, 1.12, -0.08],
              [-0.1, 1.12, 0.08],
              [-0.2, 1.3, -0.02],
              [-0.05, 1.1, -0.14],
            ])
              (o.add(new At(0.13, 8, 6), l.vc, { parent: wt, pos: [_t, st, zt], color: 16030330 }),
                o.add(new At(0.06, 5, 3), l.vc, {
                  parent: wt,
                  pos: [_t + 0.05, st + 0.1, zt + 0.03],
                  scale: [1.4, 0.4, 0.8],
                  color: 5020236,
                  outline: !1,
                  cast: !1,
                  min: 'mid',
                }));
            o.add(vt(0.05, 0.05, 6), l.vc, {
              parent: wt,
              matrix: Ot([0.55, 0, 0.5], [0.6, 2.05, -0.05]),
              color: 3814964,
            });
            const Ct = (_t) => [0.55 + 0.05 * _t, 2.05 * _t, 0.5 - 0.55 * _t];
            for (const _t of [0.02, 0.9])
              o.add(vt(0.075, 0.075, 6), l.vc, {
                parent: wt,
                matrix: Ot(Ct(_t), Ct(_t + 0.08)),
                color: X.gold,
                outline: !1,
              });
            P(H, mt, 0.8);
          }
          T(H, mt, 0.9, 1.6);
        }
        const ht = go(733 + I);
        for (let H = 0; H < 9; H++) {
          const mt = Math.PI * 1.25 + (ht() - 0.5) * Math.PI * 1.3,
            lt = O.r + 0.5 + ht() * 1.4,
            St = O.x + Math.cos(mt) * lt,
            wt = O.z + Math.sin(mt) * lt;
          p(St, wt, 0.3) &&
            o.add(new At(1, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2), l.vc, {
              pos: [St, 0, wt],
              rot: [0, -mt, 0],
              scale: [0.5 + ht() * 0.4, 0.16 + ht() * 0.12, 1 + ht() * 0.8],
              color: 15660024,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
        }
      };
    ke.forEach((O, I) => {
      {
        it(O, I);
        return;
      }
    });
    for (const O of se) {
      const I = O;
      if (Do(O) === 'pond') {
        for (const [Z, h] of [
          [200, 1.1],
          [300, 0.85],
          [20, 0.75],
        ]) {
          const b = x(I, Z, I.r + h * 0.95 + 0.1, h * 0.95, 60);
          b &&
            (Ce.push({
              p: [b[0], h * 0.3, b[1]],
              r: [n(), n() * 6, n() * 0.3],
              s: [h * 1.15, h * 0.8, h],
              c: new jt(0.86, 0.95, 0.82),
            }),
            P(b[0], b[1], h * 0.95));
        }
        const $ = x(I, 250, I.r + 0.7, 0.45, 70);
        if ($) {
          const [Z, h, b] = $,
            A = -Math.sin(b),
            _ = Math.cos(b);
          (o.add(vt(0.32, 0.36, 8), l.vc, {
            matrix: Ot([Z - A * 1.2, 0.18, h - _ * 1.2], [Z + A * 1.2, 0.26, h + _ * 1.2]),
            color: 5980464,
          }),
            o.add(new At(0.2, 6, 4), l.vc, {
              pos: [Z + A * 0.3, 0.5, h + _ * 0.3],
              scale: [1.4, 0.5, 1],
              color: 6257220,
              outline: !1,
              cast: !1,
              min: 'mid',
            }));
          for (const B of [-0.8, 0.8]) p(Z + A * B, h + _ * B, 0.4) && P(Z + A * B, h + _ * B, 0.4);
        }
        he.push({ x: I.x, y: 0.3, z: I.z, kind: 'mist', size: 2.2, element: 'thuy', place: 'camp:pond' });
      } else if (Do(O) === 'nest') {
        for (const [$, Z] of [
          [205, 2.1],
          [265, 1.5],
          [330, 1.1],
          [150, 1.7],
        ]) {
          const h = x(I, $, I.r + 0.75, 0.6, 40);
          if (!h) continue;
          const [b, A] = h;
          o.add(new Lt(0.42, 0.55, Z, 8), l.vc, { pos: [b, Z / 2, A], color: 5126698, olLo: Ft });
          for (let _ = 0; _ < 4; _++) {
            const B = _ * 1.57 + Z;
            o.add(new Gt(0.13, 0.45 + (_ % 2) * 0.3, 4), l.vc, {
              pos: [b + Math.cos(B) * 0.25, Z + 0.15, A + Math.sin(B) * 0.25],
              rot: [Math.sin(B) * 0.25, 0, -Math.cos(B) * 0.25],
              color: 7230528,
              outline: !1,
              cast: !1,
            });
          }
          for (let _ = 0; _ < 3; _++) {
            const B = _ * 2.1 + 0.5;
            o.add(vt(0.09, 0.14, 5), l.vc, {
              matrix: Ot(
                [b + Math.cos(B) * 0.3, 0.3, A + Math.sin(B) * 0.3],
                [b + Math.cos(B) * 0.95, 0, A + Math.sin(B) * 0.95],
              ),
              color: 5126698,
              outline: !1,
              cast: !1,
              min: 'mid',
            });
          }
          (o.add(new At(0.3, 6, 4), l.vc, {
            pos: [b + 0.2, Z * 0.45, A + 0.3],
            scale: [1.2, 0.6, 0.8],
            color: 5204538,
            outline: !1,
            cast: !1,
            min: 'mid',
          }),
            P(b, A, 0.6),
            T(b, A, 0.7, Z));
        }
        for (const $ of [235, 300]) {
          const Z = x(I, $, I.r + 1.6, 0.45, 40);
          if (!Z) continue;
          const [h, b, A] = Z,
            _ = -Math.sin(A),
            B = Math.cos(A),
            et = 1.4;
          if (!(!p(h + _ * et, b + B * et, 0.4) || !p(h - _ * et, b - B * et, 0.4))) {
            (o.add(vt(0.34, 0.38, 8), l.vc, {
              matrix: Ot([h - _ * et, 0.34, b - B * et], [h + _ * et, 0.36, b + B * et]),
              color: 5980464,
              olLo: Ft,
            }),
              o.add(new Wo(0.34, 8), l.vc, {
                pos: [h + _ * (et + 0.01), 0.36, b + B * (et + 0.01)],
                rot: [0, Math.atan2(_, B), 0],
                color: 10189394,
                outline: !1,
                cast: !1,
                min: 'mid',
              }));
            for (const ht of [-et + 0.4, 0, et - 0.4]) P(h + _ * ht, b + B * ht, 0.42);
            T(h, b, 1.4, 0.8);
          }
        }
        for (let $ = 0; $ < 6; $++) {
          const Z = ($ / 6) * 6.283 + 0.4,
            h = I.r - 0.2 + ($ % 2) * 0.6,
            b = I.x + Math.cos(Z) * h,
            A = I.z + Math.sin(Z) * h;
          _o(b, A) < 3.4 ||
            ro(b, A) < so ||
            o.add(new bo(0.55 + ($ % 3) * 0.15, 0.08, 4, 9, Math.PI), l.vc, {
              pos: [b, -0.05, A],
              rot: [0, -Z + Math.PI / 2, 0],
              color: 4863526,
              outline: !1,
              cast: !1,
            });
        }
        for (let $ = 0; $ < 2; $++) {
          const Z = $ * 2.6 + 0.9,
            h = 1.6 + $ * 1.1;
          o.add(new bo(0.62, 0.045, 3, 12, Math.PI * 0.9), l.vc, {
            pos: [I.x + Math.cos(Z) * h, 0.03, I.z + Math.sin(Z) * h],
            rot: [Math.PI / 2, 0, Z],
            scale: [1.4, 0.55, 0.35],
            color: 13616802,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
        }
        for (let $ = 0; $ < 5; $++)
          o.add(new At(0.09, 6, 4), l.vc, {
            pos: [I.x - 0.6 + ($ % 3) * 0.17, 0.07, I.z + 0.9 + (($ / 3) | 0) * 0.16],
            scale: [1, 0.8, 1.25],
            color: 15393484,
            outline: !1,
            cast: !1,
            min: 'mid',
          });
      } else if (Do(O) === 'cairn') {
        const $ = [];
        for (let b = 0; b < 11; b++) {
          const A = (b / 11) * 6.283 + 0.2,
            _ = I.r + 0.9,
            B = I.x + Math.cos(A) * _,
            et = I.z + Math.sin(A) * _;
          p(B, et, 0.55) && $.push([B, et, A, b]);
        }
        const Z = $.findIndex(
          (b, A) => A < $.length - 1 && $[A + 1][3] === b[3] + 1 && Math.sin(b[2]) < -0.5,
        );
        if (
          ($.forEach(([b, A, _, B], et) => {
            const ht = et === Z || et === Z + 1,
              H = B % 5 === 3 && !0,
              mt = H ? 0.6 : ht ? 2.4 : 1.6 + ((B * 7) % 5) * 0.22,
              lt = H
                ? xt([b, 0.3, A], [Math.PI / 2 - 0.1, -_, 0.2, 'YXZ'])
                : xt([b, 0, A], [((B % 3) - 1) * 0.06, -_ + Math.PI / 2, ((B % 2) - 0.5) * 0.08, 'YXZ']),
              St = H ? 2 : mt;
            if (
              (o.add(_n(B, St), l.vc, {
                parent: lt,
                pos: [0, H ? 0 : St / 2, 0],
                outline: !1,
                lo: () => _n(B, St, !0),
              }),
              !H)
            ) {
              const wt = { parent: lt, outline: !1, cast: !1 };
              for (const Ct of [-1, 1]) {
                const _t = { ...wt, rot: [0, 0, Math.PI / 4] };
                (o.add(u(0.39, 0.39, 0.036), l.vc, {
                  ..._t,
                  pos: [0, St * 0.62, Ct * 0.253],
                  color: 5850423,
                }),
                  o.add(u(0.29, 0.29, 0.025), l.vc, {
                    ..._t,
                    pos: [0, St * 0.62, Ct * 0.274],
                    color: 14133863,
                  }),
                  o.add(u(0.15, 0.15, 0.022), l.vc, {
                    ..._t,
                    pos: [0, St * 0.62, Ct * 0.29],
                    color: 7619376,
                    min: 'mid',
                  }));
              }
              o.add(na(B + 2, !0, 'low'), l.vc, {
                ...wt,
                pos: [0, St - 0.024, 0],
                scale: [0.47, 0.145, 0.28],
                min: 'mid',
              });
            }
            (P(b, A, 0.55), T(b, A, 0.6, St));
          }),
          Z >= 0)
        ) {
          const [b, A] = $[Z],
            [_, B] = $[Z + 1],
            et = (_ - b) / Math.hypot(_ - b, B - A),
            ht = (B - A) / Math.hypot(_ - b, B - A);
          o.add(u(0.62, 1, 0.5), l.vc, {
            matrix: Ot([b - et * 0.45, 2.62, A - ht * 0.45], [_ + et * 0.45, 2.62, B + ht * 0.45]),
            color: 9078653,
            olLo: Ft,
          });
        }
        const h = x(I, 300, I.r + 1.6, 0.8, 60);
        if (h) {
          const [b, A, _] = h;
          o.add(u(1.3, 0.45, 1.1), l.vc, { pos: [b, 0.225, A], rot: [0, -_, 0], color: 7828074, olLo: Ft });
          const B = xt([b + Math.cos(_) * 0.4, 0.42, A + Math.sin(_) * 0.4], [0.2, -_ + 0.4, 1.35]);
          (o.add(u(0.85, 1, 0.75), l.vc, { parent: B, color: 10327947, olLo: Ft }),
            o.add(u(0.45, 0.55, 0.05), l.vc, {
              parent: B,
              pos: [0, 0.05, 0.39],
              color: 2762276,
              outline: !1,
              cast: !1,
            }),
            o.add(new Gt(0.85, 0.55, 4), l.vc, {
              pos: [b + Math.cos(_ + 1.2) * 1.2, 0.3, A + Math.sin(_ + 1.2) * 1.2],
              rot: [0.4, 0.785 - _, 0.9],
              color: 5917242,
              olLo: Ft,
            }),
            o.add(u(0.5, 0.06, 0.3), l.vc, {
              pos: [b - 0.2, 0.47, A + 0.1],
              rot: [0, -_, 0],
              color: 13608540,
              outline: !1,
              cast: !1,
              min: 'mid',
            }),
            P(b, A, 0.85));
          const et = b + Math.cos(_ + 1.2) * 1.2,
            ht = A + Math.sin(_ + 1.2) * 1.2;
          (p(et, ht, 0.6) && P(et, ht, 0.6), T(b, A, 1.2, 1.4));
        }
      } else if (Do(O) === 'marsh') {
        const $ = [
          [-5.6, 3.2],
          [-3.2, 2],
          [-1.2, 1.4],
          [0.6, 0],
          [1.7, -1.3],
        ].map(([h, b]) => [I.x + h, I.z + b]);
        re($, 0.42).forEach((h, b) => {
          if (b % 7 === 5 || b % 11 === 8) return;
          const A = b % 4 === 2 ? 0.05 : 0;
          if (
            (o.add(u(1.25 - (b % 3) * 0.08, 0.07, 0.3), l.vc, {
              pos: [h.x, 0.08 - A, h.z],
              rot: [
                ((b % 5) - 2) * 0.03,
                Math.atan2(h.dx, h.dz) + ((b % 3) - 1) * 0.07,
                ((b % 4) - 1.5) * 0.05,
              ],
              color: [6970442, 5918272, 7497042][b % 3],
              outline: !1,
              cast: !1,
            }),
            b % 5 === 0)
          )
            for (const _ of [-1, 1])
              o.add(vt(0.06, 0.07, 5), l.vc, {
                pos: [h.x - h.dz * _ * 0.7, 0.18, h.z + h.dx * _ * 0.7],
                scale: [1, 0.36 + (b % 3) * 0.08, 1],
                color: 5128756,
                outline: !1,
                cast: !1,
                min: 'mid',
              });
        });
        for (const [h, b] of [
          [160, 3.2],
          [255, 2.6],
        ]) {
          const A = x(I, h, I.r + 1, 0.7, 50);
          A &&
            (Ko.push({ p: [A[0], 0, A[1]], r: [0, n() * 6.283, 0], s: b / 3, c: new jt(0.72, 0.72, 0.7) }),
            P(A[0], A[1], 0.6));
        }
        for (const h of [300, 40, 110]) {
          const b = x(I, h, I.r + 0.7, 0.5, 50);
          if (!b) continue;
          const [A, _] = b;
          (o.add(new Lt(0.32, 0.5, 0.75, 7), l.vc, {
            pos: [A, 0.375, _],
            color: 4866100,
            outline: !1,
            cast: !1,
            olLo: Ft,
          }),
            o.add(new At(0.3, 6, 4), l.vc, {
              pos: [A, 0.78, _],
              scale: [1.1, 0.4, 1.1],
              color: 6257220,
              outline: !1,
              cast: !1,
              min: 'mid',
            }),
            P(A, _, 0.5));
        }
        he.push({ x: I.x, y: 0.3, z: I.z, kind: 'mist', size: I.r, element: 'moc', place: 'camp:marsh' });
      }
    }
  }
  const gn = [];
  function Vo(n, f, c = !1) {
    return (
      gn.push(Gs(n, f, c, !1, e || (a.cinderPhone && Eo))),
      n.traverse((p) => {
        (p.updateMatrix(), (p.matrixAutoUpdate = !1));
      }),
      n
    );
  }
  const pe = new In(),
    Ca = new r0(),
    Ia = new In();
  let qe,
    S0 = !1;
  const Yo = new Dn();
  function Da(n, f, c = !!f) {
    if (!s.visible) return;
    pe.setFromProjectionMatrix(Ca.multiplyMatrices(n.projectionMatrix, n.matrixWorldInverse));
    const p = (e || a.cinderPhone) && m === 'high' && f ? Us(pe, f, Ia) : null;
    for (const x of gn) x(pe, f, null, p, n);
    if ((qe == null || qe(pe, c, f), (S0 = !0), m === 'high')) {
      Mn(Ve, pe);
      for (const x of yt)
        (Yo.center.copy(x.mesh.position),
          (Yo.radius = Math.hypot(x.W, x.H, 1.3)),
          (pe.intersectsSphere(Yo) || (f != null && f.intersectsSphere(Yo))) && T0(x, Ve));
    }
  }
  {
    const n = [
      ['pine', Ro],
      ['maple', de],
      ['bare', Ko],
    ];
    i && n.push(['birch', i.birches]);
    for (const [f, c] of n) {
      const p = (u) => Vs(Rs(f, u));
      if (i && f !== 'pine') {
        const u = (F) => {
          const { wood: N, crown: g } = i.winterTree(F, f),
            M = { cast: F !== 'low', receive: F !== 'low' },
            E = ee(N, l.vc, c, M);
          return (g && E.add(ee(g, f === 'birch' ? i.goldLeaves : i.leaves, c, M)), Vo(E, 0));
        };
        D(s, { high: () => u('high'), mid: () => u('mid'), low: () => u('low') });
        continue;
      }
      const x = (u) =>
        i && f === 'pine'
          ? Vo(ee(i.firCrown(u), i.needles, c, { cast: !0, receive: !0 }), 0)
          : Vo(B0(p(u), l.vc, c, { outline: vo }), 0, a.chibiSnow && f === 'pine' && u === 'high');
      D(s, {
        high: () => x('high'),
        mid: () => x('mid'),
        low: () => Vo(ee(p('low'), l.vc, c, { cast: !1 }), 0),
      });
    }
  }
  for (const n of [...Ro, ...de, ...Ko]) {
    const f = typeof n.s == 'number' ? n.s : 1;
    T(n.p[0], n.p[2], 1.25 * f, 4.2 * f);
  }
  yield;
  {
    let n = 0,
      f = 0;
    for (; n < (Xt ? 61 : 30) && f++ < 3e3;) {
      const c = Xt ? -78 + r() * 156 : -54 + r() * 108,
        p = -33 + r() * (Xt ? 123 : 88),
        x = Math.min(0.45 + r() * 1.2, Ye(c, p, 1) / 1.45);
      if (!Xe(c, p, x, 3.4 + x)) continue;
      (($o(c, p) > 0.5 || r() < 0.4 ? fe : Ce).push({
        p: [c, x * 0.3, p],
        r: [r(), r() * 6, r() * 0.4],
        s: [x * (1 + r() * 0.4), x * (0.7 + r() * 0.4), x * (1 + r() * 0.3)],
        c: Qo(0.85, 1.05),
      }),
        x > 0.6 ? P(c, p, x * 0.95) : J(c, p, x),
        n++);
    }
    for (let c = 0; c < 60; c++) {
      const p = r() < 0.33 ? 0 : r() < 0.5 ? 1 : 2,
        x = p === 0 ? -60 - r() * 22 : p === 1 ? 61 + r() * 22 : -80 + r() * 160,
        u = p === 2 ? 60 + r() * 22 : -25 + r() * 105,
        F = Math.min(0.8 + r() * 1.8, Ye(x, u, 2) / 1.15),
        N = { p: [x, F * 0.3, u], r: [r(), r() * 6, r() * 0.3], s: [F, F * 0.8, F * 1.1], c: Qo(0.85, 1.05) };
      G.some((g) => Math.hypot(x - g.x, u - g.z) < g.r + F) || (Xt && je(x, u)) || fe.push(N);
    }
  }
  const La = (...n) => Vo(ee(...n), 0);
  (yield,
    Ts({ root: s, variant: D, instancedChunks: La, art: fo, plain: Ce, snow: fe, den: dn, B: o, vc: l.vc }));
  for (const n of [...Ce, ...fe, ...dn]) T(n.p[0], n.p[2], Math.max(n.s[0], n.s[2]) * 0.95, n.s[1] * 1.1);
  {
    const n = [],
      f = [...Ro, ...de, ...Ko, ...Ce, ...fe].filter((x) => je(x.p[0], x.p[2]));
    for (const x of f) {
      const [u, , F] = x.p;
      if (r() < 0.45 || $o(u, F) < 0.25) continue;
      const N = Math.PI * (0.65 + r() * 0.5),
        g = 0.9 + r() * 0.5,
        M = u + Math.cos(N) * g,
        E = F + Math.sin(N) * g;
      if (Lo(M, E) < 3.4 || me(M, E, 0.8) || Co(M, E, 1.2)) continue;
      let K = !1;
      for (const [Y, tt] of [...Zn, ...jn]) Math.hypot(M - Y, E - tt) < 2.5 && (K = !0);
      K ||
        n.push({
          p: [M, 0, E],
          r: [0, -N + r() * 0.6, 0],
          s: [0.9 + r() * 0.7, 0.22 + r() * 0.12, 0.6 + r() * 0.3],
        });
    }
    const c = (x, u, F = 16777215) => {
        const N = () => new At(1, x, u, 0, Math.PI * 2, 0, Math.PI / 2);
        return mo([
          { g: N(), c: F },
          { g: N(), m: xt([0.75, 0, 0.2], null, [0.6, 0.8, 0.7]), c: F },
          { g: N(), m: xt([-0.7, 0, -0.15], null, [0.55, 0.7, 0.6]), c: F },
        ]);
      },
      p = Kt(14081508);
    (D(s, {
      high: () => Vo(B0(c(10, 5, p.color), l.vc, n, { cast: !1, receive: !0, outline: vo }, Kn), 0),
      mid: () =>
        B0(
          c(7, 3, p.color),
          l.vc,
          n.filter((x, u) => x.p[2] === -35.6 || u % 3 !== 0),
          { cast: !1, receive: !0, outline: vo },
          48,
        ),
      low: null,
    }),
      o.addLow(
        c(6, 2),
        n.filter((x) => x.p[2] === -35.6).map((x) => ({ ...x, c: 14081508 })),
      ));
  }
  {
    const n = [];
    let f = 0;
    for (; n.length < 720 && f++ < 8e3;) {
      f % 512 === 0 && (yield);
      const x = -80 + r() * 160,
        u = -33 + r() * 125;
      if (
        r() < $o(x, u) * 0.8 ||
        Lo(x, u) < 3 ||
        Math.hypot(x - to.x, u - to.z) < 11 ||
        Math.hypot(x - Qt.x, u - Qt.z) < 12 ||
        Math.hypot(x - Vt.x, u - Vt.z) < Vt.r + 0.7 ||
        Co(x, u, 0.4) ||
        Se(x, u) < 0.5 ||
        Bo.some(([g, M]) => Math.hypot(x - g, u - M) < 4.5) ||
        ro(x, u) < so + 0.3 ||
        me(x, u, 0.3)
      )
        continue;
      let F = !1;
      for (const g of z)
        if (Math.hypot(x - g.x, u - g.z) < g.r + 0.2) {
          F = !0;
          break;
        }
      if (F) continue;
      const N = [10194773, 11901532, 8355148, 12757096, 9335880];
      n.push({ p: [x, 0, u], r: [0, r() * 6, 0], s: 0.7 + r() * 0.7, c: N[(r() * N.length) | 0] });
    }
    for (let x = n.length - 1; x >= 0; --x) {
      const [u, , F] = n[x].p;
      Math.hypot(u - Ut[0], F - Ut[1]) < 7.65 && n.splice(x, 1);
    }
    const c = [];
    for (let x = 0; x < 5; x++) {
      const u = (x / 5) * Math.PI * 2;
      c.push({
        g: new Gt(0.045, 0.6 + (x % 2) * 0.2, 3),
        m: xt([Math.cos(u) * 0.08, 0.3, Math.sin(u) * 0.08], [Math.sin(u) * 0.35, 0, -Math.cos(u) * 0.35]),
      });
    }
    const p = [];
    for (let x = 0; x < 3; x++) {
      const u = (x / 3) * Math.PI * 2;
      p.push({
        g: new Gt(0.05, 0.62 + (x % 2) * 0.2, 3, 1, !0),
        m: xt([Math.cos(u) * 0.08, 0.31, Math.sin(u) * 0.08], [Math.sin(u) * 0.35, 0, -Math.cos(u) * 0.35]),
      });
    }
    D(s, {
      high: () => Vo(ee(mo(c), l.plain, n, { cast: !1 }, Kn), 0),
      mid: () => ee(mo(p), l.plain, n, { cast: !1 }, 48),
      low: null,
    });
  }
  yield;
  const z0 = (n) => {
    const f = [],
      c = new jt(7568006),
      p = new jt(6252146),
      x = new jt(13226972),
      u = new jt(12043215),
      F = (E, K, Y, tt, kt, Et = 1, Q = 1, it = 0.55, O = 9) => {
        const I =
            n === 'high'
              ? new Gt(Y, tt, O, 5, !0)
              : n === 'mid'
                ? new Gt(Y, tt, O, 3, !0)
                : new Gt(Y, tt, Math.max(5, O - 3), 2, !0),
          $ = I.attributes.position;
        for (let h = 0; h < $.count; h++) {
          const b = $.getX(h),
            A = $.getY(h),
            _ = $.getZ(h),
            B = (A + tt / 2) / tt;
          if (B > 0.99) {
            $.setXYZ(h, b + (_0(1, 2, 3, kt) - 0.5) * Y * 0.25, A, _);
            continue;
          }
          const et = _0(b, A, _, kt),
            ht = _0(b, A, _, kt + 9),
            H = 0.78 + et * 0.44;
          $.setXYZ(h, b * H, A + (ht - 0.5) * tt * 0.09 * (1 - B), _ * H);
        }
        (I.translate(0, tt / 2 - 1.5, 0), I.rotateY(kt));
        const Z = tt;
        f.push({
          g: I,
          m: xt([E, 0, K], null, [Et, 1, Q]),
          flat: !0,
          f: (h, b, A, _, B, et, ht, H) => {
            const mt = (b + 1.5) / Z,
              lt = on(ht, kt | 0, 5);
            mt > it + (lt - 0.5) * 0.14 && B > 0.15 ? H.copy(lt < 0.5 ? x : u) : H.copy(lt < 0.5 ? c : p);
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
    ].forEach(([E, K, Y, tt], kt) => F(E, K, Y, tt, 11 + kt * 3.1, 1.35, 0.85));
    for (let E = -84, K = 0; E <= 84; E += 12, K++)
      F(E + (K % 2) * 3, -52 - (K % 3) * 1.5, 9, 9 + ((K * 7) % 6), 40 + K * 1.7, 1.3, 0.9, 0.62, 7);
    for (const E of [-1, 1])
      (F(E * (Xt ? 89 : 72), -40, 13, 24, 7 + E, 1, 1.1, 0.62, 8),
        F(E * (Xt ? 98 : 82), -27, 12, 18, 13 + E, 1, 1.2, 0.62, 8),
        F(E * 66, -52, 11, 20, 17 + E, 1, 1, 0.6, 7));
    for (let E = -16; E <= 112; E += 16)
      (F((Xt ? -108 : -96) - (E % 3) * 3, E, 16, 15 + ((E * 7) % 9), 31 + E, 1, 1.4, 0.58),
        F((Xt ? 108 : 97) + (E % 4) * 2, E + 6, 16, 14 + ((E * 5) % 10), 57 + E, 1, 1.4, 0.58));
    for (let E = -90; E <= 90; E += 17)
      F(
        E + ((E * 3) % 5),
        (Xt ? 124 : 98) + ((E * 7) % 6),
        17,
        13 + Math.abs((E * 11) % 9),
        83 + E,
        1.4,
        1,
        0.58,
      );
    for (const [E, K, Y, tt, kt, Et] of [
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
      F(E, K, Y, tt, 140 + E * 0.37 + K * 0.11, kt, Et, 0.5, 8);
    const g = mo(f),
      M = new Fo(g, l.vc);
    return ((M.name = 'mountains'), (M.receiveShadow = !1), (M.castShadow = !1), M);
  };
  D(s, { high: () => z0('high'), mid: () => z0('mid'), low: () => z0('low') });
  {
    const n = new zo(1, 1, 1),
      f = Kt(10130053);
    (o.addInst(n, f, Re, { outline: vo }),
      o.addLow(
        n,
        Re.map((c) => ({ ...c, c: 10130053 })),
        Ft,
      ));
  }
  (yield,
    i == null ||
      i.dress({
        B: o,
        M: l,
        matBetween: Ot,
        mat4: xt,
        mergeGeos: mo,
        smallFire: Ue,
        lamp: $t,
        lamps: qt,
        glowWarm: Bt,
        shadowBlobs: L,
        makeBanner: Pe,
        flames: We,
        roads: X0,
        span: Ae,
        fires: Ze,
        onBridge: Wn,
        inWater: Co,
        roadDist: Lo,
        pines: Ro,
        bares: Ko,
        autumns: de,
        bridges: _e,
        ice: { stream: yo, width: so, pond: Vt, distance: ro },
      }));
  const te = (() => {
      {
        for (let n = 0; n < 1500 * 4; n++) r();
        return Qs({
          THREE: I0,
          root: s,
          onDetail: S,
          rng: go,
          emitters: [
            ...no.map((n) => [n.x - n.nx * 1.2, n.id === 'main' ? 8.6 : 7.4, n.z - n.nz * 1.2]),
            [-16.6, 9.5, -2.2],
            [-2.2, 9.5, -16.6],
            ...[15, 30, 62, 78, 112, 135, -25].map((n) => [
              Yt.x + Math.cos((n * Math.PI) / 180) * (Yt.r - 0.6),
              0.4,
              Yt.z + Math.sin((n * Math.PI) / 180) * (Yt.r - 0.6),
            ]),
          ],
          level: a.storm,
          flakeScale: i ? 0.58 : 1,
        });
      }
    })(),
    ue = [We.outer, We.mid, We.core].map((n, f) => {
      const c = new W0(ma, n, Math.max(1, qo[f].length));
      return (
        (c.count = qo[f].length),
        (c.castShadow = !1),
        (c.frustumCulled = !1),
        c.setColorAt(0, new jt(1, 1, 1)),
        (c.name = 'flames-' + f),
        s.add(c),
        c
      );
    }),
    wn = new r0(),
    Je = new Ao(),
    Ke = new Ao(),
    Qe = new aa(),
    oe = new jt();
  function Mn(n, f) {
    for (let c = 0; c < 3; c++) {
      const p = ue[c],
        x = qo[c];
      let u = 0;
      for (let F = 0; F < x.length; F++) {
        const N = x[F];
        if (N.grp && !N.grp.visible) continue;
        const g = N.flare ? N.flare() : 0,
          M = 1 + 0.7 * g;
        if (
          f &&
          (Yo.center.set(N.x, N.y, N.z), (Yo.radius = N.sx * M * (4 + g) + 1.1), !f.intersectsSphere(Yo))
        )
          continue;
        const E =
          Math.sin(n * 11 + N.ph) * 0.5 +
          Math.sin(n * 17.3 + N.ph * 2) * 0.3 +
          Math.sin(n * 5.1 + N.ph) * 0.2;
        (Je.set(N.x, N.y, N.z),
          Qe.setFromAxisAngle(Q0, n * N.spin + N.ph),
          Ke.set(N.sx * M * (1 - E * 0.06), N.sx * M * (1 + E * 0.16 + 0.2 * g), N.sx * M * (1 - E * 0.06)),
          p.setMatrixAt(u, wn.compose(Je, Qe, Ke)),
          bn(p, u++, c, N, g));
      }
      ((p.count = u),
        (p.visible = u > 0),
        u && ((p.instanceMatrix.needsUpdate = !0), (p.instanceColor.needsUpdate = !0)));
    }
  }
  function bn(n, f, c, p, x) {
    (c === 2 ? oe.setRGB(1 + 0.667 * x, 1 - 0.41 * x, 1 - 0.56 * x) : oe.setRGB(1, 1, 1),
      p.tint && oe.setRGB(oe.r * p.tint[0], oe.g * p.tint[1], oe.b * p.tint[2]),
      n.setColorAt(f, oe));
  }
  const P0 = (() => {
    const n = new o0(
      [
        [0, 0],
        [0.56, 0.22],
        [0.42, 0.85],
        [0, 1.5],
      ].map(([c, p]) => new So(c, p)),
      5,
    );
    let f = null;
    return {
      geo: n,
      get built() {
        return !!f;
      },
      meshes() {
        return (
          f ||
          ((f = [0, 2].map((c) => {
            const p = new W0(n, ue[c].material, Math.max(1, qo[c].length));
            return (
              (p.count = 0),
              (p.castShadow = !1),
              (p.frustumCulled = !1),
              p.setColorAt(0, new jt(1, 1, 1)),
              (p.name = 'flames-lo-' + c),
              s.add(p),
              p
            );
          })),
          U.set(n, () => m === 'low'),
          f)
        );
      },
    };
  })();
  for (const n of ue) U.set(n.geometry, () => m !== 'low');
  const vn = { mid: 72, low: 58 },
    Aa = [0, 1, 2],
    Ea = [0, 2];
  function yn(n, f, c, p) {
    const x = vn[m] * vn[m],
      u = f ? f.x : 0,
      F = f ? f.z : 0;
    for (let N = 0; N < c.length; N++) {
      const g = c[N],
        M = p[N],
        E = qo[M];
      let K = 0;
      for (let Y = 0; Y < E.length; Y++) {
        const tt = E[Y];
        if (tt.grp && !tt.grp.visible) continue;
        const kt = tt.x - u,
          Et = tt.z - F;
        if (kt * kt + Et * Et > x) continue;
        const Q = tt.flare ? tt.flare() : 0,
          it = 1 + 0.7 * Q,
          O =
            Math.sin(n * 11 + tt.ph) * 0.5 +
            Math.sin(n * 17.3 + tt.ph * 2) * 0.3 +
            Math.sin(n * 5.1 + tt.ph) * 0.2;
        (Je.set(tt.x, tt.y, tt.z),
          Qe.setFromAxisAngle(Q0, n * tt.spin + tt.ph),
          Ke.set(
            tt.sx * it * (1 - O * 0.06),
            tt.sx * it * (1 + O * 0.16 + 0.2 * Q),
            tt.sx * it * (1 - O * 0.06),
          ),
          g.setMatrixAt(K, wn.compose(Je, Qe, Ke)),
          bn(g, K, M, tt, Q),
          K++);
      }
      ((g.count = K),
        (g.instanceMatrix.needsUpdate = !0),
        g.instanceColor && (g.instanceColor.needsUpdate = !0));
    }
  }
  (S.push((n) => {
    const f = n === 'low';
    for (let c = 0; c < 3; c++) ((ue[c].visible = !f), n === 'high' && (ue[c].count = qo[c].length));
    if (f || P0.built) for (const c of P0.meshes()) c.visible = f;
  }),
    yield);
  function* kn() {
    const n = new ce();
    return (
      (n.name = 'scenery'),
      (n.matrixAutoUpdate = !1),
      yield* o.build(n, l.vc, e || a.cinderPhone),
      (qe = us(n, !1, a.cinderPhone || e)),
      n
    );
  }
  const _a = m === 'low' ? null : yield* kn();
  (D(s, {
    high: () => _a || kn(),
    mid: 'high',
    *low() {
      const n = new ce();
      return (
        (n.name = 'scenery-low'),
        yield* o.buildLow(
          n,
          new Map([
            [l.crate, 9069632],
            [l.plank, 8148534],
            [l.lattice, 13152390],
            [l.door, 7222308],
            [ln.plaque, 2043480],
            [ln.lantern, 14172202],
          ]),
          l.vc,
        ),
        n
      );
    },
  }),
    yield);
  const Fa = ra(ao, z, C);
  function T0(n, f) {
    const c = n.geo.attributes.position.array,
      p = n.geo.attributes.normal.array,
      x = n.base,
      u = 0;
    if (n.wave) return n.wave(f, u);
    const F = n.nx + 1,
      N = n.ny + 1;
    for (let g = 0; g < N; g++)
      for (let M = 0; M < F; M++) {
        const E = (g * F + M) * 3,
          K = x[E],
          Y = x[E + 1],
          tt = Math.abs(K) / n.W,
          kt =
            Math.sin(f * 2.4 + n.seed - tt * 4 + Y * 0.45) * 0.34 +
            Math.sin(f * 3.9 + n.seed * 2 - tt * 7 + Y * 0.9) * 0.1;
        c[E + 2] = (kt * (1 + 0.88 * u) + 0.08 * u) * tt * (0.6 + 0.4 * (-Y / n.H));
      }
    for (let g = 0; g < N; g++)
      for (let M = 0; M < F; M++) {
        const E = (g * F + M) * 3,
          K = M > 0 ? M - 1 : M,
          Y = M < n.nx ? M + 1 : M,
          tt = g > 0 ? g - 1 : g,
          kt = g < n.ny ? g + 1 : g,
          Et = (g * F + K) * 3,
          Q = (g * F + Y) * 3,
          it = (tt * F + M) * 3,
          O = (kt * F + M) * 3,
          I = (c[Q + 2] - c[Et + 2]) / (x[Q] - x[Et]),
          $ = (c[O + 2] - c[it + 2]) / (x[O + 1] - x[it + 1]),
          Z = Math.sqrt(I * I + $ * $ + 1);
        ((p[E] = -I / Z), (p[E + 1] = -$ / Z), (p[E + 2] = 1 / Z));
      }
    ((n.geo.attributes.position.needsUpdate = !0), (n.geo.attributes.normal.needsUpdate = !0));
  }
  const Oa = Cs(s, qt, i ? 0.52 : 1);
  let Ve = 0,
    Sn = null,
    zn = 'battle';
  function C0(n, f, c, p = zn) {
    ((Ve = f),
      (Sn = c),
      (zn = p),
      i == null || i.update(f, c, p),
      Rt && c && Rt.set(c.x, 1.28, c.z),
      Oa(f, Eo, 0.28),
      Tt && ((ko && m === 'low' && Tt.light()) !== co ? Ho() : co && Tt.bake()),
      m === 'high' ? S0 || Mn(f) : m === 'mid' ? yn(f, c, ue, Aa) : yn(f, c, P0.meshes(), Ea));
    for (let x = 0; x < ut.length; x++) {
      const u = ut[x],
        F =
          Math.sin(f * 9.3 + u.ph) * 0.5 +
          Math.sin(f * 14.7 + u.ph * 1.7) * 0.3 +
          Math.sin(f * 3.1 + u.ph) * 0.2;
      u.light.intensity = u.base * (1 + F * u.amt);
    }
    for (let x = 0; x < It.length; x++) {
      const u = It[x];
      ((u.o.rotation.z = Math.sin(f * 1.3 + u.ph) * 0.04),
        (u.o.rotation.x = Math.sin(f * 0.9 + u.ph * 2) * 0.03));
    }
    if (m === 'high') {
      if (!S0) for (const x of yt) T0(x, f);
    } else {
      const x = m === 'mid' ? 70 : 55,
        u = c ? c.x : 0,
        F = c ? c.z : 0;
      for (let N = 0; N < yt.length; N++) {
        const g = yt[N],
          M = g.x - u,
          E = g.z - F;
        (M * M + E * E < x * x || !g.waved) && (T0(g, f), (g.waved = !0));
      }
    }
    te.update
      ? te.update(n, f, c, p)
      : ((te.uniforms.uTime.value = f), c && te.uniforms.uFocus.value.copy(c));
    for (let x = 0; x < Jo.length; x++) Jo[x].update(n, f);
    (Mo && Mo.update && Mo.update(n, f, c), k0 && k0.update(n, f, c));
    for (let x = 0; x < Ie.length; x++) Ie[x].update(n, f);
  }
  for (const n of Jo) n.setHealth(1);
  Pt = !0;
  function $a(n, f, c) {
    const p = n.built[f];
    p &&
      p.traverse((x) => {
        x.geometry && c.set(x.geometry, !0);
      });
  }
  function Ba() {
    const n = new Map(),
      f = new Map();
    for (const c of w) {
      const p = k(c, m);
      for (const x in c.built) $a(c, x, x === p ? n : f);
    }
    for (const [c, p] of U) (p() ? n : f).set(c, !0);
    for (const c of f.keys()) n.has(c) || c.dispose();
    for (const c in q) (co || q[c] !== gt.map) && q[c].dispose();
  }
  function Pn(n) {
    m = n;
    for (const f of w) $e(ot(f, n));
    for (const f of S) f(n);
    (Ho(), i == null || i.setDetail(n));
  }
  function Na(n) {
    n === m || !E0.includes(n) || (Pn(n), Ba(), C0(0, Ve, Sn));
  }
  return (
    Pn(m),
    C0(0, 0, null),
    {
      bounds: { ...ao },
      circles: z,
      boxes: C,
      resolve: Fa,
      roads: X0.map((n) => n.map((f) => f.slice())),
      trails: Xt ? l0 : void 0,
      wallZ: null,
      wall: Gn.map((n) => n.slice()),
      isle: { x: Yt.x, z: Yt.z, r: Yt.r, R: Yt.R },
      bridges: Zo.map((n) => n.map((f) => f.slice())),
      safeZone: { x: to.x, z: to.z, r: to.r },
      spots: JSON.parse(JSON.stringify(ie)),
      shopSpots: xn.map((n) => ({ ...n })),
      kingSpots: ke.map((n) => ({ ...n, element: H0[n.type] })),
      campSpots: se.map((n) => ({ ...n, mobs: n.mobs.map((f) => f.slice()) })),
      ambientEmitters: he.map((n) => ({ ...n })),
      fires: Ze,
      update: C0,
      cullTrees: Da,
      ...!Eo,
      gates: Jo.map((n) => ({ ...n.point })),
      gateEmitters: ga,
      setGateHealth(n, f) {
        const c = Jo[n];
        c && c.setHealth(f);
      },
      gateHit(n, f) {
        const c = Jo[n];
        c && c.hit(f);
      },
      spawns: Ie.map((n) => ({ x: n.x, z: n.z, lane: n.lane })),
      setSpawnActive(n, f, c = !1) {
        const p = Ie[n];
        (p && ((p.on = !!f), (p.incoming = c)), i == null || i.setLane(n, f, c));
      },
      *prepareDetail(n) {
        if (n === m || !E0.includes(n)) return;
        for (const c of w) (yield* ot(c, n, !0), yield);
        Mo && (yield* Mo.prepareDetail(n));
        const f = yield* pt(n);
        return {
          texture: f === gt.map ? null : f,
          surfaces: [
            [ft, gt],
            [dt, Dt],
          ],
        };
      },
      setDetail: Na,
      setDirect(n) {
        ((n = !!n), n !== ko && ((ko = n), Ho()));
      },
      getDetail: () => m,
      setStorm(n) {
        te.setLevel && te.setLevel(n);
      },
      stormFog: te.stormFog,
    }
  );
}
export {
  X as C,
  w0 as CJK,
  rr as FORECOURT,
  da as GATE_FRONT_DEPTH,
  Po as LANE_CLEAR,
  p0 as SPAWN_CLEAR,
  a0 as TB_COURT_R,
  si as WALK_MARGIN,
  Wt as boxGeo,
  ii as buildWorld,
  Nr as buildWorldSteps,
  oo as canvasTex,
  vt as cylY,
  on as hash2,
  ee as instancedChunks,
  B0 as instancedChunksHull,
  ri as laneClearanceReport,
  eo as makeCanvas,
  xt as mat4,
  Ot as matBetween,
  mo as mergeGeos,
  _r as pineGeo,
  ai as prepareWorld,
  na as rockGeo,
};
