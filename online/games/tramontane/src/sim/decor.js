// Where trees, rocks, stumps, ferns, posts, tape, flags and spectators stand. Lifted from the original's world worker.
// No random numbers: everything follows from the trail and hash(), so host, guest, worker and tests get the same forest.
// scatter(track) -> { arbres, rochers, petits, piquets, rubans, segments, poteaux, drapeaux, public, panneaux }. Obstacles takes exactly this object.
import { fbm, hash, clamp, smooth } from './noise.js';
import { ROCKS, STUMP, TRUNKS } from './shapes.js';
const rockShape = (kind) => ROCKS[kind];
const CONTOUR = 24,
  TURN = Math.PI * 2,
  trunkAt = (o, s, a, r) => {
    const t = TRUNKS[o],
      e = s / a;
    let i = 0;
    for (; i < t.length - 2 && t[i + 1][0] < e;) i++;
    const n = t[i],
      h = t[i + 1],
      f = Math.max(0, Math.min(1, (e - n[0]) / (h[0] - n[0]))),
      u = (M) => (n[M] + (h[M] - n[M]) * f) * a,
      p = u(1),
      g = u(2),
      y = Math.cos(r),
      b = Math.sin(r);
    return {
      x: p * y + g * b,
      z: -p * b + g * y,
      r: u(3)
    };
  };

function fitTree(o) {
  const s = trunkAt(o.sorte, 0.5, o.taille, o.tour),
    a = trunkAt(o.sorte, 1.05 + 0.12, o.taille, o.tour),
    r = o.matelas ? 0.05 : 0;
  ((o.bas = {
      x: o.x + s.x,
      z: o.z + s.z,
      r: s.r + r
    }),
    (o.haut = {
      x: o.x + a.x,
      z: o.z + a.z,
      r: a.r + r
    }),
    (o.h = 9),
    (o.matiere = o.matelas ? 'mousse' : 'bois'));
}

function fitRock(o, s, a) {
  const t = a(o.x, o.z),
    e = (a(o.x + 0.5, o.z) - a(o.x - 0.5, o.z)) / (2 * 0.5),
    i = (a(o.x, o.z + 0.5) - a(o.x, o.z - 0.5)) / (2 * 0.5),
    n = Math.cos(o.incline ?? 0),
    h = Math.sin(o.incline ?? 0),
    f = Math.cos(o.tour),
    u = Math.sin(o.tour),
    p = o.taille,
    g = new Float32Array(CONTOUR);
  let y = 0;
  for (const [b, M, l] of s) {
    const m = M * n - l * h,
      x = M * h + l * n,
      w = (b * f + x * u) * p,
      z = (-b * u + x * f) * p,
      I = o.y + m * p - t - e * w - i * z;
    if (I < 0.05) continue;
    y = Math.max(y, I);
    const T = ((Math.atan2(z, w) / TURN + 1) % 1) * CONTOUR,
      c = Math.round(T) % CONTOUR,
      d = Math.hypot(w, z);
    g[c] = Math.max(g[c], d);
  }
  for (let b = 0; b < CONTOUR; b++)
    if (!g[b]) {
      let M = 1,
        l = 1;
      for (; M < CONTOUR && !g[(b + CONTOUR - M) % CONTOUR];) M++;
      for (; l < CONTOUR && !g[(b + l) % CONTOUR];) l++;
      g[b] = -(g[(b + CONTOUR - M) % CONTOUR] * l + g[(b + l) % CONTOUR] * M) / (M + l);
    }
  for (let b = 0; b < CONTOUR; b++) g[b] = Math.abs(g[b]);
  return ((o.contour = g), (o.rmax = Math.max(...g)), (o.h = y), (o.sol = t), (o.matiere = 'roche'), o);
}

const woods = (o, s, a, r) => {
  const t = clamp((fbm(s / 160 + 5, a / 160, 3) + 0.42) * 1.7, 0, 1);
  return r ?
    t + (clamp(0.55 + 0.5 * o.a(o.foret, r.s) + 0.35 * fbm(s / 38, a / 38, 2), 0, 1) - t) * smooth(r.dist, 55, 22) :
    t;
};

/** far: also the forest on the hillsides, only for the picture (most of the work) */
function scatter(o, { far = true } = {}) {
  const s = [],
    a = [],
    r = [],
    t = [],
    e = [],
    i = [],
    n = [],
    h = [],
    f = [],
    u = [],
    p = {},
    g = o.boite;
  let y = {};
  const b = (c, d, v, A) => {
      const N = Math.floor((g.x0 - d) / c),
        O = Math.ceil((g.x1 + d) / c),
        R = Math.floor((g.z0 - d) / c),
        q = Math.ceil((g.z1 + d) / c);
      for (let P = R; P < q; P++)
        for (let G = N; G < O; G++)
          A((G + 0.1 + 0.8 * hash(G, P, v)) * c, (P + 0.1 + 0.8 * hash(G, P, v + 1)) * c, (B) =>
            hash(G, P, v + 2 + B),
          );
    },
    M = o.def.vegetal,
    l = M.sortes,
    m = (c) => (c < l[0] ? 0 : c < l[0] + l[1] ? 1 : c < l[0] + l[1] + l[2] ? 2 : 3),
    x = (c, d, v, A, N, O) => {
      const R = m(v(1)),
        q = 0.72 + 0.42 * v(0) ** 0.8,
        P = o.hauteur(c, d, y) - 0.12;
      s.push({
        x: c,
        z: d,
        y: P,
        sorte: R,
        taille: q,
        tour: v(2) * 6.283,
        teinte: v(3),
        pres: N,
        r: 0.33 * q,
        h: 9,
        bord: O,
      });
    };
  (b(3.5, 60, 11, (c, d, v) => {
      if (!o.situer(c, d, p)) return;
      const A = p.s,
        N = p.dist,
        O = o.a(o.demi, A),
        R = N - O,
        q = o.a(o.fete, A);
      if (
        R < 0.95 + 0.7 * Math.abs(o.a(o.releve, A)) ||
        (o.sauts.some((S) => A > S.s - 6 && A < S.s + S.table + 16) && R < 2.4) ||
        ((A < o.depart + 14 || A > o.arrivee - 22) && R < 7)
      )
        return;
      const P = woods(o, c, d, p),
        G =
        clamp(P * 0.72 * (o.a(o.foret, A) > 0.6 ? Math.max(M.arbres, 0.95) : M.arbres), 0, 0.72) *
        (0.34 + 0.66 * smooth(R, 0.8, 6)) *
        (1 - 0.35 * smooth(q, 0.3, 0.9) * smooth(5 - R, 0, 3)),
        B = v(9);
      if (B < G)
        v(8) < 0.13 * M.buissons && R > 1.6 ?
        r.push({
          type: 'jeune_sapin',
          x: c,
          z: d,
          y: o.hauteur(c, d, y) - 0.05,
          taille: 0.45 + v(5) * 0.65,
          tour: v(2) * 6.28,
          teinte: v(3),
        }) :
        x(c, d, v, N, !0, R);
      else if (B > 1 - (0.038 + 0.02 * (1 - P)) * M.rochers && R < 26) {
        const S = 0.35 + v(5) ** 2 * 1,
          C = Math.floor(v(1) * 5);
        if (R < 0.7 + S * 1.2) return;
        a.push({
          x: c,
          z: d,
          y: o.hauteur(c, d, y) - 0.18 * S,
          sorte: C,
          taille: S,
          tour: v(2) * 6.28,
          incline: v(6) * 0.5,
          r: [1.15, 0.85, 0.62, 0.3, 0.85][C] * S,
          h: [1, 1.3, 0.5, 0.25, 0.95][C] * S,
        });
      } else if (M.desert && B > 0.8 && B < 0.8 + 0.075 * M.buissons && R > 1.1)
        r.push({
          type: 'jeune_sapin',
          buisson: !0,
          x: c,
          z: d,
          y: o.hauteur(c, d, y) - 0.05,
          taille: 0.3 + v(5) * 0.35,
          tour: v(2) * 6.28,
          teinte: v(3),
        });
      else if (!M.desert && B > 0.89 && B < 0.917 && P > 0.3 && R > 1.4)
        r.push({
          type: 'souche',
          x: c,
          z: d,
          y: o.hauteur(c, d, y) - 0.08,
          taille: 0.6 + v(5) * 0.5,
          tour: v(2) * 6.28,
          teinte: v(3),
        });
      else if (M.fougeres && B > 0.89 - 0.19 * Math.min(1.8, M.fougeres) && B < 0.89 && P > 0.12 && R < 22)
        for (let S = 0; S < 4; S++) {
          const C = c + (v(20 + S) - 0.5) * 3.6,
            H = d + (v(30 + S) - 0.5) * 3.6;
          o.situer(C, H, p) &&
            p.dist - o.a(o.demi, p.s) > 0.7 &&
            r.push({
              type: 'fougere',
              x: C,
              z: H,
              y: o.hauteur(C, H, y) - 0.02,
              taille: 0.6 + v(40 + S) * 0.8,
              tour: v(50 + S) * 6.28,
              teinte: v(60 + S),
            });
        }
    }),
    far && b(8.6, 400, 71, (c, d, v) => {
      (o.situer(c, d, p) && p.dist < 55) ||
      (v(9) < clamp(woods(o, c, d, null) * 0.95 * M.arbres, 0, 0.88) && x(c, d, v, 100, !1, 50));
    }));
  for (const c of s)
    if (c.pres && c.bord < 3.4 && o.situer(c.x, c.z, p)) {
      const d = o.a(o.k, p.s - 4),
        v = d * p.lat > 0 || Math.abs(d) < 0.012;
      c.matelas = c.bord < 1.7 || (v && c.bord < 3 && hash(c.x * 9, c.z * 9, 4) < 0.7);
    }
  for (const c of [-1, 1]) {
    let d = null;
    for (let v = o.depart - 10; v < o.arrivee + 40; v += 4.6) {
      if (o.a(o.fete, v) < 0.22) {
        d = null;
        continue;
      }
      const N = o.a(o.releve, v) * c,
        O = c * (o.a(o.demi, v) + 1.05 + 0.75 * Math.max(0, N)),
        R = o.point(v, O);
      if (!d) e.push((d = {
        cote: c,
        points: []
      }));
      else {
        const q = d.points.length;
        i.push({
          ax: d.points[q - 3],
          az: d.points[q - 1],
          bx: R.x,
          bz: R.z,
          y: R.y,
          ligne: d,
          i: q / 3 - 1,
          casse: !1,
        });
      }
      (d.points.push(R.x, R.y, R.z),
        t.push({
          x: R.x,
          z: R.z,
          y: R.y,
          tour: R.h,
          r: 0.03,
          h: 1.2,
          mou: !0
        }));
    }
  }
  for (let c = o.depart + 4, d = 0; c < o.arrivee + 30; d++) {
    const v = o.a(o.fete, c),
      A = hash(d, 3, 5) < 0.5 ? -1 : 1,
      N = A * (o.a(o.demi, c) + 1.5 + hash(d, 4, 5) * 0.9 + 0.9 * Math.max(0, o.a(o.releve, c) * A)),
      O = o.point(c, N);
    (h.push({
        ...O,
        s: c,
        haut: 2 + hash(d, 5, 5) * 0.9,
        couleur: hash(d, 6, 5) < 0.78 ? 0 : 1,
        phase: hash(d, 7, 5),
      }),
      (c += v > 0.25 ? 6 + 7 * hash(d, 8, 5) : 34 + 40 * hash(d, 9, 5)));
  }
  for (let c = o.depart + 6, d = 0; c < o.arrivee + 34; c += 1.15, d++) {
    const v = o.a(o.fete, c);
    if (!(v < 0.28 || hash(Math.floor(c / 7), 1, 41) > 0.35 + v * 0.6))
      for (const A of [-1, 1]) {
        if (hash(d, A, 42) > v * 0.62) continue;
        const N =
          A * (o.a(o.demi, c) + 1.75 + 1 * Math.max(0, o.a(o.releve, c) * A) + hash(d, A, 43) ** 1.5 * 3.2),
          O = o.point(c, N);
        (o.situer(O.x, O.z, p) && Math.abs(p.s - c) > 6) ||
        f.push({
          ...O,
          s: c,
          tour: O.h + (A < 0 ? Math.PI / 2 : -Math.PI / 2) + (A < 0 ? 0.6 : -0.6) + (hash(d, A, 44) - 0.5) * 0.7,
          pose: Math.floor(hash(d, A, 45) * 4),
          taille: 0.9 + hash(d, A, 46) * 0.16,
          teint: hash(d, A, 47),
          phase: hash(d, A, 48),
        });
      }
  }
  const w = (c, d) => c.filter((v) => !f.some((A) => Math.abs(A.x - v.x) < d && Math.abs(A.z - v.z) < d));
  for (const c of o.virages)
    if (c.angle > 0.42 && c.rayon < 24) {
      const d = c.de + (c.a - c.de) * 0.55,
        v = -c.sens,
        A = o.point(d, v * (o.a(o.demi, d) + 2 + 0.8 * c.releve));
      u.push({
        ...A,
        s: d,
        sens: c.sens
      });
    }
  for (const c of [o.depart + 5, o.arrivee])
    for (const d of [-1, 1]) {
      const v = o.point(c, d * (o.a(o.demi, c) + 1.35));
      n.push({
        x: v.x,
        z: v.z,
        y: v.y,
        r: 0.42,
        h: 4,
        matiere: 'mousse'
      });
    }
  for (const c of u)
    for (const d of [-0.42, 0.42]) {
      const v = c.h + c.sens * 0.35;
      n.push({
        x: c.x + Math.cos(v) * d,
        z: c.z - Math.sin(v) * d,
        y: c.y,
        r: 0.03,
        h: 1.4,
        mou: !0,
        matiere: 'bois',
      });
    }
  const z = {
      arbres: w(s, 0.8),
      rochers: w(a, 1.4),
      petits: w(r, 0.9),
      piquets: t,
      rubans: e,
      segments: i,
      poteaux: n,
      drapeaux: h,
      public: f,
      panneaux: u,
    },
    I = (c, d) => o.hauteur(c, d, y);
  for (const c of z.arbres) c.pres && c.bord < 14 && fitTree(c);
  const T = [];
  for (const c of z.rochers)(fitRock(c, rockShape(c.sorte), I), c.h > 0.05 && c.h <= 0.28 && T.push(c));
  for (const c of z.petits)
    c.type === 'souche' ?
    (fitRock(c, STUMP, I), (c.matiere = 'bois'), (c.dur = c.h > 0.2)) :
    c.type === 'jeune_sapin' &&
    Object.assign(c, {
      mou: !0,
      r: 0.3 * c.taille,
      h: 3 * c.taille,
      matiere: 'branches'
    });
  for (const c of t) c.matiere = 'bois';
  for (const c of f) Object.assign(c, {
    mou: !0,
    r: 0.24,
    h: 1.7,
    matiere: 'gens'
  });
  return (o.ajouterBosses(T), z);
}

export { scatter, woods };
