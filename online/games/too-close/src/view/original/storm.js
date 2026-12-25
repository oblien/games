// Values shared by all shaders (shared), sky colours, the tornado: centre line, radius, density, ray march.
// Original picture code. The number above each piece is its line in the captured game.js.
import { Break, Fn, If, Loop, abs, atan, cameraPosition, clamp, cos, dot, exp, float, fract, length, max, min, mix, normalize, output, positionWorld, pow, renderGroup, screenCoordinate, screenUV, select, sin, smoothstep, texture, texture3D, uniform, varying, vec2, vec3, vec4 } from 'three/tsl';
import { Color, Matrix4, Texture, Vector2, Vector3, Vector4 } from 'three/webgpu';
import { noise } from './noise.js';

// 3482
var shared = {
    eye: uniform(new Vector3()).setGroup(renderGroup),
    unproject: uniform(new Matrix4()).setGroup(renderGroup),
    seconds: uniform(0).setGroup(renderGroup),
    foot: uniform(new Vector3(0, 0, 1)).setGroup(renderGroup),
    lean: uniform(new Vector2()).setGroup(renderGroup),
    sun: uniform(new Vector3(-0.5, 0.125, -0.86).normalize()).setGroup(renderGroup),
    flash: uniform(new Vector4(0, 0, 0, 0)).setGroup(renderGroup),
    frame: uniform(0).setGroup(renderGroup),
    before: uniform(new Matrix4()).setGroup(renderGroup),
    moved: uniform(new Vector2()).setGroup(renderGroup),
    turned: uniform(0).setGroup(renderGroup),
    ground: uniform(0).setGroup(renderGroup),
    keep: uniform(0).setGroup(renderGroup),
    keepNear: uniform(0).setGroup(renderGroup),
    sunColor: uniform(new Color(1, 0.68, 0.3)).setGroup(renderGroup),
    veil: uniform(0.045).setGroup(renderGroup),
    crisp: uniform(1).setGroup(renderGroup),
  };
// 3501
var b0 = Math.PI * 2;
// 3502
var stormShared = shared;
// 3503
var S0 = (e) =>
    Fn(([t]) => {
      let n = t.y,
        r = normalize(vec2(t.x, t.z).add(1e-5)),
        i = normalize(vec2(stormShared.sun.x, stormShared.sun.z)),
        a = dot(r, i).mul(0.5).add(0.5),
        o = pow(a, float(5)),
        s = exp(max(n, 0).mul(-2.7)),
        c = vec3(0.044, 0.064, 0.092),
        l = mix(
          mix(
            mix(vec3(0.24, 0.31, 0.38), vec3(0.52, 0.4, 0.49), smoothstep(0.3, 0.76, a)),
            vec3(1.05, 0.5, 0.31),
            smoothstep(0.74, 0.97, a),
          ),
          vec3(2.05, 0.98, 0.36),
          o.mul(o).mul(0.4).add(o.mul(0.6)),
        ),
        u = mix(c, l, s.mul(mix(float(0.85), float(1), a))),
        d = pow(max(dot(t, stormShared.sun), 0), 1500).mul(16),
        f = pow(max(dot(t, stormShared.sun), 0), 22).mul(0.6);
      return u.add(vec3(1, 0.62, 0.26).mul(e ? d.add(f) : f));
    });
// 3526
var skyColor = S0(!0);
// 3527
var skyColorNoSun = S0(!1);
// 3528
var cloudBase = (e) =>
    Fn(([t]) => {
      let n = noise(),
        r = max(t.y, 0),
        i = normalize(vec2(t.x, t.z).add(1e-5)),
        a = normalize(vec2(stormShared.sun.x, stormShared.sun.z)),
        o = dot(i, a).mul(0.5).add(0.5),
        s = vec2(t.x, t.z).div(r.mul(0.62).add(0.44)).mul(1.25),
        c = stormShared.seconds,
        l = e ? vec4(0.5) : texture3D(n, vec3(s.x.mul(0.31), c.mul(0.0015).add(0.55), s.y.mul(0.31)), 0),
        u = s.add(vec2(l.r, l.a).sub(0.5).mul(0.16)).toVar(),
        d = (e) =>
          texture3D(n, vec3(e.x.mul(0.17), c.mul(0.0012).add(r.mul(0.35)), e.y.mul(0.17)), 0)
            .r.mul(0.62)
            .add(texture3D(n, vec3(e.x.mul(0.46), c.mul(0.002).add(0.4), e.y.mul(0.46)), 0).r.mul(0.38)),
        f = (e) =>
          texture3D(n, vec3(e.x.mul(1.25), c.mul(0.003).add(0.7), e.y.mul(1.25)), 0)
            .r.mul(0.5)
            .add(texture3D(n, vec3(e.x.mul(2.9), c.mul(0.004).add(0.2), e.y.mul(2.9)), 0).r.mul(0.32))
            .add(texture3D(n, vec3(e.x.mul(6.7), c.mul(0.005).add(0.9), e.y.mul(6.7)), 0).r.mul(0.18)),
        p = d(u).toVar(),
        m = (e ? texture3D(n, vec3(u.x.mul(1.9), c.mul(0.003).add(0.7), u.y.mul(1.9)), 0).r : f(u)).toVar(),
        h = p.add(m.sub(0.5).mul(0.34)).toVar(),
        g = smoothstep(0.86, 0.42, o).toVar(),
        _ = g.mul(0.2),
        v = smoothstep(float(0.4).sub(_), float(0.465).sub(_.mul(0.55)), h).mul(
          mix(smoothstep(0.01, 0.06, r), smoothstep(0.035, 0.16, r.add(m.sub(0.5).mul(0.12))), g),
        ),
        y = clamp(
          p
            .sub(d(u.add(a.mul(0.24))))
            .mul(5.5)
            .add(e ? m.sub(0.5) : m.sub(f(u.add(a.mul(0.055)))).mul(2.6))
            .add(0.34),
          0,
          1,
        ),
        b = skyColor(t),
        x = mix(vec3(0.034, 0.05, 0.07), vec3(0.19, 0.095, 0.1), smoothstep(0.45, 0.97, o)),
        S = mix(vec3(0.115, 0.135, 0.165), vec3(2.4, 1.05, 0.38), smoothstep(0.5, 0.96, o));
      return mix(b, mix(x, S, y.mul(y)), v.mul(mix(float(0.9), float(0.97), g)));
    });
// 3570
var funnelCentre = Fn(([e]) => {
    let t = clamp(e.div(118), 0, 1.4),
      n = vec2(sin(e.mul(0.034).add(stormShared.seconds.mul(0.55))), cos(e.mul(0.029).add(stormShared.seconds.mul(0.47)))).mul(
        t.mul(5.5),
      );
    return vec2(stormShared.foot.x, stormShared.foot.y)
      .add(stormShared.lean.mul(pow(t, 1.35)))
      .add(n);
  });
// 3579
var funnelRadius = Fn(([e]) => {
    let t = clamp(e.div(118), 0, 1.3);
    return float(8.6)
      .add(t.mul(11))
      .add(pow(t, 2.4).mul(54))
      .mul(mix(float(0.35), float(1), stormShared.foot.z));
  });
// 3586
var stormDensity = (e) =>
    Fn(([t]) => {
      let n = noise(),
        r = t.y,
        i = clamp(length(t.sub(stormShared.eye)).div(170), 0, 2),
        a = vec2(t.x, t.z).sub(funnelCentre(r)).toVar(),
        o = length(a).toVar(),
        s = atan(a.y, a.x).div(b0),
        c = stormShared.seconds,
        l = r.div(110),
        u = texture3D(n, vec3(s.mul(2).add(l.mul(2.9)).sub(c.mul(0.42)), l.sub(c.mul(0.05)), o.div(95)), i),
        d = texture3D(n, vec3(s.mul(5).add(l.mul(7.2)).sub(c.mul(1.35)), l.mul(2.1).sub(c.mul(0.16)), o.div(48)), i),
        f = funnelRadius(r),
        p = texture3D(n, vec3(s.mul(11).add(l.mul(15.7)).sub(c.mul(2.6)), l.mul(5).sub(c.mul(0.4)), o.div(24)), i),
        m = e
          ? p
          : texture3D(n, vec3(s.mul(17).add(l.mul(24)).sub(c.mul(4.4)), l.mul(13).sub(c.mul(1.1)), o.div(13)), i),
        h = u.r
          .sub(0.5)
          .mul(1.3)
          .add(d.r.sub(0.5).mul(0.75))
          .add(p.r.sub(0.5).mul(0.5))
          .add(m.r.sub(0.5).mul(0.42)),
        g = mix(float(4.2), float(38), pow(clamp(r.div(118), 0, 1), 1.7)),
        _ = exp(max(r, 0).div(-6.8)).mul(stormShared.foot.z).toVar(),
        v = f
          .sub(o)
          .add(_.mul(8.5))
          .add(h.mul(g.add(_.mul(13)))),
        y = clamp(r.sub(26).div(60), 0, 1).toVar(),
        b = (e ? u : texture3D(n, vec3(t.x.div(95), r.div(80).sub(c.mul(0.03)), t.z.div(95)), 0)).r,
        x = smoothstep(128, 52, r.add(b.sub(0.5).mul(70))).toVar(),
        S = smoothstep(46, 118, r).toVar(),
        C = smoothstep(
          mix(float(-0.4), float(-3), y).sub(S.mul(12)).sub(_.mul(1.5)),
          mix(float(2.6), float(8), y).add(S.mul(44)).add(_.mul(13)),
          v,
        ),
        w = mix(C, C.mul(C).mul(smoothstep(0.36, 0.6, mix(p.r.mul(0.4).add(m.r.mul(0.6)), float(1), C))), y).mul(
          smoothstep(-3, 0.5, r),
        ),
        T = smoothstep(mix(float(-5), float(-40), S), -0.5, v)
          .mul(smoothstep(0.46, 0.64, mix(p.r.mul(0.45).add(m.r.mul(0.55)), d.r.mul(0.6).add(p.r.mul(0.4)), S)))
          .mul(smoothstep(2, 14, r))
          .mul(stormShared.veil),
        E = texture3D(
          n,
          vec3(s.mul(4).sub(c.mul(0.8)).add(o.div(60)), r.div(38).sub(c.mul(0.22)), o.div(42).sub(c.mul(0.1))),
          i,
        ),
        D = e
          ? E
          : texture3D(
              n,
              vec3(
                s.mul(9).sub(c.mul(1.7)).add(o.div(21)),
                r.div(15).sub(c.mul(0.6)),
                o.div(16).sub(c.mul(0.25)),
              ),
              i,
            ),
        O = E.r.mul(0.58).add(D.r.mul(0.42)).toVar(),
        k = smoothstep(45, 130, length(vec2(stormShared.foot.x, stormShared.foot.y).sub(vec2(stormShared.eye.x, stormShared.eye.z)))),
        A = float(27)
          .add(k.mul(20))
          .add(O.sub(0.5).mul(mix(float(26), float(46), k)))
          .add(r.mul(0.3)),
        j = smoothstep(A, A.sub(17), o)
          .mul(mix(float(1.25), float(2.4), k))
          .mul(exp(r.div(mix(float(-4.6), float(-11), k)).mul(mix(float(1.8), float(0.7), O))))
          .mul(smoothstep(0.3, 0.56, O))
          .mul(smoothstep(46, 22, r))
          .mul(stormShared.foot.z),
        ee = u.r.mul(0.42).add(d.r.mul(0.34)).add(p.r.mul(0.14)).add(m.r.mul(0.1)),
        te = smoothstep(0.38, 0.62, mix(ee, b, smoothstep(40, 100, r).mul(0.7)));
      return vec4(w.add(T).mul(x), j, v, te);
    });
// 3663
var stormLight = (e) =>
    Fn(([t]) => {
      let n = noise(),
        r = stormShared.seconds,
        i = vec2(t.x, t.z)
          .sub(funnelCentre(float(118)))
          .toVar(),
        a = length(i).toVar(),
        o = float(520).div(a.add(190)).add(r.mul(0.028)),
        s = cos(o),
        c = sin(o),
        l = vec2(i.x.mul(s).sub(i.y.mul(c)), i.x.mul(c).add(i.y.mul(s))),
        u = vec3(l.x.div(560), t.y.div(330), l.y.div(560)),
        d = texture3D(n, u),
        f = texture3D(n, u.mul(2.3).add(vec3(0.31, r.mul(0.003), 0.17))),
        p = e ? f : texture3D(n, u.mul(5.6).add(vec3(0, r.mul(0.004), 0))),
        m = smoothstep(210, 60, a).mul(58),
        h = a.add(d.r.sub(0.5).mul(330)).add(f.r.sub(0.5).mul(150)),
        g = smoothstep(330, 560, h).mul(260),
        _ = float(156).sub(m).add(g).sub(d.r.sub(0.42).mul(135)).sub(f.r.sub(0.45).mul(74));
      return clamp(
        t.y
          .sub(_)
          .div(26)
          .add(p.r.sub(0.55).mul(1.15))
          .add(
            smoothstep(170, 70, a)
              .mul(smoothstep(56, 100, t.y))
              .mul(1.1),
          ),
        0,
        1,
      );
    });
// 3697
var rv = uniform(60);
// 3698
var iv = uniform(20);
// 3699
function setStormSteps([e, t]) {
  ((rv.value = e), (iv.value = t));
}
// 3702
var ov = texture(new Texture());
// 3703
var sv = texture(new Texture());
// 3704
var cv = uniform(new Vector2());
// 3705
var lv = Fn(() => {
    let e = (e, t) => sv.sample(screenUV.add(cv.mul(vec2(e, t))));
    return e(-0.5, -0.5).add(e(0.5, -0.5)).add(e(-0.5, 0.5)).add(e(0.5, 0.5)).mul(0.25);
  });
// 3709
var marchStorm = (e) =>
    Fn(() => {
      let [t, n, r] = [stormDensity(e), stormLight(e), cloudBase(e)],
        i = vec2(screenUV.x, screenUV.y.oneMinus()).mul(2).sub(1),
        a = stormShared.unproject.mul(vec4(i.x, i.y, 0.5, 1)),
        o = normalize(a.xyz.div(a.w).sub(stormShared.eye)).toVar(),
        s = stormShared.eye,
        c = fract(
          float(52.9829189).mul(fract(dot(screenCoordinate.xy.add(stormShared.frame.mul(5.588238)), vec2(0.06711056, 0.00583715)))),
        ).toVar(),
        l = vec3(0).toVar(),
        u = float(1).toVar(),
        d = float(1).toVar(),
        f = float(0).toVar(),
        p = float(0).toVar(),
        m = stormShared.sun,
        h = clamp(dot(o, m), 0, 1),
        g = smoothstep(0.35, -0.75, dot(o, m)).toVar(),
        _ = max(length(vec2(o.x, o.z)), 0.02),
        v = vec2(stormShared.foot.x, stormShared.foot.y).add(stormShared.lean.mul(0.4)).sub(vec2(s.x, s.z)),
        y = dot(v, vec2(o.x, o.z)).div(_.mul(_)),
        b = clamp(s.y.add(o.y.mul(max(y, 0))), 0, 178),
        x = funnelCentre(b).sub(vec2(s.x, s.z)),
        S = dot(x, vec2(o.x, o.z)).div(_.mul(_)),
        C = funnelRadius(b)
          .add(26)
          .add(smoothstep(74, 44, b).mul(34))
          .add(smoothstep(50, 118, b).mul(70)),
        w = min(C.div(_), 230),
        T = abs(o.x.mul(x.y).sub(o.z.mul(x.x))).div(_),
        E = max(S.sub(w), 0.5).toVar(),
        D = S.add(w).toVar();
      (If(o.y.lessThan(-1e-4), () => {
        D.assign(min(D, max(s.y.sub(stormShared.ground), 0.1).div(o.y.negate())));
      }),
        If(o.y.greaterThan(1e-4), () => {
          D.assign(min(D, float(168).sub(s.y).div(o.y)));
        }),
        If(T.lessThan(C).and(D.greaterThan(E)), () => {
          let n = D.sub(E).div(rv),
            r = n.toVar(),
            i = E.add(n.mul(c)).toVar();
          Loop({ start: 0, end: rv, type: `int`, condition: `<` }, () => {
            let a = s.add(o.mul(i)).toVar(),
              c = t(a).toVar(),
              _ = c.x.mul(1.1).add(c.y.mul(0.17)).toVar(),
              v = e ? max(float(1.2), i.mul(0.022)) : max(float(0.5), i.mul(0.011));
            (r.assign(select(c.z.greaterThan(-0.5), v, clamp(c.z.negate().mul(0.5), v, n))),
              If(_.greaterThan(0.0015), () => {
                let n = vec2(a.x, a.z).sub(funnelCentre(a.y)),
                  o = dot(normalize(n.add(1e-4)), normalize(vec2(m.x, m.z)))
                    .mul(0.5)
                    .add(0.5),
                  s = e ? void 0 : t(a.add(m.mul(11))),
                  v = s ? exp(s.x.mul(-3.4).sub(s.y.mul(0.9))) : smoothstep(0.4, 0.95, o),
                  y = e ? void 0 : t(a.add(vec3(m.x, 0.55, m.z).mul(1.9))),
                  b = y ? clamp(c.z.sub(y.z).mul(0.2).add(0.42), 0, 1) : c.w.mul(0.7).add(0.1),
                  x = clamp(a.y.div(118), 0, 1),
                  S = clamp(c.y.mul(0.8).add(exp(a.y.div(-7)).mul(0.95)), 0, 1),
                  C = mix(vec3(0.0135, 0.0195, 0.0235), vec3(0.034, 0.0215, 0.013), S),
                  w = exp(max(a.y.sub(stormShared.ground), 0).div(-7))
                    .mul(0.62)
                    .oneMinus(),
                  T = smoothstep(-3, 16, c.z),
                  E = C.mul(mix(float(1.5), float(0.34), T))
                    .mul(mix(float(0.42), float(1.45), c.w))
                    .mul(mix(float(0.22), float(2.1), b))
                    .mul(mix(float(1.25), float(0.7), x)),
                  D = stormShared.sunColor
                    .mul(v)
                    .mul(float(0.04).add(pow(h, 5).mul(0.42)).add(g.mul(0.036)))
                    .mul(mix(float(0.3), float(1.3), c.w))
                    .mul(mix(float(0.12), float(1.9), b))
                    .mul(mix(float(1), float(0.5), x))
                    .mul(mix(float(0.25), mix(float(2.1), float(0.95), g), pow(o, 3)))
                    .mul(w),
                  O = E.mul(mix(float(1), float(0.42), g))
                    .add(vec3(0.0075, 0.0098, 0.0115))
                    .add(D.mul(mix(mix(vec3(0.72, 0.9, 1.35), vec3(0.5, 0.66, 0.92), g), vec3(0.62, 0.42, 0.26), S)))
                    .toVar(),
                  k = vec2(a.x, a.z).sub(stormShared.flash.xy);
                O.addAssign(
                  vec3(0.62, 0.74, 1)
                    .mul(stormShared.flash.z)
                    .mul(exp(dot(k, k).div(-42e3)))
                    .mul(c.w.mul(0.34).add(0.03))
                    .mul(x),
                );
                let A = float(1).sub(exp(_.mul(r).negate()));
                l.addAssign(O.mul(A).mul(u));
                let j = A.mul(u);
                (f.addAssign(i.mul(j)), p.addAssign(j), u.mulAssign(float(1).sub(A)), d.mulAssign(float(1).sub(A)));
              }),
              i.addAssign(r),
              If(u.lessThan(0.015).or(i.greaterThan(D)), () => {
                Break();
              }));
          });
        }));
      let O = clamp(d.sub(0.16).div(0.84), 0, 1).toVar();
      (l.mulAssign(
        float(1)
          .sub(O)
          .div(max(float(1).sub(d), 0.001)),
      ),
        u.assign(O),
        d.assign(O),
        If(o.y.greaterThan(0.012).and(u.greaterThan(0.02)), () => {
          let t = float(40),
            i = max(t.sub(s.y).div(o.y), 0),
            a = float(268).sub(s.y).div(o.y),
            d = min(a.sub(i), 900).div(iv),
            f = i.add(d.mul(c)).toVar(),
            p = float(1).toVar(),
            h = vec3(0).toVar();
          Loop({ start: 0, end: iv, type: `int`, condition: `<` }, () => {
            let t = s.add(o.mul(f)).toVar(),
              r = n(t).toVar();
            (If(r.greaterThan(0.01), () => {
              let i = vec3(m.x, -0.25, m.z).mul(46),
                a = e ? r.oneMinus().mul(0.22) : clamp(r.sub(n(t.add(i))).add(0.06), 0, 1),
                s = clamp(t.y.sub(78).div(150), 0, 1),
                c = mix(vec3(0.075, 0.1, 0.11), vec3(0.006, 0.0105, 0.0135), smoothstep(0.05, 0.75, r)),
                l = normalize(vec2(o.x, o.z)),
                u = pow(
                  dot(l, normalize(vec2(m.x, m.z)))
                    .mul(0.5)
                    .add(0.5),
                  3,
                ),
                f = stormShared.sunColor
                  .mul(a)
                  .mul(mix(float(0.004), float(0.13), u))
                  .mul(float(1).sub(s.mul(0.6))),
                g = vec2(t.x, t.z).sub(stormShared.flash.xy),
                _ = stormShared.flash.z.mul(exp(dot(g, g).div(-42e3))).mul(r),
                v = exp(t.y.sub(48).div(-34)),
                y = mix(vec3(0.014, 0.03, 0.038), vec3(0.72, 0.29, 0.17), u.mul(u))
                  .mul(v)
                  .mul(float(1).sub(smoothstep(0.2, 0.95, r).mul(0.75))),
                b = smoothstep(520, 110, length(vec2(t.x, t.z).sub(stormShared.foot.xy).sub(stormShared.lean))),
                x = mix(
                  c.add(f).add(y),
                  vec3(0.017, 0.024, 0.029).mul(r.oneMinus().mul(1.6).add(0.45)).add(f.mul(0.3)),
                  b.mul(0.88),
                ).add(vec3(0.62, 0.74, 1).mul(_)),
                S = float(1).sub(exp(r.mul(d).mul(-0.05)));
              (h.addAssign(x.mul(S).mul(p)), p.mulAssign(float(1).sub(S)));
            }),
              If(p.lessThan(0.02), () => {
                Break();
              }),
              f.addAssign(d));
          });
          let g = exp(i.div(-2600)).mul(smoothstep(0.012, 0.085, o.y)),
            _ = r(o),
            v = mix(_, h.add(_.mul(p)), g);
          (l.addAssign(v.mul(u)), u.assign(0));
        }),
        If(u.greaterThan(0.01), () => {
          l.addAssign(r(o).mul(u));
        }));
      let k = vec4(l, float(1).sub(d)),
        A = select(l.r.add(l.g).add(l.b).greaterThanEqual(0), k, vec4(0)).toVar(),
        j = smoothstep(0.05, 0.4, A.w),
        ee = select(p.greaterThan(0.02), f.div(max(p, 0.02)), max(S, 5)),
        te = mix(float(2500), ee, j),
        ne = s.add(o.mul(te)).toVar(),
        M = funnelCentre(clamp(ne.y, 0, 118)),
        re = vec2(ne.x, ne.z).sub(M),
        N = cos(stormShared.turned),
        ie = sin(stormShared.turned),
        ae = vec2(re.x.mul(N).add(re.y.mul(ie)), re.y.mul(N).sub(re.x.mul(ie))),
        oe = M.add(ae).sub(stormShared.moved),
        se = mix(ne, vec3(oe.x, ne.y, oe.y), j),
        ce = stormShared.before.mul(vec4(se, 1)),
        le = vec2(ce.x.div(ce.w), ce.y.div(ce.w).negate()).mul(0.5).add(0.5).toVar(),
        ue = le.x
          .greaterThan(0.001)
          .and(le.x.lessThan(0.999))
          .and(le.y.greaterThan(0.001))
          .and(le.y.lessThan(0.999))
          .and(ce.w.greaterThan(0)),
        de = ov.sample(le).toVar(),
        fe = de.r.greaterThanEqual(0).and(de.r.lessThan(1e3)),
        pe = length(le.sub(screenUV).mul(vec2(960, 540))),
        me = smoothstep(0.12, 0.45, abs(de.w.sub(A.w))).mul(smoothstep(3, 12, pe));
      return mix(A, select(fe, de, A), select(ue, mix(stormShared.keep, stormShared.keepNear, j).mul(me.oneMinus()), float(0)));
    });
// 3898
var inverseProjection = new Matrix4();
// 3899
var fv = (e, t) => {
    let n = length(vec2(e.x, e.z).sub(vec2(shared.foot.x, shared.foot.y)));
    return smoothstep(58, 18, n)
      .mul(clamp(float(1).sub(e.y.div(26)), 0, 1))
      .mul(0.32)
      .mul(smoothstep(8, 70, t));
  };
// 3906
var pv = vec3(0.16, 0.105, 0.058);
// 3907
var fogFar = uniform(1080).setGroup(renderGroup);
// 3908
var fogPower = uniform(1.9).setGroup(renderGroup);
// 3909
var gv = (e) => clamp(float(1).sub(exp(pow(e.div(fogFar), fogPower).negate())), 0, 0.94);
// 3910
var airColor = Fn(([e, t]) => {
    let n = t.sub(cameraPosition),
      r = length(n),
      i = skyColor(normalize(vec3(n.x, max(n.y, r.mul(0.02)), n.z))).mul(mix(float(0.86), float(1), smoothstep(500, 1500, r))),
      a = mix(e, i, gv(r));
    return mix(a, pv, fv(t, r));
  });
// 3917
function withAir(e, t) {
  let n = airColor(output.rgb, positionWorld),
    r = t
      ? mix(
          n,
          vec3(0.105, 0.1, 0.098),
          smoothstep(22, 105, length(positionWorld.sub(cameraPosition)))
            .mul(t)
            .mul(0.62),
        )
      : n,
    i = r.r.add(r.g).add(r.b);
  return (
    (e.outputNode = vec4(select(i.greaterThanEqual(0).and(i.lessThan(300)), r, vec3(0.03)), output.a)),
    (e.fog = !1),
    yv.set(e, { much: t }),
    e
  );
}
// 3936
var yv = new WeakMap();
// 3937
var bv = (e) => yv.get(e);
// 3938
function xv(e, t) {
  let n = t.sub(cameraPosition),
    r = length(n),
    i = normalize(vec3(n.x, max(n.y, r.mul(0.02)), n.z)),
    a = varying(vec4(skyColor(i).mul(mix(float(0.86), float(1), smoothstep(500, 1500, r))), gv(r))),
    o = varying(fv(t, r));
  return mix(mix(e, a.rgb, a.a), pv, o);
}
// 3946
function withAirAndDust(e, t) {
  let n = xv(clamp(output.rgb, 0, 100), positionWorld),
    r =
      t &&
      varying(
        smoothstep(22, 105, length(positionWorld.sub(cameraPosition)))
          .mul(t)
          .mul(0.62),
      );
  return ((e.outputNode = vec4(r ? mix(n, vec3(0.105, 0.1, 0.098), r) : n, output.a)), (e.fog = !1), e);
}
// 3957
var createLook = () => ({
    yaw: 0,
    pitch: 0,
    wantedYaw: 0,
    wantedPitch: 0,
    yawPace: 0,
    pitchPace: 0,
    rested: 1 / 0,
    nudged: 0,
    stilled: 1 / 0,
    isHeld: !1,
  });
// 3969
var wv = 3;
// 3970
var Tv = 0.25;

export { Tv, airColor, bv, createLook, cv, fogFar, fogPower, funnelCentre, funnelRadius, fv, inverseProjection, lv, marchStorm, ov, pv, setStormSteps, shared, skyColor, skyColorNoSun, stormShared, sv, withAir, withAirAndDust, wv, xv };
