const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      'assets/desert-Yj95dPV0.js',
      'assets/carve-CQ-KlVJI.js',
      'assets/three.module-DmVVhVvg.js',
      'assets/chibi-yW9gdNv3.js',
      'assets/toon-mYFpz2Z5.js',
      'assets/BufferGeometryUtils-Da9MWot5.js',
      'assets/crowd-CNJqra3Q.js',
      'assets/surface-CT07vKRX.js',
      'assets/cinderAssets-BjOfoaHH.js',
      'assets/map-BTntZ7Ml.js',
      'assets/changbaiLook-BCefswYW.js',
      'assets/tianwangLight-6u5IUMdW.js',
      'assets/hostCloth-QyrJvwZi.js',
      'assets/anatomy-C_xENawk.js',
      'assets/blossom-D7anYSzD.js',
      'assets/fins-B4GNyICt.js',
      'assets/clockwork-BPpmCegZ.js',
      'assets/lamdu-VDsG5P3b.js',
      'assets/arrival-iqX4wCR_.js',
      'assets/hostBody-BjIawV5Z.js',
      'assets/motion-DcB58ikr.js',
      'assets/defs-CM7LMm90.js',
      'assets/faces-GuGG3aWq.js',
      'assets/weave-DFY8aHF6.js',
      'assets/preload-helper-ckwbz45p.js',
      'assets/passScale-sIapnyD2.js',
      'assets/index-B3_op9zd.js',
      'assets/daimac-DYLcvCho.js',
      'assets/huyenco-DtF8jKrd.js',
      'assets/daohoa-BgFARVPa.js',
      'assets/cinder-D_iX-Prk.js',
      'assets/beasts-5r_dHR63.js',
      'assets/lakeMetal-CcEWa7m5.js',
      'assets/characters-nOozFvdb.js',
      'assets/lifePose-DygOEbmG.js',
      'assets/fx-SsD-wn0D.js',
      'assets/warmFigures-DwpDVYYS.js',
      'assets/bossmoves-_akpE3BO.js',
      'assets/SkeletonUtils-C4QwAFir.js',
    ]),
) => i.map((i) => d[i]);
import { _ as $ } from './preload-helper-ckwbz45p.js';
import { K as z } from './chibi-yW9gdNv3.js';
import { d as le, M as fe } from './map-BTntZ7Ml.js';
import { c as R, C as ue } from './defs-CM7LMm90.js';
import { p as de } from './passScale-sIapnyD2.js';
import {
  e as W,
  j as Z,
  s as me,
  i as U,
  f as pe,
  g as oe,
  c as he,
  a as se,
  d as ge,
} from './carve-CQ-KlVJI.js';
import { l as xe, f as ve } from './motion-DcB58ikr.js';
import { f as be, a as we, h as ye } from './surface-CT07vKRX.js';
import { S as _e } from './index-B3_op9zd.js';
import { b as ke, k as Se, l as K, aL as Pe, S as ee, b0 as Me } from './three.module-DmVVhVvg.js';
import { c as Te } from './cinderAssets-BjOfoaHH.js';
import { p as Ee, b as Ae } from './crowd-CNJqra3Q.js';
import { P as Fe } from './toon-mYFpz2Z5.js';
import { w as Ie } from './tianwangLight-6u5IUMdW.js';
const Oe = new Set(['kilnLion', 'windupMouse', 'brassKoi', 'starTortoise', 'jadeMantis', 'dialOwl']),
  je = new Set(['fennec', 'duneRam', 'seaOtter', 'peachQilin', 'hoopoe', 'petalMoth']),
  Ce = new Map([
    [2103594, U],
    [16759881, oe],
    [16773072, se],
    [4774600, 3709060],
    [1477771, 2057820],
    [16758702, 11428464],
    [14834291, 9777480],
    [15554360, 10236458],
    [15972705, 11498825],
    [14192953, 11301443],
    [14574389, 10045482],
    [13734744, 9067078],
    [1476220, 2512992],
  ]),
  L = (t) => Ce.get(t) ?? t,
  H = {
    daimac: () =>
      $(
        () => import('./desert-Yj95dPV0.js'),
        __vite__mapDeps([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]),
      ),
    daohoa: () =>
      $(
        () => import('./blossom-D7anYSzD.js'),
        __vite__mapDeps([14, 15, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]),
      ),
    huyenco: () =>
      $(
        () => import('./clockwork-BPpmCegZ.js'),
        __vite__mapDeps([16, 3, 2, 4, 5, 6, 1, 7, 8, 9, 10, 11, 12, 13, 15]),
      ),
  };
async function De(t) {
  var e;
  const o = await ((e = H[t]) == null ? void 0 : e.call(H));
  return (c, n) => ((o == null ? void 0 : o[n]) || ze)(c, n);
}
function ze(t, o) {
  const { p: e, level: c, joint: n, animate: s, tip: r } = t,
    f = e.spine,
    a = (e.skull = n(f)),
    h = t.anchor('mouth', a),
    g = Oe.has(o),
    d = je.has(o),
    i = g ? 'iron' : d ? 'fur' : 'scale',
    w = o === 'kilnLion' || o === 'frillLizard' ? W : g ? pe : Z,
    P = (m, u, b, p, _) => t.oval(m, L(u), b, p, u === 16759881 || u === 14192953 ? 'iron' : i, _),
    l = (m, u, b, p, _) =>
      t.oval(m, u === 16731681 || u === 16746804 ? W : u === 4774600 ? Z : L(u), b, p, 'iron', _),
    k = (m, u, b) => {
      const p = z.part(u, e.M.t(L(b)), { outline: !1 });
      return (z.ptRaw(p, 'engrave', [2, 1], 0.2), (p.userData.gloss = 0.96), m.add(p), p);
    };
  function S(m, u, b, p, _, F, j = 0.42) {
    for (const T of me) {
      const C = n(m, [T * u, b, p]);
      C.rotation.set(-0.16, j * T, T * 0.26);
      const v = _ * 0.95;
      if (
        (t.oval(C, U, [0, 0, 0], [v, v * 0.57, v * 0.52]),
        t.oval(C, w, [0, 0, v * 0.37], [v * 0.71, v * 0.19, v * 0.22]),
        r(
          C,
          g ? oe : U,
          [-T * v, 0.013, v * 0.51],
          [T * v * 1.53, v * 0.89, -v * 0.46],
          v * 0.4,
          [0, v * 0.06, v * 0.45],
          i,
          0.8,
          [0, 1, 0],
        ),
        g || d)
      )
        for (let I = 0; I <= (c ? 3 : 1); I++) {
          const D = I * 0.5;
          r(
            C,
            I % 2 ? he : g ? U : se,
            [T * v * 0.27, v * (0.91 - D), 0],
            [T * v * (2.27 + D * 0.65), v * (1.32 - 1.77 * D), -v * (1.66 + D)],
            v * 0.42,
            [T * v * 0.16, 0.014, v * 0.21],
            i,
            0.57,
            [0, 1, 0],
          );
        }
    }
  }
  function x(m, u, b, p, _ = p) {
    const F = b.map(([j, T, C], v) => {
      const I = v / (b.length - 1),
        D = (1 - I) ** 0.61 * (1 + 0.41 * Math.sin(Math.PI * I));
      return [j, T, C, p * D, _ * D, 0.77 + I * 0.67];
    });
    t.shape(m, L(u), F, i, 8);
  }
  function M(m, u, b, p, _, F, j) {
    for (const T of [!1, !0])
      xe(t, {
        x: m,
        z: T ? u : -u,
        h: b,
        width: p,
        coat: L(_),
        foot: L(F),
        hoof: j,
        mat: i,
        front: T,
        plate: g,
      });
  }
  function E(m, u, b, p, _ = 0, F = 0) {
    s(() => {
      m.rotation[u] = _ + b * Math.sin(e.move.time * p) + F * e.move.swing;
    });
  }
  s((m) => {
    m.idleTime = e.move.time;
  });
  const A = _e[o][2]({
    body: f,
    head: a,
    mouth: h,
    joint: n,
    level: c,
    mesh: k,
    oval: P,
    eyes: S,
    light: l,
    rod: (m, u, b, p, _, F) => t.tube(m, L(u), b, p, _, F, i),
    ring: (m, u, b, p, _, F, j) => t.ring(m, L(u), b, p, _, F || [0, 0, 0], j),
    plume: x,
    legs: M,
    sway: E,
    animate: s,
  });
  return (
    A.hover &&
      s(() => {
        f.position.y = 0.075 * Math.sin(e.move.time * 3) + e.move.run * 0.08;
      }),
    A
  );
}
const Le = ['khan', 'warrior', 'lady', 'seer', 'widow', 'chief', 'oni', 'wraith', 'ogre'],
  Re = ['wolf', 'sun', 'floral', 'lion', 'bull', 'tiger', 'demon', 'dragon', 'waves'],
  ae = ['bull', 'tiger', 'bear', 'wolf'],
  { PI: q, sin: J, cos: X, abs: Q, exp: $e } = Math,
  y = (t, o) => $e(-((t / o) ** 2)),
  Y = (t) => Math.max(0, Math.min(1, t)),
  Ge = [
    [0.23, 0.504, 0.72, 0.985],
    [0.253, 0.569, 0.752, 0.981],
    [0.269, 0.598, 0.766, 0.984],
    [0.234, 0.553, 0.763, 0.981],
    [0.248, 0.59, 0.779, 0.996],
    [0.226, 0.546, 0.752, 0.992],
    [0.255, 0.554, 0.749, 0.99],
    [0.258, 0.582, 0.787, 0.994],
    [0.239, 0.499, 0.71, 0.983],
  ];
function Ue(t, o, e) {
  const c = t === 2 || t === 4,
    n = t >= 6,
    [s, r, f, a] = Ge[t],
    h = (o - 0.5) * q,
    g = J(h),
    d = X(h),
    i = Y((e - 0.575) / 0.425),
    w = Y((0.31 - e) / 0.31),
    l = (1 - 0.127 * w * w) * Math.pow(Math.max(1e-4, 1 - i * i), c ? 0.66 : 0.51) * g,
    k = Q(l),
    S = c ? 0.421 : 0.399,
    x = (D, re, ie, ce) => y(D, ie) * y(re, ce),
    M = e - 0.42 + 0.056 * (k - S),
    E = x(k - S, M, 0.218, 0.054),
    A = x(k - 0.53, e - 0.557, 0.239, 0.086),
    m = x(k, e - 0.917, 0.292, 0.065),
    u = e - 0.62,
    b = 0.138 * x(l, u + 0.097, 0.123, 0.15) + 0.111 * x(l, u + 0.013, 0.155, 0.044),
    p = 0.064 * x(k - 0.14, u - 0.01, 0.065, 0.035) - 0.055 * x(k - 0.095, u - 0.025, 0.033, 0.011),
    _ = x(k - 0.377, M + 0.071, 0.32, 0.048),
    F = x(k - 0.171 - (e - 0.651) * 0.927, e - 0.715, 0.026, 0.077),
    j =
      y(l, 0.266) * (0.061 * y(e - 0.727, 0.024) + 0.071 * y(e - 0.77, 0.021) - 0.021 * y(e - 0.749, 0.013)),
    C =
      (0.714 + 0.035 * y(e - 0.247, 0.206) - 0.15 * w ** 2 - 0.071 * i ** 3) * d ** 0.714 +
      d *
        (0.084 * _ -
          0.076 * E +
          0.071 * A +
          0.071 * m +
          b * (c ? 0.83 : 1) +
          p +
          j -
          0.023 * F +
          0.131 * l * l +
          0.033 * x(l, e - 0.681, 0.21, 0.067)) +
      (n ? 0.085 : 0) * d * (A + _),
    v = 1 - 2 * e + 0.156 * i * l * l,
    I =
      e < 0.42
        ? (e / 0.42) * s
        : e < 0.62
          ? s + ((r - s) * (e - 0.42)) / 0.2
          : e < 0.75
            ? r + ((f - r) * (e - 0.62)) / 0.13
            : f + (a - f) * (e - 0.75) * 4;
  return [l, v, C, 0.5 + l * 0.492, I];
}
function Ve(t, o, e) {
  const c = o * q * 2,
    n = J(c) * e,
    s = X(c) * e,
    r =
      0.861 * (1 - e * e) +
      0.082 * y(e - 0.91, 0.041) +
      0.037 * X(48 * c) * y(e - 0.88, 0.036) +
      0.13 * y(e, 0.33) +
      0.056 * y(e - 0.672, 0.03);
  return [n, s, r, 0.5 + 0.476 * n, 0.5 - 0.476 * s];
}
function ne(t, o, e) {
  const c = t === 0,
    n = t === 1,
    s = t === 3,
    r = (o - 0.5) * q,
    f = X(r),
    a = J(r),
    h = Y((e - 0.389) / 0.61),
    g = Y((0.344 - e) / 0.344),
    d = (1 - 0.223 * g ** 2) * (1 - (n ? 0.31 : s ? 0.61 : 0.449) * h ** 1.45),
    i = a * d,
    w = Q(i),
    P = (0.462 - 0.23 * g ** 1.6) * f ** 0.67,
    l = (0.512 + 0.06 * Number(s)) * y(i, 0.418 - 0.19 * Number(s)) * y(e - 0.773, 0.322),
    k = 0.136 * y(w - 0.119, 0.1) * y(e - 0.798, 0.071),
    S = y(w - 0.531, 0.338) * (0.183 * y(e - 0.265 + 0.116 * w, 0.077) - 0.082 * y(e - 0.337, 0.049)),
    x = 0.159 * y(e - 0.934, 0.108) * y(w - 0.238, 0.223),
    M = P + f * (l + k + S + x + 0.102 * y(w - 0.59, 0.24) * y(e - 0.487, 0.169)),
    E =
      e < 0.324
        ? e * 0.818
        : e < 0.758
          ? 0.265 + (e - 0.324) * (c ? 1.12 : s ? 1.31 : 1.03)
          : (c ? 0.751 : s ? 0.833 : 0.712) + (e - 0.758) * (c ? 0.99 : s ? 0.65 : 1.136),
    A = 1 - 2 * e - (0.186 * a * a - 0.039) * g ** 3 + 0.102 * a * a * h ** 5;
  return [i, A, M, 0.5 + 0.488 * a * (1 - 0.317 * h), E];
}
function Xe(t, o, e, c, n) {
  const s = c === 'fangs',
    r = c !== 'repousse',
    f = s ? 2 : 3,
    a = [],
    h = [],
    g = [],
    d = [],
    i = new ke();
  for (let P = 0; P <= o; P++)
    for (let l = 0; l <= t; l++) {
      const k = a.length / 3,
        [S, x, M, E, A] = (s ? ne : r ? Ue : Ve)(e, l / t, P / o),
        m = ((e % f) + 0.005 + 0.99 * E) / f,
        u = 1 - (Math.floor(e / f) + 0.005 + 0.99 * A) / f;
      if ((a.push(S, x, M), h.push(m, u), n)) (n(m, u, i), g.push(i.r, i.g, i.b));
      else {
        i.setHex(
          r
            ? s
              ? [4405560, 11627577, 4928811, 8485233][e]
              : [10511173, 12420198, 14332056, 11703161, 13210248, 9720637, 10236457, 8418408, 5595498][e]
            : 10449991,
        );
        const b = r ? y(Q(S) - 0.39, 0.192) * y(x - 0.16, 0.069) : 0;
        (i.multiplyScalar((1 - 0.9 * b) * (0.72 + 0.32 * M)), g.push(i.r, i.g, i.b));
      }
      if (P && l) {
        const b = k - t - 2,
          p = b + 1,
          _ = k - 1;
        r ? d.push(b, _, p, p, _, k) : d.push(b, p, _, p, k, _);
      }
    }
  const w = new Se();
  return (
    w.setAttribute('position', new K(a, 3)),
    w.setAttribute('vcol', new K(g, 3)),
    w.setAttribute('uv', new K(h, 2)),
    w.setIndex(d),
    w.computeVertexNormals(),
    w
  );
}
function Ye(t, o) {
  var e;
  for (const c of ['visages', 'repousse', 'fangs']) {
    const n = c === 'fangs',
      s = c !== 'repousse',
      r = (e = o == null ? void 0 : o[c]) == null ? void 0 : e.sample;
    t[n ? 'snout' : s ? 'face' : 'relief'] = (f, a, h, g, d, i = !1) => {
      const w = (i ? [8, 12, 22] : s ? [12, 24, 52] : [16, 32, 56])[t.level],
        P = (i ? [3, 5, 8] : s ? [16, 28, 62] : [5, 10, 16])[t.level],
        l = (n ? ae : s ? Le : Re).indexOf(a);
      if (l < 0) throw Error('Unknown relief ' + a);
      const k = c + '/' + a + (r ? '/painted' : '') + (i ? '/small' : ''),
        S = z.geo(k, () => Xe(w, P, l, c, r)),
        x = t.joint(f, h);
      d && x.rotation.set(...d);
      const M = z.part(S, t.p.M.t(16777215), { scale: g, outline: !1 });
      if (
        (z.ptRaw(M, n ? 'fur' : s ? 'felt' : 'coin', [1, 1], 0),
        (M.userData.gloss = s ? 0.24 : 0.92),
        x.add(M),
        !s && !i)
      ) {
        const [E, A, m] = g;
        (t.oval(x, 5324336, [0, 0, -m * 0.13], [E * 1.01, A * 1.01, m * 0.44], 'iron'),
          t.ring(x, 11437135, [0, 0, 0.031 * m], E, E * 0.027, [0, 0, 0], [1, A / E, 1]));
      }
      return x;
    };
  }
}
function ut(t, o, e) {
  return ne(ae.indexOf(t), o, e);
}
const O = (t) => Fe.indexOf(t) + '.0',
  Ke = `
  float family=floor(vPatch.x);
  float polish=vPatch.y;
  vec2 tex=vPatchUv, stepX=dFdx(tex), stepY=dFdy(tex);
  float steel=smoothstep(.86,.95,polish);
  float plate=smoothstep(.61,.71,polish)*(1.-steel);
  float guardHair=smoothstep(.42,.49,polish)*(1.-plate-steel);
  float yarn=1.-smoothstep(.20,.24,polish);
  float skin=1.-smoothstep(.002,.017,abs(polish-.24));
  // Degree of tarnish and hammered surface, independent of light direction.
  vec2 cell=vec2(1.-plate-guardHair,steel+guardHair);
  float grain=textureGrad(pelt,(cell+.026+fract(tex)*.948)*.5,stepX*.474,stepY*.474).r;
  vec3 tint=diffuseColor.rgb;
  float base=dot(tint,vec3(.24,.63,.13));
  float accent=smoothstep(.12,.41,base);
  metalnessFactor=.67*steel+.45*plate;
  roughnessFactor=.81-.23*plate-.39*steel-.16*skin;
  if(family==${O('felt')}||family==${O('coin')}||family==${O('fur')}) {
    bool face=family!=${O('coin')};
    vec3 art=family==${O('fur')}?textureGrad(fangs,tex,stepX,stepY).rgb:
      face?textureGrad(visages,tex,stepX,stepY).rgb:textureGrad(repousse,tex,stepX,stepY).rgb;
    float value=dot(art,vec3(.24,.67,.09));
    tint=art*(face?1.29:1.06);
    metalnessFactor=face?.0:.36+.5*smoothstep(.026,.48,value);
    roughnessFactor=face?.68:.67-.36*smoothstep(.02,.51,value);
  }
  #ifdef PASS_COATS
  else if(family==${O('hair')}||family==${O('lattice')}) {
    // The coat UVs are already inside a padded quadrant. The vertex dye
    // supplies the markings and the same low-frequency colour during hits.
    bool dark=tex.x<.5;
    bool north=tex.y>.5;
    vec3 mean=north ? (dark?vec3(.045,.041,.043):vec3(.394,.151,.043))
                    : (dark?vec3(.092,.05,.033):vec3(.231,.225,.232));
    vec3 coat=textureGrad(pelts,tex,stepX,stepY).rgb;
    vec3 ratio=coat/mean;
    if(north&&!dark) {
      // Cream underfur interrupts the orange and black stripes. Keep
      // the guard-hair detail right up to the transition.
      float bib=smoothstep(.13,.76,tint.b/max(.003,tint.r));
      vec3 belly=textureGrad(pelts,tex-vec2(0.,.5),stepX,stepY).rgb;
      ratio=mix(ratio,belly/.239,bib);
    }
    tint*=mix(vec3(1.),ratio,.966)*1.25;
    if(family==${O('lattice')}) {
      // Carry the markings a short way around the skull. The perimeter
      // follows the same four sections as scalp() in pass/muzzle.js.
      vec2 st=2.*vec2(tex.x,1.-tex.y);
      vec2 local=(fract(st)-.016)/.968;
      float angle=(local.x-.5)*8.;
      float edge=abs(angle);
      float t=clamp((edge-1.)*.5,0.,1.);
      float jaw=clamp((t-.389)/.61,0.,1.);
      float x=sin(1.570796*min(1.,min(edge,4.-edge)))*sign(angle);
      float nose=north?(dark?.751:.712):(dark?.712:.833);
      vec2 rim=vec2(.5+.488*x*(1.-.317*jaw),
        t<.324?t*.818:t<.758?mix(.265,nose,(t-.324)/.434):mix(nose,.988,(t-.758)/.242));
      rim=mix(rim,vec2(.5),.67*local.y);
      vec2 uv=(floor(st)+.005+.99*rim)*.5;
      uv.y=1.-uv.y;
      vec3 border=textureGrad(fangs,uv,dFdx(uv),dFdy(uv)).rgb;
      float feather=smoothstep(.012,.215,local.y+.074*(grain-.5));
      tint=mix(border*1.29,tint,feather);
    }
    metalnessFactor=0.;
    roughnessFactor=.73;
  }
  else if(family==${O('stone')}) {
    // Keratin has lengthwise fibres and weathered growth rings at the root.
    float angle=6.283185*tex.x;
    float root=smoothstep(.19,.81,tex.y);
    float fibre=angle*42.+2.4*sin(angle*7.+tex.y*2.)+4.*grain;
    float band=tex.y*95.+.85*sin(angle*4.+3.*tex.y)+2.9*grain;
    float striation=sin(fibre)*.09+cos(fibre*2.19)*.05;
    float ridge=pow(.5+.5*sin(band),4.);
    tint*=.91+striation+.17*cos(9.*angle+tex.y)+1.43*(grain-.43)-root*(.31*ridge+.16);
    roughnessFactor=.45+.16*root-.1*ridge;
    metalnessFactor=0.;
  }
  else if(family==${O('border')}) {
    float edge=min(tex.y,1.-tex.y);
    float piping=1.-smoothstep(.019,.066,abs(edge-.119));
    float seam=piping*(1.-smoothstep(.251,.46,abs(fract(tex.x*12.)-.5)));
    vec3 tooling=textureGrad(brocade,(vec2(1.,1.)+.04+.92*fract(tex))*.5,stepX*.46,stepY*.46).rgb;
    tint*=.513+(grain-.413)*3.46+.26*piping;
    tint+=tooling*.431;
    tint=mix(tint,vec3(.316,.18,.082),.471*seam);
    roughnessFactor=.613;
    metalnessFactor=.108;
  }
  #endif
  else if (plate+steel+yarn>.5) {
    // Wrap belts once across the short axis. Tiled UVs carry the same
    // grain size across the uninterrupted front of a skirt or a sleeve.
    vec2 tile=vec2(steel+(yarn*step(tint.r,tint.b)),plate+steel);
    vec2 panel=fract(vec2(tex.x,1.-tex.y))*.947+.026;
    vec3 woven=textureGrad(brocade,(panel+tile)*.5,stepX*vec2(.474,-.474),stepY*vec2(.474,-.474)).rgb;
    float brightness=dot(woven,vec3(.24,.67,.09));
    float goldThread=smoothstep(.054,.42,brightness)*smoothstep(.0,.075,woven.r-woven.b);
    tint=mix(tint,vec3(base),.18);
    float engraved=(.52+1.01*grain)*(.62+3.2*min(.59,brightness));
    tint*=mix(engraved,1.0,.17+.36*accent);
    tint+=woven*(.21+.52*plate+.26*goldThread)*(1.-.51*accent);
    tint=mix(tint,vec3(.76,.444,.156),goldThread*(.42+.27*yarn));
    roughnessFactor-=.1*goldThread;
    metalnessFactor+=.31*yarn*goldThread;
  } else {
    tint*=1.+(grain-.47)*(.43+2.19*guardHair+.38*(1.-skin));
    tint=mix(tint,vec3(base),.1);
  }
  diffuseColor.rgb=max(vec3(.001),tint);
`;
function te(t) {
  const o = new Me({ vertexColors: !0, roughness: 0.81, metalness: 0.26 });
  return (
    (o.customProgramCacheKey = () => (t.pelts ? 'court/pass-coats' : 'court/physical-v1')),
    (o.onBeforeCompile = (e) => {
      Ee(e);
      for (const [s, r] of Object.entries(t)) e.uniforms[s] = { value: r.texture };
      const c = `varying vec2 vPatchUv, vPatch;
`;
      e.vertexShader =
        c +
        `attribute vec2 patUv, pat; attribute float gloss;
` +
        e.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
 vPatchUv=patUv; vPatch=vec2(pat.x,gloss);`,
        );
      const n = t.pelts
        ? `#define PASS_COATS
uniform sampler2D pelts;
`
        : '';
      ((e.fragmentShader =
        c +
        n +
        `uniform sampler2D pelt, visages, repousse, brocade, fangs;
` +
        e.fragmentShader.replace(
          '#include <metalnessmap_fragment>',
          `#include <metalnessmap_fragment>
` + Ke,
        )),
        Ie(e),
        we(e, le === 'daimac' ? 0.41 : 1));
    }),
    Ae(o),
    { ...z.KIND_MAT, toonF: o }
  );
}
async function N(t) {
  if (t === 'pelt') return { texture: (await be())[0].value };
  const o = new Image();
  ((o.src = Te('enemies/' + t + '.jpg')), await o.decode());
  const e = new Pe(o);
  if (((e.needsUpdate = !0), (e.anisotropy = 4), (e.colorSpace = ee), t === 'brocade' || t === 'pelts'))
    return { texture: e };
  const c = document.createElement('canvas'),
    n = (c.width = c.height = 384),
    s = c.getContext('2d');
  s.drawImage(o, 0, 0, n, n);
  const r = s.getImageData(0, 0, n, n).data;
  function f(a, h, g) {
    const d = 4 * (Math.floor(n * a) + Math.floor(n * (1 - h)) * n);
    g.setRGB(r[d] / 255, r[d + 1] / 255, r[d + 2] / 255, ee);
  }
  return { texture: e, sample: f };
}
let G, B;
async function He(t = !1) {
  return typeof Image > 'u'
    ? null
    : ((G ??= Promise.all(['pelt', 'visages', 'repousse', 'brocade'].map(async (o) => [o, await N(o)]))
        .then((o) => {
          const e = Object.fromEntries(o);
          return ((e.fangs = e.visages), { sheets: e, base: te(e) });
        })
        .catch(
          (o) => ((G = null), console.warn('Using the sculpted boss without the painted finish.', o), null),
        )),
      t
        ? (B ??= Promise.all([G, N('fangs'), Be()])
            .then(([o, e, c]) => {
              if (!o) return ((B = null), null);
              const n = { ...o.sheets, fangs: e, ...(c && { pelts: c }) };
              return { sheets: n, base: te(n) };
            })
            .catch((o) => ((B = null), console.warn('Using the unpainted beasts.', o), null)))
        : G);
}
function Be() {
  return N('pelts').catch(
    (t) => (console.warn('Using the beast coat colours without the fur texture.', t), null),
  );
}
const Ne = {
    lamdu: () =>
      $(
        () => import('./lamdu-VDsG5P3b.js'),
        __vite__mapDeps([17, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 12, 19, 20, 21, 22, 23, 24, 25, 26]),
      ),
    daimac: () =>
      $(
        () => import('./daimac-DYLcvCho.js'),
        __vite__mapDeps([27, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 19, 12, 23]),
      ),
    huyenco: () =>
      $(
        () => import('./huyenco-DtF8jKrd.js'),
        __vite__mapDeps([28, 21, 9, 18, 2, 12, 3, 4, 5, 6, 1, 7, 8, 10, 11, 20]),
      ),
    daohoa: () =>
      $(
        () => import('./daohoa-BgFARVPa.js'),
        __vite__mapDeps([29, 18, 2, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 19]),
      ),
  },
  qe = { clawShade: 'nightClaw', needleShade: 'needleMaid', dreamShade: 'kingIncense' };
async function V(t) {
  if (t === 'hoason') {
    const r = await Promise.all([
        V('lamdu'),
        V('daimac'),
        V('huyenco'),
        $(
          () => import('./cinder-D_iX-Prk.js'),
          __vite__mapDeps([
            30, 3, 2, 4, 5, 6, 31, 25, 21, 9, 1, 7, 8, 10, 11, 12, 22, 20, 19, 18, 32, 33, 24, 34, 35, 36, 37,
            38,
          ]),
        ),
      ]),
      f = new Map();
    for (const a of r) for (const h of a.roster) f.set(h, a);
    return { roster: new Set(f.keys()), make: (a, h) => f.get(a).make(a, h) };
  }
  const [o, e, c, n] = await Promise.all([
      Ne[t](),
      He(t === 'lamdu'),
      De(t),
      typeof Image < 'u'
        ? ye().catch((r) => {
            console.warn('Drawing carved figures without fabric textures.', r);
          })
        : null,
    ]),
    s = new Set(o.roster);
  for (const r of fe[t].CAMPS) for (const [f] of r.mobs) s.add(f);
  return {
    roster: s,
    make(r, f = {}) {
      var g;
      const a = qe[r] || r;
      r !== a && f.passScale && (f = { ...f, passScale: de(!1, !0, !1, a) });
      const h = R[a].boss || ((g = o.painted) == null ? void 0 : g.has(a));
      return Je(a, f, ue[a] ? c : o.build, n, r, h ? e : void 0);
    },
  };
}
function Je(t, o, e, c, n, s) {
  var k;
  const r = z.begin(o),
    f = 'host/' + t + (o.elite ? '/elite' : '') + (s ? '/painted' : ''),
    a = z.beastBase(1, 0),
    h = ge(a, r, f);
  (s !== void 0 && Ye(h, s == null ? void 0 : s.sheets),
    (h.elite = !!o.elite),
    (a.spine = h.joint(h.body)),
    (a.move = { rage: 0 }));
  let g = !1;
  a.sec.push((S, x) => {
    const M = a.move;
    M.rage += ((g && !M.dead ? 1 : 0) - M.rage) * (1 - Math.exp(-6 * x));
  });
  const d = e(h, t, o);
  (a.inner.scale.setScalar((d.scale ?? 1) * (o.elite ? 1.18 : 1)),
    (a.gait = { hop: d.hop, bounce: d.bounce ?? 0.052 }));
  const i = a.anchors;
  ((i.chest ??= a.spine), (i.head ??= a.skull), (i.mouth ??= a.skull));
  for (const S of ['handL', 'handR', 'weaponTip']) i[S] ??= i.mouth;
  (R[n].kind === 'shaman' && (i.staffTip ??= i.weaponTip),
    R[n].kind === 'bomber' && (i.fuse ??= i.weaponTip));
  let w = ((R[t].boss || r) && (s == null ? void 0 : s.base)) || (r && c) || z.KIND_MAT;
  const P = t === 'asuraFist' ? w.unlit.clone() : null;
  P && (w = { ...w, unlit: P });
  const l = ve(a, n, {
    pelvisY: d.y,
    radius: R[n].radius,
    runHz: d.hz ?? 2.1,
    statureFixed: !0,
    surfaces: w,
    opts: o,
    key: f,
  });
  if (
    ((l.group.name = 'cinder/' + n),
    (R[n].boss || R[n].frenzy) &&
      (l.setEnraged = (S) => {
        g = !!S;
      }),
    R[n].frenzy && (l.setRage = l.setEnraged),
    P)
  ) {
    const S = l.dispose;
    ((l.setAura = (x) => P.color.setHex(x)),
      (l.dispose = () => {
        (P.dispose(), S());
      }));
  }
  return (Object.assign(l, d.methods), (k = d.bind) == null || k.call(d, l), l);
}
const dt = Object.freeze(
  Object.defineProperty({ __proto__: null, prepareEnemies: V }, Symbol.toStringTag, { value: 'Module' }),
);
export { dt as i, ut as m, ae as p };
