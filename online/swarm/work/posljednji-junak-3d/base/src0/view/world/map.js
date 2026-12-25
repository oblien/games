// Height, light settings and the whole map build.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { STONE, TAU, place, shadeColor } from '../kit/matter.js';
import { HALF, MAPS, clamp, rocksOf, seeded } from '../kit/original.js';
import { FireSet, barrel, bonfire, crate, flagPole, lampPost, lantern } from '../kit/props.js';
import { bridgeHeight, bridgeParts, isBridgeMap, nearBridge, toBridge } from './bridge.js';
import { specialPlace } from './buildings.js';
import { GroundPainter, LAND_AUTUMN, LAND_GREEN, LAND_SNOW, LAND_WARM, LAND_WET, roadDistance } from './ground.js';
import { buildBridgeYard } from './landmarks.js';
import { specialPlaces } from './places.js';
import { riverOf } from './river.js';
import { ROOF_RED, ROOF_SLATE, boulder, cottage, grassTuft, leafTree, mountainRow, pineTree, rockGroup, ruinWall, stoneTower, stoneWall, tent } from './scenery.js';

export function heightOf(t) {
  let e = t.quest?.id ?? 0,
    n = t.quest ? MAPS[e] : void 0,
    r = (n?.mission === 'fires' ? n.stops : []).map((o) => [o.x, o.y]),
    a = (o, l) => {
      let d =
        -0.028 * l +
        8 * Math.sin(o * 0.0094 + e) * Math.cos(l * 0.0124) +
        7 * Math.sin(o * 0.005 + l * 0.005) +
        2.4 * Math.cos(l * 0.026 + o * 0.021);
      for (let [c, h] of r) d += 33 * Math.exp(-((o - c) ** 2 + (l - h) ** 2) / 20622);
      return (
        isBridgeMap(e) && (d = bridgeHeight(o, l, d)),
        d - clamp((Math.max(Math.abs(o) - HALF.x, Math.abs(l) - HALF.y) - 22) / 157) ** 1.4 * 106
      );
    },
    s = n && riverOf(e, n, t.climate === 'snow');
  return s ? (rivers.set(t, s), s.terrain(a)) : a;
}

export function lightOf(t) {
  let e = t.quest ? MAPS[t.quest.id] : null;
  return {
    night: e?.night ?? 0.53,
    mist: { snow: 0.73, rain: 0.53, mist: 0.88, clear: 0.22, wind: 0.36 }[t.climate],
    veil: t.climate === 'mist' ? 0.24 : t.climate === 'snow' ? 0.16 : 0,
    wet: t.climate === 'rain' ? 1 : t.climate === 'mist' ? 0.47 : 0,
    wind: t.climate === 'wind' || t.climate === 'rain' ? 2.03 : 0.86,
    snow: t.climate === 'snow',
    sun: [0.74, 1, (e?.night ?? 0) > 0.38 ? -0.62 : 0.24],
  };
}

export function farScenery(t, e, n) {
  let { world: i, rand: r, y: a } = t;
  i.fixed((s) => mountainRow(s, r, -1460, -475, 570, !0));
  for (let s = 0; s < 4; s++) {
    let o = s % 2 === 0,
      l = s < 2 ? -1 : 1,
      d = o ? 1100 : 730;
    for (let c = -d; c < d; c += 255)
      i.fixed((h) => {
        for (let u = 0; u < 13; u++) {
          let f = c + r() * 255,
            g = 37 + r() ** 1.91 * 176,
            b = o ? f : l * (HALF.x + g),
            p = o ? l * (HALF.y + g) : f,
            m = o && l > 0 ? 0.44 : 1,
            M = (g > 72 ? 59 : 31) + r() * 32;
          h.atPoint(b, a(b, p) - 4, p, r() * TAU, () =>
            boulder(h, r, M, m * (16 + r() * 71), M * 0.95, 7763320, 8094279, n),
          );
        }
        for (let u = 0; u < 15; u++) {
          let f = c + r() * 255,
            g = 66 + r() * 269,
            b = o ? f : l * (HALF.x + g),
            p = o ? l * (HALF.y + g) : f,
            m = 55 + r() * 125;
          (o && l === 1 && g < 170) || h.atPoint(b, a(b, p), p, r() * TAU, () => pineTree(h, m, r, n, 0));
        }
      });
  }
  for (let s = 0; s < 10; s++) {
    let o = -979 + s * 224,
      l = -901 + r() * 102;
    i.fixed((d) =>
      d.atPoint(
        o,
        a(o, l),
        l,
        r() - 0.43,
        () => {
          s % 3 === 1 ? stoneTower(d, e, r, s % 2 === 1, !1) : cottage(d, e, r, r() > 0.42 ? ROOF_RED : ROOF_SLATE, 0);
        },
        1.28,
      ),
    );
  }
}

export function commonPlace(t, e, n, i, r, a) {
  let { world: s, rand: o, y: l, dy: d } = t,
    { x: c, y: h, r: u, kind: f } = n,
    g = (o() - 0.5) * 1.31,
    b = l(c, h);
  (t.shade(c, h, u * 1.92, u * 1.78, 0.77),
    t.shade(c + 4, h + 4, u * 1.17, u * 1.19, 0.83),
    s.fixed((p) => {
      p.atPoint(c, b, h, g, () => {
        switch (f) {
          case 'rock':
            (rockGroup(p, o, u, u * (0.78 + o() * 0.54), d.grass, i),
              r > 0.35 && a % 3 === 0 && p.atPoint(0.45 * u, 0, u * 0.78, -0.18, () => lampPost(p, e, 48)));
            break;
          case 'tower':
            p.at(place(0, -3, 0, 0, 0, 0, u / 35, u / 27, u / 35), () => stoneTower(p, e, o, a % 3 === 2));
            break;
          case 'pine':
            (!i && a % 5 === 0
              ? leafTree(p, 92 + o() * 31, o, r > 0.5 ? 11032617 : 11693336)
              : pineTree(p, 121 + o() * 69, o, i),
              a % 3 === 0 && p.atPoint(11, -1, 8, 0.43, () => pineTree(p, 63 + o() * 25, o, i)),
              r > 0.48 && a % 2 === 0 && p.atPoint(-u * 0.6, 0, u * 0.47, 0, () => lampPost(p, e, 47)));
            break;
          case 'camp':
            p.at(place(0, 0, 0, 0, 0, 0, u / 40), () => tent(p, e));
            break;
          case 'hut':
            p.at(place(0, 0, 0, 0, 0, 0, u / 31, u / 25.1, u / 31), () =>
              cottage(p, e, o, a % 3 === 0 ? ROOF_SLATE : ROOF_RED),
            );
            break;
          case 'ruin':
            (ruinWall(p, o),
              p.atPoint(14, 0, -7, -0.31, () => (a % 2 === 0 ? lampPost(p, e, 68) : flagPole(p, 68))),
              a % 2 && lantern(p, -21, 12, 12, e, 0.95));
            break;
          case 'fire':
            bonfire(p, e);
            break;
          case 'post':
            (lampPost(p, e, 67), p.atPoint(-8, 0, 6, -0.47, () => crate(p, 14)));
            break;
        }
      });
      for (let m = 0; m < 3; m++) {
        let M = TAU * o(),
          x = c + u * 0.98 * Math.cos(M),
          v = h + u * 0.94 * Math.sin(M);
        f === 'fire' ||
          (f === 'hut' && m === 2) ||
          (p.atPoint(x, l(x, v) - 1, v, o(), () =>
            grassTuft(p, o, 6 + o() * 8, i ? 6258545 : m % 2 ? 4347428 : 8814649, m === 1),
          ),
          t.shade(x, v, 16, 13, 0.39));
      }
    }));
}

export function stonePlatform(t, e, n) {
  let { world: i, y: r, rand: a } = t;
  (t.shade(e, n, 105, 105, 0.73, 6706243),
    i.fixed((s) => {
      for (let o = 0; o < 3; o++) {
        let l = [6, 14, 21][o],
          d = 12 + o * 19;
        for (let c = 0; c < l; c++) {
          let h = (TAU * (c + o * 0.5)) / l,
            u = e + Math.sin(h) * d,
            f = n + Math.cos(h) * d;
          s.atPoint(u, r(u, f) - 3.2, f, h, () => {
            s.block(
              0,
              0,
              0,
              (TAU * d) / l - 0.36,
              9 + a() * 0.93,
              18.74,
              shadeColor(10654590, 0.76 + a() * 0.32),
              STONE,
              1.32,
            );
          });
        }
      }
    }));
}

export function buildMap(t, e) {
  let n = e.quest ? MAPS[e.quest.id] : null,
    i = n?.night ?? 0.46,
    r = e.climate === 'snow',
    a = seeded(1876 + (e.quest?.id ?? 61) * 430),
    s = new FireSet(),
    o = r ? LAND_SNOW : n?.tone === 1 ? LAND_WARM : n?.tone === 2 ? LAND_GREEN : n?.tone === 3 ? LAND_AUTUMN : LAND_WET,
    l = t.groundY;
  t.lightBox(0, 0, 0, 1230);
  let d = [-1575, -1250, 3150, 2500],
    c = new GroundPainter(t, d, o, (e.quest?.id ?? 64) * 41431, 3072).meadow(1.3),
    h = n?.roads ?? [
      [
        { x: -940, y: 440 },
        { x: -500, y: -245 },
        { x: 20, y: 0 },
        { x: 570, y: 402 },
        { x: 952, y: -161 },
      ],
      [
        { x: 120, y: -731 },
        { x: 335, y: -413 },
        { x: 20, y: 0 },
        { x: -294, y: 652 },
      ],
    ],
    u = (M) => (M === 0 ? 64 : 42);
  for (let M = h.length - 1; M >= 0; M--) c.road(h[M], u(M), M === 0 ? 0.48 : 0.21);
  farScenery(c, s, r);
  let f = rivers.get(e),
    g = rocksOf(e);
  f && f.build(c, s, -1494, 1494, (M, x) => Math.abs(M) < 1028 && Math.abs(x) < 790);
  let b = isBridgeMap(e.quest?.id);
  if (
    (b && buildBridgeYard(c, s),
    g.forEach((M, x) => {
      let v = specialPlaces.get(M);
      v ? specialPlace(c, s, v, r, f) : bridgeParts.has(M) || commonPlace(c, s, M, r, i, x);
    }),
    n?.mission === 'fires')
  )
    for (let M of n.stops) stonePlatform(c, M.x, M.y);
  n?.mission === 'defend' && stonePlatform(c, n.exit.x, n.exit.y);
  let p = n?.mission === 'fires' ? n.stops : n?.mission === 'defend' ? [n.exit] : [],
    m = (M, x) =>
      (!f || !f.near(M, x)) &&
      (!b || !nearBridge(M, x)) &&
      p.every((v) => (v.x - M) ** 2 + (v.y - x) ** 2 > 77 ** 2) &&
      h.every((v, T) => roadDistance(M, x, v) > u(T) * 0.55);
  for (let M = 0; M < 74; M++) {
    let x = (a() - 0.5) * 1830,
      v = (a() - 0.5) * 1210;
    if (!m(x, v) || p.some((A) => (A.x - x) ** 2 + (A.y - v) ** 2 < 104 ** 2)) continue;
    let T = a() * TAU;
    t.fixed((A) => {
      for (let _ = -2; _ < 2; _++) {
        let E = x + Math.cos(T) * _ * 12 + a() * 11 - 6,
          L = v + Math.sin(T) * _ * 12 + a() * 11 - 6;
        (c.shade(E, L, 20, 18, 0.36),
          A.atPoint(E, l(E, L) - 1, L, T, () => {
            _ % 2
              ? boulder(A, a, 11, 3 + a() * 6, 9, 9670016, 0, r)
              : grassTuft(A, a, 6 + a() * 5, r ? 7041383 : _ ? o.grass : o.accent, _ === 0);
          }));
      }
    });
  }
  for (let M of e.zones) {
    let x = M.kind === 'spring' ? 2461063 : M.kind === 'bog' ? 4470573 : 5251350;
    (c.shade(M.x, M.y, M.r * 1.31, M.r * 1.31, 0.97, x), c.shade(M.x, M.y, M.r, M.r, 0.86, x));
  }
  if (n) {
    let { x: M, y: x } = n.start,
      v = h[0],
      T = v.findIndex((E) => E.x === M && E.y === x),
      A = v[T + 1] ?? v[1],
      _ = Math.atan2(A.y - x, A.x - M);
    if (!b)
      for (let E of [-1, 1]) {
        let L = M - Math.cos(_) * 68 + E * Math.sin(_) * 63,
          y = x - Math.sin(_) * 68 - E * Math.cos(_) * 63;
        g.some((R) => (R.x - L) ** 2 + (R.y - y) ** 2 < (R.r + 22) ** 2) ||
          outside(L, y) > 19 ||
          (t.fixed((R) => {
            R.atPoint(L, l(L, y), y, 0.35 * E, () => {
              E === -1
                ? (barrel(R, 17), R.atPoint(-3, 0, 7, 0.4, () => lampPost(R, s, 54)))
                : (flagPole(R, 77), R.atPoint(0, 1, 13, -0.41, () => crate(R, 14)), lantern(R, 1, 22, 13, s, 0.87));
            });
          }),
          c.shade(L, y, 25, 24, 0.59));
      }
    t.fixed((E) => {
      for (let L = 0; L < 5; L++) {
        let y = n.exit.x + (L - 2) * 83;
        E.atPoint(y, l(y, -711) - 1, -711, 0.06, () => {
          L === 0 || L === 4 ? stoneTower(E, s, a, !1, !1) : stoneWall(E, a, 86, 47, 6, 21);
        });
      }
    });
  }
  return (
    c.sow((M, x) => outside(M, x) < 18 && m(M, x), 1.57),
    c.finish(
      b || f ? 12 : 18,
      b
        ? (M, x) => {
            let { u: v, v: T } = toBridge(M, x);
            return clamp((337 - Math.abs(v)) / 17) * clamp((205 - Math.abs(T - 79)) / 18) * 4.31;
          }
        : f?.bed,
    ),
    s
  );
}

export const rivers = new WeakMap();
export const outside = (t, e) => Math.max(Math.abs(t) - HALF.x, Math.abs(e) - HALF.y);
