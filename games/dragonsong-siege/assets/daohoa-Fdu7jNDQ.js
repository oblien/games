const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      'assets/moonGarden-C2b7wT8c.js',
      'assets/three.module-DmVVhVvg.js',
      'assets/field-PjvKIDgU.js',
      'assets/changbaiLook-BCefswYW.js',
      'assets/cinderAssets-BjOfoaHH.js',
      'assets/toon-mYFpz2Z5.js',
      'assets/map-BTntZ7Ml.js',
      'assets/preload-helper-ckwbz45p.js',
      'assets/heroSight-BDmX5CEf.js',
      'assets/mergeScenery-DRBigSk7.js',
      'assets/resolve-C556_1NC.js',
      'assets/looks-B8KAUUsr.js',
      'assets/doormarks-CU253iUv.js',
      'assets/stone-TEwUz6Hs.js',
      'assets/slidingPaths-D0BDbZor.js',
    ]),
) => i.map((i) => d[i]);
import { _ as c2 } from './preload-helper-ckwbz45p.js';
import {
  v as f2,
  a as y0,
  b as b0,
  k as Pe,
  j as it,
  Y as d2,
  n as u2,
  S as h2,
  R as la,
  M as K0,
  t as ra,
  Q as ia,
  V as U0,
  g as ct,
  C as vt,
  X as F1,
  T as x0,
  e as w0,
  d as J0,
  c as Y,
  Z as p2,
  B as zt,
  P as gt,
  aU as ca,
  N as m2,
  U as fa,
  r as da,
  q as ua,
  l as Qe,
  o as b2,
  aq as x2,
  aY as w2,
  D as ha,
  aC as Me,
  m as pa,
  ad as ma,
  at as M2,
  G as Mt,
  A as pe,
  az as Ot,
  I as me,
  i as y2,
  E as g2,
  aw as _1,
  F as Xo,
  h as v2,
  au as S2,
} from './three.module-DmVVhVvg.js';
import { o as K, a as W0, f as ze, r as d0, t as V0, i as He, d as k2 } from './toon-mYFpz2Z5.js';
import { h as G1 } from './heroSight-BDmX5CEf.js';
import { m as ba, a as P2, s as z2 } from './mergeScenery-DRBigSk7.js';
import { m as C2 } from './resolve-C556_1NC.js';
import {
  w as xa,
  G as $0,
  v as le,
  a4 as Nt,
  i as R0,
  j as X1,
  r as Ze,
  W as wa,
  a1 as A2,
  F as Ve,
  M as I2,
  a0 as tt,
  a5 as T2,
  a6 as D2,
  a7 as Ue,
  a8 as _2,
  O as G2,
  a2 as Vt,
  a9 as E2,
  a3 as O2,
} from './map-BTntZ7Ml.js';
import { l as Yo } from './looks-B8KAUUsr.js';
import { a as L2, D as Ma, d as W2 } from './doormarks-CU253iUv.js';
import { f as N2, a as ya, r as $e, T as E1 } from './stone-TEwUz6Hs.js';
import { b as R2 } from './slidingPaths-D0BDbZor.js';
import { c as q2 } from './changbaiLook-BCefswYW.js';
const B2 = (t, n, a) => (t < n ? n : t > a ? a : t);
function Qt(t, n, a) {
  let e = (Math.imul(t | 0, 668265261) ^ Math.imul(n | 0, 374761393) ^ Math.imul(a | 0, 2654435769)) | 0;
  return (
    (e = Math.imul(e ^ (e >>> 15), 2246822507)),
    (e = Math.imul(e ^ (e >>> 13), 3266489909)),
    ((e ^ (e >>> 16)) >>> 0) / 4294967296
  );
}
function Y1(t, n, a) {
  const e = Math.floor(t),
    l = Math.floor(n);
  let o = t - e,
    r = n - l;
  ((o = o * o * (3 - 2 * o)), (r = r * r * (3 - 2 * r)));
  const s = Qt(e, l, a),
    f = Qt(e + 1, l, a),
    u = Qt(e, l + 1, a),
    p = Qt(e + 1, l + 1, a);
  return s + (f - s) * o + (u - s) * r + (s - f - u + p) * o * r;
}
function Z1(t, n, a, e = 4) {
  let l = 0,
    o = 0.5,
    r = 1,
    s = 0;
  for (let f = 0; f < e; f++) ((l += o * Y1(t * r, n * r, a + f * 17)), (s += o), (o *= 0.5), (r *= 2.03));
  return l / s;
}
function j2(t, n, a, e, l, o) {
  const r = l - a,
    s = o - e,
    f = r * r + s * s;
  let u = f > 0 ? ((t - a) * r + (n - e) * s) / f : 0;
  u = u < 0 ? 0 : u > 1 ? 1 : u;
  const p = a + r * u - t,
    d = e + s * u - n;
  return Math.sqrt(p * p + d * d);
}
const te = new U0(),
  Zo = new U0(),
  t1 = new ia(),
  Vo = new ra(),
  ee = new U0(),
  ga = new b0(),
  e1 = new U0(0, 1, 0);
function z0(t, n, a) {
  return (
    Vo.set(n ? n[0] : 0, n ? n[1] : 0, n ? n[2] : 0, (n && n[3]) || 'XYZ'),
    t1.setFromEuler(Vo),
    a === void 0 ? ee.set(1, 1, 1) : typeof a == 'number' ? ee.setScalar(a) : ee.set(a[0], a[1], a[2]),
    te.set(t ? t[0] : 0, t ? t[1] : 0, t ? t[2] : 0),
    new ct().compose(te, t1, ee)
  );
}
function H2(t, n) {
  te.set(n[0] - t[0], n[1] - t[1], n[2] - t[2]);
  const a = te.length();
  return (
    te.divideScalar(a),
    t1.setFromUnitVectors(e1, te),
    ee.set(1, a, 1),
    Zo.set((t[0] + n[0]) / 2, (t[1] + n[1]) / 2, (t[2] + n[2]) / 2),
    new ct().compose(Zo, t1, ee)
  );
}
function U2(t, n, a, e = 0) {
  const l = new zt(t, n, a);
  if (e) {
    const o = l.attributes.uv,
      r = [
        [a, n],
        [a, n],
        [t, a],
        [t, a],
        [t, n],
        [t, n],
      ];
    for (let s = 0; s < 6; s++)
      for (let f = 0; f < 4; f++) {
        const u = s * 4 + f;
        o.setXY(u, (o.getX(u) * r[s][0]) / e, (o.getY(u) * r[s][1]) / e);
      }
  }
  return l;
}
function va(t, n, a = n) {
  t.userData.uvScale = [n, a];
  const e = t.attributes.uv;
  for (let l = 0; l < e.count; l++) e.setXY(l, e.getX(l) * n, e.getY(l) * a);
  return t;
}
const Sa = (t, n, a = 8) => new Y(t, n, 1, a);
function o1(t, n = null) {
  return ze(ba(t, n, ga));
}
const O1 = 44,
  $2 = 44,
  F2 = 22,
  X2 = 22,
  Ke = (t, n, a = $2) => (a <= 0 ? '0' : `${Math.floor((t + F2) / a)},${Math.floor((n + X2) / a)}`),
  Je = (t) => {
    const n = /^(-?\d+),(-?\d+)$/.exec(t);
    return n ? `${Math.floor(+n[1] / 2)},${Math.floor(+n[2] / 2)}` : t;
  },
  Ko = new WeakMap();
function a1(t) {
  let n = Ko.get(t);
  if (n) return n;
  const a = t.parameters,
    e = (l, o) => (l <= o ? l : Math.max(o, Math.round(l * 0.6)));
  if (((n = t), a)) {
    switch (t.type) {
      case 'CylinderGeometry': {
        const l = Math.max(a.radiusTop, a.radiusBottom),
          o = l < 0.1 ? Math.min(a.radialSegments, 4) : e(a.radialSegments, 6);
        (o !== a.radialSegments || a.heightSegments !== 1) &&
          (n = new Y(a.radiusTop, a.radiusBottom, a.height, o, 1, a.openEnded, a.thetaStart, a.thetaLength));
        break;
      }
      case 'ConeGeometry': {
        const l = a.radius < 0.1 ? Math.min(a.radialSegments, 4) : e(a.radialSegments, 6);
        (l !== a.radialSegments || a.heightSegments !== 1) &&
          (n = new J0(a.radius, a.height, l, 1, a.openEnded, a.thetaStart, a.thetaLength));
        break;
      }
      case 'SphereGeometry': {
        const l = a.radius < 0.1,
          o = l ? Math.min(a.widthSegments, 4) : e(a.widthSegments, 6),
          r = l ? Math.min(a.heightSegments, 3) : e(a.heightSegments, 4);
        (o !== a.widthSegments || r !== a.heightSegments) &&
          (n = new w0(a.radius, o, r, a.phiStart, a.phiLength, a.thetaStart, a.thetaLength));
        break;
      }
      case 'TorusGeometry': {
        const l = e(a.radialSegments, 3),
          o = e(a.tubularSegments, 6);
        (l !== a.radialSegments || o !== a.tubularSegments) && (n = new x0(a.radius, a.tube, l, o, a.arc));
        break;
      }
      case 'LatheGeometry': {
        const l = e(a.segments, 5);
        l !== a.segments && (n = new F1(a.points, l, a.phiStart, a.phiLength));
        break;
      }
      case 'CircleGeometry': {
        const l = e(a.segments, 6);
        l !== a.segments && (n = new vt(a.radius, l, a.thetaStart, a.thetaLength));
        break;
      }
    }
    if (n !== t) {
      (t.boundingBox || t.computeBoundingBox(), n.computeBoundingBox());
      const l = t.boundingBox,
        o = n.boundingBox,
        r = 0.02 + 0.08 * l.getSize(new U0()).length();
      (l.min.distanceTo(o.min) > r || l.max.distanceTo(o.max) > r) && (n.dispose(), (n = t));
    }
    n !== t && t.userData.uvScale && va(n, t.userData.uvScale[0], t.userData.uvScale[1]);
  }
  return (Ko.set(t, n), n);
}
const B1 = new Map([
    [K, 0.02],
    [W0, 0.045],
  ]),
  ka = new b0(2824980),
  oe = new K0({ vertexColors: !0 }),
  Y2 = p2.prototype.onBeforeCompile,
  Z2 = [
    'side',
    'shadowSide',
    'transparent',
    'opacity',
    'alphaTest',
    'alphaHash',
    'alphaToCoverage',
    'blending',
    'premultipliedAlpha',
    'depthTest',
    'depthWrite',
    'depthFunc',
    'colorWrite',
    'stencilWrite',
    'polygonOffset',
    'clippingPlanes',
    'clipShadows',
    'fog',
    'toneMapped',
    'wireframe',
    'flatShading',
    'dithering',
    'visible',
    'forceSinglePass',
  ];
function j1(t, n) {
  if (t === n) return 'vc';
  if (t.vertexColors || t.map || t.alphaMap || t.aoMap || t.lightMap || t.envMap || t.onBeforeCompile !== Y2)
    return null;
  let a, e;
  if (t.type === 'MeshToonMaterial') {
    if (
      t.gradientMap !== n.gradientMap ||
      t.emissive.getHex() !== 0 ||
      t.emissiveIntensity !== 1 ||
      t.emissiveMap ||
      t.bumpMap ||
      t.normalMap ||
      t.displacementMap
    )
      return null;
    ((a = n), (e = 'toon'));
  } else if (t.type === 'MeshBasicMaterial') {
    if (t.specularMap) return null;
    ((a = oe), (e = 'basic'));
  } else return null;
  for (const l of Z2) if (t[l] !== a[l]) return null;
  return e;
}
const Jo = new WeakMap();
function ae(t) {
  let n = Jo.get(t);
  return (
    n ||
    ((n = t.clone()),
    (n.onBeforeCompile = (a) => {
      ((a.uniforms.hullColor = { value: ka }),
        (a.vertexShader = a.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
attribute float flag;
varying float vFlag;`,
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
	vFlag = flag;`,
          )),
        (a.fragmentShader = a.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
uniform vec3 hullColor;
varying float vFlag;`,
          )
          .replace(
            '#include <lights_fragment_begin>',
            d2.lights_fragment_begin.replaceAll(
              'receiveShadow',
              '( receiveShadow && vFlag > 0.5 && vFlag < 1.5 )',
            ),
          )
          .replace(
            '#include <opaque_fragment>',
            `if ( vFlag > 1.5 ) outgoingLight = hullColor;
	#include <opaque_fragment>`,
          )));
    }),
    (n.customProgramCacheKey = () => 'toon-vc-hull'),
    Jo.set(t, n),
    n)
  );
}
function V2(t, n, a, e, l) {
  ((l.drawRange.start = 0), (l.drawRange.count = n.userData.castCount));
}
function K2(t, n, a, e, l) {
  ((l.drawRange.start = n.userData.mainStart), (l.drawRange.count = 1 / 0));
}
function n1(t, n, a, e = 0) {
  ((t.castShadow = n > 0),
    t.geometry.setDrawRange(e, 1 / 0),
    n > 0 &&
      (n < a || e > 0) &&
      ((t.userData.castCount = n),
      (t.userData.mainStart = e),
      (t.onBeforeShadow = V2),
      (t.onAfterShadow = K2)));
}
function V1(t, n, a, e, l, o, r, s, f) {
  for (let u = 0; u < r; u += 3)
    for (let p = 0; p < 3; p++) {
      const d = (o + u + (p === 0 ? 0 : 3 - p)) * 3,
        c = (a + u + p) * 3,
        h = l[d],
        w = l[d + 1],
        v = l[d + 2],
        P = Math.hypot(h, w, v) || 1,
        y = e[d] + (h / P) * s,
        x = e[d + 1] + (w / P) * s,
        C = e[d + 2] + (v / P) * s;
      (f
        ? ((t[c] = f[0] * y + f[4] * x + f[8] * C + f[12]),
          (t[c + 1] = f[1] * y + f[5] * x + f[9] * C + f[13]),
          (t[c + 2] = f[2] * y + f[6] * x + f[10] * C + f[14]))
        : ((t[c] = y), (t[c + 1] = x), (t[c + 2] = C)),
        (n[c] = h / P),
        (n[c + 1] = w / P),
        (n[c + 2] = v / P));
    }
  return a + r;
}
function Pa(t, n, a, e, l, o = 0.6) {
  let r = a;
  for (let s = a; s < e; s += 3) {
    const f = s * 3,
      u = f + 3,
      p = f + 6,
      d = t[u] - t[f],
      c = t[u + 1] - t[f + 1],
      h = t[u + 2] - t[f + 2],
      w = t[p] - t[f],
      v = t[p + 1] - t[f + 1],
      P = t[p + 2] - t[f + 2],
      y = c * P - h * v,
      x = h * w - d * P,
      C = d * v - c * w,
      D = Math.hypot(y, x, C) || 1;
    (y * l[0] + x * l[1] + C * l[2]) / D < -o ||
      (r !== s && (t.copyWithin(r * 3, f, f + 9), n.copyWithin(r * 3, f, f + 9)), (r += 3));
  }
  return r;
}
function za(t, n, a = !1, e = 1 / 0, l = null) {
  const o = t.index ? t.toNonIndexed() : t,
    r = o.attributes.position.count,
    s = o.attributes.position.array,
    f = o.attributes.normal.array,
    u = Math.min(r, e),
    p = new Float32Array((r + u) * 3),
    d = new Float32Array((r + u) * 3),
    c = new Float32Array((r + u) * 3),
    h = new Float32Array(r + u);
  (p.set(s),
    d.set(f),
    o.attributes.color ? c.set(o.attributes.color.array) : c.fill(1, 0, r * 3),
    V1(p, d, r, s, f, 0, u, n, null));
  const w = l ? Pa(p, d, r, r + u, l) : r + u;
  (a && h.fill(1, 0, r), h.fill(2, r), o !== t && o.dispose());
  const v = new Pe();
  return (
    v.setAttribute('position', new it(p.subarray(0, w * 3), 3)),
    v.setAttribute('normal', new it(d.subarray(0, w * 3), 3)),
    v.setAttribute('color', new it(c.subarray(0, w * 3), 3)),
    v.setAttribute('flag', new it(h.subarray(0, w), 1)),
    (v.userData.bodyCount = r),
    v
  );
}
let J2 = class H1 {
  constructor(n, a) {
    ((this.groups = new Map()), (this.lowExtra = []), (this.inst = []), (this.cell = n), (this.view = a));
  }
  addInst(n, a, e, l = {}) {
    this.inst.push({
      g: n,
      mat: a,
      tr: e,
      lite: l.lite || e,
      liteG: l.liteGeo || n,
      outline: l.outline || null,
      cast: l.cast !== !1,
      receive: !!l.receive,
      chunk: l.chunk || null,
    });
  }
  addLow(n, a, e = null) {
    const l = !!n.attributes.color;
    for (const o of a)
      this.lowExtra.push({
        g: n,
        m: z0(o.p, o.r, o.s),
        t: l ? o.c : void 0,
        c: l ? void 0 : o.c === void 0 ? 16777215 : o.c,
        ol: e,
      });
  }
  add(n, a, e = {}) {
    const l = e.outline === void 0 ? K : e.outline,
      o = e.cast !== !1,
      r = e.receive !== !1,
      s = e.matrix ? e.matrix.clone() : z0(e.pos, e.rot, e.scale);
    e.parent && s.premultiply(e.parent);
    const f =
        e.chunk !== void 0
          ? e.chunk
          : this.cell !== void 0
            ? this.cell
            : Ke(s.elements[12], s.elements[14], O1),
      u = `${a.uuid}|${l ? l.uuid : '-'}|${o}|${r}|${f}`;
    let p = this.groups.get(u);
    (p || this.groups.set(u, (p = { mat: a, outline: l, cast: o, receive: r, items: [] })),
      p.items.push({
        g: n,
        m: s,
        c: e.color,
        f: e.faceColor,
        flat: e.flat,
        min: e.min,
        lo: e.lo,
        olLo: e.olLo,
        ck: f,
      }));
  }
  buildLow(n, a = new Map(), e = null) {
    const l = new Map(),
      o = new Map();
    for (const r of this.groups.values())
      for (const s of r.items) {
        if (s.min === 'mid' || s.min === 'high') continue;
        const f = s.lo !== void 0 ? (typeof s.lo == 'function' ? s.lo() : s.lo) : a1(s.g);
        if (!f) continue;
        const u = s.olLo !== void 0 ? s.olLo : r.outline === W0 ? W0 : null,
          p = this.lowCell ?? this.liteCell ?? Je(s.ck),
          d = a.get(r.mat),
          c = d !== void 0 ? e : r.mat,
          h = `${c.uuid}|${p}`;
        let w = l.get(h);
        if (
          (w || l.set(h, (w = { mat: c, outline: null, cast: !1, receive: !0, items: [] })),
          w.items.push({
            g: f,
            m: s.m,
            c: d !== void 0 ? d : s.c,
            f: d !== void 0 ? void 0 : s.f,
            flat: s.flat,
          }),
          u)
        ) {
          const v = `${u.uuid}|${p}`;
          let P = o.get(v);
          (P || o.set(v, (P = { mat: u, outline: null, cast: !1, receive: !1, items: [] })),
            P.items.push({ g: f, m: s.m, c: 16777215, flat: s.flat }));
        }
      }
    for (const r of this.lowExtra) {
      const s = this.lowCell ?? this.liteCell ?? this.cell ?? Je(Ke(r.m.elements[12], r.m.elements[14], O1)),
        f = `${e.uuid}|${s}`;
      let u = l.get(f);
      if (
        (u || l.set(f, (u = { mat: e, outline: null, cast: !1, receive: !0, items: [] })),
        u.items.push({ g: r.g, m: r.m, c: r.c, t: r.t }),
        r.ol)
      ) {
        const p = `${r.ol.uuid}|${s}`;
        let d = o.get(p);
        (d || o.set(p, (d = { mat: r.ol, outline: null, cast: !1, receive: !1, items: [] })),
          d.items.push({ g: r.g, m: r.m, c: 16777215 }));
      }
    }
    (H1.buildGroups(l, n), H1.buildGroups(o, n));
    for (const r of n.children) r.material.side === f2 && (r.userData.isOutline = !0);
  }
  static buildGroups(n, a) {
    for (const e of n.values()) {
      const l = o1(e.items),
        o = new y0(l, e.mat);
      if (((o.castShadow = e.cast), (o.receiveShadow = e.receive), (o.matrixAutoUpdate = !1), e.outline)) {
        const r = new y0(l, e.outline);
        ((r.userData.isOutline = !0), (r.matrixAutoUpdate = !1), o.add(r));
      }
      a.add(o);
    }
  }
  build(n, a, e = !1) {
    return ze(this.buildSteps(n, a, e));
  }
  *buildSteps(n, a, e = !1) {
    const o = new Map(),
      r = (y, x, C, D) => {
        e && (x = this.liteCell !== void 0 ? this.liteCell : Je(x));
        const b = `${y.uuid}|${x}|${y === a || y === oe ? '' : C}`;
        let A = o.get(b);
        (A || o.set(b, (A = { mat: y, ck: x, items: [] })), (D.receive = C), (D.ck = x), A.items.push(D));
      };
    for (const y of this.groups.values()) {
      const x = j1(y.mat, a),
        C = y.outline ? B1.get(y.outline) : 0;
      if (C === void 0) throw new Error('Batch.build: unknown outline material');
      const D = x === 'basic' ? oe : x ? a : y.mat,
        b = x === 'toon' || x === 'basic',
        A = e && y.outline !== W0 ? 0 : C;
      for (const T of y.items)
        (e && T.min === 'high') ||
          r(D, T.ck, y.receive, {
            g: (e && (T.lo !== void 0 ? (typeof T.lo == 'function' ? T.lo() : T.lo) : a1(T.g))) || T.g,
            m: T.m,
            c: b ? y.mat.color : T.c,
            f: b ? void 0 : T.f,
            flat: T.flat,
            cast: y.cast,
            ol: A,
            inst: !1,
          });
    }
    for (const y of this.inst) {
      const x = j1(y.mat, a),
        C = y.outline ? B1.get(y.outline) : 0;
      if (!x || C === void 0 || (x === 'vc' && !y.g.attributes.color))
        throw new Error('Batch.addInst: unsupported material / outline');
      const D = x === 'basic' ? oe : a;
      for (const b of e ? y.lite : y.tr) {
        const A = {
          g: e ? y.liteG : y.g,
          m: z0(b.p, b.r, b.s),
          cast: y.cast,
          ol: e && y.outline !== W0 ? 0 : C,
          inst: !0,
          noFlip: !0,
        };
        (x === 'vc' ? (A.t = b.c) : (A.c = b.c === void 0 ? y.mat.color : new b0(b.c).multiply(y.mat.color)),
          r(
            D,
            this.cell !== void 0 ? this.cell : y.chunk ? y.chunk(b) : Ke(b.p[0], b.p[2], O1),
            y.receive,
            A,
          ));
      }
    }
    const s = (y) => (y.index ? y.index.count : y.attributes.position.count),
      f = new Map();
    for (const [y, x] of o)
      if (x.mat !== a) {
        const C = f.get(x.mat) || [];
        (C.push(y), f.set(x.mat, C));
      }
    for (const y of f.values()) {
      if (y.length < 2) continue;
      const x = new Set(y.map((b) => b.slice(b.lastIndexOf('|'))));
      let C = 0;
      for (const b of y) for (const A of o.get(b).items) C += s(A.g);
      if (C >= 3e3 || x.size > 1) continue;
      const D = o.get(y[0]);
      for (const b of y.slice(1)) (D.items.push(...o.get(b).items), o.delete(b));
      D.ck = '*';
    }
    const u = new Map(),
      p = new Map(),
      d = (y, x, C, D) =>
        y.forEach((b, A) => {
          if (!b.ol) return;
          let T = u.get(b.ck);
          if ((T || u.set(b.ck, (T = [])), b.inst)) {
            let G = p.get(b.g);
            (G || p.set(b.g, (G = b.g.index ? b.g.toNonIndexed() : b.g)),
              T.push({
                P: G.attributes.position.array,
                N: G.attributes.normal.array,
                o: 0,
                n: G.attributes.position.count,
                w: b.ol,
                e: b.m.elements,
              }));
          } else {
            const G = x[A],
              U = (A + 1 < y.length ? x[A + 1] : C) - G;
            T.push({ P: D.attributes.position.array, N: D.attributes.normal.array, o: G, n: U, w: b.ol });
          }
        }),
      c = [];
    for (const y of o.values()) {
      yield;
      const x = [...y.items.filter((T) => T.cast), ...y.items.filter((T) => !T.cast)],
        C = x.filter((T) => T.cast).length,
        D = [],
        b = yield* ba(x, D, ga),
        A = b.attributes.position.count;
      (D.push(A), d(x, D, A, b), c.push({ grp: y, items: x, starts: D, geo: b, nCastItems: C, nCast: D[C] }));
    }
    const h = new Set([...u.keys(), ...c.filter((y) => y.grp.mat === a).map((y) => y.grp.ck)]),
      w = (y) =>
        y.side === a.side &&
        y.shadowSide === a.shadowSide &&
        !(y.alphaTest > 0) &&
        !y.displacementMap &&
        !(y.clippingPlanes && y.clippingPlanes.length) &&
        y.visible &&
        !y.wireframe,
      v = new Map();
    for (const y of c) {
      const { grp: x, items: C, starts: D, geo: b } = y;
      if (x.mat === a) continue;
      let A = y.nCast;
      if (A > 0 && w(x.mat) && C.every((G) => !G.cast || h.has(G.ck))) {
        for (let G = 0; G < y.nCastItems; G++) {
          let U = v.get(C[G].ck);
          (U || v.set(C[G].ck, (U = [])),
            U.push({ P: b.attributes.position.array, o: D[G], n: D[G + 1] - D[G] }));
        }
        A = 0;
      }
      x.mat === oe && b.deleteAttribute('uv');
      const T = new y0(b, x.mat);
      (n1(T, A, b.attributes.position.count),
        (T.receiveShadow = C[0].receive),
        (T.matrixAutoUpdate = !1),
        n.add(T));
    }
    const P = new Map(c.filter((y) => y.grp.mat === a).map((y) => [y.grp.ck, y]));
    for (const y of h) {
      yield;
      const x = P.get(y),
        C = u.get(y) || [],
        D = v.get(y) || [],
        b = x ? x.geo.attributes.position.count : 0;
      let A = 0,
        T = b;
      for (const o0 of D) A += o0.n;
      for (const o0 of C) T += o0.n;
      T += A;
      const G = x ? x.items.every((o0) => o0.receive) : !1,
        U = x ? x.items.some((o0) => o0.receive) : !1,
        X = !C.length && (G || !U);
      let H = x && x.geo;
      if (!X || A) {
        const o0 = new Float32Array(T * 3),
          l0 = new Float32Array(T * 3),
          u0 = new Float32Array(T * 3),
          c0 = X ? null : new Float32Array(T);
        let a0 = 0;
        for (const r0 of D) (o0.set(r0.P.subarray(r0.o * 3, (r0.o + r0.n) * 3), a0 * 3), (a0 += r0.n));
        (x &&
          (o0.set(x.geo.attributes.position.array, a0 * 3),
          l0.set(x.geo.attributes.normal.array, a0 * 3),
          u0.set(x.geo.attributes.color.array, a0 * 3),
          c0 &&
            x.items.forEach((r0, E0) => {
              r0.receive && c0.fill(1, a0 + x.starts[E0], a0 + x.starts[E0 + 1]);
            }),
          (a0 += b)),
          c0 && c0.fill(2, a0));
        const M0 = a0;
        for (const r0 of C) a0 = V1(o0, l0, a0, r0.P, r0.N, r0.o, r0.n, r0.w, r0.e);
        (this.view && ((a0 = Pa(o0, l0, M0, a0, this.view)), (T = a0)),
          x && x.geo.dispose(),
          (H = new Pe()),
          H.setAttribute('position', new it(o0.subarray(0, T * 3), 3)),
          H.setAttribute('normal', new it(l0.subarray(0, T * 3), 3)),
          H.setAttribute('color', new it(u0.subarray(0, T * 3), 3)),
          c0 && H.setAttribute('flag', new it(c0.subarray(0, T), 1)),
          yield* P2(H, !1));
      } else H.deleteAttribute('uv');
      const $ = new y0(H, X ? a : ae(a));
      (n1($, A + (x ? x.nCast : 0), T, A), ($.receiveShadow = U), ($.matrixAutoUpdate = !1), n.add($));
    }
  }
};
function g0(t, n) {
  const a = document.createElement('canvas');
  return ((a.width = t), (a.height = n), a);
}
function T0(t, n = !0) {
  const a = new u2(t);
  return ((a.colorSpace = h2), n && (a.wrapS = a.wrapT = la), (a.anisotropy = 4), a);
}
const Q2 = Object.freeze(
    Object.defineProperty(
      {
        __proto__: null,
        Batch: J2,
        OUTLINE_RGB: ka,
        OUTLINE_W: B1,
        UP: e1,
        basicVc: oe,
        boxGeo: U2,
        canvasTex: T0,
        castRange: n1,
        chunkKey: Ke,
        clamp: B2,
        coarseChunk: Je,
        cylY: Sa,
        fbm: Z1,
        hash2: Qt,
        hullMaterial: ae,
        makeCanvas: g0,
        mat4: z0,
        matBetween: H2,
        mergeGeos: o1,
        plainKind: j1,
        scaleUV: va,
        segDist: j2,
        simplifyGeo: a1,
        vnoise: Y1,
        withHull: za,
        writeHull: V1,
      },
      Symbol.toStringTag,
      { value: 'Module' },
    ),
  ),
  F0 = 2 * Math.PI,
  j = {
    pearl: '#fbf7ff',
    glint: '#fffdfb',
    blush: '#f0d5e5',
    petal: '#dc93b5',
    seam: '#bc9eaf',
    rim: '#a77991',
    plum: '#715371',
    gilt: '#edce9f',
  };
function r1(t) {
  return `rgb(${(232 + t * 21) | 0},${(224 + t * 29) | 0},${(237 + t * 18) | 0})`;
}
function q0(t, n, a, e, l, o, r) {
  ((t.fillStyle = r), t.beginPath(), t.ellipse(n, a, e, l, o, 0, F0), t.fill());
}
let we;
function* Ca() {
  if (we) return we;
  const t = 256,
    n = g0(t, t),
    a = n.getContext('2d'),
    e = a.createImageData(t, t),
    l = e.data;
  for (let o = 0; o < t; o++)
    for (let r = 0; r < t; r++) {
      !r && o % 8 === 0 && (yield);
      const s = (o * t + r) * 4,
        f = Z1(r * 0.072, o * 0.102, 46, 5) - 0.5;
      ((l[s] = f < 0 ? 112 : 255),
        (l[s + 1] = f < 0 ? 82 : 248),
        (l[s + 2] = f < 0 ? 124 : 252),
        (l[s + 3] = Math.abs(f) * 185));
    }
  return (a.putImageData(e, 0, 0), (we = n), we);
}
function Ce(t, n, a, e = 1) {
  const l = we || ze(Ca());
  (t.save(), (t.globalAlpha = e), t.drawImage(l, -n / 2, -n / 2, n, n), (t.globalAlpha = e * 0.65));
  for (let o = 0; o < 11e3; o++) {
    const r = (3e-4 + a() ** 3 * 0.0015) * n;
    q0(t, (a() - 0.5) * n, (a() - 0.5) * n, r, r * 0.46, a() * 2 - 0.5, o % 3 ? '#fffaf94a' : '#7e597a47');
  }
  t.restore();
}
function Ct(t, n, a, e) {
  ((t.strokeStyle = e), (t.lineWidth = a), t.beginPath(), t.arc(0, 0, n, 0, F0), t.stroke());
}
function Se(t, n, a, e) {
  (t.save(), t.translate(n, a), t.scale(e, e), q0(t, 0, 0, 1, 1, 0, j.blush));
  for (const [l, o, r] of [
    [1, 0.045, j.rim],
    [0.974, 0.025, j.gilt],
    [0.91, 0.105, '#b87e99'],
    [0.855, 0.014, j.glint],
    [0.55, 0.44, '#e7b3ce'],
  ])
    Ct(t, l, o, r);
  for (let l = 0; l < 32; l++) (t.rotate(F0 / 32), q0(t, 0, -0.914, 0.018, 0.031, 0, j.glint));
  for (let l = 0; l < 2; l++) {
    t.rotate(F0 / 16);
    for (let o = 0; o < 8; o++)
      (t.rotate(F0 / 8),
        t.beginPath(),
        t.moveTo(0, -0.82),
        t.bezierCurveTo(0.1, -0.68, 0.36, -0.51, 0, -0.06),
        t.bezierCurveTo(-0.36, -0.51, -0.1, -0.68, 0, -0.82),
        (t.fillStyle = l ? j.petal : j.pearl),
        t.fill(),
        (t.strokeStyle = l ? j.glint : j.rim),
        (t.lineWidth = 0.014),
        t.stroke(),
        t.beginPath(),
        t.moveTo(0, -0.76),
        t.quadraticCurveTo(0.245, -0.49, 0, -0.15),
        (t.fillStyle = l ? '#ffdbe9' : '#f3cfe5'),
        t.fill());
    t.scale(0.73, 0.73);
  }
  (q0(t, 0, 0, 0.26, 0.26, 0, j.plum),
    Ct(t, 0.23, 0.045, j.gilt),
    q0(t, 0, 0, 0.13, 0.13, 0, j.glint),
    t.restore());
}
function tn() {
  const t = g0(512, 256),
    n = t.getContext('2d'),
    a = n.createLinearGradient(0, 0, 0, 256);
  for (const [l, o] of [
    [0, '#6c3727'],
    [0.24, '#d49162'],
    [0.27, '#4f251e'],
    [0.6, '#9f3f24'],
    [0.73, '#ba6746'],
    [0.76, '#ecb685'],
    [1, '#5c3125'],
  ])
    a.addColorStop(l, o);
  ((n.fillStyle = a), n.fillRect(0, 0, 512, 256));
  for (const l of [62, 185])
    ((n.fillStyle = '#49383d'),
      n.fillRect(0, l, 512, 11),
      (n.fillStyle = '#d49458'),
      n.fillRect(0, l, 512, 7),
      (n.fillStyle = '#ffe3aa'),
      n.fillRect(0, l, 512, 3));
  for (const l of [-1, 1]) {
    (n.save(), n.translate(256, 128), n.scale(l, 1));
    for (let o = 0; o < 3; o++) {
      const r = 69 + 50 * o;
      (n.beginPath(),
        n.moveTo(r, -14),
        n.bezierCurveTo(r + 24, -27, r + 60, 43, r + 17, 31),
        n.bezierCurveTo(r - 6, 25, r + 13, -4, r + 23, 16),
        (n.strokeStyle = '#f4c987'),
        (n.lineWidth = 4),
        n.stroke(),
        q0(n, r + 23, -24, 13, 5, -0.62, '#efbe67'));
    }
    n.restore();
  }
  (Se(n, 256, 128, 74), n.translate(256, 128), Ce(n, 512, d0(257), 0.7));
  const e = T0(t);
  return ((e.repeat.x = 48), e);
}
function en(t, n) {
  const a = d0(6194);
  for (let e = 0; e < 8; e++) {
    if (e === 1 || e === 6) {
      Aa(t, n, e);
      continue;
    }
    const l = e === 3;
    (t.save(), t.rotate(((e + 0.5) * F0) / 8), t.translate(0, -54.5 * n), t.scale(n, n));
    const o = l ? 7 : 4.5;
    for (let r = 0; r < 180; r++) {
      const s = a() * F0,
        f = o * (0.75 + a() * 0.43),
        u = Math.cos(s) * f * 1.18,
        p = Math.sin(s) * f * 0.81;
      for (let d = 0; d < 8; d++) {
        const c = a() * 0.38;
        q0(
          t,
          u + a() - 0.5,
          p + a() - 0.5,
          c,
          c * 0.61,
          a() * F0,
          ['#58452a80', '#7f833595', '#969e4cab', '#b3a65099'][d % 4],
        );
      }
    }
    for (let r = -5; r <= 5; r++)
      for (let s = -5; s <= 5; s++) {
        const f = (s + (r % 2) * 0.5) * 1.4,
          u = r * 1.03;
        if (Math.hypot(f * 0.84, u * 1.12) > o - a() * 0.72) continue;
        const p = a();
        (t.save(),
          t.translate(f, u),
          t.rotate((a() - 0.5) * 0.048),
          (t.fillStyle = '#7456729c'),
          t.fillRect(-0.708, -0.513, 1.436, 1.065),
          t.beginPath());
        for (const [d, c] of [
          [-0.68, -0.38],
          [-0.56, -0.495],
          [0.54, -0.495],
          [0.68, -0.39],
          [0.68, 0.38],
          [0.54, 0.49],
          [-0.54, 0.49],
          [-0.68, 0.38],
        ])
          t.lineTo(d + (a() - 0.5) * 0.047, c + (a() - 0.5) * 0.04);
        (t.closePath(),
          (t.fillStyle = r1(p)),
          t.fill(),
          (t.strokeStyle = j.seam),
          (t.lineWidth = 0.028),
          t.stroke(),
          (t.fillStyle = j.glint),
          t.fillRect(-0.54, -0.46, 1.08, 0.035),
          a() < 0.45 &&
            (t.beginPath(),
            t.moveTo(-0.63, -0.4),
            t.lineTo(-0.36, -0.18),
            t.lineTo(-0.22, -0.19),
            t.lineTo(-0.04, 0.02),
            (t.strokeStyle = '#8762824a'),
            t.stroke()));
        for (let d = 0; d < 25; d++)
          q0(
            t,
            (a() - 0.5) * 1.31,
            a() - 0.5,
            0.01 + a() * 0.085,
            a() * 0.04,
            a(),
            d % 2 ? '#ad729553' : '#fffbff78',
          );
        t.restore();
      }
    if (l) {
      (t.save(),
        t.translate(0, -5.4),
        (t.fillStyle = j.rim),
        t.fillRect(-3, -1.84, 6, 3.68),
        (t.strokeStyle = '#edbe7c'),
        (t.lineWidth = 0.07),
        t.strokeRect(-2.9, -1.74, 5.8, 3.48));
      for (const r of [-1, 1]) Se(t, r * 2.52, 0, 0.32);
      t.restore();
    }
    t.restore();
  }
}
function Aa(t, n, a, e = 55) {
  const l = d0(540 + a);
  (t.save(), t.rotate(((a + 0.5) * F0) / 8), t.translate(0, -e * n), t.scale(n, n));
  for (let o = 0; o < 460; o++) {
    const r = l() * F0,
      s = 3.2 + l() * 3.3;
    q0(
      t,
      s * Math.cos(r),
      s * 0.81 * Math.sin(r),
      l() * 0.64,
      l() * 0.44,
      r,
      ['#66652d38', '#b59e5161', '#86923941', '#866f3745'][o % 4],
    );
  }
  for (const [o, r, s, f, u] of [
    [0, 0.1, 3.85, 2.78, 0.13],
    [-2.05, -3, 1.48, 0.79, -0.15],
    [2.55, 2.17, 1.07, 0.58, -0.4],
  ]) {
    let p = function (h) {
        const w =
          1 +
          0.13 * Math.sin(3 * h + a) +
          0.087 * Math.cos(5 * h) +
          0.064 * Math.sin(7 * h - 0.78 * a) +
          0.018 * Math.sin(h * 23);
        return [s * w * Math.cos(h), f * w * Math.sin(h)];
      },
      d = function (h, w) {
        t.beginPath();
        for (let v = 0; v < 100; v++) {
          const [P, y] = p((v * F0) / 100);
          t.lineTo(P * h, y * h);
        }
        (t.closePath(), (t.fillStyle = w), t.fill());
      };
    (t.save(),
      t.translate(o, r),
      t.rotate(u),
      d(1.26, '#95755373'),
      d(1.16, '#76472a91'),
      d(1.09, '#603d329b'),
      d(1.05, '#f4c892'),
      d(1.016, '#edebc2'));
    const c = t.createRadialGradient(-0.28 * s, 0, 0, 0, 0, s);
    (c.addColorStop(0, '#34666c'),
      c.addColorStop(0.47, '#3e9691'),
      c.addColorStop(0.79, '#8ac9aa'),
      c.addColorStop(1, '#c7e2ab'),
      d(1, c),
      t.save(),
      t.clip());
    for (let h = 0; h < 70; h++) {
      const w = (l() - 0.5) * 2,
        v = (l() - 0.5) * 1.8;
      q0(
        t,
        w * s,
        v * f,
        s * (0.012 + l() * 0.09),
        0.014 + l() * 0.025,
        -0.26,
        h % 3 ? '#efffeac2' : '#569074a4',
      );
    }
    for (let h = 0; h < 26; h++) {
      const w = h * 2.31,
        v = 0.86 * l() ** 0.3;
      q0(t, s * v * Math.cos(w), f * v * Math.sin(w), 0.118, 0.064, w, h % 2 ? '#fff5e3' : '#ffb0ac');
    }
    t.restore();
    for (let h = 0; h < (68 * s) / 3.6; h++) {
      const w = l() * F0,
        v = l() ** 2 * 0.21 + 0.05,
        [P, y] = p(w),
        x = 1.03 + l() * 0.14;
      (q0(t, P * x, y * x, v * 1.4, v, w, '#745b47'),
        q0(
          t,
          P * x - 0.01,
          y * x - 0.03,
          v * 1.35,
          v * 0.78,
          w,
          ['#a0966d', '#c4ac86', '#858342', '#9a805b'][h % 4],
        ));
    }
    t.restore();
  }
  t.restore();
}
const H0 = Math.PI * 2,
  U1 = (t) => t === 0 || t === 7;
function on(t) {
  return t <= $0 ? 8.1 : t < Nt - 4 ? 2 + (6.1 * (Nt - 4 - t)) / (Nt - 4 - $0) : (Nt - t) / 2;
}
function an(t, n, a) {
  const e = d0(721);
  (t.save(), t.scale(n, n));
  const l = t.createRadialGradient(0, 0, 56, 0, 0, 85);
  for (const [o, r] of [
    [0, '#ba982500'],
    [0.25, '#91ac79b0'],
    [0.54, '#638e5fcf'],
    [0.78, '#88a96bbd'],
    [1, '#d3b78800'],
  ])
    l.addColorStop(o, r);
  ((t.fillStyle = l), t.fillRect(-85, -85, 170, 170));
  for (const {
    p: [o, , r],
    s: [s],
  } of a) {
    const f = t.createRadialGradient(o, r, 0, o, r, s * 4.3);
    (f.addColorStop(0, '#563622ae'),
      f.addColorStop(0.62, '#5c5d33a3'),
      f.addColorStop(1, '#6b853300'),
      (t.fillStyle = f),
      t.fillRect(o - 8, r - 8, 16, 16));
    for (let u = 0; u < 130; u++) {
      const p = H0 * e(),
        d = e() * s * 4;
      ((t.fillStyle = ['#f5a9c7', '#fff6f4', '#f7d6e4', '#a39e4a', '#ced163'][u % 5]),
        t.beginPath(),
        t.ellipse(o + d * Math.sin(p), r + d * Math.cos(p), 0.04 + e() * 0.1, 0.046, e() * H0, 0, H0),
        t.fill());
    }
  }
  for (let o = 0; o < 8; o++) {
    (t.save(), t.rotate((o + 0.5) * le));
    for (const r of [-1, 1])
      for (let s = 0; s < 15; s++) {
        const f = 54 + s * 1.28,
          u = r * on(f),
          p = e() * 0.36 - 0.18;
        for (const [d, c] of [
          [0.13, j.seam],
          [0, j.pearl],
        ])
          ((t.fillStyle = c), t.beginPath(), t.ellipse(u, -f + d, 1 + e() * 0.13, 0.56, p, 0, H0), t.fill());
      }
    if (!U1(o)) {
      t.translate(0, -Nt);
      for (const [r, s, f] of [
        [2.9, 5.8, j.seam],
        [2.7, 5.4, j.pearl],
        [5, 0.18, j.rim],
        [4.7, 0.09, j.glint],
        [3.6, 0.07, j.gilt],
      ])
        Ct(t, r, s, f);
      for (let r = 0; r < 24; r++)
        (t.rotate(H0 / 24),
          (t.fillStyle = '#8c63807a'),
          t.fillRect(-0.035, 3.6, 0.07, 1.09),
          r % 3 === 0 && ((t.fillStyle = j.petal), t.fillRect(-0.2, 3.93, 0.4, 0.4)));
      Se(t, 0, 0, o === 3 || o === 4 ? 1.65 : 2.3);
    }
    (t.restore(), U1(o) && Aa(t, 1, o, Nt));
  }
  for (const [o, r] of [
    [3.8, j.rim],
    [3.55, j.gilt],
    [3.32, j.rim],
    [3, j.seam],
  ])
    Ct(t, $0, o, r);
  for (let o = 0; o < 2; o++) {
    const r = $0 + (o - 0.5) * 1.48;
    for (let s = 0; s < 224; s++) {
      const f = ((s + o * 0.5) * H0) / 224;
      (t.beginPath(),
        t.arc(0, 0, r, f + 4e-4, f + H0 / 224 - 4e-4),
        (t.lineWidth = 1.42),
        (t.strokeStyle = r1(e())),
        t.stroke());
    }
  }
  for (let o = 0; o < 8; o++) {
    const [r, s] = xa((o + 0.5) * le, $0);
    Se(t, r, s, 1.55);
  }
  t.restore();
}
function nn({ F: t, FA: n, C: a, frame: e, solid: l, glow: o, blobs: r, OLD: s, WOOD: f, sprig: u }) {
  const p = d0(18234),
    d = [],
    c = (y, x, C, D = 8) => new Y(y, x, C, D),
    h = (y, x, C) => new zt(y, x, C),
    w = c(0.36, 0.36, 0.64),
    v = c(0.14, 0.18, 1.34),
    P = h(0.72, 0.24, 0.72);
  for (let y = 0; y < 8; y++) {
    const x = (y + 0.5) * le;
    for (const b of [-1, 1]) {
      for (const [A, T] of [61.7, 70.7, 74, 79.8, 82.2].entries()) {
        const G = A === 1 || A === 3,
          U = G ? s : f,
          [, X] = U[Math.floor(p() * U.length)],
          H = x + b * ((A % 2 === 0 ? 0.213 : 0.145) + (p() - 0.5) * 0.055),
          [$, o0] = xa(H, T + p() - 0.5),
          l0 = G ? 0.92 + 0.29 * p() : 1 + 0.46 * p();
        d.push({ p: [$, 0, o0], r: [0, p() * H0, 0], s: [l0, l0 * (0.93 + 0.2 * p()), l0], v: X });
        const u0 = G ? 0.46 : 0.32;
        (l($, o0, u0), r.push([$, o0, u0 * 3, 1.3]));
      }
      for (const A of [$0 - 3.6, $0 + 3.6]) {
        const T = e(y * le, A, b * 4.25),
          G = T.elements,
          U = { parent: T, cast: !1, outline: !1 };
        (t(P, a.stone, [0, 0.12, 0], U),
          t(v, a.marble2, [0, 0.89, 0], U),
          t(P, a.tileDark, [0, 1.58, 0], U),
          t.lamp(w, [1.5, 0.77, 0.26], { pos: [0, 2, 0], parent: T }),
          t(c(0.54, 0.52, 0.09), a.gold, [0, 2.33, 0], U),
          t(c(0.08, 0.66, 0.39), a.tile, [0, 2.56, 0], U),
          t(u, a.gold, [0, 2.87, 0], { ...U, scale: [0.13, 0.24, 0.13] }),
          l(G[12], G[14], 0.38),
          o(G[12], G[14], 2.3, [0.66, 0.26, 0.09]));
      }
    }
    const C = e(x, Nt),
      D = { parent: C, cast: !1, outline: !1 };
    if (U1(y))
      for (let b = 0; b < 27; b++) {
        const A = (H0 * b) / 27,
          T = 3.31 * Math.cos(A),
          G = 2.25 * Math.sin(A),
          U = 0.18 + p() * 0.27;
        if (
          (t(new vt(U, 8, 0.18, H0 - 0.36).rotateX(-Math.PI / 2), b % 2 ? 6851894 : 9148221, [T, 0.022, G], {
            ...D,
            rot: [0, A, 0],
          }),
          y === 0 && b % 3 === 0)
        )
          for (let X = 0; X < 6; X++) {
            const H = (H0 * X) / 6;
            t(u, X % 2 ? 16747907 : 16772556, [T + 0.13 * Math.sin(H), 0.16, G + 0.13 * Math.cos(H)], {
              ...D,
              scale: [0.106, 0.14, 0.22],
              rot: [-0.45, H, 0, 'YXZ'],
            });
          }
        if (y === 7)
          for (let X = 0; X < 4; X++)
            t(u, X % 2 ? 10459450 : 5665066, [T * 1.46, 0.35, G * 1.65], {
              ...D,
              scale: [0.11, 0.51 + p() * 0.4, 0.048],
              rot: [0.43, A + X, 0, 'YXZ'],
            });
      }
    else if (y === 3 || y === 4) {
      const b = y === 3 ? 4.3 : 3.3;
      for (const A of [-1, 1]) {
        const T = A * 2.2;
        (n(c(0.18, 0.24, b), a.lacquer, [T, b / 2, -6.6], D),
          t(P, a.stone, [T, 0.12, -6.6], D),
          l(
            C.elements[12] + T * Math.cos(x) + 6.6 * Math.sin(x),
            C.elements[14] + T * Math.sin(x) - 6.6 * Math.cos(x),
            0.38,
          ));
      }
      if (
        (n(h(5.9, 0.38, 0.51), a.tileDark, [0, b, -6.6], D),
        n(h(6, 0.08, 0.53), a.gold, [0, b + 0.17, -6.6], D),
        y === 3)
      ) {
        n(c(0.69, 1.11, 1.83, 16), a.bronze, [0, b - 1.46, -6.6], D);
        for (const [A, T] of [
          [0.72, -0.51],
          [0.85, -1],
          [1.15, -2.32],
        ])
          n(c(A, A, 0.12, 16), a.gold, [0, b + T, -6.6], D);
        n(c(0.14, 0.14, 0.54), a.woodDark, [0, b - 0.29, -6.6], D);
      } else
        for (let A = -5; A <= 5; A++) {
          const T = 0.77 + p() * 1.24;
          (n(h(0.24, T, 0.07), A % 3 ? a.lacquer : a.cloth, [A * 0.35, b - 0.17 - T / 2, -6.6], D),
            n(h(0.25, 0.12, 0.08), a.gold, [A * 0.35, b - 0.19 - T, -6.6], D));
        }
    } else {
      for (let b = 0; b < 6; b++) {
        const A = (H0 * b) / 6 + Math.PI / 6,
          T = 4 * Math.cos(A),
          G = 4 * Math.sin(A);
        (n(c(0.15, 0.22, 3.8), a.lacquer, [T, 1.9, G], D),
          t(P, a.stone, [T, 0.12, G], D),
          t.lamp(w, [1.65, 0.61, 0.22], { pos: [T * 0.84, 3.14, G * 0.84], parent: C }),
          l(
            C.elements[12] + T * Math.cos(x) - G * Math.sin(x),
            C.elements[14] + T * Math.sin(x) + G * Math.cos(x),
            0.36,
          ));
      }
      for (const [b, A] of [
        [5.22, 3.8],
        [3.06, 5.04],
      ])
        (n(c(b, b, 0.16, 6), a.tileDark, [0, A, 0], D),
          n(c(b, b, 0.09, 6), a.gold, [0, A + 0.11, 0], D),
          n(c(0.4, b, 1.7, 6), a.tile, [0, A + 0.99, 0], D));
      n(u, a.gold, [0, 7.12, 0], { ...D, scale: [0.29, 0.65, 0.29] });
    }
  }
  return d;
}
function Ia() {
  const t = new Map();
  return function (a, e) {
    const l = (Math.abs(a) % 7) + e;
    if (!t.has(l)) {
      const o = Math.abs(a) % 7;
      t.set(l, N2(43 + 57 * o, 'shore', e, o % 3 ? 'moss' : 'bare'));
    }
    return t.get(l);
  };
}
function sn() {
  const t = ya();
  for (let n = 0; n < 5; n++) {
    const a = (E1 * n) / 5,
      e = $e(a, 0.234, 0.012),
      l = [0, 0.073, 0],
      o = $e(a - E1 / 10, 0.091, 0.024),
      r = $e(a + E1 / 10, 0.091, 0.024),
      s = $e(a + 0.08, 0.115, 0.053);
    (t.tri(l, o, s, 16768423, 14309181, 16750432),
      t.tri(l, s, r, 16768423, 16745048, 14309181),
      t.tri(s, o, e, 16759665, 14176322, 16751472),
      t.tri(s, e, r, 16759665, 16019526, 15423288));
  }
  return t.geometry();
}
function ln() {
  const t = ya(),
    n = [
      [-1.29, -0.15],
      [-1.1, 0.81],
      [-0.74, 1.31],
      [-0.44, 1.64],
      [0.24, 1.54],
      [0.86, 1.29],
      [1.09, 0.68],
      [1.19, -0.15],
    ],
    a = n.map(([r, s]) => [r * 0.76, s * 0.73, -0.26]),
    e = n.map(([r, s], f) => [r, s, 0.31 + Math.cos(f * 2) * 0.136]),
    l = n.map(([r, s], f) => [r * 1.43, s * 1.31 + 0.18, 0.12 + Math.sin(f) * 0.18]),
    o = l.map(([r, s]) => [r * 1.04, s * 0.9, -1.38]);
  for (let r = 1; r < n.length; r++) {
    const s = r - 1;
    (t.tri([0, 0.38, -0.46], a[r], a[s], 1117980, 2235179, 1775396),
      t.quad(a[s], a[r], e[r], e[s], 2563889, 5325654),
      t.quad(e[s], e[r], l[r], l[s], 7890807, r % 2 ? 11574929 : 9141877),
      t.quad(l[s], l[r], o[r], o[s], 9667443, r === 4 ? 8751701 : 6313321),
      t.tri([0, 0.32, -1.61], o[s], o[r], 4142923, 7036005, 8942202));
  }
  t.tri([0, 0.38, -0.46], a[0], a.at(-1), 1381152);
  for (let r = 2; r <= 5; ++r) {
    const [s, f, u] = l[r];
    for (let p = -2; p <= 2; p++) {
      const d = s + 0.099 * p,
        c = f - 0.12 * Math.abs(p);
      t.tri(
        [d - 0.09, c, u],
        [d + 0.06, c - 0.31 - 0.16 * Math.cos(r * 3 + p), 0.49],
        [d + 0.09, c + 0.031, u],
        10331986,
        4609587,
        7439679,
      );
    }
  }
  return t.geometry();
}
const n0 = Math.PI * 2,
  ye = 640,
  re = R0 + 4,
  Ta = R0 + 23;
function St(t) {
  return (
    R0 +
    1.58 +
    0.64 * Math.sin(11 * t + 0.6) +
    0.53 * Math.cos(21 * t) +
    0.38 * Math.sin(38 * t + 0.7) +
    0.24 * Math.cos(57 * t) +
    0.09 * Math.sin(103 * t)
  );
}
function Da(t = !1) {
  const n = [],
    a = [],
    e = [],
    l = t ? 5 : 4;
  for (let r = 0; r < ye; r++) {
    const s = (r * n0) / ye,
      f = St(s),
      u = Math.sin(s),
      p = -Math.cos(s),
      d = t
        ? [
            [f - 0.35, 0],
            [f + 1, 0],
            [f + 8, 0],
            [f + 24, 0],
            [650, 0],
          ]
        : [
            [X1 - 0.6, 0],
            [R0 - 0.42, 0],
            [f, -0.546],
            [f + 0.28, -0.72],
          ];
    for (let c = 0; c < l; c++) {
      const [h, w] = d[c],
        v = u * h,
        P = p * h;
      if (
        (n.push(v, w, P), t ? a.push(h - f, h) : a.push(0.5 + v / (2 * re), 0.5 - P / (2 * re)), c + 1 === l)
      )
        continue;
      const y = r * l + c,
        x = ((r + 1) % ye) * l + c;
      e.push(y, x, y + 1, y + 1, x, x + 1);
    }
  }
  const o = new Pe();
  return (
    o.setAttribute('position', new Qe(n, 3)),
    o.setAttribute('uv', new Qe(a, 2)),
    o.setIndex(e),
    t || o.computeVertexNormals(),
    o
  );
}
function rn(t, n) {
  const a = d0(1221);
  (t.save(), t.scale(n, n));
  function e(l, o) {
    t.beginPath();
    for (let r = 0; r < ye; r++) {
      const s = (r * n0) / ye,
        f = St(s) - l * (1 + 0.23 * Math.sin(s * 18) + 0.1 * Math.sin(s * 102));
      t.lineTo(Math.sin(s) * f, -Math.cos(s) * f);
    }
    (t.closePath(), t.arc(0, 0, re + 2, 0, n0), (t.fillStyle = o), t.fill('evenodd'));
  }
  for (let l = 0; l < 18; l++) e(0.38 + l * 0.105, l % 2 ? '#713a3909' : '#9f563509');
  e(0.32, '#ffdda831');
  for (let l = 0; l < 260; l++) {
    const o = a() * n0,
      r = St(o) - 0.3 - a() * 2.3;
    if (!(Math.abs(Math.sin(o * 4)) < 0.25)) {
      (t.save(), t.rotate(o), t.translate(0, -r));
      for (let s = 0; s < 13; s++) {
        const f = (a() - 0.5) * 4.3,
          u = a() - 0.5 + 0.1 * f * f,
          p = 0.014 + a() ** 3 * 0.19;
        ((t.fillStyle = ['#95603c63', '#ffedcba6', '#f0bb8277', '#84553444'][s % 4]),
          t.beginPath(),
          t.ellipse(f, u, p, p * 0.5, u * 0.7, 0, n0),
          t.fill());
      }
      t.restore();
    }
  }
  for (let l = 0; l < 212; l++) {
    const o = a() * n0,
      r = St(o) - 0.4 - a() * 3.9;
    if (!(Math.abs(Math.sin(o * 4)) < 0.23)) {
      (t.save(), t.rotate(o), t.translate(0, -r));
      for (let s = 0; s < 7; s++) {
        const f = (a() - 0.5) * 3.1,
          u = a() * 0.71,
          p = 0.037 + a() ** 2 * 0.144;
        ((t.fillStyle = ['#ffc697ac', '#6c373077', '#fff4cfbf', '#98534a9a'][s % 4]),
          t.beginPath(),
          t.ellipse(f, u, p, p * 0.72, a() * n0, 0, n0),
          t.fill());
      }
      for (let s = 0; s < 4; s++)
        ((t.strokeStyle = s % 2 ? '#fff1c451' : '#8d542a31'),
          (t.lineWidth = 0.04 + a() * 0.053),
          t.beginPath(),
          t.moveTo(-1 + a() * 0.5, s * 0.26),
          t.quadraticCurveTo(0.62, s * 0.21 + 0.09, 1 + a() * 0.91, s * 0.18 - 0.051),
          t.stroke());
      t.restore();
    }
  }
  for (let l = 0; l < 66; l++) {
    const o = a() * n0,
      r = St(o) - 0.9 - a() * 3.1;
    if (Math.abs(Math.sin(o * 4)) < 0.24) continue;
    (t.save(), t.rotate(o), t.translate(0, -r), t.rotate(a() * n0));
    const s = 0.25 + a() * 0.16;
    (t.scale(s, s),
      (t.fillStyle = '#60382d69'),
      t.beginPath(),
      t.ellipse(0, 0.05, 0.76, 0.58, 0, 0, n0),
      t.fill());
    for (let f = -2; f <= 2; f++) {
      const u = f * 0.39;
      ((t.fillStyle = f % 2 ? '#efa684' : '#ffdbb9'),
        t.beginPath(),
        t.ellipse(0.41 * Math.sin(u), 0.21 - 0.41 * Math.cos(u), 0.23, 0.68, u, 0, n0),
        t.fill());
    }
    t.restore();
  }
  for (let l = 0; l < 350; l++) {
    const o = a() * n0;
    if (Math.abs(Math.sin(o * 8)) < 0.43) continue;
    const r = X1 + a() ** 2 * 3.7;
    (t.save(), t.rotate(o), t.translate(0, -r));
    for (let s = 0; s < 18; s++) {
      const f = a() * 2 - 1,
        u = a() - 0.5;
      ((t.fillStyle = ['#61733279', '#b7ab3d93', '#73893a88', '#dfc27877'][s % 4]),
        t.beginPath(),
        t.ellipse(f, u, 0.14 + a() * 0.4, 0.07 + a() * 0.19, f * 0.6, 0, n0),
        t.fill());
    }
    t.restore();
  }
  t.restore();
}
function cn() {
  const n = d0(96233),
    a = new Uint8Array(256 * 256 * 4),
    e = (u) => {
      const p = Float32Array.from({ length: u * u }, n),
        d = (c, h) => p[(h % u) * u + (c % u)];
      return (c, h) => {
        const w = Math.floor(c * u),
          v = Math.floor(h * u);
        let P = c * u - w,
          y = h * u - v;
        return (
          (P = P * P * (3 - 2 * P)),
          (y = y * y * (3 - 2 * y)),
          (d(w, v) * (1 - P) + d(w + 1, v) * P) * (1 - y) + (d(w, v + 1) * (1 - P) + d(w + 1, v + 1) * P) * y
        );
      };
    },
    l = e(7),
    o = e(17),
    r = e(39),
    s = e(83);
  for (let u = 0; u < 256; u++)
    for (let p = 0; p < 256; p++) {
      const d = p / 256,
        c = u / 256,
        h = 4 * (u * 256 + p),
        w = l(d, c),
        v = o(d, c),
        P = r(d, c),
        y = s(d, c);
      ((a[h] = 255 * (w * 0.52 + v * 0.3 + P * 0.12 + y * 0.06)),
        (a[h + 1] = 255 * (v * 0.59 + P * 0.31 + y * 0.1)),
        (a[h + 2] = 255 * (P * 0.51 + y * 0.49)),
        (a[h + 3] = 255));
    }
  const f = new b2(a, 256, 256);
  return (
    (f.wrapS = f.wrapT = la),
    (f.magFilter = x2),
    (f.minFilter = w2),
    (f.generateMipmaps = !0),
    (f.needsUpdate = !0),
    f
  );
}
const fn = `
#include <common>
#include <fog_pars_vertex>
varying vec3 vSea;
void main(){
  vSea = vec3(position.xz,uv.x);
  vec4 mvPosition = modelViewMatrix * vec4(position,1.);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`,
  dn = `
#include <common>
#include <fog_pars_fragment>
uniform sampler2D waves;
uniform sampler2D shallows;
uniform float uTime;
varying vec3 vSea;
void main(){
  float t=uTime;
  vec2 p=vSea.xy;
  // Align the small highlights across the screen. Broad waves run towards
  // the beach independently of which of the eight piers is in view.
  vec2 lens=vec2(p.x-p.y,p.x+p.y)*.7071;
  vec3 wash=texture2D(waves,p*.043+vec2(.012,.008)*t).rgb;
  vec3 wind=texture2D(waves,lens*vec2(.028,.16)+vec2(.011,-.036)*t+wash.rg*.052).rgb;
  vec2 bend=(wind.gr-.5)*vec2(.27,.32)+(wash.rg-.5)*.35;
  vec3 bed=texture2D(shallows,.5+vec2(1.,-1.)*(p+bend)/(2.*${Ta}.0)).rgb;
  float chop = (wash.g-.5)*.74+(wash.b-.5)*.28+(wind.g-.5)*.16;
  float d=vSea.z, phase=t*1.17+3.8*wash.r;
  float tide=d+chop+.18*sin(phase);
  float depth=d + (wash.r-.5)*2.8 + .42*wind.g;
  #ifdef MOON_GARDEN
  // A cold swell covers the warm sand. The stone shelves sit in pale
  // jade, picking up a narrow pink reflection beyond the shelter of trees.
  vec3 water=mix(vec3(.182,.149,.129),vec3(.052,.196,.169),smoothstep(-.27,1.6,depth));
  water=mix(water,vec3(.008,.078,.096),smoothstep(.51,6.1,depth));
  water=mix(water,vec3(.005,.025,.044),smoothstep(4.,18.,depth));
  vec3 ripple=texture2D(waves,lens*vec2(.071,.38)+vec2(-.029,.061)*t+wind.rg*.061).rgb;
  float sky=smoothstep(.42,.78,wind.r*.39+wash.r*.46+ripple.g*.15);
  vec3 silk=mix(vec3(.11,.21,.26),vec3(.55,.31,.27),smoothstep(3.,39.,depth));
  water+=silk*sky*(.16+smoothstep(.29,.78,ripple.r)*.56);
  #else
  vec3 sand=vec3(.62,.58,.32), shallow=vec3(.115,.58,.49);
  vec3 water=mix(sand,shallow,smoothstep(-.3,1.65,depth));
  water=mix(water,vec3(.016,.32,.355),smoothstep(.74,6.8,depth));
  water=mix(water,vec3(.023,.113,.205),smoothstep(5.,17.,depth));
  water=mix(water,vec3(.36,.24,.255),smoothstep(18.,78.,depth));
  // Warm sky reflections between the ripples, interrupted by the trees.
  float sky=smoothstep(.43,.81,wind.r*.52+wash.r*.48);
  water=mix(water,vec3(.87,.43,.31),sky*(.14+.5*smoothstep(3.,20.,depth)));
  #endif
  water*=1.+(wind.g-.5)*.4+(wash.g-.5)*.23;
  water*=1.-bed.r*.72;
  float lace=1.-smoothstep(.0,.068,abs(wash.g+.22*wind.g-.59));
  water+=vec3(.09,.145,.11)*lace*smoothstep(.25,.66,wash.r)*(1.-smoothstep(1.,7.,depth));
  // A broken wash right at the sand and the small crest that follows it.
  float lip=1.-smoothstep(.045,.245,abs(tide-.27));
  float foam=lip*(.58+wind.b*.47)+(1.-smoothstep(.08,.67,tide))*.39;
  float trail=abs(tide-1.37-.41*sin(phase+.5));
  foam+=(1.-smoothstep(.025,.15,trail))*smoothstep(.41,.63,wind.g+.27*wash.b)*.73;
  foam+=bed.g*(.3+wind.b)+.6*smoothstep(.62,.79,wash.b*.7+wind.b*.3)*(1.-smoothstep(.8,2.35,d));
  #ifdef MOON_GARDEN
  foam*=smoothstep(.18,.91,ripple.b*.66+wash.b*.49);
  water=mix(water,vec3(.58,.70,.66),clamp(foam,0.,1.));
  float fleck=smoothstep(.66,.83,wind.b*.47+ripple.g*.61)*(.23+sky);
  water+=vec3(.82,.85,.77)*fleck;
  water+=vec3(1.54,.55,.111)*bed.b*(.092+2.2*smoothstep(.42,.8,wind.g*.65+ripple.g*.43));
  #else
  water=mix(water,vec3(1.,.95,.81),clamp(foam,0.,1.));
  float fleck=smoothstep(.65,.79,wind.g*.77+wind.b*.23)*(.3+sky);
  water+=vec3(.92,.68,.45)*fleck;
  water+=vec3(1.2,.57,.16)*bed.b*(.14+1.65*smoothstep(.38,.73,wind.g));
  #endif
  gl_FragColor=vec4(water,1.);
  #include <fog_fragment>
}`;
function un(t, n, a) {
  const e = d0(39722),
    l = 1280,
    o = l / (2 * Ta),
    r = g0(l, l),
    s = r.getContext('2d');
  ((s.fillStyle = '#000'),
    s.fillRect(0, 0, l, l),
    s.translate(l / 2, l / 2),
    s.scale(o, o),
    (s.globalCompositeOperation = 'lighter'));
  function f(x, C, D, b, A, T) {
    (s.save(), s.translate(x, C), s.rotate(A), s.scale(D, b));
    const G = s.createRadialGradient(0, 0, 0, 0, 0, 1);
    (G.addColorStop(0, T),
      G.addColorStop(0.46, T + 'ad'),
      G.addColorStop(1, T + '00'),
      (s.fillStyle = G),
      s.fillRect(-1, -1, 2, 2),
      s.restore());
  }
  const u = n0 / 8;
  for (let x = 0; x < 8; x++) {
    (s.save(),
      s.rotate(x * u),
      f(0.18, -R0 - 5.7, 3.25, 8.5, 0, '#ba0000'),
      (s.fillStyle = '#630000'),
      s.fillRect(-1.65, -R0 - 11.2, 3.45, 11));
    for (const C of [-1, 1]) {
      (f(C * 1.7, -R0 - 10.5, 0.63, 1.8, 0, '#0000e2'),
        f(C * 3.5, -R0 - 6.5, 0.8, 2.1, 0, '#0000ec'),
        f(C * 3.5, -R0 - 6.5, 1.65, 3.6, 0, '#00006b'));
      for (let D = 0; D < 8; D++) {
        const b = C * (4.3 + Math.sin(D * 4 + x) * 1.5),
          A = -R0 - 4.5 - D * 0.61;
        f(b + 0.08, A + 0.06, 0.67, 0.56, 0, '#950000');
      }
    }
    s.restore();
  }
  for (let x = 0; x < 92; x++) {
    const C = n0 * e(),
      D = St(C) + e() * 11;
    for (let b = 0; b < 11; b++) {
      const A = C + e() * 0.044,
        T = 0.09 + e() ** 2 * 0.86,
        G = D + (e() - 0.5) * 2.6;
      f(Math.sin(A) * G, -Math.cos(A) * G, T * 1.56, T, A, '#650000');
    }
  }
  const p = Ia(),
    d = new ca(1, 0);
  function c(x, C, D, b, A, T = !1) {
    const G = e() * n0,
      U = -0.57 + b * 0.13,
      X = D > 0.76 ? 'mid' : 'low';
    (t(p(A, X), void 0, [x, U, C], {
      scale: [D, b * 1.19, D * 0.8],
      rot: [0.07, G, 0.11],
      outline: !1,
      cast: !1,
      min: T ? void 0 : D < 0.3 ? 'high' : 'mid',
      lo: p(A, 'low'),
    }),
      f(x + 0.12, C + 0.05, 1.94 * D, 1.88 * D, -G, '#d80000'),
      D > 0.35 &&
        (s.beginPath(),
        s.ellipse(x, C, D * 1.06 + 0.06, D * 0.86 + 0.08, -G, 0, n0),
        (s.strokeStyle = '#00ad00'),
        (s.lineWidth = 0.13),
        s.stroke()));
  }
  function h(x, C, D, b) {
    const A = 5 + Math.floor(e() * 4);
    for (let T = 0; T < A; T++) {
      const G = (n0 * T) / A,
        U = 0.25 + e() * 0.94,
        X = b * (0.38 + e() * 0.4);
      t(
        d,
        [5662006, 9610300, 11844691, 7702584][T % 4],
        [x + X * Math.sin(G) * 0.66, C + X * Math.cos(U) * 0.68, D + X * Math.cos(G) * 0.66],
        { scale: [X * 0.18, X, X * 0.083], rot: [U, G, 0, 'YXZ'], outline: !1, cast: !1, min: 'mid' },
      );
    }
  }
  for (const [x, [C, D, b]] of a.entries()) {
    (c(C, D, b * 1.53, 0.65 + b * 0.12, x, !0), f(C + 0.7, D - 0.58, b * 4, b * 3.3, 0.5, '#970000'));
    for (let A = 0; A < 5; A++) {
      const T = (A * n0) / 5 + 0.31 * x,
        G = b * (0.98 + e() * 0.67),
        U = (0.24 + e() * 0.53) * b;
      c(C + Math.cos(T) * G, D + Math.sin(T) * G, U, U * (0.49 + e() * 0.42), A + x);
    }
    (h(C - 0.81 * b, -0.06, D + 0.15, 0.96), h(C + 0.15, 0.01, D - 0.76 * b, 0.93));
  }
  for (const x of n) {
    const [C, D, b] = x.p;
    if ((D < -0.31 && c(C, b, 0.88, 0.45, 14, !0), x.v >= 8))
      for (let A = 0; A < 5; A++) {
        const T = (A * n0) / 5 + C,
          G = C + Math.sin(T) * 0.78,
          U = b + Math.cos(T) * 0.78;
        t(p(A, 'low'), void 0, [G, 0.012, U], {
          scale: [0.58, 0.24, 0.47],
          rot: [0.15, T, 0.03],
          outline: !1,
          cast: !1,
          min: 'mid',
        });
      }
  }
  for (let x = 0; x < 92; x++) {
    const C = (n0 * (x + e())) / 92;
    if (Math.abs(Math.sin(4 * C)) < 0.34) continue;
    const D = St(C),
      b = e() ** 2 * 0.89 + 0.22,
      A = D + e() * 0.6,
      T = Math.sin(C) * A,
      G = -Math.cos(C) * A;
    c(T, G, b, b * 0.73, x, !0);
    for (let U = 0; U < 4; U++) {
      const X = C + (e() - 0.5) * 0.092,
        H = D + e() * 1.4,
        $ = (0.2 + e() * 0.47) * b;
      c(Math.sin(X) * H, -Math.cos(X) * H, $, $ * 0.66, U + x);
    }
    b > 0.6 && h(T, -0.38 + b * 0.56, G, 0.62 + e() * 0.49);
  }
  for (let x = 0; x < 97; x++) {
    const C = (n0 * (x + e())) / 97;
    if (Math.abs(Math.sin(4 * C)) < 0.28) continue;
    const D = x % 3 === 1;
    if (!D && Math.abs(Math.sin(8 * C)) < 0.42) continue;
    const b = D ? R0 - 0.7 - e() * 0.85 : X1 + 0.3 + e() * 2,
      A = Math.sin(C) * b,
      T = -Math.cos(C) * b;
    for (let G = 0; G < 3; G++) {
      const U = (G - 1) * 0.53;
      h(A + Math.cos(C) * U, -0.03, T + Math.sin(C) * U, 0.33 + e() * (D ? 0.39 : 0.57));
    }
    if (x % 4 === 0)
      for (let G = 0; G < 3; G++)
        t(p(x, 'low'), void 0, [A + e() - 0.5, 0.06, T + e() - 0.5], {
          scale: [0.21 + e() * 0.2, 0.13 + e() * 0.16, 0.28],
          rot: [0, e() * n0, 0.1],
          outline: !1,
          cast: !1,
          min: 'mid',
        });
  }
  const w = new vt(1, 5).rotateX(-Math.PI / 2);
  for (let x = 0; x < 59; x++) {
    const C = e() * n0,
      D = St(C) + 0.45 + e() * 4.25;
    for (let b = 0; b < 11; b++) {
      const A = C + e() * 0.062,
        T = D + (e() - 0.5) * 1.2 + Math.sin(A * 120) * 0.41,
        G = 0.043 + e() * 0.079;
      t(w, [16751519, 16775147, 16768472][b % 3], [T * Math.sin(A), -0.532 + 4e-4 * b, -T * Math.cos(A)], {
        scale: [G * 1.31, 1, G * 0.74],
        rot: [0, n0 * e(), 0],
        cast: !1,
        outline: !1,
        min: 'high',
      });
    }
  }
  const v = T0(r, !1);
  ((v.colorSpace = m2), (v.anisotropy = 1));
  const P = fa.clone(da.fog);
  ((P.uTime = { value: 0 }), (P.shallows = { value: v }), (P.waves = { value: cn() }));
  const y = new y0(Da(!0), new ua({ uniforms: P, vertexShader: fn, fragmentShader: dn, fog: !0 }));
  return (
    (y.name = 'sea'),
    (y.position.y = -0.55),
    (y.renderOrder = 0.6),
    (y.matrixAutoUpdate = !1),
    y.updateMatrix(),
    y
  );
}
function hn() {
  const l = g0(384, 1152),
    o = l.getContext('2d'),
    r = d0(7319);
  ((o.fillStyle = '#4d2724'), o.fillRect(0, 0, 384, 1152));
  for (let f = 0; f < 16; f++) {
    const u = f * 72,
      p = ['#ab5e3e', '#aa603b', '#a65b3b', '#b96e43', '#ba764b'][Math.floor(r() * 5)];
    (o.save(), o.translate(0, u));
    const d = o.createLinearGradient(0, 0, 0, 72);
    (d.addColorStop(0, '#efb26a'),
      d.addColorStop(0.09, p),
      d.addColorStop(0.86, p),
      d.addColorStop(1, '#874531'),
      (o.fillStyle = d),
      o.fillRect(0, 0, 384, 68));
    const c = 50 + r() * 270,
      h = 72 * (0.25 + r() * 0.5);
    for (let w = 0; w < 28; w++) {
      const v = r() * 500 - 277,
        P = 60 + r() * 338,
        y = 4 + r() * 59;
      ((o.strokeStyle = w % 3 === 0 ? '#ffd68f49' : '#5b322656'),
        (o.lineWidth = r() * 2.4 + 0.45),
        o.beginPath());
      for (let x = v; x < v + P; x += 6) {
        const C = (y - h) * 0.83 * Math.exp(-((x - c) ** 2) / 2150 - (y - h) ** 2 / 230);
        o.lineTo(x, y + C + 1.35 * Math.sin(w + x * 0.032));
      }
      o.stroke();
    }
    f % 3 &&
      ((o.strokeStyle = '#71342699'),
      (o.lineWidth = 2),
      o.beginPath(),
      o.ellipse(c, h, 17, 5, 0, 0, n0),
      o.stroke(),
      (o.fillStyle = '#6d3b2d'),
      o.beginPath(),
      o.ellipse(c, h, 8, 2.8, 0, 0, n0),
      o.fill());
    for (const w of [25, 359])
      ((o.fillStyle = '#53271f'),
        o.beginPath(),
        o.arc(w, 35, 5, 0, n0),
        o.fill(),
        (o.fillStyle = '#d79550'),
        o.beginPath(),
        o.arc(w, 34, 3, 0, n0),
        o.fill());
    o.restore();
  }
  const s = o.createLinearGradient(0, 0, 384, 0);
  (s.addColorStop(0, '#4d1816be'),
    s.addColorStop(0.18, '#66191600'),
    s.addColorStop(0.77, '#66191600'),
    s.addColorStop(1, '#561c1cbe'),
    (o.fillStyle = s),
    o.fillRect(0, 0, 384, 1152));
  for (let f = 0; f < 160; f++) {
    const u = r() ** 2 * 94;
    ((o.fillStyle = f % 3 ? '#ffded2' : '#fff6e6'),
      o.beginPath(),
      o.ellipse(f % 2 ? u : 384 - u, r() * 1152, 6 + r() * 4, 4, r() * n0, 0, n0),
      o.fill());
  }
  return T0(l, !1);
}
function pn(t, n, a) {
  const e = R0 - 0.45,
    l = R0 + 11,
    o = { parent: n, cast: !1, outline: !1 },
    r = { ...o, min: 'mid' },
    s = { ...o, min: 'high' },
    f = new Y(0.152, 0.19, 1.93, 8),
    u = new gt(3.52, l - e).rotateX(-Math.PI / 2);
  (t(new zt(3.52, 0.24, l - e), 6500136, [0, 0.085, -184.55 / 2], o),
    t.B.add(u, a, { ...o, pos: [0, 0.213, -184.55 / 2], chunk: 'piers' }));
  for (const p of [-1, 1]) {
    const d = p * 1.71,
      c = e + 0.4,
      h = (l - 0.3 - c) / 3;
    t(new zt(0.14, 0.18, l - e), 7353129, [d, 0.222, -184.55 / 2], o);
    for (let w = 0; w < 4; w++) {
      const v = c + w * h;
      t(f, 6435114, [d, 0.023, -v], o);
      for (const P of [0.3, 0.74, 0.81])
        t(new Y(0.182, 0.188, 0.065, 8), P < 0.5 ? 12087366 : 15053671, [d, P, -v], r);
      if ((t(new Y(0.196, 0.21, 0.1, 8), 14063684, [d, 1, -v], o), w > 0))
        for (let P = 0; P < 4; P++) {
          const y = (x) => [d, 0.785 - 0.32 * Math.sin(x * Math.PI), -(v - x * h)];
          t.stick(y(P / 4), y((P + 1) / 4), 0.037, 13341533, { ...r, seg: 4 });
        }
      if (w === 0 || w === 3) {
        (t(new Y(0.29, 0.21, 0.16, 6), 5843240, [d, 1.1, -v], o),
          t.lamp(new Y(0.23, 0.24, 0.49, 6), [1.45, 0.61, 0.17], { parent: n, pos: [d, 1.42, -v] }));
        for (let P = 0; P < 6; P++) {
          const y = (P * n0) / 6;
          t(
            new zt(0.038, 0.52, 0.038),
            6697767,
            [d + 0.232 * Math.sin(y), 1.42, -v + 0.232 * Math.cos(y)],
            s,
          );
        }
        (t(new Y(0.14, 0.4, 0.17, 6), 7614764, [d, 1.755, -v], o),
          t(new Y(0.41, 0.4, 0.044, 6), 16434796, [d, 1.67, -v], r),
          t(new w0(0.089, 6, 4), 15775305, [d, 1.92, -v], r));
      }
    }
  }
}
const Q = Math.PI * 2,
  kt = le,
  ne = A2,
  { RT: mn, RP0: et, RP1: j0, RG0: C0, RG1: i0, RSH: Kt, LW: P0, PW: Fe } = wa,
  s1 = [
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 0],
    [0, 1, 1],
    [1, 0, 1],
    [0, 0, 0],
    [1, 1, 0],
    [1, 1, 1],
  ];
function* _a(t, n, a, e) {
  const l = g0(t, t),
    o = l.getContext('2d'),
    r = o.createImageData(t, t),
    s = r.data;
  for (let f = 0; f < t; f++)
    for (let u = 0; u < t; u++) {
      !u && f % 8 === 0 && (yield);
      const p = Z1((u / t) * n, (f / t) * n, a, 4),
        [d, c, h, w] = e(p, u / t, f / t),
        v = (f * t + u) * 4;
      ((s[v] = d), (s[v + 1] = c), (s[v + 2] = h), (s[v + 3] = w));
    }
  return (o.putImageData(r, 0, 0), l);
}
const Ga = (t, n) => (a, e) => [t + Math.sin(a) * e * n, t - Math.cos(a) * e * n];
function nt(t, n, a, e, l, o, r) {
  ((t.fillStyle = r), t.beginPath(), t.ellipse(n, a, e, l, o, 0, Q), t.fill());
}
function Ea(t, n, a, e, l, o, r, s, f) {
  (nt(t, n + e * 0.08, a + l * 0.12, e * 1.06, l * 1.08, o, 'rgba(40,50,30,0.28)'),
    nt(t, n, a, e, l, o, s),
    nt(t, n - e * 0.07, a - l * 0.08, e * 0.88, l * 0.84, o, r),
    f() < 0.6 && nt(t, n - e * 0.25, a - l * 0.3, e * 0.3, l * 0.2, o, 'rgba(255,255,255,0.28)'));
}
function at(t, n, a, e, l, o = 1) {
  const r = ['#ffe0ec', '#f4a3c3', '#fff6fb', '#fffcfa', '#d97599'];
  for (let s = 0; s < o; s++)
    (t.save(),
      t.translate(n + (l() - 0.5) * e * 6, a + (l() - 0.5) * e * 6),
      t.rotate(l() * Q),
      (t.fillStyle = r[Math.floor(l() * r.length)]),
      t.beginPath(),
      t.moveTo(-e, 0),
      t.bezierCurveTo(-e * 0.3, -e * 0.88, e * 1.25, -e * 0.96, e * 0.76, 0),
      t.bezierCurveTo(e * 1.25, e * 0.88, -e * 0.25, e * 0.78, -e, 0),
      t.fill(),
      t.restore());
}
function* bn(t, n, a = [], e = {}) {
  const l = g0(t, t),
    o = l.getContext('2d'),
    r = t / 2 / re,
    s = t / 2,
    f = Ga(s, r);
  ((o.fillStyle = '#eed6d6'),
    o.fillRect(0, 0, t, t),
    (o.globalAlpha = 0.55),
    o.drawImage(
      yield* _a(256, 18, 11, (p) =>
        p > 0.5 ? [255, 249, 252, (p - 0.5) * 360] : [144, 105, 128, (0.5 - p) * 300],
      ),
      0,
      0,
      t,
      t,
    ),
    (o.globalAlpha = 1),
    o.save(),
    o.translate(s, s),
    yield);
  for (let p = 0; p < 700; p++) {
    const d = n() * Q,
      c = (i0 + 2 + n() * (Kt - i0 - 2)) * r;
    ((o.fillStyle = ['#fff7ea', '#e9c9b0', '#c9b6a0', '#f6d2d8'][Math.floor(n() * 4)]),
      o.beginPath(),
      o.arc(Math.sin(d) * c, -Math.cos(d) * c, (0.035 + n() * 0.074) * r, 0, Q),
      o.fill());
  }
  (o.restore(), o.save(), o.translate(s, s));
  const u = o.createRadialGradient(0, 0, (i0 - 0.5) * r, 0, 0, (i0 + 3.4) * r);
  (u.addColorStop(0, 'rgba(96,128,87,1)'),
    u.addColorStop(0.45, 'rgba(144,162,106,0.85)'),
    u.addColorStop(1, 'rgba(214,187,185,0)'),
    (o.fillStyle = u),
    o.beginPath(),
    o.arc(0, 0, (i0 + 3.4) * r, 0, Q),
    o.fill());
  for (let p = 0; p < 1850; p++) {
    const d = n() * Q,
      c = (i0 + n() * n() * 3.2) * r;
    at(o, Math.sin(d) * c, -Math.cos(d) * c, 0.1 * r, n);
  }
  (o.restore(), o.save(), o.translate(s, s), an(o, r, e.orchard || []), o.restore());
  for (let p = 0; p < 8; p++) {
    yield;
    const d = p * kt;
    (o.save(), o.translate(s, s), o.rotate(d));
    const c = P0 + 0.45,
      h = P0 + 0.15,
      w = P0 + 0.3;
    ((o.fillStyle = 'rgba(152,116,138,0.85)'),
      o.fillRect(-c * r, -(Kt + 1) * r, 2 * c * r, (Kt + 1 - i0 + 1) * r));
    for (let v = i0 - 0.6; v < Kt + 0.5; v += 1.25) {
      let P = -h;
      for (; P < h;) {
        const y = Math.min(h - P, 0.9 + n() * 1.1),
          x = n();
        ((o.fillStyle = r1(x)),
          o.fillRect((P + 0.025) * r, -(v + 1.22) * r, (y - 0.05) * r, 1.19 * r),
          (o.fillStyle = 'rgba(255,255,255,0.18)'),
          o.fillRect((P + 0.07) * r, -(v + 1.18) * r, (y - 0.14) * r, 0.18 * r),
          (P += y));
      }
    }
    ((o.strokeStyle = 'rgba(155,117,142,0.6)'), (o.lineWidth = 0.18 * r));
    for (const v of [-1, 1])
      (o.beginPath(), o.moveTo(v * w * r, -(i0 - 0.6) * r), o.lineTo(v * w * r, -(Kt + 0.4) * r), o.stroke());
    o.restore();
  }
  for (let p = 0; p < 8; p++) {
    const d = p * kt + ne;
    for (let c = i0 + 0.4; c < 53.5; c += 1.6) {
      const [h, w] = f(d + (n() - 0.5) * 0.01, c),
        v = (n() - 0.5) * 0.5 * r;
      Ea(
        o,
        h + v * Math.cos(d),
        w + v * Math.sin(d),
        (0.62 + n() * 0.2) * r,
        (0.46 + n() * 0.14) * r,
        d + n(),
        j.pearl,
        j.seam,
        n,
      );
    }
  }
  if ((o.save(), o.translate(s, s), rn(o, r), en(o, r), Ce(o, t, n, 1), o.restore(), yield, e.camp)) {
    const [p, d] = e.camp,
      c = s + p * r,
      h = s + d * r,
      w = o.createRadialGradient(c, h, 0, c, h, 6 * r);
    (w.addColorStop(0, 'rgba(225,182,200,0.55)'),
      w.addColorStop(1, 'rgba(225,182,200,0)'),
      (o.fillStyle = w),
      o.beginPath(),
      o.arc(c, h, 6 * r, 0, Q),
      o.fill());
  }
  for (const [p, d, c, h] of a) {
    const w = s + p * r,
      v = s + d * r,
      P = o.createRadialGradient(w, v, 0, w, v, c * r);
    (P.addColorStop(0, `rgba(81,58,82,${0.32 * h})`),
      P.addColorStop(1, 'rgba(81,58,82,0)'),
      (o.fillStyle = P),
      o.beginPath(),
      o.arc(w, v, c * r, 0, Q),
      o.fill());
  }
  yield;
  for (const [p, d, c] of e.blossom || []) {
    const h = -p / Math.hypot(p, d),
      w = -d / Math.hypot(p, d),
      v = s + (p + h * c * 0.5) * r,
      P = s + (d + w * c * 0.5) * r,
      y = o.createRadialGradient(v, P, 0, v, P, c * 1.5 * r);
    (y.addColorStop(0, 'rgba(252,185,213,0.32)'),
      y.addColorStop(1, 'rgba(252,185,213,0)'),
      (o.fillStyle = y),
      o.beginPath(),
      o.arc(v, P, c * 1.5 * r, 0, Q),
      o.fill());
    for (let x = 0; x < 34 * c; x++) {
      const C = n() * Q,
        D = Math.sqrt(n()) * c * 1.5;
      at(o, v + Math.cos(C) * D * r, P + Math.sin(C) * D * 0.8 * r, 0.1 * r, n);
    }
  }
  yield;
  for (let p = 0; p < 1800; p++) {
    const d = n() * Q,
      c = (i0 + 2 + n() * (Kt - i0 - 2)) * r;
    at(o, s + Math.sin(d) * c, s - Math.cos(d) * c, 0.09 * r, n);
  }
  return T0(l, !1);
}
function* xn(t, n, a, e = []) {
  const l = g0(t, t),
    o = l.getContext('2d'),
    r = t / 2 / i0,
    s = t / 2,
    f = Ga(s, r);
  ((o.fillStyle = '#638559'),
    o.fillRect(0, 0, t, t),
    (o.globalAlpha = 0.7),
    o.drawImage(
      yield* _a(256, 14, 23, (h) =>
        h > 0.5 ? [229, 219, 151, (h - 0.5) * 330] : [55, 79, 60, (0.5 - h) * 330],
      ),
      0,
      0,
      t,
      t,
    ),
    (o.globalAlpha = 1),
    yield);
  for (let h = 0; h < 9e3; h++) {
    const w = n() * Q,
      v = (C0 + n() * (i0 - C0)) * r,
      P = s + Math.sin(w) * v,
      y = s - Math.cos(w) * v;
    ((o.strokeStyle = n() < 0.5 ? 'rgba(223,223,146,0.5)' : 'rgba(74,85,55,0.45)'),
      (o.lineWidth = 1.2),
      o.beginPath(),
      o.moveTo(P, y),
      o.lineTo(P + (n() - 0.5) * 3, y - 3 - n() * 4),
      o.stroke());
  }
  (o.save(),
    o.translate(s, s),
    (o.fillStyle = 'rgba(243,186,203,0.13)'),
    o.beginPath(),
    o.arc(0, 0, (i0 - 0.4) * r, 0, Q),
    o.arc(0, 0, (C0 + 0.2) * r, 0, Q, !0),
    o.fill('evenodd'),
    o.restore(),
    yield);
  for (const [h, w, v] of e) {
    const P = s + h * r,
      y = s + w * r,
      x = o.createRadialGradient(P, y, 0, P, y, v * 1.3 * r);
    (x.addColorStop(0, 'rgba(249,180,208,0.23)'),
      x.addColorStop(0.7, 'rgba(249,180,208,0.09)'),
      x.addColorStop(1, 'rgba(249,180,208,0)'),
      (o.fillStyle = x),
      o.beginPath(),
      o.arc(P, y, v * 1.3 * r, 0, Q),
      o.fill());
  }
  const u = 0.57,
    p = -0.34;
  for (const [h, w, v] of e) {
    const P = s + (h + u * v * 1.2) * r,
      y = s + (w + p * v * 1.2) * r,
      x = o.createRadialGradient(P, y, 0, P, y, v * 1.35 * r);
    (x.addColorStop(0, 'rgba(61,27,32,0.52)'),
      x.addColorStop(1, 'rgba(76,47,22,0)'),
      (o.fillStyle = x),
      o.beginPath(),
      o.arc(P, y, v * 1.35 * r, 0, Q),
      o.fill());
  }
  yield;
  for (const [h, w, v] of e) {
    const P = s + h * r,
      y = s + w * r,
      x = v * r;
    nt(o, P, y, 0.24 * x, 0.15 * x, -0.5, '#34132a70');
    for (let C = 0; C < 9; C++) {
      const D = C * 2.4 + v,
        b = x * (0.2 + (0.58 * ((C * 17) % 7)) / 7),
        A = P + x * 0.46 + Math.cos(D) * b,
        T = y - x * 0.24 + Math.sin(D) * b;
      nt(o, A, T, x * 0.35, x * 0.21, D, '#3e213328');
      for (let G = 0; G < 8; G++) {
        const U = D + G * 2.4;
        nt(o, A + Math.cos(U) * 0.31 * x, T + Math.sin(U) * 0.18 * x, x * 0.13, x * 0.081, U, '#3c172b28');
      }
    }
  }
  yield;
  for (const [h, w, v] of e)
    for (let P = 0; P < 10 * v; P++) {
      const y = n() * Q,
        x = Math.sqrt(n()) * v * 1.6;
      at(o, s + (h + Math.cos(y) * x) * r, s + (w + Math.sin(y) * x) * r, 0.11 * r, n);
    }
  for (let h = 0; h < 1850; h++) {
    const w = n() * Q,
      v = (C0 + n() * (i0 - C0)) * r;
    at(o, s + Math.sin(w) * v, s - Math.cos(w) * v, 0.1 * r, n);
  }
  (o.save(), o.translate(s, s), Ce(o, t, n, 0.9), o.restore(), yield);
  for (let h = 0; h < 8; h++) {
    const w = h * kt + ne;
    for (const v of [26, 33, 41]) {
      const [P, y] = f(w, v),
        x = o.createRadialGradient(P, y, 0, P, y, 4 * r);
      (x.addColorStop(0, '#f9d8e5b8'),
        x.addColorStop(0.5, '#edbbd263'),
        x.addColorStop(1, '#edbbd200'),
        (o.fillStyle = x),
        o.fillRect(P - 4 * r, y - 4 * r, 8 * r, 8 * r));
    }
  }
  const d = o.createRadialGradient(s, s, (i0 - 2.5) * r, s, s, i0 * r);
  (d.addColorStop(0, '#60805700'), d.addColorStop(1, '#608057e5'), (o.fillStyle = d), o.fillRect(0, 0, t, t));
  for (let h = 0; h < 8; h++) {
    (o.save(), o.translate(s, s), o.rotate(h * kt));
    const w = (i0 - C0 + 1) * r;
    ((o.fillStyle = j.plum),
      o.fillRect(-P0 * r, -(i0 + 0.5) * r, 2 * P0 * r, w),
      (o.fillStyle = 'rgba(0,0,0,0.18)'));
    for (let v = C0; v < i0; v += 2) o.fillRect(-P0 * r, -v * r, 2 * P0 * r, 0.06 * r);
    for (const v of [-1, 1])
      ((o.fillStyle = j.pearl),
        o.fillRect((v < 0 ? -P0 - 0.05 : P0 - 0.4) * r, -(i0 + 0.5) * r, 0.45 * r, w),
        (o.fillStyle = a[h]),
        (o.globalAlpha = 0.85),
        o.fillRect((v < 0 ? -P0 + 0.08 : P0 - 0.3) * r, -(i0 + 0.5) * r, 0.18 * r, w),
        (o.globalAlpha = 1));
    o.restore();
  }
  yield;
  for (let h = 0; h < 8; h++) {
    const w = h * kt + ne;
    (o.save(), o.translate(s, s), o.rotate(w));
    const v = o.createLinearGradient(-Fe * r, 0, Fe * r, 0);
    (v.addColorStop(0, 'rgba(219,162,184,0)'),
      v.addColorStop(0.5, 'rgba(246,212,225,0.55)'),
      v.addColorStop(1, 'rgba(219,162,184,0)'),
      (o.fillStyle = v),
      o.fillRect(-Fe * r, -(i0 + 0.3) * r, 2 * Fe * r, (i0 - C0 + 0.6) * r),
      o.restore());
    for (let P = C0 + 0.9; P < i0 - 0.3; P += 1.55) {
      const y = ((((P * 7) | 0) % 3) - 1) * 0.35,
        [x, C] = f(w, P),
        D = Math.cos(w) * y * r,
        b = Math.sin(w) * y * r;
      (Ea(
        o,
        x + D,
        C + b,
        (0.75 + n() * 0.2) * r,
        (0.55 + n() * 0.12) * r,
        w + (n() - 0.5) * 0.8,
        j.pearl,
        j.rim,
        n,
      ),
        n() < 0.7 &&
          at(
            o,
            x + D + (n() - 0.5) * 0.9 * r,
            C + b + (n() - 0.5) * 0.7 * r,
            0.1 * r,
            n,
            4 + Math.floor(n() * 8),
          ));
    }
  }
  for (let h = 0; h < 8; h++)
    for (const w of [-1, 1]) {
      const v = h * kt,
        P = Math.cos(v),
        y = Math.sin(v);
      for (let x = C0 + 0.4; x < i0 - 0.2; x += 0.7) {
        if (n() < 0.35) continue;
        const C = w * (P0 + 0.05 + n() * 0.45),
          D = 6 + Math.floor(n() * 16),
          b = s + (Math.sin(v) * x + P * C) * r,
          A = s + (-Math.cos(v) * x + y * C) * r;
        for (let T = 0; T < D; T++) {
          const G = (n() - 0.5) * 0.9,
            U = (n() - 0.5) * 0.45 * (1 + n());
          at(o, b + (Math.sin(v) * G + P * U) * r, A + (-Math.cos(v) * G + y * U) * r, 0.1 * r, n, 1);
        }
      }
    }
  (o.save(), o.translate(s, s));
  const c = o.createRadialGradient(0, 0, (C0 - 0.4) * r, 0, 0, (C0 + 7) * r);
  (c.addColorStop(0, 'rgba(249,185,212,0.36)'),
    c.addColorStop(0.4, 'rgba(249,185,212,0.16)'),
    c.addColorStop(1, 'rgba(249,185,212,0)'),
    (o.fillStyle = c),
    o.beginPath(),
    o.arc(0, 0, (C0 + 7) * r, 0, Q),
    o.arc(0, 0, (C0 - 0.4) * r, 0, Q, !0),
    o.fill('evenodd'));
  for (let h = 0; h < 4400; h++) {
    const w = n() * Q,
      v = C0 - 0.3 + n() ** 2 * 7.5,
      P = w / ne,
      y = Math.abs(v * Math.sin((P - Math.round(P)) * ne));
    (Math.round(P) % 2 === 0 && y < P0 - 0.1 && n() < 0.85) ||
      at(o, Math.sin(w) * v * r, -Math.cos(w) * v * r, 0.105 * r, n);
  }
  return (o.restore(), T0(l, !1));
}
function wn(t, n) {
  const a = g0(t, t),
    e = a.getContext('2d'),
    l = t / 2 / j0,
    o = t / 2;
  ((e.fillStyle = j.seam), e.fillRect(0, 0, t, t), e.translate(o, o));
  const r = [et, 16.2, 18, 19.9, 21.2, j0];
  for (let s = 0; s < r.length - 1; s++) {
    const f = r[s],
      u = r[s + 1],
      p = Math.round((Q * (f + u)) / 2 / 2.1);
    for (let d = 0; d < p; d++) {
      const c = (d / p) * Q + s * 0.13,
        h = ((d + 1) / p) * Q + s * 0.13,
        w = n();
      ((e.fillStyle = r1(w)),
        e.beginPath(),
        e.arc(0, 0, u * l, c, h),
        e.arc(0, 0, f * l, h, c, !0),
        e.closePath(),
        e.fill(),
        (e.strokeStyle = j.seam),
        (e.lineWidth = 0.067 * l),
        e.stroke(),
        (e.strokeStyle = '#99668545'),
        (e.lineWidth = 0.04 * l),
        e.beginPath(),
        e.arc(0, 0, (u - 0.065) * l, c + 0.005, h - 0.005),
        e.stroke(),
        (e.strokeStyle = j.glint),
        (e.lineWidth = 0.026 * l),
        e.beginPath(),
        e.arc(0, 0, (f + 0.07) * l, c + 0.006, h - 0.006),
        e.stroke());
    }
  }
  Ce(e, t, n, 0.92);
  for (let s = 0; s < 4e3; s++) {
    const f = n() * Q,
      u = (et + n() * (j0 - et)) * l;
    ((e.fillStyle = n() < 0.5 ? 'rgba(255,255,255,0.4)' : 'rgba(148,106,135,0.25)'),
      e.fillRect(Math.sin(f) * u, -Math.cos(f) * u, 1.5, 1.5));
  }
  for (let s = 0; s < 8; s++) {
    (e.save(),
      e.rotate(s * kt),
      (e.fillStyle = j.plum),
      e.fillRect(-P0 * l, -(j0 + 1) * l, 2 * P0 * l, (j0 - et + 2) * l),
      (e.fillStyle = j.gilt));
    for (const f of [-1, 1]) e.fillRect((f * P0 - 0.09) * l, -(j0 + 1) * l, 0.18 * l, (j0 - et + 2) * l);
    (e.rotate(ne), Se(e, 0, -18.5 * l, 1.98 * l));
    for (const f of [-1, 1])
      (e.save(),
        e.translate(f * 3.17 * l, -18.5 * l),
        e.rotate(Math.PI / 4),
        (e.fillStyle = j.rim),
        e.fillRect(-0.32 * l, -0.32 * l, 0.64 * l, 0.64 * l),
        (e.strokeStyle = j.gilt),
        (e.lineWidth = 0.045 * l),
        e.strokeRect(-0.25 * l, -0.25 * l, 0.5 * l, 0.5 * l),
        (e.fillStyle = j.glint),
        e.fillRect(-0.1 * l, -0.1 * l, 0.2 * l, 0.2 * l),
        e.restore());
    e.restore();
  }
  for (const [s, f, u] of [
    [et + 0.25, 0.5, j.rim],
    [et + 0.25, 0.16, j.gilt],
    [j0 - 0.3, 0.55, j.rim],
    [j0 - 0.3, 0.16, j.gilt],
  ])
    ((e.strokeStyle = u), (e.lineWidth = f * l), e.beginPath(), e.arc(0, 0, s * l, 0, Q), e.stroke());
  for (const s of [et + 0.25, j0 - 0.3]) {
    Ct(e, s * l, 0.04 * l, j.glint);
    for (let f = 0; f < 128; f++)
      (e.rotate(Q / 128),
        (e.fillStyle = j.plum),
        e.fillRect(-0.16 * l, (-s - 0.13) * l, 0.32 * l, 0.26 * l),
        (e.fillStyle = j.glint),
        e.fillRect(-0.08 * l, (-s - 0.07) * l, 0.16 * l, 0.14 * l));
  }
  for (let s = 0; s < 260; s++) {
    if (n() < 0.3) continue;
    const f = n() * Q,
      u = j0 - 0.15 - n() * n() * 1.6,
      p = 8 + Math.floor(n() * 22),
      d = Math.sin(f) * u * l,
      c = -Math.cos(f) * u * l;
    for (let h = 0; h < p; h++) {
      const w = (n() - 0.5) * 1.2,
        v = -n() * n() * 0.8;
      at(
        e,
        d + (Math.cos(f) * w + Math.sin(f) * v) * l * 0.6,
        c + (Math.sin(f) * w - Math.cos(f) * v) * l * 0.6,
        0.1 * l,
        n,
        1,
      );
    }
  }
  for (let s = 0; s < 900; s++) {
    const f = n() * Q,
      u = et + 0.6 + Math.sqrt(n()) * (j0 - et - 0.6);
    at(e, Math.sin(f) * u * l, -Math.cos(f) * u * l, 0.09 * l, n);
  }
  return T0(a, !1);
}
function Mn(t, n) {
  const a = mn - 0.6,
    e = g0(t, t),
    l = e.getContext('2d'),
    o = t / 2 / a,
    r = t / 2;
  ((l.fillStyle = j.pearl), l.fillRect(0, 0, t, t), l.translate(r, r));
  for (let f = 0; f < 1400; f++) {
    const u = n() * Q,
      p = Math.sqrt(n()) * a * o;
    ((l.fillStyle = n() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(153,115,138,0.18)'),
      l.fillRect(Math.sin(u) * p, -Math.cos(u) * p, 2, 2));
  }
  for (const f of [6.45, 6.75, 12.6])
    ((l.strokeStyle = 'rgba(164,131,149,0.6)'),
      (l.lineWidth = 0.1 * o),
      l.beginPath(),
      l.arc(0, 0, f * o, 0, Q),
      l.stroke());
  for (let f = 0; f < 4; f++) {
    (l.save(), l.rotate(Math.PI / 4 + (f * Math.PI) / 2));
    const u = -Math.PI / 2 - 0.52,
      p = -Math.PI / 2 + 0.52;
    (l.beginPath(),
      l.arc(0, 0, 12.2 * o, u, p),
      l.arc(0, 0, 6.9 * o, p, u, !0),
      l.closePath(),
      (l.fillStyle = '#608453'),
      l.fill(),
      (l.strokeStyle = j.blush),
      (l.lineWidth = 0.35 * o),
      l.stroke());
    for (let d = 0; d < 900; d++) {
      const c = u + 0.04 + n() * (p - u - 0.08),
        h = (7.2 + n() * 4.7) * o;
      ((l.fillStyle = ['rgba(98,104,35,0.5)', 'rgba(227,210,90,0.5)'][d % 2]),
        l.fillRect(Math.cos(c) * h, Math.sin(c) * h, 2, 3));
    }
    for (let d = 0; d < 340; d++) {
      const c = u + 0.06 + n() * (p - u - 0.12),
        h = (7.4 + n() * 4.4) * o;
      ((l.fillStyle = ['#ff897f', '#ffe0bf', '#f75c54', '#fff2a8', '#ffffff', '#fa384e'][
        Math.floor(n() * 6)
      ]),
        l.beginPath(),
        l.arc(Math.cos(c) * h, Math.sin(c) * h, (0.04 + n() * 0.08) * o, 0, Q),
        l.fill());
    }
    l.restore();
  }
  Ce(l, t, n, 0.95);
  for (const f of [6.6, 12.75]) {
    (Ct(l, f * o, 0.37 * o, j.rim), Ct(l, f * o, 0.11 * o, j.gilt));
    for (let u = 0; u < 64; u++) (l.rotate(Q / 64), nt(l, 0, -f * o, 0.08 * o, 0.13 * o, 0, j.glint));
  }
  for (let f = 0; f < 8; f++)
    (l.save(),
      l.rotate(f * kt),
      s1[f].forEach((u, p) => {
        const d = -(4.75 + p * 0.58) * o,
          c = 2.3 * o,
          h = 0.34 * o;
        ((l.fillStyle = j.plum),
          u
            ? l.fillRect(-c / 2, d - h / 2, c, h)
            : (l.fillRect(-c / 2, d - h / 2, c * 0.42, h), l.fillRect(c * 0.08, d - h / 2, c * 0.42, h)));
      }),
      l.restore());
  const s = 4.25 * o;
  return (
    (l.fillStyle = j.gilt),
    l.beginPath(),
    l.arc(0, 0, s + 0.22 * o, 0, Q),
    l.fill(),
    (l.fillStyle = j.glint),
    l.beginPath(),
    l.arc(0, 0, s, 0, Q),
    l.fill(),
    (l.fillStyle = '#523957'),
    l.beginPath(),
    l.arc(0, 0, s, -Math.PI / 2, Math.PI / 2),
    l.arc(0, s / 2, s / 2, Math.PI / 2, -Math.PI / 2, !0),
    l.arc(0, -s / 2, s / 2, Math.PI / 2, -Math.PI / 2),
    l.fill(),
    l.beginPath(),
    l.arc(0, -s / 2, s / 7, 0, Q),
    (l.fillStyle = j.glint),
    l.fill(),
    l.beginPath(),
    l.arc(0, s / 2, s / 7, 0, Q),
    (l.fillStyle = '#523957'),
    l.fill(),
    T0(e, !1)
  );
}
function yn(t) {
  const a = g0(2304, 256),
    e = a.getContext('2d');
  for (let o = 0; o < 9; o++) {
    (e.save(), e.translate(o * 256, 0));
    const r = e.createLinearGradient(0, 0, 256, 256);
    (r.addColorStop(0, j.glint),
      r.addColorStop(0.45, j.pearl),
      r.addColorStop(1, '#deb1c7'),
      (e.fillStyle = r),
      e.fillRect(0, 0, 256, 256),
      e.save(),
      e.translate(128, 128));
    for (const s of [48, 77, 81, 103]) Ct(e, s, 2, '#ad738a70');
    for (let s = 0; s < 32; s++)
      (e.rotate(Q / 32), (e.fillStyle = '#99537668'), e.fillRect(-1, -101, 2, s % 4 ? 9 : 17));
    e.restore();
    for (const [s, f, u] of [
      [4, 8, j.plum],
      [12, 11, j.rim],
      [8, 2, j.gilt],
      [15, 2, j.gilt],
      [18, 2, j.seam],
      [22, 1, j.rim],
    ])
      ((e.strokeStyle = u), (e.lineWidth = f), e.strokeRect(s, s, 256 - 2 * s, 256 - 2 * s));
    for (let s = 0; s < 4; s++) {
      (e.save(),
        e.translate(128, 128),
        e.rotate((s * Q) / 4),
        e.translate(-128, -128),
        (e.strokeStyle = j.rim),
        (e.lineWidth = 3),
        e.beginPath(),
        e.moveTo(15, 56),
        e.lineTo(36, 56),
        e.lineTo(36, 36),
        e.lineTo(56, 36),
        e.lineTo(56, 15),
        e.stroke(),
        (e.fillStyle = j.plum),
        e.fillRect(26, 26, 6, 6),
        e.translate(48, 48));
      for (let f = 0; f < 5; f++) (e.rotate(Q / 5), nt(e, 0, -6, 3.4, 5.8, 0, j.petal));
      (nt(e, 0, 0, 3, 3, 0, j.gilt), e.restore());
    }
    o < 8 &&
      s1[o].forEach((s, f) => {
        const u = 161 - f * 44,
          p = (d, c) => {
            ((e.fillStyle = j.glint),
              e.fillRect(d - 4, u - 3, c + 8, 30),
              (e.fillStyle = '#cb996b'),
              e.fillRect(d - 3, u - 4, c + 6, 29),
              (e.fillStyle = '#60405e'),
              e.fillRect(d, u, c, 22),
              (e.fillStyle = '#a56488'),
              e.fillRect(d, u, c, 16),
              (e.fillStyle = '#e399b4'),
              e.fillRect(d, u, c, 4));
          };
        s ? p(55, 146) : (p(55, 60), p(141, 60));
      });
    for (let s = 0; s < 900; s++)
      ((e.fillStyle = s % 2 ? '#81547030' : '#fffafe4d'),
        e.fillRect(t() * 256, t() * 256, 1 + t() * 5, 1 + t()));
    e.restore();
  }
  const l = T0(a, !1);
  return ((l.anisotropy = 8), l);
}
function gn() {
  const n = g0(1024, 128),
    a = n.getContext('2d');
  Ze.forEach((l, o) => {
    const r = Ve[l],
      s = o * 128 + 128 / 2,
      f = 128 / 2,
      u = 128 * 0.44;
    (a.beginPath(),
      a.arc(s, f, u, 0, Q),
      (a.fillStyle = L2[r]),
      a.fill(),
      (a.lineWidth = 128 * 0.06),
      (a.strokeStyle = '#f7e7b0'),
      a.stroke(),
      a.beginPath(),
      a.arc(s, f, u - 128 * 0.06, 0, Q),
      (a.lineWidth = 128 * 0.03),
      (a.strokeStyle = Ma[r]),
      a.stroke(),
      a.save(),
      a.translate(s, f),
      W2(a, l, u * 0.6, '#fffaf0'),
      a.restore());
  });
  const e = T0(n, !1);
  return ((e.anisotropy = 4), e);
}
function vn() {
  const a = g0(64, 128),
    e = a.getContext('2d'),
    l = e.createImageData(64, 128),
    o = l.data;
  for (let s = 0; s < 128; s++)
    for (let f = 0; f < 64; f++) {
      const u = (f + 0.5) / 64,
        p = (s + 0.5) / 128,
        d = Math.abs(u - 0.5) * 2,
        c = (0.25 + 0.75 * Math.pow(d, 6)) * Math.min(1, p * 8, (1 - p) * 5),
        h = (s * 64 + f) * 4;
      ((o[h] = o[h + 1] = o[h + 2] = 255), (o[h + 3] = Math.round(255 * Math.min(1, c))));
    }
  return (e.putImageData(l, 0, 0), T0(a, !1));
}
function Sn() {
  const t = g0(128, 128),
    n = t.getContext('2d'),
    a = n.createRadialGradient(64, 64, 0, 64, 64, 64);
  return (
    a.addColorStop(0, 'rgba(255,255,255,1)'),
    a.addColorStop(0.35, 'rgba(255,255,255,0.45)'),
    a.addColorStop(1, 'rgba(255,255,255,0)'),
    (n.fillStyle = a),
    n.fillRect(0, 0, 128, 128),
    T0(t, !1)
  );
}
function kn() {
  const t = g0(128, 128),
    n = t.getContext('2d'),
    a = n.createRadialGradient(64, 64, 30, 64, 64, 64);
  return (
    a.addColorStop(0, 'rgba(255,255,255,0)'),
    a.addColorStop(0.45, 'rgba(255,255,255,0.9)'),
    a.addColorStop(0.6, 'rgba(255,255,255,0.5)'),
    a.addColorStop(1, 'rgba(255,255,255,0)'),
    (n.fillStyle = a),
    n.fillRect(0, 0, 128, 128),
    T0(t, !1)
  );
}
function Pn() {
  const t = g0(32, 32),
    n = t.getContext('2d');
  return (
    (n.fillStyle = '#fff'),
    n.beginPath(),
    n.moveTo(16, 2),
    n.bezierCurveTo(30, 10, 26, 28, 16, 30),
    n.bezierCurveTo(6, 28, 2, 10, 16, 2),
    n.fill(),
    (n.fillStyle = 'rgba(0,0,0,0)'),
    T0(t, !1)
  );
}
const ge = Math.PI * 2,
  Oa = [
    ['#9e2747', '#d64e6c', '#ff99a3', '#ffd0bd'],
    ['#b03c55', '#ed8491', '#ffc4be', '#fff1d9'],
    ['#bc4c60', '#f2a2a4', '#ffe0d6', '#fffaee'],
    ['#c25d69', '#f4b5b3', '#fff0e5', '#fffdf5'],
    ['#cc6970', '#fac8be', '#fff7ee', '#fffdf9'],
  ];
function Rt(t, n, a, e, l, o, r) {
  ((t.fillStyle = r), t.beginPath(), t.ellipse(n, a, e, l, o, 0, ge), t.fill());
}
function Qo(t, n) {
  const a = g0(128, 128),
    e = a.getContext('2d'),
    l = d0(31811 + t * 103 + n * 17),
    [o, r, s, f] = Oa[t];
  e.translate(64, 64);
  for (let p = 0; p < 5; p++) {
    (e.save(), e.rotate((p * ge) / 5 + l() * 0.09), e.scale(0.87 + l() * 0.19, 0.87 + l() * 0.17));
    const d = l() * 18 - 8,
      c = e.createLinearGradient(0, 0, 0, -57);
    (c.addColorStop(0, o),
      c.addColorStop(0.27, r),
      c.addColorStop(0.61, s),
      c.addColorStop(1, p % 2 ? s : f),
      (e.fillStyle = c),
      (e.strokeStyle = '#9f4b5152'),
      (e.lineWidth = 2),
      e.beginPath(),
      e.moveTo(0, 1),
      e.bezierCurveTo(-11, -11, -26, -24, -21, -41),
      e.bezierCurveTo(-19, -52, -5, -54, d, -58),
      e.bezierCurveTo(19, -55, 28, -42, 22, -27),
      e.quadraticCurveTo(18, -16, 0, 1),
      e.closePath(),
      e.stroke(),
      e.fill(),
      (e.fillStyle = '#fff5dc82'),
      e.beginPath(),
      e.moveTo(-21, -34),
      e.quadraticCurveTo(-21, -51, d, -56),
      e.quadraticCurveTo(-12, -49, -21, -34),
      e.fill(),
      (e.lineWidth = 1.6),
      (e.strokeStyle = '#b646533d'));
    for (const h of [-1, 0, 1])
      (e.beginPath(),
        e.moveTo(h * 3, -10),
        e.quadraticCurveTo(h * 7, -19, h * 13, -32 - l() * 6),
        e.stroke());
    e.restore();
  }
  if (n === 1)
    for (let p = 0; p < 5; p++) {
      (e.save(), e.rotate(((p + 0.46) * ge) / 5));
      const d = 26 + l() * 12,
        c = e.createLinearGradient(0, 0, 0, -d);
      (c.addColorStop(0, o),
        c.addColorStop(0.61, r),
        c.addColorStop(0.97, f),
        (e.fillStyle = c),
        e.beginPath(),
        e.moveTo(0, 0),
        e.bezierCurveTo(-12, -8, -21, -d + 5, -3, -d),
        e.bezierCurveTo(12, -d + 4, 17, -d + 10, 0, 0),
        e.fill(),
        e.restore());
    }
  Rt(e, 0, 0, 15, 15, 0, '#ae354e');
  const u = 17;
  for (let p = 0; p < u; p++) {
    const d = ((p + l() * 0.45) * ge) / u,
      c = 10 + l() * 14,
      h = c * Math.cos(d),
      w = c * Math.sin(d);
    ((e.strokeStyle = '#ffb481'),
      (e.lineWidth = 1.17),
      e.beginPath(),
      e.moveTo(h * 0.14, w * 0.14),
      e.quadraticCurveTo(h * 0.41 - w * 0.06, w * 0.39 + h * 0.14, h, w),
      e.stroke(),
      Rt(e, h, w, 1.7 + l() * 1.25, 1.64, d + 1.55, p % 3 ? '#ffdc69' : '#fff5af'));
  }
  return (Rt(e, 0, 0, 6.5, 5.5, 0, '#d7453d'), Rt(e, -1, -1.5, 3.2, 3.2, 0, '#ffdc77'), a);
}
const La = [
  [
    [
      [256, 339],
      [213, 257],
      [210, 171],
      [135, 75],
    ],
    [
      [216, 264],
      [134, 248],
      [61, 171],
    ],
    [
      [210, 193],
      [264, 143],
      [271, 46],
    ],
    [
      [256, 339],
      [309, 270],
      [335, 172],
      [443, 100],
    ],
    [
      [307, 271],
      [384, 273],
      [467, 208],
    ],
    [
      [256, 339],
      [200, 381],
      [92, 362],
    ],
  ],
  [
    [
      [256, 339],
      [300, 232],
      [276, 140],
      [327, 44],
    ],
    [
      [283, 272],
      [207, 233],
      [146, 100],
      [60, 84],
    ],
    [
      [285, 160],
      [236, 138],
      [210, 52],
    ],
    [
      [212, 234],
      [132, 276],
      [39, 228],
    ],
    [
      [256, 339],
      [382, 314],
      [442, 249],
      [454, 153],
    ],
    [
      [256, 339],
      [300, 406],
      [406, 429],
    ],
  ],
  [
    [
      [256, 339],
      [202, 247],
      [97, 215],
      [45, 127],
    ],
    [
      [151, 231],
      [71, 307],
      [40, 306],
    ],
    [
      [201, 247],
      [196, 173],
      [122, 94],
    ],
    [
      [256, 339],
      [244, 237],
      [327, 144],
      [346, 42],
    ],
    [
      [267, 212],
      [368, 230],
      [469, 157],
    ],
    [
      [256, 339],
      [333, 367],
      [425, 314],
    ],
  ],
  [
    [
      [256, 339],
      [232, 248],
      [271, 135],
      [230, 42],
    ],
    [
      [262, 163],
      [349, 150],
      [401, 67],
    ],
    [
      [232, 248],
      [166, 227],
      [85, 148],
    ],
    [
      [256, 339],
      [352, 303],
      [438, 216],
    ],
  ],
];
function zn(t, n, a) {
  const e = d0(43109 + 15 * n),
    l = [],
    o = (f, u, p, d, c, h) => {
      ((t.strokeStyle = h),
        (t.lineWidth = c),
        (t.lineCap = 'round'),
        t.beginPath(),
        t.moveTo(f, u),
        t.lineTo(p, d),
        t.stroke());
    };
  function r(f, u, p, d) {
    (t.save(),
      t.translate(f, u),
      t.rotate(p),
      (t.fillStyle = e() < 0.5 ? '#697735' : '#8b9437'),
      t.beginPath(),
      t.moveTo(0, 0),
      t.quadraticCurveTo(d * 0.38, -d * 0.32, d, -d * 0.13),
      t.quadraticCurveTo(d * 0.41, d * 0.19, 0, 0),
      t.fill(),
      (t.fillStyle = '#adc34e'),
      t.beginPath(),
      t.moveTo(0, 0),
      t.quadraticCurveTo(d * 0.38, -d * 0.32, d, -d * 0.13),
      t.quadraticCurveTo(d * 0.45, -d * 0.11, 0, 0),
      t.fill(),
      t.restore());
  }
  function s(f, u, p, d) {
    (t.save(), t.translate(f, u), t.rotate(p), t.scale(d * 0.92, d * 0.9));
    const c = t.createLinearGradient(0, 0, 1.7, -0.2);
    (c.addColorStop(0, '#782439'),
      c.addColorStop(0.48, '#c03b51'),
      c.addColorStop(0.85, '#ee6d78'),
      c.addColorStop(1, '#ffbab0'),
      Rt(t, 0.78, 0, 1, 0.68, 0, c),
      (t.fillStyle = '#ffcdc2'),
      t.beginPath(),
      t.moveTo(0.71, -0.4),
      t.quadraticCurveTo(0.86, -0.55, 1.64, -0.18),
      t.quadraticCurveTo(1, -0.36, 0.71, -0.4),
      t.fill(),
      Rt(t, 0.11, 0.22, 0.54, 0.21, 0.5, '#794338'),
      Rt(t, 0.23, -0.32, 0.61, 0.18, -0.38, '#77232f'),
      t.restore());
  }
  for (const [f, u] of La[n].entries()) {
    const p = u.length - 1;
    for (let d = 0; d < p; d++) {
      const [c, h] = u[d],
        [w, v] = u[d + 1],
        P = Math.atan2(v - h, w - c),
        y = (1 - d / p) * (p === 3 ? 12 : 8) + 2;
      (o(c, h, w, v, y, '#51222a'), o(c, h - y * 0.21, w, v - y * 0.21, y * 0.35, '#994837'));
      const x = (f + d) % 2 ? 1 : -1,
        C = 0.28 + e() * 0.17,
        D = c + (w - c) * C,
        b = h + (v - h) * C,
        A = P + x * (0.67 + e() * 0.76),
        T = D + Math.cos(A) * 53,
        G = b + Math.sin(A) * 53;
      (o(D, b, T, G, 4.5, '#6f2534'),
        e() < 0.72 && r(T, G, A - 0.25, 35 + e() * 23),
        s(T, G, A + 0.53, 9 + e() * 7),
        d === p - 1 &&
          (s(w, v, P, 9 + e() * 5),
          s(w, v, P + 0.85, 8 + e() * 4),
          e() < 0.65 && r(w, v, P - 0.72, 39 + e() * 15)));
      for (let U = 0; U < 2; U++) {
        const X = U === 0 ? 0.22 + e() * 0.2 : 0.7 + e() * 0.13,
          H = (34 + e() * 15) * (U === 0 ? 1.06 : 0.87) * (n === 3 ? 0.91 : 1),
          $ = P + (U === 0 ? -x : x) * 1.36,
          o0 = Math.cos($),
          l0 = Math.sin($),
          u0 = c + (w - c) * X,
          c0 = h + (v - h) * X,
          a0 = u0 + o0 * H * 0.56,
          M0 = c0 + l0 * H * 0.56;
        if (a0 < H + 5 || a0 > 507 - H || M0 < H + 5 || M0 > 507 - H) continue;
        if (l.some((E0) => Math.hypot(a0 - E0.x, M0 - E0.y) < 0.71 * (E0.r + H))) {
          s(u0, c0, $, H * 0.35);
          continue;
        }
        const r0 = Math.min(4, Math.floor(e() * 2.65 + (1 - M0 / 512) * 1.91 + (U === 0 ? 0.34 : 0)));
        l.push({ x: a0, y: M0, r: H, dir: $, grade: r0, tilt: 0.77 + e() * 0.31 });
      }
    }
  }
  l.sort((f, u) => f.grade - u.grade || f.r - u.r);
  for (const { x: f, y: u, r: p, dir: d, grade: c, tilt: h } of l)
    (t.save(),
      t.translate(f, u),
      t.rotate(d),
      t.scale(h, 1),
      t.rotate(e() * ge),
      t.drawImage(a[c * 2 + (e() < 0.5 ? 0 : 1)], -p, -p, 2 * p, 2 * p),
      t.restore());
}
function Cn() {
  const n = g0(1024, 1152),
    a = n.getContext('2d'),
    e = Oa.flatMap((o, r) => [Qo(r, 0), Qo(r, 1)]);
  for (let o = 0; o < 4; o++)
    (a.save(),
      a.translate((o % 2) * 512, Math.floor(o / 2) * 512),
      a.beginPath(),
      a.rect(6, 6, 500, 500),
      a.clip(),
      zn(a, o, e),
      a.restore());
  for (let o = 0; o < 8; o++) a.drawImage(e[o + 2], o * 128, 1024, 128, 128);
  const l = T0(n, !1);
  return ((l.anisotropy = 2), new K0({ map: l, vertexColors: !0, alphaTest: 0.38, side: ha }));
}
function l1(t, n) {
  const a = [],
    e = [],
    l = [],
    o = [],
    r = new b0(
      1,
      n === 'deep' ? 0.79 : n === 'white' ? 1.08 : 0.99,
      n === 'deep' ? 0.82 : n === 'white' ? 1.09 : 0.99,
    );
  function s(u, p, d, c, h, w) {
    (a.push(u, p, d), l.push(c, h), o.push(0, 1, 0), e.push(r.r * w, r.g * w, r.b * w));
  }
  for (const { p: u, a: p, r: d, lift: c, roll: h, tile: w, light: v } of t) {
    let D = function (A, T) {
      const G = A / 256,
        U = 2 - T / 256,
        X = Math.floor(G),
        H = Math.floor(U),
        $ = G - X,
        o0 = U - H,
        l0 = C + (2 * X + H) * 18;
      return [0, 1, 2].map(
        (u0) =>
          a[l0 + u0] * (1 - Math.max($, o0)) +
          a[l0 + ($ < o0 ? 15 : 3) + u0] * Math.abs($ - o0) +
          a[l0 + 6 + u0] * Math.min($, o0),
      );
    };
    const P = Math.cos(p),
      y = Math.sin(p),
      x = (A, T) => {
        const G = 2 * A - 1,
          U = (T - 0.35) * d * 2.56,
          X = G * d * 1.42,
          H = d * (c * (T - 0.31) - 0.48 * G * G - 0.72 * (T - 0.63) ** 2 + h * G + 0.13);
        s(
          u[0] + U * P - X * y,
          u[1] + H,
          u[2] + U * y + X * P,
          ((w % 2) + A) / 2,
          (1 + (1 - Math.floor(w / 2) + T) * 4) / 9,
          v * (0.44 + T * 0.56 + 0.12 * (1 - G * G)),
        );
      },
      C = a.length;
    for (const A of [0, 0.5])
      for (const T of [0, 0.5])
        (x(A, T), x(A + 0.5, T), x(A + 0.5, T + 0.5), x(A, T), x(A + 0.5, T + 0.5), x(A, T + 0.5));
    const b = p * 7 + d * 51;
    for (const [A, T] of La[w].entries()) {
      if (A % 2 || (A === 4 && d < 0.8)) continue;
      const [G, U, X] = D(...T[1]),
        H = b + A * 1.8,
        $ = H * 1.41,
        o0 = Math.cos(H),
        l0 = Math.sin(H),
        u0 = 0.36 + 0.42 * Math.abs(Math.sin($)),
        c0 = Math.sqrt(1 - u0 * u0),
        a0 = d * (0.26 + 0.073 * Math.sin($ * 4)),
        M0 = (Math.abs(Math.floor($ * 10)) % 6) + (A === 0 ? 2 : 0),
        r0 = (E0, D0) => {
          const ft = (2 * E0 - 1) * a0,
            ie = (2 * D0 - 1) * a0,
            qt = ft * Math.cos($) - ie * Math.sin($),
            Q0 = ft * Math.sin($) + ie * Math.cos($),
            dt = a0 * 0.47 * c0 - Q0 * u0;
          s(
            G + dt * o0 - qt * l0,
            U + Q0 * c0 + a0 * 0.47 * u0,
            X + dt * l0 + qt * o0,
            (M0 + E0) / 8,
            D0 / 9,
            v * (0.94 + (0.15 * Q0) / a0),
          );
        };
      (r0(0, 0), r0(1, 0), r0(1, 1), r0(0, 0), r0(1, 1), r0(0, 1));
    }
  }
  const f = new Pe();
  for (const [u, p, d] of [
    ['position', a, 3],
    ['color', e, 3],
    ['normal', o, 3],
    ['uv', l, 2],
  ])
    f.setAttribute(u, new Qe(p, d));
  return f;
}
const Pt = Math.PI * 2,
  Wa = (t, n, a) => new U0(t, n, a),
  t0 = (t, n = 10, a = 7) => new w0(t, ke(n, 5), ke(a, 3)),
  se = (t, n, a, e = 10) => new Y(t, n, a, e),
  Lt = (t, n, a = 8) => new J0(t, n, a),
  An = new b0();
function $1(t, n, a, e) {
  const l = new pa(t.map((s) => (s.isVector3 ? s : Wa(...s)))),
    o = new M2(l, n, 1, a, !1),
    r = o.attributes.position;
  l.computeFrenetFrames(n, !1);
  for (let s = 0; s <= n; s++) {
    const f = s / n,
      u = l.getPointAt(f),
      p = e(f);
    for (let d = 0; d <= a; d++) {
      const c = s * (a + 1) + d;
      r.setXYZ(c, u.x + (r.getX(c) - u.x) * p, u.y + (r.getY(c) - u.y) * p, u.z + (r.getZ(c) - u.z) * p);
    }
  }
  return (o.computeVertexNormals(), o);
}
let Na = 1;
function ta(t) {
  Na = t;
}
const ke = (t, n) => Math.max(n, Math.round(t * Na)),
  N0 = (t, n, a, e) => $1(t, ke(n, 2), ke(a, 3), e),
  Xe = (t, n = 20) =>
    new F1(
      t.map(([a, e]) => new ma(a, e)),
      ke(n, 5),
    ),
  rt = (t, n, a, e) => {
    const l = new b0(t),
      o = new b0(n);
    return (r, s, f, u, p, d, c, h) => {
      const w = Math.min(1, Math.max(0, (s - a) / (e - a)));
      h.copy(l).lerp(o, w);
    };
  };
function ea() {
  const t = [],
    n = (c, h, w, v, P) => t.push({ g: c, m: z0(w, v, P), c: h }),
    a = (c, h, w, v, P) => t.push({ g: c, m: z0(w, v, P), f: h });
  n(
    Xe(
      [
        [0, 0],
        [2.5, 0],
        [2.6, 0.18],
        [2.35, 0.42],
        [2, 0.55],
        [0, 0.55],
      ],
      18,
    ),
    15326411,
    [0, 0, 0],
  );
  const u = Xe(
    [
      [0, 0],
      [0.42, 0.25],
      [0.48, 0.7],
      [0.3, 1.15],
      [0, 1.45],
    ],
    5,
  );
  for (let c = 0; c < 10; c++) {
    const h = (c / 10) * Pt;
    a(
      u,
      rt(15902656, 16767462, 0.5, 1.9),
      [Math.sin(h) * 1.55, 0.55, Math.cos(h) * 1.55],
      [1.05, h, 0, 'YXZ'],
      [1, 1, 0.35],
    );
  }
  for (let c = 0; c < 8; c++) {
    const h = ((c + 0.5) / 8) * Pt;
    a(
      u,
      rt(15902656, 16773878, 0.8, 2),
      [Math.sin(h) * 1.05, 0.75, Math.cos(h) * 1.05],
      [0.6, h, 0, 'YXZ'],
      [0.85, 0.9, 0.3],
    );
  }
  (n(se(1.2, 1.3, 0.3, 20), 16247208, [0, 1.2, 0]),
    a(
      Xe(
        [
          [0, 1.35],
          [1.32, 1.35],
          [1.38, 1.5],
          [1.18, 1.95],
          [0.98, 2.7],
          [0.8, 3.6],
          [0.64, 4.45],
          [0.58, 4.85],
          [0.68, 5.4],
          [0.76, 5.85],
          [0.6, 6.15],
          [0.28, 6.3],
          [0, 6.32],
        ],
        18,
      ),
      rt(13953755, 16054512, 1.4, 5.6),
      [0, 0, 0],
    ),
    n(new x0(0.6, 0.08, 6, 22), 15914890, [0, 4.75, 0], [Math.PI / 2, 0, 0]));
  for (const c of [-1, 1])
    n(
      N0(
        [
          [c * 0.12, 4.7, 0.58],
          [c * 0.18, 3.9, 0.72],
          [c * 0.08, 3, 0.85],
          [c * 0.2, 2.1, 0.98],
        ],
        10,
        4,
        (h) => 0.06 - h * 0.025,
      ),
      15902656,
      [0, 0, 0],
    );
  for (const c of [-1, 1])
    n(
      N0(
        [
          [c * 0.36, 6.05, 0.4],
          [c * 0.5, 5, 0.55],
          [c * 0.82, 3.3, 0.78],
          [c * 1.16, 1.75, 0.92],
        ],
        12,
        4,
        () => 0.07,
      ),
      14872292,
      [0, 0, 0],
    );
  for (const c of [-1, 1])
    (n(
      N0(
        [
          [c * 0.7, 5.95, 0.02],
          [c * 0.95, 5.35, 0.12],
          [c * 0.72, 4.95, 0.55],
          [c * 0.22, 4.95, 0.78],
        ],
        10,
        7,
        (h) => 0.27 - h * 0.08,
      ),
      16054512,
      [0, 0, 0],
    ),
      a(
        Xe(
          [
            [0.05, 0],
            [0.42, 0.25],
            [0.62, 0.9],
            [0.66, 1.6],
            [0.5, 1.75],
            [0, 1.78],
          ],
          10,
        ),
        rt(14872292, 16054512, 3.2, 4.9),
        [c * 0.62, 3.15, 0.62],
        [0, 0, c * 0.08],
        [0.72, 1, 0.55],
      ));
  (n(t0(0.2, 8, 6), 16054512, [0, 4.98, 0.86], null, [1.3, 0.8, 0.9]),
    n(
      N0(
        [
          [-0.05, 4.9, 0.95],
          [0.2, 5.45, 0.98],
          [0.5, 6, 0.88],
          [0.78, 6.55, 0.66],
          [0.95, 6.9, 0.45],
        ],
        10,
        4,
        (c) => 0.045 - c * 0.02,
      ),
      8016964,
      [0, 0, 0],
    ));
  for (const [c, h, w, v, P] of [
    [0.38, 5.7, 1.12, 0.13, 16751808],
    [0.48, 5.82, 0.92, 0.1, 16765151],
    [0.7, 6.32, 0.98, 0.15, 16751808],
    [0.86, 6.42, 0.8, 0.11, 16770286],
    [0.62, 6.5, 0.74, 0.09, 16746160],
    [1.02, 6.98, 0.58, 0.16, 16758479],
    [0.86, 7.06, 0.4, 0.12, 16746160],
    [1.12, 6.86, 0.36, 0.1, 16773365],
    [0.16, 5.38, 1.14, 0.08, 16765151],
  ])
    n(t0(v, 7, 5), P, [c, h, w], [c * 3, h, 0], [1, 0.75, 1]);
  n(
    N0(
      [
        [-0.92, 5.2, 0.2],
        [-1.35, 4.2, -0.2],
        [-1.2, 2.9, -0.75],
        [0, 2.4, -1.15],
        [1.2, 2.9, -0.75],
        [1.35, 4.2, -0.2],
        [0.92, 5.2, 0.2],
      ],
      20,
      5,
      () => 0.085,
    ),
    13625308,
    [0, 0, 0],
  );
  for (const c of [-1, 1])
    n(
      N0(
        [
          [c * 1.35, 4.2, -0.2],
          [c * 1.75, 3.1, 0.1],
          [c * 1.9, 2, 0.35],
          [c * 2.1, 1.5, 0.2],
        ],
        12,
        5,
        (h) => 0.08 - h * 0.03,
      ),
      13625308,
      [0, 0, 0],
    );
  (n(se(0.19, 0.23, 0.45, 10), 16054512, [0, 6.45, 0.02]),
    n(new x0(0.32, 0.09, 6, 18), 14872292, [0, 6.3, 0.02], [Math.PI / 2 + 0.15, 0, 0]));
  const p = z0([0, 6.98, 0.05], [0.14, 0, 0]),
    d = (c, h, w, v, P) => t.push({ g: c, m: z0(w, v, P).premultiply(p), c: h });
  (d(t0(0.48, 14, 10), 16054512, [0, 0, 0], null, [0.88, 1.06, 0.95]),
    d(
      new w0(0.51, 14, 8, 0, Pt, 0, Math.PI * 0.56),
      13229522,
      [0, 0.05, -0.04],
      [-0.3, 0, 0],
      [0.94, 1.06, 1],
    ),
    d(t0(0.3, 12, 9), 13229522, [0, 0.66, -0.14], [-0.3, 0, 0], [0.9, 1.25, 0.85]),
    d(new x0(0.17, 0.07, 6, 14), 13229522, [0, 0.98, -0.2], [0.2, 0, 0]),
    d(se(0.025, 0.025, 1.05, 5), 15254640, [0, 0.78, -0.12], [0, 0, 1.4]));
  for (const c of [-1, 1])
    (d(t0(0.06, 6, 5), 15254640, [c * 0.52, 0.66, -0.12]),
      d(se(0.012, 0.012, 0.3, 3), 15254640, [c * 0.52, 0.5, -0.12]));
  d(t0(0.12, 8, 6), 16748468, [0.32, 0.86, -0.02]);
  for (const c of [-1, 1])
    t.push({
      g: N0(
        [
          [c * 0.36, 0.05, 0.12],
          [c * 0.42, -0.4, 0.15],
          [c * 0.4, -0.85, 0.22],
        ],
        6,
        5,
        (h) => 0.09 - h * 0.05,
      ),
      m: p.clone(),
      c: 13229522,
    });
  for (const c of [-1, 1])
    (d(new x0(0.1, 0.014, 3, 8, Math.PI * 0.8), 10135712, [c * 0.17, 0, 0.43], [0, 0, Math.PI * 1.1]),
      d(new x0(0.12, 0.012, 3, 8, Math.PI * 0.7), 11582642, [c * 0.17, 0.16, 0.42], [0, 0, Math.PI * 0.15]));
  return (
    d(t0(0.05, 6, 4), 15245488, [0, -0.25, 0.43], null, [1.3, 0.6, 0.6]),
    t.push({
      g: N0(
        [
          [0, 7.4, -0.35],
          [0, 6.6, -0.62],
          [0, 5.6, -0.7],
          [0, 4.6, -0.75],
        ],
        10,
        8,
        (c) => 0.36 - c * 0.22,
      ),
      m: new ct(),
      c: 13229522,
    }),
    t
  );
}
const i1 = [
    { name: 'tortoise', body: 4874138, deep: 2502746, trim: 14727258, snake: 3115640, col: 8362976 },
    { name: 'dragon', body: 2995145, deep: 1407638, trim: 15779674, mane: 16054258, col: 3133664 },
    { name: 'bird', body: 15222572, deep: 11020828, trim: 16040524, wing: 16747066, col: 16751434 },
    { name: 'tiger', body: 16184298, deep: 14209732, trim: 2828851, eye: 14725690, col: 16185078 },
  ],
  be = 1;
function In(t) {
  const n = [],
    a = i1[t],
    e = (s, f, u, p, d) => {
      n.push({ g: s, m: z0(u, p, d), c: f });
    },
    l = (s, f, u, p, d) => {
      n.push({ g: s, m: z0(u, p, d), f });
    },
    o = (s, f, u, p, d) => n.push({ g: N0(s, f, u, p), m: new ct(), c: d }),
    r = (s, f, u, p, d) => n.push({ g: N0(s, f, u, p), m: new ct(), f: d });
  if (t === 0) {
    const s = [[0, 0]];
    for (let p = 0; p < 6; p++)
      s.push([Math.sin((p * Math.PI) / 3) * 0.78, Math.cos((p * Math.PI) / 3) * 0.78]);
    const f = (p, d, c, h, w, v, P, y) => {
      const x = p,
        C = c / 1.2;
      let D = 9,
        b = 9;
      for (const [A, T] of s) {
        const G = Math.hypot(x - A, C - T);
        G < D ? ((b = D), (D = G)) : G < b && (b = G);
      }
      y.set(b - D < 0.09 ? 1844288 : a.body).lerp(An.set(9085664), Math.max(0, 0.35 - D) * 1.2);
    };
    (e(new Me(1, 1), 9278363, [0, 0.15, 0], null, [1.6, 0.25, 1.7]),
      l(new w0(1.3, 22, 10, 0, Pt, 0, Math.PI / 2), f, [0, 0.72, 0], null, [1, 0.62, 1.2]),
      e(new x0(1.3, 0.1, 6, 30), a.trim, [0, 0.72, 0], [Math.PI / 2, 0, 0], [1, 1.2, 1]),
      e(new w0(1.26, 18, 4, 0, Pt, Math.PI / 2, Math.PI / 2), a.deep, [0, 0.72, 0], null, [1, 0.28, 1.18]));
    for (const [p, d, c] of [
      [-1.05, 0.85, -0.6],
      [1.05, 0.85, 0.6],
      [-1, -0.85, -2.4],
      [1, -0.85, 2.4],
    ]) {
      e(t0(0.34, 10, 7), a.body, [p, 0.42, d], [0, c, 0], [1.25, 0.75, 0.9]);
      for (let h = -1; h <= 1; h++)
        e(
          Lt(0.06, 0.2, 4),
          a.trim,
          [p * 1.22 + Math.cos(c) * h * 0.12, 0.3, d * 1.15 - Math.sin(c) * h * 0.12],
          [Math.PI / 2, c, 0, 'YXZ'],
        );
    }
    (e(
      N0(
        [
          [0, 0.65, 1.2],
          [0, 0.95, 1.65],
          [0, 1.25, 1.95],
        ],
        6,
        8,
        (p) => 0.3 - p * 0.06,
      ),
      a.body,
      [0, 0, 0],
    ),
      e(t0(0.4, 12, 9), a.body, [0, 1.38, 2.15], [0.25, 0, 0], [0.95, 0.78, 1.2]),
      e(t0(0.3, 10, 7), a.deep, [0, 1.25, 2.4], [0.25, 0, 0], [0.9, 0.5, 0.8]));
    for (const p of [-1, 1])
      (e(t0(0.085, 6, 5), 16765002, [p * 0.25, 1.5, 2.35]),
        e(t0(0.04, 5, 4), 1052688, [p * 0.27, 1.51, 2.42]));
    e(Lt(0.18, 0.55, 6), a.deep, [0, 0.62, -1.6], [-1.9, 0, 0]);
    const u = [];
    for (let p = 0; p <= 18; p++) {
      const d = Math.PI * 0.8 + (p / 18) * Pt * 1.1,
        c = 1.42 - p * 0.008;
      u.push([Math.sin(d) * c, 0.86 + p * 0.045 + Math.sin(p * 1.3) * 0.12, Math.cos(d) * c * 1.2]);
    }
    (u.push([0.9, 2.05, 0.1], [0.75, 2.75, 0.45], [0.45, 3.15, 0.9], [0.3, 3.2, 1.35]),
      r(
        u,
        48,
        6,
        (p) => (p < 0.08 ? 0.05 + p * 1.6 : 0.19 - p * 0.03),
        (p, d, c, h, w, v, P, y) => y.set(w > 0.25 ? a.snake : Math.floor(P / 12) % 2 ? 15261856 : 13682816),
      ),
      e(t0(0.27, 10, 8), a.snake, [0.27, 3.22, 1.55], [0.2, -0.2, 0], [0.85, 0.62, 1.35]));
    for (const p of [-1, 1]) e(t0(0.055, 6, 5), 16765002, [0.27 + p * 0.15, 3.33, 1.66]);
    e(
      N0(
        [
          [0.27, 3.15, 1.85],
          [0.25, 3.12, 2.05],
          [0.3, 3.08, 2.2],
        ],
        4,
        3,
        () => 0.025,
      ),
      14830154,
      [0, 0, 0],
    );
  } else if (t === 1) {
    e(se(0.42, 0.5, 2.6, 12), 15659506, [0, 1.3, 0]);
    for (const c of [0.45, 1.3, 2.15]) e(new x0(0.5, 0.12, 6, 16), 14673642, [0, c, 0], [Math.PI / 2, 0, c]);
    e(t0(0.7, 12, 8), 16054008, [0, 2.65, 0], null, [1, 0.55, 1]);
    const s = [];
    for (let c = 0; c <= 20; c++) {
      const h = (c / 20) * Pt * 1.85 - 0.6,
        w = 0.25 + c * 0.13;
      s.push([Math.sin(h) * 0.82, w, Math.cos(h) * 0.82]);
    }
    (s.push([0.3, 3.15, 0.75], [0.05, 3.3, 1.2]),
      r(
        s,
        64,
        6,
        (c) => 0.07 + Math.min(1, c * 4) * 0.22 - c * 0.06,
        (c, h, w, v, P, y, x, C) => {
          C.set(P < -0.25 ? 15853232 : Math.floor(x / 6) % 2 ? a.body : 4573402);
        },
      ));
    const u = new pa(s.map((c) => Wa(...c)));
    for (let c = 2; c < 20; c++) {
      const h = c / 21,
        w = u.getPointAt(h),
        v = u.getTangentAt(h);
      e(
        Lt(0.09, 0.32, 4),
        a.mane,
        [w.x, w.y + 0.26, w.z],
        [Math.atan2(v.y, Math.hypot(v.x, v.z)) * -0.5, 0, 0],
      );
    }
    const p = z0([0.05, 3.42, 1.35], [0.05, 0, 0]),
      d = (c, h, w, v, P) => n.push({ g: c, m: z0(w, v, P).premultiply(p), c: h });
    (d(t0(0.34, 12, 9), a.body, [0, 0, 0], null, [0.9, 0.8, 1.1]),
      d(L1(0.4, 0.2, 0.62), a.body, [0, 0, 0.45], [0.08, 0, 0]),
      d(L1(0.34, 0.1, 0.55), a.deep, [0, -0.2, 0.38], [0.3, 0, 0]),
      d(t0(0.08, 6, 5), 793122, [0, 0.07, 0.76]));
    for (const c of [-1, 1]) {
      (d(t0(0.08, 6, 5), 16773280, [c * 0.18, 0.17, 0.18]),
        d(Lt(0.06, 0.6, 5), a.trim, [c * 0.15, 0.38, -0.22], [-1, 0, c * 0.3]),
        n.push({
          g: N0(
            [
              [c * 0.17, -0.02, 0.62],
              [c * 0.45, -0.1, 0.7],
              [c * 0.75, -0.3, 0.55],
              [c * 0.9, -0.55, 0.3],
            ],
            10,
            3,
            (h) => 0.03 - h * 0.02,
          ),
          m: p.clone(),
          c: a.trim,
        }));
      for (let h = 0; h < 3; h++)
        d(
          Lt(0.1, 0.45, 4),
          a.mane,
          [c * 0.18, 0.1 - h * 0.15, -0.3 - h * 0.05],
          [-1.9, 0, c * (0.5 + h * 0.2)],
        );
    }
    for (let c = 0; c < 4; c++) d(t0(0.035, 5, 4), 16777215, [-0.12 + c * 0.08, -0.12, 0.66]);
    for (const [c, h] of [
      [1.8, 1.2],
      [-0.9, 2.2],
    ]) {
      const w = Math.sin(c) * 0.62,
        v = Math.cos(c) * 0.62;
      e(t0(0.14, 7, 5), a.body, [w, h, v]);
      for (let P = 0; P < 3; P++)
        e(
          Lt(0.04, 0.2, 4),
          a.trim,
          [w + Math.cos(c) * (P - 1) * 0.08, h - 0.12, v - Math.sin(c) * (P - 1) * 0.08],
          [Math.PI, 0, 0],
        );
    }
    (e(t0(0.22, 12, 9), 16643814, [-0.65, 2.7, 0.9]),
      o(
        [
          [-0.55, 2.2, 0.62],
          [-0.62, 2.45, 0.8],
        ],
        3,
        5,
        () => 0.08,
        a.body,
      ));
  } else if (t === 2) {
    e(new Me(0.75, 0), 10194566, [0, 0.35, -0.1], [0.2, 0.4, 0], [1.3, 0.6, 1.1]);
    for (const s of [-1, 1])
      o(
        [
          [s * 0.2, 0.6, 0.05],
          [s * 0.22, 1.05, 0.1],
          [s * 0.2, 1.45, 0],
        ],
        4,
        5,
        () => 0.06,
        a.trim,
      );
    (l(t0(0.55, 14, 10), rt(a.wing, a.body, 1.3, 2.3), [0, 1.85, 0.05], [-0.45, 0, 0], [0.9, 1, 1.25]),
      r(
        [
          [0, 2.05, 0.35],
          [0, 2.55, 0.5],
          [0, 2.95, 0.42],
          [0, 3.1, 0.55],
        ],
        10,
        8,
        (s) => 0.27 - s * 0.1,
        rt(a.body, a.wing, 2.1, 3.2),
      ),
      e(t0(0.26, 12, 9), a.body, [0, 3.2, 0.6], null, [0.9, 0.95, 1.1]),
      e(Lt(0.09, 0.4, 6), a.trim, [0, 3.15, 0.92], [Math.PI / 2 + 0.25, 0, 0]));
    for (const s of [-1, 1]) e(t0(0.055, 6, 5), 2101264, [s * 0.15, 3.27, 0.76]);
    for (let s = 0; s < 3; s++)
      o(
        [
          [0, 3.35, 0.55],
          [0, 3.7 + s * 0.1, 0.3 - s * 0.12],
          [0, 3.85 + s * 0.15, -0.1 - s * 0.25],
          [0, 3.75 + s * 0.2, -0.35 - s * 0.3],
        ],
        8,
        4,
        (f) => 0.06 - f * 0.04,
        s === 1 ? a.trim : a.body,
      );
    for (const s of [-1, 1]) {
      for (let f = 0; f < 6; f++) {
        const u = 0.25 + f * 0.24,
          p = 1.9 - Math.abs(f - 2) * 0.12,
          d = s * 0.42,
          c = 2.15,
          h = d + s * Math.cos(u) * p,
          w = c + Math.sin(u) * p * 1.05;
        l(
          t0(1, 8, 5),
          rt(a.body, a.trim, c, w + 0.4),
          [(d + h) / 2, (c + w) / 2, -0.15 - f * 0.04],
          [0, 0, -s * (Math.PI / 2 - u)],
          [0.17, p / 2 + 0.1, 0.05],
        );
      }
      l(
        t0(0.5, 10, 8),
        rt(a.deep, a.body, 1.9, 2.5),
        [s * 0.5, 2.25, -0.1],
        [0, 0, s * 0.4],
        [0.5, 0.9, 0.35],
      );
    }
    for (let s = 0; s < 5; s++) {
      const f = (s - 2) * 0.32,
        u = [
          [0, 1.6, -0.55],
          [f * 0.6, 1.15, -1.25],
          [f, 0.55, -1.75],
          [f * 1.5, 0.15, -1.6 + Math.abs(f) * 0.4],
          [f * 1.9, 0.3, -1.2 + Math.abs(f) * 0.6],
        ];
      (r(u, 16, 5, (p) => 0.12 - p * 0.06, rt(a.trim, a.body, 0.1, 1.5)),
        e(
          se(0.16, 0.16, 0.04, 10),
          s % 2 ? 2785232 : a.trim,
          [f * 1.9, 0.35, -1.2 + Math.abs(f) * 0.6],
          [Math.PI / 2, 0, 0],
        ));
    }
  } else {
    const s = (d, c, h, w, v, P, y, x) => {
      const C = Math.sin(Math.atan2(d, h + 0.15) * 8 + c * 2.4);
      x.set(C > 0.78 && v < 0.55 && h < 0.75 ? a.trim : v < -0.3 ? a.deep : a.body);
    };
    e(new Me(0.8, 0), 10527914, [0, 0.25, 0], [0, 0.5, 0], [1.6, 0.45, 1.5]);
    for (const d of [-1, 1]) l(t0(0.62, 12, 9), s, [d * 0.58, 1, -0.35], null, [0.9, 0.85, 1.15]);
    (l(t0(0.7, 14, 10), s, [0, 1.55, -0.05], [0.5, 0, 0], [0.95, 1.2, 0.9]),
      l(t0(0.62, 14, 10), s, [0, 2.15, 0.4], null, [1, 0.95, 0.9]));
    for (const d of [-1, 1])
      (r(
        [
          [d * 0.38, 2, 0.65],
          [d * 0.42, 1.35, 0.85],
          [d * 0.42, 0.72, 0.95],
        ],
        6,
        7,
        () => 0.19,
        s,
      ),
        e(t0(0.24, 9, 7), a.body, [d * 0.42, 0.62, 1.08], null, [1, 0.6, 1.25]),
        e(t0(0.26, 9, 7), a.body, [d * 0.75, 0.6, 0.25], null, [1, 0.55, 1.4]));
    const f = z0([0, 2.85, 0.75], [0.05, 0.8, 0]),
      u = (d, c, h, w, v) => n.push({ g: d, m: z0(h, w, v).premultiply(f), c });
    (((d, c, h, w, v) => n.push({ g: d, m: z0(h, w, v).premultiply(f), f: c }))(
      t0(0.56, 14, 10),
      (d, c, h, w, v, P, y, x) => {
        const C = Math.sin(d * 9) * Math.sin(c * 6 + 1);
        x.set(C > 0.5 && v > 0.1 && Math.abs(w) < 0.9 ? a.trim : a.body);
      },
      [0, 0, 0],
      null,
      [1.05, 0.9, 0.9],
    ),
      u(t0(0.3, 12, 9), 16777215, [0, -0.18, 0.42], null, [1.15, 0.75, 0.75]),
      u(t0(0.09, 7, 5), 3811882, [0, -0.04, 0.66], null, [1.3, 0.8, 0.8]));
    for (const d of [-1, 1])
      (u(t0(0.2, 8, 6), a.body, [d * 0.38, 0.42, -0.05], null, [1, 1, 0.45]),
        u(t0(0.11, 6, 5), 15907e3, [d * 0.38, 0.42, 0.02], null, [1, 1, 0.3]),
        u(t0(0.085, 8, 6), a.eye, [d * 0.22, 0.1, 0.44]),
        u(t0(0.04, 5, 4), 1052688, [d * 0.22, 0.1, 0.52]));
    for (let d = -1; d <= 1; d++) u(L1(0.05, 0.22, 0.04), a.trim, [d * 0.12, 0.38, 0.4], [0.5, 0, 0]);
    r(
      [
        [0, 0.7, -0.9],
        [-0.6, 0.45, -1.1],
        [-1.05, 0.4, -0.4],
        [-0.95, 0.42, 0.45],
        [-0.6, 0.5, 0.95],
      ],
      20,
      6,
      (d) => 0.14 - d * 0.05,
      (d, c, h, w, v, P, y, x) => x.set(Math.floor(y / 12) % 2 ? a.trim : a.body),
    );
  }
  return n;
}
function L1(t, n, a) {
  return new zt(t, n, a);
}
function Tn(t, n) {
  const a = i1[t],
    e = [];
  for (let l = 0; l < 9; l++) {
    const o = n() * Pt,
      r = 2.15 + n() * 1,
      s = 0.16 + n() * (l < 4 ? 0.12 : 0.3);
    e.push({
      g: new Me(1, 0),
      m: z0([Math.sin(o) * r, s * 0.6, Math.cos(o) * r], [n() * 3, n() * 3, 0], s),
      c: l % 3 ? a.body : a.deep,
    });
  }
  return e;
}
const W1 = Math.PI * 2;
function Dn(t, n, a, e, l) {
  const o = [],
    r = [],
    s = e === 'dwarf',
    f = e === 'grand' || e === 'old',
    u = ([x, C, D], b, A, T) => [x + Math.cos(b) * A, C + T, D + Math.sin(b) * A],
    p = (x, C, D, b, A = 3) => o.push({ path: x, r: C, end: D, tone: b, N: A }),
    d = n.H,
    c = t() * W1,
    h = [-0.22 * d, 0.35 * d, (t() - 0.5) * d * 0.28],
    w = [0.15 * d, 0.72 * d, (t() - 0.5) * d * 0.21],
    v = [d * (n.lean * 0.62 + 0.21), d, 0.08 * d];
  if ((p([[0, -0.05, 0], h, w, v], n.r0 * 1.24, n.r0 * 0.64, 6370602, s ? 3 : 6), f && !l))
    for (let x = 0; x < 3; x++) {
      const C = c + (W1 * x) / 3;
      p([[0, 0.22, 0], u([0, 0, 0], C, 0.44, 0.12), u([0, 0, 0], C, 0.91, -0.05)], 0.14, 0.035, 6501161, 2);
    }
  for (let x = 0; x < n.limbs; x++) {
    const C = c + (x * W1) / n.limbs + (t() - 0.5) * 0.47,
      D = n.spread * (x === 0 ? 1.26 : x === 1 ? 0.68 : 0.87 + t() * 0.27),
      b = n.rise * (x === 0 ? 0.48 : x === 1 ? 1.29 : 0.7 + t() * 0.37),
      A = x === 0 ? w : v,
      T = u(A, C - 0.27, D * 0.55, b * 0.45),
      G = u(T, C + 0.37, D * 0.31, b * 0.11),
      U = u(G, C, D * 0.2, b * 0.32);
    p([A, T, G, U], n.r0 * 0.59, n.r0 * 0.095, 5451049, s ? 2 : 4);
    const X = n.puffR * (0.96 + t() * 0.19),
      H = (x + Math.floor(t() * 3)) % 3;
    if (
      (r.push({
        p: U,
        a: C,
        r: X,
        lift: 0.36 + 0.47 * t(),
        roll: t() * 0.5 - 0.25,
        tile: H,
        light: 0.92 + 0.18 * t(),
        main: !0,
      }),
      (!s || x === 1) &&
        r.push({
          p: G,
          a: C + 0.36,
          r: X * 0.93,
          lift: -0.34,
          roll: -0.21,
          tile: (H + 1) % 3,
          light: 0.61,
          main: x === 1,
        }),
      s)
    )
      continue;
    const $ = x % 2 ? 1 : -1,
      o0 = C + $ * 0.94,
      l0 = u(T, o0, 0.38 * D, -b * 0.03),
      u0 = u(l0, o0 - 0.28 * $, 0.24 * D, b * 0.33);
    (p([T, l0, u0], n.r0 * 0.28, 0.018, 7879469, 2),
      r.push({
        p: u0,
        a: o0,
        r: X * 0.83,
        lift: 0.17 + t() * 0.35,
        roll: $ * 0.36,
        tile: 3,
        light: 0.79,
        main: !0,
      }));
    const c0 = u(G, C - 0.77 * $, 0.52 * X, 0.48 * X);
    if (
      (p([G, c0], n.r0 * 0.21, 0.017, 6762788, 1),
      r.push({
        p: c0,
        a: C - 0.98 * $,
        r: X * 0.94,
        lift: 0.58,
        roll: -$ * 0.26,
        tile: (H + 2) % 3,
        light: 1.12,
      }),
      f)
    ) {
      const a0 = u(U, C + 0.22, X * 0.74, 0.13 * X),
        M0 = u(a0, C + 0.8, X * 0.4, -0.19 * X);
      (p([U, a0, M0], 0.047, 0.011, 8930093, 2),
        r.push({ p: M0, a: C + 0.57, r: X * 0.55, lift: -0.34, roll: 0.31, tile: 3, light: 0.84 }));
    }
  }
  if (!s) {
    const x = u(v, c + 1.35, 0.22 * n.spread, n.rise * 1.05),
      C = u(v, c + 0.45, 0.36 * n.spread, n.rise * 0.48);
    p([v, C, x], n.r0 * 0.36, 0.025, 7224364, 3);
    for (const D of [-1, 1])
      r.push({
        p: x,
        a: c + D * 1.6,
        r: n.puffR * 0.88,
        lift: 0.4,
        roll: 0.18 * D,
        tile: D + 1,
        light: 1.06,
        main: !0,
      });
  }
  const P = l ? l.grow(o, n.puffR, a, e, c) : _n(o, r, a, f);
  P.flowers.computeBoundingBox();
  const y = P.flowers.boundingBox;
  return { ...P, h: y.max.y, c: Math.max(-y.min.x, y.max.x, -y.min.z, y.max.z), kind: e, pal: a };
}
function _n(t, n, a, e) {
  const l = [],
    o = [];
  for (const { path: p, r: d, end: c, tone: h, N: w } of t) {
    const v = (P) => d * (1 - P) * (1 - 0.22 * P) + c * P;
    (l.push({ g: $1(p, w, e && d > 0.18 ? 6 : 4, v), c: h }),
      o.push({ g: $1(p, Math.max(1, w - 1), 3, v), c: h }));
  }
  const r = o1(l),
    s = o1(o);
  for (const p of [r, s]) {
    const { position: d, normal: c, color: h } = p.attributes;
    for (let w = 0; w < d.count; w++) {
      const v = d.getY(w),
        P =
          0.7 +
          Math.min(Math.max(v, 0), 1) * 0.38 +
          Math.max(0, c.getY(w)) * 0.32 +
          0.14 * Math.sin(d.getX(w) * 12 + d.getZ(w) * 5 + v * 2);
      h.setXYZ(w, h.getX(w) * P, h.getY(w) * P, h.getZ(w) * P);
    }
  }
  const f = l1(n, a),
    u = l1(
      n.filter((p) => p.main),
      a,
    );
  return { g: r, lo: s, low: s, flowers: f, flowerLo: u };
}
function Gn(t, n) {
  const a = [],
    e = (s, f, u) => Dn(t, s, f, u, n),
    l = (n == null ? void 0 : n.boughs) || l1,
    o = ['pale', 'deep', 'pale', 'white', 'pale', 'deep'];
  for (let s = 0; s < 4; s++)
    a.push(
      e(
        {
          H: 1.15 + t() * 0.25,
          r0: 0.15,
          lean: (t() - 0.5) * 0.4,
          limbs: 3,
          spread: 1 + t() * 0.2,
          rise: 1.15,
          puffR: 0.68,
        },
        o[s],
        'young',
      ),
    );
  for (let s = 0; s < 4; s++)
    a.push(
      e(
        {
          H: 0.95 + t() * 0.2,
          r0: 0.22,
          lean: (t() - 0.5) * 0.3,
          limbs: 4,
          spread: 1.45 + t() * 0.2,
          rise: 0.85,
          puffR: 0.78,
        },
        o[s + 1],
        'spread',
      ),
    );
  for (let s = 0; s < 4; s++)
    a.push(
      e(
        {
          H: 2.1 + t() * 0.4,
          r0: 0.4,
          lean: 0.35 + t() * 0.2,
          limbs: 3,
          spread: 2.2 + t() * 0.3,
          rise: 1.5,
          puffR: 1,
        },
        o[s + 2],
        'old',
      ),
    );
  for (let s = 0; s < 3; s++)
    a.push(
      e(
        {
          H: 0.45 + t() * 0.15,
          r0: 0.11,
          lean: (t() - 0.5) * 0.3,
          limbs: 3,
          spread: 0.6,
          rise: 0.42,
          puffR: 0.44,
        },
        o[s],
        'dwarf',
      ),
    );
  for (let s = 0; s < 4; s++)
    a.push(
      e(
        {
          H: 1.9 + t() * 0.3,
          r0: 0.36,
          lean: (t() - 0.5) * 0.2,
          limbs: 5,
          spread: 1.8 + t() * 0.3,
          rise: 1.4,
          puffR: 0.88,
        },
        o[(s + 3) % o.length],
        'grand',
      ),
    );
  const r = ['pale', 'deep', 'white'].map((s, f) => ({
    c: 1,
    g: l(
      [0, 1, 2, 3].map((u) => ({
        p: [0, 0.36, 0.02],
        a: (u * Math.PI) / 2 + f,
        r: 0.69 + (u % 2) * 0.13,
        roll: 0.11,
        lift: 0.4 + 0.45 * (u % 2),
        tile: (f + u) % 4,
        light: 0.66 + u * 0.095,
      })),
      s,
    ),
  }));
  return { trees: a, bushes: r };
}
const En = (t) => {
    const n = Math.round(t * 1e4) / 1e4;
    return Object.is(n, -0) ? 0 : n;
  },
  Ra = {
    wood: {
      pack: (t) => [t.v, t.p[0], t.p[2], t.r[1], t.s[0], t.s[1], t.cr, t.h, t.round],
      unpack: ([t, n, a, e, l, o, r, s, f]) => ({
        p: [n, 0, a],
        r: [0, e, 0],
        s: [l, o, l],
        v: t,
        cr: r,
        h: s,
        round: f,
      }),
    },
    shrub: {
      pack: (t) => [t.v, t.p[0], t.p[2], t.r[1], t.s[0], t.cr],
      unpack: ([t, n, a, e, l, o]) => ({ p: [n, 0, a], r: [0, e, 0], s: [l, l, l], v: t, cr: o }),
    },
    tree: {
      pack: (t) => [t.v, t.p[0], t.p[1], t.p[2], t.r[1], t.s[0], t.s[1]],
      unpack: ([t, n, a, e, l, o, r]) => ({ p: [n, a, e], r: [0, l, 0], s: [o, r, o], v: t }),
    },
    tuft: {
      pack: (t) => [t.v, t.p[0], t.p[1], t.p[2], t.r[1], t.s],
      unpack: ([t, n, a, e, l, o]) => ({ p: [n, a, e], r: [0, l, 0], s: o, v: t }),
    },
    xzr: { pack: (t) => t, unpack: (t) => t },
  },
  On = (t, n) => n.map((a) => Ra[t].pack(a).map(En)),
  Ln = {
    terrace: [
      [8, 5.5286, 0.9, -8.3637, 5.2244, 0.58, 0.6136],
      [1, 8.4249, 0.9, -6.4599, 2.7529, 0.88, 0.725],
      [1, 6.9588, 0.9, -2.642, 0.0692, 1, 1.15],
      [9, 7.3817, 0.9, 7.4496, 3.4445, 0.58, 0.667],
      [7, -4.0794, 0.9, 8.1847, 0.4317, 1, 1.15],
      [2, -7.5834, 0.9, 6.6487, 3.8161, 0.76, 0.874],
      [1, -6.1961, 0.9, -6.0115, 1.0757, 0.76, 0.7398],
    ],
    tufts: [
      [0, 4.1337, 0.9, -8.6661, 4.4515, 0.4981],
      [1, 6.3999, 0.9, -8.3284, 1.3554, 0.6442],
      [2, 9.4856, 0.9, -3.1021, 1.7721, 0.458],
      [0, 4.1238, 0.9, -7.0467, 0.1703, 0.4707],
      [1, 7.4092, 0.9, -8.0314, 2.0108, 0.7325],
      [0, 7.7279, 0.9, -3.5199, 4.108, 0.7839],
      [1, 7.8679, 0.9, -6.0451, 1.4133, 0.6984],
      [2, 7.0324, 0.9, -7.0821, 2.5541, 0.7051],
      [0, 8.0686, 0.9, 3.1585, 2.1868, 0.7996],
      [2, 10.4083, 0.9, 5.0378, 2.6107, 0.6518],
      [0, 6.1266, 0.9, 8.4431, 3.8183, 0.6648],
      [1, 7.8359, 0.9, 6.1586, 5.2398, 0.4739],
      [2, 6.0581, 0.9, 9.8829, 0.936, 0.6659],
      [0, 5.8865, 0.9, 6.0865, 1.9986, 0.4601],
      [1, 7.1565, 0.9, 4.7707, 3.3243, 0.4781],
      [2, 4.214, 0.9, 6.4897, 4.5776, 0.7622],
      [0, 8.0905, 0.9, 8.4443, 0.0419, 0.7717],
      [0, -5.7208, 0.9, 5.0936, 2.543, 0.5483],
      [1, -6.1624, 0.9, 5.5164, 3.4613, 0.5486],
      [2, -7.5529, 0.9, 4.4799, 5.0399, 0.7731],
      [0, -5.8106, 0.9, 7.808, 2.7925, 0.5376],
      [1, -9.0163, 0.9, 6.0301, 0.1386, 0.4875],
      [2, -3.7864, 0.9, 10.8747, 6.0885, 0.5748],
      [0, -6.5759, 0.9, 4.3843, 5.5041, 0.698],
      [1, -9.8043, 0.9, 6.3093, 5.2869, 0.7847],
      [0, -6.8556, 0.9, 4.7886, 4.4405, 0.6809],
      [0, -5.2849, 0.9, -10.3959, 3.3788, 0.7393],
      [1, -3.3266, 0.9, -9.8757, 3.2408, 0.4606],
      [2, -7.4099, 0.9, -2.4492, 2.7079, 0.6573],
      [0, -9.1527, 0.9, -3.3454, 2.5665, 0.672],
      [1, -4.1142, 0.9, -7.5093, 1.6023, 0.7175],
      [2, -7.9505, 0.9, -8.5178, 6.2424, 0.6479],
      [0, -4.7789, 0.9, -8.5582, 4.747, 0.7014],
      [1, -6.8579, 0.9, -7.1834, 0.3203, 0.6028],
      [2, -7.2858, 0.9, -2.8513, 6.0287, 0.5761],
      [0, -10.6583, 0.9, -4.2618, 2.1442, 0.7169],
    ],
    wood: [
      [18, 32.9076, 10.6736, 3.6453, 1.1317, 0.9618, 5.284, 4.0151, 0],
      [16, 29.8826, 16.7268, 0.2806, 0.9209, 0.8507, 4.4397, 3.6181, 0],
      [17, 11.2581, -32.4564, 2.9436, 1.075, 1.0795, 4.5682, 4.6452, 0],
      [6, -33.0699, -9.4833, 0.3047, 1.0648, 1.4925, 3.571, 3.9009, 0],
      [15, -16.7064, -30.1838, 1.4431, 1.044, 0.8163, 4.9269, 3.6497, 0],
      [16, 15.8665, -31.2604, 5.4477, 1.1339, 1.0475, 5.467, 4.4553, 0],
      [17, -31.0577, 16.3507, 3.0509, 1.388, 0.9985, 5.898, 4.2965, 0],
      [4, 29.8151, -18.2613, 6.111, 1.0635, 1.4907, 3.4748, 3.8555, 0],
      [6, -10.8804, -32.2715, 2.6842, 1.6877, 1.5591, 5.6599, 4.0749, 0],
      [15, 33.2079, -11.4971, 4.0145, 1.5581, 0.8322, 7.3529, 3.7208, 0],
      [7, 9.5399, 34.0538, 5.8145, 1.0746, 1.6372, 3.9606, 4.3004, 0],
      [15, -31.6702, -16.6332, 5.1459, 1.078, 0.9959, 5.0874, 4.4524, 0],
      [17, 15.8708, 29.7985, 3.231, 1.0056, 1.0097, 4.273, 4.3451, 0],
      [7, -34.0076, 9.94, 4.0624, 1.3814, 1.5077, 5.0914, 3.9604, 0],
      [15, -15.8862, 32.4871, 3.6295, 1.2081, 0.9446, 5.7014, 4.2233, 0],
      [17, -10.2556, 33.5654, 3.7482, 1.3806, 0.9932, 5.8667, 4.2737, 0],
      [6, 28.1353, -15.2983, 1.1688, 1.2655, 1.3812, 4.2441, 3.6101, 0],
      [18, -36.2409, -12.1591, 2.4615, 1.0512, 0.8934, 4.9083, 3.7296, 0],
      [15, 34.057, 16.8725, 4.9793, 1.0798, 1.0842, 5.0958, 4.8475, 0],
      [16, -29.1345, 9.7793, 4.8539, 1.1125, 0.8699, 5.3637, 3.6997, 0],
      [16, -29.1055, -9.3212, 3.1499, 0.9961, 0.8466, 4.8025, 3.6006, 0],
      [6, 34.1946, -16.8582, 3.459, 1.56, 1.7027, 5.2318, 4.4503, 0],
      [17, 17.2407, 33.4008, 6.0755, 1.1049, 1.0207, 4.695, 4.3922, 0],
      [15, 10.997, -36.4676, 2.5574, 1.074, 0.8397, 5.0683, 3.7544, 0],
      [16, 9.652, 28.8669, 1.6238, 0.9745, 0.9003, 4.6985, 3.829, 0],
      [16, -18.4865, -34.0739, 1.5081, 1.0406, 0.8844, 5.017, 3.7614, 0],
      [4, 37.6735, -8.9252, 1.1499, 1.0106, 1.4165, 3.302, 3.6638, 0],
      [6, 37.9886, 8.905, 5.4886, 1.0899, 1.5276, 3.6551, 3.9928, 0],
      [6, -8.9049, -28.9616, 5.2586, 0.9408, 1.4333, 3.1551, 3.7463, 0],
      [7, 9.6406, -29.0062, 3.4858, 1.2547, 1.4885, 4.6244, 3.9099, 0],
      [6, 11.2832, 37.0173, 5.3604, 1.2781, 1.5163, 4.2864, 3.9632, 0],
      [7, 19.0428, -34.4256, 5.2119, 1.036, 1.4521, 3.8183, 3.8142, 0],
      [6, 26.2062, 13.1128, 0.3718, 1.069, 1.4983, 3.585, 3.9161, 0],
      [6, -11.1533, 37.8516, 5.189, 1.0786, 1.5118, 3.6172, 3.9513, 0],
      [6, -12.7789, -38.2441, 0.4838, 1.0065, 1.5334, 3.3755, 4.0079, 0],
      [4, 33.9328, 20.9552, 0.9288, 0.9656, 1.4712, 3.1551, 3.8051, 0],
      [5, -37.1518, -8.2783, 4.5166, 1.1275, 0.9913, 4.2454, 2.6642, 1],
      [6, -26.997, -14.9505, 4.7337, 1.3219, 1.0693, 4.4334, 2.7948, 1],
      [6, -14.0776, 28.0171, 2.0751, 1.5835, 1.0841, 5.3104, 2.8335, 1],
      [18, -37.7462, 9.6398, 0.7551, 1.0865, 0.7438, 5.0728, 3.1051, 1],
      [0, 7.8662, -32.6917, 1.858, 1.3919, 0.8767, 4.1886, 2.6635, 1],
      [3, -33.4738, -20.9822, 5.6938, 1.5811, 1.0825, 4.4561, 3.4389, 1],
      [1, 13.1393, -24.6136, 2.8331, 1.2328, 0.8441, 3.3809, 2.6794, 1],
      [1, 7.617, -37.4956, 0.9101, 1.1659, 0.8676, 3.1972, 2.7541, 1],
      [1, -33.9293, 21.6783, 0.4218, 1.3635, 0.8588, 3.7394, 2.7264, 1],
      [0, 14.5073, 26.8118, 3.3556, 1.4274, 1.1546, 4.2953, 3.5076, 1],
      [0, -14.7605, -26.7319, 0.2655, 1.4289, 1.0633, 4.2999, 3.2304, 1],
      [5, -9.0561, 28.692, 5.3738, 1.3066, 1.2487, 4.9198, 3.3559, 1],
      [2, -8.3643, -37.8599, 5.7857, 1.2411, 0.9236, 3.6687, 2.633, 1],
      [3, 31.3039, 19.7234, 4.4728, 1.2011, 0.8938, 3.3851, 2.8395, 1],
      [6, 33.5539, -7.3124, 2.6302, 1.0742, 1.0266, 3.6025, 2.6832, 1],
      [3, 32.8493, -22.0076, 0.4947, 1.2891, 0.8826, 3.6332, 2.8038, 1],
      [7, -21.0241, 32.8651, 2.7018, 1.0801, 1.122, 3.9809, 2.9471, 1],
      [0, -23.1189, -33.6155, 3.982, 1.0773, 0.9472, 3.242, 2.8776, 1],
      [6, 27.5306, -9.0476, 6.0926, 1.2487, 1.01, 4.1876, 2.6399, 1],
      [5, 27.7421, 8.7661, 5.4246, 1.1357, 1.1797, 4.2761, 3.1705, 1],
      [0, -7.1458, 32.1015, 5.3321, 1.0689, 0.8646, 3.2166, 2.6267, 1],
      [0, 12.4815, 24.1451, 5.7671, 1.1806, 0.9549, 3.5525, 2.9011, 1],
      [0, -7.7747, 39.3657, 3.2062, 1.6256, 1.0239, 4.8919, 3.1107, 1],
      [4, -39.6148, -10.6714, 1.6839, 1.0743, 1.116, 3.5101, 2.8864, 1],
      [2, -35.836, -17.9814, 6.2099, 1.6649, 1.1399, 4.9216, 3.2496, 1],
      [2, 38.7521, 12.8082, 6.0837, 1.2364, 0.9201, 3.6549, 2.6231, 1],
      [1, 20.628, 34.1653, 0.769, 1.4053, 1.0458, 3.8538, 3.3197, 1],
      [7, -38.5248, 13.1609, 5.5856, 1.0995, 1.0508, 4.0526, 2.7602, 1],
      [1, 9.0812, -39.7223, 3.4278, 1.3189, 0.9815, 3.617, 3.1157, 1],
      [0, 18.4801, 36.9575, 4.6358, 1.133, 0.9961, 3.4093, 3.0262, 1],
      [2, -25.7796, 12.9192, 1.8236, 1.7807, 1.1216, 5.2637, 3.1975, 1],
      [17, -17.5267, 36.1069, 3.4738, 1.0583, 0.6133, 4.4971, 2.639, 1],
      [4, 14.9588, -26.991, 3.6057, 1.4295, 1.1563, 4.6705, 2.9906, 1],
      [2, -34.182, -7.0258, 0.8024, 1.086, 0.9548, 3.2101, 2.722, 1],
      [0, 7.4687, 37.5587, 0.3896, 1.4295, 0.9004, 4.3017, 2.7354, 1],
      [6, 19.4762, 31.1291, 4.7244, 1.1615, 1.2065, 3.8952, 3.1534, 1],
      [2, -30.4477, 6.654, 4.5747, 1.1446, 0.7837, 3.3836, 2.2341, 2],
      [1, -7.2942, -33.2386, 6.244, 1.0562, 0.786, 2.8964, 2.495, 2],
      [2, -13.3145, -22.3642, 2.0251, 0.9329, 0.6942, 2.7576, 1.9791, 2],
      [4, 21.4751, -31.5936, 0.9945, 1.0431, 0.7142, 3.4082, 1.8471, 2],
      [4, 37.9973, 18.9359, 4.7434, 0.8289, 0.7287, 2.7081, 1.8849, 2],
      [3, 6.9824, 31.1558, 0.4332, 1.12, 0.8335, 3.1566, 2.6478, 2],
      [3, 24.5301, 7.8944, 1.9643, 0.8553, 0.5856, 2.4105, 1.8602, 2],
      [1, 29.3783, -6.7817, 5.7705, 0.8869, 0.6072, 2.4322, 1.9275, 2],
      [0, 6.0248, -30.9262, 3.1574, 0.7666, 0.6201, 2.3069, 1.8838, 2],
      [7, -39.5718, 7.3199, 5.9294, 0.9282, 0.7508, 3.4209, 1.9721, 2],
      [1, -13.0378, 23.2952, 3.0504, 0.9908, 0.6783, 2.7171, 2.1533, 2],
      [3, -28.7111, -6.3581, 1.6991, 0.9155, 0.6813, 2.5802, 2.1643, 2],
      [7, 25.396, 15.3854, 5.0541, 0.8521, 0.8144, 3.1407, 2.1391, 2],
      [6, -30.9781, 21.7556, 3.986, 0.7951, 0.8977, 2.6664, 2.3463, 2],
      [6, -36.4806, 21.4634, 5.8678, 0.847, 0.8095, 2.8407, 2.1158, 2],
      [1, -23.3564, -14.1104, 1.8954, 0.9006, 0.5672, 2.4698, 1.8007, 2],
      [0, 36.2244, 11.5726, 4.4945, 1.5337, 1.817, 4.6152, 5.52, 2],
      [1, 21.6888, 30.8072, 1.1211, 0.8301, 0.6177, 2.2765, 1.961, 2],
      [4, 34.1422, 24.6, 4.2268, 0.8199, 0.7836, 2.679, 2.0267, 2],
      [7, 25.6445, -16.1859, 3.1166, 0.94, 0.6995, 3.4644, 1.8374, 2],
      [4, 23.7949, -33.0639, 1.6215, 0.7889, 0.7539, 2.5775, 1.9499, 2],
      [0, 24.4823, -13.6392, 4.949, 1.1692, 0.8701, 3.5184, 2.6433, 2],
      [3, -30.8854, -19.7794, 0.1004, 1.1614, 0.9394, 3.2733, 2.9845, 2],
      [1, -17.3373, 29.4456, 3.7243, 1.3158, 0.8924, 3.6085, 2.833, 2],
      [2, 30.3882, 21.7872, 2.2681, 0.8624, 0.6418, 2.5493, 1.8296, 2],
      [2, -6.0675, 26.6625, 1.2544, 0.9448, 0.6468, 2.7928, 1.8441, 2],
      [1, -7.8792, -31.3466, 0.9337, 1.0491, 0.7807, 2.877, 2.4783, 2],
      [6, -22.011, 36.829, 2.0792, 0.8106, 0.7127, 2.7186, 1.8629, 2],
      [1, 19.2019, -28.3356, 0.9773, 0.9553, 0.6017, 2.6199, 1.9102, 2],
      [4, 18.405, 28.0973, 0.9608, 0.8195, 0.7832, 2.6776, 2.0257, 2],
      [2, 16.1452, -24.2718, 0.8672, 0.8084, 0.7108, 2.3898, 2.0264, 2],
      [3, -34.9356, 17.3033, 0.8237, 1.6164, 1.353, 4.5555, 4.2984, 2],
      [3, -11.9124, -35.3474, 0.5499, 1.416, 1.5986, 3.9907, 5.0784, 2],
      [4, 23.5473, 13.3878, 1.4379, 1.1271, 0.7099, 3.6827, 1.8362, 2],
      [2, 6.8457, -41.757, 3.4279, 0.9175, 0.7422, 2.7123, 2.1158, 2],
      [3, -22.4766, 14.2522, 3.6156, 0.8023, 0.597, 2.261, 1.8966, 2],
      [0, -25.1881, 16.0061, 2.0319, 1.0358, 0.7092, 3.117, 2.1544, 2],
      [3, -23.5566, 35.8114, 3.5644, 0.7777, 0.629, 2.1917, 1.9983, 2],
      [7, 36.6096, -21.954, 2.9898, 0.7619, 0.7281, 2.8082, 1.9126, 2],
      [2, 40.8294, 8.5447, 0.1216, 1.0793, 0.7389, 3.1904, 2.1066, 2],
      [2, 37.8821, -18.575, 2.6614, 0.9695, 1.0071, 2.8658, 2.871, 2],
      [0, 12.6884, 41.0839, 1.971, 0.9923, 0.6793, 2.986, 2.0639, 2],
      [7, 40.6476, -12.0617, 1.4899, 0.7805, 0.6862, 2.8765, 1.8025, 2],
      [2, -39.7022, -6.8242, 5.322, 1.0132, 0.6937, 2.995, 1.9776, 2],
      [5, -35.2795, 24.358, 4.4182, 0.65, 0.6519, 2.4475, 1.7521, 4],
      [3, -11.0163, -41.5342, 2.2071, 0.87, 0.4868, 2.4519, 1.5463, 4],
      [6, -5.736, 35.663, 5.4025, 0.65, 0.5998, 2.1799, 1.5676, 4],
      [4, 12.4736, -40.7702, 4.2426, 0.75, 0.7522, 2.4505, 1.9456, 4],
      [1, 40.8897, -8.1777, 1.7829, 1.15, 0.6434, 3.1537, 2.0425, 4],
      [2, -19.4734, 27.0811, 0.109, 0.65, 0.5518, 1.9214, 1.5731, 4],
      [1, 24.7795, 31.9827, 3.393, 0.65, 0.5076, 1.7825, 1.6115, 4],
      [6, 22.095, -37.498, 5.5994, 0.65, 0.5998, 2.1799, 1.5676, 4],
      [5, -6.7999, -26.1239, 2.5666, 0.87, 0.7385, 3.2758, 1.9849, 4],
      [7, 35.3569, -23.9064, 2.887, 0.87, 0.6251, 3.2065, 1.642, 4],
      [1, -42.8033, 6.3318, 2.0157, 0.65, 0.5076, 1.7825, 1.6115, 4],
      [0, -22.7572, -12.0329, 0.8098, 0.75, 0.5389, 2.2569, 1.6371, 4],
      [0, -20.3702, 29.604, 0.8235, 1, 0.7185, 3.0092, 2.1828, 4],
      [2, -21.2102, -13.5931, 3.8058, 0.65, 0.5518, 1.9214, 1.5731, 4],
      [2, -31.4992, -5.3878, 3.0061, 0.75, 0.5389, 2.217, 1.5363, 4],
      [3, -42.0598, 11.0486, 0.2339, 0.75, 0.4958, 2.1137, 1.575, 4],
      [6, -21.2753, -37.0273, 5.1585, 0.75, 0.692, 2.5152, 1.8088, 4],
      [1, 18.9637, -38.1777, 4.5287, 1, 0.7185, 2.7424, 2.2809, 4],
      [1, 41.4903, 11.0287, 5.3077, 0.87, 0.4868, 2.3859, 1.5452, 4],
      [2, 31.7929, 23.6622, 0.875, 1, 0.5595, 2.956, 1.595, 4],
      [2, 24.8568, -35.5617, 3.5234, 0.75, 0.692, 2.217, 1.9729, 4],
      [2, -26.1603, -34.5723, 0.9, 0.75, 0.5857, 2.217, 1.6699, 4],
      [0, -33.8556, 25.9578, 5.7375, 0.65, 0.5998, 1.956, 1.8221, 4],
      [3, 5.6095, -39.1443, 2.0553, 0.75, 0.5857, 2.1137, 1.8608, 4],
      [0, -18.9653, -39.1862, 3.9298, 0.65, 0.5076, 1.956, 1.5422, 4],
      [4, -24.8157, 33.1139, 0.4094, 1, 0.6081, 3.2673, 1.5729, 4],
      [1, 5.5118, -27.5085, 2.4525, 0.65, 0.5076, 1.7825, 1.6115, 4],
      [0, 33.5053, 6.1715, 3.4101, 0.87, 0.5751, 2.618, 1.7471, 4],
      [1, 36.3502, -6.4204, 1.8748, 1, 0.7185, 2.7424, 2.2809, 4],
      [0, 6.2426, -26.0599, 4.7519, 0.87, 0.5751, 2.618, 1.7471, 4],
      [5, 24.3488, 33.4915, 5.4963, 1, 0.5595, 3.7653, 1.5037, 4],
      [2, -36.2304, 5.8352, 5.9064, 0.87, 0.5751, 2.5717, 1.6395, 4],
      [14, -26.6006, 5.4937, 5.3735, 1.35, 1.2564, 2.1579, 1.7131, 3],
      [14, -31.4318, 24.5308, 1.6839, 1.2, 1.0746, 1.9181, 1.4652, 3],
      [13, 38.5345, 5.0528, 1.7335, 1.2, 1.0746, 1.9873, 1.4965, 3],
      [13, -20.8135, -27.1984, 3.0654, 1.05, 0.865, 1.7389, 1.2046, 3],
      [14, -4.9551, -41.8941, 6.1214, 0.9, 0.9522, 1.4386, 1.2983, 3],
      [12, -5.0637, -28.9768, 2.0986, 0.9, 1.125, 1.5227, 1.3554, 3],
      [13, 13.0734, -20.9718, 3.1215, 1.05, 0.865, 1.7389, 1.2046, 3],
      [14, 21.9565, -28.6904, 0.406, 1.05, 1.1109, 1.6783, 1.5147, 3],
      [14, 6.0712, 28.2329, 1.5221, 1.35, 1.4845, 2.1579, 2.024, 3],
      [14, 25.5105, -5.0731, 5.4645, 0.9, 1.125, 1.4386, 1.5339, 3],
      [13, 26.7917, -19.5892, 3.7456, 0.9, 1.125, 1.4905, 1.5667, 3],
      [14, 4.9044, 32.5256, 5.3688, 1.2, 1.0746, 1.9181, 1.4652, 3],
      [12, 21.7807, -13.0557, 4.3989, 1.35, 1.2089, 2.284, 1.4565, 3],
      [14, -5.0725, -37.0163, 4.2346, 1.2, 0.9886, 1.9181, 1.3479, 3],
      [13, -29.0011, 22.9241, 2.3701, 0.9, 0.876, 1.4905, 1.2199, 3],
      [12, 41.6575, -5.1554, 6.1611, 1.05, 1.3125, 1.7765, 1.5813, 3],
      [14, 5.209, -36.8576, 2.2234, 1.05, 1.3125, 1.6783, 1.7895, 3],
      [13, 28.3846, 5.2395, 3.0928, 0.9, 1.125, 1.4905, 1.5667, 3],
      [13, -37.3731, -4.1537, 4.8248, 1.05, 0.865, 1.7389, 1.2046, 3],
      [12, -17.6575, 25.3421, 6.1281, 1.2, 1.5, 2.0303, 1.8073, 3],
      [14, -24.9296, 4.4328, 4.109, 1.2, 1.0746, 1.9181, 1.4652, 3],
      [12, 29.9164, -21.6841, 5.0817, 1.35, 1.314, 2.284, 1.5832, 3],
      [12, 4.1805, -32.6827, 3.524, 1.2, 1.0746, 2.0303, 1.2947, 3],
      [12, 24.7025, 18.0089, 3.6959, 1.35, 1.1122, 2.284, 1.34, 3],
      [13, -24.3771, -5.8835, 5.4061, 1.35, 1.1318, 2.2357, 1.5761, 3],
      [14, 32.3818, -25.8668, 3.7224, 1.2, 1.0746, 1.9181, 1.4652, 3],
      [13, 27.4292, -5.0897, 5.7006, 1.05, 1.022, 1.7389, 1.4233, 3],
      [13, -27.1531, -19.4189, 2.7172, 1.2, 1.0746, 1.9873, 1.4965, 3],
      [13, 15.9599, -22.2703, 2.0628, 0.9, 0.876, 1.4905, 1.2199, 3],
      [12, 27.6236, 19.788, 2.7539, 1.35, 1.2089, 2.284, 1.4565, 3],
      [13, -6.057, 43.2933, 3.8989, 1.35, 1.1318, 2.2357, 1.5761, 3],
      [12, 5.6574, 40.7688, 2.3701, 1.35, 1.5525, 2.284, 1.8705, 3],
      [12, 18.1708, 24.5118, 1.2942, 1.35, 1.1122, 2.284, 1.34, 3],
      [14, -27.7337, 19.632, 4.5468, 1.35, 1.3657, 2.1579, 1.8621, 3],
      [12, 20.7966, 27.9256, 2.4691, 0.9, 1.125, 1.5227, 1.3554, 3],
      [13, -15.8252, -23.6185, 1.6782, 1.2, 1.0746, 1.9873, 1.4965, 3],
      [13, 25.3081, 4.6667, 0.1622, 0.9, 0.876, 1.4905, 1.2199, 3],
      [13, 5.1779, 35.0001, 0.9531, 1.05, 1.022, 1.7389, 1.4233, 3],
      [13, -5.0075, -32.0745, 2.627, 1.05, 0.9403, 1.7389, 1.3094, 3],
      [14, -5.0171, 40.8833, 5.3065, 1.05, 1.2075, 1.6783, 1.6464, 3],
      [14, 22.7921, -16.2685, 3.5906, 1.05, 1.1109, 1.6783, 1.5147, 3],
      [14, 16.4548, 23.7458, 1.3423, 1.05, 1.1109, 1.6783, 1.5147, 3],
      [13, 31.8144, 25.733, 0.736, 0.9, 0.876, 1.4905, 1.2199, 3],
      [13, 31.6779, 4.4277, 1.3043, 1.2, 1.0746, 1.9873, 1.4965, 3],
      [13, -13.8629, -41.0259, 0.9131, 1.2, 1.0771, 1.9873, 1.5, 5],
      [14, -7.8024, -43.1884, 5.6873, 1.4, 0.7251, 2.2378, 0.9886, 5],
      [14, -32.522, -24.628, 3.7857, 1.2, 1.1001, 1.9181, 1.5, 5],
      [12, 4.9942, -34.7798, 3.2695, 0.85, 0.85, 1.4381, 1.0241, 5],
      [14, 5.4497, 26.3757, 5.1843, 1.6, 1.1001, 2.5575, 1.5, 5],
      [12, 25.999, -33.8572, 2.2021, 1.2, 1.2, 2.0303, 1.4458, 5],
      [12, 6.6694, 24.4963, 3.9969, 1.2, 1.2, 2.0303, 1.4458, 5],
      [12, 41.3011, 5.158, 6.0757, 1, 1, 1.6919, 1.2048, 5],
      [12, 42.4555, -10.2098, 3.0203, 1.4, 0.8919, 2.3686, 1.0746, 5],
      [12, -26.937, -5.2232, 4.2076, 1, 1, 1.6919, 1.2048, 5],
      [13, 6.331, 43.4183, 5.6338, 1.4, 0.7717, 2.3185, 1.0746, 5],
      [12, 36.5521, 22.4473, 5.3892, 1.6, 1.245, 2.707, 1.5, 5],
      [13, 30.8494, 6.3521, 3.1133, 1.6, 1.0771, 2.6497, 1.5, 5],
      [14, -42.4366, -5.2322, 4.7174, 1, 0.8464, 1.5984, 1.154, 5],
      [13, 8.5372, 40.9728, 1.3652, 1.6, 1.0771, 2.6497, 1.5, 5],
      [13, -30.6233, -23.2167, 1.767, 1, 1, 1.6561, 1.3926, 5],
      [12, -20.9016, -29.0978, 3.015, 1.2, 1.2, 2.0303, 1.4458, 5],
      [12, 14.779, -41.922, 4.8991, 0.85, 0.85, 1.4381, 1.0241, 5],
      [14, -41.8863, 12.9542, 1.7621, 1.4, 0.7251, 2.2378, 0.9886, 5],
      [13, -41.9998, -8.728, 0.4444, 1.6, 0.9117, 2.6497, 1.2696, 5],
      [13, -24.6637, 6.0425, 1.9397, 1.4, 0.7717, 2.3185, 1.0746, 5],
      [14, -33.1829, 5.59, 3.9267, 1.2, 1.1001, 1.9181, 1.5, 5],
      [12, 36.8749, 5.4874, 1.7351, 1.2, 1.2, 2.0303, 1.4458, 5],
      [12, -38.345, 19.2315, 2.5841, 1.2, 1.2, 2.0303, 1.4458, 5],
      [13, -12.6036, 41.3809, 2.7972, 1.6, 0.9117, 2.6497, 1.2696, 5],
      [12, 43.0789, 6.0623, 1.4505, 1.4, 0.8919, 2.3686, 1.0746, 5],
      [13, -42.5247, 8.7193, 3.2576, 1.6, 1.0771, 2.6497, 1.5, 5],
      [13, 4.9257, -29.189, 4.9023, 0.85, 0.782, 1.4077, 1.089, 5],
      [13, 10.5561, 42.1871, 3.8233, 1.6, 0.9117, 2.6497, 1.2696, 5],
      [13, 24.1721, 36.5526, 2.999, 1.4, 0.7099, 2.3185, 0.9886, 5],
      [13, -5.0423, -40.0318, 2.2316, 0.85, 0.85, 1.4077, 1.1837, 5],
      [14, 14.8631, 22.5666, 1.1717, 1.4, 0.8567, 2.2378, 1.168, 5],
      [12, -37.0386, -23.6081, 4.7629, 1.2, 0.8597, 2.0303, 1.0358, 5],
      [13, -35.2517, -25.8396, 4.3225, 1.4, 0.7099, 2.3185, 0.9886, 5],
      [13, 39.9097, -5.5442, 0.5142, 1.2, 1.0771, 1.9873, 1.5, 5],
      [13, -18.9057, -26.2171, 0.0623, 1, 1, 1.6561, 1.3926, 5],
      [14, 24.284, -6.7873, 5.0718, 1.2, 1.1001, 1.9181, 1.5, 5],
      [13, -22.9833, -30.8726, 5.8519, 1.2, 1.0771, 1.9873, 1.5, 5],
      [12, 28.0949, -21.1243, 4.1929, 0.85, 0.85, 1.4381, 1.0241, 5],
      [12, 40.0573, 5.8749, 5.3321, 1.4, 1.245, 2.3686, 1.5, 5],
      [14, -7.1191, -40.8089, 1.6606, 1.6, 1.1001, 2.5575, 1.5, 5],
      [12, 41.4296, 14.4127, 2.0982, 0.85, 0.85, 1.4381, 1.0241, 5],
      [12, -15.5869, 22.8233, 4.5554, 0.85, 0.85, 1.4381, 1.0241, 5],
      [13, -23.4014, -16.1445, 2.0239, 1, 1, 1.6561, 1.3926, 5],
      [12, 31.252, -5.2426, 4.8595, 1, 1, 1.6919, 1.2048, 5],
      [14, -43.0637, -6.502, 5.5132, 1.6, 1.1001, 2.5575, 1.5, 5],
      [14, -4.876, 29.894, 0.8205, 0.85, 0.85, 1.3587, 1.1589, 5],
    ],
    shrubs: [
      [1, -10.8455, 40.2859, 0.0355, 1.1957, 0.9565],
      [0, -4.5167, 25.8515, 2.5807, 1.1326, 0.9061],
      [1, 39.2446, 10.4461, 5.8148, 1.3656, 1.0925],
      [0, 14.1808, 20.3594, 0.2957, 1.321, 1.0568],
      [0, -38.21, 21.0412, 2.2213, 1.2146, 0.9717],
      [0, -27.0155, 34.1475, 3.2796, 1.2434, 0.9947],
      [0, 26.9098, -4.0727, 5.1376, 1.1679, 0.9343],
      [1, -19.9048, 38.2668, 1.8497, 1.047, 0.8376],
      [1, 7.2408, 28.7983, 1.3928, 1.3793, 1.1034],
      [1, -32.1765, -26.0499, 1.4198, 1.2081, 0.9665],
      [1, 21.1068, -14.5523, 6.0364, 1.215, 0.972],
      [2, 8.9365, -42.1891, 4.5901, 1.1114, 0.8891],
      [2, -5.5496, 32.8034, 0.1464, 1.2122, 0.9697],
      [0, -4.7571, 42.5332, 2.9705, 1.0522, 0.8418],
      [0, -21.3881, 28.6186, 4.5547, 1.2592, 1.0073],
      [0, 21.9004, 32.162, 0.3598, 1.3619, 1.0895],
      [0, -41.0285, -5.2995, 2.1245, 1.2163, 0.973],
      [0, 5.6185, 24.4319, 0.2948, 1.0418, 0.8334],
      [0, 4.4048, -28.1357, 3.009, 1.1365, 0.9092],
      [1, 9.3593, 39.6776, 5.4775, 1.3661, 1.0929],
    ],
    rim: [
      [10, -34.8428, -0.3, -87.0283, -1.0897, 0.9997, 1.0797],
      [9, 7.5942, -0.3, -92.9525, -1.1866, 1.3178, 1.4232],
      [10, -88.5992, -0.3, 32.0141, 0.4736, 1.0099, 1.0907],
      [8, -88.9778, -0.3, -30.7493, -0.7557, 1.0909, 1.1782],
      [9, -22.5004, -0.3, -89.9297, -1.3199, 1.723, 1.8609],
      [10, -78.2227, -0.3, -52.1897, -0.3613, 0.9956, 1.0753],
      [9, -44.9869, -0.3, -82.245, -1.3784, 1.798, 1.9418],
      [9, -58.4052, -0.3, -71.6499, -0.7226, 1.7935, 1.937],
      [11, 23.7164, -0.3, -90.5656, -2.0215, 1.043, 1.1264],
      [9, -88.4841, -0.3, -23.5242, -0.2768, 1.002, 1.0821],
      [9, 43.5248, -0.3, -83.4243, -2.3289, 1.2212, 1.3189],
      [11, -92.8262, -0.3, 12.2637, -0.3235, 1.1485, 1.2404],
      [11, -90.633, -0.3, 20.5103, -0.2069, 1.0069, 1.0874],
      [9, -91.1731, -0.3, -6.7627, -0.3163, 0.9924, 1.0718],
      [11, 32.3441, -0.3, -88.1355, -2.4161, 1.1395, 1.2307],
      [8, -81.1231, -0.3, 47.3237, 0.6422, 0.9762, 0.9699],
      [9, -83.24, -0.3, 42.2591, 0.5444, 1.0362, 1.119],
      [8, -71.2691, -0.3, -60.9126, -0.5212, 0.9991, 1.0791],
      [9, -83.5962, -0.3, -39.9867, -0.4758, 1.8592, 2.008],
      [9, -8.3551, -0.3, -93.3254, -1.4183, 1.9846, 2.1434],
      [8, -93.4576, -0.3, 7.0276, -0.3752, 1.0506, 1.1347],
      [8, 54.0263, -0.3, -76.9228, -2.2386, 1.0161, 1.0096],
      [8, -91.9681, -0.3, -19.2711, -0.3477, 1.1019, 1.19],
      [11, -29.3917, -0.3, -89.5473, -1.3883, 1.1389, 1.23],
      [10, 35.9627, -0.3, -86.9347, -1.5585, 0.9715, 1.0492],
      [9, 49.1028, -0.3, -80.1732, -1.9664, 1.0717, 1.1574],
      [11, -77.549, -0.3, 53.4901, 0.7592, 0.97, 1.0476],
      [11, -80.7633, -0.3, -48.1277, -0.3419, 0.9662, 1.0435],
      [10, -71.6647, -0.3, 61.2214, 0.2227, 1.0203, 1.1019],
      [9, 59.5634, -0.3, -72.3897, -2.2588, 0.9985, 0.9127],
      [8, -93.5496, -0.3, -11.2554, -0.1498, 1.1226, 1.2124],
      [0, 88.664, -0.3, 15.3016, 0.0545, 0.7368, 0.7795],
      [3, 23.4958, -0.3894, 86.3122, 6.1405, 0.7209, 0.5939],
      [2, 32.4381, -0.3, 83.8107, 3.5671, 0.7478, 0.6696],
      [2, 71.3547, -0.3, -56.1614, 0.2477, 0.9746, 0.8029],
      [2, 87.6269, -0.3, -20.111, 0.2623, 0.7241, 0.7048],
      [4, -56.4311, -0.3, 72.4471, 4.7141, 1.141, 1.1106],
      [3, 76.3251, -0.3, -47.3274, 0.9916, 0.6473, 0.63],
      [2, -83.2828, -0.3, 35.7854, 0.1858, 0.6764, 0.7779],
      [2, 82.3952, -0.3, -36.1884, 1.7626, 0.6617, 0.6441],
      [3, 52.5114, -0.3, 72.7257, 6.0316, 0.6382, 0.5715],
      [3, 83.169, -0.3, -34.3767, 0.6718, 0.6331, 0.7281],
      [1, -45.4275, -0.3, 77.5004, 4.699, 0.6385, 0.5718],
      [0, -85.9414, -0.3982, 24.9641, 3.602, 0.6667, 0.5971],
      [3, 79.5218, -0.3, 42.0819, 0.2073, 0.7016, 0.6283],
      [2, -12.7422, -0.3, 88.595, 4.0192, 0.7151, 0.6403],
      [0, 89.3978, -0.3, -10.2208, 5.9885, 0.7947, 0.6547],
      [1, 80.3828, -0.3, -40.3296, 5.9881, 0.7073, 0.6334],
      [0, 85.3577, -0.3, 28.3691, 2.5349, 0.6638, 0.5944],
      [3, 85.5725, -0.3876, 26.033, 0.7185, 0.6309, 0.6141],
      [6, 15.19, -0.3, -89.8576, 5.0344, 0.8113, 0.933],
      [3, -72.2291, -0.3, -56.3842, 3.6876, 1.0936, 1.2576],
      [2, 12.2315, -0.3, 88.9912, 4.0364, 0.6414, 0.7376],
      [2, 82.4612, -0.3, 35.1178, 5.5123, 0.659, 0.6414],
      [2, -17.1415, -0.3971, 87.832, 3.6203, 0.7719, 0.6913],
      [1, -42.0555, -0.3, 79.1092, 3.8607, 0.7109, 0.5857],
      [3, 50.3796, -0.3, 74.3322, 0.9104, 0.65, 0.5821],
      [0, 13.9281, -0.3, 88.8181, 1.2995, 0.695, 0.6224],
      [3, -27.0752, -0.3, 85.6296, 5.2383, 0.7172, 0.5908],
      [4, 87.5927, -0.3, 20.4448, 0.9504, 0.649, 0.7463],
    ],
    rocks: [
      [-34.8428, -87.0283, 0.9999],
      [7.5942, -92.9525, 1.0795],
      [-88.5992, 32.0141, 1.0025],
      [-88.9778, -30.7493, 1.0227],
      [-22.5004, -89.9297, 1.1808],
      [-78.2227, -52.1897, 0.9989],
      [-44.9869, -82.245, 1.1995],
      [-58.4052, -71.6499, 1.1984],
      [23.7164, -90.5656, 1.0107],
      [-88.4841, -23.5242, 1.0005],
      [43.5248, -83.4243, 1.0553],
      [-92.8262, 12.2637, 1.0371],
      [-90.633, 20.5103, 1.0017],
      [-91.1731, -6.7627, 0.9981],
      [32.3441, -88.1355, 1.0349],
      [-81.1231, 47.3237, 0.994],
      [-83.24, 42.2591, 1.009],
      [-71.2691, -60.9126, 0.9998],
      [-83.5962, -39.9867, 1.2148],
      [-8.3551, -93.3254, 1.2462],
      [-93.4576, 7.0276, 1.0127],
      [54.0263, -76.9228, 1.004],
      [-91.9681, -19.2711, 1.0255],
      [-29.3917, -89.5473, 1.0347],
      [35.9627, -86.9347, 0.9929],
      [49.1028, -80.1732, 1.0179],
      [-77.549, 53.4901, 0.9925],
      [-80.7633, -48.1277, 0.9916],
      [-71.6647, 61.2214, 1.0051],
      [59.5634, -72.3897, 0.9996],
      [-93.5496, -11.2554, 1.0307],
      [88.664, 15.3016, 0.9342],
      [32.4381, 83.8107, 0.9369],
      [71.3547, -56.1614, 0.9937],
      [87.6269, -20.111, 0.931],
      [-56.4311, 72.4471, 1.0353],
      [76.3251, -47.3274, 0.9118],
      [-83.2828, 35.7854, 0.9191],
      [82.3952, -36.1884, 0.9154],
      [52.5114, 72.7257, 0.9095],
      [83.169, -34.3767, 0.9083],
      [-45.4275, 77.5004, 0.9096],
      [79.5218, 42.0819, 0.9254],
      [-12.7422, 88.595, 0.9288],
      [89.3978, -10.2208, 0.9487],
      [80.3828, -40.3296, 0.9268],
      [85.3577, 28.3691, 0.916],
      [15.19, -89.8576, 0.9528],
      [-72.2291, -56.3842, 1.0234],
      [12.2315, 88.9912, 0.9103],
      [82.4612, 35.1178, 0.9147],
      [-42.0555, 79.1092, 0.9277],
      [50.3796, 74.3322, 0.9125],
      [13.9281, 88.8181, 0.9238],
      [-27.0752, 85.6296, 0.9293],
      [87.5927, 20.4448, 0.9122],
    ],
    blossom: [
      [-33.8372, -85.1021, 4.6174],
      [8.7407, -90.1165, 6.5002],
      [-86.6456, 31.013, 4.6646],
      [-87.279, -29.1486, 4.9599],
      [-21.5076, -86.0553, 8.499],
      [-76.1984, -51.4247, 4.5985],
      [-44.1889, -78.1485, 8.8687],
      [-55.2824, -68.8967, 8.8466],
      [22.7084, -88.4826, 4.9175],
      [-86.2468, -22.8886, 4.9423],
      [41.576, -81.3659, 6.0235],
      [-90.4102, 13.0736, 5.4148],
      [-88.4466, 20.9692, 4.7472],
      [-88.9838, -6.0462, 4.8949],
      [30.4526, -86.458, 5.3725],
      [-79.4505, 46.0728, 4.4383],
      [-81.1824, 41.0135, 5.1109],
      [-69.4152, -59.8482, 4.5427],
      [-79.7598, -38.01, 9.1709],
      [-7.6554, -88.7722, 9.7893],
      [-91.3661, 7.8515, 4.7769],
      [52.68, -75.2158, 4.6198],
      [-89.7516, -18.4678, 5.0099],
      [-28.9331, -87.0623, 5.3697],
      [35.9887, -84.8233, 4.487],
      [48.1442, -77.8777, 5.2863],
      [-75.9878, 52.0087, 4.5734],
      [-78.7437, -47.409, 4.5554],
      [-69.5019, 60.7315, 4.7123],
      [58.0917, -70.5992, 4.9251],
      [-91.1745, -10.897, 5.1042],
      [89.5496, 15.2533, 1.8846],
      [24.3002, 86.4278, 1.727],
      [31.6327, 84.1756, 1.8789],
      [72.4719, -56.4439, 2.4488],
      [88.4538, -20.333, 1.8195],
      [-56.4285, 73.9383, 3.1688],
      [76.7245, -47.938, 1.5506],
      [-82.4968, 35.6376, 1.6995],
      [82.246, -36.9565, 1.6627],
      [53.2081, 72.9048, 1.5288],
      [83.7277, -34.8209, 1.5167],
      [-45.4369, 78.2008, 1.4884],
      [-86.6604, 25.3207, 1.7054],
      [80.2959, 41.9191, 1.6808],
      [-13.2825, 89.2453, 1.7967],
      [90.3131, -9.943, 2.0327],
      [81.1251, -40.104, 1.6487],
      [84.7012, 27.9136, 1.6979],
      [86.1079, 25.5648, 1.5114],
      [15.5345, -88.8252, 2.3128],
      [-73.2826, -55.744, 2.6197],
      [11.757, 89.5827, 1.6115],
      [83.0201, 35.6607, 1.6557],
      [-17.9517, 88.2524, 1.9396],
      [-42.6422, 79.6229, 1.6572],
      [50.8291, 73.7535, 1.5571],
      [14.1523, 88.0121, 1.7778],
      [-26.6694, 86.3289, 1.718],
      [88.0858, 19.7547, 1.8024],
    ],
  };
let ve;
async function Wn() {
  if (!(!q2('daohoa') || typeof Image > 'u' || ve))
    try {
      const { loadMoonGarden: t } = await c2(
        async () => {
          const { loadMoonGarden: n } = await import('./moonGarden-C2b7wT8c.js');
          return { loadMoonGarden: n };
        },
        __vite__mapDeps([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]),
      );
      ve = await t();
    } catch (t) {
      console.warn('Peach blossom materials unavailable. Using the original garden.', t);
    }
}
const e0 = I2.daohoa,
  O0 = Math.PI * 2,
  A0 = le,
  _0 = Math.PI / 2,
  { RT: G0, RP0: Wt, RP1: oa, RG0: S0, RG1: k0, RSH: xe, LW: L0, SLAB: yt, OUT: Nn, P: Ye } = wa,
  { mat4: f0, matBetween: N1, boxGeo: V, mergeGeos: lt, Batch: Jt, clamp: R1, segDist: Rn } = Q2,
  q1 = ['low', 'mid', 'high'],
  I0 = 0.9,
  aa = i1.map((t) => t.col),
  qn = [3108816, 9075290, 4173391, 7327912, 14829116, 13214554, 10471142, 15921906],
  na = { jade: 4182927, red: 15684936, amber: 15775034 },
  ot = (() => {
    const t = Math.hypot(22, 26, 22);
    return [22 / t, 26 / t, 22 / t];
  })(),
  Bn = [-20, 35, 12],
  N = {
    marble: 16772044,
    marble2: 14791564,
    marbleDark: 9988180,
    stone: 14398874,
    stoneDark: 6571067,
    rock: 10327434,
    rockDark: 7301472,
    lacquer: 12930100,
    lacquerDark: 7547166,
    tile: 8732730,
    tileDark: 4531763,
    gold: 15842406,
    bronze: 10517056,
    wood: 9067064,
    woodDark: 5913126,
    woodLight: 12094042,
    plank: 8540743,
    cloth: 15918796,
    paper: 16050898,
    hull: 2761256,
    hullDark: 1380887,
    sail: 2237486,
    water: 3981528,
    waterDeep: 2068408,
    leaf: 5216840,
    leafDark: 3108408,
    moss: 8367690,
  },
  jn = `
attribute float aCell;
attribute float aBill;
varying vec2 vUv;
varying float vBill;
#include <common>
#include <fog_pars_vertex>
void main() {
	vec3 c = ( instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
	float s = length( instanceMatrix[ 0 ].xyz );
	vec4 mvPosition;
	if ( aBill > 0.5 ) { mvPosition = modelViewMatrix * vec4( c, 1.0 ); mvPosition.xy += position.xy * s; }
	else mvPosition = modelViewMatrix * vec4( c + vec3( position.x, 0.0, - position.y ) * s, 1.0 );
	vUv = vec2( ( uv.x + aCell ) / 8.0, uv.y );
	vBill = aBill;
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}`,
  Hn = `
uniform sampler2D map;
varying vec2 vUv;
varying float vBill;
#include <common>
#include <fog_pars_fragment>
void main() {
	vec4 t = texture2D( map, vUv );
	float a = t.a * ( vBill > 0.5 ? 1.0 : 0.72 );
	if ( a < 0.02 ) discard;
	gl_FragColor = vec4( t.rgb * ( vBill > 0.5 ? 1.15 : 1.0 ), a );
	#include <fog_fragment>
}`,
  sa = L0;
function Un(t = [], n = []) {
  const a = [],
    e = [];
  e0.LANES.forEach((o, r) => {
    for (let s = 0; s < e0.GATES.length; s++) e.push(e0.ROUTES[r][s]);
  });
  const l = [
    ...e0.KING_SPOTS.map((o) => ({ what: `keeper ${o.type}`, x: o.x, z: o.z, r: o.r })),
    ...e0.CAMPS.map((o) => ({ what: `lair ${o.id}`, x: o.x, z: o.z, r: o.r })),
    ...e0.SHOPS.map((o) => ({ what: `shop ${o.id}`, x: o.x, z: o.z, r: 0.45 })),
    { what: 'hero spawn', x: e0.HERO_SPAWN.x, z: e0.HERO_SPAWN.z, r: e0.HERO_SPAWN.r + 1 },
    ...Object.entries(e0.NPC_SPOTS).map(([o, [r, s]]) => ({ what: `npc ${o}`, x: r, z: s, r: 1.2 })),
    ...e0.LANES.map((o, r) => ({ what: `landing ${o.id}`, x: o.pts[0][0], z: o.pts[0][1], r: 3 })),
  ];
  return (
    t.forEach((o, r) => {
      for (const f of e)
        for (let u = 0; u < f.length - 1; u++) {
          const p = Rn(o.x, o.z, f[u][0], f[u][1], f[u + 1][0], f[u + 1][1]) - o.r;
          if (p < sa - 1e-6) {
            a.push({
              what: 'collider on a road',
              kind: 'circle',
              index: r,
              shape: [o.x, o.z, o.r],
              dist: +p.toFixed(3),
              need: sa,
            });
            return;
          }
        }
      for (const f of l) {
        const u = Math.hypot(o.x - f.x, o.z - f.z) - o.r;
        if (u < f.r) {
          a.push({
            what: `collider in ${f.what}`,
            kind: 'circle',
            index: r,
            shape: [o.x, o.z, o.r],
            dist: +u.toFixed(3),
            need: f.r,
          });
          return;
        }
      }
      const s = e0.BOUNDS;
      (o.x < s.minX || o.x > s.maxX || o.z < s.minZ || o.z > s.maxZ) &&
        a.push({ what: 'collider beyond the bounds', kind: 'circle', index: r, shape: [o.x, o.z, o.r] });
    }),
    {
      violations: a,
      checked: {
        circles: t.length,
        boxes: n.length,
        lanes: e0.LANES.length,
        gateRoutes: e.length,
        zones: l.length,
        shops: e0.SHOPS.length,
      },
    }
  );
}
function $n(t, n = {}) {
  return ze(qa(t, n));
}
function* qa(t, n = {}) {
  var Fo;
  const a = new Mt();
  ((a.name = 'daohoa'), t.add(a));
  const e = ve == null ? void 0 : ve(a),
    l = d0(20261119);
  let o = q1.includes(n.tier) ? n.tier : 'high';
  const r = [];
  function* s(i, m, g = !1) {
    if (
      (i.built[m] || ((i.built[m] = yield* i.make(m)), (i.built[m].visible = !1), i.parent.add(i.built[m])),
      !g)
    )
      for (const M in i.built) i.built[M].visible = M === m;
  }
  const f = [],
    u = { vc: V0(16777215, { vertexColors: !0 }), plain: V0(16777215) },
    p = new K0({ vertexColors: !0, color: new b0(1.6, 1.6, 1.6) }),
    d = Sn(),
    c = new K0({
      map: d,
      vertexColors: !0,
      transparent: !0,
      blending: pe,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    h = new Jt(void 0, ot),
    w = new Jt(),
    v = new Jt('0');
  ((w.liteCell = '0'), (h.lowCell = 'all'));
  const P = (i, m, g = u.vc) => {
      const M = (I, _, R, B = {}) => i.add(I, g, { pos: R, color: _, ...B });
      return (
        (M.f = (I, _, R, B = {}) => i.add(I, g, { pos: R, faceColor: _, flat: !0, ...B })),
        (M.stick = (I, _, R, B, k = {}) =>
          i.add(Sa(R, k.r1 ?? R, k.seg ?? 6), g, {
            matrix: N1(I, _),
            color: B,
            outline: k.outline ?? (R > 0.06 ? K : !1),
            cast: k.cast,
            min: k.min,
            parent: k.parent,
          })),
        (M.lamp = (I, _, R = {}) =>
          m.push({
            g: I,
            m: (R.matrix ? R.matrix.clone() : f0(R.pos, R.rot, R.scale)).premultiply(R.parent || new ct()),
            c: new b0(...(Array.isArray(_) ? _ : new b0(_).toArray())),
          })),
        (M.B = i),
        M
      );
    },
    y = [],
    x = [],
    C = [],
    D = Ia(),
    b = P(h, y),
    A = P(w, x),
    T = P(v, []),
    G = V0(16777215, { vertexColors: !0 }),
    U = new Jt(),
    X = new Jt(void 0, ot);
  ((U.liteCell = '0'), (X.lowCell = 'all'));
  const H = P(U, x, G),
    $ = P(X, y, G),
    o0 = 6.5,
    l0 = { uSeeF: { value: new U0(0, -100, 0) }, uSeeR: { value: o0 } },
    u0 = { value: G1 === 'ring' ? 0 : 2.6 },
    c0 = { value: new U0() },
    a0 = new U0(),
    M0 = (i, m, g = l0.uSeeR) => {
      const M = i.onBeforeCompile,
        I = G1 === 'soft';
      (I && ((i.transparent = !0), (i.forceSinglePass = !0)),
        (i.onBeforeCompile = (_, R) => {
          if (
            (M.call(i, _, R),
            Object.assign(_.uniforms, { uSeeF: l0.uSeeF, uSeeR: g, uStage: c0 }),
            (_.vertexShader = _.vertexShader
              .replace(
                '#include <common>',
                `#include <common>
varying vec3 vSeeW;`,
              )
              .replace(
                '#include <project_vertex>',
                `#include <project_vertex>
	vSeeW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;`,
              )),
            (_.fragmentShader = _.fragmentShader.replace(
              '#include <common>',
              `#include <common>
varying vec3 vSeeW;
uniform vec3 uSeeF;
uniform float uSeeR;
uniform vec3 uStage;`,
            )),
            I)
          ) {
            _.fragmentShader = _.fragmentShader
              .replace(
                '#include <clipping_planes_fragment>',
                `#include <clipping_planes_fragment>
          float visibility = 1.;
          if (uStage.z > 0. && vSeeW.y > .03) {
            visibility = smoothstep(uStage.z * .78, uStage.z, distance(vSeeW.xz, uStage.xy));
          } else if (uSeeR > .01 && vSeeW.y > .08) {
            vec3 ray = cameraPosition - uSeeF;
            vec3 offset = vSeeW - uSeeF;
            float t = dot(offset, ray) / dot(ray, ray);
            if (t > 0.) {
              vec2 xy = (mat3(viewMatrix) * (offset - t * ray)).xy;
              float radius = min(4.65, uSeeR) * max(.12, 1. - t);
              float r = length(xy * vec2(1., 1.23)) / radius;
              float front = smoothstep(.02, .42, t * length(ray));
              float trunk = smoothstep(.08, .85, vSeeW.y);
              visibility -= front * trunk * (1. - smoothstep(.41, 1., r));
              visibility *= visibility;
            }
          }
          if (visibility < .003) discard;`,
              )
              .replace(
                '#include <opaque_fragment>',
                `#include <opaque_fragment>
 gl_FragColor.a = visibility;`,
              );
            return;
          }
          _.fragmentShader = _.fragmentShader
            .replace(
              '#include <common>',
              `#include <common>
const float SEE_B[ 16 ] = float[ 16 ]( 0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5. );`,
            )
            .replace(
              '#include <clipping_planes_fragment>',
              `#include <clipping_planes_fragment>
	{
		vec3 sv = cameraPosition - uSeeF, sd = vSeeW - uSeeF;
		float st = dot( sd, sv ) / dot( sv, sv );
		float k = 0.0;
		if ( uStage.z > 0.0 && vSeeW.y > 0.03 ) {
			k = 1.0 - smoothstep( uStage.z * 0.78, uStage.z, distance( vSeeW.xz, uStage.xy ) );
		} else if ( uSeeR > 0.001 && st > 0.0 && vSeeW.y > 1.4 ) {
			k = 0.88 * ( 1.0 - smoothstep( uSeeR * 0.55, uSeeR, length( sd - sv * st ) ) );
		}
		if ( k > 0.0 ) {
			vec2 sq = mod( floor( gl_FragCoord.xy ), 4.0 );
			if ( k > ( SEE_B[ int( sq.y * 4.0 + sq.x ) ] + 0.5 ) / 16.0 ) discard;
		}
	}`,
            );
        }),
        (i.customProgramCacheKey = () => (I ? m + '-soft' : m)));
    },
    r0 = (i, m, g, M) =>
      C.push({ g: new gt(g * 2, g * 2), m: f0([i, 0.06, m], [-Math.PI / 2, 0, 0]), c: new b0(...M) }),
    E0 = (i, m, g = 0, M = 0) => {
      const [I, _] = Ye(i, m);
      return f0([I + g * Math.cos(i), M, _ + g * Math.sin(i)], [0, -i, 0]);
    },
    D0 = (i, m, g) => {
      const M = i.elements;
      return [M[12] + M[0] * m - M[8] * g, M[14] + M[2] * m - M[10] * g];
    },
    ft = [],
    ie = [],
    qt = [],
    Q0 = [],
    dt = [],
    h0 = (i, m, g) => ft.push({ x: +i.toFixed(3), z: +m.toFixed(3), r: g }),
    c1 = [],
    K1 = (i, m, g, M) => {
      (c1.push([i, m, g, M, l() * 10]), r0(i, g, 2.4 * M + 1, [1, 0.55, 0.2]));
    };
  yield;
  const At = new Mt();
  ((At.name = 'terrace-foreground'), a.add(At));
  const Ae = new Jt('terrace', ot),
    J1 = P(Ae, y),
    Ie = e0.GATES.findIndex((i) => i.id === 's'),
    Te = Yo('daohoa'),
    Q1 = ([i, , m], g) =>
      Math.abs((i - Te.x) * Math.cos(Te.facing) - (m - Te.z) * Math.sin(Te.facing)) < g + 1.5;
  {
    const i = new Y(G0, G0 + 0.25, I0, 96, 1, !0);
    (yield* Ca(),
      h.add(i, V0(16777215, { map: tn() }), { pos: [0, I0 / 2, 0], outline: K, cast: !1, chunk: 'terrace' }),
      b(new Y(G0 + 0.5, G0 + 0.6, 0.16, 96, 1, !0), N.stoneDark, [0, 0.08, 0], {
        outline: !1,
        cast: !1,
        chunk: 'terrace',
      }),
      b(new Ot(G0 - 0.05, Wt + 0.25, 96, 1).rotateX(-Math.PI / 2), j.seam, [0, 0.012, 0], {
        outline: !1,
        cast: !1,
        chunk: 'terrace',
      }),
      b(new x0(G0 - 0.12, 0.2, 4, 72), N.marble, [0, I0 + 0.02, 0], {
        rot: [Math.PI / 2, 0, 0],
        outline: K,
        cast: !1,
        chunk: 'terrace',
      }),
      b(new Ot(G0 - 0.65, G0, 96, 1).rotateX(-Math.PI / 2), j.blush, [0, I0 + 0.008, 0], {
        outline: !1,
        cast: !1,
        chunk: 'terrace',
      }));
    for (let M = 0; M < 48; M++) {
      const I = (M / 48) * O0,
        _ = Math.sin(I) * (G0 + 0.14),
        R = -Math.cos(I) * (G0 + 0.14);
      b(V(0.34, I0 - 0.1, 0.16), N.marble, [_, I0 / 2, R], {
        rot: [0, -I, 0],
        outline: !1,
        cast: !1,
        chunk: 'terrace',
        min: 'mid',
      });
    }
    const m = [[], [], [], []];
    for (let M = 0; M < 64; M++) {
      const I = ((M + 0.5) / 64) * O0;
      Math.abs(_2(I - Math.round(I / _0) * _0)) < 0.11 ||
        m[Math.floor(I / _0)].push({
          p: [Math.sin(I) * (G0 - 0.25), I0, -Math.cos(I) * (G0 - 0.25)],
          r: [0, -I, 0],
        });
    }
    const g = lt([
      { g: V(0.22, 0.62, 0.22), m: f0([0, 0.31, 0]), c: N.marble },
      { g: V(0.32, 0.09, 0.32), m: f0([0, 0.6, 0]), c: N.tileDark },
      { g: V(0.29, 0.07, 0.29), m: f0([0, 0.68, 0]), c: N.gold },
      { g: new w0(0.14, 6, 4), m: f0([0, 0.79, 0], null, [1, 1.31, 1]), c: 16158387 },
    ]);
    for (let M = 0; M < 4; M++) {
      const I = M === Ie ? J1 : b;
      (I.B.addInst(g, u.vc, m[M], { cast: !1 }),
        I.B.addLow(
          g,
          m[M].filter((B, k) => k % 2 === 0),
        ));
      const _ = M * _0 + 0.13,
        R = (M + 1) * _0 - 0.13;
      for (const [B, k] of [
        [I0 + 0.56, 0.07],
        [I0 + 0.2, 0.05],
      ])
        I(new x0(G0 - 0.25, k, 3, 16, R - _), N.marble, [0, B, 0], {
          rot: [Math.PI / 2, 0, _ - _0],
          outline: !1,
          cast: !1,
          chunk: 'terrace',
        });
    }
  }
  yield;
  const Bt = new y0(new vt(G0 - 0.6, 96).rotateX(-Math.PI / 2), V0(16777215, { map: Mn(1024, d0(77)) }));
  ((Bt.position.y = I0 + 0.01),
    (Bt.receiveShadow = !0),
    (Bt.name = 'garden'),
    n.chibiPhone && (Bt.material.defines.FIN_PAVING = 1),
    a.add(Bt),
    yield);
  const X0 = Gn(d0(4244), e == null ? void 0 : e.peach);
  yield;
  const ce = (e == null ? void 0 : e.peach.material) || Cn(),
    jt = ce.clone(),
    Ba = (e == null ? void 0 : e.peach.boughs) || l1,
    It = e == null ? void 0 : e.peach.wood,
    f1 = It == null ? void 0 : It.clone();
  (f1 && M0(f1, 'dh-peach-bark'), M0(jt, 'dh-flowering-boughs'));
  const d1 = (i) => X0.trees.map((m, g) => [m, g]).filter(([m]) => m.kind === i),
    u1 = d1('old'),
    h1 = [...d1('young'), ...d1('spread')],
    ut = globalThis.__dhFit || null,
    p1 = ut ? (globalThis.__dhPlanting = {}) : Ln;
  if (!p1)
    throw new Error('daohoa: src/world/daohoa/planting.js is empty: node scripts/gen-planting.mjs daohoa');
  const Tt = (i, m, g) => (ut && (p1[i] = On(m, g())), p1[i].map(Ra[m].unpack));
  function m1(i, m, g) {
    for (const M of i) ((M.s[0] *= m), (M.s[2] *= m), (M.s[1] *= g), M.cr && (M.cr *= m));
    return i;
  }
  const to = X0.bushes.map((i) => i.g),
    ja = ['pale', 'deep', 'white'].map((i, m) =>
      Ba(
        [0, 1, 2].map((g) => ({
          p: [g * 0.8 + 0.28, 0.29, (g % 2) * 0.3],
          a: g % 2 ? -0.6 : 0.9,
          r: 0.72,
          lift: g % 2 ? 0.52 : -0.5,
          roll: -0.18,
          tile: (m + g) % 4,
          light: 0.95,
        })),
        i,
      ),
    ),
    De = (i, m, g, M, I) =>
      (i === H ? w : h).add(ja[m % 3], i === H ? jt : ce, {
        ...I,
        pos: g,
        rot: M,
        chunk: i === H ? '0' : 'skirt',
        outline: !1,
        cast: !1,
        receive: !1,
        min: 'high',
      });
  function eo(i, m) {
    m.forEach((g, M) => {
      (i === h && Q1(g.p, g.s) ? Ae : i).add(to[g.v], i === w ? jt : ce, {
        pos: g.p,
        rot: g.r,
        scale: g.s,
        chunk: i === w ? '0' : 'terrace',
        outline: !1,
        cast: !1,
        receive: !1,
        min: M % 3 ? 'high' : void 0,
      });
    });
  }
  const fe = (i, m, g = {}) => {
    const {
        cast: M = () => !0,
        lite: I = () => !0,
        low: _ = m.length,
        chunk: R,
        hiLo: B = () => !1,
        mat: k = u.vc,
        receive: E = !1,
        midLow: L = !1,
      } = g,
      W = (z) => Math.round(z.s[1] * X0.trees[z.v].h * 100),
      F = new Set(
        m
          .map((z, S) => [z, S])
          .sort(([z, S], [O, q]) => W(O) - W(z) || S - q)
          .slice(0, _)
          .map(([z]) => z),
      );
    for (let z = 0; z < X0.trees.length; z++) {
      const S = X0.trees[z],
        O = m.filter((Z) => Z.v === z);
      if (!O.length) continue;
      for (const Z of O) {
        const s0 = I(Z, m.indexOf(Z)),
          p0 = i === w || i === X,
          m0 = {
            pos: Z.p,
            rot: Z.r,
            scale: Z.s,
            outline: !1,
            receive: !1,
            min: F.has(Z) ? void 0 : s0 ? 'mid' : 'high',
            chunk: i === w ? '0' : i === X ? 'orchard' : R ? 'skirt' : 'terrace',
          },
          Z0 = It && B(Z);
        (i.add(Z0 === 'low' ? S.flowerLo : S.flowers, p0 ? jt : ce, { ...m0, cast: !1, lo: S.flowerLo }),
          It &&
            i.add(Z0 === 'low' ? S.low : Z0 ? S.lo : S.g, p0 ? f1 : It, {
              ...m0,
              cast: M(Z),
              receive: E,
              lo: S.low,
            }));
      }
      if (It) continue;
      for (const Z of [!0, !1]) {
        const s0 = O.filter((p0) => !!M(p0) === Z);
        for (const p0 of [!1, !0, 'low']) {
          const m0 = s0.filter((Z0) => (B(Z0) || !1) === p0);
          m0.length &&
            i.addInst(p0 === 'low' ? S.low || S.lo : p0 ? S.lo : S.g, k, m0, {
              cast: Z,
              receive: E,
              liteGeo: (L && S.low) || S.lo,
              lite: m0.filter((Z0) => F.has(Z0) || I(Z0, m.indexOf(Z0))),
              chunk: R,
            });
        }
      }
      const q = O.filter((Z) => F.has(Z));
      q.length && i.addLow(S.low || S.lo, q);
    }
  };
  {
    const i =
        ut &&
        ut.terrace(d0(515), { SH: X0, OLD: u1, WOOD: h1, TH: I0, gates: e0.GATES.slice(0, tt), plinthH: be }),
      m = Tt('terrace', 'tree', () => i.small),
      g = Tt('tufts', 'tuft', () => i.tufts),
      M = m1(m, 1.12, 1.15),
      I = (_) => Q1(_.p, X0.trees[_.v].c * _.s[0]);
    (fe(Ae, M.filter(I), { low: 8 }),
      fe(
        h,
        M.filter((_) => !I(_)),
        { low: 8 },
      ),
      eo(h, g));
  }
  (e0.GATES.slice(0, tt).forEach((i, m) => {
    const g = m === Ie ? J1 : b,
      M = f0([i.x, I0, i.z], [0, Math.PI - m * _0, 0]);
    g(new Y(1.75, 1.95, be, 8), N.marble, [0, be / 2, 0], {
      parent: M,
      outline: W0,
      rot: [0, Math.PI / 8, 0],
    });
    for (const I of [0.255, 0.58])
      g(new Y(2.01, 2.01, 0.056, 8), N.gold, [0, I, 0], {
        parent: M,
        rot: [0, Math.PI / 8, 0],
        outline: !1,
        cast: !1,
      });
    (g(new Y(1.99, 1.99, 0.26, 8), aa[m], [0, 0.42, 0], {
      parent: M,
      outline: !1,
      cast: !1,
      rot: [0, Math.PI / 8, 0],
    }),
      g(new Y(2, 2.05, 0.06, 8), N.gold, [0, 0.27, 0], {
        parent: M,
        outline: !1,
        cast: !1,
        rot: [0, Math.PI / 8, 0],
      }),
      g(new Y(1.95, 1.8, 0.16, 8), N.marble2, [0, be + 0.06, 0], {
        parent: M,
        outline: K,
        cast: !1,
        rot: [0, Math.PI / 8, 0],
      }));
  }),
    yield);
  function Ht(i, m, g = null) {
    const M = (L) => {
        const W = L.g;
        return (
          W.boundingSphere || W.computeBoundingSphere(),
          W.boundingSphere.radius * (L.m ? L.m.getMaxScaleOnAxis() : 1)
        );
      },
      I = i.filter((L) => M(L) >= 0.25),
      _ = i.filter((L) => M(L) < 0.25);
    let R = 0;
    for (const L of I) R += L.g.index ? L.g.index.count : L.g.attributes.position.count;
    const B = za(lt([...I, ..._].map((L) => ({ ...L, flat: !!L.f }))), 0.02, !0, R, g),
      k = ae(V0(16777215, { vertexColors: !0 })),
      E = new y0(B, k);
    return (
      n1(E, B.userData.bodyCount, B.attributes.position.count),
      He(B),
      (E.receiveShadow = !0),
      (E.name = m),
      E
    );
  }
  const Ha = { high: 1, mid: 0.7, low: 0.5 },
    b1 = (i, m) => {
      ta(Ha[m]);
      const g = i();
      return (ta(1), m === 'high' ? g : g.map((M) => ({ ...M, g: a1(M.g) })));
    },
    _e = new Mt();
  ((_e.position.y = I0), _e.scale.setScalar(1.22), a.add(_e));
  const de = Ht(b1(ea, o), 'lady', ot);
  _e.add(de);
  const oo = { [o]: de.geometry },
    ao = (i, m) => {
      i.geometry !== m && ((i.geometry = m), (i.userData.castCount = m.userData.bodyCount));
    },
    no = (i) => oo[i] || (oo[i] = Ht(b1(ea, i), '', ot).geometry),
    so = [no];
  f.push((i) => ao(de, no(i)));
  const Ut = [];
  for (const [i, m] of e0.GATES.slice(0, tt).entries()) {
    yield;
    const g = new Mt();
    (g.position.set(m.x, I0 + be + 0.14, m.z), (g.rotation.y = Math.PI - i * _0), (i === Ie ? At : a).add(g));
    const M = new Mt();
    g.add(M);
    const I = Math.PI - i * _0,
      _ = [Math.cos(I) * ot[0] - Math.sin(I) * ot[2], ot[1], Math.sin(I) * ot[0] + Math.cos(I) * ot[2]],
      R = {},
      B = {},
      k = (O) => R[O] || (R[O] = b1(() => In(i), O)),
      E = Ht(k(o), 'statue-' + i1[i].name, _);
    (M.add(E), M0(E.material, 'dh-see-statue', u0), (B[o] = { upright: E.geometry, whole: null }));
    let L = !1;
    const W = (O) => {
      const q = B[O] || (B[O] = { upright: Ht(k(O), '', _).geometry, whole: null });
      return L ? q.whole || (q.whole = Ht(k(O), '').geometry) : q.upright;
    };
    so.push(W);
    const F = () => ao(E, W(o)),
      z = (O) => {
        ((L = O), F());
      };
    (f.push(F), E.scale.setScalar(i === 1 || i === 3 ? 0.95 : 1));
    const S = Ht(Tn(i, d0(90 + i)), 'rubble-' + i);
    ((S.visible = !1),
      g.add(S),
      (S.castShadow = !1),
      (S.onBeforeShadow = S.onAfterShadow = () => {}),
      (S.position.y = -1.1400000000000001),
      Ut.push({ base: g, pivot: M, body: E, rub: S, hit: 0, stage: -1, fall: 0, k: i, outline: z }));
  }
  const ht = new me(
    new gt(1, 1).rotateX(-Math.PI / 2),
    new K0({ map: kn(), transparent: !0, blending: pe, depthWrite: !1 }),
    5,
  );
  ((ht.name = 'halos'),
    (ht.renderOrder = 2),
    e0.GATES.forEach((i, m) => {
      const g = m === tt ? 7.2 : 5.6;
      (ht.setMatrixAt(m, f0([i.x, I0 + 0.04, i.z], null, [g, 1, g])), ht.setColorAt(m, new b0(1, 1, 1)));
    }),
    a.add(ht),
    yield);
  const B0 = new Mt();
  ((B0.name = 'grove'), a.add(B0));
  const Ua = Ze.map((i) => Ma[Ve[i]]),
    lo = ut && ut.plant(d0(8080), X0),
    x1 = {
      trees: m1(
        Tt('wood', 'wood', () => lo.trees),
        1.16,
        1.18,
      ),
      bushes: Tt('shrubs', 'shrub', () => lo.bushes),
    },
    $t = new y0(
      new Ot(S0 - 0.4, k0 + 0.4, 160, 1).rotateX(-Math.PI / 2),
      V0(16777215, {
        map: yield* xn(
          Math.max(1024, Math.min(4096, +n.groundPx || 2048)) >= 4096 ? 3072 : 2048,
          d0(31),
          Ua,
          x1.trees.map((i) => [i.p[0], i.p[2], i.cr]),
        ),
      }),
    );
  (($t.receiveShadow = !0),
    ($t.name = 'grove-floor'),
    ($t.position.y = 0.002),
    n.chibiPhone && ($t.material.defines.FIN_PAVING = 1),
    B0.add($t),
    yield,
    fe(w, x1.trees, {
      cast: () => !1,
      low: e ? 56 : 32,
      midLow: !0,
      hiLo: (i) => (i.round === 5 ? 'low' : X0.trees[i.v].kind !== 'grand'),
      lite: (i, m) => (i.round < 3 ? (i.round < 2 && i.h >= 2.8) || m % 4 === 0 : m % 8 === 0),
    }),
    eo(w, x1.bushes));
  const w1 = d0(309),
    Ft = new ca(1);
  Ft.setAttribute('normal', Ft.attributes.position.clone());
  const ro = new Y(0.058, 0.058, 1, 4, 1, !0),
    io = (i) => (m, g, M, I, _, R, B, k) => {
      const E = Qt(Math.floor(m * 1.7), Math.floor(M * 1.7) + Math.floor(g * 3) * 131, i),
        L = Y1(m * 0.35, M * 0.35, i);
      (k.set(_ > 0.3 && E < 0.09 ? 11907674 : L > 0.5 ? 9805906 : 6453045),
        _ < 0.2 && k.multiplyScalar(0.82 + 0.1 * L));
    },
    co = (() => {
      const i = new y2(),
        m = [
          [-1.7, 0],
          [-1.45, 0.12],
          [-1, 0.36],
          [-0.5, 0.66],
          [0, 0.95],
          [0.5, 0.66],
          [1, 0.36],
          [1.45, 0.12],
          [1.7, 0],
          [1.4, -0.02],
          [0, 0.72],
          [-1.4, -0.02],
        ];
      i.moveTo(m[0][0], m[0][1]);
      for (const [M, I] of m.slice(1)) i.lineTo(M, I);
      const g = new g2(i, { depth: 1, bevelEnabled: !1 });
      return (g.rotateY(Math.PI / 2), g.translate(-0.5, 0, 0), g);
    })(),
    fo = [];
  Ze.forEach((i, m) => {
    const g = Ve[i],
      M = na[g],
      I = f0([0, 0, 0], [0, -m * A0, 0]),
      _ = (S) => ({ parent: I, ...S }),
      R = new b0(M),
      B = [Math.min(1.5, R.r * 1.3 + 0.15), Math.min(1.5, R.g * 1.3 + 0.15), Math.min(1.5, R.b * 1.3 + 0.15)],
      k = (S0 + k0) / 2,
      E = k0 - S0 - 2.2;
    for (const S of [-1, 1]) {
      (A.f(
        new zt(0.8, 0.75, E, 1, 1, 8),
        io(m * 7 + (S + 1)),
        [S * (L0 + 0.5), 0.375, -(k - 0.6)],
        _({ outline: K, cast: !0 }),
      ),
        A.f(
          new Y(0.4, 0.4, E, 4, 24, !0, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).scale(1, 0.55, 1),
          io(m * 13 + S + 5),
          [S * (L0 + 0.5), 0.75, -(k - 0.6)],
          _({ outline: !1, cast: !1 }),
        ));
      for (let O = 0; O < 15; O++) {
        const q = -(S0 + 1 + w1() * (k0 - S0 - 3)),
          Z = S * (L0 + 0.43 + w1() * 0.3),
          s0 = 0.26 + w1() * 0.29;
        w.add(
          to[O % 3],
          jt,
          _({
            pos: [Z, 1.03, q],
            scale: [s0, s0, s0 * 1.32],
            rot: [0, q, 0],
            chunk: '0',
            cast: !1,
            receive: !1,
            outline: !1,
            min: 'mid',
          }),
        );
      }
      for (let O = S0 + 4; O < k0 - 3; O += 8)
        (A(V(0.34, 0.9, 0.34), N.marble, [S * (L0 + 0.5), 1, -O], _({ outline: K, cast: !1 })),
          A(
            new J0(0.36, 0.26, 4),
            N.tile,
            [S * (L0 + 0.5), 1.88, -O],
            _({ rot: [0, Math.PI / 4, 0], outline: !1, cast: !1 }),
          ),
          A.lamp(V(0.28, 0.32, 0.28), B, { pos: [S * (L0 + 0.5), 1.6, -O], parent: I }));
    }
    for (const S of [-1, 1]) {
      const O = S * (L0 + 0.55),
        q = -(S0 + 0.5);
      (A(new Y(0.42, 0.5, 0.3, 8), N.stone, [O, 0.15, q], _({ outline: K, cast: !1 })),
        A(new Y(0.16, 0.2, 1.3, 8), N.marble, [O, 0.95, q], _({ outline: K })),
        A(V(0.7, 0.12, 0.7), N.marble2, [O, 1.65, q], _({ outline: !1, cast: !1 })),
        A.lamp(V(0.5, 0.5, 0.5), B, { pos: [O, 1.97, q], parent: I }));
      for (const Z of [-0.23, 0.23])
        for (const s0 of [-0.23, 0.23])
          A(V(0.057, 0.54, 0.057), N.woodDark, [O + Z, 1.97, q + s0], _({ cast: !1, outline: !1 }));
      (A(V(0.71, 0.06, 0.71), N.gold, [O, 2.21, q], _({ cast: !1, outline: !1 })),
        A(new J0(0.62, 0.42, 4), N.tile, [O, 2.43, q], _({ rot: [0, Math.PI / 4, 0], outline: K })),
        A(new w0(0.1, 6, 5), N.gold, [O, 2.7, q], _({ outline: !1, cast: !1 })));
    }
    const L = -(k0 - 0.9),
      W = L0 + 0.55,
      F = f0([0, 0, L]).premultiply(I),
      z = (S) => ({ parent: F, ...S });
    e == null || e.dressArch(H, F, N);
    for (const S of [-1, 1]) {
      (H(V(1.25, 0.75, 1.25), N.marble2, [S * W, 0.375, 0], z({ outline: K })),
        H(new Y(0.34, 0.38, 5.4, 12), N.lacquer, [S * W, 3.45, 0], z({ outline: W0 })),
        H(
          new x0(0.4, 0.06, 4, 12),
          N.gold,
          [S * W, 5, 0],
          z({ rot: [Math.PI / 2, 0, 0], outline: !1, cast: !1 }),
        ));
      for (const O of [-1, 1])
        H(
          V(0.14, 1.3, 0.75),
          N.lacquer,
          [S * W, 1.4, O * 0.55],
          z({ rot: [O * 0.45, 0, 0], outline: !1, cast: !1, min: 'mid' }),
        );
    }
    (H(V(2 * W + 1.1, 0.42, 0.5), N.lacquer, [0, 4.55, 0], z({ outline: K })),
      H(V(2 * W + 2, 0.55, 0.62), N.tileDark, [0, 5.6, 0], z({ outline: K })),
      H(V(2 * W + 2.02, 0.08, 0.64), N.gold, [0, 5.4, 0], z({ outline: !1, cast: !1 })),
      H(V(2 * W + 2.02, 0.08, 0.64), N.gold, [0, 5.8, 0], z({ outline: !1, cast: !1 })),
      H(V(2.4, 0.62, 0.3), N.lacquerDark, [0, 5.07, 0], z({ outline: !1, cast: !1 })));
    for (const S of [-1, 1])
      fo.push({
        g: new gt(1.4, 1.4),
        m: f0([0, 5.1, S * 0.36], [0, S > 0 ? 0 : Math.PI, 0], [1, 1, 1]).premultiply(F),
        j: m,
      });
    H(co, N.tile, [0, 5.88, 0], z({ scale: [2 * W + 3.6, 1.15, 1], outline: W0 }));
    for (const S of [-1, 1]) {
      (H(V(9.74, 0.09, 0.12), N.gold, [0, 6.025, S * 1.69], z({ outline: !1, cast: !1 })),
        H(V(9.78, 0.13, 0.17), N.tileDark, [0, 5.95, S * 1.66], z({ outline: !1, cast: !1 })));
      for (let O = -14; O <= 14; O++) {
        const q = O * 0.34;
        H(
          ro,
          O % 3 ? 11755847 : 9980727,
          null,
          z({ matrix: N1([q, 7.02, 0], [q, 6.04, S * 1.72]), cast: !1, min: 'mid', outline: !1 }),
        );
      }
      for (const O of [0.83, 1.04, 4.24, 5.24])
        H(new Y(0.401, 0.401, 0.11, 10), N.gold, [S * W, O, 0], z({ cast: !1, outline: !1 }));
    }
    H(V(2 * W + 3, 0.22, 0.26), N.tileDark, [0, 6.98, 0], z({ outline: K }));
    for (const S of [-1, 1])
      De(H, m + (S > 0 ? 1 : 0), [S * (W + 1.8), 6.43, S * 1.15], [0, S > 0 ? Math.PI : 0, 0.1], z({}));
    for (const S of [-1, 1]) {
      (H(
        new J0(0.16, 0.7, 5),
        N.gold,
        [S * (W + 1.75), 6.1, 0],
        z({ rot: [0, 0, S * -1.1], outline: !1, cast: !1 }),
      ),
        H(
          new x0(0.28, 0.08, 5, 10, Math.PI * 1.4),
          N.gold,
          [S * (W + 1.25), 7.25, 0],
          z({ rot: [0, 0, S > 0 ? 0.3 : 1.1], outline: !1, cast: !1 }),
        ),
        H.stick([S * 2.1, 4.35, 0], [S * 2.1, 3.95, 0], 0.02, 2759188, { parent: F, outline: !1, cast: !1 }),
        A.lamp(new w0(0.38, 10, 6), B, { pos: [S * 2.1, 3.57, 0], scale: [1, 1.19, 1], parent: F }));
      for (const O of [3.21, 3.92])
        H(new Y(0.23, 0.23, 0.09, 8), N.tileDark, [S * 2.1, O, 0], z({ outline: !1, cast: !1 }));
      (H(new Y(0.033, 0.08, 0.41, 5), N.lacquer, [S * 2.1, 2.96, 0], z({ outline: !1, cast: !1 })),
        H(new Y(0.18, 0.22, 0.08, 8), N.gold, [S * 2.1, 3.94, 0], z({ outline: !1, cast: !1 })));
    }
    if (i === 'do') {
      for (const S of [-1, 1]) {
        H(V(W - 0.35, 3.9, 0.22), 7027234, [(S * (W - 0.35)) / 2, 2.05, 0], z({ outline: K }));
        for (let O = 0; O < 4; O++)
          for (let q = 0; q < 3; q++)
            H(
              new w0(0.08, 5, 4),
              N.gold,
              [S * (0.5 + q * 1), 0.8 + O * 0.9, 0.14],
              z({ outline: !1, cast: !1, min: 'mid' }),
            );
      }
      (H(V(2 * W + 0.6, 0.36, 0.3), N.woodDark, [0, 2.2, 0.28], z({ outline: K })),
        H(V(2 * W + 0.6, 0.36, 0.3), N.woodDark, [0, 2.2, -0.28], z({ outline: K })));
    }
  });
  const $a = new gt(1, 1).rotateX(-Math.PI / 2),
    uo = [];
  for (let i = 0; i < 8; i++)
    for (const m of [-1, 1])
      for (const g of [S0 + 0.5, S0 + 4, S0 + 12, S0 + 20, k0 - 1]) {
        const M = g === S0 + 0.5 || g === k0 - 1 ? 5 : 3.6,
          I = E0(i * A0, g, m * (M === 5 ? 2.45 : L0 + 0.4), 0.125);
        uo.push({ g: $a, m: I.scale(new U0(M, 1, M)), c: new b0(0.58, 0.26, 0.08) });
      }
  const M1 = new y0(lt(uo), c);
  ((M1.name = 'lantern-light'), (M1.renderOrder = 2), B0.add(M1));
  const ho = gn(),
    po = new K0({ map: ho, transparent: !0, alphaTest: 0.3 });
  {
    const i = fo.map((g) => {
        const M = g.g.clone(),
          I = M.attributes.uv;
        for (let _ = 0; _ < I.count; _++) I.setX(_, (I.getX(_) + g.j) / 8);
        return { g: M, m: g.m, c: 16777215 };
      }),
      m = new y0(lt(i), po);
    ((m.name = 'plaques'), (m.matrixAutoUpdate = !1), B0.add(m));
  }
  const Ge = (() => {
      const i = Ze.map((m, g) => ({
        g: new gt(2 * L0, k0 - S0 - 0.8).rotateX(-Math.PI / 2),
        m: f0([0, 0, 0], [0, -g * A0, 0]).multiply(f0([0, 0.11, -(S0 + k0) / 2])),
        c: na[Ve[m]],
      }));
      return lt(i);
    })(),
    Xt = Float32Array.from(Ge.attributes.color.array),
    ue = new y0(
      Ge,
      new K0({ map: vn(), vertexColors: !0, transparent: !0, depthWrite: !1, blending: pe, opacity: 0.55 }),
    );
  ((ue.name = 'lane-light'), (ue.renderOrder = 1), (ue.matrixAutoUpdate = !1), B0.add(ue));
  const mo = Ge.attributes.position.count / 8;
  yield;
  const pt = new Mt();
  ((pt.name = 'ring'), a.add(pt));
  const Yt = new y0(
    new Ot(Wt - 0.1, oa + 0.25, 128, 1).rotateX(-Math.PI / 2),
    V0(16777215, { map: wn(2048, d0(55)) }),
  );
  ((Yt.receiveShadow = !0),
    (Yt.name = 'ring-floor'),
    (Yt.position.y = 0.006),
    n.chibiPhone && (Yt.material.defines.FIN_PAVING = 1),
    pt.add(Yt),
    T(new x0(Wt + 0.05, 0.12, 4, 96), j.blush, [0, 0.03, 0], {
      rot: [Math.PI / 2, 0, 0],
      outline: !1,
      cast: !1,
    }),
    yield);
  const bo = yn(d0(99)),
    xo = (() => {
      const i = new zt(2 * L0 - 0.2, 0.5, yt - 0.25),
        m = i.attributes.position.count,
        g = new Float32Array(m);
      for (let M = 0; M < m; M++) g[M] = i.attributes.normal.getY(M) > 0.5 ? 1 : 0;
      return (i.setAttribute('aTop', new it(g, 1)), i);
    })(),
    Ee = V0(16777215, { map: bo });
  ((Ee.onBeforeCompile = (i) => {
    i.vertexShader = i.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aTop;
attribute float aCell;`,
      )
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
	vMapUv.x = ( vMapUv.x + mix( 8.0, aCell, aTop ) ) / 9.0;`,
      );
  }),
    (Ee.customProgramCacheKey = () => 'dh-slab'));
  const Dt = new me(xo, Ee, 32);
  ((Dt.name = 'slabs'), (Dt.castShadow = !0), (Dt.receiveShadow = !0));
  const wo = new Float32Array(32),
    mt = [];
  for (let i = 0; i < 8; i++)
    for (let m = 0; m < 4; m++) ((wo[mt.length] = (i + m * 3) % 8), mt.push({ d: i, i: m, a: 0, r: 0 }));
  (xo.setAttribute('aCell', new _1(wo, 1)), a.add(Dt));
  const Zt = new ct(),
    Oe = new U0(),
    bt = new ia(),
    st = new U0(1, 1, 1),
    Mo = new ra(),
    y1 = new b0();
  function yo() {
    (mt.forEach((i, m) => {
      const g = i.r > k0 ? i.r - 4 * yt : i.r,
        [M, I] = Ye(i.a, g),
        _ = Math.max(R1((g - (k0 - yt / 2)) / 4, 0, 1), R1((Wt + yt / 2 - g) / 4, 0, 1));
      (Oe.set(M, -0.19 - 0.95 * _ * _, I),
        bt.setFromAxisAngle(e1, -i.a),
        Dt.setMatrixAt(m, Zt.compose(Oe, bt, st)));
    }),
      (Dt.instanceMatrix.needsUpdate = !0),
      Dt.computeBoundingSphere());
  }
  yield;
  const g1 = new gt(1, 1),
    go = new ua({
      uniforms: fa.merge([da.fog, { map: { value: null } }]),
      vertexShader: jn,
      fragmentShader: Hn,
      transparent: !0,
      depthWrite: !1,
      fog: !0,
    });
  go.uniforms.map.value = ho;
  const _t = new me(g1, go, 16);
  (g1.setAttribute(
    'aCell',
    new _1(
      Float32Array.from({ length: 16 }, (i, m) => m % 8),
      1,
    ),
  ),
    g1.setAttribute(
      'aBill',
      new _1(
        Float32Array.from({ length: 16 }, (i, m) => (m < 8 ? 1 : 0)),
        1,
      ),
    ),
    (_t.name = 'door-marks'),
    (_t.renderOrder = 3),
    (_t.frustumCulled = !1),
    a.add(_t));
  let vo = NaN;
  function Fa(i) {
    if (i !== vo) {
      vo = i;
      for (let m = 0; m < 8; m++) {
        const g = (m + i) * A0,
          [M, I] = Ye(g, k0 - 0.9),
          [_, R] = Ye(g, 37.5);
        (_t.setMatrixAt(m, Zt.compose(Oe.set(M, 8.9, I), bt.identity(), st.set(2.7, 2.7, 2.7))),
          _t.setMatrixAt(8 + m, Zt.compose(Oe.set(_, 0.16, R), bt.identity(), st.set(3.6, 3.6, 3.6))));
      }
      (st.set(1, 1, 1), (_t.instanceMatrix.needsUpdate = !0));
    }
  }
  const So = [Wt, S0, k0, $0 - Ue, $0 + Ue],
    Y0 = new y0(
      lt(
        So.map((i) => ({
          g: new Ot(i - 0.28, i + 0.28, 160).rotateX(-Math.PI / 2),
          m: f0([0, 0.2, 0]),
          c: 16772853,
        })),
      ),
      new K0({ vertexColors: !0, transparent: !0, opacity: 0, depthWrite: !1, blending: pe }),
    );
  ((Y0.name = 'seams'), (Y0.visible = !1), (Y0.renderOrder = 2), (Y0.matrixAutoUpdate = !1), He(Y0.geometry));
  const Xa =
    (((Fo = Y0.geometry.index) == null ? void 0 : Fo.count) ?? Y0.geometry.attributes.position.count) /
    So.length;
  (a.add(Y0), yield);
  const Ya = (() => {
      const M = [],
        I = (k) => {
          const E = -4.5 + k * 9,
            L =
              1.55 *
              (k < 0.35
                ? 0.35 + 0.65 * Math.sin(((k / 0.35) * Math.PI) / 2)
                : 1 - 0.18 * ((k - 0.35) / 0.65) ** 2),
            W = 1.35 + 0.55 * (1 - Math.min(1, k / 0.3)) ** 2 + 1.1 * Math.max(0, (k - 0.7) / 0.3) ** 2,
            F = 0.25 * (1 - Math.min(1, k / 0.25)) + 0.35 * Math.max(0, (k - 0.8) / 0.2);
          return [
            [-L, W, E],
            [-L * 0.92, 0.55, E],
            [0, F, E],
            [L * 0.92, 0.55, E],
            [L, W, E],
          ];
        },
        _ = Array.from({ length: 10 }, (k, E) => I(E / 9)),
        R = (k, E, L) => M.push(...k, ...E, ...L);
      for (let k = 0; k < 9; k++)
        for (let E = 0; E < 4; E++) {
          const L = _[k][E],
            W = _[k][E + 1],
            F = _[k + 1][E + 1],
            z = _[k + 1][E];
          (R(L, W, F), R(L, F, z));
        }
      for (const [k, E] of [
        [0, !0],
        [9, !1],
      ]) {
        const L = _[k];
        for (let W = 1; W < 4; W++) E ? R(L[0], L[W + 1], L[W]) : R(L[0], L[W], L[W + 1]);
      }
      const B = new Pe();
      return (B.setAttribute('position', new Qe(M, 3)), B.computeVertexNormals(), B);
    })(),
    Za = (i, m, g, M, I, _, R, B) => B.set(m > 1.25 ? 8004640 : m > 1 ? 14266970 : 2366500),
    Va = V0(16777215, { map: hn() }),
    Le = e0.LANES.map((i, m) => {
      const g = m * A0,
        M = f0([0, 0, 0], [0, -g, 0]),
        I = (E) => ({ parent: M, ...E });
      pn(b, M, Va);
      for (const E of [-1, 1])
        for (let L = 0; L < 8; L++) {
          const W = E * (4.3 + Math.sin(L * 4 + m) * 1.5),
            F = -xe - 4.5 - L * 0.61,
            z = 0.29 + 0.21 * Math.sin(L * 5 + m) ** 2;
          if (
            (b(
              new vt(z, 9, 0.18, O0 - 0.4).rotateX(-_0),
              L % 2 ? 4231794 : 6923640,
              [W, -0.53 + L * 0.002, F],
              I({ cast: !1, outline: !1, min: 'mid' }),
            ),
            L % 3 === 0)
          ) {
            for (let S = 0; S < 5; S++) {
              const O = (S * O0) / 5;
              b(
                Ft,
                S % 2 ? 16751796 : 16766159,
                [W + 0.13 * Math.sin(O), -0.44, F + 0.13 * Math.cos(O)],
                I({
                  scale: [0.115, 0.12, 0.2],
                  rot: [-0.48, O, 0, 'YXZ'],
                  cast: !1,
                  outline: !1,
                  min: 'high',
                }),
              );
            }
            b(Ft, N.gold, [W, -0.38, F], I({ scale: 0.09, cast: !1, outline: !1, min: 'high' }));
          }
        }
      for (const E of [-1, 1]) {
        const L = E * 3.5,
          W = -(xe + 6.5);
        (b(new Y(0.48, 0.53, 0.16, 8), N.tileDark, [L, -0.47, W], I({ outline: !1, cast: !1 })),
          b.lamp(new Y(0.32, 0.34, 0.7, 8), [1.9, 0.78, 0.25], { pos: [L, -0.05, W], parent: M }),
          b(new J0(0.49, 0.22, 8), N.tile, [L, 0.41, W], I({ cast: !1, outline: !1 })),
          b(new Y(0.37, 0.38, 0.06, 8), N.gold, [L, 0.29, W], I({ cast: !1, outline: !1 })));
      }
      const _ = [];
      for (const [E, L, W] of [
        [5.4, 8, 0.2],
        [-5.8, 12, -0.28],
      ]) {
        const F = f0([E, -1.05, -(xe + L)], [0, W, 0]).premultiply(M),
          z = (S, O, q, Z, s0) => _.push({ g: S, m: f0(q, Z, s0).premultiply(F), c: O });
        (_.push({ g: Ya, m: F.clone(), f: Za }),
          z(V(2.5, 0.1, 7.2), N.woodDark, [0, 1.25, 0.3]),
          z(V(2.2, 0.9, 1.8), 5909028, [0, 1.7, 3.2]),
          z(V(2.6, 0.12, 2.2), 10103330, [0, 2.2, 3.2]),
          z(new Y(0.13, 0.17, 8.2, 6), N.woodDark, [0, 5.2, -0.6]),
          z(V(0.05, 4.6, 3.6), N.sail, [0, 5.4, -0.6]));
        for (let S = 0; S < 5; S++) z(V(0.12, 0.07, 3.8), 10103330, [0, 3.2 + S * 1.1, -0.6]);
        for (const S of [-1, 1])
          (z(new x0(0.8, 0.14, 4, 12, Math.PI * 1.2), 15332082, [S * 0.05, 5.5, -0.6], [0, Math.PI / 2, 0.6]),
            z(new w0(0.26, 6, 4), 15332082, [S * 0.05, 5, -0.1]));
        z(V(0.06, 0.7, 1.1), 10103330, [0, 9.6, -0.2]);
      }
      const R = new y0(lt(_), u.vc);
      (R.geometry.deleteAttribute('uv'),
        He(R.geometry),
        (R.name = 'boats-' + i.id),
        (R.visible = !1),
        (R.castShadow = !1),
        (R.receiveShadow = !1),
        a.add(R));
      const [B, k] = i.pts[0];
      return { x: B, z: k, lane: m, boats: R, ph: m * 1.7 };
    });
  (e0.KING_SPOTS.forEach((i, m) => {
    const g = m * A0,
      M = f0([i.x, 0, i.z], [0, -g, 0]),
      I = (S) => ({ parent: M, ...S }),
      _ = (S, O) => D0(M, S, O),
      R = qn[m];
    (b(new Y(3.7, 3.85, 0.1, 40), j.pearl, [0, 0.05, 0], I({ outline: !1, cast: !1 })),
      b(new Ot(3.4, 3.6, 40, 1).rotateX(-Math.PI / 2), R, [0, 0.104, 0], I({ outline: !1, cast: !1 })),
      s1[m].forEach((S, O) => {
        const q = 1.6 + O * 0.5;
        if (S) b(V(1.8, 0.03, 0.28), 3814464, [0, 0.11, -q], I({ outline: !1, cast: !1 }));
        else
          for (const Z of [-1, 1])
            b(V(0.75, 0.03, 0.28), 3814464, [Z * 0.52, 0.11, -q], I({ outline: !1, cast: !1 }));
      }));
    const [B, k] = _(2.6, 4.4);
    (b.stick([B, 0, k], [B, 5.6, k], 0.09, N.woodDark, {}),
      b(new w0(0.15, 8, 6), N.gold, [B, 5.7, k], { outline: !1, cast: !1 }));
    const E = f0([B, 0, k], [0, -g + _0, 0]);
    (b(V(1.5, 0.1, 0.1), N.woodDark, [0.7, 5.35, 0], { parent: E, outline: !1, cast: !1 }),
      b(V(1.3, 2.7, 0.06), R, [0.75, 3.95, 0], { parent: E, outline: K, cast: !1 }),
      b(V(1.36, 0.16, 0.08), N.gold, [0.75, 2.6, 0], { parent: E, outline: !1, cast: !1 }),
      s1[m].forEach((S, O) => {
        const q = 3.3 + O * 0.5;
        for (const Z of [-1, 1])
          if (S)
            b(V(0.9, 0.22, 0.02), m === 7 ? 2763312 : 16644072, [0.75, q, Z * 0.04], {
              parent: E,
              outline: !1,
              cast: !1,
            });
          else
            for (const s0 of [-1, 1])
              b(V(0.36, 0.22, 0.02), m === 7 ? 2763312 : 16644072, [0.75 + s0 * 0.27, q, Z * 0.04], {
                parent: E,
                outline: !1,
                cast: !1,
              });
      }),
      h0(B, k, 0.3),
      dt.push([B, k, 0.6, 0.6]));
    const [L, W] = _(5.2, 3.6),
      F = f0([L, 0, W], [0, -g, 0]),
      z = (S) => ({ parent: F, ...S });
    if (m === 0) {
      (b(new Y(1.45, 1.6, 0.7, 20), N.stone, [0, 0.35, 0], z({ outline: K })),
        b(new Y(1.25, 1.25, 0.04, 20), N.water, [0, 0.62, 0], z({ outline: !1, cast: !1 })),
        b(
          new w0(0.34, 9, 7),
          16752714,
          [0, 0.9, 0],
          z({ scale: [0.7, 1, 1.3], rot: [-0.7, 0, 0], outline: K }),
        ),
        b(new J0(0.22, 0.4, 6), 16760944, [0, 1.25, 0.32], z({ rot: [-0.4, 0, 0], outline: !1 })),
        b(new Y(0.1, 0.24, 0.9, 8), 12577535, [0, 1.6, 0], z({ outline: !1, cast: !1, min: 'mid' })));
      for (const S of [-1, 1])
        b(new w0(0.45, 10, 8), 3104666, [S * 1.9, 0.42, -1.4], z({ scale: [1, 1.1, 1], outline: K }));
      (h0(L, W, 1.6),
        Q0.push({ x: L, y: 1.2, z: W, kind: 'mist', size: 1, element: 'thuy', place: `king:${i.type}` }));
    } else if (m === 1) {
      for (const [S, O, q, Z] of [
        [1, 0, 0.68, 1.19],
        [2, 0.21, 1.93, 0.87],
        [5, -0.1, 2.95, 0.58],
      ])
        b(
          D(S, 'high'),
          void 0,
          [O, q, 0],
          z({ scale: [Z, Z * 1.28, Z * 0.92], rot: [0, S * 1.16, 0.08], outline: !1, lo: D(S, 'low') }),
        );
      for (const [S, O] of [
        [0.9, 1],
        [1.5, 0.78],
        [2.05, 0.52],
      ])
        b(new J0(O, 0.8, 7), 3107392, [1.9, S, -0.6], z({ outline: K, cast: !0 }));
      (b(new Y(0.1, 0.14, 0.7, 6), N.woodDark, [1.9, 0.35, -0.6], z({ outline: !1, cast: !1 })),
        h0(L, W, 1.3));
    } else if (m === 2) {
      for (const S of [-1, 1])
        b.stick(
          ...[
            [S * 1.4, 0, 0],
            [S * 1.4, 3, 0],
          ].map((O) => {
            const [q, Z] = D0(F, O[0], -O[2]);
            return [q, O[1], Z];
          }),
          0.13,
          N.lacquer,
          {},
        );
      (b(V(3.3, 0.26, 0.32), N.lacquerDark, [0, 3, 0], z({ outline: K })),
        b(new Y(1, 1, 0.95, 18), N.lacquer, [0, 1.7, 0], z({ rot: [Math.PI / 2, 0, 0], outline: W0 })));
      for (const S of [-1, 1])
        (b(
          new Y(0.92, 0.92, 0.04, 18),
          N.paper,
          [0, 1.7, S * 0.49],
          z({ rot: [Math.PI / 2, 0, 0], outline: !1, cast: !1 }),
        ),
          b(new x0(0.98, 0.06, 4, 18), N.gold, [0, 1.7, S * 0.45], z({ outline: !1, cast: !1 })));
      for (const S of [-1, 1]) {
        const O = [
          [S * 2.2, 0, 0.5],
          [S * 2.2, 1.9, 0.5],
          [S * 2.45, 2.3, 0.5],
          [S * 2.05, 2.7, 0.5],
          [S * 2.35, 3.2, 0.5],
        ];
        for (let q = 0; q < O.length - 1; q++) {
          const Z = O[q],
            s0 = O[q + 1],
            [p0, m0] = D0(F, Z[0], -Z[2]),
            [Z0, i2] = D0(F, s0[0], -s0[2]);
          b.stick([p0, Z[1], m0], [Z0, s0[1], i2], q ? 0.07 : 0.09, q ? 15913818 : N.bronze, {});
        }
      }
      (h0(...D0(F, -1.4, 0), 0.25), h0(...D0(F, 1.4, 0), 0.25), h0(L, W, 1));
    } else if (m === 3) {
      for (const [S, O, q, Z] of [
        [0, 0, 4.2, 10477760],
        [1.6, 1.2, 3.4, 16777215],
        [-1.4, 1.5, 3.8, 8376488],
      ]) {
        const [s0, p0] = D0(F, S, O);
        (b.stick([s0, 0, p0], [s0, q, p0], 0.07, N.woodLight, {}),
          b(new w0(0.12, 6, 5), N.gold, [s0, q + 0.1, p0], { outline: !1, cast: !1 }));
        for (let m0 = 0; m0 < 3; m0++)
          b(V(0.06, 1.6 - m0 * 0.3, 0.32), Z, [s0, q - 0.9 - m0 * 0.1, p0], {
            rot: [0, -g + m0 * 0.6, 0.4 + m0 * 0.25],
            outline: !1,
            cast: !1,
          });
        for (let m0 = 0; m0 < 4; m0++)
          b(
            new Y(0.04, 0.04, 0.45 + m0 * 0.1, 5),
            N.bronze,
            [s0 + Math.cos(m0 * 1.6) * 0.28, q - 0.6 - m0 * 0.05, p0 + Math.sin(m0 * 1.6) * 0.28],
            { outline: !1, cast: !1, min: 'mid' },
          );
        h0(s0, p0, 0.2);
      }
      Q0.push({ x: L, y: 2, z: W, kind: 'mist', size: 0.6, element: 'moc', place: `king:${i.type}` });
    } else if (m === 4)
      for (const [S, O] of [
        [-1, 0],
        [1.4, 1.6],
      ]) {
        const [q, Z] = D0(F, S, O);
        b(new Y(0.5, 0.6, 0.2, 8), N.stoneDark, [q, 0.1, Z], { outline: !1, cast: !1 });
        for (let s0 = 0; s0 < 3; s0++) {
          const p0 = (s0 / 3) * O0;
          b.stick(
            [q + Math.cos(p0) * 0.5, 0.15, Z + Math.sin(p0) * 0.5],
            [q + Math.cos(p0) * 0.2, 1.1, Z + Math.sin(p0) * 0.2],
            0.06,
            N.bronze,
            {},
          );
        }
        (b(new Y(0.66, 0.36, 0.5, 10, 1, !0), N.bronze, [q, 1.3, Z], { outline: W0 }),
          b(new x0(0.66, 0.06, 4, 14), N.gold, [q, 1.55, Z], {
            rot: [Math.PI / 2, 0, 0],
            outline: !1,
            cast: !1,
          }),
          b.lamp(new vt(0.6, 10), [1.6, 0.75, 0.3], { pos: [q, 1.45, Z], rot: [-Math.PI / 2, 0, 0] }),
          K1(q, 1.4, Z, 0.62),
          qt.push({ x: q, y: 1.5, z: Z, size: 0.6 }),
          Q0.push({ x: q, y: 1.9, z: Z, kind: 'fire', size: 0.6, element: 'hoa', place: `king:${i.type}` }),
          h0(q, Z, 0.62));
      }
    else if (m === 5) {
      (b(
        new w0(1, 14, 10, 0, O0, Math.PI * 0.35, Math.PI * 0.65),
        N.bronze,
        [0, 1.65, 0],
        z({ scale: [1, 0.9, 1], outline: W0 }),
      ),
        b(
          new x0(0.82, 0.08, 4, 16),
          N.gold,
          [0, 2.2, 0],
          z({ rot: [Math.PI / 2, 0, 0], outline: !1, cast: !1 }),
        ));
      for (let S = 0; S < 3; S++) {
        const O = (S / 3) * O0;
        b(
          new Y(0.12, 0.16, 1.2, 6),
          N.bronze,
          [Math.cos(O) * 0.6, 0.6, Math.sin(O) * 0.6],
          z({ outline: !1 }),
        );
      }
      for (const S of [-1, 1])
        b(new x0(0.28, 0.07, 4, 10, Math.PI), N.bronze, [S * 0.6, 2.45, 0], z({ outline: !1, cast: !1 }));
      for (const [S, O, q, Z] of [
        [1.8, -0.6, 1, 0.7],
        [2.1, 0.6, 0.8, 1],
        [-1.9, 0.2, 0.9, 0.6],
      ])
        b(V(q, Z, q), 13212242, [S, Z / 2, O], z({ rot: [0, S, 0], outline: K }));
      h0(L, W, 1.15);
    } else if (m === 6) {
      (b(
        new x0(1.7, 0.22, 5, 24),
        N.stone,
        [0, 0.12, 0],
        z({ rot: [Math.PI / 2, 0, 0], scale: [1, 1.2, 1], outline: K, cast: !1 }),
      ),
        b(
          new vt(1.65, 24).rotateX(-Math.PI / 2),
          N.water,
          [0, 0.08, 0],
          z({ scale: [1, 1, 1.2], outline: !1, cast: !1 }),
        ));
      for (let S = 0; S < 6; S++) {
        const O = S * 1.1,
          q = 0.4 + (S % 3) * 0.4;
        (b(
          new vt(0.35, 9, 0.3, O0 - 0.6).rotateX(-Math.PI / 2),
          N.leaf,
          [Math.cos(O) * q, 0.11, Math.sin(O) * q * 1.1],
          z({ outline: !1, cast: !1 }),
        ),
          S % 2 === 0 &&
            b(
              new J0(0.16, 0.3, 6),
              16751808,
              [Math.cos(O) * q, 0.24, Math.sin(O) * q * 1.1],
              z({ rot: [Math.PI, 0, 0], outline: !1, cast: !1 }),
            ));
      }
      (b(new Y(0.06, 0.08, 1.6, 5), 16053488, [1.3, 0.8, -1.4], z({ outline: !1 })),
        b(new w0(0.35, 9, 7), 16053488, [1.3, 1.75, -1.4], z({ scale: [0.8, 0.7, 1.4], outline: K })),
        b.stick(
          ...[
            [1.3, 1.9, -1],
            [1.3, 2.6, -0.85],
          ].map((S) => {
            const [O, q] = D0(F, S[0], -S[2]);
            return [O, S[1], q];
          }),
          0.06,
          16053488,
          {},
        ),
        b(new w0(0.12, 7, 5), 14826042, [1.3, 2.68, -0.82], z({ outline: !1, cast: !1 })),
        h0(L, W, 2),
        Q0.push({ x: L, y: 0.4, z: W, kind: 'mist', size: 1.2, element: 'thuy', place: `king:${i.type}` }));
    } else {
      (b(new Y(0.95, 1.1, 0.5, 8), N.marble2, [0, 0.25, 0], z({ outline: K })),
        b(new Y(0.42, 0.5, 4, 12), N.marble, [0, 2.4, 0], z({ outline: W0 })));
      for (const S of [1.2, 2.6])
        b(
          new x0(0.55, 0.16, 5, 14),
          16777215,
          [0, S, 0],
          z({ rot: [Math.PI / 2, 0, S], outline: !1, cast: !1 }),
        );
      (b(new Y(0.95, 0.95, 0.14, 24), N.gold, [0, 4.85, 0], z({ rot: [Math.PI / 2, 0, 0], outline: K })),
        b.lamp(new Y(0.62, 0.62, 0.16, 20), [1.6, 1.35, 0.7], {
          pos: [L, 4.85, W],
          rot: [Math.PI / 2, -g, 0, 'YXZ'],
        }),
        h0(L, W, 1.05));
    }
    dt.push([L, W, 2, 0.8]);
  }),
    yield);
  {
    const i = 3.5 * A0,
      m = E0(i, 54.5),
      g = (k, E) => D0(m, k, E),
      M = (k) => ({ parent: m, ...k });
    for (const [k, E] of [
      [-2.1, 4.3],
      [2.1, 4.3],
      [-2.1, 6.6],
      [2.1, 6.6],
    ]) {
      const [L, W] = g(k, E);
      ($.stick([L, 0, W], [L, 2.7, W], 0.13, N.lacquer, {}), h0(L, W, 0.2));
    }
    $(V(4.7, 0.24, 2.7), N.lacquerDark, [0, 2.72, -5.45], M({ outline: K, cast: !1 }));
    for (const k of [-1, 1]) {
      $(V(5.93, 0.09, 0.11), N.gold, [0, 2.99, -5.45 + k * 2.03], M({ outline: !1, cast: !1 }));
      for (let W = -8; W <= 8; W++)
        $(
          ro,
          4622489,
          null,
          M({
            matrix: N1([W * 0.35, 4.05, -5.45], [W * 0.35, 3, -5.45 + k * 2.05]),
            min: 'mid',
            cast: !1,
            outline: !1,
          }),
        );
      const [E, L] = g(k * 2.1, 4.3);
      r0(E, L, 2.45, [0.98, 0.4, 0.09]);
    }
    ($(co, N.tile, [0, 2.82, -5.45], M({ scale: [5.9, 1.25, 1.2], outline: W0 })),
      $(V(5, 0.2, 0.24), N.tileDark, [0, 3.98, -5.45], M({ outline: K, cast: !1 })),
      De($, 0, [3.75, 3.05, -5.1], [0, Math.PI, 0.12], M({})),
      De($, 2, [-3.75, 3.05, -5.8], [0, 0, 0.12], M({})));
    for (const k of [-1, 1])
      $(
        new x0(0.22, 0.07, 5, 10, Math.PI * 1.4),
        N.gold,
        [k * 2.5, 4.15, -5.45],
        M({ rot: [0, 0, k > 0 ? 0.3 : 1.1], outline: !1, cast: !1 }),
      );
    (b(
      new Y(3, 3, 0.08, 4),
      13130314,
      [0, 0.04, -5.45],
      M({ rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.62], outline: !1, cast: !1 }),
    ),
      b(new Y(0.65, 0.65, 0.08, 14), N.woodDark, [0, 0.48, -5.45], M({ outline: K })),
      b(new Y(0.14, 0.22, 0.44, 6), N.wood, [0, 0.22, -5.45], M({ outline: !1 })),
      b(new w0(0.16, 8, 6), 6262650, [0.1, 0.62, -5.4], M({ outline: K, cast: !1 })));
    for (const [k, E] of [
      [-0.3, 5.2],
      [0.35, 5.7],
      [-0.2, 5.75],
    ])
      b(new Y(0.06, 0.05, 0.08, 6), N.paper, [k, 0.56, -E], M({ outline: !1, cast: !1 }));
    {
      const [k, E] = g(0, 5.45);
      h0(k, E, 0.65);
    }
    for (const k of [-1, 1]) {
      const [E, L] = g(k * 2.1, 4.3);
      b.lamp(new Y(0.24, 0.24, 0.46, 8), [1.4, 0.7, 0.3], { pos: [E, 2.2, L] });
    }
    const [I, _] = g(3.9, 0.6);
    for (let k = 0; k < 8; k++) {
      const E = (k / 8) * O0;
      b(new Me(0.22, 0), N.rockDark, [I + Math.cos(E) * 0.7, 0.12, _ + Math.sin(E) * 0.7], {
        rot: [E, E * 2, 0],
        outline: !1,
        cast: !1,
      });
    }
    for (let k = 0; k < 3; k++) {
      const E = (k / 3) * O0 + 0.4;
      b.stick(
        [I + Math.cos(E) * 0.55, 0.12, _ + Math.sin(E) * 0.55],
        [I - Math.cos(E) * 0.2, 0.3, _ - Math.sin(E) * 0.2],
        0.09,
        N.wood,
        { cast: !1 },
      );
    }
    for (let k = 0; k < 3; k++) {
      const E = (k / 3) * O0;
      b.stick([I + Math.cos(E) * 0.8, 0, _ + Math.sin(E) * 0.8], [I, 1.6, _], 0.04, N.woodDark, { cast: !1 });
    }
    (b(new w0(0.3, 8, 6, 0, O0, Math.PI * 0.3, Math.PI * 0.7), 2762280, [I, 0.95, _], {
      outline: K,
      cast: !1,
    }),
      K1(I, 0.2, _, 0.5),
      qt.push({ x: I, y: 0.4, z: _, size: 0.5 }),
      Q0.push({ x: I, y: 0.8, z: _, kind: 'fire', size: 0.5, place: 'camp' }),
      h0(I, _, 0.75));
    for (const [k, E, L] of [
      [-3.6, 0.6, 0.7],
      [-3.9, -0.4, 0.55],
    ]) {
      const [W, F] = g(k, E);
      (b(V(L, L, L), N.woodLight, [W, L / 2, F], { rot: [0, k, 0], outline: K }), h0(W, F, L * 0.7));
    }
    for (const [k, E, L] of [
      [-3.2, 2.4, 5929632],
      [-2.4, 2.9, 13130314],
    ]) {
      const [W, F] = g(k, E);
      b(new Y(0.22, 0.22, 1.3, 8), L, [W, 0.22, F], { rot: [0, -i + 0.4, _0], outline: K, cast: !1 });
    }
    const [R, B] = g(-4.6, -1);
    (b.stick([R, 0, B], [R, 4.2, B], 0.07, N.woodDark, {}),
      b(V(0.05, 1.5, 1), 15253605, [R, 3.5, B - 0.5], { rot: [0, -i + _0, 0], outline: K, cast: !1 }),
      h0(R, B, 0.2));
  }
  yield;
  const ko = e0.SHOPS.map((i) => ({ ...i, f: Math.atan2(-i.x, -i.z) }));
  for (const i of ko) {
    const m = i.f,
      g = f0([i.x, 0, i.z], [0, m, 0]),
      M = (k) => ({ parent: g, ...k }),
      I = (k, E) => {
        const L = Math.cos(m),
          W = Math.sin(m);
        return [i.x + k * L + E * W, i.z - k * W + E * L];
      },
      _ = { herb: 6270570, book: 5210057, arms: 13652026 }[i.id];
    ($(V(2.6, 0.92, 0.7), N.wood, [0, 0.46, -1.25], M({ outline: K })),
      $(V(2.75, 0.08, 0.82), N.woodDark, [0, 0.95, -1.25], M({ outline: !1, cast: !1 })));
    for (const [k, E, L] of [
      [-1.35, -0.95, 2.3],
      [1.35, -0.95, 2.3],
      [-1, -2.75, 2.7],
      [1, -2.75, 2.7],
    ]) {
      const [W, F] = I(k, E);
      $.stick([W, 0, F], [W, L, F], 0.07, N.lacquer, {});
    }
    ($(V(3.1, 0.1, 2.3), _, [0, 2.55, -1.85], M({ rot: [-0.2, 0, 0], outline: K, cast: !1 })),
      De($, { herb: 0, book: 1, arms: 2 }[i.id], [1.75, 2.3, -3.25], [0, -2.5, 0.03], M({})));
    for (let k = 0; k < 5; k++)
      $(
        V(0.56, 0.32, 0.03),
        k % 2 ? _ : N.paper,
        [-1.24 + k * 0.62, 2.2, -0.72],
        M({ rot: [-0.05, 0, 0], outline: !1, cast: !1, min: 'mid' }),
      );
    $(V(1.9, 1.7, 0.45), N.woodDark, [0, 0.85, -2.95], M({ outline: K }));
    for (const k of [0.5, 1.05, 1.6])
      $(V(1.85, 0.06, 0.4), N.wood, [0, k, -2.9], M({ outline: !1, cast: !1 }));
    {
      const [k, E] = I(1.5, -1);
      b.lamp(new Y(0.22, 0.22, 0.44, 8), [1.4, 0.75, 0.35], { pos: [k, 1.9, E] });
    }
    if (i.id === 'herb') {
      for (let k = 0; k < 6; k++)
        $(
          new J0(0.12, 0.42, 5),
          [5933626, 9087562, 12618330][k % 3],
          [-1.1 + k * 0.44, 1.85, -0.98],
          M({ rot: [Math.PI, 0, 0], outline: !1, cast: !1 }),
        );
      for (let k = 0; k < 4; k++)
        $(
          new Y(0.12, 0.14, 0.3, 7),
          [11037258, 15259824, 5212794, 11037258][k],
          [-0.9 + k * 0.55, 1.14, -1.25],
          M({ outline: K, cast: !1 }),
        );
    } else if (i.id === 'book') {
      for (let k = 0; k < 3; k++)
        for (let E = 0; E < 9; E++)
          $(
            V(0.14, 0.38 + ((E * 7 + k) % 3) * 0.04, 0.3),
            [11024938, 3824274, 15259824, 5212762, 12618314][(E + k * 2) % 5],
            [-0.78 + E * 0.195, 0.72 + k * 0.55, -2.88],
            M({ outline: !1, cast: !1, min: k ? 'mid' : void 0 }),
          );
      for (let k = 0; k < 3; k++)
        $(
          V(0.5, 0.1, 0.36),
          [11024938, 15259824, 3824274][k],
          [-0.7, 1.04 + k * 0.1, -1.25],
          M({ rot: [0, k * 0.2, 0], outline: !1, cast: !1 }),
        );
    } else {
      for (let k = 0; k < 5; k++) {
        const E = -0.8 + k * 0.4,
          [L, W] = I(E, -2.6);
        ($.stick([L, 0, W], [L, 2.3, W], 0.035, N.wood, { outline: !1 }),
          $(new J0(0.06, 0.32, 4), 13159636, [E, 2.45, -2.6], M({ outline: !1 })));
      }
      $(V(0.9, 0.3, 0.3), 5921376, [-0.6, 1.05, -1.25], M({ outline: K, cast: !1 }));
    }
    const [R, B] = I(0, -1.8);
    (h0(R, B, 1.3), dt.push([R, B, 2, 0.7]));
  }
  yield;
  for (const i of e0.CAMPS) {
    if (Math.hypot(i.x, i.z) > $0) continue;
    const m = T2(i.x, i.z),
      g = f0([i.x, 0, i.z], [0, -m, 0]),
      M = (R, B) => D0(g, R, B),
      I = (R) => ({ parent: g, ...R }),
      _ = i.r;
    if (i.id === 'tidepool') {
      for (let B = 0; B < 9; B++) {
        const k = -0.35 + (B / 8) * (Math.PI + 0.7),
          E = _ + 1 + (B % 2) * 0.5,
          [L, W] = M(Math.cos(k) * E, Math.sin(k) * E),
          F = 0.45 + (B % 3) * 0.2;
        (b(D(B, 'high'), void 0, [L, F * 0.28, W], {
          scale: [F * 1.21, F * 0.87, F],
          rot: [0.06, B * 2, -0.12],
          outline: !1,
          lo: D(B, 'low'),
        }),
          F > 0.6 && h0(L, W, F * 0.9));
      }
      const R = sn();
      for (let B = 0; B < 5; B++)
        b(
          R,
          void 0,
          [-2.5 + B * 1.2, 0.036, -(1.5 + (B % 2) * 1.5)],
          I({ rot: [0, B * 2.4, 0], scale: 0.87 + 0.19 * (B % 3), outline: !1, cast: !1, min: 'mid' }),
        );
    } else if (i.id === 'seacave')
      for (const [R, B, k, E] of [
        [0, _ + 1.9, 1.9, 2.2],
        [-2.6, _ + 0.9, 1.5, 1.6],
        [2.7, _ + 0.8, 1.6, 1.8],
        [-1.2, _ + 2.4, 1.3, 2.7],
        [1.4, _ + 2.5, 1.2, 2.4],
      ]) {
        const [L, W] = M(R, B),
          F = Math.round(R * 10 + B);
        (R
          ? b(D(F, 'high'), void 0, [L, E * 0.4, W], {
              scale: [k, E * 0.76, k],
              rot: [0.05, B, R * 0.046],
              outline: !1,
              lo: D(F, 'low'),
            })
          : (b(ln(), void 0, [0, 0, -(B - 0.87)], I({ outline: !1 })),
            b(
              D(5, 'high'),
              void 0,
              [0, 2.02, -(B - 0.45)],
              I({ scale: [1.48, 0.63, 1.29], rot: [0.05, -0.26, -0.07], outline: !1, lo: D(5, 'low') }),
            )),
          Math.hypot(L, W) < xe - 0.3 && h0(L, W, k * 0.85));
      }
    else if (i.id === 'driftwood') {
      for (let k = 0; k < 6; k++) {
        const E = -0.3 + (k / 6) * (Math.PI + 0.3),
          L = _ + 0.5,
          [W, F] = M(Math.cos(E) * L, Math.sin(E) * L),
          [z, S] = M(Math.cos(E + 0.5) * L, Math.sin(E + 0.5) * L);
        b.stick([W, 0.22, F], [z, 0.3, S], 0.22, 14207144, { outline: K });
      }
      const [R, B] = M(0, _ + 2);
      (b(new Y(1.3, 0.9, 5, 10, 1, !0, 0, Math.PI), 8018496, [R, 0.6, B], {
        rot: [0, -m + _0, Math.PI / 2 + 0.6],
        outline: K,
        cast: !0,
      }),
        h0(R, B, 1.2));
    } else {
      for (let R = 0; R < 7; R++) {
        const B = -0.4 + (R / 6) * (Math.PI + 0.8),
          k = _ + 0.7,
          [E, L] = M(Math.cos(B) * k, Math.sin(B) * k);
        for (let W = 0; W < 10; W++) {
          const F = W * 2.4 + B,
            z = 0.51 + 0.24 * Math.sin(3.4 * W + B),
            S = E + Math.sin(F) * 0.33,
            O = L + Math.cos(F) * 0.33;
          (b(Ft, [9411140, 7374645, 13154424][W % 3], [S, z * 0.61, O], {
            scale: [0.09, z, 0.046],
            rot: [0.68, F, 0.1, 'YXZ'],
            outline: !1,
            cast: !1,
          }),
            W % 4 === 0 &&
              (b.stick([S, 0, O], [S + 0.13, 1 + z * 0.48, O], 0.023, 7504435, {
                cast: !1,
                outline: !1,
                seg: 4,
              }),
              b(new Y(0.05, 0.063, 0.27, 5), 9259047, [S + 0.13, 1 + z * 0.48, O], {
                cast: !1,
                outline: !1,
              })));
        }
      }
      for (const [R, B] of [
        [-2.6, _ + 1.2],
        [2.4, _ + 1.4],
      ]) {
        const [k, E] = M(R, B);
        (b.stick([k, 0, E], [k, 1.5, E], 0.12, N.woodDark, {}), Math.hypot(k, E) < xe - 0.3 && h0(k, E, 0.2));
      }
    }
  }
  const Po = nn({
    F: b,
    FA: $,
    C: N,
    frame: E0,
    solid: h0,
    glow: r0,
    blobs: dt,
    OLD: u1,
    WOOD: h1,
    sprig: Ft,
  });
  (fe(X, Po, { mat: G, cast: () => !1, hiLo: () => !0 }), yield);
  let zo, We;
  {
    const i = ut && ut.rim(d0(6262), { OLD: u1, WOOD: h1, circles: ft }),
      m = Tt('rim', 'tree', () => i.list),
      g = Tt('rocks', 'xzr', () => i.rocks);
    zo = Tt('blossom', 'xzr', () => i.blossom);
    const M = () => 'skirt';
    (fe(h, m1(m, 1.15, 1.16), {
      cast: () => !1,
      lite: (I) => X0.trees[I.v].kind === 'old' && I.s[0] >= 1.5,
      low: 6,
      chunk: M,
      hiLo: (I) => X0.trees[I.v].kind !== 'old' || I.s[0] < 1.6,
    }),
      (We = un(b, m, g)),
      a.add(We));
  }
  yield;
  const Co = (i, m) => {
    const g = lt(i);
    (g.deleteAttribute('uv'), g.deleteAttribute('normal'), He(g));
    const M = new y0(g, p);
    return ((M.name = m), (M.matrixAutoUpdate = !1), M);
  };
  if ((a.add(Co(y, 'lamps')), B0.add(Co(x, 'grove-lamps')), C.length)) {
    const i = new y0(lt(C), c);
    ((i.name = 'glows'), (i.renderOrder = 2), (i.matrixAutoUpdate = !1), a.add(i));
  }
  const Ka = new F1(
      [
        [0, 0],
        [0.5, 0.12],
        [0.6, 0.38],
        [0.48, 0.75],
        [0.24, 1.15],
        [0, 1.5],
      ].map(([i, m]) => new ma(i, m)),
      7,
    ),
    Ne = [new b0(1, 0.36, 0.06), new b0(2.4, 1.5, 0.5)].map((i, m) => {
      const g = new me(
        Ka,
        m ? new K0({ color: i }) : new K0({ color: i, transparent: !0, blending: pe, depthWrite: !1 }),
        c1.length,
      );
      return (
        (g.name = 'flames-' + m),
        (g.castShadow = !1),
        (g.renderOrder = 2),
        (g.frustumCulled = !1),
        a.add(g),
        g
      );
    }),
    Re = 100,
    v1 = [],
    Ao = () => (o === 'low' ? 0 : o === 'mid' ? Re >> 1 : Re),
    Gt = new me(
      new gt(0.22, 0.22),
      new K0({
        map: Pn(),
        color: 16771547,
        transparent: !0,
        opacity: 0.85,
        alphaTest: 0.2,
        side: ha,
        depthWrite: !1,
      }),
      Re,
    );
  ((Gt.name = 'petals'), (Gt.frustumCulled = !1), (Gt.renderOrder = 3));
  for (let i = 0; i < Re; i++)
    v1.push({
      x: (l() - 0.5) * 50,
      y: l() * 9,
      z: (l() - 0.5) * 50,
      ph: l() * O0,
      sp: 0.35 + l() * 0.3,
      sw: 0.4 + l() * 0.5,
    });
  (a.add(Gt), yield, M0(G, 'dh-see'), M0(ae(G), 'dh-see-hull'), M0(po, 'dh-see-plaque'));
  const Io = ae(u.vc),
    To = ae(G),
    Do = [];
  let S1 = !1;
  const k1 = [a, B0, pt, At].map((i) => ({ parent: i, view: new Xo(), sun: new Xo(), selectors: [] }));
  function* Ja(i, m, g) {
    for (const M of g.children)
      (i === w &&
        (M.material === u.vc || M.material === Io) &&
        Do.push([M, M.material, M.material === u.vc ? G : To]),
        M.material.map || M.geometry.deleteAttribute('uv'),
        yield* k2(M.geometry),
        yield);
    return (
      i === w && _o(S1, !0),
      k1.find((M) => M.parent === m).selectors.push(z2(g, !1, n.chibiPhone && m === a)),
      g
    );
  }
  const _o = (i, m) => {
    if (!(i === S1 && !m)) {
      S1 = i;
      for (const [g, M, I] of Do) g.material = i ? I : M;
    }
  };
  for (const [i, m, g, M] of [
    [h, a, 'island', u.vc],
    [Ae, At, 'garden-props', u.vc],
    [w, B0, 'grove-batch', u.vc],
    [v, pt, 'ring-batch', u.vc],
    [U, B0, 'arches', G],
    [X, a, 'tall', G],
  ]) {
    function* I(_) {
      const R = new Mt();
      return (
        (R.name = _ === 'high' ? g : g + '-' + _),
        _ === 'low'
          ? i.buildLow(R, new Map([[u.plain, 16777215]]), M)
          : yield* i.buildSteps(R, M, _ === 'mid'),
        yield* Ja(i, m, R)
      );
    }
    r.push({ parent: m, make: I, built: {} });
  }
  yield;
  const P1 = V0(16777215, {
    map: yield* bn(Math.max(2048, Math.min(4096, +n.groundPx || 2048)), d0(17), dt, {
      camp: [e0.HERO_SPAWN.x, e0.HERO_SPAWN.z],
      blossom: zo,
      orchard: Po,
    }),
  });
  yield;
  const qe = new y0(Da(), P1);
  ((qe.receiveShadow = !0), (qe.name = 'shore'), (qe.position.y = -0.004), a.add(qe));
  const he = R2('landing-slabs', D2, bo, 9, 1, 8, new b0(1, 0.65, 0.36));
  a.add(he.mesh);
  const Go = new Ot($0 - Ue, $0 + Ue, 384).rotateX(-Math.PI / 2),
    { position: z1, uv: Qa } = Go.attributes;
  for (let i = 0; i < z1.count; i++) Qa.setXY(i, 0.5 + z1.getX(i) / (2 * re), 0.5 - z1.getZ(i) / (2 * re));
  const xt = new y0(Go, P1);
  ((xt.name = 'garden-walk'),
    (xt.receiveShadow = !0),
    (xt.visible = !1),
    a.add(xt),
    e == null ||
      e.dress({
        sea: We,
        branches: ce,
        groveFlowers: jt,
        grove: B0,
        lampsF: y,
        lampsG: x,
        glowMat: c,
        laneMesh: ue,
        haloMesh: ht,
        stone: [u.vc, G, Io, To],
        slabs: [Ee, he.mesh.material],
        garden: Bt,
        groveFloor: $t,
        ringFloor: Yt,
        shoreMat: P1,
      }),
    yield);
  const J = { out: 0, inn: 0, beat: null, to: 0, ti: 0, hot: 0, warnT: 0, warn0: 0 },
    C1 = () => {
      ((B0.rotation.y = -(J.out + J.to) * A0), (pt.rotation.y = -(J.inn + J.ti) * A0), Fa(J.out + J.to));
    };
  function Eo() {
    for (const i of mt) ((i.a = i.d * A0), (i.r = Wt + yt / 2 + i.i * yt));
    (C1(), yo());
  }
  function t2(i, m) {
    ((J.beat = i), (J.hot = 1));
    const g = E2(i);
    if (
      ((xt.visible = !!g),
      g && ((xt.rotation.y = -g * A0 * m), (xt.position.y = 0.01 + 0.09 * Math.sin(Math.PI * m))),
      i.type === 'turn')
    ) {
      ((J.to = i.ko * m), (J.ti = i.ki * m), C1());
      for (const M of mt) M.a = M.d * A0 + (M.i === 0 ? J.ti : J.to) * A0;
    } else {
      he.pose(i, m);
      for (const M of mt) ((M.a = M.d * A0), (M.r = Wt + yt / 2 + M.i * yt + Nn * m));
      pt.position.y = 0.01 - 0.55 * Math.sin(Math.PI * R1(m, 0, 1));
    }
    yo();
  }
  function Oo(i) {
    if (((xt.visible = !1), i.type === 'drift' && he.settle(i), i.type === 'turn')) {
      ((J.out = Vt(J.out + i.ko)), (J.inn = Vt(J.inn + i.ki)));
      for (const m of mt) m.d = Vt(m.d + (m.i === 0 ? i.ki : i.ko));
    } else for (const m of mt) m.i = (m.i + 3) % 4;
    ((J.beat = null), (J.to = 0), (J.ti = 0), (pt.position.y = 0), Eo());
  }
  const Be = new Float32Array(8);
  let A1 = !1;
  const e2 = {
    warn(i) {
      J.warnT = J.warn0 = Math.max(0, +i || 0);
    },
    pose: t2,
    settle: Oo,
    rest() {
      (J.beat && Oo(J.beat), (J.hot = 0));
    },
    set(i, m) {
      J.beat || (i === J.out && m === J.inn) || ((J.out = Vt(i)), (J.inn = Vt(m)), C1());
    },
    strike(i) {
      const m = Vt(i - J.out);
      ((Be[m] = 0.55), (A1 = !0));
    },
    turn: () => J.to,
    out: () => J.out,
  };
  Eo();
  for (let i = 0; i < 8; i++)
    for (const m of [-1, 1]) {
      const g = i * A0,
        M = k0 - 0.9,
        I = m * (L0 + 0.55);
      ft.push({
        x: +(M * Math.sin(g) + I * Math.cos(g)).toFixed(3),
        z: +(-M * Math.cos(g) + I * Math.sin(g)).toFixed(3),
        r: 0.5,
      });
    }
  const o2 = C2(e0.BOUNDS, ft, ie),
    a2 = (i, m = 0.5) => O2(o2(i, m), m, J.to),
    je = e0.GATES.map(() => 1);
  let Et = 0,
    Lo = !1;
  const n2 = aa.map((i) => new b0(i)).concat([new b0(1, 0.82, 0.9)]);
  function Wo(i) {
    const m = je[i.k],
      g = m <= 0 ? 4 : m < 0.25 ? 3 : m < 0.5 ? 2 : m < 0.75 ? 1 : 0;
    if (g === i.stage) return;
    i.stage = g;
    const M = i.body.material,
      I = [1, 0.93, 0.84, 0.74, 0.6][g];
    (M.color.setRGB(I, I * (g === 4 ? 0.97 : 1), I * (g === 4 ? 0.95 : 1)),
      (i.rub.visible = g >= 2),
      i.rub.geometry.setDrawRange(0, g >= 4 ? 1 / 0 : i.rub.geometry.userData.bodyCount ? s2(i.rub) : 1 / 0),
      g < 4 && (i.fall = 0));
  }
  const s2 = (i) => {
    const m = i.geometry.userData.bodyCount;
    return Math.round((m / 9) * 4);
  };
  for (const i of Ut) Wo(i);
  let v0 = 0,
    I1 = !1;
  const No = new ct(),
    T1 = new ct();
  function l2(i, m, g = !!m) {
    if (a.visible) {
      No.multiplyMatrices(i.projectionMatrix, i.matrixWorldInverse);
      for (const { parent: M, view: I, sun: _, selectors: R } of k1) {
        if (!M.visible) continue;
        (M.updateWorldMatrix(M === a, !1), I.setFromProjectionMatrix(T1.multiplyMatrices(No, M.matrixWorld)));
        const B = n.chibiPhone && m;
        if (B) {
          T1.copy(M.matrixWorld).invert();
          for (const k of _.copy(m).planes) k.applyMatrix4(T1);
        }
        for (const k of R) k(I, g, B ? _ : null);
      }
      if (!I1) {
        for (const M of [...Ne, Gt]) M.count && !M.boundingSphere && M.computeBoundingSphere();
        I1 = !0;
      }
      Bo(k1[0].view);
    }
  }
  const r2 = new b0(1, 1, 1),
    Ro = Ge.attributes.color;
  function D1(i, m, g, M, I) {
    var F;
    if (((v0 += i), (At.visible = M !== 'lobby' && M !== 'preview'), M === 'preview' && I)) {
      const z = Yo('daohoa'),
        S = Math.max(0, (I.far + I.near) / 2);
      (a0.set(z.x - Math.sin(z.facing) * S, 0, z.z - Math.cos(z.facing) * S), a.localToWorld(a0));
      const O = Math.max(I.half, I.far - S) + 1,
        q = i > 0 ? Math.min(1, i * 12) : 1;
      c0.value.set(a0.x, a0.z, S2.lerp(c0.value.z, O, q));
    } else M === 'lobby' && i > 0 ? (c0.value.z = Math.max(0, c0.value.z - i * 36)) : (c0.value.z = 0);
    if (g) {
      l0.uSeeF.value.set(g.x, (g.y || 0) + 1, g.z);
      const z = Math.hypot(g.x, g.z),
        S = z < S0 + 0.1 || (z <= k0 - 8 && Math.abs(J.to) < 0.001 && G2(g.x, g.z) >= 0),
        O = G1 === 'ring' && M === 'battle' ? 0 : S ? (z >= S0 ? 2.3 : 0) : o0;
      ((l0.uSeeR.value = i > 0 ? l0.uSeeR.value + (O - l0.uSeeR.value) * Math.min(1, i * 6) : O),
        _o(c0.value.z > 0 || l0.uSeeR.value > 0.05));
    }
    ((We.material.uniforms.uTime.value = v0), J.warnT > 0 && (J.warnT = Math.max(0, J.warnT - i)));
    const _ = J.hot ? 1 : J.warn0 > 0 && J.warnT > 0 ? 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(v0 * 9)) : 0;
    ((Y0.visible = _ > 0.01), (Y0.material.opacity = _ * 0.8));
    const R = ((F = J.beat) == null ? void 0 : F.type) === 'turn' && !J.beat.ki;
    if (
      (e == null || e.update(v0, _, R),
      Y0.geometry.setDrawRange(0, R ? 3 * Xa : 1 / 0),
      he.light(R ? 0 : _),
      A1)
    ) {
      let z = !1;
      for (let S = 0; S < 8; S++) {
        Be[S] = Math.max(0, Be[S] - i);
        const O = Be[S] / 0.55;
        O > 0 && (z = !0);
        for (let q = S * mo; q < (S + 1) * mo; q++)
          Ro.setXYZ(
            q,
            Xt[q * 3] + (2.2 - Xt[q * 3]) * O,
            Xt[q * 3 + 1] + (1.6 - Xt[q * 3 + 1]) * O,
            Xt[q * 3 + 2] + (1.6 - Xt[q * 3 + 2]) * O,
          );
      }
      ((Ro.needsUpdate = !0), (A1 = z));
    }
    (Ut.forEach((z) => {
      (Wo(z), (z.hit = Math.max(0, z.hit - i * 3)));
      const S = z.stage >= 4;
      (S !== !!z.lying && ((z.lying = S), z.outline(S)), S && (z.fall = Math.min(1, z.fall + i * 1.6)));
      const O = z.fall * z.fall,
        q = z.hit > 0 ? Math.sin(v0 * 40) * z.hit * 0.03 : 0;
      (z.pivot.rotation.set(-1.35 * O + (z.stage === 3 ? -0.09 : 0), 0, q + (z.stage === 3 ? 0.05 : 0)),
        z.pivot.position.set(0, -0.6 * O, -1.1 * O),
        z.body.material.emissive.setRGB(z.hit * 0.55, z.hit * 0.16, z.hit * 0.1));
    }),
      (Et = Math.max(0, Et - i * 3)));
    const B = je[tt],
      k = B <= 0;
    (k !== Lo && ((Lo = k), de.material.color.setScalar(k ? 0.62 : 1)),
      de.material.emissive.setRGB(
        0.1 * _ + Et * 0.5 + (k ? 0 : 0.03),
        0.06 * _ + Et * 0.15 + (k ? 0 : 0.035),
        0.08 * _ + Et * 0.1 + (k ? 0 : 0.03),
      ));
    for (let z = 0; z < 5; z++) {
      const S = je[z],
        O = z === tt ? Et : Ut[z].hit,
        q =
          S <= 0
            ? 0.08
            : (0.25 + 0.75 * S) * (z === tt ? 0.55 + 0.45 * _ : 0.85 + 0.15 * Math.sin(v0 * 2 + z));
      (y1
        .copy(n2[z])
        .multiplyScalar(q)
        .lerp(r2, Math.min(1, O * 0.8)),
        z === Ie && !At.visible && y1.setScalar(0),
        ht.setColorAt(z, y1));
    }
    ht.instanceColor.needsUpdate = !0;
    for (const z of Le)
      z.boats.visible &&
        ((z.boats.position.y = Math.sin(v0 * 0.9 + z.ph) * 0.12),
        (z.boats.rotation.z = Math.sin(v0 * 0.7 + z.ph) * 0.01));
    const E = g ? g.x : 0,
      L = g ? g.z : 0,
      W = Ao();
    for (let z = 0; z < W; z++) {
      const S = v1[z];
      ((S.y -= i * S.sp),
        (S.x += i * (0.45 + Math.sin(v0 * 0.6 + S.ph) * S.sw)),
        (S.z += i * (0.2 + Math.cos(v0 * 0.5 + S.ph) * S.sw * 0.6)));
      let O = S.x - E,
        q = S.z - L;
      if (S.y < 0 || Math.abs(O) > 26 || Math.abs(q) > 26)
        for (let Z = 0; Z < 3; Z++) {
          ((S.y = 4 + l() * 6),
            (S.x = E + (l() - 0.5) * 50),
            (S.z = L + (l() - 0.5) * 50),
            (O = S.x - E),
            (q = S.z - L));
          const s0 = (S.y * Math.SQRT1_2) / 0.836;
          if (Math.hypot(O - s0, q - s0) > 7) break;
        }
    }
    I1 || Bo(null);
  }
  const wt = new v2();
  function qo(i, m) {
    if (((i.count = m), (i.visible = m > 0), !m)) return;
    const g = i.instanceMatrix;
    (g.clearUpdateRanges(), g.addUpdateRange(0, m * g.itemSize), (g.needsUpdate = !0));
  }
  function Bo(i) {
    let m = 0;
    for (const [M, I, _, R, B] of c1) {
      if ((wt.center.set(M, I, _), (wt.radius = 2 * R), i && !i.intersectsSphere(wt))) continue;
      const k = Math.sin(v0 * 11 + B) * 0.5 + Math.sin(v0 * 17.3 + B * 2) * 0.3;
      (bt.setFromAxisAngle(e1, v0 * 0.8 + B),
        st.set(R * (1 - k * 0.06), R * (1 + k * 0.16), R * (1 - k * 0.06)),
        Ne[0].setMatrixAt(m, Zt.compose(wt.center, bt, st)),
        Ne[1].setMatrixAt(m++, Zt.scale(st.setScalar(0.5))));
    }
    for (const M of Ne) qo(M, m);
    (st.setScalar(1), (m = 0), (wt.radius = 0.16));
    const g = Ao();
    for (let M = 0; M < g; M++) {
      const I = v1[M];
      (wt.center.set(I.x, I.y, I.z),
        !(i && !i.intersectsSphere(wt)) &&
          (Mo.set(v0 * 0.9 + I.ph, v0 * 0.6 + I.ph * 2, v0 * 0.4),
          bt.setFromEuler(Mo),
          Gt.setMatrixAt(m++, Zt.compose(wt.center, bt, st))));
    }
    qo(Gt, m);
  }
  yield;
  let jo = null,
    Ho,
    Uo;
  function* $o(i) {
    o = i;
    for (const m of r) yield* s(m, i);
    for (const m of f) m(i);
    e == null || e.setDetail(i);
  }
  return (
    yield* $o(o),
    D1(0, 0, null),
    {
      bounds: { ...e0.BOUNDS },
      circles: ft,
      boxes: ie,
      resolve: a2,
      roads: e0.LANES.map((i, m) => e0.ROUTES[m][tt].map((g) => g.slice())),
      wallZ: null,
      safeZone: { x: 0, z: 0, r: oa },
      spots: {
        spawn: [e0.HERO_SPAWN.x, e0.HERO_SPAWN.z],
        elder: e0.NPC_SPOTS.elder.slice(),
        captain: e0.NPC_SPOTS.captain.slice(),
        teaLady: e0.NPC_SPOTS.teaLady.slice(),
        guards: [],
        wallGuards: [],
      },
      shopSpots: ko.map((i) => ({ ...i })),
      kingSpots: e0.KING_SPOTS.map((i) => ({ ...i })),
      campSpots: e0.CAMPS.map((i) => ({ ...i, mobs: i.mobs.map((m) => m.slice()) })),
      ambientEmitters: Q0.map((i) => ({ ...i })),
      fires: qt,
      update(i, m, g, M, I) {
        ((jo = g), (Ho = M), (Uo = I), D1(i, m, g, M, I));
      },
      gates: e0.GATES.map((i, m) => ({ x: i.x, y: m === tt ? 9 : 4.2, z: i.z })),
      gateEmitters: [],
      setGateHealth(i, m) {
        je[i] = Math.max(0, Math.min(1, +m || 0));
      },
      gateHit(i, m) {
        const g = Math.min(1.5, 0.6 + (m || 0));
        i === tt ? (Et = g) : Ut[i] && (Ut[i].hit = g);
      },
      spawns: Le.map((i, m) => ({ x: i.x, z: i.z, lane: i.lane, index: m })),
      setSpawnActive(i, m, g = !1) {
        Le[i] && ((Le[i].boats.visible = !!m), e == null || e.setLane(i, m, g));
      },
      *prepareDetail(i) {
        if (!(i === o || !q1.includes(i))) {
          for (const m of r) (yield* s(m, i, !0), yield);
          for (const m of so) (m(i), yield);
        }
      },
      setDetail(i) {
        i === o || !q1.includes(i) || (ze($o(i)), D1(0, v0, jo, Ho, Uo));
      },
      setDirect() {},
      getDetail: () => o,
      floor: e2,
      cullTrees: l2,
      objective: () => -1,
    }
  );
}
const ns = Object.freeze(
  Object.defineProperty(
    {
      __proto__: null,
      DH_SUN_OFFSET: Bn,
      buildWorld: $n,
      buildWorldSteps: qa,
      laneClearanceReport: Un,
      prepareWorld: Wn,
    },
    Symbol.toStringTag,
    { value: 'Module' },
  ),
);
export { re as S, T0 as c, ns as d, g0 as m };
