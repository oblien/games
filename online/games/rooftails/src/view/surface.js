// One painted surface for everything solid: scenery, furniture, cats, broken pieces. Vertex colours, a finish id per vertex, brush strokes in
// OBJECT space (a copy of a prop can never differ from the original), warm sun, blue shadows, the baked light field, wetness and rim light.
// Finish patterns for wood, limestone and foliage and the idea of tangent-plane relief come from materialPaint in Katun 3D,
// MIT, (c) 2026 Stevan Bogosavljevic. Rewritten for this game's finishes and lighting.
import * as THREE from 'three';
import { GAIN } from './field.js';
import { paintPixels } from './paint.js';

export function createPaintTexture() {
  const t = new THREE.DataTexture(paintPixels(512), 512, 512, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
export function volume(data, { nx, ny, nz }) {
  const t = new THREE.Data3DTexture(data, nx, ny, nz);
  t.format = THREE.RGBAFormat;
  t.type = THREE.UnsignedByteType;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

/** Everything the light needs, shared by reference between all materials of the view. */
export function createLightUniforms() {
  const v = (value) => ({ value }), blank = volume(new Uint8Array(4), { nx: 1, ny: 1, nz: 1 });
  return {
    uPaint: v(createPaintTexture()), uField: v(blank), uFlow: v(blank), uFieldMin: v(new THREE.Vector3()), uFieldInv: v(new THREE.Vector3(1, 1, 1)), uLamp: v(GAIN),
    uSunDir: v(new THREE.Vector3(0.4, 0.8, 0.4)), uSun: v(new THREE.Color()), uSky: v(new THREE.Color()), uGround: v(new THREE.Color()), uInside: v(0.35), uShade: v(0.8), uShadeTint: v(new THREE.Color(0.8, 0.94, 1.2)),
    uFog: v(new THREE.Color()), uFogRange: v(new THREE.Vector2(30, 120)), uRim: v(new THREE.Color()), uBrush: v(0.5), uWet: v(0), uGlow: v(2.2), uTime: v(0), uRain: v(0),
    uMirror: v(null), uMirrorY: v(-99), uMirrorOn: v(0), uSize: v(new THREE.Vector2(1, 1)), uArea: v(new THREE.Vector4(0, 0, 0, 1)),
  };
}

const VERTEX = /* glsl */ `
#include <common>
#include <batching_pars_vertex>
#include <shadowmap_pars_vertex>
attribute vec4 paint;
varying vec3 vWorld, vNorm, vObject, vObjN, vTint;
flat varying float vFinish;
flat varying vec4 vInst;
#ifdef BURST
  attribute vec4 piece;
  uniform float uAge; uniform vec3 uBlast; uniform float uFloor; uniform float uSeed;
  vec3 rnd3(float s){ return fract(sin(vec3(s, s + 1.7, s + 4.1) * vec3(43.3, 27.1, 61.7) + uSeed) * vec3(4375.5, 2217.3, 3913.1)); }
  mat3 spin(vec3 a, float t){
    a = normalize(a + 1e-4); float s = sin(t), c = cos(t), k = 1.0 - c;
    return mat3(a.x*a.x*k + c, a.x*a.y*k + a.z*s, a.x*a.z*k - a.y*s, a.x*a.y*k - a.z*s, a.y*a.y*k + c, a.y*a.z*k + a.x*s, a.x*a.z*k + a.y*s, a.y*a.z*k - a.x*s, a.z*a.z*k + c);
  }
#endif
uniform float uTime;
void main(){
  vec3 p = position, nn = normal;
  vObject = position; vObjN = normal;
  vFinish = floor(paint.a * 255.0 + 0.5);
  vec3 c = paint.rgb;
  vTint = c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878);
  vInst = vec4(0.0);
  mat4 m = modelMatrix;
  #ifdef USE_BATCHING
    float slot = getIndirectIndex(gl_DrawID);
    m = modelMatrix * getBatchingMatrix(slot);
    #ifdef USE_BATCHING_COLOR
      { int size = textureSize(batchingColorTexture, 0).x, j = int(slot); vInst = texelFetch(batchingColorTexture, ivec2(j % size, j / size), 0); }
    #endif
  #endif
  #ifdef BURST
    vec3 r = rnd3(piece.w), away = piece.xyz - vec3(0.0, uBlast.y * 0.35, 0.0);
    vec3 speed = normalize(vec3(away.x, 0.0, away.z) + (r - 0.5) * 0.5) * (1.5 + 2.6 * r.x) + vec3(0.0, 3.2 + 2.4 * r.y, 0.0);
    float t = uAge, land = uFloor + 0.05;
    vec3 mid = piece.xyz + speed * t - vec3(0.0, 6.4 * t * t, 0.0);
    // One bounce, then the piece lies still.
    if (mid.y < land) {
      float th = (speed.y + sqrt(max(0.0, speed.y * speed.y + 25.6 * (piece.y - land)))) / 12.8, tb = t - th, up = max(0.0, 1.9 - 0.8 * r.z);
      mid = piece.xyz + speed * th + vec3(speed.x, 0.0, speed.z) * 0.35 * min(tb, up / 6.4); mid.y = land + max(0.0, up * tb - 6.4 * tb * tb); t = th + min(tb, up / 6.4) * 0.6;
    }
    mat3 rot = spin(r - 0.5, t * (7.0 + 9.0 * r.z));
    float shrink = 1.0 - smoothstep(1.05, 1.5, uAge);
    p = mid + rot * (position - piece.xyz) * shrink; nn = rot * normal;
  #endif
  vec4 world = m * vec4(p, 1.0);
  #ifdef SWAY
    if (abs(vFinish - 10.0) < 0.5 || abs(vFinish - 16.0) < 0.25) {
      float h = clamp((position.y - SWAY) * 0.35, 0.0, 1.0);
      world.xz += h * 0.05 * vec2(sin(uTime * 1.7 + world.x * 0.9 + world.z * 0.7), cos(uTime * 1.3 + world.x * 0.6));
    }
  #endif
  mat3 m3 = mat3(m);
  vNorm = m3 * (nn / max(vec3(1e-6), vec3(dot(m3[0], m3[0]), dot(m3[1], m3[1]), dot(m3[2], m3[2]))));
  vWorld = world.xyz;
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    vDirectionalShadowCoord[0] = directionalShadowMatrix[0] * vec4(world.xyz + normalize(vNorm) * directionalLightShadows[0].shadowNormalBias, 1.0);
  #endif
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const FRAGMENT = /* glsl */ `
precision highp sampler3D;
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
uniform sampler2D uPaint, uMirror; uniform sampler3D uField, uFlow;
uniform vec3 uFieldMin, uFieldInv, uSunDir, uSun, uSky, uGround, uShadeTint, uFog, uRim; uniform vec4 uArea;
uniform float uLamp, uInside, uShade, uBrush, uWet, uGlow, uTime, uRain, uMirrorY, uMirrorOn; uniform vec2 uFogRange, uSize;
varying vec3 vWorld, vNorm, vObject, vObjN, vTint;
flat varying float vFinish;
flat varying vec4 vInst;
#ifdef CAT
  uniform sampler2D uCoats;
#endif
#ifdef GHOST
  uniform vec3 uGhostA, uGhostB;
#endif
vec4 T(vec2 p){ return texture2D(uPaint, p); }
vec3 fieldAt(vec3 p){ return (p - uFieldMin) * uFieldInv; }
vec3 lampAt(vec3 p){ vec3 c = texture(uField, fieldAt(p)).rgb; return c * c * uLamp; }

#ifdef CAT
  // Fur: the vertex colour says how much fur, belly and marking a spot has, the coat's row says which colours those are.
  // Rows of uCoats: 0 fur, 1 belly, 2 marking, 3 pattern number and eye colour.
  vec3 coat(vec3 mask, vec3 o, out float shine){
    float row = (floor(vInst.r * 32.0 + 0.5) + 0.5) / 32.0;
    vec3 fur = texture2D(uCoats, vec2(0.125, row)).rgb, belly = texture2D(uCoats, vec2(0.375, row)).rgb, mark = texture2D(uCoats, vec2(0.625, row)).rgb;
    float kind = floor(texture2D(uCoats, vec2(0.875, row)).a * 255.0 + 0.5), place = floor(vInst.g * 32.0 + 0.5);
    shine = 0.0;
    float w = T(o.xy * 0.9 + o.z * 0.7).a, k = mask.b, white = mask.g;
    // The axis stripes run around: along the body for torso and tail, down for legs, front to back over the head.
    float along = place < 0.5 ? o.z : place < 1.5 ? o.y : place < 2.5 ? o.z * 0.7 + abs(o.x) * 0.55 : o.y;
    float band = sin(along * (place > 1.5 && place < 2.5 ? 78.0 : 62.0) + w * 4.5), up = smoothstep(-0.55, 0.35, vObjN.y);
    if (kind < 0.5) { }
    else if (kind < 1.5) { white = max(white, 0.0); k = 0.0; }
    else if (kind < 2.5) { float patchy = T(o.zy * 1.7 + o.x * 0.9 + 0.31).a; k = max(k, smoothstep(0.52, 0.56, patchy)); float dark = smoothstep(0.62, 0.65, T(o.xy * 1.9 + o.z + 0.7).a); mark = mix(mark, vec3(0.035, 0.028, 0.03), dark); }
    else if (kind < 3.5) k = max(k, smoothstep(0.34, 0.62, band) * mix(0.35, 0.95, place > 0.5 ? 1.0 : up) * (1.0 - white));
    else if (kind < 4.5) k = max(k, place < 0.5 ? 0.0 : place < 1.5 ? smoothstep(-0.02, -0.12, o.y) : place < 2.5 ? smoothstep(0.02, -0.09, o.z) * 0.9 : 0.95);
    else if (kind < 5.5) { k = smoothstep(-0.06, 0.1, band); white *= 0.0; }
    else { float s = T(o.xz * 2.3 + o.y * 1.3).a; k = smoothstep(0.55, 0.75, s) * 0.8; float star = step(0.93, T(o.xy * 7.0 + o.z * 5.0).r); shine = star * 2.2; }
    vec3 c = mix(fur, belly, clamp(white, 0.0, 1.0));
    return mix(c, mark, clamp(k, 0.0, 1.0));
  }
#endif

#ifdef CAT
  // Raincoats: 16 classic yellow, 17 polka dots, 18 ladybird, 19 shark. At least 60 % stays yellow, so everybody knows who is on patrol.
  vec3 raincoat(vec3 base, vec3 o){
    float row = floor(vInst.r * 32.0 + 0.5) - 16.0; if (row < 0.5) return base;
    float a = atan(o.x, -o.z) * 1.9099 + 0.5; vec2 p = vec2(a, o.y * 11.5); p.x += 0.5 * mod(floor(p.y), 2.0);
    float dotted = length((fract(p) - 0.5) * vec2(1.0, 1.05));
    if (row < 1.5) return mix(base, vec3(0.92, 0.95, 1.0), 1.0 - smoothstep(0.23, 0.27, dotted));
    if (row < 2.5) return mix(base, vec3(0.02, 0.018, 0.022), 1.0 - smoothstep(0.25, 0.29, dotted));
    float teeth = abs(fract(a * 2.0) - 0.5) * 0.09, y = o.y - 0.055;
    return y < teeth ? (y < teeth - 0.022 ? vec3(0.09, 0.17, 0.27) : vec3(0.95)) : base;
  }
#endif

void finish(inout vec3 base, inout vec3 n, vec3 wn, float dist, out float rough, out float metal, out float glow, out float thin, out float tone){
  float f = vFinish; vec3 o = vObject, a = abs(vObjN);
  vec2 uv = a.y > max(a.x, a.z) ? o.xz : (a.z > a.x ? o.xy : o.zy);
  rough = 0.78; metal = 0.0; glow = 0.0; thin = 0.0;
  float bump = 0.16, con = 0.26; vec2 st = uv * 0.62;
  float near = 1.0 - smoothstep(5.0, 16.0, dist);
  if (f < 0.5) { }
  else if (f < 3.5) { // wood, grain along x, z or y
    float u = f < 1.5 ? o.x : f < 2.5 ? o.z : o.y, w = f < 1.5 ? o.y + o.z : f < 2.5 ? o.x + o.y : o.x + o.z;
    vec4 burl = T(vec2(u * 0.23, w * 0.55) + 0.13);
    float g = w * 1.9 + burl.a * 0.12 + burl.r * 0.02, line = sin(g * 66.0 + burl.r * 3.5);
    st = vec2(u * 0.21, g * 0.9);
    base *= 0.9 + 0.24 * burl.a - near * (1.0 - smoothstep(0.008, 0.05, fwidth(g))) * 0.2 * smoothstep(0.45, 1.0, line);
    rough = 0.6 + 0.15 * burl.r; con = 0.44; bump = 0.24;
  } else if (f < 4.5) { // stone
    vec4 big = T(uv * 0.21 + 0.4);
    float seam = abs(T(uv * 0.43 + 0.2).a - 0.5);
    base *= (0.84 + 0.3 * big.a) * (0.9 + 0.1 * smoothstep(0.003, 0.03, seam)); base *= mix(vec3(1.06, 1.0, 0.92), vec3(0.93, 1.0, 1.07), big.r);
    rough = 0.9; con = 0.44; bump = 0.36; st = uv * 0.86;
  } else if (f < 5.5) { st = vec2(o.y * 0.9, o.z * 0.86 + o.x * 0.7); rough = 0.6; con = 0.34; bump = 0.2; base *= 0.9 + 0.2 * T(uv * 0.5).a; }
  else if (f < 6.5) { // metal: brushed, rubbed bright, a little rust in the hollows
    vec4 s = T(uv * vec2(0.5, 2.4)); float rust = smoothstep(0.6, 0.78, T(uv * 1.1 + 0.6).a + (1.0 - s.r) * 0.16);
    metal = 0.72 - rust * 0.6; rough = 0.34 + 0.2 * s.r + rust * 0.4; base = mix(base * (0.9 + 0.25 * s.r), base * 0.45 + vec3(0.09, 0.035, 0.012), rust * 0.6); con = 0.12; bump = 0.07;
  } else if (f < 7.5) glow = 1.0;
  else if (f < 8.5) { // cloth
    float weave = sin(uv.x * 540.0) * sin(uv.y * 540.0) * near * (1.0 - smoothstep(0.002, 0.005, fwidth(uv.x) + fwidth(uv.y)));
    base *= 0.96 + 0.1 * weave; rough = 0.95; thin = 0.22; con = 0.24; bump = 0.2; st = uv * 0.8;
    #ifdef CAT
      if (abs(vInst.g * 32.0 - 6.0) < 0.5) base = raincoat(base, o);
    #endif
  } else if (f < 9.5) { // straw and wicker
    st = vec2(uv.x * 0.55, uv.y * 2.3 + T(uv * 0.4).a * 0.3); con = 0.62; bump = 0.46; rough = 0.88; thin = 0.12; base *= 0.92 + 0.22 * T(uv * 0.7).a;
  } else if (f < 10.5) { // leaves
    st = vec2(o.x + o.z * 0.79, o.y + o.z * 0.2) * 0.9; con = 0.42; bump = 0.22; rough = 0.72; thin = 0.75; base *= 0.86 + 0.22 * smoothstep(-0.5, 0.75, wn.y); base *= mix(vec3(0.9, 1.0, 1.08), vec3(1.1, 1.02, 0.82), T(o.xz * 0.31 + o.y * 0.2).a);
  } else if (f < 11.5) { rough = 0.2; con = 0.17; bump = 0.05; base *= 0.92 + 0.16 * T(uv * 0.9).a; }
  else if (f < 12.5) { rough = 0.92; con = 0.17; bump = 0.1; thin = 0.55; }
  else if (f < 13.5) { // plaster: trowel marks and old water stains
    vec4 big = T(uv * 0.17 + 0.71); base *= 0.86 + 0.24 * big.a; base *= mix(vec3(1.0), vec3(0.86, 0.83, 0.86), smoothstep(0.55, 0.8, T(vec2(uv.x * 0.6, uv.y * 0.12)).a)); rough = 0.94; con = 0.3; bump = 0.26; st = uv * 0.5;
  } else if (f < 14.5) { // paint: chipped, darker wood or metal below
    float chip = smoothstep(0.76, 0.8, T(uv * 1.7 + 0.17).a * 0.78 + T(uv * 0.6).r * 0.32);
    base = mix(base * (0.95 + 0.1 * T(uv * 0.4).a), base * 0.32 + vec3(0.045, 0.03, 0.022), chip * 0.7 * near); rough = 0.42 + 0.4 * chip; con = 0.2; bump = 0.12 + 0.2 * chip;
  } else if (f < 15.5) { vec4 big = T(uv * 0.19); base *= 0.8 + 0.36 * big.a; base += vec3(0.05, 0.03, 0.012) * smoothstep(0.7, 0.9, T(uv * 0.9).r); rough = 0.96; con = 0.44; bump = 0.4; st = uv * 0.7; }
  else if (f < 16.5) { // grass
    vec4 big = T(uv * 0.09), mid = T(uv * 0.33 + 0.2); float grow = big.a * 0.9 + mid.a * 0.5 - 0.7;
    base *= mix(vec3(0.72, 0.9, 0.86), vec3(1.2, 1.08, 0.72), smoothstep(-0.4, 0.45, grow)); base *= 0.86 + 0.32 * mid.r; rough = 0.95; con = 0.52; bump = 0.42; thin = 0.2; st = uv * vec2(1.7, 1.2);
  } else if (f < 17.5) {
    #ifdef CAT
      float shine; base = coat(vTint, o, shine); glow = 0.0; base += shine * base;
    #endif
    st = vec2(o.x + o.z * 0.4, o.y * 0.8 - o.z * 0.6) * vec2(2.4, 1.5); con = 0.3; bump = 0.2; rough = 0.9; thin = 0.16;
  } else if (f < 18.5) { rough = 0.3; con = 0.09; bump = 0.04; }
  else if (f < 19.5) { rough = 0.07; con = 0.05; bump = 0.02; metal = 0.1; }
  else { rough = 0.08; con = 0.06; bump = 0.06; }
  vec4 b = T(st) - 0.5;
  tone = b.r;
  float cut = (b.r + b.a * 0.7) * uBrush * 2.0;
  base *= max(0.2, 1.0 + con * cut);
  rough = clamp(rough + 0.16 * cut, 0.06, 1.0);
  vec3 ridge = a.y > 0.61 ? vec3(b.g, b.b * 0.45, b.b) : vec3(b.g, b.b, b.g * 0.8);
  n = normalize(n + bump * uBrush * 2.4 * mix(0.35, 1.0, near) * (ridge - n * dot(n, ridge)));
}

float sunShadow(float far){
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    vec3 q = vDirectionalShadowCoord[0].xyz / vDirectionalShadowCoord[0].w;
    float inside = 1.0 - smoothstep(0.42, 0.49, max(abs(q.x - 0.5), abs(q.y - 0.5)));
    if (inside < 0.001) return far;
    DirectionalLightShadow s = directionalLightShadows[0];
    vec2 texel = 1.0 / s.shadowMapSize; float z = q.z + s.shadowBias, sum = 0.0;
    #ifdef SOFT_SHADOW
      float turn = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      for (int i = 0; i < 10; i++) { float r = sqrt((float(i) + 0.5) / 10.0) * 2.6, g = turn + float(i) * 2.399963; sum += texture2DCompare(directionalShadowMap[0], q.xy + texel * r * vec2(cos(g), sin(g)), z); }
      sum /= 10.0;
    #else
      vec2 k = q.xy * s.shadowMapSize - 0.5, w = fract(k), c = (floor(k) + 0.5) * texel;
      sum = mix(mix(texture2DCompare(directionalShadowMap[0], c, z), texture2DCompare(directionalShadowMap[0], c + vec2(texel.x, 0.0), z), w.x),
                mix(texture2DCompare(directionalShadowMap[0], c + vec2(0.0, texel.y), z), texture2DCompare(directionalShadowMap[0], c + texel, z), w.x), w.y);
    #endif
    return mix(far, sum, inside);
  #else
    return far;
  #endif
}

#ifdef RAINY
  // Rings of falling drops on wet ground: every cell has its own drop and its own moment.
  vec2 rings(vec2 p){
    vec2 slope = vec2(0.0);
    for (int i = 0; i < 2; i++) {
      vec2 q = p * (i == 0 ? 2.3 : 3.7) + float(i) * 7.3, cell = floor(q); float h = rand(cell), t = fract(uTime * 0.95 + h * 7.0);
      vec2 d = fract(q) - 0.5 - (vec2(rand(cell + 1.7), rand(cell + 5.1)) - 0.5) * 0.5; float r = length(d);
      slope += d / max(r, 0.02) * sin((r - t * 0.42) * 52.0) * smoothstep(0.075, 0.0, abs(r - t * 0.42)) * (1.0 - t) * step(0.35, fract(h * 13.0 + floor(uTime * 0.95 + h * 7.0) * 0.37));
    }
    return slope;
  }
#endif

void main(){
  #ifdef DEPTH_ONLY
    gl_FragColor = vec4(1.0); return;
  #endif
  vec3 v = cameraPosition - vWorld; float dist = length(v); v /= dist;
  vec3 wn = normalize(vNorm), n = wn, base = vTint;
  float rough, metal, glow, thin, tone;
  finish(base, n, wn, dist, rough, metal, glow, thin, tone);

  vec3 q = fieldAt(vWorld + wn * 0.42); vec4 L = texture(uField, q), D = texture(uFlow, q);
  vec3 lamp = L.rgb * L.rgb * uLamp, dir = D.xyz * 2.0 - 1.0; float focus = length(dir), open = L.a; dir /= max(focus, 0.05); focus = clamp(focus * 1.15, 0.0, 1.0);
  float nv = clamp(dot(n, v), 0.0, 1.0), nl = dot(n, uSunDir), sh = mix(1.0, sunShadow(D.a), uShade), sheen = 0.0;
  float key = clamp(nl * 1.05 + tone * 0.14 * uBrush * step(0.0, nl), 0.0, 1.0) * sh;

  // Water on things: a prop that was hit, and everything the rain reaches.
  float soaked = vInst.b;
  float wet = uWet * smoothstep(0.25, 0.8, open);
  base *= 1.0 - 0.46 * soaked; rough = mix(rough, 0.16, soaked * 0.75);
  vec3 r = reflect(-v, n), shine = vec3(0.0); float pool = 0.0;
  if (wet > 0.01 && glow < 0.5) {
    float flatness = smoothstep(0.86, 0.98, wn.y);
    base *= 1.0 - 0.3 * wet * (0.4 + 0.6 * flatness); rough = mix(rough, 0.3, wet * 0.6);
    #ifndef USE_BATCHING
    if (flatness > 0.0) {
      vec4 w1 = T(vWorld.xz * 0.085), w2 = T(vWorld.xz * 0.37);
      pool = flatness * wet * smoothstep(0.36, 0.62, w1.a * 0.8 + w2.a * 0.34);
      vec2 tilt = (w2.gb - 0.5) * 0.09 * (1.0 - pool * 0.7);
      #ifdef RAINY
        tilt += rings(vWorld.xz) * uRain * 0.1 * (1.0 - smoothstep(5.0, 13.0, dist));
      #endif
      vec3 m = normalize(vec3(tilt.x, 1.0, tilt.y)); r = reflect(-v, m); r.y = abs(r.y);
      float fres = 0.1 + 0.9 * pow(1.0 - clamp(dot(m, v), 0.0, 1.0), 3.0), amount = wet * flatness * mix(0.34, 1.0, pool) * fres;
      // Fake gloss: what do the lamps look like along the reflected ray? Coloured pools of light, stretched towards the eye.
      vec3 fake = lampAt(vWorld + r * 0.8) * 0.5 + lampAt(vWorld + r * 2.6 + vec3(0.0, 0.2, 0.0)) * 0.9;
      #ifdef SOFT_SHADOW
        fake += lampAt(vWorld + r * 4.6) * 0.45;
      #endif
      fake += mix(uFog, uSky * 0.6, smoothstep(0.0, 0.7, r.y)) * open * 0.5;
      #ifdef MIRROR
        float same = uMirrorOn * (1.0 - smoothstep(0.03, 0.09, abs(vWorld.y - uMirrorY)));
        if (same > 0.0) {
          vec2 s = gl_FragCoord.xy / uSize; s.y = 1.0 - s.y; vec2 off = tilt * vec2(0.55, 1.5) / (0.5 + dist * 0.16);
          vec3 seen = texture2D(uMirror, s + off).rgb * 0.5 + texture2D(uMirror, s + off * 1.5 + vec2(0.0015, 0.007)).rgb * 0.25 + texture2D(uMirror, s + off * 0.6 - vec2(0.0015, 0.007)).rgb * 0.25;
          fake = mix(fake, seen * 1.15 + fake * 0.12, same);
        }
      #endif
      shine += fake * amount * 1.25; base *= 1.0 - 0.45 * pool; sheen = amount;
    }
    #endif
  }

  vec3 around = mix(uGround, uSky, wn.y * 0.36 + n.y * 0.14 + 0.5) * mix(uInside, 1.0, open);
  around *= mix(vec3(1.0), uShadeTint, open * (1.0 - key));
  float turned = mix(0.66, max(0.0, dot(n, dir) * 0.7 + 0.36) * 1.12, focus);
  vec3 light = around + uSun * key + lamp * turned;
  vec3 color = base * (1.0 - 0.72 * metal) * light * (1.0 - sheen * 0.45);

  // Highlights: sun, lamps and a soft reflection of the surroundings
  float gloss = 1.0 - rough, power = exp2(2.5 + 7.0 * gloss), norm = (power + 6.0) * 0.045 * gloss * gloss; vec3 f0 = mix(vec3(0.045), base, metal);
  float edge = pow(1.0 - nv, 4.0); vec3 F = f0 + (1.0 - f0) * edge * gloss;
  color += uSun * key * F * norm * pow(clamp(dot(n, normalize(uSunDir + v)), 0.0, 1.0), power) * 3.0;
  color += lamp * F * focus * norm * pow(clamp(dot(n, normalize(dir + v)), 0.0, 1.0), power) * 4.5;
  vec3 env = mix(uGround, uSky, smoothstep(-0.35, 0.6, r.y)) * mix(uInside, 1.0, open);
  #ifdef SOFT_SHADOW
    if (gloss > 0.35) env += lampAt(vWorld + r * 1.3) * 0.7;
  #endif
  color += env * F * gloss * (0.55 + 1.5 * metal) + shine;

  // Rim: a thin line of sky or lamp colour around every silhouette, the reason why a chair reads against a dark wall
  float rim = pow(1.0 - nv, 3.0) * (0.55 + 0.45 * n.y);
  color += rim * (uRim * open * (0.35 + 0.65 * sh) + lamp * 0.22) * (0.35 + base);
  color += base * thin * (uSun * sh * 0.5 * pow(clamp(dot(-v, uSunDir), 0.0, 1.0), 2.0) * open + lamp * 0.3 + uSun * sh * clamp(-nl, 0.0, 1.0) * 0.35);

  vec3 lit = vTint;
  #ifdef CAT
    if (abs(vInst.g * 32.0 - 4.0) < 0.5 && glow > 0.5) lit *= texture2D(uCoats, vec2(0.875, (floor(vInst.r * 32.0 + 0.5) + 0.5) / 32.0)).rgb * 0.62;
  #endif
  if (glow > 0.5) { color = lit * uGlow * (0.92 + 0.16 * T(vObject.xy * 0.8 + vObject.z).r); color += pow(lit, vec3(3.0)) * uGlow * 0.6; }
  color = mix(color, vec3(2.4, 2.5, 2.6), vInst.a > 1.0 ? 0.0 : clamp(vInst.a, 0.0, 1.0) * 0.85);

  float toSun = pow(clamp(dot(-v, uSunDir), 0.0, 1.0), 6.0), away = clamp((dist - uFogRange.x) / max(0.01, uFogRange.y - uFogRange.x), 0.0, 1.0);
  float fog = (1.0 - exp(-2.6 * away * (0.35 + away))) / 0.97;
  color = mix(color, uFog + uSun * toSun * 0.1, clamp(fog, 0.0, 1.0));
  float alpha = 1.0;
  #ifdef GHOST
    float e = pow(1.0 - nv, 1.6);
    color = mix(uGhostA, uGhostB, e) * (0.45 + 0.9 * e) * (0.8 + 0.4 * tone + 0.25 * n.y) + lamp * 0.12;
    if (glow > 0.5) color = vec3(1.5, 2.2, 2.6);
    alpha = clamp(0.24 + 0.72 * e + glow * 0.6, 0.0, 0.96) * vInst.g;
  #endif
  gl_FragColor = vec4(color, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/**
 * @param {ReturnType<typeof createLightUniforms>} light
 * @param {{ defines?:Record<string, any>, uniforms?:Record<string, any>, [option:string]:any }} [o]
 */
export function surfaceMaterial(light, { defines = {}, uniforms = {}, ...options } = {}) {
  return new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...light, ...uniforms }, defines: { ...defines }, lights: true, ...options });
}
/** Shared pieces for the smaller materials of the view (water, contact shade), so that they stand in the same light. */
export const FIELD_GLSL = /* glsl */ `
precision highp sampler3D;
uniform sampler3D uField, uFlow; uniform vec3 uFieldMin, uFieldInv, uSunDir, uSun, uSky, uGround, uFog; uniform float uLamp, uInside; uniform vec2 uFogRange;
vec3 fieldAt(vec3 p){ return (p - uFieldMin) * uFieldInv; }
vec3 lampAt(vec3 p){ vec3 c = texture(uField, fieldAt(p)).rgb; return c * c * uLamp; }
vec3 fogged(vec3 color, float dist){ float away = clamp((dist - uFogRange.x) / max(0.01, uFogRange.y - uFogRange.x), 0.0, 1.0); return mix(color, uFog, clamp((1.0 - exp(-2.6 * away * (0.35 + away))) / 0.97, 0.0, 1.0)); }
`;
