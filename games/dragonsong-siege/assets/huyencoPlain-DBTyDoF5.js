import {
  G as L,
  a as p,
  P as dt,
  M as Z,
  i as xt,
  aF as bt,
  c as Ht,
  e as wt,
  B as Y,
  n as Nt,
  S as Lt,
  az as Ot,
  aI as ut,
  E as It,
  b as St,
} from './three.module-DmVVhVvg.js';
import { m as _t } from './resolve-C556_1NC.js';
import {
  M as Bt,
  aa as y,
  ab as j,
  ac as J,
  ad as tt,
  C as S,
  ae as d,
  af as V,
  ag as Tt,
  Q as k,
  ah as O,
  ai as Dt,
  aj as Kt,
  ak as Wt,
} from './map-BTntZ7Ml.js';
const c = Bt.huyenco,
  M = Math.PI / 2,
  I = Math.SQRT1_2,
  $ = [13780271, 3900118, 4173391, 14725690],
  z = tt.map(([m, E]) => [1, 2, 3, 4].map((l) => [k + m * l, k + E * l])),
  x = (m) => (m - k) * S,
  Xt = (m, E, l) => Math.max(E, Math.min(l, m)),
  _ = (m) => ((m.rotation.x = -Math.PI / 2), m);
function Ut(m = [], E = []) {
  return {
    violations: [],
    checked: {
      circles: m.length,
      boxes: E.length,
      lanes: c.LANES.length,
      gateRoutes: 0,
      zones: 0,
      shops: c.SHOPS.length,
    },
  };
}
function Zt(m, E = {}) {
  const l = new L();
  ((l.name = 'huyenco-plain'), m.add(l));
  const v = (t, o) => new ut({ color: t, ...o }),
    w = (t, o = l) => ((t.receiveShadow = !0), o.add(t), t),
    P = c.BOUNDS,
    g = P.maxX - y,
    Mt = v(3812386);
  for (const [t, o, e, s] of [
    [0, -(y + g / 2), P.maxX * 2, g],
    [0, y + g / 2, P.maxX * 2, g],
    [-(y + g / 2), 0, g, y * 2],
    [y + g / 2, 0, g, y * 2],
  ])
    w(_(new p(new dt(e, s), Mt))).position.set(t, 0, o);
  const ot = new Z({ color: 1707013 }),
    et = w(_(new p(new dt(y * 2, y * 2), ot)));
  ((et.position.y = -3.6), (et.receiveShadow = !1));
  {
    const e = Math.sqrt(18.159999999999968),
      s = v(6966308);
    for (let r = 0; r < 4; r++) {
      const a = new xt();
      (a.moveTo(22.5, 22.5),
        a.lineTo(22.5, e),
        a.absarc(0, 0, 22.9, Math.atan2(e, 22.5), Math.atan2(22.5, e), !1),
        a.lineTo(22.5, 22.5));
      const i = w(_(new p(new bt(a, 24), s)));
      ((i.rotation.z = r * M), (i.position.y = 0.01));
    }
  }
  const st = w(new p(new Ht(j.r - 0.1, j.r, 2.2, 32), v(2759186)));
  ((st.position.y = 1.1), (st.castShadow = !0));
  const at = new Z({ color: 16761962 }),
    yt = w(new p(new wt(0.9, 20, 14), at));
  yt.position.y = 3.4;
  const B = c.GATES.slice(0, J).map((t, o) => {
      const e = v($[o], { emissive: $[o], emissiveIntensity: 0.25 }),
        s = w(new p(new Y(t.nz ? t.halfWidth * 2 : 0.5, 2.6, t.nx ? t.halfWidth * 2 : 0.5), e));
      return (s.position.set(t.x + t.nx * 0.2, 1.3, t.z + t.nz * 0.2), { m: s, mat: e, hit: 0 });
    }),
    D = c.LANES.map((t, o) => {
      const [e, s] = t.pts[0],
        [r, a] = tt[o],
        i = new Z({ color: $[o] });
      w(new p(new Y(r ? 0.8 : 9, 3, a ? 0.8 : 9), v(1839628))).position.set(e + r * 2.6, 1.5, s + a * 2.6);
      const u = w(new p(new wt(0.5, 10, 8), i));
      return (u.position.set(e + r * 2, 3.4, s + a * 2), (u.visible = !1), { x: e, z: s, lane: o, lamp: u });
    }),
    gt = [4861468, 4007190, 5387296, 3678484, 4532761],
    Rt = new Y(S - 0.4, 0.5, S - 0.4),
    Et = gt.map((t) => v(t)),
    f = Array.from({ length: d }, () => Array(d).fill(null)),
    nt = [];
  for (let t = 0; t < d; t++)
    for (let o = 0; o < d; o++) {
      if (Math.abs(o - k) <= 2 && Math.abs(t - k) <= 2 && !((o === k) != (t === k))) continue;
      const r = { mesh: w(new p(Rt, Et[(o * 3 + t * 5 + ((o * t) % 3)) % 5])), rot: 0 };
      ((f[t][o] = r), nt.push(r));
    }
  const vt = (t, o, e) => {
      (t.mesh.position.set(x(o), -0.25, x(e)), (t.mesh.rotation.y = t.rot));
    },
    rt = () => {
      for (let t = 0; t < d; t++) for (let o = 0; o < d; o++) f[t][o] && vt(f[t][o], o, t);
    };
  rt();
  const T = Tt.a,
    K = Tt.r,
    W = Math.sqrt(K * K - T * T),
    it = T + O * I - 0.2,
    C = new L();
  l.add(C);
  {
    const t = document.createElement('canvas');
    t.width = t.height = 512;
    const o = t.getContext('2d'),
      e = 256 / V[1];
    (o.translate(256, 256), (o.fillStyle = '#432a19'), o.beginPath(), o.arc(0, 0, 256, 0, 7), o.fill());
    for (let a = 0; a < 4; a++)
      (o.save(),
        o.rotate(a * M),
        o.clearRect((-S / 2) * e, -2.5 * S * e, S * e, S * e),
        o.clearRect(it * e, it * e, 14 * e, 14 * e),
        o.restore());
    const s = new Nt(t);
    s.colorSpace = Lt;
    const r = w(_(new p(new Ot(V[0], V[1], 72, 1), new ut({ map: s, alphaTest: 0.5 }))), C);
    r.position.y = -0.01;
  }
  const A = new xt();
  (A.moveTo(T, -T),
    A.lineTo(W, -T),
    A.absarc(0, 0, K, Math.atan2(-T, W), Math.atan2(-W, T), !0),
    A.lineTo(T, -T));
  const b = new It(A, { depth: 0.5, bevelEnabled: !1, curveSegments: 16 });
  (b.rotateX(-Math.PI / 2), b.translate(0, -0.5, 0));
  const zt = [8006172, 4992796, 5584417, 4598042, 6176037, 4861468, 2377308, 4269847],
    R = [];
  for (let t = 0; t < 8; t++) {
    const o = new L(),
      e = w(new p(b, v(zt[t])), o);
    (l.add(o), R.push({ pivot: o, mesh: e, d: t % 4, slot: t < 4 ? 0 : 1 }));
  }
  const X = (t) => {
    ((t.pivot.rotation.y = (1 - t.d) * M), t.mesh.position.set(t.slot * O * I, 0, t.slot * O * I));
  };
  R.forEach(X);
  const n = {
      beat: null,
      base: 0,
      ghosts: [],
      risers: [],
      crisers: [],
      road: null,
      warnT: 0,
      warn0: 0,
      hot: 0,
    },
    q = (t, o) => (t === 'H' ? f[o].map((e, s) => [e, s]) : f.map((e, s) => [e[o], s])),
    Q = (t) => {
      for (const { g: o } of t) o.parent.remove(o);
      t.length = 0;
    };
  function ct(t) {
    if (((n.beat = t), t.type === 'turn')) {
      for (const o of t.lines)
        for (const [e] of q(t.mode, o.i)) {
          const s = e.mesh.clone();
          (l.add(s), n.ghosts.push({ g: s, t: e, L: o }));
        }
      return;
    }
    ((n.road = z.map((o) => o.map(([e, s]) => f[s][e]))),
      z.forEach((o, e) =>
        o.forEach((s, r) => {
          if (r + t.out[e] > 3) {
            const a = n.road[e][r].mesh.clone();
            ((a.visible = !1), l.add(a), n.risers.push({ g: a, slot: o[r + t.out[e] - 4] }));
          }
        }),
      ));
    for (const o of R)
      if (o.slot) {
        const e = new L(),
          s = new p(b, o.mesh.material);
        (e.add(s),
          (e.rotation.y = (1 - o.d) * M),
          (e.visible = !1),
          l.add(e),
          n.crisers.push({ g: e, m: s }));
      }
  }
  function kt(t, o, e) {
    if ((t !== n.beat && ct(t), (n.hot = 1), t.type === 'turn')) {
      C.rotation.y = n.base + t.k[1] * M * o;
      for (let a = 0; a < 2; a++) {
        const i = t.k[a] * M * o;
        for (const h of z) {
          const [u, N] = h[a],
            G = f[N][u],
            [F, U] = Dt(x(u), x(N), i);
          ((G.mesh.position.x = F), (G.mesh.position.z = U), (G.mesh.rotation.y = G.rot + i));
        }
      }
      for (const a of R) a.pivot.rotation.y = (1 - a.d) * M + t.k[a.slot] * M * o;
      for (const a of t.lines) {
        const i = a.k * S * o;
        for (const [h, u] of q(t.mode, a.i))
          t.mode === 'H' ? (h.mesh.position.x = x(u) + i) : (h.mesh.position.z = x(u) + i);
      }
      for (const { g: a, t: i, L: h } of n.ghosts)
        (a.position.copy(i.mesh.position),
          t.mode === 'H'
            ? (a.position.x -= Math.sign(h.k) * S * d)
            : (a.position.z -= Math.sign(h.k) * S * d));
      return;
    }
    const s = -3.2 * (1 - Kt(Xt((e - 0.5) / 0.5, 0, 1))),
      r = Wt(e);
    z.forEach((a, i) => {
      const h = t.out[i] * S * o,
        [u, N] = tt[i];
      a.forEach(([G, F], U) => {
        const pt = n.road[i][U].mesh;
        ((pt.position.x = x(G) + u * h), (pt.position.z = x(F) + N * h));
      });
    });
    for (const {
      g: a,
      slot: [i, h],
    } of n.risers)
      ((a.visible = e > 0.5), a.position.set(x(i), -0.25 + s, x(h)));
    for (const a of R) {
      const i = (a.slot + o) * O * I;
      a.mesh.position.set(i, r[a.slot], i);
    }
    for (const { g: a, m: i } of n.crisers) ((a.visible = e > 0.5), (i.position.y = s));
  }
  function lt(t) {
    if ((t !== n.beat && ct(t), t.type === 'turn')) {
      ((n.base += t.k[1] * M), (C.rotation.y = n.base));
      for (let o = 0; o < 2; o++)
        z.map((s) => f[s[o][1]][s[o][0]]).forEach((s, r) => {
          const [a, i] = z[(r - t.k[o] + 8) % 4][o];
          ((f[i][a] = s), (s.rot += t.k[o] * M));
        });
      for (const o of t.lines)
        q(t.mode, o.i)
          .map(([s]) => s)
          .forEach((s, r) => {
            const a = (r + o.k + d * 2) % d;
            t.mode === 'H' ? (f[o.i][a] = s) : (f[a][o.i] = s);
          });
      for (const o of R) ((o.d = (o.d - t.k[o.slot] + 8) % 4), X(o));
    } else {
      z.forEach((o, e) =>
        n.road[e].forEach((s, r) => {
          const [a, i] = o[(r + t.out[e]) % 4];
          f[i][a] = s;
        }),
      );
      for (const o of R) ((o.slot = 1 - o.slot), X(o));
    }
    (rt(), Q(n.ghosts), Q(n.risers), Q(n.crisers), (n.beat = null));
  }
  const Gt = {
      warn(t) {
        n.warnT = n.warn0 = Math.max(0, +t || 0);
      },
      pose: kt,
      settle: lt,
      rest() {
        (n.beat && lt(n.beat), (n.hot = 0));
      },
      whole() {
        const t = new Set();
        for (let o = 0; o < d; o++)
          for (let e = 0; e < d; e++) {
            const s = f[o][e];
            if (!s) continue;
            if (t.has(s)) return !1;
            t.add(s);
            const r = s.mesh.position;
            if (Math.abs(r.x - x(e)) > 1e-6 || Math.abs(r.z - x(o)) > 1e-6 || Math.abs(r.y + 0.25) > 1e-6)
              return !1;
          }
        return t.size !== nt.length || n.ghosts.length || n.risers.length || n.crisers.length
          ? !1
          : [0, 1].every((o) => new Set(R.filter((e) => e.slot === o).map((e) => e.d)).size === 4);
      },
    },
    ft = [{ x: 0, z: 0, r: j.r }],
    ht = [],
    Pt = _t(P, ft, ht),
    H = c.GATES.map(() => 1),
    At = new St(1707013),
    Ct = new St(16747050);
  function mt(t) {
    n.warnT > 0 && (n.warnT = Math.max(0, n.warnT - t));
    const o = n.hot ? 1 : n.warn0 > 0 && n.warnT > 0 ? 0.25 + 0.75 * (1 - n.warnT / n.warn0) : 0;
    (ot.color.copy(At).lerp(Ct, o),
      B.forEach((e, s) => {
        ((e.hit = Math.max(0, e.hit - t * 3)),
          (e.mat.emissiveIntensity = 0.25 + e.hit),
          (e.m.visible = H[s] > 0),
          (e.m.scale.y = 0.35 + 0.65 * H[s]));
      }),
      at.color.setHex(H[J] > 0 ? 16761962 : 4207658));
  }
  return (
    mt(0),
    {
      bounds: { ...P },
      circles: ft,
      boxes: ht,
      resolve: Pt,
      roads: c.LANES.map((t, o) => c.ROUTES[o][J].map((e) => e.slice())),
      wallZ: null,
      safeZone: { x: 0, z: 0, r: 22 },
      spots: {
        spawn: [c.HERO_SPAWN.x, c.HERO_SPAWN.z],
        elder: c.NPC_SPOTS.elder.slice(),
        captain: c.NPC_SPOTS.captain.slice(),
        teaLady: c.NPC_SPOTS.teaLady.slice(),
        guards: [],
        wallGuards: [],
      },
      shopSpots: c.SHOPS.map((t) => ({ ...t, f: Math.atan2(-t.x, -t.z) })),
      kingSpots: c.KING_SPOTS.map((t) => ({ ...t })),
      campSpots: c.CAMPS.map((t) => ({ ...t, mobs: t.mobs.map((o) => o.slice()) })),
      ambientEmitters: [],
      fires: [],
      update: mt,
      gates: c.GATES.map((t) => ({ x: t.x, y: 1.6, z: t.z })),
      gateEmitters: [],
      setGateHealth(t, o) {
        H[t] = Math.max(0, Math.min(1, +o || 0));
      },
      gateHit(t, o) {
        B[t] && (B[t].hit = Math.min(1.5, 0.6 + (o || 0)));
      },
      spawns: D.map((t, o) => ({ x: t.x, z: t.z, lane: t.lane, index: o })),
      setSpawnActive(t, o) {
        D[t] && (D[t].lamp.visible = !!o);
      },
      setDetail() {},
      setDirect() {},
      getDetail: () => E.tier || 'high',
      floor: Gt,
      objective: () => -1,
    }
  );
}
export { Zt as buildWorld, Ut as laneClearanceReport };
