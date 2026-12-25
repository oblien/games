// The materials of the two arenas. All light that never changes is painted into maps (sky and bounce light: lm_*, sun shadows of the
// scenery: sun_*), so walls and floor need no light loop. Only the shadows of living things come from the real shadow map.
// Everything shares one set of uniforms: time, sun, dimming, closing fire, King of the Ring.
import * as THREE from 'three';
import { ARENAS } from '../data/arenas.js';
import { COMMON, LION_AIR, LION_LAND, TUSK_AIR, TUSK_LAND } from './shaders.js';

const v3 = (a) => new THREE.Vector3(...a);

/** Uniforms that every material of one arena shares by reference. */
export function createShared(arena, gain = 1) {
  const a = ARENAS[arena], sun = new THREE.Color(a.sun.color).multiplyScalar(5);
  return {
    arena,
    lights: THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
    uniforms: {
      uTime: { value: 0 }, uGain: { value: gain }, uDim: { value: 0 }, uSunDir: { value: v3(a.sun.dir).normalize() }, uSunCol: { value: new THREE.Vector3(sun.r, sun.g, sun.b) },
      uFire: { value: new THREE.Vector4(99, 0, 0, 0) }, // radius, strength, flicker
      uRing: { value: new THREE.Vector4(0, 0, 7, 0) }, uRingCol: { value: new THREE.Color(1, 1, 1) }, uNext: { value: new THREE.Vector4(0, 0, 7, 0) },
      uWind: { value: 1 }, uEyes: { value: 0 },
    },
  };
}

const VARY = 'varying vec3 vP, vN; varying vec2 vUv, vUv1; varying vec4 vC;\n';
const V_HEAD = VARY + 'uniform float uTime, uWind;\n#include <common>\n#include <shadowmap_pars_vertex>\n';
const V_END = 'vec4 worldPosition = vec4(vP, 1.0); vec3 transformedNormal = (viewMatrix * vec4(vN, 0.0)).xyz;\n#include <shadowmap_vertex>\ngl_Position = projectionMatrix * viewMatrix * worldPosition;';
const PLAIN = V_HEAD + 'attribute vec2 aUv1; attribute vec4 aCol;\nvoid main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; vN = normalize(mat3(modelMatrix) * normal); vUv = uv; vUv1 = aUv1; vC = aCol;\n' + V_END + ' }';

const F_HEAD = VARY + /* glsl */ `
  uniform vec3 uSunDir, uSunCol, uRingCol; uniform float uTime, uGain, uDim; uniform vec4 uFire, uRing, uNext;
  #define uEye cameraPosition
  #include <common>
  #include <packing>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>
  ${COMMON}
  mat3 tangents(vec3 n, vec3 p, vec2 uv){
    vec3 q0 = dFdx(p), q1 = dFdy(p); vec2 s0 = dFdx(uv), s1 = dFdy(uv);
    vec3 a = cross(q1, n), b = cross(n, q0), t = a * s0.x + b * s1.x, u = a * s0.y + b * s1.y;
    float d = max(dot(t, t), dot(u, u)), k = d == 0.0 ? 0.0 : inversesqrt(d);
    return mat3(t * k, u * k, n);
  }
  float glint(vec3 n, vec3 v, vec3 l, float rough){
    vec3 h = normalize(v + l); float a = rough * rough, a2 = a * a, nh = max(dot(n, h), 0.0), lh = max(dot(l, h), 0.0), d = nh * nh * (a2 - 1.0) + 1.0;
    return a2 / (3.14159 * d * d * max(0.1, lh * lh) * (rough * 4.0 + 2.0));
  }
  // The closing fire: warm light near the wall of flames, burnt ground behind it. Then dimming for ultimates.
  vec3 finish(vec3 c, vec3 albedo, vec3 p, vec3 n){
    if (uFire.y > 0.001) {
      float r = max(length(p.xz), 0.01), d = r - uFire.x, burnt = ss(-0.3, 1.8, d) * uFire.y, glow = exp(-abs(d) * 0.3) * uFire.y * (0.75 + 0.25 * uFire.z);
      vec3 to = normalize(vec3(p.x, 0.0, p.z) / r * (d > 0.0 ? -1.0 : 1.0) + vec3(0.0, 0.6, 0.0));
      c = mix(c, c * vec3(0.3, 0.17, 0.125), burnt * 0.88) + albedo * vec3(3.6, 1.05, 0.2) * glow * (0.25 + 0.75 * max(dot(n, to), 0.0));
    }
    c = mix(c, mix(c, lum(c) * vec3(0.7, 0.85, 1.25), 0.45) * 0.26, uDim);
    return c * uGain;
  }`;
const F_END = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';

const AIR = { tusk: TUSK_AIR, lion: LION_AIR };

/** @param {ReturnType<typeof createShared>} shared @param {{ vertex?: string, head?: string, main: string, maps?: Record<string, THREE.Texture>, uniforms?: object, options?: object }} parts */
function make(shared, { vertex = PLAIN, head = '', main, maps = {}, uniforms = {}, defines = {}, options = {}, lights = true }) {
  const own = {};
  for (const [name, texture] of Object.entries(maps)) own[name] = { value: texture };
  const samplers = Object.keys(maps).map((name) => 'uniform sampler2D ' + name + ';').join('\n');
  return new THREE.ShaderMaterial({
    lights, defines, uniforms: { ...(lights ? shared.lights : {}), ...shared.uniforms, ...own, ...uniforms }, vertexShader: vertex,
    fragmentShader: F_HEAD + samplers + head + '\nvoid main(){\n' + main + '\n' + F_END + '\n}', ...options,
  });
}

/** Sky light bends with the detail of the surface, although the map only knows the smooth one. */
const BENT = {
  tusk: 'vec3 ur(vec3 n){ return mix(vec3(1.15, 0.5, 0.3), vec3(0.82, 1.2, 2.03), n.y * 0.5 + 0.5) + vec3(0.35, 0.25, 0.15) * max(dot(n, vec3(-0.55, 0.1, -0.45)), 0.0); }',
  lion: 'vec3 ur(vec3 n){ return mix(vec3(0.62, 0.62, 0.74), vec3(0.7, 1.08, 2.05), n.y * 0.5 + 0.5) + vec3(0.52, 0.34, 0.16) * max(dot(n, vec3(-0.62, 0.05, -0.3)), 0.0); }',
};

/**
 * Walls, wood, tusks, pillars, statues, gates.
 * @param {object} o c, n, orm: textures. lm, sun: baked light (left out for things that move). dust: sand on the lowest metre. grade: colour gain. bounce: warm light from the sand. snow: snow on top. floor: least sky light. shadow: catches shadows of fighters
 */
export function atlasMaterial(shared, o) {
  const tusk = shared.arena === 'tusk', baked = !!o.lm;
  return make(shared, {
    maps: { tC: o.c, tN: o.n, tOrm: o.orm, ...(baked ? { tLm: o.lm, tSun: o.sun } : {}), ...(o.snowMap ? { tSnow: o.snowMap } : {}) },
    uniforms: { uGrade: { value: v3(o.grade ?? [1, 1, 1]) }, uLook: { value: new THREE.Vector4(o.dust ?? 0, o.bounce ?? 1, o.snow ?? 0, o.floor ?? 0) }, uTint: { value: new THREE.Vector3(...(o.tint ?? [1, 1, 1])) } },
    head: BENT[shared.arena] + 'uniform vec3 uGrade, uTint; uniform vec4 uLook;' + (o.eyes ? 'uniform float uEyes; const vec4 EYES[4] = vec4[4](' + o.eyes.map((e) => 'vec4(' + e.map((v) => v.toFixed(3)).join(',') + ')').join(',') + ');' : ''),
    main: /* glsl */ `
      vec3 g = normalize(vN); if (!gl_FrontFacing) g = -g;
      vec3 v = normalize(cameraPosition - vP), orm = texture2D(tOrm, vUv).rgb;
      vec3 a = texture2D(tC, vUv).rgb; vec4 k = vC;
      ${o.mean ? 'a = mix(vec3(' + o.mean.join(',') + '), a, k.a);' : ''}
      a *= k.rgb * 1.39 * uGrade * uTint;
      vec3 m; m.xy = (texture2D(tN, vUv).xy * 2.0 - 1.0) * vec2(1.0, -1.0); m.z = sqrt(max(1.0 - dot(m.xy, m.xy), 0.05));
      vec3 n = normalize(tangents(g, vP, vUv) * m);
      float rough = clamp(orm.g, 0.3, 1.0), metal = orm.b, ao = mix(1.0, orm.r, 0.75);
      ${tusk ? `
      if (uLook.x > 0.0) {
        float t = ss(0.95, 0.0, vP.y + (orm.r - 0.5) * 0.7) * uLook.x, top = ss(0.55, 1.0, g.y) * 0.3 * min(1.0, uLook.x * 2.0);
        float d = clamp(t * 0.62 + top, 0.0, 0.8);
        a = mix(a, vec3(0.322, 0.127, 0.028) + a * 0.35, d); metal *= 1.0 - d; rough = mix(rough, 0.95, d);
      }` : `
      if (uLook.z > 0.0) {
        float t = texture2D(tSnow, vP.xz / 1.7).b, w = texture2D(tSnow, vec2(vP.x + vP.z, vP.y) / 2.3).b;
        float s = max(ss(0.55, 0.78, n.y + (t - 0.5) * 0.5) * k.a, ss(0.75, 0.0, vP.y + (w - 0.5) * 1.3) * k.a * 0.55) * uLook.z;
        a = mix(a, vec3(0.74, 0.8, 0.9), s); metal *= 1.0 - s; rough = mix(rough, 0.85, s); n = normalize(mix(n, g, s * 0.6));
      }`}
      vec3 sky = ur(n);
      ${baked ? `
      vec3 lm = texture2D(tLm, vUv1).rgb; lm *= lm * 8.0;
      lm *= clamp(sky / ur(g), 0.45, 1.9);
      ${tusk ? 'lm *= mix(vec3(1.0), mix(vec3(0.74, 0.8, 0.98), vec3(1.95, 1.62, 1.18), ss(-0.25, 0.95, dot(n, vec3(-0.74, 0.18, 0.64)))), uLook.y);' : ''}
      lm = max(lm, sky * uLook.w);
      float sun = texture2D(tSun, vUv1).r;` : `
      vec3 lm = sky * ${tusk ? '1.05' : '0.75'};
      float sun = ${o.shade ? 'ss(-0.5, 0.5, dot(vP.xz, uSunDir.xz) * -0.028)' : '1.0'};`}
      ${o.shadow ? 'sun *= getShadowMask();' : ''}
      vec3 direct = uSunCol * max(dot(n, uSunDir), 0.0) * sun;
      vec3 c = a * (1.0 - metal * 0.8) * (direct + lm * ao) / 3.14159;
      vec3 f0 = mix(vec3(0.04), a, metal);
      c += f0 * (uSunCol * sun * glint(n, v, uSunDir, rough) * max(dot(n, uSunDir), 0.0) + lm * (0.45 + 0.55 * metal) * (1.35 - rough) * ao);
      ${o.eyes ? `
      if (uEyes > 0.001) for (int i = 0; i < 4; i++) { float d = distance(vP, EYES[i].xyz) / EYES[i].w; c += uEyes * (vec3(9.0, 3.2, 0.5) * exp(-d * d * 14.0) + a * vec3(2.4, 0.9, 0.16) * exp(-d * 1.1)); }` : ''}
      gl_FragColor = vec4(finish(c, a, vP, n), 1.0);`,
    options: { side: o.side ?? THREE.FrontSide },
  });
}

/** King of the Ring: a border you can read from everywhere, and the warning at the next place. */
const RINGS = /* glsl */ `
  vec3 crownRing(vec3 c, vec2 p, vec4 ring, vec3 tint, float warn){
    if (ring.w < 0.004) return c;
    vec2 q = p - ring.xy; float r = length(q), t = atan(q.y, q.x) / 6.2831853;
    if (r > ring.z + 2.0) return c;
    float dash = mix(ss(0.5, 0.44, abs(fract(t * 28.0 + uTime * 0.05) - 0.5)), ss(0.32, 0.26, abs(fract(t * 20.0 - uTime * 0.5) - 0.5)), warn);
    float line = ss(0.3, 0.12, abs(r - ring.z)) * dash, halo = exp(-abs(r - ring.z) * 2.6) * 0.5;
    float inside = ss(ring.z, ring.z - 0.2, r) * (0.1 + 0.16 * ss(ring.z - 3.4, ring.z, r));
    float wave = ss(0.09, 0.0, abs(fract((r / ring.z) - uTime * mix(0.22, -0.6, warn)) - 0.5) - 0.41) * inside * 0.9;
    float k = (line * 2.4 + halo + inside + wave * mix(0.5, 1.6, warn)) * ring.w;
    return c * (1.0 - min(0.75, (line * 0.75 + inside * 0.8) * ring.w)) + tint * k;
  }`;
/** Glowing cracks in the burnt ground outside the fire. */
const EMBERS = 'float outside = ss(0.2, 2.4, length(vP.xz) - uFire.x) * uFire.y; if (outside > 0.0) { float e = ss(0.6, 0.78, EMBER); c += vec3(2.6, 0.55, 0.06) * e * outside * (0.35 + 0.65 * ss(0.3, 0.7, sin(uTime * 1.3 + EMBER * 60.0 + vP.x) * 0.5 + 0.5)) * exp(-max(length(vP.xz) - uFire.x, 0.0) * 0.12); }';

/** Sand, gravel, footpaths and grass mixed by a painted mask (r grass, g gravel, b footpath). Floor UV covers 88 x 112 m. */
export function sandGround(shared, o) {
  const [r0, r1] = ARENAS.tusk.rings;
  return make(shared, {
    maps: { tDirt: o.dirt, tDirtN: o.dirtN, tDirt2: o.dirt2, tGravel: o.gravel, tGravelN: o.gravelN, tGrass: o.grass, tMask: o.mask, tLm: o.lm, tSun: o.sun, tFoot: o.foot },
    head: RINGS + /* glsl */ `
      vec2 turn(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }
      vec3 meadow(float n){ return mix(vec3(0.165, 0.235, 0.016), vec3(0.345, 0.365, 0.028), ss(0.3, 0.72, n)); }`,
    main: /* glsl */ `
      vec3 g = normalize(vN); vec2 i = vP.xz; float r = length(i);
      vec3 mask = texture2D(tMask, vUv).rgb;
      float f = texture2D(tGravelN, i / 31.0).b, p = texture2D(tDirtN, i / 13.0 + 0.37).b, b = texture2D(tDirtN, turn(i, 0.4) / vec2(41.0, 27.0)).b, k = ss(0.42, 0.58, p);
      vec2 i2 = turn(i, 2.1) / 5.7 + 0.31, foot = turn(i, 0.7) / 2.9;
      vec3 n1 = texture2D(tDirtN, i / 4.6).rgb, n2 = texture2D(tDirtN, i2).rgb, nm = mix(n1, n2, k);
      vec2 bump = nm.xy * 2.0 - 1.0; float h = nm.b;
      vec3 base = mix(texture2D(tDirt, i / 4.6).rgb, texture2D(tDirt, i2).rgb, k);
      base *= vec3(1.06, 1.13, 1.0) * mix(vec3(0.8, 0.72, 0.62), vec3(1.12, 1.1, 1.04), ss(0.36, 0.62, b));
      vec3 wide = clamp(mix(texture2D(tDirt2, turn(i, 0.35) / 9.4).rgb, texture2D(tDirt2, turn(i, 2.5) / 27.0 + 0.23).rgb, 0.5) / vec3(0.418, 0.129, 0.032), 0.25, 2.2);
      base *= mix(vec3(1.0), wide, ss(0.3, 0.62, p * 0.5 + b * 0.5) * 0.5 + 0.62);
      float rough = 0.95;
      vec3 gn = texture2D(tGravelN, i / 3.4).rgb;
      float stones = ss(0.52, 0.78, mask.g * 0.9 + (f - 0.5) * 0.35 + (gn.b - 0.5) * 0.75);
      base = mix(base, texture2D(tGravel, i / 3.4).rgb * vec3(1.1, 1.16, 1.0), stones); bump = mix(bump, gn.xy * 2.0 - 1.0, stones); h = mix(h, gn.b, stones);
      float ringD = min(abs(r - ${r0.toFixed(2)}), abs(r - ${r1.toFixed(2)})), ditch = ss(0.8, 0.42, ringD + (p - 0.5) * 0.35);
      base *= 1.0 - 0.62 * ditch;
      base *= mix(vec3(1.0), vec3(0.9, 0.85, 0.8), mask.b * 0.8);
      vec3 step1 = texture2D(tFoot, foot).rgb; float prints = ss(0.25, 0.7, mask.b + (b - 0.5) * 0.5) * (1.0 - stones) * 0.7;
      bump += (step1.xy * 2.0 - 1.0) * prints; base *= 1.0 - prints * ss(0.52, 0.3, step1.b) * 0.35;
      vec3 g1 = texture2D(tGrass, i / 2.6).rgb, g2 = texture2D(tGrass, turn(i, 1.7) / 3.3).rgb;
      float gl = lum(mix(g1, g2, ss(0.4, 0.6, p))), gk = mask.r - (h - 0.5) * 0.2 + (p - 0.5) * 0.22 + (gl / 0.19 - 1.0) * 0.12, green = ss(0.4, 0.56, gk);
      base *= 1.0 - 0.3 * ss(0.12, 0.42, gk) * (1.0 - green);
      base = mix(base, meadow(f) * clamp(gl / 0.19, 0.4, 1.7), green); bump *= 1.0 - green * 0.5;
      vec3 n = normalize(g + vec3(bump.x, 0.0, -bump.y) * 0.85);
      float ao = mix(ss(-0.15, 0.45, h) * 0.45 + 0.55, 1.0, green);
      vec3 lm = texture2D(tLm, vUv).rgb; lm = max(lm * lm * 8.0, vec3(0.62, 0.86, 1.42) * ss(1.3, 0.7, ringD) * 0.8);
      float sun = texture2D(tSun, vUv).r * getShadowMask();
      vec3 v = normalize(cameraPosition - vP), c = base * (uSunCol * max(dot(n, uSunDir), 0.0) * sun + lm * ao) / 3.14159;
      c += vec3(0.04) * uSunCol * sun * glint(n, v, uSunDir, 0.72) * (1.0 - green);
      #define EMBER p * 0.35 + n1.b * 0.65
      c = finish(c, base, vP, n);
      ${EMBERS}
      c = crownRing(c, i, uRing, uRingCol, 0.0); c = crownRing(c, i, uNext, vec3(1.0, 0.95, 0.85), 1.0);
      gl_FragColor = vec4(c, 1.0);`,
  });
}

/** Slate slabs, light stone paths, gold inlay and drifted snow, all drawn from data maps (see slate() in art/tools/world.mjs). */
export function slateGround(shared, o) {
  return make(shared, {
    maps: { tPlan: o.plan, tMask: o.mask, tSlate: o.slate, tSlateN: o.slateN, tLight: o.light, tSnow: o.snow, tLm: o.lm, tSun: o.sun },
    head: RINGS + 'const vec3 SNOWY = vec3(0.74, 0.8, 0.9);',
    main: /* glsl */ `
      vec3 g = normalize(vN); vec2 r = vP.xz, uv = (r + vec2(32.0, 50.0)) / vec2(64.0, 100.0), w = vec2(r.y, -r.x);
      vec3 o = texture2D(tPlan, uv).rgb, s = texture2D(tPlan, uv + vec2(0.00055, 0.0)).rgb, l = texture2D(tPlan, uv + vec2(0.0, 0.00036)).rgb, u = texture2D(tMask, uv).rgb;
      float inside = step(abs(r.x), 31.9) * step(abs(r.y), 49.9), id = floor(o.g * 15.0 + 0.5) / 15.0, pale = ss(0.44, 0.56, o.b), gold = ss(0.18, 0.4, u.b), flip = step(0.5, fract(id * 5.3)), one = fract(id * 17.7), two = fract(id * 31.1);
      vec3 stone = mix(texture2D(tSlate, r / 3.7).rgb, texture2D(tSlate, w / 3.3 + 0.37).rgb, flip);
      vec2 n1 = texture2D(tSlateN, r / 3.7).xy, n2 = texture2D(tSlateN, w / 3.3 + 0.37).xy;
      vec3 far = texture2D(tSnow, r / 37.0).rgb, mid = texture2D(tSnow, r / 9.0 + 0.3).rgb;
      vec3 c = mix(vec3(0.098, 0.128, 0.186), vec3(0.18, 0.196, 0.232), one) * mix(vec3(0.94, 1.0, 1.08), vec3(1.1, 1.0, 0.92), two) * mix(1.0, clamp(lum(stone) / 0.16, 0.55, 1.5), 0.42) * vec3(1.86, 1.93, 2.0);
      c *= mix(vec3(0.84, 0.88, 0.95), vec3(1.1, 1.07, 1.02), ss(0.35, 0.65, far.b)) * ((mid.b - 0.5) * 0.3 + 1.0);
      c = mix(c, texture2D(tLight, r / 3.1).rgb * mix(vec3(0.62, 0.61, 0.62), vec3(0.8, 0.75, 0.67), one) * vec3(1.0, 0.97, 0.92) * ((mid.b - 0.5) * 0.25 + 1.0), pale);
      float joint = ss(0.05, 0.16, o.r);
      c *= mix(vec3(0.2, 0.22, 0.28), vec3(1.0), joint) * (ss(0.1, 0.42, o.r) * 0.16 + 0.84);
      c = mix(c, mix(vec3(0.225, 0.12, 0.042), vec3(0.4, 0.235, 0.088), mid.b * 0.6 + one * 0.3), gold);
      vec2 bump = mix(mix(n1, n2.yx * vec2(1.0, -1.0) + vec2(0.0, 1.0), flip) * 2.0 - 1.0, vec2(0.0), 0.0) * mix(0.5, 0.3, pale) * (1.0 - gold * 0.75);
      bump += vec2(ss(0.03, 0.26, o.r) - ss(0.03, 0.26, s.r), ss(0.03, 0.26, l.r) - ss(0.03, 0.26, o.r)) * 0.55;
      float wet = u.g * ss(0.35, 0.65, mid.b * 0.5 + far.b * 0.5) * inside; c *= 1.0 - wet * 0.22;
      float rough = mix(mix(0.7, 0.76, pale), 0.42, gold) - wet * 0.25 + (1.0 - joint) * 0.2;
      vec3 fall = texture2D(tSnow, r / 2.9).rgb, fine = texture2D(tSnow, r / 0.9 + 0.2).rgb;
      float K = mix(1.0, u.r, inside), q = K * 1.25 + (fall.b - 0.5) * 0.75 + (1.0 - joint) * 0.3 * ss(0.05, 0.4, K) + ss(0.03, 0.16, vP.y) * 1.2, cover = ss(0.42, 0.66, q);
      c = mix(mix(c, SNOWY * 0.8, ss(0.1, 0.6, q) * 0.3), SNOWY * ((fine.b - 0.5) * 0.14 + 1.0) * mix(0.86, 1.0, ss(0.42, 0.95, q)), cover);
      bump = mix(bump, (fall.xy * 2.0 - 1.0) * 0.55 + (fine.xy * 2.0 - 1.0) * 0.3, cover); rough = clamp(mix(rough, 0.82, cover), 0.25, 1.0);
      vec3 n = normalize(g + vec3(bump.x, 0.0, -bump.y)), v = normalize(cameraPosition - vP);
      vec3 lm = texture2D(tLm, vUv).rgb; lm *= lm * 8.0;
      float sun = texture2D(tSun, vUv).r * getShadowMask(), ao = mix(mix(0.55, 1.0, joint), 1.0, cover);
      vec3 a = c; c = a * (uSunCol * max(dot(n, uSunDir), 0.0) * sun + lm * ao) / 3.14159;
      vec3 f0 = mix(vec3(0.04), vec3(0.75, 0.45, 0.18), gold), e = reflect(-v, n);
      float edge = pow(1.0 - max(dot(n, v), 0.0), 5.0);
      c += f0 * uSunCol * sun * min(glint(n, v, uSunDir, rough), 12.0) + (f0 + edge * 0.5) * mix(vec3(0.55, 0.62, 0.78), vec3(0.16, 0.3, 0.62), ss(0.0, 0.7, e.y)) * (1.0 - rough) * 1.3;
      c += SNOWY * uSunCol * sun * cover * step(0.985, fract(fine.b * 43.0 + fall.r * 71.0)) * ss(0.35, 0.0, abs(fract(dot(v, vec3(7.0, 5.0, 9.0)) + fine.r * 9.0) - 0.5)) * 0.25;
      #define EMBER far.b * 0.3 + mid.b * 0.3 + (1.0 - joint) * 0.45
      c = finish(c, a, vP, n);
      ${EMBERS}
      c = crownRing(c, r, uRing, uRingCol, 0.0); c = crownRing(c, r, uNext, vec3(1.0, 0.95, 0.85), 1.0);
      gl_FragColor = vec4(c, 1.0);`,
  });
}

/** Hills, rocks and trees near the arena. The same code painted the panorama behind them. */
const LAND_END = 'gl_FragColor = vec4(finish(c, c, vP, n), 1.0);';
export function tuskLand(shared, t) {
  const maps = { tDirtN: t.dirtN, tGravelN: t.gravelN, tGrass: t.grass, tCliff: t.cliff }, head = AIR.tusk + TUSK_LAND;
  const EXTRA = V_HEAD + 'attribute vec4 aCol, aExtra; varying vec4 vE;\nvoid main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; vN = normalize(mat3(modelMatrix) * normal); vUv = uv; vUv1 = uv; vC = aCol; vE = aExtra;\n' + V_END + ' }';
  return {
    hills: make(shared, { lights: false, maps: { ...maps, tLand: t.light }, head, main: 'vec3 n = normalize(vN), c = hills(vP, n, texture2D(tLand, vUv).rgb);' + LAND_END }),
    rocks: make(shared, { lights: false, maps, vertex: EXTRA, head: head + 'varying vec4 vE;', main: 'vec3 n = normalize(vN), c = rocks(vP, n, vC, vE);' + LAND_END }),
    ...trees(shared, { ...maps, tBark: t.bark }, { ...maps, tLeaves: t.leaves }, head),
  };
}
/** Instanced: aPos = place and size, aRnd = yaw, shade, -, how yellow. */
const TREE = V_HEAD + /* glsl */ `
  attribute vec4 aPos, aRnd, aCol, aExtra; varying vec4 vE;
  vec3 turned(vec3 v){ float c = cos(aRnd.x), s = sin(aRnd.x); return vec3(v.x * c + v.z * s, v.y, v.z * c - v.x * s); }
  void main(){
    vec3 l = (modelMatrix * vec4(position, 1.0)).xyz, w = turned(l) * aPos.w;
    float sway = uWind * max(l.y - 1.5, 0.0) * 0.012 * aPos.w;
    w.xz += vec2(sin(uTime * 0.9 + aRnd.x * 5.0 + w.x * 0.2), cos(uTime * 0.7 + aRnd.x * 3.0)) * sway;
    vP = w + aPos.xyz; vN = normalize(turned(normal)); vUv = uv; vUv1 = vec2(l.y, aRnd.y); vC = aRnd; vE = aExtra; EXTRA
    vec4 worldPosition = vec4(vP, 1.0); gl_Position = projectionMatrix * viewMatrix * worldPosition; }`;
const trees = (shared, bark, leaves, head) => ({
  bark: make(shared, { lights: false, maps: bark, vertex: TREE.replace('EXTRA', ''), head, main: 'vec3 n = normalize(vN), c = bark(texture2D(tBark, vUv * 0.55).rgb, vP, n, vUv1.x, vUv1.y);' + LAND_END }),
  leaves: make(shared, {
    lights: false, maps: leaves, vertex: TREE.replace('EXTRA', ''), head: head + 'varying vec4 vE;', options: { side: THREE.DoubleSide },
    main: 'vec4 t = texture2D(tLeaves, vUv); if (t.a * 1.55 < 0.5) discard; vec3 n = normalize(vN), c = leaves(t.rgb, vP, n, vE, vC.yw);' + LAND_END,
  }),
});
export function lionLand(shared, t) {
  const head = AIR.lion + LION_LAND, uniforms = { uFjell: { value: new THREE.Vector4(1 / 0.33, 0, 0, 0) } }, maps = { tFjell: t.fjell, tSnow: t.snow };
  return {
    hills: make(shared, { lights: false, maps, uniforms, head, main: 'vec3 n = normalize(vN), c = snowfield(vP);' + LAND_END }),
    fir: make(shared, { lights: false, maps, uniforms, vertex: TREE.replace('EXTRA', 'vC = aCol;'), head, options: { side: THREE.DoubleSide }, main: 'vec3 n = normalize(vN), c = fir(vC.rgb, vP, n);' + LAND_END }),
  };
}

/** Grass tufts: aPos = place and height, aRnd = yaw, shade. Light comes from the maps of the floor below. */
export function grassMaterial(shared, o) {
  return make(shared, {
    lights: false, maps: { tLm: o.lm, tSun: o.sun, tNoise: o.gravelN },
    vertex: V_HEAD + /* glsl */ `
      attribute vec4 aPos; attribute vec2 aRnd; uniform vec4 uBodies[8];
      void main(){
        float c = cos(aRnd.x), s = sin(aRnd.x); vec3 l = position * vec3(aPos.w * 0.8 + 0.12, aPos.w, aPos.w * 0.8 + 0.12), w = vec3(l.x * c + l.z * s, l.y, l.z * c - l.x * s);
        float k = uv.y * uv.y, gust = sin(uTime * 1.7 + aPos.x * 0.35 + aPos.z * 0.2) * 0.6 + sin(uTime * 3.1 + aPos.x * 0.9) * 0.3 + 0.35;
        w.x += k * gust * aPos.w * 0.3 * uWind; w.z += k * gust * aPos.w * 0.12 * uWind;
        for (int i = 0; i < 8; i++) { vec2 d = aPos.xz - uBodies[i].xy; float r = length(d) + 0.001, push = smoothstep(uBodies[i].z, 0.0, r) * uBodies[i].w; w.xz += d / r * push * k * 0.4; w.y *= 1.0 - push * 0.55; }
        vP = w + aPos.xyz; vN = normalize(vec3(normal.x * c + normal.z * s, 1.2, normal.z * c - normal.x * s)); vUv = uv; vUv1 = vec2((aPos.x + 44.0) / 88.0, (aPos.z + 56.0) / 112.0); vC = vec4(aRnd, aPos.w, 1.0);
        gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
      }`,
    head: 'uniform float uTall; vec3 meadow(float n){ return mix(vec3(0.165, 0.235, 0.016), vec3(0.345, 0.365, 0.028), ss(0.3, 0.72, n)); }',
    uniforms: { uBodies: { value: o.bodies }, uTall: { value: 1 } },
    main: /* glsl */ `
      vec3 n = normalize(vN); float t = vUv.y, f = texture2D(tNoise, vP.xz / 31.0).b;
      vec3 a = meadow(f + (vC.y - 0.5) * 0.4) * mix(vec3(0.55, 0.6, 0.4), vec3(1.7, 1.5, 1.05), t);
      vec3 lm = texture2D(tLm, vUv1).rgb; lm *= lm * 8.0; float sun = texture2D(tSun, vUv1).r;
      float through = pow(max(dot(normalize(vP - cameraPosition), uSunDir), 0.0), 3.0) * t;
      vec3 c = a * (uSunCol * sun * (max(dot(n, uSunDir), 0.0) * 0.85 + through * 0.8) + lm * (0.45 + 0.55 * t)) / 3.14159;
      gl_FragColor = vec4(finish(c, a, vP, n), 1.0);`,
    options: { side: THREE.DoubleSide },
  });
}

/** The painted panorama. Its colours are light / 1.6. */
export function panoMaterial(shared, map) {
  return make(shared, {
    lights: false, maps: { tPano: map }, options: { side: THREE.DoubleSide, depthWrite: false },
    main: `vec3 c = texture2D(tPano, vUv).rgb * 1.6; float far = ss(20.0, 9.0, uFire.x) * uFire.y;
      c = mix(c, lum(c) * vec3(1.05, 0.62, 0.45), far * 0.3);
      c = mix(c, mix(c, lum(c) * vec3(0.6, 0.8, 1.3), 0.5) * 0.17, uDim);
      gl_FragColor = vec4(c * uGain, 1.0);`,
  });
}

/** Things built in code: stands, barrels, totems. One tiled texture, colours from the vertices, real sun, shadow map if wanted. */
export function propMaterial(shared, { map, scale = 1, instanced = false, glow = false, shade = false }) {
  return make(shared, {
    maps: { tMap: map },
    vertex: V_HEAD + /* glsl */ `attribute vec4 aCol; ${glow ? 'attribute float aGlow;' : ''} varying float vGlow; ${instanced ? 'varying vec3 vTint;' : ''}
      void main(){
        mat4 m = modelMatrix; ${instanced ? 'm = m * instanceMatrix; vTint = vec3(1.0);\n#ifdef USE_INSTANCING_COLOR\nvTint = instanceColor;\n#endif' : ''}
        vP = (m * vec4(position, 1.0)).xyz; vN = normalize(mat3(m) * normal); vUv = uv; vUv1 = uv; vC = aCol; vGlow = ${glow ? 'aGlow' : '0.0'};
        ${V_END} }`,
    head: BENT[shared.arena] + 'varying float vGlow; ' + (instanced ? 'varying vec3 vTint;' : ''),
    main: `
      vec3 n = normalize(vN), v = normalize(cameraPosition - vP); if (!gl_FrontFacing) n = -n;
      vec3 a = mix(vec3(1.0), texture2D(tMap, vUv * ${scale.toFixed(2)}).rgb / vec3(0.2, 0.105, 0.05), 0.75) * vC.rgb, tint = ${instanced ? 'vTint' : 'vec3(1.0)'};
      a = mix(a, vC.rgb * tint, vC.a);
      float sun = ${shade ? 'ss(-0.35, 0.35, dot(vP.xz, uSunDir.xz) * -0.028)' : '1.0'} * getShadowMask();
      vec3 c = a * (uSunCol * max(dot(n, uSunDir), 0.0) * sun + ur(n) * ${shade ? '0.8' : '1.1'}) / 3.14159;
      c = finish(c, a, vP, n);
      c += mix(vec3(1.0, 0.42, 0.08), tint, vC.a) * vGlow * (2.2 + sin(uTime * 5.0) * 0.5);
      gl_FragColor = vec4(c, 1.0);`,
    options: { side: THREE.DoubleSide },
  });
}
export { F_HEAD, F_END, V_HEAD, V_END, make };
