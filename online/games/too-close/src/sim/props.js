// Barns, trees, poles, fences: what stands where. The same list on every page, so it never travels.
// Taken from the captured simulation.js. The number above each piece is its line there.
import { CROP, VERGE, createFieldProbe, creekX, creekZ, fieldAt, heightAt, roadDistance, squareAt } from './fields.js';
// 1001
var PROP = (function (e) {
    return (
      (e[(e.Barn = 0)] = `Barn`),
      (e[(e.Silo = 1)] = `Silo`),
      (e[(e.House = 2)] = `House`),
      (e[(e.Tree = 3)] = `Tree`),
      (e[(e.Pole = 4)] = `Pole`),
      (e[(e.Fence = 5)] = `Fence`),
      (e[(e.Bale = 6)] = `Bale`),
      (e[(e.Tower = 7)] = `Tower`),
      (e[(e.Pump = 8)] = `Pump`),
      (e[(e.Shed = 9)] = `Shed`),
      (e[(e.Bin = 10)] = `Bin`),
      (e[(e.Tank = 11)] = `Tank`),
      (e[(e.Wash = 12)] = `Wash`),
      (e[(e.Elevator = 13)] = `Elevator`),
      (e[(e.Church = 14)] = `Church`),
      e
    );
  })({});
// 1021
var TREE = (function (e) {
    return (
      (e[(e.Cottonwood = 0)] = `Cottonwood`),
      (e[(e.Oak = 1)] = `Oak`),
      (e[(e.Cedar = 2)] = `Cedar`),
      (e[(e.Dead = 3)] = `Dead`),
      (e[(e.Willow = 4)] = `Willow`),
      e
    );
  })({});
// 1031
var BREAK_DISTANCE = {
    0: 37,
    1: 27,
    2: 30,
    3: 24,
    4: 25,
    5: 27,
    6: 28,
    7: 31,
    8: 26,
    9: 34,
    10: 29,
    11: 23,
    12: 40,
    13: 24,
    14: 30,
  };

// 1048
function ad(e) {
  let t = e;
  return () => (t = (t * 16807) % 0x7fffffff) / 0x7fffffff;
}
// 1052
var od = 4;
// 1053
var PROPS = (function () {
    let e = ad(90210),
      t = (t) => (e() - 0.5) * 2 * t,
      n = [],
      r = new Map(),
      i = (t, i, a, o, s, c, l = 0, u = e()) => {
        let d = r.get(t) ?? 0;
        (r.set(t, d + 1),
          n.push({
            kind: t,
            look: l,
            x: i,
            y: heightAt(i, a),
            z: a,
            yaw: o,
            size: s,
            reach: c,
            slot: d,
            seed: u,
          }));
      },
      a = createFieldProbe(),
      o = (t, n, r, o) => {
        (fieldAt(t, n, a),
          Math.min(roadDistance(t), roadDistance(n)) < 10.5 ||
            a.lane < 3.4 ||
            a.creek < 2.6 ||
            i(3, t, n, e() * 6.28, o * (0.82 + e() * 0.42), 1.1, r));
      },
      s = ad(4711),
      c = (e, t, a, c, l, u) => {
        let d = e * Math.abs(u) + t * Math.abs(l),
          f = e * Math.abs(l) + t * Math.abs(u),
          p = Math.sin(d * 0.083 + f + 0.9) + 0.6 * Math.sin(d * 0.21 + f * 1.7),
          m = s() ** 1.6 * 4.2,
          h = (s() - 0.5) * 3.4,
          g = p < -0.95 || s() < 0.08,
          _ = s() < 0.34,
          ee = 0.34 + s() * 0.26,
          v = s() * 6.28,
          te = s(),
          ne = n.length;
        o(e, t, a, c * (0.97 + p * 0.16));
        let y = n[ne];
        y &&
          (g
            ? (n.pop(), r.set(3, y.slot))
            : ((y.x += l * m + Math.abs(u) * h), (y.z += u * m + Math.abs(l) * h), (y.y = heightAt(y.x, y.z))),
          _ &&
            i(
              3,
              e + l * (2.4 - m * 0.4) + Math.abs(u) * 2.7,
              t + u * (2.4 - m * 0.4) + Math.abs(l) * 2.7,
              v,
              ee,
              0.7,
              a === 3 ? 2 : a,
              te,
            ));
      };
    for (let n = -4; n < od; n++)
      for (let r = -4; r < od; r++) {
        let s = squareAt(n, r),
          l = n * 220,
          u = r * 220,
          { yard: d } = s;
        if (d) {
          let n = (d.x0 + d.x1) / 2,
            r = (d.z0 + d.z1) / 2,
            a = d.isAlongX ? n < 110 : r < 110,
            s = a ? 1 : -1,
            c = d.isAlongX ? (s * Math.PI) / 2 : a ? 0 : Math.PI,
            f = d.seed < 0.5 ? 1 : -1,
            p = (e, t, a, p, m, h, g = 0) => {
              let _ = t - 37,
                ee = a * f,
                v = l + n + (d.isAlongX ? _ * s : ee),
                te = u + r + (d.isAlongX ? ee : _ * s);
              e === 3 ? o(v, te, g, m) : i(e, v, te, c + p, m, h, g);
            },
            m = d.seed < 0.62 ? 0 : d.seed < 0.82 ? 2 : 1;
          (p(0, 53, -13, e() < 0.5 ? Math.PI : Math.PI / 2, 0.98 + e() * 0.24, 7.5, m),
            p(1, 65, -23, 0, 0.95 + e() * 0.3, 3.4),
            e() < 0.5 && p(1, 65.5, -16, 0, 0.8 + e() * 0.2, 3.2),
            p(2, 19, 15, f > 0 ? -Math.PI / 2 : Math.PI / 2, 1, 5.5, +(e() < 0.6)),
            p(9, 50, 18, Math.PI, 1, 5.2, e() < 0.5 ? 2 : 0),
            p(10, 66, 3, e() * 6, 0.95 + e() * 0.15, 3.4),
            e() < 0.65 && p(10, 66, 10.5, e() * 6, 0.95 + e() * 0.15, 3.4),
            p(11, 31, 25, Math.PI / 2, 1, 1.6),
            p(12, 10, 25, 0.2 + t(0.3), 1, 2),
            e() < 0.7 && p(8, 32, -24, e() * 6, 0.95 + e() * 0.2, 1.8));
          for (let e = 0; e < 5; e++) p(6, 39 + (e % 3) * 1.75, 25 + Math.floor(e / 3) * 1.6, 0, 0.95, 1.5);
          (p(3, 8, 8, 0, 1.15, 1, 1),
            p(3, 29, 7 + e() * 3, 0, 1, 1, 1),
            p(3, 14, 29, 0, 1.1, 1, 0),
            e() < 0.5 && p(3, 12, -20, 0, 1, 1, e() < 0.3 ? 3 : 0));
          for (let e = 0; e < 11; e++)
            p(
              3,
              76 + t(1.2) + Math.sin(e * 2.4) * 1.5,
              -30 + e * 6 + t(1) + Math.sin(e * 4.1) * 1.4,
              0,
              0.95 + Math.sin(e * 1.9) * 0.2,
              1,
              e % 3 == 1 ? 0 : 2,
            );
        }
        if (e() < 0.5) {
          let n = e() < 0.5,
            r = e() < 0.5 ? VERGE + 1.5 : 220 - VERGE - 1.5,
            i = e() < 0.4 ? 2 : e() < 0.6 ? 0 : 1,
            a = 24 + e() * 60,
            o = a + 50 + e() * 90;
          for (let s = a; s < Math.min(o, 198); s += i === 2 ? 5.4 : 8.6) {
            if (e() < 0.12) continue;
            let a = r + t(0.8),
              o = r < 110 ? 1 : -1;
            c(l + (n ? a : s + t(1)), u + (n ? s + t(1) : a), e() < 0.06 ? 3 : i, 1, n ? o : 0, n ? 0 : o);
          }
        }
        for (let t of s.lanes) {
          if (Math.hypot(t.x1 - t.x0, t.z1 - t.z0) < 150) continue;
          let n = t.x0 === t.x1;
          for (let r = 26; r < 196; r += 13 + e() * 34) {
            let i = (e() < 0.5 ? -1 : 1) * 4.4;
            o(l + (n ? t.x0 + i : r), u + (n ? r : t.z0 + i), e() < 0.62 ? 1 : e() < 0.3 ? 3 : 0, 1.02);
          }
        }
        for (let n of s.fields) {
          if (n.crop === CROP.Pasture && !n.round && e() < 0.55) {
            let t = n.x0 + (n.x1 - n.x0) * (0.25 + e() * 0.5),
              r = n.z0 + (n.z1 - n.z0) * (0.25 + e() * 0.5);
            (o(l + t, u + r, 1, 1.3), e() < 0.4 && i(8, l + t + 16, u + r + 9, e() * 6, 1, 1.8));
          }
          if (n.crop !== CROP.Hay) continue;
          let r = n.isAlongZ ? n.x1 - n.x0 : n.z1 - n.z0,
            s = n.isAlongZ ? n.z1 - n.z0 : n.x1 - n.x0;
          for (let o = 10; o < r - 8; o += 13.2)
            for (let r = 10 + e() * 14; r < s - 10; r += 21 + e() * 17) {
              let s = Math.round(((n.isAlongZ ? n.x0 : n.z0) + o) / 6.6) * 6.6,
                c = l + (n.isAlongZ ? s : n.x0 + r),
                d = u + (n.isAlongZ ? n.z0 + r : s);
              (fieldAt(c, d, a),
                a.edge < 3 ||
                  a.field !== n ||
                  i(6, c, d, (n.isAlongZ ? 0 : Math.PI / 2) + t(0.35), 0.95 + e() * 0.2, 1.5));
            }
        }
      }
    let l = od * 220 - 30;
    for (let t of [!0, !1])
      for (let n = -l; n < l; n += 6.2 + e() * 5) {
        if (Math.sin(n * 0.021 + (t ? 1 : 4)) + Math.sin(n * 0.057) > 1.05) continue;
        let r = t ? creekZ(n) : creekX(n),
          i = (e() < 0.5 ? -1 : 1) * (4 + e() * 5.4),
          a = e(),
          s = a < 0.44 ? 4 : a < 0.8 ? 0 : a < 0.95 ? 1 : 3;
        o(t ? n : r + i, t ? r + i : n, s, 1);
      }
    for (let e = -3; e <= 3; e++)
      for (let t = -748; t <= 748; t += 44) roadDistance(t) < 12 || i(4, e * 220 + 8.6, t, 0, 1, 0.7);
    for (let t = -3; t <= 3; t++)
      for (let n of [-1, 1])
        for (let r of [!0, !1]) {
          let o = e() < 0.4;
          for (let s = -700; s <= 700; s += 3.6) {
            if ((e() < 0.03 && (o = !o), o || roadDistance(s) < 15)) continue;
            let c = t * 220 + n * 11.6,
              l = r ? c : s,
              u = r ? s : c;
            (fieldAt(l, u, a), a.lane < 5 || a.creek < 4.4 || i(5, l, u, r ? 0 : Math.PI / 2, 1, 1.9));
          }
        }
    for (let [t, n] of [
      [27, -238],
      [-196, -88],
      [205, 126],
      [-190, 205],
      [262, 30],
    ])
      i(7, t, n, e() * 1.5, 0.95 + e() * 0.2, 4.6);
    for (let [n, r] of [
      [-150, -735],
      [-700, -420],
      [420, -730],
      [745, -60],
      [610, 560],
      [-60, 740],
      [-650, 520],
      [-760, 40],
    ]) {
      let a = Math.abs(r) > Math.abs(n),
        o = (e, t, o, s, c, l, u = 0) =>
          i(e, n + (a ? t : o), r + (a ? o : t), s + (a ? 0 : Math.PI / 2), c, l, u);
      (o(7, 44 + e() * 30, 20 + e() * 20, 0, 1.45, 6), o(13, -46, 8, 0, 1 + e() * 0.2, 9));
      for (let e = 0; e < 4; e++) o(10, -28 + e * 7.6, 10, 0, 1.5, 5);
      o(14, 12 + e() * 10, -14, 0, 1.1, 6);
      for (let n = 0; n < 11; n++)
        o(
          n % 6 == 5 ? 0 : 2,
          -90 + n * 17 + t(4),
          t(26),
          e() < 0.5 ? 0 : Math.PI / 2,
          1 + e() * 0.25,
          7,
          +(e() < 0.6),
        );
      for (let o = 0; o < 16; o++)
        i(3, n + t(a ? 120 : 36), r + t(a ? 36 : 120), e() * 6, 1 + e() * 0.4, 1.1, o % 3);
    }
    return n;
  })();
// 1265
var cd = 40;
// 1266
var ld = (e, t) => Math.floor(e / cd) * 4096 + Math.floor(t / cd);
// 1267
var ud = new Map();
// 1268
PROPS.forEach((e, t) => {
  let n = ld(e.x, e.z),
    r = ud.get(n);
  r ? r.push(t) : ud.set(n, [t]);
});
// 1273
function propsNear(e, t, n) {
  for (let r = -1; r <= 1; r++)
    for (let i = -1; i <= 1; i++) for (let a of ud.get(ld(e + r * cd, t + i * cd)) ?? []) n(a);
}

/**
 * What the storm tears away while its foot is at x, z. The captured game computed this for the whole round in advance,
 * but a steered storm has no future, so it is asked step by step.
 * @param {Uint8Array} gone one entry per prop, 1 = already flying
 * @param {(index: number) => void} hit
 */
function tearProps(x, z, gone, hit, reach = 1) {
  propsNear(x, z, (i) => {
    const p = PROPS[i];
    if (!p || gone[i] || Math.hypot(p.x - x, p.z - z) >= BREAK_DISTANCE[p.kind] * reach) return;
    gone[i] = 1;
    hit(i);
  });
}
/** Props that count as a building for the storm driver. */
const BUILDINGS = new Set([PROP.Barn, PROP.Silo, PROP.House, PROP.Tower, PROP.Shed, PROP.Elevator, PROP.Church, PROP.Bin]);

export { BREAK_DISTANCE, BUILDINGS, PROP, PROPS, TREE, propsNear, tearProps };
