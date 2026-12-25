// Everything painted on the ground in one draw call: soft shadows, shock rings, warning circles, the ring under your own mower.
// The lawn is up to 1.4 m tall, so decals are drawn after the grass and moved towards the camera in depth only. Mowers and
// animals are drawn later (renderOrder 2) and cover them.
import * as THREE from 'three';

/** Shapes, see the fragment shader. */
export const DECAL = { shadow: 0, ring: 1, dashes: 2, target: 3, burst: 4, glow: 5, splat: 6 };

export function createDecals(scene, { uTime }, max = 128) {
  const geometry = new THREE.InstancedBufferGeometry(), at = new Float32Array(max * 4), look = new Float32Array(max * 4), paint = new Float32Array(max * 4);
  const dynamic = (list) => new THREE.InstancedBufferAttribute(list, 4).setUsage(THREE.DynamicDrawUsage), A = [dynamic(at), dynamic(look), dynamic(paint)];
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3));
  geometry.setAttribute('aAt', A[0]).setAttribute('aLook', A[1]).setAttribute('aPaint', A[2]).setIndex([0, 2, 1, 0, 3, 2]);
  geometry.instanceCount = 0;
  const material = new THREE.ShaderMaterial({
    // Not `transparent`: this keeps it in the opaque pass, where renderOrder can put it between the lawn and the mowers.
    transparent: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { uTime },
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true,
    vertexShader: /* glsl */ `
      attribute vec4 aAt, aLook, aPaint; varying vec2 vSpot; varying vec4 vLook, vPaint;
      void main(){
        float c = cos(aLook.y), s = sin(aLook.y);
        vec2 p = vec2(position.x * c + position.z * s, position.z * c - position.x * s) * aAt.w;
        vec4 mv = viewMatrix * vec4(aAt.x + p.x, aAt.y, aAt.z + p.y, 1.0);
        gl_Position = projectionMatrix * mv;
        vec4 nearer = projectionMatrix * vec4(mv.xyz * (1.0 - 1.3 / max(-mv.z, 4.0)), 1.0);
        gl_Position.z = nearer.z / nearer.w * gl_Position.w;
        vSpot = position.xz; vLook = vec4(aLook.xzw, aAt.w); vPaint = aPaint;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec2 vSpot; varying vec4 vLook, vPaint; // vLook: shape, thickness 0..1, extra, radius in metres
      void main(){
        float d = length(vSpot), a = 0.0, light = 0.0, soft = fwidth(d) * 1.2 + 0.002, turn = atan(vSpot.y, vSpot.x);
        vec3 c = vPaint.rgb;
        if (d > 1.0) discard;
        if (vLook.x < 0.5) { a = 1.0 - smoothstep(0.25, 1.0, d); a *= a; }
        else if (vLook.x < 1.5) { // ring with an ink line inside and outside
          float w = vLook.y, r = abs(d - (1.0 - w * 0.5 - 0.02));
          a = 1.0 - smoothstep(w * 0.5 - soft, w * 0.5, r); light = vLook.z;
        } else if (vLook.x < 2.5) { // dashes that march around, colour inside
          float w = 0.16 / max(vLook.w, 0.5), r = abs(d - (1.0 - w)), n = floor(vLook.w * 3.0 + 3.0);
          float on = smoothstep(0.02, 0.1, 0.32 - abs(fract(turn / 6.28318 * n + uTime * 0.6) - 0.5));
          a = max((1.0 - smoothstep(w - soft, w, r)) * on, vLook.z * (0.75 + 0.25 * sin(uTime * 9.0)));
        } else if (vLook.x < 3.5) { // target: two closing rings and four ticks
          float k = fract(uTime * 1.4), r1 = abs(d - 0.92), r2 = abs(d - mix(0.95, 0.35, k));
          float tick = step(0.55, d) * (1.0 - smoothstep(0.05, 0.05 + soft, min(abs(vSpot.x), abs(vSpot.y))));
          a = max(max(1.0 - smoothstep(0.055, 0.055 + soft, r1), (1.0 - smoothstep(0.03, 0.03 + soft, r2)) * (1.0 - k)), tick);
        } else if (vLook.x < 4.5) { // spiky flash
          float n = 11.0, z = abs(fract(turn / 6.28318 * n) - 0.5) * 2.0, edge = mix(0.98, 0.5, z);
          a = 1.0 - smoothstep(edge - soft, edge, d); c = mix(vec3(1.0), c, smoothstep(edge * 0.55, edge * 0.62, d));
        } else if (vLook.x < 5.5) { a = 1.0 - smoothstep(0.0, 1.0, d); a *= a; light = 0.75; }
        else { // splat: a wobbly painted disc
          float edge = 0.86 + 0.07 * sin(turn * 7.0 + vLook.z * 9.0) + 0.05 * sin(turn * 12.0 + vLook.z * 4.0);
          a = 1.0 - smoothstep(edge - soft, edge, d); c *= 0.86 + 0.14 * step(d, edge - 0.09);
        }
        a *= vPaint.a;
        if (a < 0.004) discard;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1.0 - light));
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'ground decals';
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  mesh.visible = false;
  scene.add(mesh);
  let n = 0;
  return {
    mesh,
    begin: () => (n = 0),
    /** y: usually 0. thick: share of the radius. extra: see the shader, light 0..1 for rings, fill 0..1 for dashes, seed for splats */
    add(shape, x, y, z, radius, tint, alpha, { turn = 0, thick = 0.12, extra = 0 } = NONE) {
      if (n >= max || alpha <= 0.004) return;
      const o = n++ * 4;
      at[o] = x; at[o + 1] = y + 0.04; at[o + 2] = z; at[o + 3] = radius;
      look[o] = shape; look[o + 1] = turn; look[o + 2] = thick; look[o + 3] = extra;
      paint[o] = tint.r; paint[o + 1] = tint.g; paint[o + 2] = tint.b; paint[o + 3] = alpha;
    },
    end() {
      geometry.instanceCount = n;
      mesh.visible = n > 0;
      if (n) for (const a of A) (a.clearUpdateRanges(), a.addUpdateRange(0, n * 4), (a.needsUpdate = true));
    },
    count: () => n,
    dispose() {
      mesh.removeFromParent();
      geometry.dispose();
      material.dispose();
    },
  };
}
const NONE = {};
