export * from 'three-real';
import * as R from 'three-real';
// Replaces only the GL backend. Walks the scene like WebGLRenderer.projectObject and counts work.
export const stats = { last: null, uploads: 0 };
const frustum = new R.Frustum(), m = new R.Matrix4(), sphere = new R.Sphere();
export class WebGLRenderer {
  constructor(o) { this.domElement = o.canvas; this.info = {}; }
  setSize(w, h) { this.domElement.width = w; this.domElement.height = h; }
  setPixelRatio() {}
  render(scene, camera) {
    stats.scene = scene; stats.camera = camera; if (stats.skip) return;
    const t0 = performance.realNow();
    scene.updateMatrixWorld();
    if (!camera.parent) camera.updateMatrixWorld();
    m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(m);
    const s = { calls: 0, tris: 0, points: 0, lines: 0, objects: 0, visibleNodes: 0, uploadBytes: 0, by: {}, mats: new Set(), geos: new Set() };
    (function walk(o) {
      if (!o.visible) return;
      s.visibleNodes++;
      if ((o.isMesh || o.isPoints || o.isLine) && o.geometry) {
        s.objects++;
        const g = o.geometry;
        let show = true;
        if (o.frustumCulled) {
          if (!g.boundingSphere) g.computeBoundingSphere();
          sphere.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
          show = frustum.intersectsSphere(sphere);
        }
        if (show) {
          const n = Math.min(g.index ? g.index.count : g.attributes.position.count, g.drawRange.count);
          s.calls++;
          s.mats.add(o.material); s.geos.add(g);
          const kind = o.isPoints ? 'points' : o.isLine ? 'lines' : 'tris';
          if (o.isPoints) s.points += n; else if (o.isLine) s.lines += n; else s.tris += n / 3;
          const d = o.material.defines || {};
          const label = Object.keys(d)[0] || o.material.type;
          const e = (s.by[label] ??= { calls: 0, n: 0, kind });
          e.calls++; e.n += o.isMesh ? n / 3 : n;
          for (const a of Object.values(g.attributes)) {
            if (a.version !== (a.__seen ?? -1)) { s.uploadBytes += a.array.byteLength; a.__seen = a.version; }
          }
        }
      }
      for (const c of o.children) walk(c);
    })(scene);
    s.walkMs = performance.realNow() - t0;
    s.mats = s.mats.size; s.geos = s.geos.size;
    stats.last = s;
  }
  dispose() {}
}
