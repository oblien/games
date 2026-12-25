// Bands in the air in one draw call: boost trails, the rainbow of a frenzy, the trail of a thrown saw and the Rainbow Rope.
import * as THREE from 'three';

export const POINTS = 26;
/** kind of a band: how the fragment shader colours it */
export const BAND = { plain: 0, rainbow: 1, rope: 2, fire: 3 };

export function createRibbons(scene, { uTime }, max = 24) {
  const V = max * POINTS * 2, position = new Float32Array(V * 3), uv = new Float32Array(V * 4), paint = new Float32Array(V * 3), index = [];
  for (let b = 0; b < max; b++) for (let i = 0; i < POINTS - 1; i++) { const a = (b * POINTS + i) * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const dynamic = (list, size) => new THREE.BufferAttribute(list, size).setUsage(THREE.DynamicDrawUsage), A = [dynamic(position, 3), dynamic(uv, 4), dynamic(paint, 3)];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', A[0]).setAttribute('aUv', A[1]).setAttribute('aPaint', A[2]).setIndex(index);
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { uTime },
    vertexShader: /* glsl */ `
      attribute vec4 aUv; attribute vec3 aPaint; varying vec4 vUv; varying vec3 vPaint;
      void main(){ vUv = aUv; vPaint = aPaint; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec4 vUv; varying vec3 vPaint; // along in metres, across -1..1, alpha, kind
      vec3 hue(float h){ return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
      void main(){
        float side = abs(vUv.y), a = vUv.z, k = vUv.w;
        vec3 c = vPaint;
        if (k > 2.5) { // flames
          float tongue = 0.55 + 0.45 * sin(vUv.x * 7.0 - uTime * 26.0) * sin(vUv.x * 3.1 + uTime * 17.0);
          a *= 1.0 - smoothstep(tongue * 0.75, tongue, side);
          c = mix(vec3(1.0, 0.92, 0.35), vec3(1.0, 0.32, 0.05), smoothstep(0.1, 0.8, side + (1.0 - vUv.z) * 0.6));
        } else if (k > 0.5) { // six stripes, the rope lets them run
          float stripe = floor((vUv.y * 0.5 + 0.5) * 5.999), h = k > 1.5 ? fract(vUv.x * 0.22 - uTime * 0.9 + stripe / 6.0) : stripe / 6.6;
          c = mix(hue(h), vec3(1.0), 0.16);
          if (k > 1.5) { c += 0.25 * smoothstep(0.5, 0.0, side); a *= 1.0 - smoothstep(0.86, 1.0, side); }
          else a *= 1.0 - smoothstep(0.9, 1.0, side);
          float edge = smoothstep(0.80, 0.9, side); c = mix(c, vec3(0.022, 0.009, 0.05), k > 1.5 ? edge : edge * 0.7);
        } else { a *= 1.0 - smoothstep(0.45, 1.0, side); c = mix(vec3(1.0), c, 0.25 + 0.75 * side); }
        if (a < 0.01) discard;
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'ribbons';
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  mesh.visible = false;
  scene.add(mesh);
  let used = 0;
  const api = {
    mesh, max,
    begin: () => (used = 0),
    /** Starts a band. Then point() up to POINTS times from head to tail, then close(). */
    open(kind, tint) {
      if (used >= max) return false;
      api.k = kind; api.n = 0; api.t = tint;
      return true;
    },
    /** (dx, dz): half width vector on the ground, or (dx, dy, dz) for standing bands. */
    point(x, y, z, dx, dy, dz, along, alpha) {
      if (api.n >= POINTS) return;
      const v = (used * POINTS + api.n++) * 2;
      for (let s = 0; s < 2; s++) {
        const o = (v + s) * 3, u = (v + s) * 4, q = s ? 1 : -1;
        position[o] = x + dx * q; position[o + 1] = y + dy * q; position[o + 2] = z + dz * q;
        uv[u] = along; uv[u + 1] = q; uv[u + 2] = alpha; uv[u + 3] = api.k;
        paint[o] = api.t.r; paint[o + 1] = api.t.g; paint[o + 2] = api.t.b;
      }
    },
    close() {
      if (api.n < 2) return;
      // Collapse the rest onto the last point.
      const last = (used * POINTS + api.n - 1) * 2;
      for (let i = api.n; i < POINTS; i++) {
        const v = (used * POINTS + i) * 2;
        position.copyWithin(v * 3, last * 3, last * 3 + 6);
        uv.copyWithin(v * 4, last * 4, last * 4 + 8);
      }
      used++;
    },
    end() {
      mesh.visible = used > 0;
      geometry.setDrawRange(0, used * (POINTS - 1) * 6);
      if (used) for (const [a, size] of [[A[0], 3], [A[1], 4], [A[2], 3]]) (a.clearUpdateRanges(), a.addUpdateRange(0, used * POINTS * 2 * size), (a.needsUpdate = true));
    },
    count: () => used,
    dispose() {
      mesh.removeFromParent();
      geometry.dispose();
      material.dispose();
    },
  };
  return api;
}
