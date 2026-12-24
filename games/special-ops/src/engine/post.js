// post.js: everything between the 3D scene and the canvas. The world is drawn into an HDR target owned
// here; this module then adds ambient occlusion, fog and light shafts, bloom, automatic exposure, the
// colour grade and tone curve, anti-aliasing, and last the lens (body camera, surveillance camera,
// menu or none). The lens recipe and its numbers come from docs/spec/look_lens_light_audio.md.
//
// Exported API
//   VM_DEPTH_SPLIT                          depth below this belongs to the first-person arms and gun
//   LOOKS                                   { bodycam, bodycam_gritty, cctv, menu, plain }: the values setLook copies
//   GRADES                                  { neutral, cold, warm, green }: the level grade picked by env.grade
//   throughLens(uv, aspect, K, out) -> out  where the lens shows a point of the plain picture (uv 0..1, y up)
//   queueFace(camera, x, y, z, fx, fy, fz)  a face (its middle and the way it looks, world space) that camera
//                                           is drawing this frame; the next post.render with that camera covers
//                                           it with a square mosaic (only where nothing stands in front of it).
//                                           Bodies call it while they are drawn, so every camera, the
//                                           surveillance ones too, censors exactly the faces it shows.
//   createPost(renderer, opts) -> post      opts: { quality: a row of QUALITY, width, height }
//
//   post.params                             every strength, by name (see PARAMS below for the list and defaults)
//   post.looks, post.look                   the look table (editable) and the name of the look in use
//   post.sceneTarget                        WebGLRenderTarget to draw the world into (half float, depth texture)
//   post.setSize(width, height, scale)      output size in drawing-buffer pixels; scale 0.8..1 sizes the scene target
//   post.setQuality(q)                      q: a row of QUALITY (msaa, fxaa, ao, aoSamples, bloom, bloomLevels,
//                                           bloomLite, shafts, shaftSamples, motionBlur, rollingShutter)
//   post.setEnv(e)                          e: { sunDir: Vector3, sunColor: Color (already times its power),
//                                           shaftAmount, fogColor: Color (HDR), fogSunColor: Color, fogDensity,
//                                           fogBaseY, interior, exposure, grade }
//   post.setLook(name)                      copies LOOKS[name] into post.params
//   post.render(frame)                      frame: { camera, vmCamera, target (null = canvas), dt, time, look,
//                                           exposureBias (stops), hurt, flash, fade (all 0..1), hurtDir ([x, y,
//                                           amount]: the side of the picture the shots come from, x right, y up,
//                                           a unit vector; amount 0..1 reddens that edge more), aim, sprint,
//                                           scoped (all 0..1), faces ([[x, y, half, square], ...] up to 10, in
//                                           plain-picture uv with y up; left out: the faces queued for this
//                                           camera, see queueFace), cut (true on a camera cut) }
//   post.resetExposure()                    the next frame meters from scratch (camera cut, context restored)
//   post.targets()                          every render target it owns (the engine needs them after a lost context)
//   post.lensK()                            the lens bend in use now (for throughLens)
//   post.warp(uv, out) -> out               throughLens with the current bend and aspect
//   post.scale, sceneWidth, sceneHeight     the scene target's resolution scale and size in pixels (read only)
//   post.setDebugView(n)                    shows a pass instead of the picture: 0 off, 1 occlusion, 2 depth,
//                                           3 bloom, 4 shafts, 5 the surroundings local exposure works from
//   post.dispose()

import { THREE } from '../three.js';
import { HANDHELD } from './device.js';

// The first-person scene is drawn with gl.depthRange(0, VM_DEPTH_SPLIT) and no depth clear, so it always
// wins the depth test against the world and the world's depth survives for the passes below. A world
// pixel only falls under the split within the first 3 percent past the near plane.
export const VM_DEPTH_SPLIT = 0.03;

const FACE_MAX = 16;                 // spec section 3 says ten; bodies left lying count too, so a few more
const FACE_HALF = 0.088;             // metres: half the side of the square over a face (brow to chin and a margin)
const FACE_CELLS = 6;                // squares across it
const FACE_FAR = 90;                 // metres; further faces are left alone (spec)
const FACE_FRONT = 0.3;              // metres a surface may stand in front of the face and still be covered

// Faces queued while the world is drawn: { cam, x, y, z, fx, fy, fz }. Emptied by every post.render.
const faceQueue = [];
let faceQueued = 0;

export function queueFace(camera, x, y, z, fx, fy, fz) {
  for (let i = faceQueued - 1; i >= 0; i--) {
    const q = faceQueue[i];
    if (q.cam === camera && q.x === x && q.y === y && q.z === z) return;   // a body is drawn in a few parts
  }
  if (faceQueued >= 64) return;
  let q = faceQueue[faceQueued];
  if (!q) { q = {}; faceQueue.push(q); }
  faceQueued++;
  q.cam = camera; q.x = x; q.y = y; q.z = z; q.fx = fx; q.fy = fy; q.fz = fz; q.d = 0;
}
const OLD_TARGET = [0x8CE0];         // COLOR_ATTACHMENT0, and COLOR of the canvas itself (for invalidateFramebuffer)
const OLD_CANVAS = [0x1800];
const AO_KEY_FAR = 400;              // metres; depth packed beside the occlusion value tops out here
const AO_MAX_PIXELS = 40;            // the kernel never reaches further than this in occlusion-target pixels
const BLOOM_MIX_PER_UNIT = 0.1;      // one unit of the Unreal bloom intensity as a share of the picture
const LUM_MIN = 1 / 4096;            // luminance floor of the meter (log2 = -12)
const SHAFT_FADE_NDC = 1.7;          // shafts are gone when the sun is this far off the picture, in NDC
const SHAFT_GAIN = 0.12;             // light a fully open shaft adds, as a share of the sun's direct light
const SHAFT_DECAY = 2.4;             // light from the far end of a shaft's reach counts e^-2.4 of the near end's
const SHAFT_NEAR = 12;               // metres of lit air in front of a surface before shafts show at 63 percent
const LUM_UNLIT = 1.0e-6;            // darker than this is background nothing drew on: the meter looks past it
const LUM_START = -3.0;              // log2 luminance such pixels stand for before the meter has a reading
const EXPOSURE_DT_MAX = 0.1;         // a long frame does not make the meter jump
const LOCAL_BASE_LEVEL = 4;          // the bloom level (1/32 size) whose alpha is the "surroundings" for local exposure

// Named strengths. A look (below) overrides some of them; everything else keeps these values.
const PARAMS = {
  lens: 1,                    // master 0..1: scales bend, fringe, grain, sensor noise and compression together

  // automatic exposure (on the GPU)
  exposure: 1,                // manual multiplier
  exposureBias: 0,            // stops, the camera's own bias (the body camera runs at -0.6)
  exposureKey: 0.18,          // the metered average is brought to this
  exposureAdapt: 1,           // 0 = fixed exposure, 1 = full compensation
  exposureMinEV: -4,          // clamp of the automatic part, stops
  exposureMaxEV: 5.5,
  exposureSpeedUp: 7,         // stops per second when the scene got brighter (spec 2.2)
  exposureSpeedDown: 6,       // stops per second when the scene got darker (spec 2.2)
  exposureEase: 1.5,          // stops: inside this distance the meter eases in instead of running at full rate
  exposureOvershoot: 0.15,    // 0 = settles straight, 1 = swings past the target like a cheap sensor
  exposureCenter: 0.5,        // 0 = whole frame weighs the same, 1 = the middle counts most

  // local exposure: bright areas held back so the sunlit yard does not burn out (spec 2.2)
  localExposure: 1,
  highlightContrast: 0.5,
  shadowContrast: 0.85,
  detailStrength: 1.12,

  // ambient occlusion
  ao: 1,                      // 0..1 how much of it is applied
  aoRadius: 2.0,              // metres (spec 6.5)
  aoRadiusVm: 0.08,           // metres, on the arms and gun
  aoIntensity: 0.5,           // spec 6.5
  aoBias: 0.02,               // metres, keeps flat floors clean
  aoSharpness: 28,            // how hard the blur stops at depth steps
  aoDirectFade: 0.55,         // 0..1: occlusion fades on brightly lit surfaces (it belongs to sky light)

  // fog and light shafts
  fog: 1,
  fogHeightFalloff: 0.06,     // 1/m: how fast the haze thins with height outdoors
  fogSunTint: 0.5,            // how much the haze takes the sun's colour when looking toward it
  shafts: 1,
  shaftLength: 0.9,           // share of the way to the sun each pixel gathers light from
  shaftThreshold: 1.0,        // sky this bright (in scene units) counts as full light

  // bloom
  bloom: 0.3,                 // Unreal's intensity unit (spec 2.2)
  bloomRadius: 0.62,          // 0..1: how much each wider level counts
  bloomThreshold: -1,         // below 0: everything blooms a little (the engine default the game keeps)
  bloomKnee: 0.5,
  bloomClamp: 48,             // scene values above this do not feed the bloom (no fireflies)

  // grade, on linear colour before the tone curve
  saturation: 1.0,
  contrast: 1.03,
  gain: [1, 1, 1],

  // tone curve: Unreal's filmic curve; the game sets only the slope (spec 2.2)
  toneSlope: 0.95,
  toneToe: 0.55,
  toneShoulder: 0.26,
  toneBlackClip: 0,
  toneWhiteClip: 0.04,

  // anti-aliasing on the finished 8-bit picture
  fxaa: 1,
  fxaaSubpix: 0.75,
  fxaaEdge: 0.125,
  fxaaEdgeMin: 0.0625,

  // the lens (spec 2.3, 2.4)
  distortion: 0,              // K: barrel bend with pinned corners
  aimDistortionScale: 1,
  aberration: 0,              // CA: colour fringe
  aimAberrationScale: 0,
  edgeBlur: 0,                // EB at rest
  runEdgeBlur: 0,             // added while sprinting
  aimEdgeBlur: 0,             // added while aiming
  edgeStart: 0.42,            // ES
  vignette: 0,                // VG
  sharpen: 0,
  grain: 0,                   // film grain, stronger in the dark
  sensorNoise: 0,             // coloured noise in the dark, grows with the exposure gain
  compression: 0,             // the soft blocky look of compressed video
  compressionLines: 540,      // the video's own height in lines
  blur: 0,                    // general softness, in mip levels
  rollingShutter: 0,          // wobble from a sensor read line by line (top tier only)
  motionBlur: 0,              // share of the shutter that is open (spec: 0.35)
  motionBlurFps: 60,          // shutter as if at this frame rate
  motionBlurMax: 0.03,        // longest smear, share of the picture width
  aimMotionBlurScale: 0,
  mosaic: 1,                  // faces are covered when frame.faces is given

  // surveillance camera extras
  scanlines: 0,               // 0..1 (spec 4: 4 pixel repeat, rows at alpha 0.289 and 0.125)
  rollBand: 0,                // alpha of the white band that rises through the picture every 7.5 s
  pictureRoll: 0,             // how far the picture slips when it loses hold now and then, share of its height
  pictureRollEvery: 11,       // seconds between slips
  lineJitter: 0,              // rows pulled sideways at random, share of the width
  soften: 0,                  // lower-resolution feel, in mip levels

  // digital glitches: short bursts of torn rows, colour split and misplaced blocks now and then
  glitch: 0,                  // 0..1 how hard a burst hits (0: none)
  glitchEvery: 6,             // mean seconds between bursts

  hurtColor: [0.42, 0.0, 0.0],
};

const PLAIN = {
  exposureBias: 0, bloom: 0.3, saturation: 1.0, contrast: 1.03, gain: [1, 1, 1],
  distortion: 0, aimDistortionScale: 1, aberration: 0, aimAberrationScale: 0, edgeBlur: 0, runEdgeBlur: 0,
  aimEdgeBlur: 0, edgeStart: 0.42, vignette: 0, sharpen: 0, grain: 0, sensorNoise: 0, compression: 0,
  blur: 0, rollingShutter: 0, motionBlur: 0, aimMotionBlurScale: 0, scanlines: 0, rollBand: 0,
  pictureRoll: 0, lineJitter: 0, soften: 0, glitch: 0, glitchEvery: 6,
};

// Body camera, as shipped (spec 1, 2.2, 2.3, 2.4): bend 0.30 with pinned corners, vignette 0.70 from
// 52 percent of the way out, no fringe, no grain, sharpen 0.6, bloom 0.3, exposure bias -0.6, a smear
// at the sides while sprinting or aiming, a short motion blur that goes away while aiming. No glitches: play is
// clean (the user's call, 7 Dec 2026); the menus and the surveillance cameras keep theirs.
const BODYCAM = Object.assign({}, PLAIN, {
  exposureBias: -0.32, distortion: 0.24, runEdgeBlur: 0.35, aimEdgeBlur: 0.45, vignette: 0.4,
  sharpen: 0.6, motionBlur: 0.35, glitch: 0, glitchEvery: 9,
});

export const LOOKS = {
  plain: PLAIN,
  bodycam: BODYCAM,
  // The same lens with the faults the shipped game leaves out: fringe, grain, noise in the dark,
  // compression and (top tier) rolling shutter. For a rougher picture; not the default.
  bodycam_gritty: Object.assign({}, BODYCAM, {
    aberration: 0.05, grain: 0.22, sensorNoise: 0.5, compression: 0.55, rollingShutter: 1, sharpen: 0.9,
    saturation: 0.92,
  }),
  // Surveillance camera (spec 4): "a cheap sensor on a wall: little colour and what there is gone green,
  // hard blacks, noise."
  cctv: Object.assign({}, PLAIN, {
    exposureBias: -0.6, bloom: 0.5, saturation: 0.32, contrast: 1.16, gain: [0.90, 1.00, 0.93],
    distortion: 0.16, vignette: 0.945, sharpen: 1.6, grain: 0.45, scanlines: 1, rollBand: 0.022,
    pictureRoll: 0.035, lineJitter: 0.0012, soften: 0.8, glitch: 0.8, glitchEvery: 5,
  }),
  // Behind the menus: the body camera, softer.
  menu: Object.assign({}, BODYCAM, { sharpen: 0, blur: 2.2, runEdgeBlur: 0, aimEdgeBlur: 0, motionBlur: 0 }),
};

// The level's grade. 'neutral' is the yard's own (spec 2.2: whole picture 6 percent brighter, bright
// areas warmer, dark areas cooler); the others lean it one way.
export const GRADES = {
  neutral: { gain: [1.06, 1.06, 1.06], shadows: [0.95, 1.00, 1.07], highlights: [1.04, 1.00, 0.94], saturation: 1 },
  // the old town: pale, dry and bright, shadows open and a little blue
  desert: { gain: [1.16, 1.17, 1.19], shadows: [0.98, 1.03, 1.13], highlights: [1.04, 1.0, 0.94], saturation: 1.04 },
  cold: { gain: [1.00, 1.05, 1.12], shadows: [0.92, 1.00, 1.12], highlights: [1.00, 1.00, 1.02], saturation: 0.94 },
  warm: { gain: [1.12, 1.06, 0.96], shadows: [1.00, 1.00, 1.02], highlights: [1.08, 1.00, 0.88], saturation: 1.04 },
  green: { gain: [1.00, 1.08, 0.98], shadows: [0.94, 1.04, 0.98], highlights: [1.02, 1.02, 0.92], saturation: 0.9 },
};

// Spec 2.5: where the lens shows a point of the plain picture. Newton on L (1 + K L^2 R2) = 1 + K rc2.
export function throughLens(uv, aspect, K, out) {
  const o = out || { x: 0, y: 0 };
  if (K <= 0.0001) {
    o.x = uv.x;
    o.y = uv.y;
    return o;
  }
  const dx = uv.x - 0.5;
  const dy = uv.y - 0.5;
  const r2 = dx * dx * aspect * aspect + dy * dy;
  const want = 1 + K * (0.25 * aspect * aspect + 0.25);
  let l = 1;
  for (let step = 0; step < 8; step++) l -= (K * r2 * l * l * l + l - want) / (3 * K * r2 * l * l + 1);
  o.x = 0.5 + dx * l;
  o.y = 0.5 + dy * l;
  return o;
}

// ---------------------------------------------------------------------------------------------------
// Shaders. GLSL ES 3.00, written whole (RawShaderMaterial): three.js adds only the version line and
// the defines.

const VERT = /* glsl */`
in vec3 position;
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

// The same, with the exposure read once per triangle from the 1x1 meter target.
const VERT_EXPOSURE = /* glsl */`
precision highp float;
precision highp sampler2D;
in vec3 position;
uniform sampler2D tExposure;
uniform float uExposureMul;
out vec2 vUv;
out float vExposure;
out float vAdapted;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  vec4 m = texelFetch(tExposure, ivec2(0), 0);
  vExposure = m.b * uExposureMul;
  vAdapted = m.r;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const HEAD = /* glsl */`
precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 vUv;
out vec4 outColor;
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
float luma(vec3 c) { return dot(c, LUMA); }
`;

// Depth to distance in front of the camera. Pixels of the first-person scene sit below SPLIT and are
// decoded with that scene's own camera.
const DEPTH = /* glsl */`
uniform sampler2D tDepth;
uniform vec4 uProjW;   // world camera: 1/P00, 1/P11, P22, P32
uniform vec4 uProjV;   // first-person camera, same layout
const float SPLIT = ${VM_DEPTH_SPLIT.toFixed(4)};
float linearZ(float d, out bool gun) {
  gun = d < SPLIT;
  return gun ? uProjV.w / (d / SPLIT * 2.0 - 1.0 + uProjV.z) : uProjW.w / (d * 2.0 - 1.0 + uProjW.z);
}
vec3 viewPos(vec2 uv, float z, bool gun) {
  vec2 k = gun ? uProjV.xy : uProjW.xy;
  return vec3((uv * 2.0 - 1.0) * k * z, -z);
}
`;

const HASH = /* glsl */`
uint pcg(uint v) {
  uint s = v * 747796405u + 2891336453u;
  uint w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  return (w >> 22u) ^ w;
}
float hash3(uvec3 p) { return float(pcg(p.x + pcg(p.y + pcg(p.z)))) * (1.0 / 4294967296.0); }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`;

// Ambient occlusion at half size: view-space position and normal rebuilt from depth, a spiral of taps
// turned per pixel by a 4x4 pattern (the blur after it is 4 wide, so the pattern cancels exactly and
// nothing crawls when the camera moves). World pixels never take occlusion from the gun and the other
// way round: that is what would draw a halo round the weapon.
const AO_FRAG = HEAD + DEPTH + /* glsl */`
uniform vec2 uFullSize;   // the depth texture, texels
uniform vec2 uAoSize;     // this target, pixels
uniform vec4 uAo;         // radius, radius on the gun, intensity, bias
uniform vec2 uPixScale;   // target pixels per metre at 1 m: world camera, first-person camera
const float TURNS = 3.0;
const float BAYER[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);

// A pixel of this half-size target sits on the corner of four depth texels. Depth is always read at
// one whole texel and the position rebuilt from that texel's centre: reading in between makes the
// surface jitter from pixel to pixel, which shows as stripes.
float depthAt(ivec2 p) { return texelFetch(tDepth, clamp(p, ivec2(0), ivec2(uFullSize) - 1), 0).r; }
vec2 centre(ivec2 p) { return (vec2(p) + 0.5) / uFullSize; }
float zAt(ivec2 p, bool gun0) {
  bool g;
  float z = linearZ(depthAt(p), g);
  return g == gun0 ? z : 1.0e6;
}

void main() {
  ivec2 p0 = ivec2(vUv * uFullSize);
  vec2 uv0 = centre(p0);
  float d0 = depthAt(p0);
  if (d0 >= 1.0) { outColor = vec4(1.0); return; }
  bool gun;
  float z0 = linearZ(d0, gun);
  vec3 P = viewPos(uv0, z0, gun);

  // the normal from the nearer neighbour on each axis, so it does not bend across an edge
  ivec2 ex = ivec2(1, 0);
  ivec2 ey = ivec2(0, 1);
  float zl = zAt(p0 - ex, gun), zr = zAt(p0 + ex, gun), zb = zAt(p0 - ey, gun), zt = zAt(p0 + ey, gun);
  vec3 ddx = abs(zl - z0) < abs(zr - z0) ? P - viewPos(centre(p0 - ex), zl, gun) : viewPos(centre(p0 + ex), zr, gun) - P;
  vec3 ddy = abs(zb - z0) < abs(zt - z0) ? P - viewPos(centre(p0 - ey), zb, gun) : viewPos(centre(p0 + ey), zt, gun) - P;
  vec3 n = normalize(cross(ddx, ddy));

  float R = gun ? uAo.y : uAo.x;
  float rPix = R * (gun ? uPixScale.y : uPixScale.x) / z0;
  float fade = smoothstep(1.5, 5.0, rPix);
  float ao = 1.0;
  if (fade > 0.0) {
    // close to the camera the kernel is cut to a pixel budget; the radius it stands for shrinks with it
    float cut = min(1.0, ${AO_MAX_PIXELS.toFixed(1)} / rPix);
    rPix *= cut;
    R *= cut;
    float R2 = R * R;
    ivec2 ip = ivec2(gl_FragCoord.xy) & 3;
    float rot = BAYER[ip.x + ip.y * 4] * (6.2831853 / 16.0);
    float bias = uAo.w * (1.0 + z0 * 0.12) * (gun ? 0.08 : 1.0);
    float sum = 0.0;
    for (int i = 0; i < AO_SAMPLES; i++) {
      float a = (float(i) + 0.5) / float(AO_SAMPLES);
      float ang = a * (TURNS * 6.2831853) + rot;
      vec2 uv = uv0 + vec2(cos(ang), sin(ang)) * (a * rPix) / uAoSize;
      if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) continue;
      ivec2 ps = ivec2(uv * uFullSize);
      float ds = depthAt(ps);
      bool gs;
      float zs = linearZ(ds, gs);
      if (gs != gun || ds >= 1.0) continue;
      vec3 v = viewPos(centre(ps), zs, gun) - P;
      float vv = dot(v, v);
      float vn = dot(v, n);
      float f = max(R2 - vv, 0.0);
      sum += f * f * f * max((vn - bias) / (vv + 0.0001 * R2 + 1.0e-6), 0.0);
    }
    ao = max(0.0, 1.0 - sum * uAo.z * 5.0 / (R2 * R2 * R2 * float(AO_SAMPLES)) * R);
    ao = mix(1.0, ao, fade);
  }
  // depth rides along for the blur and the upsample: square root keeps millimetres near the camera
  float key = sqrt(clamp(z0 / ${AO_KEY_FAR.toFixed(1)}, 0.0, 1.0)) * 0.9999;
  float hi = floor(key * 255.0);
  outColor = vec4(ao, hi / 255.0, key * 255.0 - hi, gun ? 0.0 : 1.0);
}`;

// One direction of the blur: 7 taps with triangle weights (a 4-wide box twice), stopped by depth.
// The depth it compares against follows the surface's own slope, so floors seen at a low angle blur too.
const AO_BLUR_FRAG = HEAD + /* glsl */`
uniform sampler2D tAo;
uniform vec2 uAxis;       // one texel along the blur
uniform float uSharp;
float key(vec4 s) { float k = s.g + s.b / 255.0; return k * k; }
void main() {
  vec4 c = texture(tAo, vUv);
  float z0 = key(c);
  if (z0 >= 0.999) { outColor = c; return; }
  vec4 sp = textureLod(tAo, vUv + uAxis, 0.0);
  vec4 sm = textureLod(tAo, vUv - uAxis, 0.0);
  float zp = key(sp), zm = key(sm);
  float slope = abs(zp - z0) < abs(z0 - zm) ? zp - z0 : z0 - zm;
  float k = uSharp / max(z0, 1.0e-6);
  float sum = c.r * 4.0;
  float wsum = 4.0;
  for (int i = 1; i <= 3; i++) {
    float fi = float(i);
    vec4 a = i == 1 ? sp : textureLod(tAo, vUv + uAxis * fi, 0.0);
    vec4 b = i == 1 ? sm : textureLod(tAo, vUv - uAxis * fi, 0.0);
    float wa = (4.0 - fi) * max(0.0, 1.0 - abs(key(a) - (z0 + slope * fi)) * k) * (a.a == c.a ? 1.0 : 0.0);
    float wb = (4.0 - fi) * max(0.0, 1.0 - abs(key(b) - (z0 - slope * fi)) * k) * (b.a == c.a ? 1.0 : 0.0);
    sum += a.r * wa + b.r * wb;
    wsum += wa + wb;
  }
  outColor = vec4(sum / wsum, c.gba);
}`;

// Light shafts, quarter size. First the light that can be seen: bright sky near the sun, nothing
// where geometry is in the way.
const SHAFT_MASK_FRAG = HEAD + DEPTH + /* glsl */`
uniform sampler2D tScene;
uniform vec2 uTexel;      // one scene texel
uniform vec3 uSun;        // sun on the picture (uv), z: aspect
uniform float uRef;       // scene value that counts as full light
void main() {
  float m = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 uv = vUv + (vec2(float(i & 1), float(i >> 1)) * 2.0 - 1.0) * uTexel;
    float sky = step(1.0, textureLod(tDepth, uv, 0.0).r);
    m += sky * clamp(luma(textureLod(tScene, uv, 0.0).rgb) / uRef, 0.0, 1.0);
  }
  vec2 d = (vUv - uSun.xy) * vec2(uSun.z, 1.0);
  float glow = exp(-dot(d, d) * 2.2);
  outColor = vec4(m * 0.25 * glow);
}`;

// Then two radial blurs toward the sun: the first takes long strides, the second fills one stride,
// so n taps each look like n*n and no noise is needed.
const SHAFT_BLUR_FRAG = HEAD + /* glsl */`
uniform sampler2D tMask;
uniform vec2 uSunUv;
uniform vec2 uSpan;       // share of the way to the sun covered by this pass, how fast far light counts for less
void main() {
  vec2 step = (uSunUv - vUv) * uSpan.x / float(SHAFT_SAMPLES);
  float sum = 0.0;
  float wsum = 0.0;
  vec2 uv = vUv;
  for (int i = 0; i < SHAFT_SAMPLES; i++) {
    // light from further along the ray counts for less, so a shaft fades out instead of ending
    float w = exp(-uSpan.y * float(i) / float(SHAFT_SAMPLES));
    sum += textureLod(tMask, uv, 0.0).r * w;
    wsum += w;
    uv += step;
  }
  outColor = vec4(sum / wsum);
}`;

// Bloom, first level: 13 taps in 5 overlapping groups, each group weighted by 1 / (1 + luma) so one hot
// pixel cannot flicker the whole glow. Alpha carries the log of the unweighted average for the meter.
const BLOOM_PRE_FRAG = HEAD + /* glsl */`
in float vExposure;
in float vAdapted;
uniform sampler2D tScene;
uniform vec2 uTexel;
uniform vec3 uBloom;      // threshold, knee, clamp
uniform float uMeterReset;
vec3 tap(float x, float y) { return min(texture(tScene, vUv + vec2(x, y) * uTexel).rgb, vec3(uBloom.z)); }
float karis(vec3 c) { return 1.0 / (1.0 + luma(c)); }
void main() {
#ifdef BLOOM_LITE
  vec3 a = tap(-1.0, 1.0), b = tap(1.0, 1.0), c = tap(-1.0, -1.0), d = tap(1.0, -1.0);
  float wa = karis(a), wb = karis(b), wc = karis(c), wd = karis(d);
  vec3 col = (a * wa + b * wb + c * wc + d * wd) / (wa + wb + wc + wd);
  vec3 avg = (a + b + c + d) * 0.25;
#else
  vec3 a = tap(-2.0, 2.0), b = tap(0.0, 2.0), c = tap(2.0, 2.0);
  vec3 d = tap(-2.0, 0.0), e = tap(0.0, 0.0), f = tap(2.0, 0.0);
  vec3 g = tap(-2.0, -2.0), h = tap(0.0, -2.0), i = tap(2.0, -2.0);
  vec3 j = tap(-1.0, 1.0), k = tap(1.0, 1.0), l = tap(-1.0, -1.0), m = tap(1.0, -1.0);
  vec3 g0 = (j + k + l + m) * 0.25;
  vec3 g1 = (a + b + d + e) * 0.25;
  vec3 g2 = (b + c + e + f) * 0.25;
  vec3 g3 = (d + e + g + h) * 0.25;
  vec3 g4 = (e + f + h + i) * 0.25;
  float w0 = 0.5 * karis(g0), w1 = 0.125 * karis(g1), w2 = 0.125 * karis(g2), w3 = 0.125 * karis(g3), w4 = 0.125 * karis(g4);
  vec3 col = (g0 * w0 + g1 * w1 + g2 * w2 + g3 * w3 + g4 * w4) / (w0 + w1 + w2 + w3 + w4);
  vec3 avg = g0 * 0.5 + (g1 + g2 + g3 + g4) * 0.125;
#endif
  // Background nothing drew on (no sky indoors) must not drag the exposure up: it reports what the
  // meter already believes, so it pulls nowhere.
  float avgL = luma(avg);
  float logL = avgL > ${LUM_UNLIT.toExponential(1)} ? log2(max(avgL, ${LUM_MIN.toExponential(6)})) : (uMeterReset > 0.5 ? ${LUM_START.toFixed(1)} : vAdapted);
  if (uBloom.x >= 0.0) {
    // threshold on what the exposed picture shows, with a soft knee
    float br = max(col.r, max(col.g, col.b)) * vExposure;
    float soft = clamp(br - uBloom.x + uBloom.y, 0.0, 2.0 * uBloom.y);
    soft = soft * soft / (4.0 * uBloom.y + 1.0e-5);
    col *= max(soft, br - uBloom.x) / max(br, 1.0e-5);
  }
  outColor = vec4(col, logL);
}`;

const BLOOM_DOWN_FRAG = HEAD + /* glsl */`
uniform sampler2D tSrc;
uniform vec2 uTexel;
vec4 tap(float x, float y) { return texture(tSrc, vUv + vec2(x, y) * uTexel); }
void main() {
  vec4 a = tap(-2.0, 2.0), b = tap(0.0, 2.0), c = tap(2.0, 2.0);
  vec4 d = tap(-2.0, 0.0), e = tap(0.0, 0.0), f = tap(2.0, 0.0);
  vec4 g = tap(-2.0, -2.0), h = tap(0.0, -2.0), i = tap(2.0, -2.0);
  vec4 j = tap(-1.0, 1.0), k = tap(1.0, 1.0), l = tap(-1.0, -1.0), m = tap(1.0, -1.0);
  outColor = (j + k + l + m) * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + e * 0.125;
}`;

// Up the chain: a 3x3 tent of the smaller level, blended over the level it lands on. Alpha is the
// blend weight; the target's own alpha (the meter's log luminance) is left alone by the blend setup.
const BLOOM_UP_FRAG = HEAD + /* glsl */`
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uMix;
void main() {
  vec3 s = texture(tSrc, vUv).rgb * 4.0;
  s += (texture(tSrc, vUv + vec2(uTexel.x, 0.0)).rgb + texture(tSrc, vUv - vec2(uTexel.x, 0.0)).rgb
      + texture(tSrc, vUv + vec2(0.0, uTexel.y)).rgb + texture(tSrc, vUv - vec2(0.0, uTexel.y)).rgb) * 2.0;
  s += texture(tSrc, vUv + uTexel).rgb + texture(tSrc, vUv - uTexel).rgb
     + texture(tSrc, vUv + vec2(uTexel.x, -uTexel.y)).rgb + texture(tSrc, vUv + vec2(-uTexel.x, uTexel.y)).rgb;
  outColor = vec4(s * 0.0625, uMix);
}`;

// The meter: average log luminance of the smallest level into one texel that follows the scene at a
// limited rate in stops per second, easing in near the target, with an optional swing past it.
// r: adapted log2 luminance, g: its speed, b: the exposure multiplier the other passes read.
const METER_FRAG = HEAD + /* glsl */`
uniform sampler2D tLum;
uniform sampler2D tPrev;
uniform vec4 uRate;       // speed up, speed down (stops/s), ease distance (stops), damping
uniform vec4 uMeter;      // key, adapt strength, min EV, max EV
uniform vec3 uState;      // dt, reset, centre weight
void main() {
  float sum = 0.0;
  float wsum = 0.0;
  for (int y = 0; y < 6; y++) {
    for (int x = 0; x < 8; x++) {
      vec2 uv = (vec2(float(x), float(y)) + 0.5) / vec2(8.0, 6.0);
      vec2 c = uv - 0.5;
      float w = mix(1.0, exp(-dot(c, c) * 7.0), uState.z);
      sum += textureLod(tLum, uv, 0.0).a * w;
      wsum += w;
    }
  }
  float target = sum / wsum;
  vec4 prev = texelFetch(tPrev, ivec2(0), 0);
  float L = prev.r;
  float V = prev.g;
  if (uState.y > 0.5 || !(L == L)) {
    L = target;
    V = 0.0;
  } else {
    float dt = uState.x;
    float diff = target - L;
    float rate = diff > 0.0 ? uRate.x : uRate.y;
    // speed wanted: full rate far from the target, proportional inside the ease distance
    float want = rate * clamp(diff / uRate.z, -1.0, 1.0);
    // the speed itself follows with a spring, so the meter can swing a little past the target
    float w = 2.0 * rate / uRate.z;
    V += (want - V) * clamp(w * uRate.w * dt, 0.0, 1.0);
    V = clamp(V, -rate, rate);
    L += V * dt;
  }
  float ev = clamp((log2(uMeter.x) - L) * uMeter.y, uMeter.z, uMeter.w);
  outColor = vec4(L, V, exp2(ev), 1.0);
}`;

// Everything from linear HDR to the 8-bit picture: motion blur, occlusion, fog, shafts, exposure with
// bright areas held back, bloom, grade, Unreal's filmic curve. Alpha is luma, for the anti-aliasing.
const COMBINE_FRAG = HEAD + DEPTH + HASH + /* glsl */`
in float vExposure;
uniform sampler2D tScene;
uniform sampler2D tAo;
uniform sampler2D tBloom;
uniform sampler2D tBase;       // a wide bloom level: alpha is blurred log luminance
uniform vec2 uBaseTexel;
uniform sampler2D tShafts;
uniform vec2 uAoSize;
uniform vec2 uAoAmount;        // strength, fade on brightly lit surfaces
uniform mat3 uCamRot;          // camera to world
uniform vec3 uCamPos;
uniform vec3 uFogColor;
uniform vec3 uFogSunColor;
uniform vec4 uFog;             // density, height falloff, base height, sun tint
uniform vec3 uSunDir;
uniform vec3 uShaftColor;
uniform float uBloomMix;
uniform vec4 uLocal;           // amount, highlight contrast, shadow contrast, detail strength
uniform vec3 uGain;
uniform vec3 uShadowGain;
uniform vec3 uHighlightGain;
uniform vec2 uSatCon;          // saturation, contrast
uniform vec4 uToneA;           // slope, toe match, straight match, shoulder match
uniform vec4 uToneB;           // toe scale, shoulder scale, black clip, white clip
uniform mat4 uReproject;       // this frame's view space to last frame's clip space
uniform vec3 uBlur;            // share of the frame's motion that smears, longest smear (uv x), aspect

const mat3 SRGB_TO_AP1 = mat3(0.6131324224, 0.0701243808, 0.0205876575, 0.3395380158, 0.9163940113, 0.1095745716, 0.0474166960, 0.0134515680, 0.8697854040);
const mat3 AP1_TO_SRGB = mat3(1.7048586763, -0.1300768242, -0.0239640729, -0.6217160219, 1.1407357748, -0.1289755083, -0.0832993717, -0.0105598017, 1.1530140189);
const vec3 AP1_LUMA = vec3(0.2722287168, 0.6740817658, 0.0536895174);

float aoKey(vec4 s) { float k = s.g + s.b / 255.0; return k * k * ${AO_KEY_FAR.toFixed(1)}; }

// The four occlusion texels round this pixel, weighted by how close their depth is to ours.
float aoAt(float z0, bool gun) {
  vec2 st = vUv * uAoSize - 0.5;
  vec2 f = fract(st);
  vec2 base = (floor(st) + 0.5) / uAoSize;
  vec2 t = 1.0 / uAoSize;
  float cls = gun ? 0.0 : 1.0;
  float sum = 0.0;
  float wsum = 0.0;
  float nearest = 1.0;
  float best = 1.0e9;
  for (int i = 0; i < 4; i++) {
    vec2 o = vec2(float(i & 1), float(i >> 1));
    vec4 s = textureLod(tAo, base + o * t, 0.0);
    float dz = abs(aoKey(s) - z0) / z0 + (s.a == cls ? 0.0 : 10.0);
    float w = mix(1.0 - f.x, f.x, o.x) * mix(1.0 - f.y, f.y, o.y) * max(0.0, 1.0 - dz * 12.0);
    sum += s.r * w;
    wsum += w;
    if (dz < best) { best = dz; nearest = s.r; }
  }
  return wsum > 1.0e-4 ? sum / wsum : nearest;
}

// The brightness of this pixel's surroundings, for local exposure: five looks at the wide level, each
// counted by how close it is to the pixel's own brightness. Sky next to a dark wall then takes its
// surroundings from the sky side and the wall from the wall side, which is what keeps halos away.
float surroundings(float logL, float ex) {
  vec2 o = uBaseTexel * 1.5;
  float b0 = textureLod(tBase, vUv, 0.0).a + ex;
  float b1 = textureLod(tBase, vUv + vec2(o.x, 0.0), 0.0).a + ex;
  float b2 = textureLod(tBase, vUv - vec2(o.x, 0.0), 0.0).a + ex;
  float b3 = textureLod(tBase, vUv + vec2(0.0, o.y), 0.0).a + ex;
  float b4 = textureLod(tBase, vUv - vec2(0.0, o.y), 0.0).a + ex;
  float w0 = exp2(-abs(b0 - logL) * 2.5) + 0.02;
  float w1 = exp2(-abs(b1 - logL) * 2.5) + 0.02;
  float w2 = exp2(-abs(b2 - logL) * 2.5) + 0.02;
  float w3 = exp2(-abs(b3 - logL) * 2.5) + 0.02;
  float w4 = exp2(-abs(b4 - logL) * 2.5) + 0.02;
  return (b0 * w0 + b1 * w1 + b2 * w2 + b3 * w3 + b4 * w4) / (w0 + w1 + w2 + w3 + w4);
}

float fogAmount(float dist, vec3 dir) {
  float e0 = exp(-clamp(uFog.y * (uCamPos.y - uFog.z), -3.0, 30.0));
  float t = uFog.y * dir.y;
  float od = abs(t) > 1.0e-5 ? (1.0 - exp(min(-t * dist, 30.0))) / t : dist;
  return 1.0 - exp(-max(od, 0.0) * uFog.x * e0);
}

vec3 filmic(vec3 c) {
  vec3 w = max(SRGB_TO_AP1 * c, 0.0);
  w = mix(vec3(dot(w, AP1_LUMA)), w, 0.96);
  vec3 lc = log(max(w, 1.0e-10)) * 0.4342944819;
  vec3 straight = uToneA.x * (lc + uToneA.z);
  vec3 toe = -uToneB.z + (2.0 * uToneB.x) / (1.0 + exp((-2.0 * uToneA.x / uToneB.x) * (lc - uToneA.y)));
  vec3 shoulder = (1.0 + uToneB.w) - (2.0 * uToneB.y) / (1.0 + exp((2.0 * uToneA.x / uToneB.y) * (lc - uToneA.w)));
  toe = mix(straight, toe, step(lc, vec3(uToneA.y)));
  shoulder = mix(straight, shoulder, step(vec3(uToneA.w), lc));
  vec3 t = clamp((lc - uToneA.y) / (uToneA.w - uToneA.y), 0.0, 1.0);
  t = uToneA.w < uToneA.y ? 1.0 - t : t;
  t = (3.0 - 2.0 * t) * t * t;
  vec3 tone = mix(toe, shoulder, t);
  tone = mix(vec3(dot(tone, AP1_LUMA)), tone, 0.93);
  return clamp(AP1_TO_SRGB * max(tone, 0.0), 0.0, 1.0);
}

vec3 toDisplay(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(max(c, 1.0e-6), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  float d = texture(tDepth, vUv).r;
  bool gun;
  float z = linearZ(d, gun);
  bool sky = d >= 1.0;
  vec3 col = texture(tScene, vUv).rgb;

#ifdef MOTION_BLUR
  if (!gun && uBlur.x > 0.0) {
    vec4 prev = uReproject * vec4(viewPos(vUv, z, false), 1.0);
    vec2 vel = (vUv - (prev.xy / max(prev.w, 1.0e-4) * 0.5 + 0.5)) * uBlur.x;
    float len = length(vel * vec2(uBlur.z, 1.0));
    float cap = uBlur.y * uBlur.z;
    if (prev.w > 0.0 && len > 0.0006) {
      vel *= min(1.0, cap / len);
      float j = ign(gl_FragCoord.xy) - 0.5;
      float n = 1.0;
      for (int i = 0; i < MOTION_BLUR; i++) {
        vec2 uv = vUv + vel * ((float(i) + 0.5 + j) / float(MOTION_BLUR) - 0.5);
        // the gun rides with the camera: it neither smears nor is smeared into the world
        if (textureLod(tDepth, uv, 0.0).r >= SPLIT) { col += textureLod(tScene, uv, 0.0).rgb; n += 1.0; }
      }
      col /= n;
    }
  }
#endif

#ifdef USE_AO
  if (!sky) {
    float ao = aoAt(z, gun);
    float lit = smoothstep(0.35, 1.6, luma(col) * vExposure);
    col *= mix(1.0, ao, uAoAmount.x * (1.0 - uAoAmount.y * lit));
  }
#endif

  vec3 dir = uCamRot * normalize(viewPos(vUv, 1.0, false));
  if (!gun && uFog.x > 0.0) {
    float f = fogAmount(sky ? 1.0e5 : z * length(viewPos(vUv, 1.0, false)), dir);
    float toSun = pow(max(dot(dir, uSunDir), 0.0), 8.0) * uFog.w;
    col = mix(col, mix(uFogColor, uFogSunColor, toSun), f);
  }

#ifdef USE_SHAFTS
  // shafts are lit air between the eye and what it sees: little in front of near things, none before the gun
  if (!gun) col += texture(tShafts, vUv).r * uShaftColor * (sky ? 1.0 : 1.0 - exp(-z / ${SHAFT_NEAR.toFixed(1)}));
#endif

  // exposure, with the bright and dark areas pulled toward the middle (local exposure)
  col *= vExposure;
  float logL = log2(max(luma(col), 1.0e-5));
  float base = surroundings(logL, log2(vExposure));
  // what still differs from its surroundings is its own surroundings
  base = mix(base, logL, smoothstep(0.5, 1.5, abs(logL - base)));
  float mid = log2(0.18);
  float squeezed = mid + (base - mid) * (base > mid ? uLocal.y : uLocal.z);
  col *= exp2(mix(0.0, squeezed + (logL - base) * uLocal.w - logL, uLocal.x));

#ifdef USE_BLOOM
  col = mix(col, texture(tBloom, vUv).rgb * vExposure, uBloomMix);
#endif

  // grade: saturation, contrast about mid grey, gains by brightness band
  float l = dot(col, AP1_LUMA);
  col = max(vec3(0.0), mix(vec3(l), col, uSatCon.x));
  col = pow(col / 0.18, vec3(uSatCon.y)) * 0.18;
  col *= uGain * mix(mix(vec3(1.0), uHighlightGain, smoothstep(0.5, 1.0, l)), uShadowGain, 1.0 - smoothstep(0.0, 0.09, l));

#if DEBUG_VIEW == 1
  outColor = vec4(vec3(sky ? 1.0 : aoAt(z, gun)), 1.0); return;
#elif DEBUG_VIEW == 2
  outColor = vec4(vec3(fract(z)), 1.0); return;
#elif DEBUG_VIEW == 3
  outColor = vec4(toDisplay(filmic(texture(tBloom, vUv).rgb * vExposure)), 1.0); return;
#elif DEBUG_VIEW == 4
  outColor = vec4(vec3(texture(tShafts, vUv).r), 1.0); return;
#elif DEBUG_VIEW == 5
  outColor = vec4(vec3(exp2(texture(tBase, vUv).a) * vExposure), 1.0); return;
#endif

  vec3 o = toDisplay(filmic(col));
  outColor = vec4(o, luma(o));
}`;

// FXAA 3.11, quality path: find the edge through this pixel, walk along it both ways, shift the
// lookup by how far along the edge we are.
const FXAA_FRAG = HEAD + /* glsl */`
uniform sampler2D tColor;
uniform vec2 uTexel;
uniform vec3 uFxaa;       // subpixel amount, edge threshold, lowest threshold
float lum(float x, float y) { return textureLod(tColor, vUv + vec2(x, y) * uTexel, 0.0).a; }
void main() {
  vec4 rgbyM = textureLod(tColor, vUv, 0.0);
  float lumaM = rgbyM.a;
  float lumaS = lum(0.0, 1.0), lumaE = lum(1.0, 0.0), lumaN = lum(0.0, -1.0), lumaW = lum(-1.0, 0.0);
  float rangeMax = max(max(lumaN, lumaW), max(lumaE, max(lumaS, lumaM)));
  float rangeMin = min(min(lumaN, lumaW), min(lumaE, min(lumaS, lumaM)));
  float range = rangeMax - rangeMin;
  if (range < max(uFxaa.z, rangeMax * uFxaa.y)) { outColor = rgbyM; return; }
  float lumaNW = lum(-1.0, -1.0), lumaSE = lum(1.0, 1.0), lumaNE = lum(1.0, -1.0), lumaSW = lum(-1.0, 1.0);
  float lumaNS = lumaN + lumaS;
  float lumaWE = lumaW + lumaE;
  float subpixNSWE = lumaNS + lumaWE;
  float edgeHorz1 = -2.0 * lumaM + lumaNS;
  float edgeVert1 = -2.0 * lumaM + lumaWE;
  float lumaNESE = lumaNE + lumaSE;
  float lumaNWNE = lumaNW + lumaNE;
  float edgeHorz2 = -2.0 * lumaE + lumaNESE;
  float edgeVert2 = -2.0 * lumaN + lumaNWNE;
  float lumaNWSW = lumaNW + lumaSW;
  float lumaSWSE = lumaSW + lumaSE;
  float edgeHorz = abs(-2.0 * lumaW + lumaNWSW) + abs(edgeHorz1) * 2.0 + abs(edgeHorz2);
  float edgeVert = abs(-2.0 * lumaS + lumaSWSE) + abs(edgeVert1) * 2.0 + abs(edgeVert2);
  float subpixB = (subpixNSWE * 2.0 + lumaNWSW + lumaNESE) * (1.0 / 12.0) - lumaM;
  bool horzSpan = edgeHorz >= edgeVert;
  float lengthSign = horzSpan ? uTexel.y : uTexel.x;
  if (!horzSpan) { lumaN = lumaW; lumaS = lumaE; }
  float gradientN = lumaN - lumaM;
  float gradientS = lumaS - lumaM;
  float lumaNN = lumaN + lumaM;
  float lumaSS = lumaS + lumaM;
  bool pairN = abs(gradientN) >= abs(gradientS);
  float gradient = max(abs(gradientN), abs(gradientS));
  if (pairN) lengthSign = -lengthSign;
  float subpixC = clamp(abs(subpixB) / range, 0.0, 1.0);
  vec2 posB = vUv;
  vec2 offNP = horzSpan ? vec2(uTexel.x, 0.0) : vec2(0.0, uTexel.y);
  if (horzSpan) posB.y += lengthSign * 0.5; else posB.x += lengthSign * 0.5;
  vec2 posN = posB - offNP;
  vec2 posP = posB + offNP;
  float subpixD = -2.0 * subpixC + 3.0;
  float lumaEndN = textureLod(tColor, posN, 0.0).a;
  float subpixE = subpixC * subpixC;
  float lumaEndP = textureLod(tColor, posP, 0.0).a;
  if (!pairN) lumaNN = lumaSS;
  float gradientScaled = gradient * 0.25;
  float lumaMM = lumaM - lumaNN * 0.5;
  float subpixF = subpixD * subpixE;
  bool lumaMLTZero = lumaMM < 0.0;
  lumaEndN -= lumaNN * 0.5;
  lumaEndP -= lumaNN * 0.5;
  bool doneN = abs(lumaEndN) >= gradientScaled;
  bool doneP = abs(lumaEndP) >= gradientScaled;
  const float STEPS[8] = float[8](1.5, 2.0, 2.0, 2.0, 2.0, 4.0, 8.0, 8.0);
  if (!doneN) posN -= offNP * STEPS[0];
  if (!doneP) posP += offNP * STEPS[0];
  for (int i = 1; i < 8; i++) {
    if (doneN && doneP) break;
    if (!doneN) lumaEndN = textureLod(tColor, posN, 0.0).a - lumaNN * 0.5;
    if (!doneP) lumaEndP = textureLod(tColor, posP, 0.0).a - lumaNN * 0.5;
    doneN = abs(lumaEndN) >= gradientScaled;
    doneP = abs(lumaEndP) >= gradientScaled;
    if (!doneN) posN -= offNP * STEPS[i];
    if (!doneP) posP += offNP * STEPS[i];
  }
  float dstN = horzSpan ? vUv.x - posN.x : vUv.y - posN.y;
  float dstP = horzSpan ? posP.x - vUv.x : posP.y - vUv.y;
  bool goodSpanN = (lumaEndN < 0.0) != lumaMLTZero;
  bool goodSpanP = (lumaEndP < 0.0) != lumaMLTZero;
  float spanLength = dstP + dstN;
  bool directionN = dstN < dstP;
  float dst = min(dstN, dstP);
  bool goodSpan = directionN ? goodSpanN : goodSpanP;
  float pixelOffset = dst * (-1.0 / spanLength) + 0.5;
  float pixelOffsetSubpix = max(goodSpan ? pixelOffset : 0.0, subpixF * subpixF * uFxaa.x);
  vec2 posM = vUv;
  if (horzSpan) posM.y += pixelOffsetSubpix * lengthSign; else posM.x += pixelOffsetSubpix * lengthSign;
  outColor = vec4(textureLod(tColor, posM, 0.0).rgb, lumaM);
}`;

// The lens, last (spec 2.3, line for line where it has lines): barrel bend with pinned corners,
// colour fringe, radial smear at the sides, the face mosaic, dark corners. Round it: sharpening,
// grain, noise, compression, the surveillance camera's lines, and the damage, flash and fade.
const LENS_FRAG = HEAD + HASH + DEPTH + /* glsl */`
in float vExposure;
uniform sampler2D tPicture;    // the finished picture, display encoded, with mip levels
uniform vec2 uSrcSize;         // its size, pixels
uniform vec2 uOutSize;         // the output's size, pixels
uniform float uAspect;
uniform float uK;              // Distortion
uniform float uCA;             // Aberration
uniform float uEB;             // EdgeBlur
uniform float uES;             // EdgeStart
uniform float uVG;             // Vignette
uniform vec4 uFace[${FACE_MAX}];           // xy: face middle on the plain picture, z: half its height, w: one square
uniform float uFaceZ[${FACE_MAX}];         // the face's distance in front of the camera (0: cover whatever is there)
uniform int uFaceCount;
uniform float uSharpen;
uniform float uFrame;          // counts the camera's own frames, for noise
uniform vec4 uFx;              // hurt, flash, fade, hurt pulse
uniform vec3 uHurtColor;
uniform vec3 uHurtDir;         // the side the shots come from (x right, y up) and how much more red it gets
uniform vec4 uGrain;           // film grain, sensor noise, compression, compression block (picture pixels)
uniform vec4 uSoft;            // blur (mip level), cctv softness (mip level), rolling shutter shear, stretch
uniform vec4 uCctv;            // scan lines, band alpha, picture slip, line jitter
uniform vec3 uCctvTime;        // band position (0..1 of the 7.5 s), row period in pixels, layout unit in pixels
uniform vec4 uGlitch;          // strength 0..1, seed, torn band height (output pixels), colour split (uv)

const int N = 6;               // taps of the edge smear

vec3 pic(vec2 uv) { return textureLod(tPicture, clamp(uv, 0.0, 1.0), uSoft.x + uSoft.y).rgb; }

void main() {
  vec2 uv0 = vUv;
#ifdef CCTV
  // the picture loses vertical hold for a moment, and single rows are pulled sideways
  uv0.y = fract(uv0.y + uCctv.z);
  uv0.x += (hash3(uvec3(uint(gl_FragCoord.y) / 2u, uint(uFrame), 7u)) - 0.5) * uCctv.w
         * step(0.93, hash3(uvec3(uint(gl_FragCoord.y) / 6u, uint(uFrame), 11u)));
#endif
  // glitches (always compiled: a burst is a uniform, so it never recompiles the pass mid-play)
  bool gOn = uGlitch.x > 0.01;
  uint gSeed = uint(uGlitch.y);
  float gBand = floor(gl_FragCoord.y / max(uGlitch.z, 1.0));
  float gTorn = 0.0;
  float gMove = 0.0;
  if (gOn) {
    // a dropped packet: bands of rows torn sideways, and a few blocks read from the wrong place
    gTorn = step(1.0 - 0.5 * uGlitch.x, hash3(uvec3(uint(gBand), gSeed, 23u)));
    uv0.x += (hash3(uvec3(uint(gBand), gSeed, 41u)) - 0.5) * 0.16 * uGlitch.x * gTorn;
    uvec2 gBlk = uvec2(gl_FragCoord.xy / (uGlitch.z * 2.5));
    gMove = step(1.0 - 0.07 * uGlitch.x, hash3(uvec3(gBlk, gSeed + 7u)));
    uv0 += (vec2(hash3(uvec3(gBlk, gSeed + 13u)), hash3(uvec3(gBlk, gSeed + 19u))) - 0.5) * 0.12 * gMove;
  }
  vec2 c = uv0 - 0.5;
#ifdef ROLLING
  // rows are read one after another: a quick turn leans the picture, a quick nod stretches it
  c.x += uSoft.z * c.y;
  c.y *= 1.0 + uSoft.w * c.y;
#endif
  float a2 = uAspect * uAspect;
  float rc2 = 0.25 * a2 + 0.25;
  float rn = sqrt((c.x * c.x * a2 + c.y * c.y) / rc2);
  float edge = smoothstep(uES, 1.0, rn);
  float fringe = uCA * (0.1 + 2.9 * edge);
  float kr = uK * (1.0 + fringe);
  float kb = uK * (1.0 - fringe);

  // faces: where this pixel reads the plain picture, and the square it falls in
  vec2 g0 = 0.5 + c * (1.0 + uK * (c.x * c.x * a2 + c.y * c.y)) / (1.0 + uK * rc2);
  vec2 cellAt = g0;
  vec2 cellSize = vec2(0.0);
  float faceZ = 0.0;
  bool mosaic = false;
  for (int f = 0; f < uFaceCount; f++) {
    vec4 F = uFace[f];
    vec2 d = g0 - F.xy;
    if (F.z > 0.0 && abs(d.x * uAspect) < F.z && abs(d.y) < F.z) {
      // a wall or a gun in front of the face keeps its own pixels
      float fz = uFaceZ[f];
      if (fz > 0.0) {
        bool onGun;
        float z = linearZ(textureLod(tDepth, g0, 0.0).r, onGun);
        if (onGun || z < fz - ${FACE_FRONT.toFixed(2)}) continue;
      }
      vec2 cell = vec2(F.w / uAspect, F.w);
      // squares counted from the box's corner, so a whole number of them fills it
      vec2 c0 = F.xy - vec2(F.z / uAspect, F.z);
      cellAt = c0 + (floor((g0 - c0) / cell) + 0.5) * cell;
      cellSize = cell;
      faceZ = fz;
      mosaic = true;
      break;
    }
  }

  vec3 col;
  float smear = uEB * 0.13 * edge * edge;
  if (mosaic) {
    // each square is the mean of its own pixels (four soft taps), leaving out what stands in front of the face
    vec2 qd = cellSize * 0.25;
    float lod = max(0.0, log2(cellSize.y * uSrcSize.y * 0.5));
    vec3 acc = vec3(0.0);
    float n = 0.0;
    for (int k = 0; k < 4; k++) {
      vec2 uvk = clamp(cellAt + vec2((k & 1) == 0 ? -qd.x : qd.x, k < 2 ? -qd.y : qd.y), 0.0, 1.0);
      bool onGun;
      float zk = faceZ > 0.0 ? linearZ(textureLod(tDepth, uvk, 0.0).r, onGun) : 1.0e6;
      if (faceZ <= 0.0 || (!onGun && zk >= faceZ - ${FACE_FRONT.toFixed(2)})) {
        acc += textureLod(tPicture, uvk, lod).rgb;
        n += 1.0;
      }
    }
    col = n > 0.0 ? acc / n : pic(g0);
  } else if (smear > 1.0e-5) {
    vec3 acc = vec3(0.0);
    for (int i = 0; i < N; i++) {
      float t = float(i) / float(N - 1) - 0.5;
      vec2 cc = c * (1.0 + t * smear);
      float r2 = cc.x * cc.x * a2 + cc.y * cc.y;
      acc.r += pic(0.5 + cc * (1.0 + kr * r2) / (1.0 + kr * rc2)).r;
      acc.g += pic(0.5 + cc * (1.0 + uK * r2) / (1.0 + uK * rc2)).g;
      acc.b += pic(0.5 + cc * (1.0 + kb * r2) / (1.0 + kb * rc2)).b;
    }
    col = acc / float(N);
  } else {
    // at rest the six taps are the same tap
    float r2 = c.x * c.x * a2 + c.y * c.y;
    col = pic(g0);
    if (fringe > 1.0e-5) {
      col.r = pic(0.5 + c * (1.0 + kr * r2) / (1.0 + kr * rc2)).r;
      col.b = pic(0.5 + c * (1.0 + kb * r2) / (1.0 + kb * rc2)).b;
    }
  }

  vec2 px = 1.0 / uSrcSize;
#ifdef BLUR
  if (!mosaic) {
    vec2 o = px * exp2(uSoft.x);
    col = col * 0.4 + (pic(g0 + o) + pic(g0 - o) + pic(g0 + vec2(o.x, -o.y)) + pic(g0 + vec2(-o.x, o.y))) * 0.15;
  }
#endif

  if (uSharpen > 0.0 && !mosaic) {
    // digital sharpening: the difference from the four neighbours, added back on luma only
    float around = (luma(pic(g0 + vec2(px.x, 0.0))) + luma(pic(g0 - vec2(px.x, 0.0)))
                  + luma(pic(g0 + vec2(0.0, px.y))) + luma(pic(g0 - vec2(0.0, px.y)))) * 0.25;
    col += clamp(luma(pic(g0)) - around, -0.12, 0.12) * uSharpen * (1.0 - smoothstep(0.0, 0.01, smear));
  }

  if (gOn) {
    // the colours come apart sideways, torn bands lose their colour depth and shift hue, and a few
    // rows drop out to a flat line
    float sp = uGlitch.w * (0.35 + 0.65 * gTorn);
    col.r = pic(g0 + vec2(sp, 0.0)).r;
    col.b = pic(g0 - vec2(sp, 0.0)).b;
    float q = gTorn * uGlitch.x;
    col = mix(col, floor(col * 5.0) / 5.0 * vec3(0.75, 1.15, 1.05), q * 0.6);
    col = mix(col, textureLod(tPicture, vec2(g0.x, (gBand + 0.5) * uGlitch.z / uOutSize.y), 0.0).rgb * 1.15, gMove * 0.85);
    float drop = step(0.985 - 0.03 * uGlitch.x, hash3(uvec3(uint(gl_FragCoord.y) / 2u, gSeed, 53u)));
    col = mix(col, vec3(luma(col) * 1.6 + 0.05), drop * uGlitch.x);
  }
  float y = luma(col);
#ifdef COMPRESS
  if (!mosaic) {
    // what a starved video encoder keeps: low frequencies per block, flat steps in smooth dark areas
    vec2 blk = floor(g0 * uSrcSize / uGrain.w);
    float tq = floor(uFrame / 4.0);
    float rnd = hash3(uvec3(uvec2(blk), uint(tq)));
    float fixedRnd = hash3(uvec3(uvec2(blk), 977u));
    float lod = log2(max(uGrain.w, 1.0)) - 1.0;
    vec3 soft = textureLod(tPicture, g0, lod).rgb;
    vec3 dc = textureLod(tPicture, (blk + 0.5) * uGrain.w / uSrcSize, lod + 1.0).rgb;
    float detail = abs(y - luma(soft));
    float amount = clamp(uGrain.z * (0.3 + 0.7 * rnd) * (1.0 - smoothstep(0.05, 0.22, detail)), 0.0, 1.0);
    col = mix(col, soft, amount);
    col += (dc - soft) * uGrain.z * 0.55 * (0.4 + fixedRnd);
    col = mix(col, vec3(luma(col)) + (soft - luma(soft)), uGrain.z * 0.5);
    y = luma(col);
    float steps = mix(255.0, 42.0, uGrain.z * (1.0 - smoothstep(0.0, 0.3, y)));
    col = floor(col * steps + 0.5 + (rnd - 0.5) * 0.7) / steps;
  }
#endif

#ifdef GRAIN
  {
    // noise lives on the picture's own pixels, so it bends with the lens like the rest
    uvec2 gp = uvec2(g0 * uSrcSize);
    uint fr = uint(uFrame);
    float n0 = hash3(uvec3(gp, fr)) - 0.5;
    float n1 = hash3(uvec3(gp / 2u, fr + 1000u)) - 0.5;
    float dark = 1.0 - smoothstep(0.0, 0.7, y);
    col += (n0 * 0.7 + n1 * 0.5) * uGrain.x * 0.2 * (0.45 + 0.55 * dark);
    vec3 nc = vec3(hash3(uvec3(gp, fr + 31u)), hash3(uvec3(gp, fr + 67u)), hash3(uvec3(gp, fr + 101u))) - 0.5;
    float gainUp = 1.0 + clamp(log2(max(vExposure, 1.0)), 0.0, 4.0) * 0.6;
    col += nc * uGrain.y * 0.09 * dark * dark * gainUp;
  }
#endif

  // dark corners (spec: starts 52 percent of the way out; acts on the display picture)
  float v = clamp((rn - 0.52) / 0.48, 0.0, 1.0);
  col *= 1.0 - uVG * v * v * (0.55 + 0.45 * v);

#ifdef CCTV
  {
    // scan lines: a 4 row repeat, the first row dark, the second less (spec 4); then the faint band
    // that rises through the picture every 7.5 s
    int row = int(mod(floor(gl_FragCoord.y / uCctvTime.y * 4.0), 4.0));
    float line = row == 0 ? 0.289 : (row == 1 ? 0.125 : 0.0);
    col *= 1.0 - line * uCctv.x;
    float fromTop = uOutSize.y - gl_FragCoord.y;
    float top = uOutSize.y * (1.15 - uCctvTime.x * 1.5);
    col += step(top, fromTop) * step(fromTop, top + 86.0 * uCctvTime.z) * uCctv.y;
    // the blanking bar that shows while the picture slips
    float slip = abs(uCctv.z);
    col *= 1.0 - step(0.0005, slip) * smoothstep(0.03, 0.0, abs(fract(vUv.y + uCctv.z) - 0.5) - 0.47);
  }
#endif

  // hit: red and black closing in from the edges, deepest on the side the shots come from; flash: white-out;
  // fade: to black
  float hurt = uFx.x * smoothstep(0.25, 1.05, rn + uFx.w * 0.12);
  if (uHurtDir.z > 0.001) {
    vec2 dirC = c * vec2(uAspect, 1.0);
    float lc = length(dirC);
    float side = lc > 1.0e-4 ? max(dot(dirC / lc, uHurtDir.xy), 0.0) : 0.0;
    hurt += uHurtDir.z * smoothstep(0.32, 1.12, rn) * side * side * (0.85 + 0.15 * uFx.w);
  }
  col = mix(col, uHurtColor * (0.35 + 0.65 * y), clamp(hurt, 0.0, 1.0));
  col = mix(col, vec3(1.0), uFx.y);
  col *= 1.0 - uFx.z;

  // half a step of noise so smooth skies do not band in 8 bits
  col += (hash3(uvec3(uvec2(gl_FragCoord.xy), uint(uFrame) + 5u)) - 0.5) / 255.0;
  outColor = vec4(col, 1.0);
}`;

// ---------------------------------------------------------------------------------------------------

// The queued faces of this camera as squares on the plain picture, nearest first.
const _fp = new THREE.Vector3();
const _fc = new THREE.Vector3();
const faceSort = [];
function queuedFaces(camera, outBox, outZ) {
  faceSort.length = 0;
  _fc.setFromMatrixPosition(camera.matrixWorld);
  const e = camera.matrixWorldInverse.elements;
  for (let i = 0; i < faceQueued; i++) {
    const q = faceQueue[i];
    if (q.cam !== camera) continue;
    const vz = -(e[2] * q.x + e[6] * q.y + e[10] * q.z + e[14]);
    if (vz < 0.12 || vz > FACE_FAR) continue;
    // the back of a head shows no face
    const tx = _fc.x - q.x;
    const ty = _fc.y - q.y;
    const tz = _fc.z - q.z;
    const tl = Math.hypot(tx, ty, tz) || 1;
    if ((tx * q.fx + ty * q.fy + tz * q.fz) / tl < -0.22) continue;
    q.d = vz;
    faceSort.push(q);
  }
  faceSort.sort((a, b) => a.d - b.d);
  const n = Math.min(FACE_MAX, faceSort.length);
  const p11 = camera.projectionMatrix.elements[5];
  const rows = Math.max(1, post_height);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const q = faceSort[i];
    _fp.set(q.x, q.y, q.z).project(camera);
    if (Math.abs(_fp.x) > 1.3 || Math.abs(_fp.y) > 1.3) continue;
    // half the square in picture heights, never under a few pixels so a far face still reads as covered
    const half = Math.max(FACE_HALF * p11 / (2 * q.d), 2.5 / rows);
    outBox[k * 4] = _fp.x * 0.5 + 0.5;
    outBox[k * 4 + 1] = _fp.y * 0.5 + 0.5;
    outBox[k * 4 + 2] = half;
    outBox[k * 4 + 3] = Math.max(half * 2 / FACE_CELLS, 1.25 / rows);
    outZ[k] = q.d;
    k++;
  }
  return k;
}
let post_height = 720;

function half(n) {
  return Math.max(1, Math.ceil(n / 2));
}

function makeTarget(w, h, type, linear, mips) {
  const t = new THREE.WebGLRenderTarget(w, h, {
    type,
    format: THREE.RGBAFormat,
    depthBuffer: false,
    stencilBuffer: false,
    magFilter: linear ? THREE.LinearFilter : THREE.NearestFilter,
    minFilter: mips ? THREE.LinearMipmapLinearFilter : (linear ? THREE.LinearFilter : THREE.NearestFilter),
    generateMipmaps: !!mips,
  });
  t.texture.wrapS = THREE.ClampToEdgeWrapping;
  t.texture.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

export function createPost(renderer, opts) {
  const o = opts || {};
  const params = JSON.parse(JSON.stringify(PARAMS));
  const looks = JSON.parse(JSON.stringify(LOOKS));
  let lookName = 'plain';

  const quality = Object.assign({
    msaa: 0, fxaa: true, ao: true, aoSamples: 8, bloom: true, bloomLevels: 5, bloomLite: false,
    shafts: true, shaftSamples: 8, motionBlur: 0, rollingShutter: false,
  }, o.quality || {});

  const env = {
    sunDir: new THREE.Vector3(0.35, 0.82, 0.45).normalize(),
    sunColor: new THREE.Color(3, 2.8, 2.5),
    shaftAmount: 0,
    fogColor: new THREE.Color(0.5, 0.55, 0.6),
    fogSunColor: new THREE.Color(0.9, 0.8, 0.7),
    fogDensity: 0,
    fogBaseY: 0,
    interior: false,
    exposure: 1,
    grade: 'neutral',
  };

  // ---- targets -------------------------------------------------------------------------------------
  const floatOk = renderer.extensions.has('EXT_color_buffer_float');
  let outW = Math.max(1, o.width || 1);
  let outH = Math.max(1, o.height || 1);
  let scale = 1;
  let sceneW = outW;
  let sceneH = outH;

  const depthTexture = new THREE.DepthTexture(sceneW, sceneH);
  depthTexture.type = THREE.UnsignedIntType;
  depthTexture.format = THREE.DepthFormat;
  depthTexture.minFilter = THREE.NearestFilter;
  depthTexture.magFilter = THREE.NearestFilter;
  const sceneTarget = new THREE.WebGLRenderTarget(sceneW, sceneH, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    samples: quality.msaa,
    depthBuffer: true,
    stencilBuffer: false,
    depthTexture,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    generateMipmaps: false,
  });

  const aoA = makeTarget(1, 1, THREE.UnsignedByteType, false, false);
  const aoB = makeTarget(1, 1, THREE.UnsignedByteType, false, false);
  const shaftA = makeTarget(1, 1, THREE.UnsignedByteType, true, false);
  const shaftB = makeTarget(1, 1, THREE.UnsignedByteType, true, false);
  const ldrA = makeTarget(1, 1, THREE.UnsignedByteType, true, false);
  const ldrB = makeTarget(1, 1, THREE.UnsignedByteType, true, true);
  const bloomLevels = [];
  // the meter keeps its state in one texel; two targets swap roles each frame
  const meter = [
    makeTarget(1, 1, floatOk ? THREE.FloatType : THREE.HalfFloatType, false, false),
    makeTarget(1, 1, floatOk ? THREE.FloatType : THREE.HalfFloatType, false, false),
  ];
  let meterAt = 0;
  let meterReset = true;

  function sizeTargets() {
    sceneW = Math.max(1, Math.round(outW * scale));
    sceneH = Math.max(1, Math.round(outH * scale));
    sceneTarget.setSize(sceneW, sceneH);
    const hw = half(sceneW);
    const hh = half(sceneH);
    aoA.setSize(hw, hh);
    aoB.setSize(hw, hh);
    shaftA.setSize(half(hw), half(hh));
    shaftB.setSize(half(hw), half(hh));
    ldrA.setSize(sceneW, sceneH);
    ldrB.setSize(sceneW, sceneH);
    // the chain runs down until a level is small enough to stand for the whole frame in the meter
    let w = hw;
    let h = hh;
    let n = 0;
    for (let level = 0; level < 9; level++) {
      if (!bloomLevels[n]) bloomLevels[n] = makeTarget(w, h, THREE.HalfFloatType, true, false);
      else bloomLevels[n].setSize(w, h);
      n++;
      if (Math.min(w, h) <= 10 || n >= 9) break;
      w = half(w);
      h = half(h);
    }
    for (let i = n; i < bloomLevels.length; i++) bloomLevels[i].dispose();
    bloomLevels.length = n;
  }

  // ---- passes --------------------------------------------------------------------------------------
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mesh = new THREE.Mesh(geometry, null);
  mesh.frustumCulled = false;
  const fsCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const materials = [];

  function makePass(fragmentShader, uniforms, defines, exposure) {
    const u = {};
    for (const k in uniforms) u[k] = { value: uniforms[k] };
    if (exposure) {
      u.tExposure = { value: null };
      u.uExposureMul = { value: 1 };
    }
    const m = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: exposure ? VERT_EXPOSURE : VERT,
      fragmentShader,
      uniforms: u,
      defines: defines || {},
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
      toneMapped: false,
    });
    materials.push(m);
    return m;
  }

  // One render() is a whole round through three.js (scene, lights, sorting, shadows), and the chain is some sixteen
  // triangles: on a phone that round is most of what a pass costs its processor. There the chain is drawn inside ONE
  // render(), from the callback of a mesh that itself draws nothing.
  let inside = false;
  let insideFrame = null;
  let host = null;
  function renderInside(frame) {
    if (!host) {
      const none = new THREE.BufferGeometry();
      none.setAttribute('position', geometry.attributes.position);
      none.setDrawRange(0, 0);
      host = new THREE.Mesh(none, makePass('precision mediump float; out vec4 o; void main() { o = vec4(0.0); }', {}));
      host.frustumCulled = false;
      host.onBeforeRender = () => { inside = true; try { renderChain(insideFrame); } finally { inside = false; } };
    }
    const autoClear = renderer.autoClear;
    const target = renderer.getRenderTarget();
    renderer.autoClear = false;
    renderer.setRenderTarget(null);
    insideFrame = frame;
    renderer.render(host, fsCamera);
    insideFrame = null;
    renderer.setRenderTarget(target);
    renderer.autoClear = autoClear;
  }

  function draw(material, target) {
    mesh.material = material;
    renderer.setRenderTarget(target);
    // A phone's GPU works in tiles: before each pass it would fetch the target's old picture from memory, only to have
    // all of it drawn over. Told that the old one is not wanted, it does not. (The bloom's way up blends: it wants it.)
    if (HANDHELD && material !== bloomUpPass) {
      const gl = renderer.getContext();
      gl.invalidateFramebuffer(gl.FRAMEBUFFER, target ? OLD_TARGET : OLD_CANVAS);
    }
    if (inside) {
      renderer.renderBufferDirect(fsCamera, null, geometry, material, mesh, null);
      if (target && target.texture.generateMipmaps) {
        // three.js does this at the end of a render() of its own
        const gl = renderer.getContext();
        renderer.state.bindTexture(gl.TEXTURE_2D, renderer.properties.get(target.texture).__webglTexture);
        gl.generateMipmap(gl.TEXTURE_2D);
        renderer.state.unbindTexture();
      }
      return;
    }
    renderer.render(mesh, fsCamera);
  }

  // a define changed: the program is rebuilt the next time the pass is drawn
  function setDefine(material, name, value) {
    const has = Object.prototype.hasOwnProperty.call(material.defines, name);
    if (value === null || value === false) {
      if (has) {
        delete material.defines[name];
        material.needsUpdate = true;
      }
    } else if (!has || material.defines[name] !== value) {
      material.defines[name] = value;
      if (!has) {
        // three.js keys a program by its defines in the order they were added. One order always, so a define
        // that went and came back finds the program it had before instead of compiling the same shader anew.
        const sorted = {};
        for (const key of Object.keys(material.defines).sort()) sorted[key] = material.defines[key];
        material.defines = sorted;
      }
      material.needsUpdate = true;
    }
  }

  const v2 = () => new THREE.Vector2();
  const v3 = () => new THREE.Vector3();
  const v4 = () => new THREE.Vector4();
  const projW = v4();
  const projV = v4();
  const depthUniforms = () => ({ tDepth: depthTexture, uProjW: projW, uProjV: projV });

  const aoPass = makePass(AO_FRAG, Object.assign(depthUniforms(), {
    uFullSize: v2(), uAoSize: v2(), uAo: v4(), uPixScale: v2(),
  }), { AO_SAMPLES: 8 });
  const aoBlurPass = makePass(AO_BLUR_FRAG, { tAo: null, uAxis: v2(), uSharp: 28 });
  const shaftMaskPass = makePass(SHAFT_MASK_FRAG, Object.assign(depthUniforms(), {
    tScene: sceneTarget.texture, uTexel: v2(), uSun: v3(), uRef: 1,
  }));
  const shaftBlurPass = makePass(SHAFT_BLUR_FRAG, { tMask: null, uSunUv: v2(), uSpan: v2() }, { SHAFT_SAMPLES: 8 });
  const bloomPrePass = makePass(BLOOM_PRE_FRAG, { tScene: sceneTarget.texture, uTexel: v2(), uBloom: v3(), uMeterReset: 1 }, {}, true);
  const bloomDownPass = makePass(BLOOM_DOWN_FRAG, { tSrc: null, uTexel: v2() });
  const bloomUpPass = makePass(BLOOM_UP_FRAG, { tSrc: null, uTexel: v2(), uMix: 0.6 });
  // blend the wider level over the narrower one; leave the target's alpha (the meter's data) as it is
  bloomUpPass.blending = THREE.CustomBlending;
  bloomUpPass.blendEquation = THREE.AddEquation;
  bloomUpPass.blendSrc = THREE.SrcAlphaFactor;
  bloomUpPass.blendDst = THREE.OneMinusSrcAlphaFactor;
  bloomUpPass.blendSrcAlpha = THREE.ZeroFactor;
  bloomUpPass.blendDstAlpha = THREE.OneFactor;
  bloomUpPass.transparent = true;
  const meterPass = makePass(METER_FRAG, { tLum: null, tPrev: null, uRate: v4(), uMeter: v4(), uState: v3() });
  const combinePass = makePass(COMBINE_FRAG, Object.assign(depthUniforms(), {
    tScene: sceneTarget.texture, tAo: aoA.texture, tBloom: null, tBase: null, uBaseTexel: v2(), tShafts: shaftA.texture,
    uAoSize: v2(), uAoAmount: v2(), uCamRot: new THREE.Matrix3(), uCamPos: v3(),
    uFogColor: v3(), uFogSunColor: v3(), uFog: v4(), uSunDir: v3(), uShaftColor: v3(), uBloomMix: 0,
    uLocal: v4(), uGain: v3(), uShadowGain: v3(), uHighlightGain: v3(), uSatCon: v2(),
    uToneA: v4(), uToneB: v4(), uReproject: new THREE.Matrix4(), uBlur: v3(),
  }), { DEBUG_VIEW: 0 }, true);
  const fxaaPass = makePass(FXAA_FRAG, { tColor: ldrA.texture, uTexel: v2(), uFxaa: v3() });
  const lensPass = makePass(LENS_FRAG, Object.assign(depthUniforms(), {
    tPicture: ldrB.texture, uSrcSize: v2(), uOutSize: v2(), uAspect: 1, uK: 0, uCA: 0, uEB: 0, uES: 0.42,
    uVG: 0, uFace: new Float32Array(FACE_MAX * 4), uFaceZ: new Float32Array(FACE_MAX), uFaceCount: 0, uSharpen: 0,
    uFrame: 0, uFx: v4(), uHurtColor: v3(), uHurtDir: v3(), uGrain: v4(), uSoft: v4(), uCctv: v4(), uCctvTime: v3(), uGlitch: v4(),
  }), {}, true);

  // ---- per-frame state -----------------------------------------------------------------------------
  const prevViewProj = new THREE.Matrix4();
  const viewProj = new THREE.Matrix4();
  const prevQuat = new THREE.Quaternion();
  const dQuat = new THREE.Quaternion();
  const m4 = new THREE.Matrix4();
  const sunClip = new THREE.Vector4();
  let havePrev = false;
  let glitchNext = 0, glitchStart = 0, glitchLen = 0, glitchPow = 0, glitchSeed = 1, glitchStep = -1, glitchBand = 12;
  let turnYaw = 0;      // smoothed turning speeds in camera space, rad/s, for the rolling shutter
  let turnPitch = 0;
  let clock = 0;
  let lensKNow = 0;
  let aspectNow = 1;
  let debugView = 0;

  function projInfo(cam, out) {
    const e = cam.projectionMatrix.elements;
    out.set(1 / e[0], 1 / e[5], e[10], e[14]);
  }

  function setLook(name) {
    const l = looks[name];
    if (!l) {
      console.warn('post: unknown look "' + name + '"');
      return;
    }
    lookName = name;
    for (const k in l) params[k] = Array.isArray(l[k]) ? l[k].slice() : l[k];
  }

  function setQuality(q) {
    Object.assign(quality, q);
    if (sceneTarget.samples !== quality.msaa) {
      sceneTarget.samples = quality.msaa;
      sceneTarget.dispose();
    }
  }

  function setSize(width, height, resScale) {
    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));
    const s = resScale === undefined ? scale : Math.min(1, Math.max(0.25, resScale));
    if (w === outW && h === outH && s === scale && bloomLevels.length) return;
    outW = w;
    outH = h;
    scale = s;
    sizeTargets();
  }

  function setEnv(e) {
    if (e.sunDir) env.sunDir.copy(e.sunDir).normalize();
    if (e.sunColor) env.sunColor.copy(e.sunColor);
    if (e.fogColor) env.fogColor.copy(e.fogColor);
    if (e.fogSunColor) env.fogSunColor.copy(e.fogSunColor);
    for (const k of ['shaftAmount', 'fogDensity', 'fogBaseY', 'interior', 'exposure', 'grade']) {
      if (e[k] !== undefined) env[k] = e[k];
    }
  }

  function toneUniforms(a, b) {
    const slope = params.toneSlope;
    const toe = params.toneToe;
    const shoulder = params.toneShoulder;
    const black = params.toneBlackClip;
    const white = params.toneWhiteClip;
    const toeScale = 1 + black - toe;
    const shoulderScale = 1 + white - shoulder;
    const inMatch = 0.18;
    const outMatch = 0.18;
    let toeMatch;
    if (toe > 0.8) {
      toeMatch = (1 - toe - outMatch) / slope + Math.log10(inMatch);
    } else {
      const bt = (outMatch + black) / toeScale - 1;
      toeMatch = Math.log10(inMatch) - 0.5 * Math.log((1 + bt) / (1 - bt)) * (toeScale / slope);
    }
    const straightMatch = (1 - toe) / slope - toeMatch;
    const shoulderMatch = shoulder / slope - straightMatch;
    a.set(slope, toeMatch, straightMatch, shoulderMatch);
    b.set(toeScale, shoulderScale, black, white);
  }

  function render(frame) {
    if (HANDHELD) renderInside(frame); else renderChain(frame);
  }
  function renderChain(frame) {
    const f = frame || {};
    const camera = f.camera;
    const vmCamera = f.vmCamera || camera;
    const dt = Math.min(Math.max(f.dt || 0, 0), 0.25);
    clock = f.time !== undefined ? f.time : clock + dt;
    if (f.look && f.look !== lookName) setLook(f.look);
    if (f.cut) meterReset = true;
    if (!bloomLevels.length) sizeTargets();

    const lens = Math.min(1, Math.max(0, params.lens));
    const aim = Math.min(1, Math.max(0, f.aim || 0));
    const sprint = Math.min(1, Math.max(0, f.sprint || 0));
    const scoped = Math.min(1, Math.max(0, f.scoped || 0));
    const hw = aoA.width;
    const hh = aoA.height;
    const prevTarget = renderer.getRenderTarget();
    const prevAutoClear = renderer.autoClear;
    renderer.autoClear = false;

    projInfo(camera, projW);
    projInfo(vmCamera, projV);

    // the camera's motion since the last frame, for motion blur and the rolling shutter
    viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (!havePrev || f.cut) {
      prevViewProj.copy(viewProj);
      prevQuat.setFromRotationMatrix(camera.matrixWorld);
      turnYaw = 0;
      turnPitch = 0;
      havePrev = true;
    }
    m4.multiplyMatrices(prevViewProj, camera.matrixWorld);
    dQuat.setFromRotationMatrix(camera.matrixWorld);
    if (dt > 0) {
      // rotation from last frame to this one, read in this frame's camera space
      const q = prevQuat.invert().multiply(dQuat);
      const k = Math.min(1, dt * 14);
      turnYaw += (2 * q.y / dt - turnYaw) * k;
      turnPitch += (2 * q.x / dt - turnPitch) * k;
    }
    prevQuat.copy(dQuat);

    // exposure the passes multiply by, on top of the meter
    const meterNow = meter[meterAt];
    const meterNext = meter[1 - meterAt];
    const exposureMul = params.exposure * env.exposure * Math.pow(2, params.exposureBias + (f.exposureBias || 0));

    // 1. bloom chain down (also the meter's small mip chain)
    let u = bloomPrePass.uniforms;
    setDefine(bloomPrePass, 'BLOOM_LITE', quality.bloomLite ? 1 : null);
    u.tExposure.value = meterNow.texture;
    u.uExposureMul.value = exposureMul;
    u.uTexel.value.set(1 / sceneW, 1 / sceneH);
    u.uBloom.value.set(params.bloomThreshold, params.bloomKnee, params.bloomClamp);
    u.uMeterReset.value = meterReset ? 1 : 0;
    draw(bloomPrePass, bloomLevels[0]);
    for (let i = 1; i < bloomLevels.length; i++) {
      u = bloomDownPass.uniforms;
      u.tSrc.value = bloomLevels[i - 1].texture;
      u.uTexel.value.set(1 / bloomLevels[i - 1].width, 1 / bloomLevels[i - 1].height);
      draw(bloomDownPass, bloomLevels[i]);
    }

    // 2. the meter
    u = meterPass.uniforms;
    u.tLum.value = bloomLevels[bloomLevels.length - 1].texture;
    u.tPrev.value = meterNow.texture;
    u.uRate.value.set(params.exposureSpeedUp, params.exposureSpeedDown, Math.max(0.05, params.exposureEase),
      1 - 0.85 * Math.min(1, Math.max(0, params.exposureOvershoot)));
    u.uMeter.value.set(params.exposureKey, params.exposureAdapt, params.exposureMinEV, params.exposureMaxEV);
    u.uState.value.set(Math.min(dt, EXPOSURE_DT_MAX), meterReset ? 1 : 0, params.exposureCenter);
    draw(meterPass, meterNext);
    meterAt = 1 - meterAt;
    meterReset = false;
    const exposureTex = meter[meterAt].texture;

    // 3. bloom chain up
    const bloomOn = quality.bloom && params.bloom > 0;
    if (bloomOn) {
      const top = Math.min(bloomLevels.length, Math.max(2, quality.bloomLevels)) - 1;
      for (let i = top; i > 0; i--) {
        u = bloomUpPass.uniforms;
        u.tSrc.value = bloomLevels[i].texture;
        u.uTexel.value.set(1 / bloomLevels[i].width, 1 / bloomLevels[i].height);
        u.uMix.value = params.bloomRadius;
        draw(bloomUpPass, bloomLevels[i - 1]);
      }
    }

    // 4. ambient occlusion
    const aoOn = quality.ao && params.ao > 0 && quality.aoSamples > 0;
    if (aoOn) {
      setDefine(aoPass, 'AO_SAMPLES', quality.aoSamples);
      u = aoPass.uniforms;
      u.uFullSize.value.set(sceneW, sceneH);
      u.uAoSize.value.set(hw, hh);
      u.uAo.value.set(params.aoRadius, params.aoRadiusVm, params.aoIntensity, params.aoBias);
      u.uPixScale.value.set(0.5 * hh * camera.projectionMatrix.elements[5], 0.5 * hh * vmCamera.projectionMatrix.elements[5]);
      draw(aoPass, aoA);
      u = aoBlurPass.uniforms;
      u.uSharp.value = params.aoSharpness;
      u.tAo.value = aoA.texture;
      u.uAxis.value.set(1 / hw, 0);
      draw(aoBlurPass, aoB);
      u.tAo.value = aoB.texture;
      u.uAxis.value.set(0, 1 / hh);
      draw(aoBlurPass, aoA);
    }

    // 5. light shafts, when the sun is in or near the picture
    let shaftsOn = false;
    if (quality.shafts && params.shafts > 0 && env.shaftAmount > 0 && !env.interior) {
      sunClip.set(env.sunDir.x, env.sunDir.y, env.sunDir.z, 0).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
      if (sunClip.w > 0.001) {
        const sx = sunClip.x / sunClip.w;
        const sy = sunClip.y / sunClip.w;
        const off = Math.max(Math.abs(sx), Math.abs(sy));
        const fade = 1 - Math.min(1, Math.max(0, (off - 1) / (SHAFT_FADE_NDC - 1)));
        if (fade > 0) {
          shaftsOn = true;
          setDefine(shaftBlurPass, 'SHAFT_SAMPLES', Math.max(4, quality.shaftSamples));
          u = shaftMaskPass.uniforms;
          u.uTexel.value.set(1 / sceneW, 1 / sceneH);
          u.uSun.value.set(sx * 0.5 + 0.5, sy * 0.5 + 0.5, sceneW / sceneH);
          u.uRef.value = params.shaftThreshold;
          draw(shaftMaskPass, shaftA);
          u = shaftBlurPass.uniforms;
          u.uSunUv.value.set(sx * 0.5 + 0.5, sy * 0.5 + 0.5);
          u.tMask.value = shaftA.texture;
          u.uSpan.value.set(params.shaftLength, SHAFT_DECAY);
          draw(shaftBlurPass, shaftB);
          u.tMask.value = shaftB.texture;
          u.uSpan.value.set(params.shaftLength / Math.max(4, quality.shaftSamples), 0);
          draw(shaftBlurPass, shaftA);
          const k = params.shafts * env.shaftAmount * fade * SHAFT_GAIN;
          combinePass.uniforms.uShaftColor.value.set(env.sunColor.r * k, env.sunColor.g * k, env.sunColor.b * k);
        }
      }
    }

    // 6. HDR to the 8-bit picture
    const blurTaps = quality.motionBlur | 0;
    const blurAmount = blurTaps > 0 && dt > 0 ? params.motionBlur * (1 + (params.aimMotionBlurScale - 1) * aim) : 0;
    setDefine(combinePass, 'USE_AO', aoOn ? 1 : null);
    setDefine(combinePass, 'USE_SHAFTS', shaftsOn ? 1 : null);
    setDefine(combinePass, 'USE_BLOOM', bloomOn ? 1 : null);
    setDefine(combinePass, 'MOTION_BLUR', blurTaps > 0 && params.motionBlur > 0 ? blurTaps : null);
    setDefine(combinePass, 'DEBUG_VIEW', debugView);
    u = combinePass.uniforms;
    u.tExposure.value = exposureTex;
    u.uExposureMul.value = exposureMul;
    u.tBloom.value = bloomLevels[0].texture;
    const baseLevel = bloomLevels[Math.min(LOCAL_BASE_LEVEL, bloomLevels.length - 1)];
    u.tBase.value = baseLevel.texture;
    u.uBaseTexel.value.set(1 / baseLevel.width, 1 / baseLevel.height);
    u.uAoSize.value.set(hw, hh);
    u.uAoAmount.value.set(Math.min(1, params.ao), params.aoDirectFade);
    u.uCamRot.value.setFromMatrix4(camera.matrixWorld);
    u.uCamPos.value.setFromMatrixPosition(camera.matrixWorld);
    u.uFogColor.value.set(env.fogColor.r, env.fogColor.g, env.fogColor.b);
    u.uFogSunColor.value.set(env.fogSunColor.r, env.fogSunColor.g, env.fogSunColor.b);
    u.uFog.value.set(env.fogDensity * params.fog, env.interior ? 0 : params.fogHeightFalloff, env.fogBaseY, params.fogSunTint);
    u.uSunDir.value.copy(env.sunDir);
    u.uBloomMix.value = Math.min(0.9, params.bloom * BLOOM_MIX_PER_UNIT);
    u.uLocal.value.set(params.localExposure, params.highlightContrast, params.shadowContrast, params.detailStrength);
    const grade = GRADES[env.grade] || GRADES.neutral;
    u.uGain.value.set(grade.gain[0] * params.gain[0], grade.gain[1] * params.gain[1], grade.gain[2] * params.gain[2]);
    u.uShadowGain.value.fromArray(grade.shadows);
    u.uHighlightGain.value.fromArray(grade.highlights);
    u.uSatCon.value.set(params.saturation * grade.saturation, params.contrast);
    toneUniforms(u.uToneA.value, u.uToneB.value);
    u.uReproject.value.copy(m4);
    // the smear is the picture's motion over the shutter time, not over the frame: the same at any frame rate
    u.uBlur.value.set(blurAmount > 0 ? blurAmount / (params.motionBlurFps * dt) : 0, params.motionBlurMax, sceneW / sceneH);
    const fxaaOn = quality.fxaa && params.fxaa > 0;
    draw(combinePass, fxaaOn ? ldrA : ldrB);

    // 7. anti-aliasing
    if (fxaaOn) {
      u = fxaaPass.uniforms;
      u.uTexel.value.set(1 / sceneW, 1 / sceneH);
      u.uFxaa.value.set(params.fxaaSubpix, params.fxaaEdge, params.fxaaEdgeMin);
      draw(fxaaPass, ldrB);
    }

    // 8. the lens, to the canvas (spec 2.4: the numbers follow sprinting, aiming and a zooming scope)
    const cctv = params.scanlines > 0 || params.rollBand > 0 || params.pictureRoll > 0 || params.lineJitter > 0;
    const grainOn = (params.grain > 0 || params.sensorNoise > 0) && lens > 0;
    const compressOn = params.compression > 0 && lens > 0;
    const rollingOn = quality.rollingShutter && params.rollingShutter > 0;
    setDefine(lensPass, 'CCTV', cctv ? 1 : null);
    setDefine(lensPass, 'GRAIN', grainOn ? 1 : null);
    setDefine(lensPass, 'COMPRESS', compressOn ? 1 : null);
    setDefine(lensPass, 'ROLLING', rollingOn ? 1 : null);
    setDefine(lensPass, 'BLUR', params.blur > 0 ? 1 : null);
    u = lensPass.uniforms;
    u.tExposure.value = exposureTex;
    u.uExposureMul.value = exposureMul;
    u.uSrcSize.value.set(sceneW, sceneH);
    const target = f.target || null;
    const tw = target ? target.width : outW;
    const th = target ? target.height : outH;
    u.uOutSize.value.set(tw, th);
    aspectNow = tw / th;
    u.uAspect.value = aspectNow;
    lensKNow = params.distortion * lens * (1 + ((scoped > 0 ? 0 : params.aimDistortionScale) - 1) * aim);
    u.uK.value = lensKNow;
    u.uCA.value = params.aberration * lens * (1 - scoped) * (1 + (params.aimAberrationScale - 1) * aim);
    u.uEB.value = (params.edgeBlur + params.runEdgeBlur * sprint * (1 - aim) + params.aimEdgeBlur * aim) * (1 - 0.8 * scoped);
    u.uES.value = params.edgeStart;
    u.uVG.value = params.vignette;
    let count = 0;
    if (params.mosaic > 0 && f.faces) {
      count = Math.min(FACE_MAX, f.faces.length);
      for (let i = 0; i < count; i++) {
        const fc = f.faces[i];
        u.uFace.value[i * 4] = fc[0];
        u.uFace.value[i * 4 + 1] = fc[1];
        u.uFace.value[i * 4 + 2] = fc[2];
        u.uFace.value[i * 4 + 3] = fc[3];
        u.uFaceZ.value[i] = 0;
      }
    } else if (params.mosaic > 0 && f.faces === undefined) {
      post_height = sceneH;
      count = queuedFaces(camera, u.uFace.value, u.uFaceZ.value);
    }
    faceQueued = 0;
    u.uFaceCount.value = count;
    u.uSharpen.value = params.sharpen;
    // noise and compression tick at the camera's 30 pictures a second, not at the display's rate
    u.uFrame.value = Math.floor(clock * 30) % 65536;
    u.uFx.value.set(Math.min(1, Math.max(0, f.hurt || 0)), Math.min(1, Math.max(0, f.flash || 0)),
      Math.min(1, Math.max(0, f.fade || 0)), Math.sin(clock * 9));
    u.uHurtColor.value.fromArray(params.hurtColor);
    const hd = f.hurtDir;
    if (hd && hd[2] > 0) u.uHurtDir.value.set(hd[0], hd[1], Math.min(1, hd[2]));
    else u.uHurtDir.value.set(0, 1, 0);
    const block = Math.max(2, 8 * sceneH / Math.max(120, params.compressionLines));
    u.uGrain.value.set(params.grain * lens, params.sensorNoise * lens, Math.min(1, params.compression * lens), block);
    const rs = rollingOn ? params.rollingShutter * 0.012 : 0;
    u.uSoft.value.set(params.blur, params.soften, -turnYaw * rs, turnPitch * rs);
    // the picture slips now and then: a short wobble, most of the time nothing
    let slip = 0;
    if (params.pictureRoll > 0) {
      const every = Math.max(2, params.pictureRollEvery);
      const n = Math.floor(clock / every);
      const start = (0.2 + 0.6 * ((Math.sin(n * 127.1) * 43758.5453) % 1 + 1) % 1) * every;
      const x = (clock - n * every - start) / 0.28;
      if (x > 0 && x < 1) slip = params.pictureRoll * Math.sin(x * Math.PI * 3) * (1 - x);
    }
    u.uCctv.value.set(params.scanlines, params.rollBand, slip, params.lineJitter);
    // glitches: a burst of 0.05..0.35 s at random gaps, sometimes a quick second one; frame.glitch forces one
    let gAmt = 0;
    if (params.glitch > 0) {
      if (glitchNext <= 0 || clock < glitchStart) glitchNext = clock + 1.5;
      if (clock >= glitchNext) {
        glitchStart = clock;
        glitchLen = 0.05 + Math.random() * 0.3;
        glitchPow = params.glitch * (0.35 + Math.random() * 0.65);
        const every = Math.max(1, params.glitchEvery);
        glitchNext = clock + (Math.random() < 0.3 ? glitchLen + 0.08 + Math.random() * 0.25 : every * (0.4 + Math.random() * 1.2));
      }
      const x = clock - glitchStart;
      if (x >= 0 && x < glitchLen) gAmt = glitchPow * (x < glitchLen * 0.7 ? 1 : (glitchLen - x) / (glitchLen * 0.3));
    }
    gAmt = Math.min(1, Math.max(gAmt, f.glitch || 0));
    const gStep = Math.floor(clock * 24);
    if (gAmt > 0.01 && gStep !== glitchStep) {
      glitchStep = gStep;
      glitchSeed = (glitchSeed + 1 + Math.floor(Math.random() * 97)) % 65536;
      glitchBand = 6 + Math.random() * 26;
    }
    u.uGlitch.value.set(gAmt, glitchSeed, Math.max(3, Math.round(glitchBand * th / 1080)), 0.012 * gAmt);
    const unit = Math.max(Math.min(th / 1080, tw / 1640), 0.2);
    u.uCctvTime.value.set((clock % 7.5) / 7.5, Math.max(4, Math.round(4 * th / 1080)), unit);
    draw(lensPass, target);

    prevViewProj.copy(viewProj);
    renderer.setRenderTarget(prevTarget);
    renderer.autoClear = prevAutoClear;
  }

  setSize(outW, outH, 1);

  return {
    params,
    looks,
    get look() { return lookName; },
    sceneTarget,
    setSize,
    setQuality,
    setEnv,
    setLook,
    render,
    resetExposure() { meterReset = true; havePrev = false; },
    targets() { return [sceneTarget, aoA, aoB, shaftA, shaftB, ldrA, ldrB, meter[0], meter[1]].concat(bloomLevels); },
    lensK() { return lensKNow; },
    warp(uv, out) { return throughLens(uv, aspectNow, lensKNow, out); },
    setDebugView(n) { debugView = n | 0; },
    get scale() { return scale; },
    get sceneWidth() { return sceneW; },
    get sceneHeight() { return sceneH; },
    dispose() {
      sceneTarget.dispose();
      depthTexture.dispose();
      for (const t of [aoA, aoB, shaftA, shaftB, ldrA, ldrB, meter[0], meter[1]]) t.dispose();
      for (const t of bloomLevels) t.dispose();
      bloomLevels.length = 0;
      for (const m of materials) m.dispose();
      geometry.dispose();
    },
  };
}
