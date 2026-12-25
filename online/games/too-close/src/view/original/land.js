// The land: grid meshes that follow the camera, soil, roads, crops.
// Original picture code. The number above each piece is its line in the captured game.js.
import { a6, c6, d6, f6, groundColor, groundDetail, l6, o6, r6, s6, t6, trackTarget, u6 } from './tracks.js';
import { view } from '../model.js';
import { BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshLambertNodeMaterial, MeshStandardNodeMaterial, Vector2 } from 'three/webgpu';
import { Fn, abs, cameraPosition, clamp, cos, dFdx, dFdy, dot, float, floor, fract, length, max, min, mix, normalize, positionLocal, positionWorld, pow, reflect, sin, smoothstep, step, texture3D, transformNormalToView, uniform, varying, vec2, vec3, vec4 } from 'three/tsl';
import { noise } from './noise.js';
import { shared, withAir, withAirAndDust } from './storm.js';
import { fieldNear, fieldTint, fieldWay, landHeight, reflectedSky, ringDashes, ringUniforms, roadLine, x4 } from './ring.js';
import { GROUND_LAYER, d3, trailMud, trailTexture } from './trail.js';
import { ROAD_HALF, heightAt } from '../../sim/fields.js';

// 4798
var p6 = new Map();
// 4799
var m6 = 0;
// 4800
var h6 = !0;
// 4801
function addTrack(e, t, n, r, i = 0) {
  let a = (e) => ((e % t6) + t6) % t6,
    o = a(e),
    s = a(t),
    c = Math.hypot(n, r) + Math.max(o6, i) + 1,
    l = (e) => (e < c ? [0, t6] : e > t6 - c ? [0, -360] : [0]);
  for (let e of l(o)) for (let t of l(s)) m6 < s6 && (l6.setX(m6, i), c6.setXYZW(m6++, o + e, s + t, n, r));
}
// 4809
function stepTracks() {
  let e = Math.max(0, view.stormClock) + 1;
  (e < r6.value - 1 && (h6 = !0), (r6.value = e));
  for (let e of view.cars) {
    let { x: t, z: n } = e.position,
      r = p6.get(e.entity);
    if (!r) {
      p6.set(e.entity, { x: t, z: n });
      continue;
    }
    let i = t - r.x,
      a = n - r.z,
      o = Math.hypot(i, a);
    o < 0.25 || (e.mode === 0 && o < 12 && addTrack(r.x, r.z, i, a), (r.x = t), (r.z = n));
  }
}
// 4825
function drawTracks(e) {
  if (!h6 && m6 === 0) return;
  let t = e.getRenderTarget(),
    n = e.autoClear;
  if ((e.setRenderTarget(trackTarget), (e.autoClear = !1), h6)) {
    let t = e.getClearAlpha(),
      n = e.getClearColor(new Color());
    (e.setClearColor(0, 0), e.clearColor(), e.setClearColor(n, t), (h6 = !1));
  }
  (m6 > 0 && ((u6.instanceCount = m6), (c6.needsUpdate = l6.needsUpdate = !0), e.render(d6, f6), (m6 = 0)),
    (e.autoClear = n),
    e.setRenderTarget(t));
}
// 4838
var y6 = Fn(([e]) => fract(sin(dot(e, vec2(127.1, 311.7))).mul(43758.5453)));
// 4839
var b6 = (e, t) => t.slice(1).reduce((t, n, r) => e.greaterThan(r + 0.5).select(float(n), t), float(t[0] ?? 0));
// 4840
var x6 = Fn(([e, t]) => {
    let n = noise(),
      r = texture3D(n, vec3(e.x.div(58), 0.22, e.y.div(58))).r,
      i = texture3D(n, vec3(e.x.div(9), 0.81, e.y.div(9))).r,
      a = smoothstep(0.3, 0.62, r.mul(0.6).add(i.mul(0.4))),
      o = mix(vec3(0.074, 0.076, 0.032), vec3(0.2, 0.156, 0.075), a);
    return mix(vec3(0.042, 0.058, 0.021), o, smoothstep(3, 15, t.add(i.mul(5))));
  });
// 4848
var S6 = (e) => e.sub(0.5).mul(3.6).sub(0.35);
// 4849
var C6 = Fn(([e]) => {
    let t = dot(e, vec3(0.3, 0.5, 0.2)),
      n = max(t.sub(0.3), 0);
    return e.mul(
      min(t, 0.3)
        .add(n.div(n.div(0.34).add(1)))
        .div(max(t, 0.001)),
    );
  });
// 4858
var cloudShade = Fn(([e]) => {
    let t = noise(),
      n = shared.seconds.mul(0.0016),
      r = texture3D(t, vec3(e.x.div(760).add(n), 0.44, e.y.div(520).sub(n))).r;
    return mix(vec3(0.76, 0.8, 0.86), vec3(1.42, 1.26, 1.02), smoothstep(0.36, 0.64, r));
  });
// 4864
var T6 = (e, t) => Array.from({ length: e + 1 }, (n, r) => (r - e / 2) * t);
// 4865
function E6(e, t, n, r) {
  let i = T6(Math.round((e * 2) / t), t),
    a = 1.0001,
    o = (e) => (t * e * (e ** r - 1)) / (e - 1);
  for (; o(a) < n - e;) a += 5e-4;
  let s = e,
    c = t;
  for (let e = 0; e < r; e++) ((c *= a), (s = e === r - 1 ? n : s + c), i.push(s), i.unshift(-s));
  return i;
}
// 4875
function eb(e) {
  let t = new BufferGeometry(),
    n = [],
    r = [];
  for (let t of e) for (let r of e) n.push(r, 0, t);
  let i = e.length;
  for (let e = 0; e < i - 1; e++)
    for (let t = 0; t < i - 1; t++) {
      let n = e * i + t;
      r.push(n, n + i, n + 1, n + 1, n + i, n + i + 1);
    }
  return (t.setAttribute(`position`, new Float32BufferAttribute(n, 3)), t.setIndex(r), t);
}
// 4888
var tb = [
    { lines: E6(33, 0.42, 132, 48), reach: 132, inset: 0, drop: 0, stride: 6 },
    { lines: T6(180, 5), reach: 450, inset: 10, drop: 0.5, stride: 30 },
    { lines: T6(120, 50), reach: 3e3, inset: 100, drop: 3, stride: 30 },
  ];
// 4893
var nb = [
    { lines: E6(56, 2, 132, 17), reach: 132, inset: 0, drop: 0, stride: 6 },
    { lines: T6(60, 15), reach: 450, inset: 15, drop: 0.5, stride: 30 },
    { lines: T6(66, 90), reach: 2970, inset: 100, drop: 3, stride: 90 },
  ];
// 4898
function rb(e, t, n) {
  let r = n.y.greaterThan(0.5),
    i = r.select(e.y, e.x),
    a = n.w.greaterThan(30),
    o = a.select(0, n.w).mul(sin(i.mul((Math.PI * 2) / 220))),
    s = r.select(e.x, e.y).sub(o),
    c = t.x.lessThan(8.4).or(a),
    l = texture3D(noise(), vec3(e.x.div(34), 0.93, e.y.div(34)))
      .r.sub(0.5)
      .mul(b6(n.x, [0, 0, 0, 0.5, 2.4, 0.7]));
  return { across: c.select(t.x, s).add(l), along: i, isAlongZ: r, isTurned: c, straight: s };
}
// 4910
var ib = 6.6;
// 4911
var ab = (e, t) =>
    smoothstep(
      0.62,
      0.9,
      cos(e.div(ib).mul(Math.PI * 2))
        .mul(0.5)
        .add(0.5)
        .add(t.sub(0.5).mul(0.16)),
    );
// 4920
var ob = 9.1;
// 4921
var sb = (e, t) => {
    let n = abs(fract(e.div(ob)).sub(0.5)).mul(ob),
      r = t.sub(0.5).mul(1.1);
    return vec2(smoothstep(1.75, 0.35, n.add(r)), smoothstep(0.42, 0.2, abs(n.sub(1.95)).add(r.mul(0.25))));
  };
// 4926
var cb = 0.32;
// 4927
var lb = Fn(([e]) => {
    let t = fieldNear(e),
      n = fieldWay(e);
    return ab(rb(e, t, n).across, float(0.5))
      .mul(smoothstep(0.4, 2, t.x))
      .mul(step(abs(n.x.sub(4)), 0.5))
      .mul(cb)
      .mul(a6(e).mul(0.8).oneMinus())
      .mul(smoothstep(0.3, 0.05, trailTexture(e)));
  });
// 4937
function ub(e, t, n, r) {
  let i = new MeshLambertNodeMaterial(),
    a = vec2(positionLocal.x, positionLocal.z).add(n),
    o = a.sub(r).abs(),
    s = e.drop === 0 ? float(0) : smoothstep(t, t - e.inset, max(o.x, o.y)).mul(e.drop),
    c = noise();
  i.positionNode = vec3(positionLocal.x, landHeight(a).sub(s), positionLocal.z);
  let l = varying(a),
    u = varying(cloudShade(a)),
    d = varying(x4(a)),
    f = varying(texture3D(c, vec3(a.x.div(230), 0.3, a.y.div(230)), 0).r),
    p = positionWorld.sub(cameraPosition),
    m = length(p).toVar(),
    h = texture3D(c, vec3(l.x.div(7.3), 0.2, l.y.div(7.3))).toVar(),
    g = e.drop === 0,
    _ = g
      ? varying(texture3D(c, vec3(a.x.div(27), 0.62, a.y.div(27)), 0).r)
      : texture3D(c, vec3(l.x.div(27), 0.62, l.y.div(27))).r.toVar(),
    v = normalize(vec2(shared.sun.x, shared.sun.z)),
    y = roadLine(l),
    b = min(y.x, y.y).toVar(),
    x = fieldNear(l).toVar(),
    S = fieldTint(l).toVar(),
    C = fieldWay(l).toVar(),
    w = C.x,
    T = b6(w, [0, 0, 0, 0, 1, 0]),
    E = b6(w, [0, 0, 0, 0, 0, 1]),
    D = smoothstep(-0.3, 0.45, x.x.add(S6(h.r))).toVar(),
    O = D.greaterThan(0.5).select(
      b6(w, [GROUND_LAYER.Turf, GROUND_LAYER.Straw, GROUND_LAYER.Soil, GROUND_LAYER.Soil, GROUND_LAYER.Straw, GROUND_LAYER.Straw]),
      float(GROUND_LAYER.Turf),
    ),
    k = mix(vec3(1), groundColor(l.div(2.3), b.lessThan(ROAD_HALF).select(float(GROUND_LAYER.Asphalt), O)), smoothstep(160, 15, m).mul(0.75)),
    { across: A } = rb(l, x, C),
    j = length(vec2(dFdx(A), dFdy(A))),
    ee = b6(w, [3, 3, 0.94, 1.12, ib, 0.8]),
    te = cos(A.div(ee).mul(Math.PI * 2))
      .mul(0.5)
      .add(0.5),
    ne = smoothstep(0.42, 0.14, j.div(ee))
      .mul(D)
      .mul(b6(w, [0, 0.16, 0.62, 0.5, 0.35, 0.34])),
    M = b6(w, [9, 12, 7.5, 13, 13.2, 9.1]),
    re = smoothstep(-0.12, 0.12, sin(A.div(M).mul(Math.PI)))
      .sub(0.5)
      .mul(smoothstep(0.7, 0.3, j.div(M)))
      .mul(b6(w, [0, 0.12, 0.1, 0.14, 0.22, 0.2]))
      .mul(D),
    N = mix(S.xyz, vec3(0.37, 0.275, 0.11), T.mul(te).mul(0.5));
  ((N = mix(N, vec3(0.4, 0.31, 0.165), E.mul(sb(A, h.r).x).mul(0.4))),
    (N = N.mul(ne.mul(te.sub(0.62)).mul(1.5).add(1)).mul(re.add(1))));
  let ie = mix(
      vec3(0.042, 0.058, 0.021),
      mix(vec3(0.074, 0.076, 0.032), vec3(0.2, 0.156, 0.075), smoothstep(0.34, 0.6, _)),
      smoothstep(3, 15, x.z.add(h.r.mul(5))),
    ),
    ae = mix(ie, N, D)
      .mul(h.r.sub(0.5).mul(0.9).add(1))
      .mul(mix(float(1.06), float(0.76), smoothstep(0.62, 0.36, f.mul(0.7).add(_.mul(0.3))))),
    oe = mix(vec3(0.115, 0.078, 0.05), vec3(0.2, 0.15, 0.1), _),
    se = max(
      smoothstep(2.35, 1.75, x.y.add(h.r.sub(0.5).mul(0.9))).mul(0.7),
      smoothstep(-0.8, 1.6, x.w.add(h.r.sub(0.5).mul(4))).mul(0.75),
    );
  ae = mix(ae, oe, se);
  let ce = smoothstep(8.5, 11, b),
    le = x.z.add(_.sub(0.5).mul(2.6));
  ((ae = mix(ae, vec3(0.05, 0.034, 0.023), smoothstep(4.4, 2.3, le).mul(ce).mul(0.85))),
    (ae = mix(
      ae,
      mix(vec3(0.085, 0.068, 0.05), vec3(0.15, 0.122, 0.09), _),
      smoothstep(ROAD_HALF + 1.9, ROAD_HALF + 0.5, b.add(h.r.sub(0.5).mul(1.5))).mul(0.94),
    )));
  let ue = g ? varying(trailTexture(a)) : trailTexture(l),
    de = length(l.sub(vec2(shared.foot.x, shared.foot.y))),
    fe = smoothstep(38, 21, de.add(_.sub(0.5).mul(22))),
    pe = max(smoothstep(0.15, 0.6, ue.add(h.r.sub(0.5).mul(0.75)).mul(step(0.02, ue))), fe.mul(0.9)).toVar();
  ae = mix(ae, mix(vec3(0.05, 0.034, 0.0235), vec3(0.108, 0.076, 0.052), smoothstep(0.3, 0.7, h.g)), pe);
  let me = y.x.lessThan(y.y).select(y.x, y.y),
    he = smoothstep(ROAD_HALF + 3, ROAD_HALF + 2, max(y.x, y.y)).oneMinus(),
    ge = max(length(vec2(dFdx(me), dFdy(me))).mul(0.7), 0.012),
    _e = mix(vec3(0.026, 0.028, 0.031), vec3(0.046, 0.047, 0.05), _);
  ((_e = mix(
    _e,
    vec3(0.46, 0.27, 0.035),
    smoothstep(ge.add(0.055), 0.05, abs(me.sub(0.13)))
      .mul(he)
      .mul(0.7),
  )),
    (_e = mix(
      _e,
      vec3(0.4, 0.39, 0.36),
      smoothstep(ge.add(0.065), 0.06, abs(me.sub(ROAD_HALF - 0.62)))
        .mul(he)
        .mul(0.65),
    )),
    (_e = mix(_e, vec3(0.075, 0.052, 0.033), pe.mul(0.75))));
  let ve = smoothstep(0.06, -0.03, b.sub(ROAD_HALF).add(h.r.sub(0.5).mul(0.6)));
  i.colorNode = mix(ae, _e, ve)
    .mul(k)
    .mul(u)
    .mul(mix(float(0.3), float(1), smoothstep(15, 33, de)));
  let ye = normalize(p.xz),
    be = v.mul(
      smoothstep(0.35, -0.75, dot(ye, v))
        .mul(mix(float(0.16), float(0.42), smoothstep(0.08, 0.5, mix(float(0.5), S.w, D))))
        .mul(ve.oneMinus())
        .mul(pe.oneMinus()),
    );
  i.normalNode = transformNormalToView(normalize(vec3(d.x.add(be.x), 1, d.y.add(be.y))));
  let xe = de.sub(ringUniforms.radius),
    Se = smoothstep(1.1, 0.25, abs(xe)).mul(ringDashes(l)),
    Ce = smoothstep(-9, 0, xe)
      .mul(smoothstep(0.4, 0, xe))
      .mul(0.08)
      .add(smoothstep(2.6, 0, abs(xe)).mul(0.1));
  return ((i.emissiveNode = ringUniforms.color.mul(Se.mul(1.05).add(Ce)).mul(ringUniforms.strength)), withAirAndDust(i));
}
// 5055
function createLand(e) {
  let t = new Group(),
    n = e ? nb : tb,
    r = tb.map(() => uniform(new Vector2())),
    i = [],
    a = [],
    o = (e, t) => {
      let n = tb[e] ?? tb[0],
        i = new MeshStandardNodeMaterial({ roughness: 1, metalness: 0 }),
        a = vec2(positionLocal.x, positionLocal.z).add(r[e]),
        o = tb[e - 1]?.reach ?? 0,
        s = a.sub(r[e - 1] ?? r[0]).abs(),
        c = e === 0 ? float(0) : smoothstep(o, o - n.inset, max(s.x, s.y)).mul(n.drop),
        l = smoothstep(40, 25, max(abs(positionLocal.x), abs(positionLocal.z))),
        u = e === 0 ? trailMud(a).add(lb(a).mul(l)) : float(0);
      i.positionNode = vec3(positionLocal.x, landHeight(a).add(u).sub(c), positionLocal.z);
      let d = vec2(positionWorld.x, positionWorld.z),
        f = positionWorld.sub(cameraPosition),
        p = length(f).toVar(),
        m = f.div(p),
        h = x4(d),
        g = noise(),
        _ = texture3D(g, vec3(d.x.div(7.3), 0.2, d.y.div(7.3))).toVar(),
        v = (t ? texture3D(g, vec3(d.x.div(1.7), 0.6, d.y.div(1.7))) : vec4(0.5)).toVar(),
        y = texture3D(g, vec3(d.x.div(27), 0.62, d.y.div(27))).r.toVar(),
        b = texture3D(g, vec3(d.x.div(230), 0.3, d.y.div(230))).toVar(),
        x = normalize(vec2(shared.sun.x, shared.sun.z)),
        S = roadLine(d),
        C = min(S.x, S.y).toVar(),
        w = fieldNear(d).toVar(),
        T = fieldNear(d.add(x.mul(3))).toVar(),
        E = fieldTint(d).toVar(),
        D = fieldWay(d).toVar(),
        O = D.x,
        k = b6(O, [0, 1, 0, 0, 0, 0]),
        A = b6(O, [0, 0, 1, 0, 0, 0]),
        j = b6(O, [0, 0, 0, 1, 0, 0]),
        ee = b6(O, [0, 0, 0, 0, 1, 0]),
        te = b6(O, [0, 0, 0, 0, 0, 1]),
        ne = b6(O, [1, 0, 0, 0, 0, 0]),
        M = smoothstep(-0.3, 0.45, w.x.add(v.r.sub(0.5).mul(1.6)).add(S6(_.r))).toVar(),
        re = M.greaterThan(0.5).select(
          b6(O, [GROUND_LAYER.Turf, GROUND_LAYER.Straw, GROUND_LAYER.Soil, GROUND_LAYER.Soil, GROUND_LAYER.Straw, GROUND_LAYER.Straw]),
          float(GROUND_LAYER.Turf),
        ),
        N = groundColor(vec2(d.x.mul(0.8).add(d.y.mul(0.6)), d.y.mul(0.8).sub(d.x.mul(0.6))).div(11.3), re)
          .mul(0.6)
          .add(0.4),
        ie = t ? groundColor(d.div(2.3), re).mul(N) : N,
        ae = (t ? groundDetail(d.div(2.3), re) : vec4(0, 0, 0.5, 1)).toVar(),
        oe = smoothstep(240, 25, p).toVar(),
        se = mix(vec3(1), ie, oe.mul(0.6).add(0.4)),
        { across: ce, along: le, isAlongZ: ue, isTurned: de } = rb(d, w, D),
        fe = de.select(T.x.sub(w.x).div(3), ue.select(x.x, x.y)),
        pe = length(vec2(dFdx(ce), dFdy(ce))),
        me = b6(O, [3, 3, 0.94, 1.12, ib, 0.8]),
        he = ce
          .div(me)
          .add(_.a.sub(0.5).mul(j.mul(0.26)))
          .add(v.g.sub(0.5).mul(j.mul(0.22))),
        ge = smoothstep(0.42, 0.14, pe.div(me))
          .mul(mix(float(0.3), float(1), smoothstep(max(me.mul(60), 120), max(me.mul(14), 25), p)))
          .mul(smoothstep(42, 9, cameraPosition.y.sub(positionWorld.y)).mul(0.72).add(0.28))
          .mul(M)
          .mul(max(max(A, j), max(ee, te)))
          .toVar(),
        _e = he.mul(Math.PI * 2),
        ve = cos(_e).mul(0.5).add(0.5),
        ye = ab(ce, v.r),
        be = mix(ve, ye, ee),
        xe = b6(O, [0, 0, 0.55, 0.4, 0.42, 0.2]).mul(mix(float(1), smoothstep(0.3, 0.7, ve).mul(1.4), ee)),
        Se = sin(_e).mul(xe).mul(ge).mul(fe).mul(-1),
        Ce = b6(O, [9, 12, 7.5, 13, 13.2, 9.1]),
        we = ce.div(Ce.mul(2)),
        Te = smoothstep(-0.12, 0.12, sin(we.mul(Math.PI * 2)))
          .sub(0.5)
          .mul(2)
          .mul(smoothstep(0.7, 0.3, pe.div(Ce))),
        Ee = normalize(m.xz),
        et = ue.select(Ee.y, Ee.x),
        tt = Te.mul(
          et.mul(b6(O, [0, 0.03, 0.01, 0.035, 0.1, 0.08])).add(b6(O, [0, 0.01, 0.01, 0.02, 0.05, 0.045])),
        ).mul(M),
        nt = abs(abs(fract(ce.div(24)).sub(0.5).mul(24)).sub(1)),
        rt = smoothstep(pe.mul(0.6).add(0.36), 0.16, nt)
          .mul(clamp(float(0.4).div(pe.add(0.2)), 0, 1))
          .mul(max(k, A))
          .mul(M),
        it = smoothstep(0.62, 0.36, b.r.mul(0.7).add(y.mul(0.3))),
        at = E.xyz,
        ot = mix(vec3(0.052, 0.031, 0.02), vec3(0.1, 0.064, 0.042), y),
        st = mix(float(0.74), smoothstep(0.16, 0.5, ve.add(v.r.sub(0.5).mul(0.35))), ge);
      ((at = mix(at, mix(ot, at.mul(1.12), st), A)),
        (at = at.mul(
          mix(
            float(1),
            mix(float(0.5), float(1.22), ve.mul(0.72).add(v.r.mul(0.28))),
            j.mul(ge).mul(smoothstep(0.24, 0.5, _.g).mul(0.6).add(0.4)),
          ),
        )));
      let ct = smoothstep(50, 150, p),
        lt = texture3D(g, ue.select(vec3(d.x.div(19), 0.13, d.y.div(210)), vec3(d.x.div(210), 0.13, d.y.div(19)))).r;
      ((at = at.mul(mix(float(1), mix(float(0.74), float(1.2), smoothstep(0.32, 0.68, lt)), max(j, ct)))),
        (at = mix(at, vec3(0.37, 0.275, 0.11), ee.mul(mix(float(0.22), be, ge)).mul(0.85))),
        (at = at.mul(mix(float(1), mix(float(0.62), float(1.12), smoothstep(0.2, 0.6, ve)), te.mul(ge)))));
      let ut = sb(ce, _.r.mul(0.6).add(v.r.mul(0.4)))
          .mul(smoothstep(0.55, 0.2, pe.div(ob)))
          .mul(te)
          .toVar(),
        dt = smoothstep(0.5, 0.68, y.mul(0.55).add(_.g.mul(0.45)));
      ((at = mix(at, ot.mul(1.7), max(dt.mul(0.5), 0.2).mul(te))),
        (at = mix(at, vec3(0.4, 0.31, 0.165), ut.x.mul(mix(float(0.3), float(0.6), smoothstep(110, 30, p))))),
        (at = at.mul(ut.y.mul(mix(float(0.12), float(0.42), smoothstep(110, 30, p))).oneMinus())));
      let ft = smoothstep(
        0.6,
        0.72,
        texture3D(g, vec3(d.x.div(64), 0.47, d.y.div(64)))
          .a.mul(0.75)
          .add(_.a.mul(0.25)),
      ).mul(k);
      at = mix(at, at.mul(vec3(1.2, 1.12, 1.05)), ft);
      let pt = smoothstep(0.36, 0.68, y.mul(0.45).add(b.g.mul(0.42)).add(_.r.mul(0.13)));
      at = mix(at, mix(vec3(0.062, 0.071, 0.027), vec3(0.138, 0.118, 0.052), pt), ne.mul(0.8));
      let mt = smoothstep(
        0.012,
        0.004,
        abs(
          texture3D(g, vec3(d.x.div(120), 0.9, d.y.div(120)))
            .r.sub(0.5)
            .add(_.r.sub(0.5).mul(0.012)),
        ),
      )
        .mul(ne)
        .mul(M)
        .mul(smoothstep(900, 300, p));
      ((at = mix(at, vec3(0.15, 0.115, 0.07), mt.mul(0.7))),
        (at = at
          .mul(mix(vec3(1.08, 1.03, 1), vec3(0.72, 0.82, 0.78), it))
          .mul(tt.add(1))
          .mul(rt.mul(0.55).oneMinus())));
      let ht = _.r.sub(texture3D(g, vec3(d.x.add(x.x.mul(0.5)).div(7.3), 0.2, d.y.add(x.y.mul(0.5)).div(7.3))).r),
        gt = smoothstep(380, 50, p).mul(0.75).add(0.25);
      at = at.mul(
        ht
          .mul(gt)
          .mul(1.5)
          .mul(ne.mul(0.22).add(k.mul(0.7)).add(0.12))
          .add(1),
      );
      let _t = x6(d, w.z).mul(ht.mul(gt).mul(1.1).add(1)),
        vt = mix(_t, at, M).mul(se);
      vt = vt.mul(
        mix(
          vec3(1),
          vec3(0.5, 0.53, 0.44),
          smoothstep(3.4, 0.6, abs(w.x.add(1.2).add(_.r.sub(0.5).mul(3))))
            .mul(ct)
            .mul(0.8),
        ),
      );
      let yt = smoothstep(-0.4, 1.6, T.x)
          .mul(M.oneMinus())
          .mul(smoothstep(0.2, 0.9, fieldTint(d.add(x.mul(3))).w)),
        bt = smoothstep(0.4, -0.6, T.x)
          .mul(M)
          .mul(smoothstep(0.2, 0.9, E.w));
      vt = vt.mul(yt.mul(0.5).oneMinus()).mul(bt.mul(0.4).add(1));
      let xt = t ? groundColor(d.div(2.6), float(GROUND_LAYER.Gravel)) : vec3(1),
        St = w.y,
        Ct = smoothstep(2.35, 1.75, St.add(_.r.sub(0.5).mul(0.9))),
        wt = smoothstep(0.62, 0.3, abs(St.sub(0.88)).add(v.r.sub(0.5).mul(0.2))),
        Tt = mix(vec3(0.115, 0.078, 0.05), vec3(0.2, 0.15, 0.1), y).mul(xt);
      vt = mix(vt, mix(_t.mul(0.8), Tt, wt.mul(0.8).add(0.16)), Ct);
      let Et = smoothstep(-0.8, 1.6, w.w.add(_.r.sub(0.5).mul(4)).add(v.r.sub(0.5).mul(1.5))),
        en = smoothstep(0.32, 0.55, _.r.mul(0.5).add(y.mul(0.5)));
      vt = mix(vt, mix(_t.mul(0.75), Tt.mul(1.15), en.mul(0.75).add(0.25)), Et);
      let tn = smoothstep(8.5, 11, C),
        nn = w.z.add(y.sub(0.5).mul(2.6)).add(_.r.sub(0.5).mul(0.9)),
        rn = smoothstep(4.4, 2.3, nn).mul(tn),
        an = smoothstep(2.05, 1.85, nn).mul(tn);
      vt = mix(vt, vec3(0.05, 0.034, 0.023).mul(xt), rn.mul(0.85));
      let on = smoothstep(ROAD_HALF + 1.9, ROAD_HALF + 0.5, C.add(_.r.sub(0.5).mul(1.5)).add(v.g.sub(0.5).mul(1.1))),
        sn = mix(vec3(0.085, 0.068, 0.05), vec3(0.15, 0.122, 0.09), y).mul(xt);
      vt = mix(vt, sn, on.mul(0.94));
      let cn = trailTexture(d),
        ln = smoothstep(0.22, 0.62, cn.add(_.r.sub(0.5).mul(0.75)).add(v.r.sub(0.5).mul(0.3))).mul(step(0.02, cn)),
        un = d.sub(vec2(shared.foot.x, shared.foot.y)),
        dn = length(un),
        fn = smoothstep(38, 21, dn.add(y.sub(0.5).mul(22)).add(_.r.sub(0.5).mul(8))),
        pn = d3(d, max(ln, fn)).toVar(),
        mn = pn.x,
        hn = mix(vec3(1), t ? groundColor(d.div(3.4), float(GROUND_LAYER.Mud)) : vec3(1), 0.42),
        gn = (t ? groundDetail(d.div(3.4), float(GROUND_LAYER.Mud)) : vec4(0, 0, 0.5, 1)).toVar(),
        _n = mix(vec3(0.082, 0.056, 0.038), vec3(0.108, 0.076, 0.052), y),
        vn = mix(vec3(0.05, 0.034, 0.0235), _n, smoothstep(0.12, 0.8, mn.add(gn.z.sub(0.5).mul(0.16)))).mul(hn),
        yn = smoothstep(0.44, 0.7, _.g.mul(0.7).add(y.mul(0.3))).mul(fn.oneMinus().mul(0.55).add(0.2));
      ((vt = mix(vt, mix(vn, vt.mul(mix(vec3(0.4, 0.35, 0.28), vec3(0.62, 0.56, 0.46), mn)), yn), fn.mul(0.96))),
        (vt = mix(vt, vn, ln.mul(0.95))));
      let bn = smoothstep(0.02, 0.3, cn.add(_.g.sub(0.5).mul(0.3)).add(v.g.sub(0.5).mul(0.16)))
        .mul(step(0.01, cn))
        .mul(ln.oneMinus());
      vt = mix(vt, mix(vn.mul(1.25), vt.mul(vec3(0.6, 0.5, 0.4)), smoothstep(0.35, 0.62, v.r)), bn.mul(0.8));
      let xn = max(ln, fn.mul(0.85)).toVar();
      vt = vt.mul(mix(float(0.3), float(1), smoothstep(15, 33, dn.add(v.r.sub(0.5).mul(5)))));
      let Sn = a6(d);
      vt = mix(
        vt,
        mix(vec3(0.06, 0.041, 0.027), vec3(0.1, 0.07, 0.044), v.r).mul(hn),
        Sn.mul(mix(float(0.4), float(0.78), smoothstep(150, 30, p))),
      );
      let Cn = S.x.lessThan(S.y),
        wn = Cn.select(S.x, S.y),
        Tn = Cn.select(d.y, d.x),
        En = Cn.select(d.x, d.y),
        er = smoothstep(ROAD_HALF + 3, ROAD_HALF + 2, max(S.x, S.y)),
        tr = smoothstep(0.42, 0.7, texture3D(g, vec3(Tn.div(17), 0.71, wn.div(40))).r),
        nr = t ? smoothstep(0.45, 0.85, texture3D(g, vec3(Tn.div(15), 0.19, En.div(23))).r).mul(0.5) : float(0),
        rr = C.sub(ROAD_HALF)
          .add(tr.mul(0.55))
          .add(nr)
          .add(v.r.sub(0.5).mul(0.55))
          .add(_.r.sub(0.5).mul(0.4))
          .toVar(),
        ir = smoothstep(0.06, -0.03, rr).toVar();
      if (t) {
        let e = smoothstep(0.36, 0.05, rr).mul(smoothstep(40, 12, p)),
          t = smoothstep(0.6, 0.66, v.b)
            .mul(smoothstep(1.5, 0.2, rr))
            .mul(smoothstep(36, 14, p));
        ((vt = vt.mul(e.mul(0.62).oneMinus())), (vt = mix(vt, vec3(0.034, 0.034, 0.036), t.mul(0.85))));
      }
      let ar = vec2(En.div(3.9), Tn.div(3.9)),
        or = t ? groundColor(ar, float(GROUND_LAYER.Asphalt)) : vec3(1),
        sr = (t ? groundDetail(ar, float(GROUND_LAYER.Asphalt)) : vec4(0, 0, 0.5, 1)).toVar(),
        cr = max(smoothstep(0.62, 0.1, abs(wn.sub(1.55))), smoothstep(0.62, 0.1, abs(wn.sub(3.55)))).mul(er.oneMinus()),
        lr = floor(Tn.div(7.5)),
        ur = step(0.8, y6(vec2(lr, floor(En.div(110).add(0.25))))).mul(
          step(0.3, y6(vec2(lr, step(0, En.sub(floor(En.div(220).add(0.5)).mul(220)))))),
        ),
        dr = fract(Tn.div(7.5)),
        fr = smoothstep(0.016, 0.006, min(dr, dr.oneMinus())).mul(ur),
        pr = texture3D(g, vec3(d.x.div(13), 0.52, d.y.div(13))).a,
        mr = t
          ? smoothstep(0.013, 0.006, abs(pr.sub(0.5).add(v.r.sub(0.5).mul(0.02))))
              .mul(smoothstep(0.42, 0.56, y))
              .mul(smoothstep(90, 40, p))
          : float(0),
        hr = mix(vec3(0.026, 0.028, 0.031), vec3(0.046, 0.047, 0.05), y.mul(0.5).add(_.r.mul(0.5)))
          .mul(or)
          .mul(cr.mul(0.2).oneMinus())
          .mul(mix(float(1), float(0.56), ur))
          .mul(max(mr, fr).mul(0.75).oneMinus()),
        gr = t
          ? smoothstep(0.03, 0.012, abs(texture3D(g, vec3(d.x.div(2.9), 0.34, d.y.div(2.9))).a.sub(0.5)))
              .mul(smoothstep(-1.3, -0.25, rr))
              .mul(smoothstep(45, 15, p))
          : float(0),
        _r = smoothstep(-0.2, -0.04, rr),
        vr = smoothstep(0.2, 0.52, _.g.mul(0.45).add(v.r.mul(0.35)).add(sr.z.mul(0.25))),
        yr = er.oneMinus(),
        br = pe.mul(0).add(max(length(vec2(dFdx(wn), dFdy(wn))).mul(0.7), 0.012)),
        xr = smoothstep(br.add(0.055), 0.05, abs(wn.sub(0.13))).mul(yr),
        Sr = smoothstep(br.add(0.065), 0.06, abs(wn.sub(ROAD_HALF - 0.62))).mul(yr),
        Cr = mix(hr, vec3(0.46, 0.27, 0.035), xr.mul(vr).mul(0.88));
      ((Cr = mix(Cr, vec3(0.4, 0.39, 0.36), Sr.mul(vr).mul(0.85))),
        (Cr = mix(
          Cr,
          vec3(0.075, 0.052, 0.033).mul(xt),
          max(ln.mul(0.75), smoothstep(ROAD_HALF - 0.55, ROAD_HALF, C.add(_.r.sub(0.5).mul(0.9))).mul(0.55)),
        )),
        (Cr = mix(Cr.mul(gr.mul(0.72).oneMinus()), vec3(0.1, 0.094, 0.086).mul(xt), _r.mul(0.6))));
      let wr = mix(vt, Cr, ir).mul(cloudShade(d)),
        Tr = texture3D(g, vec3(En.div(4.2), 0.37, Tn.div(46)))
          .r.mul(0.84)
          .add(y.mul(0.08))
          .add(_.r.mul(0.08))
          .add(cr.mul(0.075))
          .sub(sr.z.sub(0.5).mul(0.05)),
        Er = smoothstep(0.655, 0.677, Tr),
        ti = mix(float(1), smoothstep(0.652, 0.745, Tr).mul(0.62).add(0.38), ir),
        ni = smoothstep(0.44, 0.655, Tr).mul(0.4).add(0.05),
        ri = ir.mul(max(Er, ni)).mul(ln.mul(0.7).oneMinus()),
        ii = smoothstep(0.55, 0.62, y.mul(0.6).add(b.r.mul(0.4)))
          .mul(j)
          .mul(M)
          .mul(smoothstep(0.34, 0.2, ve))
          .mul(ge)
          .mul(ir.oneMinus()),
        ai = Ct.mul(wt)
          .mul(smoothstep(0.5, 0.58, y.mul(0.7).add(v.r.mul(0.3))))
          .mul(ir.oneMinus())
          .mul(0.9),
        oi = mix(float(-0.2), float(0.4), smoothstep(0.52, 0.72, pn.w.mul(0.65).add(y.mul(0.35)))),
        si = xn
          .mul(ir.oneMinus())
          .mul(smoothstep(0.03, -0.02, mn.sub(oi)))
          .mul(0.9),
        ci = max(max(max(ir.mul(Er), ii), max(ai, si)), an.mul(ir.oneMinus())).toVar(),
        li = xn
          .mul(ir.oneMinus())
          .mul(smoothstep(0.17, 0, mn.sub(oi)))
          .mul(0.62),
        ui = max(max(ri, ci), li);
      i.colorNode = mix(wr.mul(ui.mul(0.42).oneMinus()), vec3(0.018, 0.017, 0.014), ci.mul(0.8).mul(ti));
      let di = mix(mix(ae.xy.mul(0.55), gn.xy.mul(0.2), xn), sr.xy.mul(0.7), ir)
          .mul(oe)
          .mul(ci.oneMinus()),
        fi = x.mul(Se.negate().mul(xn.oneMinus()).mul(ir.oneMinus()).mul(Et.max(Ct).oneMinus())),
        pi = smoothstep(0.35, -0.75, dot(Ee, x))
          .mul(mix(float(0.16), float(0.42), smoothstep(0.08, 0.5, mix(float(0.5), E.w, M))))
          .mul(ir.oneMinus()),
        mi = x.mul(pi.mul(xn.oneMinus())),
        hi = pn.yz
          .mul(xn)
          .mul(ir.oneMinus())
          .mul(ci.oneMinus())
          .mul(mix(float(0.09), float(0.31), smoothstep(90, 10, p)))
          .mul(-1);
      i.normalNode = transformNormalToView(
        normalize(vec3(h.x.add(di.x).add(fi.x).add(mi.x).add(hi.x), 1, h.y.sub(di.y).add(fi.y).add(mi.y).add(hi.y))),
      );
      let gi = max(max(si, an), ii).mul(ir.oneMinus());
      i.roughnessNode = mix(mix(float(0.97), float(0.3), ui), mix(float(0.48), float(0.74), gi), ci);
      let _i = t
          ? vec2(
              texture3D(g, vec3(d.x.div(2.1), shared.seconds.mul(0.21), d.y.div(2.1))).r.sub(0.5),
              texture3D(g, vec3(d.y.div(1.7), shared.seconds.mul(0.24), d.x.div(1.7))).r.sub(0.5),
            ).mul(smoothstep(80, 8, p).mul(0.03))
          : vec2(0),
        vi = normalize(
          vec3(h.x.mul(0.3).add(_i.x).add(di.x.mul(0.12)), 1, h.y.mul(0.3).add(_i.y).sub(di.y.mul(0.12))),
        ),
        yi = pow(clamp(float(1).add(dot(m, vi)), 0, 1), 4),
        bi = ci
          .mul(ti)
          .mul(yi.mul(0.9).add(0.09))
          .add(ui.sub(ci).max(0).mul(yi.mul(0.55).add(0.012))),
        xi = C6(reflectedSky(reflect(m, vi), float(0)).mul(bi)).mul(mix(vec3(1), vec3(0.5, 0.43, 0.36), gi)),
        Si = dn.sub(ringUniforms.radius),
        Ci = smoothstep(1.1, 0.25, abs(Si)).mul(ringDashes(d)),
        P = smoothstep(-9, 0, Si)
          .mul(smoothstep(0.4, 0, Si))
          .mul(0.08)
          .add(smoothstep(2.6, 0, abs(Si)).mul(0.1));
      return ((i.emissiveNode = xi.add(ringUniforms.color.mul(Ci.mul(1.05).add(P)).mul(ringUniforms.strength))), withAir(i), i);
    };
  n.forEach((s, c) => {
    let l = e ? ub(s, n[c - 1]?.reach ?? 0, r[c], r[c - 1] ?? r[0]) : o(c, c === 0);
    i.push(l);
    let u = new Mesh(eb(s.lines), l);
    ((u.receiveShadow = !0),
      (u.frustumCulled = !1),
      (u.renderOrder = c + (e ? 50 : 0)),
      t.add(u),
      a.push(u));
  });
  let s = i[0],
    c;
  return {
    object: t,
    setFine(t) {
      let [n] = a;
      n && s && !e && (!t && !c && i.push((c = o(0, !1))), (n.material = t ? s : (c ?? s)));
    },
    update(e) {
      a.forEach((t, i) => {
        let a = n[i]?.stride ?? 30,
          o = Math.round(e.position.x / a) * a,
          s = Math.round(e.position.z / a) * a;
        (r[i]?.value.set(o, s), t.position.set(o, 0, s));
      });
    },
    dispose() {
      for (let e of i) e.dispose();
      for (let e of a) e.geometry.dispose();
    },
  };
}
// 5433
var fb = 1.2;
// 5434
var pb = 64;
// 5435
var mb = new Float64Array(4096);
// 5436
var hb = new Int32Array(4096).fill(-1 << 30);
// 5437
var gb = new Int32Array(4096);
// 5438
function _b(e, t) {
  let n = (e & 63) + (t & 63) * pb;
  return (
    (hb[n] !== e || gb[n] !== t) && ((hb[n] = e), (gb[n] = t), (mb[n] = heightAt(e * fb, t * fb))),
    mb[n] ?? 0
  );
}

export { S6, _b, ab, addTrack, b6, cb, cloudShade, createLand, drawTracks, fb, rb, sb, stepTracks, x6 };
