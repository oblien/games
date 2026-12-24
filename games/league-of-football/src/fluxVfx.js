/**
 * V15 Zero-Allocation Shader-Driven League of Football VFX Engine.
 *
 * Pre-allocates ALL geometries, DynamicDrawUsage vertex buffers, ShaderMaterials,
 * scratch vectors, and dynamic PointLights ONCE at startup (ZERO per-frame allocations!).
 *
 * Subsystems:
 * 1. FluxRibbonPool     - Domain-warped FBM/ridged plasma trails (ball comets, active & NPC Flux streams)
 * 2. BurstSpherePool    - Fresnel ridged-FBM dissolve shells + quantized cel-shaded anime explosion domes
 * 3. LightningArcPool   - Branching jagged 3D electric lightning bolts radiating to turf on Shift+Hit
 * 4. StarburstPool      - Billboarded radial anime toon starburst impact flashes
 * 5. GroundDecalPool    - Procedural GLSL turf quads: SHOCKWAVE rings, electric ARC crackles, FBM DUSTRING puffs
 * 6. ImpactLightPool    - 2 pooled dynamic PointLights + damped harmonic CameraShake
 */
import * as THREE from 'three';

const RIBBON_SEGS = 24;
const LIGHTNING_SEGS = 10;

export const RibbonMode = {
  CAMERA: 0,
  UPRIGHT: 1,
};

// ---- Shared GLSL Utility Snippets (WebGL2/WebGL1 Three.js compatible, strictly ascending smoothstep edges!) ----
const GLSL_NOISE_COMMON = /* glsl */ `
float gfHash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float gfNoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = gfHash21(i);
  float b = gfHash21(i + vec2(1.0, 0.0));
  float c = gfHash21(i + vec2(0.0, 1.0));
  float d = gfHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float gfFbm2(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  for (int i = 0; i < 3; i++) {
    v += a * gfNoise2(p);
    p = p * 2.07 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}
float gfRidged2(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  for (int i = 0; i < 3; i++) {
    float n = 1.0 - abs(gfNoise2(p) * 2.0 - 1.0);
    v += a * n * n;
    p = p * 2.13 + vec2(11.3, 23.9);
    a *= 0.5;
  }
  return v;
}
vec3 gfCapHDR(vec3 c) {
  return c / (vec3(1.0) + c * 0.42);
}
`;

// ---- 1. Flux Ribbon Plasma & Upright Human-Contour Aurora Silk Shader ----
const RIBBON_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const RIBBON_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uOpacity;
uniform float uMode;
uniform vec3 uColorCore;
uniform vec3 uColorEdge;
varying vec2 vUv;
${GLSL_NOISE_COMMON}
void main() {
  // Domain-warped scrolling silk/plasma filament
  vec2 flowUv = vec2(vUv.x * 4.2 - uTime * 4.0, vUv.y * 2.6);
  float warp = gfFbm2(flowUv + vec2(0.0, uTime * 0.85));
  float ridge = gfRidged2(flowUv * 1.42 + vec2(warp * 1.55, -uTime * 1.25));

  // Sinusoidal head-to-tail taper so ribbon never looks like a flat plank
  float headFade = smoothstep(0.0, 0.13, vUv.x);
  float tailFade = 1.0 - smoothstep(0.24, 1.0, vUv.x);

  if (uMode > 0.5) {
    // RibbonMode.UPRIGHT: Smooth flowing human-contour Aurora Silk body wake!
    // vUv.y = 0 (ankles/lower legs) -> 0.52 (hips/torso fullness) -> 1.0 (shoulders/crown)
    float silkWave = (warp - 0.5) * 0.16 * (0.25 + vUv.x * 0.85);
    float vy = clamp(vUv.y + silkWave, 0.0, 1.0);
    // Organic human-contour vertical silhouette: narrower at ankles & crown, fullest along torso/hips
    float ankleTaper = smoothstep(0.02, 0.24, vy);
    float crownTaper = 1.0 - smoothstep(0.72, 0.98, vy);
    float torsoBody = ankleTaper * crownTaper;
    // Soft luminous vertical Fresnel-like contour rim + dual scrolling silk filaments
    float contourRim = (smoothstep(0.08, 0.28, vy) * (1.0 - smoothstep(0.30, 0.52, vy)))
                     + (smoothstep(0.56, 0.78, vy) * (1.0 - smoothstep(0.78, 0.95, vy)));
    float silkStrands = smoothstep(0.26, 0.88, gfFbm2(vec2(vUv.x * 5.2 - uTime * 5.0, vy * 4.4 + warp * 1.1)));
    float shape = torsoBody * headFade * tailFade;
    if (shape < 0.005) discard;

    vec3 col = mix(uColorEdge, uColorCore, clamp(silkStrands * 0.65 + ridge * 0.45 + contourRim * 0.40, 0.0, 1.0));
    col += vec3(0.96, 0.99, 1.0) * (contourRim * 0.42 + ridge * silkStrands * 0.45);
    col = gfCapHDR(col * (0.68 + ridge * 0.62));
    float alpha = shape * (0.32 + silkStrands * 0.44 + contourRim * 0.30) * uOpacity * 0.84;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
    return;
  }

  // RibbonMode.CAMERA: Sleek anatomical limb-flow & ball comet plasma ribbon
  float edgeDist = 1.0 - abs(vUv.y - 0.5) * 2.0;
  float edgeMask = smoothstep(0.02, 0.42, edgeDist);
  float coreMask = smoothstep(0.55, 0.96, edgeDist);
  float shape = edgeMask * headFade * tailFade;
  if (shape < 0.004) discard;

  vec3 col = mix(uColorEdge, uColorCore, clamp(coreMask * 0.85 + ridge * 0.45, 0.0, 1.0));
  col += vec3(0.95, 0.99, 1.0) * coreMask * (0.45 + ridge * 0.65);
  col = gfCapHDR(col * (0.72 + ridge * 0.78));

  float alpha = shape * (0.55 + ridge * 0.55) * uOpacity;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
}
`;

// ---- 2. Burst Sphere / Quantized Cel-Shaded Toon Explosion Shader ----
const BURST_VERT = /* glsl */ `
varying vec3 vNormalW;
varying vec3 vViewDirW;
varying vec3 vObjPos;
void main() {
  vObjPos = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vViewDirW = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const BURST_FRAG = /* glsl */ `
precision highp float;
uniform float uProgress;
uniform float uTime;
uniform float uToon;
uniform vec3 uColorInner;
uniform vec3 uColorMid;
uniform vec3 uColorOuter;
varying vec3 vNormalW;
varying vec3 vViewDirW;
varying vec3 vObjPos;
${GLSL_NOISE_COMMON}
void main() {
  vec3 nW = normalize(vNormalW);
  vec3 vW = normalize(vViewDirW);
  float fresnel = pow(1.0 - abs(dot(nW, vW)), 1.9);

  // Spherical UV for ridged FBM dissolve shell
  vec2 sphUv = vec2(atan(vObjPos.z, vObjPos.x) * 0.95, vObjPos.y * 2.2);
  float noise = gfRidged2(sphUv * 1.9 + vec2(uTime * 1.8, -uProgress * 2.6));
  float dissolveEdge = uProgress * 1.08;
  float shell = smoothstep(dissolveEdge - 0.16, dissolveEdge + 0.14, noise + fresnel * 0.55);
  float fade = 1.0 - smoothstep(0.62, 1.0, uProgress);

  if (shell * fade < 0.01) discard;

  vec3 col;
  float alpha;
  if (uToon > 0.5) {
    // Quantized cel-shaded anime electric explosion bands with sleeker Fresnel transparency
    // so characters inside high-impact collision blasts remain crisp & readable!
    float energy = clamp(fresnel * 0.78 + noise * 0.62 - uProgress * 0.35, 0.0, 1.0);
    float band = floor(energy * 3.999) / 3.0;
    vec3 c1 = mix(uColorOuter, uColorMid, smoothstep(0.16, 0.52, band));
    col = mix(c1, uColorInner, smoothstep(0.56, 0.92, band));
    // Crisp cel-shaded Fresnel shock rim highlight
    float rimSnap = smoothstep(0.62, 0.74, fresnel);
    col = mix(col, vec3(1.0, 1.0, 1.0), rimSnap * 0.76);
    float hardShell = smoothstep(dissolveEdge - 0.05, dissolveEdge + 0.06, noise + fresnel * 0.65);
    alpha = hardShell * fade * (0.48 + rimSnap * 0.34) * 0.76;
  } else {
    col = mix(uColorOuter, uColorMid, smoothstep(0.18, 0.65, fresnel + noise * 0.35));
    col = mix(col, uColorInner, smoothstep(0.52, 0.92, fresnel * 0.75 + noise * 0.45));
    col = gfCapHDR(col * 1.18);
    alpha = shell * fade * (0.32 + fresnel * 0.52) * 0.72;
  }

  gl_FragColor = vec4(gfCapHDR(col), clamp(alpha, 0.0, 1.0));
}
`;

// ---- 3. Jagged 3D Electric Lightning Bolt Shader ----
const LIGHTNING_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const LIGHTNING_FRAG = /* glsl */ `
precision highp float;
uniform float uAlpha;
uniform float uTime;
uniform vec3 uColorBolt;
varying vec2 vUv;
${GLSL_NOISE_COMMON}
void main() {
  float across = 1.0 - abs(vUv.y - 0.5) * 2.0;
  float core = smoothstep(0.50, 0.94, across);
  float glow = smoothstep(0.0, 0.65, across);
  float tipFade = smoothstep(0.0, 0.08, vUv.x) * (1.0 - smoothstep(0.75, 1.0, vUv.x));
  float flicker = 0.78 + 0.22 * step(0.35, fract(uTime * 28.0 + vUv.x * 3.7));
  vec3 col = mix(uColorBolt, vec3(1.0, 0.97, 0.86), core * 0.78);
  float a = glow * tipFade * flicker * uAlpha;
  if (a < 0.01) discard;
  col = gfCapHDR(col * (0.95 + core * 0.55));
  gl_FragColor = vec4(col, clamp(a, 0.0, 0.92));
}
`;

// ---- 3B. Fresnel-Feathered Electric Lightning Pillar Shader (No Flat-White Blowout!) ----
const LIGHTNING_PILLAR_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vViewDirW;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vViewDirW = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const LIGHTNING_PILLAR_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uOpacity;
uniform float uSeed;
uniform vec3 uColorCore;
uniform vec3 uColorEdge;
uniform vec3 uColorArc;
varying vec2 vUv;
${GLSL_NOISE_COMMON}
varying vec3 vNormalW;
varying vec3 vViewDirW;
void main() {
  // Smooth Fresnel edge dissolve so lightning pillars NEVER read as hard flat-white cylinders
  float ndv = abs(dot(normalize(vNormalW), normalize(vViewDirW)));
  float edgeFeather = pow(clamp(ndv, 0.0, 1.0), 1.85);
  float innerCore = pow(clamp(ndv, 0.0, 1.0), 4.2);

  // Vertical plasma striations + scrolling lightning veins
  float h = clamp(vUv.y, 0.0, 1.0);
  float vFade = smoothstep(0.0, 0.06, h) * (1.0 - smoothstep(0.84, 1.0, h));
  float veins = gfRidged2(vec2(vUv.x * 7.0 + uSeed, h * 5.2 - uTime * 7.5));
  float boltBand = smoothstep(0.46, 0.92, veins);
  float shimmer = 0.82 + 0.18 * sin(uTime * 34.0 + h * 18.0 + uSeed * 6.0);

  vec3 col = mix(uColorEdge, uColorCore, clamp(innerCore * 0.82 + boltBand * 0.45, 0.0, 1.0));
  col = mix(col, uColorArc, smoothstep(0.55, 0.92, veins) * (1.0 - innerCore) * 0.65);
  col = gfCapHDR(col * (0.72 + boltBand * 0.48 + innerCore * 0.35) * shimmer);

  float alpha = edgeFeather * vFade * (0.34 + boltBand * 0.44 + innerCore * 0.28) * uOpacity;
  if (alpha < 0.008) discard;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.78));
}
`;

// ---- 3C. Cheap Additive Pitch-Integrated Ult Glow Disc (Ties Abilities Into Turf Without Bloom) ----
const ULT_PITCH_GLOW_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const ULT_PITCH_GLOW_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uOpacity;
uniform vec3 uColorInner;
uniform vec3 uColorOuter;
varying vec2 vUv;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  float glow = exp(-r * r * 3.4) * (1.0 - smoothstep(0.74, 1.0, r));
  float ring = smoothstep(0.32, 0.56, r) * (1.0 - smoothstep(0.62, 0.94, r)) * 0.35;
  float pulse = 0.90 + 0.10 * sin(uTime * 10.0 - r * 7.0);
  vec3 col = mix(uColorOuter, uColorInner, exp(-r * r * 4.5));
  float alpha = (glow * 0.68 + ring) * pulse * uOpacity;
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.65));
}
`;

// ---- 4. Billboarded Radial Anime Toon Starburst Flash Shader ----
const STARBURST_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const STARBURST_FRAG = /* glsl */ `
precision highp float;
uniform float uProgress;
uniform float uSeed;
uniform vec3 uColorCore;
uniform vec3 uColorRay;
varying vec2 vUv;
${GLSL_NOISE_COMMON}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  float ang = atan(p.y, p.x) + uSeed;
  float spikes = 0.5 + 0.5 * cos(ang * 10.0) * 0.65 + 0.35 * cos(ang * 5.0 + 1.3);
  float rayRadius = mix(0.32, 0.98, spikes);
  // Crisp stepped anime toon starburst silhouette!
  float starMask = 1.0 - smoothstep(rayRadius - 0.08, rayRadius + 0.04, r);
  float coreFlash = 1.0 - smoothstep(0.18, 0.42, r);
  float ring = smoothstep(0.52, 0.64, r) * (1.0 - smoothstep(0.72, 0.86, r));
  float fade = 1.0 - smoothstep(0.35, 1.0, uProgress);
  vec3 col = mix(uColorRay, uColorCore, clamp(coreFlash * 0.75 + ring * 0.45, 0.0, 1.0));
  col = gfCapHDR(col * 1.08);
  float alpha = clamp((starMask * 0.78 + ring * 0.48) * fade, 0.0, 0.88);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, alpha);
}
`;

// ---- 6. V28 Helical Cryo-Vortex Tornado Funnel Shader (strictly ascending smoothstep edges!) ----
const VORTEX_VERT = /* glsl */ `
uniform float uTime;
uniform float uTwist;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec3 pos = position;
  float h = clamp(uv.y, 0.0, 1.0);
  float angle = h * uTwist - uTime * 5.2;
  float wobble = sin(h * 7.0 - uTime * 8.0) * (0.14 + h * 0.22);
  float cs = cos(angle);
  float sn = sin(angle);
  vec2 xz = vec2(pos.x * cs - pos.z * sn, pos.x * sn + pos.z * cs);
  pos.x = xz.x + wobble;
  pos.z = xz.y + cos(h * 6.0 - uTime * 7.2) * (0.12 + h * 0.18);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const VORTEX_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uOpacity;
uniform vec3 uColorInner;
uniform vec3 uColorOuter;
varying vec2 vUv;
${GLSL_NOISE_COMMON}
void main() {
  float h = clamp(vUv.y, 0.0, 1.0);
  vec2 swirlUv = vec2(vUv.x * 6.0 - uTime * 2.4 + h * 3.2, h * 4.5 - uTime * 1.9);
  float fbm = gfFbm2(swirlUv);
  float ridge = gfRidged2(swirlUv * 1.5 + vec2(fbm * 1.2, -uTime * 0.9));
  float bands = smoothstep(0.24, 0.86, ridge * 0.72 + fbm * 0.42);
  float vFade = smoothstep(0.0, 0.16, h) * (1.0 - smoothstep(0.76, 1.0, h));
  float alpha = bands * vFade * uOpacity;
  if (alpha < 0.008) discard;
  vec3 col = mix(uColorOuter, uColorInner, clamp(ridge * 0.78 + (1.0 - h) * 0.35, 0.0, 1.0));
  col += vec3(0.88, 0.98, 1.0) * smoothstep(0.68, 0.95, ridge) * 0.55;
  col = gfCapHDR(col * 1.15);
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.90));
}
`;

function createArcaneRuneTexture(style = 'cryo') {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  if (!g) return null;
  g.clearRect(0, 0, 512, 512);
  g.save();
  g.translate(256, 256);

  // Soft radiant magic glow backing
  const bg = g.createRadialGradient(0, 0, 18, 0, 0, 248);
  bg.addColorStop(0.0, 'rgba(255, 255, 255, 0.28)');
  bg.addColorStop(0.45, 'rgba(255, 255, 255, 0.10)');
  bg.addColorStop(0.84, 'rgba(255, 255, 255, 0.22)');
  bg.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
  g.fillStyle = bg;
  g.beginPath();
  g.arc(0, 0, 248, 0, Math.PI * 2);
  g.fill();

  const strokeCircle = (r, lw, alpha = 0.92) => {
    g.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    g.lineWidth = lw;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.stroke();
  };

  strokeCircle(238, 6.5, 0.96);
  strokeCircle(222, 2.5, 0.78);
  strokeCircle(186, 4.5, 0.92);
  strokeCircle(132, 3.0, 0.75);
  strokeCircle(66, 3.5, 0.88);

  // Outer perimeter arcane rune ticks & geometric glyphs (36 divisions)
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    g.save();
    g.rotate(a);
    const major = i % 3 === 0;
    g.strokeStyle = major ? 'rgba(255, 255, 255, 0.96)' : 'rgba(255, 255, 255, 0.62)';
    g.lineWidth = major ? 3.5 : 1.8;
    g.beginPath();
    g.moveTo(0, -188);
    g.lineTo(0, major ? -220 : -208);
    g.stroke();
    if (major) {
      // Tiny diamond/chevron arcane rune glyph between outer circles
      g.beginPath();
      g.moveTo(-7, -204);
      g.lineTo(0, -216);
      g.lineTo(7, -204);
      g.lineTo(0, -193);
      g.closePath();
      g.stroke();
    }
    g.restore();
  }

  // Distinct Sacred Geometry Star Polygon per Hero Spell Style
  const points = style === 'thunder' ? 8 : style === 'void' ? 3 : 6;
  const drawPoly = (sides, radius, rot, lw, alpha) => {
    g.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    g.lineWidth = lw;
    g.beginPath();
    for (let i = 0; i <= sides; i++) {
      const a = rot + (i / sides) * Math.PI * 2;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.stroke();
  };

  if (style === 'void') {
    drawPoly(3, 184, -Math.PI / 2, 4.5, 0.95);
    drawPoly(3, 184, Math.PI / 2, 4.5, 0.95);
    drawPoly(6, 130, 0, 2.8, 0.78);
    // Gravitational spiral arcs
    for (let k = 0; k < 6; k++) {
      g.save();
      g.rotate((k / 6) * Math.PI * 2);
      g.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      g.lineWidth = 3.0;
      g.beginPath();
      g.arc(38, 0, 86, -0.5, 1.35);
      g.stroke();
      g.restore();
    }
  } else if (style === 'thunder') {
    drawPoly(4, 184, 0, 4.5, 0.95);
    drawPoly(4, 184, Math.PI / 4, 4.5, 0.95);
    for (let k = 0; k < 8; k++) {
      g.save();
      g.rotate((k / 8) * Math.PI * 2);
      g.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(0, -68);
      g.lineTo(-10, -112);
      g.lineTo(10, -145);
      g.lineTo(0, -184);
      g.stroke();
      g.restore();
    }
  } else {
    // Cryo-Vortex hexagram + snowflake frost spokes
    drawPoly(3, 184, -Math.PI / 2, 4.2, 0.94);
    drawPoly(3, 184, Math.PI / 2, 4.2, 0.94);
    drawPoly(6, 184, 0, 2.6, 0.72);
    for (let k = 0; k < points; k++) {
      g.save();
      g.rotate((k / points) * Math.PI * 2);
      g.strokeStyle = 'rgba(255, 255, 255, 0.90)';
      g.lineWidth = 3.0;
      g.beginPath();
      g.moveTo(0, -66);
      g.lineTo(0, -184);
      g.moveTo(-14, -124);
      g.lineTo(0, -142);
      g.lineTo(14, -124);
      g.stroke();
      g.restore();
    }
  }

  // Cardinal glowing orb nodes
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    g.fillStyle = 'rgba(255, 255, 255, 0.95)';
    g.beginPath();
    g.arc(Math.cos(a) * 186, Math.sin(a) * 186, 7.5, 0, Math.PI * 2);
    g.fill();
  }

  g.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ---- 5. Procedural Ground Decals Shader (0=SHOCKWAVE, 1=ARC, 2=DUSTRING) ----
const DECAL_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const DECAL_FRAG = /* glsl */ `
precision highp float;
uniform float uProgress;
uniform float uKind;
uniform float uSeed;
uniform vec3 uColorA;
uniform vec3 uColorB;
varying vec2 vUv;
${GLSL_NOISE_COMMON}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  float ang = atan(p.y, p.x);
  float fade = 1.0 - smoothstep(0.45, 1.0, uProgress);

  vec3 col = uColorA;
  float alpha = 0.0;

  if (uKind < 0.5) {
    // 0: Expanding SDF SHOCKWAVE ring + crisp inner energy band
    float rad = mix(0.16, 0.90, uProgress);
    float ringDist = abs(r - rad);
    float ringMain = 1.0 - smoothstep(0.03, 0.12, ringDist);
    float ringTrail = 1.0 - smoothstep(0.05, 0.22, abs(r - rad * 0.78));
    float ripple = gfRidged2(vec2(ang * 3.0 + uSeed, r * 6.0 - uProgress * 4.0));
    col = mix(uColorB, uColorA, clamp(ringMain + ripple * 0.35, 0.0, 1.0));
    col += vec3(0.95, 0.99, 1.0) * ringMain * 0.55;
    alpha = (ringMain * 0.88 + ringTrail * 0.38 * ripple) * fade;
  } else if (uKind < 1.5) {
    // 1: Branching electric ARC turf crackles / electric burn decal
    float branches = gfRidged2(vec2(ang * 4.5 + uSeed, r * 5.2 - uProgress * 2.2));
    float crackle = smoothstep(0.56, 0.88, branches);
    float radialMask = smoothstep(0.06, 0.22, r) * (1.0 - smoothstep(0.65, 0.98, r));
    float centerGlow = 1.0 - smoothstep(0.0, 0.42, r);
    col = mix(uColorB, uColorA, crackle);
    col += vec3(1.0) * smoothstep(0.76, 0.94, branches) * 0.75;
    alpha = (crackle * radialMask * 0.95 + centerGlow * 0.42) * fade;
  } else {
    // 2: Soft FBM DUSTRING cleat/landing turf puff
    float rad = mix(0.22, 0.86, uProgress);
    float puffNoise = gfFbm2(vec2(ang * 2.4 + uSeed, r * 3.8 - uProgress * 1.8));
    float ringMask = 1.0 - smoothstep(0.06, 0.34, abs(r - rad));
    col = mix(uColorB, uColorA, puffNoise);
    alpha = ringMask * smoothstep(0.22, 0.78, puffNoise) * fade * 0.72;
  }

  if (alpha < 0.008) discard;
  gl_FragColor = vec4(gfCapHDR(col), clamp(alpha, 0.0, 1.0));
}
`;

export const FLUX_VFX_SHADERS = {
  RIBBON_VERT,
  RIBBON_FRAG,
  BURST_VERT,
  BURST_FRAG,
  LIGHTNING_VERT,
  LIGHTNING_FRAG,
  STARBURST_VERT,
  STARBURST_FRAG,
  DECAL_VERT,
  DECAL_FRAG,
};

// Pre-allocated scratch vectors (zero per-frame GC!)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _vSide = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vBase = new THREE.Vector3();
const _vEnd = new THREE.Vector3();
const _vLaunch = new THREE.Vector3();
const _vRight = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);

function buildRibbonGeometry(segs) {
  const geom = new THREE.BufferGeometry();
  const pos = new Float32Array(segs * 2 * 3);
  const uvs = new Float32Array(segs * 2 * 2);
  const indices = [];
  for (let i = 0; i < segs; i++) {
    const u = i / (segs - 1);
    uvs[i * 4] = u;
    uvs[i * 4 + 1] = 0;
    uvs[i * 4 + 2] = u;
    uvs[i * 4 + 3] = 1;
    if (i < segs - 1) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }
  const posAttr = new THREE.BufferAttribute(pos, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  geom.setAttribute('position', posAttr);
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  return geom;
}

export class FluxVfxManager {
  constructor(scene, { lowMem = false } = {}) {
    this.scene = scene;
    this.lowMem = !!lowMem;
    this.time = 0;
    this.electricExplosionCount = 0;
    this.directionalKickCount = 0;
    this._seedCounter = 1;

    // 1. Pooled Plasma & Anatomical Human-Flow Aurora Silk Ribbons (10 pre-allocated zero-GC slots):
    //    0 = Ball primary comet core, 1 = Ball outer silk comet layer (Flux shots),
    //    2..5 = Active runner 4 anatomical limb-flow ribbons (LeftHand, RightHand, LeftFoot, RightFoot),
    //    6 = Active runner upright flowing human-contour Aurora Silk body wake (RibbonMode.UPRIGHT),
    //    7..9 = NPC Flux boost upright human-contour Aurora Silk body wakes (RibbonMode.UPRIGHT).
    this.ribbons = [];
    const ribbonCount = 10;
    for (let idx = 0; idx < ribbonCount; idx++) {
      const geom = buildRibbonGeometry(RIBBON_SEGS);
      const isUprightDefault = idx >= 6;
      const mat = new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERT,
        fragmentShader: RIBBON_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uMode: { value: isUprightDefault ? RibbonMode.UPRIGHT : RibbonMode.CAMERA },
          uColorCore: { value: new THREE.Color('#80f4ff') },
          uColorEdge: { value: new THREE.Color('#1678ff') },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.name = idx >= 2 && idx <= 6 ? `FluxAnatomicalRibbon_${idx}` : `FluxPlasmaRibbon_${idx}`;
      mesh.frustumCulled = false;
      mesh.visible = false;
      scene.add(mesh);
      const pts = [];
      for (let j = 0; j < RIBBON_SEGS; j++) pts.push(new THREE.Vector3());
      this.ribbons.push({
        idx,
        mesh,
        geom,
        mat,
        pts,
        activeCount: 0,
        ownerId: null,
        width: isUprightDefault ? 0.62 : 0.14,
        mode: isUprightDefault ? RibbonMode.UPRIGHT : RibbonMode.CAMERA,
        sampleAcc: 0,
        decayAcc: 0,
        phaseOff: (idx % 2) * Math.PI,
      });
    }

    // 2. Pooled Burst Spheres (Fresnel plasma + quantized cel-shaded anime toon explosion domes)
    const sphereGeom = new THREE.IcosahedronGeometry(1, lowMem ? 2 : 3);
    this.burstSpheres = [];
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.ShaderMaterial({
        vertexShader: BURST_VERT,
        fragmentShader: BURST_FRAG,
        uniforms: {
          uProgress: { value: 0 },
          uTime: { value: 0 },
          uToon: { value: 0 },
          uColorInner: { value: new THREE.Color('#ffffff') },
          uColorMid: { value: new THREE.Color('#38ebff') },
          uColorOuter: { value: new THREE.Color('#1c6bff') },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(sphereGeom, mat);
      mesh.name = `FluxBurstSphere_${i}`;
      mesh.visible = false;
      mesh.frustumCulled = false;
      scene.add(mesh);
      this.burstSpheres.push({
        mesh,
        mat,
        active: false,
        age: 0,
        life: 0.4,
        startScale: 0.35,
        endScale: 2.2,
      });
    }
    this._burstCursor = 0;

    // 3. Pooled Jagged 3D Electric Lightning Bolts (16 pre-allocated dynamic polyline ribbons)
    this.lightningArcs = [];
    for (let i = 0; i < 16; i++) {
      const geom = buildRibbonGeometry(LIGHTNING_SEGS);
      const mat = new THREE.ShaderMaterial({
        vertexShader: LIGHTNING_VERT,
        fragmentShader: LIGHTNING_FRAG,
        uniforms: {
          uAlpha: { value: 0 },
          uTime: { value: 0 },
          uColorBolt: { value: new THREE.Color('#42ecff') },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.name = `FluxLightningArc_${i}`;
      mesh.visible = false;
      mesh.frustumCulled = false;
      scene.add(mesh);
      const pts = [];
      const jitter = [];
      for (let j = 0; j < LIGHTNING_SEGS; j++) {
        pts.push(new THREE.Vector3());
        jitter.push(new THREE.Vector3());
      }
      this.lightningArcs.push({
        mesh,
        geom,
        mat,
        pts,
        jitter,
        startPos: new THREE.Vector3(),
        endPos: new THREE.Vector3(),
        active: false,
        age: 0,
        life: 0.32,
        width: 0.075,
        seed: i * 1.7 + 0.3,
      });
    }
    this._arcCursor = 0;

    // 4. Pooled Billboarded Radial Anime Toon Starburst Flashes (6 slots)
    const starGeom = new THREE.PlaneGeometry(1, 1);
    this.starbursts = [];
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.ShaderMaterial({
        vertexShader: STARBURST_VERT,
        fragmentShader: STARBURST_FRAG,
        uniforms: {
          uProgress: { value: 0 },
          uSeed: { value: i * 1.1 },
          uColorCore: { value: new THREE.Color('#ffffff') },
          uColorRay: { value: new THREE.Color('#42ecff') },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(starGeom, mat);
      mesh.name = `FluxStarburst_${i}`;
      mesh.visible = false;
      mesh.frustumCulled = false;
      scene.add(mesh);
      this.starbursts.push({
        mesh,
        mat,
        active: false,
        age: 0,
        life: 0.28,
        startScale: 0.6,
        endScale: 3.1,
      });
    }
    this._starCursor = 0;

    // 5. Pooled Procedural GLSL Ground Decals (16 slots: SHOCKWAVE / ARC / DUSTRING)
    const decalGeom = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.groundDecals = [];
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.ShaderMaterial({
        vertexShader: DECAL_VERT,
        fragmentShader: DECAL_FRAG,
        uniforms: {
          uProgress: { value: 0 },
          uKind: { value: 0 },
          uSeed: { value: i * 1.37 },
          uColorA: { value: new THREE.Color('#48ebff') },
          uColorB: { value: new THREE.Color('#1968ff') },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(decalGeom, mat);
      mesh.name = `FluxGroundDecal_${i}`;
      mesh.visible = false;
      mesh.frustumCulled = false;
      scene.add(mesh);
      this.groundDecals.push({
        mesh,
        mat,
        active: false,
        age: 0,
        life: 0.45,
        startScale: 0.8,
        endScale: 3.2,
      });
    }
    this._decalCursor = 0;

    // 6. Pooled Dynamic Impact PointLights (2 slots) + Pitch-Integrated Ult Light & Glow Sprite + CameraShake
    // Keep all pooled PointLights `visible = true` with `intensity = 0` when idle so Three.js's
    // `numPointLights` shader define NEVER changes mid-match (eliminates ult-burst shader recompile stutters!).
    this.impactLights = [];
    for (let i = 0; i < 2; i++) {
      const light = new THREE.PointLight('#42ecff', 0, 16, 1.5);
      light.visible = true;
      scene.add(light);
      this.impactLights.push({
        light,
        active: false,
        age: 0,
        life: 0.32,
        peakIntensity: 8.0,
      });
    }
    this._lightCursor = 0;

    // Dedicated wide-radius pitch-tinting PointLight + additive turf glow sprite for hero ultimates
    // (ties abilities directly into the grass & players without any post-processing bloom pass!)
    this._ultPitchLight = new THREE.PointLight('#ffd84d', 0, 26, 1.25);
    this._ultPitchLight.position.set(0, 3.2, 0);
    this._ultPitchLight.visible = true;
    scene.add(this._ultPitchLight);

    this._ultPitchGlowMat = new THREE.ShaderMaterial({
      vertexShader: ULT_PITCH_GLOW_VERT,
      fragmentShader: ULT_PITCH_GLOW_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uColorInner: { value: new THREE.Color('#ffd84d') },
        uColorOuter: { value: new THREE.Color('#ff8c1a') },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this._ultPitchGlowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(18.0, 18.0).rotateX(-Math.PI / 2),
      this._ultPitchGlowMat,
    );
    this._ultPitchGlowMesh.position.y = 0.042;
    this._ultPitchGlowMesh.visible = false;
    this._ultPitchGlowMesh.frustumCulled = false;
    this._ultPitchGlowMesh.renderOrder = 3;
    scene.add(this._ultPitchGlowMesh);

    // Pre-allocated scratch options for zero-alloc ribbon feeding on Safari/JSC
    this._ribScratch = {
      x: 0, y: 0, z: 0, ownerId: null,
      coreColor: '#88f8ff', edgeColor: '#1b64ff',
      width: 0.1, mode: RibbonMode.CAMERA, active: false, dt: 1 / 60,
    };
    // Pooled short pitch-tint pulse for tactical Hero Skills [F]/[R] (shares _ultPitchLight/_ultPitchGlowMesh!)
    this._skillPitchPulse = {
      active: false,
      age: 0,
      life: 0.85,
      x: 0,
      z: 0,
      innerCol: '#38ebff',
      outerCol: '#1b64ff',
      lightCol: '#38ebff',
      peakI: 15.0,
    };

    this.shake = {
      amp: 0,
      decay: 9.5,
      freq: 42.0,
      phase: 0,
      offset: new THREE.Vector3(),
    };

    // 7. V28 Small-Magic Dual-Hand Spell Orb + World-Space 3D Magic Spell Phenomena (pre-allocated, ZERO leaks!)
    this._runeTextures = {
      kira: createArcaneRuneTexture('cryo'),
      nova: createArcaneRuneTexture('void'),
      zane: createArcaneRuneTexture('thunder'),
    };
    this._initHandSpellOrb(scene);
    this._initMagicUltSpells(scene);
  }

  _initHandSpellOrb(scene) {
    // V29 Crisp Jewel-Like POV + 3P Hand Spell Orb (r = 0.095m, opacity <= 0.78. ZERO POV lens washout!)
    const group = new THREE.Group();
    group.name = 'V28HandSpellOrb';
    group.visible = false;
    group.renderOrder = 25;

    const coreMat = new THREE.MeshBasicMaterial({
      color: '#5ef6ff',
      transparent: true,
      opacity: 0.74,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.064, 2), coreMat);
    group.add(coreMesh);

    const haloMat = new THREE.MeshBasicMaterial({
      color: '#38ebff',
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const haloMesh = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), haloMat);
    group.add(haloMesh);

    const ringMat = new THREE.MeshBasicMaterial({
      color: '#8ffbff',
      transparent: true,
      opacity: 0.70,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.0085, 8, 28), ringMat);
    group.add(ringMesh);

    const runeMat = new THREE.MeshBasicMaterial({
      map: this._runeTextures.kira,
      color: '#5ef6ff',
      transparent: true,
      opacity: 0.64,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const runePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), runeMat);
    group.add(runePlane);

    const crystalMat = new THREE.MeshBasicMaterial({
      color: '#b8fcff',
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const crystals = [];
    const crystalGeom = new THREE.OctahedronGeometry(0.020, 0);
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(crystalGeom, crystalMat);
      group.add(m);
      crystals.push(m);
    }

    // Dynamic golden lightning bridge spanning directly between both fists for Zane!
    const arcGeom = buildRibbonGeometry(LIGHTNING_SEGS);
    const arcMat = new THREE.ShaderMaterial({
      vertexShader: LIGHTNING_VERT,
      fragmentShader: LIGHTNING_FRAG,
      uniforms: {
        uAlpha: { value: 0 },
        uTime: { value: 0 },
        uColorBolt: { value: new THREE.Color('#ffd84d') },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const handArcMesh = new THREE.Mesh(arcGeom, arcMat);
    handArcMesh.name = 'V28HandSpellArc';
    handArcMesh.visible = false;
    handArcMesh.frustumCulled = false;
    scene.add(handArcMesh);
    scene.add(group);

    this.handOrb = {
      group,
      coreMesh,
      coreMat,
      haloMesh,
      haloMat,
      ringMesh,
      ringMat,
      runePlane,
      runeMat,
      crystals,
      crystalMat,
      handArcMesh,
      arcGeom,
      arcMat,
      pts: Array.from({ length: LIGHTNING_SEGS }, () => new THREE.Vector3()),
      tmpFwd: new THREE.Vector3(),
      tmpUp: new THREE.Vector3(),
    };
  }

  updateHandSpellOrb({
    active = false,
    heroId = 'kira',
    leftHandPos = null,
    rightHandPos = null,
    fallbackPos = null,
    blend = 0,
    camera = null,
    firstPersonView = false,
  }) {
    const ho = this.handOrb;
    if (!ho) return;
    if (!active || blend <= 0.02) {
      ho.group.visible = false;
      ho.handArcMesh.visible = false;
      return;
    }

    ho.group.visible = true;
    const t = this.time;
    if (firstPersonView && camera) {
      // V29 POV Jewel-Like Framing: 0.58m forward, -0.20m below camera eye line -> center pitch view stays 100% clear!
      camera.getWorldDirection(ho.tmpFwd).normalize();
      ho.tmpUp.set(0, 1, 0).applyQuaternion(camera.quaternion).normalize();
      ho.group.position
        .copy(camera.position)
        .addScaledVector(ho.tmpFwd, 0.58)
        .addScaledVector(ho.tmpUp, -0.20);
    } else if (leftHandPos && rightHandPos) {
      ho.group.position.set(
        (leftHandPos.x + rightHandPos.x) * 0.5,
        (leftHandPos.y + rightHandPos.y) * 0.5 + 0.02,
        (leftHandPos.z + rightHandPos.z) * 0.5,
      );
    } else if (fallbackPos) {
      ho.group.position.copy(fallbackPos);
    }

    const baseSc = firstPersonView ? 0.56 + blend * 0.36 : 0.65 + blend * 0.45;
    const sc = baseSc * (0.95 + Math.sin(t * 14.0) * 0.05);
    ho.group.scale.setScalar(sc);

    if (heroId === 'nova') {
      // Jewel-like obsidian-violet Singularity sphere (opacity <= 0.78!)
      ho.coreMat.blending = THREE.NormalBlending;
      ho.coreMat.color.set('#070210');
      ho.coreMat.opacity = Math.min(0.78, 0.78 * blend);
      ho.haloMat.color.set('#d93bff');
      ho.haloMat.opacity = Math.min(0.46, 0.46 * blend);
      ho.ringMat.color.set('#ff3898');
      ho.ringMat.opacity = Math.min(0.74, 0.74 * blend);
      ho.runeMat.map = this._runeTextures.nova;
      ho.runeMat.color.set('#d93bff');
      ho.runeMat.opacity = Math.min(0.64, 0.64 * blend);
      for (const c of ho.crystals) c.visible = false;
      ho.handArcMesh.visible = false;
    } else if (heroId === 'zane') {
      // Crisp golden crystalline core + lightning bridge between both fists (opacity <= 0.78!)
      ho.coreMat.blending = THREE.AdditiveBlending;
      ho.coreMat.color.set('#fff3b0');
      ho.coreMat.opacity = Math.min(0.74, 0.74 * blend);
      ho.haloMat.color.set('#ffd84d');
      ho.haloMat.opacity = Math.min(0.42, 0.42 * blend);
      ho.ringMat.color.set('#2de6ff');
      ho.ringMat.opacity = Math.min(0.72, 0.72 * blend);
      ho.runeMat.map = this._runeTextures.zane;
      ho.runeMat.color.set('#ffd84d');
      ho.runeMat.opacity = Math.min(0.64, 0.64 * blend);
      for (const c of ho.crystals) c.visible = false;

      if (leftHandPos && rightHandPos && camera) {
        ho.handArcMesh.visible = true;
        ho.arcMat.uniforms.uTime.value = t;
        ho.arcMat.uniforms.uAlpha.value = Math.min(0.78, blend * 0.78);
        const posArr = ho.arcGeom.attributes.position.array;
        const camPos = camera.position;
        for (let j = 0; j < LIGHTNING_SEGS; j++) {
          const u = j / (LIGHTNING_SEGS - 1);
          const env = Math.sin(u * Math.PI);
          const jx = Math.sin(t * 42.0 + j * 2.7) * 0.032 * env;
          const jy = Math.cos(t * 37.0 + j * 3.1) * 0.032 * env;
          const jz = Math.sin(t * 48.0 + j * 1.9) * 0.032 * env;
          ho.pts[j].lerpVectors(leftHandPos, rightHandPos, u);
          ho.pts[j].x += jx;
          ho.pts[j].y += jy;
          ho.pts[j].z += jz;
        }
        for (let j = 0; j < LIGHTNING_SEGS; j++) {
          const p = ho.pts[j];
          const pNext = ho.pts[Math.min(j + 1, LIGHTNING_SEGS - 1)];
          const pPrev = ho.pts[Math.max(0, j - 1)];
          _vDir.subVectors(pNext, pPrev);
          if (_vDir.lengthSq() < 1e-6) _vDir.set(1, 0, 0);
          else _vDir.normalize();
          _vSide.subVectors(camPos, p).cross(_vDir);
          if (_vSide.lengthSq() < 1e-6) _vSide.set(0, 1, 0);
          else _vSide.normalize();
          const hw = 0.015 * (0.65 + 0.35 * Math.sin((j / (LIGHTNING_SEGS - 1)) * Math.PI));
          const base = j * 6;
          posArr[base] = p.x + _vSide.x * hw;
          posArr[base + 1] = p.y + _vSide.y * hw;
          posArr[base + 2] = p.z + _vSide.z * hw;
          posArr[base + 3] = p.x - _vSide.x * hw;
          posArr[base + 4] = p.y - _vSide.y * hw;
          posArr[base + 5] = p.z - _vSide.z * hw;
        }
        ho.arcGeom.attributes.position.needsUpdate = true;
      } else {
        ho.handArcMesh.visible = false;
      }
    } else {
      // KIRA: crisp jewel-like icy cyan crystal orb + thin orbiting rune ring (opacity <= 0.78!)
      ho.coreMat.blending = THREE.AdditiveBlending;
      ho.coreMat.color.set('#a8fbff');
      ho.coreMat.opacity = Math.min(0.74, 0.74 * blend);
      ho.haloMat.color.set('#38ebff');
      ho.haloMat.opacity = Math.min(0.38, 0.38 * blend);
      ho.ringMat.color.set('#5ef6ff');
      ho.ringMat.opacity = Math.min(0.72, 0.72 * blend);
      ho.runeMat.map = this._runeTextures.kira;
      ho.runeMat.color.set('#38ebff');
      ho.runeMat.opacity = Math.min(0.64, 0.64 * blend);
      ho.handArcMesh.visible = false;
      for (let i = 0; i < ho.crystals.length; i++) {
        const c = ho.crystals[i];
        c.visible = true;
        const ang = t * 5.2 + (i / ho.crystals.length) * Math.PI * 2;
        c.position.set(Math.cos(ang) * 0.105, Math.sin(ang * 1.5) * 0.036, Math.sin(ang) * 0.105);
        c.rotation.set(t * 4.0 + i, t * 5.2, i);
      }
    }

    ho.coreMesh.rotation.set(t * 2.4, t * 3.8, 0);
    ho.ringMesh.rotation.set(Math.PI * 0.36 + Math.sin(t * 3.0) * 0.25, t * 5.5, t * 2.2);
    if (camera) {
      ho.runePlane.quaternion.copy(camera.quaternion);
      ho.runePlane.rotateZ(t * 2.6);
    } else {
      ho.runePlane.rotation.z = t * 2.6;
    }
  }

  _initMagicUltSpells(scene) {
    // (A) KIRA #9. CRYO-VORTEX (7.5m Cyan Rune Circle + 12m 3-Shell Tornado + 24 Orbiting Frost Shards!)
    const kiraGroup = new THREE.Group();
    kiraGroup.name = 'V28SpellCryoVortex';
    kiraGroup.visible = false;
    const kiraRuneMat = new THREE.MeshBasicMaterial({
      map: this._runeTextures.kira,
      color: '#38ebff',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const kiraRune = new THREE.Mesh(new THREE.PlaneGeometry(15.0, 15.0).rotateX(-Math.PI / 2), kiraRuneMat);
    kiraRune.position.y = 0.055;
    kiraGroup.add(kiraRune);

    const tornadoPivot = new THREE.Group();
    kiraGroup.add(tornadoPivot);
    const tornadoShells = [
      { topR: 2.2, botR: 0.55, h: 12.0, inner: '#d6ffff', outer: '#38ebff', twist: 5.5, spin: 5.8, op: 0.72 },
      { topR: 3.6, botR: 1.15, h: 11.2, inner: '#6ef6ff', outer: '#1b64ff', twist: 4.2, spin: -4.2, op: 0.56 },
      { topR: 4.9, botR: 1.85, h: 9.8, inner: '#38ebff', outer: '#0e3ab8', twist: 3.1, spin: 2.9, op: 0.42 },
    ].map((cfg) => {
      const mat = new THREE.ShaderMaterial({
        vertexShader: VORTEX_VERT,
        fragmentShader: VORTEX_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uTwist: { value: cfg.twist },
          uOpacity: { value: 0 },
          uColorInner: { value: new THREE.Color(cfg.inner) },
          uColorOuter: { value: new THREE.Color(cfg.outer) },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(cfg.topR, cfg.botR, cfg.h, 28, 12, true), mat);
      mesh.position.y = cfg.h * 0.5;
      mesh.frustumCulled = false;
      tornadoPivot.add(mesh);
      return { mesh, mat, spin: cfg.spin, baseOp: cfg.op };
    });

    const tornadoRings = [
      { y: 2.0, r: 2.0, tube: 0.09 },
      { y: 5.5, r: 3.1, tube: 0.11 },
      { y: 9.2, r: 4.2, tube: 0.12 },
    ].map((rc) => {
      const mat = new THREE.MeshBasicMaterial({
        color: '#8cf9ff',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(rc.r, rc.tube, 8, 36).rotateX(Math.PI / 2), mat);
      mesh.position.y = rc.y;
      tornadoPivot.add(mesh);
      return { mesh, mat, baseY: rc.y };
    });

    // 24 Orbiting Cyan Frost Shards in 1 single InstancedMesh draw call!
    const shardMat = new THREE.MeshBasicMaterial({
      color: '#a8fbff',
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const shardCount = 24;
    const frostShards = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.28, 0), shardMat, shardCount);
    frostShards.frustumCulled = false;
    tornadoPivot.add(frostShards);
    scene.add(kiraGroup);

    // V29 TechArtist Motif (KIRA): Crescent fan of 6 glowing cyan crystalline Ice Lances / Spirit Blades!
    const lanceGroup = new THREE.Group();
    lanceGroup.name = 'V29KiraIceLances';
    lanceGroup.visible = false;
    const iceLances = [0, 1, 2, 3, 4, 5].map((idx) => {
      const g = new THREE.Group();
      const bladeMat = new THREE.MeshBasicMaterial({
        color: '#8cf9ff',
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.095, 1.35, 6).rotateX(Math.PI / 2), bladeMat);
      g.add(blade);
      const coreMat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const core = new THREE.Mesh(new THREE.ConeGeometry(0.042, 1.12, 5).rotateX(Math.PI / 2), coreMat);
      g.add(core);
      const tailMat = new THREE.MeshBasicMaterial({
        color: '#2de6ff',
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 1.95, 6).rotateX(-Math.PI / 2), tailMat);
      tail.position.z = -1.25;
      g.add(tail);
      lanceGroup.add(g);
      return {
        group: g,
        bladeMat,
        coreMat,
        tailMat,
        startPos: new THREE.Vector3(),
        targetPos: new THREE.Vector3(),
        launchAt: 0.25 + idx * 0.045,
        flightDur: 0.34,
        impacted: false,
      };
    });
    scene.add(lanceGroup);

    // (B) NOVA #7. VOID SINGULARITY (y=2.5m Black Hole + Accretion Torus + 3 Sky Rune Halos @ y=5,8,11.5m -> Supernova!)
    const novaGroup = new THREE.Group();
    novaGroup.name = 'V28SpellVoidSingularity';
    novaGroup.visible = false;

    const novaGroundMat = new THREE.MeshBasicMaterial({
      map: this._runeTextures.nova,
      color: '#c83bff',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const novaGroundRune = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 15.6).rotateX(-Math.PI / 2), novaGroundMat);
    novaGroundRune.position.y = 0.055;
    novaGroup.add(novaGroundRune);

    const singPivot = new THREE.Group();
    singPivot.position.y = 2.5;
    novaGroup.add(singPivot);

    const bhCoreMat = new THREE.MeshBasicMaterial({ color: '#05010a', transparent: true, opacity: 1, depthWrite: false });
    const bhCore = new THREE.Mesh(new THREE.SphereGeometry(1.05, 24, 18), bhCoreMat);
    singPivot.add(bhCore);

    const bhRimMat = new THREE.MeshBasicMaterial({
      color: '#e040ff',
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
    });
    const bhRim = new THREE.Mesh(new THREE.SphereGeometry(1.30, 24, 18), bhRimMat);
    singPivot.add(bhRim);

    const accretionMat = new THREE.MeshBasicMaterial({
      color: '#ff3898',
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const accretionTorus = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.22, 12, 44), accretionMat);
    accretionTorus.rotation.x = Math.PI * 0.38;
    singPivot.add(accretionTorus);

    const accretionOuterMat = new THREE.MeshBasicMaterial({
      color: '#9b3bff',
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const accretionOuter = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.11, 10, 44), accretionOuterMat);
    accretionOuter.rotation.x = Math.PI * 0.56;
    singPivot.add(accretionOuter);

    // 3 Vertical Concentric Sky Magic Halo Rings stacked above the Singularity (y = 5m, 8m, 11.5m!)
    const novaSkyHalos = [
      { y: 5.0, d: 6.8, spin: 1.4, col: '#ff38a8' },
      { y: 8.0, d: 9.4, spin: -1.1, col: '#c83bff' },
      { y: 11.5, d: 12.4, spin: 0.85, col: '#ff66cc' },
    ].map((hc) => {
      const mat = new THREE.MeshBasicMaterial({
        map: this._runeTextures.nova,
        color: hc.col,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(hc.d, hc.d).rotateX(-Math.PI / 2), mat);
      mesh.position.y = hc.y;
      mesh.frustumCulled = false;
      novaGroup.add(mesh);
      return { mesh, mat, spin: hc.spin };
    });
    scene.add(novaGroup);

    // V29 TechArtist Motif (NOVA): 7 Jagged Obsidian-Crimson Rock Spikes + Tall Crimson-Amber Flame Pillar Detonation!
    const spikeGroup = new THREE.Group();
    spikeGroup.name = 'V29NovaRockSpikes';
    spikeGroup.visible = false;
    const rockSpikes = [0, 1, 2, 3, 4, 5, 6].map((idx) => {
      const sg = new THREE.Group();
      const h = 1.45 + (idx / 6) * 1.85;
      const rad = 0.34 + (idx / 6) * 0.24;
      const bodyMat = new THREE.MeshBasicMaterial({
        color: '#120518',
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
      });
      const body = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 5), bodyMat);
      body.position.y = h * 0.45;
      sg.add(body);
      const glowMat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? '#ff2a6d' : '#d93bff',
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        wireframe: true,
      });
      const glow = new THREE.Mesh(new THREE.ConeGeometry(rad * 1.07, h * 1.03, 5), glowMat);
      glow.position.y = h * 0.45;
      sg.add(glow);
      const baseRingMat = new THREE.MeshBasicMaterial({
        color: '#ff3878',
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const baseRing = new THREE.Mesh(new THREE.RingGeometry(rad * 0.65, rad * 1.85, 16).rotateX(-Math.PI / 2), baseRingMat);
      baseRing.position.y = 0.06;
      sg.add(baseRing);
      spikeGroup.add(sg);
      return {
        group: sg,
        bodyMat,
        glowMat,
        baseRingMat,
        h,
        delay: 0.05 + idx * 0.075,
        tiltX: (idx % 2 === 0 ? 1 : -1) * 0.14,
        tiltZ: ((idx % 3) - 1) * 0.12,
      };
    });
    scene.add(spikeGroup);

    // Tall 13.5m Crimson-Amber Flame Pillar bursting out when the Void Singularity detonates!
    const flamePillarGroup = new THREE.Group();
    flamePillarGroup.name = 'V29NovaFlamePillar';
    flamePillarGroup.visible = false;
    const flameInnerMat = new THREE.ShaderMaterial({
      vertexShader: VORTEX_VERT,
      fragmentShader: VORTEX_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uTwist: { value: 3.6 },
        uOpacity: { value: 0 },
        uColorInner: { value: new THREE.Color('#ffd66b') },
        uColorOuter: { value: new THREE.Color('#ff3855') },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const flameInner = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 2.1, 13.5, 22, 10, true), flameInnerMat);
    flameInner.position.y = 6.75;
    flameInner.frustumCulled = false;
    flamePillarGroup.add(flameInner);

    const flameOuterMat = new THREE.ShaderMaterial({
      vertexShader: VORTEX_VERT,
      fragmentShader: VORTEX_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uTwist: { value: -2.8 },
        uOpacity: { value: 0 },
        uColorInner: { value: new THREE.Color('#ff5522') },
        uColorOuter: { value: new THREE.Color('#b81bff') },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const flameOuter = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 3.4, 12.2, 22, 10, true), flameOuterMat);
    flameOuter.position.y = 6.1;
    flameOuter.frustumCulled = false;
    flamePillarGroup.add(flameOuter);
    novaGroup.add(flamePillarGroup);

    // (C) ZANE #11. THUNDERSTRIKE TEMPEST (6.8m Gold Rune Circle + 2 Sky Halos @ y=13m,16m + 3 Sky-to-Turf Lightning Pillars!)
    const zaneGroup = new THREE.Group();
    zaneGroup.name = 'V28SpellThunderstrikeTempest';
    zaneGroup.visible = false;

    const zaneRuneMat = new THREE.MeshBasicMaterial({
      map: this._runeTextures.zane,
      color: '#ffd84d',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const zaneRune = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 13.6).rotateX(-Math.PI / 2), zaneRuneMat);
    zaneRune.position.y = 0.055;
    zaneGroup.add(zaneRune);

    const zaneSkyHalos = [
      { y: 13.0, d: 10.8, spin: 1.35, col: '#ffd84d' },
      { y: 16.0, d: 14.4, spin: -0.95, col: '#2de6ff' },
    ].map((hc) => {
      const mat = new THREE.MeshBasicMaterial({
        map: this._runeTextures.zane,
        color: hc.col,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(hc.d, hc.d).rotateX(-Math.PI / 2), mat);
      mesh.position.y = hc.y;
      mesh.frustumCulled = false;
      zaneGroup.add(mesh);
      return { mesh, mat, spin: hc.spin };
    });

    // 3 Towering 16m Sky-to-Turf Fresnel-Feathered Golden-Cyan Lightning Pillars (1 draw each, zero flat-white wall!)
    const pillarGeom = new THREE.CylinderGeometry(0.46, 0.78, 16.0, 16, 1, true);
    const zanePillars = [0, 1, 2].map((idx) => {
      const pGroup = new THREE.Group();
      pGroup.visible = false;
      const pillarMat = new THREE.ShaderMaterial({
        vertexShader: LIGHTNING_PILLAR_VERT,
        fragmentShader: LIGHTNING_PILLAR_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uSeed: { value: idx * 2.37 + 0.5 },
          uColorCore: { value: new THREE.Color('#ffe070') },
          uColorEdge: { value: new THREE.Color('#ff8e1c') },
          uColorArc: { value: new THREE.Color('#38e8ff') },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const pillarMesh = new THREE.Mesh(pillarGeom, pillarMat);
      pillarMesh.position.y = 8.0;
      pillarMesh.renderOrder = 4;
      pGroup.add(pillarMesh);

      const impactRingMat = new THREE.MeshBasicMaterial({
        color: '#ffbe38',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const impactRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 2.15, 32).rotateX(-Math.PI / 2), impactRingMat);
      impactRing.position.y = 0.065;
      pGroup.add(impactRing);

      zaneGroup.add(pGroup);
      return {
        group: pGroup,
        pillarMat,
        impactRing,
        impactRingMat,
        offsetX: 0,
        offsetZ: 0,
        delay: 0.06 + idx * 0.16,
        struck: false,
      };
    });
    scene.add(zaneGroup);

    this._dummyObj = new THREE.Object3D();
    this.ultSpells = {
      kira: {
        active: false,
        age: 0,
        life: 2.8,
        group: kiraGroup,
        rune: kiraRune,
        runeMat: kiraRuneMat,
        tornadoPivot,
        tornadoShells,
        tornadoRings,
        frostShards,
        shardMat,
        shardCount,
        lanceGroup,
        iceLances,
        center: new THREE.Vector3(),
      },
      nova: {
        active: false,
        age: 0,
        life: 2.2,
        detonateAt: 1.1,
        detonated: false,
        tetherAcc: 0,
        group: novaGroup,
        groundRune: novaGroundRune,
        groundMat: novaGroundMat,
        singPivot,
        bhCore,
        bhCoreMat,
        bhRim,
        bhRimMat,
        accretionTorus,
        accretionMat,
        accretionOuter,
        accretionOuterMat,
        skyHalos: novaSkyHalos,
        spikeGroup,
        rockSpikes,
        flamePillarGroup,
        flameInnerMat,
        flameOuterMat,
        center: new THREE.Vector3(),
      },
      zane: {
        active: false,
        age: 0,
        life: 2.6,
        chainAcc: 0,
        group: zaneGroup,
        rune: zaneRune,
        runeMat: zaneRuneMat,
        skyHalos: zaneSkyHalos,
        pillars: zanePillars,
        casterPos: new THREE.Vector3(),
        chainTargets: Array.from({ length: 6 }, () => new THREE.Vector3()),
        chainTargetCount: 0,
        center: new THREE.Vector3(),
      },
    };
  }

  /**
   * V29 Spawn Giant World-Space Small-Magic + TechArtist Hero Ultimate Phenomenon:
   * - ALWAYS spawns 5.2m AHEAD of caster along aim (or on ball if within 12m ahead, min 3.8m clear of POV lens!)
   * - kira: CRYO-VORTEX (6 Crescent Crystalline Ice Lances 0.25s lock-on -> streak into 12m Tornado + 7.5m Cyan Rune Circle!)
   * - nova: VOID SINGULARITY (7 Directional Obsidian-Crimson Rock Spikes + Black Hole + 3 Sky Halos -> 1.1s Supernova + 13.5m Flame Pillar!)
   * - zane: THUNDERSTRIKE TEMPEST (Branching Golden Chain Lightning Zane->Ball->Rivals + 3 Sky-to-Turf 16m Pillars + 6.8m Gold Rune Circle!)
   */
  spawnHeroUltSpell(pos, { heroId = 'kira', dir = null, rivalPositions = null, ballPos = null } = {}) {
    const cx = pos?.x || 0;
    const cz = pos?.z || 0;
    const dx = dir && typeof dir.x === 'number' ? dir.x : 0;
    const dz = dir && typeof dir.z === 'number' ? dir.z : -1;
    const dLen = Math.hypot(dx, dz) || 1;
    const fx = dx / dLen;
    const fz = dz / dLen;
    const rx = -fz;
    const rz = fx;

    // V29 Fix POV Washout: Spawn 5.2m AHEAD along aim (or on ball if within 12m ahead), NEVER on top of POV camera lens!
    let targetX = cx + fx * 5.2;
    let targetZ = cz + fz * 5.2;
    if (ballPos && typeof ballPos.x === 'number' && typeof ballPos.z === 'number') {
      const bdx = ballPos.x - cx;
      const bdz = ballPos.z - cz;
      const bDist = Math.hypot(bdx, bdz);
      const bDot = bDist > 0.1 ? (bdx * fx + bdz * fz) / bDist : 0;
      if (bDist >= 3.8 && bDist <= 12.0 && bDot > 0.35) {
        targetX = ballPos.x;
        targetZ = ballPos.z;
      }
    }
    const spellX = Math.max(-17.0, Math.min(17.0, targetX));
    const spellZ = Math.max(-24.0, Math.min(24.0, targetZ));

    if (heroId === 'nova') {
      const sp = this.ultSpells.nova;
      sp.active = true;
      sp.age = 0;
      sp.detonated = false;
      sp.tetherAcc = 0;
      sp.center.set(spellX, 0, spellZ);
      sp.group.position.set(spellX, 0, spellZ);
      sp.group.visible = true;
      sp.singPivot.visible = true;
      sp.flamePillarGroup.visible = false;
      sp.spikeGroup.visible = true;
      // Array 7 Obsidian-Crimson Rock Spikes along a directional wave from Nova (+1.35m) to Singularity!
      const waveDx = spellX - cx;
      const waveDz = spellZ - cz;
      const waveLen = Math.hypot(waveDx, waveDz) || 5.2;
      const wfx = waveDx / waveLen;
      const wfz = waveDz / waveLen;
      const wrx = -wfz;
      const wrz = wfx;
      for (let i = 0; i < sp.rockSpikes.length; i++) {
        const rk = sp.rockSpikes[i];
        const frac = i / Math.max(1, sp.rockSpikes.length - 1);
        const distAlong = 1.35 + frac * Math.max(3.6, waveLen - 1.15);
        const zig = (i % 2 === 0 ? 1 : -1) * (0.28 + frac * 0.42);
        rk.group.position.set(
          Math.max(-17.8, Math.min(17.8, cx + wfx * distAlong + wrx * zig)),
          0,
          Math.max(-24.8, Math.min(24.8, cz + wfz * distAlong + wrz * zig)),
        );
        rk.group.scale.set(0.01, 0.01, 0.01);
        rk.group.visible = false;
      }
      this.spawnGroundDecal(sp.center, { kind: 'shockwave', colorA: '#d93bff', colorB: '#ff2a55', startScale: 1.2, endScale: 8.2, life: 0.72 });
      this.spawnImpactLight(sp.center, { color: '#d93bff', intensity: 14.0, life: 1.15 });
      this.triggerCameraShake(0.18);
      return;
    }

    if (heroId === 'zane') {
      const sp = this.ultSpells.zane;
      sp.active = true;
      sp.age = 0;
      sp.chainAcc = 0;
      sp.casterPos.set(cx, 1.25, cz);
      sp.center.set(spellX, 0, spellZ);
      sp.group.position.set(spellX, 0, spellZ);
      sp.group.visible = true;
      // Build Chain Lightning jump targets into pre-allocated scratch Vector3 slots (zero per-cast alloc!):
      let ctCount = 0;
      if (ballPos && typeof ballPos.x === 'number') {
        sp.chainTargets[ctCount++].set(ballPos.x, Math.max(0.35, ballPos.y || 0.35), ballPos.z);
      }
      if (Array.isArray(rivalPositions)) {
        const maxRivals = Math.min(3, rivalPositions.length);
        for (let i = 0; i < maxRivals && ctCount < sp.chainTargets.length; i++) {
          const rp = rivalPositions[i];
          sp.chainTargets[ctCount++].set(rp.x, 1.15, rp.z);
        }
      }
      if (ctCount < 2) {
        sp.chainTargets[ctCount++].set(spellX, 1.0, spellZ);
        if (ctCount < sp.chainTargets.length) {
          sp.chainTargets[ctCount++].set(spellX + rx * 2.6, 0.85, spellZ + rz * 2.6);
        }
      }
      sp.chainTargetCount = ctCount;
      const defaults = [
        [0, 0],
        [-rx * 2.9 + fx * 1.2, -rz * 2.9 + fz * 1.2],
        [rx * 2.9 + fx * 1.2, rz * 2.9 + fz * 1.2],
      ];
      for (let i = 0; i < sp.pillars.length; i++) {
        const pil = sp.pillars[i];
        pil.struck = false;
        pil.group.visible = false;
        if (Array.isArray(rivalPositions) && rivalPositions[i]) {
          pil.offsetX = Math.max(-6.4, Math.min(6.4, rivalPositions[i].x - spellX));
          pil.offsetZ = Math.max(-6.4, Math.min(6.4, rivalPositions[i].z - spellZ));
        } else {
          pil.offsetX = defaults[i][0];
          pil.offsetZ = defaults[i][1];
        }
        pil.group.position.set(pil.offsetX, 0, pil.offsetZ);
      }
      this.spawnGroundDecal(sp.center, { kind: 'arc', colorA: '#ffd84d', colorB: '#2de6ff', startScale: 1.0, endScale: 7.4, life: 0.85 });
      this.spawnImpactLight(sp.center, { color: '#ffd84d', intensity: 16.0, life: 0.75 });
      this.triggerCameraShake(0.24);
      return;
    }

    // KIRA #9. CRYO-VORTEX (5.2m ahead + 6 Crescent Fan Crystalline Ice Lances streaking into Tornado!)
    const sp = this.ultSpells.kira;
    sp.active = true;
    sp.age = 0;
    sp.center.set(spellX, 0, spellZ);
    sp.group.position.set(spellX, 0, spellZ);
    sp.tornadoPivot.position.set(0, 0, 0);
    sp.group.visible = true;
    sp.lanceGroup.visible = true;
    for (let i = 0; i < sp.iceLances.length; i++) {
      const ln = sp.iceLances[i];
      ln.impacted = false;
      // Crescent fan hovering behind/beside Kira's shoulders (arcing left-to-right above shoulder line, NEVER blocking POV center!)
      const u = (i / (sp.iceLances.length - 1)) * 2 - 1; // -1..+1
      const lat = u * 1.15;
      const back = -0.35 - (1 - Math.abs(u)) * 0.25;
      const h = 1.65 + (1 - u * u) * 0.62;
      ln.startPos.set(cx + fx * back + rx * lat, h, cz + fz * back + rz * lat);
      ln.targetPos.set(spellX + rx * (u * 0.85), 1.4 + (i % 3) * 1.15, spellZ + rz * (u * 0.85));
      ln.group.position.copy(ln.startPos);
      ln.group.lookAt(ln.targetPos);
      ln.group.visible = true;
    }
    this.spawnGroundDecal(sp.center, { kind: 'shockwave', colorA: '#8cf9ff', colorB: '#1b64ff', startScale: 1.0, endScale: 8.6, life: 0.85 });
    this.spawnGroundDecal(sp.center, { kind: 'dustring', colorA: '#d8ffff', colorB: '#38ebff', startScale: 1.4, endScale: 7.8, life: 0.95 });
    this.spawnImpactLight(sp.center, { color: '#38ebff', intensity: 14.0, life: 0.95 });
    this.triggerCameraShake(0.20);
  }

  getActiveUltSpellCount() {
    if (!this.ultSpells) return 0;
    let n = 0;
    if (this.ultSpells.kira.active) n++;
    if (this.ultSpells.nova.active) n++;
    if (this.ultSpells.zane.active) n++;
    return n;
  }

  _updateMagicUltSpells(dt) {
    if (!this.ultSpells) return;
    const t = this.time;

    // 1. KIRA. CRYO-VORTEX
    const k = this.ultSpells.kira;
    if (k.active) {
      k.age += dt;
      if (k.age >= k.life) {
        k.active = false;
        k.group.visible = false;
        k.lanceGroup.visible = false;
      } else {
        const u = k.age / k.life;
        const fadeIn = Math.min(1, k.age / 0.18);
        const fadeOut = u > 0.72 ? Math.max(0, 1 - (u - 0.72) / 0.28) : 1;
        const env = fadeIn * fadeOut;

        // V29 6 Crescent Crystalline Ice Lances: 0.25s lock-on hover -> streak forward into Cryo-Vortex Tornado!
        let anyLanceVisible = false;
        for (let i = 0; i < k.iceLances.length; i++) {
          const ln = k.iceLances[i];
          if (k.age < ln.launchAt) {
            anyLanceVisible = true;
            ln.group.visible = true;
            const hoverIn = Math.min(1, k.age / 0.12);
            const bob = Math.sin(t * 11.0 + i * 1.1) * 0.06;
            ln.group.position.set(ln.startPos.x, ln.startPos.y + bob, ln.startPos.z);
            ln.group.lookAt(ln.targetPos);
            ln.group.scale.setScalar(0.55 + hoverIn * 0.45);
            ln.bladeMat.opacity = 0.88 * hoverIn;
            ln.coreMat.opacity = 0.92 * hoverIn;
            ln.tailMat.opacity = 0.22 * hoverIn;
          } else {
            const fFrac = (k.age - ln.launchAt) / ln.flightDur;
            if (fFrac <= 1.0) {
              anyLanceVisible = true;
              ln.group.visible = true;
              const ease = fFrac * fFrac;
              ln.group.position.lerpVectors(ln.startPos, ln.targetPos, ease);
              ln.group.lookAt(ln.targetPos);
              ln.group.scale.set(1.0, 1.0, 1.0 + fFrac * 0.85);
              ln.bladeMat.opacity = 0.95;
              ln.coreMat.opacity = 1.0;
              ln.tailMat.opacity = 0.78;
            } else {
              ln.group.visible = false;
              if (!ln.impacted) {
                ln.impacted = true;
                this.spawnStarburst(ln.targetPos, { coreColor: '#ffffff', rayColor: '#5ef6ff', startScale: 0.35, endScale: 2.1, life: 0.24 });
              }
            }
          }
        }
        k.lanceGroup.visible = anyLanceVisible;

        k.rune.rotation.y += dt * 0.85;
        k.runeMat.opacity = 0.92 * env;
        const runeScale = 0.78 + Math.min(1, k.age / 0.28) * 0.22;
        k.rune.scale.setScalar(runeScale);

        const riseScaleY = Math.min(1, k.age / 0.26);
        k.tornadoPivot.scale.set(0.82 + riseScaleY * 0.18, Math.max(0.08, riseScaleY), 0.82 + riseScaleY * 0.18);

        for (const sh of k.tornadoShells) {
          sh.mesh.rotation.y += dt * sh.spin;
          sh.mat.uniforms.uTime.value = t;
          sh.mat.uniforms.uOpacity.value = sh.baseOp * env;
        }
        for (let i = 0; i < k.tornadoRings.length; i++) {
          const r = k.tornadoRings[i];
          r.mesh.position.y = ((r.baseY + k.age * 3.8) % 10.8) + 0.6;
          r.mesh.rotation.z = t * (3.2 - i * 0.6);
          r.mesh.rotation.x = Math.PI * 0.5 + Math.sin(t * 4.0 + i) * 0.14;
          r.mat.opacity = 0.62 * env;
        }
        k.shardMat.opacity = 0.92 * env;
        for (let i = 0; i < k.shardCount; i++) {
          const hFrac = ((i / k.shardCount) + k.age * 0.52) % 1.0;
          const y = 0.45 + hFrac * 11.2;
          const rad = 0.95 + hFrac * 3.85 + Math.sin(t * 6.0 + i) * 0.25;
          const ang = i * 1.15 + k.age * (5.6 - hFrac * 1.4);
          this._dummyObj.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
          this._dummyObj.rotation.set(t * 4.5 + i, t * 5.2 + i * 0.7, i);
          const sc = (0.75 + (i % 3) * 0.32) * env;
          this._dummyObj.scale.setScalar(sc);
          this._dummyObj.updateMatrix();
          k.frostShards.setMatrixAt(i, this._dummyObj.matrix);
        }
        k.frostShards.instanceMatrix.needsUpdate = true;
      }
    }

    // 2. NOVA. VOID SINGULARITY (0..1.1s Black Hole Pull -> 1.1..2.2s Supernova Blast!)
    const n = this.ultSpells.nova;
    if (n.active) {
      n.age += dt;
      if (n.age >= n.life) {
        n.active = false;
        n.group.visible = false;
        n.spikeGroup.visible = false;
        n.flamePillarGroup.visible = false;
      } else {
        const u = n.age / n.life;
        const fadeIn = Math.min(1, n.age / 0.15);
        const fadeOut = u > 0.72 ? Math.max(0, 1 - (u - 0.72) / 0.28) : 1;
        const env = fadeIn * fadeOut;

        // V29 7 Jagged Obsidian-Crimson Rock Spikes erupting sequentially from Nova toward Void Singularity!
        for (let i = 0; i < n.rockSpikes.length; i++) {
          const rk = n.rockSpikes[i];
          const sAge = n.age - rk.delay;
          if (sAge < 0) {
            rk.group.visible = false;
            continue;
          }
          rk.group.visible = true;
          const rise = Math.min(1, sAge / 0.16);
          const pop = 1 - Math.pow(1 - rise, 3);
          const sink = n.age > n.detonateAt + 0.25 ? Math.max(0, 1 - (n.age - (n.detonateAt + 0.25)) / 0.55) : 1;
          const sy = Math.max(0.01, pop * sink);
          rk.group.scale.set(0.65 + 0.35 * pop, sy, 0.65 + 0.35 * pop);
          rk.group.rotation.set(rk.tiltX, i * 0.9, rk.tiltZ);
          rk.bodyMat.opacity = 0.95 * sink;
          rk.glowMat.opacity = (0.72 + Math.sin(t * 16.0 + i) * 0.18) * sink;
          rk.baseRingMat.opacity = 0.68 * sink;
        }

        n.groundRune.rotation.y -= dt * 1.15;
        n.groundMat.opacity = 0.88 * env;

        for (const h of n.skyHalos) {
          h.mesh.rotation.y += dt * h.spin;
          h.mat.opacity = (n.age < n.detonateAt ? 0.86 : 0.65) * env;
        }

        if (n.age < n.detonateAt) {
          const pFrac = n.age / n.detonateAt;
          // Swell then implode right before Supernova detonation!
          const coreSc = pFrac > 0.84 ? Math.max(0.25, 1.35 * (1 - (pFrac - 0.84) / 0.16)) : 0.55 + pFrac * 0.82;
          n.singPivot.visible = true;
          n.singPivot.scale.setScalar(coreSc);
          n.accretionTorus.rotation.z += dt * 7.2;
          n.accretionOuter.rotation.z -= dt * 4.8;
          n.accretionMat.opacity = 0.92 * fadeIn;
          n.accretionOuterMat.opacity = 0.68 * fadeIn;

          // Crackling purple lightning tethers pulling inward into the hovering y=2.5m Singularity Core!
          n.tetherAcc += dt;
          if (n.tetherAcc >= 0.095) {
            n.tetherAcc = 0;
            const ang = this._nextSeed();
            const rad = 4.6 + (this._seedCounter % 4) * 0.85;
            _vBase.set(n.center.x + Math.cos(ang) * rad, 0.25 + (this._seedCounter % 3) * 0.4, n.center.z + Math.sin(ang) * rad);
            _vEnd.set(n.center.x, 2.5, n.center.z);
            this.spawnLightningBolt(_vBase, _vEnd, { color: '#d93bff', life: 0.20, width: 0.095 });
          }
        } else {
          if (!n.detonated) {
            n.detonated = true;
            n.singPivot.visible = false;
            n.flamePillarGroup.visible = true;
            _vBase.set(n.center.x, 2.2, n.center.z);
            this.spawnBurstSphere(_vBase, {
              innerColor: '#ffffff',
              midColor: '#ff2a85',
              outerColor: '#7a1bff',
              startScale: 0.65,
              endScale: 7.8,
              life: 0.68,
              toon: true,
            });
            this.spawnBurstSphere(_vBase, {
              innerColor: '#ff9632',
              midColor: '#d93bff',
              outerColor: '#260848',
              startScale: 1.0,
              endScale: 9.2,
              life: 0.82,
              toon: false,
            });
            this.spawnGroundDecal(n.center, { kind: 'shockwave', colorA: '#ff3898', colorB: '#9b3bff', startScale: 1.0, endScale: 9.6, life: 0.72 });
            this.spawnUltExplosion(_vBase, { heroId: 'nova', scale: 1.85 });
          }
          // V29 Tall Crimson-Amber Flame Pillar burst rising out of the Supernova detonation!
          const fAge = n.age - n.detonateAt;
          const fFrac = Math.min(1, fAge / 0.95);
          const fRise = Math.min(1, fAge / 0.14);
          const fFade = 1 - fFrac * fFrac;
          n.flamePillarGroup.visible = fFrac < 1;
          n.flamePillarGroup.scale.set(0.75 + fFrac * 0.55, Math.max(0.1, fRise), 0.75 + fFrac * 0.55);
          n.flameInnerMat.uniforms.uTime.value = t * 1.4;
          n.flameInnerMat.uniforms.uOpacity.value = 0.86 * fFade;
          n.flameOuterMat.uniforms.uTime.value = t * 1.2;
          n.flameOuterMat.uniforms.uOpacity.value = 0.64 * fFade;
        }
      }
    }

    // 3. ZANE. THUNDERSTRIKE TEMPEST (6.8m Gold Rune Circle + 2 Sky Halos + 3 Sky-to-Turf 16m Lightning Pillars!)
    const z = this.ultSpells.zane;
    if (z.active) {
      z.age += dt;
      if (z.age >= z.life) {
        z.active = false;
        z.group.visible = false;
      } else {
        const u = z.age / z.life;
        const fadeIn = Math.min(1, z.age / 0.14);
        const fadeOut = u > 0.74 ? Math.max(0, 1 - (u - 0.74) / 0.26) : 1;
        const env = fadeIn * fadeOut;

        z.rune.rotation.y += dt * 1.1;
        z.runeMat.opacity = 0.92 * env;

        for (const h of z.skyHalos) {
          h.mesh.rotation.y += dt * h.spin;
          h.mat.opacity = 0.88 * env;
        }

        // V29 TechArtist Motif (ZANE): Branching Golden Chain Lightning leaping Zane -> Ball -> Rivals!
        if (z.age < 1.35 && z.chainTargetCount > 0) {
          z.chainAcc += dt;
          if (z.chainAcc >= 0.14) {
            z.chainAcc = 0;
            let prevPt = z.casterPos;
            for (let c = 0; c < z.chainTargetCount; c++) {
              const nextPt = z.chainTargets[c];
              this.spawnLightningBolt(prevPt, nextPt, {
                color: c % 2 === 0 ? '#ffd84d' : '#fff0a8',
                life: 0.18,
                width: c === 0 ? 0.11 : 0.085,
              });
              // Secondary cyan-gold fork branch off each chain node!
              _vEnd.set(nextPt.x + Math.cos(t * 9 + c * 2.1) * 1.45, 0.08, nextPt.z + Math.sin(t * 9 + c * 2.1) * 1.45);
              this.spawnLightningBolt(nextPt, _vEnd, { color: '#2de6ff', life: 0.14, width: 0.055 });
              prevPt = nextPt;
            }
          }
        }

        for (const pil of z.pillars) {
          const pAge = z.age - pil.delay;
          if (pAge < 0) continue;
          if (!pil.struck) {
            pil.struck = true;
            pil.group.visible = true;
            const wx = z.center.x + pil.offsetX;
            const wz = z.center.z + pil.offsetZ;
            // Slam 3 braided Sky-to-Turf jagged 3D lightning bolts (y=16m -> 0m)!
            for (let b = 0; b < 3; b++) {
              const jitterX = (b - 1) * 0.45;
              const jitterZ = (b === 1 ? 0.35 : -0.25);
              _vBase.set(wx + jitterX, 16.0, wz + jitterZ);
              _vEnd.set(wx, 0.05, wz);
              this.spawnLightningBolt(_vBase, _vEnd, {
                color: b === 0 ? '#ffe896' : b === 1 ? '#ffb82e' : '#2de6ff',
                life: 0.48,
                width: b === 0 ? 0.24 : 0.15,
              });
            }
            _vBase.set(wx, 0.12, wz);
            this.spawnGroundDecal(_vBase, { kind: 'arc', colorA: '#ffc83b', colorB: '#ff881a', startScale: 0.8, endScale: 4.8, life: 0.85 });
            this.spawnGroundDecal(_vBase, { kind: 'shockwave', colorA: '#ffe88a', colorB: '#ffaa24', startScale: 0.6, endScale: 5.4, life: 0.55 });
            this.spawnStarburst(_vBase, { coreColor: '#fff2b0', rayColor: '#ffbe30', startScale: 0.7, endScale: 3.1, life: 0.30 });
            this.spawnImpactLight(_vBase, { color: '#ffb82e', intensity: 14.0, life: 0.55 });
            this.triggerCameraShake(0.22);
          }
          const pDur = 0.72;
          if (pAge < pDur) {
            const pu = pAge / pDur;
            const flicker = 0.78 + 0.22 * Math.sin(t * 54.0 + pil.delay * 17.0);
            const pFade = (1 - pu * pu) * flicker;
            pil.group.visible = true;
            pil.pillarMat.uniforms.uTime.value = t;
            pil.pillarMat.uniforms.uOpacity.value = 0.92 * pFade;
            pil.impactRingMat.opacity = 0.78 * (1 - pu);
            pil.impactRing.scale.setScalar(0.75 + pu * 2.1);
          } else {
            pil.group.visible = false;
          }
        }
      }
    }

    // 4. Pitch-Integrated Ult Glow: sustained wide-radius PointLight + additive turf glow sprite
    //    (ties active ultimates directly into the pitch grass & players without post-process bloom!)
    if (this._ultPitchLight && this._ultPitchGlowMesh) {
      let activeSp = null;
      let innerCol = '#ffd84d';
      let outerCol = '#ff8c1a';
      let lightCol = '#ffc436';
      let peakI = 18.0;
      let env = 0;
      if (z.active) {
        activeSp = z;
        const u = z.age / z.life;
        env = Math.min(1, z.age / 0.14) * (u > 0.72 ? Math.max(0, 1 - (u - 0.72) / 0.28) : 1);
        const pulse = 0.85 + 0.25 * Math.abs(Math.sin(t * 14.0));
        env *= pulse;
        innerCol = '#ffcf48';
        outerCol = '#ff7d14';
        lightCol = '#ffbf32';
        peakI = 22.0;
      } else if (n.active) {
        activeSp = n;
        const u = n.age / n.life;
        env = Math.min(1, n.age / 0.15) * (u > 0.72 ? Math.max(0, 1 - (u - 0.72) / 0.28) : 1);
        innerCol = n.detonated ? '#ff5840' : '#e048ff';
        outerCol = n.detonated ? '#ff1850' : '#7a1bff';
        lightCol = n.detonated ? '#ff4858' : '#d038ff';
        peakI = n.detonated ? 24.0 : 16.0;
      } else if (k.active) {
        activeSp = k;
        const u = k.age / k.life;
        env = Math.min(1, k.age / 0.18) * (u > 0.72 ? Math.max(0, 1 - (u - 0.72) / 0.28) : 1);
        innerCol = '#6ef6ff';
        outerCol = '#1870ff';
        lightCol = '#38e8ff';
        peakI = 20.0;
      }
      if (activeSp && env > 0.01) {
        this._ultPitchLight.position.set(activeSp.center.x, 3.0, activeSp.center.z);
        this._ultPitchLight.color.set(lightCol);
        this._ultPitchLight.intensity = peakI * env;

        this._ultPitchGlowMesh.visible = true;
        this._ultPitchGlowMesh.position.set(activeSp.center.x, 0.042, activeSp.center.z);
        const sc = 0.85 + 0.25 * Math.min(1, env);
        this._ultPitchGlowMesh.scale.setScalar(sc);
        this._ultPitchGlowMat.uniforms.uTime.value = t;
        this._ultPitchGlowMat.uniforms.uOpacity.value = 0.52 * Math.min(1, env);
        this._ultPitchGlowMat.uniforms.uColorInner.value.set(innerCol);
        this._ultPitchGlowMat.uniforms.uColorOuter.value.set(outerCol);
      } else if (this._skillPitchPulse && this._skillPitchPulse.active) {
        const sp = this._skillPitchPulse;
        sp.age += dt;
        if (sp.age >= sp.life) {
          sp.active = false;
          this._ultPitchLight.intensity = 0;
          this._ultPitchGlowMesh.visible = false;
        } else {
          const u = sp.age / sp.life;
          const envS = Math.min(1, sp.age / 0.08) * (1 - u * u);
          this._ultPitchLight.position.set(sp.x, 2.6, sp.z);
          this._ultPitchLight.color.set(sp.lightCol);
          this._ultPitchLight.intensity = sp.peakI * envS;

          this._ultPitchGlowMesh.visible = true;
          this._ultPitchGlowMesh.position.set(sp.x, 0.042, sp.z);
          this._ultPitchGlowMesh.scale.setScalar(0.55 + u * 0.35);
          this._ultPitchGlowMat.uniforms.uTime.value = t;
          this._ultPitchGlowMat.uniforms.uOpacity.value = 0.44 * envS;
          this._ultPitchGlowMat.uniforms.uColorInner.value.set(sp.innerCol);
          this._ultPitchGlowMat.uniforms.uColorOuter.value.set(sp.outerCol);
        }
      } else {
        this._ultPitchLight.intensity = 0;
        this._ultPitchGlowMesh.visible = false;
      }
    }
  }

  /**
   * Pre-compile all pooled VFX & ult shader programs once at startup so the first ultimate cast
   * never incurs a 100-240ms lazy WebGL program compilation stutter (crushing p99 ult spikes!).
   */
  prewarmShaders(renderer, camera) {
    if (!renderer || !camera || this._prewarmed) return;
    this._prewarmed = true;
    const toggled = [];
    const showTemp = (obj) => {
      if (obj && !obj.visible) {
        obj.visible = true;
        toggled.push(obj);
      }
    };
    showTemp(this.ribbons[0]?.mesh);
    showTemp(this.burstSpheres[0]?.mesh);
    showTemp(this.lightningArcs[0]?.mesh);
    showTemp(this.starbursts[0]?.mesh);
    showTemp(this.groundDecals[0]?.mesh);
    showTemp(this._ultPitchGlowMesh);
    showTemp(this.handOrb?.group);
    if (this.ultSpells) {
      showTemp(this.ultSpells.kira.group);
      showTemp(this.ultSpells.kira.lanceGroup);
      showTemp(this.ultSpells.nova.group);
      showTemp(this.ultSpells.nova.spikeGroup);
      showTemp(this.ultSpells.nova.flamePillarGroup);
      showTemp(this.ultSpells.zane.group);
      showTemp(this.ultSpells.zane.pillars[0]?.group);
    }
    try {
      renderer.compile(this.scene, camera);
    } catch {}
    for (let i = 0; i < toggled.length; i++) toggled[i].visible = false;
  }

  _nextSeed() {
    this._seedCounter = (this._seedCounter * 1664525 + 1013904223) >>> 0;
    return (this._seedCounter / 4294967296) * 6.283185;
  }

  resetAllRibbons() {
    for (const r of this.ribbons) {
      r.activeCount = 0;
      r.ownerId = null;
      r.sampleAcc = 0;
      r.decayAcc = 0;
      r.mat.uniforms.uOpacity.value = 0;
      r.mesh.visible = false;
    }
  }

  resetPlayerRibbons(ownerId = null) {
    for (let i = 2; i < this.ribbons.length; i++) {
      const r = this.ribbons[i];
      if (!ownerId || r.ownerId === ownerId || i <= 6) {
        r.activeCount = 0;
        r.ownerId = null;
        r.mat.uniforms.uOpacity.value = 0;
        r.mesh.visible = false;
      }
    }
  }

  /**
   * Push a new sample point into ribbon slot `slotIdx` (zero allocation).
   * Automatically resets on owner change or discontinuity > 1.5m.
   */
  feedRibbon(
    slotIdx,
    {
      x,
      y,
      z,
      ownerId,
      coreColor = '#80f4ff',
      edgeColor = '#1678ff',
      width = 0.18,
      mode = RibbonMode.CAMERA,
      active = true,
      dt = 1 / 60,
    },
  ) {
    const r = this.ribbons[slotIdx];
    if (!r) return;
    r.width = width;
    r.mode = mode;
    r.mat.uniforms.uMode.value = mode;
    r.mat.uniforms.uColorCore.value.set(coreColor);
    r.mat.uniforms.uColorEdge.value.set(edgeColor);

    if (active) {
      r.sampleAcc += dt;
      if (r.sampleAcc >= 0.014) {
        r.sampleAcc = 0;
        const jumpDist =
          r.activeCount > 0
            ? Math.hypot(x - r.pts[0].x, y - r.pts[0].y, z - r.pts[0].z)
            : 0;
        if (r.ownerId !== ownerId || jumpDist > 1.5) {
          r.activeCount = 0;
          r.ownerId = ownerId;
        }
        for (let i = RIBBON_SEGS - 1; i > 0; i--) {
          r.pts[i].copy(r.pts[i - 1]);
        }
        r.pts[0].set(x, y, z);
        r.activeCount = Math.min(RIBBON_SEGS, r.activeCount + 1);
      }
      r.mat.uniforms.uOpacity.value = Math.min(0.95, r.mat.uniforms.uOpacity.value + dt * 8.5);
    } else {
      r.decayAcc += dt;
      if (r.decayAcc >= 0.022) {
        r.decayAcc = 0;
        r.activeCount = Math.max(0, r.activeCount - 2);
      }
      r.mat.uniforms.uOpacity.value = Math.max(0, r.mat.uniforms.uOpacity.value - dt * 4.5);
    }
  }

  /**
   * V17 Smooth Anatomical Human-Like Flux Flow (zero per-frame allocations!):
   * Drives 5 coordinated ribbons anchored directly to the runner's live SOMA-77 skeleton:
   * - Slots 2..5: 4 sleek Aurora plasma ribbons trailing LeftHand, RightHand, LeftFoot, RightFoot
   * - Slot 6: 1 smooth upright flowing human-contour Aurora Silk body wake behind Hips/Spine/Chest
   */
  feedAnatomicalFlow(
    ownerId,
    {
      active = false,
      leftHand = null,
      rightHand = null,
      leftFoot = null,
      rightFoot = null,
      hips = null,
      chest = null,
      facing = null,
      coreColor = '#88f8ff',
      edgeColor = '#1b64ff',
      dt = 1 / 60,
    } = {},
  ) {
    const fx = facing ? facing.x : 0;
    const fz = facing ? facing.z : -1;
    const rs = this._ribScratch;
    rs.ownerId = ownerId;
    rs.coreColor = coreColor;
    rs.edgeColor = edgeColor;
    rs.mode = RibbonMode.CAMERA;
    rs.dt = dt;

    // Zero-alloc direct slot feeding for LeftHand (2), RightHand (3), LeftFoot (4), RightFoot (5)
    for (let i = 0; i < 4; i++) {
      const p = i === 0 ? leftHand : i === 1 ? rightHand : i === 2 ? leftFoot : rightFoot;
      rs.width = i < 2 ? 0.092 : 0.115;
      if (active && p) {
        rs.x = p.x - fx * 0.04;
        rs.y = Math.max(0.06, p.y);
        rs.z = p.z - fz * 0.04;
        rs.active = true;
      } else {
        rs.x = 0;
        rs.y = 0;
        rs.z = 0;
        rs.active = false;
      }
      this.feedRibbon(2 + i, rs);
    }

    // Slot 6: Upright flowing human-contour Aurora Silk body wake anchored along Hips/Chest curve
    rs.mode = RibbonMode.UPRIGHT;
    if (active && (hips || chest)) {
      const hx = hips ? hips.x : chest.x;
      const hy = hips ? hips.y : Math.max(0.85, chest.y - 0.35);
      const hz = hips ? hips.z : chest.z;
      const cx = chest ? chest.x : hx;
      const cy = chest ? chest.y : hy + 0.38;
      const cz = chest ? chest.z : hz;
      rs.x = hx * 0.55 + cx * 0.45 - fx * 0.20;
      rs.y = Math.max(0.68, hy * 0.42 + cy * 0.58 - 0.14);
      rs.z = hz * 0.55 + cz * 0.45 - fz * 0.20;
      rs.width = Math.max(0.58, Math.min(0.82, (cy - hy) * 1.45 + 0.26));
      rs.active = true;
    } else {
      rs.x = 0;
      rs.y = 0;
      rs.z = 0;
      rs.width = 0.68;
      rs.active = false;
    }
    this.feedRibbon(6, rs);
  }

  spawnBurstSphere(pos, {
    innerColor = '#ffffff',
    midColor = '#38ebff',
    outerColor = '#1674ff',
    startScale = 0.35,
    endScale = 2.4,
    life = 0.38,
    toon = false,
  } = {}) {
    const slot = this.burstSpheres[this._burstCursor];
    this._burstCursor = (this._burstCursor + 1) % this.burstSpheres.length;
    slot.active = true;
    slot.age = 0;
    slot.life = life;
    slot.startScale = startScale;
    slot.endScale = endScale;
    slot.mesh.position.set(pos.x, Math.max(0.18, pos.y ?? 0.5), pos.z);
    slot.mesh.scale.setScalar(startScale);
    slot.mat.uniforms.uProgress.value = 0;
    slot.mat.uniforms.uToon.value = toon ? 1.0 : 0.0;
    slot.mat.uniforms.uColorInner.value.set(innerColor);
    slot.mat.uniforms.uColorMid.value.set(midColor);
    slot.mat.uniforms.uColorOuter.value.set(outerColor);
    slot.mesh.visible = true;
  }

  spawnGroundDecal(pos, {
    kind = 'shockwave', // 'shockwave' | 'arc' | 'dustring'
    colorA = '#48ebff',
    colorB = '#1968ff',
    startScale = 0.8,
    endScale = 3.2,
    life = 0.45,
  } = {}) {
    const slot = this.groundDecals[this._decalCursor];
    this._decalCursor = (this._decalCursor + 1) % this.groundDecals.length;
    const kNum = kind === 'arc' ? 1.0 : kind === 'dustring' ? 2.0 : 0.0;
    slot.active = true;
    slot.age = 0;
    slot.life = life;
    slot.startScale = startScale;
    slot.endScale = endScale;
    slot.mesh.position.set(pos.x, 0.032 + (this._decalCursor % 4) * 0.002, pos.z);
    slot.mesh.scale.setScalar(startScale);
    slot.mat.uniforms.uKind.value = kNum;
    slot.mat.uniforms.uProgress.value = 0;
    slot.mat.uniforms.uSeed.value = this._nextSeed();
    slot.mat.uniforms.uColorA.value.set(colorA);
    slot.mat.uniforms.uColorB.value.set(colorB);
    slot.mat.blending = kind === 'dustring' ? THREE.NormalBlending : THREE.AdditiveBlending;
    slot.mesh.visible = true;
  }

  spawnStarburst(pos, {
    coreColor = '#ffffff',
    rayColor = '#42ecff',
    startScale = 0.7,
    endScale = 3.2,
    life = 0.28,
  } = {}) {
    const slot = this.starbursts[this._starCursor];
    this._starCursor = (this._starCursor + 1) % this.starbursts.length;
    slot.active = true;
    slot.age = 0;
    slot.life = life;
    slot.startScale = startScale;
    slot.endScale = endScale;
    slot.mesh.position.set(pos.x, Math.max(0.35, pos.y ?? 0.9), pos.z);
    slot.mesh.scale.setScalar(startScale);
    slot.mat.uniforms.uProgress.value = 0;
    slot.mat.uniforms.uSeed.value = this._nextSeed();
    slot.mat.uniforms.uColorCore.value.set(coreColor);
    slot.mat.uniforms.uColorRay.value.set(rayColor);
    slot.mesh.visible = true;
  }

  spawnLightningBolt(startPos, endPos, { color = '#42ecff', life = 0.30, width = 0.075 } = {}) {
    const slot = this.lightningArcs[this._arcCursor];
    this._arcCursor = (this._arcCursor + 1) % this.lightningArcs.length;
    slot.active = true;
    slot.age = 0;
    slot.life = life;
    slot.width = width;
    slot.seed = this._nextSeed();
    slot.startPos.set(startPos.x, startPos.y, startPos.z);
    slot.endPos.set(endPos.x, endPos.y, endPos.z);
    slot.mat.uniforms.uColorBolt.value.set(color);
    slot.mat.uniforms.uAlpha.value = 1.0;

    // Pre-generate deterministic jagged displacement offsets for this bolt
    let s = Math.floor(slot.seed * 100000) >>> 0;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return (s / 4294967296) * 2 - 1;
    };
    const span = slot.startPos.distanceTo(slot.endPos);
    const jagAmp = Math.min(0.42, Math.max(0.14, span * 0.22));
    for (let j = 0; j < LIGHTNING_SEGS; j++) {
      const t = j / (LIGHTNING_SEGS - 1);
      const env = Math.sin(Math.PI * t);
      slot.jitter[j].set(rnd() * jagAmp * env, rnd() * jagAmp * 0.75 * env, rnd() * jagAmp * env);
    }
    slot.mesh.visible = true;
  }

  spawnImpactLight(pos, { color = '#42ecff', intensity = 9.0, life = 0.30 } = {}) {
    const slot = this.impactLights[this._lightCursor];
    this._lightCursor = (this._lightCursor + 1) % this.impactLights.length;
    slot.active = true;
    slot.age = 0;
    slot.life = life;
    slot.peakIntensity = intensity;
    slot.light.color.set(color);
    slot.light.intensity = intensity;
    slot.light.position.set(pos.x, Math.max(0.65, (pos.y ?? 0.6) + 0.4), pos.z);
    slot.light.visible = true;
  }

  triggerCameraShake(amplitude = 0.16) {
    this.shake.amp = Math.min(0.32, Math.max(this.shake.amp, amplitude));
  }

  /**
   * V17 Organic Directional Boot-Contact Kick Blast (Flux Lofted Shot Shift+A & Power Shot Shift+D):
   * NEVER encloses the kicker in a giant full-body bubble!
   * Fires strictly at the boot/ball contact point:
   * - Compact punchy boot-contact Starburst + micro shock ring (scale ~0.55..0.75)
   * - 4 short directional electric lightning tendrils snapping along the ball launch trajectory
   * - Tight directional turf kick-off decal (DUSTRING + small SHOCKWAVE angled behind strike foot)
   */
  spawnDirectionalKickBlast(
    pos,
    dir,
    {
      colors = null,
      color = '#42f0ff',
      scale = 0.65,
      shake = 0.075,
    } = {},
  ) {
    this.directionalKickCount += 1;
    const s = Math.max(0.50, Math.min(0.82, scale));
    const inner = colors?.inner || '#ffffff';
    const mid = colors?.mid || color || '#42f0ff';
    const outer = colors?.outer || '#1b64ff';
    const boltCol = colors?.bolt || mid;

    _vBase.set(pos.x, Math.max(0.18, pos.y ?? 0.24), pos.z);
    if (dir && (dir.x || dir.y || dir.z)) {
      _vLaunch.set(dir.x || 0, Math.max(0.12, dir.y ?? 0.26), dir.z || 0).normalize();
    } else {
      _vLaunch.set(0, 0.28, -1).normalize();
    }
    _vRight.crossVectors(_vLaunch, _vUp);
    if (_vRight.lengthSq() < 1e-5) _vRight.set(1, 0, 0);
    else _vRight.normalize();

    // 1. Compact boot/ball contact starburst + tiny crisp shock ring strictly at ball (NEVER enclosing kicker!)
    this.spawnStarburst(_vBase, {
      coreColor: inner,
      rayColor: mid,
      startScale: 0.26 * s,
      endScale: 1.18 * s,
      life: 0.22,
    });
    this.spawnBurstSphere(_vBase, {
      innerColor: inner,
      midColor: mid,
      outerColor: outer,
      startScale: 0.14 * s,
      endScale: 0.68 * s,
      life: 0.19,
      toon: true,
    });

    // 2. 4 short directional electric lightning tendrils snapping along the ball launch vector!
    const tendrilCount = this.lowMem ? 3 : 4;
    for (let i = 0; i < tendrilCount; i++) {
      const fan = ((i / Math.max(1, tendrilCount - 1)) - 0.5) * 0.62;
      const elev = (i % 2 === 0 ? 0.16 : -0.06) + 0.10;
      const len = (1.15 + (i % 2) * 0.55) * (s / 0.65);
      _vEnd.copy(_vBase)
        .addScaledVector(_vLaunch, len)
        .addScaledVector(_vRight, Math.sin(fan) * len * 0.45);
      _vEnd.y = Math.max(0.08, _vEnd.y + elev * len);
      this.spawnLightningBolt(_vBase, _vEnd, {
        color: boltCol,
        life: 0.21 + (i % 2) * 0.05,
        width: (0.044 + (i % 2) * 0.016) * (s / 0.65),
      });
    }

    // 3. Tight directional turf kick-off decal offset slightly behind strike foot
    _vA.set(_vBase.x - _vLaunch.x * 0.36, 0.03, _vBase.z - _vLaunch.z * 0.36);
    this.spawnGroundDecal(_vA, {
      kind: 'dustring',
      colorA: '#e4f4ff',
      colorB: '#5a806e',
      startScale: 0.42 * (s / 0.65),
      endScale: 1.72 * (s / 0.65),
      life: 0.34,
    });
    this.spawnGroundDecal(_vA, {
      kind: 'shockwave',
      colorA: mid,
      colorB: outer,
      startScale: 0.32 * (s / 0.65),
      endScale: 1.55 * (s / 0.65),
      life: 0.26,
    });
    this.spawnImpactLight(_vBase, { color: mid, intensity: 6.2 * (s / 0.65), life: 0.20 });
    this.triggerCameraShake(shake);
  }

  /**
   * Signature League of Football Shift+Hit Toon-Style Electric Explosion!
   * Fires coordinated:
   * - Quantized cel-shaded anime explosion dome (BurstSphere toon=true)
   * - 8 branching jagged 3D electric lightning bolts radiating outward & down to turf
   * - Radial anime toon starburst impact flash
   * - Ground electric ARC burn + SHOCKWAVE ring + DUSTRING turf burst
   * - Dynamic ImpactLight flash + punchy damped CameraShake
   */
  spawnToonElectricExplosion(pos, {
    team = 'blue', // 'blue' | 'rival' | 'gold'
    colors = null, // optional custom { inner, mid, outer, bolt } for character signature Flux!
    scale = 1.0,
    shake = 0.18,
  } = {}) {
    this.electricExplosionCount += 1;
    const isRival = team === 'rival';
    const isGold = team === 'gold';
    const inner = colors?.inner || '#ffffff';
    const mid = colors?.mid || (isRival ? '#ff6240' : isGold ? '#ffe052' : '#42f0ff');
    const outer = colors?.outer || (isRival ? '#b81840' : isGold ? '#20a8ff' : '#3a4dff');
    const boltCol = colors?.bolt || (isRival ? '#ff9648' : isGold ? '#fff07c' : '#52f4ff');

    _vBase.set(pos.x, Math.max(0.55, pos.y ?? 0.9), pos.z);

    // (a) Quantized cel-shaded anime explosion core + outer shock dome
    this.spawnBurstSphere(_vBase, {
      innerColor: inner,
      midColor: mid,
      outerColor: outer,
      startScale: 0.30 * scale,
      endScale: 2.35 * scale,
      life: 0.36,
      toon: true,
    });
    this.spawnBurstSphere(_vBase, {
      innerColor: mid,
      midColor: outer,
      outerColor: isRival ? '#680828' : '#1b1d8c',
      startScale: 0.55 * scale,
      endScale: 3.10 * scale,
      life: 0.44,
      toon: false,
    });

    // (b) 8 crackling branching jagged 3D lightning bolts radiating outward & grounding to turf!
    const boltCount = this.lowMem ? 6 : 8;
    for (let i = 0; i < boltCount; i++) {
      const ang = (i / boltCount) * Math.PI * 2 + (this._seedCounter % 7) * 0.15;
      const rad = (1.65 + (i % 3) * 0.55) * scale;
      const endY = i % 2 === 0 ? 0.04 : Math.max(0.25, _vBase.y + ((i % 4) - 1.2) * 0.55 * scale);
      _vEnd.set(_vBase.x + Math.cos(ang) * rad, endY, _vBase.z + Math.sin(ang) * rad);
      this.spawnLightningBolt(_vBase, _vEnd, {
        color: boltCol,
        life: 0.28 + (i % 3) * 0.05,
        width: (i % 2 === 0 ? 0.088 : 0.062) * scale,
      });
    }

    // (c) Radial anime toon starburst flash + ground electric burn / shockwave / dustring
    this.spawnStarburst(_vBase, {
      coreColor: '#ffffff',
      rayColor: mid,
      startScale: 0.85 * scale,
      endScale: 3.35 * scale,
      life: 0.28,
    });
    this.spawnGroundDecal(_vBase, {
      kind: 'arc',
      colorA: boltCol,
      colorB: outer,
      startScale: 1.0 * scale,
      endScale: 3.8 * scale,
      life: 0.52,
    });
    this.spawnGroundDecal(_vBase, {
      kind: 'shockwave',
      colorA: mid,
      colorB: outer,
      startScale: 0.7 * scale,
      endScale: 4.1 * scale,
      life: 0.42,
    });
    this.spawnGroundDecal(_vBase, {
      kind: 'dustring',
      colorA: '#d9ecff',
      colorB: '#5c8470',
      startScale: 0.9 * scale,
      endScale: 3.2 * scale,
      life: 0.48,
    });
    this.spawnImpactLight(_vBase, { color: mid, intensity: 11.5 * scale, life: 0.34 });
    this.triggerCameraShake(shake);
  }

  /**
   * V22 Signature 50/50 Contested Ball Clash Explosion:
   * Dual-color cel-shaded shockwave dome + 10 branching 3D lightning bolts + turf scorch decal + camera shake.
   */
  spawnClashExplosion(pos, {
    colorA = '#38ebff',
    colorB = '#ff3878',
    boltCount = 10,
    scale = 1.45,
    shake = 0.24,
  } = {}) {
    this.electricExplosionCount += 1;
    this.clashExplosionCount = (this.clashExplosionCount || 0) + 1;
    _vBase.set(pos.x, Math.max(0.45, pos.y ?? 0.65), pos.z);

    // Dual-color cel-shaded inner & outer colliding shockwave domes
    this.spawnBurstSphere(_vBase, {
      innerColor: '#ffffff',
      midColor: colorA,
      outerColor: colorB,
      startScale: 0.32 * scale,
      endScale: 2.65 * scale,
      life: 0.38,
      toon: true,
    });
    this.spawnBurstSphere(_vBase, {
      innerColor: colorB,
      midColor: colorA,
      outerColor: '#1a1458',
      startScale: 0.62 * scale,
      endScale: 3.45 * scale,
      life: 0.48,
      toon: false,
    });

    // 10 branching 3D lightning bolts snapping out in dual alternating team colors
    const nBolts = Math.max(6, Math.min(12, boltCount));
    for (let i = 0; i < nBolts; i++) {
      const ang = (i / nBolts) * Math.PI * 2 + (this._seedCounter % 5) * 0.21;
      const rad = (1.85 + (i % 3) * 0.65) * scale;
      const endY = i % 2 === 0 ? 0.05 : Math.max(0.30, _vBase.y + ((i % 4) - 1.1) * 0.65 * scale);
      _vEnd.set(_vBase.x + Math.cos(ang) * rad, endY, _vBase.z + Math.sin(ang) * rad);
      this.spawnLightningBolt(_vBase, _vEnd, {
        color: i % 2 === 0 ? colorA : colorB,
        life: 0.32 + (i % 3) * 0.05,
        width: (i % 2 === 0 ? 0.095 : 0.072) * scale,
      });
    }

    this.spawnStarburst(_vBase, {
      coreColor: '#ffffff',
      rayColor: colorA,
      startScale: 0.95 * scale,
      endScale: 3.85 * scale,
      life: 0.30,
    });
    // Turf scorch & dual-ring ground shockwave decal
    this.spawnGroundDecal(_vBase, {
      kind: 'arc',
      colorA,
      colorB,
      startScale: 1.05 * scale,
      endScale: 4.35 * scale,
      life: 0.62,
    });
    this.spawnGroundDecal(_vBase, {
      kind: 'shockwave',
      colorA: '#ffffff',
      colorB,
      startScale: 0.75 * scale,
      endScale: 4.65 * scale,
      life: 0.46,
    });
    this.spawnGroundDecal(_vBase, {
      kind: 'dustring',
      colorA: '#e8f4ff',
      colorB: '#3a4a42',
      startScale: 0.95 * scale,
      endScale: 3.65 * scale,
      life: 0.56,
    });
    this.spawnImpactLight(_vBase, { color: colorA, intensity: 14.0 * scale, life: 0.38 });
    this.triggerCameraShake(shake);
  }

  /**
   * V22 Hero Ultimate Detonation VFX (Cryo Dome for KIRA, Double-Radius Supernova for NOVA, Electric Storm for ZANE).
   */
  spawnUltExplosion(pos, { heroId = 'kira', scale = 1.65 } = {}) {
    if (heroId === 'nova') {
      this.spawnClashExplosion(pos, {
        colorA: '#ff3878',
        colorB: '#ff9632',
        boltCount: 10,
        scale: scale * 1.32,
        shake: 0.30,
      });
      return;
    }
    if (heroId === 'zane') {
      this.spawnClashExplosion(pos, {
        colorA: '#ffd84d',
        colorB: '#2de6ff',
        boltCount: 12,
        scale: scale * 1.12,
        shake: 0.24,
      });
      return;
    }
    // KIRA #9: Glacial Pulse Cryo Shock-Dome
    this.spawnClashExplosion(pos, {
      colorA: '#5ef6ff',
      colorB: '#1b64ff',
      boltCount: 10,
      scale: scale * 1.18,
      shake: 0.24,
    });
  }

  /**
   * Zero-allocation, AgX-friendly tactical Hero Skill VFX ([F] Skill 1, [R] Skill 2)
   * matching each hero's Flux element (Cryo cyan, Void magenta, Storm electric gold)
   * with pooled dynamic pitch-tint light pulse and ZERO new shaders/allocations.
   */
  spawnHeroSkillVfx(pos, { heroId = 'kira', slot = 1, dir = null, fromPos = null, targetPos = null } = {}) {
    const cx = pos?.x || 0;
    const cz = pos?.z || 0;
    const dx = dir && typeof dir.x === 'number' ? dir.x : 0;
    const dz = dir && typeof dir.z === 'number' ? dir.z : -1;
    const dLen = Math.hypot(dx, dz) || 1;
    const fx = dx / dLen;
    const fz = dz / dLen;
    const rx = -fz;
    const rz = fx;
    this.skillVfxCount = (this.skillVfxCount || 0) + 1;

    const triggerPitchTint = (tx, tz, innerCol, outerCol, lightCol, peakI = 15.0, life = 0.85) => {
      const sp = this._skillPitchPulse;
      if (!sp) return;
      sp.active = true;
      sp.age = 0;
      sp.life = life;
      sp.x = tx;
      sp.z = tz;
      sp.innerCol = innerCol;
      sp.outerCol = outerCol;
      sp.lightCol = lightCol;
      sp.peakI = peakI;
    };

    if (heroId === 'nova') {
      if (slot === 2) {
        // NOVA Skill 2: RIFT PULL (magenta-violet gravity ring + inward lightning tethers + pitch tint)
        _vBase.set(cx, 0.9, cz);
        this.spawnGroundDecal(_vBase, { kind: 'shockwave', colorA: '#ff3878', colorB: '#9b3bff', startScale: 5.8, endScale: 1.1, life: 0.65 });
        this.spawnGroundDecal(_vBase, { kind: 'arc', colorA: '#e048ff', colorB: '#ff2a68', startScale: 1.2, endScale: 6.4, life: 0.72 });
        this.spawnBurstSphere(_vBase, { innerColor: '#ffe0f8', midColor: '#d93bff', outerColor: '#480868', startScale: 1.8, endScale: 0.35, life: 0.45, toon: true });
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + 0.3;
          _vEnd.set(cx + Math.cos(ang) * 4.4, 0.25 + (i % 2) * 0.5, cz + Math.sin(ang) * 4.4);
          this.spawnLightningBolt(_vEnd, _vBase, { color: i % 2 === 0 ? '#d93bff' : '#ff3878', life: 0.32, width: 0.085 });
        }
        this.spawnImpactLight(_vBase, { color: '#d93bff', intensity: 13.0, life: 0.65 });
        triggerPitchTint(cx, cz, '#e85cff', '#8418ff', '#d93bff', 17.0, 0.95);
        this.triggerCameraShake(0.14);
        return;
      }
      // NOVA Skill 1: VOID BLINK (phase warp departure + arrival rings + violet tether arc)
      const ox = fromPos ? fromPos.x : cx - fx * 3.5;
      const oz = fromPos ? fromPos.z : cz - fz * 3.5;
      _vBase.set(ox, 0.95, oz);
      _vEnd.set(cx, 0.95, cz);
      this.spawnGroundDecal(_vBase, { kind: 'shockwave', colorA: '#c83bff', colorB: '#380a5e', startScale: 0.6, endScale: 3.4, life: 0.45 });
      this.spawnGroundDecal(_vEnd, { kind: 'shockwave', colorA: '#ff3878', colorB: '#a83bff', startScale: 0.7, endScale: 4.2, life: 0.52 });
      this.spawnGroundDecal(_vEnd, { kind: 'arc', colorA: '#e048ff', colorB: '#ff2878', startScale: 0.7, endScale: 3.6, life: 0.48 });
      this.spawnBurstSphere(_vEnd, { innerColor: '#ffd4ff', midColor: '#d93bff', outerColor: '#480a6c', startScale: 0.3, endScale: 1.9, life: 0.32, toon: true });
      this.spawnLightningBolt(_vBase, _vEnd, { color: '#e048ff', life: 0.32, width: 0.14 });
      this.spawnLightningBolt(_vBase, _vEnd, { color: '#ff3878', life: 0.26, width: 0.08 });
      this.spawnImpactLight(_vEnd, { color: '#d93bff', intensity: 12.0, life: 0.45 });
      triggerPitchTint(cx, cz, '#e048ff', '#ff2878', '#d93bff', 14.5, 0.78);
      this.triggerCameraShake(0.10);
      return;
    }

    if (heroId === 'zane') {
      if (slot === 2) {
        // ZANE Skill 2: ARC JOLT (electric gold-cyan shockwave + radial lightning tendrils)
        _vBase.set(cx, 0.95, cz);
        this.spawnGroundDecal(_vBase, { kind: 'arc', colorA: '#ffd84d', colorB: '#2de6ff', startScale: 0.9, endScale: 5.8, life: 0.68 });
        this.spawnGroundDecal(_vBase, { kind: 'shockwave', colorA: '#ffe88a', colorB: '#ff9c1a', startScale: 0.7, endScale: 6.0, life: 0.50 });
        this.spawnStarburst(_vBase, { coreColor: '#fff2b0', rayColor: '#ffd84d', startScale: 0.6, endScale: 3.0, life: 0.28 });
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + 0.18;
          _vEnd.set(cx + Math.cos(ang) * 4.5, 0.12 + (i % 2) * 0.6, cz + Math.sin(ang) * 4.5);
          this.spawnLightningBolt(_vBase, _vEnd, { color: i % 2 === 0 ? '#ffd84d' : '#2de6ff', life: 0.30, width: 0.10 });
        }
        this.spawnImpactLight(_vBase, { color: '#ffb82e', intensity: 14.0, life: 0.55 });
        triggerPitchTint(cx, cz, '#ffd248', '#ff8c14', '#ffb82e', 17.5, 0.88);
        this.triggerCameraShake(0.14);
        return;
      }
      // ZANE Skill 1: VOLT SURGE (forward golden lightning surge + wake arcs)
      _vBase.set(cx, 0.85, cz);
      this.spawnGroundDecal(_vBase, { kind: 'arc', colorA: '#ffd84d', colorB: '#2de6ff', startScale: 0.65, endScale: 3.8, life: 0.50 });
      this.spawnGroundDecal(_vBase, { kind: 'dustring', colorA: '#fff0a8', colorB: '#5a7f6c', startScale: 0.6, endScale: 2.8, life: 0.38 });
      for (let i = 0; i < 4; i++) {
        const side = (i % 2 === 0 ? 1 : -1) * (0.65 + Math.floor(i / 2) * 0.55);
        _vEnd.set(cx + fx * 3.4 + rx * side, 0.25 + (i % 2) * 0.65, cz + fz * 3.4 + rz * side);
        this.spawnLightningBolt(_vBase, _vEnd, { color: i < 2 ? '#ffd84d' : '#2de6ff', life: 0.28, width: 0.085 });
      }
      this.spawnImpactLight(_vBase, { color: '#ffd84d', intensity: 11.5, life: 0.42 });
      triggerPitchTint(cx, cz, '#ffd84d', '#ff9818', '#ffbe32', 14.0, 0.72);
      this.triggerCameraShake(0.09);
      return;
    }

    // KIRA #9 (Cryo)
    if (slot === 2) {
      // KIRA Skill 2: CRYO WAVE (expanding glacial pulse + frost shards + cyan pitch glow)
      _vBase.set(cx, 0.75, cz);
      this.spawnGroundDecal(_vBase, { kind: 'shockwave', colorA: '#8cf9ff', colorB: '#1668ff', startScale: 0.8, endScale: 6.4, life: 0.62 });
      this.spawnGroundDecal(_vBase, { kind: 'arc', colorA: '#5ef6ff', colorB: '#1b64ff', startScale: 0.9, endScale: 5.8, life: 0.68 });
      this.spawnBurstSphere(_vBase, { innerColor: '#e8ffff', midColor: '#42ecff', outerColor: '#1250cc', startScale: 0.4, endScale: 2.8, life: 0.40, toon: true });
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        _vEnd.set(cx + Math.cos(ang) * 4.8, 0.18 + (i % 2) * 0.45, cz + Math.sin(ang) * 4.8);
        this.spawnLightningBolt(_vBase, _vEnd, { color: i % 2 === 0 ? '#7ef8ff' : '#38b8ff', life: 0.30, width: 0.085 });
      }
      this.spawnImpactLight(_vBase, { color: '#38ebff', intensity: 14.0, life: 0.60 });
      triggerPitchTint(cx, cz, '#6ef6ff', '#1668ff', '#38e8ff', 17.5, 0.92);
      this.triggerCameraShake(0.13);
      return;
    }
    // KIRA Skill 1: FROST DASH (cryo dash burst + chill ring + frost wake arcs)
    _vBase.set(cx, 0.72, cz);
    this.spawnGroundDecal(_vBase, { kind: 'shockwave', colorA: '#7ef8ff', colorB: '#1b64ff', startScale: 0.6, endScale: 4.5, life: 0.50 });
    this.spawnGroundDecal(_vBase, { kind: 'dustring', colorA: '#d8ffff', colorB: '#38a8cc', startScale: 0.7, endScale: 3.4, life: 0.44 });
    for (let i = 0; i < 4; i++) {
      const side = (i % 2 === 0 ? 1 : -1) * (0.7 + Math.floor(i / 2) * 0.5);
      _vEnd.set(cx + fx * 3.0 + rx * side, 0.20 + (i % 2) * 0.55, cz + fz * 3.0 + rz * side);
      this.spawnLightningBolt(_vBase, _vEnd, { color: '#64f6ff', life: 0.26, width: 0.075 });
    }
    this.spawnImpactLight(_vBase, { color: '#38ebff', intensity: 11.0, life: 0.42 });
    triggerPitchTint(cx, cz, '#64f6ff', '#1868ff', '#38ebff', 14.0, 0.75);
    this.triggerCameraShake(0.09);
  }

  /**
   * Per-frame zero-allocation update for all pooled shader VFX, FPS eye-plane suppression,
   * and damped camera shake.
   */
  update(dt, camera, { firstPersonView = false, activeId = null } = {}) {
    this.time += dt;
    const camPos = camera.position;

    // 1. Update Plasma & Upright Human-Contour Aurora Silk Ribbons (suppress active player's own ribbons in First-Person [V]!)
    for (const r of this.ribbons) {
      r.mat.uniforms.uTime.value = this.time;
      const hideInFps = firstPersonView && activeId && r.ownerId === activeId;
      if (!hideInFps && r.activeCount >= 2 && r.mat.uniforms.uOpacity.value > 0.01) {
        r.mesh.visible = true;
        const posArr = r.geom.attributes.position.array;
        const isUpright = r.mode === RibbonMode.UPRIGHT;
        for (let i = 0; i < RIBBON_SEGS; i++) {
          const idxNow = Math.min(i, r.activeCount - 1);
          const p = r.pts[idxNow];
          const pNext = r.pts[Math.min(i + 1, r.activeCount - 1)];
          const pPrev = r.pts[Math.max(0, i - 1)];
          _vDir.subVectors(pPrev, pNext);
          if (_vDir.lengthSq() < 1e-6) _vDir.set(0, 0, -1);
          else _vDir.normalize();
          const t = i / (RIBBON_SEGS - 1);
          if (isUpright) {
            // Upright human-contour silk sheet: spans vertically along runner torso with soft organic slipstream sway!
            const lateralX = -_vDir.z;
            const lateralZ = _vDir.x;
            const sway = Math.sin(this.time * 7.5 - t * 4.8 + r.phaseOff) * 0.08 * t;
            const taper = Math.sin(Math.PI * Math.pow(t, 0.42)) * (1 - t * 0.36);
            const hh = taper * r.width * (i < r.activeCount ? 1 : 0);
            const cx = p.x + lateralX * sway;
            const cz = p.z + lateralZ * sway;
            const base = i * 6;
            // vUv.y = 0 (lower body/ankles) -> vUv.y = 1 (upper torso/shoulders)
            posArr[base] = cx;
            posArr[base + 1] = Math.max(0.06, p.y - hh * 1.05);
            posArr[base + 2] = cz;
            posArr[base + 3] = cx;
            posArr[base + 4] = p.y + hh * 0.92;
            posArr[base + 5] = cz;
          } else {
            _vSide.subVectors(camPos, p).cross(_vDir);
            if (_vSide.lengthSq() < 1e-6) _vSide.set(0, 1, 0);
            else _vSide.normalize();
            const taper = Math.sin(Math.PI * Math.pow(t, 0.56)) * (1 - t * 0.48);
            const hw = taper * r.width * (i < r.activeCount ? 1 : 0);
            const base = i * 6;
            posArr[base] = p.x + _vSide.x * hw;
            posArr[base + 1] = p.y + _vSide.y * hw;
            posArr[base + 2] = p.z + _vSide.z * hw;
            posArr[base + 3] = p.x - _vSide.x * hw;
            posArr[base + 4] = p.y - _vSide.y * hw;
            posArr[base + 5] = p.z - _vSide.z * hw;
          }
        }
        r.geom.attributes.position.needsUpdate = true;
      } else {
        r.mesh.visible = false;
      }
    }

    // 2. Update Burst Spheres (suppress shells too close to FPS eye!)
    for (const b of this.burstSpheres) {
      if (!b.active) continue;
      b.age += dt;
      if (b.age >= b.life) {
        b.active = false;
        b.mesh.visible = false;
        continue;
      }
      const u = b.age / b.life;
      const easeOut = 1 - Math.pow(1 - u, 3);
      const sc = b.startScale + (b.endScale - b.startScale) * easeOut;
      b.mesh.scale.setScalar(sc);
      b.mat.uniforms.uProgress.value = u;
      b.mat.uniforms.uTime.value = this.time;
      const tooCloseFps = firstPersonView && b.mesh.position.distanceTo(camPos) < 1.35;
      b.mesh.visible = !tooCloseFps;
    }

    // 3. Update Jagged 3D Lightning Bolts
    for (const arc of this.lightningArcs) {
      if (!arc.active) continue;
      arc.age += dt;
      if (arc.age >= arc.life) {
        arc.active = false;
        arc.mesh.visible = false;
        continue;
      }
      const u = arc.age / arc.life;
      arc.mat.uniforms.uTime.value = this.time;
      arc.mat.uniforms.uAlpha.value = 1 - u * u;
      const tooCloseFps = firstPersonView && arc.startPos.distanceTo(camPos) < 1.1;
      if (tooCloseFps) {
        arc.mesh.visible = false;
        continue;
      }
      arc.mesh.visible = true;

      // Quantized electric crackle jitter re-phase at ~24Hz
      const crackleStep = Math.floor(this.time * 24.0 + arc.seed * 5.0);
      const flip = crackleStep % 2 === 0 ? 1.0 : -0.78;
      for (let j = 0; j < LIGHTNING_SEGS; j++) {
        const t = j / (LIGHTNING_SEGS - 1);
        arc.pts[j].lerpVectors(arc.startPos, arc.endPos, t);
        arc.pts[j].addScaledVector(arc.jitter[j], flip);
      }
      const posArr = arc.geom.attributes.position.array;
      for (let j = 0; j < LIGHTNING_SEGS; j++) {
        const p = arc.pts[j];
        const pNext = arc.pts[Math.min(j + 1, LIGHTNING_SEGS - 1)];
        const pPrev = arc.pts[Math.max(0, j - 1)];
        _vDir.subVectors(pNext, pPrev);
        if (_vDir.lengthSq() < 1e-6) _vDir.set(0, 1, 0);
        else _vDir.normalize();
        _vSide.subVectors(camPos, p).cross(_vDir);
        if (_vSide.lengthSq() < 1e-6) _vSide.set(1, 0, 0);
        else _vSide.normalize();
        const t = j / (LIGHTNING_SEGS - 1);
        const hw = arc.width * (1.0 - t * 0.55);
        const base = j * 6;
        posArr[base] = p.x + _vSide.x * hw;
        posArr[base + 1] = p.y + _vSide.y * hw;
        posArr[base + 2] = p.z + _vSide.z * hw;
        posArr[base + 3] = p.x - _vSide.x * hw;
        posArr[base + 4] = p.y - _vSide.y * hw;
        posArr[base + 5] = p.z - _vSide.z * hw;
      }
      arc.geom.attributes.position.needsUpdate = true;
    }

    // 4. Update Billboarded Radial Toon Starbursts
    for (const s of this.starbursts) {
      if (!s.active) continue;
      s.age += dt;
      if (s.age >= s.life) {
        s.active = false;
        s.mesh.visible = false;
        continue;
      }
      const u = s.age / s.life;
      const pop = Math.sin(Math.min(1, u * 1.45) * Math.PI * 0.5);
      const sc = s.startScale + (s.endScale - s.startScale) * pop;
      s.mesh.scale.setScalar(sc);
      s.mesh.quaternion.copy(camera.quaternion);
      s.mat.uniforms.uProgress.value = u;
      s.mesh.visible = !(firstPersonView && s.mesh.position.distanceTo(camPos) < 1.35);
    }

    // 5. Update Procedural Ground Decals
    for (const d of this.groundDecals) {
      if (!d.active) continue;
      d.age += dt;
      if (d.age >= d.life) {
        d.active = false;
        d.mesh.visible = false;
        continue;
      }
      const u = d.age / d.life;
      const easeOut = 1 - Math.pow(1 - u, 2.4);
      const sc = d.startScale + (d.endScale - d.startScale) * easeOut;
      d.mesh.scale.setScalar(sc);
      d.mat.uniforms.uProgress.value = u;
    }

    // 6. Update Pooled Dynamic Impact Lights (keep visible=true, intensity=0 when idle -> zero shader recompiles!)
    for (const l of this.impactLights) {
      if (!l.active) continue;
      l.age += dt;
      if (l.age >= l.life) {
        l.active = false;
        l.light.intensity = 0;
        continue;
      }
      const u = l.age / l.life;
      l.light.intensity = l.peakIntensity * Math.exp(-u * 4.2);
    }

    // 7. Update V28 World-Space 3D Magic Spell Phenomena
    this._updateMagicUltSpells(dt);

    // 8. Update Damped Harmonic CameraShake (suppressed/ultra-subtle in FPS!)
    if (this.shake.amp > 0.002) {
      this.shake.phase += dt * this.shake.freq;
      this.shake.amp *= Math.exp(-dt * this.shake.decay);
      const scale = firstPersonView ? 0.12 : 1.0;
      const a = this.shake.amp * scale;
      this.shake.offset.set(
        Math.sin(this.shake.phase) * a,
        Math.cos(this.shake.phase * 1.37) * a * 0.72,
        Math.sin(this.shake.phase * 0.83) * a * 0.45,
      );
    } else {
      this.shake.amp = 0;
      this.shake.offset.set(0, 0, 0);
    }
  }

  getActiveCounts() {
    let ribbons = 0;
    let anatomicalRibbons = 0;
    let spheres = 0;
    let lightning = 0;
    let starbursts = 0;
    let decals = 0;
    let lights = 0;
    for (const r of this.ribbons) {
      if (r.mesh.visible) {
        ribbons++;
        if (r.idx >= 2 && r.idx <= 6) anatomicalRibbons++;
      }
    }
    for (const b of this.burstSpheres) if (b.active) spheres++;
    for (const a of this.lightningArcs) if (a.active) lightning++;
    for (const s of this.starbursts) if (s.active) starbursts++;
    for (const d of this.groundDecals) if (d.active) decals++;
    for (const l of this.impactLights) if (l.active) lights++;
    return {
      ribbons,
      anatomicalRibbons,
      spheres,
      lightning,
      starbursts,
      decals,
      lights,
      ultSpells: this.getActiveUltSpellCount(),
      electricExplosions: this.electricExplosionCount,
      directionalKicks: this.directionalKickCount,
    };
  }
}
