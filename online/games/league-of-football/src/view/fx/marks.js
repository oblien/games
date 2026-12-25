// Everything flat: marks on the grass, rings, discs and glow cards. One shader, drawn in two calls (ground first, air later). Owner: powers.
// Immediate mode: begin(), add(...) for whatever is visible this frame, end(). No state, so late joiners and replays look the same.

/** Mark types. a, b, c = arguments, see the shader. */
export const M = { shadow: 1, fire: 2, line: 3, marker: 4, iceLane: 5, iceFloor: 6, swirl: 7, scorch: 8, shock: 9, cracks: 10, rune: 11, disc: 12, wind: 13, zap: 14, lane: 15, pool: 16, glow: 32, flare: 33, halo: 34, column: 35 };

const vertexShader = /* glsl */ `
  attribute vec4 aPos, aSize, aCol, aArg;
  varying vec2 vQ, vP; varying vec4 vCol, vArg; varying vec3 vOff, vToCam; flat varying int vType;
  void main() {
    vec2 q = position.xy, m = q * aSize.xy;
    vQ = q; vP = m; vCol = aCol; vArg = aArg; vType = int(aSize.z + 0.5);
    vec3 w;
    if (vType >= 35) { // stands upright and turns around its own axis
      vec3 to = normalize(vec3(cameraPosition.x - aPos.x, 0.0, cameraPosition.z - aPos.z));
      w = aPos.xyz + vec3(to.z, 0.0, -to.x) * m.x + vec3(0.0, m.y + aSize.y, 0.0);
    } else if (vType >= 32) {
      vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
      float s = sin(aPos.w), c = cos(aPos.w);
      w = aPos.xyz + right * (m.x * c - m.y * s) + up * (m.x * s + m.y * c);
      w += normalize(cameraPosition - aPos.xyz) * aSize.w;
    } else {
      float s = sin(aPos.w), c = cos(aPos.w);
      vec3 p = vec3(m.x, m.y * sin(aSize.w), m.y * cos(aSize.w));
      w = aPos.xyz + vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s);
    }
    vOff = w - aPos.xyz; vToCam = cameraPosition - w;
    gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
  }`;
const fragmentShader = /* glsl */ `
  precision highp float;
  uniform float uNow; uniform float uGlow;
  varying vec2 vQ, vP; varying vec4 vCol, vArg; varying vec3 vOff, vToCam; flat varying int vType;
  #include <common>
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.28 + noise(p * 4.3 + 3.1) * 0.17; }
  /** x = distance to the nearest cell border, y = random of the cell */
  vec2 cells(vec2 p) {
    vec2 n = floor(p), f = fract(p), best = vec2(8.0), id = vec2(0.0);
    float second = 8.0, first = 8.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j)), c = n + g; vec2 o = vec2(hash(c), hash(c + 17.7)); float d = length(g + o - f);
      if (d < first) { second = first; first = d; id = c; } else if (d < second) second = d;
    }
    return vec2(second - first, hash(id + 3.3));
  }
  float band(float x, float at, float w) { return 1.0 - smoothstep(w * 0.5, w, abs(x - at)); }
  vec3 fireRamp(float k) { return mix(mix(vec3(0.75, 0.06, 0.01), vec3(1.0, 0.33, 0.03), smoothstep(0.1, 0.45, k)), vec3(1.0, 0.86, 0.45), smoothstep(0.5, 1.0, k)); }
  /** Frozen ground. edge: metres to the border, m: metres. */
  vec4 ice(vec2 m, float edge, float left, float lane) {
    float rough = fbm(m * 1.7 + vArg.w) - 0.5, melt = smoothstep(0.0, 0.9, left);
    float body = smoothstep(0.0, 0.28, edge + rough * 0.55 - (1.0 - melt) * 1.1);
    if (body < 0.01) return vec4(0.0);
    vec2 c = cells(m * 0.95 + rough * 0.5 + vArg.w);
    float crack = 1.0 - smoothstep(0.0, 0.055, c.x), rim = 1.0 - smoothstep(0.05, 0.75, edge + rough * 0.7);
    // Skate marks: fine bright curves.
    float skate = 0.0;
    if (lane > 0.5) for (int i = 0; i < 4; i++) { float k = float(i); float x = (k - 1.5) * 0.34 + 0.16 * sin(m.y * (0.9 + k * 0.21) + k * 2.1 + vArg.w); skate = max(skate, (1.0 - smoothstep(0.006, 0.03, abs(m.x - x))) * (0.55 + 0.45 * noise(vec2(m.y * 1.3, k * 9.0)))); }
    // Polished floor under the lamps.
    vec3 v = normalize(vToCam), n = normalize(vec3((noise(m * 2.3) - 0.5) * 0.16, 1.0, (noise(m * 2.3 + 40.0) - 0.5) * 0.16));
    vec3 r = reflect(-v, n);
    float shine = pow(max(dot(r, normalize(vec3(0.35, 0.62, -0.7))), 0.0), 60.0) + pow(max(dot(r, normalize(vec3(-0.5, 0.45, 0.74))), 0.0), 40.0) * 0.6, sky = pow(1.0 - max(v.y, 0.0), 3.0);
    vec3 col = mix(vec3(0.16, 0.46, 0.66), vec3(0.42, 0.76, 0.92), 0.35 + rough + c.y * 0.35);
    col = mix(col, vec3(0.72, 0.9, 1.0), sky * 0.55);
    col = mix(col, vec3(0.93, 0.99, 1.0), clamp(rim * 0.8 + crack * 0.55 + skate * 0.8, 0.0, 1.0));
    vec2 g = floor(m * 7.0); float tw = hash(g + 5.0);
    float glint = tw > 0.965 ? pow(max(0.0, sin(uNow * (2.0 + tw * 40.0 - 36.0) + tw * 90.0)), 12.0) * (1.0 - smoothstep(0.1, 0.4, length(fract(m * 7.0) - 0.5))) : 0.0;
    col += shine * vec3(1.1, 1.2, 1.3) + glint * vec3(2.4, 2.8, 3.0);
    return vec4(col, body * (0.62 + rim * 0.26 + crack * 0.12) * (0.35 + 0.65 * melt));
  }
  void main() {
    float l = length(vQ), a = 0.0, add = 0.0; vec3 c = vCol.rgb;
    vec2 m = vP; float R = length(vP);
    if (vType == 1) { a = 0.55 * smoothstep(1.0, 0.15, l); c = vec3(0.01, 0.02, 0.03); }
    else if (vType == 2) { // fire ring: a = radius, b = heat 0..1
      float r = vArg.x, ang = atan(m.y, m.x), d = R - r;
      float n = fbm(vec2(ang * 7.0 + vArg.w, d * 1.6 - uNow * 2.6)) + 0.45 * noise(vec2(ang * 22.0, d * 4.0 - uNow * 6.0));
      float tongue = exp(-max(d, 0.0) * (3.2 - 1.2 * vArg.y)) * exp(-max(-d, 0.0) * 9.0);
      float k = clamp(tongue * (0.45 + n * 1.0), 0.0, 1.0); k = smoothstep(0.22, 0.95, k);
      c = fireRamp(k) * (1.0 + 2.2 * k); a = k; add = 0.75;
      float inside = 1.0 - smoothstep(r - 0.1, r, R); a = max(a, inside * 0.10); if (inside > 0.5 && k < 0.05) { c = vec3(1.0, 0.25, 0.05); }
    }
    else if (vType == 3) { // line ring: a = dashes, b = width share, c = turn
      float ang = atan(m.y, m.x) + vArg.z, dash = vArg.x > 0.5 ? smoothstep(0.30, 0.38, abs(fract(ang / 6.2832 * vArg.x) - 0.5)) : 1.0;
      a = band(l, 0.9, vArg.y) * (vArg.x > 0.5 ? 1.0 - dash : 1.0); add = 0.35;
    }
    else if (vType == 4) { // wind-up circle: a = progress, b = team
      float ang = atan(m.y, m.x), edge = band(l, 0.975, 0.06 * 7.5 / max(vCol.a * 0.0 + max(abs(vP.x / max(abs(vQ.x), 1e-3)), 1.0), 1.0));
      float fill = 1.0 - smoothstep(vArg.x - 0.03, vArg.x, l), front = band(l, vArg.x, 0.05) * step(l, 1.0);
      float n = floor(R * 1.0 + 9.0), k = fract((ang + uNow * 0.8) / 6.2832 * 24.0) - 0.5, y = (l - 0.88) * 12.0;
      float bead = vArg.y < 0.5 ? 1.0 - smoothstep(0.26, 0.34, length(vec2(k, y))) : 1.0 - smoothstep(0.36, 0.44, abs(k) + abs(y));
      float hatch = smoothstep(0.42, 0.5, abs(fract((m.x + m.y) * 0.9 - uNow * 0.7) - 0.5));
      a = max(max(edge, bead * 0.9), max(front * 0.8, fill * (0.16 + hatch * 0.16))) * step(l, 1.0); add = 0.35; c *= 1.0 + edge * 0.7 + front;
    }
    else if (vType == 5) { // ice lane: a = age, b = left, c = growth in m/s from the start
      float half_ = abs(vP.y / max(abs(vQ.y), 1e-3)), wide = abs(vP.x / max(abs(vQ.x), 1e-3)), grown = vArg.x * vArg.z - (m.y + half_);
      float edge = min(wide - abs(m.x), min(half_ - abs(m.y) + 0.25, grown));
      vec4 s = ice(m, edge, vArg.y, 1.0); c = s.rgb; a = s.a;
    }
    else if (vType == 6) { // ice floor
      float wide = R / max(l, 1e-3); vec4 s = ice(m, min(wide - R, vArg.x * vArg.z - R), vArg.y, 0.0); c = s.rgb; a = s.a;
    }
    else if (vType == 7) { // singularity on the grass: a = age, b = left, c = team
      float ang = atan(m.y, m.x), k = pow(max(l, 0.02), 0.55), arms = 0.5 + 0.5 * sin(ang * 4.0 + k * 13.0 + uNow * 7.0 + noise(m * 0.8) * 1.6);
      float fine = 0.5 + 0.5 * sin(ang * 9.0 + k * 26.0 + uNow * 11.0), on = smoothstep(0.0, 0.3, vArg.x);
      float light = pow(arms, 5.0) * (1.0 - l) * 1.6 + pow(fine, 9.0) * (1.0 - l) * 0.6 + exp(-R * 1.1) * 0.8;
      float dark = (1.0 - smoothstep(0.05, 0.95, l)) * 0.8;
      c = mix(vec3(0.02, 0.0, 0.05), vCol.rgb * 1.8, clamp(light, 0.0, 1.0)) ; a = max(dark, clamp(light, 0.0, 1.0)) * on; add = clamp(light, 0.0, 1.0) * 0.7;
      float ring = band(l, 0.985, 0.022); vec3 team = vArg.z < 0.5 ? vec3(0.05, 0.28, 1.0) : vec3(1.0, 0.05, 0.08);
      c = mix(c, team * 1.8, ring); a = max(a, ring * 0.9);
      a *= step(l, 1.0);
    }
    else if (vType == 8) { // scorch: a = age, b = left
      float ang = atan(m.y, m.x), n = fbm(m * 1.4 + vArg.w), ray = noise(vec2(ang * 9.0, vArg.w)) * 0.35, e = 1.0 - smoothstep(0.35 + ray, 0.62 + ray + n * 0.35, l);
      a = e * (0.55 + 0.4 * n) * smoothstep(0.0, 2.0, vArg.y); c = mix(vec3(0.012, 0.01, 0.012), vec3(0.06, 0.045, 0.03), n);
      float hot = smoothstep(0.62, 0.75, fbm(m * 3.2 + 9.0 + uNow * 0.12)) * exp(-vArg.x * 0.6) * (1.0 - l); c += fireRamp(0.5) * hot * 3.0; add = hot * 0.5;
    }
    else if (vType == 9) { // shock ring: a = progress 0..1
      float d = l - vArg.x, n = noise(vec2(atan(m.y, m.x) * 5.0, vArg.w)); a = exp(-max(-d, 0.0) * (7.0 + n * 6.0)) * (1.0 - smoothstep(0.0, 0.02, d)) * (1.0 - vArg.x * vArg.x) * step(l, 1.0); c *= 1.0 + 1.6 * a; add = 0.7;
    }
    else if (vType == 10) { // cracks: a = heat, b = reach
      vec2 v = cells(m * 0.75 + vArg.w); float ang = atan(m.y, m.x), ray = abs(fract(ang / 6.2832 * 9.0 + 0.18 * sin(R * 2.2 + vArg.w)) - 0.5) * R * 0.7;
      float line = max(1.0 - smoothstep(0.02, 0.10, v.x), 1.0 - smoothstep(0.02, 0.13, ray)) * (1.0 - smoothstep(vArg.y * 0.75, vArg.y, l));
      a = line * 0.95; c = mix(vec3(0.015, 0.012, 0.01), vCol.rgb * 2.6, vArg.x); add = vArg.x * 0.5;
    }
    else if (vType == 11) { // rune circle: a = progress
      float ang = atan(m.y, m.x) - uNow * 0.5, g = fract(ang / 6.2832 * 12.0), id = floor(ang / 6.2832 * 12.0), y = (l - 0.8) * 14.0;
      float sign_ = max(band(g, 0.5, 0.10) * step(abs(y), 1.0), band(abs(y) - abs(g - 0.5) * (1.0 + mod(id, 3.0)), 0.3, 0.22) * step(abs(g - 0.5), 0.34));
      float tri = 1e3; for (int i = 0; i < 3; i++) { float t = float(i) * 2.0944 + uNow * 0.35; vec2 n = vec2(cos(t), sin(t)); tri = min(tri, 0.31 - dot(vQ, n)); }
      a = max(max(band(l, 0.97, 0.03), band(l, 0.66, 0.02)), max(sign_, band(tri, 0.0, 0.03))); a *= step(l, 1.0) * smoothstep(0.0, 0.2, vArg.x + 0.2 - l * 0.2); add = 0.6; c *= 1.5;
      a = max(a, (1.0 - l) * 0.12);
    }
    else if (vType == 12) { // accretion disc in the air: a = radius of the dark core in m
      float ang = atan(m.y, m.x), k = l, spin = ang + uNow * (3.0 + 3.0 / max(k, 0.25));
      float n = fbm(vec2(spin * 2.2, k * 9.0)) * 0.7 + 0.3 * noise(vec2(spin * 9.0, k * 30.0)), body = smoothstep(0.22, 0.36, k) * (1.0 - smoothstep(0.55, 1.0, k));
      vec3 view = normalize(cameraPosition - (cameraPosition - vToCam - vOff)); float far = -dot(vOff, view); float off = length(vOff + view * far);
      float hide = far > 0.0 && off < vArg.x ? 0.0 : 1.0, doppler = 1.0 + 0.7 * sin(ang + 0.6);
      float heat = body * (0.35 + n) * doppler; c = mix(vCol.rgb * 1.2, vec3(1.0, 0.86, 1.0), smoothstep(0.45, 0.95, heat)) * (0.6 + 2.4 * heat); a = clamp(heat, 0.0, 1.0) * hide; add = 0.75;
    }
    else if (vType == 13) { // wind over the pitch: runs along +y
      float n = 0.0; for (int i = 0; i < 2; i++) { float k = float(i); vec2 p = vec2(m.x * (0.9 + k * 0.7) + sin(m.y * 0.35 + k) * 0.5, m.y * 0.16 - uNow * (1.6 + k)); float s = noise(p * vec2(2.0, 1.0) + k * 9.0); n = max(n, smoothstep(0.66, 0.92, s)); }
      a = n * 0.42 * vArg.x * (1.0 - smoothstep(0.75, 1.0, l)); add = 0.4;
    }
    else if (vType == 14) { // electric ground: a = progress
      float ang = atan(m.y, m.x), t = floor(uNow * 16.0), s = 0.0;
      for (int i = 0; i < 5; i++) { float k = float(i), at = k * 1.2566 + hash(vec2(k, t)) * 0.9 + (noise(vec2(R * 2.4, k * 7.0 + t)) - 0.5) * 1.1; float d = abs(sin((ang - at) * 0.5)) * 2.0 * R; s = max(s, (1.0 - smoothstep(0.0, 0.10, d)) * step(cos(ang - at), 1.1)); }
      a = s * (1.0 - smoothstep(0.5, 1.0, l)); c = mix(vCol.rgb * 1.6, vec3(2.2, 2.2, 1.9), s * s); add = 0.8; a = max(a, exp(-l * 4.0) * 0.35);
    }
    else if (vType == 15) { // lane or wall that is about to come: a = progress
      float wide = abs(vP.x / max(abs(vQ.x), 1e-3)), long_ = abs(vP.y / max(abs(vQ.y), 1e-3)), e = min(wide - abs(m.x), long_ - abs(m.y));
      float chev = smoothstep(0.35, 0.5, abs(fract(m.y * 0.8 - abs(m.x) * 0.5 - uNow * 2.0) - 0.5)); a = max(1.0 - smoothstep(0.05, 0.12, e), 0.16 + chev * 0.35 * step((m.y / long_) * 0.5 + 0.5, vArg.x)); add = 0.35;
    }
    else if (vType == 16) { a = pow(max(0.0, 1.0 - l), 2.0) * 0.8; add = 1.0; }
    else if (vType == 32) { float k = max(0.0, 1.0 - l); a = k * k * 0.75 + pow(k, 6.0) * 0.9; add = 1.0; }
    else if (vType == 33) { // star flare
      float s = max(0.0, 1.0 - abs(vQ.x) * 14.0 * abs(vQ.y) - l), k = pow(max(0.0, 1.0 - l), 3.0); a = clamp(k + pow(s, 2.0) * 0.9, 0.0, 1.0); c = mix(c, vec3(1.6), k * 0.7) * 1.7; add = 1.0;
    }
    else if (vType == 34) { // halo: a = radius share, b = width, c = wobble
      float ang = atan(vQ.y, vQ.x), r = vArg.x + vArg.z * sin(ang * 3.0 + uNow * 4.0) * 0.03; a = exp(-abs(l - r) / max(vArg.y, 0.001)) * step(l, 1.0) * (1.0 - smoothstep(0.85, 1.0, l)); c = mix(c * 1.5, vec3(2.4, 2.2, 2.6), smoothstep(0.55, 1.0, a)); add = 0.9;
    }
    else if (vType == 35) { // light column: a = heat
      float x = abs(vQ.x), n = noise(vec2(vQ.x * 3.0, vQ.y * 5.0 - uNow * 9.0)); a = (pow(max(0.0, 1.0 - x), 3.0) + pow(max(0.0, 1.0 - x * 3.0), 2.0)) * (0.7 + 0.5 * n) * (1.0 - smoothstep(0.55, 1.0, vQ.y)); c = mix(c * 1.4, vec3(2.6), pow(max(0.0, 1.0 - x * 2.4), 2.0)); add = 0.95; a = min(a, 1.0);
    }
    a *= vCol.a;
    if (a < 0.004) discard;
    gl_FragColor = vec4(c * mix(1.0, uGlow, add), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1.0 - add));
  }`;

export function createMarks(THREE, scene, { max = 48, order = 2, air = false, material = null, name = 'marks' } = {}) {
  const geometry = new THREE.InstancedBufferGeometry(), arrays = {}, attrs = {};
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geometry.setIndex([0, 2, 1, 0, 3, 2]);
  for (const key of ['aPos', 'aSize', 'aCol', 'aArg']) { arrays[key] = new Float32Array(max * 4); attrs[key] = new THREE.InstancedBufferAttribute(arrays[key], 4).setUsage(THREE.DynamicDrawUsage); geometry.setAttribute(key, attrs[key]); }
  geometry.instanceCount = 0;
  const mat = material ?? new THREE.ShaderMaterial({
    vertexShader, fragmentShader, uniforms: { uNow: { value: 0 }, uGlow: { value: 1.35 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
  });
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.frustumCulled = false; mesh.renderOrder = order; mesh.name = name; mesh.userData.noMerge = true; mesh.raycast = () => {};
  scene.add(mesh);
  const tint = new THREE.Color(), known = new Map();
  /** Colours are converted once. */
  const rgb = (v) => { if (v.isColor) return v; let c = known.get(v); if (!c) known.set(v, (c = new THREE.Color(v))); return c; };
  let n = 0;
  return {
    mesh, material: mat, rgb, air,
    begin(now) { n = 0; mat.uniforms.uNow.value = now % 1000; },
    /** size: r = half width, d = half length (0 = round). o: { yaw, a, b, c, seed, tilt, power } */
    add(type, x, y, z, r, d, color, alpha, a = 0, b = 0, c = 0, yaw = 0, seed = 0, tilt = 0, power = 1) {
      if (n >= max || alpha <= 0.003) return;
      const i = n * 4, k = rgb(color);
      arrays.aPos[i] = x; arrays.aPos[i + 1] = y; arrays.aPos[i + 2] = z; arrays.aPos[i + 3] = yaw;
      arrays.aSize[i] = r; arrays.aSize[i + 1] = d || r; arrays.aSize[i + 2] = type; arrays.aSize[i + 3] = tilt;
      arrays.aCol[i] = k.r * power; arrays.aCol[i + 1] = k.g * power; arrays.aCol[i + 2] = k.b * power; arrays.aCol[i + 3] = alpha;
      arrays.aArg[i] = a; arrays.aArg[i + 1] = b; arrays.aArg[i + 2] = c; arrays.aArg[i + 3] = seed;
      n++;
    },
    end() {
      geometry.instanceCount = n; mesh.visible = n > 0;
      if (n) for (const key in attrs) { attrs[key].clearUpdateRanges(); attrs[key].addUpdateRange(0, n * 4); attrs[key].needsUpdate = true; }
    },
    get count() { return n; }, tint,
    dispose() { mesh.removeFromParent(); geometry.dispose(); mat.dispose(); },
  };
}
