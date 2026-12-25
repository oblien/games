// Goods as instanced meshes: one draw call per kind, filled anew every frame by everybody who shows something.
import { DynamicDrawUsage, Euler, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { goodsGeometry } from './models/goods.js';

/** Most pieces of a kind that can be in the picture: on the ground, on backs, in piles, larders and fires */
const CAPS = { hay: 110, log: 130, stone: 56, wheel: 72, milk: 30, salt: 6, slipper: 6, snowball: 14, torch: 10, hat: 10, layer: 96, peak: 4, flame: 24, spark: 90 };
const Y = new Vector3(0, 1, 0);

export function createThings(ink) {
  const meshes = {}, m = new Matrix4(), q = new Quaternion(), e = new Euler(), p = new Vector3(), s = new Vector3();
  function meshOf(kind) {
    let mesh = meshes[kind];
    if (mesh) return mesh;
    mesh = meshes[kind] = new InstancedMesh(goodsGeometry(kind), ink.mat.stone, CAPS[kind]);
    mesh.name = kind;
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.count = 0;
    // Fire throws no shadow.
    (kind === 'flame' || kind === 'spark' ? ink.air : ink.cast).add(mesh);
    return mesh;
  }
  return {
    meshes,
    begin() {
      for (const k in meshes) meshes[k].count = 0;
    },
    /** Put one piece at a world matrix */
    matrix(kind, matrix) {
      const mesh = meshOf(kind);
      if (mesh.count < CAPS[kind]) mesh.setMatrixAt(mesh.count++, matrix);
    },
    /** Put one piece upright */
    put(kind, x, y, z, yaw = 0, size = 1, tall = size) {
      this.matrix(kind, m.compose(p.set(x, y, z), q.setFromAxisAngle(Y, yaw), s.set(size, tall, size)));
    },
    /** Put one piece turned in every direction. Angles in the order yaw, pitch, roll */
    turn(kind, x, y, z, yaw, pitch, roll, size = 1) {
      this.matrix(kind, m.compose(p.set(x, y, z), q.setFromEuler(e.set(pitch, yaw, roll, 'YXZ')), s.setScalar(size)));
    },
    /** Little stars going round a dizzy head */
    dizzy(x, y, z, clock, r = 0.42, n = 4) {
      for (let i = 0; i < n; i++) {
        const a = clock * 5 + (i / n) * 6.283;
        this.turn('spark', x + Math.sin(a) * r, y + 0.05 * Math.sin(clock * 9 + i * 2), z + Math.cos(a) * r, clock * 3 + i, 0, clock * 2 + i, 0.12);
      }
    },
    end() {
      for (const k in meshes) {
        const mesh = meshes[k];
        mesh.visible = mesh.count > 0;
        if (mesh.visible) mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
