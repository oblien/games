// Car models, materials, wheels, glass, lights, dust and dirt particles, skid marks.
// Original picture code. The number above each piece is its line in the captured game.js.
import { _b, addTrack, cloudShade, fb } from './land.js';
import { CROP, ROAD_HALF, createFieldProbe, fieldAt, heightAt, isRoad, roadDistance } from '../../sim/fields.js';
import { DRIVER, FRONT_AXLE, PAINT_COLORS, REAR_AXLE, T_, afterVisibleSeconds, x_ } from './hud.js';
import { AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CircleGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, HalfFloatType, IcosahedronGeometry, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicNodeMaterial, MeshLambertNodeMaterial, MeshStandardNodeMaterial, PlaneGeometry, Quaternion, RepeatWrapping, Shape, ShapeGeometry, StreamDrawUsage, Texture, Vector2, Vector3, Vector4 } from 'three/webgpu';
import { MODE } from '../../sim/const.js';
import { airColor, bv, funnelCentre, funnelRadius, shared, skyColor, withAir, withAirAndDust, xv } from './storm.js';
import { Fn, If, Loop, abs, atan, attribute, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, clamp, cos, dot, exp, float, floor, fract, frontFacing, fwidth, int, length, lights, log2, max, min, mix, normalGeometry, normalView, normalize, positionGeometry, positionLocal, positionWorld, pow, reference, reflect, renderGroup, rtt, screenCoordinate, select, sign, sin, smoothstep, sqrt, step, texture, texture3D, transformNormalToView, uniform, uniformArray, uv as uv_, varying, varyingProperty, vec2, vec3, vec4 } from 'three/tsl';
import { bake, noise } from './noise.js';
import { loadImageTexture } from '../engine.js';
import { byQuality, ringUniforms } from './ring.js';
import { GROUND_LAYER, isPhone } from './trail.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { groundColor, groundDetail } from './tracks.js';
import { view } from '../model.js';
import { INK, PART, driverHead } from './model-data.js';
import { lens } from './camera.js';

// 5445
function vb(e, t) {
  let n = Math.floor(e / fb),
    r = Math.floor(t / fb),
    i = e / fb - n,
    a = t / fb - r,
    o = _b(n + 1, r),
    s = _b(n, r + 1);
  if (i + a < 1) {
    let e = _b(n, r);
    return e + (o - e) * i + (s - e) * a;
  }
  let c = _b(n + 1, r + 1);
  return c + (s - c) * (1 - i) + (o - c) * (1 - a);
}
// 5459
var yb = 0.09;
// 5460
var bb = 0.17;
// 5461
var xb = 0.045;
// 5462
function Sb(e, t) {
  let n = Math.min(roadDistance(e), roadDistance(t)) - ROAD_HALF;
  return Math.min(1, Math.max(0, (n - 1.6) / 4));
}
// 5466
var Cb = 0.43;
// 5467
var wb = [
    [-0.78, 0.45, -2.08],
    [0.78, 0.45, -2.08],
    [-0.78, 0.45, 2.08],
    [0.78, 0.45, 2.08],
    [-0.86, 0.95, -1.9],
    [0.86, 0.95, -1.9],
    [-0.86, 0.95, 1.95],
    [0.86, 0.95, 1.95],
    [-0.64, 1.62, -0.25],
    [0.64, 1.62, -0.25],
    [-0.62, 1.68, 1.1],
    [0.62, 1.68, 1.1],
  ];
// 5481
var Tb = [
    [-T_, REAR_AXLE],
    [T_, REAR_AXLE],
    [-T_, FRONT_AXLE],
    [T_, FRONT_AXLE],
  ];
// 5487
var Eb = () => ({
    drops: [0, 0, 0, 0],
    flats: [0.02, 0.02, 0.02, 0.02],
    lift: 0,
    pivot: 0,
    turned: 0,
    rate: 0,
    blur: 0,
    isDown: !0,
    ground: 0,
    sunk: 0,
  });
// 5499
var e8 = new Vector3();
// 5500
var t8 = new Vector3();
// 5501
var n8 = new Quaternion();
// 5502
var r8 = new Vector3(1, 0, 0);
// 5503
var i8 = [0, 0, 0, 0];
// 5504
var a8 = new Vector3(1, 1, 1);
// 5505
var o8 = new Vector3();
// 5506
function poseWheels(e, t, n, r, i, a) {
  let o = e.mode === MODE.Ground && !(e.above > 0.02);
  t.pivot = o ? t.pivot * Math.exp(-i * 5) : 0.85;
  let { x: s, y: c, z: l } = e.position;
  if (o) {
    let r = Math.cos(e.yaw),
      i = Math.sin(e.yaw),
      a = 0,
      o = 0;
    for (let [e, t] of Tb) {
      let n = vb(s + r * e + i * t, l - i * e + r * t);
      t < 0 ? (a += n / 2) : (o += n / 2);
    }
    if (((t.ground = (a + o) / 2), e.carriedAge >= e.carriedFor || e.carriedFor === void 0)) {
      let e =
          Math.asin(Math.max(-1, Math.min(1, e8.set(0, 0, -1).applyQuaternion(n).y))) -
          Math.atan2(a - o, FRONT_AXLE - REAR_AXLE),
        t = 0.1;
      Math.abs(e) > t && n.multiply(n8.setFromAxisAngle(r8, Math.sign(e) * t - e));
    }
  } else t.ground = vb(s, l);
  (e8.set(0, -t.pivot, 0).applyQuaternion(n),
    (e8.x += s),
    (e8.y += (o ? t.ground : c) + t.pivot + x_ - Cb),
    (e8.z += l),
    a.compose(e8, n, a8));
  let u = -99;
  if (e.mode !== MODE.Lifted)
    for (let e of wb) {
      t8.set(e[0], e[1], e[2]).applyMatrix4(a);
      let t = vb(t8.x, t8.z) - t8.y - 0.03;
      t > u && ((u = t), o8.copy(t8));
    }
  (Tb.forEach(([t, n], r) => {
    t8.set(t, Cb, n).applyMatrix4(a);
    let i = vb(t8.x, t8.z),
      o = (i8[r] = t8.y - x_ - i);
    e.mode !== MODE.Lifted && -o - yb > u && ((u = -o - yb), o8.set(t8.x, i, t8.z));
  }),
    (t.lift = Math.max(0, u, t.lift * Math.exp(-i * (o ? 9 : 40)))));
  let d = t.lift + (o ? r : 0);
  ((t.sunk += ((o ? xb * Sb(s, l) : 0) - t.sunk) * Math.min(1, i * 12)),
    (a.elements[13] = (a.elements[13] ?? 0) + d - t.sunk));
  let f = t.isDown;
  u > -0.04 ? (t.isDown = !0) : u < -0.55 && !o && (t.isDown = !1);
  for (let e = 0; e < 4; e++) {
    let n = (i8[e] ?? 0) + d;
    if (o || t.isDown) {
      let r = Math.max(-0.09, Math.min(bb, n)),
        a = n > bb ? 0 : 0.02 + Math.max(0, -n) * 0.36,
        o = t.flats[e] ?? 0;
      ((t.flats[e] = o + (a - o) * Math.min(1, i * 30)), (t.drops[e] = r + (t.flats[e] ?? 0)));
    } else {
      let n = t.drops[e] ?? 0;
      ((t.drops[e] = n + (bb - n) * Math.min(1, i * 9)), (t.flats[e] = 0));
    }
  }
  o ? (t.rate = e.speed / x_) : (t.rate *= Math.exp(-i * 0.45));
  let p = t.rate * i;
  t.turned = (t.turned + Math.sign(p) * Math.min(Math.abs(p), 0.29)) % (Math.PI * 2);
  let m = Math.min(1, Math.max(0, (Math.abs(t.rate) - 9) / 26));
  return ((t.blur = m * m * (3 - 2 * m)), !f && t.isDown);
}
// 5569
var c8 = (e, t, n) => n.set(Tb[t]?.[0] ?? 0, Cb - (e.drops[t] ?? 0), Tb[t]?.[1] ?? 0);
// 5570
var l8 = new WeakMap();
// 5571
var u8 = new WeakMap();
// 5572
function d8(e, t) {
  l8.set(e, t);
}
// 5575
function f8(e, t) {
  u8.set(e, t);
}
// 5578
var p8 = new WeakMap();
// 5579
var m8 = new WeakSet();
// 5580
function h8(e, t) {
  let n = p8.get(e);
  if (n) return (e.lights && n.lightsNode !== t && Object.assign(n, { lightsNode: t, needsUpdate: !0 }), n);
  let r = e.isMeshStandardNodeMaterial ? new MeshLambertNodeMaterial().copy(e) : e.clone();
  (Object.assign(r, l8.get(e)), (r.name = e.name), (r.forceSinglePass = !0));
  let i = bv(e);
  return (i && withAirAndDust(r, i.much), e.lights && (r.lightsNode = t), p8.set(e, r), m8.add(r), r);
}
// 5588
var g8 = new WeakMap();
// 5589
function createLightSet(e) {
  let t = lights(e);
  return (e, n) =>
    e.traverse((e) => {
      let r = e;
      if (!r.material) return;
      if (!n) {
        let e = g8.get(r);
        (e && Object.assign(r, e), g8.delete(r));
        return;
      }
      let { material: i, geometry: a } = r;
      m8.has([i].flat()[0]) ||
        (g8.set(r, { material: i, geometry: a }),
        (r.material = Array.isArray(i) ? i.map((e) => h8(e, t)) : h8(i, t)),
        (r.geometry = u8.get(a) ?? a));
    });
}
// 5607
async function v8(e, t, n) {
  let r = await fetch(e, t);
  if (!r.ok || !r.body) throw Error(`${e} answered ${r.status}.`);
  let i = [],
    a = r.body.getReader();
  for (let e = await a.read(); !e.done; e = await a.read()) (i.push(e.value), n?.());
  return new Uint8Array(await new Blob(i).arrayBuffer());
}
// 5615
async function y8(e) {
  let t = new AbortController(),
    { signal: n } = t,
    r = () => {},
    i = () => {},
    a = new Promise((e) => {
      i = () => {
        (r(), (r = afterVisibleSeconds(8, () => e(void 0))));
      };
    });
  i();
  let o = v8(e, { signal: n }, i),
    s = Promise.race([a, o.catch(() => void 0)]).then((t) => t ?? v8(e, { signal: n, cache: `no-store` }));
  try {
    return await Promise.any([o, s]);
  } catch (t) {
    console.error(`${e} was not read.`, t);
    return;
  } finally {
    (r(), t.abort());
  }
}
// 5637
var readCarModel = async (e) => {
    let t = await y8(e);
    return t && bake(`model`, t);
  };
// 5641
var x8 = new Map();
// 5642
async function loadCarModel(e) {
  let t = x8.get(e) ?? readCarModel(e);
  x8.delete(e);
  let n = await t;
  if (!n) throw Error(`${e} was not read.`);
  let r = { ...n, meshes: {} };
  for (let [e, { index: t, ...i }] of Object.entries(n.meshes)) {
    let n = new InstancedBufferGeometry();
    for (let [e, t] of Object.entries(i)) {
      let r = t instanceof Uint8Array;
      n.setAttribute(e, new BufferAttribute(t, r ? 4 : e === `uv` ? 2 : 3, r));
    }
    (n.setIndex(new BufferAttribute(t, 1)), (n.instanceCount = 0), (r.meshes[e] = n));
  }
  return r;
}
// 5658
function packageTexture(e, t = !1) {
  let n = loadImageTexture(e, { flipY: !1 }).clone();
  return (
    (n.anisotropy = byQuality(16, t ? 2 : 12)),
    t && (n.wrapS = n.wrapT = RepeatWrapping),
    (n.onUpdate = () => {
      let t = n.image;
      if (typeof ImageBitmap > `u` || !(t instanceof ImageBitmap)) return;
      n.onUpdate = null;
      let r = new Image();
      ((r.onload = () => {
        ((n.image = r), t.close());
      }),
        (r.src = e));
    }),
    n
  );
}
// 5676
var w8;
// 5677
var grimeTexture = () =>
    (w8 ??= packageTexture(
      isPhone
        ? `./assets/grime-small.webp`
        : './assets/grime-B9vtZfao.webp',
      !0,
    ));
// 5684
async function loadPlainParts(e) {
  let t = await y8(e),
    n = t && (await bake(`plain`, t));
  if (!n) throw Error(`${e} was not read.`);
  return (t, r, i) => {
    let a = n[t];
    if (!a) throw Error(`${e} lacks ${t}. Run tools/plainCars.mjs again.`);
    return {
      mesh: Object.fromEntries(Object.entries(r.attributes).map(([e, { array: t }]) => [e, t])),
      order: a,
      part: i,
    };
  };
}
// 5698
var ex = StreamDrawUsage;
// 5699
function tx(e, t, n) {
  (e.updateRanges.length > 16 ? nx(e) : e.addUpdateRange(t, n), (e.needsUpdate = !0));
}
// 5702
function nx(e) {
  (e.clearUpdateRanges(), e.addUpdateRange(0, e.array.length), (e.needsUpdate = !0));
}
// 5705
function rx(e, t, n = 1) {
  let r = -1,
    i = 0;
  return {
    note(e) {
      (r < 0 && (r = e), i++);
    },
    send() {
      if (!i) return;
      let a = Math.min(i, e - r);
      for (let o of t) {
        let t = o.itemSize * n;
        i >= e ? nx(o) : (tx(o, r * t, a * t), a < i && tx(o, 0, (i - a) * t));
      }
      ((r = -1), (i = 0));
    },
  };
}
// 5723
var ix = uniform(0).setGroup(renderGroup);
// 5724
var ax = uniform(new Vector3());
// 5725
var ox = uniform(new Vector4());
// 5726
function sx(e, t) {
  let n = new PlaneGeometry(1, 1),
    r = new InstancedBufferGeometry();
  ((r.index = n.index),
    r.setAttribute(`position`, n.getAttribute(`position`)),
    r.setAttribute(`uv`, n.getAttribute(`uv`)));
  let i = () => {
      let t = new InstancedBufferAttribute(new Float32Array(e * 4), 4);
      return (t.setUsage(ex), t);
    },
    a = i(),
    o = i(),
    s = i();
  for (let t = 0; t < e; t++) a.setW(t, -1e3);
  (r.setAttribute(`birth`, a), r.setAttribute(`way`, o), r.setAttribute(`look`, s), (r.instanceCount = e));
  let c = attribute(`birth`, `vec4`),
    l = attribute(`way`, `vec4`),
    u = attribute(`look`, `vec4`),
    d = ix.sub(c.w),
    f = max(l.w, 0.01),
    p = clamp(d.div(f), 0, 1),
    m = t ? 1.1 : 1.9,
    h = float(1)
      .sub(exp(d.mul(-m)))
      .div(m),
    g = c.xyz,
    _ = vec2(shared.foot.x, shared.foot.y).sub(g.xz),
    v = max(length(_), 1),
    y = _.div(v),
    b = clamp(float(46).div(v), 0, 1.3).mul(t ? 0.3 : 1),
    x = vec3(y.y.mul(0.9).add(y.x.mul(0.35)), t ? 0 : 0.22, y.x.mul(-0.9).add(y.y.mul(0.35))).mul(
      b.mul(d).mul(d).mul(6),
    ),
    S = g
      .add(l.xyz.mul(h))
      .add(x)
      .add(vec3(0, t ? d.mul(d).mul(-6) : d.mul(0.5), 0)),
    C = u.w,
    w = d.greaterThan(0).and(d.lessThan(f)),
    T = new MeshBasicNodeMaterial({ transparent: !0, depthWrite: !1 });
  T.fog = !1;
  let E = positionGeometry,
    D = u.z,
    O = S.sub(cameraPosition);
  if (t) {
    ((T.blending = AdditiveBlending), (T.side = DoubleSide));
    let e = l.xyz.mul(exp(d.mul(-m))).add(vec3(0, d.mul(-12), 0)),
      t = normalize(e),
      n = normalize(t.cross(O)),
      r = S.add(t.mul(E.y.mul(C).mul(clamp(length(e).mul(0.04), 0.3, 1.5)))).add(n.mul(E.x.mul(C).mul(0.032)));
    T.vertexNode = cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(select(w, r, vec3(0, -9999, 0)), 1)));
    let i = varying(pow(p.oneMinus(), 1.5).mul(smoothstep(2.5, 7, length(O)))),
      a = smoothstep(0.5, 0.1, uv_().x.sub(0.5).abs()).mul(smoothstep(0.5, 0.2, uv_().y.sub(0.5).abs()));
    ((T.colorNode = varying(u.xyz).mul(i).mul(a)), (T.opacityNode = float(1)));
  } else {
    let e = varying(c.w.mul(17.3).add(g.x)),
      t = c.w.mul(9).add(g.z).add(d.mul(0.7)),
      n = cos(t),
      r = sin(t),
      i = C.mul(mix(float(0.42), float(1.9), pow(p, 0.6))),
      a = cameraViewMatrix.mul(vec4(S, 1)),
      o = vec2(E.x.mul(n).sub(E.y.mul(r)), E.x.mul(r).add(E.y.mul(n))).mul(i),
      s = vec4(a.x.add(o.x), a.y.add(o.y), a.z, 1);
    T.vertexNode = select(w, cameraProjectionMatrix.mul(s), vec4(0, 0, 2, 1));
    let l = uv_().sub(0.5),
      f = texture3D(noise(), vec3(l.x.mul(0.55), l.y.mul(0.55), e.mul(0.137).add(varying(d).mul(0.05)))).r,
      m = smoothstep(0.5, 0.08, length(l).add(f.sub(0.5).mul(0.34))),
      h = ax.sub(cameraPosition),
      _ = O.dot(h).div(max(h.dot(h), 1)),
      v = length(O.sub(h.mul(_))),
      y = float(1).sub(
        smoothstep(8, 3, v)
          .mul(smoothstep(1.12, 0.92, _))
          .mul(smoothstep(0, 0.05, _))
          .mul(0.85),
      ),
      b = ox.xyz.sub(cameraPosition),
      x = O.dot(b).div(max(b.dot(b), 1)),
      k = float(1).sub(
        smoothstep(8.5, 4, length(O.sub(b.mul(x))))
          .mul(smoothstep(1.3, 1, x))
          .mul(ox.w),
      ),
      A = varying(
        D.mul(smoothstep(0, 0.08, p))
          .mul(pow(p.oneMinus(), 1.4))
          .mul(smoothstep(2, 11, length(O)))
          .mul(y)
          .mul(k),
      ),
      j = varying(S),
      ee = clamp(l.y.mul(0.9).add(0.55).add(f.sub(0.5).mul(0.8)), 0, 1),
      te = mix(vec3(0.42, 0.45, 0.47), vec3(1.55, 1.24, 0.86), ee),
      ne = varying(u.x),
      M = mix(vec3(0.125, 0.088, 0.055), vec3(0.2, 0.2, 0.19), ne)
        .mul(te)
        .mul(varying(u.y));
    ((T.colorNode = airColor(M, j)), d8(T, { colorNode: xv(M, S) }), (T.opacityNode = m.mul(A)));
  }
  let k = new Mesh(r, T);
  ((k.frustumCulled = !1), (k.renderOrder = t ? 32 : 24));
  let A = 0,
    j = rx(e, [a, o, s]);
  return {
    mesh: k,
    spawn(n, r, i, c, l, u, d, f, p, m, h, g) {
      (a.setXYZW(A, n, r, i, ix.value - 5e-4),
        o.setXYZW(A, c, l, u, d),
        s.setXYZW(A, p, m, t ? h : g, f),
        j.note(A),
        (A = (A + 1) % e));
    },
    flush() {
      j.send();
    },
  };
}
// 5843
var dustCloud = sx(2600, !1);
// 5844
var dirtSpray = sx(900, !0);
// 5845
var puffShare = 1;
// 5846
var dx = 0;
// 5847
function puff(e, t, n, r, i, a, o, s, c, l = 0, u = 1) {
  (dx += puffShare) < 1 || ((dx %= 1), dustCloud.spawn(e, t, n, r, i, a, o, s * puffShare ** -0.3, l, u, 0, c));
}
// 5850
function flatPuff(e, t, n, r, i, a, o, s, c, l, u) {
  dirtSpray.spawn(e, t, n, r, i, a, o, s, c, l, u, 1);
}
// 5853
var warmFrames = 12;
// 5854
var isWarming = () => warmFrames > 0;
// 5855
var gx = [0.075, 0.047, 0.03];
// 5856
var _x = [0.125, 0.084, 0.052];
// 5857
var vx = {
    isPaved: !0,
    soil: [0.05, 0.048, 0.047],
    dust: [0.17, 0.165, 0.155],
    grown: [0.1, 0.09, 0.07],
    green: 0,
    wet: 1,
  };
// 5865
var yx = {
    isPaved: !1,
    soil: _x,
    dust: [0.16, 0.117, 0.077],
    grown: [0.16, 0.13, 0.058],
    green: 0.8,
    wet: 0.3,
  };
// 5873
var bx = {
    [CROP.Pasture]: {
      isPaved: !1,
      soil: gx,
      dust: [0.115, 0.082, 0.054],
      grown: [0.1, 0.105, 0.04],
      green: 1,
      wet: 0.7,
    },
    [CROP.Wheat]: {
      isPaved: !1,
      soil: _x,
      dust: [0.2, 0.147, 0.088],
      grown: [0.33, 0.235, 0.1],
      green: 1,
      wet: 0.1,
    },
    [CROP.Rows]: {
      isPaved: !1,
      soil: gx,
      dust: [0.115, 0.08, 0.052],
      grown: [0.06, 0.08, 0.03],
      green: 0.7,
      wet: 0.8,
    },
    [CROP.Plowed]: {
      isPaved: !1,
      soil: gx,
      dust: [0.12, 0.082, 0.055],
      grown: [0.1, 0.07, 0.04],
      green: 0.08,
      wet: 0.85,
    },
    [CROP.Hay]: {
      isPaved: !1,
      soil: _x,
      dust: [0.24, 0.18, 0.1],
      grown: [0.36, 0.265, 0.11],
      green: 0.9,
      wet: 0,
    },
    [CROP.Stubble]: {
      isPaved: !1,
      soil: _x,
      dust: [0.26, 0.195, 0.115],
      grown: [0.32, 0.24, 0.12],
      green: 0.7,
      wet: 0,
    },
  };
// 5923
var xx = createFieldProbe();
// 5924
function groundKind(e, t) {
  return isRoad(e, t) ? vx : (fieldAt(e, t, xx), xx.edge > 0 && xx.field ? bx[xx.field.crop] : yx);
}
// 5927
var Cx = [0.3, 0.325, 0.35];
// 5928
function wx(e, t, n, r, i, a) {
  let o = Math.hypot(r.x, r.z),
    s = Math.min(1, o / 32);
  if (a.isPaved) {
    (p5.add(
      e + Z(0.2),
      t + 0.3,
      n + Z(0.2),
      r.x * 0.5 + Z(0.9),
      0.4 + Math.random() * 1.3 * s,
      r.z * 0.5 + Z(0.9),
      0.45 + Math.random() * 0.45,
      0.75 + Math.random() * 0.5 + i * 0.5,
      0,
      0.09 + s * 0.09 + i * 0.1,
      Cx,
      5e-4,
      t,
    ),
      Math.random() < 0.3 * s &&
        p5.add(
          e + Z(0.1),
          t + 0.1,
          n + Z(0.1),
          r.x * 0.55 + Z(0.8),
          1.4 + Math.random() * 2.2 * s,
          r.z * 0.55 + Z(0.8),
          0.35 + Math.random() * 0.25,
          0.22 + Math.random() * 0.25,
          1,
          0.34,
          Cx,
        ));
    return;
  }
  if (Math.random() < a.wet * 0.55) {
    p5.add(
      e + Z(0.12),
      t + 0.25,
      n + Z(0.12),
      r.x * (0.45 + Math.random() * 0.25) + Z(0.7),
      2 + Math.random() * 4.2 * s,
      r.z * (0.45 + Math.random() * 0.25) + Z(0.7),
      0.6 + Math.random() * 0.4,
      0.2 + Math.random() * 0.4 + i * 0.35,
      1,
      0.9,
      Math.random() < a.green * 0.35 ? Ex(a) : a.soil,
    );
    return;
  }
  let c = 1 - a.wet;
  p5.add(
    e + Z(0.25),
    t + 0.25,
    n + Z(0.25),
    r.x * 0.24 + Z(1.4),
    0.9 + Math.random() * 1.6,
    r.z * 0.24 + Z(1.4),
    0.9 + Math.random() * (0.5 + c * 0.9),
    1 + c * 0.5 + i * 0.7,
    0,
    0.18 + c * 0.15 + i * 0.1,
    a.dust,
    5e-4,
    t,
  );
}
// 5996
var Tx = [0, 0, 0];
// 5997
var Ex = ({ grown: e, soil: t }) => {
    for (let n = 0; n < 3; n++) Tx[n] = (e[n] ?? 0) * 0.55 + (t[n] ?? 0) * 0.5;
    return Tx;
  };
// 6001
var Z = (e) => (Math.random() - 0.5) * 2 * e;
// 6002
var e5 = 760;
// 6003
var t5 = 440;
// 6004
var carDetail = 1;
// 6005
var puffSize = 1;
// 6006
var i5 = 0.46;
// 6007
function a5(e, t) {
  let n = new PlaneGeometry(1, 1),
    r = new InstancedBufferGeometry();
  ((r.index = n.index),
    r.setAttribute(`position`, n.getAttribute(`position`)),
    r.setAttribute(`uv`, n.getAttribute(`uv`)),
    (r.instanceCount = e5));
  let i = [`birth`, `way`, `look`, `tint`].map((e) => {
      let t = new InstancedBufferAttribute(new Float32Array(e5 * 4), 4);
      return (t.setUsage(ex), r.setAttribute(e, t), t);
    }),
    [a, o, s, c] = i;
  for (let e = 0; e < e5; e++) a.setW(e, -1e3);
  let l = new CircleGeometry(i5, 8),
    u = new InstancedBufferGeometry();
  ((u.index = l.index),
    u.setAttribute(`position`, l.getAttribute(`position`)),
    [`birth`, `way`, `look`, `tint`].forEach((e, t) => u.setAttribute(e, i[t])),
    (u.instanceCount = t5),
    f8(r, u));
  let d = attribute(`birth`, `vec4`),
    f = attribute(`way`, `vec4`),
    p = attribute(`look`, `vec4`),
    m = varying(attribute(`tint`, `vec4`)),
    h = ix.sub(d.w),
    g = clamp(h.div(max(f.w, 0.01)), 0, 1),
    _ = p.y,
    v = mix(float(2.1), float(0.75), _),
    y = float(1)
      .sub(exp(h.mul(v).negate()))
      .div(v),
    b = vec2(shared.foot.x, shared.foot.y).sub(d.xz),
    x = max(length(b), 1),
    S = b.div(x),
    C = vec3(S.y.mul(0.9).add(S.x.mul(0.35)), 0.1, S.x.mul(-0.9).add(S.y.mul(0.35))).mul(
      clamp(float(40).div(x), 0, 1.2)
        .mul(h)
        .mul(h)
        .mul(mix(float(4), float(0.8), _)),
    ),
    w = d.xyz
      .add(f.xyz.mul(y))
      .add(C)
      .add(vec3(0, h.mul(h).mul(_).mul(-7.5).add(h.mul(_.oneMinus()).mul(0.45)), 0)),
    T = f.xyz.mul(exp(h.mul(v).negate())).add(vec3(0, h.mul(_).mul(-15).add(0.01), 0)),
    E = w.sub(cameraPosition),
    D = length(E),
    O = p.w.mul(40).add(h.mul(0.5)),
    k = cameraViewMatrix,
    A = vec3(k.element(0).x, k.element(1).x, k.element(2).x),
    j = vec3(k.element(0).y, k.element(1).y, k.element(2).y),
    ee = _.greaterThan(0.5),
    te = select(ee, normalize(T), A.mul(sin(O)).add(j.mul(cos(O)))),
    ne = normalize(te.cross(E)),
    M = p.x.mul(select(ee, mix(float(0.45), float(1.25), pow(g, 0.6)), mix(float(0.35), float(1.75), pow(g, 0.5)))),
    re = select(ee, clamp(length(T).mul(0.09), 0, 1.1).add(1), p.w.mul(0.8).add(1)),
    N = positionGeometry,
    ie = h.greaterThan(0).and(h.lessThan(f.w)),
    ae = w.add(te.mul(N.y.mul(M).mul(re))).add(ne.mul(N.x.mul(M))),
    oe = new MeshBasicNodeMaterial({ transparent: !0, depthWrite: !1, side: DoubleSide });
  ((oe.fog = !1), (oe.vertexNode = select(ie, cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(ae, 1))), vec4(0, 0, 2, 1))));
  let se = uv_().sub(0.5),
    ce = varying(p.w),
    le = varying(_),
    ue = varying(g),
    de = texture(typeof document > `u` ? new Texture() : grimeTexture()),
    fe = vec2(ce.mul(7.13), ce.mul(3.77)),
    pe = de.sample(se.mul(vec2(0.62, 0.44)).add(fe)),
    me = de.sample(
      se
        .mul(0.16)
        .add(fe.mul(1.7))
        .add(vec2(0, varying(h).mul(0.012))),
    ),
    he = length(se).mul(2),
    ge = pe.r
      .mul(0.62)
      .add(pe.g.mul(0.3))
      .add(me.g.mul(0.35))
      .add(he.oneMinus().mul(0.95))
      .sub(0.62)
      .sub(ue.mul(0.62)),
    _e = smoothstep(0, mix(float(0.2), float(0.55), ue), ge)
      .mul(0.62)
      .add(smoothstep(-0.6, 0.35, ge).mul(0.38))
      .mul(smoothstep(1, 0.55, he))
      .mul(ue.mul(0.2).oneMinus()),
    ve = smoothstep(0.98, 0.1, he.add(me.g.sub(0.5).mul(0.85)).add(pe.g.sub(0.5).mul(0.75))).mul(smoothstep(1, 0.72, he)),
    ye = ax.sub(cameraPosition),
    be = ox.xyz.sub(cameraPosition),
    xe = (e) => {
      let t = e.dot(ye).div(max(ye.dot(ye), 1)),
        n = length(e.div(max(t, 0.05)).sub(ye)),
        r = float(1).sub(
          smoothstep(4.8, 1.7, n)
            .mul(smoothstep(1.12, 0.9, t))
            .mul(0.82),
        ),
        i = e.dot(be).div(max(be.dot(be), 1)),
        a = length(e.div(max(i, 0.05)).sub(be));
      return r.mul(
        float(1).sub(
          smoothstep(6, 2.8, a)
            .mul(smoothstep(1.25, 1, i))
            .mul(ox.w),
        ),
      );
    },
    Se = p.z
      .mul(smoothstep(0, 0.05, g))
      .mul(select(ee, smoothstep(1, 0.8, g), pow(g.oneMinus(), 1.3)))
      .mul(smoothstep(mix(float(4), float(1.2), _), mix(float(11), float(9), _), D)),
    Ce = varying(Se),
    we = normalize(
      varying(ne)
        .mul(se.x)
        .add(varying(te).mul(se.y))
        .mul(2)
        .sub(normalize(varying(E)).mul(0.55)),
    ),
    Te = mix(me.g, pe.g, 0.45).sub(0.5),
    Ee = clamp(we.dot(shared.sun).mul(0.55).add(0.42).add(we.y.mul(0.2)).add(Te.mul(1.05)), 0, 1),
    et = mix(vec3(0.4, 0.42, 0.46), vec3(1.75, 1.32, 0.88), Ee);
  oe.colorNode = airColor(m.rgb.mul(et).mul(mix(float(1), pe.r.mul(0.9).add(0.55), le)), varying(ae));
  let tt = smoothstep(0.02, 0.5, varying(ae).y.sub(m.w));
  ((oe.opacityNode = mix(ve.mul(tt), _e, le)
    .mul(Ce)
    .mul(xe(varying(ae.sub(cameraPosition))))),
    d8(
      oe,
      (function () {
        let e = positionGeometry.xy,
          t = de.sample(varying(e.mul(vec2(0.5, 0.38)).add(fe))),
          n = varying(e),
          r = length(n).mul(2),
          i = t.r.mul(0.62).add(t.g.mul(0.65)).add(r.oneMinus().mul(0.95)).sub(0.62).sub(ue.mul(0.62)),
          a = smoothstep(0, varying(mix(float(0.2), float(0.55), g)), i)
            .mul(0.62)
            .add(smoothstep(-0.6, 0.35, i).mul(0.38))
            .mul(smoothstep(i5 * 2, 0.55, r))
            .mul(ue.mul(0.2).oneMinus()),
          o = smoothstep(0.98, 0.1, r.add(t.g.sub(0.5).mul(1.6))).mul(smoothstep(i5 * 2, 0.66, r)),
          s = E.div(max(D, 0.01)).mul(0.55),
          c = ne.mul(e.x).add(te.mul(e.y)).mul(2).sub(s).mul(1.2),
          l = varying(c.dot(shared.sun).mul(0.55).add(0.42).add(c.y.mul(0.2))),
          u = mix(vec3(0.4, 0.42, 0.46), vec3(1.75, 1.32, 0.88), clamp(l.add(t.g.sub(0.5).mul(1.05)), 0, 1));
        return {
          colorNode: xv(m.rgb.mul(u).mul(mix(float(1), t.r.mul(0.9).add(0.55), le)), ae),
          opacityNode: mix(o.mul(tt), a, le).mul(varying(Se.mul(xe(ae.sub(cameraPosition))))),
        };
      })(),
    ));
  let nt = new Mesh(r, oe);
  ((nt.frustumCulled = !1), (nt.renderOrder = e));
  let rt = 0,
    it = 0,
    at = rx(e5, i);
  return {
    mesh: nt,
    add(e, n, r, i, l, u, d, f, p, m, h, _ = 5e-4, v = -1e3) {
      let y = p < 0.2,
        b = y ? puffSize : 1;
      if (Math.random() > (y ? g * t : g) / b) return;
      let x = 0.75 + Math.random() * 0.5;
      (a.setXYZW(rt, e, n, r, ix.value - _),
        o.setXYZW(rt, i, l, u, d),
        s.setXYZW(rt, f, p, y ? (b > 1 ? 1 - (1 - m * 0.8) ** b : m * 0.8) : m, Math.random()),
        c.setXYZW(rt, h[0] * x, h[1] * x, h[2] * x, v),
        at.note(rt),
        (rt = (rt + 1) % (puffSize > 1 ? t5 : e5)),
        (it = Math.max(it, ix.value + d)));
    },
    flush() {
      ((nt.visible = isWarming() || ix.value < it + 0.1), at.send());
    },
  };
}
// 6184
var o5 = 21;
// 6185
var s5 = new Quaternion();
// 6186
var c5 = new Vector3();
// 6187
function l5(e, t, n, r, i, a, o = !0) {
  let s = n > 100,
    c = new InstancedMesh(e, withAir(t), n);
  (c.instanceMatrix.setUsage(ex),
    (c.frustumCulled = !1),
    (c.castShadow = o),
    (c.receiveShadow = !0),
    (c.count = 0),
    (c.visible = !1));
  let l = new InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
  c.instanceColor = l;
  let u = new Float64Array(n * o5),
    d = 0,
    f = !1;
  return {
    mesh: c,
    add(e, t, r, i, a, o, c, l, p, m = 14) {
      if (s && Math.random() > carDetail) return;
      d >= n && (u.copyWithin(0, o5, d * o5), d--);
      let h = d * o5;
      (d++,
        (f = !0),
        s5.random(),
        c5.set(Z(1), Z(1), Z(1)).normalize(),
        (u[h + 0] = e),
        (u[h + 1] = t),
        (u[h + 2] = r),
        (u[h + 3] = i),
        (u[h + 4] = a),
        (u[h + 5] = o),
        (u[h + 6] = s5.x),
        (u[h + 7] = s5.y),
        (u[h + 8] = s5.z),
        (u[h + 9] = s5.w),
        (u[h + 10] = c5.x),
        (u[h + 11] = c5.y),
        (u[h + 12] = c5.z),
        (u[h + 13] = Z(m)),
        (u[h + 14] = c),
        (u[h + 15] = 0),
        (u[h + 16] = l),
        (u[h + 17] = 0));
      let g = 0.7 + Math.random() * 0.6;
      ((u[h + 18] = p[0] * g), (u[h + 19] = p[1] * g), (u[h + 20] = p[2] * g));
    },
    step(e) {
      let t = 0;
      for (let n = 0; n < d; n++) {
        let r = n * o5,
          i = (u[r + 15] ?? 0) + e;
        i > (u[r + 16] ?? 0) || ((u[r + 15] = i), t !== n && u.copyWithin(t * o5, r, r + o5), t++);
      }
      (t !== d && (f = !0), (d = t), (c.count = Math.max(d, +!!isWarming())), (c.visible = c.count > 0));
      let { instanceMatrix: n } = c,
        o = n.array;
      if (!d) {
        if (!isWarming()) return;
        (o.fill(0, 0, 16), (o[15] = 1), n.clearUpdateRanges(), (n.needsUpdate = !0));
        return;
      }
      let s = Math.exp(-e * a),
        p = shared.eye.value,
        m = p.x,
        h = p.y,
        g = p.z;
      for (let t = 0; t < d; t++) {
        let n = t * o5,
          a = u[n + 14],
          c = u[n + 0],
          l = u[n + 1],
          d = u[n + 2],
          f = u[n + 6],
          p = u[n + 7],
          _ = u[n + 8],
          v = u[n + 9];
        if (!u[n + 17]) {
          let t = u[n + 3] * s,
            o = (u[n + 4] - 15 * e) * s,
            m = u[n + 5] * s;
          ((c += t * e), (l += o * e), (d += m * e));
          let h = (u[n + 13] * e) / 2,
            g = Math.sin(h),
            y = Math.cos(h),
            b = u[n + 10] * g,
            x = u[n + 11] * g,
            S = u[n + 12] * g,
            C = b * v + y * f + x * _ - S * p,
            w = x * v + y * p + S * f - b * _,
            T = S * v + y * _ + b * p - x * f;
          ((v = y * v - b * f - x * p - S * _), (f = C), (p = w), (_ = T));
          let E = heightAt(c, d) + r * a;
          if (l < E && o < 0) {
            l = E;
            let e = Math.sqrt(t * t + m * m);
            ((o *= -i * (0.6 + Math.random() * 0.8)),
              (t = t * 0.62 + Z(e * 0.12)),
              (m = m * 0.62 + Z(e * 0.12)),
              c5.set(m, Z(e * 0.3), -t).normalize(),
              (u[n + 10] = c5.x),
              (u[n + 11] = c5.y),
              (u[n + 12] = c5.z),
              (u[n + 13] = Math.min(22, e / Math.max(0.05, a))),
              o < 0.7 && e < 1.6 && (u[n + 17] = 1));
          }
          ((u[n + 0] = c),
            (u[n + 1] = l),
            (u[n + 2] = d),
            (u[n + 3] = t),
            (u[n + 4] = o),
            (u[n + 5] = m),
            (u[n + 6] = f),
            (u[n + 7] = p),
            (u[n + 8] = _),
            (u[n + 9] = v));
        }
        let y = Math.sqrt((c - m) ** 2 + (l - h) ** 2 + (d - g) ** 2),
          b = u[n + 15],
          x = a * Math.min(1, (u[n + 16] - b) * 2.5, b * 30, Math.max(0, (y - 2.5) / 5)),
          S = t * 16;
        ((o[S] = (1 - 2 * (p * p + _ * _)) * x),
          (o[S + 1] = 2 * (f * p + v * _) * x),
          (o[S + 2] = 2 * (f * _ - v * p) * x),
          (o[S + 3] = 0),
          (o[S + 4] = 2 * (f * p - v * _) * x),
          (o[S + 5] = (1 - 2 * (f * f + _ * _)) * x),
          (o[S + 6] = 2 * (p * _ + v * f) * x),
          (o[S + 7] = 0),
          (o[S + 8] = 2 * (f * _ + v * p) * x),
          (o[S + 9] = 2 * (p * _ - v * f) * x),
          (o[S + 10] = (1 - 2 * (f * f + p * p)) * x),
          (o[S + 11] = 0),
          (o[S + 12] = c),
          (o[S + 13] = l),
          (o[S + 14] = d),
          (o[S + 15] = 1));
      }
      if ((n.clearUpdateRanges(), n.addUpdateRange(0, d * 16), (n.needsUpdate = !0), f)) {
        f = !1;
        for (let e = 0; e < d; e++) for (let t = 0; t < 3; t++) l.array[e * 3 + t] = u[e * o5 + 18 + t];
        (l.clearUpdateRanges(), l.addUpdateRange(0, d * 3), (l.needsUpdate = !0));
      }
    },
  };
}
// 6331
function u5(e) {
  let t = new IcosahedronGeometry(1, e),
    n = t.getAttribute(`position`);
  for (let e = 0; e < n.count; e++) {
    let [t, r, i] = [n.getX(e), n.getY(e), n.getZ(e)],
      a = Math.sin(t * 3.1 + r * 2.3 + 1) * Math.cos(i * 2.9 - t * 1.7),
      o = Math.sin(t * 11.7 + r * 8.9 + i * 13.3) * Math.cos(t * 7.1 - i * 9.7 + r * 5),
      s = 0.85 + a * 0.3 + o * 0.22;
    n.setXYZ(e, t * s * 1.25, r * s * 0.75, i * s);
  }
  return (t.computeVertexNormals(), t);
}
// 6343
var d5 = (e, t) => {
    let n = new MeshStandardNodeMaterial({ roughness: e, metalness: 0 });
    return (t && (n.side = t), n);
  };
// 6347
var f5 = a5(25, 0.45);
// 6348
var p5 = a5(24, 0.5);
// 6349
var m5 = d5(0.97);
// 6350
m5.colorNode = vec3(1).mul(
  smoothstep(-1, 1, positionLocal.y.add(positionLocal.x.mul(0.4)))
    .mul(0.6)
    .add(0.55),
);
// 6355
var h5 = u5(2);
// 6356
f8(h5, u5(0));
// 6357
var g5 = l5(h5, m5, 420, 0.5, 0.36, 0.25);
// 6358
var _5 = l5(
    (function () {
      let e = [],
        t = [],
        n = 7,
        r = () => (n = (n * 16807) % 0x7fffffff) / 0x7fffffff;
      for (let n = 0; n < 13; n++) {
        let n = r() * Math.PI * 2,
          i = 0.15 + r() * 0.7,
          a = 0.7 + r() * 0.6,
          [o, s] = [Math.cos(n), Math.sin(n)],
          c = (e, t) => {
            let n = i * e * e * a,
              r = 0.034 * (1 - e * 0.9) * t;
            return [o * n - s * r, e * a * (1 - i * 0.3 * e) - 0.2, s * n + o * r];
          };
        for (let [n, r] of [
          [0, 0.5],
          [0.5, 1],
        ]) {
          let i = [c(n, -1), c(n, 1), c(r, 1), c(n, -1), c(r, 1), c(r, -1)];
          for (let t of i) e.push(...t);
          for (let e = 0; e < 6; e++) t.push(o * 0.5, 0.8, s * 0.5);
        }
      }
      let i = new BufferGeometry();
      return (i.setAttribute(`position`, new Float32BufferAttribute(e, 3)), i.setAttribute(`normal`, new Float32BufferAttribute(t, 3)), i);
    })(),
    d5(0.9, DoubleSide),
    200,
    0.12,
    0.12,
    1.4,
  );
// 6392
var v5 = new BufferGeometry();
// 6393
(v5.setAttribute(`position`, new Float32BufferAttribute([-0.5, -0.3, 0, 0.6, -0.2, 0, 0.05, 0.6, 0], 3)),
  v5.setAttribute(`normal`, new Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)));
// 6395
var y5 = l5(v5, d5(0.12, DoubleSide), 300, 0.1, 0.4, 0.5, !1);
// 6396
var b5 = new CylinderGeometry(0.1, 0.1, 0.62, 14);
// 6397
var x5 = new CylinderGeometry(0.03, 0.03, 1.5, 7);
// 6398
var S5 = {
    case: l5(new RoundedBoxGeometry(0.4, 0.22, 0.52, 2, 0.03), d5(0.55), 10, 0.13, 0.4, 0.12),
    roll: l5(b5, d5(0.95), 10, 0.1, 0.3, 0.2),
    can: l5(new RoundedBoxGeometry(0.15, 0.36, 0.28, 2, 0.035), d5(0.5), 10, 0.1, 0.45, 0.12),
    bale: l5(new RoundedBoxGeometry(0.78, 0.36, 0.45, 2, 0.04), d5(0.97), 6, 0.2, 0.22, 0.12),
    pole: l5(x5, d5(0.85), 14, 0.05, 0.3, 0.12),
  };
// 6405
var C5 = {
    wagon: [
      [`case`, [0.045, 0.05, 0.05]],
      [`roll`, [0.12, 0.115, 0.07]],
      [`can`, [0.18, 0.035, 0.02]],
    ],
    pickup: [
      [`bale`, [0.47, 0.29, 0.1]],
      [`can`, [0.18, 0.035, 0.02]],
      [`pole`, [0.15, 0.11, 0.07]],
      [`pole`, [0.15, 0.11, 0.07]],
      [`pole`, [0.15, 0.11, 0.07]],
    ],
    hatch: [
      [`roll`, [0.12, 0.115, 0.07]],
      [`roll`, [0.1, 0.035, 0.025]],
      [`can`, [0.18, 0.035, 0.02]],
      [`pole`, [0.1, 0.095, 0.09]],
      [`pole`, [0.1, 0.095, 0.09]],
    ],
  };
// 6426
var w5 = d5(0.6);
// 6427
var T5 = l5(new RoundedBoxGeometry(0.95, 0.055, 0.02, 1, 0.008), w5, 10, 0.03, 0.35, 0.3);
// 6428
var E5 = l5(new RoundedBoxGeometry(0.08, 0.165, 0.235, 2, 0.03), d5(0.35), 8, 0.06, 0.4, 0.12);
// 6429
var e7 = new Shape();
// 6430
for (let [e, t] of [
  [-0.56, -0.2],
  [-0.58, 0.16],
  [-0.44, 0.26],
  [0.1, 0.3],
  [0.5, 0.24],
  [0.6, 0.08],
  [0.56, -0.24],
  [0.36, -0.26],
])
  e7.lineTo(e, t);
// 6441
e7.absarc(0.02, -0.26, 0.34, 0, Math.PI, !1);
// 6442
var t7 = new ShapeGeometry(e7, 10);
// 6446
t7.computeVertexNormals();
// 6447
var r7 = d5(0.36, DoubleSide);
// 6448
var i7 = positionGeometry;
// 6449
var a7 = smoothstep(
    0.62,
    0.36,
    length(i7.xy.sub(vec2(0.02, -0.26)))
      .add(sin(i7.x.mul(31)).mul(0.035))
      .add(sin(i7.x.mul(13).add(i7.y.mul(17))).mul(0.05)),
  );
// 6456
var o7 = sin(i7.x.mul(9).add(i7.y.mul(14)))
    .mul(0.16)
    .add(0.62);
// 6459
r7.colorNode = select(frontFacing, vec3(mix(o7, 0.12, a7)), vec3(0.1));
// 6460
var s7 = l5(t7, r7, 8, 0.05, 0.38, 0.3);
// 6461
var c7 = [T5, E5, s7, ...Object.values(S5)];
// 6462
var l7 = new InstancedMesh(new BoxGeometry(1, 1, 1), d5(0.6), 96);
// 6463
(l7.instanceMatrix.setUsage(ex),
  (l7.instanceColor = new InstancedBufferAttribute(new Float32Array(288).fill(1), 3)),
  (l7.frustumCulled = !1),
  (l7.visible = !1),
  withAir(l7.material));
// 6468
var u7 = c7.map(({ mesh: e }) => {
  e.geometry.computeBoundingBox();
  let { min: t, max: n } = e.geometry.boundingBox;
  return { wide: n.clone().sub(t), middle: n.clone().add(t).multiplyScalar(0.5) };
});
// 6473
function d7(e) {
  let t = 0;
  if (e)
    for (let [e, { mesh: n }] of c7.entries()) {
      let { wide: r, middle: i } = u7[e],
        a = n.instanceMatrix.array;
      n.visible = !1;
      for (let e = 0; e < n.count && t < 96; e++, t++) {
        let [o, s] = [e * 16, t * 16],
          c = l7.instanceMatrix.array;
        for (let e = 0; e < 4; e++) {
          let [t, n, l] = [a[o + e], a[o + 4 + e], a[o + 8 + e]];
          ((c[s + e] = t * r.x),
            (c[s + 4 + e] = n * r.y),
            (c[s + 8 + e] = l * r.z),
            (c[s + 12 + e] = a[o + 12 + e] + t * i.x + n * i.y + l * i.z));
        }
        for (let r = 0; r < 3; r++) l7.instanceColor.array[t * 3 + r] = n.instanceColor.array[e * 3 + r];
      }
    }
  ((l7.visible = t > 0),
    t && ((l7.count = t), (l7.instanceMatrix.needsUpdate = !0), (l7.instanceColor.needsUpdate = !0)));
}
// 6496
var f7 = [g5, _5, y5, T5, E5, s7, ...Object.values(S5)];
// 6497
var sparkGroup = new Group();
// 6498
sparkGroup.add(l7, f5.mesh, p5.mesh, ...f7.map((e) => e.mesh));
// 6499
function m7(e, t, n, r, i) {
  let a = groundKind(e, n),
    o = Math.hypot(r.x, r.z) || 1,
    s = r.x / o,
    c = r.z / o,
    l = (e, t) => {
      let n = Z(2.1),
        r = e + Math.random() * t,
        i = Math.cos(n) * r,
        a = Math.sin(n) * r * 1.25;
      return [s * i - c * a, c * i + s * a];
    },
    u = a.isPaved ? 0.6 : 1;
  for (let o = 0; o < (a.isPaved ? 0 : 120) * i; o++) {
    let [o, s] = l(2.5, 8.5),
      c = Math.random() < 0.7 ? 0.62 + Math.random() * 0.45 : 0.1 + Math.random() * 0.4;
    Math.random() < a.green * 0.3
      ? f5.add(
          e + o * 0.12,
          t + 0.2,
          n + s * 0.12,
          r.x * c + o,
          (2 + Math.random() * 6) * (0.5 + i * 0.5),
          r.z * c + s,
          0.7 + Math.random() * 0.6,
          0.45 + Math.random() * 0.6,
          0.72,
          0.85,
          Ex(a),
        )
      : f5.add(
          e + o * 0.12,
          t + 0.1,
          n + s * 0.12,
          r.x * c + o,
          (3 + Math.random() * 8.5) * (0.5 + i * 0.5),
          r.z * c + s,
          0.7 + Math.random() * 0.75,
          (0.8 + Math.random() * 1.5) * (0.55 + i * 0.45),
          1,
          0.95,
          a.soil,
        );
  }
  for (let o = 0; o < 17 * i; o++) {
    let [o, s] = l(1.5, 6),
      c = Math.random() < 0.65 ? 0.6 + Math.random() * 0.5 : 0.05 + Math.random() * 0.4;
    f5.add(
      e + o * 0.2,
      t + 0.4,
      n + s * 0.2,
      r.x * c + o,
      0.8 + Math.random() * 4 * i,
      r.z * c + s,
      1.3 + Math.random() * 1,
      (1.7 + Math.random() * 1.9) * (0.5 + i * 0.5),
      0,
      0.62,
      a.dust,
    );
  }
  for (let o = 0; o < 85 * i * u; o++) {
    let [o, s] = l(1.5, 7.5),
      c = 0.3 + Math.random() * 0.75;
    g5.add(
      e + o * 0.1,
      t + 0.15,
      n + s * 0.1,
      r.x * c + o,
      2.5 + Math.random() * 8 * (0.4 + i * 0.6),
      r.z * c + s,
      (0.035 + Math.random() ** 3 * 0.19) * (a.isPaved ? 0.45 : 1),
      5 + Math.random() * 9,
      a.soil,
    );
  }
  for (let o = 0; o < 80 * i * a.green; o++) {
    let [i, o] = l(1.5, 6),
      s = 0.5 + Math.random() * 0.6;
    _5.add(
      e + i * 0.1,
      t + 0.2,
      n + o * 0.1,
      r.x * s + i,
      3 + Math.random() * 7,
      r.z * s + o,
      0.16 + Math.random() * 0.28,
      2 + Math.random() * 3,
      Ex(a),
    );
  }
}
// 6591
function h7(e, t, n, r, i, a) {
  let o = 0.35 + Math.random() * 0.5,
    s = 0.55 + i * 0.75;
  (!a.isPaved && Math.random() < 0.62
    ? f5.add(
        e + Z(0.2),
        t + 0.05,
        n + Z(0.2),
        r.x * o + Z(2.2),
        1.4 + Math.random() * 4.2 * (0.35 + i),
        r.z * o + Z(2.2),
        0.4 + Math.random() * 0.5,
        (0.5 + Math.random() * 0.9) * s,
        1,
        0.9,
        Math.random() < a.green * 0.12 ? Ex(a) : a.soil,
      )
    : f5.add(
        e + Z(0.3),
        t + 0.3,
        n + Z(0.3),
        r.x * o * 0.7 + Z(1.2),
        0.5 + Math.random() * 1.4,
        r.z * o * 0.7 + Z(1.2),
        0.9 + Math.random() * 0.8,
        (1.1 + Math.random() * 1.2) * s,
        0,
        0.42,
        a.dust,
      ),
    a.isPaved ||
      (Math.random() < 0.55 * i &&
        g5.add(
          e,
          t + 0.1,
          n,
          r.x * o + Z(2.5),
          1.5 + Math.random() * 5 * i,
          r.z * o + Z(2.5),
          0.03 + Math.random() ** 3 * 0.1,
          1.4 + Math.random() * 2,
          a.soil,
        ),
      Math.random() < 0.4 * i * a.green &&
        _5.add(
          e,
          t + 0.15,
          n,
          r.x * o + Z(2.5),
          2 + Math.random() * 4 * i,
          r.z * o + Z(2.5),
          0.13 + Math.random() * 0.2,
          1.4 + Math.random() * 2,
          Ex(a),
        )));
}
// 6647
function g7(e, t, n, r, i) {
  for (let [a, o] of C5[e])
    S5[a].add(
      t + Z(0.4),
      n + 1.7,
      r + Z(0.5),
      i.x * (0.75 + Math.random() * 0.5) + Z(3.5),
      4 + Math.random() * 4.5,
      i.z * (0.75 + Math.random() * 0.5) + Z(3.5),
      1,
      9 + Math.random() * 3,
      o,
      11,
    );
  for (let e = 0; e < 60; e++)
    y5.add(
      t + Z(0.8),
      n + 1.2 + Z(0.3),
      r + Z(0.8),
      i.x * (0.5 + Math.random() * 0.5) + Z(4),
      1.5 + Math.random() * 5,
      i.z * (0.5 + Math.random() * 0.5) + Z(4),
      0.03 + Math.random() * 0.06,
      1.6 + Math.random() * 2,
      [0.45, 0.52, 0.5],
      24,
    );
}
// 6675
function _7(e, t, n, r, i, a) {
  for (let o = 0; o < 26; o++) {
    let s = o % 4,
      c = Z(1.3),
      l = Z(4.5),
      u = Math.random() * 8,
      d = 0.75 + Math.random() * 0.25,
      f = s === 0 ? [0.45, 0.52, 0.5] : s === 1 ? a : _x;
    y5.add(
      e + i.bx * c,
      t + Z(0.35),
      n + i.bz * c,
      r.x * d + i.nx * l + i.bx * u,
      0.8 + Math.random() * 4.2,
      r.z * d + i.nz * l + i.bz * u,
      s > 1 ? 0.03 + Math.random() * 0.07 : 0.02 + Math.random() * 0.04,
      1.2 + Math.random() * 1.6,
      f,
      24,
    );
  }
}
// 6697
function v7(e, t, n, r) {
  let { x: i, z: a } = t.velocity,
    o = t.position.y,
    s = (e, t, r) => [i * e + n.nx * t + n.bx * r, a * e + n.nz * t + n.bz * r],
    [c, l] = s(0.86, Z(1.5), 1 + Math.random() * 2);
  if ((s7.add(n.x, o + 1.25, n.z, c, 6 + Math.random() * 2, l, 1, 7, r, 13), e)) {
    let n = C5[e],
      [r, i] = n[Math.floor(Math.random() * n.length)] ?? n[0],
      [a, c] = s(0.88, -1 - Math.random() * 2, 1 + Math.random() * 3);
    S5[r].add(t.position.x, o + 1.9, t.position.z, a, 4.5 + Math.random() * 2.5, c, 1, 8, i, 10);
  }
  for (let e = 0; e < 54; e++) {
    let e = Z(1.1),
      [t, r] = s(0.8 + Math.random() * 0.2, Z(4.5), Z(5));
    y5.add(
      n.x + n.bx * e,
      o + 1.25 + Z(0.2),
      n.z + n.bz * e,
      t,
      1.5 + Math.random() ** 1.5 * 7,
      r,
      0.035 + Math.random() * 0.065,
      1 + Math.random() * 1.2,
      y7,
      26,
    );
  }
}
// 6725
var y7 = [1.5, 1.8, 1.75];
// 6726
function b7(e, t) {
  let n = groundKind(e.x, e.z);
  for (let r = 0; r < 64; r++) {
    let i = Z(2.4),
      a = r % 3 != 0,
      o = (r % 2 ? 1 : -1) * (a ? 1.9 + Math.random() * 0.4 : 0.2),
      s = e.x + e.bx * i + e.nx * o,
      c = e.z + e.bz * i + e.nz * o,
      l = 0.7 + Math.random() * 0.28,
      u = Math.sign(o) * (0.6 + Math.random() * 3),
      d = t.x * l + e.nx * u + e.bx * i * 1.4,
      f = t.z * l + e.nz * u + e.bz * i * 1.4,
      p = a ? 4.5 + Math.random() * 5.5 : 2 + Math.random() * 3,
      m = heightAt(s, c) + 0.12;
    (r % 6 == 0 &&
      !n.isPaved &&
      f5.add(s, m, c, d, p, f, 0.3 + Math.random() * 0.2, 0.4 + Math.random() * 0.5, 1, 0.9, n.soil, 0.01),
      r % 3 == 0 && _5.add(s, m, c, d, p, f, 0.15 + Math.random() * 0.25, 1.4 + Math.random(), Ex(n)),
      g5.add(
        s,
        m,
        c,
        d,
        p * 1.1,
        f,
        (0.03 + Math.random() ** 3 * 0.14) * (n.isPaved ? 0.4 : 1),
        2 + Math.random() * 3,
        n.soil,
      ));
  }
}
// 6757
function x7(e, t, n, r) {
  let i = Math.cos(r.yaw),
    a = Math.sin(r.yaw);
  for (let o = 0; o < 34; o++) {
    let s = o < 16,
      c = 0.72 + Math.random() * 0.2;
    if (s) {
      let r = Z(e.long * 1.15),
        i = o % 2 == 0,
        a = Z(2.6);
      f5.add(
        e.x + e.bx * r,
        t + (i ? 0.95 : 0.4),
        e.z + e.bz * r,
        n.x * c + e.nx * a + e.bx * (1 + r * 2),
        i ? 1.8 + Math.random() * 3.4 : 0.2 + Math.random(),
        n.z * c + e.nz * a + e.bz * (1 + r * 2),
        0.5 + Math.random() * 0.6,
        0.45 + Math.random() * 0.6,
        0,
        0.62,
        S7,
        0.035 + Math.random() * 0.03,
      );
      continue;
    }
    let l = Z(0.95),
      u = Z(2),
      d = 0.45 + Math.random() * (Math.abs(u) > 1 ? 0.5 : 1.1);
    f5.add(
      r.position.x + i * l + a * u,
      t + d,
      r.position.z - a * l + i * u,
      n.x * c + Z(1.1),
      0.5 + Math.random() * 1.1,
      n.z * c + Z(1.1),
      0.45 + Math.random() * 0.6,
      0.45 + Math.random() * 0.55,
      0,
      0.42,
      S7,
      0.04,
    );
  }
  for (let e = 0; e < 22; e++) {
    let o = (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.2),
      s = e % 3 ? (e % 2 ? -1.36 : 1.32) + Z(0.45) : Z(0.8);
    g5.add(
      r.position.x + i * o + a * s,
      t + 0.35 + Math.random() * 0.35,
      r.position.z - a * o + i * s,
      n.x * (0.8 + Math.random() * 0.2) + Z(2),
      Z(1.4),
      n.z * (0.8 + Math.random() * 0.2) + Z(2),
      0.025 + Math.random() ** 3 * 0.09,
      2.5 + Math.random() * 3,
      _x,
    );
  }
}
// 6817
var S7 = [0.2, 0.15, 0.1];
// 6818
function C7(e, t, n) {
  let r = groundKind(e.position.x, e.position.z),
    i = Math.cos(e.yaw),
    a = Math.sin(e.yaw),
    o = Math.sign(t.nx * i - t.nz * a) || 1,
    { x: s, z: c } = e.velocity;
  for (let l of [-1.36, 1.32]) {
    let u = e.position.x + i * o * 0.95 + a * l,
      d = e.position.z - a * o * 0.95 + i * l,
      f = heightAt(u, d),
      p = (e, n) => {
        let r = e + Math.random() * n,
          i = Z(0.55) * r,
          a = 0.55 + Math.random() * 0.45;
        return [s * a + t.nx * r + t.bx * i, c * a + t.nz * r + t.bz * i];
      };
    for (let e = 0; e < (r.isPaved ? 0 : 7) * n; e++) {
      let [e, t] = p(1.5, 6.5);
      f5.add(
        u + Z(0.25),
        f + 0.12,
        d + Z(0.25),
        e,
        1.8 + Math.random() * 4.6,
        t,
        0.5 + Math.random() * 0.5,
        0.5 + Math.random() * 0.95,
        1,
        0.95,
        Math.random() < r.green * 0.15 ? Ex(r) : r.soil,
        0.03 + Math.random() * 0.025,
      );
    }
    for (let e = 0; e < (r.isPaved ? 5 : 2) * n; e++) {
      let [e, t] = p(0.8, 3.5);
      f5.add(
        u + Z(0.4),
        f + 0.25,
        d + Z(0.4),
        e,
        0.4 + Math.random() * 1.6,
        t,
        0.7 + Math.random() * 0.7,
        0.8 + Math.random() * 0.9,
        0,
        0.48,
        r.dust,
        0.05,
      );
    }
    for (let e = 0; e < 26 * n; e++) {
      let [e, t] = p(1, 6);
      g5.add(
        u + Z(0.3),
        f + 0.12,
        d + Z(0.3),
        e,
        1.8 + Math.random() * 5,
        t,
        (0.03 + Math.random() ** 3 * 0.15) * (r.isPaved ? 0.35 : 1),
        2.5 + Math.random() * 4,
        r.soil,
      );
    }
    for (let e = 0; e < 26 * n * r.green; e++) {
      let [e, t] = p(1, 5);
      _5.add(
        u + Z(0.3),
        f + 0.2,
        d + Z(0.3),
        e,
        2 + Math.random() * 4.5,
        t,
        0.15 + Math.random() * 0.26,
        1.6 + Math.random() * 2.4,
        Ex(r),
      );
    }
  }
}
// 6898
function w7(e, t, n, r, i, a, o) {
  let s = (e, t, n) => {
    let o = e + Math.random() * t,
      s = 0.72 + Math.random() * 0.22,
      c = Math.random() ** 1.5 * (2.2 + o * 0.6);
    return [r.x * s + i.x * o + a.x * c + Z(n * 0.6), r.z * s + i.z * o + a.z * c + Z(n * 0.6)];
  };
  if (o.isPaved) {
    for (let r = 0; r < 26; r++) {
      let [r, i] = s(0.5, 4.5, 1.6);
      f5.add(
        e + Z(0.2),
        t + 0.15,
        n + Z(0.2),
        r,
        1.2 + Math.random() * 3.6,
        i,
        0.4 + Math.random() * 0.35,
        0.45 + Math.random() * 0.75,
        1,
        0.62,
        Cx,
      );
    }
    for (let r = 0; r < 8; r++) {
      let [r, i] = s(0, 2.4, 0.9);
      f5.add(
        e + Z(0.25),
        t + 0.3,
        n + Z(0.25),
        r,
        0.5 + Math.random() * 1.1,
        i,
        0.7 + Math.random() * 0.6,
        0.7 + Math.random() * 0.7,
        0,
        0.34,
        i9,
        0.03,
      );
    }
  } else {
    for (let r = 0; r < 34; r++) {
      let [r, i] = s(0.5, 5.5, 1.5);
      f5.add(
        e + Z(0.18),
        t + 0.08,
        n + Z(0.18),
        r,
        1.8 + Math.random() * 5.4,
        i,
        0.5 + Math.random() * 0.5,
        0.5 + Math.random() * 1,
        1,
        0.95,
        Math.random() < o.green * 0.2 ? Ex(o) : o.soil,
      );
    }
    for (let r = 0; r < 7; r++) {
      let [r, i] = s(0.5, 3, 1.2);
      f5.add(
        e + Z(0.3),
        t + 0.35,
        n + Z(0.3),
        r,
        0.7 + Math.random() * 1.8,
        i,
        0.8 + Math.random() * 0.7,
        1 + Math.random() * 0.9,
        0,
        0.42,
        o.dust,
        0.03,
        t,
      );
    }
    for (let r = 0; r < 26; r++) {
      let [r, i] = s(0.5, 5, 1.6);
      (g5.add(
        e,
        t + 0.12,
        n,
        r,
        2 + Math.random() * 5,
        i,
        0.03 + Math.random() ** 3 * 0.12,
        1.6 + Math.random() * 2,
        o.soil,
      ),
        Math.random() < o.green * 0.7 &&
          _5.add(
            e,
            t + 0.15,
            n,
            r,
            2.2 + Math.random() * 4,
            i,
            0.13 + Math.random() * 0.2,
            1.4 + Math.random() * 1.6,
            Ex(o),
          ));
    }
  }
}
// 7002
function T7(e, t, n, r, i, a) {
  p5.add(
    e + Z(0.08),
    t + Z(0.08),
    n + Z(0.08),
    r.x * 0.7 + i.x * 3 + Z(0.6),
    0.35 + Math.random() * 0.7,
    r.z * 0.7 + i.z * 3 + Z(0.6),
    0.45 + Math.random() * 0.45,
    0.45 + a * 0.6,
    0,
    0.1 + a * 0.16,
    E7,
  );
}
// 7017
var E7 = [0.055, 0.05, 0.047];
// 7018
function e9(e, t, n, r, i) {
  p5.add(
    e,
    t + 0.3 + Math.random() * 0.3,
    n,
    r.x,
    0.3 + Math.random() * 1,
    r.z,
    0.5 + Math.random() * 0.4,
    0.85 + Math.random() * 0.6,
    0,
    i.isPaved ? 0.34 : 0.55,
    i.isPaved ? Cx : i.dust,
    5e-4,
    t,
  );
}
// 7035
var t9 = [0.48, 0.48, 0.5];
// 7036
function n9(e, t, n, r, i, a) {
  let o = Math.random() < 0.6 ? 0.55 + Math.random() * 0.4 : 0.1 + Math.random() * 0.4;
  if (a.isPaved) {
    if (Math.random() < 0.4) return;
    p5.add(
      e + Z(0.25),
      t + 0.25,
      n + Z(0.25),
      r.x * o + Z(1.6),
      0.5 + Math.random() * 1.1,
      r.z * o + Z(1.6),
      0.9 + Math.random() * 0.9,
      1.1 + Math.random() * 1.1 + i * 0.9,
      0,
      0.28 + i * 0.3,
      t9,
      0.01,
      t,
    );
  } else
    Math.random() < 0.5
      ? p5.add(
          e + Z(0.3),
          t + 0.35,
          n + Z(0.3),
          r.x * o + Z(2),
          0.8 + Math.random() * 1.8,
          r.z * o + Z(2),
          0.9 + Math.random() * 0.9,
          1.4 + Math.random() * 1.2 + i,
          0,
          0.55 + i * 0.4,
          a.dust,
          0.01,
          t,
        )
      : p5.add(
          e + Z(0.2),
          t + 0.15,
          n + Z(0.2),
          r.x * (o + 0.2) + Z(2.4),
          2 + Math.random() * 4.5 * i,
          r.z * (o + 0.2) + Z(2.4),
          0.45 + Math.random() * 0.5,
          0.6 + Math.random() * (0.6 + i),
          0.45,
          1,
          Math.random() < a.green * 0.2 ? Ex(a) : a.soil,
        );
}
// 7086
function r9(e, t, n, r, i) {
  p5.add(
    e + Z(0.12),
    t + Z(0.12),
    n + Z(0.12),
    r.x * 0.62 + Z(0.6),
    0.7 + Math.random() * 0.9,
    r.z * 0.62 + Z(0.6),
    0.7 + Math.random() * 0.5,
    0.5 + i * 0.55,
    0,
    0.12 + i * 0.17,
    i9,
  );
}
// 7101
var i9 = [0.36, 0.36, 0.37];
// 7102
function a9(e, t) {
  let n = Math.cos(e.yaw),
    r = Math.sin(e.yaw),
    i = t % 2 ? 0.7 : -0.7,
    a = t > 1 ? 2.1 : -2.1;
  for (let o = 0; o < 26; o++) {
    let s = 0.74 + Math.random() * 0.28;
    y5.add(
      e.position.x + n * i + r * a + Z(0.15),
      e.position.y + 0.85 + Z(0.12),
      e.position.z - r * i + n * a + Z(0.15),
      e.velocity.x * s + n * i * Math.random() * 4 + Z(1),
      0.8 + Math.random() * 3.4,
      e.velocity.z * s - r * i * Math.random() * 4 + Z(1),
      0.02 + Math.random() * 0.045,
      1.4 + Math.random() * 1.6,
      t > 1 && o % 4 ? [0.5, 0.02, 0.012] : [0.62, 0.7, 0.68],
      26,
    );
  }
}
// 7123
function o9(e, t, n) {
  let r = Math.cos(e.yaw),
    i = Math.sin(e.yaw),
    { x: a, z: o } = e.velocity,
    s = (n, a) => [e.position.x + r * n * t + i * a, e.position.z - i * n * t + r * a],
    [c, l] = s(1, -0.45),
    u = e.position.y,
    d = () => 0.7 + Math.random() * 0.2;
  E5.add(
    c,
    u + 1.2,
    l,
    a * d() + r * t * 1.5,
    3.4 + Math.random() * 1.6,
    o * d() - i * t * 1.5,
    1,
    6,
    [0.03, 0.03, 0.032],
    16,
  );
  let [f, p] = s(1, -0.1);
  if (
    (T5.add(
      f,
      u + 0.9,
      p,
      a * d() + r * t * 1.2,
      2.6 + Math.random() * 2,
      o * d() - i * t * 1.2,
      1,
      6,
      [0.028, 0.028, 0.03],
      13,
    ),
    n)
  )
    for (let e = 0; e < 80; e++) {
      let [e, n] = s(0.8, -0.1 + Z(0.4)),
        c = (Math.random() < 0.7 ? 1 : -1) * t * Math.random() * 3.4,
        l = 0.72 + Math.random() * 0.25;
      y5.add(
        e,
        u + 1.3 + Z(0.2),
        n,
        a * l + r * c + Z(0.9),
        0.6 + Math.random() * 3.8,
        o * l - i * c + Z(0.9),
        0.016 + Math.random() * 0.03,
        1.2 + Math.random() * 1.4,
        [0.62, 0.74, 0.7],
        26,
      );
    }
}
// 7177
var s9 = 8;
// 7178
var c9 = 44;
// 7179
var l9 = 21;
// 7180
var u9 = 0.32;
// 7181
var d9 = 1.62;
// 7182
var f9 = 352 * l9;
// 7183
var p9 = new BufferAttribute(new Float32Array(f9 * 3), 3).setUsage(ex);
// 7184
var m9 = new BufferAttribute(new Float32Array(f9 * 3).fill(0.577), 3).setUsage(ex);
// 7185
var h9 = new BufferAttribute(new Float32Array(f9 * 4), 4).setUsage(ex);
// 7186
function g9(e, t) {
  let n = new MeshLambertNodeMaterial(),
    r = vec2(positionWorld.x, positionWorld.z),
    i = float(GROUND_LAYER.Mud),
    a = groundDetail(r.div(1.7), i).toVar(),
    o = groundDetail(r.div(3.4), i).toVar(),
    s = a.z.mul(0.55).add(o.z.mul(0.45));
  n.colorNode = e
    .mul(groundColor(r.div(1.7), i))
    .mul(mix(float(0.28), float(0.95), smoothstep(0.2, 0.75, s)))
    .mul(cloudShade(r));
  let c = a.xy.mul(0.6).add(o.xy.mul(0.5));
  n.normalNode = normalView.add(cameraViewMatrix.mul(vec4(c.x, 0, c.y.negate(), 0)).xyz).normalize();
  let l = length(r.sub(vec2(shared.foot.x, shared.foot.y))).sub(ringUniforms.radius),
    u = smoothstep(1, 0.2, abs(l))
      .mul(1.05)
      .add(
        smoothstep(-7, 0, l)
          .mul(smoothstep(0.4, 0, l))
          .mul(0.05),
      )
      .add(smoothstep(2.6, 0, abs(l)).mul(0.1));
  return (
    (n.emissiveNode = ringUniforms.color.mul(u).mul(ringUniforms.strength).mul(s.mul(0.8).add(0.3))),
    (n.opacityNode = smoothstep(0.42, 0.46, t.add(s.sub(0.5).mul(1.1)))),
    (n.alphaTest = 0.5),
    withAir(n)
  );
}
// 7215
var streaks = (function () {
    let e = new BufferGeometry(),
      t = [];
    for (let e = 0; e < s9; e++)
      for (let n = 0; n < 43; n++)
        for (let r = 0; r < 20; r++) {
          let i = (e * c9 + n) * l9 + r;
          t.push(i, i + 1, i + l9, i + 1, i + l9 + 1, i + l9);
        }
    (e.setIndex(t),
      e.setAttribute(`position`, p9),
      e.setAttribute(`normal`, m9),
      e.setAttribute(`tone`, h9));
    let n = varying(attribute(`tone`, `vec4`)),
      r = new Mesh(e, g9(n.rgb, n.a));
    return ((r.frustumCulled = !1), (r.receiveShadow = !0), r);
  })();
// 7232
var v9 = [];
// 7233
var y9 = 0;
// 7234
var b9 = (e, t) => Math.exp(-((e / t) ** 2));
// 7235
var x9 = (e, t) =>
    Math.sin(e * 5.3 + t * 2.1) * Math.cos(t * 6.1 - e * 1.7) * 0.6 + Math.sin(e * 13.1 - t * 9.7) * 0.4;
// 7237
var S9 = new Vector3();
// 7238
var C9 = new Vector3();
// 7239
function w9(e, t, n, r, i, a, o) {
  let s = groundKind(t, n),
    c = d9 * (0.72 + a * 0.42 + x9(t, n) * 0.1);
  a + o > 0.1 && addTrack(t, n, r * 0.5, i * 0.5, c * 1.25);
  let l = (e.index * c9 + e.row) * l9;
  for (let e = 0; e < l9; e++) {
    let u = (e / 20) * 2 - 1,
      d = Math.abs(u),
      f = t - i * u * c,
      p = n + r * u * c,
      m = Math.max(0.1, 1 + x9(f, p) * 0.55 + x9(f * 2.7 + 4, p * 2.7) * 0.6),
      h = a * (b9(d - 0.8, 0.12) * 0.34 + b9(u - 0.2, 0.2) * 0.1),
      g = o * (b9(d - 0.87, 0.09) * 0.15 + b9(d - 0.3, 0.13) * 0.11),
      _ = b9(d - 0.6, s.isPaved ? 0.13 : 0.2),
      v = Math.max(a * 1.5 * (1 - T9(0.78, 1, d)), o * 1.25 * _ + o * 0.35 * (1 - T9(0.75, 1, d))),
      y = s.isPaved ? 0.02 : 0.035 + (h + g) * m - T9(0.93, 1, d) * 0.09;
    p9.setXYZ(l + e, f, vb(f, p) + y, p);
    let b = (s.isPaved ? 0.3 : 0.55 + (h + g) * 1.8) * (1 + x9(p * 1.7, f * 1.3) * 0.2);
    h9.setXYZW(l + e, s.soil[0] * b, s.soil[1] * b, s.soil[2] * b, s.isPaved ? Math.max(o, a) * _ : v);
  }
  for (let t = e.row + 1; t < c9; t++)
    for (let n = 0; n < l9; n++) {
      let r = (e.index * c9 + t) * l9 + n;
      (p9.copyAt(r, p9, l + n), h9.setW(r, 0));
    }
  for (let t = Math.max(0, e.row - 1); t <= e.row; t++) E9(e, t);
  e.row++;
  for (let t of [p9, m9, h9])
    (t.addUpdateRange(e.index * c9 * l9 * t.itemSize, 924 * t.itemSize), (t.needsUpdate = !0));
}
// 7269
var T9 = (e, t, n) => {
  let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
  return r * r * (3 - 2 * r);
};
// 7273
function E9(e, t) {
  let n = e.index * c9 * l9,
    r = (t, r, i) =>
      i.fromBufferAttribute(p9, n + Math.min(e.row, Math.max(0, t)) * l9 + Math.min(20, Math.max(0, r))),
    i = new Vector3();
  for (let e = 0; e < l9; e++)
    (r(t + 1, e, S9).sub(r(t - 1, e, i)),
      r(t, e + 1, C9).sub(r(t, e - 1, i)),
      S9.lengthSq() < 1e-6 && S9.set(-C9.z, 0, C9.x),
      S9.cross(C9).normalize(),
      S9.y < 0 && S9.negate(),
      m9.setXYZ(n + t * l9 + e, S9.x, S9.y, S9.z));
}
// 7286
var eS = (e, t) =>
  e.blows.reduce(
    (e, { far: n, hard: r }) =>
      Math.max(e, r * (t < n ? Math.max(0, 1 - ((n - t) / 0.95) ** 2) : Math.exp(-(((t - n) / 2.3) ** 2)))),
    0,
  );
// 7292
function tS(e, t) {
  let n = v9.find((t) => t.car.entity === e.entity && !t.isDone);
  if (n) {
    n.blows.push({ far: n.far, hard: t * 1.2 });
    return;
  }
  if (t < 0.9) return;
  let r = y9;
  y9 = (y9 + 1) % s9;
  let i = v9.findIndex((e) => e.index === r);
  i >= 0 && v9.splice(i, 1);
  let a = Math.hypot(e.velocity.x, e.velocity.z) || 1,
    o = e.velocity.x / a,
    s = e.velocity.z / a,
    c = {
      car: e,
      index: r,
      row: 0,
      age: 0,
      far: 0,
      x: e.position.x,
      z: e.position.z,
      blows: [{ far: 0, hard: t }],
      isDone: !1,
    };
  v9.push(c);
  for (let e = 4; e >= 0; e--) w9(c, c.x - o * e * u9, c.z - s * e * u9, o, s, eS(c, -e * u9), 0);
}
// 7320
function nS(e, t) {
  for (let n of v9) {
    if (n.isDone) continue;
    n.age += e;
    let { x: r, z: i } = n.car.position,
      a = Math.hypot(r - n.x, i - n.z);
    if (a > 14 || n.age > 2.4 || n.row >= 42) {
      n.isDone = !0;
      continue;
    }
    let o = (r - n.x) / (a || 1),
      s = (i - n.z) / (a || 1),
      c = Math.max(0, 1 - n.age / 1.9) ** 0.7 * (t(n.car.entity) > 0.05 ? 0.4 : 0.95);
    for (; a >= u9 && n.row < 42;) {
      ((a -= u9), (n.x += o * u9), (n.z += s * u9), (n.far += u9));
      let e = n.row === 41;
      w9(n, n.x, n.z, o, s, e ? 0 : eS(n, n.far), e ? 0 : c);
    }
  }
}
// 7340
var rS = 560;
// 7341
var iS = 0.021;
// 7342
var aS = uniform(new Vector3()).setGroup(renderGroup);
// 7343
var flashes = (function () {
    let e = new PlaneGeometry(1, 1),
      t = new InstancedBufferGeometry();
    ((t.index = e.index),
      t.setAttribute(`position`, e.getAttribute(`position`)),
      t.setAttribute(`uv`, e.getAttribute(`uv`)),
      (t.instanceCount = rS));
    let [n, r, i] = [`birth`, `way`, `look`].map((e) => {
      let n = new InstancedBufferAttribute(new Float32Array(rS * 4), 4).setUsage(ex);
      return (t.setAttribute(e, n), n);
    });
    for (let e = 0; e < rS; e++) n.setW(e, -1e3);
    let a = attribute(`birth`, `vec4`),
      o = attribute(`way`, `vec4`),
      s = attribute(`look`, `vec4`),
      c = ix.sub(a.w),
      l = clamp(c.div(max(o.w, 0.01)), 0, 1),
      u = (e) => {
        let t = a.xyz
            .add(
              o.xyz.mul(
                float(1)
                  .sub(exp(e.mul(-1.3)))
                  .div(1.3),
              ),
            )
            .add(vec3(0, e.mul(e).mul(-4.9), 0)),
          n = s.z.sub(t.y).max(0);
        return vec3(t.x, t.y.add(n.mul(1.32)), t.z);
      },
      d = c.min(iS),
      f = u(c),
      p = u(c.sub(d)).add(aS.mul(d)),
      m = positionGeometry.y.add(0.5),
      h = mix(p, f, m),
      g = h.sub(cameraPosition),
      _ = length(g),
      v = normalize(
        f
          .sub(p)
          .add(vec3(0, 5e-4, 0))
          .cross(g),
      ),
      y = max(s.y, _.mul(0.0016)),
      b = new MeshBasicNodeMaterial({ transparent: !0, depthWrite: !1, side: DoubleSide, blending: AdditiveBlending });
    b.fog = !1;
    let x = c.greaterThan(0).and(c.lessThan(o.w));
    b.vertexNode = select(x, cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(h.add(v.mul(positionGeometry.x.mul(y))), 1))), vec4(0, 0, 2, 1));
    let S = abs(uv_().x.sub(0.5)).mul(2),
      C = uv_().y,
      w = varying(l),
      T = varying(s.x),
      E = clamp(C.mul(1.35).sub(0.25).sub(w.mul(0.75)).add(T.sub(1).mul(0.35)), 0, 1),
      D = smoothstep(0.55, 0.05, S).mul(E),
      O = mix(mix(vec3(1.5, 0.2, 0.012), vec3(4.6, 1.25, 0.1), E), vec3(12, 8.6, 4.4), D),
      k = varying(smoothstep(1, 0.55, l).mul(smoothstep(2, 5, _)));
    ((b.colorNode = O.mul(T)
      .mul(smoothstep(1, 0.35, S))
      .mul(smoothstep(0, 0.45, C))
      .mul(smoothstep(1, 0.96, C))
      .mul(k)),
      (b.opacityNode = float(1)));
    let A = new Mesh(t, b);
    ((A.frustumCulled = !1), (A.renderOrder = 32));
    let j = 0,
      ee = 0,
      te = rx(rS, [n, r, i]);
    return {
      mesh: A,
      add(e, t, a, o, s, c, l, u, d, f) {
        (n.setXYZW(j, e, t, a, ix.value - Math.random() * 0.016),
          r.setXYZW(j, o, s, c, l),
          i.setXYZW(j, u, d, f, 0),
          te.note(j),
          (j = (j + 1) % rS),
          (ee = Math.max(ee, ix.value + l)));
      },
      flush() {
        ((A.visible = isWarming() || ix.value < ee), te.send());
      },
    };
  })();
// 7425
var sS = [0, 1].map(() => ({ at: uniform(new Vector4()).setGroup(renderGroup), along: uniform(new Vector4()).setGroup(renderGroup), left: 0 }));
// 7426
var flashIndex = 0;
// 7427
var lS = Fn(([e]) => {
    let t = vec3(0).toVar();
    for (let { at: n, along: r } of sS)
      If(n.w.greaterThan(0), () => {
        let i = positionWorld.sub(n.xyz),
          a = clamp(i.dot(r.xyz), r.w.negate(), r.w),
          o = r.xyz.mul(a).sub(i),
          s = o.dot(o),
          c = clamp(
            e
              .dot(o.div(s.add(1e-4).sqrt()))
              .mul(0.75)
              .add(0.25),
            0,
            1,
          );
        t.addAssign(
          vec3(1, 0.42, 0.11)
            .mul(n.w)
            .mul(c)
            .div(s.mul(2.6).add(0.14))
            .mul(smoothstep(6, 1, s)),
        );
      });
    return t;
  });
// 7453
function uS(e, t, n, r, i, a, o, s) {
  s && (flashIndex = 1 - flashIndex);
  let c = sS[flashIndex];
  c &&
    (c.at.value.set(e, t, n, c.at.value.w), c.along.value.set(r, 0, i, a), (c.left = Math.max(c.left, o)));
}
// 7459
var dS = new Vector3();
// 7460
function fS(e) {
  let t = shared.eye.value;
  (e > 0 &&
    (aS.value.copy(t).sub(dS).divideScalar(e), aS.value.lengthSq() > 14400 && aS.value.set(0, 0, 0)),
    dS.copy(t));
  for (let t of sS)
    ((t.left *= Math.exp(-e * 13)),
      t.left < 0.02 && (t.left = 0),
      (t.at.value.w = t.left * (0.55 + Math.random() * 0.75)));
  flashes.flush();
}
// 7471
var pS = 6e3;
// 7472
var mS = 0.7;
// 7473
var hS = new BufferAttribute(new Float32Array(pS * 12), 3).setUsage(ex);
// 7474
var gS = new BufferAttribute(new Float32Array(pS * 16), 4).setUsage(ex);
// 7475
var _S = new BufferAttribute(new Float32Array(pS * 4).fill(-1e6), 1).setUsage(ex);
// 7476
var vS = uniform(0);
// 7477
var skidMarks = (function () {
    let e = new BufferGeometry(),
      t = [];
    for (let e = 0; e < pS; e++) t.push(e * 4, e * 4 + 1, e * 4 + 2, e * 4 + 1, e * 4 + 3, e * 4 + 2);
    (e.setIndex(t), e.setAttribute(`position`, hS), e.setAttribute(`look`, gS), e.setAttribute(`born`, _S));
    let n = new MeshBasicNodeMaterial({ transparent: !0, depthWrite: !1, side: 2 }),
      r = varying(attribute(`look`, `vec4`)),
      i = texture(typeof document > `u` ? new Texture() : grimeTexture()),
      a = i.sample(vec2(r.x.mul(0.19), r.y.mul(0.035))),
      o = i.sample(vec2(r.x.mul(0.12), r.y.mul(0.34))),
      s = r.w,
      c = r.x.abs(),
      l = smoothstep(1, 0.62, c).mul(a.g.mul(1.1).add(0.42).min(1)).mul(c.sub(0.5).abs().mul(0.5).add(0.72)),
      u = smoothstep(0.55, 0.85, float(1.45).sub(c).add(o.r.sub(0.5).mul(0.95)));
    ((n.colorNode = mix(vec3(0.02, 0.0125, 0.0075), vec3(0.0035, 0.0035, 0.004), s)),
      (n.opacityNode = mix(u.mul(0.8), l.mul(0.86), s)
        .mul(r.z)
        .mul(smoothstep(pS, pS * 0.85, vS.sub(varying(attribute(`born`, `float`)))))),
      (n.fog = !1),
      (n.polygonOffset = !0),
      (n.polygonOffsetFactor = -1),
      (n.polygonOffsetUnits = -4));
    let d = new Mesh(e, n);
    return ((d.frustumCulled = !1), (d.renderOrder = 0), d);
  })();
// 7502
var bS = new Map();
// 7503
var xS = 0;
// 7504
var SS = NaN;
// 7505
var CS = rx(pS, [hS, gS, _S], 4);
// 7506
var wS = (e) => {
    if (e.mode !== MODE.Ground || e.above > 0.05 || Math.hypot(e.velocity.x, e.velocity.z) < 5) return 0;
    let t = Math.min(1, Math.max(0, (Math.abs(e.slide) - 4) / 7));
    return Math.max(t, e.isDrifting ? 0.45 : 0);
  };
// 7511
function TS() {
  SS !== view.seed && ((SS = view.seed), _S.array.fill(-1e6), nx(_S), bS.clear());
  for (let e of view.cars) {
    let t = wS(e),
      n = bS.get(e.entity);
    if (!t) {
      n && (n[0] = n[1] = void 0);
      continue;
    }
    n || bS.set(e.entity, (n = [void 0, void 0]));
    let r = Math.cos(e.yaw),
      i = Math.sin(e.yaw);
    for (let a of [0, 1]) {
      let o = a ? T_ : -T_;
      ES(n, a, e.position.x + r * o + i * FRONT_AXLE, e.position.z - i * o + r * FRONT_AXLE, t, i, r);
    }
  }
  ((skidMarks.visible = vS.value > 0 || isWarming()), CS.send());
}
// 7530
function ES(e, t, n, r, i, a, o) {
  let s = e[t],
    c = n - (s?.x ?? n),
    l = r - (s?.z ?? r),
    u = Math.hypot(c, l);
  if (!s || u > 6) {
    e[t] = { x: n, z: r, along: Math.random() * 40, much: 0, ax: n, az: r, bx: n, bz: r };
    return;
  }
  if (u < mS) return;
  let d = c / u,
    f = l / u,
    p = 0.13 + Math.abs(d * o - f * a) * 0.12,
    m = groundKind(n, r).isPaved,
    h = m ? p : p + 0.09,
    g = {
      x: n,
      z: r,
      along: s.along + u,
      much: i,
      ax: n - f * h,
      az: r + d * h,
      bx: n + f * h,
      bz: r - d * h,
    };
  (s.much === 0 && Object.assign(s, { ax: s.x - f * h, az: s.z + d * h, bx: s.x + f * h, bz: s.z - d * h }),
    m || addTrack(s.x, s.z, c, l, h + 0.12));
  let _ = xS * 4,
    v = (e, t, n, r, i, a) => {
      (hS.setXYZ(_ + e, t, vb(t, n) + 0.022, n),
        gS.setXYZW(_ + e, r, i, a, +!!m),
        _S.setX(_ + e, vS.value));
    };
  (v(0, s.ax, s.az, -1, s.along, s.much),
    v(1, s.bx, s.bz, 1, s.along, s.much),
    v(2, g.ax, g.az, -1, g.along, g.much),
    v(3, g.bx, g.bz, 1, g.along, g.much),
    CS.note(xS),
    (xS = (xS + 1) % pS),
    vS.value++,
    (e[t] = g));
}
// 7572
var softShadow = ({ depthTexture: e, shadowCoord: t, shadow: n }) => {
    let r = reference(`mapSize`, `vec2`, n).setGroup(renderGroup),
      i = t.xy.mul(r).toVar(),
      a = floor(i.add(0.5)).toVar(),
      o = i.add(0.5).sub(a).toVar(),
      s = a.sub(0.5).toVar(),
      c = [o.mul(-3).add(4), vec2(7), o.mul(3).add(1)].map((e) => e.toVar()),
      l = [o.mul(-2).add(3).div(c[0]).sub(2), o.add(3).div(7), o.div(c[2]).add(2)].map((e) => e.toVar()),
      u;
    for (let n = 0; n < 3; n++)
      for (let i = 0; i < 3; i++) {
        let a = s.add(vec2(l[n].x, l[i].y)).div(r),
          o = texture(e, a).compare(t.z).mul(c[n].x).mul(c[i].y);
        u = u ? u.add(o) : o;
      }
    return u.div(144);
  };
// 7589
var tC = [1, 2, 3, 4, 3, 2, 1];
// 7590
var nC = 1.2;
// 7591
var fineShadow = ({ depthTexture: e, shadowCoord: t, shadow: n }) => {
    let r = vec2(nC)
        .div(reference(`mapSize`, `vec2`, n).setGroup(renderGroup))
        .toVar(),
      i;
    return (
      tC.forEach((n, a) =>
        tC.forEach((o, s) => {
          let c = texture(e, t.xy.add(r.mul(vec2(a - 3, s - 3))))
            .compare(t.z)
            .mul(n * o);
          i = i ? i.add(c) : c;
        }),
      ),
      i.div(256)
    );
  };
// 7608
var iC = [0.85, -0.64];
// 7609
var aC = { trim: 0.35, pane: 0.6, next: 0.88 };
// 7610
var oC = (function (e) {
    return (
      (e[(e.Body = 0)] = `Body`),
      (e[(e.Tint = 3)] = `Tint`),
      (e[(e.Lamps = 4)] = `Lamps`),
      (e[(e.Hurt = 5)] = `Hurt`),
      (e[(e.Worn = 6)] = `Worn`),
      (e[(e.Loose = 7)] = `Loose`),
      (e[(e.Mast = 8)] = `Mast`),
      (e[(e.Wheels = 9)] = `Wheels`),
      (e[(e.Tires = 21)] = `Tires`),
      (e[(e.Broken = 22)] = `Broken`),
      (e[(e.Driver = 23)] = `Driver`),
      (e[(e.Corner = 24)] = `Corner`),
      (e[(e.Rubbed = 25)] = `Rubbed`),
      (e[(e.Boost = 26)] = `Boost`),
      e
    );
  })({});
// 7629
var sC = 27;
// 7630
var cC = 0.45;
// 7631
var lC = 0.52;
// 7632
var uC = Array.from({ length: 324 }, () => new Vector4());
// 7633
var dC = uniformArray(uC, `vec4`).setGroup(renderGroup);
// 7634
var fC = (e, t) => uC[e * sC + t];
// 7635
var pC = attribute(`slot`, `float`);
// 7636
var mC = varying(pC);
// 7637
var hC = (e) => dC.element(int(pC.add(0.5)).mul(sC).add(e));
// 7638
var gC = (e) => dC.element(int(mC.add(0.5)).mul(sC).add(e));
// 7639
var _C = (e, t, n, r) => {
    let i = vec4(n, r);
    return vec3(e(t).dot(i), e(float(t).toInt().add(1)).dot(i), e(float(t).toInt().add(2)).dot(i));
  };
// 7643
var vC = (e, t, n, r, i) => {
    let a = Math.cos(i),
      o = Math.sin(i),
      s = e.mul(a).add(t.mul(o)).div(n).abs(),
      c = t.mul(a).sub(e.mul(o)).div(r).abs(),
      l = float(1)
        .sub(s.max(c).max(s.add(c).mul(0.72)))
        .max(0);
    return l.mul(l).div(l.add(0.14)).mul(1.14);
  };
// 7653
var yC = (e, t, n) =>
    e
      .mul(2.1)
      .add(t.mul(1.3))
      .add(sin(e.mul(3.7).add(n.mul(9))).mul(0.42))
      .add(n.mul(3))
      .fract()
      .sub(0.5)
      .abs()
      .mul(2);
// 7663
var bC = (e, t, n) => {
    let r = e.sub(n.sub(0.5).mul(1.1)),
      i = t.sub(0.84),
      a = vC(r, i, 1.05, 0.33, 0.1),
      o = yC(r, i, n);
    return a
      .mul(1.12)
      .sub(o.mul(a.min(0.4)).mul(0.62))
      .add(vC(r.add(select(n.greaterThan(0.5), float(0.95), float(-0.95))), i.sub(0.08), 0.34, 0.24, -0.5).mul(0.55))
      .clamp(0, 1.15);
  };
// 7674
var xC = (e) => sin(e.mul(12.9).add(4.1)).mul(437.5).fract().abs();
// 7675
var SC = (e) => {
    let t = xC(float(int(mC.add(0.5)))),
      n = 0.028,
      r = bC(e.z, e.y, t);
    return vec3(0, bC(e.z, e.y.add(n), t).sub(r), bC(e.z.add(n), e.y, t).sub(r)).mul(0.36 / n);
  };
// 7681
var CC = (e) => {
    let t = xC(float(int(mC.add(0.5)))),
      n = e.z.sub(t.sub(0.5).mul(1.1));
    return smoothstep(0.72, 0.98, yC(n, e.y.sub(0.84), t).sub(0.5).abs().mul(2));
  };
// 7686
var wC = (e, t, n) => {
    let r = e.mul(select(n.greaterThan(0.5), float(1), float(-1)));
    return smoothstep(-0.7, 0.95, r)
      .mul(0.5)
      .add(vC(r.sub(0.42), t.sub(0.8), 0.62, 0.62, 0.3).mul(0.6));
  };
// 7692
var TC = (e, t) => {
    let n = t.x.lessThan(0),
      r = e(24),
      i = e(5);
    return { corner: select(t.z.lessThan(0), n.select(r.x, r.y), n.select(r.z, r.w)), side: n.select(i.z, i.w) };
  };
// 7698
var EC = (e) =>
    smoothstep(0.12, 0.74, e.x.abs())
      .mul(smoothstep(1, 1.95, e.z.abs()))
      .mul(smoothstep(1.17, 0.99, e.y));
// 7702
var ew = (e) => TC(gC, e).corner.mul(EC(e));
// 7703
var tw = (e, t) => {
    let { corner: n, side: r } = TC(hC, e),
      i = select(e.x.lessThan(0), float(-1), float(1)),
      a = select(e.z.lessThan(0), float(-1), float(1)),
      o = e.y
        .mul(1.9)
        .add(e.z.abs().mul(1.5))
        .sub(e.x.abs().mul(1.7))
        .add(t.mul(5))
        .fract()
        .sub(0.5)
        .abs()
        .mul(2),
      s = n.mul(EC(e)).mul(o.mul(0.5).add(0.68)),
      c = smoothstep(0.5, 0.76, r)
        .mul(e.x.abs().div(0.7).min(1))
        .mul(e.z.add(1.1).div(0.8).clamp(0, 1))
        .mul(e.y.sub(0.98).div(0.5).clamp(0, 1.15)),
      l = smoothstep(0.3, 0.6, n)
        .mul(e.z.add(0.86).div(0.42).abs().oneMinus().max(0))
        .mul(smoothstep(0.42, 0.62, e.y))
        .mul(smoothstep(1.1, 0.92, e.y))
        .mul(smoothstep(0.55, 0.75, e.x.abs()));
    return {
      move: vec3(
        i.mul(l.mul(-0.24).add(s.mul(0.36)).add(c.mul(0.17))).negate(),
        s.mul(o.sub(0.6)).mul(0.13).sub(c.mul(0.15)),
        a.mul(s).mul(-0.34),
      ),
      much: s.add(l.mul(0.6)).add(c.mul(0.15)),
    };
  };
// 7735
function nw(e, t, n = !1) {
  let r = positionGeometry,
    i = attribute(`make`, `vec4`).z.mul(255),
    a = hC(5),
    o = hC(7),
    s = hC(6),
    c = (e) => i.sub(e).abs().lessThan(0.5),
    l = hC(22),
    u = vec3(
      r.x.add(o.z).add(r.z.mul(o.w)),
      r.y.add(o.z.abs().mul(0.12)).sub(r.x.mul(o.z).mul(0.55)),
      r.z.sub(r.x.mul(o.w)),
    ),
    d = select(c(10), select(l.z.greaterThan(0.5), vec3(0, 0.75, 0.2), u), r),
    f = normalGeometry,
    p = c(12);
  d = select(p.and(r.x.lessThan(0).select(a.z, a.w).greaterThan(aC.trim)), vec3(0, 0.75, 0.2), d);
  let m = cos(s.z),
    h = sin(s.z),
    g = (e) => vec3(e.x.mul(m).add(e.z.mul(h)), e.y, e.z.mul(m).sub(e.x.mul(h))),
    _ = hC(23),
    v = (e) => vec3(e.x, e.y.add(e.z.mul(_.w)), e.z.sub(e.y.mul(_.w))),
    y = c(3);
  ((d = select(y, g(v(d.sub(e))).add(e), d)), (f = select(y, g(v(f)), f)));
  let b = vec3(0, 0.435, 0.9),
    x = e.add(vec3(-0.01, -0.26, -0.49)),
    S = (e, t) =>
      e
        .mul(cos(t))
        .add(b.cross(e).mul(sin(t)))
        .add(b.mul(b.dot(e)).mul(float(1).sub(cos(t)))),
    C = c(11),
    w = d.sub(e),
    T = smoothstep(-0.46, -0.36, w.y),
    E = select(c(13), float(1), select(C, smoothstep(-0.22, -0.42, w.z).mul(T), float(0)));
  ((d = d.add(
    S(d.sub(x), _.z.mul(E))
      .add(x)
      .sub(d)
      .mul(select(E.greaterThan(0.001), float(1), float(0))),
  )),
    (f = select(E.greaterThan(0.5), S(f, _.z), f)));
  let D = select(y, float(1), select(C, smoothstep(-0.42, -0.04, w.y).mul(smoothstep(-0.42, -0.1, w.z)), float(0))),
    O = w.y.add(0.42);
  d = d.add(vec3(_.x.mul(O), _.x.mul(_.x).add(_.y.mul(_.y)).mul(O).mul(-0.5), _.y.mul(O).negate()).mul(D));
  let k = hC(8),
    A = smoothstep(0, 0.4, k.x)
      .mul(1.95)
      .mul(select(d.x.greaterThan(0), float(1), float(-1))),
    j = (e) => vec3(e.x.mul(cos(A)).add(e.y.mul(sin(A))), e.y.mul(cos(A)).sub(e.x.mul(sin(A))), e.z),
    ee = c(8),
    te = t.add(vec3(select(d.x.greaterThan(0), float(DRIVER.half), float(-DRIVER.half)), DRIVER.floor, 0));
  ((d = select(ee, j(d.sub(te)).add(te), d)), (f = select(ee, j(f), f)));
  let ne = smoothstep(0.2, 1, k.x),
    M = i.greaterThan(3.5).and(i.lessThan(7.5)),
    re = d.y.sub(t.y).lessThan(0.05),
    N = select(
      c(4),
      select(re, float(0), float(DRIVER.lift[0])),
      select(c(5), select(re, float(DRIVER.lift[0]), float(DRIVER.lift[1])), select(c(7), float(DRIVER.lift[1]), float(DRIVER.lift[2]))),
    ).mul(ne),
    ie = (e, t) => vec3(e.x.mul(cos(t)).add(e.z.mul(sin(t))), e.y, e.z.mul(cos(t)).sub(e.x.mul(sin(t)))),
    ae = (e) =>
      ie(vec3(e.x, e.y.mul(cos(k.w)).sub(e.z.mul(sin(k.w))), e.y.mul(sin(k.w)).add(e.z.mul(cos(k.w)))), k.z),
    oe = float(1)
      .sub(smoothstep(0.55, 1, k.x))
      .mul(1.4),
    se = (e, t) => {
      let n = vec2(e.x, e.z).length().max(1e-4),
        r = n.sub(t),
        i = n.greaterThan(0.056).or(t === 0),
        a = r
          .mul(cos(oe))
          .add(e.y.mul(sin(oe)))
          .add(t);
      return ie(select(i, vec3(e.x.div(n).mul(a), e.y.mul(cos(oe)).sub(r.mul(sin(oe))), e.z.div(n).mul(a)), e), k.y);
    },
    ce = d.sub(t),
    le = vec3(0, DRIVER.pivot, 0),
    ue = vec3(0, DRIVER.cups, 0),
    de = select(c(7), ae(ce.sub(le)).add(le), select(c(6), se(ce.sub(ue), 0.02).add(ue), ce)),
    fe = mix(0.52, 1, smoothstep(0.05, 0.4, k.x));
  ((d = select(
    M,
    de
      .mul(fe)
      .add(vec3(0, N, 0))
      .add(t),
    d,
  )),
    (f = select(c(7), ae(f), select(c(6), ie(f, k.y), f))));
  let pe = select(c(1), o.x, select(c(2), o.y, float(0))),
    me = vec3(select(pe.greaterThan(0), float(-0.55), float(0.55)), 0.6, 0),
    he = (e) => vec3(e.x.mul(cos(pe)).add(e.y.mul(sin(pe))), e.y.mul(cos(pe)).sub(e.x.mul(sin(pe))), e.z);
  ((d = he(d.sub(me)).add(me)), (f = he(f)));
  let ge = xC(pC),
    _e = smoothstep(1.55, 1, d.y),
    ve = smoothstep(-1.15, -2.2, d.z).mul(a.x).mul(_e),
    ye = smoothstep(1.1, 2.2, d.z).mul(a.y).mul(_e),
    be = smoothstep(2.1, 1.5, d.z.abs()).mul(smoothstep(1.24, 0.99, d.y)),
    xe = smoothstep(-0.5, -0.72, d.x).mul(a.z.sqrt()).mul(be),
    Se = smoothstep(0.5, 0.72, d.x).mul(a.w.sqrt()).mul(be),
    Ce = bC(d.z, d.y, ge),
    we = wC(d.x, d.y, ge),
    Te = vec3(
      xe.sub(Se).mul(Ce).mul(0.25),
      ve.add(ye).mul(we).mul(-0.035),
      ve.mul(0.3).sub(ye.mul(0.22)).mul(we),
    ),
    Ee = ve
      .add(ye)
      .mul(we.min(1))
      .add(xe.add(Se).mul(Ce.min(1))),
    et = 0.02,
    tt = (e, t, n) => e.sub(t).mul(n / et),
    nt = xe.add(Se),
    rt = ve.add(ye),
    it = vec3(
      tt(wC(d.x.add(et), d.y, ge), we, 0.26)
        .mul(rt)
        .mul(f.z.abs()),
      (n
        ? float(0)
        : tt(bC(d.z, d.y.add(et), ge), Ce, 0.34)
            .mul(nt)
            .mul(f.x.abs())
      ).add(
        tt(wC(d.x, d.y.add(et), ge), we, 0.26)
          .mul(rt)
          .mul(f.z.abs()),
      ),
      n
        ? float(0)
        : tt(bC(d.z.add(et), d.y, ge), Ce, 0.34)
            .mul(nt)
            .mul(f.x.abs()),
    ),
    at = tw(d, ge),
    ot = 0.035,
    st = (e, t, n) =>
      tw(d.add(vec3(e, t, n)), ge)
        .move.sub(at.move)
        .dot(f)
        .div(ot),
    ct = vec3(st(ot, 0, 0), st(0, ot, 0), st(0, 0, ot)),
    lt = c(9).or(p).and(l.x.mul(r.x).greaterThan(0)),
    ut = select(lt, l.x, float(0)),
    dt = (e) =>
      vec3(
        e.x.mul(cos(ut)).add(e.z.mul(sin(ut))),
        e.y.sub(e.z.mul(ut.abs()).mul(0.07)),
        e.z.mul(cos(ut)).sub(e.x.mul(sin(ut))),
      ),
    ft = vec3(select(r.x.greaterThan(0), float(iC[0]), float(-iC[0])), 0, iC[1]);
  return {
    place: dt(d.add(Te).add(at.move).sub(ft)).add(ft),
    normal: normalize(dt(f.add(it).sub(ct))),
    bend: varying(Ee.add(at.much)),
    dent: varying(nt.mul(f.x.abs())),
  };
}
// 7896
var rw = [
    [-0.5, 0.42, 2.17],
    [0.5, 0.42, 2.17],
  ];
// 7900
var { x: iw, y: aw, z: ow } = { x: rw[1][0], y: rw[1][1], z: rw[1][2] };
// 7901
var sw = new Map();
// 7902
var cw = { power: 0, kick: 0, isPressed: !1, isCough: !1, off: 9, isDry: !1, beat: 0, feed: 1 };
// 7903
var dirtOf = (e) => sw.get(e) ?? cw;
// 7904
function stepDirt(e, t) {
  let n = sw.get(e.entity);
  n || sw.set(e.entity, (n = { ...cw }));
  let r = e.isBoosting && e.mode !== MODE.Lifted;
  ((n.isPressed = r && n.off > 0.45),
    (n.isCough = !1),
    n.isPressed && (n.kick = 1),
    r && (n.isDry = e.boost < 0.2),
    (n.off = r ? 0 : n.off + t));
  let i = n.isDry ? (r ? 1 - e.boost / 0.2 : 1) : 0;
  if (((n.beat -= t), n.beat <= 0)) {
    n.beat = 0.035 + Math.random() * 0.075;
    let e = n.feed;
    ((n.feed = Math.random() < i * 0.72 ? 0.06 : 1),
      (n.isCough = i > 0.25 && e < 0.5 && n.feed === 1 && n.off < 0.5),
      n.isCough && (n.kick = Math.max(n.kick, 0.4)));
  }
  let a = r || (n.isDry && n.off < 0.5) ? n.feed * (0.88 + Math.random() * 0.24) * (r ? 1 : 0.7) : 0;
  return (
    (n.power += (a - n.power) * Math.min(1, t * (a > n.power ? 38 : 17))),
    n.power < 0.012 && (n.power = 0),
    (n.kick = n.kick < 0.015 ? 0 : n.kick * Math.exp(-t * 6.5)),
    n
  );
}
// 7929
var dw = Fn(([e, t]) => {
    let n = gC(oC.Boost),
      r = n.x.add(n.y.mul(1.7)),
      i = vec3(float(iw).sub(e.x.abs()), float(aw).sub(e.y), float(ow + 0.3).sub(e.z)),
      a = dot(i, i),
      o = clamp(
        dot(vec3(t.x.mul(e.x.sign()), t.y, t.z), i.div(a.add(0.001).sqrt()))
          .mul(0.8)
          .add(0.2),
        0,
        1,
      );
    return vec3(0.68, 0.3, 0.09)
      .mul(r)
      .mul(o)
      .div(a.mul(3.4).add(0.16))
      .mul(smoothstep(4, 0.5, a));
  });
// 7947
var fw = (e, t) => {
    let n = new InstancedBufferGeometry();
    n.index = e.index;
    for (let t of [`position`, `uv`]) n.setAttribute(t, e.getAttribute(t));
    let r = new InstancedBufferAttribute(new Float32Array(12 * t), 1).setUsage(ex);
    return (n.setAttribute(`slot`, r), (n.instanceCount = 0), { made: n, slots: r });
  };
// 7954
var pw = () => {
    let e = new MeshBasicNodeMaterial({ transparent: !0, depthWrite: !1, blending: AdditiveBlending });
    return ((e.fog = !1), (e.opacityNode = float(1)), e);
  };
// 7958
var mw = (e) => cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(e, 1)));
// 7959
var hw = (e) =>
    hC(oC.Body)
      .xyz.mul(e.x)
      .add(hC(oC.Body + 1).xyz.mul(e.y))
      .add(hC(oC.Body + 2).xyz.mul(e.z));
// 7964
var gw = (e, t = 1) => _C(hC, float(oC.Body).toInt(), e, t);
// 7965
var _w = 0.42;
// 7966
function vw() {
  let { made: e, slots: t } = fw(new BoxGeometry(1, 1, 1), 2),
    n = new InstancedBufferAttribute(
      new Float32Array(24).map((e, t) => (t % 2 ? 1 : -1)),
      1,
    );
  e.setAttribute(`side`, n);
  let r = pw(),
    i = hC(oC.Boost),
    a = attribute(`side`, `float`),
    o = vec3(a.mul(iw), aw, ow),
    s = vec3(hC(oC.Body).w, hC(oC.Body + 1).w, hC(oC.Body + 2).w),
    c = hw(cameraPosition.sub(s)).sub(o),
    l = length(c),
    u = clamp(l.sub(11).div(30), 0, 1).mul(1.6).add(1),
    d = i.x.mul(0.95).add(i.y.mul(0.95)).add(0.02).mul(u),
    f = vec3(positionGeometry.xy.mul(_w * 2).mul(u), positionGeometry.z.add(0.5).mul(d).sub(0.02));
  r.vertexNode = mw(gw(o.add(f)));
  let p = varying(f),
    m = varying(c),
    h = varying(vec4(d, u, a, pC)),
    g = gC(oC.Boost);
  return (
    (r.colorNode = Fn(() => {
      let e = normalize(p.sub(m)).toVar(),
        t = vec3(1).div(e),
        n = vec3(h.y.mul(-0.42), h.y.mul(-0.42), -0.02),
        r = vec3(h.y.mul(_w), h.y.mul(_w), h.x),
        i = n.sub(p).mul(t),
        a = r.sub(p).mul(t),
        o = max(i, a),
        s = max(min(o.x, min(o.y, o.z)), 0)
          .div(14)
          .toVar(),
        c = fract(float(52.9829189).mul(fract(dot(screenCoordinate.xy, vec2(0.06711056, 0.00583715))))),
        l = p.add(e.mul(s.mul(c))).toVar(),
        u = vec3(0).toVar(),
        d = ix.add(h.w.mul(3.7)).add(h.z.mul(0.61)).toVar();
      return (
        Loop(14, () => {
          let t = l.z.div(h.x).toVar(),
            n = texture3D(
              noise(),
              vec3(l.x.mul(0.9).add(d.mul(0.3)), l.y.mul(0.9), l.z.mul(0.42).sub(d.mul(3.1))),
              0,
            ).toVar(),
            r = l.xy
              .div(h.y)
              .add(vec2(n.r.sub(0.5), n.g.sub(0.5)).mul(t.mul(0.52)))
              .sub(vec2(g.z.mul(t).mul(t), t.mul(t).mul(0.1))),
            i = mix(float(0.04), float(0.15), smoothstep(0, 0.5, t))
              .mul(g.y.mul(0.75).add(1))
              .mul(t.mul(-0.35).add(1)),
            a = length(r).div(i).toVar(),
            o = t.add(n.g.sub(0.5).mul(2.1)).add(n.r.sub(0.5).mul(1.1)),
            c = smoothstep(1, 0.15, a).mul(smoothstep(0.98, 0.3, o)),
            f = smoothstep(0.62, 0.05, a)
              .mul(smoothstep(0.62, 0.08, t))
              .toVar(),
            p = cos(l.z.div(h.y).mul(38)).mul(0.5).add(0.5),
            m = smoothstep(1.15, 0.2, a).mul(exp(t.mul(-9))),
            _ = mix(vec3(4.6, 0.85, 0.07), vec3(8, 2.7, 0.45), smoothstep(0.75, 0.1, a).mul(smoothstep(0.9, 0.2, t)));
          (u.addAssign(
            _.mul(c)
              .add(vec3(20, 12, 5.5).mul(f).mul(p.mul(0.6).add(0.55)))
              .add(vec3(3, 5.5, 13).mul(m))
              .mul(s),
          ),
            l.addAssign(e.mul(s)));
        }),
        u
          .mul(min(g.x.add(g.y.mul(1.4)), 1.7))
          .mul(2.1)
          .div(h.y)
      );
    })()),
    bw(e, t, r, 31, 2)
  );
}
// 8045
function yw() {
  let { made: e, slots: t } = fw(new PlaneGeometry(1, 1), 1),
    n = pw(),
    r = hC(oC.Boost),
    i = r.x.mul(0.75).add(r.y.mul(1.5)),
    a = gw(vec3(0, aw - 0.05, ow + 0.35)),
    o = cameraPosition.sub(a),
    s = cameraViewMatrix,
    c = vec3(s.element(0).x, s.element(1).x, s.element(2).x),
    l = vec3(s.element(0).y, s.element(1).y, s.element(2).y),
    u = r.y
      .mul(1.3)
      .add(3.4)
      .add(clamp(length(o).sub(12).div(30), 0, 1).mul(2.2)),
    d = mw(
      a.add(c.mul(positionGeometry.x.mul(u))).add(
        l.mul(
          positionGeometry.y
            .mul(u)
            .mul(0.56)
            .add(max(u.mul(0.28).sub(0.62), 0).mul(smoothstep(8, 16, length(o)))),
        ),
      ),
    ).toVar(),
    f = mw(a.add(normalize(o).mul(length(o).mul(0.17).add(2))));
  n.vertexNode = vec4(d.xy, f.z.div(f.w).mul(d.w), d.w);
  let p = uv_().sub(0.5).mul(2),
    m = length(p),
    h = varying(smoothstep(-0.2, 0.5, dot(normalize(o), gw(vec3(0, 0, 1), 0))));
  return (
    (n.colorNode = vec3(0.34, 0.125, 0.032)
      .mul(exp(m.mul(m).mul(-4.5)).sub(0.011).max(0))
      .mul(varying(i))
      .mul(h)),
    bw(e, t, n, 30, 1)
  );
}
// 8082
function bw(e, t, n, r, i) {
  let a = new Mesh(e, n);
  ((a.frustumCulled = !1), (a.renderOrder = r));
  let o = 0;
  return {
    mesh: a,
    begin() {
      o = 0;
    },
    put(e) {
      for (let n = 0; n < i; n++) (t.array[o] !== e && ((t.array[o] = e), (t.needsUpdate = !0)), o++);
    },
    flush() {
      ((e.instanceCount = isWarming() ? Math.max(o, 1) : o), (a.visible = e.instanceCount > 0));
    },
  };
}
// 8099
function xw() {
  let e = new Group(),
    t = [yw(), vw()];
  return (
    e.add(...t.map(({ mesh: e }) => e)),
    {
      group: e,
      begin: () => t.forEach((e) => e.begin()),
      put: (e) => t.forEach((t) => t.put(e)),
      flush: () => t.forEach((e) => e.flush()),
    }
  );
}
// 8112
function Sw(e, t, n, r, i, a = 0, o = 1, s) {
  let c = (n) => {
      let r = new InstancedBufferGeometry();
      for (let [e, n] of Object.entries(t.attributes)) r.setAttribute(e, n);
      r.setIndex(t.index);
      let s = new InstancedBufferAttribute(new Float32Array(12 * o), 1);
      (s.setUsage(ex), r.setAttribute(`slot`, s));
      let c = new Mesh(r, n);
      ((c.frustumCulled = !1),
        (c.castShadow = i),
        (c.receiveShadow = !0),
        (c.renderOrder = a),
        (c.visible = !1),
        e.add(c));
      let l = { shape: r, slots: s, mesh: c, count: 0, casting: 0, isStale: !1 };
      return (
        (c.onBeforeShadow = () => {
          r.instanceCount = l.casting;
        }),
        (c.onAfterShadow = () => {
          r.instanceCount = l.count;
        }),
        l
      );
    },
    l = s?.[1] ?? n.clone();
  if (!s)
    for (let e of [
      `positionNode`,
      `colorNode`,
      `normalNode`,
      `emissiveNode`,
      `roughnessNode`,
      `aoNode`,
      `opacityNode`,
      `outputNode`,
    ])
      l[e] = n[e];
  l.maskNode = r;
  let u = [c(s?.[0] ?? n), c(l)];
  return {
    materials: [n, l],
    begin() {
      for (let e of u) e.count = e.casting = 0;
    },
    put(e, t, n = !0) {
      let r = u[+!!t];
      for (let t = 0; t < o; t++)
        (r.slots.array[r.count] !== e && ((r.slots.array[r.count] = e), (r.isStale = !0)),
          r.count++,
          n && (r.casting = r.count));
    },
    flush() {
      for (let e of u)
        ((e.shape.instanceCount = e.count),
          (e.mesh.visible = e.count > 0),
          e.isStale && e.count && ((e.slots.needsUpdate = !0), (e.isStale = !1)));
    },
    dispose() {
      for (let { shape: e } of u) e.dispose();
    },
  };
}
// 8175
var PAINT_BEND = 1024;
// 8176
var ww = Math.PI * 2;
// 8177
var Tw = shared;
// 8178
var SOIL_START = 0.095;
// 8179
var eT = 0.25;
// 8180
var isCheapPaint = !1;
// 8181
var paintBend = uniform(PAINT_BEND);
// 8182
var SOIL_RATE = 4;
// 8183
var dirtPicture = rtt(
    Fn(() => {
      let e = noise(),
        t = uv_(),
        n = t.y.mul(2).sub(1),
        r = sign(n).mul(n).mul(n).toVar(),
        i = t.x.sub(0.5).mul(ww),
        a = vec2(i.cos(), i.sin()),
        o = max(r, 0),
        s = vec3(a.x.mul(sqrt(o.mul(o).oneMinus().max(0))), o, a.y.mul(sqrt(o.mul(o).oneMinus().max(0)))).toVar(),
        c = normalize(vec2(Tw.sun.x, Tw.sun.z)),
        l = dot(a, c).mul(0.5).add(0.5),
        u = vec2(s.x, s.z).div(o.mul(0.62).add(0.44)).mul(1.25),
        d = (t) =>
          texture3D(e, vec3(t.x.mul(0.17), o.mul(0.35).add(Tw.seconds.mul(0.0012)), t.y.mul(0.17)), 0)
            .r.mul(0.6)
            .add(texture3D(e, vec3(t.x.mul(0.46), o.mul(0.9).add(0.4), t.y.mul(0.46)), 0).r.mul(0.4)),
        f = d(u).toVar(),
        p = smoothstep(0.4, 0.5, f).mul(smoothstep(0.01, 0.07, o)),
        m = clamp(
          f
            .sub(d(u.add(c.mul(0.24))))
            .mul(6.5)
            .add(0.32),
          0,
          1,
        ),
        h = mix(vec3(0.034, 0.05, 0.07), vec3(0.19, 0.095, 0.1), smoothstep(0.45, 0.97, l)),
        g = mix(vec3(0.3, 0.3, 0.33), vec3(2.4, 1.05, 0.38), smoothstep(0.4, 0.95, l)),
        _ = mix(skyColor(s), mix(h, g, m.mul(m)), p.mul(0.9)),
        v = vec2(Tw.eye.x, Tw.eye.z).add(a.mul(float(125).div(max(o, 0.02)))),
        y = length(v.sub(vec2(Tw.foot.x, Tw.foot.y))).add(f.sub(0.45).mul(420)),
        b = texture3D(e, vec3(v.x.div(240), 0.3, v.y.div(240)), 0).r,
        x = mix(vec3(0.01, 0.0165, 0.022), vec3(0.075, 0.095, 0.105), smoothstep(0.42, 0.72, b)),
        S = mix(
          _,
          x,
          smoothstep(470, 190, y)
            .mul(smoothstep(0.1, 0.26, o))
            .mul(0.94),
        ),
        C = texture3D(e, vec3(a.x.mul(0.9), 0.63, a.y.mul(0.9)), 0).r,
        w = texture3D(e, vec3(a.x.mul(5), 0.2, a.y.mul(5)), 0).r,
        T = smoothstep(0.48, 0.62, C).mul(0.034).add(w.sub(0.35).mul(0.03)).max(0.004),
        E = mix(vec3(0.014, 0.0145, 0.012), S, smoothstep(T.sub(0.003), T.add(0.004), r)),
        D = mix(vec3(0.085, 0.062, 0.034), vec3(0.03, 0.024, 0.015), smoothstep(0.02, 0.55, r.negate())).mul(
          w.mul(0.9).add(0.55),
        ),
        O = mix(D, E, step(0, r)).max(0);
      return O.mul(
        smoothstep(0.05, 0.75, dot(O, vec3(0.3, 0.6, 0.1)))
          .mul(1.15)
          .add(0.4),
      );
    })(),
    PAINT_BEND,
    256,
    {
      type: HalfFloatType,
      depthBuffer: !1,
      generateMipmaps: !0,
      magFilter: LinearFilter,
      minFilter: LinearMipmapLinearFilter,
      wrapS: RepeatWrapping,
      autoUpdate: !1,
    },
  );
// 8250
var soilRate = SOIL_RATE;
// 8251
var soilStart = SOIL_START;
// 8252
var sT = (e, t) => {
    let n = vec2(
        atan(e.z, e.x).div(ww).add(0.5),
        sign(e.y)
          .mul(sqrt(abs(e.y).add(1e-6)))
          .mul(0.5)
          .add(0.5),
      ),
      r = log2(length(fwidth(e)).mul(paintBend.div(ww)).max(0.5)),
      i = dirtPicture.sample(n).level(max(r, t.mul(7))).rgb,
      a = length(e.xz).max(0.03),
      o = Tw.foot.xy.add(Tw.lean.mul(0.3)).sub(positionWorld.xz),
      s = dot(o, e.xz).div(a.mul(a)),
      c = clamp(positionWorld.y.add(e.y.mul(max(s, 0))), 0, 150),
      l = funnelCentre(c).sub(positionWorld.xz),
      u = abs(e.x.mul(l.y).sub(e.z.mul(l.x))).div(a),
      d = funnelRadius(c),
      f = t.mul(length(l)).mul(0.5).add(3.5),
      p = smoothstep(d.add(f), d.sub(f), u)
        .mul(step(0, s))
        .mul(smoothstep(-0.02, 0.01, e.y))
        .mul(Tw.foot.z),
      m = mix(vec3(0.02, 0.027, 0.032), vec3(0.05, 0.036, 0.024), exp(c.div(-9))),
      h = vec3(0.62, 0.74, 1)
        .mul(Tw.flash.z)
        .mul(0.12)
        .mul(smoothstep(0, 0.2, e.y));
    return mix(i, m, p).add(h);
  };
// 8281
var cT = (e, t, n, r = 5) => float(t).add(pow(clamp(e.oneMinus(), 0, 1), r).mul(n - t));
// 8282
var lT = vec3(0.092, 0.06, 0.036);
// 8283
var uT = vec3(0.24, 0.178, 0.112);
// 8284
var dT = normalize(positionWorld.sub(cameraPosition));
// 8285
var fT = (...e) => (e.length > 2 ? uniform(new Vector3(...e)) : uniform(new Vector2(...e)));
// 8286
function pT(e, t, n, r = !1) {
  let i = nw(t, n, r);
  e.positionNode = _C(hC, oC.Body, i.place, 1);
  let a = varying(i.normal);
  return { normal: normalize(r ? a.add(SC(positionGeometry).mul(i.dent)) : a), bend: i.bend };
}
// 8292
var mT = (e) => normalize(_C(gC, oC.Body, e, 0));
// 8293
var hT = (e, t) => {
    let n = (t) => {
        let n = e.z.sub(t),
          r = e.y.sub(0.42),
          i = select(n.greaterThan(0), float(0.85), float(0.34));
        return exp(n.div(i).pow(2).negate()).mul(
          exp(
            max(r.sub(n.max(0).mul(0.22)), 0)
              .div(0.36)
              .pow(2)
              .negate(),
          ),
        );
      },
      r = max(n(REAR_AXLE), n(FRONT_AXLE)),
      i = smoothstep(0.92, 0.36, e.y),
      a = smoothstep(1.7, 2.1, e.z)
        .mul(smoothstep(1.35, 0.5, e.y))
        .mul(0.85),
      o = max(max(r.mul(0.95), i.mul(0.8)), a).mul(gC(oC.Worn).x),
      s = smoothstep(0.18, 0.95, o.add(t.g.sub(0.5).mul(0.5))).mul(0.62),
      c = smoothstep(o.oneMinus().sub(0.05), o.oneMinus().add(0.07), t.r.mul(0.93).add(0.02)).mul(smoothstep(0.02, 0.12, o));
    return { film: s, spots: c, all: max(s, c) };
  };
// 8317
var gT = (e, t, n, r = float(1)) => {
    let i = mix(lT, lT.mul(1.9), smoothstep(0.45, 0.95, n.g)),
      a = mix(i, uT.mul(0.72), smoothstep(0.75, 0.25, t.film));
    return mix(mix(e, uT.mul(0.62), t.film.mul(r)), a, t.spots.mul(r).mul(0.93));
  };
// 8322
var _T = (e, t) => {
    let n = abs(t),
      r = step(max(n.y, n.z), n.x),
      i = step(n.z, n.y).mul(r.oneMinus());
    return mix(
      mix(vec2(e.x, e.y).add(vec2(0.31, 0.17)), vec2(e.z, e.x), i),
      vec2(e.z.add(sign(e.x).mul(0.41)), e.y.negate()),
      r,
    ).div(1.15);
  };
// 8332
var vT = (e, t) => {
    let n = (t) => length(vec2(e.y.sub(0.45), e.z.sub(t)));
    return smoothstep(0.54, 0.5, min(n(REAR_AXLE), n(FRONT_AXLE)))
      .mul(smoothstep(t, t - 0.04, abs(e.x)))
      .mul(0.86)
      .oneMinus();
  };
// 8339
var yT = (e) => clamp(float(0.5).sub(e.div(max(fwidth(e), 1e-4))), 0, 1);
// 8340
var bT = (e, t, n) => yT(max(float(t).sub(e), e.sub(n)));
// 8341
var xT = 0.1;
// 8342
var ST = smoothstep(6, 15, positionWorld.y);
// 8343
var CT = (e) => pow(clamp(dot(dT.negate(), e), 0, 1).oneMinus(), 2.2).mul(ST);
// 8344
function createPartMaterial(e, t, n, r) {
  let i = new MeshStandardNodeMaterial(),
    { normal: a, bend: o } = pT(i, t, n, !0),
    s = positionGeometry,
    c = uv_(),
    l = attribute(`tone`, `vec4`),
    u = attribute(`make`, `vec4`),
    d = texture(e.lines),
    f = d.sample(c),
    p = max(fwidth(c), vec2(1 / 2048)).mul(0.75),
    m = d
      .sample(c.add(vec2(p.x, 0)))
      .r.sub(d.sample(c.sub(vec2(p.x, 0))).r)
      .div(p.x.mul(8.8))
      .mul(0.012),
    h = d
      .sample(c.add(vec2(0, p.y)))
      .r.sub(d.sample(c.sub(vec2(0, p.y))).r)
      .div(p.y.mul(8.8))
      .mul(0.012),
    g = c.y.mul(4.4),
    _ = step(g, 1.45),
    v = step(1.45, g).mul(step(g, 2.45)),
    y = step(2.45, g),
    b = vec3(sign(s.x), 0, 0),
    x = mix(vec3(0, 0, 1), b, y),
    S = mix(vec3(0, -1, 0), b, v),
    C = texture(e.grime),
    w = _T(s, a),
    T = C.sample(w),
    E = C.sample(w.mul(0.31).add(0.13)),
    D = hT(s, T),
    O = D.all,
    k = vec3(E.r.sub(0.5), E.g.sub(0.5), E.b.sub(0.2)).mul(0.035),
    A = x.mul(m).add(S.mul(h)),
    j = normalize(a.sub(A.sub(a.mul(dot(A, a)))).add(k)),
    ee = mT(j);
  i.normalNode = transformNormalToView(ee);
  let te = gC(oC.Tint),
    ne = floor(u.x.mul(255).add(0.5)),
    M = te.w,
    re = dot(te.rgb, vec3(0.3, 0.6, 0.1)),
    N = mix(te.rgb, vec3(re), 0.06).mul(mix(0.54, 0.92, smoothstep(0.08, 0.92, E.g.mul(0.65).add(T.g.mul(0.35))))),
    ie = smoothstep(0.52, 0.74, E.r.mul(0.62).add(T.g.mul(0.38))).mul(smoothstep(-0.2, 0.8, j.y).mul(0.65).add(0.3));
  N = mix(
    N,
    N.mul(0.86)
      .add(mix(vec3(re), te.rgb, 0.7).mul(0.12))
      .add(0.024),
    ie.mul(0.4),
  );
  let ae = smoothstep(0.84, 0.4, l.a.add(T.g.sub(0.5).mul(0.25)).sub(f.b.mul(0.16)));
  N = mix(N, N.mul(0.3).add(vec3(0.03, 0.021, 0.012)), ae.mul(0.75));
  let oe = C.sample(vec2(mix(s.x, s.z, _).mul(1.9), s.y.mul(0.11))).g,
    se = smoothstep(0.52, 0.86, oe)
      .mul(v.oneMinus())
      .mul(smoothstep(1.45, 0.75, s.y).mul(0.62).add(0.12))
      .mul(gC(oC.Worn).y);
  ((N = mix(N, N.mul(0.35).add(vec3(0.02, 0.0145, 0.009)), se)),
    (N = mix(N, mix(N.mul(1.1), vec3(0.34, 0.26, 0.18), 0.16), smoothstep(0.55, 1, j.y).mul(E.r.mul(0.7).add(0.3)))));
  let ce = M.mod(10).sub(ne).abs().lessThan(0.5).select(1, 0),
    le = M.greaterThan(9.5).select(vec3(0.34, 0.335, 0.31), vec3(0.15, 0.145, 0.14));
  N = mix(N, le, ce.mul(ne.greaterThan(0.5).select(0.94, 0)));
  let ue = gC(oC.Worn).w,
    de = (t) =>
      texture(e.numbers).sample(vec2(ue.mod(4).add(t.x).div(4), float(1).sub(floor(ue.div(4)).add(t.y.oneMinus()).div(3))))
        .r,
    fe = fT(...r.number),
    pe = fT(...r.gate),
    me = y.mul(step(0, s.z)).mul(step(0.01, pe.y)),
    he = mix(
      vec2(s.z.sub(fe.x).mul(sign(s.x).negate()), s.y.sub(fe.y)).div(fe.z),
      vec2(s.x, s.y.sub(pe.x)).div(max(pe.y, 0.01)),
      me,
    ).add(0.5),
    ge = bT(he.x, 0, 1)
      .mul(bT(he.y, 0, 1))
      .mul(max(_, me))
      .mul(de(clamp(he, 0.01, 0.99)))
      .mul(smoothstep(0.16, 0.3, T.g)),
    _e = ce.mul(ne.greaterThan(0.5).select(1, 0)).greaterThan(0.5),
    ve = mix(re, M.greaterThan(9.5).select(1, 0), _e.select(1, 0))
      .greaterThan(0.42)
      .select(vec3(0.03, 0.03, 0.034), vec3(0.72, 0.69, 0.6));
  N = mix(N, ve, ge.mul(0.93));
  let ye = max(f.b.mul(0.85), u.y)
      .add(o.mul(0.35))
      .mul(0.62)
      .add(T.g.mul(0.42))
      .add(E.r.mul(0.2))
      .add(T.r.mul(0.1)),
    be = smoothstep(0.83, 0.86, ye),
    xe = smoothstep(0.88, 0.95, ye),
    Se = smoothstep(0.42, 0.75, T.b)
      .mul(0.22)
      .mul(E.g)
      .add(
        smoothstep(0.35, 0.6, T.b)
          .mul(clamp(o, 0, 1))
          .mul(0.7),
      );
  ((N = mix(N, mix(vec3(0.38, 0.36, 0.33), vec3(0.15, 0.148, 0.146), smoothstep(0.05, 0.35, o)), clamp(Se, 0, 0.8))),
    (N = mix(N, vec3(0.27, 0.25, 0.225), be)),
    (N = mix(N, mix(vec3(0.07, 0.026, 0.011), vec3(0.17, 0.066, 0.022), T.r), xe)));
  let Ce = gC(oC.Hurt),
    we = _.mul(smoothstep(0.48, 0.6, s.y))
      .mul(smoothstep(1.12, 0.94, s.y))
      .mul(smoothstep(2, 1.2, abs(s.z))),
    Te = y.mul(smoothstep(1.1, 0.95, s.y)),
    Ee = s.x
      .lessThan(0)
      .select(Ce.z, Ce.w)
      .mul(we)
      .add(s.z.lessThan(0).select(Ce.x, Ce.y).mul(Te))
      .max(ew(s).mul(1.25))
      .min(1),
    et = mix(s.x, s.z, _),
    tt = C.sample(vec2(et.mul(0.09).add(s.y.mul(0.03)), s.y.mul(1.6))),
    nt = C.sample(vec2(et.mul(0.15).add(s.y.mul(0.06)).add(0.4), s.y.mul(4.7))),
    rt = clamp(o, 0, 1),
    it = Ee.mul(smoothstep(0.03, 0.4, rt).mul(0.6).add(0.4)),
    at = step(0.05, Ee),
    ot = it
      .mul(0.44)
      .add(nt.g.mul(0.36))
      .add(tt.g.mul(0.16))
      .add(CC(s).mul(rt.min(0.5)).mul(0.44));
  ((N = N.mul(rt.mul(Ee).mul(0.6).oneMinus())),
    (N = mix(
      N,
      vec3(0.02, 0.019, 0.018),
      smoothstep(0.55, 0.85, it.mul(0.6).add(tt.g.mul(0.5)))
        .mul(0.6)
        .mul(at),
    )),
    (N = mix(N, vec3(0.105, 0.087, 0.072), smoothstep(0.74, 0.79, ot).mul(at))));
  let st = smoothstep(0.81, 0.87, ot).mul(at);
  N = mix(N, vec3(0.2, 0.195, 0.19).mul(nt.r.mul(0.8).add(0.35)), st);
  let ct = gC(oC.Rubbed),
    lt = smoothstep(0.56, 0.7, nt.g.mul(0.5).add(T.g.mul(0.32)).add(it.mul(0.2)))
      .mul(smoothstep(0.1, 0.42, rt))
      .mul(at)
      .mul(ct.w)
      .mul(0.6);
  ((N = mix(N, ct.rgb.mul(nt.g.mul(0.5).add(0.5)), lt)),
    (N = mix(N, ve, ge.mul(0.86).mul(step(0.05, Ee)).mul(st.mul(0.6).oneMinus()))),
    (N = mix(N, vec3(0.018, 0.018, 0.019), f.g)));
  let ut = smoothstep(0.42, 0.04, f.r);
  N = N.mul(ut.mul(0.93).oneMinus());
  let dt = smoothstep(0.35, 0.95, j.y)
      .mul(0.2)
      .add(smoothstep(1.2, 0.5, s.y).mul(0.34))
      .add(l.a.oneMinus().mul(0.3))
      .add(0.05),
    ft = clamp(dt.mul(smoothstep(0.3, 0.95, T.g.mul(0.6).add(E.g.mul(0.5)))).mul(gC(oC.Worn).y), 0, 0.85);
  N = mix(N, uT.mul(0.85), ft);
  let pt = mix(float(1), vT(s, 0.9), step(0, j.x.mul(sign(s.x)).sub(0.3)).mul(step(s.y, 0.93)));
  i.colorNode = gT(N, D, T).mul(pt);
  let mt = max(max(ft.mul(1.15), O), max(max(xe, ut), ie.mul(0.42)));
  ((i.roughnessNode = clamp(
    mix(mix(float(0.24), float(0.46), E.g), float(0.96), max(mt, at.mul(rt.mul(1.6).min(1)).mul(0.75))),
    0.2,
    1,
  )),
    (i.metalness = 0),
    (i.aoNode = l.a));
  let ht = cT(clamp(dot(dT.negate(), ee), 0, 1), 0.15, 0.95, 3.2)
    .mul(pow(clamp(mt.oneMinus(), 0, 1), 1.5))
    .mul(f.g.mul(0.6).oneMinus())
    .mul(max(be.mul(0.7), smoothstep(0.74, 0.79, ot).mul(at)).oneMinus())
    .mul(at.mul(rt.mul(1.6).min(1)).mul(0.72).oneMinus())
    .add(st.mul(0.16));
  return (
    (i.emissiveNode = sT(
      reflect(dT, ee),
      E.g
        .mul(0.12)
        .add(ie.mul(0.25))
        .add(at.mul(rt.min(0.6)).mul(0.7)),
    )
      .mul(ht)
      .mul(pt)
      .mul(l.a.mul(0.85).add(0.15))
      .add(
        N.mul(sT(normalize(ee.add(vec3(0, 0.22, 0))), float(0.8)))
          .mul(l.a)
          .mul(pt)
          .mul(0.7),
      )
      .add(
        N.mul(te.rgb)
          .mul(mt.oneMinus().max(0))
          .mul(l.a)
          .mul(re.mul(-0.75).add(1))
          .mul(ST.mul(2.2).add(1))
          .mul(xT),
      )
      .add(
        N.mul(0.75)
          .add(0.02)
          .mul(vec3(1.25, 0.95, 0.7))
          .mul(CT(ee)),
      )
      .add(
        N.mul(0.8)
          .add(0.03)
          .mul(lS(ee).add(dw(s, a))),
      )),
    i
  );
}
// 8555
function createSkinMaterial(e, t, n, r) {
  let i = new MeshStandardNodeMaterial(),
    { normal: a, bend: o } = pT(i, t, n),
    s = positionGeometry,
    c = attribute(`tone`, `vec4`),
    l = attribute(`make`, `vec4`),
    u = mT(a);
  i.normalNode = transformNormalToView(u);
  let d = floor(l.x.mul(255).add(0.5)),
    f = (e) => d.sub(e).abs().lessThan(0.5),
    p = texture(e.grime),
    m = p.sample(_T(s, a)),
    h = fT(...r.out),
    g = max(
      step(max(abs(s.x).sub(0.8), max(s.y.sub(h.x), abs(s.z).sub(1.95))), 0).oneMinus(),
      step(h.y, s.z).mul(step(0.64, s.y)),
    ),
    _ = smoothstep(0.75, 0.5, s.y),
    v = hT(s, m),
    y = max(g, _)
      .mul(
        d.greaterThan(1.5).select(
          d
            .greaterThan(3.5)
            .and(d.lessThan(5.5))
            .select(0.35, d.greaterThan(9.5).select(d.greaterThan(12.5).select(1, 0.6), 0)),
          1,
        ),
      )
      .mul(smoothstep(0.1, 0.5, c.a)),
    b = v.all.mul(y),
    x = clamp(
      smoothstep(0.2, 0.9, a.y)
        .mul(0.38)
        .add(0.1)
        .add(c.a.oneMinus().mul(0.14))
        .mul(smoothstep(0.1, 0.8, m.g))
        .mul(gC(oC.Worn).y)
        .mul(max(g, 0.12)),
      0,
      0.8,
    ),
    S = gC(oC.Tint),
    C = gC(oC.Lamps),
    w = gC(oC.Corner),
    T = c.rgb.mul(c.rgb),
    E = smoothstep(0.62, 0.7, l.y.mul(0.45).add(m.g.mul(0.3)).add(m.b.mul(0.4)).add(o.mul(0.3))),
    D = f(1),
    O = mix(T, D.select(vec3(0.16, 0.075, 0.035), T.mul(1.9).add(0.03)), E.mul(0.75));
  O = f(7).select(mix(S.rgb.mul(0.32), vec3(0.085, 0.078, 0.068), 0.6), O);
  let k = s.y.add(s.x.mul(0.45)),
    A = s.z.add(s.x.mul(0.3)),
    j = max(
      p.sample(vec2(k.mul(14).add(A.mul(2)), A.mul(1.3))).g,
      p.sample(vec2(k.mul(11).sub(A.mul(3.4)), A.mul(1.2).add(0.4))).g,
    );
  O = f(13).select(T.mul(mix(0.45, 1.35, smoothstep(0.3, 0.85, j))), O);
  let ee = uv_(),
    te = s.z.lessThan(0).select(s.x.lessThan(0).select(w.x, w.y), s.x.lessThan(0).select(w.z, w.w)),
    ne = step(te, cC),
    M = abs(fract(ee.y.mul(15)).sub(0.5)).mul(2),
    re = bT(ee.y, 0.34, 0.5),
    N = max(bT(ee.y, 0.325, 0.345), bT(ee.y, 0.495, 0.515)),
    ie = mix(vec3(0.075, 0.002, 0.0015), vec3(0.26, 0.23, 0.19), re)
      .mul(M.mul(0.45).add(0.62))
      .mul(N.mul(0.85).oneMinus()),
    ae = ne.oneMinus().mul(smoothstep(0.4, 0.44, p.sample(ee.mul(vec2(0.21, 0.33)).add(gC(oC.Worn).w.mul(0.37))).g));
  ((O = f(4).select(
    mix(ie, vec3(0.012, 0.011, 0.011), ae),
    f(5).select(vec3(0.3, 0.085, 0.006).mul(M.mul(0.4).add(0.6)), O),
  )),
    (O = f(2)
      .or(f(3))
      .select(mix(vec3(0.035, 0.033, 0.03), O, ne), O)));
  let oe = gC(oC.Worn).w,
    se = vec2(s.x.div(0.2).add(0.5), s.y.sub(fT(r.plate, 0).x).div(0.125).add(0.5)),
    ce = texture(e.numbers)
      .sample(
        vec2(
          oe
            .mod(4)
            .add(clamp(se.x, 0.01, 0.99))
            .div(4),
          float(1).sub(
            floor(oe.div(4))
              .add(clamp(se.y, 0.01, 0.99).oneMinus())
              .div(3),
          ),
        ),
      )
      .r.mul(bT(se.x, 0, 1))
      .mul(bT(se.y, 0, 1));
  ((O = f(10).select(mix(vec3(0.6, 0.58, 0.5), vec3(0.03, 0.04, 0.09), ce), O)),
    (O = mix(O, uT.mul(0.8), x.mul(d.greaterThan(1.5).and(d.lessThan(12.5)).select(0.35, 1)))));
  let le = vT(s, 0.9);
  ((i.colorNode = gT(O, v, m, y)
    .mul(mix(0.35, 1, smoothstep(0.05, 0.5, c.a)))
    .mul(le)),
    (i.aoNode = c.a.mul(le)));
  let ue = max(b, x);
  ((i.roughnessNode = clamp(mix(l.w.add(m.g.sub(0.5).mul(0.2)), float(0.96), ue), 0.12, 1)), (i.metalness = 0));
  let de = clamp(dot(dT.negate(), u), 0, 1),
    fe = sT(reflect(dT, u), clamp(l.w, 0.05, 1)),
    pe = f(4).or(f(5)),
    me = D.select(
      T.mul(0.95).add(0.03),
      vec3(pe.select(0.045, 0.012)).add(
        pow(de.oneMinus(), 4).mul(pe.select(0.5, l.w.oneMinus().mul(0.35).add(0.04))),
      ),
    ),
    he = fe.mul(me).mul(ue.oneMinus()).mul(E.mul(0.5).oneMinus()).mul(c.a.mul(c.a)).mul(le),
    ge = ee.sub(0.5).mul(2),
    _e = length(ge),
    ve = abs(fract(ge.x.mul(4.5)).sub(0.5)).mul(2),
    ye = step(s.x, 0),
    be = pow(de, 2),
    xe = vec3(1.5, 1.18, 0.74)
      .mul(be.mul(1.35).add(0.06))
      .mul(ve.mul(0.75).add(0.3))
      .mul(
        exp(_e.mul(_e).mul(-4.6))
          .mul(1.7)
          .add(smoothstep(1, 0.72, _e).mul(0.13)),
      );
  ((he = f(4).or(f(2)).select(he.mul(ae.oneMinus()), he)),
    (he = f(2).select(
      fe
        .mul(mix(0.5, 0.2, smoothstep(0.35, 1, _e)))
        .mul(mix(ae.oneMinus().mul(0.4), 1, ne))
        .add(xe.mul(ne)),
      he,
    )));
  let Se = max(C.y.sub(1), 0);
  ((he = f(2).select(he.add(xe.mul(ne).mul(Se).mul(1.6)), he)),
    (he = f(3).select(vec3(9.5, 7.4, 4.8).mul(ne).mul(Se.mul(1.5).add(1)).add(0.05), he)),
    (he = f(8).select(vec3(3.4, 2.3, 1.05).mul(C.y.mul(0.8).add(0.2)).mul(be.mul(0.8).add(0.2)), he)));
  let Ce = (e, t) =>
      exp(
        length(vec2(ee.x.sub(0.42).mul(0.75), ee.y.sub(e).mul(t)))
          .pow(2)
          .mul(-14),
      ),
    we = C.x,
    Te = Ce(0.76, 1.15)
      .mul(we.mul(8).add(0.12))
      .add(Ce(0.16, 1.7).mul(we.mul(4).add(0.08)));
  he = f(4).select(
    he
      .add(vec3(1, 0.03, 0.006).mul(Te.mul(ne).mul(re.mul(0.9).oneMinus()).mul(M.mul(0.5).add(0.6))))
      .add(vec3(0.02, 6e-4, 3e-4).mul(ne)),
    he,
  );
  let Ee = mix(C.w, C.z, ye);
  ((he = f(5).select(
    he
      .add(
        vec3(1.7, 0.5, 0.02)
          .mul(Ee)
          .mul(M.mul(0.6).add(0.5))
          .mul(exp(length(ee.sub(0.5)).pow(2).mul(-5)).add(0.25)),
      )
      .add(vec3(0.05, 0.017, 0.001)),
    he,
  )),
    (he = f(6).select(
      vec3(0.08, 0.9, 0.42).mul(
        step(0.5, fract(s.y.mul(70)))
          .mul(0.6)
          .add(0.4),
      ),
      he,
    )),
    (he = f(9).select(fe.mul(0.85), he)));
  let et = gC(oC.Mast).x,
    tt = mix(S.rgb.div(max(max(S.r, S.g), max(S.b, 0.05))), vec3(1), 0).pow(1.6);
  ((he = f(11).select(tt.mul(et.mul(et).mul(1.7).add(0.05)), he)),
    (he = f(12).select(fe.mul(0.4).add(tt.mul(et.mul(et)).mul(be.mul(12).add(1.5))), he)));
  let nt = floor(l.z.mul(255).add(0.5)),
    rt = nt.equal(3).or(nt.equal(11)),
    it = sT(normalize(u.add(vec3(0, 0.35, 0))), float(0.9))
      .mul(1.1)
      .add(vec3(0.05, 0.056, 0.064));
  he = rt.select(
    he.mul(0.3).add(
      O.mul(it)
        .mul(smoothstep(0.05, 0.75, c.a).mul(0.8).add(0.2))
        .mul(a.z.mul(-0.35).add(a.y.mul(0.3)).add(0.65)),
    ),
    he,
  );
  let at = smoothstep(0.66, 0.5, s.y).mul(smoothstep(-0.15, -0.65, a.y));
  return (
    (he = he.add(
      O.add(0.012)
        .mul(sT(u, float(0.9)).add(vec3(0.16, 0.13, 0.1)))
        .mul(at)
        .mul(mix(0.7, 2.5, smoothstep(0.2, 0.8, m.g))),
    )),
    (i.emissiveNode = he
      .add(
        O.add(0.05)
          .mul(vec3(0.9, 0.7, 0.52))
          .mul(CT(u)),
      )
      .add(O.add(0.02).mul(c.a).mul(lS(u)))
      .add(O.mul(f(4).select(5, 1)).add(0.012).mul(dw(s, a)))),
    i
  );
}
// 8764
function createGlassMaterial(e, t, n, r) {
  let i = new MeshBasicNodeMaterial({ transparent: !0, depthWrite: !1 }),
    { normal: a, bend: o } = pT(i, t, n),
    s = positionGeometry,
    c = attribute(`make`, `vec4`),
    l = floor(c.x.mul(255).add(0.5)),
    u = (e) => l.sub(e).abs().lessThan(0.5),
    d = texture(e.grime).sample(_T(s, a)),
    f = uv_(),
    p = u(3),
    m = l.sub(4).abs().lessThan(0.5),
    h = abs(fract(f.x.mul(9)).sub(0.5)).mul(2),
    g = mT(normalize(a.add(p.select(vec3(h.sub(0.5).mul(0.3), 0, 0), vec3(0))))),
    _ = cT(clamp(dot(dT.negate(), g), 0, 1), 0.05, 0.97, 3.8),
    v = (e) => {
      let t = fT(...e);
      return length(vec2(s.x.sub(t.x), s.y.sub(t.y).mul(1.12))).sub(t.z);
    },
    y = r.wipers.front.map(v).reduce((e, t) => min(e, t)),
    b = u(0).select(y, u(2).select(v(r.wipers.rear), float(1))),
    x = smoothstep(0.012, -0.012, b),
    S = smoothstep(0.03, 0, abs(b)).mul(0.35),
    C = smoothstep(0.2, 0.95, d.g)
      .mul(0.09)
      .add(smoothstep(0.6, 0.9, d.r).mul(0.22))
      .add(0.01)
      .mul(gC(oC.Worn).y),
    w = p.select(float(0), smoothstep(1.28, 1.08, s.y).mul(0.22)),
    T = clamp(C.add(w).mul(x.mul(0.86).oneMinus()).add(S.mul(d.g)), 0, 0.85).mul(p.select(0.35, 1)),
    E = gC(oC.Worn).w.add(8),
    D = fT(...r.name),
    O = vec2(s.x.div(D.y).add(0.5), s.y.sub(D.x).div(D.y.mul(0.228)).add(0.5)),
    k = bT(O.x, 0, 1)
      .mul(bT(O.y, 0, 1))
      .mul(u(2).select(1, 0)),
    A = clamp(O, 0.004, 0.996),
    j = texture(e.words)
      .sample(vec2(E.mod(2).add(A.x).div(2), float(1).sub(floor(E.div(2)).add(A.y.oneMinus()).div(10))))
      .r.mul(k)
      .mul(0.8),
    ee = vec2(s.x.sub(0.2), s.y.sub(1.3)),
    te = length(ee),
    ne = ee.y.atan(ee.x).mul(2.2),
    M = abs(fract(ne.add(d.g.mul(0.25))).sub(0.5)),
    re = smoothstep(0.012, 0, min(M.mul(te), abs(fract(te.mul(7).add(d.g.mul(0.5))).sub(0.5)).mul(0.14)))
      .mul(
        smoothstep(
          0.55,
          0.85,
          gC(oC.Hurt)
            .y.mul(u(2).select(1, 0))
            .add(gC(oC.Hurt).x.mul(u(0).select(1, 0))),
        ),
      )
      .mul(smoothstep(0.75, 0.1, te))
      .mul(p.select(0, 1)),
    N = gC(oC.Corner),
    ie = (e, t) =>
      step(lC, e).mul(smoothstep(e.mul(-0.75).add(0.72), 1, s.x.mul(t).add(0.4).add(d.g.sub(0.5).mul(0.35)))),
    ae = ie(N.z, -1).max(ie(N.w, 1)).mul(u(2).select(1, 0)).mul(d.r.mul(0.35).add(0.5)),
    oe = gC(oC.Broken),
    se = u(2)
      .and(oe.y.greaterThan(0.5))
      .or(u(1).and(oe.x.mul(s.x).greaterThan(0.02)).and(s.z.lessThan(0.6)))
      .or(
        u(1).and(
          s.x
            .lessThan(0)
            .select(gC(oC.Hurt).z, gC(oC.Hurt).w)
            .greaterThan(s.z.lessThan(0.45).select(aC.pane, aC.next)),
        ),
      )
      .or(p.and(s.z.lessThan(0)).and(s.x.lessThan(0).select(N.x, N.y).greaterThan(cC))),
    ce = (e) => abs(fract(e).sub(0.5)).mul(2),
    le = ce(s.x.add(s.z).mul(3.7).add(s.y.mul(1.3)))
      .mul(ce(s.y.mul(3.3).add(s.x.mul(1.9)).add(0.2)))
      .pow(1.5)
      .mul(0.6)
      .add(d.g.mul(0.05))
      .add(0.04),
    ue = u(2)
      .and(abs(s.x).lessThan(0.5))
      .and(abs(s.y.sub(D.x).add(0.13)).lessThan(0.12))
      .select(float(1), c.y.sub(le)),
    de = se.select(smoothstep(0.03, 0, ue), float(1)),
    fe = se.select(smoothstep(-0.022, -0.002, ue).mul(0.26), float(0)),
    pe = clamp(se.select(fe, j.max(ae).add(re.mul(0.3))), 0, 1),
    me = p.select(float(0.06), float(0.36)),
    he = float(1).sub(_.mul(T.oneMinus()).oneMinus().mul(T.oneMinus()).mul(me.oneMinus()).mul(pe.oneMinus())),
    ge = clamp(g.y.mul(0.35).add(0.75), 0.4, 1.2),
    _e = sT(reflect(dT, g), float(0))
      .mul(_)
      .mul(T.oneMinus())
      .add(uT.mul(T).mul(0.4).mul(ge))
      .add(vec3(0.004, 0.005, 0.005)),
    ve = u(4),
    ye = gC(oC.Tint),
    be = ye.rgb.div(max(max(ye.r, ye.g), max(ye.b, 0.05))).pow(1.6),
    xe = pow(clamp(float(1).sub(length(f.sub(0.5)).mul(2)), 0, 1), 2.4);
  ((i.colorNode = ve.select(be.mul(2.2).add(0.05), mix(_e, vec3(0.6, 0.57, 0.49), pe).div(max(he, 0.02)))),
    (i.opacityNode = ve.select(xe.mul(0.6).mul(gC(oC.Mast).x.pow(3)), he.mul(de))));
  let Se = i.positionNode,
    Ce = uv_().sub(0.5),
    we = cameraViewMatrix,
    Te = vec3(we.element(0).x, we.element(1).x, we.element(2).x),
    Ee = vec3(we.element(0).y, we.element(1).y, we.element(2).y),
    et = max(length(Se.sub(cameraPosition)).mul(0.034), 0.6);
  return ((i.positionNode = m.select(Se.add(Te.mul(Ce.x).add(Ee.mul(Ce.y)).mul(et)), Se)), i);
}
// 8873
function createWheelMaterial(e) {
  let t = new MeshStandardNodeMaterial({ side: DoubleSide }),
    n = positionGeometry,
    r = attribute(`wheel`, `float`),
    i = r.add(0.5).toInt().mul(3).add(oC.Wheels),
    a = (e) => hC(e),
    o = hC(oC.Tires),
    s = r.lessThan(1.5).select(r.lessThan(0.5).select(o.x, o.y), r.lessThan(2.5).select(o.z, o.w)),
    c = _C(a, i, n, 1),
    l = dot(n, hC(float(i).toInt().add(1)).xyz),
    u = max(s.sub(x_).sub(l), 0),
    d = vec3(hC(i).x, hC(float(i).toInt().add(1)).x, hC(float(i).toInt().add(2)).x).mul(sign(n.x)),
    f = smoothstep(-0.16, -0.36, l).mul(s).mul(0.75);
  t.positionNode = c.add(vec3(0, u, 0)).add(d.mul(f));
  let p = varying(hC(oC.Broken).w),
    m = attribute(`normal`, `vec3`),
    h = vec3(0, n.z.negate(), n.y).div(length(vec2(n.y, n.z)).max(0.01)),
    g = hC(oC.Broken).w,
    _ = length(vec2(n.y, n.z)),
    v = step(0.115, _)
      .mul(step(_, 0.2))
      .mul(0.9)
      .add(smoothstep(0.35, 0.39, _).mul(0.6))
      .mul(g),
    y = mix(m.sub(h.mul(dot(m, h)).mul(g)), vec3(sign(n.x).mul(0.8), n.y.mul(0.6), n.z.mul(0.6)), v),
    b = varying(_C(a, i, y, 0)),
    x = normalize(b);
  t.normalNode = transformNormalToView(x);
  let S = attribute(`tone`, `vec4`),
    C = attribute(`make`, `vec4`),
    w = mix(S.a, 0.72, p.mul(0.95)),
    T = length(vec2(n.y, n.z)),
    E = step(T, 0.235).mul(step(0.1, T)),
    D = max(float(1).sub(abs(T.sub(0.158)).div(0.028)), 0)
      .sqrt()
      .mul(0.45),
    O = mix(vec3(0.105, 0.1, 0.09), vec3(0.008), D),
    k = mix(mix(S.rgb.mul(S.rgb), O, p.mul(E)), vec3(0.022, 0.021, 0.02), p.mul(smoothstep(0.33, 0.37, T)).mul(0.9)),
    A = vec2(varying(pC.mul(0.37).add(r.mul(0.21))), 0.2),
    j = texture(e.grime),
    ee = mix(
      j.sample(vec2(n.y, n.z).div(0.9).add(A)),
      j.sample(vec2(T.div(0.9), n.x.mul(0.4)).add(A)),
      p.mul(0.85),
    ),
    te = gC(oC.Worn),
    ne = mix(float(0.42), float(0.8), smoothstep(0.24, 0.42, T)),
    M = clamp(te.x.mul(ne).add(w.oneMinus().mul(0.25)), 0, 1),
    re = p.mul(0.16).add(0.06),
    N = smoothstep(M.oneMinus().sub(re), M.oneMinus().add(re), ee.r),
    ie = clamp(ee.g.mul(0.5).add(w.oneMinus().mul(0.4)).mul(te.y), 0, 0.7),
    ae = C.x.mul(255).sub(1).abs().lessThan(0.5),
    oe = smoothstep(0.6, 0.72, C.y.mul(0.4).add(ee.g.mul(0.45))),
    se = mix(k, vec3(0.13, 0.058, 0.026), oe.mul(ae.select(0.8, 0)));
  ((se = mix(se, uT.mul(0.42), ie.mul(0.62))),
    (t.colorNode = mix(se, mix(lT.mul(0.5), lT.mul(1.15), ee.g), N.mul(0.9))),
    (t.roughnessNode = mix(C.w, float(0.97), max(N, ie))),
    (t.metalness = 0),
    (t.aoNode = w));
  let ce = clamp(dot(dT.negate(), x), 0, 1);
  return (
    (t.emissiveNode = sT(reflect(dT, x), float(0.5))
      .mul(ae.select(0.16, 0.012))
      .add(pow(ce.oneMinus(), 4).mul(0.03))
      .mul(max(N, ie).oneMinus())
      .mul(w)),
    t
  );
}
// 8942
var tE = (e) => uniform(new Vector3(...e));
// 8943
var nE = (...e) => vec4(...e);
// 8944
function rE({ order: e, ...t }) {
  let n = new InstancedBufferGeometry();
  for (let [e, r] of Object.entries(t))
    n.setAttribute(e, new BufferAttribute(r, e === `position` || e === `normal` ? 3 : 4, r instanceof Uint8Array));
  return (n.setIndex(new BufferAttribute(e, 1)), (n.instanceCount = 0), n);
}
// 8950
var iE = (e, t) => vec3(e.x.mul(cos(t)).add(e.z.mul(sin(t))), e.y, e.z.mul(cos(t)).sub(e.x.mul(sin(t))));
// 8951
var aE = (e, t) => vec3(e.x.mul(cos(t)).add(e.y.mul(sin(t))), e.y.mul(cos(t)).sub(e.x.mul(sin(t))), e.z);
// 8952
function createPlainMaterial(e, t) {
  let n = new MeshLambertNodeMaterial(),
    r = uniform(new Vector3(...t)),
    i = varyingProperty(`vec4`, `vBareWay`),
    a = varyingProperty(`vec4`, `vBareColor`),
    o = varyingProperty(`vec4`, `vBareGlow`),
    s = varyingProperty(`vec4`, `vBareInk`),
    c = varyingProperty(`vec4`, `vBareKind`);
  n.positionNode = Fn(() => {
    let e = attribute(`make`, `vec4`),
      t = attribute(`tone`, `vec4`),
      n = attribute(`ink`, `vec4`),
      l = floor(n.w.add(0.5).div(8)).toVar(),
      u = n.w.sub(l.mul(8)).toVar(),
      d = e.x.mul(255).toVar(),
      f = e.z.mul(255).toVar(),
      p = positionGeometry.toVar(),
      m = p.toVar(),
      h = normalGeometry.toVar(),
      g = p.x.lessThan(0),
      _ = hC(oC.Hurt).toVar(),
      v = hC(oC.Loose).toVar(),
      y = hC(oC.Worn).toVar(),
      b = hC(oC.Broken).toVar(),
      x = hC(oC.Corner).toVar(),
      S = hC(oC.Mast).toVar(),
      C = hC(oC.Tint).toVar(),
      w = hC(oC.Lamps).toVar(),
      T = select(g, _.z, _.w).toVar(),
      E = select(p.z.lessThan(0), select(g, x.x, x.y), select(g, x.z, x.w)).toVar(),
      D = float(0).toVar(),
      O = (e) => f.sub(e).abs().lessThan(0.5);
    If(u.lessThan(2.5), () => {
      If(u.greaterThan(0.5), () => {
        (If(O(10), () => {
          m.assign(
            select(
              b.z.greaterThan(0.5),
              vec3(0, 0.75, 0.2),
              vec3(
                p.x.add(v.z).add(p.z.mul(v.w)),
                p.y.add(v.z.abs().mul(0.12)).sub(p.x.mul(v.z).mul(0.55)),
                p.z.sub(p.x.mul(v.w)),
              ),
            ),
          );
        }),
          If(O(12).and(T.greaterThan(aC.trim)), () => {
            m.assign(vec3(0, 0.75, 0.2));
          }),
          If(O(8), () => {
            let e = select(p.x.greaterThan(0), float(1), float(-1)),
              t = smoothstep(0, 0.4, S.x).mul(1.95).mul(e),
              i = vec3(e.mul(DRIVER.half), DRIVER.floor, 0);
            (m.assign(aE(n.xyz.sub(i), t).add(i).add(r)), h.assign(aE(h, t)));
          }),
          If(f.greaterThan(3.5).and(f.lessThan(7.5)), () => {
            let e = n.xyz.toVar(),
              t = smoothstep(0.2, 1, S.x),
              i = e.y.lessThan(0.05),
              a = select(
                O(4),
                select(i, float(0), float(DRIVER.lift[0])),
                select(O(5), select(i, float(DRIVER.lift[0]), float(DRIVER.lift[1])), select(O(7), float(DRIVER.lift[1]), float(DRIVER.lift[2]))),
              ).mul(t),
              o = (e) =>
                iE(
                  vec3(e.x, e.y.mul(cos(S.w)).sub(e.z.mul(sin(S.w))), e.y.mul(sin(S.w)).add(e.z.mul(cos(S.w)))),
                  S.z,
                );
            (If(O(7), () => {
              let t = vec3(0, DRIVER.pivot, 0);
              (e.assign(o(e.sub(t)).add(t)), h.assign(o(h)));
            }),
              If(O(6), () => {
                (e.assign(iE(e, S.y)), h.assign(iE(h, S.y)));
              }),
              m.assign(
                e
                  .mul(mix(0.52, 1, smoothstep(0.05, 0.4, S.x)))
                  .add(vec3(0, a, 0))
                  .add(r),
              ));
          }),
          If(f.greaterThan(0.5).and(f.lessThan(2.5)), () => {
            let e = select(O(1), v.x, v.y).toVar(),
              t = vec3(select(e.greaterThan(0), float(-0.55), float(0.55)), 0.6, 0);
            (m.assign(aE(m.sub(t), e).add(t)), h.assign(aE(h, e)));
          }));
      });
      let e = sin(hC(oC.Worn).w.mul(12.9).add(4.1)).mul(437.5).fract().abs().toVar(),
        t = smoothstep(1.55, 1, m.y),
        i = smoothstep(-1.15, -2.2, m.z).mul(_.x).mul(t).toVar(),
        a = smoothstep(1.1, 2.2, m.z).mul(_.y).mul(t).toVar(),
        o = smoothstep(0.5, 0.72, m.x.abs())
          .mul(sqrt(T))
          .mul(smoothstep(2.1, 1.5, m.z.abs()))
          .mul(smoothstep(1.24, 0.99, m.y))
          .toVar(),
        s = m.z.sub(e.sub(0.5).mul(1.1)).toVar(),
        c = s.mul(2.1).add(m.y.mul(1.3)).add(e.mul(3)).fract().sub(0.5).abs().mul(2).toVar(),
        l = max(float(1).sub(s.div(1.05).abs().max(m.y.sub(0.84).div(0.33).abs())), 0)
          .mul(1.2)
          .mul(c.mul(-0.35).add(1))
          .min(1.1)
          .toVar(),
        d = smoothstep(-0.7, 0.95, m.x.mul(select(e.greaterThan(0.5), float(1), float(-1))))
          .mul(0.5)
          .add(c.mul(0.3))
          .toVar(),
        y = select(m.x.lessThan(0), float(-1), float(1)).toVar(),
        x = select(m.z.lessThan(0), float(-1), float(1)).toVar(),
        C = m.y
          .mul(1.9)
          .add(m.z.abs().mul(1.5))
          .sub(m.x.abs().mul(1.7))
          .add(e.mul(5))
          .fract()
          .sub(0.5)
          .abs()
          .mul(2)
          .toVar(),
        w = E.mul(smoothstep(0.12, 0.74, m.x.abs()))
          .mul(smoothstep(1, 1.95, m.z.abs()))
          .mul(smoothstep(1.17, 0.99, m.y))
          .mul(C.mul(0.5).add(0.68))
          .toVar(),
        k = smoothstep(0.5, 0.76, T)
          .mul(m.x.abs().div(0.7).min(1))
          .mul(m.z.add(1.1).div(0.8).clamp(0, 1))
          .mul(m.y.sub(0.98).div(0.5).clamp(0, 1.15))
          .toVar();
      (m.addAssign(
        vec3(
          y.mul(o.mul(l).mul(0.25).add(w.mul(0.36)).add(k.mul(0.17))).negate(),
          i
            .add(a)
            .mul(d)
            .mul(-0.035)
            .add(w.mul(C.sub(0.6)).mul(0.13))
            .sub(k.mul(0.15)),
          i.mul(0.3).sub(a.mul(0.22)).mul(d).sub(x.mul(w).mul(0.34)),
        ),
      ),
        D.assign(i.add(a).mul(d.min(1)).add(o.mul(l)).add(w).add(k.mul(0.15))),
        h.assign(normalize(h.add(vec3(C.sub(0.5), c.sub(0.5), c.sub(C)).mul(D.min(1)).mul(0.7)))),
        If(O(9).or(O(12)).and(b.x.mul(p.x).greaterThan(0)), () => {
          let e = vec3(select(g, float(-0.85), float(0.85)), 0, -0.64),
            t = m.sub(e).toVar();
          (m.assign(iE(vec3(t.x, t.y.sub(t.z.mul(b.x.abs()).mul(0.07)), t.z), b.x).add(e)),
            h.assign(iE(h, b.x)));
        }));
    });
    let k = u.sub(PART.wheel).toVar(),
      A = k.greaterThan(-0.5).toVar(),
      j = select(A, k.add(0.5).toInt().mul(3).add(oC.Wheels), int(oC.Body)).toVar(),
      ee = _C(hC, j, m, 1).toVar(),
      te = _C(hC, j, h, 0).toVar(),
      ne = (e) => d.sub(e).abs().lessThan(0.5),
      M = t.rgb.mul(t.rgb).toVar(),
      re = vec3(0).toVar(),
      N = e.w.toVar(),
      ie = y.w,
      ae = select(C.w.greaterThan(9.5), float(1), float(0)),
      oe = step(E, cC),
      se = float(0).toVar();
    (If(u.lessThan(0.5), () => {
      let e = C.w.mod(10).sub(d).abs().lessThan(0.5).and(d.greaterThan(0.5)).toVar();
      (M.assign(select(e, mix(vec3(0.15, 0.145, 0.14), vec3(0.34, 0.335, 0.31), ae), C.rgb)),
        se.assign(select(select(e, ae, dot(C.rgb, vec3(0.3, 0.6, 0.1))).greaterThan(0.42), float(0.03), float(0.69))));
    })
      .ElseIf(u.lessThan(1.5), () => {
        let e = pow(C.rgb.div(max(max(C.r, C.g), max(C.b, 0.05))), vec3(1.6));
        (se.assign(0.05),
          If(ne(7), () => {
            M.assign(mix(C.rgb.mul(0.32), vec3(0.085, 0.078, 0.068), 0.6));
          }),
          If(ne(2), () => {
            (M.assign(vec3(0.05)),
              N.assign(0.4),
              re.assign(
                vec3(1.5, 1.18, 0.74)
                  .mul(oe)
                  .mul(max(w.y.sub(1), 0).mul(1.6).add(0.45)),
              ));
          }),
          If(ne(3), () => {
            re.assign(
              vec3(9.5, 7.4, 4.8)
                .mul(oe)
                .mul(max(w.y.sub(1), 0).mul(1.5).add(1)),
            );
          }),
          If(ne(4), () => {
            (M.assign(vec3(0.14, 0.004, 0.003)),
              re.assign(vec3(1, 0.03, 0.006).mul(oe).mul(w.x.mul(3.4).add(0.09))));
          }),
          If(ne(5), () => {
            (M.assign(vec3(0.3, 0.085, 0.006)),
              re.assign(
                vec3(1.7, 0.5, 0.02)
                  .mul(select(g, w.z, w.w))
                  .add(vec3(0.05, 0.017, 0.001)),
              ));
          }),
          If(ne(6), () => {
            re.assign(vec3(0.05, 0.56, 0.26));
          }),
          If(ne(8), () => {
            re.assign(vec3(3.4, 2.3, 1.05).mul(w.y.mul(0.8).add(0.2)).mul(0.5));
          }),
          If(ne(10), () => {
            M.assign(vec3(0.6, 0.58, 0.5));
          }),
          If(ne(11).or(ne(12)), () => {
            re.assign(
              e
                .mul(S.x.mul(S.x))
                .mul(select(ne(12), float(5), float(1.9)))
                .add(0.05),
            );
          }));
      })
      .ElseIf(u.lessThan(2.5), () => {
        (M.assign(vec3(0.012, 0.013, 0.014)), se.assign(0.62));
        let e = ne(2)
          .and(b.y.greaterThan(0.5))
          .or(
            ne(1).and(
              b.x
                .mul(p.x)
                .greaterThan(0.02)
                .and(p.z.lessThan(0.6))
                .or(T.greaterThan(select(p.z.lessThan(0.45), float(aC.pane), float(aC.next)))),
            ),
          );
        (If(e, () => {
          (N.assign(0), M.assign(vec3(0.004)));
        }),
          If(ne(2).and(max(x.z, x.w).greaterThan(lC)), () => {
            M.assign(mix(M, vec3(0.42, 0.41, 0.37), smoothstep(0.1, 0.7, select(g, x.z, x.w))));
          }));
      })
      .Else(() => {
        let e = length(p.yz);
        M.assign(mix(M, select(e.lessThan(0.235), vec3(0.075, 0.07, 0.063), vec3(0.022, 0.021, 0.02)), b.w.mul(0.85)));
        let t = hC(oC.Tires),
          n = select(k.lessThan(1.5), select(k.lessThan(0.5), t.x, t.y), select(k.lessThan(2.5), t.z, t.w));
        ee.y.addAssign(max(n.sub(x_).sub(ee.y.sub(hC(int(j).add(1)).w)), 0));
      }),
      i.assign(nE(te, D.min(1))),
      a.assign(nE(M, t.a)),
      o.assign(nE(re, e.y.mul(y.x))));
    let ce = select(
        l.equal(INK.name),
        vec2(ie.mod(2).div(2), floor(ie.div(2)).add(4).mul(128).add(768).div(2048)),
        vec2(ie.mod(4).div(4), floor(ie.div(4)).mul(256).div(2048)),
      ),
      le = select(l.equal(INK.name), vec2(0.5, 0.0625), vec2(0.25, 0.125)),
      ue = vec2(n.x, n.y.oneMinus());
    return (
      s.assign(nE(n.x, n.y, ce.add(ue.mul(le)))),
      c.assign(nE(select(u.lessThan(0.5), float(1), float(0)), N, se, select(l.greaterThan(0.5), float(0.9), float(0)))),
      ee
    );
  })();
  let l = varying(attribute(`uv`, `vec4`)),
    u = texture(e.lines).sample(l.xy).toVar(),
    d = texture(e.grime).sample(l.zw).toVar(),
    f = normalize(i.xyz).toVar();
  n.normalNode = transformNormalToView(f);
  let p = Fn(() => {
    let t = c.x,
      n = i.w,
      r = a.rgb.mul(mix(0.62, 0.98, d.g)).toVar(),
      l = step(abs(s.x.sub(0.5)), 0.5)
        .mul(step(abs(s.y.sub(0.5)), 0.5))
        .mul(c.w);
    (r.assign(mix(r, vec3(c.z), texture(e.words).sample(s.zw).r.mul(l))),
      r.assign(mix(r, mix(vec3(0.03, 0.028, 0.026), vec3(0.2, 0.195, 0.19), smoothstep(0.4, 0.7, d.r)), n.mul(t).mul(0.75))),
      r.assign(mix(r, vec3(0.018), u.g.mul(t))),
      r.mulAssign(smoothstep(0.42, 0.04, u.r).mul(0.93).mul(t).oneMinus()));
    let f = o.w,
      p = smoothstep(0.18, 0.95, f.add(d.g.sub(0.5).mul(0.5))).mul(0.62),
      m = smoothstep(f.oneMinus().sub(0.05), f.oneMinus().add(0.07), d.r.mul(0.93).add(0.02))
        .mul(smoothstep(0.02, 0.12, f))
        .toVar();
    return (
      r.assign(mix(mix(r, vec3(0.149, 0.11, 0.069), p), lT.mul(mix(1, 1.9, smoothstep(0.45, 0.95, d.g))), m.mul(0.93))),
      nE(r.mul(a.a), max(p, m).oneMinus().mul(n.mul(t).oneMinus()).mul(u.g.mul(t).mul(0.6).oneMinus()))
    );
  })().toVar();
  n.colorNode = p.rgb;
  let m = normalize(positionWorld.sub(cameraPosition)).toVar(),
    h = clamp(dot(m.negate(), f), 0, 1),
    g = reflect(m, f).toVar(),
    _ = dirtPicture
      .sample(
        vec2(
          atan(g.z, g.x)
            .div(Math.PI * 2)
            .add(0.5),
          sign(g.y)
            .mul(sqrt(abs(g.y).add(1e-6)))
            .mul(0.5)
            .add(0.5),
        ),
      )
      .level(1.5).rgb,
    v = pow(h.oneMinus(), 2.2);
  return (
    (n.emissiveNode = _.mul(v.mul(0.8).add(0.13))
      .mul(c.y)
      .mul(p.a)
      .mul(min(a.a.mul(1.2), 1))
      .add(p.rgb.mul(mix(vec3(0.16, 0.17, 0.19), vec3(0.3, 0.32, 0.36).add(a.rgb.mul(p.a).mul(0.2)), c.x)))
      .add(
        p.rgb
          .mul(0.75)
          .add(0.02)
          .mul(vec3(1.25, 0.95, 0.7))
          .mul(v)
          .mul(smoothstep(6, 15, positionWorld.y)),
      )
      .add(o.rgb)),
    n
  );
}
// 9280
function sE() {
  let e = new MeshBasicNodeMaterial({ transparent: !0, depthWrite: !1, blending: AdditiveBlending });
  ((e.opacityNode = pow(clamp(float(1).sub(length(uv_().sub(0.5)).mul(2)), 0, 1), 2.4).mul(0.6)), (e.fog = !1));
  let t = new InstancedMesh(new PlaneGeometry(1, 1), e, 12);
  (t.instanceMatrix.setUsage(ex),
    t.setColorAt(0, new Color()),
    t.instanceColor.setUsage(ex),
    (t.frustumCulled = !1),
    (t.renderOrder = 22));
  let n = new Vector3(),
    r = new Vector3(),
    i = new Matrix4(),
    a = new Quaternion(),
    o = new Color(),
    s = 0;
  return {
    mesh: t,
    begin() {
      s = 0;
    },
    put(e, c, l) {
      if (c.open < 0.2) return;
      let { x: u, y: d, z: f } = driverHead(c.open, c.headTurn, c.headTip, c.foot);
      (n.set(u, d, f).applyMatrix4(e),
        r.setScalar(Math.max(n.distanceTo(shared.eye.value) * 0.034, 0.6)),
        t.setMatrixAt(s, i.compose(n, lens.camera?.quaternion ?? a, r)));
      let p = Math.max(l.r, l.g, l.b, 0.05),
        m = c.open ** 3 * 2.2;
      (t.setColorAt(s, o.setRGB((l.r / p) ** 1.6 * m, (l.g / p) ** 1.6 * m, (l.b / p) ** 1.6 * m)), s++);
    },
    flush() {
      ((t.count = s),
        (t.visible = s > 0),
        s && (t.instanceMatrix.needsUpdate = t.instanceColor.needsUpdate = !0));
    },
  };
}
// 9317
function cE(e, t, n) {
  if (t(e) <= n) return e;
  let r = [...e],
    i = () => `${r.join(``).replace(/[ _.-]+$/, ``)}…`;
  do r.pop();
  while (r.length > 1 && t(i()) > n);
  return i();
}
// 9325
var lE = 15;
// 9326
var uE = 13;
// 9327
var dE = 0.135;
// 9328
var fE = 0.62;
// 9329
var pE = 0.36;
// 9330
var mE = (e, t, n) => {
    let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
    return r * r * (3 - 2 * r);
  };
// 9334
var hE = (e, t) => Math.exp(-((e / t) ** 2));
// 9335
function gE() {
  let e = new Float32Array(585),
    t = new Float32Array(195),
    n = [];
  for (let r = 0; r < lE; r++)
    for (let i = 0; i < uE; i++) {
      let a = r * uE + i,
        o = ((i / 12) * 2 - 1) * pE,
        s = ((r / 14) * 2 - 1) * fE,
        c = 1 + Math.sin(o * 23 + s * 17) * 0.22 + Math.sin(s * 31 - o * 9) * 0.2,
        l = hE(Math.abs(o) - dE - 0.055, 0.06) * mE(-0.42, -0.1, s) * (1 - 0.45 * mE(0.1, 0.6, s)),
        u = hE(s + 0.25, 0.09) * hE(o, 0.19) * 0.75,
        d = Math.max(l, u) * 0.085 * c,
        f = Math.max(Math.abs(o) / pE, Math.abs(s) / fE);
      (e.set([o, d - mE(0.7, 1, f) * 0.03 + 0.012, s], a * 3),
        (t[a] =
          Math.min(1, Math.max(d * 15, 0.75 * (1 - mE(0.4, 0.8, Math.abs(o) / pE)))) *
          (1 - mE(0.62, 1, f))),
        r < 14 && i < 12 && n.push(a, a + uE, a + 1, a + 1, a + uE, a + uE + 1));
    }
  let r = new BufferGeometry();
  return (
    r.setAttribute(`position`, new BufferAttribute(e, 3)),
    r.setAttribute(`broken`, new BufferAttribute(t, 1)),
    r.setIndex(n),
    r.computeVertexNormals(),
    r
  );
}
// 9364
function _E() {
  let e = gE(),
    t = new InstancedBufferAttribute(new Float32Array(192), 4).setUsage(ex);
  e.setAttribute(`soil`, t);
  let n = attribute(`soil`, `vec4`),
    r = new InstancedMesh(e, g9(n.rgb, n.a.mul(attribute(`broken`, `float`))), 48);
  (r.instanceMatrix.setUsage(ex), (r.frustumCulled = !1), (r.receiveShadow = !0), (r.count = 0));
  let i = new Vector3(),
    a = new Vector3(0, 1, 0),
    o = new Quaternion(),
    s = new Quaternion(),
    c = new Vector3(),
    l = new Vector3(),
    u = new Matrix4(),
    d = 0;
  return {
    mesh: r,
    begin() {
      d = 0;
    },
    put(e, n, f) {
      let p = e.elements[12] ?? 0,
        m = e.elements[14] ?? 0,
        h = Sb(p, m);
      if (h <= 0.1) return;
      let g = vb(p, m),
        _ = mE(-0.02, 0.03, g - ((e.elements[13] ?? 0) - x_)) * h;
      if (_ <= 0) return;
      (i.set(vb(p - 0.4, m) - vb(p + 0.4, m), 0.8, vb(p, m - 0.4) - vb(p, m + 0.4)).normalize(),
        o.setFromUnitVectors(a, i).multiply(s.setFromAxisAngle(a, n + (f < -0.5 ? Math.PI : 0))));
      let { soil: v, dust: y, green: b } = groundKind(p, m);
      (l.set(1, _ * (1 + Math.min(0.6, Math.abs(f) * 0.018)) * (1 - b * 0.5), 1),
        r.setMatrixAt(d, u.compose(c.set(p, g, m), o, l)));
      let x = b * 0.45,
        S = (e) => v[e] * 1.05 * (1 - x) + y[e] * x;
      (t.setXYZW(d, S(0), S(1), S(2), _ * (1 - b * 0.18)), d++);
    },
    flush() {
      ((r.count = d), (r.visible = d > 0), d && (r.instanceMatrix.needsUpdate = t.needsUpdate = !0));
    },
  };
}
// 9406
var paintUniform = PAINT_COLORS.map((e) => new Color(e));
// 9407
var yE = uniform(new Vector4(0, 0, 0, 0));
// 9408
var bE = Fn(() => {
    let e = shared.eye,
      t = positionWorld.sub(e),
      n = normalize(yE.xyz.sub(e)),
      r = dot(t, n),
      i = length(t.sub(n.mul(r))),
      a = r.div(max(yE.w, 1)).mul(1.5),
      o = smoothstep(a, a.mul(0.82), i)
        .mul(smoothstep(yE.w.sub(3), yE.w.sub(3.5), r))
        .mul(smoothstep(2.75, 3.1, length(positionWorld.sub(yE.xyz)))),
      s = screenCoordinate.xy.add(floor(shared.seconds.mul(60)).mod(64).mul(5.588238));
    return fract(float(52.9829189).mul(fract(dot(s, vec2(0.06711056, 0.00583715))))).greaterThanEqual(o.mul(0.78));
  });
// 9421
var CAR_LEVELS = {
    film: { close: 90, cabin: 220, shadow: 1 / 0, wheel: 1 / 0, soil: 1 },
    whole: { close: 14, cabin: 45, shadow: 1 / 0, wheel: 1 / 0, soil: 1 },
    plain: { close: 14, cabin: 20, shadow: 30, wheel: 25, soil: 0.5 },
    bare: { close: 18, cabin: 12, shadow: 0, wheel: 0, soil: 0.25 },
  };
// 9427
var SE = new Vector3();
// 9428
function CE(e) {
  let { x: t, y: n, z: r, w: i } = yE.value;
  if (i <= 0) return !1;
  SE.set(t, n, r).sub(shared.eye.value).divideScalar(i);
  let a = e.dot(SE);
  return a < -3 || a > i - 1.5
    ? !1
    : e.lengthSq() - a * a < ((Math.max(0, a + 2.5) / Math.max(i, 1)) * 1.5 + 2.1) ** 2;
}
export function set_carDetail(value) {
  return (carDetail = value);
}
export function set_soilStart(value) {
  return (soilStart = value);
}
export function set_soilRate(value) {
  return (soilRate = value);
}

export { C7, CAR_LEVELS, CE, Eb, PAINT_BEND, SOIL_RATE, SOIL_START, Sw, T7, TS, _7, _E, a9, aC, ax, b7, bE, c8, cE, carDetail, createGlassMaterial, createLightSet, createPartMaterial, createPlainMaterial, createSkinMaterial, createWheelMaterial, d7, dirtOf, dirtPicture, dirtSpray, dustCloud, e9, eT, ex, f5, f7, fC, fS, fineShadow, flashes, flatPuff, g7, grimeTexture, groundKind, h7, isCheapPaint, isWarming, ix, loadCarModel, loadPlainParts, m7, n9, nS, nx, o8, o9, oC, ox, p5, packageTexture, paintBend, paintUniform, poseWheels, puff, puffShare, puffSize, r9, rE, readCarModel, rw, sE, skidMarks, softShadow, soilRate, soilStart, sparkGroup, stepDirt, streaks, tE, tS, tx, uS, v7, w7, wS, warmFrames, wx, x7, x8, xw, yE };
