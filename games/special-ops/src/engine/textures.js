// textures.js: every texture in the game, synthesized on the GPU when it is first asked for.
// There are no image files. A texture is a fragment shader drawn once into a render target with
// mipmaps, so a 2048 surface costs milliseconds and nothing to download.
//
// How a surface is made: its shader (a `surface(uv, s)` function written against the tiling noise
// library below) is drawn into a work buffer of four quarters: colour + tint mask, occlusion/roughness/
// metalness, and height in metres packed into 24 bits. A second, shared pass turns the height into a
// normal map (true slopes, because both height and tile size are in metres), adds occlusion for
// crevices and writes the three final textures with mipmaps.
// Every pass has ONE output on purpose: with several outputs the Direct3D backend of Chrome compiles
// the shader a second time at the first draw, on the main thread, which defeats compiling them all
// side by side beforehand (measured: 4.5 s instead of 0.7 s for the whole library).
//
// Exported API
//   createTextureLib(renderer, opts) -> lib
//       opts.size        512 | 1024 | 2048: base size by quality tier (default 1024). At 2048 only colour is that
//                        large; normals and the packed map stay at 1024
//       opts.anisotropy  wanted anisotropic filtering (default 8; capped by the GPU)
//       opts.packedSize  the normals and the packed map no larger than this (default 1024; 512 on a phone)
//   lib.get(name) -> set          the textures of that name, made now if they do not exist yet
//   lib.info(name) -> object      the same description without making anything: { name, kind, tile, size,
//                                 alphaInMap, wet, detail, frames }
//   lib.has(name) -> boolean      true when the name is known
//   lib.warm(names, onProgress) -> Promise   makes many (default: all), compiling their shaders side by side
//                                 first; onProgress(fraction 0..1, name) after each; yields between sets
//   lib.names(kind) -> string[]   every known name, or those of one kind
//   lib.stats() -> { sets, textures, bytes, ms, compileMs }   what exists now: GPU bytes (mipmaps included), ms spent
//                                 in all, and the part of it spent waiting for shaders to compile in warm()
//   lib.dispose()
//   TEXTURE_NAMES                 every name, in the order warm() makes them
//   CONTAINER_WALL                { ribs, width, height }: what one repeat of 'corrugated' covers
//
// A set (what get returns)
//   name, kind            kind is 'surface' | 'decal' | 'fx' | 'detail' | 'noise'
//   map                   colour, sRGB. Alpha is the TINT MASK: 1 where paint or cloth takes a tint colour,
//                         0 where rust, bare metal or dirt shows through. When alphaInMap is true, alpha is
//                         coverage instead (holes of the grate, glass, decals) and the tint mask is in ormMap.a
//   normalMap             two-channel (RG) tangent-space normals, +Y up (OpenGL), or null
//   ormMap                R occlusion, G roughness, B metalness (where three.js reads them), or null.
//                         A is the tint mask when alphaInMap, a puddle mask (1 = lowest ground) when wet
//   tile                  [u, v] metres one repeat covers; for a decal, the size it is drawn at. The textures of
//                         surfaces and decals already carry repeat = 1 / tile, so geometry with UVs in metres
//                         (engine/geo.js) shows a surface at real size and a decal fills a quad of its size.
//                         Effect textures have tile [1, 1]: UVs 0..1 (or a frame's u0..u1, v0..v1)
//   size                  [w, h] texels of the colour map
//   packedSize            [w, h] texels of normalMap and ormMap: the same, or half on the 2048 tier, where they
//                         are kept to 1024 (three-map sets only)
//   alphaInMap, wet       see above
//   detail                { name, tile, strength } of the close-up layer that suits this surface, or null
//   frames                atlas cells by name: { u0, v0, u1, v1, w, h, text } (w, h in texels), or null
//
// Names
//   surfaces  asphalt concrete concrete_dark dirt gravel metal_painted metal_bare metal_rust corrugated grate
//             wood plywood brick plaster tile lino rubber plastic fabric glass leather camo_a camo_b
//   decals    hole_metal hole_concrete hole_wood (colour + normal + orm), decal_leak decal_stripes
//             decal_number (colour only; white stencil paint to tint. Frames: line0..line2 the three shipping
//             lines, id0..id7 container numbers, '1'..'10', size0, size1, gross, tare, net, cap, caution, keepclear)
//   fx        fx_muzzle (frames star, side, prong, burst) fx_smoke (a..d) fx_dust (a..d) fx_spark fx_glow fx_tracer
//             colour with straight alpha; streaks point along +U
//   detail    detail_grit detail_metal detail_weave detail_fiber: RG normal, B tone (0.5 neutral), A occlusion
//   noise     noise_blue (128, four channels, nearest, for dithering) noise_macro (four smooth fields, for
//             breaking up repeats over tens of metres)

import { THREE, compileShaders } from '../three.js';
import { RIB } from './geo.js';

// ---------------------------------------------------------------- numbers worth changing in one place

const DEFAULT_SIZE = 1024;
const DEFAULT_ANISOTROPY = 8;
const MIN_SURFACE_SIZE = 256;
// Normals and the packed map are stored no larger than this, colour up to the base size
// (docs/spec/look_lens_light_audio.md 10.2: colour at most 2048, normal and specular at most 1024).
const PACKED_MAX_SIZE = 1024;
const CONTAINER_RIBS = 8;             // ribs in one repeat of 'corrugated'
const CONTAINER_WALL_HEIGHT = 2.5;    // metres: a container's height (docs/spec/level_yard2.md 3); one repeat upward
const HOLE_SIZE = 0.1;                // metres: a bullet-hole decal is 10 cm square (docs/spec/look_lens_light_audio.md 7.4)
const THREAD_PITCH = 0.001;           // metres between threads of 'fabric'
const TEXELS_PER_THREAD = 4;
// The names painted on the yard's three kinds of container (docs/spec/level_yard2.md 6.1).
const SHIPPING_LINES = ['IRONWAKE', 'NORTHLINE', 'TIDEMARK'];
// The two team colourways of the camouflage cloth, as sRGB bytes: base, three shapes, small spots.
const CAMO_A = [[124, 122, 88], [82, 90, 56], [72, 56, 40], [44, 54, 38], [168, 160, 126]];
const CAMO_B = [[184, 164, 124], [150, 126, 92], [112, 88, 62], [206, 192, 158], [86, 66, 50]];

export const CONTAINER_WALL = { ribs: CONTAINER_RIBS, width: CONTAINER_RIBS * RIB.pitch, height: CONTAINER_WALL_HEIGHT };

// ---------------------------------------------------------------- GLSL: the tiling noise library

const f = (n) => (Number.isInteger(n) ? n + '.0' : String(n));
const rgb = (c) => `srgb(${f(c[0])}, ${f(c[1])}, ${f(c[2])})`;

const VERT = `
in vec3 position;
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// Everything here repeats exactly across the texture: every noise takes its period, and the caller
// passes a whole number of cells per repeat.
const LIB = `
precision highp float;
precision highp int;
precision highp sampler2D;
uniform vec2 uSize;
uniform vec2 uTile;
#define PI 3.14159265359
#define TAU 6.28318530718
#define sat(x) clamp(x, 0.0, 1.0)

vec3 srgb(float r, float g, float b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }

// Integer hashing: the same bits on every GPU, so a texture looks the same everywhere.
uint hashU(uint x) { x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
uint hashC(ivec2 p, int s) { return hashU(uint(p.x) + hashU(uint(p.y) + hashU(uint(s) + uint(SEED) * 7919U))); }
float h1(ivec2 p, int s) { return float(hashC(p, s) >> 8) / 16777216.0; }
vec2 h2(ivec2 p, int s) { uint n = hashC(p, s); return vec2(float(n & 0xffffU), float(n >> 16)) / 65536.0; }
vec3 h3(ivec2 p, int s) { uint n = hashC(p, s); uint m = hashU(n ^ 0x9e3779b9U); return vec3(float(n & 0xffffU), float(n >> 16), float(m & 0xffffU)) / 65536.0; }
vec4 h4(ivec2 p, int s) { uint n = hashC(p, s); uint m = hashU(n ^ 0x9e3779b9U); return vec4(float(n & 0xffffU), float(n >> 16), float(m & 0xffffU), float(m >> 16)) / 65536.0; }
ivec2 wrapC(vec2 c, vec2 per) { return ivec2(mod(c, per) + 0.5); }

// Value noise, 0..1.
float vnoise(vec2 p, vec2 per, int s) {
  vec2 i = floor(p); vec2 fr = p - i; vec2 u = fr * fr * (3.0 - 2.0 * fr);
  ivec2 a = wrapC(i, per); ivec2 b = wrapC(i + 1.0, per);
  return mix(mix(h1(a, s), h1(ivec2(b.x, a.y), s), u.x), mix(h1(ivec2(a.x, b.y), s), h1(b, s), u.x), u.y);
}

// Gradient noise, about -1..1.
vec2 gradC(ivec2 c, int s) { float a = h1(c, s) * TAU; return vec2(cos(a), sin(a)); }
float gnoise(vec2 p, vec2 per, int s) {
  vec2 i = floor(p); vec2 fr = p - i; vec2 u = fr * fr * fr * (fr * (fr * 6.0 - 15.0) + 10.0);
  ivec2 a = wrapC(i, per); ivec2 b = wrapC(i + 1.0, per);
  float n00 = dot(gradC(a, s), fr);
  float n10 = dot(gradC(ivec2(b.x, a.y), s), fr - vec2(1.0, 0.0));
  float n01 = dot(gradC(ivec2(a.x, b.y), s), fr - vec2(0.0, 1.0));
  float n11 = dot(gradC(b, s), fr - vec2(1.0, 1.0));
  return mix(mix(n00, n10, u.x), mix(n01, n11, u.x), u.y) * 1.414;
}

// Fractal noise, about -0.7..0.7 (divided by the sum of its octaves' weights).
float fbm(vec2 p, vec2 per, int oct, float gain, int s) {
  float a = 1.0; float sum = 0.0; float norm = 0.0;
  for (int i = 0; i < oct; i++) {
    sum += a * gnoise(p, per, s + i * 31); norm += a; a *= gain; p *= 2.0; per *= 2.0;
  }
  return sum / norm;
}

// Ridged fractal noise, 0..1 with thin bright ridges.
float ridged(vec2 p, vec2 per, int oct, float gain, int s) {
  float a = 1.0; float sum = 0.0; float norm = 0.0;
  for (int i = 0; i < oct; i++) {
    float n = 1.0 - abs(gnoise(p, per, s + i * 31)); sum += a * n * n; norm += a; a *= gain; p *= 2.0; per *= 2.0;
  }
  return sum / norm;
}

// Worley cells: x distance to the nearest site, y to the second, z a random number of the nearest cell.
vec3 worley(vec2 p, vec2 per, float jit, int s) {
  vec2 ip = floor(p); vec2 fp = p - ip; float d1 = 8.0; float d2 = 8.0; float id = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j)); ivec2 c = wrapC(ip + g, per);
      vec2 r = g + 0.5 + (h2(c, s) - 0.5) * jit - fp; float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; id = h1(c, s + 101); } else if (d < d2) { d2 = d; }
    }
  }
  return vec3(sqrt(d1), sqrt(d2), id);
}

// Voronoi with true border distance: x distance to the nearest cell border, y the cell's random number.
vec2 voronoi(vec2 p, vec2 per, int s) {
  vec2 ip = floor(p); vec2 fp = p - ip; vec2 mg = vec2(0.0); vec2 mr = vec2(0.0); float md = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 r = g + h2(wrapC(ip + g, per), s) - fp; float d = dot(r, r);
      if (d < md) { md = d; mr = r; mg = g; }
    }
  }
  md = 8.0;
  for (int j = -2; j <= 2; j++) {
    for (int i = -2; i <= 2; i++) {
      if (i == 0 && j == 0) continue;
      vec2 g = mg + vec2(float(i), float(j));
      vec2 r = g + h2(wrapC(ip + g, per), s) - fp;
      md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
    }
  }
  return vec2(md, h1(wrapC(ip + mg, per), s + 101));
}

// Domain warp: a small offset to add to uv before another noise.
vec2 warp(vec2 uv, float freq, float amp, int s) {
  return uv + amp * vec2(fbm(uv * freq, vec2(freq), 3, 0.5, s), fbm(uv * freq, vec2(freq), 3, 0.5, s + 7));
}

float sdBox(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }

// Thin straight scratches, one per cell of a grid. width and the lengths are in cells (length at
// most 1); dir is the angle they favour, spread how far they stray from it.
float scratches(vec2 uv, vec2 cells, float width, float lmin, float lmax, float dir, float spread, int s) {
  vec2 p = uv * cells; vec2 ip = floor(p); float m = 0.0;
  // A scratch thinner than the texture can draw keeps its weight, not its contrast.
  float asked = width;
  width = max(width, 1.5 * cells.x / uSize.x);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 c = ip + vec2(float(i), float(j)); ivec2 w = wrapC(c, cells);
      vec4 r = h4(w, s); float r5 = h1(w, s + 57);
      float a = dir + (r.z - 0.5) * spread; vec2 d = vec2(cos(a), sin(a));
      float len = mix(lmin, lmax, r.w * r.w);
      vec2 q = p - (c + r.xy); float t = clamp(dot(q, d), -len, len);
      float line = 1.0 - smoothstep(width * 0.5, width, length(q - d * t));
      m = max(m, line * (1.0 - smoothstep(0.5 * len, len, abs(t))) * smoothstep(0.45, 1.0, r5));
    }
  }
  return m * max(asked / width, 0.3);
}

// Streaks that start at scattered points and run DOWN (toward v = 0), widening and fading: rust runs,
// rain tracks. cells: columns and rows of starting points; len: longest run in rows (at most 2);
// width in columns; oy, jy: where in its row a run starts, and how much that varies.
float drips(vec2 uv, vec2 cells, float len, float width, float oy, float jy, int s) {
  vec2 p = uv * cells; vec2 ip = floor(p); float m = 0.0;
  for (int j = 0; j <= 2; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 c = ip + vec2(float(i), float(j)); vec4 r = h4(wrapC(c, cells), s);
      vec2 o = c + vec2(r.x, oy + (r.y - 0.5) * jy);
      float dy = o.y - p.y; float run = len * (0.25 + 0.75 * r.z);
      if (dy < 0.0 || dy > run) continue;
      float t = dy / run;
      float wd = width * (0.45 + 0.9 * t) * (0.6 + 0.8 * r.w);
      float dx = (p.x - o.x - 0.1 * sin(dy * 5.0 + r.w * TAU) * t) / wd;
      m = max(m, exp(-dx * dx * 2.0) * (1.0 - t) * (1.0 - t) * smoothstep(0.0, 0.04, t) * (0.5 + 0.5 * r.w));
    }
  }
  return m;
}

// Wear that grows from edges: edge is 0..1 "how exposed", n a noise, amount how worn.
float edgeWear(float edge, float n, float amount) {
  return smoothstep(1.0 - amount - 0.06, 1.0 - amount + 0.06, edge * 0.6 + n * 0.55 + 0.2);
}

// A grid of panels of the given size in metres: distance in metres to the nearest seam.
float panelLines(vec2 m, vec2 panel) {
  vec2 q = (0.5 - abs(fract(m / panel) - 0.5)) * panel;
  return min(q.x, q.y);
}

// Rivet or screw heads in rows along the panel seams: a 0..1 dome. sp: spacing, inset: distance of
// the row from the seam, r: head radius, all in metres.
float rivets(vec2 m, vec2 panel, float sp, float inset, float r) {
  vec2 q = fract(m / panel) * panel; vec2 e = min(q, panel - q);
  vec2 st = panel / max(vec2(1.0), floor(panel / sp + 0.5));
  vec2 g = (fract(q / st) - 0.5) * st;
  float d = min(length(vec2(e.x - inset, g.y)), length(vec2(e.y - inset, g.x)));
  return sqrt(sat(1.0 - d * d / (r * r)));
}

// Height in metres packed into 24 bits of an 8-bit target (range -0.25..0.25 m): exact on any GPU,
// with no float render target needed.
vec3 packH(float h) {
  float v = clamp(h * 2.0 + 0.5, 0.0, 1.0) * 16777215.0;
  float r = floor(v / 65536.0); float g = floor((v - r * 65536.0) / 256.0); float b = floor(v - r * 65536.0 - g * 256.0);
  return vec3(r, g, b) / 255.0;
}
float unpackH(vec3 c) {
  return (dot(floor(c * 255.0 + 0.5), vec3(65536.0, 256.0, 1.0)) / 16777215.0 - 0.5) * 0.5;
}

// Colour crosses the 8-bit work buffer in sRGB steps, as it will be stored in the end.
vec3 toSrgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
vec3 fromSrgb(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
`;

const SURFACE_HEAD = `
struct Surf { vec3 col; float tint; float h; float ao; float rough; float metal; float alpha; float wet; };
`;

// The work buffer is twice the texture's size each way: colour in the lower left quarter, occlusion/
// roughness/metalness in the lower right, packed height in the upper left.
const SURFACE_MAIN = `
layout(location = 0) out vec4 oColor;
void main() {
  vec2 quarter = step(uSize, gl_FragCoord.xy);
  int part = int(quarter.x + quarter.y * 2.0);
  if (part == 3) { oColor = vec4(0.0); return; }
  vec2 uv = (gl_FragCoord.xy - quarter * uSize) / uSize;
  Surf s = Surf(vec3(0.5), 1.0, 0.0, 1.0, 0.8, 0.0, 1.0, 0.0);
  surface(uv, s);
#ifdef ALPHA_IN_MAP
  float a0 = s.alpha; float a1 = s.tint;
#else
  float a0 = s.tint; float a1 = s.wet;
#endif
  if (part == 0) oColor = vec4(toSrgb(sat(s.col)), sat(a0));
  else if (part == 1) oColor = vec4(sat(s.ao), clamp(s.rough, 0.03, 1.0), sat(s.metal), sat(a1));
  else oColor = vec4(packH(s.h), 1.0);
}
`;

const FX_MAIN = `
layout(location = 0) out vec4 oColor;
void main() {
  oColor = fx(gl_FragCoord.xy / uSize);
}
`;

// The shared second pass. Reads the work buffer texel for texel; uPart picks what it writes:
// 0 colour, 1 normal, 2 occlusion/roughness/metalness, 3 a detail texture (normal, tone, occlusion).
const FINAL_BODY = `
uniform sampler2D tW;
uniform int uPart;
uniform int uStep;     // work texels per output texel: 2 when normals and the packed map are stored at half the colour's size
uniform vec2 uTexel;   // metres per texel
uniform vec3 uCav;     // crevice occlusion: strength, radius in texels, depth in metres that counts as fully hidden
ivec2 wrapP(ivec2 p) { return ivec2(mod(vec2(p), uSize) + 0.5); }
float H(ivec2 p) { return unpackH(texelFetch(tW, wrapP(p) + ivec2(0, int(uSize.y)), 0).rgb); }
// How far a texel sits below its surroundings, at two radii.
float cavity(ivec2 p) {
  float c = H(p); float sum = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.7854 + 0.3; vec2 o = vec2(cos(a), sin(a)) * uCav.y;
    sum += H(p + ivec2(o)) + H(p + ivec2(o * 3.0));
  }
  return sat((sum / 16.0 - c) / uCav.z) * uCav.x;
}
// Height of one output texel: the mean of the work texels under it.
float HB(ivec2 q) {
  float sum = 0.0;
  for (int j = 0; j < uStep; j++) for (int i = 0; i < uStep; i++) sum += H(q * uStep + ivec2(i, j));
  return sum / float(uStep * uStep);
}
vec2 slopeNormal(ivec2 p) {
  float l = HB(p + ivec2(-1, 0)); float r = HB(p + ivec2(1, 0)); float d = HB(p + ivec2(0, -1)); float u = HB(p + ivec2(0, 1));
  float ld = HB(p + ivec2(-1, -1)); float rd = HB(p + ivec2(1, -1)); float lu = HB(p + ivec2(-1, 1)); float ru = HB(p + ivec2(1, 1));
  // Scharr slopes: metres of height per metre of surface, so the normal is the real one.
  vec2 span = uTexel * float(uStep);
  float dx = (3.0 * (rd - ld) + 10.0 * (r - l) + 3.0 * (ru - lu)) / (32.0 * span.x);
  float dy = (3.0 * (lu - ld) + 10.0 * (u - d) + 3.0 * (ru - rd)) / (32.0 * span.y);
  // Half a step of noise before rounding to 8 bits: smooth slopes would otherwise band in reflections.
  return normalize(vec3(-dx, -dy, 1.0)).xy * 0.5 + 0.5 + (h2(p, 991) - 0.5) / 255.0;
}
layout(location = 0) out vec4 oColor;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  if (uPart == 0) {
    vec4 a = texelFetch(tW, p, 0);
    oColor = vec4(fromSrgb(a.rgb) * (1.0 - 0.3 * cavity(p)), a.a);
  } else if (uPart == 1) {
    oColor = vec4(slopeNormal(p), 0.0, 1.0);
  } else if (uPart == 2) {
    vec4 o = vec4(0.0); float cav = 0.0;
    for (int j = 0; j < uStep; j++) {
      for (int i = 0; i < uStep; i++) {
        ivec2 b = p * uStep + ivec2(i, j);
        o += texelFetch(tW, b + ivec2(int(uSize.x), 0), 0); cav += cavity(b);
      }
    }
    float n = float(uStep * uStep);
    o /= n;
    oColor = vec4(o.r * (1.0 - 0.7 * cav / n), o.gba);
  } else {
    float tone = fromSrgb(texelFetch(tW, p, 0).rgb).r;
    float occ = texelFetch(tW, p + ivec2(int(uSize.x), 0), 0).r;
    oColor = vec4(slopeNormal(p), tone, occ * (1.0 - 0.7 * cavity(p)));
  }
}
`;

// ---------------------------------------------------------------- GLSL: the surfaces

const G_ASPHALT = `
void surface(vec2 uv, inout Surf s) {
  vec2 wuv = warp(uv, 6.0, 0.012, 40);
  vec3 a1 = worley(uv * 230.0, vec2(230.0), 0.95, 1);
  vec3 a2 = worley(uv * 400.0, vec2(400.0), 0.95, 2);
  float st1 = 1.0 - smoothstep(0.18, 0.5, a1.x);
  float st2 = 1.0 - smoothstep(0.2, 0.55, a2.x);
  float big = fbm(uv * 3.0, vec2(3.0), 4, 0.5, 3);
  float mid = fbm(uv * 14.0, vec2(14.0), 4, 0.55, 4);
  float fine = fbm(uv * 96.0, vec2(96.0), 3, 0.5, 5);
  // Traffic polishes the bitumen off the stones: more stone shows where the surface is worn.
  float wear = sat(0.5 + 0.9 * mid + 0.2 * big);
  vec3 binder = mix(srgb(52.0, 52.0, 54.0), srgb(84.0, 83.0, 81.0), wear);
  vec3 stone = mix(srgb(98.0, 96.0, 92.0), srgb(164.0, 158.0, 148.0), a1.z);
  stone = mix(stone, srgb(126.0, 108.0, 90.0), step(0.86, a1.z) * 0.7);
  float show = st1 * (0.3 + 0.7 * wear);
  vec3 col = mix(binder, stone, show * 0.85);
  col = mix(col, mix(binder, vec3(0.3), 0.5), st2 * 0.3 * (0.4 + 0.6 * a2.z));
  col *= (0.92 + 0.22 * fine) * (1.0 + 0.12 * mid);
  float h = st1 * 0.0016 + st2 * 0.0007 + fine * 0.0003 + big * 0.0015 + mid * 0.001;
  float rough = mix(0.94, 0.8, show);
  float ao = 1.0 - 0.3 * (1.0 - st1) * (1.0 - st2);
  float tint = 1.0;
  // Fresher, darker patching in irregular fields, sealed at the edge.
  float pf = fbm(uv * 2.0 + 5.3, vec2(2.0), 3, 0.55, 11) + 0.03 * fine;
  float patch_ = smoothstep(0.27, 0.3, pf);
  float pedge = smoothstep(0.25, 0.27, pf) * (1.0 - smoothstep(0.29, 0.32, pf));
  col = mix(col, col * 0.86, patch_ * 0.85);
  rough = mix(rough, 0.92, patch_);
  // Cracks, and the cracks someone poured tar into.
  vec2 vo = voronoi(wuv * 4.0, vec2(4.0), 7);
  float sel = fbm(uv * 3.0 + 1.7, vec2(3.0), 3, 0.5, 8);
  float cw = max(0.004, 1.3 * 4.0 / uSize.x);
  float crack = (1.0 - smoothstep(cw * 0.35, cw, vo.x)) * smoothstep(-0.08, -0.2, sel);
  float tw = 0.014 + 0.006 * fbm(uv * 40.0, vec2(40.0), 2, 0.5, 10);
  float tar = max((1.0 - smoothstep(tw * 0.7, tw, vo.x)) * smoothstep(0.3, 0.4, sel), pedge * 0.4);
  // Oil that dripped from parked machines.
  float of = fbm(uv * 5.0 + 2.9, vec2(5.0), 4, 0.55, 12);
  float oil = smoothstep(0.36, 0.56, of) * (0.7 + 0.3 * fine);
  col *= mix(1.0, 0.55, oil);
  rough = mix(rough, 0.42, oil * 0.8);
  col = mix(col, srgb(34.0, 34.0, 36.0), tar * 0.9);
  rough = mix(rough, 0.5, tar);
  h = mix(h, big * 0.0015 + mid * 0.001 + 0.0022 + fine * 0.0001, tar);
  col *= 1.0 - 0.6 * crack;
  h -= crack * 0.003;
  ao *= 1.0 - 0.45 * crack;
  rough = mix(rough, 0.95, crack);
  s.col = col; s.h = h; s.rough = rough; s.ao = ao;
  s.tint = tint - max(tar, oil * 0.6);
  // Water stands where the ground is low.
  s.wet = sat(0.5 - big * 1.7 - mid * 0.35);
}
`;

const G_CONCRETE = `
void surface(vec2 uv, inout Surf s) {
  float big = fbm(uv * 3.0, vec2(3.0), 4, 0.5, 1);
  float mid = fbm(uv * 12.0, vec2(12.0), 4, 0.55, 2);
  float fine = fbm(uv * 80.0, vec2(80.0), 3, 0.6, 3);
  float grain = gnoise(uv * 400.0, vec2(400.0), 4);
  vec3 col = BASE * (1.0 + 0.16 * big + 0.12 * mid + 0.07 * fine);
  col = mix(col, col * vec3(1.05, 1.0, 0.93), sat(0.5 + mid));
  // Old water and dirt.
  float st = smoothstep(0.1, 0.45, fbm(uv * 4.0 + 3.1, vec2(4.0), 4, 0.6, 5));
  col *= mix(1.0, STAIN_TONE, st * STAIN);
  // Air holes left by the formwork, small and smaller.
  vec3 w = worley(uv * 140.0, vec2(140.0), 1.0, 6);
  vec3 w2 = worley(uv * 40.0, vec2(40.0), 1.0, 7);
  float pits = max(step(0.9, w.z) * (1.0 - smoothstep(0.08, 0.26, w.x)), step(0.93, w2.z) * (1.0 - smoothstep(0.05, 0.16, w2.x)));
  // Sand grains showing in the paste.
  vec3 w3 = worley(uv * 420.0, vec2(420.0), 1.0, 8);
  float speck = (1.0 - smoothstep(0.15, 0.4, w3.x)) * step(0.7, w3.z);
  col = mix(col, col * mix(0.7, 1.25, fract(w3.z * 7.0)), speck * 0.5);
  vec2 wuv = warp(uv, 8.0, 0.01, 9);
  vec2 vo = voronoi(wuv * 3.0, vec2(3.0), 11);
  float cw = max(0.0025, 2.0 * 3.0 / uSize.x);
  float crack = (1.0 - smoothstep(cw * 0.15, cw, vo.x)) * smoothstep(0.0, 0.25, fbm(uv * 3.0 + 0.7, vec2(3.0), 3, 0.5, 12));
  col *= 1.0 - 0.35 * pits - 0.6 * crack;
  s.col = col;
  s.h = big * 0.0015 + mid * 0.0008 + fine * 0.0004 + grain * 0.00012 - pits * 0.0025 - crack * 0.003;
  s.rough = 0.88 - 0.1 * sat(mid * 1.5) + 0.06 * st;
  s.ao = 1.0 - 0.5 * pits - 0.5 * crack;
  s.tint = 1.0 - 0.5 * st;
  s.wet = sat(0.5 - big * 1.8);
}
`;

const G_DIRT = `
void surface(vec2 uv, inout Surf s) {
  float big = fbm(uv * 3.0, vec2(3.0), 4, 0.5, 1);
  float mid = fbm(uv * 10.0, vec2(10.0), 5, 0.55, 2);
  float fine = fbm(uv * 64.0, vec2(64.0), 4, 0.6, 3);
  float lumps = ridged(uv * 18.0, vec2(18.0), 4, 0.5, 4);
  float moist = sat(0.5 - big * 1.2 - mid * 0.5);
  vec3 col = mix(srgb(152.0, 130.0, 100.0), srgb(94.0, 74.0, 54.0), moist) * (1.0 + 0.22 * fine + 0.14 * mid);
  vec3 w = worley(uv * 70.0, vec2(70.0), 1.0, 5);
  float peb = step(0.78, w.z) * (1.0 - smoothstep(0.12, 0.34, w.x));
  vec3 pcol = mix(srgb(120.0, 112.0, 100.0), srgb(172.0, 162.0, 146.0), fract(w.z * 13.0)) * (0.9 + 0.2 * fine);
  vec3 w2 = worley(uv * 220.0, vec2(220.0), 1.0, 6);
  float grit = (1.0 - smoothstep(0.1, 0.4, w2.x)) * step(0.5, w2.z);
  col = mix(col, col * mix(0.72, 1.3, fract(w2.z * 9.0)), grit * 0.6);
  col = mix(col, pcol, peb);
  // Mud that dried and cracked, only where water stood.
  vec2 vo = voronoi((uv + 0.01 * vec2(mid, fine)) * 9.0, vec2(9.0), 7);
  float cw = max(0.012, 1.5 * 9.0 / uSize.x);
  float crack = (1.0 - smoothstep(cw * 0.3, cw, vo.x)) * smoothstep(0.55, 0.8, moist);
  col *= 1.0 - 0.6 * crack;
  s.col = col;
  s.h = big * 0.006 + mid * 0.004 + (lumps - 0.5) * 0.005 + fine * 0.0012 + grit * 0.0008 + peb * 0.005 * (1.0 - w.x * 2.0) - crack * 0.005;
  s.rough = 0.95 - peb * 0.15;
  s.ao = 1.0 - 0.5 * crack - 0.25 * (1.0 - lumps);
  s.tint = 1.0 - peb;
  s.wet = sat(moist * 1.2 - 0.1);
}
`;

const G_GRAVEL = `
vec3 stoneCol(float id) {
  vec3 c = srgb(132.0, 130.0, 126.0);
  c = mix(c, srgb(166.0, 152.0, 128.0), step(0.3, id));
  c = mix(c, srgb(84.0, 82.0, 80.0), step(0.52, id));
  c = mix(c, srgb(196.0, 190.0, 180.0), step(0.68, id));
  c = mix(c, srgb(136.0, 102.0, 78.0), step(0.84, id));
  return c * (0.82 + 0.36 * fract(id * 23.0));
}
void stones(vec2 uv, float cells, int seed, float hgt, inout float h, inout vec3 col, inout float gap) {
  vec3 w = worley(uv * cells, vec2(cells), 1.0, seed);
  float edge = w.y - w.x;
  float dome = smoothstep(0.0, 0.5, edge) * (1.0 - 0.45 * w.x);
  float hh = dome * hgt * (0.55 + 0.45 * fract(w.z * 5.0));
  if (hh > h) { h = hh; col = stoneCol(w.z) * (0.7 + 0.3 * dome); gap = smoothstep(0.0, 0.16, edge); }
}
void surface(vec2 uv, inout Surf s) {
  float fine = fbm(uv * 120.0, vec2(120.0), 3, 0.6, 9);
  float mid = fbm(uv * 8.0, vec2(8.0), 4, 0.55, 8);
  // Sand between the stones.
  float h = 0.0015 + mid * 0.001; vec3 col = srgb(148.0, 132.0, 108.0) * (1.0 + 0.25 * fine); float gap = 1.0;
  stones(uv, 170.0, 3, 0.0045, h, col, gap);
  stones(uv + 0.37, 86.0, 2, 0.008, h, col, gap);
  stones(uv + 0.71, 44.0, 1, 0.013, h, col, gap);
  col *= (0.9 + 0.2 * fine) * (1.0 + 0.1 * mid);
  // Dust lies on everything.
  col = mix(col, srgb(150.0, 138.0, 118.0), 0.22 + 0.2 * sat(mid + 0.3));
  s.col = col * mix(0.55, 1.0, gap);
  s.h = h + fine * 0.0004;
  s.rough = 0.9 - 0.1 * gap * sat(0.5 + fine);
  s.ao = mix(0.55, 1.0, gap);
  s.tint = 1.0;
}
`;

const G_METAL_PAINTED = `
void surface(vec2 uv, inout Surf s) {
  float big = fbm(uv * 2.0, vec2(2.0), 3, 0.5, 1);
  float mid = fbm(uv * 9.0, vec2(9.0), 4, 0.55, 2);
  float chipN = fbm(uv * 28.0, vec2(28.0), 4, 0.55, 3);
  float peel = gnoise(uv * 380.0, vec2(380.0), 4);
  // The paint itself is neutral: the material's tint gives it its colour through the mask.
  vec3 col = vec3(0.6) * (1.0 + 0.07 * mid + 0.05 * big);
  float fade = sat(0.5 + 1.2 * big);
  float tint = 1.0 - 0.18 * fade;
  float rough = mix(0.42, 0.6, fade) + 0.04 * mid;
  float h = peel * 0.00003;
  float grime = smoothstep(0.0, 0.5, fbm(uv * 5.0 + 2.3, vec2(5.0), 4, 0.6, 5));
  col = mix(col, srgb(88.0, 78.0, 66.0), grime * 0.35); tint *= 1.0 - 0.3 * grime; rough += 0.15 * grime;
  float sc = max(scratches(uv, vec2(14.0), 0.012, 0.25, 0.9, 0.3, 2.6, 6), scratches(uv, vec2(23.0), 0.016, 0.2, 0.8, 1.9, 3.0, 7) * 0.8);
  col = mix(col, vec3(0.72), sc * 0.3); tint *= 1.0 - 0.3 * sc; rough = mix(rough, 0.34, sc * 0.4); h -= sc * 0.00004;
  // Chips open where a wear field is high: sharp-edged islands, primer at the rim, rust in the middle.
  float wearF = chipN * 0.55 + mid * 0.35 + big * 0.3;
  float gouge = scratches(uv, vec2(7.0), 0.007, 0.12, 0.5, 0.8, 3.1, 8);
  float chip = max(smoothstep(0.3, 0.33, wearF), smoothstep(0.35, 0.5, gouge));
  float deep = smoothstep(0.35, 0.41, wearF);
  vec3 rustc = mix(srgb(98.0, 48.0, 24.0), srgb(168.0, 92.0, 40.0), sat(0.5 + chipN * 2.0 + peel * 0.3));
  // Rust that crept under and over the paint around a chip, and ran down from it.
  float bloom = smoothstep(0.24, 0.3, wearF) * (1.0 - chip);
  col = mix(col, rustc * 1.1, bloom * 0.3); tint *= 1.0 - 0.3 * bloom; rough += 0.2 * bloom;
  float run = drips(uv, vec2(40.0, 5.0), 1.6, 0.25, 0.5, 1.0, 9) * smoothstep(-0.05, 0.25, mid + big);
  col = mix(col, rustc, run * 0.4); tint *= 1.0 - 0.5 * run;
  float steel = smoothstep(0.5, 0.7, gouge) * (1.0 - deep);
  col = mix(col, srgb(126.0, 62.0, 46.0), chip);
  col = mix(col, rustc, deep);
  col = mix(col, vec3(0.56, 0.55, 0.54), steel);
  tint = mix(tint, 0.0, chip);
  rough = mix(rough, 0.7, chip); rough = mix(rough, 0.88, deep); rough = mix(rough, 0.32, steel);
  s.col = col; s.tint = tint; s.rough = rough; s.metal = steel;
  s.h = h - chip * 0.00025 + deep * (0.0001 + 0.00015 * chipN);
  s.ao = 1.0 - 0.15 * chip;
}
`;

const G_METAL_BARE = `
void surface(vec2 uv, inout Surf s) {
  float big = fbm(uv * 2.0, vec2(2.0), 3, 0.5, 1);
  float mid = fbm(uv * 8.0, vec2(8.0), 4, 0.55, 2);
  // Rolling marks along U.
  float brush = fbm(vec2(uv.x * 4.0, uv.y * 300.0), vec2(4.0, 300.0), 3, 0.6, 3);
  float brush2 = gnoise(vec2(uv.x * 16.0, uv.y * 700.0), vec2(16.0, 700.0), 4);
  vec3 col = vec3(0.56, 0.57, 0.58) * (1.0 + 0.07 * brush + 0.05 * mid + 0.04 * big);
  float rough = 0.42 + 0.1 * mid + 0.07 * brush + 0.05 * big;
  float h = brush * 0.00002 + brush2 * 0.00001;
  float tar = smoothstep(0.1, 0.5, fbm(uv * 6.0 + 4.1, vec2(6.0), 4, 0.6, 5));
  col *= mix(1.0, 0.72, tar * 0.7); rough += 0.14 * tar;
  float sc = max(max(scratches(uv, vec2(11.0), 0.012, 0.3, 0.95, 0.2, 3.1, 6), scratches(uv, vec2(19.0), 0.014, 0.2, 0.8, 1.2, 3.1, 7) * 0.8),
    scratches(uv, vec2(31.0), 0.02, 0.2, 0.7, 2.4, 3.1, 8) * 0.6);
  col *= 1.0 + 0.1 * sc; rough = mix(rough, 0.3, sc * 0.4); h -= sc * 0.00003;
  vec3 w = worley(uv * 90.0, vec2(90.0), 1.0, 9);
  float speck = step(0.93, w.z) * sat((0.08 + 0.3 * fract(w.z * 17.0) - w.x) / 0.05) * smoothstep(-0.1, 0.3, mid);
  col = mix(col, srgb(120.0, 62.0, 30.0), speck);
  s.col = col; s.h = h; s.rough = mix(rough, 0.85, speck); s.metal = 1.0 - speck; s.tint = 1.0 - speck;
}
`;

const G_METAL_RUST = `
void surface(vec2 uv, inout Surf s) {
  float big = fbm(uv * 2.0, vec2(2.0), 3, 0.5, 1);
  float mid = fbm(uv * 8.0, vec2(8.0), 5, 0.55, 2);
  float fine = fbm(uv * 48.0, vec2(48.0), 4, 0.6, 3);
  vec3 w = worley(warp(uv, 10.0, 0.02, 20) * 60.0, vec2(60.0), 1.0, 4);
  vec3 w2 = worley(uv * 180.0, vec2(180.0), 1.0, 5);
  // Scale: flakes, each at its own level, with dark seams between.
  float flake = smoothstep(0.0, 0.07, w.y - w.x + 0.05 * fine);
  float lvl = floor(w.z * 4.0) / 4.0;
  float h = flake * lvl * 0.0006 + fine * 0.0003 + mid * 0.0006 - (1.0 - smoothstep(0.1, 0.35, w2.x)) * 0.0003;
  float t = sat(0.5 + mid * 1.2 + fine * 0.5);
  vec3 col = mix(srgb(64.0, 34.0, 22.0), srgb(132.0, 66.0, 30.0), smoothstep(0.2, 0.6, t));
  col = mix(col, srgb(176.0, 106.0, 48.0), smoothstep(0.62, 0.9, t) * 0.8);
  col = mix(col, srgb(96.0, 44.0, 26.0), smoothstep(0.0, 0.5, big) * 0.6);
  col = mix(col, srgb(40.0, 30.0, 28.0), (1.0 - flake) * 0.3);
  col *= 0.85 + 0.3 * w.z * flake;
  float run = drips(uv, vec2(48.0, 4.0), 2.0, 0.3, 0.5, 1.0, 6);
  col = mix(col, srgb(186.0, 116.0, 54.0), run * 0.35);
  // What is left of the paint: islands with broken edges.
  float pm = smoothstep(0.28, 0.31, fbm(uv * 5.0 + 1.3, vec2(5.0), 4, 0.6, 7) * 0.7 + fine * 0.25 + (w.z - 0.5) * 0.25 * flake);
  col = mix(col, vec3(0.58) * (1.0 + 0.1 * fine), pm);
  s.col = col; s.tint = pm * 0.95; s.rough = mix(0.9, 0.55, pm); s.h = h + pm * 0.00025;
  s.ao = 1.0 - 0.18 * (1.0 - flake);
  s.metal = 0.0;
}
`;

const G_CORRUGATED = `
const float RIBS = ${f(CONTAINER_RIBS)};
const float RIB_DEPTH = ${f(RIB.depth)};
const float RT = ${f(RIB.top)};
const float RS = ${f(RIB.slope)};
const float RB = ${f(RIB.bottom)};
float ribProfile(float x) {
  return x < RT ? 1.0 : x < RT + RS ? 1.0 - smoothstep(RT, RT + RS, x) : x < RT + RS + RB ? 0.0 : smoothstep(RT + RS + RB, 1.0, x);
}
void surface(vec2 uv, inout Surf s) {
  float x = fract(uv.x * RIBS);
  float prof = ribProfile(x);
  // The corners that stick out get knocked and scraped; dirt and water sit in the ones that go in.
  float dOuter = min(min(x, 1.0 - x), abs(x - RT));
  float dInner = min(abs(x - (RT + RS)), abs(x - (RT + RS + RB)));
  vec2 m = uv * uTile;
  vec2 F1 = floor(uTile * 0.7 + 0.5); vec2 F2 = floor(uTile * 3.0 + 0.5); vec2 F3 = floor(uTile * 14.0 + 0.5);
  float big = fbm(uv * F1, F1, 3, 0.5, 1);
  float mid = fbm(uv * F2, F2, 4, 0.55, 2);
  float chipN = fbm(uv * F3, F3, 5, 0.6, 3);
  // No dents here: the same dent would come round every repeat. A builder dents the geometry instead.
  float h = prof * RIB_DEPTH;
  // Paint: neutral, tinted by the material. Sun fades it toward chalk, more so high up.
  float fade = sat(0.5 + 1.3 * big + 0.25 * (uv.y - 0.5));
  vec3 col = vec3(0.6) * (1.0 + 0.06 * mid + 0.05 * big);
  float tint = 1.0 - 0.1 * fade;
  float rough = mix(0.45, 0.62, fade) + 0.05 * mid;
  float wash = fbm(vec2(uv.x * 90.0, uv.y * 3.0), vec2(90.0, 3.0), 3, 0.55, 4);
  col *= 1.0 + 0.06 * wash;
  float grime = ((1.0 - smoothstep(0.0, 0.07, dInner)) * 0.55 + (1.0 - prof) * 0.22) * (0.6 + 0.4 * mid);
  float splash = 1.0 - smoothstep(0.0, 0.55, m.y + 0.25 * mid + 0.1 * chipN);
  float topSeam = smoothstep(0.972, 0.985, uv.y);
  float edgeK = 1.0 - smoothstep(0.0, 0.035, dOuter);
  float wearF = chipN * 0.5 + mid * 0.3 + big * 0.22 + edgeK * 0.16
    + (1.0 - smoothstep(0.0, 0.25, m.y)) * 0.3 + topSeam * 0.2;
  float chip = smoothstep(0.33, 0.36, wearF);
  float deep = smoothstep(0.38, 0.44, wearF);
  float bloom = smoothstep(0.26, 0.33, wearF) * (1.0 - chip);
  // Rust runs: from the weld under the top rail, and from spots anywhere on the wall.
  float run = drips(uv, vec2(RIBS * 3.0, 1.0), 0.9, 0.3, 0.975, 0.02, 5);
  run = max(run, drips(uv, vec2(RIBS * 2.0, 4.0), 1.6, 0.35, 0.5, 1.0, 6) * 0.8) * (0.55 + 0.45 * mid);
  vec3 dirtC = srgb(104.0, 92.0, 76.0);
  vec3 rustc = mix(srgb(92.0, 44.0, 22.0), srgb(170.0, 94.0, 40.0), sat(0.5 + chipN * 1.8));
  col = mix(col, dirtC * 0.8, grime * 0.5); tint *= 1.0 - 0.45 * grime; rough += 0.2 * grime;
  col = mix(col, rustc * 1.15, bloom * 0.35); tint *= 1.0 - 0.4 * bloom; rough += 0.2 * bloom;
  col = mix(col, rustc * 1.05, run * 0.55); tint *= 1.0 - 0.7 * run; rough += 0.15 * run;
  col = mix(col, srgb(126.0, 60.0, 44.0), chip);
  col = mix(col, rustc, deep);
  tint = mix(tint, 0.0, chip);
  rough = mix(rough, 0.72, chip); rough = mix(rough, 0.9, deep);
  h += -chip * 0.0003 + deep * 0.0004 * (0.5 + chipN);
  // Dirt thrown up from the ground covers everything near the bottom.
  col = mix(col, dirtC, splash * 0.75); tint *= 1.0 - 0.8 * splash; rough = mix(rough, 0.95, splash * 0.8);
  s.col = col; s.tint = tint; s.rough = rough; s.h = h;
  s.ao = 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.05, dInner));
}
`;

const G_GRATE = `
void surface(vec2 uv, inout Surf s) {
  vec2 m = uv * uTile;
  float aa = uTile.x / uSize.x;
  // Pressed steel grating: rows of slots, every other row shifted half a slot. Over half of it is steel,
  // so far away, where the slots blur together, it closes to a plate instead of vanishing.
  vec2 cell = vec2(0.05, 0.02);
  float row = floor(m.y / cell.y);
  vec2 q = vec2(m.x + 0.5 * cell.x * mod(row, 2.0), m.y);
  vec2 fq = (fract(q / cell) - 0.5) * cell;
  float d = sdBox(fq, vec2(0.0125, 0.0)) - 0.0055;
  float hole = 1.0 - smoothstep(-aa, aa, d);
  // The press leaves a raised lip round every slot; boots wear it bright.
  float lip = exp(-d * d / (0.0022 * 0.0022)) * (1.0 - hole);
  float mid = fbm(uv * 6.0, vec2(6.0), 4, 0.55, 1);
  float fine = fbm(uv * 70.0, vec2(70.0), 3, 0.6, 2);
  vec3 w = worley(uv * 48.0, vec2(48.0), 1.0, 3);
  vec3 col = vec3(0.5, 0.51, 0.52) * (0.94 + 0.12 * w.z) * (1.0 + 0.08 * mid + 0.06 * fine);
  float rust = smoothstep(0.3, 0.55, lip * 0.3 + mid * 0.7 + fine * 0.35);
  col = mix(col, mix(srgb(96.0, 46.0, 24.0), srgb(160.0, 88.0, 40.0), sat(0.5 + fine * 2.0)), rust);
  float dirt = smoothstep(0.05, 0.45, fbm(uv * 4.0 + 1.3, vec2(4.0), 3, 0.55, 4)) * 0.5 * (1.0 - lip);
  col = mix(col, srgb(70.0, 62.0, 52.0), dirt * (1.0 - rust));
  float worn = lip * smoothstep(-0.2, 0.3, mid) * (1.0 - rust);
  col = mix(col, vec3(0.62, 0.63, 0.64), worn * 0.6);
  s.col = mix(col, vec3(0.015), hole);
  s.alpha = 1.0 - hole;
  s.h = lip * 0.0012 + fine * 0.00008 - hole * 0.004;
  s.metal = (1.0 - rust) * (1.0 - dirt);
  s.rough = mix(0.46 + 0.1 * mid - 0.14 * worn, 0.88, max(rust, dirt));
  s.tint = (1.0 - rust) * (1.0 - dirt);
  s.ao = 1.0 - 0.3 * (1.0 - smoothstep(0.0, 0.004, d)) * (1.0 - lip);
}
`;

const G_WOOD = `
const float PLANKS = 8.0;
void surface(vec2 uv, inout Surf s) {
  float row = floor(uv.y * PLANKS); float fy = fract(uv.y * PLANKS);
  int ri = int(row);
  vec4 rr = h4(ivec2(ri, 7), 1);
  // Every plank is cut from a different place and has one butt joint somewhere along the repeat.
  float jx = fract(uv.x - rr.y);
  float board = step(0.5, jx);
  vec4 rb = h4(ivec2(ri, 20 + int(board)), 2);
  float u = uv.x + rr.x + board * 0.37;
  float plankH = uTile.y / PLANKS;
  float jd = min(jx, 1.0 - jx) * uTile.x;
  float ed = min(fy, 1.0 - fy) * plankH;
  int sr = 10 + ri * 2 + int(board);
  // A knot on some boards bends the grain around itself.
  vec2 kc = vec2(fract(rr.y + 0.25 + 0.5 * board + 0.2 * (rb.z - 0.5)), 0.3 + 0.4 * rb.w);
  float kdx = abs(uv.x - kc.x); kdx = min(kdx, 1.0 - kdx) * uTile.x;
  float kd = length(vec2(kdx, (fy - kc.y) * plankH));
  float kr = 0.012 + 0.012 * rb.x;
  float hasKnot = step(0.45, rb.y);
  float knot = hasKnot * (1.0 - smoothstep(kr * 0.5, kr, kd));
  float bend = hasKnot * exp(-kd * kd / (kr * kr * 9.0));
  float wander = fbm(vec2(u * 3.0, fy * 2.0), vec2(3.0, 64.0), 3, 0.5, sr);
  float phase = fy * (5.0 + 3.0 * rb.x) + 2.2 * wander + 30.0 * rr.z + bend * 0.7 * clamp((fy - kc.y) * plankH / kr, -1.0, 1.0);
  float ring = abs(fract(phase) - 0.5) * 2.0;
  float late = smoothstep(0.7, 0.98, ring);
  float fib = fbm(vec2(u * 24.0, fy * 40.0), vec2(24.0, 4096.0), 3, 0.6, sr + 3);
  float fib2 = gnoise(vec2(u * 90.0, fy * 110.0), vec2(90.0, 4096.0), sr + 5);
  float big = fbm(uv * 3.0, vec2(3.0), 3, 0.5, 4);
  vec3 col = mix(srgb(134.0, 104.0, 72.0), srgb(170.0, 142.0, 106.0), rb.x);
  col = mix(col, srgb(92.0, 70.0, 48.0), step(0.8, rb.z) * 0.6);
  // Weather turns it grey.
  float grey = sat(0.45 + 0.9 * big + 0.4 * (rb.w - 0.5));
  col = mix(col, srgb(138.0, 132.0, 122.0), grey * 0.7);
  col *= (1.0 - 0.3 * late) * (1.0 + 0.12 * fib + 0.06 * fib2);
  col = mix(col, srgb(58.0, 40.0, 26.0), knot * 0.85);
  col *= 1.0 - 0.3 * hasKnot * (1.0 - smoothstep(kr, kr * 1.6, kd)) * (1.0 - knot);
  // Splits along the grain.
  float split = scratches(uv, vec2(5.0, 40.0), 0.05, 0.3, 0.9, 0.0, 0.05, 9);
  col *= 1.0 - 0.6 * split;
  float h = late * 0.0003 + fib * 0.00025 + fib2 * 0.00008 - split * 0.0006 - knot * 0.0004;
  // Gaps between planks and at the joints, with the arris worn round.
  float gap = max(1.0 - smoothstep(0.0012, 0.003, ed), 1.0 - smoothstep(0.0008, 0.002, jd));
  h -= 0.0025 * (1.0 - smoothstep(0.0, 0.009, ed)) + 0.0015 * (1.0 - smoothstep(0.0, 0.006, jd)) + gap * 0.006;
  col = mix(col, srgb(26.0, 20.0, 15.0), gap);
  // Two nails near each board end, with the stain they leave.
  vec2 np = vec2(jd - 0.03, (abs(fy - 0.5) - 0.27) * plankH);
  float nd = length(np);
  float nail = 1.0 - smoothstep(0.0028, 0.0038, nd);
  col = mix(col, srgb(88.0, 52.0, 30.0), (1.0 - smoothstep(0.003, 0.012, nd)) * 0.5);
  col = mix(col, srgb(52.0, 48.0, 46.0), nail);
  s.col = col; s.h = h - nail * 0.0006;
  s.rough = mix(0.8 + 0.08 * fib, 0.55, nail); s.metal = nail * 0.8;
  s.ao = 1.0 - 0.7 * gap - 0.3 * split;
  s.tint = (1.0 - gap) * (1.0 - nail);
}
`;

const G_PLYWOOD = `
void surface(vec2 uv, inout Surf s) {
  vec2 m = uv * uTile;
  vec2 panel = vec2(uTile.x * 0.5, uTile.y);
  float sheet = floor(uv.x * 2.0); float fx = fract(uv.x * 2.0);
  int si = int(sheet);
  // Rotary-cut veneer: wide wavy bands, the contours of a slow field, running along V.
  float field = fx * 9.0 + 3.0 * fbm(vec2(fx * 2.0, uv.y * 2.0), vec2(64.0, 2.0), 3, 0.5, 10 + si);
  float band = smoothstep(0.15, 0.95, abs(fract(field) - 0.5) * 2.0);
  float pores = fbm(vec2(fx * 220.0, uv.y * 12.0), vec2(4096.0, 12.0), 3, 0.6, 20 + si);
  float big = fbm(uv * 2.0, vec2(2.0), 3, 0.5, 1);
  float mid = fbm(uv * 9.0, vec2(9.0), 4, 0.55, 2);
  vec3 col = mix(srgb(198.0, 166.0, 120.0), srgb(160.0, 124.0, 82.0), band) * (1.0 + 0.08 * pores + 0.05 * mid);
  float rough = 0.72 + 0.06 * pores;
  // Boots and pallets: a dark traffic film, scuffs and fine scratches.
  float film = smoothstep(-0.1, 0.5, big + 0.5 * mid);
  col = mix(col, col * 0.6 + srgb(58.0, 48.0, 38.0) * 0.25, film * 0.6); rough -= 0.12 * film;
  float scuff = scratches(uv, vec2(6.0), 0.05, 0.4, 1.0, 1.57, 0.6, 5);
  col = mix(col, srgb(40.0, 36.0, 32.0), scuff * 0.3);
  float sc = max(scratches(uv, vec2(13.0), 0.012, 0.3, 0.9, 0.3, 3.1, 6), scratches(uv, vec2(21.0), 0.016, 0.2, 0.8, 1.6, 3.1, 7) * 0.7);
  col = mix(col, srgb(214.0, 190.0, 150.0), sc * 0.25);
  float stain = smoothstep(0.25, 0.45, fbm(uv * 4.0 + 6.1, vec2(4.0), 4, 0.6, 8));
  col *= 1.0 - 0.3 * stain;
  float seamD = panelLines(m, panel);
  float seam = 1.0 - smoothstep(0.001, 0.0028, seamD);
  float screw = rivets(m, panel, 0.305, 0.03, 0.0055);
  col = mix(col, srgb(30.0, 24.0, 18.0), seam);
  col = mix(col, srgb(70.0, 68.0, 66.0), step(0.01, screw));
  s.col = col;
  s.h = pores * 0.00012 + band * 0.00005 - sc * 0.00008 - seam * 0.0025 - step(0.01, screw) * (0.0012 - screw * 0.0005) - 0.0008 * (1.0 - smoothstep(0.0, 0.006, seamD));
  s.rough = mix(rough, 0.45, step(0.01, screw)); s.metal = step(0.01, screw) * 0.9;
  s.ao = 1.0 - 0.6 * seam - 0.4 * step(0.01, screw) * (1.0 - screw);
  s.tint = (1.0 - seam) * (1.0 - step(0.01, screw)) * (1.0 - 0.5 * scuff);
}
`;

const G_BRICK = `
const vec2 BR = vec2(8.0, 24.0);
void surface(vec2 uv, inout Surf s) {
  float row = floor(uv.y * BR.y);
  float bxp = uv.x * BR.x + mod(row, 2.0) * 0.5;
  vec2 fr = vec2(fract(bxp), fract(uv.y * BR.y));
  ivec2 id = ivec2(int(mod(floor(bxp), BR.x) + 0.5), int(row));
  vec4 r = h4(id, 1);
  vec2 cell = uTile / BR;
  vec2 pm = (fr - 0.5) * cell;
  float n1 = fbm(uv * 48.0, vec2(48.0), 4, 0.6, 2);
  float n2 = fbm(uv * 160.0, vec2(160.0), 3, 0.6, 3);
  float aa = uTile.x / uSize.x;
  // The brick: a rounded box with nibbled edges, a few with a corner knocked off.
  vec2 cq = abs(pm) - (cell * 0.5 - 0.005);
  float corner = step(0.78, r.w) * (1.0 - smoothstep(0.0, 0.02, length(cq)));
  float d = sdBox(pm, cell * 0.5 - 0.005 - 0.003) - 0.003 + n1 * 0.002 + n2 * 0.0008 + corner * 0.007;
  float brick = 1.0 - smoothstep(-aa, aa, d);
  float soft = smoothstep(0.002, -0.004, d);
  vec3 c = mix(srgb(142.0, 72.0, 52.0), srgb(172.0, 94.0, 64.0), r.x);
  c = mix(c, srgb(104.0, 58.0, 48.0), step(0.75, r.y) * 0.8);
  c = mix(c, srgb(180.0, 122.0, 86.0), step(0.9, r.z) * 0.7);
  c *= 1.0 + 0.12 * n1 + 0.1 * n2;
  vec3 w = worley(uv * 300.0, vec2(300.0), 1.0, 4);
  float pit = step(0.85, w.z) * (1.0 - smoothstep(0.1, 0.35, w.x));
  c *= 1.0 - 0.35 * pit;
  vec3 mortar = srgb(158.0, 152.0, 140.0) * (1.0 + 0.12 * n2 + 0.08 * n1);
  vec3 col = mix(mortar, c, brick);
  float big = fbm(uv * 3.0, vec2(3.0), 4, 0.55, 5);
  col *= mix(1.0, 0.68, smoothstep(0.0, 0.5, big) * 0.7);
  // Salts that came out with the damp.
  float eff = smoothstep(0.25, 0.5, fbm(uv * 5.0 + 2.2, vec2(5.0), 4, 0.6, 6)) * (0.5 + 0.5 * n2);
  col = mix(col, vec3(0.62, 0.61, 0.58), eff * 0.3 * brick);
  float face = (r.x - 0.5) * 0.0015 + dot(pm, (r.yz - 0.5) * 0.02) + n1 * 0.0006 + n2 * 0.0003 - pit * 0.001;
  s.col = col;
  s.h = mix(-0.004 + n2 * 0.0006, face, soft);
  s.rough = mix(0.95, 0.86, brick);
  s.ao = mix(0.72, 1.0, soft);
  s.tint = mix(0.35, 1.0, brick);
}
`;

const G_PLASTER = `
void surface(vec2 uv, inout Surf s) {
  float big = fbm(uv * 2.0, vec2(2.0), 4, 0.5, 1);
  float mid = fbm(uv * 10.0, vec2(10.0), 4, 0.55, 2);
  float fine = fbm(uv * 90.0, vec2(90.0), 3, 0.6, 3);
  float roller = gnoise(uv * 420.0, vec2(420.0), 4);
  vec2 wv = warp(uv, 3.0, 0.03, 5);
  // The trowel's long strokes.
  float trowel = fbm(vec2(wv.x * 5.0, wv.y * 30.0), vec2(5.0, 30.0), 3, 0.5, 7);
  vec3 col = vec3(0.62) * (1.0 + 0.05 * big + 0.04 * mid);
  float tint = 1.0; float rough = 0.86 + 0.04 * fine;
  float h = trowel * 0.0005 + mid * 0.0004 + fine * 0.00015 + roller * 0.00006;
  // Damp: a yellowed patch with a darker tide line around it.
  float sf = fbm(uv * 4.0 + 1.9, vec2(4.0), 4, 0.55, 8);
  float stain = smoothstep(0.18, 0.4, sf);
  float tide = smoothstep(0.16, 0.2, sf) * (1.0 - smoothstep(0.2, 0.26, sf));
  col = mix(col, srgb(150.0, 128.0, 92.0), stain * 0.3 + tide * 0.3); tint *= 1.0 - 0.4 * stain;
  float sc = scratches(uv, vec2(7.0), 0.03, 0.3, 0.9, 0.2, 1.2, 9);
  col *= 1.0 - 0.1 * sc; rough -= 0.08 * sc;
  vec2 vo = voronoi(wv * 4.0, vec2(4.0), 10);
  float cw = max(0.003, 1.5 * 4.0 / uSize.x);
  float cgate = smoothstep(0.05, 0.3, fbm(uv * 3.0 + 0.4, vec2(3.0), 3, 0.5, 11));
  float crack = (1.0 - smoothstep(cw * 0.3, cw, vo.x)) * cgate;
  // Where the skim coat has come away, mostly along the cracks.
  float ff = fbm(uv * 7.0 + 3.3, vec2(7.0), 5, 0.6, 12) * 0.7 + (1.0 - smoothstep(0.0, 0.08, vo.x)) * 0.12 * cgate;
  float flake = smoothstep(0.33, 0.345, ff);
  vec3 under = srgb(128.0, 122.0, 112.0) * (1.0 + 0.15 * fine + 0.1 * mid);
  col = mix(col, under, flake); tint = mix(tint, 0.0, flake); rough = mix(rough, 0.95, flake);
  h += flake * (fine * 0.0006 - 0.0015);
  col *= 1.0 - 0.6 * crack * (1.0 - flake);
  s.col = col; s.tint = tint; s.rough = rough; s.h = h - crack * 0.001;
  s.ao = 1.0 - 0.3 * crack - 0.4 * smoothstep(0.3, 0.33, ff) * (1.0 - flake);
}
`;

// Earthen plaster over mud brick, as an old desert town wears it: lime wash worn thin, straw in the clay, patches
// put on later, and places where all of it has come away and the bricks stand bare.
const G_ADOBE = `
void surface(vec2 uv, inout Surf s) {
  float big = fbm(uv * 2.0, vec2(2.0), 5, 0.55, 1);
  float mid = fbm(uv * 9.0, vec2(9.0), 5, 0.55, 2);
  float fine = fbm(uv * 72.0, vec2(72.0), 4, 0.6, 3);
  vec2 wv = warp(uv, 4.0, 0.02, 5);
  float hand = fbm(vec2(wv.x * 14.0, wv.y * 9.0), vec2(14.0, 9.0), 4, 0.5, 7);
  // wash over clay: where it has worn the clay's own colour comes through
  float worn = smoothstep(-0.05, 0.42, fbm(uv * 5.0 + 0.7, vec2(5.0), 6, 0.62, 8) + 0.25 * fine);
  vec3 col = vec3(0.62) * (1.0 + 0.16 * big + 0.1 * mid + 0.07 * fine);
  col = mix(col, vec3(0.5, 0.43, 0.345) * (1.0 + 0.14 * mid + 0.12 * fine), worn * 0.62);
  float h = hand * 0.0035 + mid * 0.002 + fine * 0.0006 - worn * 0.0012;
  float rough = 0.94 - 0.04 * hand; float tint = 1.0; float ao = 1.0;
  // patches of newer clay, their rim standing proud
  float pf = fbm(uv * 3.0 + 4.1, vec2(3.0), 4, 0.5, 14);
  float patch1 = smoothstep(0.26, 0.275, pf); float rim = smoothstep(0.235, 0.265, pf) * (1.0 - smoothstep(0.275, 0.31, pf));
  col = mix(col, vec3(0.66, 0.6, 0.51) * (1.0 + 0.08 * mid + 0.06 * fine), patch1 * 0.7);
  h += patch1 * 0.0015 + rim * 0.0012;
  // straw, and the holes it left
  float st = scratches(uv, vec2(26.0), 0.035, 0.18, 0.5, 0.4, 3.1, 9);
  float st2 = scratches(uv + 0.37, vec2(19.0), 0.03, 0.15, 0.4, 1.7, 3.1, 10);
  col *= 1.0 + 0.2 * st * (1.0 - worn) - 0.24 * st2; h -= st2 * 0.0008;
  // dirt that ran down in the rain
  float run = fbm(vec2(uv.x * 34.0, uv.y * 2.0), vec2(34.0, 2.0), 4, 0.6, 11);
  col *= 1.0 - 0.17 * smoothstep(0.08, 0.42, run) * smoothstep(-0.1, 0.35, big);
  // cracks
  vec2 vo = voronoi(warp(uv, 7.0, 0.03, 15) * 5.0, vec2(5.0), 12);
  float cw = max(0.006, 1.6 * 5.0 / uSize.x);
  float crack = (1.0 - smoothstep(cw * 0.25, cw, vo.x)) * smoothstep(0.0, 0.25, fbm(uv * 4.0 + 2.4, vec2(4.0), 3, 0.5, 13));
  col *= 1.0 - 0.3 * crack; h -= crack * 0.002; ao -= 0.3 * crack;
  // bare brick
  float bf = fbm(uv * 3.0 + 7.7, vec2(3.0), 6, 0.6, 20) + 0.05 * fine;
  float bare = smoothstep(0.335, 0.347, bf); float lip = smoothstep(0.27, 0.338, bf) * (1.0 - bare);
  vec2 bn = vec2(10.0, 28.0);
  float row = floor(uv.y * bn.y); float bx = uv.x * bn.x + mod(row, 2.0) * 0.5;
  vec2 fr = vec2(fract(bx), fract(uv.y * bn.y)) - 0.5; ivec2 id = ivec2(int(mod(floor(bx), bn.x) + 0.5), int(row));
  vec4 r = h4(id, 21); vec2 cell = uTile / bn; vec2 pm = fr * cell;
  float d = sdBox(pm, cell * 0.5 - 0.016) - 0.006 + mid * 0.006 + fine * 0.004;
  float br = 1.0 - smoothstep(-0.004, 0.004, d);
  vec3 bc = mix(srgb(176.0, 138.0, 102.0), srgb(206.0, 170.0, 132.0), r.x) * (0.86 + 0.28 * r.y) * (1.0 + 0.2 * fine + 0.14 * mid);
  vec3 under = mix(srgb(150.0, 124.0, 96.0) * (1.0 + 0.2 * fine), bc, br);
  col = mix(col * (1.0 + 0.1 * lip), under, bare);
  tint = mix(tint, 0.25, bare);
  h = mix(h, -0.013 + br * 0.007 + fine * 0.0012 + (r.z - 0.5) * 0.004 * br, bare);
  ao = mix(ao, mix(0.5, 0.94, br), bare) * (1.0 - 0.35 * bare * (1.0 - smoothstep(0.347, 0.38, bf)));
  s.col = col; s.tint = tint; s.rough = rough; s.h = h; s.ao = ao;
}
`;

// Sand trodden hard: a crust with softer drifts on it, grit, small stones, cracks where water dried.
const G_SAND = `
void surface(vec2 uv, inout Surf s) {
  float big = fbm(uv * 2.0, vec2(2.0), 5, 0.55, 1);
  float mid = fbm(uv * 11.0, vec2(11.0), 5, 0.58, 2);
  float fine = fbm(uv * 80.0, vec2(80.0), 4, 0.62, 3);
  float drift = smoothstep(-0.12, 0.3, fbm(uv * 4.0 + 1.3, vec2(4.0), 5, 0.55, 4));
  vec2 wv = warp(uv, 5.0, 0.03, 5);
  float ripple = sin((wv.y * 30.0 + 0.5 * mid) * TAU) * drift;
  vec3 crust = vec3(0.56, 0.535, 0.5); vec3 soft = vec3(0.67, 0.63, 0.57);
  vec3 col = mix(crust, soft, drift * 0.8) * (1.0 + 0.11 * big + 0.1 * mid + 0.13 * fine);
  float h = big * 0.006 + mid * 0.004 + fine * 0.0012 + drift * 0.003 + ripple * 0.0007;
  vec3 g1 = worley(uv * 210.0, vec2(210.0), 1.0, 6);
  float grit = (1.0 - smoothstep(0.1, 0.4, g1.x)) * step(0.45, g1.z) * (1.0 - drift * 0.6);
  col = mix(col, col * mix(0.62, 1.35, fract(g1.z * 9.0)), grit * 0.7); h += grit * 0.0009;
  float ao = 1.0; float tint = 1.0;
  for (int k = 0; k < 2; k++) {
    float n = k == 0 ? 54.0 : 22.0; float lim = k == 0 ? 0.86 : 0.975;
    vec3 w = worley(uv * n + fine * 0.05, vec2(n), 1.0, 7 + k);
    float on = step(lim, w.z); float sz = 0.2 + 0.2 * fract(w.z * 31.0);
    float st = on * (1.0 - smoothstep(sz * 0.7, sz, w.x));
    float shade = on * (1.0 - smoothstep(sz, sz * 1.7, w.x)) * (1.0 - st);
    vec3 sc = mix(srgb(150.0, 134.0, 112.0), srgb(206.0, 194.0, 172.0), fract(w.z * 17.0)) * (1.0 + 0.2 * fine);
    col = mix(col * (1.0 - 0.1 * shade), sc, st); tint = mix(tint, 0.3, st);
    h += st * (k == 0 ? 0.005 : 0.012) * (1.0 - w.x / sz * 0.8); ao -= 0.1 * shade;
  }
  vec2 vo = voronoi(wv * 7.0, vec2(7.0), 12);
  float cw = max(0.008, 1.6 * 7.0 / uSize.x);
  float crack = (1.0 - smoothstep(cw * 0.3, cw, vo.x)) * (1.0 - smoothstep(0.0, 0.3, drift)) * smoothstep(0.0, 0.3, big + 0.1);
  col *= 1.0 - 0.4 * crack; h -= crack * 0.004;
  s.col = col; s.tint = tint; s.h = h; s.ao = ao - 0.3 * crack; s.rough = 0.96;
}
`;

const G_TILE = `
const float TN = 6.0;
void surface(vec2 uv, inout Surf s) {
  vec2 g = uv * TN; vec2 fr = fract(g) - 0.5;
  ivec2 ii = ivec2(mod(floor(g), TN) + 0.5);
  vec4 r = h4(ii, 1); vec4 r2 = h4(ii, 2);
  float cell = uTile.x / TN;
  vec2 pm = fr * cell;
  float aa = uTile.x / uSize.x;
  float d = sdBox(pm, vec2(cell * 0.5 - 0.0025 - 0.002)) - 0.002;
  float tileM = 1.0 - smoothstep(-aa, aa, d);
  float n1 = fbm(uv * 30.0, vec2(30.0), 4, 0.55, 3);
  float n2 = fbm(uv * 150.0, vec2(150.0), 3, 0.6, 4);
  // Glaze: every tile its own shade, set at its own slight tilt, so reflections break at the joints.
  vec3 col = vec3(0.62) * (0.94 + 0.1 * r.x) * (1.0 + 0.025 * n1);
  float rough = 0.14 + 0.1 * r.y * r.y + 0.08 * sat(n1 + 0.2);
  float film = smoothstep(0.0, 0.4, fbm(uv * 5.0 + 0.9, vec2(5.0), 4, 0.6, 5));
  rough += 0.2 * film; col *= 1.0 - 0.06 * film;
  float pillow = smoothstep(0.0, -0.008, d);
  float ht = -0.0008 * (1.0 - pillow) + dot(pm, (r.zw - 0.5) * 0.006) + (r2.x - 0.5) * 0.0004;
  // A crack across a few of them.
  float cr = 0.0;
  if (r2.y > 0.82) {
    float ang = r2.z * PI; vec2 n = vec2(cos(ang), sin(ang));
    float dd = abs(dot(pm, n) + (r2.w - 0.5) * 0.05 + 0.004 * sin(dot(pm, vec2(-n.y, n.x)) * 90.0));
    cr = 1.0 - smoothstep(aa * 0.6, aa * 1.6 + 0.0004, dd);
  }
  col *= 1.0 - 0.7 * cr; ht -= cr * 0.0006;
  float tint = 1.0;
  // Dirt creeps in from the joints.
  float edgeDirt = (1.0 - smoothstep(0.0, 0.012, -d)) * (0.4 + 0.6 * sat(n1 + 0.5)) * 0.55;
  col = mix(col, srgb(84.0, 76.0, 64.0), edgeDirt); tint -= edgeDirt; rough += 0.3 * edgeDirt;
  vec3 gcol = srgb(96.0, 92.0, 86.0) * (1.0 + 0.2 * n2 + 0.15 * n1);
  s.col = mix(gcol, col, tileM);
  s.h = mix(-0.0018 + n2 * 0.0003, ht, tileM);
  s.rough = mix(0.92, rough, tileM);
  s.tint = tint * tileM;
  s.ao = mix(0.7, 1.0, tileM) * (1.0 - 0.4 * cr);
}
`;

const G_LINO = `
void surface(vec2 uv, inout Surf s) {
  float big = fbm(uv * 2.0, vec2(2.0), 3, 0.5, 1);
  float mid = fbm(uv * 9.0, vec2(9.0), 4, 0.55, 2);
  // The printed chips of sheet vinyl, in two sizes.
  vec3 w1 = worley(uv * 200.0, vec2(200.0), 1.0, 3);
  vec3 w2 = worley(uv * 90.0, vec2(90.0), 1.0, 4);
  vec3 col = vec3(0.56);
  col = mix(col, vec3(0.56) * mix(0.72, 1.22, w1.z), (1.0 - smoothstep(0.2, 0.3, w1.x)) * 0.8);
  col = mix(col, vec3(0.56) * mix(0.6, 1.3, w2.z), (1.0 - smoothstep(0.22, 0.3, w2.x)) * step(0.6, w2.z) * 0.8);
  col *= 1.0 + 0.04 * mid;
  float tint = 1.0;
  float wear = smoothstep(-0.1, 0.4, big);
  float rough = 0.36 + 0.1 * mid + 0.18 * wear;
  col *= 1.0 - 0.05 * wear;
  // Black heel marks.
  float scuff = scratches(uv, vec2(5.0), 0.03, 0.3, 0.95, 0.5, 2.5, 5);
  col = mix(col, vec3(0.05), scuff * 0.4); tint *= 1.0 - 0.5 * scuff; rough = mix(rough, 0.6, scuff);
  float sc = max(scratches(uv, vec2(12.0), 0.012, 0.3, 0.9, 1.1, 3.1, 6), scratches(uv, vec2(20.0), 0.014, 0.2, 0.8, 2.3, 3.1, 7) * 0.7);
  rough = mix(rough, 0.62, sc * 0.6); col *= 1.0 + 0.06 * sc;
  float grime = smoothstep(0.1, 0.5, fbm(uv * 6.0 + 4.4, vec2(6.0), 4, 0.6, 8));
  col = mix(col, srgb(84.0, 74.0, 62.0), grime * 0.28); tint *= 1.0 - 0.3 * grime; rough += 0.15 * grime;
  float seam = 1.0 - smoothstep(0.001, 0.003, min(uv.x, 1.0 - uv.x) * uTile.x);
  col *= 1.0 - 0.5 * seam;
  s.col = col; s.tint = tint; s.rough = rough;
  s.h = gnoise(uv * 500.0, vec2(500.0), 9) * 0.00002 + mid * 0.0002 - seam * 0.0005 - sc * 0.00003;
  s.ao = 1.0 - 0.3 * seam;
}
`;

const G_RUBBER = `
void surface(vec2 uv, inout Surf s) {
  // Moulded rubber: a pebbled skin and nothing larger, so its small repeat never shows as a pattern.
  vec3 w = worley(uv * 110.0, vec2(110.0), 1.0, 1);
  float fine = fbm(uv * 120.0, vec2(120.0), 3, 0.6, 2);
  float bump = smoothstep(0.6, 0.1, w.x);
  // Dust keeps to the hollows between the bumps.
  float dust = (1.0 - bump) * 0.06;
  s.col = mix(vec3(0.6) * (1.0 + 0.05 * fine), srgb(150.0, 140.0, 124.0), dust);
  s.tint = 1.0 - dust;
  s.h = bump * 0.00014 + fine * 0.00004;
  s.rough = 0.8 - 0.08 * bump + 0.1 * dust;
  s.ao = 0.8 + 0.2 * bump;
}
`;

const G_PLASTIC = `
void surface(vec2 uv, inout Surf s) {
  // Moulded plastic: a fine stipple and the odd pale scuff; nothing large, so the small repeat never shows.
  float stip = gnoise(uv * 230.0, vec2(230.0), 1);
  float fine = fbm(uv * 60.0, vec2(60.0), 3, 0.6, 2);
  float mid = fbm(uv * 5.0, vec2(5.0), 3, 0.5, 3);
  float scuff = scratches(uv, vec2(7.0), 0.02, 0.2, 0.7, 0.4, 3.1, 4) * smoothstep(-0.1, 0.3, mid);
  s.col = mix(vec3(0.6) * (1.0 + 0.03 * fine + 0.02 * mid), vec3(0.5), scuff * 0.3);
  s.tint = 1.0 - 0.3 * scuff;
  s.h = stip * 0.00003 + fine * 0.00002 - scuff * 0.00002;
  s.rough = 0.46 + 0.06 * fine + 0.05 * mid + 0.25 * scuff;
  s.ao = 1.0;
}
`;

// A plain weave. THREADS is set from the texture size so a thread always gets enough texels.
const G_WEAVE_FN = `
float weave(vec2 uv, float threads, out float shade) {
  vec2 g = uv * threads; vec2 id = floor(g); vec2 fr = fract(g);
  bool over = mod(id.x + id.y, 2.0) > 0.5;
  // Where the upright thread is on top it runs along V and arches over the one beneath; elsewhere the other way.
  float across = over ? fr.x : fr.y;
  float along = over ? fr.y : fr.x;
  shade = over ? h1(ivec2(int(mod(id.x, threads)), 1), 1) : h1(ivec2(int(mod(id.y, threads)), 2), 2);
  float prof = sqrt(sat(1.0 - pow(abs(across - 0.5) * 2.0 / (0.8 + 0.14 * shade), 2.0)));
  return prof * (0.5 + 0.5 * sin(along * PI));
}
`;

const G_FABRIC = G_WEAVE_FN + `
void surface(vec2 uv, inout Surf s) {
  float shade;
  float hh = weave(uv, THREADS, shade);
  // Nothing larger than a thread: the repeat is a hand's width and any patch in it would show as a pattern.
  float fuzz = gnoise(uv * THREADS * 2.0, vec2(THREADS * 2.0), 3);
  s.col = vec3(0.6) * (0.92 + 0.16 * shade) * (0.74 + 0.26 * hh) * (1.0 + 0.04 * fuzz);
  s.tint = 1.0;
  s.h = hh * 0.00024;
  s.rough = 0.94 - 0.06 * hh;
  s.ao = 0.55 + 0.45 * hh;
}
`;

const G_LEATHER = `
void surface(vec2 uv, inout Surf s) {
  // Grain: small cells with creases between them, and a few longer wrinkles across.
  vec2 wv = warp(uv, 8.0, 0.01, 1);
  vec2 vo = voronoi(wv * 56.0, vec2(56.0), 2);
  float crease = 1.0 - smoothstep(0.0, 0.16, vo.x);
  float wrinkle = smoothstep(0.82, 0.98, ridged(uv * 7.0, vec2(7.0), 3, 0.5, 3));
  float fine = fbm(uv * 90.0, vec2(90.0), 3, 0.6, 4);
  s.col = vec3(0.6) * (0.96 + 0.08 * vo.y) * (1.0 + 0.05 * fine) * (1.0 - 0.3 * crease - 0.25 * wrinkle);
  s.tint = 1.0;
  s.h = -crease * 0.00009 - wrinkle * 0.00018 + fine * 0.00002 + (vo.y - 0.5) * 0.00003;
  s.rough = 0.5 + 0.12 * crease + 0.06 * fine;
  s.ao = 1.0 - 0.35 * crease - 0.3 * wrinkle;
}
`;

const camoGlsl = (c) => `
void surface(vec2 uv, inout Surf s) {
  vec2 wv = warp(uv, 4.0, 0.05, 1);
  // Shapes at four sizes, longer across than tall, laid over each other with hard edges.
  float a = fbm(wv * vec2(3.0, 5.0), vec2(3.0, 5.0), 4, 0.5, 3);
  float b = fbm(wv * vec2(5.0, 8.0) + 3.1, vec2(5.0, 8.0), 4, 0.5, 4);
  float c = fbm(wv * vec2(9.0, 13.0) + 7.7, vec2(9.0, 13.0), 3, 0.5, 5);
  float d = fbm(wv * vec2(18.0, 22.0) + 1.3, vec2(18.0, 22.0), 2, 0.5, 6);
  float e = 3.0 / uSize.x;
  vec3 col = ${rgb(c[0])};
  col = mix(col, ${rgb(c[1])}, smoothstep(0.02, 0.02 + e * 6.0, a));
  col = mix(col, ${rgb(c[2])}, smoothstep(0.14, 0.14 + e * 9.0, b));
  col = mix(col, ${rgb(c[3])}, smoothstep(0.2, 0.2 + e * 14.0, c));
  col = mix(col, ${rgb(c[4])}, smoothstep(0.3, 0.3 + e * 24.0, d));
  // Ripstop: a raised thread every 5 mm both ways.
  vec2 rg = fract(uv * floor(uTile / 0.005 + 0.5));
  float rip = 1.0 - smoothstep(0.04, 0.1 + e * 60.0, min(min(rg.x, 1.0 - rg.x), min(rg.y, 1.0 - rg.y)));
  float big = fbm(uv * 2.0, vec2(2.0), 3, 0.5, 7);
  float mid = fbm(uv * 8.0, vec2(8.0), 4, 0.55, 8);
  float fine = fbm(uv * 180.0, vec2(180.0), 2, 0.6, 9);
  // Sun and washing fade it, dirt works in.
  float fade = sat(0.5 + big);
  col = mix(col, col * 1.12 + 0.02, fade * 0.45);
  float dirt = smoothstep(0.1, 0.5, fbm(uv * 5.0 + 2.1, vec2(5.0), 4, 0.6, 10));
  col = mix(col, srgb(94.0, 82.0, 66.0), dirt * 0.3);
  col *= (1.0 + 0.07 * rip) * (0.96 + 0.1 * fine);
  s.col = col; s.tint = 0.0;
  // Soft folds a few centimetres across.
  s.h = fbm(uv * 5.0, vec2(5.0), 3, 0.5, 11) * 0.0012 + rip * 0.00012 + fine * 0.00003;
  s.rough = 0.92 - 0.04 * rip;
  s.ao = 1.0 - 0.1 * (1.0 - rip) * sat(0.5 - fine);
}
`;

const G_GLASS = `
void surface(vec2 uv, inout Surf s) {
  float big = fbm(uv * 2.0, vec2(2.0), 3, 0.5, 1);
  float mid = fbm(uv * 7.0, vec2(7.0), 4, 0.55, 2);
  float fine = fbm(uv * 60.0, vec2(60.0), 3, 0.6, 6);
  float dust = sat(0.35 + 0.6 * mid + 0.3 * big) * (0.75 + 0.25 * fine);
  // Rain leaves cleaner tracks through the dust, and rings where drops dried.
  dust *= 1.0 - 0.6 * drips(uv, vec2(26.0, 3.0), 2.0, 0.3, 0.5, 1.0, 3);
  vec3 w = worley(uv * 40.0, vec2(40.0), 1.0, 4);
  dust = max(dust, step(0.7, w.z) * smoothstep(0.12, 0.16, w.x) * (1.0 - smoothstep(0.17, 0.22, w.x)) * 0.7);
  float sc = scratches(uv, vec2(10.0), 0.012, 0.3, 0.9, 0.7, 3.0, 5);
  vec3 col = mix(srgb(60.0, 80.0, 74.0), srgb(168.0, 158.0, 140.0), dust);
  s.col = mix(col, vec3(0.8), sc * 0.6);
  s.alpha = sat(0.1 + 0.55 * dust * dust + 0.3 * sc);
  s.rough = 0.04 + 0.5 * dust + 0.2 * sc;
  s.tint = 1.0 - dust;
  // Old float glass is never quite flat.
  s.h = big * 0.00008 + mid * 0.00002;
}
`;

// ---------------------------------------------------------------- GLSL: bullet holes (decals with normals)

const G_HOLE_METAL = `
void surface(vec2 uv, inout Surf s) {
  vec2 p = (uv - 0.5) * uTile; float r = length(p); float th = atan(p.y, p.x);
  float aa = uTile.x / uSize.x;
  float an = fbm(vec2(th / TAU * 10.0, 0.5), vec2(10.0, 64.0), 3, 0.6, 1);
  float an2 = fbm(vec2(th / TAU * 24.0, 2.5), vec2(24.0, 64.0), 3, 0.6, 2);
  float r0 = 0.0042 * (1.0 + 0.18 * an + 0.1 * an2);
  float hole = 1.0 - smoothstep(r0 - aa, r0 + aa, r);
  // The torn edge curls up bright; around it the paint has flaked off the stretched sheet.
  float rr = r0 + 0.0022 * (1.0 + 0.5 * an2);
  float rim = (1.0 - smoothstep(rr - aa, rr + aa, r)) * (1.0 - hole);
  float rc = 0.01 * (1.0 + 0.45 * an + 0.25 * an2);
  float chip = (1.0 - smoothstep(rc - aa, rc + aa * 2.0, r)) * (1.0 - hole) * (1.0 - rim);
  float soot = exp(-r * r / (0.022 * 0.022)) * (0.6 + 0.4 * an);
  float rays = pow(abs(sin(th * 5.0 + an * 3.0)), 40.0) * (1.0 - smoothstep(0.012, 0.03, r)) * step(rc, r);
  vec3 col = vec3(0.03);
  col = mix(col, mix(vec3(0.5, 0.49, 0.48), srgb(120.0, 60.0, 44.0), sat(0.5 + an2 * 2.0)), chip);
  col = mix(col, vec3(0.72, 0.71, 0.7) * (0.8 + 0.4 * an2), rim);
  col = mix(col, vec3(0.008), hole);
  s.col = col;
  s.alpha = max(max(hole, rim), max(chip, max(soot * 0.55, rays * 0.7))) * smoothstep(0.05, 0.04, r);
  s.h = -0.0016 * exp(-r / 0.006) + rim * 0.0009 - hole * 0.004;
  s.metal = max(rim, chip * 0.8) * (1.0 - hole);
  s.rough = mix(mix(0.8, 0.45, chip), 0.3, rim) + hole;
  s.ao = 1.0 - 0.8 * hole;
  s.tint = 0.0;
}
`;

const G_HOLE_CONCRETE = `
void surface(vec2 uv, inout Surf s) {
  // Lengths below are for a 20 cm square; K brings the heights down with it.
  const float K = 0.5;
  vec2 p = (uv - 0.5) * uTile / K; float r = length(p); float th = atan(p.y, p.x);
  float an = fbm(vec2(th / TAU * 8.0, 0.5), vec2(8.0, 64.0), 4, 0.6, 1);
  float n = fbm(uv * 20.0, vec2(64.0), 4, 0.6, 3);
  // A spalled crater with broken facets, the bullet's own hole dark in the middle.
  float rc = 0.028 * (1.0 + 0.35 * an);
  float crater = 1.0 - smoothstep(rc * 0.72, rc, r);
  vec3 w = worley(uv * 40.0, vec2(64.0), 1.0, 2);
  float core = 1.0 - smoothstep(0.003, 0.0065, r);
  // Cracks running out from it.
  float cr = 0.0;
  for (int i = 0; i < 6; i++) {
    vec3 q = h3(ivec2(i, 5), 4);
    float a = (float(i) + q.x) / 6.0 * TAU; vec2 d = vec2(cos(a), sin(a));
    float al = dot(p, d); float len = 0.04 + 0.045 * q.y;
    float off = abs(dot(p, vec2(-d.y, d.x)) + 0.0015 * sin(al * 120.0 + q.z * TAU) + 0.002 * n);
    cr = max(cr, (1.0 - smoothstep(0.0004, 0.0016, off)) * step(0.0, al) * (1.0 - smoothstep(len * 0.6, len, al)));
  }
  cr *= 1.0 - crater;
  float dust = exp(-r * r / (0.055 * 0.055)) * (0.55 + 0.45 * n);
  vec3 col = vec3(0.55, 0.54, 0.52);
  col = mix(col, srgb(178.0, 172.0, 162.0) * (0.75 + 0.35 * w.z + 0.2 * n), crater);
  col = mix(col, vec3(0.05), max(core * 0.9, cr * 0.85));
  s.col = col;
  s.alpha = max(crater, max(cr * 0.9, dust * 0.4)) * smoothstep(0.098, 0.084, r);
  s.h = K * (-crater * (0.004 + 0.006 * sat(1.0 - r / rc) + 0.002 * w.z) - core * 0.006 - cr * 0.0015);
  s.rough = 0.95; s.ao = 1.0 - 0.6 * core - 0.4 * cr; s.tint = 0.0;
}
`;

const G_HOLE_WOOD = `
void surface(vec2 uv, inout Surf s) {
  vec2 p = (uv - 0.5) * uTile; float r = length(p); float th = atan(p.y, p.x);
  float aa = uTile.x / uSize.x;
  float an = fbm(vec2(th / TAU * 8.0, 0.5), vec2(8.0, 64.0), 3, 0.6, 1);
  float r0 = 0.0045 * (1.0 + 0.25 * an);
  float hole = 1.0 - smoothstep(r0 - aa, r0 + aa, r);
  // Wood tears along its grain (along U): pale splinters lifted either side of the hole, and a split.
  float fib = fbm(vec2(uv.x * 4.0, uv.y * 90.0), vec2(64.0, 128.0), 3, 0.6, 2);
  float reach = 0.035 * (0.5 + sat(0.5 + fib * 1.5));
  float sy = abs(p.y) / (0.007 * (1.0 + 0.5 * an));
  float spl = (1.0 - smoothstep(0.6, 1.0, sy)) * (1.0 - smoothstep(reach * 0.6, reach, abs(p.x))) * smoothstep(-0.2, 0.3, fib) * (1.0 - hole);
  float split = (1.0 - smoothstep(0.0004, 0.0012, abs(p.y + 0.002 * fib))) * (1.0 - smoothstep(0.028, 0.044, abs(p.x))) * (1.0 - hole);
  float bruise = exp(-r * r / (0.008 * 0.008));
  vec3 col = srgb(70.0, 52.0, 36.0);
  col = mix(col, srgb(208.0, 172.0, 118.0) * (0.85 + 0.3 * fib), spl);
  col = mix(col, srgb(24.0, 16.0, 11.0), max(hole, split));
  s.col = col;
  s.alpha = max(max(hole, spl * 0.95), max(split, bruise * 0.5)) * smoothstep(0.049, 0.042, r);
  s.h = -hole * 0.004 + spl * 0.0008 * (0.5 + fib) - split * 0.001;
  s.rough = 0.85; s.ao = 1.0 - 0.8 * hole - 0.4 * split; s.tint = 0.0;
}
`;

// ---------------------------------------------------------------- GLSL: the close-up detail layers
// A detail surface writes its tone (0.5 neutral) into col.r and its height; the second pass packs
// normal, tone and occlusion into one texture.

const G_DETAIL_GRIT = `
void surface(vec2 uv, inout Surf s) {
  vec3 w = worley(uv * 48.0, vec2(48.0), 1.0, 1);
  vec3 w2 = worley(uv * 110.0, vec2(110.0), 1.0, 2);
  float n = fbm(uv * 32.0, vec2(32.0), 4, 0.6, 3);
  float pit = (1.0 - smoothstep(0.0, 0.42, w.x)) * step(0.6, w.z);
  float grain = smoothstep(0.5, 0.1, w2.x);
  s.h = n * 0.00022 - pit * 0.0003 + grain * 0.00012;
  s.col = vec3(sat(0.5 + 0.35 * n - 0.3 * pit + 0.18 * grain * (w2.z - 0.4)));
  s.ao = 1.0 - 0.5 * pit;
}
`;

const G_DETAIL_METAL = `
void surface(vec2 uv, inout Surf s) {
  // Paint and sheet metal from a hand's width away: orange peel, fine pits, hairline scratches.
  float peel = fbm(uv * 36.0, vec2(36.0), 2, 0.5, 1);
  float grain = gnoise(uv * 150.0, vec2(150.0), 2);
  vec3 w = worley(uv * 60.0, vec2(60.0), 1.0, 6);
  float pit = step(0.82, w.z) * (1.0 - smoothstep(0.08, 0.2, w.x));
  float sc = max(scratches(uv, vec2(9.0), 0.012, 0.3, 0.95, 0.3, 3.1, 3), scratches(uv, vec2(17.0), 0.012, 0.2, 0.9, 1.4, 3.1, 4));
  s.h = peel * 0.00005 + grain * 0.000012 - pit * 0.00006 - sc * 0.00003;
  s.col = vec3(0.5 + 0.1 * peel + 0.05 * grain - 0.22 * pit + 0.12 * sc);
  s.ao = 1.0 - 0.3 * pit;
}
`;

const G_DETAIL_WEAVE = G_WEAVE_FN + `
void surface(vec2 uv, inout Surf s) {
  float shade;
  float hh = weave(uv, 64.0, shade);
  s.h = hh * 0.00022;
  s.col = vec3(sat(0.32 + 0.3 * hh + 0.16 * (shade - 0.5)));
  s.ao = 0.6 + 0.4 * hh;
}
`;

const G_DETAIL_FIBER = `
void surface(vec2 uv, inout Surf s) {
  float fib = fbm(vec2(uv.x * 6.0, uv.y * 110.0), vec2(6.0, 110.0), 3, 0.6, 1);
  float fib2 = gnoise(vec2(uv.x * 20.0, uv.y * 240.0), vec2(20.0, 240.0), 2);
  float pore = scratches(uv, vec2(8.0, 60.0), 0.08, 0.2, 0.7, 0.0, 0.03, 3);
  s.h = fib * 0.00016 + fib2 * 0.00005 - pore * 0.00018;
  s.col = vec3(sat(0.5 + 0.3 * fib + 0.1 * fib2 - 0.3 * pore));
  s.ao = 1.0 - 0.4 * pore;
}
`;

// ---------------------------------------------------------------- GLSL: effects (one RGBA output)

const G_FX_GLOW = `
vec4 fx(vec2 uv) {
  float r = length(uv - 0.5) * 2.0;
  float a = pow(sat(1.0 - r), 2.0) * (0.55 + 0.45 * exp(-r * r * 8.0));
  return vec4(1.0, 1.0, 1.0, a + (h1(ivec2(gl_FragCoord.xy), 3) - 0.5) / 255.0);
}
`;

// Streaks point along +U: the tail at u = 0, the head near u = 1.
const streakGlsl = (head, tailW, headW, hot, cool) => `
vec4 fx(vec2 uv) {
  float y = (uv.y - 0.5) * 2.0;
  float tl = smoothstep(0.02, ${f(head)}, uv.x);
  float wd = mix(${f(tailW)}, ${f(headW)}, tl * tl);
  float core = exp(-(y / wd) * (y / wd) * 3.0) * tl * (1.0 - smoothstep(${f(head)}, 0.985, uv.x));
  float hx = (uv.x - ${f(head)}) / 0.06; float hy = y / ${f(headW * 1.15)};
  float hd = exp(-(hx * hx + hy * hy) * 2.5);
  float a = sat(core + hd) * smoothstep(1.0, 0.8, abs(y));
  vec3 col = mix(${cool}, ${hot}, sat(a * 1.7 - 0.25));
  return vec4(col, a);
}
`;

const G_FX_MUZZLE = `
vec3 heatCol(float t) {
  vec3 c = mix(vec3(1.0, 0.25, 0.04), vec3(1.0, 0.72, 0.25), smoothstep(0.0, 0.5, t));
  return mix(c, vec3(1.0, 0.97, 0.88), smoothstep(0.45, 0.95, t));
}
// One tongue of flame from the origin along +x: t is 0..1 along it, y across it.
float tongue(vec2 p, float len, float wid, float n) {
  float t = p.x / len;
  float wd = wid * pow(sat(t), 0.55) * (1.0 - smoothstep(0.5, 1.0, t)) + 0.01;
  float y = abs(p.y) / (wd * (1.0 + 0.5 * n));
  return sat(1.0 - y) * smoothstep(0.0, 0.04, t) * (1.0 - smoothstep(0.7, 1.0, t)) * (1.0 - 0.5 * t) * (0.85 + 0.4 * n);
}
vec4 fx(vec2 uv) {
  vec2 q = uv * 2.0; vec2 id = floor(q); vec2 fr = fract(q);
  int fi = int(id.x + id.y * 2.0);
  vec2 p = (fr - 0.5) * 2.0; float r = length(p); float th = atan(p.y, p.x);
  float heat = 0.0;
  if (fi == 0) {
    // seen from the front: a ragged star
    float n = fbm(vec2(th / TAU * 16.0, r * 3.0), vec2(16.0, 64.0), 3, 0.6, 1);
    float spikes = pow(abs(sin(th * 2.5 + 0.6)), 6.0) * 0.5 + pow(abs(sin(th * 3.5 + 2.0)), 10.0) * 0.35;
    float rad = 0.26 + spikes * 0.62 * (0.7 + 0.5 * n) + 0.08 * n;
    heat = pow(sat(1.0 - r / rad), 0.8);
  } else if (fi == 1) {
    // seen from the side: one plume leaving the muzzle at the left edge
    float n = fbm(fr * vec2(6.0, 10.0), vec2(64.0), 4, 0.6, 2);
    heat = tongue(vec2(fr.x - 0.05, fr.y - 0.5), 0.9, 0.27, n);
  } else if (fi == 2) {
    // a flash hider splits it three ways
    float n = fbm(fr * vec2(7.0, 9.0), vec2(64.0), 4, 0.6, 3);
    vec2 o = vec2(fr.x - 0.08, fr.y - 0.5);
    heat = tongue(o, 0.85, 0.15, n);
    for (int k = 0; k < 2; k++) {
      float a = k == 0 ? 0.62 : -0.62; float cs = cos(a); float sn = sin(a);
      heat = max(heat, tongue(vec2(o.x * cs + o.y * sn, -o.x * sn + o.y * cs), 0.52, 0.13, n));
    }
  } else {
    // a round burst of burning gas with streaks
    float n = fbm(vec2(th / TAU * 24.0, r * 4.0), vec2(24.0, 64.0), 4, 0.6, 4);
    float rad = 0.5 + 0.3 * n + 0.2 * pow(abs(sin(th * 6.0 + n * 4.0)), 8.0);
    heat = sat(1.0 - r / rad) * (0.8 + 0.4 * n);
  }
  heat *= smoothstep(0.0, 0.05, min(min(fr.x, 1.0 - fr.x), min(fr.y, 1.0 - fr.y)));
  return vec4(heatCol(heat), sat(heat * 1.8));
}
`;

const puffGlsl = (dustLike) => `
vec4 fx(vec2 uv) {
  vec2 q = uv * 2.0; vec2 id = floor(q); vec2 fr = fract(q);
  int fi = int(id.x + id.y * 2.0);
  vec2 p = (fr - 0.5) * 2.0; float r = length(p);
  vec2 sp = fr * 3.0 + id * 7.3;
  float n = fbm(sp, vec2(64.0), 5, 0.55, 1 + fi);
  float n2 = fbm(fr * 9.0 + id * 3.1, vec2(64.0), 4, 0.6, 9 + fi);
  // Billows: the edge of the puff moves in and out with the noise.
  float d = 1.0 - r / (0.7 + 0.24 * n);
  float a = smoothstep(0.0, 0.45, d + 0.2 * n2 * smoothstep(-0.2, 0.3, d)) * smoothstep(1.0, 0.8, r);
  // Light from above and to the left, read from the slope of the same noise.
  float nl = fbm(sp + vec2(-0.09, 0.09), vec2(64.0), 5, 0.55, 1 + fi);
  float lit = sat(0.5 + (n - nl) * 5.0 + p.y * 0.22);
${dustLike ? `
  // Dust is thinner and grainy, with stray specks thrown wider.
  vec3 w = worley(fr * 46.0, vec2(64.0), 1.0, 20 + fi);
  float speck = step(0.8, w.z) * (1.0 - smoothstep(0.1, 0.28, w.x)) * smoothstep(1.0, 0.6, r) * (0.3 + 0.7 * sat(n + 0.5));
  a = max(a * (0.5 + 0.35 * n2) * (0.75 + 0.25 * sat(1.0 - w.x * 2.0)), speck * 0.8);
  return vec4(vec3(mix(0.6, 1.0, lit)), a);
` : `
  return vec4(vec3(mix(0.4, 1.0, lit)), a * 0.92);
`}
}
`;

const G_NOISE_BLUE = `
vec4 wn(ivec2 p) { return h4(ivec2(mod(vec2(p), uSize) + 0.5), 1); }
vec4 fx(vec2 uv) {
  // White noise minus its own blur keeps only the high frequencies; a logistic curve then spreads
  // the bell-shaped result back out to an even 0..1.
  ivec2 p = ivec2(gl_FragCoord.xy); vec4 blur = vec4(0.0); float ws = 0.0;
  for (int j = -2; j <= 2; j++) {
    for (int i = -2; i <= 2; i++) {
      float w = exp(-float(i * i + j * j) / 2.0); blur += wn(p + ivec2(i, j)) * w; ws += w;
    }
  }
  vec4 hp = wn(p) - blur / ws;
  return 1.0 / (1.0 + exp(-1.702 * hp / 0.25));
}
`;

const G_NOISE_MACRO = `
vec4 fx(vec2 uv) {
  return vec4(
    sat(0.5 + 0.9 * fbm(uv * 4.0, vec2(4.0), 4, 0.5, 1)),
    sat(0.5 + 0.9 * fbm(uv * 7.0, vec2(7.0), 4, 0.5, 2)),
    sat(0.5 + 0.9 * fbm(uv * 3.0, vec2(3.0), 3, 0.5, 3)),
    ridged(uv * 5.0, vec2(5.0), 3, 0.5, 4));
}
`;

const G_DECAL_LEAK = `
vec4 fx(vec2 uv) {
  // v = 1 is where it comes out; it runs down, narrows and thins.
  float t = 1.0 - uv.y; float x = (uv.x - 0.5) * 2.0;
  float n = fbm(uv * vec2(6.0, 3.0), vec2(64.0), 4, 0.55, 1);
  float n2 = fbm(uv * vec2(40.0, 4.0), vec2(64.0), 3, 0.6, 2);
  float wd = mix(0.72, 0.22, pow(t, 0.7)) * (0.8 + 0.3 * n);
  float body = 1.0 - smoothstep(wd * 0.4, wd, abs(x + 0.12 * n * t));
  float a = body * pow(1.0 - t, 1.4) * (0.6 + 0.5 * n2 + 0.2 * n);
  for (int i = 0; i < 4; i++) {
    vec3 q = h3(ivec2(i, 2), 3);
    float len = 0.45 + 0.5 * q.y;
    float rx = (x - (q.x - 0.5) * 0.7 - 0.05 * n * t) / (0.035 + 0.03 * q.z);
    float run = exp(-rx * rx) * pow(sat(1.0 - t / len), 0.6);
    a = max(a, run * (0.5 + 0.3 * q.z));
  }
  a *= smoothstep(1.0, 0.82, abs(x)) * smoothstep(0.0, 0.05, uv.y) * smoothstep(0.0, 0.02, t);
  vec3 col = mix(srgb(46.0, 36.0, 28.0), srgb(92.0, 62.0, 36.0), sat(0.5 + n));
  return vec4(col, sat(a) * 0.85);
}
`;

const G_DECAL_STRIPES = `
vec4 fx(vec2 uv) {
  float d = fract((uv.x + uv.y) * 2.0);
  float aa = 4.0 / uSize.x;
  float yel = smoothstep(0.0, aa, d) * (1.0 - smoothstep(0.5, 0.5 + aa, d));
  vec3 col = mix(srgb(28.0, 27.0, 26.0), srgb(222.0, 172.0, 26.0), yel);
  float n = fbm(uv * 24.0, vec2(24.0), 5, 0.6, 1);
  float mid = fbm(uv * 6.0, vec2(6.0), 3, 0.5, 2);
  // Worn floor paint: chips where the surface underneath shows, scrapes, a film of dirt.
  float chip = smoothstep(0.26, 0.28, n * 0.6 + mid * 0.45);
  float sc = scratches(uv, vec2(8.0), 0.02, 0.3, 0.95, 0.3, 3.0, 3);
  float grime = smoothstep(-0.1, 0.5, fbm(uv * 4.0 + 1.1, vec2(4.0), 4, 0.6, 4));
  col *= (1.0 - 0.45 * grime) * (1.0 + 0.08 * n);
  return vec4(col, (1.0 - chip) * (1.0 - 0.7 * smoothstep(0.4, 0.7, sc)) * 0.96);
}
`;

// ---------------------------------------------------------------- the registry

// kind 'surface': tile [u, v] metres; res: size as a fraction of the base size; cav: crevice
// occlusion [strength, radius in texels, depth in metres]; detail: [detail texture, its tile in
// metres, strength]. size: a fixed size in texels instead of res (scaled down on the 512 tier).
const DETAIL_GRIT = ['detail_grit', 0.3, 0.75];
const DETAIL_METAL = ['detail_metal', 0.2, 0.8];
const DETAIL_FIBER = ['detail_fiber', 0.25, 0.5];
const DETAIL_WEAVE = ['detail_weave', 0.064, 0.9];
const CONCRETE_LIGHT = 'const vec3 BASE = vec3(0.25, 0.243, 0.225); const float STAIN = 0.8; const float STAIN_TONE = 0.72;';
const CONCRETE_DARK = 'const vec3 BASE = vec3(0.115, 0.115, 0.105); const float STAIN = 1.0; const float STAIN_TONE = 0.55;';

const DEFS = {
  asphalt: { kind: 'surface', tile: [3, 3], res: 1, seed: 1, wet: true, cav: [0.6, 2, 0.002], detail: DETAIL_GRIT, glsl: G_ASPHALT },
  concrete: { kind: 'surface', tile: [3, 3], res: 1, seed: 2, wet: true, cav: [0.5, 2, 0.002], detail: DETAIL_GRIT, glsl: CONCRETE_LIGHT + G_CONCRETE },
  concrete_dark: { kind: 'surface', tile: [3, 3], res: 1, seed: 3, wet: true, cav: [0.5, 2, 0.002], detail: DETAIL_GRIT, glsl: CONCRETE_DARK + G_CONCRETE },
  stone: { kind: 'surface', tile: [3, 3], res: 1, seed: 26, cav: [0.5, 2, 0.002], detail: DETAIL_GRIT, glsl: 'const vec3 BASE = vec3(0.6, 0.585, 0.55); const float STAIN = 0.55; const float STAIN_TONE = 0.8;' + G_CONCRETE },
  dirt: { kind: 'surface', tile: [3, 3], res: 1, seed: 4, wet: true, cav: [0.6, 3, 0.004], detail: DETAIL_GRIT, glsl: G_DIRT },
  gravel: { kind: 'surface', tile: [2, 2], res: 1, seed: 5, cav: [0.7, 3, 0.006], detail: DETAIL_GRIT, glsl: G_GRAVEL },
  metal_painted: { kind: 'surface', tile: [2, 2], res: 1, seed: 6, cav: [0.3, 2, 0.0004], detail: DETAIL_METAL, glsl: G_METAL_PAINTED },
  metal_bare: { kind: 'surface', tile: [1.5, 1.5], res: 0.5, seed: 7, cav: [0.2, 2, 0.0002], detail: DETAIL_METAL, glsl: G_METAL_BARE },
  metal_rust: { kind: 'surface', tile: [2, 2], res: 1, seed: 8, cav: [0.6, 2, 0.0008], detail: DETAIL_GRIT, glsl: G_METAL_RUST },
  corrugated: { kind: 'surface', tile: [CONTAINER_WALL.width, CONTAINER_WALL.height], res: 1, seed: 9, cav: [0.35, 3, 0.02], detail: DETAIL_METAL, glsl: G_CORRUGATED },
  grate: { kind: 'surface', tile: [0.8, 0.8], res: 0.5, min: 512, seed: 10, alphaInMap: true, cav: [0.3, 2, 0.003], detail: DETAIL_METAL, glsl: G_GRATE },
  wood: { kind: 'surface', tile: [1.2, 1.2], res: 1, seed: 11, cav: [0.5, 2, 0.003], detail: DETAIL_FIBER, glsl: G_WOOD },
  plywood: { kind: 'surface', tile: [2.44, 2.44], res: 1, seed: 12, cav: [0.4, 2, 0.001], detail: DETAIL_FIBER, glsl: G_PLYWOOD },
  brick: { kind: 'surface', tile: [1.8, 1.8], res: 1, seed: 13, cav: [0.6, 3, 0.004], detail: DETAIL_GRIT, glsl: G_BRICK },
  plaster: { kind: 'surface', tile: [3, 3], res: 1, seed: 14, cav: [0.4, 2, 0.001], detail: DETAIL_GRIT, glsl: G_PLASTER },
  adobe: { kind: 'surface', tile: [4, 4], res: 1, seed: 24, cav: [0.6, 3, 0.004], detail: DETAIL_GRIT, glsl: G_ADOBE },
  sand: { kind: 'surface', tile: [4, 4], res: 1, seed: 25, wet: true, cav: [0.55, 3, 0.004], detail: DETAIL_GRIT, glsl: G_SAND },
  tile: { kind: 'surface', tile: [1.2, 1.2], res: 1, seed: 15, cav: [0.5, 2, 0.0015], detail: null, glsl: G_TILE },
  lino: { kind: 'surface', tile: [2, 2], res: 0.5, seed: 16, cav: [0.2, 2, 0.0004], detail: DETAIL_METAL, glsl: G_LINO },
  rubber: { kind: 'surface', tile: [0.5, 0.5], res: 0.5, seed: 17, cav: [0.4, 2, 0.0002], detail: DETAIL_GRIT, glsl: G_RUBBER },
  plastic: { kind: 'surface', tile: [0.5, 0.5], res: 0.5, seed: 18, cav: [0.2, 2, 0.0001], detail: DETAIL_METAL, glsl: G_PLASTIC },
  fabric: { kind: 'surface', tile: null, res: 0.5, seed: 19, threads: true, cav: [0.5, 1, 0.0002], detail: null, glsl: G_FABRIC },
  glass: { kind: 'surface', tile: [1.5, 1.5], res: 0.5, seed: 20, alphaInMap: true, cav: [0, 2, 0.001], detail: null, glsl: G_GLASS },
  leather: { kind: 'surface', tile: [0.128, 0.128], res: 0.5, seed: 21, cav: [0.5, 2, 0.0002], detail: null, glsl: G_LEATHER },
  camo_a: { kind: 'surface', tile: [0.6, 0.6], res: 1, seed: 22, cav: [0.2, 2, 0.001], detail: DETAIL_WEAVE, glsl: camoGlsl(CAMO_A) },
  camo_b: { kind: 'surface', tile: [0.6, 0.6], res: 1, seed: 23, cav: [0.2, 2, 0.001], detail: DETAIL_WEAVE, glsl: camoGlsl(CAMO_B) },

  hole_metal: { kind: 'decal', tile: [HOLE_SIZE, HOLE_SIZE], size: [256, 256], seed: 31, alphaInMap: true, cav: [0.4, 2, 0.002], glsl: G_HOLE_METAL },
  hole_concrete: { kind: 'decal', tile: [HOLE_SIZE, HOLE_SIZE], size: [256, 256], seed: 32, alphaInMap: true, cav: [0.6, 2, 0.004], glsl: G_HOLE_CONCRETE },
  hole_wood: { kind: 'decal', tile: [HOLE_SIZE, HOLE_SIZE], size: [256, 256], seed: 33, alphaInMap: true, cav: [0.5, 2, 0.002], glsl: G_HOLE_WOOD },
  decal_leak: { kind: 'decal', tile: [0.4, 1.6], size: [256, 1024], seed: 34, flat: true, srgb: true, glsl: G_DECAL_LEAK },
  decal_stripes: { kind: 'decal', tile: [0.4, 0.4], size: [512, 512], seed: 35, flat: true, srgb: true, repeat: true, glsl: G_DECAL_STRIPES },
  decal_number: { kind: 'decal', tile: [1, 1], size: [1024, 1024], canvas: true },
  decal_sign: { kind: 'decal', tile: [1, 1], size: [1024, 1024], canvas: true, draw: drawSigns },

  fx_muzzle: { kind: 'fx', size: [1024, 1024], seed: 41, flat: true, srgb: true, grid: [2, 2, ['star', 'side', 'prong', 'burst']], glsl: G_FX_MUZZLE },
  fx_smoke: { kind: 'fx', size: [512, 512], seed: 42, flat: true, srgb: true, grid: [2, 2, ['a', 'b', 'c', 'd']], glsl: puffGlsl(false) },
  fx_dust: { kind: 'fx', size: [512, 512], seed: 43, flat: true, srgb: true, grid: [2, 2, ['a', 'b', 'c', 'd']], glsl: puffGlsl(true) },
  fx_spark: { kind: 'fx', size: [256, 64], seed: 44, flat: true, srgb: true, glsl: streakGlsl(0.82, 0.1, 0.5, 'vec3(1.0, 0.95, 0.8)', 'vec3(1.0, 0.45, 0.1)') },
  fx_tracer: { kind: 'fx', size: [512, 64], seed: 45, flat: true, srgb: true, glsl: streakGlsl(0.93, 0.05, 0.42, 'vec3(1.0, 0.97, 0.86)', 'vec3(1.0, 0.36, 0.08)') },
  fx_glow: { kind: 'fx', size: [128, 128], seed: 46, flat: true, srgb: true, glsl: G_FX_GLOW },

  detail_grit: { kind: 'detail', tile: [0.3, 0.3], seed: 51, cav: [0.4, 2, 0.0003], glsl: G_DETAIL_GRIT },
  detail_metal: { kind: 'detail', tile: [0.2, 0.2], seed: 52, cav: [0.2, 2, 0.0001], glsl: G_DETAIL_METAL },
  detail_weave: { kind: 'detail', tile: [0.064, 0.064], seed: 53, cav: [0.5, 2, 0.0002], glsl: G_DETAIL_WEAVE },
  detail_fiber: { kind: 'detail', tile: [0.25, 0.25], seed: 54, cav: [0.3, 2, 0.0002], glsl: G_DETAIL_FIBER },

  noise_blue: { kind: 'noise', size: [128, 128], fixed: true, seed: 61, flat: true, nearest: true, repeat: true, glsl: G_NOISE_BLUE },
  noise_macro: { kind: 'noise', size: [256, 256], fixed: true, seed: 62, flat: true, repeat: true, glsl: G_NOISE_MACRO },
};

export const TEXTURE_NAMES = Object.keys(DEFS);

// ---------------------------------------------------------------- stencilled codes (the one canvas texture)

// The check digit of a container number (ISO 6346), so the codes on the boxes are valid ones.
function containerCheckDigit(owner, serial) {
  const text = owner + serial;
  let sum = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    let v;
    if (ch >= 48 && ch <= 57) v = ch - 48;
    else {
      // Letters count from 10, skipping every multiple of 11.
      v = 10 + (ch - 65);
      v += Math.floor((v - 1) / 10);
    }
    sum += v * (1 << i);
  }
  return (sum % 11) % 10;
}

function stencilEntries() {
  const owners = ['SOIU', 'KRVU', 'NTLU', 'HBXU', 'TQMU', 'ZELU', 'ARDU', 'OXGU'];
  const entries = SHIPPING_LINES.map((text, i) => ({ name: 'line' + i, text, px: 112 }));
  let seed = 48291;
  const next = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed;
  };
  owners.forEach((owner, i) => {
    const serial = String(100000 + next() % 900000);
    entries.push({ name: 'id' + i, text: owner + ' ' + serial + ' ' + containerCheckDigit(owner, serial), px: 58 });
  });
  for (let n = 1; n <= 10; n++) entries.push({ name: String(n), text: String(n), px: 88 });
  [['size0', '22G1'], ['size1', '45G1'], ['gross', 'MAX GROSS 30,480 KG'], ['tare', 'TARE 2,250 KG'], ['net', 'NET 28,230 KG'],
    ['cap', 'CU.CAP. 33.2 CU.M'], ['caution', 'CAUTION'], ['keepclear', 'KEEP CLEAR']].forEach(([name, text]) => {
    entries.push({ name, text, px: name.startsWith('size') ? 50 : 34 });
  });
  return entries;
}

// Letters whose closed shapes a real stencil has to bridge.
const STENCIL_BRIDGED = 'ABDOPQRG0469835SCU2';

function drawStencils(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const k = w / 1024;
  const frames = {};
  let x = 6 * k;
  let y = 4 * k;
  let rowH = 0;
  let seed = 7;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  ctx.textBaseline = 'alphabetic';
  for (const e of stencilEntries()) {
    const px = Math.round(e.px * k);
    ctx.font = `bold ${px}px "Arial Narrow", "Roboto Condensed", "Liberation Sans Narrow", "Helvetica Neue", Arial, sans-serif`;
    const gap = px * 0.06;
    let tw = 0;
    for (const ch of e.text) tw += ctx.measureText(ch).width + gap;
    const boxW = Math.ceil(tw + px * 0.2);
    const boxH = Math.ceil(px * 1.06);
    if (x + boxW > w - 4 * k) {
      x = 6 * k;
      y += rowH + 6 * k;
      rowH = 0;
    }
    if (y + boxH > h) {
      console.warn('textures: decal_number atlas is full, "' + e.text + '" left out');
      continue;
    }
    let cx = x + px * 0.1;
    const base = y + px * 0.88;
    for (const ch of e.text) {
      const cw = ctx.measureText(ch).width;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#fff';
      ctx.fillText(ch, cx, base);
      if (STENCIL_BRIDGED.includes(ch)) {
        ctx.globalCompositeOperation = 'destination-out';
        const t = Math.max(1.5, px * 0.07);
        ctx.fillRect(cx + cw / 2 - t / 2, y, t, boxH);
      }
      cx += cw + gap;
    }
    // Sprayed paint is never whole: flecks missing, more of them toward one side.
    ctx.globalCompositeOperation = 'destination-out';
    const flecks = Math.round(boxW * boxH / (px * px) * 26);
    for (let i = 0; i < flecks; i++) {
      const fx = x + rnd() * boxW;
      const fy = y + rnd() * boxH;
      const fr = (0.4 + rnd() * rnd() * 2.2) * k * (0.6 + 0.8 * (fx - x) / boxW);
      ctx.globalAlpha = 0.5 + 0.5 * rnd();
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    frames[e.name] = { u0: x / w, v0: 1 - (y + boxH) / h, u1: (x + boxW) / w, v1: 1 - y / h, w: boxW, h: boxH, text: e.text };
    x += boxW + 8 * k;
    rowH = Math.max(rowH, boxH);
  }
  ctx.globalCompositeOperation = 'source-over';
  return { canvas, frames };
}

// ---------------------------------------------------------------- the library

// What the old town has painted on it: the two sites' marks, the shops' boards, notices, a star mosaic. All of it is
// drawn here, and the words are made up.
function drawSigns(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const k = w / 1024;
  ctx.scale(k, k);
  const frames = {};
  let seed = 77;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const cell = (name, x, y, cw, ch, wear, fn) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 3, y + 3, cw - 6, ch - 6);
    ctx.clip();
    ctx.translate(x, y);
    fn(cw, ch);
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < cw * ch / 900 * wear; i++) {
      ctx.globalAlpha = 0.25 + 0.75 * rnd();
      const r = 0.8 + rnd() * rnd() * rnd() * 22;
      ctx.beginPath();
      ctx.ellipse(rnd() * cw, rnd() * ch, r, r * (0.3 + rnd() * 0.8), rnd() * 3, 0, 7);
      ctx.fill();
    }
    ctx.restore();
    frames[name] = { u0: x / 1024, v0: 1 - (y + ch) / 1024, u1: (x + cw) / 1024, v1: 1 - y / 1024, w: cw, h: ch, text: name };
  };
  const board = (cw, ch, ground, edge) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 7;
    ctx.strokeRect(16, 16, cw - 32, ch - 32);
  };
  const words = (text, x, y, px, color, font) => {
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + px + 'px ' + (font || 'Georgia, serif');
    ctx.fillText(text, x, y);
  };
  // the sites: a letter in a frame broken at its corners, sprayed
  for (const [name, x, color] of [['A', 0, '#c4502b'], ['B', 256, '#2f7285']]) {
    cell('site' + name, x, 0, 256, 256, 0.7, (cw) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 17;
      ctx.lineCap = 'butt';
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(cw / 2, cw / 2);
        ctx.rotate(i * Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(-104, -46);
        ctx.lineTo(-104, -104);
        ctx.lineTo(-46, -104);
        ctx.stroke();
        ctx.restore();
      }
      words(name, cw / 2, cw / 2 + 8, 176, color, '"Arial Narrow", "Roboto Condensed", Arial, sans-serif');
    });
  }
  cell('dye', 512, 0, 512, 128, 0.5, (cw, ch) => {
    board(cw, ch, '#2f5560', '#d9c79a');
    words('OLIM & SONS  DYERS', cw / 2 + 24, ch / 2 + 2, 38, '#efe2bd');
    ctx.fillStyle = '#c9643a';
    ctx.beginPath();
    ctx.moveTo(48, 30);
    ctx.quadraticCurveTo(78, 70, 48, 98);
    ctx.quadraticCurveTo(18, 70, 48, 30);
    ctx.fill();
  });
  cell('pots', 512, 128, 512, 128, 0.5, (cw, ch) => {
    board(cw, ch, '#d8c296', '#8c3f27');
    words('POTTERY  SAHNA', cw / 2 + 30, ch / 2 + 2, 42, '#7c331f');
    ctx.fillStyle = '#8c3f27';
    ctx.beginPath();
    ctx.ellipse(58, 72, 26, 30, 0, 0, 7);
    ctx.fill();
    ctx.fillRect(46, 28, 24, 22);
  });
  cell('tea', 0, 256, 256, 256, 0.5, (cw, ch) => {
    board(cw, ch, '#8c3a2c', '#e0c98f');
    ctx.fillStyle = '#eedcae';
    ctx.beginPath();
    ctx.ellipse(124, 118, 50, 40, 0, 0, 7);
    ctx.fill();
    ctx.fillRect(98, 152, 52, 12);
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#eedcae';
    ctx.beginPath();
    ctx.moveTo(168, 108);
    ctx.quadraticCurveTo(200, 100, 204, 74);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(72, 112, 24, 1.8, 4.6);
    ctx.stroke();
    words('TEA', cw / 2, 206, 44, '#eedcae');
  });
  cell('mint', 256, 256, 256, 256, 0.5, (cw, ch) => {
    board(cw, ch, '#39614b', '#d7c48e');
    ctx.fillStyle = '#e2c368';
    for (const [x, y] of [[96, 130], [150, 116], [128, 78]]) {
      ctx.beginPath();
      ctx.arc(x, y, 30, 0, 7);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#39614b';
      ctx.stroke();
    }
    words('OLD MINT', cw / 2, 200, 40, '#eedcae');
  });
  // notices, pasted over one another
  cell('paper', 512, 256, 256, 256, 1.1, (cw, ch) => {
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.translate(50 + (i % 3) * 76, 72 + Math.floor(i / 3) * 112);
      ctx.rotate((rnd() - 0.5) * 0.22);
      ctx.fillStyle = ['#e5dcc4', '#d8c9a2', '#cfd3c8', '#dfc3a4', '#e8e2d4', '#c9c0a8'][i];
      ctx.fillRect(-36, -50, 72, 100);
      ctx.fillStyle = ['#8c3a2c', '#2f5560', '#3b3a36', '#39614b', '#a0642c', '#50424f'][i];
      ctx.fillRect(-28, -42, 56, i % 2 ? 34 : 12);
      for (let j = 0; j < 5; j++) ctx.fillRect(-28, (i % 2 ? 2 : -18) + j * 9, 36 + rnd() * 20, 3);
      ctx.restore();
    }
  });
  // eight-pointed stars and crosses
  cell('mosaic', 768, 256, 256, 256, 0.16, (cw) => {
    ctx.fillStyle = '#d9d2bd';
    ctx.fillRect(0, 0, cw, cw);
    const n = 4;
    const c = cw / n;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        ctx.save();
        ctx.translate((i + 0.5) * c, (j + 0.5) * c);
        ctx.fillStyle = (i + j) % 2 ? '#2f6f7d' : '#274f74';
        for (let q = 0; q < 2; q++) {
          ctx.rotate(q * Math.PI / 4);
          ctx.fillRect(-c * 0.31, -c * 0.31, c * 0.62, c * 0.62);
        }
        ctx.fillStyle = '#d9b565';
        ctx.beginPath();
        ctx.arc(0, 0, c * 0.14, 0, 7);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#a5563a';
        ctx.save();
        ctx.translate(i * c, j * c);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-c * 0.11, -c * 0.11, c * 0.22, c * 0.22);
        ctx.restore();
      }
    }
  });
  // a long band of the same for over a gate
  cell('band', 0, 512, 1024, 128, 0.22, (cw, ch) => {
    ctx.fillStyle = '#27506b';
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 16; i++) {
      ctx.save();
      ctx.translate((i + 0.5) * 64, ch / 2);
      ctx.fillStyle = i % 2 ? '#d9c183' : '#e2dcc8';
      for (let q = 0; q < 2; q++) {
        ctx.rotate(q * Math.PI / 4);
        ctx.fillRect(-17, -17, 34, 34);
      }
      ctx.fillStyle = '#27506b';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, 7);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#b6653f';
    ctx.fillRect(0, 12, cw, 9);
    ctx.fillRect(0, ch - 21, cw, 9);
  });
  return { canvas, frames };
}

function gridFrames(grid, w, h) {
  const frames = {};
  const [cols, rows, names] = grid;
  names.forEach((name, i) => {
    const cx = i % cols;
    const cy = Math.floor(i / cols);
    frames[name] = { u0: cx / cols, v0: cy / rows, u1: (cx + 1) / cols, v1: (cy + 1) / rows, w: w / cols, h: h / rows, text: name };
  });
  return frames;
}

export function createTextureLib(renderer, opts = {}) {
  const base = [512, 1024, 2048].includes(opts.size) ? opts.size : DEFAULT_SIZE;
  const packedMax = opts.packedSize || PACKED_MAX_SIZE;
  const maxSize = renderer.capabilities.maxTextureSize || 4096;
  const anisotropy = Math.max(1, Math.min(opts.anisotropy || DEFAULT_ANISOTROPY, renderer.capabilities.getMaxAnisotropy()));
  const sets = new Map();
  const work = new Map();
  const generators = new Map();
  let finalMat = null;
  let ms = 0;
  let compileMs = 0;
  let disposed = false;

  const triangle = new THREE.BufferGeometry();
  triangle.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = new THREE.Mesh(triangle, null);
  quad.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(quad);
  const camera = new THREE.Camera();

  // ---- sizes and static descriptions

  function sizeOf(def) {
    if (def.size) {
      const k = def.fixed ? 1 : base >= 1024 ? 1 : 0.5;
      return [Math.min(maxSize, Math.round(def.size[0] * k)), Math.min(maxSize, Math.round(def.size[1] * k))];
    }
    if (def.kind === 'detail') {
      const s = Math.max(256, Math.min(512, base / 2));
      return [s, s];
    }
    const s = Math.min(maxSize / 2, Math.max(def.min || MIN_SURFACE_SIZE, Math.round(base * def.res)));
    return [s, s];
  }

  function tileOf(def, size) {
    if (def.threads) {
      const t = size[0] / TEXELS_PER_THREAD * THREAD_PITCH;
      return [t, t];
    }
    return def.tile ? def.tile.slice() : [1, 1];
  }

  function info(name) {
    const def = DEFS[name];
    if (!def) return null;
    const size = sizeOf(def);
    return {
      name,
      kind: def.kind,
      tile: tileOf(def, size),
      size,
      alphaInMap: !!def.alphaInMap || !!def.flat || !!def.canvas,
      wet: !!def.wet,
      detail: def.detail ? { name: def.detail[0], tile: def.detail[1], strength: def.detail[2] } : null,
      frames: def.grid ? gridFrames(def.grid, size[0], size[1]) : null,
    };
  }

  // ---- shader programs

  function rawMaterial(fragment, uniforms) {
    return new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VERT,
      fragmentShader: fragment,
      uniforms,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
      toneMapped: false,
    });
  }

  function generator(name) {
    let mat = generators.get(name);
    if (mat) return mat;
    const def = DEFS[name];
    const size = sizeOf(def);
    let head = `#define SEED ${def.seed}\n`;
    if (def.alphaInMap) head += '#define ALPHA_IN_MAP\n';
    if (def.threads) head += `#define THREADS ${f(size[0] / TEXELS_PER_THREAD)}\n`;
    const body = def.flat ? def.glsl + FX_MAIN : SURFACE_HEAD + def.glsl + SURFACE_MAIN;
    mat = rawMaterial(head + LIB + body, { uSize: { value: new THREE.Vector2() }, uTile: { value: new THREE.Vector2(1, 1) } });
    generators.set(name, mat);
    return mat;
  }

  function finalMaterial() {
    if (!finalMat) {
      finalMat = rawMaterial('#define SEED 0\n' + LIB + FINAL_BODY, {
        uSize: { value: new THREE.Vector2() },
        uTile: { value: new THREE.Vector2(1, 1) },
        uTexel: { value: new THREE.Vector2() },
        uCav: { value: new THREE.Vector3() },
        uPart: { value: 0 },
        uStep: { value: 1 },
        tW: { value: null },
      });
    }
    return finalMat;
  }

  // ---- render targets

  // The buffer a surface shader draws into before the second pass: four quarters, each the size of
  // the texture. One per size, shared by all sets.
  function workTarget(w, h) {
    const key = w + 'x' + h;
    let rt = work.get(key);
    if (!rt) {
      rt = new THREE.WebGLRenderTarget(w * 2, h * 2, {
        depthBuffer: false, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
      });
      work.set(key, rt);
    }
    return rt;
  }

  function setUpTexture(tex, def, mip) {
    const repeat = def.kind === 'surface' || def.kind === 'detail' || def.repeat;
    tex.wrapS = tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    if (def.nearest) {
      tex.minFilter = tex.magFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
    } else {
      tex.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = mip;
      tex.anisotropy = anisotropy;
    }
  }

  function draw(mat, target) {
    quad.material = mat;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
  }

  // Runs fn with the renderer set up for our passes, and puts everything back afterwards.
  function withRenderer(fn) {
    const prevTarget = renderer.getRenderTarget();
    const prevAutoClear = renderer.autoClear;
    const prevXr = renderer.xr.enabled;
    const prevShadows = renderer.shadowMap.autoUpdate;
    renderer.xr.enabled = false;
    renderer.shadowMap.autoUpdate = false;
    renderer.autoClear = false;
    try {
      fn();
    } finally {
      renderer.setRenderTarget(prevTarget);
      renderer.autoClear = prevAutoClear;
      renderer.xr.enabled = prevXr;
      renderer.shadowMap.autoUpdate = prevShadows;
    }
  }

  // ---- making a set

  function target(w, h, def, mip) {
    const rt = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });
    setUpTexture(rt.texture, def, mip);
    return rt;
  }

  function allocate(name) {
    const def = DEFS[name];
    const d = info(name);
    const [w, h] = d.size;
    const set = { ...d, map: null, normalMap: null, ormMap: null, bytes: 0, targets: [] };
    if (def.canvas) {
      const drawn = (def.draw || drawStencils)(w, h);
      const tex = new THREE.CanvasTexture(drawn.canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      setUpTexture(tex, def, true);
      set.map = tex;
      set.frames = drawn.frames;
      set.bytes = w * h * 4 * 4 / 3;
    } else if (def.flat || def.kind === 'detail') {
      const mip = !def.nearest;
      const rt = target(w, h, def, mip);
      if (def.srgb) rt.texture.colorSpace = THREE.SRGBColorSpace;
      set.targets.push(rt);
      set.map = rt.texture;
      set.bytes = w * h * 4 * (mip ? 4 / 3 : 1);
    } else {
      const colour = target(w, h, def, true);
      colour.texture.colorSpace = THREE.SRGBColorSpace;
      const step = Math.max(w, h) > packedMax ? 2 : 1;
      set.packedSize = [w / step, h / step];
      const normal = target(w / step, h / step, def, true);
      // Two channels are all a tangent-space normal needs; three.js rebuilds the third.
      normal.texture.format = THREE.RGFormat;
      const orm = target(w / step, h / step, def, true);
      set.targets.push(colour, normal, orm);
      set.map = colour.texture;
      set.normalMap = normal.texture;
      set.ormMap = orm.texture;
      set.bytes = (w * h * 4 + set.packedSize[0] * set.packedSize[1] * (2 + 4)) * 4 / 3;
    }
    for (const key of ['map', 'normalMap', 'ormMap']) {
      if (!set[key]) continue;
      set[key].name = name + '.' + key;
      // Geometry carries UVs in metres; the repeat turns metres into repeats of a surface, and makes a
      // decal fill a quad of its own size.
      if (def.kind === 'surface' || def.kind === 'decal') set[key].repeat.set(1 / d.tile[0], 1 / d.tile[1]);
    }
    return set;
  }

  function paint(set) {
    const def = DEFS[set.name];
    if (def.canvas) {
      set.map.needsUpdate = true;
      return;
    }
    const [w, h] = set.size;
    const gen = generator(set.name);
    gen.uniforms.uSize.value.set(w, h);
    gen.uniforms.uTile.value.set(set.tile[0], set.tile[1]);
    if (def.flat) {
      draw(gen, set.targets[0]);
      return;
    }
    const wt = workTarget(w, h);
    draw(gen, wt);
    const fin = finalMaterial();
    fin.uniforms.uSize.value.set(w, h);
    fin.uniforms.uTexel.value.set(set.tile[0] / w, set.tile[1] / h);
    fin.uniforms.uCav.value.set(def.cav[0], def.cav[1] * Math.max(1, w / 1024), def.cav[2]);
    fin.uniforms.tW.value = wt.texture;
    fin.uniforms.uStep.value = 1;
    if (def.kind === 'detail') {
      fin.uniforms.uPart.value = 3;
      draw(fin, set.targets[0]);
      return;
    }
    for (let part = 0; part < 3; part++) {
      fin.uniforms.uPart.value = part;
      fin.uniforms.uStep.value = part === 0 ? 1 : w / set.packedSize[0];
      draw(fin, set.targets[part]);
    }
  }

  function releaseGenerator(name) {
    const mat = generators.get(name);
    if (mat) {
      mat.dispose();
      generators.delete(name);
    }
  }

  // The work buffers are only needed while sets are being made.
  function releaseWork() {
    for (const rt of work.values()) rt.dispose();
    work.clear();
  }

  function make(name) {
    const t0 = performance.now();
    const set = allocate(name);
    withRenderer(() => paint(set));
    if (!compiling) releaseGenerator(name);
    sets.set(name, set);
    ms += performance.now() - t0;
    return set;
  }

  function get(name) {
    if (disposed) throw new Error('textures: the library was disposed');
    const have = sets.get(name);
    if (have) return have;
    if (!DEFS[name]) throw new Error('textures: unknown texture "' + name + '"');
    const set = make(name);
    // A lone get() outside warm(): give the work buffer back at once (warm keeps it while it runs).
    if (!warming) releaseWork();
    return set;
  }

  let warming = 0;
  let compiling = 0;

  async function warm(names, onProgress) {
    const list = (names || TEXTURE_NAMES).filter((n) => DEFS[n] && !sets.has(n));
    if (!list.length) {
      if (onProgress) onProgress(1, '');
      return;
    }
    warming++;
    try {
      // Hand every shader to the driver first: it compiles them side by side while we wait,
      // instead of one after another as each texture is drawn.
      const t0 = performance.now();
      const compileScene = new THREE.Scene();
      const mats = [];
      for (const name of list) if (!DEFS[name].canvas) mats.push(generator(name));
      if (list.some((n) => !DEFS[n].flat && !DEFS[n].canvas)) mats.push(finalMaterial());
      for (const mat of mats) {
        const mesh = new THREE.Mesh(triangle, mat);
        mesh.frustumCulled = false;
        compileScene.add(mesh);
      }
      // A gun preview can call get() during this wait. Three still polls each material's program.
      compiling++;
      try {
        await compileShaders(renderer, compileScene, camera);
      } finally {
        compiling--;
        if (!compiling) {
          for (const name of generators.keys()) if (sets.has(name)) releaseGenerator(name);
        }
      }
      compileMs += performance.now() - t0;
      ms += performance.now() - t0;
      let slice = performance.now();
      for (let i = 0; i < list.length; i++) {
        if (disposed) return;
        if (!sets.has(list[i])) make(list[i]);
        if (onProgress) onProgress((i + 1) / list.length, list[i]);
        // Let the page breathe (and draw its progress bar) every few milliseconds.
        if (performance.now() - slice > 12) {
          await new Promise((resolve) => setTimeout(resolve, 0));
          slice = performance.now();
        }
      }
    } finally {
      warming--;
      if (!warming) releaseWork();
    }
  }

  // A lost graphics context empties every render target: draw them all again when it comes back.
  function onRestored() {
    for (const set of sets.values()) withRenderer(() => paint(set));
    for (const name of [...generators.keys()]) releaseGenerator(name);
    releaseWork();
  }
  const canvas = renderer.domElement;
  canvas.addEventListener('webglcontextrestored', onRestored);

  function stats() {
    let bytes = 0;
    let textures = 0;
    for (const set of sets.values()) {
      bytes += set.bytes;
      textures += (set.map ? 1 : 0) + (set.normalMap ? 1 : 0) + (set.ormMap ? 1 : 0);
    }
    return { sets: sets.size, textures, bytes: Math.round(bytes), ms: Math.round(ms * 10) / 10, compileMs: Math.round(compileMs * 10) / 10 };
  }

  function dispose() {
    disposed = true;
    canvas.removeEventListener('webglcontextrestored', onRestored);
    for (const set of sets.values()) {
      for (const rt of set.targets) rt.dispose();
      if (!set.targets.length && set.map) set.map.dispose();
    }
    sets.clear();
    for (const name of [...generators.keys()]) releaseGenerator(name);
    if (finalMat) finalMat.dispose();
    releaseWork();
    triangle.dispose();
  }

  return {
    get,
    info,
    has: (name) => !!DEFS[name],
    warm,
    names: (kind) => (kind ? TEXTURE_NAMES.filter((n) => DEFS[n].kind === kind) : TEXTURE_NAMES.slice()),
    stats,
    dispose,
    size: base,
    anisotropy,
  };
}
