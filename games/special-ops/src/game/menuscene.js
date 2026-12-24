// menuscene.js: the lens the menus are seen through. After the engine has drawn its picture to the canvas,
// this copies that picture and draws it back with what makes the menus feel filmed: light shafts through
// drifting smoke, dust in the beams, smoked glass under every panel (the picture behind blurred, in the
// shader, never with backdrop-filter), a colour grade, a fringe, vignette and grain, a slight parallax with
// the pointer, the intro's light sweep and power-on, and the gunsmith's live weapon. One WebGL context: the
// game's own renderer. Nothing is drawn while no menu screen is up, so play never pays for it.
//
// Exported API
//   FILM_LOOK                         post-chain values of the 'film' look (the feed behind the main menus)
//   createMenuScene(engine, opts) -> scene      opts: { reduced (bool, default: the media query) }
//     scene.fx                        values the intro and the menu write (eased toward by nobody: set them):
//                                       fade 0..1 (black over the picture, not over the light), power 0..1 (the
//                                       camera powering on; 1 = on), push 0..1 (the push in: wider and blurred
//                                       toward the middle at 1), streakX, streakY (0..1 of the screen, y down),
//                                       streakA (0..1), glass 0..1 (how much of the panels' glass is drawn)
//     scene.setScreen(name)           the menu screen up now ('' = none: nothing is drawn); picks the preset
//     scene.setGlass(list)            [{ x, y, w, h, r?, a? }] panels in CSS pixels (getBoundingClientRect), r the
//                                     corner radius, a the opacity; up to 10
//     scene.setGun(texture, rect)     the gunsmith's weapon: a linear, premultiplied texture and the CSS pixel
//                                     rect it is drawn in ({ x, y, w, h }); null takes it away
//     scene.tilt(camera)              before engine.render: the pointer's parallax and the push on a feed camera
//     scene.render(dt)                after engine.render: the lens (when a screen is up)
//     scene.reduced                   true: no moving layers (dust, drifting smoke, parallax, push)
//     scene.active                    a screen is up and the lens is drawn
//     scene.dispose()

import { boxOf, pageW, pageH, pointX, pointY } from '../engine/turn.js';
import { THREE } from '../three.js';

export const FILM_LOOK = {
  exposureBias: -0.35, bloom: 0.55, saturation: 0.92, contrast: 1.13, gain: [1, 1, 1], distortion: 0.04,
  aimDistortionScale: 1, aberration: 0, aimAberrationScale: 0, edgeBlur: 0, runEdgeBlur: 0, aimEdgeBlur: 0,
  edgeStart: 0.42, vignette: 0, sharpen: 0.25, grain: 0, sensorNoise: 0, compression: 0, blur: 0,
  rollingShutter: 0, motionBlur: 0, aimMotionBlurScale: 0, scanlines: 0, rollBand: 0, pictureRoll: 0,
  soften: 0, fog: 0.6, highlightContrast: 0.6, shadowContrast: 0.9, exposureAdapt: 0.85,
  localExposure: 1, glitch: 1, glitchEvery: 1.6, lineJitter: 0.0008,
};

// What each screen gets. film: the full lens; deploy: the surveillance picture keeps its own look and only
// gets glass and grain; dim: a paused or finished match, out of focus behind the panels.
const PRESETS = {
  film: { shaft: 1, dust: 1, grade: 1, ca: 1, vig: 1, grain: 0.05, defocus: 0, darken: 0, sceneShaft: 0.55 },
  intro: { shaft: 1, dust: 1, grade: 1, ca: 1, vig: 1, grain: 0.05, defocus: 0, darken: 0, sceneShaft: 0.55 },
  deploy: { shaft: 0, dust: 0, grade: 0.35, ca: 0.3, vig: 0.5, grain: 0.035, defocus: 0, darken: 0, sceneShaft: 0 },
  dim: { shaft: 0.35, dust: 0.4, grade: 1, ca: 0.6, vig: 1, grain: 0.05, defocus: 0.9, darken: 0.45, sceneShaft: 0 },
};
const SCREEN_PRESET = {
  boot: 'intro', title: 'intro', main: 'film', offline: 'film', online: 'film', create: 'film', join: 'film',
  lobby: 'film', credits: 'film', error: 'film', deploy: 'deploy', armoury: 'dim', pause: 'dim', settings: 'dim', roundend: 'dim', found: 'dim', after: 'dim',
};
// Screens over the live feed: the camera may lean with the pointer.
const TILT = { title: 1, main: 1, offline: 1, online: 1, create: 1, join: 1, lobby: 1, credits: 1, error: 1 };
const MAX_GLASS = 10;
// the colour of the light in the shafts and on the dust: a pale cold-white with a breath of green, with the menus'
// green (it was tungsten while the menus were orange; the user's call, 7 Dec 2026)
const TINT = [0.86, 0.97, 0.84];

const VERT = /* glsl */`
in vec3 position;
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const HEAD = /* glsl */`
precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 vUv;
out vec4 outColor;
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
`;

// 4 bilinear taps: each output texel of the quarter-size target averages the 4x4 pixels under it.
const DOWN = HEAD + /* glsl */`
uniform sampler2D tSrc;
uniform vec2 uTexel;
void main() {
  vec3 c = texture(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb
         + texture(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  outColor = vec4(c * 0.25, 1.0);
}`;

// One direction of a 13-texel gaussian in 7 linear taps.
const BLUR = HEAD + /* glsl */`
uniform sampler2D tSrc;
uniform vec2 uDir;
void main() {
  vec3 c = texture(tSrc, vUv).rgb * 0.196482;
  c += (texture(tSrc, vUv + uDir * 1.411764).rgb + texture(tSrc, vUv - uDir * 1.411764).rgb) * 0.296906;
  c += (texture(tSrc, vUv + uDir * 3.294117).rgb + texture(tSrc, vUv - uDir * 3.294117).rgb) * 0.094470;
  c += (texture(tSrc, vUv + uDir * 5.176470).rgb + texture(tSrc, vUv - uDir * 5.176470).rgb) * 0.010381;
  outColor = vec4(c, 1.0);
}`;

// The bright parts of the picture streaked away from the light above the frame (quarter size).
const SHAFT = HEAD + /* glsl */`
uniform sampler2D tSrc;
uniform vec2 uLight;
void main() {
  vec2 d = (vUv - uLight) * (0.85 / 20.0);
  vec2 p = vUv;
  float w = 1.0;
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 20; i++) {
    p -= d;
    vec3 s = texture(tSrc, p).rgb;
    acc += s * smoothstep(0.5, 0.95, luma(s)) * w;
    w *= 0.9;
  }
  outColor = vec4(acc * 0.11, 1.0);
}`;

const FINAL = HEAD + /* glsl */`
uniform sampler2D tScene;
uniform sampler2D tBlur;
uniform sampler2D tShaft;
uniform sampler2D tNoise;
uniform sampler2D tGun;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPtr;
uniform vec4 uGlass[${MAX_GLASS}];
uniform vec4 uGlassB[${MAX_GLASS}];
uniform int uGlassN;
uniform float uFade;
uniform float uPower;
uniform float uPush;
uniform float uDefocus;
uniform float uDarken;
uniform float uShaft;
uniform float uSceneShaft;
uniform float uDust;
uniform float uGrain;
uniform float uCA;
uniform float uVig;
uniform float uGrade;
uniform vec3 uStreak;
uniform vec2 uLight;
uniform vec3 uTint;
uniform vec4 uGunRect;
uniform float uGunOn;

float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec4 hash42(vec2 p) {
  vec4 p4 = fract(vec4(p.xyxy) * vec4(0.1031, 0.1030, 0.0973, 0.1099));
  p4 += dot(p4, p4.wzxy + 33.33);
  return fract((p4.xxyz + p4.yzzw) * p4.zywx);
}
float sdBox(vec2 p, vec2 c, vec2 h, float r) { vec2 q = abs(p - c) - h + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
// The blurred picture read with a tent of 4 taps, so the quarter-size texels never show as blocks.
vec3 soft(vec2 uv) {
  vec2 t = 0.5 / uRes * 4.0;
  return 0.25 * (texture(tBlur, uv + vec2(t.x, t.y)).rgb + texture(tBlur, uv + vec2(-t.x, t.y)).rgb
               + texture(tBlur, uv + vec2(t.x, -t.y)).rgb + texture(tBlur, uv + vec2(-t.x, -t.y)).rgb);
}
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main() {
  vec2 uv = vUv;
  vec2 px = uv * uRes;
  float aspect = uRes.x / uRes.y;
  float t = uTime;

  // the camera powering on: rows pulled sideways, then settling
  float boot = 1.0 - smoothstep(0.12, 0.75, uPower);
  if (boot > 0.0) uv.x += (hash12(vec2(floor(px.y / 3.0), floor(t * 30.0))) - 0.5) * 0.035 * boot * boot;

  // the picture, with a fringe that grows toward the corners
  vec2 fromC = uv - 0.5;
  vec2 fa = fromC * vec2(aspect, 1.0);
  float r2 = dot(fa, fa);
  vec3 col;
  if (uPush > 0.001) {
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 8; i++) acc += texture(tScene, 0.5 + fromC * (1.0 - float(i) * 0.014 * uPush)).rgb;
    col = acc * 0.125;
  } else {
    vec2 ca = fromC * (uCA * 0.0035 * (0.35 + r2) + boot * 0.012);
    col = vec3(texture(tScene, uv + ca).r, texture(tScene, uv).g, texture(tScene, uv - ca).b);
  }
  if (uDefocus > 0.001) col = mix(col, soft(uv), uDefocus);
  col *= 1.0 - uDarken;

  // smoked glass under the panels: the picture behind, blurred, darkened and cooled, bent a little at the rim
  float glassA = 0.0;
  for (int i = 0; i < ${MAX_GLASS}; i++) {
    if (i >= uGlassN) break;
    vec4 R = uGlass[i];
    vec4 B = uGlassB[i];
    vec2 c = (R.xy + R.zw) * 0.5;
    vec2 h = (R.zw - R.xy) * 0.5;
    float d = sdBox(px, c, h, B.x);
    float a = clamp(0.5 - d, 0.0, 1.0) * B.y;
    if (a <= 0.0) continue;
    vec2 q = abs(px - c) - h;
    vec2 n = q.x > q.y ? vec2(sign(px.x - c.x), 0.0) : vec2(0.0, sign(px.y - c.y));
    float rim = smoothstep(-22.0, 0.0, d);
    vec3 g = soft(uv - n * rim * rim * 10.0 / uRes);
    float frost = texture(tNoise, px / 256.0).b - 0.5;
    g = g * 0.36 + vec3(0.022, 0.03, 0.038) + frost * 0.014;
    g += vec3(0.045, 0.043, 0.04) * smoothstep(h.y - 90.0, h.y, px.y - c.y);   // light on the upper part
    g += uTint * 0.06 * smoothstep(-2.5, 0.0, d);                               // a lit rim
    col = mix(col, g, a);
    glassA = max(glassA, a);
  }

  // the camera powering on: black, sensor noise, an overexposed picture that settles
  if (uPower < 1.0) {
    float on = smoothstep(0.04, 0.2, uPower);
    float over = 1.0 + 2.6 * (1.0 - smoothstep(0.16, 0.8, uPower));
    col = mix(vec3(luma(col)), col, smoothstep(0.3, 0.95, uPower)) * on * over;
    col += (hash12(px + fract(t * 7.0) * 91.0) - 0.5) * 0.45 * boot * smoothstep(0.0, 0.08, uPower);
  }
  col *= 1.0 - uFade;

  // the weapon on the gunsmith's bench
  if (uGunOn > 0.001) {
    vec2 gp = (px - uGunRect.xy) / uGunRect.zw;
    if (gp.x >= 0.0 && gp.y >= 0.0 && gp.x <= 1.0 && gp.y <= 1.0) {
      vec4 g = texture(tGun, gp);
      if (g.a > 0.002) {
        vec3 gc = pow(aces(g.rgb / g.a * 1.5), vec3(1.0 / 2.2));
        col = mix(col, gc, clamp(g.a, 0.0, 1.0) * uGunOn);
      }
    }
  }

  // light through smoke: beams fanning down from a window above the frame
  vec2 L = uLight + uPtr * vec2(0.025, 0.012);
  vec2 dl = (uv - L) * vec2(aspect, 1.0);
  float ang = atan(dl.x, -dl.y);
  float dist = length(dl);
  vec2 sp = uv * vec2(aspect, 1.0) * 0.9 + vec2(t * 0.011, t * 0.004) + uPtr * 0.012;
  float smoke = smoothstep(0.22, 0.85, texture(tNoise, sp * 0.45).r * 0.62 + texture(tNoise, sp * 1.1 + 0.37).g * 0.38);
  float shaft = 0.0;
  if (uShaft > 0.001) {
    float b1 = smoothstep(0.42, 0.86, texture(tNoise, vec2(ang * 0.85 + t * 0.0035, 0.37)).r);
    float b2 = smoothstep(0.30, 0.80, texture(tNoise, vec2(ang * 2.1 - t * 0.0025, 0.71)).g);
    float cone = 1.0 - smoothstep(0.15, 0.95, abs(ang + 0.32));
    shaft = b1 * (0.55 + 0.45 * b2) * cone * exp(-dist * 0.85) * (0.3 + 0.7 * smoke) * uShaft;
    col += uTint * (shaft * 0.55 + smoke * 0.018 * uShaft) * (1.0 - glassA * 0.8) * (1.0 - col * 0.5);
  }
  if (uSceneShaft > 0.001) col += texture(tShaft, uv).rgb * uSceneShaft * (1.0 - glassA * 0.8) * (1.0 - uFade);

  // dust in the air: three depths, the nearest out of focus; it lights up where a beam crosses it
  if (uDust > 0.001) {
    float dust = 0.0;
    for (int k = 0; k < 3; k++) {
      float fk = float(k);
      float scale = 6.0 + fk * 7.0;
      vec2 drift = vec2(t * (0.012 + fk * 0.004), -t * (0.007 + fk * 0.003));
      vec2 p = (uv * vec2(aspect, 1.0) + uPtr * (0.022 - fk * 0.008) + drift) * scale;
      vec2 cell = floor(p);
      vec2 f = fract(p);
      vec4 hh = hash42(cell + fk * 31.7);
      if (hh.w < 0.5) continue;
      vec2 cc = 0.25 + 0.5 * hh.xy + 0.1 * vec2(sin(t * (0.25 + hh.z * 0.4) + hh.x * 6.28), cos(t * (0.2 + hh.y * 0.3) + hh.z * 6.28));
      float rad = (k == 0 ? 0.16 : (k == 1 ? 0.07 : 0.045)) * (0.6 + 0.6 * hh.z);
      float edge = k == 0 ? 0.85 : 0.45;
      float m = 1.0 - smoothstep(rad * (1.0 - edge), rad, length(f - cc));
      dust += m * (0.65 + 0.35 * sin(t * (0.8 + hh.y * 1.6) + hh.x * 30.0)) * (k == 0 ? 0.3 : 1.0);
    }
    col += uTint * dust * (0.035 + shaft * 2.6) * uDust * (1.0 - glassA * 0.85);
  }

  // the anamorphic streak of the intro's light sweep
  if (uStreak.z > 0.001) {
    vec2 s = (uv - uStreak.xy) * vec2(aspect, 1.0);
    float line = exp(-abs(s.y) * 260.0) * exp(-abs(s.x) * 1.4);
    float core = exp(-(s.x * s.x * 30.0 + s.y * s.y * 900.0));
    col += vec3(0.78, 0.88, 1.0) * (line * 0.85 + core * 0.9) * uStreak.z;
  }

  // the grade: cooler shadows, warmer highlights, a little less colour, a soft S
  if (uGrade > 0.001) {
    vec3 g = clamp(col, 0.0, 1.0);
    float l = luma(g);
    g *= mix(vec3(0.9, 1.0, 1.1), vec3(1.07, 1.0, 0.9), smoothstep(0.08, 0.7, l));
    g = mix(vec3(l), g, 0.88);
    g = clamp((g - 0.018) / 0.982, 0.0, 1.0);
    g = mix(g, g * g * (3.0 - 2.0 * g), 0.4);
    col = mix(col, g, uGrade);
  }

  vec2 vq = (vUv - 0.5) * vec2(aspect / 1.5, 1.0);
  col *= mix(1.0, smoothstep(1.0, 0.28, length(vq) * 1.18), uVig * 0.85);

  float fr = floor(t * 24.0);
  col += (hash12(px + vec2(fr * 37.0, fr * 11.0)) - 0.5) * uGrain * (1.0 - 0.6 * luma(col));
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

// A tiling noise texture: r, g two smooth fields of their own; b a fine grain for the frost.
function makeNoise(size) {
  const data = new Uint8Array(size * size * 4);
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const field = (cells) => {
    const g = new Float32Array(cells * cells);
    for (let i = 0; i < g.length; i++) g[i] = rnd();
    return (x, y) => {
      const fx = (x / size) * cells;
      const fy = (y / size) * cells;
      const x0 = Math.floor(fx);
      const y0 = Math.floor(fy);
      const tx = fx - x0;
      const ty = fy - y0;
      const sx = tx * tx * (3 - 2 * tx);
      const sy = ty * ty * (3 - 2 * ty);
      const at = (i, j) => g[((j % cells + cells) % cells) * cells + ((i % cells + cells) % cells)];
      const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
      const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
      return a + (b - a) * sy;
    };
  };
  const fbm = (octaves) => {
    const list = octaves.map((c) => field(c));
    return (x, y) => {
      let s = 0;
      let w = 0.5;
      let tot = 0;
      for (const f of list) { s += f(x, y) * w; tot += w; w *= 0.5; }
      return s / tot;
    };
  };
  const a = fbm([4, 8, 16, 32]);
  const b = fbm([6, 12, 24, 48]);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const o = (y * size + x) * 4;
      data[o] = Math.round(a(x, y) * 255);
      data[o + 1] = Math.round(b(x, y) * 255);
      data[o + 2] = Math.round(rnd() * 255);
      data[o + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export function createMenuScene(engine, opts) {
  const o = opts || {};
  const renderer = engine.renderer;
  const canvas = renderer.domElement;
  const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const scene = {
    fx: { fade: 0, power: 1, push: 0, streakX: 0.5, streakY: 0.45, streakA: 0, glass: 1 },
    reduced: o.reduced !== undefined ? !!o.reduced : !!(mq && mq.matches),
    active: false,
    setScreen, setGlass, setGun, tilt, render, dispose,
  };
  if (mq && o.reduced === undefined && mq.addEventListener) mq.addEventListener('change', () => { scene.reduced = mq.matches; });

  const looks = engine.post && engine.post.looks;
  if (looks && !looks.film) looks.film = Object.assign({}, looks.plain || {}, FILM_LOOK);

  // ---- passes -------------------------------------------------------------------------------------------------
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mesh = new THREE.Mesh(geometry, null);
  mesh.frustumCulled = false;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mat = (frag, uniforms) => new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false,
  });
  const noise = makeNoise(256);
  const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat);
  black.needsUpdate = true;
  const down = mat(DOWN, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } });
  const blur = mat(BLUR, { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } });
  const shaftMat = mat(SHAFT, { tSrc: { value: null }, uLight: { value: new THREE.Vector2(0.78, 1.25) } });
  const glassRects = [];
  const glassB = [];
  for (let i = 0; i < MAX_GLASS; i++) { glassRects.push(new THREE.Vector4()); glassB.push(new THREE.Vector4()); }
  const U = {
    tScene: { value: null }, tBlur: { value: null }, tShaft: { value: black }, tNoise: { value: noise }, tGun: { value: black },
    uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uPtr: { value: new THREE.Vector2() },
    uGlass: { value: glassRects }, uGlassB: { value: glassB }, uGlassN: { value: 0 },
    uFade: { value: 0 }, uPower: { value: 1 }, uPush: { value: 0 }, uDefocus: { value: 0 }, uDarken: { value: 0 },
    uShaft: { value: 0 }, uSceneShaft: { value: 0 }, uDust: { value: 0 }, uGrain: { value: 0 }, uCA: { value: 0 },
    uVig: { value: 0 }, uGrade: { value: 0 }, uStreak: { value: new THREE.Vector3() },
    uLight: { value: new THREE.Vector2(0.78, 1.25) }, uTint: { value: new THREE.Vector3(TINT[0], TINT[1], TINT[2]) },
    uGunRect: { value: new THREE.Vector4() }, uGunOn: { value: 0 },
  };
  const finalMat = mat(FINAL, U);

  let fbTex = null;
  let rtQ = null;
  let rtT = null;
  let rtB = null;
  let rtS = null;
  let bufW = 0;
  let bufH = 0;
  const size = new THREE.Vector2();
  function targets() {
    renderer.getDrawingBufferSize(size);
    const w = Math.max(1, size.x | 0);
    const h = Math.max(1, size.y | 0);
    if (w === bufW && h === bufH && fbTex) return;
    freeTargets();
    bufW = w;
    bufH = h;
    fbTex = new THREE.FramebufferTexture(w, h);
    fbTex.minFilter = fbTex.magFilter = THREE.LinearFilter;
    fbTex.generateMipmaps = false;
    const qw = Math.max(1, Math.ceil(w / 4));
    const qh = Math.max(1, Math.ceil(h / 4));
    const rt = () => {
      const r = new THREE.WebGLRenderTarget(qw, qh, { depthBuffer: false, stencilBuffer: false, type: THREE.UnsignedByteType });
      r.texture.minFilter = r.texture.magFilter = THREE.LinearFilter;
      r.texture.generateMipmaps = false;
      return r;
    };
    rtQ = rt(); rtT = rt(); rtB = rt(); rtS = rt();
  }
  function freeTargets() {
    for (const t of [fbTex, rtQ, rtT, rtB, rtS]) if (t) t.dispose();
    fbTex = rtQ = rtT = rtB = rtS = null;
    bufW = bufH = 0;
  }
  const onRestored = () => freeTargets();
  canvas.addEventListener('webglcontextrestored', onRestored);

  // ---- what the menu tells us ---------------------------------------------------------------------------------
  let screen = '';
  let preset = PRESETS.film;
  const live = { shaft: 0, dust: 0, grade: 0, ca: 0, vig: 0, grain: 0, defocus: 0, darken: 0, sceneShaft: 0 };
  let glassList = [];
  let gunTex = null;
  let gunRect = null;
  let gunOn = 0;
  function setScreen(name) {
    const was = screen;
    screen = name || '';
    preset = PRESETS[SCREEN_PRESET[screen] || 'film'];
    if (!was && screen) Object.assign(live, preset);       // no easing in from nothing
  }
  function setGlass(list) { glassList = Array.isArray(list) ? list : []; }
  function setGun(texture, rect) {
    gunTex = texture || null;
    gunRect = texture ? rect : null;
  }

  // ---- the pointer --------------------------------------------------------------------------------------------
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0 };
  const onMove = (e) => {
    const w = pageW() || 1;
    const h = pageH() || 1;
    ptr.tx = Math.max(-1, Math.min(1, (pointX(e) / w) * 2 - 1));
    ptr.ty = Math.max(-1, Math.min(1, (pointY(e) / h) * 2 - 1));
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  // The pointer's lean, a slow breath and the intro's push, on a camera the feed has just aimed.
  function tilt(camera) {
    if (!scene.active || !TILT[screen] || !camera) return;
    const k = scene.reduced ? 0 : 1;
    const t = performance.now() / 1000;
    camera.rotation.y -= (ptr.x * 0.03 + Math.sin(t * 0.31) * 0.004) * k;
    camera.rotation.x -= (ptr.y * 0.018 + Math.sin(t * 0.23 + 1.3) * 0.003) * k;
    const push = scene.reduced ? 0 : scene.fx.push;
    if (push > 0.001) {
      camera.fov = Math.min(150, camera.fov * (1 + 0.22 * push));
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  }

  // ---- a frame ------------------------------------------------------------------------------------------------
  let lastDraw = 0;
  function render(dt) {
    scene.active = !!screen;
    if (!screen) return;
    const now = performance.now();
    const step = Math.min(0.1, Math.max(0, (now - (lastDraw || now)) / 1000));
    lastDraw = now;
    if (renderer.getContext().isContextLost()) return;
    targets();

    // ease toward the screen's preset; the pointer follows on a soft spring
    const ease = 1 - Math.exp(-step * 5);
    for (const key of Object.keys(live)) live[key] += (preset[key] - live[key]) * ease;
    const reduced = scene.reduced;
    if (reduced) { ptr.x = ptr.y = 0; } else {
      const kk = 1 - Math.exp(-step * 3.2);
      ptr.x += (ptr.tx - ptr.x) * kk;
      ptr.y += (ptr.ty - ptr.y) * kk;
    }

    const fx = scene.fx;
    const autoClear = renderer.autoClear;
    renderer.autoClear = false;
    const prev = renderer.getRenderTarget();
    renderer.setRenderTarget(null);
    renderer.copyFramebufferToTexture(fbTex);

    // the quarter-size picture, blurred for the glass and the defocus
    const qw = rtQ.width;
    const qh = rtQ.height;
    down.uniforms.tSrc.value = fbTex;
    down.uniforms.uTexel.value.set(1 / bufW, 1 / bufH);
    draw(down, rtQ);
    blur.uniforms.tSrc.value = rtQ.texture;
    blur.uniforms.uDir.value.set(1.6 / qw, 0);
    draw(blur, rtT);
    blur.uniforms.tSrc.value = rtT.texture;
    blur.uniforms.uDir.value.set(0, 1.6 / qh);
    draw(blur, rtB);
    const lowTier = engine.quality && engine.quality.name === 'low';
    const sceneShaft = lowTier ? 0 : live.sceneShaft;
    if (sceneShaft > 0.01) {
      shaftMat.uniforms.tSrc.value = rtQ.texture;
      shaftMat.uniforms.uLight.value.copy(U.uLight.value);
      draw(shaftMat, rtS);
    }

    // panels: CSS pixels to drawing-buffer pixels, y up
    const cw = canvas.clientWidth || bufW;
    const ch = canvas.clientHeight || bufH;
    const kx = bufW / cw;
    const ky = bufH / ch;
    const cr = boxOf(canvas);
    let n = 0;
    const ga = Math.max(0, Math.min(1, fx.glass));
    for (const g of glassList) {
      if (n >= MAX_GLASS) break;
      if (!g || !(g.w > 1) || !(g.h > 1)) continue;
      const x0 = (g.x - cr.left) * kx;
      const x1 = (g.x - cr.left + g.w) * kx;
      const y1 = bufH - (g.y - cr.top) * ky;
      const y0 = bufH - (g.y - cr.top + g.h) * ky;
      glassRects[n].set(x0, y0, x1, y1);
      glassB[n].set((g.r || 0) * kx, (g.a === undefined ? 1 : g.a) * ga, 1, 1);
      n++;
    }
    U.uGlassN.value = n;

    const wantGun = gunTex && gunRect ? 1 : 0;
    gunOn += (wantGun - gunOn) * (1 - Math.exp(-step * 10));
    if (gunTex && gunRect) {
      U.tGun.value = gunTex;
      U.uGunRect.value.set((gunRect.x - cr.left) * kx, bufH - (gunRect.y - cr.top + gunRect.h) * ky, gunRect.w * kx, gunRect.h * ky);
    } else if (gunOn < 0.01) U.tGun.value = black;
    U.uGunOn.value = gunTex ? gunOn : 0;

    U.tScene.value = fbTex;
    U.tBlur.value = rtB.texture;
    U.tShaft.value = sceneShaft > 0.01 ? rtS.texture : black;
    U.uRes.value.set(bufW, bufH);
    U.uTime.value = reduced ? 3.7 : now / 1000;
    U.uPtr.value.set(ptr.x, -ptr.y);
    U.uFade.value = fx.fade;
    U.uPower.value = fx.power;
    U.uPush.value = reduced ? 0 : fx.push;
    U.uDefocus.value = live.defocus;
    U.uDarken.value = live.darken;
    U.uShaft.value = live.shaft;
    U.uSceneShaft.value = sceneShaft;
    U.uDust.value = reduced || lowTier ? 0 : live.dust;
    U.uGrain.value = live.grain;
    U.uCA.value = lowTier ? 0 : live.ca;
    U.uVig.value = live.vig;
    U.uGrade.value = live.grade;
    U.uStreak.value.set(fx.streakX, 1 - fx.streakY, fx.streakA);
    U.uLight.value.set(0.8, 1.28);
    draw(finalMat, null);

    renderer.setRenderTarget(prev);
    renderer.autoClear = autoClear;
  }
  function draw(material, target) {
    mesh.material = material;
    renderer.setRenderTarget(target);
    renderer.render(mesh, cam);
  }

  function dispose() {
    window.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('webglcontextrestored', onRestored);
    freeTargets();
    for (const m of [down, blur, shaftMat, finalMat]) m.dispose();
    geometry.dispose();
    noise.dispose();
    black.dispose();
  }

  return scene;
}
