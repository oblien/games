// The one material of everybody. It is three's own standard material (so light, shadow and fog fit the store) with three changes:
//  - vertices are moved by the bones of their person, read from the row texture of crowd.js
//  - colours come from the person: skin, own colour, apron, trim
//  - faces are drawn by the shader from a few numbers, so they stay sharp in a portrait and can blend from bored to furious
import * as THREE from 'three';
import { COL } from './rig.js';

/** Colour slots in the geometry */
export const SLOT = { FIXED: 0, BODY: 1, ACCENT: 2, APRON: 3, TRIM: 4, SPIN: 8 /* add: turns around the hat, for the propeller */ };
/** Parts that not everybody has. The number is the bit in the flags of a person */
export const GATE = { ALWAYS: 0, BASKET: 1, GOODS1: 2, GOODS2: 3, GOODS3: 4, GOODS4: 5, GOODS5: 6, SASH: 7, SCARF: 8, SACK: 9, APRON: 10, SKIRT: 11, CART: 12, BADGE: 13, BOTLAMP: 14, LAMP: 15, MASK: 16 };
/** Added to the eye mode: a thief's black band */
export const BAND = 8;
/** How far the face is turned up towards the camera, radians */
export const FACE_UP = 0.36;

const texel = (n) => 'texelFetch(uRows, ivec2(' + n + ', row), 0)';
const VERTEX_HEAD = /* glsl */ `
uniform highp sampler2D uRows, uHats;
uniform float uTurn;
attribute float aRow;
attribute vec4 aPart;
attribute vec3 aShade, aFace;
varying vec3 vTone, vFace;
#ifdef TOY_FACE
  flat out vec4 vA, vB, vC, vL, vE;
#endif
vec3 toyPos, toyNormal;
void toy() {
  int row = int(aRow + 0.5);
  vec3 p = position, n = normal, shade = aShade;
  float slot = aPart.y;
  vec4 body = ${texel(COL.BODY)}, accent = ${texel(COL.ACCENT)};
  bool on = aPart.z < 0.5 || ((int(body.w + 0.5) >> int(aPart.z + 0.5)) & 1) == 1;
  if (aPart.w > -0.5) {
    ivec2 at = ivec2(int(aPart.w + 0.5) * 2, int(accent.w + 0.5));
    vec4 a = texelFetch(uHats, at, 0), b = texelFetch(uHats, at + ivec2(1, 0), 0);
    p = a.xyz; slot = a.w; n = b.xyz;
    float c = b.w;
    shade = pow(vec3(floor(c / 65536.0), mod(floor(c / 256.0), 256.0), mod(c, 256.0)) / 255.0, vec3(2.2));
    if (slot > 7.5) {
      slot -= 8.0;
      float s = sin(uTurn), k = cos(uTurn);
      p.xz = mat2(k, -s, s, k) * p.xz; n.xz = mat2(k, -s, s, k) * n.xz;
    }
  }
  int bone = int(aPart.x + 0.5) * 3;
  vec4 r0 = texelFetch(uRows, ivec2(bone, row), 0), r1 = texelFetch(uRows, ivec2(bone + 1, row), 0), r2 = texelFetch(uRows, ivec2(bone + 2, row), 0);
  vec4 q = vec4(on ? p : vec3(0.0), 1.0);
  toyPos = vec3(dot(r0, q), dot(r1, q), dot(r2, q));
  toyNormal = normalize(vec3(dot(r0.xyz, n), dot(r1.xyz, n), dot(r2.xyz, n)) + 1e-6);
  #ifdef TOY_GHOST
    vTone = ${texel(COL.SPARE)}.rgb;
  #else
    vec3 tint = slot < 0.5 ? vec3(1.0) : slot < 1.5 ? body.rgb : slot < 2.5 ? accent.rgb : slot < 3.5 ? ${texel(COL.APRON)}.rgb : ${texel(COL.TRIM)}.rgb;
    vTone = shade * tint;
  #endif
  vFace = aFace;
  #ifdef TOY_FACE
    vA = ${texel(COL.FACE_A)}; vB = ${texel(COL.FACE_B)}; vC = ${texel(COL.FACE_C)}; vL = ${texel(COL.LINE)}; vE = ${texel(COL.FX)};
  #endif
}
`;

const FACE = /* glsl */ `
flat in vec4 vA, vB, vC, vL, vE;
uniform sampler2D uMarks;
uniform float uRim;
float toySeg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)); }
float toyFill(float d, float w) { return 1.0 - smoothstep(-w, w, d); }
// rgb and how much of it shines by itself, so that white eyes stay white in the shade
vec4 toyFace(vec2 f, vec3 skin, float w) {
  const vec3 INK = vec3(0.0105, 0.0098, 0.0145);
  const vec3 WHITE = vec3(0.98, 0.97, 0.95);
  vec3 c = skin, line = vL.rgb;
  float glow = 0.0, mode = vL.w, band = step(7.5, mode);
  mode -= band * 8.0;
  if (band > 0.5) c = mix(c, INK, toyFill(max(abs(f.y - 0.17) - 0.3 + f.x * f.x * 0.08, -1.0), w));
  // cheeks
  c = mix(c, vec3(1.0, 0.18, 0.22), toyFill(length(vec2(abs(f.x) - 0.63, f.y + 0.2)) - 0.12, 0.06) * vC.z * 0.5);
  float angry = vB.x;
  for (int i = 0; i < 2; i++) {
    float side = i == 0 ? 1.0 : -1.0, lid = i == 0 ? vA.x : vA.y;
    vec2 e = vec2(f.x * side - 0.345, f.y - 0.15), size = vec2(0.29, 0.355) * (1.0 + 0.3 * max(0.0, -lid));
    if (mode < 0.5 || (mode > 2.5 && mode < 3.5)) {
      float d = (length(e / size) - 1.0) * 0.3;
      float cut = size.y * (1.0 - 2.0 * clamp(lid, 0.0, 1.0)) + angry * 0.55 * e.x - abs(angry) * 0.07;
      float open = 1.0 - smoothstep(cut - w, cut + w, e.y);
      c = mix(c, INK, toyFill(d - 0.05, w) * (1.0 - smoothstep(cut + 0.05 - w, cut + 0.05 + w, e.y)));
      float white = toyFill(d, w) * open;
      c = mix(c, WHITE, white); glow = max(glow, white);
      if (mode < 0.5) {
        vec2 look = vec2(vA.z * side * 0.12 - 0.04, vA.w * 0.15);
        vec2 q = e - look;
        c = mix(c, INK, toyFill(length(q) - 0.165 * vC.y, w) * open * toyFill(d + 0.02, w));
        c = mix(c, WHITE, toyFill(length(q - vec2(-0.06 * side, 0.07)) - 0.056 * vC.y, w) * open);
      } else {
        float r = length(e), a = atan(e.y, e.x * side);
        c = mix(c, INK, smoothstep(-0.25, 0.25, sin(a + r * 36.0 - vE.z * 9.0)) * toyFill(r - 0.23, w) * open);
      }
    } else if (mode < 1.5) {
      vec2 q = e + vec2(0.0, 0.1);
      c = mix(c, line, toyFill(max(abs(length(q * vec2(1.0, 0.92)) - 0.21) - 0.06, -q.y - 0.02), w));
    } else if (mode < 2.5) {
      c = mix(c, line, toyFill(min(toySeg(e, vec2(-0.16), vec2(0.16)), toySeg(e, vec2(-0.16, 0.16), vec2(0.16, -0.16))) - 0.06, w));
    } else {
      vec2 q = e - vec2(0.0, 0.05);
      c = mix(c, line, toyFill(max(abs(length(q) - 0.2) - 0.05, q.y + 0.02), w));
    }
    // brow, inner end first
    vec2 b = e - vec2(-0.01, 0.47 + vB.y);
    c = mix(c, line, toyFill(toySeg(b, vec2(-0.19, -angry * 0.14 + 0.0), vec2(0.19, angry * 0.13)) - 0.066, w));
  }
  // mouth: a line, a grin or a scream
  vec2 m = f - vec2(0.0, -0.33);
  m.y -= vB.w * (m.x * m.x * 1.7 - 0.05);
  float wide = vC.x, open = clamp(vB.z, 0.0, 1.2), gape = smoothstep(0.03, 0.14, open);
  c = mix(c, line, toyFill(toySeg(m, vec2(-wide, 0.0), vec2(wide, 0.0)) - 0.042, w) * (1.0 - gape));
  vec2 size = vec2(wide * 0.86 + 0.03, 0.05 + 0.25 * open);
  vec2 q = m + vec2(0.0, size.y * 0.35);
  float d = (length(q / size) - 1.0) * min(size.x, size.y);
  c = mix(c, line, toyFill(d - 0.05, w) * gape);
  float in_ = toyFill(d, w) * gape;
  vec3 mouth = mix(vec3(0.16, 0.008, 0.03), vec3(1.0, 0.16, 0.22), smoothstep(-0.1, -0.35, q.y / size.y));
  mouth = mix(mouth, WHITE, smoothstep(0.42, 0.5, q.y / size.y) * step(0.28, open));
  c = mix(c, mouth, in_); glow = max(glow, in_ * 0.6);
  // egg on the face
  if (vE.y > 0.01) {
    float a = atan(f.y - 0.1, f.x), r = length((f - vec2(0.0, 0.1)) * vec2(1.0, 0.92)) + sin(a * 5.0 + 1.0) * 0.05 + sin(a * 3.0) * 0.06 - vE.y * 0.74;
    vec3 egg = mix(vec3(1.0, 0.98, 0.93), vec3(1.0, 0.62, 0.03), toyFill(length(f - vec2(-0.2, 0.28)) - 0.24, w));
    egg = mix(egg, vec3(1.0), toyFill(length(f - vec2(-0.27, 0.37)) - 0.05, w));
    float k = toyFill(r, w) * (1.0 - toyFill(length(vec2(abs(f.x) - 0.33, f.y - 0.13)) - 0.1, w));
    c = mix(c, egg, k); glow = max(glow * (1.0 - k), k * 0.6);
  }
  return vec4(c, glow);
}
`;

/** Pictures on aprons and badges: a small sheet with one white shape per cell, see marks.js */
const FRAGMENT_COLOR = /* glsl */ `
  diffuseColor.rgb *= vTone;
  float toyGlow = 0.0;
  if (vFace.z > 0.02 && vFace.z < 1.5) {
    vec2 f = vFace.xy;
    vec4 k = toyFace(f, diffuseColor.rgb, clamp(fwidth(f.x) + fwidth(f.y), 0.004, 0.09) * 0.6);
    float edge = smoothstep(0.02, 0.12, vFace.z);
    diffuseColor.rgb = mix(diffuseColor.rgb, k.rgb, edge);
    toyGlow = k.a * edge;
  } else if (vFace.z > 1.5) {
    float cell = vFace.z < 2.5 ? vE.w : 8.0 + floor(vE.w / 16.0);
    cell = vFace.z < 2.5 ? mod(cell, 16.0) : cell;
    vec2 uv = (vec2(mod(cell, 4.0), 3.0 - floor(cell / 4.0)) + clamp(vFace.xy, 0.02, 0.98)) * 0.25;
    float a = texture2D(uMarks, uv).a;
    float lum = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1));
    diffuseColor.rgb = mix(diffuseColor.rgb, lum > 0.32 ? vec3(0.0105, 0.0098, 0.0145) : vec3(0.98), a);
  }
`;
const FRAGMENT_OUT = /* glsl */ `
  {
    float up = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
    float edge = pow(1.0 - clamp(dot(geometryViewDir, normal), 0.0, 1.0), 2.4) * smoothstep(-0.55, 0.7, up);
    float dark = 1.0 - smoothstep(0.02, 0.35, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)));
    outgoingLight += vec3(0.55, 0.62, 0.86) * edge * uRim * (0.25 + 0.75 * dark);
    outgoingLight = mix(outgoingLight, diffuseColor.rgb * 0.98, toyGlow * 0.62);
    outgoingLight = mix(outgoingLight, vec3(1.15), clamp(vE.x, 0.0, 1.0));
  }
`;

function inject(material, uniforms, { face = false, ghost = false } = {}) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const defs = (face ? '#define TOY_FACE\n' : '') + (ghost ? '#define TOY_GHOST\n' : '');
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + defs + VERTEX_HEAD)
      .replace('void main() {', 'void main() {\ntoy();\n')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = toyNormal;')
      .replace('#include <begin_vertex>', 'vec3 transformed = toyPos;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + defs + 'varying vec3 vTone, vFace;\n' + (face ? FACE : ''));
    if (face)
      shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', FRAGMENT_COLOR).replace('#include <opaque_fragment>', FRAGMENT_OUT + '#include <opaque_fragment>');
    else if (ghost) shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = vTone;');
  };
  material.customProgramCacheKey = () => 'toy' + (face ? 'F' : '') + (ghost ? 'G' : '');
  return material;
}

/**
 * @param {Record<string,{value:any}>} uniforms uRows uHats uMarks uTurn uRim, shared by all
 * @returns {{toy:THREE.Material, depth:THREE.Material, ghost:THREE.Material}}
 */
export function createToyMaterials(uniforms) {
  const toy = inject(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0 }), uniforms, { face: true });
  const depth = inject(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), uniforms);
  // Seen through shelves: a flat shape in the person's colour, painted only where something hides them (the trick of the original).
  // It is drawn after the store and before the people, so only the store can hide somebody.
  const ghost = inject(new THREE.MeshBasicMaterial({ color: '#ffffff', depthWrite: false, depthFunc: THREE.GreaterDepth, fog: false }), uniforms, { ghost: true });
  return { toy, depth, ghost };
}
