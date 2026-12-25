// STARTING MATERIAL for src/world: how the original composed its valley (ground mesh, stream, forest, detail). It uses the original geography.
// Take what you need into src/world. The file stays: addBridge and buildVillageBackdrop in buildings.js use its river and road.
// From the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
import { FINISH, MeshBuilder, clamp, lcg, lerp, mixColor, pick, smooth, tint } from './kit.js';
import { addBroadleaf, addFern, addFir, addFlower, addRock, addTuft, buildMountains } from './nature.js';

// geography of the original: a river in the east, a winding road with a bridge
export const riverX = (z) => 36.6 + Math.sin(0.161 * z) * 1.5 + Math.cos(0.31 * z) * 1.27;
export const BRIDGE_Z = 4.5, ROAD_X0 = 38, BANK = 4.65, BANK_BLEND = 7.5, BENDS = { long: 0.16, short: 0.46, rise: 3.35, ripple: 0.49 };

export const MAP_SCALE = 0.064;

export const mapToX = (t) => (t.x - 500) * MAP_SCALE;

export const mapToZ = (t) => (t.y - 320) * MAP_SCALE;

export const worldToMap = (t, e) => ({ x: Math.round(t / MAP_SCALE + 500), y: Math.round(e / MAP_SCALE + 320) });

export const WATER_Y = -0.47;

export const roadBend = (t) => Math.sin((t - ROAD_X0) * BENDS.long) * BENDS.rise + Math.sin((t - ROAD_X0) * BENDS.short) * BENDS.ripple;

export const roadZ = (t) => BRIDGE_Z + roadBend(t) * smooth((Math.abs(t - riverX(BRIDGE_Z)) - BANK) / BANK_BLEND);

export function makeLand(t = 0, e = 0, i = false) {
  let n = t === 3,
    a = t === 2,
    r = t === 1,
    s = [6134864, 9611592, 14059831, 14740724][t],
    o = [2187846, 3631428, 8210481, 8824516][t],
    d = [11717212, 15189084, 16760396, 16775406][t],
    c = e === 1 ? 2118501 : e === 2 ? 1333065 : 2708821,
    l = [n ? 14740706 : s, n ? 9083275 : a ? 8735018 : c, d],
    h = lcg(9716 + e * 16341 + (r ? 835 : 0)),
    f = [];

  function m(b, p) {
    let { sin: u, cos: v, abs: M, max: S } = Math,
    T =
      u(b * 0.23 + p * 0.09) * 0.13 +
      v(p * 0.31) * 0.068 +
      0.083 * u(p * 0.21 - b * 0.11) +
      u(b * 0.16 + p * 0.23) * 0.044,
      P = S(0, M(b) - 32, M(p) - 21),
      y = 0.5 + u(b * 0.13 + e * 3) * 0.33 + v(p * 0.19) * 0.23 + 0.12 * v(0.23 * b - 0.28 * p),
      I = T + smooth(P / 30) * (3.45 + y * 6.8 + u(0.32 * b + p * 0.073) * 1.07) + smooth(P / 55) * 4;
    if (
      (i &&
        (I = lerp(
          I,
          0.051 * u(b * 1.42) * v(p * 0.63) - smooth(-p / 6) * 1.4,
          1 - smooth((Math.hypot(b, p) - 2.2) / 10),
        )),
        i)
    )
      I -= smooth((-p - 8) / 18) * 11.3;
    else {
      let A = 1 - smooth((M(p - roadZ(b)) - 1.61) / 3.52),
        _ = smooth((M(b) - 26) / 5),
        $ = smooth((b < 0 ? -b - 32 : b - 42) / 21);
      I = lerp(I, 0.098 + $ * 5.65, _ * A);
    }
    let E = M(b - riverX(p));
    if (E < 5.3) {
      I = lerp(-0.92, lerp(-0.13, I, smooth((E - 2.4) / 2.9)), smooth((E - 1.35) / 1.1));
    }
    return I;
  }

  function g(b, p) {
    return onBridge(b, p) ? Math.max(m(b, p), 0.21 + 0.25 * Math.cos((b - riverX(BRIDGE_Z)) * 0.384)) : m(b, p);
  }
  return {
    region: e,
    season: t,
    summer: r,
    winter: n,
    autumn: a,
    cover: i,
    green: s,
    moss: o,
    light: d,
    shade: c,
    hues: l,
    rand: h,
    hits: f,
    y: m,
    walkY: g,
  };
}

export const onBridge = (t, e) => Math.abs(e - BRIDGE_Z) < 1.13 && Math.abs(t - riverX(BRIDGE_Z)) < 4.65;

export const landFor = (t) => makeLand(t.season, t.region);

export function scatterDetail(t, e, i, n) {
  let a = lcg(74176 + t.region * 419),
    r = { ...t, rand: a },
    s = [t.green, mixColor(t.moss, t.green, 0.41), mixColor(t.green, t.light, 0.45), t.moss],
    o = (d, c, l, h) => {
      let f = t.y(d, c);
      if (f < WATER_Y - 0.06) return;
      let m = i(d, c),
        g = pick(s, a);
      if (!t.winter) {
        addFern(m, d, f - 0.013, c, l, g, 6 + Math.floor(4 * a()));
        for (let b = 0; b < (h ? 4 : 2); b++) {
          let p = d + (a() - 0.5) * 0.82,
            u = c + (a() - 0.5) * 0.78,
            v = t.y(p, u);
          addTuft(m, p, v - 0.02, u, l * (0.79 + a() * 0.77), r, g, 6);
          if (!h && a() < 0.58) {
            addFlower(m, p, v, u, l * (1 + a() * 0.83), r);
          }
        }
      }
      if (h && a() < 0.32)
        for (let b = 0; b < 4; b++) {
          let p = d + a() * 0.23,
            u = c + a() * 0.26,
            v = [p + a() * 0.33, f + 0.48 + a() * 0.4, u - a() * 0.21];
          m.rod([p, f - 0.187, u], v, 0.014, 0.012, 10266962, 4);
          m.rod(
            v,
            [v[0] + 0.024, v[1] + 0.16, v[2] - 0.027],
            0.033,
            0.023,
            t.winter ? 12692365 : 8865319,
            4,
          );
        }
    };
  for (let d = 0; d < (t.cover ? 125 : 970); d++) {
    let c = (a() - 0.5) * (t.cover ? 21 : 87),
      l = (a() - 0.5) * (t.cover ? 16 : 68);
    if (
      (t.cover && Math.abs(c) < 2.4 && l > -1.45) ||
      (!t.cover && (Math.abs(c - riverX(l)) < 3.11 || Math.abs(roadZ(c) - l) < 1.68))
    )
      continue;
    let h = 0.116 + a() ** 2 * 0.193;
    if ((o(c, l, h, false), !t.winter && a() < 0.32)) {
      let f = i(c, l);
      for (let m = 0; m < 7; m++) {
        let g = c + (a() - 0.5) * 0.93,
          b = l + (a() - 0.5) * 0.82;
        addFlower(f, g, t.y(g, b), b, 0.151 + a() * 0.26, r);
      }
    }
  }
  if (!t.cover) {
    for (let d = 0; d < 238; d++) {
      let c = (a() - 0.5) * 77,
        l = (d % 2 ? 1 : -1) * (35.2 + a() * 19);
      if (Math.abs(l - riverX(c)) < 3.9 || Math.abs(roadZ(l) - c) < 2.16) continue;
      let f = t.y(l, c),
        m = n(l, c),
        g = 0.27 + a() ** 2 * 0.925;
      if (
        (addRock(m, l, f - 0.202, c, g, g * (0.61 + a() * 0.59), g * 1.34, r),
          e?.pool(l, c, g * 1.58, g * 2, 0.79),
          !t.winter)
      )
        for (let b = 0; b < 3; b++) {
          let p = l + (a() - 0.5) * 1.83,
            u = c + (a() - 0.5) * 2.83,
            v = 0.19 + a() * 0.34,
            M = i(p, u);
          M.finish = FINISH.needles;
          M.oval(p, t.y(p, u) + 0.037, u, v * 1.53, v, v * 1.22, pick(s, a), 7, 4, 0.49, a);
          M.finish = FINISH.plain;
          e?.pool(p, u, v * 2.14, v * 2.18, 0.71);
        }
    }
    for (let d of [-1, 1]) {
      for (let c = -42; c < 43; c += 0.21 + a() * 0.53) {
        if (Math.abs(c - BRIDGE_Z) < 1.49) continue;
        let l = riverX(c) + d * (1.96 + a() * 1.26);
        if ((o(l, c, 0.25 + a() * 0.34, true), a() > 0.27)) continue;
        let h = 0.24 + a() * 0.39,
          f = Math.max(t.y(l, c) - 0.087, WATER_Y - 0.127);
        addRock(n(l, c), l, f, c, h, h * 0.63, h * 1.34, r);
        e?.pool(l, c, h * 2, h * 2.1, 0.91);
      }
      for (let c = -49; c < 54; c += 0.13 + a() * 0.52) {
        if (Math.abs(c - riverX(BRIDGE_Z)) < 4.64) continue;
        let l = roadZ(c) + d * (0.81 + a() * 0.67);
        if ((a() < 0.53 && o(c, l, 0.084 + a() ** 2 * 0.242, false), a() < 0.31)) continue;
        let h = n(c, l);
        h.finish = FINISH.limestone;
        for (let f = 0; f < 4; f++) {
          let m = c + a() * 0.46,
            g = l + d * (a() - 0.55) * 0.57,
            b = (f ? 0.019 : 0.068) + a() ** 2 * 0.127,
            p = pick([8874571, 12627081, 8747373, 11375730, 14269840], a);
          h.oval(
            m,
            t.y(m, g) - 0.008,
            g,
            b,
            b * 0.38 + 0.012,
            b * (0.48 + a() * 0.59),
            t.winter ? mixColor(p, 15331839, 0.59) : p,
            5,
            3,
            0.4,
            a,
          );
          if (!(f)) {
            e?.pool(m, g, b * 2.38, b * 1.95, 0.42);
          }
        }
      }
    }
  }
}

export function buildValley(t, e) {
  function i(g) {
    if (!(t.software)) {
      g *= 1.84;
    }
    let b = new Map();
    return {
      at(p, u) {
        let v = Math.floor(p / g) * 1e3 + Math.floor(u / g),
          M = b.get(v);
        if (!(M)) {
          b.set(v, (M = new MeshBuilder()));
        }
        return M;
      },
      draw(p, u) {
        for (let v of b.values()) {
          if (v.triangles) {
            v.mesh(p, u);
          }
        }
        b.clear();
      },
    };
  }
  let n = e.rand,
    a = i(12),
    r = i(13),
    s = new MeshBuilder(),
    o = i(14),
    d = i(13),
    c = i(6);
  buildMountains(t, e);

  function l(g, b, p) {
    let u =
      0.48 +
      Math.sin(g * 0.113 + b * 0.21) * 0.17 +
      Math.sin(b * 0.09 - g * 0.191) * 0.143 +
      0.12 * Math.cos(g * 0.49 - b * 0.53) +
      (n() - 0.57) * 0.18,
      v = u < 0.49 ? mixColor(e.moss, e.green, u / 0.49) : mixColor(e.green, e.light, (u - 0.49) / 0.52),
      M = e.region === 1 ? 0.185 : e.region === 2 ? 0.265 : 0;
    v = mixColor(v, e.region === 1 ? 5802118 : 2254938, e.winter ? M * 0.3 : M);
    if (p > 1) {
      v = mixColor(v, e.shade, clamp((p - 1) * 0.075, 0, e.winter ? 0.29 : 0.91));
    }
    if (Math.abs(riverX(b) - g) < 3) {
      v = mixColor(v, e.winter ? 11383721 : 9796691, 0.52);
    }
    return v;
  }
  let h = [];
  for (let g = -102; g < 105;) {
    h.push(g);
    g += Math.abs(g) > 49 ? 3.4 : Math.abs(g - 36) < 8 ? 0.69 : 1.56;
  }
  let f = [],
    m = [];
  for (let g = -102; g < 104; g += Math.abs(g) > 44 ? 3 : 1.26) {
    let b = [],
      p = [];
    for (let u of h) {
      let v = u + (n() - 0.5) * 0.46,
        M = g + (n() - 0.5) * 0.62,
        S = e.y(v, M);
      b.push([v, S, M]);
      p.push(l(v, M, S));
    }
    if (f.length)
      for (let u = 1; u < b.length; u++) {
        let v = f[u - 1],
          M = f[u],
          S = b[u],
          T = b[u - 1],
          P = a.at(v[0], v[2]);
        P.tri(v, M, S, m[u - 1], m[u], p[u]);
        P.tri(v, S, T, m[u - 1], p[u], p[u - 1]);
      }
    f = b;
    m = p;
  }
  a.draw(t.env, t.mat.earth);
  for (let g = -84; g < 84; g += 0.75) {
    let b = riverX(g),
      p = riverX(g + 0.75);
    for (let u = -4; u < 4; u++) {
      let v = Math.abs(u) < 2 ? 2259323 : 6663584;
      s.quad(
        [b + u * 0.64, WATER_Y, g],
        [p + u * 0.64, WATER_Y, g + 0.75],
        [p + (u + 1) * 0.64, WATER_Y, g + 0.75],
        [b + (u + 1) * 0.64, WATER_Y, g],
        tint(v, n() * 0.12 - 0.08),
      );
    }
    for (let u of [-1, 1])
      if (n() > 0.23) {
        let v = b + u * (1.57 + n() * 1.32),
          M = 0.19 + n() * 0.63;
        t.ground?.pool(v, g, M * 1.63, M * 1.61, 0.91);
        addRock(
          r.at(v, g),
          v,
          Math.max(WATER_Y - 0.21, e.y(v, g)) - 0.08,
          g,
          M,
          M * (0.62 + n() * 0.69),
          M * 0.81,
          e,
        );
      }
  }
  s.mesh(t.env, t.mat.stream);
  for (let g = 0; g < 1770; g++) {
    let b = (n() - 0.5) * 160,
      p = (n() - 0.5) * 140,
      u = Math.max(Math.abs(p) - 22, Math.abs(b) - 33);
    if (
      u < 1.1 ||
      Math.abs(riverX(p) - b) < 3.46 ||
      Math.abs((e.cover ? BRIDGE_Z + roadBend(b) : roadZ(b)) - p) < 2.6 ||
      Math.hypot(b + 13, p + 30) < 9.4 ||
      (e.cover && Math.abs(b) < 16 && p < 0 && p > -38)
    )
      continue;
    let v = e.y(b, p),
      M = u > 13 ? 2 : 1,
      S = (M === 2 ? 2.6 : 3.6) + n() ** 2 * 6.9;
    t.ground?.pool(b, p, S * 0.37, S * 0.372, 0.78);
    if (M === 1 && n() < (e.region === 2 ? 0.39 : 0.12)) {
      addBroadleaf(d.at(b, p), b, v - 0.2, p, S * 0.77, e, false, 1);
    } else {
      addFir((M === 2 ? o : d).at(b, p), b, v - 0.14, p, S, e, M, !t.software);
    }
    if (M === 1) {
      e.hits.push({ x: b, z: p, y: v + S, rx: 0.42, rz: 0.42 });
    }
  }
  for (let g = 0; g < 280; g++) {
    let b = (n() - 0.5) * 96,
      p = (n() - 0.5) * 76;
    if (
      (Math.abs(b) < 32 && Math.abs(p) < 22) ||
      Math.abs((e.cover ? BRIDGE_Z + roadBend(b) : roadZ(b)) - p) < 2.2 ||
      Math.abs(riverX(p) - b) < 3.49
    )
      continue;
    let u = 0.26 + n() ** 2 * 1.91;
    t.ground?.pool(b, p, u * 1.72, u * 1.33, 0.97);
    addRock(r.at(b, p), b, e.y(b, p) - 0.076, p, u, u * (0.69 + n() * 0.88), u * 0.77, e);
  }
  o.draw(t.env, t.mat.woodland);
  d.draw(t.props, t.mat.woodland);
  if (!(t.software)) {
    scatterDetail(e, t.ground, c.at, r.at);
  }
  r.draw(t.props, t.mat.stone);
  for (let g = 0; g < (e.cover ? 3800 : 8350); g++) {
    let b = (n() - 0.5) * (e.cover ? 31 : 76),
      p = (n() - 0.5) * (e.cover ? 22 : 56);
    if (
      Math.abs(riverX(p) - b) < 2.67 ||
      (!e.cover && Math.abs(roadZ(b) - p) < 1.48) ||
      (e.cover && p > 1.64 && Math.abs(b) < 2.2)
    )
      continue;
    let u = e.y(b, p),
      v = (0.076 + n() ** 3 * 0.236) * (e.cover ? 0.93 : 1);
    if (e.winter && n() > 0.14) continue;
    let M = c.at(b, p);
    addTuft(M, b, u - 0.014, p, v, e, pick([e.moss, e.green, e.light], n), 3);
    if (n() > 0.72 &&
      !e.winter) {
      addFlower(M, b, u, p, 0.14 + n() * 0.21, e, e.cover && Math.abs(b) < 4 && Math.abs(p) < 2);
    }
  }
  c.draw(t.env, t.mat.leaf);
  t.ground?.saveValley();
}
