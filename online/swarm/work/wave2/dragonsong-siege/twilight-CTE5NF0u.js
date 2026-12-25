import {
  b0 as ve,
  D as Y,
  a as $,
  a2 as fe,
  a3 as me,
  l as ge,
  P as pe,
  u as xe,
  ad as W,
  V as ee,
  au as te,
} from './three.module-DmVVhVvg.js';
import {
  Y as be,
  M as ye,
  Z as we,
  _ as ke
} from './map-BTntZ7Ml.js';
import {
  i as X,
  s as Se
} from './changbaiLook-BCefswYW.js';
import {
  l as De,
  c as Me
} from './field-PjvKIDgU.js';
import {
  f as Ue,
  e as Pe,
  a as Te
} from './firelight-BSdzo6cN.js';
import {
  T as _,
  a as he,
  r as B
} from './stone-TEwUz6Hs.js';
import {
  t as R
} from './toon-mYFpz2Z5.js';
import './cinderAssets-BjOfoaHH.js';
const D = 9458467,
  V = 15711593,
  A = 16770730,
  F = 4401694,
  I = 1651523,
  Z = 792871,
  oe = 2790029,
  G = 0,
  ze = 1,
  H = 2,
  je = 3,
  Ce = 4,
  qe = 5.96;

function Ve(y) {
  const M = y === 'low',
    z = he(),
    U = [];
  let w = G;

  function k(...e) {
    z.quad(...e);
    for (let t = 0; t < 6; t++) U.push(w);
  }

  function h(e, t, n = !0) {
    for (let o = 1; o < e.length; o++) {
      const s = e[o - 1],
        r = e[o];
      for (let l = 0; l < s.length - (n ? 0 : 1); l++) {
        const g = (l + 1) % s.length;
        k(s[l], s[g], r[g], r[l], t[l % t.length]);
      }
    }
  }

  function v(e, t, n, o = !1) {
    const s = e.map(([r, l, g], f) => {
      const a = e[Math.max(f - 1, 0)],
        c = e[Math.min(f + 1, e.length - 1)],
        m = c[0] - a[0],
        u = c[1] - a[1],
        C = g / Math.hypot(m, u),
        x = (K, p) => [r - u * C * K, l + m * C * K, p],
        L = [x(-1, t), x(-0.2, t + 0.51 * g), x(1, t)];
      return o ? [...L, x(0.8, -t), x(-0.8, -t)] : L;
    });
    h(s, n, o);
  }
  const j = (e, t = M ? 8 : 12) => {
    for (let n = 1; n < e.length; n++) {
      const [o, s] = e[n - 1],
        [r, l, g] = e[n];
      for (let f = 0; f < t; f++) {
        const a = (f * _) / t,
          c = ((f + 1) * _) / t;
        k(B(a, s, o), B(c, s, o), B(c, l, r), B(a, l, r), g);
      }
    }
  };

  function d(e, t, n, o, s, r = 4) {
    const l = (f, a, c) => [e + n * a * Math.sin((_ * f) / r), t + o * a * Math.cos((_ * f) / r), s + c * n],
      g = [
        [0.96, -0.32],
        [1, 0, D],
        [0.85, 0.13, A],
        [0.64, 0.15, F],
        [0.54, 0.26, V],
        [0.29, 0.45, oe],
      ];
    for (let f = 1; f < g.length; f++) {
      const [a, c] = g[f - 1],
        [m, u, C] = g[f];
      w = f > 4 ? H : G;
      for (let x = 0; x < r; x++) {
        const L = f === 5 ? (x < r / 2 ? 601396 : 1596504) : C;
        k(l(x, a, c), l(x + 1, a, c), l(x + 1, m, u), l(x, m, u), L, C);
      }
    }
    for (let f = 0; f < r; f++)
      (z.tri(
          l(f, 0.29, 0.45),
          l(f + 1, 0.29, 0.45),
          l(0, 0, 0.53),
          oe,
          f === r - 1 ? 12253157 : 1335907,
          8971470,
        ),
        U.push(H, H, H));
    w = G;
  }
  w = ze;
  for (const e of [-1, 1]) {
    const t = [
        [0.89, 0.21],
        [1.95, 0.29],
        [4.95, 0.36],
        [5.43, 0.396],
        [5.78, 0.39],
      ],
      n = [
        [-1, 0],
        [-0.86, 0.051],
        [-0.3, 0.148],
        [-0.23, 0.12],
        [-0.07, 0.119],
        [0.07, 0.119],
        [0.23, 0.12],
        [0.3, 0.148],
        [0.86, 0.051],
        [1, 0],
      ];
    h(
      t.map(([o, s]) => n.map(([r, l]) => [s * r, o, (e * l * s) / 0.39])),
      [16775935, 10337485, 15005947, I, 8510190, I, 4019054, 5863056, 15661823],
      !1,
    );
  }
  w = G;
  for (let e = 0; e < 7; e++) {
    const t = 4.89 - e * 0.435,
      n = 0.065 - e * 0.004,
      o = 0.121 - e * 0.004;
    v(
      [
        [0, t - 0.11, 0.001],
        [0, t, n],
        [0, t + 0.11, 0.001],
      ],
      o,
      [V, A],
    );
  }
  for (const e of [-1, 1]) {
    const t = (o) => o.map(([s, r, l]) => [s * e, r, l]);
    (v(
        t([
          [0.205, 5.99, 0.215],
          [0.2, 5.62, 0.2],
          [0.17, 5.34, 0.124],
          [0.1, 5.13, 0.057],
          [0, 5.04, 0.008],
        ]),
        0.164,
        [I, Z, D, F, D],
        !0,
      ),
      v(
        t([
          [0.38, 5.68, 0.036],
          [0.29, 5.35, 0.031],
          [0.17, 5.14, 0.024],
          [0, 4.98, 0.006],
        ]),
        0.197,
        [A, D],
      ),
      v(
        t([
          [0.25, 5.33, 0.024],
          [0.17, 5.03, 0.016],
          [0.16, 4.47, 0.002],
        ]),
        0.147,
        [V, D],
      ));
    const n = t([
      [0, 5.96, 0.245],
      [0.31, 5.95, 0.238],
      [0.61, 6.08, 0.18],
      [0.86, 6.12, 0.16],
      [1.07, 6.07, 0.125],
      [1.19, 5.93, 0.109],
      [1.18, 5.79, 0.081],
      [1.07, 5.73, 0.052],
      [1.01, 5.81, 0.009],
    ]);
    (v(n, 0.127, [D, V, F, D, D], !0),
      v(
        t([
          [0.1, 6.03, 0.12],
          [0.34, 6.01, 0.105],
          [0.66, 6.11, 0.079],
          [0.86, 6.14, 0.065],
          [1.04, 6.085, 0.047],
          [1.14, 5.96, 0.029],
          [1.14, 5.82, 0.002],
        ]),
        0.208,
        [Z, I],
      ),
      v(
        t([
          [0.12, 6.12, 0.075],
          [0.4, 6.22, 0.069],
          [0.79, 6.28, 0.058],
          [1.13, 6.26, 0.052],
          [1.37, 6.36, 0.038],
          [1.52, 6.58, 0.003],
        ]),
        0.14,
        [V, A, D, D, F],
        !0,
      ),
      v(
        t([
          [0.18, 5.88, 0.098],
          [0.41, 5.83, 0.081],
          [0.69, 5.91, 0.069],
          [0.81, 6.01, 0.049],
          [0.74, 6.1, 0.034],
          [0.66, 6.05, 0.028],
          [0.69, 5.99, 0.004],
        ]),
        0.235,
        [D, A],
      ),
      v(
        t([
          [0.11, 6.13, 0.048],
          [0.38, 6.32, 0.057],
          [0.5, 6.51, 0.043],
          [0.53, 6.69, 0.004],
        ]),
        0.092,
        [D, V, D, F, F],
        !0,
      ),
      M ||
      (v(
          t([
            [0.23, 6.05, 0.026],
            [0.55, 6.17, 0.023],
            [0.81, 6.2, 0.019],
            [1.03, 6.14, 0.003],
          ]),
          0.25,
          [V, A],
        ),
        v(
          t([
            [0.77, 6.21, 0.028],
            [1.02, 6.25, 0.029],
            [1.23, 6.43, 0.01],
            [1.25, 6.5, 0.001],
          ]),
          0.128,
          [A, D],
        ),
        d(e * 0.91, 6.022, 0.092, 0.094, 0.208, 6)));
  }
  (d(0, qe, 0.38, 0.469, 0.33),
    j([
      [6.1, 0.19],
      [6.22, 0.23, V],
      [6.33, 0.18, D],
      [6.355, 0.213, A],
      [6.422, 0.211, D],
      [6.452, 0.144, V],
      [7.5, 0.142, Z],
      [7.52, 0.19, V],
      [7.6, 0.205, D],
      [7.64, 0.11, A],
    ]),
    (w = Ce));
  for (const e of [-1, 1]) {
    const t = [],
      n = M ? 32 : 74;
    for (let o = 0; o <= n; o++) {
      const s = (e * o * _ * 4) / n,
        r = 6.426 + (o / n) * 1.07;
      t.push([B(s, 0.144, r - 0.049), B(s, 0.16, r), B(s, 0.145, r + 0.049)]);
    }
    h(t, [6566192, 10503992], !1);
  }
  w = G;
  const b = [],
    P = M ? 14 : 26;
  for (let e = 0; e <= P; e++) {
    const t = (e * _) / P;
    b.push(
      [
        [0.139, -0.061],
        [0.139, 0.065],
        [0.172, 0.085],
        [0.216, 0.094],
        [0.253, 0.076],
        [0.28, 0.035],
        [0.28, -0.052],
      ].map(([n, o]) => [Math.sin(t) * n, 7.837 + Math.cos(t) * n, o]),
    );
  }
  (h(b, [F, V, 2648165, 1459276, A, D, D]),
    d(0, 7.563, 0.146, 0.184, 0.176, 4),
    v(
      [
        [0, 7.72, 0.027],
        [-0.17, 7.57, 0.038],
        [-0.32, 7.5, 0.043],
        [-0.46, 7.38, 0.057],
      ],
      0.11,
      [11216660, 15291173],
    ),
    d(-0.46, 7.37, 0.118, 0.15, 0.132, 6),
    (w = je));
  for (let e = 0; e < (M ? 2 : 4); e++) {
    const t = [],
      n = M ? 8 : 16;
    for (let o = 0; o <= n; o++) {
      const s = o / n,
        r = (0.037 + 0.022 * Math.sin(s * 4)) * (e === 0 ? 1.5 : 1) * (o === n ? 0.1 : 1),
        l = -0.46 - (1.22 + 0.215 * e) * s * s - 0.16 * Math.sin(s * 6.2 + e * 0.71) * s,
        g = 7.33 - (1.53 + 0.129 * e) * s + 0.21 * Math.sin(s * _),
        f = 0.134 + 0.04 * e + 0.12 * s * Math.sin(e * 1.3 + s * 5);
      t.push([
        [l - r, g - r, f],
        [l, g, f + 0.026],
        [l + r, g + r, f],
      ]);
    }
    h(t, e % 2 ? [8527392, 13579808] : [12924449, 15751479], !1);
  }
  const i = z.geometry();
  return (i.setAttribute('alloy', new ge(U, 1)), i);
}
const se = `
  #include <begin_vertex>
  if (alloy == 3.) {
    float drop = smoothstep(.0,1.48,7.34-position.y);
    float wave = fTime*2.67+position.y*3.6+position.z*1.2;
    transformed.x += drop*(.14*sin(wave)+.1*cos(fTime*1.85));
    transformed.y += drop*(.12*sin(wave-.87)+.07*sin(fTime*1.5));
    transformed.z += drop*.22*cos(wave*.91);
  }
`,
  Le = `
  vec2 j = jLocal.xy;
  float steel = 1.-step(.5,abs(jKind-1.));
  float gem = 1.-step(.5,abs(jKind-2.));
  float wrap = step(2.5,jKind);
  float gold = 1.-step(.5,jKind);
  float hammered = texture2D(fSlate,j*.81).g;
  float fine = texture2D(fSlate,j*vec2(2.7,.64)).r;
  vec2 scrollUV = vec2(.5+j.x*.052,.748+(j.y-5.96)*.066);
  vec2 bladeUV = vec2(.5+j.x*.054,.695+(j.y-5.44)*.114);
  vec3 chasing = texture2D(fDragons,mix(scrollUV,bladeUV,steel)).rgb;
  float engraving = sqrt(max(.0001,fLuma(chasing)));
  float fuller = steel*(1.-smoothstep(.19,.32,abs(j.x)));
  if (fDetail>.5) normal = fRelief(normal,-vViewPosition,engraving,.008*gold+.004*fuller);
  float ripple = sin(3.8*j.y+.7*fine+.9*sin(1.51*j.y));
  float polish = .78+hammered*.85+fine*.24;
  roughnessFactor = mix(.255+.15*hammered,.76,wrap);
  metalnessFactor = mix(.51+.18*steel,.05,max(wrap,gem));
  diffuseColor.rgb *= polish*mix(vec3(1.),vec3(.33)+chasing*2.56,gold*.87);
  diffuseColor.rgb *= mix(1.,.52+engraving*1.1,fuller);
  vec3 skyDir = reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
  float horizon = smoothstep(-.16,.27,skyDir.y+ripple*.12);
  float reflection = smoothstep(.3,.99,abs(skyDir.x+.15*ripple));
  vec3 sky = mix(vec3(.96,.82,.64),vec3(.58,.84,1.),hsNight);
  float streak = 1.-smoothstep(0.,.7,abs(j.y-5.8+hsArrival*7.));
  float vein = 1.-smoothstep(.011,.033,abs(j.x));
  vec3 jLight = diffuseColor.rgb*(.15+.28*horizon+.33*reflection)*sky*(1.-wrap);
  jLight += steel*(vec3(.09,.18,.26)*(.43+.45*ripple+.56*engraving) + .39*streak*sky);
  jLight += vec3(.19,.84,1.)*(steel*vein*(.57+.31*hsDuel+.21*sin(fTime*2.+j.y))+
    gem*(.074+.15*hsDuel+.04*sin(fTime*2.1)));
  jLight += diffuseColor.rgb*(.1+.5*streak)*(1.-wrap);
  jLight += wrap*diffuseColor.rgb*vec3(.46,.18,.15)*(.63+.37*horizon);
`;

function Ae(y, M, z, U, w) {
  const k = new ve({
      vertexColors: !0,
      side: Y
    }),
    h = new $(Ve(z), k);
  ((h.name = 'summitJian'),
    h.applyMatrix4(M),
    (h.castShadow = !0),
    (h.receiveShadow = !0),
    (h.customDepthMaterial = new fe({
      depthPacking: me,
      side: Y
    })));
  const v = `attribute float alloy; uniform float fTime;
`,
    j = `varying vec3 jLocal; varying float jKind;
`;
  ((h.customDepthMaterial.onBeforeCompile = (d) => {
      ((d.uniforms.fTime = U.uniforms.fTime),
        (d.vertexShader = v + d.vertexShader.replace('#include <begin_vertex>', se)));
    }),
    (k.onBeforeCompile = (d) => {
      d.vertexShader =
        v +
        j +
        d.vertexShader.replace(
          '#include <begin_vertex>',
          se +
          `
 jLocal=position; jKind=alloy;`,
        );
    }),
    U.apply(k, 'hoason-jian', {
      common: j +
        `uniform float hsNight, hsDuel, hsArrival;
`,
      surface: Le,
      light: 'outgoingLight += jLight;',
      uniforms: w,
    }),
    y.add(h));
}
const q = 12220721,
  T = 16305017,
  E = 7947814,
  ae = 3418659,
  re = 7679521,
  J = 5461089,
  ie = 8684685;

function ne(y, M, z, U, w, k) {
  const h = he(),
    v = k ? 6 : 8,
    j = [
      [0, 0.39],
      [0.13, 0.39, J],
      [0.19, 0.33, ie],
      [0.22, 0.32, T],
      [0.43, 0.25, J],
      [0.47, 0.285, q],
      [0.54, 0.28, ie],
      [0.62, 0.16, J],
      [0.77, 0.145, E],
      [0.82, 0.162, T],
      [0.9, 0.12, q],
      [3.57, 0.102, re],
      [3.61, 0.139, T],
      [3.77, 0.13, E],
      [3.82, 0.14, T],
      [3.87, 0.092, q],
      [6.75, 0.09, 4728091],
      [6.81, 0.124, q],
      [6.91, 0.112, T],
      [7.06, 0.086, E],
      [7.12, 0.145, T],
    ];

  function d(i, e, t) {
    for (let n = 1; n < i.length; n++) {
      const [o, s] = i[n - 1],
        [r, l, g] = i[n];
      for (let f = 0; f < t; f++) {
        const a = (f * _) / t,
          c = ((f + 1) * _) / t;
        h.quad(e(o, s, a), e(o, s, c), e(r, l, c), e(r, l, a), g);
      }
    }
  }
  const b = (i, e, t) => [e * Math.sin(t), i, e * Math.cos(t)];
  if ((d(j, b, v), !k))
    for (const i of [1.02, 2.95, 6.53])
      d(
        [
          [i, 0.135],
          [i + 0.03, 0.14, T],
          [i + 0.11, 0.135, ae],
          [i + 0.14, 0.126, q],
        ],
        b,
        v,
      );
  if (!k)
    for (const i of [-1, 1]) {
      const e = (t, n) => b(1.16 + (t / 24) * 1.79 + n, 0.121 - t * 48e-5, (i * t * Math.PI) / 4);
      for (let t = 0; t < 24; t++) {
        const n = i > 0 ? t : t + 1,
          o = i > 0 ? t + 1 : t;
        h.quad(e(n, 0), e(o, 0), e(o, 0.048), e(n, 0.048), E, q);
      }
    }
  for (const i of [-1, 1]) {
    d(
      [
        [0, 0.063],
        [0.86, 0.063, re],
        [0.9, 0.091, T],
        [0.98, 0.081, E],
        [1.03, 0.111, T],
        [1.14, 0.084, q],
        [1.24, 0.004, T],
      ],
      (o, s, r) => [i * o, 6.9 + s * Math.cos(r), 0.145 + i * s * Math.sin(r)],
      6,
    );
    const t = (o, s, r, l, g, f) => (i > 0 ? h.tri(o, s, r, l, g, f) : h.tri(o, r, s, l, f, g));
    (t([0, 7.06, 0.115], [i * 0.18, 7.34, 0], [0, 7.91, 0], E, q, 16772287),
      t([0, 7.06, -0.09], [0, 7.91, 0], [i * 0.18, 7.34, 0], ae, T, q),
      t([0, 7.08, 0.077], [i * 0.36, 7.52, 0.005], [i * 0.23, 7.32, 0.052], E, T, q),
      t([0, 7.08, 0.077], [i * 0.29, 7.15, 0], [i * 0.36, 7.52, 0.005], q, E, T),
      d(
        [
          [6.49, 0.045],
          [6.53, 0.078, T],
          [6.64, 0.055, w],
          [6.69, 0.042, q],
          [6.87, 0.016, E],
        ],
        (o, s, r) => [i * 1.025 + s * Math.sin(r), o, 0.145 + s * Math.cos(r)],
        5,
      ));
    for (let o = 0; o < (k ? 1 : 2); o++) {
      const s = (r, l) => [
        i * (1.022 + 0.084 * l + 0.054 * Math.sin(l * 7 + o) + r * 0.036),
        6.5 - l * (0.62 + o * 0.43),
        0.148 + 0.07 * Math.sin(5 * l + o),
      ];
      for (let r = 0; r < 4; r++)
        h.quad(s(i, r / 4), s(-i, r / 4), s(-i, (r + 1) / 4), s(i, (r + 1) / 4), o ? w : 11350822);
    }
    for (const o of [0.32, 0.69])
      h.quad(
        [i * o - 0.046, 6.726, 0.19],
        [i * o + 0.046, 6.726, 0.19],
        [i * o + 0.046, 6.95, 0.212],
        [i * o - 0.046, 6.95, 0.212],
        E,
        T,
      );
  }
  const P = h.geometry();
  return (P.scale(U, U, U).rotateY(z).translate(y, 0, M), {
    g: P
  });
}

function le(y, M, z, U, w, k) {
  const h = new pe(1.56, 2.85, k ? 8 : 16, k ? 6 : 14),
    v = h.attributes.position,
    j = h.attributes.uv;
  for (let b = 0; b < v.count; b++) {
    const P = j.getX(b),
      i = j.getY(b),
      e = 0.06 * Math.sin(P * 15.7) + 0.028 * Math.sin(P * 31.4);
    (v.setZ(b, 0.235 + e + (1 - i) * (0.1 + 0.04 * Math.cos(P * 7))),
      v.setY(
        b,
        v.getY(b) +
        5.36 -
        (1 - i) ** 5 * (0.31 * Math.abs(Math.cos(2 * P * Math.PI)) + 0.23 * (1 - Math.abs(2 * P - 1))),
      ));
  }
  h.computeVertexNormals();
  const d = new $(h, w);
  return (
    (d.name = 'summitStandard'),
    d.scale.setScalar(U),
    (d.rotation.y = z),
    d.position.set(y, 0, M),
    (d.castShadow = !0),
    d
  );
}
const Ee = `
uniform sampler2D hsExposure;
uniform float hsSpan, hsNight, hsDuel, hsArrival, hsSeason, hsDemo;
uniform vec2 hsCourts[4], hsSpawn, hsStage;
uniform vec3 hsIce;
vec2 facing(vec2 q) { return mat2(.707107,.707107,-.707107,.707107)*q; }
vec2 seasonUV(float s, vec2 uv) {
  // Slightly offset centres of the hand-carved rounds in the shared sheet.
  return vec2(.245+.50*mod(s,2.),.757-.497*floor(.5*s)) + uv*.49;
}
float gilt(vec3 c) { return smoothstep(.055,.3,c.r-c.b)*smoothstep(.055,.23,c.g); }
`,
  _e = `
  vec2 p = fPos.xz;
  vec3 mask = texture2D(hsExposure,p/hsSpan+.5).rgb;
  vec3 old = diffuseColor.rgb;
  float value = fLuma(old);
  float heat = mask.g * (1.+.06*sin(fTime*6.3+dot(p,vec2(.52,.26))));
  vec3 ember = heat*vec3(1.,.295,.051);
  vec3 glow = vec3(0.);
  float wet = .0, slope = .0;
`,
  Ke = `
  vec2 q = mat2(.8,.6,-.6,.8)*p;
  float drift = texture2D(fScree,p/31.+.22).g;
  vec3 snow = texture2D(fScree,(q+.28*drift)/10.3).rgb;
  vec3 leaves = texture2D(fLoam,q/6.9+.23).rgb;
  vec3 stone = texture2D(fSlate,p/8.4).rgb;
  float span = max(2.4,.2*length(p));
  vec2 side = smoothstep(vec2(-span),vec2(span),p+1.3*(drift-.24));
  float winter = (1.-side.x)*(1.-side.y);
  vec3 north = mix(vec3(.91,.98,1.09),vec3(.84,1.18,1.),side.x);
  vec3 south = mix(vec3(1.47,.79,.49),vec3(.46,.96,.83),side.x);
  float wear = smoothstep(.02,.56,value);
  vec3 soil = (leaves*mix(north,south,side.y)+vec3(.008,.012,.018))*(.61+1.7*wear+.34*drift);
  soil += old*vec3(.17,.16,.2)*(.58+.62*drift);
  float petals = smoothstep(.24,.56,max(old.r-old.g,old.b-old.g));
  soil = mix(soil,old*.68,petals*.68);
  vec3 rime = (snow*.81 + old*.15)*vec3(.79,.93,1.08)*(.54+.39*wear+.57*drift);
  soil = mix(soil,rime,winter);
  vec3 paving = (stone*1.18+vec3(.015,.022,.027))*(.37+1.21*wear+.38*drift);
  float path = smoothstep(.08,.78,mask.r+.26*(drift-.28)+.38*(snow.g-.23));
  // The cut stone widens into a practice court at the foot of the gate.
  // A worn, double brass line stays outside the player's standing area.
  vec2 landing = p-hsStage;
  float courtEdge = length(landing)-.25*(drift-.28);
  float yardWidth = smoothstep(-17.,-12.,landing.y)*(1.-smoothstep(-6.,1.,landing.y));
  float walk = (1.-smoothstep(3.6,5.5,abs(landing.x)+drift))*yardWidth;
  float pad = max(1.-smoothstep(3.6,4.12,courtEdge),walk);
  path = max(path,pad);
  paving = mix(paving,stone*vec3(.69,.87,1.)+vec3(.014,.016,.02),pad);
  float etch = min(abs(length(landing)-3.27),abs(length(landing)-3.46));
  paving += vec3(.21,.115,.035)*(1.-smoothstep(.012,.049,etch))*(.39+stone.g)*(1.-hsDemo);
  vec3 rock = mix(soil,paving,path);
  // The frozen pond is an ellipse in the ground painter. Keep the blue
  // cast of the surrounding snow from turning the whole wood into ice.
  vec2 lake = mat2(.92106,-.38942,.38942,.92106)*(p-hsIce.xy);
  float shore = length(lake*vec2(1.,1.25))/hsIce.z;
  float ice = mix(smoothstep(.099,.23,old.b-old.r),1.-smoothstep(.87,1.02,shore+.08*(drift-.24)),winter)*(1.-path);
  rock = mix(rock,vec3(.02,.078,.117)+old*vec3(.2,.32,.37)*(.31+snow.g),ice);
  // The four King positions come directly from the simulation. One atlas
  // read covers all four courts, leaving the outer paved course intact.
  float season = side.x>.5 ? (side.y>.5 ? 1. : 0.) : (side.y>.5 ? 2. : 3.);
  vec2 rel = facing(p-hsCourts[int(season)]);
  float r = length(rel);
  float court = 1.-smoothstep(7.18,7.66,r+.42*(drift-.24));
  float inset = 1.-smoothstep(5.94,6.18,r);
  // Keep the mip gradients across the rim. Outside the four courts the
  // atlas contributes neither colour nor reflected light.
  vec2 crestUV = seasonUV(season,rel*vec2(1.,-1.)/12.);
  vec2 crestX = dFdx(crestUV), crestY = dFdy(crestUV);
  vec3 crest = vec3(0.);
  if (inset > 0.) crest = textureGrad(fSeasons,crestUV,crestX,crestY).rgb;
  rock = mix(rock,paving*.93,court);
  rock = mix(rock,crest*(.95+.18*wear),inset);
  float metal = gilt(crest)*inset;
  glow = crest*metal*(.14+.12*hsNight) + court*ember*.034;
  // A smaller compass at the muster point. The four enamel waymarks
  // sit on the bearings of the actual courts as seen on the minimap.
  vec2 yard = p-hsSpawn;
  if (max(abs(yard.x),abs(yard.y))<5.5) {
    float radius = length(yard);
    vec2 bearing = sign(yard);
    float id = yard.x>0. ? (yard.y>0. ? 1. : 0.) : (yard.y>0. ? 2. : 3.);
    vec2 local = facing(yard - bearing*2.2);
    float jewel = 1.-smoothstep(.95,.99,length(local));
    vec3 enamel = texture2D(fSeasons,seasonUV(id,local*vec2(.50,-.50))).rgb;
    float ring = min(abs(radius-4.37),min(abs(radius-4.64),abs(radius-1.76)));
    float teeth = abs(fract(atan(yard.x,yard.y)*10.1859)-.5);
    float border = (1.-smoothstep(.022,.065,ring))+
      (1.-smoothstep(.045,.092,abs(radius-4.5)))*(1.-smoothstep(.12,.23,teeth));
    float rays = abs(sin(atan(yard.x,yard.y)*4.));
    float star = (1.-smoothstep(1.22,1.51,radius+rays*1.27));
    vec3 brass = vec3(.68,.38,.109)*(.34+1.82*stone.g);
    rock *= 1.-.45*(1.-smoothstep(4.64,4.8,radius));
    // Put the inlay in shadow when the skill camera rises over the yard.
    float show = 1.-.78*hsDemo;
    rock = mix(rock,brass,max(border,star)*show);
    rock = mix(rock,enamel,jewel*show);
    glow += (rock*jewel+brass*border)*.085*show;
  }
  diffuseColor.rgb = rock*(1.-.77*mask.b);
  wet = .1+path*.38+ice*.66+metal*.73;
  slope = .076;
`,
  Ne = `
  vec2 q = facing(p);
  float r = length(p);
  vec3 relief = texture2D(fDragons,vec2(.497,.508)+q*vec2(1.,-1.)/22.65).rgb;
  vec3 stone = texture2D(fSlate,p/8.3+.18).rgb;
  float inset = 1.-smoothstep(11.28,11.58,r);
  float rim = smoothstep(11.75,12.08,r)*(1.-smoothstep(13.79,14.16,r));
  float enamel = smoothstep(.042,.24,max(old.r,old.g)-min(old.b,old.g)) + smoothstep(.06,.31,old.b-old.r);
  float metal = gilt(relief)*inset;
  float trim = smoothstep(.19,.42,old.r-old.b)*smoothstep(.12,.3,old.g)*(1.-inset);
  vec3 slate = (stone*.81+vec3(.019,.035,.053))*(.23+value*1.53);
  vec3 bronze = vec3(.84,.465,.152)*(.23+stone.g+value*.74);
  vec3 casing = mix(slate,old*(.17+stone.g*2.),min(1.,rim*enamel));
  casing = mix(casing,bronze,trim);
  vec3 surface = mix(casing,relief*(.88+.34*value),inset);
  float edge = smoothstep(3.3,4.95,r);
  diffuseColor.rgb = surface*(.3+.7*edge)*(1.-mask.b*.73);
  float surge = 1.-smoothstep(.0,2.38,abs(r-2.-hsArrival*8.));
  float shimmer = .5+.5*cos(atan(q.y,q.x)*4.+fTime*1.51);
  float polish = (.09+.11*hsNight)+hsDuel*(.10+.13*pow(shimmer,5.))+.98*surge;
  glow = (metal*relief+trim*bronze*.68)*vec3(1.,.8,.52)*polish*edge;
  wet = .34+.94*metal+trim;
  slope = .065;
`,
  ce = `
  vec2 q = vec2(p.x-p.y*.41+fPos.y*.16,p.y*.86+fPos.y*1.22+p.x*.42);
  float vein = texture2D(fSlate,q/6.2).g;
  float grain = texture2D(fBark,vec2(q.x/3.1,fPos.y/5.+q.y/14.)).r;
  float metal = gilt(old);
  float crimson = smoothstep(.065,.33,old.r-old.g)*(1.-smoothstep(.05,.25,old.g));
  float leaf = smoothstep(.016,.115,old.g-old.r);
  float silver = smoothstep(.43,.82,value);
  float snow = smoothstep(.02,.29,old.b-old.r);
  vec3 stone = mix(vec3(value),old,.42)*vec3(.63,.76,.88)*(.32+vein*2.52);
  vec3 rust = mix(stone,old*(.36+1.95*grain),max(crimson,leaf));
  rust = mix(rust,old*(.64+vein*1.52)*vec3(1.,.81,.61),metal);
  rust = mix(rust,old*(.53+1.6*vein),max(silver,snow)*.79);
  float base = 1.-smoothstep(0.,1.62,fPos.y);
  // Each octagonal tread has a narrow engraved bronze channel. Work in
  // the plane of its nearest side so the corners stay sharp.
  if (length(p)<3.7 && fPos.y<1.01) {
    vec2 side = abs(p);
    float edge = max(max(side.x,side.y),.707107*(side.x+side.y));
    float band = min(abs(edge-3.12),min(abs(edge-2.58),abs(edge-2.05)));
    float line = 1.-smoothstep(.01,.036,abs(band-.079));
    float key = smoothstep(.41,.78,cos(atan(p.x,p.y)*72.))*(1.-smoothstep(.019,.049,band));
    metal = max(metal,max(key,line));
    rust = mix(rust*.8,vec3(.69,.34,.09)*(.28+1.63*vein),metal*.87);
  }
  diffuseColor.rgb = rust*(1.-mask.b*base*.55);
  glow = rust*metal*.1;
  wet = .14+.82*metal+.21*silver;
  slope = .042;
`,
  Be = `
  vec3 n = normal * mat3(viewMatrix);
  vec3 w = n*n;
  w *= w;
  w /= max(.001, w.x+w.y+w.z);
  vec3 q = fPos*.368;
  vec3 seam = texture2D(fGranite,q.zy+vec2(.35,.07)).rgb*w.x
    + texture2D(fGranite,q.xz).rgb*w.y
    + texture2D(fGranite,q.xy+vec2(.18,.5)).rgb*w.z;
  float weather = texture2D(fScree,(p+fPos.y*.62)/4.2).g;
  float foot = 1.-smoothstep(-.12,.47,fPos.y);
  float face = smoothstep(.12,.91,n.y+.55*(weather-.32));
  float moss = smoothstep(.0,.055,old.g-old.r)*smoothstep(.012,.105,old.g-old.b);
  float cap = smoothstep(.35,.64,value)*max(smoothstep(.009,.105,old.b-old.r),smoothstep(.64,.84,value));
  vec3 block = seam*(.75+1.67*sqrt(max(.0,value))) + old*.034;
  vec3 growth = texture2D(fLoam,(p+.43*fPos.y)/1.93).rgb;
  block = mix(block, growth*vec3(1.46,1.62,1.1)+seam*.28,moss*(.19+.8*face));
  vec3 frost = vec3(.73,.86,1.)*(.24+.79*weather+.36*value);
  block = mix(block,frost,cap*(.28+.71*face));
  diffuseColor.rgb = block*(1.-.55*foot)*(1.-.21*mask.b);
  float slot = length(vec2(p.x-p.y,p.x+p.y)*vec2(1.12,2.8));
  glow = vec3(.042,.21,.29)*(1.-smoothstep(.1,1.48,slot))*smoothstep(2.1,3.,fPos.y)*(.41+hsDuel);
  wet = .2+.44*face+.18*weather;
  slope = .083;
`,
  Fe = `
  float height = smoothstep(.25,4.5,fPos.y);
  // The blank tile serves both the wood and the tapered grass blades.
  // Their UVs are constant, on opposite sides of the tile.
  float row = 1.-step(.25,vMapUv.y);
  float tips = row*step(.75,vMapUv.x)*(1.-step(.825,vMapUv.x));
  float dwarf = row*(1.-step(.25,vMapUv.x))*(1.-smoothstep(1.85,2.4,fPos.y));
  float groundLeaf = row*step(.25,vMapUv.x)*(1.-step(.75,vMapUv.x));
  groundLeaf += tips+dwarf;
  height = max(height,groundLeaf*smoothstep(-.045,.56,fPos.y));
  float blush = smoothstep(.09,.43,old.r-old.g);
  float wood = step(.825,vMapUv.x)*row;
  // Only the blank wood tile reads the bark sheet. Derivatives must
  // stay outside the branch for the edge of the first leaf card.
  vec2 barkUV = vec2((p.x-.6*p.y)*.58,fPos.y*.21);
  vec2 barkX = dFdx(barkUV), barkY = dFdy(barkUV);
  float bark = 0.;
  if (wood > 0.) bark = textureGrad(fBark,barkUV,barkX,barkY).g;
  float pine = smoothstep(.18,.74,value);
  float red = smoothstep(.04,.27,old.r-old.b);
  vec3 tint = mix(vec3(value),old,.74)*mix(vec3(.41,.59,.82),vec3(.94,.88,.92),blush);
  tint *= mix(.64,1.08,height);
  tint *= mix(1.,.53+2.7*bark,wood*(1.-pine));
  tint *= 1.+.2*red+.24*pine;
  float patchLight = .76+.2*sin(p.x*2.2+p.y)*cos(p.y*1.03);
  float edge = smoothstep(.39,.94,diffuseColor.a);
  tint = mix(tint,old*vec3(1.03,1.22,1.32)*(.48+.91*height)*(.58+.42*edge)*patchLight,groundLeaf);
  tint = mix(tint,old*vec3(1.,1.03,1.09)*(.74+.53*height),tips+dwarf);
  diffuseColor.rgb = tint*(1.-.71*mask.b*(1.-height));
  glow = tint*(.048*height+.055*blush+tips*.23+dwarf*.15);
`,
  Ge = `
  vec2 q = facing(p);
  vec3 waves = texture2D(fScree,q*vec2(.046,.17)+vec2(fTime*.018,.0)).rgb;
  float ripple = texture2D(fScree,q*vec2(.063,.27)-vec2(.008,.013)*fTime).g;
  float depth = 1.-smoothstep(.18,.52,length(vUv-.5));
  diffuseColor.rgb = mix(vec3(.059,.129,.11),vec3(.012,.076,.089),depth)*(.43+waves.g+ripple);
  glow = vec3(.12,.31,.32)*smoothstep(.19,.48,waves.g*ripple);
  slope = .06;
  wet = 1.14;
`,
  Ie = `
  glow += ember*(.016+diffuseColor.rgb*.73)*(1.-smoothstep(1.3,6.5,fPos.y));
  if (fDetail>.5) {
    normal = fRelief(normal,-vViewPosition,sqrt(max(.0001,fLuma(diffuseColor.rgb))),slope);
    vec3 h = normalize(normalize(vViewPosition)+mat3(viewMatrix)*normalize(vec3(-.62,1.,-.64)));
    float glint = pow(max(.0,dot(normal,h)),60.);
    glow += glint*wet*(mix(vec3(.092,.088,.076),vec3(.064,.10,.16),hsNight)+.19*ember);
  }
`;
async function Qe() {
  const y = '../../truongbach/cinder/',
    M = '../../daohoa/cinder/',
    z = await De('hoason', [
      'dragons',
      'loam',
      'seasons',
      'granite',
      'undergrowth.png',
      '../../huyenco/cinder/slate',
      y + 'scree',
      y + 'cloth',
      y + 'maple.png',
      y + 'fir.png',
      M + 'bark',
      M + 'boughs.png',
    ]);
  return z && ((U, w, k) => He(U, w, z, k));
}

function He(y, M, {
  maple: z,
  boughs: U,
  fir: w,
  undergrowth: k,
  ...h
}, v) {
  const j = ye.hoason,
    d = be.find((a) => a.kind === 'ice'),
    b = Me(y, h),
    {
      fTime: P
    } = b.uniforms,
    i = new xe(),
    e = {
      hsDemo: {
        value: 0
      },
      hsNight: {
        value: M === Se.night ? 1 : 0
      },
      hsDuel: {
        value: 0
      },
      hsArrival: {
        value: 4
      },
      hsExposure: {
        value: null
      },
      hsSpan: {
        value: 0
      },
      hsSpawn: {
        value: new W(j.HERO_SPAWN.x, j.HERO_SPAWN.z)
      },
      hsStage: {
        value: new W(X.x, X.z)
      },
      hsIce: {
        value: new ee(d.x, d.z, d.r)
      },
      hsCourts: {
        value: j.KING_SPOTS.map((a) => new W(a.x, a.z))
      },
    };
  let t,
    n = !1;
  const o = [];

  function s(a, c, m, u) {
    (v && (c === 'stone' || c === 'granite') && (a.defines.WINTER_PLAIN = 1),
      b.apply(a, 'hoason-' + c, {
        common: Ee,
        surface: _e + m + (c === 'grove' ? '' : Ie),
        light: c === 'granite' ?
          'outgoingLight = clamp(outgoingLight+glow, vec3(.0), vec3(.79));' :
          'outgoingLight += glow;',
        uniforms: {
          ...e,
          ...u
        },
      }));
  }

  function r(a) {
    ((a.uniforms.fTime = P),
      (a.vertexShader =
        `uniform float fTime;
` +
        a.vertexShader.replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      float loose = 1.-uv.y;
      float fold = fTime*2.27+uv.x*6.-loose*5.+modelMatrix[3].x;
      transformed.z += loose*(.12*sin(fold)+.052*cos(fold*2.4));
      transformed.x += loose*loose*(.12+.085*sin(fold*.67));
      transformed.y += loose*.044*sin(fold);
    `,
        )));
  }
  const l = new fe({
    depthPacking: me,
    side: Y
  });
  l.onBeforeCompile = r;

  function g(a, c) {
    const m = R(a, {
      side: Y
    });
    return (
      (m.defines.USE_UV = 1),
      (m.onBeforeCompile = r),
      (m.customProgramCacheKey = () => 'summit-standard'),
      s(
        m,
        'banner',
        `
      vec2 uv = vUv;
      vec2 crestUV = (uv-vec2(.5,.58))*vec2(1.18,2.22);
      vec3 icon = hsSeason < 0. ? texture2D(fDragons,.5+.98*crestUV).rgb :
        texture2D(fSeasons,seasonUV(hsSeason,crestUV)).rgb;
      float disk = 1.-smoothstep(.478,.496,length(crestUV));
      float edge = min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)*2.);
      vec3 embroidery = texture2D(fCloth,uv*.48+vec2(.01,.51)).rgb;
      float giltEdge = 1.-smoothstep(.005,.015,min(abs(edge-.034),abs(edge-.082)));
      float fold = .84+.18*sin(uv.x*15.7+uv.y*1.6);
      vec3 brocade = texture2D(fDragons,vec2(.05,.28)+uv*vec2(.39,.54)).rgb;
      vec3 silk = old*vec3(.44,.45,.72)*(.16+embroidery.g*1.65+1.63*brocade.r);
      // Keep the field of a contested-zone flag visibly red at battle zoom.
      if (hsSeason < -1.5) {
        silk = silk*1.6+old*.21;
        disk *= .52;
      }
      vec3 hem = mix(silk,vec3(.71,.42,.148)*(.45+.91*embroidery.g),giltEdge);
      diffuseColor.rgb = mix(hem,icon*1.29,disk)*fold;
      glow = diffuseColor.rgb*(.19+.15*giltEdge+.26*disk);
      slope = .018;
    `, {
          hsSeason: {
            value: c
          }
        },
      ),
      m
    );
  }
  const f = R(16777215, {
    vertexColors: !0
  });
  return (
    s(f, 'granite', Be), {
      rockMaterial: f,
      clearing: null,
      fir: Ue,
      sprays: {
        maple: z,
        boughs: U,
        fir: w,
        undergrowth: k
      },
      mountBlade(a, c) {
        Ae(y, a, c, b, e);
      },
      bladeLight(a) {
        const c = a.material;
        ((c.customProgramCacheKey = () => 'hoason-shaft'),
          (c.onBeforeCompile = (m) => {
            ((m.uniforms.fTime = P),
              (m.fragmentShader =
                `uniform float fTime;
` +
                m.fragmentShader.replace(
                  '#include <opaque_fragment>',
                  `
            float rib = .5+.5*sin(vUv.x*50.2655+.63*sin(vUv.y*2.5+fTime*.41));
            diffuseColor.a *= (.2+rib*rib*1.45)*smoothstep(.0,.34,vUv.y)*(1.-smoothstep(.56,1.,vUv.y));
            #include <opaque_fragment>
          `,
                )));
          }),
          (c.defines = {
            USE_UV: 1
          }));
      },
      standard(a, c, m, u, C) {
        const x = m < 0,
          L = C === 'low',
          K = x ? -Math.sign(a) * 0.94 : Math.PI / 4,
          p = x ? 0.74 : 1,
          S = le(a, c, K, p, g(u, m), L);
        return ((S.customDepthMaterial = l), y.add(S), ne(a, c, K, p, u, L));
      },
      zoneMarker() {
        const c = R(16777215, {
          vertexColors: !0
        });
        s(c, 'stone', ce);
        const m = new $(ne(0, 0, 0, 1, 14362139, !0).g, c);
        ((m.name = 'summitWarning'), m.scale.set(0.45, 0.315, 0.45));
        const u = le(0, 0, 0, 1, g(14362139, -2), !0);
        return ((u.castShadow = !1), m.add(u), m);
      },
      brazier(a, c, m, u) {
        o.push({
          x: a,
          y: c,
          z: m,
          size: u
        });
      },
      dress({
        circles: a,
        boxes: c,
        lamps: m,
        flames: u,
        span: C,
        trees: x
      }) {
        const L = a.map(({
          x: p,
          z: S,
          r: N
        }) => [p, S, N, 0]);
        for (const p of c) {
          const S = p.maxX - p.minX,
            N = p.maxZ - p.minZ;
          L.push([p.minX + S / 2, p.minZ + N / 2, Math.min(3, Math.max(S, N) / 2), 0]);
        }
        const K = Pe({
          span: C,
          roads: we,
          lamps: m,
          shadowBlobs: L,
          yard: ke
        }, {
          ...j,
          GATES: []
        });
        ((e.hsSpan.value = C),
          (e.hsExposure.value = K),
          y.userData.fieldTextures.push(K),
          s(x.surface, 'grove', Fe),
          y.traverse((p) => {
            if (p.userData.isOutline) {
              p.visible = !1;
              return;
            }
            const S = p.material;
            !(S != null && S.isMeshToonMaterial) ||
            S === x.surface ||
              (p.name === 'ground' ?
                s(S, 'mountain', Ke) :
                p.name === 'platformFloor' ?
                s(S, 'platform', Ne) :
                p.name === 'lotusPond' ?
                ((S.defines.USE_UV = 1), s(S, 'lotus', Ge)) :
                s(S, 'stone', ce));
          }));
        for (const p of u) {
          const {
            x: S,
            y: N,
            z: de
          } = p.position;
          o.push({
            x: S,
            y: N + 0.19,
            z: de,
            size: N > 1 ? 0.64 : 1
          });
          for (const ue of p.children) {
            const Q = ue.material;
            ((Q.customProgramCacheKey = () => 'summit-flame'),
              (Q.onBeforeCompile = (O) => {
                ((O.uniforms.fTime = P),
                  (O.vertexShader =
                    `uniform float fTime;
` +
                    O.vertexShader.replace(
                      '#include <begin_vertex>',
                      `
              #include <begin_vertex>
              float phase = fTime*8.6+dot(modelMatrix[3].xz,vec2(.43,.59));
              float wave = sin(phase-uv.y*5.5)+.61*cos(phase*1.41-uv.y*8.5);
              transformed.xz += uv.y*uv.y*vec2(wave*.092,.11+.082*sin(phase));
              transformed.y += uv.y*(.12+.095*wave);
            `,
                    )));
              }));
          }
        }
        t = Te(y, {
          fires: o
        }, {
          cbTime: P,
          cbLane: {
            value: new ee()
          }
        }, []);
      },
      setHour(a) {
        e.hsNight.value = a;
      },
      setDetail(a) {
        (b.setDetail(a), t.setDetail(a));
      },
      setDuel(a) {
        (a && !n && (e.hsArrival.value = 0), (n = a));
      },
      update(a, c, m, u) {
        if ((b.update(c), (this.clearing = u ? i : null), u)) {
          const {
            x: C,
            z: x
          } = X;
          (i.min.set(C - u.half, -1, x - u.far), i.max.set(C + u.half, 12, x - u.near + 3));
        }
        ((e.hsDemo.value = te.damp(e.hsDemo.value, u ? 1 : 0, 8, a)),
          (e.hsArrival.value = Math.min(4, e.hsArrival.value + a)),
          (e.hsDuel.value = te.damp(e.hsDuel.value, n ? 1 : 0, 3.5, a)),
          m && t.focus.set(m.x, 0, m.z));
      },
    }
  );
}
export {
  Qe as loadSummit
};