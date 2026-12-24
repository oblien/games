// shopstage.js: the shop's room, drawn by the game's own renderer in place of the match while the shop is open: a dark
// hall of steel beams, a round table whose top is a blue hologram, rings and dust of light rising from it, and over it
// the weapon, the part or the finish on the counter, floating. All of it is made here; nothing is loaded.
//
// Exported API
//   createShopStage(engine, libs, opts) -> stage      libs: { mats, geo } as buildGun takes them; opts: { reduced }
//     stage.show(item)        { kind: 'gun', weapon, parts?, skin? } | { kind: 'part', weapon, id } | null
//     stage.centre(x, y)      where the middle of the table's column stands on the screen, 0..1 (the panels leave it room)
//     stage.drag(dx, dy)      turns what floats there (CSS pixels)
//     stage.burst()           something was bought: the column flares and a ring runs up it
//     stage.render(dt)        one frame to the canvas (call it instead of engine.render)
//     stage.refresh()         the baked guns came: what is on show is built again
//     stage.dispose()

import { THREE } from '../three.js';
import { buildGun, buildPart } from '../actors/guns.js';

const FLOOR = -1.62;
const TABLE = -0.74;            // the table's top
const R = 1.12;                 // its radius
const BLUE = new THREE.Color(0x2c9dff);

const FULL = /* glsl */`
in vec3 position;
out vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const PASS = /* glsl */`
in vec3 position;
in vec3 normal;
in vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat3 normalMatrix;
out vec2 vUv;
out vec3 vP;
out vec3 vN;
out vec3 vE;
void main() {
  vUv = uv;
  vP = position;
  vec4 e = modelViewMatrix * vec4(position, 1.0);
  vE = -e.xyz;
  vN = normalMatrix * normal;
  gl_Position = projectionMatrix * e;
}`;
const HEAD = /* glsl */`
precision highp float;
in vec2 vUv;
in vec3 vP;
in vec3 vN;
in vec3 vE;
uniform float uTime;
uniform float uFlare;
out vec4 outColor;
const vec3 BLUE = vec3(0.07, 0.36, 1.0);
const vec3 PALE = vec3(0.42, 0.80, 1.0);
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float line(float d, float w) { float a = fwidth(d) + 1e-5; return 1.0 - smoothstep(w, w + a * 1.5, abs(d)); }
`;
// The table's top: rings, ticks, a fan of spokes, a turning sweep and a net of fine cells.
const TOP = HEAD + /* glsl */`
void main() {
  vec2 p = vP.xz;
  float r = length(p) / ${R.toFixed(3)};
  float a = atan(p.y, p.x) / 6.2831853 + 0.5;
  float t = uTime;
  float g = 0.0;
  g += line(r - 0.97, 0.006) * 1.6 + line(r - 0.90, 0.0022) + line(r - 0.64, 0.003) + line(r - 0.36, 0.0022) + line(r - 0.14, 0.003);
  float deg = fract(a * 120.0);
  float big = step(fract(a * 12.0), 0.1);
  g += step(abs(deg - 0.5), 0.16) * smoothstep(0.905, 0.91, r) * smoothstep(0.945 + big * 0.02, 0.94 + big * 0.02, r) * 0.9;
  float b1 = fract(a + t * 0.021);
  g += step(0.64, r) * step(r, 0.685) * step(fract(b1 * 3.0), 0.42) * 0.55;
  float b2 = fract(a - t * 0.034);
  g += step(0.82, r) * step(r, 0.838) * step(fract(b2 * 5.0), 0.66) * 0.9;
  float b3 = fract(a + t * 0.05);
  g += step(0.36, r) * step(r, 0.385) * step(fract(b3 * 2.0), 0.3) * 0.9;
  float spoke = abs(fract(a * 24.0) - 0.5) * r;
  g += (1.0 - smoothstep(0.0, 0.012 + fwidth(spoke), 0.5 * r - spoke)) * step(0.36, r) * step(r, 0.9) * 0.16;
  vec2 c = abs(fract(p * 13.0) - 0.5);
  float net = 1.0 - smoothstep(0.0, 0.05 + fwidth(p.x * 13.0), 0.5 - max(c.x, c.y));
  float cell = h2(floor(p * 13.0) + floor(t * 1.4));
  g += net * 0.10 * smoothstep(0.9, 0.5, r) + step(0.955, cell) * 0.30 * step(r, 0.88);
  float sweep = fract(a - t * 0.09);
  g += pow(sweep, 7.0) * 0.32 * step(r, 0.9) * (0.3 + r);
  float wave = fract(t * 0.23);
  g += line(r - wave * 0.95, 0.004) * (1.0 - wave) * 1.1;
  float glow = exp(-r * 2.2) * 0.62 + 0.07;
  vec3 col = mix(BLUE, PALE, clamp(g * 0.55, 0.0, 1.0)) * (g * 1.9 + glow) * (1.0 + uFlare * 1.6);
  col *= smoothstep(1.0, 0.985, r);
  outColor = vec4(col + vec3(0.002, 0.005, 0.010), 1.0);
}`;
// The column of light over it.
const COLUMN = HEAD + /* glsl */`
void main() {
  float y = vUv.y;
  float a = vUv.x;
  float f = abs(dot(normalize(vN), normalize(vE)));
  float soft = f * f * (3.0 - 2.0 * f);
  float st = 0.0;
  for (int i = 0; i < 3; i++) {
    float n = 46.0 + float(i) * 37.0;
    float c = floor(a * n);
    float k = h1(c + float(i) * 91.0);
    float x = abs(fract(a * n) - 0.5);
    float up = fract(y * 0.7 - uTime * (0.05 + 0.10 * k) + k);
    st += step(0.62, k) * smoothstep(0.34, 0.0, x) * smoothstep(0.0, 0.2, up) * smoothstep(1.0, 0.35, up) * 0.33;
  }
  float scan = 0.86 + 0.14 * sin(y * 210.0 - uTime * 5.0);
  float fall = pow(clamp(1.0 - y, 0.0, 1.0), 2.1);
  float ring = uFlare > 0.001 ? exp(-pow((y - (1.0 - uFlare) * 1.15) * 13.0, 2.0)) * 1.6 : 0.0;
  float k = (0.085 + st * 0.42) * fall * scan * soft * (1.0 + uFlare * 2.0) + ring * soft * 0.5;
  outColor = vec4(mix(BLUE, PALE, st * 0.6 + ring * 0.5) * k * 1.5, 0.0);
}`;
// Rings that float about the column: arcs, dashes and ticks, each its own seed.
const RING = HEAD + /* glsl */`
uniform float uSeed;
uniform float uGain;
void main() {
  float a = vUv.x;
  float w = vUv.y;
  float n = 3.0 + floor(uSeed * 5.0);
  float arc = step(fract(a * n + uSeed), 0.35 + 0.4 * h1(uSeed * 9.0));
  float dash = step(fract(a * 180.0), 0.55);
  float body = mix(dash * step(0.35, w) * step(w, 0.65), 1.0, arc);
  float tip = smoothstep(0.02, 0.0, abs(fract(a * n + uSeed) - 0.2));
  outColor = vec4(mix(BLUE, PALE, arc * 0.6 + tip) * (body * 0.55 + tip * 1.4) * uGain * (1.0 + uFlare * 2.0), 0.0);
}`;
const HAZE = HEAD + /* glsl */`
void main() {
  vec2 p = (vUv - vec2(0.5, 0.40)) * vec2(1.9, 1.5);
  float d = length(p);
  float g = exp(-d * d * 16.0) * 0.10 + exp(-d * 4.6) * 0.06;
  g *= 0.92 + 0.08 * sin(uTime * 0.7 + vUv.x * 9.0);
  // it thins out toward the floor, so no line shows where the two meet
  g *= smoothstep(-3.1, 0.6, vP.y) * 1.15;
  vec3 c = mix(vec3(0.015, 0.10, 0.28), vec3(0.06, 0.30, 0.62), clamp(g * 3.0, 0.0, 1.0));
  outColor = vec4(c * g * 2.6 * (1.0 + uFlare * 0.8) + h2(gl_FragCoord.xy) * 0.0022, 1.0);
}`;
const FLOORS = HEAD + /* glsl */`
void main() {
  float r = length(vP.xz);
  float g = exp(-r * 0.75) * 0.26;
  vec2 q = abs(fract(vP.xz * 0.5) - 0.5);
  float seam = 1.0 - smoothstep(0.0, 0.012, 0.5 - max(q.x, q.y));
  float ring = line(r - 1.75, 0.006) * 0.5 + line(r - 2.6, 0.004) * 0.22;
  vec3 c = vec3(0.04, 0.24, 0.62) * (g * (1.0 - seam * 0.75) + ring) * (1.0 + uFlare);
  outColor = vec4(c + vec3(0.0015, 0.003, 0.006), 1.0);
}`;
const DUST_V = /* glsl */`
in vec3 position;
in vec4 seed;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uPx;
uniform float uFlare;
out float vA;
void main() {
  float life = fract(seed.x + uTime * (0.035 + seed.y * 0.075));
  float a = seed.z * 6.2831853 + uTime * (0.06 + seed.w * 0.16) + life * 1.2;
  float rr = position.x * (1.0 + life * 0.28);
  vec3 p = vec3(cos(a) * rr, ${TABLE.toFixed(2)} + life * (1.5 + seed.w * 1.2), sin(a) * rr);
  p.x += sin(uTime * 0.7 + seed.y * 40.0) * 0.03;
  vec4 e = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * e;
  gl_PointSize = uPx * (0.0035 + seed.w * seed.w * 0.013) / -e.z;
  vA = smoothstep(0.0, 0.08, life) * smoothstep(1.0, 0.45, life) * (0.35 + 0.65 * seed.y) * (1.0 + uFlare * 2.0);
}`;
const DUST_F = /* glsl */`
precision highp float;
in float vA;
out vec4 outColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float k = smoothstep(1.0, 0.0, d);
  outColor = vec4(mix(vec3(0.08, 0.42, 1.0), vec3(0.6, 0.9, 1.0), k) * k * k * vA * 1.7, 0.0);
}`;
const BRIGHT = /* glsl */`
precision highp float;
in vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uStep;
uniform float uCut;
out vec4 outColor;
vec3 s(vec2 o) { return min(texture(tSrc, vUv + o * uStep).rgb, vec3(12.0)); }
void main() {
  vec3 c = (s(vec2(-1.0, -1.0)) + s(vec2(1.0, -1.0)) + s(vec2(-1.0, 1.0)) + s(vec2(1.0, 1.0))) * 0.25;
  float l = max(c.r, max(c.g, c.b));
  outColor = vec4(c * (uCut > 0.0 ? smoothstep(uCut * 0.5, uCut * 2.0, l) : 1.0), 1.0);
}`;
const BLUR = /* glsl */`
precision highp float;
in vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uStep;
out vec4 outColor;
void main() {
  vec3 c = texture(tSrc, vUv).rgb * 0.227;
  c += (texture(tSrc, vUv + uStep * 1.3846).rgb + texture(tSrc, vUv - uStep * 1.3846).rgb) * 0.3162;
  c += (texture(tSrc, vUv + uStep * 3.2308).rgb + texture(tSrc, vUv - uStep * 3.2308).rgb) * 0.0703;
  outColor = vec4(c, 1.0);
}`;
const DEVELOP = /* glsl */`
precision highp float;
in vec2 vUv;
uniform sampler2D tSrc;
uniform sampler2D tB0;
uniform sampler2D tB1;
uniform sampler2D tB2;
uniform float uTime;
uniform float uFade;
out vec4 outColor;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 c = texture(tSrc, vUv).rgb;
  c += texture(tB0, vUv).rgb * 0.22 + texture(tB1, vUv).rgb * 0.26 + texture(tB2, vUv).rgb * 0.30;
  vec2 q = vUv - 0.5;
  c *= 1.0 - dot(q, q) * 1.15;
  c = pow(aces(c * 1.15), vec3(1.0 / 2.2));
  c += (h2(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.016;
  outColor = vec4(c * uFade, 1.0);
}`;

const rnd = (() => { let s = 7351; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();

export function createShopStage(engine, libs, opts = {}) {
  const renderer = engine.renderer;
  const still = !!opts.reduced;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(29, 1.78, 0.1, 60);
  const U = { uTime: { value: 0 }, uFlare: { value: 0 } };
  const own = [];
  const keep = (x) => { own.push(x); return x; };
  const raw = (frag, extra) => keep(new THREE.RawShaderMaterial(Object.assign({
    glslVersion: THREE.GLSL3, vertexShader: PASS, fragmentShader: frag, uniforms: Object.assign({}, U),
  }, extra)));
  const glow = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, side: THREE.DoubleSide };

  // ---- what the steel reflects: a cold room with one warm soft box
  {
    const pm = new THREE.PMREMGenerator(renderer);
    const room = new THREE.Scene();
    const bits = [];
    const add = (geo, color, k, x, y, z, side) => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: side || THREE.DoubleSide }));
      m.position.set(x, y, z);
      if (side === undefined) m.lookAt(0, 0, 0);
      room.add(m);
      bits.push(m);
    };
    add(new THREE.BoxGeometry(14, 8, 14), 0x1c2a3d, 1, 0, 0, 0, THREE.BackSide);
    add(new THREE.PlaneGeometry(5, 3), 0xfff0dc, 8, -3.2, 2.6, 4);
    add(new THREE.PlaneGeometry(2, 4), 0xdcecff, 3, 4.5, 0.5, 4);
    add(new THREE.PlaneGeometry(5, 1), 0xe6f1ff, 6, 0.5, 4, 0);
    add(new THREE.PlaneGeometry(0.8, 5), 0x7cc0ff, 9, 5, 1, -2.5);
    add(new THREE.PlaneGeometry(0.8, 5), 0x7cc0ff, 7, -5, 1, -3);
    add(new THREE.PlaneGeometry(3.4, 3.4), 0x2c9dff, 3.2, 0, -3, 0);
    const rt = pm.fromScene(room, 0.02);
    scene.environment = rt.texture;
    scene.environmentIntensity = 1.0;
    own.push(rt);
    for (const m of bits) { m.geometry.dispose(); m.material.dispose(); }
    pm.dispose();
  }
  const key = new THREE.DirectionalLight(0xfff1de, 1.5);
  key.position.set(-3, 3.2, 4.5);
  const face = new THREE.DirectionalLight(0xe8f1ff, 0);
  face.position.set(1.5, 0.6, 5);
  const rimA = new THREE.DirectionalLight(0x8cc8ff, 4);
  rimA.position.set(4, 2, -4);
  const rimB = new THREE.DirectionalLight(0x5aa8ff, 3);
  rimB.position.set(-4, 1, -3);
  const under = new THREE.PointLight(0x2c9dff, 5, 5, 1.6);
  under.position.set(0, TABLE + 0.14, 0.25);
  scene.add(face, key, rimA, rimB, under, new THREE.HemisphereLight(0x9fc6ee, 0x0a2a55, 0.5));

  // ---- the hall
  const haze = new THREE.Mesh(keep(new THREE.PlaneGeometry(40, 24)), raw(HAZE, { depthWrite: false }));
  haze.position.set(0, 1.4, -9);
  haze.renderOrder = -10;
  const floor = new THREE.Mesh(keep(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2)), raw(FLOORS));
  floor.position.y = FLOOR;
  scene.add(haze, floor);
  const steel = keep(new THREE.MeshStandardMaterial({ color: 0x05080d, roughness: 0.5, metalness: 0.8, envMapIntensity: 0.22 }));
  const strip = keep(new THREE.MeshBasicMaterial({ color: BLUE.clone().multiplyScalar(1.3) }));
  const unit = keep(new THREE.BoxGeometry(1, 1, 1));
  const beam = (x, y, z, sx, sy, sz, ry, rz, mat) => {
    const m = new THREE.Mesh(unit, mat || steel);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.rotation.set(0, ry || 0, rz || 0);
    scene.add(m);
    return m;
  };
  for (let i = 0; i < 17; i++) {
    const a = (i / 16 - 0.5) * 2.3;
    const d = 5 + (i % 3) * 1.15;
    const x = Math.sin(a) * d * 1.25;
    const z = -Math.cos(a) * d + 0.6;
    const w = 0.16 + rnd() * 0.26;
    // an upright of two flanges and a web, some leaning
    const lean = i % 4 === 1 ? (rnd() - 0.5) * 0.5 : 0;
    beam(x, 1.5, z, w, 9, 0.05, -a * 0.6, lean);
    beam(x, 1.5, z - w * 0.9, w, 9, 0.05, -a * 0.6, lean);
    beam(x, 1.5, z - w * 0.45, 0.04, 9, w * 0.9, -a * 0.6, lean);
    if (i % 4 === 2) beam(x + w * 0.62, FLOOR + 1 + rnd() * 2, z, 0.012, 0.5 + rnd() * 1.6, 0.012, 0, lean, strip);
  }
  for (let i = 0; i < 4; i++) beam(0, 2.6 + i * 0.75, -4.2 - i * 1.3, 18, 0.16, 0.2, 0, (rnd() - 0.5) * 0.07);

  // ---- the table
  const metal = keep(new THREE.MeshStandardMaterial({ color: 0x10161d, roughness: 0.34, metalness: 0.9, envMapIntensity: 0.8 }));
  const prof = [[0, FLOOR], [0.95, FLOOR], [0.9, FLOOR + 0.1], [0.52, FLOOR + 0.18], [0.46, TABLE - 0.36], [R - 0.12, TABLE - 0.19], [R + 0.06, TABLE - 0.15], [R + 0.08, TABLE - 0.02], [R + 0.03, TABLE + 0.012], [R, TABLE + 0.012], [R - 0.005, TABLE - 0.004]];
  const base = new THREE.Mesh(keep(new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 96)), metal);
  const top = new THREE.Mesh(keep(new THREE.CircleGeometry(R, 96).rotateX(-Math.PI / 2)), raw(TOP));
  top.position.y = TABLE;
  const lip = new THREE.Mesh(keep(new THREE.TorusGeometry(R + 0.085, 0.006, 8, 128).rotateX(Math.PI / 2)), strip);
  lip.position.y = TABLE - 0.085;
  const foot = new THREE.Mesh(keep(new THREE.TorusGeometry(0.93, 0.008, 8, 128).rotateX(Math.PI / 2)), strip);
  foot.position.y = FLOOR + 0.06;
  scene.add(base, top, lip, foot);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    beam(Math.cos(a) * (R - 0.02), TABLE - 0.1, Math.sin(a) * (R - 0.02), 0.2, 0.13, 0.26, -a, 0, metal);
  }

  // ---- the light over it
  const cone = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.3, 0.86, 2.3, 96, 1, true)), raw(COLUMN, Object.assign({}, glow, { side: THREE.BackSide })));
  cone.position.y = TABLE + 1.16;
  cone.renderOrder = 5;
  const inner = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.66, 0.3, 1.5, 64, 1, true)), raw(COLUMN, Object.assign({}, glow, { side: THREE.BackSide })));
  inner.position.y = TABLE + 0.76;
  inner.renderOrder = 4;
  scene.add(cone, inner);
  const rings = [[1.02, 0.02, 0.14, 0.16, 0.9], [0.8, 0.012, 0.3, -0.23, 0.7], [1.24, 0.014, 0.52, 0.09, 0.45], [1.5, 0.022, -0.2, -0.05, 0.4]].map(([r, w, y, speed, gain], i) => {
    const geo = keep(new THREE.RingGeometry(r - w, r + w, 160, 1));
    // the ring's own co-ordinates: round it and across it
    const uv = geo.attributes.uv;
    const p = geo.attributes.position;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (k % 161) / 160, (Math.hypot(p.getX(k), p.getY(k)) - (r - w)) / (2 * w));
    geo.rotateX(-Math.PI / 2);
    const mat = raw(RING, glow);
    mat.uniforms.uSeed = { value: 0.17 + i * 0.23 };
    mat.uniforms.uGain = { value: gain };
    const m = new THREE.Mesh(geo, mat);
    m.position.y = TABLE + y;
    m.renderOrder = 3;
    scene.add(m);
    return { m, speed, y };
  });
  const N = engine.quality && engine.quality.name === 'low' ? 160 : 420;
  const dust = keep(new THREE.BufferGeometry());
  {
    const pos = new Float32Array(N * 3);
    const seed = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { pos[i * 3] = Math.sqrt(rnd()) * R * 1.02; for (let k = 0; k < 4; k++) seed[i * 4 + k] = rnd(); }
    dust.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dust.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
  }
  const dustMat = keep(new THREE.RawShaderMaterial(Object.assign({ glslVersion: THREE.GLSL3, vertexShader: DUST_V, fragmentShader: DUST_F, uniforms: Object.assign({ uPx: { value: 900 } }, U) }, glow)));
  const points = new THREE.Points(dust, dustMat);
  points.frustumCulled = false;
  points.renderOrder = 6;
  scene.add(points);

  // ---- what floats
  const pivot = new THREE.Group();
  scene.add(pivot);
  const box = new THREE.Box3();
  const bit = new THREE.Box3();
  const mid = new THREE.Vector3();
  const dim = new THREE.Vector3();
  let gun = null;
  let holder = null;
  let key0 = '';
  let item = null;
  let yaw = 0;
  let pitch = 0;
  let free = 0;                  // seconds since it was last turned by hand
  let come = 1;                  // 0..1: how far the thing on show has arrived
  function drop() {
    if (holder) pivot.remove(holder);
    holder = null;
    if (gun) { try { gun.dispose(); } catch { /* geometry only */ } }
    gun = null;
  }
  function boxOf(root) {
    box.makeEmpty();
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      if (!o.isMesh || !o.visible || !o.geometry) return;
      for (let p = o.parent; p && p !== root; p = p.parent) if (!p.visible) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      box.union(bit.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));
    });
    return box;
  }
  function build(it) {
    const part = it.kind === 'part';
    gun = part ? buildPart(it.weapon, it.id, libs) : buildGun(it.weapon, it.parts || null, libs, { detail: 'fp', skin: it.skin || '' });
    if (gun.setReticle) gun.setReticle(1);
    // a small thing is lit for itself: a nearer key and a light from the front
    key.intensity = part ? 2.6 : 1.5;
    face.intensity = part ? 1.1 : 0;
    scene.environmentIntensity = part ? 1.35 : 1;
    steel.color.setHex(part ? 0x010204 : 0x05080d);
    holder = new THREE.Group();
    holder.add(gun.root);
    boxOf(gun.root);
    box.getCenter(mid);
    box.getSize(dim);
    gun.root.position.sub(mid);
    const long = Math.max(dim.z, dim.y, dim.x, 0.02);
    // a part as large as the column lets it be, whatever its real size
    const want = part ? 1.75 : 1.2 + Math.min(1.25, long * 1.45);
    holder.scale.setScalar(Math.min(want, 2.45) / Math.max(long, dim.y * (part ? 1.45 : 1.7)));
    pivot.add(holder);
  }
  function show(it) {
    const k = it ? [it.kind, it.weapon, it.id || '', (it.parts || ['*']).join('+'), it.skin || ''].join('|') : '';
    if (k === key0) return;
    const same = item && it && item.weapon === it.weapon && item.kind === it.kind && item.kind === 'gun';
    key0 = k;
    item = it;
    drop();
    if (!it) return;
    try { build(it); } catch (err) { console.warn('shop: ' + (err && err.message)); drop(); }
    if (!same) { come = still ? 1 : 0; yaw = 0; pitch = 0; free = 99; }
  }

  // ---- the picture
  const tri = keep(new THREE.BufferGeometry());
  tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const flat = (frag, uniforms) => keep(new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULL, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false }));
  const bright = flat(BRIGHT, { tSrc: { value: null }, uStep: { value: new THREE.Vector2() }, uCut: { value: 0.7 } });
  const blur = flat(BLUR, { tSrc: { value: null }, uStep: { value: new THREE.Vector2() } });
  const develop = flat(DEVELOP, { tSrc: { value: null }, tB0: { value: null }, tB1: { value: null }, tB2: { value: null }, uTime: U.uTime, uFade: { value: 0 } });
  const quad = new THREE.Mesh(tri, develop);
  quad.frustumCulled = false;
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let T = null;
  const size = new THREE.Vector2();
  function targets() {
    renderer.getDrawingBufferSize(size);
    const W = Math.max(16, size.x);
    const H = Math.max(16, size.y);
    if (T && T.W === W && T.H === H) return T;
    freeTargets();
    const rt = (w, h, o) => new THREE.WebGLRenderTarget(Math.max(2, Math.round(w)), Math.max(2, Math.round(h)), Object.assign({ type: THREE.HalfFloatType, depthBuffer: false }, o));
    T = { W, H, hdr: rt(W, H, { samples: 4, depthBuffer: true }), a: [], b: [] };
    for (let i = 0; i < 3; i++) { const s = 4 << i; T.a.push(rt(W / s, H / s)); T.b.push(rt(W / s, H / s)); }
    return T;
  }
  function freeTargets() { if (T) for (const t of [T.hdr, ...T.a, ...T.b]) t.dispose(); T = null; }
  function pass(mat, to) {
    quad.material = mat;
    renderer.setRenderTarget(to);
    renderer.render(quad, quadCam);
  }
  let cx = 0.56;
  let cy = 0.5;
  let fade = 0;
  let last = 0;
  const prevClear = new THREE.Color();

  function render(dt) {
    const now = performance.now();
    if (now - last > 400) fade = 0;       // just opened: it comes up out of the dark
    last = now;
    const step = Math.min(0.05, Math.max(0, dt || 0));
    if (!still) U.uTime.value += step;
    const t = U.uTime.value;
    fade = Math.min(1, fade + step * 2.6);
    U.uFlare.value = Math.max(0, U.uFlare.value - step * 0.85);
    come = Math.min(1, come + step * 2.4);
    free += step;
    const e = 1 - Math.pow(1 - come, 3);
    // it hangs three-quarter on, swaying; turned by hand it keeps its place a while, then goes back
    if (free > 4) { yaw *= Math.exp(-step * 1.6); pitch *= Math.exp(-step * 1.6); }
    const sway = still ? 0 : Math.sin(t * 0.42) * 0.3;
    if (holder) {
      const part = item && item.kind === 'part';
      holder.rotation.set(0.1 + pitch, (part ? 0.72 : 0.62) + sway + yaw + (1 - e) * 1.1, 0.07 + (still ? 0 : Math.sin(t * 0.9) * 0.012), 'YXZ');
      pivot.position.y = 0.12 + (still ? 0 : Math.sin(t * 1.1) * 0.018) - (1 - e) * 0.16;
      pivot.scale.setScalar(0.82 + 0.18 * e);
    }
    under.intensity = 5 + U.uFlare.value * 16 + (1 - e) * 6;
    rings.forEach((r, i) => { r.m.rotation.y += step * r.speed * (still ? 0 : 1); r.m.position.y = TABLE + r.y + (still ? 0 : Math.sin(t * 0.6 + i * 1.9) * 0.014); });

    const tg = targets();
    const aspect = tg.W / tg.H;
    camera.aspect = aspect;
    // a narrow window stands further back
    const back = 5.2 * Math.max(1, 1.5 / aspect);
    camera.position.set(0, 0.55, back);
    camera.lookAt(0, -0.14, 0);
    camera.setViewOffset(tg.W, tg.H, (0.5 - cx) * tg.W, (0.5 - cy) * tg.H, tg.W, tg.H);
    camera.updateProjectionMatrix();
    dustMat.uniforms.uPx.value = tg.H * 1.95;

    const target = renderer.getRenderTarget();
    const auto = renderer.autoClear;
    const alpha = renderer.getClearAlpha();
    renderer.getClearColor(prevClear);
    renderer.autoClear = false;
    renderer.setClearColor(0x010204, 1);
    renderer.setRenderTarget(tg.hdr);
    renderer.clear(true, true, false);
    renderer.render(scene, camera);
    let src = tg.hdr;
    for (let i = 0; i < 3; i++) {
      bright.uniforms.tSrc.value = src.texture;
      bright.uniforms.uStep.value.set(1 / src.width, 1 / src.height);
      bright.uniforms.uCut.value = i === 0 ? 0.7 : 0;
      pass(bright, tg.a[i]);
      for (let k = 0; k < 2; k++) {
        blur.uniforms.tSrc.value = tg.a[i].texture;
        blur.uniforms.uStep.value.set(1 / tg.a[i].width, 0);
        pass(blur, tg.b[i]);
        blur.uniforms.tSrc.value = tg.b[i].texture;
        blur.uniforms.uStep.value.set(0, 1 / tg.a[i].height);
        pass(blur, tg.a[i]);
      }
      src = tg.a[i];
    }
    develop.uniforms.tSrc.value = tg.hdr.texture;
    develop.uniforms.tB0.value = tg.a[0].texture;
    develop.uniforms.tB1.value = tg.a[1].texture;
    develop.uniforms.tB2.value = tg.a[2].texture;
    develop.uniforms.uFade.value = fade;
    pass(develop, null);
    renderer.setRenderTarget(target);
    renderer.setClearColor(prevClear, alpha);
    renderer.autoClear = auto;
  }

  return {
    show,
    centre(x, y) { cx = x; cy = y; },
    drag(dx, dy) {
      yaw += dx * 0.009;
      pitch = Math.max(-0.7, Math.min(0.8, pitch + (dy || 0) * 0.005));
      free = 0;
    },
    burst() { U.uFlare.value = 1; },
    render,
    // the shop is closed: its pictures' memory goes back
    rest() { drop(); freeTargets(); item = null; key0 = ''; fade = 0; },
    refresh() { if (item) { const it = item; key0 = ''; item = null; show(it); } },
    get shown() { return item; },
    get size() { return [dim.x, dim.y, dim.z]; },
    dispose() {
      drop();
      freeTargets();
      for (const x of own) x.dispose();
    },
  };
}
