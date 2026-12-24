import {
  ad as G,
  V as X,
  aI as q,
  aF as Y,
  a as N,
  D as j,
  c as I,
  ax as W,
  B as O,
} from './three.module-DmVVhVvg.js';
import { r as R } from './toon-mYFpz2Z5.js';
import { M as Z } from './map-BTntZ7Ml.js';
import { a as U } from './passWeather-B1jDYkiz.js';
import { l as H, c as J } from './field-PjvKIDgU.js';
import { a as K, e as Q, f as _ } from './firelight-BSdzo6cN.js';
import { w as $ } from './maple-B_QncDZ7.js';
import './changbaiLook-BCefswYW.js';
import './cinderAssets-BjOfoaHH.js';
const ee = `
uniform sampler2D passExposure;
uniform float passSpan;
uniform vec2 passCourt, passBearing[3];
uniform vec3 passLane;
`,
  oe = `
vec2 p = fPos.xz;
vec4 mask = texture2D(passExposure, p / passSpan + .5);
float heat = mask.g * (.95 + .05 * sin(6.4*fTime + dot(p,vec2(.86,.42))));
vec3 ember = heat * vec3(1.,.30,.064);
vec3 warm = vec3(0.);
float wet = .0, slope = .0;
vec3 old = diffuseColor.rgb;
`,
  te = `
  vec2 q = mat2(.96,-.28,.28,.96) * p;
  vec3 grit = texture2D(fFrost, q / 7.4).rgb;
  float drift = texture2D(fScree, p / 33.).g;
  float snow = texture2D(fScree, (q + drift*.28) / 11.3).g;
  float road = smoothstep(.18, .76, mask.r + (.38-snow)*.6 + (.31-drift)*.46);
  float wear = smoothstep(.038,.52,old.g);
  vec3 rime = vec3(.78,.87,.95) * (.069+.69*snow) * (.55+drift) * (.52+.53*wear);
  // The old atlas is a stain in the stone. Let inset signals, seams,
  // and the wheel ruts interrupt the texture even at close range.
  vec3 cobble = grit * vec3(.91,.94,.98) * (.61 + .63*drift + .58*wear);
  vec3 surface = mix(rime, cobble, road);
  float pigment = max(old.r-old.b,old.g-old.r);
  float paint = smoothstep(.035,.15,pigment);
  surface = mix(surface, old, .12 + .47*paint + .16*road);
  // Deep jade under the blue ice. Small bubbles, cracks and snow on the
  // two banks come from the pass painter, which follows the actual stream.
  float ice = 1. - smoothstep(.1,.83,mask.a + .3*(snow-.45));
  vec3 frozen = vec3(.012,.055,.066) + old*vec3(.43,.62,.65)*(.48+.76*snow);
  surface = mix(surface, frozen, ice);
  diffuseColor.rgb = surface * (1. - mask.b * .73);
  warm = ember * (.037 + .63*surface + ice*.14*snow);
  wet = (.24 + road*.86 + 1.34*ice) * (1.-.68*mask.b);
  slope = mix(.085, .028, ice);
`,
  se = `
  vec2 q = p - passCourt;
  float r = length(q);
  float gold = smoothstep(.021,.19,old.r-old.b);
  // Two amber eye sockets and three warning sectors. Orient each sector
  // with the last bend of the incoming lane, including the southern fork.
  vec2 offset = vec2(abs(q.x)-1.37,q.y+1.76);
  float eye = length(offset * vec2(.83,1.32));
  vec2 dir = q/max(.01,r);
  vec3 rays = vec3(dot(dir,passBearing[0]),dot(dir,passBearing[1]),dot(dir,passBearing[2]));
  vec3 beacons = smoothstep(vec3(.955),vec3(.998),rays)*passLane;
  float wave = max(beacons.x,max(beacons.y,beacons.z));
  float pulse = .9+.1*sin(fTime*3.7);
  diffuseColor.rgb = old * (.87 + .34*gold);
  warm = vec3(1.,.31,.05) * pulse * ((.36+1.22*wave*smoothstep(4.8,6.7,r))*gold*old.r
      + 2.2 * exp(-eye*11.) + wave * smoothstep(5.3,6.4,r)*(.087+gold*.72));
  wet = .5 + 1.15*gold;
  slope = .058;
`,
  ae = `
  vec2 grainUV = vec2(p.x-p.y+.12*fPos.y, fPos.y*1.64+.86*(p.x+p.y));
  float grit = texture2D(fFrost,grainUV/6.8).g;
  float snow = texture2D(fScree,grainUV/7.1).g;
  float lightness = fLuma(old);
  float metal = smoothstep(.042,.25,old.r-old.b) * smoothstep(.08,.28,old.g);
  vec3 worn = mix(vec3(lightness),old,.69) * (.34 + .74*snow + 1.31*grit);
  float up = (normal * mat3(viewMatrix)).y;
  float crust = smoothstep(.71,.98,up)*smoothstep(.46,.72,snow)*smoothstep(.15,.78,fPos.y);
  worn += vec3(.14,.17,.21)*crust + metal*vec3(.19,.084,.021)*(.47+grit);
  worn *= 1. - mask.b*.45*(1.-smoothstep(.0,1.47,fPos.y));
  diffuseColor.rgb = worn;
  warm = ember * (.012+.51*worn) * (1.-smoothstep(1.1,7.,fPos.y))
       + vec3(.14,.063,.021) * metal * old;
  wet = .18+.81*metal+crust*.26;
  slope = .047;
`,
  re = `
  if (fDetail > .5) {
    normal = fRelief(normal,-vViewPosition,sqrt(max(.0001,fLuma(diffuseColor.rgb))),slope);
    vec3 h = normalize(normalize(vViewPosition)+mat3(viewMatrix)*normalize(vec3(-.48,1.,-.77)));
    float glint = pow(max(.0,dot(normal,h)),48.);
    warm += glint*wet*(vec3(.044,.073,.105)+ember*.168);
  }
`;
async function he() {
  const g = '../../truongbach/cinder/',
    x = await H('lamdu', [
      'bastion',
      'tiger',
      'pennon.png',
      'frost',
      g + 'scree',
      g + 'fir.png',
      g + 'maple.png',
    ]);
  return x && ((b) => ne(b, x));
}
function ne(g, x) {
  const b = Z.lamdu,
    S = new G(...b.LANES[0].pts.at(-1)),
    V = b.LANES.map((e) => new G(...e.pts.at(-2)).sub(S).normalize()),
    v = J(g, x),
    { tiger: L, pennon: P, maple: B, fir: C, bastion: T } = v.textures,
    m = { value: new X() },
    w = {
      passLane: m,
      passBearing: { value: V },
      passCourt: { value: S },
      passSpan: { value: 0 },
      passExposure: { value: null },
    },
    k = new q({ map: L, emissiveMap: L, emissive: 12886409 });
  let y;
  const z = new WeakSet();
  function E(e) {
    const s = e.material;
    if (!(s != null && s.isMeshToonMaterial) || s.transparent || z.has(s)) return;
    const n = e.name === 'ground',
      u = e.name === 'pass-compass';
    u && (s.map = T);
    const t = n ? 'snow' : u ? 'tiger' : 'stone',
      o = oe + (n ? te : u ? se : ae) + re;
    ((e.material = v.apply(n || u ? s : v.clone(s), 'pass-' + t, {
      common: ee,
      surface: o,
      light: 'outgoingLight += warm;',
      uniforms: w,
    })),
      z.add(e.material));
  }
  return {
    banner() {
      return new q({ map: P, side: j, alphaTest: 0.4, emissive: 11172192, emissiveMap: P });
    },
    door(e, s, n) {
      const u = new Y(s, 16),
        { uv: t, position: o } = u.attributes;
      for (let a = 0; a < o.count; a++) t.setXY(a, o.getX(a) / 5 + 0.5, o.getY(a) / 6);
      u.translate(-n, 0, 0.135);
      const f = new N(u, k);
      return ((f.name = 'pass-guardian'), e.add(f), f);
    },
    trees(e, s, n) {
      const u = (a) => U(new q({ vertexColors: !0, map: a, alphaTest: 0.34, side: j }), e, s),
        t = u(C),
        o = u(B),
        f = U(new q({ vertexColors: !0 }), e, s);
      return (a, r, i) => {
        const c = { cast: r !== 'low', receive: r !== 'low' };
        if (a === 'pine') return t((p) => n(_(r), p, i, c));
        const { wood: l, crown: d } = $(r, a),
          h = f((p) => n(l, p, i, c));
        return (d && h.add(o((p) => n(d, p, i, c))), h);
      };
    },
    dress(e) {
      const s = ie(e);
      ((y = K(g, { fires: e.fires }, { cbTime: v.uniforms.fTime, cbLane: m }, s)),
        (w.passSpan.value = e.span),
        (w.passExposure.value = Q(e, b, S.toArray(), e.ice)),
        g.userData.fieldTextures.push(w.passExposure.value));
    },
    setLane(e, s, n) {
      e >= 0 && e < 3 && m.value.setComponent(e, s ? (n ? 1 : 0.62) : 0);
    },
    setDetail(e) {
      (v.setDetail(e), y.setDetail(e), g.traverse(E));
    },
    update(e, s) {
      (v.update(e), s && y.focus.copy(s));
    },
  };
}
function ie({
  B: g,
  M: x,
  smallFire: b,
  lamp: S,
  lamps: V,
  shadowBlobs: v,
  bridges: L,
  roads: P,
  roadDist: B,
  ice: C,
}) {
  const T = [],
    m = R(16431),
    w = 12749650,
    k = 3747630,
    y = 5855843,
    z = new I(1, 1, 1, 10),
    E = new I(1, 0.53, 1, 10),
    e = new W(1, 0),
    s = new O(1, 1, 1),
    n = (t, o, f, a, r, i = !1) =>
      g.add(t, x.vc, { pos: o, scale: f, color: a, rot: r, cast: !i, outline: !1, min: i ? 'mid' : void 0 });
  function u(t, o, f, a) {
    for (const [r, i, c, l] of [
      [0.62, 0.34, 0.19, y],
      [0.74, 0.36, 0.09, w],
      [0.96, 0.21, 0.39, k],
      [1.15, 0.28, 0.07, w],
      [1.43, 0.45, 0.076, w],
      [1.51, 0.38, 0.09, 9582617],
    ])
      n(z, [t, r, o], [i, c, i], l);
    n(E, [t, 1.3, o], [0.43, 0.29, 0.43], k);
    for (let r = 0; r < 10; r++) {
      const i = (r * Math.PI) / 5,
        c = Math.sin(i),
        l = Math.cos(i);
      (n(s, [t + 0.4 * c, 1.53, o + 0.4 * l], [0.054, 0.48, 0.05], r % 2 ? w : k, [0.22, i, 0, 'YXZ'], !0),
        n(e, [t + 0.42 * c, 1.77, o + 0.42 * l], 0.049, w, null, !0),
        n(
          e,
          [t + 0.26 * c, 1.58 + m() * 0.04, o + 0.26 * l],
          [0.14, 0.09, 0.11],
          r % 3 ? 2694940 : 12665612,
          null,
          !0,
        ));
    }
    (b(t, 1.53, o, a, null, null, m),
      S(t, 1.91, o, 4.12, 0.94),
      T.push({ x: t, y: 1.72, z: o, lane: f, size: a }),
      v.push([t, o, 0.54, 1.8]));
  }
  for (const [t, o] of L.entries()) {
    const { x: f, z: a, dx: r, dz: i } = o,
      c = (l, d) => [f + l * r - d * i, a + l * i + d * r];
    for (const l of [-1, 1]) {
      const d = c(4.65 * l, 3.45 * l),
        h = V.some((p) => Math.hypot(p.x - d[0], p.z - d[1]) < 0.94);
      u(...(h ? c(4.65 * l, -3.45 * l) : d), t, 0.76);
      for (let p = 0; p < 14; p++) {
        const [M, D] = c(((p - 6.5) * 8.6) / 14, 2.67 * l);
        n(e, [M, 0.209, D], [0.08, 0.034, 0.08], w, null, !0);
      }
    }
  }
  for (const t of P)
    for (let o = 1; o < t.length; o++) {
      const [f, a] = t[o - 1],
        [r, i] = t[o],
        c = Math.hypot(r - f, i - a),
        l = (r - f) / c,
        d = (i - a) / c;
      for (let h = m() * 2; h < c; h += 1.4 + m() * 2.3) {
        const p = (m() < 0.5 ? 1 : -1) * (2.45 + m() * 1.32),
          M = f + h * l - p * d,
          D = a + h * d + p * l;
        if (!(B(M, D) < 2.33 || Math.hypot(M, D + 6) < 8 || C.distance(M, D) < C.width + 0.6))
          for (let F = 0; F < 9; F++) {
            const A = 0.032 + 0.26 * m() ** 3;
            n(
              e,
              [M + m() - 0.5, 0.013, D + m() - 0.5],
              [A, 0.36 * A, 0.68 * A],
              [y, 6382963, 3750984, 10795467, 13292771][F % 5],
              [0.11, m() * 6, 0.12],
              !0,
            );
          }
      }
    }
  return T;
}
export { he as loadPass };
