// Radar-like scan line through the storm.
// Original picture code. The number above each piece is its line in the captured game.js.
import { funnelCentre, funnelRadius, shared } from './storm.js';
import { Fn, abs, cameraFar, cameraNear, cameraViewMatrix, clamp, dot, exp, float, length, max, min, normalize, screenUV, select, smoothstep, texture3D, uniform, vec2, vec3, vec4, viewZToPerspectiveDepth } from 'three/tsl';
import { AdditiveBlending, BackSide, Color, Mesh, MeshBasicNodeMaterial, SphereGeometry, Vector3 } from 'three/webgpu';
import { noise } from './noise.js';

// 15200
var EN = shared;
// 15201
var scan = {
    from: uniform(new Vector3()),
    across: uniform(new Vector3(1, 0, 0)),
    along: uniform(new Vector3(0, 0, 1)),
    normal: uniform(new Vector3(0, 1, 0)),
    spread: uniform(0.7),
    color: uniform(new Color(`#ffffff`)),
    strength: uniform(0),
    ring: uniform(0),
    mineRing: uniform(0),
    mineAt: uniform(new Vector3()),
    mineColor: uniform(new Color(`#ffffff`)),
    mineStrength: uniform(0),
  };
// 15215
var tP = scan;
// 15216
var nP = -0.02;
// 15217
var rP = 9;
// 15218
var iP = Fn(([e, t, n]) => {
    let r = funnelCentre(e.y),
      i = normalize(vec2(e.x, e.z).sub(r)),
      a = normalize(vec2(tP.from.x, tP.from.z).sub(r)),
      o = e.y
        .sub(tP.ring)
        .add(t.sub(0.5).mul(8))
        .add(i.x.mul(a.y).sub(i.y.mul(a.x)).mul(rP)),
      s = max(length(e.sub(EN.eye)).mul(0.03), 1.1),
      c = exp(o.div(s).mul(o.div(s)).negate()),
      l = smoothstep(0.36, 0.62, t).mul(1.15).add(0.1),
      u = exp(abs(o).mul(-0.2)).mul(0.34).mul(l.add(0.25)),
      d = smoothstep(0.2, -0.4, o)
        .mul(exp(min(o, 0).mul(0.3)))
        .mul(0.05)
        .mul(t.mul(1.6)),
      f = length(vec2(e.x, e.z).sub(r))
        .sub(funnelRadius(e.y))
        .sub(exp(max(e.y, 0).div(-6.8)).mul(10)),
      p = dot(i, a),
      m = smoothstep(-0.35, 0.45, p)
        .mul(smoothstep(3.5, -0.5, f))
        .mul(smoothstep(0.08, 0.5, n))
        .mul(tP.strength),
      h = e.y.sub(tP.mineRing).add(t.sub(0.5).mul(5.5)),
      g = s.mul(0.8),
      _ = exp(h.div(g).mul(h.div(g)).negate()),
      v = exp(abs(h).mul(-0.28)).mul(0.26).mul(l.add(0.3)),
      y = dot(i, normalize(vec2(tP.mineAt.x, tP.mineAt.z).sub(r))),
      b = smoothstep(-0.2, 0.5, y)
        .mul(smoothstep(3.5, -0.5, f))
        .mul(smoothstep(0.08, 0.5, n))
        .mul(tP.mineStrength),
      x = _.mul(0.55).mul(l).add(v).mul(b);
    return vec2(c.mul(0.62).mul(l).add(u).add(d).mul(m).sub(x), c.mul(l).mul(0.12));
  });
// 15254
function createScan() {
  let e = new MeshBasicNodeMaterial({ side: BackSide, transparent: !0, depthWrite: !1, blending: AdditiveBlending });
  e.fog = !1;
  let t = () => {
      let e = vec2(screenUV.x, screenUV.y.oneMinus()).mul(2).sub(1),
        t = EN.unproject.mul(vec4(e.x, e.y, 0.5, 1));
      return normalize(t.xyz.div(t.w).sub(EN.eye));
    },
    n = (e) => {
      let t = dot(e, tP.normal),
        n = select(abs(t).lessThan(5e-4), float(5e-4), t);
      return dot(tP.from.sub(EN.eye), tP.normal).div(n);
    };
  ((e.colorNode = Fn(() => {
    let e = noise(),
      r = t().toVar(),
      i = n(r).toVar(),
      a = EN.eye.add(r.mul(clamp(i, 0, 400))).toVar(),
      o = a.sub(tP.from),
      s = dot(o, tP.along).toVar(),
      c = dot(o, tP.across).div(max(s, 0.05).mul(tP.spread)).toVar(),
      l = EN.seconds,
      u = texture3D(e, vec3(a.x.div(19), a.y.div(13).add(l.mul(0.21)), a.z.div(19).sub(l.mul(0.33))), 0).r,
      d = texture3D(e, vec3(c.mul(1.7), l.mul(0.35), float(0.3)), 0)
        .r.mul(0.65)
        .add(texture3D(e, vec3(c.mul(5.3), l.mul(0.8), float(0.7)), 0).r.mul(0.35)),
      f = smoothstep(0.34, 0.72, u),
      p = smoothstep(0.46, 0.66, d).mul(f.mul(1.3).add(0.15)),
      m = float(1).sub(c.mul(c)).max(0).pow(0.8),
      h = clamp(float(0.16).div(max(abs(dot(r, tP.normal)), 0.05)), 0.42, 2.2),
      g = funnelCentre(a.y),
      _ = funnelRadius(a.y).add(exp(max(a.y, 0).div(-7)).mul(10)),
      v = vec2(a.x, a.z).sub(g),
      y = smoothstep(_.sub(1), _.add(3), length(v)).mul(select(dot(v, vec2(tP.along.x, tP.along.z)).lessThan(0), float(1), float(0))),
      b = m
        .mul(smoothstep(0.2, 1.4, s))
        .mul(y)
        .mul(select(i.greaterThan(0.4), float(1), float(0))),
      x = float(0.55)
        .add(exp(s.div(-6)).mul(1.1))
        .add(exp(s.div(-1.3)).mul(6)),
      S = f.mul(0.1).add(p.mul(0.085)).add(0.008).mul(h).mul(x).mul(b).mul(tP.strength);
    return vec4(tP.color.mul(S), 1);
  })()),
    (e.depthNode = Fn(() => {
      let e = t(),
        r = clamp(n(e), 0.5, 900),
        i = cameraViewMatrix.mul(vec4(EN.eye.add(e.mul(r)), 1));
      return clamp(viewZToPerspectiveDepth(i.z, cameraNear, cameraFar), 0, 1);
    })()));
  let r = new Mesh(new SphereGeometry(60, 16, 8), e);
  return ((r.renderOrder = 21), (r.frustumCulled = !1), r);
}

export { createScan, iP, nP, scan, tP };
