// What makes a hat on the floor worth running for: a soft column of light in the colour of its owner, visible from 40 m,
// with a star on it (loot) or a heart (one of yours: save it), and a glowing ring on the ground. One draw call for all.
const MAX = 48;

export function createBeams(THREE) {
  // Two quads per hat: the column turns to the camera around the upright axis, the ring lies on the floor.
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0, -0.5, 0, 1, 0.5, 0, 1, 0.5, 1, 1, -0.5, 1, 1], 3));
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const place = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), tint = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
  place.setUsage(THREE.DynamicDrawUsage);
  tint.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('place', place);
  g.setAttribute('tint', tint);
  g.instanceCount = 0;
  const material = new THREE.ShaderMaterial({
    name: 'Hat beams', transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { time: { value: 0 } },
    vertexShader: `
      attribute vec4 place, tint; varying vec2 at; varying vec4 vTint; varying float vRing, vSize;
      uniform float time;
      void main() {
        vTint = tint; vRing = position.z;
        vec3 p = place.xyz, eye = cameraPosition - p; float far = length(eye);
        vec4 w;
        if (position.z < 0.5) { // the further away, the wider and taller, so that it stays readable
          vec2 side = normalize(vec2(eye.z, -eye.x) + 1e-5);
          vSize = 1.0 + smoothstep(8.0, 45.0, far) * 1.6;
          float wide = 0.95 * vSize, tall = 2.3 + 1.5 * (vSize - 1.0);
          at = vec2(position.x * wide, position.y * tall);
          w = vec4(p.x + side.x * position.x * wide, p.y + position.y * tall, p.z + side.y * position.x * wide, 1.0);
        } else {
          vSize = 1.0; at = (position.xy - vec2(0.0, 0.5)) * 2.0;
          w = vec4(p.x + at.x * 0.72, p.y + 0.035, p.z + at.y * 0.72, 1.0);
        }
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      varying vec2 at; varying vec4 vTint; varying float vRing, vSize; uniform float time;
      float heart(vec2 p) { p.x = abs(p.x); p.y += 0.25; if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - 0.3535; return sqrt(min(dot(p - vec2(0.0, 1.0), p - vec2(0.0, 1.0)), dot(p - 0.5 * max(p.x + p.y, 0.0), p - 0.5 * max(p.x + p.y, 0.0)))) * sign(p.x - p.y); }
      float star(vec2 p) { float a = atan(p.x, p.y), r = length(p), k = 0.6283185; a = mod(a + k, 2.0 * k) - k; vec2 q = r * vec2(cos(a), abs(sin(a))); vec2 t = vec2(1.0, 0.0), i = 0.45 * vec2(cos(k), sin(k)), e = i - t; return dot(q - t, normalize(vec2(e.y, -e.x))) ; }
      void main() {
        float blink = vTint.a > 1.5 ? 0.35 + 0.65 * step(0.0, sin(time * 17.0)) : 1.0, save = mod(vTint.a, 2.0) > 0.5 ? 1.0 : 0.0;
        vec3 c = vTint.rgb; float glow = 0.0, solid = 0.0; vec3 paint = vec3(0.0);
        if (vRing > 0.5) {
          float r = length(at), pulse = 0.9 + 0.1 * sin(time * 3.0);
          glow = exp(-r * r * 4.5) * 0.5 + smoothstep(0.1, 0.0, abs(r - 0.8 * pulse)) * 0.55 * smoothstep(1.0, 0.9, r);
        } else {
          float x = at.x / vSize, tall = 2.3 + 1.5 * (vSize - 1.0), y = at.y / tall;
          float w = 0.17 * (1.0 - 0.35 * y), body = exp(-x * x / (w * w)), core = exp(-x * x / (w * w * 0.09));
          float streak = 0.82 + 0.18 * sin(at.y * 5.0 - time * 4.0 + x * 9.0);
          glow = (0.4 * body * streak + 0.35 * core) * pow(1.0 - y, 1.35) * smoothstep(0.0, 0.05, y);
          // The sign floats near the top
          vec2 p = (vec2(x, (at.y - 1.62 * (tall / 2.3) - 0.04 * sin(time * 2.6)) / vSize)) / 0.135;
          float d = save > 0.5 ? heart(p * 0.8 + vec2(0.0, 0.25)) * 1.2 : star(p * 1.05);
          float inside = smoothstep(0.06, -0.06, d), edge = smoothstep(0.34, 0.22, d);
          solid = edge; paint = mix(c * 0.22, save > 0.5 ? mix(c, vec3(1.0), 0.25) : mix(vec3(1.0, 0.83, 0.28), vec3(1.0), 0.15 + 0.3 * p.y), inside);
        }
        glow *= blink; solid *= blink;
        vec3 light = (c * 1.25 + 0.12) * glow;
        // premultiplied: light is added, the sign covers
        gl_FragColor = vec4(mix(light, paint, solid), solid);
        if (gl_FragColor.a + light.r + light.g + light.b < 0.004) discard;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(g, material);
  mesh.name = 'Hat beams';
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  mesh.visible = false;
  let n = 0;
  return {
    mesh,
    begin(time) { (n = 0), (material.uniforms.time.value = time % 1000); },
    /** save: a hat of your own side. blink: it is about to vanish */
    push(x, y, z, color, save, blink) {
      if (n >= MAX) return;
      place.setXYZW(n, x, y, z, 0);
      tint.setXYZW(n++, color.r, color.g, color.b, (save ? 1 : 0) + (blink ? 2 : 0));
    },
    end() {
      mesh.visible = n > 0;
      g.instanceCount = n;
      if (n) (place.needsUpdate = true), (tint.needsUpdate = true);
    },
    dispose() { g.dispose(), material.dispose(); },
  };
}
