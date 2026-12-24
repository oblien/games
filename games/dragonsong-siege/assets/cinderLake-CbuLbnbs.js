import {
  d as he,
  c as ae,
  ax as ge,
  B as ve,
  T as we,
  a as fe,
  V as be,
  aC as xe,
  ad as ne,
  ae as ye,
  g as Me,
  M as Pe,
  aI as se,
  D as te,
  b as Se,
  P as ke,
  aL as Ce,
  S as Te,
  bf as Le,
} from './three.module-DmVVhVvg.js';
import { c as De } from './cinderAssets-BjOfoaHH.js';
import { T as Z, m as ze, M as ce, o as Q } from './map-BTntZ7Ml.js';
import { a as Ie, f as _e, e as Be } from './firelight-BSdzo6cN.js';
import { i as Ge, r as re } from './toon-mYFpz2Z5.js';
import { D as je, l as qe } from './looks-B8KAUUsr.js';
import { f as Fe, a as We } from './stone-TEwUz6Hs.js';
import { w as Ue } from './maple-B_QncDZ7.js';
import './changbaiLook-BCefswYW.js';
const J = 2 * Math.PI,
  X = 3355706,
  U = 12222529,
  le = 16173176,
  oe = 5133656;
function Ve(d, s, c, V) {
  const { B: j, M: C, matBetween: T, smallFire: n, lamp: _, glowWarm: E, shadowBlobs: W } = s,
    L = re(7473),
    N = ce.truongbach,
    R = new he(1, 1, 5),
    M = new ae(1, 1, 1, 8),
    w = new ae(1, 0.56, 1, 10),
    a = new ge(1),
    h = new ve(1, 1, 1),
    f = new we(0.112, 0.027, 4, 8),
    D = [];
  function i(e, r, t, g, b, l = !1, u = C.vc) {
    j.add(e, u, {
      pos: r,
      scale: t,
      color: g,
      rot: b,
      outline: !1,
      cast: !l && u === C.vc,
      min: l ? 'mid' : void 0,
    });
  }
  function I(e, r, t, g) {
    j.add(M, C.vc, { matrix: T(e, r).scale(new be(t, 1, t)), color: g, cast: !1, outline: !1 });
  }
  function q(e, r, t, g) {
    const b = (l, u, v, k, o) => i(l, [e, u * t, r], [v * t, k * t, v * t], o);
    (b(M, 0.04, 0.54, 1.08, oe),
      b(M, 0.54, 0.59, 0.14, U),
      b(M, 0.69, 0.46, 0.18, X),
      b(M, 1.18, 0.28, 0.98, X));
    for (const l of [0.88, 1.43, 1.58]) b(M, l, 0.34, 0.092, U);
    (b(w, 1.83, 0.64, 0.48, X), b(M, 2.06, 0.68, 0.12, U), b(M, 2.15, 0.54, 0.09, 11941649));
    for (let l = 0; l < 8; l++) {
      const u = (l * J) / 8,
        v = l % 2 ? 0.54 : 0.96;
      (i(
        R,
        [e + 0.59 * t * Math.sin(u), 2.19 * t, r + 0.59 * t * Math.cos(u)],
        [0.13 * t, v * t, 0.13 * t],
        l % 2 ? U : X,
        [0.23, u, 0, 'YXZ'],
      ),
        i(a, [e + 0.64 * t * Math.sin(u), 2.07 * t, r + 0.64 * t * Math.cos(u)], 0.076 * t, le, null, !0));
    }
    (n(e, 2.13 * t, r, 0.93 * t, null, null, L),
      _(e, 2.49 * t, r, 5.7 * t, 1.02),
      D.push({ x: e, y: 2.36 * t, z: r, size: t, lane: g }),
      W.push([e, r, 0.72 * t, 2.2 * t]));
  }
  const P = [];
  function y(e, r, t, g = !1) {
    const b = r[0] - e[0],
      l = r[2] - e[2],
      u = Math.hypot(b, l),
      v = Math.atan2(-l, b),
      k = Math.ceil(u / 0.204);
    for (let o = 0; o <= k; o++) {
      const m = o / k,
        x = r[1] - e[1],
        A = [e[0] + b * m, e[1] + x * m - 4 * t * m * (1 - m), e[2] + l * m],
        H = [o % 2 ? 0.19 : 1.3, v, Math.atan2(x + 4 * t * (2 * m - 1), u), 'YZX'],
        O = [1.24, 0.79, 1],
        p = o % 5 ? 6576462 : U;
      g ? P.push({ g: f, m: s.mat4(A, H, O), c: p }) : i(f, A, O, p, H, !0);
    }
  }
  function B(e, r, t, g, b) {
    const l = re(b);
    function u(o, m, x, A, H, O, p = 0, G = !1) {
      const [F, K] = e(o, m);
      i(h, [F, H - 0.074, K], [x, 0.148, A], O, [0, r + p, 0], G);
    }
    const v = 11,
      k = (g * 2) / v;
    for (let o = 0; o < v; o++) {
      const m = (o + 0.5) * k - g,
        x = 0.56 + l() * 0.56;
      if (
        (u(
          t(1.01 + x * 0.5),
          m,
          x,
          k - 0.023,
          0.075 + 0.015 * l(),
          [7105644, 6646648, 8027266, 5658200][o % 4],
          (l() - 0.5) * 0.058,
        ),
        Math.abs(m) > g * 0.6)
      )
        for (let A = 0; A < 16; A++) {
          const [H, O] = e(t(0.72 + l() * 1.55), m + (l() - 0.5) * k),
            p = 0.045 + l() ** 2 * 0.29;
          i(a, [H, 0.076, O], [p, 0.43 * p, p * 0.81], A % 3 ? 12307411 : oe, [0.22, l() * 6, 0.17], !0);
        }
    }
    u(t(0.96), 0, 0.24, g * 2, 0.094, X);
    for (const o of [0.86, 1.06]) u(t(o), 0, 0.034, g * 2, 0.103, U, 0, !0);
    for (let o = -4; o <= 4; o++) {
      const m = o * k,
        [x, A] = e(t(0.96), m);
      i(M, [x, 0.106, A], [0.066, 0.026, 0.066], U, null, !0);
    }
    for (const o of [-1, 1]) {
      const [m, x] = e(t(0.96), o * (g - 0.38));
      (i(M, [m, 0.09, x], [0.28, 0.048, 0.28], X, null, !0),
        i(f, [m, 0.126, x], 1.82, U, [Math.PI / 2, 0, 0], !0),
        i(a, [m, 0.128, x], [0.104, 0.039, 0.104], le, null, !0));
    }
  }
  for (const [e, r] of Z.bridges.entries()) {
    const [t, g] = ze(e),
      b = Math.hypot(g[0] - t[0], g[1] - t[1]),
      l = (g[0] - t[0]) / b,
      u = (g[1] - t[1]) / b,
      v = (o, m) => [t[0] + l * o - u * m, t[1] + u * o + l * m],
      k = Math.atan2(-u, l);
    (B(v, k, (o) => -o, r.w + 0.14, 409 + e), B(v, k, (o) => b + o, r.w + 0.14, 413 + e));
    for (const o of [-1, 1]) {
      const m = o * (r.w + 0.84),
        x = [0.56, b * 0.5, b - 0.56].map((p) => v(p, m));
      for (const [p, [G, F]] of x.entries())
        p !== 1
          ? q(G, F, 0.94, e)
          : (i(M, [G, 0.53, F], [0.28, 2.06, 0.28], X),
            i(w, [G, 1.48, F], [0.38, 0.23, 0.38], U),
            i(R, [G, 1.85, F], [0.2, 0.72, 0.2], U));
      for (let p = 0; p < 2; p++) {
        const [G, F] = x[p],
          [K, $] = x[p + 1];
        y([G, 1.41, F], [K, 1.41, $], 0.71);
      }
      for (let p = 0; p < 68; p++) {
        const [G, F] = v(L() * b, o * (r.w - 0.05 - L() ** 3 * 0.45)),
          K = 0.08 + L() ** 2 * 0.32;
        i(a, [G, 0.072, F], [K, 0.31 * K, K * 0.88], p % 4 ? 12569297 : oe, [0.05, L() * J, 0.082], !0);
      }
      const A = r.w - 0.55,
        [H, O] = v(b * 0.5, o * A);
      i(h, [H, 0.043, O], [b + 1.74, 0.058, 0.135], X, [0, k, 0], !0);
      for (let p = 0; p < 24; p++) {
        const [G, F] = v(-0.65 + (p * (b + 1.3)) / 23, o * A);
        (i(M, [G, 0.075, F], [0.056, 0.022, 0.056], U, null, !0),
          p % 3 === 2 && p < 23 && i(h, [G, 0.063, F], [0.23, 0.032, 0.23], U, [0, k + Math.PI / 4, 0], !0));
      }
      if (e === 2) {
        const [p, G] = v(-1.6, o * (r.w + 1.3));
        for (const ee of [0.73, 1.06, 3.84, 4.11, 4.54]) i(M, [p, ee, G], [0.38, 0.12, 0.38], U);
        const [F, K] = v(-1.6, o * 1.05);
        y([p, 4.38, G], [F, 4.5, K], 0.64, !0);
        const $ = (ee) => {
          const [pe, de] = v(-1.54, o * ee);
          return [pe, 4.57, de];
        };
        I($(4.9), $(6.69), 0.055, U);
        const me = s.makeBanner(null, 1.41, 4.1, -o, $(5.1), o * 4.9, V);
        me.rotation.y = Math.atan2(l, u);
      }
    }
  }
  const S = new fe(s.mergeGeos(P), C.vc);
  (Ge(S.geometry), (S.name = 'cinder-bridge-chains'), (S.receiveShadow = !0), d.add(S));
  for (const e of N.GATES) {
    const { x: r, z: t, nx: g, nz: b } = e,
      l = e.id === 'main',
      u = (o, m, x) => [r + b * o + g * x, m, t - g * o + b * x],
      v = l ? 7.38 : 6.27,
      k = l ? 5.3 : 3.2;
    for (const o of [-1, 1]) {
      (_(...u(o * k, v - 0.67, 1.04), 4.2, 0.78), l && _(...u(o * 3.65, v - 0.67, 1.04), 3.4, 0.55));
      const [m, , x] = u(o * (e.halfWidth + 0.5), 0, 0.7);
      (W.push([m, x, 1.18, 3.3]), y(u(o * 1.72, v + 0.02, 0.73), u(o * (k + 0.55), v - 0.11, 0.73), 0.77));
    }
    for (let o = 0; o < 94; o++) {
      const m = (L() - 0.5) * (l ? 13 : 10.2);
      if (Math.abs(m) < 1.7 || Math.abs(Math.abs(m) - k) < 0.52 || (l && Math.abs(Math.abs(m) - 3.65) < 0.52))
        continue;
      const x = 0.12 + L() ** 2 * 0.84;
      i(R, u(m, v + 0.13 - 0.5 * x, 1.28), [0.03 + L() * 0.07, x, 0.054], 13102326, [Math.PI, 0, 0], !0);
    }
  }
  function z(e, r, t) {
    for (let g = 0; g < t; ++g) {
      const b = J * L(),
        l = Math.sqrt(L()) * 0.56,
        u = 0.13 + 0.38 * L(),
        v = e + l * Math.cos(b),
        k = r + l * Math.sin(b);
      (i(M, [v, 0.5 * u, k], [0.068, u, 0.068], 15909514, null, !0),
        i(a, [v, u + 0.056, k], [0.044, 0.112, 0.044], 16777215, null, !0, E));
    }
    _(e, 0.42, r, 2.36, 0.79);
  }
  for (const e of [1.02, 2.31, 3.89, 5.34]) z(Q[0] + Math.cos(e) * 7.81, Q[1] + Math.sin(e) * 7.81, 9);
  for (const e of N.GATES)
    for (const r of [-1, 1]) {
      const t = r * (e.halfWidth + 1.72);
      z(e.x + e.nz * t + e.nx * 1.32, e.z - e.nx * t + e.nz * 1.32, 8);
    }
  return (Ae(s, i, L), { ...Ie(d, s, c, D), bridgeChains: S });
}
function Ae(d, s, c) {
  const { onBridge: V, inWater: j, roadDist: C, shadowBlobs: T } = d,
    n = Z,
    _ = [0, 1, 2].map((w) => Fe(187 + w, 'slate', 'low', w ? 'snow' : 'bare')),
    E = new xe(1),
    W = new ae(1, 0.89, 1, 5),
    L = We();
  for (let w = 0; w < 27; w++) {
    const a = c() * J,
      h = Math.cos(a),
      f = Math.sin(a),
      D = c() * 0.39,
      i = 0.24 + c() * 0.52,
      I = 0.018 + c() * 0.028,
      q = [h * D, -0.02, f * D],
      P = [h * D + f * I, 0, f * D - h * I],
      y = [h * (D + 0.22) + 0.15, i, f * (D + 0.2)];
    (L.tri(q, P, y, 5257772, 7426117, w % 3 ? 12159061 : 14604219),
      L.tri(P, q, y, 6898993, 3351586, 13147751));
  }
  const N = L.geometry();
  for (let w of [1, -1]) {
    const a = w > 0 ? n.r : n.R;
    for (let h = 0; h < 159; h++) {
      const f = J * c(),
        D = c();
      for (let i = 0; i < 7; i++) {
        const I = f + (c() - 0.5) * 0.095,
          q = a + w * (c() ** 2 * 2.3 - 0.29),
          P = n.x + Math.cos(I) * q,
          y = n.z + Math.sin(I) * q;
        if (y < -36 || (P < 0 && y < 0) || V(P, y, 1.24)) continue;
        const B = 0.11 + c() ** 2 * 0.66,
          S = w * (q - a),
          z = [c() * 0.18, I + c() * 2, c() * 0.15];
        if (D < 0.36 || S > 0.93)
          s(
            W,
            [P, -0.43 + c() * 0.05, y],
            [B, 0.06 + c() * 0.07, B * (0.38 + 0.5 * c())],
            i % 3 ? 11917270 : 6983838,
            [0.027, z[1], -0.028],
            i > 2,
          );
        else if (S > -0.03) {
          const e = B * (0.6 + c());
          (s(_[i % 3], [P, -0.46, y], [B * 1.15, e, B], void 0, z, i > 2),
            e > 0.38 && T.push([P, y, B, 0.42]));
        } else s(N, [P, -0.06, y], 0.42 + c() * 0.82, void 0, z, !0);
      }
    }
  }
  const R = qe('truongbach'),
    M = (w, a, h) => Math.hypot(w - R.x, a - R.z) > je * 1.04 + h;
  for (const w of d.roads)
    for (let a = 1; a < w.length; a++) {
      const [h, f] = w[a - 1],
        [D, i] = w[a],
        I = Math.hypot(D - h, i - f),
        q = (D - h) / I,
        P = (i - f) / I;
      for (let y = 0; y < I; y += 0.42 + c() * 1.37) {
        const B = (c() < 0.5 ? -1 : 1) * (2.61 + c() * 1.67),
          S = h + y * q - B * P,
          z = f + y * P + B * q;
        if (!(Math.hypot(S - Q[0], z - Q[1]) < 8.3 || j(S, z, 1) || V(S, z, 1) || C(S, z) < 2.48)) {
          if (c() < 0.45) {
            const e = 0.44 + c() * 0.46,
              r = c() * 6;
            M(S, z, e * 0.73) && s(N, [S, 0, z], e, void 0, [0, r, 0], !0);
          }
          for (let e = 0; e < 7; e++) {
            const r = 0.048 + c() ** 3 * 0.26,
              t = S + c() * 1.16 - 0.58,
              g = z + c() * 0.96 - 0.48,
              b = [0.13, c() * 6, c() * 0.3];
            M(t, g, r) &&
              s(
                E,
                [t, 0.012, g],
                [r, 0.39 * r, r * 0.69],
                [4277063, 7039072, 9213339, 10857140][e % 4],
                b,
                !0,
              );
          }
        }
      }
    }
  for (const {
    p: [w, , a],
    s: h,
  } of [...d.bares, ...d.pines, ...d.autumns]) {
    if (c() > 0.43 || Math.abs(w) > 80 || a < -35 || a > 93) continue;
    const f = c() * J;
    s(N, [w + 0.83 * Math.sin(f), 0, a + 0.83 * Math.cos(f)], h * 0.95, void 0, [0, f, 0], !0);
  }
}
const Ee = `
uniform float cbTime, cbDetail, cbSpan;
uniform vec3 cbLane;
uniform vec4 cbIsle;
uniform vec2 cbCourt, cbBearing[3];
varying vec3 cbPos;
uniform sampler2D cbScree, cbPaving, cbField;
float cbLuma(vec3 c) { return dot(c, vec3(.22,.68,.1)); }

// Reconstruct a surface gradient in view space. Limit slopes at grazing angles
// and reduce the contribution once a pixel spans several stone chips.
vec3 cbRelief(vec3 n, vec3 p, float height, float scale) {
  vec3 dx = dFdx(p), dy = dFdy(p);
  vec3 x = cross(dy,n), y = cross(n,dx);
  float area = dot(dx,x);
  vec3 tilt = sign(area) * (dFdx(height)*x + dFdy(height)*y) / max(.000001, abs(area));
  return normalize(n - clamp(tilt * scale, vec3(-.44), vec3(.44)));
}
`,
  Re = `
vec2 cbP = cbPos.xz;
vec3 cbMask = texture2D(cbField, cbP / cbSpan + .5).rgb;
float cbHeat = cbMask.g * (.93 + .07*sin(dot(cbP, vec2(.8,.5)) + cbTime * 6.1));
vec3 cbLight = vec3(1.,.262,.044) * cbHeat;
vec3 cbGlow = vec3(0.);
float cbWet = 0., cbScale = 0.;
`,
  Ne = `
  // Two different scales and bearings break up the repeat. The scoured
  // edges of the road are a threshold in the scree, not a stripe of paint.
  vec2 q = mat2(.7071,-.7071,.7071,.7071) * cbP;
  vec3 stone = texture2D(cbPaving, q / 8.7).rgb;
  float drift = texture2D(cbScree, cbP / 36. + .34).g;
  vec3 snow = texture2D(cbScree, (q + drift*.27) / 10.8).rgb;
  vec3 atlas = diffuseColor.rgb;
  float path = smoothstep(.22,.78,cbMask.r + (.35 - snow.g)*.84 + (.38 - drift)*.65);
  float wear = smoothstep(.015,.38,atlas.g);
  vec3 frost = (snow * .68 + .109) * vec3(.86,.92,.96) * (.51 + drift*.93) * (.40 + .69*wear);
  vec3 basalt = stone * vec3(1.09,1.03,.98) * (.54 + .61*wear + .68*drift);
  // Let packed ruts and the original elemental courts show through.
  float colour = max(atlas.r,atlas.g) - min(atlas.b,atlas.r);
  vec3 bed = mix(frost, basalt, path) * (1. - .78*cbMask.b);
  diffuseColor.rgb = mix(bed,atlas, .045 + .64*smoothstep(.042,.26,colour));
  cbGlow = cbLight * (.37 * diffuseColor.rgb + .022);
  cbScale = .108;
  cbWet = (.4 + path) * smoothstep(.02, .24, stone.r) * (1. - cbMask.b);
`,
  Ke = `
  vec2 q = cbP - cbCourt;
  vec2 local = mat2(.7071,.7071,-.7071,.7071) * q;
  float r = length(q);
  vec3 c = diffuseColor.rgb;
  float bronze = smoothstep(.018,.14,c.r - c.b);
  // Eight pins set in the engraved compass, and the jewel in its centre.
  float a = atan(local.y,local.x);
  float phi = floor(a / .785398 + .5) * .785398;
  float pin = length(local - 6.78 * vec2(cos(phi),sin(phi)));
  float pulse = .84 + .16 * sin(2.6*cbTime - r*1.8);
  vec3 rays = vec3(dot(q,cbBearing[0]),dot(q,cbBearing[1]),dot(q,cbBearing[2]));
  vec3 beacons = smoothstep(vec3(.955),vec3(.999),rays / max(.01,r)) * cbLane;
  float flare = max(beacons.x,max(beacons.y,beacons.z)) * smoothstep(4.2,6.8,r);
  float boss = 1. - smoothstep(.16,.34,r);
  float rivet = 1. - smoothstep(.067,.19,pin);
  float coals = 2.8*boss + 1.6*rivet + .31*exp(-1.85*r) + .11*exp(-pin*2.5);
  diffuseColor.rgb = c * (.9 + .48 * bronze);
  cbGlow = pulse * (vec3(1.8,.44,.052) * coals + c * bronze * vec3(.54,.26,.085))
         + vec3(1.,.245,.035) * flare * (.085 + bronze * 1.4);
  cbWet = .46 + bronze * 1.4;
  cbScale = .065;
`,
  He = `
  vec3 wN = normal * mat3(viewMatrix);
  // Project stone grain along the wall as well as on horizontal slabs.
  vec2 grainUV = vec2(cbP.x - cbP.y + cbPos.y*.17, cbPos.y * 1.7 + (cbP.x + cbP.y)*.72);
  float grain = texture2D(cbScree, grainUV / 6.7).g;
  float scale = texture2D(cbPaving, grainUV / 9.6).r;
  vec3 c = diffuseColor.rgb;
  float l = cbLuma(c);
  float snow = smoothstep(.38,.78,l);
  float metal = smoothstep(.05,.28,c.r-c.b) * smoothstep(.08,.26,c.g);
  vec3 worn = mix(vec3(l),c,.58) * (.42 + .82*grain + .96*scale);
  worn *= mix(vec3(.64,.68,.68),vec3(.86,.89,.89), snow);
  worn += vec3(.26,.14,.044) * metal * (.38 + grain);
  // Frost collects high on cornices. The windward rock beneath stays dark.
  float edge = smoothstep(.69,.98, wN.y) * smoothstep(.48,.76,grain) * smoothstep(.1,1.3,cbPos.y);
  worn += vec3(.16,.19,.19) * edge;
  // Open the value range on the walkable decks between the railings.
  float lakeD = length(cbP-cbIsle.xy);
  float deck = step(cbIsle.z-2.4,lakeD) * step(lakeD,cbIsle.w+2.4)
    * smoothstep(.01,.029,cbPos.y) * (1. - smoothstep(.07,.092,cbPos.y)) * smoothstep(.93,.99,wN.y);
  // Warmer planks pick up the same frost as the stone without bleaching the grain.
  float timber = smoothstep(.06,.19,c.r-c.b);
  vec3 paving = c * (1.21 + .48*grain) + .11*grain*grain;
  vec3 planks = c * (.49 + 1.12*grain + scale) + vec3(.11,.15,.18)*grain*grain;
  worn = mix(worn, mix(paving,planks,timber), deck);
  diffuseColor.rgb = worn * (1. - cbMask.b*.38*(1.-smoothstep(0.,1.65,cbPos.y)));
  float fall = 1. - smoothstep(2.2,7.8,cbPos.y);
  cbGlow = cbLight * (.017 + .67 * worn) * fall + c * metal * vec3(.17,.091,.023);
  cbScale = .046;
  cbWet = .16 + metal*.69 + deck;
`,
  Oe = `
  // Counter-moving capillaries over deeper swells. The banks collect slush
  // while the middle of the channel reflects a long, broken strip of sky.
  vec2 q = vec2(cbP.x - cbP.y, cbP.x + cbP.y);
  float t = cbTime * .086;
  float swell = texture2D(cbScree, q/23. + vec2(t*.14,-t*.085)).r;
  float wave = texture2D(cbScree, q * vec2(.082,.43) + vec2(t*.33,t*.77) + swell*.12).g;
  float chop = texture2D(cbScree, q * vec2(.065,.17) - vec2(t*.14,t*.32)).b;
  float radius = length(cbP-cbIsle.xy);
  float bank = min(radius-cbIsle.z,cbIsle.w-radius);
  float brash = (1. - smoothstep(.12,1.88,bank - .73*swell)) * smoothstep(.28,.74,wave*.6+chop*.66);
  float spec = smoothstep(.46,.84,wave*.62+chop*.46+swell*.19);
  float shallow = 1. - smoothstep(.45,4.9,bank);
  diffuseColor.rgb = vec3(.008,.027,.038) * (.62 + swell) + vec3(.014,.054,.053) * shallow;
  cbGlow = vec3(.25,.39,.41)*brash + vec3(.16,.31,.37)*spec*(.24 + swell)
       + vec3(.008,.043,.045)*shallow*chop + cbLight * (.055 + wave*.34 + .46*spec);
`,
  Xe = `
  if (cbDetail > .0) {
    normal = cbRelief(normal, -vViewPosition, sqrt(max(.0001, cbLuma(diffuseColor.rgb))), cbScale);
    vec3 V = normalize(vViewPosition);
    vec3 H = normalize(V + mat3(viewMatrix) * normalize(vec3(-.8,1.,-.53)));
    float glint = pow(max(0.,dot(normal,H)), 48.);
    cbGlow += glint * cbWet * (.031 + .11 * cbHeat) * mix(vec3(.57,.80,.95),vec3(1.,.49,.14),cbHeat);
  }
`,
  ue = { ground: Ne, 'crane-terrace': Ke, lake: Oe, prop: He },
  Ye = `
  uniform sampler2D cbScree;
  uniform float uTime;
  varying vec2 vUv;
  varying float vA, vT;
  void main() {
    vec2 p = vUv * 2. - 1.;
    float edge = 1. - smoothstep(.06,1.,dot(p,p));
    vec2 uv = vec2(.56,.17)*vUv + vec2(vT*.17,uTime*.018);
    float haze = texture2D(cbScree,uv).g;
    gl_FragColor = vec4(.37,.53,.60, (.054 + .28*haze) * edge * vA);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
function ie(d, s, c) {
  const V = d.onBeforeCompile,
    j = d.customProgramCacheKey();
  ((d.customProgramCacheKey = () => j + '|cinder-' + s),
    (d.onBeforeCompile = function (C, T) {
      (V.call(this, C, T),
        Object.assign(C.uniforms, c),
        (C.vertexShader =
          `uniform mat4 cbLocal; varying vec3 cbPos;
` +
          C.vertexShader.replace(
            '#include <project_vertex>',
            `#include <project_vertex>
        cbPos = (cbLocal * vec4(cameraPosition + mvPosition.xyz * mat3(viewMatrix), 1.)).xyz;`,
          )));
      const n = Re + ue[s] + (s === 'lake' ? '' : Xe);
      C.fragmentShader =
        Ee +
        C.fragmentShader
          .replace(
            '#include <normal_fragment_maps>',
            `#include <normal_fragment_maps>
` + n,
          )
          .replace(
            '#include <lights_toon_fragment>',
            `
        #ifdef FIELD_INK
          if (vFlag > 1.5) {
            gl_FragColor = vec4(hullColor + cbGlow, 1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            #include <fog_fragment>
            return;
          }
        #endif
        #include <lights_toon_fragment>`,
          )
          .replace(
            '#include <opaque_fragment>',
            `outgoingLight += cbGlow;
#include <opaque_fragment>`,
          );
    }));
}
function Ze(d, s) {
  const c = new WeakMap(),
    V = new WeakMap(),
    j = new WeakSet();
  return (C) =>
    C.traverse((T) => {
      const n = T.material;
      if (!n || j.has(n)) return;
      if (T.name === 'steam') {
        ((n.uniforms.cbScree = d.cbScree), (n.fragmentShader = Ye), j.add(n));
        return;
      }
      if (!n.isMeshToonMaterial || n.transparent) return;
      const _ = Object.prototype.hasOwnProperty.call(ue, T.name) ? T.name : 'prop';
      if (_ !== 'prop')
        (ie(n, _, d),
          _ === 'ground' &&
            n.addEventListener('dispose', () => {
              (d.cbPaving.value.dispose(), d.cbField.value.dispose());
            }));
      else {
        const E = s && T.isInstancedMesh ? V : c;
        if (!E.has(n)) {
          const W = n.clone();
          ((W.onBeforeCompile = n.onBeforeCompile),
            (W.customProgramCacheKey = n.customProgramCacheKey),
            s &&
              !T.geometry.attributes.occ &&
              !T.geometry.attributes.gloss &&
              !T.geometry.attributes.pat &&
              n.customProgramCacheKey() !== 'sanctuary-vc-hull' &&
              ((W.defines.WINTER_PLAIN = 1),
              n.customProgramCacheKey() === 'toon-vc-hull' && (W.defines.FIELD_INK = 1)),
            ie(W, _, d),
            E.set(n, W));
        }
        T.material = E.get(n);
      }
      j.add(T.material);
    });
}
async function Je(d) {
  const s = new Image();
  return ((s.src = De('truongbach/cinder/' + d)), await s.decode(), s);
}
async function lt() {
  const [d, s, c, V, j, C, T, n] = await Promise.all(
    [
      'seal.jpg',
      'doors.jpg',
      'scree.jpg',
      'causeway.jpg',
      'fir.png',
      'standard.png',
      'maple.png',
      'birch.png',
    ].map(Je),
  );
  return (_, E) =>
    Qe(_, { seal: d, doors: s, scree: c, causeway: V, fir: j, standard: C, maple: T, birch: n }, E);
}
function Y(d, s = !1) {
  const c = new Ce(d);
  return (
    (c.colorSpace = Te),
    (c.anisotropy = s ? 2 : 4),
    s && (c.wrapS = c.wrapT = Le),
    (c.needsUpdate = !0),
    c
  );
}
function Qe(d, s, c) {
  const V = Y(s.causeway, !0),
    j = V.clone();
  j.repeat.setScalar(0.3);
  const C = new ne(...Q),
    T = ce.truongbach.LANES.map(({ pts: a }) => new ne(...a[a.length - 2]).sub(C).normalize()),
    n = {
      cbTime: { value: 0 },
      cbDetail: { value: 1 },
      cbLane: { value: new be() },
      cbLocal: { value: new Me() },
      cbField: { value: null },
      cbSpan: { value: 1 },
      cbScree: { value: Y(s.scree, !0) },
      cbPaving: { value: V },
      cbIsle: { value: new ye(Z.x, Z.z, Z.r, Z.R) },
      cbCourt: { value: C },
      cbBearing: { value: T },
    },
    _ = new Pe({ map: Y(s.doors) });
  _.onBeforeCompile = (a) => {
    ((a.uniforms.cbTime = n.cbTime),
      (a.fragmentShader =
        `uniform float cbTime;
` +
        a.fragmentShader.replace(
          '#include <map_fragment>',
          `
      #include <map_fragment>
      vec3 bronze = diffuseColor.rgb;
      float coal = smoothstep(.32, .72, bronze.r - bronze.g * 2.);
      float pulse = 1. + .14 * sin(cbTime * 3.);
      diffuseColor.rgb = bronze * vec3(.99, .80, .67) + pulse * coal * vec3(4., .86, .08);
    `,
        )));
  };
  const E = Ze(n, c),
    W = Y(s.standard),
    L = new se({
      map: W,
      color: new Se(1.45, 1.18, 1),
      side: te,
      emissive: 11963242,
      emissiveMap: W,
      alphaTest: 0.44,
    }),
    N = new se({ map: Y(s.fir), side: te, vertexColors: !0, alphaTest: 0.38 });
  N.shadowSide = te;
  const R = N.clone();
  ((R.map = Y(s.maple)), (R.alphaTest = 0.33));
  const M = R.clone();
  ((M.map = Y(s.birch)), (M.alphaTest = 0.28));
  let w;
  return {
    stone: j,
    standard: L,
    firCrown: _e,
    needles: N,
    winterTree: Ue,
    leaves: R,
    goldLeaves: M,
    birches: [],
    paintCourt(a, h) {
      const f = a.getContext('2d'),
        D = a.width / h;
      (f.save(),
        f.translate(a.width / 2, a.height / 2),
        f.scale(D, D),
        f.rotate(-Math.PI / 4),
        f.beginPath(),
        f.arc(0, 0, 7.6, 0, 2 * Math.PI),
        f.clip(),
        f.drawImage(s.seal, -7.76, -7.7, 15.52, 15.77),
        f.restore());
    },
    doorSkin(a, h, f, D, i) {
      const I = [-1, 1].map((q, P) => {
        const y = new ke(h - 0.03, f);
        y.translate((q * h) / 2, f / 2, 0.105);
        const B = y.attributes.uv;
        for (let z = 0; z < B.count; z++) B.setX(z, (B.getX(z) + P) * 0.5);
        const S = new fe(y, _);
        return ((S.name = 'cinder-guardian'), (S.matrixAutoUpdate = !1), a.add(S), S);
      });
      return (q) => {
        if (q < 3) for (const P of I) P.matrix.identity();
        else (I[0].matrix.copy(D), I[1].matrix.copy(i));
        for (const P of I) P.matrixWorldNeedsUpdate = !0;
      };
    },
    dress(a) {
      ((w = Ve(d, a, n, L)), (n.cbSpan.value = a.span), (n.cbField.value = Be(a, ce.truongbach, Q)));
    },
    setDetail(a) {
      ((n.cbDetail.value = a === 'low' ? 0 : 1), E(d), w.setDetail(a));
    },
    setLane(a, h, f) {
      a >= 0 && a < 3 && n.cbLane.value.setComponent(a, h ? (f ? 1 : 0.65) : 0);
    },
    update(a, h, f) {
      ((n.cbTime.value = a),
        (w.bridgeChains.visible = f === 'battle' && n.cbDetail.value !== 0),
        n.cbLocal.value.copy(d.matrixWorld).invert(),
        h && w.focus.copy(h));
    },
  };
}
export { lt as loadCinderLake };
