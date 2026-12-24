import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  getToonGradientMap,
  makeToonMaterial,
  makePainterlyPitchMaterial,
  makePaintedChalkMaterial,
  makePaintedBowlMaterial,
  attachToonOutline,
} from './toonShader.js';
import { paintGouacheOverlay } from './painterlyTextures.js';
import { makeFloodlightBankMaterial, buildArcaneFloodlightRig } from './arcaneLighting.js';

export const PITCH_CONFIG = {
  width: 38,        // X: -19 to +19
  length: 52,       // Z: -26 to +26
  halfW: 19,
  halfL: 26,
  goalHalfW: 3.2,
  goalHeight: 2.45,
  goalDepth: 1.9,
  northGoalZ: -26,
  southGoalZ: 26,
};

/**
 * V7 Arcane-Painted Dark Steel Cage Stadium (matches F0CPZLAEE76 direction):
 * - Muted painterly olive-sage-slate turf with broad horizontal gouache brush strokes,
 *   warm sunlit ochre-olive pools vs cool indigo-slate edge shadows, and weathered cream lines.
 * - Dark weathered steel-indigo concrete stadium walls with broad angular light/shadow planes
 *   and stylized painted Arcane emblems/murals (ZERO generic grey pill streaks, ZERO dots!).
 * - Warm amber-gold distant cityscape glow filtering softly through angled dark steel wire cage.
 * - Warm tungsten-lit upper architectural skybox arches paired with crisp cyan neon strips.
 * - Weathered warm-ivory painted goalposts with subtle rust/ochre sunlit brushwork.
 */
// Fallback surroundings without the splat: a slope from behind the barrier up to the panorama wall,
// textured with the same panorama. Each vertex takes the panorama pixel it covers when seen from the
// pitch centre, so field-level views match the panorama and top views show its stands, not a dark floor.
const PANO_SLOPE = {
  segments: 128,
  rings: 14,
  innerHalfX: 22.4,
  innerHalfZ: 29.4,
  innerExponent: 8,
  innerHeight: 1.1,
  outerRadius: 61.6,
  outerHeight: 12.0,
  eyeHeight: 3.0,
  panoRadius: 62,
  panoBottom: -0.5,
  panoHeight: 50,
};

function buildPanoramaSlope(panoTex) {
  const n = PANO_SLOPE.segments;
  const positions = [];
  const uvs = [];
  for (let r = 0; r <= PANO_SLOPE.rings; r++) {
    const k = r / PANO_SLOPE.rings;
    const h = PANO_SLOPE.innerHeight + (PANO_SLOPE.outerHeight - PANO_SLOPE.innerHeight) * k;
    for (let j = 0; j <= n; j++) {
      const theta = (j / n) * Math.PI * 2;
      const sn = Math.sin(theta);
      const cs = Math.cos(theta);
      const e = 2 / PANO_SLOPE.innerExponent;
      const ix = PANO_SLOPE.innerHalfX * Math.sign(sn) * Math.abs(sn) ** e;
      const iz = PANO_SLOPE.innerHalfZ * Math.sign(cs) * Math.abs(cs) ** e;
      const x = ix + (sn * PANO_SLOPE.outerRadius - ix) * k;
      const z = iz + (cs * PANO_SLOPE.outerRadius - iz) * k;
      positions.push(x, h, z);
      const dist = Math.max(1, Math.hypot(x, z));
      const yOnPano = PANO_SLOPE.eyeHeight + (h - PANO_SLOPE.eyeHeight) * (PANO_SLOPE.panoRadius / dist);
      const v = Math.min(1, Math.max(0.002, (yOnPano - PANO_SLOPE.panoBottom) / PANO_SLOPE.panoHeight));
      uvs.push(j / n, v);
    }
  }
  const idx = [];
  const stride = n + 1;
  for (let r = 0; r < PANO_SLOPE.rings; r++) {
    for (let j = 0; j < n; j++) {
      const a = r * stride + j;
      idx.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(idx);
  const mesh = new THREE.Mesh(geom, new THREE.MeshBasicMaterial({ map: panoTex, side: THREE.DoubleSide, fog: false }));
  mesh.name = 'PanoramaSlopeFallback';
  mesh.userData.noBatch = true;
  return mesh;
}

export function buildStadium(scene) {
  const stadiumGroup = new THREE.Group();
  stadiumGroup.name = 'GenesisArcaneDarkCageArenaV7';
  const gradEnv = getToonGradientMap('env');

  // ---- 1. V27 Deep Starlit Twilight Sky Dome (#070c1c) + Concept C Neo-Hextech Colosseum Panorama ----
  const skyUniforms = {
    uTime: { value: 0 },
    uTopColor: { value: new THREE.Color('#070c1c') },
    uMidColor: { value: new THREE.Color('#0c152e') },
    uHorizonColor: { value: new THREE.Color('#182546') },
    uAmberGlow: { value: new THREE.Color('#8e5838') },
    uCloudColor: { value: new THREE.Color('#223358') },
  };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uAmberGlow;
      uniform vec3 uCloudColor;
      varying vec3 vWorldDir;
      void main() {
        float h = clamp(vWorldDir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.02, 0.30, h));
        col = mix(col, uTopColor, smoothstep(0.28, 0.82, h));

        // Warm atmospheric golden-amber horizon wash behind stadium arches
        float az = atan(vWorldDir.z, vWorldDir.x);
        float glowBand = (1.0 - smoothstep(0.0, 0.22, h)) * (0.55 + 0.45 * sin(az * 2.0 + 0.8));
        col = mix(col, uAmberGlow, glowBand * 0.42);

        float w1 = sin(az * 4.0 + uTime * 0.022) * 0.036 + sin(az * 9.0 - uTime * 0.015) * 0.015;
        float band1 = smoothstep(0.15, 0.18, h + w1) * (1.0 - smoothstep(0.25, 0.29, h + w1));
        float w2 = cos(az * 6.0 - uTime * 0.020) * 0.025;
        float band2 = smoothstep(0.32, 0.35, h + w2) * (1.0 - smoothstep(0.39, 0.43, h + w2));
        float cloud = clamp(band1 * 0.38 + band2 * 0.25, 0.0, 0.48);
        col = mix(col, uCloudColor, cloud);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(148, 36, 20), skyMat);
  stadiumGroup.add(skyDome);

  // ---- 1B. Subtle High Starlit Cloud Deck (Above Open-Top Neo-Hextech Colosseum!) ----
  const buildParallaxCloudDeckTex = () => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 256;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 1024, 256);

    const puffs = [
      [110, 148, 130, 52], [240, 130, 150, 58], [390, 152, 118, 46],
      [560, 134, 165, 60], [740, 150, 142, 52], [910, 138, 150, 56],
    ];
    for (const [cx, cy, rx, ry] of puffs) {
      g.fillStyle = 'rgba(9, 15, 29, 0.62)';
      g.beginPath();
      g.ellipse(cx, cy + 16, rx, ry * 0.85, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(54, 70, 104, 0.24)';
      g.beginPath();
      g.ellipse(cx + 10, cy - 8, rx * 0.86, ry * 0.68, -0.05, 0, Math.PI * 2);
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
  };

  const cloudLayer = new THREE.Mesh(
    new THREE.CylinderGeometry(102, 102, 34, 48, 1, true),
    new THREE.MeshBasicMaterial({ map: buildParallaxCloudDeckTex(), transparent: true, opacity: 0.56, side: THREE.BackSide, depthWrite: false }),
  );
  cloudLayer.position.y = 48;
  stadiumGroup.add(cloudLayer);

  // ---- 2. V30 Concept-Art Arcane Hand-Painted Brushstroke Grass + Normal Map ----
  const turfLoader = new THREE.TextureLoader();
  const turfAlbedoTex = turfLoader.load('./assets/turf_albedo_v30.webp');
  turfAlbedoTex.colorSpace = THREE.SRGBColorSpace;
  turfAlbedoTex.wrapS = turfAlbedoTex.wrapT = THREE.RepeatWrapping;
  turfAlbedoTex.repeat.set(9, 12);
  turfAlbedoTex.minFilter = THREE.LinearMipmapLinearFilter;
  turfAlbedoTex.magFilter = THREE.LinearFilter;
  turfAlbedoTex.generateMipmaps = true;
  turfAlbedoTex.anisotropy = 16;

  const turfNormalTex = turfLoader.load('./assets/turf_normal_v30.webp');
  turfNormalTex.wrapS = turfNormalTex.wrapT = THREE.RepeatWrapping;
  turfNormalTex.repeat.set(9, 12);
  turfNormalTex.minFilter = THREE.LinearMipmapLinearFilter;
  turfNormalTex.magFilter = THREE.LinearFilter;
  turfNormalTex.generateMipmaps = true;
  turfNormalTex.anisotropy = 16;

  const apronMat = makeToonMaterial({ color: '#141c28' });
  const apron = new THREE.Mesh(new THREE.CircleGeometry(72, 64).rotateX(-Math.PI / 2), apronMat);
  apron.position.y = -0.025;
  apron.receiveShadow = true;
  apron.userData.noBatch = true;
  stadiumGroup.add(apron);

  const trackMat = makeToonMaterial({ color: '#1d2736' });
  const track = new THREE.Mesh(
    new THREE.PlaneGeometry(PITCH_CONFIG.width + 6.4, PITCH_CONFIG.length + 6.4).rotateX(-Math.PI / 2),
    trackMat,
  );
  track.position.y = -0.012;
  track.receiveShadow = true;
  stadiumGroup.add(track);

  // Procedural second distinct Arcane brush variant (0 KB network weight, color-matched to V30 olive-emerald)
  const turfAltTex = (() => {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    let s = 31415927;
    const rng = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const drawWrapped = (x, y, pad, fn) => {
      for (const ox of [-size, 0, size]) {
        const px = x + ox;
        if (px < -pad || px > size + pad) continue;
        for (const oy of [-size, 0, size]) {
          const py = y + oy;
          if (py < -pad || py > size + pad) continue;
          fn(px, py);
        }
      }
    };
    // Exact V30 midtone olive-emerald base so blending is completely seamless
    g.fillStyle = '#436e28';
    g.fillRect(0, 0, size, size);
    const pal = [
      [96, 128, 46],  // warm sunlit V30 olive-gold
      [78, 118, 42],  // bright V30 spring moss
      [62, 104, 42],  // mid V30 emerald-olive
      [48, 92, 42],   // cool sage-emerald
      [38, 78, 38],   // deep pine-olive shadow
    ];
    // Broad organic curved gouache brush washes (distinct from V30's spiky tufts)
    for (let i = 0; i < 160; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const len = 70 + rng() * 120;
      const wid = 28 + rng() * 52;
      const ang = (rng() - 0.5) * Math.PI;
      const col = pal[Math.floor(rng() * pal.length)];
      const fill = `rgba(${col[0]},${col[1]},${col[2]},${(0.18 + rng() * 0.16).toFixed(3)})`;
      drawWrapped(x, y, len * 0.65, (px, py) => {
        g.save();
        g.translate(px, py);
        g.rotate(ang);
        g.fillStyle = fill;
        g.beginPath();
        g.moveTo(-len * 0.5, -wid * 0.2);
        g.quadraticCurveTo(0, -wid * 0.58, len * 0.5, -wid * 0.14);
        g.quadraticCurveTo(0.06 * len, wid * 0.54, -len * 0.5, wid * 0.24);
        g.closePath();
        g.fill();
        g.restore();
      });
    }
    // Layered medium painterly dry-brush sweeps
    for (let i = 0; i < 240; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const len = 30 + rng() * 62;
      const wid = 8 + rng() * 16;
      const ang = (rng() - 0.5) * Math.PI;
      const col = pal[Math.floor(rng() * pal.length)];
      const fill = `rgba(${col[0]},${col[1]},${col[2]},${(0.16 + rng() * 0.14).toFixed(3)})`;
      drawWrapped(x, y, len * 0.65, (px, py) => {
        g.save();
        g.translate(px, py);
        g.rotate(ang);
        g.fillStyle = fill;
        g.beginPath();
        g.ellipse(0, 0, len * 0.5, wid * 0.5, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      });
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  })();

  const pitchMat = new THREE.MeshStandardMaterial({
    map: turfAlbedoTex,
    normalMap: turfNormalTex,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.88,
    metalness: 0.02,
    envMapIntensity: 0.65,
  });
  // Multi-octave aperiodic anti-tiling on V30 brushstroke grass:
  // - Near camera: keeps v63's exact crisp 3-tap simplex/hex V30 look & texel size
  // - Mid/Far: blends 3 non-integer domain-warped brush octaves (1x, 2.73x, 7.31x) + a second distinct
  //   painted brush variant selected by low-frequency noise + fades high-freq detail into a macro
  //   10-40m aperiodic painted color field so zero periodic peak remains from Orbital/Broadcast.
  pitchMat.onBeforeCompile = (shader) => {
    shader.uniforms.uAltTurfMap = { value: turfAltTex };

    shader.vertexShader =
      `varying vec3 vTurfWorldPos;\n` +
      shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>\nvTurfWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n`,
      );

    shader.fragmentShader =
      /* glsl */ `
      uniform sampler2D uAltTurfMap;
      varying vec3 vTurfWorldPos;

      vec2 turfHash2(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.xx + p3.yz) * p3.zy);
      }

      float turfHash1(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      float turfValueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(turfHash1(i), turfHash1(i + vec2(1.0, 0.0)), u.x),
          mix(turfHash1(i + vec2(0.0, 1.0)), turfHash1(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float turfFbm(vec2 p) {
        float v = 0.0;
        v += 0.56 * turfValueNoise(p);
        v += 0.29 * turfValueNoise(mat2(0.80, -0.60, 0.60, 0.80) * p * 2.07 + vec2(13.1, 7.7));
        v += 0.15 * turfValueNoise(mat2(-0.54, -0.84, 0.84, -0.54) * p * 4.31 + vec2(4.9, 19.3));
        return v;
      }

      mat2 turfRot(float a) {
        float c = cos(a);
        float s = sin(a);
        return mat2(c, -s, s, c);
      }

      void turfHexGrid(vec2 uv, out vec2 v1, out vec2 v2, out vec2 v3, out vec3 w) {
        // Equilateral triangle / hex lattice for seamless 3-tap stochastic tiling
        const mat2 toSkew = mat2(1.0, 0.0, -0.57735027, 1.15470054);
        vec2 sk = toSkew * uv;
        vec2 base = floor(sk);
        vec3 b = vec3(fract(sk), 0.0);
        b.z = 1.0 - b.x - b.y;
        if (b.z > 0.0) {
          w = vec3(b.z, b.y, b.x);
          v1 = base;
          v2 = base + vec2(0.0, 1.0);
          v3 = base + vec2(1.0, 0.0);
        } else {
          w = vec3(-b.z, 1.0 - b.y, 1.0 - b.x);
          v1 = base + vec2(1.0, 1.0);
          v2 = base + vec2(1.0, 0.0);
          v3 = base + vec2(0.0, 1.0);
        }
        w = pow(max(w, vec3(1e-4)), vec3(5.0));
        w /= (w.x + w.y + w.z);
      }
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      /* glsl */ `
      #ifdef USE_MAP
        vec2 tUv = vMapUv;
        vec2 tDdx = dFdx(tUv);
        vec2 tDdy = dFdy(tUv);
        vec2 wXZ = vTurfWorldPos.xz;
        float turfCamDist = length(vViewPosition);

        // ---- 1. Near-camera 1x octave (exact v63 crisp 3-tap simplex/hex stochastic V30 look) ----
        float nearWeight = 1.0 - smoothstep(7.5, 22.0, turfCamDist);
        vec2 hv1, hv2, hv3;
        vec3 hw;
        mat2 r1, r2, r3;
        vec2 uv1, uv2, uv3;
        vec3 oct1 = vec3(0.088, 0.168, 0.042);
        if (nearWeight > 0.01) {
          turfHexGrid(tUv * 0.85, hv1, hv2, hv3, hw);
          r1 = turfRot(turfHash1(hv1 + 17.3) * 6.2831853);
          r2 = turfRot(turfHash1(hv2 + 17.3) * 6.2831853);
          r3 = turfRot(turfHash1(hv3 + 17.3) * 6.2831853);

          uv1 = r1 * tUv + turfHash2(hv1);
          uv2 = r2 * tUv + turfHash2(hv2);
          uv3 = r3 * tUv + turfHash2(hv3);

          vec3 c1 = texture2DGradEXT(map, uv1, r1 * tDdx, r1 * tDdy).rgb;
          vec3 c2 = texture2DGradEXT(map, uv2, r2 * tDdx, r2 * tDdy).rgb;
          vec3 c3 = texture2DGradEXT(map, uv3, r3 * tDdx, r3 * tDdy).rgb;

          oct1 = c1 * hw.x + c2 * hw.y + c3 * hw.z;
          float varBoost = min(1.26, inversesqrt(max(dot(hw, hw), 0.34)));
          vec3 meanV30 = vec3(0.088, 0.168, 0.042);
          oct1 = max(vec3(0.0), meanV30 + (oct1 - meanV30) * mix(1.0, varBoost, 0.65));
        }

        // ---- 2. Multi-scale octaves at unrelated scales (2.73x, 7.31x) with gentle non-swirly warp ----
        float warpX = turfFbm(wXZ * 0.065 + vec2(2.3, 9.1)) - 0.5;
        float warpY = turfFbm(wXZ * 0.065 + vec2(17.9, -4.6)) - 0.5;
        vec2 gentleWarp = vec2(warpX, warpY);

        // Octave 2: 2.73x larger scale (freq 0.3663), rotated +37.4 deg
        mat2 rot2 = mat2(0.7944, -0.6074, 0.6074, 0.7944);
        vec2 uvOct2 = rot2 * (tUv * 0.3663) + gentleWarp * 0.24 + vec2(0.31, 0.67);
        vec3 oct2 = texture2DGradEXT(map, uvOct2, rot2 * tDdx * 0.3663, rot2 * tDdy * 0.3663).rgb;

        // Octave 3: 7.31x larger scale (freq 0.1368), rotated -61.8 deg, mirrored X
        mat2 rot3 = mat2(0.4726, 0.8813, -0.8813, 0.4726);
        vec2 uvOct3 = rot3 * (vec2(-tUv.x, tUv.y) * 0.1368) - gentleWarp * 0.18 + vec2(0.73, 0.19);
        vec3 oct3 = texture2DGradEXT(map, uvOct3, rot3 * tDdx * 0.1368, rot3 * tDdy * 0.1368).rgb;

        // ---- 3. Second distinct painted brush variant chosen by low-frequency noise mask ----
        mat2 rotAlt = mat2(-0.3907, -0.9205, 0.9205, -0.3907); // +113 deg unrelated angle
        vec2 uvAlt = rotAlt * (tUv * 0.217) + gentleWarp * 0.28 + vec2(0.53, 0.29);
        vec3 altBrush = texture2DGradEXT(uAltTurfMap, uvAlt, rotAlt * tDdx * 0.217, rotAlt * tDdy * 0.217).rgb;
        vec2 uvAltFar = vec2(tUv.y, -tUv.x) * 0.089 + gentleWarp * 0.20 + vec2(0.14, 0.82);
        vec3 altFar = texture2DGradEXT(uAltTurfMap, uvAltFar, tDdx * 0.089, tDdy * 0.089).rgb;
        vec3 variantCol = mix(altBrush, altFar * vec3(0.95, 1.03, 1.02), smoothstep(14.0, 32.0, turfCamDist));

        float variantMask = smoothstep(0.26, 0.74, turfFbm(wXZ * 0.068 + vec2(6.4, -8.3)));

        // ---- 4. Distance-based weights: crisp v63 near, large scales + aperiodic macro painted field far ----
        float dMid = smoothstep(7.5, 20.0, turfCamDist);
        float dFar = smoothstep(13.0, 30.0, turfCamDist);

        // Near uses 1x oct1; mid transitions cleanly to 2.73x + 7.31x; far drops 1x completely
        vec3 largeOcts = mix(oct2, oct3, 0.45 + 0.40 * dFar);
        vec3 multiOct = mix(largeOcts, oct1, nearWeight * 0.92);
        // Mix in the second distinct painted brush variant via low-freq noise mask
        vec3 brushedCol = mix(multiOct, variantCol, variantMask * (0.12 + 0.56 * dMid));

        // Macro painted color field (10m-40m noise-driven hue/value patches + aperiodic painterly tooth)
        float macro40 = turfValueNoise(wXZ * 0.028 + vec2(1.7, 5.3));                                    // ~36m
        float macro20 = turfValueNoise(mat2(0.84, -0.54, 0.54, 0.84) * (wXZ * 0.056) + vec2(9.4, 2.1)); // ~18m
        float macro10 = turfValueNoise(mat2(-0.48, 0.88, -0.88, -0.48) * (wXZ * 0.105) + vec2(3.8, 14.2)); // ~10m
        float macroHue = macro40 * 0.46 + macro20 * 0.34 + macro10 * 0.20;
        float macroVal = turfValueNoise(mat2(0.62, 0.78, -0.78, 0.62) * (wXZ * 0.044) + vec2(21.5, -7.2)) * 0.65 + macro10 * 0.35;
        // Strictly aperiodic world-space painterly brush grain at ~2.5m-5m so far field stays tactile, never plastic
        float macroTooth = turfFbm(mat2(0.92, -0.39, 0.39, 0.92) * (wXZ * 0.32) + vec2(14.3, -11.7));

        vec3 coolField = vec3(0.068, 0.148, 0.044);
        vec3 midField  = vec3(0.088, 0.168, 0.040);
        vec3 warmField = vec3(0.116, 0.184, 0.036);
        vec3 macroField = mix(coolField, midField, smoothstep(0.24, 0.55, macroHue));
        macroField = mix(macroField, warmField, smoothstep(0.50, 0.80, macroHue));
        macroField *= mix(0.84, 1.16, smoothstep(0.18, 0.82, macroVal));
        macroField *= (0.91 + 0.18 * macroTooth);

        // At distance, smoothly fade periodic brush textures into the aperiodic macro painted field
        vec3 turfRgb = mix(brushedCol, macroField, dFar * 0.68);

        // Subtle coherent 10-40m hue/value patch grading across ALL distances (mowing stripes stay!)
        vec3 macroGrade = mix(vec3(0.88, 0.96, 0.96), vec3(1.12, 1.06, 0.88), smoothstep(0.22, 0.78, macroHue));
        macroGrade *= mix(0.93, 1.07, smoothstep(0.20, 0.80, macroVal));
        turfRgb *= mix(vec3(1.0), macroGrade, 0.55 + 0.35 * dMid);

        diffuseColor *= vec4(turfRgb, 1.0);
      #endif
      `,
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      /* glsl */ `
      #if defined( USE_NORMALMAP_TANGENTSPACE )
        float normFade = nearWeight * (1.0 - smoothstep(10.0, 22.0, turfCamDist));
        if (normFade > 0.01) {
          vec3 n1 = texture2DGradEXT(normalMap, uv1, r1 * tDdx, r1 * tDdy).xyz * 2.0 - 1.0;
          vec3 n2 = texture2DGradEXT(normalMap, uv2, r2 * tDdx, r2 * tDdy).xyz * 2.0 - 1.0;
          vec3 n3 = texture2DGradEXT(normalMap, uv3, r3 * tDdx, r3 * tDdy).xyz * 2.0 - 1.0;
          n1.xy = n1.xy * r1;
          n2.xy = n2.xy * r2;
          n3.xy = n3.xy * r3;
          vec3 mapN = normalize(n1 * hw.x + n2 * hw.y + n3 * hw.z);
          mapN.xy *= normalScale * normFade;
          normal = normalize(tbn * mapN);
        }
      #endif
      `,
    );
  };
  pitchMat.customProgramCacheKey = () => 'v30_arcane_turf_multioctave_v64';
  const pitchMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(PITCH_CONFIG.width + 2.4, PITCH_CONFIG.length + 2.4).rotateX(-Math.PI / 2),
    pitchMat,
  );
  pitchMesh.receiveShadow = true;
  pitchMesh.name = 'AetherPitchSurface';
  stadiumGroup.add(pitchMesh);

  // Subtle mowed stadium stripe band overlay (alpha ~0.07 alternating light/dark mowing bands!)
  const mowedStripeTex = (() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 512;
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    const bands = 12;
    const bh = c.height / bands;
    for (let i = 0; i < bands; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(218, 255, 198, 0.07)' : 'rgba(6, 20, 12, 0.075)';
      g.fillRect(0, i * bh, c.width, bh);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 16;
    return tex;
  })();
  const mowedStripeMat = new THREE.MeshBasicMaterial({
    map: mowedStripeTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mowedStripeMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(PITCH_CONFIG.width + 2.0, PITCH_CONFIG.length + 2.0).rotateX(-Math.PI / 2),
    mowedStripeMat,
  );
  mowedStripeMesh.position.y = 0.008;
  mowedStripeMesh.name = 'MowedStadiumStripeOverlay';
  stadiumGroup.add(mowedStripeMesh);

  // ---- 3. Concept C Crisp Warm Cream-Gold Pitch Markings + Geometric Art-Deco Center Filigree ----
  const chalkTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#e6d39c';
    g.fillRect(0, 0, 256, 64);
    paintGouacheOverlay(g, 256, 64, {
      count: 65,
      seed: 909,
      minLen: 18,
      maxLen: 54,
      minW: 6,
      maxW: 16,
      angle: 0,
      angleSpread: 0.12,
      alpha: 0.24,
      warmColor: [250, 224, 154],
      coolColor: [164, 148, 102],
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 1);
    tex.anisotropy = 16;
    return tex;
  })();
  const lineMat = makePaintedChalkMaterial({
    map: chalkTex,
    halfW: PITCH_CONFIG.halfW,
    halfL: PITCH_CONFIG.halfL,
  });
  lineMat.transparent = true;
  lineMat.depthWrite = false;
  lineMat.polygonOffset = true;
  lineMat.polygonOffsetFactor = -2;
  lineMat.polygonOffsetUnits = -2;
  const { halfW, halfL, goalHalfW, goalHeight, goalDepth } = PITCH_CONFIG;
  const lineY = 0.014;
  const addLineRect = (cx, cz, w, l, t = 0.16) => {
    const parts = [
      [cx, cz - l / 2, w + t, t],
      [cx, cz + l / 2, w + t, t],
      [cx - w / 2, cz, t, l],
      [cx + w / 2, cz, t, l],
    ];
    for (const [x, z, pw, pl] of parts) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, pl).rotateX(-Math.PI / 2), lineMat);
      m.position.set(x, lineY, z);
      m.receiveShadow = true;
      stadiumGroup.add(m);
    }
  };
  addLineRect(0, 0, halfW * 2, halfL * 2, 0.18);
  const halfway = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2, 0.16).rotateX(-Math.PI / 2), lineMat);
  halfway.position.set(0, lineY, 0);
  halfway.receiveShadow = true;
  stadiumGroup.add(halfway);

  const centerRing = new THREE.Mesh(new THREE.RingGeometry(4.5, 4.68, 64).rotateX(-Math.PI / 2), lineMat);
  centerRing.position.set(0, lineY, 0);
  centerRing.receiveShadow = true;
  stadiumGroup.add(centerRing);

  const centerSpot = new THREE.Mesh(new THREE.CircleGeometry(0.30, 24).rotateX(-Math.PI / 2), lineMat);
  centerSpot.position.set(0, lineY + 0.002, 0);
  centerSpot.receiveShadow = true;
  stadiumGroup.add(centerSpot);

  // Subtle Concept C Geometric Antique-Gold Art-Deco Hextech Filigree inside Center Circle
  const centerFiligreeTex = (() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 512, 512);
    g.translate(256, 256);

    // Subtle concentric antique-gold Art-Deco circles & octagon
    g.strokeStyle = 'rgba(232, 194, 110, 0.56)';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(0, 0, 222, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = 'rgba(218, 178, 96, 0.42)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, 0, 152, 0, Math.PI * 2);
    g.stroke();

    // Inner Art-Deco octagon
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const rx = Math.cos(a) * 198;
      const ry = Math.sin(a) * 198;
      if (i === 0) g.moveTo(rx, ry);
      else g.lineTo(rx, ry);
    }
    g.closePath();
    g.stroke();

    // 8-point Piltover Hextech compass star & diamond chevrons
    for (let i = 0; i < 8; i++) {
      g.save();
      g.rotate((i / 8) * Math.PI * 2);
      const major = i % 2 === 0;
      g.strokeStyle = major ? 'rgba(242, 206, 122, 0.62)' : 'rgba(212, 176, 98, 0.36)';
      g.lineWidth = major ? 4.5 : 2.5;
      g.beginPath();
      g.moveTo(0, major ? -56 : -78);
      g.lineTo(0, major ? -224 : -184);
      g.stroke();
      if (major) {
        g.fillStyle = 'rgba(242, 208, 126, 0.55)';
        g.beginPath();
        g.moveTo(0, -172);
        g.lineTo(13, -152);
        g.lineTo(0, -132);
        g.lineTo(-13, -152);
        g.closePath();
        g.fill();
      }
      g.restore();
    }

    // Subtle electric-cyan core ring accent echoing Hextech HUD medallions
    g.strokeStyle = 'rgba(84, 232, 255, 0.34)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(0, 0, 62, 0, Math.PI * 2);
    g.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  })();
  const centerFiligree = new THREE.Mesh(
    new THREE.CircleGeometry(4.52, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: centerFiligreeTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    }),
  );
  centerFiligree.name = 'CenterCircleArcaneFiligree';
  centerFiligree.position.set(0, lineY + 0.001, 0);
  stadiumGroup.add(centerFiligree);

  for (const zSign of [-1, 1]) {
    addLineRect(0, zSign * (halfL - 5.2), 16.5, 10.4, 0.15);
    addLineRect(0, zSign * (halfL - 2.1), 8.2, 4.2, 0.14);
    const penSpot = new THREE.Mesh(new THREE.CircleGeometry(0.2, 18).rotateX(-Math.PI / 2), lineMat);
    penSpot.position.set(0, lineY + 0.002, zSign * (halfL - 7.6));
    penSpot.receiveShadow = true;
    stadiumGroup.add(penSpot);
  }

  // ---- 4. Weathered Painted Off-White Steel Goals (Matches F0CPZLAEE76 Scuffed Painted Posts!) ----
  const postTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#e4e2dc';
    g.fillRect(0, 0, 256, 512);
    paintGouacheOverlay(g, 256, 512, {
      count: 165,
      seed: 313,
      minLen: 20,
      maxLen: 64,
      minW: 8,
      maxW: 22,
      angle: 0.18,
      angleSpread: 0.48,
      alpha: 0.24,
      warmColor: [208, 152, 102], // painterly warm ochre/rust scuff patches matching F0CPZLAEE76
      coolColor: [64, 82, 108],   // cool slate underside wear
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  })();
  const postMat = makeToonMaterial({ map: postTex, color: '#f0eee8' });

  const netTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(188, 204, 218, 0.64)';
    g.lineWidth = 2.6;
    for (let i = -128; i < 256; i += 16) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 128, 128);
      g.stroke();
      g.beginPath();
      g.moveTo(i + 128, 0);
      g.lineTo(i, 128);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 3);
    return tex;
  })();
  const netMat = new THREE.MeshBasicMaterial({
    map: netTex,
    transparent: true,
    opacity: 0.56,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Deformable goal-net ripple panels (pre-allocated Float32Arrays, sleeps at 0.0ms CPU when settled!)
  const goalNetPanels = [];
  let anyGoalNetActive = false;
  let lastGoalNetTime = null;

  const makeDeformableNetPanel = (geom, { zSign, axisIndex, outwardSign, cols, rows, posX, posY, posZ }) => {
    const posAttr = geom.attributes.position;
    posAttr.setUsage(THREE.DynamicDrawUsage);
    const count = posAttr.count;
    const baseCoord = new Float32Array(count);
    const disp = new Float32Array(count);
    const vel = new Float32Array(count);
    const pinned = new Uint8Array(count);
    const arr = posAttr.array;
    const strideX = cols + 1;
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        const idx = r * strideX + c;
        baseCoord[idx] = arr[idx * 3 + axisIndex];
        // Pin outer border vertices to posts, crossbar, stanchions & turf so interior bulges cleanly
        if (r === 0 || r === rows || c === 0 || c === cols) {
          pinned[idx] = 1;
        }
      }
    }
    const mesh = new THREE.Mesh(geom, netMat);
    mesh.position.set(posX, posY, posZ);
    const panel = {
      mesh,
      posAttr,
      zSign,
      axisIndex,
      outwardSign,
      cols,
      rows,
      strideX,
      count,
      posX,
      posY,
      posZ,
      baseCoord,
      disp,
      vel,
      pinned,
      active: false,
      maxDisp: 0,
    };
    goalNetPanels.push(panel);
    return mesh;
  };

  const triggerGoalNetImpact = (wx, wy, wz, vx = 0, vy = 0, vz = 0) => {
    const targetZSign = wz < 0 ? -1 : 1;
    const spd = Math.hypot(vx, vy, vz);
    const impStrength = Math.max(2.4, Math.min(11.5, spd * 0.42 + 2.2));
    for (let pIdx = 0; pIdx < goalNetPanels.length; pIdx++) {
      const p = goalNetPanels[pIdx];
      if (p.zSign !== targetZSign) continue;
      const arr = p.posAttr.array;
      let touched = false;
      for (let i = 0; i < p.count; i++) {
        if (p.pinned[i]) continue;
        const vxW = p.posX + arr[i * 3];
        const vyW = p.posY + arr[i * 3 + 1];
        const vzW = p.posZ + arr[i * 3 + 2];
        const d2 = (vxW - wx) * (vxW - wx) + (vyW - wy) * (vyW - wy) + (vzW - wz) * (vzW - wz);
        if (d2 > 7.5) continue;
        const w = Math.exp(-d2 * 0.48);
        // Push outward along panel normal + directional ball velocity projection
        const dirPush =
          p.axisIndex === 2 ? vz * p.outwardSign
          : p.axisIndex === 0 ? vx * p.outwardSign
          : vy * p.outwardSign;
        const kick = Math.max(impStrength * 0.55, impStrength * 0.72 + Math.max(0, dirPush) * 0.25);
        p.vel[i] += p.outwardSign * kick * w;
        touched = true;
      }
      if (touched) {
        p.active = true;
        anyGoalNetActive = true;
      }
    }
  };

  const stepGoalNets = (dt) => {
    if (!anyGoalNetActive) return;
    const h = Math.min(dt, 0.033);
    let stillActive = false;
    const kRestore = 52.0;
    const kWave = 36.0;
    const damping = 5.4;
    for (let pIdx = 0; pIdx < goalNetPanels.length; pIdx++) {
      const p = goalNetPanels[pIdx];
      if (!p.active) continue;
      const { disp, vel, pinned, baseCoord, strideX, rows, cols } = p;
      const arr = p.posAttr.array;
      const axIdx = p.axisIndex;
      let maxEnergy = 0;
      let peakAbs = 0;
      for (let r = 1; r < rows; r++) {
        const rowOff = r * strideX;
        for (let c = 1; c < cols; c++) {
          const i = rowOff + c;
          if (pinned[i]) continue;
          const d = disp[i];
          const lap = (disp[i - 1] + disp[i + 1] + disp[i - strideX] + disp[i + strideX]) * 0.25 - d;
          const acc = -kRestore * d + kWave * lap - damping * vel[i];
          vel[i] += acc * h;
          let nd = d + vel[i] * h;
          if (nd > 0.62) { nd = 0.62; vel[i] *= 0.4; }
          else if (nd < -0.62) { nd = -0.62; vel[i] *= 0.4; }
          disp[i] = nd;
          arr[i * 3 + axIdx] = baseCoord[i] + nd;
          const e = Math.abs(nd) + Math.abs(vel[i]) * 0.08;
          if (e > maxEnergy) maxEnergy = e;
          const ad = Math.abs(nd);
          if (ad > peakAbs) peakAbs = ad;
        }
      }
      p.maxDisp = peakAbs;
      if (maxEnergy < 0.0025) {
        // Sleep cleanly at 0.0ms CPU and restore exact flat coordinates
        for (let i = 0; i < p.count; i++) {
          disp[i] = 0;
          vel[i] = 0;
          arr[i * 3 + axIdx] = baseCoord[i];
        }
        p.maxDisp = 0;
        p.active = false;
      } else {
        stillActive = true;
      }
      p.posAttr.needsUpdate = true;
    }
    anyGoalNetActive = stillActive;
  };

  const buildGoal = (zSign) => {
    const g = new THREE.Group();
    const gz = zSign * halfL;
    const bz = gz + zSign * goalDepth;
    const postR = 0.092;

    const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(postR, postR, goalHeight, 14), postMat);
    leftPost.position.set(-goalHalfW, goalHeight / 2, gz);
    leftPost.castShadow = true;
    attachToonOutline(leftPost, { color: '#141a26', thickness: 0.018 });

    const rightPost = leftPost.clone();
    rightPost.position.x = goalHalfW;

    const crossbar = new THREE.Mesh(
      new THREE.CylinderGeometry(postR, postR, goalHalfW * 2 + postR * 2, 14).rotateZ(Math.PI / 2),
      postMat,
    );
    crossbar.position.set(0, goalHeight, gz);
    crossbar.castShadow = true;
    attachToonOutline(crossbar, { color: '#141a26', thickness: 0.018 });

    const stanchionMat = makeToonMaterial({ color: '#424e62' });
    for (const xSign of [-1, 1]) {
      const topBar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, goalDepth, 10).rotateX(Math.PI / 2),
        stanchionMat,
      );
      topBar.position.set(xSign * goalHalfW, goalHeight, (gz + bz) / 2);
      const backBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, goalHeight, 10), stanchionMat);
      backBar.position.set(xSign * goalHalfW, goalHeight / 2, bz);
      g.add(topBar, backBar);
    }

    const backNet = makeDeformableNetPanel(
      new THREE.PlaneGeometry(goalHalfW * 2, goalHeight, 12, 6),
      { zSign, axisIndex: 2, outwardSign: zSign, cols: 12, rows: 6, posX: 0, posY: goalHeight / 2, posZ: bz },
    );
    const roofNet = makeDeformableNetPanel(
      new THREE.PlaneGeometry(goalHalfW * 2, goalDepth, 12, 4).rotateX(-Math.PI / 2),
      { zSign, axisIndex: 1, outwardSign: 1, cols: 12, rows: 4, posX: 0, posY: goalHeight, posZ: (gz + bz) / 2 },
    );
    const sideL = makeDeformableNetPanel(
      new THREE.PlaneGeometry(goalDepth, goalHeight, 4, 6).rotateY(Math.PI / 2),
      { zSign, axisIndex: 0, outwardSign: -1, cols: 4, rows: 6, posX: -goalHalfW, posY: goalHeight / 2, posZ: (gz + bz) / 2 },
    );
    const sideR = makeDeformableNetPanel(
      new THREE.PlaneGeometry(goalDepth, goalHeight, 4, 6).rotateY(Math.PI / 2),
      { zSign, axisIndex: 0, outwardSign: 1, cols: 4, rows: 6, posX: goalHalfW, posY: goalHeight / 2, posZ: (gz + bz) / 2 },
    );

    g.add(leftPost, rightPost, crossbar, backNet, roofNet, sideL, sideR);
    stadiumGroup.add(g);
  };
  buildGoal(-1);
  buildGoal(1);

  // ---- 5. Concept C Sleek Obsidian-Slate & Brushed Antique-Gold Art-Deco Perimeter Barriers ----
  const curbTex = (() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 160;
    const g = c.getContext('2d');
    g.fillStyle = '#0e1628';
    g.fillRect(0, 0, 1024, 160);

    for (let i = 0; i < 4; i++) {
      const px = i * 256;
      // Deep obsidian-slate recessed Art-Deco bay
      g.fillStyle = i % 2 === 0 ? '#141f35' : '#10192c';
      g.fillRect(px + 8, 20, 240, 134);

      // Brushed antique-gold top coping & bottom plinth trim
      const goldGrad = g.createLinearGradient(px, 0, px + 256, 0);
      goldGrad.addColorStop(0.0, '#9c7838');
      goldGrad.addColorStop(0.35, '#deb462');
      goldGrad.addColorStop(0.65, '#f0cc7e');
      goldGrad.addColorStop(1.0, '#9e7939');
      g.fillStyle = goldGrad;
      g.fillRect(px, 0, 256, 15);
      g.fillRect(px, 146, 256, 14);

      // Geometric Art-Deco antique-gold stepped bevel & diamond filigree inside each bay
      g.strokeStyle = 'rgba(222, 180, 98, 0.72)';
      g.lineWidth = 3;
      g.strokeRect(px + 16, 28, 224, 106);

      g.beginPath();
      g.moveTo(px + 128, 42);
      g.lineTo(px + 168, 81);
      g.lineTo(px + 128, 120);
      g.lineTo(px + 88, 81);
      g.closePath();
      g.stroke();

      // Continuous glowing electric-cyan Hextech horizontal inlay slit
      g.fillStyle = 'rgba(72, 236, 255, 0.24)';
      g.fillRect(px + 20, 72, 216, 18);
      g.fillStyle = '#5ef4ff';
      g.fillRect(px + 28, 78, 200, 6);

      // Vertical brushed-gold divider pilaster seam
      g.fillStyle = '#090f1d';
      g.fillRect(px, 0, 6, 160);
      g.fillStyle = '#c99f4f';
      g.fillRect(px + 6, 15, 3, 131);
    }
    paintGouacheOverlay(g, 1024, 160, {
      count: 64,
      seed: 412,
      minLen: 26,
      maxLen: 72,
      minW: 8,
      maxW: 16,
      alpha: 0.12,
      warmColor: [214, 174, 96],
      coolColor: [14, 22, 42],
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(5, 1);
    return tex;
  })();

  // Sleek low-alpha translucent Arcane energy/glass upper barrier (crystal-clear view of dark stadium tiers!)
  const energyGlassTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 128);

    const vg = g.createLinearGradient(0, 0, 0, 128);
    vg.addColorStop(0.0, 'rgba(232, 194, 110, 0.52)');
    vg.addColorStop(0.08, 'rgba(84, 232, 255, 0.28)');
    vg.addColorStop(0.50, 'rgba(42, 168, 224, 0.08)');
    vg.addColorStop(0.90, 'rgba(84, 232, 255, 0.26)');
    vg.addColorStop(1.0, 'rgba(130, 246, 255, 0.56)');
    g.fillStyle = vg;
    g.fillRect(0, 0, 256, 128);

    // Subtle Art-Deco vertical glass mullion shimmer (zero clunky chain-link grid!)
    g.strokeStyle = 'rgba(196, 238, 255, 0.22)';
    g.lineWidth = 2;
    for (let x = 0; x <= 256; x += 128) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 128);
      g.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  })();

  const curbMat = makeToonMaterial({ map: curbTex });
  const artDecoPylonMat = makeToonMaterial({ color: '#141e33' });
  const antiqueGoldMat = makeToonMaterial({ color: '#cfa352' });
  const cyanTrimMat = new THREE.MeshBasicMaterial({ color: '#58f2ff' });
  const goldTrimMat = new THREE.MeshBasicMaterial({ color: '#f0ca78' });

  const curbH = 1.25;
  const glassH = 1.08;
  const hoardOffX = halfW + 2.7;
  const hoardOffZ = halfL + 2.7;

  // Shared single translucent energy-glass material (batches ALL upper barrier panes into 1 draw call!)
  const sharedGlassPanelMat = new THREE.MeshBasicMaterial({
    map: energyGlassTex,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const makeScaledGlassPlane = (span, h) => {
    const geom = new THREE.PlaneGeometry(span, h);
    const repX = Math.max(2, Math.round(span / 4.2));
    const uv = geom.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * repX, uv.getY(i));
    }
    uv.needsUpdate = true;
    return geom;
  };

  const cornerChamfer = 2.6;

  const addBarrierRun = ({ isSide, sideSign, startCoord, endCoord, fixedCoord }) => {
    const span = Math.abs(endCoord - startCoord);
    const mid = (startCoord + endCoord) / 2;

    // 1. Solid 1.25m Obsidian-Slate & Antique-Gold Art-Deco base barrier wall
    const curbGeom = isSide
      ? new THREE.BoxGeometry(0.36, curbH, span + 0.18)
      : new THREE.BoxGeometry(span + 0.18, curbH, 0.36);
    const curb = new THREE.Mesh(curbGeom, curbMat);
    curb.position.set(isSide ? fixedCoord : mid, curbH / 2, isSide ? mid : fixedCoord);
    attachToonOutline(curb, { color: '#0a101d', thickness: 0.022 });
    stadiumGroup.add(curb);

    // 2. Continuous glowing electric-cyan mid-band + warm antique-gold top cap rail
    const cyanGeom = isSide
      ? new THREE.BoxGeometry(0.06, 0.085, span + 0.16)
      : new THREE.BoxGeometry(span + 0.16, 0.085, 0.06);
    const cyanTrim = new THREE.Mesh(cyanGeom, cyanTrimMat);
    cyanTrim.position.set(
      isSide ? fixedCoord - sideSign * 0.19 : mid,
      curbH * 0.56,
      isSide ? mid : fixedCoord - sideSign * 0.19,
    );
    stadiumGroup.add(cyanTrim);

    const goldCapGeom = isSide
      ? new THREE.BoxGeometry(0.42, 0.09, span + 0.18)
      : new THREE.BoxGeometry(span + 0.18, 0.09, 0.42);
    const goldCap = new THREE.Mesh(goldCapGeom, antiqueGoldMat);
    goldCap.position.set(isSide ? fixedCoord : mid, curbH + 0.03, isSide ? mid : fixedCoord);
    stadiumGroup.add(goldCap);

    // 3. Sleek low-alpha translucent energy/glass upper barrier (crystal-clear view of dark arena tiers!)
    const panel = new THREE.Mesh(makeScaledGlassPlane(span + 0.14, glassH), sharedGlassPanelMat);
    const panelCenterY = curbH + 0.07 + glassH / 2;
    if (isSide) {
      panel.rotation.y = Math.PI / 2;
      panel.position.set(fixedCoord, panelCenterY, mid);
    } else {
      panel.position.set(mid, panelCenterY, fixedCoord);
    }
    stadiumGroup.add(panel);

    // Thin top warm-gold hairline rail crowning the energy glass
    const topRailGeom = isSide
      ? new THREE.BoxGeometry(0.08, 0.055, span + 0.16)
      : new THREE.BoxGeometry(span + 0.16, 0.055, 0.08);
    const topRail = new THREE.Mesh(topRailGeom, goldTrimMat);
    topRail.position.set(isSide ? fixedCoord : mid, curbH + 0.07 + glassH, isSide ? mid : fixedCoord);
    stadiumGroup.add(topRail);

    // 4. Sculpted Art-Deco obsidian-and-gold divider pilasters (spaced cleanly every ~7.5m)
    const postCount = Math.max(2, Math.round(span / 7.5));
    for (let i = 0; i <= postCount; i++) {
      const cPos = startCoord + (span * i) / postCount;
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.24, curbH + glassH + 0.14, 0.24), artDecoPylonMat);
      pilaster.position.set(isSide ? fixedCoord : cPos, (curbH + glassH + 0.14) / 2, isSide ? cPos : fixedCoord);
      attachToonOutline(pilaster, { color: '#0a101d', thickness: 0.018, fadeStart: 25, fadeEnd: 75 });
      stadiumGroup.add(pilaster);

      const finial = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.28), antiqueGoldMat);
      finial.position.set(isSide ? fixedCoord : cPos, curbH + glassH + 0.16, isSide ? cPos : fixedCoord);
      stadiumGroup.add(finial);
    }
  };

  for (const s of [-1, 1]) {
    addBarrierRun({ isSide: true, sideSign: s, startCoord: -hoardOffZ + cornerChamfer, endCoord: hoardOffZ - cornerChamfer, fixedCoord: s * hoardOffX });
    const gap = goalHalfW + 1.5;
    addBarrierRun({ isSide: false, sideSign: s, startCoord: -hoardOffX + cornerChamfer, endCoord: -gap, fixedCoord: s * hoardOffZ });
    addBarrierRun({ isSide: false, sideSign: s, startCoord: gap, endCoord: hoardOffX - cornerChamfer, fixedCoord: s * hoardOffZ });
  }

  // ---- V22 Seamless 45-deg Chamfered Art-Deco Corner Bridges (ZERO corner gaps, ZERO black wedges!) ----
  const cornerSpan = Math.hypot(cornerChamfer, cornerChamfer);
  const cornerDeckMat = makeToonMaterial({ color: '#111a2c' });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ax = sx * hoardOffX;
      const az = sz * (hoardOffZ - cornerChamfer);
      const bx = sx * (hoardOffX - cornerChamfer);
      const bz = sz * hoardOffZ;
      const midX = (ax + bx) * 0.5;
      const midZ = (az + bz) * 0.5;

      const inX = -sx * Math.SQRT1_2;
      const inZ = -sz * Math.SQRT1_2;
      const yaw = Math.atan2(inX, inZ); // local +Z faces inward toward pitch

      const cornerGroup = new THREE.Group();
      cornerGroup.name = `StadiumCornerBridge_${sx > 0 ? 'E' : 'W'}${sz > 0 ? 'S' : 'N'}`;
      cornerGroup.position.set(midX, 0, midZ);
      cornerGroup.rotation.y = yaw;

      // 1. Solid 1.25m 45-deg Art-Deco obsidian-gold barrier curb seamlessly joining straight walls
      const cCurb = new THREE.Mesh(new THREE.BoxGeometry(cornerSpan + 0.42, curbH, 0.38), curbMat);
      cCurb.position.set(0, curbH / 2, 0);
      attachToonOutline(cCurb, { color: '#0a101d', thickness: 0.022 });
      cornerGroup.add(cCurb);

      // 2. Solid dark-obsidian backing wedge behind the chamfer (eliminates any black corner gap!)
      const wedge = new THREE.Mesh(new THREE.BoxGeometry(cornerSpan + 0.72, curbH + 0.06, 1.55), cornerDeckMat);
      wedge.position.set(0, (curbH + 0.06) / 2, -0.82);
      cornerGroup.add(wedge);

      // 3. Continuous electric-cyan mid trim + brushed antique-gold top coping
      const cCyan = new THREE.Mesh(new THREE.BoxGeometry(cornerSpan + 0.36, 0.085, 0.06), cyanTrimMat);
      cCyan.position.set(0, curbH * 0.56, 0.20);
      cornerGroup.add(cCyan);

      const cGoldCap = new THREE.Mesh(new THREE.BoxGeometry(cornerSpan + 0.42, 0.09, 0.44), antiqueGoldMat);
      cGoldCap.position.set(0, curbH + 0.03, 0);
      cornerGroup.add(cGoldCap);

      // 4. Continuous low-alpha energy/glass upper barrier + top gold rail
      const cPanel = new THREE.Mesh(makeScaledGlassPlane(cornerSpan + 0.36, glassH), sharedGlassPanelMat);
      cPanel.position.set(0, curbH + 0.07 + glassH / 2, 0);
      cornerGroup.add(cPanel);

      const cTopRail = new THREE.Mesh(new THREE.BoxGeometry(cornerSpan + 0.36, 0.055, 0.08), goldTrimMat);
      cTopRail.position.set(0, curbH + 0.07 + glassH, 0);
      cornerGroup.add(cTopRail);

      // 5. Sculpted dark-obsidian & antique-gold corner junction pylons
      for (const lx of [-cornerSpan * 0.5, cornerSpan * 0.5]) {
        const pH = curbH + glassH + 0.34;
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.36, pH, 0.36), artDecoPylonMat);
        pylon.position.set(lx, pH / 2, 0);
        attachToonOutline(pylon, { color: '#0a101d', thickness: 0.02, fadeStart: 25, fadeEnd: 80 });
        cornerGroup.add(pylon);

        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.42), antiqueGoldMat);
        cap.position.set(lx, pH + 0.04, 0);
        cornerGroup.add(cap);

        const crystal = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 0.39), cyanTrimMat);
        crystal.position.set(lx, curbH * 0.62, 0);
        cornerGroup.add(crystal);
      }

      stadiumGroup.add(cornerGroup);
    }
  }

  // ---- 6. V27 Concept C Neo-Hextech Colosseum Panorama Cylinder + Overhead Arena Halo Ring ----
  const concreteMat = makeToonMaterial({ color: '#1d273c' });
  const steelMat = makeToonMaterial({ color: '#101726' });

  const panoLoader = new THREE.TextureLoader();
  const colosseumTex = panoLoader.load('./assets/colosseum_pano_v59.webp');
  colosseumTex.colorSpace = THREE.SRGBColorSpace;
  colosseumTex.wrapS = THREE.RepeatWrapping;
  colosseumTex.wrapT = THREE.ClampToEdgeWrapping;
  colosseumTex.repeat.set(1, 1);
  colosseumTex.anisotropy = 16;

  const colosseumMat = new THREE.MeshBasicMaterial({
    map: colosseumTex,
    side: THREE.BackSide,
    fog: false,
  });
  const colosseumCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(40, 40, 38, 64, 1, true),
    colosseumMat,
  );
  colosseumCylinder.name = 'NeoHextechColosseumPanorama';
  colosseumCylinder.position.y = 18.5;
  colosseumCylinder.userData.noBatch = true;
  stadiumGroup.add(colosseumCylinder);
  const panoramaSlope = buildPanoramaSlope(colosseumTex);
  panoramaSlope.visible = false;
  stadiumGroup.add(panoramaSlope);

  // Subtle dark obsidian outer apron floor between perimeter barrier and colosseum base (zero void gap!)
  const colosseumApron = new THREE.Mesh(
    new THREE.RingGeometry(24, 42, 64).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#0a1120', fog: false }),
  );
  colosseumApron.position.y = -0.04;
  colosseumApron.userData.noBatch = true;
  stadiumGroup.add(colosseumApron);

  // 4 Corner Floodlight Pylons (kept crisp at outer corners + luminous lamp banks & volumetric god-rays)
  const lampMat = makeFloodlightBankMaterial({ warmColor: '#ffe4ad', coolColor: '#48e8ff' });
  const floodlightTowers = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const pylon = new THREE.Group();
    const px = sx * 30.5;
    const pz = sz * 35.5;
    pylon.position.set(px, 0, pz);
    pylon.lookAt(0, 10, 0);

    const mast = new THREE.Mesh(new THREE.BoxGeometry(1.15, 28, 1.15), steelMat);
    mast.position.set(0, 14, 0);
    attachToonOutline(mast, { color: '#0b101b', thickness: 0.045, fadeStart: 35, fadeEnd: 105 });

    const head = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.0, 1.05), concreteMat);
    head.position.set(0, 27.5, 1.4);
    attachToonOutline(head, { color: '#0b101b', thickness: 0.04, fadeStart: 35, fadeEnd: 105 });

    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 1.55), lampMat);
    lamp.position.set(0, 27.5, 2.02);

    pylon.add(mast, head, lamp);
    stadiumGroup.add(pylon);
    pylon.updateMatrixWorld(true);

    const flarePos = new THREE.Vector3(0, 27.5, 2.65).applyMatrix4(pylon.matrixWorld);
    const beamOrigin = new THREE.Vector3(0, 27.2, 2.25).applyMatrix4(pylon.matrixWorld);
    const warmSide = sx > 0;
    floodlightTowers.push({
      flarePos,
      beamOrigin,
      aimTarget: new THREE.Vector3(sx * 6.2, 0, sz * 8.5),
      warmColor: warmSide ? '#ffe09c' : '#ffdfae',
      coolColor: warmSide ? '#52dcff' : '#44e6ff',
    });
  }

  // V18 Arcane Volumetric Floodlight God-Ray Shafts & Broadcast Anamorphic Lens-Flare Rig
  const fasciaLights = [
    { pos: new THREE.Vector3(-15.5, 11.0, -36.0), warmColor: '#ffdfa0', coolColor: '#44e8ff' },
    { pos: new THREE.Vector3(15.5, 11.0, -36.0), warmColor: '#ffe29c', coolColor: '#50dcff' },
    { pos: new THREE.Vector3(-15.5, 11.0, 36.0), warmColor: '#ffdfa0', coolColor: '#44e8ff' },
    { pos: new THREE.Vector3(15.5, 11.0, 36.0), warmColor: '#ffe29c', coolColor: '#50dcff' },
  ];
  const arcaneFloodRig = buildArcaneFloodlightRig(stadiumGroup, { towers: floodlightTowers, fasciaLights });
  const floodBeams = arcaneFloodRig.floodBeams;
  const bannerMeshes = [];

  // ---- 7. Floating Golden-Cyan Hextech Arena Halo Ring Overhead (y=33m, Single Lightweight TorusGeometry!) ----
  const haloRingMat = new THREE.MeshBasicMaterial({
    color: '#f2ca78',
    transparent: true,
    opacity: 0.90,
    depthWrite: false,
    fog: false,
  });
  const skyCore = new THREE.Mesh(
    new THREE.TorusGeometry(28.0, 0.48, 10, 64).rotateX(Math.PI / 2),
    haloRingMat,
  );
  skyCore.name = 'HextechArenaHaloRing';
  skyCore.position.set(0, 33.0, 0);
  skyCore.userData.noBatch = true;
  stadiumGroup.add(skyCore);

  // Mark animated/special objects so V22 static mesh batcher preserves them cleanly
  cloudLayer.userData.noBatch = true;
  pitchMesh.userData.noBatch = true;
  const crowdShimmerBand = null;
  stadiumGroup.traverse((obj) => {
    if (obj.name && (obj.name.startsWith('Arcane') || obj.name.includes('Floodlight') || obj.name.includes('Glare') || obj.name.includes('Beam') || obj.name.includes('Flare'))) {
      obj.userData.noBatch = true;
    }
  });
  for (const fb of floodBeams) {
    if (fb) fb.userData.noBatch = true;
  }

  // ---- V22 Static Stadium Geometry Batcher (merges static meshes by material -> draw calls <= 75!) ----
  stadiumGroup.updateMatrixWorld(true);
  const buckets = new Map();
  const isNoBatchAncestor = (obj) => {
    let cur = obj;
    while (cur && cur !== stadiumGroup) {
      if (cur.userData?.noBatch) return true;
      cur = cur.parent;
    }
    return false;
  };
  const candidates = [];
  stadiumGroup.traverse((obj) => {
    if (!obj.isMesh || obj.isSkinnedMesh || obj.isInstancedMesh) return;
    if (!obj.geometry || !obj.material || Array.isArray(obj.material)) return;
    if (isNoBatchAncestor(obj)) return;
    candidates.push(obj);
  });
  for (const mesh of candidates) {
    const key = `${mesh.material.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}|${mesh.renderOrder || 0}`;
    let list = buckets.get(key);
    if (!list) {
      list = [];
      buckets.set(key, list);
    }
    list.push(mesh);
  }

  let mergedBatches = 0;
  let mergedSourceMeshes = 0;
  for (const list of buckets.values()) {
    if (list.length < 2) continue;
    const ref = list[0];
    const hasNormal = list.every((m) => !!m.geometry.attributes.normal);
    const hasUv = list.some((m) => !!m.geometry.attributes.uv);
    const prepared = [];
    let ok = true;
    for (const m of list) {
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(m.matrixWorld);
      if (!g.attributes.position) { ok = false; g.dispose(); break; }
      if (hasNormal && !g.attributes.normal) g.computeVertexNormals();
      const vCount = g.attributes.position.count;
      if (hasUv && !g.attributes.uv) {
        g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(vCount * 2), 2));
      }
      // Strip non-shared attributes (e.g. color/tangent/uv2) so mergeGeometries always succeeds cleanly
      for (const attrName of Object.keys(g.attributes)) {
        if (attrName !== 'position' && !(hasNormal && attrName === 'normal') && !(hasUv && attrName === 'uv')) {
          g.deleteAttribute(attrName);
        }
      }
      g.clearGroups();
      prepared.push(g);
    }
    if (!ok || !prepared.length) {
      prepared.forEach((g) => g.dispose());
      continue;
    }
    const merged = mergeGeometries(prepared, false);
    prepared.forEach((g) => g.dispose());
    if (!merged) continue;
    const batchMesh = new THREE.Mesh(merged, ref.material);
    batchMesh.name = `StadiumStaticBatch_${mergedBatches++}`;
    batchMesh.castShadow = ref.castShadow;
    batchMesh.receiveShadow = ref.receiveShadow;
    batchMesh.renderOrder = ref.renderOrder || 0;
    stadiumGroup.add(batchMesh);
    for (const m of list) {
      if (m.parent) m.parent.remove(m);
      mergedSourceMeshes++;
    }
  }

  scene.add(stadiumGroup);

  let crowdExcitement = 0;

  const bgPaletteLum = (hex) => {
    const col = new THREE.Color(hex);
    return 0.299 * col.r + 0.587 * col.g + 0.114 * col.b;
  };
  const backgroundStats = {
    skyTopHex: '#060a16',
    skyMidHex: '#121c36',
    skyHorizonHex: '#1c2948',
    meanSkyPaletteLum: Number(((bgPaletteLum('#060a16') + bgPaletteLum('#121c36') + bgPaletteLum('#1c2948')) / 3).toFixed(4)),
    concreteHex: '#1d273c',
    steelHex: '#101726',
    buttressRibCount: 20,
    cantileverFinCount: 20,
    lowerBayCount: 12,
    upperBayCount: 10,
  };

  return {
    group: stadiumGroup,
    pitchMesh,
    bannerMeshes,
    floodBeams,
    floodlightGlareCount: arcaneFloodRig.glareCount,
    lightingGlareActive: true,
    backgroundStats,
    crowdShimmerBand,
    setCrowdExcitement(level) {
      crowdExcitement = Math.max(0, Math.min(1, level || 0));
    },
    triggerGoalNetImpact,
    getGoalNetRippleState() {
      let maxDisp = 0;
      let activePanels = 0;
      for (let i = 0; i < goalNetPanels.length; i++) {
        if (goalNetPanels[i].active) activePanels++;
        if (goalNetPanels[i].maxDisp > maxDisp) maxDisp = goalNetPanels[i].maxDisp;
      }
      return { active: anyGoalNetActive, activePanels, maxDisp: Number(maxDisp.toFixed(4)) };
    },
    setSplatBackdropActive(active) {
      const showFallback = !active;
      skyDome.visible = showFallback;
      cloudLayer.visible = showFallback;
      colosseumCylinder.visible = showFallback;
      colosseumApron.visible = showFallback;
      apron.visible = showFallback;
      panoramaSlope.visible = false;
    },
    update(timeSec, camera = null) {
      skyUniforms.uTime.value = timeSec;
      skyCore.rotation.y = timeSec * 0.10;
      haloRingMat.opacity = 0.82 + Math.sin(timeSec * 2.2) * 0.08 + crowdExcitement * 0.10;
      cloudLayer.rotation.y = timeSec * 0.008;
      lampMat.uniforms.uTime.value = timeSec;
      lampMat.uniforms.uBoost.value = crowdExcitement;
      arcaneFloodRig.update(timeSec, camera, crowdExcitement);
      if (anyGoalNetActive) {
        const netDt = lastGoalNetTime === null ? 1 / 60 : Math.max(0.001, Math.min(0.05, timeSec - lastGoalNetTime));
        stepGoalNets(netDt);
      }
      lastGoalNetTime = timeSec;
    },
  };
}
