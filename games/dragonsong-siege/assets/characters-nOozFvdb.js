const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      'assets/character-5IPxjzhK.js',
      'assets/three.module-DmVVhVvg.js',
      'assets/tianwangLight-6u5IUMdW.js',
      'assets/GLTFLoader-JrAF1BaN.js',
      'assets/BufferGeometryUtils-Da9MWot5.js',
      'assets/SkeletonUtils-C4QwAFir.js',
    ]),
) => i.map((i) => d[i]);
import { f as df, b as Zt, d as Cs, c as hf, e as k0, p as mf, g as vf } from './surface-CT07vKRX.js';
import {
  G as mt,
  aX as d1,
  aW as h1,
  V as B,
  aJ as gf,
  aL as M0,
  S as z0,
  aq as yf,
  Q as xe,
  au as ie,
  ae as xt,
  q as Me,
  a as Te,
  P as Vt,
  t as Er,
  b as et,
  k as ye,
  l as re,
  aB as wf,
  b0 as xf,
  D as Ie,
  a6 as S0,
  g as qo,
  j as vt,
  b1 as Br,
  b2 as bf,
  b3 as P0,
  m as On,
  f as Rt,
  a2 as kf,
  a3 as Mf,
  v as m1,
  I as Wa,
  b4 as Qr,
  am as A0,
  aw as Yr,
  c as zs,
  X as Is,
  ad as qn,
  e as Ln,
  as as Wn,
  A as Xr,
  aa as ti,
  h as oi,
  ap as $0,
  b5 as zf,
  ao as Sf,
  p as Pf,
  at as Af,
  T as yr,
  aA as $f,
  a5 as Ff,
  aH as jf,
} from './three.module-DmVVhVvg.js';
import { g as Kr, K as Se, H as v1 } from './chibi-yW9gdNv3.js';
import { _ as ca } from './preload-helper-ckwbz45p.js';
import { w as ai } from './tianwangLight-6u5IUMdW.js';
import { m as qf } from './lifePose-DygOEbmG.js';
import { f as Lf, c as ni } from './cinderAssets-BjOfoaHH.js';
import { N as me } from './fx-SsD-wn0D.js';
import {
  p as Tf,
  j as Rf,
  b as F0,
  g as Gr,
  a as Zr,
  d as Vf,
  f as Cf,
  e as j0,
  c as q0,
  k as If,
} from './warmFigures-DwpDVYYS.js';
import { x as Jr, d as Uf } from './map-BTntZ7Ml.js';
import { m as e1 } from './BufferGeometryUtils-Da9MWot5.js';
import {
  s as Pe,
  a as Us,
  c as ge,
  g as Qe,
  b as Ss,
  i as ia,
  h as Jt,
  f as g1,
  e as _f,
  j as wr,
  d as Nf,
} from './carve-CQ-KlVJI.js';
import { f as L0 } from './bossmoves-_akpE3BO.js';
import { clone as Of } from './SkeletonUtils-C4QwAFir.js';
import './changbaiLook-BCefswYW.js';
import './crowd-CNJqra3Q.js';
import './toon-mYFpz2Z5.js';
const xr = Math.PI * 2,
  y1 = 0.385,
  pi = new Map(),
  t1 = new Map();
let Wf;
var v0;
const Hf = new URLSearchParams((v0 = globalThis.location) == null ? void 0 : v0.search),
  T0 = !['classic', 'mesh'].includes(Hf.get('shaolin')),
  R0 = (e) => new URL('truongbach/cinder/shaolin/' + e, document.baseURI).href;
async function br(e, t = !1) {
  const o = new Image();
  ((o.src = R0(e)), await o.decode());
  const c = new M0(o);
  return ((c.colorSpace = z0), t || ((c.generateMipmaps = !1), (c.minFilter = yf)), (c.needsUpdate = !0), c);
}
function V0(e) {
  return (
    pi.has(e) ||
      pi.set(
        e,
        (async () => {
          const [t, o, c] = await Promise.all([
            fetch(R0(e + '.json')).then((s) => s.json()),
            br(e + '.webp'),
            (Wf ??= br('court.png', !0)),
          ]);
          if (t.build !== e || t.width !== o.image.width || t.height !== o.image.height)
            throw Error('Mismatched sprite atlas ' + e);
          return (t1.set(e, { data: t, map: o, portrait: c }), !0);
        })().catch((t) => (console.warn('Keeping the 3D Shaolin fallback.', t), !1)),
      ),
    pi.get(e)
  );
}
function Df(e) {
  if (T0 && (e == null ? void 0 : e.family) === 'thieulam' && !t1.has(e.build)) return V0(e.build);
}
function Ef(e, t, o) {
  if (!T0) return null;
  const c = t1.get(e.build);
  return c
    ? Qf(e, c, t)
    : (o &&
        V0(e.build).then((s) => {
          s && o();
        }),
      null);
}
const ua = new Map();
let ui = 0;
function Bf(e, t) {
  const o = e.build + '-' + t,
    c = ua.get(o);
  if (c) return (ua.delete(o), ua.set(o, c), c.map);
  const s = { map: null };
  return (
    ua.set(o, s),
    br(o + '.webp')
      .then((a) => {
        const { width: i, height: n } = e.large[t];
        if (i !== a.image.width || n !== a.image.height) throw Error('Invalid sheet ' + o);
        ((s.map = a), (ui += i * n));
        for (const [r, p] of ua) {
          if (ui <= 2 * 4096 * 4096) break;
          !p.map ||
            r === o ||
            ((ui -= p.map.image.width * p.map.image.height), p.map.dispose(), ua.delete(r));
        }
      })
      .catch((a) => console.warn('Using the regular Shaolin frames for ' + t, a)),
    null
  );
}
function w1(e, t, o) {
  const c = t.matrixWorld.elements;
  return ((Math.round(((e - Math.atan2(c[8], c[10])) * o) / xr) % o) + o) % o;
}
function di(e, t, o, c, s, a, i, n, r) {
  const { width: p, height: f } = t.image;
  (t.offset.set(o / p, 1 - (c + a) / f),
    t.repeat.set(s / p, a / f),
    (e.material.map = t),
    e.center.set(i / s, 1 - n / a),
    e.scale.set(s * r, a * r, 1),
    e.updateMatrixWorld());
}
function Qf(e, { data: t, map: o, portrait: c }, s) {
  const { angles: a, focus: i, ppm: n, indices: r, poses: p, frames: f, cycles: l } = t,
    d = Math.cos(t.elevation),
    h = Math.sin(t.elevation),
    m = new mt();
  ((m.name = 'cinder/hero/thieulam/' + e.build), (m.userData.directions = a));
  const u = o.clone(),
    v = c.clone(),
    g = new d1({ map: u, alphaTest: 0.13, transparent: !0, depthWrite: !0 }),
    y = new h1(g);
  ((y.name = 'shaolin/frames'), (y.position.y = i), (y.frustumCulled = !1), m.add(y));
  const b = e.build === 'quyen',
    w = e.detail || Kr();
  let k = 'idle',
    z = !1,
    x = !1,
    M = !1,
    P = null,
    S = 0,
    $ = 0.5,
    A = 0,
    F = 0,
    j = !1,
    q = 0,
    L = 0,
    I = 0,
    C = 0,
    U = 'idle',
    N = 0,
    R = 0,
    V = 0,
    O = !1;
  const T = () => {
    ((P = null), (S = I = 0));
  };
  function D() {
    const G = P || (z ? (x ? 'walk' : 'run') : 'idle'),
      H = r[G];
    let X;
    G === 'spin' ? (X = S / l.spin) : P ? (X = Math.min(1, S / $)) : (X = z ? q : A / l.idle);
    const J = l[G] ? Math.round((X % 1) * H.length) % H.length : Math.round(X * (H.length - 1));
    ((U = G),
      (N = J),
      (L = H[J]),
      (I = G === 'spin' ? xr * (X % 1) : 0),
      (C = z && !P ? ((q + (x ? 0.25 : 0.11)) % 1 < 0.5 ? -1 : 1) : 0));
  }
  let _;
  const E = new B();
  function Y(G, H, X) {
    var J;
    if (((_ = X), X.matrixWorld.elements[9] < y1))
      di(this, v, b ? 887 : 0, 0, 887, 887, b ? 389 : 506, 872 - i * 345, 1 / 345);
    else {
      const ee = w1(m.rotation.y + I, X, a),
        pe = X.isPerspectiveCamera
          ? -E.setFromMatrixPosition(this.matrixWorld).applyMatrix4(X.matrixWorldInverse).z
          : 1,
        Z = (G.domElement.height * X.projectionMatrix.elements[5]) / (2 * pe),
        oe = s !== !1 && w === 'high' && ((J = t.large) == null ? void 0 : J[U]) && Z > n * 1.07 && Bf(t, U);
      if (oe) {
        const be = t.large[U];
        di(this, oe, ...be.frames[be.seq[N] * a + ee], 1 / be.ppm);
      } else di(this, u, ...f[L * a + ee], 1 / n);
      const ce = X.matrixWorld.elements;
      this.center.y -= (i * (d - Math.hypot(ce[8], ce[10]))) / this.scale.y;
    }
  }
  y.onBeforeRender = Y;
  let K;
  if (s) {
    const G = s === 'gold';
    ((K = new d1({
      map: u,
      alphaTest: 0.39,
      depthFunc: gf,
      fog: !1,
      depthWrite: !G,
      colorWrite: G,
      alphaToCoverage: !G,
      opacity: 0.72,
    })),
      G &&
        (K.onBeforeCompile = (X) => {
          X.fragmentShader = X.fragmentShader.replace(
            '#include <alphatest_fragment>',
            `
        #include <alphatest_fragment>
        if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<.5)discard;
        diffuseColor.rgb=vec3(1.25,.9,.38);
      `,
          );
        }));
    const H = new h1(K);
    (H.position.copy(y.position),
      (H.frustumCulled = !1),
      (H.onBeforeRender = Y),
      (H.renderOrder = -2),
      (y.renderOrder = -1),
      m.add(H));
  }
  return {
    group: m,
    height: 2.5,
    radius: 0.5,
    passScale: e.passScale,
    detail: w,
    get stepSide() {
      return C;
    },
    get ghost() {
      return j;
    },
    setGhost(G) {
      ((j = !!G), (g.opacity = j ? 0.33 : 1), (g.depthWrite = !j));
    },
    setBase(G) {
      k = G === 'run' ? 'run' : 'idle';
    },
    setDead(G) {
      M !== !!G && ((M = !!G), T(), (z = !1), (O = !1), M && ((P = 'fall'), ($ = 0.62)), D());
    },
    flash(G = 0.1) {
      F = G;
    },
    play(G, H = 0.5, X) {
      M ||
        !Object.hasOwn(r, G) ||
        (G === 'castUp' && X === 4 ? (G = 'vow') : G === 'castUp' && X === 2 && (G = 'call'),
        (P = G),
        (S = 0),
        ($ = Math.max(0.05, H)),
        D());
    },
    cancelAction() {
      (T(), (z = !1), (O = !1), (k = 'idle'), (q = A = F = 0), g.color.setScalar(1), D());
    },
    update(G) {
      const { x: H, z: X } = m.position,
        J = O ? Math.hypot(H - R, X - V) : 0;
      ((R = H),
        (V = X),
        (O = !0),
        (A += G),
        P && ((S += G), !M && S >= $ && T()),
        (z = k === 'run' && !M && J > 1e-4 && J < 3.5),
        z && ((x = J < G * (x ? 4.85 : 4.32)), (q = (q + J / (x ? l.walk : l.run)) % 1)),
        (F = Math.max(0, F - G)),
        g.color.setScalar(F ? 2.4 : 1),
        D());
    },
    getAnchor(G, H) {
      const X = t.anchors.indexOf(G),
        J = (X < 0 ? t.anchors.indexOf('chest') : X) * 3;
      if ((H.fromArray(p[L], J).multiplyScalar(0.001), !_)) return m.localToWorld(H.applyAxisAngle(x1, I));
      const ee = _.matrixWorld.elements,
        pe = (xr * w1(m.rotation.y + I, _, a)) / a,
        Z = Math.atan2(ee[8], ee[10]) + pe - m.rotation.y,
        oe = H.z * Math.cos(pe) - H.x * Math.sin(pe),
        ce = H.y * (d - Math.hypot(ee[8], ee[10])) + oe * (ee[9] - h);
      return (
        m.localToWorld(H.applyAxisAngle(x1, Z)),
        ee[9] >= y1 && ((H.x += ce * ee[4]), (H.y += ce * ee[5]), (H.z += ce * ee[6])),
        H
      );
    },
    info() {
      return { detail: this.detail, triangles: 2, outlineTriangles: 0, bones: 0 };
    },
    dispose() {
      (u.dispose(), v.dispose(), g.dispose(), K == null || K.dispose(), m.removeFromParent());
    },
  };
}
const x1 = new B(0, 1, 0);
function C0(e, t, o) {
  const c = [];
  e.traverse((w) => {
    var S, $;
    if (!w.isBone) return;
    const k = t
        ? /^(Shoulder|Arm|Elbow|Hand)L$/.test(w.name)
        : /^(silk|tie|fringe|tail.*Fold)|Hem$/.test(w.name),
      z =
        o &&
        ((S = /^(?:Hand|roll|thumb|thumbTip|finger|tip|end)(L|R)\d?$/.exec(w.name)) == null ? void 0 : S[1]),
      x = z && ($ = o[z]) != null && $.length ? o[z] : null,
      P =
        x ||
        (!t && k) ||
        /^(Pelvis|Spine|Chest|Neck|Head|Shoulder|Arm|Elbow|Cape|Corner|Plume|Sash|apron|tail|beard|hair)/.test(
          w.name,
        )
          ? { p: w.position.clone(), q: w.quaternion.clone(), v: new B(), turn: new xe() }
          : null;
    c.push({
      bone: w,
      delayed: k,
      momentum: P,
      releases: x,
      p: w.position.clone(),
      q: w.quaternion.clone(),
      targetP: w.position.clone(),
      targetQ: w.quaternion.clone(),
    });
  });
  let s = 0,
    a = 0,
    i = 0,
    n = 0,
    r = !1,
    p = !1,
    f = 0;
  const l = t ? c.filter((w) => w.delayed) : [],
    d = new xe(),
    h = new xe(),
    m = new B(),
    u = new B(0.89, 0.02, -0.78),
    v = new B(),
    g = new B();
  function y(w) {
    (v.set(0, 1, 0), g.set(0, 1, 0));
    for (let k = l.length - 1; k >= 0; k--) (v.applyQuaternion(l[k].q), g.applyQuaternion(l[k].targetQ));
    (v
      .multiplyScalar((1 - w) ** 2)
      .addScaledVector(u, 2 * w * (1 - w))
      .addScaledVector(g, w * w)
      .normalize(),
      d.identity());
    for (const k of l) d.multiply(k.bone.quaternion);
    (v.applyQuaternion(d.invert()),
      h.setFromUnitVectors(m.set(0, 1, 0), v),
      l.at(-1).bone.quaternion.multiply(h));
  }
  function b() {
    for (const w of c)
      (w.momentum && (w.momentum.p.copy(w.bone.position), w.momentum.q.copy(w.bone.quaternion)),
        r && (w.bone.position.copy(w.targetP), w.bone.quaternion.copy(w.targetQ)));
    r = !1;
  }
  return {
    begin(w, k = w, z = !1, x, M) {
      ((p = t && z), (n = Math.max(w, k)));
      for (const P of c) {
        ((P.span = M ? M(P.bone.name) : P.delayed ? k : w),
          (n = Math.max(n, P.span)),
          P.p.copy(P.bone.position),
          P.q.copy(P.bone.quaternion));
        const S = P.momentum;
        if (!S) continue;
        const $ = Math.min(P.span, 0.16);
        if (f < 0.001 || f > 0.079 || !$ || (P.releases && !P.releases.includes(x))) {
          (S.v.setScalar(0), S.turn.identity());
          continue;
        }
        (S.v
          .subVectors(P.p, S.p)
          .multiplyScalar($ / f)
          .clampLength(0, 0.17),
          S.turn.copy(S.q).invert().multiply(P.q).normalize());
        const A = 2 * Math.acos(Math.min(1, Math.abs(S.turn.w))),
          F = Math.min($ / f, (P.releases ? 0.34 : 0.69) / Math.max(1e-6, A));
        S.turn.copy(h.identity().slerp(S.turn, F)).normalize();
      }
      ((s = 0), (a = w), (i = k));
    },
    reset() {
      (b(), (s = i = a = f = n = 0));
    },
    restore: b,
    apply(w) {
      if (((f = w), (s += w), s >= n)) return 1;
      const k = ie.smoothstep(s, 0, a),
        z = ie.smoothstep(s, 0, i);
      for (const x of c) {
        const M = x.span === a ? k : x.span === i ? z : ie.smoothstep(s, 0, x.span);
        if (
          (x.targetP.copy(x.bone.position),
          x.targetQ.copy(x.bone.quaternion),
          x.bone.position.lerpVectors(x.p, x.targetP, M),
          x.bone.quaternion.slerpQuaternions(x.q, x.targetQ, M),
          x.momentum)
        ) {
          const P = Math.min(1, s / Math.max(1e-5, Math.min(x.span, 0.16))),
            S = P * (1 - P) ** 2;
          (x.bone.position.addScaledVector(x.momentum.v, S),
            x.bone.quaternion.multiply(d.identity().slerp(x.momentum.turn, S)));
        }
      }
      return (p && z < 1 && y(z), (r = !0), k);
    },
  };
}
function b1(e) {
  const t = `varying vec4 vFinish; varying vec3 vLoom;
`;
  ((e.vertexShader =
    `attribute vec4 _finish;
` +
    t +
    e.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    vFinish = _finish;
    vLoom = position;
  `,
    )),
    (e.fragmentShader =
      t +
      e.fragmentShader
        .replace(
          '#include <normal_fragment_maps>',
          `
    #include <normal_fragment_maps>
    vec3 dye = clamp(diffuseColor.rgb,0.,1.);
    float metal = step(.3,metalnessFactor);
    float steel = metal*smoothstep(.03,.16,dye.b-dye.r+.112);
    vec4 finish = clamp(vFinish,0.,1.)*(1.-metal);
    float fabric = max(0.,1.-dot(finish,vec4(1.))-metal);
    float lightness = dot(dye,vec3(.25,.64,.11));
    float nap = smoothstep(.008,.17,lightness);
    roughnessFactor = dot(finish,vec4(.51,.54,.42,.32))+.84*fabric
                    + metal*mix(.41,.245,steel) + .076*(.45-nap);
    metalnessFactor = metal*mix(.73,.87,steel);

    // Extract shallow relief from actual dye variations. Resolve threads
    // only at close range, attenuating before they can alias in motion.
    vec2 loom=vec2(vLoom.x+.59*vLoom.z,vLoom.y+.31*vLoom.z);
    vec2 count=fwidth(loom)*424.;
    float detail=1.-smoothstep(.17,.56,max(count.x,count.y));
    vec2 yarn=sin(loom*2664.);
    float ridge=detail*fabric*yarn.x*yarn.y;
    float relief=dot(finish,vec4(.00009,.00073,.00032,.00021))+.00066*fabric+.00054*metal;
    float grain=lightness*relief+ridge*.000027;
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 u=cross(dy,normal),v=cross(normal,dx);
    float area=dot(dx,u);
    vec3 bump=sign(area)*(dFdx(grain)*u+dFdy(grain)*v)/max(abs(area),1.e-8);
    normal=normalize(normal-clamp(bump,vec3(-.128),vec3(.128)));

    // Preserve the embroidered lapels and give the indigo a cool shadow.
    dye=mix(dye, max(vec3(0.),mix(vec3(lightness),dye,1.19)),fabric*.89);
    dye*=1.+.054*ridge;
    dye*=mix(vec3(1.),vec3(.94,.99,1.07),fabric);
    dye*=mix(vec3(1.),vec3(1.05,.95,.87),finish.y);
    diffuseColor.rgb=dye;
  `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
    vec3 eye=normalize(vViewPosition);
    vec3 worldN=inverseTransformDirection(normal,viewMatrix);
    vec3 reflection=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float sky=smoothstep(-.58,.98,worldN.y);
    float grazing=pow(1.-clamp(dot(eye,normal),0.,1.),3.);
    float soft=dot(normal,normalize(vec3(-.56,.68,.67)));
    float key=smoothstep(-.19,.96,soft);
    float rim=pow(max(0.,dot(normal,normalize(vec3(.74,.36,-.34)))),4.);
    vec3 halfKey=normalize(eye+normalize(vec3(-.58,.72,.53)));
    float spec=clamp(dot(halfKey,normal),0.,1.);
    vec3 cold=vec3(.59,.764,1.);
    vec3 warm=vec3(1.,.738,.54);
    // A sky strip and warm ground band move along the actual metal
    // facets as the character turns. Keep the polished edge narrow.
    float horizon=smoothstep(-.29,.62,reflection.y);
    float strip=pow(max(0.,1.-abs(reflection.y-.34)),8.);
    vec3 field=mix(.17*warm,.81*cold,horizon)+vec3(.74,.79,.84)*strip;
    vec3 light=.74*totalDiffuse+.92*totalSpecular;
    light+=dye*(1.-metal)*(.063+key*1.062)*mix(warm,cold,sky*.68);
    light+=dye*(1.-metal)*.145*sky*cold;
    light+=metal*mix(dye,sqrt(dye),.56*steel)*field*(.78+steel*.21);
    light+=metal*steel*vec3(.89,.95,1.)*(.126+.36*key+.16*sky);
    light+=metal*(.17+.83*nap)*(1.13*pow(spec,74.)+grazing*.21+key*.21);
    // Wrap warm light around the cheek, leaving the eye sockets dark.
    light+=sqrt(dye)*(.021+.026*key)*(1.-metal);
    light+=finish.x*(dye*(vec3(.123,.144,.208)*(1.-key)+vec3(.052,.149,.213)*key)
           +vec3(.048,.046,.046)*pow(spec,23.)*nap);
    light+=finish.y*warm*nap*(.116*pow(spec,31.)+.04*grazing);
    light+=finish.w*(warm*.31*pow(spec,83.)+dye*.32*key);
    float strand=pow(max(0.,1.-abs(normal.y-.39)),7.);
    light+=finish.z*cold*(.012*strand+.041*strand*key+.023*grazing);
    light+=cold*(.16+.36*metal+.108*finish.z)*rim;
    light+=cold*grazing*(.041+.079*fabric)*(.42+.58*sky);
    // Keep spectral highlights on steel and in eyes without turning
    // the whole surface white. Preserve the game's emissive hit flash.
    // portrait lighting
    light*=1.-.163*steel;
    float high=max(light.r,max(light.g,light.b));
    if(high>.71)light*=(.71+.62*(1.-exp(-1.61*(high-.71))))/high;
    outgoingLight=light+totalEmissiveRadiance;
    #include <opaque_fragment>
  `,
        )));
}
function Yf(e, t, o) {
  const c = [new xt(), new xt()],
    s = new B(),
    a = new Me({
      transparent: !0,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      uniforms: { right: { value: c[0] }, left: { value: c[1] }, rise: { value: s } },
      vertexShader: `varying vec2 ground;
      void main(){
        ground=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `varying vec2 ground;
      uniform vec4 right,left;
      uniform vec3 rise;
      float shade(vec4 foot,float h){
        vec2 delta=ground-foot.xy;
        vec2 axis=foot.zw;
        vec2 dist=vec2(dot(delta,vec2(axis.y,-axis.x)),dot(delta,axis));
        float falloff=1.-smoothstep(.0,.34,h);
        vec2 r=dist/(vec2(.082,.175)+h*.56);
        float d=dot(r,r);
        return falloff*(.57*exp(-1.17*d)+.26*exp(-.32*d));
      }
      void main(){
        float ao=shade(right,rise.x)+shade(left,rise.y);
        gl_FragColor=vec4(.004,.005,.012,min(.81,ao)*rise.z);
      }`,
    }),
    i = new Te(new Vt(2.4, 2.4).rotateX(-Math.PI / 2), a);
  ((i.name = 'Hoa Son / Foot contact'), (i.renderOrder = 4), i.scale.setScalar(o), e.add(i));
  const n = new B(),
    r = [t.FootR, t.FootL];
  function p(f) {
    const l = e.position.y;
    if (((i.visible = !f && l < 0.38), !!i.visible)) {
      ((i.position.y = (0.024 - l) / Math.max(0.001, e.scale.y)),
        (s.z = Math.min(1, Math.max(0, 1 - l * 2.8))));
      for (let d = 0; d < 2; d++) {
        const h = r[d],
          m = c[d];
        n.set(0, -0.095, 0.056);
        for (let v = h; v !== t.Root.parent; v = v.parent) n.applyQuaternion(v.quaternion).add(v.position);
        (s.setComponent(d, Math.max(0, n.y)), (m.x = n.x), (m.y = n.z), n.set(0, 0, 1));
        for (let v = h; v !== t.Root.parent; v = v.parent) n.applyQuaternion(v.quaternion);
        const u = Math.max(0.001, Math.hypot(n.x, n.z));
        ((m.z = n.x / u), (m.w = n.z / u));
      }
    }
  }
  return {
    update: p,
    dispose() {
      (i.removeFromParent(), i.geometry.dispose(), a.dispose());
    },
  };
}
const { clamp: Et, smoothstep: Yn } = ie,
  Ya = new B(0, -1, 0),
  Ro = 0.095,
  Vo = (e) => Math.atan2(Math.sin(e), Math.cos(e));
function Xf(e) {
  return ['R', 'L'].map((t, o) => ({
    sign: o ? 1 : -1,
    hip: e['Hip' + t],
    knee: e['Knee' + t],
    ankle: e['Foot' + t],
    goal: new B(),
    soleQ: new xe(),
    start: new B(),
    pitch: 0,
    fromPitch: 0,
    lift: 0,
    departure: 1,
    world: new B(),
    local: new B(),
    origin: new B(),
    planted: !1,
    age: 0,
    duration: 0,
    yaw: 0,
    fromYaw: 0,
  }));
}
function Kf(e, t, o, c, s, a) {
  const i = Xf(e),
    n = e.Pelvis,
    r = e.Spine,
    p = new B(),
    f = new xe(),
    l = new xe(),
    d = new B(0, 1, 0),
    h = -2 * i[0].knee.position.y;
  let m,
    u,
    v,
    g,
    y = 0,
    b = 0,
    w = 0,
    k = 0,
    z = 0,
    x = 0,
    M = 0,
    P = 1,
    S,
    $ = 0,
    A = !1;
  const F = { turn: 0, brake: 0, side: 0, speed: 0 };
  function j() {
    ((g = null), (P = 1), (S = null), ($ = 0), (A = !1), (y = b = w = k = z = x = M = 0));
    for (const V of i) ((V.planted = !1), (V.duration = 0), (V.departure = 1));
  }
  function q(V) {
    ((V.lift = Math.max(0, p.copy(Ya).applyQuaternion(V.hip.quaternion).z)),
      V.soleQ.copy(n.quaternion),
      V.origin.copy(V.hip.position).applyQuaternion(V.soleQ).add(n.position),
      V.soleQ.multiply(V.hip.quaternion),
      V.goal.copy(V.knee.position).applyQuaternion(V.soleQ).add(V.origin),
      V.soleQ.multiply(V.knee.quaternion),
      V.goal.add(p.copy(V.ankle.position).applyQuaternion(V.soleQ)),
      V.soleQ.multiply(V.ankle.quaternion));
  }
  function L(V) {
    return (V.multiplyScalar(o).applyQuaternion(l), (V.x += m), (V.z += u), V);
  }
  function I(V) {
    (V.local.copy(V.world),
      (V.local.x -= m),
      (V.local.z -= u),
      V.local.applyAxisAngle(d, -v).divideScalar(o));
  }
  function C(V) {
    const O = p.subVectors(V.local, V.origin).applyQuaternion(f),
      T = Math.acos(Et(O.length() / h, 0.18, 1));
    (V.hip.quaternion.setFromUnitVectors(Ya, O.normalize()),
      V.hip.rotateX(-T),
      V.knee.rotation.set(2 * T, 0, 0),
      V.ankle.quaternion
        .copy(V.knee.quaternion)
        .invert()
        .multiply(l.copy(V.hip.quaternion).invert())
        .multiply(f)
        .multiply(V.soleQ));
  }
  function U(V, O, T) {
    (V.start.copy(V.world), (V.fromYaw = V.yaw), (V.fromPitch = V.pitch), (V.age = -O), (V.duration = T));
  }
  function N(V) {
    const O = Math.sin(t.rotation.y),
      T = Math.cos(t.rotation.y),
      D = (K) => ((K.world.x - m) * O + (K.world.z - u) * T) / o,
      [_, E] = i;
    ((S = (Math.abs(_.world.y - E.world.y) < 0.025 * o ? D(_) > D(E) : _.world.y < E.world.y) ? _ : E),
      ($ = 0));
    for (const K of i)
      (K.start.copy(K.world),
        (K.fromYaw = K.yaw),
        (K.fromPitch = K.pitch),
        (K.departure = K === S ? 1 : 0),
        (K.age = 0.068));
    return ((S === E ? 1.5 : 1) - Et(D(S), -0.26, 0.356) / V) % 1;
  }
  function R(V, O, T, D, _) {
    var Le, tt;
    const E = t.position,
      Y = E.x - m,
      K = E.z - u,
      G = Vo(t.rotation.y - v);
    ((m = E.x), (u = E.z), (v = t.rotation.y), (V > 0.17 || Y * Y + K * K > 3.5 ** 2 || O === 'fall') && j());
    const H = !g,
      X = O === 'move',
      J = O === 'dash' || O === 'spin',
      ee = H || V <= 0 || !X ? 0 : Math.min(8, Math.hypot(Y, K) / (V * o)),
      pe = H || V <= 0 ? 0 : Et(G / V, -12, 12);
    if (V > 0) {
      const Q = 1 - Math.exp(-14 * V),
        le = y;
      ((y += (ee - y) * Q),
        (k += (pe - k) * Q),
        (b += (k * y * 0.022 - b) * (1 - Math.exp(-10 * V))),
        (w = Et((w + le - y) * Math.exp(-10 * V), -2.7, 2.7)),
        (M += Et(-w * 0.09 - M, -0.42, 0.42) * Q),
        (z += (-M * 0.36 - z) * Q),
        (x += (Et(b, -0.26, 0.26) - x) * Q));
    }
    if (((F.turn = k), (F.brake = w), (F.side = x), (F.speed = y), O === 'fall')) return ((g = O), F);
    const Z = O === 'idle' || O === 'hit',
      oe = g === 'dash' || g === 'spin',
      ce = X || Z ? 1 : 0.44;
    l.setFromAxisAngle(d, v);
    for (const Q of i) q(Q);
    if (
      (r.rotateX((M * 0.64 + 0.037 * Math.max(0, w)) * ce),
      r.rotateZ(-x * 0.67 * ce),
      r.rotateY(k * 0.013 * ce),
      e.Neck.rotateZ(x * 0.46 * ce),
      e.Neck.rotateY(k * 0.024 * ce),
      e.Neck.rotateX(-M * 0.48 * ce),
      (n.position.x += x * 0.113),
      (n.position.z += z * ce),
      (n.position.y -= (0.013 * Math.abs(w) + 0.051 * Math.abs(x)) * ce),
      J)
    ) {
      for (const Q of i)
        (Q.world.copy(L(Q.goal)),
          (Q.yaw = v),
          (Q.planted = !1),
          (Q.duration = 0),
          (Q.pitch = Math.asin(Et(p.copy(Ya).applyQuaternion(Q.soleQ).z * -1, -1, 1))));
      return ((g = O), F);
    }
    const be = !H && g !== O;
    if ((be && (A = !!(a && g === 'move' && (Le = s == null ? void 0 : s[O]) != null && Le.step)), H))
      for (const Q of i) Q.age = 0.068;
    if ((X && !H && ($ += Math.hypot(Y, K) / o), be && !X)) {
      const Q = g === 'move' || oe,
        le = O === 'idle';
      if (Q && !Z) {
        for (const Ue of i) I(Ue);
        P = i[0].local.z > i[1].local.z ? -1 : 1;
      }
      const W = oe ? ((a == null ? void 0 : a.landingTie) ?? 0) * o : 0,
        ne = i[0].world.y < i[1].world.y - W ? 0 : 1,
        ue = i[ne].world.y > o * (Ro + 0.02),
        ve = ue ? 1 - ne : ne,
        Fe = A ? _ * s[O].cue : 0;
      for (const [Ue, Ae] of i.entries()) {
        const Ee = Q ? ve === Ue : P === -1 && Ae.sign === 1,
          gt = le && !Q;
        if (A) {
          const yt = ue ? Math.min(0.086, Fe * 0.91) : 0.106,
            de = Ee ? (ue ? 0.024 : Math.max(yt, Math.min(0.145, Fe))) : 0;
          U(Ae, de, Ee ? 0.14 : yt);
        } else if (a && le && Q) {
          const yt = ue ? 0.102 : 0.146;
          U(Ae, Ee ? (ue ? 0.031 : yt) : 0, Ee ? 0.176 : yt);
        } else
          Q && ue
            ? U(Ae, Ee ? 0.013 : 0, Ee ? 0.119 : 0.073)
            : U(
                Ae,
                Ee ? (gt ? 0.174 : 0.083) : gt ? 0.023 : 0,
                gt ? 0.158 : Ee ? (le ? 0.151 : 0.109) : 0.083,
              );
      }
      Z && (P = 1);
    }
    for (const Q of i) {
      if (X) {
        Q.duration = 0;
        let le = a == null ? void 0 : a.foot(Q, T, D, $);
        const W = a ? Q.departure < 1 : !H && $ < 0.58 && Q !== S,
          ne = !W && Q.goal.y < Ro + (a ? 1e-5 : 0.008);
        if (!ne || !Q.planted) {
          const ue = L(Q.goal);
          if (W) {
            const ve = a ? Q.departure : Yn($, 0, 0.58);
            (Q.world.lerpVectors(Q.start, ue, ve),
              (Q.yaw = Q.fromYaw + ve * Vo(v + Q.sign * 0.086 - Q.fromYaw)),
              a
                ? ((Q.world.y = ue.y + (Q.start.y - Ro * o) * (1 - ve)), (le += Q.fromPitch * (1 - ve)))
                : (Q.world.y += 0.086 * o * Math.sin(Math.PI * ve)));
          } else {
            (Q.planted && (Q.start.copy(Q.world), (Q.fromYaw = Q.yaw), (Q.age = 0)), (Q.age += V));
            const ve = Yn(Q.age, 0, 0.068);
            (Q.world.lerpVectors(Q.start, ue, ve), (Q.world.y = ue.y));
            const Fe = v + Q.sign * 0.086;
            Q.yaw = a ? Fe + (1 - ve) * Vo(Q.fromYaw - Fe) : Fe;
          }
        }
        ((Q.planted = ne),
          I(Q),
          ne && ((Q.world.y = Ro * o), (Q.local.y = Ro), Q.soleQ.setFromAxisAngle(d, Vo(Q.yaw - v))),
          (Q.pitch = ne ? 0 : (le ?? Math.asin(Et(-p.copy(Ya).applyQuaternion(Q.soleQ).z, -1, 1)))));
      } else {
        const le = Q.sign === P,
          W = (tt = s == null ? void 0 : s[O]) == null ? void 0 : tt.step,
          ne = le && !Z ? ((W == null ? void 0 : W[0]) ?? 0.199) : c ? 0.24 : 0.211,
          ue = Q.sign * (le ? 0.119 : 0.583),
          ve = le && !Z ? ((W == null ? void 0 : W[1]) ?? 0.304) : (le ? 1 : -1) * (c ? 0.135 : 0.106),
          Fe = L(Q.goal.set(Q.sign * ne, Ro, ve)),
          Ue = Q.world.distanceTo(Fe) / o;
        if (
          (H
            ? (Q.world.copy(Fe), (Q.yaw = v + ue), (Q.pitch = 0))
            : !Q.duration &&
              (Ue > 0.065 || Math.abs(Vo(v + ue - Q.yaw)) > 0.4) &&
              U(Q, i[Q.sign > 0 ? 0 : 1].duration ? 0.055 : 0, 0.116),
          Q.duration)
        ) {
          Q.age += V;
          const Ae = Et(Q.age / Q.duration, 0, 1),
            Ee = Yn(Ae, 0, 1);
          Q.world.lerpVectors(Q.start, Fe, Ee);
          const gt = 1 - Yn(Q.start.y / o - Ro, 0.016, 0.12);
          ((Q.world.y +=
            o * gt * Math.min(0.093, (Q.start.distanceTo(Fe) / o) * 0.277) * Math.sin(Math.PI * Ae) ** 2),
            (Q.yaw = Q.fromYaw + Ee * Vo(v + ue - Q.fromYaw)),
            (Q.pitch = Q.fromPitch * (1 - Ee)),
            Ae === 1 && (Q.duration = 0));
        }
        ((Q.planted = !Q.duration), I(Q));
      }
      ((!X || a) &&
        (Q.soleQ.setFromAxisAngle(d, Vo(Q.yaw - v)),
        Q.pitch && Q.soleQ.multiply(f.setFromAxisAngle(p.set(1, 0, 0), Q.pitch)),
        a && Q.pitch && ((Q.local.y = Math.max(Q.local.y, a.floor(Q.pitch))), (Q.world.y = Q.local.y * o))),
        Q.origin.copy(Q.hip.position).applyQuaternion(n.quaternion).add(n.position));
    }
    if (A) {
      let Q = -1 / 0,
        le = 1 / 0;
      for (const ne of i) {
        const ue = p.subVectors(ne.local, ne.origin),
          ve = Math.max(0, -ue.y - 0.037),
          Fe = Math.sqrt(Math.max(0, h * h - ue.x * ue.x - ve * ve));
        ((Q = Math.max(Q, ue.z - Fe)), (le = Math.min(le, ue.z + Fe)));
      }
      const W = Q > le ? (Q + le) / 2 : Et(0, Q, le);
      n.position.z += W;
      for (const ne of i) ne.origin.z += W;
    }
    let Ve = 0;
    for (const Q of i) {
      const le = p.subVectors(Q.origin, Q.local),
        W = Math.sqrt(Math.max(0, h * h - le.x * le.x - le.z * le.z));
      Ve = Math.max(Ve, le.y - W + 0.001);
    }
    ((Ve = Math.min(0.102, Ve)), (n.position.y -= Ve), f.copy(n.quaternion).invert());
    let Ke = 0,
      ae = 0;
    for (const Q of i) {
      ((Q.origin.y -= Ve), C(Q));
      const le = Math.max(0, p.copy(Ya).applyQuaternion(Q.hip.quaternion).z),
        W = le - Q.lift;
      ((Ke = Math.max(Ke, Q.lift)),
        (ae = Math.max(ae, le)),
        Q.sign > 0
          ? ((e.Left.rotation.x -= 0.54 * W),
            (e.Gourd.rotation.x -= 0.729 * W),
            (e.Gourd.position.z += 0.105 * W),
            (e.Gourd.position.y += 0.04 * W))
          : ((e.Right.rotation.x -= 0.54 * W),
            (e.Strap.rotation.x -= 0.69 * W),
            (e.Pouch.rotation.x -= 0.69 * W)));
    }
    return ((e.Front.rotation.x -= 0.82 * (ae - Ke)), (g = O), F);
  }
  return { apply: R, reset: j, start: N };
}
function I0(e) {
  const t = { p: new B(), q: new xe() },
    o = new Map([[e, t]]),
    c = [];
  function s(a) {
    if (!a) throw Error('Missing motion joint');
    if (o.has(a)) return o.get(a);
    const i = s(a.parent),
      n = {
        bone: a,
        parent: i,
        p: new B(),
        q: new xe(),
        read() {
          (this.p.copy(a.position).applyQuaternion(i.q).add(i.p),
            this.q.multiplyQuaternions(i.q, a.quaternion));
        },
        rotate(r) {
          (a.quaternion.copy(i.q).invert().multiply(r).normalize(), this.read());
        },
      };
    return (o.set(a, n), c.push(n), n);
  }
  return {
    frame: s,
    update() {
      for (const a of c) a.read();
    },
  };
}
const Bt = () => new B(),
  da = () => new xe(),
  Xn = (e, t) => e.addScaledVector(t, -e.dot(t));
function Gf(e, t, o, c, s) {
  const a = Bt(),
    i = Bt(),
    n = Bt(),
    r = Bt(),
    p = Bt(),
    f = Bt(),
    l = Bt(),
    d = da(),
    h = da(),
    m = da(),
    u = da(),
    v = da(),
    g = da(),
    y = Bt(),
    b = Bt(),
    w = Bt();
  let k, z, x, M, P;
  function S(j = !1) {
    (b.copy(e.p),
      f.copy(t.p).sub(b),
      l.copy(o.p).sub(t.p),
      (k = f.length()),
      (z = l.length()),
      (x = k + z),
      (M = Math.abs(k - z)),
      w.copy(o.p),
      y.copy(w),
      (P = j ? x - 0.8 * Math.min(0.018, x - w.distanceTo(b)) : x),
      i.subVectors(w, b).normalize(),
      u.copy(e.q),
      v.copy(t.q),
      g.copy(o.q));
  }
  function $() {
    const j = e.p.distanceTo(y);
    return j <= P + 1e-7 && j >= M - 1e-7;
  }
  function A(j, q = 0) {
    j.subVectors(y, e.p);
    const L = j.length(),
      I = x * q,
      C = L - x + I,
      U = I > 0 && C < I ? Math.max(0, C + I) ** 2 / (4 * I) : Math.max(0, C);
    return j.multiplyScalar(L > 0 ? U / L : 0);
  }
  function F(j, q = 0, L = 1) {
    a.subVectors(y, e.p);
    const I = ie.clamp(a.length(), M + 1e-7, x);
    if (
      (a.lengthSq() < 1e-12 && a.copy(i),
      a.normalize(),
      d.setFromUnitVectors(i, a),
      Xn(n.copy(f), i),
      n.lengthSq() < 1e-12 && (Xn(n.set(0, 0, 1), i), n.lengthSq() < 1e-12 && Xn(n.set(0, 1, 0), i)),
      n.normalize().applyQuaternion(d),
      (j || q) && (j ? r.subVectors(j, e.p) : (r.copy(n), (r.x += q)), Xn(r, a), r.lengthSq() > 1e-9))
    ) {
      r.normalize();
      const N = Math.atan2(p.crossVectors(n, r).dot(a), n.dot(r));
      (m.setFromAxisAngle(a, N * L), d.premultiply(m), n.applyQuaternion(m));
    }
    const C = (k * k + I * I - z * z) / (2 * I),
      U = Math.sqrt(Math.max(0, k * k - C * C));
    return (
      r.copy(a).multiplyScalar(C).addScaledVector(n, U),
      p.copy(f).applyQuaternion(d).normalize(),
      h.setFromUnitVectors(p, r.normalize()).multiply(d).multiply(u),
      e.rotate(h),
      p.copy(l).applyQuaternion(d).normalize(),
      r
        .copy(a)
        .multiplyScalar(I - C)
        .addScaledVector(n, -U)
        .normalize(),
      h.setFromUnitVectors(p, r).multiply(d).multiply(v),
      t.rotate(h),
      c && c.read(),
      o.rotate(g),
      s && s.quaternion.identity().slerp(t.bone.quaternion, 0.5),
      o.p.distanceTo(y)
    );
  }
  return {
    upper: e,
    lower: t,
    tip: o,
    original: w,
    target: y,
    orientation: g,
    capture: S,
    reachable: $,
    solve: F,
    pull: A,
  };
}
const at = () => new B(),
  k1 = at().set(0, 1, 0),
  { sin: M1, cos: z1, exp: Zf, ceil: Jf, abs: e2 } = Math;
function t2(e, t, o, c) {
  const s = I0(e.Root),
    a = c.volumes.map(([S, $, A, F]) => {
      const j = s.frame(e[S]),
        q = at(),
        L = at(),
        I = at().fromArray($),
        C = at().fromArray(A).sub(I);
      return {
        start: q,
        line: L,
        radius: F,
        update() {
          (q.copy(I).applyQuaternion(j.q).add(j.p), L.copy(C).applyQuaternion(j.q));
        },
      };
    }),
    i = c.links.map(([S, $, A, F, j, q, L, I]) => {
      const C = typeof $ == 'string' ? e[$].position.clone() : at().fromArray($),
        U = C.length();
      return {
        id: S,
        frame: s.frame(e[S]),
        dir: C.normalize(),
        length: U,
        frequency: A,
        drag: F,
        wind: q,
        gravity: L,
        angle: j,
        clearance: I,
        point: at(),
        velocity: at(),
        anchor: at(),
        guide: at(),
        bend: 0,
      };
    }),
    n = at(),
    r = at(),
    p = at(),
    f = at(),
    l = at(),
    d = at(),
    h = at(),
    m = at(),
    u = at(),
    v = new xe(),
    g = new xe(),
    y = new xe();
  let b = 0,
    w = 0,
    k = !1;
  function z() {
    ((k = !1), (b = 0));
    for (const S of i) (S.velocity.setScalar(0), (S.bend = 0));
  }
  function x(S) {
    const { point: $, anchor: A, guide: F, length: j, clearance: q } = S;
    if (q)
      for (const { start: I, line: C, radius: U } of a) {
        (u.subVectors($, I), u.addScaledVector(C, -ie.clamp(u.dot(C) / C.lengthSq(), 0, 1)));
        const N = u.length();
        N < U + q && N > 1e-5 && $.addScaledVector(u, (U + q - N) / N);
      }
    (f.subVectors($, A).normalize(), f.lengthSq() < 0.5 && f.copy(F), g.setFromUnitVectors(F, f));
    const L = 2 * Math.acos(Math.min(1, g.w));
    (L > S.angle && (g.slerp(M, 1 - S.angle / L), f.copy(F).applyQuaternion(g)),
      (S.bend = Math.min(L, S.angle)),
      $.copy(A).addScaledVector(f, j));
  }
  const M = new xe();
  function P(S, $) {
    if ($ === 'fall' || S > 0.17) {
      z();
      return;
    }
    s.update();
    for (const q of a) q.update();
    const A = t.rotation.y;
    (v.setFromAxisAngle(k1, -A),
      r.subVectors(n, t.position).applyQuaternion(v).divideScalar(o),
      v.setFromAxisAngle(k1, w - A),
      (r.lengthSq() > 0.64 || e2(v.w) < 0.8) && z(),
      n.copy(t.position),
      (w = A),
      (b += S),
      p.set(
        0.53 + 0.68 * M1(b * 2.54) + 0.35 * M1(b * 5.19 + 1.3),
        0.21 + 0.23 * z1(b * 4.1),
        -0.4 - 0.22 * z1(b * 3.37),
      ));
    const F = Math.max(1, Jf(S * 120)),
      j = S / F;
    for (const q of i) {
      const { frame: L, guide: I, point: C, velocity: U, length: N, anchor: R, drag: V, frequency: O } = q;
      (L.read(),
        m.copy(q.dir).applyQuaternion(L.q),
        k
          ? S > 0 &&
            (C.applyQuaternion(v).add(r),
            R.applyQuaternion(v).add(r),
            I.applyQuaternion(v),
            U.applyQuaternion(v))
          : (R.copy(L.p), I.copy(m), C.copy(R).addScaledVector(m, N)));
      const T = Zf(-V * j);
      for (let D = F; D > 0; D--)
        (R.lerp(L.p, 1 / D),
          I.lerp(m, 1 / D).normalize(),
          S > 0 &&
            (d.copy(R).addScaledVector(I, N).addScaledVector(p, q.wind),
            (d.y -= q.gravity),
            l.copy(C),
            U.addScaledVector(h.subVectors(d, C), O * O * j)
              .multiplyScalar(T)
              .clampLength(0, 7),
            C.addScaledVector(U, j)),
          x(q),
          S > 0 &&
            U.subVectors(C, l)
              .multiplyScalar(1 / j)
              .clampLength(0, 7));
      L.rotate(y.multiplyQuaternions(g, L.q));
    }
    k = !0;
  }
  return { links: i, reset: z, apply: P };
}
const S1 = {
  volumes: [
    ['Head', [0, 0.033, 0], [0, -0.059, -0.012], 0.104],
    ['Neck', [0, 0.03, -0.022], [0, -0.124, -0.051], 0.088],
    ['Spine', [-0.145, 0.242, -0.024], [0.145, 0.242, -0.024], 0.106],
  ],
  links: [
    ['Pony', 'Tail', 27, 19, 0.32, 0.016, 0.008, 0.029],
    ['Tail', [0.083, -0.219, 0.046], 16, 11, 0.59, 0.047, 0.015, 0.031],
    ['TieL', 'SilkL', 23, 14, 0.39, 0.035, 0.01, 0.009],
    ['TieR', 'SilkR', 25, 17, 0.33, 0.024, 0.015, 0.009],
    ['SilkL', [0.137, -0.109, -0.053], 13, 8, 0.79, 0.068, 0.025, 0.006],
    ['SilkR', [0.082, -0.16, -0.055], 16, 10, 0.74, 0.049, 0.031, 0.006],
    ['Sash', [0.205, -0.3, -0.142], 16, 12, 0.59, 0.078, 0.012, 0],
    ['CoatHem', [0, -0.251, -0.088], 22, 17, 0.34, 0.032, 0.005, 0],
    ['FrontHem', [0, -0.249, 0.045], 28, 21, 0.21, 0.016, 0.005, 0],
    ['LeftHem', [0.082, -0.24, -0.024], 23, 17, 0.32, 0.035, 0.006, 0],
    ['RightHem', [-0.082, -0.24, -0.024], 22, 16, 0.29, 0.029, 0.006, 0],
  ],
};
function o2(e, t) {
  const o = [],
    c = new xe(),
    s = new Er(),
    a = new B();
  function i(d, h, m, u, v, g, y) {
    if (t != null && t.links.some((w) => w.id === d)) return;
    const b = e[d];
    o.push({
      bone: b,
      rate: h,
      lag: m,
      limit: u,
      yaw: v,
      stop: g,
      sway: y,
      base: new xe(),
      offset: new B(),
      velocity: new B(),
    });
  }
  (i('Pony', 22, 0.42, 0.26, -0.032, 0.055, 0.024),
    i('Tail', 14, 0.73, 0.54, -0.062, 0.117, 0.05),
    i('Sash', 15, 0.8, 0.69, 0.048, 0.127, 0.045),
    i('Coat', 24, 0.24, 0.19, 0.011, 0.049, 0.012),
    i('CoatHem', 16, 0.74, 0.48, 0.046, 0.093, 0.033),
    i('FrontHem', 26, 0.39, 0.25, 0.024, 0.054, 0.019),
    i('Gourd', 19, 0.17, 0.235, -0.015, 0.052, 0.009),
    i('Cord', 14, 0.75, 0.53, 0.038, 0.106, 0.028),
    i('Pouch', 25, 0.21, 0.19, 0.009, 0.03, 0.004),
    i('Strap', 16, 0.48, 0.37, 0.042, 0.082, 0.017),
    i('Thread', 17, 0.69, 0.56, 0.045, 0.103, 0.033));
  for (const d of ['R', 'L'])
    (i('Tie' + d, d === 'L' ? 19 : 22, 0.51, 0.49, -0.046, 0.063, 0.04),
      i('Silk' + d, d === 'L' ? 13 : 15, 0.78, 0.75, -0.077, 0.124, 0.083),
      i((d === 'L' ? 'Left' : 'Right') + 'Hem', 19, 0.6, 0.423, 0.041, 0.084, 0.028));
  let n = !1,
    r = 0,
    p = 0;
  function f() {
    ((r = 0), (n = !1), (p = 0));
    for (const d of o) (d.velocity.setScalar(0), d.offset.setScalar(0));
  }
  function l(d, h) {
    d > 0.17 && (f(), (d = 0));
    const m = e.Pelvis.rotation.y + e.Spine.rotation.y,
      u = n && d > 0 ? ie.clamp((m - p) / d, -11, 11) : 0;
    p = m;
    const v = Math.max(1, Math.ceil(d * 120)),
      g = d / v;
    r += d;
    for (const y of o) {
      const { bone: b, offset: w, velocity: k, rate: z, limit: x } = y;
      (n &&
        (c.copy(b.quaternion).invert().multiply(y.base),
        a.set(c.x, c.y, c.z).multiplyScalar((c.w < 0 ? -2 : 2) * y.lag),
        w.add(a).clampLength(0, x)),
        y.base.copy(b.quaternion));
      const M = r * (2.7 + 0.032 * z) + z,
        P = -h.brake * y.stop + y.sway * Math.sin(M),
        S = (h.turn + u * 0.58) * y.yaw,
        $ = 0.72 * S + y.sway * (1 + 0.13 * h.speed) * Math.sin(1.61 * M);
      for (let A = 0; A < v; A++)
        (a
          .set(P, S * 0.54, $)
          .sub(w)
          .multiplyScalar(z * z),
          k.addScaledVector(a, g).multiplyScalar(Math.exp(-1.23 * z * g)),
          w.addScaledVector(k, g).clampLength(0, x));
      b.quaternion.multiply(c.setFromEuler(s.set(w.x, w.y, w.z)));
    }
    n = !0;
  }
  return { reset: f, apply: l };
}
function a2(e, t, o, c, s, a, i) {
  var y;
  const n = i
      ? t2(e, t, o, ((y = a == null ? void 0 : a.drape) == null ? void 0 : y.call(a, S1)) ?? S1)
      : null,
    r = Kf(e, t, o, c, s, a),
    p = o2(e, n),
    f = Object.values(e).filter((b) =>
      /^(Pelvis|Hip|Knee|Foot|Neck|Spine|Tie|Silk|Pony|Tail|Coat|Front|Right|Left|Sash|Cord|Pouch|Strap|Gourd|Thread)|Hem$/.test(
        b.name,
      ),
    ),
    l = f.map((b) => b.quaternion.clone()),
    d = new B(),
    h = new B();
  let m = !1;
  function u() {
    if (m) {
      ((m = !1), e.Pelvis.position.copy(d), e.Gourd.position.copy(h));
      for (let b = 0; b < f.length; b++) f[b].quaternion.copy(l[b]);
    }
  }
  function v() {
    (u(), r.reset(), p.reset(), n == null || n.reset());
  }
  function g(b, w, k, z, x) {
    (d.copy(e.Pelvis.position), h.copy(e.Gourd.position));
    for (let P = 0; P < f.length; P++) l[P].copy(f[P].quaternion);
    m = !0;
    const M = r.apply(b, w, k, z, x);
    w === 'fall' ? p.reset() : p.apply(b, M);
  }
  return { restore: u, reset: v, apply: g, start: r.start, simulation: n };
}
const P1 = `
  uniform vec4 expression;
  uniform vec4 attention;
  uniform vec4 sourceLight;
  uniform vec3 radiance;
  varying vec3 vSource;
  float hollow(vec2 q){return exp(-dot(q,q));}
`,
  n2 = `
  vec3 p=position;
  float w=_finish.x*smoothstep(.053,.095,p.z)*(1.-smoothstep(.061,.089,abs(p.x)));
  if(w>.001&&p.y>.476&&p.y<.68){
    float x=abs(p.x),s=sign(p.x);
    float arch=hollow(vec2((x-.029)*40.,(p.y-.622-.13*x)*89.));
    float cheek=hollow(vec2((x-.043)*44.,(p.y-.579)*53.));
    float corner=hollow(vec2((x-.024)*77.,(p.y-.531)*71.));
    float jaw=hollow(vec2(x*25.,(p.y-.506)*47.));
    float lip=hollow(vec2(x*48.,(p.y-.529)*126.));
    float peak=hollow(vec2((x-.013)*138.,(p.y-.559)*120.));
    transformed.x+=w*s*(.0015*cheek+.0014*jaw-.0018*arch*expression.y+.0018*corner*expression.x+.0006*peak*attention.w);
    transformed.y+=w*(arch*(.0014-.003*expression.y+s*.0026*expression.w)+
      expression.x*(.0018*cheek+corner*(.0032+s*.0012))-.0026*jaw*expression.z
      -.0013*lip*expression.z*(1.-smoothstep(.529,.534,p.y)));
    transformed.z+=w*(.0018*jaw+.0014*cheek+.0013*arch*expression.y+.0007*lip*expression.z
      -.0019*corner*expression.x-.0014*hollow(vec2(x*96.,(p.y-.562)*48.)));
  }
`,
  s2 = `
  vec3 fp=vLoom;
  float fx=abs(fp.x);
  float face=finish.x*smoothstep(.046,.092,fp.z)*smoothstep(.459,.51,fp.y)*(1.-smoothstep(.655,.689,fp.y));
  // Fine detail fades at the lobby distance. Keep the eyes and lips
  // readable without sharpening highlights on every flake of cloth.
  float pixel=max(length(dFdx(fp)),length(dFdy(fp)));
  float farFace=smoothstep(.001,.005,pixel);
  if(face>.001){
    float cheek=hollow(vec2((fx-.047)*41.,(fp.y-.577)*60.));
    float lip=hollow(vec2(fx*49.,(fp.y-.53-.13*fx)*130.));
    float brow=hollow(vec2((fx-.033)*42.,(fp.y-.622-.12*fx)*114.));
    float nose=hollow(vec2(fx*69.,(fp.y-.566)*67.));
    float under=hollow(vec2((fx-.032)*54.,(fp.y-.59)*134.));
    // Skin wrap under warm light, a cooler fill in the turned cheek,
    // and a very narrow sheen on the bridge and lower lip.
    vec3 flesh=light*vec3(1.025,.998,.97)+dye*vec3(.09,.072,.065);
    flesh+=dye*(cheek*.15+nose*.12+lip*.31)*vec3(.86,-.35,-.24);
    flesh*=1.-.14*brow-.055*under;
    flesh+=vec3(1.,.73,.57)*(.035+.087*nose+.101*lip)*pow(spec,31.);
    flesh+=sqrt(dye)*vec3(.062,.047,.043)*(.52+.73*(1.-key)+farFace*.69);
    vec2 st=fp.xy+fp.z*vec2(.61,.39);
    vec3 cell=fract(floor(st*1850.).xyx*vec3(.1031,.103,.0973));
    cell+=dot(cell,cell.yzx+33.33);
    float speck=fract((cell.x+cell.y)*cell.z)-.5;
    float beard=smoothstep(.008,.027,abs(fp.y-.533)+fx*.26)*(1.-smoothstep(.514,.554,fp.y));
    flesh*=1.+speck*(.051+.174*beard)*(1.-smoothstep(.00018,.00089,pixel))-.063*beard;
    // The sculpt already carries its irises, pupils and corneal glints.
    // Keep the skin tint and grain off that surface as the eyes turn.
    face*=smoothstep(.8,1.16,length(vec2((fx-.033)*56.,(fp.y-.607)*134.)));
    light=mix(light,max(flesh,vec3(0.)),face);
  }
  if(finish.z>.01){
    float band=sin(fp.x*1640.+fp.z*1991.+21.*sin(28.*fp.y+fp.z*19.));
    float fiber=band*(1.-smoothstep(.00046,.0017,pixel));
    float silk=pow(max(0.,1.-abs(normal.y-.26+.11*normal.x)),11.);
    light=mix(light,light*vec3(.73,.74,.77)*(1.+fiber*.21)+(.028+.014*fiber)*cold*silk*(key+.28),finish.z);
  }
  // At field distance the face covers only a few pixels. Keep the large
  // light and dark shapes separate when the embroidery goes subpixel.
  float fieldView=smoothstep(10.,27.,length(vViewPosition));
  float outline=pow(1.-clamp(dot(eye,normal),0.,1.),1.6);
  light+=fieldView*(cold*(.016+.24*outline+.074*rim)
        +dye*(.43*key+.16)*fabric+.065*finish.x*warm);
  if(sourceLight.w>.002){
    float d2=dot(vSource,vSource);
    vec3 direct=vSource*inversesqrt(.01+d2);
    float facing=clamp(dot(worldN,direct)*.64+.36,0.,1.);
    float gloss=pow(max(0.,dot(direct,reflection)),12.);
    vec3 response=(.18+sqrt(dye))*(.21+.79*facing)+
      vec3(.31*outline+gloss*(.21+steel*.55));
    light+=response*radiance*sourceLight.w/(1.+.38*d2);
  }
`;
function i2(e) {
  const t = new xt(0, 0, 0, 0),
    o = e ? new B(1.03, 0.58, 1.37) : new B(0.44, 0.84, 1.34);
  return {
    source: t,
    color: o,
    pulse(c, s, a, i) {
      t.set(c, s, a, i);
    },
    update(c) {
      t.w *= Math.exp(-c * 5.4);
    },
    reset() {
      t.w = 0;
    },
  };
}
function r2(e, t, o) {
  ((e.uniforms.expression = { value: t.features }),
    (e.uniforms.attention = { value: t.attention }),
    (e.uniforms.sourceLight = { value: o.source }),
    (e.uniforms.radiance = { value: o.color }),
    (e.vertexShader =
      P1 +
      e.vertexShader
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
` + n2,
        )
        .replace(
          '#include <project_vertex>',
          `#include <project_vertex>
 vSource=sourceLight.xyz-(modelMatrix*vec4(transformed,1.)).xyz;`,
        )),
    (e.fragmentShader = P1 + e.fragmentShader.replace('// portrait lighting', s2)));
}
const { sin: eo, cos: hi, PI: A1 } = Math,
  mi = ie.smoothstep;
function l2(e, t) {
  var v;
  const o = e.skeleton,
    c = [t.Head, t.Pony, t.Tail].map((g) => o.bones.indexOf(g));
  if (c.includes(-1)) return;
  const s = [],
    a = [],
    i = [],
    n = [],
    r = [],
    p = [],
    f = 26,
    l = new et();
  function d(g, y) {
    const b = 2.39996 * g,
      w = eo(b),
      k = hi(b),
      z = (g % 4 === 0 ? 0.00151 : 83e-5) * (0.8 + 0.25 * w),
      x = 0.316 + 0.047 * hi(9 * g) + 0.029 * w;
    l.setHex([3089695, 2104349, 5191978, 1643796, 3286816][g % 5]);
    for (let M = 0; M <= f; M++) {
      const P = M / f,
        S = eo(A1 * P),
        $ = z * S ** 0.61,
        A = b + 0.84 * eo(6 * P + b),
        F = hi(A),
        j = eo(A),
        q = s.length / 3;
      let L, I, C;
      if (y) {
        const R = 0.043 * S ** 0.75 + 0.009;
        ((L = R * w + 0.018 * w * eo(A1 * P * 1.6)),
          (I = 0.736 + 0.076 * S - 0.048 * P + 0.008 * k),
          (C = -0.059 - 0.1 * P + R * k - 0.012 * S));
      } else {
        const R = mi(P, 0, 0.42);
        ((L = 0.006 + 0.09 * P + (0.012 + 0.039 * R) * w + 0.019 * eo(10 * P + b) * R + 0.041 * P * P * w),
          (I = 0.746 + 0.048 * eo(4.81 * P) - x * P ** 1.37 + 0.009 * k * S),
          (C = -0.086 - 0.11 * eo(P * 2.48) + 0.052 * k * R + 0.021 * P * eo(10 * P + g)));
      }
      const U = y ? 0 : mi(P, 0.5, 0.809),
        N = y ? 0 : mi(P, 0.08, 0.344);
      for (const R of [-1, 1])
        (s.push(L + R * F * $, I, C + R * j * $),
          a.push(-j, 0.12, F),
          r.push(l.r, l.g, l.b),
          i.push(...c, 0),
          n.push(1 - N, N - U, U, 0));
      M && p.push(q - 2, q - 1, q, q, q - 1, q + 1);
    }
  }
  for (let g = 0; g < 107; g++) d(g, g < 28);
  const h = new ye();
  (h.setAttribute('position', new re(s, 3)),
    h.setAttribute('normal', new re(a, 3)),
    h.setAttribute('color', new re(r, 3)),
    h.setAttribute('skinIndex', new wf(i, 4)),
    h.setAttribute('skinWeight', new re(n, 4)),
    h.setIndex(p));
  const m = new xf({ vertexColors: !0, side: Ie, roughness: 0.56 });
  m.forceSinglePass = !0;
  const u = new S0(h, m);
  return (
    (u.name = 'Hoa Son / Flyaways'),
    u.bind(o, e.bindMatrix),
    (u.frustumCulled = !1),
    (u.boundingSphere = ((v = e.boundingSphere) == null ? void 0 : v.clone()) ?? null),
    e.parent.add(u),
    u
  );
}
const { smoothstep: _s, clamp: c2 } = ie,
  { sin: ha, exp: f2 } = Math,
  Xa = (e, t, o, c) => _s(e, t, o) * (1 - _s(e, o, c));
function p2(e, t) {
  const o = new xt(),
    c = new xt(),
    s = ['L', 'R'].map((l) => ({ lid: e['Lid' + l], eye: e['Eye' + l], rest: new xe(), open: new xe() })),
    a = new xe();
  let i = 0,
    n = !1;
  function r() {
    if (n) {
      for (const { eye: l, lid: d, open: h, rest: m } of s) (d.quaternion.copy(h), l && l.quaternion.copy(m));
      n = !1;
    }
  }
  function p() {
    (r(), (i = 0), o.setScalar(0), c.setScalar(0));
  }
  function f(l, d, h, m) {
    const { smile: u, brow: v, blink: g } = t,
      y = h === 'hit',
      b = h === 'fall',
      z = b || h === 'idle' ? 0 : h === 'move' ? 0.18 : y ? 0.92 : 1 - _s(m, 0.53, 1);
    i += (z - i) * (1 - f2(-l * (z > i ? 25 : 6)));
    const x = 1 - i,
      M = d % 13.49,
      P = Xa(M, 0.96, 1.09, 2.03) - 0.85 * Xa(M, 6.18, 6.29, 7.62) + 0.43 * Xa(M, 10.4, 10.54, 11.31),
      S = x * (0.64 + 0.22 * ha(d * 1.78) + 0.14 * ha(d * 3.07)),
      $ = Math.max(Xa(M, 4.87, 4.95, 5.09), Xa(M, 10.25, 10.32, 10.48)),
      A = (P * 0.059 + 0.008 * ha(2.1 * d)) * x,
      F = x * (0.012 * ha(1.72 * d) - 0.014 + 0.018 * P);
    let j = 0;
    for (const { eye: q, lid: L, open: I, rest: C } of s) {
      I.copy(L.quaternion);
      const U = c2(L.rotation.x / g, 0, 1),
        N = b ? _s(m, 0.13, 0.49) : Math.max($ * x, 0.115 * i + 0.024 * (1 + ha(d * 2.04))),
        R = U + (1 - U) * N;
      ((L.rotation.x = R * g),
        (j = Math.max(j, R)),
        q &&
          (C.copy(q.quaternion),
          q.quaternion
            .multiply(a.set(0, A * 0.5, 0, 1).normalize())
            .multiply(a.set(F * 0.5, 0, 0, 1).normalize())));
    }
    ((n = !0),
      o.set(
        u * S - 0.48 * i,
        v + 0.79 * i - 0.12 * S,
        b ? 0 : 0.13 + 0.18 * (1 + ha(d * 1.42)) + 0.51 * i,
        0.41 * P + 0.26 * S,
      ),
      c.set(A, F, j, i));
  }
  return { features: o, attention: c, restore: r, reset: p, update: f };
}
function u2(e, t) {
  var u;
  if (
    (t == null ? void 0 : t.version) !== 1 ||
    !e.ShoulderL ||
    !e.ShoulderR ||
    !e.Head ||
    !e.Neck ||
    !Number.isFinite(t.lead) ||
    !Number.isFinite(t.settle)
  )
    return null;
  const { clamp: o } = ie,
    c = [],
    s = [e.Head, e.Neck];
  for (const v of ['L', 'R']) {
    if (!Array.isArray((u = t.free) == null ? void 0 : u[v]) || !t.free[v].length) continue;
    const g = e['Arm' + v],
      y = e['Elbow' + v],
      b = e['Hand' + v];
    !g ||
      !y ||
      !b ||
      (s.push(b),
      c.push({
        arm: g,
        elbow: y,
        hand: b,
        sign: v === 'L' ? 1 : -1,
        clips: new Set(t.free[v]),
        frame: new xe(),
        lag: 0,
      }));
  }
  const a = s.map((v) => v.quaternion.clone()),
    i = new xe(),
    n = new xe();
  let r = !1,
    p = !1,
    f = 0,
    l = 0;
  function d() {
    if (r) {
      for (let v = 0; v < s.length; v++) s[v].quaternion.copy(a[v]);
      r = !1;
    }
  }
  function h() {
    (d(), (p = !1), (f = l = 0));
    for (const v of c) v.lag = 0;
  }
  function m(v, g, y, b) {
    var z;
    if (g === 'fall' || v > 0.17) {
      h();
      return;
    }
    for (let x = 0; x < s.length; x++) a[x].copy(s[x].quaternion);
    r = !0;
    const w = Number.isFinite(b) ? b - y : 0,
      k = g === 'spin' || g === 'hit' ? 0 : Math.atan2(Math.sin(w), Math.cos(w));
    if (!((z = t.body) != null && z.articulation)) {
      const x = o(k * t.lead, -0.38, 0.38);
      ((f += (x - f) * (1 - Math.exp(-33 * v))),
        (l += (f - l) * (1 - Math.exp(-13 * v))),
        e.Head.rotateY(f - 0.38 * l),
        e.Neck.rotateY(0.38 * l),
        e.Head.rotateZ(-0.14 * l));
    }
    for (const x of c) {
      if ((i.multiplyQuaternions(x.arm.quaternion, x.elbow.quaternion), v > 0)) {
        let M = 0;
        if (p && x.clips.has(g === 'move' ? 'run' : g)) {
          n.copy(x.frame).invert().multiply(i);
          const P = ((n.w < 0 ? -2 : 2) * n.x) / v;
          M = o(-P * 0.014, -0.082, 0.082) * t.settle;
        }
        ((x.lag += (M - x.lag) * (1 - Math.exp(-22 * v))), x.frame.copy(i));
      }
      x.hand.rotateX(x.lag).rotateZ(x.sign * x.lag * 0.39);
    }
    v > 0 && (p = !0);
  }
  return { restore: d, reset: h, apply: m };
}
const o1 = [
    'sway',
    'rise',
    'hipYaw',
    'hipRoll',
    'chestYaw',
    'chestRoll',
    'lean',
    'nod',
    'kneeL',
    'kneeR',
    'swingL',
    'swingR',
    'liftL',
    'liftR',
  ],
  d2 = [
    'advance',
    'bank',
    'bendL',
    'bendR',
    'sweepL',
    'sweepR',
    'shoulderL',
    'shoulderR',
    'clearL',
    'clearR',
    'pitchL',
    'pitchR',
  ],
  kr = [...o1, ...d2];
function U0(e) {
  return e.walk.curves.advance && e.run.curves.advance ? kr.length : o1.length;
}
function $1(e, t, o) {
  const c = (t - Math.floor(t)) * e.length,
    s = Math.floor(c),
    a = e.length,
    i = e[s],
    n = e[(s + 1) % a],
    r = c - s;
  if (!o) return ie.lerp(i, n, r) * 1e-4;
  const p = (n - e[(s + a - 1) % a]) * 0.5,
    f = (e[(s + 2) % a] - i) * 0.5;
  return (i + (n - i) * r * r * (3 - 2 * r) + r * (1 - r) * ((1 - r) * p - r * f)) * 1e-4;
}
function h2(e, t, o, c, s = !1) {
  for (const a of s && U0(e) === kr.length ? kr : o1) {
    const i = $1(e.walk.curves[a], t, s),
      n = $1(e.run.curves[a], t, s);
    c[a] = ie.lerp(i, n, o);
  }
  return c;
}
const Kn = (e) => ie.clamp(e ?? 1, 0, 1);
function m2(e) {
  const t = new B(),
    o = new B(),
    c = { yaw: 0, pitch: 0 };
  let s = !1;
  function a(n, r = 0) {
    ((s = !!n), s && (t.copy(n), (t.y += r)));
  }
  function i(n, r, p, f) {
    let l = 0,
      d = 0;
    if (s && !f && p !== 'hit' && p !== 'spin' && p !== 'dash') {
      e.worldToLocal(o.copy(t)).sub(n);
      const m = Math.hypot(o.x, o.z),
        u = Math.atan2(o.x, o.z),
        v = (1 - ie.smoothstep(Math.abs(u), 0.8, 1.7)) * ie.smoothstep(m, 0.14, 0.5);
      ((l = v * ie.clamp(u, -0.8, 0.8) * 0.54), (d = -v * ie.clamp(Math.atan2(o.y, m), -0.54, 0.44) * 0.6));
    }
    const h = 1 - Math.exp(-r * 12);
    return ((c.yaw += (l - c.yaw) * h), (c.pitch += (d - c.pitch) * h), c);
  }
  return {
    angles: c,
    set: a,
    advance: i,
    reset() {
      ((s = !1), (c.yaw = c.pitch = 0));
    },
  };
}
function v2(e, t) {
  const o = new qo(),
    c = new xe(),
    s = new B(),
    a = new B(),
    i = new xe(),
    n = {};
  for (const f of t) f.goal = { point: new B(), rotation: new xe(), bend: new B() };
  const r = (f, l, d) => (d ? f.copy(l).applyMatrix4(o) : f.copy(l)),
    p = (f, l, d) => (d ? f.multiplyQuaternions(c, l).normalize() : f.copy(l).normalize());
  return (f) => {
    if (!f) return null;
    const l = f.space === 'world';
    ((l ||
      t.some((d) => {
        var h;
        return ((h = f[d.key]) == null ? void 0 : h.space) === 'world';
      })) &&
      (e.updateWorldMatrix(!0, !1), o.copy(e.matrixWorld).invert(), e.getWorldQuaternion(c).invert()),
      (n.lookWeight = Kn(f.lookWeight)),
      (n.look = f.look && n.lookWeight ? r(s, f.look, l) : null),
      (n.chest = f.chest ? p(i, f.chest, l) : null),
      (n.pelvis = f.pelvis ? r(a, f.pelvis, l) : null),
      (n.weightL = f.weightL == null ? null : Kn(f.weightL)),
      (n.followRest = f.followRest),
      (n.capture = f.capture == null ? null : Kn(f.capture)));
    for (const { key: d, goal: h } of t) {
      const m = f[d];
      if (((n[d] = null), !m || !(h.weight = Kn(m.weight)))) continue;
      const u = m.space ? m.space === 'world' : l;
      ((h.position = m.position ? r(h.point, m.position, u) : null),
        (h.orientation = m.orientation ? p(h.rotation, m.orientation, u) : null),
        (h.pole = m.pole ? r(h.bend, m.pole, u) : null),
        (n[d] = h));
    }
    return n;
  };
}
const { clamp: F1, lerp: g2, smoothstep: j1 } = ie,
  ma = () => new B();
function q1(e, t, o) {
  const [c, s, a] = t.articulation.soleBounds,
    i = ma(),
    n = ma(),
    r = ma(),
    p = ma(),
    f = ma(),
    l = { heel: i, toe: n, point: ma(), contact: 0, front: 0, load: 0 };
  function d(h, m) {
    return (h.set(0, -t.sole, m).applyQuaternion(e.q).add(e.p).add(p), 1 - j1(h.y, 0.003, 0.023));
  }
  return (
    (l.measure = (h, m, u) => {
      (f.set(c, 0, 0).applyQuaternion(e.q), p.copy(f).multiplyScalar(-F1(f.y / 0.006, -1, 1)));
      const v = d(i, s),
        g = d(n, a);
      ((l.contact = Math.max(v, g)), r.subVectors(n, i).setY(0));
      const y = F1(p.subVectors(h, i).dot(r) / Math.max(1e-6, r.lengthSq()), 0.08, 0.92),
        b = ((m + (o < 0 ? 0.5 : 0)) % 1) - 0.5,
        w = u ? g2(y, j1(b, -0.21, 0.21), 0.71) : y,
        k = g * w,
        z = v * (1 - w);
      return ((l.front = k + z > 0 ? k / (k + z) : 0), l.point.lerpVectors(i, n, l.front).setY(0), l.contact);
    }),
    l
  );
}
const { clamp: L1, smoothstep: T1 } = ie;
function y2(e, t, o) {
  const c = Object.entries(t.mass).map(([P, S]) => [e[P].p, S]);
  if (o) for (const [P, S] of Object.entries(o.loads)) c.push([e[P].p, S]);
  const s = c.reduce((P, [, S]) => P + S, 0),
    a = [e.FootL.p, e.FootR.p],
    i = t.sole,
    n = new B(),
    r = new B(),
    p = new B(),
    f = new B(),
    l = new B(),
    d = new B(),
    h = new B(),
    m = new B(),
    u = { center: l, support: d, shift: h, left: 0, right: 0, grounded: !1 },
    v = o ? { L: q1(e.FootL, t, 1), R: q1(e.FootR, t, -1) } : null,
    g = new B(),
    y = new B(),
    b = new B();
  let w = !1,
    k = 0,
    z = !1;
  v && ((u.feet = v), (u.projected = b));
  function x() {
    l.setScalar(0);
    for (const [F, j] of c) l.addScaledVector(F, j / s);
    let P, S;
    (v
      ? (b.copy(l).addScaledVector(y, 0.048),
        (P = v.L.measure(b, k, z)),
        (S = v.R.measure(b, k, z)),
        n.copy(v.L.point),
        r.copy(v.R.point))
      : (n.copy(a[0]),
        r.copy(a[1]),
        (P = 1 - T1(n.y - i, 0.004, 0.025)),
        (S = 1 - T1(r.y - i, 0.004, 0.025))),
      p.subVectors(n, r).setY(0));
    const $ = L1(f.subVectors(v ? b : l, r).dot(p) / Math.max(1e-5, p.lengthSq()), 0, 1),
      A = P + S;
    if (((u.grounded = A > 0.05), !u.grounded)) ((u.left = u.right = 0), d.copy(l).setY(0));
    else {
      const F = P * (0.02 + $),
        j = S * (1.02 - $);
      ((u.left = F / (F + j)), (u.right = 1 - u.left), d.lerpVectors(r, n, u.left).setY(0));
    }
    return (v && ((v.L.load = u.left), (v.R.load = u.right)), u);
  }
  function M(P, S, $, A, F, j) {
    if (
      ((k = F),
      (z = !!S),
      x(),
      v &&
        (w &&
          P > 0 &&
          (f.subVectors(l, g).setY(0).divideScalar(P).clampLength(0, 1.45), y.lerp(f, 1 - Math.exp(-P * 14))),
        g.copy(l),
        (w = !0)),
      m.setScalar(0),
      u.grounded)
    ) {
      const q = Math.abs(u.left - u.right),
        L = v ? Math.min(v.L.contact, v.R.contact) > 0.22 : Math.max(n.y, r.y) < i + 0.025;
      (Number.isFinite($) && L && d.lerpVectors(r, n, L1($, 0, 1)), m.subVectors(d, l));
      const I = Number.isFinite($) ? 1 : 0;
      ((m.x *= 0.15 + 0.11 * q + 0.29 * I), (m.z *= 0.15 - 0.09 * S + 0.17 * I));
      const C = I ? Math.abs($ - 0.5) * 2 : 0;
      ((m.y = -A * (0.012 * q + 0.057 * C)),
        v &&
          (j && L && ((m.x = (d.x - l.x) * o.pressure), (m.y -= 0.024 * C * A)),
          (m.x -= y.x * (z ? 0.009 : 0.016)),
          (m.z -= y.z * 0.009)),
        v && j && L
          ? m.clampLength(0, A * (0.06 + 0.21 * C))
          : m.clampLength(0, A * (0.045 + 0.12 * C)).multiplyScalar(t.balance));
    }
    return (h.lerp(m, 1 - Math.exp(-P * 15)), h);
  }
  return {
    request: M,
    measure: x,
    state: u,
    reset() {
      (h.setScalar(0), y.setScalar(0), (w = !1), (u.left = u.right = 0), (u.grounded = !1));
    },
  };
}
const Be = () => new B(),
  vi = () => new xe(),
  { clamp: Ka } = ie;
function w2(e, t, o, c) {
  if (!t) return null;
  const s = { panels: 0, lift: 0, clearance: 0, penetration: 0, probes: 0, items: [], deflection: 0 },
    a = {};
  for (const b of ['L', 'R']) {
    const w = e['Hip' + b],
      k = e['Knee' + b],
      z = e['Foot' + b],
      x = w.position,
      M = Be(),
      P = Be(),
      S = Be();
    a[b] = {
      lines: [
        { p: x, d: M, r: t.radii[0] },
        { p: P, d: S, r: t.radii[1] },
      ],
      update() {
        (M.copy(k.position).applyQuaternion(w.quaternion),
          P.addVectors(x, M),
          S.copy(z.position).applyQuaternion(k.quaternion).applyQuaternion(w.quaternion));
      },
    };
  }
  const i = Be(),
    n = Be(),
    r = Be(),
    p = vi(),
    f = vi(),
    l = t.panels.map((b) => {
      const w = e[b.joint],
        k = e[b.hem],
        z = Be().fromArray(b.normal),
        x = Be().crossVectors(Be().set(0, -1, 0), z),
        M = b.legs.split('').flatMap((N) => a[N].lines);
      o.add(w).add(k);
      function P(N) {
        const R = [];
        for (let V = 0; V < N.length; V += 5) {
          const O = Be().fromArray(N, V).multiplyScalar(1e-4),
            T = N[V + 3] * 1e-4,
            D = N[V + 4] * 1e-4;
          R.push({ bind: O, w: T, h: D, upper: Be().subVectors(O, w.position), p: Be() });
        }
        return ((s.probes += R.length), R);
      }
      const S = P(b.points),
        $ = c && b.contact ? S.concat(P(b.contact)) : S,
        A = Be(),
        F = Be();
      function j(N) {
        (A.copy(z).applyQuaternion(w.quaternion),
          f.multiplyQuaternions(w.quaternion, k.quaternion),
          F.copy(z).applyQuaternion(f));
        for (const { bind: R, w: V, h: O, upper: T, p: D } of N)
          (i.copy(T).applyQuaternion(w.quaternion).add(w.position),
            D.copy(R)
              .multiplyScalar(1 - V - O)
              .addScaledVector(i, V),
            O > 0 &&
              (n.copy(T).sub(k.position).applyQuaternion(k.quaternion).add(k.position),
              n.applyQuaternion(w.quaternion).add(w.position),
              D.addScaledVector(n, O)));
      }
      const q = Be();
      let L = 0,
        I = 0,
        C = !1;
      function U(N) {
        j(S);
        let R = 0,
          V = 0;
        for (const { upper: D, p: _, h: E } of S) {
          const Y = -D.y;
          if (Y < 0.081) continue;
          const K = E > 0.5 ? F : A;
          for (const { p: G, d: H, r: X } of M) {
            (q.subVectors(_, G), q.addScaledVector(H, -Ka(q.dot(H) / H.lengthSq(), 0.09, 1)));
            const J = q.dot(K),
              ee = X * X - (q.lengthSq() - J * J);
            if (ee <= -0.006 || J >= X) continue;
            const pe = ie.smoothstep(ee, -0.006, 6e-4),
              Z = (Math.sqrt(Math.max(0, ee)) - J) * pe;
            if (Z <= 0) continue;
            const oe = Math.atan2(Z, Y);
            E < 0.65 ? (R = Math.max(R, oe)) : (V = Math.max(V, oe));
          }
        }
        const O = Math.min(b.limit, Math.max(R, V * 0.58)),
          T = Ka((V - O) * 1.93, 0, 0.34);
        ((L = C ? Ka(O, L * Math.exp(-19 * N), L + N * 7) : O),
          (I = C ? Ka(T, I * Math.exp(-16 * N), I + N * 9) : T),
          (C = !0),
          (L > 1e-5 || I > 1e-5) &&
            (w.quaternion.multiply(p.setFromAxisAngle(x, L)),
            k.quaternion.multiply(p.setFromAxisAngle(x, I)),
            s.panels++),
          ($ !== S || L > 1e-5 || I > 1e-5) && j($));
      }
      return {
        joint: b.joint,
        resolve: U,
        normal: z,
        outward: A,
        samples: $,
        reset() {
          ((L = I = 0), (C = !1));
        },
      };
    }),
    d = t.items.map((b) => {
      const w = e[b.joint],
        k = b.surface.map((A) => l.find((F) => F.joint === A));
      o.add(w);
      const z = (c == null ? void 0 : c.clearance) ?? 0.002,
        x = b.spheres.map(([A, F, j, q]) => ({
          offset: Be().set(A, F, j),
          center: Be(),
          r: q,
          square: (q + z) ** 2,
        })),
        M = b.pivot && Be().fromArray(b.pivot),
        P = Be().set(0, -1, 0).cross(k[0].normal),
        S = { name: b.joint, bulbs: x, shift: 0, gap: 0, nearest: Be() };
      s.items.push(S);
      function $(A) {
        const F = k[0];
        if ((r.copy(F.outward).lerp(F.normal, 0.24).normalize(), M)) {
          i.copy(M).applyQuaternion(w.quaternion);
          const q = Math.acos(Ka(F.normal.dot(F.outward), -1, 1)),
            L = c ? 0.18 + 0.61 * q : 0.52 + 0.57 * q;
          (w.quaternion.premultiply(p.setFromAxisAngle(P, L)),
            w.position.add(i).sub(i.copy(M).applyQuaternion(w.quaternion)));
        }
        for (const q of x) q.center.copy(q.offset).applyQuaternion(w.quaternion).add(w.position);
        let j = 0;
        for (const { samples: q } of k)
          for (const { p: L } of q)
            for (const { center: I, square: C } of x) {
              i.subVectors(L, I);
              const U = i.dot(r),
                N = C - (i.lengthSq() - U * U);
              N > 0 && (j = Math.max(j, U + Math.sqrt(N)));
            }
        ((S.shift = Math.min(b.limit, Math.max(j, S.shift * Math.exp(-18 * A)))),
          w.position.addScaledVector(r, S.shift));
        for (const { center: q } of x) q.addScaledVector(r, S.shift);
        S.gap = 1 / 0;
        for (const { samples: q } of k)
          for (const { p: L } of q)
            for (const { center: I, r: C } of x) {
              const U = L.distanceTo(I) - C;
              U < S.gap && ((S.gap = U), S.nearest.copy(L));
            }
        ((s.lift = Math.max(s.lift, S.shift)),
          (s.clearance = Math.min(s.clearance, S.gap)),
          (s.penetration = Math.max(s.penetration, j - S.shift)));
      }
      return {
        resolve: $,
        reset() {
          S.shift = S.gap = 0;
        },
      };
    }),
    h = Be(),
    m = Be(),
    u = Be(),
    v = vi(),
    g = { L: 0, R: 0 };
  function y(b, w, k, z, x) {
    const M = z === 'L' ? 1 : -1;
    (v.copy(k.q).invert(), h.subVectors(w.p, k.p).applyQuaternion(v), u.copy(h));
    for (const P of s.items)
      for (const { center: S, r: $ } of P.bulbs) {
        m.subVectors(h, S);
        const A = $ + c.palmRadius,
          F = 0.115,
          j = M * m.x,
          q = m.y * m.y + m.z * m.z;
        if (j < -0.07 || q > (A + F) ** 2) continue;
        const L = Math.sqrt(Math.max(0, (A + 0.062) ** 2 - q * 0.57)),
          I = 1 - ie.smoothstep(Math.sqrt(q), A * 0.83, A + F),
          C = Math.max(0, L - j) * I * ie.smoothstep(j, -0.07, -0.025);
        h.x += M * C;
      }
    return (
      m.subVectors(h, u).clampLength(0, 0.15),
      (m.x = M * Math.max(M * m.x, g[z] * Math.exp(-x * 17))),
      (g[z] = Math.abs(m.x)),
      (s.deflection = Math.max(s.deflection, m.length())),
      m.lengthSq() < 1e-9 ? !1 : (b.target.add(m.applyQuaternion(k.q)), !0)
    );
  }
  return {
    state: s,
    avoid: y,
    release(b) {
      g[b] = 0;
    },
    reset() {
      g.L = g.R = 0;
      for (const b of l) b.reset();
      for (const b of d) b.reset();
      s.panels = s.lift = s.clearance = s.penetration = s.deflection = 0;
    },
    apply(b) {
      ((s.panels = s.lift = s.penetration = s.deflection = 0),
        (s.clearance = d.length ? 1 / 0 : 0),
        a.L.update(),
        a.R.update());
      for (const w of l) w.resolve(b);
      for (const w of d) w.resolve(b);
    },
  };
}
const { clamp: Gn, smoothstep: x2 } = ie,
  b2 = ['L', 'R'],
  gi = new B(0, 1, 0),
  Ga = new B(1, 0, 0),
  k2 = new B(0, 0, 1);
function M2(e, t) {
  const o = {};
  for (const [l, , d] of t.joints) o[l] = new B(...d);
  const c = new xe(),
    s = new xe(),
    a = new xe(),
    i = new xe(),
    n = new B(),
    r = new B();
  function p(l, d, h) {
    return l.quaternion.identity().slerp(d, h);
  }
  function f(l, d, h, m) {
    const u = e[l];
    (u.position.copy(o[l]).applyQuaternion(c.copy(h).invert().multiply(d)),
      u.quaternion.copy(h).invert().multiply(a.identity().slerp(d, m)),
      h.copy(a));
  }
  return function (d) {
    const h = e.Spine.quaternion,
      m = e.Neck.quaternion,
      u = e.Head.quaternion;
    (s.identity(),
      f('Lumbar', h, s, 0.42),
      f('MidSpine', h, s, 0.76),
      f('Thoracic', h, s, 1),
      e.Sternum.quaternion.setFromAxisAngle(Ga, -0.16 * h.x + 0.08 * m.x),
      s.copy(p(e.LowerNeck, m, 0.56)),
      f('UpperNeck', m, s, 1),
      e.UpperNeck.quaternion.multiply(a.identity().slerp(u, 0.21)));
    const v = Gn(u.y * 0.34 + ((d == null ? void 0 : d.glance) || 0), -0.104, 0.104);
    for (const g of b2) {
      const y = g === 'L' ? 1 : -1;
      e['Eye' + g].quaternion
        .setFromAxisAngle(gi, v)
        .multiply(a.setFromAxisAngle(Ga, Gn(u.x * 0.23, -0.045, 0.045)));
      const b = e['Shoulder' + g].quaternion,
        w = e['Arm' + g].quaternion;
      (r.set(0, -1, 0).applyQuaternion(w),
        p(e['Scapula' + g], b, 0.72)
          .multiply(a.setFromAxisAngle(gi, -y * 0.14 * r.z))
          .multiply(a.setFromAxisAngle(k2, y * 0.11 * (1 + r.y))));
      const k = e['roll' + g].quaternion;
      (p(e['InnerRoll' + g], k, 1 / 3), p(e['OuterRoll' + g], k, 2 / 3));
      const z = e['Hip' + g],
        x = e['Knee' + g],
        M = e['Foot' + g];
      (p(e['HipSocket' + g], z.quaternion, 0.46),
        n
          .copy(M.position)
          .applyQuaternion(x.quaternion)
          .add(x.position)
          .applyQuaternion(z.quaternion)
          .add(z.position)
          .applyQuaternion(e.Pelvis.quaternion)
          .add(e.Pelvis.position),
        i.copy(e.Pelvis.quaternion).multiply(z.quaternion).multiply(x.quaternion).multiply(M.quaternion));
      const P = r.set(0, 0, 1).applyQuaternion(i).y,
        S = x2(n.y - t.sole, 0.002, 0.049),
        $ = S * Gn(0.048 - 0.64 * P, 0, 0.46);
      (e['Heel' + g].quaternion.setFromAxisAngle(Ga, S * Gn(0.21 * P, -0.09, 0.1)),
        e['Ball' + g].quaternion
          .setFromAxisAngle(Ga, -$ * 0.73)
          .multiply(a.setFromAxisAngle(gi, S * ((d == null ? void 0 : d.feet) || 0) * 0.18)),
        e['Toe' + g].quaternion.setFromAxisAngle(Ga, -$ * 0.27));
    }
  };
}
const { clamp: z2, smoothstep: R1 } = ie,
  V1 = ['eyes', 'head', 'neck', 'chest', 'pelvis', 'feet'];
function S2(e, t) {
  const o = {},
    c = {};
  function s() {
    for (const i of V1) o[i] = c[i] = 0;
    o.glance = 0;
  }
  s();
  function a(i, n, r, p, f) {
    const l = n === 'move',
      d = n === 'spin' || n === 'hit' ? 0 : Math.atan2(Math.sin(f), Math.cos(f)),
      m = (p && r < 1 ? R1(r, 0, p * 0.58) * (1 - R1(r, p * 0.58, 1)) : 0) * (n === 'attack2' ? -1 : 1),
      u = z2(d * t, -0.41, 0.41) + m * e.anticipation,
      v = p ? e.action : l ? e.travel : 1;
    for (const [g, y] of V1.entries()) {
      const b = (1678 * v) / e.response[g],
        w = o[y] - u,
        k = c[y],
        z = (k + b * w) * i,
        x = Math.exp(-b * i);
      ((o[y] = u + (w + z) * x), (c[y] = (k - b * z) * x));
    }
    return ((o.glance = (o.eyes - o.head) * 0.66), o);
  }
  return { advance: a, reset: s, angles: o };
}
function P2(e, t, o) {
  const c = new Map(),
    s = new B(),
    a = new B(),
    i = new B();
  function n(p, f) {
    c.set(p, (l) => e[f].getWorldPosition(l));
  }
  function r(p, f, l, d) {
    c.set(p, (h) => {
      (e[f].getWorldPosition(s), e[l].getWorldPosition(h), e[d].getWorldPosition(a).sub(s));
      const m = a.length();
      return (
        a.normalize(),
        i.subVectors(h, s),
        i.addScaledVector(a, -i.dot(a)),
        i.lengthSq() > 1e-5 * m * m && h.addScaledVector(i.normalize(), 0.16 * m),
        h
      );
    });
  }
  (n('sternum', 'Sternum'), c.set('centerOfMass', (p) => e.Root.localToWorld(p.copy(o.center))));
  for (const p of ['L', 'R']) {
    for (const f of ['Eye', 'Scapula', 'Elbow', 'Knee', 'Palm', 'Heel', 'Ball', 'Toe'])
      n(f.toLowerCase() + p, f + p);
    (n('wrist' + p, 'Hand' + p),
      r('elbowGuide' + p, 'Arm' + p, 'Elbow' + p, 'Hand' + p),
      r('kneeGuide' + p, 'Hip' + p, 'Knee' + p, 'Foot' + p));
  }
  for (const [p, [f, l]] of Object.entries(t.tips || {})) {
    const d = new B().fromArray(l);
    c.set(p, (h) => e[f].localToWorld(h.copy(d)));
  }
  return c;
}
const Qt = () => new B(),
  to = () => new xe(),
  C1 = ['L', 'R'],
  { clamp: va, smoothstep: yi } = ie;
function A2(e, t, o, c, s) {
  const a = t == null ? void 0 : t.body;
  if ((a == null ? void 0 : a.version) !== 1) return null;
  const i = { ...e };
  for (const [Z, oe] of Object.entries(a.joints || {})) i[Z] = e[oe];
  const n = I0(i.Root),
    r = {},
    p = [],
    f = new Set(),
    l = (Z) => (r[Z] ??= n.frame(i[Z])),
    d = l('Pelvis'),
    h = l('Spine'),
    m = l('Neck'),
    u = l('Head');
  for (const Z of Object.keys(a.mass)) l(Z);
  function v(Z, oe) {
    const ce = (oe ? 'Hand' : 'Foot') + Z,
      be = l((oe ? 'Arm' : 'Hip') + Z),
      Ve = l((oe ? 'Elbow' : 'Knee') + Z),
      Ke = l(ce),
      ae = oe ? l('roll' + Z) : null,
      Le = oe ? i['Fold' + Z] : null,
      tt = Gf(be, Ve, Ke, ae, Le);
    (p.push({ id: Z, key: ce, hand: oe, link: tt, locked: !0, restPoint: Qt(), restRotation: to() }),
      f.add(be.bone).add(Ve.bone).add(Ke.bone),
      Le && f.add(Le));
  }
  for (const Z of C1) (v(Z, !1), v(Z, !0));
  const g = v2(i.Root, p),
    y = c && m2(i.Root);
  if (c) for (const Z of Object.keys(c.loads)) l(Z);
  const b = i.KneeL.position.length() + i.FootL.position.length(),
    w = y2(r, a, c),
    k = w2(i, a.garment, f, c);
  if (c && k) for (const Z of C1) l('Palm' + Z);
  const z = {
      balance: w.state,
      cloth: k == null ? void 0 : k.state,
      capture: 0,
      take: '',
      clip: 'idle',
      phase: 0,
      reach: 1,
      error: 0,
      channels: c ? U0(a.cycles) : 14,
      errors: {},
      targets: Object.fromEntries(p.map(({ key: Z, link: oe }) => [Z, oe.target])),
    },
    x = a.articulation;
  y && (z.focus = y.angles);
  const M = x && M2(i, x),
    P = x && S2(x, t.lead);
  if (x) {
    z.turn = P.angles;
    for (const [Z] of x.joints) f.add(i[Z]);
  }
  f.add(i.Pelvis).add(i.Spine).add(i.Neck).add(i.Head);
  const S = Array.from(f, (Z) => ({ bone: Z, r: to(), p: Qt() }));
  let $ = !1,
    A = null,
    F = 0;
  function j() {
    if ($) {
      for (const { bone: Z, p: oe, r: ce } of S) (Z.position.copy(oe), Z.quaternion.copy(ce));
      $ = !1;
    }
  }
  function q() {
    (j(),
      w.reset(),
      k == null || k.reset(),
      P == null || P.reset(),
      y == null || y.reset(),
      (A = null),
      (F = 0));
    for (const { key: Z } of p) z.errors[Z] = 0;
    ((z.capture = z.error = 0), (z.take = ''), (z.reach = 1));
  }
  const L = Qt(),
    I = Qt(),
    C = to(),
    U = to(),
    N = to(),
    R = to(),
    V = to(),
    O = to(),
    T = to(),
    D = new Er(0, 0, 0, 'YXZ'),
    _ = Qt(),
    E = Qt(),
    Y = Qt(),
    K = {},
    G = Qt().set(0, 1, 0),
    H = Qt(),
    X = Qt();
  function J(Z) {
    (d.bone.position.lerpVectors(L, I, Z),
      d.bone.quaternion.slerpQuaternions(C, U, Z),
      d.read(),
      h.rotate(O.slerpQuaternions(N, R, Z)));
    let oe = !0;
    for (const ce of p) {
      const { upper: be } = ce.link;
      (ce.hand && be.parent.read(), be.read(), ce.locked && !ce.link.reachable() && (oe = !1));
    }
    return oe;
  }
  function ee(Z, oe, ce, be, Ve, Ke = 0) {
    var Ee, gt, yt;
    if (Z > 0.17) {
      (q(), s == null || s.reset(), (z.clip = oe));
      return;
    }
    if (oe === 'fall') {
      if ((s == null || s.reset(), q(), (z.clip = oe), o != null && o.fall && M)) {
        for (const { bone: de, p: he, r: ke } of S) (he.copy(de.position), ke.copy(de.quaternion));
        (($ = !0), M());
      }
      return;
    }
    for (const { bone: de, p: he, r: ke } of S) (he.copy(de.position), ke.copy(de.quaternion));
    $ = !0;
    const ae = g(A);
    n.update();
    for (const { link: de, hand: he, key: ke } of p)
      de.capture(!!(o != null && o[oe]) && he && !(ae != null && ae[ke]));
    const Le = oe === 'move',
      tt = Le ? (be > 0.5 ? 'run' : 'walk') : oe;
    z.clip = tt;
    const Q = a.cycles;
    F += ((Le ? 1 : 0) - F) * (1 - Math.exp(-Z * (Le ? 19 : 32)));
    const le = (z.capture = F * ((ae == null ? void 0 : ae.capture) ?? a.capture));
    ((z.take = le > 0.005 ? Q[be > 0.5 ? 'run' : 'walk'].credit : ''), (z.phase = ce));
    const W = h2(Q, ce, be, K, !!c),
      ne = c && W.advance != null && le > 1e-5,
      ue = a.contact[oe],
      ve = P == null ? void 0 : P.advance(Z, oe, Ve, ue, Ke);
    let Fe = ae == null ? void 0 : ae.weightL;
    if (Fe == null && ue && oe !== 'dash' && oe !== 'spin' && Ve < 1) {
      const de = yi(Ve, ue * 0.3, ue),
        he = 1 - yi(Ve, ue, 1);
      Fe = 0.5 + (r.FootL.p.z >= r.FootR.p.z ? 1 : -1) * (de * 0.52 - 0.21) * he;
    }
    const Ue = w.request(Z, Le ? 1 : 0, Fe, b, ce, (ae == null ? void 0 : ae.weightL) != null);
    if (
      (L.copy(d.bone.position),
      I.copy(L).add(Ue),
      (I.x += le * (W.sway * b - 0.31 * L.x)),
      (I.y += le * va(W.rise * b * 0.48, -0.034, 0.034)),
      ne && (I.z += le * va(W.advance * b, -0.024, 0.024)),
      ae != null && ae.pelvis && I.copy(ae.pelvis),
      C.copy(d.bone.quaternion),
      U.copy(C).multiply(T.setFromEuler(D.set(0, le * W.hipYaw * 0.52, le * W.hipRoll * 0.68 - Ue.x * 0.73))),
      N.copy(h.q),
      R.copy(N).multiply(
        T.setFromEuler(
          D.set(
            le * W.lean * 0.88 - Ue.z * 0.5,
            le * W.chestYaw * 0.38,
            le * W.chestRoll * 0.72 + Ue.x * 0.54,
          ),
        ),
      ),
      V.copy(u.q).multiply(T.setFromEuler(D.set(le * W.nod, 0, ne ? -le * W.bank * 0.48 : 0))),
      ve &&
        (U.multiply(T.setFromEuler(D.set(0, 0.19 * ve.pelvis, 0))),
        R.multiply(T.setFromEuler(D.set(0, 0.39 * ve.chest, -0.058 * ve.chest))),
        V.multiply(T.setFromEuler(D.set(0, ve.head, -0.14 * ve.neck)))),
      y)
    ) {
      const de = y.advance(u.p, Z, oe, !!(ae != null && ae.look));
      if (!(ae != null && ae.look) && (de.yaw || de.pitch)) {
        const { yaw: he, pitch: ke } = de;
        (V.premultiply(T.setFromEuler(D.set(ke, he, 0))),
          R.premultiply(T.setFromEuler(D.set(ke * 0.22, he * c.turn, 0))),
          U.premultiply(T.setFromAxisAngle(G, he * 0.1)));
      }
    }
    if ((ae != null && ae.chest && R.copy(ae.chest).normalize(), c && ae != null && ae.look && !ae.chest)) {
      _.subVectors(ae.look, u.p);
      const de = va(Math.atan2(_.x, _.z), -1.09, 1.09) * c.turn * ae.lookWeight;
      (R.premultiply(T.setFromAxisAngle(G, de)), U.premultiply(T.setFromAxisAngle(G, de * 0.36)));
    }
    Y.setScalar(0);
    let Ae = 0;
    for (const de of p) {
      const { link: he, id: ke, key: Ft, hand: po } = de,
        ot = ae == null ? void 0 : ae[Ft];
      if (ne && Le && !po && !ot) {
        const pa = yi(he.target.y - a.sole, 0.016, 0.11) * le,
          Ge = Math.max(0, b - he.upper.p.distanceTo(he.target));
        ((he.target.y += pa * va(W['clear' + ke] * b * 0.19, -Math.min(0.026, Ge * 0.8), 0.044)),
          he.orientation.multiply(T.setFromEuler(D.set(pa * W['pitch' + ke] * 0.22, 0, 0))));
      }
      if (!po && !ot && ((x != null && x.flight.includes(tt)) || (ne && Le))) {
        const [pa, Ge, fi] = x.soleBounds,
          To = _.set(0, 1, 0).applyQuaternion(O.copy(he.orientation).invert()),
          Qn = a.sole * To.y + pa * Math.abs(To.x) - Math.min(Ge * To.z, fi * To.z);
        he.target.y = Math.max(he.target.y, Qn);
      }
      const Bn = po && t.free[ke].includes(tt);
      ((de.follow =
        po && ae != null && ae.followRest && oe === 'idle'
          ? (Ee = a.rest) == null
            ? void 0
            : Ee[ke]
          : null),
        (de.locked = !Bn && !(ot != null && ot.position) && !de.follow),
        Bn &&
          (E.set(0, W['lift' + ke] * b * 0.8, W['swing' + ke] * b * 0.53),
          he.target.addScaledVector(E, le),
          ne &&
            (E.set(W['sweep' + ke], W['shoulder' + ke], 0),
            he.target.addScaledVector(E, le * b * 0.73),
            X.subVectors(he.target, he.upper.p).normalize(),
            he.target.addScaledVector(X, -le * b * 0.115 * W['bend' + ke]))),
        de.follow && (de.restPoint.copy(he.target), de.restRotation.copy(he.orientation)),
        ot != null && ot.position && (he.target.lerp(ot.position, ot.weight), Y.add(he.pull(E)), Ae++),
        ot != null && ot.orientation && he.orientation.slerp(ot.orientation, ot.weight).normalize());
    }
    if (c && Ae && !ae.pelvis) {
      H.copy(I);
      for (let de = 0; de < 4; de++) {
        (J(1), Y.setScalar(0));
        for (const { link: he, key: ke, hand: Ft } of p)
          (gt = ae[ke]) != null && gt.position && Y.add(he.pull(E, Ft ? 0.018 * ae[ke].weight : 0));
        if (Y.lengthSq() < 1e-10) break;
        I.addScaledVector(Y, 1 / Ae)
          .sub(H)
          .clampLength(0, c.assist * b)
          .add(H);
      }
    } else (ae != null && ae.pelvis) || I.add(Y.clampLength(0, 0.11 * b));
    if (((z.reach = 1), !J(1))) {
      let de = 0,
        he = 1;
      for (let ke = 0; ke < 9; ke++) {
        const Ft = (de + he) / 2;
        J(Ft) ? (de = Ft) : (he = Ft);
      }
      (J(de), (z.reach = de));
    }
    z.error = 0;
    for (const {
      link: de,
      id: he,
      key: ke,
      hand: Ft,
      locked: po,
      follow: ot,
      restPoint: Bn,
      restRotation: pa,
    } of p) {
      const Ge = ae == null ? void 0 : ae[ke];
      if (ot) {
        const Qn = ot === 'chest';
        (T.copy(Qn ? N : C)
          .invert()
          .premultiply(Qn ? h.q : d.q),
          de.target.copy(Bn).sub(L).applyQuaternion(T).add(d.p),
          de.orientation.multiplyQuaternions(T, pa),
          Ge != null && Ge.position && de.target.lerp(Ge.position, Ge.weight),
          Ge != null && Ge.orientation && de.orientation.slerp(Ge.orientation, Ge.weight));
      }
      const fi = ne
          ? le *
            (W['sweep' + he] * 1.9 + (he === 'L' ? 1 : -1) * (W['bend' + he] * 0.21 + W['shoulder' + he] * 3))
          : 0,
        To = de.solve(
          Ge == null ? void 0 : Ge.pole,
          Ft ? fi : le * W['knee' + he] * 1.6,
          Ge == null ? void 0 : Ge.weight,
        );
      ((z.errors[ke] = To),
        (po || ot || ((yt = ae == null ? void 0 : ae[ke]) != null && yt.position)) &&
          (z.error = Math.max(z.error, To)));
    }
    if ((m.read(), u.read(), ae != null && ae.look)) {
      _.subVectors(ae.look, u.p);
      const de = va(Math.atan2(_.x, _.z), -1.09, 1.09),
        he = va(-Math.atan2(_.y, Math.hypot(_.x, _.z)), -0.57, 0.64);
      V.slerp(O.setFromEuler(D.set(he, de, 0)), ae.lookWeight);
    }
    if (
      (T.copy(u.q).invert().premultiply(V),
      O.identity().slerp(T, 0.41).multiply(m.q),
      ve && !(ae != null && ae.look) && O.multiply(T.setFromEuler(D.set(0, 0.41 * (ve.neck - ve.head), 0))),
      m.rotate(O),
      u.rotate(V),
      M == null || M(ve),
      n.update(),
      s == null || s.apply(Z, oe),
      k == null || k.apply(Z),
      c && k)
    ) {
      for (const { hand: de, key: he, id: ke, link: Ft, locked: po } of p)
        if (de) {
          if (po || (ae != null && ae[he]) || !t.free[ke].includes(tt)) {
            k.release(ke);
            continue;
          }
          k.avoid(Ft, r['Palm' + ke], d, ke, Z) && (z.errors[he] = Ft.solve());
        }
      n.update();
    }
    w.measure();
  }
  const pe = x && P2(i, x, w.state);
  return {
    restore: j,
    reset: q,
    apply: ee,
    state: z,
    points: pe,
    setFocus: y == null ? void 0 : y.set,
    setTargets(Z) {
      A = Z;
    },
  };
}
var g0;
const $2 =
  new URLSearchParams((g0 = globalThis.location) == null ? void 0 : g0.search).get('bodies') === 'original';
function F2(e, t) {
  return (!$2 && Lf(e)) || t;
}
function si(e, t) {
  return e === 'hoason'
    ? t === 'khi'
      ? 'hoasonKhi'
      : 'hoasonKiem'
    : e === 'ngami' && t === 'kiem'
      ? 'ngamiKiem'
      : t;
}
let Za;
const j2 = new Set(),
  I1 = new WeakMap();
function q2(e) {
  const t = I1.get(e);
  return (I1.delete(e), t);
}
async function U1(e, t) {
  const o = await fetch(e, {});
  if (!o.ok) throw Error('Hero download failed: ' + o.status);
  return o.arrayBuffer();
}
function L2(e) {
  if ((j2.add(e), (Za == null ? void 0 : Za.url) !== e)) return U1(e);
  const t = Za;
  return ((Za = null), t.bytes.then((o) => o ?? U1(e)));
}
var y0;
new URLSearchParams((y0 = globalThis.location) == null ? void 0 : y0.search).get('study');
let Mr = 0;
function X5(e, t = () => Mr > 0) {
  if (e.length)
    return new Promise((o) => {
      let c = setTimeout(() => {
        t() ? (c = setTimeout(o, 420)) : o();
      }, 140);
      Promise.allSettled(e).then(() => {
        (clearTimeout(c), o());
      });
    });
}
async function _1(e, t) {
  if (!t.endsWith('.gz')) return e.loadAsync(t);
  const [o, { MeshoptDecoder: c }] = await Promise.all([
    L2(t),
    ca(() => import('./meshopt_decoder.module-BbCP70j-.js'), []),
  ]);
  Mr++;
  try {
    return await T2(e, c, o);
  } finally {
    Mr--;
  }
}
async function T2(e, t, o) {
  const c = new Uint8Array(o);
  if (c[0] === 31 && c[1] === 139)
    if (typeof DecompressionStream == 'function') {
      const i = new Blob([o]).stream().pipeThrough(new DecompressionStream('gzip'));
      o = await new Response(i).arrayBuffer();
    } else {
      const { gunzipSync: i } = await ca(async () => {
        const { gunzipSync: n } = await import('./fflate.module-C8a6xEvh.js');
        return { gunzipSync: n };
      }, []);
      o = i(c).buffer;
    }
  const s = q2(o),
    a = (i) => {
      var p;
      const { index: n, image: r } = s;
      return (
        (p = i.textureLoader) != null && p.isImageBitmapLoader && i.sourceCache && i.loadImageSource
          ? (i.sourceCache[n] = r.then((f) => {
              if (!f) return (delete i.sourceCache[n], i.loadImageSource(n, i.textureLoader));
              const l = new M0(f);
              return ((l.userData.mimeType = 'image/webp'), (l.needsUpdate = !0), l);
            }))
          : r.then((f) => (f == null ? void 0 : f.close())),
        { name: 'heroCostumeImage' }
      );
    };
  s && e.register(a);
  try {
    return await e.setMeshoptDecoder(t).parseAsync(o, '');
  } finally {
    s && e.unregister(a);
  }
}
async function _0(e, t, o) {
  var i, n, r, p, f, l;
  (i = e.register) == null || i.call(e, qf);
  const c = void 0;
  if (c) {
    const d = await e.loadAsync(c);
    if (
      ((p =
        (r = (n = d.scene.getObjectByName('Root')) == null ? void 0 : n.parent) == null
          ? void 0
          : r.userData.performance) == null
        ? void 0
        : p.version) !== 1
    )
      throw Error('Missing staged performance for ' + t);
    return d;
  }
  const s = F2(t, o);
  if (s !== o)
    try {
      const d = t === 'ngamiKiem' || t === 'chuong',
        [h, m] = await Promise.all([
          _1(e, s),
          d && ca(() => import('./character-5IPxjzhK.js'), __vite__mapDeps([0, 1, 2])),
        ]);
      if (
        !((f = h.scene.getObjectByName('Costume_0')) != null && f.isSkinnedMesh) ||
        !((l = h.scene.getObjectByName('TipR')) != null && l.isBone) ||
        !h.animations.length
      )
        throw Error('Incomplete fitted character');
      return m ? m.emeiCharacter(h, t) : h;
    } catch (d) {
      console.warn('Falling back to the original ' + t + ' rig.', d);
    }
  const a = ni(o);
  if (a.endsWith('.gz'))
    try {
      return await _1(e, a);
    } catch (d) {
      console.warn('Retrying the original ' + t + ' rig.', d);
    }
  return e.loadAsync(o);
}
const Qo = 1.88,
  N1 = Qo * 0.94,
  R2 = {
    caibang: { target: Qo + 0.04, source: 1.8312, original: 1.8064 },
    vodang: { target: Qo + 0.01, source: 1.8735, original: 1.8501 },
    thieulam: { target: Qo, source: 1.865, original: 1.8501 },
    hoason: { target: Qo, source: 1.8114 },
    thanhthanh: { target: Qo - 0.02, source: 1.795 },
    thienvuong: { target: Qo - 0.03, source: 1.839 },
    ngami: { target: N1, source: 1.8118, original: 1.7861 },
    ngudoc: { target: N1, source: 1.8053, original: 1.7838 },
  };
function N0(e, t, o) {
  var n, r;
  const c = R2[t.sect];
  if (!c) return e(t, o);
  const s =
      c.original &&
      !(
        (r = (n = o.scene.getObjectByName('Root')) == null ? void 0 : n.parent) != null && r.userData.bodyFit
      ),
    a = c.target / (o.standingHeight ?? (s ? c.original : c.source)),
    i = e({ ...t, passScale: (t.passScale ?? 1) * a }, o);
  return ((i.statureScale = a), i);
}
function V2(e) {
  const t = ['MaskRed', 'MaskWhite', 'MaskBlack'].map((c) => e.getObjectByName(c));
  if (!t.every((c) => (c == null ? void 0 : c.isBone))) throw Error('Missing Thanh Thành mask');
  let o = 1;
  return {
    get mask() {
      return o;
    },
    setMask(c) {
      !Number.isInteger(c) || !t[c] || ((o = c), t.forEach((s, a) => s.scale.setScalar(a === o ? 1 : 0.001)));
    },
  };
}
function C2(e) {
  if (!e.skirtRHem) return null;
  const t = [],
    o = new Er(),
    c = new xe();
  function s(m, u, v) {
    const g = e[m];
    t.push({ bone: g, base: g.quaternion.clone(), turn: u, brake: v });
  }
  (s('fringe', -0.38, 0.51), s('apronHem', -0.63, 0.55));
  for (const m of ['L', 'R'])
    (s('tail' + m + 'Fold', 0.66, 0.48),
      s('tail' + m + 'Hem', 0.89, 0.79),
      s('lapel' + m + 'Hem', -0.52, 0.63),
      s('tie' + m + 'Fold', -0.84, 0.81),
      s('tie' + m + 'Hem', -0.9, 0.9));
  let a = null,
    i = 0,
    n = 0,
    r = 0,
    p = 0,
    f = 0,
    l = !1;
  function d() {
    if (l) {
      for (const m of t) m.bone.quaternion.copy(m.base);
      l = !1;
    }
  }
  function h() {
    (d(), (a = null), (i = n = r = p = f = 0));
  }
  return {
    restore: d,
    reset: h,
    apply(m, u, v) {
      if (v > 0.15) {
        h();
        return;
      }
      if (v > 0) {
        if (a !== null) {
          const b = Math.atan2(Math.sin(m - a), Math.cos(m - a));
          ((p = ie.clamp(p + b * 5, -6, 6)), (f = ie.clamp(f + (u - i) * 0.86, -4.4, 4.4)));
        }
        ((a = m), (i = u));
        const g = Math.ceil(v * 120),
          y = v / g;
        for (let b = 0; b < g; b++)
          ((p -= (190 * n + 16 * p) * y), (f -= (210 * r + 18 * f) * y), (n += p * y), (r += f * y));
      }
      if (!(Math.abs(n) + Math.abs(r) < 1e-4)) {
        for (const g of t)
          (g.base.copy(g.bone.quaternion),
            o.set(r * g.brake, -0.31 * n, n * g.turn),
            g.bone.quaternion.multiply(c.setFromEuler(o)));
        l = !0;
      }
    },
  };
}
const wi = new WeakMap();
function zr(e, t, o) {
  var r;
  if (wi.has(e)) return wi.get(e);
  const c = new ye(),
    s = e.attributes.position.count,
    a = Array.from(new Set(o.array)),
    i = new Map(a.map((p, f) => [p, s + f]));
  for (const [p, f] of Object.entries(e.attributes)) {
    const l = t.attributes[p],
      d = f.itemSize,
      h = new f.array.constructor((s + a.length) * d),
      m = new vt(h, d, f.normalized);
    if (f.isInterleavedBufferAttribute)
      for (let u = 0; u < s; u++) for (let v = 0; v < d; v++) m.setComponent(u, v, f.getComponent(u, v));
    else h.set(f.array);
    (a.forEach((u, v) => {
      for (let g = 0; g < d; g++) m.setComponent(s + v, g, l.getComponent(u, g));
    }),
      c.setAttribute(p, m));
  }
  const n = new (s + a.length < 65536 ? Uint16Array : Uint32Array)(e.index.count + o.count);
  return (
    n.set(e.index.array),
    o.array.forEach((p, f) => (n[e.index.count + f] = i.get(p))),
    c.setIndex(new vt(n, 1)),
    (c.boundingSphere = ((r = e.boundingSphere) == null ? void 0 : r.clone()) || null),
    c.boundingSphere && t.boundingSphere && c.boundingSphere.union(t.boundingSphere),
    wi.set(e, c),
    c
  );
}
function I2(e, t) {
  if (!e.scenes.some((c) => c.name === 'PortraitLite')) return e;
  const o = t(e.scene);
  return (O0(o, e, 'low'), { scene: o, animations: e.animations });
}
function O0(e, t, o, c) {
  var p;
  const s = (p = t.scenes) == null ? void 0 : p.find((f) => f.name === 'PortraitLite');
  if (!s) return 0;
  const a = e.getObjectByName('Portrait'),
    i = e.getObjectByName('Costume_0');
  if (((i.name = 'Embroidered_cloth'), o === 'low')) {
    ((i.geometry = zr(i.geometry, a.geometry, s.children[0].geometry.index)), a.removeFromParent());
    for (const f of ['EyeL', 'EyeR']) e.getObjectByName(f).removeFromParent();
    return 0;
  }
  const n = i.parent;
  if (n.userData.build === 'con') {
    const f = zr(i.geometry, a.geometry, s.children[0].geometry.index),
      l = n.clone;
    n.clone = function (d = !0) {
      const h = l.call(this, d);
      if (d) {
        h.getObjectByName('Embroidered_cloth').geometry = f;
        for (const m of ['Portrait', 'EyeL', 'EyeR']) h.getObjectByName(m).visible = !1;
      }
      return h;
    };
  }
  let r = 0;
  for (const f of ['EyeL', 'EyeR']) {
    const l = e.getObjectByName(f).children[0];
    ((l.material = l.material.clone()),
      (l.material.onBeforeCompile = W0),
      c.push(l),
      (r += l.geometry.index.count / 3));
  }
  return r;
}
function W0(e) {
  (ai(e),
    (e.fragmentShader = e.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    float sheen = max(0.,dot(normal,normalize(eye+vec3(-.29,.225,.93))));
    outgoingLight += vec3(.94, .976, 1.) * (1.33*pow(sheen, 1240.)+.075*pow(sheen, 92.));
    #include <opaque_fragment>
  `,
    )));
}
function U2(e) {
  e.onBeforeCompile = W0;
  const t = e.clone;
  e.clone = function () {
    const o = t.call(this);
    return ((o.customProgramCacheKey = this.customProgramCacheKey), o);
  };
}
class _2 extends Array {
  toArray(t, o) {
    return ((t[o] = this[0]), t);
  }
  fromArray(t, o) {
    return ((this[0] = t[o]), this);
  }
}
function N2(e, t) {
  var s;
  const o = e.scene.userData.expressions;
  if (!o) return e.scene;
  const c = e.scene.getObjectByName('Portrait').geometry;
  if (
    ((c.expressions ??= o.map((a, i) => {
      const n = '_expr' + i,
        r = c.attributes[n];
      return (c.deleteAttribute(n), r);
    })),
    t === 'low')
  )
    return e.scene;
  if (!e.lotus) {
    const a = e.clone(e.scene),
      i = (u) => a.getObjectByName(u),
      n = i('Portrait'),
      r = (n.geometry = new ye());
    ((r.index = c.index),
      (r.attributes = c.attributes),
      (r.boundingSphere = c.boundingSphere),
      (r.morphTargetsRelative = !0));
    const p = c.morphAttributes.position.slice(),
      f = c.morphAttributes.normal.slice(),
      l = new vt(new Float32Array(r.attributes.position.count * 3), 3);
    ((n.morphTargetInfluences = _2.of(0)),
      o.forEach((u, v) => {
        ((n.morphTargetDictionary[u] = v + 1),
          n.morphTargetInfluences.push(0),
          p.push(c.expressions[v]),
          f.push(l));
      }),
      (r.morphAttributes = { position: p, normal: f }));
    const d = i('Hands'),
      h = i('Nails'),
      m = d.geometry;
    ((d.geometry = zr(m, h.geometry, h.geometry.index)),
      (s = e.iceIndices) == null ||
        s.set(d.geometry.attributes.position, e.iceIndices.get(m.attributes.position)),
      h.removeFromParent(),
      (e.lotus = a));
  }
  return e.lotus;
}
function O2(e) {
  const t = e.scene;
  let o;
  if (
    (t.traverse((u) => {
      u.isSkinnedMesh &&
        (!o || u.geometry.attributes.position.count > o.geometry.attributes.position.count) &&
        (o = u);
    }),
    !(o != null && o.geometry.index))
  )
    return;
  const { position: c, skinIndex: s } = o.geometry.attributes,
    a = new Set();
  o.skeleton.bones.forEach((u, v) => {
    ['Bamboo', 'TipR', 'Crown'].includes(u.name) && a.add(v);
  });
  const i = new Int32Array(c.count),
    n = new Map(),
    r = [],
    p = [];
  for (let u = 0; u < c.count; u++) {
    if (a.has(s.getX(u))) {
      i[u] = -1;
      continue;
    }
    const v =
      Math.round(c.getX(u) * 27) + 256 * Math.round(c.getY(u) * 27) + 65536 * Math.round(c.getZ(u) * 27);
    (n.has(v) || (n.set(v, r.length), r.push(u)), (i[u] = n.get(v)));
  }
  const f = o.geometry.index.array;
  for (let u = 0; u < f.length; u += 3) {
    const v = i[f[u]],
      g = i[f[u + 1]],
      y = i[f[u + 2]];
    v !== g && g !== y && v !== y && v >= 0 && g >= 0 && y >= 0 && p.push(v, g, y);
  }
  const l = new Br(t),
    d = new B();
  function h(u, v) {
    const g = bf.findByName(e.animations, u),
      y = l.clipAction(g).play();
    ((y.paused = !0), (y.time = g.duration * v), l.update(0), t.updateMatrixWorld(!0));
    const b = new Float32Array(r.length * 3);
    for (let z = 0; z < r.length; z++)
      o.getVertexPosition(r[z], d)
        .applyMatrix4(o.matrixWorld)
        .toArray(b, z * 3);
    const w = new ye();
    (w.setAttribute('position', new vt(b, 3)), w.setIndex(p), w.computeVertexNormals());
    const k = t.getObjectByName('PalmR').getWorldPosition(new B());
    return (y.stop(), { geometry: w, grip: k });
  }
  const m = { dash: h('dash', 0.38), attack: h('attack', 0.34) };
  return (l.uncacheRoot(t), t.updateMatrixWorld(!0), m);
}
const W2 = new Me({
  name: 'Cái Bang / Afterimage',
  transparent: !0,
  depthWrite: !1,
  premultipliedAlpha: !0,
  vertexShader: `
    varying vec3 vN,vV,vP;
    varying float vFade;
    void main(){
      vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
      vN=normalMatrix*mat3(instanceMatrix)*normal;
      vV=-p.xyz;vP=position;
      vFade=instanceColor.r;
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader: `
    varying vec3 vN,vV,vP;
    varying float vFade;
    ${me}
    void main(){
      if(vFade<=.004)discard;
      float n=fbm(vP.xy*vec2(8.,17.)+vP.z*8.-vFade*2.);
      float rim=pow(1.-clamp(dot(normalize(vN),normalize(vV)),0.,1.),2.23);
      float brush=smoothstep(.15,.86,vFade+n*.73-.18);
      float a=brush*(.101+.13*n+.168*rim)*vFade;
      vec3 c=mix(vec3(.009,.082,.075),vec3(.073,.442,.336),n);
      c+=vec3(.36,.97,.76)*rim+vec3(.33,.28,.091)*smoothstep(.53,.86,n);
      gl_FragColor=vec4(c*a,a);
    }`,
});
function H2(e, t, o) {
  return o === 'ngamiKiem' && e === 'dash' && t === 4
    ? 'vow'
    : (o === 'chuong' || o === 'co' || o === 'dao') && (e === 'cast' || e === 'castUp')
      ? [null, 'cast', 'call', 'castUp', 'vow'][t] || e
      : e === 'castUp' && t === 4
        ? 'vow'
        : (e === 'castUp' || e === 'cast') && t === 2
          ? 'call'
          : t === 1 && e === 'cast' && o === 'khi'
            ? 'castUp'
            : e;
}
const Ns = new Map(),
  Zn = new Map(),
  Tn = {
    thieulam: 'Shaolin',
    vodang: 'Wudang',
    ngudoc: 'FiveVenoms',
    ngami: 'Emei',
    caibang: 'Beggar',
    hoason: 'HoaSon',
    thanhthanh: 'ThanhThanh',
  };
var w0;
const H0 = new URLSearchParams((w0 = globalThis.location) == null ? void 0 : w0.search),
  D0 = {
    head: 'Head',
    chest: 'Chest',
    handR: 'HandR',
    handL: 'HandL',
    ankleR: 'FootR',
    ankleL: 'FootL',
    weaponTip: 'TipR',
  },
  D2 = [
    'idle',
    'walk',
    'run',
    'attack',
    'attack2',
    'cast',
    'castUp',
    'call',
    'vow',
    'spin',
    'dash',
    'hit',
    'fall',
  ],
  O1 = 0.32;
function E0(e) {
  return Object.hasOwn(Tn, e) ? !['classic', 'mesh', 'sprites'].includes(H0.get(Tn[e].toLowerCase())) : !1;
}
async function E2(e, t, o) {
  var d;
  const [{ GLTFLoader: c }, { clone: s }] = await Promise.all([
      ca(() => import('./GLTFLoader-JrAF1BaN.js'), __vite__mapDeps([3, 1, 4])),
      ca(() => import('./SkeletonUtils-C4QwAFir.js'), __vite__mapDeps([5, 1])),
    ]),
    a = new URL('truongbach/cinder/masters/' + o + '.glb', document.baseURI),
    i = await _0(new c(), o, a.href),
    n = i.scene.getObjectByName(Tn[e]);
  if (
    (n == null ? void 0 : n.userData.build) !== t ||
    n.userData.family !== e ||
    !Object.values(D0).every((h) => {
      var m;
      return (m = n.getObjectByName(h)) == null ? void 0 : m.isBone;
    }) ||
    !D2.every((h) => i.animations.some((m) => m.name === h))
  )
    throw Error('Incomplete ' + e + ' rig for ' + t);
  const r = o === 'bong' ? O2(I2(i, s)) : void 0,
    p = i.scenes.find((h) => h.name === 'IceShadow'),
    f = p && new Map();
  p == null ||
    p.traverse((h) => {
      h.isMesh && f.set(h.geometry.attributes.position, h.geometry.index);
    });
  const l =
    e === 'hoason' &&
    !((d = i.scene.getObjectByName('Root')) != null && d.parent.userData.performance) &&
    !['installed', 'matched'].includes(H0.get('study'));
  return (Ns.set(o, { ...i, clone: s, echoes: r, iceIndices: f, presentation: l }), !0);
}
function B0(e, t) {
  const o = si(e, t);
  return (
    Zn.has(o) ||
      Zn.set(
        o,
        E2(e, t, o).catch(
          (c) => (console.warn('Keeping the original ' + Tn[e] + ' model.', c), Zn.delete(o), !1),
        ),
      ),
    Zn.get(o)
  );
}
function B2(e) {
  if (E0(e == null ? void 0 : e.family) && !Ns.has(si(e.family, e.build))) return B0(e.family, e.build);
}
function Q2(e, t, o) {
  if (!E0(e.sect)) return null;
  const c = si(e.sect, e.build);
  return Ns.has(c)
    ? N0(Q0, e, Ns.get(c))
    : (o &&
        B0(e.sect, e.build).then((s) => {
          s && o();
        }),
      null);
}
function Q0(e, t) {
  var tt, Q, le;
  const o = e.tier ?? Kr(),
    c = N2(t, o === 'low' ? 'low' : e.detail),
    s = new mt(),
    a = t.clone(c),
    { stride: i, height: n, performance: r } = a.getObjectByName(Tn[e.sect]).userData,
    p = e.passScale || 1,
    f = e.detail || o;
  ((s.name = 'cinder/hero/' + e.sect + '/' + e.build),
    (s.userData.rig = si(e.sect, e.build)),
    s.add(a),
    a.scale.setScalar(p));
  const l = {},
    d = [],
    h = new Set(),
    m = [];
  let u = e.shadow !== !1,
    v = 0,
    g = !1;
  ((v += O0(a, t, o === 'low' ? 'low' : f, d)),
    a.traverse((W) => {
      var ue;
      if ((W.isBone && (l[W.name] = W), !W.isSkinnedMesh)) return;
      ((W.material = W.material.clone()),
        (W.material.map.anisotropy = 4),
        (W.material.onBeforeCompile = e.sect === 'hoason' && W.geometry.hasAttribute('_finish') ? b1 : ai));
      const ne = (ue = t.styleMesh) == null ? void 0 : ue.call(t, W, t);
      (ne && m.push(ne),
        W.name === 'Cornea' && c === t.lotus && U2(W.material),
        (s.userData.rig === 'ngamiKiem' || s.userData.rig === 'dien') && (W.material.forceSinglePass = !0),
        (W.frustumCulled = !1),
        W.geometry.boundingSphere && (W.boundingSphere = W.geometry.boundingSphere.clone()),
        (W.castShadow = u),
        (W.receiveShadow = !0),
        d.push(W),
        h.add(W.skeleton),
        (v += W.geometry.index.count / 3));
    }));
  const y = Object.fromEntries(Object.entries(D0).map(([W, ne]) => [W, l[ne]]));
  for (const W of ['R', 'L']) l['Palm' + W] && (y['hand' + W] = l['Palm' + W]);
  (e.sect === 'hoason' && e.build === 'khi' && l.endR0 && (y.seal = l.endR0),
    l.Stopper && (y.gourd = l.Stopper),
    l.Jian && (y.weaponGrip = l.Jian));
  const b = new Br(a),
    w = {};
  for (const W of t.animations) {
    const ne = b.clipAction(W);
    (ne.setLoop(P0, 1),
      (ne.clampWhenFinished = ne.paused = !0),
      (ne.weight = 0),
      ne.play(),
      (w[W.name] = ne));
  }
  const k = C0(a, !1, (r == null ? void 0 : r.generation) === 2 ? r.free : null),
    z = C2(l),
    x = e.sect === 'hoason' && d[0].geometry.hasAttribute('_finish'),
    M = x && (t.controller || t.presentation),
    P = e.build === 'khi',
    S = x ? a2(l, s, p, P, t.phrases, t.locomotion, M) : null,
    $ = u2(l, r),
    A = A2(l, r, t.phrases, t.controller, S == null ? void 0 : S.simulation),
    F =
      M && l.LidL && l.LidR ? p2(l, { smile: P ? 0.32 : 0.86, brow: P ? 0.22 : 0.014, blink: 0.445 }) : null,
    j = F && i2(P);
  if (F)
    for (const W of d)
      W.geometry.hasAttribute('_finish') &&
        (W.material.onBeforeCompile = (ne) => {
          (b1(ne), r2(ne, F, j));
        });
  const q = M && f !== 'low' ? l2(d[0], l) : null;
  (q && (d.push(q), (v += q.geometry.index.count / 3)), (tt = t.fitPortrait) == null || tt.call(t, d, q));
  let L;
  const I = S && Yf(s, l, p),
    C = e.sect === 'caibang' && new B(0, 0, 1);
  let U = 0,
    N = 0,
    R = 0,
    V = !1,
    O = !1,
    T = !1,
    D = 0,
    _ = 0,
    E = 0,
    Y = 0,
    K = 0,
    G = 0,
    H = 'idle',
    X = 0,
    J = 1,
    ee = 1,
    pe = 0;
  const Z = (Q = t.idleRecovery) == null ? void 0 : Q.call(t, l);
  function oe(W, ne) {
    var Fe, Ue;
    (Z == null || Z.begin(H, W, ne, J),
      (N = U),
      F == null || F.restore(),
      A == null || A.restore(),
      $ == null || $.restore(),
      S == null || S.restore());
    const ue = (Fe = t.phrases) == null ? void 0 : Fe[W],
      ve =
        (Ue = t.locomotion) == null
          ? void 0
          : Ue.transition(H, W, ne, J * ((ue == null ? void 0 : ue.cue) ?? 0));
    ((pe = ve && H === 'move' && ue != null && ue.step ? ue.gather * 0.85 : 0),
      k.begin(ne, z ? ne * 1.6 : ne, !1, W === 'move' ? (K > 0.5 ? 'run' : 'walk') : W, ve),
      H === 'move' ? (w.walk.weight = w.run.weight = 0) : (w[H].weight = 0),
      (H = W),
      (X = 0));
  }
  function ce(W, ne, ue = 1) {
    const ve = w[W];
    ((ve.weight = ue), (ve.time = ne * ve.getClip().duration));
  }
  function be(W, ne = 0) {
    var ve, Fe, Ue;
    if (
      (F == null || F.restore(),
      A == null || A.restore(),
      $ == null || $.restore(),
      S == null || S.restore(),
      k.restore(),
      z == null || z.restore(),
      H === 'move')
    )
      (ce('walk', E, 1 - K), ce('run', E, K));
    else if (H === 'idle') ce('idle', (Y / w.idle.getClip().duration) % 1);
    else {
      const Ae = Math.min(1, X / J),
        Ee = ((Fe = (ve = t.phrases) == null ? void 0 : ve[H]) == null ? void 0 : Fe.end) ?? 1,
        gt = ie.clamp((X - J) / O1, 0, 1);
      let yt = H === 'spin' && Ae < 1 ? (Ae * ee) % 1 : Ae;
      (pe && (yt += pe * (1 - ie.smoothstep(Ae, 0, t.phrases[H].cue))), ce(H, (yt + (Ee - 1) * gt) / Ee));
    }
    (b.update(0), T || z == null || z.apply(s.rotation.y, ne, W));
    const ue = k.apply(W);
    if (
      (Z == null || Z.apply(X),
      S == null || S.apply(W, H === 'spin' && X >= J ? 'guard' : H, E, K, J),
      $ == null || $.apply(W, H, s.rotation.y, L),
      C)
    ) {
      const Ae = H === 'move' ? 1 : 0;
      U = ie.lerp(N, Ae, ue);
      const Ee = 4 * ue * (1 - ue) * (Ae - N) ** 2;
      Ee > 0 && l.ArmL.rotateOnWorldAxis(C, 0.203 * Ee).rotateY(0.269 * Ee);
    }
    (A == null || A.apply(W, H, E, K, Math.min(1, X / J), Number.isFinite(L) ? L - s.rotation.y : 0),
      A || (Ue = S == null ? void 0 : S.simulation) == null || Ue.apply(W, H),
      F == null || F.update(W, Y, H, Math.min(1, X / J)),
      j == null || j.update(W),
      I == null || I.update(g));
  }
  function Ve(W) {
    u = !!W;
    for (const ne of d) ne.castShadow = u && !g && ne !== q && !!ne.isSkinnedMesh;
  }
  function Ke(W) {
    G = W;
    for (const ne of d) ne.material.emissive.setScalar(G > 0 ? 0.86 : 0);
  }
  function ae() {
    (F == null || F.reset(),
      j == null || j.reset(),
      oe('idle', 0),
      k.reset(),
      z == null || z.reset(),
      S == null || S.reset(),
      $ == null || $.reset(),
      A == null || A.reset(),
      (L = void 0),
      (Y = E = K = 0),
      (O = V = !1),
      Ke(0),
      be(0));
  }
  be(0);
  const Le = {
    group: s,
    passScale: p,
    detail: f,
    height: n * p,
    radius: 0.5,
    fixedCostume: !0,
    phrases: t.phrases,
    expression: F,
    lobbyFrame: t.lobbyFrame,
    castLight: j == null ? void 0 : j.pulse,
    secondary: S == null ? void 0 : S.simulation,
    get motion() {
      return A == null ? void 0 : A.state;
    },
    setFocus: A == null ? void 0 : A.setFocus,
    setMotionTargets(W) {
      A == null || A.setTargets(W);
    },
    echoes: t.echoes,
    iceIndices: t.iceIndices,
    info() {
      return { detail: f, bones: Object.keys(l).length, triangles: v, outlineTriangles: 0 };
    },
    hasAnchor(W) {
      var ne;
      return !!y[W] || !!((ne = A == null ? void 0 : A.points) != null && ne.has(W));
    },
    getAnchor(W, ne) {
      var ve;
      const ue = (ve = A == null ? void 0 : A.points) == null ? void 0 : ve.get(W);
      return ue ? ue(ne) : (y[W] || l.Chest).getWorldPosition(ne);
    },
    get stepSide() {
      return H === 'move' ? (Math.cos(E * 2 * Math.PI) > 0 ? -1 : 1) : 0;
    },
    get ghost() {
      return g;
    },
    setGhost(W) {
      if (g !== !!W) {
        ((g = !!W), I == null || I.update(g));
        for (const ne of d)
          ((ne.material.transparent = g),
            (ne.material.opacity = g ? 0.33 : 1),
            (ne.material.depthWrite = !g),
            (ne.material.needsUpdate = !0));
        Ve(u);
      }
    },
    setShadow: Ve,
    flash(W = 0.1) {
      Ke(W);
    },
    setBase(W, ne) {
      ((V = W === 'run' || W === 'walk'), (L = ne));
    },
    setDead(W) {
      if (T !== !!W) {
        if (((T = !!W), !T)) {
          ae();
          return;
        }
        ((V = O = !1), Ke(0), (J = w.fall.getClip().duration), oe('fall', 0.106));
      }
    },
    play(W, ne = 0.5, ue) {
      var Ae;
      if (
        ((W = H2(W, ue, s.userData.rig)),
        T || !Object.hasOwn(w, W) || ['idle', 'walk', 'run', 'fall'].includes(W))
      )
        return;
      ((J = Math.max(0.05, ne)),
        (ee = W === 'spin' ? Math.max(1, Math.round(J / 0.4)) : 1),
        s.userData.rig === 'xoa' && ue === 4 && W === 'spin' && (ee = 6));
      const ve = S && W === 'cast' && e.build === 'khi' ? 0.046 : 0.102,
        Fe = (Ae = t.phrases) == null ? void 0 : Ae[W],
        Ue = Fe != null && Fe.step ? J * Fe.cue * 0.53 : 1 / 0;
      oe(W, S ? Math.min(J * 0.235, ve, Ue) : Math.min(J * 0.2, 0.108));
    },
    cancelAction() {
      T || ae();
    },
    clipTime(W) {
      return H === W ? X : -1;
    },
    update(W) {
      const ne = s.position,
        ue = O ? Math.hypot(ne.x - D, ne.z - _) : 0;
      ((D = ne.x), (_ = ne.z), (O = !0));
      const ve = V && ue > 1e-5 && ue < 3.5,
        Fe = ve ? ue / (p * Math.max(W, 1e-5)) : 0;
      if (
        ((Y += W), (X += W), G > 0 && (G -= W) <= 0 && Ke(0), !T && (H === 'idle' || H === 'move' || X >= J))
      ) {
        if (ve) {
          const Ue = ie.smoothstep(Fe, 1.96, 3.83);
          let Ae = ue / p;
          if (H !== 'move')
            ((K = Ue), (R = 0), (E = S ? S.start(ie.lerp(i.walk, i.run, K)) : 0.75), oe('move', 0.139));
          else if (t.locomotion) {
            const Ee = K,
              gt = 19,
              yt = (R + gt * (K - Ue)) * W,
              de = Math.exp(-gt * W);
            ((K = Ue + (K - Ue + yt) * de), (R = (R - gt * yt) * de));
            const ke = (E - Math.round(2 * E) / 2) * (Ee - K) * (i.run - i.walk);
            Ae += ie.clamp(ke, -0.6 * Ae, 0.9 * Ae);
          } else K += (Ue - K) * (1 - Math.exp(-16 * W));
          E = (E + Ae / ie.lerp(i.walk, i.run, K)) % 1;
        } else if (H !== 'idle' && (!S || W > 0)) {
          const Ue = S && H !== 'move' && H !== 'hit' && H !== 'dash',
            Ae = Z == null ? void 0 : Z.timing(H);
          Ae
            ? X >= J + Ae.hold && oe('idle', Ae.fade)
            : (!Ue || X >= J + O1) && oe('idle', Ue ? 0.427 : H === 'move' ? (S ? 0.29 : 0.193) : 0.137);
        }
      }
      be(W, Math.min(Fe, 7));
    },
    dispose() {
      (I == null || I.dispose(),
        q == null || q.geometry.dispose(),
        s.removeFromParent(),
        b.stopAllAction(),
        b.uncacheRoot(a));
      for (const W of m) W();
      for (const W of d) W.material.dispose();
      for (const W of h) W.dispose();
    },
  };
  if (
    (e.sect === 'thanhthanh' && e.build === 'xoa' && (Le.hasTrident = !0),
    e.sect === 'thanhthanh' && e.build === 'dien')
  ) {
    Le.decoy = () => Q0({ ...e, shadow: !1 }, t);
    const W = V2(a);
    (W.setMask(0), (Le.setMask = W.setMask), Object.defineProperty(Le, 'mask', { get: () => W.mask }));
  }
  return ((le = t.bindPalms) == null || le.call(t, Le, l, () => H), Le);
}
function Y2(e) {
  const t = [],
    o = [],
    c = [];
  for (const a of e) {
    const i = (a.length - 1) * 4,
      n = [-1, 1].map((r) => {
        const p = a.map(([, f, l, d, h, m, u], v) => {
          const g = r * 0.258 * Math.min(1, 0.12 + v / 4, 0.34 + (a.length - 1 - v) / 3);
          return new B(f + g * h, l + g * m, d + g * u);
        });
        return new On(p, !1, 'catmullrom').getPoints(i);
      });
    for (let r = 0; r <= i; r++) {
      const p = t.length / 3,
        f = ie.lerp(a[0][0], a.at(-1)[0], r / i);
      (t.push(...n[0][r], ...n[1][r]), o.push(f, 0, f, 1), r && c.push(p - 2, p - 1, p, p - 1, p + 1, p));
    }
  }
  const s = new ye();
  return (s.setAttribute('position', new re(t, 3)), s.setAttribute('uv', new re(o, 2)), s.setIndex(c), s);
}
function X2(e) {
  const t = e.getObjectByName('Tianwang'),
    o = t.userData.wakes;
  if (!o) return null;
  const c = new Me({
      name: 'Dongting / ribbon',
      transparent: !0,
      depthWrite: !1,
      side: Ie,
      forceSinglePass: !0,
      uniforms: { now: { value: 0 }, start: { value: 0 } },
      vertexShader: `
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 st;
      uniform float now,start;
      void main(){
        float age=now-st.x;
        if(age<0.||age>.115)discard;
        float fade=(1.-smoothstep(.0,.115,age))*smoothstep(0.,.033,st.x-start);
        float flow=st.x*67.-age*24.;
        float y=st.y+.043*sin(flow+st.y*6.)+.014*sin(flow*3.3+st.y*18.);
        float film=smoothstep(.02,.52,y)*(1.-smoothstep(.55,.93,y));
        float grain=.5+.5*sin(y*83.+sin(y*28.+flow*2.)+flow*1.7);
        float spray=sin(y*178.+flow*7.)*sin(y*195.-flow*17.);
        float foam=1.-smoothstep(.0,.069,abs(y-.73+.023*spray));
        float thread=1.-smoothstep(.0,.024,abs(y-.85+.01*sin(flow*7.)));
        float veil=smoothstep(.05,.33,st.y)*(1.-smoothstep(.86,1.,st.y));
        float strength=film*(.22+.21*grain)+foam*.74+thread*.62;
        vec3 tint=mix(vec3(.16,.74,.84),vec3(.9,1.,1.),foam+.22*grain);
        gl_FragColor=vec4(mix(tint,vec3(1.,.78,.41),thread),veil*fade*strength);
      }`,
    }),
    s = new Map();
  let a;
  return {
    warm(i, n) {
      i.keepMesh(n, c.clone());
    },
    show(i, n) {
      a && (a.visible = !1);
      const r = o[i];
      if (!r) return;
      const p = r[0][0][0],
        f = r[0].at(-1)[0];
      if (!(n < p || n > f + 0.115)) {
        if (!s.has(i)) {
          const l = new Te(Y2(r), c);
          ((l.name = 'LakeWake_' + i), (l.renderOrder = 10), t.add(l), s.set(i, l));
        }
        ((c.uniforms.now.value = n), (c.uniforms.start.value = p), (a = s.get(i)), (a.visible = !0));
      }
    },
    dispose() {
      for (const i of s.values()) (i.removeFromParent(), i.geometry.dispose());
      c.dispose();
    },
  };
}
var x0;
const Y0 =
    new URLSearchParams((x0 = globalThis.location) == null ? void 0 : x0.search).get('tianwang') !==
    'classic',
  Jn = new Map(),
  a1 = new Map();
function X0(e) {
  return (
    Jn.has(e) ||
      Jn.set(
        e,
        (async () => {
          const [{ GLTFLoader: t }, { clone: o }] = await Promise.all([
              ca(() => import('./GLTFLoader-JrAF1BaN.js'), __vite__mapDeps([3, 1, 4])),
              ca(() => import('./SkeletonUtils-C4QwAFir.js'), __vite__mapDeps([5, 1])),
            ]),
            c = new URL('truongbach/cinder/tianwang/' + e + '.glb', document.baseURI),
            s = await _0(new t(), e, c.href),
            a = s.scene.getObjectByName('Tianwang');
          if (
            (a == null ? void 0 : a.userData.build) !== e ||
            !a.getObjectByName('TipR') ||
            !s.animations.length
          )
            throw Error('Incomplete Tianwang rig for ' + e);
          return (a1.set(e, { ...s, clone: o }), !0);
        })().catch((t) => (console.warn('Keeping the original Tianwang model.', t), Jn.delete(e), !1)),
      ),
    Jn.get(e)
  );
}
function K2(e) {
  if (Y0 && (e == null ? void 0 : e.family) === 'thienvuong' && !a1.has(e.build)) return X0(e.build);
}
function G2(e, t, o) {
  if (!Y0) return null;
  const c = a1.get(e.build);
  return c
    ? N0(Z2, e, c)
    : (o &&
        X0(e.build).then((s) => {
          s && o();
        }),
      null);
}
const W1 = {
  head: 'Head',
  chest: 'Chest',
  handR: 'HandR',
  handL: 'HandL',
  weaponTip: 'TipR',
  weaponTipL: 'TipL',
  ankleR: 'FootR',
  ankleL: 'FootL',
};
function Z2(e, t) {
  const o = new mt(),
    c = t.clone(t.scene);
  o.name = 'cinder/hero/thienvuong/' + e.build;
  const s = e.passScale || 1;
  (c.scale.setScalar(s), o.add(c));
  const a = {},
    i = new Map(),
    n = [],
    r = new Set();
  let p = 0,
    f = e.shadow !== !1;
  c.traverse((T) => {
    if ((T.isBone && (a[T.name] = T), !T.isSkinnedMesh)) return;
    const D = T.material;
    if (!i.has(D)) {
      const _ = D.clone();
      ((_.map.anisotropy = 4), (_.onBeforeCompile = ai), i.set(D, _));
    }
    ((T.material = i.get(D)),
      (T.frustumCulled = !1),
      T.geometry.boundingSphere && (T.boundingSphere = T.geometry.boundingSphere.clone()),
      (T.castShadow = f),
      (T.receiveShadow = !0),
      (p += T.geometry.index.count / 3),
      n.push(T),
      r.add(T.skeleton));
  });
  const l = new Br(c),
    d = {};
  for (const T of t.animations) {
    const D = l.clipAction(T);
    (D.setLoop(P0, 1),
      (D.clampWhenFinished = !0),
      (D.paused = !0),
      (D.weight = 0),
      D.play(),
      (d[T.name] = D));
  }
  const { stride: h } = c.getObjectByName('Tianwang').userData,
    m = e.detail || Kr();
  let u = !1,
    v = !1,
    g = !1,
    y = !1;
  const b = C0(c, e.build === 'chuy'),
    w = X2(c),
    k = 1.12;
  let z = 0,
    x = 0,
    M = 0.75,
    P = 0,
    S = 0,
    $ = null,
    A = !1,
    F = 0,
    j = 1,
    q = 0,
    L = k,
    I = 'idle';
  function C(T, D = !1) {
    if (I === T && !D) return;
    const _ = I === 'idle';
    if (T === 'idle') b.begin(0.42, 0.5, !0);
    else if (T === 'move') b.begin(0.106, _ ? 0.305 : 0.123, _);
    else if (T === 'ready') b.begin(0.154);
    else {
      const E = Math.min(0.092, j * 0.195),
        Y = T === 'attack' || T === 'fall' || T === 'hit' || T === 'dash',
        K = _ ? Math.min(Y ? 0.26 : 0.151, j * (Y ? 0.63 : 0.43)) : E;
      b.begin(E, K, _ && Y);
    }
    I = T;
  }
  function U(T) {
    (b.restore(),
      (d.walk.weight = d.run.weight = d.idle.weight = d.attack.weight = 0),
      $
        ? (($.weight = 1), ($.time = Math.min(1, F / j) * $.getClip().duration))
        : I === 'move'
          ? ((d.walk.weight = 1 - S),
            (d.run.weight = S),
            (d.walk.time = M * d.walk.getClip().duration),
            (d.run.time = M * d.run.getClip().duration))
          : I === 'ready'
            ? ((d.attack.weight = 1), (d.attack.time = 0))
            : ((d.idle.weight = 1), (d.idle.time = P % d.idle.getClip().duration)),
      l.update(0),
      b.apply(T),
      w == null ||
        w.show(y || A ? null : $ == null ? void 0 : $.getClip().name, $ == null ? void 0 : $.time));
  }
  function N() {
    ($ && ($.weight = 0), ($ = null), (A = !1), (F = 0));
  }
  function R() {
    (b.reset(), N(), (u = v = !1), (P = S = q = 0), (M = 0.75), (I = 'idle'), (L = k), O(), U(0));
  }
  function V(T) {
    f = !!T;
    for (const D of n) D.castShadow = f && !y;
  }
  function O() {
    for (const T of i.values()) T.emissive.setScalar(q > 0 ? 0.86 : 0);
  }
  return (
    U(0),
    {
      group: o,
      detail: m,
      passScale: s,
      height: 1.953 * s,
      radius: 0.5,
      hammerTrails: !!w,
      fixedCostume: !0,
      warmTrails(T, D) {
        w == null || w.warm(T, D);
      },
      info() {
        return { detail: m, bones: Object.keys(a).length, triangles: p, outlineTriangles: 0 };
      },
      get stepSide() {
        return I !== 'move' ? 0 : Math.cos(M * 2 * Math.PI) > 0 ? -1 : 1;
      },
      get ghost() {
        return y;
      },
      setGhost(T) {
        ((y = !!T), y && (w == null || w.show(null)));
        for (const D of i.values())
          ((D.transparent = y), (D.opacity = y ? 0.33 : 1), (D.depthWrite = !y), (D.needsUpdate = !0));
        V(f);
      },
      setShadow: V,
      setBase(T) {
        u = T === 'run' || T === 'walk';
      },
      play(T, D = 0.5, _, E) {
        g ||
          (T === 'castUp' && _ === 4 && (T = 'ult'),
          e.build === 'chuy' &&
            (T === 'attack2' && _ === 1 && (T = 'cast'),
            ((T === 'castUp' && _ === 2) || (T === 'ult' && _ === 4)) &&
              (D = Math.max(D, d[T].getClip().duration))),
          !(!Object.hasOwn(d, T) || ['idle', 'walk', 'run', 'fall'].includes(T)) &&
            (N(),
            ($ = d[T]),
            (j = Math.max(0.05, D)),
            (L = 0),
            (A = (E == null ? void 0 : E.neutral) === !0),
            C(T, !0)));
      },
      cancelAction() {
        g || R();
      },
      setDead(T) {
        if (g !== !!T) {
          if (((g = !!T), !g)) {
            R();
            return;
          }
          (N(), (u = v = !1), (q = 0), O(), ($ = d.fall), (j = 0.81), C('fall'), U(0));
        }
      },
      flash(T = 0.1) {
        ((q = T), O());
      },
      update(T) {
        const D = o.position,
          _ = v ? Math.hypot(D.x - z, D.z - x) : 0;
        ((v = !0), (z = D.x), (x = D.z), (P += T));
        const E = u && !g && _ > 1e-5 && _ < 3.5;
        let Y = T;
        if (($ && ((F += T), !g && F >= j && ((Y = F - j), U(T - Y), N(), (I = 'ready'))), !$ && E)) {
          const K = _ / (s * Math.max(T, 1e-5)),
            G = ie.smoothstep(K, 1.77, 3.63);
          I !== 'move' ? ((M = 0.75), (S = G)) : (S += (G - S) * (1 - Math.exp(-T * 15)));
          const H = ie.lerp(h.walk, h.run, S);
          ((M = (M + _ / (H * s)) % 1), (L = 0), C('move'));
        } else $ || ((L += Y), C(L >= k ? 'idle' : 'ready'));
        (q > 0 && ((q = Math.max(0, q - T)), q || O()), U(Y));
      },
      hasAnchor(T) {
        return !!a[W1[T]];
      },
      getAnchor(T, D) {
        return (a[W1[T]] || a.Chest).getWorldPosition(D);
      },
      dispose() {
        (o.removeFromParent(), w == null || w.dispose(), l.stopAllAction(), l.uncacheRoot(c));
        for (const T of i.values()) T.dispose();
        for (const T of r) T.dispose();
      },
    }
  );
}
const K0 = `
  ${me}
  const float tau=6.2831853;
  const vec3 ivory=vec3(.89,.79,.61), soot=vec3(.005,.008,.02);
  vec2 turn(vec2 p,float a){
    return mat2(cos(a),sin(a),-sin(a),cos(a))*p;
  }
  float line(float d,float w,float aa){
    return (1.-smoothstep(max(0.,w-aa*.45),w+aa*.64,abs(d)))*min(1.,1.65*w/aa);
  }
  float spot(float d,float k){return exp(-d*d*k);}
  float paper(vec2 p){
    return .34+.43*fbm(p*19.)+.37*vnoise(p*117.);
  }
  // The two comma-shaped halves carry different densities of ink.
  // A narrow gilded edge follows the S through the centre.
  vec4 taiji(vec2 p,float aa,float t,vec3 light,float opacity){
    float r=length(p);
    float d=length(p-vec2(0.,sign(p.y)*.5));
    float streak=fbm(vec2(d*12.-t*.42,p.y*1.5)+vnoise(p*6.));
    float seam=sign(p.x)*(length(p+vec2(0.,.5*sign(p.x)))-.5);
    seam+=.043*(streak-.5);
    float white=smoothstep(-aa,aa,seam);
    float eye=1.-smoothstep(.105-aa,.134+aa,d);
    white=mix(white,1.-white,eye);
    float grit=paper(p);
    vec3 fill=mix(soot,light*(.16+.64*streak)*grit,white);
    float glint=line(seam,.012,aa)+line(d-.145,.008,aa);
    float a=(1.-smoothstep(.82,.999,r+.14*(grit-.7)))*(.54+.46*grit)*opacity;
    return vec4((fill+light*(.73*glint+.044*streak))*a,a);
  }
  // Earlier Heaven order, read from inner to outer stroke. Each side
  // faces its opposite and the glyphs remain straight as the seal turns.
  float trigrams(vec2 p,float at,float stepR,float aa) {
    float a=atan(p.y,p.x);
    float k=floor(a*8./tau+.5);
    vec2 q=turn(p,-k*tau/8.);
    float codes[8]=float[8](7.,6.,2.,4.,0.,1.,5.,3.);
    float code=codes[int(mod(k,8.))];
    float i=clamp(floor((q.x-at)/stepR+.5),0.,2.);
    float bit=mod(floor(code/exp2(i)),2.);
    float end=1.-smoothstep(at*.21-aa,at*.21+aa,abs(q.y));
    float gap=max(bit,smoothstep(.019,.03+aa,abs(q.y)));
    return line(q.x-at-i*stepR,stepR*.18,aa)*end*gap;
  }
  // A broken rim and short inlaid tick marks pick out the range.
  float compass(float r,float a,float aa,float t){
    float angle=a+t;
    float arc=.43+.57*smoothstep(-.95,.76,cos(angle*8.));
    float ticks=line(fract(angle*96./tau+.5)-.5,.086,aa*14.);
    float mark=line(r-.921,.011+.015*pow(abs(cos(angle*8.)),16.),aa);
    return arc*(.76*line(r-.963,.0042,aa)+.31*line(r-.88,.003,aa))
        +.74*ticks*mark;
  }
`,
  J2 = `
  uniform float uMode,uRot,uRot2,uReveal,uAlpha,uFlash,uTime,uInk;
  varying vec2 vUv;
  ${K0}
  void main(){
    vec2 p=vUv*2.-1.;
    float r=length(p),aa=max(.0008,fwidth(r)),a=atan(p.y,p.x);
    if(r>1.)discard;
    float grit=paper(p),shade=fbm(turn(p,uRot*.42)*4.+uTime*.12);
    float grain=.31+.83*grit;
    vec3 gold=vec3(.899,.544,.237)*grain;
    vec3 moon=vec3(.564,.72,.808);
    float mask=1.-smoothstep(.74,.985,r+.14*(grit-.66));
    float alpha=mask*(.144+.208*shade)*uInk;
    vec3 col=soot*alpha;
    float metal=compass(r,a,aa,uRot2*.28);
    vec2 q=turn(p,uRot);
    if(uMode<.5){
      vec4 yinYang=taiji(q/.572,aa/.572,uTime,vec3(.91,1.,.98),.61);
      col=yinYang.rgb+col*(1.-yinYang.a);
      alpha+=yinYang.a*(1.-alpha);
      float radial=r+.018*(shade-.5);
      float brush=sin(2.*a+uRot*2.+r*8.4+shade*1.3);
      col+=moon*(.045+.21*max(brush,0.))*line(radial-.55,.039,aa)*grain;
      metal+=line(radial-.568,.005,aa)+.37*line(r-.61,.0025,aa);
      metal+=trigrams(turn(p,uRot2),.665,.069,aa)*(.52+.41*shade+.42*uFlash);
    }else if(uMode<1.5){
      // Seven lights follow the seven hovering swords.
      float s=a+uRot;
      vec2 star=turn(p,round(s*7./tau)*(-tau/7.)+uRot)-vec2(.774,0.);
      col+=moon*(spot(length(star),350.)+.48*line(star.y,.004,aa)*spot(star.x,71.));
      metal+=.48*line(r-.774,.004,aa)+line(length(star)-.055,.006,aa);
      metal+=trigrams(turn(p,uRot2),.42,.061,aa)*.46;
    }else{
      // The three waves of swords converge on a dark open centre.
      // Leave the field clear behind the blades and their trails.
      float ray=cos((a-uRot)*18.);
      float edge=abs(fract((a-uRot)*18./tau+.5)-.5);
      float taper=smoothstep(.47,.72,r)*(1.-smoothstep(.73,.8,r));
      metal+=line(edge,.025,aa*3.5)*taper + .67*line(r-.797,.004,aa);
      metal+=.42*trigrams(turn(p,uRot2),.36,.047,aa);
      col+=moon*(.37+.7*uFlash)*spot(r-.76,180.)*pow(max(ray,0.),12.)*grain;
      col+=moon*line(r-.293,.005,aa)*.5;
    }
    float front=(1.-smoothstep(.96,1.,uReveal))*line(r-uReveal+.055,.009,aa);
    float reveal=1.-smoothstep(uReveal-.055,uReveal,r+.072*(grit-.71));
    col+=gold*(metal*(.27+.53*shade)*(.44+.65*grit)+front*.78);
    col+=ivory*max(0.,uFlash)*(.16*metal+.145*spot(r,10.));
    gl_FragColor=vec4(col,min(.79,alpha+.31*metal))*uAlpha*reveal;
  }
`,
  e3 = `
  uniform float uMode,uYin,uSpin,uAlpha,uReveal,uWave,uWaveA,uTime;
  varying vec2 vUv;
  ${K0}
  void main(){
    vec2 p=vUv*2.-1.;
    float r=length(p),aa=max(.001,fwidth(r)),a=atan(p.y,p.x);
    if(r>1.)discard;
    float grit=paper(p);
    vec3 gold=mix(vec3(.86,.484,.194),vec3(.417,.326,.636),uYin);
    vec3 light=mix(vec3(1.12,.91,.619),vec3(.764,.73,1.02),uYin);
    // Keep the snow and the paving visible between strokes.
    float stain=fbm(p*7.7+grit*.18);
    float alpha=(.043+.21*stain)*(1.-smoothstep(.68,.99,r+.18*(grit-.64)));
    vec3 col=mix(soot,vec3(.021,.007,.042),uYin)*alpha;
    float lines=0.;
    if(uMode<1.5){
      float size=uMode<.5?.345:.4;
      vec4 sy=taiji(turn(p,uSpin)/size,aa/size,uTime,light,.48);
      col=sy.rgb+col*(1.-sy.a);
      alpha+=sy.a*(1.-alpha);
      lines=.72*line(r-size,.006,aa);
      if(uMode<.5){
        vec2 oct=turn(p,-round(a*8./tau)*tau/8.);
        float h=oct.x;
        float gap=abs(oct.y)-.414214*h;
        lines+=.78*line(h-.907,.004,aa)+.22*line(h-.881,.003,aa);
        lines+=.31*line(h-.539,.003,aa)+.26*line(gap,.004,aa)*step(.4,h)*step(h,.91);
        float sweep=h-uWave+.041*(stain-.48);
        float moving=(.112*spot(sweep,162.)+.32*line(sweep,.009,aa))*uWaveA;
        col+=light*moving*step(.32,h)*step(h,.91)*grit;
        lines+=.21*compass(r*.997,a,aa,uSpin*.095);
      }else{
        lines+=.72*trigrams(turn(p,-uSpin*.61),.549,.112,aa);
        lines+=compass(r,a,aa,uSpin*.3);
      }
    }else{
      // The storm marks the entire damage radius, even between bolts.
      float ripple=.032*(grit-.7)+.01*sin(a*8.-uSpin*2.);
      lines=.58*line(r-.87+ripple,.0065,aa);
      lines+=.31*trigrams(turn(p,uSpin*.13),.69,.045,aa);
      float fan=.5+.5*sin(a*5.+r*14.+uSpin+grit*4.);
      col+=gold*.043*stain*fan*spot(r-.65,14.);
    }
    float wear=.33+.57*smoothstep(.22,.73,stain*.58+grit*.42);
    col+=mix(gold,light,grit*.42)*lines*wear*(.19+.55*grit);
    float fade=1.-smoothstep(uReveal-.05,uReveal,r);
    gl_FragColor=vec4(col,min(.72,alpha+.31*lines*wear))*uAlpha*fade;
  }
`,
  t3 = Object.freeze(
    Object.defineProperty({ __proto__: null, glyph: e3, seal: J2 }, Symbol.toStringTag, { value: 'Module' }),
  ),
  { min: o3, max: Sr, sin: Pr, cos: a3, PI: n3 } = Math;
function s3() {
  return new Me({
    name: 'Cinder / gilded brush',
    transparent: !0,
    depthWrite: !1,
    side: Ie,
    forceSinglePass: !0,
    premultipliedAlpha: !0,
    uniforms: { gain: { value: 1 } },
    vertexShader: `
      attribute vec4 pigment;
      attribute vec3 stroke;
      varying vec4 ink;
      varying vec3 st;
      void main(){
        st=stroke;
        ink=pigment;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec4 ink;
      varying vec3 st;
      uniform float gain;
      void main(){
        float u=st.x,y=st.y,kind=st.z;
        float a=gain*ink.w;
        if(kind<-.5){
          float grain=.5+.25*sin(71.*u+7.*y)+.25*sin(131.*u-17.*y);
          float d=abs(y+.09*sin(u*16.));
          float ridge=1.-smoothstep(.04,.26+.29*grain,d);
          float edge=1.-smoothstep(.0,.15,abs(y-.54+.07*grain));
          float body=1.-smoothstep(.14,.99,d+.19*grain);
          float fine=body*(.13+.34*grain)+.93*ridge+.44*edge;
          gl_FragColor=vec4(ink.rgb*fine*a,body*min(.92,a));
          return;
        }
        float x=abs(y);
        float aa=clamp(.67*fwidth(y),.018,.7);
        float edge=1.-smoothstep(1.-aa,1.,x);
        float lip=smoothstep(.74-aa,.92,x);
        float rib=1.-smoothstep(.01,.073+aa,x);
        float vein=.5+.5*cos(32.*x-6.*u+1.8*sin(u*7.));
        float light=.04+.39*rib+.83*lip+.072*vein;
        float cover=.28;
        if(kind<.5){
          light=.14+.34*(1.-x)+.56*rib;
          cover=.41;
        }else if(kind<1.5){
          light+=.17*pow(vein,6.)+.15*smoothstep(.46,.94,u);
        }else if(kind<2.5){
          light=.16+lip*.57+rib*.34+.41*step(.0,y)*u;
          cover=.61;
        }else if(kind<3.5){
          float fold=.5+.5*cos(12.57*y);
          light=.07+.21*fold+.24*lip+.54*smoothstep(.94,.97,u)+.18*rib;
          cover=.53;
        }
        float fade=edge*a;
        vec3 pigment=ink.rgb*light+min(ink.rgb,vec3(1.))*.5*lip*u;
        gl_FragColor=vec4(pigment*fade,min(.83,cover*fade));
      }`,
  });
}
const xi = 1700,
  Sn = 12,
  i3 = new B(0, 1, 0),
  r3 = Array.from({ length: 4 }, (e, t) =>
    Array.from({ length: Sn + 1 }, (o, c) => {
      const s = c / Sn,
        a = Math.pow(Sr(0, Pr(3.141593 * s)), 0.53);
      return t === 0
        ? a * (1.17 - 0.68 * s)
        : t === 1
          ? a * (0.48 + 1.04 * s)
          : t === 2
            ? (1 - Math.abs(2 * s - 1)) * 0.93
            : s * (1 - ie.smoothstep(s, 0.85, 1) * 0.17);
    }),
  );
function es(e, t) {
  (e.clearUpdateRanges(), e.addUpdateRange(0, t * e.itemSize), (e.needsUpdate = !0));
}
function H1(e, t) {
  const o = new ye();
  for (const [g, y] of [
    ['position', 3],
    ['stroke', 3],
    ['pigment', 4],
  ])
    o.setAttribute(g, new vt(new Float32Array(xi * 2 * y), y).setUsage(Rt));
  o.setIndex(new vt(new Uint16Array(xi * 6), 1).setUsage(Rt));
  const c = new Te(o, e);
  ((c.frustumCulled = !1),
    (c.onBeforeRender = () => {
      ((e.uniforms.gain.value = c.userData.gain), (e.uniformsNeedUpdate = !0));
    }));
  const { position: s, stroke: a, pigment: i } = o.attributes,
    n = o.index.array,
    r = Array.from({ length: 81 }, () => new B()),
    p = new B(),
    f = new B(),
    l = new B();
  let d = 0,
    h = 0;
  function m(g, y, b, w, k, z, x, M, P, S) {
    const $ = d;
    for (let A = -1; A <= 1; A += 2)
      (s.setXYZ(d, g + w * A, y + k * A, b + z * A),
        a.setXYZ(d, x, A, S),
        i.setXYZW(d++, M[0], M[1], M[2], P));
    x && ((n[h++] = $ - 2), (n[h++] = $ - 1), (n[h++] = $), (n[h++] = $), (n[h++] = $ - 1), (n[h++] = $ + 1));
  }
  function u(g, y, b, w, k, z = !1) {
    if (!(w < 0.005 || y <= 0 || d + (g + 1) * 2 > xi * 2)) {
      for (let x = 0; x <= g; x++) k(r[x], x / g);
      for (let x = 0; x <= g; x++) {
        const M = r[x],
          P = x / g;
        (p.subVectors(r[o3(g, x + 1)], r[Sr(0, x - 1)]),
          z ? p.set(-p.z, 0, p.x) : p.cross(f.subVectors(l, M)),
          p.setLength(y * (0.055 + 0.945 * Math.sqrt(Sr(0, Pr(n3 * P))))),
          m(M.x, M.y, M.z, p.x, p.y, p.z, P, b, w, -1));
      }
    }
  }
  function v(g, y, b, w, k, z, x, M, P, S, $, A, F = 0, j = 0) {
    if (A < 0.004 || S < 0.001 || d >= 112 * (Sn + 1) * 2) return;
    const q = r3[F],
      L = a3(j),
      I = Pr(j);
    for (let C = 0; C <= Sn; C++) {
      const U = C / Sn,
        N = 1 - U,
        R = N * g + U * w,
        V = N * y + U * k,
        O = N * b + U * z,
        T = N * w + U * x,
        D = N * k + U * M,
        _ = N * z + U * P,
        E = _ - O + 1e-5,
        Y = R - T,
        K = S * q[C],
        G = (K * L) / (Math.sqrt(E * E + Y * Y) || 1);
      m(N * R + U * T, N * V + U * D + 0.16 * K, N * O + U * _, G * E, K * I, G * Y, U, $, A, F);
    }
  }
  return {
    m: c,
    line: u,
    arc: v,
    paint(g, y) {
      ((d = h = 0),
        t.camera && l.copy(t.camera.position).sub(c.position).applyAxisAngle(i3, -c.rotation.y),
        y(g),
        o.setDrawRange(0, h),
        (c.visible = h > 0),
        h && (es(s, d), es(a, d), es(i, d), es(o.index, h)));
    },
  };
}
const { sin: te, cos: fe, PI: Re, min: Ha, max: Rn, exp: Dt } = Math,
  lt = 2 * Re,
  Oe = ie.smoothstep,
  $e = (e, t, o) => Oe(o, e, t),
  l3 = (e) => Rn(0, Ha(1, e)),
  we = (e) => {
    const t = te(e * 131.7 + 19.2) * 43758.5453;
    return t - Math.floor(t);
  },
  c3 = [0.012, 0.006, 0.004],
  D1 = {
    lamdu: [0.51, 0.63, 0.71],
    truongbach: [0.81, 0.91, 0.98],
    daimac: [0.86, 0.43, 0.16],
    huyenco: [0.42, 0.46, 0.38],
    daohoa: [0.95, 0.51, 0.49],
  },
  E1 = 4,
  f3 = 1.04,
  p3 = Object.freeze({ local: !1, gain: 0.24 });
function Lo(e, t) {
  ((e.rites ??= u3(e)), Object.assign(e.rites.arts, t), !e.makeLighting && e.budget >= 0.5 && e.rites.warm());
}
function u3(e) {
  const t = {},
    o = [],
    c = new Set(),
    s = new Map();
  let a, i, n, r;
  function p() {
    if (!(i || !e.makeLighting || !Object.values(t).some((b) => b.hold))) {
      if (!n) {
        const b = new kf({ map: e.crackTex, side: m1, depthPacking: Mf });
        ((b.shadowSide = m1),
          (n = new Wa(new Vt(1, 1), b, 1)),
          n.setColorAt(0, new et()),
          (n.castShadow = !0));
      }
      return n;
    }
  }
  function f() {
    if (e.budget < 0.5 || (e.budget === 1 && p() && ((i = e.keepPrepared(n)), (n = null)), a)) return;
    a = s3();
    const b = H1(a, e);
    (e.keepMesh(b.m.geometry, a), o.push(b));
  }
  function l(b, w, k, z) {
    if (e.lighting) return e.lighting.warning(b, w, k, z);
    const x = { pos: b, r: w };
    return ((r ??= new Set()).add(x), () => r.delete(x));
  }
  function d(b, w, k) {
    if (!(b != null && b.size)) return !1;
    if (b.size > 12) return !0;
    for (const z of b)
      if (z.covers ? z.covers(w, k, z.age) : (z.pos.x - w.x) ** 2 + (z.pos.z - w.z) ** 2 < (z.r + k) ** 2)
        return !0;
    return !1;
  }
  function h(b, w) {
    var k;
    return d((k = e.lighting) == null ? void 0 : k.zones, b, w) || d(r, b, w);
  }
  function m(b, w, k, z = 0, x = !1) {
    var S;
    const M = t[(S = w.sect) == null ? void 0 : S.id];
    if (
      !M ||
      (x && M.hold && (b.previewHold = w.previewT = Rn(b.previewHold, M.hold)), e.budget < 0.5 || !a) ||
      (z && M.intro && g(b, w, w.pos, z, k.dir, M.intro), !M.rise)
    )
      return;
    let P = w.sect.skills[4].aim === 'area' ? k.point : w.pos;
    (x && M.previewRange && (P = w.pos.clone().addScaledVector(k.dir, M.previewRange)),
      g(b, w, P, M.rise, k.dir, null, z));
  }
  function u(b, w, k) {
    const z = s.get(b);
    if (!(!z || z.opened))
      return ((z.opened = !0), (z.t = 0), z.m.position.set(w.x, 0, w.z), (z.m.rotation.y = k), z);
  }
  function v(b) {
    if (c.size >= E1) {
      for (const w of c)
        if (!w.local) {
          w.stop();
          break;
        }
      if (c.size >= E1) return !1;
    }
    return (c.add(b), (b.m.name = 'Cinder / imprint'), !0);
  }
  function g(b, w, k, z, x, M, P = 0) {
    var E, Y, K;
    const S = t[(E = w.sect) == null ? void 0 : E.id];
    if (!a || !S || e.budget < 0.5) return;
    const $ = b.ritePolish ?? 1,
      A = !!w.live || !!(w.local && b.ritePolish != null),
      F = !!S.rise;
    if (((Y = s.get(w)) == null || Y.stop(), s.size >= 8)) {
      if (!A) return;
      for (const G of s.values())
        if (!G.local) {
          G.stop();
          break;
        }
      if (s.size >= 8) return;
    }
    const j = o.pop() || H1(a, e),
      { m: q, line: L, arc: I } = j,
      C = e.time,
      U = A ? (S.life ?? 7.8) * (0.45 + 0.55 * $) : f3,
      N = S.camera && e.camera.position,
      R = S.color;
    (q.position.set(k.x, F ? k.y || 0 : 0.07, k.z),
      (q.rotation.y = N ? Math.atan2(N.x - k.x, N.z - k.z) : x ? Math.atan2(x.x, x.z) : 0),
      (q.renderOrder = F ? 2 : 3),
      (q.name = 'Cinder / rising'),
      (q.visible = !1),
      e.scene.add(q));
    let V,
      O = !1,
      T = 1,
      D = !1;
    const _ = {
      c: w,
      m: q,
      line: L,
      arc: I,
      local: A,
      ground: D1[(K = b.sceneryMap) == null ? void 0 : K.call(b)] || D1.lamdu,
      t: -P,
      pulseAge: 1 / 0,
      index: -1,
      opened: !F && !M,
      start: F
        ? e.light(k, {
            color: R,
            peak: A ? 28 : 9,
            attack: z + P,
            follow: k === w.pos,
            owner: w,
            height: 2.45,
            radius: 8,
            release: 0.42,
          })
        : e.light(q.position, {
            color: R,
            peak: A ? (M ? 19 : 31) : 11,
            radius: 9,
            attack: z,
            hold: 0.06,
            release: 0.29,
            weight: A ? 1.48 : 0.6,
            follow: !0,
          }),
      centerOn(G, H) {
        !_.final && !_.done && q.position.set(G, 0.07, H);
      },
      impact(G = q.position) {
        _.beat(0, G, !0);
      },
      beat(G, H, X = !1, J = X, ee = R) {
        var pe;
        _.done ||
          _.final ||
          e.budget < 0.5 ||
          ((_.index = G),
          (_.main = J),
          (_.final = X),
          (D = !0),
          _.start.cancel(),
          (pe = _.accent) == null || pe.cancel(),
          F
            ? ((_.accent = e.light(H, {
                color: ee,
                peak: A ? (J ? 48 : 24) : 9,
                height: 2.6,
                weight: A ? 1.55 : 0.72,
                attack: 0,
                impact: !0,
                radius: J ? 10 : 7,
                release: A ? (J ? 0.15 : X ? 1.4 : 0.44) : 0.27,
              })),
              J &&
                A &&
                (_.glow = e.light(H, {
                  color: ee,
                  peak: 21,
                  height: 2.52,
                  radius: 9,
                  attack: 0.11,
                  release: 1.39,
                  impact: !0,
                  owner: S.follow ? w : null,
                  follow: !!S.follow,
                })))
            : ((_.accent = e.light(H, {
                color: ee,
                peak: A ? 48 : 14,
                radius: 10,
                height: 2.42,
                weight: A ? 2.2 : 0.7,
                attack: 0,
                impact: !0,
                release: A ? (S.decay ?? 0.56) : 0.32,
              })),
              A &&
                (_.glow = e.light(H, {
                  color: ee,
                  peak: 16,
                  radius: 8,
                  attack: 0.37,
                  hold: 0.54,
                  release: 3.7,
                  weight: 0.89,
                }))),
          X && ((V = e.time), S.follow && q.position.copy(H), (_.mark = v(_))));
      },
      update(G) {
        if (
          _.done ||
          e.budget < 0.5 ||
          ((!_.opened || _.waiting) && w.dead) ||
          ((_.t = F ? _.t + G : e.time - C),
          (_.pulseAge = D ? 0 : _.pulseAge + G),
          (D = !1),
          (_.h = _.final ? (F ? _.pulseAge : e.time - V) : -1),
          (_.u = Ha(1, _.t / z)),
          !_.opened && _.t > (M ? z + 0.1 : 0.25))
        )
          return !1;
        const H = _.mark ? U : 0.74;
        if (_.final ? _.h >= H : _.t > (F ? 17 : z + (_.travel || 0) + 1.25)) return !1;
        (S.follow && !_.final && q.position.copy(w.pos),
          (_.full = A && e.budget === 1 && $ >= 0.4),
          (_.fade = _.final ? 1 - Oe(_.h, 0.15, H) : 1),
          (_.warned = h(q.position, S.pad ?? 7)),
          (T = _.warned ? 0.105 : Ha(1, T + G * 3.1)),
          (_.gain = T * (A ? 0.76 + 0.24 * $ : F ? 0.27 : 0.34)),
          (q.userData.gain = F ? _.gain : _.gain * (1 - Oe(_.h, H * 0.49, H))),
          O || (j.paint(_, M || S.draw), (O = !F && _.h >= 2.45)));
      },
      stop() {
        var G, H;
        _.done ||
          ((_.done = !0),
          _.start.cancel(),
          (G = _.accent) == null || G.cancel(),
          (H = _.glow) == null || H.cancel(),
          c.delete(_),
          s.delete(w),
          q.removeFromParent(),
          o.push(j));
      },
      dispose() {
        _.stop();
      },
    };
    return (s.set(w, _), e.add(_), _);
  }
  function y(b) {
    return s.get(b) ?? (!b.live && e.budget < 0.5 ? p3 : void 0);
  }
  return {
    arts: t,
    active: s,
    marks: c,
    warm: f,
    prepareDepth: p,
    prepare: m,
    open: g,
    release: u,
    shade: y,
    warning: l,
    danger: h,
  };
}
function Ot(e, t, o, c, s = 0) {
  const { t: a, h: i, u: n, line: r, ground: p, full: f, local: l } = e,
    d = f ? 44 : l ? 19 : 7;
  for (let h = 0; h < d; h++) {
    const m = we(h + 3),
      u = we(h + 69),
      v = we(h + 159),
      g = h * 2.4,
      y = (0.12 + 0.36 * u) * c;
    let b, w, k, z, x, M;
    if (i < 0) {
      const $ = (m + a * (0.72 + 0.44 * n)) % 1;
      ((b = t * (0.94 - 0.8 * $)),
        (k = g + $ * $ * 2.8),
        (w = $ * $ * (0.28 + 1.7 * v)),
        (x = h % 3 ? o : p),
        (z = (0.52 + n) * te(Re * $)),
        (M = $));
    } else {
      const $ = 0.56 + 0.82 * v,
        A = Ha(1, i / $),
        F = Ha(1, Rn(0, (i - $) / 0.26));
      ((b = t * (0.08 + (0.34 + 0.53 * m) * (A * (2 - A) + 0.08 * F))),
        (w = 7.8 * $ * $ * A * (1 - A) + 0.56 * F * (1 - F)),
        (k = g + 0.48 * A),
        (M = (1 - F) * te(11 * i + u * 27)),
        (x = h % 4 ? o : c3),
        (z = (0.54 + v) * (1 - Oe(i, 1.28 + 0.42 * m, 2.42))));
    }
    const P = b * fe(k),
      S = b * te(k) + s;
    r(
      3,
      y * 0.23,
      x,
      z,
      ($, A) => {
        const F = (2 * A - 1) * y;
        $.set(P + F * fe(g), Rn(0, w + F * M), S + F * te(g));
      },
      w < 0.05,
    );
  }
}
const jo = [0.005, 0.005, 0.011],
  ht = [2.18, 1.94, 1.26],
  G0 = [3.7, 3.35, 2.4],
  Z0 = [0.68, 0.53, 0.24],
  J0 = 16773040;
function d3({ line: e, h: t, local: o }, c, s) {
  const a = Dt(-6 * t);
  for (const i of [-1, 1]) {
    const n = (l, d, h) => {
        l.set(i * (d * fe(s) - h * te(s)), 0.03, i * (h * fe(s) + d * te(s)));
      },
      r = (l, d) => {
        const h = Re * (d - 0.5);
        n(l, c * fe(h), c * te(h));
      },
      p = (l, d) => n(l, c * 0.5 * te(d * Re), c * 0.5 * (1 + fe(d * Re))),
      f = (l, d) => n(l, c * 0.087 * fe(lt * d), c * (0.5 + 0.087 * te(lt * d)));
    for (const [l, d, h] of [
      [r, 0.42, 34],
      [p, 0.51, 29],
      [f, 0.44, 19],
    ])
      (e(h, d * 1.85, jo, 0.91, l, !0),
        e(h, d * (i > 0 ? 0.85 : 0.45), i > 0 ? ht : Z0, 0.34 + 0.63 * a, l, !0));
    if (o)
      for (let l = 0; l < 5; l++) {
        const d = 0.176 * l;
        e(
          14,
          0.21,
          i > 0 ? jo : ht,
          i > 0 ? 0.74 : 0.22 + a,
          (h, m) => {
            const u = Re * (d + m * 0.12 - 0.41);
            n(h, (c + 0.62) * fe(u), (c + 0.62) * te(u));
          },
          !0,
        );
      }
  }
}
const h3 = {
  color: J0,
  decay: 0.21,
  draw(e) {
    const { line: t, u: o, t: c, h: s, mark: a, full: i, local: n } = e;
    if (s < 0) {
      const r = Oe(o, 0.69, 0.96);
      for (let p = 0; p < (n ? 6 : 2); p++) {
        const f = (d, h) => {
            const m = p * Re + c * (1.8 + r * 0.4) + 4.7 * h + 0.14 * p,
              u = (7.3 - 0.45 * p) * (1 - 0.94 * h);
            d.set(u * fe(m), 0.08 + 0.19 * te(Re * h) + h * h * (1 + 5.2 * r + 0.34 * p), u * te(m));
          },
          l = Oe(o, 0, 0.16) * (0.48 + 0.45 * o);
        (t(42, 0.71, jo, l, f), t(42, p % 2 ? 0.12 : 0.35, ht, l, f));
      }
    } else {
      const r = Dt(-8 * s),
        p = 1 - Oe(s, 0.07, 0.63);
      if ((a && d3(e, 4.97, 0.72), p > 0))
        for (let f = 0; f < 24; f += i ? 1 : n ? 2 : 4) {
          const l = (f * lt) / 24 + 0.19,
            d = (f % 3 === 0 ? 5.4 : 1.36) * (0.62 + 0.52 * we(f)),
            h = (m, u) => {
              const v = (0.27 + 0.73 * u) * (6.29 + 1.16 * we(f + 7)) * (1 - 0.19 * r),
                g = l + 0.06 * te(u * Re) + s * 0.35;
              m.set(v * fe(g), 0.1 + u * d * (1.21 - 0.58 * s), v * te(g));
            };
          (t(8, 0.42, jo, 0.86 * p, h),
            t(8, f % 3 === 0 ? 0.255 : 0.133, G0, (0.32 + 0.63 * r) * p, h),
            f % 3 === 0 &&
              t(3, 0.18, ht, p, (m, u) => {
                (h(m, 0.36), (m.x += te(l) * (u - 0.5) * 1.72), (m.z -= fe(l) * (u - 0.5) * 1.72));
              }));
        }
    }
    Ot(e, 7.5, ht, 1.13);
  },
};
function B1({ line: e, yang: t, local: o }, c, s) {
  for (let a = 0; a < 8; a++) {
    const i = [7, 3, 5, 1, 0, 4, 2, 6][a],
      n = ((t ? 1 : -1) * a * Re) / 4,
      r = (f, l, d) => f.set(fe(n) * d - te(n) * l, 0.018, te(n) * d + fe(n) * l),
      p = (f, l) => r(f, 4.86 * (l - 0.5), 5.82);
    if ((e(8, 0.39, jo, c, p, !0), e(8, 0.143, ht, c * (0.36 + s), p, !0), o))
      for (let f = 0; f < 3; f++) {
        const l = (i & (1 << f)) === 0;
        for (let d = 0; d <= (l ? 1 : 0); d++) {
          const h = (m, u) => {
            const v = 3.92 + 0.55 * f,
              g = l ? (d ? 1 : -1) * (0.071 + 0.254 * u) : 0.65 * (u - 0.5);
            r(m, v * g, v);
          };
          (e(5, 0.36, jo, c * 0.89, h, !0), e(5, 0.168, ht, c * (0.28 + s), h, !0));
        }
      }
  }
}
function m3({ line: e, u: t, ground: o, local: c }) {
  for (let s = 0; s < (c ? 12 : 4); s++)
    e(9, 0.117, s % 3 ? ht : o, 0.58, (a, i) => {
      const n = 0.6 * t + 0.4 * i,
        r = 3 * (1 - n) + 0.25,
        p = s * 2.4 + n * 1.84;
      a.set(r * fe(p), n * n * 1.98, r * te(p));
    });
}
const v3 = {
    color: J0,
    decay: 0.18,
    intro: m3,
    draw(e) {
      const { line: t, t: o, u: c, h: s, full: a, local: i, mark: n } = e;
      if (s < 0) {
        const r = Oe(c, 0.78, 1);
        for (let p = 0; p < (i ? 4 : 2); p++) {
          const f = (l, d) => {
            const h = (e.yang ? 1 : -1) * (o * 1.4 + d * 3.36) + (p * Re) / 2,
              m = 7.34 - d * (3.7 + 2.48 * r),
              u = d * d * 4.86 + 0.28 * te(Re * d) * (1 + te(15 * d + 2 * o));
            l.set(m * fe(h), u, m * te(h));
          };
          if ((t(41, 0.48, jo, 0.81, f), t(41, 0.158, ht, 0.43 + c * 0.37, f), i)) {
            const l = e.yang ? 1 : -1,
              d = l * o * 1.4 + (p * Re) / 2;
            t(
              20,
              0.138,
              ht,
              0.48,
              (h, m) => {
                const u = d - l * Re * 0.51 * m;
                h.set(7.5 * fe(u), 0.037, 7.5 * te(u));
              },
              !0,
            );
            for (let h = 0; h < 2; h++) {
              const m = 0.29 + 0.38 * h;
              t(24, 0.153, ht, 0.66, (u, v) => {
                f(u, m);
                const g = d + l * 3.36 * m,
                  y = v * 6.83,
                  b = (1.15 - 0.28 * h) * (1 - 0.86 * v),
                  w = te(y) * b,
                  k = 1.15 - 0.28 * h - fe(y) * b;
                ((u.x -= l * te(g) * w + fe(g) * k), (u.z += l * fe(g) * w - te(g) * k), (u.y += 0.34 * k));
              });
            }
          }
        }
        if (e.since != null) {
          const p = o - e.since;
          p < 0.27 &&
            t(15, 0.157, ht, 0.87 * (1 - Oe(p, 0, 0.27)), (f, l) => {
              const d = te(Re * l);
              f.set(
                e.x + (e.bx - e.x) * l + d * (we(31 * l) - 0.5),
                e.y + (e.by - e.y) * l,
                e.z + (e.bz - e.z) * l + 0.31 * d * te(l * 18),
              );
            });
        }
        r > 0 && B1(e, r * 0.78, 0.14);
      } else {
        const r = Dt(-s * 7),
          p = 1 - Oe(s, 0.02, 0.57);
        n && B1(e, 1, 0.83 * r);
        for (let f = 0; f < 8; f++) {
          const l = (f * Re) / 4 + 0.17,
            d = (h, m) => {
              const u = m * 3.81,
                v = (we(m * 15 + 7 * f) - 0.5) * 0.6;
              h.set(fe(l) * u + te(l) * v, 0.04, te(l) * u - fe(l) * v);
            };
          if (
            (n && (t(14, 0.24, jo, 0.85, d, !0), t(14, 0.092, ht, 0.17 + r, d, !0)),
            p > 0 && (i || f % 2 === 0))
          ) {
            const h = (m, u) => {
              const v = (2.46 + 3.76 * u) * (0.88 + 0.16 * we(f * 27 + u * 7)),
                g = l + 0.37 * u + 0.24 * (we(42 * f + u * 16) - 0.5);
              m.set(v * fe(g), u * (5.95 + 1.04 * fe(f * 7)) + 0.6 * u * te(31 * u), v * te(g));
            };
            if ((t(18, 0.274, Z0, p, h), t(18, 0.136, G0, p * (0.46 + 0.86 * r), h), a || f % 2))
              for (const m of [0.44, 0.67])
                t(7, 0.085, ht, 0.95 * p, (u, v) => {
                  h(u, m);
                  const g = v * (1.62 + 0.38 * we(f + v * 7));
                  ((u.x += g * fe(l + 1.32)), (u.z += g * te(l + 1.32)), (u.y += v * (1 + 0.6 * te(19 * v))));
                });
          }
        }
      }
      Ot(e, 7.46, ht, 0.87);
    },
  },
  Hn = `
  vec3 colour(float yin){return mix(vec3(.95,.493,.191),vec3(.468,.312,.767),yin);}
  vec3 white(float yin){return mix(vec3(1.45,1.15,.748),vec3(.981,.932,1.46),yin);}
  vec3 dark(float yin){return mix(vec3(.022,.017,.012),vec3(.018,.014,.032),yin);}
`,
  g3 = `
  varying vec4 vP;
  varying float vX;
  ${Hn}
  void main(){
    if(vP.x<.002)discard;
    float x=abs(vX*2.-1.),y=vP.y;
    float aa=min(.32,.39*fwidth(vX));
    float arc=1.-smoothstep(.008,.061+aa,x);
    float corona=exp(-x*x*31.);
    float outer=exp(-x*x*5.);
    float charge=.87+.13*sin(vP.w*97.+2.1*cos(vP.w*56.));
    vec3 col=white(y)*arc*1.73*vP.z;
    col+=colour(y)*(.29*corona*vP.z+.044*outer);
    float ink=outer*(.061+.31*y);
    gl_FragColor=vec4(col+dark(y)*ink,ink)*(vP.x*charge);
  }
`,
  y3 = `
  uniform sampler2D uCrack;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vI;
  ${me}
  ${Hn}
  void main(){
    vec2 p=vUv*2.-1.;
    float r=length(p),age=(uTime-vI.x)/max(.01,vI.y);
    if(r>1.||age<0.||age>=1.)discard;
    float a=fract(vI.z)*6.283185,y=step(8.,vI.z);
    vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
    float grit=fbm(p*8.)+.19*vnoise(p*62.);
    float edge=1.-smoothstep(.63,1.,r+(grit-.47)*.25);
    float crack=texture2D(uCrack,.5+q*.5+.05*(grit-.55)).a*edge*smoothstep(.11,.54,grit);
    float heat=exp(-age*5.7);
    float row=clamp(round(5.2*p.y)+1.,0.,2.);
    float bit=mod(floor(floor(vI.z)/exp2(row)),2.);
    float gap=max(bit,smoothstep(.041,.06,abs(p.x)));
    vec2 bar=abs(vec2(p.x,p.y-(row-1.)/5.2));
    float d=max(bar.x-.317,bar.y-.039);
    float glyph=gap*(1.-smoothstep(-.006,.012,d))*smoothstep(.058,.18,age);
    float patina=grit*(.47+.38*heat);
    float reveal=1.-smoothstep(.0,.17,r-age*18.);
    float fade=(1.-smoothstep(.49,1.,age))*reveal;
    float al=max(.36*glyph,edge*(.142+.242*grit));
    vec3 col=dark(y)*al+colour(y)*(glyph*patina*.44+crack*.195);
    col+=white(y)*crack*(.55*heat+.059)*grit;
    gl_FragColor=vec4(col,al)*fade;
  }
`,
  w3 = `
  uniform float uYin,uDis;
  uniform vec3 uSun;
  varying vec3 vN,vW,vLocal;
  varying float vLift;
  ${me}
  ${Hn}
  void main(){
    float n=fbm(vW.xz*4.2+vW.y*2.5);
    float fleck=vnoise(vW.xz*53.);
    float wash=smoothstep(uDis,uDis+.17,n);
    vec3 V=normalize(cameraPosition-vW),N=normalize(vN);
    float light=max(.0,dot(N,uSun));
    float spec=pow(max(0.,dot(N,normalize(V+uSun))),32.);
    float d=abs(vLocal.z+.117*(n-.47));
    float end=1.-smoothstep(.355,.505,abs(vLocal.x)+.065*(n-.46));
    float feather=(1.-smoothstep(.17,.475,d))*end;
    float patina=smoothstep(.13,.74,n+.35*(fleck-.5));
    float goldDust=.23+.66*patina;
    float glint=exp(-340.*(d-.204)*(d-.204));
    float pulse=.81+.58*vLift;
    vec3 col=colour(uYin)*goldDust*(.21+.24*light+.31*glint);
    col+=white(uYin)*(.28*spec+.22*vLift+.23*glint*fleck)*patina;
    float alpha=.18+.28*patina+.13*vLift;
    gl_FragColor=vec4(col*pulse,alpha)*feather*wash;
  }
`,
  x3 = `
  uniform float uMode,uTime;
  varying vec2 vUv;
  varying vec3 vN,vV;
  void main(){
    vec3 p=position;
    if(uMode<1.5){
      float v=uv.y,t=uTime,vortex=v*14.-t*4.6;
      float along=max(0.,sin(3.141593*v));
      float breath=sin(vortex+.68*sin(t*1.5-v*6.))+.6*sin(2.47*vortex);
      vec2 bend=vec2(sin(7.*v+t*2.2)+.53*sin(vortex),cos(12.*v-t*3.2)+.45*breath);
      if(uMode<.5){
        p.xy*=.63+.106*breath;
        p.xy+=along*(.153*bend+.038*vec2(sin(v*57.-t*8.),cos(v*44.-t*5.)));
      }else{
        p.xy*=.37+.66*along+.155*breath;
        p.xy+=along*(.24*bend+.07*normal.xy*sin(uv.x*18.8496+vortex));
      }
    }
    vec4 mv=modelViewMatrix*vec4(p,1.);
    vUv=uv;vV=-mv.xyz;vN=normalize(normalMatrix*normal);
    gl_Position=projectionMatrix*mv;
  }
`,
  b3 = `
  uniform float uMode,uYin,uAlpha,uTime,uLen,uHead;
  varying vec2 vUv;
  varying vec3 vN,vV;
  ${me}
  ${Hn}
  void main(){
    float face=clamp(abs(dot(normalize(vN),normalize(vV))),0.,1.);
    float u=vUv.x,v=vUv.y,y=uYin,t=uTime;
    vec3 light=white(y),fire=colour(y),ink=dark(y);
    float a=0.;
    vec3 col=vec3(0.);
    if(uMode<1.5){
      if(v>uHead)discard;
      float h=v*uLen;
      float angle=6.2831853*u;
      float phase=sin(angle+.58*h-1.71*t)+.42*cos(2.*angle+.88*h-t*2.37);
      float n=fbm(vec2(phase*3.2,h*.46-t*4.));
      float fibre=vnoise(vec2(phase*20.+n*3.,h*1.12-t*10.));
      float rush=smoothstep(.33,.82,n+.21*(fibre-.5));
      float ends=smoothstep(.0,.022,v)*(1.-smoothstep(uHead-.016,uHead,v));
      if(uMode<.5){
        float core=pow(face,18.);
        float flare=pow(.5+.5*cos(h*1.72-t*16.+n*4.),5.);
        col=light*core*(.11+.62*rush+.22*flare)+fire*face*(.032+.15*fibre*rush);
        a=face*(.052+.136*y)*(.4+n);
      }else{
        float wisp=pow(rush,2.)*smoothstep(.0,.56,face);
        col=fire*(.105*wisp+.024*n*face)+light*fibre*wisp*.089;
        a=(.085+.114*y)*face*(.16+.8*rush);
      }
      a*=ends;col*=ends;
    }else if(uMode<2.5){
      if(u>uHead)discard;
      float n=fbm(vec2(17.*u-6.*t,sin(u*31.-t*3.)+.6*cos(v*6.2831853)));
      float charge=smoothstep(.39,.76,n);
      float taper=smoothstep(.0,.12,u)*(1.-smoothstep(uHead-.13,uHead,u));
      col=mix(fire,light,n)*face*charge*.205*taper;
      a=.092*taper*face*charge;
    }else if(uMode<3.5){
      float n=fbm(vec2(u*28.,v*2.-t*4.));
      float r=exp(-v*4.)*(1.-smoothstep(.3,.82,v));
      col=mix(fire,light,n)*r*(.033+.29*n);
      a=r*.21;
    }else if(uMode<4.5){
      if(v<1.-uHead)discard;
      float n=fbm(vec2(u*24.+v*1.4,t*7.+v*1.8));
      float sparks=smoothstep(.57,.72,n);
      float fade=(1.-smoothstep(.75,1.,v))*smoothstep(.0,.054,v);
      float spine=pow(face,27.);
      col=(light*(spine*.48+sparks*.46)+fire*n*.152)*fade*face;
      a=fade*(.077+.126*y+.23*spine)*face;
    }else{
      float diffuse=pow(face,3.);
      float hot=pow(face,14.);
      col=fire*.23*diffuse+light*.83*hot;
      a=(.17+.33*y)*diffuse;
    }
    gl_FragColor=vec4(col+ink*a,a)*uAlpha;
  }
`,
  k3 = `
  uniform float uMode,uTime,uFunnel,uRc;
  uniform vec2 uCenter,uToCam;
  varying vec2 vP;
  varying float vH,vNear;
  varying vec3 vNw,vWp;
  ${me}
  void main(){
    vec3 p=position;
    vec2 q=p.xz;
    float r=length(q),a=atan(q.y,q.x);
    float n=fbm(q*5.1+vec2(uTime*.15,p.y*1.72));
    float curl=.65*sin(4.*a+4.*r+uTime*.66)+.35*cos(7.*a-3.*r);
    if(uMode>.5){
      p+=normal*((n-.48)*.38+.071*curl);
      p.y+=.138*curl+.62*(n-.5);
    }else{
      p.y+=(n-.51)*.62+.15*curl-(1.-smoothstep(.21,.59,r))*uFunnel;
    }
    p.xz*=1.+.091*curl;
    vP=p.xz;vH=p.y;
    vec4 wp=modelMatrix*vec4(p,1.);
    vNw=normalize(mat3(modelMatrix)*normal);vWp=wp.xyz;
    vNear=dot((wp.xz-uCenter)/uRc,uToCam);
    gl_Position=projectionMatrix*viewMatrix*wp;
  }
`,
  M3 = `
  uniform float uMode,uYin,uAlpha,uTime,uFlash,uEye;
  uniform vec2 uFlashP;
  varying vec2 vP;
  varying float vH,vNear;
  varying vec3 vNw,vWp;
  ${me}
  ${Hn}
  void main(){
    float r=length(vP),a=atan(vP.y,vP.x),y=uYin;
    float shear=a-1.03*r+.16*uTime;
    vec2 wind=vec2(cos(shear),sin(shear))*r;
    float swell=fbm(wind*6.9+vec2(vH*.49,uTime*.26));
    float ash=fbm(wind*14.6+vec2(swell*1.56+uTime*.6,vH*.67));
    float silk=vnoise(vec2(wind.x*46.+ash*4.,wind.y*48.+swell*8.));
    float n=swell*.42+ash*.42+silk*.16;
    // Feather the volume on both sides, with isolated dense pockets.
    // The warmer or cooler cast light peaks where the bolt originates.
    float veil=1.-.88*smoothstep(-.27,.59,vNear);
    float facing=abs(dot(normalize(vNw),normalize(cameraPosition-vWp)));
    float density=smoothstep(.232,.629,n+.075*cos(3.*shear+.8*swell));
    float edge=smoothstep(.2,.4,r+.24*(n-.45))*(1.-smoothstep(.615,.99,r+.58*(.45-n)));
    float al=density*veil*edge*(uMode>.5?.736:.51);
    if(uMode>.5)al*=smoothstep(.03,.62,facing);
    float flash=uFlash*exp(-dot(vP-uFlashP,vP-uFlashP)*17.);
    float eye=uEye*exp(-26.*(r-.31)*(r-.31));
    float fire=flash+.52*eye;
    float vein=1.-smoothstep(.0,.035,abs(ash+.13*silk-.52));
    vec3 shadow=mix(vec3(.037,.048,.061),vec3(.041,.034,.057),y);
    vec3 silver=mix(vec3(.29,.307,.34),vec3(.265,.229,.362),y);
    float scattered=smoothstep(.33,.85,n+.178*vH+.052*silk);
    vec3 col=mix(shadow,silver,scattered);
    col+=colour(y)*(.044*vein+.071)*(.41+silk);
    col+=white(y)*fire*(.26+.83*vein+.54*silk);
    col=col*al+white(y)*fire*veil*edge*(.043+.093*ash);
    gl_FragColor=vec4(col,al)*uAlpha;
  }
`,
  z3 = Object.freeze(
    Object.defineProperty(
      {
        __proto__: null,
        cloud: M3,
        cloudVertex: k3,
        energy: b3,
        flow: x3,
        lightning: g3,
        mark: y3,
        tablet: w3,
      },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  S3 = `
  uniform float mode,age,radius,width,spin;
  varying vec3 brush;
  const float tau=6.2831853;
  void main(){
    float x=position.x,s=position.y,j=position.z;
    float lane=mod(j,2.);
    float a=0.,r=radius,h=0.,u=x;
    float envelope=pow(max(0.,sin(x*3.141593)),.62);
    float w=s*width*envelope;
    vec3 p;
    if(mode<.5){
      // A broken brush stroke sweeps the ground with the impact.
      a=j*3.141593+x*3.56+spin+age*1.16;
      r+=width*(.21*sin(7.*a+age*3.)+.13*cos(23.*a))+w;
      p=vec3(sin(a)*r,.006*j,cos(a)*r);
    }else if(mode<1.5){
      // Shattered slivers driven up and out at the end of a cast.
      a=j*tau/9.+x*1.74+spin+age*.8;
      r*=.41+.59*x;
      h=radius*width*(.22+.37*lane+.18*cos(j*4.1))*envelope;
      p=vec3(sin(a)*(r+.29*w),h+w*.74,cos(a)*(r+.29*w));
    }else if(mode<2.5){
      // Short, lifting gesture at the caster's feet.
      a=j*3.141593+(x*3.6+age*2.6)*spin;
      r*=.45+.55*x;
      h=.03+age*(.43+1.04*x)+w;
      p=vec3(sin(a)*r,h,cos(a)*r);
    }else if(mode<3.5){
      // The point of a travelling stroke follows actual dash distance.
      a=spin*(x*4.64+j*2.094+age*2.+.45*sin(j+x*6.));
      r=.19+.43*envelope+.15*sin(x*8.+j);
      h=.56+.37*sin(a)+.28*age+.19*sin(7.*x);
      p=vec3(cos(a)*(r+w),h+w,radius*x);
    }else if(mode<4.5){
      // Two opposing currents pull inwards with Taiji Diagram.
      a=j*3.141593+spin+x*4.82;
      r*=1.-.94*x;
      h=.065+(.41+.32*sin(x*7.+spin))*envelope;
      p=vec3(sin(a)*(r+w),h+w*.64,cos(a)*(r+w));
    }else{
      // Gather the falling blades into the axis of the great sword.
      a=j*1.0471976+x*3.7+spin;
      r*=(1.-x)*(1.-x)*.82+.038;
      h=x*7.8;
      p=vec3(sin(a)*(r+w),h,cos(a)*(r+w));
    }
    brush=vec3(u,s,j);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`,
  P3 = `
  uniform float mode,age,alpha;
  uniform vec3 tint;
  varying vec3 brush;
  ${me}
  void main(){
    float x=brush.x,y=brush.y;
    float f=fbm(vec2(x*5.-age*4.,y*4.6+brush.z));
    float grain=vnoise(vec2(x*39.+f*2.,y*32.));
    float d=abs(y-.32*(f-.47));
    float core=1.-smoothstep(.017,.18+fwidth(y)*.45,d);
    float ink=smoothstep(.17,.69,f+.26*grain)*(1.-smoothstep(.17,.99,d));
    float gain=alpha*smoothstep(.0,.18,x)*(1.-smoothstep(.82,1.,x));
    float dark=mode>1.5?step(.5,mod(brush.z,2.)):0.;
    vec3 col=mix(tint*.37,vec3(.005,.012,.024),dark)*ink;
    col+=tint*core*(.37+.48*grain)*mix(1.,.6,dark);
    float al=ink*mix(.44,.91,dark)+.19*core;
    gl_FragColor=vec4(col,al)*gain*(.47+.37*smoothstep(.25,.83,f));
  }
`,
  bi = new Map();
function Q1(e) {
  if (bi.has(e)) return bi.get(e);
  const t = [],
    o = [];
  for (let s = 0; s < e; s++)
    for (let a = 0; a <= 56; a++) {
      const i = t.length / 3;
      (t.push(a / 56, -1, s, a / 56, 1, s), a && o.push(i - 2, i - 1, i, i - 1, i + 1, i));
    }
  const c = new ye();
  return (c.setAttribute('position', new re(t, 3)), c.setIndex(o), bi.set(e, c), c);
}
function A3(e, t, o, c, s) {
  const a = s.uniforms,
    i = this.userData;
  ((a.mode.value = i.mode),
    (a.radius.value = i.r),
    (a.width.value = i.w),
    (a.spin.value = i.spin),
    (a.age.value = i.t),
    (a.alpha.value = i.a),
    a.tint.value.copy(i.tint),
    (s.uniformsNeedUpdate = !0));
}
const Y1 = [0.71, 0.864, 0.977],
  Ar = [1.09, 0.669, 0.292],
  ec = [0.641, 0.49, 0.918],
  X1 = (e) => (e[2] > e[0] ? ec : Ar),
  $3 = { ...t3, ...Rf, ...z3 },
  F3 = { kiem: [0.85, 1.74, 3.54, 3.93, 4.45, 0.96], khi: [0.92, 1.75, 5.86, 3.74, 6.96, 0.96] };
function j3(e, t, o, c) {
  const s = t.sect;
  if (e.started || !Jr.includes(e.sceneryMap()) || (s.id !== 'vodang' && s.id !== 'vodangKhi')) return;
  const a = s.id === 'vodangKhi';
  if (
    ((e.previewHold = Math.max(e.previewHold, F3[a ? 'khi' : 'kiem'][o])),
    a && c != null && c.ln && t.kit.ln && (t.kit.ln.n = c.ln.n),
    !a && o === 3)
  )
    for (const i of [0.84, 1.97]) e.after(i, () => s.onParry(e, t));
}
function q3(e) {
  Lo(e, { vodang: h3, vodangKhi: v3 });
  const t = new Me({
    name: 'Wudang / brush',
    vertexShader: S3,
    fragmentShader: P3,
    side: Ie,
    transparent: !0,
    premultipliedAlpha: !0,
    depthWrite: !1,
    uniforms: {
      mode: { value: 0 },
      age: { value: 0 },
      spin: { value: 0 },
      radius: { value: 1 },
      width: { value: 0 },
      alpha: { value: 0 },
      tint: { value: new et() },
    },
  });
  ((t.forceSinglePass = !0), e.keepMesh(Q1(2), t));
  function o(s, a, i, n, r, p) {
    const f = new Te(Q1(a), t);
    return (
      (f.name = p),
      f.position.set(i.x, n, i.z),
      (f.onBeforeRender = A3),
      (f.renderOrder = s === 0 ? 6 : 12),
      (f.frustumCulled = !1),
      (f.userData = { mode: s, r: 1, t: 0, a: 0, w: 0.1, spin: 0, tint: new et(...r) }),
      e.scene.add(f),
      f
    );
  }
  function c(s, a, i) {
    const n = s.userData;
    let r = 0;
    return e.add({
      update(p) {
        return ((r += p), (n.t = Math.min(1, r / a)), i(n, n.t, r), r < a);
      },
      dispose() {
        s.removeFromParent();
      },
    });
  }
  return {
    shaders: $3,
    projection: Tf,
    cache: {},
    flash(s, a, i, n, r) {
      e.flash(s, e.lighting ? 16773040 : a, i * 0.69, n, r);
    },
    burst(s, a) {
      e.burst(s, { ...a, size: (a.size ?? 0.3) * 0.69 });
    },
    glow(s, a) {
      e.glow(s, { ...a, size: a.size * 0.79, a: a.a * 0.57 });
    },
    ring(s, { r0: a, r1: i, color: n, width: r, dur: p, y: f = 0.062, ease: l = 2.5 }) {
      const d = o(0, 2, s, f, X1(n), 'Wudang / pulse');
      return (
        (d.userData.spin = (s.x + s.z) * 0.38),
        c(d, p, (h, m) => {
          ((h.r = i + (a - i) * Math.pow(1 - m, l)),
            (h.w = r * (1.1 + 1.5 * m)),
            (h.a = 0.84 * (1 - m) * (1 - 0.41 * m)));
        })
      );
    },
    dome(s, { r0: a, r1: i, dur: n, color: r, squash: p = 0.8 }) {
      const f = o(1, 9, s, 0.05, X1(r), 'Wudang / burst');
      return c(f, n, (l, d) => {
        ((l.r = i + (a - i) * (1 - d) ** 3), (l.w = p * 0.69), (l.a = (1 - d) * 0.79));
      });
    },
    release(s, a, i, n = !1) {
      var v, g;
      const r = s.sect.id === 'vodangKhi',
        p = r && a > 0 && a < 5 && ((g = (v = s.kit) == null ? void 0 : v.ln) == null ? void 0 : g.n) & 1,
        f = a === 5,
        l = a === 4,
        d = o(f ? 3 : 2, f ? 3 : 2, s.pos, 0.025, r ? (p ? ec : Ar) : Y1, 'cinder-qi/strokes'),
        h = d.position,
        m = i == null ? void 0 : i.dir;
      ((d.rotation.y = m ? Math.atan2(m.x, m.z) : s.facing || 0), (d.userData.spin = p ? -1 : 1));
      const u = (s.live ? 1 : 0.55) * (a === 0 ? 0.55 : 1);
      return c(d, f ? 0.56 : l ? 0.79 : 0.408, (y, b, w) => {
        if (f) {
          const k = s.pos;
          (n
            ? (y.r = 42 * Math.min(0.17, w))
            : w < 0.225 && m && (y.r = Math.max(0, (k.x - h.x) * m.x + (k.z - h.z) * m.z)),
            (y.w = 0.19),
            (y.a = u * (1 - ie.smoothstep(b, 0.17, 1))));
        } else
          ((y.r = (l ? 1.66 : 1.05) * (0.75 + b * 0.55)),
            (y.w = 0.22),
            (y.a = u * Math.sin(b * Math.PI) * 0.78));
      });
    },
    whirl(s) {
      return o(4, 2, s, 0.025, Y1, 'Wudang / inward currents');
    },
    converge(s, a, i) {
      const n = o(5, 6, s, 0.11, Ar, 'Wudang / convergence');
      return (
        n.quaternion.setFromUnitVectors(new B(0, 1, 0), a),
        c(n, i, (r, p) => {
          ((r.r = 7.5 * (1 - 0.91 * p)),
            (r.w = 0.165),
            (r.spin = p * 4.37),
            (r.a = Math.sin(p * Math.PI) * 0.93));
        })
      );
    },
  };
}
const tc = `
  float stroke(float x, float w) {
    float aa = max(.0002, fwidth(x)*.62);
    return (1.-smoothstep(w-aa,w+aa,abs(x))) * min(1.,w*1.7/aa);
  }
  float diamond(vec2 p, float size, float width) {
    return stroke(abs(fract(p.x)-.5) + abs(p.y) - size, width);
  }
`,
  L3 = `
  uniform float uTime; uniform vec3 uPal[10];
  varying vec3 vN, vWP, vI, vK; varying vec2 vUv; varying float vSeed;
  ${me}
  ${tc}
  void main(){
    float kind=vK.x, fi=floor(vI.r+.0005), dis=max(0.,vI.r-fi);
    float pi=vK.y>=0.?vK.y:fi, ek=floor(vI.b*.1+.0005), lit=vI.b-ek*10.;
    vec3 base=uPal[int(pi+.5)];
    vec3 gold=vec3(.94,.49,.096), silver=vec3(.69,.85,1.);
    bool ivory=abs(pi-3.)<.5;
    vec3 edge=ek>2.5?gold:ek>1.5?silver:vec3(1.,.21,.022);
    vec3 foil=ivory?silver:gold;
    float x=vUv.x, y=vUv.y*2.-1., d=abs(y);
    float grain=vnoise(vUv*vec2(110.,41.)+vSeed);
    float stitch=0., heat=0., burn=0.;
    if(dis>.001){
      float ash=fbm(vUv*vec2(5.,3.)+vSeed*.37)-dis*1.24+.1;
      if(ash<0.) discard;
      burn=1.-smoothstep(.0,.07,ash);
    }
    if((kind>1.5 && kind<2.5) || (kind>3.5 && abs(pi-1.)<.5)){
      bool jet=kind>3.5;
      vec2 q=vec2(x*5.-uTime*(jet?5.:8.)+vSeed, y*3.);
      float n=fbm(q), twist=y+.34*sin(q.x+.6)*x+(n-.5)*.82;
      float fibril=fbm(vec2(q.x*.67,q.y*2.+2.*n)+11.);
      float temp=(jet?.75:1.04-x*.97)-abs(twist)+.86*(fibril-.51);
      if(temp<.035) discard;
      base=mix(vec3(.32,.009,.003),vec3(.98,.083,.006),smoothstep(.04,.38,temp));
      heat=smoothstep(.27,.81,temp);
      base=mix(base,vec3(1.,.49,.035),heat);
    }else if(kind>3.5){
      float fringe=stroke(d-.795,.097);
      base=mix(base,ivory?vec3(.018,.047,.11):vec3(.084,.009,.008),fringe);
      stitch=stroke(d-.87,.026)+stroke(d-.694,.023)
             +diamond(vec2(19.*x,(d-.79)*4.),.35,.052)*.6;
      base*=.76+.22*cos(y*5.+.7*sin(x*13.-uTime*5.));
    }else if(kind>2.5){
      vec2 q=vec2(x*40.,y*.64);
      stitch=stroke(d-.84,.041)+stroke(d-.63,.019)+diamond(q,.42,.03)+diamond(q,.16,.05)*.7;
      base=ivory?vec3(.024,.045,.13):base*.52;
    }else if(kind>.5){
      float rib=stroke(y,.024);
      if(x<.39 && d>.045/max(.18,x)) discard;
      if(x<.39){
        base=vec3(.082,.016,.008); stitch=.68*rib;
      }else{
        float r=x+.036*y*y;
        if(r>1.) discard;
        vec3 ink=ivory?vec3(.023,.055,.142):vec3(.059,.007,.013);
        base=mix(base,ink,.19+.67*d*d);
        base=mix(base,ink,clamp(stroke(r-.84,.078)+rib*.54+stroke(d-.97,.034),0.,1.));
        float petal=abs(y)-.45*sin(clamp((x-.43)*8.9,0.,3.142));
        stitch=stroke(r-.985,.014)+stroke(r-.938,.004)+stroke(r-.75,.006)
              +stroke(x-.421,.008)+stroke(petal,.032)*.71
              +diamond(vec2(vUv.y,(r-.84)*5.8),.37,.045)+stroke(r-.84,.018)*stroke(y,.15);
      }
    }else base*=.87;
    vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.), V=normalize(cameraPosition-vWP);
    float sheen=pow(1.-clamp(abs(dot(N,V)),0.,1.),2.);
    float diff=.46+.49*max(dot(N,vec3(-.45,.8,.35)),0.)+.26*sheen;
    float gild=clamp(stitch,0.,1.);
    vec3 col=mix(base*(diff+lit*.19),foil*(.64+.24*lit+.46*sheen),gild)*(.83+.26*grain);
    col+=foil*gild*.28*lit*pow(.5+.5*sin(x*18.-uTime*9.+vSeed),6.);
    col+=heat*vec3(1.32,.4,.044)+edge*burn*1.15;
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,
  T3 = `
  uniform float uTime;
  varying vec2 vUv; varying vec3 vA,vB; varying vec4 vP;
  ${me}
  ${tc}
  const float TAU=6.2831853;
  void main(){
    float mode=vP.x, al=vP.y, u=vUv.y;
    vec2 p=2.*vUv-1.;
    float r=length(p), a=atan(p.y,p.x);
    vec3 col;
    if(mode<1.5){
      bool mask=mode<.5;
      float rev=vP.z, fill=vP.w;
      float n=mask?12.:8.;
      float lobe=.5+.5*cos(n*a);
      float fan=.685+.18*sqrt(lobe);
      float pin=.55+.45*cos(2.*n*a);
      float lozenge=diamond(vec2(a/TAU*(n*3.)+.5,(r-.931)*5.7),.304,.039);
      float border=stroke(r-.987,.005)+.51*stroke(r-.877,.003)+.67*lozenge;
      float lace=stroke(r-fan,.003)+.48*stroke(r-fan+.032,.003);
      float thread=stroke(r-.617,.003)+.5*stroke(r-.595,.002);
      float shimmer=pow(.5+.5*cos(a*4.-uTime*3.),6.);
      col=vB*(border*(.33+.23*shimmer)+lace*.15+thread*.2);
      col+=vA*(.17*stroke(r-.932,.057)*pin+.11*stroke(r-fan+.064,.062)*lobe+.039*(1.-r));
      if(mask && fill>.012 && fill<.99){
        col+=vA*(stroke(r-fill,.008)*.75+exp(-abs(r-fill)*24.)*.15);
        col+=vB*stroke(r-fill+.011,.002)*.58;
      }
      if(rev<.99) col+=vB*stroke(r-rev+.022,.008)*.51;
      col*=1.-smoothstep(rev-.004,rev+.007,r);
    }else if(mode<2.5){
      col=(vA*.235*exp(-r*r*5.)+vB*.45*exp(-r*r*52.))*(1.-smoothstep(.72,1.,r));
    }else if(mode<3.5){
      float x=p.x/max(.01,mix(1.,vP.z,u));
      float dust=vnoise(vec2(x*7.,u*4.-uTime*.62))*.59+.43;
      float f=pow(max(0.,1.-abs(x)),1.3)*smoothstep(0.,.1,u)*(1.-smoothstep(.86,1.,u));
      col=mix(vA,vB,u)*f*dust*mix(1.,vP.w,u)*.41;
    }else if(mode<4.5){
      float k=mod((a-vP.z)*sign(vP.w),TAU)/max(.001,abs(vP.w));
      if(k>=1. || r>=1.) discard;
      float n=vnoise(vec2(k*6.-uTime*4.,r*38.));
      float w=.94-r-.055*(1.-k)*(1.-k);
      float glint=stroke(w,.009)*.58+stroke(w-.059*(1.-k),.003)*n;
      float feather=exp(-abs(w)*15.)*smoothstep(.17,.75,n);
      col=(vB*glint+vA*(.49*feather+.17*exp(-abs(w)*33.)))*sqrt(k)*(1.-smoothstep(.9,1.,k));
    }else if(mode<5.5){
      float d=abs(p.x+.08*sin(u*15.+uTime*7.));
      col=(vA*exp(-d*5.)*.58+vB*stroke(d,.046)*.55)*u*u*(1.-smoothstep(.91,1.,u));
    }else{
      float s=vP.z*17.;
      float n=fbm(p*3.4+vec2(s,-uTime*1.2));
      float f=fbm(p*7.+vec2(n*2.,s-uTime*2.5));
      float oil=(1.-smoothstep(.6,.99,r+.48*(n-.48)))*(1.-smoothstep(.9,1.,r));
      col=(vA*(.058+.52*smoothstep(.43,.71,f))+vB*smoothstep(.58,.85,n)*.44)*oil;
    }
    gl_FragColor=vec4(max(col,vec3(0.))*al,1.);
  }
`,
  ze = ie.smoothstep,
  R3 = 2 * Math.PI,
  se = ie.randFloat,
  V3 = [1.32, 0.125, 0.018],
  C3 = [3.7, 1.5, 0.41],
  I3 = [0.73, 1.48, 2.25],
  U3 = [0.19, 0.27, 0.42],
  oc = { transparent: !0, premultipliedAlpha: !0, depthWrite: !1 },
  _3 = `
  attribute vec4 root, plume;
  uniform float age;
  varying vec2 vUv;
  varying vec3 v;
  void main(){
    vec4 base = modelViewMatrix * vec4(root.xyz,1.);
    vec3 axis = mat3(modelViewMatrix) * plume.xyz;
    vec2 across = normalize(vec2(axis.y,-axis.x)+vec2(.0001,0.));
    base.xyz += axis*(uv.y-.08);
    base.xy += across*(uv.x-.5)*root.w;
    vUv=uv;
    v=vec3(float(gl_InstanceID)*17.93,abs(plume.w),step(plume.w,0.));
    gl_Position=projectionMatrix*base;
  }`,
  N3 = `
  uniform float age;
  varying vec2 vUv;
  varying vec3 v;
  ${me}
  void main(){
    vec2 p=vec2(vUv.x*2.-1.,vUv.y);
    float h=p.y, seed=v.x;
    float t=age*(1.85+.45*sin(seed))*(1.-.5*v.z);
    vec2 flow=vec2(p.x*1.42+seed,3.6*h-t*2.);
    float w=fbm(flow*.8+sin(flow.yx)*.37);
    flow+=vec2(w*2.,w);
    float n=fbm(flow*2.16+vec2(seed,-t));
    float edge=1.-smoothstep(.59,1.,abs(p.x));
    float u=abs(p.x+(w-.47)*(.4+h))*.92;
    float envelope=edge*smoothstep(.0,.12,h)*(1.-smoothstep(.64,1.,h));
    float field=1.19-u-1.39*h+(n-.46)*1.86+(w-.46)*.64;
    float smokeOnly=step(2.,v.y);
    float fire=smoothstep(.14,.84,field)*(1.-v.z)*(1.-smokeOnly);
    float soot=smoothstep(-.22,.42,n-.44-.56*u+.18)*(1.-smoothstep(.6,1.,h));
    if(envelope<.005)discard;
    float core=smoothstep(.65,1.31,field);
    vec3 heat=mix(vec3(1.11,.075,.004),vec3(2.15,.57,.052),fire);
    heat+=vec3(1.85,1.7,.64)*core;
    vec3 fog=mix(vec3(.019,.013,.017)+vec3(.143,.045,.018)*(1.-h),vec3(.34,.5,.66)*(.53+w),v.z);
    fog=mix(fog,mix(vec3(.011,.007,.01),vec3(.083,.043,.035),h*n),smokeOnly);
    float a=soot*mix(.77,.7,v.z);
    float light=fire*fire*.77+.063*soot*(1.-h)*(1.-v.z)*(1.-smokeOnly);
    gl_FragColor=vec4(fog*a+heat*light,a+(1.-a)*fire)*envelope*(v.y-2.*smokeOnly);
  }`;
function O3() {
  const e = new A0(),
    t = new Vt();
  ((e.index = t.index),
    e.setAttribute('position', t.attributes.position),
    e.setAttribute('uv', t.attributes.uv));
  for (const c of ['root', 'plume']) e.setAttribute(c, new Yr(new Float32Array(256), 4).setUsage(Rt));
  e.instanceCount = 0;
  const o = new Te(
    e,
    new Me({ ...oc, vertexShader: _3, fragmentShader: N3, uniforms: { age: { value: 0 } } }),
  );
  return ((o.frustumCulled = !1), (o.renderOrder = 3), o);
}
const W3 = `
  varying vec2 p;
  void main(){
    p=(uv-.5)*2.46;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  H3 = `
  uniform sampler2D seal;
  uniform float age,oil,seed,fade,heat,frost,front,impact;
  varying vec2 p;
  ${me}
  float ridge(float d,float w){return 1.-smoothstep(0.,w,abs(d));}
  void main(){
    vec2 q=p;
    if(oil>.5)q*=vec2(1.55,1.03);
    float r=length(q);
    if(r>1.21)discard;
    float a=atan(q.y,q.x);
    vec2 uv=q*5.+seed;
    float h=fbm(uv);
    float grain=fbm(uv*6.5+8.*h);
    float grit=vnoise(uv*26.);
    float rough=grain-.47+.47*(grit-.5);
    float k=r+.135*(h-.46)+.047*rough;
    float smoke=1.-smoothstep(.8,1.15,k);
    vec3 col=vec3(.006,.004,.007);
    float alpha, glow;
    if(oil>.5){
      float edge=k-.72+.51*(h-.43)+.29*rough+.14*sin(7.*a+seed+r*5.);
      float wet=1.-smoothstep(-.045,.036,edge);
      float sheen=pow(max(0.,1.-abs(edge)*6.),3.)*(.5+.5*sin(16.*q.y+grit*2.));
      alpha=.31*smoke+.58*wet;
      col+=vec3(.065,.087,.116)*sheen;
      float flicker=fbm(uv*1.85+vec2(0.,age*3.2));
      glow=heat*(.27*wet+1.6*ridge(edge,.096)+.82*ridge(edge+.28,.048))
          *smoothstep(.25,.8,flicker+rough*.5);
      glow+=.08*wet*heat;
    }else{
      float ring=ridge(k-1.,.019)+.54*ridge(k-.931,.011)+.63*ridge(k-.966,.004);
      float scallop=abs(cos(a*8.+.36*sin(16.*a)));
      float filigree=ridge(k-.885+.16*scallop,.009)+.42*ridge(k-.839+.22*scallop,.008);
      vec2 fracture=q*4.6+vec2(h,.71*grain)+vec2(.78,.42);
      float cut=abs(vnoise(fracture)-.48);
      float crack=(ridge(cut,.043)+.38*ridge(vnoise(fracture*2.1)-.47,.042))*smoke;
      float stage=step(.5,seed);
      float wave=ridge(k+.13*(h-.5)-front,.128);
      float charred=smoothstep(.24,.76,h+rough*.62);
      float etch=(ring+filigree*.52)*(.12+.88*charred);
      if(stage>.5 && textureSize(seal,0).x>1){
        vec3 brass=texture2D(seal,.5+.467*p).rgb;
        float engraving=smoothstep(.012,.116,brass.r-brass.b);
        float sun=exp(-62.*(r-.62)*(r-.62));
        float glint=.5+.5*cos(2.*a+age*5.+h);
        etch+=smoke*engraving*(.15+.51*glint*sun);
        col+=brass*brass*smoke*(.54+.41*glint);
        crack*=.24;
      }
      col+=vec3(.18,.094,.032)*etch;
      alpha=min(.91,smoke*(.39+.42*rough)+.54*etch+.38*crack);
      glow=heat*(.036*smoke+.73*etch+.265*crack)*(.32+grain);
      glow+=(.156*wave+.72*wave*wave*charred+impact*(.106*smoke+1.06*crack+.57*etch))*smoothstep(.21,.77,h+grain*.38);
    }
    vec3 color=mix(vec3(1.64,.334,.049),vec3(.56,.99,1.55),frost);
    float intensity=fade*(1.-smoothstep(1.08,1.21,r));
    gl_FragColor=vec4(col*alpha+color*glow,alpha)*intensity;
  }`;
function D3() {
  const e = new mt();
  e.name = 'qingcheng/embers';
  const t = { seal: { value: null } };
  for (const s of ['age', 'oil', 'seed', 'fade', 'heat', 'frost', 'front', 'impact']) t[s] = { value: 0 };
  const o = new Te(new Vt(2.46, 2.46), new Me({ ...oc, uniforms: t, vertexShader: W3, fragmentShader: H3 }));
  ((o.rotation.x = -Math.PI / 2), (o.position.y = 0.048), (o.renderOrder = 1));
  const c = O3();
  return (e.add(o, c), { group: e, mark: o, smoke: c, uniforms: t });
}
const ki = new WeakMap();
let Mi;
function ii(e, t, o, c, s, a = 0, i = !1, n) {
  ki.has(e) || ki.set(e, []);
  const r = ki.get(e),
    p = r.pop() || D3(),
    { group: f, mark: l, smoke: d, uniforms: h } = p,
    { root: m, plume: u } = d.geometry.attributes;
  (f.position.set(t, 0, o), (f.rotation.y = s), l.scale.setScalar(c), (l.visible = !n || n.local));
  const v = n && !n.local ? 0.27 : 1,
    g = !i && !n && e.rites && e.budget < 0.5,
    y = n ? (n.local ? (e.budget < 1 ? 0.61 : 0.81) : 0.43) : g ? 0.86 : 1;
  let b = !1;
  (!i && a && !Mi && typeof Image < 'u' && (Mi = new Qr().load(ni('truongbach/cinder/seal.jpg'))),
    (h.seal.value = !i && a ? Mi : null),
    (h.seed.value = a),
    (h.oil.value = +i),
    (h.fade.value = 0),
    (d.geometry.instanceCount = 0),
    e.scene.add(f));
  const w = Math.sin(s),
    k = Math.cos(s);
  return {
    group: f,
    get muted() {
      return b;
    },
    count: (z) => Math.ceil(z * (0.42 + 0.58 * e.budget) * v),
    start(z, x, M, P = -1, S = 0, $ = 0) {
      ((h.age.value = d.material.uniforms.age.value = z),
        (b = g && e.rites.danger(f.position, c)),
        (h.fade.value = x * (b ? 0.09 : ((n == null ? void 0 : n.gain) ?? 1))),
        (h.heat.value = M),
        (h.frost.value = $),
        (h.front.value = P),
        (h.impact.value = S),
        (d.geometry.instanceCount = 0),
        (m.needsUpdate = u.needsUpdate = !0));
    },
    curl(z, x, M, P, S, $, A, F) {
      if (n || b) {
        if (n != null && n.done) return;
        const q = b ? 0.16 : n.gain;
        F = F > 2 ? 2 + (F - 2) * q : F * q;
      }
      if (Math.abs(F) < 0.002 || d.geometry.instanceCount >= m.count) return;
      const j = d.geometry.instanceCount++;
      (m.setXYZW(j, z, x, M, P * y), u.setXYZW(j, S, $, A, F));
    },
    soot(z, x, M, P, S, $, A, F) {
      F > 0.001 && this.curl(z, x, M, P, S, $, A, 2 + F);
    },
    fleck(z, x, M, P, S, $, A, F, j = 4, q = !1) {
      (n && (!n.local || n.gain < 0.5)) ||
        e.sparks.emit(
          t + k * z + w * M,
          x,
          o - w * z + k * M,
          k * P + w * $,
          S,
          -w * P + k * $,
          A,
          F,
          0.045,
          q ? I3 : C3,
          q ? U3 : V3,
          0.95,
          0.57,
          j,
          1,
        );
    },
    dispose() {
      if ((f.removeFromParent(), r.length < 6)) r.push(p);
      else for (const z of [l, d]) (z.geometry.dispose(), z.material.dispose());
    },
  };
}
function E3(e, t, o, c, s, a, i) {
  const n = ii(e, t, o, s, Math.atan2(c.x, c.z), 21.19 * i, !0),
    r = n.count(17),
    p = [];
  for (let l = 0; l < r; l++) {
    const d = l * 2.4 + i,
      h = Math.sqrt(l / r),
      m = Math.cos(d) * h * s * 0.45,
      u = Math.sin(d) * h * s * 0.74;
    p.push({
      px: m,
      pz: u,
      w: se(0.67, 1.46) * (1.1 - 0.36 * h),
      ignition: h * 0.165,
      life: se(0.63, 1.03) * a,
    });
    for (let v = 0; v < 3; v++)
      n.fleck(
        m * 0.2,
        0.16,
        u * 0.2,
        m * se(2, 6),
        se(0.6, 3.9),
        u * se(2, 4) + 1.1,
        se(0.27, 0.57),
        se(0.047, 0.134),
        12,
      );
  }
  e.flash({ x: t, y: 0.42, z: o }, 16738340, 10, 0.31, 0.8);
  let f = 0;
  e.add({
    update(l) {
      f += l;
      const d = ze(f, 0, 0.14) * (1 - ze(f, a - 0.32, a + 0.25)),
        h = 1 - ze(f, 0.27, a);
      n.start(f, d, h);
      for (const { px: m, pz: u, w: v, ignition: g, life: y } of p) {
        const b = f - g,
          w = ze(b, 0, 0.1) * (1 - ze(b, 0.41, y)),
          k = v * (0.8 + h + 0.25 * Math.sin(11 * f + 5 * m));
        (n.curl(m, 0.07, u, v, 0.16 + v * b * 0.39, k, h * (0.37 + u * 0.46), w * 0.73),
          n.soot(m, 0.28, u, 1.4 * v, 0.4 + v * b * 0.47, k + 1.03, -0.72, d * 0.79 * ze(b, 0.12, 0.56)),
          b > 0 &&
            Math.random() < l * 6 * w &&
            n.fleck(m, 0.09, u, se(-0.65, 1), se(0.79, 3), se(-0.63, 0.63), 0.53, se(0.042, 0.09), 1));
      }
      return f < a + 0.25;
    },
    dispose: n.dispose,
  });
}
let Ja;
const ac = { value: null };
function B3() {
  return (
    !Ja &&
      typeof Image < 'u' &&
      ((Ja = new Qr().load(ni('truongbach/cinder/standard.png'))),
      df()
        .then(([, e]) => {
          ac.value = e == null ? void 0 : e.value;
        })
        .catch(() => {}),
      (Ja.anisotropy = 4),
      (Ja.colorSpace = z0)),
    Ja
  );
}
const Q3 = `
  uniform float age,lift,draft;
  attribute vec3 first,last,style;
  varying vec2 vUv;
  varying vec3 point;
  varying float banner;
  void main(){
    float u=uv.x,v=1.-uv.y;
    banner=style.x;
    float side=sign(first.x),ph=style.z;
    float arc=sin(3.14159*u);
    vec3 p=mix(first,last,u);
    vec3 normalDir=normalize(vec3(-(last.z-first.z),0.,last.x-first.x))*side;
    float fall=v*style.y, lag=age*4.7-v*3.+ph;
    float fold=sin(u*29.+sin(lag)*(.22+.93*v)+ph);
    float wind=sin(lag+u*4.)*.42+.19*sin(lag*1.61-u*7.);
    if(banner<.5){
      p.y-=arc*.46;
      fall*=.57+.43*arc;
      p.x-=side*v*(1.-smoothstep(.29,.81,age-.09*v))*3.68;
      p.x+=side*v*(draft+wind*.65);
      p.z+=v*(wind+.83-draft*.85);
    }else{
      p.x+=side*v*(wind+.47+draft*.94);
      p.z+=v*(.7+wind*.84);
    }
    p+=normalDir*(.114*fold+.062*sin(51.*u+v*3.+ph)+.4*arc*wind)*(.65+v);
    p.y-=fall*(1.-v*(.28*draft+.06*wind))+.21*wind*v;
    p.y+=lift;
    point=p;
    vUv=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  Y3 = `
  uniform sampler2D silk,weave;
  uniform float age,draft,burn;
  varying vec2 vUv;
  varying vec3 point;
  varying float banner;
  ${me}
  void main(){
    vec3 n=normalize(cross(dFdx(point),dFdy(point)));
    vec2 uv=vUv;
    float wear=fbm(uv*vec2(18.,7.)+point.z*.16);
    vec4 brocade=texture2D(silk,uv);
    bool ready=textureSize(silk,0).x>1;
    float fray=uv.y+.15*(wear-.48)+.16*(vnoise(vec2(uv.x*64.,.53))-.5);
    if(point.y<.06||fray<.035||(banner>.5&&ready&&brocade.a<.39))discard;
    float edge=fray+wear*.58-burn*1.64;
    if(edge<0.)discard;
    float gold=1.-smoothstep(.003,.013,abs(uv.y-.139));
    gold+=1.-smoothstep(.004,.01,abs(uv.y-.953));
    gold+=.7*(1.-smoothstep(.002,.011,abs(uv.y-.181-.027*sin(uv.x*62.83))));
    vec3 dye=vec3(.146,.005,.009)+.083*wear*vec3(1.,.23,.1);
    float damask=textureSize(weave,0).x>1?texture2D(weave,uv*vec2(.46,.47)+vec2(.02,.51)).r:wear;
    float glint=smoothstep(.36,.65,damask);
    if(ready&&banner>.5)dye=brocade.rgb*vec3(1.65,1.29,1.21);
    else dye=mix(dye+glint*vec3(.17,.081,.031),vec3(.54,.22,.069),gold*.72);
    dye*=.62+.85*damask;
    float key=abs(dot(n,normalize(vec3(-.51,.82,.14))));
    float back=pow(1.-abs(n.z),2.);
    float vein=pow(abs(dot(n,normalize(vec3(.3,.49,.81)))),17.);
    vec3 c=dye*(.105+key*key*1.16+.47*draft+.24*wear);
    c+=vec3(.071,.016,.013)*(vein+back);
    c+=vec3(1.77,.29,.016)*(1.-smoothstep(.0,.094,edge));
    c*=smoothstep(-.3,1.07,point.y);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
function X3() {
  const e = [],
    t = [],
    o = [],
    c = (w, k, z, x, M) => {
      (t.push(...w.toArray()), e.push(...k.toArray()), o.push(z, x, M));
    },
    s = [],
    a = [],
    i = [],
    n = [];
  function r(w, k, z) {
    const { position: x, normal: M } = w.attributes,
      P = s.length / 3;
    for (let S = 0; S < x.count; S++)
      (s.push(x.getX(S) + k.x, x.getY(S) + k.y, x.getZ(S) + k.z),
        a.push(M.getX(S), M.getY(S), M.getZ(S)),
        i.push(...z));
    for (const S of w.index.array) n.push(P + S);
    w.dispose();
  }
  const p = (w, k, z) => new B(w, k, z),
    f = [0.37, 0.167, 0.051],
    l = [0.057, 0.02, 0.013],
    d = [0.248, 0.101, 0.046];
  function h(w, k, z, x) {
    const M = k.clone().sub(w),
      P = new zs(z, z, M.length(), 7);
    (P.applyQuaternion(new xe().setFromUnitVectors(Wn.DEFAULT_UP, M.normalize())),
      r(P, w.clone().lerp(k, 0.5), x));
  }
  function m(w) {
    const k = [
      [0.018, -0.69],
      [0.052, -0.41],
      [0.036, -0.29],
      [0.146, -0.28],
      [0.16, -0.24],
      [0.172, -0.21],
      [0.168, 0.21],
      [0.22, 0.22],
      [0.17, 0.26],
      [0.096, 0.34],
      [0.06, 0.38],
      [0.01, 0.43],
    ];
    (r(
      new Is(
        k.map(([z, x]) => new qn(z, x)),
        10,
      ),
      w,
      f,
    ),
      r(new Ln(0.237, 10, 8).scale(0.97, 1.18, 0.97), w, [3.7, 0.61, 0.08]));
    for (let z = -1; z <= 1; z++) r(new zs(0.234, 0.234, 0.019, 10), w.clone().add(p(0, z * 0.105, 0)), l);
  }
  const u = [];
  for (const w of [-1, 1]) {
    const k = [p(w * 2.04, 4.88, -5.69), p(w * 5.53, 4.1, -3.1), p(w * 6.47, 2.97, 1.29)];
    u.push(k[0]);
    for (const [z, x] of k.entries()) {
      const M = p(x.x * 0.96, 0.01, x.z * 0.96);
      h(M, x, 0.057, l);
      for (const j of [0.057, 0.11, 0.88, 0.974]) r(new zs(0.082, 0.084, 0.084, 9), M.clone().lerp(x, j), f);
      if (
        (r(
          new Is(
            [
              [0.11, 0],
              [0.088, 0.08],
              [0.029, 0.13],
              [0.11, 0.21],
              [0.087, 0.31],
              [0.005, 0.52],
            ].map((j) => new qn(...j)),
            9,
          ),
          x,
          f,
        ),
        z < 2)
      ) {
        const j = k[z + 1];
        c(x, j, 0, z === 0 ? 3.5 : 2.78, w + z * 8);
        let q = x;
        for (let L = 1; L <= 16; L++) {
          const I = x.clone().lerp(j, L / 16);
          ((I.y -= Math.sin((Math.PI * L) / 16) * 0.46), h(q, I, 0.028, d), (q = I));
        }
      }
      const P = p(0.85 * w, 0, 0.28 + 0.09 * z),
        S = x.clone().sub(P),
        $ = x.clone().add(P);
      h(S, $, 0.045, f);
      for (const j of [S, $]) r(new Ln(0.077, 8, 5), j, f);
      const A = p(0, 0, 0.144);
      c(S.add(A), $.add(A), 1, x.y - 0.05, w * 4.6 + z * 1.58);
      const F = p(0, -0.68 - 0.21 * (z % 2), 0.014);
      (h(S, S.clone().add(F), 0.015, d),
        m(
          S.clone()
            .add(F)
            .add(p(0, -0.29, 0)),
        ));
    }
  }
  let v = u[0];
  for (let w = 1; w <= 32; w++) {
    const k = u[0].clone().lerp(u[1], w / 32);
    ((k.y -= 0.76 * Math.sin((Math.PI * w) / 32)), h(v, k, 0.025, f), (v = k));
  }
  const g = new A0(),
    y = new Vt(1, 1, 36, 18);
  g.index = y.index;
  for (const w of ['position', 'uv']) g.setAttribute(w, y.attributes[w]);
  for (const [w, k] of [
    ['first', t],
    ['last', e],
    ['style', o],
  ])
    g.setAttribute(w, new Yr(new Float32Array(k), 3));
  g.instanceCount = o.length / 3;
  const b = new ye();
  return (
    b.setIndex(n),
    b.setAttribute('position', new re(s, 3)),
    b.setAttribute('normal', new re(a, 3)),
    b.setAttribute('color', new re(i, 3)),
    { wood: b, cloth: g }
  );
}
const K3 = `
  attribute vec3 color;
  uniform float lift;
  varying vec3 albedo,point,n;
  void main(){
    albedo=color;
    n=normal;
    point=position+vec3(0.,lift,0.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
  }`,
  G3 = `
  uniform float draft;
  varying vec3 albedo,point,n;
  void main(){
    if(point.y<.06)discard;
    vec3 N=normalize(n);
    float light=max(0.,dot(N,normalize(vec3(.45,.7,.36))));
    vec3 c=albedo*(.4+light+.56*draft);
    if(albedo.r>2.)c=albedo*(.36+.91*abs(N.z)+draft*.69);
    else c+=vec3(.52,.38,.23)*pow(max(0.,dot(N,normalize(vec3(.34,.57,.88)))),14.);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
let zi;
const Si = [];
function nc(e) {
  zi ??= X3();
  const t = Si.pop(),
    o = (t == null ? void 0 : t[0].material.uniforms) ?? {
      age: { value: 0 },
      draft: { value: 0 },
      burn: { value: 0 },
      lift: { value: -6 },
      silk: { value: B3() },
      weave: ac,
    },
    [c, s] = t || [
      new Te(zi.wood, new Me({ vertexShader: K3, fragmentShader: G3, uniforms: o })),
      new Te(zi.cloth, new Me({ vertexShader: Q3, fragmentShader: Y3, side: Ie, uniforms: o })),
    ];
  return (
    (c.frustumCulled = s.frustumCulled = !1),
    (o.age.value = o.burn.value = o.draft.value = 0),
    (o.lift.value = -6),
    e.add(c, s),
    {
      update(a, i, n, r) {
        ((o.age.value = a), (o.lift.value = i), (o.draft.value = n), (o.burn.value = r));
      },
      dispose() {
        (e.remove(c, s), Si.length < 3 ? Si.push([c, s]) : (c.material.dispose(), s.material.dispose()));
      },
    }
  );
}
const Z3 = `
  varying vec3 vN,vWP,vI,vLP;
  varying vec2 vUv;
  uniform sampler2D uPortrait,uMap;
  uniform float age;
  ${me}
  vec3 paint(float f,vec2 uv){
    vec2 cell=vec2(f==1.?1.:0.,f<1.5?1.:0.);
    vec2 p=vec2(.5,.514)+(uv-.5)*vec2(.647,.921);
    vec3 dye=textureSize(uPortrait,0).x>1? texture2D(uPortrait,(p+cell)*.5).rgb:
      texture2D(uMap,vec2((f+.04+uv.x*.92)/3.,.04+uv.y*.92)).rgb;
    return pow(dye,vec3(2.2));
  }
  void main(){
    bool front=vUv.x<1.5;
    vec2 uv=front?vUv:vLP.xy+.5;
    float code=floor(vI.x+.0005), a=floor(code/3.), b=code-3.*a;
    float wipe=vI.x-code;
    float paper=fbm(uv*13.);
    float grain=vnoise(uv*104.);
    float wipeDist=.6*uv.x+.4*(1.-uv.y)+.4*(paper-.5)-1.39*wipe+.18;
    float mixFace=1.-smoothstep(-.04,.04,wipeDist);
    float frost=1.-abs(1.-mix(a,b,mixFace));
    vec3 light=mix(vec3(1.82,.49,.095),vec3(.58,1.46,2.1),frost);
    vec3 base=front?mix(paint(a,uv),paint(b,uv),mixFace):vec3(.026,.014,.009);
    vec3 n=normalize(vN), view=normalize(cameraPosition-vWP);
    if(!gl_FrontFacing)n=-n;
    float facing=max(0.,dot(n,view)), rim=pow(1.-facing,2.5);
    float end=smoothstep(.54,1.67,vI.y-2.);
    float erosion=fbm(uv*6.8+vec2(age*.31,-age*.59))+.18*paper;
    float edge=erosion+.79*uv.y-.51*abs(uv.x-.5)-.365-.78*(1.-smoothstep(.06,.59,age))-1.54*end;
    if(edge<0.)discard;
    vec3 key=normalize(vec3(-.68,.91,.17)+view*.65);
    float diffuse=max(0.,dot(n,key));
    float spec=pow(max(0.,dot(n,normalize(key+view))),42.);
    vec2 p=uv-.5;
    float x=abs(p.x*.647)-.166;
    float y=p.y*.921-.092-.31*x;
    float eye=length(vec2(x*10.5,y*39.));
    float glint=front?exp(-eye*eye*11.):0.;
    float vein=abs(vnoise(uv*7.5+paper*.7)-.49);
    float fissure=(1.-smoothstep(.005,.034,vein))*(.16+.84*smoothstep(.37,.73,paper));
    float gilt=(1.-smoothstep(.0,.045,edge))+fissure*(.17+end)+.6*(1.-smoothstep(.0,.038,abs(wipeDist)));
    vec3 col=base*(.115+.87*diffuse)*(.68+.39*grain+.38*paper);
    col*=.36+.64*smoothstep(.03,.65,facing);
    col+=vec3(.27,.22,.177)*spec*paper;
    col+=light*(gilt*(.28+grain)+rim*(.066+.34*paper)+glint*1.4);
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
  Pn = new WeakMap();
function sc(e) {
  return (
    Pn.has(e) || Pn.set(e, []),
    Pn.get(e).pop() ||
      new Me({
        vertexShader: e.vertexShader,
        fragmentShader: Z3,
        side: Ie,
        uniforms: { ...e.uniforms, age: { value: 0 } },
      })
  );
}
const Pi = new WeakMap();
function J3(e, t, o) {
  Pi.has(e) || Pi.set(e, new Set());
  const c = Pi.get(e),
    s = o ? 'dien' : 'xoa';
  if (c.has(s)) return;
  const a = ii(e, 0, 0, 1, 0, o ? 0 : 1);
  if (!c.size) for (const i of a.group.children) e.keepMesh(i.geometry, i.material);
  if (o) {
    const i = sc(o);
    (e.keepMesh(t, i, !0), Pn.get(o).push(i));
  } else {
    const i = nc(a.group);
    for (const n of a.group.children) n.material.uniforms.lift && e.keepMesh(n.geometry, n.material);
    i.dispose();
  }
  (a.dispose(), c.add(s));
}
function ep(e, t, o, c, s, a, i, n) {
  const r = ii(e, o, c, a, s, 0, !1, n),
    p = e.rites && e.budget < 0.5;
  n && !n.local && (t.visible = !1);
  const f = t.material,
    l = sc(f);
  t.material = l;
  const d = new B(),
    h = new B(),
    m = r.count(26),
    u = r.count(14),
    v = (g, y, b, w, k) =>
      g.set(y, b, w).applyMatrix4(k).sub(r.group.position).applyAxisAngle(Wn.DEFAULT_UP, -s);
  return {
    update(g, y, b) {
      l.uniforms.age.value = g;
      const w = ze(g, i.w1, i.w1 + 0.25) * (1 - ze(g, i.w2, i.w2 + 0.25)),
        k = g - i.hit,
        z = ze(g, 0.02, 0.5) * (1 - ze(k, 0.68, i.end - i.hit));
      k >= 0 && ((n == null ? void 0 : n.gain) < 0.5 || r.muted) && (t.visible = !1);
      const x = ze(g, i.rise, 0.84) * (1 - ze(g, i.w1 - 0.14, i.w1 + 0.13)),
        M = ze(g, i.w1, i.w1 + 0.49) * (1 - ze(g, i.w2 - 0.21, i.w2 + 0.17)),
        P = ze(g, i.w2 - 0.06, i.rear) * (1 - ze(g, i.fall, i.hit)),
        S = g < i.w1 ? ((g - 0.72) % 0.35) / 0.32 : g < i.w2 ? (g - i.w1 - 0.35) / 0.64 : k / 0.44,
        $ = k < 0 ? 0 : 1 - ze(k, 0.03, 0.71),
        A = n ? 1 - ze(k, 0.14, 0.91) : p ? 1 - 0.47 * M : 1,
        F = n ? 1.13 : p ? 1.33 + 5.46 * Math.max(0, 1 - k * 11) : 1.77;
      if ((r.start(g, z * A, 0.56 + 0.53 * x + 0.48 * M, S, $ * F, w), v(d, 0, -0.205, 0.33, b), k < 0))
        for (let j = 0; j < u; j++) {
          const q = (R3 * j) / u + 0.39 * g;
          v(h, Math.cos(q) * 0.363, Math.sin(q) * 0.444, 0.025, b);
          const L = Math.cos(q);
          (r.curl(
            h.x,
            h.y,
            h.z,
            1.65,
            L * 1.39,
            1.7 + 0.61 * Math.sin(j * 34 + g * 2),
            -0.47,
            z * (w > 0.5 ? -0.39 : 0.29 - 0.2 * P),
          ),
            Math.random() < y * 11 &&
              r.fleck(
                h.x,
                h.y,
                h.z,
                L * se(0.7, 2.2),
                se(0, 2),
                -0.51,
                se(0.25, 0.81),
                se(0.05, 0.128),
                1,
                w > 0.5,
              ));
        }
      if (k < 0)
        for (let j = 0; j < 10; j++) {
          const q = j % 2 ? 1 : -1,
            L = (j + 0.5) / 10,
            I = 1.44 + L * 3.49;
          v(h, q * (0.24 - 0.14 * L), 0.28 * L - 0.09, 0.02, b);
          const C = q * I,
            U = 1.43 - L * 3.8,
            N = z * (1 - ze(g, i.fall, i.hit));
          r.soot(C, 0.12, U, 3.21, h.x - C, h.y + 0.82, h.z - U, N * 0.91);
          const R = 0.32 * Math.sin(g * 3.9 + j);
          (r.curl(C, 0.16, U, 1.7, h.x - C + R, h.y + 0.54, h.z - U - 0.7, N * (w > 0.5 ? -0.49 : 0.18 * x)),
            r.soot(
              d.x * 0.5,
              0.15,
              d.z - 0.74,
              2.23 + R,
              q * (0.77 + L * 2),
              h.y + 0.81,
              -0.8 + R,
              N * 0.85,
            ));
        }
      if (x > 0) {
        const j = Math.sin((g - 0.65) * 6.1);
        for (let q = 0; q < 7; q++) {
          const L = q / 6 - 0.5;
          r.curl(
            d.x + L * 0.61,
            d.y,
            d.z,
            0.63 + 1.1 * Math.abs(L),
            3.1 * j + L * 3.9,
            -d.y,
            3.68 + 1.3 * Math.cos(q * 0.91),
            0.48 * x,
          );
        }
      }
      for (let j = 0; j < m; j++) {
        const q = j * 2.4 + g * 0.34,
          L = Math.sqrt((j + 0.5) / m),
          I = Math.cos(q),
          C = Math.sin(q),
          U = I * L * a * 0.87,
          N = C * L * a * 0.87;
        if (x > 0) {
          const R = x * ze(g - 0.15 * L, 0.51, 0.88);
          (r.curl(U, 0.09, N, 1.25 + L, -C * 0.7, 1.31 + 0.49 * Math.cos(j * 2 + g * 6), 1.24 + C, R * 0.68),
            Math.random() < y * 7 &&
              r.fleck(U, 0.18, N, -C * 2, se(0.8, 3), I * 2, 0.57, se(0.055, 0.155), 2));
        }
        if (M > 0) {
          const R = (g * 1.31 + 0.39 * j) % 1,
            V = a * (0.15 + R * 0.77);
          (r.curl(
            I * V,
            0.1,
            C * V,
            2.3,
            -C * 2.74 + I,
            1.12 + Math.cos(j) * 0.37,
            I * 2.74 + C,
            -M * 0.87 * Math.sin(R * Math.PI),
          ),
            Math.random() < y * 8 &&
              r.fleck(U, 0.19, N, -C * 4, se(0.5, 2.49), I * 4, se(0.3, 0.73), se(0.068, 0.15), 3, !0));
        }
        if (P > 0) {
          const R = q - 2.8 * (g - i.w2),
            V = Math.cos(R),
            O = Math.sin(R),
            T = a * (0.34 + 0.64 * L) * (1 - 0.36 * ze(g, i.rear, i.hit));
          (r.soot(V * T, 0.18, O * T, 2.34, -V * 2.29 + O * 0.9, 1.29 + L, -O * 2.29 - V * 0.9, 0.89 * P),
            Math.random() < y * 13 * P &&
              r.fleck(
                V * T,
                0.22,
                O * T,
                -V * 4 + O,
                se(1.92, 4.3),
                -O * 4 - V,
                0.45,
                se(0.087, 0.18),
                0.31,
              ));
        }
        if (k >= 0 && k < y)
          for (let R = 0; R < 4; R++)
            r.fleck(
              U * 0.29,
              0.19,
              N * 0.29,
              I * se(4, 12),
              se(2, 6),
              C * se(4, 12),
              se(0.31, 0.86),
              se(0.08, 0.19),
              13,
            );
        $ > 0 && r.curl(U, 0.18, N, 1.69, I * 2.81, 1.82, C * 2.81, 0.64 * $);
      }
    },
    dispose() {
      t.material = f;
      const g = Pn.get(f);
      (g.length < 4 ? g.push(l) : l.dispose(), r.dispose());
    },
  };
}
function tp(e, t, o, c, s, a, i) {
  const n = ii(e, o, c, a.r, s, 1, !1, i),
    r = i && !i.local ? null : nc(n.group),
    p = e.rites && e.budget < 0.5,
    f = new B(),
    l = new B(),
    d = new B(),
    h = new B(),
    m = (y) => y.sub(n.group.position).applyAxisAngle(Wn.DEFAULT_UP, -s),
    u = [],
    v = n.count(i ? 24 : 38);
  for (let y = 0; y < v; y++) {
    const b = y * 2.4,
      w = a.r * se(0.31, 0.96);
    if (
      (u.push({
        dx: w * Math.cos(b),
        dz: w * Math.sin(b),
        delay: se(0.08, 0.28),
        span: se(0.32, 0.57),
        height: se(4.64, 6.7),
        life: se(0.35, 0.89),
        width: se(0.63, 1.4),
      }),
      i)
    ) {
      const k = u[y];
      k.span = a.rain - (a.gout - 0.1) - k.delay + 0.027 * (y % 4);
    }
  }
  let g = !1;
  return {
    ignite() {
      (t.model.getAnchor('head', h), m(h));
    },
    update(y, b, w) {
      const k = y - (a.gout - 0.1),
        z = y - (i || p ? a.rain : a.pose),
        x = y - a.fall,
        M = 1 - ze(y, 0.03, 0.44),
        P = ze(y, a.sink, a.end),
        S = ze(y, 0, 0.37),
        $ = y - a.whirl0,
        A = ze($, -0.07, 0.065) * (1 - ze($, 1.27, 1.49)),
        F = w ? 0 : ze(k, 0, 0.135) * (1 - ze(k, 0.31, 0.55)),
        j = w || z < 0 ? 0 : 1 - ze(z, 0.07, 0.76),
        q = 1 - ze(x, 0.02, 0.89),
        L = z > 0 ? z * 2.3 : M > 0 ? M : $ > 0 && A > 0 ? (0.71 * ($ % a.whirlGap)) / a.whirlGap : -1,
        I = i ? 1 - ze(z, 0.11, 0.93) : 1,
        C = i ? 0.79 : p ? 1.12 + 2.98 * Math.max(0, 1 - 11 * z) : 1.6;
      (n.start(y, S * q * I, 0.63 + 0.18 * A + F, L, C * j),
        r == null || r.update(y, -5.66 * (1 - S + P), F * 0.59 + j + 0.47 * M, ze(x, -0.07, 0.64)),
        m(d.copy(t.pos)));
      for (let U = 0; U < 2; U++) {
        const N = U ? -1 : 1;
        (n.soot(N * 4.25, 0.27, -2.83, 3.8, N * 0.63, 3.74, -0.85, 0.78 * S * q),
          n.soot(N * 5.8, 0.33, 0.71, 2.61, N * 0.31, 2.52, -0.51, 0.76 * S * q),
          Math.random() < b * 28 * q &&
            n.fleck(
              N * se(4, 5.79),
              0.12,
              se(-3, 0.8),
              se(-1, 1),
              se(1.6, 4),
              0.44,
              se(0.27, 0.75),
              se(0.053, 0.138),
              1,
            ));
      }
      if (M > 0)
        for (let U = 0; U < 18; U++) {
          const N = U * 2.4,
            R = Math.cos(N),
            V = Math.sin(N);
          n.curl(R * a.r * M, 0.12, V * a.r * M, 1.43, -R * 1.6 - V, 1.26, -V * 1.6 + R, 0.61 * M);
        }
      if (A > 0) {
        (t.model.getAnchor('weaponTip', f), m(f));
        const U = Math.atan2(f.z - d.z, f.x - d.x),
          N = Math.max(1.24, Math.hypot(f.x - d.x, f.z - d.z)),
          R = n.count(14);
        for (let V = 0; V < 2; V++)
          for (let O = 0; O < R; O++) {
            const T = O / R,
              D = U + V * Math.PI + T * 2.72,
              _ = Math.cos(D),
              E = Math.sin(D),
              Y = N * (V ? 0.82 : 1) + T * T * 1.67,
              K = d.x + _ * Y,
              G = d.z + E * Y,
              H = Math.max(0.12, (V ? 1.51 : f.y) * (1 - T) + 0.11);
            (n.curl(K, H, G, 0.41 + T * 0.33, -E * 1.21, 0.14 + T * 0.43, _ * 1.21, A * (1 - T) * 0.85),
              Math.random() < b * 12 &&
                n.fleck(
                  K,
                  H,
                  G,
                  _ * 4 - E * 6,
                  se(-1.83, 0.8),
                  E * 4 + _ * 6,
                  se(0.16, 0.46),
                  se(0.06, 0.133),
                  5,
                ));
          }
      }
      if (F > 0) {
        (t.model.getAnchor('head', l), m(l), k < 0.16 && h.copy(l));
        for (let U = 0; U < 10; U++) {
          const N = U * 2.4,
            R = (0.88 + 0.09 * Math.sin(11 * y + U)) * U * 0.354;
          n.curl(
            l.x,
            l.y + 0.26,
            l.z + 0.05,
            0.57 + 0.19 * U,
            Math.cos(N) * R,
            (6.9 + Math.sin(N * 3)) * ze(k, 0, 0.23),
            Math.sin(N) * R - 1.22,
            0.32 * F,
          );
        }
        for (let U = 0, N = Math.floor(b * 210 * F + Math.random()); U < N; U++)
          n.fleck(
            l.x,
            l.y + 0.26,
            l.z,
            se(-4.2, 4.2),
            se(5, 16),
            se(-4.2, 4.2),
            se(0.28, 0.76),
            se(0.065, 0.186),
            13,
          );
      }
      if ((!i && !w && k > 0.18 && !g && ((g = !0), e.flash(t.pos, 16742445, 33, 0.51, 2.5)), !w && k > 0))
        for (const U of u) {
          const N = k - U.delay;
          if (!(N < 0 || N > U.span + U.life))
            if (N < U.span) {
              const R = N / U.span,
                V = h.x + (U.dx - h.x) * R,
                O = h.z + (U.dz - h.z) * R,
                T = U.height * (1 - R * R) + 0.15;
              (n.curl(V, T, O, 0.58, -U.dx * 0.174, 0.41 + R * 1.73, -U.dz * 0.174, ze(R, 0, 0.2)),
                Math.random() < b * 27 &&
                  n.fleck(V, T, O, se(-1, 1), se(-3.2, 0), se(-1, 1), 0.22, se(0.07, 0.18), 8));
            } else {
              const R = N - U.span;
              if (R < b)
                for (let V = 0; V < 3; V++)
                  n.fleck(U.dx, 0.18, U.dz, se(-2, 2), se(1, 4), se(-2, 2), 0.41, se(0.055, 0.12), 11);
              n.curl(
                U.dx,
                0.08,
                U.dz,
                U.width,
                U.dx * 0.16,
                1.63 * U.width,
                U.dz * 0.16,
                (1 - ze(R, 0.12, U.life)) * 0.65,
              );
            }
        }
      if (x > 0 && x < 0.58)
        for (let U = 0, N = Math.floor(b * 90 + Math.random()); U < N; U++) {
          const R = se(-1.64, 1.64);
          n.fleck(
            Math.sin(R) * 6,
            se(1.4, 4.45),
            -Math.cos(R) * 5.34,
            se(-1, 1),
            se(0.6, 3),
            0.86,
            se(0.25, 0.53),
            se(0.05, 0.138),
            2,
          );
        }
    },
    finale() {
      i || e.flash(t.pos, 16757865, 36, 0.47, 2);
      for (let y = 0; y < n.count(112); y++) {
        const b = y * 2.4,
          w = se(0.74, 4.07),
          k = se(3, 10);
        n.fleck(
          Math.sin(b) * w,
          0.29,
          Math.cos(b) * w,
          Math.sin(b) * k,
          se(2, 8),
          Math.cos(b) * k,
          se(0.38, 0.86),
          se(0.061, 0.174),
          12,
        );
      }
    },
    dispose() {
      (r == null || r.dispose(), n.dispose());
    },
  };
}
const { sin: ts, cos: en, exp: op } = Math,
  K1 = [0.013, 0.004, 0.011],
  tn = [2.14, 0.113, 0.043],
  uo = [3.45, 1.48, 0.23],
  os = [1.63, 2.01, 2.4],
  G1 = [3.6, 2.87, 1.26];
function ap(e) {
  const { t, pulseAge: o, final: c, index: s, fade: a, local: i, full: n } = e,
    r = s === 3,
    p = op(-8 * o),
    f = $e(-0.25, 0.82, t),
    l = c ? 0 : $e(3.04, 3.85, t),
    d = c ? 1 - $e(0.02, 0.69, o) : 0,
    h = c ? uo : t < 1.86 ? tn : t < 3.11 ? os : uo,
    m = c ? (0.49 + p * 0.85 + 0.23 * d) * a : 0.38 + 0.24 * f + 0.31 * p;
  for (const u of [-1, 1]) {
    const v = u * (1 - 0.47 * l),
      g = c ? 0.116 : 0.116 + f * 0.51 + l * 1.31,
      y = c ? 0 : 1.33 * (1 - f);
    if (
      (e.arc(
        0.19 * v,
        g,
        y,
        2.37 * v,
        g + 0.42 * d,
        y - 2.96,
        5.47 * v,
        g + d * 2.7,
        y - 2.23,
        0.38,
        h,
        m,
        1,
        0.31 * d,
      ),
      e.arc(0.53 * v, g, y + 0.39, 2.07 * v, g + d, y - 1.79, 4.39 * v, g + d, y - 1.42, 0.174, G1, m),
      e.arc(0.78 * v, g, y + 0.51, 2.21 * v, g + 0.23, y + 1.64, 4.43 * v, g, y - 0.92, 0.256, h, m),
      !c)
    ) {
      const b = i ? 6 : 2;
      for (let w = 0; w < b; w++) {
        const k = ((w + 0.55) * Math.PI) / b,
          z = u * ts(k),
          x = en(k),
          M = (f + 0.64 * Math.max(0, t - 0.82) + w * 0.37) % 1,
          P = 6.45 - (3.16 * f + 2.58 * l) * M;
        (e.arc(
          6.35 * z,
          0.1,
          6.35 * x,
          5.17 * z + u * x,
          0.11,
          4.7 * x - 1.7,
          P * z,
          0.31 + M * f * 1.38,
          P * x,
          0.133,
          h,
          (0.18 + 0.41 * f + 0.53 * l) * ts(M * Math.PI),
          0,
          0.57,
        ),
          i &&
            e.arc(
              0.13 * u,
              1.6,
              -0.78,
              3.14 * z,
              r ? 3.6 : 0.67,
              3.41 * x,
              6.35 * z,
              0.12,
              6.35 * x,
              r ? 0.39 : 0.26,
              r ? os : uo,
              0.79 * p,
              1,
              0.23,
            ));
      }
      continue;
    }
    if (
      (e.arc(0.33 * u, 0.069, -0.11, 2.2 * u, 0.07, -1.02, 5.01 * u, 0.072, -1.63, 1.86, K1, 1.75 * a, 2),
      e.arc(4.61 * u, 0.093, -1.21, 4.31 * u, 0.09, 2.73, 0.23 * u, 0.084, 4.46, 0.88, K1, 1.28 * a, 1),
      e.arc(0.11 * u, 0.105, -4.83, 4.09 * u, 0.109, -4.66, 4.87 * u, 0.094, -0.84, 0.24, tn, m),
      e.arc(4.35 * u, 0.116, 0.02, 3.24 * u, 0.106, 3.74, 0.1 * u, 0.108, 4.53, 0.129, uo, m),
      e.arc(3.86 * u, 0.109, 0.65, 1.92 * u, 0.119, 2.77, 1.81 * u, 0.14, 1.48, 0.37, tn, m),
      e.arc(0.22 * u, 0.122, 0.24, 0.5 * u, 0.121, 1.21, 1.31 * u, 0.12, 1.71, 0.162, os, m * 0.86),
      e.arc(0.04 * u, 0.115, 2.82, 1.65 * u, 0.117, 3.22, 2.42 * u, 0.112, 2.01, 0.21, tn, m),
      e.arc(0.04 * u, 0.12, 3.14, 1.15 * u, 0.122, 3.53, 2.1 * u, 0.115, 2.5, 0.084, uo, m * 0.9),
      e.arc(0.09 * u, 0.12, -1.02, 1.27 * u, 0.13, -2.42, 0.07 * u, 0.14, -4.59, 0.39, uo, m, 2),
      e.arc(1.56 * u, 0.16, -0.44, 2.23 * u, 0.16, 0.16, 2.88 * u, 0.14, -0.65, 0.33, os, m * 0.93, 1),
      i && d > 0)
    )
      for (let b = 0; b < 7; b++) {
        const w = (0.17 * b + 0.19) * Math.PI,
          k = ts(w) * u,
          z = -en(w),
          x = d * (2.48 + 1.54 * en(w));
        e.arc(
          0.66 * k,
          0.18,
          0.84 * z,
          3.32 * k + u * 1.51,
          x * 1.55,
          3.12 * z,
          6.4 * k,
          x + 0.13,
          6.4 * z,
          0.22 + 0.14 * p,
          b % 2 ? uo : G1,
          d * (0.33 + p),
          2,
          0.87,
        );
      }
  }
  if (!(!i || !c))
    for (let u = 0; u < (n ? 46 : 21); u++) {
      const v = Math.min(1, o / (1.11 + 0.18 * (u % 5))),
        g = u * lt * 0.383 + 0.41 * v,
        y = en(g),
        b = ts(g),
        w = 1.6 + (1 - (1 - v) ** 3) * (3.57 + 1.12 * en(u * 7)),
        k = 0.08 + (1 - v) * (1.44 + v * (6 + (u % 6)));
      e.arc(
        y * w,
        k,
        b * w,
        y * (w + 0.49),
        k + 0.16 * (1 - v),
        b * (w + 0.26),
        y * (w + 0.67),
        k + 0.38 * (1 - v),
        b * (w + 0.49),
        0.172,
        u % 3 ? uo : tn,
        (0.29 + 0.83 * (1 - v)) * a,
        2,
        (1 - v) * (u + 4 * o),
      );
    }
}
const np = { rise: 0.85, life: 8.3, hold: 6.4, color: 16752440, camera: !0, draw: ap },
  { cos: zo, sin: ro, exp: ic } = Math,
  Ca = [2.12, 0.085, 0.021],
  Ia = [3.16, 1.45, 0.17],
  Ai = [3.1, 2.14, 0.81],
  sp = [0.064, 0.009, 0.015],
  ip = [0.89, 0.062, 0.023];
function rp(e) {
  const { t, local: o, pulseAge: c, index: s } = e,
    a = $e(-0.25, 0.3, t),
    i = $e(-0.25, -0.09, t) * (1 - $e(0.3, 0.98, t)),
    n = $e(0.47, 1.05, t),
    r = $e(2.29, 2.75, t),
    p = ic(-8 * c),
    { x: f, z: l } = e.m.position,
    d = e.m.rotation.y,
    h = e.c.pos.x - f,
    m = e.c.pos.z - l,
    u = h * zo(d) - m * ro(d),
    v = h * ro(d) + m * zo(d);
  for (const g of [-1, 1]) {
    const y = g * (6.41 - 4.89 * a),
      b = g * (6.53 - 4.54 * r);
    if (i > 0)
      for (let k = 0; k < 6; k++) {
        const z = k * 0.2;
        e.arc(
          g * 6.13,
          0.106,
          2.42 - 4.7 * z,
          y,
          0.14 + a,
          1.36 - 3 * z,
          y * 0.41,
          0.17 + a * (0.48 + z),
          0.7 - 1.4 * z,
          0.23 + 0.056 * k,
          k % 2 ? Ca : Ia,
          i * (0.51 + 0.46 * p),
          1,
          -g * 0.49,
        );
      }
    for (let k = 0; k < (o ? 4 : 2); k++) {
      const z = 2.37 - 1.26 * k,
        x = ro(4 * t + k) * 0.86;
      e.arc(
        b,
        0.117,
        z,
        g * (4.83 + x),
        0.34 + n * (2.8 + 0.37 * k),
        z - 1.4,
        0.51 * g,
        0.15 + n * (1.1 + r * 3.4),
        -0.87,
        k ? 0.13 : 0.29,
        k === 0 ? Ca : Ia,
        (0.3 + 0.44 * r + 0.14 * p) * a,
        0,
        0.74,
      );
    }
    if (s < 1) continue;
    const w = o ? 8 : 4;
    for (let k = 0; k < w; k++) {
      const z = k / (w - 1),
        x = t * 5.21 - z * 1.49,
        M = zo(x) * g,
        P = ro(x) * g,
        S = 4.79 - 3.44 * r;
      e.arc(
        u + M * 0.7,
        1.39,
        v + P * 0.7,
        u + M * S * 0.58 - P * 0.71,
        1.5 + z + r * 2.7,
        v + P * S * 0.58 + M * 0.71,
        u + M * S,
        0.14 + r * 4.52,
        v + P * S,
        (S * 0.78) / w,
        k % 2 ? Ca : Ia,
        (0.22 + p * 0.59 + 0.32 * r) * (1 - z * 0.38),
        3,
        0.69,
      );
    }
  }
}
function lp(e) {
  if (!e.final) return rp(e);
  const { pulseAge: t, local: o, full: c, fade: s } = e,
    a = ic(-14 * t),
    i = 1 - $e(0.03, 0.89, t),
    n = o ? 17 : 9,
    r = 3.42,
    p = 1.46 / n;
  for (let f = 0; f < n; f++) {
    const l = (2 * f + 1 - n) * p,
      d = ro(l),
      h = zo(l),
      m = i * (0.84 + 2.53 * Math.abs(d) + 0.4 * (f % 2)),
      u = 6.24 * d,
      v = r - 8.79 * h,
      g = u * 0.69,
      y = r - 6.08 * h,
      b = p * (6.21 + 0.93 * h),
      w = (0.43 + 0.57 * a + 0.18 * i) * s,
      k = f % 2 ? Ca : ip;
    (c && e.arc(u * 0.33, 0.076, r - 2.91 * h, g, 0.073, y, u, 0.08, v, b, sp, 1.27 * s, 3),
      e.arc(
        u * 0.42,
        0.111,
        r - 3.69 * h,
        g,
        m * 0.57 + 0.11,
        y,
        u,
        m + 0.123,
        v,
        b * 0.91,
        k,
        w,
        3,
        0.15 * d,
      ),
      e.arc(
        0.004,
        0.13,
        r,
        g,
        m * 0.49 + 0.124,
        y,
        u,
        m + 0.14,
        v,
        0.061 + 0.053 * i,
        Ia,
        w * (0.77 + 0.26 * a),
      ));
    const z = 6.23 * ro(l - p),
      x = 6.23 * ro(l + p),
      M = r - 8.78 * zo(l - p),
      P = r - 8.78 * zo(l + p);
    (e.arc(z, m + 0.12, M, u, m + 0.25 * i + 0.137, v - 0.51 * h, x, m + 0.12, P, 0.092, Ia, w),
      o &&
        i > 0 &&
        e.arc(
          u * 0.74,
          m * 0.36 + 0.112,
          y,
          u - 0.81 * h,
          1.67 * m,
          v,
          u + 0.21 * h,
          m * 1.49,
          v - 0.81 * h,
          0.31,
          f % 3 ? Ia : Ai,
          i * (0.39 + 0.77 * a),
          1,
          1.16,
        ));
  }
  for (const f of [-1, 1])
    (e.arc(0.09 * f, 0.13, r, f, 0.13, 4.6, f * 0.71, 0.119, 5.81, 0.23, Ca, 0.82 * s, 1),
      e.arc(
        0.53 * f,
        0.13,
        r - 0.73,
        -f * 0.86,
        0.11,
        r + 0.81,
        0.28 * f,
        0.127,
        r + 0.67,
        0.14,
        Ai,
        0.69 * s,
      ));
  if (o)
    for (let f = 0; f < (c ? 20 : 12); f++) {
      const l = Math.min(1, t / (1.33 + 0.21 * (f % 5))),
        d = 1 - l,
        h = f * 2.4 + l * 0.71,
        m = 4.1 + 1.63 * zo(f * 1.81),
        u = zo(h) * m,
        v = ro(h) * m,
        g = 0.09 + d * (3.44 + ro(f) * 1.9 + 4 * l);
      e.arc(
        u,
        g,
        v,
        u + 0.22,
        g + 0.48 * d,
        v + 0.11,
        u + 0.36,
        g + 0.67 * d,
        v + 0.4,
        0.164,
        f % 3 ? Ai : Ca,
        (0.29 + d * 0.65) * s,
        3,
        d * (f + 6 * t),
      );
    }
}
const cp = { rise: 0.3, life: 8.1, hold: 5.35, color: 16747572, camera: !0, previewRange: 2.2, draw: lp };
let on;
function fp() {
  if (on) return on;
  if (((on = { value: null }), typeof Image < 'u')) {
    const e = ni('./dev/truongbach/masters/qingcheng/masks.png');
    new Qr().load(e, (t) => {
      on.value = t;
    });
  }
  return on;
}
function pp(e, t, o, c) {
  var a, i;
  if (e.started || t.sect.family !== 'thanhthanh' || !Jr.includes(e.sceneryMap())) return;
  const s = t.sect.id === 'thanhthanh';
  (o === 4 && (e.previewHold = Math.max(e.previewHold, s ? 6.05 : 4.95)),
    s &&
      (c == null ? void 0 : c.face) != null &&
      ((t.kit.face = c.face), (i = (a = t.model).setMask) == null || i.call(a, c.face)));
}
function up(e, t, o) {
  if (e.started || !e.previewActive) return;
  let c = 0,
    s = !1;
  e.fx.add({
    update(a) {
      c += a;
      const i = ie.smoothstep(c, 0, 0.22),
        n = ie.smoothstep(c, 0.49, 0.98);
      !s && c >= 0.49 && (t.model.play('spin', 0.49), (s = !0));
      const r = t.model.group.position;
      return (
        r.copy(t.pos).addScaledVector(o, (i - n) * 3.4),
        (r.y += 0.23 * Math.sin(Math.PI * i) + 0.91 * Math.sin(Math.PI * n)),
        c < 0.98
      );
    },
    dispose() {
      var a;
      (a = t.model) == null || a.group.position.copy(t.pos);
    },
  });
}
const $r = [
    [1.17, 0.067, 0.021],
    [0.29, 0.62, 1.2],
    [0.27, 0.133, 0.051],
    [0.74, 0.17, 0.031],
    [0.032, 0.645, 0.54],
  ],
  Z1 = [
    [2.1, 0.92, 0.17],
    [1.35, 1.83, 2.48],
    [2.2, 1.43, 0.33],
    [1.95, 1.06, 0.35],
    [0.74, 1.62, 1.41],
  ];
function dp(e, t, o, c, s, a) {
  var p;
  if (!((p = t.model) != null && p.decoy) || e.budget < 0.5) return;
  const i = t.model.decoy(),
    n = [];
  (i.group.position.set(c, 0, s),
    (i.group.rotation.y = a),
    (i.group.name = 'qingcheng/decoy'),
    i.setMask(o),
    i.setGhost(!0),
    i.group.traverse((f) => {
      f.isSkinnedMesh && n.push(f.material);
    }),
    i.play('call', 0.61),
    e.scene.add(i.group));
  let r = !1;
  return {
    update(f, l, d, h) {
      if (l > 2.32) {
        i.group.visible = !1;
        return;
      }
      (!r && l > 1.57 && (i.play('vow', 0.87), (r = !0)),
        i.update(f),
        (i.group.rotation.y = a + Math.sin(l * 3.4) * 0.25),
        (i.group.position.y = 0.07 + 0.054 * Math.sin(l * 5)));
      const m = 0.09 + (0.18 + 0.37 * h) * d;
      for (const u of n)
        ((u.opacity = (0.72 + 0.17 * d) * Math.min(1, l * 9) * Math.max(0, 1 - (l - 2) / 0.32)),
          u.emissive.fromArray($r[o]).multiplyScalar(m));
    },
    dispose: () => i.dispose(),
  };
}
const lo = 16,
  hp = `
  varying vec2 vUv;
  void main(){
    vUv=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }
`,
  mp = `
  uniform vec3 dye, trim;
  uniform float alpha;
  varying vec2 vUv;
  void main(){
    float x=clamp(vUv.x,0.,1.),y=clamp(vUv.y,0.,1.);
    float line=1.-smoothstep(.019,.08+min(.08,fwidth(y)),abs(y-.78));
    float fine=1.-smoothstep(.01,.05+min(.08,fwidth(y)),abs(y-.14));
    float w=sin(y*3.14159);
    vec3 col=dye*w*w*.5+trim*(line*.61+fine*.25);
    gl_FragColor=vec4(col,alpha*smoothstep(0.,.07,x)*pow(1.-x,1.4));
  }
`;
function J1() {
  const e = new ye(),
    t = [],
    o = [],
    c = new vt(new Float32Array(2 * (lo + 1) * 2 * 3), 3);
  c.setUsage(Rt);
  for (let n = 0; n < 2; n++)
    for (let r = 0; r <= lo; r++) {
      const p = t.length / 2;
      (t.push(r / lo, 0, r / lo, 1), r < lo && o.push(p, p + 1, p + 2, p + 1, p + 3, p + 2));
    }
  (e.setAttribute('position', c), e.setAttribute('uv', new re(t, 2)), e.setIndex(o));
  const s = { dye: { value: new et() }, trim: { value: new et() }, alpha: { value: 0 } },
    a = new Me({
      vertexShader: hp,
      fragmentShader: mp,
      uniforms: s,
      blending: Xr,
      side: Ie,
      transparent: !0,
      depthWrite: !1,
      forceSinglePass: !0,
    }),
    i = new Te(e, a);
  return ((i.name = 'cinder-qi/opera'), (i.frustumCulled = !1), (i.renderOrder = 8), i);
}
function vp(e) {
  Lo(e, { thanhthanh: np, thanhthanhXoa: cp });
  const t = [J1()];
  e.keepMesh(t[0].geometry, t[0].material);
  let o = 0;
  function c(s, a, i) {
    var j;
    if (o >= 8) return;
    o++;
    const n = t.pop() || J1(),
      r = n.geometry.attributes.position,
      { dye: p, trim: f, alpha: l } = n.material.uniforms,
      d = s.sect.id === 'thanhthanhXoa',
      h = ((j = s.kit) == null ? void 0 : j.face) ?? 0;
    let m = d ? (a === 2 ? 4 : 3) : a === 4 ? 0 : h;
    (p.value.fromArray($r[m]), f.value.fromArray(Z1[m]));
    const u = i != null && i.dir ? Math.atan2(i.dir.x, i.dir.z) : s.facing,
      v = new B(Math.sin(u), 0, Math.cos(u)),
      g = new B(v.z, 0, -v.x),
      y = [0.37, 0.56, 0.61, d ? 1.03 : 0.77, 0.93, 0.53][a],
      b = [0.135, 0.17, 0.21, 0.19, 0.234, 0.265][a],
      w = a === 0 ? 'weaponTip' : a === 5 ? 'chest' : 'handR',
      k = a === 5 || a === 3,
      z = 0.19 / lo,
      x = new B(),
      M = new B(),
      P = new B(),
      S = new B(),
      $ = [[], []];
    let A = 0;
    function F(q) {
      var N;
      const L = $[q],
        I = q ? (k ? 'chest' : 'handL') : w;
      ((N = s.model) != null && N.getAnchor ? s.model.getAnchor(I, x) : (x.copy(s.pos).y += 1),
        k && x.addScaledVector(g, q ? 0.17 : -0.17),
        L.length || L.push({ t: 0, p: x.clone() }));
      const C = L.length > 1 && (L[1].t < A - 0.2 || L.length >= 48) ? L.shift() : { p: new B() };
      (C.p.copy(x), (C.t = A), L.push(C));
      let U = L.length - 1;
      for (let R = 0; R <= lo; R++) {
        const V = Math.max(0, A - 0.001 - R * z),
          O = R / lo;
        for (; U > 1 && L[U - 1].t > V;) U--;
        const T = L[U - 1],
          D = L[U];
        P.lerpVectors(T.p, D.p, (V - T.t) / Math.max(1e-5, D.t - T.t));
        const _ = O * 4.7 - A * 10 + q * Math.PI,
          E = b * (1 - O * 0.74),
          Y = k ? 0.62 : m === 1 ? 0.46 : m === 2 ? 0.14 : 0.29;
        (P.addScaledVector(g, Y * O * Math.sin(_)),
          P.addScaledVector(v, O * (k ? -0.92 : 0.25)),
          (P.y += O * (Y * Math.cos(_) + (a === 4 ? 0.94 : m === 2 ? -0.37 : 0.18))),
          S.copy(g).multiplyScalar(E * Math.cos(_ * 0.42)),
          (S.y = E * (0.82 + 0.43 * Math.sin(_))));
        const K = (q * (lo + 1) + R) * 2;
        (M.copy(P).sub(S), P.add(S), r.setXYZ(K, M.x, M.y, M.z), r.setXYZ(K + 1, P.x, P.y, P.z));
      }
    }
    (F(0),
      F(1),
      (l.value = 0),
      e.scene.add(n),
      e.add({
        update(q) {
          var L;
          return (
            (A += q),
            A >= y || s.dead
              ? !1
              : (q <= 0 ||
                  (!d &&
                    a === 2 &&
                    A === q &&
                    ((L = s.kit) == null ? void 0 : L.face) != null &&
                    ((m = s.kit.face), p.value.fromArray($r[m]), f.value.fromArray(Z1[m])),
                  F(0),
                  F(1),
                  (r.needsUpdate = !0),
                  (l.value = (s.live ? 1 : 0.5) * (1 - ie.smoothstep(A, y * 0.5, y)))),
                !0)
          );
        },
        dispose() {
          (n.removeFromParent(), t.push(n), o--);
        },
      }));
  }
  return {
    release: c,
    maskMap: fp,
    silk: L3,
    light: T3,
    previewStep: up,
    echo: (...s) => dp(e, ...s),
    warmRites: (...s) => J3(e, ...s),
    stage: (...s) => tp(e, ...s),
    spill: (...s) => E3(e, ...s),
    apparition: (...s) => ep(e, ...s),
  };
}
let Co;
function gp() {
  if (Co) return Co;
  const e = [],
    t = [];
  function o(n, r, p, f) {
    for (const [l, d, h, m] of [n, r, p]) (e.push(l, d, h), t.push(f, m));
  }
  function c(n, r, p) {
    for (let f = 0; f < n.length; f++) {
      const l = (f + 1) % n.length;
      (o(n[f], r[f], n[l], p), o(n[l], r[f], r[l], p));
    }
  }
  const s = [
    [-1, 0],
    [-0.73, 0.51],
    [0, 1],
    [0.73, 0.51],
    [1, 0],
    [0.73, -0.51],
    [0, -1],
    [-0.73, -0.51],
  ];
  let a;
  for (const [n, r, p] of [
    [0.008, 0.046, 0.013],
    [0.16, 0.041, 0.011],
    [0.76, 0.032, 0.008],
    [0.888, 0.024, 0.006],
    [0.97, 0, 0],
  ]) {
    const f = s.map(([l, d]) => [l * r, n, d * p, l]);
    (a && c(a, f, 0), (a = f));
  }
  for (const n of [-1, 1]) {
    let r;
    for (const [p, f, l, d] of [
      [0, 0.001, 0.054, 0.031],
      [0.046, -0.004, 0.037, 0.025],
      [0.079, 0.002, 0.021, 0.017],
      [0.097, 0.021, 0.017, 0.015],
      [0.105, 0.034, 0.012, 0.011],
      [0.099, 0.048, 0.001, 0.001],
    ]) {
      const h = s.map(([m, u]) => [n * p, f + m * l, u * d, m]);
      (r && c(r, h, 1), (r = h));
    }
  }
  function i(n, r) {
    let p;
    for (const [f, l] of n) {
      const d = Array.from({ length: 10 }, (h, m) => {
        const u = (m * Math.PI) / 5;
        return [l * Math.cos(u), f, l * Math.sin(u), Math.sin(u)];
      });
      (p && c(p, d, r), (p = d));
    }
  }
  (i(
    [
      [-0.061, 0.018],
      [-0.042, 0.03],
      [-0.023, 0.025],
      [0.003, 0.044],
      [0.031, 0.036],
      [0.09, 0],
    ],
    1,
  ),
    i(
      [
        [-0.237, 0.015],
        [-0.05, 0.016],
      ],
      2,
    ),
    i(
      [
        [-0.295, 0],
        [-0.276, 0.033],
        [-0.26, 0.037],
        [-0.246, 0.023],
        [-0.235, 0.018],
        [-0.223, 0.021],
        [-0.218, 0.016],
      ],
      1,
    ));
  for (const n of [-1, 1]) {
    let r;
    for (let p = 0; p <= 10; p++) {
      const f = p / 10,
        l = (0.002 + 0.01 * Math.sin(Math.PI * f)) * (1 - 0.6 * f),
        d = [-1, 1].map((h) => [n * 0.018 * f + h * l, -0.287 - f * (0.18 + n * 0.032), 0.004 * h, f]);
      (r && (o(r[0], r[1], d[0], 3), o(r[1], d[1], d[0], 3)), (r = d));
    }
  }
  return (
    (Co = new ye()),
    Co.setAttribute('position', new re(e, 3)),
    Co.setAttribute('aS', new re(t, 2)),
    Co.computeVertexNormals(),
    Co
  );
}
const yp = `
  uniform float uTime;
  attribute vec2 aS;
  varying vec2 vS;
  varying vec3 vI,vP,vWorld,vN;
  void main(){
    vI=instanceColor;
    vS=aS;
    vP=position;
    vN=mat3(instanceMatrix)*normal;
    vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);
    if(aS.x>2.5){
      float l=aS.y,phase=uTime*6.5+vI.x*37.-l*4.;
      float s=length(instanceMatrix[1].xyz);
      wp.xyz+=l*s*vec3(.076+.052*sin(phase),-.085*l,.049*cos(phase*.74));
    }
    vWorld=wp.xyz;
    gl_Position=projectionMatrix*viewMatrix*wp;
  }`,
  wp = `
  uniform float uTime;
  uniform vec3 uSun;
  varying vec2 vS;
  varying vec3 vI,vP,vWorld,vN;
  ${me}
  void main(){
    vec3 eye=normalize(cameraPosition-vWorld);
    vec3 n=normalize(vN);
    if(dot(n,eye)<0.)n=-n;
    float sky=reflect(-eye,n).y;
    float shine=pow(max(0.,dot(n,normalize(eye+uSun))),28.);
    float edge=abs(vS.y),y=vP.y;
    float grain=vnoise(vP.xy*vec2(413.,164.)+vI.x);
    float glint=abs(y-fract(uTime*.62+vI.x)*1.51+.25+.023*vS.y);
    vec3 gold=vec3(1.28,.675,.223),ice=vec3(.51,1.16,1.74);
    vec3 c;
    if(vS.x<.5){
      float light=.19+.65*smoothstep(-.74,.47,sky)+.29*exp(-abs(sky+.15)*9.);
      float bevel=smoothstep(.62,.79,edge);
      float spine=1.-smoothstep(.03,.12,edge);
      float rim=smoothstep(.83,1.,edge);
      float inlay=abs(fract(y*14.)-.5)+edge*.9;
      float knot=(1.-smoothstep(.025,.092,abs(inlay-.4)))*(1.-smoothstep(.16,.53,y));
      c=vec3(.43,.58,.67)*light*(.43+.27*grain+.42*bevel)*(1.-spine*.84);
      c+=gold*(knot*.51+.17*spine);
      c+=ice*(.13*bevel+.68*rim+.054*spine+.23*exp(-32.*glint))*vI.z;
      c+=vec3(1.28,1.59,1.7)*(.88*shine+.81*exp(-56.*glint));
      c+=vec3(1.95,.49,.064)*vI.y*(rim*.46+.64*smoothstep(.54,.95,y));
    }else if(vS.x<1.5){
      float ridge=smoothstep(.51,.81,edge);
      float scallop=.5+.5*sin(306.*length(vP.xy)+edge*6.);
      c=gold*(.05+.19*grain+.15*ridge+.27*scallop)*(.94+.54*sky)+vec3(1.5,1.14,.64)*shine;
      c+=ice*.65*(1.-smoothstep(.005,.013,length(vP.xy)))*vI.z;
    }else if(vS.x<2.5){
      float cord=.5+.5*cos(y*562.+vP.x*110.);
      c=vec3(.025,.036,.064)*(.36+cord+sky*.25)+gold*pow(cord,12.)*.055;
    }else{
      c=vec3(.067,.18,.315)*(.76+.41*grain+.38*cos(23.*edge-uTime*7.));
    }
    gl_FragColor=vec4(c,1.);
  }`,
  xp = `
  uniform float uTime;
  varying vec2 vUv;
  varying vec4 vA,vB,vC;
  ${me}
  const vec3 ice=vec3(.38,.93,1.47);
  const vec3 coal=vec3(.019,.009,.009);
  vec3 ember(float h){
    return vec3(.91,.072,.008)*min(1.,h*4.)+vec3(.95,.37,.044)*h+
      vec3(1.15,1.16,.64)*smoothstep(.68,1.14,h);
  }
  float thin(float d,float w){return 1.-smoothstep(.15*w,w+min(w,fwidth(d)*.62),abs(d));}
  void main(){
    float age=uTime-vA.y,mode=vB.w,seed=vA.x;
    if(age<0.||uTime>=vA.w)discard;
    float fade=1.-smoothstep(vA.z,vA.w,uTime);
    float a=0.;
    vec3 light=vec3(0.);
    vec2 p=vUv;
    float x=p.x,y=p.y;
    if(mode<.5||abs(mode-6.)<.5){
      // Combed silver filaments. The cold reflection travels with the front.
      float k=vC.w>0.?exp(-age/vC.w):1.;
      float n=vnoise(vec2(x*2.2-age*4.,y*13.+seed));
      float strands=vnoise(vec2(x*3.,y*64.+seed));
      float taper=.19+.81*smoothstep(0.,.57,vC.x)*(1.-smoothstep(.79,1.,vC.x));
      float q=mode<.5?y/taper:(y-.926)*3.75;
      float line=thin(q,.128);
      float plume=exp(-abs(q)*4.)*(.28+.78*n);
      float hair=thin(q+.37+.043*sin(x*3.+seed),.053)*strands;
      vec3 tint=vB.r>vB.b?vec3(1.7,.61,.13):ice;
      light=(tint*(.33*plume+.31*hair)+mix(tint,vec3(1.35,1.49,1.52),.43)*line*(.71+.58*strands))*k;
      if(mode>5.5)light+=ice*pow(n,2.)*pow(strands,2.)*.63*k*smoothstep(-1.,-.54,y);
      a=.21*plume*k;
      light*=smoothstep(.0,.038,vC.x)*(1.-smoothstep(.97,1.,vC.x));
    }else if(mode<1.5){
      float n=vnoise(vec2(x*13.,seed)),g=vnoise(vec2(x*55.,y*6.+seed));
      float d=y+.23*(n-.5);
      float heat=exp(-age/max(vC.w,.01))*(.36+.36*n+.46*g);
      float lip=thin(d,.53+.39*g),core=thin(d,.15+.15*g);
      a=lip*(.47+.43*n);
      light=coal*a+ember(heat)*(.86*core+.12*lip)*smoothstep(.04,.26,heat)
        +vec3(.28,.18,.12)*thin(d-.48,.092)*g;
    }else{
      float r=length(p);
      if(r>1.)discard;
      float t=min(1.,age/max(.05,vC.w));
      float noise=vnoise(p*14.+seed);
      if(mode<3.5){
        float f=1.-pow(1.-min(age/.42,1.),2.4);
        float dust=thin(r-f+.098*noise,.143)*noise*(1.-f);
        a=.38*dust;light=vec3(.23,.22,.21)*a;
      }else if(mode<4.5){
        float f=1.-(1.-vC.x)*pow(1.-t,2.5);
        float d=(r-f)/max(.004,seed);
        float slit=thin(d,.35)+.29*thin(d+1.33,.21);
        float br=pow(1.-t,1.6)*(.15+.85*noise)*(1.-smoothstep(.88,1.,r));
        light=(vB.r>vB.b?vec3(1.74,.53,.113):ice)*(slit+.34*exp(-abs(d)*.75))*br;
      }else if(mode<5.5){
        float b=exp(-r*5.)*(1.-t)*(.32+.65*noise);
        light=vB.rgb*b;
      }else{
        float n=max(1.,vC.x);
        float sector=atan(p.y,p.x)*n/6.283185;
        float spoke=floor(sector+.5),theta=(sector-spoke)*6.283185/n;
        float d=sin(theta)*r;
        float tooth=vnoise(vec2(r*74.,spoke+vA.y));
        float g=vnoise(vec2(r*11.,spoke*9.+vA.y));
        float mask=smoothstep(.036,.14,r)*(1.-smoothstep(.8+.12*g,.99,r))*smoothstep(r-.14,r+.01,age*8.);
        if(vC.w<0.){
          float sweep=fract(age*.75+spoke*.28);
          float shaft=thin(d,.0065)*(.16+.42*exp(-abs(r-sweep)*26.));
          float wing=thin(abs(d)-.014*sin(r*3.14),.004)*(.09+.34*noise);
          light=ice*(shaft+wing+.1*exp(-abs(d)*39.))*mask*(.24+.76*noise);
        }else{
          float h=exp(-age/max(.01,vC.w))*(.44+.41*tooth+.25*g);
          float w=seed*(.24+.43*g+.34*tooth)*(1.-.73*r);
          d+=w*((g-.5)*.84+(tooth-.5)*.46);
          float cut=thin(d,w),spark=thin(d,w*.27);
          float spur=thin(abs(d)-w*1.35,.19*w)*smoothstep(.37,.77,tooth);
          float charred=exp(-abs(d)*17.)*(.54+.44*noise);
          a=mask*max(charred,cut*.89)+.56*(1.-smoothstep(.0,.14,r));
          light=coal*a+mask*(ember(h)*(.84*spark+.15*cut+.41*spur+.08*charred)*smoothstep(.03,.31,h)
            +vec3(.15,.095,.081)*spur);
        }
      }
    }
    float opacity=fade*vC.z;
    if((max(light.r,max(light.g,light.b))+a)*opacity<.004)discard;
    gl_FragColor=vec4(light,a)*opacity;
  }`,
  rc = `
  ${me}
  const vec3 plum=vec3(.177,.048,.325),lilac=vec3(.584,.293,1.02);
  const vec3 silk=vec3(1.23,.718,.67),dawn=vec3(1.96,1.08,.33);
  float stroke(float d,float w){return 1.-smoothstep(.14*w,w+fwidth(d)*.45,abs(d));}
  float haze(vec2 p){
    float a=vnoise(p);
    return a*.64+vnoise(p*2.07+a*1.41)*.36;
  }
`,
  bp = `
  uniform vec4 uU;
  uniform float uTime,uQ;
  varying vec2 vUv;
  ${rc}
  void main(){
    vec2 p=vUv;
    float y=p.y,x=p.x*2.-1.,t=uTime;
    float effort=1.-uQ;
    float power=uU.x*(.14+.74*effort)+uU.z*.66;
    if(power<.015)discard;
    float w=haze(vec2(3.*x+uU.w,3.13*y-1.55*t));
    float a=abs(x+.31*(w-.5)+.06*sin(7.*y+t));
    float lane=1.-smoothstep(.27,.94,a+.29*y);
    float fold=haze(vec2(a*12.-y*2.,y*3.-2.34*t));
    float fog=lane*smoothstep(0.,.23,y)*(1.-smoothstep(.29,.99,y+.33*(.49-w)));
    float filament=stroke(fold-.63,.061)*smoothstep(.26,.61,a)*effort;
    float k=fog*power;
    vec3 c=mix(plum,lilac,fold)*(.11+.38*fold)+mix(silk,dawn,.44)*filament*.69;
    gl_FragColor=vec4(c*k,k*.28);
  }`,
  kp = `
  varying vec2 vUv;
  varying vec4 vC;
  void main(){
    float y=vUv.y,x=vUv.x*2.-1.;
    float w=.08+.86*y*(1.-smoothstep(.79,1.,y));
    float p=abs(x+.09*sin(5.*y+vC.z*43.))/w;
    float life=vC.x*smoothstep(0.,.68,y)*(1.-smoothstep(.94,1.,y));
    float head=exp(-p*4.57);
    vec3 c=mix(vec3(.52,.26,1.24),vec3(2.,1.13,.49),smoothstep(.24,.99,vC.y));
    vec3 br=c*(head+.23*exp(-p*1.94))+vec3(1.,.82,.68)*head*y*y;
    gl_FragColor=vec4(br*life,head*life*.24);
  }`,
  Mp = `
  uniform float uMode,uAlpha,uSeed,uTime,uCov,uLow;
  uniform vec3 uColA,uColB;
  uniform vec4 uP;
  varying vec2 vUv;
  varying float vF;
  ${rc}

  // Ink silhouettes break the light as a small skein crosses the sun.
  float goose(vec2 p,float beat){
    float wing=abs(p.x);
    float y=p.y-wing*(1.38+.55*sin(beat)-wing*1.18);
    float tip=1.-smoothstep(.43,1.,wing);
    return (1.-smoothstep(.02,.08+.095*tip,abs(y)))*tip;
  }
  // A soft solar disc viewed through wind-driven banks of cloud.
  vec4 sunrise(vec2 p,float r){
    if(r>1.)discard;
    float t=uTime*.203;
    float h=haze(vec2(2.9*p.x-t,17.*p.y+.45*t));
    float bank=haze(vec2(3.6*p.x+1.42*t,23.*p.y+.41*h));
    float shadow=smoothstep(.52,.74,h+.23*bank-.66*p.y);
    float body=1.-smoothstep(.338,.356,r);
    float corona=exp(-abs(r-.346)*11.);
    float line=stroke(r-.356,.01);
    float cloud=stroke(p.y+.127+(bank-.5)*.1,.013)*(.23+.69*h);
    float fade=1.-smoothstep(.48,1.,r);
    float rad=atan(p.y,p.x);
    float gust=vnoise(vec2(rad*31.,r*3.-uTime*.74));
    vec3 tint=mix(vec3(1.74,.397,.083),vec3(2.69,1.73,.692),smoothstep(-.17,.25,p.y));
    vec3 c=tint*body*(1.-.9*shadow)+dawn*(line*.91+corona*.24)*(1.-.6*shadow);
    c+=mix(plum,silk,h)*(.52*shadow+.27*gust+.33*corona)*fade+silk*cloud*fade;
    float birds=0.;
    if(r<.56&&uLow<.5){
      float age=uP.x;
      vec2 flight=p-vec2(-.8+.461*age,.038+.083*sin(1.6*age));
      birds+=goose(flight/.085,age*6.);
      birds+=goose((flight+vec2(.147,-.079))/.067,age*5.2);
      birds+=goose((flight+vec2(.184,.079))/.071,age*5.8+2.);
      birds+=goose((flight+vec2(.31,.165))/.052,age*7.+.73);
      birds*=1.-smoothstep(.34,.55,r);
    }
    return vec4(c*(1.-.98*birds),.84*body+.6*shadow*fade+5.*birds);
  }
  void main(){
    if(uAlpha<.003)discard;
    vec2 p=2.*vUv-1.;
    float r=length(p),t=uTime;
    float a=0.;
    vec3 color=vec3(0.);
    vec3 edge=mix(silk,dawn,smoothstep(.09,1.87,uColA.r-uColA.b));
    if(uMode<.5){
      // A point on the wrist, the circulating breath or a passing pulse.
      if(r>1.)discard;
      float g=exp(-r*7.);
      vec2 q=abs(p);
      float h=exp(-q.y*112.-q.x*6.)+.43*exp(-q.x*85.-q.y*8.);
      color=mix(uColB,lilac,.63)*g*.81+edge*(1.33*exp(-r*24.)+.63*h);
      a=.32*g;
    }else if(uMode<1.5){
      float w=max(.003,uP.y);
      float d=(r-uP.x)/w;
      if(abs(d)>6.)discard;
      float ang=atan(p.y,p.x);
      float rush=cos(ang*max(1.,uP.w)-uP.z*max(1.,uP.w));
      float l=uP.w<.5?.85:.28+.98*pow(.5+.5*rush,3.);
      float v=vnoise(vec2(ang*17.+uSeed,r*7.-t));
      float rim=stroke(d,.44)*(.27+.89*v);
      float foam=stroke(d+.99+.49*sin(ang*6.+t),.26)*v;
      float drift=exp(-abs(d+.62)*.81)*(.23+.94*v);
      color=(lilac*(.28*drift+.33*foam)+edge*rim*.83)*l;
      a=.44*(rim+drift)*l;
    }else if(uMode<2.5||abs(uMode-5.)<.5){
      // Q's fan, W's breathing rings and E / R's successive fronts. A
      // receding violet undercurrent preserves room for silhouettes.
      float ang=atan(p.x,p.y);
      float fan=uP.x>.001?1.-smoothstep(uP.x-.037,uP.x+.016,abs(ang)):1.;
      if(fan<.003||r>1.)discard;
      float n=haze(vec2(ang*13.+uSeed,r*5.-t*1.7));
      float g=vnoise(vec2(ang*57.+uSeed,r*11.+n*3.));
      if(uMode<2.5){
        float d=r-uP.y;
        if(d>.037||d<-.42)discard;
        float br=stroke(d,.009)*(.23+.83*n);
        float foam=stroke(d+.064*(1.-n),.013)*g;
        float body=exp(-abs(d+.074)*10.)*smoothstep(.36,.81,n+.17*g);
        float mist=exp(-abs(d+.08)*14.)*g*smoothstep(.44,.94,n);
        color=edge*(br+.33*foam)+lilac*(.49*body+.66*mist);
        a=body*.61+br*.32;
      }else{
        float rr=r/.96;
        float rev=(1.-smoothstep(uP.z-.014,uP.z+.012,rr))*smoothstep(1.24*uP.w-.24,1.24*uP.w,rr);
        float front=stroke(rr-1.,.008)*(.22+.72*n);
        float ripple=fract((rr+.029*(n-.51))*uP.y);
        float wake=stroke(ripple-.88,.026)*g;
        float cloud=smoothstep(.19,.94,ripple)*smoothstep(.42,.83,.71*n+.49*g);
        float tendril=stroke(ripple-.52-.32*n,.021)*n;
        color=edge*(front+.21*wake)+lilac*(.42*cloud+.49*tendril+.18*wake);
        a=.55*cloud+.41*front;
        fan*=rev;
      }
      color*=fan;a*=fan;
    }else if(uMode<3.5){
      float x=vUv.x,y=vUv.y;
      float n=haze(vec2(x*17.+uSeed,y*5.-t*4.));
      float g=vnoise(vec2(x*17.-t*5.,y*41.+n*2.));
      float lip=stroke(y-.934,.038),foam=stroke(y-.68-.23*n,.04);
      float brush=smoothstep(.05,.78,y)*(.27+.86*g)*n;
      float fall=smoothstep(0.,.19,min(x,1.-x))*(1.-smoothstep(.96,1.,y));
      color=(lilac*brush*.87+edge*(1.11*lip+.47*foam))*fall;
      a=(lip*.4+brush)*fall;
    }else if(uMode<6.5){
      // Curl the open pressure shells into broken silk. Leave the window
      // above the shoulders open even during the first surge of R.
      float y=vUv.y,x=vUv.x;
      float n=haze(vec2(x*16.+uSeed,y*3.-t*1.64));
      float fade=1.-smoothstep(.06,.99,y);
      if(uMode<4.5){
        float lip=stroke(y-.04,.043)*n;
        float crest=stroke(y-.8*n,.021);
        color=(lilac*(.19*n+.24*crest)+.56*edge*lip)*fade;
        a=n*.26*fade;
      }else{
        float wisps=haze(vec2(x*23.-2.32*y+t*.32+1.24*n,4.*y-t));
        float fog=fade*smoothstep(.02,.24,y)*pow(1.-vF*.77,2.)*smoothstep(.32,.68,n);
        float veil=stroke(wisps-.57,.041)*wisps;
        color=(lilac*.48*n+edge*veil*.38)*fog;
        a=fog*.27;
      }
    }else if(uMode<8.5){
      // The slowly turning wind on the ground in Violet Mist. Curved
      // strokes cross at different radii, with no opaque centre disc.
      if(r>uP.z||r<.074)discard;
      float ang=atan(p.y,p.x)+uP.y;
      float turn=ang*3.+11.6*r;
      float n=haze(p*6.5+vec2(t*.276,-t*.41)+uSeed);
      float cloud=haze(vec2(ang*4.+t*.4,22.*r+1.2*n));
      float plume=pow(.5+.5*sin(turn+n*3.),2.);
      float curl=stroke(sin(turn+.91*n+.43*cloud),.078)*plume*cloud;
      float rim=stroke(r-.836-.065*sin(ang*3.+n),.005)*cloud;
      float wind=(.036+.46*plume)*smoothstep(.37,.86,n+.31*cloud);
      float k=smoothstep(.09,.26,r)*(1.-smoothstep(uP.z*.69,uP.z,r));
      color=(lilac*wind+silk*.57*curl+dawn*.61*rim)*k;
      a=(.53*wind+.16*curl)*k;
    }else{
      vec4 sun=sunrise(p,r);
      color=sun.rgb;a=sun.a;
    }
    float gain=uAlpha*mix(1.,1.19,uLow);
    gl_FragColor=vec4(color*gain,min(.9,a*uCov*gain));
  }`,
  $i = new Map(),
  { abs: as, sin: xo, cos: Fr, max: Ps, min: zp, exp: lc, pow: jr } = Math,
  { smoothstep: Os } = ie,
  Sp = [
    [
      [-0.38, 0.04, 0.34, 0.104],
      [-0.28, -0.033, 0.61, 0.121],
      [-0.136, 0.02, 0.72, 0.109],
      [0.003, -0.052, 0.96, 0.141],
      [0.068, 0.044, 0.83, 0.096],
      [0.19, 0.055, 0.56, 0.13],
      [0.32, 0.01, 0.44, 0.15],
    ],
    [
      [-0.33, 0.04, 0.38, 0.122],
      [-0.22, -0.03, 0.53, 0.13],
      [-0.083, -0.035, 0.91, 0.117],
      [0.012, 0.008, 0.99, 0.117],
      [0.139, 0.045, 0.68, 0.14],
      [0.214, -0.015, 0.76, 0.112],
      [0.311, 0.016, 0.41, 0.095],
    ],
    [
      [-0.31, 0.01, 0.35, 0.143],
      [-0.21, -0.055, 0.54, 0.11],
      [-0.113, 0.017, 0.75, 0.102],
      [0.006, -0.04, 1, 0.138],
      [0.079, 0.03, 0.94, 0.092],
      [0.21, 0.014, 0.58, 0.115],
      [0.355, -0.03, 0.27, 0.102],
    ],
  ];
function cc(e, t) {
  const o = e + 3 * Number(t);
  if ($i.has(o)) return $i.get(o);
  const c = t ? 44 : 88,
    s = t ? 16 : 32,
    a = 3.7 * e,
    i = [],
    n = [],
    r = [];
  for (let f = 0; f <= c; f++) {
    const l = f / c - 0.5;
    for (let h = 0; h <= s; h++) {
      const m = (h / s - 0.5) * 0.52,
        u = l + 0.011 * xo(m * 34 + l * 17 + a) + 0.008 * Fr(63 * m + l * 71),
        v = m + 0.027 * xo(u * 26 + a) + 0.017 * xo(u * 89) + 0.008 * xo(u * 157 + m * 37);
      let g = 0;
      for (const [z, x, M, P] of Sp[e]) {
        const S = as(u - z) / P,
          $ = as(v - x) / (0.052 + P * 0.38),
          A = jr(S, 1.43) + jr($, 1.63);
        g = Ps(g, M * (0.42 * lc(-0.73 * A) + 0.58 / (1 + A * A * 1.42)));
      }
      const y =
          0.027 * Fr(l * 111 + m * 71 + a) + 0.022 * xo(187 * l + 79 * m) + 0.017 * xo(v * 191 - u * 64),
        b = (1 - Os(as(l), 0.35, 0.5)) * (1 - Os(as(m), 0.147, 0.26)),
        w = Ps(0, g + y + 0.013 * xo(g * 54)) * b;
      (i.push(l, w, m), n.push(w, 0));
      const k = f * (s + 1) + h;
      f && h && r.push(k - s - 2, k - s - 1, k, k - s - 2, k, k - 1);
    }
    let d = 0;
    for (let h = f * (s + 1); h < (f + 1) * (s + 1); h++) d = Ps(d, n[h * 2]);
    for (let h = f * (s + 1); h < (f + 1) * (s + 1); h++) n[h * 2 + 1] = d - n[h * 2];
  }
  const p = new ye();
  return (
    p.setAttribute('position', new re(i, 3)),
    p.setAttribute('uv', new re(n, 2)),
    p.setIndex(r),
    p.computeVertexNormals(),
    $i.set(o, p),
    p
  );
}
const Ws = new Me({
  name: 'Hoa Son / Three Green Peaks',
  transparent: !0,
  depthWrite: !1,
  premultipliedAlpha: !0,
  uniforms: { uPulse: { value: new xt() } },
  vertexShader: `
    varying vec3 vRock,vNormal;
    varying vec2 vRidge;
    void main(){
      vRock=position;vNormal=normal;vRidge=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader: `
    uniform vec4 uPulse;
    varying vec3 vRock,vNormal;
    varying vec2 vRidge;
    ${me}
    void main(){
      float t=uPulse.x;
      float y=vRidge.x;
      float rush=uPulse.z;
      float vein=vRock.x*1.47+vRock.z*.43-y*.068;
      float n=fbm(vec2(vein*36.,y*4.2));
      float h=vnoise(vec2(vein*96.+n,y*11.+n*3.));
      float s=vnoise(vRock.xz*59.+y*17.);
      float mist=fbm(vec2(6.*vRock.x+.75*t,y*11.+.34*t+1.7*vRock.z)+n*.5);
      float lip=1.-smoothstep(0.,.033+fwidth(vRidge.y)*.43,vRidge.y);
      float eroded=smoothstep(.0,.24,y+.24*(n-.46)-.56*uPulse.y);
      float sun=max(0.,dot(normalize(vNormal),vec3(-.74,.62,.25)));
      float snowy=smoothstep(.35,.86,y*.53+sun*.34+.45*s)*(.32+.68*h);
      float cliff=smoothstep(.54,.8,h+.21*n)*smoothstep(.028,.65,y);
      float seam=1.-smoothstep(.0,.088,abs(n-.54));
      float glow=exp(-vRidge.y*8.);
      float bank=smoothstep(.43,.78,mist+.13*s)*(1.-smoothstep(.07,.59,y));
      vec3 ink=vec3(.013,.011,.054)+vec3(.092,.043,.157)*(.13+sun)*(.28+n);
      vec3 c=mix(ink,vec3(.55,.427,.61),snowy*.72);
      c+=vec3(.37,.38,.79)*cliff*(.075+sun*.26)+vec3(.4,.26,.6)*seam*sun*.21;
      c+=vec3(.49,.21,.27)*glow*(.11+n*.25);
      c+=vec3(1.88,.77,.244)*lip*(.34+.94*h+1.36*rush);
      c+=vec3(.46,.277,.858)*bank*(.64+.76*rush);
      float cloud=fbm(vec2(vRock.x*8.+t*.76,y*31.+.88*n+1.78*vRock.z));
      c+=vec3(.393,.263,.72)*smoothstep(.47,.79,cloud)*smoothstep(.17,.64,1.-y);
      float a=eroded*uPulse.w;
      gl_FragColor=vec4(c*a,min(.94,(.87+.12*sun+.31*bank)*a));
    }`,
});
function Pp() {
  (Ws.uniforms.uPulse.value.copy(this.userData.pulse), (Ws.uniformsNeedUpdate = !0));
}
function Ap(e, t) {
  for (let o = 0; o < 3; o++) e.keepMesh(cc(o, t), Ws);
}
function $p(e, t, o, c, s, a, i, n, r, p, f) {
  const l = new Te(cc(i, e.budget < 0.5), Ws),
    d = (l.userData.pulse = new xt());
  ((l.name = 'Hoa Son / Summit ' + (i + 1)), (l.onBeforeRender = Pp), (l.renderOrder = 8));
  const h = t == null ? void 0 : t.matrixWorld.elements,
    m = h ? Math.atan2(h[8], h[10]) : 0;
  ((l.rotation.y = m),
    l.position.set(o - xo(m) * 0.52, 0.018, c - Fr(m) * 0.52),
    (l.visible = !1),
    e.scene.add(l));
  let u = 0;
  e.add({
    update(v) {
      u += v;
      const g = 1 - jr(1 - zp(1, u / n), 3),
        y = Os(u, r, r + p);
      return (
        (l.visible = !0),
        l.scale.set(s * (0.9 + 0.39 * y), Ps(0.001, a * g * (1 - 0.67 * y)), s),
        d.set(u, y, lc(-5 * u), (0.48 + 0.52 * f) * Os(u, 0, 0.06) * (1 - y)),
        u < r + p
      );
    },
    dispose() {
      l.removeFromParent();
    },
  });
}
const { sin: Fp, min: jp, max: el, PI: qp } = Math,
  wt = 32,
  qr = 8,
  Lp = {
    transparent: !0,
    depthWrite: !1,
    side: Ie,
    forceSinglePass: !0,
    premultipliedAlpha: !0,
    vertexShader: `
    attribute vec4 pigment;
    varying vec4 vInk;
    varying vec2 vUv;
    void main(){
      vInk=pigment;vUv=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec2 vUv;
    varying vec4 vInk;
    ${me}
    void main(){
      float x=vUv.x,y=vUv.y;
      float n=vnoise(vec2(x*18.,y*7.));
      float g=vnoise(vec2(x*21.,y*49.));
      float tip=smoothstep(0.,.14,x)*(1.-smoothstep(.88,1.,x));
      float body=(1.-smoothstep(.03,1.,abs(y)))*(.08+.29*n+.46*g*g);
      float cord=exp(-abs(y+.08*sin(11.*x))*18.);
      float fringe=exp(-abs(y-.42-.15*sin(15.*x))*34.)*g;
      float k=tip*vInk.w;
      vec3 col=vInk.rgb*(body+cord*.84+fringe)+vec3(.61,.73,.85)*cord;
      gl_FragColor=vec4(col*k,body*k*.59);
    }`,
  };
function tl(e, t) {
  const o = new ye(),
    c = [],
    s = (wt + 1) * 2 * qr;
  for (const [i, n] of [
    ['position', 3],
    ['uv', 2],
    ['pigment', 4],
  ])
    o.setAttribute(i, new vt(new Float32Array(s * n), n).setUsage(Rt));
  for (let i = 0; i < qr; i++)
    for (let n = 0; n <= wt; n++) {
      const r = (i * (wt + 1) + n) * 2;
      (o.attributes.uv.setXY(r, n / wt, -1).setXY(r + 1, n / wt, 1),
        n < wt && c.push(r, r + 1, r + 2, r + 2, r + 1, r + 3));
    }
  o.setIndex(c);
  const a = new Te(o, t);
  return ((a.frustumCulled = !1), (a.renderOrder = 14), (a.name = 'cinder-qi/' + e), a);
}
function fc(e, t) {
  const o = new On([t], !1, 'catmullrom', 0.36),
    c = o.points;
  let s = !1;
  return (a) => (
    s ||
      (e.pos.distanceToSquared(c.at(-1)) > 1e-4 && c.push(e.pos.clone()),
      (s = e.live ? e.dashT <= 0 : a >= 0.29)),
    (i, n) => {
      c.length === 1 ? i.copy(t) : c.length === 2 ? i.lerpVectors(t, c[1], n) : o.getPoint(n, i);
    }
  );
}
function pc(e, t, o) {
  const c = new Me({ ...Lp, name: o }),
    s = [],
    a = Array.from({ length: wt + 1 }, () => new B()),
    i = new B(),
    n = new B(),
    r = new B(0, 12, -6);
  let p = 0;
  function f(h) {
    if (p >= el(3, Math.floor(14 * e.budget))) return;
    p++;
    const m = s.pop() || tl(t, c),
      { position: u, pigment: v } = m.geometry.attributes;
    let g = 0,
      y = 0;
    function b(w, k, z, x) {
      var M;
      if (!(z < 0.005 || y >= qr)) {
        for (let P = 0; P <= wt; P++) x(a[P], P / wt);
        for (let P = 0; P <= wt; P++) {
          const S = P / wt,
            $ = a[P],
            A = 2 * (y * (wt + 1) + P);
          (i.subVectors(a[jp(wt, P + 1)], a[el(0, P - 1)]),
            n
              .subVectors(((M = e.camera) == null ? void 0 : M.position) || r, $)
              .cross(i)
              .setLength(k * (0.22 + 0.78 * Fp(qp * S))),
            u.setXYZ(A, $.x - n.x, $.y - n.y, $.z - n.z),
            u.setXYZ(A + 1, $.x + n.x, $.y + n.y, $.z + n.z),
            v.setXYZW(A, ...w, z).setXYZW(A + 1, ...w, z));
        }
        y++;
      }
    }
    ((m.visible = !1),
      e.scene.add(m),
      e.add({
        update(w) {
          return (
            (g += w),
            (y = 0),
            h(b, g, w) === !1
              ? !1
              : ((m.visible = y > 0),
                m.geometry.setDrawRange(0, y * wt * 6),
                y && (u.needsUpdate = v.needsUpdate = !0),
                !0)
          );
        },
        dispose() {
          (m.removeFromParent(), p--, s.push(m));
        },
      }));
  }
  let l = !1;
  function d() {
    if (l) return;
    const h = tl(t, c);
    (s.push(h), e.keepMesh(h.geometry, c), (l = !0));
  }
  return { draw: f, warmWind: d };
}
const uc = 124;
function Tp() {
  const e = [],
    t = [],
    o = [],
    c = (a) => a - Math.floor(a);
  for (let a = -1; a < uc; a++) {
    const i = e.length / 3,
      n = a + 1;
    for (const [r, p] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      (e.push(r, p, 0), t.push(a, c(n * 0.61803399), c(n * 0.75487767), c(n * 0.41421356)));
    o.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const s = new ye();
  return (s.setAttribute('position', new re(e, 3)), s.setAttribute('seed', new re(t, 4)), s.setIndex(o), s);
}
const Rp = `
  attribute vec4 seed;
  uniform vec4 envelope; // age (seconds), duration, radius, strength
  uniform vec4 form; // school, aperture, number of petals, floor opacity
  uniform vec3 gust; // initial height, rise, draw in
  varying vec2 coord;
  varying vec3 ink;
  varying float glint;
  const float tau=6.2831853;
  void main(){
    coord=position.xy;
    float t=envelope.x/envelope.y;
    if(seed.x<0.){
      glint=-1.;
      vec3 ground=vec3(coord.x,.0,coord.y)*envelope.z;
      ground.y=.078;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(ground,1.);
      ink=vec3(0.);
      return;
    }
    float q=form.x;
    float start=.31*seed.z;
    float u=clamp((t-start)/(.47+.22*seed.w),0.,1.);
    if(seed.x>=form.z||u<=0.||u>=1.){
      gl_Position=vec4(2.,2.,2.,1.);glint=0.;ink=vec3(0.);return;
    }
    float speed=1.-pow(1.-u,2.8);
    float path=mix(speed,1.-u*u,gust.z);
    float angle=(2.*seed.y-1.)*form.y;
    float drift=sin(7.*u+seed.w*tau)*(.04+.19*q)*u;
    angle+=drift+u*(.18+.82*q)*min(1.,form.y*.47);
    float r=envelope.z*(.09+(.37+.64*seed.z)*path);
    float y=gust.x*(1.-u)+.06+gust.y*(.29+.71*seed.w)*u*(3.82-3.6*u);
    vec3 center=vec3(sin(angle)*r,y,cos(angle)*r);
    vec4 p=modelViewMatrix*vec4(center,1.);
    // Project a tangent, then turn each flake around it. End-on flecks
    // narrow to a line instead of flipping the whole swarm to the eye.
    vec3 axis=mat3(modelViewMatrix)*vec3(sin(angle),.44-.94*u,cos(angle));
    float spin=atan(axis.y,axis.x)+q*(u*4.8+2.*seed.w)+.42*drift;
    float roll=.27+.73*abs(sin(seed.z*42.+u*7.3));
    vec2 size=mix(vec2(.205,.058),vec2(.152,.106),q);
    size*=vec2(1.-.28*u,roll)*(.51+.92*seed.w)*min(1.28,.72+envelope.z*.11);
    vec2 tangent=vec2(cos(spin),sin(spin));
    p.xy+=mat2(tangent,vec2(-tangent.y,tangent.x))*(coord*size);
    gl_Position=projectionMatrix*p;
    vec3 cool=mix(vec3(.25,.78,1.63),vec3(.96,.36,1.54),q);
    ink=mix(cool,vec3(1.73,.8,.21),step(.7,seed.w));
    glint=smoothstep(0.,.08,u)*(1.-smoothstep(.42,1.,u))*envelope.w*(.46+.71*roll);
  }
`,
  Vp = `
  uniform vec4 envelope,form;
  varying vec2 coord;
  varying vec3 ink;
  varying float glint;
  float thread(float d,float width,float pixel){
    return 1.-smoothstep(width*.35,width+pixel*.86,abs(d));
  }
  void main(){
    float q=form.x;
    if(glint>=0.){
      float x=coord.x,y=coord.y+.17*q*(x*x-.7);
      float edge=abs(y)-mix(.24*(1.-abs(x)),.47*sqrt(max(0.,.56-x*x))*(1.+x*.64),q);
      float flake=(1.-smoothstep(-.04,.11,edge))*(1.-smoothstep(.65,1.,abs(x)));
      float vein=exp(-13.*abs(y)-4.*x*x);
      float blur=exp(-5.*x*x-5.*y*y);
      gl_FragColor=vec4(glint*(ink*(.62*flake+.36*blur)+vec3(.87,.85,.74)*vein),.44*flake*glint);
      return;
    }
    // A plum blossom for Qi and nine angular mountain ridges for Sword.
    // Leave the hub open so the pose and the contact shadow read through.
    float r=length(coord);
    float px=max(.001,fwidth(r));
    if(r>1.||form.w<=0.)discard;
    float time=envelope.x/envelope.y;
    float open=smoothstep(0.,.33,time);
    float a=atan(coord.x,coord.y);
    float n=mix(9.,5.,q),turn=a+envelope.x*mix(.15,-.28,q);
    float petal=abs(fract(turn*n/6.2831853+.5)-.5)*2.;
    float peak=1.-petal;
    float lobe=mix(peak,sqrt(max(0.,1.-petal*petal)),q);
    float crest=.33+(.31+.13*open)*lobe;
    float gate=1.-smoothstep(.095+.88*open,.21+.91*open,r);
    float lace=thread(r-crest,.008,px)+.54*thread(r-crest+.043,.004,px);
    float inner=.74*thread(r-.67*crest,.008,px);
    float shell=thread(r-.807,.005,px)+.43*thread(r-.848,.004,px);
    float arc=.18+.82*smoothstep(-.38,.19,cos(3.*a+3.*envelope.x));
    float ripple=thread(r-.18-.77*open,.018,px)*(1.-open);
    float diamonds=thread(abs(r-.835)+petal*.16-.044,.007,px);
    float plume=exp(-6.*abs(r-crest))*smoothstep(.12,.57,r);
    float filaments=pow(max(0.,cos(8.*n*turn)),12.)*smoothstep(.56,.76,r)*(1.-smoothstep(.78,.82,r));
    vec3 silver=mix(vec3(.178,.557,1.09),vec3(.69,.25,1.06),q);
    vec3 gold=vec3(1.29,.785,.34);
    vec3 col=silver*(.79*lace+.48*inner+.31*plume+.23*filaments+.82*ripple);
    col+=gold*(.48*shell*arc+.9*diamonds+.31*inner);
    float alpha=envelope.w*form.w*gate*(1.-smoothstep(.37,1.,time));
    gl_FragColor=vec4(col*alpha,alpha*plume*.42);
  }
`,
  Cp = Math.PI;
function Ip(e) {
  let t,
    o = 0;
  const c = [];
  function s() {
    const r = new Me({
        name: 'Hoa Son / Mountain and plum',
        vertexShader: Rp,
        fragmentShader: Vp,
        transparent: !0,
        premultipliedAlpha: !0,
        depthWrite: !1,
        side: Ie,
        forceSinglePass: !0,
        uniforms: {
          envelope: { value: new xt(0, 1, 1, 0) },
          form: { value: new xt() },
          gust: { value: new B() },
        },
      }),
      p = new Te(t, r);
    return ((p.frustumCulled = !1), (p.renderOrder = 13), (p.name = 'Hoa Son / Mountain and plum'), p);
  }
  function a() {
    if (t) return;
    t = Tp();
    const r = s();
    (c.push(r), e.keepMesh(t, r.material));
  }
  function i(
    r,
    p,
    f,
    {
      radius: l,
      life: d,
      heading: h = 0,
      spread: m = Cp,
      density: u = 64,
      seal: v = 0,
      height: g = 0.12,
      rise: y = 1.3,
      inward: b = !1,
      power: w = 1,
    },
  ) {
    if (e.budget < 0.5 || o >= Math.ceil(e.budget * 10)) return;
    a();
    const k = c.pop() || s(),
      { envelope: z, form: x, gust: M } = k.material.uniforms;
    (z.value.set(0, d, l, w),
      x.value.set(f ? 1 : 0, m, Math.min(uc, Math.round(u * e.budget)), v),
      M.value.set(g, y, b ? 1 : 0),
      k.position.set(r, 0, p),
      (k.rotation.y = h),
      (k.visible = !1),
      e.scene.add(k),
      o++,
      e.add({
        update(P) {
          return ((z.value.x += P), (k.visible = !0), z.value.x < d);
        },
        dispose() {
          (k.removeFromParent(), c.push(k), o--);
        },
      }));
  }
  function n(r, p, f, l, d, h = 0) {
    var y, b;
    const m = p.sect.id === 'hoasonKhi',
      u = p.live ? 1 : 0.52,
      v = r === 'line' || r === 'fan' ? 0.78 : 0;
    (b = (y = p.model) == null ? void 0 : y.castLight) == null ||
      b.call(
        y,
        f + Math.sin(h) * v,
        r === 'step' ? 0.24 : 1.07,
        l + Math.cos(h) * v,
        u * (r === 'finale' ? 1.24 : r === 'touch' ? 0.56 : 0.84),
      );
    const g = (w) => i(f, l, m, { radius: d, heading: h, power: u, ...w });
    switch (r) {
      case 'touch':
        g({ life: 0.5, spread: 1.53, height: 0.88, rise: 0.76, density: 24 });
        break;
      case 'step':
        g({ life: 0.65, inward: !0, rise: 0.91, density: 36 });
        break;
      case 'line':
        g({ life: 0.6, spread: 0.27, height: 1.01, rise: 0.68, density: 38 });
        break;
      case 'pin':
        g({ life: 0.91, rise: 1.46, density: 63, seal: 0.83 });
        break;
      case 'fan':
        g({ life: 0.72, rise: 1.15, spread: 0.96, density: 74, height: 0.52 });
        break;
      case 'palm':
        g({ life: 0.91, height: 0.71, rise: 1.65, spread: 0.85, density: 95 });
        break;
      case 'breath':
        g({ life: 0.68, rise: 1.37, seal: 0.79, density: 63 });
        break;
      case 'peak':
        g({ life: 0.86, rise: d * 1.1, density: 39 });
        break;
      case 'cage':
        g({ life: 1.75, rise: 1.96, density: 86, seal: 0.92 });
        break;
      case 'summon':
        g({ life: 1.41, rise: 1.72, density: 81, seal: 0.84, inward: !0 });
        break;
      case 'finale':
        g({ life: 1.76, rise: 2.81, density: 124, seal: 1.02 });
        break;
    }
  }
  return { warm: a, accent: n };
}
const { sin: pt, cos: ho, min: As, PI: oa } = Math,
  ol = oa * 2,
  { smoothstep: Tt } = ie,
  gn = [0.47, 1.14, 1.87],
  Yo = [1.93, 0.92, 0.29],
  al = [0.83, 0.39, 1.66];
function Up(e, t) {
  const o = Array.from({ length: 14 }, () => new B()),
    c = new Float32Array(o.length),
    s = new On([], !1, 'catmullrom', 0.42);
  let a = 0;
  return (i, n) => {
    var f, l, d;
    if (!((f = e.model) != null && f.getAnchor)) return;
    const r = o.pop(),
      p = t ? ((d = (l = e.model).hasAnchor) != null && d.call(l, 'seal') ? 'seal' : 'handR') : 'weaponTip';
    for (
      e.model.getAnchor(p, r), o.unshift(r), c.copyWithin(1, 0), c[0] = n, a = As(a + 1, o.length);
      a > 1 && n - c[a - 1] > 0.16;
    )
      a--;
    if (!(a < 2)) {
      s.points.length = a;
      for (let h = 0; h < a; h++) s.points[h] = o[h];
      i(t ? Yo : gn, t ? 0.085 : 0.134, (e.live ? 0.64 : 0.34) * (1 - Tt(n, 0.17, 0.316)), (h, m) => {
        a === 2 ? h.lerpVectors(o[0], o[1], m) : s.getPoint(m, h);
      });
    }
  };
}
function _p(e) {
  const { draw: t, warmWind: o } = pc(e, 'huashan', 'Hoa Son / Wind'),
    c = Ip(e);
  return {
    warmWind() {
      (o(), c.warm());
    },
    accent: c.accent,
    cage(s, a, i, n, r) {
      e.budget < 0.5 ||
        t((p, f) => {
          if (f > n + 2.45) return !1;
          const l = Tt(f, 0.08, n + 0.12) * (1 - Tt(f, n + 1.94, n + 2.45));
          for (let d = 0; d < 3; d++)
            p(d === 0 ? Yo : gn, 0.144, (d === 0 ? 0.68 : 0.49) * l, (h, m) => {
              const u = r + (ol * d) / 3 + f * 2.36 + m * 3.57,
                v = i * (1.24 - 0.29 * m + 0.06 * pt(6 * m + f));
              h.set(s + ho(u) * v, 0.153 + m * (1.54 + 0.39 * pt(f * 5 + d)), a + pt(u) * v);
            });
        });
    },
    crown(s, a, i, n) {
      e.budget < 0.5 ||
        t((r, p) => {
          if (!s.on) return !1;
          const f = As(9, s.n);
          if (f)
            for (let l = 0; l < 3; l++)
              r(l === 0 ? Yo : gn, 0.21, 0.48 * As(1, f * 0.33), (d, h) => {
                const m = n() + (ol * (f - 1) * l) / 27 - h * As(3.33, f * 0.38),
                  u = i() + 0.24 + 0.29 * pt(m * 2 + p * 3);
                d.set(a.x + u * ho(m), a.y - 0.43 - l * 0.48 + 0.32 * pt(2 * m + p * 2), a.z + u * pt(m));
              });
        });
    },
    release(s, a, i, n) {
      var y, b, w, k, z;
      const r = s.sect.id === 'hoasonKhi',
        p = a === 5,
        f = ((y = i == null ? void 0 : i.dir) == null ? void 0 : y.x) ?? pt(s.facing),
        l = ((b = i == null ? void 0 : i.dir) == null ? void 0 : b.z) ?? ho(s.facing),
        d = s.pos.clone(),
        h = p && n ? new B(f, 0, l) : null;
      if ((h && (w = s.model) != null && w.group && Np(e, s, h), e.budget < 0.5 && (a === 0 || (p && n))))
        return;
      const m = p && !n ? fc(s, d) : null;
      if (
        r &&
        a === 3 &&
        (s.live && s.maxMp ? s.mp / s.maxMp : (((k = s.kit) == null ? void 0 : k.qf) ?? 1)) < 0.2 &&
        !(((z = s.kit) == null ? void 0 : z.surgeEnd) > e.time)
      )
        return;
      const u = Up(s, r),
        v = r ? [0.39, 0.39, 1.62, 0.53, 0.96, 0.56] : [0.34, 0.39, 0.42, 0.57, 0.68, 0.56],
        g = s.live ? 1 : 0.47;
      t((x, M) => {
        const P = v[a];
        if (M > P || s.dead) return !1;
        M < 0.32 && e.budget >= 0.5 && u(x, M);
        const S = g * Tt(M, 0, 0.063) * (1 - Tt(M, P * 0.53, P)),
          $ = r ? al : gn;
        if (p) {
          const A = m ? m(M) : (F, j) => F.copy(d).addScaledVector(h, 4.85 * Tt(M, 0, 0.195) * j);
          if (
            m &&
            (!r || e.budget < 0.5) &&
            (x($, 0.154, S, (F, j) => {
              (A(F, j), (F.y += 0.95));
            }),
            e.budget < 0.5)
          )
            return;
          for (const F of [-1, 1])
            x(r && F === 1 ? Yo : $, 0.193, S, (j, q) => {
              A(j, q);
              const L = F * (0.21 + 0.49 * pt(q * oa)) * (1 - q * 0.84);
              ((j.x += l * L), (j.z -= f * L), (j.y += 0.31 + 0.74 * q + 0.24 * pt(5 * q + F)));
            });
        } else if (r && a === 2) {
          const A = M < 0.69 ? 0 : 0.69,
            F = A === 0 ? 0.69 : 1.58,
            j = Tt(M, A, F - 0.16),
            q = Tt(M, A, A + 0.136) * (1 - Tt(M, F - 0.17, F));
          for (let L = 0; L < 4; L++)
            x(L % 2 ? al : Yo, 0.16, g * 0.74 * q, (I, C) => {
              const U = L * oa * 0.5 + j * 3.4 + C * 2.8,
                N = 0.34 + (1 - C) * (0.4 + 3.33 * (1 - j));
              I.set(s.pos.x + ho(U) * N, 0.16 + 1.05 * C + 0.31 * pt(C * 6 + L), s.pos.z + pt(U) * N);
            });
        } else if (!r && a < 2) {
          const A = a === 0 ? 1.92 : 3.32;
          for (const F of [-1, 1])
            x(F === 1 || a === 0 ? gn : Yo, 0.074, S * 0.69, (j, q) => {
              const L = (q + 0.33 * Tt(M, 0, P)) * A,
                I = q * 3.44 + M * 8,
                C = F * (0.53 - 0.48 * q);
              j.set(d.x + f * L + l * C * ho(I), 1.24 + C * pt(I), d.z + l * L - f * C * ho(I));
            });
        } else {
          const A = a >= 3;
          for (const F of [-1, 1])
            x(F < 0 && r ? Yo : $, A ? 0.22 : 0.118, S * 0.64, (j, q) => {
              const L = (F === 1 ? 0 : oa) + M * (A ? 5 : 9) + q * (A ? 4.5 : 2.64),
                I = (0.4 + pt(oa * q) * 0.66) * (A ? 1.37 : 1);
              j.set(d.x + I * ho(L), 0.13 + q * (A ? 2.26 : 1.14) + 0.16 * ho(3 * L), d.z + I * pt(L));
            });
        }
      });
    },
  };
}
function Np(e, t, o) {
  let c = 0,
    s = !1;
  const a = t.model;
  e.add({
    update(i) {
      if (((c += i), t.model !== a)) return !1;
      const n = Tt(c, 0, 0.195),
        r = Tt(c, 0.47, 1.05);
      !s && c >= 0.47 && (a.play('spin', 0.58), (s = !0));
      const p = a.group.position;
      return (
        p.copy(t.pos).addScaledVector(o, 4.85 * (n - r)),
        (p.y += 0.21 * pt(oa * n) + 0.83 * pt(oa * r)),
        c < 1.05
      );
    },
    dispose() {
      a.group.position.copy(t.pos);
    },
  });
}
function Op(e, t, o) {
  var c;
  e.started ||
    ((t.rotY = t.facing),
    (c = t.model) != null && c.group && (t.model.group.rotation.y = t.rotY),
    t.sect.id === 'hoason' &&
      (o === 3 && (e.previewHold = Math.max(e.previewHold, 3.52)),
      o === 4 && (e.previewHold = Math.max(e.previewHold, 5.64))));
}
const Fi = new WeakMap();
function an(e, t, o, c = e.vertexShader) {
  if (Fi.has(e)) return Fi.get(e);
  const s = e.clone();
  return (
    (s.name = 'Hoa Son / ' + t),
    (s.uniforms = e.uniforms),
    (s.fragmentShader = o),
    (s.vertexShader = c),
    (s.forceSinglePass = !0),
    Fi.set(e, s),
    s
  );
}
function Wp(e) {
  return {
    warmQi(t) {
      (this.warmWind(), Ap(e, t));
    },
    aura: (t) => an(t, 'Breath', bp),
    currents: (t) => an(t, 'Currents', kp),
    force: (t) => an(t, 'Violet dawn', Mp),
    summit: (...t) => $p(e, ...t),
    steel(t, o) {
      const c = an(t, 'Flying steel', wp, yp);
      return ((c.side = Ie), { shape: gp(), metal: c, marks: an(o, 'Ember cuts', xp) });
    },
    ..._p(e),
  };
}
const dc = [0.022, 0.006, 0.003],
  Lr = [1.36, 0.16, 0.018],
  Pa = [2.67, 1.12, 0.18],
  Hp = [3.8, 2.58, 0.91];
function Dp({ line: e, h: t, full: o }) {
  const c = Dt(-t * 1.83);
  for (let s = -1; s <= 1; s++) {
    const a = (i, n) => {
      const r = Re * (0.39 + n * 0.72) + s * 0.11,
        p = 5.62 + s * 0.98 - 1.52 * n + 0.083 * te(n * 25 + s) + 0.05 * te(72 * n);
      i.set(p * fe(r) + 1.52, 0, p * te(r) - 0.28);
    };
    (e(32, 0.48, dc, 0.87, a, !0), e(32, 0.24, Lr, 0.27 + c * 1.3, a, !0));
    for (let i = 0; i < (o ? 7 : 4); i++) {
      const n = we(i * 3 + s + 11) * 0.75 + 0.12;
      e(
        8,
        0.087,
        Pa,
        0.16 + 0.82 * c,
        (r, p) => {
          (a(r, n),
            (r.x += p * (0.6 + 0.65 * s) + 0.11 * te(p * 19 + i) * p),
            (r.z += p * (0.82 * te(14 * n) - 0.7)));
        },
        !0,
      );
    }
  }
}
const Ep = {
    color: 16751928,
    draw(e) {
      const { line: t, full: o, local: c, t: s, h: a, u: i, mark: n } = e,
        r = 7.5;
      if (a < 0)
        for (let p = 0; p < (c ? 3 : 1); p++) {
          const f = (d, h) => {
              const m = (p * lt) / 3 + 2.8 * h + 3.9 * s,
                u = r * (0.97 - 0.89 * h) * (0.99 - 0.28 * i * i);
              d.set(fe(m) * u, (0.72 + 5 * i) * h * h * h, te(m) * u);
            },
            l = (0.26 + i * 0.74) * Oe(s, 0, 0.17);
          (t(40, 0.31, Lr, l, f),
            t(40, 0.135, Pa, l * 1.5, (d, h) => {
              (f(d, h), (d.y += 0.16));
            }));
          for (let d = 0; d < (o ? 16 : 7); d++) {
            const h = (d / (o ? 16 : 7) + s * 0.79) % 0.96;
            t(5, 0.085, Pa, l, (m, u) => {
              (f(m, h + u * 0.054), m.multiplyScalar(1 + 0.064 * te(Re * u)), (m.y += 0.36 * te(Re * u)));
            });
          }
        }
      else if ((n && Dp(e), a < 0.83)) {
        const p = Dt(-a * 6.7),
          f = 1 - Oe(a, 0.035, 0.79),
          l = o ? 12 : c ? 9 : 3;
        for (let d = 0; d < l; d++) {
          const h = Math.floor(d / 3),
            m = ((d % 3) * lt) / 3 + h * 0.155 + 0.27,
            u = we(d + 4),
            v = r * (0.6 + 0.4 * u),
            g = (y, b) => {
              const w = m - 0.64 * b + 0.68 * a * b + 0.028 * te(14 * b + d),
                k = v * (0.08 + 0.92 * b) * (0.96 + 0.043 * te(18 * b + d) - 0.16 * a);
              y.set(k * fe(w), (0.3 + u) * b * b * (1.11 + 3.8 * te(3.8 * a)) + b * 0.38, k * te(w));
            };
          if (
            (t(24, 0.37 + 0.28 * u, Lr, f * 0.74 + p * 0.84, g),
            t(24, 0.065 + 0.14 * u, Hp, p * 0.85 + f * 0.39, g),
            o)
          )
            for (let y = 1; y <= 5; y++)
              t(5, 0.12, Pa, (0.24 + p * 0.42) * f, (b, w) => {
                (g(b, (y + w * 0.68) / 6.3), (b.y += 0.38 * te(Re * w)));
              });
          d % 3 === 0 &&
            t(19, 0.22, Pa, f * 0.66 + p * 0.48, (y, b) => {
              const w = m + 2.4 * b + 2 * a,
                k = (0.98 + 1.3 * u) * te(Re * b);
              y.set(k * fe(w), b * (4 + 4 * u), k * te(w));
            });
        }
      }
      Ot(e, r, Pa, 1);
    },
  },
  ns = [0.16, 1.31, 0.68],
  nl = [1.22, 2.37, 1.28],
  ji = [1.63, 0.46, 0.061],
  Bp = {
    color: 12648322,
    draw(e) {
      const { line: t, full: o, local: c, t: s, h: a, u: i, mark: n } = e,
        r = c ? 12 : 5;
      if (a < 0) {
        const p = Oe(i, 0.69, 1),
          f = Oe(s, 0, 0.4) * (0.39 + 0.61 * i);
        for (let l = 0; l < r; l++) {
          const d = (lt * l) / r + 3.7 * s + 2.36 * p,
            h = 5.61 - (0.7 + 2.76 * p) * (0.55 + 0.45 * fe(6 * s + l)),
            m = (u, v) => {
              const g = d + 0.43 * v,
                y = h * (1 - 0.26 * v);
              u.set(fe(g) * y, v * v * (0.52 + 2.75 * p) + 0.63 * te(Re * v), te(g) * y);
            };
          (t(10, 0.29, ns, f * (0.65 + 0.6 * p), m),
            t(10, 0.066, nl, f * 0.82, m),
            l % 3 === 0 &&
              t(23, 0.13, ji, f * 0.87, (u, v) => {
                const g = d + 2.57 * v,
                  y = h * (1 - v);
                u.set(fe(g) * y, v * (0.92 + 3.43 * p), te(g) * y);
              }));
        }
      } else {
        const p = Dt(-6 * a),
          f = 1 - Oe(a, 0.05, 0.79);
        for (let l = 0; l < r; l++) {
          const d = (l * lt) / r + 0.16 * te(l * 2.4),
            h = we(l + 54),
            m = 3.39 + 2.56 * h;
          if (f > 0) {
            const v = (g, y) => {
              const b = 0.76 + y * (m - 0.76),
                w = d + 0.26 * y * y;
              g.set(b * fe(w), y * (1.14 + 4.6 * h + 1.84 * te(a * 3.9)) - 0.92 * y * y, b * te(w));
            };
            (t(13, 0.25, ns, f + 0.66 * p, v), t(13, 0.085, nl, f * 0.69 + 0.88 * p, v));
            for (let g = 0; g < (o ? 3 : 1); g++) {
              const y = g % 2 ? 1 : -1;
              t(7, 0.19, ji, f * 0.71 + p * 0.46, (b, w) => {
                (v(b, 0.46 + g * 0.142 + w * 0.22),
                  (b.x += y * te(d) * w),
                  (b.z -= y * fe(d) * w),
                  (b.y += 0.62 * te(w * Re)));
              });
            }
          }
          if (!n) continue;
          const u = (v, g) => {
            const y = d + 0.38 * g + 0.06 * te(g * 6),
              b = m * (0.28 + 0.63 * g);
            v.set(b * fe(y), 0, b * te(y));
          };
          (t(12, 0.27 + 0.26 * h, dc, 0.74, u, !0),
            t(12, 0.153, ns, 0.32 + 0.76 * p, u, !0),
            t(
              8,
              0.39 * h + 0.15,
              ji,
              0.21 + 0.75 * p,
              (v, g) => {
                const y = m * (0.07 + g * 0.41),
                  b = d + 0.38 * g + 0.097 * te(g * 7 + l);
                v.set(fe(b) * y, 0.01, te(b) * y);
              },
              !0,
            ));
        }
      }
      Ot(e, 6, ns, 1.34);
    },
  };
function sl(e) {
  const t = [],
    o = [],
    c = [],
    s = [];
  function a(n, r = [1, 0, 0], p = 0, f = !1) {
    const l = f ? (e ? 4 : 6) : e ? 8 : 12,
      d = (n.length - 1) * (e ? 2 : f ? 3 : 4),
      h = new On(n.map((y) => new B(...y))),
      m = new B(...r).normalize(),
      u = new B(),
      v = new B(),
      g = new B();
    for (let y = 0; y <= d; y++) {
      const b = y / d,
        w = b * (n.length - 1),
        k = Math.min(Math.floor(w), n.length - 2),
        z = ($) => ie.lerp(n[k][$], n[k + 1][$], w - k),
        x = z(3),
        M = z(4),
        P = z(5);
      (h.getPoint(b, v),
        h.getTangent(b, g),
        u.crossVectors(g, m),
        u.lengthSq() < 1e-6 && u.set(0, 0, 1).cross(g),
        u.normalize(),
        m.crossVectors(u, g).normalize());
      const S = t.length / 3;
      for (let $ = 0; $ < l; $++) {
        const A = (2 * Math.PI * $) / l,
          F = Math.cos(A) * x,
          j = Math.sin(A) * M;
        (t.push(v.x + m.x * F + u.x * j, v.y + m.y * F + u.y * j, v.z + m.z * F + u.z * j),
          c.push(P, p * b * b),
          o.push(Math.sin(A), b));
        const q = S + $,
          L = S + (($ + 1) % l);
        y && s.push(q - l, L - l, q, q, L - l, L);
      }
    }
  }
  function i() {
    const n = new ye();
    return (
      n.setAttribute('position', new re(t, 3)),
      n.setAttribute('uv', new re(o, 2)),
      n.setAttribute('ink', new re(c, 2)),
      n.setIndex(s),
      n.computeVertexNormals(),
      n
    );
  }
  return { stroke: a, bake: i };
}
const qi = new Map();
function Qp(e) {
  if (qi.has(e)) return qi.get(e);
  const t = sl(e),
    o = sl(e),
    c = t.stroke,
    s = o.stroke;
  (c([
    [0, 0.14, -1.53, 0.02, 0.02, 0.16],
    [0, 0.16, -0.84, 0.93, 0.92, 0.45],
    [0, 0.17, 0.03, 1.19, 0.98, 0.51],
    [0, 0.16, 0.77, 0.98, 0.68, 0.3],
    [0, 0.03, 1.46, 0.69, 0.48, 0.45],
    [0, -0.01, 2.21, 0.65, 0.36, 0.52],
    [0, 0.08, 2.7, 0.8, 0.42, 0.64],
    [0, 0.1, 3.03, 0.58, 0.34, 0.18],
    [0, 0.14, 3.16, 0.01, 0.02, 0.27],
  ]),
    c([
      [0, 0.72, -0.83, 0.11, 0.16, 0.27],
      [0, 1.12, -0.22, 0.33, 0.22, 0.83],
      [0, 0.96, 0.48, 0.28, 0.16, 0.66],
      [0, 0.5, 1.54, 0.19, 0.13, 0.88],
      [0, 0.37, 2.16, 0.01, 0.02, 0.95],
    ]),
    s([
      [0, -0.04, -0.57, 0.03, 0.02, 0.19],
      [0, -0.06, 0.08, 0.88, 0.35, 0.35],
      [0, -0.19, 0.91, 0.49, 0.21, 0.77],
      [0, -0.2, 1.79, 0.55, 0.2, 0.6],
      [0, -0.12, 2.31, 0.6, 0.21, 0.62],
      [0, -0.03, 2.54, 0.02, 0.01, 0.89],
    ]),
    s([
      [0, 0.03, 0.11, 0.03, 0.02, 0.22],
      [0, 0.04, 0.95, 0.46, 0.1, 1.12],
      [0, -0.02, 1.92, 0.34, 0.06, 1.52],
      [0, 0, 2.29, 0.02, 0.01, 0.63],
    ]));
  for (const n of [-1, 1]) {
    const r = (f) => f.map(([l, ...d]) => [n * l, ...d]),
      p = (f, l = [0, 1, 0], d = 0, h = !1) => c(r(f), l, d, h);
    (p([
      [0.55, 0.36, 1.63, 0.01, 0.01, 0.21],
      [0.92, 0.45, 0.96, 0.35, 0.22, 0.09],
      [1.11, 0.6, 0.47, 0.28, 0.16, 0.1],
      [1.21, 0.8, -0.28, 0.01, 0.01, 0.41],
    ]),
      p([
        [0.73, 0.38, 1.37, 0.01, 0.01, 1.7],
        [1.04, 0.43, 1.01, 0.12, 0.14, 2.45],
        [1.22, 0.54, 0.7, 0.105, 0.08, 2],
        [1.39, 0.73, 0.06, 0.004, 0.006, 1.16],
      ]),
      p([
        [0.31, 0.58, 1.59, 0.015, 0.01, 0.88],
        [0.6, 0.68, 1.25, 0.18, 0.23, 0.55],
        [1, 0.86, 0.8, 0.21, 0.36, 0.84],
        [1.28, 1.11, 0.21, 0.16, 0.31, 0.7],
        [1.33, 1.04, -0.51, 0.12, 0.19, 0.89],
        [1.54, 1.31, -1.41, 0.01, 0.01, 1.34],
      ]),
      p([
        [0.61, 0.11, 1.62, 0.03, 0.03, 0.65],
        [0.98, 0.07, 1, 0.24, 0.19, 0.53],
        [1.23, 0.06, 0.42, 0.42, 0.26, 0.24],
        [1.33, 0.27, -0.3, 0.27, 0.21, 0.6],
        [1.76, 0.72, -1.68, 0.004, 0.004, 1.07],
      ]),
      p([
        [0.6, -0.18, 2.74, 0.02, 0.01, 0.83],
        [0.71, -0.18, 2.06, 0.098, 0.08, 0.73],
        [0.72, -0.16, 1.21, 0.12, 0.09, 0.84],
        [1.16, -0.23, 0.62, 0.15, 0.07, 0.69],
        [1.65, 0.01, -0.83, 0.01, 0.01, 0.96],
      ]),
      p([
        [0.32, 0.3, 3.08, 0.006, 0.02, 0.32],
        [0.45, 0.43, 2.84, 0.16, 0.18, 0.19],
        [0.58, 0.42, 2.67, 0.15, 0.1, 0.48],
        [0.71, 0.27, 2.34, 0.01, 0.01, 0.68],
      ]),
      p(
        [
          [0.57, 0.65, 0.12, 0.32, 0.3, 0.31],
          [0.65, 1.24, -0.36, 0.23, 0.23, 0.6],
          [0.87, 1.69, -1.14, 0.19, 0.17, 0.49],
          [1.21, 1.97, -1.78, 0.154, 0.158, 0.6],
          [1.37, 2.41, -2.77, 0.12, 0.114, 0.97],
          [1.18, 2.58, -3.43, 0.082, 0.081, 1.18],
          [1.4, 2.92, -4.17, 0.005, 0.005, 1.6],
        ],
        [1, 0, 0],
      ),
      p(
        [
          [0.8, 1.58, -0.94, 0.16, 0.15, 0.53],
          [0.88, 2.12, -1.08, 0.123, 0.12, 0.76],
          [0.75, 2.5, -1.32, 0.087, 0.091, 1.24],
          [0.78, 2.95, -1.98, 0.005, 0.005, 1.47],
        ],
        [1, 0, 0],
      ),
      p([
        [1.19, 2.02, -1.95, 0.135, 0.145, 0.65],
        [1.74, 2.21, -2.33, 0.112, 0.121, 0.77],
        [2.04, 2.12, -3.14, 0.069, 0.07, 1.23],
        [2.46, 2.38, -3.68, 0.004, 0.005, 1.44],
      ]),
      p(
        [
          [0.52, 0.06, 2.82, 0.099, 0.093, 0.46],
          [1.12, 0.19, 2.78, 0.078, 0.076, 0.96],
          [1.92, 0.36, 2.21, 0.06, 0.06, 1.29],
          [2.66, -0.37, 0.87, 0.05, 0.049, 1.12],
          [2.73, -0.69, -0.65, 0.042, 0.039, 1.22],
          [2.3, -0.43, -2.83, 0.03, 0.027, 1.53],
          [2.88, 0.38, -4.62, 0.021, 0.02, 1.33],
          [2.55, 0.79, -5.48, 0.004, 0.005, 1.54],
        ],
        [0, 1, 0],
        0.56,
        !0,
      ),
      e ||
        p(
          [
            [1.12, -0.19, 0.51, 0.09, 0.08, 0.39],
            [1.92, -0.72, 0.03, 0.047, 0.052, 0.84],
            [2.44, -1.35, -1.04, 0.032, 0.035, 1.08],
            [2.63, -1.13, -2.65, 0.005, 0.005, 1.28],
          ],
          [0, 1, 0],
          0.4,
          !0,
        ));
    for (let f = 0; f < (e ? 2 : 5); f++) {
      const l = 2.62 - f * 0.31,
        d = f === 0 ? 0.111 : 0.07,
        h = f === 0 ? 0.59 : 0.26;
      (p(
        [
          [0.49, -0.14, l, d, d, 0.9],
          [0.5, -0.29 - h * 0.4, l + 0.03, d * 0.72, d * 0.7, 1.4],
          [0.46, -0.25 - h, l - 0.13, 0.003, 0.004, 1.68],
        ],
        [1, 0, 0],
        0,
        !0,
      ),
        s(
          r([
            [0.43, -0.07, l - 0.48, d, d, 0.87],
            [0.46, 0.06 + h * 0.21, l - 0.46, d * 0.6, d * 0.63, 1.36],
            [0.4, 0.1 + h * 0.58, l - 0.52, 0.004, 0.004, 1.52],
          ]),
          [1, 0, 0],
          0,
          !0,
        ));
    }
  }
  const a = e ? 14 : 35;
  for (let n = 0; n < a; n++) {
    const r = n * 2.39996,
      p = Math.cos(r),
      f = Math.sin(r),
      l = Math.sin(n * 13.94),
      d = 0.09 - 0.64 * (n % 2),
      h = 0.16 + 0.045 * l,
      m = (u, v, g, y, b, w = 0) => [p * u - f * w, 0.1 + f * u + p * w, d - v, g, y, b];
    c(
      [
        m(0.82, 0, 0.19, 0.21, 0.23),
        m(1.35, 0.39, 0.28, h, 0.53),
        m(1.64 + 0.24 * l, 1.25, 0.261, h * 0.8, 0.36, 0.22),
        m(1.48 + 0.27 * l, 2.45, 0.176, 0.08, 0.76, 0.37),
        m(1.8 + 0.42 * l, 3.48 + 0.42 * l, 0.075, 0.059, 0.97, -0.12),
        m(1.53 + 0.55 * l, 4.4 + 0.95 * l, 0.004, 0.004, 1.35, -0.48),
      ],
      [-f, p, 0],
      0.47,
      !0,
    );
  }
  for (let n = -2; n <= 2; n++)
    s(
      [
        [0.18 * n, -0.22, 1.91, 0.13, 0.16, 0.36],
        [0.24 * n, -0.59, 1.48, 0.14, 0.15, 0.74],
        [0.21 * n, -1.09 + 0.09 * Math.abs(n), 0.91, 0.08, 0.1, 0.98],
        [0.4 * n, -1.21, -0.46 + 0.2 * Math.abs(n), 0.003, 0.004, 1.14],
      ],
      [1, 0, 0],
      0.23,
      !0,
    );
  const i = { head: t.bake(), jaw: o.bake() };
  return (qi.set(e, i), i);
}
let Io;
function hc() {
  if (Io) return Io;
  const e = 54,
    t = 68,
    o = 26,
    c = 1 / 54,
    s = e * t,
    a = new Float32Array(s * o).fill(1),
    i = [-0.47, -0.62, -0.22];
  function n(m, u, v, g = 1) {
    const [y, b, w, k] = m,
      z = u[0] - y,
      x = u[1] - b,
      M = u[2] - w,
      P = u[3] - k,
      S = 1 / (z * z + x * x + M * M),
      $ = Math.max(k, u[3]) + v + c,
      A = i.map((j, q) => Math.max(0, Math.floor((Math.min(m[q], u[q]) - $ - j) / c))),
      F = i.map((j, q) => Math.ceil((Math.max(m[q], u[q]) + $ - j) / c));
    for (let j = A[2]; j <= Math.min(o - 1, F[2]); j++)
      for (let q = A[1]; q <= Math.min(t - 1, F[1]); q++)
        for (let L = A[0]; L <= Math.min(e - 1, F[0]); L++) {
          const I = j * s + q * e + L,
            C = i[0] + L * c - y,
            U = i[1] + q * c - b,
            N = i[2] + j * c - w,
            R = ie.clamp((C * z + U * x + N * M) * S, 0, 1),
            V = (Math.sqrt((C - z * R) ** 2 + (U - x * R) ** 2 + ((N - M * R) * g) ** 2) - k - P * R) / g,
            O = Math.max(0, v - Math.abs(a[I] - V));
          a[I] = Math.min(a[I], V) - (O * O) / (4 * v);
        }
  }
  (n([-0.01, -0.411, -0.032, 0.139], [0, -0.174, -0.008, 0.239], 0.057, 2.49),
    n([-0.156, -0.089, 0, 0.087], [0.151, -0.048, 0, 0.104], 0.071, 1.44),
    n([0.059, -0.343, 0.016, 0.093], [0.221, -0.183, 0.038, 0.081], 0.057),
    n([0.201, -0.212, 0.027, 0.085], [0.335, -0.064, 0.091, 0.064], 0.041),
    n([0.335, -0.064, 0.091, 0.064], [0.376, 0.071, 0.079, 0.049], 0.018));
  for (const [m, u, v, g] of [
    [-0.184, 0.326, -0.119, 0.047],
    [-0.064, 0.441, -0.059, 0.054],
    [0.062, 0.495, 0.023, 0.058],
    [0.185, 0.44, 0.084, 0.054],
  ]) {
    const y = [m, -0.042, -0.004, 1.19 * g],
      b = [m + v * 0.43, u * 0.46, -0.03, g],
      w = [m + v * 0.86, u * 0.81, -0.022, g * 0.83];
    (n(y, b, 0.026), n(b, w, 0.014), n(w, [m + v, u, 0.006, 0.774 * g], 0.009));
  }
  const r = [],
    p = [],
    f = new Int32Array(a.length),
    l = [1, e, s],
    d = [];
  for (let m = 0; m < 3; m++)
    for (let u = 0; u < 8; u++)
      if (!(u & (1 << m))) {
        const v = u & 1,
          g = (u >> 1) & 1,
          y = u >> 2;
        d.push([v + e * g + s * y, v, g, y, m]);
      }
  const h = [0, 0, 0];
  for (let m = 0; m < o - 1; m++)
    for (let u = 0; u < t - 1; u++)
      for (let v = 0; v < e - 1; v++) {
        const g = v + u * e + m * s;
        if (Math.abs(a[g]) > c * 2.1) continue;
        let y = 0;
        h.fill(0);
        for (const [w, k, z, x, M] of d) {
          const P = a[g + w],
            S = a[g + w + l[M]];
          P < 0 != S < 0 && ((h[0] += k), (h[1] += z), (h[2] += x), (h[M] += P / (P - S)), y++);
        }
        if (!y) continue;
        const b = (f[g] = r.length / 3);
        r.push(i[0] + c * (v + h[0] / y), i[1] + c * (u + h[1] / y), i[2] + c * (m + h[2] / y));
        for (let w = 0; w < 3; w++) {
          if (a[g] < 0 == a[g + l[w]] < 0) continue;
          const k = l[(w + 1) % 3],
            z = l[(w + 2) % 3],
            x = f[g - k],
            M = f[g - k - z],
            P = f[g - z];
          a[g] < 0 ? p.push(b, x, M, b, M, P) : p.push(b, P, M, b, M, x);
        }
      }
  return (
    (Io = new ye()),
    Io.setAttribute('position', new re(r, 3)),
    Io.setIndex(p),
    Io.computeVertexNormals(),
    Io
  );
}
const Yp = 'A',
  $s = { transparent: !0, depthWrite: !1, premultipliedAlpha: !0 },
  Xp = `
  attribute vec2 ink;
  uniform float uTime;
  varying vec2 vInk, vUv;
  varying vec3 vN, vEye, vLocal;
  varying float vHeight,vSide;
  void main(){
    vInk=ink; vUv=uv; vLocal=position;
    vec3 p=position;
    p.xy+=ink.y*vec2(sin(p.z*1.7+uTime*9.+p.y),cos(p.z*2.+uTime*11.+p.x));
    vec4 world=modelMatrix*vec4(p,1.);
    vHeight=world.y;
    vec4 view=viewMatrix*world;
    vN=normalMatrix*normal; vEye=-view.xyz;
    vSide=dot(normalize(modelViewMatrix[0].xyz),normalize(vEye));
    gl_Position=projectionMatrix*view;
  }`,
  Dn = `
  const int style=${{ A: 0, B: 1, C: 2 }[Yp]};
  uniform float uTime, uClipY, uDissolve, uBlue, uShow, uLustre;
  varying vec2 vUv;
  ${me}
  vec3 shade(){return mix(vec3(.097,.038,.023),vec3(.019,.063,.112),uBlue);}
  vec3 dye(){return mix(vec3(1.08,.368,.032),vec3(.027,.38,.82),uBlue);}
  vec3 gold(){return mix(vec3(2.15,1.18,.125),vec3(.16,1.43,2.53),uBlue);}
  vec3 pearl(){return mix(vec3(2.28,1.72,.93),vec3(1.01,1.85,2.13),uBlue);}
  float thread(float d,float w){
    float aa=max(.0001,.55*fwidth(d));
    return (1.-smoothstep(.0,w+aa,abs(d)))*min(1.,w/aa+.2);
  }
  void glaze(vec3 tint,float coverage,vec3 gleam,float fade){
    fade*=uShow;
    // Jade enamel in the recesses, warm gilt on the raised edges. As
    // the gold fills in, the early green underglaze disappears. Normal
    // casts outside the RPG have uLustre = 1 and keep their own palette.
    float jade=max(0.,1.-uLustre);
    float recess=1.-smoothstep(.04,.72,max(tint.r,tint.b));
    tint=mix(tint,vec3(.019,.245,.219)+.26*tint,jade*recess);
    gleam*=uLustre+.64*jade;
    gl_FragColor=vec4((tint*coverage+gleam)*fade,coverage*fade);
  }
  // Let the tinted interior disperse in wisps along the local grain.
  float fadeOut(float smoke){
    return 1.-smoothstep(.37*smoke,.48+.52*smoke,uDissolve);
  }
`,
  Kp = `
  ${Dn}
  varying vec2 vInk;
  varying vec3 vN, vEye, vLocal;
  varying float vHeight,vSide;
  uniform float uPalm;
  void main(){
    if(vHeight<uClipY)discard;
    vec3 N=normalize(vN),V=normalize(vEye);
    float ndv=clamp(dot(N,V),0.,1.);
    float rim=pow(1.-ndv,2.65);
    float key=dot(N,vec3(-.41,.78,.46))*.5+.5;
    float spec=pow(max(0.,dot(N,normalize(vec3(-.43,.51,.73)))),31.);
    if(uPalm>.5){
      // A coiled palm print. Pick out the fingers before the heel disperses.
      vec2 p=vLocal.xy+vec2(0.,.184);
      float r=length(p),a=atan(p.y,p.x);
      float n=fbm(p*vec2(12.,5.)+vec2(vLocal.z*3.,-uTime*3.));
      float veins=vnoise(vec2(43.*p.x+2.*n,5.*p.y-uTime*6.));
      float flow=thread(veins-.55,.063)*smoothstep(.24,.68,n);
      float spiral=thread(sin(31.*r-1.5*a+uTime*6.),.18)*(1.-smoothstep(.069,.238,r));
      float heart=exp(-r*14.);
      float tips=smoothstep(.24,.75,p.y);
      vec3 tint=mix(shade(),dye(),.1+.29*key+.38*n);
      float alpha=.92+.08*n;
      vec3 lit=gold()*(.18*n+.41*flow+.26*heart)+pearl()*(.78*rim+1.52*spiral+.36*heart+.21*spec+.27*tips);
      glaze(tint,alpha,lit,fadeOut(n)*smoothstep(-.39,-.227,p.y+.042*n));
      return;
    }
    vec2 q=vec2(vLocal.x+vLocal.z*.36,vLocal.y-vLocal.z*.45);
    float mist=fbm(2.51*q+vec2(-.37,.42)*uTime);
    float grain=vnoise(vec2(vUv.x*11.+mist*3.,vUv.y*4.-uTime*1.9));
    float vein=thread(grain-.53,.038);
    float ink=vInk.x+.13*(grain-.5)+.18*(key-.5);
    float socket=smoothstep(.12,.52,ink);
    // In profile the far eye must not shine through the bridge of the nose.
    float nearSide=smoothstep(-.45,.02,sign(vLocal.x)*vSide);
    float eye=smoothstep(1.73,2.21,ink)*nearSide;
    float tip=smoothstep(.73,1.42,ink);
    // Opaque bridge and muzzle. Wisps of mane can still cross one another.
    float silk=smoothstep(.001,.075,vInk.y);
    float face=smoothstep(.26,1.2,ink)*(.19+.88*key);
    vec3 tint=mix(shade(),dye(),face);
    vec3 lit=gold()*socket*(.125*grain+.13*vein+.46*tip);
    if(style==1){
      tint=shade()*.36;
      lit=gold()*socket*(.51*vein+1.04*smoothstep(.87,1.12,ink));
    }
    if(style==2){
      tint=mix(shade(),dye(),.64*face);
      lit=gold()*socket*(.18+.35*mist)+pearl()*tip*.81;
    }
    // Dark sockets and nostrils still cut through the rim at a grazing angle.
    lit+=pearl()*((.41*rim+.47*spec)*socket+.22*tip+3.6*eye);
    glaze(tint,1.,lit,(1.-.51*silk)*fadeOut(mist));
  }`,
  Gp = `
  ${Dn}
  varying vec3 vN,vV,vOP;
  varying float vWy;
  void main(){
    if(vWy<uClipY)discard;
    float rim=pow(1.-clamp(abs(dot(normalize(vN),normalize(vV))),0.,1.),2.7);
    float n=vnoise(vOP.xy*3.+vOP.z*2.);
    float tip=smoothstep(1.53,2.,-vOP.y);
    glaze(mix(shade(),dye(),.46+.37*n),.92,pearl()*(.4*rim+.06+.44*tip),fadeOut(n));
  }`,
  Zp = `
  ${Dn}
  uniform float uAlong;
  varying vec3 vN,vV,vL;
  varying float vWy;
  // Neighbouring courses of scales overlap like roof tiles. Measure both
  // rows so that the lit edge always belongs to the scale above the seam.
  vec2 plate(vec2 q){
    float x=fract(q.x)-.5;
    float y=fract(q.y+.5*mod(floor(q.x),2.))-.5;
    float cut=.39-.47*pow(abs(y*2.),1.6);
    if(x>cut){x-=1.;y-=sign(y)*.5;}
    return vec2(.39-.47*pow(abs(y*2.),1.6)-x,y);
  }
  void main(){
    if(vWy<uClipY)discard;
    float along=vUv.x*uAlong;
    vec3 N=normalize(vN),V=normalize(vV);
    float ndv=clamp(abs(dot(N,V)),0.,1.);
    vec2 uv=vUv*vec2(8.,10.);
    float aa=min(1.,max(length(dFdx(uv)),length(dFdy(uv))));
    float weave=1.-smoothstep(.33,1.,aa);
    vec2 sh=plate(uv);
    float lip=1.-smoothstep(.013,.065+aa*.41,abs(sh.x-.055));
    float inner=1.-smoothstep(.04,.35,sh.x);
    float bulge=(.48-abs(sh.y))*(1.-smoothstep(.1,.78,sh.x));
    float ribbon=sin(vUv.x*7.-uTime*13.+sin(vUv.y*12.566));
    float pulse=pow(.5+.5*ribbon,3.);
    float grain=vnoise(vUv*vec2(33.,19.));
    float key=.5+.5*dot(N,normalize(vL+vec3(.18,.62,.33)));
    float rim=pow(1.-ndv,2.2);
    float belly=1.-smoothstep(.086,.158,abs(vUv.y-.75));
    float bellyBand=fract(uv.x*.82+1.76*abs(vUv.y-.75));
    // Broad bands survive the phone view when individual scales alias.
    vec2 p=vec2(vUv.x*2.3-uTime*.71,cos(vUv.y*6.283)*2.7+.43*ribbon);
    float flow=fbm(p);
    float breath=thread(vnoise(p*vec2(.83,3.2)+flow*2.)-.55,.048);
    float cloud=smoothstep(.14,.77,flow);
    float scale=weave*lip*(.37+.6*grain)*(.29+.71*cloud);
    float relief=weave*(.2*inner+.32*bulge);
    float brightness=.12+.23*key+.32*cloud+relief+.079*pulse;
    brightness=mix(brightness,.45+.18*bellyBand+.21*cloud,belly*.76);
    float vein=abs(abs(vUv.y-.25)-.129-.04*sin(vUv.x*5.-uTime*5.));
    float spine=exp(-47.*vein);
    float band=clamp(.92*key+.36*brightness-.46*weave*smoothstep(.12,.7,sh.x),0.,1.);
    vec3 tint=mix(shade(),dye(),band*band);
    vec3 lit=gold()*(.83*scale+.113*pulse+.57*spine+.14*breath+relief*key);
    if(style==1){
      tint=shade()*(.37+.38*cloud);
      lit=gold()*(1.27*scale+.93*spine+.51*breath+.66*belly*bellyBand);
    }
    if(style==2){
      tint=mix(shade(),dye(),.62+.49*pulse);
      lit=gold()*(.24+.48*breath+.46*cloud)+pearl()*(.72*spine+.48*scale+.25*pulse);
    }
    lit+=pearl()*(.68*rim+.18*scale*key);
    float fade=(1.-smoothstep(.67,1.,along))*fadeOut(flow);
    glaze(tint,1.,lit,fade);
  }`,
  Jp = `
  ${Dn}
  varying float vWy;
  void main(){
    if(vWy<uClipY)discard;
    float y=vUv.y, x=vUv.x;
    float n=vnoise(vec2(x*5.+uTime*7.,y*3.));
    float flame=smoothstep(.01,.58,1.-abs(x)*1.67-y*.55+n*.63);
    float ridge=exp(-abs(x-.08+.23*n)*10.);
    float a=flame*(1.-smoothstep(.24,1.0,y))*fadeOut(n);
    glaze(mix(shade(),dye(),.38+.55*n),.74,gold()*(.12+.48*ridge+.38*y),a);
  }`;
function eu(e, t) {
  const o = e.auraMat;
  (Object.assign(o.uniforms, {
    uBlue: { value: t },
    uTime: e.uTime,
    uShow: e.bodyMat.uniforms.uShow,
    uLustre: e.bodyMat.uniforms.uLustre,
    uSpan: { value: new B((2 * Math.PI * e.R * e.N) / (e.length * (e.N - 1)), e.delta * (e.N - 1), e.R) },
    uFlight: { value: 0 },
  }),
    (e.aura.onBeforeRender = () => {
      o.uniforms.uFlight.value = e.t;
    }),
    (o.vertexShader = `
    uniform float uTime,uFlight;
    uniform vec3 uSpan;
    varying vec2 vUv;
    varying float vHeight;
    void main(){
      float x=uv.x*uSpan.x;
      vUv=vec2(x,uv.y);
      float wave=.5+.5*cos(12.57*uv.y+19.*x-uTime*8.);
      float t=smoothstep(.0,.052,uFlight-uSpan.y*x);
      float r=uSpan.z*(.36+.59*wave)*t*(1.-smoothstep(.34,1.,x));
      vec4 world=modelMatrix*vec4(position+normal*r,1.);
      vHeight=world.y;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`),
    (o.fragmentShader = `
    ${Dn}
    varying float vHeight;
    void main(){
      if(vHeight<uClipY)discard;
      float a=vUv.y*6.2831853,x=vUv.x;
      float n=vnoise(vec2(13.*x-4.*uTime,cos(a)*5.));
      float arc=a+2.5*x+.43*sin(15.*x-uTime*8.)+.18*n;
      float silk=pow(.5+.5*cos(3.*arc),27.)+.56*pow(.5+.5*cos(7.*arc+3.*n),26.);
      float opacity=(.032*n+.19*silk)*(.24+.61*n)*(1.-smoothstep(.41,1.,x))*(1.-uDissolve);
      gl_FragColor=vec4(mix(dye(),gold(),n),max(0.,opacity*uShow));
    }`));
}
function n1(e = 0, t = 0) {
  return new Me({
    uniforms: {
      uTime: { value: 0 },
      uDissolve: { value: 0 },
      uClipY: { value: -0.04 },
      uBlue: { value: e },
      uPalm: { value: t },
      uShow: { value: 1 },
      uLustre: { value: 1 },
    },
    defaultAttributeValues: { ink: [0, 0], uv: [0, 0] },
    ...$s,
    vertexShader: Xp,
    fragmentShader: Kp,
  });
}
const il = new WeakMap();
function tu(e, t) {
  const [o, c] = e.children;
  let s = il.get(o.geometry);
  (s || ((s = e1([o.geometry, c.geometry])), il.set(o.geometry, s)),
    e.remove(c),
    (o.geometry = s),
    (o.material = t),
    (o.renderOrder = 5),
    (o.castShadow = !1));
}
function ou(e) {
  const t = +(e.pal.colA[2] > e.pal.colA[0]),
    o = Qp(e.detail === 'low'),
    c = n1(t);
  ((c.uniforms.uTime = e.uTime),
    (c.uniforms.uDissolve = e.uDissolve),
    (c.uniforms.uClipY = e.uClipY),
    e.materials.push(c));
  const s = (e.head = new mt()),
    a = (e.jaw = new mt());
  (a.position.set(0, -0.28, 0.5), s.add(a), (e.whiskers = []));
  for (const [r, p] of [
    [s, o.head],
    [a, o.jaw],
  ]) {
    const f = new Te(p, c);
    ((f.name = 'Cái Bang / ' + (r === s ? 'Celestial dragon' : 'Lower jaw')), (f.renderOrder = 7), r.add(f));
  }
  if (
    (s.scale.setScalar(e.R * 1.14),
    e.scene.add(s),
    (e.bodyMat.uniforms.uShow = c.uniforms.uShow),
    (e.bodyMat.uniforms.uLustre = c.uniforms.uLustre),
    e.plume || eu(e, t),
    (e.body.castShadow = !1),
    (e.body.renderOrder = 5),
    Object.assign(e.bodyMat, $s, { fragmentShader: Zp, side: ti }),
    (e.bodyMat.uniforms.uBlue = c.uniforms.uBlue),
    (e.bodyMat.uniforms.uAlong = { value: (2 * Math.PI * e.R * e.N) / (e.length * (e.N - 1)) }),
    e.legs.length)
  ) {
    const r = new Me({
      ...$s,
      vertexShader: e.bodyMat.vertexShader,
      fragmentShader: Gp,
      uniforms: e.bodyMat.uniforms,
    });
    e.materials.push(r);
    for (const { inner: p } of e.legs) tu(p, r);
    e.basicMeshes.length = 0;
  }
  const i = e.fins.material;
  e.flowingCrest = !0;
  const n = e.finGeo.attributes.uv;
  for (let r = 0; r < n.count; r += 3)
    n.setXY(r, -1, 0)
      .setXY(r + 1, 1, 0)
      .setXY(r + 2, 0, 1);
  ((i.uniforms.uShow = c.uniforms.uShow),
    (i.uniforms.uLustre = c.uniforms.uLustre),
    (i.fragmentShader = Jp),
    (i.uniforms.uBlue = c.uniforms.uBlue),
    Object.assign(i, $s, { forceSinglePass: !0 }),
    (e.fins.castShadow = !1),
    (e.fins.renderOrder = 6));
}
function au(e) {
  e.keepMesh(hc(), n1(0, 1));
}
function nu(e, t, o, { dist: c, dur: s, size: a, grow: i, remote: n }, r) {
  const p = n1(0, 1),
    f = new Te(hc(), p);
  ((f.name = 'Cái Bang / Palm'), (f.renderOrder = 7), (f.rotation.y = Math.atan2(o.x, o.z)));
  const l = e.camera.getWorldDirection(new B()).dot(o);
  (l > 0 && f.rotateY(Math.PI),
    f.quaternion.slerp(e.camera.quaternion, 0.71),
    n || e.budget < 0.5
      ? (a *= a < 1 ? 0.52 + 0.41 * Math.abs(l) : 0.87)
      : e.budget < 1
        ? (a *= 0.89)
        : a < 1 && (a *= 1.18),
    f.rotateZ(r ? -0.097 : 0.097),
    f.position.copy(t),
    f.scale.setScalar(0.01),
    e.scene.add(f));
  let d = 0;
  e.add({
    update(h) {
      var g;
      d += h;
      const m = Math.min(d / s, 1),
        u = 1 - (1 - m) ** 2;
      f.position.copy(t).addScaledVector(o, c * u);
      const v = a * (0.5 + (i - 0.5) * u);
      return (
        f.scale.set(r ? v : -v, v, v),
        (p.uniforms.uShow.value =
          (n ? 0.29 : 1) * ((g = e.rites) != null && g.danger(f.position, 1.1) ? 0.25 : 1)),
        (p.uniforms.uTime.value = d),
        (p.uniforms.uDissolve.value = Math.max(0, (m - 0.51) / 0.49)),
        d < s
      );
    },
    dispose() {
      (f.removeFromParent(), p.dispose());
    },
  });
}
const su = new Vt(2.46, 2.46).rotateX(-Math.PI / 2),
  iu = new zs(1, 1, 1, 72, 6, !0).translate(0, 0.5, 0),
  ru = new Ln(1, 24, 16),
  s1 = `
  uniform float uKind, uTime, uCharge, uHit, uGain;
  const float TAU=6.283185307;
  const vec3 gold=vec3(1.36,.81,.316), azure=vec3(.259,.839,1.34);
  const vec3 jade=vec3(.149,.833,.619), wine=vec3(.827,.264,.091);
  ${me}
  float line(float d,float w) {
    float aa=max(.0002,.67*fwidth(d));
    return (1.-smoothstep(max(0.,w-aa),w+aa,abs(d)))*min(1.,w/aa+.29);
  }
  vec3 hue(float a) {
    if(uKind==0.)return mix(gold,azure,smoothstep(-.32,.32,sin(a)));
    if(uKind==3.)return mix(jade,vec3(1.09,1.28,.728),smoothstep(.46,1.,sin(3.*a)));
    return mix(wine,gold,.63+.36*cos(a*3.));
  }
`,
  lu = `
  ${s1}
  varying vec2 vP;
  uniform float uReach,uHeat;
  void main() {
    float r=length(vP);
    bool twin=uKind==0., guard=uKind==1., storm=uKind==3.;
    // Light spilling onto the paving has no hard edge. Keep the rays,
    // pigment and the dark keyline inside the actual footprint.
    vec3 bounce=vec3(0.);
    if(uHeat>0.){
      vec3 tint=twin?mix(vec3(1.,.83,.48),vec3(.48,.78,1.),smoothstep(-.8,.8,vP.x)):vec3(1.,.62,.22);
      bounce=tint*(1.-smoothstep(.86,uReach,r))*uHeat*(twin?.467:.43);
    }
    if(r>1.23){
      gl_FragColor=vec4(bounce*uGain,0.);
      return;
    }
    float a=atan(vP.y,vP.x);
    float spin=a-uTime*(guard?1.05:storm?1.63:.64);
    float n=vnoise(vP*22.+vnoise(vP*63.));
    float amt=guard?.68+.32*cos(TAU*(uTime-.25)*2.):uCharge;
    float beat=guard?fract(uTime*2.):uCharge;
    float arcs=storm?12.:guard?6.:twin?2.:9.;
    float sector=fract(spin*arcs/TAU+.5)-.5;
    vec2 q=vec2(sector*TAU/arcs*r,r-.829);
    float edge=line(r-.994,.0048)+.46*line(r-.964,.0025);
    float gild=sin(3.*a+7.*r-uTime*2.3)*.5+.5;
    float dust=fbm(vP*(9.+3.*r)-uTime*.32);
    float glow=exp(-abs(r-.983)*13.)*(.175+.26*dust);
    float wash=exp(-abs(r-.862)*8.)*pow(gild,3.);
    float fleck=smoothstep(.31,.77,n+.18*sin(32.*r+4.*a));
    float fill=(1.-smoothstep(.995,1.,r))*smoothstep(r-.036,r+.036,beat);
    float marks=smoothstep(.38,.74,cos(a*arcs*12.))*line(r-.979,.006);
    float swash=line(r-.922-.024*sin(spin*arcs),.0035)*gild+.45*marks;
    float wave=line(r-beat*.966,.0035)*(.48+.46*fleck);
    float track=0.;
    if(twin){
      // Double spiral around the pearl, with a bright head at each tip.
      float t=spin-1.8*uTime+3.88*r;
      float turn=fract(t/TAU*2.+.5)-.5;
      track=exp(-abs(turn)*14.)*smoothstep(.04,.25,r)*(1.-smoothstep(.78,.98,r));
      float lip=line(abs(turn)-.045-.079*dust,.009)*(1.-smoothstep(.46,.92,r));
      track=track*(.136+.42*fleck)+lip*.62;
      track+=line(r-.197,.004)+.38*line(r-.155,.003);
    }else if(storm){
      // A ring of twelve bamboo leaves marks the phantom blows.
      float s=sector+.5;
      float vein=q.y-.17*(s-.5)-.065*sin(s*3.14159);
      float leaf=sin(3.14159*s);
      float wide=.049*leaf;
      track=(line(vein,.004)+line(abs(vein)-wide,.005)*.72+
        .27*(1.-smoothstep(0.,wide+.0001,abs(vein))))*leaf;
      track+=.42*line(q.y+.101+.04*leaf,.004);
    }else{
      // Tapered cloud scrolls, picked out in fine broken lines.
      float side=abs(sector);
      vec2 p=vec2(abs(q.x)-.12,q.y);
      float ang=atan(p.y,p.x);
      float l=length(p);
      float curl=l-.068-.029*cos(ang)-.022*sin(ang);
      float hook=sin(TAU*side);
      track=line(curl,.0043)+.52*line(curl+.031,.0024);
      track+=line(q.y+.138-.091*cos(TAU*side),.0045)*smoothstep(.015,.35,side);
      track+=.56*line(q.y-.089+.068*hook,.003);
      track+=.34*line(q.y+.146-.117*cos(TAU*side),.003);
      if(!guard){
        float ray=.5+.5*cos(9.*spin);
        float band=r-.446-.178*ray*ray;
        track+=line(band,.0038)*.56+line(band+.035,.0026)*ray*.47;
      }
    }
    // Keep the radius readable, letting the inlaid stone show between marks.
    float patina=.35+.57*dust+.27*fleck;
    float light=(edge*.86+swash*.63+track*.73+.45*wave)*patina*(.56+.43*amt);
    float pigment=.084*glow+(.008+.013*fleck)*fill+.043*wash;
    vec3 c=hue(spin+3.3*r)*(pigment+.46*light);
    c+=vec3(.14,.12,.082)*light*light;
    float opacity=.19*light+.125*glow+.073*fill+.064*wash;
    if(!storm){
      // Gold leaf over a wider burnt edge. On sand the edge carries the
      // silhouette, on snow and dark paving the inlay catches the eye.
      float rim=line(r-.985,.014);
      float lip=line(r-.951,.0036);
      float collar=line(r-.977,.035);
      vec3 leaf=hue(spin+3.3*r);
      c+=leaf*((1.25*rim+.89*lip+.61*track)*(.57+.43*amt)+.25*glow);
      opacity+=.84*collar+.14*track;
      if(guard)c+=gold*(.11+.34*amt)*line(r-.92*beat,.019)*(1.-beat);
    }
    if(uHit>=0.){
      float front=1.153*(1.-pow(1.-min(1.,uHit*1.84),2.));
      float gap=r-front+.043*(dust-.5);
      float spark=(line(gap,.014)+.59*line(gap+.089,.006))*(.52+.72*fleck);
      float wake=exp(-abs(gap)*12.)*(.29+.55*fleck);
      float fade=1.-smoothstep(.016,.26,uHit);
      c=c*fade+hue(a+4.12*r-3.*uHit)*(.46*spark+.54*wake)+vec3(.79,.62,.34)*exp(-6.1*r-7.*uHit);
      opacity=opacity*fade+wake*.19;
      if(!storm){
        // The whole hit footprint ignites at contact. Let the negative
        // spaces open between rays before the hollow wave reaches them.
        float heat=1.-smoothstep(.019,twin?.121:.163,uHit);
        float spoke=.5+.5*cos((twin?8.:13.)*a+5.*dust+5.*r);
        float plume=pow(spoke,4.)*(.41+.84*fleck);
        float radiance=(1.-smoothstep(.51+.19*plume,.995,r))*(.063+.22*dust+1.15*plume);
        vec3 fire=twin?mix(azure,gold,.5+.5*cos(2.*a+4.*r)):mix(wine,gold,.33+.65*spoke);
        vec3 heart=twin?vec3(2.3,3.25,4.5):vec3(4.7,2.9,1.03);
        c+=heat*radiance*(.79*fire+.56*heart*(1.-smoothstep(.05,.7,r)));
        c+=fire*(.58*wake+.66*spark);
      }
    }
    float fade=smoothstep(0.,.076,uTime)*(1.-smoothstep(1.11,1.224,r))*uGain;
    gl_FragColor=vec4(c*fade+bounce*uGain,min(storm?.62:.88,opacity)*fade);
  }`,
  cu = `
  uniform float uHit,uKind;
  varying vec2 vUv;
  void main(){
    vUv=uv;
    float a=uv.x*6.2831853,t=min(1.,uHit*1.87);
    float front=.041+1.03*(1.-(1.-t)*(1.-t));
    float rise=sin(t*3.14159);
    float crest=.55+.28*sin(a*9.+5.*t)+.16*sin(a*23.-t*7.);
    vec3 p=position;
    p.xz*=front*(.927+.126*p.y)+.078*rise*sin(a*7.+p.y*3.);
    p.y*=rise*(uKind==3.?1.:.83)*(.7+.75*crest)*(uKind==2.?.61:.43);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fu = `
  ${s1}
  varying vec2 vUv;
  void main(){
    float h=vUv.y, a=vUv.x*TAU+1.28*h-uHit*2.46;
    vec2 p=vec2(a*4.,h*3.2-uHit*11.);
    float n=fbm(p+.7*vnoise(p*1.37));
    float k=n-.66*h-.148;
    float edge=1.-smoothstep(.009,.084,abs(k-.13));
    float f=smoothstep(.0,.066,uHit)*(1.-smoothstep(.21,.53,uHit))*(1.-smoothstep(.63,1.,h))*uGain;
    float alpha=smoothstep(.01,.29,k)*(.35+.62*n);
    vec3 col=hue(a)*(.31*alpha+.32*edge)+vec3(.38,.34,.16)*alpha*edge;
    if(uKind!=3.)col*=1.55+1.63*(1.-smoothstep(.05,.34,uHit));
    gl_FragColor=vec4(col*f,(.25*alpha+.12*edge)*f);
  }`,
  pu = `
  ${s1}
  varying vec3 vN,vV;
  void main(){
    vec3 n=normalize(vN);
    float rim=1.-abs(dot(n,normalize(vV)));
    float t=sin(n.y*3.+n.x*4.+uTime*9.);
    vec3 c=mix(azure,gold,.5+.5*t)+vec3(.91,1.32,1.93)*(.6+rim*rim);
    float glint=pow(max(0.,dot(n,vec3(-.38,.59,.71))),22.);
    gl_FragColor=vec4(c*(.53+.58*rim*rim+.63*uCharge)+vec3(3.7)*glint,.92)*uGain;
  }`,
  rl = `
  uniform float uReach;
  varying vec2 vP;
  varying vec3 vN,vV;
  void main(){
    // Only shade extra ground for the flash itself. The pearl
    // is a unit sphere, only the four plane corners extend beyond it.
    vec3 local=position;
    if(abs(position.x)>1.)local.xz*=uReach/1.23;
    vP=local.xz;
    vN=normalMatrix*normal;
    vec4 p=modelViewMatrix*vec4(local,1.);
    vV=-p.xyz;
    gl_Position=projectionMatrix*p;
  }`,
  mc = { ground: [su, rl, lu, 3], wave: [iu, cu, fu, 8], pearl: [ru, rl, pu, 9] };
function ss(e, t) {
  const [o, c, s, a] = mc[e],
    i = new Me({
      uniforms: t,
      vertexShader: c,
      fragmentShader: s,
      transparent: !0,
      premultipliedAlpha: !0,
      depthWrite: !1,
      side: e === 'wave' ? Ie : ti,
      forceSinglePass: !0,
    }),
    n = new Te(o, i);
  return ((n.name = 'cinder-qi/beggar/' + e), (n.renderOrder = a), n);
}
function ll() {
  return {
    uKind: { value: 0 },
    uTime: { value: 0 },
    uHit: { value: -1 },
    uCharge: { value: 0 },
    uGain: { value: 1 },
    uReach: { value: 1.23 },
    uHeat: { value: 0 },
  };
}
function uu(e) {
  for (const t in mc) {
    const o = ss(t, ll());
    e.keepMesh(o.geometry, o.material);
  }
  return (t, o, c, s, a) => {
    const i = ll(),
      n = t === 'guard';
    i.uKind.value = { twins: 0, guard: 1, sky: 2, staff: 3 }[t];
    const r = ss('ground', i),
      p = !n && e.budget >= 0.5 ? ss('wave', i) : null,
      f = t === 'twins' ? ss('pearl', i) : null,
      l = [r, p, f].filter(Boolean);
    function d(y, b) {
      for (const w of l) w.position.set(y, 0.057, b);
    }
    d(c.x, c.z);
    for (const y of l) (y.scale.setScalar(s), (y.visible = y === r), e.scene.add(y));
    const h = t === 'staff',
      m = f && o.live && e.light(c, { color: 9295871, attack: a, peak: 24, radius: 6, height: 2.42 });
    let u = 0,
      v = -1;
    const g = {
      centerOn: d,
      impact() {
        v >= 0 ||
          ((v = 0),
          m &&
            (m.cancel(),
            e.light(c, {
              color: 14022399,
              peak: 46,
              attack: 0,
              impact: !0,
              release: 0.43,
              radius: 11,
              height: 2.65,
              weight: 1.65,
            })));
      },
      update(y) {
        var k;
        if (((u += y), n)) {
          if ((d(c.x, c.z), u >= a || o.dead)) return !1;
        } else if (v < 0 && u > a + 1.2) return !1;
        (v >= 0 && (v += y), (i.uTime.value = u), (i.uCharge.value = Math.min(1, u / a)), (i.uHit.value = v));
        const b = !h && !o.live,
          w = !h && ((k = e.rites) == null ? void 0 : k.danger(r.position, s * (n ? 1 : 1.4)));
        if (
          ((i.uGain.value =
            (o.live ? 1 : h ? 0.54 : 0.13) * (w ? 0.052 : 1) * (1 - ie.smoothstep(v, 0.21, b ? 0.42 : 0.66))),
          !h)
        ) {
          const z = v < 0 || b || w ? 0 : 1 - ie.smoothstep(v, 0.024, f ? 0.151 : 0.182);
          i.uHeat.value = z;
          const x = e.budget === 1 ? (f ? 1.03 : 0.73) : f ? 0.38 : 0.15;
          i.uReach.value = 1.124 + x * z;
        }
        return (
          f &&
            ((f.visible = v < 0),
            (f.position.y = 1.25 + 0.21 * Math.sin(u * 12)),
            f.scale.setScalar((b ? 0.58 : 1) * (0.27 + 0.36 * i.uCharge.value))),
          p && (p.visible = v >= 0 && v < 0.54),
          v < (b ? 0.42 : 0.66)
        );
      },
      dispose() {
        v < 0 && m && m.cancel();
        for (const y of l) (y.removeFromParent(), y.material.dispose());
      },
    };
    return (e.add(g), g);
  };
}
const du = `
  uniform float uMode, uHead, uTail, uAlpha, uSeed, uTime, uHeat, uTwist, uDecay, uBody;
  uniform vec3 uColA;
  varying vec2 vUv;
  varying vec3 vW, vN, vV;
  varying float vR;
  ${me}
  const vec3 jade=vec3(.043,.526,.379), straw=vec3(1.36,1.305,.742);
  const vec3 wine=vec3(.615,.063,.023), coal=vec3(.027,.013,.012);
  const vec3 fire=vec3(1.7,.353,.055), honey=vec3(2.48,1.28,.38);
  void main(){
    float x=vUv.x,y=vUv.y,t=uTime;
    if(uMode<.5){
      float lag=(uHead-x)/max(.0001,uTail);
      if(lag<0.||lag>1.)discard;
      float n=vnoise(vec2(x*9.+uSeed,y*37.-x*3.));
      float grain=fbm(vec2(x*7.+uSeed,y*52.+n));
      // Leave clear gaps behind the tip. Only a narrow edge and loose
      // fibres carry the light all the way around the circular sweep.
      float stroke=pow(.5+.5*sin(y*93.+3.5*n+8.*grain),11.);
      float rim=exp(-abs(y-.945-.018*n)*79.);
      float edge=exp(-lag*37.)*smoothstep(.09,.54,y);
      float node=pow(.5+.5*cos(vR*21.66),31.);
      float drag=smoothstep(.18,.77,grain+.21*n);
      float opacity=(.047+.19*drag+.24*stroke*grain)*y*min(1.15,uBody)*pow(1.-lag,1.4);
      float wash=opacity+(.28+.46*drag)*rim*(1.-lag)+(.26+.43*drag)*edge+.021*node;
      vec3 pigment=uColA.r>uColA.g?wine:jade;
      vec3 c=mix(pigment*.16,pigment,grain);
      c+=mix(pigment,straw,.53)*(.41*stroke+.69*rim+.19*node)+straw*edge*.42;
      float k=smoothstep(.055,.32,y)*(1.-smoothstep(.97,1.,y));
      gl_FragColor=vec4(c,min(.76,wash)*k*uAlpha);
    }else if(uMode<1.5){
      // Streams of wine diverging as they fly out from the mouth.
      if(y>uHead)discard;
      vec2 p=vec2(x*14.+uSeed,y*5.1-t*6.1);
      float n=fbm(p+1.8*vnoise(p*1.23));
      float grain=vnoise(p*vec2(4.,2.)-1.85*n);
      float center=1.-abs(x*2.-1.);
      float stream=smoothstep(.54,.88,n+.185*grain);
      float jet=exp(-y*3.95)*(.22+.83*center);
      float amount=stream*.76+jet*.88;
      float mask=smoothstep(.0,.19,center)*smoothstep(0.,.045,y)*smoothstep(.018,.31,uHead-y+.23*n-.071)*uAlpha;
      vec3 c=mix(wine*.54,fire,smoothstep(.42,.85,amount));
      c=mix(c,honey,smoothstep(.92,1.52,amount));
      float a=clamp((jet*.53+.48*stream)*mask,0.,.78);
      gl_FragColor=vec4(c*a,.52*a);
    }else if(uMode<2.5){
      // Charred stone between pools. Keep the edge hot for the full burn.
      if(y>uHead)discard;
      vec2 p=vW.xz;
      float swell=fbm(p*1.21+uSeed);
      float curl=fbm(p*3.7+swell*2.3-t*.54);
      float n=swell+.21*curl;
      float ember=smoothstep(.51,.837,n);
      float cut=exp(-abs(n-.588)*38.);
      float vein=smoothstep(.47,.71,curl)*(.24+.76*ember);
      // Feather both sides and the travelling front. Scattered embers
      // near the edge indicate the reach even where the interior is cool.
      float border=min(min(x,1.-x),uHead-y);
      float rim=exp(-abs(border+.036*(swell-.5))*92.);
      float k=.14+.86*smoothstep(.19,.67,curl);
      vec3 c=mix(coal,wine,ember*uHeat);
      c+=fire*(.68*cut+.41*vein+rim*k)*uHeat;
      c+=honey*vein*ember*.59*uHeat;
      float ash=smoothstep(0.,.025,border)*smoothstep(.0,.134,border+.17*(curl-.55));
      float a=uAlpha*smoothstep(0.,.13,y)*((.069+.189*k+.049*ember+.145*cut)*ash+.142*rim*k);
      gl_FragColor=vec4(c,a);
    }else{
      // Fine, discontinuous strands curl along the pressure front.
      if(y>uHead)discard;
      float s=x*6.2831853+y*uTwist*.75-t*7.1;
      float n=vnoise(vec2(4.3*cos(s),y*6.1-t*4.+uSeed));
      float noise=fbm(vec2(5.*cos(s)+1.7*n,y*4.8-5.*t));
      float band=pow(.5+.5*cos(3.*s+2.1*n+3.2*noise),5.);
      float filigree=pow(.5+.5*sin(s*8.+4.*n+noise*6.),9.);
      float w=exp(-(uHead-y)*uDecay)*smoothstep(0.,uTail,y)*uAlpha;
      float rim=pow(1.-clamp(abs(dot(normalize(vN),normalize(vV))),0.,1.),1.6);
      w*=smoothstep(.0,.26,uHead-y)*smoothstep(.17,.7,noise+.11*n);
      if(uDecay<.001)w*=.74*smoothstep(.02,.46,y)*smoothstep(.28,.62,noise);
      vec3 c=jade*(.07+.88*band+.33*rim)*(.24+n)+straw*(.32*filigree+.09*band);
      gl_FragColor=vec4(c,.47*w);
    }
  }`,
  hu = `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vI;
  ${me}
  void main(){
    if(vI.y<.001)discard;
    float t=uTime,seed=vI.x*59.,h=vUv.y;
    vec2 p=vec2(vUv.x*5.+seed,h*3.41-t*3.76);
    float warp=fbm(p*.72);
    float n=fbm(p+warp*2.75);
    float x=abs(vUv.x-.5+(warp-.5)*h*.83);
    float fire=n*1.31+warp*.36+.14-h*.87-x*1.93;
    float mask=smoothstep(.19,.41,fire)*smoothstep(.0,.11,h)*(1.-smoothstep(.38,.5,x))*(1.-smoothstep(.66,.99,h));
    vec3 c=mix(vec3(.41,.004,.001),vec3(1.77,.222,.017),smoothstep(.26,.68,fire));
    c+=vec3(1.25,1.12,.33)*smoothstep(.6,1.16,fire);
    gl_FragColor=vec4(c*.56,.39)*vI.y*mask;
  }`,
  mu = `
  uniform vec3 uGlow;
  uniform float uVary;
  varying vec3 vN,vW,vC,vI,vOP;
  varying float vH;
  ${me}
  void main(){
    if(vI.x<.002||vW.y<-.02)discard;
    vec3 N=normalize(vN),V=normalize(cameraPosition-vW);
    float rim=pow(1.-clamp(abs(dot(N,V)),0.,1.),2.6);
    float n=vnoise(vec2(vOP.x*47.+vH*6.,vOP.z*11.));
    float fade=vI.x*smoothstep(.02,.33,n+.49*vI.x);
    if(uVary>.5){
      float spine=exp(-abs(vOP.x)*113.);
      vec3 c=mix(vec3(.016,.053,.043),vec3(.216,.451,.198),n*.57+.4*vH);
      c+=vec3(.67,.64,.29)*(.24*spine+.13*rim+.39*vC.r);
      gl_FragColor=vec4(c,(.44+.27*spine+.12*vH)*fade);
    }else{
      float joint=pow(.5+.5*cos((vOP.z-.16)*21.666),17.);
      vec3 c=mix(.33*vC,uGlow,.21+.2*vI.y+.23*rim+.18*joint+.065*n);
      gl_FragColor=vec4(c,(.29+.16*rim+.095*joint+.12*n)*fade);
    }
  }`,
  { sin: Ye, cos: Yt, min: Xo, max: vu, PI: Fs } = Math,
  { smoothstep: Aa } = ie,
  ga = [1.36, 0.773, 0.251],
  ya = [0.871, 0.273, 0.039],
  gu = [0.246, 0.758, 1.23],
  is = [0.072, 0.757, 0.498],
  Li = [0.568, 1.12, 0.873],
  Ti = [1.14, 0.201, 0.058];
function yu(e, t, o) {
  if (e.started) return;
  const c = t.sect.id === 'caibang' ? 3 : 2;
  for (let s = 0; s < c; s++)
    e.after(0.18 + 0.49 * s, () => {
      ((t.alt = s % 2 === 0), o());
    });
}
function wu(e, t, o) {
  var c;
  if (!e.started) {
    if (
      ((t.rotY = t.facing),
      (c = t.model) != null && c.group && (t.model.group.rotation.y = t.facing),
      o === 0)
    )
      return ((e.previewHold = t.sect.id === 'caibang' ? 2.03 : 1.49), (s) => yu(e, t, s));
    o === 3 && (e.previewHold = t.sect.id === 'caibang' ? 5.86 : 5.22);
  }
}
function xu(e, t, o, c) {
  const s = t.model;
  let a = 0;
  e.add({
    update(i) {
      if (t.model !== s) return !1;
      a += i;
      const n = Aa(a, 0.53, 1.04);
      return (
        t.pos.copy(o).addScaledVector(c, 7.14 * (Xo(1, a / 0.17) - n)),
        (t.pos.y += 0.83 * Ye(n * Fs)),
        s.group.position.copy(t.pos),
        a < 1.04
      );
    },
    dispose() {
      t.model === s && (t.pos.copy(o), s.group.position.copy(o));
    },
  });
}
function bu(e) {
  Lo(e, { caibang: Ep, caibangBong: Bp });
  const { draw: t, warmWind: o } = pc(e, 'beggar', 'Cái Bang / Wind');
  o();
  function c(f) {
    t((l, d) => f((h, m, u, v) => l(h, m * 0.67, u * 0.47, v), d));
  }
  function s(f, l, d, h) {
    var A;
    const m = f.sect.id === 'caibangBong',
      u = f.sect.skills[l],
      v = f.pos.clone(),
      g = new B(),
      y = d != null && d.dir ? Math.atan2(d.dir.x, d.dir.z) : f.facing,
      b = Ye(y),
      w = Yt(y),
      k = f.alt ? 1 : -1,
      z = (m ? [0.42, 0.54, 0.64, 1.04, 0.81, 0.44] : [0.365, 0.51, 0.52, 0.69, 1.16, 0.44])[l],
      x = e.budget < 0.5 ? 2 : e.budget < 0.75 || !f.live ? 3 : 5,
      M = f.live ? 1 : 0.49,
      P = (F, j, q, L) => F.set(v.x + w * j + b * L, v.y + q, v.z - b * j + w * L),
      S = (F) => {
        var j;
        (j = f.model) != null && j.getAnchor ? f.model.getAnchor(F, g) : P(g, k * 0.25, 1.36, 0.5);
      },
      $ = l === 5 && !h ? fc(f, v) : null;
    (c((F, j) => {
      const q = j / z;
      if (q >= 1 || f.dead) return !1;
      const L = M * Aa(q, 0, 0.12) * (1 - Aa(q, 0.43, 1)),
        I = 1 - (1 - q) ** 2;
      if (l === 5) {
        const C = $ == null ? void 0 : $(j),
          U = h ? 7.14 * Xo(1, j / 0.17) : f.pos.distanceTo(v);
        for (let N = 0; N < x; N++) {
          const R = N * 2.4,
            V = 0.22 + N * 0.09;
          F(m ? (N === 1 ? Ti : is) : N % 2 ? ya : ga, N ? 0.094 : 0.223, L * (N ? 0.41 : 0.72), (O, T) => {
            const D = T * U,
              _ = R + D * 0.69 - 4 * j + 0.33 * Ye(D * 1.7 + R);
            C ? C(O, T) : P(O, 0, 0, D);
            const E = V * Yt(_) + 0.42 * Ye(D * 1.37);
            ((O.x += w * E), (O.z -= b * E), (O.y += 0.81 + V * Ye(_) - 0.27 * q));
          });
        }
      } else if (!m && (l === 0 || l === 1 || l === 2)) {
        const C = l === 2,
          U = l === 0,
          N = U && k < 0 ? 'handL' : 'handR';
        for (let R = 0; R < x; R++) {
          const V = C && R % 2;
          (S(V ? 'handL' : N),
            F(V ? gu : R % 3 ? ga : ya, R < 2 ? 0.113 : 0.072, 0.65 * L, (O, T) => {
              const D = (U ? 0.34 : 0.644) * (1 - 0.89 * T) * (0.74 + 0.61 * q),
                _ = 4.88 * T + R * 2.4 - 7 * q,
                E = D * Yt(_),
                Y = (T - 0.8) * (U ? 1.03 : 1.76);
              O.set(g.x + E * w + b * Y, g.y + Ye(_) * D, g.z - E * b + w * Y);
            }));
        }
      } else if ((m && l === 2) || (!m && l === 3)) {
        const C = u.radius;
        for (let U = 0; U < x; U++) {
          const N = C * (0.613 + 0.39 * Xo(1, j / 0.28) - 0.062 * U);
          F(m ? (U ? is : Li) : U ? ya : ga, U ? 0.082 : 0.136, 0.63 * L, (R, V) => {
            const O = k * (U * 2.41 + 4.61 * V + 6.3 * I),
              T = 0.11 + 0.117 * U + 0.23 * Ye(4 * V + U);
            P(R, N * Ye(O), vu(0.065, T) + 0.43 * V * I, N * Yt(O));
          });
        }
      } else if (!m && l === 4)
        for (let C = 0; C < x; C++)
          F(C % 2 ? ga : ya, C ? 0.091 : 0.146, 0.69 * L, (U, N) => {
            const R = 4 * N + C * 2.4 + 4.7 * q,
              V = 0.68 + 0.88 * N + 0.16 * Ye(R * 2);
            P(U, V * Ye(R), 0.074 + (0.5 + 4.1 * I) * N * N, V * Yt(R));
          });
      else if (l === 0) {
        S('weaponTip');
        const C = Xo(3.9, v.distanceTo(d.pos || v) + 0.35);
        for (let U = 0; U < x; U++)
          F(U ? is : Li, 0.098, L * 0.51, (N, R) => {
            const V = k * (1.35 - 2.4 * Aa(j, 0.061, 0.19) + R * 1.28),
              O = C * (0.95 - 0.074 * U + 0.04 * Ye(V * 4));
            (P(N, O * Ye(V), 0.39 + 0.34 * R + 0.091 * U, O * Yt(V)), N.lerp(g, (1 - R) ** 4 * 0.72));
          });
      } else if (l === 1 || l === 4) {
        const C = l === 4,
          U = C ? v.distanceTo(d.point) : u.range,
          N = Aa(j, 0, C ? 0.45 : 0.28);
        for (let R = 0; R < x; R++)
          F(R % 2 ? is : Li, R ? 0.099 : 0.176, 0.62 * L, (V, O) => {
            const T = O * N,
              D = T * 4.29 + R * 2.4 - 3.1 * q + 0.49 * Ye(5 * O + R),
              _ = 0.19 + 0.62 * Ye(O * Fs),
              E = C ? 2.4 * Ye(Fs * O * Xo(1, j / 0.45)) : 0.23;
            P(V, _ * Ye(D), 0.82 + _ * Yt(D) * 0.75 + E, T * U);
          });
      } else if ((S('gourd'), j < 0.3))
        for (let C = 0; C < 2; C++)
          F(C ? Ti : ya, 0.07, L * 0.54, (U, N) => {
            const R = 6.31 * N - 14 * j + Fs * C;
            U.set(g.x + 0.31 * Yt(R), g.y + 0.38 * N - 0.28, g.z + 0.31 * Ye(R));
          });
      else {
        const C = u.range * (1 - (1 - Xo(1, (j - 0.3) / 0.28)) ** 2);
        for (let U = 0; U < x; U++)
          F(U % 2 ? Ti : ga, 0.108, 0.59 * L, (N, R) => {
            const V = u.angle * ((2 * U) / (x - 1) - 1) * 0.86 + 0.062 * Ye(14 * R - 16 * j + U),
              O = 1.51 + 1.8 * R - 3.06 * R * R + 0.23 * Ye(U + 7 * R - 11 * j);
            P(N, R * C * Ye(V), O, 0.31 + R * C * Yt(V));
          });
      }
    }),
      h && l === 5 && (A = f.model) != null && A.group && xu(e, f, v, d.dir));
  }
  function a(f, l, d, h) {
    if ((nu(e, f, l, d, h), e.budget < 0.5)) return;
    const { dist: m, dur: u, size: v, grow: g } = d,
      y = d.remote ? 2 : e.budget < 1 ? 3 : 5;
    c((b, w) => {
      if (w >= u + 0.12) return !1;
      const k = 1 - (1 - Xo(w / u, 1)) ** 2,
        z = 1 - Aa(w, u * 0.55, u + 0.12);
      for (let x = 0; x < y; x++)
        b(x % 2 ? ga : ya, 0.089 * v, z * 0.83, (M, P) => {
          const S = 2.4 * x + P * 2.35 - 5 * w,
            $ = (0.136 + 0.26 * P) * v * (0.5 + (g - 0.5) * k),
            A = m * k * P,
            F = Yt(S) * $;
          M.set(f.x + A * l.x + F * l.z, f.y + Ye(S) * $, f.z + A * l.z - F * l.x);
        });
    });
  }
  const i = new WeakMap();
  function n(f, l) {
    if (!i.has(f)) {
      const d = f.clone();
      ((d.uniforms = f.uniforms), (d.fragmentShader = l), (d.depthWrite = !1), i.set(f, d));
    }
    return i.get(f);
  }
  const r = (f) => n(f, hu),
    p = (f) => n(f, mu);
  return {
    sculpt: ou,
    field: uu(e),
    release: s,
    palm: a,
    warmPalm: au,
    sheet: du,
    flame: r,
    trace: p,
    echo: W2,
  };
}
const { PI: $o, cos: Pt, sin: De } = Math,
  vc = 2 * $o;
function Hs(e, t, o, c, s, a = 40, i = 0.81) {
  const { p: n, level: r } = e,
    p = Se.geo('changbai/silk/' + c.sect + '/' + o, () => {
      const l = Math.round(a * [0.36, 0.63, 1][r]),
        d =
          r === 2
            ? [0, 0.037, 0.11, 0.26, 0.43, 0.62, 0.79, 0.863, 0.88, 0.893, 0.912, 0.958, 0.971, 0.982, 1]
            : [0, 0.19, 0.5, 0.784, 0.86, 0.903, 0.96, 1],
        h = [],
        m = [],
        u = [],
        v = [],
        g = new et();
      for (const [b, w] of d.entries())
        for (let k = 0; k <= l; k++) {
          const z = k / l,
            [x, M, P, S, $ = 1] = s(z, w),
            A = w > 0.96 || (w > 0.87 && w < 0.894);
          if (
            (g.setHex(A ? c.edge : S),
            g.multiplyScalar((A ? 0.69 : i) * $),
            h.push(x, M, P),
            u.push(z, w),
            m.push(g.r, g.g, g.b),
            b && k)
          ) {
            const F = h.length / 3 - 1;
            v.push(F - l - 2, F - 1, F - l - 1, F - l - 1, F - 1, F);
          }
        }
      const y = new ye();
      return (
        y.setAttribute('position', new re(h, 3)),
        y.setAttribute('uv', new re(u, 2)),
        y.setAttribute('vcol', new re(m, 3)),
        y.setIndex(v),
        y.computeVertexNormals(),
        y
      );
    }),
    f = Se.part(p, n.M.t(16777215), { outline: !1 });
  (Se.ptRaw(f, { cloud: 'brocade', hemp: 'weave', plum: 'silk', damask: 'twill' }[c.fabric], [1, 1], 0.16),
    (f.userData.gloss = 0.185),
    t.add(f));
}
function ku(e, t) {
  const { p: o } = e,
    { robe: c, dye: s, length: a, sect: i } = t,
    n = t.fine ? 0.197 : t.broad ? 0.249 : 0.211;
  for (const r of Pe) {
    const p = e.joint(o.rig, [0, 0.032, 0]);
    Hs(
      e,
      p,
      'panel' + r,
      t,
      (l, d) => {
        const h = (l - (r < 0 ? 1 : 0)) * 3.32 + 0.13 * d - 0.047,
          m = De(l * 35 + Pt(d * 3.14 + l) * 0.52),
          u = n + 0.034 + d * (0.179 + 0.034 * m),
          v = a - 0.024 * Pt(l * 23) - 0.061 * Pt(h * 2 + 0.8) + 0.086 * d * De(h),
          g = d > 0.89 || l < 0.06 || l > 0.94 ? s : c;
        return [
          De(h) * u,
          -d * v,
          Pt(h) * u * 0.821 - d * d * 0.078,
          g,
          0.68 + 0.27 * m + 0.12 * De(13 * l + 2 * d),
        ];
      },
      50,
    );
    const f = r < 0 ? o.hipR : o.hipL;
    e.animate((l) => {
      p.rotation.set(0.46 * f.rotation.x + 0.082 * l.run, 0.012 * De(l.time * 3 + r), r * 0.061);
    });
  }
  if (t.long || i === 'thanhthanh' || i === 'caibang')
    for (const r of Pe) {
      const p = e.joint(o.torso, [r * 0.106, 0.396, -0.119]),
        f = i === 'caibang' ? 0.563 : 0.971;
      (Hs(
        e,
        p,
        'streamer' + r,
        t,
        (l, d) => [
          -((l - 0.5) * 0.113 * (1 - 0.31 * d)) + r * (0.094 * De(5 * d) + 0.133 * d),
          -0.047 - d * f + 0.038 * De(l * 5) * d,
          -0.082 - 0.292 * d + 0.053 * De(d * 7 + r) + 0.055 * De(l * $o),
          r > 0 ? s : c,
          0.71 + 0.32 * De(l * $o),
        ],
        11,
      ),
        e.animate((l) => {
          const d = l.time ? l.time + l.seed : 0;
          p.rotation.set(
            0.161 + 0.729 * l.run + 0.119 * De(d * 3 + r),
            0.211 * De(2 * d + r),
            r * 0.112 + 0.04 * De(d * 4),
          );
        }));
    }
}
function Mu(e, t) {
  const { p: o, shape: c, tip: s, level: a } = e,
    i = a === 2 ? 47 : 24,
    n = e.joint(o.torso, [0, 0.391, -0.036]);
  Hs(
    e,
    n,
    'straw',
    t,
    (r, p) => {
      const f = (r - 0.5) * 4.25 + $o,
        l = 0.11 + 0.317 * p ** 0.64;
      return [
        l * De(f),
        0.087 - 0.352 * p * p + 0.017 * p * De(r * 110),
        l * Pt(f) * 0.86,
        10450248,
        0.78 + 0.23 * De(r * 75),
      ];
    },
    65,
  );
  for (let r = 0; r < i; r++) {
    const p = $o + (r / (i - 1) - 0.5) * 4.29,
      f = De(p),
      l = Pt(p),
      d = 0.248 + 0.057 * Pt(r * 5.17);
    (c(
      n,
      r % 3 ? 10779208 : 12754023,
      [
        [f * 0.116, 0.109, l * 0.117, 0.024, 0.011],
        [f * 0.311, 0.036, l * 0.257, 0.052, 0.018],
        [f * 0.413, -0.117, l * 0.367, 0.047, 0.016],
        [f * 0.46, -d, l * 0.398, 0.002, 0.006],
      ],
      'fur',
      6,
      [l, 0, -f],
    ),
      a &&
        s(
          n,
          r % 3 ? 14401688 : 9005378,
          [f * 0.279, 0.067, l * 0.223],
          [f * 0.478, -d - 0.063, l * 0.395],
          0.027,
          [f * 0.061, 0.016, l * 0.071],
          'fur',
          0.51,
          [l, 0, -f],
        ));
  }
  e.animate((r) => {
    n.rotation.x = 0.029 * De(r.time * 2) + 0.173 * r.run;
  });
  for (let r = 0; r < 3; r++) {
    const p = 0.139 + r * 0.028;
    e.ring(
      o.torso,
      r % 2 ? 9709601 : t.dye,
      [0, 0.457 - r * 0.042, 0.012],
      p,
      0.037,
      [$o / 2 - 0.11, 0.04, 0.06],
      [1, 0.91, 0.87],
    );
  }
}
function zu(e, t) {
  const { p: o, shape: c, oval: s, tip: a, ring: i } = e,
    { sect: n, robe: r, dye: p, edge: f, fine: l } = t,
    d = l ? 0.197 : 0.224,
    h = 0.143;
  if (
    (c(
      o.torso,
      r,
      [
        [0, -0.058, 0, d * 0.76, h * 0.91],
        [0, 0.076, 0, d * 0.837, h * 0.94],
        [0, 0.163, 0, d * 0.925, h],
        [0, 0.29, 0, d * 1.105, h * 1.157],
        [0, 0.388, 0, d * 1.149, h],
        [0, 0.441, 0, d * 0.927, h * 0.936],
        [0, 0.48, 0, 0.071, 0.072],
      ],
      t.fabric,
      20,
    ),
    n !== 'arms')
  ) {
    for (const m of Pe) {
      const u = m === 1 ? 0.202 : 0.178,
        v = (g, y, b, w) => {
          const k = [
            [m * 0.099, 0.475, -0.083],
            [m * 0.121, 0.461, 0.087],
            [m * 0.054, 0.356, u - 0.026],
            [-m * 0.061, 0.236, u],
            [-m * 0.146, 0.114, u - 0.029],
            [-m * 0.167, 0.02, 0.101],
          ].map(([z, x, M]) => [z + m * b, x, M + w, y, y * 0.32]);
          c(o.torso, g, k, 'hide', 9, [1, -m * 0.85, 0]);
        };
      (v(l ? 14537923 : 11314070, 0.067, -0.011, 0),
        v(p, 0.053, 0.009, 0.013),
        v(f, 0.009, 0.048, 0.021),
        e.level && v(f, 0.005, -0.024, 0.035));
      for (let g = 0; g < 3; g++) {
        const y = m * (0.153 - g * 0.02);
        a(
          o.torso,
          p,
          [m * 0.046, 0.072, 0.15],
          [y, 0.126 + g * 0.052, 0.116],
          0.023,
          [m * 0.046, 0, 0.019],
          'hide',
        );
      }
    }
    if (n === 'caibang') Mu(e, t);
    else if (n === 'ngudoc' || n === 'thanhthanh') {
      for (let m = 0; m < 3; m++)
        i(o.torso, f, [0, 0.419 - m * 0.033, 0.044], 0.139 + m * 0.024, 0.013, [$o / 2 - 0.469, 0, 0]);
      for (let m = -4; m <= 4; m++) {
        const u = m * 0.246;
        a(
          o.torso,
          m % 2 ? Us : t.edge,
          [0.181 * De(u), 0.291, 0.056 + 0.177 * Pt(u)],
          [0.217 * De(u), 0.17 + 0.019 * (m % 2), 0.067 + 0.189 * Pt(u)],
          0.024,
          [0, 0, 0.023],
          'iron',
        );
      }
    }
    ku(e, t);
  }
}
function Su(e, t, o, c, s, a) {
  const { shape: i, ring: n } = e,
    { robe: r, dye: p, edge: f, wide: l, sect: d } = t,
    h = l ? a * 1.49 : a * 1.21;
  if (
    (i(
      o,
      r,
      [
        [0, 0.085, 0, 0.025],
        [0, 0.056, 0, h * 0.806],
        [0, -0.016, 0, h],
        [0, -0.141, 0, h * 0.91],
        [0, -0.2, -0.007, h * 1.04],
        [0, -0.229, 0, 0.071],
      ],
      t.fabric,
      14,
    ),
    !l)
  ) {
    const m = d === 'caibang';
    for (let u = 0; u < 6; u++)
      n(
        c,
        m ? (u % 2 ? 9466712 : 5849394) : u % 2 ? f : p,
        [0, -0.031 - 0.024 * u, 0],
        a * (0.983 - u * 0.041),
        0.014,
        [$o / 2 - 0.093, 0.087 * s, 0],
      );
    return;
  }
  (Hs(
    e,
    c,
    'sleeve' + s,
    t,
    (m, u) => {
      const v = m * vc,
        g = a * (1.104 + u * 0.359 + 0.091 * De(v * 6 + u * 4)),
        y = 0.114 * u * u;
      return [
        g * De(v),
        0.035 - 0.224 * u + 0.019 * Pt(v) * u,
        Pt(v) * (g + y) - y,
        u > 0.83 ? p : r,
        0.79 + 0.143 * De(v * 6 + u * 4),
      ];
    },
    32,
  ),
    n(c, f, [0, -0.172, 0], 0.074, 0.009));
}
function cl(e, t) {
  const o = e.joint(t, [0, 0.107, -0.025]);
  o.rotation.set(-0.124, 0, 0.104);
  const c = 0.369;
  (e.shape(
    o,
    11896136,
    [
      [0, 0.166, 0, 0.022],
      [0, 0.141, 0, 0.086],
      [0, 0.071, 0, 0.209],
      [0, -0.001, 0, c],
      [0, -0.008, 0, c - 0.012],
      [0, 0.092, 0, 0.101],
      [0, 0.096, 0, 0.007],
    ],
    'hemp',
    42,
  ),
    e.ring(o, 6373674, [0, -0.005, 0], c, 0.012));
  for (let a = 0; a < 8; a++) {
    const i = 0.134 + a * 0.032;
    e.ring(o, a % 3 ? 7492920 : ge, [0, (c - i) * 0.49, 0], i, 0.004);
  }
  const s = e.level ? 30 : 16;
  for (let a = 0; a < s; a++) {
    const i = (a / s) * vc;
    e.tube(
      o,
      a % 2 ? ge : 7492920,
      [0.036 * De(i), 0.165, 0.036 * Pt(i)],
      [c * De(i), 0, c * Pt(i)],
      0.004,
      0.002,
      'hide',
    );
  }
  for (const a of Pe)
    e.shape(
      t,
      3351068,
      [
        [a * 0.171, 0.106, 0, 0.005],
        [a * 0.133, -0.061, 0.036, 0.005],
        [0, -0.185, 0.115, 0.005],
      ],
      'hide',
      5,
    );
}
const { cos: Zo, sin: js, abs: ra, PI: Pu } = Math,
  { smoothstep: Ct, clamp: Ri, lerp: bo } = ie,
  Xe = (e, t) => Math.exp(-((e / t) ** 2)),
  Au = [
    [213, 136, 68, 238, 286, 396, 1.03, 1.06],
    [630, 132, 68, 225, 286, 381, 1.08, 1],
    [1054, 132, 66, 226, 288, 397, 0.96, 1.13],
    [212, 563, 67, 664, 716, 799, 0.91, 0.87],
    [632, 545, 68, 640, 695, 811, 1.11, 1.08],
    [1056, 562, 69, 669, 721, 799, 0.87, 0.93],
    [215, 989, 71, 1100, 1152, 1242, 0.91, 0.91],
    [631, 988, 70, 1087, 1143, 1239, 0.98, 0.96],
    [1053, 974, 69, 1081, 1140, 1243, 0.98, 1],
    [315, 219, 75, 320, 381, 571, 1.045, 1.14],
  ],
  gc = {
    caibang: 0,
    thieulam: 1,
    vodang: 2,
    ngami: 3,
    thienvuong: 4,
    hoason: 5,
    ngudoc: 6,
    elder: 2,
    herb: 7,
    book: 8,
    guard: 8,
    captain: 4,
    tea: 3,
    arms: 0,
  },
  $u = [11895139, 12222816, 12948086, 15054236, 11366742, 15053719, 14592913, 13869442, 12880493];
function Fu(e, t) {
  return Zt.skin ? ($u[gc[e]] ?? t) : t;
}
const fl = [
  [-0.162, 0.006, 0.009, 0.077],
  [-0.156, 0.043, 0.047, 0.06],
  [-0.146, 0.063, 0.068, 0.049],
  [-0.134, 0.08, 0.083, 0.032],
  [-0.119, 0.093, 0.094, 0.011],
  [-0.107, 0.101, 0.106, 0.003],
  [-0.1, 0.104, 0.112, 0.003],
  [-0.093, 0.106, 0.116, 0.004],
  [-0.086, 0.108, 0.118, 0.004],
  [-0.081, 0.11, 0.117, 0.004],
  [-0.076, 0.111, 0.12, 0.003],
  [-0.069, 0.112, 0.121, 0.003],
  [-0.06, 0.114, 0.124, 0.002],
  [-0.054, 0.116, 0.127, 0.001],
  [-0.049, 0.117, 0.13, 0],
  [-0.043, 0.118, 0.131, 0],
  [-0.037, 0.119, 0.132, 0],
  [-0.029, 0.121, 0.134, -0.001],
  [-0.021, 0.123, 0.135, -0.002],
  [-0.014, 0.124, 0.136, -0.003],
  [-0.01, 0.124, 0.136, -0.003],
  [-0.006, 0.124, 0.136, -0.003],
  [-0.003, 0.124, 0.136, -0.003],
  [0.001, 0.124, 0.136, -0.003],
  [0.005, 0.124, 0.136, -0.003],
  [0.009, 0.124, 0.136, -0.003],
  [0.013, 0.124, 0.136, -0.003],
  [0.019, 0.123, 0.137, -0.004],
  [0.026, 0.123, 0.137, -0.005],
  [0.035, 0.123, 0.139, -0.006],
  [0.047, 0.122, 0.14, -0.006],
  [0.061, 0.122, 0.14, -0.007],
  [0.081, 0.12, 0.138, -0.009],
  [0.104, 0.115, 0.13, -0.013],
  [0.126, 0.101, 0.117, -0.014],
  [0.145, 0.082, 0.094, -0.015],
  [0.161, 0.057, 0.062, -0.016],
  [0.17, 0.028, 0.032, -0.016],
  [0.173, 0.001, 0.001, -0.016],
];
function ri(e, t, o) {
  const c = [],
    s = [],
    a = [],
    i = [],
    n = new et();
  for (let p = 0; p <= t; p++)
    for (let f = 0; f <= e; f++) {
      const [l, d, h, m, u] = o(p, f / e, n);
      if ((c.push(l, d, h), s.push(m, u), a.push(n.r, n.g, n.b), p && f)) {
        const v = p * (e + 1) + f;
        i.push(v - e - 2, v - e - 1, v - 1, v - 1, v - e - 1, v);
      }
    }
  const r = new ye();
  return (
    r.setAttribute('position', new re(c, 3)),
    r.setAttribute('uv', new re(s, 2)),
    r.setAttribute('vcol', new re(a, 3)),
    r.setIndex(i),
    r.computeVertexNormals(),
    r
  );
}
function ju(e, t, o) {
  const [c, s, a, i, n, r, p, f] = Au[e],
    l = e === 9,
    d = new et(o),
    h = Math.floor(e / 3) * 418,
    m = t === 2 ? fl : fl.filter((u, v) => v % 2 === 0 || v === 23);
  return ri([36, 52, 80][t], m.length - 1, (u, v, g) => {
    const [y, b, w, k] = m[u],
      z = v * 2 - 1,
      x = z * (1.31 + (Pu - 1.31) * z ** 4),
      M = Math.max(0, Zo(x)),
      P = b * js(x) * (1 + (p - 1) * Ct(-y, 0.006, 0.117)),
      S = ra(P),
      $ = Xe(S - 0.05, 0.034) * Xe(y - 0.003, 0.021),
      A = Xe(S - 0.05, 0.029) * Xe(y + 0.001, 0.009),
      F = Xe(S - 0.072, 0.046) * Xe(y + 0.032, 0.028),
      j = Xe(S - 0.05, 0.049) * Xe(y - 0.03, 0.015),
      q = 0.026 * Xe(P, 0.018) * Xe(y + 0.014, 0.052),
      L = 0.025 * Xe(P, 0.016) * Xe(y + 0.039, 0.012),
      I = 0.014 * Xe(S - 0.018, 0.009) * Xe(y + 0.043, 0.009),
      C = Xe(S, 0.037) * (0.009 * Xe(y + 0.077, 0.006) + 0.011 * Xe(y + 0.089, 0.006)),
      U = k + w * Zo(x) + M * ((q + L + I) * f + 0.013 * F + 0.011 * j - 0.012 * $ + 0.006 * A + C);
    if (l) {
      const E = Ct(-y, 0.091, 0.162),
        Y =
          y > 0.002
            ? 219 - 1188 * (y - 0.002)
            : y > -0.048
              ? bo(s, i, (0.002 - y) / 0.05)
              : y > -0.083
                ? bo(i, n, (-y - 0.048) / 0.035)
                : bo(n, r, (-y - 0.083) / 0.079),
        K = M < 0.13 ? Math.sign(z) * 165 : Ri((P * a) / 0.05, -160, 160),
        G = (c + K) / 1254,
        H = 1 - Y / 1254,
        X = Math.max(Ct(ra(K), 128, 165), Ct(y, 0.076, 0.15), 1 - Ct(M, 0.12, 0.61));
      return (Zt.monk.sample(G, H, g).lerp(d, X), [P * (1 - 0.17 * E), y - 0.054 * E, U + 0.046 * E, G, H]);
    }
    const N = s - 0.036 * 1670,
      R =
        y > 0.038
          ? bo(N, h + 13, 1 - Math.exp(-16 * (y - 0.038)))
          : y >= 0.002
            ? s - (y - 0.002) * 1670
            : y > -0.048
              ? bo(s, i, (0.002 - y) / 0.05)
              : y > -0.083
                ? bo(i, n, (-y - 0.048) / 0.035)
                : bo(n, r, (-y - 0.083) / 0.073),
      V = M < 0.12 ? Math.sign(z) * 153 : Ri((P * a) / 0.05, -153, 153),
      O = (c + V) / 1254,
      T = 1 - Ri(R, h + 9, h + 408) / 1254,
      D = Math.max(Ct(ra(V), 98, 151), Ct(y, 0.045, 0.134), 1 - Ct(M, 0.15, 0.65));
    Zt.skin.sample(O, T, g).lerp(d, D);
    const _ = e === 4 || e === 2 ? Ct(-y, 0.095, 0.162) : 0;
    return [P, y - 0.038 * _, U + 0.029 * _, O, T];
  });
}
function qu(e, t, o) {
  if (o < 0.073) return 0;
  const c = ra(e) - 0.05;
  return (1 - Ct(ra(c), 0.018, 0.037)) * (1 - Ct(ra(t - 0.002 - c * 0.105), 0.006, 0.018));
}
function Lu(e, t, o, c) {
  const s = o.sect === 'thieulam' && c !== !1 && Zt.monk,
    a = s ? 9 : gc[o.sect];
  if (!s && (!Zt.skin || a === void 0)) return null;
  const i = Se.geo('cinder/face/' + a + '/' + o.skin, () => ju(a, e.level, o.skin)),
    n = Se.part(i, e.p.M.t(16777215), { outline: !1 });
  ((n.userData.gloss = 0.24), Se.ptRaw(n, s ? Cs.monk : Cs.skin, 1, 0));
  const r = e.joint(t, [0, -0.001, 0]);
  return (e.p.eyes.push(r), (n.userData.blend = { joint: r, fn: qu }), t.add(n), n);
}
function Tu(e, t) {
  const o = [12, 20, 34][t],
    c = [12, 18, 28][t];
  return ri(o, c, (s, a, i) => {
    const n = (a - 0.5) * 2.91,
      r = bo(-1.11, 0.98, s / c),
      p = s / c,
      f = 0.446 * js(n) * Zo(r),
      l = 0.409 * js(r),
      d = 0.063 * Xe(f, 0.067) * Xe(l + 0.081, 0.117),
      h = 0.028 * Xe(ra(f) - 0.17, 0.134) * Xe(l - 0.049, 0.053),
      m = 0.428 * Zo(n) * Zo(r) + Zo(n) * (d + h),
      u = (e + 0.5 + 0.353 * js(n) * Zo(r * 0.84)) / 3,
      v = 0.047 + 0.913 * p;
    return (Zt.lacquer.sample(u, v, i), [f, l, m, u, v]);
  });
}
function Ru(e) {
  if (!(!Zt.lacquer || !e.p.maskJoints))
    for (const [t, o] of e.p.maskJoints.entries()) {
      const c = Se.geo('cinder/mask/' + t, () => Tu(t, e.level)),
        s = Se.part(c, e.p.M.t(16777215), { outline: !1 });
      ((s.userData.gloss = 0.38), Se.ptRaw(s, Cs.lacquer, 1, 0), o.clear(), o.add(s));
    }
}
const { cos: So, sin: zt, abs: Vu, PI: Ds } = Math,
  jt = (e, t) => Math.exp(-((e / t) ** 2)),
  pl = [
    [-0.161, 0.012, 0.012, 0.083],
    [-0.151, 0.054, 0.051, 0.059],
    [-0.135, 0.074, 0.075, 0.047],
    [-0.108, 0.099, 0.102, 0.017],
    [-0.092, 0.109, 0.119, 0.004],
    [-0.081, 0.11, 0.116, 0.003],
    [-0.069, 0.112, 0.122, 0.002],
    [-0.05, 0.116, 0.129, 0.001],
    [-0.037, 0.119, 0.132, 0],
    [-0.024, 0.124, 0.133, -0.001],
    [-0.004, 0.124, 0.136, -0.003],
    [0.011, 0.122, 0.134, -0.004],
    [0.025, 0.123, 0.137, -0.005],
    [0.042, 0.122, 0.139, -0.006],
    [0.073, 0.121, 0.137, -0.009],
    [0.102, 0.116, 0.13, -0.013],
    [0.135, 0.093, 0.104, -0.014],
    [0.153, 0.066, 0.073, -0.015],
    [0.169, 0.023, 0.023, -0.016],
    [0.171, 0.001, 0.001, -0.016],
  ];
function Cu(e, t) {
  const o = [],
    c = [],
    s = [],
    a = [],
    i = e ? 60 : 32;
  for (const [r, [p, f, l, d]] of pl.entries())
    for (let h = 0; h <= i; h++) {
      const m = (h / i - 0.5) * 2 * Ds,
        u = f * zt(m),
        v = Vu(u),
        g = Math.max(0, So(m)),
        y = jt(v - 0.051, 0.034) * jt(p - 0.005, 0.021),
        b = jt(v - 0.073, 0.047) * jt(p + 0.034, 0.029),
        w = jt(v - 0.053, 0.051) * jt(p - 0.032, 0.014),
        k = jt(v, 0.017) * jt(p + 0.024, 0.041),
        z = jt(v, 0.038) * jt(p + 0.084, 0.016),
        x = d + l * So(m) + g * (0.044 * k + 0.012 * b + 0.012 * w - 0.011 * y + 0.008 * z),
        M = jt(v - (0.036 + 0.39 * (-p - 0.041)), 0.007) * jt(p + 0.078, 0.043),
        P =
          0.675 +
          0.26 * g +
          g * (0.07 * b + 0.09 * w - 0.61 * y - 0.29 * z + 0.09 * k - (t ? 0.032 : 0.154) * M);
      if (
        (o.push(u * (t && p < 0 ? 0.91 : 1), p, x),
        s.push(P, P * (1 - 0.27 * z - 0.12 * b), P * (1 - 0.21 * z - 0.08 * b)),
        c.push(h / i, r / (pl.length - 1)),
        r && h)
      ) {
        const S = r * (i + 1) + h;
        a.push(S - i - 2, S - i - 1, S - 1, S - 1, S - i - 1, S);
      }
    }
  const n = new ye();
  return (
    n.setAttribute('position', new re(o, 3)),
    n.setAttribute('uv', new re(c, 2)),
    n.setAttribute('vcol', new re(s, 3)),
    n.setIndex(a),
    n.computeVertexNormals(),
    n
  );
}
function Iu(e, t, o, c) {
  const { level: s, oval: a, tip: i } = e,
    { skin: n, hair: r, fine: p, glow: f } = o,
    l = Lu(e, t, o, c);
  for (const m of Pe)
    (a(t, n, [m * 0.118, -0.016, -0.009], [0.022, 0.042, 0.021], 'hide', [0, 0, -m * 0.26]),
      s && a(t, 10970954, [m * 0.126, -0.013, 0.005], [0.01, 0.026, 0.008], 'hide', [0, 0, -m * 0.26]));
  if (l) return l;
  const d = Se.geo('winterFace/' + !!p, () => Cu(s === 2, p)),
    h = Se.part(d, e.p.M.t(n), { outline: !1 });
  ((h.userData.gloss = 0.24), t.add(h));
  for (const m of Pe) {
    const u = m * 0.048,
      v = e.joint(t, [u, 0.003, 0.121]);
    (v.rotation.set(0, m * 0.39, m * (p ? 0.165 : 0.107)),
      e.p.eyes.push(v),
      a(v, 2364700, [0, 0.001, -0.003], [0.036, 0.0104, 0.008]),
      a(v, o.mask ? f : 15261394, [0, 0, 0.001], [0.026, 0.0069, 0.005]),
      o.mask ||
        (a(v, 2364695, [0, 0.001, 0.006], [0.008, 0.007, 0.004]),
        s && a(v, [1.3, 1.17, 0.9], [-0.003, 0.003, 0.01], [0.0019, 0.0019, 0.0019])),
      i(
        t,
        r,
        [m * 0.013, p ? 0.027 : 0.022, 0.143],
        [m * 0.103, 0.031, 0.084],
        p ? 0.006 : 0.012,
        [m * 0.008, 0.006, 0.009],
        'fur',
        0.52,
        [0, 1, 0],
      ),
      s &&
        (i(
          t,
          n,
          [m * 0.009, -0.009, 0.141],
          [m * 0.103, 0.001, 0.087],
          0.009,
          [0, -0.006, 0.012],
          'hide',
          0.56,
          [0, 1, 0],
        ),
        a(t, 8603192, [m * 0.012, -0.047, 0.153], [0.005, 0.002, 0.004]),
        p ||
          (i(t, 10904912, [m * 0.065, -0.021, 0.129], [m * 0.091, -0.005, 0.091], 0.003, [0, -0.003, 0.001]),
          i(
            t,
            11757131,
            [m * 0.028, -0.052, 0.138],
            [m * 0.056, -0.096, 0.115],
            0.003,
            [0, -0.004, 0.003],
          ))));
  }
  for (const m of Pe)
    (i(
      t,
      p ? 11752787 : 10641746,
      [0, -0.08, 0.137],
      [m * 0.036, -0.084, 0.119],
      0.004,
      [0, 0.002, 0.005],
      'hide',
      0.9,
      [0, 1, 0],
    ),
      i(
        t,
        7616564,
        [0, -0.084, 0.139],
        [m * 0.036, -0.084, 0.119],
        0.002,
        [0, 0, 0.005],
        'hide',
        0.92,
        [0, 1, 0],
      ));
  return (
    a(t, p ? 13399666 : 11300438, [0, -0.089, 0.134], [0.023, 0.004, 0.005]),
    s &&
      (o.sect === 'caibang' || o.sect === 'thienvuong') &&
      (i(t, 11956315, [-0.091, 0.068, 0.087], [-0.071, 0.016, 0.108], 0.003, [0.003, 0, 0.009]),
      i(t, 12089698, [-0.061, -0.009, 0.121], [-0.047, -0.052, 0.128], 0.0024, [0, 0.003, 0.003])),
    h
  );
}
function Uu(e, t, o) {
  const { shape: c, tip: s } = e,
    { edge: a, dye: i, glow: n } = o;
  c(
    t,
    i,
    [
      [0, -0.18, 0.028, 0.028, 0.076],
      [0, -0.131, 0.028, 0.105, 0.117],
      [0, -0.076, 0.028, 0.122, 0.136],
      [0, -0.041, 0.028, 0.13, 0.154],
      [0, -0.03, 0.028, 0.13, 0.15],
    ],
    'plum',
    24,
  );
  for (const r of Pe)
    (c(
      t,
      a,
      [
        [0, -0.034, 0.184, 0.006],
        [r * 0.057, -0.036, 0.168, 0.007],
        [r * 0.097, -0.031, 0.133, 0.006],
        [r * 0.125, -0.021, 0.075, 0.006],
        [r * 0.13, -0.016, 0.014, 0.005],
      ],
      'iron',
      8,
      [0, 1, 0],
    ),
      s(
        t,
        ia,
        [0, -0.098, 0.165],
        [r * 0.119, -0.056, 0.065],
        0.007,
        [r * 0.028, 0, 0.031],
        'hide',
        0.6,
        [0, 1, 0],
      ),
      e.oval(t, n, [r * 0.073, -0.049, 0.155], [0.005, 0.01, 0.005]));
}
function _u(e, t, o) {
  const { hair: c, streak: s, dye: a, long: i } = o,
    { tip: n, oval: r, shape: p, ring: f } = e,
    l = o.armor,
    d = [9, 17, 27][e.level];
  r(t, l ? Jt : c, [0, 0.053, -0.044], [0.149, 0.156, 0.156], l ? 'iron' : 'fur', [-0.22, 0, 0]);
  for (let h = 0; h < d; h++) {
    const m = (h / (d - 1) - 0.5) * 4.55,
      u = zt(m),
      v = -So(m),
      g = i ? -0.524 - 0.151 * So(h * 5) : -0.139 - 0.092 * So(h * 2.8),
      y = l
        ? [u * 0.146, -0.124, v * 0.143 - 0.069]
        : [u * (0.163 + 0.034 * zt(h * 3)), g, v * 0.122 - 0.166 - 0.043 * So(h * 4)];
    p(
      t,
      h % 4 ? (l ? Jt : c) : l ? ge : s,
      [
        [u * 0.056, 0.181, v * 0.046 - 0.042, 0.027, 0.013],
        [u * 0.132, 0.119, v * 0.134 - 0.039, 0.045, 0.021],
        [u * 0.136, -0.004, v * 0.149 - 0.046, 0.039, 0.023],
        [u * 0.151, g * 0.61, v * 0.144 - (i ? 0.202 : 0.081), 0.032, 0.018],
        [...y, l ? 0.032 : 0.001, l ? 0.012 : 0.001],
      ],
      l ? 'iron' : 'fur',
      7,
      [v, 0, -u],
    );
  }
  if (l) {
    if (
      (f(t, Qe, [0, 0.065, -0.026], 0.144, 0.014, [Ds / 2, 0, 0], [1, 1.27, 1]),
      n(t, Qe, [0, 0.156, -0.143], [0, 0.039, 0.173], 0.032, [0, 0.064, 0.084], 'iron'),
      r(t, Qe, [0, 0.194, -0.049], [0.052, 0.059, 0.052], 'iron'),
      o.sect !== 'guard')
    )
      for (let h = -4; h <= 4; h++)
        p(
          t,
          h % 3 ? 9904411 : 14829092,
          [
            [0, 0.193, -0.047, 0.018],
            [h * 0.009, 0.324, -0.103, 0.034],
            [h * 0.019, 0.371, -0.257, 0.035],
            [h * 0.013, 0.281, -0.378, 0.027],
            [h * 0.017, 0.107 + h * 0.022, -0.43, 0],
          ],
          'fur',
          6,
        );
  } else
    for (const h of Pe) {
      for (let m = 0; m < 4; m++) {
        const u = h * (0.067 + m * 0.016);
        p(
          t,
          m === 3 ? s : c,
          [
            [u * 0.24, 0.172, 0.039, 0.038, 0.02],
            [u, 0.125, 0.107, 0.043, 0.024],
            [u * 1.2, 0.069, 0.115 - 0.013 * m, 0.035, 0.02],
            [u * 1.39, 0.019 - 0.042 * m, 0.089 - 0.014 * m, 0.001],
          ],
          'fur',
          7,
        );
      }
      if (e.level)
        for (let m = 0; m < 7; m++) {
          const u = h * (0.09 + m * 0.007),
            v = 0.059 - m * 0.006;
          p(
            t,
            m % 3 ? c : s,
            [
              [u * 0.8, 0.152, v, 0.006],
              [u, 0.102, v + 0.031, 0.012, 0.006],
              [u * 1.135, 0.054, v + 0.02, 0.008, 0.007],
              [u * 1.106, -0.059, v + 0.003, 0.009, 0.003],
              [u * 1.304, -0.19 + 0.061 * zt(m * 3), v - 0.025, 0],
            ],
            'fur',
            5,
          );
        }
    }
  if (o.knot) {
    r(t, c, [0, 0.201, -0.107], [0.078, 0.085, 0.084], 'fur');
    for (let h = 0; h < 3; h++) f(t, h === 1 ? a : Qe, [0, 0.186 + h * 0.011, -0.091], 0.08, 0.008);
    (e.tube(t, Qe, [-0.139, 0.197, -0.098], [0.139, 0.221, -0.098], 0.006),
      r(t, o.glow, [0.142, 0.221, -0.098], [0.016, 0.016, 0.016]));
  }
  if (i && !l) {
    const h = e.joint(t, [0, 0.166, -0.133]);
    for (const m of Pe)
      p(
        h,
        m === -1 ? a : s,
        [
          [0, 0, 0, 0.019, 0.007],
          [m * 0.066, 0.015, -0.067, 0.021, 0.008],
          [m * 0.112, -0.037, -0.148, 0.024, 0.009],
          [m * 0.125, -0.139, -0.21, 0.024, 0.008],
          [m * 0.16, -0.299, -0.24, 0.021, 0.007],
          [m * 0.19, -0.376, -0.281, 0.014, 0.006],
          [m * 0.213, -0.46 + m * 0.073, -0.26, 0, 0],
        ],
        'hide',
      );
    e.animate((m) => {
      const u = m.time ? m.time * 3 + m.seed : 0;
      h.rotation.set(-0.066 * zt(u) + 0.52 * m.run, 0.24 * zt(u * 0.66), 0.21 * So(u));
    });
  }
}
function Vi(e, t, o, c) {
  const s = e.level === 2 ? 19 : 9,
    a = c > 0.2;
  for (let i = -s; i <= s; i++) {
    const n = i / s,
      r = n * 0.083,
      p = 0.126 - 0.053 * n * n,
      f = c * (0.9 - n * n * 0.64 + 0.129 * zt(i * 5)),
      l = [r * 0.51 + 0.013 * zt(i * 3), -0.168 - f, 0.154 + 0.016 * zt(i * 3)],
      d = i % 4 ? o : a ? 13879477 : 5653047,
      h = 0.106 / s;
    e.shape(
      t,
      d,
      [
        [r, -0.111 + 0.031 * n * n, p - 0.023, h * 0.13],
        [r, -0.14 + 0.024 * n * n, p - 0.006, h, 0.006, 0.69],
        [r * 0.886, -0.171 + 0.012 * n * n, p + 0.008, h, 0.009, 0.79],
        [r * 0.763 + 0.005 * zt(i), -0.171 - f * 0.47, p + 0.024, h * 0.69, 0.006],
        [...l, 0, 0],
      ],
      'fur',
      6,
    );
  }
  if (a)
    for (const i of Pe)
      for (let n = 0; n < 4; n++) {
        const r = n * 0.0027;
        e.shape(
          t,
          n ? o : 12100751,
          [
            [i * 0.012, -0.063 - r, 0.132, 0.003],
            [i * 0.036, -0.067 - r, 0.134, 0.006],
            [i * 0.057, -0.081 - r, 0.123, 0.006],
            [i * 0.075, -0.112 - r, 0.118, 0.004],
            [i * (0.081 + n * 0.004), -0.162 - r, 0.139, 0],
          ],
          'fur',
          6,
          [0, 1, 0],
        );
      }
}
function ul(e, t, o, c) {
  const s = e.p,
    a = s.head,
    { oval: i, ring: n } = e;
  if (o === 'thanhthanh') {
    if ((Ru(e), a.scale.set(0.334, 0.457, 0.404), (a.position.y = 0.189), !s.anchors.lamp))
      for (const r of Pe) {
        const p = e.joint(a, [r * 0.316, 0.236, -0.051]);
        (e.shape(
          p,
          2520689,
          [
            [0, 0, 0, 0.051],
            [r * 0.154, 0.28, -0.014, 0.082],
            [r * 0.231, 0.421, -0.251, 0.058],
            [r * 0.295, 0.413, -0.561, 0.036],
            [r * 0.412, 0.116, -0.978, 0],
          ],
          'fur',
        ),
          e.tip(p, Qe, [0, 0, 0], [r * 0.253, 0.432, -0.233], 0.021, [r * 0.043, 0.044, 0.091], 'iron'));
        for (let f = 0; f < 3; f++)
          i(p, f === 1 ? Qe : 12330004, [r * 0.071, 0.132 * f - 0.066, 0.059], [0.074, 0.077, 0.073]);
        e.animate((f) => {
          p.rotation.x = 0.061 * zt((f.time ? f.time + f.seed : 0) * 4 + r) + 0.32 * f.run;
        });
      }
    return;
  }
  if (
    (a.clear(),
    (s.eyes.length = 0),
    a.position.set(0, 0.193, 0.025),
    a.scale.setScalar(t.fine ? 1 : 1.025),
    o === 'thieulam' && (a.scale.set(0.924, 0.769, 0.903), a.position.set(0, 0.174, 0.012)),
    (s.headTop = Iu(e, a, t, c)),
    t.mask && Uu(e, a, t),
    o !== 'thieulam' && _u(e, a, t),
    (o === 'vodang' || o === 'elder') && Vi(e, a, 12825502, 0.228),
    (o === 'arms' || o === 'captain') && Vi(e, a, t.streak, 0.12),
    o === 'elder' && cl(e, a),
    o === 'book' &&
      (e.shape(
        a,
        2104363,
        [
          [0, 0.046, -0.009, 0.15],
          [0, 0.117, -0.016, 0.159],
          [0, 0.243, -0.036, 0.142],
          [0, 0.267, -0.034, 0.133],
          [0, 0.269, -0.034, 0],
        ],
        'hide',
        14,
      ),
      n(a, ge, [0, 0.113, -0.017], 0.157, 0.008),
      i(a, 3246204, [0, 0.105, 0.14], [0.029, 0.029, 0.015], 'iron')),
    o === 'thieulam')
  )
    for (let r = 0; r < 6; r++) {
      const p = Math.floor(r / 2);
      i(
        a,
        8471603,
        [r % 2 ? 0.022 : -0.022, [0.115, 0.134, 0.151][p], [0.108, 0.093, 0.068][p]],
        [0.007, 0.006, 0.007],
      );
    }
  if (o === 'caibang') cl(e, a);
  else if (o === 'thienvuong') Vi(e, a, 3418409, 0.076);
  else if (t.fine && o !== 'herb') {
    const r = o === 'ngudoc',
      p = o === 'hoason';
    if (r) {
      for (let f = 0; f < 3; f++)
        n(a, Ss, [0, 0.074 + f * 0.038, -0.026], 0.163 - f * 0.009, 0.013, [Ds / 2, 0, 0], [1, 1.15, 1]);
      for (const f of Pe)
        e.shape(
          a,
          Ss,
          [
            [0, 0.114, 0.048, 0.047],
            [f * 0.158, 0.146, 0.017, 0.052],
            [f * 0.232, 0.203, -0.015, 0.045],
            [f * 0.256, 0.29, -0.043, 0.026],
            [f * 0.213, 0.349, -0.064, 0],
          ],
          'iron',
        );
    }
    for (const f of Pe) {
      const l = f * (r ? 0.157 : 0.129);
      for (let h = 0; h < 6; h++)
        i(
          a,
          h === 5 ? 6342068 : t.edge,
          [l, -0.003 - 0.026 * h, 0.045],
          h === 5 ? [0.011, 0.027, 0.013] : [0.006, 0.014, 0.006],
          'iron',
        );
      const d = r ? 5 : f === 1 ? 3 : 1;
      for (let h = 0; h < d; h++) {
        const m = h * 0.031,
          u = 0.097 + 0.028 * zt(h * 1.28),
          v = 0.078 - 0.015 * h;
        for (let g = 0; g < 5; g++) {
          const y = g * Ds * 0.4;
          i(
            a,
            r ? Ss : p ? 14247031 : Us,
            [l + f * m + 0.022 * zt(y), u + 0.022 * So(y), v],
            [0.014, 0.023, 0.01],
            'hide',
            [0, f * 0.3, -y],
          );
        }
        i(a, r ? 2921335 : Qe, [l + f * m, u, v + 0.012], [0.011, 0.011, 0.009], 'iron');
      }
    }
  }
}
const { PI: aa, sin: Ne, cos: it, abs: yc, max: li, min: Tr } = Math,
  Fo = 2 * aa,
  Vn = ie.smoothstep,
  Lt = (e, t) => Math.exp(-((e / t) ** 2)),
  qs = 11375215,
  Ls = 5454377,
  Rr = 7356710,
  Nu = { saffron: [0, 0, 12617281], kasaya: [0.5, 0.5, 10827298], edging: [0.5, 0, 9058598] };
function Cn(e, t, o, c, s, a, i) {
  const [n, r, p] = Nu[c],
    f = [0.43, 0.7, 1][e.level],
    l = li(2, Math.round(a * f)),
    d = Se.geo('cinder/monk/' + o, () =>
      ri(Math.round(s * f), l, (m, u, v) => {
        const g = m / l,
          [y, b, w, k = 1, z = u, x = g] = i(u, g),
          M = n + 0.01 + 0.48 * z,
          P = r + 0.01 + 0.48 * x;
        return (Zt.monk ? Zt.monk.sample(M, P, v) : v.setHex(p), v.multiplyScalar(k), [y, b, w, M, P]);
      }),
    ),
    h = Se.part(d, e.p.M.t(16777215), { outline: !1 });
  return ((h.userData.gloss = 0.18), Zt.monk && Se.ptRaw(h, Cs.monk, 1, 0), t.add(h), h);
}
function Ou(e, t) {
  const { p: o, level: c } = e,
    s = new et(t),
    a = [
      [-0.02, 0.199, 0.129],
      [0.119, 0.207, 0.136],
      [0.169, 0.222, 0.141],
      [0.221, 0.247, 0.147],
      [0.236, 0.265, 0.151],
      [0.256, 0.271, 0.16],
      [0.29, 0.283, 0.166],
      [0.334, 0.292, 0.162],
      [0.371, 0.288, 0.158],
      [0.405, 0.278, 0.147],
      [0.436, 0.247, 0.13],
      [0.46, 0.198, 0.108],
      [0.473, 0.15, 0.1],
      [0.497, 0.105, 0.093],
      [0.535, 0.09, 0.081],
      [0.593, 0.075, 0.073],
    ],
    i = Se.geo('cinder/monk/chest', () =>
      ri([24, 40, 72][c], a.length - 1, (r, p, f) => {
        const [l, d, h] = a[r],
          m = (p - 0.5) * Fo,
          u = d * Ne(m),
          v = yc(u),
          g = li(0, it(m)),
          y = Lt(v - 0.135, 0.104) * Lt(l - 0.328, 0.079),
          b = Lt(v, 0.018) * Lt(l - 0.31, 0.126),
          w = Lt(l - 0.408 - v * 0.134, 0.012) * Lt(v - 0.119, 0.105),
          k = Lt(l - 0.239, 0.016) * Lt(v - 0.13, 0.097),
          z = Lt(v - 0.063, 0.069) * (Lt(l - 0.19, 0.03) + Lt(l - 0.109, 0.03)),
          x = h * it(m) + g * (0.064 * y - 0.017 * b + 0.014 * w - 0.012 * k + 0.018 * z);
        return (
          f.copy(s).multiplyScalar(0.71 + g * (0.425 * y - 0.35 * b + 0.21 * w - 0.39 * k + 0.252 * z)),
          [u, l, x + 0.036 * Vn(l, 0.443, 0.542), p, l]
        );
      }),
    ),
    n = Se.part(i, o.M.t(16777215), { outline: !1 });
  ((n.userData.gloss = 0.24),
    (n.userData.blend = { joint: o.neck, fn: (r, p) => Vn(p, 0.43, 0.55) }),
    Se.ptRaw(n, 'leather', [3, 1], 0.052),
    o.torso.add(n),
    e.tip(
      o.torso,
      10183239,
      [-0.229, 0.329, 0.145],
      [-0.143, 0.387, 0.161],
      0.0023,
      [0.002, 0.001, 0.031],
      'skin',
      0.49,
    ));
}
function Wu(e) {
  const { p: t, ring: o, shape: c, oval: s } = e;
  function a(n, r) {
    const p = (n - 0.5) * Fo,
      f = Ne(p),
      l = it(p),
      h = -0.018 + (Tr(0.473, li(0.053, 0.239 + 0.339 * f)) + 0.018) * r,
      m = Ne(51 * n + 6 * r + 0.51 * Ne(57 * n)),
      u = 0.219 + 0.09 * Vn(h, 0.032, 0.299) + 0.011 * m,
      v = 0.17 + 0.084 * Lt(h - 0.316, 0.122) + 0.013 * m;
    return [u * f, h, v * l, 0.79 + 0.46 * m, n, 0.73 * r + 0.197 * n];
  }
  (Cn(e, t.torso, 'wrap', 'kasaya', 64, 18, a),
    Cn(e, t.torso, 'binding', 'edging', 72, 6, (n, r) => {
      const [p, f, l] = a(n, 1);
      return [p * 1.036, f - (1 - r) * 0.049, l * 1.047, 1, n, 0.102 + 0.79 * r];
    }));
  const i = [0.158, 0.367, 0.227];
  (o(t.torso, ge, i, 0.043, 0.011, [0.13, 0.31, -0.3]),
    o(t.torso, Qe, [0.159, 0.369, 0.233], 0.044, 0.004, [0.13, 0.31, -0.3]),
    c(
      t.torso,
      10763303,
      [
        [0.23, 0.46, 0.091, 0.028],
        [0.189, 0.409, 0.171, 0.027],
        [0.163, 0.401, 0.243, 0.015],
        [0.126, 0.331, 0.261, 0.019],
        [0.098, 0.311, 0.272, 0.019],
        [0.093, 0.26, 0.262, 0.047],
        [0.081, 0.236, 0.252, 0.031],
      ],
      'hemp',
      10,
      [1, 0.628, 0],
    ),
    s(t.torso, Qe, [0.19, 0.42, 0.179], [0.012, 0.014, 0.009], 'iron'),
    e.tube(t.torso, ge, [0.089, 0.334, 0.274], [0.137, 0.311, 0.276], 0.007));
}
function Hu(e) {
  const { p: t, oval: o, shape: c } = e,
    s = [];
  for (let a = 0; a <= 13; a++) {
    const i = (a * aa) / 13,
      n = Ne(i),
      r = i - 0.103 * Ne(2 * i),
      p = 0.162 * it(r) - 0.047 * n,
      f = 0.482 - 0.217 * Ne(r),
      l = 0.064 + 0.211 * Ne(r);
    (s.push([p, f, l, 0.009]),
      o(t.torso, a % 3 === 1 ? 6304285 : Rr, [p, f, l], [0.031, 0.029, 0.031], 'bone'));
  }
  c(t.torso, Ls, s, 'hide', 6, [0, 0, 1]);
  for (let a = 1; a < 10; a++) {
    const i = (aa * a) / 10;
    o(t.torso, Rr, [0.173 * it(i), 0.481 + 0.021 * Ne(i), 0.065 - 0.203 * Ne(i)], [0.03, 0.03, 0.03], 'bone');
  }
}
function Du(e) {
  const { p: t, ring: o, shape: c } = e,
    s = e.joint(t.rig, [0, 0.01, 0]),
    a = e.joint(t.rig);
  (a.scale.set(0.725, 1, 0.955), s.scale.set(0.778, 1.264, 0.871));
  function i(n, r, p) {
    const f = (n - 0.5) * Fo,
      l = it(f),
      d = Ne(f),
      h = Ne(57 * n + 0.73 * Ne(f + 3 * r) + 0.33 * Ne(f * 5)),
      m = 0.237 + (1 - r) * (0.113 + 0.017 * h) + (p ? 0 : 0.02),
      u = p ? 0.407 + 0.011 * Ne(f * 9) - 0.031 * d : 0.279 - 0.11 * Ne(f - 0.098),
      v = m * (0.849 + 0.49 * d * d * (1 - r));
    return [d * m, -u * (1 - r), l * v, 0.77 + h * 0.367];
  }
  for (const n of Pe) {
    let p = function (f, l, d, h) {
      const m = Cn(e, s, f + n, l, 40, d, (u, v) => {
        const g = (n < 0 ? 0 : 0.466) + 0.534 * u,
          [y, b, w, k, z = g, x = v] = h(g, v);
        return [y, b, w + n * 0.009 * it((g - 0.5) * Fo), k, z, x];
      });
      m.userData.blend = { joint: r, fn: (u, v) => Vn(-v, 0.025, 0.183) };
    };
    const r = n < 0 ? t.hipR : t.hipL;
    (p('skirt', 'saffron', 12, (f, l) => i(f, l, !0)),
      p('apron', 'kasaya', 14, (f, l) => {
        const [d, h, m, u] = i(f, l, !1);
        return [
          d,
          h,
          m,
          u,
          0.5 + 0.325 * Ne(aa * (f - 0.5)) + 0.089 * (1 - l),
          0.19 + 0.614 * l - 0.17 * it(aa * f),
        ];
      }),
      p('hem', 'edging', 5, (f, l) => {
        const [d, h, m] = i(f, 0, !1);
        return [d * 1.025, h + 0.035 * l, m * 1.029, 1, f, 0.115 + 0.781 * l];
      }));
  }
  (e.animate((n) => {
    s.rotation.set(0.023 * n.run, 0.044 * n.run * it(n.runPh), 0.011 * Ne(n.time * 3));
  }),
    c(
      a,
      Ls,
      [
        [0, -0.057, 0, 0.283, 0.219],
        [0, -0.04, 0, 0.293, 0.225],
        [0, 0.012, 0, 0.284, 0.218],
        [0, 0.054, 0, 0.271, 0.211],
      ],
      'hemp',
      32,
    ));
  for (let n = 0; n < 3; n++)
    o(
      a,
      n % 2 ? 4730914 : 6309175,
      [0, 0.031 - 0.031 * n, 0],
      0.278,
      0.019,
      [aa / 2 + 0.032, n % 2 ? 0.057 : -0.057, 0.057],
      [1, 0.788, 1],
    );
  for (const n of Pe)
    o(a, 9859913, [0, n * 0.013, 0.002], 0.299, 0.011, [aa / 2 - 0.025, n * 0.043, 0.082], [1, 0.801, 1]);
  o(a, qs, [0.109, 0.002, 0.243], 0.028, 0.012, [0.11, 0.37, -0.71], [1, 0.701, 1]);
  for (const n of Pe) {
    const r = e.joint(a, [0.104, 0.011, 0.247]);
    c(
      r,
      n < 0 ? Ls : qs,
      [
        [0, 0, 0, 0.015],
        [n * 0.024, -0.12, 0.021, n < 0 ? 0.032 : 0.01],
        [n * 0.032, -0.27, 0.036, n < 0 ? 0.034 : 0.01],
        [n * 0.026, -0.354, 0.041, n < 0 ? 0.027 : 0.01],
      ],
      'hemp',
    );
    for (let p = -3; p <= 3; p++)
      e.tip(
        r,
        n < 0 ? Ls : qs,
        [n * 0.026 + p * 0.003, -0.337, 0.04],
        [n * 0.029 + 0.009 * p, -0.418 - 0.019 * it(p), 0.059],
        0.006,
        [0, 0, 0.005],
        'hemp',
      );
    e.animate((p) => {
      const f = li(0, -t.hipL.rotation.x, -t.hipR.rotation.x);
      r.rotation.set(
        -0.101 - 0.63 * f,
        0.09 * Ne(p.time * 2),
        0.081 * Ne(p.time * 3 + n) + 0.14 * p.run * it(p.runPh),
      );
    });
  }
}
function wc(e, t, o, c, s, a, i, n) {
  const r = [9, 13, 19][e.level];
  for (let p = 0; p < 8; p++) {
    const f = a - i * p,
      l = n * (p === 7 ? -0.79 : 1),
      d = [];
    for (let h = 0; h <= r; h++) {
      const m = (Fo * h) / r;
      d.push([
        f * Ne(m),
        c - p * s + l * Ne(m + 0.51 * o + p * 0.51),
        f * it(m),
        s * 0.84,
        0.006,
        0.74 + 0.13 * it(m * 2 + p),
      ]);
    }
    e.shape(t, p % 3 === 0 ? 9466970 : 11571824, d, 'hemp', 6, [0, 1, 0]);
  }
}
function Eu(e, t, o, c, s) {
  const { shape: a } = e;
  (o.scale.setScalar(1), (c.position.y = -0.15 * s));
  const i = e.joint(o),
    n = e.joint(c);
  for (const p of [i, n]) p.scale.set(0.765, s, 0.864);
  (a(
    i,
    4667182,
    [
      [0, 0.034, 0, 0.111],
      [0, -0.068, 0, 0.124],
      [0, -0.124, 0.003, 0.109],
      [0, -0.15, 0.004, 0.107],
    ],
    'hemp',
    16,
  ),
    a(
      n,
      4733231,
      [
        [0, 0.036, 0, 0.089],
        [0, 0.009, 0.005, 0.114],
        [0, -0.011, 0, 0.117],
        [0, -0.017, -0.003, 0.104],
        [0, -0.022, 0, 0.126],
        [0, -0.034, -0.005, 0.111],
        [0, -0.039, 0, 0.117],
        [0, -0.048, 0, 0.081],
      ],
      'hemp',
      16,
    ),
    a(
      n,
      7823434,
      [
        [0, -0.031, 0, 0.09],
        [0, -0.064, -0.008, 0.093],
        [0, -0.155, -0.003, 0.067],
      ],
      'hemp',
      13,
    ),
    wc(e, n, t, -0.048, 0.0137, 0.097, 0.0039, 0.007));
  const r = e.joint(c, [0, -0.15 * s, 0]);
  ((e.p.anchors[t < 0 ? 'ankleR' : 'ankleL'] = r),
    a(
      r,
      4337700,
      [
        [0, -0.095, 0.025, 0.064, 0.123],
        [0, -0.093, 0.025, 0.078, 0.14],
        [0, -0.077, 0.025, 0.08, 0.142],
        [0, -0.074, 0.025, 0.072, 0.135],
      ],
      'hide',
      19,
    ),
    a(
      r,
      7491897,
      [
        [0, -0.076, 0.024, 0.077, 0.141],
        [0, -0.057, 0.025, 0.078, 0.139],
        [0, -0.04, 0.021, 0.077, 0.128],
        [0, -0.019, 0.003, 0.068, 0.094],
        [0, 0.027, -0.012, 0.062, 0.069],
      ],
      'hemp',
      19,
    ));
  for (let p = 0; p < 3; p++)
    e.tip(
      r,
      qs,
      [-0.072, -0.049, 0.029 * p],
      [0.069, -0.049, 0.031 * p],
      0.01,
      [0, 0.067 - p * 0.013, 0.016],
      'hemp',
      0.43,
      [0, 0, 1],
    );
  e.animate((p) => {
    const f = 1 - p.run * 0.62;
    r.rotation.set(-f * (o.rotation.x + c.rotation.x), t * 0.189, -f * o.rotation.z);
  });
}
function Bu(e, t, o, c) {
  const { oval: s, shape: a } = e;
  s(t, c, [o * 0.008, 0.001, 0], [0.058, 0.042, 0.069], 'skin');
  for (let i = 0; i < 4; i++) {
    const n = (1.5 - i) * 0.031,
      r = -0.04 + 0.004 * yc(i - 1);
    (a(
      t,
      c,
      [
        [o * 0.031, 0.017, n, 0.013],
        [o * 0.045, r + 0.02, n, 0.017],
        [o * 0.036, r, n, 0.017],
        [o * 0.013, r - 0.009, n, 0.016],
        [-o * 0.024, r - 0.009, n, 0.016],
        [-o * 0.044, r + 0.003, n, 0.015],
        [-o * 0.045, r + 0.029, n, 0.013],
        [-o * 0.024, r + 0.036, n, 0.004],
      ],
      'skin',
      10,
      [0, 0, 1],
    ),
      s(t, c, [o * 0.03, r + 0.002, n], [0.02, 0.016, 0.017], 'skin'));
  }
  a(
    t,
    c,
    [
      [0, 0.03, 0.032, 0.018],
      [-o * 0.041, 0.013, 0.052, 0.024],
      [-o * 0.059, -0.016, 0.046, 0.022],
      [-o * 0.054, -0.032, 0.018, 0.017],
      [-o * 0.048, -0.029, 0.006, 0.004],
    ],
    'skin',
    11,
  );
}
function Qu(e, t, o, c, s) {
  const { shape: a, oval: i, ring: n } = e;
  if (
    (t < 0
      ? (a(
          o,
          s,
          [
            [0.047, 0.062, 0, 0],
            [0.028, 0.054, 0, 0.042],
            [0.016, 0.043, 0, 0.068],
            [0.005, 0.017, 0, 0.095],
            [-0.006, -0.027, 0, 0.107, 0.107],
            [0, -0.087, -0.003, 0.087, 0.094],
            [0.004, -0.134, 0.002, 0.079, 0.093],
            [0, -0.181, 0, 0.071],
            [0, -0.238, 0, 0.067],
            [0, -0.27, 0, 0.041],
          ],
          'skin',
          21,
        ),
        i(o, s, [-0.007, -0.123, 0.043], [0.069, 0.087, 0.062], 'skin', [0.155, 0, -0.02]))
      : (a(
          o,
          12154417,
          [
            [0, 0.047, 0, 0.041],
            [0, 0.027, 0, 0.091],
            [0, -0.049, 0, 0.129],
            [0, -0.088, 0, 0.104],
            [0, -0.124, 0.009, 0.121],
            [0, -0.176, 0, 0.108],
            [0, -0.177, 0, 0.054, 0.054, 0.38],
            [0, -0.192, 0, 0],
          ],
          'hemp',
          18,
        ),
        n(o, 5587254, [0, -0.156, 0], 0.111, 0.022),
        Cn(e, o, 'cape', 'kasaya', 36, 11, (r, p) => {
          const f = r * Fo,
            l = (0.149 + 0.009 * it(5 * f + 2 * p)) * (1 - 0.997 * p ** 4);
          return [
            Ne(f) * l - 0.044 * p * p,
            -0.093 + 0.195 * p,
            it(f) * l,
            0.89 + 0.31 * it(f * 5),
            r,
            0.59 * p + 0.14,
          ];
        }),
        Cn(e, o, 'capeTrim', 'edging', 36, 6, (r, p) => {
          const f = r * Fo,
            l = 0.154 + 0.009 * it(f * 5);
          return [l * Ne(f), -0.102 + 0.036 * p, l * it(f), 1, r, 0.105 + 0.791 * p];
        })),
    a(
      c,
      s,
      [
        [0, 0.065, 0, 0],
        [0, 0.052, 0, 0.045],
        [0, 0.023, -0.007, 0.068],
        [0, -0.008, -0.008, 0.079],
        [0, -0.043, 0, 0.084],
        [0, -0.104, 0, 0.072],
        [0, -0.197, 0, 0.046],
        [0, -0.238, 0, 0.047],
      ],
      'skin',
      16,
    ),
    wc(e, c, t, -0.061, 0.0194, 0.087, 0.0049, 0.015),
    t > 0)
  )
    for (let r = 0; r < 13; r++) {
      const p = (Fo * r) / 13;
      i(c, Rr, [0.084 * Ne(p), -0.13 + 0.015 * Ne(p), 0.084 * it(p)], [0.019, 0.019, 0.019], 'bone');
    }
}
function Yu(e, t, o, c) {
  const { p: s } = e,
    { skin: a } = t,
    i = 3.24;
  ((o.pelvisY = 0.06 + 0.33 * i + 0.007),
    s.torso.scale.set(0.803, 1.09, 0.835),
    s.neck.scale.set(1, 1 / 1.09, 1),
    (o.rest = Se.K(
      { LRZ: 0.142, LLZ: 0.174, LRX: -0.105, LLX: -0.047, KR: 0.194, KL: 0.153, BY: -0.012 },
      o.rest,
    )),
    Ou(e, a),
    Wu(e),
    Du(e),
    Hu(e));
  for (const n of Pe) {
    const [r, p, f, l, d] =
      n < 0 ? [s.shR, s.elR, s.handR, s.hipR, s.kneeR] : [s.shL, s.elL, s.handL, s.hipL, s.kneeL];
    ((r.position.x = n * 0.268),
      r.scale.set(1, 1, 1),
      (l.position.x = n * 0.096),
      (p.position.y = -0.247),
      (f.position.y = -0.242),
      (p.scale.y = 1.145),
      (r.scale.y = 1.085),
      Qu(e, n, r, p, a),
      Bu(e, f, n, a),
      Eu(e, n, l, d, i));
  }
  if (
    c === 'con' &&
    ((o.rest = Se.K(
      { SRX: 0.126, SRZ: 0.279, ERX: -0.16, SLX: 0.06, SLZ: 0.217, ELX: -0.183, WR: -0.463 },
      o.rest,
    )),
    s.weaponR)
  ) {
    s.weaponR.scale.set(0.586, 0.956, 0.586);
    for (const n of s.weaponR.children)
      n.isMesh && n.userData.gloss === 1 && ((n.material = s.M.t(5850680)), (n.userData.gloss = 0.8));
    e.animate((n) => {
      const r = n.act ? Tr(n.actT / n.actDur, 1) : 0,
        p = (1 - n.run) * (1 - Vn(Tr(r, 1 - r), 0, 0.15)) * (1 - n.deadAmt);
      (s.weaponR.rotateZ(-0.866 * p),
        s.weaponR.position.set(0, -0.226 * p, 0).applyQuaternion(s.weaponR.quaternion));
    });
  }
}
const { PI: Wt, sin: rt, cos: Nt } = Math,
  Es = 8660793,
  xc = 13290434,
  Xu = 6796702,
  Uo = 11493947;
function Da(e, t, o, c, s, a = 0.68) {
  const { p: i, tip: n, shape: r, level: p } = e,
    f = [12, 23, 34][p],
    l = [];
  for (let d = 0; d <= f; d++) {
    const h = a + (d * (2 * Wt - 2 * a)) / f,
      m = rt(h),
      u = Nt(h),
      v = 0.431 - 0.079 * u,
      g = c * 0.748,
      y = [m * g, v, u * g * 0.78 - 0.031];
    l.push([...y, 0.082, 0.081]);
    const b = s * (0.81 + 0.21 * rt(d * 3.39) + 0.27 * Nt(d * 2.43)),
      w = 0.052 * rt(d * 4.7);
    if (
      (n(
        i.torso,
        d % 4 === 1 ? o : t,
        y,
        [m * c * 1.17 + u * w, v - b, u * c * 0.86 - 0.103 - m * w],
        0.054,
        [m * 0.066, 0.041, u * 0.061],
        'fur',
        0.56,
        [u, 0, -m],
      ),
      p)
    ) {
      const k = c * (1.142 + 0.076 * rt(d * 3.7));
      n(
        i.torso,
        d % 3 ? o : t,
        [m * g * 0.83, v + 0.069, u * g * 0.72 - 0.034],
        [m * k + w * u, v - b * 0.49 + 0.039 * Nt(d * 4), u * k * 0.78 - 0.076 - m * w],
        0.035,
        [m * 0.048, 0.056, u * 0.062],
        'fur',
        0.43,
        [u, 0, -m],
      );
    }
  }
  r(i.torso, t, l, 'fur', 10, [0, 1, 0]);
}
function Ku(e) {
  const { p: t, ring: o, shape: c, tube: s, oval: a } = e,
    i = e.joint(t.handL, [0, -0.054, 0.047]);
  o(i, ge, [0, -0.054, 0], 0.076, 0.009, [0, 0, 0]);
  const n = e.joint(i, [0, -0.131, 0]);
  c(
    n,
    [3.25, 1.02, 0.196],
    [
      [0, 0, 0, 0.078],
      [0, -0.064, 0, 0.116],
      [0, -0.2, 0, 0.117],
      [0, -0.252, 0, 0.085],
    ],
    'hide',
    10,
  );
  for (const r of [0, -0.252]) {
    const p = r ? 1 : -1;
    (c(
      n,
      Jt,
      [
        [0, r + 0.052 * p, 0, 0.018],
        [0, r, 0, 0.122],
        [0, r - 0.019 * p, 0, 0.116],
        [0, r - 0.031 * p, 0, 0.061],
      ],
      'iron',
      12,
    ),
      o(n, ge, [0, r, 0], 0.119, 0.012));
  }
  for (let r = 0; r < 6; r++) {
    const p = (r * Wt) / 3,
      f = 0.115 * rt(p),
      l = 0.115 * Nt(p);
    s(n, ia, [f, 0, l], [f, -0.25, l], 0.011);
  }
  if (e.level) for (const r of [-0.071, -0.179]) o(n, ge, [0, r, 0], 0.114, 0.006);
  (a(n, ge, [0, -0.307, 0], [0.017, 0.029, 0.017], 'iron'),
    e.tip(n, Es, [0, -0.309, 0], [0, -0.445, -0.042], 0.029),
    e.anchor('lantern', n, [0, -0.121, 0]),
    e.animate((r) => {
      const p = r.time ? r.time + r.seed : 0;
      (i.rotation.set(-t.elL.rotation.x - t.shL.rotation.x - t.torso.rotation.x - 0.12, 0, -t.shL.rotation.z),
        n.rotation.set(0.099 * rt(1.65 * p), 0.18 * Nt(p * 0.83), 0.058 * rt(p * 1.65 + 0.72)));
    }));
}
function Gu(e, t) {
  const { p: o, shape: c, tip: s, oval: a, ring: i } = e,
    n = o.head;
  if (t.sect === 'captain') {
    Da(e, 7628381, 11838094, 0.384, 0.177, 1.02);
    for (const f of Pe) {
      for (let l = 0; l < 4; l++) {
        const d = 0.026 + l * 0.031;
        s(
          n,
          l % 2 ? ge : Qe,
          [f * 0.103, d, 0.102],
          [f * (0.262 - l * 0.022), d + 0.056 + l * 0.045, -0.168],
          0.037,
          [f * 0.049, 0.024, 0.029],
          'iron',
          0.48,
          [0, 1, 0],
        );
      }
      (a(n, Es, [f * 0.128, 0.066, 0.106], [0.022, 0.032, 0.018], 'iron'),
        i(o.torso, Qe, [f * 0.197, 0.339, 0.176], 0.048, 0.013, [0, 0, 0]));
      for (let l = 0; l < 7; l++) {
        const d = l / 7;
        a(
          o.torso,
          ge,
          [f * 0.194 * (1 - d), 0.338 - 0.128 * rt((d * Wt) / 2), 0.187 + 0.037 * d],
          [0.016, 0.014, 0.014],
          'iron',
        );
      }
    }
    const p = e.joint(o.torso, [0, 0.397, -0.126]);
    for (let f = -3; f <= 3; f++) {
      const l = f * 0.112,
        d = -1.012 + 0.197 * l * l + 0.058 * Nt(f * 2.3);
      (c(
        p,
        f % 2 ? 7872551 : 10561318,
        [
          [l * 0.73, 0, 0, 0.097, 0.025],
          [l * 0.97, -0.21, -0.155, 0.092, 0.045],
          [l * 1.15, -0.682, -0.29, 0.12, 0.056],
          [l * 1.38, d, -0.384 + 0.062 * rt(f * 4), 0.092, 0.026],
          [l * 1.36, d - 0.025, -0.392, 0.025, 0.01],
        ],
        'damask',
        9,
      ),
        s(
          p,
          Qe,
          [l * 1.39 - 0.092, d + 0.035, -0.413],
          [l * 1.39 + 0.096, d + 0.041, -0.414],
          0.013,
          [0, -0.012, 0],
          'iron',
          0.68,
          [0, 1, 0],
        ));
    }
    e.animate((f) => {
      p.rotation.x = 0.093 + 0.063 * rt((f.time ? f.time + f.seed : 0) * 1.67);
    });
    return;
  }
  (c(
    n,
    Jt,
    [
      [0, 0.067, -0.018, 0.197, 0.207],
      [0, 0.088, -0.016, 0.201, 0.213],
      [0, 0.112, -0.019, 0.167, 0.185],
      [0, 0.191, -0.031, 0.117, 0.117],
      [0, 0.235, -0.031, 0.014],
    ],
    'iron',
    22,
  ),
    i(n, ge, [0, 0.079, -0.018], 0.206, 0.011),
    c(
      n,
      t.dye,
      [
        [0, -0.188, 0.012, 0.103, 0.113],
        [0, -0.129, 0.016, 0.154, 0.148],
        [0, -0.074, 0.012, 0.149, 0.174],
        [0, -0.046, 0.01, 0.128, 0.158],
      ],
      'hemp',
      18,
    ));
  for (const p of Pe)
    s(
      n,
      4546932,
      [0, -0.11, 0.193],
      [p * 0.152, -0.047, -0.064],
      0.03,
      [p * 0.038, 0.018, 0.059],
      'hemp',
      0.61,
      [0, 1, 0],
    );
  (Da(e, 3420984, 6447460, 0.289, 0.135, 0.61), o.weaponR && Ku(e));
}
function Zu(e, t) {
  for (let c = 0; c < 3; c++)
    e.ring(
      e.p.torso,
      t,
      [0, 0.469 - 0.034 * c, 0.024],
      0.149 + 0.021 * c,
      0.036,
      [Wt / 2 - 0.17, c * 0.09, 0.06],
      [1, 0.97, 1],
    );
  const o = e.joint(e.p.torso, [-0.146, 0.382, 0.138]);
  for (const c of Pe)
    if (
      (e.shape(
        o,
        t,
        [
          [0, 0.015, 0, 0.065, 0.024],
          [c * 0.033, -0.085, 0.066, 0.057, 0.018],
          [c * 0.046, -0.179, 0.082, 0.047, 0.021],
          [c * 0.042, -0.341 + 0.052 * c, 0.099, 0.049, 0.009],
        ],
        'damask',
        8,
      ),
      e.level)
    )
      for (let s = -1; s < 2; s++) {
        const a = c * 0.042 + 0.031 * s,
          i = -0.341 + 0.052 * c;
        e.tip(o, ge, [a, i, 0.099], [a, i - 0.054, 0.109], 0.007);
      }
  e.animate((c) => {
    o.rotation.z = 0.1 * rt((c.time ? c.time + c.seed : 0) * 2.3);
  });
}
function Ju(e, t, o) {
  switch (
    (t.sect === 'captain' && e.p.inner.scale.multiplyScalar(1.065),
    t.sect === 'herb' && e.p.inner.scale.multiplyScalar(0.917),
    t.sect === 'book' && (e.p.inner.scale.x *= 0.941),
    t.sect === 'arms' && (e.p.inner.scale.x *= 1.066),
    t.sect)
  ) {
    case 'guard':
    case 'captain':
      Gu(e, t);
      break;
    case 'elder':
      td(e);
      break;
    case 'herb':
      od(e);
      break;
    case 'tea':
      ad(e);
      break;
    case 'book':
      nd(e);
      break;
    case 'arms':
      sd(e);
      break;
  }
  ed(o, t.sect);
}
function ed(e, t) {
  if (t === 'book') {
    e.rest = Se.K(
      { HX: 0.197, SLY: -0.44, SLZ: -0.105, SRX: -0.47, SRY: -0.218, SRZ: 0.306, ERX: -1.4 },
      e.rest,
    );
    return;
  }
  (t === 'guard' && (e.rest = Se.K({ SLX: -0.274, ELX: -0.62, SLZ: 0.44 }, e.rest)),
    t === 'arms' && (e.rest = Se.K({ WL: 0.764, SLZ: 0.305, WR: 0.18 }, e.rest)),
    t === 'tea' &&
      ((e.holdL = !0),
      (e.rest = Se.K({ SLX: -0.43, SLZ: 0.22, ELX: -0.957, SRZ: 0.29, SRX: -0.36 }, e.rest)),
      (e.pourPose = Se.K({
        SRX: -1.29,
        SRY: -0.422,
        SRZ: 0.078,
        ERX: -1.535,
        SLX: -0.648,
        SLY: -0.351,
        SLZ: -0.298,
        ELX: -0.795,
      }))));
  const { HX: o, HY: c, SRX: s, SRY: a, ERX: i, WR: n, SLX: r, SLY: p, SLZ: f, ELX: l, WL: d, X1: h } = Se.CI;
  e.preAct = (m, u) => {
    if (!m.time || m.act || m.run || (m.campLife && (t !== 'guard' || m.campLife.walk || !m.p.weaponR)))
      return;
    const v = m.time + m.seed,
      g = (v * 0.14) % 1,
      y = Se.smooth(0.08, 0.29, g) * (1 - Se.smooth(0.61, 0.815, g));
    switch (t) {
      case 'tea':
        (Se.blendKeys(u, m.pourPose, m.pourPose, 0, y),
          (u[o] += 0.31 * y),
          (u[c] -= 0.175 * y),
          (u[h] = Se.smooth(0.28, 0.38, g) * (1 - Se.smooth(0.525, 0.609, g))));
        break;
      case 'herb':
        ((u[s] -= 0.575 * y),
          (u[i] -= 0.53 * y),
          (u[a] -= 0.4 * y),
          (u[n] -= 0.32 * y),
          (u[c] -= 0.47 * y),
          (u[o] += 0.136 * y));
        break;
      case 'arms':
        ((u[r] -= 0.304 * y), (u[d] -= 0.31 * y), (u[c] += 0.51 * y), (u[o] += 0.126 * y));
        break;
      case 'guard':
        ((u[r] -= 0.68 * y), (u[l] -= 0.345 * y), (u[c] += 0.39 * y));
        break;
      case 'captain':
        ((u[c] += 0.326 * rt(v * 0.689)), (u[f] += 0.053 * y), (u[o] -= 0.079 * y));
        break;
      case 'elder':
        ((u[o] -= 0.212 * y), (u[r] -= 0.178 * y), (u[l] -= 0.398 * y), (u[p] -= 0.48 * y));
        break;
    }
  };
}
function td(e) {
  const { p: t, ring: o, oval: c, tip: s } = e;
  Da(e, 6574914, 10850932, 0.324, 0.171, 0.77);
  for (let i = 0; i <= 17; i++) {
    const n = (i / 17) * Wt,
      r = i === 8 ? 0.034 : 0.023;
    c(
      t.torso,
      i % 4 ? 4794137 : ge,
      [0.222 * Nt(n), 0.42 - 0.254 * rt(n), 0.102 + 0.137 * rt(n)],
      [r, r, r],
      'bone',
    );
  }
  const a = t.weaponR;
  for (let i = 0; i < 5; i++) o(a, i % 2 ? ge : 5385509, [0.03, 0.417 + i * 0.023, 0], 0.043, 0.009);
  (s(a, 5386529, [0.032, 0.486, 0], [-0.047, 0.676, 0.016], 0.041, [-0.066, 0.038, 0], 'bone', 0.84),
    c(a, 7976864, [0.018, 0.567, 0.025], [0.045, 0.074, 0.041], 'iron'));
  for (const i of Pe)
    s(
      t.head,
      xc,
      [0.022 * i, 0.035, 0.141],
      [i * 0.137, 0, 0.083],
      0.021,
      [i * 0.026, 0.028, 0.012],
      'fur',
      0.56,
      [0, 1, 0],
    );
}
function od(e) {
  const { p: t, tip: o, shape: c, ring: s, tube: a, oval: i, level: n } = e,
    r = t.head;
  (Zu(e, 9644836), s(r, 3426358, [0, 0.113, -0.022], 0.15, 0.026, [1.48, 0, 0.076], [1, 1.123, 1]));
  for (const h of Pe) {
    for (let m = 0; m < 3; m++)
      (o(
        r,
        m % 2 ? xc : 10260616,
        [h * 0.088, 0.125, 0.073],
        [h * (0.114 + 0.016 * m), -0.183 + 0.021 * m, 0.018],
        0.021,
        [h * 0.033, 0.003, 0.016],
        'fur',
        0.8,
      ),
        o(
          r,
          10054484,
          [h * 0.07, -0.018 * m, 0.115],
          [h * 0.105, -0.014 * m + 0.009, 0.068],
          0.002,
          [0, 0, 0.006],
          'hide',
        ));
    (c(
      t.torso,
      6308130,
      [
        [h * 0.145, 0.367, -0.29, 0.031],
        [h * 0.19, 0.48, -0.087, 0.034],
        [h * 0.172, 0.46, 0.118, 0.03],
        [h * 0.156, 0.26, 0.162, 0.031],
        [h * 0.189, 0.061, 0.092, 0.033],
      ],
      'hide',
    ),
      s(t.torso, ge, [h * 0.171, 0.196, 0.146], 0.032, 0.007, [0, 0, 0]));
  }
  const p = t.anchors.basket;
  (p.clear(),
    c(
      p,
      7096360,
      [
        [0, -0.239, 0, 0.115],
        [0, -0.213, 0, 0.177],
        [0, 0.216, 0, 0.239],
        [0, 0.249, 0, 0.236],
        [0, 0.247, 0, 0.204],
        [0, 0.178, 0, 0.201],
        [0, 0.147, 0, 0.001],
      ],
      'hemp',
      18,
    ));
  const f = n ? 14 : 7;
  for (let h = 0; h < f; h++) {
    const m = (h * 2 * Wt) / f,
      u = rt(m),
      v = Nt(m);
    a(p, 4797218, [u * 0.171, -0.216, v * 0.171], [u * 0.232, 0.236, v * 0.232], 0.013, 0.016, 'bone');
  }
  for (let h = 0; h < 6; h++)
    s(p, h % 2 ? 10188100 : 8016172, [0, h * 0.088 - 0.207, 0], 0.178 + h * 0.0122, 0.013);
  function l(h, m, u, v) {
    const [g, y, b] = m,
      w = [g + 0.156 * rt(u * 2), y + v, b - 0.13];
    a(h, 5391146, m, w, 0.009, 0.005, 'bone');
    for (let k = 0; k < 5; k++) {
      const z = 0.22 + 0.14 * k,
        x = k % 2 ? 1 : -1,
        M = [g + (w[0] - g) * z, y + v * z, b - 0.13 * z];
      o(
        h,
        k % 2 ? 8558407 : 3630404,
        M,
        [M[0] + x * 0.123, M[1] + 0.131, M[2] - 0.071],
        0.041,
        [x * 0.025, 0.044, 0.035],
        'hemp',
        0.27,
      );
    }
    for (let k = 0; k < 3; k++)
      i(
        h,
        k ? 11417384 : 14843198,
        [w[0] + 0.022 * (k - 1), w[1] - 0.022 * (k % 2), w[2] + 0.016 * k],
        [0.02, 0.025, 0.02],
      );
  }
  for (let h = 0; h < (n ? 7 : 4); h++)
    l(p, [0.142 * rt(h * 2.3), 0.181, 0.142 * Nt(h * 2.3)], h, 0.223 + 0.146 * Nt(h * 2.7));
  (t.weaponR.clear(), l(t.weaponR, [0, -0.036, 0.032], 0, 0.3));
  const d = e.joint(t.rig, [0.246, -0.096, 0.062]);
  (c(
    d,
    1461057,
    [
      [0, -0.163, 0, 0.04],
      [0, -0.102, 0, 0.077],
      [0, -0.045, 0, 0.068],
      [0, -0.017, 0, 0.038],
      [0, 0.031, 0, 0.037],
      [0, 0.037, 0, 0.001],
    ],
    'scale',
    12,
  ),
    s(d, ge, [0, -0.01, 0], 0.044, 0.014),
    i(d, 11897698, [0, 0.029, 0], [0.037, 0.024, 0.037], 'bone'),
    e.animate((h) => {
      d.rotation.z = 0.163 * rt((h.time ? h.time + h.seed : 0) * 1.87);
    }));
}
function ad(e) {
  const { p: t, oval: o, shape: c, ring: s } = e;
  Da(e, 9863531, 14864816, 0.277, 0.145, 0.81);
  for (const u of Pe) {
    const v = u * 0.147;
    (o(t.head, 2628387, [v, 0.147, -0.084], [0.078, 0.089, 0.086], 'fur'),
      s(t.head, ge, [v, 0.15, -0.043], 0.068, 0.011, [0, 0, 0.27 * u]));
    for (let g = 0; g < 5; g++) {
      const y = (g * 2 * Wt) / 5;
      o(t.head, 12596537, [v + 0.036 * rt(y), 0.152 + 0.036 * Nt(y), 0.024], [0.023, 0.031, 0.016], 'plum', [
        0,
        0,
        -y,
      ]);
    }
    o(t.head, Qe, [v, 0.154, 0.034], [0.02, 0.02, 0.018], 'iron');
  }
  t.weaponR.clear();
  const a = e.joint(t.weaponR),
    i = 5412487;
  c(
    a,
    i,
    [
      [0, -0.042, 0.098, 0.021],
      [0, -0.034, 0.098, 0.077],
      [0, 0.016, 0.098, 0.112],
      [0, 0.074, 0.098, 0.118],
      [0, 0.124, 0.098, 0.084],
      [0, 0.141, 0.098, 0.062],
      [0, 0.148, 0.098, 0.076],
      [0, 0.164, 0.098, 0.038],
      [0, 0.168, 0.098, 0.001],
    ],
    'scale',
    22,
  );
  for (const [u, v] of [
    [-0.029, 0.076],
    [0.113, 0.098],
    [0.145, 0.073],
  ])
    s(a, Qe, [0, u, 0.098], v, 0.008);
  (o(a, Qe, [0, 0.174, 0.098], [0.026, 0.026, 0.026], 'iron'),
    c(
      a,
      i,
      [
        [0.071, 0.032, 0.097, 0.042],
        [0.141, 0.062, 0.098, 0.034],
        [0.17, 0.129, 0.098, 0.022],
        [0.223, 0.154, 0.099, 0.032],
        [0.224, 0.154, 0.099, 0.021],
        [0.198, 0.144, 0.099, 0.012],
      ],
      'scale',
      10,
      [0, 0, 1],
    ),
    s(a, 5780510, [0, 0.122, 0.098], 0.14, 0.012, [0, 0, 0], [1, 1.11, 1]));
  const n = e.anchor('spout', a, [0.224, 0.154, 0.099]),
    r = (t.weaponL = e.joint(t.handL));
  (c(
    r,
    i,
    [
      [0, -0.027, 0.056, 0.001],
      [0, -0.021, 0.056, 0.054],
      [0, 0.016, 0.056, 0.072],
      [0, 0.084, 0.056, 0.106],
      [0, 0.084, 0.056, 0.093],
      [0, 0.03, 0.056, 0.062],
    ],
    'scale',
    16,
  ),
    s(r, Qe, [0, 0.085, 0.056], 0.102, 0.008),
    o(r, 10177305, [0, 0.069, 0.056], [0.094, 0.006, 0.093], 'hide'));
  const p = e.anchor('tea', r, [0, 0.083, 0.056]),
    f = e.joint(t.torso, [0, 0.33, 0.36]);
  ((f.name = 'tea stream'), e.tube(f, 15113025, [0, -0.1, 0], [0, 0.1, 0], 0.006, 0.009, 'scale'));
  const l = new B(),
    d = new B(),
    h = new B();
  function m(u, v) {
    v.setScalar(0);
    for (let g = u; g !== t.torso; g = g.parent)
      v.multiply(g.scale).applyQuaternion(g.quaternion).add(g.position);
  }
  ((t.preBake = () => f.scale.setScalar(1)),
    e.animate((u) => {
      const v = u.P[Se.CI.X1],
        g = Se.smooth(0.79, 0.974, v);
      if (((a.rotation.z = -0.869 * v), !g)) {
        f.scale.setScalar(1e-4);
        return;
      }
      (m(n, l), m(p, d));
      const y = h.subVectors(l, d).length();
      (f.position.lerpVectors(l, d, 0.5),
        f.quaternion.setFromUnitVectors(Se.AY, h.normalize()),
        f.scale.set(g, y / 0.2, g));
    }));
}
function nd(e) {
  const { p: t, oval: o, tip: c, shape: s, ring: a, tube: i } = e,
    n = t.head;
  Da(e, 2695466, 5522753, 0.298, 0.154);
  for (const l of Pe)
    (a(n, ge, [l * 0.053, -0.008, 0.147], 0.044, 0.006, [0, l * 0.32, 0]),
      i(n, ge, [l * 0.096, -0.006, 0.132], [l * 0.131, 0.001, -0.022], 0.005),
      c(
        n,
        ia,
        [l * 0.084, 0.13, -0.099],
        [l * 0.341, 0.18, -0.228],
        0.044,
        [l * 0.028, 0.003, 0.028],
        'damask',
        0.355,
        [0, 1, 0],
      ),
      c(n, 4008224, [l * 0.005, -0.064, 0.148], [l * 0.099, -0.113, 0.11], 0.011, [l * 0.014, 0.009, 0.01]));
  i(n, ge, [-0.019, -0.002, 0.163], [0.019, -0.002, 0.163], 0.005);
  for (let l = -2; l <= 2; l++)
    c(n, ia, [l * 0.012, -0.114, 0.124], [l * 0.01, -0.236 + 0.018 * l * l, 0.123], 0.013, [0, 0, 0.022]);
  const r = t.anchors.book.parent;
  (r.position.set(-0.096, 0.14, 0.079),
    r.scale.setScalar(1.12),
    i(r, ge, [0, -0.021, -0.126], [0, -0.021, 0.126], 0.012));
  for (const l of Pe) {
    for (const d of [-0.114, 0.114])
      (i(r, Qe, [0, -0.016, d], [l * 0.16, 0.009, d], 0.006),
        i(r, ge, [l * 0.16, 0.008, d], [l * 0.16, 0.008, d * 0.69], 0.007));
    (a(r, ge, [l * 0.081, -0.006, 0], 0.045, 0.006, [Wt / 2, 0, -l * 0.16]),
      o(r, Xu, [l * 0.081, -0.012, 0], [0.012, 0.008, 0.023], 'iron'));
  }
  s(r, Es, [
    [0, 0.041, 0.031, 0.013, 0.005],
    [0.012, 0.053, 0.132, 0.013, 0.005],
    [0.018, 0.005, 0.148, 0.013, 0.005],
    [0.012, -0.097, 0.152, 0.009, 0.004],
  ]);
  const p = e.joint(r, [0, 0.039, 0]);
  s(
    p,
    Us,
    [
      [0, 0, 0, 0.11, 0.004],
      [0.041, 0.016, 0, 0.11, 0.004],
      [0.138, 0.029, 0, 0.109, 0.003],
      [0.149, 0.023, 0, 0.108, 0.002],
    ],
    'hemp',
    12,
    [0, 0, 1],
  );
  for (let l = -2; l <= 2; l++) i(p, ia, [0.027, 0.016, l * 0.033], [0.127, 0.031, l * 0.033], 0.002);
  e.animate((l) => {
    const d = l.time ? ((l.time + l.seed) * 0.22) % 1 : 0;
    p.rotation.z = (Wt - 0.32) * (1 - Se.smooth(0.883, 0.967, d));
  });
  const f = e.joint(t.torso, [-0.143, 0.225, -0.202]);
  f.rotation.z = 0.569;
  for (const l of Pe) {
    const d = l * 0.078,
      h = 0.411 + 0.037 * l;
    (i(f, 5322024, [0, -0.333, d], [0, h, d], 0.077, 0.077, 'hide'),
      i(f, Us, [0, h - 0.022, d], [0, h + 0.017, d], 0.072, 0.066, 'hemp'),
      o(f, ge, [0, h + 0.029, d], [0.032, 0.04, 0.032], 'iron'));
    for (const m of [-0.231, 0.011, 0.312]) a(f, m > 0 ? ge : Es, [0, m, d], 0.081, 0.012);
  }
}
function sd(e) {
  const { p: t, shape: o, tip: c, ring: s, oval: a, tube: i, level: n } = e;
  (Da(e, 5583913, 9398342, 0.365, 0.181, 1.038),
    s(t.head, 7479578, [0, 0.085, -0.016], 0.152, 0.029, [1.42, 0, 0.097], [1, 1.04, 1]),
    o(
      t.torso,
      5648420,
      [
        [0, 0.394, 0.156, 0.115, 0.022],
        [0, 0.336, 0.175, 0.142, 0.031],
        [0, 0.103, 0.177, 0.204, 0.058],
        [0, 0.015, 0.164, 0.213, 0.048],
      ],
      'hide',
      14,
    ),
    o(
      t.rig,
      3679264,
      [
        [0, 0.109, 0, 0.218, 0.151],
        [0, 0.012, 0, 0.26, 0.2],
        [0, -0.134, 0, 0.263, 0.168],
        [0, -0.196, 0, 0.204, 0.146],
      ],
      'hide',
      16,
    ),
    o(
      t.rig,
      6962471,
      [
        [0, 0.016, 0.181, 0.211, 0.046],
        [0, -0.198, 0.254, 0.25, 0.051],
        [0, -0.426, 0.278, 0.236, 0.037],
        [0, -0.551, 0.293, 0.197, 0.021],
        [0.037, -0.589, 0.29, 0.101, 0.012],
        [0.031, -0.593, 0.29, 0.003],
      ],
      'hide',
      16,
    ));
  for (let l = -1; l <= 1; l++)
    s(t.rig, l ? 6897957 : 3743770, [0, 0.01 + l * 0.033, 0], 0.254, 0.026, [Wt / 2, 0, 0], [1, 0.91, 1]);
  (s(t.rig, Uo, [0, 0.01, 0.262], 0.058, 0.012, [0, 0, 0], [1.31, 0.77, 1]),
    i(t.rig, ge, [-0.019, 0.012, 0.272], [0.082, 0.012, 0.272], 0.008));
  const r = e.joint(t.rig, [-0.232, -0.068, 0.061]);
  (o(
    r,
    4793115,
    [
      [0, 0.047, 0, 0.071],
      [0, -0.012, 0, 0.079],
      [0, -0.143, 0, 0.097],
      [0, -0.184, 0, 0.084],
      [0, -0.211, 0, 0.001],
    ],
    'hide',
    12,
  ),
    s(r, Uo, [0, -0.021, 0], 0.082, 0.009),
    a(r, ge, [-0.038, -0.075, 0.088], [0.015, 0.019, 0.011], 'iron'));
  for (const l of Pe) {
    o(
      t.torso,
      4072476,
      [
        [l * 0.136, 0.339, 0.191, 0.026],
        [l * 0.169, 0.427, 0.094, 0.03],
        [l * 0.178, 0.469, -0.026, 0.025],
        [l * 0.142, 0.303, -0.182, 0.025],
      ],
      'hide',
      9,
    );
    for (let h = 0; h < 3; h++)
      a(
        t.torso,
        Uo,
        [l * (0.106 + h * 0.023), 0.37 - h * 0.111, 0.18 + h * 0.018],
        [0.013, 0.014, 0.009],
        'iron',
      );
    const d = l > 0 ? t.elL : t.elR;
    for (let h = 0; h < 3; h++) {
      const m = -0.044 - h * 0.054;
      (s(d, 4860188, [0, m, 0], 0.107 - h * 0.009, 0.027),
        n && s(d, Uo, [0, m - 0.017, 0], 0.126 - h * 0.009, 0.007));
    }
    c(
      t.rig,
      4465430,
      [l * 0.175, -0.036, 0.201],
      [l * 0.178, -0.539, 0.312],
      0.029,
      [l * 0.061, 0.062, 0.051],
      'hide',
    );
    for (let h = 0; h < 3; h++)
      a(
        t.rig,
        Uo,
        [l * (0.17 + 0.021 * (h % 2)), -0.173 - h * 0.138, 0.287 + 0.011 * h],
        [0.013, 0.013, 0.01],
        'iron',
      );
  }
  const p = t.weaponL,
    f = t.anchors.forge;
  (p.clear(), p.add(f));
  for (const l of Pe)
    o(
      p,
      Jt,
      [
        [l * 0.029, -0.074, 0, 0.018],
        [l * 0.016, 0.075, 0, 0.012],
        [l * 0.009, 0.21, 0, 0.021],
        [l * 0.049, 0.321, 0, 0.013],
        [l * 0.042, 0.374, 0.01, 0.021],
      ],
      'iron',
    );
  (a(p, Uo, [0, 0.206, 0], [0.037, 0.033, 0.029], 'iron'),
    o(
      p,
      6432027,
      [
        [0, 0.377, -0.11, 0.015],
        [0, 0.377, -0.085, 0.053, 0.036],
        [0, 0.377, 0.129, 0.049, 0.036],
        [0, 0.377, 0.168, 0.039, 0.022],
        [0, 0.377, 0.172, 0.002],
      ],
      'iron',
      8,
    ),
    o(
      p,
      [2, 0.382, 0.046],
      [
        [0, 0.377, -0.061, 0.051, 0.038],
        [0, 0.377, 0.044, 0.056, 0.041],
        [0, 0.377, 0.142, 0.049, 0.034],
      ],
      'iron',
      8,
    ));
  for (const l of Pe)
    (s(t.weaponR, Uo, [l * 0.08, 0.499, 0.008], 0.058, 0.009, [0, Wt / 2, 0]),
      a(t.weaponR, ge, [l * 0.081, 0.499, 0.008], [0.017, 0.027, 0.027], 'iron'));
  for (let l = 0; l < 5; l++) s(t.weaponR, ge, [0, 0.101 + 0.037 * l, 0], 0.032, 0.008);
  i(t.weaponR, ge, [0, 0.387, 0], [0, 0.433, 0], 0.048, 0.047);
}
const { sin: na, cos: An, PI: ci } = Math,
  id = [1.7, 3.22, 4.18],
  rd = [3.9, 0.56, 1.7],
  ko = {
    caibang: {
      skin: 14986881,
      hair: 4535341,
      streak: 9995639,
      dye: 12335396,
      robe: 12952183,
      edge: 15121252,
      glow: _f,
      length: 0.49,
    },
    thieulam: { skin: 12222816, hair: 5456445, dye: 11352105, broad: !0 },
    vodang: {
      skin: 15250828,
      hair: 9669507,
      streak: 15787471,
      dye: 2646410,
      robe: 11915225,
      edge: 15649667,
      glow: id,
      long: !0,
      knot: !0,
      wide: !0,
      length: 0.756,
    },
    ngami: {
      skin: 16173483,
      hair: 4207940,
      streak: 8745594,
      dye: 5545656,
      robe: 14806770,
      edge: 12883544,
      glow: g1,
      long: !0,
      wide: !0,
      knot: !0,
      fine: !0,
      length: 0.716,
    },
    ngudoc: {
      skin: 14923408,
      hair: 5060694,
      streak: 10061980,
      dye: 2591608,
      robe: 8933014,
      edge: 14213602,
      glow: wr,
      mask: 'silk',
      fine: !0,
      long: !0,
      length: 0.55,
    },
    thienvuong: {
      skin: 15117441,
      hair: 4731179,
      streak: 10982534,
      dye: 11742751,
      edge: 15251034,
      glow: g1,
      armor: !0,
      broad: !0,
    },
    hoason: {
      skin: 16107430,
      hair: 3945285,
      streak: 9995420,
      dye: 11875401,
      robe: 11306166,
      edge: 15711873,
      glow: rd,
      long: !0,
      knot: !0,
      fine: !0,
      wide: !0,
      length: 0.671,
    },
    thanhthanh: { dye: 11482663, robe: 2393982, edge: 15779448, glow: wr, wide: !0, length: 0.577 },
  },
  ld = {
    tea: { ...ko.ngami, robe: 10241084, dye: 4662066, glow: 9019009, long: !1, knot: !1, fabric: 'plum' },
    book: {
      ...ko.vodang,
      hair: 1644580,
      streak: 3157555,
      robe: 3560314,
      dye: 2171184,
      edge: 13149558,
      knot: !1,
      fabric: 'cloud',
    },
    elder: { ...ko.vodang, skin: 12683878, robe: 7827298, dye: 5587767, long: !1, knot: !1, fabric: 'hemp' },
    herb: {
      ...ko.vodang,
      skin: 14066047,
      hair: 12433069,
      streak: 15655382,
      robe: 6648913,
      dye: 3163956,
      glow: 10891815,
      fine: !0,
      long: !1,
      wide: !1,
      fabric: 'hemp',
    },
    arms: {
      ...ko.caibang,
      skin: 12878936,
      streak: 5191207,
      broad: !0,
      knot: !0,
      robe: 5125425,
      dye: 6760985,
      edge: 12288086,
      glow: 10046509,
      fabric: 'hemp',
    },
    captain: { ...ko.thienvuong, streak: 5389363, dye: 9315612, edge: 13999439, glow: 8661787 },
    guard: { ...ko.thienvuong, glow: ge, dye: 2442840, edge: Ss, broad: !1 },
  };
function cd(e, t, o, c, s) {
  const { tip: a, shape: i, oval: n, ring: r, level: p } = e,
    { edge: f, glow: l, dye: d, fine: h } = c,
    m = (h ? 0.099 : 0.119) * (s ? 1.25 : 1),
    u = o * 0.028,
    v = s ? 3 : 2;
  for (let g = 0; g < v; g++) {
    const y = g / v,
      b = u + o * 0.029 * y,
      w = 0.063 - 0.141 * y,
      k = m * (1 - 0.189 * y);
    (i(
      t,
      g === 1 ? d : Jt,
      [
        [b, w + 0.052, 0, k * 0.32, k * 0.47],
        [b, w + 0.019, 0, k * 0.89, k, 1.32],
        [b, w - 0.052, 0, k, k * 1.08, 0.71],
        [b, w - 0.058, 0, k * 0.72, k * 0.83],
      ],
      'iron',
      16,
    ),
      r(t, g === 0 ? f : ge, [b, w - 0.05, 0], k, 0.009, [ci / 2, 0, 0], [1, 1.08, 1]));
  }
  for (let g = -1; g <= 1; g++)
    a(
      t,
      g ? ge : Qe,
      [o * 0.031, 0.122, g * 0.031],
      [o * 0.181, 0.039, -0.083 + g * 0.156],
      0.034,
      [o * 0.057, 0.013, 0.032],
      'iron',
      0.31,
      [0, 0, 1],
    );
  if (
    (n(t, f, [u, 0.023, m * 1.024], [0.043, 0.044, 0.016], 'iron'),
    n(t, l, [u, 0.023, m * 1.144], [0.019, 0.024, 0.011]),
    p)
  )
    for (const g of Pe) n(t, Qe, [u + g * m * 0.6, 0.016, m * 0.796], [0.013, 0.013, 0.012], 'iron');
}
function fd(e, t) {
  const { edge: o, dye: c, glow: s, broad: a } = t,
    { p: i, tip: n, shape: r, ring: p, oval: f } = e,
    l = (a ? 0.277 : 0.237) * i.tw,
    d = i.torso;
  r(
    d,
    5468041,
    [
      [0, 0.03, 0, l * 0.73, 0.143],
      [0, 0.174, 0.004, l * 0.89, 0.171, 0.76],
      [0, 0.301, 0, l * 1.014, 0.19, 1.16],
      [0, 0.407, -0.009, l, 0.174],
      [0, 0.464, 0, l * 0.519, 0.117],
    ],
    'scale',
    18,
  );
  for (const h of Pe) {
    for (let u = 0; u < 3; u++) {
      const v = 0.102 + u * 0.053;
      n(
        d,
        u === 1 ? ge : o,
        [0, v, 0.194],
        [h * l * 0.933, v + 0.084, 0.062],
        0.014,
        [h * l * 0.154, -0.011, 0.051],
        'iron',
        0.63,
        [0, 1, 0],
      );
    }
    const m = h * 0.236 * i.tw;
    (r(
      d,
      c,
      [
        [0, 0.271, 0.19, 0.052, 0.035],
        [m * 0.45, 0.353, 0.169, 0.059, 0.042],
        [m * 0.76, 0.433, 0.091, 0.063, 0.038],
        [m * 0.64, 0.464, -0.093, 0.07, 0.035],
        [0, 0.412, -0.195, 0.052, 0.029],
      ],
      'hide',
      10,
      [0, 1, 0],
    ),
      n(
        d,
        o,
        [0, 0.214, 0.191],
        [h * l, 0.375, 0.065],
        0.022,
        [h * 0.026, -0.031, 0.071],
        'iron',
        0.51,
        [0, 1, 0],
      ));
  }
  (p(d, o, [0, 0.272, 0.223], 0.049, 0.012, [0, 0, 0], [1, 1.23, 1]),
    f(d, s, [0, 0.274, 0.233], [0.022, 0.037, 0.015]),
    p(d, ge, [0, 0.042, 0], l * 0.96, 0.018, [ci / 2, 0, 0], [1, 0.772, 1]));
}
function pd(e, t) {
  const { p: o, tip: c, shape: s } = e,
    a = e.joint(o.rig, [0, 0.054, -0.061]),
    { dye: i, edge: n } = t;
  for (let r = -3; r <= 3; r++) {
    const p = na(r * 0.61),
      f = -An(r * 0.61),
      l = (t.broad ? 0.276 : 0.222) * o.tw,
      d = 0.571 - 0.048 * (r % 3) ** 2 + 0.041 * An(r * 4),
      h = [p * (l + 0.152), -d, f * 0.32 - 0.166];
    (s(
      a,
      r % 2 ? i : 3155765,
      [
        [p * l, 0.038, f * 0.147, 0.102, 0.038],
        [p * (l + 0.027), -0.151, f * 0.198 - 0.034, 0.116, 0.042],
        [p * (l + 0.131), -0.77 * d, f * 0.304 - 0.121, 0.101, 0.024],
        [...h, 0.054, 0.012],
        [h[0] + 0.043, h[1] - 0.037, h[2], 0, 0],
      ],
      'hide',
      9,
      [f, 0, -p],
    ),
      r % 2 && c(a, n, [p * l, 0.031, f * 0.181], h, 0.012, [p * 0.063, 0.031, f * 0.021], 'iron'));
  }
  e.animate((r) => {
    const p = r.time ? r.time + r.seed : 0;
    a.rotation.set(
      0.033 * na(p * 3.2) + 0.522 * r.run,
      0.071 * na(p * 2.4) + 0.109 * r.run * An(r.runPh),
      0.031 * na(p * 2),
    );
  });
}
function ud(e) {
  const t = new Set();
  for (let o of [
    e.kneeL,
    e.kneeR,
    e.handL,
    e.handR,
    e.head,
    e.weaponL,
    e.weaponR,
    ...Object.values(e.anchors),
  ])
    for (; o;) (t.add(o), (o = o.parent));
  for (const o of [
    e.rig,
    e.torso,
    e.neck,
    e.shR,
    e.shL,
    e.elR,
    e.elL,
    e.handR,
    e.handL,
    e.hipL,
    e.hipR,
    e.kneeR,
    e.kneeL,
  ])
    for (const c of [...o.children]) t.has(c) || o.remove(c);
}
function dd(e, t, o, c, s) {
  const { shape: a, oval: i, ring: n, tip: r } = e,
    p = s.broad ? 0.109 : s.fine ? 0.081 : 0.092;
  (a(
    o,
    s.fine ? 7628160 : 5258806,
    [
      [0, 0.031, 0, p * 0.84],
      [0, -0.024, 0.007, p * 1.16],
      [0, -0.086, 0.002, p * 1.05],
      [0, -0.164, 0.005, p * 0.7],
    ],
    'hide',
  ),
    a(
      c,
      s.fine ? 6443115 : 4797224,
      [
        [0, 0.028, 0, p * 0.74],
        [0, -0.028, -0.006, p],
        [0, -0.068, -0.011, p * 0.94],
        [0, -0.149, 0, p * 0.72],
      ],
      'hide',
    ));
  for (let f = 0; f < 3; f++) {
    const l = -0.017 - 0.046 * f,
      d = p * (1 - 0.124 * f);
    n(c, f ? 6767154 : s.edge, [0, l, -0.004], d, 0.011);
  }
  (i(c, Jt, [0, -0.011, 0.052], [p * 0.859, 0.046, 0.067], 'iron'),
    r(c, s.edge, [0, -0.117, 0.062], [0, 0.033, 0.113], 0.038, [0, 0.015, 0.033], 'iron'),
    a(
      c,
      5781291,
      [
        [0, -0.15, -0.07, 0.032, 0.022],
        [0, -0.145, -0.044, p * 0.93, 0.039],
        [0, -0.145, 0.04, p, 0.042],
        [t * 0.011, -0.156, 0.127, p * 0.91, 0.031],
        [t * 0.013, -0.152, 0.196, 0.039, 0.019],
        [t * 0.014, -0.143, 0.209, 0.004, 0.003],
      ],
      'hide',
      14,
    ),
    i(
      c,
      s.armor ? Jt : 6897969,
      [t * 0.009, -0.153, 0.111],
      [p * 0.933, 0.029, 0.078],
      s.armor ? 'iron' : 'hide',
    ),
    r(
      c,
      ge,
      [-p * 0.9, -0.142, 0.092],
      [p * 0.94, -0.145, 0.115],
      0.015,
      [0, 0.052, 0],
      'iron',
      0.37,
      [0, 0, 1],
    ));
}
function hd(e, t, o, c, s) {
  const { oval: a, shape: i } = e,
    n = c.armor || c.sect === 'arms',
    r = n ? 7686969 : c.skin || 15184778,
    p = c.fine ? 0.039 : 0.049;
  (a(t, r, [0, -0.008, 0.003], [p * 0.79, 0.068, p * 1.19], 'hide'),
    n && a(t, Jt, [o * p * 0.71, -0.008, 0.004], [p * 0.36, 0.054, 0.054], 'iron'));
  for (let f = 0; f < 4; f++) {
    const l = (1.5 - f) * p * 0.52,
      d = 0.105 - 0.012 * Math.abs(f - 1),
      h = s ? 0.035 : c.fine ? -0.012 : 0.013,
      m = s ? 0.079 : d;
    i(
      t,
      r,
      [
        [0.017 * o, -0.036, l, 0.013],
        [0.018 * o, -0.061, l, 0.016],
        [0.004 * o, -m, l, 0.013],
        [-o * (0.025 + h), -m + h, l, 0.011],
        [-o * (0.028 + h), -m + 1.24 * h, l, 0.003],
      ],
      'hide',
      7,
      [0, 0, 1],
    );
  }
  a(t, r, [-o * 0.031, -0.029, 0.037], [0.021, 0.044, 0.021], 'hide', [0.74, 0, -0.3 * o]);
}
function md(e) {
  for (const t of [e.p.anchors.weaponTip, e.p.anchors.weaponTipL]) {
    if (!t) continue;
    const o = t.parent;
    for (const s of o.children)
      s.isMesh && s.userData.gloss === 0.55 && ((s.material = e.p.M.t(9987634)), (s.userData.gloss = 0.96));
    const c = t.position.y;
    for (const s of Pe) e.ring(o, ge, [0, c + s * 0.134, 0], 0.163, 0.013);
    for (let s = 0; s < 10; s++) {
      const a = s * ci * 0.2,
        i = na(a),
        n = An(a),
        r = [
          [-0.189, 0.105],
          [-0.114, 0.181],
          [0, 0.206],
          [0.114, 0.181],
          [0.189, 0.105],
        ];
      (e.shape(
        o,
        s % 2 ? ge : Qe,
        r.map(([p, f]) => [i * f, c + p, n * f, 0.024, 0.015]),
        'iron',
        7,
        [n, 0, -i],
      ),
        e.oval(o, 5476742, [i * 0.22, c, n * 0.22], [0.014, 0.028, 0.014], 'iron'));
    }
  }
}
function vd(e, t, o, c) {
  const { p: s, shape: a, tip: i, oval: n, ring: r } = e,
    p = t.fine ? 0.208 : t.broad ? 0.265 : 0.226;
  a(
    s.rig,
    3416616,
    [
      [0, 0.097, 0, p * 0.78, 0.146],
      [0, 0.024, 0, p, 0.173],
      [0, -0.092, 0, p * 1.04, 0.176],
      [0, -0.172, 0, p * 0.789, 0.134],
    ],
    'hide',
    16,
  );
  for (let d = 0; d < 3; d++)
    r(s.rig, d === 1 ? o : ge, [0, 0.047 - 0.044 * d, 0], p, 0.022, [ci / 2, 0, 0], [1, 0.78, 1]);
  (n(s.rig, t.edge, [0, -0.004, 0.191], [0.077, 0.079, 0.028], 'iron'),
    n(s.rig, ia, [0, -0.004, 0.21], [0.057, 0.061, 0.017], 'iron'),
    n(s.rig, t.armor ? t.glow : 4952956, [0, -0.004, 0.224], [0.014, 0.031, 0.009]));
  const f = e.joint(s.rig, [0.051, -0.06, 0.179]),
    l = t.long ? 0.63 : 0.437;
  if (
    (a(
      f,
      o,
      [
        [0, 0.052, 0, 0.061, 0.027],
        [0.031, -0.086, 0.048, 0.108, 0.028],
        [0.011, -l * 0.78, 0.083, 0.081, 0.027],
        [-0.038, -l, 0.087, 0.047, 0.013],
        [-0.033, -l - 0.041, 0.113, 0, 0],
      ],
      'hide',
    ),
    i(f, t.edge, [0.037, -0.058, 0.073], [-0.024, -l, 0.109], 0.014, [0.01, 0, 0.011], 'iron'),
    c === 'rong' || c === 'bong' || c === 'co')
  ) {
    const d = -p - 0.037;
    (a(
      s.rig,
      c === 'co' ? 1460019 : 7878944,
      [
        [d, -0.319, 0.082, 0.015],
        [d, -0.279, 0.082, 0.081],
        [d, -0.211, 0.082, 0.099],
        [d, -0.159, 0.082, 0.044],
        [d, -0.112, 0.082, 0.061],
        [d, -0.063, 0.082, 0.03],
      ],
      'hide',
    ),
      r(s.rig, Qe, [d, -0.156, 0.082], 0.054, 0.012),
      r(s.rig, ge, [d, -0.223, 0.082], 0.097, 0.009),
      n(s.rig, c === 'co' ? wr : Qe, [d, -0.221, 0.182], [0.013, 0.021, 0.011]));
  }
  e.animate((d) => {
    const h = d.time ? d.time + d.seed : 0;
    f.rotation.set(
      -0.047 - 0.19 * d.run - 0.13 * d.run * na(d.runPh),
      0.096 * An(h * 3),
      0.174 * na(h * 2.25),
    );
  });
}
function K5(e, t, o, c) {
  const { sect: s, build: a, elder: i, heads: n, variant: r, campRole: p } = t.opts,
    f = p ? ld[p] : ko[s];
  if (!f) return;
  const l =
      f.fabric || { caibang: 'hemp', thanhthanh: 'damask', hoason: 'plum', ngudoc: 'plum' }[s] || 'cloud',
    d = { sect: p || s, ...f, fabric: l };
  d.skin = Fu(d.sect, d.skin);
  const h = v1[r] && r ? v1[r] : d.dye,
    m = p ? 'cinder/camp/' + p : 'cinder/hero/' + s + '/' + a;
  ((t.key = m + '/' + n + '/' + t.key), (t.surfaces = hf(o)), (e.root.name = m), (e.joints ??= []), ud(e));
  const u = d.broad ? 0.12 : d.fine ? -0.28 : 0.227;
  c.rest = Se.K(
    {
      LRZ: 0.17,
      LLZ: d.broad ? 0.29 : 0.22,
      KR: 0.26,
      KL: 0.11,
      LRX: -0.23,
      LLX: 0.074,
      BY: -0.024,
      BYAW: u,
      HY: -u * 0.863,
      HX: -0.033,
      ...(a === 'rong' ? { SLX: -0.23, ELX: -0.94, SLZ: 0.49, SRZ: 0.32, ERX: -0.54 } : {}),
    },
    c.rest,
  );
  const v = Nf(e, o, m + '/' + !!i),
    { shape: g, tip: y, ring: b } = v;
  if (
    (p || (v.anchor('ankleL', e.kneeL, [0, -0.145, 0.02]), v.anchor('ankleR', e.kneeR, [0, -0.145, 0.02])),
    s === 'thieulam' && !p)
  ) {
    (Yu(v, d, c, a), ul(v, d, s, i));
    return;
  }
  g(
    e.neck,
    d.skin ?? ia,
    [
      [0, -0.067, 0, 0.117],
      [0, 0.036, 0.009, 0.078],
      [0, 0.154, 0.01, 0.082],
    ],
    'skin',
  );
  for (const w of Pe) {
    const [k, z, x, M] = w === 1 ? [e.shL, e.elL, e.handL, e.kneeL] : [e.shR, e.elR, e.handR, e.kneeR];
    ((z.position.y -= 0.045), (x.position.y -= 0.043), (k.position.x += w * 0.017));
    const P = d.broad ? 0.103 : d.fine ? 0.078 : 0.092;
    (g(
      k,
      d.dye,
      [
        [0, 0.048, 0, P * 0.61],
        [0, -0.044, 0, P * 1.18],
        [0, -0.127, 0, P * 1.07],
        [0, -0.224, 0, P * 0.803],
      ],
      'scale',
    ),
      b(k, ge, [0, -0.154, 0], P, 0.012),
      g(
        z,
        Jt,
        [
          [0, 0.046, 0, P * 0.54],
          [0, -0.023, 0, P],
          [0, -0.115, 0, P * 0.875],
          [0, -0.197, 0, P * 0.71],
        ],
        'iron',
      ),
      b(z, d.edge, [0, -0.029, 0], P, 0.011),
      b(z, ge, [0, -0.164, 0], P * 0.769, 0.012),
      y(z, d.edge, [0, -0.213, 0.057], [0, 0.039, P], 0.025, [0, 0.021, 0.016], 'iron'),
      hd(v, x, w, d, w === 1 ? e.weaponL : e.weaponR),
      dd(v, w, w === 1 ? e.hipL : e.hipR, M, d),
      d.armor ? cd(v, k, w, d, d.broad) : Su(v, d, k, z, w, P));
  }
  (a === 'chuy' && md(v),
    ul(v, d, d.sect, i),
    d.armor ? fd(v, d) : zu(v, d),
    p !== 'arms' && vd(v, d, h, a),
    d.armor && p !== 'captain' && pd(v, d),
    p && Ju(v, d, c));
}
const { min: Ko, max: bt, sin: dl } = Math,
  hl = 40,
  gd = Object.freeze({ active: !1, fade() {}, cancel() {} });
function Ci(e) {
  return ((e = Ko(1, bt(0, e))), e * e * (3 - 2 * e));
}
function rs(e, t) {
  const o = e.x - t.x,
    c = e.z - t.z;
  return o * o + c * c;
}
function ml(e) {
  return e && (e.dead || e.cancelled || e.on === !1 || (e.isObject3D && (!e.parent || !e.visible)));
}
function vl(e, t) {
  if (typeof t == 'function') t(e.pos, e.t);
  else if (t.isObject3D) t.getWorldPosition(e.pos);
  else {
    const o = t.pos || t;
    e.pos.set(o.x, o.y || 0, o.z);
  }
  e.pos.y = bt(2.25, e.pos.y + e.height);
}
class yd {
  constructor() {
    ((this.events = []),
      (this.free = []),
      (this.zones = new Set()),
      (this.nearby = []),
      (this.chosen = []),
      (this.owners = [null, null, null]),
      (this.serial = 0),
      (this.cool = this.time = 0));
  }
  light(t, o) {
    const c = this.emit(t, o);
    if (!c) return gd;
    const s = c.id;
    return {
      get active() {
        return c.id === s;
      },
      cancel() {
        c.id === s && (c.id = 0);
      },
      fade(a = c.release) {
        c.id === s && ((c.peak = c.power), (c.attack = c.hold = c.t = 0), (c.release = bt(0.01, a)));
      },
    };
  }
  emit(
    t,
    {
      color: o = 16764546,
      peak: c = 22,
      radius: s = 8,
      height: a = 0,
      attack: i = 0.09,
      hold: n = 0,
      release: r = 0.55,
      flicker: p = 0,
      follow: f = !1,
      weight: l = 1,
      delay: d = 0,
      owner: h = null,
      impact: m = !1,
    } = {},
  ) {
    if (!(c > 0) || !t) return;
    if (
      (c > 32 && (this.cool > 0 ? ((c = 25), (i = bt(0.13, i))) : ((c = Ko(48, c)), (this.cool = 0.4))),
      this.events.length === hl)
    ) {
      let v = -1,
        g = c * l;
      for (let y = 0; y < hl; y++) {
        const b = this.events[y],
          w = b.id ? b.peak * b.weight : 0;
        w < g && ((g = w), (v = y));
      }
      if (v < 0) return;
      this.retire(v);
    }
    const u = this.free.pop() || { pos: new B(), color: new et() };
    return (
      (u.id = ++this.serial),
      (u.t = -d),
      (u.height = a),
      (u.follow = f || typeof t == 'function' ? t : null),
      (u.owner = h),
      (u.impact = m),
      (u.dimmed = !1),
      u.follow || vl(u, t),
      Array.isArray(o) ? u.color.fromArray(o) : u.color.set(o),
      u.color.multiplyScalar(1 / bt(0.001, u.color.r, u.color.g, u.color.b)),
      (u.peak = c),
      (u.radius = Ko(12, bt(3, s))),
      (u.attack = bt(0, i)),
      (u.hold = bt(0, n)),
      (u.release = bt(0.01, r)),
      (u.flicker = Ko(0.22, bt(0, p))),
      (u.weight = l),
      (u.power = 0),
      this.events.push(u),
      u
    );
  }
  retire(t) {
    const o = this.events[t];
    ((o.id = 0),
      (o.follow = o.owner = null),
      (this.events[t] = this.events[this.events.length - 1]),
      this.events.pop(),
      this.free.push(o));
  }
  clear() {
    for (; this.events.length;) this.retire(this.events.length - 1);
    if (this.lights) for (const t of this.lights) t.intensity = 0;
    (this.zones.clear(),
      this.owners.fill(null),
      (this.chosen.length = this.nearby.length = 0),
      (this.cool = 0));
  }
  warning(t, o, c, s) {
    const a = { pos: t, r: o };
    this.zones.add(a);
    const i = this.light(t, {
      color: s,
      peak: 6,
      radius: Ko(7, o + 3),
      follow: !0,
      attack: c,
      release: 0.09,
    });
    return () => {
      (this.zones.delete(a), i.cancel());
    };
  }
  protect(t, o, c) {
    this.zones.add({ age: 0, until: t, covers: o, owner: c });
  }
  update(t, o, c, s) {
    ((this.lights = o), (this.time += t), (this.cool = bt(0, this.cool - t)));
    const a = this.nearby,
      i = this.chosen,
      n = this.owners;
    a.length = i.length = 0;
    for (const p of this.zones)
      p.covers && (ml(p.owner) || (p.age += t) + 1e-8 >= p.until) && this.zones.delete(p);
    for (let p = this.events.length - 1; p >= 0; p--) {
      const f = this.events[p];
      ((f.t += t), f.t < 0 && f.t > -1e-8 && (f.t = 0));
      const l = f.t - f.attack - f.hold;
      if (!f.id || l >= f.release || ml(f.owner)) {
        this.retire(p);
        continue;
      }
      if (f.t < 0) continue;
      f.follow && vl(f, f.follow);
      const d = f.t < f.attack ? Ci(f.t / f.attack) : 1,
        h = f.flicker ? 1 + f.flicker * (0.66 * dl(9 * f.t + f.id) + 0.34 * dl(14 * f.t)) : 1;
      f.power = Ko(48, f.peak * d * (1 - Ci(l / f.release)) * h);
      const m = rs(f.pos, c);
      m > 784 ||
        f.pos.y > f.radius + 2 ||
        f.power < 0.025 ||
        ((f.power *= 1 - Ci((m - 324) / 460)), (f.score = (f.power * f.weight) / (1 + 0.003 * m)), a.push(f));
    }
    s == null || s.sample(a, c, this.time);
    for (const p of a) n.includes(p.id) && (p.score *= 1.21);
    for (let p = 0; p < o.length; p++) {
      let f;
      e: for (const l of a)
        if (!(l.score < 0.02 || (f && l.score <= f.score))) {
          for (const d of i) if (rs(d.pos, l.pos) < 11) continue e;
          f = l;
        }
      if (!f) break;
      i.push(f);
    }
    let r = 0;
    for (let p = 0; p < o.length; p++) {
      const f = o[p];
      let l;
      for (const u of i) u.id === n[p] && (l = u);
      if (!l) {
        for (const u of i)
          if (!n.includes(u.id)) {
            l = u;
            break;
          }
      }
      const d = (l == null ? void 0 : l.impact) && l.t <= t + 1e-8;
      if (
        (!l || (!d && n[p] !== l.id && f.intensity > 0 && rs(f.position, l.pos) > 11)) &&
        ((f.intensity = bt(0, f.intensity - t * 420)),
        f.intensity === 0 && (n[p] = null),
        !l || f.intensity > 0)
      ) {
        r += f.intensity;
        continue;
      }
      ((n[p] = l.id), f.position.copy(l.pos), f.color.copy(l.color), (f.distance = l.radius));
      let h = l.dimmed || this.zones.size > 12;
      if (!h)
        for (const u of this.zones) {
          const v = l.radius * 0.46;
          if (u.covers ? u.covers(l.pos, v, u.age) : rs(u.pos, l.pos) < (u.r + v) ** 2) {
            h = !0;
            break;
          }
        }
      l.impact && (l.dimmed = h);
      const m = h ? l.power * 0.36 : l.power;
      ((f.intensity = d ? m : bt(f.intensity - 350 * t, Ko(m, f.intensity + 440 * t))), (r += f.intensity));
    }
    if (r > 70) for (const p of o) p.intensity *= 70 / r;
  }
}
const wd = new et(16753995),
  xd = new et(16746030),
  { min: gl, max: bd, sin: Ii } = Math;
class kd {
  constructor(t, o) {
    var f, l, d, h;
    function c(m) {
      for (const u of t.children) {
        if (u.name.startsWith('lobbyScenery:')) continue;
        const v = u.getObjectByName(m);
        if (v) return v;
      }
    }
    const s = (this.list = []);
    function a(m, u, v, g = !1, y = null, b = !1) {
      const w = new B(m, bd(2.3, gl(4, u || 0)), v);
      s.push({
        id: -s.length - 1,
        pos: w,
        local: b ? w.clone() : null,
        gate: y,
        color: g ? xd : wd,
        radius: g ? 8.6 : b ? 5.5 : 7.3,
        base: g ? 25 : b ? 5 : 13,
        phase: m * 1.67 + v * 2.13,
      });
    }
    for (const m of o.fires || []) a(m.x, m.y, m.z, !0);
    for (const m of o.ambientEmitters || []) m.kind === 'fire' && a(m.x, m.y, m.z, !0);
    for (const m of o.gateEmitters || []) m.kind === 'fire' && a(m.x, m.y, m.z, !0, m);
    for (const m of ((f = c('cinder-sparks')) == null ? void 0 : f.userData.sources) || [])
      a(m.x, m.y, m.z, !0);
    const i = c('lamduLanternLight');
    if (i) {
      const { position: m, lamp: u } = i.geometry.attributes;
      for (let v = 0; v < m.count; v += 8)
        a(m.getX(v), m.getY(v), m.getZ(v), !1, u.getZ(v) ? i.material.uniforms.uGate : null);
    }
    for (const m of ['coastal-mist', 'grove-mist']) {
      const u = c(m);
      if (!u) continue;
      const { position: v, size: g } = u.geometry.attributes;
      m === 'grove-mist' && (this.grove = u);
      for (let y = 0; y < v.count && g.getY(y) > 0 && g.getX(y) > 0; y += 4)
        a(v.getX(y), v.getY(y), v.getZ(y), !1, null, u === this.grove);
    }
    const n = (l = c('caravan-embers')) == null ? void 0 : l.geometry.attributes.position;
    if (n)
      for (let m = 0; m < n.count && !(m && n.getX(m) === n.getX(0) && n.getZ(m) === n.getZ(0)); m++)
        a(n.getX(m), n.getY(m), n.getZ(m), !0);
    const r = (d = c('clockwork-embers')) == null ? void 0 : d.geometry.attributes;
    if (r) {
      for (let m = 0; m < r.mote.count; m++)
        if (r.mote.getZ(m) === 1) {
          const u = r.position;
          a(u.getX(m), u.getY(m), u.getZ(m), !0);
        }
    }
    const p = !this.grove && ((h = c('lamps')) == null ? void 0 : h.geometry.attributes);
    if (p) {
      const { position: m, color: u } = p,
        v = [];
      for (let g = 0; g < m.count; g++) {
        const y = m.getY(g);
        if (y < 0.85 || y > 4 || (u && u.getZ(g) > u.getX(g))) continue;
        const b = m.getX(g),
          w = m.getZ(g);
        let k = v.at(-1);
        ((!k || (k.x - b) ** 2 + (k.z - w) ** 2 > 1) && ((k = { x: b, z: w, sum: new B(), n: 0 }), v.push(k)),
          (k.sum.x += b),
          (k.sum.y += y),
          (k.sum.z += w),
          k.n++);
      }
      for (const g of v) {
        const { x: y, y: b, z: w } = g.sum.divideScalar(g.n);
        a(y, b, w);
      }
    }
    if (((this.posts = c('lantern-rows')), (this.rows = []), this.posts))
      for (let m = 0; m < this.posts.instanceMatrix.count; m++) (a(0, 2.3, 0), this.rows.push(s.pop()));
  }
  sample(t, o, c) {
    var a;
    (a = this.grove) == null || a.updateWorldMatrix(!0, !1);
    for (const i of this.list)
      (i.gate && !(i.gate.active ?? i.gate.value)) ||
        (i.local && i.pos.copy(i.local).applyMatrix4(this.grove.matrixWorld), this.offer(i, t, o, c));
    const s = this.posts;
    if (s)
      for (let i = 0; i < s.count; i++) {
        const n = s.instanceMatrix.array,
          r = n[16 * i + 12],
          p = n[16 * i + 14];
        if (Math.abs(r - o.x) > 11 || Math.abs(p - o.z) > 11) continue;
        const f = this.rows[i];
        (f.pos.set(r, 2.3, p),
          (f.phase = r * 1.67 + p * 2.13),
          (f.id = -1e6 - f.phase),
          this.offer(f, t, o, c));
      }
  }
  offer(t, o, c, s) {
    const a = (t.pos.x - c.x) ** 2 + (t.pos.z - c.z) ** 2;
    if (a >= 121) return;
    const i = gl(1, (121 - a) / 85),
      n = t.phase;
    ((t.power =
      t.base * i * (1 + 0.105 * Ii(8 * s + n) + 0.056 * Ii(14 * s - n) + 0.035 * Ii(21 * s + 2 * n))),
      (t.score = (t.base * 0.43 * i) / (1 + a * 0.052)),
      o.push(t));
  }
}
const { min: ls, max: nn, cos: sn, sin: cs, hypot: Ui, abs: yn } = Math,
  Md = 2 * Math.PI,
  fs = (e, t, o, c) => (e.x - t) ** 2 + (e.z - o) ** 2 < c * c;
function ps(e, t, o, c, s, a, i, n, r) {
  const p = e.x - o,
    f = e.z - c,
    l = p * s + f * a;
  return l > i - t && l < n + t && yn(p * a - f * s) < r * 0.5 + t;
}
function zd(e, t, o, c, s) {
  var k;
  const { e: a = 'slam', x: i, z: n, r, dx: p, dz: f, n: l, len: d, w: h, dur: m } = o,
    u = a === 'khunt' ? m + (o.lock ?? o.t ?? 0.6) : a === 'blast' ? 0 : o.t,
    v = s || t,
    g = (z, x) => e.protect(z, x, v),
    y = (z, x = u, M = 0, P = !1) =>
      e.emit(z, {
        color: c,
        owner: v,
        delay: x,
        follow: P,
        impact: !0,
        attack: 0,
        hold: M,
        peak: M ? 18 : 26,
        radius: M ? 7 : 9,
        release: M ? 0.38 : 0.78,
      }),
    b = e.game.player.pos,
    w = Math.atan2(b.z - n, b.x - i);
  switch (
    (u > 0 &&
      a !== 'charge' &&
      e.emit((t == null ? void 0 : t.pos) || o, {
        color: c,
        owner: v,
        peak: 10,
        attack: u,
        radius: 7,
        release: 0.3,
      }),
    a)
  ) {
    case 'slam':
      (g(u, (z, x) => fs(z, i, n, r + x)), y(o));
      break;
    case 'blast':
      y(o);
      break;
    case 'charge':
    case 'kpull': {
      const z = o.drag || 0;
      (g(u, (x, M) => ps(x, M, i, n, p, f, z, d, h)),
        a === 'charge' && t && !o.s
          ? y(t.pos, u, 0.35, !0)
          : y({ x: i + p * (d + z) * 0.5, z: n + f * (d + z) * 0.5 }));
      break;
    }
    case 'kfan': {
      const z = L0(o);
      (g(u, (x, M) => z.some(([P, S]) => ps(x, M, i, n, P, S, 0, d, h))), y(o));
      break;
    }
    case 'kcone':
      (g(u, (z, x) => {
        const M = z.x - i,
          P = z.z - n,
          S = Ui(M, P);
        return S < r + x && (S < 1.2 + x || M * p + P * f > S * sn(ls(Math.PI, o.a + x / S)));
      }),
        y({ x: i + p * r * 0.5, z: n + f * r * 0.5 }));
      break;
    case 'kdonut': {
      const z = (o.r0 + o.r1) * 0.5;
      (g(u, (x, M) => yn(Ui(x.x - i, x.z - n) - z) < (o.r1 - o.r0) * 0.5 + M),
        y({ x: i + sn(w) * z, z: n + cs(w) * z }));
      break;
    }
    case 'khunt':
      g(u, (z, x) => o.marks.some((M) => !M.gone && fs(z, M.x, M.z, r + x)));
      for (const z of o.marks) y(z, u, 0, !0);
      break;
    case 'kdrop': {
      let z = 0;
      for (const [x, M, P] of o.pts) (y({ x, z: M }, P + u), (z = nn(z, P + u)));
      g(z, (x, M, P) => o.pts.some(([S, $, A]) => P >= A && P + 1e-8 < A + u && fs(x, S, $, r + M)));
      break;
    }
    case 'klanes': {
      const z = [];
      let x = 0;
      for (let M = 0; M < l; M++) {
        if ((k = o.skip) != null && k.includes(M)) continue;
        const P = (M - (l - 1) * 0.5) * o.sp,
          S = u + (o.flip ? l - 1 - M : M) * (o.gap || 0),
          $ = i - p * o.back - f * P,
          A = n - f * o.back + p * P;
        (y({ x: $ + p * d * 0.5, z: A + f * d * 0.5 }, S), z.push({ a: $, b: A, at: S }), (x = nn(x, S)));
      }
      g(x, (M, P, S) => z.some(($) => S + 1e-8 < $.at && ps(M, P, $.a, $.b, p, f, 0, d, h)));
      break;
    }
    case 'kcells': {
      g(u, (M, P) => o.cells.some(([S, $]) => nn(yn(M.x - S), yn(M.z - $)) < o.half + P));
      let z,
        x = 1 / 0;
      for (const M of o.cells) {
        const P = (b.x - M[0]) ** 2 + (b.z - M[1]) ** 2;
        P < x && ((x = P), (z = M));
      }
      z && y({ x: z[0], z: z[1] });
      break;
    }
    case 'kripple': {
      const z = r / o.speed;
      g(u + (l - 1) * o.gap + z, (x, M, P) => {
        const S = Ui(x.x - i, x.z - n);
        for (let $ = 0; $ < l; $++) {
          const A = (P - u - $ * o.gap) * o.speed;
          if (A <= r && (A >= 0 || !$) && yn(S - nn(0, A)) < o.band * 0.5 + M) return !0;
        }
        return !1;
      });
      for (let x = 0; x < l; x++)
        y(
          (M, P) => {
            const S = ls(r, P * o.speed);
            M.set(i + sn(w) * S, 2.6, n + cs(w) * S);
          },
          u + x * o.gap,
          z,
        );
      break;
    }
    case 'korbit':
    case 'ksweep': {
      const z = a === 'korbit',
        x = z ? h : o.turn / m,
        M = z ? o.R : d * 0.53,
        P = (S, $) => o.a0 + ls(m, nn(0, $)) * x + (S * Md) / l;
      g(u + m, (S, $, A) => {
        for (let F = 0; F < l; F++) {
          const j = P(F, A - u),
            q = sn(j),
            L = cs(j);
          if (z ? fs(S, i + q * M, n + L * M, r + $) : ps(S, $, i, n, q, L, 0, d, h)) return !0;
        }
        return !1;
      });
      for (let S = 0; S < ls(l, 3); S++)
        y(
          ($, A) => {
            const F = P(S, A);
            $.set(i + sn(F) * M, 2.6, n + cs(F) * M);
          },
          u,
          m,
        );
      break;
    }
  }
}
const { min: rn, max: _i } = Math,
  Sd = {
    caibang: 16756800,
    caibangBong: [10020006, 16756571, 16742702, 13565844],
    thieulam: 16757325,
    thieulamQuyen: 16764784,
    vodang: 16773040,
    vodangKhi: 16773040,
    ngami: [9362175, F0.light, 11065599, Gr.light],
    ngamiKiem: 8902143,
    ngudoc: 10152528,
    ngudocDao: 7862400,
    thienvuong: 5824242,
    thienvuongThuong: 16764818,
    thanhthanhXoa: 16759398,
  };
function yl(e, t, o = !1) {
  var a;
  const c = e.sect.id;
  if (c === 'thanhthanh')
    return [16736555, 8360703, 16757831][
      ((((a = e.kit) == null ? void 0 : a.face) || 0) + (o && t === 2 ? 1 : 0)) % 3
    ];
  const s = Sd[c] ?? e.sect.color;
  return Array.isArray(s) ? s[t - 1] : s;
}
const Pd = {
  caibang: [0, 0, 5, 1.2],
  caibangBong: [0, 0, 4],
  thieulam: [0, 0, 3.5, 9],
  thieulamQuyen: [0, 1.1, 5],
  vodang: [0, 2.4, 3, 2],
  vodangKhi: [0, 5, 2.8, 5.6],
  ngami: [0, 3, 1.8, 6],
  ngamiKiem: [0, 1.5, 5, 1.8],
  ngudoc: [0, 0, 8],
  ngudocDao: [0, 1, 0, 4],
  thienvuong: [1, 1, 3, 4],
  thienvuongThuong: [0, 8, 3, 2],
  hoason: [1, 0, 0, 2.4],
  hoasonKhi: [0, 1.6, 2, 7.7],
  thanhthanh: [0, 0, 2, 5.2],
  thanhthanhXoa: [0, 1, 0, 4],
};
class Ad extends yd {
  constructor(t) {
    (super(), (this.game = t), (this.fires = new kd(t.scene, t.world)));
  }
  tick(t, o) {
    const { player: c, started: s } = this.game;
    this.update(t, o, c.pos, s ? this.fires : null);
  }
  resize(t, o) {
    (this.owners.fill(null, t.length),
      (this.lights = t),
      t.length
        ? this.pausedAt != null &&
          (o > this.pausedAt && this.update(o - this.pausedAt, [], this.game.player.pos),
          (this.pausedAt = null))
        : (this.pausedAt ??= o));
  }
  gather(t, o) {
    const c = _i(0.09, t.sect.skills[o].delay || 0);
    this.emit(t.pos, {
      owner: t,
      follow: !0,
      color: yl(t, o),
      peak: o === 4 ? 22 : 17,
      radius: 7,
      height: 2.65,
      attack: c,
      hold: 0.035,
      release: 0.42,
    });
  }
  release(t, o, c) {
    var z;
    if (o < 1 || o > 4) return;
    const { id: s, skills: a } = t.sect,
      i = a[o],
      n = o === 4,
      r = yl(t, o, !0),
      p = ((z = Pd[s]) == null ? void 0 : z[o - 1]) || 0,
      f = i.aim === 'area',
      l = i.aim === 'self',
      d = l && !((s === 'thanhthanh' && o === 3) || (s === 'thienvuongThuong' && o === 2)),
      { x: h, z: m } = t.pos,
      u = c.dir,
      v = (x) => ({ x: h + u.x * x, z: m + u.z * x }),
      g = f ? c.point : l ? t.pos : v(rn(3.7, i.range * 0.37)),
      y = rn(11, 6.6 + (i.radius || 3) * 0.64),
      b = n ? 0.26 : 0.145,
      w = s === 'thanhthanh',
      k = d ? t : null;
    (this.emit(g, {
      color: r,
      follow: d,
      owner: k,
      peak: w ? 32 : n ? 29 : 24,
      radius: y,
      height: w ? 2.45 : 2.85,
      attack: b,
      hold: n ? 0.23 : 0.12,
      release: n ? 1.45 : 1.24,
    }),
      p &&
        this.emit(g, {
          color: r,
          follow: d,
          owner: k,
          peak: w ? 21 : n ? 17 : 13,
          radius: y,
          height: 2.6,
          attack: 0.42,
          hold: _i(0, p - 0.7),
          release: 0.84,
          flicker: 0.055,
        }),
      s === 'vodangKhi' &&
        o === 3 &&
        this.emit(v(10), { color: r, peak: 20, radius: 8, attack: 0.38, hold: 2.25, release: 0.6 }));
  }
  moving(t, o, c, s, a = 27) {
    return this.light(t, {
      color: o,
      owner: s,
      follow: !0,
      peak: a,
      radius: 8.5,
      attack: 0.09,
      hold: _i(0.05, c - 0.09),
      release: 0.47,
      weight: 1.24,
    });
  }
  front(t, o, c, s, a, i, n) {
    return this.moving(
      (r, p) => {
        const f = s(rn(p, a));
        r.set(t + f * c.x, 2.45, o + f * c.z);
      },
      i,
      a,
      n,
    );
  }
  ranks(t, o, c, s, a, i) {
    for (let n = 0; n < s.ranks; n++)
      this.emit(
        (r, p) => {
          const f = rn(s.len, s.start + p * s.speed);
          r.set(t + f * c.x, 2.85, o + f * c.z);
        },
        {
          color: a,
          owner: i,
          peak: 23,
          delay: s.lead + n * s.gap,
          attack: 0.26,
          hold: (s.len - s.start) / s.speed - 0.26,
          release: 0.45,
        },
      );
  }
  dragon(t, o) {
    this.moving(t.headPos, t.pal.light, o, t.head);
  }
  shot(t, o) {
    this.emit(t.position, {
      color: t.material.color,
      follow: !0,
      peak: 10,
      radius: 5,
      attack: 0.09,
      hold: o,
      release: 0.12,
      weight: 0.63,
      owner: t,
    });
  }
  boss(t, o, c, s) {
    zd(this, t, o, c, s);
  }
  hazard({ x: t, z: o, r: c, t: s, delay: a = 0 }, i) {
    if ((this.protect(a + s, (r, p) => (r.x - t) ** 2 + (r.z - o) ** 2 < (c + p) ** 2), c < 3)) return;
    const n = rn(0.5, s);
    this.emit(
      { x: t, z: o },
      { color: i, delay: a, radius: c, peak: 10, impact: !0, attack: 0, hold: s - n, release: n },
    );
  }
}
function $d(e) {
  const { fx: t } = e;
  t.makeLighting = () => new Ad(e);
  let o, c;
  t.warmLighting = () => {
    ((o ||= t.keepMesh(e.arrowGeo, e.arrowMat)),
      t.lighting &&
        !c &&
        ((c = t.keepMesh(t.debris.mesh.geometry, t.debris.matFull, !0)), (c.castShadow = !0)));
  };
}
const Ua = 0,
  Jo = 1,
  Bs = 2,
  Ea = 3,
  sa = 4,
  Qs = 5,
  In = 6,
  Ni = new Map();
function Fd(e) {
  const t = [],
    o = [],
    c = [],
    s = e === Ea,
    a = s ? 4 : 24,
    i = s ? 6 : 4;
  for (let r = 0; r <= a; r++) {
    const p = r / a,
      f = Math.sin(Math.PI * p);
    let l, d, h;
    switch (e) {
      case Ua:
        ((l = Math.pow(f, 0.54) * (0.25 + 1.27 * p)), (d = 0.11 * f), (h = 0.29 * p * p));
        break;
      case Jo:
        ((l = Math.pow(f, 0.65) * (0.67 + 0.62 * p)), (d = 0.64 * f), (h = 0.39 * p * p));
        break;
      case Bs:
        ((l = f * (1.34 - p)), (d = 2.35 * f), (h = 0.9 * f));
        break;
      case sa:
        ((l = f * (1.57 - 1.13 * p)), (d = 2.56 * f), (h = 0.35 * Math.sin(6 * p)));
        break;
      case Qs:
        ((l = Math.pow(f, 0.8)), (d = 0.75 * Math.sin(5 * p)), (h = 0.85 * f));
        break;
      case In:
        ((l = 0.84 - 0.3 * p), (d = 0.55 * Math.sin(7 * p)), (h = 0.78 * Math.sin(4 * p)));
        break;
    }
    for (let m = 0; m <= i; m++) {
      const u = (m / i) * 2 - 1;
      if (s) {
        const v = u * Math.PI + 0.19 * r,
          g = [0.31, 0.83, 1, 0.71, 0.06][r] * (1 + 0.18 * Math.sin(9 * v));
        t.push(Math.sin(v) * g + 0.19 * p, p + 0.057 * g * Math.sin(v * 2), Math.cos(v) * g);
      } else {
        const v = e === sa && u < -0.8 && r % 3 === 1 ? 0.61 : 1,
          g = e === In && r === a ? 0.12 * (1 - Math.abs(u)) : 0;
        t.push(d + u * l * v, p - g, h + l * (0.47 - 0.49 * Math.abs(u) + u * (p - 0.5)));
      }
      if ((o.push(u, p), r && m)) {
        const v = r * (i + 1) + m,
          g = v - i - 1;
        c.push(g - 1, g, v, g - 1, v, v - 1);
      }
    }
  }
  const n = new ye();
  return (n.setAttribute('position', new re(t, 3)), n.setAttribute('uv', new re(o, 2)), n.setIndex(c), n);
}
function jd(e) {
  const t = new Me({
    side: Ie,
    transparent: !0,
    depthWrite: !1,
    uniforms: { kind: { value: e } },
    vertexShader: `
      varying vec3 vInk;
      varying vec2 vP;
      void main(){
        vInk=instanceColor;
        vP=uv;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec3 vInk;
      varying vec2 vP;
      uniform int kind;
      const vec3 gold=vec3(2.18,1.04,.26);
      float line(float d,float w) {
        return 1.-smoothstep(w,w+max(.009,fwidth(d)*.72),abs(d));
      }
      void main(){
        float s=vP.x,t=vP.y,x=abs(s),seed=vInk.y;
        float spine=line(s,.035),edge=smoothstep(.76,1.,x);
        float grain=fract(52.982*fract(dot(floor(vP*vec2(41.,143.)),vec2(.0671,.00584))));
        float rim=step(0.,s)*.31+.74+.18*grain;
        float a=vInk.x, light=vInk.z;
        vec3 c;
        if(kind<2) {
          float vein=t-.104*x-.06*x*x+.015*sin(t*23.+seed);
          float barbs=.48+.49*cos(vein*169.);
          float split=smoothstep(.35,.92,x)*smoothstep(.52,.84,barbs);
          if(kind==0) {
            // Gold iris, lapis ring, ink pupil and a single glint.
            float q=length(vec2(s*1.25,(t-.727)*6.36));
            c=mix(vec3(.014,.085,.101),vec3(.026,.65,.59),barbs*.64+.23*t);
            c+=gold*(spine*.6*(1.-smoothstep(.53,.61,t))+edge*.12);
            vec3 eye=mix(vec3(.008,.012,.035),vec3(.036,.33,.95),smoothstep(.29,.43,q));
            eye=mix(eye,vec3(.036,1.22,.94),smoothstep(.48,.62,q));
            eye+=gold*(line(q-.78,.06)*.94+line(q-.94,.012)*.36);
            eye+=vec3(1.8)*line(length(vec2(s+.12,(t-.76)*5.)),.055);
            c=mix(eye,c,smoothstep(.89,1.04,q));
          } else {
            c=mix(vec3(.28,.68,.93),vec3(1.26,1.49,1.63),barbs*.7+.25*spine);
            c*=1.-.87*smoothstep(.72,.84,vein+.07*seed);
            c+=vec3(.7,.94,1.35)*(spine+edge*.36);
            c+=vec3(.91,.056,.018)*line(vein-.794,.014);
          }
          a*=1.-split*.8;
        } else if(kind==2) {
          c=mix(vec3(.44,.065,.024),gold,smoothstep(-.95,.36,s));
          c+=vec3(1.63,1.7,1.46)*line(s-.76,.064);
          a*=.46+.52*smoothstep(-.64,.28,s);
        } else if(kind==3) {
          float face=floor((s+1.)*3.);
          float facet=.52+.36*cos(face*15.+seed*3.);
          float seam=t*4.+.28*sin(8.*s+seed)+.16*grain;
          c=vec3(.25,.19,.16)*facet;
          c+=gold*(.46*line(fract((s+1.)*3.+.5)-.5,.009)*facet+
             line(fract(seam)-.5,.012)*(.25+light)*smoothstep(.27,.56,t)+smoothstep(.82,1.,t));
        } else if(kind==4) {
          c=mix(vec3(.014,.067,.072),vec3(.15,1.11,.59),smoothstep(.0,.84,s));
          c+=vec3(1.53,1.96,1.34)*line(s-.84,.047)+gold*(.41*spine+.25*edge);
        } else if(kind==5) {
          float scale=fract(6.*t-.23*x*x);
          c=mix(vec3(.14,.018,.21),vec3(.096,.55,.19),scale);
          c+=vec3(.98,1.63,.18)*(.62*line(scale-.85,.031)+.77*edge);
        } else {
          float knot=line(fract(t*7.+x*.45)-.5,.031)*step(x,.62);
          c=mix(vec3(.19,.007,.006),vec3(1.,.12,.019),t);
          c+=gold*(knot*.5+.74*line(x-.78,.024)+line(t-.86,.016));
        }
        gl_FragColor=vec4(c*rim*(.76+seed*.33+.6*light),a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  return ((t.forceSinglePass = !0), t);
}
function bc(e) {
  return (Ni.has(e) || Ni.set(e, { geometry: Fd(e), material: jd(e) }), Ni.get(e));
}
const qd = {
    peacockKing: Ua,
    craneSage: Jo,
    leopardKing: Bs,
    rhinoKing: Ea,
    kingMantis: sa,
    kingViper: Qs,
    kingMonkey: In,
  },
  { sin: We, cos: nt, PI: _a, max: i1, min: r1 } = Math,
  Xt = 2 * _a,
  Ts = new WeakMap(),
  wl = [17, 12, 8, 16, 6, 18, 12],
  kc = [0.19, 0.145, 0.072, 0.23, 0.14, 0.15, 0.114],
  Mc = [1.59, 1.48, 1.65, 0.74, 2.05, 0.93, 1.36],
  co = (e) => ((e = r1(1, i1(0, e))), e * e * (3 - 2 * e)),
  qa = (e) => (e * 0.618034 + 0.31) % 1;
function Ld(e) {
  const { geometry: t, material: o } = bc(Ua);
  e.keepMesh(t, o, !0);
}
function Td(e, t) {
  Ts.has(e) || Ts.set(e, { idle: [], active: 0 });
  const o = Ts.get(e);
  if (o.active >= Math.ceil(6 * e.budget)) return;
  o.active++;
  const { geometry: c, material: s } = bc(t),
    a = o.idle.pop() || new Wa(c, s, 54);
  return (
    (a.geometry = c),
    (a.material = s),
    (a.frustumCulled = !1),
    (a.renderOrder = 9),
    (a.count = 0),
    e.scene.add(a),
    a
  );
}
const xl = new qo(),
  Rd = new et();
function wn(e, t, o, c, s, a, i, n, r, p, f, l) {
  if (f <= 0.002 || e.count >= e.instanceMatrix.count) return;
  const d = nt(a),
    h = We(a),
    m = nt(i),
    u = We(i),
    v = nt(n),
    g = We(n);
  (xl.set(
    r * (d * v - h * u * g),
    p * h * m,
    r * (d * g + h * u * v),
    o,
    r * m * g,
    p * u,
    -r * m * v,
    c,
    r * (-h * v - d * u * g),
    p * d * m,
    r * (-h * g + d * u * v),
    s,
    0,
    0,
    0,
    1,
  ),
    e.setMatrixAt(e.count, xl),
    e.setColorAt(e.count++, Rd.setRGB(f, qa(t), l)));
}
function us(e, t, o) {
  var c;
  return (c = e.model) != null && c.getAnchor
    ? e.model.getAnchor(t, o)
    : (o.copy(e.pos), (o.y += e.height * 0.56), o);
}
function Vd(e, t, o) {
  const { mesh: c, king: s, kind: a, face: i, n, left: r, right: p, age: f } = e,
    l = co(t),
    d = co((t - 0.53) * 2),
    h = a === Ua || a === Jo,
    m = a === Bs || a === sa || a === Jo;
  m
    ? (us(s, a === Jo ? 'wingL' : 'handL', r), us(s, a === Jo ? 'wingR' : 'handR', p))
    : a !== Ea &&
      (us(s, a === Ua ? 'chest' : a === Qs ? 'mouth' : 'weaponTip', r), a === In && us(s, 'staffBack', p));
  for (let u = 0; u < n; u++) {
    const v = u % 2 ? 1 : -1,
      g = qa(u),
      y = u / (n - 1),
      b = y * 2 - 1,
      w = (m || a === In) && v > 0 ? p : r;
    let k = w.x,
      z = w.y,
      x = w.z,
      M = i,
      P = 0,
      S = 0,
      $ = (0.51 + l * 0.49) * (0.73 + 0.45 * g);
    if (a === Ua) {
      const A = b * (0.45 + 1.02 * l),
        F = (s.height * 0.47 + l * 0.91) * (s.grown || 1),
        j = F * We(A);
      ((k += nt(i) * j - We(i) * 1.07),
        (x -= We(i) * j + nt(i) * 1.07),
        (z += F * nt(A) * 0.81),
        (M += b < 0 ? -_a / 2 : _a / 2),
        (P = _a / 2 - Math.abs(A) + 0.065 * We(7 * f + g * Xt)),
        (S = b < 0 ? -1.39 : 1.39));
    } else if (a === Jo)
      ((M += v * (0.8 + y * 0.98)),
        (P = 0.3 + 0.84 * g + 0.23 * We(f * 5 + y * 5)),
        (S = v * (0.49 + y * 1.12)),
        (z += 0.29 * y),
        (k += nt(i) * v * l * (0.5 - y)),
        (x -= We(i) * v * l * (0.5 - y)));
    else if (a === Bs || a === sa) {
      const A = Math.floor(u / 2) - (n / 2 - 1) * 0.5,
        F = A * (a === sa ? 0.35 : 0.22);
      ((k += nt(i) * F),
        (x -= We(i) * F),
        (M += v * (0.91 - 0.79 * l) + 0.1 * A),
        (P = (a === sa ? 1.36 : 0.92) - 0.94 * l + 0.13 * A),
        (S = v * (0.48 + l * 1.47)));
    } else if (a === Ea) {
      M += y * Xt + l * 0.24;
      const A = s.radius + 1.36 + g * 0.74 - 0.63 * l;
      ((k = s.pos.x + We(M) * A),
        (x = s.pos.z + nt(M) * A),
        (z = s.pos.y - 0.28 + l * (0.41 + 0.61 * g)),
        (P = 1.35 + 0.65 * g),
        (S = g * Xt + f));
    } else if (a === Qs) {
      const A = Xt * y + f * 3.48,
        F = v * (0.36 + 0.29 * y + l * (0.66 + 0.33 * nt(A))),
        j = 0.27 + l * 1.27 * y;
      ((k += F * nt(i) + j * We(i)),
        (x -= F * We(i) - j * nt(i)),
        (z += 0.37 * We(A) - 0.43),
        (M += v * (0.32 - 0.58 * We(A))),
        (P = 0.48 * nt(A)),
        (S = A),
        ($ *= 0.81));
    } else {
      M += Xt * y + f * 3.4;
      const A = (0.43 + l * 0.68) * (0.5 + g * 0.72);
      ((k += We(M) * A),
        (x += nt(M) * A),
        (z = i1(s.pos.y + 0.14, z + 0.39 * We(2 * M) - 0.29)),
        (M += 1.75),
        (P = 0.28 + g * 0.64),
        (S = f + y * Xt));
    }
    wn(c, u, k, z, x, M, P, S, kc[a] * $, Mc[a] * $, o * (h ? 0.93 : 0.82), d);
  }
}
function Cd(e, t) {
  const { mesh: o, kind: c, ev: s, dirs: a, n: i, face: n } = e,
    r = kc[c],
    p = Mc[c];
  if (s.e === 'korbit') {
    const f = co((s.dur - t) * 4);
    for (let l = 0; l < s.n; l++) {
      const d = s.a0 + t * s.w + (l * Xt) / s.n;
      for (let h = 0; h < 3; h++) {
        const m = d - (0.13 + h * 0.067) * Math.sign(s.w),
          u = s.R + 0.32 * We(t * 5 + l + 0.68 * h);
        wn(
          o,
          l + h,
          s.x + nt(m) * u,
          1 + 0.36 * nt(t * 4 + l + h),
          s.z + We(m) * u,
          (s.w > 0 ? _a : 0) - m,
          0.16 + 0.18 * h,
          0.8 * We(t * 4 + l) + h,
          r * 1.07,
          p * (1.47 - 0.21 * h),
          f * (0.87 - 0.14 * h),
          0.4,
        );
      }
    }
  } else if (s.e === 'kdrop')
    for (let f = 0; f < s.pts.length; f++) {
      const [l, d, h] = s.pts[f],
        m = t - h;
      if (m < 0 || m > 0.68) continue;
      const u = m / 0.68;
      for (let v = 0; v < 5; v++) {
        const g = (v * Xt) / 5 + f,
          y = s.r * u * (0.53 + 0.37 * qa(f + v));
        wn(
          o,
          f + v,
          l + We(g) * y,
          0.11 + u * (1 - u) * (2 + 3 * qa(v)),
          d + nt(g) * y,
          g,
          1.5 - 1.75 * u,
          f + u * 5,
          r * 0.86,
          p * 0.79,
          1 - co(u),
          1 - u,
        );
      }
    }
  else if (s.e === 'kripple')
    for (let f = 0; f < s.n; f++) {
      const l = (t - f * s.gap) * s.speed;
      if (l < 0.1 || l > s.r) continue;
      const d = co((s.r - l) / 2) * co(l / 2);
      for (let h = 0; h < i; h++) {
        const m = (h * Xt) / i + f * 1.49,
          u = qa(h + f),
          v = 0.36 + 0.52 * u + 0.23 * We(l * 1.5 + h);
        wn(
          o,
          h,
          s.x + We(m) * l,
          0.08,
          s.z + nt(m) * l,
          m,
          1.17 + u * 0.71,
          l * 0.64 + h,
          r * v,
          p * v,
          d * 0.87,
          0.47,
        );
      }
    }
  else {
    const f = r1(1, t / 0.59),
      l = 1 - (1 - f) ** 3,
      d = 1 - co(f),
      h = (a == null ? void 0 : a.length) || i;
    for (let m = 0; m < h; m++) {
      const u = qa(m);
      let v = n,
        g;
      a
        ? ((v = Math.atan2(a[m][0], a[m][1])), (g = 1 + (s.len - p - 1) * l))
        : s.e === 'kcone'
          ? ((v += ((m + 0.5) / i - 0.5) * s.a * 2), (g = 1 + (s.r - p - 1) * l * (0.66 + 0.34 * u)))
          : ((v += (Xt * m) / i + l * 0.4), (g = s.r0 + (s.r1 - s.r0 - p) * l));
      const y = c === Ea ? 0.12 : 0.55;
      wn(
        o,
        m,
        s.x + We(v) * g,
        y + 0.92 * We(_a * f) * u,
        s.z + nt(v) * g,
        v,
        c === Ea ? 1.26 : 0.21 + 0.57 * f,
        m + 0.78 * f,
        r * 1.27,
        p,
        d,
        0.88,
      );
    }
  }
}
function Id(e) {
  return e.e === 'korbit'
    ? e.dur
    : e.e === 'kripple'
      ? (e.n - 1) * e.gap + e.r / e.speed
      : e.e === 'kdrop'
        ? e.pts.reduce((t, o) => i1(t, o[2]), 0) + 0.68
        : 0.59;
}
function G5(e, t, o) {
  const c = e.fx,
    s = qd[t == null ? void 0 : t.type];
  if (s == null || t.dead || c.budget < 0.5 || !e.near(t.pos, 32) || !(o.nm || o.of)) return;
  const a = Td(c, s);
  if (!a) return;
  a.name = 'cinder-kings/' + t.type;
  const i = o.e === 'ward' || o.e === 'mirage' || !o.e,
    n = o.e === 'ward' ? 0.96 : o.e === 'mirage' ? 0.34 : o.t || 0.76,
    r = n + (i ? 0.16 : Id(o)),
    p = {
      mesh: a,
      kind: s,
      king: t,
      ev: o,
      age: 0,
      left: new B(),
      right: new B(),
      n: c.budget >= 0.8 ? wl[s] : 2 * Math.ceil(wl[s] / 4),
      dirs: o.e === 'kfan' ? L0(o) : null,
      face: o.dx != null ? Math.atan2(o.dx, o.dz) : t.rotY || 0,
    },
    f = {
      update(l) {
        if (((p.age += l), t.dead || e.over || p.age >= r)) return !1;
        const d = p.age - n;
        return (
          (a.count = 0),
          d < 0.16 && !o.again && Vd(p, r1(1, p.age / n), co(p.age / 0.19) * (1 - co(d / 0.16))),
          d >= 0 && !i && Cd(p, d),
          (a.visible = a.count > 0),
          a.visible && ((a.instanceMatrix.needsUpdate = !0), (a.instanceColor.needsUpdate = !0)),
          !0
        );
      },
      dispose() {
        if (!a.parent) return;
        a.removeFromParent();
        const l = Ts.get(c);
        (l.active--, l.idle.push(a));
      },
    };
  (f.update(0), c.add(f));
}
const { cos: Mt, sin: _e, PI: ea } = Math,
  $n = 2 * ea,
  Oi = new Map();
function Ud(e) {
  const t = [],
    o = [],
    c = [],
    s = [];
  function a(i, n, r = 46) {
    for (let p = 0; p <= r; p++) {
      const f = p / r,
        [l, d, h, m, u, v] = n(f, i),
        g = Math.pow(Math.max(0.001, _e(f * ea)), 0.66) * (1.31 - 0.68 * f);
      for (const b of [-1, 1]) {
        const w = g * (b === 1 ? 0.66 : -0.34);
        (t.push(l + m * w, d + u * w, h + v * w), o.push(f, b > 0 ? 1 : 0), c.push(i));
      }
      const y = c.length;
      p && s.push(y - 4, y - 2, y - 3, y - 2, y - 1, y - 3);
    }
  }
  if (e === 'cut' || e === 'fan') {
    const i = e === 'fan';
    for (let n = 0; n < (i ? 5 : 2); n++)
      a(n, (r) => {
        const p = (r - 0.5) * (i ? 1.92 : 2.89),
          f = 1 - n * 0.073 + 0.039 * _e(r * 4);
        return [_e(p) * f, 0.48 + 0.48 * _e(p + n * 0.51), Mt(p) * f, -_e(p) * 0.39, 0.26, -Mt(p) * 0.39];
      });
  } else if (e === 'wave' || e === 'step') {
    const i = e === 'step';
    for (let n = 0; n < (i ? 4 : 6); n++)
      a(n, (r) => {
        const p = n % 2 ? 1 : -1,
          f = r * ea + 1.11 * n;
        return [
          p * (0.21 + 0.61 * _e(r * ea) + 0.108 * _e(f)),
          0.23 + 0.17 * n + 0.22 * _e(f + r * 3),
          r,
          -0.27 * p,
          0.36,
          0.017,
        ];
      });
  } else if (e === 'river' || e === 'cloud' || e === 'viper') {
    const i = e === 'river',
      n = e === 'viper';
    for (let r = 0; r < (i ? 7 : 4); r++)
      a(
        r,
        (p) => {
          const f = p * (n ? 11.7 : 6.37) + r * 2.39,
            l = _e(p * ea),
            d = 0.19 + (0.35 + 0.16 * (r % 3)) * l;
          return [
            Mt(f) * d,
            (i ? 0.31 : 0.6) + (0.31 + 0.147 * l) * _e(f) + 0.087 * r,
            p,
            Mt(f) * 0.37,
            _e(f) * 0.58,
            0.042,
          ];
        },
        65,
      );
  } else if (e === 'thunder')
    for (let i = 0; i < 6; i++)
      a(
        i,
        (n) => {
          const r = ($n * i) / 6,
            p = 0.86 - 0.6 * n,
            f = 0.14 * _e(n * 127 + i * 8) + 0.079 * Mt(n * 426);
          return [p * Mt(r) + f, n, p * _e(r) + 0.5 * f, 0.084, 0, 0.091];
        },
        32,
      );
  else if (e === 'lotus' || e === 'thorn') {
    const i = e === 'lotus' ? 8 : 5;
    for (let n = 0; n < i; n++)
      a(
        n,
        (r) => {
          const p = (n * $n) / i + _e(ea * r) * 0.391,
            f = 0.24 + 0.741 * _e(r * 1.98);
          return [f * Mt(p), r ** 2, f * _e(p), -_e(p) * 0.31, -0.157, Mt(p) * 0.31];
        },
        28,
      );
  } else {
    const i = e === 'temple',
      n = e === 'wind';
    for (let r = 0; r < (i ? 3 : 5); r++)
      a(
        r,
        (p) => {
          const f = p * (n ? 5.812 : 4.24) + 2.4 * r,
            l = (1 - 0.071 * r) * (0.67 + 0.34 * p),
            d = i ? 0.17 + 0.26 * r : n ? 0.085 + 0.546 * p + 0.038 * r : 0.15 + 0.718 * p;
          return [l * _e(f), d + 0.091 * _e(p * $n), l * Mt(f), _e(f) * 0.067, 0.391, Mt(f) * 0.067];
        },
        55,
      );
  }
  return zc(t, o, c, s);
}
function zc(e, t, o, c, s) {
  const a = new ye();
  return (
    a.setAttribute('position', new re(e, 3)),
    a.setAttribute('uv', new re(t, 2)),
    a.setAttribute('lane', new re(o, 1)),
    a.setIndex(c),
    s && (a.setAttribute('launch', new re(s, 3)), a.computeVertexNormals()),
    (a.boundingSphere = new oi(new B(), 2.6)),
    a
  );
}
function _d(e) {
  const t = [],
    o = [],
    c = [],
    s = [],
    a = [],
    i = e === 'prayer',
    n = e === 'petal',
    r = e === 'spark',
    p = e === 'scale',
    f = i ? 17 : n ? 54 : 37,
    l = i ? 1 : n ? 2 : 4;
  for (let d = 0; d < f; d++) {
    const h = d * 2.39996,
      m = 0.673 + 0.283 * _e(d * 25.322),
      u = i ? 0.026 : r ? 0.009 : n ? 0.022 : 0.031,
      v = (i ? 0.097 : n || r ? 0.044 : 0.119) * (0.79 + 0.44 * Mt(d * 37.341));
    for (let g = 0; g < (i ? 5 : 3); g++) {
      const y = g / (i ? 4 : 2);
      for (let b = 0; b <= l; b++) {
        const w = b / l,
          k = i ? 1 : y === 0 ? 0.29 : y === 1 ? 0.018 : 1,
          z = i ? 0.013 * _e(7 * y) : n ? 0.013 * _e(ea * (y + w)) : 0.54 * u * _e(w * $n) * k;
        (t.push((l < 3 ? w * 2 - 1 : Mt(w * $n)) * u * k, (y - 0.5) * 2 * v, z + (p ? 0.054 * y * y : 0)),
          a.push(Mt(h) * m, 0.71 + 0.32 * _e(h * 7.451), _e(h) * m),
          o.push(w, y),
          c.push(d));
        const x = c.length - 1;
        b && g && s.push(x - l - 2, x - 1, x - l - 1, x - l - 1, x - 1, x);
      }
    }
  }
  return zc(t, o, c, s, a);
}
function La(e, t = !1) {
  const o = t ? 'pieces/' + e : e;
  return (Oi.has(o) || Oi.set(o, t ? _d(e) : Ud(e)), Oi.get(o));
}
const l1 = `
  uniform vec3 uCore, uEdge;
  uniform float uAge, uSeed, uGain, uOrder;
  varying vec2 vUv;
  const float TAU=6.283185307;
  ${me}
  float stroke(float x, float w){
    float pixel=max(.0001,fwidth(x)*.74);
    return 1.-smoothstep(w-pixel,w+pixel,abs(x));
  }
`,
  Nd = `
  varying vec2 vUv;
  void main() {
    vUv=uv;
    gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`,
  Od = `
  ${l1}
  void main(){
    vec2 p=(vUv-.5)*2.;
    float r=length(p), t=uAge;
    if (r>.999 || r<.085) discard;
    float a=atan(p.y,p.x)/TAU+.5+uSeed;
    float ash=vnoise(p*6.7+uSeed)+.4*vnoise(p*27.2+uSeed);
    float turn=a+t*.031;
    vec2 f=vec2(fract(turn*uOrder+.5)-.5,r);
    // Overlapping lobes, stitched rays and a double fillet of light.
    float petal=length(vec2(f.x*.87,r-.436));
    float inner=stroke(petal-.294,.005)+stroke(petal-.27,.0026)*.57;
    float r0=.565-.152*cos(f.x*TAU);
    float rays=stroke(f.x,.008)*smoothstep(.17,.32,r)*(1.-smoothstep(.73,.78,r));
    float cage=stroke(r-r0,.003)*.67+inner*.81+rays;
    float arc=stroke(r-.75,.006)+stroke(r-.781,.0025)+stroke(r-.921,.0038)+stroke(r-.938,.0028);
    // Eight trigrams in the earlier-heaven arrangement. Each line is
    // either whole or split at the centre, read from the inside out.
    float panel=fract(a-t*.024)*8.;
    int marks[8]=int[8](7,3,5,1,0,4,2,6);
    float x=abs(fract(panel)-.5);
    float y=(r-.797)/.107;
    float seal=step(0.,y)*step(y,1.);
    int row=int(clamp(y*3.,0.,2.));
    float whole=float((marks[int(floor(panel))%8]>>row)&1);
    float trigrams=stroke(fract(y*3.)-.5,.205)*step(x,.158)*max(whole,step(.029,x));
    // Cloud scrolls joining the trigrams, with a dot of light at the curl.
    vec2 q=vec2((x-.334)*6.,y-.5);
    float curl=length(q*vec2(.87,1.));
    float scroll=stroke(curl-.319-.098*sin(atan(q.y,q.x)*2.),.039);
    float glyph=trigrams+scroll+stroke(curl,.063);
    float ticks=stroke(fract(turn*96.)-.5,.08)*step(.946,r)*step(r,.965);
    float pearl=length(vec2(f.x,.98*(r-.75)));
    float glint=stroke(pearl-.043,.007)+stroke(pearl,.017);
    float spall=smoothstep(.38,.81,ash);
    float path=abs(vnoise(p*5.+ash*.31)-.5);
    float cracks=stroke(path,.005)*smoothstep(.7,.92,ash);
    float ink=clamp(cage*.58+arc+seal*glyph*.72+ticks*.79+glint,0.,1.52);
    float bloom=exp(-abs(r-.75)*26.)+.79*exp(-21.*abs(r-.932));
    float wet=smoothstep(r-.19,r+.06,t*4.+.14);
    float alpha=wet*(1.-smoothstep(.49,1.13,t+(1.-ash)*.31))*uGain;
    float wave=exp(-9.*abs(t*2.35-r));
    vec3 c=uEdge*(.18*bloom+.55*wave+.48*cracks)*spall;
    c+=mix(uEdge,uCore,clamp(glint+ash*.32+wave*.52,0.,1.))*ink*mix(.19,1.,spall);
    float soot=.31*spall*(1.-smoothstep(.77,.998,r));
    gl_FragColor=vec4(c*alpha,alpha*min(.86,soot+ink*.54));
  }
`,
  Wd = `
  uniform float uAge,uSpin;
  varying vec2 vUv;
  varying float vLane;
  attribute float lane;
  void main(){
    vUv=uv;
    vLane=lane;
    vec3 p=position;
    float t=uAge;
    float a=t*uSpin;
    float s=sin(a), c=cos(a);
    p.xz=mat2(c,-s,s,c)*p.xz;
    p.xz*=(1.-.47*pow(1.-t,4.));
    p.y+=sin(3.14159*t)*(.081+.023*lane);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`,
  Hd = `
  ${l1}
  varying float vLane;
  void main(){
    float x=vUv.x,y=vUv.y,t=uAge;
    float seed=uSeed*31.+vLane*.91;
    float q=x*5.-t*3.;
    float n=vnoise(vec2(q+seed,y*4.1-t))+.44*vnoise(vec2(q*3.5,y*11.+seed));
    float phase=y-.32+.18*(n-.65)+.061*sin(q*5.+seed);
    float core=stroke(phase,.018)*1.34;
    float strands=pow(.5+.5*cos(phase*61.+n*6.4),3.);
    float fire=max(0.,1.-2.*abs(phase))*(.41+strands*.75);
    float veil=fire*smoothstep(.24,.91,n-.26*y);
    float etch=exp(-abs(phase)*13.);
    float life=smoothstep(x-.038,x+.113,t*4.8+.12)*(1.-smoothstep(.16,.91,t-.17*x+.22*(1.-n)));
    float ends=smoothstep(0.,.14,x)*(1.-smoothstep(.85,1.,x));
    float glow=clamp(.29*etch+core+.15*strands,0.,1.);
    vec3 col=uCore*glow*(.24+.53*etch)+uEdge*(veil+.23*etch);
    gl_FragColor=vec4(col*life*ends*uGain,1.);
  }
`,
  Dd = `
  uniform float uAge;
  attribute vec3 launch;
  attribute float lane;
  varying vec2 vUv;
  varying float vLane,vLight;
  void main(){
    float t=clamp((uAge-.098*fract(lane*4.14))*1.135,0.,1.);
    float yaw=lane*2.39996+t*(2.+4.*fract(lane*5.47));
    float s=sin(yaw),c=cos(yaw);
    vec3 p=position;
    float angle=sin(lane+t*5.2)*1.122;
    mat2 tilt=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
    p.xy=tilt*p.xy;
    p.xz=mat2(c,-s,s,c)*p.xz;
    p*=smoothstep(.0,.12,t)*(1.-smoothstep(.63,1.,t));
    p.xz+=launch.xz*(.22+.78*(1.-pow(1.-t,2.5)));
    p.y+=launch.y*t*(1.-t)*4.;
    vLight=abs(dot(normalize(normal),vec3(.5,.71,.49)))*(.4+.6*abs(c));
    vLane=lane;
    vUv=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`,
  Ed = `
  ${l1}
  varying float vLane,vLight;
  void main(){
    float edge=max(stroke(vUv.x,.051),stroke(vUv.x-1.,.051));
    float mark=stroke(vUv.y-.72,.027)*step(.15,vUv.x)*step(vUv.x,.85);
    float facet=pow(vLight,2.1);
    float f=clamp(.08+facet*.89+edge*.58+mark*.91,0.,1.);
    vec3 col=mix(uEdge*.09,uCore,f)*(.61+vUv.y*.43);
    float alpha=uGain*(1.-smoothstep(.52,1.,uAge));
    gl_FragColor=vec4(col*alpha,alpha*.93);
  }
`,
  Vr = new Vt(2, 2).rotateX(-Math.PI / 2);
function Sc(e) {
  const t = e === 'seal',
    o = e === 'shards';
  return new Me({
    uniforms: {
      uCore: { value: new et() },
      uEdge: { value: new et() },
      uSeed: { value: 0 },
      uAge: { value: 0 },
      uOrder: { value: 8 },
      uSpin: { value: 0 },
      uGain: { value: 1 },
    },
    vertexShader: t ? Nd : o ? Dd : Wd,
    fragmentShader: t ? Od : o ? Ed : Hd,
    transparent: !0,
    side: Ie,
    depthWrite: !1,
    forceSinglePass: !0,
    blending: t || o ? $0 : Xr,
    premultipliedAlpha: t || o,
    polygonOffset: t,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
}
const fa = `
  uniform float uTime;
  varying vec3 vN, vLP, vI;
  varying vec2 vUv;
  varying float vSeed;
  #ifdef PLUM
    varying vec3 vWP;
    #define EYE (cameraPosition-vWP)
  #else
    varying vec3 vV;
    #define EYE vV
  #endif
  ${me}
  const vec3 moon=vec3(.46,1.29,2.14), pearl=vec3(1.57,2.03,2.32);
  const vec3 rose=vec3(2.45,.48,.81), honey=vec3(2.62,1.42,.38);
  float pen(float x,float w){return 1.-smoothstep(w*.25,w+fwidth(x)*.65,abs(x));}
  float fade(float n){
    return 1.-smoothstep(.015+.51*n,.46+.54*n,vI.r);
  }
  float glint(vec3 N,vec3 V){
    float d=abs(dot(N,normalize(V+vec3(-.48,.82,.31))));
    return pow(d,42.)+.3*pow(d,9.);
  }
  // Premultiplied coverage with a separate, narrow luminous rim.
  void glaze(vec3 dye,float a,vec3 light,float k){
    gl_FragColor=vec4((dye*a+light)*k,a*k);
  }
`,
  bl =
    fa +
    `
  void main(){
    vec3 N=normalize(vN),V=normalize(EYE);
    float rim=pow(max(0.,1.-abs(dot(V,N))),2.);
    vec2 p=vec2(vLP.x+vLP.z*.74,vLP.y-vLP.z*.36);
    float n=fbm(p*vec2(12.,4.)+vSeed);
    float air=pen(n+.06*sin(p.y*16.)-.54,.022);
    float edge=pen(fract(vUv.x*6.+.5)-.5,.046);
    float facet=dot(N,vec3(-.48,.76,-.43))*.5+.5;
    float gl=glint(N,V);
    float tip=smoothstep(.42,1.,vUv.y);
    vec3 light=mix(moon,rose,.62*vI.b);
    vec3 dye=mix(vec3(.016,.065,.151),light*.32,facet*facet*.53+tip*.26+n*.12);
    float k=.003+rim*.072+gl*.246+air*.051+edge*.064+tip*.029+vI.g*.033;
    glaze(dye,.206+.125*facet+.115*rim,light*k+pearl*(gl*.074+tip*.021),fade(n));
  }
`,
  Wi =
    fa +
    `
  ${Zr}
  void main(){
    float x=vUv.x*2.-1.,v=vUv.y;
    float n=fbm(vUv*vec2(11.,3.)+vSeed);
    float s=abs(x+.014*sin(13.*v+vSeed));
    float rim=pow(1.-abs(dot(normalize(vN),normalize(EYE))),2.);
    float lip=max(pen(s-1.,.042),smoothstep(.916,1.,v));
    float rib=pen(s,.023)+.4*pen(s-.094,.013);
    float thread=pow(max(.0,.5+.5*cos(72.*s+8.*n-6.*v)),7.);
    float glow=.44+vI.g*.3;
    #ifdef FROZEN
      vec3 base=vec3(.026,.092,.285),tip=mix(moon,rose,.54*vI.b);
      vec3 vein=pearl;
      float opa=.151;
      glow*=.56;
      rib+=.56*pen(abs(s)-.54*fract(3.7*v-.68*s),.018);
    #elif defined(PLUM)
      vec3 base=vec3(.51,.047,.138),tip=mix(rose,vec3(1.78,.97,1.29),.48*v);
      vec3 vein=mix(honey,pearl,v);
      float opa=.44;
      glow+=.11;
    #else
      bool gold=vI.b>1.5;
      vec3 base=gold?vec3(.45,.129,.037):lotusTip*.54;
      vec3 tip=gold?honey:mix(lotusBase,lotusTip,smoothstep(.0,.62,v))*2.18;
      vec3 vein=gold?vec3(3.12,2.27,1.12):lotusRim*1.63;
      float opa=gold?.18:.38;
      glow*=gold?.57:.83;
      if(vI.b>2.5){
        vec2 uv=vLP.xz;
        float r=length(uv),a=atan(uv.y,uv.x);
        // Veins fork towards the edge of each pad.
        float spoke=.5+.5*cos(14.*a+2.4*n);
        float fork=pen(spoke-1.+.79*smoothstep(.48,.94,r),.056);
        float ribs=pow(max(.0,spoke),16.)*(1.-.72*r)+.28*fork;
        float edge=pen(r-.945-.034*(n-.5),.013);
        vec3 leaf=mix(leafBase,leafTip,smoothstep(.12,.97,r));
        vec3 veins=leafRim*(.16*ribs+.23*edge)*(.45+.97*n);
        glaze(leaf,.55,leaf*(.027+.18*n)+veins,fade(n));
        return;
      }
    #endif
    float translucency=smoothstep(.015,.38,v);
    vec3 dye=mix(base,tip*.32,v*(.47+n*.37));
    vec3 light=tip*(.013+.014*v+.086*rim+.05*thread+.031*glow*v);
    light+=vein*(.51*lip+.104*rib+.043*pow(max(.0,1.-v),4.))*(.4+.82*n);
    glaze(dye,opa*(.5+.5*v+.32*rim),light*glow,fade(n)*(.53+.47*translucency));
  }
`,
  Bd =
    fa +
    `
  void main(){
    float u=vUv.x,v=vUv.y;
    float n=fbm(vec2(u*8.+vSeed,v*4.-uTime*1.77));
    float e=v+.23*n*v;
    float sliver=pen(e-.031,.05)+.31*pen(e-.151,.014);
    float wave=.5+.5*cos(51.*e+7.*n);
    float fog=(.18+n)*exp(-e*3.3);
    float tail=pow(max(0.,wave),4.)*(1.-v)*.24;
    float live=(1.-smoothstep(.76,1.,v))*pow(max(.0,sin(3.14159*u)),.28);
    vec3 plum=mix(moon,rose,clamp(vI.b+v*.73,0.,1.));
    float gl=pow(max(.0,.5+.5*sin(12.*u+4.*uTime+vSeed)),8.);
    glaze(plum*.23,fog*.4,plum*(.6*fog+tail)+mix(plum,pearl,.6)*sliver*(.61+gl),
          live*pow(1.-clamp(vI.r,0.,1.),1.7)*(.5+.5*vI.g));
  }
`,
  kl =
    fa +
    `
  void main(){
    float v=vUv.x,w=vUv.y;
    float n=fbm(vLP.xy*vec2(24.,6.)+vSeed);
    float gl=glint(normalize(vN),normalize(EYE));
    vec3 tint=mix(moon,rose,clamp(vI.b,0.,1.));
    float k=pow(max(1.-vI.r,0.),1.7);
    #ifdef STREAK
      float head=smoothstep(.16,.91,v);
      glaze(tint*.3,.1,tint*(.156+.54*pow(w,3.)+.19*n)+pearl*(.48*head),head*k*vI.g);
    #else
      if(w>1.5){
        bool ribbon=w>3.5;
        vec3 metal=ribbon?rose:w>2.5?vec3(.074,.22,.32):vec3(1.36,.657,.223);
        glaze(metal*(ribbon?.24:.09),ribbon?.28:.78,metal*(.017+.592*gl+.038*n),k);
        return;
      }
      float edge=pen(w,.089),spine=pen(w-1.,.068);
      float etch=pen(w-.64-.104*cos(36.*v),.032)*(1.-smoothstep(.23,.48,v));
      float flash=pen(v-fract(uTime*.81+vSeed),.073);
      vec3 dye=mix(vec3(.012,.048,.146),tint*.18,n);
      vec3 light=tint*(gl*.18+.003+v*.018+vI.g*.014+flash*.06);
      light+=pearl*(edge*.454+spine*.089+smoothstep(.79,1.,v)*.24)+honey*.224*etch;
      glaze(dye,.49,light*(.7+.29*n),k);
    #endif
  }
`,
  Ml =
    fa +
    `
  uniform float uFreeze,uCrack;
  void main(){
    vec3 N=normalize(vN),V=normalize(EYE);
    vec2 p=vec2(vLP.x+.54*vLP.z,vLP.y);
    float n=fbm(p*5.5+vSeed);
    float rim=pow(max(.0,1.-abs(dot(N,V))),1.85);
    float light=clamp(.54+.42*dot(N,vec3(-.3,.84,.51)),0.,1.);
    #ifdef SHADE
      vec3 tint=mix(moon,rose,vI.b);
      float wisp=pow(max(.0,.5+.5*cos(36.*p.y+10.*n-uTime*6.)),6.);
      glaze(tint*.38,.14+.14*light,tint*(.077+.37*rim+.091*wisp),fade(n)*vI.y*.48);
    #else
      float seam=pen(n+.11*sin(p.y*11.)-.48,.025);
      float top=uFreeze*3.5-.23-p.y+.25*n;
      vec3 tint=mix(vec3(.022,.149,.33),moon*.38,light*light);
      float ice=.24*rim+.39*glint(N,V)+.103*n+.071*light;
      vec3 crack=pearl*(.38*pen(top,.069)+uCrack*(.52*seam+.092));
      glaze(tint,.47,moon*ice+crack,smoothstep(-.08,.12,top)*.6);
    #endif
  }
`,
  Qd =
    fa +
    `
  void main(){
    float t=vUv.y;
    float n=vnoise(vec2(vUv.x*29.+vSeed,t*1.7-uTime));
    float k=(.027+.23*pow(n,5.))*(1.-smoothstep(.08,.96,t));
    float sheen=pow(abs(dot(normalize(vN),normalize(EYE))),3.);
    glaze(vI,0.,vI*k*(.33+1.54*sheen),smoothstep(0.,.05,t));
  }
`,
  Yd =
    fa +
    `
  void main(){
    float n=abs(dot(normalize(vN),normalize(EYE)));
    float rim=pen(abs(vUv.x-.5)-.48,.069)+smoothstep(.78,.96,vUv.y);
    glaze(vI*.41,.29*min(1.,vI.r),vI*(.18+.36*rim+.29*n),1.);
  }
`,
  En = `
  varying vec2 vUv;
  varying vec3 vWP;
  uniform float uAlpha;
  ${me}
  const vec3 frost=vec3(.37,1.04,1.73), pearl=vec3(1.27,1.94,2.15);
  const vec3 pink=vec3(1.93,.35,.66);
  const float tau=6.2831853;
  float line(float x,float w){
    float d=max(.0001,fwidth(x));
    return (1.-smoothstep(.0,w+d*.7,abs(x)))*min(1.,1.95*w/d);
  }
  float stopAt(float v,float edge,float softness){return 1.-smoothstep(edge-softness,edge,v);}
  float petal(float a,float n){return clamp(.5+.5*cos(a*n),.00001,.99999);}
  float gild(float a){return .38+.46*vnoise(vec2(cos(a),sin(a))*17.);}
  void ink(vec3 dye,float opaque,vec3 glow,float k){
    gl_FragColor=vec4(dye*opaque+glow,opaque)*(k*uAlpha);
  }
  // A bound of alternating long and short ogives with a dotted inner rail.
  float braid(float r,float a,float n){
    float w=petal(a,n);
    float curve=.931-.11*pow(w,.48);
    float g=line(r-curve,.0047)+.68*line(r-curve+.019,.0027);
    g+=.51*line(r-.922+.052*pow(1.-w,.55),.004);
    g+=1.62*line(r-.907,.017)*pow(w,15.);
    return g*.59+line(r-.942,.005)+line(r-.954,.003)+.7*line(r-.765,.006)*pow(petal(a,n*6.),4.);
  }
`,
  Xd =
    En +
    `
  uniform float uReveal,uHalf;
  void main(){
    vec2 p=(vUv-.5)*2.;
    float r=length(p),a=atan(p.x,-p.y);
    float n=fbm(vWP.xz*1.8);
    float split=line(n-.49,.015)+.44*line(n-.61,.014);
    float edge=min(.955,uReveal);
    float k=stopAt(r,edge+.016,.04);
    float front=line(r-edge,.012);
    float stems=0.;
    if(uHalf>0.){
      k*=stopAt(abs(a),uHalf+.014,.033);
      float rays=abs(fract(6.5*a+.5)-.5);
      stems=.34*line(rays,.026)+.5*line(abs(a)-uHalf+.006,.009);
      stems*=.2+.8*smoothstep(.02,.62,r);
    }else{
      float x=abs(fract(a/tau*8.+.5)-.5);
      float spine=line(x,.008);
      float barb=line(fract((r-x*.53)*8.+.5)-.5,.033)*stopAt(x,.255,.09);
      stems=(spine+.58*barb)*smoothstep(.13,.7,r)+.46*braid(r,a,16.);
    }
    float haze=smoothstep(.31,.81,n);
    vec3 rays=frost*(.032+.126*haze+.25*front+.168*stems);
    rays+=pearl*(.074*split+.11*front+.021*stems)*smoothstep(.21,.61,n);
    ink(vec3(.025,.135,.29),.14+.14*haze,rays,k);
  }
`,
  Kd =
    En +
    `
  ${Zr}
  ${Vf}
  uniform float uTime,uPulse,uOpen;
  void main(){
    vec2 p=2.*vUv-1.;
    float r=length(p),a=atan(p.y,p.x),b=a+uTime*.04*tau/24.;
    float n=fbm(p*6.+uTime*.22),wave=r+.042*n;
    // The heal moves in green. The gold rim stays at the edge of the cast.
    float beat=smoothstep(.04,.3,uPulse)*(1.-smoothstep(.96,1.1,uPulse));
    float pulse=line(wave-uPulse,.021)*beat;
    float wake=line(wave-uPulse+.023,.065)*beat;
    float silk=pow(max(.0,.5+.5*cos(93.*wave-uTime*4.)),5.);
    float wash=pow(abs(n-.52)*1.67,1.5);
    float orbit=braid(r,b,24.)*gild(b);
    float rails=line(r-.943,.013)+.65*line(r-.816,.008);
    float petals=dewPetals(r*1.06,a,uTime);
    float curl=line(r-.73+.23*pow(petal(a-uTime*.096,10.),.54),.0031);
    // Leave a darker field under the flower so the overlapping petals stay pink.
    float bank=smoothstep(.25,.45,wave);
    vec3 bed=leafBase*(.16+.66*bank);
    vec3 glow=dewGreen*((.009+.057*wash+silk*.017)*bank+.072*curl);
    glow+=dewPulse*(.19*pulse+.115*wake);
    glow+=dewGold*(.22*orbit+.36*rails)+dewPink*.33*petals;
    ink(bed,.3,glow,stopAt(r,min(.989,uOpen)+.005,.07));
  }
`,
  Gd =
    En +
    `
  uniform float uRot,uOpen;
  uniform vec3 uColor;
  void main(){
    vec2 p=2.*vUv-1.;
    float r=length(p),a=atan(p.x,p.y),b=a+uRot;
    float brush=gild(a);
    float lobe=pow(petal(a-uRot,12.),.58);
    float outer=braid(r*.987,b,24.)+line(r-.976,.004);
    float arch=line(r-.748+.37*lobe,.005)+.44*line(r-.723+.36*lobe,.003);
    arch+=.57*line(r-.682+.235*pow(1.-lobe,.42),.004);
    float lotus=line(r-.455+.204*pow(petal(b,8.),.54),.0065);
    float sun=line(r-.208,.007)+line(r-.224,.004)+.7*line(r-.176,.019)*pow(petal(b,48.),2.);
    float jewels=pow(max(0.,1.-lobe),9.)*(line(r-.635,.022)+.5*line(r-.593,.01));
    float n=fbm(p*11.);
    float gilt=(outer*.81+lotus+arch+sun+jewels*1.6)*(.34+n*.9)*brush;
    float halo=exp(-12.*abs(r-.934))+.55*exp(-5.*r);
    vec3 light=uColor*(gilt*.7+.086*halo)+vec3(.079,.012,.002)*smoothstep(.22,.87,n);
    ink(vec3(.115,.031,.009),.16,light,stopAt(r,min(1.,uOpen),.046));
  }
`,
  Zd =
    En +
    `
  uniform float uTime,uFill;
  uniform vec3 uColor;
  void main(){
    float a=vUv.x*tau,h=vUv.y;
    vec2 circle=vec2(cos(a),sin(a));
    float m=fbm(6.*circle);
    float ridge=.046+.57*m*m;
    float back=.086+.42*pow(fbm(10.*circle),2.);
    float n=fbm(circle*21.+vec2(h*2.,h*7.-uTime*.37));
    float outline=line(h-ridge,.005)+.52*line(h-back,.003);
    float cloud=pow(max(.0,.5+.5*sin(h*63.+9.*n+uTime)),2.);
    float peak=stopAt(h,ridge,.03);
    float feet=exp(-8.*h);
    float streaks=pow(vnoise(63.*circle+vec2(0.,h*1.5-uTime*.24)),6.);
    vec3 glow=uColor*(outline*(.6+2.5*n)+feet*(.58+cloud*.63)+streaks*.82);
    glow+=vec3(1.3,.417,.074)*peak*(.72+n);
    ink(vec3(.12,.029,.008),peak*1.05,glow,stopAt(h,uFill,.24)*smoothstep(0.,.03,h));
  }
`,
  Jd =
    En +
    `
  uniform float uReveal,uMode,uRot,uTime,uCharge,uFlash;
  uniform vec2 uSize;
  void main(){
    vec2 p=vUv*2.-1.;
    float n=fbm(vWP.xz*2.1);
    float split=line(n-.506,.016);
    vec3 wash=frost*(.009+.064*n*n+.043*split);
    if(uMode<.5){
      float r=length(p),a=atan(p.y,p.x)+uRot;
      float grove=pow(petal(a,5.),.36);
      float bloom=line(r-.49+.243*(1.-grove),.013)+.56*line(r-.45+.211*(1.-grove),.005);
      float arc=gild(a)*(line(r-.969,.014)+line(r-.926,.004)+.74*line(r-.763,.006));
      arc+=line(r-.864,.049)*pow(petal(a,36.),12.);
      vec3 halo=pink*(.194*bloom+.142*arc+.076*uFlash)+frost*(arc*.29+.012*uFlash);
      ink(vec3(.023,.072,.184),.22,wash+halo,stopAt(r,1.,.028));
    }else if(uMode<2.5){
      float y=1.-vUv.y,x=abs(p.x);
      float head=uReveal-y;
      float moving=line(head,.026)*step(uReveal,.999);
      float k=smoothstep(-.002,.034,head);
      float mist=.38+.67*n;
      if(uMode<1.5){
        float dist=min(.5*(1.-x)*uSize.x,min(y,1.-y)*uSize.y);
        float edge=(line(dist-.082,.042)+.46*line(dist-.182,.019))*smoothstep(.24,.74,n);
        float thaw=smoothstep(.0,.63+.66*n,dist);
        float winds=.0;
        for(int i=0;i<3;i++){
          float h=float(i)-1.;
          float river=p.x-h*.55+.14*sin(11.*y+4.*h)+.16*(n-.5);
          winds+=exp(-9.*abs(river))+.47*line(river,.009);
        }
        float stage=uCharge*(.82+.18*sin(uTime*7.-y*18.));
        vec3 ice=wash*.64*thaw+frost*(.15*edge+.042*winds+.11*moving+.051*uFlash);
        ice+=pink*(.068*edge+.112*stage*winds+.089*uFlash)*mist*thaw;
        ink(vec3(.026,.049,.152),.186*thaw,ice,k*smoothstep(0.,.081,dist));
      }else{
        float r=p.x+.29*(n-.55);
        float scar=line(r,.084)+.38*line(r+.29,.027)+.27*line(r-.32,.038);
        ink(vec3(.08,.19,.35),.12,wash+frost*scar*.21+pink*.061,k*stopAt(x,.97,.64)*mist);
      }
    }else{
      float r=length(p);
      float edge=.858+.13*n;
      vec3 halo=frost*.28*line(r-edge+.046,.022)+pink*uCharge*(.056*(1.-r)+.16*line(r-.851,.013));
      ink(vec3(.058,.16,.27),.14,wash+halo,stopAt(r,edge,.119));
    }
  }
`;
let _o;
function Pc() {
  if (_o) return _o;
  const e = [],
    t = [],
    o = [];
  for (let c = 0; c < 2; c++) {
    let s = function (a, i) {
      for (let n = 0; n < a.length; n++) {
        const [r, p, f, l] = a[n],
          d = e.length / 3;
        for (const h of [-1, 1]) (e.push(r, p + f * h, l), t.push(h, i + 10 * c));
        n && o.push(d - 2, d - 1, d, d - 1, d + 1, d);
      }
    };
    s(
      [
        [0, 0, 0.03, 0],
        [0.124, 0, 0.132, 0.048],
        [0.37, 0, 0.195, 0.091],
        [0.58, 0, 0.18, 0.074],
        [0.85, 0, 0.13, 0.054],
        [1.11, 0, 0.059, 0.029],
        [1.24, 0, 0.045, 0],
      ],
      0,
    );
    for (const a of [-1, 1]) {
      (s(
        [
          [0.341, a * 0.123, 0.025, 0.067],
          [0.506, a * 0.238, 0.087, 0.026],
          [0.72, a * 0.32, 0.06, 0.045],
          [0.812, a * 0.335, 0, 0.108],
        ],
        1,
      ),
        s(
          [
            [1.08, 0, 0.024, 0.014],
            [1.29, a * 0.064, 0.098, 0.02],
            [1.53, a * 0.165, 0.088, 0.06],
            [1.79, a * 0.276, 0.057, 0.152],
            [1.99, a * 0.294, 0.008, 0.16],
          ],
          1,
        ));
      const i = [];
      for (let n = 0; n <= 16; n++) {
        const r = n / 16;
        i.push([0.12 + 2.83 * r, a * (0.076 + 0.62 * r), 0.073 * Math.sin(r * Math.PI), -0.043]);
      }
      s(i, 2);
    }
    s(
      [
        [0.428, 0, 0.02, 0.098],
        [0.58, 0, 0.043, 0.17],
        [0.852, 0, 0.033, 0.121],
        [1.084, 0, 0.002, 0.035],
      ],
      1,
    );
  }
  return (
    (_o = new ye()),
    _o.setAttribute('position', new re(e, 3)),
    _o.setAttribute('uv', new re(t, 2)),
    _o.setIndex(o),
    _o
  );
}
const eh = `
  uniform float uTime,uPulse;
  varying vec4 mark;
  void main(){
    float id=step(9.,uv.y);
    float part=uv.y-id*10.;
    float d=position.x;
    float beat=sin(3.14159*min(1.,uPulse));
    float phase=uTime*1.34+id*3.14159-.271*d;
    float wag=sin(9.*uTime-3.8*d+id)*d*d*.13;
    float radius=3.97+.57*sin(phase*2.+id)+position.y+wag*(1.-step(1.5,part));
    float lift=.182+position.z+.12*beat+.067*sin(uTime*4.-d);
    vec3 p=vec3(radius*cos(phase),lift,radius*sin(phase));
    mark=vec4(uv.x,d,part,id);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`,
  th = `
  ${Zr}
  varying vec4 mark;
  uniform float uPulse,uOpen,uAlpha;
  void main(){
    float x=min(abs(mark.x),1.),d=clamp(mark.y,.0,3.1);
    float edge=pow(x,5.);
    float beat=1.-smoothstep(.0,.67,uPulse);
    vec3 tint=mix(dewGold,dewPink,mark.w);
    vec3 pearl=mix(tint,lotusBase*1.92,.19+.15*beat);
    float scales=pow(clamp(.5+.5*cos(58.*d+3.*cos(x*11.)),0.,1.),4.);
    float back=pow(1.-x,2.);
    float dotEye=1.-smoothstep(.01,.046,length(vec2((x-.58)*.29,d-.194)));
    float a;
    vec3 col;
    if(mark.z>1.5){
      col=pearl*(1.-x)*.177*(1.-smoothstep(.56,2.92,d));
      a=.017;
    }else if(mark.z>.5){
      col=mix(tint,pearl,.63)*(.132+.41*edge+.086*scales);
      a=.23;
    }else{
      col=tint*(.189+.146*scales+.22*back)+pearl*(.063+.513*edge+.104*back);
      col*=1.-.98*dotEye;
      a=.65;
    }
    gl_FragColor=vec4(col*(.72+.27*beat),a)*(uAlpha*smoothstep(.29,.84,uOpen));
  }
`;
function Ac(e) {
  const t = new Me({
    uniforms: e,
    vertexShader: eh,
    fragmentShader: th,
    side: Ie,
    transparent: !0,
    premultipliedAlpha: !0,
    depthWrite: !1,
  });
  return ((t.name = 'Emei / twin carp'), (t.forceSinglePass = !0), t);
}
function oh(e, t) {
  e.keepMesh(Pc(), Ac(t));
}
function ah(e, t) {
  const o = Ac(t.material.uniforms),
    c = new Te(Pc(), o);
  return (
    (c.name = o.name),
    (c.frustumCulled = !1),
    (c.renderOrder = 11),
    c.position.copy(t.position),
    e.scene.add(c),
    () => {
      (c.removeFromParent(), o.dispose());
    }
  );
}
const Hi = new Map(),
  { cos: wa, sin: No, PI: ds } = Math;
function $c(e, t, o) {
  const c = [e, t, o].join('/');
  if (Hi.has(c)) return Hi.get(c);
  const s = [],
    a = [],
    i = [],
    n = [];
  let r = 281;
  const p = () => (r = (Math.imul(1664525, r) + 1013904223) >>> 0) / 4294967296;
  function f(u, v, g, y, b, w) {
    (s.push(u, v, g), a.push(y, b), i.push(...w));
  }
  function l(u, v = u - 2) {
    n.push(v, v + 1, u, v + 1, u + 1, u);
  }
  function d(u, v, g, y) {
    const b = [u, v, g],
      w = p() * 6.28,
      k = o ? 3 : 5;
    for (let z = 0; z < 5; z++) {
      const x = w + z * ds * 0.4,
        M = y * (0.86 + p() * 0.31);
      for (let P = 0; P <= k; P++) {
        const S = P / k,
          $ = 0.55 * M * Math.pow(No(ds * Math.pow(S, 1.46)), 0.64),
          A = s.length / 3;
        for (const F of [-1, 1])
          f(
            u + S * M * wa(x) - F * $ * No(x),
            v + M * (0.34 * S + 0.32 * S * S + 0.14 * F * No(ds * S)),
            g + S * M * No(x) + F * $ * wa(x),
            F,
            S,
            b,
          );
        P && l(A);
      }
    }
    for (let z = 0; z < 6; z++) {
      const x = w + (z * ds) / 3,
        M = s.length / 3;
      (f(u, v + 0.022, g, 2, 0, b),
        f(u + y * 0.266 * wa(x), v + 0.079, g + y * 0.266 * No(x), 2, 1, b),
        f(u + y * 0.266 * wa(x + 1.05), v + 0.079, g + y * 0.266 * No(x + 1.05), 2, 1, b),
        n.push(M, M + 1, M + 2));
    }
  }
  function h(u, v, g, y, b, w, k, z, x) {
    const M = p() * 6.28;
    let P;
    for (let S = 0; S <= z; S++) {
      const $ = S / z,
        A = s.length / 3,
        F = k * (1 - 0.96 * $),
        j = Math.atan2(y, w);
      for (const L of [-1, 1]) f(u + L * F * wa(j), v, g - L * F * No(j), L, -1, [u, v, g]);
      if (
        (S && l(A, P),
        (P = A),
        S && x && (S === z || p() < 0.35) && d(u, v + 0.021, g, (S === z ? 0.154 : 0.105) + p() * 0.155),
        !x && S > 0 && (S % 2 === 0 || S === z))
      ) {
        const L = S % 4 === 0 ? 1 : -1;
        h(u, v, g, L * (0.157 + 0.23 * p()), 0.014 + 0.065 * p(), 0.09 + 0.194 * p(), 0.038, 4, !0);
      }
      const q = wa(S * 1.37 + M);
      ((u = ie.clamp(u + y + q * (x ? 0.083 : 0.26), 0.31 - t, t - 0.31)),
        (g = Math.min(e - 0.38, g + w)),
        (v += b));
    }
  }
  for (const u of [-1, 1])
    for (let v = 0; v < 3; v++)
      h(u * (t * 0.87), 0.072, (v * e) / 3 + 0.14, -u * 0.277, 0.023, 0.44, 0.086, 9, !1);
  const m = new ye();
  for (const [u, v, g] of [
    ['position', s, 3],
    ['uv', a, 2],
    ['pivot', i, 3],
  ])
    m.setAttribute(u, new re(v, g));
  return (m.setIndex(n), Hi.set(c, m), m);
}
const nh = `
  attribute vec3 pivot;
  uniform vec2 uSize;
  uniform float uCharge,uReveal,uFlash,uTime;
  varying vec2 coords;
  varying float strength,pigment;
  void main(){
    float f=pivot.z/uSize.y;
    float stem=1.-step(0.,uv.y);
    float seed=fract(dot(pivot.xz,vec2(.628,.115)));
    float open=smoothstep(.071,.58,uCharge-.27*f+.26*seed);
    float wave=smoothstep(-.065,.076,uReveal-f);
    float grow=mix(open,1.,stem)*wave;
    vec3 p=mix(pivot,position,grow);
    p.y+=pivot.y*(open-.38+uFlash*.42);
    p.x+=pivot.y*sin(uTime*3.+f*11.)*.173;
    coords=uv;
    strength=grow;
    pigment=seed;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`,
  sh = `
  uniform float uAlpha,uCharge,uFlash;
  varying vec2 coords;
  varying float strength,pigment;
  void main(){
    vec3 light;
    float a;
    if(coords.y<0.){
      float rim=pow(min(abs(coords.x),1.),2.);
      light=mix(vec3(.038,.013,.039),vec3(.57,.217,.128),rim);
      a=.63;
    }else if(coords.x>1.5){
      light=vec3(1.38,.77,.22);a=.67;
    }else{
      vec3 dye=mix(vec3(.97,.048,.178),vec3(1.14,.52,.625),pigment);
      float edge=pow(min(1.,abs(coords.x)),5.)+.53*pow(clamp(coords.y,0.,1.),3.);
      light=dye*(.19+.57*edge+.28*coords.y+.41*uFlash);
      a=.418;
    }
    gl_FragColor=vec4(light,a)*(strength*uAlpha*(.67+.26*uCharge));
  }
`;
function Fc(e) {
  const t = new Me({
    uniforms: e,
    vertexShader: nh,
    fragmentShader: sh,
    side: Ie,
    transparent: !0,
    depthWrite: !1,
    premultipliedAlpha: !0,
  });
  return ((t.name = 'Emei / winter branches'), (t.forceSinglePass = !0), t);
}
function ih(e, t, o, c) {
  e.keepMesh($c(o, c, e.budget < 0.55), Fc(t));
}
function rh(e, t) {
  const { x: o, z: c } = t.scale,
    s = $c(c, o * 0.5, e.budget < 0.55),
    a = Fc(t.material.uniforms),
    i = new Te(s, a);
  return (
    (i.name = a.name),
    i.position.copy(t.position),
    i.rotation.copy(t.rotation),
    (i.renderOrder = 7),
    (i.frustumCulled = !1),
    e.scene.add(i),
    () => {
      (i.removeFromParent(), a.dispose());
    }
  );
}
const hs = [];
function zl(e) {
  if (hs[e]) return hs[e];
  const t = 9,
    o = 36,
    c = new vt(new Float32Array(t * (o + 1) * 6), 3),
    s = new vt(new Uint16Array(t * o * 6), 1);
  for (let a = 0; a < t; a++)
    for (let i = 0; i <= o; i++) {
      const n = 2 * (a * (o + 1) + i);
      if ((c.setXYZ(n, i / o, -1, a), c.setXYZ(n + 1, i / o, 1, a), i < o)) {
        const r = (a * o + i) * 6,
          p = s.array;
        ((p[r] = n),
          (p[r + 1] = n + 2),
          (p[r + 2] = n + 1),
          (p[r + 3] = n + 1),
          (p[r + 4] = n + 2),
          (p[r + 5] = n + 3));
      }
    }
  for (let a = 2; a <= t; a++) {
    const i = new ye(),
      n = (a - 1) / 2;
    (i.setAttribute('position', c),
      i.setIndex(s),
      i.setDrawRange(0, a * o * 6),
      (i.boundingSphere = new oi(new B(0.5, 0, n), Math.sqrt(1.25 + n * n))),
      (hs[a] = i));
  }
  return hs[e];
}
const lh = `
  uniform float kind,t,age,reach,rise,count,phase;
  varying vec3 coord;
  varying float power;
  const float turn=6.2831853;
  vec3 around(float a,float r,float y){return vec3(sin(a)*r,y,cos(a)*r);}
  void main(){
    float u=position.x,v=position.y,i=position.z;
    float x=i/max(1.,count-1.),s=i*2.39996;
    float h=sin(u*3.141592);
    float tip=pow(max(.0,h),.54);
    float l=v*tip;
    float p=clamp(age,0.,1.);
    float signum=mod(i,2.)*2.-1.;
    float scatter=fract(i*.618+.41);
    float alpha=1.-smoothstep(.39,1.,p);
    vec3 a;
    if(kind<.5){
      float angle=(u*2.26-1.34+p*1.03)*phase+.09*i;
      a=around(angle,reach*(.66+.38*p-.056*i)+l*.16,1.07+.54*phase*(u-.5)+.085*i+l*.13);
    }else if(kind<1.5){
      float f=clamp((t-.024*scatter)/.37,0.,1.);
      float r=reach*f*(.21+.79*u);
      float yaw=(x-.5)*.94+.17*sin(4.*u+s)*(1.-u)+.28*l/max(.9,r);
      a=around(yaw,r,.96+.44*sin(u*5.+s)+.47*h-p*.59+l*.18);
    }else if(kind<2.5){
      float w=sin(3.14159*p);
      float angle=x*turn+1.94*u+phase*p*1.8;
      float r=reach*(.16+.77*(phase<0.?1.-p:p))*(.58+.41*u);
      a=around(angle,r+l*.25,.14+w*(.6+h*(.45+scatter))+.22*l);
      alpha*=smoothstep(0.,.13,p);
    }else if(kind<3.5){
      float j=mod(i,6.);
      float r=reach*min(1.,t*4.)-.19*step(6.,i);
      float angle=1.570796-j*turn/6.-t*3.3+.83*(1.-u);
      a=around(angle,r+l*.125,1.+.2*sin(phase*2.4+t*2.4+j*2.1)+.078*l);
      alpha=smoothstep(.0,.21,t)*(1.-smoothstep(.95,1.,p));
    }else if(kind<4.5){
      float f=smoothstep(0.,.64,p);
      float angle=x*turn*.82+.37*t+u*1.56;
      a=around(angle,(.28+f*(.44+2.12*u))+.32*l,3.16*f+.38*u+1.27*h+.19*l);
      alpha*=smoothstep(.0,.12,p);
    }else if(kind<5.5){
      float r=phase*(.14+.36*scatter)*(.46+.6*h);
      float angle=5.32*u+.38*t+s;
      float y=mix(1.,rise,u)+.46*h;
      a=vec3(cos(angle)*r+.17*l*cos(s),y+sin(angle)*r+.223*l,reach*u);
      alpha*=smoothstep(.0,.27,reach);
    }else{
      float f=min(1.,t/.44);
      float bend=(.79+.49*u)*signum;
      float along=reach*f*u;
      a=vec3(bend+.27*sin(s+u*6.)+.21*l,1.+.33*cos(u*7.+s)+l*.18,along);
      alpha*=smoothstep(.0,.13,t);
    }
    coord=position;
    power=alpha*tip;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(a,1.);
  }
`,
  ch = `
  uniform vec3 tint;
  uniform float t,gain;
  varying vec3 coord;
  varying float power;
  ${me}
  void main(){
    vec2 p=coord.xy;
    float a=coord.z;
    float n=fbm(vec2(5.*p.x-2.4*t,3.1*p.y+a*7.21));
    float x=abs(p.y+.37*(n-.5));
    float spine=1.-smoothstep(.0,.096+.44*fwidth(p.y),x);
    float hair=1.-smoothstep(.0,.082,abs(x-.24-.18*n));
    float wash=pow(max(0.,1.-abs(p.y)),1.8);
    float light=spine*(.22+.38*n)+hair*.056+wash*.32*n;
    float k=power*gain;
    gl_FragColor=vec4((tint*light+vec3(.132,.17,.16)*spine)*k,.088*wash*k);
  }
`,
  oo = [0.228, 0.92, 1.59],
  ln = [1.89, 0.368, 0.706],
  Di = (e, t) => Math.atan2(t.x - e.x, t.z - e.z);
function fh(e) {
  const t = [];
  let o = !1;
  function c() {
    const a = {
        t: { value: 0 },
        age: { value: 0 },
        reach: { value: 0 },
        phase: { value: 1 },
        count: { value: 2 },
        gain: { value: 0 },
        tint: { value: new et() },
        kind: { value: 0 },
        rise: { value: 1 },
      },
      i = new Me({
        name: 'Emei / silk',
        vertexShader: lh,
        fragmentShader: ch,
        uniforms: a,
        transparent: !0,
        premultipliedAlpha: !0,
        depthWrite: !1,
        side: Ie,
      });
    return ((i.forceSinglePass = !0), i);
  }
  function s(a, i, n, r, p, f, l, d, h = 1, m = null) {
    const u = e.budget < 0.61 ? Math.max(2, Math.ceil(r * 0.51)) : r,
      v = t.pop() || c(),
      g = v.uniforms;
    ((g.t.value = g.age.value = 0),
      (g.rise.value = 1),
      (g.reach.value = p),
      (g.phase.value = h),
      (g.count.value = u),
      (g.gain.value = d),
      (g.kind.value = n),
      g.tint.value.setRGB(...l));
    const y = new Te(zl(u), v);
    ((y.name = 'cinder-qi/strokes'),
      y.position.set(a.x, 0, a.z),
      (y.rotation.y = i),
      (y.frustumCulled = !1),
      (y.renderOrder = 13),
      e.scene.add(y));
    let b = 0;
    return (
      e.add({
        update(w) {
          return (
            (b += w),
            b >= f ? !1 : ((g.t.value = b), (g.age.value = b / f), (m == null ? void 0 : m(y, g, b)) !== !1)
          );
        },
        dispose() {
          (y.removeFromParent(), t.length < 8 ? t.push(v) : v.dispose());
        },
      }),
      y
    );
  }
  return {
    warmWind() {
      o || (e.keepMesh(zl(2), c()), (o = !0));
    },
    release(a, i, n, r) {
      const p = a.pos,
        f = a.sect.id === 'ngamiKiem',
        l = a.live ? 1 : 0.49,
        d = n != null && n.dir ? Math.atan2(n.dir.x, n.dir.z) : n != null && n.pos ? Di(p, n.pos) : a.facing;
      i === 0
        ? s(p, d, 0, 3, f ? 1.91 : 1.07, 0.344, f ? ln : oo, 0.83 * l, a.alt ? -1 : 1)
        : i === 5
          ? s(p, d, 5, 5, 0, 0.57, f ? ln : oo, 0.82 * l, 1.13, (h, m, u) => {
              if (u > 0.206) return;
              const v = Math.hypot(p.x - h.position.x, p.z - h.position.z);
              ((m.reach.value = v > 0.01 ? v : r ? Math.min(7.14, 42 * u) : 0),
                v > 0.01 && (h.rotation.y = Di(h.position, p)));
            })
          : f
            ? (i === 1 && s(p, d, 6, 4, a.sect.skills[i].range, 0.733, oo, 0.69 * l),
              i === 2 && s(n.point, d, 2, 6, a.sect.skills[i].radius, 1.13, ln, 0.56 * l, -1),
              i === 3 &&
                s(
                  p,
                  0,
                  3,
                  6,
                  2.6,
                  5.29,
                  oo,
                  0.67 * l,
                  e.time || 0,
                  (h) => !a.dead && h.position.set(p.x, 0, p.z),
                ),
              i === 4 && s(p, d, 6, 8, a.sect.skills[i].range, 0.722, ln, 0.58 * l))
            : (i === 1 && s(p, d, 1, 9, a.sect.skills[i].range, 0.71, oo, 0.79 * l),
              i === 2 && s(p, d, 2, 6, a.sect.skills[i].radius, 1.29, F0.silk, 0.72 * l),
              i === 3 && s(n.point, d, 2, 8, a.sect.skills[i].radius, 0.84, oo, 0.81 * l, -1),
              i === 4 && s(p, d, 4, 8, 1, 1.37, Gr.silk, 0.91 * l, 1, (h) => h.position.set(p.x, 0, p.z)));
    },
    dart(a, i, n) {
      var p;
      if (e.budget < 0.5) return;
      const r = s(a, 0, 5, 4, 0, n + 0.21, oo, 1.18, 0.68, (f, l) => {
        ((f.rotation.y = Di(a, i)), (l.reach.value = Math.hypot(i.x - a.x, i.z - a.z)), (l.rise.value = i.y));
      });
      (p = e.lighting) == null || p.moving(i, oo, n, r, 9);
    },
    hop(a, i) {
      if (e.budget < 0.5) return;
      const n = Math.hypot(a.x1 - a.x0, a.z1 - a.z0);
      s(
        { x: a.x0, z: a.z0 },
        Math.atan2(a.dx, a.dz),
        5,
        3,
        0,
        0.323,
        a.k % 2 ? ln : oo,
        0.84,
        0.82,
        (r, p, f) => {
          p.reach.value = n * ie.smoothstep(f, 0, i);
        },
      );
    },
  };
}
const Fn = (e) => Math.max(0, Math.min(1, e)),
  Ze = (e, t, o) => {
    const c = Fn((o - e) / (t - e));
    return c * c * (3 - 2 * c);
  },
  Oo = B,
  jc = Math.PI,
  ph = 2 * jc,
  Ao = [0.16, 0.86, 1.24],
  He = [0.92, 1.31, 1.46],
  Cr = [0.19, 0.94, 0.74],
  Mo = [0.29, 0.61, 1.28],
  It = [1.21, 0.29, 0.53],
  Ta = [1.48, 0.74, 0.3],
  uh = [0.58, 0.42, 0.34],
  je = (e) => {
    const t = Math.sin(e * 193.36 + 0.45) * 3526.98;
    return t - Math.floor(t);
  },
  io = (e, t, o, c, s) => Ze(e, t, s) * (1 - Ze(o, c, s));
function dh(e) {
  const c = new Float32Array(86400),
    s = new zf(c, 9).setUsage(Rt),
    a = new ye();
  for (const [m, u, v] of [
    ['position', 3, 0],
    ['dye', 3, 3],
    ['coord', 3, 6],
  ])
    a.setAttribute(m, new Sf(s, u, v));
  const i = new Me({
    transparent: !0,
    blending: Xr,
    depthWrite: !1,
    depthTest: !0,
    side: Ie,
    vertexShader: `
      attribute vec3 dye,coord;
      varying vec3 color,st;
      varying vec2 screen;
      void main(){
        color=dye;st=coord;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
        screen=gl_Position.xy/gl_Position.w;
      }`,
    fragmentShader: `
      varying vec3 color,st;
      varying vec2 screen;
      void main(){
        float x=st.x,y=st.y;
        float a=1.;
        if(st.z<1.5){
          float d=x*x+y*y;
          a=max(0.,(exp(-4.*d)*.5+exp(-22.*d)*.5)-.0095);
        }else if(st.z<2.5){
          // Blade sweep. The fine veins travel with the historical edge.
          a=.19+.47*pow(x,3.)+.18*pow(abs(cos(x*23.-y*1.8)),9.);
          a+=.63*exp(-abs(1.-x)*102.);
          a*=smoothstep(.0,.25,x)*smoothstep(.0,.2,1.-y);
        }else if(st.z<3.5){
          // Two-lobed silk petals.
          float w=(1.-x*x)*(.8+.25*x);
          a=(1.-smoothstep(w*.68,w+.03,abs(y)))*(.45+.4*abs(y)+.38*exp(-abs(y)*9.));
        }else if(st.z<5.5){
          a=pow(max(0.,1.-abs(y)-abs(x)),.66);
        }else{
          a=.78*exp(-x*x*6.)+.22*exp(-x*x*62.);
        }
        ${e ? '' : 'a*=1.-smoothstep(.91,1.,max(abs(screen.x),abs(screen.y)));'}
        gl_FragColor=vec4(color*a,1.);
      }`,
  });
  ((i.name = 'Emei / blade wake'), (i.forceSinglePass = !0));
  const n = new Te(a, i);
  n.frustumCulled = !1;
  const r = e ? null : new Pf();
  (r == null || r.add(n), (n.name = 'Emei / blade wake'), (n.renderOrder = 15), a.setDrawRange(0, 0));
  let p = 0,
    f = 1;
  function l(m, u, v, g, y, b) {
    ((v *= f),
      (c[p++] = m.x),
      (c[p++] = m.y),
      (c[p++] = m.z),
      (c[p++] = u[0] * v),
      (c[p++] = u[1] * v),
      (c[p++] = u[2] * v),
      (c[p++] = g),
      (c[p++] = y),
      (c[p++] = b));
  }
  function d(m, u, v, g, y, b, w = b, k = 0, z = -1, x = 1, M = -1, P = 1) {
    (l(m, y, b, M, z, k),
      l(u, y, b, P, z, k),
      l(v, y, w, M, x, k),
      l(v, y, w, M, x, k),
      l(u, y, b, P, z, k),
      l(g, y, w, P, x, k));
  }
  function h(m, u) {
    if (p > c.length) throw Error('Emei VFX buffer overflow');
    (a.setDrawRange(0, p / 9),
      p &&
        (s.clearUpdateRanges(), s.addUpdateRange(0, p), (s.needsUpdate = !0), m && m.render(r, u), (p = 0)));
  }
  return {
    quad: d,
    flush: h,
    mesh: n,
    setGain: (m) => {
      f = m;
    },
  };
}
function qc(e = !0) {
  const { quad: t, flush: o, mesh: c, setGain: s } = dh(e),
    a = new Oo(),
    i = new Oo(),
    n = new Oo(),
    r = new Oo(0, 1, 0),
    p = new Oo(1, 0, 0),
    f = new Oo(0, 0, 1),
    l = [];
  let d = 0;
  const h = () => (l[d++] ??= new Oo()),
    m = (k, z, x) => h().lerpVectors(k, z, x),
    u = (k, z, x) => h().copy(k).addScaledVector(z, x);
  function v(k, z, x, M, P, S = 0, $ = 1) {
    if (P < 15e-5) return;
    const A = Math.cos(S),
      F = Math.sin(S),
      j = h()
        .copy(a)
        .multiplyScalar(z * A)
        .addScaledVector(i, z * F),
      q = h()
        .copy(i)
        .multiplyScalar(x * A)
        .addScaledVector(a, -x * F),
      L = u(k, q, -1),
      I = u(k, q, 1);
    t(u(L, j, -1), u(L, j, 1), u(I, j, -1), u(I, j, 1), M, P, P, $);
  }
  function g(k, z, x) {
    let M = z(0),
      P,
      S,
      $,
      A;
    for (let F = 0; F <= k; F++) {
      const j = F < k ? z((F + 1) / k) : M,
        L = (F < k ? h().subVectors(j.p, M.p) : h().subVectors(M.p, P)).cross(n).normalize(),
        I = u(M.p, L, -M.w),
        C = u(M.p, L, M.w);
      (F && t(S, $, I, C, x, A, M.k, 6), (S = I), ($ = C), (A = M.k), (P = M.p), (M = j));
    }
  }
  function y(k, z, x, M, P, S = 0.05) {
    const $ = h().subVectors(z, k).cross(n).normalize().multiplyScalar(x),
      A = m(k, z, S);
    (t(k, k, u(A, $, -1), u(A, $, 1), M, 0, P, 6), t(u(A, $, -1), u(A, $, 1), z, z, M, P, 0, 6));
  }
  function b(k, z, x, M, P, S, $, A, F = ph, j = 0) {
    $ < 0.001 ||
      g(
        44,
        (q) => {
          const L = A + F * q,
            I = Math.pow(Math.sin(jc * q), 0.65),
            C = u(k, z, M * Math.cos(L)).addScaledVector(x, M * Math.sin(L));
          return ((C.y += j * Math.cos(L * 2.5)), { p: C, w: P * (0.23 + 0.77 * I), k: $ * I });
        },
        S,
      );
  }
  function w(k, z = 1) {
    (s(z),
      (d = 0),
      a.setFromMatrixColumn(k.matrixWorld, 0),
      i.setFromMatrixColumn(k.matrixWorld, 1),
      n.setFromMatrixColumn(k.matrixWorld, 2));
  }
  return {
    begin: w,
    temp: h,
    vec: m,
    move: u,
    ray: y,
    curve: g,
    sprite: v,
    quad: t,
    ripple: b,
    mesh: c,
    flush: o,
    eye: n,
    up: r,
    east: p,
    ahead: f,
  };
}
const $a = B,
  Go = Math.PI,
  Ei = 2 * Go;
function hh(e = !1) {
  const {
    begin: t,
    temp: o,
    vec: c,
    move: s,
    ray: a,
    curve: i,
    sprite: n,
    quad: r,
    ripple: p,
    mesh: f,
    flush: l,
    eye: d,
    up: h,
    east: m,
    ahead: u,
  } = qc(e);
  function v(g, y, b, w, k, z) {
    t(y);
    const { cast: x, hit: M, cue: P, name: S, sample: $, yaw: A = 0 } = b;
    (u.set(Math.sin(A), 0, Math.cos(A)), m.set(u.z, 0, -u.x));
    const F = w - P,
      { a: j, b: q } = z,
      L = x ? 53 : S === 'attack2' ? 34 : 43,
      I = x ? It : S === 'attack2' ? Cr : Ao,
      C = io(L, L + 23, P + 18, P + 77, w),
      U = $(w - 5),
      N = Fn(U.b.distanceTo(q) / (x ? 0.29 : 0.094)),
      R = C * (0.17 + 0.83 * N),
      V = c(j, q, 0.114),
      O = s(q, d, 0.011),
      T = o().copy(q).sub(j).normalize(),
      D = io(L - 14, L + 15, P - 5, P + 24, w),
      _ = x ? (k ? 53 : 29) : k ? 75 : 44;
    if (C > 1e-4) {
      let E, Y, K;
      for (let H = 0; H <= 26; H++) {
        const X = H / 26,
          J = w - X * _,
          ee = H === 0 ? z : $(J),
          pe = c(ee.a, ee.b, 0.14 + 0.44 * X),
          Z = o().copy(ee.b),
          oe = (k ? 0.38 : 0.29) * C * (1 - X) ** 1.3 * Ze(L - 16, L + 4, J);
        (H && r(E, Y, pe, Z, k ? Mo : I, K, oe, 2, (H - 1) / 26, X, 0, 1),
          (E = pe),
          (Y = Z),
          (K = oe),
          H > 0 && H < 10 && !k && a(pe, Z, 0.036, He, 0.105 * R * (1 - H / 10), 0.78));
      }
      for (let H = 0; H < (k ? 5 : 2); H++)
        i(
          34,
          (X) => {
            const J = _ * X * (0.91 + 0.055 * H),
              ee = w - J,
              pe = X === 0 ? z : $(ee),
              Z = c(pe.a, pe.b, 1 - H * (k ? 0.076 : 0.039)),
              oe = (k ? 0.127 : 0.044) * Math.sin(X * 2.7),
              ce = H * 2.35 + X * 3.2 + w * 0.018;
            (Z.addScaledVector(m, Math.sin(ce) * oe), (Z.y += Math.cos(ce) * oe));
            const be = (k ? 0.68 : 0.66) * C * (1 - X) ** 1.25 * Ze(L - 15, L, ee);
            return { p: Z, w: (k ? 0.013 : 0.009) * (1.3 - 0.9 * X), k: be };
          },
          H === 0 ? He : H % 2 ? I : Mo,
        );
      if (!k)
        (a(s(V, d, 0.014), O, 0.074, I, C * 0.55, 0.87),
          a(s(V, d, 0.014), O, 0.015, He, C * 0.91, 0.83),
          n(O, 0.145, 0.145, I, C * 0.66),
          n(O, 0.045, 0.045, He, C * 1.5));
      else {
        for (let H = 0; H < 4; H++)
          i(
            26,
            (X) => {
              const J = H * 1.91 + 6.3 * X - w * 0.042,
                ee = (0.038 + 0.019 * H) * Math.sin(Go * X),
                pe = c(V, q, X);
              return (
                (pe.y += Math.cos(J) * ee),
                pe.addScaledVector(m, Math.sin(J) * ee),
                { p: pe, w: 0.012 + 0.004 * Math.sin(Go * X), k: (0.24 + 0.42 * X) * C * Math.sin(Go * X) }
              );
            },
            H === 3 ? It : H === 1 ? I : Mo,
          );
        n(V, 0.21, 0.21, I, D * 0.33);
      }
    }
    for (let E = 0; E < 2; E++) {
      const Y = E ? P - 19 : L - 5,
        K = w - Y;
      if (K < 0 || K > 168) continue;
      const G = o().copy($(Y)[E ? 'R' : 'L']);
      G.y = (b.ground ?? 0) + 0.016;
      const H = K / 168,
        X = io(0, 0.14, 0.31, 1, H) * (1 - Ze(b.length - 28, b.length, w)),
        J = k ? 18 : 9;
      for (let ee = 0; ee < J; ee++) {
        const pe = 26 * E + ee + (k ? 73 : 51),
          Z = Ei * je(pe + 83),
          oe = o().copy(G),
          ce = (0.12 + 0.38 * je(pe + 99)) * (1 - Math.exp(-3 * H));
        (oe
          .addScaledVector(m, ce * Math.cos(Z))
          .addScaledVector(u, ce * Math.sin(Z) - (E ? 0.035 : 0.16) * H),
          (oe.y += 0.31 * H * (1 - H) * je(pe + 14) + 0.012));
        const be = 0.045 + 0.095 * H + 0.041 * je(pe + 91);
        ((!k || ee % 2 === 0) && n(oe, be * 1.62, be * 0.79, k ? Mo : uh, X * (k ? 0.095 : 0.152)),
          ee % 2 === 0 && n(oe, 0.006, 0.003, k ? Ao : Ta, X * 0.79, Z, 4));
      }
      if (k)
        for (let ee = 0; ee < 3; ee++) {
          const pe = 0.075 + (0.56 - 0.078 * ee) * (1 - Math.exp(-2.35 * H));
          p(
            G,
            m,
            u,
            pe,
            0.025 - 0.005 * ee,
            ee === 0 ? I : Mo,
            X * 0.48,
            (E ? 1.55 : 3.65) + ee * 0.71 - H * 2,
            Go * (1.05 - 0.12 * ee),
            0.018,
          );
        }
    }
    if (F >= 0 && M) {
      const E = s(M.b, d, 0.013),
        Y = Math.exp(-F / 29),
        K = Math.exp(-F / 48),
        G = k ? 1.5 : 1,
        X = s(E, u, F * (x ? 0.013 : 0.003) * 0.3);
      if (F < 172) {
        k
          ? (n(X, 0.55, 0.55, Mo, 0.44 * K),
            n(X, 0.43, 0.041, I, 0.66 * Y, 0.12),
            n(X, 0.055, 0.43, He, 0.74 * Y, 0.2),
            n(X, 0.068, 0.068, He, 1.9 * K))
          : (n(X, 0.24, 0.24, I, 0.84 * Y),
            n(X, 0.26, 0.019, He, 1.2 * Y, x ? 0.73 : 0.02),
            n(X, 0.018, 0.16, He, 0.85 * Y, 0.16),
            n(X, 0.044, 0.044, He, 2.1 * K));
        const J = 0.043 + (k ? 0.505 : 0.21) * (1 - Math.exp(-F / (k ? 41 : 31))),
          ee = x ? o().set(-0.3, 0.45, 0.84).normalize().applyAxisAngle(h, A) : T,
          pe = o().copy(h).cross(ee).normalize(),
          Z = o().copy(ee).cross(pe);
        for (let oe = 0; oe < (k ? 3 : 2); oe++) {
          const ce = oe * 2.55 + (x ? 0.77 : 0.2) + F * 0.02;
          p(
            X,
            pe,
            Z,
            J * (1 - 0.132 * oe),
            k ? 0.022 : 0.01,
            oe % 2 ? I : He,
            (k ? 0.68 : 0.5) * K,
            ce,
            oe % 2 ? 2.9 : 3.5,
          );
        }
        if (!x && k) {
          const oe = io(-4, 6, 18, 72, F);
          for (let ce = 0; ce < 9; ce++) {
            const be = ce * 2.39996,
              Ve = pe.clone().multiplyScalar(Math.cos(be)).addScaledVector(Z, Math.sin(be)),
              Ke = 0.56 + je(ce + 96) * 0.54;
            i(
              22,
              (ae) => {
                const Le = s(X, ee, -(0.57 + F * 0.004) * ae * Ke);
                return (
                  Le.addScaledVector(Ve, (0.18 + 0.006 * F) * Math.sqrt(ae) * Ke),
                  { p: Le, w: 0.012 + 0.008 * Math.sin(ae * Go), k: oe * (1 - ae) ** 1.3 * 0.83 }
                );
              },
              ce % 4 === 1 ? He : I,
            );
          }
        }
      }
      for (let J = 0; J < (k ? 42 : 15); J++) {
        const ee = J + (k ? 181 : 78) + (x ? 62 : 0),
          pe = (k ? 95 : 60) + je(ee + 31) * 73,
          Z = F / pe;
        if (Z >= 1) continue;
        const oe = je(ee + 11) * Ei,
          ce = 0.55 + 0.64 * je(ee + 23),
          be = o()
            .set(Math.cos(oe) * ce, Math.sin(oe) * ce, (je(ee + 55) - 0.52) * 1.5 + (x ? 0.04 : -0.18))
            .applyAxisAngle(h, A),
          Ve = (0.13 + 0.36 * je(ee + 22)) * G,
          Ke = 0.38 * Z * Z,
          ae = (1 - Math.exp(-3.4 * Z)) * Ve,
          Le = s(E, be, ae);
        Le.y -= Ke;
        const tt = o()
          .copy(be)
          .multiplyScalar(Ve * 3.4 * Math.exp(-3.4 * Z));
        tt.y -= 0.76 * Z;
        const Q = s(Le, tt, -Math.min(0.124, Z)),
          le = Math.pow(1 - Z, 1.6),
          W = J % 5 === 0 ? Ta : J % 4 === 1 ? I : J % 2 ? He : Ao;
        (a(Q, Le, 0.005 + 0.008 * je(ee + 79), W, 1.76 * le, 0.78), n(Le, 0.027, 0.027, W, le * 0.47));
      }
      if (k) {
        for (let J = 0; J < (x ? 21 : 13); J++) {
          const ee = (F - je(J + 71) * 14) / (136 + je(J + 27) * 84);
          if (ee <= 0 || ee >= 1) continue;
          const pe = Ei * je(J + 48),
            Z = s(
              E,
              o()
                .set(Math.cos(pe), Math.sin(pe), je(J + 272) * 1.58 - 1.17)
                .applyAxisAngle(h, A),
              (0.28 + je(J + 44) * 0.53) * (1 - Math.exp(-4 * ee)),
            );
          Z.y += 0.34 * ee - 0.96 * ee * ee;
          const oe =
            (0.027 + 0.032 * je(J + 82)) * io(0, 0.113, 0.44, 1, ee) * (1 - Ze(b.length - 48, b.length, w));
          n(
            Z,
            oe,
            oe * (0.15 + 0.57 * Math.abs(Math.sin(9 * ee + pe))),
            J % 3 ? It : He,
            0.95,
            pe + ee * 6,
            3,
          );
        }
        if (x && F < 151) {
          const J = io(0, 17, 36, 151, F),
            ee = F / 150,
            pe = s(E, u, ee * 0.44),
            Z = o().set(0.77, 0.64, 0.015).normalize().applyAxisAngle(h, A);
          for (let oe = 0; oe < 5; oe++)
            i(
              46,
              (ce) => {
                const be = (ce - 0.5) * 2.98,
                  Ve = s(pe, Z, (0.35 + ee * 0.62) * Math.sin(be));
                return (
                  Ve.addScaledVector(u, (0.52 + ee * 0.4) * (Math.cos(be) - 1) - oe * 0.034),
                  (Ve.y += oe * 0.014),
                  { p: Ve, w: oe === 0 ? 0.083 : 0.015, k: (oe === 0 ? 0.53 : 0.85) * J * Math.sin(ce * Go) }
                );
              },
              oe === 0 ? Ao : oe === 1 ? He : oe === 4 ? It : Mo,
            );
        }
      }
    }
    l(g, y);
  }
  return { draw: v, mesh: f };
}
function mh(e, t, o, c, s) {
  const a = [];
  function i(p) {
    const f = (d) => e.getAnchor(d, new $a()),
      l = { t: p, a: f('weaponGrip'), b: f('weaponTip'), R: f('ankleR'), L: f('ankleL') };
    return (a.push(l), l);
  }
  const n = { a: new $a(), b: new $a(), R: new $a(), L: new $a() };
  function r(p) {
    let f = a.length - 1;
    if (p >= a[f].t) return a[f];
    for (; f > 0 && a[f - 1].t > p;) f--;
    if (f === 0) return a[0];
    const l = a[f - 1],
      d = a[f],
      h = (p - l.t) / (d.t - l.t);
    return (
      n.a.lerpVectors(l.a, d.a, h),
      n.b.lerpVectors(l.b, d.b, h),
      n.L.lerpVectors(l.L, d.L, h),
      n.R.lerpVectors(l.R, d.R, h),
      n
    );
  }
  return (
    i(0),
    {
      name: t,
      yaw: s,
      ground: e.group.position.y,
      length: o * 1e3,
      cue: c * 1e3,
      cast: t === 'cast',
      sample: r,
      record: i,
      hit: null,
    }
  );
}
function vh(e) {
  var c;
  if (new URLSearchParams((c = globalThis.location) == null ? void 0 : c.search).get('emeiVfx') === 'off')
    return;
  const t = [],
    o = new WeakMap();
  return function (a, i, n, r) {
    var v, g, y;
    if (i !== 'cast' || e.budget < 0.5) return;
    const p = a.model;
    if (
      !e.camera ||
      !(p != null && p.clipTime) ||
      ((g = (v = p.group) == null ? void 0 : v.userData) == null ? void 0 : g.rig) !== 'ngamiKiem' ||
      !((y = p.hasAnchor) != null && y.call(p, 'weaponGrip')) ||
      !p.hasAnchor('weaponTip') ||
      !p.hasAnchor('ankleR') ||
      !p.hasAnchor('ankleL')
    )
      return;
    const f = mh(p, i, n, r, a.facing ?? p.group.rotation.y),
      l = t.pop() ?? hh(!0),
      { mesh: d, draw: h } = l;
    (d.geometry.setDrawRange(0, 0), (d.userData.clip = i), o.set(p, l), e.scene.add(d));
    const m = a.live ? { origin: new $a(), radius: 0, power: 0 } : null;
    let u = 0;
    e.add({
      update() {
        const b = p.clipTime(i) * 1e3;
        if (
          o.get(p) !== l ||
          p !== a.model ||
          a.dead ||
          !p.group.parent ||
          !p.group.visible ||
          b < u ||
          b >= f.length
        )
          return !1;
        if (b === u) return !0;
        u = b;
        const w = f.record(b),
          k = b - f.cue;
        return (
          k >= 0 && !f.hit && (f.hit = { b: f.sample(f.cue).b.clone() }),
          m && k >= 0 && k < 85
            ? (m.origin.copy(f.hit.b),
              (m.radius = 0.052 + k * 0.01),
              (m.power = io(-1, 5, 20, 85, k)),
              (e.scene.userData.shockwave = m))
            : m && e.scene.userData.shockwave === m && delete e.scene.userData.shockwave,
          h(null, e.camera, f, b, !0, w),
          !0
        );
      },
      dispose() {
        (m && e.scene.userData.shockwave === m && delete e.scene.userData.shockwave,
          o.get(p) === l && o.delete(p),
          d.removeFromParent(),
          t.length < 2 ? t.push(l) : (d.material.dispose(), d.geometry.dispose()));
      },
    });
  };
}
const qt = Math.PI,
  gh = [1.44, 0.2, 0.48],
  ms = [0.38, 1.05, 1.34];
function yh() {
  const {
      begin: e,
      mesh: t,
      flush: o,
      temp: c,
      move: s,
      vec: a,
      ray: i,
      curve: n,
      sprite: r,
      quad: p,
      ripple: f,
      up: l,
      east: d,
      ahead: h,
      eye: m,
    } = qc(),
    u = new qo();
  function v(k, z, x, M, P = 0) {
    (r(k, z * 1.18, z * 0.94, x, 0.52 * M),
      r(k, z * 0.83, z * 0.047, He, M, P, 4),
      r(k, z * 0.048, z * 0.58, Ta, M, P, 4),
      r(k, z * 0.28, z * 0.28, He, 0.86 * M));
  }
  function g(k, z, x) {
    for (const M of z) {
      const P = k - M.t0,
        S = Fn(P / x),
        $ = Fn((P - 0.13) / 0.25),
        A = Ze(0, 0.045, P) * (1 - Ze(x, 0.37, P)),
        F = d.set(-M.dz, 0, M.dx),
        j = M.k % 2 ? 1 : -1;
      if (A > 0 && M.L > 0.2) {
        const V = (T, D) => {
          const _ = Math.sin(T * qt);
          return c()
            .set(M.x0 + (M.x1 - M.x0) * T, 0.92 + 0.48 * _, M.z0 + (M.z1 - M.z0) * T)
            .addScaledVector(F, _ * (D * 0.54 + j * 0.23))
            .addScaledVector(l, _ * D * (0.36 - 0.77 * T));
        };
        for (const T of [-1, 1]) {
          const D = T === j ? gh : Ao;
          let _, E, Y;
          for (let K = 0; K <= 18; K++) {
            const G = K / 18,
              H = $ + (S - $) * G,
              X = V(H, T * 0.07),
              J = V(H, T),
              ee = A * (0.24 + 0.76 * Math.sin(qt * G));
            (K && p(_, E, X, J, D, Y, ee, 2, 1 - G, 1 - G, 0, 1), (_ = X), (E = J), (Y = ee));
          }
          n(18, (K) => ({ p: V($ + (S - $) * K, T), w: 0.064, k: A * (0.3 + K) }), D);
        }
        const O = V(S, 0);
        v(O, 0.83, He, A * 0.66, j * 0.22);
        for (let T = 0; T < 9; T++) {
          const D = je(31 * M.k + T);
          if (D > S) continue;
          const _ = P - x * D,
            E = T % 2 ? 1 : -1,
            Y = V(D, E).addScaledVector(F, E * _ * (1.2 + T * 0.27));
          ((Y.y += _ * (3 * je(T + 21) - 0.5)), r(Y, 0.127, 0.058, T % 2 ? It : He, A * 0.97, T + _ * 8, 3));
        }
      }
      if (!M.cut || k - M.tc > 0.34) continue;
      const q = k - M.tc,
        L = 1 - Ze(0.045, 0.335, q),
        I = Ze(-0.04, 0.13, q),
        C = c().copy(M.cut).addScaledVector(m, 0.13),
        U = h.set(Math.sin(M.cut.yaw), 0, Math.cos(M.cut.yaw));
      F.set(U.z, 0, -U.x).multiplyScalar(Math.cos(M.cut.roll)).addScaledVector(l, Math.sin(M.cut.roll));
      const N = j > 0 ? It : Ao,
        R = 0.73 + I * 0.96;
      (f(C, U, F, R, 0.19, N, 0.84 * L, -2.45 + I * 0.6, qt * 1.25),
        f(C, U, F, R + 0.044, 0.032, He, 1.5 * L, -2.45 + I * 0.6, qt * 1.25),
        v(C, 1.09 - 0.36 * I, N, 0.84 * L, M.cut.roll * 0.58));
      for (let V = 0; V < 8; V++) {
        const O = V * 2.4 + M.k,
          T = c().copy(F).multiplyScalar(Math.sin(O)).addScaledVector(U, Math.cos(O)),
          D = (0.46 + I * 1.64 + q * 1.2) * (0.55 + 0.55 * je(51 + V));
        i(s(C, T, D * 0.28), s(C, T, D), 0.042, V % 3 ? N : Ta, 0.91 * L, 0.68);
      }
    }
  }
  function y(k, z, x, M, P, S, $) {
    const A = Ze(0, 0.24, k) * (1 - $);
    if (A <= 0) return;
    const F = x.count / M,
      j = c().set(z.x, 0.09, z.z),
      q = A * (0.72 + S * 0.59),
      L = P * (0.4 + 0.6 * Ze(0, 0.29, k));
    for (let I = 0; I < F; I++) {
      x.getMatrixAt(I * M, u);
      const C = c().set(0.086, 1, 0).applyMatrix4(u),
        U = c().set(0, 0.4857, 0).applyMatrix4(u),
        N = h.subVectors(U, j).setY(0).normalize(),
        R = d.set(-N.z, 0, N.x),
        V = I % 2 ? ms : It,
        O = s(j, N, L * 0.97),
        T = s(j, N, 0.78);
      for (const E of [-1, 1]) {
        const Y = (H) => {
          const X = a(T, O, H),
            J = Math.sin(qt * H);
          return X.addScaledVector(R, E * 0.69 * J * (0.56 + 0.82 * H) - 0.24 * J).addScaledVector(
            l,
            0.07 * J + (0.17 + S * 0.37 + $ * 0.88) * H * H,
          );
        };
        n(16, (H) => ({ p: Y(H), w: 0.055 + 0.022 * H, k: q * (0.27 + 0.74 * H) }), I % 2 ? Cr : It);
        let K, G;
        for (let H = 0; H <= 12; H++) {
          const X = H / 12,
            J = a(T, O, X),
            ee = Y(X);
          ((J.y = ee.y),
            H && p(K, G, J, ee, V, q * 0.26, q * 0.26, 2, 1 - X, 1 - X, 0, 1),
            (K = J),
            (G = ee));
        }
      }
      const D = Math.hypot(C.x - j.x, C.z - j.z),
        _ = Math.atan2(C.z - j.z, C.x - j.x);
      for (let E = 0; E < 2; E++)
        n(
          18,
          (Y) => {
            const K = _ - Y * (E ? 1.01 : 0.82),
              G = Math.sin(Y * qt),
              H = D - (E ? 0.32 : 0.09) * G;
            return {
              p: c().set(j.x + H * Math.cos(K), C.y - (E ? 0.58 : 0.17) * G, j.z + H * Math.sin(K)),
              w: E ? 0.045 : 0.136,
              k: q * (E ? 1 : 0.78) * (1 - Y) ** 1.25,
            };
          },
          E ? He : V,
        );
      v(C, 0.52 + S * 0.38, V, q * 0.86, qt * 0.32 + k * 0.44);
      for (let E = 0; E < 3; E++) {
        const Y = (k * 0.82 + je(3 * I + E)) % 1,
          K = s(j, N, L * (0.71 + 0.22 * Y)).addScaledVector(R, -Y * 0.84);
        ((K.y = 0.2 + 1.96 * Y),
          r(K, 0.104, 0.054, E === 0 ? Ta : It, Math.sin(qt * Y) * q * 0.93, k * 3 + I + E, 3));
      }
    }
    (f(j, d.set(1, 0, 0), h.set(0, 0, 1), L, 0.044, ms, q, -k * 1.3),
      f(j, d, h, L * (1 - 0.26 * S), 0.117, He, A * S * 0.68, qt - k * 1.3));
  }
  function b(k, z, x, M, P, S, $) {
    const A = x.dot(m) * P < 0,
      F = Ze(-0.018, 0.153, S),
      j = (A ? 4.1 : 1.58) * (0.78 + 0.31 * je(M + 10)),
      q = $ * (1 - Ze(0.16, 0.57, S));
    for (let L = -1; L <= 1; L++) {
      const I = j * F * (1 - 0.33 * Math.abs(L)),
        C = L * F * (A ? 1.09 : 0.76),
        U = s(z, x, (je(M * 5 + L) - 0.5) * 0.9).normalize();
      let N, R, V;
      for (let O = 0; O <= 9; O++) {
        const T = O / 9,
          D = Math.sin(qt * T),
          _ = s(k, z, C * T * T)
            .addScaledVector(l, I * T)
            .addScaledVector(x, P * F * (T * 0.48 - D * 0.19)),
          E = (A ? 0.24 : 0.2) * F * D ** 0.64,
          Y = s(_, U, -E),
          K = s(_, U, E);
        (O &&
          (p(R, N, Y, _, Mo, q * 0.93, q * 0.93, 2, 1 - T, 1 - T, 0, 1),
          p(V, N, K, _, Ao, q * 0.47, q * 0.47, 2, 1 - T, 1 - T, 0, 1)),
          (R = Y),
          (V = K),
          (N = _));
      }
      (i(k, N, 0.048, He, q, 0.76), L === 0 && v(N, 0.53 + 0.21 * F, ms, q, M * 0.47));
    }
  }
  function w(k, z, x, M, P, S, $, A, F, j) {
    const q = k - F;
    if (q >= 1.12) return;
    const L = j ? 0.23 : 1,
      I = d.set(-M.z, 0, M.x),
      C = (R, V, O) => c().set(z, O, x).addScaledVector(M, R).addScaledVector(I, V),
      U = Ze(0.12, F, k),
      N = io(-0.012, 0.04, 0.12, 0.52, q);
    for (const R of [-1, 1]) {
      const V = R > 0 ? $ : A;
      if (V < 0.01) continue;
      const O = (1 - Ze(-0.042, 0.114, q)) * L;
      if (O > 0) {
        const T = R > 0 ? It : Ao;
        for (let _ = 0; _ < 3; _++)
          n(
            36,
            (E) => {
              const Y = V * E,
                K = Y / P,
                G = Math.sin(3 * qt * K - 4 * k) * 0.5 + 0.5;
              return {
                p: C(Y, R * S * (0.75 + 0.16 * G - 0.044 * _), 0.115 + 0.25 * G + _ * 0.09),
                w: _ === 0 ? 0.165 : 0.037,
                k: O * (0.55 + 0.62 * U + N) * Math.sin(qt * E) ** 0.38,
              };
            },
            _ === 2 ? He : T,
          );
        const D = 1 - Ze(0.92, 1, V / P);
        D > 0 &&
          (n(
            28,
            (_) => {
              const E = _ * 2 - 1;
              return {
                p: C(V - 2 * E * E, S * E, 0.53 + 1.17 * (1 - E * E)),
                w: 0.18,
                k: D * O * (1 - E * E),
              };
            },
            T,
          ),
          v(C(V, 0, 1.58), 1.53, T, D * L, 0.08));
      }
      for (let T = 0; T < 5; T++) {
        const D = (T + (R > 0 ? 0.34 : 0.69)) / 5,
          _ = 2 * T + (R > 0 ? 1 : 0),
          E = q - D * 0.07,
          Y = C(P * D, R * S * (0.79 + 0.037 * Math.sin(5 * D)), 0.105),
          K = Ze(0.26 + D * 0.31, 0.58 + D * 0.31, k) * (1 - Ze(0.03, 0.36, E)) * L;
        if ((K > 0 && v(Y, 0.24 + U * 0.54, Cr, K, 0.45 * k + _), E <= 0 || E > 0.59)) continue;
        b(Y, M, I, _, R, E, L);
        const G = Ze(0, 0.22, E),
          H = N * L;
        for (let X = 0; X < 5; X++) {
          const J = _ * 5 + X,
            ee = s(Y, I, (je(J + 730) - 0.5) * 1.21).addScaledVector(M, (je(J + 81) - 0.5) * 1.31);
          ee.y = 0.06;
          const pe = s(ee, l, (0.64 + je(J + 130) * 3.2) * G).addScaledVector(I, R * G * 0.48);
          (i(ee, pe, X % 2 ? 0.034 : 0.071, X % 2 ? Ta : ms, H * (0.31 + je(J)), 0.32),
            X === 1 && v(pe, 0.43, He, 0.84 * H, _ * 0.81));
        }
      }
    }
    if (!(q < 0))
      for (let R = 0; R < 94; R++) {
        const V = je(R + 549),
          O = q - 0.07 * V;
        if (O <= 0) continue;
        const T = (je(R + 131) - 0.5) * 1.76,
          D = Fn(O / (0.53 + 0.49 * je(R + 72))),
          _ = L * io(0, 0.07, 0.49, 1, D),
          E = C(
            P * V + Math.sin(R + O * 6) * O * 0.94,
            S * T + 0.82 * Math.sin(R + O * 3.3) * O,
            0.21 + Math.sin(D * 2.72) * (0.81 + je(308 + R) * 3.4),
          ),
          Y = 0.082 + je(R + 620) * 0.149;
        r(E, Y, Y * (0.16 + 0.52 * Math.abs(Math.sin(6 * O + R))), R % 4 ? It : He, _ * 1.43, R + 6 * O, 3);
      }
  }
  return { mesh: t, begin: e, flush: o, w: g, e: y, r: w };
}
function wh(e) {
  var c;
  const t = new URLSearchParams((c = globalThis.location) == null ? void 0 : c.search);
  if (t.get('emeiVfx') === 'off' || t.get('emeiSkills') === 'off') return;
  const o = [];
  return (s, a) => {
    var r, p, f;
    if (
      e.budget < 0.5 ||
      !e.camera ||
      ((f = (p = (r = s.model) == null ? void 0 : r.group) == null ? void 0 : p.userData) == null
        ? void 0
        : f.rig) !== 'ngamiKiem'
    )
      return;
    const i = o.pop() ?? yh(),
      { mesh: n } = i;
    return (
      (n.name = 'Emei / skill bloom'),
      (n.material.name = n.name),
      (n.userData.skill = a),
      (n.visible = !1),
      n.geometry.setDrawRange(0, 0),
      e.scene.add(n),
      {
        draw(...l) {
          (i.begin(e.camera, s.live ? 1 : 0.46),
            i[a](...l),
            i.flush(),
            (n.visible = n.geometry.drawRange.count > 0));
        },
        dispose() {
          (n.removeFromParent(), o.length < 2 ? o.push(i) : (n.geometry.dispose(), n.material.dispose()));
        },
      }
    );
  };
}
function Sl(e) {
  const t = [],
    o = [];
  function c(r, p) {
    for (let f = 0; f < r.length - 1; f++)
      for (const l of [r[f], r[f + 1], p[f + 1], p[f + 1], p[f], r[f]])
        (t.push(l[0], l[1], l[2]), o.push(l[3], l[4]));
  }
  const s = (r) => (e ? 0.086 * r * r : 0);
  let a;
  for (const [r, p] of [
    [0.072, 0.072],
    [0.15, 0.122],
    [0.28, 0.102],
    [0.72, 0.073],
    [0.86, 0.062],
    [1, 5e-4],
  ]) {
    const f = [
      [-p, 0, 0],
      [0, p * 0.34, 1],
      [p, 0, 0],
      [0, -p * 0.34, 1],
      [-p, 0, 0],
    ].map(([l, d, h]) => [s(r) + l, r, d, r, h]);
    (a && c(a, f), (a = f));
  }
  function i(r, p = 2) {
    let f;
    for (const [l, d, h, m, u] of r) {
      const v = Array.from({ length: 7 }, (g, y) => {
        const b = (y * Math.PI) / 3;
        return [l + Math.cos(b) * m, d, h + Math.sin(b) * u, d, p];
      });
      (f && c(f, v), (f = v));
    }
  }
  i(
    [
      [0, -0.133, 0, 0.015, 0.014],
      [0, -0.112, 0, 0.064, 0.05],
      [0, -0.085, 0, 0.031, 0.03],
      [0, 0.114, 0, 0.032, 0.03],
    ],
    3,
  );
  for (const r of [-0.11, -0.055, 0.02, 0.067])
    i([
      [0, r - 0.012, 0, 0.037, 0.039],
      [0, r, 0, 0.059, 0.057],
      [0, r + 0.009, 0, 0.037, 0.039],
    ]);
  for (const r of [-1, 1]) {
    if (
      (i([
        [0, 0.06, 0, 0.07, 0.049],
        [r * 0.068, 0.083, 0, 0.092, 0.044],
        [r * 0.15, 0.12, 0, 0.058, 0.036],
        [r * 0.215, 0.198, 0, 0.002, 0.003],
      ]),
      i([
        [0, 0.05, 0, 0.01, 0.041],
        [0, 0.132, 0, 0.099, 0.057],
        [0, 0.241, 0, 0.001, 0.006],
      ]),
      i(
        [
          [0, 0.097, r * 0.055, 0.004, 0.002],
          [0, 0.13, r * 0.055, 0.039, 0.021],
          [0, 0.182, r * 0.043, 0.002, 0.003],
        ],
        3,
      ),
      !e)
    )
      continue;
    let p;
    for (let f = 0; f <= 9; f++) {
      const l = f / 9,
        d = -0.119 - (0.305 + 0.056 * r) * l,
        h = -0.22 * l * l + r * (0.007 + 0.052 * l) + 0.05 * Math.sin(7 * l) * l,
        m = [-1, 1].map((u) => [h + u * 0.022 * (1 - 0.81 * l), d, u * 0.009 + 0.052 * l * r, l, 4]);
      (p && c(p, m), (p = m));
    }
  }
  const n = new ye();
  return (
    n.setAttribute('position', new re(t, 3)),
    n.setAttribute('uv', new re(o, 2)),
    n.computeVertexNormals(),
    n
  );
}
function xh(e, t) {
  const o = [],
    c = [],
    s = [],
    a = t - 2;
  for (let n = 0; n <= t; n++) {
    const r = n / t,
      p = Math.pow(Math.sin(Math.PI * Math.pow(r, e ? 1.32 : 1.07)), e ? 0.54 : 0.78);
    for (let f = 0; f <= a; f++) {
      const l = (2 * f) / a - 1,
        d = l * l,
        h = 0.053 * l * Math.sin(r * 4.4),
        m = (0.152 * (1 - d) + 0.027 * (1 - Math.abs(l))) * p,
        u = e ? 0.2 * r * r : 0.17 * r * r - 0.193 * r ** 5;
      (o.push(
        (e ? 0.49 : 0.326) * p * l + 0.025 * r * r,
        r - (e ? 0.07 * (1 - d) * r ** 7 : 0),
        m + u + h + 0.024 * Math.cos(8 * l + 5 * r) * d * p,
      ),
        c.push(f / a, r));
      const v = n * (a + 1) + f,
        g = v + a + 1;
      f < a && n < t && s.push(v, v + 1, g + 1, v, g + 1, g);
    }
  }
  const i = new ye();
  return (
    i.setAttribute('position', new re(o, 3)),
    i.setAttribute('uv', new re(c, 2)),
    i.setIndex(s),
    i.computeVertexNormals(),
    i
  );
}
const Bi = new WeakMap();
function bh(e, t, o) {
  if (Bi.has(e)) return Bi.get(e);
  const c = xh(o, t === 'high' ? 14 : t === 'mid' ? 10 : 7),
    s = { ...e, petal: c };
  return (
    o
      ? ((s.curved = Sl(!0)), (s.jian = Sl(!1)))
      : ((s.icePetal = c),
        (s.cluster = e.cluster.map((a) => {
          const i = a.clone(),
            n = i.attributes.position;
          for (let r = 0; r < n.count; r++) {
            const p = Math.max(n.getY(r), 0);
            n.setXYZ(
              r,
              n.getX(r) * (0.98 - 0.35 * p),
              p > 0.95 ? 1.16 : n.getY(r) * 0.86,
              n.getZ(r) * (0.94 - 0.29 * p),
            );
          }
          return (i.computeVertexNormals(), i);
        }))),
    Bi.set(e, s),
    s
  );
}
const { cos: mo, sin: ao, exp: Pl } = Math,
  Qi = [3.43, 1.95, 0.54],
  Yi = [3.01, 0.86, 0.63],
  vs = [3.32, 2.78, 1.82],
  Al = [1.58, 0.46, 0.39],
  kh = [0.056, 0.016, 0.026];
function Mh(e) {
  const { t, pulseAge: o, local: c, full: s, final: a, fade: i } = e,
    n = e.index < 0,
    r = e.index === 1 ? 1 : 0,
    p = n ? 0 : Pl(-7 * o),
    f = r * p,
    l = $e(0, 0.5, t),
    d = a ? $e(0, 0.71, o) : 0,
    h = n ? l : r ? 1 - $e(0.06, 0.78, o) : 0,
    m = c ? 8 : 4;
  for (let u = 0; u < m; u++) {
    const v = (lt * u) / m + 0.196,
      g = mo(v),
      y = ao(v);
    if (n) {
      const M = 6.44 - 4.79 * l;
      (e.arc(
        6.42 * g,
        0.079,
        6.42 * y,
        5 * g - 2 * y,
        0.12,
        5 * y + 2 * g,
        M * g - 1.5 * y,
        0.21 + 1.98 * l,
        M * y + 1.5 * g,
        0.21,
        Yi,
        0.27 + l * 0.68,
        0,
        0.4,
      ),
        e.arc(
          M * g,
          0.083,
          M * y,
          M * g - 1.6 * y,
          0.17,
          M * y + 1.6 * g,
          (M - 0.86) * g - 2.6 * y,
          0.084,
          (M - 0.86) * y + 2.6 * g,
          0.087,
          vs,
          0.64,
          0,
          0.3,
        ));
    }
    const b = n ? 5.5 - 3.66 * l : 6.39 - 0.75 * $e(0, 0.66, o) * r,
      w = n ? 0.1 + 3.21 * l : (1 - d) * (0.26 + h * 1.51 + p * 0.53),
      k = n ? 0.4 + 0.37 * l : 1.12 + 0.18 * f,
      z = n ? Yi : a ? Al : Qi,
      x = n ? 0.13 + 0.25 * l : (0.21 + 0.17 * p + f * 0.43) * i * (1 - 0.5 * d);
    if (
      (e.arc(
        g * 1.25,
        0.082,
        y * 1.25,
        g * b * 0.61,
        0.075 + (n ? 0.44 : 0.19) * w,
        y * b * 0.61,
        b * g,
        0.08 + w,
        b * y,
        k,
        z,
        x,
        1,
      ),
      c && !n)
    ) {
      const M = mo(v + 0.394),
        P = ao(v + 0.394),
        S = 4.31 + h * 0.52;
      (e.arc(
        0.4 * M,
        0.067,
        0.4 * P,
        S * 0.53 * M,
        0.08,
        S * 0.53 * P,
        S * M,
        0.09,
        S * P,
        1.09,
        kh,
        0.8 * i,
        1,
      ),
        e.arc(
          1.07 * M,
          0.092,
          1.07 * P,
          S * 0.53 * M,
          0.1 + 0.41 * h,
          S * 0.53 * P,
          S * M,
          0.11 + h * 2.81,
          S * P,
          0.94,
          d > 0.5 ? Al : Yi,
          (0.205 + 0.096 * p + 0.19 * f) * i * (1 - 0.4 * d),
          1,
          0.18 * h,
        ),
        e.arc(
          0.78 * g,
          0.112,
          0.78 * y,
          2.39 * g - 0.28 * y,
          0.13,
          2.39 * y + 0.28 * g,
          5.23 * g,
          0.13,
          5.23 * y,
          0.055,
          vs,
          (0.32 + 0.14 * p + 0.26 * f) * i,
        ));
    }
    if (c && h > 0.001) {
      const M = n ? 3.92 - 2.65 * l : 4.45 + 1.86 * $e(0, 0.74, o);
      e.arc(
        0.65 * g,
        0.22,
        0.65 * y,
        1.78 * g - 0.85 * y,
        5.8 * h,
        1.78 * y + 0.85 * g,
        M * g,
        3.87 * h,
        M * y,
        0.103,
        vs,
        h * (0.39 + 0.64 * f),
        0,
        0.65,
      );
    }
  }
  if (c && n)
    for (let u = 0; u < 16; u++) {
      const v = u * 2.4 + t * 1.62,
        g = 6.2 - (3 + (u % 3)) * l,
        y = 0.11 + l * (1.17 + (u % 4) * 0.67);
      e.arc(
        g * mo(v),
        y,
        g * ao(v),
        g * mo(v - 0.04),
        y - 0.17,
        g * ao(v - 0.04),
        g * mo(v - 0.11),
        0.09,
        g * ao(v - 0.11),
        0.079,
        Qi,
        0.53,
        2,
        0.33,
      );
    }
  if (c && !n && (r || a))
    for (let u = 0; u < (s ? 34 : 16); u++) {
      const v = o / (1.04 + 0.23 * (u % 5));
      if (v > 1.19) continue;
      const g = u * 2.4 + 0.64 * v,
        y = (1 - Pl(-3.4 * v)) * (3.7 + ao(u) * 2.24),
        b = y * mo(g),
        w = y * ao(g),
        k = 0.095 + Math.max(0, (1 - v) * (1.4 + (7 + (u % 6)) * v));
      e.arc(
        b,
        k,
        w,
        b + 0.19 * mo(u),
        k + 0.21 * (1 - v),
        w + 0.19 * ao(u),
        b + 0.35 * mo(u),
        k + 0.41 * (1 - v),
        w + 0.35 * ao(u),
        0.112,
        u % 3 ? vs : Qi,
        (1 - $e(0.75, 1.19, v)) * 0.94,
        1,
        1.28 * (1 - v),
      );
    }
}
const zh = { rise: 0.5, life: 7.4, hold: 8.35, follow: !0, color: Gr.light, draw: Mh },
  { cos: xa, sin: vo, exp: Sh } = Math,
  Xi = [3.23, 0.273, 0.79],
  $l = [0.48, 1.75, 3.04],
  cn = [2.87, 2.45, 2.56],
  Ph = [0.027, 0.009, 0.032],
  Ah = [0.56, 0.159, 0.225];
function $h(e) {
  const { t, final: o, fade: c, local: s, pulseAge: a, full: i } = e,
    n = o ? Sh(-21 * a) : 0,
    r = o ? 1 - $e(0.045, 0.91, a) : 0,
    p = $e(0.28, 0.91, t),
    f = 14 * $e(0, 0.3, t);
  if (!o)
    for (const d of [-1, 1]) {
      const h = $e(-0.1, 0.06, t),
        m = 3.18 - 2.71 * h;
      e.arc(
        d * m,
        0.11,
        0.06,
        d * (m + 0.26),
        0.09,
        1.36,
        d * 0.12,
        1.42,
        0.27,
        0.147,
        cn,
        0.91 * (1 - h) * $e(-0.1, -0.05, t),
        0,
        0.47,
      );
      for (let u = 0; u < (s ? 7 : 3); u++) {
        const v = s ? u * 2 + 0.7 : u * 4 + 1.7;
        if (v > f) break;
        const g = $e(0.19 + v * 0.018, 0.86, t),
          y = d * (3.4 - 2.77 * g);
        (e.arc(
          d * 3.42,
          0.077,
          v - 0.61,
          y,
          0.08,
          v - 0.39,
          y,
          0.13 + g * 0.95,
          v + 0.43,
          0.085,
          Xi,
          0.58 + g * 0.24,
          0,
          0.65,
        ),
          s &&
            e.arc(
              y,
              0.15 + g,
              v,
              y + 0.18,
              0.36 + g,
              v + 0.22,
              y - 0.05,
              0.46 + g,
              v + 0.41,
              0.115,
              cn,
              0.79,
              1,
              g,
            ));
      }
    }
  const l = s ? 6 : 3;
  for (let d = 0; d < l; d++) {
    const h = ((d + 0.51) * 14) / l;
    if (h > f) break;
    const m = d % 2 ? 1 : -1,
      u = m * (1.19 + 0.44 * vo(d * 7.4)),
      v = o ? 1 : 0.52 * p,
      g = 0.13 + 0.21 * p * (1 - (o ? $e(0.39, 1, a) : 0)),
      y = g + r * (1.64 + 0.45 * xa(d * 8)),
      b = c * (o ? 0.32 + 0.4 * r + 0.72 * n : 0.24 + 0.41 * p);
    (e.arc(-m * 0.35, 0.081, h - 1.04, 0.27 * m, 0.09, h + 0.17, u, 0.091, h, 0.148, Ph, 0.94 * c),
      e.arc(-m * 0.35, 0.11, h - 1.04, 0.27 * m, 0.071, h + 0.17, u, y, h, 0.081, Ah, b + 0.22 * c),
      e.arc(
        u * 0.54,
        g,
        h - 0.12,
        u * 0.51,
        0.14,
        h + 0.74,
        u * 0.86,
        y + 0.23 * r,
        h + 0.91,
        0.056,
        $l,
        b * 0.68,
      ));
    for (let w = 0; w < 5; w++) {
      const k = (lt * w) / 5 + d * 2.4,
        z = xa(k) * v,
        x = vo(k) * v;
      e.arc(
        u,
        y,
        h,
        u + z * 0.84,
        y - 0.14 * r,
        h + x * 0.84,
        u + 1.09 * z,
        y + 0.31 * r,
        h + 1.09 * x,
        0.49 * v,
        Xi,
        b,
        1,
        0.18 + 0.41 * xa(k) * r,
      );
    }
    if (s && o) {
      e.arc(u - 0.23, y, h, u, y + 0.4 * r, h, u + 0.24, y + 0.06, h + 0.27, 0.133, cn, b, 2);
      for (let w = -1; w <= 1; w++) {
        const k = r * (1.41 + 0.72 * n + 0.86 * xa(w * 2.27) + 0.51 * vo(8.2 * d)),
          z = l3((u + 0.71 * w + 3.16) / 6.32) * 6.32 - 3.16;
        e.arc(
          0.43 * u,
          0.115,
          h,
          u + 0.18 * w,
          y + 0.27 * k,
          h + 0.28 * w,
          z,
          y + k,
          h + 0.66 * w,
          0.114 + 0.032 * w + 0.099 * n,
          w ? $l : cn,
          r * (0.32 + 1.39 * n),
          2,
          1.1,
        );
      }
    }
  }
  if (s && o) {
    const d = i ? 32 : 15;
    for (let h = 0; h < d; h++) {
      const m = a / (1.11 + 0.19 * (h % 6));
      if (m >= 1.24) continue;
      const u = 2.77 * vo(h * 2.4) + 0.31 * vo(7 * m + h),
        v = 0.5 + (13 * (h + 0.5)) / d,
        g = 0.116 + Math.max(0, 1 - m) * (1.7 + 0.61 * vo(h) + 5.4 * m),
        y = h + m * 5;
      e.arc(
        u,
        g,
        v,
        u + 0.26 * xa(y),
        g + 0.28 * vo(y),
        v + 0.21,
        u + 0.42 * xa(y),
        g + 0.11,
        v + 0.33,
        0.172,
        h % 3 ? Xi : cn,
        1.1 * (1 - $e(0.74, 1.24, m)),
        1,
        3 * vo(y),
      );
    }
  }
}
const Fh = { rise: 0.9, life: 7.6, pad: 14, color: 16760796, draw: $h },
  Ki = new WeakMap(),
  jh = {
    ice: bl,
    bud: Wi,
    lotus: Wi,
    ray: Qd,
    falling: Yd,
    frost: Xd,
    pond: Kd,
    wheel: Gd,
    peaks: Zd,
    crystal: bl,
    blossom: Wi,
    blade: kl,
    streak: kl,
    moon: Bd,
    statue: Ml,
    shade: Ml,
    garden: Jd,
  },
  qh = new Set(['crystal', 'blossom', 'blade', 'streak', 'moon', 'statue', 'shade']),
  Lh = new Set(['ice', 'crystal', 'moon', 'shade', 'statue', 'streak', 'ray']);
function Lc(e, t) {
  Ki.has(e) || Ki.set(e, new Map());
  const o = Ki.get(e);
  if (o.has(t)) return o.get(t);
  const c = e.clone();
  return (
    (c.name = 'Emei / ' + t),
    (c.fragmentShader = jh[t]),
    (c.uniforms = e.uniforms),
    (c.transparent = c.premultipliedAlpha = c.forceSinglePass = !0),
    (c.depthWrite = !1),
    (c.blending = $0),
    Lh.has(t) && (c.side = ti),
    qh.has(t) && (c.defines.PLUM = 1),
    t === 'bud' && (c.defines.FROZEN = 1),
    t === 'streak' && (c.defines.STREAK = 1),
    t === 'shade' && (c.defines.SHADE = 1),
    t === 'blade' &&
      (c.vertexShader =
        `uniform float uTime;
` +
        c.vertexShader.replace(
          'vec4 wp =',
          `
      if(uv.y>3.5){
        transformed.x+=uv.x*.084*sin(uv.x*5.-uTime*10.+vSeed);
        transformed.z+=uv.x*.09*cos(uv.x*4.-uTime*7.+vSeed);
      }
      vec4 wp =`,
        )),
    o.set(t, c),
    c
  );
}
function Th(e, t, o, c) {
  if (e.budget < 0.5) return;
  const s = e.budget > 0.7 ? 7 : 4,
    a = new Wa(t, Lc(o, 'blossom'), s);
  ((a.name = 'Emei / cut petals'), (a.frustumCulled = !1), (a.renderOrder = 12));
  const i = new Wn(),
    n = new et();
  (a.setColorAt(0, n), a.position.set(c.x, c.y, c.z), (a.count = 0), e.scene.add(a));
  let r = 0;
  e.add({
    update(p) {
      if (((r += p), r > 0.68)) return !1;
      const f = r / 0.68,
        l = 1 - Math.exp(-4 * f);
      for (let d = 0; d < s; d++) {
        const h = d * 2.39996 + c.yaw + 0.64 * f,
          m = l * (0.38 + 0.134 * d);
        (i.position.set(m * Math.cos(h), 0.54 * l + 0.49 * Math.sin(h) * f - 1.16 * f * f, m * Math.sin(h)),
          i.rotation.set(h + 4 * f, 3 * f - d, h + f),
          i.scale.setScalar((0.169 + 0.047 * (d % 3)) * Math.min(1, f * 6)),
          i.updateMatrix(),
          a.setMatrixAt(d, i.matrix),
          a.setColorAt(d, n.setRGB(f * f, 0.18, 0)));
      }
      return ((a.count = s), (a.instanceMatrix.needsUpdate = a.instanceColor.needsUpdate = !0), !0);
    },
    dispose() {
      (a.removeFromParent(), a.dispose());
    },
  });
}
function Fl(e, t, o) {
  return {
    emit(c, s, a, i, n, r, p, f, l, d, h, m = 1, ...u) {
      e.emit(c, s, a, i, n, r, p, f * t, l * t, d, h, m * o, ...u);
    },
  };
}
const Gi = (e, t) => e.map((o) => o * t);
function Rh(e) {
  return (
    Lo(e, { ngami: zh, ngamiKiem: Fh }),
    {
      ...fh(e),
      forms: bh,
      material: Lc,
      blade: vh(e),
      cinema: wh(e),
      warmOrchard: (...t) => ih(e, ...t),
      orchard: (t) => rh(e, t),
      carp: (t) => ah(e, t),
      warmPond: (t) => oh(e, t),
      scatter: (...t) => Th(e, ...t),
      get time() {
        return e.time;
      },
      add: (t) => e.add(t),
      sparks: Fl(e.sparks, 0.68, 0.73),
      smoke: Fl(e.smoke, 1.07, 0.55),
      dust: (t, o) => e.dust(t, { ...o, a: o.a * 0.51 }),
      flash: (t, o, c, s, a) => e.flash(t, o, c * 0.41, s, a),
      burst: (t, o) => e.burst(t, { ...o, size: o.size * 0.68 }),
      glow: (t, o) => e.glow(t, { ...o, a: o.a * 0.44 }),
      ring: (t, o) => e.ring(t, { ...o, width: o.width * 0.62, color: Gi(o.color, 0.205) }),
      dome: (t, o) => e.dome(t, { ...o, color: Gi(o.color, 0.263) }),
      palm: (t, o, c) =>
        e.palm(t, o, {
          ...c,
          colors: Object.fromEntries(Object.entries(c.colors).map(([s, a]) => [s, Gi(a, 0.31)])),
        }),
    }
  );
}
const { smoothstep: Zi } = ie;
function Vh(e) {
  const { N: t, body: o, head: c } = e;
  ((o.name = 'Five Venoms / cobra'),
    (o.renderOrder = 7),
    c.traverse((n) => {
      n.renderOrder = 8;
    }));
  const s = new Float32Array(t);
  for (let n = 0; n < t; n++) {
    const r = n / (t - 1);
    s[n] = 2.79 * Zi(r, 0.002, 0.143) * (1 - Zi(r, 0.149, 0.428));
  }
  const a = new Float32Array(t);
  function i(n) {
    const r =
      (0.76 + 0.29 * e.jawOpen) *
      (0.97 + 0.054 * Math.sin(n * 21)) *
      (e.polish == null ? 1 : 0.89 + 0.33 * e.polish);
    for (let p = 0; p < t; p++) a[p] = 1 + s[p] * r * Zi(n - p * e.delta, 0, 0.064);
  }
  return { spread: i, width: a };
}
const xn = [0.262, 1.104, 0.129],
  Ys = [0.61, 1.72, 0.327],
  fo = `
  const float venomOpacity=.81;
  const vec3 lime=vec3(${xn.join(',')});
  const vec3 tip=vec3(${Ys.join(',')});
`,
  c1 = `
  ${me}
  varying vec3 vN,vL,vV,vUp,vOP;
  varying vec4 vTint;
  uniform float uTime;
  ${fo}
  const vec3 honey=vec3(.88,.498,.145);
  const float tau=6.2831853;
  float stroke(float d,float w){
    float px=max(.001,fwidth(d)*.71);
    return (1.-smoothstep(w,w+px,abs(d)))*min(1.,2.62*w/px);
  }
  vec2 scales(vec2 p){
    p.x+=.5*mod(floor(p.y),2.);
    vec2 q=fract(p)-.5;
    float d=length(q*vec2(1.,.72)+vec2(0.,.104));
    float lip=stroke(d-.41,.028)*smoothstep(-.36,.26,q.y);
    return vec2(.28+.53*smoothstep(-.44,.43,q.y)+.39*lip,.24*lip);
  }

  vec3 finish(vec3 albedo,float enamel,float polish,float fleck,float etch,vec3 N,vec3 V){
    float sun=dot(N,vL),up=dot(N,vUp);
    float rim=pow(1.-clamp(dot(N,V),0.,1.),2.81);
    float spec=clamp(dot(N,normalize(vL+V)),0.,1.);
    float cold=clamp(dot(N,normalize(vec3(.86,.45,-.24))),0.,1.);
    float gleam=.87*pow(spec,54.)+.25*pow(spec,11.)+.42*pow(cold,6.);
    vec3 sky=mix(vec3(.241,.182,.327),vec3(.574,.694,.612),smoothstep(-.42,.61,up));
    vec3 light=albedo*(.23+.74*smoothstep(-.37,.93,sun)+.19*up)*(.62+.57*fleck);
    light+=sky*(.19*rim+.036+.14*etch)+mix(sky,tip,.24)*polish*gleam*(.62+.56*fleck);
    light+=mix(lime,vec3(.351,.114,.457),.31+.29*sin(4.6*up+3.*fleck))*rim*(.22+.26*enamel);
    return light;
  }

  vec3 shell(vec2 tex,float heat,float ash){
    vec3 N=normalize(vN),V=normalize(vV);
    if(!gl_FrontFacing)N=-N;
    vec3 base=vTint.rgb;
    float mark=vTint.a;
    bool coil=mark<-.5&&mark>-1.5;
    vec2 q=coil?tex*vec2(3.,5.):vOP.xy+vOP.z*vec2(.633,.931);
    float fleck=vnoise(q*36.);
    float tide=fbm(q*3.45);
    float edge=stroke(tide-.508,.014);
    float etch=.0;
    float enamel=.74,polish=.68;
    vec3 fire=vec3(0.);
    if(coil){
      float a=tex.y*tau;
      float dorsal=sin(a);
      vec2 tile=scales(tex*vec2(19.,34.));
      float diamond=abs(fract(tex.x*2.68+.5)-.5)+.72*(1.-dorsal);
      base=mix(vec3(.408,.331,.139),vec3(.048,.211,.019),smoothstep(-.74,-.24,dorsal));
      base=mix(base,vec3(.044,.014,.071),1.-smoothstep(.251,.303,diamond));
      etch=tile.y+stroke(diamond-.298,.021);
      base*=tile.x+.14;
      fire=(lime*.81+honey*.147)*etch+tip*.15*smoothstep(.9,.99,dorsal);
      float u=tex.x*.361;
      float hood=smoothstep(.007,.088,u)*(1.-smoothstep(.248,.403,u));
      float wide=abs(cos(a));
      vec2 spot=vec2((wide-.612)*1.33,(u-.159)*4.15);
      float ocellus=length(spot);
      float ring=stroke(ocellus-.256,.023);
      float trim=stroke(wide-.929,.028);
      float plate=fract(u*30.+.42*wide*wide);
      vec3 throat=mix(vec3(.093,.128,.024),vec3(.486,.369,.158),
        (1.-smoothstep(.275,.54,wide))*(.45+.55*plate));
      vec3 mantle=mix(vec3(.018,.004,.037),vec3(.045,.163,.028),tile.x);
      mantle=mix(mantle,vec3(.019,.008,.027),1.-smoothstep(.131,.282,ocellus));
      mantle+=honey*(.62*ring+.81*trim);
      base=mix(base,mix(throat,mantle,smoothstep(-.34,.04,dorsal)),hood);
      fire=mix(fire,lime*(.47*ring+.58*trim+.041*tile.x)+honey*.52*stroke(ocellus-.201,.016),hood);
    }else if(mark>1.7){
      vec2 p=vec2(abs(vOP.x),vOP.z+1.94);
      float wing=p.x+.58*abs(p.y+.25)+.06*sin(5.4*p.y);
      float dart=abs(p.y+.38)+.67*abs(p.x-.44);
      float tooth=abs(fract((p.y-.71*p.x)*1.43+.25)-.5);
      float veins=stroke(tooth-.14,.028)*smoothstep(.23,.69,p.x);
      float eye=stroke(dart-.62,.061)+stroke(wing-.94,.023);
      etch=(veins+eye)*smoothstep(.12,.97,vOP.y);
      base=mix(vec3(.051,.016,.081),vec3(.049,.126,.017),.21+.64*tide);
      base*=.37+.91*smoothstep(.12,.73,tooth+.32*tide);
      fire=(.87*lime+.045*honey)*etch*(.73+.42*heat);
    }else if(mark< -1.5&&mark> -2.5){
      float ang=atan(vOP.z,vOP.x),y=vOP.y;
      float mask=smoothstep(.741,.797,y)*(1.-smoothstep(1.049,1.12,y));
      float key=abs(fract(ang*16./tau+.5)-.5)+abs(y-.934)*2.87;
      float line=stroke(key-.397,.033)+.52*stroke(key-.234,.026);
      float flutes=pow(abs(sin(ang*18.)),5.);
      base=mix(vec3(.263,.119,.037),vec3(.042,.148,.116),smoothstep(.53,.78,tide));
      base*=.84+.26*flutes;
      base=mix(base,vec3(.057,.092,.072),mask*.83);
      base+=honey*(line*.61+stroke(key,.067)*.91)*mask;
      float seam=exp(-abs(y-1.48)*12.);
      fire=lime*((.22+.71*edge)*mask*stroke(key-.109,.037)+.51*seam);
      polish=.54;enamel=.23;
    }else if(mark< -2.5&&mark> -3.5){
      float y=tex.y;
      float tendon=pow(abs(sin(tex.x*tau*4.)),5.);
      float band=stroke(y-.82,.014)+stroke(y-.19,.013);
      etch=.32*tendon+.36*edge;
      base*=.42+.36*tendon+.58*tide;
      base+=band*honey*.53;
      fire=lime*(.061*tendon+.58*band);
    }else if(mark< -3.5){
      vec2 tile=scales(tex*vec2(24.,14.));
      base*=.42+tile.x;etch=tile.y*.83;
      fire=lime*(.073+.43*tile.y);
    }else{
      float hot=clamp(mark,0.,1.1);
      if(base.g>1.||base.r>1.)base=vec3(.11,.399,.03);
      float gold=step(base.g*1.28,base.r);
      fire=mix(lime,vec3(1.13,.673,.14),gold)*hot*(.39+1.13*hot*hot);
      polish=mix(.63,.94,hot);
      base*=.71+.42*tide;
    }
    vec3 col=finish(base,enamel,polish,fleck,etch,N,V);
    col+=fire*(.75+.26*fleck)*heat;
    col+=(.022+.11*etch)*edge*tip+tip*ash*.93;
    return col;
  }
`,
  Ji = `
  ${c1}
  uniform float uDissolve,uSeed,uClipY;
  varying vec2 vUv;
  varying float vWy;
  void main(){
    if(vWy<uClipY)discard;
    float ash=0.;
    if(uDissolve>.0){
      float grain=fbm(vOP.xy*2.8+vOP.z*1.9+uSeed);
      float k=grain+.13*vnoise(vOP.xz*31.)-uDissolve*1.29;
      if(k<0.)discard;
      ash=1.-smoothstep(0.,.17,k);
    }
    float alpha=1.;
    #ifdef VENOM_COBRA
      float rim=1.-clamp(dot(normalize(vN),normalize(vV)),0.,1.);
      float grain=vnoise(vUv*vec2(27.,11.));
      alpha=.33+.138*grain+.394*rim*rim+.31*max(0.,vTint.a)+.21*ash;
    #endif
    gl_FragColor=vec4(shell(vUv,1.,ash),min(alpha,1.));
  }
`,
  Ch = `
  ${c1}
  varying vec3 vInst;
  varying vec2 vUv;
  void main(){
    if(vInst.z<.01)discard;
    vec2 p=vOP.zy+vOP.x*vec2(.43,.71);
    float smoke=fbm(2.67*p-vec2(.08,.82)*uTime);
    float remain=smoke+.16*vnoise(18.*p)+.067-1.28*vInst.x;
    if(remain<.0)discard;
    float ash=1.-smoothstep(.0,.157,remain);
    float rim=pow(1.-abs(clamp(dot(normalize(vN),normalize(vV)),-1.,1.)),2.25);
    float heat=max(0.,vInst.y-1.);
    float veins=stroke(smoke-.519,.009);
    float ghost=heat>.0?.22+.78*smoothstep(.021,.35,heat):1.;
    vec3 flesh=shell(vUv,1.+heat*.41,.52*ash);
    vec3 border=mix(vec3(.17,.032,.222),lime,.15+.38*rim+.47*smoothstep(.21,.82,smoke));
    vec3 col=flesh*.85+border*(.87*rim+.052+.21*veins+heat*(.131+.66*rim));
    float veil=.42+.31*smoke+.28*rim+.24*max(0.,min(1.,vTint.a))+.17*ash;
    gl_FragColor=vec4(col,venomOpacity*ghost*clamp((veil+.077)*vInst.z,0.,.959));
  }
`,
  Ih = `
  ${c1}
  varying vec3 vInst;
  void main(){
    vec3 N=normalize(vN),V=normalize(vV);
    vec2 q=vOP.xy+vOP.z*vec2(.91,.72);
    float grain=vnoise(q*42.);
    float metal=1.-smoothstep(.076,.133,max(vTint.r,max(vTint.g,vTint.b))-min(vTint.r,min(vTint.g,vTint.b)));
    vec3 pigment=vTint.rgb*mix(.74,1.02,metal);
    float poison=vTint.a*vInst.g+vInst.r;
    float rim=pow(1.-clamp(dot(N,V),0.,1.),2.);
    vec3 col=finish(pigment*vInst.b,.85,.956,grain,.12,N,V);
    col+=tip*.19*rim+lime*min(1.34,poison)*(.56+.63*rim+.21*grain);
    col+=vec3(.54,.48,.37)*metal*pow(max(0.,dot(N,normalize(V+vL))),18.);
    gl_FragColor=vec4(col,1.);
  }
`,
  Uh = `
  ${fo}
  varying vec3 vN,vV,vL;
  #ifdef BLADE_LIQUID
    varying vec3 vInst,vOP;
  #endif
  void main(){
    vec3 N=normalize(vN),V=normalize(vV);
    float n=clamp(dot(N,V),0.,1.);
    float rim=pow(1.-n,2.35);
    float edge=exp(-abs(n-.386)*13.);
    float catchLight=pow(max(0.,dot(N,normalize(vL+V))),44.);
    float glow=.0;
    #ifdef BLADE_LIQUID
      if(vInst.g<.5){
        float meniscus=exp(-abs(length(vOP.xz)-.871)*14.);
        gl_FragColor=vec4(lime*.49+tip*.198*meniscus,vInst.b*(.092+.187*meniscus));
        return;
      }
      glow=smoothstep(.02,.79,vInst.r);
    #endif
    float alpha=.146+.294*rim+.137*edge+.38*catchLight+.213*glow;
    vec3 col=lime*(.47+.36*rim+.29*edge+.49*glow)+tip*.41*edge;
    col+=vec3(.88,1.07,.724)*catchLight;
    gl_FragColor=vec4(col,min(.79,alpha));
  }
`,
  f1 = `
  ${me}
  varying vec2 vUv;
  
  ${fo}
  const vec3 amber=vec3(1.42,.72,.186),lilac=vec3(.29,.092,.401);
  const float tau=6.2831853;
  float thread(float x,float w){
    float pixel=max(.0007,fwidth(x)*.58);
    return (1.-smoothstep(w,w+pixel,abs(x)))*min(1.,w*2.9/pixel);
  }
`,
  _h = `
  ${f1}
  uniform float uTime,uGrow,uAlpha;
  uniform vec2 uSize,uA,uB;
  uniform float uR,uMode,uSeed;
  varying vec3 vW;
  void main(){
    vec2 w=(vUv-.5)*uSize;
    vec2 path=uB-uA;
    float along=clamp(dot(w-uA,path)/max(.0001,dot(path,path)),0.,1.);
    vec2 p=(w-uA-path*along)/uR;
    float r=length(p),a=atan(p.y,p.x);
    if(r>uGrow+.1||uAlpha<.002)discard;
    float time=uTime*.76+uSeed;
    float tide=fbm(vW.xz*.76+vec2(-time*.4,time*.33));
    float grit=vnoise(vW.xz*10.);
    float edge=r-uGrow*(.986+.068*(tide-.48));
    float stroke=thread(edge,.0058)+.43*thread(edge+.029,.003);
    float arc=pow(abs(cos(a*2.5+along*3.3+time*.6)),5.);
    float haze=exp(-abs(edge)*23.);
    float glint=.48+.41*grit+.61*arc;
    vec3 col=(mix(lime,tip,.42*arc)*stroke+.29*lime*haze)*glint;
    float alpha=(stroke*.69+haze*.24)*glint;
    if(uMode>.5){
      if(dot(path,path)<.001){
        // The cauldron sits inside a narrow chased bronze bangle.
        float ticks=thread(edge+.058,.017)*smoothstep(.86,.964,cos(50.*a+time*.7));
        float twist=thread(edge+.083+.02*sin(a*15.+time),.0033);
        float braid=ticks+twist+.43*thread(edge+.051,.0028);
        col+=mix(amber,tip,.19)*braid*(.28+arc*.65);
        alpha+=braid*.52;
      }
    }else{
      float filled=1.-smoothstep(-.14,.044,edge);
      float turn=time*.63+tide*.54-r*1.65;
      vec2 uv=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p;
      float stream=fbm(uv*vec2(3.57,2.71)+tide*.51+along*2.31);
      float ink=fbm(vW.xz*1.42+stream*2.3+time*.28);
      float oil=thread(ink-.532,.012)*.48+thread(stream-.594,.006);
      float foam=pow(max(.0,1.-abs(stream-.54)*3.1),3.)*smoothstep(.37,.84,ink);
      float depth=smoothstep(.24,.73,tide*.43+stream*.74);
      float ripple=thread(fract(r*2.67+ink*.38-time*.81)-.5,.012)*pow(grit,3.);
      vec3 fluid=mix(vec3(.051,.012,.092),vec3(.049,.177,.023),depth);
      fluid+=mix(lilac,lime,.34+.66*depth)*(.11*stream+.41*oil+.5*foam)*(.34+.79*grit);
      fluid+=tip*(.44*ripple+.39*oil*foam);
      col+=fluid*filled;
      alpha+=(.37+.29*ink+.17*oil)*filled;
    }
    gl_FragColor=venomOpacity*vec4(col*uAlpha,min(.91,alpha)*uAlpha);
  }
`,
  Nh = `
  ${f1}
  uniform float uSide,uFlash,uProg,uTime,uGrow,uAlpha;
  void main(){
    vec2 p=(vUv-.5)*2.16;
    float r=length(p);
    if(r>1.065)discard;
    float a=atan(p.y,p.x)-uSide;
    float time=uTime*.69;
    float grit=vnoise(p*95.);
    float breath=fbm(p*5.2+vec2(.31*time,-time*.28));
    float age=smoothstep(.0,.15,uGrow)*step(fract(a/tau),uGrow+.004);
    float seams=thread(r-1.,.0054)+.45*thread(r-.977,.0028);
    seams+=thread(r-.795,.0036)+.48*thread(r-.765,.0029);
    float band=thread(r-.893+.047*sin(25.*a),.004)+thread(r-.893-.047*sin(25.*a),.004);
    float pins=thread(r-.892,.012)*smoothstep(.92,.992,cos(a*50.));
    float lobe=.53+.206*cos(5.*a);
    float petals=thread(r-lobe,.005)+.49*thread(r-lobe+.038,.003);
    float etch=thread(r-.228-.09*cos(5.*a+time),.006);
    float metal=(seams+.61*band+pins)*age+(.58*petals+.51*etch)*uGrow;
    float loop=0.,pin=0.,glow=0.,lit=0.,flash=0.;
    for(int k=0;k<5;k++){
      float phase=a+float(k)*1.2566371;
      vec2 q=r*vec2(cos(phase),sin(phase));
      float id=mod(float(k)*3.,5.);
      float activeK=clamp(uProg-id,0.,1.);
      float hit=activeK*(1.-step(id+2.,uProg))*uFlash;
      float knot=length(q-vec2(.89,0.));
      pin+=thread(knot-.078,.006)+.63*thread(knot-.061,.003);
      float gem=abs(q.x-.89)+1.38*abs(q.y);
      lit+=activeK*(1.-smoothstep(.023,.056,gem));
      glow+=(.19+.34*activeK+1.6*hit)*exp(-knot*14.);
      float curl=length((q-vec2(.455,0.))*vec2(1.,1.86));
      loop+=thread(curl-.35,.004)*(.28+.63*activeK);
      flash+=hit*exp(-abs(curl-.359)*28.);
    }
    metal+=(pin+loop)*uGrow;
    float stain=(1.-smoothstep(.54,1.,r))*(.29+.83*breath);
    float wind=pow(abs(cos(a*2.5-time+.61*r)),8.);
    vec3 col=mix(vec3(.063,.014,.084),.093*lime,breath)*stain;
    col+=mix(lime,tip,.12+.42*wind)*metal*(.32+.36*grit+.3*uFlash);
    col+=mix(tip,amber,.19)*lit+lime*(glow*.96+flash*.71);
    col+=mix(lime,lilac,.27*breath)*(.134*wind+.29*uFlash)*stain;
    float alpha=metal*.56+.21*glow+.53*lit+.28*stain+.29*flash;
    gl_FragColor=venomOpacity*vec4(col*uAlpha,min(.94,alpha)*uAlpha);
  }
`,
  Oh = `
  ${f1}
  uniform float uHead,uTail,uAlpha,uSeed,uStrip;
  void main(){
    float x=vUv.x;
    float k=1.-(uHead-x)/uTail;
    if(k<=.0||k>1.)discard;
    float v=uStrip>.5?1.-abs(vUv.y-.5)*2.:vUv.y;
    float flow=fbm(vec2(x*3.86+uSeed,v*4.68));
    float cut=v+(flow-.49)*.32*(1.03-.69*k);
    float fibre=vnoise(vec2(x*3.74,cut*51.+uSeed));
    float lip=thread(cut-.889,.018)+.54*thread(cut-.746,.007);
    float smoke=smoothstep(.03,.66,cut)*(1.-smoothstep(.71,.985,cut));
    float veil=(.143+.72*fibre*fibre)*smoke;
    float t=uAlpha*pow(k,.62)*smoothstep(.0,.079,1.-k);
    vec3 col=mix(lilac,lime,.46+.51*flow)*veil+mix(lime,tip,k*.8)*lip*1.45;
    gl_FragColor=venomOpacity*vec4(col*t,(lip*.84+.62*veil)*t);
  }
`,
  St = [0.018, 0.017, 0.039],
  ut = [0.114, 0.029, 0.121],
  Wh = [0.576, 0.563, 0.444],
  _t = [0.066, 0.082, 0.119],
  At = [0.047, 0.198, 0.021],
  Ce = [0.649, 0.334, 0.106],
  fn = [0.194, 0.104, 0.042, -2],
  Gt = [0.031, 0.071, 0.033, -3],
  Tc = [0.044, 0.219, 0.019, -4],
  Ht = [0.631, 0.452, 0.23, 0.09],
  Ba = [0.996, 0.412, 0.037, 0.91],
  $t = [0.081, 0.362, 0.025, 0.99],
  ct = [-1, 1],
  Ra = 2 * Math.PI;
function dt(e, t = !1) {
  const o = [],
    c = e === 'low',
    s = e === 'high',
    a = c ? 6 : s ? 12 : 9;
  function i(h, m, u = 0) {
    const v = h.attributes.position.count,
      g = new Float32Array(v * 4);
    for (let y = 0; y < v; y++) g.set(m, y * 4);
    return (
      h.setAttribute('aTint', new vt(g, 4)),
      t && h.setAttribute('aWing', new vt(new Float32Array(v).fill(u), 1)),
      o.push(h),
      h
    );
  }
  function n(h, m, u, v = [0, 0, 0], g = a, y = 0) {
    const b = new Ln(1, g, Math.max(4, Math.round(g * 0.71)));
    (b.scale(...(typeof u == 'number' ? [u, u, u] : u)),
      b.rotateX(v[0]),
      b.rotateY(v[1]),
      b.rotateZ(v[2]),
      i(b.translate(...m), h, y));
  }
  function r(h, m, u, v, g = 0, y = 1, b = 1, w = 0) {
    const k = new yr(u, v, c ? 4 : 6, a * 2);
    i(
      k
        .scale(y, b, 1)
        .rotateX(g)
        .rotateY(w)
        .translate(...m),
      h,
    );
  }
  function p(h, m, u = a) {
    const v = [],
      g = [],
      y = [];
    for (let x = 0; x < m.length; x++) {
      const [M, P, S, $ = 0] = m[x];
      for (let A = 0; A <= u; A++) {
        const F = (Ra * A) / u,
          j = v.length / 3;
        if ((v.push(P * Math.cos(F), $ + S * Math.sin(F), M), g.push(A / u, x / (m.length - 1)), x && A)) {
          const q = j - u - 2;
          y.push(q, q + 1, j, j, j - 1, q);
        }
      }
    }
    const b = new ye();
    (b.setAttribute('position', new re(v, 3)),
      b.setAttribute('uv', new re(g, 2)),
      b.setIndex(y),
      b.computeVertexNormals());
    const w = b.attributes.normal,
      k = new B(),
      z = new B();
    for (let x = 0; x < m.length; x++) {
      const M = x * (u + 1);
      k.fromBufferAttribute(w, M)
        .add(z.fromBufferAttribute(w, M + u))
        .normalize();
      for (const P of [M, M + u]) w.setXYZ(P, k.x, k.y, k.z);
    }
    return i(b, h);
  }
  function f(h, m, u = c ? 4 : 6, v = 0) {
    const g = new On(m.map(([x, M, P]) => new B(x, M, P))),
      y = (m.length - 1) * (c ? 1 : 2),
      b = new Af(g, y, 1, u, !1),
      { position: w, normal: k } = b.attributes,
      z = new B();
    for (let x = 0; x <= y; x++) {
      const M = x / y,
        P = M * (m.length - 1),
        S = Math.min(m.length - 2, Math.floor(P)),
        $ = ie.lerp(m[S][3], m[S + 1][3], P - S);
      g.getPointAt(M, z);
      for (let A = 0; A <= u; A++) {
        const F = x * (u + 1) + A;
        w.setXYZ(F, z.x + $ * k.getX(F), z.y + $ * k.getY(F), z.z + $ * k.getZ(F));
      }
    }
    return i(b, h, v);
  }
  function l(h, m, u = a * 2) {
    return i(
      new Is(
        m.map((v) => new qn(...v)),
        u,
      ),
      h,
    );
  }
  function d(h) {
    const m = e1(o);
    for (const u of o) u.dispose();
    return ((o.length = 0), (m.name = 'Five Venoms / ' + h), m);
  }
  return { add: i, n: a, high: s, low: c, carve: p, oval: n, ring: r, curve: f, turn: l, finish: d };
}
function Hh(e) {
  const { curve: t, oval: o, low: c, n: s, finish: a } = dt(e);
  (t(
    ut,
    [
      [0, 0, 0, 0.04],
      [0.381, 0, 0.328, 0.14],
      [0.924, 0, 0.632, 0.174],
      [1.071, 0, 0.863, 0.11],
    ],
    s,
  ),
    o(Gt, [1.107, 0, 1.178], [0.367, 0.336, 0.648], [0, 0.343, 0], s + 2),
    t(
      St,
      [
        [1.314, 0, 1.091, 0.153],
        [1.448, 0, 1.558, 0.227],
        [1.306, 0, 2.071, 0.149],
        [0.984, 0, 2.409, 0.087],
        [0.264, 0, 2.682, 0.004],
      ],
      s,
    ),
    t(
      Ht,
      [
        [1.362, 0, 1.771, 0.169],
        [1.309, 0, 2.075, 0.147],
        [0.986, 0, 2.407, 0.092],
        [0.264, 0, 2.682, 0.003],
      ],
      s,
    ),
    t(
      At,
      [
        [1.046, 0, 1.355, 0.221],
        [0.877, 0, 1.786, 0.132],
        [0.608, 0, 2.022, 0.019],
      ],
      s,
    ));
  for (const i of ct)
    (t(Ce, [
      [0.29, 0.078 * i, 0.291, 0.012],
      [0.77, 0.13 * i, 0.592, 0.04],
      [1.186, 0.327 * i, 1.172, 0.058],
      [1.381, 0.198 * i, 1.563, 0.011],
    ]),
      o($t, [1.048, i * 0.327, 1.17], [0.076, 0.044, 0.135], [0, 0.34, 0], 7));
  if (!c)
    for (let i = 0; i < 4; i++) {
      const n = 1.53 + i * 0.143;
      t(
        Ht,
        [
          [1.385 - i * 0.033, 0, n, 0.075],
          [1.168 - i * 0.033, 0, n + 0.013, 0.012],
        ],
        4,
      );
    }
  return a('scorpion grasp');
}
function Dh(e) {
  const { carve: t, ring: o, oval: c, curve: s, n: a, finish: i } = dt(e);
  t(ut, [
    [-0.49, 0.036, 0.036],
    [-0.29, 0.173, 0.172],
    [-0.002, 0.241, 0.223],
    [0.19, 0.193, 0.159],
    [0.341, 0.142, 0.106],
  ]);
  for (const [n, r] of [
    [0.151, -0.315],
    [0.212, 0.065],
  ])
    o(Ce, [0, 0, r], n, 0.031);
  for (const n of ct)
    (c($t, [n * 0.194, 0.009, -0.078], [0.071, 0.126, 0.166]),
      s(Ce, [
        [n * 0.133, 0.004, -0.368, 0.031],
        [n * 0.241, 0.143, -0.077, 0.031],
        [n * 0.164, 0.089, 0.236, 0.011],
      ]),
      s(_t, [
        [n * 0.144, 0, 0.112, 0.074],
        [n * 0.28, 0, -0.122, 0.054],
        [n * 0.311, 0, -0.392, 0.002],
      ]));
  return (
    s(
      Ht,
      [
        [0, 0.008, 0.217, 0.154],
        [0, 0.044, 0.501, 0.126],
        [0, 0.186, 0.687, 0.105],
        [0, 0.441, 0.696, 0.081],
        [0, 0.586, 0.487, 0.049],
        [0, 0.521, 0.076, 0.001],
      ],
      a,
    ),
    s(At, [
      [0, 0.13, 0.382, 0.061],
      [0, 0.239, 0.604, 0.046],
      [0, 0.452, 0.619, 0.039],
      [0, 0.54, 0.372, 0.006],
    ]),
    c($t, [0, 0.496, 0.08], 0.056),
    i('scorpion hook')
  );
}
function Eh(e) {
  const { carve: t, oval: o, ring: c, curve: s, low: a, finish: i } = dt(e);
  (t(_t, [
    [-0.448, 0.002, 0.002],
    [-0.251, 0.046, 0.039],
    [0.018, 0.038, 0.039],
    [0.096, 0.081, 0.071],
    [0.261, 0.028, 0.031],
  ]),
    t(
      [0.054, 0.19, 0.013, 0.51],
      [
        [0.125, 0.016, 0.016],
        [0.187, 0.077, 0.054],
        [0.311, 0.048, 0.032],
        [0.574, 0.001, 0.001],
      ],
    ),
    s(
      $t,
      [
        [0, 0.049, 0.186, 0.009],
        [0, 0.035, 0.311, 0.014],
        [0, 0.001, 0.57, 0.002],
      ],
      4,
    ),
    c(Ce, [0, 0, 0.106], 0.072, 0.013));
  for (const n of ct)
    (o(ut, [n * 0.076, 0, -0.19], [0.068, 0.034, 0.247], [0, -0.36 * n, 0]),
      s(
        Ce,
        [
          [0.012 * n, 0, 0.037, 0.021],
          [n * 0.134, 0.005, -0.196, 0.02],
          [n * 0.216, 0.02, -0.468, 0.003],
        ],
        4,
      ),
      o($t, [n * 0.097, 0.031, -0.231], [0.036, 0.014, 0.054], [0, -0.36 * n, 0], 7),
      a ||
        s(
          At,
          [
            [0, 0, -0.081, 0.03],
            [0.052 * n, 0.043, -0.34, 0.024],
            [0.097 * n, 0.036, -0.594, 0.001],
          ],
          4,
        ));
  return i('swallowtail darts');
}
const Bh = { hook: Dh, pincer: Hh, dart: Eh };
function Qh(e) {
  const { curve: t, ring: o, turn: c, oval: s, n: a, low: i, finish: n } = dt(e);
  (c(
    fn,
    [
      [0.01, 0.33],
      [0.343, 0.33],
      [0.628, 0.417],
      [0.841, 0.573],
      [0.917, 0.731],
      [0.972, 0.819],
      [0.994, 0.914],
      [0.965, 1.06],
      [0.856, 1.167],
      [0.731, 1.25],
      [0.646, 1.307],
      [0.627, 1.394],
      [0.796, 1.44],
      [0.805, 1.514],
      [0.666, 1.523],
      [0.61, 1.4],
      [0.58, 1.23],
    ],
    3 * a,
  ),
    c($t, [
      [0.001, 1.32],
      [0.617, 1.32],
    ]));
  for (const [p, f, l] of [
    [0.411, 0.551, 0.052],
    [0.694, 0.904, 0.053],
    [0.764, 0.954, 0.024],
    [1.123, 0.934, 0.031],
    [1.193, 0.851, 0.034],
    [1.399, 0.685, 0.032],
    [1.491, 0.806, 0.024],
  ])
    o(Ce, [0, p, 0], f, l, Math.PI / 2);
  for (let p = 0; p < 18; p++) {
    const f = Math.sin((p * Ra) / 18),
      l = Math.cos((p * Ra) / 18);
    (p % 6 === 0 &&
      (t(
        fn,
        [
          [f * 0.862, 0.025, l * 0.862, 0.132],
          [f * 0.715, 0.109, l * 0.715, 0.136],
          [f * 0.643, 0.325, l * 0.643, 0.122],
          [f * 0.673, 0.513, l * 0.673, 0.19],
        ],
        a,
      ),
      s(Ce, [f * 0.83, 0.053, l * 0.83], [0.174, 0.058, 0.17])),
      i ||
        (s(Ce, [f * 0.781, 1.256, l * 0.781], 0.056, void 0, 7),
        s(At, [f * 0.797, 0.538, l * 0.797], 0.074, void 0, 6)));
  }
  for (const p of ct) {
    const f = [
      [0.73 * p, 1.178, 0, 0.129],
      [1.061 * p, 1.36, 0, 0.1],
      [1.183 * p, 1.772, 0, 0.077],
      [0.956 * p, 1.941, 0, 0.071],
      [0.793 * p, 1.699, 0, 0.05],
      [0.965 * p, 1.664, 0, 0.022],
    ];
    (t(Ce, f, 8), o(fn, [1.039 * p, 1.121, 0], 0.261, 0.035, 0, 0.66, 1, 0.581 * p));
    for (const l of ct)
      (t(Ce, [
        [0.044 * p, 0.933, 1.003 * l, 0.036],
        [0.193 * p, 1.086, 0.991 * l, 0.078],
        [0.454 * p, 1.096, 0.89 * l, 0.069],
        [0.644 * p, 1.157, 0.716 * l, 0.015],
      ]),
        s(St, [0.275 * p, 0.961, 0.958 * l], [0.186, 0.106, 0.078], [0, 0.274 * p * l, 0.252 * p]),
        s($t, [0.275 * p, 0.968, 1.002 * l], [0.108, 0.042, 0.054], [0, 0.274 * p * l, 0.29 * p]),
        t(Ce, [
          [0.379 * p, 0.938, 0.921 * l, 0.035],
          [0.29 * p, 0.834, 0.956 * l, 0.044],
          [0.146 * p, 0.846, 1.023 * l, 0.063],
          [0.07 * p, 0.701, 0.954 * l, 0.019],
        ]),
        t(fn, [
          [0.046 * p, 1.189, 0.773 * l, 0.083],
          [0.08 * p, 0.966, 0.998 * l, 0.066],
          [0.017 * p, 0.82, 1.079 * l, 0.051],
        ]));
  }
  const r = n('three-legged censer');
  c(
    fn,
    [
      [0.734, 0],
      [0.771, 0.066],
      [0.701, 0.126],
      [0.656, 0.186],
      [0.471, 0.294],
      [0.4, 0.336],
      [0.236, 0.36],
      [0.075, 0.39],
    ],
    a * 3,
  );
  for (const [p, f, l] of [
    [0.066, 0.779, 0.034],
    [0.164, 0.7, 0.017],
    [0.331, 0.387, 0.033],
    [0.393, 0.133, 0.038],
  ])
    o(Ce, [0, p, 0], f, l, Math.PI / 2);
  for (let p = 0; p < 12; p++) {
    const f = Math.sin((p * Ra) / 12),
      l = Math.cos((p * Ra) / 12);
    t(p % 2 ? Ce : At, [
      [f * 0.72, 0.131, l * 0.72, 0.021],
      [f * 0.49, 0.293, l * 0.49, 0.037],
      [f * 0.157, 0.374, l * 0.157, 0.004],
    ]);
  }
  return (
    o(Ce, [0, 0.525, 0], 0.183, 0.028),
    s($t, [0, 0.523, 0], [0.096, 0.161, 0.096]),
    { body: r, lid: n('censer lid') }
  );
}
function Yh(e) {
  const { curve: t, oval: o, carve: c, finish: s, low: a } = dt(e, !0);
  c(St, [
    [-1.36, 0.02, 0.022, -0.27],
    [-0.85, 0.254, 0.251, -0.09],
    [-0.6, 0.264, 0.26, -0.05],
    [-0.3, 0.087, 0.082],
    [-0.13, 0.187, 0.175],
    [0.13, 0.227, 0.219],
    [0.315, 0.13, 0.111],
    [0.489, 0.17, 0.17],
    [0.593, 0.04, 0.051],
  ]);
  for (let i = 0; i < 2; i++)
    o(
      i ? $t : Ce,
      [0, -0.08 - i * 0.06, -0.68 - i * 0.22],
      [0.259 - i * 0.047, 0.258 - i * 0.047, 0.067],
      [0.2, 0, 0],
      7,
    );
  for (const i of ct)
    if (
      (o(Ba, [i * 0.119, 0.049, 0.457], [0.081, 0.117, 0.122], void 0, 6),
      o(
        [0.122, 0.178, 0.096, 0.094],
        [i * 0.753, 0.145, 0.032],
        [0.765, 0.024, 0.21],
        [0.16, i * 0.18, 0],
        8,
        i,
      ),
      !a)
    ) {
      (o(ut, [i * 0.545, 0.127, -0.238], [0.483, 0.016, 0.151], [0, i * 0.561, 0], 7, i),
        t(
          Ce,
          [
            [i * 0.134, 0.127, 0.147, 0.027],
            [i * 0.852, 0.172, 0.167, 0.014],
            [i * 1.43, 0.127, -0.094, 0.003],
          ],
          3,
          i,
        ));
      for (let n = 0; n < 2; n++)
        t(
          St,
          [
            [i * 0.07, 0, 0.126 - n * 0.23, 0.038],
            [i * 0.321, -0.16, 0.075 - n * 0.32, 0.023],
            [i * 0.353, -0.378, -0.24 - n * 0.362, 0.002],
          ],
          4,
        );
    }
  return s('golden hornet');
}
function Xh(e) {
  const { curve: t, carve: o, finish: c } = dt(e);
  o(ut, [
    [-0.632, 0.223, 0.201],
    [-0.48, 0.447, 0.31],
    [-0.31, 0.53, 0.426],
    [-0.13, 0.531, 0.471],
    [0.18, 0.419, 0.331],
    [0.372, 0.365, 0.312],
    [0.516, 0.286, 0.253],
    [0.619, 0.239, 0.2],
  ]);
  for (const s of ct)
    (t(_t, [
      [s * 0.057, 0.337, -0.471, 0.07],
      [s * 0.304, 0.321, -0.29, 0.117],
      [s * 0.317, 0.271, 0.079, 0.098],
      [s * 0.207, 0.212, 0.544, 0.025],
    ]),
      t(Ce, [
        [0, 0.457, -0.248, 0.036],
        [s * 0.418, 0.263, -0.281, 0.051],
        [s * 0.512, -0.076, -0.41, 0.015],
      ]),
      t(Gt, [
        [s * 0.37, 0.133, -0.245, 0.15],
        [s * 0.591, 0.178, -0.491, 0.091],
        [s * 0.666, 0.27, -0.809, 0.001],
      ]));
  return (
    t(Ht, [
      [0, 0.38, -0.17, 0.121],
      [0, 0.534, -0.44, 0.092],
      [0, 0.652, -0.89, 0.002],
    ]),
    c('scorpion tail')
  );
}
function Kh(e) {
  const { carve: t, curve: o, oval: c, finish: s } = dt(e);
  t(_t, [
    [-0.67, 0.23, 0.19],
    [-0.32, 0.84, 0.44],
    [0.18, 1.07, 0.65],
    [0.93, 1.21, 0.665],
    [1.58, 1.087, 0.521],
    [2.26, 0.831, 0.38],
    [2.571, 0.493, 0.174],
    [2.62, 0.03, 0.02],
  ]);
  for (const a of ct) {
    for (let i = 0; i < 4; i++) {
      const n = 0.01 + i * 0.475,
        r = i * 0.52 - 0.83;
      (o(ut, [
        [a * 0.69, 0, n, 0.246],
        [a * 1.71, 0.684, n + r, 0.165],
        [a * 2.41, -0.177, n + r * 1.32, 0.096],
        [a * 2.69, -0.76, n + r * 1.77, 0.024],
      ]),
        o(Ce, [
          [0, 0.623, n, 0.038],
          [a * 0.531, 0.577, n - 0.16, 0.074],
          [a * 1.048, 0.21, n - 0.146, 0.033],
        ]));
    }
    (c(Ba, [a * 0.38, 0.324, 2.21], 0.147),
      o(Ht, [
        [a * 0.37, 0.06, 2.31, 0.139],
        [a * 0.56, -0.258, 2.672, 0.107],
        [a * 0.14, -0.431, 2.96, 0.002],
      ]));
  }
  return s('emperor scorpion');
}
function Gh(e) {
  const { carve: t, curve: o, n: c, finish: s } = dt(e);
  t(
    ut,
    [
      [-0.25, 0.14, 0.128],
      [-0.03, 0.376, 0.34],
      [0.25, 0.52, 0.487],
      [0.54, 0.56, 0.549],
      [0.91, 0.482, 0.391],
      [1.05, 0.307, 0.255, -0.087],
      [1.219, 0.109, 0.103, -0.189],
    ],
    c + 3,
  );
  for (const a of ct)
    (o(Ce, [
      [a * 0.19, 0.402, 0.112, 0.043],
      [a * 0.371, 0.441, 0.547, 0.076],
      [a * 0.29, 0.189, 1.063, 0.008],
    ]),
      o(At, [
        [a * 0.421, 0.036, 0.07, 0.063],
        [a * 0.576, 0.096, 0.638, 0.083],
        [a * 0.329, 0.004, 1.064, 0.021],
      ]));
  return (
    o(
      Ht,
      [
        [0, -0.078, 0.959, 0.239],
        [0, -0.218, 1.433, 0.172],
        [0, -0.617, 1.873, 0.102],
        [0, -1.234, 2.02, 0.003],
      ],
      c,
    ),
    s('scorpion barb')
  );
}
function Zh(e) {
  const { carve: t, curve: o, finish: c } = dt(e);
  t(ut, [
    [-0.04, 0.16, 0.17],
    [0.15, 0.331, 0.25],
    [1.18, 0.235, 0.287],
    [1.576, 0.37, 0.362],
    [1.954, 0.315, 0.313],
    [2.36, 0.75, 0.493],
    [2.7, 0.78, 0.448],
    [3.151, 0.436, 0.311],
    [3.21, 0.117, 0.07],
  ]);
  for (const s of ct) {
    (o(Ce, [
      [s * 0.106, 0.358, 2.201, 0.11],
      [s * 0.373, 0.424, 2.535, 0.069],
      [s * 0.388, 0.358, 2.96, 0.029],
    ]),
      o(
        Gt,
        [
          [s * 0.31, 0, 2.78, 0.295],
          [s * 0.56, 0, 3.32, 0.214],
          [s * 0.51, 0.058, 3.96, 0.153],
          [s * 0.151, 0.23, 4.456, 0.002],
        ],
        8,
      ));
    for (let a = 0; a < 3; a++)
      o(
        Ht,
        [
          [s * 0.526, 0.018, 3.276 + a * 0.228, 0.101],
          [s * 0.129, 0.076, 3.419 + a * 0.24, 0.001],
        ],
        4,
      );
  }
  return c('serrated claws');
}
function Jh(e) {
  const { carve: t, curve: o, finish: c } = dt(e);
  t(Gt, [
    [-0.47, 0.41, 0.091],
    [-0.273, 0.786, 0.233],
    [-0.074, 0.777, 0.297],
    [0.18, 0.566, 0.251],
    [0.412, 0.391, 0.129],
  ]);
  for (const s of ct)
    (o(Ce, [
      [0, 0.281, -0.144, 0.051],
      [s * 0.392, 0.261, -0.218, 0.06],
      [s * 0.73, 0.057, -0.293, 0.029],
    ]),
      o(ut, [
        [s * 0.49, -0.068, -0.11, 0.123],
        [s * 1.049, 0.046, -0.256, 0.083],
        [s * 1.368, -0.387, -0.568, 0.055],
        [s * 1.46, -0.499, -0.989, 0.003],
      ]),
      o(
        Ht,
        [
          [s * 0.59, 0.05, -0.19, 0.091],
          [s * 0.916, 0.162, -0.526, 0.002],
        ],
        4,
      ));
  return c('centipede plates');
}
function e4(e) {
  const { carve: t, curve: o, oval: c, finish: s } = dt(e);
  t(ut, [
    [-0.771, 0.381, 0.213],
    [-0.258, 0.758, 0.39],
    [0.16, 0.779, 0.456],
    [0.54, 0.589, 0.352],
    [0.697, 0.31, 0.17],
  ]);
  for (const a of ct)
    (c(Ba, [0.4 * a, 0.241, 0.451], 0.149),
      o(Ht, [
        [0.518 * a, -0.096, 0.354, 0.177],
        [0.713 * a, -0.087, 0.909, 0.098],
        [0.162 * a, 0.079, 1.409, 0.004],
      ]),
      o(Ce, [
        [a * 0.14, 0.354, 0.17, 0.061],
        [a * 0.68, 0.681, 0.969, 0.054],
        [a * 1.329, 0.784, 1.52, 0.028],
        [a * 1.594, 0.67, 2.21, 0.002],
      ]));
  return s('red centipede');
}
function t4(e) {
  const { carve: t, finish: o } = dt(e);
  return (
    t(Tc, [
      [-0.74, 0.78, 0.66],
      [-0.48, 0.949, 0.884],
      [-0.24, 1, 0.95],
      [0.331, 0.975, 0.929],
      [0.647, 0.839, 0.728],
    ]),
    o('adder scales')
  );
}
function o4(e) {
  const { carve: t, curve: o, oval: c, n: s, low: a, finish: i } = dt(e);
  (t(
    [0.129, 0.226, 0.091],
    [
      [-1.92, 0.219, 0.231, 0.86],
      [-1.58, 0.882, 0.507, 0.873],
      [-1.18, 1.39, 0.78, 1.066],
      [-0.63, 1.604, 0.881, 1.15],
      [0.037, 1.561, 0.973, 1.1],
      [0.614, 1.366, 0.781, 1.221],
      [1.05, 1.377, 0.86, 1.211],
      [1.56, 1.192, 0.612, 1.226],
      [1.935, 0.728, 0.368, 1.249],
      [2.124, 0.079, 0.123, 1.211],
    ],
    s * 2,
  ),
    c([0.248, 0.211, 0.086], [0, 0.722, 0.941], [1.237, 0.541, 1.111]));
  for (const n of ct) {
    (o(St, [
      [0, 1.126, 2.068, 0.036],
      [n * 0.719, 1.097, 1.919, 0.059],
      [n * 1.287, 0.981, 1.217, 0.007],
    ]),
      c(At, [0.818 * n, 1.801, 1.047], [0.536, 0.568, 0.634]),
      c(Ba, [0.826 * n, 2.06, 1.423], [0.266, 0.253, 0.212]),
      c(St, [0.826 * n, 2.19, 1.574], [0.215, 0.085, 0.084], [-0.72, 0, 0]),
      o(Ce, [
        [n * 0.419, 2.036, 1.34, 0.072],
        [n * 0.836, 2.362, 1.113, 0.123],
        [n * 1.23, 2.029, 0.809, 0.021],
      ]),
      o(
        At,
        [
          [n * 0.88, 0.961, -0.41, 0.416],
          [n * 1.691, 0.865, -0.938, 0.591],
          [n * 2.036, 0.209, 0.376, 0.241],
          [n * 2.11, 0.061, 0.83, 0.149],
        ],
        s,
      ),
      o(
        Gt,
        [
          [n * 0.87, 0.92, 0.851, 0.242],
          [n * 1.61, 0.513, 1.362, 0.246],
          [n * 1.198, 0.121, 1.792, 0.192],
        ],
        s,
      ));
    for (let r = -1; r <= 1; r++)
      o(At, [
        [n * 1.176, 0.131, 1.738, 0.129],
        [n * (1.227 + 0.247 * r), 0.089, 2.126, 0.073],
        [n * (1.196 + 0.39 * r), 0.067, 2.406 - 0.1 * r * r, 0.046],
      ]);
    for (let r = 0; r < (a ? 3 : 9); r++) {
      const p = 0.286 + 0.586 * (r % 2),
        f = -1.361 + r * 0.242,
        l = 2.04 - 0.263 * p - 0.389 * f * f;
      c(r % 3 ? _t : Ce, [n * p, l, f], 0.119 + 0.042 * Math.sin(r * 7.3), void 0, 7);
    }
  }
  return i('marsh toad');
}
function jl(e, t) {
  const { turn: o, curve: c, finish: s, n: a } = dt(e);
  o(
    Gt,
    [
      [0.024, -0.026],
      [1.072, 0.04],
      [0.912, 0.119],
      [0.69, 0.223],
      [0.624, 0.511],
      [t ? 0.398 : 0.69, 0.82],
      [t ? 0.174 : 0.822, 0.95],
      [0.027, 1.01],
    ],
    a,
  );
  for (const i of ct)
    c(
      _t,
      [
        [i * 0.53, 0.119, 0, 0.126],
        [i * 1.243, 0.17, 0, 0.077],
        [i * 1.745, 0.276, 0, 0.001],
      ],
      4,
    );
  return s('spirit legs').rotateX(Math.PI / 2);
}
const a4 = {
  scorpion: Kh,
  tailseg: Xh,
  stinger: Gh,
  claw: Zh,
  centseg: Jh,
  centhead: e4,
  snakeseg: t4,
  toad: o4,
  femur: (e) => jl(e, !1),
  tibia: (e) => jl(e, !0),
};
function ql(e, t = !1) {
  const { n: o, low: c, high: s, oval: a, carve: i, curve: n, turn: r, finish: p } = dt(e);
  (i(
    [0.05, 0.022, 0.102, 2],
    [
      [-4.49, 0.04, 0.03, 1.01],
      [-4.27, 0.68, 0.54, 1.08],
      [-3.85, 1.19, 0.94, 1.03],
      [-3.34, 1.64, 1.24, 0.99],
      [-2.76, 1.85, 1.48, 0.89],
      [-2.09, 1.9, 1.55, 0.73],
      [-1.41, 1.73, 1.43, 0.59],
      [-0.89, 1.4, 1.1, 0.42],
      [-0.48, 0.94, 0.71, 0.31],
      [-0.12, 0.49, 0.42, 0.19],
      [0.17, 0.31, 0.24, 0.14],
    ],
    o * 2,
  ),
    i(
      _t,
      [
        [-0.27, 0.24, 0.19, 0.11],
        [0.09, 0.78, 0.48, 0.14],
        [0.59, 1.068, 0.677, 0.17],
        [1.11, 1.18, 0.8, 0.14],
        [1.75, 1.04, 0.764, 0.097],
        [2.24, 0.83, 0.631, 0.07],
        [2.56, 0.57, 0.376, 0.106],
        [2.68, 0.31, 0.218, 0.12],
        [2.72, 0.02, 0.02, 0.12],
      ],
      o * 2,
    ));
  for (const l of ct) {
    for (let d = 0; d < 5; d++) {
      const h = -0.91 - d * 0.604,
        m = 1 - ((h + 2.28) / 2.3) ** 2,
        u = 0.85 + 1.38 * m,
        v = 0.4 + 0.81 * m;
      (n(d % 2 ? ut : Gt, [
        [l * 0.102, u, h, 0.056],
        [l * 0.69 * v, u - 0.078, h - 0.25, 0.14],
        [l * v * 1.33, u - 0.49, h - 0.59, 0.18],
        [l * v * 1.19, u - 0.71, h - 0.88, 0.015],
      ]),
        n(d === 2 ? $t : Ce, [
          [l * 0.11, u + 0.09, h, 0.009],
          [l * v * 0.68, u + 0.048, h - 0.256, 0.045],
          [l * v * 1.28, u - 0.319, h - 0.542, 0.02],
          [l * v * 1.31, u - 0.55, h - 0.74, 0.001],
        ]),
        n(_t, [
          [l * v, u - 0.4, h - 0.32, 0.15],
          [l * v * 1.24, u + 0.054, h - 0.56, 0.103],
          [l * v * 1.48, u + 0.194, h - 0.96, 0.001],
        ]));
    }
    for (let d = 0; d < 4; d++) {
      const h = 0.24 + d * 0.484;
      (n(Gt, [
        [l * 0.085, 0.78, h, 0.044],
        [l * 0.59, 0.81, h - 0.15, 0.144],
        [l * 1.11, 0.36, h - 0.14, 0.168],
        [l * 1.22, 0.06, h + 0.09, 0.044],
      ]),
        n(d === 3 ? $t : Ce, [
          [l * 0.19, 0.9, h, 0.006],
          [l * 0.68, 0.93, h - 0.17, 0.034],
          [l * 1.121, 0.517, h - 0.13, 0.004],
        ]));
    }
    n(ut, [
      [l * 0.07, 0.791, 1.87, 0.082],
      [l * 0.37, 0.829, 2.18, 0.156],
      [l * 0.864, 0.62, 2.36, 0.105],
      [l * 1.38, 0.9, 2.32, 0.004],
    ]);
    for (const [d, h, m, u] of [
      [0.269, 0.488, 2.565, 0.223],
      [0.635, 0.379, 2.34, 0.164],
      [0.879, 0.306, 2.13, 0.105],
      [0.46, 0.74, 1.98, 0.108],
    ])
      (a(St, [l * d, h, m], u * 1.25),
        a(Ba, [l * (d + u * 0.24), h + u * 0.22, m + u * 0.46], u),
        c ||
          a(
            St,
            [l * (d + u * 0.48), h + u * 0.51, m + u * 1.324],
            [u * 0.196, u * 0.68, u * 0.113],
            [-0.27, l * 0.34, 0],
            7,
          ));
    if (
      (n(
        Gt,
        [
          [l * 0.259, 0.09, 2.35, 0.227],
          [l * 0.512, -0.16, 2.61, 0.336],
          [l * 0.412, -0.43, 2.87, 0.278],
          [l * 0.33, -0.47, 3.031, 0.122],
        ],
        o,
      ),
      n(
        Ht,
        [
          [l * 0.391, -0.45, 2.921, 0.16],
          [l * 0.371, -0.791, 3.07, 0.097],
          [l * 0.204, -1.093, 2.994, 0.041],
          [l * 0.054, -1.206, 2.819, 0.001],
        ],
        o,
      ),
      a($t, [l * 0.18, -1.115, 2.98], [0.076, 0.124, 0.076], void 0, 7),
      n(ut, [
        [l * 0.78, 0.021, 1.94, 0.21],
        [l * 1.181, 0.069, 2.43, 0.201],
        [l * 1.089, -0.39, 2.72, 0.133],
        [l * 0.802, -0.713, 3.27, 0.026],
      ]),
      n(At, [
        [l * 1.16, 0.122, 2.47, 0.111],
        [l * 1.32, 0.19, 2.68, 0.063],
        [l * 1.47, 0.265, 2.84, 0.003],
      ]),
      s)
    )
      for (let d = 0; d < 18; d++) {
        const h = d / 17,
          m = l * (0.42 + 0.54 * h),
          u = 0.71 - 0.24 * h,
          v = 2.25 + 0.19 * h;
        n(
          _t,
          [
            [m, u, v, 0.025],
            [m + l * 0.103, u + 0.146, v + 0.17 + 0.12 * Math.cos(2 * d), 0.001],
          ],
          3,
        );
      }
  }
  const f = p('broodmother');
  if (t) return f.scale(0.666, 0.666, 0.666).translate(0, 0, -0.274);
  r(
    Gt,
    [
      [0.01, -0.03],
      [0.89, 0],
      [1.19, 0.048],
      [1.16, 0.097],
      [0.87, 0.153],
      [0.64, 0.236],
      [0.54, 0.54],
      [0.63, 0.708],
      [0.89, 0.806],
      [0.96, 0.877],
      [0.81, 0.943],
      [0.56, 1],
      [0.03, 1.02],
    ],
    o,
  );
  for (let l = 0; l < (c ? 3 : 6); l++) {
    const d = (Ra * l) / (c ? 3 : 6),
      h = Math.sin(d),
      m = Math.cos(d);
    if (
      (n(
        l % 3 === 1 ? At : _t,
        [
          [h * 0.81, 0.03, m * 0.81, 0.22],
          [h * 1.11, 0.119, m * 1.11, 0.19],
          [h * 0.63, 0.39, m * 0.63, 0.093],
          [h * 0.482, 0.68, m * 0.482, 0.007],
        ],
        4,
      ),
      !c)
    )
      for (let u = 0; u < 3; u++) {
        const v = 0.25 + 0.179 * u;
        n(
          _t,
          [
            [h * 0.47, v, m * 0.47, 0.083],
            [h * 1.09, v + 0.052, m * 1.09, 0.056],
            [h * 1.47, v + 0.104, m * 1.47, 0.001],
          ],
          4,
        );
      }
  }
  return { body: f, leg: p('jointed legs') };
}
function Ll(e, t = !1) {
  const { carve: o, oval: c, curve: s, n: a, low: i, finish: n } = dt(e);
  (o(
    t ? Tc : [0.027, 0.112, 0.032, -4],
    [
      ...(t
        ? [
            [-2.5, 0.46, 0.21, 0.01],
            [-1.65, 1.05, 0.25, 0.16],
            [-1.05, 1.76, 0.39, 0.236],
            [-0.52, 1.845, 0.44, 0.18],
            [-0.156, 1.418, 0.42, 0.091],
          ]
        : [
            [-1.09, 0.354, 0.191, -0.238],
            [-0.677, 0.743, 0.47, -0.14],
            [-0.25, 0.913, 0.525, -0.04],
          ]),
      [0.251, 1.004, 0.52, 0.003],
      [0.78, 0.949, 0.596, 0.063],
      [1.11, 0.901, 0.59, 0.086],
      [1.67, 0.746, 0.434, 0.116],
      [2.09, 0.612, 0.327, 0.11],
      [2.365, 0.414, 0.217, 0.076],
      [2.42, 0.096, 0.089, 0.081],
    ],
    2 * a,
  ),
    c(ut, [0, -0.185, 1.24], [0.619, 0.127, 1.036]));
  for (const d of ct)
    if (
      (t
        ? (s(Ce, [
            [d * 0.495, 0.17, -2.11, 0.018],
            [d * 1.34, 0.431, -1.2, 0.085],
            [d * 1.83, 0.264, -0.6, 0.056],
            [d * 1.38, 0.26, -0.14, 0.041],
            [d * 1.071, 0.21, 0.02, 0.013],
          ]),
          c(St, [d * 0.806, 0.565, -0.811], [0.39, 0.093, 0.516], [0.064, d * 0.48, -d * 0.09]),
          c($t, [d * 0.806, 0.636, -0.811], [0.22, 0.06, 0.346], [0.064, d * 0.48, -d * 0.09]),
          c(St, [d * 0.806, 0.677, -0.811], [0.11, 0.039, 0.187], [0.064, d * 0.48, -d * 0.09]))
        : (s(St, [
            [d * 0.71, 0.084, 1.959, 0.058],
            [d * 0.941, 0.26, 1.013, 0.116],
            [d * 0.91, 0.184, 0.432, 0.092],
            [d * 0.744, 0.016, -0.55, 0.013],
          ]),
          s(Ce, [
            [d * 0.324, 0.473, -0.22, 0.026],
            [d * 0.503, 0.537, 0.665, 0.046],
            [d * 0.798, 0.427, 1.422, 0.008],
          ])),
      s(At, [
        [d * 0.184, 0.565, 0.39, 0.047],
        [d * 0.486, 0.59, 0.87, 0.174],
        [d * 0.766, 0.566, 1.28, 0.128],
        [d * 1.092, 0.702, 1.52, 0.003],
      ]),
      c(Ba, [d * 0.681, 0.376, 1.311], 0.204),
      c(St, [d * 0.863, 0.408, 1.397], [0.041, 0.154, 0.066], [-0.23, 0.58 * d, 0]),
      c(St, [d * 0.356, 0.246, 2.231], [0.064, 0.047, 0.114]),
      s(
        Ht,
        [
          [d * 0.427, -0.081, 1.893, 0.12],
          [d * 0.427, -0.603, 1.994, 0.094],
          [d * 0.32, t ? -0.86 : -1.06, 1.817, 0.002],
        ],
        a,
      ),
      !i)
    )
      for (let h = 0; h < 4; h++) {
        const m = 1.21 + h * 0.164;
        s(
          Wh,
          [
            [d * 0.568, -0.102, m, 0.04],
            [d * 0.51, -0.378, m - 0.074, 0.002],
          ],
          4,
        );
      }
  const p = t ? null : n('cobra head'),
    f = t ? -0.813 : 0;
  (c(At, [0, -0.077 + f, 1.038], [0.62, 0.21, 1.107], [t ? 0.41 : 0, 0, 0]),
    c(ut, [0, 0.074 + f, 1.037], [0.536, 0.086, 0.99], [t ? 0.41 : 0, 0, 0]));
  const l = t ? null : n('jaw');
  s(ut, [
    [0, 0.02 + f, 0, 0.082],
    [0, 0.07 + f, 0.92, 0.073],
    [0, 0.036 + f, 1.46, 0.046],
  ]);
  for (const d of ct)
    s(
      [0.586, 0.064, 0.193, 0.26],
      [
        [0, 0.036 + f, 1.43, 0.048],
        [d * 0.159, 0.157 + f, 1.822, 0.028],
        [d * 0.39, 0.12 + f, 2.171, 0.001],
      ],
    );
  return t ? n('hooded spirit').scale(0.66, 0.69, 0.77) : { head: p, jaw: l, tongue: n('forked tongue') };
}
const Rc = {
    co: { spider: ql, snakehead: Ll, urn: Qh, insect: Yh },
    dao: { ...a4, ...Bh, snakehead: (e) => Ll(e, !0), spbody: (e) => ql(e, !0) },
  },
  n4 = `
  uniform float clock;
  varying vec2 ribbon;
  void main(){
    float age=max(0.,clock-uv.y);
    ribbon=vec2(uv.x,age/.134);
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }
`,
  s4 = `
  ${fo}
  varying vec2 ribbon;
  void main(){
    float d=abs(ribbon.x);
    float f=1.-smoothstep(.015,1.,ribbon.y);
    float spine=exp(-d*6.85);
    vec3 col=mix(vec3(.093,.148,.057),lime,f);
    col=col*(1.-d)*.54+tip*spine;
    gl_FragColor=venomOpacity*vec4(col*f,(.25*(1.-d)+.4*spine)*f);
  }
`,
  Wo = 22;
function Vc() {
  return new Me({
    name: 'Five Venoms / filaments',
    vertexShader: n4,
    fragmentShader: s4,
    uniforms: { clock: { value: 0 } },
    transparent: !0,
    premultipliedAlpha: !0,
    side: Ie,
    depthWrite: !1,
    forceSinglePass: !0,
  });
}
function i4(e, t, o) {
  const c = new ye(),
    s = t * Wo * 2,
    a = new vt(new Float32Array(s * 3), 3).setUsage(Rt),
    i = new vt(new Float32Array(s * 2), 2).setUsage(Rt),
    n = [];
  for (let v = 0; v < t; v++)
    for (let g = 1; g < Wo; g++) {
      const y = 2 * (v * Wo + g);
      n.push(y - 2, y - 1, y, y, y - 1, y + 1);
    }
  (c.setIndex(n), c.setAttribute('position', a), c.setAttribute('uv', i));
  const r = Vc(),
    p = new Te(c, r);
  ((p.name = 'Five Venoms / filaments'), (p.frustumCulled = !1), (p.renderOrder = 8), e.scene.add(p));
  const f = new Uint8Array(t),
    l = new B(),
    d = new B(),
    h = new B(),
    m = e.time;
  let u = 0;
  return (
    e.add({
      update() {
        return (r.uniforms.clock.value = e.time - m) - u < 0.27;
      },
      dispose() {
        (p.removeFromParent(), r.dispose(), c.dispose());
      },
    }),
    (v, g, y, b) => {
      const w = v * 2 * Wo,
        k = (u = e.time - m);
      if (f[v])
        (h.fromBufferAttribute(a, w),
          l
            .fromBufferAttribute(a, w + 1)
            .add(h)
            .multiplyScalar(0.5),
          h.set(g, y, b),
          d.subVectors(e.camera.position, h),
          l.sub(h).cross(d).normalize().multiplyScalar(o),
          a.array.copyWithin(w * 3 + 6, w * 3, (w + Wo * 2 - 2) * 3),
          i.array.copyWithin(w * 2 + 4, w * 2, (w + Wo * 2 - 2) * 2),
          a.setXYZ(w, g - l.x, y - l.y, b - l.z),
          a.setXYZ(w + 1, g + l.x, y + l.y, b + l.z),
          i.setXY(w, -1, k),
          i.setXY(w + 1, 1, k));
      else {
        for (let z = w; z < w + Wo * 2; z++) (a.setXYZ(z, g, y, b), i.setXY(z, 2 * (z % 2) - 1, k));
        f[v] = 1;
      }
      a.needsUpdate = i.needsUpdate = !0;
    }
  );
}
const r4 = `
  uniform float clock,life,radius,hover;
  varying vec2 wing;
  varying float light,shade;
  void main(){
    float i=position.z;
    float seed=fract(.7317*i+.03);
    float slot=fract(.3364*i+.652);
    float t=clock/life;
    float k=clamp((t-.13*seed)*1.21,0.,1.);
    float u=1.-pow(1.-k,3.);
    float a=i*2.399963+.52*u+hover*(.85*clock+1.71*slot);
    float r=radius*mix(.076+u*(.52+.45*slot),.19+.593*slot,hover);
    r+=.126*sin(a*3.37+clock*3.);
    float lift=sin(3.14159*k);
    float h=.087+.76*seed+lift*(.25+slot)+hover*(.36+.37*sin(4.*clock+i));
    float phi=sin((21.+seed*9.)*clock+i*3.7);
    wing=uv;
    float size=(.141+.139*seed)*(.67+.47*lift);
    vec3 p=vec3(position.x*cos(1.047*phi),abs(position.x)*sin(phi*1.047),position.y)*size;
    vec3 fwd=vec3(sin(a),0.,cos(a)),right=vec3(fwd.z,.0,-fwd.x);
    vec3 pos=fwd*(r+p.z)+right*p.x+vec3(.0,h+p.y,.0);
    light=(.65+.35*phi)*smoothstep(.0,.083,k)*(1.-smoothstep(.68,1.,k));
    shade=seed;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
  }
`,
  l4 = `
  ${fo}
  varying vec2 wing;
  varying float light,shade;
  void main(){
    float eye=length((wing-vec2(.59,.23))*vec2(1.,1.39));
    float band=1.-smoothstep(.006,.042,abs(eye-.191));
    float line=pow(abs(sin(atan(wing.y,wing.x)*11.)),11.);
    float gild=pow(wing.x,5.);
    vec3 iris=vec3(.257,.067,.433);
    vec3 base=mix(iris,lime,step(.25,shade));
    vec3 pigment=base*(.36+.37*line)+vec3(.88,.636,.28)*band+tip*gild;
    gl_FragColor=venomOpacity*vec4(pigment*light,.79*light);
  }
`,
  er = new Map();
function Ir(e) {
  if (er.has(e)) return er.get(e);
  const t = [],
    o = [],
    c = [],
    s = [
      [0.046, 0.13],
      [0.371, 0.583],
      [1, 0.828],
      [0.947, 0.304],
      [0.737, -0.028],
      [0.616, -0.072],
      [0.736, -0.31],
      [0.531, -0.615],
      [0.381, -0.376],
      [0.218, -0.924],
      [0.072, -0.376],
    ];
  for (let i = 0; i < e; i++)
    for (const n of [-1, 1]) {
      const r = t.length / 3;
      (t.push(0.16 * n, -0.06, i), c.push(0.16, -0.06));
      for (let p = 0; p < s.length; p++) {
        const [f, l] = s[p];
        (t.push(f * n, l, i), c.push(f, l), o.push(r, r + p + 1, r + ((p + 1) % s.length) + 1));
      }
    }
  const a = new ye();
  return (
    a.setAttribute('position', new re(t, 3)),
    a.setAttribute('uv', new re(c, 2)),
    a.setIndex(o),
    er.set(e, a),
    a
  );
}
function Cc(e, t, o) {
  const c = { clock: { value: 0 }, life: { value: t }, radius: { value: e }, hover: { value: +o } };
  return new Me({
    name: 'Five Venoms / moths',
    uniforms: c,
    vertexShader: r4,
    fragmentShader: l4,
    side: Ie,
    transparent: !0,
    premultipliedAlpha: !0,
    depthWrite: !1,
    forceSinglePass: !0,
  });
}
function c4(e) {
  (e.keepMesh(Ir(1), Vc()), e.keepMesh(Ir(1), Cc(1, 1, !1)));
}
function f4(e, t, o, c, s = !1) {
  const a = Ir(e.budget < 0.5 ? 7 : s ? 14 : 23),
    i = Cc(o, c, s),
    n = i.uniforms,
    r = new Te(a, i);
  ((r.name = 'Five Venoms / moths'),
    r.position.set(t.x, 0, t.z),
    (r.renderOrder = 9),
    (r.frustumCulled = !1),
    e.scene.add(r),
    e.add({
      update(p) {
        return (n.clock.value += p) < c;
      },
      dispose() {
        (r.removeFromParent(), i.dispose());
      },
    }));
}
const tr = new Map();
function Un(e, t, o) {
  const c = [e, t, o].join('/');
  if (tr.has(c)) return tr.get(c);
  const s = [],
    a = [];
  for (let n = 0; n < e; n++)
    for (let r = 0; r <= t; r++)
      for (let p = 0; p <= o; p++) {
        const f = s.length / 3,
          l = f + o + 1;
        (s.push(r / t, (2 * p) / o - 1, n), p < o && r < t && a.push(f, f + 1, l, l, f + 1, l + 1));
      }
  const i = new ye();
  return (i.setAttribute('position', new re(s, 3)), i.setIndex(a), tr.set(c, i), i);
}
const Ic = `
  varying vec3 leaf;
  uniform float t,radius;
  void main(){
    float i=position.z;
    float u=position.x,v=position.y;
    float inner=step(4.5,i);
    float k=max(0.,t-inner*.051);
    float rise=1.-pow(1.-min(1.,k*3.6),3.);
    float curl=sin(3.14159*min(1.,k*1.92));
    float span=pow(max(0.,sin(3.14159*u)),.76);
    float a=1.256637*i+.62832*inner;
    a+=.39*rise+.592*(1.-u)+.432*v*span*(1.27-.29*u);
    a+=.043*span*sin(7.*u+2.4*i+k*13.);
    float serration=.011*sin(47.*u+i)*span*v*v;
    a+=serration;
    float r=radius*rise*(1.-.33*inner)*(.063+.932*u-.113*span*v*v);
    float fold=(.136*span*v*v+.092*span+.163*u*u)*curl;
    float h=radius*rise*(.019+fold*(.93+inner+.15*sin(2.*i+k*12.)));
    leaf=vec3(u,v,k);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(r*sin(a),h,r*cos(a),1.);
  }
`,
  Uc = `
  ${me}
  ${fo}
  varying vec3 leaf;
  void main(){
    float u=leaf.x,v=abs(leaf.y),k=leaf.z;
    vec2 p=leaf.xy*vec2(5.6,4.4);
    float vein=fbm(p+vec2(-k*3.7,.0));
    float dust=vnoise(p*6.);
    float edge=exp(-abs(v-.96+.065*vein)*24.);
    float fleck=pow(dust,9.);
    float fadeVein=smoothstep(.12,.74,vein+.27*dust);
    float rib=exp(-v*26.);
    float branch=u*8.3-v*(2.3-1.88*u)+.95*vein;
    float d=abs(fract(branch)-.5);
    float split=abs(fract(1.73*branch-1.85*v-.42*vein)-.5);
    float thread=exp(-d*26.)*(1.-v)+.39*exp(-split*31.)*fadeVein;
    float pattern=rib*.46+thread*.57*fadeVein+edge*(.42+.36*dust)+fleck*.23;
    float fade=1.-smoothstep(.25,.65,k+.267*(dust-.48)+.17*(1.-u));
    float envelope=fade*smoothstep(.0,.09,k)*smoothstep(.04,.39,u)*(1.-smoothstep(.98,1.,u));
    float glaze=(.089+.23*vein)*fadeVein;
    vec3 ink=mix(vec3(.263,.056,.39),lime,smoothstep(.37,.89,u+.38*vein-.14));
    vec3 col=ink*glaze+mix(lime,tip,.62*u)*pattern*.62;
    col+=tip*.37*exp(-abs(k*4.4-u)*13.)*fadeVein*(.32+pattern);
    gl_FragColor=venomOpacity*envelope*vec4(col,.87*glaze+.57*pattern);
  }
`,
  _c = `
  uniform float t,speed;
  uniform float stop[LANES];
  varying vec4 wing;
  void main(){
    float u=position.x,v=position.y;
    float side=2.*mod(position.z,2.)-1.;
    float tail=step(1.5,position.z);
    float distanceFlown=t*speed;
    float spent=t-stop[gl_InstanceID]/speed;
    float fold=smoothstep(.0,.14,spent);
    float span=smoothstep(.32,6.1,distanceFlown)*(1.-fold);
    float beat=sin(t*36.-u*1.3+.78*float(gl_InstanceID));
    float env=pow(max(0.,sin(3.141593*u)),.65);
    float x,y,z;
    if(tail<.5){
      x=.022+span*(.32*u+.047*env*v);
      y=.013+span*beat*u*.169;
      z=-.058-.337*u-.174*env*v-.037*sin(6.28*u);
    }else{
      x=.061+span*(.057+.056*beat+.084*v*env);
      y=.006+span*(.119*sin(u*8.-41.*t+float(gl_InstanceID)+side)+.018*v);
      z=-.19-u*min(1.45,.35*distanceFlown);
    }
    wing=vec4(u,v,tail,span);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(side*x,y,z,1.);
  }
`,
  Nc = `
  ${fo}
  varying vec4 wing;
  void main(){
    float u=wing.x,v=wing.y;
    float dust=sin(28.*u+v*4.);
    float band=1.-smoothstep(.0,.14,abs(abs(v)-.85+.06*dust));
    float grain=pow(abs(sin(9.1*v+.91*dust+3.*u)),11.);
    float d=length(vec2(4.42*(u-.684),v-.09));
    float eye=1.-smoothstep(.041,.15,abs(d-.396));
    float a=wing.w*smoothstep(.0,.092,u)*(1.-smoothstep(.827,1.,u));
    vec3 ink=mix(vec3(.274,.058,.384),lime,.35+.31*u);
    float haze=(.44+.31*grain)*(1.-v*v);
    vec3 pigment=ink*haze+lime*.544*band+tip*eye*.659;
    if(wing.z>.5){
      pigment=ink*(.14+.27*grain)*(1.-v*v)+tip*.26*exp(-abs(v-.36)*11.);
      a*=1.-u*u;
    }
    gl_FragColor=venomOpacity*vec4(pigment*a,.61*a*(haze+.59*band));
  }
`;
function Xs(e, t, o, c = {}) {
  const s = new Me({
    vertexShader: e,
    fragmentShader: t,
    uniforms: o,
    defines: c,
    transparent: !0,
    premultipliedAlpha: !0,
    depthWrite: !1,
    side: Ie,
  });
  return ((s.forceSinglePass = !0), s);
}
function p4(e, t) {
  const o = { value: 0 };
  e.keepMesh(Un(5, 17, 6), Xs(Ic, Uc, { t: o, radius: { value: 1 } }));
  const c = { t: o, stop: { value: new Array(t).fill(1) }, speed: { value: 1 } };
  e.keepMesh(Un(4, 19, 4), Xs(_c, Nc, c, { LANES: t }), !0);
}
function u4(e, t, o, c) {
  const s = e.budget < 0.5,
    a = { value: 0 },
    i = Xs(Ic, Uc, { t: a, radius: { value: o } }),
    n = new Te(s ? Un(5, 17, 6) : Un(10, 25, 10), i);
  (n.position.set(t.x, 0.049, t.z),
    (n.rotation.y = c),
    (n.name = 'Five Venoms / night bloom'),
    (n.frustumCulled = !1),
    (n.renderOrder = 6),
    e.scene.add(n),
    e.add({
      update(r) {
        return ((a.value += r), a.value < 0.78);
      },
      dispose() {
        (n.removeFromParent(), i.dispose());
      },
    }));
}
function d4(e, t, o, c) {
  const s = { value: 0 },
    a = { value: t.map((p) => p.stop) },
    i = Xs(_c, Nc, { t: s, stop: a, speed: { value: o } }, { LANES: t.length }),
    n = new Wa(Un(4, 19, 4), i, t.length);
  ((n.name = 'Five Venoms / wing silk'),
    (n.frustumCulled = !1),
    (n.renderOrder = 7),
    (n.instanceMatrix = e.instanceMatrix),
    e.add(n));
  function r() {
    (e.removeEventListener('dispose', r), n.removeFromParent(), n.dispose(), i.dispose());
  }
  return (
    e.addEventListener('dispose', r),
    (p) => {
      s.value = p - c;
    }
  );
}
const Tl = `
  ${me}
  ${fo}
  varying vec2 vUv;
  uniform float time,duration;
  float strand(float d){
    float w=.0018+fwidth(d)*.75;
    return (1.-smoothstep(.0,w,abs(d)))*min(1.,.0058/w);
  }
  void main(){
    vec2 p=vUv*2.-1.;
    float r=length(p);
    if(r>1.)discard;
    float a=atan(p.y,p.x);
    float n=fbm(p*4.15);
    float t=(a+.129*n)*2.38732;
    float line=fract(t)-.5;
    float span=r*(1.021-.32*line*line)+.047*n;
    float l=strand(line*min(1.,r)*.383);
    float q=strand((fract(7.*span-.061*t)-.5)*.143);
    float spread=smoothstep(.0,.36,time);
    float glow=exp(-abs(r-.96*spread)*13.);
    float dew=pow(vnoise(p*41.+.39*time),2.);
    float fade=smoothstep(.0,.23,r)*(1.-smoothstep(.74,1.,r))*(1.-smoothstep(.28,1.,time/duration));
    float reveal=1.-smoothstep(.0,.147,r-spread);
    float a0=fade*reveal*(l+q*.87)*(.34+.8*dew+.46*n);
    vec3 col=mix(vec3(.152,.184,.124),tip,.6*dew+.39*glow);
    gl_FragColor=vec4(col*a0,.71*a0);
  }
`,
  Rl = `
  varying vec2 vUv;
  void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,
  Vl = `
  uniform float mode,radius,progress,clock,width;
  varying vec3 cord;
  void main(){
    float u=position.x,s=position.y,i=position.z;
    float k=progress,j=mod(i,2.);
    float t=clock;
    float env=pow(max(0.,sin(3.14159265*u)),.54);
    float a=i*2.094395+u*2.89+t*1.76;
    float h=.06;
    float r=radius;
    float span=width*env*s;
    vec3 p;
    if(mode<.5){
      a+=.28*sin(a*2.97+k*3.);
      r*=.44+.69*u;
      h+=.17+.84*(1.-u)+.63*k+.28*sin(a*1.77);
      p=vec3((r+span)*sin(a),h+span*.53,(r+span)*cos(a));
    }else if(mode<1.5){
      a=u*2.49+i*2.094395+t*.48;
      r+=width*(.21*sin(9.*a)+.14*cos(16.*a-11.*k));
      p=vec3((r+span)*sin(a),h+.007*i,(r+span)*cos(a));
    }else if(mode<2.5){
      a+=.31*floor(i/3.)+.13*sin(7.*u+.39*i+clock*4.1);
      r*=.47+.53*u;
      h+=radius*width*env*(.52+j*.38);
      p=vec3(r*sin(a),h+span,r*cos(a));
    }else if(mode<3.5){
      float d=2.*j-1.;
      float curve=(.24+.23*sin(6.28*u+t*5.6+i*.2))*env;
      p=vec3(d*curve+span,.13+.59*env+span*.74+.15*cos(a),radius*u);
    }else{
      // Folded sheets of miasma ride just above the snow.
      a=i*2.39996+u*2.27+t*(.32-.64*j);
      r*=.27+.074*i+.14*sin(a*2.+t*1.2+i);
      h+=.34+.49*sin(u*4.+a+t*1.5)+.16*j+.19*sin(a*4.);
      p=vec3((r+.42*span)*sin(a),max(.047,h+.48+span),(r+.42*span)*cos(a));
    }
    cord=vec3(u,s,i);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`,
  Cl = `
  ${me}
  ${fo}
  varying vec3 cord;
  uniform float mode,clock,opacity;
  uniform vec3 tint;
  void main(){
    float s=cord.y;
    vec2 p=vec2(cord.x*6.45-clock*2.6,cord.z*17.42+s*1.9);
    float f=fbm(p+vec2(.0,clock*.33));
    float hairs=vnoise(vec2(3.*p.x,57.*s+5.*f));
    float v=s+.336*(f-.5);
    float veil=1.-smoothstep(.0,1.,abs(v));
    float env=sin(cord.x*3.14159265);
    float edge=exp(-abs(v-.31)*17.)+.49*exp(-abs(v+.23)*27.);
    float alpha=venomOpacity*env*opacity*smoothstep(.18,.85,f+.32*hairs);
    vec3 dye=mix(vec3(.151,.067,.186),tint,.49+.51*f);
    if(mode>3.5){
      float lace=smoothstep(.45,.79,f+.09*hairs);
      float a=alpha*veil*(.18+.69*lace);
      gl_FragColor=vec4(dye*a*.68,a*.69);
    }else{
      float haze=veil*(.12+.21*hairs);
      vec3 col=mix(dye,tip,.49)*edge+dye*haze;
      gl_FragColor=vec4(col*alpha,alpha*(.58*edge+.78*haze));
    }
  }
`,
  Il = new Vt(2, 2).rotateX(-Math.PI / 2),
  or = new Map();
function Ul(e) {
  if (or.has(e)) return or.get(e);
  const t = [],
    o = [],
    c = 36;
  for (let a = 0; a < e; a++)
    for (let i = 0; i <= c; i++) {
      const n = t.length / 3;
      (t.push(i / c, -1, a, i / c, 1, a), i < c && o.push(n, n + 2, n + 1, n + 1, n + 2, n + 3));
    }
  const s = new ye();
  return (s.setAttribute('position', new re(t, 3)), s.setIndex(o), or.set(e, s), s);
}
const { smoothstep: gs } = ie,
  _l = [0.372, 0.147, 0.51];
function h4(e) {
  let t = !1;
  function o(a, i, n, r) {
    const p = {};
    for (const [l, d] of Object.entries(r)) p[l] = { value: d };
    const f = new Me({
      name: a,
      uniforms: p,
      vertexShader: i,
      fragmentShader: n,
      side: Ie,
      transparent: !0,
      depthWrite: !1,
      premultipliedAlpha: !0,
    });
    return ((f.forceSinglePass = !0), f);
  }
  function c(a, i, n, r, p, f, l, d) {
    const h = o(i, r, p, f),
      m = h.uniforms,
      u = new Te(n, h);
    (u.position.set(a.x, 0.049, a.z),
      (u.name = i),
      (u.renderOrder = 6),
      (u.frustumCulled = !1),
      e.scene.add(u));
    let v = 0;
    return (
      e.add({
        update(g) {
          return ((v += g), v >= l ? !1 : (d(m, v / l, v, u), !0));
        },
        dispose() {
          (u.removeFromParent(), h.dispose());
        },
      }),
      u
    );
  }
  function s(a, i, n, r, p, f, l, d) {
    const h = { mode: i, clock: 0, progress: 0, width: p, radius: r, tint: new et(...f), opacity: 0 },
      m =
        i === 0 || i === 3 ? 'cinder-qi/strokes' : 'Five Venoms / ' + ['', 'wake', 'spray', '', 'miasma'][i];
    return c(a, m, Ul(n), Vl, Cl, h, l, (u, v, g, y) => {
      ((u.clock.value = g), (u.progress.value = v), d(u, v, g, y));
    });
  }
  return {
    warmSilk(a) {
      (a && p4(e, a),
        !t &&
          (c4(e),
          e.keepMesh(Il, o('Five Venoms / web', Rl, Tl, { duration: 1, time: 0 })),
          e.keepMesh(
            Ul(3),
            o('cinder-qi/strokes', Vl, Cl, {
              mode: 0,
              clock: 0,
              progress: 0,
              width: 1,
              radius: 1,
              tint: new et(...xn),
              opacity: 0,
            }),
          ),
          (t = !0)));
    },
    web(a, i, n) {
      c(a, 'Five Venoms / web', Il, Rl, Tl, { duration: n, time: 0 }, n, (p, f, l) => {
        p.time.value = l;
      }).scale.set(i, 1, i);
    },
    bloom: (a, i, n) => u4(e, a, i, n),
    swallowtails: d4,
    miasma(a, i, n) {
      return s(a, 4, e.budget < 0.5 ? 4 : 9, i, 0.717, xn, n, (r, p, f) => {
        ((r.radius.value = i * gs(f, 0, 0.68)),
          (r.opacity.value = 0.92 * gs(f, 0, 0.42) * (1 - gs(p, 0.73, 1))));
      });
    },
    ring(a, { r0: i, r1: n, color: r, dur: p, width: f, ease: l = 2.5 }) {
      return s(a, 1, 3, i, f, r[2] > r[1] ? _l : xn, p, (d, h) => {
        ((d.radius.value = n + (i - n) * (1 - h) ** l),
          (d.width.value = f * (1.42 + 1.69 * h)),
          (d.opacity.value = 1.97 * (1 - h)));
      });
    },
    dome(a, { r0: i, r1: n, dur: r, squash: p = 0.8 }) {
      return s(a, 2, 9, i, p * 0.54, _l, r, (f, l) => {
        ((f.radius.value = n + (i - n) * (1 - l) ** 3), (f.opacity.value = 0.93 * (1 - l)));
      });
    },
    release(a, i, n, r) {
      const p = i === 5,
        f = i === 4,
        l = i === 0 ? 0.92 : f ? 1.89 : 1.31,
        d = (a.live ? 1 : 0.48) * (i === 0 ? 0.64 : 1),
        h = n == null ? void 0 : n.dir,
        m = s(
          a.pos,
          p ? 3 : 0,
          p ? 4 : 3,
          l,
          p ? 0.18 : 0.212,
          xn,
          p ? 0.52 : f ? 0.81 : 0.435,
          (u, v, g, y) => {
            (p
              ? r
                ? (u.radius.value = Math.min(g, 0.17) * 42)
                : g < 0.234 &&
                  h &&
                  (u.radius.value = Math.max(
                    0,
                    (a.pos.x - y.position.x) * h.x + (a.pos.z - y.position.z) * h.z,
                  ))
              : (u.radius.value = l * (0.62 + 0.74 * v)),
              (u.opacity.value = 1.28 * d * (p ? 1 - gs(v, 0.15, 1) : Math.sin(Math.PI * v))));
          },
        );
      m.rotation.y = h ? Math.atan2(h.x, h.z) : a.facing;
    },
  };
}
const { cos: ba, sin: Ho, exp: m4 } = Math,
  ka = [1.72, 3.34, 0.75],
  pn = [0.36, 2.75, 0.22],
  ar = [0.92, 0.62, 1.53],
  v4 = [0.012, 0.006, 0.023],
  Nl = [0.55, 0.084, 0.83];
function g4(e) {
  const { t, pulseAge: o, local: c, final: s, fade: a } = e;
  if (!e.opened) {
    const h = $e(-0.1, 0, t);
    for (const m of [-1, 1])
      (e.arc(1.9 * m, 0.084, 2.97, 0.41 * m, 1.1, 2.8, 0.31 * m, 1.37, 0.42, 0.121, pn, 0.54 + h * 0.41),
        e.arc(2.5 * m, 0.09, 4.28, m, 0.094, 3.29, m * (1 - h), 0.56 * h, 4.38, 0.109, ar, 0.84));
    return;
  }
  const i = 1 - $e(0.56, 1.26, t),
    n = s ? 0 : $e(4.98, 5.6, t),
    r = i * $e(0, 0.66, t) + n,
    p = m4(-8 * o),
    f = s ? p : 0,
    l = s ? 1 - $e(0, 0.71, o) : 0,
    d = c ? 8 : 4;
  if (!c && !s) {
    const h = $e(0.23, 0.97, t);
    e.arc(0, 0.15, -2.16, 0, 2.48, 0, 0, 0.67, 1.83, 0.94, pn, 1.35 * h, 2);
    for (let m = 0; m < 8; m++) {
      const u = ((m + 0.5) * lt) / 8,
        v = ba(u),
        g = Ho(u),
        y = 0.47 + 0.46 * Ho(t * 8.2 + m * 3.1);
      e.arc(
        0.38 * v,
        0.87 * h,
        0.38 * g,
        2.48 * v,
        4.16 * h,
        2.48 * g,
        3.93 * v,
        0.12 + y * h,
        3.93 * g,
        0.119,
        ka,
        h * 1.39,
        2,
        0.3,
      );
    }
  }
  for (let h = 0; h < d; h++) {
    const m = ((h + 0.5) * lt) / d,
      u = ba(m),
      v = Ho(m),
      g = s ? 4.96 : 4.15,
      y = s ? (0.38 + 0.94 * f) * a : 0.15 + 0.48 * r + 0.38 * p;
    e.arc(
      0.17 * u,
      0.079,
      0.17 * v,
      2 * u - v * 0.15,
      0.12,
      2 * v + u * 0.15,
      g * u,
      0.084,
      g * v,
      0.059,
      ka,
      y,
    );
    const b = m + lt / d,
      w = ba((m + b) * 0.5),
      k = Ho((m + b) * 0.5);
    for (let z = 0; z < (c ? 3 : 1); z++) {
      const x = g * (0.94 - 0.24 * z),
        M = 0.084 + 0.73 * r;
      if (
        (e.arc(
          x * u,
          0.088,
          x * v,
          x * 0.57 * w,
          M,
          x * 0.57 * k,
          x * ba(b),
          0.088,
          x * Ho(b),
          0.049,
          s ? ar : pn,
          y * 1.39,
        ),
        c)
      ) {
        const P = x * 0.735;
        e.arc(
          (P - 0.21) * w,
          M * 0.5 + 0.07,
          (P - 0.21) * k,
          P * w,
          M * 0.5 + 0.16,
          P * k,
          (P + 0.22) * w,
          M * 0.5 + 0.06,
          (P + 0.22) * k,
          0.096,
          ka,
          y + 0.16 * a,
          2,
          0.28,
        );
      }
    }
    if (s) {
      const z = u * 3.53 - v,
        x = v * 3.53 + u;
      if (
        (e.arc(
          0.37 * u,
          0.087,
          0.37 * v,
          2.28 * u + v * 0.87,
          0.09,
          2.28 * v - u * 0.87,
          z,
          0.095,
          x,
          0.46,
          v4,
          1.31 * a,
          2,
        ),
        e.arc(z, 0.096, x, u * 4.92, 0.11, v * 4.92, g * u, 0.099, g * v, 0.23, Nl, 0.61 * a, 2),
        l > 0)
      ) {
        const M = (h % 2 ? 4.3 : 3.18) * l;
        (e.arc(
          0.4 * u,
          0.25,
          0.4 * v,
          u * 3.1 - v,
          M * 1.58,
          v * 3.1 + u,
          g * u,
          0.19,
          g * v,
          0.32,
          pn,
          0.74 * l + 1.05 * f,
          0,
          0.81,
        ),
          e.arc(
            z,
            0.14,
            x,
            z * 0.83,
            M * 0.85,
            x * 0.83,
            u * 2.18,
            M,
            v * 2.18,
            0.318,
            ka,
            0.57 * l + f * 0.93,
            2,
            0.82,
          ));
      }
    } else {
      const x = 0.76 + (1 - r) * 2.6,
        M = 0.44 + 2.77 * r;
      (e.arc(
        u * g,
        0.079,
        v * g,
        2.73 * u - 1.71 * v,
        0.28,
        2.73 * v + 1.71 * u,
        u * x,
        M,
        v * x,
        0.156,
        h % 2 ? ar : pn,
        0.93 * r + 0.31 * p,
        0,
        0.65,
      ),
        e.arc(
          u * x,
          M,
          v * x,
          0.63 * u - v * 0.54,
          M + 0.85,
          0.63 * v + u * 0.54,
          0.34 * u,
          0.33,
          0.34 * v,
          0.086,
          ka,
          r * 0.87,
        ));
    }
  }
  if (!(!c || !s))
    for (let h = 0; h < (e.full ? 24 : 14); h++) {
      const m = Math.min(1, o / (0.92 + 0.073 * (h % 7))),
        u = h * 2.399,
        v = 0.8 + (0.54 + 0.41 * Ho(h * 8.11)) * (1 + 3.28 * m),
        g = ba(u),
        y = Ho(u),
        b = 0.111 + (1 - m) * (1.63 + ((h % 6) + 3.9) * m),
        w = 0.34 + 0.29 * ba(4.71 * h + m);
      e.arc(
        g * v,
        b,
        y * v,
        g * (v + 0.25),
        b + w,
        y * (v + 0.25),
        g * (v + 0.46),
        b + w * (1 - m),
        y * (v + 0.46),
        0.184,
        h % 3 ? ka : Nl,
        (0.31 + 0.88 * (1 - m)) * a,
        2,
        1.31 * (1 - m),
      );
    }
}
const y4 = { rise: 1.25, life: 8.6, hold: 8.14, color: 10157911, draw: g4 },
  { cos: ys, sin: un, exp: Ol } = Math,
  ws = [0.59, 2.96, 0.162],
  xs = [1.93, 3.45, 0.51],
  Wl = [1.19, 0.29, 1.56],
  w4 = [0.032, 0.007, 0.071],
  x4 = [0.074, 0.87, 0.218];
function b4(e) {
  const { t, index: o, final: c, local: s, full: a, fade: i, pulseAge: n } = e,
    r = c ? 0 : $e(1.81, 2.27, t),
    p = $e(-0.15, 0.45, t),
    f = c ? Ol(-12 * n) : 0,
    l = c ? 1 - $e(0.07, 0.84, n) : 0,
    d = c ? $e(0.2, 0.95, n) : 0;
  for (let h = 0; h < 5; h++) {
    const m = h * lt * 0.4,
      u = ys(m),
      v = un(m),
      g = o === h ? Ol(-7 * n) : 0,
      y = !c && o + 1 === h,
      b = p * (1 - d),
      w = (0.24 + 0.22 * b + 0.46 * g + 0.91 * f) * i,
      k = l * (2.96 + 0.61 * un(h * 7.11)) + 0.65 * g,
      z = 5.76 + 0.66 * f,
      x = r * 0.91;
    if (c) {
      e.arc(
        0.48 * u,
        0.071,
        0.48 * v,
        4.41 * u + v,
        0.083,
        4.41 * v - u,
        6.1 * u,
        0.084,
        6.1 * v,
        0.97,
        w4,
        1.35 * i,
        2,
      );
      const M = m + lt * 0.4;
      e.arc(
        5.46 * u,
        0.101,
        5.46 * v,
        0.12 * u,
        0.116,
        0.12 * v,
        5.46 * ys(M),
        0.102,
        5.46 * un(M),
        0.063,
        x4,
        0.74 * i,
      );
    } else {
      const M = (1 - p) * 4.18 + 1.9;
      (e.arc(
        6.36 * u,
        0.088,
        6.36 * v,
        5.1 * u - 2.21 * v,
        0.12,
        5.1 * v + 2.21 * u,
        u * M,
        0.24 + 1.19 * p,
        v * M,
        0.126,
        ws,
        0.19 + 0.62 * (1 - p) + 0.29 * r,
        0,
        0.48,
      ),
        y &&
          e.arc(
            6.21 * u,
            0.22,
            6.21 * v,
            4.68 * u + 0.8 * v,
            2.17,
            4.68 * v - 0.8 * u,
            0.49 * u,
            0.21,
            0.49 * v,
            0.12,
            xs,
            0.76,
          ));
    }
    for (const M of [-1, 1]) {
      const P = z - 1.42 * x,
        S = M * (1.71 + l * 0.91),
        $ = u * P + v * x,
        A = v * P - u * x;
      if (
        (e.arc(
          0.66 * u,
          0.12,
          0.66 * v,
          3.91 * u + S * v,
          0.21 + k * 1.84,
          3.91 * v - S * u,
          $,
          0.11 + k,
          A,
          c ? 0.21 : 0.104,
          M < 0 ? ws : Wl,
          w,
          0,
          0.4 * l,
        ),
        s &&
          c &&
          e.arc(
            $,
            k + 0.12,
            A,
            $ - 0.98 * u + M * v,
            k + 0.83 * l,
            A - 0.98 * v - M * u,
            u * 4.24,
            0.16,
            v * 4.24,
            0.41,
            M < 0 ? xs : ws,
            w * l,
            2,
            0.81,
          ),
        s)
      )
        for (let F = 0; F < (a ? 4 : 3); F++) {
          const j = 1.32 + F * 0.88 + (0.7 * (1 - p) - 0.54 * r),
            q = 0.14 + k * j * 0.2,
            L = M * (0.54 + 0.22 * un(j) + 0.62 * l);
          e.arc(
            j * u,
            q,
            j * v,
            (j + 0.83) * u + L * v,
            q + 0.22 * b,
            (j + 0.83) * v - L * u,
            (j + 0.64) * u + 1.13 * L * v,
            q + 0.34 * l,
            (j + 0.64) * v - 1.13 * L * u,
            0.224,
            F % 2 ? ws : xs,
            w * (0.31 + 0.67 * b + 0.54 * l),
            2,
            0.36 + l * 0.86,
          );
        }
    }
  }
  if (!(!c || !s))
    for (let h = 0; h < (a ? 35 : 17); h++) {
      const m = Math.min(1, n / (1.07 + 0.167 * (h % 4))),
        u = h * 2.4 + 0.27 * m,
        v = (2.1 + 3.36 * m) * (0.72 + 0.39 * ys(h * 4.18)),
        g = ys(u),
        y = un(u),
        b = 0.091 + (1 - m) * (1.23 + ((h % 4) + 5) * m);
      e.arc(
        v * g,
        b,
        v * y,
        (v + 0.26) * g,
        b + 0.24 * (1 - m),
        (v + 0.26) * y,
        (v + 0.38) * g,
        b + 0.36 * (1 - m),
        (v + 0.38) * y,
        0.176,
        h % 4 ? xs : Wl,
        (0.31 + 0.76 * (1 - m)) * i,
        2,
        (1 - m) * (4 * h + n * 4.21),
      );
    }
}
const k4 = { rise: 0.45, life: 7.85, hold: 4.74, color: 11533139, draw: b4 },
  Rs = new Map();
function M4(e, t, o) {
  const c = Rc[e][t];
  if (!c) return;
  const s = e + '/' + o + '/' + t;
  return (Rs.has(s) || Rs.set(s, c(o)), Rs.get(s));
}
function z4(e, t) {
  Cf(
    e,
    t,
    [...(e === 'co' ? ['snakehead'] : ['hook', 'pincer', 'dart']), ...Object.keys(Rc[e])],
    Rs,
    e + '/' + t + '/',
  );
}
const Ur = [0.208, 0.053, 0.289],
  S4 = [0.135, 0.32, 0.039],
  P4 = [0.126, 0.056, 0.172],
  A4 = { plain: Ji, inst: Ji, wings: Ji, gloss: Ih, spirit: Ch, pool: _h, seal: Nh, slash: Oh },
  nr = new WeakMap();
function $4(e) {
  if (!nr.has(e)) {
    const t = {};
    for (const [c, s] of Object.entries(e)) {
      const a = s.clone();
      ((a.name = 'Five Venoms / ' + c),
        (a.fragmentShader = A4[c]),
        c === 'inst' && (a.defines.CINDER_LIMBS = 1),
        (c === 'pool' || c === 'seal' || c === 'slash') &&
          ((a.premultipliedAlpha = !0), (a.forceSinglePass = !0)),
        (t[c] = a));
    }
    const o = (t.inst ?? t.gloss).clone();
    if (
      ((o.name = 'Five Venoms / clear drops'),
      (o.fragmentShader = Uh),
      (o.transparent = !0),
      (o.depthWrite = !1),
      t.gloss && (o.defines.BLADE_LIQUID = 1),
      (t.liquid = o),
      t.plain)
    ) {
      const c = (t.cobra = t.plain.clone());
      ((c.defines.VENOM_COBRA = 1), (c.transparent = !0));
    }
    nr.set(e, t);
  }
  return nr.get(e);
}
function sr(e, t, o) {
  return {
    emit(c, s, a, i, n, r, p, f, l, d, h, m = 1, ...u) {
      const v = t ? 0.94 : 0.67;
      e.emit(c, s, a, i, n, r, p, f * v, l * v, t ? S4 : Ys, t ? P4 : Ur, m * o, ...u);
    },
  };
}
function F4(e) {
  Lo(e, { ngudoc: y4, ngudocDao: k4 });
  const t = h4(e);
  return {
    ...t,
    materials: $4,
    sculpture: M4,
    cobra: Vh,
    prepare: z4,
    moths: (...o) => f4(e, ...o),
    filaments: (o, c) => i4(e, o, c),
    get time() {
      return e.time;
    },
    add: (o) => e.add(o),
    sparks: sr(e.sparks, !1, 0.69),
    smoke: sr(e.smoke, !0, 0.52),
    spray: sr(e.sparks, !1, 0.247),
    rocks: e.shaolin.rocks,
    dust: e.shaolin.dust,
    flash(o, c, s, a, i) {
      e.flash(o, 10087746, s * 0.37, a, i);
    },
    burst(o, c) {
      e.burst(o, { ...c, c0: Ys, c1: Ur, size: c.size * 0.65 });
    },
    glow(o, c) {
      e.glow(o, { ...c, c0: Ys, c1: Ur, size: c.size * 0.79, a: c.a * 0.65 });
    },
    crack(o, { r: c, dur: s }) {
      t.web(o, c, s);
    },
  };
}
const Kt = [2.3, 1.11, 0.21],
  jn = [0.82, 0.26, 0.045],
  _r = [0.016, 0.012, 0.021],
  Ks = [3.3, 2.28, 0.82];
function Oc({ line: e, u: t, local: o, ground: c }) {
  for (let s = 0; s < (o ? 8 : 4); s++) {
    const a = s * 2.4;
    for (let i = 0; i < 5; i++) {
      const n = (t + 0.06 * i) % 1,
        r = 3.57 * (1 - n) + 0.27,
        p = a + n;
      e(3, 0.089, i ? Kt : c, te(Re * n), (f, l) => {
        f.set(fe(p) * r, n * n * 1.9 + l * 0.24, r * te(p));
      });
    }
  }
}
const j4 = {
    color: 16760662,
    decay: 0.21,
    intro: Oc,
    draw(e) {
      const { line: t, u: o, h: c, full: s, local: a, mark: i } = e,
        n = c < 0,
        r = n ? 0 : Dt(-c * 7),
        p = a ? 12 : 6,
        f = n ? o : 1 - Oe(c, 0.09, 0.72);
      if (f > 0) {
        const l = n ? 2.9 * (1 - o * o) : 0,
          d = n ? 2.8 + o * 0.6 : 3.4 + 1.77 * Oe(c, 0, 0.62);
        for (let h = 0; h < (s ? 4 : 2); h++) {
          const m = h < 2,
            u = d * (m ? 1 : 0.67),
            v = l + (m ? 0 : 4.43) + h * 0.134;
          t(48, h % 2 ? 0.056 : 0.155, h % 2 ? Ks : Kt, f * 0.64 + r * 0.93, (g, y) => {
            const b = lt * y;
            g.set(u * fe(b), v + 0.061 * fe(b * p), u * te(b));
          });
        }
        for (let h = 0; h < p; h++) {
          const m = (lt * h) / p;
          for (const v of [-1, 1])
            (t(8, 0.117, Kt, f * 0.63 + r * 0.49, (g, y) => {
              const b = m + v * 0.246 * y,
                w = d * (0.66 - 0.38 * Oe(y, 0, 1));
              g.set(w * fe(b), l + 4.61 + 1.28 * y, w * te(b));
            }),
              t(8, 0.14, Kt, f * 0.75 + r * 0.59, (g, y) => {
                const b = m + v * 0.21 * (1 - y),
                  w = d * (1 - 0.26 * Math.sqrt(y));
                g.set(w * fe(b), l + 1.68 * y, w * te(b));
              }));
          const u = n ? 5.94 - 2 * o : 3.94 + 1.79 * Oe(c, 0, 0.4);
          (t(10, 0.33, jn, f + 0.62 * r, (v, g) => {
            const y = u + 0.17 * te(g * 7 + m),
              b = m + 0.64 * g,
              w = n ? o * 2.7 : 2.2 + we(h) * 2.4;
            v.set(y * fe(b), w * g, y * te(b));
          }),
            n ||
              t(9, 0.18, Ks, r * 1.26, (v, g) => {
                const y = 3.4 + 2.52 * g;
                v.set(y * fe(m), g * (0.5 + 1.9 * we(h)), y * te(m));
              }));
        }
      }
      if (i)
        for (let l = 0; l < p; l++) {
          const d = (lt * l) / p;
          for (const h of [-1, 1]) {
            const m = (u, v) => {
              const g = d + h * 0.217 * te(Re * v),
                y = 2.18 + 3.59 * v;
              u.set(fe(g) * y, 0, te(g) * y);
            };
            (t(8, 0.28, _r, 0.8, m, !0), t(8, 0.113, Kt, 0.22 + 0.96 * r, m, !0));
          }
          t(
            8,
            0.158,
            jn,
            0.52 + r,
            (h, m) => {
              const u = d + (m - 0.5) * 0.49,
                v = 3.22 + 0.071 * te(8 * m + l);
              h.set(fe(u) * v, 0, te(u) * v);
            },
            !0,
          );
        }
      Ot(e, 6, Kt, 0.83);
    },
  },
  q4 = {
    color: 16757571,
    decay: 0.24,
    intro: Oc,
    draw(e) {
      const { t, h: o, full: c, local: s, line: a, u: i, mark: n } = e;
      if (o < 0) {
        const r = Oe(i, 0.77, 1),
          p = s ? 6 : 2;
        for (let f = 0; f < p; f++) {
          const l = f % 2 ? 1 : -1,
            d = (t * 1.32 + 0.3 * Math.floor(f / 2)) % 1,
            h = -6.37 + 10.68 * d,
            m = (u, v) => {
              const g = l * (2.91 - (1.62 + r) * v * v);
              u.set(g, (1.7 + r * 3.2) * v * v, h * (1 - v * 0.92) + 0.33 * te(v * Re));
            };
          a(12, 0.119, jn, 0.68 + r * 0.49, m);
          for (let u = 0; u < 8; u++) {
            const v = (u + ((t * 7) % 1)) / 9;
            a(3, 0.091, Kt, te(d * Re) * (0.56 + 0.7 * r), (g, y) => m(g, v + y * 0.089));
          }
        }
        if (r > 0)
          for (let f = 0; f < 4; f++)
            a(12, 0.14, Ks, r * 0.83, (l, d) => {
              const h = f - 1.5;
              l.set(h * (1.4 - d * 0.44), d * 6.25, 0.41 + d * 0.32);
            });
      } else {
        const r = Dt(-o * 6.3),
          p = 1 - Oe(o, 0.07, 0.62);
        for (let f = 0; f < 4; f++) {
          const l = (f - 1.5) * 1.28,
            d = 1.11 - 0.27 * Math.abs(f - 1.5);
          if (n) {
            const h = (m, u) => {
              const v = lt * u,
                g = 0.55 + 0.062 * te(5 * v + f) + 0.045 * fe(7 * v);
              m.set(l + g * fe(v), 0, d + 1.51 * g * te(v));
            };
            (a(21, 0.67, _r, 0.86, h, !0), a(21, 0.159, Kt, 0.3 + 1.52 * r, h, !0));
          }
          for (const h of [-1, 1]) {
            const m = (h < 0 ? 5.65 : 2.68) * (0.76 + 0.24 * we(6 * f + h)),
              u = (v, g) => {
                const y = (g * 0.13 + 0.036) * te(17 * g + f);
                v.set(l + y + g * g * (l * 0.31), 0, d + h * (0.64 + g * m));
              };
            (n && (a(13, 0.27, _r, 0.86, u, !0), a(13, 0.098, jn, 0.64 + 1.51 * r, u, !0)),
              p > 0 &&
                (a(9, 0.179, Ks, p * (0.42 + r), (v, g) => {
                  (u(v, g), (v.y = g * (1.43 + 2.91 * te(o * 4.9))));
                }),
                a(13, 0.42, Kt, p * (0.36 + 0.87 * r), (v, g) => {
                  v.set(l * (1 + 0.27 * g), g * (4.1 + we(15 - f) * 2.78), d + h * (0.68 + 0.45 * g));
                })));
          }
        }
        if (p > 0)
          for (let f = 0; f < (c ? 24 : 9); f++) {
            const l = f % 2 ? -1 : 1,
              d = we(28 + f);
            a(5, 0.23, jn, p + 0.44 * r, (h, m) => {
              const u = we(f + 5);
              h.set(l * (1.45 + 1.49 * m), m * (1.38 + u * 3.86), -5.1 + 8.67 * d + (d - 0.5) * m);
            });
          }
      }
      Ot(e, 2.96, Kt, 1.15);
    },
  },
  L4 = `
  #include <skinning_pars_vertex>
  varying vec3 local,viewN,eye,dye;
  varying vec2 atlas;
  varying float height;
  uniform float staffIndex,handIndex,swing;
  void main(){
    local=position;
    atlas=uv;
    vec3 transformed=position,objectNormal=normal;
    #ifdef USE_SKINNING
      // The regular staff is part of the cloth draw. Leave the live
      // mesh and skin intact and draw a ringed pilgrim's staff instead.
      if(abs(skinIndex.x-staffIndex)<.01||abs(skinIndex.x-handIndex)<.01){
        gl_Position=vec4(0.,0.,2.,1.);
        return;
      }
      dye=color.rgb;
      // Roll the remaining wrist into the heel of the raised palm.
      if(abs(skinIndex.y-handIndex)<.01){
        vec3 wrist=vec3(.220786,-.180338,0.);
        vec3 d=transformed-wrist;
        d.xz*=1.-.55*smoothstep(-.046,.022,-d.y);
        dye*=1.-.63*smoothstep(-.057,-.016,-d.y);
        d.y=max(d.y,-.016);
        transformed=wrist+d*(1.-smoothstep(.025,.053,-position.y+wrist.y));
      }
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <skinning_vertex>
    #else
      #ifndef VOW
        transformed.y*=1.-.724*swing*step(position.y,0.);
      #endif
      dye=vec3(1.);
    #endif
    vec4 world=modelMatrix*vec4(transformed,1.);
    vec4 mv=viewMatrix*world;
    height=world.y;
    viewN=normalize(normalMatrix*objectNormal);
    eye=-mv.xyz;
    gl_Position=projectionMatrix*mv;
  }
`,
  Qa = `
  uniform float clock,flare,departure,base;
  ${me}
  const vec3 amber=vec3(1.31,.535,.109);
  const vec3 ivory=vec3(1.88,1.22,.543);
  float shine(float h){
    float age=mod(max(0.,clock-.38),3.18);
    float d=(h-base)*.123-age*.94;
    return (1.-smoothstep(.0,.158,abs(d)))*smoothstep(.0,.14,age);
  }
`,
  T4 = `
  ${Qa}
  varying vec3 local,viewN,eye,dye;
  varying vec2 atlas;
  varying float height;
  uniform sampler2D cloth;
  void main(){
    if(height<.009)discard;
    vec3 n=normalize(viewN),v=normalize(eye);
    if(!gl_FrontFacing)n=-n;
    vec2 p=local.xy+local.z*vec2(.55,.71);
    float leaf=fbm(p*21.);
    float grit=vnoise(p*184.);
    float h=clamp((height-base)*.123,0.,1.);
    float mist=fbm(p*vec2(8.,4.3)-vec2(.0,.74)*clock);
    float life=.69*h+.23*mist+.08*leaf-departure*1.16;
    float ash=smoothstep(.0,.12,life)*smoothstep(.0,.37,height);
    if(ash<.018)discard;
    float burn=1.-smoothstep(.0,.148,life);
    float pulse=shine(height);
    float seam=1.-smoothstep(.001,.012+fwidth(leaf)*.55,abs(leaf-.491));
    float gilding=seam*smoothstep(.41,.76,grit+.27*mist);
    float cavity=1.,polish=.91,face=0.,jewel=0.;
    vec3 bronze=mix(vec3(.129,.047,.018),vec3(.416,.193,.053),smoothstep(.12,.81,leaf));
    #ifdef ROBE
      vec3 texel=texture2D(cloth,atlas).rgb*clamp(dye,.0,1.15);
      float luma=dot(texel,vec3(.32,.57,.11));
      float values=pow(max(.0,luma),.54);
      // Keep the relief of the original sculpt, including the brows and
      // garment embroidery. Pull the robe into the shadow of the face.
      face=smoothstep(.552,.647,local.y)*(1.-smoothstep(.093,.125,abs(local.x)));
      cavity=smoothstep(.005,.21,luma);
      float vermilion=smoothstep(.031,.19,texel.r-texel.g*2.12)*(1.-face);
      bronze=mix(vec3(.728,.339,.078),vec3(.459,.091,.025),vermilion);
      bronze*=.042+values*1.48;
      bronze*=.72+.28*cavity;
      bronze*=1.-.46*smoothstep(.06,.32,local.x)*(1.-face);
      polish=.13+.64*cavity;
      vec3 dx=dFdx(eye),dy=dFdy(eye);
      vec3 u=cross(dy,n),w=cross(n,dx);
      float area=dot(dx,u);
      vec3 chisel=(dFdx(values)*u+dFdy(values)*w)*sign(area)/max(.0000001,abs(area));
      n=normalize(n+clamp(chisel*.002,-.145,.145));
      vec2 eyePos=vec2(abs(local.x)-.033,local.y-.670);
      eyePos.y-=eyePos.x*.126;
      float gaze=1.-smoothstep(.5,1.26,length(eyePos*vec2(78.,455.)));
      float urna=1.-smoothstep(.003,.0056,length(vec2(local.x,local.y-.71)));
      jewel=(gaze+urna)*smoothstep(.081,.098,local.z);
    #endif
    vec3 key=normalize(vec3(-.56,.81,.54));
    float ndl=smoothstep(-.26,.97,dot(n,key));
    float spec=pow(max(.0,dot(n,normalize(key+v))),31.);
    float fres=pow(1.-clamp(dot(n,v),.0,1.),2.43);
    float back=pow(max(.0,dot(n,normalize(vec3(.79,.47,-.33)))),3.);
    float edge=.62*fres+.69*back;
    vec3 color=bronze*(.14+.85*ndl+.17*leaf+.072*grit);
    color+=ivory*(.68*spec*polish+edge*(.16+.61*cavity));
    color+=amber*gilding*(.145+1.13*flare+.85*pulse)*(1.-.85*face);
    color+=ivory*(burn*.92+flare*(.055+.4*edge)+pulse*(.119+.38*edge)+jewel*1.76);
    float veil=mix(.09,.84,smoothstep(.14,.87,h));
    float alpha=veil+.145*fres+.102*face+.092*mist+.09*flare;
    #ifndef ROBE
      alpha=.86+.13*fres;
      #ifdef VOW
        color=vec3(.526,.241,.067)*(.39+.87*ndl+.157*grit)+ivory*(edge*.93+.427*spec+.152*pulse);
      #else
      // Dark patinated bronze between the collars and a small live coal.
      float jewelGlow=(1.-smoothstep(.032,.067,length(local-vec3(0.,1.119,0.))));
      float inlay=smoothstep(.77,.95,sin(214.*local.y))*smoothstep(.18,.51,abs(local.y));
      color+=ivory*(.014+.21*polish*grit*ndl+inlay*.068);
      color+=ivory*jewelGlow*(1.24+.38*sin(clock*4.2)+.84*flare);
      #endif
    #endif
    alpha*=ash*smoothstep(.01,.19,clock)*(1.-smoothstep(.57,1.,departure));
    if(alpha<.033)discard;
    gl_FragColor=vec4(color,min(.97,alpha));
  }
`;
function _n(e, t = !1) {
  const o = new Me({
    name: t ? 'Arhat / gold leaf' : 'Arhat / cast bronze',
    uniforms: e,
    defines: t ? { ROBE: 1 } : {},
    vertexColors: t,
    transparent: !0,
    side: t ? Ie : ti,
    depthWrite: !0,
    vertexShader: L4,
    fragmentShader: T4,
  });
  return ((o.forceSinglePass = !0), o);
}
const R4 = `
  varying vec2 track;
  uniform float clock;
  void main(){
    track=vec2(uv.x,(clock-uv.y)/.186);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`,
  V4 = `
  ${Qa}
  varying vec2 track;
  void main(){
    float u=track.x,t=track.y;
    float n=vnoise(vec2(u*8.,t*1.57+clock));
    float s=u+.087*(n-.44);
    float grain=vnoise(vec2(s*67.,t*1.7));
    float trace=exp(-abs(s-.874)*92.)+.52*exp(-abs(s-.748)*115.);
    float a=smoothstep(.0,.58,u)*(1.-smoothstep(.76,1.,u))*(1.-smoothstep(.05,1.,t));
    float ash=(.045+.34*grain*grain)*n;
    gl_FragColor=vec4((ivory*trace*.76+amber*ash)*a,a*(.23*trace+ash));
  }
`;
function C4(e, t) {
  const o = new Vt(1, 1, 1, 23),
    { position: c, uv: s } = o.attributes;
  (c.setUsage(Rt), s.setUsage(Rt));
  const a = e(t, 'stroke', o, R4, V4, 14);
  a.visible = !1;
  const i = new B();
  let n = 0,
    r = null;
  return {
    update(p, f) {
      const l = p.sw;
      if ((l !== r && ((n = 0), (r = l)), l && l.t > 0.094 && l.t < 0.295)) {
        (c.array.copyWithin(6, 0), s.array.copyWithin(4, 0));
        for (let d = 0; d < 2; d++)
          (i
            .set(0, d ? 1.32 : 0.04, 0)
            .multiply(f.scale)
            .applyQuaternion(f.quaternion)
            .add(f.position),
            c.setXYZ(d, i.x, i.y, i.z),
            s.setXY(d, d, p.t));
        ((n = Math.min(24, n + 1)), (c.needsUpdate = s.needsUpdate = !0));
      }
      for (; n > 1 && p.t - s.getY((n - 2) * 2) > 0.186;) n--;
      ((a.visible = n > 1), o.setDrawRange(0, 6 * Math.max(0, n - 1)));
    },
    dispose() {
      o.dispose();
    },
  };
}
function I4(e) {
  const t = [],
    o = [];
  for (let s = 0; s < e; s++) {
    const a = 4 * s;
    (t.push(-1, -1, s, 1, -1, s, 1, 1, s, -1, 1, s), o.push(a, a + 1, a + 2, a, a + 2, a + 3));
  }
  const c = new ye();
  return (c.setAttribute('position', new re(t, 3)), c.setIndex(o), c);
}
const U4 = `
  uniform float clock,flare,departure;
  varying vec2 corner;
  varying float glint,fade;
  void main(){
    float i=position.z;
    float m=fract(39.902*i+.19);
    float k=fract(1.618*i);
    float f=fract(k+clock*(.172+.21*m));
    float y=.01+2.1*f+.41*departure+.219*flare;
    float a=i*3.74+clock*(.94+m)+sin(4.3*f+m*13.)*.61;
    float r=.37+.61*m+.21*sin(2.9*a+i)+.26*flare+.38*departure;
    float tilt=8.6*clock+i;
    float spin=tilt*(.51+.38*k);
    float glimmer=sin(tilt);
    glint=pow(abs(glimmer),5.);
    fade=smoothstep(.03,.42,clock)*sin(3.14159*f)*(1.-smoothstep(.48,1.,departure));
    corner=position.xy;
    vec2 card=corner*vec2(.009+.004*m,.014+.008*m)*(.64+.31*glint+.63*flare);
    card.x*=glimmer;
    vec3 p=vec3(cos(a)*r,y,sin(a)*r-.08);
    vec4 mv=modelViewMatrix*vec4(p,1.);
    mv.xy+=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*card;
    gl_Position=projectionMatrix*mv;
  }
`,
  _4 = `
  varying vec2 corner;
  varying float glint,fade;
  void main(){
    float cut=1.-smoothstep(.57,1.52,abs(corner.x)+.6*abs(corner.y));
    float a=fade*cut;
    gl_FragColor=vec4(vec3(1.37,.751,.197)*(.51+2.56*glint)*a,.41*a);
  }
`,
  { smoothstep: N4 } = ie,
  O4 = `
  varying vec2 point;
  void main(){
    point=position.xy;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`,
  W4 = `
  ${Qa}
  varying vec2 point;
  const float tau=6.2831853;
  float rule(float r,float center,float width){
    return 1.-smoothstep(width,width+.0018+fwidth(r)*.7,abs(r-center));
  }
  void main(){
    float r=length(point);
    if(r>.83)discard;
    float a=atan(point.y,point.x);
    float gleam=pow(max(0.,cos(3.*a-clock*2.12)),7.);
    float grit=fbm(point*26.);
    float q=a+.109*clock;
    float petal=pow(abs(cos(q*8.)),.75);
    float scallop=.326+.085*petal;
    float spokes=abs(sin(q*16.));
    float rims=rule(r,.269,.004)+.41*rule(r,.282,.002)+.46*rule(r,.329,.002)
      +rule(r,.446,.005)+rule(r,.461,.002)+.63*rule(r,.514,.004);
    float braid=rule(r,.484+.013*sin(32.*q),.0018)+rule(r,.484-.013*sin(32.*q),.0018);
    float relief=rule(r,scallop,.003)+.43*rule(r,scallop-.022,.0016)
      +.57*rule(r,.411,.016)*smoothstep(.89,.998,spokes);
    float pins=rule(length(vec2(.44*asin(sin(16.*q))/16.,r-.483)),.009,.004);
    float dust=pow(abs(cos(a*36.-clock*1.2)),28.)*rule(r,.669,.0022);
    float gold=(rims+.56*braid+relief*.77+.55*pins+.57*dust)*(.26+grit*.78);
    float wash=(1.-smoothstep(.18,.74,r))*(.37+grit);
    float sun=pow(max(.0,1.-abs(r-.26)*4.),2.42);
    float nimbus=(.032+.076*gleam)*wash+sun*(.118+.16*flare);
    float ring=1.-smoothstep(.498,.55,r);
    // Radial shafts cut through intermittently between the petals.
    float rays=pow(abs(sin(a*16.-clock*.67)),14.)*pow(abs(cos(a*4.+clock*.52)),3.);
    nimbus+=rays*(.208+.62*flare)*smoothstep(.18,.31,r)*(1.-smoothstep(.35,.83,r));
    vec3 col=amber*nimbus+mix(amber,ivory,gleam)*gold*(.54+.39*gleam+.45*flare);
    float edge=smoothstep(.194,.574,clock)*(1.-smoothstep(.29,.96,departure));
    gl_FragColor=vec4(col*edge,(.72*ring+.08*wash+.18*gold)*edge);
  }
`;
function H4(e) {
  const t = [],
    o = [],
    c = e ? 7 : 12,
    s = e ? 4 : 8;
  for (let i = 0; i < 32; i++)
    for (let n = 0; n <= c; n++)
      for (let r = 0; r <= s; r++) {
        const p = t.length / 3;
        if ((t.push((2 * r) / s - 1, n / c, i), n < c && r < s)) {
          const f = p + s + 1;
          o.push(p, f, p + 1, p + 1, f, f + 1);
        }
      }
  const a = new ye();
  return (a.setAttribute('position', new re(t, 3)), a.setIndex(o), a);
}
const D4 = `
  uniform float clock,flare,departure;
  varying vec3 leaf;
  void main(){
    float x=position.x,y=position.y,j=position.z;
    float rank=mod(j,2.);
    float a=j*6.2831853/32.+.113*clock;
    float unfurl=smoothstep(.16+.081*rank,.77+.05*sin(j),clock)*(1.-smoothstep(.38,1.,departure));
    float reach=(.288-.099*rank+.086*flare+.016*sin(5.*a+clock*2.))*unfurl;
    float w=.068*pow(max(0.,sin(3.141593*y)),.75)*(.96-.38*y);
    float u=w*x+(1.-y)*y*.127;
    float r=.435+reach*y;
    float z=-.037*rank-.009-.16*(1.-unfurl)*y+.04*(1.-abs(x))*sin(3.141593*y)-.057*y*y;
    vec3 p=vec3(r*cos(a)-u*sin(a),r*sin(a)+u*cos(a),z);
    leaf=vec3(x,y,j);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`,
  E4 = `
  ${Qa}
  varying vec3 leaf;
  void main(){
    float x=leaf.x,y=leaf.y,j=leaf.z;
    float grit=vnoise(vec2(x*6.+j*31.,y*19.));
    float vein=1.-smoothstep(.0,.15,abs(x));
    float lip=smoothstep(.72,.97,abs(x));
    float relief=.23+.22*x+.28*grit;
    float light=pow(max(0.,sin(j*1.193+clock*1.73)),4.);
    float veinlets=smoothstep(.78,.99,sin(y*44.-abs(x)*6.));
    float a=smoothstep(.06,.22,y)*(1.-smoothstep(.31,.91,departure))*smoothstep(.15,.63,clock);
    float rim=.82*lip+.32*vein+.12*veinlets;
    vec3 col=vec3(.29,.115,.029)*relief+mix(amber,ivory,light)*rim*(.24+.54*light+.52*flare);
    gl_FragColor=vec4(col*a,a*(.69+.27*relief));
  }
`,
  B4 = `
  uniform float clock,flare,departure,sway;
  varying vec3 ribbon;
  varying float height;
  void main(){
    float t=position.x,s=position.y,j=position.z;
    float side=mod(j,2.)*2.-1.,under=step(1.5,j);
    float a=t*6.2831853;
    float wave=sin(1.36*a-clock*2.37+side);
    float lag=sin(1.2*a-clock*2.37+side-.76);
    float weight=sin(3.141593*t);
    float edge=(.051+.027*wave)*(.99-.53*under)*(.34+.66*weight);
    float turn=.58*a-clock*.93+side*.88;
    float expand=smoothstep(.14,.75,clock);
    float kick=flare*.149+sway*.168;
    float x=.151+(.69+.27*t+.12*under+kick)*sin(2.82*t)*expand;
    float y=1.39+.35*sin(a+.041)-.91*t-.32*under;
    float z=-.135-.22*cos(.88*a)+.042*side;
    x+=.16*wave*t+.037*side;
    y+=.211*lag*t+.16*side*weight+.38*departure;
    z+=.32*wave*t+.13*under;
    vec3 p=vec3(side*(x+s*edge*sin(turn)),y+s*edge*cos(turn),z+s*edge*.83*sin(turn));
    ribbon=vec3(t,s,j);
    vec4 world=modelMatrix*vec4(p,1.);
    height=world.y;
    gl_Position=projectionMatrix*viewMatrix*world;
  }
`,
  Q4 = `
  ${Qa}
  varying vec3 ribbon;
  varying float height;
  void main(){
    float t=ribbon.x,s=ribbon.y;
    if(height<.032)discard;
    float n=fbm(vec2(t*6.2-clock*.81,s*1.14+ribbon.z));
    float pigment=smoothstep(.09,.76,n);
    float seam=1.-smoothstep(.015,.121,abs(abs(s)-.79));
    float thread=smoothstep(.87,.992,sin(s*27.+5.*n));
    float energy=shine(height)+flare;
    float fade=(1.-smoothstep(.47,.94,t-.19*n))*smoothstep(.0,.14,t);
    fade*=smoothstep(.18,.67,clock)*(1.-smoothstep(.06,.77,departure));
    float edge=fade*(.41+.59*pigment)*(1.-smoothstep(.89,1.,abs(s)));
    vec3 col=vec3(.249,.048,.013)*pigment+amber*(.16*thread+.43*seam)*(.47+energy);
    gl_FragColor=vec4(col*edge,(.35+.48*pigment)*edge);
  }
`;
function Y4(e) {
  const t = [],
    o = [],
    c = e ? 2 : 4,
    s = e ? 36 : 68;
  for (let i = 0; i < c; i++)
    for (let n = 0; n <= s; n++) {
      const r = t.length / 3;
      (t.push(n / s, -1, i, n / s, 1, i), n !== s && o.push(r, r + 1, r + 2, r + 2, r + 1, r + 3));
    }
  const a = new ye();
  return (a.setAttribute('position', new re(t, 3)), a.setIndex(o), a);
}
const ir = new Map();
function Wc(e, t, o) {
  const c = o === 'low';
  ir.has(c) || ir.set(c, { wheel: new Vt(1.7, 1.7), lotus: H4(c), silk: Y4(c), leaf: I4(c ? 38 : 108) });
  const s = ir.get(c),
    a = new mt();
  e.add(a);
  const i = [];
  t.sway = { value: 0 };
  function n(d, h, m, u, v, g) {
    const y = new Me({
      name: 'Arhat / ' + h,
      uniforms: t,
      vertexShader: u,
      fragmentShader: v,
      side: Ie,
      transparent: !0,
      premultipliedAlpha: !0,
      depthWrite: !1,
    });
    y.forceSinglePass = !0;
    const b = new Te(m, y);
    return ((b.frustumCulled = !1), (b.name = y.name), (b.renderOrder = g), i.push(b), d.add(b), b);
  }
  const r = n(a, 'petals', s.lotus, D4, E4, 8);
  n(a, 'wheel', s.wheel, O4, W4, 9);
  const p = n(e, 'silk', s.silk, B4, Q4, 10),
    f = n(e, 'gold leaf', s.leaf, U4, _4, 15),
    l = C4(n, e);
  return {
    update(d, h, m, u) {
      const v = m.t,
        g = m.viewYaw - m.yaw,
        y = Math.atan2(Math.sin(g), Math.cos(g) + 0.54);
      (a.position.set(d.x * 0.78 - 0.315 * Math.sin(y), d.y - 0.132, d.z * 0.38 - 0.315 * Math.cos(y)),
        a.rotation.set(-0.352, y, 0.046 * Math.sin(v * 0.92), 'YXZ'));
      const b = m.polish ?? 1,
        w = (0.59 + 0.41 * N4(v, 0.14, 0.72)) * (0.63 + 0.37 * b);
      ((r.visible = b >= 0.2),
        (p.visible = b >= 0.4),
        (f.visible = b >= 0.6),
        a.scale.setScalar(w * (1 + 0.032 * Math.sin(v * 1.92))),
        l.update(m, h));
      const k = t.sway;
      k.value += (m.w - k.value) * (1 - Math.exp(-11 * u));
    },
    dispose() {
      l.dispose();
      for (const d of i) d.material.dispose();
    },
  };
}
const bn = 8,
  X4 = 1 / Math.cos(Math.PI / bn),
  la = (e, t, o) => Math.min(o, Math.max(t, e));
function Hc(e, t, o, c = -1 / 0) {
  let s = 0,
    a = 0;
  return e.map((i, n) => {
    let r = o[n];
    for (const [p, f, l] of t) {
      if (l <= 0) continue;
      const d = p - s,
        h = f - a,
        m = Math.hypot(d, h),
        u = Math.atan2(d, -h);
      r = Math.max(r, u + (m <= l ? Math.PI / 2 : Math.asin(l / m)) - Math.max(0, m - i - l) / i);
    }
    return (
      a - Math.cos(r) * i < c && (r = Math.max(r, Math.acos(la((a - c) / i, -1, 1)))),
      (r = la(r, -0.6, Math.PI * 0.75)),
      (s += Math.sin(r) * i),
      (a -= Math.cos(r) * i),
      r
    );
  });
}
const Ma = new B(),
  Je = new B(),
  st = new B(),
  kt = new B(),
  dn = new B(),
  Po = new qo(),
  Hl = new xe();
function Nr(e, t, o) {
  const c = [];
  for (const s of 'LR') {
    const a = [
      [`Hip${s}`, `Knee${s}`, t.thigh, o.thighs || 0],
      [`Knee${s}`, `Foot${s}`, t.shin, o.shins || 0],
      [`Foot${s}`, `Toe${s}`, t.foot, o.feet || 0],
    ];
    for (const [i, n, r, p] of a)
      (e(i, Je),
        e(n, st),
        r.forEach((f, l) => {
          const d = l / (r.length - 1);
          c.push([Je.x + (st.x - Je.x) * d, Je.y + (st.y - Je.y) * d, Je.z + (st.z - Je.z) * d, f + p]);
        }));
  }
  return c;
}
const Dc = (e) => (t, o) => o.setFromMatrixPosition(e[t].matrixWorld).applyMatrix4(Po),
  K4 = (e) => (t, o) => {
    const c = (a) => e.places[e.joints.findIndex((i) => i.name === a)],
      s = c('Pelvis');
    return o.fromArray(c(t)).sub(kn.fromArray(s));
  },
  Ec = (e, t) => (Array.isArray(e.flare[0]) ? e.flare[t] : e.flare),
  G4 = [Math.PI / 4, Math.PI / 2.25],
  Z4 = 1 / Math.tan(Math.PI / 3.6),
  J4 = 5,
  em = 0.12,
  Dl = new B(0, 1, 0),
  go = new B(),
  Do = new B(),
  El = new B(),
  kn = new B(),
  Bl = new xe(),
  za = [0, 1, 2].map(() => new xe()),
  hn = new xe(),
  tm = new qo(),
  om = new B();
function am(e, t) {
  var z;
  const { group: o, bone: c, worn: s, body: a } = e,
    i = s.armour,
    n = ((z = e.capeHung) == null ? void 0 : z.of) === i ? e.capeHung : null,
    r = n || (e.capeHung = { of: i, at: null, place: new B(), air: new B(), away: new B(0, 0, -1) });
  (c.Pelvis.updateWorldMatrix(!1, !0),
    Po.copy(o.matrixWorld).invert(),
    o.getWorldPosition(kn),
    Je.copy(r.place).sub(kn));
  const p = n && t > 0 && t < 1 ? Je.length() / t : 0;
  (r.place.copy(kn),
    p > 0 && p < 40 ? Je.multiplyScalar(Math.min(1, 12 / p) / t) : Je.set(0, 0, 0),
    e.wind && Je.add(e.wind));
  const f = Math.min(12, Je.length());
  (Je.transformDirection(Po).multiplyScalar(f),
    r.air.lerp(Je, 1 - Math.exp(-6 * t)),
    tm.multiplyMatrices(Po, c.Chest.matrixWorld).decompose(kn, hn, om),
    go.set(0, 0, -1).applyQuaternion(hn),
    El.set(0, -1, 0).applyQuaternion(hn),
    go.add(El).setY(0),
    go.lengthSq() > 0.09 ? r.away.copy(go.normalize()) : go.copy(r.away),
    Bl.setFromAxisAngle(Dl, Math.atan2(-go.x, -go.z)),
    hn.invert());
  const l = (x) => new B().setFromMatrixPosition(c[x].matrixWorld).applyMatrix4(Po),
    d = {},
    h = [];
  for (const x of Object.values(s))
    for (const [M, P] of Object.entries(x.swell || {})) d[M] = Math.max(d[M] || 0, P);
  const m = l('Chest'),
    u = l('Pelvis'),
    v = a.joints,
    g = (x) => a.places[v.findIndex((M) => M.name === x)],
    y = Math.abs(g('cape2a')[2] - g('Chest')[2]) - 0.02;
  for (let x = 0; x <= 5; x++) (st.lerpVectors(m, u, x / 5), h.push([st.x, st.y, st.z, y]));
  if ((h.push(...Nr(Dc(c), a.legs, d)), i.skirt)) {
    const x = i.skirt.length,
      M = [],
      P = i.skirt.outer ? { flare: i.skirt.outer } : i.skirt;
    for (let S = 2; S <= 6; S++) {
      const $ = Ec(P, S),
        A = [`skirt${S}a`, `skirt${S}b`, `skirt${S}c`].map(l),
        F = c[`skirt${S}b`].position.y,
        j = c[`skirt${S}c`].position.y;
      A.push(
        new B(0, Math.min(-0.05, -(x + F + j)), 0).applyMatrix4(c[`skirt${S}c`].matrixWorld).applyMatrix4(Po),
      );
      const q = [0, -F, -F - j, x],
        L = [];
      for (let I = 0; I < 3; I++)
        for (let C = I ? 0.5 : 0; C < 1.01; C += 0.5)
          L.push([
            new B().lerpVectors(A[I], A[I + 1], C),
            0.02 + $[Math.round(la((q[I] + (q[I + 1] - q[I]) * C) / x, 0, 1) * ($.length - 1))],
          ]);
      M.push(L);
    }
    M.forEach((S, $) =>
      S.forEach(([A, F], j) => {
        var L;
        h.push([A.x, A.y, A.z, F]);
        const q = (L = M[$ + 1]) == null ? void 0 : L[j];
        if (q) for (const I of [1 / 3, 2 / 3]) (st.lerpVectors(A, q[0], I), h.push([st.x, st.y, st.z, F]));
      }),
    );
  }
  const b = [],
    w = [],
    k = Math.exp(-5 * t);
  for (let x = 0; x < J4; x++) {
    const M = l(`cape${x}a`),
      P = c[`cape${x}b`].position.y,
      S = c[`cape${x}c`].position.y,
      $ = [];
    (Do.copy(go).applyAxisAngle(Dl, (x - 2) * 0.3), (w[x] = Do.clone()));
    for (const [j, q, L, I] of h) {
      const C = Math.max(0, Math.abs((j - M.x) * Do.z - (L - M.z) * Do.x) - 0.07);
      C < I && $.push([(j - M.x) * Do.x + (L - M.z) * Do.z, q - M.y, Math.sqrt(I * I - C * C) + 0.012]);
    }
    const A = la(Math.atan(0.2 * r.air.dot(Do)), -0.1, 1.2),
      F = [0.75, 1, 1.1].map((j) => A * j);
    b[x] = Hc(
      [-P, -S, Math.max(0.05, i.cape.length + P + S)],
      $,
      F.map((j, q) => j + (r.at ? Math.max(0, r.at[x][q] - j) * k : 0)),
      0.015 - M.y,
    );
  }
  for (const x of [1, 2, 3, 4, 3, 2, 1, 0])
    for (const M of [x - 1, x + 1]) b[M] && (b[x] = b[x].map((P, S) => Math.max(P, b[M][S] - em)));
  (b.forEach((x, M) => {
    (kt.set(-w[M].z, 0, w[M].x),
      x.forEach((P, S) => za[S].setFromAxisAngle(kt, P).multiply(Bl)),
      c[`cape${M}a`].quaternion.copy(hn).multiply(za[0]),
      c[`cape${M}b`].quaternion.copy(za[0]).invert().multiply(za[1]),
      c[`cape${M}c`].quaternion.copy(za[1]).invert().multiply(za[2]));
  }),
    (r.at = b));
}
function nm(e, t = 1 / 0) {
  var n, r, p, f;
  const { bone: o, worn: c, body: s } = e,
    a = o.Pelvis;
  a.updateWorldMatrix(!0, !0);
  const i = (n = c.armour) == null ? void 0 : n.skirt;
  if (i) {
    Po.copy(a.matrixWorld).invert();
    const l = {};
    for (const v of Object.values(c))
      for (const [g, y] of Object.entries(v.swell || {})) l[g] = Math.max(l[g] || 0, y);
    const d = Nr(Dc(o), s.legs, l);
    (dn.set(0, -1, 0).transformDirection(Po),
      ((r = e.hung) == null ? void 0 : r.of) !== c.armour &&
        (e.hung = { of: c.armour, at: null, cut: Nr(K4(s), s.legs, c.armour.swell || {}) }));
    const h = e.hung.at,
      m = [],
      u = Math.exp(-5 * t);
    Ma.set(0, 0, 0);
    for (let v = 0; v < bn; v++) Ma.addScaledVector(o[`skirt${v}a`].position, 1 / bn);
    for (let v = 0; v < bn; v++) {
      const g = o[`skirt${v}a`],
        y = o[`skirt${v}b`],
        b = o[`skirt${v}c`],
        w = (v * 2 * Math.PI) / bn,
        k = Math.sin(w),
        z = Math.cos(w),
        x = (N, R) => (N - Ma.x) * k + (R - Ma.z) * z,
        M = x(g.position.x, g.position.z),
        P = g.position.y,
        S = Ec(i, v),
        $ = [-y.position.y, -b.position.y, Math.max(0.05, i.length + y.position.y + b.position.y)],
        A = $[0] + $[1] + $[2],
        F = ([N, R, V, O]) => {
          const T = N - Ma.x,
            D = V - Ma.z,
            _ = R - P + Math.hypot(T, D) * Z4;
          _ > 0 && (R -= _ * ie.smoothstep(Math.abs(Math.atan2(T * z - D * k, T * k + D * z)), ...G4));
          const E = la(Math.hypot(Math.max(0, x(N, V) - M), P - R) / A, 0, 1) * (S.length - 1),
            Y = Math.min(S.length - 2, Math.floor(E)),
            K = S[Y] + (S[Y + 1] - S[Y]) * (E - Y),
            G = x(N, V) - M;
          return [G + Math.max(0, G + O) * (X4 - 1) - K, R - P, O + 0.012];
        },
        j = e.hung.cut.map(F),
        q = d.map((N, R) => {
          const V = F(N);
          return ((V[0] -= Math.max(0, j[R][0] + j[R][2])), V);
        }),
        L = la(Math.atan2(dn.x * k + dn.z * z, -dn.y), -0.5, 0.5),
        [I, C, U] = (m[v] = Hc(
          $,
          q,
          [0, 1, 2].map((N) => L + (h ? Math.max(0, h[v][N] - L) * u : 0)),
        ));
      (kt.set(-z, 0, k),
        g.quaternion.setFromAxisAngle(kt, I),
        y.quaternion.setFromAxisAngle(kt, C - I),
        b.quaternion.setFromAxisAngle(kt, U - C));
    }
    e.hung.at = m;
  }
  if (((p = c.armour) != null && p.cape && am(e, t), (f = c.armour) != null && f.sleeves))
    for (const l of 'LR') {
      const d = o[`Elbow${l}`],
        h = o[`sleeve${l}`];
      (kt.copy(o[`roll${l}`].position).normalize(),
        d.getWorldQuaternion(Hl).invert(),
        Je.set(0, -1, 0),
        Je.addScaledVector(kt, -Je.dot(kt)).normalize(),
        st.set(0, -1, 0).applyQuaternion(Hl),
        st.addScaledVector(kt, -st.dot(kt)));
      const m = la((st.length() - 0.15) / 0.35, 0, 1);
      (st.normalize(),
        h.quaternion.setFromAxisAngle(kt, Math.atan2(kt.dot(dn.crossVectors(Je, st)), Je.dot(st)) * m));
    }
  a.updateWorldMatrix(!1, !0);
}
const { sin: Sa, cos: Ql, PI: Yl, atan2: Xl, hypot: sm, sqrt: im } = Math,
  { smoothstep: Eo, lerp: rr, clamp: Bc } = ie,
  Kl = 4.49,
  rm = 1.355,
  Gl = 1.035,
  qe = (e = 0, t = 0, o = 0) => new B(e, t, o),
  Ut = () => new xe(),
  Qc = (e) => (e != null && e.premium && e.group.userData.rig === 'con' ? e.man : void 0),
  lm = `
  #include <skinning_pars_vertex>
  uniform vec2 eyes;
  uniform vec4 fingers;
  varying vec3 local,viewN,eye;
  varying vec2 atlas;
  varying float height,gaze;
  varying vec2 hands; // the raised one, the one on the staff
  float share(vec2 from){
    return dot(step(vec4(from.x-.5),skinIndex)*step(skinIndex,vec4(from.y+.5)),skinWeight);
  }
  void main(){
    local=position;
    atlas=uv;
    vec3 transformed=position,objectNormal=normal;
    // The eyes turn on joints of their own, so their light has their shape.
    gaze=step(eyes.x-.5,skinIndex.x)*step(skinIndex.x,eyes.y+.5);
    hands=vec2(share(fingers.xy),share(fingers.zw));
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <skinning_vertex>
    vec4 world=modelMatrix*vec4(transformed,1.);
    vec4 mv=viewMatrix*world;
    height=world.y;
    viewN=normalize(normalMatrix*objectNormal);
    eye=-mv.xyz;
    gl_Position=projectionMatrix*mv;
  }
`,
  cm = `
  ${Qa}
  varying vec3 local,viewN,eye;
  varying vec2 atlas;
  varying float height,gaze;
  varying vec2 hands;
  uniform sampler2D cloth,carving,surface;
  uniform vec3 tones;
  uniform float kind; // 0 skin, 1 cloth, 2 hair
  void main(){
    if(height<.009)discard;
    vec4 paint=texture2D(cloth,atlas);
    bool hair=kind>1.5;
    if(hair&&paint.a<.4)discard;
    // Every piece is closed. Its far side would shine through the near one.
    if(!gl_FrontFacing&&!hair)discard;
    vec3 n=normalize(viewN),v=normalize(eye);
    if(!gl_FrontFacing)n=-n;
    float smoothFres=pow(1.-clamp(dot(n,v),0.,1.),2.43);
    vec3 cut=texture2D(carving,atlas).xyz*2.-1.;
    float hollow=texture2D(surface,atlas).r;
    if(!hair){
      // The chisel marks: the relief every garment was made with.
      vec3 q0=-dFdx(eye),q1=-dFdy(eye);
      vec2 s0=dFdx(atlas),s1=dFdy(atlas);
      vec3 a=cross(q1,n),b=cross(n,q0);
      vec3 u=a*s0.x+b*s1.x,w=a*s0.y+b*s1.y;
      float size=max(dot(u,u),dot(w,w));
      vec2 m=cut.xy*mix(1.35,1.6,kind);
      if(size>0.)n=normalize((u*m.x+w*m.y)*inversesqrt(size)+n*sqrt(max(.05,1.-dot(cut.xy,cut.xy))));
    }
    vec2 p=local.xy+local.z*vec2(.55,.71);
    float leaf=fbm(p*21.);
    float grit=vnoise(p*184.);
    float h=clamp((height-base)*.123,0.,1.);
    float mist=fbm(p*vec2(8.,4.3)-vec2(.0,.74)*clock);
    float life=.69*h+.23*mist+.08*leaf-departure*1.16;
    float ash=smoothstep(.0,.12,life)*smoothstep(.0,.37,height);
    if(ash<.018)discard;
    float burn=1.-smoothstep(.0,.148,life);
    float pulse=shine(height);
    float seam=1.-smoothstep(.001,.012+fwidth(leaf)*.55,abs(leaf-.491));
    float gilding=seam*smoothstep(.41,.76,grit+.27*mist);
    // Painted light and dark against the usual tone of that area, so that
    // dark trousers and pale linen are cast in the same metal.
    float area=hair?0.:cut.z;
    vec3 share=vec3(max(-area,0.),1.-abs(area),max(area,0.));
    float tone=dot(paint.rgb,vec3(.2126,.7152,.0722))/max(.02,dot(share,tones));
    float values=pow(clamp(tone,.0,2.4),.72);
    float cavity=smoothstep(.3,1.05,hollow)*smoothstep(.12,.8,tone);
    float cloak=step(.5,kind)*(1.-step(1.5,kind));
    float trim=cloak*smoothstep(.35,.9,area);
    float face=smoothstep(1.56,1.6,local.y)*(1.-smoothstep(.095,.13,abs(local.x)));
    // Red lacquer in the main cloth, polished gold for skin and borders.
    vec3 bronze=mix(vec3(.73,.342,.079),vec3(.56,.142,.036),cloak*(1.-trim));
    bronze=mix(bronze,vec3(.82,.44,.12),trim);
    bronze*=(.07+.98*values)*(.5+.5*cavity);
    if(hair)bronze=vec3(.6,.3,.085)*(.2+.95*values);
    float polish=mix(.16+.74*cavity,.1+.42*cavity+.5*trim,cloak);
    float iris=1.-smoothstep(.0085,.0135,length(vec2(abs(local.x)-.0325,local.y-1.682)));
    float urna=1.-smoothstep(.0036,.0062,length(vec2(local.x,local.y-1.724)));
    urna*=smoothstep(.085,.098,local.z);
    vec3 key=normalize(vec3(-.56,.81,.54));
    float ndl=smoothstep(-.26,.97,dot(n,key));
    float spec=pow(max(.0,dot(n,normalize(key+v))),31.);
    float fres=pow(1.-clamp(dot(n,v),.0,1.),2.43);
    float back=pow(max(.0,dot(n,normalize(vec3(.79,.47,-.33)))),3.);
    float edge=.62*fres+.69*back;
    vec3 color=bronze*(.14+.85*ndl+.17*leaf+.072*grit);
    color+=ivory*(.68*spec*polish+edge*(.12+.5*cavity));
    color+=amber*gilding*(.145+1.13*flare+.85*pulse)*(1.-.85*face);
    color+=ivory*(burn*.92+flare*(.055+.4*edge)+pulse*(.119+.38*edge));
    // The raised hand is the brightest metal of the figure. The one on the
    // staff is as solid as what it holds, however low it comes down.
    float bare=1.-step(.5,kind);
    vec3 palm=vec3(.526,.241,.067)*(.3+.95*ndl+.1*grit)*(.45+.6*values)+ivory*(edge*.8+.427*spec+.152*pulse);
    color=mix(color,palm,bare*(.9*hands.x+.6*hands.y));
    color=mix(color,ivory*(.5+.9*iris),gaze*bare);
    color+=ivory*urna*bare*1.76;
    float veil=mix(.09,.9,smoothstep(.12,.66,h));
    float alpha=veil+.145*smoothFres+.102*face+.092*mist+.09*flare+bare*(.3*hands.x+.75*hands.y);
    alpha*=ash*smoothstep(.01,.19,clock)*(1.-smoothstep(.57,1.,departure));
    if(alpha<.033)discard;
    gl_FragColor=vec4(color,min(.97,alpha));
  }
`,
  Yc = ['helmet', 'armour', 'gloves', 'boots', 'hair', 'sash', 'body'],
  fm = (e) => (e === 'body' ? 0 : e === 'hair' ? 2 : 1);
function pm({ meshes: e, body: t }, o) {
  const { map: c, normalMap: s, roughnessMap: a } = e[o].material;
  return c ? { colour: c, relief: s, surface: a } : o === 'hair' && t.locks ? t.locks.maps : t.maps;
}
function Xc(e, t, o) {
  var r;
  const c = pm(e, t),
    s = e.skeleton.bones,
    a = (p) => s.indexOf(e.bone[p]),
    i = ((r = t === 'body' ? e.body : e.worn[t]) == null ? void 0 : r.tones) || [0.3, 0.3, 0.3],
    n = new Me({
      name: 'Arhat / gold leaf',
      vertexShader: lm,
      fragmentShader: cm,
      uniforms: {
        ...o,
        cloth: { value: c.colour },
        carving: { value: c.relief },
        surface: { value: c.surface },
        tones: { value: qe(...i) },
        kind: { value: fm(t) },
        eyes: { value: new qn(a('EyeL'), a('EyeR')) },
        fingers: { value: new xt(a('HandL'), a('endL3'), a('HandR'), a('endR3')) },
      },
      transparent: !0,
      side: Ie,
      depthWrite: !0,
    });
  return ((n.forceSinglePass = !0), n);
}
const lr = new WeakMap();
function Or(e) {
  const t = e.geometry;
  let o = lr.get(t);
  if (!o) {
    ((o = {
      geometry: new ye(),
      index: null,
      shown: 0,
      over: !1,
      free() {
        for (const a in this.geometry.attributes) this.geometry.deleteAttribute(a);
        this.geometry.dispose();
      },
    }),
      lr.set(t, o));
    const s = () => {
      (t.removeEventListener('dispose', s), lr.delete(t), (o.over = !0), o.shown || o.free());
    };
    t.addEventListener('dispose', s);
  }
  const { geometry: c } = o;
  for (const s of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight']) {
    const a = t.attributes[s];
    a && c.attributes[s] !== a && c.setAttribute(s, a);
  }
  if (o.index !== t.index) {
    o.index = t.index;
    const s = e.name === 'body' && e.userData.bent && e.userData.full.attributes._under,
      a = t.index.array,
      i = [];
    for (let n = 0; n < a.length; n += 3)
      (s && s.getX(a[n]) > 0.1 && s.getX(a[n + 1]) > 0.1 && s.getX(a[n + 2]) > 0.1) ||
        i.push(a[n], a[n + 1], a[n + 2]);
    c.setIndex(i);
  }
  return o;
}
const bs = qe(),
  Zl = qe(),
  cr = qe(),
  um = new qo(),
  Jl = Ut();
function e0(e, t, o) {
  return (
    bs.copy(t).normalize(),
    cr.crossVectors(bs, o).normalize(),
    Zl.crossVectors(cr, bs),
    e.setFromRotationMatrix(um.makeBasis(bs, Zl, cr))
  );
}
const Gs = (e, t, o, c, s) => (e0(Jl, t, o).invert(), e0(e, c, s).multiply(Jl));
function t0(e, t, o, c) {
  const s = t.position.clone(),
    a = o.clone(),
    i = s.length(),
    n = a.length();
  c ??= qe().crossVectors(s, a).normalize();
  const r = qe(),
    p = qe(),
    f = qe(),
    l = qe(),
    d = qe(),
    h = Ut();
  return (m, u) => {
    r.copy(m).sub(e.position);
    const v = Bc(r.length(), Math.abs(i - n) + 0.02, i + n - 0.002);
    (r.normalize(), p.copy(u).addScaledVector(r, -r.dot(u)).normalize());
    const g = (i * i + v * v - n * n) / (2 * v);
    return (
      f
        .copy(r)
        .multiplyScalar(g)
        .addScaledVector(p, im(Math.max(0, i * i - g * g))),
      l.copy(r).multiplyScalar(v).sub(f),
      d.crossVectors(f, l).normalize(),
      Gs(e.quaternion, s, c, f, d),
      Gs(h, a, c, l, d),
      t.quaternion.copy(e.quaternion).invert().multiply(h),
      h
    );
  };
}
const dm = qe(0.262, 0.34, 0.904),
  o0 = qe(-0.0116, -0.0747, 0.0643),
  a0 = {
    thumbR: [0.168, 0.207, -0.318, 0.91],
    thumbMidR: [0.055, -0.048, -0.062, 0.995],
    thumbTipR: [0.07, -0.061, -0.078, 0.993],
    fingerR0: [0.204, 0.04, 0.128, 0.97],
    tipR0: [0.104, 0.119, 0.107, 0.982],
    endR0: [0.076, 0.087, 0.078, 0.99],
    fingerR1: [0.145, 0.164, 0.241, 0.946],
    tipR1: [0.207, 0.236, 0.306, 0.899],
    endR1: [0.126, 0.144, 0.186, 0.964],
    fingerR2: [0.13, 0.252, 0.371, 0.884],
    tipR2: [0.099, 0.111, 0.201, 0.968],
    endR2: [0.072, 0.081, 0.146, 0.983],
    fingerR3: [0.054, 0.239, 0.336, 0.909],
    tipR3: [0.075, 0.083, 0.214, 0.97],
    endR3: [0.043, 0.048, 0.123, 0.99],
  };
function n0(e, t) {
  const o = e['finger' + t + '1'].position.clone().normalize(),
    c = e['finger' + t + '3'].position.clone().sub(e['finger' + t + '0'].position),
    s = qe().crossVectors(o, c).normalize();
  return (
    s.x * (t === 'L' ? -1 : 1) < 0 && s.negate(),
    { along: o, palm: s, across: c.addScaledVector(o, -c.dot(o)).normalize() }
  );
}
function hm(e, { along: t, palm: o, across: c }) {
  const s = qe(),
    a = Ut(),
    i = Ut(),
    n = (r, p, f) => {
      s.copy(t).addScaledVector(c, p).addScaledVector(o, f).normalize();
      const [l, d, h] = r.map((g) => e[g]),
        m = d.position.clone().normalize(),
        u = h.position.clone().normalize(),
        v = u.clone().multiplyScalar(2).sub(m).normalize();
      a.identity();
      for (const [g, y] of [
        [l, m],
        [d, u],
        [h, v],
      ])
        (i.setFromUnitVectors(y, s), g.quaternion.copy(a).invert().multiply(i), a.copy(i));
    };
  for (let r = 0; r < 4; r++) n(['fingerL' + r, 'tipL' + r, 'endL' + r], (r - 1.5) * 0.035, 0.04);
  n(['thumbL', 'thumbMidL', 'thumbTipL'], -0.22, 0.12);
}
function mm(e, t) {
  const o = new mt(),
    c = {},
    s = e.skeleton.bones;
  o.name = 'Arhat / guardian';
  const a = s.map((f) => {
    const l = (c[f.name] = new $f());
    return ((l.name = f.name), l.position.copy(f.position), l);
  });
  s.forEach((f, l) => {
    var d;
    ((d = f.parent) != null && d.isBone ? c[f.parent.name] : o).add(a[l]);
  });
  const i = new Ff(a, e.skeleton.boneInverses),
    n = [],
    r = [];
  return (
    Yc.forEach((f, l) => {
      if (!e.meshes[f]) return;
      const d = Xc(e, f, t),
        h = Or(e.meshes[f]),
        m = new S0(h.geometry, d);
      (h.shown++,
        r.push(h),
        (m.name = f),
        (m.frustumCulled = !1),
        (m.boundingSphere = new oi(qe(0, 1, 0), 2)),
        (m.renderOrder = 12 + l * 0.1),
        n.push(d),
        o.add(m),
        m.bind(i, new qo()));
    }),
    {
      group: o,
      bone: c,
      release: () => {
        for (const f of n) f.dispose();
        for (const f of r) !--f.shown && f.over && f.free();
        i.dispose();
      },
      cloth: { group: o, bone: c, worn: e.worn, body: e.body },
    }
  );
}
function Kc(e, t, o, c) {
  const s = new Te(o(c === 'low'), _n(t));
  return (
    (s.name = 'Arhat / pilgrim staff'),
    (s.renderOrder = 13),
    e.add(s),
    { staff: s, crown: Wc(e, t, c) }
  );
}
const Gc = () => ({
    swing: { value: 0 },
    clock: { value: 0 },
    flare: { value: 0 },
    base: { value: 0 },
    departure: { value: 0 },
  }),
  s0 = new WeakMap();
function vm(e, t, o, c, s) {
  const { fx: a } = e;
  for (const h of Yc) t.meshes[h] && Or(t.meshes[h]);
  let i = s0.get(a);
  if ((i || s0.set(a, (i = new Set())), i.has(c))) return;
  i.add(c);
  const n = new mt(),
    r = Gc(),
    p = [];
  Kc(n, r, o, c);
  const f = t.meshes.armour || t.meshes.body,
    l = j0(Or(f).geometry, Xc(t, f.name, r), t.skeleton.bones.length);
  if (
    (q0(e, l),
    p.push(l),
    n.traverse((h) => {
      h.isMesh && p.push(a.keepMesh(h.geometry, h.material));
    }),
    !s || a.warmed)
  )
    return;
  for (const h of p) h.visible = !0;
  let d = 3;
  a.add({
    update: () => --d > 0,
    dispose() {
      for (const h of p) h.visible = !1;
    },
  });
}
function gm(e, t, o, c) {
  const s = Gc(),
    a = new mt(),
    i = new mt();
  ((a.name = 'Shaolin / Arhat'), (a.visible = !1), a.add(i), i.scale.setScalar(Kl / c));
  const n = mm(e, s),
    r = n.bone;
  (n.group.scale.setScalar(Gl), i.add(n.group));
  const { staff: p, crown: f } = Kc(i, s, t, o),
    l = (R) => r['roll' + R].position.clone().add(r['Hand' + R].position),
    d = {},
    h = {},
    m = { L: n0(r, 'L'), R: n0(r, 'R') },
    u = qe(1);
  for (const R of 'LR')
    ((d[R] = t0(r['Arm' + R], r['Elbow' + R], l(R))),
      (h[R] = t0(r['Hip' + R], r['Knee' + R], r['Foot' + R].position, u)));
  hm(r, m.L);
  for (const R in a0) r[R].quaternion.fromArray(a0[R]).normalize();
  (r.Chest.scale.setScalar(1.1), (r.LidL.rotation.x = r.LidR.rotation.x = 0.2));
  const v = qe(0, 0.993, -0.088),
    g = { L: qe(0.315, 0.078, 0.07), R: qe(-0.335, 0.078, -0.15) },
    y = { L: qe(0.42, 0, 1), R: qe(-0.5, 0, 1) },
    b = { L: Ut().setFromAxisAngle(qe(0, 1), 0.34), R: Ut().setFromAxisAngle(qe(0, 1), -0.52) },
    w = { L: qe(0.92, -1, -0.48), R: qe(-0.84, -1, -0.48) },
    k = 0.98,
    z = qe(),
    x = qe(),
    M = qe(),
    P = qe(),
    S = qe(),
    $ = qe(),
    A = qe(),
    F = Ut(),
    j = Ut(),
    q = Ut(),
    L = Ut(),
    I = Ut();
  function C(R, V) {
    for (let O = R; O != null && O.isBone; O = O.parent) (O.updateMatrix(), V.applyMatrix4(O.matrix));
    return V.multiplyScalar(Gl);
  }
  function U(R, V, O) {
    const T = r['roll' + R],
      { x: D, y: _, z: E } = A.copy(T.position).normalize();
    q.copy(r['Clav' + R].quaternion)
      .multiply(V)
      .invert()
      .multiply(O);
    const Y = q.x * D + q.y * _ + q.z * E,
      K = q.w < 0 ? -1 : 1;
    (L.set(D * Y * K, _ * Y * K, E * Y * K, q.w * K).normalize(),
      T.quaternion.identity().slerp(L, 0.62),
      r['Hand' + R].quaternion.copy(T.quaternion).invert().multiply(q));
  }
  function N(R, V, O, T) {
    const D = r['Clav' + R],
      _ = r['Arm' + R];
    return (
      z.copy(_.position).add(D.position),
      (z.x += V * k),
      (z.y += O * k),
      (z.z += T * k),
      F.copy(D.quaternion).invert(),
      z.sub(D.position).applyQuaternion(F),
      d[R](z, S.copy(w[R]).applyQuaternion(F))
    );
  }
  return {
    traced: !0,
    root: a,
    U: { uFlash: s.flare, uDissolve: s.departure },
    update(R, V, O) {
      const T = R.t,
        D = R.sw,
        _ = (D == null ? void 0 : D.t) || 0,
        E = R.w * (1 - Eo(_, 0.107, 0.236)),
        Y = Eo(_, 0.123, 0.25) * (1 - Eo(_, 0.317, 0.655)),
        K = 1 - Eo(T, 0.13, 0.777),
        G = Sa(T * 1.93),
        H = Sa(Yl * Eo(_, 0.237, 0.468));
      ((a.visible = V > 0.11),
        (s.clock.value = T),
        (s.swing.value = R.w),
        (s.base.value = a.position.y),
        r.Pelvis.position.set(-0.027 * Y, v.y - 0.075 - 0.06 * Y - 0.026 * K + 0.007 * G, v.z + 0.07 * Y),
        r.Pelvis.rotation.set(0.02 + 0.06 * Y, 0.161 - 0.211 * E + 0.251 * Y, 0));
      const X = 0.025 + 0.238 * Y - 0.12 * E + 0.051 * K,
        J = 0.095 - 0.232 * E + 0.153 * Y,
        ee = 0.051 * E - 0.08 * Y + 0.013 * G;
      (r.Spine.rotation.set(X * 0.5, J * 0.4, ee * 0.5, 'YXZ'),
        r.Chest.rotation.set(X * 0.5, J * 0.6, ee * 0.5, 'YXZ'));
      const pe = 0.06 + 0.39 * K + 0.11 * Y + 0.032 * Sa(2.23 * T),
        Z = -0.244 - 0.208 * Y + 0.046 * Sa(T);
      (r.Neck.rotation.set(pe * 0.4, Z * 0.45, 0.014 * G, 'YXZ'),
        r.Head.rotation.set(pe * 0.6, Z * 0.55, 0, 'YXZ'),
        r.ClavR.rotation.set(0, 0.12 * Y, -0.3 * E),
        r.ClavL.rotation.set(0, -0.1, 0.03 * G),
        F.copy(r.Pelvis.quaternion).invert());
      for (const le of 'LR') {
        z.copy(g[le]).sub(r.Pelvis.position).applyQuaternion(F);
        const W = h[le](z, S.copy(y[le]).applyQuaternion(F));
        r['Foot' + le].quaternion.copy(r.Pelvis.quaternion).multiply(W).invert().multiply(b[le]);
      }
      const oe = N('L', -0.174 + 0.247 * Y * 0.6, -0.093 + 0.016 * G - 0.165 * Y, 0.294 + 0.053 * K),
        ce = 0.1 + 0.018 * G + 0.44 * Y,
        be = -1.09 - 0.19 * Y;
      (S.set(0.086 * (1 - Y), Ql(ce), Sa(ce)),
        $.set(Sa(be), 0, Ql(be)),
        Gs(I, m.L.along, m.L.palm, S, $),
        U('L', oe, I));
      const Ve = N(
        'R',
        -0.271 + 0.166 * E + 0.153 * Y,
        -0.322 + 0.589 * E - 0.084 * Y + 0.025 * H,
        0.361 + 0.114 * E + 0.073 * Y,
      );
      let Ke = 0.063 + 0.029 * G - 0.64 * E,
        ae = -0.18 - 0.064 * G,
        Le = 1;
      const tt = D ? Eo(_, 0.119, 0.241) * (1 - Eo(_, 0.345, 0.7)) : 0;
      function Q(le) {
        let W = Ke,
          ne = ae;
        (D &&
          (I.copy(a.quaternion).invert(),
          z
            .set(D.x - R.px, 0.05 - a.position.y, D.z - R.pz)
            .applyQuaternion(I)
            .divideScalar(Kl)
            .sub(le),
          (W = rr(W, Yl - Xl(z.z, -z.y), tt)),
          (ne = rr(ne, Xl(z.x, sm(z.y, z.z)), tt)),
          (Le = rr(1, Bc(z.length() / rm, 0.49, 1.6), tt))),
          p.rotation.set(W, 0, -ne, 'XYZ'));
      }
      (r.rollR.quaternion.identity(),
        r.HandR.quaternion.identity(),
        Q(C(r.HandR, x.copy(o0))),
        j.copy(r.Pelvis.quaternion).multiply(r.Spine.quaternion).multiply(r.Chest.quaternion).invert(),
        S.set(0, 1, 0).applyQuaternion(p.quaternion).applyQuaternion(j),
        $.copy(r.rollR.position).applyQuaternion(I.copy(r.ClavR.quaternion).multiply(Ve)),
        Gs(I, dm, m.R.along, S, $),
        U('R', Ve, I),
        Q(C(r.HandR, M.copy(o0))),
        p.position.copy(M),
        (p.scale.y = Le),
        nm(n.cloth, O || void 0),
        C(r.Head, P.set(0, 0.035, 0.02)),
        f.update(P, p, R, O));
    },
    dispose() {
      (f.dispose(), p.material.dispose(), n.release());
    },
  };
}
const { sin: Mn, cos: ym, PI: Zs, atan2: i0, hypot: wm } = Math,
  { smoothstep: Bo, lerp: fr, clamp: Wr } = ie,
  r0 = 4.49,
  Zc = 1.355,
  Na = new Map();
function p1(e) {
  if (Na.has(e)) return Na.get(e);
  const t = [],
    o = e ? 10 : 20,
    c = [
      [0.001, -1.06],
      [0.032, -1.05],
      [0.038, -1.02],
      [0.029, -0.963],
      [0.025, -0.96],
      [0.023, -0.27],
      [0.028, -0.25],
      [0.023, -0.225],
      [0.023, 0.22],
      [0.028, 0.235],
      [0.023, 0.262],
      [0.023, 0.85],
      [0.044, 0.87],
      [0.037, 0.892],
      [0.058, 0.937],
      [0.051, 0.955],
      [0.041, 0.969],
      [0.036, 0.998],
      [0.013, 1.047],
      [0.016, 1.165],
      [0.009, 1.231],
      [0.042, 1.26],
      [0.031, 1.295],
      [0.001, Zc],
    ];
  t.push(
    new Is(
      c.map(([n, r]) => new qn(n, r)),
      o,
    ),
  );
  const s = (n, r, p, f, l, d = 1, h = 1, m = 0) =>
      t.push(new yr(f, l, e ? 4 : 7, o).scale(d, h, 1).rotateY(m).translate(n, r, p)),
    a = (n, r, p, f, l) => t.push(new Ln(f, o, e ? 6 : 10).scale(1, l, 1).translate(n, r, p));
  (a(0, 1.119, 0, 0.044, 1.58),
    s(0, 1.109, 0, 0.137, 0.014, 0.86, 1.08),
    s(0, 1.109, 0, 0.111, 0.008, 0.86, 1.08));
  for (const n of [-1, 1]) {
    s(0.104 * n, 1.115, 0, 0.061, 0.012, 0.9, 1.44);
    for (let r = -1; r <= 1; r++) {
      const p = n * (0.125 + r * 0.029),
        f = 0.98 + r * r * 0.032;
      (s(p, f, 0, 0.052, 0.006, 0.64, 1.11, n * (0.69 + r * 0.33)), a(p, f - 0.065, 0, 0.013, 1.5));
    }
  }
  for (let n = 0; n < 7; n++)
    t.push(new yr(0.029, 0.004, 4, o).rotateX(Zs / 2).translate(0, 0.82 + n * 0.012, 0));
  const i = e1(t);
  for (const n of t) n.dispose();
  return (Na.set(e, i), i);
}
function xm() {
  if (Na.has('palm')) return Na.get('palm');
  const e = [],
    t = [],
    o = [];
  function c(a) {
    for (const [n, [r, p, f, l, d]] of a.entries())
      for (let h = 0; h < 14; h++) {
        const m = (h * 2 * Zs) / 14,
          u = e.length / 3;
        if ((e.push(r + l * Mn(m), p, f + d * ym(m)), o.push(h / 14, n / a.length), n)) {
          const v = h === 13 ? u - 14 + 1 : u + 1;
          t.push(u - 14, v - 14, u, u, v - 14, v);
        }
      }
  }
  c([
    [0, -0.034, 0, 0.006, 0.006],
    [0, -0.018, 0, 0.032, 0.03],
    [0, 0.016, 0.002, 0.038, 0.025],
    [0, 0.048, 0.002, 0.049, 0.025],
    [0, 0.079, 0, 0.051, 0.021],
    [0, 0.099, 0, 0.046, 0.017],
    [0, 0.109, 0, 0.027, 0.009],
    [0, 0.114, 0, 0.002, 0.002],
  ]);
  for (let a = 0; a < 4; a++) {
    const i = (a - 1.5) * 0.024,
      n = [0.192, 0.207, 0.195, 0.17][a],
      r = 0.0137 - 71e-5 * a;
    c(
      [
        [0.082, 0.001, 0.86],
        [0.106, 0.001, 1.02],
        [0.12, 0.002, 0.87],
        [n - 0.044, 0.004, 0.93],
        [n - 0.032, 0.006, 0.78],
        [n - 0.024, 0.008, 0.83],
        [n - 0.011, 0.01, 0.75],
        [n - 0.004, 0.012, 0.56],
        [n, 0.013, 0.015],
      ].map(([p, f, l]) => [i * (0.96 + (0.09 * (p - 0.1)) / 0.1), p, f, r * l, r * l]),
    );
  }
  c([
    [-0.016, 0.009, 0, 0.011, 0.012],
    [-0.035, 0.035, 0.016, 0.022, 0.021],
    [-0.037, 0.056, 0.027, 0.017, 0.016],
    [-0.026, 0.08, 0.033, 0.015, 0.014],
    [-0.014, 0.098, 0.031, 0.013, 0.012],
    [-0.009, 0.103, 0.029, 0.007, 0.008],
    [-0.006, 0.106, 0.027, 0.001, 0.001],
  ]);
  const s = new ye();
  return (
    s.setAttribute('position', new re(e, 3)),
    s.setAttribute('uv', new re(o, 2)),
    s.setIndex(t),
    s.computeVertexNormals(),
    Na.set('palm', s),
    s
  );
}
function l0(e, t) {
  const o = e['Arm' + t],
    c = e['Elbow' + t],
    s = e['Fold' + t],
    a = -c.position.y,
    i = -e['Hand' + t].position.y,
    n = new B(),
    r = new B(),
    p = new qo(),
    f = new B(),
    l = new B(),
    d = new B();
  return (h, m, u) => {
    n.set(h, m, u).sub(o.position);
    const v = Wr(n.length(), 0.062, a + i - 3e-4);
    (n.normalize(), r.set(t === 'R' ? -0.84 : 0.92, -1, -0.48), r.addScaledVector(n, -n.dot(r)).normalize());
    const g = (a * a + v * v - i * i) / (2 * v);
    (l
      .copy(n)
      .multiplyScalar(-g)
      .addScaledVector(r, -Math.sqrt(Math.max(0, a * a - g * g)))
      .normalize(),
      f.crossVectors(l, n).normalize(),
      d.crossVectors(f, l),
      o.quaternion.setFromRotationMatrix(p.makeBasis(f, l, d)),
      c.rotation.set(-Math.acos(Wr((v * v - a * a - i * i) / (2 * a * i), -1, 1)), 0, 0),
      s.quaternion.identity().slerp(c.quaternion, 0.5));
  };
}
function Jc(e, t, o, c) {
  const s = {
      swing: { value: 0 },
      clock: { value: 0 },
      flare: { value: 0 },
      base: { value: 0 },
      departure: { value: 0 },
      handIndex: { value: t.skeleton.bones.indexOf(o.HandL) },
      cloth: { value: t.material.map },
      staffIndex: { value: t.skeleton.bones.indexOf(o.Staff) },
    },
    a = new Te(p1(c === 'low'), _n(s));
  ((a.name = 'Arhat / pilgrim staff'), (a.renderOrder = 13));
  const i = new Te(xm(), _n(s));
  ((i.material.defines.VOW = 1),
    i.scale.set(1.09, 1.02, 1.12),
    (i.name = 'Arhat / blessing'),
    (i.renderOrder = 13),
    e.add(a, i));
  const n = Wc(e, s, c);
  return { uniforms: s, staff: a, palm: i, crown: n };
}
function bm(e, t, o, c) {
  var p;
  const s = Qc(t);
  if (s) return vm(e, s, p1, o, c);
  const a = (p = t == null ? void 0 : t.group) == null ? void 0 : p.getObjectByName('Shaolin'),
    i = a == null ? void 0 : a.getObjectByName('Embroidered_cloth');
  if (!(i != null && i.isSkinnedMesh) || a.userData.build !== 'con') return;
  const n = new mt(),
    { uniforms: r } = Jc(n, i, { HandL: a.getObjectByName('HandL'), Staff: a.getObjectByName('Staff') }, o);
  (q0(e, j0(i.geometry, _n(r, !0), i.skeleton.bones.length)),
    n.traverse((f) => {
      f.isMesh && e.fx.keepMesh(f.geometry, f.material);
    }));
}
function km(e, t, o) {
  var x, M;
  const c = Qc(e);
  if (c) return gm(c, p1, t, o);
  const s = (x = e == null ? void 0 : e.group) == null ? void 0 : x.getObjectByName('Shaolin'),
    a = s == null ? void 0 : s.getObjectByName('Embroidered_cloth');
  if (!(a != null && a.isSkinnedMesh) || s.userData.build !== 'con') return;
  const i = new mt(),
    n = new mt();
  ((i.name = 'Shaolin / Arhat'), (i.visible = !1), i.add(n), n.scale.setScalar(r0 / o));
  const r = Of(s),
    p = {};
  r.name = 'Arhat / guardian';
  const f = new Set();
  (r.traverse((P) => {
    (P.isBone && ((p[P.name] = P), P.quaternion.identity(), P.scale.setScalar(1)),
      P.isSkinnedMesh && f.add(P.skeleton));
  }),
    (M = r.getObjectByName('Ornaments')) == null || M.removeFromParent());
  const l = r.getObjectByName('Embroidered_cloth');
  (l.clear(), n.add(r));
  const { uniforms: d, staff: h, palm: m, crown: u } = Jc(n, l, p, t);
  ((l.material = _n(d, !0)), (l.frustumCulled = l.castShadow = l.receiveShadow = !1), (l.renderOrder = 12));
  const v = l0(p, 'L'),
    g = l0(p, 'R'),
    y = new B(),
    b = new B(),
    w = new xe(),
    k = new B();
  function z(P, S) {
    for (let $ = P; $ != null && $.isBone; $ = $.parent) ($.updateMatrix(), S.applyMatrix4($.matrix));
  }
  return (
    p.Spine.scale.set(1.105, 1, 1.065),
    p.Neck.scale.set(1.09, 1.1, 1.07),
    p.HipL.rotation.set(-0.34, 0.15, 0.21),
    (p.KneeL.rotation.x = 0.419),
    p.HipR.rotation.set(-0.083, -0.11, -0.255),
    (p.KneeR.rotation.x = 0.35),
    (p.FootL.rotation.x = -0.079),
    (p.FootR.rotation.x = -0.267),
    {
      traced: !0,
      root: i,
      U: { uFlash: d.flare, uDissolve: d.departure },
      update(P, S, $) {
        const A = P.t,
          F = P.sw,
          j = (F == null ? void 0 : F.t) || 0,
          q = P.w * (1 - Bo(j, 0.107, 0.236)),
          L = Bo(j, 0.123, 0.25) * (1 - Bo(j, 0.317, 0.655)),
          I = 1 - Bo(A, 0.13, 0.777),
          C = Mn(A * 1.93),
          U = Mn(Zs * Bo(j, 0.237, 0.468));
        ((i.visible = S > 0.11),
          (d.clock.value = A),
          (d.swing.value = P.w),
          (d.base.value = i.position.y),
          p.Pelvis.position.set(-0.027 * L, 1.009 - 0.065 * L - 0.026 * I + 0.008 * C, 0.015 + 0.07 * L),
          p.Pelvis.rotation.set(0, 0.161 - 0.211 * q + 0.251 * L, 0),
          p.Spine.rotation.set(
            0.025 + 0.238 * L - 0.12 * q + 0.051 * I,
            0.095 - 0.232 * q + 0.153 * L,
            0.051 * q - 0.08 * L + 0.013 * C,
            'YXZ',
          ),
          p.Neck.rotation.set(
            0.031 + 0.39 * I + 0.11 * L + 0.032 * Mn(2.23 * A),
            -0.244 - 0.208 * L + 0.046 * Mn(A),
            0.014 * C,
            'YXZ',
          ),
          v(0.047 + 0.247 * L, 0.297 + 0.016 * C - 0.165 * L, 0.294 + 0.053 * I),
          z(p.HandL, m.position.set(0, 0, 0)),
          m.rotation.set(0.103 + 0.018 * C + 0.44 * L, -1.09 - 0.19 * L, 0.086 - 0.4 * L, 'YXZ'),
          g(
            -0.492 + 0.166 * q + 0.153 * L,
            0.068 + 0.589 * q - 0.084 * L + 0.025 * U,
            0.361 + 0.114 * q + 0.073 * L,
          ),
          p.HandR.rotation.set(-0.11, 0.29, -0.055),
          z(p.HandR, y.set(0, -0.021, 0.015)),
          z(p.Neck, k.set(0, 0.117, 0)),
          h.position.copy(y));
        let N = 0.063 + 0.029 * C - 0.64 * q,
          R = -0.18 - 0.064 * C,
          V = 1;
        if (F) {
          (w.copy(i.quaternion).invert(),
            b
              .set(F.x - P.px, 0.05 - i.position.y, F.z - P.pz)
              .applyQuaternion(w)
              .divideScalar(r0)
              .sub(y));
          const O = Bo(j, 0.119, 0.241) * (1 - Bo(j, 0.345, 0.7)),
            T = Zs - i0(b.z, -b.y);
          ((N = fr(N, T, O)),
            (R = fr(R, i0(b.x, wm(b.y, b.z)), O)),
            (V = fr(1, Wr(b.length() / Zc, 0.49, 1.6), O)));
        }
        (h.rotation.set(N, 0, -R, 'XYZ'), (h.scale.y = V), u.update(k, h, P, $));
      },
      dispose() {
        (u.dispose(), l.material.dispose(), h.material.dispose(), m.material.dispose());
        for (const P of f) P.dispose();
      },
    }
  );
}
const Fa = 2 * Math.PI,
  { sin: Js, cos: ei, min: zn, max: c0 } = Math,
  { smoothstep: Hr } = ie;
function Mm() {
  const e = [
      [-0.54, -0.12, 0.68],
      [-0.34, -0.46, 0.91],
      [0.13, -0.54, 0.96],
      [0.4, -0.32, 0.78],
      [0.49, 0.17, 0.75],
      [0.24, 0.36, 0.79],
      [0.06, 0.31, 0.86],
      [-0.08, 0.51, 1],
      [-0.43, 0.4, 0.82],
    ],
    t = [],
    o = [
      e.map(([s, a]) => [s * 0.72 - 0.13, -0.32, a * 0.71]),
      e.map(([s, a, i]) => [s * 0.95 - 0.065, i * 0.53, a * 1.03]),
      e.map(([s, a, i]) => [s, i - 0.056, a]),
      e.map(([s, a, i]) => [s * 0.86, i, a * 0.88]),
    ];
  for (let s = 0; s < e.length; s++) {
    const a = (s + 1) % e.length;
    for (let i = 1; i < o.length; i++) {
      const n = o[i - 1],
        r = o[i];
      t.push(...n[s], ...r[s], ...n[a], ...n[a], ...r[s], ...r[a]);
    }
    t.push(0, 0.937, 0.01, ...o[3][a], ...o[3][s], 0, -0.32, 0, ...o[0][s], ...o[0][a]);
  }
  const c = new ye();
  return (c.setAttribute('position', new re(t, 3)), c.computeVertexNormals(), c);
}
function zm() {
  return new Me({
    name: 'Shaolin / slate',
    vertexShader: `
      varying vec3 local,world,N,stone;
      void main(){
        mat3 m=mat3(instanceMatrix);
        vec3 sq=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
        N=normalize(m*(normal/max(sq,vec3(.000001))));
        local=position;
        stone=instanceColor; // grain offset, residual heat, dusting of snow
        // Split the exposed edge differently on each piece. All facets
        // sharing the same point must follow exactly the same displacement.
        vec2 cut=sin(position.zx*vec2(9.,6.)+stone.x);
        local.xz+=cut*(.056+.049*position.y);
        local.y+=.13*cut.x*cut.y;
        world=(modelMatrix*instanceMatrix*vec4(local,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader: `
      varying vec3 local,world,N,stone;
      ${me}
      void main(){
        if(world.y<.012)discard;
        vec2 p=local.xz+local.y*vec2(.39,.91)+stone.x;
        float grain=fbm(p*7.);
        float grit=vnoise(p*65.);
        float layer=local.y+local.x*.19+grain*.128;
        float bed=vnoise(vec2(layer*27.,p.x*3.));
        float light=max(0.,dot(N,vec3(-.48,.77,.417)));
        float snow=smoothstep(.57,.94,N.y)*smoothstep(.49,.76,grain+.13*grit)*stone.z;
        vec3 slate=mix(vec3(.026,.031,.046),vec3(.147,.151,.197),grain*bed+.15*grit);
        slate+=vec3(.137,.163,.214)*snow;
        float cut=smoothstep(.73,.85,bed)*smoothstep(.35,.76,grain);
        slate+=vec3(.103,.112,.127)*cut;
        vec3 color=slate*(.36+.38*max(N.y,0.)+.85*light);
        float occlusion=smoothstep(0.,.21,world.y);
        color*=.42+.58*occlusion;
        // Warm reflected light dies first. The cool cut faces remain.
        color+=vec3(.89,.37,.088)*stone.y*(.1+.51*(1.-occlusion)+.44*cut)*(.44+grain);
        vec3 H=normalize(normalize(cameraPosition-world)+vec3(-.48,.77,.417));
        color+=vec3(.122,.166,.215)*pow(max(dot(N,H),0.),21.)*(.19+grit);
        gl_FragColor=vec4(color,1.);
      }`,
  });
}
function Sm(e) {
  const o = new Wa(Mm(), zm(), 240),
    c = new Wa(
      new Vt(1, 1),
      new Me({
        name: 'Shaolin / occlusion',
        transparent: !0,
        depthWrite: !1,
        vertexShader: `
      varying vec2 coord;
      varying float opacity;
      void main(){
        coord=position.xy*2.;
        vec3 p=instanceMatrix[3].xyz;
        float height=length(instanceMatrix[1].xyz);
        opacity=.69*smoothstep(-.88*height,-.12*height,p.y)/(1.+max(0.,p.y)*3.1);
        vec2 axis=instanceMatrix[0].xz;
        vec2 side=instanceMatrix[2].xz;
        p.xz+=1.07*(coord.x*axis+coord.y*side);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,.031,p.z,1.);
      }`,
        fragmentShader: `
      varying vec2 coord;
      varying float opacity;
      void main(){
        float density=1.-smoothstep(.05,1.,dot(coord,coord));
        gl_FragColor=vec4(.002,.004,.009,density*density*opacity);
      }`,
        side: Ie,
      }),
      240,
    );
  ((c.material.forceSinglePass = !0),
    (c.instanceMatrix = o.instanceMatrix),
    (o.name = 'Shaolin / broken slate'),
    (c.name = 'Shaolin / contact'),
    o.instanceMatrix.setUsage(Rt),
    (o.instanceColor = new Yr(new Float32Array(720), 3).setUsage(Rt)));
  for (const r of [o, c]) (e.keepMesh(r.geometry, r.material, !0), (r.frustumCulled = !1), (r.count = 0));
  const s = [],
    a = new Wn();
  function i(r) {
    let p = 0;
    for (const f of s) {
      if (((f.t += r), f.t >= f.life)) continue;
      const l = c0(0, f.t);
      let d, h, m, u, v;
      if (f.flight) {
        const y = f.flight,
          b = 0.22 * y,
          w = zn(l, y),
          k = zn(b, c0(0, l - y)),
          z = w + 0.38 * k;
        ((d = 12 * (w * (y - w) + k * (b - k))),
          (h = f.speed * (w + 0.37 * k)),
          (m = f.tilt + f.spin * z),
          (u = z * 8.3),
          (v = f.yaw + f.spin * 0.64 * z));
      } else {
        const y = 1 - (1 - zn(1, l / 0.17)) ** 3,
          b = Hr(l, 0.125, 0.46);
        ((h = (0.18 * y - 0.043 * b) * f.w),
          (d = f.h * (-1.34 + 1.43 * y - 0.21 * b)),
          (m = f.tilt * (1.34 * y - 0.34 * b)),
          (v = f.yaw),
          (u = f.roll * y));
      }
      const g = 1 - Hr(l, f.life * 0.69, f.life);
      (a.position.set(f.x + f.dx * h, d - (1 - g) * f.h * 0.63, f.z + f.dz * h),
        a.rotation.set(m, v, u, 'YXZ'),
        a.scale.set(f.w * g, f.h * g, f.d * g),
        a.updateMatrix(),
        o.setMatrixAt(p, a.matrix),
        o.instanceColor.setXYZ(p, f.seed, (1 - zn(1, l / 0.74)) ** 3, f.snow),
        (s[p++] = f));
    }
    return (
      (s.length = o.count = c.count = p),
      (o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = !0),
      p > 0
    );
  }
  function n() {
    ((s.length = o.count = c.count = 0), o.removeFromParent(), c.removeFromParent());
  }
  return (r) => {
    (s.length || (e.scene.add(o, c), e.add({ update: i, dispose: n })), s.length < 240 && s.push(r));
  };
}
function Pm(e) {
  const t = [],
    o = [],
    c = [];
  function s(n, r, p, f, l, d, h) {
    let m = p;
    for (let u = 0; u <= l; u++) {
      const v = t.length / 3,
        g = d * (1 - (0.94 * u) / l),
        y = Js(m) * g,
        b = -ei(m) * g;
      t.push(n - y, 0, r - b, n + y, 0, r + b);
      const w = Math.hypot(n, r);
      if ((o.push(-1, w, 1, w), u === l)) break;
      (c.push(v, v + 1, v + 2, v + 2, v + 1, v + 3),
        h &&
          u > 1 &&
          u < l - 1 &&
          e() < 0.27 &&
          a.push([n, r, p + (e() > 0.5 ? 1 : -1) * (0.55 + e()), 0.09 + 0.21 * e(), 5, g * 0.62, !1]),
        (m = p + (e() - 0.5) * 1.62));
      const k = (f / l) * (0.63 + 0.74 * e());
      ((n += ei(m) * k), (r += Js(m) * k));
    }
  }
  const a = [];
  for (let n = 0; n < 11; n++)
    s(0, 0, (Fa * (n + e() * 0.72)) / 11, 0.67 + e() * 0.47, 13, 0.022 + e() * 0.017, !0);
  for (const n of a) s(...n);
  const i = new ye();
  return (i.setAttribute('position', new re(t, 3)), i.setAttribute('uv', new re(o, 2)), i.setIndex(c), i);
}
function Am() {
  const e = new Me({
    name: 'Shaolin / fractures',
    transparent: !0,
    depthWrite: !1,
    side: Ie,
    uniforms: { time: { value: 0 }, opacity: { value: 0 } },
    vertexShader: `
      varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float time,opacity;
      varying vec2 coord;
      void main(){
        float r=coord.y;
        float t=time-.124*r;
        float w=abs(coord.x);
        float alpha=(1.-smoothstep(.49,.94,w))*smoothstep(-.03,.027,t);
        float lip=1.-smoothstep(.08,.36,abs(coord.x+.44));
        float heat=pow(max(0.,1.-max(0.,t)*1.37),3.);
        vec3 ink=vec3(.005,.006,.012)+vec3(.091,.137,.18)*lip;
        ink+=vec3(1.34,.535,.126)*heat*(.19+lip+.53*(1.-w));
        gl_FragColor=vec4(ink,alpha*opacity*smoothstep(.02,.28,r));
      }`,
  });
  return ((e.forceSinglePass = !0), e);
}
function $m(e) {
  let t = 9141;
  const o = () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296,
    c = Sm(e),
    s = Pm(o),
    a = Am();
  return (
    e.keepMesh(s, a),
    {
      crack({ x: i, z: n }, { r, dur: p }) {
        const f = new Te(s, a.clone());
        ((f.name = 'Shaolin / fault'),
          (f.rotation.y = Fa * o()),
          f.position.set(i, 0.057, n),
          f.scale.set(r, 1, r),
          (f.renderOrder = 3),
          e.scene.add(f));
        const l = f.material.uniforms;
        return e.add({
          update(d) {
            l.time.value += d;
            const h = l.time.value;
            return ((l.opacity.value = 1 - Hr(h, 0.32 * p, p)), h < p);
          },
          dispose() {
            (f.removeFromParent(), f.material.dispose());
          },
        });
      },
      shards(i, n, r, p) {
        const f = e.budget < 0.5 ? 6 : 9,
          l = Fa * o(),
          d = zn(1.18, r / 3.35);
        for (let h = 0; h < f; h++) {
          const m = l + ((h + o() * 0.73) * Fa) / f,
            u = Js(m),
            v = ei(m),
            g = r * (0.431 + o() * 0.35),
            y = d * (0.54 + 0.68 * o()),
            b = e.budget < 0.5 ? 2 : 3 + Math.floor(o() * 3);
          for (let w = 0; w < b; w++) {
            const k = y * (w ? 0.13 + o() * 0.55 : 1.22),
              z = w ? (o() - 0.5) * 1.94 * y : 0,
              x = g + (w ? (o() - 0.38) * y * 1.47 : 0);
            c({
              x: i + u * x + v * z,
              z: n + v * x - u * z,
              dx: u,
              dz: v,
              w: k,
              h: k * (0.24 + 0.396 * o()),
              d: k * (0.45 + 0.37 * o()),
              tilt: (o() - 0.85) * 0.85,
              roll: (o() - 0.5) * 0.64,
              yaw: m + (o() - 0.5) * 0.94,
              t: (-0.04 * x) / r,
              life: p * (0.71 + 0.27 * o()),
              seed: o() * 73,
              snow: 0.19 + 0.78 * o(),
            });
          }
        }
      },
      rocks({ x: i, z: n }, { n: r, speed: p, up: f, scale: l, r: d }) {
        for (let h = 0; h < r; h++) {
          const m = Fa * o(),
            u = Js(m),
            v = ei(m),
            g = d * (0.49 + o() * 0.75),
            y = l * (0.19 + 0.83 * o() ** 2),
            b = (f * (0.35 + 0.48 * o())) / 12;
          c({
            x: i + u * g,
            z: n + v * g,
            dx: u,
            dz: v,
            flight: b,
            speed: p * (0.21 + 0.43 * o()),
            w: y,
            h: y * (0.42 + 0.39 * o()),
            d: y * (0.42 + 0.38 * o()),
            yaw: m,
            tilt: o() * Fa,
            spin: (o() - 0.5) * 31,
            t: 0,
            life: b * 1.22 + 0.47 + o() * 0.48,
            seed: o() * 73,
            snow: 0.2 + 0.55 * o(),
          });
        }
      },
    }
  );
}
function Fm(e, t) {
  const o = `
    ${e}
    ${me}
    uniform float uTime;
    const float span=${t.toFixed(3)};
    const vec3 pearl=vec3(1.32,.903,.48);
    const vec3 brass=vec3(.746,.363,.112);
    float facing(){
      return abs(dot(normalize(vN),normalize(cameraPosition-vW)));
    }
    vec2 grain(){
      return vLP.xy+vSeed+vLP.z*vec2(.43,.73);
    }
  `,
    c = `
    ${o}
    uniform vec3 uSun;
    void main(){
      float heat=vI.y,flash=vI.z;
      bool bead=vPart>3.5;
      float reach=bead?1.:clamp(1.+vLP.z/span,0.,1.);
      vec2 p=grain();
      float broken=fbm(p*8.3);
      float detail=vnoise(p*54.);
      float cloud=fbm(vec2(vLP.x+vLP.y*.43,vLP.z*.61)*8.3+vec2(vSeed,uTime*.8));
      float density=broken*.65+cloud*.35;
      float d=.65*reach+.35*density-vI.x*1.14;
      float edge=1.-smoothstep(.02,.09,d);
      float taper=smoothstep(.07,.81,reach+(.48-density)*.3);
      vec3 N=normalize(vN),V=normalize(cameraPosition-vW);
      float diff=max(dot(N,uSun),0.);
      float fres=pow(1.-min(1.,facing()),2.32);
      float spec=pow(max(dot(N,normalize(V+uSun)),0.),27.);
      float glint=1.-smoothstep(.003,.011+fwidth(broken),abs(broken-.51));
      if(d<0.)discard;
      float ridge=smoothstep(.48,.76,density+.17*detail);
      float leading=smoothstep(.81,.98,reach);
      // Shadows in the finger joints, fine seams of light in the knuckles.
      float finger=abs(fract(vLP.x/.1335+.5)-.5);
      float seam=(1.-smoothstep(.02,.19,finger))*leading;
      float occlusion=1.-.74*seam;
      if(vPart>.5 && vPart<1.5)fres*=.56;
      vec3 shade=mix(vec3(.043,.036,.035),brass,(.18+.67*diff)*(.38+.52*ridge));
      vec3 col=shade*occlusion+pearl*(.81*spec+.29*glint*ridge)*occlusion;
      col+=pearl*(.14+.46*ridge)*fres+brass*.57*edge;
      col+=pearl*(.047+.195*fres+.09*ridge)*heat*leading;
      col+=pearl*(.08+.36*fres)*flash;
      float alpha=taper*(.29+.29*ridge+.16*leading+.15*fres);
      if(bead){col+=brass*(.25+.64*fres)*heat;alpha=.81;}
      gl_FragColor=vec4(alpha*col,alpha);
    }
  `,
    s = `
    ${o}
    uniform float uLow;
    void main(){
      float t=smoothstep(.04,.81,1.+vLP.z/span);
      float haze=vnoise(grain()*13.-vec2(.0,uTime*.58));
      float rim=pow(1.-min(1.,facing()),1.82);
      float a=(.025+.355*rim)*t*smoothstep(.19,.75,haze)*vI.x*(1.-.25*uLow);
      gl_FragColor=vec4(mix(brass,pearl,vI.y)*a,1.);
    }
  `,
    a = `
    ${o}
    void main(){
      if(vW.y>vI.y)discard;
      float ripple=1.-vI.z;
      float h=vLP.y*.5+.5;
      float mist=fbm(vLP.xz*3.8+vec2(h*3.17,h*5.5-uTime*.41));
      float wind=.5+.5*sin(h*31.+mist*4.-uTime*3.);
      float rim=pow(1.-min(1.,facing()),1.4);
      float band=smoothstep(.82,1.,wind)*(.17+.69*ripple);
      float crest=smoothstep(vI.y-.19,vI.y,vW.y);
      float breath=smoothstep(.25,.65,mist)*(.38+.51*rim+.51*ripple);
      float a=(.033+rim*.69+band*.46+.58*crest)*breath;
      a*=vI.x*(1.-smoothstep(.77,.98,h))*smoothstep(.02,.15,h);
      gl_FragColor=vec4(mix(brass,pearl,wind)*a,a*.47);
    }
  `,
    i = `
    ${o}
    uniform float uLow;
    void main(){
      vec2 p=2.*vUv-1.;
      float n=vnoise(p*6.+vSeed);
      float grit=vnoise(p*24.+n);
      float density=.12+.68*smoothstep(.19,.87,n*.78+grit*.43);
      float light;
      if(vI.z<.999){
        float w=max(vI.y,.023);
        float d=length(p)+(.045+.35*w)*(n-.47);
        float outer=1.-smoothstep(.0,w*.43+.015,abs(d-(.966-w*.51)));
        float inner=1.-smoothstep(.0,w*1.58,abs(d-(.96-w)));
        light=(.53*outer+.12*inner)*density*(1.-smoothstep(.936,1.,length(p)));
      }else{
        float v=vUv.y;
        float width=pow(max(.0,sin(3.14159*v)),.73)*(1.-v*.44);
        float r=abs(p.x)/max(.001,width);
        float edge=1.-smoothstep(.012,.19,abs(r-.83));
        light=(.126+.63*edge+.22*(1.-smoothstep(.0,.21,r)))*(1.-smoothstep(.72,1.05,r))*density;
      }
      gl_FragColor=vec4(mix(brass,pearl,.46+.48*grit)*light*vI.x*(1.-.22*uLow),1.);
    }
  `,
    n = `
    ${o}
    uniform float uLow;
    void main(){
      float t=vUv.y;
      if(t>vI.z)discard;
      float n=fbm(vUv*vec2(6.,13.)-vec2(.3,uTime*.55));
      float x=2.*abs(vUv.x-.5)+.051*(n-.51);
      float beat=1.-smoothstep(.0,.21,abs(t-vI.y));
      float trace=1.-smoothstep(.004,.052,abs(x-.94));
      float wind=vnoise(vec2(x*55.,t*6.-uTime*2.8));
      float edge=(.43*trace+.21*wind*smoothstep(.62,.98,x))*(1.-smoothstep(.96,1.,x));
      float fade=smoothstep(.0,.093,t)*(1.-smoothstep(.93,1.,t));
      float light=(.021+beat*.12+edge)*fade*(.12+1.16*n)*vI.x;
      gl_FragColor=vec4(mix(brass,pearl,wind)*light*(1.-.23*uLow),1.);
    }
  `;
  return { fist: c, ghost: s, flat: i, shell: a, lane: n };
}
const jm = `
  float grain=vnoise(vW.xz*13.);
  col=vec3(.074,.094,.127)*(.15+diff)*(.48+grain)*(.96-.65*h);
  col+=vec3(.137,.176,.236)*smoothstep(.02,.097,h)*(1.-smoothstep(.11,.2,h))*grain;
  col=mix(col,vec3(.013,.009,.008),cr*.93);
  col+=vec3(.87,.35,.082)*heat*(.56*cr+.074*h*h);
  a*=.69*(1.-smoothstep(reveal-.24,reveal,d+.11*(grain-.5)));
`,
  qm = `
  uniform float uHead,uTail,uAlpha,uTime,uMode,uBlades,uOcc,uBar;
  uniform vec3 uCol,uHot;
  varying vec2 vUv;
  ${me}
  void main(){
    float d=uMode<.5?uHead-vUv.x:fract(uHead-vUv.x*uBlades);
    float t=d/max(uTail,.001),v=vUv.y;
    if(t<0.||t>1.)discard;
    vec2 p=vec2(v*9.,t*2.-uTime*1.8);
    float n=fbm(p);
    float r=v+(n-.5)*(.093+.13*t);
    float filament=vnoise(vec2(99.*r,2.*t+uTime));
    float mist=smoothstep(.14,.77,n)*smoothstep(.03,.57,v);
    float hairs=smoothstep(.52,.88,filament)*(.2+mist);
    float edge=1.-smoothstep(.002,.018+fwidth(r),abs(r-.932));
    float lead=1.-smoothstep(.0,.075+uBar,t);
    float pulse=(.092+.27*hairs)*mist+.52*edge*(.29+n)+.27*lead;
    float fade=(1.-smoothstep(.79,1.,v)*smoothstep(.95,1.,v))*smoothstep(.01,.29,v);
    fade*=uAlpha*pow(1.-t,1.31);
    vec3 tint=mix(vec3(.64,.348,.153),vec3(1.57,1.126,.67),n);
    tint+=min(uHot,vec3(2.))*(.14*lead+.07*edge);
    gl_FragColor=vec4(tint*pulse*fade,(.14*mist+uOcc*pulse)*fade);
  }`,
  Lm = `
  float wear=fbm(p*13.7+uRot*.56);
  float fleck=vnoise(p*132.+wear);
  float leaf=smoothstep(.22,.68,wear+.27*fleck);
  float shine=smoothstep(.59,.93,wear+.31*fleck);
  float density=.13+.51*leaf;
  float edge=1.-smoothstep(.982,1.,d);
  float stroke=min(1.,line)*(.67+.33*fleck)*density;
  vec3 brass=mix(vec3(.38,.17,.062),vec3(1.07,.672,.315),shine);
  col=brass*stroke*(.73+.41*uFlash)+vec3(.124,.037,.018)*fill*density;
  occ=.14*fill*density+.31*stroke;
  if(uMode>2.5 && uMode<3.5){col*=.72;occ*=.89;}
  col*=edge;occ*=edge;
`,
  Tm = `
  // Incense gathers around the relief before lifting off in fine strands.
  vec2 plane=vec2(vOP.x+vOP.z*.614,vOP.y+vOP.z*.213);
  float vapor=fbm(plane*vec2(2.8,1.26)-vec2(0.,uTime*.61));
  float flake=vnoise(plane*34.+n);
  float edge=smoothstep(.44,.79,vapor+.193*flake);
  float metal=mix(.47,1.05,edge);
  float inscribe=1.-smoothstep(.006,.023+fwidth(n),abs(n-.496));
  float intensity=.31+.27*edge+.183*fres;
  vec3 bronze=mix(vec3(.213,.093,.038),vec3(.96,.546,.204),diff);
  if(part==1||part==2)bronze*=vec3(.68,.51,.44);
  if(part==5)bronze*=.23;
  vec3 col=bronze*(.33+.67*metal)*(.75+.24*uGlow);
  col+=vec3(1.22,.87,.46)*(.64*spec+.46*fres+.14*inscribe*edge+.32*burn);
  col+=vec3(.9,.54,.25)*(.11+.42*fres)*uFlash;
  if(part==4){
    // The eye slits, teeth and halo share the same gilt in the base model.
    bool halo=vOP.z<-.3;
    bool fang=uFootFade==0.&&abs(vOP.x)<.2;
    col=halo?vec3(1.04,.57,.28):fang?vec3(.55,.34,.16)*(.4+diff):vec3(1.61,.95,.383);
    intensity=halo?(.11+.52*edge):.79;
  }
  if(part==6){
    float radius=length(vOP.xy);
    float tip=smoothstep(.51,1.21,radius);
    float tufts=sin(atan(vOP.y,vOP.x)*23.+4.*vapor+2.*radius);
    intensity*=smoothstep(.18,.62,vapor+.22*tufts)*(1.-.83*tip);
    col+=vec3(.41,.24,.094)*edge*tip;
  }
  if(part==5){col=vec3(.026,.012,.008);intensity=.65;}
  if(intensity<.023)discard;
  float a=uAlpha*intensity*mix(1.-uFootFade,1.,smoothstep(.02,.55,h));
  gl_FragColor=vec4(col,a);
`,
  Rm = `
  vec2 uv=vec2(vOP.x+vOP.z*.73,vOP.y+vOP.z*.31);
  float wisp=fbm(uv*vec2(4.9,2.26)-vec2(.31,uTime*.86));
  float fog=smoothstep(.15,.78,wisp);
  float gain=.108+.34*fog;
  if(uMode>2.5){
    // The flying echo dissolves in the air between the staff and the ground.
    gain*=.48*smoothstep(.29,.67,wisp);
    col*=vec3(.88,.89,.97);
  }
  if(uMode>1.5&&uMode<2.5)gain*=.87;
  col=mix(col,vec3(dot(col,vec3(.28,.56,.16))),.18)*gain;
  occ*=.27+.36*fog;
`,
  ef = [0.315, 0.316, 0.329],
  Vm = [0.137, 0.169, 0.219];
function f0(e, t) {
  return {
    emit(o, c, s, a, i, n, r, p, f, l, d, h = 1, m, u, v) {
      const g = t ? 0.88 : 0.62;
      e.emit(o, c, s, a, i, n, r, p * g, f * g, t ? ef : l, t ? Vm : d, h * (t ? 0.59 : 0.72), m, u, v);
    },
  };
}
function Cm(e) {
  Lo(e, { thieulam: j4, thieulamQuyen: q4 });
  const { ring: t, dome: o, burst: c, glow: s } = e.wudang;
  return {
    ...$m(e),
    arhat: km,
    warmArhat: bm,
    ring: t,
    dome: o,
    burst: c,
    glow: s,
    staff: { smear: qm, seal: Lm, solid: Tm, shell: Rm },
    fistShaders: Fm,
    dent: jm,
    get time() {
      return e.time;
    },
    get camera() {
      return e.camera;
    },
    add: (a) => e.add(a),
    ember: (a, i, n, r) => e.ember(a, i, n, r * 0.62),
    sparks: f0(e.sparks, !1),
    smoke: f0(e.smoke, !0),
    flash(a, i, n, r, p) {
      e.flash(a, i, n * 0.46, r * 0.84, p);
    },
    dust(a, i) {
      e.dust(a, { ...i, a: i.a * 0.57, size: i.size * 0.86, color: ef });
    },
  };
}
const Dr = [0.002, 0.033, 0.061],
  Oa = [0.19, 1.17, 1.66],
  ta = [1.63, 2.96, 3.11],
  Nn = [0.23, 0.48, 0.65],
  Im = 7657727;
function Um(e) {
  const { line: t, u: o, local: c } = e;
  for (let s = 0; s < (c ? 12 : 4); s++) {
    const a = s % 2 ? 1 : -1;
    t(24, 0.19, s % 3 ? Oa : ta, 0.39 + o * 0.54, (i, n) => {
      const r = 0.59 * o + 0.41 * n,
        p = 3.7 * (1 - r) + 0.67,
        f = s * 2.4 + 3.4 * r;
      i.set(a * (0.9 + p * 0.87 * te(f)), r * r * (1.2 + 0.51 * fe(s)), p * fe(f) - 2.24 * r);
    });
  }
  Ot(e, 4, ta, 0.89);
}
function _m({ line: e, h: t, local: o, mark: c }, s) {
  if (t >= 0 && !c) return;
  const a = t < 0 ? 0 : Oe(t, 0, 2.34);
  for (let i = 0; i < (o ? 6 : 3); i++) {
    const n = 1.53 + i * 2.4 + 0.64 * (we(i) - 0.5),
      r = i % 2 ? 1 : -1,
      p = s - n;
    if (p < 0) break;
    const f = Oe(p, 0, 2.2) * (1 - a * 0.38),
      l = (d, h) => {
        const m = r * (h * (6.94 + we(i) * 1.67) + 0.37 * Ha(p, 3) + 0.72 * a),
          u = (1.72 - 1.61 * h) * (0.76 + 0.25 * we(i + 81) + 0.12 * a);
        d.set(r * (1.13 + 0.54 * we(i + 9)) + u * fe(m), 0.02, n + u * te(m) * 1.28);
      };
    (e(30, 0.87, Dr, 0.88 * f, l, !0), e(30, 0.179, Oa, (0.53 - 0.26 * a) * f, l, !0));
  }
  if (s > 1.6)
    for (const i of [-1, 1]) {
      const n = (r, p) => {
        const f = s * p;
        r.set(i * (3.23 + 0.48 * fe(f * 1.37 + a + i) + 0.17 * te(1 + f * 3.16)), 0, f);
      };
      (e(49, 0.88, Dr, 0.83, n, !0), e(49, 0.164, Nn, 0.61, n, !0));
    }
}
const Nm = {
    color: Im,
    decay: 0.18,
    life: 6.8,
    pad: 18,
    draw(e) {
      const { line: t, h: o, local: c, full: s, t: a, front: i } = e;
      if (i == null) return Um(e);
      if ((_m(e, i), o < 0)) {
        const n = e.rise;
        for (let r = 0; r < (c ? 4 : 2); r++) {
          const p = r % 2 ? 1 : -1,
            f = (l, d) => {
              const h = 4.56 * d + 0.47 * r,
                m = (1.35 - d) * n,
                u = p * (3.87 - 1.52 * d + 0.18 * fe(a * 11 + d * 4));
              l.set(u, 3.4 * n * d + m * (1 - fe(h)), i - m * (1.2 + te(h)) - 0.56 * fe(h));
            };
          (t(26, 0.24, Oa, 0.99, f), t(26, 0.092, ta, 0.77, f));
        }
        if (n > 0.2)
          for (let r = 0; r < (s ? 13 : 6); r++) {
            const p = (we(r) + a * 1.79) % 1;
            t(8, 0.132, ta, te(p * Re) * n, (f, l) => {
              const d = (2 * we(11 + r) - 1) * 3.73,
                h = p + 0.19 * l;
              f.set(d, 3.6 * n * (1 - h * h) + 1.63 * h, i - 0.52 + 0.27 * te(7 * h + r) - 1.8 * h * h);
            });
          }
      } else {
        const n = Dt(-5.2 * o),
          r = 1 - Oe(o, 0.05, 0.8);
        if (r > 0)
          for (let p = 0; p < (s ? 18 : c ? 10 : 5); p++) {
            const f = we(p),
              l = 7.31 * (f - 0.5),
              d = 12.33 + 3.14 * we(19 + p),
              h = (m, u) => {
                const v = 0.93 * o + 0.61 * u;
                m.set(
                  l * (0.55 + 0.75 * v),
                  Rn(0.02, (3.51 + 2.24 * we(p + 8)) * 4 * v * (1 - v)),
                  d + (we(p + 6) - 0.5) * 2.33 * v,
                );
              };
            (t(10, 0.26, Oa, r * 0.66, h), t(10, 0.119, ta, r * (0.42 + 0.48 * n), h));
          }
        if (r > 0)
          for (let p = -1; p <= 1; p++) {
            const f = (l, d) => {
              const h = (we(d * 16 + p * 7) - 0.5) * 1.79;
              l.set(
                p * (1.56 + 1.19 * d) + h,
                8.16 * d,
                13.52 + 1.42 * d * p + 0.42 * te(17 * d + p) + 0.62 * h,
              );
            };
            (t(18, 0.34, Oa, r * 0.74, f), t(18, 0.156, ta, r * (0.32 + 0.94 * n), f));
          }
        Ot(e, 3.52, ta, 1.18, 13.74);
      }
    },
  },
  tf = [0.032, 0.042, 0.068],
  ks = [1.87, 0.76, 0.215],
  Va = [1.24, 2.19, 3.1];
function Om(e) {
  const { line: t, local: o, u: c, ground: s } = e;
  for (let a = 0; a < (o ? 20 : 6); a++) {
    const i = a % 2 ? 1 : -1,
      n = we(a + 23),
      r = we(a + 7);
    t(9, 0.142, a % 4 === 0 ? s : Va, 0.57 + c * 0.47, (p, f) => {
      const l = 0.73 * c + 0.27 * f;
      p.set(
        i * ((1 - l) * (1.3 + 2 * n) + 0.34),
        l * l * (0.35 + 3.46 * r),
        (0.5 - r) * (1 - l) * 9 + l * 0.62,
      );
    });
  }
  Ot(e, 3.6, Nn, 0.8);
}
function Wm(e) {
  const { line: t, front: o, h: c, local: s } = e;
  if (e.mark) {
    for (let a = 0; a < (s ? 4 : 2); a++) {
      const i = (a % 2 ? 1 : -1) * (a < 2 ? 2.56 : 0.84);
      for (let n = 0; n < (s ? 7 : 5); n++) {
        const r = we(a * 9 + n),
          p = 0.7 + 2.36 * n + 0.68 * (a % 2) + r * 1.27;
        if (r < 0.16) continue;
        if (p > o) break;
        const f = i + (n % 2 ? 0.19 : -0.19) + 0.31 * (r - 0.5),
          l = Dt((p - o) * 1.7 - c),
          d = (h, m) => {
            const u = 5.18 * (m - 0.5) + 0.73 * (r - 0.5);
            h.set(f + (0.35 + 0.14 * r) * te(u), 0.018, p + (0.38 + 0.17 * r) * fe(u));
          };
        (t(11, 0.39, tf, 0.96, d, !0), t(11, 0.135, Va, 0.057 + 0.181 * r + 0.78 * l, d, !0));
      }
    }
    for (const a of [-1, 1]) {
      const i = (n, r) => n.set(a * (3.14 + 0.16 * te(32 * r + a) + 0.091 * fe(22 * r)), 0, o * r);
      (t(23, 0.61, Dr, 0.92, i, !0), t(23, 0.143, Nn, 0.68, i, !0));
    }
  }
}
const Hm = {
    color: 10346495,
    decay: 0.18,
    life: 6.7,
    pad: 21,
    intro: Om,
    draw(e) {
      var f;
      const { line: t, h: o, t: c, local: s, full: a, front: i = -3.1 } = e,
        n = o < 0 ? 0 : Dt(-5.8 * o),
        r = 1 - Oe(o, 1.17, 1.68);
      if ((o >= 0 && Wm(e), r > 0))
        for (let l = 0; l < 3; l++) {
          const d = (f = e.ranks) == null ? void 0 : f[l];
          if (!(d == null || d > 18.5)) {
            for (const h of [-1, 1]) {
              const m = (u, v) => {
                const g = h * (3.29 - 0.52 * v);
                u.set(g, 0.11 + v * 0.71 + te(Re * v) * 0.36, d - 4.3 * (1 - v));
              };
              (t(11, 0.24, Nn, 0.86 * r, m), t(11, 0.085, Va, 0.74 * r, m));
            }
            if (!(l < 2))
              for (let h = -3; h <= 3; h += s ? 1 : 2) {
                const m = 1.74 + 0.15 * fe(h + c * 13),
                  u = (g, y) => g.set(h * (1 - 0.18 * y), m + (1 - y) * 0.78, d - 4.52 * (1 - y)),
                  v = r * (0.69 + 0.58 * n);
                (t(4, 0.24, tf, r, u), t(4, 0.116, Va, v, u));
                for (const g of [-1, 1])
                  t(4, 0.133, ks, v, (y, b) => {
                    (u(y, 1 - 0.19 * b), (y.x += g * b * 0.274));
                  });
              }
          }
        }
      if (o < 0) {
        Ot(e, 3.2, Nn, 0.83, i);
        return;
      }
      const p = 1 - Oe(o, 0.1, 0.57);
      if (p > 0)
        for (let l = -3; l <= 3; l += s ? 1 : 2) {
          const d = l * 0.92,
            h = (m, u) => {
              const v = we(l * 7 + u * 13) - 0.5;
              m.set(d + 0.77 * v, u * (4.31 + 2.86 * we(l + 4)), i - u * 2.7 + v * 0.63);
            };
          (t(14, 0.39, Oa, p * 0.89, h), t(14, 0.222, Va, p * (0.46 + 0.84 * n), h));
        }
      if (p > 0 && s)
        for (const l of [-1, 1])
          for (const d of [-1, 1]) {
            const h = (m, u) => {
              const v = 2.77 + u * (3.25 + 0.87 * d) + 0.43 * te(11 * u - 14 * o);
              m.set(l * (2.83 + 0.42 * fe(u * 8 + 7 * o)), v, i - 0.48 - u * (4.31 + 0.77 * d));
            };
            (t(18, 0.46, [1.78, 0.066, 0.022], p, h),
              t(18, 0.148, ks, p * (0.77 + 0.54 * n), (m, u) => {
                (h(m, u), (m.y += 0.23));
              }));
          }
      if (r > 0)
        for (let l = 0; l < (a ? 18 : 6); l++) {
          const d = l % 2 ? 1 : -1,
            h = d * (0.62 + 2.5 * we(l)),
            m = we(67 + l),
            u = (o * 2.8 + we(16 + l)) % 1;
          t(6, 0.109, l % 2 ? ks : Va, r * te(Re * u), (v, g) => {
            const y = u + 0.11 * g;
            v.set(h * (0.85 + 0.28 * y), (0.67 + m) * 4 * y * (1 - y), i - 4 * y);
          });
        }
      Ot(e, 2.84, ks, 0.89, e.contact);
    },
  },
  pr = new Map();
function of(e) {
  if (pr.has(e)) return pr.get(e);
  const t = [],
    o = [],
    c = [];
  for (let a = 0; a < e; a++) {
    const i = a < 12,
      n = i ? 36 : 3,
      r = (a * 0.618034 + 0.37) % 1,
      p = (a * 0.7548777 + 0.5) % 1,
      f = (a * 0.41421 + 0.317) % 1;
    for (let l = 0; l <= n; l++) {
      const d = t.length / 3;
      for (const h of [-1, 1]) (t.push(h, l / n, a), c.push(r, p, f));
      l < n && o.push(d, d + 1, d + 2, d + 2, d + 1, d + 3);
    }
  }
  const s = new ye();
  return (
    s.setAttribute('position', new re(t, 3)),
    s.setAttribute('seed', new re(c, 3)),
    s.setIndex(o),
    pr.set(e, s),
    s
  );
}
const Dm = `
  uniform float age,mode,reach,tipHeight;
  attribute vec3 seed;
  varying vec2 vUV;
  varying vec3 vData;
  void main(){
    float x=position.x,u=position.y,row=position.z;
    bool drop=row>11.5;
    float a=seed.x,b=seed.y,c=seed.z;
    float s=mod(row,2.)<.5?-1.:1.;
    float t=age,pi=3.141593;
    float width=.12,alpha=1.,hue=0.;
    vec3 p=vec3(0.);
    // W drives a crown of spray out from the foot of the pole.
    // R throws the water back from a transverse bank of mist.
    if(mode==2.||mode==4.){
      bool flag=mode==2.;
      float launch=flag?.201:floor(a*3.)*.5+.012;
      float k=(t-launch-b*.099)/(flag?.683:.696);
      float f=clamp(k+(drop?.046*u:.0),.0,1.);
      float arc=drop?a*6.283185:row*.523599+.939*u;
      float lift=max(0.,4.*f*(1.-f));
      float crest=.49+.36*sin(arc*7.+t*3.)+.15*sin(arc*23.);
      if(flag){
        float r=.18+(4.96+1.02*c)*(2.-f)*f;
        p=vec3(cos(arc)*r,.035+lift*(drop?.37+b*1.07:crest*.62),sin(arc)*r-.7);
      }else{
        p=vec3(drop?b*7.-3.5:(u-.5)*7.,.06+lift*(drop?.45+2.*c:1.73*crest),
               -5.+f*(drop?4.+c*3.:1.51+b));
      }
      alpha=(1.-smoothstep(.367,.976,k))*smoothstep(-.026,.111,k);
      width=flag?.182:.453;
      hue=b<.25?.75:.04;
    }else if(mode==3.){
      // Bow wave on E. Water curls out from the tip and sheds individual
      // flecks. Its wings open and collapse on the finishing thrust.
      float end=smoothstep(2.992,3.076,t);
      float f=drop?fract(t*(1.86+.97*a)+c):u;
      float k=f+(drop?.066*u:0.);
      float wall=sin(pi*k);
      float curl=sin(7.1*k-8.2*t+c*3.);
      float line=sqrt(max(0.,k))*(1.117+.371*c+.621*end);
      p.x=s*(.081+line+.179*wall*curl+(drop?f*.87:0.));
      p.y=.74-.53*k+wall*((drop?1.09:.469)*b+.237*curl+.12);
      p.z=reach+.722-k*k*(3.6+1.39*a)-k*.88-b*.35+end*1.481;
      width=.078+.198*b;
      alpha=smoothstep(.0,.163,t)*(1.-smoothstep(3.04,3.353,t))*(1.-smoothstep(.58,1.,f));
      if(drop)alpha*=smoothstep(0.,.123,f);
      hue=c>.78?.84:.014;
    }else if(mode==5.){
      // Low asymmetric slipstreams peel off the feet and die in place.
      float l=drop?b+.027*u:u;
      float k=clamp((age-l*.16)*3.9,0.,1.);
      float swell=sin(l*pi);
      p.z=l*reach;
      p.x=s*(.076+.55*a*swell+.73*k*c+.068*sin(l*9.+c*8.));
      p.y=.055+(.11+.47*b)*swell*(.29+.91*k)+.37*float(drop)*sin(pi*k);
      width=.099+a*.072;
      alpha=smoothstep(.0,.087,reach)*(1.-smoothstep(.18,1.,k))*smoothstep(.0,.17,k+.053);
      hue=a>.83?.8:.0;
    }else{
      bool normalHit=mode==0.,feint=mode==1.;
      float fire=feint?.48:.109;
      float outTime=feint?reach/75.:normalHit?.067:.1;
      float phase=(t-fire)/outTime;
      float head=clamp(phase,0.,1.);
      float end=feint?.56:normalHit?.246:.386;
      float progress=drop?b:head*u;
      float k=clamp((t-fire-progress*outTime)/end,0.,1.);
      float theta=c*6.283185+progress*(normalHit?3.5:7.)-t*3.;
      float radius=(.112+.4*b)*(.2+sin(pi*progress)*.79+k*.412);
      if(normalHit)radius*=.69;
      p.z=.164+progress*(reach-.164);
      // Narrow twisting air around the shaft. Below it, shallow waves
      // separate and fall back into the furrow from near to far.
      if(drop){
        float j=k+.036*u;
        p.x=s*(.02+j*(a*1.47+.11));
        p.z+=j*(1.36+1.5*c);
        p.y=normalHit?mix(tipHeight,.86,b)+.45*sin(j*pi*1.46)*c:.048+sin(j*pi)*(.16+1.16*c);
        alpha=smoothstep(.0,.029,k)*(1.-smoothstep(.22,.92,k));
      }else{
        if(row<7.5||normalHit){
          p.x=cos(theta)*radius;
          p.y=mix(tipHeight,feint?.95:.86,progress)+sin(theta)*radius;
          width=.051+.133*b;
          hue=a>.72?.79:.023;
        }else{
          p.x=s*(.094+.4*c+.51*k+.116*sin(p.z*3.+c));
          p.y=.041+.258*sin(pi*k)*(.71+.3*cos(4.*p.z+c*4.));
          width=.173+.112*b;
        }
        alpha=smoothstep(.0,.14,phase)*(1.-smoothstep(.12,.99,k));
      }
      if(normalHit)alpha*=.71;
    }
    // Width in view space keeps the finest jets legible at high elevations.
    vec4 v=modelViewMatrix*vec4(p,1.);
    float taper=max(0.,sin(u*3.14159));
    vec2 tilt=normalize(vec2(c-.5,.54+.28*b));
    v.xy+=x*tilt*(drop?.006+.022*a:width)*(.08+.92*sqrt(taper));
    vData=vec3(alpha,drop?-1.:hue,a);
    vUV=position.xy;
    gl_Position=projectionMatrix*v;
  }
`,
  Em = `
  uniform float age,opacity;
  varying vec2 vUV;
  varying vec3 vData;
  ${me}
  void main(){
    if(vData.x<=.002)discard;
    float x=vUV.x,t=vUV.y;
    float envelope=sin(t*3.14159)*vData.x*opacity;
    vec3 pearl=vec3(.708,1.364,1.746),brass=vec3(2.167,1.129,.38);
    if(vData.y<0.){
      vec3 color=vData.z>.876?brass:pearl;
      float k=envelope*(1.-x*x);
      gl_FragColor=vec4(color*k*.842,k*.387);
      return;
    }
    vec2 q=vec2(t*13.-age*8.1+vData.z*41.,x*1.61+vData.z*29.);
    float body=1.-smoothstep(.25,.993,abs(x));
    float n=vnoise(q),f=vnoise(q*3.69+.57*n);
    float ice=smoothstep(.176,.87,n*.61+f*.392);
    float spine=abs(x+.318*(n-.5));
    float glint=1.-smoothstep(.0,.194+fwidth(x)*.38,spine);
    vec3 light=mix(pearl,brass,vData.y);
    float a=body*envelope*ice;
    vec3 color=light*(.082+.516*glint+.291*smoothstep(.619,.928,ice));
    gl_FragColor=vec4(color*a,a*.34);
  }
`,
  Bm = [0.42, 1.301, 1.04, 3.36, 1.846, 0.57, 0.655],
  Qm = [0.74, 1.14, 1.09, 1.01, 0.815, 1.02, 1.16];
function af(e, t, o) {
  const c = {
      tipHeight: { value: e === 1 ? 1.2 : 1.05 },
      age: { value: 0 },
      mode: { value: e },
      reach: { value: t },
      opacity: { value: o },
    },
    s = new Me({
      name: 'Vanguard / wake',
      vertexShader: Dm,
      fragmentShader: Em,
      uniforms: c,
      transparent: !0,
      premultipliedAlpha: !0,
      depthWrite: !1,
      side: Ie,
    });
  return ((s.forceSinglePass = !0), s);
}
function Ym(e) {
  e.keepMesh(of(44), af(0, 1, 0));
}
function Xm(e, t, o, c, s) {
  var k, z;
  const a =
      o === 0 && (((k = t.kit) == null ? void 0 : k.charge) >= 1 || ((z = t.kit) != null && z.allyFull))
        ? 6
        : o,
    i = t.pos,
    n = c == null ? void 0 : c.dir,
    r = c != null && c.pos ? c.pos.x - i.x : (n == null ? void 0 : n.x) || 0,
    p = c != null && c.pos ? c.pos.z - i.z : (n == null ? void 0 : n.z) || 0,
    f = Math.hypot(r, p) > 0.001 && o !== 2 && o !== 3 ? Math.atan2(r, p) : t.facing,
    l = a === 6 ? 7 : a === 1 ? 9 : a === 0 ? Math.min(4.2, Math.hypot(r, p) || 3.3) : 0,
    d = a === 0 ? l + ((c == null ? void 0 : c.radius) || 0.45) + 1 : l,
    h = i.x + d * Math.sin(f),
    m = i.z + d * Math.cos(f),
    u = af(a, l, Qm[a] * (t.live ? 1 : 0.49)),
    v = u.uniforms,
    g = e.budget < 0.61 ? 44 : o === 0 && a === 0 ? 62 : o === 1 || o === 4 ? 212 : 144,
    y = new Te(of(g), u);
  ((y.name = 'cinder-qi/lake'),
    y.position.set(i.x, 0, i.z),
    (y.rotation.y = f),
    (y.frustumCulled = !1),
    (y.renderOrder = 14),
    e.scene.add(y));
  let b = 0;
  const w = new B();
  e.add({
    update(x) {
      var M, P, S, $;
      if (((b += x), b >= Bm[a] || ((o === 3 || o === 1) && t.dead))) return !1;
      if (((v.age.value = b), o === 0 && (a === 0 || b < 0.114)))
        (w.set(0, -1, 0),
          (P = (M = t.model) == null ? void 0 : M.getAnchor) == null || P.call(M, 'weaponTip', w),
          w.y > 0 &&
            Math.hypot(w.x - i.x, w.z - i.z) < 4 &&
            (y.position.set(w.x, 0, w.z),
            (v.tipHeight.value = a === 6 ? Math.min(1.2, w.y) : w.y),
            (y.rotation.y = Math.atan2(h - w.x, m - w.z)),
            (v.reach.value = Math.max(0.5, Math.hypot(h - w.x, m - w.z)))));
      else if (o === 1 && b < 0.416)
        (y.position.set(i.x, 0, i.z),
          (y.rotation.y = Math.atan2(h - i.x, m - i.z)),
          (v.reach.value = Math.max(0.5, Math.hypot(h - i.x, m - i.z))));
      else if (o === 3) {
        const A = t.facing - y.rotation.y;
        ((y.rotation.y += Math.atan2(Math.sin(A), Math.cos(A)) * Math.min(1, x * 14)),
          w.set(0, -1, 0),
          ($ = (S = t.model) == null ? void 0 : S.getAnchor) == null || $.call(S, 'weaponTip', w));
        const F = w.y > -0.3 && Math.hypot(w.x - i.x, w.z - i.z) < 4;
        (y.position.set(F ? w.x : i.x, 0, F ? w.z : i.z), (v.reach.value = F ? 0 : 1.8));
      } else if (o === 5 && b < 0.21) {
        const A = i.x - y.position.x,
          F = i.z - y.position.z,
          j = Math.hypot(A, F);
        (j > 0.01 && (y.rotation.y = Math.atan2(A, F)),
          (v.reach.value = j > 0.01 ? j : s ? Math.min(7.14, b * 42) : 0));
      }
      return !0;
    },
    dispose() {
      (y.removeFromParent(), u.dispose());
    },
  });
}
const Ms = 0,
  no = 1,
  ft = 2,
  mn = 3,
  Km = 4,
  so = 5,
  p0 = 6,
  yo = 0,
  Gm = 1,
  Zm = 2,
  wo = 3,
  Jm = 4,
  u0 = 5,
  d0 = 6,
  e5 = 7,
  t5 = 8,
  ur = new Map(),
  o5 = (e) => nf(e, !1),
  a5 = (e) => nf(e, !0);
function nf(e, t) {
  const o = e + t;
  if (ur.has(o)) return ur.get(o);
  const c = e === 'high',
    s = e === 'low',
    a = [],
    i = [],
    n = [],
    r = c ? 10 : s ? 6 : 8,
    p = new B(0, 1, 0),
    f = new B(0, 0, 1);
  function l(x, M, P = yo, S = p, $ = r) {
    const A = new B(1, 0, 0);
    Math.abs(S.x) > 0.88 && A.copy(f);
    const F = new B().crossVectors(S, A).normalize();
    A.crossVectors(F, S);
    const j = a.length / 3;
    for (let L = 0; L < x.length; L++) {
      const [I, C, U, N, R = N] = x[L];
      for (let V = 0; V < $; V++) {
        const O = (2 * Math.PI * V) / $,
          T = N * Math.cos(O),
          D = R * Math.sin(O);
        if ((a.push(I + T * A.x + D * F.x, C + T * A.y + D * F.y, U + T * A.z + D * F.z), i.push(M, P), L)) {
          const _ = j + (L - 1) * $ + V,
            E = V === $ - 1 ? _ + 1 - $ : _ + 1;
          n.push(_, E, _ + $, _ + $, E, E + $);
        }
      }
    }
    if (M === ft && S === p) return;
    const q = j + (x.length - 1) * $;
    for (let L = 1; L < $ - 1; L++) n.push(j, j + L + 1, j + L, q, q + L, q + L + 1);
  }
  function d(x, M, P, S, $, A = yo, F = s ? 4 : 6) {
    const j = new B().fromArray(M).sub(new B().fromArray(x)).normalize();
    l(
      [
        [...x, P],
        [...M, S],
      ],
      $,
      A,
      j,
      F,
    );
  }
  if (t) {
    (l(
      [
        [0, 1.22, -1, 0.09, 0.15],
        [0, 1.24, -0.88, 0.268, 0.33],
        [0, 1.21, -0.64, 0.358, 0.414],
        [0, 1.19, -0.36, 0.295, 0.329],
        [0, 1.16, -0.1, 0.31, 0.34],
        [0, 1.165, 0.24, 0.344, 0.407],
        [0, 1.22, 0.53, 0.336, 0.46],
        [0, 1.21, 0.752, 0.23, 0.366],
        [0, 1.19, 0.87, 0.085, 0.179],
      ],
      Ms,
      yo,
      f,
    ),
      l(
        [
          [0, 1.15, 0.53, 0.247, 0.295],
          [0, 1.46, 0.57, 0.289, 0.367],
          [0, 1.76, 0.724, 0.206, 0.336],
          [0, 1.964, 0.945, 0.174, 0.279],
          [0, 2.052, 1.08, 0.122, 0.13],
        ],
        Ms,
        wo,
      ),
      l(
        [
          [0, 1.927, 0.892, 0.083, 0.095],
          [0, 1.928, 1.106, 0.173, 0.24],
          [0, 1.923, 1.26, 0.152, 0.238],
          [0, 1.819, 1.403, 0.114, 0.152],
          [0, 1.695, 1.57, 0.111, 0.124],
          [0, 1.663, 1.66, 0.089, 0.08],
        ],
        Ms,
        wo,
        f,
      ),
      l(
        [
          [0, 2.038, 1.102, 0.11, 0.11],
          [0, 2.033, 1.25, 0.165, 0.142],
          [0, 1.917, 1.42, 0.113, 0.084],
          [0, 1.798, 1.589, 0.023, 0.034],
        ],
        no,
        wo,
        f,
      ),
      d([0, 2.168, 1.21], [0, 1.815, 1.586], 0.031, 0.014, ft, wo));
    for (const x of [-1, 1]) {
      (d([0.092 * x, 2.08, 1.1], [0.158 * x, 2.326, 1.143], 0.067, 0.005, so, wo),
        d([0.159 * x, 1.984, 1.295], [0.148 * x, 1.965, 1.354], 0.022, 0.012, p0, wo),
        d([0.15 * x, 2.023, 1.099], [0.107 * x, 1.67, 1.579], 0.026, 0.017, ft, wo),
        d([0.114 * x, 1.67, 1.56], [0.27 * x, 1.732, 0.43], 0.011, 0.016, so),
        d([0.27 * x, 1.732, 0.43], [0.134 * x, 1.864, 0.521], 0.013, 0.015, ft));
      for (const M of [!0, !1]) {
        const P = M ? Gm : Zm,
          S = M ? 1 : -1,
          $ = x * 0.185;
        (l(
          [
            [$, 0.102, S * 0.623, 0.043],
            [$, 0.215, S * 0.665, 0.058],
            [$, 0.416, S * 0.682, 0.041],
            [$, 0.611, S * (M ? 0.629 : 0.812), 0.069, 0.083],
            [$, 0.78, S * 0.63, 0.093, 0.117],
            [$, 1.06, S * 0.599, 0.165, 0.225],
            [$, 1.34, S * 0.596, 0.124, 0.204],
          ],
          Ms,
          P,
        ),
          l(
            [
              [$, 0.014, S * 0.624 + 0.041, 0.081, 0.099],
              [$, 0.116, S * 0.624, 0.064, 0.077],
              [$, 0.158, S * 0.643, 0.044, 0.05],
            ],
            so,
            P,
          ),
          s ||
            l(
              [
                [$, 0.215, S * 0.665, 0.06],
                [$, 0.257, S * 0.665, 0.061],
              ],
              ft,
              P,
              p,
              6,
            ));
      }
      (d([x * 0.292, 1.46, 0.39], [x * 0.322, 1.2, 0.61], 0.058, 0.046, no),
        d([x * 0.322, 1.2, 0.61], [0, 1.036, 0.863], 0.045, 0.039, ft),
        c && d([x * 0.302, 1.343, -0.374], [x * 0.315, 1.223, -0.78], 0.026, 0.022, ft));
    }
    (l(
      [
        [0, 1.082, 0.824, 0.12],
        [0, 1.082, 0.9, 0.105],
        [0, 1.082, 0.94, 0.019],
      ],
      ft,
      yo,
      f,
      8,
    ),
      l(
        [
          [0, 1.2, -0.437, 0.11, 0.17],
          [0, 1.413, -0.273, 0.339, 0.191],
          [0, 1.53, -0.075, 0.29, 0.177],
          [0, 1.447, 0.21, 0.19, 0.122],
        ],
        mn,
        yo,
        f,
      ));
    for (let x = 0; x < (s ? 1 : 3); x++) {
      const M = x === 0 ? 0 : x === 1 ? 0.07 : -0.07;
      l(
        [
          [M * 2, 0.83 + 0.16 * x, -2.011 + x * 0.136, 0.005],
          [M * 1.5, 0.982 + 0.12 * x, -1.674, 0.064, 0.104],
          [M, 1.319 + 0.045 * x, -1.23, 0.07, 0.142],
          [M * 0.57, 1.34, -0.839, 0.062, 0.116],
        ],
        so,
        Jm,
        f,
        5,
      );
    }
    for (let x = 0; x < (s ? 3 : 6); x++) {
      const M = x / (s ? 2 : 5),
        P = 1.64 + 0.482 * M,
        S = 0.47 + 0.585 * M;
      l(
        [
          [0.014, P - 0.112, S - 0.583, 0.003],
          [0, P + 0.026, S - 0.237, 0.061, 0.104],
          [0, P - 0.018, S, 0.057, 0.115],
        ],
        so,
        wo,
        f,
        5,
      );
    }
  }
  const h = t ? 1.424 : 0.83,
    m = t ? 0.333 : 0.068;
  function u(x, M, P = 0) {
    return [x, h + M, P + M * m];
  }
  l(
    [
      [...u(0, -0.21), 0.282, 0.216],
      [...u(0, 0.16), 0.185, 0.14],
      [...u(0, 0.4), 0.249, 0.172],
      [...u(0, 0.544), 0.212, 0.16],
      [...u(0, 0.643), 0.109, 0.104],
    ],
    no,
  );
  for (const x of s ? [0.086] : [0.033, 0.123, 0.345]) {
    const M = 0.216 + x * 0.084;
    l(
      [
        [...u(0, x), M, 0.18],
        [...u(0, x + 0.036), M - 0.004, 0.171],
      ],
      x === 0.123 ? mn : ft,
    );
  }
  for (const x of [-1, 1]) {
    const M = u(0.13 * x, 0.07),
      P = t ? [0.367 * x, 1.22, 0.318] : [0.172 * x, 0.51, x * 0.207 + 0.078],
      S = t ? [0.356 * x, 0.85, 0.057] : [0.212 * x, 0.116, x * 0.306];
    (d(M, P, 0.147, 0.102, so),
      d(P, S, 0.097, 0.062, no),
      d(S, [S[0], S[1] - 0.041, S[2] + 0.219], 0.091, 0.067, so),
      d(M, [P[0], P[1] + 0.046, P[2]], 0.114, 0.152, no),
      s || d(P, [P[0], P[1] + 0.056, P[2] + 0.011], 0.119, 0.132, ft));
    for (const F of s ? [0.51] : [0.422, 0.516]) {
      const j = x * (0.255 + (0.5 - F) * 0.414);
      (l(
        [
          [...u(j, F - 0.051), 0.153, 0.166],
          [...u(j, F + 0.059), 0.124, 0.126],
          [...u(j, F + 0.09), 0.052, 0.083],
        ],
        no,
      ),
        l(
          [
            [...u(j, F - 0.054), 0.158, 0.169],
            [...u(j, F - 0.031), 0.153, 0.173],
          ],
          ft,
        ));
    }
    const $ = u(0.325 * x, 0.255, x < 0 ? 0.053 : -0.178),
      A = t
        ? x < 0
          ? [-0.145, 1.854, 0.496]
          : [0.343, 1.796, 0.058]
        : x < 0
          ? [0.105, 0.975, 0.525]
          : [0.105, 0.975, 0.144];
    (d(u(0.214 * x, 0.498), $, 0.098, 0.072, no),
      d($, A, 0.083, 0.056, no, t ? yo : d0),
      d(A, [A[0], A[1] + 0.11, A[2]], 0.074, 0.063, ft, t ? yo : d0),
      d(u(0.129 * x, 0.66, 0.071), u(0.163 * x, 0.796, 0.049), 0.067, 0.069, ft));
  }
  (l(
    [
      [...u(0, 0.582), 0.084, 0.101],
      [...u(0, 0.744), 0.163, 0.157],
      [...u(0, 0.841), 0.116, 0.153],
    ],
    so,
  ),
    l(
      [
        [...u(0, 0.786), 0.186, 0.191],
        [...u(0, 0.89), 0.147, 0.159],
        [...u(0, 0.948), 0.099, 0.118],
        [...u(0, 1.014), 0.034, 0.046],
      ],
      no,
    ),
    l(
      [
        [...u(0, 0.796), 0.195, 0.215],
        [...u(0, 0.827), 0.181, 0.207],
      ],
      ft,
    ),
    d(u(0, 0.809, 0.207), u(0, 0.99, 0.056), 0.032, 0.016, ft),
    d(u(-0.094, 0.749, 0.141), u(0.094, 0.749, 0.141), 0.012, 0.012, p0),
    l(
      [
        [...u(0, 0.972, -0.673), 0.001],
        [...u(0, 1.094, -0.318), 0.044, 0.081],
        [...u(0, 1.094, -0.085), 0.066, 0.075],
        [...u(0, 0.989, 0.035), 0.038, 0.038],
      ],
      mn,
      u0,
      f,
      6,
    ));
  for (const x of [-1, 1]) {
    const M = t ? 1.22 : 0.741;
    l(
      [
        [...u(0.27 * x, 0.144, -M), 0.014, 0.009],
        [...u(0.144 * x, 0.422, -M * 0.68), 0.138, 0.059],
        [...u(0.133 * x, 0.505, -0.217), 0.172, 0.087],
        [...u(0.112 * x, 0.591, 0.021), 0.131, 0.069],
      ],
      mn,
      u0,
      f,
      6,
    );
  }
  const v = t ? 0.344 : 0.105,
    g = t ? 1.849 : 1.027,
    y = t ? 2.487 : 1.556,
    b = t ? yo : e5,
    w = (x) => [v, g, x];
  (d(w(t ? -1.245 : -0.582), w(y), 0.034, 0.026, so, b),
    d(w(y - 0.1), w(y + 0.123), 0.052, 0.039, ft, b),
    l(
      [
        [...w(y + 0.054), 0.038, 0.069],
        [...w(y + 0.194), 0.066, 0.102],
        [...w(y + 0.706), 0.002, 0.003],
      ],
      Km,
      b,
      f,
      4,
    ));
  for (let x = 0; x < (s ? 1 : 3); x++) {
    const M = x - 1;
    l(
      [
        [v + M * 0.121, g - 0.114 + M * 0.156, y - 0.686 + 0.082 * x, 0.004],
        [v + M * 0.074, g + 0.105 * M, y - 0.386, 0.027, 0.056],
        [v, g, y - 0.071, 0.032, 0.042],
      ],
      mn,
      t5,
      f,
      5,
    );
  }
  const k = a.length / 3;
  for (const x of [1, -1]) for (const M of [-1, 1]) (a.push(M, 0, x), i.push(8, 10));
  if ((n.push(k, k + 1, k + 2, k + 2, k + 1, k + 3), t)) {
    const x = c ? 32 : s ? 9 : 19;
    for (let M = 0; M < x; M++) {
      const P = a.length / 3;
      for (const S of [0, 1]) for (const $ of [-1, 1]) (a.push($, S, (M * 0.618034) % 1), i.push(7, 9));
      n.push(P, P + 1, P + 2, P + 2, P + 1, P + 3);
    }
  }
  const z = new ye();
  return (
    z.setIndex(n),
    z.setAttribute('position', new re(a, 3)),
    z.setAttribute('aPart', new re(i, 2)),
    z.computeVertexNormals(),
    ur.set(o, z),
    z
  );
}
const n5 = `
  uniform float uTime;
  attribute vec2 aPart;
  varying vec3 vN,vW,vI,vLocal;
  varying float vFinish,vSeed;
  mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
  void main(){
    vI=instanceColor;
    if(instanceMatrix[0].xyz==vec3(0.)){gl_Position=vec4(2.,0.,0.,1.);return;}
    float ph=vI.y,part=aPart.y;
    bool foot=vI.z>.5;
    vec3 p=position,n=normal;
    vFinish=aPart.x;
    vSeed=fract(float(gl_InstanceID)*.618);
    float t=uTime*11.+vSeed*17.;
    if(part==1.||part==2.){
      bool front=part==1.;
      float f=front?1.:-1.;
      float stepPhase=ph+sign(p.x)*.525+(front?.0:3.51);
      float drive=sin(stepPhase);
      float fold=max(0.,cos(stepPhase));
      vec2 knee=vec2(.611,front?.629:-.812);
      float flex=(front?1.25:-.79)*fold*(1.-smoothstep(.55,.71,p.y));
      float reach=(front?.66:.679)*drive*(1.-smoothstep(.7,1.276,p.y));
      vec2 hip=vec2(1.126,f*.616);
      p.yz=turn(flex)*(p.yz-knee)+knee;
      p.yz=turn(reach)*(p.yz-hip)+hip;
      n.yz=turn(reach+flex)*n.yz;
      // Place the planted hoof on the ground during the low phase.
      float lift=.11*abs(sin(ph))-.05*sin(ph+.6)*p.z;
      p.y-=lift*(1.-smoothstep(.06,.92,p.y))*(1.-smoothstep(.1,.53,abs(drive)));
    }
    if(part==3.){
      float nod=.122*sin(ph+.61)*smoothstep(1.16,1.959,p.y);
      p.yz=turn(nod)*(p.yz-vec2(1.477,.533))+vec2(1.477,.533);
      n.yz=turn(nod)*n.yz;
    }
    if(part==4.||part==5.||part==8.){
      float l=part==8.?max(0.,(foot?1.48:2.41)-p.z):part==4.?-p.z-.819:-p.z+.155;
      float a=max(0.,l);
      p.x+=a*(.085*sin(t-p.z*4.41)+.031*sin(t*1.42+p.z*12.));
      p.y+=a*(.097*sin(t*.88+p.z*6.244+p.x*2.)+.042*sin(t*1.46+p.z*11.2));
    }
    if(foot){
      float push=clamp(ph-1.,0.,1.);
      float hinge=-1.57*(1.-smoothstep(.035,.97,ph));
      vec2 grip=vec2(1.026,.356);
      if(part>=6.){
        float w=part==6.?1.-smoothstep(.091,.22,abs(p.x-.105)):1.;
        p.yz=turn(hinge*w)*(p.yz-grip)+grip+vec2(-.058,.492)*push*w;
        n.yz=turn(hinge*w)*n.yz;
      }else{
        float lean=smoothstep(.374,1.372,p.y);
        p.yz+=vec2(-.08,.28)*push*lean;
      }
    }
    mat4 m=modelMatrix*instanceMatrix;
    if(part==10.){
      vLocal=position;
      vec3 offset=position*vec3(foot?.523:.605,0.,foot?.633:1.391);
      vW=(m*vec4(offset,1.)).xyz;
      vW.y=.055;
      gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
      return;
    }
    if(part==9.){
      float a=p.z,b=fract(a*31.),c=fract(a*19.);
      float k=fract(ph*.31831+vSeed*.28+a);
      float life=k+.073*p.y;
      float dir=a<.5?-1.:1.;
      vec3 jet=vec3(dir*(.177+life*c*.571),.04+(.26+.434*c)*4.*life*(1.-life),
                    (b<.5?-.62:.62)-life*(2.57+2.16*b));
      vW=(m*vec4(jet,1.)).xyz;
      vec4 view=viewMatrix*vec4(vW,1.);
      view.xy+=vec2(p.x*(.014+.017*b),p.y*.042);
      vLocal=vec3(p.xy,k);
      vN=vec3(a,b,c);
      gl_Position=projectionMatrix*view;
      return;
    }
    vLocal=p;
    vW=(m*vec4(p,1.)).xyz;
    vN=mat3(m)*n;
    gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
  }
`,
  s5 = `
  uniform float uTime;
  uniform vec3 uSun;
  varying vec3 vN,vW,vI,vLocal;
  varying float vFinish,vSeed;
  ${me}
  void main(){
    if(vFinish>7.5){
      float shadow=1.-smoothstep(.04,1.,length(vLocal.xz));
      if(shadow*vI.x<.059)discard;
      gl_FragColor=vec4(.002,.006,.013,.57*shadow*vI.x);
      return;
    }
    if(vFinish>6.5){
      float k=vLocal.z;
      float spot=(1.-vLocal.x*vLocal.x)*(1.-abs(2.*vLocal.y-1.));
      float fade=smoothstep(.0,.098,k)*(1.-smoothstep(.22,.92,k));
      gl_FragColor=vec4(vec3(.222,.421,.513),clamp(spot*vI.x*fade*.69,0.,.58));
      if(gl_FragColor.a<.027)discard;
      return;
    }
    vec3 n=normalize(vN),view=normalize(cameraPosition-vW);
    float nl=dot(n,uSun)*.5+.5;
    float edge=pow(1.-abs(dot(n,view)),2.);
    float flash=pow(max(0.,dot(n,normalize(view+uSun))),26.);
    vec2 flow=vec2(vLocal.z+vLocal.x*.89,vLocal.y)+vSeed*7.;
    float fog=vnoise(flow*vec2(3.,6.)+vec2(uTime*1.8,-uTime*.67));
    float ripple=vnoise(flow*vec2(9.,19.)+fog*1.4+uTime*3.);
    float cloud=.64*fog+.36*ripple;
    float lit=nl*nl*(.62+.64*cloud);
    float rim=edge*(.32+1.08*ripple);
    vec3 pale=vec3(.519,.868,1.04);
    vec3 light=pale*(.245*rim+.008*cloud+.214*flash);
    vec3 base=vec3(.0017,.005,.009)+vec3(.066,.116,.138)*lit*lit;
    float a=.719;
    if(vFinish==1.){
      float scale=fract(vLocal.y*17.5+.094*cos(78.*(vLocal.x+vLocal.z)));
      base=vec3(.002,.004,.006)+vec3(.044,.094,.136)*lit*(.41+scale*.71);
      float scaleEdge=smoothstep(.806,.961,scale);
      light+=pale*(.356*flash)+vec3(.098,.065,.034)*scaleEdge*cloud;
    }else if(vFinish==2.){
      base=vec3(.027,.012,.004)+vec3(.381,.168,.043)*lit*lit;
      light=vec3(.96,.58,.22)*(.18*rim+.014+flash*.73);
      a=.774;
    }else if(vFinish==3.){
      float fibre=.61+.41*ripple+.19*sin(vLocal.y*51.+vLocal.z*17.);
      base=vec3(.031,.001,.002)+vec3(.225,.012,.005)*lit*lit*fibre;
      light=vec3(.327,.042,.009)*(.34*rim+.071*cloud);
      a=.669;
    }else if(vFinish==4.){
      base=vec3(.059,.106,.154)+.62*pale*lit;
      light+=pale*(.111+flash);
    }else if(vFinish==5.){
      base=vec3(.001,.0016,.003)+vec3(.019,.032,.041)*lit;
      light*=.61;
    }else if(vFinish==6.){
      light=vec3(1.34,.737,.231);
    }
    // Break into wind-blown mist at ground contact and on dismissal.
    float foot=smoothstep(.012,.82,vLocal.y+.57*cloud-.322);
    float wet=.22+.78*foot;
    float fade=smoothstep(.0,.65,vI.x-.64+.94*cloud);
    float visible=mix(fade,1.,smoothstep(.644,1.,vI.x));
    float foam=(1.-foot)*smoothstep(.43,.69,cloud);
    vec3 col=base+light+pale*(foam*.616+.248*(1.-visible));
    float opacity=vI.x*visible*mix(a,.29+.7*cloud,.16)*wet;
    if(opacity<.041)discard;
    gl_FragColor=vec4(col,opacity);
  }
`,
  i5 = `
  uniform float uTime;
  uniform vec3 uSun;
  varying vec3 vN,vW,vI,vC;
  varying float vMat,vSeed;
  ${me}
  void main(){
    vec3 n=normalize(vN),v=normalize(cameraPosition-vW);
    float nl=dot(n,uSun)*.5+.5;
    float rim=pow(1.-abs(dot(n,v)),2.);
    float spec=pow(max(.0,dot(n,normalize(v+uSun))),23.);
    float grain=vnoise(vec2(vW.x+vW.z,vW.y)*24.);
    bool cloth=vMat>.5&&vMat<1.5;
    bool blade=vMat>1.5&&vMat<2.5;
    vec3 lit=vC*(.22+nl*nl*(.47+.5*grain));
    lit+=vec3(.532,.734,.848)*(rim*.36+spec*1.41)*(cloth?.15:blade?1.28:.47);
    lit+=blade?vec3(.101,.189,.247)*(.71+grain*.38):vec3(.048,.012,.006);
    gl_FragColor=vec4(lit,vI.x*(cloth?.627:blade?.827:.947));
  }
`,
  dr = new Map();
function r5(e) {
  if (dr.has(e)) return dr.get(e);
  const t = e === 'high' ? 52 : e === 'mid' ? 32 : 18,
    o = new Vt(1, 1, t, Math.floor(t * 0.625)).translate(0.5, 0.5, 0);
  return ((o.boundingSphere = new oi(new B(0.5, 0.5, 0), 1.7)), dr.set(e, o), o);
}
const l5 = `
  uniform float uTime;
  varying vec3 vN,vW,vI;
  varying vec2 vUv;
  vec3 fold(float u,float v,float width,float t){
    float slack=mix(.113,.041,width);
    float twist=v*.74+.41*sin(v*3.14-t*.74);
    float swell=sin(7.4*u+twist-t*6.28);
    float flutter=sin(13.7*u-t*9.4+2.54*v)+.42*sin(22.*u-t*13.+v*5.5);
    float bunch=sin(39.*u-t*3.12+v)*slack*(1.-width);
    float z=u*(.131*swell+.043*flutter)+bunch;
    return vec3(u*width-.019*u*flutter,v-.129*u*u+.035*swell*u,z);
  }
  void main(){
    vI=instanceColor;vUv=uv;
    float width=mix(.117,.953,vI.y);
    float t=uTime+vI.z*7.;
    vec3 p=fold(uv.x,uv.y,width,t);
    vec3 du=fold(uv.x+.002,uv.y,width,t)-p;
    vec3 dv=fold(uv.x,uv.y+.002,width,t)-p;
    mat4 m=modelMatrix*instanceMatrix;
    vW=(m*vec4(p,1.)).xyz;
    vN=normalize(cross(mat3(m)*du,mat3(m)*dv));
    gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
  }
`,
  c5 = `
  uniform float uTime;
  varying vec3 vN,vW,vI;
  varying vec2 vUv;
  ${me}
  float seam(float x,float w){
    float aa=fwidth(x)+.0001;
    return (1.-smoothstep(.0,w+aa*.59,abs(x)))*min(1.,w*2.25/aa);
  }
  float diamond(vec2 q,float w){
    return seam(abs(q.x)+abs(q.y)-w,.063);
  }
  void main(){
    vec2 uv=vUv;
    vec2 p=(uv-vec2(.407,.498))*vec2(1.36,1.);
    float r=length(p),a=atan(p.x,p.y);
    float weave=vnoise(uv*vec2(174.,58.));
    float fleck=fbm(uv*vec2(18.,11.));
    // A tattered swallowtail and a pair of split ribbons on the fly.
    float end=.974-.215*pow(max(0.,1.-abs(uv.y*2.-1.)),1.34);
    end-=.17*seam(abs(p.y)-.346,.014)+.096*seam(abs(p.y)-.201,.007);
    float hem=min(.477-abs(p.y),min(p.x+.533,end-uv.x));
    if(hem<.046*(weave-.33)+max(0.,fleck-.57)*.078)discard;
    float facing=abs(dot(normalize(cameraPosition-vW),normalize(vN)));
    float shine=abs(dot(normalize(vN),normalize(vec3(-.67,.71,.36))));
    float warp=.67+.32*weave+.15*fleck;
    float speckle=smoothstep(.16,.59,fleck);
    float selvedge=max(seam(hem-.027,.012),seam(hem-.088,.006));
    float pattern=diamond(vec2(fract(uv.x*18.)-.5,(abs(p.y)-.42)*16.),.333);
    float border=max(selvedge,pattern);
    float disk=1.-smoothstep(.237,.243,r);
    float rings=seam(r-.26,.008)+seam(r-.291,.0041);
    float rays=max(0.,.5+.5*cos(a*30.));
    rings+=seam(r-.276,.012)*pow(rays,4.);
    float sun=pow(max(.0,.5+.5*cos(8.*a)),.44);
    float knot=seam(r-.312-.054*sun,.006)+.47*seam(r-.327-.057*sun,.004);
    knot+=seam(r-.341,.013)*pow(sun,11.);
    float rivet=seam(length(vec2(fract(uv.y*7.)-.5,(uv.x-.039)*6.)),.081);
    // Three folded waves on a bronze roundel and a dark central crest.
    float waves=0.;
    for(int j=0;j<3;j++){
      float y=p.y+.043+.049*float(j);
      float curl=.021*sin(p.x*32.-.37*float(j));
      waves+=seam(y-curl,.019);
    }
    float spine=seam(p.x,.013)*(1.-smoothstep(.159,.18,abs(p.y)));
    float point=1.-smoothstep(.94,1.,abs(p.x)*24.+abs(p.y-.118)*11.9);
    float marks=clamp(spine+point+waves,0.,1.);
    float patina=.54+.27*speckle+.13*weave;
    float fillet=seam(r-.211,.005)+seam(r-.227,.003);
    float gilt=clamp(border+rings+knot+disk*(1.-marks)*(patina+.38*fillet)+rivet,0.,1.);
    vec3 silk=mix(vec3(.075,.0016,.004),vec3(.389,.021,.011),fleck);
    silk*=1.-.62*smoothstep(.351,.402,abs(p.y));
    silk*=1.-.68*disk;
    vec3 thread=mix(vec3(.216,.088,.014),vec3(.936,.52,.144),.29+.66*speckle);
    vec3 dye=mix(silk,thread,gilt*(.66+.31*speckle));
    vec3 color=dye*warp*(.26+.79*shine+.18*(1.-facing));
    color+=vec3(1.,.67,.29)*(.16+.41*gilt)*pow(max(0.,shine),9.)*warp;
    color+=vec3(.096,.017,.008)*pow(max(.0,1.-facing),2.);
    gl_FragColor=vec4(color,vI.x*(.899+.069*weave));
  }
`,
  sf = `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vI,vW;
  varying float vSeed;
  ${me}
  const vec3 steel=vec3(.58,1.23,1.61),silver=vec3(1.78,2.01,2.1);
  const vec3 gold=vec3(2.24,1.18,.32), red=vec3(1.14,.084,.032);
  float stroke(float x,float w){
    float aa=max(.00001,fwidth(x));
    return (1.-smoothstep(0.,w+.61*aa,abs(x)))*min(1.,1.78*w/aa);
  }
  float fade(float x,float width){return 1.-smoothstep(0.,width,x);}
  void wash(vec3 ink,float a,vec3 light,float k){
    gl_FragColor=vec4(ink*a+light,a)*(vI.z*k);
  }
`,
  f5 =
    sf +
    `
  void main(){
    float kind=floor(vI.x),tail=fract(vI.x)/.9,h=vI.y;
    float t=vUv.y,v=vUv.x*2.-1.;
    float along=(t-h)/max(.002,tail>.01?tail:h)+1.;
    float a=smoothstep(0.,.21,along)*fade(along-.914,.091);
    float drift=uTime*8.+vSeed*26.;
    float stripe=sin(t*12.1-drift);
    float n=vnoise(vec2(t*8.-drift*.36,v*2.6+vSeed*17.));
    if(kind==2.){
      float mid=.27*stripe+.105*sin(26.*t+drift);
      float width=.09+.36*max(0.,sin(along*3.14159))*(.54+n*.54);
      float s=(v-mid)/width;
      float body=fade(abs(s)-.56,.45);
      float warp=pow(max(0.,.5+.5*cos(23.*s+4.*n)),3.);
      float trim=stroke(s-.81,.116)+.37*stroke(s+1.35,.106);
      vec3 dye=mix(vec3(.14,.002,.005),red*.55,n*.62+warp*.38);
      wash(dye,body*.46,red*(body*(.036+.113*warp)+.21*trim)+gold*.047*trim,a);
    }else{
      float w=kind==0.?.168:kind==1.?.14:.117;
      float p=v+(kind==1.?.23:.056)*stripe*(1.-t);
      float core=stroke(p,w);
      float fray=stroke(abs(p)-.304+.134*n,w*.52);
      float haze=pow(max(0.,1.-abs(v)),2.);
      float k=kind==0.?.55:kind==1.?.59:.46;
      vec3 edge=kind==7.?gold:steel;
      vec3 tip=kind==7.?gold:silver;
      float point=exp(-43.*abs(along-.91));
      // A broken specular thread through the longer streaks. A continuous
      // white line across the entire lane overwhelms the leading point.
      float sheen=smoothstep(.13,.77,vnoise(vec2(t*16.5+vSeed*7.,drift*.64)));
      vec3 light=edge*(.114*haze+.145*fray*n)+tip*core*(.49+point*.76);
      if(kind==7.)k*=.11+.78*smoothstep(.22,.86,n);
      if(kind==0.)k*=.36+.41*sheen+.36*point;
      wash(edge*.35,.123*haze,light,a*k*(.48+.82*n));
    }
  }
`,
  p5 =
    sf +
    `
  float squareSeal(vec2 p){
    vec2 q=abs(p);
    float edge=max(q.x,q.y);
    float bar=stroke(abs(p.y)-.42,.11)*fade(q.x-.52,.16)+stroke(p.y,.07)*fade(q.x-.365,.11);
    return stroke(edge-.94,.079)+bar+stroke(p.x,.09)*fade(q.y-.39,.1);
  }
  void main(){
    float kind=floor(vI.x);
    float y=vUv.y,x=vUv.x*2.-1.,d=abs(x);
    float head=vI.y;
    float n=fbm(vW.xz*2.67);
    float f=fbm(vec2(vW.x*.86+.771,vW.z*.67-uTime*.48));
    float foam=smoothstep(.31,.72,n);
    vec3 lake=vec3(.005,.037,.069);
    if(kind==10.){
      // Four stations of the guard. Fine brass rails and cloud-scrolls
      // leave the middle of the formation clear for the party.
      vec2 p=2.*vUv-1.;
      float r=length(p),theta=atan(p.x,p.y);
      float cover=fade(r-head+.035,.07);
      float rail=stroke(r-.917,.005)+stroke(r-.897,.003);
      float spokes=pow(max(0.,.5+.5*cos(80.*theta)),6.);
      float studs=stroke(r-.859,.013)*spokes;
      float arch=pow(max(.0,.5+.5*cos(16.*theta)),.43);
      float wave=stroke(r-.841+.06*arch,.004)+.48*stroke(r-.823+.05*arch,.004);
      vec2 q=vec2(abs(fract(theta*.63662)-.5)*1.570796*r,r-.742);
      float station=stroke(length(q)-.122,.007)+.61*stroke(length(q)-.14,.004);
      float seal=squareSeal(q*12.5);
      float tides=stroke(r+.047*f-fract(uTime*.51),.014);
      float aged=.29+.75*foam;
      vec3 water=steel*(.012+.032*f+.034*tides+.04*foam);
      vec3 light=gold*(.43*rail+.51*studs+.164*wave+.35*station+.41*seal)*aged;
      light+=red*(.064*fade(length(q),.16)+.088*wave);
      wash(lake,.213,water+light,cover*fade(r-.938,.057));
    }else if(kind==5.||kind==6.){
      float ripple=stroke(y-.56+.22*(f-.5),.148);
      float rim=stroke(y-.868,.044)+.61*stroke(y-.682,.017);
      vec3 tint=kind==5.?gold:steel;
      float k=kind==5.?rim*.59:ripple*.29;
      wash(lake,.029,tint*(.039*foam+k)*(.39+.73*foam),smoothstep(.0,.35,y)*fade(y-.89,.11));
    }else if(kind==9.){
      // Each running step leaves two broken streamlines that widen and
      // subside, with a narrow glint at the advancing edge.
      float r=.198+.535*(1.-y)+head*.158;
      float arc=stroke(d-r+.29*(n-.56),.067);
      float ink=smoothstep(.34,.76,f*foam+.29)*fade(d-.6,.4);
      float shine=stroke(d-r+.097,.027);
      vec3 light=mix(gold,steel,head)*(.123*arc+.172*shine+.071*ink);
      float k=smoothstep(.0,.28,y)*fade(y-.73,.27);
      wash(lake,.185*ink,light,k*(.33+.92*foam));
    }else{
      float distanceToFront=head-y;
      float front=stroke(distanceToFront-.019,.02)*step(head,.998);
      float inside=smoothstep(-.008,.021,distanceToFront)*smoothstep(.0,.026,y);
      float mass=fade(d-.34-.35*f,.298)*(.44+.65*foam);
      if(kind==8.){
        // The lane shows the full formation width without filling it.
        float edge=stroke(d-.969,.009)+.42*stroke(d-.943,.004);
        float start=stroke(y-.02,.005);
        float wake=stroke(fract((x+.008*n)*3.5+.5)-.5,.032);
        float glint=pow(max(.0,.5+.5*cos(y*93.)),6.);
        vec3 light=gold*(.34*edge+.18*start+.194*front);
        light+=steel*mass*(.082*wake+.043*glint*front);
        wash(lake,.08*mass,light,inside*(.25+.81*foam));
      }else{
        bool narrow=kind==3.;
        float wake=abs(x+.133*(f-.53));
        float split=stroke(wake-.13,.041)+.5*stroke(wake-.305,.021);
        float rail=stroke(d-.857+(f-.5)*.077,.017);
        float ripples=stroke(n-.52,.021)*foam;
        vec3 wet=steel*(.032*foam+.061*ripples+.046*f+.168*front);
        vec3 shine=gold*(.22*rail*foam+.033*front);
        if(narrow)inside*=smoothstep(.0,.102,distanceToFront+.054*n)*smoothstep(.0,.084,y+.031*n);
        if(narrow)shine+=steel*(.218*split+.09*exp(-8.*wake));
        wash(lake,.242*mass,wet*mass+shine,inside);
      }
    }
  }
`,
  hr = new WeakMap(),
  u5 = { flag: [l5, c5], host: [n5, s5], metal: [null, i5], thread: [null, f5], field: [null, p5] };
function d5(e, t) {
  if (hr.has(e)) return hr.get(e);
  const o = e.clone(),
    [c, s] = u5[t];
  return (
    (o.name = 'Vanguard / ' + t),
    (o.uniforms = e.uniforms),
    c && (o.vertexShader = c),
    (o.fragmentShader = s),
    (o.vertexColors = t === 'metal'),
    (o.transparent = !0),
    (o.depthWrite = t === 'host'),
    (o.forceSinglePass = !0),
    hr.set(e, o),
    o
  );
}
function h0(e, t, o) {
  return {
    emit(c, s, a, i, n, r, p, f, l, d, h, m = 1, ...u) {
      e.emit(c, s, a, i, n, r, p, f * t, l * t, d, h, m * o, ...u);
    },
  };
}
function h5(e) {
  return (
    Lo(e, { thienvuongThuong: Hm }),
    {
      material: d5,
      guard: o5,
      rider: a5,
      standard: r5,
      warmWake: () => Ym(e),
      get time() {
        return e.time;
      },
      add: (t) => e.add(t),
      sparks: h0(e.sparks, 0.73, 0.72),
      smoke: h0(e.smoke, 0.91, 0.53),
      rocks: e.shaolin.rocks,
      dust(t, o) {
        e.dust(t, { ...o, a: o.a * 0.52, color: [0.314, 0.411, 0.49] });
      },
      flash(t, o, c, s, a) {
        e.flash(t, o, c * 0.37, s, a);
      },
      burst(t, o) {
        e.burst(t, { ...o, size: o.size * 0.66 });
      },
      glow(t, o) {
        e.glow(t, { ...o, size: o.size * 0.73, a: o.a * (o.n > 1 ? 0.215 : 0.376) });
      },
      ring(t, o) {
        e.ring(t, { ...o, width: o.width * 0.68, color: o.color.map((c) => c * 0.21) });
      },
      release: (...t) => Xm(e, ...t),
    }
  );
}
const m5 = `
  uniform vec4 P,Q;
  uniform float time,mode,opacity,scale;
  varying vec4 tint;
  const float TAU=6.2831853;
  void main(){
    float x=position.x,y=position.y,z=position.z;
    float a=TAU*x, b=TAU*y;
    float life=fract(z+time*(1.57+.36*y));
    float arc=life*(1.-life);
    float strength=smoothstep(0.,.08,life)*(1.-smoothstep(.55,.99,life));
    float radius=.012+.039*y*y;
    vec3 p;
    if(mode<.5){
      // Q scatters an oval shell of flecks down the sides of the jet.
      float r=(.21+.62*life+.33*y)*P.x*2.;
      a+=time*7.+life*3.2;
      p=vec3(cos(a)*r,sin(a)*r-.71*life*life,P.z*(.56-life*(1.52+y)));
      strength*=min(1.,P.z*1.6);
    }else if(mode<1.5){
      // The spray lifts with the column and peels away at its rim.
      float h=fract(z+time*(.61+y*.27));
      float angle=a+time*(5.35+y)+h*3.1;
      float r=.44+.84*h*h+.54*(1.-smoothstep(0.,.17,h))+.77*y*y+.66*life;
      vec2 shift=vec2(sin(h*2.3+time*1.9),cos(h*1.9+time*1.4))*.56*h;
      p.xz=vec2(cos(angle),sin(angle))*r+shift;
      p.y=P.x*P.y*h*(1.-P.z*.85);
      strength*=P.y*(1.-smoothstep(.7,1.,h));
    }else if(mode<2.5){
      // The whole lip throws spray forward, pulled back by gravity.
      float lat=1.93*x-.965;
      float k=1.-smoothstep(.12,1.,abs(lat));
      float taper=.05+.95*k*k*(3.-2.*k);
      float rise=P.y*(.42+.58*P.x)*(1.-.77*P.z);
      float curl=sin(lat*12.+time*2.2);
      float h=Q.y*taper*rise;
      float lip=P.x*(.19+.94*y)+P.w*.92+P.z*1.38;
      p.x=lat*Q.z+(.54*z-.27)*life;
      p.z=lip*Q.x-2.6*lat*lat+life*(2.*z-.8)-.24;
      p.y=h*(.95-.21*y+.129*curl)+rise*(arc*(1.17+4.2*z)-life*life*2.1);
      strength*=rise*smoothstep(.09,.45,k);
      radius*=1.36;
    }else if(mode<3.5){
      float angle=(x*2.-1.)*P.w;
      float edge=1.-smoothstep(.44,1.,abs(x*2.-1.));
      float h=P.y*Q.y*(.43+.76*edge);
      float r=P.x+.56*h+life*(1.89*z-1.15);
      p=vec3(sin(angle)*r,h*(.41+y+arc*3.65)-life*life,cos(angle)*r);
      strength*=smoothstep(.02,.36,h);
    }else{
      // A short splash off the rim of each landing crown.
      float h=.63+.29*sin(a*5.+.55)+.32*cos(a*9.);
      float r=P.x*(1.+P.z*(.57+y*.5)+life*.68);
      p=vec3(cos(a)*r,P.y*h*(.51+.51*y+arc*1.7)-.61*life*life,sin(a)*r);
      strength*=smoothstep(.08,.39,P.y);
    }
    vec4 mv=modelViewMatrix*vec4(p,1.);
    strength*=smoothstep(.0,.12,p.y)*opacity*(1.-smoothstep(.11,.81,Q.w));
    float px=radius*scale/max(.05,-mv.z);
    gl_PointSize=clamp(px,1.,9.);
    gl_Position=projectionMatrix*mv;
    vec3 c=mix(vec3(.16,.48,.59),vec3(1.74,2.19,2.51),z*z);
    if(x>.91&&y>.49)c=vec3(2.46,1.24,.42);
    tint=vec4(c,strength*min(1.,px)*(.74+z*.25));
  }
`,
  v5 = `
  varying vec4 tint;
  void main(){
    float r=length(gl_PointCoord-.5);
    gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.09,.5,r)));
  }
`,
  u1 = new Me({
    name: 'Dongting / spray',
    vertexShader: m5,
    fragmentShader: v5,
    transparent: !0,
    depthWrite: !1,
    uniforms: {
      P: { value: new xt() },
      Q: { value: new xt() },
      time: { value: 0 },
      mode: { value: 0 },
      opacity: { value: 0 },
      scale: { value: 600 },
    },
  }),
  mr = new Map();
function rf(e) {
  if (!mr.has(e)) {
    const t = new Float32Array(3 * e);
    let o = 7;
    for (let s = 0; s < t.length; s++)
      ((o = (Math.imul(1664525, o) + 1013904223) >>> 0), (t[s] = o / 4294967296));
    const c = new ye();
    (c.setAttribute('position', new vt(t, 3)), mr.set(e, c));
  }
  return mr.get(e);
}
function lf(e, t, o, c, s) {
  const a = this.parent.userData,
    i = s.uniforms;
  (i.P.value.copy(a.p),
    i.Q.value.copy(a.q),
    (i.time.value = a.t),
    (i.mode.value = a.mode),
    (i.opacity.value = a.a),
    this.isPoints && (i.scale.value = this.userData.viewport.value),
    (s.uniformsNeedUpdate = !0));
}
function g5(e, t) {
  var i;
  const o = (i = e.quality) == null ? void 0 : i.tier,
    c = t.userData.mode;
  if ((c < 4 && (o !== 'low' || c < 2) && pf(t), o === 'low' || c === 4)) return;
  const s = [320, 1270, 1760, 680, 0, 165][t.userData.mode],
    a = new jf(rf(o === 'mid' ? Math.ceil(s * 0.41) : s), u1);
  ((a.name = 'Dongting / spray'),
    (a.userData.viewport = e.fx.smoke.uniforms.uScale),
    (a.frustumCulled = !1),
    (a.renderOrder = 12),
    (a.onBeforeRender = lf),
    t.add(a));
}
const y5 = `
  uniform vec4 P,Q;
  uniform float mode,time,opacity;
  varying vec3 st;
  varying float gain;
  ${me}
  void main(){
    float u=position.x,side=position.y,j=position.z;
    float parity=mod(j,2.)*2.-1.;
    float seed=fract(.381966*j+.61);
    float clock=time*(1.4+.44*seed)+4.*j;
    float pulse=sin(18.*u+clock)+.43*sin(u*33.-clock);
    float width=(.056+.113*seed)*sin(3.14159*u);
    gain=opacity;
    vec3 p;
    if(mode<.5){
      // Q: four tapering streams thrown back around a bright centre.
      float a=1.571*j+time*7.+u*(2.4+seed*1.37);
      float r=P.x*(.64+u*(1.43+seed)+.12*pulse)+width*side;
      p=vec3(cos(a)*r,sin(a)*r-.59*u*u,(.68-u*(1.42+seed*.51))*P.z);
      gain*=min(1.,P.z)*.84;
    }else if(mode<1.5){
      // E: fingers peel outwards as they leave the spinning column.
      float h=u*(.72+.37*seed);
      float a=1.571*j+time*(3.48+seed)+h*(6.45+1.5*seed);
      float r=.64+1.18*h*h+.11*pulse+.45*seed+.76*(1.-smoothstep(0.,.21,h));
      vec2 drift=vec2(sin(h*2.3+time*1.9),cos(h*1.9+time*1.4))*.56*h;
      p.xz=vec2(cos(a),sin(a))*r+drift;
      p.y=P.x*P.y*h*(1.-P.z*.85)+side*width*2.25;
      gain*=P.y*(1.-P.z);
    }else if(mode<2.5){
      // R: intermittent windblown sheets break over the crest.
      float lat=parity*(.1+u*.79)+side*.04*sin(u*3.14159);
      float k=1.-smoothstep(.12,1.,abs(lat));
      float peak=Q.y*P.y*(1.-P.z)*(.05+.95*k*k*(3.-2.*k));
      float lift=1.+.116*sin(lat*12.+time*2.2)+.061*pulse+.076*side;
      p=vec3(Q.z*lat,peak*lift,(.16+seed+P.w)*Q.x-2.6*lat*lat+.35*pulse);
      gain*=P.x*(1.-P.z)*k;
    }else if(mode<3.5){
      // W: a narrow run of foam skipping forward from each shoulder.
      float a=parity*(.04+u*.85)*P.w;
      float n=vnoise(vec2(a*7.,P.x*1.3-time*1.5));
      float h=P.y*Q.y*(1.-smoothstep(.4,1.,abs(a)/P.w))*(.5+n);
      float ridge=.72+.42*pow(abs(sin(a*8.2+.31)),2.)+.14*sin(a*29.+time*6.);
      float r=P.x+.71*h+.61*(n-.51)+width*side;
      p=vec3(sin(a)*r,h*ridge*(.89+side*.118)+.02,cos(a)*r);
      gain*=smoothstep(.06,.71,h)*.71;
    }else{
      // Space: paired wakes trail the feet and then settle into the floor.
      float spread=.12+.28*seed+.98*u+.064*pulse;
      float rise=sin(u*3.14159);
      p=vec3(parity*(spread+side*width*1.45),.045+rise*(.08+seed*.48+side*.17+.057*pulse)*opacity,P.x*(1.-u));
      gain*=smoothstep(.0,.68,P.x);
    }
    st=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`,
  w5 = `
  varying vec3 st;
  varying float gain;
  uniform float time;
  void main(){
    float phase=st.x*32.+st.z*5.-time*13.;
    float side=st.y+.146*sin(phase)+.089*sin(phase*2.31+st.y*5.);
    float band=1.-smoothstep(.13,.99,abs(side));
    float line=1.-smoothstep(.015,.139,abs(side-.31));
    float fibre=sin(phase+side*25.)*.17+.21*sin(.34*phase+st.z)+.53;
    float a=band*(.24+.59*fibre)+line*.64;
    float fade=smoothstep(.0,.17,st.x)*(1.-smoothstep(.61,.999,st.x));
    vec3 c=mix(vec3(.073,.41,.53),vec3(1.13,1.53,1.56),.51*fibre+.64*line);
    gl_FragColor=vec4(c,a*fade*gain);
  }
`,
  cf = new Me({
    name: 'Dongting / currents',
    uniforms: u1.uniforms,
    vertexShader: y5,
    fragmentShader: w5,
    transparent: !0,
    depthWrite: !1,
    side: Ie,
    forceSinglePass: !0,
  });
let vn;
function ff() {
  if (!vn) {
    const e = [],
      t = [];
    for (let o = 0; o < 4; o++)
      for (let c = 0; c <= 56; c++) {
        const s = e.length / 3;
        (e.push(c / 56, -1, o, c / 56, 1, o), c && t.push(s - 2, s - 1, s, s - 1, s + 1, s));
      }
    ((vn = new ye()), vn.setAttribute('position', new re(e, 3)), vn.setIndex(t));
  }
  return vn;
}
function x5(e) {
  (e.keepMesh(ff(), cf), e.keepMesh(rf(3), u1));
}
function pf(e) {
  const t = new Te(ff(), cf);
  ((t.name = 'Dongting / currents'),
    (t.frustumCulled = !1),
    (t.renderOrder = 11),
    (t.onBeforeRender = lf),
    e.add(t));
}
function b5(e, t, o) {
  const c = new mt(),
    s = t.pos.clone();
  (c.position.copy(s), (c.rotation.y = Math.atan2(o.x, o.z)));
  const a = (c.userData = { mode: 6, p: new xt(), q: new xt(), t: 0, a: 1 });
  (pf(c),
    e.scene.add(c),
    e.fx.add({
      update(i) {
        a.t += i;
        const n = (t.pos.x - s.x) * o.x + (t.pos.z - s.z) * o.z;
        return (
          a.t < 0.23 && (a.p.x = Math.max(a.p.x, n)),
          (a.a = 1 - ie.smoothstep(a.t, 0.16, 0.57)),
          a.t < 0.57
        );
      },
      dispose() {
        c.removeFromParent();
      },
    }));
}
const k5 = `
  uniform vec4 uP,uQ;
  uniform float uT,uA,uMode,uSee,uCore;
  varying vec3 vWp,vNw,vHole;
  varying vec2 vF;
  varying float vFoam,vShade,vAk,vEarth,vV;
  ${me}
  void main(){
    vec3 view=normalize(cameraPosition-vWp);
    vec3 N=normalize(vNw);
    N=faceforward(N,-view,N);
    float t=uT;
    vec2 flow=vF;
    float crest=vFoam, density=vAk;
    float fold=0.;
    if(uMode<.5){
      // A rolling skin of water around the incandescent centre of Q.
      flow=vec2(vF.x*1.7,vF.y*.52);
      fold=sin(vF.x*15.708+vF.y*4.8+t*4.);
      crest=crest*.78+.12*fold;
    }else if(uMode<1.5){
      // Wind shears the outer wall into partially open, rising sheets.
      float angle=vF.x*3.141593;
      float bend=vV*9.-vV*vV*2.9;
      float w=angle-bend-t*4.2;
      flow=vec2(w*1.14,vV*3.1-t*.94);
      fold=sin(w*3.+.66*sin(angle*2.-t*4.26-vV*4.));
      crest=crest*.64+.59*pow(.5+.5*fold,3.);
    }else if(uMode<2.5){
      // Stretched cataracts on the back, broken whitewater inside the barrel.
      flow=vF*vec2(1.25,1.11);
      fold=sin(flow.x*7.2+sin(flow.y*2.5)*1.2+t*.78);
      crest+=.18*fold*smoothstep(.23,.4,vV);
    }else if(uMode<3.5){
      flow=vF*vec2(1.42,1.26);
      fold=sin(flow.x*9.+flow.y*3.);
      crest=crest*.85+.13*fold;
    }else if(uMode<4.5){
      flow=vF*vec2(3.,.55);
      fold=sin(vF.x*9.425+vF.y*1.36);
    }else{
      float rim=vnoise(vec2(17.*vF.x,4.))*.36+vnoise(vec2(6.*vF.x,11.))*.26;
      density*=1.-smoothstep(.92-rim,1.-rim,vV);
      crest=smoothstep(.29,.94,vV+rim*.64);
      flow=vF*vec2(3.1,1.6)-vec2(0.,t*1.48);
    }

    // Two scales of moving ripples break up reflections. Keep the large
    // shapes independent of the fine foam so they survive minification.
    float warp=vnoise(flow*1.52+.21*t)-.5;
    vec2 f=flow+vec2(warp*.61,.27*fold);
    float n=fbm(f*2.4);
    float detail=vnoise(f*vec2(16.,12.)+n*3.1);
    float fleck=vnoise(f*36.-t*1.3);
    float cells=abs(n+.16*detail-.547);
    float vein=(1.-smoothstep(.0,.052,cells))*(.35+.65*fleck);
    float ripple=detail+.35*fleck-.675;
    float amount=n*.72+detail*.22+fleck*.06;
    if(amount<uQ.w) discard;
    if(uMode>1.5&&uMode<3.5){
      float tatter=smoothstep(.18,.51,amount+crest*.094);
      density*=.17+.83*tatter;
      if(uMode<2.5)density*=smoothstep(.012,.157,vV+.09*warp);
    }
    float froth=smoothstep(.51,.96,crest+.95*(n-.46)+.5*ripple);
    if(uMode>.5&&uMode<1.5){
      float torn=fold*.16+amount+.08*sin(flow.y*11.);
      density*=mix(.08,1.,smoothstep(.23,.56,torn));
      density*=1.-smoothstep(.71,1.06,vV+.24*(.52-n));
    }
    if(uMode>4.5) density*=smoothstep(.16,.45,amount-.23*vV);
    if(density<.006)discard;

    N=normalize(N+vec3(.39*warp+.13*fold,.18*ripple,.22*(n-.5)-.15*fold));
    float fres=pow(1.-clamp(dot(N,view),0.,1.),3.);
    vec3 reflection=reflect(-view,N);
    float sky=smoothstep(-.2,.97,reflection.y);
    float glint=pow(max(0.,dot(reflection,vec3(-.59,.74,-.32))),32.);
    float silver=smoothstep(.66,.9,amount+.17*fold);
    float sh=clamp(vShade*.68+warp*.45+.63*(n-.26)+.13*fold,0.,1.);
    vec3 ink=vec3(.003,.019,.038), jade=vec3(.013,.214,.246);
    vec3 col=mix(ink,jade,sh*sh);
    col+=vec3(.035,.37,.38)*sh*(.35*vein+.52*silver+.23*fold+.14);
    col+=vec3(.11,.24,.34)*(sky*.32+fres*.91);
    col+=vec3(.69,.94,1.)*(glint*.79+silver*.41+vein*.38*fres);
    col=mix(col,vec3(.058,.049,.043),vEarth);
    float foam=clamp(froth*(.51+.48*fleck)+.36*vein*(.26+crest),0.,1.);
    vec3 white=mix(vec3(.19,.38,.46),vec3(1.12,1.38,1.49),.21+.65*detail+.14*sky);
    col=mix(col,white,foam);
    float a=(.52+.34*uSee)*(.81+.18*amount)+.2*fres+.16*foam;
    if(uMode<.5&&uCore>0.){
      col=mix(vec3(.39,.06,.008),vec3(4.3,1.38,.34),smoothstep(.3,.72,n+vein*.21));
      a=.58+.4*sh;
    }else if(uMode<.5){
      a=.28+.5*fres+.26*foam;
      col+=vec3(.094,.37,.38)*(.29+vein+fres);
    }else if(uMode<1.5){
      a*=uCore>0.?.95:.83;
      col+=vec3(.045,.24,.29)*(.41+.53*fold+.25*vein);
    }else if(uMode<2.5){
      col+=vec3(.016,.27,.24)*pow(sh,3.)*(1.-foam);
    }else if(uMode>4.5){
      a*=.71;
    }
    // Colour and opacity taper together over the caster.
    if(vHole.z>0.) a*=mix(.14,1.,smoothstep(.05,.225,length(vHole.xy)));
    gl_FragColor=vec4(col,min(1.,a*density*uA));
    #include <colorspace_fragment>
  }
`,
  M5 = `
  uniform vec4 uP,uQ;
  uniform float uT,uMode,uA;
  varying vec2 vUv;
  ${me}
  float filament(float d,float w){
    float aa=max(.001,fwidth(d)*.63);
    return 1.-smoothstep(w-aa,w+aa,abs(d));
  }
  void main(){
    vec2 p=(vUv-.5)*2.;
    float r=length(p),f=1.-vUv.y,t=uT;
    float light=0.,wet=0.,white=0.,brass=0.;
    vec2 xz=vec2(p.x*uQ.z*.5,f*uQ.w);
    if(uMode>4.5){
      float shape=uQ.y, size=uQ.w;
      float s=r*size;
      vec2 q=vec2(p.x,-p.y)*size;
      float edge=size-s;
      if(shape>1.5){
        q=vec2(p.x*.5*size*uQ.z,f*size);
        s=q.y;
        edge=min((1.-abs(p.x))*size*uQ.z*.5,min(s,size-s));
      }else if(shape>.5){
        edge=min(edge,dot(vec2(-abs(q.x),q.y),vec2(cos(uQ.z),sin(uQ.z))));
      }
      float front=uP.x*size-s;
      if(edge<0.||front<-.15) discard;
      float n=fbm(q*.83+uQ.x);
      float drain=1.-smoothstep(.08,.9,uP.y+.49*(.52-n));
      float reach=smoothstep(-.12,.24,front+.34*(n-.44));
      float strength=drain*uP.w*reach;
      float width=shape>1.5?uQ.z*size:size*.6;
      float spread=clamp(.19*width,.46,1.49);
      float rim=edge-spread*(.11+1.47*n*n);
      float pool=smoothstep(-.35,.58,rim)*smoothstep(.16,.48,n+edge*.15);
      float wob=vnoise(q*2.37-t*.35);
      float foam=fbm(q*vec2(3.,1.65)+vec2(0.,-t*.87)+n*2.);
      float shear=foam+.45*wob-.7;
      float lace=filament(shear,.033);
      float shore=filament(rim+.44*shear,.041)*smoothstep(.24,.57,foam);
      float surge=filament(front-.18+.35*shear,.085)*(1.-smoothstep(.85,1.,uP.x));
      float rip=filament(foam+.19*wob-.62,.023)*smoothstep(.42,.71,n);
      wet=pool*strength*(.11+.42*n);
      white=(shore*(.28+.7*wob)+rip*.37*pool+surge*.81)*(.32+lace)*strength;
      light=pool*strength*(.034+.61*max(0.,shear)+.17*lace+.34*rip+.47*surge);
      brass=shore*smoothstep(.57,.78,foam)*strength;
      // R has a wider, slow-moving reflection. E leaves thin eddies in
      // the already swept part of its lane. The cast footprint stays fixed.
      if(shape>1.5){
        // A quieter centre for the wider footprints.
        float bend=q.x+.23*sin(1.67*s+t*1.8)+shear*.47;
        float current=filament(abs(bend)-.34*width,.037)*pool*strength*smoothstep(.29,.63,n);
        light+=current*(.4+.6*wob);
        if(width>3.&&width<5.){
          float passed=1.-smoothstep(1.4,6.8,front);
          wet*=.49+.51*passed;white*=passed;light*=passed;brass*=passed;
        }
      }
      light+=uP.z*pool*exp(-s*.63)*.78;
    }else if(uMode<.5){
      float n=fbm(p*uQ.w*1.65+uQ.x);
      float d=(r-uP.x)/max(.001,uP.y)+.59*(n-.46);
      float rim=filament(d,.081)+.41*filament(d+.49,.034);
      float fringe=1.-smoothstep(.89,1.,r);
      wet=(1.-smoothstep(-.61,0.,d))*.32*uP.z;
      white=fringe*rim*(.04+n)*smoothstep(.22,.51,n);
      light=fringe*(exp(-abs(d)*3.7)*(.42+n)+rim*.33);
      brass=rim*fringe*smoothstep(.56,.79,n);
    }else if(uMode<1.5){
      float d=r;
      if(uP.z>.5)d=length(vec2(p.x,max(0.,abs(p.y)-1.+uQ.y)/uQ.y));
      float n=fbm(xz*2.2+uQ.x);
      float puddle=1.-smoothstep(.45,1.,d+n*.31);
      wet=puddle*(1.-uP.x)*.49*(1.-smoothstep(uP.w-.05,uP.w+.05,f));
      light=wet*filament(n-.53,.019)*.62;
    }else if(uMode<2.5){
      float turn=atan(p.y,p.x)+r*4.21-t*4.2;
      float n=fbm(vec2(cos(turn),sin(turn))*r*4.25+uQ.x);
      float churn=sin(turn*4.+n*4.);
      float fall=(1.-smoothstep(.67,.99,r+.14*(n-.5)))*uP.x;
      wet=fall*.81; light=(.21+.94*n+.26*churn)*fall;
      white=fall*(smoothstep(.68,1.,n+.26*churn)+.46*filament(churn,.06));
      brass=fall*filament(r+.14*n-.87,.018)*smoothstep(.35,.72,n);
    }else if(uMode<3.5){
      float z=f-p.x*p.x*1.5/uQ.w;
      wet=uP.x*smoothstep(-.05,.12,z)*(1.-smoothstep(.16,.83,z))*(1.-smoothstep(.57,1.,abs(p.x)))*.72;
      light=wet*max(0.,fbm(xz-.85*t)-.36);
    }else{
      float n=fbm(xz*.75+uQ.x-uP.x*1.7);
      float front=uP.x-f+.25*(n-.48);
      float a=(1.-uP.y)*smoothstep(0.,.18,f)*(1.-smoothstep(.63,.99,abs(p.x)));
      wet=.42*a*smoothstep(-.04,.04,front);
      white=a*filament(front,.025)*n+wet*smoothstep(.43,.65,n)*1.64;
      light=wet*n;
    }
    if(wet+light+white+brass<.004)discard;
    vec3 ink=vec3(.002,.015,.027)*wet+vec3(.027,.24,.284)*light;
    vec3 shine=vec3(.38,.68,.77)*white+vec3(.94,.55,.16)*brass;
    gl_FragColor=vec4(ink+shine,min(.91,wet+white*.36))*uA;
  }
`,
  vr = new WeakMap();
function z5(e, t) {
  if (!vr.has(e)) {
    const o = e.clone();
    ((o.name = t ? 'Dongting / water' : 'Dongting / shore'),
      (o.uniforms = e.uniforms),
      (o.defines = { ...e.defines, CINDER_LAKE: 1 }),
      (o.fragmentShader = t ? k5 : M5),
      vr.set(e, o));
  }
  return vr.get(e);
}
function S5(e, t, o, c, s, a, i) {
  const { fx: n } = e;
  (s && n.flash(t, 7655402, 0.44 * s * c, a, Math.max(0.59, o)),
    n.glow(t, {
      n: 2,
      size: 1.18 * c,
      life: 0.137,
      c0: [1.04, 1.62, 1.8],
      c1: [0.08, 0.32, 0.42],
      y: o,
      jitter: 0.13 * c,
      a: 0.29,
    }),
    i &&
      n.burst(t, {
        n: Math.round(15 * i),
        speed: 6.6 * c,
        up: 3.45,
        life: 0.41,
        size: 0.119,
        c0: [3.2, 1.81, 0.51],
        c1: [0.7, 0.18, 0.02],
        y: o,
        grav: 11,
        spread: 0.34,
      }));
}
function P5(e) {
  return (
    Lo(e, { thienvuong: Nm }),
    {
      surface: z5,
      impact: S5,
      spindrift: g5,
      mist: {
        emit(o, c, s, a, i, n, r, p, f, l, d, h, m, u, v) {
          const g = f > p;
          e.smoke.emit(
            o,
            c,
            s,
            a,
            i,
            n,
            r * 0.89,
            g ? p : p * 0.42,
            g ? f : f * 0.5,
            l,
            d,
            h * (g ? 0.42 : 0.38),
            m,
            u,
            v,
          );
        },
      },
      step: b5,
      warmSpray: () => x5(e),
    }
  );
}
const A5 = {
    thieulam: [[3.11, 2.09, 0.73], [1.06, 0.395, 0.044], 12, 'prayer'],
    vodang: [[1.74, 2.53, 3.18], [0.18, 0.54, 0.99], 8, 'prayer'],
    ngami: [[1.54, 2.93, 3.25], [0.095, 0.532, 1.16], 8, 'crystal'],
    ngudoc: [[1.04, 2.95, 1.34], [0.038, 0.756, 0.37], 5, 'scale'],
    thienvuong: [[1.36, 2.37, 3.47], [0.06, 0.277, 1.12], 6, 'crystal'],
  },
  m0 = {
    thieulam: ['whorl', 'temple', 'wind', 'temple'],
    thieulamQuyen: ['wave', 'temple', 'whorl', 'wave'],
    ngami: ['fan', 'lotus', 'lotus', 'temple'],
    ngamiKiem: ['wave', 'wind', 'lotus', 'cloud'],
    ngudoc: ['viper', 'thorn', 'whorl', 'viper'],
    ngudocDao: ['viper', 'wind', 'fan', 'thorn'],
    thienvuongThuong: ['wave', 'temple', 'whorl', 'wave'],
  },
  $5 = {
    ngamiKiem: [
      [2.65, 2.31, 2.98],
      [0.967, 0.163, 0.582],
    ],
    thienvuongThuong: [
      [2.75, 2.271, 1.594],
      [0.34, 0.525, 0.935],
    ],
  },
  Vs = new WeakMap(),
  { min: ja, max: gr } = Math;
function Z5(e, t, o) {
  if (!o && Vs.has(e)) return;
  t && $d(t);
  const c = !o,
    s = o == null ? void 0 : o.family,
    a = c || o.id === 'thienvuongThuong',
    i = a || s === 'ngudoc' || s === 'thieulam';
  if (
    ((c || o.id === 'thienvuong') && (e.tianwangWater ??= P5(e)),
    (i || s === 'vodang') && (e.wudang ??= q3(e)),
    i && (e.shaolin ??= Cm(e)),
    (c || s === 'ngudoc') && (e.venom ??= F4(e)),
    (c || s === 'ngami') && (e.emei ??= Rh(e)),
    a && (e.vanguard ??= h5(e)),
    (c || s === 'thanhthanh') && (e.qingcheng ??= vp(e)),
    (c || s === 'hoason') && (e.huashan ??= Wp(e)),
    (c || s === 'caibang') && (e.beggar ??= bu(e)),
    Vs.has(e))
  )
    return;
  c && Uf === 'truongbach' && Ld(e);
  const n = { seal: [], strokes: [], shards: [], active: 0 };
  Vs.set(e, n);
  for (const [f, l] of [
    ['seal', Vr],
    ['strokes', La('cut')],
    ['shards', La('spark', !0)],
  ])
    e.keepMesh(l, Sc(f));
  const r = e.smoke.points.material;
  ((r.fragmentShader = `
    varying vec4 vColor;
    ${me}
    void main() {
      vec2 q=gl_PointCoord-.5;
      float n=vnoise(q*6.7+vColor.w*1.32)+.47*vnoise(q*13.1);
      float edge=1.-smoothstep(.135,.487,length(q)+.093*(n-.8));
      gl_FragColor=vec4(vColor.rgb*(.62+.36*n),edge*vColor.w*(.24+.63*n));
    }
  `),
    (r.needsUpdate = !0));
  const p = e.sparks.points.material;
  ((p.fragmentShader = `
    varying vec4 vColor;
    void main(){
      vec2 q=abs(gl_PointCoord-.5)*2.;
      float d=length(q);
      float tail=pow(max(0.,1.-d),2.51);
      float star=pow(max(0.,1.-min(q.x,q.y)*11.),3.)*(1.-min(1.,d));
      vec3 c=mix(vColor.rgb,vColor.rgb+.74,tail*.42);
      gl_FragColor=vec4(c,vColor.w*(tail+.33*star));
    }
  `),
    (p.needsUpdate = !0));
}
function F5(e, t, o) {
  const c = Vs.get(e);
  if (!c || c.active >= gr(4, Math.floor(18 * e.budget))) return;
  const s = [],
    a = Math.random();
  let i = 0,
    n = 0;
  const [r, p, f] = t;
  return (
    c.active++,
    e.add({
      update(l) {
        if (((i += l), i >= n)) return !1;
        for (const d of s) {
          const { mesh: h, start: m, span: u } = d,
            v = (i - m) / u;
          ((h.visible = v >= 0 && v < 1), (h.material.uniforms.uAge.value = ja(1, gr(0, v))));
        }
      },
      dispose() {
        for (const { mesh: l, type: d } of s) (l.removeFromParent(), c[d].push(l));
        c.active--;
      },
    }),
    (l, d, h, m, u, v, g, y, b, w, k, z = 0) => {
      const x = c[l].pop() || new Te(d, Sc(l));
      ((x.geometry = d), (x.name = 'cinder-qi/' + l));
      const M = x.material.uniforms;
      (M.uCore.value.setRGB(...r),
        M.uEdge.value.setRGB(...p),
        (M.uSpin.value = b),
        (M.uGain.value = o * w),
        (M.uSeed.value = a),
        (M.uAge.value = 0),
        (M.uOrder.value = f),
        x.position.set(h.x, (h.y || 0) + m, h.z),
        (x.rotation.y = y),
        x.scale.set(u, v, g),
        (x.renderOrder = l === 'seal' ? 2 : 8),
        (x.visible = z === 0),
        e.scene.add(x),
        (n = gr(n, z + k)),
        s.push({ type: l, mesh: x, start: z, span: k }));
    }
  );
}
function J5(e, t, o, c) {
  var F, j, q, L, I;
  if (!Jr.includes(e.sceneryMap())) return;
  const { fx: s } = e,
    { sect: a, pos: i } = t,
    { id: n, family: r } = a,
    p = n === 'vodang' || n === 'vodangKhi',
    f = r === 'thanhthanh';
  if (!t.live && !e.near(i, 31)) return;
  if (((F = s.lighting) == null || F.release(t, o, c), r === 'hoason')) {
    (j = s.huashan) == null || j.release(t, o, c, e.previewActive && !e.started);
    return;
  }
  if (r === 'caibang') {
    (s.budget >= 0.5 || o > 0) &&
      ((q = s.beggar) == null || q.release(t, o, c, e.previewActive && !e.started));
    return;
  }
  if (!m0[n] && !p && !f) return;
  if (p) {
    (s.budget >= 0.5 || (o > 0 && o < 5)) &&
      ((L = s.wudang) == null || L.release(t, o, c, e.previewActive && !e.started));
    return;
  }
  const l = s.budget,
    d = a.skills[o],
    h = o === 0,
    m = o === 5,
    u = o === 4;
  if ((h || m) && l < 0.5) return;
  if (f) {
    (I = s.qingcheng) == null || I.release(t, o, c);
    return;
  }
  if (r === 'ngudoc' && s.venom) {
    s.venom.release(t, o, c, e.previewActive && !e.started);
    return;
  }
  if (n === 'thienvuongThuong' && s.vanguard) {
    s.vanguard.release(t, o, c, e.previewActive && !e.started);
    return;
  }
  if (r === 'ngami' && s.emei) {
    s.emei.release(t, o, c, e.previewActive && !e.started);
    return;
  }
  const v = A5[r],
    g = $5[n],
    y = g ? [...g, v[2], v[3]] : v,
    b = r === 'thieulam',
    w = F5(s, y, (t.live ? 1 : 0.43) * (b ? 0.24 : 1));
  if (!w) return;
  const k = c != null && c.dir ? Math.atan2(c.dir.x, c.dir.z) : t.facing,
    z = t.alt ? -1 : 1;
  if (h || m) {
    const C = h && a.basic.range > 5,
      U = m ? 0.85 : C ? 0.63 : ja(2.23, a.basic.range * 0.693),
      N = m ? 2.34 : C ? 1.36 : U;
    w(
      'strokes',
      La(m ? 'step' : C ? 'cloud' : 'cut'),
      i,
      m ? 0.024 : 0.57,
      U,
      m ? 1.32 : 0.921,
      N,
      k,
      m ? 0 : 0.313 * z,
      0.61,
      m ? 0.34 : 0.315,
      h ? 0.068 : 0,
    );
    return;
  }
  const x = m0[n][o - 1],
    M = d.aim === 'area' ? c.point : i,
    P = d.aim === 'line' || d.aim === 'cone',
    S = u ? 0.969 : 0.719,
    $ = u ? 1.28 : 1,
    A = ja(d.radius || 2.6, 1.84 * $);
  if ((l >= 0.5 && !b && w('seal', Vr, i, 0.049, A, 1, A, k, 0, 0.67, S * 1.27), P)) {
    const C = x === 'fan',
      U = C ? ja(4, d.range * 0.571) : ja(1.57, (d.width || 1.5) * 0.716),
      N = ja(d.range, C ? U : 4.84 * $);
    w('strokes', La(x), i, 0.19, U, 1.55 * $, N, k, 0, 0.87, S * 0.78);
  } else {
    const C = d.radius || 2.4,
      U = x === 'thunder' ? 0.513 : S,
      N = (x === 'thunder' ? 4.75 : x === 'lotus' ? 2.34 : 1.89) * $;
    (w('strokes', La(x), M, 0.049, 0.917 * C, N, 0.917 * C, k, x === 'thunder' ? 0 : z * 1.47, 0.92, U),
      !b && l >= 0.5 && d.aim === 'area' && w('seal', Vr, M, 0.046, C, 1, C, k, 0, 0.623, S * 1.36));
  }
  if (l >= 0.75) {
    const C = P ? 1.27 : d.radius * 0.837 || 1.652;
    w('shards', La(y[3], !0), M, 0.098, C, 1.72 * $, C, k, 0, 0.79, S * 1.18, 0.043);
  }
}
const ev = k0(G2),
  j5 = k0(Q2);
function tv(e, t, o, c) {
  if (t.sect.family === 'caibang') return wu(e, t, o);
  t.sect.family === 'hoason' ? Op(e, t, o) : t.sect.family === 'thanhthanh' ? pp(e, t, o, c) : j3(e, t, o, c);
}
var b0;
const uf =
    new URLSearchParams((b0 = globalThis.location) == null ? void 0 : b0.search).get('shaolin') === 'sprites',
  ov = uf ? Ef : j5;
function q5(e) {
  return uf && (e == null ? void 0 : e.family) === 'thieulam'
    ? Df(e)
    : (e == null ? void 0 : e.family) === 'thienvuong'
      ? K2(e)
      : B2(e);
}
async function av(e) {
  (If(vf, ai),
    await Promise.all([
      q5(e),
      mf().catch((t) => {
        console.warn('Using the carved figures without the material sheet.', t);
      }),
    ]));
}
export {
  G5 as invocation,
  j5 as master,
  X5 as openingHunt,
  av as prepare,
  q5 as prepareHero,
  tv as preview,
  J5 as release,
  ov as shaolinActor,
  K5 as tailor,
  ev as tianwang,
  Z5 as warm,
};
