// Draws the storm into a small picture that the scene mixes in, reuses the last frames.
// Original picture code. The number above each piece is its line in the captured game.js.
import { HalfFloatType, LinearFilter, NodeMaterial, QuadMesh, RenderTarget, Vector3 } from 'three/webgpu';
import { texture } from 'three/tsl';
import { cv, inverseProjection, lv, marchStorm, ov, stormShared, sv } from './storm.js';

// 4411
var stormPicture = (function () {
    let e = () => new RenderTarget(960, 540, { type: HalfFloatType, depthBuffer: !1, magFilter: LinearFilter, minFilter: LinearFilter }),
      t = e(),
      n = e(),
      r = e(),
      i,
      a = texture(t.texture),
      o = !1,
      s = 0,
      c = new Vector3(),
      l = (e, t) => {
        let n = new NodeMaterial();
        return ((n.name = e), (n.fragmentNode = t()), (n.depthTest = !1), (n.depthWrite = !1), n);
      },
      u = !1,
      d = new Map(),
      f = new QuadMesh(void 0);
    return {
      picture: a,
      setSize(e, i) {
        let a = Math.max(8, Math.round(e)),
          s = Math.max(8, Math.round(i));
        (t.width !== a || t.height !== s) && (t.setSize(a, s), n.setSize(a, s), r.setSize(a, s), (o = !1));
      },
      setBare(e) {
        u = e;
      },
      draw(e, p) {
        let m = d.get(u);
        (m || d.set(u, (m = l(`atmosphere`, marchStorm(u)))),
          (f.material = m),
          p.updateMatrixWorld(),
          stormShared.eye.value.setFromMatrixPosition(p.matrixWorld),
          inverseProjection.copy(p.projectionMatrixInverse),
          stormShared.unproject.value.multiplyMatrices(p.matrixWorld, inverseProjection),
          (stormShared.frame.value = (stormShared.frame.value + 1) % 64));
        let h = e.getRenderTarget();
        (c.distanceToSquared(stormShared.eye.value) > 400 && (o = !1), c.copy(stormShared.eye.value));
        let g = Math.hypot(stormShared.foot.value.x - stormShared.eye.value.x, stormShared.foot.value.y - stormShared.eye.value.z);
        ((stormShared.keep.value = o ? 0.82 : 0),
          (stormShared.keepNear.value = o ? 0.62 + 0.2 * Math.min(1, Math.max(0, (g - 40) / 70)) : 0));
        let _ = stormShared.flash.value.z,
          v = Math.min(1, Math.abs(_ - s) / (Math.max(_, s) * 0.35 + 0.05));
        ((s = _),
          (stormShared.keep.value *= 1 - v * 0.9),
          (stormShared.keepNear.value *= 1 - v * 0.9),
          (ov.value = t.texture),
          e.setRenderTarget(n),
          f.render(e),
          ([t, n] = [n, t]),
          (a.value = t.texture),
          u &&
            ((i ??= l(`atmosphere soften`, lv)),
            (f.material = i),
            (sv.value = t.texture),
            cv.value.set(1 / t.width, 1 / t.height),
            e.setRenderTarget(r),
            f.render(e),
            (a.value = r.texture)),
          e.setRenderTarget(h),
          stormShared.before.value.multiplyMatrices(p.projectionMatrix, p.matrixWorldInverse),
          (o = !0));
      },
      dispose() {
        (t.dispose(), n.dispose(), r.dispose(), i?.dispose());
        for (let e of d.values()) e.dispose();
      },
    };
  })();

export { stormPicture };
