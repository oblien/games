// Clods and straw on the ground near the camera.
// Original picture code. The number above each piece is its line in the captured game.js.
import { byQuality, landHeight, roadLine } from './ring.js';
import { BufferGeometry, Float32BufferAttribute, IcosahedronGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshStandardNodeMaterial, Vector2 } from 'three/webgpu';
import { packGeometry } from './pieces.js';
import { attribute, cos, float, floor, fract, length, max, min, mix, normalize, positionGeometry, sin, smoothstep, step, transformNormalToView, uniform, varying, vec2, vec3 } from 'three/tsl';
import { rN } from './props.js';
import { ROAD_HALF } from '../../sim/fields.js';
import { shared, withAir } from './storm.js';
import { GROUND_LAYER, s3, trailMud, trailTexture } from './trail.js';
import { groundColor } from './tracks.js';
import { isWarming } from './cars.js';

// 14274
var iN = byQuality(74, 44);
// 14275
function aN() {
  let e = [],
    t = [],
    n = [],
    r = new IcosahedronGeometry(1, 1).getAttribute(`position`);
  for (let i = 0; i < r.count; i++) {
    let a = r.getX(i),
      o = r.getY(i),
      s = r.getZ(i),
      c = 0.84 + 0.3 * Math.abs(Math.sin(a * 12.7 + o * 7.9 + s * 17.3) * Math.cos(a * 5.1 - s * 9.7));
    (e.push(a * c * 1.15, o * c * 0.74, s * c), t.push(a, o, s), n.push(0));
  }
  for (let r = 0; r < 6; r++) {
    let i = r * 1.9 + 0.4,
      a = Math.cos(i),
      o = Math.sin(i),
      s = 0.34 + (r % 3) * 0.2,
      c = Math.sin(r * 4.1) * 1.3,
      l = Math.cos(r * 2.7) * 1.3,
      u = (i, u) => {
        let d = (i - 0.5) * s * 2,
          f = Math.sin(i * Math.PI) * (0.04 + (r % 2) * 0.1) + 0.04,
          p = u * 0.026 * (1.2 - i) + Math.sin(i * 3 + r) * 0.14;
        (e.push(c + a * d - o * p, f, l + o * d + a * p), t.push(-o * 0.3, 1, a * 0.3), n.push(1));
      };
    for (let [e, t] of [
      [0, 0.34],
      [0.34, 0.68],
      [0.68, 1],
    ])
      (u(e, -1), u(e, 1), u(t, 1), u(e, -1), u(t, 1), u(t, -1));
  }
  let i = new BufferGeometry();
  return (
    i.setAttribute(`position`, new Float32BufferAttribute(e, 3)),
    i.setAttribute(`facing`, new Float32BufferAttribute(t, 3)),
    i.setAttribute(`kind`, new Float32BufferAttribute(n, 1)),
    packGeometry(i)
  );
}
// 14315
function createClods() {
  let e = uniform(new Vector2()),
    t = aN(),
    n = new InstancedBufferGeometry();
  n.setIndex(t.index);
  for (let e of [`position`, `facing`, `kind`]) n.setAttribute(e, t.getAttribute(e));
  let r = new Float32Array(rN * 4),
    i = 19;
  for (let e = 0; e < r.length; e++) ((i = (i * 16807) % 0x7fffffff), (r[e] = i / 0x7fffffff));
  (n.setAttribute(`seed`, new InstancedBufferAttribute(r, 4)), (n.instanceCount = rN));
  let a = new MeshStandardNodeMaterial({ roughness: 1, side: 2 }),
    o = attribute(`seed`, `vec4`),
    s = attribute(`kind`, `float`),
    c = iN * 2,
    l = vec2(o.x, o.y).mul(c),
    u = l.add(floor(e.sub(l).div(c).add(0.5)).mul(c)),
    d = length(u.sub(e)),
    f = roadLine(u),
    p = step(ROAD_HALF - 0.6, min(f.x, f.y)),
    m = length(u.sub(vec2(shared.foot.x, shared.foot.y))),
    h = max(smoothstep(0.12, 0.45, trailTexture(u)), smoothstep(35, 24, m).mul(0.7)).mul(smoothstep(iN, iN * 0.8, d)),
    g = fract(o.z.mul(37)),
    _ = step(0.7, o.w),
    v = o.z
      .lessThan(0.66)
      .select(
        mix(float(0.025), float(0.055), g),
        o.z.lessThan(0.965).select(mix(float(0.07), float(0.14), g), mix(float(0.13), float(0.2), g)),
      ),
    y = mix(v, mix(float(0.16), float(0.44), g), _)
      .mul(h)
      .mul(p.mul(0.75).add(0.25))
      .mul(step(s.sub(_).abs(), 0.5)),
    b = fract(o.w.mul(91)).mul(6.283),
    x = cos(b),
    S = sin(b),
    C = (e) => vec3(e.x.mul(x).sub(e.z.mul(S)), e.y, e.x.mul(S).add(e.z.mul(x))),
    w = mix(y.mul(-0.24), float(0.01), _);
  a.positionNode = vec3(u.x, landHeight(u).add(trailMud(u)).add(w).sub(h.lessThan(0.05).select(4, 0)), u.y).add(
    C(positionGeometry).mul(y),
  );
  let T = attribute(`facing`, `vec3`);
  a.normalNode = transformNormalToView(normalize(varying(C(T))));
  let E = varying(g),
    D = varying(T.y),
    O = varying(_),
    k = mix(vec3(0.064, 0.043, 0.028), vec3(0.106, 0.072, 0.046), D.mul(0.42).add(0.34).add(E.mul(0.24))).mul(
      mix(vec3(1), groundColor(varying(positionGeometry).xz.add(positionGeometry.y).mul(0.4), float(GROUND_LAYER.Mud)), 0.55),
    ),
    A = E.lessThan(0.4).select(vec3(0.055, 0.036, 0.022), mix(vec3(0.2, 0.145, 0.07), vec3(0.32, 0.245, 0.125), E));
  ((a.colorNode = mix(k, A, O)), withAir(a));
  let j = new Mesh(n, a);
  return (
    (j.frustumCulled = !1),
    (j.receiveShadow = !0),
    (j.castShadow = !0),
    {
      object: j,
      setShare(e) {
        ((n.instanceCount = Math.round(rN * e)), (j.castShadow = e === 1));
      },
      update(t) {
        let r = t.matrixWorld.elements,
          i = -(r[8] ?? 0),
          a = -(r[10] ?? 1),
          o = Math.hypot(i, a) || 1,
          { x: s, z: c } = t.position;
        e.value.set(s + (i / o) * 28, c + (a / o) * 28);
        let { x: l, y: u } = shared.foot.value;
        j.visible =
          isWarming() ||
          (n.instanceCount > 0 &&
            (Math.hypot(l - e.value.x, u - e.value.y) < iN + 36 || s3(e.value.x, e.value.y, iN)));
      },
    }
  );
}
// 14392
var sN = (function (e) {
    return (
      (e[(e.Grass = 0)] = `Grass`),
      (e[(e.Seeded = 1)] = `Seeded`),
      (e[(e.Wheat = 2)] = `Wheat`),
      (e[(e.Broad = 3)] = `Broad`),
      e
    );
  })({});
// 14401
var cN = 512;

export { cN, createClods, sN };
