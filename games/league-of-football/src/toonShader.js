import * as THREE from 'three';
import { getPainterlyBrushTexture } from './painterlyTextures.js';

let cachedEnvGrad = null;
let cachedArcaneGrad = null;

/**
 * Stepped painterly gradient ramps:
 * - 'arcane': 4-step gouache tonal ramp [58, 128, 204, 255] with crisp angular
 *   warm-light vs cool-shadow plane separation.
 * - 'env': 3-band architectural painterly ramp [92, 180, 255].
 */
export function getToonGradientMap(kind = 'env') {
  if (kind === 'arcane' || kind === 'character') {
    if (cachedArcaneGrad) return cachedArcaneGrad;
    const data = new Uint8Array([
      58, 58, 58, 255,
      128, 128, 128, 255,
      204, 204, 204, 255,
      255, 255, 255, 255,
    ]);
    const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    cachedArcaneGrad = tex;
    return tex;
  }

  if (cachedEnvGrad) return cachedEnvGrad;
  const data = new Uint8Array([
    92, 92, 92, 255,
    180, 180, 180, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedEnvGrad = tex;
  return tex;
}

const WORLD_PAINTED_BRUSH_GLSL = /* glsl */ `
uniform sampler2D uBrushMap;
vec3 sampleOrganicBrush(vec2 p, float broadScale, float detailScale) {
  // Two rotated, non-grid world-space gouache planes with gentle domain warp and
  // remapped dynamic range so hand-painted flat-brush edges read crisply without
  // uniform rectangular blotches, screen-space noise, or time flicker.
  mat2 rotA = mat2(0.9962, 0.0872, -0.0872, 0.9962);   // +5 deg horizontal sweep
  mat2 rotB = mat2(0.9781, -0.2079, 0.2079, 0.9781);   // -12 deg feathered cut
  vec2 uvA = rotA * (p * broadScale);
  vec3 bA = texture2D(uBrushMap, uvA).rgb;
  vec2 warp = (bA.rg - 0.5) * 0.26;
  vec2 uvB = rotB * (p * detailScale) + warp + vec2(0.31, 0.17);
  vec3 bB = texture2D(uBrushMap, uvB).rgb;
  vec3 bFine = texture2D(uBrushMap, p * (detailScale * 2.05) + vec2(0.19, 0.53)).rgb;
  // Expand soft Canvas2D alpha-averaged brush map into crisp gouache value planes
  float broad = clamp((mix(bA.r, bB.r, 0.34) - 0.5) * 2.9 + 0.5, 0.0, 1.0);
  float feather = clamp((mix(bB.b, bA.g, 0.45) - 0.5) * 2.6 + 0.5, 0.0, 1.0);
  float bristle = clamp((bFine.g - 0.5) * 2.2 + 0.5, 0.0, 1.0);
  return vec3(broad, feather, bristle);
}
`;

const ARCH_PAINTED_GRADIENT_GLSL = /* glsl */ `
vec3 getGradientIrradiance(vec3 n, vec3 lightDirection) {
  vec2 wp2 = vWorldPosArch.xz * 0.45 + vec2(vWorldPosArch.x + vWorldPosArch.z, vWorldPosArch.y * 1.15) * 0.55;
  vec3 b = sampleOrganicBrush(wp2, 0.085, 0.20);
  // Soften strict 3D normal contrast into broad 2D painted matte backdrop planes
  float nl = dot(n, lightDirection) * 0.72 + 0.14;
  float boundary = nl + (b.x - 0.5) * 0.30 + (b.y - 0.5) * 0.12;
  float aa = max(fwidth(boundary) * 1.35, 0.024);
  float midBand = smoothstep(0.02 - aa, 0.02 + aa, boundary);
  float litBand = smoothstep(0.56 - aa, 0.56 + aa, boundary);
  // Compressed cartoon gouache contrast: lifted cool slate shadows & muted sunlit peaks
  vec3 shadowPlane = vec3(0.32, 0.39, 0.53);
  vec3 midPlane = vec3(0.58, 0.65, 0.76);
  vec3 litPlane = vec3(0.92, 0.89, 0.82);
  vec3 irr = mix(shadowPlane, midPlane, midBand);
  irr = mix(irr, litPlane, litBand);
  return irr;
}
`;

/**
 * Art-V8 Painterly Architecture & Prop Material:
 * - World-space organic multi-scale gouache brush planes shaping light/shadow boundaries
 * - Motivated warm golden-amber sunlight vs deep cool Prussian-slate shadows
 * - Protects dark asphalt/steel albedos from warming into muddy tan
 * - Soft twilight atmospheric depth perspective so background architecture recedes cleanly
 */
export function makeToonMaterial({
  color = '#ffffff',
  map = null,
  emissive = '#000000',
  emissiveIntensity = 0,
  side = THREE.FrontSide,
  transparent = false,
  opacity = 1,
} = {}) {
  const brushTex = getPainterlyBrushTexture();
  const mat = new THREE.MeshToonMaterial({
    color,
    map,
    emissive,
    emissiveIntensity,
    gradientMap: getToonGradientMap('env'),
    side,
    transparent,
    opacity,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBrushMap = { value: brushTex };
    shader.uniforms.uArchKeyWorld = { value: new THREE.Vector3(18, 22, 16).normalize() };

    shader.vertexShader =
      `varying vec3 vWorldPosArch;\n` +
      shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>\nvWorldPosArch = (modelMatrix * vec4(transformed, 1.0)).xyz;\n`,
      );

    shader.fragmentShader =
      `varying vec3 vWorldPosArch;\nuniform vec3 uArchKeyWorld;\n` +
      WORLD_PAINTED_BRUSH_GLSL +
      shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <gradientmap_pars_fragment>',
      ARCH_PAINTED_GRADIENT_GLSL,
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      /* glsl */ `
      vec2 archCoord = vWorldPosArch.xz * 0.42 + vec2(vWorldPosArch.x - vWorldPosArch.z * 0.5, vWorldPosArch.y * 1.1);
      vec3 archB = sampleOrganicBrush(archCoord, 0.085, 0.21);
      vec3 archKeyV = normalize((viewMatrix * vec4(uArchKeyWorld, 0.0)).xyz);
      vec3 archN = normalize(normal);
      vec3 archV = normalize(vViewPosition);
      float archNL = max(dot(archN, archKeyV), 0.0);
      float archRim = 1.0 - max(dot(archN, archV), 0.0);

      // Keep dark charcoal/asphalt/steel albedos deep & cool; concentrate warm ochre highlights on lighter surfaces (goalposts/concrete)
      float albedoLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
      float lightSurfMask = smoothstep(0.08, 0.34, albedoLum);

      float planeMod = 0.93 + (archB.x - 0.5) * 0.16 + (archB.z - 0.5) * 0.05;
      float keyCatch = smoothstep(0.70, 0.90, archNL + (archB.y - 0.5) * 0.16) * archB.y * lightSurfMask;
      float warmEdge = smoothstep(0.56, 0.84, archRim) * smoothstep(0.20, 0.68, archNL) * (0.20 + 0.65 * lightSurfMask);
      outgoingLight = outgoingLight * planeMod
        + diffuseColor.rgb * vec3(0.11, 0.08, 0.035) * keyCatch
        + vec3(0.045, 0.032, 0.018) * warmEdge;

      // Cohesive 2D painted twilight matte-backdrop haze so background ribs/decks/cage recede softly
      float archCamDist = length(vViewPosition);
      float archHaze = smoothstep(16.0, 56.0, archCamDist) * 0.54;
      vec3 archHazeCol = mix(vec3(0.105, 0.148, 0.228), vec3(0.185, 0.162, 0.205), clamp(vWorldPosArch.y * 0.038, 0.0, 1.0));
      outgoingLight = mix(outgoingLight, archHazeCol, archHaze);

      // V23 Camera-Proximity 4x4 Bayer Screen-Door Fade (ZERO extra alpha-sorting / ZERO GPU overhead!)
      float camProx = length(vWorldPosArch - cameraPosition);
      if (camProx < 2.8) {
        float fadeVis = smoothstep(0.95, 2.75, camProx);
        vec2 bCell = floor(mod(gl_FragCoord.xy, 4.0));
        int bIdx = int(bCell.x) + int(bCell.y) * 4;
        float bayer = 0.03125;
        if (bIdx == 1) bayer = 0.53125;
        else if (bIdx == 2) bayer = 0.15625;
        else if (bIdx == 3) bayer = 0.65625;
        else if (bIdx == 4) bayer = 0.78125;
        else if (bIdx == 5) bayer = 0.28125;
        else if (bIdx == 6) bayer = 0.90625;
        else if (bIdx == 7) bayer = 0.40625;
        else if (bIdx == 8) bayer = 0.21875;
        else if (bIdx == 9) bayer = 0.71875;
        else if (bIdx == 10) bayer = 0.09375;
        else if (bIdx == 11) bayer = 0.59375;
        else if (bIdx == 12) bayer = 0.96875;
        else if (bIdx == 13) bayer = 0.46875;
        else if (bIdx == 14) bayer = 0.84375;
        else if (bIdx == 15) bayer = 0.34375;
        if (fadeVis < bayer) discard;
      }

      #include <opaque_fragment>
      `,
    );
  };
  mat.customProgramCacheKey = () => 'arch_painted_planes_v23_prox';
  return mat;
}

/**
 * Art-V8 Motivated Warm/Cool Painted Turf Material (aligned to F0CPZLAEE76):
 * - Coherent multi-scale rotated gouache brush sweeps shaping light/shadow transitions
 * - Strong motivated diagonal warm sunlit olive-moss beam across center-right & goalmouths vs
 *   deep cool pine-teal / Prussian-slate stadium perimeter shadow planes
 * - Bold, crisp cool indigo-navy player & goalpost cast shadows matching F0CPZLAEE76
 * - Zero rectangular grid tiles, zero screen-space noise, zero shimmer
 */
export function makePainterlyPitchMaterial({ map, halfW = 19, halfL = 26 } = {}) {
  const brushTex = getPainterlyBrushTexture();
  const mat = new THREE.MeshToonMaterial({
    color: '#ffffff',
    map,
    gradientMap: getToonGradientMap('env'),
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBrushMap = { value: brushTex };
    shader.uniforms.uHalfW = { value: halfW };
    shader.uniforms.uHalfL = { value: halfL };

    shader.vertexShader =
      `varying vec3 vWorldPosPitch;\n` +
      shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>\nvWorldPosPitch = (modelMatrix * vec4(transformed, 1.0)).xyz;\n`,
      );

    shader.fragmentShader =
      `uniform float uHalfW;\nuniform float uHalfL;\nvarying vec3 vWorldPosPitch;\n` +
      WORLD_PAINTED_BRUSH_GLSL +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        /* glsl */ `
        // Art-V10 High-Detail Multi-Scale World-Locked Ground Brushwork:
        // 3 rotated organic scales (broad flat-brush sweep + mid chisel dab + fine dry-brush bristle)
        // with zero rectangular grid tiles, zero screen-space noise, and zero time flicker.
        vec2 turfSpan = vec2(vWorldPosPitch.x * 0.64, vWorldPosPitch.z * 1.14);
        vec3 bBroad = sampleOrganicBrush(turfSpan, 0.085, 0.22);
        vec3 bFine = sampleOrganicBrush(vec2(vWorldPosPitch.x * 0.92 + vWorldPosPitch.z * 0.38, vWorldPosPitch.z * 0.92 - vWorldPosPitch.x * 0.38), 0.24, 0.52);
        float broadStroke = bBroad.x - 0.5;
        float featherStroke = mix(bBroad.y, bFine.x, 0.45) - 0.5;
        float dryBristle = mix(bBroad.z, bFine.z, 0.58) - 0.5;

        // Stepped crisp flat-brush facet mask (makes individual painterly strokes unmistakably legible on ground!)
        float dabField = mix(bBroad.y, bFine.y, 0.52);
        float dabAA = max(fwidth(dabField) * 1.15, 0.024);
        float dabLightStep = smoothstep(0.60 - dabAA, 0.60 + dabAA, dabField);
        float dabDarkStep = 1.0 - smoothstep(0.36 - dabAA, 0.36 + dabAA, dabField);

        // Motivated diagonal warm sunlit corridor with softer cartoon light/shadow transitions
        float radialX = abs(vWorldPosPitch.x) / (uHalfW + 1.0);
        float radialZ = abs(vWorldPosPitch.z) / (uHalfL + 1.0);
        float bowlOpen = 1.0 - smoothstep(0.22, 1.04, length(vec2(radialX * 0.94, radialZ * 0.78)));
        float diagBeam = smoothstep(-0.52, 0.58, (vWorldPosPitch.x / uHalfW) * 0.68 - (vWorldPosPitch.z / uHalfL) * 0.22 + 0.14);
        float goalPoolN = 1.0 - smoothstep(1.2, 16.5, length(vWorldPosPitch.xz - vec2(2.0, -21.5)));
        float goalPoolS = 1.0 - smoothstep(1.2, 15.5, length(vWorldPosPitch.xz - vec2(-1.5, 21.0)));
        float rawSunField = clamp(bowlOpen * (0.30 + 0.78 * diagBeam) + goalPoolN * 0.54 + goalPoolS * 0.38, 0.0, 1.25);

        // Coherent brush-shaped light/shadow plane boundaries
        float shapedSun = rawSunField + broadStroke * 0.38 + featherStroke * 0.18;
        float aaSun = max(fwidth(shapedSun) * 1.15, 0.020);
        float midStep = smoothstep(0.28 - aaSun, 0.28 + aaSun, shapedSun);
        float warmStep = smoothstep(0.56 - aaSun, 0.56 + aaSun, shapedSun);
        float goldenCatch = smoothstep(0.84 - aaSun, 0.84 + aaSun, shapedSun);

        // Cohesive lower-contrast cartoon gouache turf planes (lifted cool shadow floor, rich olive-sage mid/warm)
        vec3 deepCoolTurf = vec3(0.56, 0.75, 0.84);
        vec3 midGreenTurf = vec3(0.82, 0.94, 0.79);
        vec3 warmOliveTurf = vec3(1.22, 1.12, 0.74);
        vec3 sunlitGoldTurf = vec3(1.32, 1.18, 0.78);
        vec3 turfGrade = mix(deepCoolTurf, midGreenTurf, midStep);
        turfGrade = mix(turfGrade, warmOliveTurf, warmStep);
        turfGrade = mix(turfGrade, sunlitGoldTurf, goldenCatch * 0.54);

        // Rich multi-scale painterly stroke modulation + crisp flat-brush light/dark dabs + dry-brush texture
        float strokeMod = 1.0
          + broadStroke * 0.28
          + featherStroke * 0.18
          + dryBristle * 0.12
          + dabLightStep * 0.11
          - dabDarkStep * 0.09;

        // Detect real Three.js directional cast shadow in LINEAR space
        float lum = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
        float shadowEdge = lum + broadStroke * 0.009 + featherStroke * 0.005;
        float castShadow = 1.0 - smoothstep(0.030, 0.066, shadowEdge);

        outgoingLight = outgoingLight * turfGrade * strokeMod;
        // Restrain raw green saturation toward cohesive painted olive-sage/slate gouache
        float gradedLum = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
        outgoingLight = mix(vec3(gradedLum), outgoingLight, 0.76);

        // Unified softer painted cool slate-indigo cast shadow (grounded cartoon contrast, never harsh black)
        vec3 castIndigo = vec3(0.032, 0.056, 0.092);
        outgoingLight = mix(outgoingLight, castIndigo, castShadow * 0.58);

        // V18 Arcane Grazing-Angle Golden-Sun & Stadium Floodlight Specular Sheen across Painted Turf Strokes
        // (balanced so lush painted green grass stays rich & saturated even at low 1P grazing angles!)
        vec3 turfV = normalize(cameraPosition - vWorldPosPitch);
        vec3 turfN = normalize(vec3(broadStroke * 0.16 + dryBristle * 0.12, 1.0, featherStroke * 0.16));
        float turfGrazing = pow(1.0 - max(dot(turfN, turfV), 0.0), 2.8);
        vec3 towerWarmDir = normalize(vec3(26.0, 26.0, -32.0) - vWorldPosPitch);
        vec3 towerCoolDir = normalize(vec3(-26.0, 26.0, -32.0) - vWorldPosPitch);
        float specWarm = max(dot(turfN, normalize(towerWarmDir + turfV)), 0.0);
        float specCool = max(dot(turfN, normalize(towerCoolDir + turfV)), 0.0);
        float sheenWarmField = pow(specWarm, 11.5) * (0.58 + 0.48 * turfGrazing) + (dryBristle * 0.12 + broadStroke * 0.08);
        float sheenCoolField = pow(specCool, 12.5) * (0.48 + 0.42 * turfGrazing) + (featherStroke * 0.10);
        float turfWarmBand = smoothstep(0.28, 0.48, sheenWarmField) * 0.52 + smoothstep(0.54, 0.72, sheenWarmField) * 0.62;
        float turfCoolBand = smoothstep(0.34, 0.58, sheenCoolField) * 0.44;
        float shadowSuppress = 1.0 - castShadow * 0.85;
        outgoingLight += vec3(0.16, 0.13, 0.065) * turfWarmBand * (0.45 + 0.55 * warmStep) * shadowSuppress;
        outgoingLight += vec3(0.038, 0.108, 0.150) * turfCoolBand * shadowSuppress;

        // Gentle perimeter curb grounding + subtle painted cyan LED bounce + soft far-pitch backdrop blend
        float edgeDist = min(abs((uHalfW + 2.5) - abs(vWorldPosPitch.x)), abs((uHalfL + 2.5) - abs(vWorldPosPitch.z)));
        float curbAO = 1.0 - smoothstep(0.0, 2.2, edgeDist);
        outgoingLight *= 1.0 - curbAO * 0.22;
        float curbBounce = (1.0 - smoothstep(0.0, 3.0, edgeDist)) * (0.58 + 0.42 * bBroad.y);
        outgoingLight += vec3(0.020, 0.092, 0.130) * curbBounce * 0.32;

        float pitchCamDist = length(vViewPosition);
        float farPitchMist = smoothstep(26.0, 62.0, pitchCamDist) * 0.26;
        outgoingLight = mix(outgoingLight, vec3(0.095, 0.138, 0.195), farPitchMist);

        #include <opaque_fragment>
        `,
      );
  };
  mat.customProgramCacheKey = () => 'painterly_turf_arcane_v18';
  return mat;
}

/**
 * Art-V8 Lit Painted Chalk Line Material:
 * Integrates pitch markings into the motivated warm/cool sunlit field and bold player cast shadows
 * so touchlines darken into deep cool slate-indigo under shadows and warm to parchment-ivory in sunlight.
 */
export function makePaintedChalkMaterial({ map, halfW = 19, halfL = 26 } = {}) {
  const brushTex = getPainterlyBrushTexture();
  const mat = new THREE.MeshToonMaterial({
    color: '#e2e4d4',
    map,
    gradientMap: getToonGradientMap('env'),
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBrushMap = { value: brushTex };
    shader.uniforms.uHalfW = { value: halfW };
    shader.uniforms.uHalfL = { value: halfL };

    shader.vertexShader =
      `varying vec3 vWorldPosChalk;\n` +
      shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>\nvWorldPosChalk = (modelMatrix * vec4(transformed, 1.0)).xyz;\n`,
      );

    shader.fragmentShader =
      `uniform float uHalfW;\nuniform float uHalfL;\nvarying vec3 vWorldPosChalk;\n` +
      WORLD_PAINTED_BRUSH_GLSL +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        /* glsl */ `
        vec3 cb = sampleOrganicBrush(vWorldPosChalk.xz, 0.16, 0.42);
        float radialX = abs(vWorldPosChalk.x) / (uHalfW + 1.0);
        float radialZ = abs(vWorldPosChalk.z) / (uHalfL + 1.0);
        float bowlOpen = 1.0 - smoothstep(0.22, 1.04, length(vec2(radialX * 0.94, radialZ * 0.78)));
        float diagBeam = smoothstep(-0.52, 0.58, (vWorldPosChalk.x / uHalfW) * 0.68 - (vWorldPosChalk.z / uHalfL) * 0.22 + 0.14);
        float sunlit = clamp(bowlOpen * (0.30 + 0.78 * diagBeam) + (cb.x - 0.5) * 0.28, 0.0, 1.0);

        vec3 chalkGrade = mix(vec3(0.64, 0.76, 0.88), vec3(1.06, 1.02, 0.88), sunlit);
        float lum = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
        float castShadow = 1.0 - smoothstep(0.18, 0.38, lum);

        outgoingLight = outgoingLight * chalkGrade * (0.90 + cb.z * 0.18);
        outgoingLight = mix(outgoingLight, vec3(0.085, 0.125, 0.195), castShadow * 0.54);
        // Hand-brushed feathered chalk line edge wear
        diffuseColor.a *= clamp(0.80 + (cb.y - 0.5) * 0.34, 0.52, 0.95);

        #include <opaque_fragment>
        `,
      );
  };
  mat.customProgramCacheKey = () => 'painterly_chalk_arcane_v10';
  return mat;
}

/**
 * Art-V8 Painted Stadium Bowl Wall & Upper Gallery Material:
 * Adds motivated warm-amber sunlight shafts vs deep Prussian-indigo shadow arcs,
 * coherent broad brush facets, and layered twilight atmospheric depth behind the foreground cage.
 */
export function makePaintedBowlMaterial({ map, warmIntensity = 0.24, hazeStrength = 0.30 } = {}) {
  const brushTex = getPainterlyBrushTexture();
  const mat = new THREE.MeshBasicMaterial({
    map,
    side: THREE.BackSide,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBrushMap = { value: brushTex };
    shader.uniforms.uWarmIntensity = { value: warmIntensity };
    shader.uniforms.uHazeStrength = { value: hazeStrength };

    shader.vertexShader =
      `varying vec3 vWorldPosBowl;\nvarying float vBowlViewDist;\n` +
      shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>\nvWorldPosBowl = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvBowlViewDist = length((modelViewMatrix * vec4(transformed, 1.0)).xyz);\n`,
      );

    shader.fragmentShader =
      `uniform float uWarmIntensity;\nuniform float uHazeStrength;\nvarying vec3 vWorldPosBowl;\nvarying float vBowlViewDist;\n` +
      WORLD_PAINTED_BRUSH_GLSL +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        /* glsl */ `
        vec2 bowlCoord = vec2(atan(vWorldPosBowl.z, vWorldPosBowl.x) * 18.0, vWorldPosBowl.y * 0.95);
        vec3 bb = sampleOrganicBrush(bowlCoord, 0.08, 0.19);
        vec2 horizDir = normalize(vWorldPosBowl.xz + vec2(1e-4));
        // Sun-facing arc receives warm amber architectural wash; shadowed arc deepens to moody Prussian indigo
        float sunArc = dot(horizDir, normalize(vec2(-18.0, -16.0))) * 0.5 + 0.5;
        float arcField = sunArc + (bb.x - 0.5) * 0.30;
        float aaArc = max(fwidth(arcField) * 1.2, 0.02);
        float warmSide = smoothstep(0.46 - aaArc, 0.46 + aaArc, arcField);

        vec3 coolBowlGrade = vec3(0.64, 0.74, 0.92);
        vec3 warmBowlGrade = vec3(0.86 + uWarmIntensity * 0.65, 0.80 + uWarmIntensity * 0.30, 0.74);
        vec3 bowlGrade = mix(coolBowlGrade, warmBowlGrade, warmSide);

        outgoingLight = outgoingLight * bowlGrade * (0.90 + bb.y * 0.16);
        // Deepen stadium backdrop into rich obsidian-indigo twilight so sunlit turf & Arcane heroes pop!
        float bowlLum = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
        outgoingLight = mix(vec3(0.032, 0.052, 0.105), outgoingLight, 0.76);
        outgoingLight = mix(vec3(bowlLum), outgoingLight, 0.86);

        // Cohesive moody twilight obsidian-indigo haze separating backdrop cleanly behind foreground pitch
        float depthHaze = smoothstep(16.0, 58.0, vBowlViewDist) * uHazeStrength;
        vec3 mistCol = mix(vec3(0.036, 0.058, 0.118), vec3(0.088, 0.072, 0.116), warmSide * 0.45);
        outgoingLight = mix(outgoingLight, mistCol, depthHaze);

        #include <opaque_fragment>
        `,
      );
  };
  mat.customProgramCacheKey = () => `painted_bowl_v19_${warmIntensity}_${hazeStrength}`;
  return mat;
}

const CHARACTER_PAINTED_DECLARATIONS = /* glsl */ `
varying vec2 vGFUv;
varying vec3 vGFBindPos;
uniform sampler2D uBrushMap;
uniform vec3 uGFKeyWorld;
uniform vec3 uGFTeamRimColor;
uniform float uGFTeamRimStrength;
float gfSkin = 0.0;
vec3 sampleCharBrush(vec2 uv, float skinMask) {
  // Stable UV-anchored multi-scale gouache planes (zero screen-space noise,
  // zero time flicker, zero micro-grid blotches). Broad form planes on cloth/limbs
  // soften gently on skin so eyes, brows, nose, and lips stay razor-readable.
  mat2 rotA = mat2(0.9659, 0.2588, -0.2588, 0.9659);   // +15 deg chisel sweep
  mat2 rotB = mat2(0.9063, -0.4226, 0.4226, 0.9063);   // -25 deg cross-plane
  float broadScale = mix(3.8, 5.4, skinMask);
  float detailScale = mix(8.6, 11.5, skinMask);
  vec2 uvA = rotA * (uv * broadScale);
  vec3 bA = texture2D(uBrushMap, uvA).rgb;
  vec2 warp = (bA.rg - 0.5) * mix(0.22, 0.10, skinMask);
  vec2 uvB = rotB * (uv * detailScale) + warp + vec2(0.27, 0.19);
  vec3 bB = texture2D(uBrushMap, uvB).rgb;
  // Expand mipmapped Canvas2D brush map into decisive flat-brush gouache planes
  float broad = clamp((mix(bA.r, bB.r, 0.34) - 0.5) * 2.8 + 0.5, 0.0, 1.0);
  float stroke = clamp((mix(bB.b, bA.g, 0.44) - 0.5) * 2.5 + 0.5, 0.0, 1.0);
  float dry = clamp((bB.g - 0.5) * 2.2 + 0.5, 0.0, 1.0);
  return vec3(broad, stroke, dry);
}
`;

const CHARACTER_PAINTED_GRADIENT = /* glsl */ `
vec3 getGradientIrradiance(vec3 n, vec3 lightDirection) {
  vec3 cb = sampleCharBrush(vGFUv, gfSkin);
  float nl = dot(n, lightDirection);
  // Coherent brush-shaped light/shadow terminators (bold planes on cloth, gentler on facial skin)
  float warpAmp = mix(0.42, 0.16, gfSkin);
  float strokeAmp = mix(0.16, 0.06, gfSkin);
  float boundary = nl + (cb.x - 0.5) * warpAmp + (cb.y - 0.5) * strokeAmp;
  float aa = max(fwidth(boundary) * 0.85, 0.007);
  float midBand = smoothstep(0.10 - aa, 0.10 + aa, boundary);
  float litBand = smoothstep(0.56 - aa, 0.56 + aa, boundary);
  float catchBand = smoothstep(0.84 - aa, 0.84 + aa, boundary);
  // Softer, flatter cartoon/gouache contrast: lift deepest darks into unified cool slate/rose mid-darks
  // so 2D painted planes dominate over harsh 3D shading while faces & active hero silhouette stay crisp!
  vec3 shadowPlane = mix(vec3(0.24, 0.33, 0.48), vec3(0.46, 0.31, 0.33), gfSkin);
  vec3 halfPlane = mix(vec3(0.54, 0.62, 0.74), vec3(0.82, 0.64, 0.53), gfSkin);
  vec3 litPlane = mix(vec3(1.04, 0.99, 0.88), vec3(1.08, 0.98, 0.85), gfSkin);
  vec3 irradiance = mix(shadowPlane, halfPlane, midBand);
  irradiance = mix(irradiance, litPlane, litBand);
  // Matte graphic painted highlight dab (restrained so cartoon planes stay flat & cohesive)
  float catchMask = catchBand * smoothstep(0.42, 0.72, cb.y) * mix(0.85, 0.30, gfSkin);
  return irradiance + vec3(0.12, 0.08, 0.03) * catchMask;
}
`;

/**
 * Char-V9 Character Painted-Light Shader (isolated character-only prototype):
 * - Replaces smooth 3D Lambertian + hemisphere shading with brush-shaped warm/cool value planes
 * - UV-locked multi-scale organic gouache brush planes (zero screen-space noise, zero time flicker)
 * - Preserves facial feature readability, warm skin midtones, and original albedo detail
 * - Graphic matte warm key rim + restrained cool shadow bounce rim
 */
export function makeCharacterToonMaterial({
  map = null,
  accentColor = '#2de6ff',
  teamRimColor = null,
  side = THREE.FrontSide,
} = {}) {
  const brushTex = getPainterlyBrushTexture();
  const mat = new THREE.MeshToonMaterial({
    color: '#ffffff',
    map,
    gradientMap: getToonGradientMap('arcane'),
    side,
    emissive: new THREE.Color(accentColor),
    emissiveIntensity: 0.0,
  });

  const rimColVec = new THREE.Color(teamRimColor || '#2ee8ff');
  const rimStrength = teamRimColor ? 0.36 : 0.0;
  mat.userData.teamRimColor = rimColVec;
  mat.userData.teamRimStrength = rimStrength;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBrushMap = { value: brushTex };
    shader.uniforms.uGFKeyWorld = { value: new THREE.Vector3(18, 22, 16).normalize() };
    shader.uniforms.uGFTeamRimColor = { value: rimColVec };
    shader.uniforms.uGFTeamRimStrength = { value: rimStrength };
    mat.userData._shaderUniforms = shader.uniforms;

    shader.vertexShader =
      `varying vec2 vGFUv;\nvarying vec3 vGFBindPos;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvGFUv = uv;\nvGFBindPos = position;`,
      );

    shader.fragmentShader = CHARACTER_PAINTED_DECLARATIONS + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <gradientmap_pars_fragment>',
      CHARACTER_PAINTED_GRADIENT,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      /* glsl */ `
      #include <map_fragment>
      gfSkin = smoothstep(0.025, 0.14, diffuseColor.r - diffuseColor.g)
        * smoothstep(0.025, 0.19, diffuseColor.r - diffuseColor.b)
        * smoothstep(0.15, 0.50, diffuseColor.r);
      `,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <lights_fragment_end>',
      /* glsl */ `
      #include <lights_fragment_end>
      // Replace smooth continuous 3D hemisphere ambient fill with stepped brush-shaped painted fill
      // so cylindrical limbs & cloth fold into crisp 2D gouache planes instead of smooth 3D gradients.
      vec3 gfAmbB = sampleCharBrush(vGFUv, gfSkin);
      vec3 gfUpV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
      float gfUpDot = dot(normalize(normal), gfUpV);
      float gfAmbField = gfUpDot + (gfAmbB.x - 0.5) * mix(0.32, 0.14, gfSkin);
      float gfAmbAA = max(fwidth(gfAmbField) * 0.95, 0.010);
      float gfAmbStep = smoothstep(-0.04 - gfAmbAA, -0.04 + gfAmbAA, gfAmbField);
      vec3 gfAmbShadow = mix(vec3(0.14, 0.20, 0.31), vec3(0.24, 0.17, 0.18), gfSkin);
      vec3 gfAmbSky = mix(vec3(0.22, 0.28, 0.37), vec3(0.28, 0.22, 0.19), gfSkin);
      reflectedLight.indirectDiffuse = diffuseColor.rgb * mix(gfAmbShadow, gfAmbSky, gfAmbStep);
      `,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      /* glsl */ `
      vec3 gfB = sampleCharBrush(vGFUv, gfSkin);
      vec3 gfKey = normalize((viewMatrix * vec4(uGFKeyWorld, 0.0)).xyz);
      vec3 gfN = normalize(normal);
      vec3 gfVDir = normalize(vViewPosition);
      float gfNL = dot(gfN, gfKey);
      float gfNV = max(dot(gfN, gfVDir), 0.0);
      float gfRim = 1.0 - gfNV;

      // Subtle painted plane facet modulation (stronger on cloth/boots, gentle on facial skin)
      float gfPlaneFacet = 1.0 + (gfB.x - 0.5) * mix(0.14, 0.04, gfSkin) + (gfB.z - 0.5) * mix(0.05, 0.015, gfSkin);
      outgoingLight *= gfPlaneFacet;

      // V21 Matte Hand-Painted Arcane Gouache Pass:
      // Eliminate plastic/latex white specular glare on dark obsidian/navy armor (NOVA #7 & ZANE #11)
      // via luminance mask smoothstep(0.08, 0.38, lum) and ~65% specular reduction into soft warm gouache catches.
      float gfAlbedoLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
      float gfMatteLumMask = smoothstep(0.08, 0.38, gfAlbedoLum);
      vec3 gfHalfKey = normalize(gfKey + gfVDir);
      float gfSpecRaw = pow(max(dot(gfN, gfHalfKey), 0.0), mix(14.0, 22.0, gfSkin));
      float gfSpecField = gfSpecRaw + (gfB.y - 0.5) * mix(0.20, 0.07, gfSkin);
      float gfSpecAA = max(fwidth(gfSpecField) * 1.1, 0.014);
      float gfSpecBroad = smoothstep(0.36 - gfSpecAA, 0.36 + gfSpecAA, gfSpecField) * smoothstep(0.02, 0.28, gfNL) * gfMatteLumMask;
      float gfSpecGlint = smoothstep(0.72 - gfSpecAA, 0.72 + gfSpecAA, gfSpecField) * smoothstep(0.10, 0.36, gfNL) * gfMatteLumMask;
      float gfClothBoost = mix(1.0, 0.20, gfSkin);
      outgoingLight += mix(diffuseColor.rgb, vec3(0.96, 0.88, 0.72), 0.28) * (gfSpecBroad * 0.085 + gfSpecGlint * 0.15) * gfClothBoost;

      // Restrained secondary cool stadium gouache catch (luminance-masked so dark armor stays matte)
      vec3 gfCoolKey = normalize((viewMatrix * vec4(-24.0, 24.0, -26.0, 0.0)).xyz);
      float gfCoolSpec = smoothstep(0.58 - gfSpecAA, 0.58 + gfSpecAA, pow(max(dot(gfN, normalize(gfCoolKey + gfVDir)), 0.0), 14.0) + (gfB.x - 0.5) * 0.14) * gfMatteLumMask;
      outgoingLight += vec3(0.16, 0.38, 0.54) * gfCoolSpec * 0.075 * gfClothBoost;

      // Subtle Dual Painted Rim: Warm Sunlit-Gold Primary Rim + Cool Arena Rim (no white blowout on dark armor)
      float gfWarmRimField = gfRim + (gfB.y - 0.5) * 0.16;
      float gfRimAA = max(fwidth(gfWarmRimField) * 1.1, 0.015);
      float gfWarmRim = smoothstep(0.48 - gfRimAA, 0.48 + gfRimAA, gfWarmRimField)
        * smoothstep(0.04, 0.32, gfNL);
      float gfWarmRimHot = smoothstep(0.72 - gfRimAA, 0.72 + gfRimAA, gfWarmRimField)
        * smoothstep(0.12, 0.42, gfNL);
      outgoingLight += (diffuseColor.rgb * vec3(0.52, 0.36, 0.16) * gfWarmRim + vec3(0.28, 0.21, 0.10) * gfWarmRimHot * (0.35 + 0.65 * gfMatteLumMask)) * mix(1.0, 0.38, gfSkin);

      // Cool electric-cyan secondary sky/arena rim on opposite shadowed silhouette (strictly ascending smoothstep!)
      float gfCoolRim = smoothstep(0.54 - gfRimAA, 0.54 + gfRimAA, gfRim + (gfB.x - 0.5) * 0.12)
        * (1.0 - smoothstep(-0.22, 0.18, gfNL));
      outgoingLight += vec3(0.14, 0.38, 0.56) * gfCoolRim * mix(0.78, 0.22, gfSkin);

      // V30 Unmistakable Team Silhouette Rim Tint (BLUE #2ee8ff vs RIVAL #ff3b5c, skin-protected!)
      float gfTeamRim = smoothstep(0.54, 0.90, gfRim);
      outgoingLight += uGFTeamRimColor * gfTeamRim * (1.0 - gfSkin * 0.85) * uGFTeamRimStrength;

      // Warm skin shadow bounce preserving lively facial midtones without turning skin blue
      outgoingLight += diffuseColor.rgb * vec3(0.14, 0.052, 0.016) * gfSkin * (1.0 - max(gfNL, 0.0));

      // Crisp dark-indigo graphic grazing edge accent anchoring flat 2D Arcane planes on cloth/armor
      float gfCrease = 1.0 - smoothstep(0.08, 0.25, gfNV);
      outgoingLight *= 1.0 - gfCrease * mix(0.19 + gfB.x * 0.08, 0.045, gfSkin);

      #include <opaque_fragment>
      `,
    );
  };
  mat.customProgramCacheKey = () => 'character_painted_matte_arcane_v21';
  return mat;
}

/**
 * V18 Arcane Painted Specular Ball Material:
 * Adds crisp 2-step cel-specular stadium floodlight glints (warm sunlit-gold + cool cyan)
 * and Fresnel rim glare so the soccer ball sparkles cleanly as it spins through the air!
 */
export function makeArcaneBallMaterial({
  map = null,
  emissive = '#2de6ff',
} = {}) {
  const mat = new THREE.MeshToonMaterial({
    map,
    gradientMap: getToonGradientMap(3),
    emissive: new THREE.Color(emissive),
    emissiveIntensity: 0.0,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBallWarmKey = { value: new THREE.Vector3(24, 26, -24).normalize() };
    shader.uniforms.uBallCoolKey = { value: new THREE.Vector3(-24, 24, -24).normalize() };

    shader.fragmentShader =
      `uniform vec3 uBallWarmKey;\nuniform vec3 uBallCoolKey;\n` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        /* glsl */ `
        vec3 bN = normalize(normal);
        vec3 bV = normalize(vViewPosition);
        vec3 bWarm = normalize((viewMatrix * vec4(uBallWarmKey, 0.0)).xyz);
        vec3 bCool = normalize((viewMatrix * vec4(uBallCoolKey, 0.0)).xyz);
        float bNL = dot(bN, bWarm);
        float bRim = 1.0 - max(dot(bN, bV), 0.0);

        // 2-step crisp cel-specular floodlight glints as ball spins through the air
        float bSpecW = pow(max(dot(bN, normalize(bWarm + bV)), 0.0), 26.0);
        float bSpecC = pow(max(dot(bN, normalize(bCool + bV)), 0.0), 22.0);
        float bGlintBroad = smoothstep(0.28, 0.42, bSpecW);
        float bGlintHot = smoothstep(0.66, 0.80, bSpecW);
        float bGlintCool = smoothstep(0.46, 0.64, bSpecC);

        outgoingLight += vec3(1.0, 0.94, 0.78) * (bGlintBroad * 0.28 + bGlintHot * 0.62);
        outgoingLight += vec3(0.36, 0.84, 1.0) * bGlintCool * 0.34;

        // Dual warm-gold + cool-cyan stadium rim glare
        float bWarmRim = smoothstep(0.50, 0.76, bRim) * smoothstep(0.05, 0.45, bNL);
        float bCoolRim = smoothstep(0.54, 0.80, bRim) * (1.0 - smoothstep(-0.20, 0.20, bNL));
        outgoingLight += vec3(0.65, 0.48, 0.20) * bWarmRim * 0.72;
        outgoingLight += vec3(0.18, 0.56, 0.76) * bCoolRim * 0.68;

        #include <opaque_fragment>
        `,
      );
  };
  mat.customProgramCacheKey = () => 'arcane_ball_sheen_v18';
  return mat;
}

/**
 * Crisp dark-indigo varied-pressure Arcane ink contour for SkinnedMeshes (V21 sharpened).
 */
export function makeSkinnedOutlineMaterial({
  color = '#121a2b',
  thickness = 0.0048,
  fadeStart = 14.0,
  fadeEnd = 42.0,
} = {}) {
  const mat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.86,
    depthWrite: true,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uGFWidth = { value: thickness * 1.18 };
    shader.uniforms.uGFFadeStart = { value: fadeStart };
    shader.uniforms.uGFFadeEnd = { value: fadeEnd };

    shader.vertexShader =
      `uniform float uGFWidth;\nvarying vec3 vGFInk;\nvarying float vGFDistance;\n` +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        /* glsl */ `
        vGFInk = position;
        vec4 gfMV = modelViewMatrix * vec4(transformed, 1.0);
        vGFDistance = -gfMV.z;
        float gfLine = 0.78 + 0.24 * sin(position.y * 17.0 + position.x * 11.0 + position.z * 7.0);
        transformed += normalize(objectNormal) * uGFWidth * gfLine * clamp(vGFDistance * 0.105, 0.62, 1.54);
        #include <project_vertex>
        `,
      );

    shader.fragmentShader =
      `uniform float uGFFadeStart;\nuniform float uGFFadeEnd;\nvarying vec3 vGFInk;\nvarying float vGFDistance;\n` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        /* glsl */ `
        float gfFade = 1.0 - smoothstep(uGFFadeStart, uGFFadeEnd, vGFDistance);
        if (gfFade < 0.06) discard;
        float gfPressure = 0.80 + 0.20 * smoothstep(-0.7, 0.65, sin(vGFInk.y * 13.0 + vGFInk.z * 5.0));
        diffuseColor.a *= gfFade * gfPressure;
        #include <opaque_fragment>
        `,
      );
  };
  mat.customProgramCacheKey = () => 'skinned_varied_ink_arcane_v21';
  return mat;
}

/**
 * Softer distance-faded selective slate-indigo ink contour for static architecture & ball
 * (keeps distant background geometry soft so foreground players & brushed turf stand out).
 */
const cachedOutlineMats = new Map();

export function makeOutlineMaterial({
  color = '#1c2638',
  thickness = 0.022,
  fadeStart = 16.0,
  fadeEnd = 52.0,
} = {}) {
  const key = `${color}_${thickness}_${fadeStart}_${fadeEnd}`;
  if (cachedOutlineMats.has(key)) return cachedOutlineMats.get(key);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: true,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uThickness: { value: thickness },
      uFadeStart: { value: fadeStart },
      uFadeEnd: { value: fadeEnd },
    },
    vertexShader: /* glsl */ `
      uniform float uThickness;
      varying float vCamDist;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vCamDist = -mvPos.z;
        float distScale = clamp(vCamDist * 0.038, 0.55, 1.75);
        vec3 extruded = position + normal * (uThickness * distScale);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uFadeStart;
      uniform float uFadeEnd;
      varying float vCamDist;
      void main() {
        float alpha = 1.0 - smoothstep(uFadeStart, uFadeEnd, vCamDist);
        if (alpha < 0.05) discard;
        gl_FragColor = vec4(uColor, alpha * 0.48);
      }
    `,
  });
  cachedOutlineMats.set(key, mat);
  return mat;
}

export function attachToonOutline(mesh, opts = {}) {
  const outline = new THREE.Mesh(mesh.geometry, makeOutlineMaterial(opts));
  outline.name = `${mesh.name || 'Mesh'}_Outline`;
  outline.castShadow = false;
  outline.receiveShadow = false;
  mesh.add(outline);
  return outline;
}
