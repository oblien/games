import {
  M as ct,
  D as lt,
  aL as ft,
  S as ht,
  R as pt,
  bf as mt,
  aI as ut,
  V as O,
  m as vt,
  au as gt,
  k as Y,
  l as B,
  c as Q,
  aU as dt,
  B as tt,
  q as bt,
  a as xt,
} from './three.module-DmVVhVvg.js';
import { l as wt, c as Mt } from './field-PjvKIDgU.js';
import { r as Z } from './toon-mYFpz2Z5.js';
import { k as et, i as yt, j as nt, l as zt, t as Ct, a7 as ot, G as Dt } from './map-BTntZ7Ml.js';
import { m as Tt, c as Pt, S as At } from './daohoa-Fdu7jNDQ.js';
import './changbaiLook-BCefswYW.js';
import './cinderAssets-BjOfoaHH.js';
import './preload-helper-ckwbz45p.js';
import './heroSight-BDmX5CEf.js';
import './mergeScenery-DRBigSk7.js';
import './resolve-C556_1NC.js';
import './looks-B8KAUUsr.js';
import './doormarks-CU253iUv.js';
import './stone-TEwUz6Hs.js';
import './slidingPaths-D0BDbZor.js';
const q = 8,
  W = 288,
  K = W - 2 * q,
  st = Math.PI * 2;
function St({ boughs: a, peach: t, twig: p, blossoms: f, bark: v }) {
  const o = Tt(4 * W, 4 * W),
    w = o.getContext('2d');
  function c(h, r, s) {
    const e = h.width / s,
      m = h.height / s;
    for (let x = 0; x < s * s; x++) {
      const u = r + x;
      w.drawImage(h, (x % s) * e, Math.floor(x / s) * m, e, m, (u % 4) * W + q, (u >> 2) * W + q, K, K);
    }
  }
  (c(a, 0, 2), c(t, 4, 1), c(p, 5, 1), c(f, 6, 3));
  const i = Pt(o, !1),
    l = new ct({ map: i, vertexColors: !0, alphaTest: 0.32, side: lt }),
    g = new ft(v);
  ((g.colorSpace = ht), (g.wrapS = pt), (g.wrapT = mt), (g.anisotropy = 4), (g.needsUpdate = !0));
  const n = new ut({ map: g, bumpMap: g, bumpScale: 0.042, vertexColors: !0 });
  return { material: l, wood: n, grow: Bt, boughs: Gt };
}
function X(a, t, p) {
  const f = [],
    v = [],
    o = [],
    w = [],
    c = [],
    i = new O(),
    l = new O(),
    g = new O();
  for (const [h, { path: r, r: s, end: e, detail: m, root: x }] of a.entries()) {
    if (m && !t) continue;
    const u = h === 0,
      y = !u && !x && r.length === 4,
      d = u ? [5, 8, 11][t] : y ? t + 3 : s > 0.09 && t ? 4 : 3,
      b = (r.length - 1) * (u ? t + 1 : y && t === 2 ? 2 : 1),
      z = new vt(r.map((M) => new O(...M))),
      D = p + h * 2.4;
    let P = z.points[0],
      A = 0;
    for (let M = 0; M <= b; M++) {
      const C = M / b,
        T = z.getPoint(C),
        k = z.getTangent(C);
      ((A += P.distanceTo(T)),
        (P = T),
        M || (Math.abs(k.y) < 0.88 ? g.set(0, 1, 0) : g.set(0, 0, 1)),
        l.crossVectors(k, g).normalize(),
        g.crossVectors(l, k));
      const V = f.length / 3,
        U = u ? 0.54 * (1 - C) ** 8 : 0.16 * (1 - C) ** 4,
        j = (s * (1 - C) * (1 - 0.29 * C) + e * C) * (0.81 + U) * (x ? 1 + 1.4 * C * (1 - C) : 1);
      for (let S = 0; S <= d; S++) {
        const G = ((S % d) * 2 * Math.PI) / d + D,
          L = G + C * (u ? 1.18 : 0.52);
        i.copy(g).multiplyScalar(Math.cos(L)).addScaledVector(l, Math.sin(L));
        const _ = Math.sin(4 * G + C * 3) * 0.61 + Math.cos(3 * G - C * 2) * 0.39,
          R = j * (1 + _ * (u ? 0.29 : 0.14)),
          $ = u && !M ? -0.09 : T.y + i.y * R;
        (f.push(T.x + i.x * R, $, T.z + i.z * R), c.push(i.x, i.y, i.z), w.push(S / d, A * 0.64 + D));
        const E = gt.clamp(i.y * 0.7 + 0.8 - $ * 0.74, 0, 1),
          H = (0.87 + 0.29 * _ + 0.24 * i.y) * (0.57 + 0.43 * Math.min(1, Math.max(0, $)));
        if ((v.push(H * (0.87 - 0.35 * E), H * (0.89 + 0.32 * E), H * (0.98 - 0.15 * E)), M && S)) {
          const I = V + S - 1,
            J = I - d - 1;
          (o.push(J, J + 1, I, I, J + 1, I + 1), u && M === b && S > 1 && S < d && o.push(V, I, I + 1));
        }
      }
    }
  }
  const n = new Y();
  return (
    n.setAttribute('position', new B(f, 3)),
    n.setAttribute('color', new B(v, 3)),
    n.setAttribute('uv', new B(w, 2)),
    n.setAttribute('normal', new B(c, 3)),
    n.setIndex(o),
    n
  );
}
const F = ([a, t, p], f, v, o) => [a + Math.cos(f) * v, t + o, p + Math.sin(f) * v];
function it(a, t, p = !1) {
  const f = [],
    v = [],
    o = [],
    w = [],
    c = [],
    i = [],
    l = t === 'white' ? [1, 1.22, 1.28] : t === 'deep' ? [0.95, 0.72, 0.81] : [1, 0.94, 0.92];
  for (const { p: n, a: h, pitch: r, spin: s, r: e, tile: m, light: x } of a) {
    let C = function (T, k) {
      const V = (T - (P ? 0.45 : 0.5)) * 2 * e,
        U = (k - (P ? 0.03 : 0.5)) * 2 * e,
        j = V * z - U * D,
        S = V * D + U * z,
        G = P ? 0 : A ? (T === 0.5 ? 0.38 : -0.11) * e : 0.13 * e,
        L = d * S - b * G,
        _ = b * S + d * G;
      (f.push(n[0] + u * L - y * j, n[1] + _, n[2] + y * L + u * j),
        c.push(...n),
        i.push(-b * u, d, -b * y),
        v.push(((m % 4) + (q + K * T) / W) / 4, (3 - (m >> 2) + (q + K * k) / W) / 4));
      const R = x * (0.94 + (0.21 * _) / e + (0.33 * G) / e);
      o.push(l[0] * R, l[1] * R, l[2] * R);
    };
    const u = Math.cos(h),
      y = Math.sin(h),
      d = Math.cos(r),
      b = Math.sin(r),
      z = Math.cos(s),
      D = Math.sin(s),
      P = m === 5,
      A = !p && m < 5,
      M = f.length / 3;
    if ((C(0, 0), C(1, 0), C(1, 1), C(0, 1), A)) {
      C(0.5, 0.5);
      for (let T = 0; T < 4; T++) w.push(M + T, M + ((T + 1) % 4), M + 4);
    } else w.push(M, M + 1, M + 2, M, M + 2, M + 3);
  }
  const g = new Y();
  return (
    g.setAttribute('position', new B(f, 3)),
    g.setAttribute('color', new B(o, 3)),
    g.setAttribute('uv', new B(v, 2)),
    g.setAttribute('pivot', new B(c, 3)),
    g.setAttribute('normal', new B(i, 3)),
    g.setIndex(w),
    g
  );
}
function rt(a, t) {
  const p = a === 'white' ? [2, 4, 2, 0, 4] : a === 'deep' ? [1, 0, 3, 1, 0] : [0, 4, 0, 2, 1],
    f = [],
    v = [];
  function o(c, i, l, g, n, h) {
    const r = Math.atan2(i[2] - c[2], i[0] - c[0]),
      s = t() * st,
      e = Math.hypot(i[2] - c[2], i[0] - c[0]),
      m = i[1] - c[1],
      x = Math.hypot(e, m) > l * 1.05,
      u = c.map((b, z) => (b + i[z]) * 0.5),
      y = x ? F(u, r + Math.PI / 2, l * 0.17 * Math.cos(s), l * 0.16 * Math.sin(s)) : u;
    h && h.push({ path: x ? [c, y, i] : [c, i], r: l * 0.022, end: 0.005, detail: !n });
    const d = 3 + Math.floor(t() * 4);
    for (let b = 0; b < d; b++) {
      const z = b === d - 1 ? 0.88 + t() * 0.1 : (b + t() * 0.76) / (d - 1),
        D = s + b * 2.4 + t() * 0.73,
        P = b === 1 || (z < 0.81 && t() < 0.43),
        A = l * (P ? 0.44 + 0.23 * t() : 0.16 + 0.14 * t()) * (1 - 0.17 * z),
        M = z < 0.5 ? c : i,
        C = y.map((L, _) => L + (M[_] - L) * Math.abs(z * 2 - 1)),
        T = A * (0.09 + t() * 0.27),
        k = F(C, r + Math.PI / 2, T * Math.cos(D), T * Math.sin(D)),
        V = P ? p[Math.floor(t() * p.length)] : 6 + Math.floor(t() * 9),
        U = t() * 2.02 - 1.01,
        j = e * Math.cos(D) * Math.cos(U) + m * Math.sin(U),
        S = P ? Math.atan2(e * Math.sin(D), j) + (t() - 0.5) * 1.3 : st * t(),
        G = { p: k, r: A, tile: V, a: r + D, pitch: U, spin: S, light: g * (0.78 + 0.23 * z + t() * 0.17) };
      (f.push(G), n && (b === 1 || b === d - 1) && v.push({ ...G, r: A * 1.42 }));
    }
    if (t() < 0.48) {
      const b = Math.atan2(m, e);
      f.push({
        p: i,
        a: r + t() - 0.5,
        pitch: b + t() - 0.5,
        spin: t() - 0.5,
        r: l * (0.32 + t() * 0.23),
        tile: 5,
        light: g,
      });
    }
  }
  function w() {
    for (const c of f)
      if (!(c.tile >= 5))
        for (const i of f) {
          const l = c.p[1] - i.p[1];
          if (l <= 0 || l > c.r * 2) continue;
          const g = (c.p[0] - i.p[0]) ** 2 + (c.p[2] - i.p[2]) ** 2 + l * l * 0.4,
            n = c.r + i.r * 0.65;
          i.light *= 1 - 0.28 * Math.max(0, 1 - g / (n * n));
        }
    for (const c of f) c.light = Math.max(0.38, c.light);
    return it(f, a);
  }
  return { twig: o, mesh: w, lite: v };
}
function Gt(a, t) {
  const { twig: p, mesh: f } = rt(t, Z(9183 + a[0].a * 723));
  for (const { p: v, a: o, r: w, lift: c, light: i } of a) p(v, F(v, o, w * 0.78, w * c * 0.73), w * 1.12, i);
  return f();
}
function Bt(a, t, p, f, v) {
  const o = Z(Math.floor(v * 1e6)),
    w = a[0],
    c = w.r,
    i = f === 'old' || f === 'grand';
  if (i) {
    const [, e, m] = w.path;
    ((e[0] *= 0.49 + 0.19 * Math.cos(v)),
      w.path.splice(2, 0, [e[0] * 0.31, (e[1] + m[1]) * 0.5, e[2] + 0.12 * Math.sin(v)]));
    const x = [];
    for (let u = 0; u < 5; u++) {
      const y = v + (u * 2 * Math.PI) / 5 + o() * 0.28,
        d = [e[0] * 0.68, 0.49, e[2] * 0.6],
        b = F(d, y, 0.52, 0.21 * o() - 0.33),
        z = F(b, y + 0.64 - o() * 1.21, 0.36 + o() * 0.32, 0.078 - b[1]),
        D = F(z, y, 0.24, -0.16);
      x.push({ path: [d, b, z, D], r: c * 0.56, end: 0.023, detail: u > 2, root: !0 });
    }
    a.push(...x);
  }
  const { twig: l, mesh: g, lite: n } = rt(p, o),
    h = a.slice(1).filter((e) => !e.root);
  for (const { path: e } of h)
    for (const m of e.slice(1))
      ((m[1] += (o() - 0.5) * t * 0.63), (m[0] += (o() - 0.5) * t * 0.26), (m[2] += (o() - 0.5) * t * 0.26));
  for (const { path: e } of h) {
    const m = e.length === 4,
      x = m ? 4 + Math.floor(o() * 3) : 1 + Math.floor(o() * 2.7),
      u = (o() - 0.35) * 1.27,
      y = t * (0.78 + 0.34 * o());
    for (let d = 0; d < x; d++) {
      const b = d === 0 ? e.length - 1 : 1 + Math.floor(o() * (e.length - 1)),
        z = e[b - 1],
        D = e[b],
        P = Math.atan2(D[2] - z[2], D[0] - z[0]) + (o() - 0.5) * (d === 0 ? 1.4 : 3.52),
        A = u + (o() - 0.5) * 1.51,
        M = y * (0.74 + o() * 0.8),
        C = F(D, P, Math.cos(A) * M, Math.max(0.55 * t - D[1], Math.sin(A) * M)),
        T = d === 0 || (m && d < 3);
      l(D, C, y, 0.75 + 0.31 * o(), T, a);
    }
  }
  if (i) {
    const e = w.path.at(-1);
    for (let m = 0; m < 3; m++) {
      const x = v + 1.2 + m * 1.69 + o() * 0.72,
        u = F(e, x, t * (0.4 + 0.67 * o()), t * (0.81 + 0.24 * o())),
        y = F(u, x + 0.71, t * (0.35 + 0.45 * o()), t * (0.76 + 0.83 * o()));
      (a.push({ path: [e, u], r: c * 0.2, end: 0.028, detail: m !== 0 }),
        l(u, y, t * 0.85, 0.97, m === 0, a));
    }
  }
  const r = X(a, 0, v),
    s = X(a, 1, v);
  return { g: f === 'dwarf' ? s : X(a, 2, v), lo: s, low: r, flowers: g(), flowerLo: it(n, p, !0) };
}
const at = `
  vec2 tabletUV = vec2(fract(vMapUv.x*9.), vMapUv.y);
  vec2 p = tabletUV - .5;
  vec2 uv = tabletUV * vec2(.49, .8) + vec2(floor(vMapUv.x*9.)*.391, .12);
  vec3 cut = texture2D(fGarden, uv).rgb;
  float dust = texture2D(fMoss, mat2(.6,.8,-.8,.6)*uv).g;
  vec3 inlay = diffuseColor.rgb;
  float face = smoothstep(.035,.84,inlay.g);
  float gilt = smoothstep(.09,.38,inlay.r-inlay.b);
  float glyph = (1.-smoothstep(.21,.40,inlay.g)) *
    (1.-smoothstep(.24,.29,max(abs(p.x)*.84,abs(p.y))));
  float lip = 1.-smoothstep(.38,.477,max(abs(p.x),abs(p.y)));
  float recess = 1.-smoothstep(.464,.495,max(abs(p.x),abs(p.y)));
  float grain = fLuma(cut);
  vec3 slate = (vec3(.045,.082,.088) + cut*.68) * (.74+.48*face);
  slate *= (.45+.53*face+.32*dust) * (.62+.38*recess);
  // The inner and outer cut edges of the trigrams catch different light.
  float bevel = smoothstep(.058,.22,inlay.g);
  float gold = smoothstep(.24,.46,inlay.g)*gilt;
  vec3 bronze = vec3(.79,.41,.115)*(.18+grain+.48*dust+gold*.53);
  diffuseColor.rgb = mix(slate, bronze, gilt);
  vec3 engraving = vec3(.012,.028,.031)+cut*.21+vec3(.055,.081,.073)*bevel;
  diffuseColor.rgb = mix(diffuseColor.rgb, engraving, glyph);
  float amber = gilt + .48*glyph*bevel + .09*(1.-lip);
  vec3 dhGlow = amber * vec3(.97,.42,.105) * (.038 + dhWarn * .76);
  // The signalling current always travels inland from an active landing,
  // independent of which arch has turned to face its ships.
  float bearing = atan(fPos.x,-fPos.z);
  int landing = int(mod(floor(bearing*1.27324+.5),8.));
  float pulse = .5 + .5*cos(length(fPos.xz)*.783+fTime*4.6);
  float surge = dhLane[landing]*(.20+.8*pulse*pulse*pulse);
  dhGlow += vec3(1.14,.51,.093)*surge*(glyph*(.2+bevel*.91)+gilt*.56);
  float dhWet = .56 + gilt;
`;
function N(a, t) {
  return `
    vec2 p = (vMapUv - .5) * vec2(1.,-1.) * ${(a * 2).toFixed(2)};
    vec2 q = mat2(.92388,-.38268,.38268,.92388) * p;
    vec3 cut = texture2D(fGarden,q/10.6).rgb;
    vec3 turf = texture2D(fMoss,p/8.9+.31).rgb;
    float drift = texture2D(fMoss,q/29.).g;
    vec3 c = diffuseColor.rgb;
    float r = length(p);
    float value = fLuma(c);
    float gilt = smoothstep(.21,.40,c.r-c.b)*smoothstep(.32,.56,c.g);
    float blossom = smoothstep(.10,.34,c.r-c.g)*smoothstep(.03,.15,c.b-c.g);
    float green = smoothstep(-.04,.062,c.g-c.r);
    float water = smoothstep(.038,.28,c.b-c.r)*smoothstep(.05,.18,c.g-c.r);
    float worn = smoothstep(.04,.87,value);
    float path = smoothstep(.18,.84,value);
    float age = .71 + .63*drift;
    vec3 stone = cut * vec3(.90,.99,1.02) + vec3(.037,.058,.067);
    vec3 loam = turf * vec3(.67,.87,.91) + vec3(.012,.033,.044);
    float metal = gilt;
    ${t}
    vec3 bronze = vec3(.78,.42,.127) * (.19 + fLuma(cut)*1.58 + drift*.31+.26*gilt);
    vec3 paving = stone * (.26+.93*worn);
    vec3 soil = loam * (.52+1.48*value);
    vec3 courtyards = mix(soil,paving,path);
    courtyards = mix(courtyards,vec3(.024,.17,.19)+.31*c,water);
    courtyards = mix(courtyards,bronze,metal);
    courtyards = mix(courtyards,vec3(.64,.235,.246)*(.46+c.r),blossom*.87);
    diffuseColor.rgb = courtyards*age;
    float dhWet = .21 + path*.53 + metal*.84;
    vec3 dhGlow = metal * vec3(.93,.36,.071) * (.053+.69*dhWarn*signal);
  `;
}
const Ft = N(
    Ct + 0.25,
    `
  float signal = 1.;
  path = 1.;
  float edge = min(r-14.5,22.5-r);
  float band = 1.-smoothstep(.05,.12,abs(edge-.29));
  metal = max(metal,band*.87);
  stone *= mix(.54,1.,smoothstep(.04,1.18,edge+.44*drift));
  // Petals caught in the engraved lotus darken below its gilt rim.
  float blush = smoothstep(.07,.16,c.r-c.g)*smoothstep(.04,.12,c.b-c.g);
  metal = max(metal,blush*(1.-smoothstep(.21,.49,c.g))*.91);
  blossom *= .68*smoothstep(.16,.58,c.g);
`,
  ),
  kt = N(
    zt - 0.6,
    `
  float signal = 0.;
  path = 1.-green;
  stone = mix(stone, vec3(.021,.037,.052)+cut*.29, (1.-smoothstep(.08,.22,value)));
  stone *= 1.+.32*(1.-smoothstep(4.,5.,r));
  metal = max(metal,1.-smoothstep(.04,.11,abs(r-4.34)));
`,
  ),
  Ut = N(
    nt + 0.4,
    `
  float signal = 0.;
  path = smoothstep(.57,.91,c.g);
  blossom *= smoothstep(.53,.95,c.r);
  // Footworn stone and the deep shade between roots.
  loam *= .63+.61*smoothstep(.028,.34,value);
  metal = 0.;
`,
  ),
  Lt = N(
    At,
    `
  float signal = 1.-smoothstep(${ot},${ot + 0.43},abs(r-${Dt.toFixed(1)}));
  float sand = smoothstep(79.,87.,r+drift*3.);
  float lawn = (1.-smoothstep(47.,53.,r)) + smoothstep(54.,60.,r)*(1.-sand);
  path = smoothstep(.59,.91,c.g) * (1.-green);
  float grains = .32 + fLuma(turf)*1.35 + .43*drift;
  vec3 grit = vec3(.52,.41,.33)*grains;
  loam = mix(grit,loam,clamp(green+.73*lawn,0.,1.));
  loam *= mix(1.,.58,smoothstep(86.,88.6,r+drift*.5));
  metal *= smoothstep(.45,.73,c.g);
`,
  ),
  Vt = `
  vec3 pos = dhObject;
  vec2 uv = vec2(pos.x-pos.z+.13*pos.y,pos.y*1.31+.71*(pos.x+pos.z));
  vec3 c = diffuseColor.rgb;
  float l = fLuma(c);
  float grain = texture2D(fGarden,uv/6.4).g;
  vec3 leaf = texture2D(fMoss, uv/3.8).rgb;
  float ridge = texture2D(fMoss, vec2(uv.x/2.,uv.y/9.)).g;
  float fern = smoothstep(-.012,.08,c.g-c.r) * (1.-smoothstep(.3,.52,c.b));
  float bronze = smoothstep(.24,.47,c.g-c.b)*smoothstep(.29,.62,c.r);
  float lacquer = smoothstep(.112,.29,c.r-c.g)*(1.-smoothstep(.15,.31,c.g));
  float enamel = smoothstep(.18,.56,c.b)*.58;
  float porcelain = smoothstep(.32,.77,l);
  float y = fPos.y;
  float foot = 1.-smoothstep(.05,1.35,y);
  vec3 tint = mix(vec3(l),c,.64);
  tint *= mix(vec3(.59,.72,.79), vec3(.52,.63,.72),porcelain);
  tint = mix(tint, vec3(.58,.105,.065)*(.13+l*2.),lacquer);
  tint = mix(tint,vec3(.64,.345,.088),bronze);
  tint = mix(tint,c*.79,enamel);
  float patina = smoothstep(.14,.36,ridge+leaf.g*.56-.1*grain);
  tint = mix(tint,vec3(.03,.105,.088),patina*bronze*.64);
  tint *= (.57 + 1.66*grain + ridge*1.31);
  tint += vec3(.015,.021,.027)*(.41+ridge*2.)*(1.-smoothstep(.04,.33,l));
  tint = mix(tint, leaf*.85 + vec3(.008,.023,.017),fern);
  float moss = smoothstep(.06,.33,leaf.g)*foot*(1.-lacquer);
  tint = mix(tint,leaf*.59,.67*moss);
  diffuseColor.rgb = tint * (1.-.31*foot);
  vec3 dhGlow = vec3(.14,.065,.011)*bronze*(1.-patina);
  float dhWet = .17 + bronze*.92 + lacquer*.43 + enamel;
`,
  _t = `
  if (fDetail > 0.) {
    float relief = sqrt(max(.0001,fLuma(diffuseColor.rgb)));
    normal = fRelief(normal,-vViewPosition,relief,.088);
    vec3 halfDir = normalize(normalize(vViewPosition)+mat3(viewMatrix)*normalize(vec3(-20.,35.,12.)));
    float sheen = pow(max(0.,dot(halfDir,normal)),42.);
    dhGlow += vec3(.10,.14,.155)*sheen*dhWet;
  }
`;
function Rt(a, t, p) {
  const f = a.onBeforeCompile,
    v = a.customProgramCacheKey();
  ((a.customProgramCacheKey = () => v + '|peach-wind'),
    (a.onBeforeCompile = function (o, w) {
      (f.call(this, o, w),
        Object.assign(o.uniforms, { fTime: t, fDetail: p }),
        (o.vertexShader =
          `attribute vec3 pivot;
uniform float fTime, fDetail;
` +
          o.vertexShader.replace(
            '#include <begin_vertex>',
            `
      #include <begin_vertex>
      // Keep the silhouette of a round bunch when seen from the side.
      // Turn partway toward the lens around its stem. The lighting and
      // wind still follow the wood as the maze turns.
      vec3 eye = normalize((cameraPosition - (modelMatrix * vec4(pivot,1.)).xyz) * mat3(modelMatrix));
      vec3 aim = normalize(normal + .96*eye);
      vec3 axis = cross(normal,aim);
      vec3 swing = cross(axis,position-pivot);
      transformed += swing + cross(axis,swing)/(1.+dot(normal,aim));
      float gust = dot(position.xz, vec2(.41,.19)) - fTime*1.39;
      // Nearby buds move together regardless of how they face the sun.
      float sway = (.031*sin(gust) + .013*sin(gust*1.7 + position.y*2.3))*fDetail;
      transformed += vec3(1.,.27,.53)*sway*smoothstep(.24,2.6,position.y);
      float lit = smoothstep(.27,3.96,position.y+sin(gust*.51)*.33);
      vec3 facing = normalize(mat3(modelMatrix)*normal);
      float sun = abs(dot(facing,normalize(vec3(-20.,35.,12.))));
      vColor.rgb *= mix(vec3(.30,.32,.46),vec3(1.04,.95,.94),lit);
      vColor.rgb *= mix(vec3(.62,.6,.7),vec3(1.13,1.06,1.),sun);
    `,
          )),
        (o.fragmentShader = o.fragmentShader.replace(
          '#include <alphatest_fragment>',
          `
      #include <alphatest_fragment>
      float petal = dot(diffuseColor.rgb, vec3(.26,.58,.16));
      diffuseColor.rgb = mix(vec3(petal), diffuseColor.rgb, .81);
    `,
        )));
    }));
}
async function se() {
  const a = await wt('daohoa', [
    'garden',
    'moss',
    'peach.png',
    'boughs.png',
    'twig.png',
    'blossoms.png',
    'bark',
  ]);
  return a && ((t) => Wt(t, a));
}
function Wt(a, t) {
  const p = Mt(a, { garden: t.garden, moss: t.moss }),
    { fTime: f, fDetail: v } = p.uniforms,
    o = { value: 0 },
    w = { value: 0 },
    c = { value: new Float32Array(8) },
    i = new WeakSet();
  function l(n, h, r, s = o) {
    (i.add(n),
      p.apply(n, 'daohoa-' + h, {
        uniforms: { dhWarn: s, dhLane: c },
        common: h === 'wood' ? 'varying vec3 dhObject;' : 'uniform float dhWarn, dhLane[8];',
        surface: r + _t,
        light: 'outgoingLight += dhGlow;',
      }));
  }
  function g(n) {
    if (i.has(n)) return;
    const h = n.onBeforeCompile;
    ((n.onBeforeCompile = function (r, s) {
      (h.call(this, r, s),
        (r.vertexShader =
          `varying vec3 dhObject;
` +
          r.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
 dhObject = position;`,
          )));
    }),
      l(n, 'wood', Vt));
  }
  return {
    peach: St(t),
    dressArch: jt,
    setLane(n, h, r) {
      c.value[n] = h ? (r ? 1 : 0.45) : 0;
    },
    dress({
      sea: n,
      branches: h,
      groveFlowers: r,
      grove: s,
      lampsF: e,
      lampsG: m,
      glowMat: x,
      laneMesh: u,
      haloMesh: y,
      stone: d,
      slabs: b,
      garden: z,
      groveFloor: D,
      ringFloor: P,
      shoreMat: A,
    }) {
      for (const M of [h, r]) Rt(M, f, v);
      (d.forEach(g),
        l(b[0], 'tablet', at),
        l(b[1], 'tablet', at, w),
        l(z.material, 'garden', kt),
        l(D.material, 'grove', Ut),
        l(P.material, 'ring', Ft),
        l(A, 'shore', Lt, w),
        (x.opacity = 0.62),
        (u.material.opacity = 0.31),
        (y.material.opacity = 0.71),
        (n.material.defines = { MOON_GARDEN: 1 }));
      for (const [M, C] of [
        [a, e],
        [s, m],
      ])
        M.add(It(C, p.uniforms, M === s));
    },
    setDetail(n) {
      (p.setDetail(n),
        a.traverse((h) => {
          var r;
          (r = h.material) != null && r.isMeshToonMaterial && g(h.material);
        }));
    },
    update(n, h, r) {
      (p.update(n), (o.value = h), (w.value = r ? 0 : h));
    },
  };
}
function jt(a, t, p) {
  const f = { parent: t, cast: !1, outline: !1, min: 'mid' },
    v = (n, h, r, s) => a.stick(n, h, r, s, f),
    o = new Q(0.082, 0.184, 0.26, 8, 1, !0),
    w = new Q(0.192, 0.205, 0.045, 8),
    c = new dt(0.11),
    i = new tt(0.123, 0.41, 0.036),
    l = new Q(0.409, 0.41, 0.23, 12),
    g = new tt(1.32, 0.089, 1.32);
  for (const n of [-1, 1]) {
    const h = n * 3.05;
    a(g, p.stoneDark, [h, 0.716, 0], f);
    for (const r of [1.26, 4.02]) a(l, p.tileDark, [h, r, 0], f);
    for (const r of [-1, 1]) {
      const s = n * 4.48,
        e = r * 1.46;
      (v([s, 5.92, e], [s, 5.29, e], 0.022, p.bronze),
        a(c, p.gold, [s, 5.37, e], f),
        a(o, p.bronze, [s, 5.16, e], f),
        a(w, p.gold, [s, 5.02, e], f),
        v([s, 5.1, e], [s, 4.82, e], 0.017, p.gold),
        a(i, p.lacquer, [s, 4.64, e], { ...f, rot: [0, n * 0.56, 0] }),
        v([h, 3.68, r * 0.18], [h, 5.88, r * 1.55], 0.093, p.tileDark),
        v([h, 4.14, r * 0.16], [h, 5.71, r * 1.17], 0.032, p.gold));
    }
  }
}
function It(a, t, p) {
  const f = [],
    v = [],
    o = [],
    w = [],
    c = [];
  function i(s, e, m, x, u, y) {
    const d = f.length / 3;
    for (const [b, z] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      (f.push(s, e, m), v.push(b, z), o.push(x, u), w.push(...y));
    c.push(d, d + 1, d + 2, d, d + 2, d + 3);
  }
  for (const { m: s, c: e } of a) {
    const m = s.elements[12],
      x = s.elements[13],
      u = s.elements[14],
      y = p ? (x > 2.4 ? 2.65 : 1.73) : 2.13;
    i(m, x, u, y, y, p ? [e.r, e.g * 0.87, e.b * 0.69] : [1.37, 0.43, 0.108]);
  }
  const l = Z(8327),
    g = p ? nt - et : 12;
  for (let s = 0; s < 64; s++) {
    const e = (Math.PI * 2 * (s + l())) / 64,
      m = (p ? et : yt - 5) + l() * g,
      x = Math.cos(e) * m,
      u = Math.sin(e) * m;
    i(x, 0.64 + l() * 1.3, u, 4 + l() * 6, -(0.74 + l() * 1.58), [0.24, 0.35, 0.41]);
    for (let y = 0; y < 3; y++)
      i(x + l() * 4 - 2, 0.8 + l() * 2.24, u + l() * 4 - 2, -0.26, 0.26, [1.45, 0.96, 0.39]);
  }
  const n = new Y();
  for (const [s, e, m] of [
    ['position', f, 3],
    ['uv', v, 2],
    ['tint', w, 3],
    ['size', o, 2],
  ])
    n.setAttribute(s, new B(e, m));
  n.setIndex(c);
  const h = new bt({
      transparent: !0,
      depthWrite: !1,
      premultipliedAlpha: !0,
      uniforms: { fTime: t.fTime, fDetail: t.fDetail, fMoss: t.fMoss },
      vertexShader: `
      uniform float fTime, fDetail;
      attribute vec2 size;
      attribute vec3 tint;
      varying vec2 vUV;
      varying vec3 vTint;
      varying float vMist,vPhase,vFade,vBug;
      void main() {
        vMist = step(size.y,0.);
        vBug = step(size.x,0.);
        vUV = uv;
        vPhase = dot(position.xz,vec2(.81,.64));
        vTint = tint;
        vec3 p = position;
        p.x += vMist*2.1*sin(fTime*.18+vPhase);
        float phase = fTime*.94+vPhase*6.;
        p += vBug*vec3(.52*cos(phase),.34*sin(1.61*phase),.82*sin(phase));
        vec4 view = modelViewMatrix * vec4(p,1.);
        vFade = (1.-smoothstep(60.,96.,-view.z))*smoothstep(3.,11.,-view.z);
        vFade *= mix(1.,smoothstep(-.6,.9,sin(phase*1.36)),vBug);
        view.xy += uv*abs(size)*mix(1.,fDetail,vMist+vBug);
        view.z += mix(.42,.0,vMist+vBug);
        gl_Position = projectionMatrix*view;
      }`,
      fragmentShader: `
      varying vec2 vUV;
      varying vec3 vTint;
      varying float vMist,vPhase,vFade,vBug;
      uniform float fTime;
      uniform sampler2D fMoss;
      void main() {
        float d = dot(vUV,vUV);
        float edge = 1.-smoothstep(.03,1.,d);
        if (vMist > .5) {
          vec2 uv = vUV*vec2(.36,.17)+vec2(fTime*.014,vPhase);
          float wisp = texture2D(fMoss,uv,3.).g;
          float a = (.043+.29*wisp)*vFade*edge;
          gl_FragColor = vec4(a*vTint,a);
        } else if (vBug > .5) {
          float core = 1.-smoothstep(.002,.022,d);
          gl_FragColor = vec4(vTint*vFade*(1.7*core+.16*exp(-5.*d)),0.);
        } else {
          float flame = 1.+.061*sin(fTime*7.7+vPhase);
          float corona = vFade*flame*(.078*edge*edge + .245*exp(-17.*d));
          gl_FragColor = vec4(vTint*corona,0.);
        }
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
    r = new xt(n, h);
  return ((r.frustumCulled = !1), (r.name = p ? 'grove-mist' : 'coastal-mist'), (r.renderOrder = 2), r);
}
export { se as loadMoonGarden };
