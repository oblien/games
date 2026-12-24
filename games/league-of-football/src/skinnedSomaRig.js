import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SOMA_SKELETON_INFO } from 'three-motionbricks';
import { makeCharacterToonMaterial, makeSkinnedOutlineMaterial } from './toonShader.js';
import { getPainterlyCharacterAlbedo } from './painterlyTextures.js';

/**
 * Drives a real skinned glTF/GLB character whose armature uses the EXACT
 * 77-joint ordered SOMA skeleton (produced by rigging/soma77_rig.py via true
 * Blender Bone Heat Diffusion) directly from NVIDIA MotionBricks SOMA poses.
 *
 * v5 visual revision:
 * - Flattens baked soft lighting/AO shading inside the generated albedo texture
 *   (across ALL kits including Blue #9!) while preserving crisp reference kit
 *   colors & natural warm skin tones, so real-time stepped cel bands read boldly.
 * - Uses makeCharacterToonMaterial() (high-contrast 3-band toon ramp + cool
 *   anime shadow tint + stepped sunlit rim highlight).
 * - Attaches a restrained bone-bound inverted-hull ink outline SkinnedMesh
 *   sharing the exact same 77-bone THREE.Skeleton.
 */
const DRIVEN_SOMA_BONES = [
  'Hips', 'Spine1', 'Spine2', 'Chest', 'Neck1', 'Neck2', 'Head',
  'LeftArm', 'LeftForeArm', 'LeftHand',
  'RightArm', 'RightForeArm', 'RightHand',
  'LeftLeg', 'LeftShin', 'LeftFoot', 'LeftToeBase',
  'RightLeg', 'RightShin', 'RightFoot', 'RightToeBase',
];

const LIMB_SEGMENTS = [
  ['LeftArm', 'LeftForeArm'],
  ['LeftForeArm', 'LeftHand'],
  ['RightArm', 'RightForeArm'],
  ['RightForeArm', 'RightHand'],
  ['LeftLeg', 'LeftShin'],
  ['LeftShin', 'LeftFoot'],
  ['RightLeg', 'RightShin'],
  ['RightShin', 'RightFoot'],
];

const tq = new THREE.Quaternion();
const tq2 = new THREE.Quaternion();
const tqParent = new THREE.Quaternion();
const tqCorr = new THREE.Quaternion();
const tqObj = new THREE.Quaternion();
const tqObjInv = new THREE.Quaternion();
const tqCur = new THREE.Quaternion();
const tv = new THREE.Vector3();
const tv2 = new THREE.Vector3();
const tv3 = new THREE.Vector3();
const tv4 = new THREE.Vector3();
const tvScale = new THREE.Vector3();
const tmInvObj = new THREE.Matrix4();
const tmInvParent = new THREE.Matrix4();
const _boneChain = [];
const WORLD_UP = new THREE.Vector3(0, 1, 0);

function syncChainFrom(node, stopNode) {
  let len = 0;
  let cur = node;
  while (cur && cur !== stopNode) {
    _boneChain[len++] = cur;
    cur = cur.parent;
  }
  for (let i = len - 1; i >= 0; i--) {
    const n = _boneChain[i];
    n.updateMatrix();
    if (n.parent) n.matrixWorld.multiplyMatrices(n.parent.matrixWorld, n.matrix);
    else n.matrixWorld.copy(n.matrix);
  }
}

let _sharedShadowProxyGeom = null;
let _sharedShadowProxyMat = null;
function getSharedShadowProxyResources() {
  if (!_sharedShadowProxyGeom) {
    const mk = (geom, x, y, z, rz = 0) => {
      if (rz) geom.rotateZ(rz);
      geom.translate(x, y, z);
      const nonIdx = geom.index ? geom.toNonIndexed() : geom;
      if (nonIdx !== geom) geom.dispose();
      // Keep only position attribute so mergeGeometries succeeds uniformly across cylinder & sphere
      for (const attr of Object.keys(nonIdx.attributes)) {
        if (attr !== 'position') nonIdx.deleteAttribute(attr);
      }
      return nonIdx;
    };
    const parts = [
      mk(new THREE.CylinderGeometry(0.19, 0.16, 0.62, 6, 1), 0, 1.16, 0),
      mk(new THREE.SphereGeometry(0.135, 6, 5), 0, 1.62, 0.01),
      mk(new THREE.CylinderGeometry(0.06, 0.05, 0.56, 5, 1), -0.25, 1.12, 0, 0.14),
      mk(new THREE.CylinderGeometry(0.06, 0.05, 0.56, 5, 1), 0.25, 1.12, 0, -0.14),
      mk(new THREE.CylinderGeometry(0.085, 0.065, 0.82, 5, 1), -0.11, 0.44, 0, 0.04),
      mk(new THREE.CylinderGeometry(0.085, 0.065, 0.82, 5, 1), 0.11, 0.44, 0, -0.04),
    ];
    _sharedShadowProxyGeom = mergeGeometries(parts, false);
    for (const p of parts) p.dispose();
  }
  if (!_sharedShadowProxyMat) {
    _sharedShadowProxyMat = new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
    });
  }
  return { geom: _sharedShadowProxyGeom, mat: _sharedShadowProxyMat };
}

/**
 * Bounded upright swing-damping rules for upper-body SOMA bones during fast
 * running. Native MotionBricks SOMA 'run' poses lean ~30-32 deg at the chest
 * and ~50-56 deg at the neck/head (jutting the head ~0.45 m forward).
 * Damping only the swing component away from +Y preserves 100% of yaw heading,
 * all 77 SOMA bones, exact limb lengths, and grounded foot contact.
 */
const POSTURE_TILT_LIMITS = {
  Spine1: { softStart: 0.14, slope: 0.28, maxTilt: 0.27 },
  Spine2: { softStart: 0.14, slope: 0.24, maxTilt: 0.25 },
  Chest: { softStart: 0.14, slope: 0.22, maxTilt: 0.24 },
  Neck1: { softStart: 0.08, slope: 0.18, maxTilt: 0.19 },
  Neck2: { softStart: 0.07, slope: 0.16, maxTilt: 0.17 },
  Head: { softStart: 0.06, slope: 0.14, maxTilt: 0.15 },
};

function depthOf(obj) {
  let d = 0;
  for (let p = obj.parent; p; p = p.parent) d++;
  return d;
}

const kitTextureCache = new Map();

/**
 * Flatten baked shading in the generated Mindblown albedo texture so real-time
 * cel-shading bands read crisply, while preserving exact reference kit colors
 * and skin-safe team differentiation across all 6 avatars.
 */
function getCelFlattenedKitTexture(baseTex, kitVariant) {
  if (!baseTex || !baseTex.image) return baseTex;
  const key = `${baseTex.uuid}:cel_v5:${kitVariant}`;
  if (kitTextureCache.has(key)) return kitTextureCache.get(key);

  const img = baseTex.image;
  const w = Math.min(512, img.width || 512);
  const h = Math.min(512, img.height || 512);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i];
    let g = d[i + 1];
    let b = d[i + 2];

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const isSkin = r > 102 && g > 58 && b > 36 && r > g + 7 && g > b + 3 && (r - b) > 20 && (r - g) < 92;
    const isBlueAccent = !isSkin && b > r + 14 && b > 52;
    const isBrightWhite = !isSkin && lum > 132 && Math.abs(r - b) < 36;
    const isDarkTrim = !isSkin && lum <= 84 && !isBlueAccent;

    if (isSkin) {
      // Flatten baked soft face/leg AO slightly into clean anime warm skin tone
      const targetLum = 188 + (lum - 165) * 0.38;
      const scale = lum > 10 ? targetLum / lum : 1;
      r = Math.min(252, Math.max(135, Math.round(r * scale)));
      g = Math.min(218, Math.max(96, Math.round(g * scale)));
      b = Math.min(188, Math.max(72, Math.round(b * scale)));
    } else if (kitVariant === 'blue_outfield' || kitVariant === 'hero_kira') {
      if (isBrightWhite) {
        // KIRA #9: Crisp snow-white kit (flattens grey baked cloth folds so cel shadows shine!)
        const v = Math.round(236 + (lum - 180) * 0.22);
        r = Math.min(252, Math.max(218, v));
        g = Math.min(254, Math.max(224, v + 3));
        b = Math.min(255, Math.max(230, v + 7));
      } else if (isBlueAccent) {
        // Bold clean cobalt blue
        r = Math.round(r * 0.58 + 12);
        g = Math.min(255, Math.round(g * 0.94 + 28));
        b = Math.min(255, Math.round(b * 1.14 + 50));
      } else if (isDarkTrim) {
        r = Math.round(r * 0.55 + 24);
        g = Math.round(g * 0.62 + 30);
        b = Math.round(b * 0.78 + 44);
      } else {
        // Silver-ice hair & jersey piping
        const flat = Math.round(196 + (lum - 140) * 0.36);
        r = Math.min(244, Math.max(126, flat));
        g = Math.min(248, Math.max(134, flat + 5));
        b = Math.min(255, Math.max(146, flat + 12));
      }
    } else if (kitVariant === 'hero_zane') {
      if (isBrightWhite) {
        // ZANE #10: Sleek midnight-navy armored jersey & shorts
        const v = Math.round(42 + (lum - 170) * 0.22);
        r = Math.min(72, Math.max(28, v));
        g = Math.min(96, Math.max(44, v + 14));
        b = Math.min(156, Math.max(82, v + 52));
      } else if (isBlueAccent) {
        // Electric solar-gold shoulder/stripe panels & gloves!
        r = Math.min(255, Math.round(236 + (b - 110) * 0.16));
        g = Math.min(230, Math.round(192 + (b - 110) * 0.14));
        b = 46;
      } else if (isDarkTrim) {
        // Deep navy-gold trim boots/gloves
        r = 34;
        g = 48;
        b = 76;
      } else {
        // Vibrant golden-blonde Volt Speedster hair!
        const flat = Math.round(212 + (lum - 135) * 0.30);
        r = Math.min(252, Math.max(185, flat + 26));
        g = Math.min(220, Math.max(148, flat - 4));
        b = Math.min(118, Math.max(58, Math.round(flat * 0.42)));
      }
    } else if (kitVariant === 'hero_vex') {
      if (isBrightWhite) {
        // VEX #7: Obsidian-violet armored jersey & shorts
        const v = Math.round(52 + (lum - 170) * 0.22);
        r = Math.min(94, Math.max(38, v + 12));
        g = Math.min(68, Math.max(26, v - 8));
        b = Math.min(108, Math.max(48, v + 22));
      } else if (isBlueAccent) {
        // Neon crimson-magenta Nova accent stripes & gloves!
        r = Math.min(255, Math.round(232 + (b - 110) * 0.18));
        g = 44;
        b = Math.min(180, Math.round(118 + (b - 110) * 0.24));
      } else if (isDarkTrim) {
        r = 44;
        g = 24;
        b = 56;
      } else {
        // Fiery crimson Nova Enforcer hair!
        const flat = Math.round(188 + (lum - 135) * 0.30);
        r = Math.min(248, Math.max(165, flat + 38));
        g = Math.min(96, Math.max(42, Math.round(flat * 0.34)));
        b = Math.min(124, Math.max(56, Math.round(flat * 0.44)));
      }
    } else if (kitVariant === 'blue_wing') {
      if (isBrightWhite) {
        const v = Math.round(230 + (lum - 180) * 0.22);
        r = Math.min(246, Math.max(210, v - 4));
        g = Math.min(252, Math.max(222, v + 4));
        b = Math.min(255, Math.max(230, v + 10));
      } else if (isBlueAccent) {
        // Vibrant sky-cyan accent for #10
        r = Math.round(r * 0.45 + 10);
        g = Math.min(255, Math.round(g * 1.12 + 52));
        b = Math.min(255, Math.round(b * 1.15 + 54));
      } else if (isDarkTrim) {
        r = Math.round(r * 0.55 + 22);
        g = Math.round(g * 0.68 + 34);
        b = Math.round(b * 0.82 + 48);
      } else {
        const flat = Math.round(188 + (lum - 140) * 0.38);
        r = Math.min(240, Math.max(112, flat));
        g = Math.min(248, Math.max(122, flat + 6));
        b = Math.min(254, Math.max(132, flat + 12));
      }
    } else if (kitVariant === 'blue_keeper') {
      if (isBrightWhite) {
        r = Math.round(46 + (lum - 150) * 0.22);
        g = Math.round(142 + (lum - 150) * 0.26);
        b = Math.round(166 + (lum - 150) * 0.26);
      } else if (isBlueAccent) {
        r = 40;
        g = 224;
        b = 205;
      } else if (isDarkTrim) {
        r = 32;
        g = 56;
        b = 72;
      }
    } else if (kitVariant === 'rival_outfield') {
      if (isBlueAccent) {
        // Clean anime crimson red
        r = Math.min(255, Math.round(212 + (b - 110) * 0.25));
        g = 46;
        b = 68;
      } else if (isBrightWhite) {
        // Clean flat dark slate-crimson armor (lifted enough for cel shadow band!)
        const v = Math.round(68 + (lum - 170) * 0.22);
        r = Math.min(115, Math.max(58, v + 14));
        g = Math.min(92, Math.max(46, v));
        b = Math.min(100, Math.max(52, v + 6));
      } else if (isDarkTrim) {
        r = 46;
        g = 34;
        b = 42;
      } else {
        // Flat warm charcoal-crimson midtones
        const v = Math.round(120 + (lum - 125) * 0.3);
        r = Math.min(190, Math.max(70, v + 22));
        g = Math.min(140, Math.max(52, v - 8));
        b = Math.min(145, Math.max(58, v - 2));
      }
    } else if (kitVariant === 'rival_keeper') {
      if (isBlueAccent) {
        r = 242;
        g = 178;
        b = 48;
      } else if (isBrightWhite) {
        r = 56;
        g = 94;
        b = 74;
      } else if (isDarkTrim) {
        r = 36;
        g = 48;
        b = 42;
      }
    }

    d[i] = Math.min(255, Math.max(0, r));
    d[i + 1] = Math.min(255, Math.max(0, g));
    d[i + 2] = Math.min(255, Math.max(0, b));
  }

  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = baseTex.flipY;
  tex.needsUpdate = true;
  kitTextureCache.set(key, tex);
  return tex;
}

let _cachedContactShadowTex = null;
function getContactShadowTexture() {
  if (_cachedContactShadowTex) return _cachedContactShadowTex;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(6, 12, 22, 0.56)');
  grad.addColorStop(0.55, 'rgba(8, 16, 28, 0.30)');
  grad.addColorStop(1, 'rgba(8, 16, 28, 0.0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _cachedContactShadowTex = tex;
  return tex;
}

const CHAR_FWD = new THREE.Vector3(1, 0, 0);
const CHAR_UP = new THREE.Vector3(0, 1, 0);
const CHAR_RIGHT = new THREE.Vector3(0, 0, 1);

/**
 * Pure deterministic goalkeeper multi-joint angle solver in EXACT character space
 * (+X = forward, +Y = up, +Z = right, -Z = left), 100% independent of Blender bone roll!
 *
 * Right-hand rule signs verified directly against player_soma77.glb:
 * - Pitch around CHAR_RIGHT (+Z):
 *     * Spine/Torso (+Y bone): NEGATIVE leans forward (+Y -> +X)
 *     * Thigh (-Y bone):       POSITIVE raises knee forward (-Y -> +X)
 *     * Shin (-Y bone):        NEGATIVE bends knee backward (-Y -> -X)
 *     * Arm/ForeArm (-Y bone): POSITIVE swings arm/hand forward (-Y -> +X)
 * - Roll around CHAR_FWD (+X):
 *     * Pelvis (+Y bone):      POSITIVE tilts head right (+Z); NEGATIVE tilts left (-Z)
 *     * LeftLeg/LeftArm (-Y):  POSITIVE abducts OUTWARD to left (-Z)
 *     * RightLeg/RightArm (-Y):NEGATIVE abducts OUTWARD to right (+Z)
 */
export function computeGoalkeeperPoseParams(ov = {}) {
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const diveBlend = clamp(ov.gkDiveBlend || 0, 0, 1);
  const recoverBlend = clamp(ov.gkRecoverBlend || 0, 0, 1);
  const shuffleAmp = clamp(ov.gkShuffleAmp || 0, 0, 1);
  const shufflePhase = ov.gkShufflePhase || 0;
  const catchCradle = clamp(ov.gkCatchCradle || 0, 0, 1);
  const throwSwing = clamp(ov.gkThrowSwing || 0, 0, 1);
  const reachWeight = clamp(ov.reachWeight || 0, 0, 1);
  const crouchDrop = clamp(ov.crouchDrop || 0, 0, 0.45);
  const ballTrackRight = clamp(ov.gkBallTrackX || 0, -1, 1);
  // localDiveRoll: negative tilts head toward Left (-Z), positive tilts head toward Right (+Z)
  const diveRollRad = clamp(ov.diveRollRad || 0, -1.22, 1.22);
  const divingLeft = diveRollRad < 0;

  const stanceWeight = clamp(1 - diveBlend * 0.85, 0, 1);
  const kneeFlex = (0.58 + crouchDrop * 1.40) * stanceWeight;

  // Lateral shuffle: hip abduction/adduction & crouch knee bounce (ZERO forward scissor!)
  const s = Math.sin(shufflePhase) * shuffleAmp * stanceWeight;
  const leftStep = Math.max(0, s);
  const rightStep = Math.max(0, -s);

  // Pelvis-pivoted dive around CHAR_FWD (+X), NEVER ankles!
  const pelvisRollFwd = diveRollRad;
  const pelvisPitchRight = -0.14 * diveBlend - 0.14 * recoverBlend; // slight athletic forward tilt
  const pelvisYawUp = (divingLeft ? -0.16 : 0.16) * diveBlend;

  // Asymmetric athletic dive legs:
  // Lead (downward) leg tucks knee forward (+pitch) & bends shin (-pitch)
  // Trailing (upward) leg extends straight back (-pitch) with nearly straight shin
  const leftDiveHipPitch = (divingLeft ? 0.65 : -0.22) * diveBlend;
  const leftDiveShinPitch = (divingLeft ? -0.92 : -0.14) * diveBlend;
  const rightDiveHipPitch = (divingLeft ? -0.22 : 0.65) * diveBlend;
  const rightDiveShinPitch = (divingLeft ? -0.14 : -0.92) * diveBlend;

  // Ready squat + lateral shuffle abduction + dive + push-up recovery
  // Left leg: +roll = OUTWARD left (-Z); Right leg: -roll = OUTWARD right (+Z)
  const leftLegPitch = 0.62 * kneeFlex + 0.14 * leftStep + leftDiveHipPitch + 0.42 * recoverBlend;
  const leftLegRoll = 0.24 * stanceWeight + 0.22 * leftStep + (divingLeft ? 0.14 : 0.20) * diveBlend;
  const leftShinPitch = -1.04 * kneeFlex - 0.24 * leftStep + leftDiveShinPitch - 0.76 * recoverBlend;

  const rightLegPitch = 0.62 * kneeFlex + 0.14 * rightStep + rightDiveHipPitch + 0.42 * recoverBlend;
  const rightLegRoll = -0.24 * stanceWeight - 0.22 * rightStep + (divingLeft ? -0.20 : -0.14) * diveBlend;
  const rightShinPitch = -1.04 * kneeFlex - 0.24 * rightStep + rightDiveShinPitch - 0.76 * recoverBlend;

  // Ankles dorsiflex slightly forward (+pitch) to keep soles flush to turf
  const footDorsiPitch = 0.34 * kneeFlex;

  // Torso forward lean (-pitch around +Z), lateral dive arch, ball tracking yaw (-yaw = look right)
  const throwArc = throwSwing > 0 ? Math.sin(throwSwing * Math.PI) : 0;
  const spine1Pitch = -0.18 * stanceWeight - 0.32 * recoverBlend - 0.10 * catchCradle;
  const spine1Roll = 0.14 * diveRollRad - 0.06 * s;
  const spine1Yaw = -ballTrackRight * 0.14 * stanceWeight + 0.38 * throwArc;

  const spine2Pitch = -0.12 * stanceWeight - 0.16 * recoverBlend - 0.08 * catchCradle;
  const spine2Roll = 0.12 * diveRollRad;
  const spine2Yaw = -ballTrackRight * 0.16 * stanceWeight + 0.28 * throwArc;

  const chestPitch = -0.06 * stanceWeight;
  const chestRoll = 0.08 * diveRollRad;
  const headPitch = 0.22 * stanceWeight; // Keep eyes up on pitch while torso leans forward!
  const headYaw = -ballTrackRight * 0.24 * stanceWeight;

  // Ready stance gloved arms:
  // Upper arm swings FORWARD (+pitch) & slightly OUTWARD (L:+roll, R:-roll)
  // Forearm bends FORWARD & UP (+pitch) and slightly INWARD toward front of chest!
  const readyArmW = stanceWeight * (1 - reachWeight * 0.75) * (1 - catchCradle * 0.85) * (1 - throwSwing);
  const leftArmPitch = 0.56 * readyArmW + 0.68 * catchCradle + 0.48 * recoverBlend;
  const leftArmRoll = 0.28 * readyArmW - 0.18 * catchCradle + 0.18 * recoverBlend;
  const leftForeArmPitch = 0.92 * readyArmW + 1.05 * catchCradle + 0.32 * recoverBlend;
  const leftForeArmRoll = -0.26 * readyArmW - 0.38 * catchCradle;

  const throwWind = throwSwing > 0 ? Math.sin((throwSwing - 0.22) * Math.PI * 1.2) : 0;
  const rightArmPitch = 0.56 * readyArmW + 0.68 * catchCradle + 0.48 * recoverBlend + 1.15 * throwWind;
  const rightArmRoll = -0.28 * readyArmW + 0.18 * catchCradle - 0.18 * recoverBlend - 0.28 * throwArc;
  const rightForeArmPitch = 0.92 * readyArmW + 1.05 * catchCradle + 0.32 * recoverBlend + 0.42 * throwArc;
  const rightForeArmRoll = 0.26 * readyArmW + 0.38 * catchCradle;

  return {
    holderRollRad: 0, // Strictly ZERO ankle-tilt statue rotation!
    pelvisRollFwd,
    pelvisPitchRight,
    pelvisYawUp,
    leftLegPitch,
    leftLegRoll,
    leftShinPitch,
    rightLegPitch,
    rightLegRoll,
    rightShinPitch,
    footDorsiPitch,
    spine1Pitch,
    spine1Roll,
    spine1Yaw,
    spine2Pitch,
    spine2Roll,
    spine2Yaw,
    chestPitch,
    chestRoll,
    headPitch,
    headYaw,
    leftArmPitch,
    leftArmRoll,
    leftForeArmPitch,
    leftForeArmRoll,
    rightArmPitch,
    rightArmRoll,
    rightForeArmPitch,
    rightForeArmRoll,
    kneeFlex,
    shuffleAbduction: leftLegRoll - rightLegRoll, // positive = knees/legs abducted OUTWARD!
  };
}

function makeBadgeSprite(label, ringColor, bgColor = 'rgba(8, 16, 32, 0.90)') {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 72;
  const g = c.getContext('2d');
  const draw = (txt, strokeCol) => {
    g.clearRect(0, 0, c.width, c.height);
    const isCrimson = String(strokeCol || '').toLowerCase().includes('ff3') || String(strokeCol || '').toLowerCase().includes('ff2');
    g.fillStyle = isCrimson ? 'rgba(34, 8, 18, 0.92)' : bgColor;
    g.strokeStyle = strokeCol;
    g.lineWidth = 5.0;
    g.beginPath();
    g.roundRect(10, 10, 364, 52, 26);
    g.fill();
    g.stroke();
    g.fillStyle = '#ffffff';
    const textStr = String(txt || '').slice(0, 24);
    const fontSize = textStr.length > 16 ? 21 : 25;
    g.font = `900 ${fontSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(textStr, 192, 37);
  };
  draw(label, ringColor);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.58, 0.33, 1);
  sprite.renderOrder = 10;
  sprite.userData._drawBadge = (txt, strokeCol = ringColor) => {
    draw(txt, strokeCol);
    tex.needsUpdate = true;
  };
  sprite.userData._lastLabel = String(label || '');
  return sprite;
}

/**
 * V17 Nike "Take It To The Next Level" (Guy Ritchie Ad) First-Person POV Arm Pump Math:
 * Pure deterministic helper in character space (+X forward, +Y up, +Z right, -Z left).
 * - Running/sprinting: drives LeftHand and RightHand in STRICT 180-deg opposite phase so
 *   ONE gloved forearm pumps forward & up ("out") into the lower foreground while the OTHER
 *   pulls smoothly back & down ("in") out of the viewport, alternating organically each stride!
 * - Idle (runSpeed < 0.25 m/s): settles both hands low & relaxed near bottom edges so pitch/ball stay open.
 * - Looking steep down (fpPitchDeg <= -50 deg): smoothly relaxes arms aside so legs/boots/ball stay clear.
 */
export function computeFirstPersonArmTargets({
  hipsLocal,
  fpArmPhase = 0,
  runSpeed = 0,
  powerActive = false,
  narrow = false,
  fpPitchDeg = -15,
  ultCastBlend = 0,
  ultCastPhase = 0,
} = {}) {
  if (!hipsLocal) return null;
  // V27 Dual-Arm POV Visibility + V28 Small-Magic Dual-Hand Spell Casting Pose!
  const castW = Math.max(0, Math.min(1, ultCastBlend || 0));
  const baseWeight = Math.max(0.45, Math.min(1, (fpPitchDeg + 68) / 26));
  const weight = Math.max(baseWeight, castW * 0.98);
  const runBlend = Math.max(0, Math.min(1, (runSpeed - 0.25) / 3.0));
  const sprintBoost = powerActive ? Math.max(0, Math.min(1, (runSpeed - 4.0) / 5.5)) : 0;
  // When pitching steeply down (< -35 deg), spread arms slightly outward so running legs, boots & ball stay clear!
  const lookDownSpread = Math.max(0, Math.min(1, (-35 - fpPitchDeg) / 26)) * 0.13;

  const leftCycle = Math.sin(fpArmPhase);
  const rightCycle = -leftCycle; // Strictly 180-deg opposite athletic stride!

  const makeSide = (cycle, sideSign) => {
    const outFactor = Math.max(0, cycle);
    const inFactor = Math.max(0, -cycle);
    const fwdIdle = 0.46;
    const upIdle = 0.32;
    // A portrait screen sees about +-25 deg across: the hands come in so they stay inside it.
    const latBase = 0.3;
    const latIdle = sideSign * (latBase + lookDownSpread);

    // Neither arm ever pulls behind the camera plane (inFactor pull capped at -0.06)!
    // A gentle swing: hands stay in a steady band of the view instead of pumping in and out of it.
    const fwdRun = 0.45 + outFactor * (0.05 + 0.02 * sprintBoost) - inFactor * 0.03;
    const upRun = 0.32 + outFactor * (0.04 + 0.02 * sprintBoost) - inFactor * 0.03;
    const latRun = sideSign * (latBase + lookDownSpread - outFactor * 0.01 + inFactor * 0.015);

    // A portrait screen is too narrow for hands this close: there they rest behind the eye, out of view, still.
    const baseFwd = narrow ? -0.2 : fwdIdle + (fwdRun - fwdIdle) * runBlend;
    const baseUp = narrow ? 0.05 : upIdle + (upRun - upIdle) * runBlend;
    const baseLat = narrow ? sideSign * 0.25 : latIdle + (latRun - latIdle) * runBlend;

    // V28 Dramatic Small-Magic Dual-Hand Forward/Upward Spell-Casting Pose framing the Hand Spell Orb!
    const pulse = Math.sin(ultCastPhase * 12.0 + sideSign * 0.9) * 0.025;
    const castFwd = 0.64 + Math.sin(ultCastPhase * 5.5) * 0.03;
    const castUp = 0.44 + pulse;
    const castLat = sideSign * 0.175;

    return {
      x: hipsLocal.x + baseFwd + (castFwd - baseFwd) * castW,
      y: hipsLocal.y + baseUp + (castUp - baseUp) * castW,
      z: hipsLocal.z + baseLat + (castLat - baseLat) * castW,
    };
  };

  return {
    weight,
    runBlend,
    castBlend: castW,
    leftCycle,
    rightCycle,
    left: makeSide(leftCycle, -1),
    right: makeSide(rightCycle, 1),
  };
}

// First person: the eye sits inside the head, so the head, neck, shoulders and upper torso are cut away
// by skin weight. Arms, hips, legs and feet stay, as in a first-person sports game.
const FP_REACH_M = 0.34;
const FP_ARM_BONE = /^(Left|Right)(Arm|ForeArm|Hand)/;
const FP_CUT_BONES = new Set([
  'Spine', 'Spine01', 'Spine02', 'Spine1', 'Spine2', 'Chest', 'neck', 'Neck', 'Neck1', 'Neck2',
  'Head', 'HeadEnd', 'head_end', 'headfront', 'Jaw', 'LeftEye', 'RightEye',
]);

// Partly cut: shoulders and upper arms go, so only forearms and hands show, with a fixed edge at the elbow;
// the pelvis and thighs go too (they sit right under the eye and only show as an open ring when the body
// leans), so the lower legs and boots show with the edge at the knee, which stays below the view.
const FP_FADE_BONES = new Map([['LeftShoulder', 1], ['RightShoulder', 1], ['Hips', 1], ['LeftUpLeg', 0.6], ['RightUpLeg', 0.6]]);

function ensureFirstPersonCutAttribute(mesh) {
  const geom = mesh.geometry;
  if (geom.getAttribute('gfFpCut')) return;
  const si = geom.getAttribute('skinIndex');
  const sw = geom.getAttribute('skinWeight');
  const cut = new Float32Array(si ? si.count : geom.getAttribute('position').count);
  const arm = new Float32Array(cut.length);
  if (si && sw) {
    const bones = mesh.skeleton.bones;
    for (let v = 0; v < si.count; v++) {
      let w = 0;
      for (let c = 0; c < 4; c++) {
        const bone = bones[si.getComponent(v, c)];
        if (!bone) continue;
        if (FP_CUT_BONES.has(bone.name)) w += sw.getComponent(v, c);
        else if (FP_FADE_BONES.has(bone.name)) w += FP_FADE_BONES.get(bone.name) * sw.getComponent(v, c);
        if (FP_ARM_BONE.test(bone.name)) arm[v] += sw.getComponent(v, c);
      }
      cut[v] = w;
    }
  }
  geom.setAttribute('gfFpCut', new THREE.BufferAttribute(cut, 1));
  geom.setAttribute('gfFpArm', new THREE.BufferAttribute(arm, 1));
}

function addFirstPersonCut(material, cutUniform) {
  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    if (prev) prev.call(material, shader, renderer);
    shader.uniforms.uGFFpCut = cutUniform;
    shader.vertexShader = 'attribute float gfFpCut;\nattribute float gfFpArm;\nvarying float vGFFpCut;\nvarying float vGFFpArm;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGFFpCut = gfFpCut;\nvGFFpArm = gfFpArm;');
    // uGFFpCut: 0 = whole body, 1 = first-person cut, 2 = first-person cut and no arms (portrait screens).
    shader.fragmentShader = 'uniform float uGFFpCut;\nvarying float vGFFpCut;\nvarying float vGFFpArm;\n' +
      shader.fragmentShader.replace('void main() {', 'void main() {\n  if (uGFFpCut > 0.5 && (vGFFpCut > 0.5 || (uGFFpCut > 1.5 && vGFFpArm > 0.5) || (!gl_FrontFacing && vGFFpCut > 0.05))) discard;');
  };
  const prevKey = material.customProgramCacheKey ? material.customProgramCacheKey.bind(material) : () => '';
  material.customProgramCacheKey = () => `${prevKey()}|gfFpCut`;
  material.needsUpdate = true;
}

export class SkinnedSomaCharacter {
  constructor(
    gltfScene,
    {
      shadows = true,
      accentColor = '#2ae6ff',
      matchSize = false,
      kitVariant = 'blue_outfield',
      badgeLabel = null,
      ringColor = '#2de6ff',
    } = {},
  ) {
    this.object = new THREE.Group();
    this.object.name = `SkinnedSomaCharacter_${kitVariant}`;
    this.model = gltfScene;

    const holder = new THREE.Group();
    holder.add(gltfScene);
    this.object.add(holder);

    // Build virtual SOMA reference skeleton (Y-up, metres)
    const k = SOMA_SKELETON_INFO;
    this._srcRoot = new THREE.Group();
    this._srcJoints = k.names.map((name) => {
      const o = new THREE.Object3D();
      o.name = name;
      return o;
    });
    k.parents.forEach((p, j) => {
      (p < 0 ? this._srcRoot : this._srcJoints[p]).add(this._srcJoints[j]);
    });
    this._setSrcPose(k.referencePose());
    this._srcRoot.updateMatrixWorld(true);

    // Discover bones inside this independent cloned GLB skeleton, supports BOTH:
    // (a) Full 77-bone SOMA skeleton (player_soma77.glb)
    // (b) 24-bone Meshy humanoid rig (hero_kira.glb, hero_nova.glb, hero_zane.glb):
    //     Hips, Spine02->Spine1, Spine01->Spine2, Spine->Chest (sorted by ascending bind-pose Y!),
    //     neck->Neck1, Head, head_end/headfront, Left/RightShoulder/Arm/ForeArm/Hand,
    //     LeftUpLeg->LeftLeg, LeftLeg->LeftShin, LeftFoot, LeftToeBase,
    //     RightUpLeg->RightLeg, RightLeg->RightShin, RightFoot, RightToeBase.
    const rawBones = new Map();
    gltfScene.traverse((o) => {
      if (o.isBone || k.index(o.name) >= 0) {
        if (!rawBones.has(o.name)) rawBones.set(o.name, o);
      }
    });
    this.object.updateMatrixWorld(true);

    const isMeshy24 = rawBones.has('LeftUpLeg') || rawBones.has('RightUpLeg');
    this.isMeshy24Rig = isMeshy24;
    this.bonesByName = new Map();

    if (isMeshy24) {
      const directMap = [
        ['Hips', 'Hips'],
        ['neck', 'Neck1'],
        ['Neck', 'Neck1'],
        ['Head', 'Head'],
        ['LeftShoulder', 'LeftShoulder'],
        ['LeftArm', 'LeftArm'],
        ['LeftForeArm', 'LeftForeArm'],
        ['LeftHand', 'LeftHand'],
        ['RightShoulder', 'RightShoulder'],
        ['RightArm', 'RightArm'],
        ['RightForeArm', 'RightForeArm'],
        ['RightHand', 'RightHand'],
        ['LeftUpLeg', 'LeftLeg'],
        ['LeftLeg', 'LeftShin'],
        ['LeftFoot', 'LeftFoot'],
        ['LeftToeBase', 'LeftToeBase'],
        ['RightUpLeg', 'RightLeg'],
        ['RightLeg', 'RightShin'],
        ['RightFoot', 'RightFoot'],
        ['RightToeBase', 'RightToeBase'],
      ];
      for (const [srcName, somaName] of directMap) {
        const b = rawBones.get(srcName);
        if (b && !this.bonesByName.has(somaName)) this.bonesByName.set(somaName, b);
      }
      // Anatomically map Meshy spine chain by ascending bind-pose world Y -> [Spine1, Spine2, Chest]
      const spineNodes = ['Spine', 'Spine01', 'Spine02']
        .map((nm) => rawBones.get(nm))
        .filter(Boolean)
        .sort((a, b) => a.getWorldPosition(tv).y - b.getWorldPosition(tv2).y);
      const spineTargets = ['Spine1', 'Spine2', 'Chest'];
      for (let i = 0; i < Math.min(spineNodes.length, spineTargets.length); i++) {
        this.bonesByName.set(spineTargets[i], spineNodes[i]);
      }
    } else {
      for (const [nm, b] of rawBones.entries()) {
        this.bonesByName.set(nm, b);
      }
    }

    this.matchedBoneCount = k.names.filter((n) => this.bonesByName.has(n)).length;
    this.postureDampWeight = 1.0;
    this.firstPersonHideHead = false;
    const fpHideSet = new Set();
    for (const nm of ['Neck1', 'Neck2', 'Head', 'HeadEnd', 'Jaw', 'LeftEye', 'RightEye']) {
      const b = this.bonesByName.get(nm);
      if (b) fpHideSet.add(b);
    }
    for (const rawNm of ['neck', 'Head', 'head_end', 'headfront']) {
      const b = rawBones.get(rawNm);
      if (b) fpHideSet.add(b);
    }
    this._fpHiddenBones = [...fpHideSet];
    this._authoredOverlay = {
      grounded: true,
      jumpLiftY: 0,
      dashLean: 0,
      kickSwing: 0,
      headerNod: 0,
      injuredBlend: 0,
      fpPitchDeg: -16,
      gkActive: false,
      gkDiveBlend: 0,
      gkRecoverBlend: 0,
      gkShuffleAmp: 0,
      gkShufflePhase: 0,
      gkCatchCradle: 0,
      gkThrowSwing: 0,
      gkBallTrackX: 0,
      diveRollRad: 0,
      crouchDrop: 0,
      reachWeight: 0,
      reachTargetWorld: null,
    };
    this._holder = holder;

    // Align holder facing to SOMA reference (+Z)
    this.object.updateMatrixWorld(true);

    // Auto-align limb directions from A-pose/T-pose to SOMA reference stance
    for (const [aName, bName] of LIMB_SEGMENTS) {
      const node = this.bonesByName.get(aName);
      const end = this.bonesByName.get(bName);
      const srcA = this._srcJoints[k.index(aName)];
      const srcB = this._srcJoints[k.index(bName)];
      if (!node || !end || !srcA || !srcB) continue;

      const want = srcB.getWorldPosition(tv).sub(srcA.getWorldPosition(tv2)).normalize();
      const have = this._localPos(end, new THREE.Vector3()).sub(this._localPos(node, new THREE.Vector3())).normalize();
      if (have.lengthSq() < 1e-6 || want.lengthSq() < 1e-6) continue;
      const turn = new THREE.Quaternion().setFromUnitVectors(have, want);
      const desired = this._localQuat(node, new THREE.Quaternion()).premultiply(turn);
      const parentQ = this._localQuat(node.parent, new THREE.Quaternion());
      node.quaternion.copy(parentQ.invert().multiply(desired));
      node.updateMatrixWorld(true);
    }

    const leftHip = this.bonesByName.get('LeftLeg');
    const leftFoot = this.bonesByName.get('LeftFoot');
    if (matchSize && leftHip && leftFoot) {
      const srcLen = this._srcJoints[k.index('LeftLeg')]
        .getWorldPosition(tv)
        .distanceTo(this._srcJoints[k.index('LeftFoot')].getWorldPosition(tv2));
      const dstLen = leftHip.getWorldPosition(tv).distanceTo(leftFoot.getWorldPosition(tv2));
      if (dstLen > 0.1) {
        const s = srcLen / dstLen;
        holder.scale.setScalar(s);
        this.object.updateMatrixWorld(true);
      }
    }

    // Record driven bone pairs (parents first!)
    this._parts = [];
    for (const nm of DRIVEN_SOMA_BONES) {
      const node = this.bonesByName.get(nm);
      const srcIdx = k.index(nm);
      if (!node || srcIdx < 0) continue;
      const srcNode = this._srcJoints[srcIdx];
      this._parts.push({
        name: nm,
        node,
        src: srcNode,
        srcRest: srcNode.getWorldQuaternion(new THREE.Quaternion()),
        dstRest: this._localQuat(node, new THREE.Quaternion()),
      });
    }
    this._parts.sort((a, b) => depthOf(a.node) - depthOf(b.node));
    // Precompute any non-driven intermediate ancestors per driven bone so setPose() updates in O(N) instead of O(N^2).
    const drivenSet = new Set([this.object, holder]);
    for (const part of this._parts) {
      const chain = [];
      let cur = part.node.parent;
      while (cur && !drivenSet.has(cur)) {
        chain.push(cur);
        drivenSet.add(cur);
        cur = cur.parent;
      }
      chain.reverse();
      part.preChain = chain;
      drivenSet.add(part.node);
    }

    this._pelvis = this.bonesByName.get('Hips');
    this._head = this.bonesByName.get('Head');
    this._leftFoot = this.bonesByName.get('LeftFoot');
    this._rightFoot = this.bonesByName.get('RightFoot');
    this._leftToe = this.bonesByName.get('LeftToeBase');
    this._rightToe = this.bonesByName.get('RightToeBase');
    this._srcPelvis = this._srcJoints[0];
    this._pelvisRest = this._localPos(this._pelvis, new THREE.Vector3());
    this._srcPelvisRest = this._srcPelvis.getWorldPosition(new THREE.Vector3());

    // Measure actual sole clearance below foot/toe bones in bind pose so feet never sink below pitch y=0
    this.object.updateMatrixWorld(true);
    const bindBox = new THREE.Box3().setFromObject(holder);
    const soleY = Number.isFinite(bindBox.min.y) ? bindBox.min.y : 0;
    if (Math.abs(soleY) > 1e-4) {
      holder.position.y -= soleY;
      this.object.updateMatrixWorld(true);
      this._pelvisRest = this._localPos(this._pelvis, new THREE.Vector3());
    }
    this._holderBaseY = holder.position.y;
    const lfY = this._leftFoot ? this._localPos(this._leftFoot, new THREE.Vector3()).y : 0.08;
    const rfY = this._rightFoot ? this._localPos(this._rightFoot, new THREE.Vector3()).y : 0.08;
    const ltY = this._leftToe ? this._localPos(this._leftToe, new THREE.Vector3()).y : 0.03;
    const rtY = this._rightToe ? this._localPos(this._rightToe, new THREE.Vector3()).y : 0.03;
    const solePad = isMeshy24 ? 0.003 : 0.015;
    this._ankleSoleClearance = Math.max(0.055, Math.min(lfY, rfY) + solePad);
    this._toeSoleClearance = Math.max(0.025, Math.min(ltY, rtY) + solePad);

    // Upgrade cloned SkinnedMeshes to strong anime cel-shading + restrained bone-bound ink outline
    this.skeletonUuid = null;
    this._toonMats = [];
    const skinnedMeshes = [];
    gltfScene.traverse((o) => {
      if (o.isSkinnedMesh && o.skeleton) {
        this.skeletonUuid = o.skeleton.uuid;
        skinnedMeshes.push(o);
      }
      if (o.isMesh) {
        // V22 GPU Optimization: high-poly hero SkinnedMeshes never cast expensive skinned shadows;
        // a lightweight ~80-tri shadow proxy casts crisp grounded shadows at <1% shadow cost!
        o.castShadow = false;
        o.receiveShadow = shadows;
        o.frustumCulled = false;
        if (o.material) {
          const origList = Array.isArray(o.material) ? o.material : [o.material];
          const toonList = origList.map((srcMat) => {
            const useNativeTex = kitVariant === 'hero_native' || kitVariant === 'native';
            if (srcMat.map && useNativeTex) {
              srcMat.map.anisotropy = 16;
            }
            const tex = srcMat.map ? (useNativeTex ? srcMat.map : getPainterlyCharacterAlbedo(srcMat.map, kitVariant)) : null;
            const tm = makeCharacterToonMaterial({
              map: tex,
              accentColor,
              teamRimColor: ringColor || accentColor,
              side: srcMat.side ?? THREE.FrontSide,
            });
            tm.userData.baseSourceMap = srcMat.map || null;
            this._toonMats.push(tm);
            return tm;
          });
          o.material = Array.isArray(o.material) ? toonList : toonList[0];
        }
      }
    });

    this._fpCutUniform = { value: 0 };
    for (const sm of skinnedMeshes) ensureFirstPersonCutAttribute(sm);
    for (const tm of this._toonMats) addFirstPersonCut(tm, this._fpCutUniform);

    // Attach restrained warm-sepia painterly contour SkinnedMesh sharing the exact 77-bone skeleton
    const outlineMat = makeSkinnedOutlineMaterial({ color: '#171c2c', thickness: 0.0046 });
    addFirstPersonCut(outlineMat, this._fpCutUniform);
    for (const sm of skinnedMeshes) {
      const outlineMesh = new THREE.SkinnedMesh(sm.geometry, outlineMat);
      outlineMesh.name = `${sm.name || 'Character'}_InkOutline`;
      outlineMesh.frustumCulled = false;
      outlineMesh.castShadow = false;
      outlineMesh.receiveShadow = false;
      outlineMesh.bind(sm.skeleton, sm.bindMatrix);
      if (sm.parent) sm.parent.add(outlineMesh);
    }

    // V22 Full-Body + FULL HEAD Shadow-Only Proxy (~148 tris total in 1 merged draw call instead of 6):
    // Always casts a complete head-to-toe shadow on the turf even in POV [V] when head bones shrink to 0.0001,
    // while disabling castShadow on the 6.5k-tri skinned mesh & outline cuts shadow tris 50x!
    this._shadowProxy = null;
    if (shadows) {
      const { geom, mat } = getSharedShadowProxyResources();
      const proxyMesh = new THREE.Mesh(geom, mat);
      proxyMesh.name = 'HeroFullBodyShadowProxy';
      proxyMesh.castShadow = true;
      proxyMesh.receiveShadow = false;
      proxyMesh.frustumCulled = false;
      proxyMesh.visible = true;
      this.object.add(proxyMesh);
      this._shadowProxy = proxyMesh;
    }

    // Soft dark grounded contact shadow disc directly beneath the player's feet
    const contactTex = getContactShadowTexture();
    this._contactShadowMat = new THREE.MeshBasicMaterial({
      color: '#060c16',
      map: contactTex || null,
      transparent: true,
      opacity: contactTex ? 0.78 : 0.34,
      depthWrite: false,
    });
    this.contactShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.48, 28).rotateX(-Math.PI / 2),
      this._contactShadowMat,
    );
    this.contactShadow.position.y = 0.014;
    this.object.add(this.contactShadow);

    // V30 Unmistakable Brighter, Thicker Glowing Team Aura Ring at Feet (BLUE #2ee8ff vs RIVAL #ff3b5c)
    this._ringMat = new THREE.MeshBasicMaterial({
      color: ringColor,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.groundRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.62, 40).rotateX(-Math.PI / 2), this._ringMat);
    this.groundRing.position.y = 0.026;
    this.object.add(this.groundRing);

    this._groundGlowMat = new THREE.MeshBasicMaterial({
      color: ringColor,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.groundGlowRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.78, 40).rotateX(-Math.PI / 2), this._groundGlowMat);
    this.groundGlowRing.position.y = 0.022;
    this.object.add(this.groundGlowRing);

    // Active / possession outer pulse ring
    this._activeRingMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.activeRing = new THREE.Mesh(new THREE.RingGeometry(0.64, 0.76, 40).rotateX(-Math.PI / 2), this._activeRingMat);
    this.activeRing.position.y = 0.03;
    this.activeRing.visible = false;
    this.object.add(this.activeRing);

    // Overhead jersey/username badge, glowing team diamond beneath nameplate & active selection chevron
    this.overheadGroup = new THREE.Group();
    if (badgeLabel) {
      this.badgeSprite = makeBadgeSprite(badgeLabel, ringColor);
      this.badgeSprite.position.set(0, 2.22, 0);
      this.overheadGroup.add(this.badgeSprite);
    }
    this._teamDiamondMat = new THREE.MeshBasicMaterial({
      color: ringColor,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
    });
    this.teamDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 0), this._teamDiamondMat);
    this.teamDiamond.position.set(0, 1.94, 0);
    this.overheadGroup.add(this.teamDiamond);

    const chevMat = new THREE.MeshBasicMaterial({ color: ringColor || '#2ee8ff', side: THREE.DoubleSide });
    this.activeChevron = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.23, 4).rotateX(Math.PI), chevMat);
    this.activeChevron.position.set(0, 2.52, 0);
    this.activeChevron.visible = false;
    this.overheadGroup.add(this.activeChevron);


    this.object.add(this.overheadGroup);

    // Restrained, purposeful anime Flux aura: 2 sleek thin energy arcs (visible only when Shift Power active)
    this.fluxGroup = new THREE.Group();
    this.fluxGroup.visible = false;
    this._fluxArcMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.fluxArcs = [];
    for (let i = 0; i < 2; i++) {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.46 + i * 0.08, 0.011, 6, 32, Math.PI * 1.15),
        this._fluxArcMat,
      );
      arc.rotation.x = Math.PI / 2 + (i === 0 ? 0.35 : -0.35);
      arc.position.y = i === 0 ? -0.05 : 0.14;
      this.fluxGroup.add(arc);
      this.fluxArcs.push(arc);
    }
    const spineNode = this.bonesByName.get('Spine2') || this._pelvis || this.object;
    spineNode.add(this.fluxGroup);
  }

  _setSrcPose(pose) {
    for (let j = 0; j < this._srcJoints.length; j++) {
      const o = this._srcJoints[j];
      const base = j * 7;
      o.position.set(pose[base], pose[base + 1], pose[base + 2]);
      o.quaternion.set(pose[base + 3], pose[base + 4], pose[base + 5], pose[base + 6]);
    }
  }

  _localQuat(node, out) {
    return node.getWorldQuaternion(out).premultiply(this.object.getWorldQuaternion(tq2).invert());
  }

  _localPos(node, out) {
    return this.object.worldToLocal(node.getWorldPosition(out));
  }

  setPostureDamping(weight) {
    this.postureDampWeight = Math.max(0, Math.min(1, weight));
  }

  /**
   * First-Person [V] mode: hides ONLY Head/Neck bones (zero near-plane face/hair clipping)
   * while keeping arms, hands, legs, and boots 100% visible in the first-person viewport!
   */
  setInjuredBadge() {
    // No floating text over characters; the injury animation shows the state.
  }

  setBadgeLabel(text, strokeColor) {
    if (!this.badgeSprite || !this.badgeSprite.userData?._drawBadge) return;
    const next = String(text || '').slice(0, 24);
    const col = String(strokeColor || '#2ee8ff');
    const key = `${next}|${col}`;
    if (this._lastBadgeKey === key) return;
    this._lastBadgeKey = key;
    this.badgeSprite.userData._lastLabel = next;
    this.badgeSprite.userData._drawBadge(next, col);
    if (this._ringMat) this._ringMat.color.set(col);
    if (this._groundGlowMat) this._groundGlowMat.color.set(col);
    if (this._teamDiamondMat) this._teamDiamondMat.color.set(col);
    if (this.activeChevron?.material) this.activeChevron.material.color.set(col);
  }

  /**
   * Real-time V16 character palette & badge swap (ZERO GLB reload!):
   * Uses the painted diffuse-texture pixel recoloring pipeline (getPainterlyCharacterAlbedo,
   * cached per character variant!) to recolor jersey, shorts, hair, gloves & boots instantaneously
   * while updating Flux aura color, ground ring, chevron & jersey badge.
   */
  applyCharacterStyle({ kitVariant, accentColor, ringColor, badgeLabel } = {}) {
    if (kitVariant || accentColor) {
      for (const tm of this._toonMats || []) {
        const srcMap = tm.userData?.baseSourceMap;
        if (kitVariant && srcMap) {
          const useNativeTex = kitVariant === 'hero_native' || kitVariant === 'native';
          if (useNativeTex) {
            srcMap.anisotropy = 16;
          }
          tm.map = useNativeTex ? srcMap : getPainterlyCharacterAlbedo(srcMap, kitVariant);
          tm.needsUpdate = true;
        }
        if (accentColor && tm.emissive) {
          tm.emissive.set(accentColor);
        }
      }
    }
    if (accentColor && this._fluxArcMat) {
      this._fluxArcMat.color.set(accentColor);
    }
    if (ringColor && this._ringMat) {
      this._ringMat.color.set(ringColor);
    }
    if (accentColor && this.activeChevron?.material) {
      this.activeChevron.material.color.set(accentColor);
    }
    if (badgeLabel && this.overheadGroup) {
      if (this.badgeSprite) {
        this.overheadGroup.remove(this.badgeSprite);
        this.badgeSprite.material?.map?.dispose?.();
        this.badgeSprite.material?.dispose?.();
      }
      this.badgeSprite = makeBadgeSprite(badgeLabel, ringColor || accentColor || '#38ebff');
      this.badgeSprite.position.set(0, 2.15, 0);
      this.overheadGroup.add(this.badgeSprite);
    }
  }

  applyCharacterAppearance(opts) {
    return this.applyCharacterStyle(opts);
  }

  setFirstPersonHeadHidden(hidden, armsHidden = false) {
    const flag = !!hidden;
    this.firstPersonHideHead = flag;
    if (this._fpCutUniform) this._fpCutUniform.value = flag ? (armsHidden ? 2 : 1) : 0;
    const s = flag ? 0.0001 : 1.0;
    for (const b of this._fpHiddenBones) {
      b.scale.set(s, s, s);
      b.updateMatrixWorld(true);
    }
  }

  /**
   * Authored kinematic / contact-aware pose overlay blended strictly via bone
   * rotations on top of live MotionBricks SOMA-77 poses (zero bone scaling or
   * limb-length drift; ground-plane anti-penetration stays active):
   * - strideAmp / stridePhase / dashLean: responsive immediate athletic stride
   *   anticipation while asynchronous neural pose inference catches up.
   * - diveRollRad / reachTargetWorld / reachWeight: goalkeeper dive body roll
   *   and dual-arm reach IK aiming hands toward actual ball intercept point.
   * - kickSwing: crisp immediate right-leg strike arc on pass/shot input.
   */
  setAuthoredOverlay(opts = {}) {
    Object.assign(this._authoredOverlay, opts);
  }

  getHandWorldPositions() {
    const gloves = this.getRenderedGloveTransforms();
    if (!gloves || gloves.length < 2) return null;
    return gloves.map((g) => g.palm);
  }

  /**
   * Returns current-frame rendered world-space glove capsules (`{ wrist, tip, palm }`)
   * directly from the 77-bone SOMA skeleton AFTER pose & authored overlay evaluation.
   * Finger tip uses actual `LeftHandMiddle3`/`RightHandMiddle3` (falling back to the
   * measured 0.1915m distal vector along `Hand -> HandMiddle1` from player_soma77.glb).
   */
  getRenderedGloveTransforms() {
    this.object.updateMatrixWorld(true);
    const out = [];
    for (const side of ['Left', 'Right']) {
      const wristBone = this.bonesByName.get(`${side}Hand`);
      if (!wristBone) continue;
      const wPos = wristBone.getWorldPosition(new THREE.Vector3());
      const tipBone =
        this.bonesByName.get(`${side}HandMiddle4`) ||
        this.bonesByName.get(`${side}HandMiddle3`) ||
        this.bonesByName.get(`${side}HandMiddle2`);
      let tPos;
      if (tipBone) {
        tPos = tipBone.getWorldPosition(new THREE.Vector3());
        // Extend slightly to true fingertip (~0.1915m total from wrist) if bone ends at Middle2/Middle3
        const dir = tPos.clone().sub(wPos);
        const len = dir.length();
        if (len > 1e-4 && len < 0.1915) {
          tPos = wPos.clone().addScaledVector(dir.divideScalar(len), 0.1915);
        }
      } else {
        const knuck = this.bonesByName.get(`${side}HandMiddle1`) || this.bonesByName.get(`${side}ForeArm`);
        const dir = knuck ? knuck.getWorldPosition(new THREE.Vector3()).sub(wPos) : new THREE.Vector3(0, -1, 0);
        if (knuck && knuck.name.endsWith('ForeArm')) dir.negate();
        if (dir.lengthSq() < 1e-6) dir.set(0, -1, 0);
        dir.normalize();
        tPos = wPos.clone().addScaledVector(dir, 0.1915);
      }
      const pPos = wPos.clone().add(tPos).multiplyScalar(0.5);
      out.push({
        side,
        wrist: { x: wPos.x, y: wPos.y, z: wPos.z },
        tip: { x: tPos.x, y: tPos.y, z: tPos.z },
        palm: { x: pPos.x, y: pPos.y, z: pPos.z },
      });
    }
    return out.length ? out : null;
  }

  /**
   * Rotate a bone cleanly around an axis defined in this.object character space
   * (+X = forward, +Y = up, +Z = right), 100% immune to Blender/SOMA bone roll!
   */
  _rotateBoneAroundObjAxis(boneName, axisObj, angleRad) {
    if (Math.abs(angleRad) < 1e-4) return;
    const b = this.bonesByName.get(boneName);
    if (!b || !b.parent) return;
    syncChainFrom(b, this._holder);
    this.object.matrixWorld.decompose(tv3, tq2, tvScale);
    const worldAxis = tv.copy(axisObj).applyQuaternion(tq2).normalize();
    const deltaWorldQ = tq.setFromAxisAngle(worldAxis, angleRad);
    b.matrixWorld.decompose(tv3, tqCur, tvScale);
    const newWorldQ = tqCur.premultiply(deltaWorldQ);
    b.parent.matrixWorld.decompose(tv3, tqParent, tvScale);
    b.quaternion.copy(tqParent.invert().multiply(newWorldQ));
    b.updateMatrix();
    b.matrixWorld.multiplyMatrices(b.parent.matrixWorld, b.matrix);
  }

  _aimBoneSegmentTowardWorld(bone, childBone, desiredEndWorld, weight) {
    if (!bone || !childBone || !bone.parent || weight <= 0.01) return;
    bone.updateMatrixWorld(true);
    const pStart = bone.getWorldPosition(tv);
    const pEnd = childBone.getWorldPosition(tv2);
    const curDir = pEnd.sub(pStart);
    const wantDir = desiredEndWorld.clone().sub(pStart);
    if (curDir.lengthSq() < 1e-6 || wantDir.lengthSq() < 1e-6) return;
    curDir.normalize();
    wantDir.normalize();
    const worldTurn = tq.setFromUnitVectors(curDir, wantDir);
    const blendedTurn = tq2.identity().slerp(worldTurn, Math.min(1, weight));
    const curWorldQ = bone.getWorldQuaternion(new THREE.Quaternion());
    const desiredWorldQ = curWorldQ.premultiply(blendedTurn);
    const parentWorldQ = bone.parent.getWorldQuaternion(tqParent);
    bone.quaternion.copy(parentWorldQ.invert().multiply(desiredWorldQ));
    bone.updateMatrixWorld(true);
    childBone.updateMatrixWorld(true);
  }

  /**
   * True geometric analytical two-bone arm IK solver in character space (+X forward, +Y up, +Z right).
   * - Clamps target strictly into the anterior/lateral shoulder hemisphere (relLocal.x >= 0.12)
   *   so arms NEVER twist behind the back or behind the head!
   * - Places elbow via law-of-cosines along an outward/downward anatomical pole vector so
   *   both full-stretch dives and chest catches look natural and athletic!
   */
  _solveTwoBoneArmReach(armName, foreArmName, handName, targetWorld, weight, sideSign = -1, minRelX = 0.14) {
    // sideSign: -1 = Left (-Z), +1 = Right (+Z)
    const arm = this.bonesByName.get(armName);
    const fore = this.bonesByName.get(foreArmName);
    const hand = this.bonesByName.get(handName);
    if (!arm || !fore || !hand || weight <= 0.01) return;

    this.object.updateWorldMatrix(true, false);
    arm.updateMatrixWorld(true);
    const shoulderObj = this._localPos(arm, new THREE.Vector3());
    const elbowObj = this._localPos(fore, new THREE.Vector3());
    const handObj = this._localPos(hand, new THREE.Vector3());

    const l1 = Math.max(0.18, shoulderObj.distanceTo(elbowObj));
    const l2 = Math.max(0.18, elbowObj.distanceTo(handObj));

    const tgtObj = this.object.worldToLocal(new THREE.Vector3(targetWorld.x, targetWorld.y, targetWorld.z));
    const rel = tgtObj.sub(shoulderObj);

    // +X is character FORWARD in rig.object space (GK keeps >= 0.14 forward; FPS back-swing allows negative pull-back!)
    if (rel.x < minRelX) rel.x = minRelX;
    // Slight lateral separation between left (-Z) and right (+Z) gloves around ball center
    rel.z += sideSign * 0.07;

    const rawDist = rel.length();
    const minD = Math.max(0.16, Math.abs(l1 - l2) + 0.04);
    const maxD = l1 + l2 - 0.018;
    const d = Math.max(minD, Math.min(maxD, rawDist));
    const dir = rel.lengthSq() > 1e-6 ? rel.normalize() : new THREE.Vector3(1, 0, sideSign * 0.15).normalize();
    const clampedTgtObj = shoulderObj.clone().addScaledVector(dir, d);

    // Law-of-cosines elbow placement on the anatomical (Shoulder, Target, Pole) plane
    const cosA = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

    // Pole points outward (sideSign * Z), downward (-Y), slightly back (-X) for natural human elbow bend
    const pole = new THREE.Vector3(-0.18, -0.78, sideSign * 0.62);
    // Orthonormalize pole perpendicular to shoulder->target direction
    pole.addScaledVector(dir, -pole.dot(dir));
    if (pole.lengthSq() < 1e-4) pole.set(0, -1, sideSign * 0.4).addScaledVector(dir, -dir.y * -1);
    pole.normalize();

    const desiredElbowObj = shoulderObj
      .clone()
      .addScaledVector(dir, l1 * cosA)
      .addScaledVector(pole, l1 * sinA);

    const desiredElbowWorld = this.object.localToWorld(desiredElbowObj);
    const desiredHandWorld = this.object.localToWorld(clampedTgtObj);

    this._aimBoneSegmentTowardWorld(arm, fore, desiredElbowWorld, weight);
    this._aimBoneSegmentTowardWorld(fore, hand, desiredHandWorld, weight);
  }

  setPose(pose) {
    this._setSrcPose(pose);
    this._srcRoot.updateMatrixWorld(true);

    // Always keep _holder upright at rotation.z = 0 (ZERO ankle-tilt statue rotation!)
    if (this._holder.rotation.z !== 0 || this._holder.position.y !== (this._holderBaseY || 0)) {
      this._holder.rotation.z = 0;
      this._holder.position.y = this._holderBaseY || 0;
    }

    this.object.updateWorldMatrix(true, false);
    this._holder.updateMatrix();
    this._holder.matrixWorld.multiplyMatrices(this.object.matrixWorld, this._holder.matrix);
    this.object.matrixWorld.decompose(tv3, tqObj, tvScale);
    tqObjInv.copy(tqObj).invert();
    const dampW = this.postureDampWeight;

    for (let pi = 0; pi < this._parts.length; pi++) {
      const part = this._parts[pi];
      const pre = part.preChain;
      for (let ci = 0; ci < pre.length; ci++) {
        const n = pre[ci];
        n.updateMatrix();
        n.matrixWorld.multiplyMatrices(n.parent.matrixWorld, n.matrix);
      }
      part.src.matrixWorld.decompose(tv3, tq, tvScale);
      const turn = tq.multiply(tq2.copy(part.srcRest).invert());
      const limit = dampW > 0.001 ? POSTURE_TILT_LIMITS[part.name] : null;
      if (limit) {
        const upNow = tv.copy(WORLD_UP).applyQuaternion(turn);
        const tilt = Math.acos(Math.max(-1, Math.min(1, upNow.y)));
        if (tilt > limit.softStart && tilt < Math.PI - 0.05) {
          const targetTilt = Math.min(limit.maxTilt, limit.softStart + (tilt - limit.softStart) * limit.slope);
          const removeAngle = (tilt - targetTilt) * dampW;
          const axis = tv2.crossVectors(upNow, WORLD_UP);
          const axisLen = axis.length();
          if (axisLen > 1e-5 && removeAngle > 1e-5) {
            axis.divideScalar(axisLen);
            tqCorr.setFromAxisAngle(axis, removeAngle);
            turn.premultiply(tqCorr);
          }
        }
      }
      const desired = turn.multiply(part.dstRest);
      part.node.parent.matrixWorld.decompose(tv3, tqParent, tvScale);
      tqParent.premultiply(tqObjInv);
      part.node.quaternion.copy(tqParent.invert().multiply(desired));
      part.node.updateMatrix();
      part.node.matrixWorld.multiplyMatrices(part.node.parent.matrixWorld, part.node.matrix);
    }

    // Apply documented authored kinematic/IK overlay (rotations only -> preserves SOMA-77 limb lengths!)
    const ov = this._authoredOverlay;
    if (Math.abs(ov.dashLean) > 0.01) {
      // Negative pitch around CHAR_RIGHT (+Z) leans spine FORWARD (+Y -> +X)
      this._rotateBoneAroundObjAxis('Spine1', CHAR_RIGHT, -ov.dashLean * 0.20);
      this._rotateBoneAroundObjAxis('Spine2', CHAR_RIGHT, -ov.dashLean * 0.14);
    }
    if (Math.abs(ov.turnLeanRoll || 0) > 0.01 && !ov.gkActive) {
      // Natural athletic centripetal body lean into sharp high-speed cuts!
      this._rotateBoneAroundObjAxis('Spine1', CHAR_FWD, ov.turnLeanRoll * 0.55);
      this._rotateBoneAroundObjAxis('Spine2', CHAR_FWD, ov.turnLeanRoll * 0.35);
    }
    if (ov.kickSwing > 0.01) {
      const sw = Math.sin(ov.kickSwing * Math.PI);
      // Positive pitch around CHAR_RIGHT (+Z) swings right leg FORWARD; negative bends shin back on wind-up
      this._rotateBoneAroundObjAxis('RightLeg', CHAR_RIGHT, sw * 0.72);
      this._rotateBoneAroundObjAxis('RightShin', CHAR_RIGHT, -Math.max(0, (1 - ov.kickSwing) * 0.55));
      this._rotateBoneAroundObjAxis('Spine1', CHAR_UP, sw * 0.24);
      this._rotateBoneAroundObjAxis('LeftArm', CHAR_RIGHT, sw * 0.35);
    }

    // Crisp arched mid-air header strike nod overlay (Shift+Jump Flux Header!)
    if ((ov.headerNod || 0) > 0.01) {
      const hn = Math.sin(Math.min(1, ov.headerNod) * Math.PI);
      this._rotateBoneAroundObjAxis('Spine1', CHAR_RIGHT, -hn * 0.42);
      this._rotateBoneAroundObjAxis('Spine2', CHAR_RIGHT, -hn * 0.38);
      this._rotateBoneAroundObjAxis('Head', CHAR_RIGHT, -hn * 0.45);
      this._rotateBoneAroundObjAxis('LeftArm', CHAR_FWD, hn * 0.45);
      this._rotateBoneAroundObjAxis('RightArm', CHAR_FWD, -hn * 0.45);
    }

    // V17 Nike "Take It To The Next Level" (Guy Ritchie POV) First-Person [V] Alternating Arm Pump:
    // Drives LeftHand and RightHand in STRICT 180-deg opposite phase locked to live running stride so
    // ONE gloved forearm pumps forward & up into lower-left/right foreground while the OTHER pulls smoothly
    // back & down out of viewport! At idle (<0.25 m/s), both settle low/relaxed near bottom edges; when
    // pitching way down (-50..-72 deg), arms smoothly relax aside so legs, boots & ball stay 100% unobstructed!
    const fpPitch = typeof ov.fpPitchDeg === 'number' ? ov.fpPitchDeg : -24;
    const ultCastW = Math.max(0, Math.min(1, ov.ultCastBlend || 0));
    const ultCastPhase = ov.ultCastPhase || 0;
    // First person: the hands hang from where the body is now (the hips' ground point, at the rest hip
    // height, so no bob) and turn with the body's yaw. The rig object itself can sit metres away from the
    // skeleton (root motion lives inside it), so targets in its frame pulled the arms toward a fixed point.
    const wantFpTargets = !ov.gkActive && (this.firstPersonHideHead || ultCastW > 0.02);
    const hipsBone = wantFpTargets ? this.bonesByName.get('Hips') : null;
    if (hipsBone && !this._fpHipsRestY) this._fpHipsRestY = this._localPos(hipsBone, new THREE.Vector3()).y;
    const fpBodyFrame = this.firstPersonHideHead && hipsBone && this._fpHipsRestY;
    const fpTargets = wantFpTargets
      ? computeFirstPersonArmTargets({
          hipsLocal: fpBodyFrame ? { x: 0, y: this._fpHipsRestY, z: 0 } : (hipsBone ? this._localPos(hipsBone, tv) : null),
          fpArmPhase: ov.fpArmPhase || 0,
          runSpeed: ov.fpRunSpeed || 0,
          powerActive: !!ov.fpPowerActive,
          narrow: !!ov.fpNarrow,
          fpPitchDeg: fpPitch,
          ultCastBlend: ultCastW,
          ultCastPhase,
        })
      : null;
    if (this.firstPersonHideHead && !ov.gkActive && fpTargets && fpTargets.weight > 0.04) {
      this.object.updateMatrixWorld(true);
      const objM = this.object.matrixWorld;
      const toWorld = (t) => {
        if (!fpBodyFrame) return new THREE.Vector3(t.x, t.y, t.z).applyMatrix4(objM);
        // The same ground point the first-person eye follows (the body root), so hands and view move as one.
        const base = Number.isFinite(ov.fpAnchorX) ? new THREE.Vector3(ov.fpAnchorX, 0, ov.fpAnchorZ) : hipsBone.getWorldPosition(new THREE.Vector3());
        base.y = new THREE.Vector3().setFromMatrixPosition(objM).y;
        return new THREE.Vector3(t.x, t.y, t.z).transformDirection(objM).multiplyScalar(Math.hypot(t.x, t.y, t.z)).add(base);
      };
      // Keep each target inside the arm's reach (about 0.39 m here), so the hand sits on it, not on the shoulder's path.
      const inReach = (tgt, boneName) => {
        const sh = this.bonesByName.get(boneName)?.getWorldPosition(new THREE.Vector3());
        if (!sh) return tgt;
        const d = tgt.clone().sub(sh);
        return d.length() > FP_REACH_M ? sh.add(d.setLength(FP_REACH_M)) : tgt;
      };
      const lTgtWorld = inReach(toWorld(fpTargets.left), 'LeftArm');
      const rTgtWorld = inReach(toWorld(fpTargets.right), 'RightArm');
      this._solveTwoBoneArmReach('LeftArm', 'LeftForeArm', 'LeftHand', lTgtWorld, 0.96 * fpTargets.weight, -1, -0.26);
      this._solveTwoBoneArmReach('RightArm', 'RightForeArm', 'RightHand', rTgtWorld, 0.96 * fpTargets.weight, 1, -0.26);
    } else if (!this.firstPersonHideHead && !ov.gkActive && ultCastW > 0.02 && fpTargets) {
      // V28 3P Dramatic Dual-Hand Spell Casting Pose (raises & thrusts both arms forward/upward around Hand Spell Orb!)
      this._rotateBoneAroundObjAxis('Spine2', CHAR_RIGHT, -ultCastW * 0.14);
      this._rotateBoneAroundObjAxis('Chest', CHAR_RIGHT, -ultCastW * 0.10);
      this.object.updateMatrixWorld(true);
      const objM = this.object.matrixWorld;
      const lTgtWorld = new THREE.Vector3(fpTargets.left.x, fpTargets.left.y + 0.06 * ultCastW, fpTargets.left.z).applyMatrix4(objM);
      const rTgtWorld = new THREE.Vector3(fpTargets.right.x, fpTargets.right.y + 0.06 * ultCastW, fpTargets.right.z).applyMatrix4(objM);
      this._solveTwoBoneArmReach('LeftArm', 'LeftForeArm', 'LeftHand', lTgtWorld, 0.94 * ultCastW, -1, -0.10);
      this._solveTwoBoneArmReach('RightArm', 'RightForeArm', 'RightHand', rTgtWorld, 0.94 * ultCastW, 1, -0.10);
    }

    // Authored knockdown/injury pose on the turf (FIFA 'A' hard attack injury!)
    let injuredDropY = 0;
    const inj = Math.max(0, Math.min(1, ov.injuredBlend || 0));
    if (inj > 0.01 && !ov.gkActive) {
      // Lay player onto the turf (rotated back & slightly sideways) with knees drawn up & hands clutching leg
      this._rotateBoneAroundObjAxis('Hips', CHAR_RIGHT, inj * 1.32);
      this._rotateBoneAroundObjAxis('Hips', CHAR_FWD, inj * 0.48);
      this._rotateBoneAroundObjAxis('Spine1', CHAR_RIGHT, -inj * 0.32);
      this._rotateBoneAroundObjAxis('Spine2', CHAR_RIGHT, -inj * 0.26);
      this._rotateBoneAroundObjAxis('LeftLeg', CHAR_RIGHT, inj * 0.95);
      this._rotateBoneAroundObjAxis('LeftShin', CHAR_RIGHT, -inj * 1.18);
      this._rotateBoneAroundObjAxis('RightLeg', CHAR_RIGHT, inj * 0.58);
      this._rotateBoneAroundObjAxis('RightShin', CHAR_RIGHT, -inj * 0.72);
      this._rotateBoneAroundObjAxis('LeftArm', CHAR_RIGHT, inj * 0.85);
      this._rotateBoneAroundObjAxis('LeftForeArm', CHAR_RIGHT, inj * 0.65);
      this._rotateBoneAroundObjAxis('RightArm', CHAR_RIGHT, inj * 0.75);
      this._rotateBoneAroundObjAxis('RightForeArm', CHAR_RIGHT, inj * 0.58);
      injuredDropY = inj * 0.76;
    }

    let gkDiveDropY = 0;
    if (ov.gkActive) {
      const gk = computeGoalkeeperPoseParams(ov);
      // 1. Pivot dive rotation cleanly around PELVIS (Hips) in character space, NEVER ankles!
      this._rotateBoneAroundObjAxis('Hips', CHAR_FWD, gk.pelvisRollFwd);
      this._rotateBoneAroundObjAxis('Hips', CHAR_RIGHT, gk.pelvisPitchRight);
      this._rotateBoneAroundObjAxis('Hips', CHAR_UP, gk.pelvisYawUp);

      // 2. Athletic crouched wide ready stance + sideways lateral shuffle + asymmetric dive legs
      this._rotateBoneAroundObjAxis('LeftLeg', CHAR_RIGHT, gk.leftLegPitch);
      this._rotateBoneAroundObjAxis('LeftLeg', CHAR_FWD, gk.leftLegRoll);
      this._rotateBoneAroundObjAxis('LeftShin', CHAR_RIGHT, gk.leftShinPitch);
      this._rotateBoneAroundObjAxis('LeftFoot', CHAR_RIGHT, gk.footDorsiPitch);

      this._rotateBoneAroundObjAxis('RightLeg', CHAR_RIGHT, gk.rightLegPitch);
      this._rotateBoneAroundObjAxis('RightLeg', CHAR_FWD, gk.rightLegRoll);
      this._rotateBoneAroundObjAxis('RightShin', CHAR_RIGHT, gk.rightShinPitch);
      this._rotateBoneAroundObjAxis('RightFoot', CHAR_RIGHT, gk.footDorsiPitch);

      // 3. Forward alert torso lean, dive lateral arch, ball tracking & throw twist
      this._rotateBoneAroundObjAxis('Spine1', CHAR_RIGHT, gk.spine1Pitch);
      this._rotateBoneAroundObjAxis('Spine1', CHAR_FWD, gk.spine1Roll);
      this._rotateBoneAroundObjAxis('Spine1', CHAR_UP, gk.spine1Yaw);
      this._rotateBoneAroundObjAxis('Spine2', CHAR_RIGHT, gk.spine2Pitch);
      this._rotateBoneAroundObjAxis('Spine2', CHAR_FWD, gk.spine2Roll);
      this._rotateBoneAroundObjAxis('Spine2', CHAR_UP, gk.spine2Yaw);
      this._rotateBoneAroundObjAxis('Chest', CHAR_RIGHT, gk.chestPitch);
      this._rotateBoneAroundObjAxis('Chest', CHAR_FWD, gk.chestRoll);
      this._rotateBoneAroundObjAxis('Head', CHAR_RIGHT, gk.headPitch);
      this._rotateBoneAroundObjAxis('Head', CHAR_UP, gk.headYaw);

      // 4. Raised gloved hands clearly IN FRONT of chest / catch cradle / clearing throw
      this._rotateBoneAroundObjAxis('LeftArm', CHAR_RIGHT, gk.leftArmPitch);
      this._rotateBoneAroundObjAxis('LeftArm', CHAR_FWD, gk.leftArmRoll);
      this._rotateBoneAroundObjAxis('LeftForeArm', CHAR_RIGHT, gk.leftForeArmPitch);
      this._rotateBoneAroundObjAxis('LeftForeArm', CHAR_FWD, gk.leftForeArmRoll);

      this._rotateBoneAroundObjAxis('RightArm', CHAR_RIGHT, gk.rightArmPitch);
      this._rotateBoneAroundObjAxis('RightArm', CHAR_FWD, gk.rightArmRoll);
      this._rotateBoneAroundObjAxis('RightForeArm', CHAR_RIGHT, gk.rightForeArmPitch);
      this._rotateBoneAroundObjAxis('RightForeArm', CHAR_FWD, gk.rightForeArmRoll);

      // Pelvis drops smoothly during crouch or full horizontal dive
      gkDiveDropY = Math.min(0.48, (ov.gkDiveBlend || 0) * 0.34 + (ov.crouchDrop || 0) * 0.65);

      // 5. True geometric analytical two-bone arm IK toward ball intercept (strictly forward!)
      if (ov.reachWeight > 0.02 && ov.reachTargetWorld) {
        this._solveTwoBoneArmReach('LeftArm', 'LeftForeArm', 'LeftHand', ov.reachTargetWorld, ov.reachWeight, -1);
        this._solveTwoBoneArmReach('RightArm', 'RightForeArm', 'RightHand', ov.reachTargetWorld, ov.reachWeight, 1);
      }
    }

    if (this._pelvis) {
      tmInvObj.copy(this.object.matrixWorld).invert();
      const srcP = tv.setFromMatrixPosition(this._srcPelvis.matrixWorld);
      const desired = tv2.set(
        srcP.x,
        this._pelvisRest.y + (srcP.y - this._srcPelvisRest.y) - gkDiveDropY - injuredDropY,
        srcP.z,
      );
      syncChainFrom(this._pelvis, this._holder);
      const cur = tv3.setFromMatrixPosition(this._pelvis.matrixWorld).applyMatrix4(tmInvObj);
      const shift = desired.sub(cur);
      const parent = this._pelvis.parent;
      tmInvParent.copy(parent.matrixWorld).invert();
      tv3.set(0, 0, 0).applyMatrix4(this.object.matrixWorld).applyMatrix4(tmInvParent);
      tv4.copy(shift).applyMatrix4(this.object.matrixWorld).applyMatrix4(tmInvParent);
      this._pelvis.position.add(tv4.sub(tv3));
      this._pelvis.updateMatrix();
      this._pelvis.matrixWorld.multiplyMatrices(parent.matrixWorld, this._pelvis.matrix);

      // Strict foot-on-ground contact locking & anti-penetration clamp:
      // - Never allows feet/toes to clip below y=0.
      // - When grounded (not jumping or mid-dive), pins lowest stance foot/toe flush to y=0.00!
      let minClearance = Infinity;
      if (this._leftFoot) {
        syncChainFrom(this._leftFoot, this._pelvis);
        minClearance = Math.min(minClearance, tv.setFromMatrixPosition(this._leftFoot.matrixWorld).applyMatrix4(tmInvObj).y - this._ankleSoleClearance);
      }
      if (this._rightFoot) {
        syncChainFrom(this._rightFoot, this._pelvis);
        minClearance = Math.min(minClearance, tv.setFromMatrixPosition(this._rightFoot.matrixWorld).applyMatrix4(tmInvObj).y - this._ankleSoleClearance);
      }
      if (this._leftToe) {
        syncChainFrom(this._leftToe, this._pelvis);
        minClearance = Math.min(minClearance, tv.setFromMatrixPosition(this._leftToe.matrixWorld).applyMatrix4(tmInvObj).y - this._toeSoleClearance);
      }
      if (this._rightToe) {
        syncChainFrom(this._rightToe, this._pelvis);
        minClearance = Math.min(minClearance, tv.setFromMatrixPosition(this._rightToe.matrixWorld).applyMatrix4(tmInvObj).y - this._toeSoleClearance);
      }

      const isGrounded = ov.grounded !== false && !(ov.gkActive && (ov.gkDiveBlend || 0) > 0.25) && inj < 0.05;
      let vertAdjust = 0;
      if (Number.isFinite(minClearance)) {
        if (minClearance < 0) {
          vertAdjust = -minClearance;
        } else if (isGrounded && minClearance > 0.002 && minClearance < 0.24) {
          vertAdjust = -minClearance;
        }
      }
      if (Math.abs(vertAdjust) > 1e-4) {
        tv3.set(0, 0, 0).applyMatrix4(this.object.matrixWorld).applyMatrix4(tmInvParent);
        tv4.set(0, vertAdjust, 0).applyMatrix4(this.object.matrixWorld).applyMatrix4(tmInvParent);
        this._pelvis.position.add(tv4.sub(tv3));
      }
      // Single final O(N) subtree update for skinning & leaf bones.
      this._pelvis.updateMatrixWorld(true);

      const pLocal = tv.setFromMatrixPosition(this._pelvis.matrixWorld).applyMatrix4(tmInvObj);
      const liftY = ov.jumpLiftY || 0;
      if (this.contactShadow) {
        this.contactShadow.position.set(pLocal.x, 0.014 - liftY, pLocal.z);
        const sScale = Math.max(0.52, 1.0 - liftY * 0.16);
        this.contactShadow.scale.setScalar(sScale);
        this._contactShadowMat.opacity = Math.max(0.18, 0.78 - liftY * 0.18);
      }
      this.groundRing.position.set(pLocal.x, 0.026 - liftY, pLocal.z);
      if (this.groundGlowRing) this.groundGlowRing.position.set(pLocal.x, 0.022 - liftY, pLocal.z);
      this.activeRing.position.set(pLocal.x, 0.03 - liftY, pLocal.z);
      this.overheadGroup.position.set(pLocal.x, Math.max(0, pLocal.y - 0.98), pLocal.z);
      if (this.teamDiamond) this.teamDiamond.rotation.y += 0.04;
      if (this._shadowProxy) {
        // Anchor feet-to-head shadow proxy cleanly at pelvis XZ + hip lift (always visible in POV!)
        this._shadowProxy.position.set(pLocal.x, Math.max(0, pLocal.y - 0.94), pLocal.z);
        this._shadowProxy.visible = true;
      }
    } else {
      this._holder.updateMatrixWorld(true);
    }

    if (this.firstPersonHideHead) {
      for (const b of this._fpHiddenBones) {
        b.scale.set(0.0001, 0.0001, 0.0001);
      }
    }
  }

  setSelectionVisual({ active = false, passTarget = false, hasBall = false, timeSec = 0 }) {
    this.activeChevron.visible = active;
    if (active) {
      this.activeChevron.position.y = 2.45 + Math.sin(timeSec * 6.0) * 0.06;
      this.activeChevron.rotation.y = timeSec * 2.2;
    }
    this.activeRing.visible = active || passTarget || hasBall;
    if (this.activeRing.visible) {
      if (hasBall) {
        this._activeRingMat.color.set('#ffd24c');
        this._activeRingMat.opacity = 0.78;
      } else if (active) {
        this._activeRingMat.color.set('#2de6ff');
        this._activeRingMat.opacity = 0.68;
      } else if (passTarget) {
        this._activeRingMat.color.set('#5effb4');
        this._activeRingMat.opacity = 0.6;
      }
      const sc = 1.0 + Math.sin(timeSec * 5.5) * 0.04;
      this.activeRing.scale.setScalar(sc);
    }
  }

  setFluxVisual(active, intensity, timeSec) {
    const show = active && intensity > 0.05;
    this.fluxGroup.visible = show;
    const emissiveAmt = show ? 0.02 * Math.min(1, intensity) : 0.0;
    for (const m of this._toonMats) {
      m.emissiveIntensity = emissiveAmt;
    }
    if (show) {
      this._fluxArcMat.opacity = 0.35 + 0.25 * Math.min(1, intensity);
      this.fluxArcs.forEach((arc, i) => {
        arc.rotation.z = timeSec * (3.6 + i * 1.4) * (i === 0 ? 1 : -1);
        arc.rotation.y = timeSec * (1.2 - i * 0.6);
      });
    }
  }
}
