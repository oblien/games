// Twelve kinds of corals, sea grass and stones: geometry in two detail levels, material, instanced beds. From the original (moteur 31910 to 32541), names translated, code unchanged.
import { DynamicDrawUsage, InstancedBufferAttribute, Sphere, Vector3 } from 'three';
import { TAU, clamp, lerp } from '../sim/reef.js';
import { createRng } from '../../../../shared/rng.js';
import { MeshBuilder, add, bend, unit } from './tubes.js';
import { place, surface } from './surface.js';

function branchCoral(
  r,
  t,
  { tiges: e = 7, niveaux: n = 2, ouvert: i = 0.55, r0: s = 0.045, long: o = 0.36, souple: a = 0 } = {},
) {
  const c = createRng(r),
    l = new MeshBuilder(),
    h = t ? 6 : 3,
    u = (f, d, p, v, m, g) => {
      const y = t ? 3 : 1,
        x = [f],
        _ = c();
      let w = f,
        b = d;
      for (let M = 0; M < y; M++)
        ((b = unit(add(bend(c, b, 0.16), [0, 1, 0], 0.16))), (w = add(w, b, v / y)), x.push(w));
      const T = m === 0,
        C = T ? 1 : g + (1 - g) * 0.42;
      if (
        (l.tube(
          x,
          x.map((M, S) => lerp(p, p * (T ? 0.42 : 0.72), S / y)),
          h,
          (M) => [lerp(g, C, M), a * lerp(g, C, M) ** 2, _],
        ),
        !T)
      ) {
        const M = 2 + (c() < 0.6 ? 1 : 0);
        for (let S = 0; S < M; S++)
          u(x[y - (t && S % 2)], bend(c, b, lerp(0.35, 0.85, c())), p * 0.7, v * c.range(0.62, 0.92), m - 1, C);
      }
    };
  for (let f = 0; f < e; f++) {
    const d = (f / e) * TAU + c(),
      p = i * Math.sqrt((f + 0.5) / e);
    u(
      [Math.cos(d) * 0.07 * p, -0.05, Math.sin(d) * 0.07 * p],
      unit([Math.cos(d) * p, 1 - p * 0.35, Math.sin(d) * p]),
      s * c.range(0.8, 1.15),
      o * c.range(0.8, 1.15),
      n,
      0,
    );
  }
  return l.geo();
}
function tableCoral(r, t) {
  const e = createRng(r),
    n = new MeshBuilder(),
    i = e() * 9,
    s = (h) => 1 + 0.1 * Math.sin(h * 3 + i) + 0.07 * Math.sin(h * 7 + i * 2) + 0.03 * Math.sin(h * 17),
    o = (h, u) => 0.42 + 0.1 * h * h + 0.03 * Math.sin(u * 5 + h * 6 + i);
  n.tube(
    [
      [0, -0.08, 0],
      [0.02, 0.18, 0],
      [0.01, 0.37, 0],
    ],
    [0.16, 0.1, 0.2],
    t ? 9 : 5,
    (h) => [0.05 + h * 0.1, 0, 0.5],
    { bout: !1 },
  );
  const a = t ? 7 : 3,
    c = t ? 44 : 14;
  (n.nappe(
    a,
    c,
    (h, u) => {
      const f = u * TAU,
        d = 0.03 + h * s(f);
      return [Math.cos(f) * d, o(h, f), Math.sin(f) * d];
    },
    (h) => [0.25 + 0.55 * h ** 3, 0, 0.4],
  ),
    n.nappe(
      a,
      c,
      (h, u) => {
        const f = -u * TAU,
          d = 0.03 + h * s(f);
        return [Math.cos(f) * d, o(h, f) - 0.05 * (1.15 - h), Math.sin(f) * d];
      },
      (h) => [0.05 + 0.3 * h, 0, 0.7],
    ));
  const l = t ? 210 : 34;
  for (let h = 0; h < l; h++) {
    const u = h * 2.39996,
      f = Math.sqrt((h + 0.5) / l) * 0.98,
      d = f * s(u),
      p = o(f, u),
      v = e.range(0.05, 0.095) * (t ? 1 : 1.5),
      m = t ? 0.021 : 0.045,
      g = unit([Math.cos(u) * f * 0.7, 1, Math.sin(u) * f * 0.7]),
      y = [Math.cos(u) * d, p - 0.01, Math.sin(u) * d];
    n.tube([y, add(y, g, v)], [m, m * 0.62], t ? 5 : 3, (x) => [0.45 + 0.55 * x, 0, e()]);
  }
  return n.geo();
}
function brainCoral(r, t) {
  const e = createRng(r),
    n = new MeshBuilder(),
    i = [e() * 9, e() * 9];
  return (
    n.nappe(
      t ? 20 : 8,
      t ? 40 : 16,
      (s, o) => {
        const a = s * 1.9 + 0.001,
          c = o * TAU,
          l = 1 + 0.07 * Math.sin(c * 2 + i[0]) + 0.05 * Math.sin(c * 3 + a * 3 + i[1]);
        return [
          Math.sin(a) * Math.cos(c) * 0.5 * l,
          Math.cos(a) * 0.4 * l + 0.1,
          Math.sin(a) * Math.sin(c) * 0.5 * l,
        ];
      },
      (s) => [1 - s * 0.6, 0, 0.5],
    ),
    n.geo()
  );
}
function seaFan(r, t) {
  const e = createRng(r),
    n = new MeshBuilder(),
    i = 3,
    s = (o, a, c, l, h, u, f) => {
      const d = t ? 3 : 2,
        p = [[o, a, 0.05 * Math.sin(o * 4 + a * 3)]];
      let v = c;
      for (let g = 0; g < d; g++)
        ((v += (e() - 0.5) * 0.22 - v * 0.05),
          (o += (Math.sin(v) * l) / d),
          (a += (Math.cos(v) * l) / d),
          p.push([o, a, 0.05 * Math.sin(o * 4 + a * 3)]));
      const m = e();
      if (
        (n.tube(
          p,
          p.map((g, y) => lerp(h, h * 0.7, y / d)),
          i,
          (g) => [clamp(f + g * l), 0.9 * clamp(f + g * l) ** 1.6, m],
          { bout: u === 0 },
        ),
        u > 0)
      ) {
        const g = t ? 4 : 3;
        for (let y = 0; y < g; y++) {
          const x = 1 + Math.floor(e() * d),
            _ = y % 2 ? 1 : -1;
          s(
            p[x][0],
            p[x][1],
            v + _ * e.range(0.28, 0.75),
            l * e.range(0.42, 0.72),
            h * 0.62,
            u - 1,
            f + (l * x) / d,
          );
        }
      }
    };
  for (const o of [-0.75, -0.38, 0.02, 0.36, 0.78]) s(0, -0.04, o, e.range(0.48, 0.62), 0.024, t ? 3 : 2, 0);
  return n.geo();
}
function sponge(r, t) {
  const e = createRng(r),
    n = new MeshBuilder(),
    i = 3 + Math.floor(e() * 4);
  for (let s = 0; s < i; s++) {
    const o = s * 2.4 + e(),
      a = 0.17 * Math.sqrt(s),
      c = e.range(0.45, 1) * (1 - 0.08 * s),
      l = e.range(0.075, 0.115),
      h = unit([Math.cos(o) * 0.22 * a * 5, 1, Math.sin(o) * 0.22 * a * 5]),
      u = e(),
      f = [
        [0, 0.7],
        [0.12, 0.95],
        [0.5, 0.88],
        [0.85, 1.08],
        [0.97, 1.16],
        [1, 1.04],
        [0.96, 0.84],
        [0.7, 0.74],
        [0.35, 0.66],
      ],
      d = f.map(([m]) => add([Math.cos(o) * a, -0.05, Math.sin(o) * a], h, m * c));
    n.p.length / 3;
    const p = t ? 14 : 7;
    n.tube(
      d.slice(0, 6),
      f.slice(0, 6).map((m) => m[1] * l),
      p,
      (m) => [m, 0, u],
      { bout: !1 },
    );
    const v = n.p.length / 3;
    n.tube(
      [...d.slice(5)].reverse(),
      f
        .slice(5)
        .map((m) => m[1] * l)
        .reverse(),
      p,
      (m) => [m * 0.25, 0, u],
      { bout: !1 },
    );
    for (let m = v; m < n.p.length / 3; m++) for (let g = 0; g < 3; g++) n.n[m * 3 + g] *= -1;
  }
  return n.geo();
}
function fingerCoral(r, t) {
  const e = createRng(r),
    n = new MeshBuilder(),
    i = t ? 26 : 14;
  for (let s = 0; s < i; s++) {
    const o = s * 2.39996,
      a = Math.sqrt((s + 0.4) / i),
      c = a * 0.26,
      l = e.range(0.26, 0.44) * (1.12 - 0.4 * a),
      h = e.range(0.034, 0.048),
      u = e(),
      f = [];
    let d = unit([Math.cos(o) * a * 0.95, 1, Math.sin(o) * a * 0.95]),
      p = [Math.cos(o) * c, -0.04, Math.sin(o) * c];
    const v = t ? 8 : 3,
      m = Array.from({ length: v + 1 }, (g, y) => 1 - (1 - y / v) ** 1.8);
    for (let g = 0; g <= v; g++)
      (f.push(p),
        (d = unit(add(bend(e, d, 0.09), [0, 1, 0], 0.08))),
        (p = add(p, d, l * ((m[g + 1] ?? 1) - m[g]))));
    n.tube(
      f,
      f.map((g, y) => {
        const x = 1 - m[y],
          _ = h * (1.05 - 0.25 * m[y] ** 3),
          w = (1.1 * h) / l;
        return x < w ? Math.max(0.1, Math.sqrt(1 - (1 - x / w) ** 2)) * _ : _;
      }),
      t ? 9 : 5,
      (g) => {
        const y = m[Math.round(g * v)];
        return [y, 0.55 * y * y, u];
      },
    );
  }
  return n.geo();
}
function plumeCoral(r, t) {
  const e = createRng(r),
    n = new MeshBuilder(),
    i = (s, o, a, c, l, h) => {
      const u = [s, add(s, bend(e, o, 0.2), c * 0.5)];
      u.push(add(u[1], bend(e, o, 0.3), c * 0.5));
      const f = l ? h + 0.28 : 0.8;
      if (
        (n.tube(u, [a, a * 0.8, a * 0.6], t ? 6 : 3, (d) => [lerp(h, f, d), 0.7 * lerp(h, f, d) ** 2, 0.2]), l)
      ) {
        const d = 3 + (l > 1 ? 1 : 0);
        for (let p = 0; p < d; p++)
          i(u[1 + (p & 1)], bend(e, o, e.range(0.45, 1.05)), a * 0.62, c * 0.72, l - 1, f);
      } else {
        const d = t ? 13 : 4;
        for (let p = 0; p < d; p++) {
          const v = bend(e, o, e() * 1.9),
            m = add(u[1 + (p & 1)], v, a * 0.5),
            g = t ? 0.0085 : 0.02,
            y = e.range(0.026, 0.045);
          n.tube([m, add(m, v, y)], [g * 0.7, g], 3, () => [1, 0.7, e()]);
        }
      }
    };
  for (let s = 0; s < 4; s++) {
    const o = s * 1.7 + e();
    i([0, -0.04, 0], unit([Math.cos(o) * 0.5, 1, Math.sin(o) * 0.5]), 0.042, 0.24, t ? 2 : 1, 0);
  }
  return n.geo();
}
function lettuceCoral(r, t) {
  const e = createRng(r),
    n = new MeshBuilder();
  for (let i = 0; i < 5; i++) {
    const s = i * 2.1 + e(),
      o = 0.05 * i,
      a = 0.62 - 0.07 * i,
      c = e.range(2.2, 3.4),
      l = e() * 9;
    for (const h of [1, -1])
      n.nappe(
        t ? 6 : 3,
        t ? 26 : 10,
        (u, f) => {
          const d = h > 0 ? f : 1 - f,
            p = s + d * c,
            v = 0.05 + a * u * (0.8 + 0.2 * Math.sin(d * Math.PI)),
            m =
              o +
              0.4 * u ** 1.5 * (0.75 + 0.1 * i) +
              0.055 * u * u * Math.sin(p * 6 + l) +
              0.02 * u * Math.sin(p * 15 + l);
          return [Math.cos(p) * v, m - (h < 0 ? 0.01 : 0), Math.sin(p) * v];
        },
        (u) => [u, 0, h > 0 ? 0.35 : 0.8],
      );
  }
  return n.geo();
}
function anemone(r, t, e = 90, { rayon: n = 0.24, long: i = 0.23, gros: s = 0.0105 } = {}) {
  const o = createRng(r),
    a = new MeshBuilder(),
    c = t > 1 ? 11 : t ? 6 : 3,
    l = t > 1 ? 9 : t ? 6 : 3,
    h = Array.from({ length: c + 1 }, (u, f) => 1 - (1 - f / c) ** 1.55);
  a.nappe(
    t ? 9 : 4,
    t ? 28 : 10,
    (u, f) => {
      const d = f * TAU,
        p =
          n *
          (0.02 + 0.98 * Math.sin((Math.min(1, u * 1.35) * Math.PI) / 2)) *
          (1 + 0.05 * Math.sin(d * 5) * u) *
          (u > 0.72 ? 1 - 0.55 * (u - 0.72) : 1);
      return [
        Math.cos(d) * p,
        0.07 + 0.03 * Math.cos(u * 3) - (u > 0.72 ? (u - 0.72) * 0.9 : 0),
        Math.sin(d) * p,
      ];
    },
    (u) => [0, 0, u > 0.72 ? 0.95 : 0.1],
  );
  for (let u = 0; u < e; u++) {
    const f = u * 2.39996 + o() * 0.3,
      d = Math.sqrt((u + 1.5) / e),
      p = n * (0.18 + 0.8 * d),
      v = i * o.range(0.72, 1.12) * (0.8 + 0.3 * d),
      m = o(),
      g = [],
      y = 0.1 + 1.05 * d * d;
    let x = [Math.cos(f) * p, 0.085, Math.sin(f) * p],
      _ = y * 0.55;
    const w = (o() - 0.5) * 1.4;
    for (let b = 0; b <= c; b++) {
      g.push(x);
      const T = h[Math.min(c, b + 1)] - h[b] || 0;
      _ += y * 0.62 * T + (o() - 0.5) * 0.9 * T;
      const C = f + w * h[b];
      x = add(x, [Math.cos(C) * Math.sin(_), Math.cos(_), Math.sin(C) * Math.sin(_)], v * T);
    }
    a.tube(
      g,
      g.map((b, T) => {
        const C = h[T],
          M = s * (1.12 - 0.42 * C + 0.72 * Math.exp(-(((C - 0.86) / 0.12) ** 2))),
          S = 1 - C,
          I = (2.1 * s) / v;
        return S < I ? Math.max(0.12, Math.sqrt(1 - (1 - S / I) ** 2)) * M : M;
      }),
      l,
      (b) => {
        const T = h[Math.round(b * c)];
        return [T, T * T, m];
      },
    );
  }
  return a.geo();
}
function seaGrass(r, t) {
  const e = createRng(r),
    n = new MeshBuilder(),
    i = t ? 20 : 9;
  for (let s = 0; s < i; s++) {
    const o = e() * TAU,
      a = Math.sqrt(e()) * 0.2,
      c = e.range(0.22, 0.46),
      l = 0.0085 * (t ? 1 : 1.9),
      h = e() * TAU,
      u = e.range(0.04, 0.35),
      f = e();
    n.nappe(
      t ? 5 : 2,
      1,
      (d, p) => {
        const v = (p - 0.5) * 2 * l * (1 - d ** 4 * 0.8),
          m = a + Math.sin(u) * d * d * c;
        return [
          Math.cos(o) * m + Math.cos(h) * v,
          d * c * Math.cos(u * d) - 0.02,
          Math.sin(o) * m + Math.sin(h) * v,
        ];
      },
      (d) => [d, d * d * 1.2, f],
    );
  }
  return n.geo();
}
function starfish(r, t) {
  const e = new MeshBuilder(),
    n = createRng(r),
    i = n() * 9,
    s = (o) => 0.1 + 0.4 * (Math.cos(o * 2.5 + i) ** 2) ** 1.7;
  return (
    e.nappe(
      t ? 7 : 3,
      t ? 50 : 20,
      (o, a) => {
        const c = a * TAU,
          l = s(c) * o,
          h = 0.085 * (1 - o * o) * (0.55 + (0.45 * (s(c) - 0.1)) / 0.4) + 0.012;
        return [Math.cos(c) * l, h * (1 - o ** 6) - 0.004, Math.sin(c) * l];
      },
      (o) => [o, 0, 0.5],
    ),
    e.geo()
  );
}
function urchin(r, t) {
  const e = new MeshBuilder(),
    n = t ? 150 : 46;
  e.nappe(
    t ? 8 : 4,
    t ? 14 : 7,
    (i, s) => {
      const o = i * Math.PI * 0.8,
        a = s * TAU;
      return [Math.sin(o) * Math.cos(a) * 0.2, 0.17 + Math.cos(o) * 0.16, Math.sin(o) * Math.sin(a) * 0.2];
    },
    () => [0, 0, 0.5],
  );
  for (let i = 0; i < n; i++) {
    const s = Math.acos(1 - (1.55 * (i + 0.5)) / n),
      o = i * 2.39996,
      a = [Math.sin(s) * Math.cos(o), Math.cos(s), Math.sin(s) * Math.sin(o)],
      c = [a[0] * 0.18, 0.17 + a[1] * 0.15, a[2] * 0.18];
    e.tube([c, add(c, a, 0.42)], [0.01, 0.002], 3, (l) => [l, 0, 0.3], { bout: !1 });
  }
  return e.geo();
}
function pebble(r, t) {
  const e = createRng(r),
    n = new MeshBuilder(),
    i = [e() * 9, e() * 9, e() * 9];
  return (
    n.nappe(
      t ? 9 : 4,
      t ? 14 : 7,
      (s, o) => {
        const a = s * Math.PI,
          c = o * TAU,
          l = 0.4 * (1 + 0.22 * Math.sin(c * 2 + i[0]) + 0.16 * Math.sin(a * 3 + c + i[1]));
        return [
          Math.sin(a) * Math.cos(c) * l * 1.2,
          Math.cos(a) * l * 0.7 + 0.08,
          Math.sin(a) * Math.sin(c) * l,
        ];
      },
      () => [0.5, 0, 0.5],
    ),
    n.geo()
  );
}
const CORAL_VERTEX = `
  if(iPos.w<=0.)KILL
  vec3 q=iPos.xyz+qrot(iRot,position*iPos.w);N=qrot(iRot,normal);float so=aC.y*iPos.w*SOUPLE;
  vec3 e=q-uHeros.xyz;float le=length(e);vec3 pousse=e/max(le,1e-3)*smoothstep(.20,.03,le)*.075*min(aC.y*2.,1.);
  vec3 e0=q-uHerosP.xyz;float l0=length(e0);vec3 pousse0=e0/max(l0,1e-3)*smoothstep(.20,.03,l0)*.075*min(aC.y*2.,1.);
  vec3 dec=position*1.7+iC.w*6.;
  P=q+houle(q*1.4+dec*.35,uTime+aC.z*DEPHASE)*so+pousse;Pp=q+houle(q*1.4+dec*.35,uTimeP+aC.z*DEPHASE)*so+pousse0;
  #ifdef PENCHE
  P.y-=length(P-q)*.35*aC.y;Pp.y-=length(Pp-q)*.35*aC.y;
  #endif
  vC0=aC;vI=iC;vL=position;`,
  CORAL_DECL = `in vec4 aC,iPos,iRot,iC;out vec4 vC0,vI;out vec3 vL;
`,
  CORAL_FDECL = `in vec4 vC0,vI;in vec3 vL;
`,
  coralFragment = (r) => `
  #ifndef OMBRE
  if(cacheHeros())discard;
  vec3 n=normalize(vN);
  #ifdef FEUILLE
  if(dot(n,uCam-vP)<0.)n=-n;
  #endif
  float D=length(uCam-vP);float pres=smoothstep(5.,1.2,D);
  float t=vC0.x,q=vC0.z;vec3 c=vI.rgb;float ro=.7,ao=1.,tr=0.,em=0.,h=0.;int id=0;
  ${r}
  if(h!=0.)n=bosse(n,h*pres,1.);
  put(c,n,ro,ao,tr,id,em);
  #endif`,
  GRAIN = 'float k=vn3(vP*vec3(150.));h=(k-.5)*.0024;c*=.80+.35*k;',
  KINDS = {
    ramure: {
      f: branchCoral,
      n: 3,
      frag: `c=mix(c*vec3(.55,.50,.46),c,smoothstep(0.,.45,t));c=mix(c,vec3(.93,.90,.95),smoothstep(.80,1.,t)*.75);${GRAIN}ao=mix(.45,1.,smoothstep(0.,.5,t));em=uNuit*.35*smoothstep(.6,1.,t);`,
    },
    table: {
      f: tableCoral,
      n: 2,
      frag: `c=mix(c*.42,c,smoothstep(.12,.45,t));c=mix(c,c*1.3+vec3(.10,.09,.10),smoothstep(.70,1.,t));${GRAIN}ao=mix(.55,1.,smoothstep(.1,.5,t));em=uNuit*.20*smoothstep(.7,1.,t);`,
    },
    cerveau: {
      f: brainCoral,
      n: 2,
      frag: 'vec3 w=vL*31.+3.4*vec3(vn3(vL*7.+vI.w*9.),vn3(vL*7.+31.),vn3(vL*7.+57.));float m=sin(w.x+2.6*sin(w.y*.7+w.z*.4))*cos(w.z+2.2*sin(w.x*.6-w.y*.5));float g=smoothstep(-.42,.10,m);h=g*.006;c=mix(c*vec3(.30,.42,.30),c*1.10,g);ao=mix(.55,1.,g)*mix(.45,1.,smoothstep(.35,.62,t));em=uNuit*.65*(1.-g);',
    },
    gorgone: {
      f: seaFan,
      n: 2,
      souple: 0.34,
      dephase: 0,
      frag: 'float k=vn3(vP*210.);c*=.72+.5*k;c=mix(c,c*1.25+.05,step(.62,k)*pres*.7);ro=.75;tr=.25;id=1;ao=mix(.6,1.,smoothstep(0.,.3,t));',
    },
    eponge: {
      f: sponge,
      n: 2,
      frag: 'float k=fbm(vec2(vC0.w*22.,vL.y*34.),3);h=(k-.5)*.014;c*=.70+.55*k;c=mix(c*.10,c,smoothstep(.12,.40,t));ro=.8;id=2;ao=mix(.35,1.,smoothstep(.05,.4,t));',
    },
    doigts: {
      f: fingerCoral,
      n: 2,
      souple: 0.42,
      dephase: 1.2,
      frag: 'float k=vn3(vP*190.);h=(k-.5)*.0014;c=mix(c*.62,c*1.12,t);c=mix(c,c*1.4+.06,step(.66,k)*pres*.6);id=2;ro=.62;ao=mix(.42,1.,smoothstep(0.,.7,t));',
    },
    plume: {
      f: plumeCoral,
      n: 2,
      souple: 0.36,
      dephase: 0.6,
      frag: 'c=mix(vec3(.86,.72,.68),c,smoothstep(.35,.95,t));c*=.8+.4*q;id=2;ro=.6;tr=.2;ao=mix(.6,1.,smoothstep(.1,.8,t));em=uNuit*.12*t;',
    },
    laitue: {
      f: lettuceCoral,
      n: 2,
      frag: 'c=mix(c*.55,c,smoothstep(.1,.7,t));c=mix(c,c*1.2+vec3(.18,.16,.14),smoothstep(.90,.99,t));if(q>.6)c*=.72;float k=vn3(vP*vec3(95.));h=(k-.5)*.004+sin(t*46.)*.0009;c*=.86+.26*k;ao=mix(.40,1.,smoothstep(0.,.6,t));em=uNuit*.30*smoothstep(.85,1.,t);',
    },
    anemone: {
      f: (r, t) => anemone(r, t, t ? 95 : 40),
      n: 2,
      souple: 0.075,
      dephase: 2.2,
      frag: 'c=mix(c*vec3(.55,.62,.50),c,smoothstep(0.,.6,t));vec3 b=mix(vec3(.78,.34,.62),vec3(.96,.90,.70),step(.5,vI.w));c=mix(c,b,smoothstep(.80,.92,t));if(t<=0.)c=q>.5?mix(vec3(.50,.16,.20),vec3(.62,.30,.26),vn(vL.xz*40.))*.8:vI.rgb*.7;id=2;ro=.42;tr=.30*smoothstep(0.,.3,t);ao=mix(.30,1.,smoothstep(0.,.75,t));em=uNuit*(.10+.9*smoothstep(.75,.95,t))*.8;',
    },
    herbe: {
      f: seaGrass,
      n: 2,
      feuille: !0,
      souple: 0.45,
      dephase: 0.9,
      frag: 'c=mix(c*.35,c,t);c*=.75+.5*q;c=mix(c,vec3(.33,.27,.13),smoothstep(.82,1.,t)*.5);id=1;tr=.6;ro=.55;ao=mix(.35,1.,smoothstep(0.,.5,t));',
    },
    etoile: {
      f: starfish,
      n: 1,
      frag: 'float k=vn(vL.xz*46.);float d=smoothstep(.62,.80,vn(vL.xz*30.+7.));c=mix(c,c*.35,d*.8);h=(k*.5+d)*.004;ro=.7;id=2;',
    },
    oursin: { f: urchin, n: 1, frag: 'c=mix(vec3(.012,.008,.016),vec3(.10,.05,.13),t);ro=.35;ao=mix(.4,1.,t);' },
    galet: {
      f: pebble,
      n: 3,
      frag: 'float k=fbm(vL.xz*7.+vL.y*5.+vI.w*20.,4);c*=.55+.9*k;c=mix(c,vec3(.52,.22,.36),smoothstep(.55,.68,vn3(vL*4.+vI.w*30.))*.7);h=(k-.5)*.03;ro=.85;ao=smoothstep(-.18,.10,vL.y)*.7+.3;',
    },
  },
  materials = {},
  coralMaterial = (r) =>
    (materials[r] ||= surface(CORAL_VERTEX, coralFragment(KINDS[r].frag), {
      decl: CORAL_DECL,
      fdecl: CORAL_FDECL,
      defines: {
        SOUPLE: (KINDS[r].souple || 0).toFixed(3),
        DEPHASE: (KINDS[r].dephase || 0).toFixed(2),
        ...(KINDS[r].feuille ? { FEUILLE: 1 } : {}),
        ...(KINDS[r].souple ? { PENCHE: 1 } : {}),
      },
    }));
class CoralBed {
  constructor(t, e, n, { geos: i = null, pres: s = 6.5, loin: o = 30 } = {}) {
    const a = KINDS[t];
    ((this.nom = t),
      (this.pres = s),
      (this.loin = o),
      (this.L = []),
      (this.lots = (i || [a.f(e * 97 + 11, 1), a.f(e * 97 + 11, 0)]).map((c, l) => {
        c.instanceCount = 0;
        const h = ['iPos', 'iRot', 'iC'].map((u) => {
          const f = new InstancedBufferAttribute(new Float32Array(n * 4), 4);
          return (f.setUsage(DynamicDrawUsage), c.setAttribute(u, f), f);
        });
        return (
          (c.boundingSphere = new Sphere(new Vector3(), 1e4)),
          { g: c, A: h, o: place(c, coralMaterial(t), { cull: !1, ombres: l ? 6 : 3 }) }
        );
      })),
      (this.max = n));
  }
  planter(t, e, n, i, s) {
    this.L.length < this.max &&
      this.L.push({ p: t, t: n, d: [t.x, t.y, t.z, n, e.x, e.y, e.z, e.w, i[0], i[1], i[2], s], r: n * 1.1 });
  }
  trier(t, e, n) {
    const i = [0, 0],
      [s, o] = this.lots;
    for (let a = 0; a < this.L.length; a++) {
      const c = this.L[a],
        l = c.p.x - t.x,
        h = c.p.y - t.y,
        u = c.p.z - t.z,
        f = Math.sqrt(l * l + h * h + u * u);
      if (
        f > this.loin * (0.55 + 0.45 * Math.min(1, c.t)) ||
        (f > 5 && (l * e.x + h * e.y + u * e.z + c.r) / f < n)
      )
        continue;
      const d = f < this.pres * (0.5 + c.t) ? 0 : 1,
        p = d ? o : s,
        v = i[d]++ * 4;
      for (let m = 0; m < 4; m++)
        ((p.A[0].array[v + m] = c.d[m]),
          (p.A[1].array[v + m] = c.d[4 + m]),
          (p.A[2].array[v + m] = c.d[8 + m]));
    }
    return (
      this.lots.forEach((a, c) => {
        if (((a.g.instanceCount = i[c]), (a.o.visible = i[c] > 0), i[c]))
          for (const l of a.A) (l.clearUpdateRanges(), l.addUpdateRange(0, i[c] * 4), (l.needsUpdate = !0));
      }),
      i
    );
  }
}

export { branchCoral, tableCoral, brainCoral, seaFan, sponge, fingerCoral, plumeCoral, lettuceCoral, anemone, seaGrass, starfish, urchin, pebble, CORAL_VERTEX, CORAL_DECL, CORAL_FDECL, coralFragment, GRAIN, KINDS, materials, coralMaterial, CoralBed };
