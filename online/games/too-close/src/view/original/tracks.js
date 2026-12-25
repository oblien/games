// Ground texture arrays and the picture of all wheel tracks.
// Original picture code. The number above each piece is its line in the captured game.js.
import { isPhone, loadTextureArray } from './trail.js';
import { Discard, Fn, attribute, int, positionGeometry, select, smoothstep, texture, uniform, varying, vec3, vec4 } from 'three/tsl';
import { DoubleSide, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, Mesh, NoBlending, NodeMaterial, OrthographicCamera, PlaneGeometry, RGBAFormat, RenderTarget, RepeatWrapping, Scene as Scene_ } from 'three/webgpu';

// 4722
var _3 = isPhone ? loadTextureArray(`land-ground-small.webp`, 512, 6) : loadTextureArray(`land-ground.webp`, 1024, 6);
// 4723
var v3 = isPhone ? loadTextureArray(`land-ground-detail-small.webp`, 512, 6, !0) : loadTextureArray(`land-ground-detail.webp`, 1024, 6);
// 4724
var y3 = loadTextureArray(`land-build.webp`, 512, 7);
// 4725
var b3 = loadTextureArray(`land-build-detail.webp`, 512, 7, isPhone);
// 4726
var x3 = (e, t, n) => {
    let r = texture(e, t).depth(int(n)).rgb;
    return r.mul(r).mul(4);
  };
// 4730
var S3 = (e, t, n) => {
    let r = texture(e, t).depth(int(n)).rgb;
    return vec3(r.xy.sub(0.5).mul(2), r.z);
  };
// 4734
var groundColor = (e, t) => x3(_3, e, t);
// 4735
var groundDetail = (e, t) => S3(v3, e, t);
// 4736
var buildColor = (e, t) => x3(y3, e, t);
// 4737
var buildDetail = (e, t) => S3(b3, e, t);
// 4738
var e6 = 1536;
// 4739
var t6 = 360;
// 4740
var trackTarget = new RenderTarget(e6, e6, {
    type: HalfFloatType,
    format: RGBAFormat,
    magFilter: LinearFilter,
    minFilter: LinearFilter,
    depthBuffer: !1,
    generateMipmaps: !1,
  });
// 4748
trackTarget.texture.wrapS = trackTarget.texture.wrapT = RepeatWrapping;
// 4749
var r6 = uniform(0);
// 4750
var trackAt = Fn(([e]) => {
    let t = texture(trackTarget.texture, e.div(t6)).level(0).toVar(),
      n = r6.sub(t.w);
    return vec4(t.xy.mul(smoothstep(150, 95, n)), t.z.mul(smoothstep(100, 30, n)), 0);
  });
// 4755
var a6 = (e) => trackAt(e).z;
// 4756
var o6 = 1.3;
// 4757
var s6 = 40;
// 4758
var c6 = new InstancedBufferAttribute(new Float32Array(160), 4);
// 4759
var l6 = new InstancedBufferAttribute(new Float32Array(s6), 1);
// 4760
var {
    geometry: u6,
    scene: d6,
    camera: f6,
  } = (function () {
    let e = new PlaneGeometry(1, 1),
      t = new InstancedBufferGeometry();
    (t.setIndex(e.index),
      t.setAttribute(`position`, e.getAttribute(`position`)),
      t.setAttribute(`run`, c6),
      t.setAttribute(`laid`, l6));
    let n = new NodeMaterial();
    ((n.side = DoubleSide), (n.name = `tracks`));
    let r = attribute(`run`, `vec4`),
      i = r.zw.length().max(0.001),
      a = r.zw.div(i),
      o = positionGeometry.x.add(0.5).mul(i.add(0.5)).sub(0.25),
      s = attribute(`laid`, `float`),
      c = positionGeometry.y.mul(s.max(o6).mul(2)),
      l = r.x.add(a.x.mul(o)).sub(a.y.mul(c)),
      u = r.y.add(a.y.mul(o)).add(a.x.mul(c));
    n.vertexNode = vec4(l.div(t6).mul(2).sub(1), u.div(t6).mul(-2).add(1), 0, 1);
    let d = varying(c).abs(),
      f = varying(a),
      p = varying(s);
    ((n.fragmentNode = Fn(
      () => (
        Discard(d.greaterThan(p.max(1.1800000000000002))),
        vec4(f.xy, select(p.greaterThan(0), smoothstep(p, p.mul(0.7), d), smoothstep(0.36, 0.16, d.sub(0.85).abs())), r6)
      ),
    )()),
      (n.depthTest = n.depthWrite = !1),
      (n.blending = NoBlending));
    let m = new Mesh(t, n);
    m.frustumCulled = !1;
    let h = new Scene_();
    return (h.add(m), { geometry: t, scene: h, camera: new OrthographicCamera() });
  })();

export { a6, buildColor, buildDetail, c6, d6, f6, groundColor, groundDetail, l6, o6, r6, s6, t6, trackAt, trackTarget, u6 };
