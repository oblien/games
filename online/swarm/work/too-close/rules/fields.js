// The land without pictures: height, roads, fields, creeks.
// Original code. The number above each piece is its line in the captured simulation.js.


// 168
function startPlace(e) {
  return { x: (e % 2 == 0 ? -1 : 1) * (2.3 + Math.floor(e / 2) * 4.6), z: 105, yaw: 0 };
}
// 171
var ROAD_HALF = 5.2;
// 172
function roadDistance(e) {
  let t = e / 220;
  return Math.abs(t - Math.round(t)) * 220;
}
// 176
function ease(e, t, n) {
  let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
  return r * r * (3 - 2 * r);
}
// 180
function heightAt(e, t) {
  let n =
      2.1 * Math.sin(e * 0.0131 + 1.3) * Math.sin(t * 0.0113 + 0.4) +
      0.75 * Math.sin(e * 0.031 + t * 0.019) +
      0.4 * Math.sin(t * 0.047 - e * 0.023 + 2.1),
    r = Math.min(roadDistance(e), roadDistance(t)),
    i = 1 - ease(5.8, 10.2, r),
    a = ease(7.2, 11.2, r) * (1 - ease(11.2, 16.2, r));
  return n + i * 0.75 - a * 0.45;
}
// 190
function isRoad(e, t) {
  return Math.min(roadDistance(e), roadDistance(t)) < 5.7;
}
// 193
var CROP = (function (e) {
    return (
      (e[(e.Pasture = 0)] = `Pasture`),
      (e[(e.Wheat = 1)] = `Wheat`),
      (e[(e.Rows = 2)] = `Rows`),
      (e[(e.Plowed = 3)] = `Plowed`),
      (e[(e.Hay = 4)] = `Hay`),
      (e[(e.Stubble = 5)] = `Stubble`),
      e
    );
  })({});
// 204
var FIELD_REPEAT = 1540;
// 205
var VERGE = 12.6;
// 206
var ii = (e, t) => ((e % t) + t) % t;
// 207
var ai = (Math.PI * 2) / FIELD_REPEAT;
// 208
var creekZ = (e) =>
    118 + 46 * Math.sin(e * ai * 2 + 0.6) + 21 * Math.sin(e * ai * 5 + 2.1) + 8 * Math.sin(e * ai * 13);
// 210
var creekX = (e) =>
    -372 + 52 * Math.sin(e * ai * 2 + 3.9) + 19 * Math.sin(e * ai * 7 + 1) + 7 * Math.sin(e * ai * 15 + 2);
// 212
var ci = (e) => ii(e + FIELD_REPEAT / 2, FIELD_REPEAT) - FIELD_REPEAT / 2;
// 213
function li(e) {
  let t = new Map();
  return (n) => {
    let r = t.get(n);
    if (!r) {
      let i = (e(n + 1) - e(n - 1)) / 2;
      ((r = [e(n), Math.sqrt(1 + i * i)]), t.size > 4096 && t.clear(), t.set(n, r));
    }
    return r;
  };
}
// 224
var ui = li(creekZ);
// 225
var di = li(creekX);
// 226
function creekDistance(e, t) {
  let [n, r] = ui(e),
    [i, a] = di(t);
  return Math.min(Math.abs(ci(t - n)) / r, Math.abs(ci(e - i)) / a);
}
// 231
var j = VERGE;
// 232
var M = 220 - VERGE;
// 233
function plantSquare(e, t) {
  let n = (function (e) {
      let t = (e * 48271 + 11) % 0x7fffffff,
        n = () => (t = (t * 16807) % 0x7fffffff) / 0x7fffffff;
      return (n(), n(), n);
    })(e * 131 + t * 17 + 5),
    r = [],
    i = [],
    a = Math.floor(n() * 6),
    o = () => {
      let e = n(),
        t;
      return (
        (t = e < 0.26 ? 1 : e < 0.47 ? 2 : e < 0.63 ? 3 : e < 0.79 ? 4 : e < 0.9 ? 0 : 5) === a &&
          (t = (t + 1 + Math.floor(n() * 4)) % 6),
        (a = t),
        t
      );
    },
    s = (e, t, i, a, o, s, c = 0, l = 0) =>
      r.push({ x0: e, z0: t, x1: i, z1: a, crop: o, isAlongZ: s, bend: c, round: l, seed: n() }),
    c = 1.7,
    l = n() < 0.5,
    u = n();
  if (u < 0.27) {
    let e = 5 + Math.floor(n() * 4),
      t = (M - j) / e,
      r = n() < 0.65 ? 5 + n() * 9 : 0,
      i = [o(), o(), o()];
    for (let a = 0; a < e; a++) {
      let e = j + a * t + 0.7,
        o = e + t - 1.4,
        c = i[(a + +(n() < 0.2)) % 3] ?? 1;
      l ? s(e, j, o, M, c, !0, r) : s(j, e, M, o, c, !1, r);
    }
  } else if (u < 0.4) {
    s(j, j, M, M, n() < 0.5 ? 0 : 5, l);
    let e = (M - j) / 2 - 2;
    s(110 - e, 110 - e, 110 + e, 110 + e, n() < 0.7 ? 2 : 1, l, 0, e);
  } else if (u < 0.66) {
    let e = 78 + n() * 64,
      t = o(),
      r = o();
    l
      ? (s(j, j, e - 3, M, t, !0),
        s(e + 3, j, M, M, r, n() < 0.7),
        i.push({ x0: e, z0: 0, x1: e, z1: 220 }))
      : (s(j, j, M, e - 3, t, !1),
        s(j, e + 3, M, M, r, n() < 0.3),
        i.push({ x0: 0, z0: e, x1: 220, z1: e }));
  } else {
    let e = 84 + n() * 52,
      t = 80 + n() * 60;
    l
      ? (s(j, j, e - c, M, o(), !0),
        s(e + c, j, M, t - c, o(), n() < 0.5),
        s(e + c, t + c, M, M, o(), n() < 0.5))
      : (s(j, j, M, e - c, o(), !1),
        s(j, e + c, t - c, M, o(), n() < 0.5),
        s(t + c, e + c, M, M, o(), n() < 0.5));
  }
  let d,
    f = n() < 0.66;
  for (let r = 0; f && !d && r < 8; r++) {
    let r = n() < 0.5,
      a = r ? 74 : 62,
      o = r ? 62 : 74,
      s = n() < 0.5,
      c = n() < 0.5,
      l = 17.6,
      u = 16 + n() * 40,
      f = r ? (s ? l : 202.4 - a) : s ? u : 220 - u - a,
      p = r ? (c ? u : 220 - u - o) : c ? l : 202.4 - o,
      m = 1 / 0;
    for (let n = 0; n <= 1; n += 0.25)
      for (let r = 0; r <= 1; r += 0.25) m = Math.min(m, creekDistance(e * 220 + f + a * n, t * 220 + p + o * r));
    if (m < 15) continue;
    d = { x0: f, z0: p, x1: f + a, z1: p + o, isAlongX: r, seed: n() };
    let h = f + a / 2,
      g = p + o / 2;
    i.push(r ? { x0: s ? 0 : 220, z0: g, x1: h, z1: g } : { x0: h, z0: c ? 0 : 220, x1: h, z1: g });
  }
  return { fields: r, yard: d, lanes: i };
}
// 317
var na = [];
// 318
for (let e = 0; e < 7; e++) for (let t = 0; t < 7; t++) na.push(plantSquare(t, e));
// 319
function squareAt(e, t) {
  let n = na[ii(t, 7) * 7 + ii(e, 7)];
  if (!n) throw Error(`no square ${e}, ${t}`);
  return n;
}
// 324
var ia = (e, t, n) => {
    let r = Math.max(n.x0 - e, e - n.x1),
      i = Math.max(n.z0 - t, t - n.z1);
    return r > 0 || i > 0 ? -Math.hypot(Math.max(r, 0), Math.max(i, 0)) : -Math.max(r, i);
  };
// 329
var aa = (e, t, n) => {
    let r = n.x1 - n.x0,
      i = n.z1 - n.z0,
      a = Math.min(1, Math.max(0, ((e - n.x0) * r + (t - n.z0) * i) / (r * r + i * i)));
    return Math.hypot(e - n.x0 - r * a, t - n.z0 - i * a);
  };
// 335
var bendOf = (e, t) => e * Math.sin((t / 220) * Math.PI * 2);
// 336
function fieldAt(e, t, n) {
  let r = Math.floor(e / 220),
    i = Math.floor(t / 220),
    a = squareAt(r, i),
    o = e - r * 220,
    s = t - i * 220;
  ((n.field = void 0), (n.edge = -99));
  for (let e of a.fields) {
    let t = e.bend ? bendOf(e.bend, e.isAlongZ ? s : o) : 0,
      r = ia(e.isAlongZ ? o - t : o, e.isAlongZ ? s : s - t, e);
    (e.bend && (r = Math.min(r, o - j, M - o, s - j, M - s)),
      e.round && (r = e.round - Math.hypot(o - (e.x0 + e.x1) / 2, s - (e.z0 + e.z1) / 2)),
      e.round && r < 0
        ? (n.edge = Math.min(n.edge, -r))
        : (e.round || r > n.edge) && ((n.edge = r), (n.field = e)));
  }
  ((n.creek = creekDistance(e, t)), (n.edge = Math.min(n.edge, n.creek - 9)), (n.lane = 99));
  for (let e of a.lanes) n.lane = Math.min(n.lane, aa(o, s, e));
  return (
    (n.edge = Math.min(n.edge, n.lane - 2.6)),
    (n.yard = a.yard ? ia(o, s, a.yard) : -99),
    (n.edge = Math.min(n.edge, -n.yard - 1.5)),
    n
  );
}
// 361
var createFieldProbe = () => ({ edge: 0, lane: 0, yard: 0, creek: 0 });
// 362
var STEP = 0.1;
// 363
var LONGEST = 260;
// 364
function random(e) {
  let t = (e * 0x9e3779b1) >>> 0 || 1;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    return (((e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e) ^ (e >>> 14)) >>> 0) / 4294967296;
  };
}
// 372
var da = new Map();
// 373
var START = { x: 0, z: -40 };
// 374
var to = [
    [13, 32],
    [70, 140],
  ];

export { CROP, FIELD_REPEAT, LONGEST, ROAD_HALF, START, STEP, VERGE, bendOf, createFieldProbe, creekX, creekZ, da, fieldAt, heightAt, isRoad, random, roadDistance, squareAt, startPlace, to };
