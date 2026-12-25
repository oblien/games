// Triangles that change every frame, all in one draw call. World space, so walls hide them. No allocation after the start.
import * as THREE from 'three';

/** @param {THREE.Scene} scene @param {{max:number, additive?:boolean, order?:number, name:string}} options max: vertices */
export function createBatch(scene, { max, additive = false, order = 4, name }) {
  const geo = new THREE.BufferGeometry(), xyz = new Float32Array(max * 3), rgba = new Float32Array(max * 4);
  const pos = new THREE.BufferAttribute(xyz, 3).setUsage(THREE.DynamicDrawUsage), col = new THREE.BufferAttribute(rgba, 4).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', pos);
  geo.setAttribute('color', col);
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
  material.forceSinglePass = true;
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = name;
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = order;
  scene.add(mesh);
  let n = 0;
  const batch = {
    mesh,
    /** Is there room for so many more vertices? */
    room: (k) => n + k <= max,
    begin: () => void (n = 0),
    vert(x, y, z, c, a) {
      const i = n * 3, j = n * 4;
      xyz[i] = x;
      xyz[i + 1] = y;
      xyz[i + 2] = z;
      rgba[j] = c.r;
      rgba[j + 1] = c.g;
      rgba[j + 2] = c.b;
      rgba[j + 3] = a < 0 ? 0 : a > 1 ? 1 : a;
      n++;
    },
    /** A B at one end with alpha k, C D at the other end with alpha end. */
    quad(A, B, C, D, c, k, end = k) {
      if (n + 6 > max || (k <= 0 && end <= 0)) return;
      batch.vert(A.x, A.y, A.z, c, k);
      batch.vert(B.x, B.y, B.z, c, k);
      batch.vert(C.x, C.y, C.z, c, end);
      batch.vert(C.x, C.y, C.z, c, end);
      batch.vert(B.x, B.y, B.z, c, k);
      batch.vert(D.x, D.y, D.z, c, end);
    },
    finish() {
      mesh.visible = n > 0;
      if (!n) return;
      geo.setDrawRange(0, n);
      pos.clearUpdateRanges();
      pos.addUpdateRange(0, n * 3);
      pos.needsUpdate = true;
      col.clearUpdateRanges();
      col.addUpdateRange(0, n * 4);
      col.needsUpdate = true;
    },
    dispose() {
      scene.remove(mesh);
      geo.dispose();
      material.dispose();
    },
  };
  return batch;
}
