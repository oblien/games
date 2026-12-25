// Sky dome and the storm in front of the scene.
// Original picture code. The number above each piece is its line in the captured game.js.
import { funnelCentre, funnelRadius, shared, skyColor, skyColorNoSun } from './storm.js';
import { Break, Fn, If, Loop, abs, atan, attribute, cameraFar, cameraNear, cameraProjectionMatrix, cameraViewMatrix, clamp, dot, exp, float, fwidth, length, max, min, mix, normalize, perspectiveDepthToViewZ, positionGeometry, screenSize, screenUV, select, smoothstep, sqrt, texture3D, uniform, varying, vec2, vec3, vec4, viewZToPerspectiveDepth, viewportDepthTexture } from 'three/tsl';
import { landHeight } from './ring.js';
import { BackSide, BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicNodeMaterial, SphereGeometry, Vector2 } from 'three/webgpu';
import { stormPicture } from './storm-picture.js';
import { noise } from './noise.js';
import { createScan, iP, scan } from './scan.js';
import { view } from '../model.js';
import { heightAt } from '../../sim/fields.js';
import { isWarming } from './cars.js';

// 16827
var skyShared = shared;
// 16828
var viewRay = () => {
    let e = vec2(screenUV.x, screenUV.y.oneMinus()).mul(2).sub(1),
      t = skyShared.unproject.mul(vec4(e.x, e.y, 0.5, 1));
    return normalize(t.xyz.div(t.w).sub(skyShared.eye));
  };
// 16833
var stormDepth = (e, t) =>
    Fn(([n, r]) => {
      let i = vec2(n.x, n.z),
        a = vec2(skyShared.foot.x, skyShared.foot.y).add(skyShared.lean.mul(0.25)).sub(vec2(skyShared.eye.x, skyShared.eye.z)),
        o = max(dot(a, i).div(max(dot(i, i), 0.02)), 2),
        s = float(1e5).toVar();
      If(n.y.lessThan(0.05).and(o.lessThan(260)).and(r.greaterThan(0.004)), () => {
        Loop({ start: 1, end: e + 1, type: `int`, condition: `<` }, ({ i: r }) => {
          let i = o.mul(float(r).div(e)),
            a = skyShared.eye.add(n.mul(i));
          If(a.y.lessThan(landHeight(vec2(a.x, a.z)).add(0.4)), () => {
            let r = i.sub(o.div(e)).toVar(),
              a = float(i).toVar();
            (Loop({ start: 0, end: t, type: `int`, condition: `<`, name: `k` }, () => {
              let e = r.add(a).mul(0.5).toVar(),
                t = skyShared.eye.add(n.mul(e)),
                i = t.y.lessThan(landHeight(vec2(t.x, t.z)).add(0.22));
              (a.assign(select(i, e, a)), r.assign(select(i, r, e)));
            }),
              s.assign(max(r, 1)),
              Break());
          });
        });
      });
      let c = min(o, s);
      return cameraViewMatrix.mul(vec4(skyShared.eye.add(n.mul(c)), 1));
    });
// 16860
var xB = { across: 48, down: 27 };
// 16861
var SB = () => {
    let e = skyShared.unproject.mul(vec4(positionGeometry.x, positionGeometry.y, 0.5, 1));
    return normalize(e.xyz.div(e.w).sub(skyShared.eye));
  };
// 16865
function CB() {
  let { across: e, down: t } = xB,
    [n, r, i] = [[], [], []];
  for (let a = 0; a < t; a++)
    for (let o = 0; o < e; o++) {
      let s = n.length / 3;
      for (let [i, s] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ])
        (n.push(((o + i) / e) * 2 - 1, ((a + s) / t) * 2 - 1, 0), r.push((o + 0.5) / e, 1 - (a + 0.5) / t));
      i.push(s, s + 1, s + 2, s, s + 2, s + 3);
    }
  let a = new BufferGeometry();
  return (a.setAttribute(`position`, new Float32BufferAttribute(n, 3)), a.setAttribute(`cell`, new Float32BufferAttribute(r, 2)), a.setIndex(i), a);
}
// 16883
var wB = 0.62;
// 16884
var TB = Fn(() => {
    let e = attribute(`cell`, `vec2`),
      t = (t, n) => stormPicture.picture.sample(e.add(vec2((t * wB) / xB.across, (n * wB) / xB.down))).level(0).a,
      n = max(max(max(t(-1, -1), t(1, -1)), max(t(-1, 1), t(1, 1))), t(0, 0)),
      r = vec4(0, 0, 2, 1).toVar();
    return (
      If(n.greaterThan(0.003), () => {
        let e = cameraProjectionMatrix.mul(stormDepth(6, 4)(SB(), float(1)));
        r.assign(vec4(positionGeometry.x, positionGeometry.y, e.z.div(e.w), 1));
      }),
      r
    );
  });
// 16897
var EB = 16;
// 16898
var eV = Fn(([e]) => {
    let t = viewRay().toVar(),
      n = min(cameraViewMatrix.mul(vec4(t, 0)).z, -0.05),
      r = perspectiveDepthToViewZ(viewportDepthTexture().r, cameraNear, cameraFar).div(n).toVar(),
      i = perspectiveDepthToViewZ(e, cameraNear, cameraFar).div(n),
      a = skyShared.eye.add(t.mul(min(r, 400))),
      o = smoothstep(0.35, 1.6, a.y.sub(landHeight(vec2(a.x, a.z)))).mul(smoothstep(400, 300, r));
    return mix(float(1), smoothstep(0, EB, r.sub(i)), o);
  });
// 16907
var tV = { across: uniform(new Vector2(1.7, 0.68)), along: uniform(new Vector2(-0.68, 1.7)), middle: uniform(0.32) };
// 16908
var nV = 0.7;
// 16909
function setPictureBlur(e, t) {
  let n = nV / Math.max(e, 0.05);
  (tV.across.value.set(t ? n : 1.7, t ? n : 0.68),
    tV.along.value.set(t ? -n : -0.68, t ? n : 1.7),
    (tV.middle.value = t ? 0 : 0.32));
}
// 16915
var iV = (e) => {
    if (e) return stormPicture.picture.sample(screenUV);
    let t = screenSize.reciprocal(),
      n = (e) => stormPicture.picture.sample(screenUV.add(t.mul(e))),
      { across: r, along: i, middle: a } = tV;
    return n(vec2(0))
      .mul(a)
      .add(n(r).add(n(i)).add(n(r.negate())).add(n(i.negate())).mul(float(1).sub(a).div(4)));
  };
// 16924
var aV = (e) =>
    Fn(([t]) => {
      let n = vec4(1, 0.5, 0, 0).toVar();
      return (
        If(t.greaterThan(0.004), () => {
          let t = noise(),
            r = viewRay().toVar(),
            i = vec2(r.x, r.z),
            a = max(dot(i, i), 4e-4),
            o = vec2(skyShared.foot.x, skyShared.foot.y).sub(vec2(skyShared.eye.x, skyShared.eye.z)),
            s = max(dot(o, i).div(a), 0).toVar(),
            c = float(0).toVar(),
            l = float(0).toVar();
          Loop({ start: 0, end: 3, type: `int`, condition: `<` }, () => {
            let e = clamp(skyShared.eye.y.add(r.y.mul(s)), 0, 138),
              t = funnelCentre(e).sub(vec2(skyShared.eye.x, skyShared.eye.z)),
              n = dot(t, i).div(a),
              o = t.sub(i.mul(n)),
              u = funnelRadius(e).add(exp(e.div(-7)).mul(10));
            c.assign(sqrt(max(float(1).sub(dot(o, o).div(u.mul(u))), 0)));
            let d = sqrt(max(u.mul(u).sub(dot(o, o)), 0).div(a)),
              f = max(select(n.sub(d).greaterThan(3), n.sub(d), n.add(d)), 1).toVar();
            (l.assign(abs(f.sub(s)).div(f)), s.assign(f));
          });
          let u = skyShared.eye.add(r.mul(s)),
            d = clamp(u.y, -24, 138),
            f = vec2(u.x, u.z).sub(funnelCentre(d)),
            p = atan(f.y, f.x).div(Math.PI * 2),
            m = skyShared.seconds,
            h = p.add(d.mul(0.013)).sub(m.mul(0.258)).toVar(),
            g = (e, n, r, i) => {
              let a = vec3(h.mul(e), d.div(n).sub(m.mul(r)), m.mul(0.05).add(e * 0.137)),
                o = texture3D(t, a, 0),
                s = texture3D(t, a.add(vec3(i, 0.045, 0)), 0);
              return vec2(o.r, o.r.sub(s.r));
            },
            _ = p.sub(m.mul(0.258)).toVar(),
            v = texture3D(t, vec3(_.mul(3), d.div(26).sub(m.mul(0.16)), float(0.62)), 0)
              .r.sub(0.5)
              .mul(3.4),
            y = (e, n, r, i) => {
              let a = vec3(
                  _.mul(e),
                  d
                    .add(v)
                    .div(n)
                    .add(_.mul(Math.round(62 / n)))
                    .sub(m.mul(r)),
                  m.mul(0.05).add(e * 0.137),
                ),
                o = texture3D(t, a, 0),
                s = texture3D(t, a.add(vec3(i, 0.06, 0)), 0);
              return vec2(o.r, o.r.sub(s.r));
            },
            b = vec2(skyShared.sun.x, skyShared.sun.z),
            x = f.x.mul(b.y).sub(f.y.mul(b.x)),
            S = select(x.greaterThan(0), float(0.03), float(-0.03)),
            C = g(e ? 9 : 5, e ? 9 : 15, 0.3, S);
          if (e) {
            let e = smoothstep(-0.1, 0.6, c)
                .mul(smoothstep(5, 16, s))
                .mul(smoothstep(420, 160, s))
                .mul(smoothstep(-1, 2.5, u.y.sub(skyShared.ground)))
                .mul(smoothstep(84.96, 38, d))
                .mul(smoothstep(0.3, 0.06, l)),
              t = clamp(float(1).add(C.x.sub(0.5).mul(0.7)).add(C.y.mul(1.6)), 0.4, 1.8);
            n.assign(vec4(mix(float(1), t, e), float(0.5), iP(u, C.x, c)));
            return;
          }
          let w = y(9, 5.2, 0.5, S),
            T = smoothstep(120, 45, s),
            E = y(16, 1.9, 1.1, S),
            D = smoothstep(62, 26, s).toVar(),
            O = g(9, 9, 0.35, S),
            k = smoothstep(0.4, 0.62, texture3D(t, vec3(h.mul(6), d.div(21).add(0.3), float(0.85)), 0).r)
              .mul(0.8)
              .add(0.2)
              .toVar(),
            A = mix(
              mix(C.x.mul(0.6).add(O.x.mul(0.4)), C.x.mul(0.4).add(O.x.mul(0.35)).add(w.x.mul(0.25)), T),
              C.x.mul(0.25).add(O.x.mul(0.35)).add(w.x.mul(0.25)).add(E.x.mul(0.15)),
              D,
            ).toVar(),
            j = C.y
              .mul(mix(float(0.9), float(1.7), D))
              .add(w.y.mul(mix(k.mul(0.8), k.mul(1.5), D)).mul(T))
              .add(O.y.mul(mix(float(1.5), float(2.1), D)))
              .add(E.y.mul(0.9).mul(D).mul(k)),
            ee = smoothstep(0.48, 0.34, A).mul(D).mul(0.16),
            te = float(1)
              .add(A.sub(0.5).mul(mix(float(0.6), float(0.7), D)))
              .add(j.mul(mix(float(1), float(0.5), D)))
              .mul(ee.oneMinus()),
            ne = smoothstep(0.3, 0.7, texture3D(t, vec3(h.mul(2), d.div(70), float(0.4)), 0).r)
              .mul(0.75)
              .add(0.25),
            M = smoothstep(mix(float(0.12), float(-0.1), D), 0.6, c)
              .mul(mix(ne, float(1), D.mul(0.45)))
              .mul(smoothstep(5, 16, s))
              .mul(smoothstep(420, 160, s))
              .mul(smoothstep(-1, mix(float(2.5), float(17), smoothstep(-0.12, -0.45, r.y)), u.y.sub(skyShared.ground)))
              .mul(smoothstep(84.96, 38, d))
              .mul(smoothstep(1.1, 0.35, length(fwidth(u))))
              .mul(smoothstep(0.3, 0.06, l))
              .mul(skyShared.crisp);
          n.assign(
            vec4(
              mix(float(1), clamp(te, 0.4, 1.8), M),
              mix(mix(float(0.5), A, M), A.sub(0.5).mul(1.8).add(0.5), D),
              iP(u, A, c),
            ),
          );
        }),
        n
      );
    });
// 17040
function createStormSky(e) {
  let t = new Group(),
    n = new MeshBasicNodeMaterial({ side: BackSide, depthWrite: !1, depthTest: e }),
    r = viewRay(),
    i = () => iV(e),
    a = i().toVar(),
    o = max(smoothstep(0, 0.14, r.y), smoothstep(0.04, 0, a.a));
  ((n.colorNode = e
    ? Fn(() => {
        let e = select(r.y.lessThan(0), float(0), o).toVar(),
          t = a.rgb.toVar();
        return (
          If(e.lessThan(1), () => {
            t.assign(mix(skyColor(r), t, e));
          }),
          t
        );
      })()
    : select(r.y.lessThan(0), skyColor(r), mix(skyColor(r), a.rgb, o))),
    (n.fog = !1));
  let s = new Mesh(new SphereGeometry(5e3, 24, 12), n);
  ((s.renderOrder = e ? 60 : -100), (s.frustumCulled = !1));
  let c = new MeshBasicNodeMaterial({ side: BackSide, transparent: !0, depthWrite: !1 }),
    l = i().toVar(),
    u = viewRay(),
    d = vec3(0.3, 0.59, 0.11),
    f = max(dot(l.rgb, d), 1e-4),
    p = f.sub((e ? varying(dot(skyColorNoSun(SB()), d)) : dot(skyColor(u), d)).mul(l.a.oneMinus())).div(f.mul(max(l.a, 0.04))),
    m = l.rgb.mul(clamp(p, 0.12, 1.4)),
    h = aV(e)(l.a).toVar();
  c.colorNode = mix(m, l.rgb, smoothstep(0, 0.14, u.y))
    .mul(mix(float(1), h.x, smoothstep(0.1, 0.6, l.a)))
    .add(
      mix(scan.color, vec3(1), h.w)
        .mul(h.z.max(0))
        .add(scan.mineColor.mul(h.z.negate().max(0)))
        .mul(smoothstep(0.2, 0.8, l.a)),
    );
  let g = l.a.mul(l.a.oneMinus()).mul(4),
    _ = e ? void 0 : clamp(viewZToPerspectiveDepth(stormDepth(8, 6)(u, l.a).z, cameraNear, cameraFar), 0, 1).toVar(),
    v = clamp(l.a.add(h.y.sub(0.5).mul(g).mul(0.5)), 0, 1);
  if (((c.opacityNode = _ ? v.mul(eV(_)) : v), e)) {
    let [e, t] = [c.colorNode, c.opacityNode],
      n = Fn(() => {
        let n = vec4(0).toVar();
        return (
          If(l.a.greaterThan(0.004), () => {
            n.assign(vec4(e, t));
          }),
          n
        );
      })().toVar();
    [c.colorNode, c.opacityNode] = [n.rgb, n.a];
  }
  (_ ? (c.depthNode = _) : Object.assign(c, { vertexNode: TB(), side: DoubleSide }), (c.fog = !1));
  let y = new Mesh(e ? CB() : new SphereGeometry(60, 16, 8), c);
  ((y.renderOrder = 20), (y.frustumCulled = !1));
  let b = e ? void 0 : createScan();
  (([s.name, y.name] = [`storm sky`, `storm front`]),
    b && (b.name = `storm scan`),
    ([n.name, c.name] = [`storm sky`, `storm front`]),
    t.add(s, y, ...(b ? [b] : [])));
  let x = 0,
    S = 0;
  return {
    object: t,
    update(e) {
      let { storm: t } = view;
      skyShared.seconds.value = view.clock % 4e3;
      let n = t.x - x,
        r = t.z - S,
        i = Math.abs(n) + Math.abs(r) > 12;
      (skyShared.moved.value.set(i ? 0 : n, i ? 0 : r),
        (skyShared.turned.value = i ? 0 : view.delta * 1.62),
        (x = t.x),
        (S = t.z),
        skyShared.foot.value.set(t.x, t.z, 1),
        skyShared.lean.value.set(t.leanX, t.leanZ));
      let a = view.mine?.position ?? e.position;
      ((skyShared.ground.value = heightAt(a.x, a.z)),
        s.position.copy(e.position),
        y.position.copy(e.position),
        b && (b.position.copy(e.position), (b.visible = isWarming() || scan.strength.value > 0.002)));
    },
  };
}
// 17126
var stormDustDue = 0;
// 17127
var STORM_DUST_RATE = 34;
export function set_stormDustDue(value) {
  return (stormDustDue = value);
}

export { STORM_DUST_RATE, createStormSky, setPictureBlur, skyShared, stormDepth, stormDustDue };
