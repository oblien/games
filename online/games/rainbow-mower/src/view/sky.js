// Sky, sun, fog and the time of day: noon at the start, golden light from half-time, sunset with a rainbow for the Rush, dusk with
// fireflies in the results. OWNER: world. The only place that moves stage.sun and stage.sky.
import * as THREE from 'three';
import { themeOf } from './world/themes.js';
import { RUMBLE, FEUD } from '../tune.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };

/** 0 noon, 1 golden hour, 2 sunset, 3 dusk */
export function hourOf(f) {
  if (f.screen === 'results') return 3;
  if (f.screen === 'title') return 1.1;
  if (f.screen === 'lobby' || f.mode === 'lobby') return 0.45;
  if (f.mode === 'garden') return 2 * smooth((1 - f.left / Math.max(1, f.left + Math.max(0, f.t)) - 0.25) / 0.7);
  const len = f.left + Math.max(0, f.t), rush = f.mode === 'feud' ? FEUD.rushFor : RUMBLE.rushFor;
  if (f.t > 0 && f.left <= rush) return 2;
  return smooth((f.t / Math.max(1, len) - 0.46) / 0.1);
}

// Light of the later hours. Tints multiply everything the sun shines on, linear values. The lawn colours have to stay apart in all of them.
const HOURS = [
  { sun: [0.46, 0.78, 0.42], tint: [1, 1, 1], light: 2.25, ambient: 1.55, clouds: 0.16 },
  { sun: [-0.42, 0.62, 0.5], tint: [1.05, 0.97, 0.85], light: 2.3, ambient: 1.45, clouds: 0.1, top: ['#5b8fea', 0.6], horizon: ['#ffe2a6', 0.75], fog: ['#ffe9c0', 0.75], shine: '#ffdf9e' },
  { sun: [-0.86, 0.36, 0.36], tint: [1.07, 0.89, 0.79], light: 2.35, ambient: 1.3, clouds: 0.04, top: ['#5a49b4', 0.85], horizon: ['#ff9a5c', 0.9], fog: ['#ffb68c', 0.85], shine: '#ffb066' },
  { sun: [0.4, 0.7, 0.45], tint: [1.0, 0.96, 1.05], light: 1.7, ambient: 1.45, clouds: 0, top: ['#2c2874', 0.95], horizon: ['#c07ac0', 0.9], fog: ['#8f78bc', 0.85], shine: '#b9c4ff' },
];

const DOME_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.0);
  gl_Position = vec4(p.xy, p.w * 0.99999, p.w);
}
`;
const DOME_FRAG = /* glsl */ `
uniform vec3 uTop, uHorizon, uShine, uSun;
uniform float uTime, uStars, uBow;
varying vec3 vDir;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 hue(float h) { return clamp(abs(fract(h + vec3(1.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0); }
void main() {
  vec3 d = normalize(vDir);
  float up = max(0.0, d.y);
  vec3 col = mix(uHorizon, uTop, smoothstep(0.0, 0.55, pow(up, 0.75)));
  float s = max(0.0, dot(d, uSun));
  col += uShine * (pow(s, 6.0) * 0.16 + pow(s, 60.0) * 0.35);
  col = mix(col, uShine * 1.25, smoothstep(0.9965, 0.9975, s));
  if (uBow > 0.003) { // the rainbow stands in the north
    float a = degrees(acos(clamp(dot(d, normalize(vec3(0.12, -0.2, -1.0))), -1.0, 1.0)));
    float t = (39.0 - a) / 7.5;
    if (t > 0.0 && t < 1.0) col = mix(col, hue(t * 0.78) * 1.05 + 0.08, uBow * 0.62 * smoothstep(0.0, 0.1, t) * smoothstep(1.0, 0.9, t) * smoothstep(-0.02, 0.1, d.y));
  }
  if (uStars > 0.01) {
    vec2 g = vec2(atan(d.x, d.z) * 34.0, d.y * 46.0), c = floor(g), f = fract(g) - 0.5;
    float h = hash(c);
    col += step(0.94, h) * smoothstep(0.16, 0.02, length(f)) * (0.6 + 0.4 * sin(uTime * 2.0 + h * 90.0)) * uStars * smoothstep(0.05, 0.3, up);
  }
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;
// Things in the air around the focus: fluff, petals, snow, embers, fireflies. One draw call, all motion in the shader.
const AIR_VERT = /* glsl */ `
attribute vec4 aSeed;
uniform float uTime, uSize, uFlies, uFall;
uniform vec2 uFocus;
uniform vec3 uWind;
varying float vAlpha;
varying float vSpin;
void main() {
  vec3 span = vec3(54.0, 9.0, 44.0);
  float t = uTime * (0.5 + aSeed.w * 0.6);
  vec3 p = aSeed.xyz * span;
  p.xz += uWind.xy * uWind.z * uTime * mix(1.1, 0.12, uFlies) + vec2(sin(t * 1.3 + aSeed.x * 40.0), cos(t * 1.1 + aSeed.z * 40.0)) * mix(0.6, 1.7, uFlies);
  p.y += -uTime * uFall * (0.6 + aSeed.w) + sin(t + aSeed.y * 30.0) * 0.4;
  p.xz = mod(p.xz - uFocus + span.xz * 0.5, span.xz) - span.xz * 0.5 + uFocus;
  p.y = mod(p.y, mix(span.y, 3.2, uFlies)) + 0.4;
  float fade = smoothstep(0.0, 1.2, p.y) * smoothstep(9.0, 7.0, p.y);
  vAlpha = mix(fade * 0.85, pow(max(0.0, sin(t * 2.2 + aSeed.w * 60.0)), 2.0), uFlies);
  vSpin = t * 2.0 + aSeed.x * 20.0;
  vec4 view = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uSize * (0.6 + 0.7 * aSeed.w) * mix(1.0, 1.9, uFlies) / -view.z;
}
`;
const AIR_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uFlies;
varying float vAlpha;
varying float vSpin;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float c = cos(vSpin), s = sin(vSpin);
  vec2 q = vec2(c * p.x + s * p.y, (c * p.y - s * p.x) * (1.2 + 0.8 * sin(vSpin * 0.7)));
  float leaf = 1.0 - smoothstep(0.55, 0.8, length(q)), fly = pow(max(0.0, 1.0 - length(p)), 2.2) * 1.4;
  float a = mix(leaf, fly, uFlies) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(uColor * mix(1.0, 1.3, uFlies), a);
  #include <colorspace_fragment>
}
`;
const AIR = { yard: ['#ffffff', 0.12, 40], park: ['#ffb7d5', 0.35, 46], golf: ['#ffffff', 0.1, 30], farm: ['#ffe08a', 0.18, 46], frost: ['#ffffff', 1.1, 120], volcano: ['#ffa040', -0.5, 80] };

/** @param {import('./index.js').Stage3D} stage @returns {import('./index.js').Part} */
export function createSky(stage) {
  const { scene, gfx, uniforms, sun, sky, camera } = stage;
  const own = { uTop: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uShine: { value: new THREE.Color() }, uStars: { value: 0 }, uBow: { value: 0 }, uSun: uniforms.uSun, uTime: uniforms.uTime };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.ShaderMaterial({ name: 'Sky', uniforms: own, vertexShader: DOME_VERT, fragmentShader: DOME_FRAG, side: THREE.BackSide, depthWrite: false }));
  dome.frustumCulled = false;
  dome.renderOrder = 4;
  const seeds = new Float32Array(160 * 4).map((_, i) => ((i * 0.754877666 + Math.floor(i / 4) * 0.56984) % 1 + 1) % 1);
  const airGeo = new THREE.BufferGeometry();
  airGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(160 * 3), 3));
  airGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  const airUniforms = { uTime: uniforms.uTime, uFocus: uniforms.uFocus, uWind: uniforms.uWind, uSize: { value: 300 }, uFlies: { value: 0 }, uFall: { value: 0.2 }, uColor: { value: new THREE.Color('#ffffff') } };
  const air = new THREE.Points(airGeo, new THREE.ShaderMaterial({ name: 'Air', uniforms: airUniforms, vertexShader: AIR_VERT, fragmentShader: AIR_FRAG, transparent: true, depthWrite: false }));
  air.frustumCulled = false;
  air.renderOrder = 20;
  scene.add(dome, air);
  scene.fog = new THREE.Fog('#cfeeff', 70, 230);

  let theme = themeOf(null), hour = -1, share = 1, storm = 0, stormy = false, bow = 0, arenaSize = 76;
  const c1 = new THREE.Color(), dir = new THREE.Vector3(), a = new THREE.Vector3(), warm = new THREE.Color('#ffd27a');
  const between = (list, get) => { const i = Math.min(2, Math.floor(hour)), k = hour - i; return [get(HOURS[i]), get(HOURS[i + 1]), k]; };
  const number = (key) => { const [p, q, k] = between(HOURS, (h) => h[key]); return p + (q - p) * k; };
  /** Colour of one hour: the theme's own at noon, pulled towards the common evening colours later. */
  const paint = (out, key, base) => {
    const at = (i) => { const c = new THREE.Color(base), e = HOURS[i][key]; return e ? c.lerp(c1.set(e[0]), e[1]) : c; };
    const i = Math.min(2, Math.floor(hour));
    return out.copy(at(i)).lerp(at(i + 1), hour - i);
  };
  function light() {
    const n = theme.noon, i = Math.min(2, Math.floor(hour)), k = hour - i, p = HOURS[i], q = HOURS[i + 1];
    dir.fromArray(p.sun).normalize().lerp(a.fromArray(q.sun).normalize(), k).normalize();
    uniforms.uSun.value.copy(dir);
    sun.position.copy(dir).multiplyScalar(50);
    const flat = Math.min(2.1, Math.hypot(dir.x, dir.z) / Math.max(0.2, dir.y));
    uniforms.uShift.value.set(-dir.x, -dir.z).normalize().multiplyScalar(flat);
    paint(own.uTop.value, 'top', n.top);
    paint(own.uHorizon.value, 'horizon', n.horizon);
    paint(uniforms.uFogColor.value, 'fog', n.fog);
    const shine = (h) => new THREE.Color(HOURS[h].shine ?? n.sun);
    own.uShine.value.copy(shine(i)).lerp(shine(i + 1), k);
    sun.color.copy(own.uShine.value).lerp(c1.set('#ffffff'), 0.25);
    sun.intensity = number('light');
    sky.intensity = number('ambient');
    const tint = uniforms.uTint.value.setRGB(p.tint[0] + (q.tint[0] - p.tint[0]) * k, p.tint[1] + (q.tint[1] - p.tint[1]) * k, p.tint[2] + (q.tint[2] - p.tint[2]) * k);
    tint.multiply(c1.set(n.tint));
    sky.color.set(n.sky).multiply(tint);
    sky.groundColor.set(n.earth).multiply(tint);
    uniforms.uSunColor.value.copy(sun.color);
    uniforms.uAmbient.value.copy(sky.color).multiplyScalar(0.7);
    uniforms.uDusk.value = clamp(hour - 1);
    uniforms.uEvening.value = clamp(hour - 2);
    uniforms.uClouds.value = number('clouds');
    own.uStars.value = clamp(hour - 2.2) * 1.2;
    const white = storm * 0.75; // blizzard: white walls close in
    uniforms.uFogColor.value.lerp(c1.set('#eef6fc'), white);
    const far = Math.max(150, arenaSize * 2.6);
    uniforms.uFog.value.set(THREE.MathUtils.lerp(far * 0.46, 16, storm * 0.8), THREE.MathUtils.lerp(far * 1.5, 62, storm * 0.8));
    scene.fog.color.copy(uniforms.uFogColor.value);
    scene.fog.near = uniforms.uFog.value.x;
    scene.fog.far = uniforms.uFog.value.y;
    gfx.renderer?.setClearColor(uniforms.uFogColor.value, 1);
  }
  return {
    arena(f) {
      theme = themeOf(f.arena);
      arenaSize = Math.max(f.arena.w, f.arena.h);
      hour = hourOf(f);
      bow = storm = 0;
      stormy = false;
      light();
    },
    frame(f) {
      const goal = hourOf(f), step = f.dt * (goal > 2 ? 0.42 : goal === 2 ? 0.5 : 0.25);
      const was = hour, before = storm;
      hour += clamp(goal - hour, -step * 3, step);
      storm += clamp((stormy ? 1 : 0) - storm, -f.dt * 0.7, f.dt * 0.8);
      if (hour !== was || storm !== before) light();
      const rush = hour > 1.6 && hour < 2.6 && f.mode !== 'garden' ? clamp((hour - 1.6) * 3) * clamp((2.6 - hour) * 3) : 0;
      bow += (Math.max(rush, f.screen === 'title' ? 0.75 : 0) - bow) * Math.min(1, f.dt * 2);
      own.uBow.value = bow;
      // The same rainbow as light on the grass, wandering slowly across the lawn.
      uniforms.uRainbow.value.set(Math.sin(f.time * 0.11) * 9, f.arena.h * 0.5 + 22, 50 + Math.sin(f.time * 0.17) * 9, bow * (f.screen === 'title' ? 0.25 : 0.34));
      uniforms.uWind.value.z = 1 + storm * 1.6;
      // The horizon is out of the picture while driving: no sky to draw then.
      camera.updateMatrixWorld();
      const down = Math.asin(clamp(-camera.getWorldDirection(a).y, -1, 1));
      dome.visible = down < THREE.MathUtils.degToRad(camera.fov / 2 + 6);
      const flies = clamp(hour - 2.1), kind = AIR[theme === themeOf(f.arena) ? f.arena.theme : 'yard'] ?? AIR.yard;
      airUniforms.uFlies.value = flies;
      airUniforms.uFall.value = kind[1] * (1 - flies) * (1 + storm);
      airUniforms.uColor.value.set(kind[0]).lerp(warm, flies);
      airUniforms.uSize.value = (gfx.height / (2 * Math.tan((camera.fov * Math.PI) / 360))) * gfx.pixelRatio * (kind === AIR.frost ? 0.2 : 0.24);
      airGeo.setDrawRange(0, Math.round((flies > 0.3 ? 110 : kind[2] * (1 + storm * 0.3)) * share));
    },
    event(e) {
      if (e.type === 'arena' && e.name === 'blizzard') stormy = e.state === 1;
    },
    quality: (q) => (share = q.name === 'low' ? 0.4 : 1),
    dispose() {
      for (const o of [dome, air]) (o.geometry.dispose(), o.material.dispose());
    },
  };
}
