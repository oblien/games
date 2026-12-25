// Shader pieces that grass, ground, water and flowers share: daylight, shadows of the mowers, clouds, the state of a cell.
import * as THREE from 'three';
import { LAWN, WILD, GOLD, GRASS } from '../../content.js';
import { SLOTS } from '../../tune.js';

const srgb = (hex) => new THREE.Color(hex);
const lum = (c) => c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;

/** Uniforms every world shader gets. sky.js, grass.js and camera.js write them. */
export function worldUniforms(uniforms) {
  return Object.assign(uniforms, {
    uTint: { value: new THREE.Color(1, 1, 1) }, // daylight on everything that is not lit by three.js, white at noon
    uFogColor: { value: srgb('#cfeeff') },
    uFog: { value: new THREE.Vector2(70, 230) },
    uShift: { value: new THREE.Vector2(-0.4, -0.3) }, // where a shadow falls, metres per metre of height
    uClouds: { value: 0.16 },
    uEvening: { value: 0 }, // 0..1: dusk around a lawn that stays lit like a stage
    uRainbow: { value: new THREE.Vector4(0, 70, 60, 0) }, // rainbow light on the lawn: centre, radius, strength
    uWind: { value: new THREE.Vector3(0.86, 0.5, 1) }, // direction, strength
    uMowA: { value: Array.from({ length: SLOTS }, () => new THREE.Vector4(0, 0, 0, 1)) }, // x, z, sin, cos
    uMowB: { value: Array.from({ length: SLOTS }, () => new THREE.Vector4()) }, // half saw, 0..1 there, height, tower
    uSleep: { value: new THREE.Vector3(0, 0, 0) }, // cells under the arena's own event: 0..1 covered, 0..1 it is about to happen, 0 lava, 1 ice
  });
}

/** Uniforms of the lawn only. */
export function lawnUniforms() {
  const tips = [WILD.tip, ...LAWN.map((c) => c.tip), GOLD.tip].map(srgb), roots = [WILD.root, ...LAWN.map((c) => c.root), GOLD.root].map(srgb);
  return {
    uState: { value: null }, uFixed: { value: null }, uDice: { value: diceTexture() }, uPatterns: { value: null },
    uField: { value: new THREE.Vector4(96, 72, 24, 18) }, // cells W, H, half width, half depth in metres
    uNow: { value: 0 },
    uTips: { value: tips },
    uRoots: { value: roots },
    uEmblem: { value: tips.map((t, i) => (lum(t) > 0.2 ? roots[i].clone().multiplyScalar(0.85) : new THREE.Color(1, 1, 1))) },
    uHomes: { value: Array.from({ length: SLOTS }, () => new THREE.Vector4(0, 0, -1, 3)) }, // x, z, lawn value, radius
    uRings: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) }, // x, z, radius, strength: bent and lit grass
    uRingTint: { value: [0, 1, 2, 3].map(() => new THREE.Color(1, 1, 1)) },
    uGap: { value: new THREE.Vector4(0, 0, 0, 0) }, // the last metres of the own ring: from x, z to x, z
    uGapOn: { value: new THREE.Vector4(1, 1, 1, 0) }, // its colour and strength
    uRent: { value: -1 }, // radius of the Rent Day wave around every porch, -1: none
    uStrong: { value: 0 }, // stronger patterns
    uBedTips: { value: GRASS.map((g) => srgb(g.tip)) },
    uBedRoots: { value: GRASS.map((g) => srgb(g.base)) },
    uBedMown: { value: GRASS.map((g) => srgb(g.mowed)) },
    uBedTall: { value: GRASS.map((g) => g.height) },
  };
}

/** Four random bytes for each of 64 x 64 cells: place in the cell (2), angle, free. */
function diceTexture() {
  const data = new Uint8Array(64 * 64 * 4);
  let s = 20260;
  for (let i = 0; i < data.length; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    data[i] = s >>> 24;
  }
  const map = new THREE.DataTexture(data, 64, 64);
  map.needsUpdate = true;
  return map;
}
/** The same place of a tuft in its cell as in the shader, in cells from the corner. */
export const TUFT_JITTER = 0.72;

export const DAYLIGHT = /* glsl */ `
uniform float uTime;
uniform vec3 uTint;
uniform vec3 uFogColor;
uniform vec2 uFog;
uniform vec2 uShift;
uniform float uClouds;
uniform vec4 uRainbow;
uniform float uEvening;
uniform vec4 uMowA[${SLOTS}];
uniform vec4 uMowB[${SLOTS}];

float mowerShade(vec2 p) {
  float dark = 0.0, len = length(uShift);
  vec2 dir = len > 0.001 ? uShift / len : vec2(1.0, 0.0);
  for (int i = 0; i < ${SLOTS}; i++) {
    vec4 a = uMowA[i], b = uMowB[i];
    vec2 d = p - a.xy;
    if (b.y <= 0.0 || dot(d, d) > 49.0) continue;
    // Driver and hay tower: a soft capsule that points away from the sun.
    vec2 q = d - uShift * b.z;
    vec2 k = vec2(dot(q, dir), dot(q, vec2(-dir.y, dir.x)));
    k.x -= clamp(k.x, 0.0, min(3.4, len * b.w));
    float body = 1.0 - smoothstep(0.3, 0.95, length(k));
    // Saw: a flat box in front of the driver.
    vec2 f = a.zw, e = q - f * 1.35 - uShift * 0.25;
    vec2 l = abs(vec2(dot(e, vec2(f.y, -f.x)), dot(e, f))) - vec2(b.x, 0.4);
    float saw = 1.0 - smoothstep(-0.12, 0.32, max(l.x, l.y));
    dark = max(dark, max(body, saw * 0.9) * b.y * (1.0 - min(0.6, b.z * 0.3)));
  }
  return dark;
}
vec3 hue(float h) { return clamp(abs(fract(h + vec3(1.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0); }
/** Shadows, passing clouds, colour of the day, light of the rainbow. */
vec3 daylight(vec3 col, vec2 p, float shade) {
  col *= 1.0 - vec3(0.46, 0.42, 0.24) * shade;
  float cloud = sin(dot(p, vec2(0.043, 0.021)) + uTime * 0.21) * sin(dot(p, vec2(-0.019, 0.047)) - uTime * 0.17 + 1.3);
  col *= 1.0 - uClouds * smoothstep(0.1, 0.65, cloud);
  col *= uTint;
  if (uRainbow.w > 0.001) {
    float t = (uRainbow.z - length(p - uRainbow.xy)) / 11.0;
    if (t > 0.0 && t < 1.0) col += hue(t * 0.78) * uRainbow.w * smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.88, t) * (0.25 + 0.75 * dot(col, vec3(0.3, 0.5, 0.2)));
  }
  return col;
}
float fogAt(vec3 world) { return smoothstep(uFog.x, uFog.y, distance(cameraPosition, world)); }
`;

/** What stands on a cell and how it looks. With GARDEN: beds of tough grass, otherwise the versus lawn. */
export const LAWN_GLSL = /* glsl */ `
precision highp sampler2DArray;
uniform highp sampler2D uState;
uniform sampler2D uFixed;
uniform sampler2D uDice;
uniform sampler2DArray uPatterns;
uniform vec4 uField;
uniform float uNow;
uniform float uRegrow;
uniform vec3 uTips[10];
uniform vec3 uRoots[10];
uniform vec3 uEmblem[10];
uniform vec4 uHomes[${SLOTS}];
uniform vec4 uRings[4];
uniform vec3 uRingTint[4];
uniform vec3 uSleep;
uniform vec4 uGap;
uniform vec4 uGapOn;
uniform float uRent;
uniform float uStrong;
#ifdef GARDEN
uniform vec3 uBedTips[7];
uniform vec3 uBedRoots[7];
uniform vec3 uBedMown[7];
uniform float uBedTall[7];
#endif

float back(float x) { float k = x - 1.0; return 1.0 + 2.70158 * k * k * k + 1.70158 * k * k; }

struct Look {
  vec3 low;    // colour at the root
  vec3 high;   // colour at the tip
  float tall;  // height in metres
  float grown; // 0 stubble .. 1 full grass
  float white; // flash
  vec3 mark;   // colour of pattern or emblem
  vec3 uvw;    // where to read it
  float ink;   // how strong it is
  float gold;  // glitter
  float hit;   // rattles
};

/** c: cell, p: point on the ground, r: random number of the cell, tall0: height variation */
Look lookAt(ivec2 c, vec2 p, float r) {
  vec4 s = floor(texelFetch(uState, c, 0) * 255.0 + 0.5);
  vec4 fix = texelFetch(uFixed, c, 0);
  int bits = int(s.r), own = bits & 15;
  float age = mod(uNow - s.b - s.a * 256.0, 65536.0) * 0.02;
  if (age > 1300.0) age = 0.0;
  if ((bits & 16) != 0) age = 1e4;
  Look o;
  o.white = 0.0; o.ink = 0.0; o.gold = 0.0; o.hit = 0.0; o.mark = vec3(1.0); o.uvw = vec3(p * 0.42, 0.0); o.grown = 1.0;
#ifdef GARDEN
  int type = max(0, int(fix.r * 255.0 + 0.5) - 1);
  o.low = uBedRoots[type]; o.high = uBedTips[type];
  float tall = uBedTall[type], hp = s.g / 255.0;
  if (type == 6) { // Prism: the whole rainbow
    vec3 rain = hue(p.x * 0.035 + p.y * 0.027 + uTime * 0.09 + r * 0.06);
    o.low = rain * 0.5; o.high = mix(rain, vec3(1.0), 0.35); o.gold = 0.35;
  }
  if (type == 5) { o.high += vec3(0.5, 0.2, 0.0) * (0.35 + 0.35 * sin(uTime * 3.1 + r * 30.0)); o.gold = 0.12; } // Ember glows
  if (own == 0) {
    if (hp > 0.997) o.tall = tall * mix(0.25, 1.0, back(clamp((age - r * 0.25) / 0.8, 0.0, 1.0)));
    else {
      o.hit = exp(-age * 12.0) * step(age, 0.6);
      o.tall = tall * mix(0.45, 0.92, hp); o.white = o.hit * 0.7;
      o.high = mix(o.high, vec3(1.0), (1.0 - hp) * 0.22);
    }
  } else {
    vec3 mown = type == 6 ? mix(o.high, vec3(1.0), 0.5) : uBedMown[type];
    float stripe = smoothstep(-0.12, 0.12, sin(p.x * 1.25 + 0.6));
    o.low = mown * mix(0.74, 0.92, stripe); o.high = mown * mix(0.94, 1.16, stripe);
    o.tall = mix(tall, 0.2, clamp(age / 0.09, 0.0, 1.0)) * (1.0 + 0.8 * exp(-age * 9.0) * sin(age * 26.0));
    o.grown = 0.0; o.white = exp(-age * 7.0) * 0.55; o.gold = 0.0;
  }
#else
  int was = int(s.g);
  o.low = uRoots[own]; o.high = uTips[own];
  if ((bits & 32) != 0 && own > 0 && own < 9) { // the safe patch of a porch: a short, trimmed carpet with the emblem
    float best = 1e3; vec4 home = uHomes[0];
    for (int i = 0; i < ${SLOTS}; i++) { float d = distance(p, uHomes[i].xy); if (uHomes[i].z == float(own) && d < best) { best = d; home = uHomes[i]; } }
    o.tall = 0.17; o.grown = 0.0;
    float rim = smoothstep(home.w - 0.75, home.w - 0.55, best);
    vec3 pale = mix(uTips[own], vec3(1.0), 0.3);
    o.low = mix(pale, uRoots[own], 0.25 + 0.5 * rim); o.high = mix(pale, uTips[own], rim);
    o.mark = uEmblem[own]; o.uvw = vec3((p - home.xy) / 3.5 + 0.5, float(own) + 7.0);
    o.ink = best < 1.74 ? 1.0 : 0.0;
  } else if (own == 0 || own == 9) {
    float full = own == 9 ? 1.16 : 0.92;
    if (own == 0) { o.low *= 0.7; o.high = mix(o.high * 0.8, vec3(0.17, 0.58, 0.06), 0.34 * r); } // on average #2c8a45, so every player colour glows against it
    o.tall = full * mix(0.18, 1.0, back(clamp((age - r * 0.3) / 0.75, 0.0, 1.0)));
    if (own == 9) { o.gold = 1.0; o.white = exp(-age * 2.5) * 0.6; }
  } else {
    float k = clamp((age - uRegrow - r * 0.7) / 0.6, 0.0, 1.0), up = back(k), wasTall = was == 0 ? 0.9 : was == 9 ? 1.16 : 0.55;
    float stub = mix(wasTall, 0.2, clamp(age / 0.08, 0.0, 1.0)) * (1.0 + 1.1 * exp(-age * 8.0) * sin(age * 24.0));
    vec3 pale = mix(uTips[own], vec3(1.0), 0.45);
    o.tall = mix(stub, 0.56, up); o.grown = k;
    o.low = mix(pale * 0.86, uRoots[own], k); o.high = mix(pale, uTips[own], k);
    o.mark = mix(uTips[own] * 0.94, uRoots[own], k); o.uvw.z = float(own) - 1.0;
    o.ink = mix(1.0, 0.16 + 0.34 * uStrong, k);
    o.white = exp(-age * 7.0) * 0.6;
    // In the first moment the falling blades still have the old colour.
    float flip = 1.0 - smoothstep(0.02, 0.09, age);
    o.high = mix(o.high, uTips[was], flip); o.low = mix(o.low, uRoots[was], flip);
  }
  if (uRent >= 0.0 && own > 0 && own < 9) { // Rent Day: coins of light run from the porch over all the land
    float d = 1e3;
    for (int i = 0; i < ${SLOTS}; i++) if (uHomes[i].z == float(own)) d = min(d, distance(p, uHomes[i].xy));
    float wave = 1.0 - smoothstep(0.0, 2.6, abs(d - uRent));
    o.high = mix(o.high, vec3(1.0, 0.82, 0.16), wave * 0.8); o.low = mix(o.low, vec3(0.95, 0.55, 0.05), wave * 0.6);
    o.tall *= 1.0 + wave * 0.55; o.gold = max(o.gold, wave);
  }
  if ((bits & 64) != 0 && uSleep.x + uSleep.y > 0.001) { // lava cracks the lawn open, ice creeps over it
    vec3 glow = uSleep.z < 0.5 ? mix(vec3(1.0, 0.22, 0.02), vec3(1.0, 0.75, 0.15), 0.5 + 0.5 * sin(uTime * 7.0 + p.x * 0.9 + r * 5.0)) : vec3(0.86, 0.96, 1.0);
    o.low = mix(o.low, glow, max(uSleep.x, uSleep.y * 0.9)); o.high = mix(o.high, uSleep.z < 0.5 ? vec3(0.32, 0.09, 0.04) : glow, max(uSleep.x, uSleep.y * 0.55));
    o.ink *= 1.0 - max(uSleep.x, uSleep.y * 0.6);
    o.hit = max(o.hit, uSleep.z < 0.5 ? uSleep.y * 0.45 * (1.0 - uSleep.x) : 0.0);
    o.tall *= (1.0 - uSleep.x) * (1.0 - uSleep.y * 0.3);
  }
#endif
  return o;
}
/** Dashes that run along the last metres of the own ring, 0..1. */
float gapAt(vec2 p) {
  vec2 a = uGap.xy, d = uGap.zw - a;
  float l = max(length(d), 0.01), k = clamp(dot(p - a, d) / (l * l), 0.0, 1.0), off = distance(p, a + d * k);
  float dash = smoothstep(0.30, 0.42, abs(fract(k * l * 0.55 - uTime * 1.6) - 0.5));
  float goal = 1.0 - smoothstep(0.75, 1.25, abs(distance(p, uGap.zw) - 1.1 - 0.25 * sin(uTime * 6.0)) * 2.4);
  return max((1.0 - smoothstep(0.32, 0.62, off)) * dash, goal);
}
ivec2 cellAt(vec2 p) { return ivec2(floor((p + uField.zw) * 2.0)); }
bool inField(ivec2 c) { return c.x >= 0 && c.y >= 0 && c.x < int(uField.x) && c.y < int(uField.y); }
`;
