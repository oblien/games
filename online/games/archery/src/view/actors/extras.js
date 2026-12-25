// Small things around the archers, each kind one draw call for everybody: bow strings, nocked arrows, soft shadows with a ring in the
// colour of the team, and little signs above the heads (stars of a dizzy one, snowflakes, sparks, thorns, a sleeping player).
import * as THREE from 'three';

const m = new THREE.Matrix4(), q = new THREE.Quaternion(), d = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), mid = new THREE.Vector3(), white = new THREE.Color(1, 1, 1);

/** Strings of all bows: two straight pieces each. */
export function createCords(max = 24) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 4, 1, true), mesh = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial(), max);
  mesh.name = 'Strings';
  mesh.frustumCulled = false;
  mesh.setColorAt(0, white);
  let n = 0;
  const piece = (a, b, r, color) => {
    if (n >= max) return;
    d.subVectors(b, a);
    const l = d.length();
    if (l < 1e-4) return;
    mesh.setMatrixAt(n, m.compose(mid.addVectors(a, b).multiplyScalar(0.5), q.setFromUnitVectors(up, d.divideScalar(l)), s.set(r, l, r)));
    mesh.setColorAt(n++, color);
  };
  return {
    mesh,
    begin() { n = 0; },
    /** far: distance to the camera, a string never gets thinner than about a pixel */
    push(a, nock, b, color, far) { const r = Math.max(0.0045, far * 0.0007); piece(a, nock, r, color); piece(nock, b, r, color); },
    end() { mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; },
    dispose() { g.dispose(); mesh.material.dispose(); mesh.dispose(); },
  };
}

function arrowGeometry() {
  const p = [], c = [], n = [], ix = [], add = (list, color, part) => {
    const at = p.length / 3;
    for (const v of list) p.push(...v), c.push(...color, part);
    return at;
  };
  // Shaft: a triangle around x from 0 (nock) to 1 (tip), then the head and three feathers
  const ring = (x, r, k = 3) => Array.from({ length: k }, (_, i) => [x, Math.cos((i / k) * 6.2832) * r, Math.sin((i / k) * 6.2832) * r]);
  const tube = (list, k, color, part) => { list.forEach(([x, r]) => add(ring(x, r, k), color, part)); const at = p.length / 3 - list.length * k; for (let a = 0; a < list.length - 1; a++) for (let i = 0; i < k; i++) { const b = at + a * k, j = (i + 1) % k; ix.push(b + i, b + k + i, b + j, b + j, b + k + i, b + k + j); } };
  tube([[0, 0.009], [0.93, 0.009]], 4, [0.45, 0.24, 0.1], 0);
  tube([[0.9, 0.012], [0.915, 0.03], [1.03, 0.001]], 5, [0.9, 0.95, 1], 1);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * 6.2832 + 0.5, y = Math.cos(a), z = Math.sin(a), at = add([[0.03, y * 0.008, z * 0.008], [0.2, y * 0.008, z * 0.008], [0.14, y * 0.04, z * 0.04], [0, y * 0.045, z * 0.045]], [1, 1, 1], 1);
    ix.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('tone', new THREE.Float32BufferAttribute(c, 4));
  g.setIndex(ix);
  void n;
  return g;
}
/** Arrows on the string. */
export function createNocked(max = 12) {
  const g = arrowGeometry(), material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = 'attribute vec4 tone; varying vec3 vTone;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTone = tone.rgb * mix(vec3(1.0), instanceColor.rgb, tone.a) * (0.75 + 0.25 * normalize(position.yzx + 0.001).x);');
    shader.fragmentShader = 'varying vec3 vTone;\n' + shader.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = vTone;');
  };
  const mesh = new THREE.InstancedMesh(g, material, max), x = new THREE.Vector3(1, 0, 0);
  mesh.name = 'Nocked arrows';
  mesh.frustumCulled = false;
  mesh.setColorAt(0, white);
  let n = 0;
  return {
    mesh,
    begin() { n = 0; },
    push(nock, dir, color, length = 0.8) {
      if (n >= max) return;
      mesh.setMatrixAt(n, m.compose(nock, q.setFromUnitVectors(x, dir), s.set(length, 1, 1)));
      mesh.setColorAt(n++, color);
    },
    end() { mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; },
    dispose() { g.dispose(); material.dispose(); mesh.dispose(); },
  };
}

function quads(max, vertex, fragment, extra = {}) {
  const g = new THREE.InstancedBufferGeometry(), place = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage), tint = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('place', place);
  g.setAttribute('tint', tint);
  const material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { time: { value: 0 } }, vertexShader: vertex, fragmentShader: fragment, ...extra });
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false;
  let n = 0;
  return {
    mesh, material,
    begin(time = 0) { (n = 0), (material.uniforms.time.value = time % 1000); },
    push(x, y, z, w, r, g2, b, a) { if (n < max) place.setXYZW(n, x, y, z, w), tint.setXYZW(n++, r, g2, b, a); },
    end() { mesh.visible = n > 0; g.instanceCount = n; if (n) (place.needsUpdate = true), (tint.needsUpdate = true); },
    dispose() { g.dispose(); material.dispose(); },
  };
}

/** Round soft shadows. w: radius. tint.a: how dark, colour: ring of the team (black: none). */
export function createBlobs(max = 80) {
  const o = quads(max, `
    attribute vec4 place, tint; varying vec2 at; varying vec4 vTint;
    void main() { at = position.xy; vTint = tint; gl_Position = projectionMatrix * viewMatrix * vec4(place.x + at.x * place.w, place.y + 0.025, place.z + at.y * place.w, 1.0); }`, `
    varying vec2 at; varying vec4 vTint;
    void main() {
      float r = length(at), dark = vTint.a * pow(max(0.0, 1.0 - r * 1.15), 1.5), ring = smoothstep(0.075, 0.03, abs(r - 0.9)) * step(0.001, vTint.r + vTint.g + vTint.b);
      vec3 c = vTint.rgb * (ring * 0.85 + 0.10 * step(r, 0.9) * step(0.001, vTint.r + vTint.g + vTint.b));
      gl_FragColor = vec4(c, max(dark, ring * 0.45));
      if (gl_FragColor.a + c.r + c.g + c.b < 0.004) discard;
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  o.mesh.name = 'Soft shadows';
  o.mesh.renderOrder = 1;
  return o;
}

export const SIGN = { STAR: 0, FLAKE: 1, SPARK: 2, LEAF: 3, SLEEP: 4, HEART: 5, TEAR: 6 };
/** Signs that always face the camera. w: size. tint.a: kind + how solid (0 to 0.99). */
export function createSigns(max = 64) {
  const o = quads(max, `
    attribute vec4 place, tint; varying vec2 at; varying vec4 vTint;
    void main() { at = position.xy * 1.15; vTint = tint; vec4 p = viewMatrix * vec4(place.xyz, 1.0); p.xy += at * place.w; p.z += 0.12; gl_Position = projectionMatrix * p; }`, `
    varying vec2 at; varying vec4 vTint;
    float star(vec2 p) { float a = atan(p.x, p.y), r = length(p), k = 0.6283185; a = mod(a + k, 2.0 * k) - k; vec2 b = r * vec2(cos(a), abs(sin(a))), i = 0.5 * vec2(cos(k), sin(k)), e = i - vec2(1.0, 0.0); return dot(b - vec2(1.0, 0.0), normalize(vec2(e.y, -e.x))); }
    float bar(vec2 p, vec2 a, vec2 b, float r) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r; }
    float heart(vec2 p) { p.x = abs(p.x); p.y += 0.5; p *= 0.85; if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - 0.3535; return sqrt(min(dot(p - vec2(0.0, 1.0), p - vec2(0.0, 1.0)), dot(p - 0.5 * max(p.x + p.y, 0.0), p - 0.5 * max(p.x + p.y, 0.0)))) * sign(p.x - p.y); }
    void main() {
      float kind = floor(vTint.a), solid = fract(vTint.a) / 0.99, d;
      if (kind < 0.5) d = star(at * 1.1);
      else if (kind < 1.5) { float a = mod(atan(at.y, at.x), 1.0471976) - 0.5235988; vec2 p = length(at) * vec2(cos(a), abs(sin(a))); d = min(bar(p, vec2(0.0), vec2(0.8, 0.46), 0.07), bar(p, vec2(0.45, 0.26), vec2(0.72, 0.05), 0.06)); }
      else if (kind < 2.5) d = min(bar(at, vec2(0.25, 0.95), vec2(-0.28, 0.02), 0.13), min(bar(at, vec2(-0.28, 0.02), vec2(0.3, 0.06), 0.13), bar(at, vec2(0.3, 0.06), vec2(-0.25, -0.95), 0.13)));
      else if (kind < 3.5) d = max(length(at - vec2(0.55, 0.0)) - 1.05, length(at + vec2(0.55, 0.0)) - 1.05);
      else if (kind < 4.5) d = min(bar(at, vec2(-0.6, 0.65), vec2(0.6, 0.65), 0.14), min(bar(at, vec2(0.6, 0.65), vec2(-0.6, -0.65), 0.14), bar(at, vec2(-0.6, -0.65), vec2(0.6, -0.65), 0.14)));
      else if (kind < 5.5) d = heart(at);
      else d = length(at * vec2(1.0 + max(0.0, at.y) * 1.2, 1.0) + vec2(0.0, 0.2)) - 0.62;
      float inside = smoothstep(0.04, -0.04, d), edge = smoothstep(0.26, 0.17, d);
      float a = edge * solid;
      if (a < 0.02) discard;
      gl_FragColor = vec4(mix(vTint.rgb * 0.16, vTint.rgb * 1.2, inside) * a, a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`);
  o.mesh.name = 'Signs';
  o.mesh.renderOrder = 6;
  return o;
}
