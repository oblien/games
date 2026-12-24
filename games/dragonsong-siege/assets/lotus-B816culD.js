import {
  aL as D,
  S as G,
  a$ as R,
  b as C,
  a as I,
  k as E,
  l as v,
  M as O,
  az as V,
  V as B,
} from './three.module-DmVVhVvg.js';
import { c as X } from './cinderAssets-BjOfoaHH.js';
import { D as p } from './looks-B8KAUUsr.js';
import './changbaiLook-BCefswYW.js';
const T = Math.PI * 2;
async function z() {
  const e = new Image();
  return ((e.src = X('lobby/cinder/lotus.jpg')), await e.decode(), (n) => H(e, n));
}
function _(e) {
  const n = e ? 96 : 192,
    a = [0, 0.016, 0],
    r = [0.498, 0.502],
    o = [2.5, 2.8, 2.96],
    s = [];
  function t(l, g, u = l, f = 1, F = 0, h = 1) {
    const m = a.length / 3;
    for (let c = 0; c < n; c++) {
      const x = (T * c) / n,
        M = Math.cos(x),
        y = Math.sin(x),
        w = Math.max(0, 1 - Math.abs(Math.sin(8 * x)) ** 2 / (h * h));
      (a.push(M * l * p, g + F * w, y * l * p),
        r.push(0.498 + 0.495 * u * M, 0.502 - 0.495 * u * y),
        o.push(f, f, f));
      const d = m + c,
        b = m + ((c + 1) % n);
      m === 1 ? s.push(0, b, d) : s.push(d - n, b - n, d, b - n, b, d);
    }
  }
  (t(0.46, 0.016, 0.46, 2.45),
    t(0.531, 0.016, 0.531, 1.96),
    t(0.558, 0.016, 0.558, 0.72),
    t(0.569, 0.027, 0.569, 0.7),
    t(0.574, 0.052, 0.574, 1.15),
    t(0.581, 0.054),
    t(0.589, 0.049, 0.589, 0.65),
    t(0.598, 0.068, 0.598, 1.3),
    t(0.607, 0.068),
    t(0.615, 0.048, 0.615, 0.68),
    t(0.648, 0.048, 0.648, 0.94, 0.032, 0.92),
    t(0.695, 0.048, 0.695, 1, 0.053, 0.99),
    t(0.754, 0.049, 0.754, 1, 0.061, 0.95),
    t(0.812, 0.048, 0.812, 1, 0.046, 0.79),
    t(0.857, 0.047, 0.857, 1, 0.026, 0.48),
    t(0.883, 0.047, 0.883, 0.83, 0.018, 0.33),
    t(0.893, 0.059, 0.893, 0.78),
    t(0.901, 0.08, 0.901, 1.24),
    t(0.91, 0.08),
    t(0.92, 0.068, 0.92, 0.74),
    t(0.973, 0.068),
    t(0.983, 0.084, 0.983, 1.18),
    t(0.994, 0.084, 0.991, 1.32),
    t(1, 0.073, 0.995),
    t(1, 0.063, 0.98, 0.67),
    t(0.994, 0.058, 0.977, 0.38),
    t(0.994, 0.024, 0.925, 0.77),
    t(0.999, 0.019, 0.917, 0.55),
    t(1.009, 0.016, 0.905, 1.13),
    t(1.015, 0.008, 0.898, 0.91),
    t(1.016, -0.007, 0.889, 0.24));
  const i = new E();
  return (
    i.setAttribute('position', new v(a, 3)),
    i.setAttribute('uv', new v(r, 2)),
    i.setAttribute('color', new v(o, 3)),
    i.setIndex(s),
    i.computeVertexNormals(),
    i
  );
}
function q() {
  const e = [],
    n = [],
    a = [],
    r = [],
    o = new C(15381605),
    s = [
      [1, 0],
      [0.57, 0.52],
      [0, 1],
      [-0.57, 0.52],
      [-1, 0],
      [-0.57, -0.52],
      [0, -1],
      [0.57, -0.52],
    ];
  for (let l = 0; l < 8; l++) {
    let h = function (c, x, M, y = !1) {
      const w = e.length / 3;
      s.forEach(([d, b], A) => {
        const P = p * 0.947 + d * 0.081 * c,
          U = b * 0.141 * c;
        e.push(P * u - U * f, x, P * f + U * u);
        const k = M[(A + l) % 8];
        (y && r.push([w + A, k]), n.push(o.r * k, o.g * k, o.b * k));
        const S = w + A,
          L = w + ((A + 1) % 8);
        w !== F && a.push(S, L, S - 8, L, L - 8, S - 8);
      });
    };
    const g = (l * T) / 8,
      u = Math.cos(g),
      f = Math.sin(g),
      F = e.length / 3;
    (h(1, 0.067, Array(8).fill(0.025)),
      h(0.88, 0.086, [0.08, 0.17, 0.3, 0.16, 0.27, 0.12, 0.08, 0.05]),
      h(0.76, 0.097, [0.48, 0.74, 0.49, 1.69, 1.2, 0.41, 1.12, 0.63]),
      h(0.64, 0.097, Array(8).fill(0.17)),
      h(0.56, 0.092, Array(8).fill(0.009)),
      h(0.52, 0.102, [0.21, 0.1, 0.59, 0.06, 0.15, 0.055, 0.34, 0.08], !0),
      h(0.32, 0.121, [0.13, 1.9, 0.23, 0.66, 3.4, 0.14, 0.89, 0.41], !0));
    const m = e.length / 3;
    (e.push(u * p * 0.94, 0.125, f * p * 0.94), n.push(1, 1, 1), r.push([m, 1.4]));
    for (let c = 0; c < 8; c++) a.push(m, m - 8 + ((c + 1) % 8), m - 8 + c);
  }
  const t = new E();
  (t.setAttribute('position', new v(e, 3)), t.setAttribute('color', new v(n, 3)), t.setIndex(a));
  const i = new I(t, new O({ vertexColors: !0 }));
  return (
    (i.name = 'lotus-inlays'),
    (i.setElement = (l) => {
      for (const [g, u] of r) {
        const f = Math.max(0, u - 1.75) * 0.48;
        t.attributes.color.setXYZ(g, l.r * u + f, l.g * u + f, l.b * u + f);
      }
      t.attributes.color.needsUpdate = !0;
    }),
    i
  );
}
function Z(e, n) {
  const a = new B(),
    r = new B(),
    o = new C();
  ((e.setElement = (s) => {
    (o.set(s), n.setElement(o));
  }),
    (e.updateFeet = (s) => {
      (e.worldToLocal(s.getAnchor('ankleL', a)), e.worldToLocal(s.getAnchor('ankleR', r)));
    }),
    (e.material.onBeforeCompile = (s) => {
      ((s.uniforms.leftFoot = { value: a }),
        (s.uniforms.rightFoot = { value: r }),
        (s.uniforms.inlay = { value: o }),
        (s.fragmentShader =
          `
      uniform vec3 leftFoot, rightFoot, inlay;
      float contact(vec2 p, vec3 ankle) {
        vec2 d = (p - ankle.xz - vec2(0.,.057)) * vec2(5.3,3.8);
        float shade = max(0.,1.-dot(d,d));
        return shade*shade*(1.-smoothstep(.14,.38,ankle.y));
      }
    ` +
          s.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
      vec2 p = (vMapUv-vec2(.498,.502))/vec2(.495,-.495);
      float r = length(p);
      vec2 floorPos = p * ${p};
      outgoingLight *= 1.-.85*max(contact(floorPos,leftFoot),contact(floorPos,rightFoot));
      // A fine thread of enamel in the gap between the two inner rails.
      // Filter its width as the camera lifts into a skill demonstration.
      float d = abs(r-.588);
      float w = max(.003,fwidth(r));
      float line = (1.-smoothstep(.001,w+.002,d))*min(1.,.005/w);
      float gleam = max(0.,1.-d*25.);
      outgoingLight += inlay*(.56*line+.079*gleam*gleam*gleam);
      #include <opaque_fragment>
    `,
          )));
    }));
}
function $() {
  const e = new V(0.98 * p, 1.16 * p, 96, 4).rotateX(-Math.PI / 2),
    n = e.attributes.position,
    a = [];
  for (let o = 0; o < n.count; o++) {
    const s = (Math.hypot(n.getX(o), n.getZ(o)) / p - 0.98) / 0.18;
    a.push(0.003, 0.002, 0.005, Math.max(0, 1 - s) ** 2);
  }
  e.setAttribute('color', new v(a, 4));
  const r = new I(
    e,
    new O({
      vertexColors: !0,
      transparent: !0,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  return ((r.name = 'lotus-contact'), (r.position.y = 0.009), r);
}
function H(e, { facing: n = 0, size: a = 1024 }) {
  const r = a <= 512;
  if (e.width > a) {
    const l = document.createElement('canvas');
    ((l.width = l.height = a), l.getContext('2d').drawImage(e, 0, 0, a, a), (e = l));
  }
  const o = new D(e);
  ((o.colorSpace = G), (o.anisotropy = r ? 4 : 8), (o.needsUpdate = !0));
  const s = new R({
      map: o,
      vertexColors: !0,
      specularMap: o,
      specular: 16372371,
      shininess: 32,
      color: new C(1.32, 1.32, 1.32),
      emissiveMap: o,
      emissive: 9534569,
      bumpMap: r ? null : o,
      bumpScale: 0.004,
    }),
    t = new I(_(r), s);
  ((t.name = 'lobbyDish'),
    (t.renderOrder = 1.5),
    (t.receiveShadow = !0),
    (t.rotation.y = n),
    (t.matrixAutoUpdate = !1),
    t.updateMatrix());
  const i = q();
  return (t.add(i, $()), Z(t, i), t);
}
export { z as loadLotus, H as makeLotus };
