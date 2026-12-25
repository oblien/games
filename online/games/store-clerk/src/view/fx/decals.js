// Flat marks on the floor: soft shadows, rings, dots, footprints. All of them are one draw call.
// Fill it anew every frame:   decals.begin(); decals.put(MARK.RING, x, y, z, 1, 1, 0, '#b8ff2e', 1, 0.06); decals.end();
import * as THREE from 'three';

export const MARK = { BLOB: 0, RING: 1, DASH: 2, DOT: 3, FOOT: 4, ARROW: 5, FRAME: 6, PIE: 7, CROSS: 8, GLOW: 9, SCRAP: 10 };

const colors = new Map(), C = new THREE.Color();
/** Linear red, green, blue of a css colour, remembered */
export function rgb(css) {
  let c = colors.get(css);
  if (!c) colors.set(css, (c = (C.set(css), [C.r, C.g, C.b])));
  return c;
}

const VERTEX = /* glsl */ `
attribute vec4 aAt, aSize, aTint;
varying vec2 vP; varying vec4 vTint; varying vec4 vKind;
void main() {
  vP = position.xy * 2.0 * aSize.xy;
  vKind = vec4(aSize.xy, aSize.zw); vTint = aTint;
  float c = cos(aAt.w), s = sin(aAt.w);
  vec2 q = position.xy * 2.0 * aSize.xy;
  // the picture's up is +z at turn 0, like the yaw of everybody
  vec3 p = aAt.xyz + vec3(q.x * c + q.y * s, 0.0, -q.x * s + q.y * c);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  gl_Position.z -= 0.0004 * gl_Position.w;
}`;
const FRAGMENT = /* glsl */ `
uniform float uTime;
varying vec2 vP; varying vec4 vTint; varying vec4 vKind;
const vec3 INK = vec3(0.0105, 0.0098, 0.0145);
float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main() {
  vec2 p = vP, size = vKind.xy; float kind = vKind.z, k = vKind.w;
  float w = max(fwidth(p.x), fwidth(p.y)) * 0.8, r = length(p), R = min(size.x, size.y), a = 0.0;
  vec3 c = vTint.rgb;
  float angle = atan(p.x, p.y);
  if (kind < 0.5) { float e = clamp(1.0 - length(p / size), 0.0, 1.0); a = e * e * (3.0 - 2.0 * e); }
  else if (kind < 1.5) { float d = abs(r - R + k + 0.02) - k; a = 1.0 - smoothstep(-w, w, d - 0.022); c = mix(INK, c, 1.0 - smoothstep(-w, w, d)); a = max(a * (d > 0.0 ? 0.75 : 1.0), 0.16 * step(r, R - k)); }
  else if (kind < 2.5) { float d = abs(r - R + k) - k, dash = smoothstep(0.3, 0.36, abs(fract(angle * 1.2732 + uTime * 0.7) - 0.5) + 0.12); a = (1.0 - smoothstep(-w, w, d)) * dash; }
  else if (kind < 3.5) { a = 1.0 - smoothstep(-w, w, r - R + w); c = mix(c, INK, smoothstep(-w, w, r - R * 0.72)); }
  else if (kind < 4.5) { float d = min(length(p * vec2(1.35, 1.0) - vec2(0.0, size.y * 0.3)) - size.y * 0.6, length(p - vec2(0.0, -size.y * 0.66)) - size.y * 0.3); a = 1.0 - smoothstep(-w, w, d); }
  else if (kind < 5.5) { vec2 q = vec2(abs(p.x), p.y); float d = max(q.x * 0.86 + q.y * 0.5 - size.y * 0.5, -q.y - size.y * 0.55 + q.x * 0.35); a = 1.0 - smoothstep(-w, w, d); c = mix(c, INK, smoothstep(-w, w, d + 0.035)); }
  else if (kind < 6.5) {
    float d = abs(box(p, size - k * 2.0, 0.16)) - k; vec2 e = size - abs(p); float L = min(0.42, R * 0.62), corner = 1.0 - smoothstep(L - w, L + w, max(e.x, e.y));
    a = (1.0 - smoothstep(-w, w, d - 0.024)) * corner; c = mix(INK, c, 1.0 - smoothstep(-w, w, d)); a = max(a, 0.13 * (1.0 - smoothstep(-w, w, box(p, size - k * 2.0, 0.16))));
  } else if (kind < 7.5) { float d = abs(r - R + 0.07) - 0.06, on = step(fract(angle / 6.28318 + 1.0), k); a = (1.0 - smoothstep(-w, w, d)) * mix(0.45, 1.0, on); c = mix(INK, c, on); }
  else if (kind < 8.5) { vec2 q = abs(vec2(p.x + p.y, p.x - p.y) * 0.7071); float d = min(max(q.x - R * 0.2, q.y - R * 0.9), max(q.y - R * 0.2, q.x - R * 0.9)); a = 1.0 - smoothstep(-w, w, d - 0.03); c = mix(INK, c, 1.0 - smoothstep(-w, w, d)); }
  else if (kind < 9.5) { float e = clamp(1.0 - length(p / size), 0.0, 1.0); a = e * (0.6 + 0.4 * e); }
  else { float d = box(p, size - 0.012, 0.01); a = 1.0 - smoothstep(-w, w, d); c = mix(c, c * 0.72, step(0.0, sin(p.y * 90.0)) * step(abs(p.x), size.x * 0.7)); }
  a *= vTint.a;
  if (a < 0.004) discard;
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`;

/** @param {THREE.Object3D} scene @param {{max?:number, order?:number, over?:boolean}} [o] over: also drawn on top of walls and people */
export function createDecals(scene, { max = 96, order = 3, over = false } = {}) {
  const geometry = new THREE.InstancedBufferGeometry(), data = new Float32Array(max * 12), buffer = new THREE.InstancedInterleavedBuffer(data, 12, 1);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  ['aAt', 'aSize', 'aTint'].forEach((name, i) => geometry.setAttribute(name, new THREE.InterleavedBufferAttribute(buffer, 4, i * 4)));
  buffer.setUsage(THREE.DynamicDrawUsage);
  geometry.instanceCount = 0;
  const uniforms = { uTime: { value: 0 } };
  const material = new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, transparent: true, depthWrite: false, depthTest: !over, side: THREE.DoubleSide, toneMapped: false });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false, mesh.renderOrder = order, mesh.visible = false, mesh.name = 'floor marks', mesh.userData.noMerge = true;
  scene.add(mesh);
  let n = 0;
  return {
    mesh,
    begin(dt = 0) {
      n = 0;
      uniforms.uTime.value = (uniforms.uTime.value + dt) % 1000;
    },
    /** w, h: half sizes in metres. turn: yaw. k: line width in metres, or progress for MARK.PIE */
    put(kind, x, y, z, w, h, turn, css, alpha = 1, k = 0.05) {
      if (n >= max || alpha <= 0.004) return;
      const o = n++ * 12, c = rgb(css);
      data[o] = x, data[o + 1] = y, data[o + 2] = z, data[o + 3] = turn;
      data[o + 4] = w, data[o + 5] = h, data[o + 6] = kind, data[o + 7] = k;
      data[o + 8] = c[0], data[o + 9] = c[1], data[o + 10] = c[2], data[o + 11] = alpha > 1 ? 1 : alpha;
    },
    end() {
      geometry.instanceCount = n;
      mesh.visible = n > 0;
      if (n) buffer.clearUpdateRanges(), buffer.addUpdateRange(0, n * 12), (buffer.needsUpdate = true);
    },
    get count() {
      return n;
    },
    dispose() {
      mesh.removeFromParent(), geometry.dispose(), material.dispose();
    },
  };
}
