// What Mr. Crumb sees: a yellow fan on the floor, cut off by walls and standing shelves, so everybody knows where to hide.
import * as THREE from 'three';
import { BOSS } from '../../data/shift.js';
import { solidsNow } from '../../sim/layout.js';

const RAYS = 30, CONES = 2;

/** Distance along a ray to the first box higher than somebody's knee. boxes: numbers x0 z0 x1 z1 */
export function rayBoxes(x, z, dx, dz, far, boxes, n) {
  let best = far;
  const ix = Math.abs(dx) < 1e-6 ? 1e6 : 1 / dx, iz = Math.abs(dz) < 1e-6 ? 1e6 : 1 / dz;
  for (let i = 0; i < n; i += 4) {
    const a = (boxes[i] - x) * ix, b = (boxes[i + 2] - x) * ix, c = (boxes[i + 1] - z) * iz, d = (boxes[i + 3] - z) * iz;
    const near = Math.max(Math.min(a, b), Math.min(c, d)), end = Math.min(Math.max(a, b), Math.max(c, d));
    if (end >= Math.max(near, 0) && near > 0.02 && near < best) best = near;
  }
  return best;
}

export function createCone(scene) {
  const geometry = new THREE.BufferGeometry(), points = new Float32Array(CONES * (RAYS + 2) * 3), info = new Float32Array(CONES * (RAYS + 2) * 2), index = [];
  for (let k = 0; k < CONES; k++) for (let i = 0; i < RAYS; i++) index.push(k * (RAYS + 2), k * (RAYS + 2) + i + 1, k * (RAYS + 2) + i + 2);
  geometry.setAttribute('position', new THREE.BufferAttribute(points, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('aInfo', new THREE.BufferAttribute(info, 2).setUsage(THREE.DynamicDrawUsage)); // metres from the eye, anger
  geometry.setIndex(index);
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { uTime: { value: 0 }, uFar: { value: BOSS.sight } },
    vertexShader: 'attribute vec2 aInfo; varying vec2 v; void main(){ v = aInfo; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); gl_Position.z -= 0.0003 * gl_Position.w; }',
    fragmentShader: `uniform float uTime, uFar; varying vec2 v;
      void main(){
        float u = v.x / uFar, wave = smoothstep(0.78, 1.0, 1.0 - abs(fract(v.x * 0.55 - uTime * 0.9) - 0.5) * 2.0);
        vec3 c = mix(vec3(1.0, 0.76, 0.06), vec3(1.0, 0.09, 0.06), v.y);
        float a = mix(0.42, 0.1, u) + wave * 0.16 * (1.0 - u) + smoothstep(0.965, 0.985, u) * 0.4;
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false, mesh.renderOrder = 2, mesh.visible = false, mesh.name = 'view cone', mesh.userData.noMerge = true;
  scene.add(mesh);
  const boxes = new Float32Array(4 * 200);
  let n = 0, age = 9, used = 0;
  return {
    begin(dt) {
      used = 0, (age += dt);
      material.uniforms.uTime.value = (material.uniforms.uTime.value + dt) % 1000;
    },
    /** @param {{x:number,z:number,yaw:number}} who @param {number} angry 0 yellow to 1 red */
    put(model, who, angry, size = 1) {
      if (used >= CONES) return;
      if (age > 0.2) {
        // walls do not move often
        age = 0, n = 0;
        for (const s of solidsNow(model.layout, model)) if (s.h > 1 && n < boxes.length) (boxes[n++] = s.x0), (boxes[n++] = s.z0), (boxes[n++] = s.x1), (boxes[n++] = s.z1);
      }
      const o = used++ * (RAYS + 2), half = (BOSS.cone * Math.PI) / 360, x = who.x + Math.sin(who.yaw) * 0.3, z = who.z + Math.cos(who.yaw) * 0.3;
      points[o * 3] = x, points[o * 3 + 1] = 0.022, points[o * 3 + 2] = z, info[o * 2] = 0, info[o * 2 + 1] = angry;
      for (let i = 0; i <= RAYS; i++) {
        const a = who.yaw - half + (i / RAYS) * half * 2, dx = Math.sin(a), dz = Math.cos(a), d = rayBoxes(x, z, dx, dz, BOSS.sight * size, boxes, n), k = o + 1 + i;
        points[k * 3] = x + dx * d, points[k * 3 + 1] = 0.022, points[k * 3 + 2] = z + dz * d, info[k * 2] = d, info[k * 2 + 1] = angry;
      }
    },
    end() {
      mesh.visible = used > 0;
      geometry.setDrawRange(0, used * RAYS * 3);
      if (used) geometry.attributes.position.needsUpdate = geometry.attributes.aInfo.needsUpdate = true;
    },
    dispose: () => (mesh.removeFromParent(), geometry.dispose(), material.dispose()),
  };
}
