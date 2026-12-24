/**
 * V18 Arcane-Style Stadium Floodlight Glare, Volumetric God-Rays & Anamorphic Lens Flares.
 *
 * Pure lightweight forward GLSL (ZERO heavy post-processing bloom passes, ZERO per-frame
 * allocations, 100% WebGL2/WebGL1 desktop & mobile safe, strictly ascending smoothstep edges!):
 * 1. FLOODLIGHT_BANK_FRAG  - Luminous multi-cell stadium lamp bank with blazing warm cores & cyan rim
 * 2. VOLUMETRIC_SHAFT_FRAG - Fresnel-faded god-ray light shafts sweeping onto the dusk pitch with haze motes
 * 3. ANAMORPHIC_FLARE_FRAG - Broadcast/teleoperator-style horizontal anamorphic cyan/warm-gold streak + starburst halo
 */
import * as THREE from 'three';

const FLOODLIGHT_BANK_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FLOODLIGHT_BANK_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uBoost;
uniform vec3 uWarmColor;
uniform vec3 uCoolColor;
varying vec2 vUv;

void main() {
  // 6x2 luminous stadium halogen lamp cells inside the floodlight housing
  vec2 grid = vec2(6.0, 2.0);
  vec2 cellUv = fract(vUv * grid) * 2.0 - 1.0;
  float cellR = length(cellUv * vec2(1.0, 1.15));

  // Crisp glowing filament core + warm outer lens cell + housing bezel dark seam
  float core = 1.0 - smoothstep(0.18, 0.56, cellR);
  float halo = 1.0 - smoothstep(0.35, 0.96, cellR);
  float shimmer = 0.94 + 0.06 * sin(uTime * 3.4 + floor(vUv.x * 6.0) * 1.7 + floor(vUv.y * 2.0) * 2.9);

  // Subtle edge cyan architectural accent frame around outer perimeter of bank
  vec2 edge = abs(vUv - 0.5) * 2.0;
  float border = smoothstep(0.84, 0.98, max(edge.x, edge.y));

  vec3 col = mix(vec3(0.28, 0.24, 0.22), uWarmColor, halo * 0.92);
  col = mix(col, vec3(1.0, 0.99, 0.94), core * 0.95);
  col += uCoolColor * border * 0.45;
  col *= (1.08 + uBoost * 0.24) * shimmer;

  gl_FragColor = vec4(col, 1.0);
}
`;

const VOLUMETRIC_SHAFT_VERT = /* glsl */ `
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

const VOLUMETRIC_SHAFT_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uOpacity;
uniform float uSeed;
uniform vec3 uWarmColor;
uniform vec3 uCoolColor;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vViewDirW;

float alHash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float alNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(alHash(i), alHash(i + vec2(1.0, 0.0)), f.x),
    mix(alHash(i + vec2(0.0, 1.0)), alHash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  // Smooth Fresnel edge dissolve so cone silhouette NEVER shows hard geometry seams
  float ndv = abs(dot(normalize(vNormalW), normalize(vViewDirW)));
  float edgeSoft = pow(clamp(ndv, 0.0, 1.0), 1.65);

  // Cone UV: vUv.y = 1 near lamp apex, 0 near pitch floor
  float along = 1.0 - vUv.y;
  float apexFade = smoothstep(0.0, 0.14, along);
  float groundFade = 1.0 - smoothstep(0.32, 1.0, along);
  float lengthFalloff = apexFade * groundFade * groundFade;

  // Painterly god-ray light streaks + subtle drifting atmospheric haze motes
  float rays = 0.72 + 0.28 * sin(vUv.x * 25.1327 + uSeed + sin(uTime * 0.45 + uSeed) * 0.6);
  float haze = 0.78 + 0.22 * alNoise(vec2(vUv.x * 9.0 + uSeed, along * 5.0 - uTime * 0.22));
  float moteNoise = alNoise(vec2(vUv.x * 28.0 + uTime * 0.18 + uSeed, along * 18.0 - uTime * 0.35));
  float motes = smoothstep(0.76, 0.94, moteNoise) * 0.42;

  // Warm sunlit-gold near tower head transitioning into cool twilight-cyan atmospheric mist
  vec3 col = mix(uWarmColor, uCoolColor, smoothstep(0.08, 0.78, along));
  col += vec3(1.0, 0.95, 0.82) * motes * (1.0 - along * 0.55);

  float alpha = edgeSoft * lengthFalloff * rays * haze * uOpacity;
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.55));
}
`;

const ANAMORPHIC_FLARE_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const ANAMORPHIC_FLARE_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uIntensity;
uniform float uSeed;
uniform vec3 uWarmColor;
uniform vec3 uCoolColor;
varying vec2 vUv;

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  // Aspect-compensated radial coords (plane is ~2.4x wider than tall for sweeping anamorphic streak)
  vec2 pr = vec2(p.x * 2.4, p.y);
  float r = length(pr);
  float ang = atan(pr.y, pr.x);

  // 1. Crisp broadcast/teleoperator horizontal anamorphic streak (warm core + cool cyan outer wings)
  float hBand = exp(-abs(p.y) * 16.5) * exp(-abs(p.x) * 2.35);
  float hCore = exp(-abs(p.y) * 38.0) * exp(-abs(p.x) * 4.2);
  float hEdgeFade = 1.0 - smoothstep(0.72, 1.0, abs(p.x));

  // 2. Soft sunlit-gold central glare bloom + subtle stylized 6-point Arcane starburst rays
  float bloom = exp(-r * 2.65) * 0.72 + exp(-r * 7.5) * 0.85;
  float starRays = pow(0.5 + 0.5 * cos(ang * 6.0 + uSeed * 0.35), 7.0) * exp(-r * 2.15) * 0.52;
  float diagRays = pow(0.5 + 0.5 * cos(ang * 2.0 - 0.52), 10.0) * exp(-r * 2.6) * 0.30;

  // 3. Subtle secondary painted ring halo (Arcane lens glare accent)
  float ring = (1.0 - smoothstep(0.06, 0.24, abs(r - 0.52))) * 0.22;

  float pulse = 0.94 + 0.06 * sin(uTime * 2.6 + uSeed);
  vec3 streakCol = mix(uCoolColor, uWarmColor, smoothstep(0.10, 0.65, exp(-abs(p.x) * 2.6)));
  vec3 col = streakCol * (hBand * 1.15 * hEdgeFade)
           + vec3(1.0, 0.98, 0.92) * (hCore * 1.25 * hEdgeFade)
           + mix(uWarmColor, vec3(1.0, 0.98, 0.92), 0.45) * (bloom + starRays + diagRays)
           + uCoolColor * ring;

  float radialWindow = 1.0 - smoothstep(0.78, 1.0, max(abs(p.x), abs(p.y)));
  float alpha = clamp((hBand * 0.85 + hCore * 0.95 + bloom * 0.68 + starRays * 0.55 + ring) * radialWindow * uIntensity * pulse, 0.0, 0.92);
  if (alpha < 0.004) discard;

  // Soft HDR rolloff so glare feels luminous & painterly without harsh flat white clipping
  col = col / (vec3(1.0) + col * 0.38);
  gl_FragColor = vec4(col, alpha);
}
`;

export const ARCANE_LIGHTING_SHADERS = {
  FLOODLIGHT_BANK_VERT,
  FLOODLIGHT_BANK_FRAG,
  VOLUMETRIC_SHAFT_VERT,
  VOLUMETRIC_SHAFT_FRAG,
  ANAMORPHIC_FLARE_VERT,
  ANAMORPHIC_FLARE_FRAG,
};

export function makeFloodlightBankMaterial({ warmColor = '#ffe4ad', coolColor = '#4ae8ff' } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: FLOODLIGHT_BANK_VERT,
    fragmentShader: FLOODLIGHT_BANK_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uBoost: { value: 0 },
      uWarmColor: { value: new THREE.Color(warmColor) },
      uCoolColor: { value: new THREE.Color(coolColor) },
    },
  });
}

export function makeVolumetricShaftMaterial({
  warmColor = '#ffdfa0',
  coolColor = '#46d2ff',
  opacity = 0.22,
  seed = 0,
} = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: VOLUMETRIC_SHAFT_VERT,
    fragmentShader: VOLUMETRIC_SHAFT_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uSeed: { value: seed },
      uWarmColor: { value: new THREE.Color(warmColor) },
      uCoolColor: { value: new THREE.Color(coolColor) },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

export function makeAnamorphicFlareMaterial({
  warmColor = '#ffe09e',
  coolColor = '#42e8ff',
  intensity = 0.72,
  seed = 0,
} = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: ANAMORPHIC_FLARE_VERT,
    fragmentShader: ANAMORPHIC_FLARE_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: intensity },
      uSeed: { value: seed },
      uWarmColor: { value: new THREE.Color(warmColor) },
      uCoolColor: { value: new THREE.Color(coolColor) },
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

// Pre-allocated scratch vectors for zero-GC per-frame camera-alignment updates
const _camFwd = new THREE.Vector3();
const _toLight = new THREE.Vector3();

/**
 * Builds the 4 volumetric Arcane floodlight god-ray shafts + 4 billboarded anamorphic
 * broadcast lens-flare halos (+ 1 warm twilight horizon sun-glare corona) and returns
 * a zero-allocation updater driven each frame from stadium.update(timeSec, camera).
 */
export function buildArcaneFloodlightRig(stadiumGroup, { towers = [], fasciaLights = [] } = {}) {
  const floodBeams = [];
  const flareNodes = [];
  const shaftMats = [];

  const shaftGeom = new THREE.ConeGeometry(13.8, 39.5, 22, 1, true);
  shaftGeom.translate(0, -19.75, 0);
  const flareGeom = new THREE.PlaneGeometry(24.0, 9.6);
  const fasciaFlareGeom = new THREE.PlaneGeometry(16.0, 5.2);
  const coronaGeom = new THREE.PlaneGeometry(34.0, 13.0);

  for (let i = 0; i < towers.length; i++) {
    const t = towers[i];
    const seed = i * 2.13 + 0.7;

    // 1. Fresnel-faded Volumetric God-Ray Shaft sweeping down onto the pitch quadrant
    const shaftMat = makeVolumetricShaftMaterial({
      warmColor: t.warmColor || '#ffdfa0',
      coolColor: t.coolColor || '#46d2ff',
      opacity: 0.24,
      seed,
    });
    shaftMats.push(shaftMat);
    const beam = new THREE.Mesh(shaftGeom, shaftMat);
    beam.name = `ArcaneVolumetricShaft_${i}`;
    beam.position.set(t.beamOrigin.x, t.beamOrigin.y, t.beamOrigin.z);
    const aimDir = new THREE.Vector3(
      t.aimTarget.x - t.beamOrigin.x,
      t.aimTarget.y - t.beamOrigin.y,
      t.aimTarget.z - t.beamOrigin.z,
    ).normalize();
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), aimDir);
    beam.frustumCulled = false;
    stadiumGroup.add(beam);
    floodBeams.push(beam);

    // 2. Billboarded Anamorphic Stadium Lens-Flare & Sun-Glare Halo on each floodlight bank
    const flareMat = makeAnamorphicFlareMaterial({
      warmColor: t.warmColor || '#ffe2a2',
      coolColor: t.coolColor || '#44e8ff',
      intensity: 0.72,
      seed,
    });
    const flare = new THREE.Mesh(flareGeom, flareMat);
    flare.name = `ArcaneFloodlightFlare_${i}`;
    flare.position.set(t.flarePos.x, t.flarePos.y, t.flarePos.z);
    flare.frustumCulled = false;
    flare.renderOrder = 6;
    stadiumGroup.add(flare);
    flareNodes.push({
      mesh: flare,
      mat: flareMat,
      baseIntensity: 0.65,
      peakIntensity: 1.08,
      pos: flare.position,
    });
  }

  // 2B. Upper Grandstand Fascia Broadcast Floodlight Glare Flares (framed cleanly in 3P chase, picker & FPS!)
  for (let i = 0; i < fasciaLights.length; i++) {
    const fl = fasciaLights[i];
    const fMat = makeAnamorphicFlareMaterial({
      warmColor: fl.warmColor || '#ffe1a0',
      coolColor: fl.coolColor || '#42e8ff',
      intensity: 0.56,
      seed: 4.5 + i * 1.9,
    });
    const fMesh = new THREE.Mesh(fasciaFlareGeom, fMat);
    fMesh.name = `ArcaneFasciaGlare_${i}`;
    fMesh.position.set(fl.pos.x, fl.pos.y, fl.pos.z);
    fMesh.frustumCulled = false;
    fMesh.renderOrder = 6;
    stadiumGroup.add(fMesh);
    flareNodes.push({
      mesh: fMesh,
      mat: fMat,
      baseIntensity: 0.44,
      peakIntensity: 0.88,
      pos: fMesh.position,
    });
  }

  // 3. Distant sunlit twilight stadium horizon glare corona (aligned with warm key sun direction!)
  const sunCoronaMat = makeAnamorphicFlareMaterial({
    warmColor: '#ffda94',
    coolColor: '#66d8ff',
    intensity: 0.42,
    seed: 9.4,
  });
  const sunCorona = new THREE.Mesh(coronaGeom, sunCoronaMat);
  sunCorona.name = 'ArcaneStadiumSunCorona';
  sunCorona.position.set(24.0, 31.5, -42.0);
  sunCorona.frustumCulled = false;
  sunCorona.renderOrder = 5;
  stadiumGroup.add(sunCorona);
  flareNodes.push({
    mesh: sunCorona,
    mat: sunCoronaMat,
    baseIntensity: 0.36,
    peakIntensity: 0.72,
    pos: sunCorona.position,
  });

  return {
    floodBeams,
    flareNodes,
    shaftMats,
    glareCount: flareNodes.length,
    update(timeSec, camera = null, crowdExcitement = 0) {
      const shaftOp = 0.20 + Math.sin(timeSec * 1.25) * 0.02 + crowdExcitement * 0.08;
      for (let i = 0; i < shaftMats.length; i++) {
        shaftMats[i].uniforms.uTime.value = timeSec;
        shaftMats[i].uniforms.uOpacity.value = shaftOp;
      }

      const hasCam = Boolean(camera && camera.position && camera.quaternion);
      if (hasCam) {
        camera.getWorldDirection(_camFwd);
      }

      for (let i = 0; i < flareNodes.length; i++) {
        const fn = flareNodes[i];
        fn.mat.uniforms.uTime.value = timeSec;
        if (hasCam) {
          fn.mesh.quaternion.copy(camera.quaternion);
          _toLight.subVectors(fn.pos, camera.position);
          const dist = _toLight.length();
          if (dist > 4.0) {
            _toLight.divideScalar(dist);
            const lookDot = _camFwd.dot(_toLight);
            // Smoothly intensify anamorphic sun-glare when looking toward a floodlight tower!
            const align = Math.max(0, Math.min(1, (lookDot - 0.15) / 0.75));
            const vis = lookDot > -0.15;
            fn.mesh.visible = vis;
            const inten =
              (fn.baseIntensity + (fn.peakIntensity - fn.baseIntensity) * align * align) *
              (1.0 + crowdExcitement * 0.22);
            fn.mat.uniforms.uIntensity.value = vis ? inten : 0;
            const sc = 0.88 + align * 0.28 + crowdExcitement * 0.08;
            fn.mesh.scale.set(sc, sc, 1);
          } else {
            fn.mesh.visible = false;
            fn.mat.uniforms.uIntensity.value = 0;
          }
        } else {
          fn.mat.uniforms.uIntensity.value = fn.baseIntensity;
        }
      }
    },
  };
}
