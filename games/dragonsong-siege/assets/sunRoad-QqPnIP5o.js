import {
  ax as lt,
  g as ft,
  k as O,
  l as I,
  aI as xt,
  D as mt,
  a as X,
  b0 as wt,
  au as U,
  T as dt,
  aC as ht,
  t as bt,
  b as q,
  o as yt,
  bc as Dt,
  aq as zt,
  q as Q,
  ad as Pt,
  ae as st,
  c as K,
  n as St,
  A as kt,
  aH as Tt,
  v as Ct,
} from './three.module-DmVVhVvg.js';
import { M as Z } from './map-BTntZ7Ml.js';
import { l as At } from './looks-B8KAUUsr.js';
import { r as $ } from './toon-mYFpz2Z5.js';
import { c as _t } from './field-PjvKIDgU.js';
import { C as Rt } from './sandwind-BOvoJMv8.js';
import './changbaiLook-BCefswYW.js';
import './cinderAssets-BjOfoaHH.js';
import './stone-TEwUz6Hs.js';
import './daimac-1lPaM1-w.js';
import './preload-helper-ckwbz45p.js';
import './winterBanner-BrmZ5tN0.js';
import './mergeScenery-DRBigSk7.js';
import './resolve-C556_1NC.js';
const H = 14790745,
  L = 8540458,
  B = 1586231,
  Y = 5321255,
  N = 2 * Math.PI;
function pe({ great: s, D: p, at: u }, i, { lathe2: r, cbox: x, sweep: a }, f) {
  const h = f === 'low' ? 12 : 24;
  if (s) {
    (i(
      'common',
      r(
        [
          [1.25, -0.22],
          [1.22, -0.05],
          [1.19, 0.07],
          [0.93, 0.09],
          [0.89, 0.18],
          [0.79, 0.22],
          [0.73, 0.32],
          [0.54, 0.39],
          [0.37, 0.63],
          [0.21, 1.09],
          [0.15, 1.13],
          [0.09, 1.16],
        ],
        h,
        (t) => [L, H, H, B, L, H, B, L, L, H, H, B][Math.round(t * 11)],
      ),
      { p: [0, p.Hc, 0] },
    ),
      i(
        'common',
        r(
          [
            [0.12, 0],
            [0.083, 1.63],
            [0.19, 1.69],
            [0.22, 1.85],
            [0.09, 2],
            [0, 2.3],
          ],
          10,
          (t) => (t < 0.36 ? Y : H),
        ),
        { p: [0, p.Hc + 1, 0] },
      ));
    for (let t = 0; t < 12; t++) {
      const e = (N * t) / 12;
      i(
        'common',
        a([u(e, 0.23, 0.86), u(e, 0.47, 0.48), u(e, 1.1, 0.2)], 0.042, { steps: 4, seg: 4, col: H }),
        { p: [0, p.Hc, 0], min: 'mid' },
      );
    }
    for (const t of [-1, 1]) {
      i('door02', x(0.19, 1.93, 0.3, 0.034), { p: [t * 0.88, 0.97, 5.28], c: L });
      for (const e of [0.26, 1.43, 1.72])
        i('door02', x(0.245, 0.106, 0.32), { p: [t * 0.88, e, 5.28], c: H, min: 'mid' });
    }
    i('door02', x(2.32, 0.25, 0.51, 0.04), { p: [0, 1.89, 5.33], c: L });
  }
  const c = new lt(1, 0),
    l = r(
      [
        [0.067, 0],
        [0.085, 0.06],
        [0.03, 0.31],
        [0.072, 0.37],
        [0.045, 0.45],
      ],
      6,
      (o) => (o < 0.63 ? 10101785 : H),
    ),
    z = s ? 24 : 12;
  for (let o = 0; o < z; o++) {
    const t = (N * (o + 0.5)) / z;
    if (
      (i('band01', l, { p: u(t, p.Hw - 0.47, p.eave + 0.054), s: s ? 1 : 0.75, min: 'mid' }),
      i('band01', c, { p: u(t, p.Hw - 0.08, p.eave + 0.08), s: 0.086, c: H, min: 'mid' }),
      f === 'low')
    )
      continue;
    const e = [];
    for (let d = 0; d < 5; d++)
      e.push(u(t + ((N / z) * d) / 4, p.Hw - 0.08 - 0.21 * Math.sin((Math.PI * d) / 4), p.eave + 0.034));
    i('band01', a(e, 0.026, { col: H, seg: 3, steps: 4, caps: ['none', 'none'] }), {});
  }
}
function pt(s) {
  const p = [],
    u = [],
    i = [];
  for (const [a, f, h, c] of [
    [0, 0.57, 5.87, 0],
    [-0.39, 0.29, 4.64, 0.84],
  ])
    for (let l = 0; l <= 28; l++)
      for (let z = 0; z <= 6; z++) {
        const o = l / 28,
          t = z / 6,
          e = p.length / 3,
          d = h - o ** 6 * (Math.sin(t * 9 + c) * 0.45 + 0.19 * (z % 2) + 0.53);
        (p.push(0.05 + o * d, a + f * (t - 0.5) - 0.4 * Math.sin(2.94 * o), 0.2 * o + c * 0.18),
          u.push(o, t),
          l && z && i.push(e - 8, e - 1, e, e - 8, e, e - 7));
      }
  const r = new O();
  (r.setAttribute('position', new I(p, 3)),
    r.setAttribute('uv', new I(u, 2)),
    r.setIndex(i),
    r.computeVertexNormals());
  const x = new xt({ side: mt, color: 14231065, emissive: 4196610 });
  return (
    (x.onBeforeCompile = (a) => {
      ((a.uniforms.dmTime = s),
        (a.vertexShader =
          `uniform float dmTime; varying float vFold;
` +
          a.vertexShader.replace(
            '#include <begin_vertex>',
            `
      #include <begin_vertex>
      float phase = position.x*2.04-dmTime*4.13+position.y*.92;
      float crest = sin(phase);
      transformed.y += uv.x*(.36*crest + .16*sin(phase*.53+dmTime*.7)+.071*sin(phase*2.));
      transformed.z += uv.x*(.69*sin(phase*.54)-.27*crest);
      vFold = .69+.37*sin(phase+.74)+.12*sin(phase*2.);
    `,
          )),
        (a.fragmentShader =
          `varying float vFold;
` + a.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=vFold;')));
    }),
    new X(r, x)
  );
}
function Gt({ add: s, kit: p, lamp: u, glow: i, sheetGeo: r }, x, a) {
  const { cbox: f, lathe2: h } = p,
    c = Z.daimac;
  for (let t = 0; t < 42; t++) {
    if (t % 13 === 0 || t % 17 === 3) continue;
    const e = (t * N) / 42 + 0.008 * Math.sin(t * 17),
      d = Rt + 0.285 + 0.06 * Math.cos(t * 9),
      M = Math.sin(e) * d,
      n = c.HERO_SPAWN.z + Math.cos(e) * d;
    s(f(0.71, 0.17, 0.53 + 0.21 * Math.sin(t * 2), 0.048), t % 4 === 1 ? 7360586 : 5784896, [M, -0.032, n], {
      rot: [0.07 * Math.sin(t), e, 0.08 * Math.cos(t), 'YXZ'],
      outline: !1,
      cast: !1,
    });
  }
  const l = h(
      [
        [0.17, 0],
        [0.19, 0.18],
        [0.054, 0.23],
        [0.043, 1.66],
        [0.12, 1.74],
      ],
      8,
      L,
    ),
    z = h(
      [
        [0.26, 0],
        [0.28, 0.06],
        [0.17, 0.146],
        [0.04, 0.21],
        [0, 0.32],
      ],
      10,
      (t) => (t < 0.33 ? H : B),
    );
  for (const { id: t, x: e, z: d } of c.SHOPS) {
    const M = Math.atan2(-e, -d),
      n = Math.sin(M),
      b = Math.cos(M);
    if (t !== 'book') {
      const P = t === 'herb' ? 11154725 : 9728069,
        y = { parent: new ft().makeRotationY(M).setPosition(e, 0, d), outline: !1 },
        v = (w) => 2.44 + 0.16 * Math.cos(N * w) + 0.047 * Math.sin(N * 7 * w),
        g = r(
          28,
          12,
          (w, m) => [(w - 0.5) * 3.8, v(w) + 0.53 * (1 - Math.abs(m * 2 - 1)) - 0.27 * m, -1.05 - 2.62 * m],
          (w, m) => (w < 0.05 || w > 0.95 || m < 0.06 || m > 0.94 ? L : P),
        );
      s(g, void 0, [0, 0, 0], y);
      const S = r(
        28,
        4,
        (w, m) => [(w - 0.5) * 3.8, v(w) - m * (0.245 - 0.081 * Math.cos(N * 7 * w)), -1.05 + 0.054 * m],
        (w, m) => (m < 0.65 ? P : m < 0.9 ? H : Y),
      );
      s(S, void 0, [0, 0, 0], y);
      for (const w of [-1, 1])
        (s(f(0.079, 3.23, 0.082), Y, [1.76 * w, 1.59, -2.36], y),
          s(f(0.071, 2.47, 0.078), Y, [1.76 * w, 1.16, -3.58], y));
    }
    for (const P of [-1, 1]) {
      const D = e - n * 1.23 + b * P * 1.35,
        y = d - b * 1.23 - n * P * 1.35;
      (s(l, void 0, [D, 0, y], { outline: !1 }),
        s(z, void 0, [D, 2.09, y], { outline: !1 }),
        u(D, 1.922, y, 0.164, !0),
        x.push([D, y, 3.3, 0.77]),
        i(D, y, 2.08, [0.48, 0.158, 0.053]));
    }
  }
  const o = pt(a);
  return (
    (o.position.y = 6.82),
    (o.name = 'night-watch-standard'),
    (t) => {
      o.parent !== t && t.add(o);
    }
  );
}
const Ft = [
    [0.019, 0.025, 0.05],
    [0.04, 0.133, 0.3],
    [0.09, 0.227, 0.54],
    [0.16, 0.295, 0.73],
    [0.25, 0.363, 0.88],
    [0.35, 0.413, 0.92],
    [0.394, 0.426, 0.93],
    [0.41, 0.424, 0.79],
    [0.49, 0.415, 0.71],
    [0.59, 0.424, 0.76],
    [0.68, 0.413, 0.68],
    [0.754, 0.374, 0.64],
    [0.81, 0.273, 0.52],
    [0.86, 0.19, 0.44],
    [0.93, 0.09, 0.28],
    [0.989, 0.003, 0.01],
  ],
  ut = [
    [0.015, 0.026, 0.03],
    [0.045, 0.092, 0.41],
    [0.1, 0.2, 0.64],
    [0.195, 0.276, 0.83],
    [0.26, 0.37, 0.87],
    [0.35, 0.39, 0.93],
    [0.42, 0.356, 0.78],
    [0.48, 0.333, 0.69],
    [0.55, 0.273, 0.61],
    [0.595, 0.186, 0.54],
    [0.65, 0.196, 0.51],
    [0.73, 0.168, 0.47],
    [0.83, 0.14, 0.4],
    [0.895, 0.147, 0.42],
    [0.954, 0.103, 0.33],
    [0.985, 0.037, 0.1],
    [0.995, 0.006, 0.015],
  ];
function W(s, p, u, i, r, x) {
  return Math.exp(-(((s - u) / r) ** 2 + ((p - i) / x) ** 2));
}
function at(s, p, u, i, r) {
  const x = [],
    a = [],
    f = [],
    h = s === ut;
  let c = 1;
  for (let o = 0; o <= r; o++) {
    const t = U.lerp(s[0][0], s.at(-1)[0], o / r);
    for (; c < s.length - 1 && s[c][0] < t;) c++;
    const [e, d, M] = s[c - 1],
      [n, b, P] = s[c],
      D = (t - e) / (n - e),
      y = U.lerp(d, b, D),
      v = U.lerp(M, P, D);
    for (let g = 0; g <= r; g++) {
      const S = Math.sin((g / r - 0.5) * Math.PI),
        w = S * y,
        m = Math.abs(w);
      let T = v;
      (h
        ? (T +=
            0.12 * W(m, t, 0.157, 0.32, 0.055, 0.14) -
            0.43 * W(m, t, 0.188, 0.45, 0.065, 0.062) +
            0.094 * W(m, t, 0, 0.53, 0.054, 0.38) -
            0.23 * W(m, t, 0.07, 0.922, 0.036, 0.036))
        : (T +=
            0.05 * W(m, t, 0, 0.3, 0.075, 0.078) +
            0.09 * W(m, t, 0.15, 0.42, 0.098, 0.024) -
            0.089 * W(m, t, 0.151, 0.485, 0.071, 0.034) +
            0.163 * W(m, t, 0, 0.53, 0.048, 0.098) +
            0.237 * W(m, t, 0, 0.6, 0.057, 0.042) +
            0.051 * W(m, t, 0.155, 0.555, 0.086, 0.049) +
            0.061 * W(m, t, 0.069, 0.68, 0.085, 0.038) +
            0.07 * W(m, t, 0, 0.82, 0.1, 0.066)),
        (T *= Math.pow(Math.max(0, 1 - S * S), h ? 0.59 : 0.44)));
      const R = 0.009 * Math.sin(84 * w + t * 39) * Math.sin(t * 45 + w * 16);
      (x.push(w * p, (T + R) * i, (t - 0.5) * u), a.push(0.5 + w, 1 - t));
      const A = o * (r + 1) + g;
      o && g && f.push(A - r - 2, A - 1, A, A - r - 2, A, A - r - 1);
    }
  }
  const l = new O();
  (l.setAttribute('position', new I(x, 3)),
    l.setAttribute('uv', new I(a, 2)),
    l.setIndex(f),
    l.rotateZ(h ? 0.064 : -0.41),
    l.rotateX(h ? 0.158 : 0.19));
  const z = l.attributes.position;
  for (let o = 0; o <= r; o++)
    for (let t = 0; t <= r; t++) {
      const e = o * (r + 1) + t,
        d = U.smoothstep(Math.min(t, r - t) / r, 0, 0.232),
        M = U.smoothstep(Math.min(o, r - o) / r, 0, 0.102),
        n = z.getY(e);
      z.setY(e, U.lerp(Math.min(-0.37, n), n, d * M));
    }
  return (l.computeVertexNormals(), l);
}
const tt = `
  vec3 deltaDM=fPos-dmFocus.xyz;
  float frontDM=dot(deltaDM,vec3(.7071,0.,.7071));
  vec2 lineDM=vec2((deltaDM.x-deltaDM.z)*.7071,frontDM*.63-deltaDM.y*.776);
  if (dmFocus.w>.5 && frontDM>.36 && dot(lineDM,lineDM)<7.) {
    float screenDM=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    if(screenDM>.08+.92*smoothstep(1.72,6.76,dot(lineDM,lineDM))) discard;
  }
`;
function it(s, p, u, i, r, x, a, f) {
  const h = new wt({ map: p.textures[r], roughness: 0.86, metalness: 0.035 });
  p.apply(h, 'carved-stone', {
    uniforms: u,
    common: 'uniform vec4 dmFocus;',
    surface:
      tt +
      `
      float wear = fLuma(diffuseColor.rgb);
      if (fDetail>.5) normal=fRelief(normal,-vViewPosition,sqrt(max(.0001,wear)),.106);
      vec2 seam=fPos.xz*.128+vec2(.038,.129)*fPos.y;
      float stone=texture2D(fRuin,seam).g;
      float bury=1.-smoothstep(.06,1.89,fPos.y-.63*stone);
      float flank=1.-smoothstep(.06,.47,abs((normal*mat3(viewMatrix)).y));
      vec3 crust=vec3(.128,.082,.053)*(.48+4.46*stone);
      diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(wear),.29)*1.15,crust,
                           max(.84*bury,flank*(1.-smoothstep(1.45,3.21,fPos.y))));
    `,
    light: `
      float sun = 1.;
      #ifdef USE_FOG
        sun=smoothstep(.04,.39,fogColor.r);
      #endif
      vec3 indirect=mix(vec3(.23,.32,.49),vec3(.56,.47,.36),sun);
      outgoingLight = outgoingLight*1.33 + diffuseColor.rgb * indirect;
      outgoingLight += mix(vec3(.022,.044,.09),vec3(.18,.092,.03),sun)*
        pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    `,
  });
  const c = new X(x, h);
  ((c.name = i), c.position.set(...a), (c.rotation.y = f), (c.receiveShadow = c.castShadow = !0), s.add(c));
}
const Ht = 15258797,
  rt = 4536118,
  J = 12619355;
function Wt({ add: s, kit: p, blob: u }, i) {
  const { sweep: r, lathe2: x, cbox: a } = p,
    { x: f, z: h } = Z.daimac.CAMPS.find((n) => n.id === 'bones'),
    c = h - 8.7,
    l = new lt(1, 1);
  function z(n, b, P = Ht, D = 9, y = 14) {
    const v = new q(P),
      g = new q(),
      S = (C, k) =>
        g
          .copy(v)
          .multiplyScalar(
            (0.42 +
              0.75 * Math.min(1, C * 4) +
              0.19 * Math.cos(4 * k + 6 * C) +
              0.092 * Math.sin(34 * C - k)) *
              (C > 0.92 ? 0.8 : 1),
          ),
      w = (C) => {
        const k =
          b *
          (1.1 - 0.44 * C + 0.105 * Math.cos(9 * C) + 0.049 * Math.sin(33 * C)) *
          (1 - 0.94 * Math.pow(C, 7));
        return [k, k * 0.78];
      },
      [m, , T] = n[0],
      R = n.map(([C, k, _]) => [C - m, k, _ - T]),
      A = { col: S, up: [1, 0, 0], caps: ['flat', 'flat'] };
    s(r(R, w, { ...A, seg: D, steps: y }), void 0, [m, 0, T], {
      outline: !1,
      lo: () => r(R, w, { ...A, seg: 5, steps: 8 }),
    });
  }
  for (let n = 0; n < 7; n++) {
    const b = f - 6.5 + n * 2.1,
      P = (n * Math.PI) / 6,
      D = 2.2 + 0.9 * Math.sin(P),
      y = c - D * 0.97,
      v = c + D * 0.97,
      g = [3.5, 5.6, 6.85, 7.3, 6.32, 5.04, 3.61][n],
      S = (n - 2) * 0.23;
    z(
      [
        [b, -0.21, y],
        [b + 0.09, 0.58, y - 0.18],
        [b + S * 0.37, g * 0.57, y - 0.03],
        [b + S * 0.72, g * 0.91, y + D * 0.53],
        [b + S, g, y + D * 1.12],
        [b + S + 0.12, g * 0.92, y + D * 1.54],
      ],
      0.39 + 0.158 * Math.sin(P),
    );
    const w = [1.26, 2.05, 0.72, 1.17, 0.56, 1.69, 1.09][n];
    z(
      [
        [b, -0.21, v],
        [b, 0.34, v + 0.11],
        [b + 0.12, 0.71 * w, v + 0.12],
        [b + 0.26, w, v - 0.26],
      ],
      0.285,
      13809811,
      7,
      7,
    );
    for (const m of [y, v])
      (s(l, 12823176, [b, 0.028, m], { scale: [0.5, 0.33, 0.42], rot: [P, 0, 0.17], outline: !1 }),
        u(b, m, 0.55, g * 0.63));
    if (
      (z(
        [
          [b, 0.2, y],
          [b + 0.2, 0.81, y - 0.55],
          [b + 0.3, 1.15, y - 1.16],
        ],
        0.235,
        13021586,
        6,
        6,
      ),
      n > 0)
    ) {
      const m = c - (2.2 + 0.9 * Math.sin(P - Math.PI / 6)) * 0.97,
        T = [
          [-2.16, 0.14, m - y],
          [-1, 0.34, (m - y) / 2 - 0.1],
          [0, 0.18, 0],
        ];
      s(
        r(
          T,
          [
            [0, 0.48, 0.39],
            [0.49, 0.25, 0.28],
            [1, 0.53, 0.42],
          ],
          { col: 13810839, seg: 7, steps: 6 },
        ),
        void 0,
        [b, 0, y],
        { outline: !1 },
      );
    }
  }
  const o = f - 9.4,
    t = h - 3;
  for (const n of [-1, 1])
    (z(
      [
        [o - 0.5, 1.37, t + 0.84 * n],
        [o - 1.14, 2.07, t + 1.29 * n],
        [o - 2.8, 2.68, t + 1.9 * n],
        [o - 4.32, 3.27, t + 1.55 * n],
        [o - 5.11, 3.97, t + 1.25 * n],
      ],
      0.287,
    ),
      z(
        [
          [o - 2.58, 2.61, t + 1.81 * n],
          [o - 2.82, 3.22, t + 1.87 * n],
          [o - 3.54, 3.93, t + 2.14 * n],
        ],
        0.17,
      ),
      z(
        [
          [o + 0.35, 0.83, t + n * 0.85],
          [o + 0.82, 0.67, t + 1.39 * n],
          [o + 0.62, 1.2, t + 1.87 * n],
        ],
        0.155,
      ),
      z(
        [
          [o + 1.83, 0.73, t + 0.48 * n],
          [o + 2.43, 0.52, t + 1.01 * n],
          [o + 2.81, 0.09, t + 1.56 * n],
        ],
        0.112,
      ));
  u(o, t, 2.6, 2.2);
  const e = f + 6.1,
    d = c + 2.16,
    M = x(
      [
        [0, 0],
        [0.68, 0],
        [0.72, 0.13],
        [0.62, 0.19],
        [0.47, 1.02],
        [0.5, 1.11],
        [0.39, 1.28],
        [0.08, 1.39],
        [0, 1.4],
      ],
      18,
    );
  s(M, 5792091, [e, 1.52, d], { outline: !1 });
  for (const [n, b] of [
    [0.69, 1.62],
    [0.57, 2],
    [0.47, 2.61],
  ])
    s(new dt(n, 0.04, 4, 18), J, [e, b, d], { rot: [Math.PI / 2, 0, 0], outline: !1 });
  s(a(2.54, 0.2, 0.21), rt, [e, 2.99, d], { rot: [0, -0.03, 0.048], outline: !1 });
  for (const n of [-1, 1])
    s(a(0.16, 3.2, 0.16), rt, [e + n, 1.5, d], { rot: [0, 0, -0.04 * n], outline: !1 });
  i(e + 0.83, 3.09, d, 0.78);
}
function jt({ kit: s, add: p, blob: u }, i) {
  const { cbox: r, lathe2: x } = s,
    a = 10254166,
    f = 13804648,
    h = 5979692;
  function c(e, d, M, n, b, P, D, y, v = 0) {
    const g = r(n, b, P, Math.min(0.093, b * 0.16));
    p(g, D, [e, d, M], { rot: [0.042, y, v, 'YXZ'], outline: !1 });
  }
  const l = -32.8,
    z = 27.6;
  for (const [e, d, M, n] of [
    [1.65, 2.7, 3.6, a],
    [3.45, 2.87, 0.28, h],
    [3.64, 2.85, 0.15, f],
    [5.37, 2.31, 3.36, a],
    [6.93, 2.56, 0.25, h],
    [7.16, 2.71, 0.19, f],
    [7.49, 2.96, 0.51, a],
  ])
    c(l, e, z, d, M, d * 0.8, n, 0.59);
  for (const e of [-1, 1]) c(l + 0.54 + e * 0.76, 5.28, z + 0.81 - e * 0.5, 0.16, 3, 0.15, f, 0.59);
  const o = x(
    [
      [0, -0.09],
      [0.71, -0.09],
      [0.7, 0.04],
      [0.61, 0.14],
      [0.52, 0.08],
      [0.35, 0.12],
      [0, 0.25],
    ],
    16,
  );
  (p(o, J, [l + 0.56, 5.26, z + 0.84], { rot: [Math.PI * 0.5, 0.59, 0, 'YXZ'], outline: !1 }),
    i(l + 0.97, 6.88, z - 0.23, 1.12),
    u(l, z, 1.76, 7.5));
  const t = new ht(1);
  for (const [e, d, M, n, b, P] of [
    [-26.2, 41.4, 1.13, 2.23, 0.31, 0.34],
    [-23.7, 40.56, 1.84, 3.26, 0.46, 0.12],
    [-20.58, 39.17, 1.55, 2.68, 0.61, -0.21],
    [-17.7, 37.05, 2.83, 2.41, 0.57, 0.34],
    [-15.1, 35.76, 2.01, 2.75, 0.17, -0.18],
  ]) {
    const D = new ft().makeRotationFromEuler(new bt(-0.16, b, P, 'YXZ'));
    D.setPosition(e, M, d);
    const y = (v, g, S, w, m, T, R, A = 0) =>
      p(r(w, m, T, Math.min(0.095, m * 0.26)), R, [v, g, S], { parent: D, rot: [0, 0, A], outline: !1 });
    (y(0, -1.57, 0, n, 3.08, 1.63, a),
      y(0, 0.02, 0, n + 0.06, 0.18, 1.7, h),
      y(0, 0.16, 0, n + 0.17, 0.17, 1.84, f),
      y(0, -0.81, 0.856, n, 0.15, 0.18, f));
    for (let v = 0.27; v < n - 0.13; v += 0.51) y(v - n / 2, -0.435, 0.841, 0.31, 0.31, 0.12, J, 0.7854);
    for (let v = 0; v < 8; v++) {
      const g = 0.11 + 0.24 * (1 + Math.sin(52 * e + v * 7));
      p(
        t,
        v % 3 === 1 ? a : h,
        [e + 0.74 * Math.sin(v * 8) * n, g * 0.41, d + 1.44 + 0.69 * Math.sin(v * 4 + e)],
        { scale: [g * 1.37, g, g], rot: [e + v, d, v * 0.91], outline: !1, cast: !1, min: 'mid' },
      );
    }
    u(e, d, 1.49, M);
  }
  u(-39, 53, 5.27, 4.7);
}
function It(s, p, u, i) {
  const r = Z.daimac.CAMPS.find((a) => a.id === 'bones');
  (it(s, p, u, 'buried-khan', 'khan', at(Ft, 11.6, 14.3, 4.56, 72), [-39.85, -0.39, 52.9], 1.98),
    it(s, p, u, 'dragonfall-skull', 'skull', at(ut, 6.7, 8.23, 2.97, 48), [r.x - 9.4, 0.005, r.z - 3], 1.68));
  const x = (a, f, h, c) => {
    const l = pt(p.uniforms.fTime);
    ((l.name = 'caravan-streamer'),
      l.position.set(a, f, h),
      (l.rotation.y = 0.65),
      l.scale.setScalar(c),
      s.add(l));
  };
  (Wt(i, x), jt(i, x));
}
const Ut = `
uniform sampler2D dmRoads;
uniform sampler2D dmBanks;
uniform float dmSpan;
uniform vec4 dmActive;
uniform vec2 dmCourt;
uniform float dmWind;
uniform vec4 dmFocus;
// Expand inside main(), after Three's fog uniforms are declared.
#ifdef USE_FOG
  #define DM_SUN smoothstep(.04,.39,fogColor.r)
#else
  #define DM_SUN 1.
#endif
float dmLight(vec2 p) {
  return .91+.056*sin(6.4*fTime+p.x*.4)+.034*sin(fTime*11.+p.y*1.3);
}
`,
  vt = `
  vec2 dmP=fPos.xz;
  vec3 maskDM=texture2D(dmRoads,dmP/dmSpan+.5).rgb;
  vec2 wind=mat2(.7071,.7071,-.7071,.7071)*dmP;
  vec3 atlas=diffuseColor.rgb;
  float dayDM=DM_SUN;
  float dry=texture2D(fSand,dmP/48.+.317).r;
  float drift=sin(.39*wind.x+.25*sin(.51*wind.y)+.7*dry)+.46*sin(.83*wind.x-.42*wind.y);
  vec2 uvDM=wind*vec2(.037,.041)+vec2(.047*sin(.202*wind.y),fPos.y*.029+.047*drift);
  vec3 sand=texture2D(fGrains,uvDM).rgb;
  vec3 paving=texture2D(fRuin,wind/8.43).rgb;
  float grit=fLuma(sand);
  // Fine, short ripples ride much longer streamlines. Blend them away at
  // distance rather than letting a moire pattern follow a moving camera.
  float phase=wind.y*17.8+3.6*drift+1.98*sin(wind.x*.88+.29*wind.y)+fPos.y*3.9;
  float ripples=(sin(phase)-.38*cos(phase*2.))*(1.-smoothstep(1.25,3.,fwidth(phase)));
  float courtDM=1.-smoothstep(4.,23.,length(dmP-dmCourt));
  float burialDM=1.-smoothstep(6.,28.,length(dmP-vec2(5.,-48.)));
  float road=smoothstep(.25,.91,maskDM.r+(.39-dry)*1.29+(.18-grit)*1.47+.148*drift);
  road*=mix(.86,.63,courtDM);
  // Broad drifts sweep through the gaps between the tall banks. Only the
  // colour of the sand changes on the paths, keeping feet at ground level.
  float comb=wind.y*.236+sin(wind.x*.201+sin(wind.y*.313))*.91+drift*.27;
  float ridge=fract(comb*.1591549+.11);
  float aeolian=pow(1.-ridge,4.)*smoothstep(0.,.042,ridge)
                -pow(ridge,2.)*(1.-smoothstep(.932,1.,ridge));
  float flow=mix(sin(comb)*.28,aeolian,smoothstep(.05,.56,abs(sin(.135*wind.x+.23*drift))));
  float leeDM=clamp(.48+.21*drift+.75*(dry-.41)+.39*flow,.0,1.);
  vec3 sunSand=mix(vec3(.185,.099,.065),vec3(.798,.484,.26),leeDM);
  sunSand=mix(sunSand,vec3(.46,.44,.409)*(.58+.7*leeDM),burialDM);
  vec3 dunes=mix(vec3(.192,.153,.147)*(.44+1.12*leeDM),sunSand,dayDM);
  dunes*=(.42+2.81*grit)*(1.+ripples*(.014+.038*leeDM));
  vec2 banks=texture2D(dmBanks,dmP/dmSpan+.5).rg;
  dunes*=1.+.63*banks.r-vec3(.51,.59,.51)*banks.g;
  vec3 roadbed=mix(paving,vec3(fLuma(paving)),.49)*mix(vec3(.51,.46,.49),vec3(.94,.87,.83),dayDM);
  vec3 tint=mix(dunes,roadbed,road);
  // Cool occlusion on the lee side of each object, with a warm falloff
  // immediately under the cooking fires, bronze lamps, and braziers.
  tint*=mix(vec3(1.),vec3(.21,.22,.31),maskDM.b);
  float dye=smoothstep(.07,.23,abs(atlas.b-atlas.g*.55)+max(0.,atlas.r-atlas.g*1.8));
  float shadow=1.-smoothstep(.036,.16,atlas.g);
  vec3 pigment=atlas*(.39+.84*grit+.72*fLuma(paving));
  float paint=mix(.22,.84,courtDM);
  diffuseColor.rgb=mix(tint,pigment,.032+paint*max(dye,shadow));
  float dmHeat=dmLight(dmP)*maskDM.g;
  vec3 dmGlow=vec3(1.,.276,.048)*dmHeat*(.039+.47*diffuseColor.rgb)*mix(1.25,.48,dayDM);
  if(fDetail>.5) normal=fRelief(normal,-vViewPosition,sqrt(max(.0001,fLuma(diffuseColor.rgb))),.059);
`,
  Lt =
    vt +
    tt +
    `
  vec3 worldN=normal*mat3(viewMatrix);
  float localDM=1.-smoothstep(70.7,71.,max(abs(dmP.x),abs(dmP.y)));
  float lipDM=clamp(atlas.r*localDM,0.,1.);
  float shadeDM=mix(smoothstep(-.05,.47,worldN.x-worldN.z*.37),atlas.g,localDM);
  float edgeDM=smoothstep(.0,.86,fPos.y);
  vec3 darkDM=mix(vec3(.36,.32,.45),vec3(.49,.36,.36),dayDM);
  vec3 slope=dunes*mix(vec3(1.16,1.12,1.09),darkDM,shadeDM);
  slope*=1.03+.037*ripples+.071*drift;
  diffuseColor.rgb=mix(tint,slope,edgeDM);
  float sprayDM=texture2D(fSand,wind*.17-vec2(.01,.095)*fTime*dmWind).r;
  dmGlow+=mix(vec3(.093,.16,.29),vec3(.86,.42,.11),dayDM) *
    (pow(lipDM,4.)*.67+lipDM*lipDM*sprayDM*(.67+dmWind))*edgeDM;
`,
  et = `
  if(fDetail>.5) {
    normal = fRelief(normal,-vViewPosition,sqrt(max(.0001,fLuma(diffuseColor.rgb))),dmScale);
    vec3 halfDir = normalize(normalize(vViewPosition)+mat3(viewMatrix)*normalize(vec3(-40.,30.,24.)));
    float glint = pow(max(0.,dot(normal,halfDir)),31.);
    dmGlow += dmGold * glint * vec3(.26,.16,.071);
  }
`,
  Nt =
    `
  vec2 dmP = fPos.xz-dmCourt;
  float radius = length(dmP);
  vec3 cDM = texture2D(fCompass,vec2(.5)+dmP*vec2(.104,-.104)).rgb;
  float dmGold = smoothstep(.021,.16,cDM.r-cDM.b);
  float enamel = smoothstep(.01,.14,cDM.g-cDM.r);
  float beat = .84+.16*sin(2.8*fTime-radius*2.);
  vec2 p = dmP / max(radius,.01);
  // The four approaches match the compass rose in north-up map space.
  vec2 axes = mat2(.7071,.7071,-.7071,.7071)*p;
  vec4 bearings = vec4(axes,-axes);
  float incoming = dot(smoothstep(vec4(.897),vec4(.998),bearings),dmActive);
  float ray = incoming*smoothstep(1.17,3.95,radius);
  float jewel = smoothstep(.074,.29,cDM.r-2.36*cDM.g);
  vec3 dmGlow = beat*(cDM*vec3(.073,.31,.43)*enamel + vec3(1.52,.396,.032)*
    (.042*dmGold+1.74*exp(-radius*7.)+ray*(.07+.42*dmGold+1.71*jewel)));
  diffuseColor.rgb=cDM*(.91+.48*dmGold+.18*enamel);
  float dmScale=.063;
` + et,
  gt =
    tt +
    `
  vec3 maskDM=texture2D(dmRoads,fPos.xz/dmSpan+.5).rgb;
  vec2 uvDM = vec2(fPos.x-fPos.z+.27*fPos.y, fPos.y*1.5+.65*(fPos.x+fPos.z));
  vec3 cDM = diffuseColor.rgb;
  float lDM = fLuma(cDM);
  float dmGold = smoothstep(.12,.43,cDM.r-cDM.b)*smoothstep(.13,.31,cDM.g);
  float grain = texture2D(fRuin,uvDM/7.4).g;
  float grit = texture2D(fSand,uvDM/4.1).r;
  float foot = 1.-smoothstep(.0,1.32,fPos.y);
  vec3 worn = mix(vec3(lDM),cDM,.73)*(.24+grain*1.46+.62*grit);
  worn *= 1.-foot*maskDM.b*.46;
  worn += vec3(.21,.11,.033)*dmGold*(.4+grit);
  float boneDM=(1.-smoothstep(10.,18.,distance(fPos.xz,vec2(5.,-51.))))*smoothstep(.17,.46,lDM);
  worn=mix(worn,vec3(.97,.938,.91)*lDM*(.34+grain*2.3+grit*.83),boneDM*.85);
  float dmHeat = dmLight(fPos.xz)*maskDM.g*(1.-smoothstep(1.2,3.27,fPos.y));
  vec3 dmGlow = vec3(1.,.297,.045)*dmHeat*(.026+.61*worn);
  diffuseColor.rgb = worn;
  float dmScale = .051;
`,
  Et =
    gt +
    `
  // The two kinds of ger share a wall treatment. The upright fibres
  // follow the girth, the crown is dressed in radially cut brocade.
  float great = 1.-step(7.,length(fPos.xz));
  vec2 local = fPos.xz-(1.-great)*sign(fPos.xz)*13.;
  float yDM=fPos.y, rDM=length(local);
  float aDM=atan(local.x,local.y+.0001);
  float wallHeight=mix(1.3,2.,great);
  float roof=smoothstep(wallHeight-.031,wallHeight+.05,yDM);
  float drops = mix(6.,10.,great);
  vec2 weave=vec2(aDM*.159155*drops, mix(yDM/wallHeight,rDM*.31,roof));
  vec2 fold = abs(2.*fract(weave*.5)-1.);
  vec2 clothUV=vec2(.008)+.483*fold;
  float hemp = texture2D(fCloth,clothUV).r;
  float silk = texture2D(fCloth,clothUV+vec2(.5,0.)).r;
  float crimp = smoothstep(.049,.42,hemp);
  float stitch = smoothstep(.113,.38,silk);
  float trim = 1.-smoothstep(.12,.48,lDM);
  vec3 linen=mix(vec3(lDM),cDM,.71)*(.21+.54*crimp+.34*grit);
  linen*=1.-.55*foot;
  linen=mix(linen,linen*(.51+1.27*stitch)+vec3(.14,.083,.022)*stitch,trim);
  // Scalloped shadows under the cloth edge. Weather the roof of each
  // ger separately and keep its colour visible in all damage stages.
  float folds = .88+.12*sin(aDM*drops*9.+.63*grain);
  linen *= folds*(.58+.42*smoothstep(-.46,.0,wallHeight-yDM)+.41*roof);
  // A dark teal valance and bronze braid, interrupted by weathered felt.
  float bandDM=1.-smoothstep(.15,.255,abs(yDM-1.73));
  float braidDM=smoothstep(.66,.94,cos(aDM*24.+sin((yDM-1.73)*17.)));
  vec3 brocade=mix(vec3(.021,.073,.075),vec3(.66,.345,.078),braidDM*.83+stitch*.14);
  float braidMask=bandDM*great*smoothstep(5.,5.13,rDM)*(1.-smoothstep(5.32,5.6,rDM));
  linen=mix(linen,brocade,braidMask);
  float capDM=smoothstep(4.,4.28,yDM)*great;
  diffuseColor.rgb=mix(worn,linen,.95*(1.-capDM));
  float doorsDM=1.-smoothstep(.015,.127,abs(sin((aDM-.785398)*2.)));
  float hearthDM=great*doorsDM*smoothstep(5.08,5.22,rDM)*(1.-smoothstep(1.47,1.86,yDM));
  dmGlow+=vec3(1.32,.38,.051)*hearthDM*(.48-.31*DM_SUN);
  dmGlow+=dmHeat*linen*vec3(.31,.107,.023)+dmGold*stitch*vec3(.12,.07,.013);
  dmScale=.034;
` +
    et,
  Ot = { terrain: vt, dune: Lt, compass: Nt, tent: Et, prop: gt + et };
function Vt(s, p, u, { ground: i, court: r, outer: x, flames: a }) {
  const f = (h, c) =>
    p.apply(h, 'caravan-' + c, {
      common: Ut,
      uniforms: u,
      surface: Ot[c],
      light: 'outgoingLight += dmGlow;',
    });
  (f(i.material, 'terrain'), f(x.material, 'dune'), f(r.material, 'compass'));
  for (const h of Object.values(a))
    ((h.onBeforeCompile = (c) => {
      ((c.uniforms.fTime = p.uniforms.fTime),
        (c.vertexShader =
          `uniform float fTime;
` +
          c.vertexShader.replace(
            '#include <begin_vertex>',
            `
        #include <begin_vertex>
        float phase = fTime*7. + dot(instanceMatrix[3].xz,vec2(.89,1.12));
        float sway = sin(phase-3.8*position.y) + .31*sin(phase*2.4-5.1*position.y);
        transformed.xz *= .9+.087*sway;
        transformed.y *= 1.04+.14*sway;
        transformed += vec3(.24+.12*sway,0.,.25-.11*sway)*mat3(instanceMatrix)*position.y*position.y;
      `,
          )));
    }),
      (h.customProgramCacheKey = () => 'caravan-flame'));
  return () =>
    s.traverse((h) => {
      const c = h.material;
      if (!(c != null && c.isMeshToonMaterial) || c.transparent || h === i || h === r || h === x) return;
      const l = h.parent.name.startsWith('dunes-')
        ? 'dune'
        : h.name.startsWith('campTent-')
          ? 'tent'
          : 'prop';
      h.material = f(h.geometry.userData.res ? c : p.clone(c, l), l);
    });
}
const { smoothstep: E, lerp: Mt } = U;
function ot(s) {
  const [[p, u, i], [r, x], [a, f]] = s,
    h = Math.hypot(a - r, f - x),
    c = (a - r) / h,
    l = (f - x) / h,
    z = -l * 40 - c * 24 > 0 ? 1 : -1,
    o = -l * z,
    t = c * z,
    e = s.map(([D, y, v]) => [(D - p) * c + (y - u) * l, (D - p) * o + (y - u) * t, v]),
    d = Math.min(...e.map(([D, , y]) => D - y)),
    M = Math.max(...e.map(([D, , y]) => D + y)),
    n = 0.21 * p + 0.37 * u,
    b = p === -39 && u === 53;
  function P(D) {
    const y = Mt(d + 0.015, M - 0.015, D);
    let v = 1 / 0,
      g = -1 / 0;
    for (const [A, C, k] of e) {
      const _ = k * k - (A - y) ** 2;
      if (_ <= 0) continue;
      const G = Math.sqrt(_);
      ((v = Math.min(v, C - G)), (g = Math.max(g, C + G)));
    }
    const S = g - v,
      w = Math.sin(Math.PI * D),
      m = b
        ? v + S * (0.196 + 0.053 * Math.cos(9 * D))
        : i * (0.44 - 0.55 * w + 0.285 * Math.sin(6.28 * D + n)),
      T = U.clamp(m, v + 0.235 * S, g - 0.23 * S),
      R =
        i *
        (b ? 0.327 : 0.59) *
        (1 + 0.23 * Math.cos(5 * D + n)) *
        Math.pow(Math.max(0, w), 0.93) *
        E(S, 0, 3.6);
    return { u: y, left: v, right: g, crest: T, high: R };
  }
  return { x: p, z: u, ux: c, uz: l, vx: o, vz: t, sign: z, section: P, burial: b };
}
function Bt(s, p) {
  const { ux: u, uz: i, vx: r, vz: x, sign: a, section: f, burial: h } = ot(s),
    [c, l] = { high: [54, 12], mid: [36, 8], low: [23, 5] }[p],
    z = [],
    o = [],
    t = [],
    e = 2 * (l + 1);
  for (let M = 0; M <= c; M++) {
    const n = M / c,
      { u: b, left: P, right: D, crest: y, high: v } = f(n);
    for (let g = 0; g < e; g++) {
      const S = g > l,
        w = (Math.abs(S ? g - l - 1 : g - l) / l) ** 1.19,
        m = Mt(y, S ? D : P, w),
        T = 1 - w,
        R = v * Math.pow(T, S ? 1.34 : 1.68) - 0.02,
        A = u * b + r * m,
        C = i * b + x * m,
        k = z.length / 3;
      if (
        (z.push(A, R, C),
        o.push(w === 0 ? (h ? 0.38 : 1) : 0, S ? 1 : 0, 0.01),
        M > 0 && g !== 0 && g !== l + 1)
      ) {
        const _ = k - e - 1,
          G = _ + 1,
          F = k - 1;
        a === 1 ? t.push(_, G, F, F, G, k) : t.push(_, F, G, F, k, G);
      }
    }
  }
  const d = new O();
  return (
    d.setAttribute('position', new I(z, 3)),
    d.setAttribute('color', new I(o, 3)),
    d.setIndex(t),
    d.computeVertexNormals(),
    d
  );
}
function Yt(s, p, u) {
  const i = Math.max(Math.abs(s), Math.abs(p)) - u;
  if (i <= 0) return -0.09;
  const r = (s - p) * 0.7071,
    x = (s + p) * 0.7071,
    a = x / 19 + 0.36 * Math.sin(0.115 * r + 0.034 * x) + 0.17 * Math.sin(0.067 * r),
    f = a - Math.floor(a),
    h = f < 0.69 ? (f / 0.69) ** 1.28 : ((1 - f) / 0.31) ** 1.11;
  return (
    -0.09 +
    (Math.max(-s, -p) > u ? 1 : 0.16) *
      E(i, 0, 15) *
      (1.05 + h * (6.1 + 2.4 * Math.sin(0.09 * r + 0.23 * a)) + E(i, 11, 47) * 7)
  );
}
const ue = { ridge: Bt, rim: Yt };
function qt(s, p) {
  const i = p / 512,
    r = new Uint8Array(512 * 512 * 2);
  for (const a of s) {
    const { x: f, z: h, ux: c, uz: l, vx: z, vz: o, section: t } = ot(a),
      e = t(0).u,
      d = t(1).u - e,
      M = a[0][2],
      n = M * 4.3,
      b = (P) => U.clamp(Math.floor((P + p * 0.5) / i), 0, 511);
    for (let P = b(h - n); P <= b(h + n); P++)
      for (let D = b(f - n); D <= b(f + n); D++) {
        const y = (D + 0.5) * i - p * 0.5 - f,
          v = (P + 0.5) * i - p * 0.5 - h,
          g = ((y * c + v * l - e) / d - 0.5) * 0.61 + 0.5;
        if (g <= 0 || g >= 1) continue;
        const { crest: S, high: w } = t(g),
          m = (y * z + v * o - S) / M,
          T = 1 - E(Math.abs(m), 0.14, m > 0 ? 2.16 : 2.84),
          R = Math.min(1, (w / M) * 1.73) * T,
          A = E(m, -0.18, 0.23),
          C = (P * 512 + D) * 2;
        ((r[C] = Math.max(r[C], 255 * R * (1 - A))), (r[C + 1] = Math.max(r[C + 1], 255 * R * A)));
      }
  }
  const x = new yt(r, 512, 512, Dt);
  return ((x.magFilter = x.minFilter = zt), (x.needsUpdate = !0), x);
}
function Xt(s, p, u) {
  const i = [],
    r = [],
    x = [];
  for (const c of p) {
    const { x: l, z, ux: o, uz: t, vx: e, vz: d, section: M, burial: n } = ot(c);
    if (!n)
      for (let b = 0; b <= 36; b++) {
        const P = b / 36,
          { u: D, crest: y, high: v } = M(P),
          g = l + o * D + e * y,
          S = z + t * D + d * y,
          w = i.length / 3;
        for (let m = 0; m < 3; m++) {
          const T = m / 2;
          (i.push(g + 4.5 * T, v - 0.07 + (m === 1 ? 0.84 : 1.43 * T), S - 1.04 * T),
            r.push(P, T),
            b && m && x.push(w + m - 4, w + m - 1, w + m, w + m - 4, w + m, w + m - 3));
        }
      }
  }
  const a = new O();
  (a.setAttribute('position', new I(i, 3)), a.setAttribute('uv', new I(r, 2)), a.setIndex(x));
  const f = new Q({
      side: mt,
      transparent: !0,
      depthWrite: !1,
      forceSinglePass: !0,
      uniforms: u,
      vertexShader: `
      uniform float fTime;
      varying vec2 vUv;
      varying vec3 p;
      varying float vis;
      void main() {
        p=position;
        p.y += uv.y*(.27*sin(2.*p.x+.56*p.z-fTime*2.)+.2*sin(p.z+fTime));
        vUv=uv;
        vec4 view=modelViewMatrix*vec4(p,1.);
        vis=1.-smoothstep(51.,72.,-view.z);
        gl_Position=projectionMatrix*view;
      }`,
      fragmentShader: `
      uniform sampler2D fSand;
      uniform float fTime, dmWind;
      uniform vec3 fogShade;
      varying vec2 vUv;
      varying vec3 p;
      varying float vis;
      void main() {
        vec2 wind = vec2(p.x-.23*p.z,p.z+.23*p.x+p.y*.43);
        float wisp=texture2D(fSand,wind*vec2(.043,.19)-fTime*vec2(.112,.01)).r;
        float grain=texture2D(fSand,wind*vec2(.16,.46)-fTime*vec2(.45,.019)+wisp*.23).r;
        float density=smoothstep(.72,1.17,grain+wisp);
        // At a multisampled edge an interpolated UV can pass 1. Keep the
        // fade finite so it cannot poison the floating-point bloom buffer.
        float tail=clamp(1.-vUv.y,0.,1.);
        float fade=tail*tail*smoothstep(0.,.28,min(vUv.x,1.-vUv.x))*vis;
        vec3 dust=mix(vec3(.42,.65,.93),vec3(1.65,.83,.26),smoothstep(.04,.37,fogShade.r));
        gl_FragColor=vec4(dust,fade*dmWind*(.064+.67*density));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
    h = new X(a, f);
  return (
    (h.name = 'singing-sea-spindrift'),
    (h.onBeforeRender = (c, l) => {
      l.fog && u.fogShade.value.copy(l.fog.color);
    }),
    s.add(h),
    h
  );
}
const j = Z.daimac,
  ct = Math.PI * 2;
function Zt({
  add: s,
  flag: p,
  lamp: u,
  glow: i,
  addFlame: r,
  fires: x,
  spawnFx: a,
  blob: f,
  isFree: h,
  laneOK: c,
}) {
  const l = $(90751),
    z = new ht(1),
    o = new K(1, 1, 1, 8),
    t = new K(1, 0.49, 1, 10),
    e = new dt(1, 0.091, 4, 16),
    d = 13472844,
    M = 4535862,
    n = 6637636,
    b = x.map((v) => ({ ...v, lane: -1 })),
    P = x.map(({ x: v, z: g }) => [v, g, 4.3, 0.86]),
    D = (v, g, S, w, m) => s(z, m, [v, g, S], { scale: w, cast: !1, outline: !1, min: 'mid' });
  for (let v = 0; v < 8; v++) {
    const g = ((v + 0.5) * ct) / 8,
      S = Math.cos(g),
      w = Math.sin(g),
      m = S * 5.61,
      T = w * 5.61;
    P.push([m, T, 3.65, 0.91]);
    for (const R of [-1, 0, 1]) {
      const A = g + R * 0.93,
        C = m + 0.31 * Math.cos(A),
        k = T + 0.31 * Math.sin(A),
        _ = R ? 0.24 : 0.41;
      (s(o, d, [C, 1.51 - _ * 0.5, k], { scale: [0.013, _, 0.013], outline: !1, cast: !1, min: 'mid' }),
        D(C, 1.49 - _, k, [0.034, 0.052, 0.034], d),
        D(C, 1.42 - _, k, [0.037, 0.086, 0.037], R ? 13062963 : 2987665));
    }
  }
  function y(v, g, S, w) {
    const m = (k, _, G, F, V, nt = !1) =>
      s(k, V, [v, _, g], { scale: [G, F, G], cast: !nt, min: nt ? 'mid' : void 0, outline: !1 });
    (m(o, 0.1, 0.46, 0.22, n),
      m(o, 0.27, 0.37, 0.18, M),
      m(o, 0.43, 0.27, 0.26, d),
      m(o, 0.72, 0.21, 0.55, 2643801),
      m(o, 0.96, 0.27, 0.08, d),
      m(t, 1.16, 0.49, 0.34, M),
      m(o, 1.31, 0.51, 0.08, d),
      u(v, 1.36, g, 0.235, !0));
    const T = Math.SQRT1_2,
      R = v - T * 0.41,
      A = g - T * 0.41;
    (s(e, d, [R, 1.69, A], { scale: 0.65, rot: [0, Math.PI / 4, 0], outline: !1 }),
      s(e, M, [R, 1.69, A], { scale: 0.56, rot: [0, Math.PI / 4, 0], outline: !1, min: 'mid', cast: !1 }));
    for (let k = 0; k < 9; k++) {
      const _ = (Math.PI * k) / 8,
        G = 0.67 * T * Math.cos(_);
      D(R + G, 1.69 + 0.67 * Math.sin(_), A - G, k === 4 ? 0.11 : 0.064, k % 2 ? 1874070 : d);
    }
    for (let k = 0; k < 8; k++) {
      const _ = (ct * (k + l() * 0.55)) / 8,
        G = 0.45 + l() * 0.36;
      D(
        v + Math.cos(_) * G,
        0.034,
        g + Math.sin(_) * G,
        [0.12 + l() * 0.17, 0.08 + l() * 0.17, 0.2],
        k % 2 ? 10384218 : 7425351,
      );
    }
    p([R + w * 0.42, 1.71, A - w * 0.42], [T * w, -T * w], 0.71, 0.18, 0, l() * 7);
    const C = () => a[S].flare;
    ([0.41, 0.25, 0.13].forEach((k, _) => r(_, v, 1.34, g, k, l() * 10, 0.78 + l() * 0.48, null, C)),
      i(v, g, 2.35, [0.75, 0.24, 0.04]),
      f(v, g, 0.47, 1.9),
      b.push({ x: v, y: 1.57, z: g, size: 0.82, lane: S }),
      P.push([v, g, 4.65, 1]));
  }
  for (const [v, { pts: g }] of j.LANES.entries())
    for (const S of [2, 4, 6]) {
      const [w, m] = g[S - 1],
        T = g[S][0] - w,
        R = g[S][1] - m,
        A = Math.hypot(T, R);
      for (const C of [-1, 1])
        for (const k of [0.56, 0.29, 0.82]) {
          const _ = w + T * k - (R / A) * 3.93 * C,
            G = m + R * k + (T / A) * 3.93 * C;
          if (!(!c(_, G, 0.8) || !h(_, G, 0.89))) {
            if (S === 6 || C === (S === 2 ? -1 : 1)) y(_, G, v, C);
            else
              for (let F = 0; F < 4; F++) {
                const V = 0.29 - F * 0.05;
                s(z, F % 2 ? n : 12092765, [_, 0.04 + F * 0.19, G], {
                  scale: [V * 1.85, 0.21 - F * 0.03, V * 1.5],
                  rot: [0.08, l() * 4, 0.09],
                  outline: !1,
                });
              }
            break;
          }
        }
    }
  return { beacons: b, lights: P };
}
function Kt(s, p, u) {
  const i = $(634739),
    r = [
      [-21, 62],
      [-23, 58],
      [-25.1, 55],
      [-28, 51],
      [-30, 47],
      [-31, 44],
      [-31, 41],
      [-31, 38],
      [-32, 35],
      [-34, 33],
      [-38, 31],
      [-44.5, 30],
    ];
  (u(r.slice(0, 8), 3.8), (s.globalCompositeOperation = 'lighter'));
  for (const x of [r, ...p.map((a) => a.pts)]) {
    let a = 0;
    for (let f = 1; f < x.length; f++) {
      const [h, c] = x[f - 1],
        l = x[f][0] - h,
        z = x[f][1] - c,
        o = Math.hypot(l, z),
        t = l / o,
        e = z / o,
        d = (M, n, b, P, D) => {
          (s.beginPath(),
            s.moveTo(h + t * M - e * n, c + e * M + t * n),
            s.lineTo(h + t * (M + P) - e * n, c + e * (M + P) + t * n),
            (s.strokeStyle = 'rgb(0,0,' + D + ')'),
            (s.lineWidth = b),
            s.stroke());
        };
      for (let M = 0; M < o; M += 0.48, a++) {
        const n = 0.39 * Math.sin(a * 0.23) + 0.18 * Math.sin(a * 0.37),
          b = 0.65 + 0.35 * Math.sin(a * 0.56);
        for (const P of [-1, 1]) {
          const D = n + P * 0.87;
          (i() < 0.95 && d(M, D, 0.187, 0.51, Math.floor(248 * b)),
            i() < 0.64 && d(M, D + P * 0.29, 0.105, 0.29, 106),
            i() < 0.68 && d(M, P * (1.2 + i() * 1.43), 0.08 + i() * 0.15, 0.044, 52 + Math.floor(i() * 96)));
        }
        i() < 0.84 && d(M, n + (a % 2 ? 0.18 : -0.18), 0.21, 0.19, Math.floor(251 * b));
      }
    }
  }
}
function Jt({ span: s, paths: p, footpaths: u, shadowBlobs: i, contactTents: r }, x) {
  const a = document.createElement('canvas');
  a.width = a.height = 1024;
  const f = a.getContext('2d'),
    h = a.width / s;
  ((f.fillStyle = '#000'),
    f.fillRect(0, 0, 1024, 1024),
    f.setTransform(h, 0, 0, h, 512, 512),
    (f.globalCompositeOperation = 'lighten'),
    (f.lineCap = f.lineJoin = 'round'));
  function c(o, t) {
    (f.beginPath(), o.forEach(([e, d], M) => (M ? f.lineTo(e, d) : f.moveTo(e, d))));
    for (const [e, d] of [
      [1.36, 43],
      [1.15, 83],
      [1, 139],
      [0.85, 191],
      [0.68, 248],
    ])
      ((f.strokeStyle = 'rgb(' + d + ',0,0)'), (f.lineWidth = t * e), f.stroke());
  }
  function l(o, t, e, d, M) {
    const n = f.createRadialGradient(o, t, 0, o, t, e);
    (n.addColorStop(0, 'rgba(' + d + ',' + M + ')'),
      n.addColorStop(0.42, 'rgba(' + d + ',' + M * 0.58 + ')'),
      n.addColorStop(1, 'rgba(' + d + ',0)'),
      (f.fillStyle = n),
      f.fillRect(o - e, t - e, 2 * e, 2 * e));
  }
  for (const { pts: o } of p) c(o, 5.5);
  for (const { pts: o, w: t } of u) c(o, t * 1.55);
  for (const { x: o, z: t, rad: e } of j.GATES) l(o, t, e + 5, '255,0,0', 1);
  for (const { x: o, z: t, r: e } of [...j.KING_SPOTS, ...j.CAMPS]) l(o, t, e + 2, '255,0,0', 0.84);
  for (const { x: o, z: t } of j.SHOPS) l(o, t, 5, '255,0,0', 0.89);
  (l(j.HERO_SPAWN.x, j.HERO_SPAWN.z, 8.7, '255,0,0', 1), Kt(f, j.LANES, c));
  for (const [o, t, e] of [...i, ...r]) l(o, t, Math.max(0.6, e * 1.6), '0,0,255', 0.82);
  for (const [o, t, e, d] of x) l(o, t, e, '0,255,0', d);
  const z = new St(a);
  return ((z.flipY = !1), z);
}
function Qt(s, p, u) {
  const i = $(2780),
    r = [],
    x = [];
  for (let c = 0; c < 37; c++)
    for (const { x: l, y: z, z: o, size: t, lane: e } of p) (r.push(l, z, o), x.push(i(), i(), t, e));
  const a = new O();
  (a.setAttribute('position', new I(r, 3)), a.setAttribute('seed', new I(x, 4)));
  const f = new Q({
      uniforms: { ...u, resolution: { value: 800 } },
      blending: kt,
      transparent: !0,
      depthWrite: !1,
      vertexShader: `
      uniform float fTime, resolution;
      uniform vec4 dmActive;
      attribute vec4 seed;
      varying float strength;
      void main() {
        float raid = seed.w < 0. ? 0. : dmActive[int(max(seed.w,0.))];
        float t = fract(seed.x + fTime * (.37+.63*seed.y));
        float phase = seed.x*48.+3.8*t;
        vec3 p = position;
        p.y += seed.z * (t*(2.9+1.4*raid+1.9*seed.y)-1.24*t*t);
        p.xz += vec2(.97,1.22)*t*t + (.12+.47*t)*vec2(sin(phase),cos(phase));
        vec4 v = modelViewMatrix*vec4(p,1.);
        gl_Position = projectionMatrix * v;
        gl_PointSize = clamp(resolution*(.073+.11*seed.x)/max(1.,-v.z),1.,10.);
        strength = smoothstep(.01,.23,t)*(1.-smoothstep(.5,1.,t))*(.61+.39*sin(phase*2.5));
        strength *= (.78+raid)*(1.-smoothstep(42.,70.,-v.z));
      }`,
      fragmentShader: `
      varying float strength;
      void main() {
        vec2 p=(gl_PointCoord-.5)*vec2(2.4,1.7);
        gl_FragColor=vec4(3.,.86,.094,strength*(1.-smoothstep(.04,.89,dot(p,p))));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
    h = new Tt(a, f);
  return (
    (h.name = 'caravan-embers'),
    (h.renderOrder = 3),
    (h.onBeforeRender = (c) => {
      f.uniforms.resolution.value = c.domElement.height;
    }),
    s.add(h),
    (c) => a.setDrawRange(0, p.length * { low: 8, mid: 19, high: 37 }[c])
  );
}
function $t(s, { fSand: p, fTime: u }) {
  const i = new X(
      new K(62, 62, 41, 64, 1, !0),
      new Q({
        side: Ct,
        uniforms: { fSand: p, fTime: u, horizon: { value: new q() } },
        vertexShader: `
      varying vec2 p;
      void main() {
        p=uv*vec2(12.,41.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        // Keep the overhead map camera clear of the sky as well.
        if (viewMatrix[1][2]>.63) gl_Position=vec4(2.,2.,2.,1.);
      }`,
        fragmentShader: `
      uniform sampler2D fSand;
      uniform vec3 horizon;
      uniform float fTime;
      varying vec2 p;
      float ridge(float x) {
        return sin(x)*.87+sin(x*1.75)*.48+.26*sin(x*3.5)+.13*cos(x*11.)+.07*sin(x*31.);
      }
      void main() {
        float grit=texture2D(fSand,vec2(p.x,p.y*.041)).r;
        float haze=texture2D(fSand,vec2(p.x*.5-fTime*.003,p.y*.061)).r;
        float sun=smoothstep(.055,.32,horizon.r);
        float height=p.y-1.;
        float farPeak=5.7+ridge(p.x*6.283)*1.66+grit*.58;
        float nearPeak=3.6+ridge(p.x*12.566)*.97+grit*.46;
        vec3 sky=horizon*(1.+.36*haze);
        sky+=mix(vec3(.004,.013,.018),vec3(.26,.106,.037),sun)*exp(-abs(height-5.)*.29);
        sky*=1.-smoothstep(6.,27.,height)*.59;
        float farRock=1.-smoothstep(farPeak-.09,farPeak+.09,height);
        float nearRock=1.-smoothstep(nearPeak-.09,nearPeak+.09,height);
        vec3 range=horizon*vec3(.75,.83,.92)*(.89+.28*grit);
        sky=mix(sky,range,farRock);
        sky=mix(sky,range*.7,nearRock);
        gl_FragColor=vec4(mix(horizon,sky,smoothstep(.0,3.1,height)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
      }),
    ),
    r = At('daimac');
  return (
    i.position.set(r.x, 19.5, r.z),
    (i.name = 'caravan-horizon'),
    (i.onBeforeRender = (x, a) => {
      a.fog && i.material.uniforms.horizon.value.copy(a.fog.color);
    }),
    s.add(i),
    i
  );
}
function ve(s, p, u) {
  const i = _t(s, p),
    { beacons: r, lights: x } = Zt(u),
    a = {
      dmSpan: { value: u.span },
      dmWind: { value: 0 },
      dmFocus: { value: new st(0, 0, 0, 0) },
      dmActive: { value: new st(0, 0, 0, 0) },
      dmCourt: { value: new Pt(j.HERO_SPAWN.x, j.HERO_SPAWN.z) },
    };
  It(s, i, a, u);
  const f = Gt(u, x, i.uniforms.fTime),
    h = Jt(u, x);
  a.dmRoads = { value: h };
  const c = qt(u.groups, u.span);
  ((a.dmBanks = { value: c }),
    u.ground.material.addEventListener('dispose', () => {
      (h.dispose(), c.dispose());
    }));
  const l = Xt(s, u.groups, {
      fSand: i.uniforms.fSand,
      fTime: i.uniforms.fTime,
      dmWind: a.dmWind,
      fogShade: { value: new q() },
    }),
    z = Qt(s, r, { fTime: i.uniforms.fTime, dmActive: a.dmActive }),
    o = $t(s, i.uniforms),
    t = Vt(s, i, a, u);
  return {
    setDetail(e) {
      (i.setDetail(e), t(), z(e), f(s.getObjectByName('camp-' + e).getObjectByName('campTent-heart')));
    },
    update(e, d, M) {
      ((o.visible = d !== 'battle'), i.update(e));
      const n = u.wind.state();
      ((a.dmWind.value = n.level === 'off' ? 0 : (0.77 + 0.26 * n.gust) * Math.sqrt(n.density)),
        (l.visible = a.dmWind.value > 0 && d === 'battle' && n.tier !== 'low'),
        a.dmFocus.value.set(
          (M == null ? void 0 : M.x) ?? 0,
          1,
          (M == null ? void 0 : M.z) ?? 0,
          M && d === 'battle' ? 1 : 0,
        ),
        u.spawnFx.forEach(({ a: b }, P) => a.dmActive.value.setComponent(P, b)));
    },
  };
}
export { ve as dressCaravan, pe as dressTent, ue as duneSkin };
