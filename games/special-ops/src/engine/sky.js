// sky.js: the sky dome and the light it gives. One full-screen triangle at the far plane draws an
// atmosphere (Rayleigh and haze scattering through a slab of air, ozone, a warm low sun), the sun's disc
// and glare or the moon and stars, and two layers of drifting cloud from a noise texture made on the GPU
// at start. The same shader, without the disc, is baked into the PMREM environment map that lights the
// scene. skyColors() is the same model in plain numbers, for the fog, the light rig and the clouds.
//
// Exported API
//   SKY_PRESETS                     { day, overcast, dusk, night, none }: what env.sky selects (editable numbers)
//   skyColors(env) -> colours       pure: { env (with defaults filled in), name, preset, interior, sunDir: Vector3,
//                                   sunLight: Color (direct light, colour times power), sunE: Color (the same
//                                   before the preset's share), sunUp: 0..1 (0 once the sun has set), zenith,
//                                   horizon, sunward, average, ground, fog, fogSun, cloudLit, cloudAmb, ambient:
//                                   Color (scene radiance), sunAirMass, haze, e0: Color, shafts, exposure,
//                                   shadowRadius, shadowStrength, envLight, fill }
//   createSky(renderer, scene) -> sky
//     sky.apply(env)                env: mkMap().env { sky, sunDir, sunColor, sunPower, skyPower, ambient,
//                                   fogColor, fogDensity, exposure, grade, interior }. Sets the dome, bakes the
//                                   environment map and sets scene.environment. Baked again only when it changed.
//     sky.sunDir                    Vector3, toward the sun (the moon at night)
//     sky.envMap                    the PMREM texture in use (also scene.environment)
//     sky.update(dt)                moves the clouds
//     sky.setTime(t)                puts the clouds where they are t seconds in (a still for a test or a menu)
//     sky.state                     the skyColors() of the last apply
//     sky.version                   counts applies that changed something
//     sky.setQuality(q)             q: { envSize, skyDetail } from QUALITY
//     sky.rebuild()                 makes the noise and the environment map again (after a lost GL context)
//     sky.targets()                 the render targets it owns now (the engine needs them after a lost context)
//     sky.mesh                      the dome's mesh (in the scene)
//     sky.dispose()

import { THREE } from '../three.js';

// Optical depth of the whole atmosphere looking straight up, for red, green and blue light.
const TAU_RAYLEIGH = [0.0487, 0.1139, 0.2780];
const TAU_OZONE = [0.0098, 0.0282, 0.0013];
const TAU_HAZE = 0.06;            // aerosol optical depth of clear air (preset.haze multiplies it)
const HAZE_ALBEDO = 0.9;          // share of the light haze scatters rather than swallows
const HAZE_G = 0.76;              // how strongly haze scatters forward
const GLARE_G = 0.985;            // the tight lobe right round the sun (large droplets and dust)
const GLARE_SHARE = 0.03;
const MULTI_SCATTER = 0.045;      // light scattered more than once, as a share of the light coming in
const HORIZON_REDDEN = 0.3;       // extra air the light has crossed before it is scattered low on the horizon
const SKY_GAIN = 2.2;             // calibrates the dome against a sunlit white wall
const SUN_DISC_GAIN = 12;         // the disc's radiance over the direct light's (a real sun would be 15000)
const SUN_RADIUS = 0.011;         // radians; twice the real sun, which a 120 degree lens makes a dot
const MOON_RADIUS = 0.019;
const MOON_GAIN = 9;
const STAR_GAIN = 8;
const DUSK_ELEVATION = 0.105;     // sine of the sun's height the dusk colours are worked out for (6 degrees)
const GROUND_ALBEDO = [0.21, 0.19, 0.16];
const ENV_CLAMP = 24;             // radiance cap in the environment map (keeps blurred levels free of sparks)

// What env.sky selects.
//   cover, cirrus  share of the sky under low and high cloud      thick   how dark the low cloud's middles get
//   haze           aerosol, 1 = clear air                         sun     share of env.sunPower arriving direct
//   deck           brightness of the cloud itself, as a share of the unclouded direct light
//   disc, stars, moon  0..1                                       dusk    1 = colours of a 6 degree sun
//   air            brightness of the air itself, 1 = as the model gives it
//   envLight       scene.environmentIntensity at env.skyPower 1   fill    hemisphere light, share of the sky's
//   shadowRadius   blur of the sun's shadow in texels             shadowStrength  1 = black shadows
//   shafts         strength of the light shafts                   exposure  multiplier on the camera's exposure
export const SKY_PRESETS = {
  day: {
    cover: 0.44, thick: 0.75, cirrus: 0.4, haze: 1.0, sun: 1.0, deck: 0.03, disc: 1, stars: 0, moon: 0, dusk: 0, air: 1,
    envLight: 1.0, fill: 0.25, shadowRadius: 1.6, shadowStrength: 1.0, shafts: 0.5, exposure: 1.0,
  },
  overcast: {
    cover: 1.3, thick: 1.0, cirrus: 0.0, haze: 3.0, sun: 0.4, deck: 0.22, disc: 0, stars: 0, moon: 0, dusk: 0, air: 1,
    envLight: 1.0, fill: 0.3, shadowRadius: 3.5, shadowStrength: 0.75, shafts: 0.0, exposure: 0.95,
  },
  // noon over a desert: thin high cloud, dust in the air that pales the blue and lifts the shadows
  desert: {
    cover: 0.24, thick: 0.4, cirrus: 0.55, haze: 1.35, sun: 1.0, deck: 0.05, disc: 1, stars: 0, moon: 0, dusk: 0, air: 1,
    envLight: 1.5, fill: 0.5, shadowRadius: 1.4, shadowStrength: 0.96, shafts: 0.4, exposure: 1.22,
  },
  dusk: {
    cover: 0.5, thick: 0.85, cirrus: 0.7, haze: 1.6, sun: 1.0, deck: 0.02, disc: 1, stars: 0, moon: 0, dusk: 1, air: 1,
    envLight: 1.0, fill: 0.25, shadowRadius: 2.2, shadowStrength: 0.95, shafts: 1.0, exposure: 0.85,
  },
  night: {
    cover: 0.34, thick: 0.9, cirrus: 0.25, haze: 1.2, sun: 1.0, deck: 0.02, disc: 0, stars: 1, moon: 1, dusk: 0, air: 0.22,
    envLight: 1.0, fill: 0.3, shadowRadius: 2.0, shadowStrength: 0.9, shafts: 0.12, exposure: 0.2,
  },
  none: {
    cover: 0, thick: 0, cirrus: 0, haze: 1.0, sun: 0, deck: 0, disc: 0, stars: 0, moon: 0, dusk: 0, air: 1,
    envLight: 1.0, fill: 1.0, shadowRadius: 2.0, shadowStrength: 1.0, shafts: 0, exposure: 0.8,
  },
};

const ENV_DEFAULT = {
  sky: 'overcast', sunDir: [0.35, 0.82, 0.45], sunColor: '#fff1dc', sunPower: 3.0, skyPower: 1.0,
  ambient: '#93a4b6', fogColor: '#b3bcc4', fogDensity: 0.006, exposure: 1.0, grade: 'neutral', interior: false,
};

function toColor(v, out) {
  if (v && v.isColor) return out.copy(v);
  if (Array.isArray(v)) return out.setRGB(v[0], v[1], v[2]);
  return out.set(v);
}

function luma(c) {
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
}

// Relative air mass toward a point of the sky whose height has this sine; this fit stays finite at
// the horizon, where the plain 1 / sine does not.
function airMass(mu) {
  const c = Math.min(1, Math.max(0, mu));
  const z = Math.acos(c) * 180 / Math.PI;
  return 1 / (c + 0.50572 * Math.pow(96.07995 - z, -1.6364));
}

function hg(c, g) {
  const g2 = g * g;
  return (1 - g2) / (12.566371 * Math.pow(1 + g2 - 2 * g * c, 1.5));
}

// The atmosphere, in numbers: radiance toward (vx, vy, vz) with the sun at s. Mirrors atmosphere() in
// the shader below; change both together.
function atmosphere(out, vx, vy, vz, s, sunAirMass, haze, e0) {
  const mu = Math.max(vy, 0);
  const mV = airMass(mu);
  const mS = sunAirMass;
  const cosT = vx * s.x + vy * s.y + vz * s.z;
  const pr = 0.0596831 * (1 + cosT * cosT);
  const pm = hg(cosT, HAZE_G);
  const low = Math.pow(1 - mu, 6);
  const rgb = [0, 0, 0];
  const e = [e0.r, e0.g, e0.b];
  for (let i = 0; i < 3; i++) {
    const te = TAU_RAYLEIGH[i] + haze / HAZE_ALBEDO;
    let sc = (TAU_RAYLEIGH[i] * pr + haze * pm) / te * (mV / (mV + mS)) * (1 - Math.exp(-te * (mV + mS)));
    sc *= Math.exp(-TAU_OZONE[i] * mS - te * mS * HORIZON_REDDEN * low);
    const multi = (1 - Math.exp(-TAU_RAYLEIGH[i] * mV)) * Math.exp(-te * mS * 0.25) * MULTI_SCATTER;
    rgb[i] = e[i] * (sc + multi);
  }
  return out.setRGB(rgb[0], rgb[1], rgb[2]);
}

export function skyColors(env) {
  const e = Object.assign({}, ENV_DEFAULT, env || {});
  const name = SKY_PRESETS[e.sky] ? e.sky : 'overcast';
  const preset = SKY_PRESETS[name];
  const interior = !!e.interior || name === 'none';
  const sunDir = Array.isArray(e.sunDir) ? new THREE.Vector3().fromArray(e.sunDir) : new THREE.Vector3().copy(e.sunDir);
  if (sunDir.lengthSq() < 1e-8) sunDir.set(0, 1, 0);
  sunDir.normalize();

  const sunE = toColor(e.sunColor, new THREE.Color()).multiplyScalar(e.sunPower);
  // a sun that has set lights nothing directly: without this a map with the sun under the horizon
  // would be lit from below
  const sunUp = Math.min(1, Math.max(0, sunDir.y * 12 + 0.6));
  const sunLight = sunE.clone().multiplyScalar(interior ? 0 : preset.sun * sunUp);
  const haze = TAU_HAZE * preset.haze;
  const colourHeight = preset.dusk ? Math.min(sunDir.y, DUSK_ELEVATION) : sunDir.y;
  const sunAirMass = airMass(colourHeight);

  // The map gives the light that reaches the ground. The air model wants the light before the air took
  // its share, so that a low sun keeps a bright sky over weak direct light, as it does outdoors.
  let through = 0;
  const w = [0.2126, 0.7152, 0.0722];
  for (let i = 0; i < 3; i++) {
    through += w[i] * Math.exp(-(TAU_RAYLEIGH[i] + haze / HAZE_ALBEDO + TAU_OZONE[i]) * sunAirMass);
  }
  const e0 = new THREE.Color().setScalar(luma(sunE) / Math.max(through, 0.12) * SKY_GAIN * preset.air);

  const c = () => new THREE.Color();
  const at = (out, azimuth, height) => {
    // azimuth is measured from the sun's own, so 0 looks toward it
    const base = Math.atan2(sunDir.z, sunDir.x) + azimuth;
    const r = Math.sqrt(Math.max(0, 1 - height * height));
    return atmosphere(out, Math.cos(base) * r, height, Math.sin(base) * r, sunDir, sunAirMass, haze, e0);
  };
  const zenith = atmosphere(c(), 0, 1, 0, sunDir, sunAirMass, haze, e0);
  const horizon = c();
  const mid = c();
  const tmp = c();
  for (let i = 0; i < 4; i++) {
    const az = Math.PI * (0.25 + 0.5 * i);
    horizon.add(at(tmp, az, 0.07));
    mid.add(at(tmp, az, 0.55));
  }
  horizon.multiplyScalar(0.25);
  mid.multiplyScalar(0.25);
  const sunward = at(c(), 0.2, 0.05);
  const clear = c().copy(zenith).multiplyScalar(0.25).add(tmp.copy(mid).multiplyScalar(0.45)).add(tmp.copy(horizon).multiplyScalar(0.3));

  // cloud: lit by the sun from above and by the sky all round
  const cloudLit = sunE.clone().multiplyScalar(0.26);
  const cloudAmb = clear.clone().add(tmp.copy(sunE).multiplyScalar(preset.deck));
  const covered = Math.min(1, Math.max(0, (preset.cover - 0.2) * 1.3));
  const cloudMean = cloudAmb.clone().multiplyScalar(0.75).add(tmp.copy(cloudLit).multiplyScalar(0.25 * (1 - 0.6 * covered)));
  const average = clear.clone().lerp(cloudMean, covered);
  horizon.lerp(cloudMean, covered * 0.8);
  sunward.lerp(cloudMean, covered * 0.6);

  const ambient = toColor(e.ambient, c());
  if (interior) {
    // indoors the sky does not reach: the room's own colour stands in for it
    average.copy(ambient).multiplyScalar(0.5 * e.skyPower);
  }

  const ground = c().fromArray(GROUND_ALBEDO);
  ground.multiply(tmp.copy(sunLight).multiplyScalar(Math.max(sunDir.y, 0) / Math.PI).add(average));

  // fog: the map picks the hue, the sky decides how bright, so the far ground meets the horizon
  const fogHue = toColor(e.fogColor, c());
  const fog = fogHue.clone().multiplyScalar(luma(interior ? average : horizon) / Math.max(luma(fogHue), 0.02));
  const fogSun = sunward.clone();
  const cap = 3 * luma(fog) / Math.max(luma(fogSun), 1e-6);
  if (cap < 1) fogSun.multiplyScalar(cap);
  if (interior) fogSun.copy(fog);

  return {
    env: e, name, preset, interior, sunDir, sunLight, sunE, sunUp, zenith, horizon, sunward, average, ground, fog,
    fogSun, cloudLit, cloudAmb, ambient, sunAirMass, haze, e0,
    shafts: interior ? 0 : preset.shafts,
    exposure: preset.exposure,
    shadowRadius: preset.shadowRadius,
    shadowStrength: preset.shadowStrength,
    envLight: preset.envLight * e.skyPower,
    fill: preset.fill,
  };
}

// ---------------------------------------------------------------------------------------------------

const TRI_VERT = /* glsl */`
in vec3 position;
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

// Four noises that repeat at the texture's edge. r: cloud shapes (smooth noise carved by cells),
// g: fine cells that eat the cloud edges, b: streaks for high cloud, a: slow weather (where cloud gathers).
const NOISE_FRAG = /* glsl */`
precision highp float;
precision highp int;
in vec2 vUv;
out vec4 outColor;
uint mixBits(uvec2 q) {
  uint n = q.x * 1597334677u ^ q.y * 3812015801u;
  n *= 2246822519u; n ^= n >> 15; n *= 2654435761u; n ^= n >> 13;
  return n;
}
float h1(vec2 p, vec2 per) { return float(mixBits(uvec2(mod(p, per)))) * (1.0 / 4294967296.0); }
vec2 h2(vec2 p, vec2 per) {
  uint n = mixBits(uvec2(mod(p, per)));
  return vec2(float(n & 65535u), float(n >> 16)) * (1.0 / 65536.0);
}
float value(vec2 p, vec2 per) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(h1(i, per), h1(i + vec2(1.0, 0.0), per), u.x), mix(h1(i + vec2(0.0, 1.0), per), h1(i + vec2(1.0, 1.0), per), u.x), u.y);
}
float fbm(vec2 uv, vec2 per, int octaves) {
  float sum = 0.0, amp = 0.5, norm = 0.0;
  for (int i = 0; i < octaves; i++) {
    sum += amp * value(uv * per + float(i) * 7.3, per);
    norm += amp;
    per *= 2.0;
    amp *= 0.5;
  }
  return sum / norm;
}
float cells(vec2 p, vec2 per) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float d = 1.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 r = g + h2(i + g, per) - f;
      d = min(d, dot(r, r));
    }
  }
  return 1.0 - clamp(sqrt(d), 0.0, 1.0);
}
float cellFbm(vec2 uv, float per) {
  return cells(uv * per, vec2(per)) * 0.625 + cells(uv * per * 2.0, vec2(per * 2.0)) * 0.25 + cells(uv * per * 4.0, vec2(per * 4.0)) * 0.125;
}
void main() {
  float smoothN = fbm(vUv, vec2(4.0), 6);
  float bulge = cellFbm(vUv, 5.0);
  float shape = clamp((mix(smoothN, bulge, 0.38) - 0.47) * 2.1 + 0.5, 0.0, 1.0);
  float detail = cellFbm(vUv, 14.0);
  // streaks: noise stretched five to one, bent by a slower noise
  vec2 bend = vec2(fbm(vUv + 0.31, vec2(3.0), 3), fbm(vUv + 0.73, vec2(3.0), 3)) - 0.5;
  float streak = fbm(vUv + bend * 0.12, vec2(3.0, 15.0), 5);
  streak = clamp((streak - 0.36) * 2.6, 0.0, 1.0);
  float weather = fbm(vUv + 0.5, vec2(2.0), 4);
  outColor = vec4(shape, detail, streak, clamp((weather - 0.5) * 1.8 + 0.5, 0.0, 1.0));
}`;

const SKY_VERT = /* glsl */`
in vec3 position;
uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
out vec3 vDir;
void main() {
  // the direction through this corner of the picture, in world space; the far plane, so everything hides it
  vec3 d = vec3(position.x / projectionMatrix[0][0], position.y / projectionMatrix[1][1], -1.0);
  vDir = transpose(mat3(viewMatrix)) * d;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}`;

const v3s = (a) => 'vec3(' + a.map((x) => x.toFixed(5)).join(', ') + ')';

const SKY_FRAG = /* glsl */`
precision highp float;
precision highp int;
precision highp sampler2D;
in vec3 vDir;
out vec4 outColor;

uniform sampler2D tNoise;
uniform vec3 uSunDir;
uniform vec4 uAtmo;        // the sun's air mass for colour, haze optical depth, night glow, glare round the disc
uniform vec3 uE0;          // light before the air, times the model's gain
uniform vec3 uDisc;        // the sun's disc
uniform vec3 uMoon;        // the moon's disc
uniform vec3 uStars;
uniform vec4 uCloud;       // cover, thickness, cirrus, time
uniform vec3 uCloudLit;
uniform vec3 uCloudAmb;
uniform vec3 uGround;

const vec3 TAU_R = ${v3s(TAU_RAYLEIGH)};
const vec3 TAU_O = ${v3s(TAU_OZONE)};
const float PLANET = 800.0e3;   // a small planet: the cloud layers bend down to the horizon instead of running out forever

uint pcg(uint v) {
  uint s = v * 747796405u + 2891336453u;
  uint w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  return (w >> 22u) ^ w;
}
float hash3(uvec3 p) { return float(pcg(p.x + pcg(p.y + pcg(p.z)))) * (1.0 / 4294967296.0); }

float airMass(float mu) {
  float z = degrees(acos(clamp(mu, 0.0, 1.0)));
  return 1.0 / (mu + 0.50572 * pow(96.07995 - z, -1.6364));
}
float hg(float c, float g) {
  float g2 = g * g;
  return (1.0 - g2) / (12.566371 * pow(1.0 + g2 - 2.0 * g * c, 1.5));
}

// Light scattered once on its way through a slab of air, plus a share scattered more than once.
vec3 atmosphere(float mu, float cosT) {
  float mV = airMass(mu);
  float mS = uAtmo.x;
  vec3 te = TAU_R + uAtmo.y / ${HAZE_ALBEDO.toFixed(3)};
  float pr = 0.0596831 * (1.0 + cosT * cosT);
  float pm = hg(cosT, ${HAZE_G.toFixed(3)});
#ifndef SKY_ENV
  pm += uAtmo.w * hg(cosT, ${GLARE_G.toFixed(3)});
#endif
  vec3 s = (TAU_R * pr + uAtmo.y * pm) / te * (mV / (mV + mS)) * (1.0 - exp(-te * (mV + mS)));
  float low = pow(1.0 - mu, 6.0);
  s *= exp(-TAU_O * mS - te * mS * ${HORIZON_REDDEN.toFixed(3)} * low);
  vec3 multi = (1.0 - exp(-TAU_R * mV)) * exp(-te * mS * 0.25) * ${MULTI_SCATTER.toFixed(4)};
  return uE0 * (s + multi) + uAtmo.z * vec3(0.35, 0.5, 1.0);
}

float shell(float mu, float h) {
  return -PLANET * mu + sqrt(PLANET * PLANET * mu * mu + 2.0 * PLANET * h + h * h);
}

// The noise, with the footprint handed in: the lookups sit inside branches, where the GPU cannot work
// the footprint out by itself.
vec4 noise(vec2 p, float k, vec2 shift, mat2 foot) {
  return textureGrad(tNoise, p * k + shift, foot[0] * k, foot[1] * k);
}

// x: how much cloud covers this spot (0..1), y: how thick it is (can pass 1)
vec2 lowCloud(vec2 p, mat2 foot) {
  float weather = noise(p, 0.19, vec2(0.31, 0.67), foot).a;
  float d = noise(p, 1.0, vec2(0.0), foot).r - 0.5 + (uCloud.x - 0.5) * 1.2 + (weather - 0.5) * 0.5;
#ifndef SKY_LITE
  d -= noise(p, 4.7, uCloud.w * vec2(0.0011, -0.0007), foot).g * 0.17 * (1.0 - clamp(d * 3.0, 0.0, 1.0));
#endif
  return vec2(clamp(d * 3.2, 0.0, 1.0), max(d, 0.0) * 2.4);
}

#ifndef SKY_ENV
vec3 stars(vec3 v) {
  vec3 a = abs(v);
  vec2 uv;
  int face;
  if (a.x >= a.y && a.x >= a.z) { uv = v.yz / a.x; face = v.x > 0.0 ? 0 : 1; }
  else if (a.y >= a.z) { uv = v.xz / a.y; face = v.y > 0.0 ? 2 : 3; }
  else { uv = v.xy / a.z; face = v.z > 0.0 ? 4 : 5; }
  vec2 g = uv * 70.0;
  vec2 cell = floor(g);
  uvec3 key = uvec3(uint(int(cell.x) + 512), uint(int(cell.y) + 512), uint(face));
  float pick = hash3(key);
  if (pick > 0.3) return vec3(0.0);
  vec2 pos = vec2(hash3(key + 17u), hash3(key + 43u)) * 0.6 + 0.2;
  // never smaller than a pixel, and dimmer when spread wider: a star keeps its light and does not flicker
  float r = max(0.11, 1.2 * max(length(dFdx(g)), length(dFdy(g))));
  float core = smoothstep(r, 0.0, length(g - cell - pos));
  float mag = pow(hash3(key + 91u), 5.0) + 0.04;
  float twinkle = 0.8 + 0.2 * sin(uCloud.w * (2.0 + 5.0 * hash3(key + 5u)) + 40.0 * pick);
  vec3 tint = mix(vec3(1.0, 0.82, 0.62), vec3(0.72, 0.84, 1.0), hash3(key + 7u));
  return tint * (core * core * mag * twinkle * (0.0121 / (r * r)));
}
#endif

void main() {
  vec3 v = normalize(vDir);
  float mu = max(v.y, 0.0);
  float cosT = dot(v, uSunDir);
  vec3 col = atmosphere(mu, cosT);
  // where this pixel meets the two cloud layers, and how much of each it covers
  float tHigh = shell(mu, 8000.0);
  float tLow = shell(mu, 1800.0);
  vec2 pHigh = v.xz * tHigh / 30000.0;
  vec2 pLow = v.xz * tLow / 9000.0;
  mat2 footHigh = mat2(dFdx(pHigh), dFdy(pHigh));
  mat2 footLow = mat2(dFdx(pLow), dFdy(pLow));

#ifndef SKY_ENV
  float ang = sqrt(max(2.0 - 2.0 * cosT, 0.0));
  // the sun: a disc that darkens toward its rim
  float x = ang / ${SUN_RADIUS.toFixed(4)};
  col += uDisc * smoothstep(1.0, 0.86, x) * (1.0 - 0.55 * (1.0 - sqrt(max(1.0 - x * x, 0.0))));
  if (uStars.r + uStars.g + uStars.b > 0.0) col += uStars * stars(v) * smoothstep(0.0, 0.3, v.y);
  float xm = ang / ${MOON_RADIUS.toFixed(4)};
  if (xm < 1.0 && uMoon.r + uMoon.g + uMoon.b > 0.0) {
    // the moon: seas from the noise, a soft rim
    vec3 t1 = normalize(cross(uSunDir, vec3(0.0, 1.0, 0.0)));
    vec3 t2 = cross(uSunDir, t1);
    vec2 q = vec2(dot(v, t1), dot(v, t2)) / ${MOON_RADIUS.toFixed(4)};
    float seas = textureLod(tNoise, q * 0.16 + 0.2, 0.0).r * 0.7 + textureLod(tNoise, q * 0.5 + 0.6, 0.0).g * 0.3;
    col = mix(col, uMoon * (0.5 + 0.6 * smoothstep(0.3, 0.75, seas)) * (0.82 + 0.18 * sqrt(1.0 - xm * xm)), smoothstep(1.0, 0.9, xm));
  }
#endif

  if (v.y > -0.02 && uCloud.x + uCloud.z > 0.0) {
    float forward = pow(max(cosT, 0.0), 8.0);
#ifndef SKY_LITE
    if (uCloud.z > 0.0) {
      // high cloud: thin streaks, lit through
      vec2 p = pHigh + uCloud.w * vec2(0.00042, 0.00015);
      float weather = noise(p, 0.31, vec2(0.5), footHigh).a;
      float d = smoothstep(1.0 - uCloud.z, 1.35 - uCloud.z * 0.5, noise(p, 1.0, vec2(0.0), footHigh).b * (0.55 + 0.9 * weather));
      vec3 c = uCloudLit * (0.9 + 2.5 * forward) + uCloudAmb * 0.6;
      col = mix(col, c, d * 0.62 * exp(-tHigh / 90000.0));
    }
#endif
    if (uCloud.x > 0.0) {
      vec2 p = pLow + uCloud.w * vec2(0.00062, 0.00021);
      vec2 d = lowCloud(p, footLow);
      if (d.x > 0.0) {
        // how much cloud the sun's light crossed to get here: one step toward the sun on the layer
        float thick = d.y;
#ifndef SKY_LITE
        vec2 toSun = uSunDir.xz / max(length(uSunDir.xz), 1.0e-3) * (1.0 - uSunDir.y * 0.7);
        thick = mix(d.y, lowCloud(p + toSun * 0.035, footLow).y, 0.6);
#endif
        float shade = exp(-thick * uCloud.y * 2.0);
        vec3 lit = uCloudLit * shade * (0.75 + (1.0 - d.x * 0.7) * 2.6 * forward);
        vec3 amb = uCloudAmb * (1.0 - 0.5 * min(d.y, 1.0) * uCloud.y);
        col = mix(col, lit + amb, d.x * exp(-tLow / 45000.0));
      }
    }
  }

  // below the horizon: the land beyond the map, meeting the sky in haze
  if (v.y < 0.0) col = mix(uGround, col, exp(v.y * 14.0));

#ifdef SKY_ENV
  col = min(col, vec3(${ENV_CLAMP.toFixed(1)}));
#endif
  outColor = vec4(col, 1.0);
}`;

// What lights a room when the sky does not: its own colour, brighter overhead where the lamps are.
const ROOM_FRAG = /* glsl */`
precision highp float;
in vec3 vDir;
out vec4 outColor;
uniform vec3 uRoom;
void main() {
  vec3 v = normalize(vDir);
  float up = smoothstep(-0.3, 0.9, v.y);
  outColor = vec4(uRoom * (0.3 + 0.9 * up + 2.5 * smoothstep(0.9, 0.98, v.y)), 1.0);
}`;

// ---------------------------------------------------------------------------------------------------

export function createSky(renderer, scene) {
  const sunDir = new THREE.Vector3().fromArray(ENV_DEFAULT.sunDir).normalize();
  const quality = { envSize: 256, skyDetail: 1 };
  let state = skyColors(ENV_DEFAULT);
  let version = 0;
  let signature = '';
  let applied = false;
  let time = 0;

  const triangle = new THREE.BufferGeometry();
  triangle.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  // it covers every view, so no view may cull it
  triangle.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);

  // ---- the noise the clouds are cut from ----
  let noiseTarget = null;
  const noiseMaterial = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: TRI_VERT, fragmentShader: NOISE_FRAG, depthTest: false, depthWrite: false,
  });
  const fsCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const fsMesh = new THREE.Mesh(triangle, noiseMaterial);
  fsMesh.frustumCulled = false;

  function bakeNoise() {
    const size = quality.skyDetail > 0 ? 512 : 256;
    if (!noiseTarget || noiseTarget.width !== size) {
      if (noiseTarget) noiseTarget.dispose();
      noiseTarget = new THREE.WebGLRenderTarget(size, size, {
        type: THREE.UnsignedByteType, format: THREE.RGBAFormat, depthBuffer: false, stencilBuffer: false,
        wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping,
        magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true,
      });
    }
    const prev = renderer.getRenderTarget();
    renderer.setRenderTarget(noiseTarget);
    renderer.render(fsMesh, fsCamera);
    renderer.setRenderTarget(prev);
    uniforms.tNoise.value = noiseTarget.texture;
  }

  // ---- the dome ----
  const uniforms = {
    tNoise: { value: null },
    uSunDir: { value: sunDir },
    uAtmo: { value: new THREE.Vector4() },
    uE0: { value: new THREE.Color() },
    uDisc: { value: new THREE.Color() },
    uMoon: { value: new THREE.Color() },
    uStars: { value: new THREE.Color() },
    uCloud: { value: new THREE.Vector4() },
    uCloudLit: { value: new THREE.Color() },
    uCloudAmb: { value: new THREE.Color() },
    uGround: { value: new THREE.Color() },
  };
  const skyMaterial = (defines) => new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms, defines,
    depthTest: true, depthFunc: THREE.LessEqualDepth, depthWrite: false, toneMapped: false,
  });
  const material = skyMaterial({});
  const mesh = new THREE.Mesh(triangle, material);
  mesh.name = 'sky';
  mesh.frustumCulled = false;
  mesh.renderOrder = 1000;   // after the solid world, so hidden sky costs nothing
  mesh.matrixAutoUpdate = false;
  scene.add(mesh);

  // ---- the environment map: the same sky without the disc, or the room ----
  let pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const envMaterial = skyMaterial({ SKY_ENV: 1 });
  const roomMaterial = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: SKY_VERT, fragmentShader: ROOM_FRAG,
    uniforms: { uRoom: { value: new THREE.Color() } }, depthTest: false, depthWrite: false, toneMapped: false,
  });
  const envMesh = new THREE.Mesh(triangle, envMaterial);
  envMesh.frustumCulled = false;
  envScene.add(envMesh);
  let envTarget = null;
  const warmTarget = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });

  function bakeEnv() {
    envMesh.material = state.interior ? roomMaterial : envMaterial;
    const prev = renderer.getRenderTarget();
    // Draw the sky once here so its shader is compiled and checked like any other. Then the bake runs
    // with the check off: three.js's own blur shader makes the D3D compiler print notes about constants
    // (X4122) on every Windows machine, and nothing can be done about them from here.
    renderer.setRenderTarget(warmTarget);
    renderer.render(envScene, fsCamera);
    renderer.setRenderTarget(prev);
    const check = renderer.debug.checkShaderErrors;
    renderer.debug.checkShaderErrors = false;
    const old = envTarget;
    envTarget = pmrem.fromScene(envScene, 0, 0.1, 10, { size: quality.envSize });
    renderer.debug.checkShaderErrors = check;
    scene.environment = envTarget.texture;
    if (old) old.dispose();
  }

  function setDefine(m, name, on) {
    if (on !== (m.defines[name] !== undefined)) {
      if (on) m.defines[name] = 1; else delete m.defines[name];
      m.needsUpdate = true;
    }
  }

  function setUniforms() {
    const p = state.preset;
    const night = p.stars > 0 || p.moon > 0;
    uniforms.uAtmo.value.set(state.sunAirMass, state.haze, night ? 0.004 * luma(state.sunE) : 0, GLARE_SHARE * Math.max(p.disc, p.moon));
    uniforms.uE0.value.copy(state.e0);
    // a low sun is seen through more air: the disc dims and reddens with the direct light, which the map sets
    uniforms.uDisc.value.copy(state.sunE).multiplyScalar(SUN_DISC_GAIN * p.disc * state.sunUp);
    uniforms.uMoon.value.copy(state.sunE).multiplyScalar(MOON_GAIN * p.moon);
    uniforms.uStars.value.copy(state.sunE).multiplyScalar(STAR_GAIN * p.stars);
    uniforms.uCloud.value.set(p.cover, p.thick, p.cirrus, time);
    uniforms.uCloudLit.value.copy(state.cloudLit);
    uniforms.uCloudAmb.value.copy(state.cloudAmb);
    uniforms.uGround.value.copy(state.ground);
    roomMaterial.uniforms.uRoom.value.copy(state.average);
    setDefine(material, 'SKY_LITE', quality.skyDetail <= 0);
    setDefine(envMaterial, 'SKY_LITE', quality.skyDetail <= 0);
    mesh.visible = state.name !== 'none';
  }

  function apply(env) {
    const next = skyColors(env);
    const e = Object.assign({}, ENV_DEFAULT, env || {});
    const sig = JSON.stringify([next.name, next.interior, next.sunDir.toArray(), e.sunColor, e.sunPower, e.skyPower,
      e.ambient, e.fogColor, quality.envSize, quality.skyDetail]);
    if (sig === signature) return;
    signature = sig;
    applied = true;
    state = next;
    sunDir.copy(state.sunDir);
    if (!noiseTarget) bakeNoise();
    setUniforms();
    bakeEnv();
    version++;
  }

  function rebuild() {
    // the old generator's own targets died with the context; a new one starts clean
    pmrem = new THREE.PMREMGenerator(renderer);
    bakeNoise();
    setUniforms();
    bakeEnv();
    version++;
  }

  return {
    apply,
    sunDir,
    mesh,
    get envMap() { return envTarget ? envTarget.texture : null; },
    get state() { return state; },
    get version() { return version; },
    update(dt) {
      time += dt;
      uniforms.uCloud.value.w = time;
    },
    setTime(t) {
      time = t;
      uniforms.uCloud.value.w = time;
    },
    setQuality(q) {
      const size = q.envSize || quality.envSize;
      const detail = q.skyDetail === undefined ? quality.skyDetail : q.skyDetail;
      if (size === quality.envSize && detail === quality.skyDetail) return;
      const noiseChanged = (detail > 0) !== (quality.skyDetail > 0);
      quality.envSize = size;
      quality.skyDetail = detail;
      if (!applied) return;   // the first apply bakes with these
      signature = '';
      if (noiseChanged) bakeNoise();
      setUniforms();
      bakeEnv();
      version++;
    },
    rebuild,
    targets() { return [noiseTarget, envTarget, warmTarget]; },
    dispose() {
      scene.remove(mesh);
      if (scene.environment === (envTarget && envTarget.texture)) scene.environment = null;
      if (envTarget) envTarget.dispose();
      if (noiseTarget) noiseTarget.dispose();
      warmTarget.dispose();
      pmrem.dispose();
      material.dispose();
      envMaterial.dispose();
      roomMaterial.dispose();
      noiseMaterial.dispose();
      triangle.dispose();
    },
  };
}
