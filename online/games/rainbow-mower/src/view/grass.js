// The lawn: the heart of the game. OWNER: world.
// One state texture (world/state.js) says who owns a cell and since when. Tufts, ground and flowers read it in their shaders, so a cut,
// a claimed loop or a painted bomb only changes a few bytes. All tufts in view are at most three draw calls: tiles of 8 x 8 cells are
// picked per frame, near ones with many blades, far ones with few.
import * as THREE from 'three';
import { TURF } from '../tune.js';
import { LawnState, clockOf } from './world/state.js';
import { marksTexture } from './world/patterns.js';
import { DAYLIGHT, LAWN_GLSL, lawnUniforms, TUFT_JITTER } from './world/shade.js';
import { bakePaint, bakeFixed } from './world/paint.js';
import { planScenery } from './world/plan.js';
import { themeOf } from './world/themes.js';
import { createLawnFx } from './world/lawnfx.js';

export const TILE = 8; // cells
const TILE_M = TILE / 2, MAX_TILES = 620;

/** blades: per tuft, segments: per blade, px: used while one metre is at least this many CSS pixels wide. */
export const DETAIL = {
  low: [{ blades: 3, segments: 2, px: 26 }, { blades: 3, segments: 1, px: 13 }, { blades: 2, segments: 1, px: 0 }],
  medium: [{ blades: 5, segments: 2, px: 30 }, { blades: 4, segments: 2, px: 14.5 }, { blades: 3, segments: 1, px: 0 }],
  high: [{ blades: 7, segments: 3, px: 25 }, { blades: 6, segments: 2, px: 13 }, { blades: 4, segments: 1, px: 0 }],
};

const TUFT_VERT = /* glsl */ `
${DAYLIGHT}
${LAWN_GLSL}
attribute vec4 aBlade; // 0 at the root .. 1 at the tip, random, shade, number of the blade
attribute vec2 aTile;  // first cell of the tile
attribute vec2 aCell;  // cell in the tile
uniform vec4 uLod;     // blades here, blades of the next coarser level, pixels per metre where it starts and where it ends
uniform float uPixels;
uniform vec3 uWind;
uniform vec3 uSun;
varying vec3 vColor;
varying vec3 vMark;
varying vec3 vUvw;
varying vec2 vInk; // pattern, fog

void main() {
  ivec2 c = ivec2(aTile + aCell + 0.5);
  vec4 fix = inField(c) ? texelFetch(uFixed, c, 0) : vec4(0.0);
  if (fix.r < 0.001) { gl_Position = vec4(0.0, 0.0, 3.0, 1.0); return; } // nothing grows here
  vec4 dice = texelFetch(uDice, (c + ivec2(c.y >> 6, c.x >> 6) * 17) & 63, 0);
  vec2 root = (vec2(c) + 0.5 + (dice.xy - 0.5) * ${TUFT_JITTER.toFixed(2)}) * 0.5 - uField.zw;
  Look o = lookAt(c, root, dice.w);
  if (o.tall < 0.02) { gl_Position = vec4(0.0, 0.0, 3.0, 1.0); return; } // under lava or ice
  float t = aBlade.x;

  // Extra blades shrink away with the distance, so nobody sees where a coarser tile starts.
  float px = uPixels / distance(cameraPosition, vec3(root.x, 0.0, root.y));
  float keep = clamp(mix(uLod.y, uLod.x, clamp((px - uLod.w) / uLod.z, 0.0, 1.0)) - aBlade.w, 0.0, 1.0);
  float tall = o.tall * (0.82 + 0.36 * fract(dice.x * 7.31 + dice.y * 3.17));
  float angle = dice.z * 6.2832, ca = cos(angle), sa = sin(angle);
  float wide = mix(0.84, 1.06, clamp(tall * 1.8, 0.0, 1.0)) * (0.9 + dice.w * 0.32) * keep;
  vec3 p = position;
  p.xz = mat2(ca, sa, -sa, ca) * p.xz * wide;
  p.y *= tall * keep;
  vec3 world = vec3(root.x + p.x, p.y, root.y + p.z);
  float bend = t * t * tall;

  // Wind: two crossing gusts, a slow swell, a little flutter of every blade.
  float gust = sin(dot(root, vec2(0.19, 0.11)) + uTime * 1.3) * 0.6 + sin(dot(root, vec2(-0.13, 0.31)) + uTime * 2.0 + 1.7) * 0.4;
  float swell = sin(dot(root, uWind.xy) * 0.075 - uTime * 0.85);
  float wind = (0.2 + 0.2 * gust + 0.15 * swell) * uWind.z;
  float flutter = sin(uTime * 5.3 + dice.w * 40.0 + aBlade.y * 17.0) * uWind.z;
  world.xz += uWind.xy * wind * bend + vec2(flutter, -flutter) * 0.024 * bend;
  world.y -= wind * wind * 0.3 * bend;

  // Saws comb the grass forward and aside.
  for (int i = 0; i < 8; i++) {
    vec4 a = uMowA[i], b = uMowB[i];
    vec2 d = root - a.xy;
    if (b.y <= 0.0 || b.z > 0.7 || dot(d, d) > 30.0) continue;
    vec2 k = vec2(dot(d, vec2(a.w, -a.z)) / (b.x + 0.55), (dot(d, a.zw) - 0.8) / 1.75);
    float push = (1.0 - smoothstep(0.5, 1.9, dot(k, k))) * b.y;
    world.xz += (normalize(d + vec2(1e-3)) * 0.6 + a.zw * 0.3) * push * bend * 1.15;
    world.y -= push * 0.32 * t * tall;
  }
  // Rings: bombs, loops, upgrades.
  float lit = 0.0;
  vec3 litBy = vec3(1.0);
  for (int i = 0; i < 4; i++) {
    vec4 g = uRings[i];
    if (g.w < 0.002) continue;
    vec2 d = root - g.xy;
    float rd = (length(d) - g.z) * 0.75, ring = exp(-rd * rd) * g.w;
    world.xz += normalize(d + vec2(1e-3)) * ring * 0.95 * bend;
    world.y -= ring * 0.2 * t * tall;
    if (ring > lit) { lit = ring; litBy = uRingTint[i]; }
  }
  if (o.hit > 0.01) world.xz += vec2(sin(uTime * 83.0 + dice.w * 50.0), cos(uTime * 71.0 + dice.w * 33.0)) * o.hit * 0.13 * t;

  vec3 n = normalize(vec3(mat2(ca, sa, -sa, ca) * normal.xz, normal.y).xzy);
  vec3 col = mix(o.low, o.high, smoothstep(0.0, 0.92, t));
  float light = mix(0.83, 1.12, abs(dot(n, uSun))) * aBlade.z * mix(0.93, 1.07, dice.w);
  light *= mix(1.0, 0.86 + 0.28 * fix.b, o.grown);
  col *= light * mix(mix(vec3(1.03, 0.98, 0.93), vec3(0.96, 1.0, 1.05), fix.b), vec3(1.0), 0.4);
  col += o.high * max(gust, 0.0) * 0.1 * t * o.grown * uWind.z;
  if (o.gold > 0.0) {
    float spark = pow(max(0.0, sin(uTime * (2.0 + dice.x * 3.0) + aBlade.y * 40.0 + dice.y * 50.0)), 36.0);
    col += vec3(1.0, 0.94, 0.7) * spark * o.gold * t * 1.5;
  }
  col = mix(col, vec3(1.0), clamp(o.white * (0.4 + 0.6 * t), 0.0, 1.0));
  col = mix(col, litBy, clamp(lit * 0.6 * (0.35 + 0.65 * t), 0.0, 0.85));
  float dark = max(mowerShade(world.xz), fix.g * (1.0 - 0.45 * t * tall));
  vColor = daylight(col, world.xz, dark);
  vMark = daylight(mix(o.mark * light, vec3(1.0), o.white * 0.5), world.xz, dark);
  if (uGapOn.w > 0.01) { // drive here and the ring is closed
    float show = gapAt(root) * uGapOn.w;
    vColor = mix(vColor, uGapOn.rgb, show * (0.45 + 0.55 * t)); vMark = mix(vMark, uGapOn.rgb, show);
  }
  vUvw = vec3(o.uvw.xy + (world.xz - root) * (o.uvw.z > 7.5 ? 0.2857 : 0.42), o.uvw.z);
  vInk = vec2(o.ink, fogAt(world));
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;
const TUFT_FRAG = /* glsl */ `
precision highp sampler2DArray;
uniform vec3 uFogColor;
uniform sampler2DArray uPatterns;
varying vec3 vColor;
varying vec3 vMark;
varying vec3 vUvw;
varying vec2 vInk;
void main() {
  vec3 col = vColor;
  if (vInk.x > 0.004) col = mix(col, vMark, texture(uPatterns, vec3(vUvw.xy, floor(vUvw.z + 0.5))).r * vInk.x);
  gl_FragColor = vec4(mix(col, uFogColor, vInk.y), 1.0);
  #include <colorspace_fragment>
}
`;
const GROUND_VERT = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;
const GROUND_FRAG = /* glsl */ `
${DAYLIGHT}
${LAWN_GLSL}
uniform sampler2D uPaint;
uniform sampler2D uShade;
uniform vec4 uRect;
uniform float uKind; // 1 frost: glittering snow, 2 volcano: glowing cracks
varying vec3 vWorld;

float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
}
/** Metres outside of the rectangle around the arena. */
float outside(vec2 p) { return length(max(abs(p) - uField.zw, 0.0)); }
void main() {
  vec2 p = vWorld.xz, uv = clamp((p - uRect.xy) / uRect.zw, 0.004, 0.996);
  vec4 paint = texture2D(uPaint, uv);
  vec2 dim = texture2D(uShade, uv).rg;
  vec3 col = paint.rgb;
  float soft = vnoise(p * 0.28), fine = vnoise(p * 1.7);
  if (paint.a > 0.01) {
    // The border between two gardens is a little frayed, like the tufts above it.
    vec2 q = p + (vec2(vnoise(p * 2.7), vnoise(p * 2.7 + 17.0)) - 0.5) * 0.5;
    ivec2 c = clamp(cellAt(q), ivec2(0), ivec2(uField.xy) - 1);
    if (texelFetch(uFixed, c, 0).r > 0.001) {
      Look o = lookAt(c, p, 0.35);
      vec3 g = mix(mix(o.low, o.high, 0.35), o.low * 0.6, o.grown);
      if (o.ink > 0.004) g = mix(g, o.mark, texture(uPatterns, o.uvw).r * o.ink * (1.0 - o.grown * 0.7));
      col = mix(col, mix(g, vec3(1.0), o.white * 0.6), paint.a);
    }
  }
  col *= 0.93 + 0.09 * soft + 0.05 * fine;
  float glow = dim.g;
  if (uKind > 1.5 && paint.a < 0.5) {
    float crack = 1.0 - smoothstep(0.0, 0.03 + 0.03 * fine, abs(vnoise(p * 0.21 + 3.0) - 0.5));
    glow = max(glow, crack * smoothstep(0.42, 0.62, vnoise(p * 0.09)) * (1.0 - paint.a) * 0.95);
  }
  if (uKind > 0.5 && uKind < 1.5) col += step(0.985, hash21(floor(p * 5.0))) * (0.5 + 0.5 * sin(uTime * 2.0 + p.x * 9.0 + p.y * 5.0)) * 0.35 * (1.0 - paint.a);
  col = daylight(col, p, max(dim.r, mowerShade(p)));
  col *= mix(vec3(1.0), vec3(0.5, 0.5, 0.78), uEvening * (1.0 - paint.a) * (0.25 + 0.75 * smoothstep(0.0, 6.0, outside(p))));
  if (glow > 0.01) {
    float heat = 0.6 + 0.4 * vnoise(p * 1.1 + vec2(uTime * 0.25, -uTime * 0.18));
    col = mix(col, mix(vec3(1.0, 0.2, 0.02), vec3(1.0, 0.72, 0.16), heat * heat), glow);
  }
  gl_FragColor = vec4(mix(col, uFogColor, fogAt(vWorld)), 1.0);
  #include <colorspace_fragment>
}
`;
const FLOWER_VERT = /* glsl */ `
${DAYLIGHT}
${LAWN_GLSL}
attribute vec3 aPart;  // height 0..1, 1 petal, 1 heart of the flower
attribute vec4 aPlace; // x, z, angle, size
attribute vec3 aHue;
uniform vec3 uWind;
varying vec3 vColor;
varying float vFog;
void main() {
  ivec2 c = cellAt(aPlace.xy);
  Look o = lookAt(c, aPlace.xy, aPlace.w);
  int own = int(texelFetch(uState, c, 0).r * 255.0 + 0.5) & 15;
  float open = smoothstep(0.32, 0.55, o.tall) * (own == 9 ? 0.0 : 1.0);
  #ifndef GARDEN
  open *= smoothstep(0.6, 1.0, o.grown);
  #else
  open *= own == 0 ? 1.0 : 0.0;
  #endif
  if (open < 0.02) { gl_Position = vec4(0.0, 0.0, 3.0, 1.0); return; }
  float ca = cos(aPlace.z), sa = sin(aPlace.z), size = (0.8 + 0.45 * aPlace.w) * open;
  vec3 p = position;
  p.xz = mat2(ca, sa, -sa, ca) * p.xz * size * (own == 0 ? 1.0 : 0.85);
  float top = o.tall * 1.04 + 0.03;
  p.y = aPart.x * top + p.y * size;
  float gust = 0.2 + 0.2 * sin(dot(aPlace.xy, vec2(0.19, 0.11)) + uTime * 1.3) + 0.1 * sin(uTime * 3.1 + aPlace.w * 40.0);
  vec3 world = vec3(aPlace.x + p.x, p.y, aPlace.y + p.z);
  world.xz += uWind.xy * uWind.z * gust * aPart.x * 0.55 * top;
  for (int i = 0; i < 8; i++) {
    vec2 d = aPlace.xy - uMowA[i].xy;
    float push = (1.0 - smoothstep(0.6, 2.2, length(d - uMowA[i].zw * 0.8))) * uMowB[i].y;
    world.xz += normalize(d + vec2(1e-3)) * push * 0.5 * aPart.x * top;
  }
  vec3 petal = own == 0 ? aHue : mix(uTips[own], vec3(1.0), 0.72);
  vec3 col = mix(vec3(0.05, 0.32, 0.08), petal * (0.86 + 0.2 * aPart.y), aPart.y);
  col = mix(col, own == 0 ? vec3(1.0, 0.72, 0.08) : uRoots[own], aPart.z);
  vColor = daylight(col, world.xz, mowerShade(world.xz) * 0.8);
  vFog = fogAt(world);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;
const PLAIN_FRAG = /* glsl */ `
uniform vec3 uFogColor;
varying vec3 vColor;
varying float vFog;
void main() {
  gl_FragColor = vec4(mix(vColor, uFogColor, vFog), 1.0);
  #include <colorspace_fragment>
}
`;

function mulberry(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 1831565813) >>> 0;
    let e = t;
    e = Math.imul(e ^ (e >>> 15), e | 1);
    e ^= e + Math.imul(e ^ (e >>> 7), e | 61);
    return ((e ^ (e >>> 14)) >>> 0) / 4294967296;
  };
}
/** One tuft, 1 m tall: blades that lean outwards and taper to a point. The first blades are the same at every level of detail. */
export function tuftGeometry(blades, segments, seed = 11) {
  const position = [], normal = [], blade = [], index = [], GOLDEN_ANGLE = 2.39996;
  for (let n = 0; n < blades; n++) {
    const r = mulberry(seed + n * 101), a = n * GOLDEN_ANGLE + r() * 0.5, lean = n === 0 ? 0.12 : 0.22 + r() * 0.4, high = n === 0 ? 1.1 : 0.78 + r() * 0.3;
    const wide = (0.3 + r() * 0.1) * [1.35, 1.35, 1.35, 1.2, 1.08, 0.98, 0.92, 0.88][Math.min(7, blades)], foot = n === 0 ? 0.02 : 0.04 + r() * 0.13, shade = 0.86 + r() * 0.24, random = r();
    const h = Math.cos(a), g = Math.sin(a), first = position.length / 3;
    for (let s = 0; s <= segments; s++) {
      const t = s / segments, out = foot + lean * high * t ** 1.7, y = high * (t - 0.1 * lean * t * t), half = 0.5 * wide * (1 - t ** 1.7) * (0.82 + 0.5 * Math.min(1, t * 3) * (1 - t));
      const slope = lean * high * 1.7 * Math.max(t, 1e-3) ** 0.7, up = high * (1 - 0.2 * lean * t), l = Math.hypot(slope, up), nx = (-h * up) / l, ny = slope / l, nz = (-g * up) / l;
      for (const side of s < segments ? [-1, 1] : [0]) {
        position.push(h * out - side * g * half, y, g * out + side * h * half);
        normal.push(nx, ny, nz);
        blade.push(t, random, shade, n);
      }
    }
    for (let s = 0; s < segments - 1; s++) { const k = first + s * 2; index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const k = first + (segments - 1) * 2;
    index.push(k, k + 1, k + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('aBlade', new THREE.Float32BufferAttribute(blade, 4));
  g.setIndex(index);
  return g;
}
/** A stem and a head of five petals that looks up at the camera. */
function flowerGeometry() {
  const position = [], part = [], index = [];
  const v = (x, y, z, h, petal, heart) => (position.push(x, y, z), part.push(h, petal, heart), position.length / 3 - 1);
  const a = v(-0.025, 0, 0, 0, 0, 0), b = v(0.025, 0, 0, 0, 0, 0), c = v(0, 0, 0, 1, 0, 0);
  index.push(a, b, c);
  for (let k = 0; k < 5; k++) {
    const t = (k / 5) * Math.PI * 2, at = (r, off, y) => [Math.cos(t + off) * r, y + Math.sin(t + off) * -r * 0.35, Math.sin(t + off) * r];
    const m = v(...at(0.03, 0, 0.02), 1, 0.75, 0), l = v(...at(0.17, -0.52, 0.05), 1, 0.95, 0), r = v(...at(0.17, 0.52, 0.05), 1, 0.95, 0), o = v(...at(0.21, 0, 0.03), 1, 1.1, 0);
    index.push(m, l, o, m, o, r);
  }
  const heart = [0, 1, 2, 3, 4].map((k) => v(Math.cos(k * 1.2566) * 0.07, 0.075 + Math.sin(k * 1.2566) * -0.024, Math.sin(k * 1.2566) * 0.07, 1, 0.6, 1));
  for (let k = 1; k < 4; k++) index.push(heart[0], heart[k], heart[k + 1]);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 3));
  g.setIndex(index);
  return g;
}

/** @param {import('./index.js').Stage3D} stage @returns {import('./index.js').Part} */
export function createGrass(stage) {
  const { scene, gfx, uniforms, camera, settings } = stage;
  const own = {
    ...lawnUniforms(), uPixels: { value: 1000 }, uPaint: { value: null }, uShade: { value: null }, uRect: { value: new THREE.Vector4(-50, -50, 100, 100) }, uKind: { value: 0 },
  };
  own.uPatterns.value = marksTexture();
  uniforms.uRegrow.value = TURF.regrow;
  const shared = { ...uniforms, ...own };

  const cells = new Uint8Array(MAX_TILES * TILE * TILE * 2);
  for (let i = 0; i < cells.length / 2; i++) (cells[i * 2] = i % TILE), (cells[i * 2 + 1] = Math.floor(i / TILE) % TILE);
  const cellAttribute = new THREE.InstancedBufferAttribute(cells, 2);
  const programs = { versus: {}, garden: { GARDEN: 1 } };
  const levels = [0, 1, 2].map((n) => {
    const geometry = new THREE.InstancedBufferGeometry(), tiles = new THREE.InstancedBufferAttribute(new Float32Array(MAX_TILES * 2), 2, false, TILE * TILE);
    tiles.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aCell', cellAttribute);
    geometry.setAttribute('aTile', tiles);
    geometry.instanceCount = 0;
    const uLod = { value: new THREE.Vector4(3, 3, 1, 0) };
    const material = new THREE.ShaderMaterial({ name: 'Grass', uniforms: { ...shared, uLod }, vertexShader: TUFT_VERT, fragmentShader: TUFT_FRAG, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    mesh.renderOrder = -2 + n * 0.1; // before the ground, near tiles first: hidden ground costs nothing
    scene.add(mesh);
    return { geometry, tiles, material, mesh, uLod, tuft: null, count: 0, px: 0 };
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ name: 'Ground', uniforms: shared, vertexShader: GROUND_VERT, fragmentShader: GROUND_FRAG, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
  ground.frustumCulled = false;
  ground.matrixAutoUpdate = false;
  ground.renderOrder = -1;
  const flowerGeo = flowerGeometry(), flowers = new THREE.Mesh(flowerGeo, new THREE.ShaderMaterial({ name: 'Flowers', uniforms: shared, vertexShader: FLOWER_VERT, fragmentShader: PLAIN_FRAG, side: THREE.DoubleSide }));
  flowers.frustumCulled = false;
  flowers.matrixAutoUpdate = false;
  flowers.renderOrder = -1.5;
  scene.add(ground, flowers);
  const fx = createLawnFx(stage, own);

  let state = null, source = null, target = null, fixed = null, paintMap = null, shadeMap = null, tiles = [], detail = '', mode = '', arena = null, bloomShare = 1, known = 0;
  const frustum = new THREE.Frustum(), view = new THREE.Matrix4(), box = new THREE.Box3(), region = new THREE.Box2(), at = new THREE.Vector2();

  function setDetail(name) {
    if (detail === name) return;
    detail = name;
    const list = DETAIL[name];
    levels.forEach((l, n) => {
      l.tuft?.dispose();
      l.tuft = tuftGeometry(list[n].blades, list[n].segments);
      for (const key of ['position', 'normal', 'aBlade']) l.geometry.setAttribute(key, l.tuft.attributes[key]);
      l.geometry.setIndex(l.tuft.index);
      l.px = list[n].px;
      const next = list[n + 1] ?? list[n];
      l.uLod.value.set(list[n].blades, next.blades, Math.max(0.5, l.px * 0.35), l.px); // fades over the first 35 % of the range
    });
  }
  function setMode(name) {
    if (mode === name) return;
    mode = name;
    for (const m of [...levels.map((l) => l.material), ground.material, flowers.material]) (m.defines = { ...programs[name] }), (m.needsUpdate = true);
  }
  const texture = (data, w, h, format = THREE.RGBAFormat, srgb = false, linear = true) => {
    const t = new THREE.DataTexture(data, w, h, format);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    if (linear) t.magFilter = t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  };
  const drop = () => { for (const t of [target, fixed, paintMap, shadeMap]) t?.dispose(); };

  function plant() {
    // Wild flowers: a few hundred cells of the arena, the same ones on every device.
    const r = mulberry(arena.N), hues = themeOf(arena).bloom.map((c) => new THREE.Color(c)), place = [], hue = [], wanted = Math.min(900, Math.round(arena.mowable * 0.034 * bloomShare));
    for (let tries = 0; place.length < wanted * 4 && tries < wanted * 6; tries++) {
      const x = (r() - 0.5) * arena.w, z = (r() - 0.5) * arena.h, clump = 1 + Math.floor(r() * 4), c = hues[Math.floor(r() * hues.length)];
      for (let k = 0; k < clump; k++) {
        const px = x + (r() - 0.5) * 1.8, pz = z + (r() - 0.5) * 1.8, i = Math.floor((px + arena.w / 2) * 2), j = Math.floor((pz + arena.h / 2) * 2);
        if (i < 0 || j < 0 || i >= arena.W || j >= arena.H || !arena.grass[j * arena.W + i]) continue;
        place.push(px, pz, r() * 6.28, r());
        hue.push(c.r, c.g, c.b);
      }
    }
    flowerGeo.setAttribute('aPlace', new THREE.InstancedBufferAttribute(new Float32Array(place), 4));
    flowerGeo.setAttribute('aHue', new THREE.InstancedBufferAttribute(new Float32Array(hue), 3));
    flowerGeo.instanceCount = place.length / 4;
    delete flowerGeo._maxInstanceCount;
    flowers.visible = place.length > 0;
  }
  function porches(f) {
    const homes = f.mode === 'rumble' || f.mode === 'feud' ? f.shared.world?.homes ?? [] : [];
    known = homes.length;
    own.uHomes.value.forEach((h, i) => (homes[i] ? h.set(homes[i][0], homes[i][1], homes[i][2], TURF.home) : h.set(0, 0, -1, 3)));
  }
  function pick() {
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const pixels = (own.uPixels.value = gfx.height / (2 * Math.tan((camera.fov * Math.PI) / 360))), eye = camera.position;
    for (const l of levels) l.count = 0;
    for (const t of tiles) {
      box.min.set(t.x - 0.7, 0, t.z - 0.7);
      box.max.set(t.x + TILE_M + 0.7, 1.5, t.z + TILE_M + 0.7);
      if (!frustum.intersectsBox(box)) continue;
      const px = pixels / Math.hypot(t.x + TILE_M / 2 - eye.x, eye.y, t.z + TILE_M / 2 - eye.z), l = px >= levels[0].px ? levels[0] : px >= levels[1].px ? levels[1] : levels[2];
      l.tiles.array[l.count * 2] = t.i;
      l.tiles.array[l.count * 2 + 1] = t.j;
      l.count++;
    }
    for (const l of levels) {
      l.geometry.instanceCount = l.count * TILE * TILE;
      l.mesh.visible = l.count > 0;
      l.tiles.clearUpdateRanges();
      l.tiles.addUpdateRange(0, l.count * 2);
      l.tiles.needsUpdate = true;
    }
  }
  function upload() {
    const bands = state.bands();
    if (!bands) return;
    if (!gfx.renderer?.copyTextureToTexture || bands.reduce((n, [a, b]) => n + b - a, 0) > state.H * 0.7) return void (target.needsUpdate = true);
    for (const [first, end] of bands) gfx.renderer.copyTextureToTexture(source, target, region.set(at.set(0, first), region.max.set(state.W, end)), at.set(0, first));
  }

  return {
    arena(f) {
      drop();
      arena = f.arena;
      setMode(f.mode === 'garden' ? 'garden' : 'versus');
      state = new LawnState(f.lawn, mode === 'garden');
      f.lawn.take();
      state.bands();
      source = new THREE.DataTexture(state.data, state.W, state.H); // never bound: only the bytes for copyTextureToTexture
      target = texture(state.data, state.W, state.H, THREE.RGBAFormat, false, false);
      const paint = bakePaint(arena, planScenery(arena).marks, gfx.phone || arena.w * arena.h > 6000 ? 3 : 4);
      fixed = texture(bakeFixed(arena, paint), arena.W, arena.H, THREE.RGBAFormat, false, false);
      paintMap = texture(paint.data, paint.w, paint.h, THREE.RGBAFormat, true);
      shadeMap = texture(paint.shade, paint.w2, paint.h2, THREE.RGFormat);
      own.uState.value = target;
      own.uFixed.value = fixed;
      own.uPaint.value = paintMap;
      own.uShade.value = shadeMap;
      own.uRect.value.fromArray(paint.rect);
      own.uField.value.set(arena.W, arena.H, arena.w / 2, arena.h / 2);
      own.uKind.value = arena.theme === 'frost' ? 1 : arena.theme === 'volcano' ? 2 : 0;
      porches(f);
      tiles = [];
      for (let j = 0; j < arena.H; j += TILE)
        for (let i = 0; i < arena.W; i += TILE) {
          let any = false;
          for (let y = j; y < Math.min(arena.H, j + TILE) && !any; y++) for (let x = i; x < Math.min(arena.W, i + TILE); x++) if (arena.grass[y * arena.W + x]) { any = true; break; }
          if (any) tiles.push({ i, j, x: i / 2 - arena.w / 2, z: j / 2 - arena.h / 2 });
        }
      tiles.sort((a, b) => b.z - a.z); // near ones first
      plant();
      fx.arena(f);
    },
    /** This part is the only caller of lawn.take(): all cells that changed on this page since the last frame. */
    frame(f) {
      if (!state) return;
      if (f.mode !== 'lobby' && f.mode !== 'garden' && (f.shared.world?.homes?.length ?? 0) !== known) (porches(f), state.homes(f.t)); // somebody joined at a new porch
      state.apply(f.lawn.take(), f.t);
      state.scan(f.mowers, f.t);
      upload();
      own.uNow.value = clockOf(f.t);
      own.uStrong.value = settings.patterns ? 1 : 0;
      for (let i = 0; i < 8; i++) {
        const m = f.mowers[i], a = uniforms.uMowA.value[i], b = uniforms.uMowB.value[i];
        if (!m) { b.set(0, 0, 0, 0); continue; }
        a.set(m.x, m.z, Math.sin(m.yaw), Math.cos(m.yaw));
        b.set(m.width / 2, 1, m.y, 1.5 + Math.ceil(m.bales / 4) * 0.24);
      }
      fx.frame(f);
      pick();
    },
    event: (e, f) => fx.event(e, f),
    quality(q) {
      setDetail(DETAIL[q.name] ? q.name : 'high');
      const share = q.name === 'low' ? 0.4 : 1;
      if (share !== bloomShare) (bloomShare = share), arena && plant();
      fx.quality?.(q);
    },
    /** For tests: tufts and triangles of the last frame. */
    stats: () => ({ tufts: levels.reduce((n, l) => n + l.count * TILE * TILE, 0), triangles: levels.reduce((n, l) => n + l.count * TILE * TILE * (l.tuft?.index.count ?? 0) / 3, 0), tiles: tiles.length, flowers: flowerGeo.instanceCount }),
    dispose() {
      drop();
      fx.dispose();
      for (const l of levels) (l.tuft?.dispose(), l.geometry.dispose(), l.material.dispose());
      for (const m of [ground, flowers]) (m.geometry.dispose(), m.material.dispose());
      own.uPatterns.value.dispose();
      own.uDice.value.dispose();
    },
  };
}
