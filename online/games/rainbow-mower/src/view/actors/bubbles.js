// Glass around the item models: one instanced draw. The models inside come from the batch.
import * as THREE from 'three';

export function createBubbles(scene, { uTime }, max = 12) {
  const geometry = new THREE.InstancedBufferGeometry(), at = new Float32Array(max * 4), paint = new Float32Array(max * 4);
  const A = [at, paint].map((list) => new THREE.InstancedBufferAttribute(list, 4).setUsage(THREE.DynamicDrawUsage)), base = new THREE.PlaneGeometry(2, 2);
  geometry.setAttribute('position', base.attributes.position).setAttribute('aAt', A[0]).setAttribute('aPaint', A[1]).setIndex(base.index);
  geometry.instanceCount = 0;
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, uniforms: { uTime },
    vertexShader: /* glsl */ `
      attribute vec4 aAt, aPaint; uniform float uTime; varying vec2 vSpot; varying vec4 vPaint;
      void main(){
        vec4 mv = viewMatrix * vec4(aAt.xyz, 1.0);
        float w = uTime * 3.0 + aAt.x;
        mv.xy += position.xy * aAt.w * vec2(1.0 + 0.04 * sin(w), 1.0 - 0.04 * sin(w));
        gl_Position = projectionMatrix * mv; vSpot = position.xy; vPaint = aPaint;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vSpot; varying vec4 vPaint; uniform float uTime;
      void main(){
        float d = length(vSpot);
        if (d > 1.0) discard;
        float line = smoothstep(0.9, 0.925, d) * (1.0 - smoothstep(0.975, 1.0, d)), rim = smoothstep(0.45, 0.92, d);
        vec2 q = vSpot - vec2(-0.36, 0.42); q = vec2(q.x * 0.8 + q.y * 0.6, q.y * 0.8 - q.x * 0.6);
        float shine = 1.0 - smoothstep(0.75, 1.0, length(q / vec2(0.13, 0.27))), dot2 = 1.0 - smoothstep(0.7, 1.0, length(vSpot - vec2(0.5, -0.5)) / 0.09);
        vec3 c = mix(vPaint.rgb, vec3(1.0), 0.35 + 0.35 * vSpot.y);
        float a = 0.14 + rim * 0.5;
        c = mix(c, vec3(0.022, 0.009, 0.05), line); a = mix(a, 0.95, line);
        c = mix(c, vec3(1.0), max(shine, dot2)); a = max(a, max(shine, dot2) * 0.95);
        gl_FragColor = vec4(c, a * vPaint.a);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'item bubbles';
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  mesh.visible = false;
  scene.add(mesh);
  let n = 0;
  return {
    mesh,
    begin: () => (n = 0),
    add(x, y, z, r, c, alpha = 1) {
      if (n >= max) return;
      const o = n++ * 4;
      at[o] = x; at[o + 1] = y; at[o + 2] = z; at[o + 3] = r;
      paint[o] = c.r; paint[o + 1] = c.g; paint[o + 2] = c.b; paint[o + 3] = alpha;
    },
    end() {
      geometry.instanceCount = n;
      mesh.visible = n > 0;
      for (const a of A) a.needsUpdate = true;
    },
    dispose() {
      mesh.removeFromParent();
      geometry.dispose();
      base.dispose();
      material.dispose();
    },
  };
}
