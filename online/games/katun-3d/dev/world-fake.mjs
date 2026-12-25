// WORLD. A renderer without a browser: the same handles as engine/ink.js, nothing is drawn. For tests and for counting triangles.
import { Frustum, Matrix4, MeshBasicMaterial, Object3D, PerspectiveCamera, Scene, ShaderMaterial, Vector2, Vector3, Vector4 } from 'three';
import { GroundMask } from '../src/engine/mask.js';
import { MATERIALS } from '../src/engine/shaders.js';

export function fakeInk({ phone = false, aspect = phone ? 0.5 : 1.78 } = {}) {
  const value = (v) => ({ value: v }), v3 = () => value(new Vector3());
  const uniforms = {
    lightDir: v3(), sunDir: v3(), keyColor: v3(), skyColor: v3(), bounceColor: v3(), haze: v3(), fogFalloff: value(0), cloud: value(0), dusk: value(0), breeze: value(0),
    grassA: v3(), grassB: v3(), snow: value(0), grassA0: v3(), grassB0: v3(), snow0: value(0), turnX: value(999), foliageA: v3(), foliageB: v3(),
    stormX: value(999), wet: value(0), flash: value(0), wind: value(new Vector4(-99, 0, 0, 0)), rings: value(Array.from({ length: 4 }, () => new Vector4())),
    clover: value(Array.from({ length: 3 }, () => new Vector3())), cloverOn: value(0), waterY: value(-0.26), flood: value(0), muddy: value(0), ice: value(0), landMap: value(null), treadMap: value(null), peek: value(new Vector4()),
    road: value(Array.from({ length: 8 }, () => new Vector2())), fires: value(Array.from({ length: 6 }, () => new Vector4())), elapsed: value(0), planningRange: value(25),
  };
  const ink = {
    phone, uniforms, camera: new PerspectiveCamera(34, aspect, 0.3, 420), env: new Object3D(), props: new Scene(), cast: new Scene(), rigs: new Scene(), air: new Object3D(), ground: new GroundMask(), touched: 0,
    mat: Object.fromEntries(MATERIALS.map((k) => [k, Object.assign(new MeshBasicMaterial(), { name: k })])),
    material: (kind, more = {}) => Object.assign(new ShaderMaterial(), { name: kind, ...more }),
    touch: () => ink.touched++,
    shadeAround() {},
    size: { width: 960, height: 540, ratio: 1 },
  };
  return ink;
}
const triangles = (o) => ((o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : (o.geometry.instanceCount ?? 1) === Infinity ? 1 : (o.geometry.instanceCount ?? 1));
/** What the camera of this ink sees of its layers: draws and triangles */
export function count(ink, layers = ['env', 'props', 'cast', 'air'], all = false) {
  const { camera } = ink, f = new Frustum();
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  f.setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const out = { draws: 0, triangles: 0, by: {} };
  for (const layer of layers) {
    ink[layer].updateMatrixWorld(true);
    ink[layer].traverse((o) => {
      if (!o.isMesh || !o.visible) return;
      if (o.isInstancedMesh && !o.boundingSphere) o.computeBoundingSphere();
      if (!all && o.frustumCulled && !f.intersectsObject(o)) return;
      const t = triangles(o), key = layer + '.' + (o.material.name || 'air');
      out.draws++;
      out.triangles += t;
      out.by[key] = (out.by[key] ?? 0) + Math.round(t);
    });
  }
  out.triangles = Math.round(out.triangles);
  return out;
}
