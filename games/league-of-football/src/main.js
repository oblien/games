import * as THREE from 'three';
import { OwnPredictor, predictedSpeed } from './ownPrediction.js';
import { createKeybinds, ACTION_DEFS, formatKeyCode } from './keybinds.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { SOMA_BRICKS, SOMA_RIG, isLowMemoryDevice } from 'three-motionbricks';
import {
  HumanoidMotionCharacter,
  createStartupLocomotionState,
  blendStartupLocomotionPose,
} from './humanoidMotionBlender.js';
import {
  ULT_CONFIG,
  CLASH_CONFIG,
  getHeroUltMeta,
  addUltCharge,
  computeHeroUltimatePlan,
  computeHeroSkillPlan,
  evaluateContestedClash,
} from './ultAndClash.js';
import { MultiplayerClient } from './multiplayerClient.js';
import { AetherStrikerRig } from './strikerRig.js';
import { SkinnedSomaCharacter } from './skinnedSomaRig.js';
import { buildHyperJumpSteps, buildTackleSteps, buildKnockdownSteps } from './somaActions.js';
import { buildStadium, PITCH_CONFIG } from './stadium.js';
import { AtlasSplatBackdrop, shouldSkipAtlasSplat } from './atlasSplatBackdrop.js';
import { getToonGradientMap, attachToonOutline, makeArcaneBallMaterial } from './toonShader.js';
import { getPainterlyBrushTexture } from './painterlyTextures.js';
import { StadiumAudio } from './audio.js';
import { FluxVfxManager, RibbonMode } from './fluxVfx.js';
import {
  BALL_GRAVITY,
  stepSweptPlayerDash,
  enforceSolidPlayerBounds,
  resolvePlayerToPlayerCollisions,
  clampBallToPlayablePitch,
  stepBallSpinAndMagnus,
  stepBallBounceSpin,
  computeKickSpinAndPopup,
  computeJumpLift,
  getJumpDuration,
  computeKnockbackImpulse,
  stepKnockbackSlide,
  computeSmoothInjuryBlend,
  stepPhysicalBallCarry,
} from './physicsControls.js';
import { createGoalkeeperState, stepGoalkeeperIntent, resolveGoalkeeperContact } from './goalkeeperAI.js';
import { computeOutfieldDecisions } from './teamAI.js';
import {
  PLAYABLE_CHARACTERS,
  TUTORIAL_STEPS,
  XP_REWARDS,
  getCharacterById,
  getLevelFromXp,
  getXpProgress,
  readPlayerXp,
  writePlayerXp,
  readTutorialCompleted,
  writeTutorialCompleted,
  createTutorialState,
  advanceTutorialState,
} from './characters.js';
import {
  FIFA_CONTROL_CONFIG,
  computeLocomotionGaitAndScale,
  stepCameraRelativeMovement,
  stepRobloxFirstPersonMovement,
  stepFirstPersonSteering,
  canAcquireBallByTouch,
  stepGravitationalOwnedBall,
  selectDeterministicPassTarget,
  computeDeterministicShotPlan,
  computeLoftedShotPlan,
  evaluateAttackInjury,
  computeChaseSteerTarget,
  computeHeaderStrike,
  ActionInputBuffer,
} from './fifaControls.js';

const params = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const inviteRoomParam = params.get('room') || null;
const LIVE_ROOM_SEATS = 6;
// The rules choose which player a seat plays; the view names it (`s` on that player).
const avatarIdOfSeat = (view, seat) => (seat > 0 && Array.isArray(view?.p) ? view.p.find((sp) => sp && sp.s === seat)?.id || null : null);
const mpClient = new MultiplayerClient();
let mpTeamCameraAligned = false;
let mpFirstSyncDone = false;
let mpConnectGateTimer = null;
let mpConnectGateSeq = 0;
const mpLastActionById = new Map();
const mpHeroSwapPending = new Set();

const forceMobile = params.get('mobile') === '1';
const lowMem = isLowMemoryDevice() || forceMobile;
// V22 Unified Cross-Platform Baked Humanoid Motion Blender (ZERO runtime ONNX on both desktop & mobile!)
const motionMode = 'humanoid_baked_v22';
if (forceMobile && typeof document !== 'undefined' && document.body) {
  document.body.classList.add('mobile-mode');
}

window.mindblown = window.mindblown || {};
if (typeof window.mindblown.event === 'function') {
  window.mindblown.event('game_start');
} else {
  window.mindblown.events = window.mindblown.events || [];
  window.mindblown.events.push(['game_start']);
}

const audio = new StadiumAudio();
const unlockAudio = () => audio.unlock();
addEventListener('touchstart', unlockAudio, { once: true, passive: true });
addEventListener('pointerdown', unlockAudio, { once: true });
addEventListener('keydown', unlockAudio, { once: true });
audio.music.follow(() => ({
  scene: state.mode === 'match' && !state.fullTimeActive && !state.pickerOpen ? 'match' : 'menu',
  paused: !!state.pauseMenuOpen,
}));

// ---- 1. V27 Alpha-Capable Low-Energy Renderer (Supports Desktop Atlas Gaussian Splat Backdrop!), Lighting & Camera ----
// Cap DPR at 1.5x (cuts Retina 2x fillrate by 44% and mobile 1.75x by 27% while staying crisp).
const targetPixelRatio = () => Math.min(devicePixelRatio || 1, 1.5);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' });
renderer.setPixelRatio(targetPixelRatio());
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.domElement.style.position = 'fixed';
renderer.domElement.style.inset = '0';
renderer.domElement.style.zIndex = '1';
document.body.prepend(renderer.domElement);
const _origSetPC = renderer.domElement.setPointerCapture?.bind(renderer.domElement);
if (_origSetPC) renderer.domElement.setPointerCapture = (id) => { try { _origSetPC(id); } catch {} };
const _origRelPC = renderer.domElement.releasePointerCapture?.bind(renderer.domElement);
if (_origRelPC) renderer.domElement.releasePointerCapture = (id) => { try { _origRelPC(id); } catch {} };

const scene = new THREE.Scene();
const skyBg = new THREE.Color('#080e1d');
scene.background = skyBg;
scene.fog = new THREE.FogExp2('#0c1529', 0.0056);

const THIRD_PERSON_FOV = 54;
const THIRD_PERSON_SPRINT_FOV = 54;
const THIRD_PERSON_NEAR = 0.1;
const FIRST_PERSON_FOV = 90;
const FIRST_PERSON_SPRINT_FOV = 95;
const FIRST_PERSON_NEAR = 0.05;
const FIRST_PERSON_EYE_FWD_OFFSET = 0.13;
const FIRST_PERSON_EYE_HEIGHT_OFFSET = 0.48;
const FIRST_PERSON_PITCH_DEFAULT_RAD = (-24 * Math.PI) / 180;
const FIRST_PERSON_PITCH_MIN_RAD = (-64 * Math.PI) / 180;
const FIRST_PERSON_PITCH_MAX_RAD = (26 * Math.PI) / 180;

let fpPitchRad = FIRST_PERSON_PITCH_DEFAULT_RAD;
let fpTargetPitchRad = FIRST_PERSON_PITCH_DEFAULT_RAD;
let fpLookYaw = Math.PI; // V26 dedicated client-owned POV look yaw (NEVER overwritten by server sp.fx/sp.fz!)
let fpCursorNormX = 0;
let fpCursorLastMoveAt = -10;
let fpLastClientX = null;
let fpLastClientY = null;
let fpRunBlend = 0;
let fpTurnBankDeg = 0;
let fpPrevYaw = null;

// Playable first person: stick/arrow x turns smoothly (yaw spring), A/D strafe, mouse or swipe looks;
// a soft assist eases the view toward a nearby ball when the player is not looking around.
const POV = {
  eyeHeight: 1.6,
  eyeForward: 0.0,
  viewYawRate: 14,
  turnSpeed: 2.6,
  turnAccel: 9,
  assistRange: 7,
  assistMaxAngle: 1.22,
  assistRate: 1.8,
  assistIdleSec: 0.6,
  assistPitchNear: (-34 * Math.PI) / 180,
  swipeYaw: 0.0062,
  swipePitch: 0.005,
};
const pov = { eye: null, viewYaw: Math.PI, yawVel: 0, lift: 0, lastLookAt: -10, swipeId: null, swipeX: 0, swipeY: 0 };
const markPovLook = () => { pov.lastLookAt = performance.now() / 1000; };

// First person: an arrow at the screen edge points to the ball when it is out of view.
const povBallArrowEl = typeof document !== 'undefined' ? document.getElementById('pov-ball-arrow') : null;
const povArrowVec = new THREE.Vector3();
let _povArrowVisible = false;
let _povArrowTf = '';
const syncPovBallArrow = () => {
  if (!povBallArrowEl) return;
  if (!state.firstPersonView || state.pickerOpen) {
    if (_povArrowVisible) {
      _povArrowVisible = false;
      povBallArrowEl.classList.remove('visible');
    }
    return;
  }
  povArrowVec.copy(ball.position).project(camera);
  let { x, y } = povArrowVec;
  const behind = povArrowVec.z > 1;
  if (behind) { x = -x; y = -y; }
  const onScreen = !behind && Math.abs(x) < 0.92 && Math.abs(y) < 0.88;
  const wantVis = !onScreen;
  if (_povArrowVisible !== wantVis) {
    _povArrowVisible = wantVis;
    povBallArrowEl.classList.toggle('visible', wantVis);
  }
  if (onScreen) return;
  const len = Math.hypot(x, y) || 1;
  const k = Math.min(0.86 / Math.abs(x / len || 1e-6), 0.8 / Math.abs(y / len || 1e-6));
  const ex = (x / len) * Math.min(k, 1.2);
  const ey = (y / len) * Math.min(k, 1.2);
  const px = Math.round((ex * 0.5 + 0.5) * innerWidth);
  const py = Math.round((-ey * 0.5 + 0.5) * innerHeight);
  const ang = Math.round(Math.atan2(-y, x) * 100) / 100;
  const tf = `translate(${px}px, ${py}px) translate(-50%, -50%) rotate(${ang}rad)`;
  if (_povArrowTf !== tf) {
    _povArrowTf = tf;
    povBallArrowEl.style.transform = tf;
  }
};

const camera = new THREE.PerspectiveCamera(THIRD_PERSON_FOV, innerWidth / innerHeight, THIRD_PERSON_NEAR, 260);
camera.position.set(0, 2.35, 9.9);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.25, 1.2);
controls.enableDamping = true;
controls.dampingFactor = 0.085;
controls.maxPolarAngle = Math.PI * 0.47;
controls.minDistance = 2.8;
controls.maxDistance = 48;
// V27: Never let OrbitControls swallow Left-Click (Shoot) or Right-Click (Pass/Auto-Chase)!
controls.mouseButtons = { LEFT: null, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: null };

const hemiLight = new THREE.HemisphereLight('#78a4d6', '#1c2a3a', 0.68);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#ffdfb0', 2.95);
sunLight.position.set(18, 22, 16);
sunLight.castShadow = true;
const shadowMapSize = 1024;
sunLight.shadow.mapSize.set(shadowMapSize, shadowMapSize);
Object.assign(sunLight.shadow.camera, { left: -28, right: 28, top: 32, bottom: -32, near: 2, far: 86 });
sunLight.shadow.bias = -0.0004;
scene.add(sunLight, sunLight.target);

const skyRim = new THREE.DirectionalLight('#6eb8ff', 0.62);
skyRim.position.set(-18, 14, -20);
scene.add(skyRim);

// ---- 2. Concept C Neo-Hextech Colosseum (Instant 0ms Boot) + Desktop World Labs Atlas 3D Gaussian Splat Backdrop ----
const stadium = buildStadium(scene);
const fluxVfx = new FluxVfxManager(scene, { lowMem });
const atlasSplatBackdrop = new AtlasSplatBackdrop({
  enabled: !shouldSkipAtlasSplat({ lowMem, forceMobile }),
  lowMem,
  forceMobile,
  mainCanvas: renderer.domElement,
  url: './assets/atlas_stadium_v30_hq.spz',
  onReady: () => {
    scene.background = null;
    renderer.setClearAlpha(0);
    stadium.setSplatBackdropActive?.(true);
    state.atlasSplatActive = true;
    state.pickerRenderedOnce = false;
  },
});
atlasSplatBackdrop.start();

// ---- 3. Cel-Shaded Aether Ball & Restrained Purposeful VFX ----
const createBallTexture = (charged = false) => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = charged ? '#ffd452' : '#f7fbff';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = charged ? '#ff6a2b' : '#122645';
  g.lineWidth = 6;
  for (let i = 0; i < 8; i++) {
    const cx = i * 64 + 32;
    for (let row = 0; row < 2; row++) {
      const cy = row === 0 ? 68 : 188;
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = cx + Math.cos(a) * 23;
        const py = cy + Math.sin(a) * 23;
        if (k === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fillStyle = charged ? '#ff9b26' : '#2498ff';
      g.fill();
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const ballBaseTex = createBallTexture(false);
const ballChargedTex = createBallTexture(true);

const BALL_RADIUS = 0.165;
const ballMat = makeArcaneBallMaterial({
  map: ballBaseTex,
  emissive: '#2de6ff',
});
const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(BALL_RADIUS, 28, 18), ballMat);
ballMesh.castShadow = true;
ballMesh.receiveShadow = true;
ballMesh.name = 'AetherCoreBall';
attachToonOutline(ballMesh, { color: '#0f1d33', thickness: 0.015, fadeStart: 22, fadeEnd: 75 });
scene.add(ballMesh);

// Ground contact shadow + crisp high-ball ground drop-ring at (x, z) that tightens/shrinks with height
const ballGroundDisc = new THREE.Mesh(
  new THREE.CircleGeometry(0.24, 24).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: '#081812', transparent: true, opacity: 0.38, depthWrite: false }),
);
ballGroundDisc.position.y = 0.018;
scene.add(ballGroundDisc);

const ballDropRingMat = new THREE.ShaderMaterial({
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    uniform float uHeightNorm;
    uniform float uOpacity;
    uniform vec3 uRingColor;
    varying vec2 vUv;
    void main() {
      vec2 p = vUv * 2.0 - 1.0;
      float r = length(p);
      if (r > 1.0) discard;
      // Outer drop-ring shrinks/tightens monotonically as ball rises higher (0.90 -> 0.34)
      float outerR = mix(0.90, 0.34, clamp(uHeightNorm, 0.0, 1.0));
      float ringDist = abs(r - outerR);
      float outerRing = 1.0 - smoothstep(0.032, 0.072, ringDist);
      float outerDark = (1.0 - smoothstep(0.055, 0.135, ringDist)) * (1.0 - outerRing * 0.65);

      // Fixed landing-point center bullseye + subtle 4-way cardinal crosshair ticks
      float centerDot = 1.0 - smoothstep(0.095, 0.145, r);
      float centerDark = (1.0 - smoothstep(0.135, 0.215, r)) * (1.0 - centerDot * 0.7);
      float tickAxis = min(abs(p.x), abs(p.y));
      float tickMask = (1.0 - smoothstep(0.018, 0.042, tickAxis))
                     * smoothstep(0.16, 0.22, r)
                     * (1.0 - smoothstep(outerR - 0.05, outerR, r));
      // Subtle translucent landing fill inside outerR so spot reads instantly on sunlit or shaded grass
      float innerFill = (1.0 - smoothstep(outerR - 0.04, outerR + 0.02, r)) * 0.14;

      float darkA = max(outerDark * 0.68, centerDark * 0.72);
      float brightA = clamp(outerRing * 0.96 + centerDot * 0.92 + tickMask * 0.58 + innerFill, 0.0, 1.0);
      float a = clamp(max(darkA, brightA), 0.0, 1.0) * uOpacity;
      if (a < 0.01) discard;
      vec3 brightCol = mix(uRingColor, vec3(1.0, 1.0, 1.0), clamp(centerDot * 0.75 + outerRing * 0.35, 0.0, 1.0));
      vec3 col = mix(vec3(0.02, 0.07, 0.12), brightCol, clamp(brightA / max(0.01, a / max(0.01, uOpacity)), 0.0, 1.0));
      gl_FragColor = vec4(col, a);
    }
  `,
  uniforms: {
    uHeightNorm: { value: 0 },
    uOpacity: { value: 0 },
    uRingColor: { value: new THREE.Color('#3ef2ff') },
  },
  transparent: true,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -2,
  polygonOffsetUnits: -2,
});
const ballDropRing = new THREE.Mesh(
  new THREE.PlaneGeometry(2.8, 2.8).rotateX(-Math.PI / 2),
  ballDropRingMat,
);
ballDropRing.name = 'BallHighDropRing';
ballDropRing.position.y = 0.034;
ballDropRing.renderOrder = 5;
ballDropRing.visible = false;
scene.add(ballDropRing);

// Restrained Artificial Gravity Field VFX: 1 crisp meridian ring around lifted ball + 1 thin tether line
const gravityRing = new THREE.Mesh(
  new THREE.TorusGeometry(BALL_RADIUS * 1.65, 0.014, 8, 32),
  new THREE.MeshBasicMaterial({ color: '#2de6ff', transparent: true, opacity: 0.0, depthWrite: false }),
);
gravityRing.visible = false;
ballMesh.add(gravityRing);

const tetherGeom = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const gravityTether = new THREE.Line(
  tetherGeom,
  new THREE.LineBasicMaterial({ color: '#54f0ff', transparent: true, opacity: 0.55, depthWrite: false }),
);
gravityTether.visible = false;
gravityTether.frustumCulled = false;
scene.add(gravityTether);

const ball = {
  r: BALL_RADIUS,
  mesh: ballMesh,
  position: new THREE.Vector3(0, BALL_RADIUS, 3.0),
  velocity: new THREE.Vector3(),
  angularVel: new THREE.Vector3(),
  cornerBounces: 0,
  home: new THREE.Vector3(0, BALL_RADIUS, 3.0),
  fluxTimer: 0,
  possessionLockTimer: 0,
  gravityLockTimer: 0,
  gravityFieldStrength: 0,
  lastTouchTeam: null,
  lastTouchId: null,
  pendingReceiverId: null,
  pendingSwitchTimer: 0,
};
ballMesh.position.copy(ball.position);

const clickMarker = new THREE.Mesh(
  new THREE.RingGeometry(0.26, 0.38, 32).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: '#2de6ff', transparent: true, opacity: 0.0, depthWrite: false }),
);
clickMarker.position.y = 0.025;
scene.add(clickMarker);
let clickMarkerAlpha = 0;

// Continuous tapered aerodynamic ribbon trail for high-speed passes/shots (zero dots!)
const RIBBON_SEGS = 18;
const ribbonPoints = Array.from({ length: RIBBON_SEGS }, () => new THREE.Vector3());
let ribbonActive = 0;
let ribbonSampleAcc = 0;
const ribbonPositions = new Float32Array(RIBBON_SEGS * 2 * 3);
const ribbonIndices = [];
for (let i = 0; i < RIBBON_SEGS - 1; i++) {
  const a = i * 2;
  const b = a + 1;
  const c = a + 2;
  const d = a + 3;
  ribbonIndices.push(a, b, c, b, d, c);
}
const ribbonGeom = new THREE.BufferGeometry();
ribbonGeom.setAttribute('position', new THREE.BufferAttribute(ribbonPositions, 3));
ribbonGeom.setIndex(ribbonIndices);
const ribbonMat = new THREE.MeshBasicMaterial({
  color: '#d8f6ff',
  transparent: true,
  opacity: 0.56,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const ballRibbonMesh = new THREE.Mesh(ribbonGeom, ribbonMat);
ballRibbonMesh.visible = false;
ballRibbonMesh.frustumCulled = false;
scene.add(ballRibbonMesh);

const spawnJumpLaunchVfx = (pos, powered) => {
  const col = powered ? '#38ebff' : '#d6f4ff';
  fluxVfx.spawnGroundDecal(pos, {
    kind: 'dustring',
    colorA: '#e4f6ff',
    colorB: '#5c8470',
    startScale: 0.7,
    endScale: powered ? 3.1 : 1.9,
    life: 0.44,
  });
  if (powered) {
    fluxVfx.spawnBurstSphere(pos, {
      innerColor: '#ffffff',
      midColor: '#38ebff',
      outerColor: '#1b64ff',
      startScale: 0.35,
      endScale: 2.45,
      life: 0.40,
      toon: true,
    });
    fluxVfx.spawnGroundDecal(pos, {
      kind: 'arc',
      colorA: '#48f2ff',
      colorB: '#2668ff',
      startScale: 0.85,
      endScale: 3.4,
      life: 0.48,
    });
    fluxVfx.spawnImpactLight(pos, { color: '#38ebff', intensity: 8.5, life: 0.30 });
  } else {
    fluxVfx.spawnGroundDecal(pos, {
      kind: 'shockwave',
      colorA: col,
      colorB: '#48b8ff',
      startScale: 0.6,
      endScale: 2.0,
      life: 0.36,
    });
  }
};

const spawnLandingImpactVfx = (pos, powered) => {
  fluxVfx.spawnGroundDecal(pos, {
    kind: 'dustring',
    colorA: powered ? '#a6f4ff' : '#d8e8dc',
    colorB: '#5a7f6c',
    startScale: 0.75,
    endScale: powered ? 3.2 : 2.1,
    life: 0.46,
  });
  if (powered) {
    fluxVfx.spawnGroundDecal(pos, {
      kind: 'shockwave',
      colorA: '#48ecff',
      colorB: '#1b64ff',
      startScale: 0.7,
      endScale: 2.9,
      life: 0.38,
    });
  }
};

let prevPowerSprinting = false;
let wasActiveAirborne = false;
let activeMaxAirY = 0;
let sprintWakeAcc = 0;
let flightWakeAcc = 0;
let crowdExcitement = 0;
let camBankRad = 0;
let prevLeftFootY = 0.2;
let prevRightFootY = 0.2;
let lastLeftStepAt = -10;
let lastRightStepAt = -10;

// ---- 3B. V17 Zero-Alloc Anatomical Flux Flow Reset & Ground Glow ----
let cleatSplashAcc = 0;

const resetFluxRibbons = () => {
  cleatSplashAcc = 0;
  fluxVfx.resetPlayerRibbons();
};

// Cool cyan ground bounce glow directly beneath powered player (matches F0CPR2SN9B5!)
const fluxGroundGlowTex = (() => {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0.0, 'rgba(130, 246, 255, 0.72)');
  grad.addColorStop(0.42, 'rgba(34, 198, 255, 0.36)');
  grad.addColorStop(1.0, 'rgba(16, 108, 240, 0.0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
})();
const fluxGroundGlowMat = new THREE.MeshBasicMaterial({
  map: fluxGroundGlowTex,
  transparent: true,
  opacity: 0.0,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const fluxGroundGlow = new THREE.Mesh(
  new THREE.CircleGeometry(1.65, 32).rotateX(-Math.PI / 2),
  fluxGroundGlowMat,
);
fluxGroundGlow.name = 'FluxGroundBounceGlow';
fluxGroundGlow.position.y = 0.022;
fluxGroundGlow.visible = false;
scene.add(fluxGroundGlow);

const spawnCleatSplashBurst = (pos, facing) => {
  const hero = getSelectedCharacter();
  const offsetX = pos.x - (facing?.x || 0) * 0.16;
  const offsetZ = pos.z - (facing?.z || 0) * 0.16;
  fluxVfx.spawnGroundDecal(
    { x: offsetX, y: 0.03, z: offsetZ },
    {
      kind: 'dustring',
      colorA: hero?.ribbonCore || '#ccf6ff',
      colorB: '#547c6a',
      startScale: 0.28,
      endScale: 1.12,
      life: 0.28,
    },
  );
  fluxVfx.spawnGroundDecal(
    { x: offsetX, y: 0.03, z: offsetZ },
    {
      kind: 'arc',
      colorA: hero?.accentColor || '#48ebff',
      colorB: hero?.ribbonEdge || '#1b64ff',
      startScale: 0.26,
      endScale: 0.96,
      life: 0.22,
    },
  );
};

// Zero-allocation shader-driven GroundDecal & BurstSphere shockwaves (replaces old chunky rings/bars!)
const shockwaves = [];
const spawnShockwave = (pos, color = '#2de6ff', maxRadius = 2.6, duration = 0.42) => {
  fluxVfx.spawnGroundDecal(pos, {
    kind: 'shockwave',
    colorA: color,
    colorB: color === '#ff3b5c' || color === '#ff4d6d' || color === '#ff5a36' ? '#9e1036' : '#1864ff',
    startScale: Math.max(0.55, maxRadius * 0.26),
    endScale: Math.max(1.4, maxRadius * 1.18),
    life: duration,
  });
};

// V17 Organic Directional Boot-Contact Kick Discharge (ZERO giant full-body bubble on shots!)
const kickArcs = [];
const spawnKickArcVfx = (pos, dir, { powered = false, color = '#46eeff', explosionColors = null, scale = 0.68 } = {}) => {
  if (powered) {
    fluxVfx.spawnDirectionalKickBlast(pos, dir, {
      colors: explosionColors,
      color,
      scale: Math.min(0.78, Math.max(0.55, scale)),
      shake: 0.075,
    });
  } else {
    fluxVfx.spawnStarburst(pos, {
      coreColor: '#ffffff',
      rayColor: color,
      startScale: 0.18,
      endScale: 0.72,
      life: 0.18,
    });
    fluxVfx.spawnGroundDecal(pos, {
      kind: 'dustring',
      colorA: '#dcf2ff',
      colorB: '#5a7f6c',
      startScale: 0.38,
      endScale: 1.35,
      life: 0.28,
    });
  }
};

// Shader-driven Goal Celebration Explosion (zero-allocation BurstSphere + Lightning + Starburst + Decals + Shake!)
const goalBursts = [];
const spawnGoalBurstVfx = (pos, primaryColor = '#ffd24c', secondaryColor = '#3ceeff') => {
  fluxVfx.spawnToonElectricExplosion(pos, {
    team: primaryColor === '#ff4262' ? 'rival' : 'gold',
    scale: 1.45,
    shake: 0.24,
  });
  fluxVfx.spawnGroundDecal(pos, {
    kind: 'shockwave',
    colorA: secondaryColor,
    colorB: primaryColor,
    startScale: 1.2,
    endScale: 6.2,
    life: 0.65,
  });
};

// ---- 4. Stadium Colliders ----
const { halfW, halfL, goalHalfW, goalHeight, goalDepth } = PITCH_CONFIG;
const postCapsules = [];
const netBoxes = [];
for (const zSign of [-1, 1]) {
  const gz = zSign * halfL;
  const bz = gz + zSign * goalDepth;
  const zMin = Math.min(gz, bz);
  const zMax = Math.max(gz, bz);
  postCapsules.push(
    [new THREE.Vector3(-goalHalfW, 0, gz), new THREE.Vector3(-goalHalfW, goalHeight, gz), 0.088],
    [new THREE.Vector3(goalHalfW, 0, gz), new THREE.Vector3(goalHalfW, goalHeight, gz), 0.088],
    [new THREE.Vector3(-goalHalfW, goalHeight, gz), new THREE.Vector3(goalHalfW, goalHeight, gz), 0.088],
  );
  netBoxes.push(
    { min: new THREE.Vector3(-goalHalfW, 0, bz - 0.08), max: new THREE.Vector3(goalHalfW, goalHeight, bz + 0.08), soft: true },
    { min: new THREE.Vector3(-goalHalfW - 0.08, 0, zMin), max: new THREE.Vector3(-goalHalfW, goalHeight, zMax), soft: true },
    { min: new THREE.Vector3(goalHalfW, 0, zMin), max: new THREE.Vector3(goalHalfW + 0.08, goalHeight, zMax), soft: true },
    { min: new THREE.Vector3(-goalHalfW, goalHeight, zMin), max: new THREE.Vector3(goalHalfW, goalHeight + 0.08, zMax), soft: true },
  );
}

// ---- 5. 3v3 Roster: 6 Independent Toon-Shaded SOMA-77 Avatars + Shared MotionBricks Engine ----
const forceBackend = params.get('backend');
const hasWebGPU = typeof navigator !== 'undefined' && 'gpu' in navigator;
const useWebGpuBuild = forceBackend === 'webgpu' || (forceBackend !== 'wasm' && hasWebGPU);

const mbOptions = {
  rig: 'soma',
  model: './model-soma/',
  ort: useWebGpuBuild ? './vendor/ort/ort.webgpu.min.mjs' : './vendor/ort/ort.wasm.min.mjs',
  backend: forceBackend === 'wasm' ? 'wasm' : (useWebGpuBuild ? 'auto' : 'wasm'),
  worker: params.get('worker') !== '0',
  cache: params.get('cache') !== '0',
  shadows: true,
};

const enableTeam3v3 = params.get('team') !== '0';

const TEAM_COLOR_BLUE = '#2ee8ff';
const TEAM_COLOR_RIVAL = '#ff3b5c';
const getTeamColor = (team) => (team === 'rival' ? TEAM_COLOR_RIVAL : TEAM_COLOR_BLUE);
const formatTeamBadgeLabel = (team, name, isHuman = false, role = 'striker') => {
  const prefix = team === 'rival' ? 'RIVAL' : 'BLUE';
  if (role === 'keeper') return `${prefix} · GK`;
  if (isHuman && name) return `${prefix} · ${String(name).trim().slice(0, 16)}`;
  return `${prefix} · BOT`;
};

const ROSTER_DEFS = [
  {
    id: 'blue_9',
    name: 'BLUE #9',
    badge: '#9',
    team: 'blue',
    role: 'striker',
    kitVariant: 'blue_outfield',
    ringColor: TEAM_COLOR_BLUE,
    accentColor: TEAM_COLOR_BLUE,
    start: [0.0, 0, 4.4],
    yaw: Math.PI / 2,
    fallbackColors: { primaryColor: '#eef5ff', secondaryColor: '#154296', accentColor: TEAM_COLOR_BLUE, isKeeper: false },
  },
  {
    id: 'blue_10',
    name: 'BLUE #10',
    badge: '#10',
    team: 'blue',
    role: 'wing',
    kitVariant: 'blue_wing',
    ringColor: TEAM_COLOR_BLUE,
    accentColor: TEAM_COLOR_BLUE,
    start: [6.4, 0, -1.6],
    yaw: Math.PI / 2,
    fallbackColors: { primaryColor: '#e5f6ff', secondaryColor: '#1a68b8', accentColor: TEAM_COLOR_BLUE, isKeeper: false },
  },
  {
    id: 'blue_1',
    name: 'BLUE GK',
    badge: 'GK',
    team: 'blue',
    role: 'keeper',
    kitVariant: 'blue_keeper',
    ringColor: TEAM_COLOR_BLUE,
    accentColor: TEAM_COLOR_BLUE,
    start: [0.0, 0, PITCH_CONFIG.southGoalZ - 1.6],
    yaw: Math.PI / 2,
    fallbackColors: { primaryColor: '#183a48', secondaryColor: '#0e6d73', accentColor: TEAM_COLOR_BLUE, isKeeper: true },
  },
  {
    id: 'rival_7',
    name: 'RIVAL #7',
    badge: '#7',
    team: 'rival',
    role: 'striker',
    kitVariant: 'hero_native',
    ringColor: TEAM_COLOR_RIVAL,
    accentColor: TEAM_COLOR_RIVAL,
    start: [-6.8, 0, -4.8],
    yaw: -Math.PI / 2,
    fallbackColors: { primaryColor: '#2a1a22', secondaryColor: '#b3203b', accentColor: TEAM_COLOR_RIVAL, isKeeper: false },
  },
  {
    id: 'rival_4',
    name: 'RIVAL #4',
    badge: '#4',
    team: 'rival',
    role: 'defender',
    kitVariant: 'hero_native',
    ringColor: TEAM_COLOR_RIVAL,
    accentColor: TEAM_COLOR_RIVAL,
    start: [3.2, 0, -12.0],
    yaw: -Math.PI / 2,
    fallbackColors: { primaryColor: '#251a20', secondaryColor: '#992233', accentColor: TEAM_COLOR_RIVAL, isKeeper: false },
  },
  {
    id: 'rival_1',
    name: 'RIVAL GK',
    badge: 'GK',
    team: 'rival',
    role: 'keeper',
    kitVariant: 'rival_keeper',
    ringColor: TEAM_COLOR_RIVAL,
    accentColor: TEAM_COLOR_RIVAL,
    start: [0.0, 0, PITCH_CONFIG.northGoalZ + 1.5],
    yaw: -Math.PI / 2,
    fallbackColors: { primaryColor: '#1c2620', secondaryColor: '#8f5a12', accentColor: TEAM_COLOR_RIVAL, isKeeper: true },
  },
];

const activeDefs = enableTeam3v3 ? ROSTER_DEFS : [ROSTER_DEFS[0], ROSTER_DEFS[5]];
const roster = [];
const rosterById = new Map();

for (let idx = 0; idx < activeDefs.length; idx++) {
  const def = activeDefs[idx];
  // V22 Unified Baked Humanoid Motion Blender on BOTH Desktop & Mobile (ZERO runtime ONNX!)
  const char = new HumanoidMotionCharacter({ rig: 'soma', shadows: true });
  const rig = new AetherStrikerRig({
    shadows: true,
    undersuitColor: '#121a28',
    skinColor: '#d9a482',
    hairColor: def.team === 'blue' ? '#e8eff7' : '#18141c',
    ...def.fallbackColors,
  });
  char.robot = rig;
  rig.setPose(SOMA_BRICKS.rest[0]);
  char.object.add(rig.object);
  char.object.position.set(def.start[0], def.start[1], def.start[2]);
  char.object.rotation.y = def.yaw;
  scene.add(char.object);

  const entry = {
    ...def,
    char,
    rig,
    skinned: false,
    skeletonUuid: null,
    matchedSomaBones: 0,
    aiTimer: 0.25 + idx * 0.12,
    tackleCooldown: 0,
    stunCooldown: 0,
    injuredTimer: 0,
    injuredElapsed: 0,
    injuredDuration: 3.2,
    knockbackSlideTimer: 0,
    knockbackLandingDustDone: false,
    headerNodTimer: 0,
    attackLungeTimer: 0,
    attackSpeed: 0,
    attackIsSlide: false,
    cryoSlowTimer: 0,
    cryoSlowMul: 1.0,
    npcEnergy: 100,
    npcBoostTimer: 0,
    npcBoostCooldown: 1.4 + idx * 0.85,
    npcBoostActive: false,
    npcStreakAcc: 0,
    npcPassCount: 0,
    homePos: new THREE.Vector3(def.start[0], 0, def.start[2]),
    kinVel: new THREE.Vector3(),
    kinFacing: new THREE.Vector3(Math.cos(def.yaw), 0, -Math.sin(def.yaw)).normalize(),
    stridePhase: 0,
    strideAmp: 0,
    startupLoco: createStartupLocomotionState(),
    kickSwingTimer: 0,
    dashAfterimageAcc: 0,
    gkState:
      def.role === 'keeper'
        ? createGoalkeeperState({
            team: def.team,
            goalZ: def.team === 'rival' ? PITCH_CONFIG.northGoalZ : PITCH_CONFIG.southGoalZ,
            homeX: def.start[0],
          })
        : null,
  };
  roster.push(entry);
  rosterById.set(entry.id, entry);
}

const primaryAvatar = rosterById.get('blue_9');
const rivalKeeper = rosterById.get('rival_1') || null;

const state = {
  activeId: 'blue_9',
  carrierId: null,
  passTargetId: rosterById.has('blue_10') ? 'blue_10' : null,
  goals: 0,
  rivalGoals: 0,
  kicks: 0,
  jumps: 0,
  powerJumps: 0,
  passes: 0,
  throughPasses: 0,
  lobPasses: 0,
  chipShots: 0,
  aerialShots: 0,
  tackles: 0,
  blocks: 0,
  injuries: 0,
  headers: 0,
  npcBoostEvents: 0,
  gkSaves: 0,
  gkCatches: 0,
  gkParries: 0,
  gkContactTraces: [],
  switches: 0,
  dribbleSeconds: 0,
  gravityFieldSeconds: 0,
  maxAerialBallY: 0,
  energy: 100,             // Visible Shift Energy / Power gauge (0..100)
  energyExhausted: false,  // Hysteresis lock until energy recovers >= 12
  ultCharge: ULT_CONFIG.initialCharge, // V28 Hero Ultimate gauge (0..100, starts at 85% -> ready in ~2.5s!)
  ultsFired: 0,
  ultCastTimer: 0,
  ultCastHero: 'kira',
  lastUltHero: null,
  localSingularity: null,
  ultFlashTimer: 0,
  clashes: 0,
  clashCooldown: 0,
  hitstopTimer: 0,
  overdriveTimer: 0,
  overdriveOwnerId: null,
  thunderStrikeArmed: false,
  playerXp: readPlayerXp(),
  playerLevel: getLevelFromXp(readPlayerXp()),
  skill1Cd: 0,
  skill1MaxCd: 7.0,
  skill2Cd: 0,
  skill2MaxCd: 10.0,
  skillsFired: 0,
  skillBoostTimer: 0,
  skillShotArmed: null,
  skillShotPowerMul: 1.0,
  skillShotSpinY: 0,
  netImpacts: 0,
  bounceSpinEvents: 0,
  pickerRenderedOnce: false,
  powerHeld: false,        // True while Shift held, E Flux Surge toggled, or mobile Flux active
  powerActive: false,      // True while Flux active & energy > 0
  fluxToggleActive: false, // V27 Superpower 2 [E]: clean toggleable Flux Surge!
  autoChasing: false,      // V27 S / Right-Click self-driving AUTO-CHASE indicator
  atlasSplatActive: false, // V27 Desktop World Labs Atlas 3D Gaussian Splat backdrop status
  gravityFieldActive: false,
  chargingShot: false,
  chargingLob: false,
  shotCharge: 0,
  chasePressHeld: false,   // Classic FIFA 'S' held without ball -> chase opponent carrier!
  fpPitchDeg: -15,
  fpCursorLookActive: false,
  jumpPeakHipsY: 0,
  selectedCharacterId: 'kira',
  mode: 'picker', // 'picker' | 'tutorial' | 'match'
  pickerOpen: false,
  paused: false,
  pauseMenuOpen: false,
  mpConnectingGate: false,
  firstPersonView: false,  // Unified KeyC camera cycle (mode 1 = First-Person POV)
  cameraMode: 0,           // 0 = Behind-Back 3P, 1 = First-Person POV, 2 = Broadcast Wing, 3 = Orbital Sky
  goalCooldown: 0,
  jumpCooldown: 0,
  jumpArcActive: false,
  jumpArcPowered: false,
  jumpCarriedBall: false,
  jumpArcTime: 0,
  jumpArcOwnerId: null,
  jumpExtraY: 0,
  manualSwitchLock: 0,
  camSwitchBoost: 0,
  kickoffResetPending: false,
  resetEpoch: 0,
  controlEpoch: 0,
  tickSerial: 0,
  lastBallActionTick: -1,
  pointerGesture: null,
  thirdPersonFov: THIRD_PERSON_FOV,
  thirdPersonNear: THIRD_PERSON_NEAR,
  firstPersonFov: FIRST_PERSON_FOV,
  firstPersonNear: FIRST_PERSON_NEAR,
  fpArmPhase: 0,
  fpCamBobY: 0,
  fpCamSwayX: 0,
  fpCamRollDeg: 0,
  fpCamFov: FIRST_PERSON_FOV,
  elapsed: 0,
  matchElapsed: 0,
  fullTimeActive: false,
  fullTimeTimer: 0,
  fullTimeWinner: '',
  motionMode,
  lowMemoryMode: lowMem,
  webglContextLost: false,
  modelStage: 'init',
  modelError: null,
  playerMeshMode: 'procedural_fallback',
  activeHeroModelUrl: './assets/hero_kira.glb',
  playerMatchedSomaBones: 0,
  skinnedAvatarCount: 0,
  uniqueSkeletonCount: 0,
  lastStepAt: 0,
  measuredFps: 0,
};

const getActiveAvatar = () => rosterById.get(state.activeId) || primaryAvatar;
const getAvatarByChar = (ch) => roster.find((a) => a.char === ch) || null;
const blueTeam = () => roster.filter((a) => a.team === 'blue');
const rivalTeam = () => roster.filter((a) => a.team === 'rival');

// ---- V16 Playable Character Roster & Solo First-Time Tutorial Controller ----
let tutorial = createTutorialState();
let tutorialShotSignal = false;
let tutorialGoalSignal = false;
let tutorialCameraSignal = false;

const getSelectedCharacter = () => getCharacterById(state.selectedCharacterId);
const getVisiblePlayerCount = () => roster.filter((r) => r.char?.object?.visible !== false).length;

const applyModePlayerVisibility = () => {
  const soloOnly = state.pickerOpen || state.mode === 'tutorial';
  for (const entry of roster) {
    const show = !soloOnly || entry.id === primaryAvatar.id;
    entry.char.object.visible = show;
    if (!show) {
      entry.kinVel.set(0, 0, 0);
      entry.char.drive?.(null);
      if (state.carrierId === entry.id) state.carrierId = null;
    }
  }
  if (soloOnly && state.activeId !== primaryAvatar.id) {
    state.activeId = primaryAvatar.id;
  }
};

// ---- V20 Real 3D Rigged Hero GLB Cache & Lazy Live Swapper ----
const gltfLoader = new GLTFLoader();
const heroGltfCache = new Map();
let heroSwapSeq = 0;
let pendingHeroSwapPromise = Promise.resolve();

const loadHeroGltf = (modelUrl) => {
  if (!heroGltfCache.has(modelUrl)) {
    const p = gltfLoader.loadAsync(modelUrl).catch((err) => {
      heroGltfCache.delete(modelUrl);
      throw err;
    });
    heroGltfCache.set(modelUrl, p);
  }
  return heroGltfCache.get(modelUrl);
};

const teamKitFor = (entry) => (entry.role === 'keeper' ? 'team_keeper' : entry.team === 'rival' ? 'team_rival' : 'team_blue');

const mountSkinnedHeroOnAvatar = (
  entry,
  gltf,
  { accentColor, ringColor, badgeLabel, modelUrl },
) => {
  if (!entry || !gltf?.scene) return null;
  const kitVariant = teamKitFor(entry);
  const clonedScene = SkeletonUtils.clone(gltf.scene);
  const skinned = new SkinnedSomaCharacter(clonedScene, {
    shadows: true,
    accentColor,
    matchSize: false,
    kitVariant,
    badgeLabel,
    ringColor,
  });
  if (entry.rig?.object && entry.char?.object) {
    entry.char.object.remove(entry.rig.object);
  }
  entry.rig = skinned;
  entry.char.robot = skinned;
  entry.char.object.add(skinned.object);
  skinned.setPose(entry.char.controller?.pose ?? SOMA_BRICKS.rest[0]);
  skinned.setFirstPersonHeadHidden(state.firstPersonView && entry.id === state.activeId);
  if (skinned.overheadGroup) skinned.overheadGroup.visible = !state.pickerOpen;
  entry.skinned = true;
  entry.modelUrl = modelUrl;
  entry.skeletonUuid = skinned.skeletonUuid;
  entry.matchedSomaBones = skinned.matchedBoneCount;
  return skinned;
};

const refreshSkinnedStats = () => {
  const active = getActiveAvatar();
  const skelSet = new Set();
  for (const a of roster) {
    if (a.skeletonUuid) skelSet.add(a.skeletonUuid);
  }
  state.playerMatchedSomaBones = active?.matchedSomaBones || 0;
  state.activeHeroModelUrl = active?.modelUrl || getSelectedCharacter().modelUrl;
  state.skinnedAvatarCount = roster.filter((a) => a.skinned).length;
  state.uniqueSkeletonCount = skelSet.size;
};

const swapPrimaryHeroModel = (preset) => {
  if (!preset || !primaryAvatar) return Promise.resolve();
  const targetUrl = preset.modelUrl || './assets/hero_kira.glb';
  const reqId = ++heroSwapSeq;
  if (primaryAvatar.skinned && primaryAvatar.modelUrl === targetUrl) {
    primaryAvatar.rig?.applyCharacterStyle?.({
      kitVariant: teamKitFor(primaryAvatar),
      accentColor: preset.accentColor,
      ringColor: preset.ringColor,
      badgeLabel: preset.badge,
    });
    refreshSkinnedStats();
    return Promise.resolve(primaryAvatar.rig);
  }
  const p = loadHeroGltf(targetUrl)
    .then((gltf) => {
      if (reqId !== heroSwapSeq) return null;
      const rig = mountSkinnedHeroOnAvatar(primaryAvatar, gltf, {
        kitVariant: preset.kitVariant,
        accentColor: preset.accentColor,
        ringColor: getTeamColor(primaryAvatar.team),
        badgeLabel: formatTeamBadgeLabel(primaryAvatar.team, mpClient.getLocalUserName(preset.name), true, primaryAvatar.role),
        modelUrl: targetUrl,
      });
      state.playerMeshMode = 'skinned_meshy24_glb';
      refreshSkinnedStats();
      return rig;
    })
    .catch((err) => {
      console.warn(`Hero GLB swap failed (${targetUrl}):`, err);
      return null;
    });
  pendingHeroSwapPromise = p;
  return p;
};

const populateDesktopMatchHeroModels = () => {
  if (lowMem) return; // Mobile stays strictly <= 4.5MB: only loads models the user explicitly selects!
  const chosenId = getSelectedCharacter().id;
  const others = PLAYABLE_CHARACTERS.filter((c) => c.id !== chosenId);
  const blueMate = rosterById.get('blue_10');
  const rivalLead = rosterById.get('rival_7');
  if (blueMate && others[0] && blueMate.modelUrl !== others[0].modelUrl) {
    loadHeroGltf(others[0].modelUrl)
      .then((gltf) => {
        mountSkinnedHeroOnAvatar(blueMate, gltf, {
          kitVariant: 'hero_native',
          accentColor: blueMate.accentColor,
          ringColor: blueMate.ringColor,
          badgeLabel: blueMate.badge,
          modelUrl: others[0].modelUrl,
        });
        refreshSkinnedStats();
      })
      .catch(() => {});
  }
  if (rivalLead && others[1] && rivalLead.modelUrl !== others[1].modelUrl) {
    loadHeroGltf(others[1].modelUrl)
      .then((gltf) => {
        mountSkinnedHeroOnAvatar(rivalLead, gltf, {
          kitVariant: 'hero_native',
          accentColor: rivalLead.accentColor,
          ringColor: rivalLead.ringColor,
          badgeLabel: rivalLead.badge,
          modelUrl: others[1].modelUrl,
        });
        refreshSkinnedStats();
      })
      .catch(() => {});
  }
};

const applyCharacterToPrimaryAvatar = (preset) => {
  if (!preset || !primaryAvatar) return;
  primaryAvatar.name = preset.displayName;
  primaryAvatar.badge = preset.badge;
  primaryAvatar.kitVariant = preset.kitVariant;
  primaryAvatar.accentColor = preset.accentColor;
  primaryAvatar.ringColor = preset.ringColor;
  if (fluxGroundGlowMat?.color) fluxGroundGlowMat.color.set(preset.accentColor);
  if (typeof document !== 'undefined' && document.documentElement?.style) {
    document.documentElement.style.setProperty('--hero-accent', preset.accentColor);
  }
  const numBadge = $('player-num-badge');
  if (numBadge && state.activeId === primaryAvatar.id) numBadge.textContent = preset.badge;
  const activeLbl = $('active-player-label');
  if (activeLbl && state.activeId === primaryAvatar.id) activeLbl.textContent = preset.name;
  const miniName = $('mobile-mini-name');
  if (miniName && state.activeId === primaryAvatar.id) miniName.textContent = preset.displayName;
  const portraitEl = $('hud-hero-portrait');
  if (portraitEl && preset.posterUrl) {
    portraitEl.src = preset.posterUrl;
    portraitEl.style.objectPosition = preset.posterFocus || '50% 18%';
  }
  swapPrimaryHeroModel(preset);
};

const syncPickerUI = () => {
  const preset = getSelectedCharacter();
  const pickerEl = $('char-picker');
  if (pickerEl) pickerEl.style.setProperty('--selected-accent', preset.accentColor);
  const subEl = $('picker-selected-sub');
  if (subEl) subEl.textContent = `${preset.displayName} · ${preset.fluxName}`;
  const cardsWrap = $('picker-cards');
  if (cardsWrap) {
    for (const btn of cardsWrap.querySelectorAll('.char-card')) {
      const isSelected = btn.dataset.charId === preset.id;
      btn.classList.toggle('selected', isSelected);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      const lv2Chip = btn.querySelector('.char-skill-chip[data-skill-slot="2"]');
      if (lv2Chip) lv2Chip.classList.toggle('is-locked', state.playerLevel < 2);
    }
  }
  const doneBefore = readTutorialCompleted();
  const primBtn = $('picker-primary-btn');
  const secBtn = $('picker-secondary-btn');
  if (primBtn) primBtn.textContent = doneBefore ? 'Play 3v3 Match' : 'Start Training (Tutorial)';
  if (secBtn) secBtn.textContent = doneBefore ? 'Replay Tutorial' : 'Skip to 3v3 Match';
};

const keybinds = createKeybinds();
let rebindListeningAction = null;

const formatMoveKeysLabel = () => {
  const p = keybinds.presetName();
  if (p === 'arrows') return 'Arrow keys';
  if (p === 'wasd') return 'WASD';
  return `${formatKeyCode(keybinds.get('moveUp'))}/${formatKeyCode(keybinds.get('moveLeft'))}/${formatKeyCode(keybinds.get('moveDown'))}/${formatKeyCode(keybinds.get('moveRight'))}`;
};

const formatDesktopTutorialHint = (stepDef) => {
  if (!stepDef) return '';
  if (stepDef.id === 'dribble') {
    return `Use ${formatMoveKeysLabel()} to touch the ball and dribble 4m up the pitch.`;
  }
  if (stepDef.id === 'flux_jump') {
    const fluxK = formatKeyCode(keybinds.get('fluxToggle'));
    const jumpK = formatKeyCode(keybinds.get('jump'));
    return `Hold Shift (or press ${fluxK}) while running to ignite Flux, or press Shift + ${jumpK} to Flux Jump!`;
  }
  if (stepDef.id === 'shoot') {
    const shootK = formatKeyCode(keybinds.get('shoot'));
    const lobK = formatKeyCode(keybinds.get('lobSlide'));
    return `Press ${shootK} / Left Click to shoot at the North Goal, or ${lobK} to shoot where you point. Hold for power!`;
  }
  if (stepDef.id === 'camera') {
    const camK = formatKeyCode(keybinds.get('camera'));
    return `Press ${camK} to switch camera view (3P Chase, First-Person POV, Broadcast, Sky)!`;
  }
  return stepDef.desktopHint;
};

const _tutHudCache = {
  els: null,
  active: null,
  key: '',
};
const syncTutorialHud = () => {
  if (!_tutHudCache.els) {
    const hud = $('tutorial-hud');
    _tutHudCache.els = {
      hud,
      badgeEl: $('tut-badge'),
      titleEl: $('tut-title'),
      hintEl: $('tut-hint'),
      enterBtn: $('tut-enter-match-btn'),
      skipBtn: $('tut-skip-btn'),
      pills: $('tut-pills') ? Array.from($('tut-pills').querySelectorAll('.tut-pill')) : [],
    };
  }
  const { hud, badgeEl, titleEl, hintEl, enterBtn, skipBtn, pills } = _tutHudCache.els;
  const active = state.mode === 'tutorial' && !state.pickerOpen && tutorial.active;
  if (_tutHudCache.active !== active) {
    _tutHudCache.active = active;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('tutorial-active', active);
    }
    if (hud) hud.classList.toggle('active', active);
  }
  if (!hud || !active) return;

  const dribbleTenths = tutorial.stepIndex === 0 ? Math.min(40, Math.round(tutorial.dribbleDistanceM * 10)) : -1;
  const key = `${tutorial.stepIndex}|${tutorial.completed ? 1 : 0}|${dribbleTenths}|${state.selectedCharacterId}`;
  if (_tutHudCache.key === key) return;
  _tutHudCache.key = key;

  const stepDef = TUTORIAL_STEPS[Math.min(tutorial.stepIndex, TUTORIAL_STEPS.length - 1)];
  if (badgeEl) {
    badgeEl.textContent = tutorial.completed ? 'TRAINING COMPLETE' : `TRAINING ${tutorial.stepIndex + 1}/4`;
    badgeEl.style.background = tutorial.completed ? '#5effb4' : getSelectedCharacter().accentColor;
  }
  if (titleEl) titleEl.textContent = stepDef.title;
  if (hintEl) {
    let hintText = lowMem ? stepDef.mobileHint : formatDesktopTutorialHint(stepDef);
    if (tutorial.stepIndex === 0) {
      hintText += ` (${(dribbleTenths / 10).toFixed(1)} / 4.0m)`;
    }
    hintEl.textContent = hintText;
  }
  if (enterBtn) enterBtn.classList.toggle('show', tutorial.completed);
  if (skipBtn) skipBtn.style.display = tutorial.completed ? 'none' : 'inline-block';

  for (let i = 0; i < pills.length; i++) {
    const pill = pills[i];
    const idx = Number(pill.dataset.tutStep);
    pill.classList.toggle('done', !!tutorial.stepsDone[idx]);
    pill.classList.toggle('current', !tutorial.completed && tutorial.stepIndex === idx);
  }
};

const selectCharacter = (id) => {
  const preset = getCharacterById(id);
  state.selectedCharacterId = preset.id;
  applyCharacterToPrimaryAvatar(preset);
  syncPickerUI();
  syncTutorialHud();
  if (primaryAvatar.char.ready) {
    const p = primaryAvatar.char.getPosition(tmp1);
    fluxVfx.spawnGroundDecal(p, {
      kind: 'shockwave',
      colorA: preset.accentColor,
      colorB: preset.ribbonEdge,
      startScale: 0.65,
      endScale: 2.6,
      life: 0.42,
    });
  }
  return preset.id;
};

const clearMpConnectingGate = () => {
  if (mpConnectGateTimer) {
    clearTimeout(mpConnectGateTimer);
    mpConnectGateTimer = null;
  }
  state.mpConnectingGate = false;
};

const openCharacterPicker = () => {
  mpConnectGateSeq += 1;
  clearMpConnectingGate();
  setPauseMenuOpen(false);
  toggleHelpDrawer(false);
  state.pickerOpen = true;
  state.mode = 'picker';
  state.matchElapsed = 0;
  state.firstPersonView = false;
  document.body?.classList?.remove('pov-active');
  state.chargingShot = false;
  state.chargingLob = false;
  state.chasePressHeld = false;
  camera.fov = state.thirdPersonFov;
  camera.near = state.thirdPersonNear;
  camera.updateProjectionMatrix();
  for (const e of roster) {
    if (e.rig?.model) e.rig.model.visible = true;
    e.rig?.setFirstPersonHeadHidden?.(false);
  }
  applyModePlayerVisibility();

  // Position selected hero front-and-center on the turf facing the showcase camera!
  if (primaryAvatar.char.ready) {
    primaryAvatar.char.stop();
    primaryAvatar.char.drive?.(null);
    primaryAvatar.kinVel.set(0, 0, 0);
    primaryAvatar.kinFacing.set(0, 0, 1);
    const curW = primaryAvatar.char.getPosition(tmp1);
    primaryAvatar.char.object.position.x += 0 - curW.x;
    primaryAvatar.char.object.position.z += 2.0 - curW.z;
    primaryAvatar.char.object.position.y = 0;
    primaryAvatar.char.object.rotation.y = -Math.PI / 2;
  }
  ball.position.set(0.68, ball.r, 2.55);
  ball.velocity.set(0, 0, 0);
  state.carrierId = null;

  const pickerEl = $('char-picker');
  if (pickerEl) pickerEl.classList.add('open');
  if (typeof document !== 'undefined' && document.body) document.body.classList.add('picker-open');
  syncPickerUI();
  syncTutorialHud();
  return true;
};

const closeCharacterPickerDom = () => {
  state.pickerOpen = false;
  const pickerEl = $('char-picker');
  if (pickerEl) pickerEl.classList.remove('open');
  if (typeof document !== 'undefined' && document.body) document.body.classList.remove('picker-open');
};

const startTutorial = () => {
  audio.unlock();
  mpConnectGateSeq += 1;
  clearMpConnectingGate();
  mpClient.disconnect({ nextMode: 'solo_tutorial' });
  mpTeamCameraAligned = false;
  mpFirstSyncDone = false;
  closeCharacterPickerDom();
  state.mode = 'tutorial';
  state.matchElapsed = 0;
  setPauseMenuOpen(false);
  state.paused = false;
  state.firstPersonView = false;
  camera.fov = state.thirdPersonFov;
  camera.near = state.thirdPersonNear;
  camera.updateProjectionMatrix();
  tutorial = createTutorialState();
  tutorial.active = true;
  tutorialShotSignal = false;
  tutorialGoalSignal = false;
  tutorialCameraSignal = false;

  resetBallAndPlay({ silent: true });
  applyModePlayerVisibility();
  applyCharacterToPrimaryAvatar(getSelectedCharacter());

  // Place solo striker facing open North Goal with ball 1.7m ahead for immediate dribbling!
  if (primaryAvatar.char.ready) {
    primaryAvatar.char.stop();
    primaryAvatar.kinVel.set(0, 0, 0);
    primaryAvatar.kinFacing.set(0, 0, -1);
    const curW = primaryAvatar.char.getPosition(tmp1);
    primaryAvatar.char.object.position.x += 0 - curW.x;
    primaryAvatar.char.object.position.z += 4.5 - curW.z;
    primaryAvatar.char.object.position.y = 0;
    primaryAvatar.char.object.rotation.y = Math.PI / 2;
  }
  ball.position.set(0, ball.r, 2.8);
  ball.velocity.set(0, 0, 0);
  ball.possessionLockTimer = 0;
  state.carrierId = null;
  camYaw = Math.PI;
  camSmoothBack.set(0, 0, 1);
  syncTutorialHud();
  showToast('SOLO TRAINING · DRIBBLE!', getSelectedCharacter().accentColor);
  return getModeState();
};

const mobileHudQuery = typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia('(max-width: 760px), (pointer: coarse)')
  : null;
const isMobileHud = () => document.body.classList.contains('mobile-mode') || !!mobileHudQuery?.matches;
const MOBILE_TEAM_BANNER_MS = 4000;
const mobileTeamBanner = { key: null, shownAt: 0 };

const syncMobileInviteBtn = () => {
  const btn = $('pause-btn-invite');
  if (!btn) return;
  const canInvite = mpClient.connected && !!mpClient.roomName;
  btn.hidden = !canInvite;
  btn.textContent = canInvite ? `INVITE A FRIEND · LIVE ${Math.max(1, mpClient.humanCount)}/${LIVE_ROOM_SEATS}` : 'INVITE A FRIEND';
};

const syncMultiplayerHud = () => {
  syncMobileInviteBtn();
  const bar = $('mp-bar');
  const pill = $('mp-status-pill');
  const txt = $('mp-status-text');
  const copyBtn = $('btn-copy-invite');
  const showBar = state.mode === 'match' && !state.pickerOpen;
  if (bar) bar.classList.toggle('visible', showBar);
  if (!showBar) return;
  if (mpClient.connected) {
    if (pill) pill.classList.add('live');
    if (txt) txt.textContent = `LIVE ${Math.max(1, mpClient.humanCount)}/${LIVE_ROOM_SEATS}`;
    if (copyBtn) copyBtn.classList.toggle('visible', !!mpClient.roomName);
  } else if (mpClient.mode === 'connecting') {
    if (pill) pill.classList.remove('live');
    if (txt) txt.textContent = 'JOINING…';
    if (copyBtn) copyBtn.classList.remove('visible');
  } else {
    if (pill) pill.classList.remove('live');
    if (txt) txt.textContent = 'LOCAL 3V3';
    if (copyBtn) copyBtn.classList.remove('visible');
  }
};

const syncFullTimeOverlay = () => {
  const ov = $('fulltime-overlay');
  if (!ov) return;
  const show = !!state.fullTimeActive && state.mode === 'match' && !state.pickerOpen;
  ov.classList.toggle('visible', show);
  if (!show) return;
  const scEl = $('ft-score');
  const winEl = $('ft-winner');
  const cdEl = $('ft-countdown');
  if (scEl) scEl.textContent = `BLUE ${state.goals} - ${state.rivalGoals} RIVAL`;
  if (winEl) {
    const w = state.fullTimeWinner || (state.goals > state.rivalGoals ? 'blue' : state.rivalGoals > state.goals ? 'rival' : 'draw');
    winEl.textContent = w === 'blue' ? 'BLUE VICTORY!' : w === 'rival' ? 'RIVAL VICTORY!' : 'DRAW MATCH!';
    winEl.style.color = w === 'rival' ? '#ff6484' : w === 'blue' ? '#5ef5ff' : '#ffe399';
  }
  if (cdEl) {
    const secs = Math.max(1, Math.ceil(state.fullTimeTimer || 0));
    cdEl.textContent = mpClient.latestDone ? 'Click PLAY AGAIN to join a fresh arena!' : `Next match in ${secs}s…`;
  }
};

const triggerRematch = () => {
  audio.unlock();
  if (mpClient.connected || mpClient.latestDone) {
    mpClient.rematch().then(() => {
      if (!mpClient.connected) {
        state.fullTimeActive = false;
        state.fullTimeTimer = 0;
        state.fullTimeWinner = '';
        state.goals = 0;
        state.rivalGoals = 0;
        state.matchElapsed = 0;
        resetBallAndPlay({ silent: true });
        syncFullTimeOverlay();
      }
    });
    showToast('STARTING REMATCH…', '#48ffaa');
    return true;
  }
  state.fullTimeActive = false;
  state.fullTimeTimer = 0;
  state.fullTimeWinner = '';
  state.goals = 0;
  state.rivalGoals = 0;
  state.matchElapsed = 0;
  const gEl = $('score-goals');
  const rEl = $('score-rival');
  if (gEl) gEl.textContent = '0';
  if (rEl) rEl.textContent = '0';
  resetBallAndPlay({ silent: false });
  syncFullTimeOverlay();
  return true;
};

$('btn-play-again')?.addEventListener('click', (e) => {
  e.stopPropagation();
  triggerRematch();
});

mpClient.onStateChange(() => {
  syncMultiplayerHud();
});

const copyInviteLink = () => {
  const url = mpClient.getShareUrl();
  if (!url) return;
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(url).then(() => showToast('INVITE LINK COPIED!', '#48ffaa')).catch(() => showToast('ROOM: ' + mpClient.roomName, '#48ffaa'));
  } else {
    showToast('ROOM: ' + mpClient.roomName, '#48ffaa');
  }
};
$('btn-copy-invite')?.addEventListener('click', (e) => {
  e.stopPropagation();
  copyInviteLink();
});

// Kickoff spots of the live server (rules.js createInitialPlayers + resetKickoffPositions).
// Waiting for the server at these spots means the first server tick of a fresh room moves nothing.
const SERVER_KICKOFF_SPOTS = {
  blue_9: [0, 7.5],
  rival_7: [0, -7.5],
  blue_10: [-6.2, 8.8],
  rival_4: [6.2, -8.8],
  blue_1: [0, PITCH_CONFIG.southGoalZ - 1.35],
  rival_1: [0, PITCH_CONFIG.northGoalZ + 1.35],
};

// A presser that stops goal-side with the ball behind it never sees it in its tackle cone; turn it to the ball.
const turnPresserToCloseBall = (a, pos) => {
  const toBx = ball.position.x - pos.x;
  const toBz = ball.position.z - pos.z;
  const dB = Math.hypot(toBx, toBz);
  if (dB > 1.35 || dB <= 0.05) return;
  const af = getWorldFacing(a, tmp3);
  if ((toBx * af.x + toBz * af.z) / dB > 0.65) return;
  a.kinFacing.set(toBx / dB, 0, toBz / dB);
  a.char.object.rotation.y = Math.atan2(-toBz / dB, toBx / dB);
};

const placeAtServerKickoff = () => {
  for (const a of roster) {
    const spot = SERVER_KICKOFF_SPOTS[a.id];
    if (!spot || !a.char.ready) continue;
    const cur = a.char.getPosition(tmp1);
    a.char.object.position.x += spot[0] - cur.x;
    a.char.object.position.z += spot[1] - cur.z;
    a.kinVel.set(0, 0, 0);
  }
  ball.position.set(0, ball.r, 0);
  ball.velocity.set(0, 0, 0);
};

const skipToMatch = () => {
  audio.unlock();
  closeCharacterPickerDom();
  tutorial.active = false;
  state.mode = 'match';
  state.matchElapsed = 0;
  setPauseMenuOpen(false);
  state.paused = false;
  mpTeamCameraAligned = false;
  mpFirstSyncDone = false;
  applyModePlayerVisibility();
  applyCharacterToPrimaryAvatar(getSelectedCharacter());
  populateDesktopMatchHeroModels();
  resetBallAndPlay({ silent: true, force: true });
  if (window.mindblown?.live) placeAtServerKickoff();
  syncTutorialHud();
  // V31 Pre-Kickoff Live Arena Connecting Gate (2.5s safety bound):
  // Hold ready stance until first authoritative server tick arrives (ZERO fake offline 3v3 -> snap reset!)
  clearMpConnectingGate();
  const gateSeq = ++mpConnectGateSeq;
  state.mpConnectingGate = true;
  syncMultiplayerHud();
  showToast('JOINING LIVE ARENA…', '#7cf2ff');
  mpConnectGateTimer = setTimeout(() => {
    if (gateSeq !== mpConnectGateSeq || !state.mpConnectingGate) return;
    mpClient.disconnect({ silent: true, nextMode: 'local_fallback' });
    clearMpConnectingGate();
    syncMultiplayerHud();
    showToast(`${getSelectedCharacter().displayName} · 3v3 KICKOFF!`, getSelectedCharacter().accentColor);
  }, 2500);
  // Default drop-in Mindblown authoritative 3v3 multiplayer (seamlessly falls back to local 3v3 if offline/dev!)
  mpClient.connect({ room: inviteRoomParam, pool: 'arena', seats: LIVE_ROOM_SEATS }).then((res) => {
    if (gateSeq !== mpConnectGateSeq) return;
    syncMultiplayerHud();
    if (res?.connected) {
      showToast('LIVE ARENA · 3v3', '#48ffaa');
    } else {
      clearMpConnectingGate();
      showToast(`${getSelectedCharacter().displayName} · 3v3 KICKOFF!`, getSelectedCharacter().accentColor);
    }
  });
  return getModeState();
};

const getModeState = () => ({
  pickerOpen: state.pickerOpen,
  mode: state.mode,
  selectedCharacterId: state.selectedCharacterId,
  selectedCharacterName: getSelectedCharacter().displayName,
  visiblePlayerCount: getVisiblePlayerCount(),
  tutorialStep: tutorial.stepIndex,
  tutorialStepId: TUTORIAL_STEPS[Math.min(tutorial.stepIndex, TUTORIAL_STEPS.length - 1)].id,
  tutorialCompleted: tutorial.completed || readTutorialCompleted(),
  tutorialStepsDone: [...tutorial.stepsDone],
  tutorialDribbleDistanceM: Number(tutorial.dribbleDistanceM.toFixed(2)),
});

// Build the 3 Full-Height Arcane Splash-Art Poster Cards dynamically from PLAYABLE_CHARACTERS
(() => {
  const wrap = $('picker-cards');
  if (!wrap) return;
  wrap.innerHTML = '';
  for (const ch of PLAYABLE_CHARACTERS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `char-card${ch.id === state.selectedCharacterId ? ' selected' : ''}`;
    btn.dataset.charId = ch.id;
    btn.setAttribute('aria-pressed', ch.id === state.selectedCharacterId ? 'true' : 'false');
    btn.style.setProperty('--card-accent', ch.accentColor);
    btn.style.setProperty('--card-glow', `${ch.accentColor}99`);
    btn.innerHTML = `
      <img class="char-poster-img" src="${ch.posterUrl}" alt="${ch.displayName} Arcane splash art" style="object-position:${ch.posterFocus || '50% 18%'};" decoding="async" />
      <span class="char-selected-pill">SELECTED</span>
      <div class="char-poster-scrim">
        <div class="char-card-top">
          <span class="char-card-name">${ch.name}</span>
          <span class="char-card-num">${ch.badge}</span>
        </div>
        <div class="char-card-meta">
          <span class="char-card-role">${ch.role}</span>
          <span class="char-card-flux">${ch.fluxName}</span>
        </div>
        <div class="char-stats">
          <div class="char-stat-row"><span>SPEED</span><div class="char-stat-track"><div class="char-stat-fill" style="width:${ch.stats.speed}%"></div></div></div>
          <div class="char-stat-row"><span>POWER</span><div class="char-stat-track"><div class="char-stat-fill" style="width:${ch.stats.power}%"></div></div></div>
          <div class="char-stat-row"><span>FLUX</span><div class="char-stat-track"><div class="char-stat-fill" style="width:${ch.stats.flux}%"></div></div></div>
        </div>
        <div class="char-card-skills">
          <span class="char-skill-chip" data-skill-slot="1">[F] ${ch.skills?.[0]?.name || 'Flux Skill'}</span>
          <span class="char-skill-chip${state.playerLevel < 2 ? ' is-locked' : ''}" data-skill-slot="2">[R] ${ch.skills?.[1]?.name || 'Skill 2'} · Lv2</span>
        </div>
      </div>
    `;
    btn.addEventListener('click', () => {
      audio.unlock();
      selectCharacter(ch.id);
    });
    wrap.appendChild(btn);
  }
  $('picker-primary-btn')?.addEventListener('click', () => {
    if (readTutorialCompleted()) skipToMatch();
    else startTutorial();
  });
  $('picker-secondary-btn')?.addEventListener('click', () => {
    if (readTutorialCompleted()) startTutorial();
    else skipToMatch();
  });
  $('tut-skip-btn')?.addEventListener('click', () => skipToMatch());
  $('tut-enter-match-btn')?.addEventListener('click', () => skipToMatch());
  $('btn-open-picker')?.addEventListener('click', () => openCharacterPicker());
  syncPickerUI();
})();

// Initial boot loads ONLY the default real 3D hero GLB (./assets/hero_kira.glb, <=0.9MB gzipped!)
// so mobile initial boot stays strictly <= 4.5MB with ZERO ONNX; NOVA #7 & ZANE #11 lazy-load on selection!
const initialHero = getSelectedCharacter();
loadHeroGltf(initialHero.modelUrl)
  .then((gltf) => {
    for (const entry of roster) {
      const isPrimary = entry.id === primaryAvatar.id;
      mountSkinnedHeroOnAvatar(entry, gltf, {
        kitVariant: isPrimary ? initialHero.kitVariant : entry.kitVariant,
        accentColor: isPrimary ? initialHero.accentColor : entry.accentColor,
        ringColor: isPrimary ? initialHero.ringColor : entry.ringColor,
        badgeLabel: isPrimary ? initialHero.badge : entry.badge,
        modelUrl: initialHero.modelUrl,
      });
    }
    state.playerMeshMode = 'skinned_meshy24_glb';
    applyCharacterToPrimaryAvatar(getSelectedCharacter());
    refreshSkinnedStats();
  })
  .catch((err) => {
    console.warn('Default 3D hero GLB unavailable, keeping fallback rigs:', err);
  });

const CAMERA_MODES = [
  { name: 'Behind-Back 3P', mode: 'chase', lerp: 14.0 },
  { name: 'First-Person POV', mode: 'pov', lerp: 12.0 },
  { name: 'Broadcast Wing', mode: 'fixed', offset: new THREE.Vector3(16.5, 9.2, 12.5), lerp: 3.8 },
  { name: 'Orbital Sky', mode: 'fixed', offset: new THREE.Vector3(0, 17.9, 16.5), lerp: 3.2 },
];
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// Broadcast and Orbital views: near a pitch edge the camera moves in along its own view line
// (same angle, shorter distance) instead of being clamped flat against the edge.
const fixedCam = { scale: 1 };
const FIXED_CAM_MIN_SCALE = 0.3;
function keepFixedCameraInBounds(pos, target, maxX, maxZ) {
  const ox = pos.x - target.x;
  const oz = pos.z - target.z;
  let s = 1;
  if (Math.abs(target.x + ox) > maxX && Math.abs(ox) > 1e-4) s = Math.min(s, (Math.sign(ox) * maxX - target.x) / ox);
  if (Math.abs(target.z + oz) > maxZ && Math.abs(oz) > 1e-4) s = Math.min(s, (Math.sign(oz) * maxZ - target.z) / oz);
  s = Math.max(FIXED_CAM_MIN_SCALE, Math.min(1, s));
  if (s < 1) pos.sub(target).multiplyScalar(s).add(target);
  return s;
}
let camYaw = Math.PI; // Camera horizontal forward yaw (Math.PI => facing North -Z)
let inputBasisYaw = Math.PI; // Latched yaw for arrow steering until key-press transition / neutral
let latchedMoveHeld = false;
let fpMouseOverrideTimer = 0; // V31 GTA V mouse-look pause timer (1.0s) before auto-settling behind player back!
let gtaPrevAxesMask = 0;
const camSmoothBack = new THREE.Vector3(0, 0, 1);

// Third-person follow camera: behind and above the player, damped focus (no stride sway),
// softly eased yaw, player + ball kept cleanly in frame, clamped strictly inside an inner bounding
// box clear of the perimeter barrier and Gaussian splat stand walls.
const CHASE_CAM = {
  distance: 7.0,
  sprintDistance: 7.7,
  height: 3.55,
  lookAhead: 4.0,
  lookHeight: 1.12,
  focusRate: 7.5,
  yawSpring: 4.2,
  maxViewYawSpeed: 1.7,
  zoomRate: 2.8,
  turnRate: 2.6,
  maxTurnSpeed: 2.4,
  noSwingAngle: 2.6,
  snapDistance: 6.0,
  // Inner bounding box well clear of perimeter barrier (21.7 / 28.7) & splat stand walls
  boundX: PITCH_CONFIG.halfW + 0.55,
  boundZ: PITCH_CONFIG.halfL + 0.35,
};

const chaseCam = {
  focus: new THREE.Vector3(),
  viewYaw: Math.PI,
  yawVel: 0,
  distance: CHASE_CAM.distance,
  lift: 0,
  ballBiasX: 0,
  ballBiasY: 0,
  ballBiasZ: 0,
  lookAheadNow: CHASE_CAM.lookAhead,
  position: new THREE.Vector3(),
  target: new THREE.Vector3(),
  ready: false,
  update(dt, { focus, yaw, hipsY, sprinting, ballPos }) {
    if (!this.ready || Math.hypot(focus.x - this.focus.x, focus.z - this.focus.z) > CHASE_CAM.snapDistance) {
      this.focus.set(focus.x, 0, focus.z);
      this.viewYaw = yaw;
      this.yawVel = 0;
      this.ballBiasX = 0;
      this.ballBiasY = 0;
      this.ballBiasZ = 0;
      this.lookAheadNow = CHASE_CAM.lookAhead;
      this.ready = true;
    }
    const kf = 1 - Math.exp(-dt * CHASE_CAM.focusRate);
    this.focus.x += (focus.x - this.focus.x) * kf;
    this.focus.z += (focus.z - this.focus.z) * kf;
    // Critically damped yaw spring: turns ease in and out, never snap.
    const w = CHASE_CAM.yawSpring;
    const yawErr = wrapAngle(yaw - this.viewYaw);
    this.yawVel += (w * w * yawErr - 2 * w * this.yawVel) * dt;
    this.yawVel = Math.max(-CHASE_CAM.maxViewYawSpeed, Math.min(CHASE_CAM.maxViewYawSpeed, this.yawVel));
    this.viewYaw = wrapAngle(this.viewYaw + this.yawVel * dt);

    const fx = Math.sin(this.viewYaw);
    const fz = Math.cos(this.viewYaw);

    // Smooth player + ball framing: pull back & trim lookAhead when ball is close/behind or popped high
    // so both player and ball stay comfortably inside the viewport (never bouncing off the bottom edge).
    let extraDist = 0;
    let wantLookAhead = CHASE_CAM.lookAhead;
    let wantBiasX = 0;
    let wantBiasY = 0;
    let wantBiasZ = 0;
    if (ballPos) {
      const bdx = ballPos.x - this.focus.x;
      const bdz = ballPos.z - this.focus.z;
      const bDist = Math.hypot(bdx, bdz);
      if (bDist < 24.0) {
        const alongFwd = bdx * fx + bdz * fz;
        const bHeight = Math.max(0, ballPos.y - 0.165);
        // Ball slightly behind or right at feet: pull back & look slightly closer so bottom edge never clips ball
        if (alongFwd < 1.8 && bDist < 8.5) {
          const behindT = Math.max(0, Math.min(1, (1.8 - alongFwd) / 4.2));
          extraDist += behindT * 2.1;
          wantLookAhead -= behindT * 2.2;
        }
        // High pop-up: gently pull back & lift look target so high ball AND ground drop-ring stay in frame
        if (bHeight > 1.2 && bDist < 16.0) {
          const highT = Math.max(0, Math.min(1, (bHeight - 1.2) / 5.5));
          extraDist += highT * 1.45;
          wantBiasY = highT * 1.45;
        }
        // Subtle horizontal framing nudge toward ball (capped at 2.2m so camera stays steady)
        const bx = bdx * 0.22;
        const bz = bdz * 0.22;
        const bMag = Math.hypot(bx, bz);
        if (bMag > 2.2) {
          wantBiasX = (bx / bMag) * 2.2;
          wantBiasZ = (bz / bMag) * 2.2;
        } else {
          wantBiasX = bx;
          wantBiasZ = bz;
        }
      }
    }

    const kb = 1 - Math.exp(-dt * 4.5);
    this.ballBiasX += (wantBiasX - this.ballBiasX) * kb;
    this.ballBiasY += (wantBiasY - this.ballBiasY) * kb;
    this.ballBiasZ += (wantBiasZ - this.ballBiasZ) * kb;
    this.lookAheadNow += (wantLookAhead - this.lookAheadNow) * kb;

    const wantDist = (sprinting ? CHASE_CAM.sprintDistance : CHASE_CAM.distance) + extraDist;
    this.distance += (wantDist - this.distance) * (1 - Math.exp(-dt * CHASE_CAM.zoomRate));
    const wantLift = Math.max(0, hipsY - 1.05);
    this.lift += (wantLift - this.lift) * (1 - Math.exp(-dt * 5.0));

    let px = this.focus.x - fx * this.distance;
    let pz = this.focus.z - fz * this.distance;
    let py = CHASE_CAM.height + this.lift * 0.85;
    const overX = Math.max(0, Math.abs(px) - CHASE_CAM.boundX);
    const overZ = Math.max(0, Math.abs(pz) - CHASE_CAM.boundZ);
    if (overX > 0 || overZ > 0) {
      px = Math.sign(px) * Math.min(Math.abs(px), CHASE_CAM.boundX);
      pz = Math.sign(pz) * Math.min(Math.abs(pz), CHASE_CAM.boundZ);
      // Smooth crane lift when compressed near fence so player stays framed without clipping stands
      py += Math.min(2.8, (overX + overZ) * 0.55);
    }
    this.position.set(px, py, pz);
    this.target.set(
      this.focus.x + fx * this.lookAheadNow + this.ballBiasX,
      CHASE_CAM.lookHeight + this.lift * 0.75 + this.ballBiasY,
      this.focus.z + fz * this.lookAheadNow + this.ballBiasZ,
    );
  },
};

const resolveGtaBehindBackSteer = (axes, dt) => {
  const thr = axes.throttle || 0;
  const trn = axes.turn || 0;
  const moving = Math.abs(thr) > 0.05 || Math.abs(trn) > 0.05;
  const mask = (thr > 0.15 ? 1 : thr < -0.15 ? 2 : 0) | (trn > 0.15 ? 4 : trn < -0.15 ? 8 : 0);

  if (!moving) {
    latchedMoveHeld = false;
    gtaPrevAxesMask = 0;
    inputBasisYaw = camYaw;
    return { basisYaw: camYaw, forwardIn: 0, rightIn: 0, carving: false };
  }

  // Running forward + turning: smoothly carve heading & camera together (~2.0 rad/s) like GTA V!
  if (thr > 0.15 && Math.abs(trn) > 0.15) {
    camYaw = wrapAngle(camYaw - trn * 2.0 * dt);
    fpLookYaw = camYaw;
    inputBasisYaw = camYaw;
    latchedMoveHeld = true;
    gtaPrevAxesMask = mask;
    return { basisYaw: camYaw, forwardIn: thr, rightIn: 0, carving: true };
  }

  // Pure forward: run directly along current camYaw!
  if (thr > 0.15 && Math.abs(trn) <= 0.15) {
    inputBasisYaw = camYaw;
    latchedMoveHeld = true;
    gtaPrevAxesMask = mask;
    return { basisYaw: camYaw, forwardIn: thr, rightIn: 0, carving: false };
  }

  // Pure Left / Right / Down: latch inputBasisYaw on key-press transition so holding a key NEVER spirals in circles!
  if (!latchedMoveHeld || mask !== gtaPrevAxesMask) {
    inputBasisYaw = camYaw;
    latchedMoveHeld = true;
    gtaPrevAxesMask = mask;
  }
  return { basisYaw: inputBasisYaw, forwardIn: thr, rightIn: trn, carving: false };
};

const kickSpec = new Map();
const kickTouched = new Set();
const tackleContacted = new Set();

const tmp1 = new THREE.Vector3();
const tmp2 = new THREE.Vector3();
const tmp3 = new THREE.Vector3();
const tmp4 = new THREE.Vector3();
const tmp5 = new THREE.Vector3();
const tmpLH = new THREE.Vector3();
const tmpRH = new THREE.Vector3();
const tmpLF = new THREE.Vector3();
const tmpRF = new THREE.Vector3();
const tmpChest = new THREE.Vector3();

const getAvatarBoneWorldPos = (entry, boneName, out) => {
  const b = entry?.rig?.bonesByName?.get(boneName);
  if (b) return b.getWorldPosition(out);
  return entry?.char?.ready ? entry.char.jointPosition(boneName, out) : null;
};

const showToast = (text, accent = '#2de6ff') => {
  const el = $('toast');
  if (!el) return;
  el.textContent = text;
  el.style.setProperty('--toast-accent', accent);
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 1350);
};

const getWorldFacing = (avatar, out = new THREE.Vector3()) => {
  if (avatar.kinFacing && avatar.kinFacing.lengthSq() > 0.01) {
    return out.copy(avatar.kinFacing).setY(0).normalize();
  }
  if (avatar.char.ready && avatar.char.controller) {
    return out.copy(avatar.char._fromG1Direction(avatar.char.heading)).setY(0).normalize();
  }
  const yaw = avatar.char.object.rotation.y;
  return out.set(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();
};

const POV_WASD_KEYS = {
  KeyW: true,
  KeyS: true,
  KeyA: true,
  KeyD: true,
};

const getLiveCameraYaw = () => {
  camera.getWorldDirection(forward).setY(0);
  if (forward.lengthSq() < 1e-6) return camYaw;
  forward.normalize();
  return Math.atan2(forward.x, forward.z);
};

const getRawControlAxes = () => {
  let throttle = 0;
  let turn = 0;
  if (keys.has(keybinds.get('moveUp'))) throttle += 1;
  if (keys.has(keybinds.get('moveDown'))) throttle -= 1;
  if (keys.has(keybinds.get('moveRight'))) turn += 1;
  if (keys.has(keybinds.get('moveLeft'))) turn -= 1;
  // Backward-compatible POV WASD fallback ONLY when using the default Arrows preset
  if (keybinds.presetName() === 'arrows' && state.firstPersonView) {
    if (keys.has('KeyW')) throttle += 1;
    if (keys.has('KeyS')) throttle -= 1;
    if (keys.has('KeyD')) turn += 1;
    if (keys.has('KeyA')) turn -= 1;
  }
  if (touchJoy.active) {
    if (Math.abs(touchJoy.y) > 0.12) throttle += touchJoy.y;
    if (Math.abs(touchJoy.x) > 0.12) turn += touchJoy.x;
  }
  return {
    throttle: Math.max(-1, Math.min(1, throttle)),
    turn: Math.max(-1, Math.min(1, turn)),
  };
};

// Returns player's current aimed horizontal world direction (aligned with continuous behind-player facing!)
const getInputSteerDir = (out = new THREE.Vector3()) => {
  const { throttle, turn } = getRawControlAxes();
  if (Math.abs(throttle) <= 0.04 && Math.abs(turn) <= 0.04) {
    return null;
  }
  const active = getActiveAvatar();
  const f = getWorldFacing(active, forward);
  // Right vector in Three.js Y-up space: forward x up = (-fz, 0, fx)
  right.set(-f.z, 0, f.x);
  const aimForward = throttle < -0.04 ? -0.35 : 1.0;
  const aimLateral = turn * 0.45;
  out.copy(f).multiplyScalar(aimForward).addScaledVector(right, aimLateral);
  if (out.lengthSq() < 1e-6) out.copy(f);
  return out.normalize();
};

// D shoots at the far side of the opponent goal; A shoots where the player points (stick, else facing).
const SHOT_POST_INSET_M = 1.4;
const shotAimProbe = new THREE.Vector3();
const shotAimLive = new THREE.Vector3();
const shotAimVector = (active, aim, out = new THREE.Vector3()) => {
  if (aim === 'dir') return getInputSteerDir(out) || getWorldFacing(active, out);
  const goalZ = active.team === 'blue' ? PITCH_CONFIG.northGoalZ : PITCH_CONFIG.southGoalZ;
  const postX = PITCH_CONFIG.goalHalfW - SHOT_POST_INSET_M;
  const px = active.char.getPosition(shotAimProbe).x;
  out.set((px >= 0 ? -postX : postX) - ball.position.x, 0, goalZ - ball.position.z);
  if (out.lengthSq() < 1e-6) out.set(0, 0, goalZ < 0 ? -1 : 1);
  return out.normalize();
};
const shotAimTarget = (aimDir, out) => out.set(ball.position.x + aimDir.x * 16, 0, ball.position.z + aimDir.z * 16);
const liveShotAim = (aim) => {
  if (aim !== 'dir') return 'goal';
  const v = shotAimVector(getActiveAvatar(), 'dir', shotAimLive);
  return { x: v.x, z: v.z };
};

const pickPassTarget = (passer) => {
  const teammates = roster.filter((a) => a.team === passer.team && a.id !== passer.id && a.char.object.visible);
  if (!teammates.length) return null;
  const pPos = passer.char.getPosition(tmp1);
  const aimDir = getInputSteerDir(tmp2) || getWorldFacing(passer, tmp2);
  const mateList = teammates.map((m) => {
    const mp = m.char.getPosition(tmp3);
    return { id: m.id, role: m.role, x: mp.x, z: mp.z, vx: m.kinVel?.x || 0, vz: m.kinVel?.z || 0 };
  });
  const picked = selectDeterministicPassTarget({
    passerPos: { x: pPos.x, z: pPos.z },
    aimDir: { x: aimDir.x, z: aimDir.z },
    teammates: mateList,
  });
  return picked ? rosterById.get(picked.id) || null : null;
};

const setActivePlayer = (nextId, { silent = false } = {}) => {
  const next = rosterById.get(nextId);
  if (!next || next.team !== 'blue' || next.id === state.activeId || !next.char.object.visible) return false;
  const prev = getActiveAvatar();
  if (prev?.char?.ready) prev.char.drive(null);
  if (prev) {
    kickSpec.delete(prev.char);
    kickTouched.delete(prev.char);
    tackleContacted.delete(prev.id);
    if (prev.rig?.model) prev.rig.model.visible = true;
  }
  state.controlEpoch = (state.controlEpoch || 0) + 1;
  inputBuffer.clearBuffer();
  state.pointerGesture = null;
  state.chargingShot = false;
  state.chargingLob = false;
  state.shotCharge = 0;
  state.chasePressHeld = false;
  fpPitchRad = FIRST_PERSON_PITCH_DEFAULT_RAD;
  fpTargetPitchRad = FIRST_PERSON_PITCH_DEFAULT_RAD;
  fpCursorNormX = 0;
  state.fpPitchDeg = Number(((fpPitchRad * 180) / Math.PI).toFixed(1));
  // Explicit player switch cancels any delayed pass-receiver auto-switch!
  ball.pendingReceiverId = null;
  ball.pendingSwitchTimer = 0;
  if (state.jumpArcOwnerId !== next.id) {
    ball.gravityFieldStrength = 0;
    state.gravityFieldActive = false;
  }
  keyDriving = false;
  latchedMoveHeld = false;
  state.activeId = next.id;
  // Clear Flux ribbon buffers immediately on player switch so trails NEVER bridge between two players!
  resetFluxRibbons();
  for (const e of roster) {
    if (e.rig?.model) e.rig.model.visible = true;
    e.rig?.setFirstPersonHeadHidden?.(state.firstPersonView && e.id === next.id);
  }
  state.switches += 1;
  state.camSwitchBoost = 2.4;
  state.playerMatchedSomaBones = next.matchedSomaBones;
  const lbl = $('active-player-label');
  if (lbl) lbl.textContent = next.name;
  if (!silent) showToast(`CONTROL · ${next.name}`, '#5effb4');
  return true;
};

const switchControlledPlayer = (preferId = null) => {
  if (state.paused || state.pickerOpen || state.mode === 'tutorial') return false;
  audio.unlock();
  ball.pendingReceiverId = null;
  ball.pendingSwitchTimer = 0;
  if (preferId) {
    state.manualSwitchLock = 1.25;
    return setActivePlayer(preferId);
  }
  const blues = blueTeam();
  if (blues.length < 2) return false;
  const cur = getActiveAvatar();

  const candidates =
    ball.position.z > 10
      ? blues.filter((a) => a.id !== cur.id)
      : blues.filter((a) => a.id !== cur.id && a.role !== 'keeper');
  const pool = candidates.length ? candidates : blues.filter((a) => a.id !== cur.id);

  pool.sort((a, b) => {
    const da = a.char.getPosition(tmp1).distanceTo(ball.position);
    const db = b.char.getPosition(tmp2).distanceTo(ball.position);
    return da - db;
  });
  state.manualSwitchLock = 1.25;
  return setActivePlayer(pool[0].id);
};

const applyKickImpulse = (who, spec, direction) => {
  if (kickTouched.has(who)) return;
  kickTouched.add(who);
  const avatar = getAvatarByChar(who);
  const preKickY = ball.position.y;
  // Trigger crisp zero-latency baked kick animation clip!
  if (typeof who.playAction === 'function') {
    const kClip = spec.isPass ? 'kick_pass' : (spec.lift || 0) >= 4.2 ? 'kick_loft' : 'kick_power';
    who.playAction(kClip, { duration: spec.isPass ? 0.30 : 0.38, blendIn: 0.06, blendOut: 0.14 });
  }
  // ZANE #11 Hyper Volt Overdrive: next kick/header fires a 40 m/s Hyper Volt Thunder Strike!
  const isZaneThunder = !!(
    avatar &&
    state.thunderStrikeArmed &&
    state.overdriveOwnerId === avatar.id &&
    state.overdriveTimer > 0 &&
    !spec.isPass
  );
  // Empower next shot if hero armed Cryo Wave (Kira [R]) or Arc Jolt (Zane [R])
  const hasSkillShot = !!(avatar && avatar.id === state.activeId && state.skillShotArmed && !spec.isPass && !isZaneThunder);
  const effectiveSpeed = isZaneThunder ? 40.0 : hasSkillShot ? spec.speed * (state.skillShotPowerMul || 1.18) : spec.speed;
  const effectiveLift = isZaneThunder ? Math.max(3.6, spec.lift || 3.6) : spec.lift;
  ball.velocity.copy(direction).setY(0).normalize().multiplyScalar(effectiveSpeed);
  ball.velocity.y = effectiveLift;
  let extraSkillSpinY = 0;
  if (hasSkillShot) {
    const armedKind = state.skillShotArmed;
    extraSkillSpinY = armedKind === 'cryo_curve' ? (state.skillShotSpinY || 16.5) : 0;
    state.skillShotArmed = null;
    state.skillShotPowerMul = 1.0;
    state.skillShotSpinY = 0;
    ball.fluxTimer = Math.max(ball.fluxTimer || 0, 2.8);
    fluxVfx.spawnDirectionalKickBlast(ball.position, direction, {
      color: armedKind === 'cryo_curve' ? '#38ebff' : '#ffd84d',
      scale: 0.80,
      shake: 0.14,
    });
    showToast(armedKind === 'cryo_curve' ? 'CRYO CURVE SHOT!' : 'ARC JOLT STRIKE!', armedKind === 'cryo_curve' ? '#38ebff' : '#ffd84d');
  }
  if (isZaneThunder) {
    state.thunderStrikeArmed = false;
    ball.ultTag = 'zane_thunder_strike';
    ball.ultHeroId = 'zane';
    ball.ultBlastRadius = 5.4;
    ball.ultKnockbackSpeed = 9.5;
    ball.fluxTimer = 3.2;
    fluxVfx.spawnUltExplosion(ball.position, { heroId: 'zane', scale: 1.05 });
    showToast('STORM VOLT THUNDER STRIKE!', '#ffd84d');
  }
  if (avatar && avatar.id === state.activeId) {
    state.ultCharge = addUltCharge(state.ultCharge, spec.isPass ? ULT_CONFIG.passGain : ULT_CONFIG.shotGain);
    awardXp(spec.isPass ? XP_REWARDS.pass : XP_REWARDS.shot, spec.isPass ? 'pass' : 'shot');
  }
  // Authentic 3D kick spin (sidespin curve + topspin dip / backspin loft) + bouncing-ball aerial pop-up!
  const spinInfo = computeKickSpinAndPopup({
    ballVel: ball.velocity,
    ballPosY: preKickY,
    ballRadius: ball.r,
    kickerVel: avatar?.kinVel || { x: 0, z: 0 },
    isLoft: (spec.lift || 0) >= 4.2,
    isChip: (spec.lift || 0) >= 3.2 && (spec.speed || 0) <= 13.5,
  });
  ball.velocity.y += spinInfo.popupVyBonus;
  const curveSignSkill = (ball.position.x >= 0 ? -1 : 1);
  ball.angularVel.set(
    spinInfo.angularVel.x,
    spinInfo.angularVel.y + extraSkillSpinY * curveSignSkill,
    spinInfo.angularVel.z,
  );
  ball.position.y = Math.max(ball.position.y, ball.r + 0.03);
  ball.possessionLockTimer = 0.44;
  ball.gravityLockTimer = 0.45;
  ball.gravityFieldStrength = 0;
  state.carrierId = null;
  if (avatar) {
    ball.lastTouchTeam = avatar.team;
    ball.lastTouchId = avatar.id;
  }
  // Always replace or clear pending receiver switch so a shot/clearance NEVER retains an earlier pass switch!
  if (spec.receiverId) {
    ball.pendingReceiverId = spec.receiverId;
    ball.pendingSwitchTimer = 0.22;
  } else {
    ball.pendingReceiverId = null;
    ball.pendingSwitchTimer = 0;
  }
  audio.playKick(spec.flux, !!spec.isPass);
  const heroPreset = avatar?.id === primaryAvatar.id ? getSelectedCharacter() : null;
  const launchDir = tmp4.copy(ball.velocity);
  if (launchDir.lengthSq() > 1e-4) launchDir.normalize();
  else launchDir.set(direction.x, Math.max(0.22, (spec.lift || 2.0) / Math.max(8, spec.speed || 14)), direction.z).normalize();
  spawnKickArcVfx(ball.position, launchDir, {
    powered: !!spec.flux,
    color: spec.color || heroPreset?.accentColor || '#2de6ff',
    explosionColors: heroPreset?.explosionColors || null,
    scale: 0.65 * Math.min(1.15, heroPreset?.multipliers?.explosionScaleMul ?? 1.0),
  });
  if (spec.flux) {
    ball.fluxTimer = 2.6;
  } else {
    spawnShockwave(ball.position, spec.color || '#2de6ff', 1.8);
  }
};

const triggerKick = (
  who,
  { at = null, speed = 14.5, lift = 2.4, power = 1.4, flux = false, isPass = false, receiverId = null, color = '#2de6ff' } = {},
) => {
  if (!who.ready) return false;
  const avatar = getAvatarByChar(who);
  const from = who.getPosition(tmp1);
  const direction = (at ? tmp2.copy(at).sub(ball.position) : tmp2.copy(ball.position).sub(from))
    .setY(0)
    .normalize()
    .clone();
  if (direction.lengthSq() < 1e-4) direction.set(0, 0, -1);

  const distBall = Math.hypot(ball.position.x - from.x, ball.position.z - from.z);
  const footY = who.object?.position?.y || 0;
  const ballHeightAboveFoot = ball.position.y - footY;

  // Strict physical kick reach (<= 1.15m horiz, <= 1.25m high), or owned by carrierId (including mid-jump!).
  const isOwnedByKicker = !!(avatar && state.carrierId === avatar.id);
  if (
    !isOwnedByKicker &&
    (distBall > FIFA_CONTROL_CONFIG.immediateKickHorizMax ||
      ballHeightAboveFoot > FIFA_CONTROL_CONFIG.immediateKickVertMax ||
      ballHeightAboveFoot < -0.15)
  ) {
    return false;
  }

  if (avatar) {
    avatar.kickSwingTimer = 0.28;
    avatar.kinFacing.copy(direction).setY(0).normalize();
  }
  kickTouched.delete(who);
  applyKickImpulse(who, { speed, lift, flux, isPass, direction, receiverId, color }, direction);
  return true;
};

/**
 * Release the Artificial Gravity / Power Field and fire a ballistic aerial strike
 * downward/forward from above the pitch (continuous release velocity, zero teleport).
 */
const executeAerialStrike = (active, charge = 0.7, aim = null) => {
  const aimDir = aim ? shotAimVector(active, aim, tmp4) : getInputSteerDir(tmp4) || getWorldFacing(active, tmp4);
  const plan = computeDeterministicShotPlan({
    ballPos: { x: ball.position.x, y: ball.position.y, z: ball.position.z },
    aimDir: { x: aimDir.x, z: aimDir.z },
    charge,
    mode: 'aerial',
    powerActive: state.powerActive,
    energy: state.energy,
    pitch: PITCH_CONFIG,
  });
  const target = new THREE.Vector3(plan.targetX, 1.15, plan.targetZ);
  if (aim === 'dir') shotAimTarget(aimDir, target).setY(1.15);
  const delta = tmp2.subVectors(target, ball.position);
  const powered = state.powerActive || state.energy >= 18;
  const horizDir = tmp3.set(delta.x, 0, delta.z).normalize();

  const shotMulAir = active.id === primaryAvatar.id ? getSelectedCharacter().multipliers.shotPowerMul : 1.0;
  ball.velocity.set(horizDir.x * plan.speed * shotMulAir, plan.lift, horizDir.z * plan.speed * shotMulAir);
  tutorialShotSignal = true;
  ball.gravityLockTimer = 0.75;
  ball.possessionLockTimer = 0.55;
  ball.gravityFieldStrength = 0;
  ball.pendingReceiverId = null;
  ball.pendingSwitchTimer = 0;
  state.gravityFieldActive = false;
  state.jumpCarriedBall = false;
  state.carrierId = null;
  ball.lastTouchTeam = active.team;
  ball.lastTouchId = active.id;

  if (powered) {
    ball.fluxTimer = 2.8;
    state.energy = Math.max(0, state.energy - 18);
  }
  active.kickSwingTimer = 0.32;
  active.kinFacing.copy(horizDir);
  state.kicks += 1;
  state.aerialShots += 1;
  audio.playKick(true, false);
  spawnKickArcVfx(ball.position, horizDir, { powered: true, color: '#ffd24c' });
  spawnShockwave(new THREE.Vector3(ball.position.x, 0.04, ball.position.z), '#ffd24c', 3.8);
  showToast(powered ? 'AERIAL FLUX SHOT!' : 'AERIAL VOLLEY!', '#ffd24c');
  return true;
};

const doTackleOrBlock = (avatar = getActiveAvatar()) => {
  audio.unlock();
  avatar.shieldRoll = Math.random();
  const seq = avatar.char.controller?.action?.name;
  if (
    !avatar.char.ready ||
    !avatar.char.controller ||
    avatar.injuredTimer > 0 ||
    seq === 'tackle' ||
    seq === 'block' ||
    avatar.tackleCooldown > 0
  ) {
    return false;
  }
  avatar.char.cancelInteraction?.();
  const pPos = avatar.char.getPosition(tmp1);
  const toBall = tmp2.subVectors(ball.position, pPos).setY(0);
  const dist = toBall.length();
  const ballSpeed = Math.hypot(ball.velocity.x, ball.velocity.z);
  const ballComingToward =
    ballSpeed > 5.8 && dist > 0.1 && tmp3.copy(ball.velocity).setY(0).normalize().dot(toBall.clone().normalize()) < -0.25;
  const mode = ballComingToward ? 'block' : 'tackle';

  const pose = avatar.char.controller.pose;
  const [gx, gy] = SOMA_RIG.ground(pose);
  const heading = dist > 0.25 ? avatar.char._toG1Direction(toBall.normalize()) : SOMA_RIG.heading(pose);

  const steps = buildTackleSteps({ x: gx, y: gy, heading, mode });
  avatar.char.controller.perform(steps, { name: mode, hold: false });
  avatar.tackleCooldown = avatar.id === state.activeId ? 1.05 : 3.2;
  avatar.attackLungeTimer = 0.36;
  avatar.attackIsSlide = false;
  avatar.attackSpeed = Math.max(Math.hypot(avatar.kinVel.x, avatar.kinVel.z), 4.5);
  tackleContacted.delete(avatar.id);
  if (avatar.id === state.activeId) {
    audio.playTackle();
    showToast(mode === 'block' ? 'BLOCK!' : 'TACKLE!', '#ff6b86');
  }
  return true;
};

/**
 * V22 Classic FIFA 'A' without ball: Real Lunge-Slide DIRECTLY into the ball (3.5-4.5m turf slide)!
 * When the ball is loose or within 6.5m, aims straight at ball + velocity lead instead of a distant opponent.
 */
const doSlideAttack = (avatar = getActiveAvatar()) => {
  audio.unlock();
  if (mpClient.connected && mpClient.latestView && state.mode === 'match' && avatar.id === state.activeId) {
    mpClient.queueAction('slide', 0.6);
    return true;
  }
  if (!avatar.char.ready || !avatar.char.controller || avatar.injuredTimer > 0 || avatar.tackleCooldown > 0) {
    return false;
  }
  avatar.char.cancelInteraction?.();
  const pPos = avatar.char.getPosition(tmp1);

  const carrier = state.carrierId ? rosterById.get(state.carrierId) : null;
  const ballDist = Math.hypot(ball.position.x - pPos.x, ball.position.z - pPos.z);

  // V22 Fix: when ball is loose OR within 6.5m, aim lunge DIRECTLY at the ball (with velocity lead)!
  let targetPos = new THREE.Vector3(
    ball.position.x + ball.velocity.x * 0.16,
    0,
    ball.position.z + ball.velocity.z * 0.16,
  );
  if (carrier && carrier.team !== avatar.team && carrier.char.ready && ballDist > 6.5) {
    targetPos = carrier.char.getPosition(new THREE.Vector3());
  } else if (carrier && carrier.team === avatar.team && ballDist > 6.5) {
    let bestD = Infinity;
    for (const opp of roster) {
      if (!opp.char.ready || opp.team === avatar.team || opp.role === 'keeper' || opp.injuredTimer > 0) continue;
      const op = opp.char.getPosition(tmp4);
      const d = Math.hypot(op.x - pPos.x, op.z - pPos.z);
      if (d < bestD) {
        bestD = d;
        targetPos = op.clone();
      }
    }
  }

  const toTgt = tmp2.subVectors(targetPos, pPos).setY(0);
  const dist = toTgt.length();
  const lungeDir = dist > 0.12 ? toTgt.clone().divideScalar(dist) : getWorldFacing(avatar, new THREE.Vector3());
  avatar.kinFacing.copy(lungeDir);

  const curSpd = Math.hypot(avatar.kinVel.x, avatar.kinVel.z);
  const lungeSpd = Math.max(curSpd + 4.0, avatar.id === state.activeId && state.powerActive ? 13.6 : 12.0);
  avatar.kinVel.set(lungeDir.x * lungeSpd, 0, lungeDir.z * lungeSpd);
  avatar.attackLungeTimer = 0.52;
  avatar.attackIsSlide = true;
  avatar.attackSpeed = lungeSpd;
  avatar.tackleCooldown = avatar.id === state.activeId ? 0.95 : 3.2;
  tackleContacted.delete(avatar.id);

  // Play outstretched low-slide tackle animation clip (zero-latency SLERP blend!)
  if (typeof avatar.char.playAction === 'function') {
    avatar.char.playAction('slide_tackle', { duration: 0.52, blendIn: 0.08, blendOut: 0.18 });
  } else {
    const pose = avatar.char.controller.pose;
    const [gx, gy] = SOMA_RIG.ground(pose);
    const heading = avatar.char._toG1Direction(lungeDir);
    avatar.char.controller.perform(buildTackleSteps({ x: gx, y: gy, heading, mode: 'tackle' }), { name: 'tackle', hold: false });
  }
  fluxVfx.spawnGroundDecal(pPos, {
    kind: 'dustring',
    colorA: '#e8f6ff',
    colorB: '#5a7f6c',
    startScale: 0.55,
    endScale: 2.2,
    life: 0.36,
  });
  if (avatar.id === state.activeId) {
    audio.playTackle();
    spawnShockwave(pPos, '#ff4d6d', 1.75, 0.28);
    showToast('SLIDE TACKLE!', '#ff4d6d');
  }
  return true;
};

/**
 * V22 Helper: Detonate an active Ultimate shot (KIRA Cryo Dome / NOVA Supernova / ZANE Electric Storm)
 * on contact with goalkeeper, defender, turf, border, or goal!
 */
const detonateUltimateBall = (impactPos = ball.position) => {
  if (!ball.ultTag) return false;
  const tag = ball.ultTag;
  const heroId = ball.ultHeroId || 'kira';
  const blastR = ball.ultBlastRadius || 5.6;
  const kbSpd = ball.ultKnockbackSpeed || 10.5;
  ball.ultTag = null;
  ball.ultHeroId = null;
  ball.ultBlastRadius = 0;
  ball.ultKnockbackSpeed = 0;

  fluxVfx.spawnUltExplosion(impactPos, { heroId, scale: heroId === 'nova' ? 1.85 : 1.55 });
  audio.playKick(true, false);
  crowdExcitement = Math.min(1, crowdExcitement + 0.75);

  // Apply hero-specific radial impact (NOVA blasts rivals flying backward + knockdown; KIRA cryo-slows!)
  for (const opp of roster) {
    if (!opp.char.ready || opp.team === 'blue' || opp.injuredTimer > 0) continue;
    const op = opp.char.getPosition(tmp4);
    const dx = op.x - impactPos.x;
    const dz = op.z - impactPos.z;
    const d = Math.hypot(dx, dz);
    if (d <= blastR) {
      if (tag === 'nova_supernova' || tag === 'zane_thunder_strike') {
        const nx = d > 1e-4 ? dx / d : 0;
        const nz = d > 1e-4 ? dz / d : -1;
        opp.kinVel.set(nx * kbSpd, 0, nz * kbSpd);
        opp.knockbackSlideTimer = 0.58;
        opp.stunCooldown = Math.max(opp.stunCooldown, 1.4);
        if (opp.role !== 'keeper' && tag === 'nova_supernova') {
          opp.injuredDuration = 2.6;
          opp.injuredTimer = 2.6;
          opp.injuredElapsed = 0;
          opp.char.playAction?.('knockdown_fall', { duration: 0.54, blendIn: 0.08, blendOut: 0.18, hold: true });
          opp.rig?.setInjuredBadge?.(true);
        }
      } else if (tag === 'kira_cryo_cannon') {
        opp.cryoSlowTimer = Math.max(opp.cryoSlowTimer || 0, 2.5);
        opp.cryoSlowMul = 0.35;
      }
    }
  }
  return true;
};

const computeUltCastBlend = (timer) => {
  if (!timer || timer <= 0) return 0;
  const elapsed = Math.max(0, 1.1 - timer);
  const rise = Math.min(1, elapsed / 0.14);
  const fall = Math.min(1, timer / 0.24);
  return Math.max(0, Math.min(1, rise * fall));
};

const triggerUltScreenFlash = (heroId) => {
  if (heroId !== 'zane') return;
  state.ultFlashTimer = 0.28;
  const el = $('ult-screen-flash');
  if (el) el.classList.add('active');
};

const collectNearbyRivalPositions = (casterTeam, centerPos, maxDist = 11.0, limit = 3) => {
  const out = [];
  for (const r of roster) {
    if (!r.char?.ready || r.team === casterTeam || r.role === 'keeper') continue;
    const rp = r.char.getPosition(tmp4);
    const d = Math.hypot(rp.x - centerPos.x, rp.z - centerPos.z);
    if (d <= maxDist) out.push({ x: rp.x, z: rp.z, d });
  }
  out.sort((a, b) => a.d - b.d);
  return out.slice(0, limit);
};

/**
 * V28 3 Completely Distinct Small-Magic POV + 3P Magic-Spell Ultimates ([Q] / Mobile ULT Medallion):
 *  - KIRA #9: CRYO-VORTEX (7.5m Cyan Rune Circle + 12m Swirling 3D Tornado + 24 Frost Shards + 2.8s freeze)
 *  - NOVA #7: VOID SINGULARITY (Hovering Black Hole + 3 Sky Halos pulling rivals/ball 1.1s -> Supernova!)
 *  - ZANE #11: THUNDERSTRIKE TEMPEST (6.8m Gold Rune Circle + 2 Sky Halos + 3 Sky-to-Turf Lightning Pillars + 5s Overdrive)
 */
const _ultPlayerPos = new THREE.Vector3();
const _ultFacing = new THREE.Vector3();
const _ultStrikePos = new THREE.Vector3();
const _ballVelDir = new THREE.Vector3();
const _preNeuralPos = new THREE.Vector3();
const _pivotBefore = new THREE.Vector3();
const _followDelta = new THREE.Vector3();
const _bannerCamFwd = new THREE.Vector3();
const _povEyeScratch = new THREE.Vector3();
const _sepEntitiesPool = Array.from({ length: 12 }, () => ({
  entry: null, id: '', x: 0, z: 0, y: 0, vx: 0, vz: 0,
  isKeeper: false, isNorth: false, diveRollRad: 0, diveDir: 0,
}));
const _sepEntitiesActive = [];
const _sweptPosObj = { x: 0, z: 0 };
const _sweptVelObj = { x: 0, z: 0 };
const _sweptBallObj = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0.165 };
const _sweptArgs = { pos: _sweptPosObj, vel: _sweptVelObj, dt: 0, playerRadius: 0.55, pitch: null, playerY: 0, ignoreBall: true, ball: null };
const _bndPosObj = { x: 0, z: 0 };
const _bndPrevObj = { x: 0, z: 0 };
const _bndVelObj = { x: 0, z: 0 };
const _bndArgs = { pos: _bndPosObj, prevPos: _bndPrevObj, vel: _bndVelObj, playerRadius: 0.55, pitch: null, playerY: 0 };
const _selVisOpts = { active: false, passTarget: false, hasBall: false, timeSec: 0 };
const _vfxUpdateOpts = { firstPersonView: false, activeId: null };
const _handOrbOpts = { active: false, heroId: 'kira', leftHandPos: null, rightHandPos: null, fallbackPos: null, blend: 0, camera: null, firstPersonView: false };
const _chaseCamOpts = { focus: null, yaw: 0, hipsY: 1, sprinting: false, ballPos: null };
const _contVfxOpts = { active: null, heroPreset: null, pWorld: null, hipsPos: null, activeGroundSpd: 0, activeMovingNow: false, jumping: false };
const _ballRib0Opts = { x: 0, y: 0, z: 0, ownerId: '__ball__', coreColor: '#d8f6ff', edgeColor: '#1888ff', width: 0.14, mode: RibbonMode.CAMERA, active: false, dt: 1 / 60 };
const _ballRib1Opts = { x: 0, y: 0, z: 0, ownerId: '__ball_outer__', coreColor: '#1888ff', edgeColor: '#1864ff', width: 0.36, mode: RibbonMode.CAMERA, active: false, dt: 1 / 60 };
const _npcRibOpts = { x: 0, y: 0.96, z: 0, ownerId: '', coreColor: '#7ef6ff', edgeColor: '#1878ff', width: 0.64, mode: RibbonMode.UPRIGHT, active: false, dt: 1 / 60 };
const _anatFlowOpts = { active: false, leftHand: null, rightHand: null, leftFoot: null, rightFoot: null, hips: null, chest: null, facing: null, coreColor: '#88f8ff', edgeColor: '#1b64ff', dt: 1 / 60 };

const doHeroUltimate = ({ force = false } = {}) => {
  audio.unlock();
  if (mpClient.connected && mpClient.latestView && state.mode === 'match') {
    if (!force && state.ultCharge < ULT_CONFIG.maxCharge - 0.5) {
      showToast(`ULT ${Math.floor(state.ultCharge)}% CHARGING`, '#ffd84d');
      return { fired: false, reason: 'charging', ultCharge: state.ultCharge };
    }
    mpClient.queueUltimate();
    return { fired: true, routedToServer: true };
  }
  const active = getActiveAvatar();
  if (!active || !active.char.ready || active.injuredTimer > 0) return { fired: false, reason: 'not_ready' };
  if (!force && state.ultCharge < ULT_CONFIG.maxCharge - 0.5) {
    showToast(`ULT ${Math.floor(state.ultCharge)}% CHARGING`, '#ffd84d');
    return { fired: false, reason: 'charging', ultCharge: state.ultCharge };
  }

  const preset = getSelectedCharacter();
  const pPos = active.char.getPosition(_ultPlayerPos);
  const facing = getWorldFacing(active, _ultFacing);
  const plan = computeHeroUltimatePlan({
    heroId: preset.id,
    playerPos: { x: pPos.x, y: pPos.y, z: pPos.z },
    playerFacing: { x: facing.x, z: facing.z },
    ballPos: { x: ball.position.x, y: ball.position.y, z: ball.position.z },
    hasBall: state.carrierId === active.id,
    targetGoalZ: PITCH_CONFIG.northGoalZ,
  });

  state.ultCharge = 0;
  state.ultsFired += 1;
  state.ultCastTimer = 1.1;
  state.ultCastHero = preset.id;
  state.lastUltHero = preset.id;
  active.ultCastTimer = 1.1;
  active.ultCastHero = preset.id;
  state.hitstopTimer = Math.max(state.hitstopTimer, 0.04);
  active.char.playAction?.('ult_blast', { duration: 0.62, blendIn: 0.07, blendOut: 0.18 });
  audio.playKick(true, false);
  crowdExcitement = Math.min(1, crowdExcitement + 0.9);
  showToast(plan.title, plan.colorA);
  triggerUltScreenFlash(preset.id);

  const rivalTargets = preset.id === 'zane' ? collectNearbyRivalPositions(active.team, pPos, 11.0, 3) : null;
  fluxVfx.spawnHeroUltSpell(pPos, { heroId: preset.id, dir: facing, rivalPositions: rivalTargets, ballPos: ball.position });

  if (plan.mode === 'cryo_cannon') {
    // KIRA #9. CRYO-VORTEX: freezes rivals within 7.5m (2.8s), pulls loose ball OR rockets curved Glacial Cyclone Shot!
    for (const opp of roster) {
      if (!opp.char.ready || opp.team === active.team) continue;
      const op = opp.char.getPosition(tmp4);
      if (Math.hypot(op.x - pPos.x, op.z - pPos.z) <= plan.cryo.slowRadius) {
        opp.cryoSlowTimer = plan.cryo.slowSec;
        opp.cryoSlowMul = plan.cryo.slowMul;
        opp.kinVel.multiplyScalar(plan.cryo.slowMul);
      }
    }
    if (plan.shot) {
      const strikePos = _ultStrikePos.copy(pPos).addScaledVector(facing, 0.68);
      ball.position.set(strikePos.x, Math.max(ball.r + 0.12, 0.35), strikePos.z);
      ball.velocity.set(plan.shot.vx, plan.shot.vy, plan.shot.vz);
      ball.angularVel.set(0, plan.shot.spinY, 0);
      ball.possessionLockTimer = 0.45;
      ball.fluxTimer = 3.5;
      ball.ultTag = plan.shot.ultTag;
      ball.ultHeroId = 'kira';
      ball.ultBlastRadius = plan.shot.blastRadius;
      ball.ultKnockbackSpeed = 8.5;
      ball.lastTouchTeam = active.team;
      ball.lastTouchId = active.id;
      state.carrierId = null;
      state.kicks += 1;
    } else if (!state.carrierId) {
      const dBall = Math.hypot(ball.position.x - pPos.x, ball.position.z - pPos.z);
      if (dBall <= plan.cryo.magneticPullRadius && dBall > 0.2) {
        ball.velocity.set(((pPos.x - ball.position.x) / dBall) * 12.5, 1.2, ((pPos.z - ball.position.z) / dBall) * 12.5);
        ball.fluxTimer = Math.max(ball.fluxTimer || 0, 2.2);
      }
    }
  } else if (plan.mode === 'void_singularity') {
    // NOVA #7. VOID SINGULARITY: 1.1s gravitational pull phase (5.2m ahead) -> colossal Supernova blast + knockback + Meteor Shot!
    const singX = Math.max(-halfW + 1.5, Math.min(halfW - 1.5, pPos.x + facing.x * 5.2));
    const singZ = Math.max(-halfL + 1.5, Math.min(halfL - 1.5, pPos.z + facing.z * 5.2));
    state.localSingularity = {
      ownerId: active.id,
      team: active.team,
      x: singX,
      z: singZ,
      timer: plan.singularity.durationSec,
      plan,
    };
  } else if (plan.mode === 'overdrive') {
    // ZANE #11. THUNDERSTRIKE TEMPEST: shocks/stuns rivals within 6.8m (1.6s), refills Flux 100%, 5s Hyper-Volt Overdrive!
    state.overdriveTimer = plan.overdrive.durationSec;
    state.overdriveOwnerId = active.id;
    state.thunderStrikeArmed = true;
    state.energy = 100;
    state.energyExhausted = false;
    for (const opp of roster) {
      if (!opp.char.ready || opp.team === active.team || opp.role === 'keeper') continue;
      const op = opp.char.getPosition(tmp4);
      const dx = op.x - pPos.x;
      const dz = op.z - pPos.z;
      const d = Math.hypot(dx, dz);
      if (d <= (plan.tempest?.shockRadius || 6.8)) {
        const nx = d > 1e-4 ? dx / d : 0;
        const nz = d > 1e-4 ? dz / d : -1;
        opp.kinVel.set(nx * 5.8, 0, nz * 5.8);
        opp.stunCooldown = Math.max(opp.stunCooldown || 0, plan.tempest?.stunSec || 1.6);
        if (state.carrierId === opp.id) {
          state.carrierId = null;
          ball.possessionLockTimer = 0.18;
          ball.velocity.set(nx * 4.5, 1.6, nz * 4.5);
        }
      }
    }
    active.kinVel.set(plan.overdrive.dashVx, 0, plan.overdrive.dashVz);
    const dLen = Math.hypot(plan.overdrive.dashVx, plan.overdrive.dashVz) || 1;
    active.kinFacing.set(plan.overdrive.dashVx / dLen, 0, plan.overdrive.dashVz / dLen);
  }

  return { fired: true, plan };
};

// Pre-allocated scratch structs for Hero Skills [F]/[R] & 120Hz zero-alloc ball spin step
const _skillFromPos = new THREE.Vector3();
const _skillArrivalPos = new THREE.Vector3();
const _skillDirScratch = { x: 0, z: -1 };
const _spinStepOut = {
  grounded: false,
  spinSpeed: 0,
  spinAxis: { x: 1, y: 0, z: 0 },
  spinAngleRad: 0,
  magnusAccel: { x: 0, y: 0, z: 0 },
};

const awardXp = (amount, reason = '') => {
  if (!amount || amount <= 0) return { level: state.playerLevel, totalXp: state.playerXp, leveledUp: false };
  const prevLevel = state.playerLevel || 1;
  state.playerXp = (state.playerXp || 0) + Math.floor(amount);
  writePlayerXp(state.playerXp);
  const nextLevel = getLevelFromXp(state.playerXp);
  state.playerLevel = nextLevel;
  let leveledUp = false;
  if (nextLevel > prevLevel) {
    leveledUp = true;
    const preset = getSelectedCharacter();
    const s2Name = preset.skills?.[1]?.name?.toUpperCase() || 'SKILL 2';
    const msg =
      nextLevel === 2
        ? `LEVEL 2 · ${s2Name} UNLOCKED! [R]`
        : `LEVEL ${nextLevel} · FLUX OVERCLOCKED!`;
    showToast(msg, '#ffd84d');
    audio.playKick(true, false);
    const active = getActiveAvatar();
    if (active?.char?.ready) {
      const p = active.char.getPosition(tmp1);
      fluxVfx.spawnGroundDecal(p, {
        kind: 'shockwave',
        colorA: '#ffd84d',
        colorB: preset.accentColor || '#38ebff',
        startScale: 0.7,
        endScale: 3.8,
        life: 0.55,
      });
    }
    syncPickerUI();
  }
  return { level: nextLevel, totalXp: state.playerXp, leveledUp, reason };
};

/**
 * Per-character unique tactical Flux Skills ([F] Skill 1 @ Lv1, [R] Skill 2 @ Lv2):
 * Works smoothly in training & local 3v3 and runs local Flux VFX safely in live 3v3 MP.
 */
const doHeroSkill = (slot = 1, { force = false } = {}) => {
  const sSlot = slot === 2 ? 2 : 1;
  audio.unlock();
  const active = getActiveAvatar();
  if (!active || !active.char.ready || active.injuredTimer > 0) return { fired: false, reason: 'not_ready' };
  const preset = getSelectedCharacter();
  const skillDef = preset.skills?.[sSlot - 1] || preset.skills?.[0];
  if (sSlot === 2 && !force && (state.playerLevel || 1) < 2) {
    showToast(`LEVEL 2 REQUIRED · ${skillDef?.name?.toUpperCase() || 'SKILL 2'}`, '#ffd84d');
    return { fired: false, reason: 'locked', requiredLevel: 2 };
  }
  const curCd = sSlot === 1 ? state.skill1Cd : state.skill2Cd;
  if (!force && curCd > 0.05) {
    showToast(`${skillDef?.name?.toUpperCase() || 'SKILL'} · ${Math.ceil(curCd)}S`, preset.accentColor);
    return { fired: false, reason: 'cooldown', remainingSec: curCd };
  }

  const pPos = active.char.getPosition(_ultPlayerPos);
  const facing = getWorldFacing(active, _ultFacing);
  const plan = computeHeroSkillPlan({
    heroId: preset.id,
    slot: sSlot,
    level: state.playerLevel || 1,
    playerPos: pPos,
    playerFacing: facing,
    ballPos: ball.position,
  });

  if (sSlot === 1) {
    state.skill1Cd = plan.cooldownSec;
    state.skill1MaxCd = plan.cooldownSec;
  } else {
    state.skill2Cd = plan.cooldownSec;
    state.skill2MaxCd = plan.cooldownSec;
  }
  state.skillsFired = (state.skillsFired || 0) + 1;
  state.ultCharge = addUltCharge(state.ultCharge, 8);
  crowdExcitement = Math.min(1, crowdExcitement + 0.32);
  audio.playKick(true, false);
  showToast(plan.title, plan.colorA);

  const isLiveMp = mpClient.connected && mpClient.latestView && state.mode === 'match';
  _skillDirScratch.x = plan.dirX ?? facing.x;
  _skillDirScratch.z = plan.dirZ ?? facing.z;

  if (isLiveMp) {
    // Live MP safety: trigger crisp client Flux VFX + local cooldown without fighting server positions
    fluxVfx.spawnHeroSkillVfx(pPos, { heroId: preset.id, slot: sSlot, dir: _skillDirScratch });
    return { fired: true, plan, liveMp: true };
  }

  if (plan.id === 'frost_dash') {
    active.kinVel.set(plan.dirX * plan.dashSpeed, 0, plan.dirZ * plan.dashSpeed);
    active.kinFacing.set(plan.dirX, 0, plan.dirZ);
    state.skillBoostTimer = Math.max(state.skillBoostTimer || 0, 1.4);
    for (const opp of roster) {
      if (!opp.char.ready || opp.team === active.team || opp.role === 'keeper') continue;
      const op = opp.char.getPosition(tmp4);
      if (Math.hypot(op.x - pPos.x, op.z - pPos.z) <= plan.chillRadius) {
        opp.cryoSlowTimer = Math.max(opp.cryoSlowTimer || 0, plan.slowSec);
        opp.cryoSlowMul = Math.min(opp.cryoSlowMul || 1.0, plan.slowMul);
        opp.kinVel.multiplyScalar(plan.slowMul);
      }
    }
    fluxVfx.spawnHeroSkillVfx(pPos, { heroId: 'kira', slot: 1, dir: _skillDirScratch });
  } else if (plan.id === 'cryo_wave') {
    state.skillShotArmed = plan.armShotKind;
    state.skillShotPowerMul = plan.armShotPowerMul;
    state.skillShotSpinY = plan.armShotSpinY;
    for (const opp of roster) {
      if (!opp.char.ready || opp.team === active.team || opp.role === 'keeper') continue;
      const op = opp.char.getPosition(tmp4);
      const dx = op.x - pPos.x;
      const dz = op.z - pPos.z;
      const d = Math.hypot(dx, dz);
      if (d <= plan.radius) {
        const nx = d > 1e-4 ? dx / d : facing.x;
        const nz = d > 1e-4 ? dz / d : facing.z;
        opp.kinVel.set(nx * plan.pushSpeed, 0, nz * plan.pushSpeed);
        opp.cryoSlowTimer = Math.max(opp.cryoSlowTimer || 0, plan.slowSec);
        opp.cryoSlowMul = Math.min(opp.cryoSlowMul || 1.0, plan.slowMul);
      }
    }
    fluxVfx.spawnHeroSkillVfx(pPos, { heroId: 'kira', slot: 2, dir: _skillDirScratch });
  } else if (plan.id === 'void_blink') {
    _skillFromPos.copy(pPos);
    const destX = pPos.x + plan.dirX * plan.warpDist;
    const destZ = pPos.z + plan.dirZ * plan.warpDist;
    _bndPosObj.x = destX;
    _bndPosObj.z = destZ;
    _bndPrevObj.x = pPos.x;
    _bndPrevObj.z = pPos.z;
    _bndVelObj.x = plan.dirX * plan.dashSpeed;
    _bndVelObj.z = plan.dirZ * plan.dashSpeed;
    _bndArgs.pitch = PITCH_PHYSICS;
    _bndArgs.playerY = active.char.object.position.y || 0;
    const bnd = enforceSolidPlayerBounds(_bndArgs);
    active.char.object.position.x += bnd.pos.x - pPos.x;
    active.char.object.position.z += bnd.pos.z - pPos.z;
    active.char.object.updateMatrixWorld(true);
    active.kinVel.set(plan.dirX * plan.dashSpeed * 0.72, 0, plan.dirZ * plan.dashSpeed * 0.72);
    active.kinFacing.set(plan.dirX, 0, plan.dirZ);
    _skillArrivalPos.set(bnd.pos.x, pPos.y, bnd.pos.z);
    if (state.carrierId === active.id) {
      ball.position.x = bnd.pos.x + plan.dirX * 0.65;
      ball.position.z = bnd.pos.z + plan.dirZ * 0.65;
    }
    fluxVfx.spawnHeroSkillVfx(_skillArrivalPos, { heroId: 'nova', slot: 1, dir: _skillDirScratch, fromPos: _skillFromPos });
  } else if (plan.id === 'rift_pull') {
    const cx = Math.max(-halfW + 1.2, Math.min(halfW - 1.2, plan.centerX));
    const cz = Math.max(-halfL + 1.2, Math.min(halfL - 1.2, plan.centerZ));
    _skillArrivalPos.set(cx, 0, cz);
    // Tug ball toward Nova/rift center if within radius and not held by active player
    if (state.carrierId !== active.id) {
      const bdx = pPos.x - ball.position.x;
      const bdz = pPos.z - ball.position.z;
      const bd = Math.hypot(bdx, bdz);
      if (bd > 0.35 && bd <= plan.radius + 1.5) {
        if (state.carrierId) {
          const holder = rosterById.get(state.carrierId);
          if (holder && holder.role !== 'keeper' && holder.team !== active.team) {
            state.carrierId = null;
            ball.possessionLockTimer = 0.22;
          }
        }
        if (!state.carrierId) {
          ball.velocity.set((bdx / bd) * plan.ballPullSpeed, Math.max(1.2, ball.velocity.y * 0.4), (bdz / bd) * plan.ballPullSpeed);
          ball.fluxTimer = Math.max(ball.fluxTimer || 0, 1.8);
        }
      }
    }
    for (const opp of roster) {
      if (!opp.char.ready || opp.team === active.team || opp.role === 'keeper') continue;
      const op = opp.char.getPosition(tmp4);
      const dx = cx - op.x;
      const dz = cz - op.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.3 && d <= plan.radius) {
        opp.kinVel.set((dx / d) * plan.rivalPullSpeed, 0, (dz / d) * plan.rivalPullSpeed);
        opp.cryoSlowTimer = Math.max(opp.cryoSlowTimer || 0, plan.slowSec);
        opp.cryoSlowMul = Math.min(opp.cryoSlowMul || 1.0, plan.slowMul);
      }
    }
    fluxVfx.spawnHeroSkillVfx(_skillArrivalPos, { heroId: 'nova', slot: 2, dir: _skillDirScratch });
  } else if (plan.id === 'volt_surge') {
    active.kinVel.set(plan.dirX * plan.dashSpeed, 0, plan.dirZ * plan.dashSpeed);
    active.kinFacing.set(plan.dirX, 0, plan.dirZ);
    state.energy = Math.min(100, (state.energy || 0) + plan.fluxGain);
    state.energyExhausted = false;
    state.skillBoostTimer = Math.max(state.skillBoostTimer || 0, plan.boostSec);
    fluxVfx.spawnHeroSkillVfx(pPos, { heroId: 'zane', slot: 1, dir: _skillDirScratch });
  } else if (plan.id === 'arc_jolt') {
    state.skillShotArmed = plan.armShotKind;
    state.skillShotPowerMul = plan.armShotPowerMul;
    state.skillShotSpinY = 0;
    for (const opp of roster) {
      if (!opp.char.ready || opp.team === active.team || opp.role === 'keeper') continue;
      const op = opp.char.getPosition(tmp4);
      const dx = op.x - pPos.x;
      const dz = op.z - pPos.z;
      const d = Math.hypot(dx, dz);
      if (d <= plan.radius) {
        const nx = d > 1e-4 ? dx / d : facing.x;
        const nz = d > 1e-4 ? dz / d : facing.z;
        opp.kinVel.set(nx * plan.knockbackSpeed, 0, nz * plan.knockbackSpeed);
        opp.stunCooldown = Math.max(opp.stunCooldown || 0, plan.stunSec);
        if (state.carrierId === opp.id) {
          state.carrierId = null;
          ball.possessionLockTimer = 0.22;
          ball.velocity.set(-nx * 4.2, 1.5, -nz * 4.2);
          awardXp(XP_REWARDS.tackle, 'jolt_strip');
        }
      }
    }
    fluxVfx.spawnHeroSkillVfx(pPos, { heroId: 'zane', slot: 2, dir: _skillDirScratch });
  }

  return { fired: true, plan };
};

/**
 * Classic FIFA 'A' with ball: High Lofted Shot / Lob (lift 8.5..12.5 m/s, speed 14..21 m/s)
 * arcing cleanly over defenders and goalkeeper!
 */
const doLoftedShot = (charge = 0.55) => {
  audio.unlock();
  if (mpClient.connected && mpClient.latestView && state.mode === 'match') {
    mpClient.queueAction('loft', charge);
    return true;
  }
  const active = getActiveAvatar();
  if (!active.char.ready || active.injuredTimer > 0) return false;
  const pPos = active.char.getPosition(tmp1);
  const dist = Math.hypot(ball.position.x - pPos.x, ball.position.z - pPos.z);

  // V23 KeyA Power Header: whenever ball is airborne nearby (y >= 0.90m, dist <= 2.5m), trigger leaping header!
  if (doAirbornePowerHeader(active)) return true;

  const activeOwnsBall = state.carrierId === active.id;
  if (!activeOwnsBall && dist > FIFA_CONTROL_CONFIG.immediateKickHorizMax) {
    return doSlideAttack(active);
  }

  const aimDir = getInputSteerDir(tmp4) || getWorldFacing(active, tmp4);
  const plan = computeLoftedShotPlan({
    ballPos: { x: ball.position.x, y: ball.position.y, z: ball.position.z },
    aimDir: { x: aimDir.x, z: aimDir.z },
    charge,
    powerActive: state.powerActive,
    energy: state.energy,
    pitch: PITCH_CONFIG,
  });
  const shotMul = active.id === primaryAvatar.id ? getSelectedCharacter().multipliers.shotPowerMul : 1.0;
  const target = new THREE.Vector3(plan.targetX, 0, plan.targetZ);
  const ok = triggerKick(active.char, {
    at: target,
    speed: plan.speed * shotMul,
    lift: plan.lift,
    power: plan.power * shotMul,
    flux: plan.flux,
    isPass: false,
    color: active.id === primaryAvatar.id ? getSelectedCharacter().accentColor : '#7cf2ff',
  });
  if (ok) {
    state.kicks += 1;
    state.lobPasses += 1;
    tutorialShotSignal = true;
    if (plan.flux) {
      state.energy = Math.max(0, state.energy - 14);
      if (state.energy <= 2) state.energyExhausted = true;
      showToast('FLUX LOFTED SHOT!', '#7cf2ff');
    } else {
      showToast('LOFTED SHOT!', '#7cf2ff');
    }
  }
  return ok;
};

/**
 * V23 KeyA Leaping Power Header:
 * Triggers whenever the ball is airborne nearby (ball.y >= 0.90m, horizDist <= 2.5m),
 * whether grounded or mid-air, does NOT require owning the ball!
 * Auto-hops toward ball height if grounded, plays jump_header, and smashes ball 20-26 m/s toward goal/aim!
 */
const doAirbornePowerHeader = (avatar = getActiveAvatar()) => {
  if (!avatar?.char?.ready || avatar.injuredTimer > 0 || ball.possessionLockTimer > 0) return false;
  const pPos = avatar.char.getPosition(tmp1);
  const horizDist = Math.hypot(ball.position.x - pPos.x, ball.position.z - pPos.z);
  if (ball.position.y < 0.90 || horizDist > 2.5) return false;

  if (mpClient.connected && mpClient.latestView && state.mode === 'match' && avatar.id === state.activeId) {
    mpClient.queueAction('slide', 0.8);
    return true;
  }

  // Auto-hop up toward airborne ball height if currently grounded
  const curJumpY = avatar.char.object?.position?.y || 0;
  const isPowered = (avatar.id === state.activeId && (state.powerActive || state.jumpArcPowered)) || !!avatar.npcBoostActive;
  if (curJumpY < 0.16 && avatar.id === state.activeId) {
    state.jumpArcActive = true;
    state.jumpArcPowered = isPowered;
    state.jumpCarriedBall = false;
    state.jumpArcTime = 0.08;
    state.jumpArcOwnerId = avatar.id;
    const hopY = Math.min(1.10, Math.max(0.45, ball.position.y - 0.65));
    state.jumpExtraY = hopY;
    avatar.char.object.position.y = hopY;
  }
  avatar.char.playAction?.('jump_header', { duration: 0.48, blendIn: 0.06, blendOut: 0.14 });

  const goalZ = avatar.team === 'blue' ? PITCH_CONFIG.northGoalZ : PITCH_CONFIG.southGoalZ;
  const oppKeeper = roster.find((r) => r.role === 'keeper' && r.team !== avatar.team);
  const keeperX = oppKeeper?.char?.ready ? oppKeeper.char.getPosition(tmp4).x : 0;
  const cornerX = keeperX >= 0 ? -2.0 : 2.0;
  const aimDir = avatar.id === state.activeId ? (getInputSteerDir(tmp2) || getWorldFacing(avatar, tmp2)) : getWorldFacing(avatar, tmp2);
  const dx = (cornerX - ball.position.x) * 0.56 + aimDir.x * 6.0;
  const dz = (goalZ - ball.position.z) * 0.72 + aimDir.z * 6.0;
  const dLen = Math.hypot(dx, dz) || 1;
  const nx = dx / dLen;
  const nz = dz / dLen;
  const hdrPreset = avatar.id === primaryAvatar.id ? getSelectedCharacter() : null;
  const hdrMul = hdrPreset?.multipliers?.headerPowerMul ?? 1.0;
  const spd = Math.min(26.5, Math.max(20.0, (isPowered ? 25.2 : 21.6) * hdrMul));

  ball.velocity.set(nx * spd, isPowered ? 1.9 : 1.45, nz * spd);
  ball.possessionLockTimer = 0.45;
  ball.gravityLockTimer = 0.55;
  ball.gravityFieldStrength = 0;
  ball.pendingReceiverId = null;
  ball.pendingSwitchTimer = 0;
  state.carrierId = null;
  state.gravityFieldActive = false;
  state.jumpCarriedBall = false;
  ball.lastTouchTeam = avatar.team;
  ball.lastTouchId = avatar.id;
  avatar.headerNodTimer = 0.42;
  avatar.kinFacing.set(nx, 0, nz).normalize();

  if (isPowered) {
    ball.fluxTimer = 2.8;
    if (avatar.id === state.activeId) {
      state.energy = Math.max(0, state.energy - 5);
      if (state.energy <= 1) state.energyExhausted = true;
    }
  }
  state.kicks += 1;
  state.headers += 1;
  if (avatar.id === state.activeId) tutorialShotSignal = true;
  crowdExcitement = Math.min(1, crowdExcitement + 0.65);
  audio.playKick(true, false);
  if (isPowered) {
    fluxVfx.spawnToonElectricExplosion(ball.position, {
      team: 'gold',
      colors: hdrPreset?.explosionColors || null,
      scale: 1.05 * (hdrPreset?.multipliers?.explosionScaleMul ?? 1.0),
      shake: 0.16,
    });
    if (avatar.id === state.activeId) showToast('FLUX HEADER!', '#ffd24c');
  } else {
    fluxVfx.spawnStarburst(ball.position, {
      coreColor: '#ffffff',
      rayColor: '#38ebff',
      startScale: 0.25,
      endScale: 1.35,
      life: 0.28,
    });
    fluxVfx.spawnGroundDecal(ball.position, {
      kind: 'shockwave',
      colorA: '#38ebff',
      colorB: '#ffffff',
      startScale: 0.65,
      endScale: 3.1,
      life: 0.36,
    });
    if (avatar.id === state.activeId) showToast('HEADER!', '#38ebff');
  }
  return true;
};

/**
 * League of Football Shift+Jump Header Strike:
 * Launches an airborne ball (ball.y >= 1.10m, dist <= 1.55m) cleanly toward opponent goal!
 */
const tryHeaderStrike = (avatar = getActiveAvatar(), aim = null) => {
  if (!avatar?.char?.ready || avatar.injuredTimer > 0 || ball.possessionLockTimer > 0) return false;
  const pPos = avatar.char.getPosition(tmp1);
  const facing = getWorldFacing(avatar, tmp2);
  const jumpY = avatar.char.object?.position?.y || 0;
  const oppKeeper = roster.find((r) => r.role === 'keeper' && r.team !== avatar.team);
  const keeperX = oppKeeper?.char?.ready ? oppKeeper.char.getPosition(tmp4).x : 0;
  const isPowered = (avatar.id === state.activeId && (state.powerActive || state.jumpArcPowered)) || !!avatar.npcBoostActive;

  const hdr = computeHeaderStrike({
    playerPos: { x: pPos.x, z: pPos.z },
    playerFacing: { x: facing.x, z: facing.z },
    ballPos: { x: ball.position.x, y: ball.position.y, z: ball.position.z },
    team: avatar.team,
    keeperX,
    powerActive: isPowered,
    jumpHeight: jumpY,
    pitch: PITCH_CONFIG,
  });
  if (!hdr.eligible) return false;

  const hdrPreset = avatar.id === primaryAvatar.id ? getSelectedCharacter() : null;
  const hdrMul = hdrPreset?.multipliers?.headerPowerMul ?? 1.0;
  if (aim === 'dir') {
    const along = shotAimVector(avatar, 'dir', shotAimLive);
    const hs = Math.hypot(hdr.vx, hdr.vz);
    hdr.vx = along.x * hs;
    hdr.vz = along.z * hs;
  }
  ball.velocity.set(hdr.vx * hdrMul, hdr.vy, hdr.vz * hdrMul);
  ball.possessionLockTimer = 0.45;
  ball.gravityLockTimer = 0.55;
  ball.gravityFieldStrength = 0;
  ball.pendingReceiverId = null;
  ball.pendingSwitchTimer = 0;
  state.carrierId = null;
  state.gravityFieldActive = false;
  state.jumpCarriedBall = false;
  ball.lastTouchTeam = avatar.team;
  ball.lastTouchId = avatar.id;
  avatar.headerNodTimer = 0.36;
  avatar.kinFacing.set(hdr.vx, 0, hdr.vz).normalize();

  if (hdr.flux) {
    ball.fluxTimer = 2.8;
    if (avatar.id === state.activeId) {
      state.energy = Math.max(0, state.energy - 14);
      if (state.energy <= 2) state.energyExhausted = true;
    }
  }
  state.kicks += 1;
  state.headers += 1;
  if (avatar.id === state.activeId) tutorialShotSignal = true;
  crowdExcitement = Math.min(1, crowdExcitement + 0.65);
  audio.playKick(true, false);
  if (hdr.flux) {
    fluxVfx.spawnToonElectricExplosion(ball.position, {
      team: 'gold',
      colors: hdrPreset?.explosionColors || null,
      scale: 1.05 * (hdrPreset?.multipliers?.explosionScaleMul ?? 1.0),
      shake: 0.16,
    });
  } else {
    fluxVfx.spawnBurstSphere(ball.position, {
      innerColor: '#ffffff',
      midColor: '#38ebff',
      outerColor: '#1a6bff',
      startScale: 0.25,
      endScale: 1.85,
      life: 0.34,
      toon: false,
    });
    fluxVfx.spawnGroundDecal(ball.position, {
      kind: 'shockwave',
      colorA: '#38ebff',
      colorB: '#1864ff',
      startScale: 0.6,
      endScale: 2.5,
      life: 0.38,
    });
  }
  if (avatar.id === state.activeId || avatar.team === 'blue') {
    showToast(hdr.flux ? 'FLUX HEADER!' : 'HEADER!', hdr.flux ? '#ffd24c' : '#38ebff');
  }
  return true;
};

const doPass = (passKind = 'short') => {
  audio.unlock();
  if (mpClient.connected && mpClient.latestView && state.mode === 'match') {
    mpClient.queueAction(passKind === 'lob' ? 'loft' : 'pass', 0.6);
    return true;
  }
  const active = getActiveAvatar();
  if (!active.char.ready || active.injuredTimer > 0) return false;
  const pPos = active.char.getPosition(tmp1);
  const distToBall = Math.hypot(ball.position.x - pPos.x, ball.position.z - pPos.z);

  if (passKind === 'lob') {
    return doLoftedShot(0.55);
  }

  // Mid-air pass/strike release if carrying ball in gravity field or airborne header
  const jumpY = active.char.object?.position?.y || 0;
  if (jumpY >= 0.20 && ball.position.y >= 1.10 && distToBall <= 1.55) {
    if (tryHeaderStrike(active)) return true;
  }
  if ((state.gravityFieldActive || (state.jumpCarriedBall && active.char.controller?.action?.name === 'hyper_jump')) && ball.position.y > 0.75 && distToBall < 2.2) {
    return executeAerialStrike(active, 0.55);
  }

  const activeOwnsBall = state.carrierId === active.id;
  if (
    !activeOwnsBall &&
    (distToBall > FIFA_CONTROL_CONFIG.immediateKickHorizMax ||
      ball.position.y - (active.char.object?.position?.y || 0) > FIFA_CONTROL_CONFIG.immediateKickVertMax)
  ) {
    return false;
  }

  const receiver = pickPassTarget(active);
  let targetPt;
  let speed = 14.0;
  let lift = 0.45;
  let power = 1.05;
  let color = '#5effb4';

  if (receiver) {
    const rPos = receiver.char.getPosition(new THREE.Vector3());
    const dist = rPos.distanceTo(ball.position);

    if (passKind === 'through') {
      const leadZ = Math.max(-halfL + 3.2, rPos.z - Math.min(6.4, Math.max(3.8, dist * 0.45)));
      const leadX = Math.max(-halfW + 2.5, Math.min(halfW - 2.5, rPos.x * 0.82));
      targetPt = new THREE.Vector3(leadX, 0, leadZ);
      const leadDist = targetPt.distanceTo(ball.position);
      speed = Math.min(19.0, Math.max(13.2, leadDist * 1.28));
      lift = 0.55;
      power = 1.25;
      color = '#2de6ff';
    } else if (passKind === 'lob') {
      targetPt = rPos.clone();
      const flightT = 1.35;
      speed = Math.min(14.8, Math.max(7.4, dist / flightT));
      lift = 7.0 + Math.min(1.6, dist * 0.08);
      power = 1.35;
      color = '#7cf2ff';
    } else {
      const leadVx = receiver.kinVel?.x || 0;
      const leadVz = receiver.kinVel?.z || 0;
      targetPt = new THREE.Vector3(
        Math.max(-halfW + 1.5, Math.min(halfW - 1.5, rPos.x + leadVx * 0.20)),
        0,
        Math.max(-halfL + 2.0, Math.min(halfL - 2.0, rPos.z + leadVz * 0.20)),
      );
      speed = Math.min(17.5, Math.max(11.5, targetPt.distanceTo(ball.position) * 1.28));
      lift = 0.40;
      power = 1.0;
      color = '#5effb4';
    }
  } else {
    const aim = getInputSteerDir(new THREE.Vector3()) || getWorldFacing(active, new THREE.Vector3());
    targetPt = ball.position.clone().addScaledVector(aim, 10);
  }

  const ok = triggerKick(active.char, {
    at: targetPt,
    speed,
    lift,
    power,
    flux: false,
    isPass: true,
    receiverId: receiver?.id ?? null,
    color,
  });
  // Accepted-only counters, teammate runs, and success toasts (never inflated on rejected retries!)
  if (ok) {
    state.kicks += 1;
    // V27 Instant Flux refill reward on pass (+18 Flux)!
    state.energy = Math.min(100, state.energy + 18);
    if (state.energyExhausted && state.energy >= 8) state.energyExhausted = false;
    if (passKind === 'through') {
      state.throughPasses += 1;
      if (receiver?.char?.ready && !receiver.char.controller?.busy) {
        receiver.char.moveTo(targetPt, 'run');
      }
      if (receiver) showToast(`THROUGH PASS → ${receiver.badge}`, '#2de6ff');
    } else if (passKind === 'lob') {
      state.lobPasses += 1;
      if (receiver) showToast(`LOB CROSS → ${receiver.badge}`, '#7cf2ff');
    } else {
      state.passes += 1;
      if (receiver) showToast(`PASS → ${receiver.badge}`, '#5effb4');
    }
  }
  return ok;
};

const doPlayerShot = (charge = 0.6, mode = 'shoot', power = 0, aim = null) => {
  audio.unlock();
  if (mpClient.connected && mpClient.latestView && state.mode === 'match') {
    mpClient.queueAction(mode === 'chip' ? 'chip' : 'shoot', charge, power);
    return true;
  }
  const active = getActiveAvatar();
  if (!active.char.ready || active.injuredTimer > 0) return false;
  const pPos = active.char.getPosition(tmp1);
  const dist = Math.hypot(ball.position.x - pPos.x, ball.position.z - pPos.z);

  // Mid-air Shift+Jump Header or Aerial Power Shot when airborne!
  const seqName = active.char.controller?.action?.name;
  const hipsPos = active.char.jointPosition('Hips', tmp5);
  const jumpY = active.char.object?.position?.y || 0;
  const playerAirborne = seqName === 'hyper_jump' || jumpY >= 0.20 || (hipsPos && hipsPos.y > 1.22);
  if (mode === 'shoot' && playerAirborne && ball.position.y >= 1.10 && dist <= 1.55) {
    if (tryHeaderStrike(active, aim)) return true;
  }
  if (mode === 'shoot' && (state.gravityFieldActive || (playerAirborne && ball.position.y > 0.75)) && dist < 2.2) {
    return executeAerialStrike(active, charge, aim);
  }

  // Classic FIFA 'D' without ball -> clean Standing Tackle / Block!
  if (mode === 'shoot' && state.carrierId !== active.id && dist > FIFA_CONTROL_CONFIG.immediateKickHorizMax) {
    return doTackleOrBlock(active);
  }

  if (mode === 'pass') return doPass('short');
  if (mode === 'through') return doPass('through');
  if (mode === 'lob') return doLoftedShot(charge);

  const activeOwnsBall = state.carrierId === active.id;
  if (
    !activeOwnsBall &&
    (dist > FIFA_CONTROL_CONFIG.immediateKickHorizMax ||
      ball.position.y - (active.char.object?.position?.y || 0) > FIFA_CONTROL_CONFIG.immediateKickVertMax)
  ) {
    return false;
  }

  const aimDir = aim ? shotAimVector(active, aim, tmp4) : getInputSteerDir(tmp4) || getWorldFacing(active, tmp4);
  const plan = computeDeterministicShotPlan({
    ballPos: { x: ball.position.x, y: ball.position.y, z: ball.position.z },
    aimDir: { x: aimDir.x, z: aimDir.z },
    charge,
    mode,
    powerActive: state.powerActive,
    energy: state.energy,
    pitch: PITCH_CONFIG,
  });
  const shotMul = active.id === primaryAvatar.id ? getSelectedCharacter().multipliers.shotPowerMul : 1.0;
  const target = aim ? shotAimTarget(aimDir, new THREE.Vector3()) : new THREE.Vector3(plan.targetX, 0, plan.targetZ);
  const fluxBoost = state.powerActive && state.energy >= 12;
  const speed = plan.speed * shotMul * (1 + SHOT_POWER_GAIN * power);
  const lift = plan.lift;
  const kickPower = plan.power * shotMul;
  const color = active.id === primaryAvatar.id ? getSelectedCharacter().accentColor : '#ffd24c';

  const ok = triggerKick(active.char, {
    at: target,
    speed,
    lift,
    power: kickPower,
    flux: plan.flux,
    isPass: false,
    color,
  });
  if (ok) {
    state.kicks += 1;
    tutorialShotSignal = true;
    // V27 Instant Flux refill reward on shot (+18 Flux)!
    state.energy = Math.min(100, state.energy + 18);
    if (state.energyExhausted && state.energy >= 8) state.energyExhausted = false;
    if (mode === 'chip') {
      state.chipShots += 1;
      showToast('CHIP SHOT!', '#ffd24c');
    } else if (fluxBoost) {
      showToast('POWER FLUX SHOT!', '#ffd24c');
    }
  }
  return ok;
};

const doHyperJump = (forcePower = null) => {
  audio.unlock();
  if (mpClient.connected && mpClient.latestView && state.mode === 'match') {
    mpClient.queueJump();
    return true;
  }
  const active = getActiveAvatar();
  if (!active.char.ready || !active.char.controller || state.jumpArcActive || state.jumpCooldown > 0) return false;
  active.char.cancelInteraction?.();

  const pose = active.char.controller.pose;
  const [gx, gy] = SOMA_RIG.ground(pose);
  const heading = SOMA_RIG.heading(pose);

  // Shift + Space triggers soaring Anti-Gravity Power Jump.
  // Phase B Gravitational Ownership: if active ALREADY owns the ball (carrierId === active.id),
  // keep carrierId intact so the ball smoothly rises with the jumper until kick or steal!
  const wantPower = forcePower !== null ? forcePower : (state.powerActive || (state.powerHeld && !state.energyExhausted));
  const fluxBoost = wantPower && state.energy >= 6;
  const alreadyOwns = state.carrierId === active.id;
  state.jumpCarriedBall = alreadyOwns;
  if (fluxBoost) {
    state.energy = Math.max(0, state.energy - 6);
    if (state.energy <= 1) state.energyExhausted = true;
    state.powerJumps += 1;
    if (alreadyOwns) {
      ball.gravityFieldStrength = Math.max(ball.gravityFieldStrength, 0.85);
      audio.playFluxIgnite();
    } else {
      const pPos = active.char.getPosition(tmp1);
      const distBall = Math.hypot(ball.position.x - pPos.x, ball.position.z - pPos.z);
      if (distBall <= FIFA_CONTROL_CONFIG.touchAcquireDist && ball.position.y <= 0.85 && ball.gravityLockTimer <= 0 && ball.possessionLockTimer <= 0) {
        state.carrierId = active.id;
        state.jumpCarriedBall = true;
        ball.gravityFieldStrength = Math.max(ball.gravityFieldStrength, 0.75);
        audio.playFluxIgnite();
      }
    }
  }

  const steps = buildHyperJumpSteps({ x: gx, y: gy, heading, fluxBoost });
  active.char.controller.perform(steps, { name: 'hyper_jump', hold: false });
  state.jumpArcActive = true;
  state.jumpArcPowered = fluxBoost;
  state.jumpArcTime = 0.001;
  state.jumpArcOwnerId = active.id;
  // Apply immediate frame-0 launch impulse so root lift begins on the very next frame (<25ms!)
  const initLift = computeJumpLift(0.025, fluxBoost);
  state.jumpExtraY = initLift;
  active.char.object.position.y = initLift;
  state.jumps += 1;
  state.jumpCooldown = fluxBoost ? 1.15 : 0.72;
  audio.playHyperJump(fluxBoost);
  spawnJumpLaunchVfx(active.char.getPosition(tmp1), fluxBoost);
  showToast(fluxBoost ? 'HYPER POWER JUMP!' : 'JUMP', '#2de6ff');
  return true;
};

let goalResetTimer = null;

const resetBallAndPlay = ({ silent = false, force = false } = {}) => {
  if (!force && mpClient.connected && state.mode === 'match') {
    return;
  }
  if (goalResetTimer) {
    clearTimeout(goalResetTimer);
    goalResetTimer = null;
  }
  state.kickoffResetPending = false;
  state.resetEpoch = (state.resetEpoch || 0) + 1;
  state.controlEpoch = (state.controlEpoch || 0) + 1;
  inputBuffer.clearBuffer();
  state.pointerGesture = null;
  state.chargingShot = false;
  state.chargingLob = false;
  state.shotCharge = 0;
  state.chasePressHeld = false;
  fpPitchRad = FIRST_PERSON_PITCH_DEFAULT_RAD;
  fpTargetPitchRad = FIRST_PERSON_PITCH_DEFAULT_RAD;
  fpCursorNormX = 0;
  state.fpPitchDeg = Number(((fpPitchRad * 180) / Math.PI).toFixed(1));
  kickSpec.clear();
  kickTouched.clear();
  tackleContacted.clear();
  state.jumpCooldown = 0;
  state.goalCooldown = 0;
  state.energy = 100;
  state.energyExhausted = false;
  state.jumpArcActive = false;
  state.jumpArcPowered = false;
  state.jumpCarriedBall = false;
  state.jumpArcTime = 0;
  state.jumpArcOwnerId = null;
  state.jumpExtraY = 0;
  ball.position.copy(ball.home);
  ball.velocity.set(0, 0, 0);
  ball.fluxTimer = 0;
  ball.possessionLockTimer = 0.25;
  ball.gravityLockTimer = 0;
  ball.gravityFieldStrength = 0;
  ball.pendingReceiverId = null;
  ball.pendingSwitchTimer = 0;
  state.carrierId = null;
  state.gravityFieldActive = false;
  ballMat.map = ballBaseTex;
  ballMat.emissiveIntensity = 0.0;

  for (const a of roster) {
    a.tackleCooldown = 0;
    a.stunCooldown = 0;
    a.stealGraceTimer = 0;
    a.reStealCooldown = 0;
    a.injuredTimer = 0;
    a.injuredElapsed = 0;
    a.injuredDuration = 3.2;
    a.knockbackSlideTimer = 0;
    a.knockbackLandingDustDone = false;
    a.headerNodTimer = 0;
    a.attackLungeTimer = 0;
    a.attackSpeed = 0;
    a.attackIsSlide = false;
    a.npcEnergy = 100;
    a.npcBoostTimer = 0;
    a.npcBoostActive = false;
    a.rig?.setInjuredBadge?.(false);
    a.aiTimer = 0.35;
    a.kinVel.set(0, 0, 0);
    a.kinFacing.set(Math.cos(a.yaw), 0, -Math.sin(a.yaw)).normalize();
    a.strideAmp = 0;
    a.startupLoco = createStartupLocomotionState();
    a.kickSwingTimer = 0;
    a.char.object.position.y = 0;
    a.char.object.rotation.y = a.yaw;
    a.rig?.setAuthoredOverlay?.({
      grounded: true,
      jumpLiftY: 0,
      dashLean: 0,
      kickSwing: 0,
      gkActive: a.role === 'keeper',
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
    });
    if (a.gkState) {
      Object.assign(
        a.gkState,
        createGoalkeeperState({
          team: a.team,
          goalZ: a.team === 'rival' ? PITCH_CONFIG.northGoalZ : PITCH_CONFIG.southGoalZ,
          homeX: a.homePos.x,
        }),
      );
    }
    if (a.char.ready) {
      a.char.stop();
      a.char.cancelInteraction?.();
      const curWorld = a.char.getPosition(tmp1);
      a.char.object.position.x += a.homePos.x - curWorld.x;
      a.char.object.position.z += a.homePos.z - curWorld.z;
    }
  }
  setActivePlayer('blue_9', { silent: true });
  camYaw = Math.PI;
  inputBasisYaw = Math.PI;
  latchedMoveHeld = false;
  camBankRad = 0;
  crowdExcitement = 0;
  prevLeftFootY = 0.2;
  prevRightFootY = 0.2;
  camera.up.set(0, 1, 0);
  state.jumpPeakHipsY = 0;
  ball.angularVel.set(0, 0, 0);
  resetFluxRibbons();
  fluxVfx.resetAllRibbons();
  camSmoothBack.set(0, 0, 1);
  if (!silent) showToast('KICKOFF RESET', '#7cf2ff');
};

const povSteer = (axes, dt) => {
  const preset = keybinds.presetName();
  const moveLeftCode = keybinds.get('moveLeft');
  const moveRightCode = keybinds.get('moveRight');
  let strafeIn = 0;
  if (preset === 'arrows') {
    strafeIn = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0);
  } else if (!moveLeftCode.startsWith('Arrow') && !moveRightCode.startsWith('Arrow')) {
    strafeIn = (keys.has(moveRightCode) ? 1 : 0) - (keys.has(moveLeftCode) ? 1 : 0);
  }
  const turnIn = Math.max(-1, Math.min(1, axes.turn - strafeIn));
  const wantYawVel = -turnIn * POV.turnSpeed;
  pov.yawVel += (wantYawVel - pov.yawVel) * (1 - Math.exp(-dt * POV.turnAccel));
  if (Math.abs(turnIn) > 0.05) markPovLook();
  fpLookYaw = wrapAngle(fpLookYaw + pov.yawVel * dt);

  const active = getActiveAvatar();
  const p = active.char.getPosition(tmp5);
  const dBall = Math.hypot(ball.position.x - p.x, ball.position.z - p.z);
  const idle = performance.now() / 1000 - pov.lastLookAt > POV.assistIdleSec;
  if (idle && dBall < POV.assistRange && dBall > 0.2) {
    const bearing = Math.atan2(ball.position.x - p.x, ball.position.z - p.z);
    const diff = wrapAngle(bearing - fpLookYaw);
    if (Math.abs(diff) < POV.assistMaxAngle) {
      const closeness = 1 - dBall / POV.assistRange;
      fpLookYaw = wrapAngle(fpLookYaw + diff * (1 - Math.exp(-dt * POV.assistRate * (0.4 + closeness))));
    }
    const wantPitch = dBall < 4 ? POV.assistPitchNear : FIRST_PERSON_PITCH_DEFAULT_RAD;
    fpTargetPitchRad += (wantPitch - fpTargetPitchRad) * (1 - Math.exp(-dt * 1.5));
  }
  active.kinFacing.set(Math.sin(fpLookYaw), 0, Math.cos(fpLookYaw));
  return { forwardIn: axes.throttle, strafeIn };
};

const computeFirstPersonCameraPose = ({
  chestPos,
  headPos,
  hipsPos,
  focusPos,
  hipsY,
  facing,
  pitchRad = fpPitchRad,
  bobY = 0,
  swayX = 0,
  outPos,
  outTarget,
}) => {
  // V17: Anchor FPS camera XZ directly to live chestPos / hipsPos + Nike-POV stride head-bob/sway
  // PLUS hard safety clamp so BOTH headPos and chestPos stay strictly BEHIND the FPS camera plane
  // (dot <= -0.16m) on EVERY running, jumping, header, or crouch frame!
  const anchorX = chestPos ? chestPos.x : (hipsPos ? hipsPos.x : (focusPos ? focusPos.x : 0));
  const anchorZ = chestPos ? chestPos.z : (hipsPos ? hipsPos.z : (focusPos ? focusPos.z : 0));
  // V27 POV eye-height clamp: strictly 1.42..1.54 + jumpExtraY + bobY across ALL pitch & yaw angles!
  const baseEyeY = Math.min(1.54, Math.max(1.42, hipsY + 0.48)) + (state.jumpExtraY || 0);
  const eyeY = baseEyeY + bobY;

  // Camera right vector perpendicular to facing on XZ plane
  const rightX = -facing.z;
  const rightZ = facing.x;

  let camX = anchorX + facing.x * FIRST_PERSON_EYE_FWD_OFFSET + rightX * swayX;
  let camZ = anchorZ + facing.z * FIRST_PERSON_EYE_FWD_OFFSET + rightZ * swayX;

  // V27 Tight behind-camera safety guard (0.08m): keeps head/chest strictly behind lens while framing BOTH arms!
  const minClearBehind = 0.08;
  for (const joint of [headPos, chestPos]) {
    if (!joint) continue;
    const dot = (joint.x - camX) * facing.x + (joint.z - camZ) * facing.z;
    if (dot > -minClearBehind) {
      const push = dot + minClearBehind;
      camX += facing.x * push;
      camZ += facing.z * push;
    }
  }

  outPos.set(camX, eyeY, camZ);
  const pr = Math.max(FIRST_PERSON_PITCH_MIN_RAD, Math.min(FIRST_PERSON_PITCH_MAX_RAD, pitchRad));
  const lookDist = 8.0;
  const horiz = lookDist * Math.cos(pr);
  const vert = lookDist * Math.sin(pr);
  outTarget.set(
    outPos.x + facing.x * horiz,
    eyeY + vert,
    outPos.z + facing.z * horiz,
  );
};

const tmpCamFwd = new THREE.Vector3();
const getCameraForwardYaw = () => {
  camera.getWorldDirection(tmpCamFwd);
  tmpCamFwd.y = 0;
  if (tmpCamFwd.lengthSq() < 1e-6) return camYaw;
  tmpCamFwd.normalize();
  return Math.atan2(tmpCamFwd.x, tmpCamFwd.z);
};

const applyCameraMode = (modeIndex, { silent = false } = {}) => {
  const wasPov = state.firstPersonView;
  const wasChase = CAMERA_MODES[state.cameraMode]?.mode === 'chase';
  state.cameraMode = ((modeIndex % CAMERA_MODES.length) + CAMERA_MODES.length) % CAMERA_MODES.length;
  fixedCam.scale = 1;
  const preset = CAMERA_MODES[state.cameraMode];
  const enteringPov = preset.mode === 'pov';
  state.firstPersonView = enteringPov;
  document.body?.classList?.toggle('pov-active', enteringPov);
  fpPitchRad = FIRST_PERSON_PITCH_DEFAULT_RAD;
  fpTargetPitchRad = FIRST_PERSON_PITCH_DEFAULT_RAD;
  fpCursorNormX = 0;
  fpLastClientX = null;
  fpLastClientY = null;
  fpPrevYaw = null;
  fpTurnBankDeg = 0;
  state.fpCamBobY = 0;
  state.fpCamSwayX = 0;
  state.fpCamRollDeg = 0;
  state.fpPitchDeg = Number(((fpPitchRad * 180) / Math.PI).toFixed(1));
  state.chargingShot = false;
  state.chargingLob = false;
  state.shotCharge = 0;
  state.chasePressHeld = false;
  latchedMoveHeld = false;
  if (enteringPov) {
    // V28 Seamless Behind-Back 3P <-> POV switch: preserve exact mouse-aimed camYaw!
    if (wasChase) {
      fpLookYaw = camYaw;
    } else {
      const f = getWorldFacing(getActiveAvatar(), tmp3);
      fpLookYaw = Math.atan2(f.x, f.z);
    }
  }
  if (!enteringPov && typeof document !== 'undefined' && document.pointerLockElement === renderer.domElement) {
    wasPointerLocked = false;
    try { document.exitPointerLock?.(); } catch {}
  }
  const tvBtn = $('touch-view');
  if (tvBtn) {
    tvBtn.classList.toggle('active', state.cameraMode !== 0);
    tvBtn.setAttribute('aria-pressed', state.cameraMode !== 0 ? 'true' : 'false');
  }
  camera.fov = enteringPov ? state.firstPersonFov : state.thirdPersonFov;
  camera.near = enteringPov ? state.firstPersonNear : state.thirdPersonNear;
  camera.updateProjectionMatrix();
  for (const e of roster) {
    if (e.rig?.model) e.rig.model.visible = true;
    e.rig?.setFirstPersonHeadHidden?.(enteringPov && e.id === state.activeId);
  }
  if (preset.mode === 'fixed') {
    const p = getActiveAvatar().char.getPosition(tmp1);
    camera.position.copy(p).add(preset.offset);
    controls.target.set(p.x, 1.45, p.z);
    camera.lookAt(controls.target);
    const liveYaw = getCameraForwardYaw();
    camYaw = liveYaw;
    inputBasisYaw = liveYaw;
  } else if (preset.mode === 'chase') {
    camBankRad = 0;
    camera.up.set(0, 1, 0);
    if (wasPov) {
      camYaw = fpLookYaw;
      camSmoothBack.set(-Math.sin(fpLookYaw), 0, -Math.cos(fpLookYaw));
      inputBasisYaw = fpLookYaw;
    } else {
      const liveYaw = getCameraForwardYaw();
      camYaw = liveYaw;
      fpLookYaw = liveYaw;
      camSmoothBack.set(-Math.sin(liveYaw), 0, -Math.cos(liveYaw));
      inputBasisYaw = liveYaw;
    }
  } else if (enteringPov) {
    camYaw = fpLookYaw;
    inputBasisYaw = fpLookYaw;
  }
  tutorialCameraSignal = true;
  if (!silent) showToast(`${preset.name.toUpperCase()} [C]`, '#7cf2ff');
  return preset.name;
};

const cycleCamera = () => applyCameraMode(state.cameraMode + 1);

const toggleFirstPersonView = () => {
  applyCameraMode(state.firstPersonView ? 0 : 1);
  return state.firstPersonView;
};

// ---- 6. Ball, Dribble Possession, Artificial Gravity Field & SOMA Foot Physics ----
const FOOT_JOINTS = ['RightToeBase', 'LeftToeBase', 'RightFoot', 'LeftFoot', 'RightShin', 'LeftShin'];

const closestOnSegment = (a, b, p, out) => {
  const ab = tmp4.subVectors(b, a);
  const denom = ab.lengthSq();
  const t = denom > 1e-8 ? Math.max(0, Math.min(1, tmp3.subVectors(p, a).dot(ab) / denom)) : 0;
  return out.copy(a).addScaledVector(ab, t);
};

const bounceBall = (normal, restitution, friction = 0.86) => {
  const vn = ball.velocity.dot(normal);
  if (vn >= 0) return;
  ball.velocity.addScaledVector(normal, -vn * (1 + restitution));
  const tang = tmp3.copy(ball.velocity).addScaledVector(normal, -ball.velocity.dot(normal));
  ball.velocity.addScaledVector(tang, friction - 1);
};

const updatePossessionAndDribble = (dt) => {
  ball.possessionLockTimer = Math.max(0, ball.possessionLockTimer - dt);
  ball.gravityLockTimer = Math.max(0, ball.gravityLockTimer - dt);

  if (ball.pendingReceiverId && ball.pendingSwitchTimer > 0) {
    ball.pendingSwitchTimer -= dt;
    if (ball.pendingSwitchTimer <= 0) {
      const rid = ball.pendingReceiverId;
      ball.pendingReceiverId = null;
      ball.pendingSwitchTimer = 0;
      if (state.manualSwitchLock <= 0 && rosterById.get(rid)?.team === 'blue') {
        setActivePlayer(rid, { silent: true });
      }
    }
  }

  // Two-Phase Gravitational Ball Ownership (V13):
  // PHASE A (ACQUIRE ONLY BY REAL TOUCH): loose ball is NEVER pulled from afar (requires <= 0.74m touch!)
  // PHASE B (GRAVITATIONAL OWNERSHIP): once owned by carrierId, ANY move (180-deg turn, sprint, jump)
  // carries & guides the ball cleanly along with the carrier until kick/pass OR opponent tackle/steal!
  const active = getActiveAvatar();
  let carrier = state.carrierId ? rosterById.get(state.carrierId) : null;

  // Release outfield ownership if carrier stunned/injured, invalidated, or possession locked (e.g. just kicked/passed!)
  if (
    carrier &&
    carrier.role !== 'keeper' &&
    (!carrier.char.ready || ball.possessionLockTimer > 0 || carrier.stunCooldown > 0 || carrier.injuredTimer > 0)
  ) {
    state.carrierId = null;
    carrier = null;
  }

  // V24 Clean 1v1 Dribble Protection & Front-Side Foot-Poke (ZERO proximity auto-steals, air steals, or ping-pong!):
  // While a carrier is dribbling, an opponent wins the ball ONLY via:
  // (a) Direct front-side foot-poke onto the ball (dBall <= 0.58m && normalized frontDot > 0.25) when carrier stealGraceTimer <= 0, OR
  // (b) Explicit active Slide (A) / Tackle (D) lunge within real boot reach (1.08m)!
  if (carrier && carrier.role !== 'keeper') {
    const cPos = carrier.char.getPosition(tmp1);
    const cFacing = getWorldFacing(carrier, tmp3);
    for (const opp of roster) {
      if (!opp.char.ready || !opp.char.object.visible || opp.team === carrier.team || opp.role === 'keeper' || opp.stunCooldown > 0 || opp.injuredTimer > 0 || (opp.reStealCooldown || 0) > 0) continue;
      const oPos = opp.char.getPosition(tmp2);
      const dBall = Math.hypot(oPos.x - ball.position.x, oPos.z - ball.position.z);
      const dOpp = Math.hypot(oPos.x - cPos.x, oPos.z - cPos.z);
      const oppSeq = opp.char.controller?.action?.name;
      const isActiveLunge = oppSeq === 'tackle' || oppSeq === 'slide_tackle' || oppSeq === 'block' || opp.attackLungeTimer > 0;
      const toOppX = oPos.x - cPos.x;
      const toOppZ = oPos.z - cPos.z;
      const toOppLen = Math.hypot(toOppX, toOppZ) || 1;
      const frontDot = (toOppX * cFacing.x + toOppZ * cFacing.z) / toOppLen;
      const shielded = carrier.id === state.activeId && state.shielding;
      const cleanFootPoke = !shielded && !isActiveLunge && (carrier.stealGraceTimer || 0) <= 0 && dBall <= FIFA_CONTROL_CONFIG.opponentStealDist && frontDot > 0.25;
      const autoChaseSteal = opp.id === state.activeId && state.chasePressHeld && (carrier.stealGraceTimer || 0) <= 0 && Math.min(dOpp, dBall) <= FIFA_CONTROL_CONFIG.autoChaseStealDist && ball.position.y <= FIFA_CONTROL_CONFIG.acquireTouchMaxBallY;
      const activeSteal = isActiveLunge && (carrier.stealGraceTimer || 0) <= 0 && Math.min(dOpp, dBall) <= 1.08 && !(shielded && (opp.shieldRoll ?? 1) >= SHIELD_SLIDE_STEAL_CHANCE);
      if (autoChaseSteal) {
        const prevVictim = carrier;
        prevVictim.stunCooldown = Math.max(prevVictim.stunCooldown, 0.28);
        prevVictim.reStealCooldown = Math.max(prevVictim.reStealCooldown || 0, 0.50);
        opp.stealGraceTimer = FIFA_CONTROL_CONFIG.stealGraceSec;
        state.carrierId = opp.id;
        ball.possessionLockTimer = 0;
        ball.lastTouchTeam = opp.team;
        ball.lastTouchId = opp.id;
        carrier = opp;
        state.energy = Math.min(100, state.energy + 24);
        if (state.energyExhausted && state.energy >= 8) state.energyExhausted = false;
        state.ultCharge = addUltCharge(state.ultCharge, 16);
        audio.playTackle();
        spawnShockwave(ball.position, opp.ringColor, 1.55, 0.24);
        break;
      }
      if (cleanFootPoke || activeSteal) {
        const prevVictim = carrier;
        const oppFacing = getWorldFacing(opp, tmp4);
        prevVictim.stunCooldown = Math.max(prevVictim.stunCooldown, activeSteal ? 0.52 : 0.25);
        prevVictim.reStealCooldown = Math.max(prevVictim.reStealCooldown || 0, 0.50);
        opp.stealGraceTimer = FIFA_CONTROL_CONFIG.stealGraceSec;
        if (opp.id === state.activeId) {
          state.energy = Math.min(100, state.energy + 24);
          if (state.energyExhausted && state.energy >= 8) state.energyExhausted = false;
        }
        // Nudge ball cleanly ~1.2m into open space along tackler facing (never snaps backward through victim body!)
        state.carrierId = null;
        ball.possessionLockTimer = 0.16;
        ball.velocity.set(oppFacing.x * 7.2, 0.35, oppFacing.z * 7.2);
        ball.lastTouchTeam = opp.team;
        ball.lastTouchId = opp.id;
        carrier = null;
        audio.playTackle();
        spawnShockwave(ball.position, opp.ringColor, 1.55, 0.24);
        if (opp.team === 'blue' && opp.id !== state.activeId && state.manualSwitchLock <= 0) {
          setActivePlayer(opp.id, { silent: true });
        }
        break;
      }
    }
  }

  // V27 Magnetic Ball Gravitation + Expanded Automatic Ball Takeover (<= 1.22m, ball.y <= 1.18m)!
  if (!carrier && ball.possessionLockTimer <= 0) {
    if (ball.position.y <= FIFA_CONTROL_CONFIG.magnetPullMaxBallY) {
      let magP = null;
      let magDist = FIFA_CONTROL_CONFIG.magnetPullRadius;
      for (const a of roster) {
        if (!a.char.ready || !a.char.object.visible || a.role === 'keeper' || a.stunCooldown > 0 || a.injuredTimer > 0 || (a.reStealCooldown || 0) > 0) continue;
        const pPos = a.char.getPosition(tmp1);
        const d = Math.hypot(ball.position.x - pPos.x, ball.position.z - pPos.z);
        if (d < magDist) { magDist = d; magP = a; }
      }
      if (magP && magDist > 0.05) {
        const mpPos = magP.char.getPosition(tmp1);
        const mpFac = getWorldFacing(magP, tmp2);
        const footX = mpPos.x + mpFac.x * 0.56;
        const footZ = mpPos.z + mpFac.z * 0.56;
        const pdx = footX - ball.position.x;
        const pdz = footZ - ball.position.z;
        const pd = Math.hypot(pdx, pdz);
        if (pd > 0.04) {
          const isBoosted = (magP.id === state.activeId && (state.powerActive || state.chasePressHeld)) || !!magP.npcBoostActive;
          const pullAccel = isBoosted ? FIFA_CONTROL_CONFIG.magnetPullChaseAccel : FIFA_CONTROL_CONFIG.magnetPullAccel;
          ball.velocity.x += (pdx / pd) * pullAccel * dt;
          ball.velocity.z += (pdz / pd) * pullAccel * dt;
        }
      }
    }
    const checkOrder = [active, ...roster.filter((a) => a.id !== active.id)];
    for (const a of checkOrder) {
      if (!a.char.ready || !a.char.object.visible || a.role === 'keeper' || a.stunCooldown > 0 || a.injuredTimer > 0 || (a.reStealCooldown || 0) > 0) continue;
      const pPos = a.char.getPosition(tmp1);
      if (
        canAcquireBallByTouch({
          playerPos: { x: pPos.x, z: pPos.z },
          ballPos: { x: ball.position.x, y: ball.position.y, z: ball.position.z },
          ballVel: { x: ball.velocity.x, z: ball.velocity.z },
          possessionLockTimer: ball.possessionLockTimer,
          stunCooldown: a.stunCooldown,
        })
      ) {
        state.carrierId = a.id;
        a.stealGraceTimer = a.team === 'blue' ? Math.max(FIFA_CONTROL_CONFIG.stealGraceSec, botLevel().graceSec) : FIFA_CONTROL_CONFIG.stealGraceSec;
        ball.lastTouchTeam = a.team;
        ball.lastTouchId = a.id;
        carrier = a;
        if (a.id === state.activeId) {
          state.energy = Math.min(100, state.energy + 24);
          if (state.energyExhausted && state.energy >= 8) state.energyExhausted = false;
        }
        if (a.team === 'blue' && a.id !== state.activeId && state.manualSwitchLock <= 0) {
          setActivePlayer(a.id, { silent: true });
        }
        break;
      }
    }
  }

  // PHASE B: Gravitational ownership, once carrierId owns the ball, ANY move (turns, cutbacks,
  // sprints, Shift boost, jumps/hyper-jumps) carries the ball cleanly along with the carrier!
  if (carrier && carrier.role !== 'keeper') {
    const cPos = carrier.char.getPosition(tmp1);
    const facing = getWorldFacing(carrier, tmp2);
    if (carrier.id === state.activeId && state.shielding) shieldBallSide(carrier, cPos, facing);
    const cVelX = carrier.id === state.activeId && typeof carrier.kinStepVelX === 'number' ? carrier.kinStepVelX : (carrier.kinVel?.x || 0);
    const cVelZ = carrier.id === state.activeId && typeof carrier.kinStepVelZ === 'number' ? carrier.kinStepVelZ : (carrier.kinVel?.z || 0);
    const carrierJumpY = carrier.char.object?.position?.y || 0;
    const isPower = carrier.id === state.activeId && state.powerActive;

    const guided = stepGravitationalOwnedBall({
      carrierPos: { x: cPos.x, z: cPos.z },
      carrierVel: { x: cVelX, z: cVelZ },
      carrierFacing: { x: facing.x, z: facing.z },
      carrierJumpY,
      ballPos: { x: ball.position.x, y: ball.position.y, z: ball.position.z },
      ballVel: { x: ball.velocity.x, y: ball.velocity.y, z: ball.velocity.z },
      ballRadius: ball.r,
      powerActive: isPower || !!carrier.npcBoostActive,
      firstPersonCarrier: state.firstPersonView && carrier.id === state.activeId,
      pitch: PITCH_CONFIG,
      dt,
    });
    ball.position.set(guided.x, guided.y, guided.z);
    ball.velocity.set(guided.vx, guided.vy, guided.vz);

    if (guided.airborneAura) {
      ball.gravityFieldStrength = Math.min(1.0, ball.gravityFieldStrength + dt * 7.0);
      state.gravityFieldActive = true;
      state.gravityFieldSeconds += dt;
    } else {
      ball.gravityFieldStrength = Math.max(0.0, ball.gravityFieldStrength - dt * 6.0);
      state.gravityFieldActive = false;
    }
    if (carrier.id === state.activeId && Math.hypot(cVelX, cVelZ) > 0.35) {
      state.dribbleSeconds += dt;
    }
  } else {
    ball.gravityFieldStrength = Math.max(0.0, ball.gravityFieldStrength - dt * 5.5);
    state.gravityFieldActive = ball.gravityFieldStrength > 0.15;
  }

  if (ball.position.y > state.maxAerialBallY) {
    state.maxAerialBallY = ball.position.y;
  }
};

const stepBallPhysics = (dt) => {
  const ballPrev = { x: ball.position.x, y: ball.position.y, z: ball.position.z };
  // Lighter League of Football artificial-gravity arc (-7.2 m/s^2) on free/kicked balls!
  // When owned by an outfield carrier, updatePossessionAndDribble() already integrated smooth
  // gravitational orbital motion so we skip redundant free-fall integration.
  const ownedByOutfield = state.carrierId && rosterById.get(state.carrierId)?.role !== 'keeper';
  if (!ownedByOutfield) {
    let ax = 0;
    let ay = -BALL_GRAVITY;
    let az = 0;

    if (ball.gravityFieldStrength > 0.02) {
      const active = getActiveAvatar();
      const aPos = active.char.getPosition(tmp1);
      const hipsPos = active.char.ready ? active.char.jointPosition('Hips', tmp2) : null;
      const facing = getWorldFacing(active, tmp3);
      const tmpBall = {
        x: ball.position.x,
        y: ball.position.y,
        z: ball.position.z,
        vx: ball.velocity.x,
        vy: ball.velocity.y,
        vz: ball.velocity.z,
        r: ball.r,
      };
      stepPhysicalBallCarry({
        ball: tmpBall,
        playerPos: { x: aPos.x, y: hipsPos ? hipsPos.y : 1.0, z: aPos.z },
        playerFacing: { x: facing.x, z: facing.z },
        fieldStrength: ball.gravityFieldStrength,
        dt,
        pitch: { ...PITCH_CONFIG, wallX: PITCH_CONFIG.halfW + 0.95, wallZ: PITCH_CONFIG.halfL + 0.95 },
      });
      ball.position.set(tmpBall.x, tmpBall.y, tmpBall.z);
      ball.velocity.set(tmpBall.vx, tmpBall.vy, tmpBall.vz);
    } else {
      ball.velocity.x += ax * dt;
      ball.velocity.y += ay * dt;
      ball.velocity.z += az * dt;
      ball.position.addScaledVector(ball.velocity, dt);
    }
  }

  if (ball.position.y < ball.r) {
    ball.position.y = ball.r;
    if (ball.ultTag && Math.abs(ball.velocity.y) > 2.2) {
      detonateUltimateBall(ball.position);
    }
    if (ball.velocity.y < -0.55) {
      // Coupled 3D spin-turf bounce: topspin kicks forward & lower, backspin checks/brakes, sidespin bites!
      if (stepBallBounceSpin(ball.velocity, ball.angularVel, ball.r, 0.72)) {
        state.bounceSpinEvents = (state.bounceSpinEvents || 0) + 1;
      }
    } else {
      ball.velocity.y = 0;
    }
    const drag = Math.exp(-dt * 0.65);
    ball.velocity.x *= drag;
    ball.velocity.z *= drag;
    const speed = Math.hypot(ball.velocity.x, ball.velocity.z);
    if (speed < 0.04) {
      ball.velocity.x = 0;
      ball.velocity.z = 0;
    } else {
      const next = Math.max(0, speed - 0.55 * dt) / speed;
      ball.velocity.x *= next;
      ball.velocity.z *= next;
    }
  }

  for (const [a, b, rad] of postCapsules) {
    const q = closestOnSegment(a, b, ball.position, tmp1);
    const d = ball.position.distanceTo(q);
    if (d < ball.r + rad && d > 1e-6) {
      const n = tmp2.subVectors(ball.position, q).divideScalar(d);
      ball.position.copy(q).addScaledVector(n, ball.r + rad);
      bounceBall(n, 0.72, 0.85);
      audio.playPostClang();
    }
  }

  // Swept sphere-vs-AABB collision against thin goal net boxes (prevents fast 26+ m/s balls crossing 0.08m nets!)
  for (const box of netBoxes) {
    const p = ball.position;
    const minX = box.min.x - ball.r, maxX = box.max.x + ball.r;
    const minY = box.min.y - ball.r, maxY = box.max.y + ball.r;
    const minZ = box.min.z - ball.r, maxZ = box.max.z + ball.r;

    const dx = p.x - ballPrev.x;
    const dy = p.y - ballPrev.y;
    const dz = p.z - ballPrev.z;

    let tMin = 0;
    let tMax = 1;
    let hitNormalX = 0, hitNormalY = 0, hitNormalZ = 0;
    let miss = false;

    const checkAxis = (prevV, dV, bMin, bMax, nx, ny, nz) => {
      if (Math.abs(dV) < 1e-8) {
        if (prevV < bMin || prevV > bMax) miss = true;
        return;
      }
      const inv = 1 / dV;
      let t1 = (bMin - prevV) * inv;
      let t2 = (bMax - prevV) * inv;
      let sign = -1;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sign = 1; }
      if (t1 > tMin) {
        tMin = t1;
        hitNormalX = nx * sign;
        hitNormalY = ny * sign;
        hitNormalZ = nz * sign;
      }
      if (t2 < tMax) tMax = t2;
      if (tMin > tMax) miss = true;
    };

    checkAxis(ballPrev.x, dx, minX, maxX, 1, 0, 0);
    checkAxis(ballPrev.y, dy, minY, maxY, 0, 1, 0);
    checkAxis(ballPrev.z, dz, minZ, maxZ, 0, 0, 1);

    if (!miss && tMin <= tMax && tMax >= 0 && tMin <= 1) {
      // Wake deformable goal-net spring-wave ripple at exact ball impact point!
      const impactSpdNet = ball.velocity.length();
      if (impactSpdNet > 1.2) {
        stadium.triggerGoalNetImpact?.(p.x, p.y, p.z, ball.velocity.x, ball.velocity.y, ball.velocity.z);
        state.netImpacts = (state.netImpacts || 0) + 1;
      }
      if (hitNormalX !== 0 || hitNormalY !== 0 || hitNormalZ !== 0) {
        // Swept entry hit on face normal
        const eps = 1e-3;
        p.set(
          ballPrev.x + dx * Math.max(0, tMin) + hitNormalX * eps,
          ballPrev.y + dy * Math.max(0, tMin) + hitNormalY * eps,
          ballPrev.z + dz * Math.max(0, tMin) + hitNormalZ * eps,
        );
        bounceBall(tmp2.set(hitNormalX, hitNormalY, hitNormalZ), 0.16, 0.42);
      } else {
        // Ball center started inside expanded AABB: resolve along minimum penetration face!
        const penL = p.x - minX, penR = maxX - p.x;
        const penB = p.y - minY, penT = maxY - p.y;
        const penN = p.z - minZ, penF = maxZ - p.z;
        const minPen = Math.min(penL, penR, penB, penT, penN, penF);
        if (minPen === penL) { p.x = minX - 1e-3; bounceBall(tmp2.set(-1, 0, 0), 0.16, 0.42); }
        else if (minPen === penR) { p.x = maxX + 1e-3; bounceBall(tmp2.set(1, 0, 0), 0.16, 0.42); }
        else if (minPen === penB) { p.y = minY - 1e-3; bounceBall(tmp2.set(0, -1, 0), 0.16, 0.42); }
        else if (minPen === penT) { p.y = maxY + 1e-3; bounceBall(tmp2.set(0, 1, 0), 0.16, 0.42); }
        else if (minPen === penN) { p.z = minZ - 1e-3; bounceBall(tmp2.set(0, 0, -1), 0.16, 0.42); }
        else { p.z = maxZ + 1e-3; bounceBall(tmp2.set(0, 0, 1), 0.16, 0.42); }
      }
    }
  }

  // Playable pitch touchline & Rocket-League banked corner rebound border (ZERO unreachable outside!)
  const borderRes = clampBallToPlayablePitch({
    pos: ball.position,
    vel: ball.velocity,
    ballRadius: ball.r,
    pitch: PITCH_CONFIG,
    restitution: 0.74,
    friction: 0.90,
    cornerCut: 4.2,
  });
  if (borderRes.hitCorner) {
    ball.cornerBounces = (ball.cornerBounces || 0) + 1;
  }
  if (borderRes.hitBorder && borderRes.impactSpeed > 1.8) {
    if (ball.ultTag) detonateUltimateBall(ball.position);
    audio.playCageImpact(borderRes.impactSpeed);
    spawnShockwave(ball.position, '#48e2f5', 1.45, 0.24);
  }

  for (const entry of roster) {
    const who = entry.char;
    if (!who.ready || !who.object.visible || entry.injuredTimer > 0) continue;
    const spec = kickSpec.get(who);
    const kicking = who.kicking;
    const seq = who.controller?.action?.name;

    // 0. Automatic Shift+Jump Header on airborne contact (ball.y >= 1.10m, dist <= 1.55m)!
    const entryJumpY = who.object?.position?.y || 0;
    if (
      entry.role !== 'keeper' &&
      entryJumpY >= 0.22 &&
      ball.position.y >= 1.10 &&
      ball.possessionLockTimer <= 0 &&
      state.carrierId !== entry.id
    ) {
      const aPosH = who.getPosition(tmp1);
      if (Math.hypot(ball.position.x - aPosH.x, ball.position.z - aPosH.z) <= 1.55) {
        if (tryHeaderStrike(entry)) continue;
      }
    }

    // 1. Active Tackle / Slide-Tackle / Block interception (V24 tightened 1.08m real boot-contact reach!) + Injury knockdown!
    if ((seq === 'tackle' || seq === 'slide_tackle' || seq === 'block' || entry.attackLungeTimer > 0) && !tackleContacted.has(entry.id) && (entry.reStealCooldown || 0) <= 0) {
      const aPos = who.getPosition(tmp1);
      const facing = getWorldFacing(entry, tmp2);
      // Check opponent body impact for FIFA 'A' Slide Attack (dispossession + deterministic INJURY!)
      let hitOpponent = null;
      for (const opp of roster) {
        if (!opp.char.ready || opp.team === entry.team || opp.role === 'keeper' || opp.injuredTimer > 0) continue;
        const op = opp.char.getPosition(tmp4);
        if (Math.hypot(op.x - aPos.x, op.z - aPos.z) <= 1.08) {
          hitOpponent = opp;
          break;
        }
      }
      const distBall = Math.hypot(ball.position.x - aPos.x, ball.position.z - aPos.z);
      if (hitOpponent || (distBall <= 1.08 && ball.position.y < 1.25)) {
        tackleContacted.add(entry.id);
        const prevCarrier = state.carrierId ? rosterById.get(state.carrierId) : null;
        if (hitOpponent) {
          const victimFacing = getWorldFacing(hitOpponent, tmp3);
          const attackerPowered = (entry.id === state.activeId && state.powerActive) || !!entry.npcBoostActive;
          const victimPowered = (hitOpponent.id === state.activeId && state.powerActive) || !!hitOpponent.npcBoostActive;
          const injEval = evaluateAttackInjury({
            impactSpeed: Math.max(entry.attackSpeed || 0, Math.hypot(entry.kinVel.x, entry.kinVel.z)),
            attackerPowerActive: attackerPowered,
            attackerFacing: { x: facing.x, z: facing.z },
            victimFacing: { x: victimFacing.x, z: victimFacing.z },
            isSlideAttack: !!entry.attackIsSlide,
          });
          const hitPos = hitOpponent.char.getPosition(tmp4).clone();

          // Real physics-based directional momentum-transfer knockback impulse (zero instant snap!)
          const kb = computeKnockbackImpulse({
            attackerVel: { x: entry.kinVel.x, z: entry.kinVel.z },
            attackerFacing: { x: facing.x, z: facing.z },
            powerActive: attackerPowered,
            isSlideAttack: !!entry.attackIsSlide,
          });
          hitOpponent.kinVel.set(kb.vx, 0, kb.vz);
          hitOpponent.knockbackSlideTimer = 0.54;
          hitOpponent.knockbackLandingDustDone = false;
          hitOpponent.stunCooldown = Math.max(hitOpponent.stunCooldown, injEval.stunDurationSec);

          // Shift + Hit -> Signature League of Football Toon-Style Electric Explosion!
          if (attackerPowered || victimPowered) {
            const heroPreset = entry.id === primaryAvatar.id ? getSelectedCharacter() : null;
            fluxVfx.spawnToonElectricExplosion(hitPos, {
              team: entry.team === 'rival' ? 'rival' : 'blue',
              colors: heroPreset?.explosionColors || null,
              scale: 1.15 * (heroPreset?.multipliers?.explosionScaleMul ?? 1.0),
              shake: 0.20,
            });
          } else {
            fluxVfx.spawnBurstSphere(hitPos, {
              innerColor: '#ffffff',
              midColor: '#ff5c74',
              outerColor: '#8e1432',
              startScale: 0.3,
              endScale: 1.85,
              life: 0.34,
              toon: true,
            });
            fluxVfx.spawnGroundDecal(hitPos, {
              kind: 'dustring',
              colorA: '#e4eef6',
              colorB: '#5a7f6c',
              startScale: 0.7,
              endScale: 2.6,
              life: 0.44,
            });
            fluxVfx.triggerCameraShake(0.11);
          }

          if (injEval.injured) {
            hitOpponent.injuredDuration = injEval.injuredDurationSec;
            hitOpponent.injuredTimer = injEval.injuredDurationSec;
            hitOpponent.injuredElapsed = 0;
            hitOpponent.char.cancelInteraction?.();
            // Trigger authored 4-phase SOMA MotionBricks Knockdown & Recovery sequence (desktop + mobile!)
            if (hitOpponent.char.controller?.pose) {
              const kdPose = hitOpponent.char.controller.pose;
              const [kgx, kgy] = SOMA_RIG.ground(kdPose);
              const kHead = SOMA_RIG.heading(kdPose);
              const kdSteps = buildKnockdownSteps({ x: kgx, y: kgy, heading: kHead });
              hitOpponent.char.controller.perform(kdSteps, { name: 'knockdown_fall', hold: false });
            }
            hitOpponent.rig?.setInjuredBadge?.(true);
            state.injuries += 1;
            showToast(attackerPowered ? 'FLUX ELECTRIC KO · INJURY!' : 'HARD ATTACK · INJURY!', '#ff4b6e');
          }
          if (state.carrierId === hitOpponent.id) {
            state.carrierId = null;
            ball.possessionLockTimer = 0.28;
            ball.velocity.copy(facing).multiplyScalar(5.8);
            ball.velocity.y = 0.9;
            ball.lastTouchTeam = entry.team;
            ball.lastTouchId = entry.id;
            state.tackles += 1;
            if (entry.id === state.activeId) awardXp(XP_REWARDS.tackle, 'tackle');
          }
        }
        if (prevCarrier && prevCarrier.id !== entry.id && prevCarrier !== hitOpponent) {
          prevCarrier.stunCooldown = Math.max(prevCarrier.stunCooldown, 0.55);
          prevCarrier.reStealCooldown = Math.max(prevCarrier.reStealCooldown || 0, 0.50);
        }
        if (distBall <= 1.08 && ball.position.y < 1.25) {
          const incomingFast = ball.velocity.length() > 6.5;
          if (entry.id === state.activeId) {
            state.ultCharge = addUltCharge(state.ultCharge, ULT_CONFIG.stealGain);
          }
          entry.stealGraceTimer = FIFA_CONTROL_CONFIG.stealGraceSec;
          if (seq === 'block' || incomingFast) {
            ball.velocity.copy(facing).multiplyScalar(7.5);
            ball.velocity.y = 2.4;
            state.blocks += 1;
            state.carrierId = null;
            ball.possessionLockTimer = 0.26;
            if (entry.team === 'blue' && !hitOpponent?.injuredTimer) showToast('SHOT BLOCKED!', '#5effb4');
          } else {
            // Slide-tackle cleanly pokes ball ~1.2m into open space along tackler facing (zero backward snap!)
            ball.velocity.copy(facing).multiplyScalar(7.2);
            ball.velocity.y = 0.35;
            state.tackles += 1;
            if (entry.id === state.activeId) awardXp(XP_REWARDS.tackle, 'tackle');
            state.carrierId = null;
            ball.possessionLockTimer = 0.16;
            if (entry.team === 'blue' && !hitOpponent?.injuredTimer) showToast('CLEAN SLIDE STEAL!', '#5effb4');
          }
          ball.pendingReceiverId = null;
          ball.pendingSwitchTimer = 0;
          ball.lastTouchTeam = entry.team;
          ball.lastTouchId = entry.id;
        }
        audio.playTackle();
        spawnShockwave(ball.position, entry.ringColor, 2.5);
        continue;
      }
    }

    // 2. Guaranteed kick contact when kick swing is underway near ball (rejects stale reset epochs & unreachable height!)
    if (spec && spec.epoch !== (state.resetEpoch || 0)) {
      kickSpec.delete(who);
    } else if (spec && !kickTouched.has(who)) {
      const aPos = who.getPosition(tmp1);
      const distBall = Math.hypot(ball.position.x - aPos.x, ball.position.z - aPos.z);
      const ballH = ball.position.y - (who.object?.position?.y || 0);
      const swingReady =
        (kicking && (who.interaction?.stage === 'Kick' || who.interaction?.stage === 'Recover')) ||
        (state.elapsed - spec.startedAt > 0.56 && state.elapsed - spec.startedAt < 2.2);
      if (swingReady && distBall < 1.85 && ballH <= 1.55) {
        applyKickImpulse(who, spec, kicking?.direction || spec.direction);
        continue;
      }
    }

    // Skip foot bounce if ball is being lifted by the active player's gravity field
    if (state.gravityFieldActive && entry.id === state.activeId) continue;
    // A ball just struck past the kicker's own legs (a shot at a goal behind the player) does not bounce off them.
    if (ball.lastTouchId === entry.id && ball.possessionLockTimer > 0) continue;

    for (const jName of FOOT_JOINTS) {
      const jp = who.jointPosition(jName, tmp1);
      if (!jp) continue;
      const reach = ball.r + (jName.endsWith('Shin') ? 0.08 : 0.095);
      const d = ball.position.distanceTo(jp);
      if (d >= reach) continue;

      if (kicking && spec && !kickTouched.has(who) && jName.startsWith(kicking.foot)) {
        applyKickImpulse(who, spec, kicking.direction || spec.direction);
        continue;
      }

      if (state.carrierId === entry.id) continue;

      const n = tmp2.subVectors(ball.position, jp).setY(0);
      if (n.lengthSq() < 1e-6) n.set(0, 0, -1);
      n.normalize();
      ball.position.addScaledVector(n, reach - d);
      const jv = who.jointVelocity(jName, tmp3);
      const push = Math.max(0.8, jv.dot(n));
      const vn = ball.velocity.dot(n);
      const targetSpeed = push * (entry.id === state.activeId && state.powerActive ? 1.45 : 1.18);
      if (vn < targetSpeed) {
        ball.velocity.addScaledVector(n, targetSpeed - vn);
      }
    }

    // Solid ball-vs-body pushout (minDist = 0.44m from torso center) so ball NEVER clips inside body/legs!
    const hips = who.jointPosition('Hips', tmp1);
    const neck = who.jointPosition('Neck1', tmp2);
    if (hips) {
      const pY = who.object?.position?.y || 0;
      if (ball.position.y >= pY && ball.position.y <= pY + 1.68) {
        const bdx = ball.position.x - hips.x;
        const bdz = ball.position.z - hips.z;
        const bd = Math.hypot(bdx, bdz);
        const minBodyBallDist = 0.44;
        if (bd < minBodyBallDist) {
          const nx = bd > 1e-5 ? bdx / bd : 0;
          const nz = bd > 1e-5 ? bdz / bd : -1;
          ball.position.x = hips.x + nx * minBodyBallDist;
          ball.position.z = hips.z + nz * minBodyBallDist;
          if (state.carrierId !== entry.id) {
            bounceBall(tmp4.set(nx, 0, nz), 0.32);
          }
        }
      }
    }
    if (hips && neck && state.carrierId !== entry.id) {
      const q = closestOnSegment(hips, neck, ball.position, tmp3);
      const d = ball.position.distanceTo(q);
      if (d < ball.r + 0.24 && d > 1e-6) {
        const n = tmp4.subVectors(ball.position, q).divideScalar(d);
        ball.position.copy(q).addScaledVector(n, ball.r + 0.24);
        bounceBall(n, 0.35);
        if (entry.role === 'keeper' && ball.velocity.length() > 5.0 && !state.kickoffResetPending) {
          state.blocks += 1;
          audio.playSave(false);
          crowdExcitement = Math.min(1, crowdExcitement + 0.45);
          showToast(`${entry.name} SAVE!`, entry.ringColor);
        }
      }
    }
  }

  // Strict Post-Pose Goalkeeper Contact Resolution (swept ballPrev -> ball.position vs CURRENT-FRAME RENDERED GLOVES!)
  for (const a of roster) {
    if (a.role !== 'keeper' || !a.gkState || !a.char.ready || !a.char.object.visible) continue;
    const renderedGloves = a.rig?.getRenderedGloveTransforms?.() || null;
    const mates = roster
      .filter((m) => m.team === a.team && m.id !== a.id)
      .map((m) => {
        const mp = m.char.getPosition(tmp4);
        return { id: m.id, x: mp.x, z: mp.z };
      });
    const gkRes = resolveGoalkeeperContact(a.gkState, {
      ballPrev,
      ballPos: { x: ball.position.x, y: ball.position.y, z: ball.position.z },
      ballVel: { x: ball.velocity.x, y: ball.velocity.y, z: ball.velocity.z },
      ballRadius: ball.r,
      renderedGloves,
      dt,
      teammates: mates,
    });
    if (gkRes.holdBallPos) {
      ball.position.set(gkRes.holdBallPos.x, gkRes.holdBallPos.y, gkRes.holdBallPos.z);
      ball.velocity.set(0, 0, 0);
      ball.possessionLockTimer = 0.25;
      state.carrierId = a.id;
    }
    if (gkRes.contactEvent && !state.kickoffResetPending) {
      if (ball.ultTag) detonateUltimateBall(ball.position);
      const ev = gkRes.contactEvent;
      state.blocks += 1;
      state.gkSaves += 1;
      ball.lastTouchTeam = a.team;
      ball.lastTouchId = a.id;
      ball.gravityFieldStrength = 0;
      state.gravityFieldActive = false;
      audio.playSave(ev.kind === 'catch');
      crowdExcitement = Math.min(1, crowdExcitement + 0.55);
      state.gkContactTraces.push({
        timeSec: Number(state.elapsed.toFixed(3)),
        keeperId: a.id,
        kind: ev.kind,
        handIndex: ev.handIndex,
        actualHandDistM: ev.actualHandDistM,
        palmCenterDistM: ev.palmCenterDistM,
        contactThresholdM: ev.contactThresholdM,
        sweptT: ev.sweptT,
        ballSpeed: ev.ballSpeed,
        ballPosBefore: [Number(ev.ballPosBefore.x.toFixed(3)), Number(ev.ballPosBefore.y.toFixed(3)), Number(ev.ballPosBefore.z.toFixed(3))],
        ballPosAfter: [Number(ev.ballPosAfter.x.toFixed(3)), Number(ev.ballPosAfter.y.toFixed(3)), Number(ev.ballPosAfter.z.toFixed(3))],
        renderedMidPalm: [Number(ev.renderedMidPalm.x.toFixed(3)), Number(ev.renderedMidPalm.y.toFixed(3)), Number(ev.renderedMidPalm.z.toFixed(3))],
      });
      if (state.gkContactTraces.length > 24) state.gkContactTraces.shift();

      if (ev.kind === 'catch') {
        state.gkCatches += 1;
        spawnShockwave(ball.position, a.ringColor, 2.2, 0.35);
        showToast(`${a.name} CATCH!`, a.ringColor);
      } else if (ev.kind === 'parry' && ev.parryVel) {
        state.gkParries += 1;
        if (ev.parryBallPos) {
          ball.position.set(ev.parryBallPos.x, ev.parryBallPos.y, ev.parryBallPos.z);
        }
        ball.velocity.set(ev.parryVel.vx, ev.parryVel.vy, ev.parryVel.vz);
        ball.possessionLockTimer = 0.32;
        state.carrierId = null;
        spawnKickArcVfx(ball.position, _ballVelDir.copy(ball.velocity).normalize(), { powered: true, color: a.ringColor });
        spawnShockwave(ball.position, a.ringColor, 2.8, 0.38);
        showToast(`${a.name} PARRY!`, a.ringColor);
      }
    }
    if (gkRes.releaseEvent) {
      a.char.playAction?.('gk_throw', { duration: 0.42, blendIn: 0.08, blendOut: 0.16 });
      if (gkRes.releaseEvent.fromPos) {
        ball.position.set(gkRes.releaseEvent.fromPos.x, gkRes.releaseEvent.fromPos.y, gkRes.releaseEvent.fromPos.z);
      }
      ball.velocity.set(gkRes.releaseEvent.vx, gkRes.releaseEvent.vy, gkRes.releaseEvent.vz);
      ball.possessionLockTimer = 0.42;
      state.carrierId = null;
      audio.playKick(false, true);
      spawnKickArcVfx(ball.position, _ballVelDir.copy(ball.velocity).normalize(), { powered: false, color: a.ringColor });
    }
  }

  // ---- V23 Tightened 50/50 Loose-Ball Clash Explosions (NEVER interrupts active dribbling!) ----
  if (state.mode === 'match' && !state.pickerOpen && !state.carrierId && state.clashCooldown <= 0) {
    const clashPlayers = roster
      .filter((r) => r.char.ready && r.char.object.visible && r.role !== 'keeper')
      .map((r) => {
        const rp = r.char.getPosition(tmp1);
        const rSeq = r.char.controller?.action?.name;
        return {
          id: r.id,
          team: r.team,
          role: r.role,
          injured: r.injuredTimer > 0,
          x: rp.x,
          y: r.char.object.position.y || 0,
          z: rp.z,
          vx: r.kinVel.x,
          vz: r.kinVel.z,
          lunging: r.attackLungeTimer > 0 || rSeq === 'tackle' || rSeq === 'slide_tackle',
          aerial: (r.char.object.position.y || 0) >= 0.22,
        };
      });
    const clash = evaluateContestedClash({
      players: clashPlayers,
      ball: { x: ball.position.x, y: ball.position.y, z: ball.position.z, vx: ball.velocity.x, vy: ball.velocity.y, vz: ball.velocity.z },
      carrierId: state.carrierId,
      clashCooldown: state.clashCooldown,
    });
    if (clash.triggered) {
      state.clashes += 1;
      state.clashCooldown = clash.cooldownSec;
      state.hitstopTimer = Math.max(state.hitstopTimer, clash.hitstopSec);
      const pA = rosterById.get(clash.playerAId);
      const pB = rosterById.get(clash.playerBId);
      if (pA) {
        pA.kinVel.set(clash.recoilA.vx, 0, clash.recoilA.vz);
        pA.knockbackSlideTimer = 0.36;
        pA.stunCooldown = Math.max(pA.stunCooldown, 0.38);
        fluxVfx.spawnGroundDecal(pA.char.getPosition(tmp1), { kind: 'dustring', colorA: '#dff4ff', colorB: '#5a7f6c', startScale: 0.55, endScale: 2.1, life: 0.42 });
      }
      if (pB) {
        pB.kinVel.set(clash.recoilB.vx, 0, clash.recoilB.vz);
        pB.knockbackSlideTimer = 0.36;
        pB.stunCooldown = Math.max(pB.stunCooldown, 0.38);
        fluxVfx.spawnGroundDecal(pB.char.getPosition(tmp1), { kind: 'dustring', colorA: '#ffdce6', colorB: '#5a7f6c', startScale: 0.55, endScale: 2.1, life: 0.42 });
      }
      state.carrierId = null;
      ball.possessionLockTimer = 0.30;
      ball.velocity.set(clash.ballImpulse.vx, clash.ballImpulse.vy, clash.ballImpulse.vz);
      if (pA?.id === state.activeId || pB?.id === state.activeId) {
        state.ultCharge = addUltCharge(state.ultCharge, ULT_CONFIG.clashGain);
      }
      const heroPreset = getSelectedCharacter();
      fluxVfx.spawnClashExplosion(clash.clashPos, {
        colorA: heroPreset.accentColor || '#38ebff',
        colorB: '#ff3878',
        boltCount: clash.boltCount,
        scale: 1.48,
        shake: 0.25,
      });
      audio.playKick(true, false);
      crowdExcitement = Math.min(1, crowdExcitement + 0.72);
      showToast('FLUX CLASH!!', '#ffd84d');
    }
  }

  // Goal detection. North Goal (Blue scores) & South Goal (Rival scores)
  if (state.goalCooldown <= 0 && Math.abs(ball.position.x) < goalHalfW && ball.position.y < goalHeight) {
    if (ball.position.z < PITCH_CONFIG.northGoalZ - ball.r * 0.6) {
      if (ball.ultTag) detonateUltimateBall(ball.position);
      stadium.triggerGoalNetImpact?.(
        ball.position.x,
        Math.max(0.35, ball.position.y),
        PITCH_CONFIG.northGoalZ - PITCH_CONFIG.goalDepth,
        ball.velocity.x,
        ball.velocity.y,
        Math.min(-8.0, ball.velocity.z),
      );
      state.netImpacts = (state.netImpacts || 0) + 1;
      tutorialGoalSignal = true;
      state.goals += 1;
      awardXp(XP_REWARDS.goal, 'goal');
      state.energy = Math.min(100, state.energy + 45);
      state.energyExhausted = false;
      state.goalCooldown = 3.2;
      const scoreEl = $('score-goals');
      if (scoreEl) scoreEl.textContent = String(state.goals);
      audio.playGoal();
      crowdExcitement = 1.0;
      const hp = getSelectedCharacter();
      spawnGoalBurstVfx(
        ball.position,
        ball.fluxTimer > 0 ? '#ffd24c' : hp.accentColor,
        ball.fluxTimer > 0 ? hp.accentColor : '#ffd24c',
      );
      showToast(state.mode === 'tutorial' ? 'TRAINING GOAL!!' : ball.fluxTimer > 0 ? 'BLUE FLUX GOAL!!' : 'BLUE GOAL!', hp.accentColor);
      if (goalResetTimer) clearTimeout(goalResetTimer);
      if (state.mode === 'tutorial') {
        goalResetTimer = setTimeout(() => {
          goalResetTimer = null;
          if (state.mode === 'tutorial' && !state.pickerOpen) {
            const p = primaryAvatar.char.getPosition(tmp1);
            const f = getWorldFacing(primaryAvatar, tmp2);
            ball.position.set(
              Math.max(-halfW + 1.5, Math.min(halfW - 1.5, p.x + f.x * 2.0)),
              ball.r,
              Math.max(-halfL + 3.0, Math.min(halfL - 2.0, p.z + f.z * 2.0)),
            );
            ball.velocity.set(0, 0, 0);
            ball.possessionLockTimer = 0;
            state.carrierId = null;
          }
        }, 1600);
      } else {
        state.kickoffResetPending = true;
        goalResetTimer = setTimeout(() => resetBallAndPlay(), 2300);
      }
    } else if (ball.position.z > PITCH_CONFIG.southGoalZ + ball.r * 0.6) {
      stadium.triggerGoalNetImpact?.(
        ball.position.x,
        Math.max(0.35, ball.position.y),
        PITCH_CONFIG.southGoalZ + PITCH_CONFIG.goalDepth,
        ball.velocity.x,
        ball.velocity.y,
        Math.max(8.0, ball.velocity.z),
      );
      state.netImpacts = (state.netImpacts || 0) + 1;
      state.rivalGoals += 1;
      state.goalCooldown = 3.2;
      const rEl = $('score-rival');
      if (rEl) rEl.textContent = String(state.rivalGoals);
      audio.playGoal();
      crowdExcitement = 1.0;
      spawnGoalBurstVfx(ball.position, '#ff4868', '#ffad33');
      showToast('RIVAL GOAL!', '#ff4262');
      if (goalResetTimer) clearTimeout(goalResetTimer);
      state.kickoffResetPending = true;
      goalResetTimer = setTimeout(() => resetBallAndPlay(), 2300);
    }
  }

  // Authentic 3D Rolling Spin, Topspin Dip / Backspin Loft & Airborne Magnus Curve (zero-alloc!)
  const spinStep = stepBallSpinAndMagnus({
    vel: ball.velocity,
    angularVel: ball.angularVel,
    posY: ball.position.y,
    ballRadius: ball.r,
    dt,
    out: _spinStepOut,
  });
  if (spinStep.spinAngleRad > 1e-5) {
    ball.mesh.rotateOnWorldAxis(
      tmp1.set(spinStep.spinAxis.x, spinStep.spinAxis.y, spinStep.spinAxis.z),
      spinStep.spinAngleRad,
    );
  } else if (ball.gravityFieldStrength > 0.2) {
    ball.mesh.rotation.y += dt * 5.0 * ball.gravityFieldStrength;
  }
  ball.mesh.position.copy(ball.position);
};

// ---- 7. V7 Contact-Aware Goalkeepers & Responsive Anti-Clumping Outfield AI ----
let aiDecisionCache = new Map();
let aiDecisionAcc = 0;
const PITCH_PHYSICS = {
  ...PITCH_CONFIG,
  // Players walk cleanly up to halfW+0.35 (19.35m) / halfL+0.35 (26.35m), 0.51m past ball touchlines!
  wallX: PITCH_CONFIG.halfW + 0.35 + 0.42,
  wallZ: PITCH_CONFIG.halfL + 0.35 + 0.42,
};

// ---- Bot difficulty (saved per player, default Normal). Hard is the original behaviour.
const BOT_LEVELS = {
  easy: { label: 'EASY', graceSec: 1.6, tackleChance: 0.35, tackleRange: 0.95, tackleCd: 5.5, teamTackleGap: 3.0, pressDist: 9.0, standOff: 1.9, reactSec: 0.45, speedMul: 0.82, aimErrDeg: 9 },
  normal: { label: 'NORMAL', graceSec: 1.1, tackleChance: 0.6, tackleRange: 1.15, tackleCd: 4.2, teamTackleGap: 1.8, pressDist: 14.0, standOff: 1.4, reactSec: 0.25, speedMul: 0.9, aimErrDeg: 4 },
  hard: { label: 'HARD', graceSec: 0, tackleChance: 1, tackleRange: 1.35, tackleCd: 3.2, teamTackleGap: 0, pressDist: 99, standOff: 0, reactSec: 0, speedMul: 1, aimErrDeg: 0 },
};
const BOT_LEVEL_KEY = 'gf.bots.level';
const BOT_LEVEL_ORDER = ['easy', 'normal', 'hard'];
const readBotLevel = () => {
  try {
    const v = localStorage.getItem(BOT_LEVEL_KEY);
    return BOT_LEVELS[v] ? v : 'normal';
  } catch {
    return 'normal';
  }
};
let botLevelId = readBotLevel();
const botLevel = () => BOT_LEVELS[botLevelId];
const botAimError = (from, target) => {
  const err = ((Math.random() * 2 - 1) * botLevel().aimErrDeg * Math.PI) / 180;
  if (!err) return target;
  const dx = target.x - from.x;
  const dz = target.z - from.z;
  const c = Math.cos(err);
  const sn = Math.sin(err);
  return new THREE.Vector3(from.x + dx * c - dz * sn, target.y, from.z + dx * sn + dz * c);
};
let rivalLastTackleAt = -99;
let carrierSinceSec = 0;
let carrierSeenId = null;

const updateTeamAI = (dt) => {
  if (state.pickerOpen || state.mode === 'tutorial') return;
  const queueDepth = primaryAvatar.char.engine?.waiting ?? 0;

  if (state.carrierId !== carrierSeenId) {
    carrierSeenId = state.carrierId;
    carrierSinceSec = state.elapsed;
  }
  // Refresh outfield tactical roles at ~10 Hz (never blocked by neural inference queue!)
  aiDecisionAcc += dt;
  if (aiDecisionAcc >= 0.10 || aiDecisionCache.size === 0) {
    aiDecisionAcc = 0;
    const playerStates = roster.map((a) => {
      const p = a.char.getPosition(tmp1);
      return {
        id: a.id,
        team: a.team,
        role: a.role,
        x: p.x,
        z: p.z,
        fx: a.kinFacing?.x ?? 0,
        fz: a.kinFacing?.z ?? (a.team === 'blue' ? -1 : 1),
        active: a.id === state.activeId,
        injured: a.injuredTimer > 0,
      };
    });
    aiDecisionCache = computeOutfieldDecisions({
      players: playerStates,
      ball: {
        x: ball.position.x,
        y: ball.position.y,
        z: ball.position.z,
        vx: ball.velocity.x,
        vy: ball.velocity.y,
        vz: ball.velocity.z,
      },
      carrierId: state.carrierId,
      pendingReceiverId: ball.pendingReceiverId,
      pitch: PITCH_PHYSICS,
      level: botLevel(),
      carrierAgeSec: state.elapsed - carrierSinceSec,
    });
  }

  for (const a of roster) {
    a.tackleCooldown = Math.max(0, a.tackleCooldown - dt);
    a.stunCooldown = Math.max(0, a.stunCooldown - dt);
    a.stealGraceTimer = Math.max(0, (a.stealGraceTimer || 0) - dt);
    a.reStealCooldown = Math.max(0, (a.reStealCooldown || 0) - dt);
    a.headerNodTimer = Math.max(0, (a.headerNodTimer || 0) - dt);
    a.attackLungeTimer = Math.max(0, (a.attackLungeTimer || 0) - dt);
    if ((a.cryoSlowTimer || 0) > 0) {
      a.cryoSlowTimer = Math.max(0, a.cryoSlowTimer - dt);
      if (a.cryoSlowTimer <= 0) a.cryoSlowMul = 1.0;
    }
    if (a.injuredTimer > 0) {
      a.injuredTimer = Math.max(0, a.injuredTimer - dt);
      a.injuredElapsed = (a.injuredElapsed || 0) + dt;
      // Progressive physics knockback turf-slide deceleration (never snaps to zero!)
      if (a.knockbackSlideTimer > 0 || Math.hypot(a.kinVel.x, a.kinVel.z) > 0.16) {
        a.knockbackSlideTimer = Math.max(0, (a.knockbackSlideTimer || 0) - dt);
        if (a.char.ready) {
          const curP = a.char.getPosition(tmp1);
          const slide = stepKnockbackSlide({
            pos: { x: curP.x, z: curP.z },
            vel: { x: a.kinVel.x, z: a.kinVel.z },
            dt,
            pitch: PITCH_PHYSICS,
            friction: 4.2,
          });
          a.char.object.position.x += slide.x - curP.x;
          a.char.object.position.z += slide.z - curP.z;
          a.kinVel.set(slide.vx, 0, slide.vz);
        }
      }
      // Spawn turf landing dust puff as player hits the grass (~0.34s after impact!)
      if (a.injuredElapsed >= 0.34 && !a.knockbackLandingDustDone && a.char.ready) {
        a.knockbackLandingDustDone = true;
        fluxVfx.spawnGroundDecal(a.char.getPosition(tmp1), {
          kind: 'dustring',
          colorA: '#dcebe2',
          colorB: '#5a7f6c',
          startScale: 0.85,
          endScale: 2.5,
          life: 0.48,
        });
      }
      if (a.injuredTimer <= 0) {
        a.injuredElapsed = 0;
        a.knockbackSlideTimer = 0;
        a.rig?.setInjuredBadge?.(false);
      }
    }
    if (a.id === state.activeId || !a.char.ready) continue;

    // A. Goalkeeper Phase 1 (PRE-POSE Intention & Kinematic Root / Overlay Update ONLY. NO collision here!)
    if (a.role === 'keeper' && a.gkState) {
      const tmpBall = {
        x: ball.position.x,
        y: ball.position.y,
        z: ball.position.z,
        vx: ball.velocity.x,
        vy: ball.velocity.y,
        vz: ball.velocity.z,
        r: ball.r,
      };
      const carrierTeamNow = state.carrierId ? (rosterById.get(state.carrierId)?.team ?? null) : null;
      const out = stepGoalkeeperIntent(a.gkState, {
        ball: tmpBall,
        dt,
        pitch: PITCH_PHYSICS,
        carrierTeam: carrierTeamNow,
      });

      // Keep goalkeeper root anchored accurately to physical FSM position
      const curWorld = a.char.getPosition(tmp1);
      a.char.object.position.x += out.x - curWorld.x;
      a.char.object.position.z += out.z - curWorld.z;
      a.char.object.position.y = out.y;
      if (a.rig?.groundRing) a.rig.groundRing.position.y = 0.026 - out.y;
      if (a.rig?.activeRing) a.rig.activeRing.position.y = 0.03 - out.y;

      const gkRushSpd = out.rushSpeed || 0;
      const isRushingOut = out.state === 'rush_collect' || gkRushSpd > 0.6;
      if (isRushingOut && Math.hypot(out.vx, out.vz) > 0.25) {
        const runLen = Math.hypot(out.vx, out.vz);
        const rx = out.vx / runLen;
        const rz = out.vz / runLen;
        a.kinFacing.set(rx, 0, rz);
        a.char.object.rotation.y = Math.atan2(-rz, rx);
      } else {
        const faceZ = a.gkState.isNorth ? 1 : -1;
        a.kinFacing.set(0, 0, faceZ);
        a.char.object.rotation.y = a.gkState.isNorth ? -Math.PI / 2 : Math.PI / 2;
      }
      // Drive real humanoid running stride during Sweeper-GK rush_collect (zero frozen skate!)
      a.char.setLocomotionVelocity?.(isRushingOut ? Math.max(gkRushSpd, Math.hypot(out.vx, out.vz)) : 0, 0, !isRushingOut);

      // Apply athletic multi-joint goalkeeper overlay when guarding/diving/catching (disable static stance during rush_collect!)
      const localDiveRoll = (a.gkState.isNorth ? -1 : 1) * out.diveRollRad;
      const localTrackRight = (a.gkState.isNorth ? -1 : 1) * out.ballTrackX;
      a.rig?.setAuthoredOverlay?.({
        grounded: out.state !== 'dive_jump' && out.y < 0.04,
        jumpLiftY: out.y,
        dashLean: isRushingOut ? 0.16 : 0,
        kickSwing: 0,
        gkActive: !isRushingOut,
        gkDiveBlend: out.diveBlend || 0,
        gkRecoverBlend: out.recoverBlend || 0,
        gkShuffleAmp: out.shuffleAmp || 0,
        gkShufflePhase: out.shufflePhase || 0,
        gkCatchCradle: out.catchCradle || 0,
        gkThrowSwing: out.throwSwing || 0,
        gkBallTrackX: localTrackRight,
        diveRollRad: localDiveRoll,
        crouchDrop: out.crouchDrop || 0,
        reachWeight: out.reachWeight,
        reachTargetWorld: out.reachTarget,
      });
      continue;
    }

    // B. Responsive Anti-Clumping Outfield NPCs + NPC Flux Boosting + High Lofted Aerial Crosses!
    if (a.injuredTimer > 0) {
      a.npcBoostActive = false;
      if (a.knockbackSlideTimer <= 0 && Math.hypot(a.kinVel.x, a.kinVel.z) <= 0.16) {
        a.kinVel.set(0, 0, 0);
      }
      if (a.char.moving && queueDepth < 1) a.char.drive(null);
      continue;
    }

    const dec = aiDecisionCache.get(a.id);
    if (!dec) continue;
    const pos = a.char.getPosition(tmp1);
    const dx = dec.targetX - pos.x;
    const dz = dec.targetZ - pos.z;
    const dist = Math.hypot(dx, dz);

    // NPC Flux Energy & Periodic Flux Boost Bursts (Blue cyan / Rival crimson-orange!)
    a.npcBoostCooldown = Math.max(0, (a.npcBoostCooldown || 0) - dt);
    if (a.npcBoostTimer > 0) {
      a.npcBoostTimer = Math.max(0, a.npcBoostTimer - dt);
      a.npcEnergy = Math.max(0, (a.npcEnergy ?? 100) - dt * 28);
      a.npcBoostActive = a.npcBoostTimer > 0 && a.npcEnergy > 2 && dist > 1.2;
      if (!a.npcBoostActive) {
        a.npcBoostTimer = 0;
        a.npcBoostCooldown = 2.8;
      }
    } else {
      a.npcBoostActive = false;
      a.npcEnergy = Math.min(100, (a.npcEnergy ?? 100) + dt * 18);
      const wantsNpcBoost =
        a.npcBoostCooldown <= 0 &&
        a.npcEnergy >= 38 &&
        a.stunCooldown <= 0 &&
        dist > 2.4 &&
        (state.carrierId === a.id || dec.role === 'chase_ball' || dec.role === 'support_run');
      if (wantsNpcBoost) {
        a.npcBoostTimer = 1.65;
        a.npcBoostActive = true;
        state.npcBoostEvents += 1;
        const boostCol = a.team === 'blue' ? '#38ebff' : '#ff5a36';
        fluxVfx.spawnGroundDecal(pos, {
          kind: 'arc',
          colorA: boostCol,
          colorB: a.team === 'blue' ? '#1864ff' : '#a81434',
          startScale: 0.65,
          endScale: 2.35,
          life: 0.40,
        });
      }
    }

    if (a.npcBoostActive) {
      a.npcStreakAcc = (a.npcStreakAcc || 0) + dt;
      if (a.npcStreakAcc >= 0.24) {
        a.npcStreakAcc = 0;
        fluxVfx.spawnGroundDecal(pos, {
          kind: 'dustring',
          colorA: a.team === 'blue' ? '#8ef4ff' : '#ff9c66',
          colorB: '#5a7f6c',
          startScale: 0.42,
          endScale: 1.45,
          life: 0.30,
        });
      }
    }

    // Execute immediate actions (tackle gated by 1.35m front facing cone + 3.2s cooldown, pass/aerial cross, shoot)
    const lvl = botLevel();
    const tackleGapOk = state.elapsed - rivalLastTackleAt >= lvl.teamTackleGap;
    if (dec.action === 'tackle' && a.tackleCooldown <= 0 && (a.reStealCooldown || 0) <= 0 && tackleGapOk) {
      const toBx = ball.position.x - pos.x;
      const toBz = ball.position.z - pos.z;
      const dB = Math.hypot(toBx, toBz);
      const af = getWorldFacing(a, tmp3);
      if (dB <= lvl.tackleRange && dB > 0.05 && (toBx * af.x + toBz * af.z) / dB > 0.65) {
        if (Math.random() >= lvl.tackleChance) {
          a.tackleCooldown = 0.8;
        } else {
          doTackleOrBlock(a);
          a.tackleCooldown = lvl.tackleCd;
          rivalLastTackleAt = state.elapsed;
          continue;
        }
      }
    }
    if (dec.intent === 'press_ball') turnPresserToCloseBall(a, pos);
    if (dec.action === 'shoot' && a.aiTimer <= 0) {
      triggerKick(a.char, {
        at: a.team === 'rival' ? botAimError(pos, new THREE.Vector3(dec.targetX, 0, dec.targetZ)) : new THREE.Vector3(dec.targetX, 0, dec.targetZ),
        speed: a.npcBoostActive ? 19.2 : 16.5,
        lift: a.npcBoostActive ? 3.4 : 2.6,
        power: 1.5,
        flux: !!a.npcBoostActive,
        isPass: false,
        color: a.team === 'blue' ? '#38ebff' : '#ff4262',
      });
      a.aiTimer = 1.4;
      continue;
    }
    if (dec.action === 'pass' && a.aiTimer <= 0) {
      a.npcPassCount = (a.npcPassCount || 0) + 1;
      const passDist = Math.hypot(dec.targetX - pos.x, dec.targetZ - pos.z);
      // Frequently loft exciting high arcing aerial crosses (y peaking 1.8..3.8m) for Shift+Jump headers!
      const loftAerial = passDist > 5.5 && (a.npcPassCount % 2 === 1 || Math.abs(pos.x) > 5.2);
      triggerKick(a.char, {
        at: a.team === 'rival' ? botAimError(pos, new THREE.Vector3(dec.targetX, 0, dec.targetZ)) : new THREE.Vector3(dec.targetX, 0, dec.targetZ),
        speed: loftAerial ? Math.min(15.2, Math.max(9.5, passDist * 0.88)) : 14.2,
        lift: loftAerial ? Math.min(8.6, 6.8 + passDist * 0.10) : 0.75,
        power: loftAerial ? 1.35 : 1.1,
        flux: !!a.npcBoostActive,
        isPass: true,
        receiverId: dec.passTargetId || null,
        color: a.ringColor,
      });
      a.aiTimer = 1.2;
      continue;
    }
    a.aiTimer = Math.max(0, a.aiTimer - dt);

    // V22 Continuous smooth grounded outfield NPC steering:
    // - Lowered stop threshold from 0.65m to 0.16m so loose center balls are ALWAYS picked up!
    // - Decoupled locomotion drive() from aiTimer (eliminates 1.4s ice-skating lockout!)
    // - Applies KIRA Cryo Slow multiplier when frosted!
    if (dist > 0.16 && a.stunCooldown <= 0 && !a.char.controller?.busy) {
      const nx = dx / dist;
      const nz = dz / dist;
      const slowMul = (a.cryoSlowTimer || 0) > 0 ? (a.cryoSlowMul || 0.35) : 1.0;
      const topSpd = (a.npcBoostActive ? 8.6 : Math.min(6.4, dec.speed || 5.6)) * slowMul * (a.team === 'rival' ? botLevel().speedMul : 1);
      const wantSpd = Math.min(topSpd, Math.max(2.2 * slowMul, dist * 3.8));
      const accel = 1 - Math.exp(-dt * (a.npcBoostActive ? 14.0 : 11.0));
      a.kinVel.x += (nx * wantSpd - a.kinVel.x) * accel;
      a.kinVel.z += (nz * wantSpd - a.kinVel.z) * accel;
      a.kinFacing.lerp(tmp2.set(nx, 0, nz), 1 - Math.exp(-dt * 12)).normalize();
      const npcSpd = Math.hypot(a.kinVel.x, a.kinVel.z);
      const npcGait = npcSpd > 5.8 ? 'sprint' : computeLocomotionGaitAndScale(npcSpd).gait;
      if (npcSpd > 0.25) a.char.drive(tmp2.set(nx, 0, nz), npcGait === 'idle' ? 'walk' : npcGait);
      else a.char.drive(null);
    } else {
      a.kinVel.multiplyScalar(Math.exp(-dt * 12));
      if (Math.hypot(a.kinVel.x, a.kinVel.z) < 0.15) {
        a.kinVel.set(0, 0, 0);
        if (a.char.moving) a.char.drive(null);
      }
    }
  }
};

// ---- 8. Classic PC Football Controls (ONLY Arrows Move; W/A/S/D Execute Actions; Held Shift = Power) ----
const keys = new Set();
let keyDriving = false;
const inputBuffer = new ActionInputBuffer({ maxAgeSec: 0.18 });

const BALL_ACTION_KINDS = new Set([
  'pass_short',
  'pass_through',
  'pass_lob',
  'shoot',
  'chip',
  'aerial_strike',
]);

const touchJoy = { active: false, pointerId: null, x: 0, y: 0 };
let touchPowerActive = false;

// V27: Re-evaluate Flux state live from Shift held, E Superpower toggle, or mobile Flux toggle
const syncShiftPowerState = () => {
  state.powerHeld = keys.has('ShiftLeft') || keys.has('ShiftRight') || touchPowerActive || !!state.fluxToggleActive;
  if (state.energyExhausted && state.energy >= 8) {
    state.energyExhausted = false;
  }
  state.powerActive = state.powerHeld && !state.energyExhausted && state.energy > 0.5;
  return state.powerActive;
};

// Single owned command commit path for both immediate and buffered gameplay actions:
// - Rejects all gameplay commands while paused
// - Re-reads physical Shift modifier live at commit time
// - Enforces explicit busy tackle/block non-cancellation policy (queues into 180 ms buffer)
// - Commits at most one accepted ball action per simulation tick
// - Clears any older buffered command once a command is accepted
const commitActionCommand = (kind, payload = {}, { fromBuffer = false } = {}) => {
  if (state.paused) return false;
  syncShiftPowerState();

  const active = getActiveAvatar();
  if (!active || !active.char.ready) return false;

  const isBallAction = BALL_ACTION_KINDS.has(kind);
  const seq = active.char.controller?.action?.name;
  const busyLocked = !!(active.char.controller?.busy && (seq === 'tackle' || seq === 'block'));

  // At most one accepted ball action per simulation tick: do not double-kick or overwrite this tick's accepted action
  if (isBallAction && state.lastBallActionTick === state.tickSerial) {
    return false;
  }

  // Explicit tackle/block cancellation policy: ball actions & jumps never cancel an in-progress tackle/block;
  // defer them cleanly to the bounded 180 ms buffer to execute upon recovery if still within window.
  if (busyLocked && (isBallAction || kind === 'jump')) {
    if (!fromBuffer) {
      inputBuffer.queue(kind, payload, state.elapsed, state.controlEpoch || 0);
    }
    return false;
  }

  let ok = false;
  if (kind === 'jump') {
    ok = doHyperJump(payload.forcePower ?? null);
  } else if (kind === 'aerial_strike') {
    ok = executeAerialStrike(active, payload.charge ?? 0.8, payload.aim || null);
  } else if (kind === 'shoot') {
    ok = doPlayerShot(payload.charge ?? 0.55, 'shoot', payload.power || 0, payload.aim || null);
  } else if (kind === 'chip') {
    ok = doPlayerShot(payload.charge ?? 0.55, 'chip');
  } else if (kind === 'pass_through') {
    ok = doPass('through');
  } else if (kind === 'pass_lob') {
    ok = doPass('lob');
  } else if (kind === 'pass_short') {
    ok = doPass('short');
  }

  if (ok) {
    if (isBallAction) {
      state.lastBallActionTick = state.tickSerial;
    }
    // Any accepted command invalidates older buffered retries so two commands cannot both kick!
    inputBuffer.clearBuffer();
    return true;
  }

  if (!fromBuffer) {
    // Retain through only a short bounded transition (<= 180 ms) bound to current controlEpoch
    inputBuffer.queue(kind, payload, state.elapsed, state.controlEpoch || 0);
  }
  return false;
};

const flushBufferedAction = () => {
  if (state.paused) return;
  const pending = inputBuffer.peek(state.elapsed, state.controlEpoch || 0);
  if (!pending) return;
  commitActionCommand(pending.kind, pending.payload, { fromBuffer: true });
};

// ---- SHOOT: hold to charge, release fires, and a press is never silently dropped.
// Power 0 is today's tap for that input; power 1 is a 1 s hold, SHOT_POWER_GAIN faster.
const SHOT_POWER_GAIN = 0.35;
const SHIELD_SPEED_MUL = 0.72;
const SHIELD_SLIDE_STEAL_CHANCE = 0.35;
// Shield: the ball sits on the side away from the nearest rival, the body in between.
const shieldProbe = new THREE.Vector3();
const shieldBallSide = (carrier, cPos, facingOut) => {
  let best = null;
  let bestD = Infinity;
  for (const r of roster) {
    if (r.team === carrier.team || !r.char.ready) continue;
    const q = r.char.getPosition(shieldProbe);
    const d = Math.hypot(q.x - cPos.x, q.z - cPos.z);
    if (d < bestD) {
      bestD = d;
      best = q.clone();
    }
  }
  if (best && bestD > 0.05 && bestD < 8) facingOut.set((cPos.x - best.x) / bestD, 0, (cPos.z - best.z) / bestD);
};
const SHOT_HOLD_FULL_SEC = 1.0;
const SHOT_QUEUE_SEC = 0.6;
const SHOT_REACH_M = 3.5;
const shotHold = { down: false, t0: 0, tapCharge: 0.72, source: null };
let pendingShot = null;
const nowSec = () => performance.now() / 1000;
const isLiveMatch = () => mpClient.connected && mpClient.latestView && state.mode === 'match';
const shotHoldPower = () => (shotHold.down ? Math.min(1, (nowSec() - shotHold.t0) / SHOT_HOLD_FULL_SEC) : 0);

const shotContext = (active) => {
  const pPos = active.char.getPosition(tmp1);
  const hips = active.char.ready ? active.char.jointPosition('Hips', tmp5) : null;
  const dist = Math.hypot(ball.position.x - pPos.x, ball.position.z - pPos.z);
  const jumpY = active.char.object?.position?.y || 0;
  const ownsJump = state.jumpArcActive && state.jumpArcOwnerId === active.id;
  const airborne = state.gravityFieldActive || ownsJump || jumpY >= 0.20 || active.char.controller?.action?.name === 'hyper_jump';
  const owns = state.carrierId === active.id;
  const airBallInReach = !owns && ball.position.y > 0.75 && dist < 2.6 && Math.abs(ball.position.y - (hips ? hips.y : 1.0)) <= 1.85;
  return { dist, airborne, owns, airBallInReach, nearBall: owns || dist <= SHOT_REACH_M };
};

// Offline: play the shot now if the ball is playable, else keep it for SHOT_QUEUE_SEC.
const playShotOffline = (tapCharge, power, aim = 'goal') => {
  const active = getActiveAvatar();
  if (!active?.char.ready) return false;
  const c = shotContext(active);
  if ((c.airborne || c.airBallInReach) && ball.position.y >= 1.10 && c.dist <= 1.55 && tryHeaderStrike(active, aim)) return true;
  if (c.airBallInReach) return commitActionCommand('aerial_strike', { charge: Math.min(1, 0.8 + 0.2 * power), aim });
  if (c.owns || c.dist <= FIFA_CONTROL_CONFIG.immediateKickHorizMax) {
    if (commitActionCommand('shoot', { charge: tapCharge, power, aim })) return true;
  }
  pendingShot = { tapCharge, power, aim, until: nowSec() + SHOT_QUEUE_SEC };
  return true;
};

const stepPendingShotOffline = () => {
  if (!pendingShot || isLiveMatch()) return;
  if (nowSec() > pendingShot.until || state.paused) {
    pendingShot = null;
    return;
  }
  const active = getActiveAvatar();
  if (!active?.char.ready || active.injuredTimer > 0) return;
  const c = shotContext(active);
  const busy = !!(active.char.controller?.busy && ['tackle', 'block', 'slide_tackle'].includes(active.char.controller?.action?.name));
  if (busy) return;
  if (c.airBallInReach || c.owns || c.dist <= FIFA_CONTROL_CONFIG.immediateKickHorizMax) {
    const ps = pendingShot;
    pendingShot = null;
    playShotOffline(ps.tapCharge, ps.power, ps.aim);
  }
};

const fireShootPress = (tapCharge, power, offBallFallback, aim = 'goal') => {
  if (state.paused || state.pickerOpen) return false;
  audio.unlock();
  // Live room: the server decides (shot, volley/header, queued shot, or tackle).
  if (isLiveMatch()) return mpClient.queueAction('shoot', tapCharge, power, liveShotAim(aim));
  const active = getActiveAvatar();
  if (!active?.char.ready) return false;
  const c = shotContext(active);
  if (!c.nearBall && !c.airBallInReach) return offBallFallback(active);
  return playShotOffline(tapCharge, power, aim);
};

// A press near the ball (or in the air) charges; a press far from the ball acts at once, as before.
const beginShootPress = (source, tapCharge, offBallFallback, aim = 'goal') => {
  if (state.paused || state.pickerOpen) return;
  const active = getActiveAvatar();
  if (!active?.char.ready) return;
  const c = shotContext(active);
  const live = isLiveMatch();
  if (!c.nearBall && !c.airBallInReach && !c.airborne) {
    if (live) mpClient.queueAction('shoot', tapCharge, 0, liveShotAim(aim));
    else offBallFallback(active);
    return;
  }
  shotHold.down = true;
  shotHold.aim = aim;
  shotHold.t0 = nowSec();
  shotHold.tapCharge = tapCharge;
  shotHold.source = source;
  shotHold.fallback = offBallFallback;
  state.chargingShot = true;
};

const releaseShootPress = (source) => {
  if (!shotHold.down || (source && shotHold.source !== source)) return;
  const power = shotHoldPower();
  shotHold.down = false;
  state.chargingShot = false;
  state.shotCharge = 0;
  fireShootPress(shotHold.tapCharge, power, shotHold.fallback || doTackleOrBlock, shotHold.aim || 'goal');
};

const shotPowerEl = typeof document !== 'undefined' ? document.getElementById('shot-power') : null;
const shotPowerFillEl = typeof document !== 'undefined' ? document.getElementById('shot-power-fill') : null;
const touchShootEl = typeof document !== 'undefined' ? document.getElementById('touch-shoot') : null;
const touchAimEl = typeof document !== 'undefined' ? document.getElementById('touch-aim') : null;
const shotBarProbe = new THREE.Vector3();
const _shotBarCache = { shootQ: -1, aimQ: -1, visible: false, fillPct: -1, x: -9999, y: -9999 };
const syncShotPowerBar = () => {
  const power = shotHoldPower();
  const aimHold = shotHold.aim === 'dir';
  const shootQ = Math.round((aimHold ? 0 : power) * 200);
  const aimQ = Math.round((aimHold ? power : 0) * 200);
  if (touchShootEl && _shotBarCache.shootQ !== shootQ) {
    _shotBarCache.shootQ = shootQ;
    touchShootEl.style.setProperty('--shot-power', (shootQ / 200).toFixed(3));
  }
  if (touchAimEl && _shotBarCache.aimQ !== aimQ) {
    _shotBarCache.aimQ = aimQ;
    touchAimEl.style.setProperty('--shot-power', (aimQ / 200).toFixed(3));
  }
  if (!shotPowerEl) return;
  if (!shotHold.down || state.pickerOpen) {
    if (_shotBarCache.visible) {
      _shotBarCache.visible = false;
      shotPowerEl.classList.remove('visible');
    }
    return;
  }
  const active = getActiveAvatar();
  if (!active?.char.ready) return;
  active.char.getPosition(shotBarProbe);
  shotBarProbe.y += state.firstPersonView ? 0.9 : 2.25;
  if (state.firstPersonView) shotBarProbe.add(tmp2.copy(camera.getWorldDirection(tmp2)).setY(0).normalize().multiplyScalar(1.6));
  shotBarProbe.project(camera);
  const x = Math.round((shotBarProbe.x * 0.5 + 0.5) * innerWidth) - 32;
  const y = Math.round((-shotBarProbe.y * 0.5 + 0.5) * innerHeight) - 4;
  if (_shotBarCache.x !== x || _shotBarCache.y !== y) {
    _shotBarCache.x = x;
    _shotBarCache.y = y;
    shotPowerEl.style.transform = `translate(${x}px, ${y}px)`;
  }
  const fillPct = Math.round(power * 100);
  if (shotPowerFillEl && _shotBarCache.fillPct !== fillPct) {
    _shotBarCache.fillPct = fillPct;
    shotPowerFillEl.style.width = `${fillPct}%`;
  }
  if (!_shotBarCache.visible) {
    _shotBarCache.visible = true;
    shotPowerEl.classList.add('visible');
  }
};

// ---- PASS / CHASE / SHIELD on S (and right mouse, and the PASS touch button).
// Tap with the ball = pass. Hold with the ball = shield. Hold without the ball = run to the ball.
const PASS_TAP_SEC = 0.30;
const passHold = { down: false, t0: 0, source: null };
const beginPassPress = (source) => {
  if (state.paused || state.pickerOpen) return;
  const active = getActiveAvatar();
  if (!active?.char.ready) return;
  passHold.down = true;
  passHold.t0 = nowSec();
  passHold.source = source;
  const c = shotContext(active);
  if (!(c.owns || c.dist <= FIFA_CONTROL_CONFIG.immediateKickHorizMax)) state.chasePressHeld = true;
};
const stepPassHold = () => {
  if (!passHold.down) {
    state.shielding = false;
    return;
  }
  const active = getActiveAvatar();
  const owns = state.carrierId === active?.id;
  const held = nowSec() - passHold.t0;
  state.shielding = owns && held >= PASS_TAP_SEC;
  state.chasePressHeld = !owns;
};
const releasePassPress = (source) => {
  if (!passHold.down || (source && passHold.source !== source)) return;
  const held = nowSec() - passHold.t0;
  const wasShielding = state.shielding;
  passHold.down = false;
  state.shielding = false;
  state.chasePressHeld = false;
  if (wasShielding || held >= PASS_TAP_SEC) return;
  const active = getActiveAvatar();
  if (!active?.char.ready) return;
  const c = shotContext(active);
  const maxPassDist = isLiveMatch() ? 3.2 : FIFA_CONTROL_CONFIG.immediateKickHorizMax;
  if (c.owns || c.dist <= maxPassDist) commitActionCommand('pass_short');
};

// ---- Own player prediction in a live room (see ownPrediction.js). The room still decides; we only stop
// waiting a round trip to see our own feet move. Moments the room drives itself are followed exactly.
const ownPredictor = new OwnPredictor({ halfW: 19, halfL: 26, margin: 0.55 });
const SERVER_DRIVEN_ACTIONS = new Set(['slide_tackle', 'knockdown_fall', 'knockdown_recover', 'ult_blast']);
let ownPredTickSeen = -1;
const stepOwnPrediction = (v, ownId, input, autoChase, firstSync, dt) => {
  const me = ownId ? v.p.find((q) => q.id === ownId) : null;
  const now = performance.now();
  if (!me || firstSync) {
    ownPredictor.reset();
    return false;
  }
  const serverDriven = (v.ko || 0) > 0 || !!v.done || state.fullTimeActive || autoChase || SERVER_DRIVEN_ACTIONS.has(me.ac || '') || !!me.inj;
  const fresh = mpClient.ticksReceived !== ownPredTickSeen;
  ownPredTickSeen = mpClient.ticksReceived;
  if (serverDriven) {
    if (fresh) ownPredictor.follow(now, me.x, me.z, me.vx || 0, me.vz || 0);
    return false;
  }
  if (fresh) ownPredictor.onServer(mpClient.lastTickTimeMs, me.x, me.z, Math.hypot(me.vx || 0, me.vz || 0) > 0.5);
  const speed = predictedSpeed({
    hero: me.h,
    sprint: !!input.flux && (me.en ?? 100) > 1,
    overdrive: !!me.od,
    frozen: !!me.frz,
    shielding: !!input.shield && v.b?.[6] === ownId,
  });
  ownPredictor.step(now, dt, input.mx, input.mz, speed);
  return true;
};

// The first-person eye follows the body root; the hands hang from the same point (see skinnedSomaRig).
const fpAnchorProbe = new THREE.Vector3();
const fpAnchorOf = (entry) => {
  if (!entry.char.ready) return null;
  entry.char.getPosition(fpAnchorProbe);
  return { fpAnchorX: fpAnchorProbe.x, fpAnchorZ: fpAnchorProbe.z };
};

const mpInterpProbe = { x: 0, y: 0, z: 0 };

let wasPointerLocked = false;

const syncPauseMenuDom = () => {
  const menu = $('pause-menu');
  const btnMenu = $('btn-pause-menu');
  const sub = $('pause-subtitle');
  const sndBtn = $('pause-btn-sound');
  const isOpen = !!state.pauseMenuOpen;
  const isLiveMp = mpClient.connected && state.mode === 'match';
  if (menu) {
    menu.classList.toggle('open', isOpen);
    menu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  }
  if (btnMenu) {
    btnMenu.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }
  if (sub) {
    sub.classList.toggle('live-mp', isLiveMp);
    sub.textContent = isLiveMp
      ? 'LIVE MULTIPLAYER. MATCH CONTINUES IN BACKGROUND'
      : 'MATCH PAUSED · PRESS ESC TO RESUME';
  }
  if (sndBtn) {
    const muted = !!audio.muted;
    sndBtn.textContent = muted ? 'SOUND: OFF' : 'SOUND: ON';
    sndBtn.classList.toggle('muted', muted);
  }
  syncMusicControls();
};

function syncMusicControls() {
  const pct = Math.round(audio.music.volume * 100);
  const slider = $('pause-music-vol');
  if (slider && Number(slider.value) !== pct) slider.value = String(pct);
  const label = $('pause-music-val');
  if (label) label.textContent = pct === 0 ? 'OFF' : `${pct}%`;
  const pickerBtn = $('picker-music-btn');
  if (pickerBtn) {
    pickerBtn.textContent = pct === 0 ? '\u266A MUSIC: OFF' : '\u266A MUSIC: ON';
    pickerBtn.classList.toggle('muted', pct === 0);
    pickerBtn.setAttribute('aria-pressed', pct === 0 ? 'false' : 'true');
  }
}

let musicVolumeBeforeOff = 0.7;
function toggleMusic() {
  audio.unlock();
  if (audio.music.volume > 0) {
    musicVolumeBeforeOff = audio.music.volume;
    audio.music.setVolume(0);
  } else {
    audio.music.setVolume(musicVolumeBeforeOff || 0.7);
  }
  syncMusicControls();
}


function setPauseMenuOpen(open) {
  const want = !!open;
  if (want && (state.pickerOpen || state.fullTimeActive)) return false;
  state.pauseMenuOpen = want;
  const isLiveMp = mpClient.connected && state.mode === 'match';
  if (want) {
    toggleHelpDrawer(false);
    keys.clear();
    inputBuffer.clearAll();
    state.pointerGesture = null;
    state.chargingShot = false;
    state.chargingLob = false;
    state.shotCharge = 0;
    state.chasePressHeld = false;
    state.autoChasing = false;
    state.powerHeld = false;
    ball.pendingReceiverId = null;
    ball.pendingSwitchTimer = 0;
    if (typeof document !== 'undefined' && document.pointerLockElement === renderer.domElement) {
      wasPointerLocked = false;
      try { document.exitPointerLock?.(); } catch {}
    }
    state.paused = !isLiveMp;
  } else {
    state.paused = false;
  }
  syncPauseMenuDom();
  return state.pauseMenuOpen;
}

if (typeof document !== 'undefined') {
  document.addEventListener('pointerlockchange', () => {
    const lockedNow = document.pointerLockElement === renderer.domElement;
    if (wasPointerLocked && !lockedNow && !state.pickerOpen && !state.pauseMenuOpen && !state.fullTimeActive && (state.mode === 'match' || state.mode === 'tutorial')) {
      setPauseMenuOpen(true);
    }
    wasPointerLocked = lockedNow;
  });
}

const bindUiBtn = (id, onClick) => {
  const el = $(id);
  if (!el) return;
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    onClick(e);
  });
};

$('pause-menu')?.addEventListener('pointerdown', (e) => e.stopPropagation());
$('pause-menu')?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (e.target === $('pause-menu')) setPauseMenuOpen(false);
});
$('btn-help')?.addEventListener('pointerdown', (e) => e.stopPropagation());
bindUiBtn('btn-pause-menu', () => {
  if (!state.pickerOpen && !state.fullTimeActive) {
    setPauseMenuOpen(!state.pauseMenuOpen);
  }
});
bindUiBtn('pause-btn-resume', () => setPauseMenuOpen(false));
bindUiBtn('pause-btn-striker', () => {
  setPauseMenuOpen(false);
  openCharacterPicker();
});
bindUiBtn('pause-btn-camera', () => {
  setPauseMenuOpen(false);
  cycleCamera();
  syncTouchViewBtn();
});
bindUiBtn('pause-btn-switch', () => {
  setPauseMenuOpen(false);
  switchControlledPlayer();
});
bindUiBtn('pause-btn-invite', () => {
  copyInviteLink();
});
bindUiBtn('pause-btn-controls', () => {
  setPauseMenuOpen(false);
  toggleHelpDrawer(true);
});
const syncBotLevelDom = () => {
  const text = `BOTS: ${botLevel().label}`;
  for (const id of ['picker-bots-btn', 'pause-btn-bots']) {
    const el = $(id);
    if (el) el.textContent = text;
  }
};
const cycleBotLevel = () => {
  botLevelId = BOT_LEVEL_ORDER[(BOT_LEVEL_ORDER.indexOf(botLevelId) + 1) % BOT_LEVEL_ORDER.length];
  try {
    localStorage.setItem(BOT_LEVEL_KEY, botLevelId);
  } catch {}
  syncBotLevelDom();
};
syncBotLevelDom();
bindUiBtn('pause-btn-bots', () => {
  cycleBotLevel();
  showToast(`BOTS: ${botLevel().label}`, '#ffd84d');
});
{
  const btn = $('picker-bots-btn');
  let pressedHere = false;
  btn?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    pressedHere = true;
  });
  btn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!pressedHere && e.detail !== 0) return;
    pressedHere = false;
    cycleBotLevel();
  });
}
{
  const btn = $('picker-controls-btn');
  let pressedHere = false;
  btn?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    pressedHere = true;
  });
  btn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!pressedHere && e.detail !== 0) return;
    pressedHere = false;
    toggleHelpDrawer(true);
  });
}
bindUiBtn('pause-btn-sound', () => {
  audio.toggleMute();
  syncPauseMenuDom();
  showToast(audio.muted ? 'SOUND OFF' : 'SOUND ON', audio.muted ? '#ff5c7c' : '#48ffaa');
});
{
  // The first touch switches the picker to its phone layout; the click that
  // follows lands wherever the layout moved. Only a press that began on this
  // button (or a keyboard press, detail 0) toggles the music.
  const btn = $('picker-music-btn');
  let pressedHere = false;
  btn?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    pressedHere = true;
  });
  btn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!pressedHere && e.detail !== 0) return;
    pressedHere = false;
    toggleMusic();
  });
}
{
  const slider = $('pause-music-vol');
  if (slider) {
    slider.addEventListener('pointerdown', (e) => e.stopPropagation());
    slider.addEventListener('input', () => {
      audio.unlock();
      audio.music.setVolume(Number(slider.value) / 100);
      syncMusicControls();
    });
  }
  syncMusicControls();
}
bindUiBtn('pause-btn-rematch', () => {
  setPauseMenuOpen(false);
  if (state.mode === 'match') {
    triggerRematch();
  } else {
    resetBallAndPlay();
  }
});

addEventListener('keydown', (e) => {
  if (rebindListeningAction) {
    e.preventDefault();
    e.stopPropagation();
    if (e.code === 'Escape') {
      rebindListeningAction = null;
      syncKeybindUi();
      showToast('REBIND CANCELLED', '#9ec0e2');
      return;
    }
    const actionId = rebindListeningAction;
    const res = keybinds.rebind(actionId, e.code);
    keys.clear();
    rebindListeningAction = null;
    syncKeybindUi();
    if (res.ok) {
      const def = ACTION_DEFS.find((d) => d.id === actionId);
      showToast(`BOUND ${(def?.label || actionId).toUpperCase()} TO ${formatKeyCode(e.code)}`, '#48e2f5');
    }
    return;
  }
  if (e.code === 'KeyP') {
    if (!inputBuffer.registerKeyDown(e.code, e.repeat)) return;
    if (!state.pickerOpen && !state.fullTimeActive) {
      setPauseMenuOpen(!state.pauseMenuOpen);
    }
    return;
  }
  if (e.code === 'KeyH') {
    if (inputBuffer.registerKeyDown(e.code, e.repeat)) {
      if (state.pauseMenuOpen) setPauseMenuOpen(false);
      toggleHelpDrawer();
    }
    return;
  }
  if (e.code === 'Escape') {
    if (!inputBuffer.registerKeyDown(e.code, e.repeat)) return;
    const helpEl = $('help-drawer');
    if (helpEl && !helpEl.hidden) {
      toggleHelpDrawer(false);
      return;
    }
    if (state.pauseMenuOpen) {
      setPauseMenuOpen(false);
    } else if (!state.pickerOpen && !state.fullTimeActive && (state.mode === 'match' || state.mode === 'tutorial')) {
      setPauseMenuOpen(true);
    }
    return;
  }
  if (state.pauseMenuOpen) return;
  if (keybinds.matches('camera', e.code)) {
    if (inputBuffer.registerKeyDown(e.code, e.repeat)) cycleCamera();
    return;
  }

  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    const wasDown = keys.has('ShiftLeft') || keys.has('ShiftRight');
    keys.add(e.code);
    syncShiftPowerState();
    if (!wasDown && !e.repeat && !state.paused && !state.pickerOpen && !state.pauseMenuOpen && state.energy > 5) {
      audio.unlock();
      audio.playFluxIgnite();
    }
    e.preventDefault();
    return;
  }
  if (keybinds.isMoveKey(e.code) || (keybinds.presetName() === 'arrows' && state.firstPersonView && POV_WASD_KEYS[e.code])) {
    keys.add(e.code);
    e.preventDefault();
    return;
  }

  // While paused or Start Character Picker open, reject gameplay commands without queuing or starting charges
  if (state.paused || state.pickerOpen) return;

  if (keybinds.matches('switchPlayer', e.code)) {
    e.preventDefault();
    if (inputBuffer.registerKeyDown(e.code, e.repeat)) switchControlledPlayer();
    return;
  }

  // Strict single-trigger-per-press gating (rejects OS repeats and held keys until keyup)
  if (!inputBuffer.registerKeyDown(e.code, e.repeat)) return;

  if (keybinds.matches('through', e.code)) {
    e.preventDefault();
    commitActionCommand('pass_through');
  } else if (keybinds.matches('lobSlide', e.code)) {
    e.preventDefault();
    beginShootPress('keyAim', 0.25, doSlideAttack, 'dir');
  } else if (keybinds.matches('pass', e.code)) {
    e.preventDefault();
    beginPassPress('key');
  } else if (keybinds.matches('shoot', e.code)) {
    e.preventDefault();
    beginShootPress('key', 0.25, doTackleOrBlock);
  } else if (keybinds.matches('skill1', e.code)) {
    e.preventDefault();
    doHeroSkill(1);
  } else if (keybinds.matches('skill2', e.code)) {
    e.preventDefault();
    if (e.shiftKey && !mpClient.connected) {
      resetBallAndPlay();
    } else {
      doHeroSkill(2);
    }
  } else if (keybinds.matches('ult', e.code)) {
    e.preventDefault();
    doHeroUltimate();
  } else if (keybinds.matches('fluxToggle', e.code)) {
    e.preventDefault();
    // V27 Superpower 2: clean toggleable Flux Surge (plays sleek ignite SFX ONLY on explicit toggle ON!)
    state.fluxToggleActive = !state.fluxToggleActive;
    syncShiftPowerState();
    if (state.fluxToggleActive && state.energy > 5) {
      audio.unlock();
      audio.playFluxIgnite();
    }
    const fluxKey = formatKeyCode(keybinds.get('fluxToggle'));
    showToast(state.fluxToggleActive ? `FLUX SURGE ON! [${fluxKey}]` : 'FLUX SURGE OFF', state.fluxToggleActive ? '#38ebff' : '#9ec0e2');
  } else if (keybinds.matches('jump', e.code)) {
    e.preventDefault();
    const active = getActiveAvatar();
    const jumpY = active.char.object?.position?.y || 0;
    const pPos = active.char.getPosition(tmp1);
    const dist = Math.hypot(ball.position.x - pPos.x, ball.position.z - pPos.z);
    if (jumpY >= 0.20 && ball.position.y >= 1.10 && dist <= 1.55) {
      if (tryHeaderStrike(active)) return;
    }
    commitActionCommand('jump');
  }
});

addEventListener('keyup', (e) => {
  inputBuffer.registerKeyUp(e.code);
  keys.delete(e.code);
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    syncShiftPowerState();
    return;
  }
  if (keybinds.matches('pass', e.code)) {
    releasePassPress('key');
    return;
  }
  if (keybinds.matches('lobSlide', e.code)) {
    releaseShootPress('keyAim');
    return;
  }
  if (keybinds.matches('shoot', e.code)) releaseShootPress('key');
});

// First-Person [V] immediate mouse cursor look (NO pointer lock required!) + optional Pointer Lock 360 look
const setFirstPersonLook = ({ pitchDeg = null, yawDeltaRad = 0 } = {}) => {
  if (typeof pitchDeg === 'number' && Number.isFinite(pitchDeg)) {
    const r = Math.max(FIRST_PERSON_PITCH_MIN_RAD, Math.min(FIRST_PERSON_PITCH_MAX_RAD, (pitchDeg * Math.PI) / 180));
    fpPitchRad = r;
    fpTargetPitchRad = r;
    state.fpPitchDeg = Number(((fpPitchRad * 180) / Math.PI).toFixed(1));
  }
  if (typeof yawDeltaRad === 'number' && Math.abs(yawDeltaRad) > 1e-5) {
    const active = getActiveAvatar();
    fpLookYaw = wrapAngle(fpLookYaw + yawDeltaRad);
    camYaw = fpLookYaw;
    if (state.firstPersonView) {
      active.kinFacing.set(Math.sin(fpLookYaw), 0, Math.cos(fpLookYaw));
    }
  }
  state.fpCursorLookActive = true;
  fpCursorLastMoveAt = state.elapsed;
};

addEventListener('mousemove', (e) => {
  const isBehindBack3P = !state.firstPersonView && CAMERA_MODES[state.cameraMode]?.mode === 'chase';
  if ((!state.firstPersonView && !isBehindBack3P) || state.paused || state.pickerOpen || state.pauseMenuOpen) return;
  state.fpCursorLookActive = true;
  fpCursorLastMoveAt = state.elapsed;
  const locked = typeof document !== 'undefined' && document.pointerLockElement === renderer.domElement;
  if (isBehindBack3P) {
    // V28 Rock-Steady Rematch/Fortnite Behind-Back 3P Mouse Aim (strictly horizontal camYaw, ZERO auto-spin!)
    const dx3p = locked
      ? (e.movementX || 0)
      : typeof e.movementX === 'number' && Math.abs(e.movementX) > 0 && Math.abs(e.movementX) < 140
        ? e.movementX
        : fpLastClientX !== null
          ? Math.max(-80, Math.min(80, e.clientX - fpLastClientX))
          : 0;
    fpLastClientX = e.clientX;
    fpLastClientY = e.clientY;
    if (Math.abs(dx3p) > 0) {
      camYaw = wrapAngle(camYaw - dx3p * 0.0030);
      fpLookYaw = camYaw;
      fpMouseOverrideTimer = 1.0;
    }
    return;
  }
  if (locked) {
    const dx = e.movementX || 0;
    const dy = e.movementY || 0;
    const active = getActiveAvatar();
    fpLookYaw = wrapAngle(fpLookYaw - dx * 0.0032);
    if (dx || dy) markPovLook();
    active.kinFacing.set(Math.sin(fpLookYaw), 0, Math.cos(fpLookYaw));
    fpTargetPitchRad = Math.max(
      FIRST_PERSON_PITCH_MIN_RAD,
      Math.min(FIRST_PERSON_PITCH_MAX_RAD, fpTargetPitchRad - dy * 0.0032),
    );
    fpPitchRad = fpTargetPitchRad;
    state.fpPitchDeg = Number(((fpPitchRad * 180) / Math.PI).toFixed(1));
    fpCursorNormX = 0;
    fpLastClientX = null;
    fpLastClientY = null;
  } else {
    // Roblox-Simple Mouse Look fallback when Pointer Lock is declined:
    // Smooth horizontal 360-deg yaw from movementX or clientX delta + vertical pitch (-64..+20 deg)!
    const dxFallback =
      typeof e.movementX === 'number' && Math.abs(e.movementX) > 0 && Math.abs(e.movementX) < 140
        ? e.movementX
        : fpLastClientX !== null
          ? Math.max(-80, Math.min(80, e.clientX - fpLastClientX))
          : 0;
    const dyFallback =
      typeof e.movementY === 'number' && Math.abs(e.movementY) > 0 && Math.abs(e.movementY) < 140
        ? e.movementY
        : fpLastClientY !== null
          ? Math.max(-80, Math.min(80, e.clientY - fpLastClientY))
          : 0;
    fpLastClientX = e.clientX;
    fpLastClientY = e.clientY;
    if (Math.abs(dxFallback) > 0) {
      const active = getActiveAvatar();
      fpLookYaw = wrapAngle(fpLookYaw - dxFallback * 0.0030);
      markPovLook();
      active.kinFacing.set(Math.sin(fpLookYaw), 0, Math.cos(fpLookYaw));
    }
    const ny = Math.max(-1, Math.min(1, (e.clientY / Math.max(1, innerHeight)) * 2 - 1));
    const nx = Math.max(-1, Math.min(1, (e.clientX / Math.max(1, innerWidth)) * 2 - 1));
    if (e.buttons > 0 && Math.abs(dyFallback) > 0) {
      fpTargetPitchRad = Math.max(
        FIRST_PERSON_PITCH_MIN_RAD,
        Math.min(FIRST_PERSON_PITCH_MAX_RAD, fpTargetPitchRad - dyFallback * 0.0030),
      );
    } else {
      fpTargetPitchRad =
        ny >= 0
          ? FIRST_PERSON_PITCH_DEFAULT_RAD + ny * (FIRST_PERSON_PITCH_MIN_RAD - FIRST_PERSON_PITCH_DEFAULT_RAD)
          : FIRST_PERSON_PITCH_DEFAULT_RAD + (-ny) * (FIRST_PERSON_PITCH_MAX_RAD - FIRST_PERSON_PITCH_DEFAULT_RAD);
    }
    fpCursorNormX = nx;
  }
});
addEventListener('blur', () => {
  keys.clear();
  touchJoy.active = false;
  touchJoy.pointerId = null;
  touchJoy.x = 0;
  touchJoy.y = 0;
  touchPowerActive = false;
  const joyKnob = $('touch-joy-knob');
  if (joyKnob) joyKnob.style.transform = 'translate3d(0px, 0px, 0px)';
  const touchPowBtn = $('touch-power');
  if (touchPowBtn) {
    touchPowBtn.classList.remove('active');
    touchPowBtn.setAttribute('aria-pressed', 'false');
  }
  inputBuffer.clearAll();
  state.pointerGesture = null;
  state.powerHeld = false;
  state.powerActive = false;
  state.chargingShot = false;
  state.chargingLob = false;
  state.shotCharge = 0;
  state.chasePressHeld = false;
  fpPitchRad = FIRST_PERSON_PITCH_DEFAULT_RAD;
  fpTargetPitchRad = FIRST_PERSON_PITCH_DEFAULT_RAD;
  fpCursorNormX = 0;
  state.fpPitchDeg = Number(((fpPitchRad * 180) / Math.PI).toFixed(1));
  ball.pendingReceiverId = null;
  ball.pendingSwitchTimer = 0;
  latchedMoveHeld = false;
});

const raycaster = new THREE.Raycaster();
const downPos = new THREE.Vector2();

renderer.domElement.addEventListener('contextmenu', (e) => {
  e.preventDefault();
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (state.firstPersonView && e.pointerType === 'touch' && !state.paused && !state.pickerOpen && !state.pauseMenuOpen) {
    // Phone first person: dragging on the 3D view looks around; SHOOT/PASS stay on their buttons.
    pov.swipeId = e.pointerId;
    pov.swipeX = e.clientX;
    pov.swipeY = e.clientY;
    markPovLook();
    return;
  }
  if (state.paused || state.pickerOpen || state.pauseMenuOpen) {
    state.pointerGesture = null;
    return;
  }
  audio.unlock();
  // V27 Simplified Controls Across ALL Camera Modes (3P Chase, POV, Broadcast, Orbital):
  // - Right-Click = PASS (with ball) / hold AUTO-CHASE takeover (without ball)
  // - Left-Click = SHOOT (hold charges shot, release fires; off-ball & far -> lunge/tackle!)
  if (e.button === 2) {
    e.preventDefault();
    beginPassPress('mouse');
    return;
  }
  if (e.button === 0) {
    if (state.firstPersonView && !lowMem && typeof document !== 'undefined' && document.pointerLockElement !== renderer.domElement) {
      try { renderer.domElement.requestPointerLock?.(); } catch {}
    }
    beginShootPress('mouse', 0.32, doSlideAttack);
    return;
  }
});
renderer.domElement.addEventListener('pointermove', (e) => {
  if (pov.swipeId === null || e.pointerId !== pov.swipeId) return;
  const dx = e.clientX - pov.swipeX;
  const dy = e.clientY - pov.swipeY;
  pov.swipeX = e.clientX;
  pov.swipeY = e.clientY;
  fpLookYaw = wrapAngle(fpLookYaw - dx * POV.swipeYaw);
  fpTargetPitchRad = Math.max(FIRST_PERSON_PITCH_MIN_RAD, Math.min(FIRST_PERSON_PITCH_MAX_RAD, fpTargetPitchRad - dy * POV.swipePitch));
  getActiveAvatar().kinFacing.set(Math.sin(fpLookYaw), 0, Math.cos(fpLookYaw));
  markPovLook();
});
const endPovSwipe = (e) => {
  if (pov.swipeId !== null && e.pointerId === pov.swipeId) pov.swipeId = null;
};
renderer.domElement.addEventListener('pointerup', endPovSwipe);
renderer.domElement.addEventListener('pointercancel', endPovSwipe);
renderer.domElement.addEventListener('pointercancel', () => {
  state.pointerGesture = null;
  releasePassPress('mouse');
  releaseShootPress('mouse');
});
renderer.domElement.addEventListener('pointerup', (e) => {
  if (e.button === 2) {
    releasePassPress('mouse');
    return;
  }
  if (e.button === 0 && shotHold.down && shotHold.source === 'mouse') {
    releaseShootPress('mouse');
    return;
  }
  state.pointerGesture = null;
});

const buildKeybindGridOnce = () => {
  const grid = $('controls-rebind-grid');
  if (!grid || grid.childElementCount > 0) return;
  for (const def of ACTION_DEFS) {
    const row = document.createElement('div');
    row.className = 'kb-row';
    const meta = document.createElement('div');
    meta.className = 'kb-action-meta';
    const lbl = document.createElement('span');
    lbl.className = 'kb-action-lbl';
    lbl.textContent = def.label;
    const note = document.createElement('span');
    note.className = 'kb-action-note';
    note.textContent = def.note;
    meta.appendChild(lbl);
    meta.appendChild(note);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'kb-btn';
    btn.dataset.action = def.id;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      rebindListeningAction = rebindListeningAction === def.id ? null : def.id;
      syncKeybindUi();
    });
    row.appendChild(meta);
    row.appendChild(btn);
    grid.appendChild(row);
  }
};

const syncKeybindUi = () => {
  buildKeybindGridOnce();
  const preset = keybinds.presetName();
  const pickerCtrlBtn = $('picker-controls-btn');
  if (pickerCtrlBtn) {
    pickerCtrlBtn.textContent = `KEYS: ${preset.toUpperCase()}`;
  }
  $('kb-preset-arrows')?.classList.toggle('active', preset === 'arrows');
  $('kb-preset-wasd')?.classList.toggle('active', preset === 'wasd');

  const grid = $('controls-rebind-grid');
  if (grid) {
    for (const btn of grid.querySelectorAll('.kb-btn[data-action]')) {
      const action = btn.dataset.action;
      const listening = rebindListeningAction === action;
      btn.classList.toggle('listening', listening);
      btn.textContent = listening ? 'PRESS KEY…' : formatKeyCode(keybinds.get(action));
    }
  }

  const passK = formatKeyCode(keybinds.get('pass'));
  const shootK = formatKeyCode(keybinds.get('shoot'));
  const slideK = formatKeyCode(keybinds.get('lobSlide'));
  const fluxK = formatKeyCode(keybinds.get('fluxToggle'));
  const sk1K = formatKeyCode(keybinds.get('skill1'));
  const sk2K = formatKeyCode(keybinds.get('skill2'));
  const ultK = formatKeyCode(keybinds.get('ult'));
  const camK = formatKeyCode(keybinds.get('camera'));

  const setCap = (btnId, capText, titleText) => {
    const btn = $(btnId);
    if (!btn) return;
    const cap = btn.querySelector('.hex-key-cap');
    if (cap) cap.textContent = capText;
    if (titleText) btn.title = titleText;
  };
  setCap('hex-btn-pass', `[${passK}]`, `Pass / Shield / Auto-Chase [${passK} or Right Click]`);
  setCap('hex-btn-shoot', `CLICK/${shootK}`, `Shoot at Goal / Tackle [Left Click or ${shootK}]`);
  setCap('hex-btn-slide', `[${slideK}]`, `Aimed Shot (where you point) / Slide [${slideK}]`);
  setCap('hex-btn-flux', `[${fluxK}]`, `Flux Surge [${fluxK} or Shift]`);
  const selHeroForCaps = getSelectedCharacter();
  const s1Def = selHeroForCaps.skills?.[0];
  const s2Def = selHeroForCaps.skills?.[1];
  setCap('hex-btn-skill1', `[${sk1K}]`, `${s1Def?.name || 'Skill 1'} [${sk1K}], ${s1Def?.desc || ''}`);
  setCap('hex-btn-skill2', `[${sk2K}]`, `${s2Def?.name || 'Skill 2'} [${sk2K}] (Lv 2), ${s2Def?.desc || ''}`);

  const activeUltMeta = getHeroUltMeta(getSelectedCharacter().id);
  const ultAbilityLbl = $('ult-ability-lbl');
  if (ultAbilityLbl) ultAbilityLbl.textContent = `${activeUltMeta.hudLabel} [${ultK}]`;
  const ultBarLbl = $('ult-bar-label');
  if (ultBarLbl) ultBarLbl.textContent = `${activeUltMeta.hudLabel} [${ultK}]`;
  const ultDeskBtn = $('btn-ult-desktop');
  if (ultDeskBtn) ultDeskBtn.title = `${activeUltMeta.hudLabel} [${ultK}]`;

  const povBar = $('pov-bar');
  if (povBar) {
    const moveLabel = preset === 'arrows' ? 'Arrows/WASD' : formatMoveKeysLabel();
    povBar.textContent = `${moveLabel} Move · Mouse Aim · Click/${shootK} Shoot at Goal · ${passK}/Right-Click Pass/Chase · ${fluxK} Flux · ${ultK} Ult · ${camK} View`;
  }

  const camPill = document.querySelector('#tut-pills .tut-pill[data-tut-step="3"]');
  if (camPill) camPill.textContent = `4. Camera [${camK}]`;
  syncTutorialHud();
};

const toggleHelpDrawer = (force = null) => {
  const drawer = $('help-drawer');
  const btn = $('btn-help');
  if (!drawer || !btn) return false;
  const open = force !== null ? force : drawer.hidden;
  drawer.hidden = !open;
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.toggle('controls-open', open);
  }
  if (!open) rebindListeningAction = null;
  syncKeybindUi();
  return open;
};

$('btn-help')?.addEventListener('click', () => toggleHelpDrawer());
$('help-close-btn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleHelpDrawer(false);
});
$('kb-preset-arrows')?.addEventListener('click', (e) => {
  e.stopPropagation();
  rebindListeningAction = null;
  keybinds.applyPreset('arrows');
  keys.clear();
  syncKeybindUi();
  showToast('KEYS: ARROWS', '#48e2f5');
});
$('kb-preset-wasd')?.addEventListener('click', (e) => {
  e.stopPropagation();
  rebindListeningAction = null;
  keybinds.applyPreset('wasd');
  keys.clear();
  syncKeybindUi();
  showToast('KEYS: WASD (60%)', '#48e2f5');
});
$('kb-reset-btn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  rebindListeningAction = null;
  keybinds.reset();
  keys.clear();
  syncKeybindUi();
  showToast('CONTROLS RESET TO ARROWS', '#ffd84d');
});
$('help-drawer')?.addEventListener('click', (e) => {
  e.stopPropagation();
});
syncKeybindUi();

// Mobile WebGL context loss/restore hardening
renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  state.webglContextLost = true;
  state.paused = true;
  showToast('RESTORING GRAPHICS…', '#48e2f5');
});
renderer.domElement.addEventListener('webglcontextrestored', () => {
  state.webglContextLost = false;
  state.paused = false;
  const texKeys = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'gradientMap'];
  scene.traverse((obj) => {
    if (!obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (!mat) continue;
      for (const k of texKeys) {
        if (mat[k]) mat[k].needsUpdate = true;
      }
      mat.needsUpdate = true;
    }
  });
  const brushTex = getPainterlyBrushTexture();
  if (brushTex) brushTex.needsUpdate = true;
  const envGrad = getToonGradientMap('env');
  if (envGrad) envGrad.needsUpdate = true;
  const arcaneGrad = getToonGradientMap('arcane');
  if (arcaneGrad) arcaneGrad.needsUpdate = true;
  renderer.setSize(innerWidth, innerHeight);
  showToast('GRAPHICS RESTORED', '#5effb4');
});

// Touch Virtual Joystick (left thumb, visible only on mobile/touch devices)
const joyEl = $('touch-joy');
const joyKnobEl = $('touch-joy-knob');
if (joyEl && joyKnobEl) {
  const updateTouchJoy = (clientX, clientY) => {
    const rect = joyEl.getBoundingClientRect();
    const joyMaxR = Math.max(24, rect.width * 0.36);
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const scale = dist > joyMaxR ? joyMaxR / dist : 1;
    const kx = dx * scale;
    const ky = dy * scale;
    joyKnobEl.style.transform = `translate3d(${kx.toFixed(1)}px, ${ky.toFixed(1)}px, 0px)`;
    touchJoy.x = Math.max(-1, Math.min(1, kx / joyMaxR));
    touchJoy.y = Math.max(-1, Math.min(1, -ky / joyMaxR));
  };
  const resetTouchJoy = () => {
    touchJoy.active = false;
    touchJoy.pointerId = null;
    touchJoy.x = 0;
    touchJoy.y = 0;
    joyKnobEl.style.transform = 'translate3d(0px, 0px, 0px)';
  };
  joyEl.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    audio.unlock();
    touchJoy.active = true;
    touchJoy.pointerId = e.pointerId;
    try {
      joyEl.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer events without active capture
    }
    updateTouchJoy(e.clientX, e.clientY);
  });
  joyEl.addEventListener('pointermove', (e) => {
    if (!touchJoy.active || touchJoy.pointerId !== e.pointerId) return;
    e.stopPropagation();
    updateTouchJoy(e.clientX, e.clientY);
  });
  joyEl.addEventListener('pointerup', (e) => {
    if (touchJoy.pointerId !== e.pointerId) return;
    e.stopPropagation();
    resetTouchJoy();
  });
  joyEl.addEventListener('pointercancel', (e) => {
    if (touchJoy.pointerId !== e.pointerId) return;
    resetTouchJoy();
  });
}

const hudTouchEl = $('hud-touch');
hudTouchEl?.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  audio.unlock();
});

const touchPowerBtn = $('touch-power');
const syncTouchPowerBtn = () => {
  if (!touchPowerBtn) return;
  touchPowerBtn.classList.toggle('active', touchPowerActive);
  touchPowerBtn.setAttribute('aria-pressed', touchPowerActive ? 'true' : 'false');
};
touchPowerBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  touchPowerActive = !touchPowerActive;
  syncTouchPowerBtn();
  syncShiftPowerState();
});

$('touch-ult')?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  doHeroUltimate();
});
$('btn-ult-desktop')?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  doHeroUltimate();
});
$('hex-btn-pass')?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  if (!state.paused && !state.pickerOpen) commitActionCommand('pass_short');
});
{
  const hexShoot = $('hex-btn-shoot');
  hexShoot?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    audio.unlock();
    beginShootPress('hex', 0.72, doTackleOrBlock);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) hexShoot?.addEventListener(ev, () => releaseShootPress('hex'));
  hexShoot?.addEventListener('click', (e) => e.stopPropagation());
}
{
  const hexAim = $('hex-btn-slide');
  hexAim?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    audio.unlock();
    beginShootPress('hexAim', 0.72, doSlideAttack, 'dir');
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) hexAim?.addEventListener(ev, () => releaseShootPress('hexAim'));
  hexAim?.addEventListener('click', (e) => e.stopPropagation());
}
$('hex-btn-flux')?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  state.fluxToggleActive = !state.fluxToggleActive;
  touchPowerActive = state.fluxToggleActive;
  syncTouchPowerBtn();
  syncShiftPowerState();
});
$('hex-btn-skill1')?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  doHeroSkill(1);
});
$('hex-btn-skill2')?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  doHeroSkill(2);
});
$('touch-skill1')?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  doHeroSkill(1);
});
$('touch-skill2')?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  doHeroSkill(2);
});

const touchViewBtn = $('touch-view');
const syncTouchViewBtn = () => {
  if (!touchViewBtn) return;
  touchViewBtn.classList.toggle('active', state.cameraMode !== 0);
  touchViewBtn.setAttribute('aria-pressed', state.cameraMode !== 0 ? 'true' : 'false');
};
touchViewBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  cycleCamera();
  syncTouchViewBtn();
});

const touchPassBtn = $('touch-pass');
touchPassBtn?.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  audio.unlock();
  beginPassPress('touch');
});
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) {
  touchPassBtn?.addEventListener(ev, () => releasePassPress('touch'));
}
{
  const shootBtn = $('touch-shoot');
  shootBtn?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    audio.unlock();
    beginShootPress('touch', 0.75, doSlideAttack);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) {
    shootBtn?.addEventListener(ev, (e) => {
      e.stopPropagation();
      releaseShootPress('touch');
    });
  }
  shootBtn?.addEventListener('click', (e) => e.stopPropagation());
}
{
  const aimBtn = $('touch-aim');
  aimBtn?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    audio.unlock();
    beginShootPress('touchAim', 0.75, doSlideAttack, 'dir');
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) {
    aimBtn?.addEventListener(ev, (e) => {
      e.stopPropagation();
      releaseShootPress('touchAim');
    });
  }
  aimBtn?.addEventListener('click', (e) => e.stopPropagation());
}
$('touch-jump')?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  commitActionCommand('jump', { forcePower: touchPowerActive || null });
});
$('touch-switch')?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  switchControlledPlayer();
});

// ---- 9. Load Shared MotionBricks SOMA Engine Across All 6 Avatars ----
const statusEl = $('mb-status');
const progressBar = $('mb-progress-bar');
const loadingScreenEl = $('loading-screen');
const loadingStatusEl = $('loading-status');
const loadingPctEl = $('loading-pct');
const loadingBarFillEl = $('loading-bar-fill');

const setStatus = (text, pct = null) => {
  if (statusEl) statusEl.textContent = text;
  if (loadingStatusEl) loadingStatusEl.textContent = text;
  if (pct !== null) {
    const clamped = Math.round(Math.max(0, Math.min(100, pct)));
    if (progressBar) progressBar.style.width = `${clamped}%`;
    if (loadingBarFillEl) loadingBarFillEl.style.width = `${clamped}%`;
    if (loadingPctEl) loadingPctEl.textContent = `${clamped}%`;
  }
};

setStatus('Preparing cartoon arena…', 5);
state.modelStage = 'runtime';

primaryAvatar.char
  .load((stage, loaded, total) => {
    state.modelStage = stage;
    if (stage === 'runtime') {
      setStatus('Preparing 3v3 squad…', 12);
    } else if (stage === 'model') {
      const pct = total ? Math.round((loaded / total) * 100) : 50;
      setStatus('Loading squad motion…', 14 + pct * 0.74);
    } else if (stage === 'warmup') {
      setStatus('Warming up on pitch…', 93);
    }
  })
  .then(async () => {
    state.modelStage = 'ready';
    setStatus('Ready', 100);
    const loadPill = $('load-pill');
    if (loadPill) loadPill.classList.add('done');
    if (loadingScreenEl) loadingScreenEl.classList.add('done');
    if (inviteRoomParam) {
      // Direct ?room= invite link: load squad & drop straight into the live room!
      for (const entry of roster) {
        if (entry === primaryAvatar) continue;
        await entry.char.loadFrom(primaryAvatar.char).catch(() => {});
      }
      skipToMatch();
      return;
    }
    openCharacterPicker();

    for (const entry of roster) {
      if (entry === primaryAvatar) continue;
      await entry.char.loadFrom(primaryAvatar.char).catch((err) => {
        console.warn(`Avatar ${entry.id} shared attach skipped:`, err);
      });
    }
    applyModePlayerVisibility();
  })
  .catch((err) => {
    state.modelStage = 'error';
    state.modelError = String(err?.message || err);
    setStatus('Unable to initialize player motion. Reload to retry.', 0);
    console.error('Motion load failed:', err);
  });

// ---- 10. Main Loop (Faster Responsive Movement + Held Shift Energy + Rear Chase Cam) ----
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const steerDir = new THREE.Vector3();
const focusPos = new THREE.Vector3();
const desiredCamPos = new THREE.Vector3();
const desiredTargetPos = new THREE.Vector3();
const clock = new THREE.Clock();

let fpsSamples = 0;
let fpsAccum = 0;

// ---- V23 Live Authoritative Multiplayer 60 FPS Interpolation & Event Sync ----
const stepMultiplayerMatch = (dt) => {
  const v = mpClient.latestView;
  if (!v || !Array.isArray(v.p)) return;

  // 1. Auto-assign activeId from authoritative seat & atomic first-tick sync (ZERO match-start flicker/reset!)
  const isFirstLiveSync = !mpFirstSyncDone;
  mpFirstSyncDone = true;
  if (state.mpConnectingGate) {
    clearMpConnectingGate();
  }
  const mySeat = Number(v.me || mpClient.seat || 0);
  const assignedId = avatarIdOfSeat(v, mySeat);
  if (assignedId && state.activeId !== assignedId && rosterById.has(assignedId)) {
    state.activeId = assignedId;
  }
  const active = getActiveAvatar();
  const myLiveTeam = v.tm === 'rival' || v.tm === 'blue' ? v.tm : '';
  if (mySeat >= 1 && myLiveTeam && mpTeamCameraAligned !== myLiveTeam) {
    mpTeamCameraAligned = myLiveTeam;
    const isRivalSeat = myLiveTeam === 'rival';
    camYaw = isRivalSeat ? 0 : Math.PI;
    fpLookYaw = camYaw;
    inputBasisYaw = camYaw;
    camSmoothBack.set(0, 0, isRivalSeat ? -1 : 1);
  }
  if (state.ultCastTimer > 0) state.ultCastTimer = Math.max(0, state.ultCastTimer - dt);
  if (state.skill1Cd > 0) state.skill1Cd = Math.max(0, state.skill1Cd - dt);
  if (state.skill2Cd > 0) state.skill2Cd = Math.max(0, state.skill2Cd - dt);
  if (state.skillBoostTimer > 0) state.skillBoostTimer = Math.max(0, state.skillBoostTimer - dt);
  if (state.ultFlashTimer > 0) {
    state.ultFlashTimer = Math.max(0, state.ultFlashTimer - dt);
    if (state.ultFlashTimer <= 0) $('ult-screen-flash')?.classList.remove('active');
  }

  // 2. V26 Camera-Aligned World Movement Basis (NEVER scrambles after pressing C across ANY camera view!):
  // - POV: dedicated client-owned fpLookYaw (never overwritten by server sp.fx/sp.fz!)
  // - 3P Chase / Broadcast Wing / Orbital Sky: ACTUAL live screen camera.getWorldDirection() projected onto XZ!
  const axes = getRawControlAxes();
  let mx = 0;
  let mz = 0;
  let povFx = null;
  let povFz = null;
  if (state.firstPersonView) {
    // Keep POV pitch interpolation & gentle cursor edge-pan active in live multiplayer too!
    fpPitchRad += (fpTargetPitchRad - fpPitchRad) * (1 - Math.exp(-dt * 18.0));
    state.fpPitchDeg = Number(((fpPitchRad * 180) / Math.PI).toFixed(1));
    const locked = typeof document !== 'undefined' && document.pointerLockElement === renderer.domElement;
    if (!locked && state.fpCursorLookActive && Math.abs(fpCursorNormX) > 0.38 && state.elapsed - fpCursorLastMoveAt < 2.5) {
      const edgeSign = Math.sign(fpCursorNormX);
      const edgeMag = (Math.abs(fpCursorNormX) - 0.38) / 0.62;
      fpLookYaw = wrapAngle(fpLookYaw - edgeSign * edgeMag * 1.45 * dt);
      markPovLook();
    }
    const fx = Math.sin(fpLookYaw);
    const fz = Math.cos(fpLookYaw);
    const rx = -fz;
    const rz = fx;
    povFx = Number(fx.toFixed(3));
    povFz = Number(fz.toFixed(3));
    const povIn = povSteer(axes, dt);
    if (Math.abs(povIn.forwardIn) > 0.05 || Math.abs(povIn.strafeIn) > 0.05) {
      mx = fx * povIn.forwardIn + rx * povIn.strafeIn;
      mz = fz * povIn.forwardIn + rz * povIn.strafeIn;
      const mag = Math.hypot(mx, mz);
      if (mag > 1) { mx /= mag; mz /= mag; }
    }
  } else if (CAMERA_MODES[state.cameraMode]?.mode === 'chase') {
    // V31 True GTA V Zero-Spiral Key-Latched Steering in Live Multiplayer!
    const gta = resolveGtaBehindBackSteer(axes, dt);
    if (Math.abs(gta.forwardIn) > 0.05 || Math.abs(gta.rightIn) > 0.05) {
      const fx = Math.sin(gta.basisYaw);
      const fz = Math.cos(gta.basisYaw);
      const rx = -fz;
      const rz = fx;
      mx = fx * gta.forwardIn + rx * gta.rightIn;
      mz = fz * gta.forwardIn + rz * gta.rightIn;
      const mag = Math.hypot(mx, mz);
      if (mag > 1) { mx /= mag; mz /= mag; }
    }
  } else if (Math.abs(axes.throttle) > 0.05 || Math.abs(axes.turn) > 0.05) {
    camera.getWorldDirection(tmpCamFwd);
    tmpCamFwd.y = 0;
    if (tmpCamFwd.lengthSq() < 1e-6) {
      tmpCamFwd.set(Math.sin(camYaw), 0, Math.cos(camYaw));
    } else {
      tmpCamFwd.normalize();
    }
    const fx = tmpCamFwd.x;
    const fz = tmpCamFwd.z;
    const rx = -fz;
    const rz = fx;
    mx = fx * axes.throttle + rx * axes.turn;
    mz = fz * axes.throttle + rz * axes.turn;
    const mag = Math.hypot(mx, mz);
    if (mag > 1) { mx /= mag; mz /= mag; }
  }
  // V27 S / Right-Click AUTO-CHASE in Live Multiplayer!
  // When holding S (or RMB) without ball, self-drives full-speed intercept toward ball / opponent carrier,
  // auto-engages Flux if energy > 25%, and immediately yields back to player dribble the moment possession is won!
  const wantAutoChase = !!state.chasePressHeld && state.carrierId !== active.id && !state.fullTimeActive;
  state.autoChasing = wantAutoChase;
  if (wantAutoChase && active.char.ready) {
    const aPosNow = active.char.getPosition(tmp1);
    const carrierEntry = state.carrierId ? rosterById.get(state.carrierId) : null;
    const carrierPos =
      carrierEntry && carrierEntry.team !== active.team && carrierEntry.char.ready
        ? carrierEntry.char.getPosition(tmp4)
        : null;
    const chase = computeChaseSteerTarget({
      activePos: { x: aPosNow.x, z: aPosNow.z },
      carrier: carrierPos ? { x: carrierPos.x, z: carrierPos.z } : null,
      ballPos: { x: ball.position.x, z: ball.position.z },
    });
    mx = chase.dirX;
    mz = chase.dirZ;
  }
  const autoChaseFlux = wantAutoChase && state.energy > 25 && !state.energyExhausted;
  if (state.chargingShot) {
    state.shotCharge = Math.min(1, state.shotCharge + dt * 1.25);
  }
  const selHero = getSelectedCharacter();
  const mpInputPayload = state.pauseMenuOpen
    ? {
        mx: 0,
        mz: 0,
        flux: false,
        chase: false,
        hero: selHero.id,
        name: mpClient.getLocalUserName(selHero.displayName),
      }
    : {
        mx,
        mz,
        flux: state.powerHeld || touchPowerActive || !!state.fluxToggleActive || autoChaseFlux,
        chase: wantAutoChase,
        shield: !!state.shielding,
        hero: selHero.id,
        name: mpClient.getLocalUserName(selHero.displayName),
        bots: botLevelId,
      };
  if (!state.pauseMenuOpen && povFx !== null && povFz !== null) {
    mpInputPayload.fx = povFx;
    mpInputPayload.fz = povFz;
  }
  mpClient.sendInput(mpInputPayload);

  // 3. V24 Zero-Jitter 60 FPS Interpolation of all 6 rigged heroes from 20Hz authoritative tick
  const rawAgeSec = Math.max(0, (performance.now() - mpClient.lastTickTimeMs) / 1000);
  // Other players and the free ball are drawn from the snapshot buffer, a little in the past and in
  // even steps. Our own player runs ahead on its last speed through a late snapshot instead of stopping.
  const renderTick = mpClient.snapBuf.renderTick(performance.now());
  const ownAgeSec = Math.min(0.25, rawAgeSec);
  const ownPred = stepOwnPrediction(v, assignedId, mpInputPayload, wantAutoChase, isFirstLiveSync, dt);
  const lerpAlpha = 1 - Math.exp(-dt * 18.0);
  const myTeamStr = v.tm === 'rival' ? 'rival' : 'blue';

  for (const sp of v.p) {
    const entry = rosterById.get(sp.id);
    if (!entry || !entry.char.ready) continue;

    // Hot-swap hero 3D GLB if this seat selected a different hero (kira/nova/zane)
    const wantPreset = getCharacterById(sp.h);
    if (wantPreset && entry.role !== 'keeper' && entry.modelUrl !== wantPreset.modelUrl && !mpHeroSwapPending.has(entry.id)) {
      mpHeroSwapPending.add(entry.id);
      loadHeroGltf(wantPreset.modelUrl)
        .then((gltf) => {
          mountSkinnedHeroOnAvatar(entry, gltf, {
            kitVariant: 'hero_native',
            accentColor: wantPreset.accentColor,
            ringColor: getTeamColor(entry.team),
            badgeLabel: formatTeamBadgeLabel(entry.team, sp.nm || entry.badge, !!sp.hm, entry.role),
            modelUrl: wantPreset.modelUrl,
          });
        })
        .catch(() => {})
        .finally(() => mpHeroSwapPending.delete(entry.id));
    }

    // V24 Turn-Orbit Jitter Fix: zero local controller root offset BEFORE & AFTER update() so rotating
    // entry.char.object.rotation.y NEVER swings getPosition() in a circle!
    if (entry.char.controller) {
      entry.char.controller.x = 0;
      entry.char.controller.y = 0;
      entry.char.controller.headingAngle = 0;
    }

    const isOwn = entry.id === assignedId;
    const buffered = !isOwn && renderTick !== null && mpClient.snapBuf.playerAt(sp.id, renderTick, mpInterpProbe);
    const predicted = isOwn && ownPred;
    let predX = buffered ? buffered.x : predicted ? ownPredictor.x : sp.x + (sp.vx || 0) * ownAgeSec;
    let predZ = buffered ? buffered.z : predicted ? ownPredictor.z : sp.z + (sp.vz || 0) * ownAgeSec;
    if (entry.role !== 'keeper') {
      predX = Math.max(-halfW + 0.55, Math.min(halfW - 0.55, predX));
      predZ = Math.max(-halfL + 0.55, Math.min(halfL - 0.55, predZ));
    }
    const prevX = entry.char.object.position.x;
    const prevZ = entry.char.object.position.z;
    if (isFirstLiveSync) {
      // V28 Atomic First-Tick Snap: zero cross-field lerp smear or match-start flicker!
      entry.char.object.position.set(sp.x, sp.y || 0, sp.z);
      entry._mpSmoothSpd = 0;
      entry.kinVel.set(0, 0, 0);
    } else {
      const posAlpha = buffered || predicted ? 1 : lerpAlpha;
      entry.char.object.position.x += (predX - prevX) * posAlpha;
      entry.char.object.position.z += (predZ - prevZ) * posAlpha;
      entry.char.object.position.y += ((buffered ? buffered.y : sp.y || 0) - entry.char.object.position.y) * posAlpha;
      // V26 Fix: compute actual interpolated XZ displacement speed per frame so NO avatar EVER walks in place!
      const realSpd = Math.hypot(entry.char.object.position.x - prevX, entry.char.object.position.z - prevZ) / Math.max(dt, 0.008);
      const smoothSpd = ((entry._mpSmoothSpd || 0) * 0.65) + (realSpd * 0.35);
      entry._mpSmoothSpd = smoothSpd < 0.14 ? 0 : Math.min(12.0, smoothSpd);
      entry.kinVel.set(
        (entry.char.object.position.x - prevX) / Math.max(dt, 0.008),
        0,
        (entry.char.object.position.z - prevZ) / Math.max(dt, 0.008),
      );
    }
    if (entry.ultCastTimer > 0) entry.ultCastTimer = Math.max(0, entry.ultCastTimer - dt);
    if (state.firstPersonView && entry.id === state.activeId) {
      // Keep client-owned fpLookYaw authoritative in POV (never fought/overwritten by server sp.fx/sp.fz!)
      const lfx = Math.sin(fpLookYaw);
      const lfz = Math.cos(fpLookYaw);
      entry.kinFacing.set(lfx, 0, lfz);
      entry.char.object.rotation.y = Math.atan2(-lfz, lfx);
    } else if (predicted && Math.hypot(ownPredictor.vx, ownPredictor.vz) > 0.6) {
      // Our predicted run sets our facing, so the body turns with the input, not a round trip later.
      const wantYaw = Math.atan2(-ownPredictor.vz, ownPredictor.vx);
      const curYaw = entry.char.object.rotation.y;
      entry.char.object.rotation.y = wrapAngle(curYaw + wrapAngle(wantYaw - curYaw) * lerpAlpha);
      entry.kinFacing.set(Math.cos(entry.char.object.rotation.y), 0, -Math.sin(entry.char.object.rotation.y)).normalize();
    } else if (Math.hypot(sp.fx || 0, sp.fz || 0) > 0.1) {
      const wantYaw = Math.atan2(-(sp.fz || 0), sp.fx || 0);
      const curYaw = entry.char.object.rotation.y;
      const nextYaw = isFirstLiveSync ? wantYaw : wrapAngle(curYaw + wrapAngle(wantYaw - curYaw) * lerpAlpha);
      entry.char.object.rotation.y = nextYaw;
      entry.kinFacing.set(Math.cos(nextYaw), 0, -Math.sin(nextYaw)).normalize();
    }

    // Drive smooth HumanoidMotionBlender locomotion from REAL world displacement speed + grounded physics GK shuffle/dive!
    const spd = entry._mpSmoothSpd;
    const isKeeper = entry.role === 'keeper';
    const isGkRush = isKeeper && (sp.gk === 'rush_collect' || (Math.abs(sp.fx || 0) > 0.45 && spd > 1.2));
    const gkDiveVal = isKeeper ? (sp.gkd || 0) : 0;
    const gkDiveBlend = Math.abs(gkDiveVal);
    const gkRecoverBlend = isKeeper ? (sp.gkr || 0) : 0;
    if (isKeeper) {
      entry._gkShufflePhase = ((entry._gkShufflePhase || 0) + dt * (2.6 + spd * 2.4)) % (Math.PI * 2);
      entry.char.setLocomotionVelocity?.(isGkRush ? spd : Math.min(spd * 0.45, 2.0), 0, !isGkRush && spd < 0.25);
    } else {
      entry.char.setLocomotionVelocity?.(spd, 0, false);
    }

    const prevAc = mpLastActionById.get(entry.id) || '';
    if (sp.ac && sp.ac !== prevAc) {
      entry.char.playAction?.(sp.ac, { duration: sp.ac === 'slide_tackle' ? 0.50 : 0.40, blendIn: 0.08, blendOut: 0.16 });
    }
    mpLastActionById.set(entry.id, sp.ac || '');

    entry.char.update(Math.min(dt, 0.05));
    if (entry.char.controller) {
      entry.char.controller.x = 0;
      entry.char.controller.y = 0;
      entry.char.controller.headingAngle = 0;
    }
    // Advance POV arm stride phase cleanly in live multiplayer too!
    if (entry.id === state.activeId) {
      const targetRunBlend = Math.min(1, Math.max(0, (spd - 0.35) / 3.2));
      fpRunBlend += (targetRunBlend - fpRunBlend) * (1 - Math.exp(-dt * 8.0));
      if (spd > 0.25) {
        state.fpArmPhase = (state.fpArmPhase + dt * (5.2 + spd * 0.72)) % (Math.PI * 2);
      }
    }
    if (entry.char.controller?.pose && typeof entry.rig?.setPose === 'function') {
      const castTimerNow = entry.id === state.activeId ? Math.max(state.ultCastTimer || 0, entry.ultCastTimer || 0) : (entry.ultCastTimer || 0);
      const castBlend = computeUltCastBlend(castTimerNow);
      const gkTrackX = isKeeper
        ? Math.max(-1, Math.min(1, ((ball.position.x - entry.char.object.position.x) * (entry.team === 'blue' ? 1 : -1)) / 8.0))
        : 0;
      entry.rig.setAuthoredOverlay?.({
        grounded: (sp.y || 0) < 0.06,
        jumpLiftY: sp.y || 0,
        dashLean: (sp.fl || sp.od) && !(state.firstPersonView && entry.id === state.activeId) ? 0.18 : 0,
        kickSwing: 0,
        injuredBlend: sp.inj ? 1 : 0,
        gkActive: isKeeper && !isGkRush,
        gkShufflePhase: isKeeper ? (entry._gkShufflePhase || 0) : 0,
        gkShuffleAmp: isKeeper && !isGkRush && gkDiveBlend < 0.1 ? Math.min(1, spd / 2.6) : 0,
        gkDiveBlend,
        diveRollRad: gkDiveVal * 1.15,
        gkRecoverBlend,
        gkCatchCradle: sp.gk === 'catch_hold' ? 1 : 0,
        gkThrowSwing: sp.gk === 'release_pass' ? 0.65 : 0,
        gkBallTrackX: gkTrackX,
        crouchDrop: isKeeper && !isGkRush && gkDiveBlend < 0.1 ? 0.14 : 0,
        fpMode: state.firstPersonView && entry.id === state.activeId,
        fpArmPhase: state.fpArmPhase,
        fpRunSpeed: spd,
        fpPowerActive: !!(sp.fl || sp.od),
        fpNarrow: camera.aspect < 0.8,
        ...(entry.id === state.activeId ? fpAnchorOf(entry) : null),
        fpPitchDeg: state.fpPitchDeg,
        ultCastBlend: castBlend,
        ultCastPhase: state.elapsed,
      });
      entry.rig.setPose(entry.char.controller.pose);
    }
    // Zane Hyper-Volt Overdrive golden lightning body aura crackles!
    if (sp.od && sp.h === 'zane' && Math.floor((state.elapsed + entry.char.object.position.x) * 10) !== entry._odBoltStep) {
      entry._odBoltStep = Math.floor((state.elapsed + entry.char.object.position.x) * 10);
      const bx = entry.char.object.position.x;
      const bz = entry.char.object.position.z;
      const ang = state.elapsed * 7.3;
      fluxVfx.spawnLightningBolt(
        tmp3.set(bx + Math.cos(ang) * 0.45, 1.55, bz + Math.sin(ang) * 0.45),
        tmp4.set(bx - Math.cos(ang) * 0.55, 0.12, bz - Math.sin(ang) * 0.55),
        { color: '#ffd84d', life: 0.14, width: 0.042 },
      );
    }
    const playerBoosted = !!(sp.fl || sp.od);
    entry.npcBoostActive = playerBoosted;
    const showRingFlux = playerBoosted && !(state.firstPersonView && entry.id === state.activeId);
    entry.rig?.setFluxVisual?.(showRingFlux, sp.od ? 1.0 : sp.fl ? 0.8 : 0, state.elapsed);
    entry.rig?.setInjuredBadge?.(!!sp.inj);
    // V30 Real Mindblown Usernames + Unmistakable Team-Colored Nameplates (BLUE #2ee8ff vs RIVAL #ff3b5c)!
    const teamCol = getTeamColor(entry.team);
    const presName = sp.s ? mpClient.getSeatUsername(sp.s) : '';
    const isLocalSeat = sp.s && sp.s === mySeat;
    const localRealName = isLocalSeat ? mpClient.getLocalUserName('') : '';
    const rawHumanName =
      localRealName ||
      presName ||
      (sp.nm && !/^P\d+$/i.test(sp.nm) && !/^BOT/i.test(sp.nm) ? sp.nm : '') ||
      (sp.hm ? `P${sp.s}` : '');
    const badgeTxt = formatTeamBadgeLabel(entry.team, rawHumanName, !!sp.hm, entry.role);
    entry.rig?.setBadgeLabel?.(badgeTxt, teamCol);

    if (entry.id === state.activeId) {
      state.energy = sp.en ?? state.energy;
      state.ultCharge = sp.ul ?? state.ultCharge;
      state.powerActive = playerBoosted;
      state.overdriveTimer = sp.od ? Math.max(state.overdriveTimer, 0.25) : 0;
    }
  }

  // 4. V55 Continuous Single-Timeline Smooth Ball Pipeline (ZERO pass teleport / disappear!)
  if (Array.isArray(v.b) && v.b.length >= 6) {
    const clampNum = (val, lo, hi) => Math.max(lo, Math.min(hi, val));
    const maxBallX = halfW - ball.r;
    const inGoalLane = Math.abs(v.b[0]) < goalHalfW - ball.r && (v.b[1] || 0) < goalHeight;
    const maxBallZ = inGoalLane ? halfL + goalDepth - ball.r : halfL - ball.r;
    const ownerId = v.b[6] && String(v.b[6]).length > 0 ? String(v.b[6]) : null;
    const hasOwner = !!ownerId;
    let evx = v.b[3] || 0;
    let evy = v.b[4] || 0;
    let evz = v.b[5] || 0;
    if (hasOwner) {
      const es = Math.hypot(evx, evz);
      if (es > 11.0) {
        evx = (evx / es) * 11.0;
        evz = (evz / es) * 11.0;
      }
    }
    let bx = clampNum(v.b[0], -maxBallX, maxBallX);
    let by = Math.max(ball.r, v.b[1]);
    let bz = clampNum(v.b[2], -maxBallZ, maxBallZ);

    const ownHeld = hasOwner && ownPred && ownerId === assignedId ? v.p.find((q) => q.id === assignedId) : null;
    if (ownHeld) {
      bx = clampNum(ownPredictor.x + clampNum(v.b[0] - ownHeld.x, -1.2, 1.2), -maxBallX, maxBallX);
      by = Math.max(ball.r, v.b[1]);
      bz = clampNum(ownPredictor.z + clampNum(v.b[2] - ownHeld.z, -1.2, 1.2), -maxBallZ, maxBallZ);
    } else if (hasOwner) {
      const ownerEntry = rosterById.get(ownerId);
      const ownerSp = v.p.find((q) => q.id === ownerId);
      if (ownerEntry?.char?.ready && ownerSp) {
        const op = ownerEntry.char.object.position;
        bx = clampNum(op.x + clampNum(v.b[0] - ownerSp.x, -1.2, 1.2), -maxBallX, maxBallX);
        by = Math.max(ball.r, v.b[1]);
        bz = clampNum(op.z + clampNum(v.b[2] - ownerSp.z, -1.2, 1.2), -maxBallZ, maxBallZ);
      }
    } else {
      // FREE / IN-FLIGHT BALL: smooth velocity advance + tightly bounded authoritative target extrapolation
      const targetAge = Math.min(0.06, rawAgeSec);
      bx = clampNum(v.b[0] + evx * targetAge, -maxBallX, maxBallX);
      by = Math.max(ball.r, v.b[1] + evy * targetAge);
      bz = clampNum(v.b[2] + evz * targetAge, -maxBallZ, maxBallZ);
      const distToServer = Math.hypot(bx - ball.position.x, bz - ball.position.z);
      if (!isFirstLiveSync && distToServer < 9.0) {
        ball.position.x = clampNum(ball.position.x + evx * dt, -maxBallX, maxBallX);
        ball.position.y = Math.max(ball.r, ball.position.y + evy * dt);
        ball.position.z = clampNum(ball.position.z + evz * dt, -maxBallZ, maxBallZ);
      }
    }

    const snapDist = Math.hypot(bx - ball.position.x, bz - ball.position.z);
    if (isFirstLiveSync || snapDist > 9.0) {
      ball.position.set(bx, by, bz);
      // Atomic camera snap behind active player on first live sync (ZERO match-start jump!)
      if (isFirstLiveSync && active?.char?.ready && CAMERA_MODES[state.cameraMode]?.mode === 'chase') {
        const aP = active.char.getPosition(tmp1);
        camSmoothBack.set(-Math.sin(camYaw), 0, -Math.cos(camYaw));
        camera.position.set(aP.x + camSmoothBack.x * 4.95, 2.65, aP.z + camSmoothBack.z * 4.95);
        controls.target.set(aP.x - camSmoothBack.x * 6.5, 1.05, aP.z - camSmoothBack.z * 6.5);
        camera.up.set(0, 1, 0);
        camera.lookAt(controls.target);
      }
    } else {
      const ballAlpha = 1 - Math.exp(-dt * (hasOwner ? 20.0 : 16.0));
      ball.position.x = clampNum(ball.position.x + (bx - ball.position.x) * ballAlpha, -maxBallX, maxBallX);
      ball.position.y = Math.max(ball.r, ball.position.y + (by - ball.position.y) * ballAlpha);
      ball.position.z = clampNum(ball.position.z + (bz - ball.position.z) * ballAlpha, -maxBallZ, maxBallZ);
    }
    ball.velocity.set(v.b[3] || 0, v.b[4] || 0, v.b[5] || 0);
    ball.mesh.position.copy(ball.position);
    // Natural rolling spin from horizontal velocity (up x v / r)
    const hSpd = Math.hypot(evx, evz);
    if (hSpd > 0.08 && ball.r > 0.01) {
      tmp3.set(evz / hSpd, 0, -evx / hSpd);
      ball.mesh.rotateOnWorldAxis(tmp3, (hSpd * dt) / ball.r);
    }
    state.carrierId = v.b[6] || null;
    if ((v.b[8] || 0) > (ball.fluxTimer || 0)) {
      ball.fluxTimer = v.b[8];
    }
  }

  if (Array.isArray(v.sc)) {
    state.goals = v.sc[0] || 0;
    state.rivalGoals = v.sc[1] || 0;
    const gEl = $('score-goals');
    const rEl = $('score-rival');
    if (gEl) gEl.textContent = String(state.goals);
    if (rEl) rEl.textContent = String(state.rivalGoals);
  }
  if (typeof v.clk === 'number') {
    state.matchElapsed = Math.max(0, 180 - v.clk);
  }

  // V26 Full-Time sync in multiplayer (handles both v.ft > 0 AND legacy msg.done!)
  const mpFullTime = (v.ft || 0) > 0 || !!v.done || !!mpClient.latestDone;
  state.fullTimeActive = mpFullTime;
  state.fullTimeTimer = v.ft || 0;
  state.fullTimeWinner = v.ftw || v.done?.winner || mpClient.latestDone?.winner || '';
  if (mpFullTime) {
    for (const entry of roster) {
      entry._mpSmoothSpd = 0;
      entry.kinVel.set(0, 0, 0);
      entry.char?.setLocomotionVelocity?.(0, 0, entry.role === 'keeper');
    }
  }

  // 5. Trigger full 3D VFX & real ElevenLabs SFX for EVERY authoritative event evId!
  if (Array.isArray(v.ev)) {
    for (const ev of v.ev) {
      if (!ev || (ev.evId || 0) <= mpClient.lastProcessedEvId) continue;
      mpClient.lastProcessedEvId = ev.evId;
      const evPos = tmp3.set(ev.x || 0, Math.max(0.35, ev.y || 0.4), ev.z || 0);
      if (ev.type === 'clash') {
        state.clashes += 1;
        state.hitstopTimer = Math.max(state.hitstopTimer, 0.045);
        fluxVfx.spawnClashExplosion(evPos, { colorA: '#38ebff', colorB: '#ff3878', boltCount: 10, scale: 1.48, shake: 0.25 });
        audio.playKick(true, false);
        showToast('FLUX CLASH!!', '#ffd84d');
      } else if (ev.type === 'ult' || ev.type === 'ult_boom') {
        const hId = ev.h || 'kira';
        const ultMeta = getHeroUltMeta(hId);
        audio.playKick(true, false);
        if (ev.type === 'ult') {
          state.ultsFired += 1;
          state.lastUltHero = hId;
          const evDir = tmp4.set(typeof ev.dx === 'number' ? ev.dx : 0, 0, typeof ev.dz === 'number' ? ev.dz : (ev.tm === 'rival' ? 1 : -1));
          const rivalTargets = hId === 'zane' ? collectNearbyRivalPositions(ev.tm === 'rival' ? 'rival' : 'blue', evPos, 11.0, 3) : null;
          fluxVfx.spawnHeroUltSpell(evPos, { heroId: hId, dir: evDir, rivalPositions: rivalTargets, ballPos: ball.position });
          const casterId = avatarIdOfSeat(v, ev.s || 0);
          const casterEntry = casterId ? rosterById.get(casterId) : null;
          if (casterEntry) {
            casterEntry.ultCastTimer = 1.1;
            casterEntry.ultCastHero = hId;
          }
          if ((ev.s && ev.s === mySeat) || (casterEntry && casterEntry.id === state.activeId)) {
            state.ultCastTimer = 1.1;
            state.ultCastHero = hId;
          }
          triggerUltScreenFlash(hId);
          showToast(ultMeta.title, ev.c || ultMeta.colorA);
        } else {
          fluxVfx.spawnUltExplosion(evPos, { heroId: hId, scale: 1.85 });
        }
      } else if (ev.type === 'goal') {
        fluxVfx.spawnToonElectricExplosion(evPos, {
          team: ev.tm === 'rival' ? 'rival' : 'gold',
          scale: 1.45,
          shake: 0.24,
        });
        fluxVfx.spawnBurstSphere(evPos, {
          innerColor: '#ffffff',
          midColor: ev.c || '#ffd24c',
          outerColor: '#38ebff',
          startScale: 0.4,
          endScale: 3.4,
          life: 0.55,
          toon: true,
        });
        fluxVfx.spawnGroundDecal(evPos, {
          kind: 'shockwave',
          colorA: '#38ebff',
          colorB: ev.c || '#ffd24c',
          startScale: 1.2,
          endScale: 6.2,
          life: 0.65,
        });
        audio.playGoal();
        showToast('GOAL!', '#48ffaa');
      } else if (ev.type === 'kick' || ev.type === 'shoot' || ev.type === 'loft' || ev.type === 'pass') {
        const kickDir = tmp4.set(ev.dx ?? ball.velocity.x ?? 0, 0, ev.dz ?? ball.velocity.z ?? -1);
        if (kickDir.lengthSq() < 1e-4) kickDir.set(0, 0, -1);
        else kickDir.normalize();
        const evHero = getCharacterById(ev.h);
        const col = ev.c || evHero?.accentColor || '#38ebff';
        fluxVfx.spawnDirectionalKickBlast(evPos, kickDir, {
          colors: evHero?.explosionColors || null,
          color: col,
          scale: ev.flux ? 0.78 : 0.62,
          shake: ev.flux ? 0.08 : 0.03,
        });
        fluxVfx.spawnStarburst(evPos, {
          coreColor: '#ffffff',
          rayColor: col,
          startScale: 0.20,
          endScale: ev.flux ? 1.15 : 0.78,
          life: 0.22,
        });
        fluxVfx.spawnGroundDecal(evPos, {
          kind: 'dustring',
          colorA: '#dcf2ff',
          colorB: '#5a7f6c',
          startScale: 0.42,
          endScale: 1.55,
          life: 0.30,
        });
        audio.playKick(!!ev.flux, ev.type === 'pass');
        ball.fluxTimer = Math.max(ball.fluxTimer || 0, ev.flux ? 2.4 : 0.6);
      } else if (ev.type === 'steal') {
        spawnShockwave(evPos, ev.c || '#5effb4', 1.75, 0.26);
        fluxVfx.spawnGroundDecal(evPos, {
          kind: 'dustring',
          colorA: '#ccf4ff',
          colorB: '#5a7f6c',
          startScale: 0.45,
          endScale: 1.8,
          life: 0.32,
        });
        audio.playTackle();
      } else if (ev.type === 'header') {
        state.headers += 1;
        audio.playKick(true, false);
        ball.fluxTimer = Math.max(ball.fluxTimer || 0, ev.flux ? 2.6 : 0.8);
        if (ev.flux) {
          fluxVfx.spawnToonElectricExplosion(evPos, { team: 'gold', scale: 1.05, shake: 0.16 });
          showToast('FLUX HEADER!', '#ffd24c');
        } else {
          fluxVfx.spawnStarburst(evPos, { coreColor: '#ffffff', rayColor: '#38ebff', startScale: 0.25, endScale: 1.35, life: 0.28 });
          showToast('HEADER!', '#38ebff');
        }
      } else if (ev.type === 'slide') {
        audio.playTackle();
        fluxVfx.spawnGroundDecal(evPos, { kind: 'dustring', colorA: '#e8f6ff', colorB: '#5a7f6c', startScale: 0.55, endScale: 2.1, life: 0.36 });
      } else if (ev.type === 'save') {
        audio.playSave(true);
        spawnShockwave(evPos, '#ffad33', 2.2, 0.34);
      }
    }
  }

  // 6. V26 Continuous Multiplayer VFX Pipeline (Aurora plasma ball comet, Flux limb/torso ribbons, NPC silk wakes, decals!)
  const mpActive = getActiveAvatar();
  const mpHeroPreset = getSelectedCharacter();
  const mpWorld = mpActive.char.ready ? mpActive.char.getPosition(tmp1) : tmp1.set(0, 0, 0);
  const mpHips = mpActive.char.ready ? mpActive.char.jointPosition('Hips', tmp2) : mpWorld;
  const mpGroundSpd = Math.hypot(mpActive.kinVel.x, mpActive.kinVel.z);
  const mpJumping = (mpActive.char.object.position.y || 0) > 0.12;
  updateContinuousVfx(dt, {
    active: mpActive,
    heroPreset: mpHeroPreset,
    pWorld: mpWorld,
    hipsPos: mpHips,
    activeGroundSpd: mpGroundSpd,
    activeMovingNow: mpGroundSpd > 0.35,
    jumping: mpJumping,
  });

  // V28 Sync POV & 3P Dual-Hand Glowing Spell Orb during live multiplayer Ultimates!
  const mpCastBlend = computeUltCastBlend(state.ultCastTimer);
  const mpLh = mpCastBlend > 0.02 ? getAvatarBoneWorldPos(mpActive, 'LeftHand', tmpLH) : null;
  const mpRh = mpCastBlend > 0.02 ? getAvatarBoneWorldPos(mpActive, 'RightHand', tmpRH) : null;
  fluxVfx.updateHandSpellOrb({
    active: mpCastBlend > 0.02,
    heroId: state.ultCastHero || mpHeroPreset.id,
    leftHandPos: mpLh,
    rightHandPos: mpRh,
    fallbackPos: tmp3.set(mpWorld.x, mpWorld.y + 1.35, mpWorld.z),
    blend: mpCastBlend,
    camera,
    firstPersonView: state.firstPersonView,
  });

  fluxVfx.update(dt, camera, { firstPersonView: state.firstPersonView, activeId: state.activeId });
  syncMultiplayerHud();
  syncFullTimeOverlay();
};

/**
 * V26 Shared Continuous VFX Pipeline (runs identically in BOTH Live Multiplayer AND Local 3v3!):
 * - Ball Flux/Ult glow & ballChargedTex swap + ground drop-shadow disc
 * - Slots 0 & 1: Aurora plasma comet ribbons for fast / Flux / Ult / gravity-field balls
 * - Active player Flux ground glow, sprint arc/dust decals, ignite SFX & cleat splash
 * - Slots 2..6: 5 joint-anchored anatomical limb + torso Flux flow ribbons
 * - Slots 7..9: Upright Aurora silk body wakes for ALL Flux-boosting other humans & bots
 * - Shockwave rings & stadium crowd excitement decay
 */
const updateContinuousVfx = (dt, { active, heroPreset, pWorld, hipsPos, activeGroundSpd, activeMovingNow, jumping }) => {
  if (ball.fluxTimer > 0) {
    ball.fluxTimer = Math.max(0, ball.fluxTimer - dt);
    if (ballMat.map !== ballChargedTex) {
      ballMat.map = ballChargedTex;
      ballMat.emissive.set('#ffb82e');
      ballMat.needsUpdate = true;
    }
    ballMat.emissiveIntensity = 0.28 * Math.min(1, ball.fluxTimer);
  } else if (ballMat.map !== ballBaseTex) {
    ballMat.map = ballBaseTex;
    ballMat.emissive.set('#2de6ff');
    ballMat.emissiveIntensity = 0.0;
    ballMat.needsUpdate = true;
  }

  // Keep ground contact shadow + high-ball drop-ring synced beneath airborne balls in both MP & local
  ballGroundDisc.position.set(ball.position.x, 0.018, ball.position.z);
  const bHeight = Math.max(0, ball.position.y - ball.r);
  const discScale = Math.max(0.45, 1 - bHeight * 0.12);
  ballGroundDisc.scale.setScalar(discScale);
  ballGroundDisc.material.opacity = Math.max(0.14, 0.38 - bHeight * 0.05);

  // Crisp high-ball ground drop-ring at (x, z) that shrinks/tightens monotonically with height
  const showDropRing = bHeight > 0.28 && !state.pickerOpen;
  ballDropRing.visible = showDropRing;
  if (showDropRing) {
    ballDropRing.position.set(ball.position.x, 0.034, ball.position.z);
    const hNorm = Math.min(1, Math.max(0, (bHeight - 0.28) / 6.5));
    const fadeIn = Math.min(1, (bHeight - 0.28) / 0.55);
    ballDropRingMat.uniforms.uHeightNorm.value = hNorm;
    ballDropRingMat.uniforms.uOpacity.value = 0.94 * fadeIn;
    ballDropRingMat.uniforms.uRingColor.value.set(ball.fluxTimer > 0 ? '#ffd84d' : '#3ef2ff');
  }

  // Zero-allocation multi-layered Aurora FBM comet plasma ribbon for fast/powered/airborne balls (slots 0 & 1)
  ballRibbonMesh.visible = false;
  const ballSpd = ball.velocity.length();
  const wantBallRibbon = ballSpd > 6.5 || ball.fluxTimer > 0 || state.gravityFieldActive;
  const ballCoreCol = ball.fluxTimer > 0 ? (heroPreset?.ribbonCore || '#ffe878') : state.gravityFieldActive ? '#70f8ff' : '#d8f6ff';
  const ballEdgeCol = ball.fluxTimer > 0 ? (heroPreset?.accentColor || '#ff8826') : '#1888ff';
  _ballRib0Opts.x = ball.position.x;
  _ballRib0Opts.y = ball.position.y;
  _ballRib0Opts.z = ball.position.z;
  _ballRib0Opts.coreColor = ballCoreCol;
  _ballRib0Opts.edgeColor = ballEdgeCol;
  _ballRib0Opts.width = ball.fluxTimer > 0 ? 0.24 : 0.14;
  _ballRib0Opts.active = wantBallRibbon;
  _ballRib0Opts.dt = dt;
  fluxVfx.feedRibbon(0, _ballRib0Opts);

  const ballSwirl = state.elapsed * 14.0;
  _ballRib1Opts.x = ball.position.x + Math.cos(ballSwirl) * 0.09;
  _ballRib1Opts.y = Math.max(0.08, ball.position.y + Math.sin(ballSwirl) * 0.09);
  _ballRib1Opts.z = ball.position.z + Math.sin(ballSwirl * 0.7) * 0.09;
  _ballRib1Opts.coreColor = ballEdgeCol;
  _ballRib1Opts.edgeColor = heroPreset?.ribbonEdge || '#1864ff';
  _ballRib1Opts.active = ball.fluxTimer > 0 && ballSpd > 3.5;
  _ballRib1Opts.dt = dt;
  fluxVfx.feedRibbon(1, _ballRib1Opts);

  const hipsHeightNow = hipsPos?.y ?? 1.0;
  if (hipsHeightNow > (state.jumpPeakHipsY || 0)) state.jumpPeakHipsY = Number(hipsHeightNow.toFixed(3));
  const isPowerSprinting = (state.powerActive || (state.overdriveTimer || 0) > 0) && activeMovingNow && !jumping && !state.jumpArcActive;
  const facingNow = getWorldFacing(active, tmp3);
  const ribbonCore = heroPreset?.ribbonCore || '#88f8ff';
  const ribbonEdge = heroPreset?.ribbonEdge || '#1878ff';

  if (isPowerSprinting && !prevPowerSprinting) {
    fluxVfx.spawnGroundDecal(pWorld, { kind: 'arc', colorA: ribbonCore, colorB: ribbonEdge, startScale: 0.7, endScale: 2.4, life: 0.40 });
    fluxVfx.spawnGroundDecal(pWorld, { kind: 'dustring', colorA: '#ccf4ff', colorB: '#5a7f6c', startScale: 0.65, endScale: 2.1, life: 0.36 });
    crowdExcitement = Math.min(1, crowdExcitement + 0.14);
  }
  prevPowerSprinting = isPowerSprinting;

  if (isPowerSprinting) {
    cleatSplashAcc += dt;
    if (cleatSplashAcc >= 0.24) {
      cleatSplashAcc = 0;
      fluxVfx.spawnGroundDecal(pWorld, {
        kind: 'dustring',
        colorA: '#b8f2ff',
        colorB: '#4e7868',
        startScale: 0.45,
        endScale: 1.55,
        life: 0.32,
      });
    }
  }

  const showFluxRibbons = (state.powerActive || (state.overdriveTimer || 0) > 0) && (activeGroundSpd > 2.2 || jumping || state.jumpArcActive);
  fluxGroundGlow.visible = (state.powerActive || (state.overdriveTimer || 0) > 0) && !state.firstPersonView;
  if (fluxGroundGlow.visible) {
    fluxGroundGlow.position.set(pWorld.x, 0.022, pWorld.z);
    const pulse = 0.92 + Math.sin(state.elapsed * 9.0) * 0.08;
    fluxGroundGlow.scale.setScalar((1.0 + (activeGroundSpd / 10.8) * 0.28) * pulse);
    fluxGroundGlowMat.opacity = Math.min(0.85, 0.42 + (activeGroundSpd / 10.8) * 0.35);
    fluxGroundGlowMat.color.set(heroPreset?.accentColor || '#38ebff');
  }

  const lhWorld = getAvatarBoneWorldPos(active, 'LeftHand', tmpLH);
  const rhWorld = getAvatarBoneWorldPos(active, 'RightHand', tmpRH);
  const lfWorld = getAvatarBoneWorldPos(active, 'LeftFoot', tmpLF);
  const rfWorld = getAvatarBoneWorldPos(active, 'RightFoot', tmpRF);
  const chestWorld = getAvatarBoneWorldPos(active, 'Chest', tmpChest);
  _anatFlowOpts.active = showFluxRibbons;
  _anatFlowOpts.leftHand = lhWorld;
  _anatFlowOpts.rightHand = rhWorld;
  _anatFlowOpts.leftFoot = lfWorld;
  _anatFlowOpts.rightFoot = rfWorld;
  _anatFlowOpts.hips = hipsPos;
  _anatFlowOpts.chest = chestWorld;
  _anatFlowOpts.facing = facingNow;
  _anatFlowOpts.coreColor = ribbonCore;
  _anatFlowOpts.edgeColor = ribbonEdge;
  _anatFlowOpts.dt = dt;
  fluxVfx.feedAnatomicalFlow(active.id, _anatFlowOpts);

  // Pooled upright human-contour Aurora Silk body wakes (slots 7..9) for ALL Flux-boosting other humans & bots
  let npcSlot = 7;
  for (const entry of roster) {
    if (entry.id === state.activeId || entry.role === 'keeper' || npcSlot >= 10) continue;
    const np = entry.char.ready && entry.char.object.visible ? entry.char.getPosition(tmp4) : null;
    if (np) {
      const nf = getWorldFacing(entry, tmp5);
      const isRivalNpc = entry.team === 'rival';
      _npcRibOpts.x = np.x - nf.x * 0.24;
      _npcRibOpts.z = np.z - nf.z * 0.24;
      _npcRibOpts.ownerId = entry.id;
      _npcRibOpts.coreColor = isRivalNpc ? '#ffb04a' : '#7ef6ff';
      _npcRibOpts.edgeColor = isRivalNpc ? '#ff2448' : '#1878ff';
      _npcRibOpts.active = !!entry.npcBoostActive;
      _npcRibOpts.dt = dt;
      fluxVfx.feedRibbon(npcSlot, _npcRibOpts);
    } else {
      fluxVfx.feedRibbon(npcSlot, { x: 0, y: 0, z: 0, ownerId: entry.id, mode: RibbonMode.UPRIGHT, active: false, dt });
    }
    npcSlot += 1;
  }

  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.age += dt;
    const t = sw.age / sw.duration;
    if (t >= 1) {
      scene.remove(sw.mesh);
      sw.mesh.geometry.dispose();
      sw.mesh.material.dispose();
      shockwaves.splice(i, 1);
    } else {
      sw.mesh.scale.setScalar(1 + t * sw.maxRadius);
      sw.mesh.material.opacity = (1 - t) * 0.72;
    }
  }

  crowdExcitement = Math.max(0, crowdExcitement - dt * 0.28);
  stadium.setCrowdExcitement?.(crowdExcitement);
  return { hipsHeightNow, facingNow };
};

const tick = (dt) => {
  state.tickSerial = (state.tickSerial || 0) + 1;
  state.elapsed += dt;
  if (state.mode === 'match' && !state.pickerOpen && !state.mpConnectingGate) {
    state.matchElapsed += dt;
  }
  state.goalCooldown = Math.max(0, state.goalCooldown - dt);
  state.jumpCooldown = Math.max(0, state.jumpCooldown - dt);
  state.manualSwitchLock = Math.max(0, state.manualSwitchLock - dt);
  state.camSwitchBoost = Math.max(0, state.camSwitchBoost - dt);
  state.clashCooldown = Math.max(0, (state.clashCooldown || 0) - dt);
  if ((state.overdriveTimer || 0) > 0) {
    state.overdriveTimer = Math.max(0, state.overdriveTimer - dt);
    if (state.overdriveTimer <= 0) {
      state.overdriveOwnerId = null;
      state.thunderStrikeArmed = false;
    }
  }
  // 45ms impact micro-hitstop on 50/50 Contested Clashes & Hero Ultimates!
  if ((state.hitstopTimer || 0) > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    fluxVfx.update(dt * 0.25, camera, { firstPersonView: state.firstPersonView, activeId: state.activeId });
    return;
  }

  // V22 Low-Energy Picker Pause: 2D Arcane Splash-Art Character Select needs ZERO 3D per-frame simulation!
  if (state.pickerOpen) {
    return;
  }

  // Hold S (shield with the ball, run to it without) in live rooms and offline alike.
  stepPassHold();

  // V23 Authoritative Drop-In Multiplayer Tick (drives all 6 players + ball from Mindblown room server!)
  if (mpClient.connected && mpClient.latestView && state.mode === 'match') {
    stepMultiplayerMatch(dt);
    return;
  }

  // V31 Pre-Kickoff Live Arena Connecting Gate: hold avatars cleanly in ready stance while negotiating live room
  // (ZERO fake offline 3v3 physics or local clock advance -> ZERO mid-play snap-reset!)
  if (state.mpConnectingGate && state.mode === 'match') {
    for (const entry of roster) {
      entry.kinVel.set(0, 0, 0);
      entry.char?.setLocomotionVelocity?.(0, 0, entry.role === 'keeper');
      entry.char?.update?.(Math.min(dt, 0.05));
    }
    stadium.update(state.elapsed, camera);
    return;
  }

  // V26 Local 3v3 Full-Time & Auto-Rematch (matches 3:00 clock / 5 goals, zero walking in place!)
  if (state.mode === 'match') {
    if (!state.fullTimeActive && (state.matchElapsed >= 180 || state.goals >= 5 || state.rivalGoals >= 5)) {
      state.fullTimeActive = true;
      state.fullTimeTimer = 6.0;
      state.fullTimeWinner = state.goals > state.rivalGoals ? 'blue' : state.rivalGoals > state.goals ? 'rival' : 'draw';
      awardXp(XP_REWARDS.matchFinish, 'match_finish');
      audio.playGoal();
      syncFullTimeOverlay();
    }
    if (state.fullTimeActive) {
      state.fullTimeTimer = Math.max(0, state.fullTimeTimer - dt);
      for (const entry of roster) {
        entry.kinVel.set(0, 0, 0);
        entry.char?.setLocomotionVelocity?.(0, 0, entry.role === 'keeper');
        entry.char?.update?.(Math.min(dt, 0.05));
      }
      fluxVfx.update(dt, camera, { firstPersonView: state.firstPersonView, activeId: state.activeId });
      syncFullTimeOverlay();
      if (state.fullTimeTimer <= 0) {
        triggerRematch();
      }
      return;
    }
    syncFullTimeOverlay();
  }

  // V28 Fast Fun Hero Ultimate Charge (starts at 85, passive 6/s, dribble 12/s -> ready in ~2.5s!)
  if (state.mode === 'match' || state.mode === 'tutorial') {
    const ultRate = state.carrierId === state.activeId ? ULT_CONFIG.dribblePerSec : ULT_CONFIG.passivePerSec;
    state.ultCharge = addUltCharge(state.ultCharge, dt * ultRate);
  }
  if (state.ultCastTimer > 0) state.ultCastTimer = Math.max(0, state.ultCastTimer - dt);
  if (state.skill1Cd > 0) state.skill1Cd = Math.max(0, state.skill1Cd - dt);
  if (state.skill2Cd > 0) state.skill2Cd = Math.max(0, state.skill2Cd - dt);
  if (state.skillBoostTimer > 0) state.skillBoostTimer = Math.max(0, state.skillBoostTimer - dt);
  if (state.ultFlashTimer > 0) {
    state.ultFlashTimer = Math.max(0, state.ultFlashTimer - dt);
    if (state.ultFlashTimer <= 0) $('ult-screen-flash')?.classList.remove('active');
  }
  // V28 Local Nova Void Singularity 1.1s Pull -> Colossal Supernova Detonation!
  if (state.localSingularity) {
    const sing = state.localSingularity;
    sing.timer = Math.max(0, sing.timer - dt);
    if (sing.timer > 0) {
      for (const opp of roster) {
        if (!opp.char?.ready || opp.team === sing.team || opp.role === 'keeper' || opp.injuredTimer > 0) continue;
        const op = opp.char.getPosition(tmp4);
        const dx = sing.x - op.x;
        const dz = sing.z - op.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.45 && d <= sing.plan.singularity.pullRadius) {
          const pullStep = Math.min(d - 0.35, 6.2 * dt);
          opp.char.object.position.x += (dx / d) * pullStep;
          opp.char.object.position.z += (dz / d) * pullStep;
          opp.kinVel.x = opp.kinVel.x * 0.72 + (dx / d) * 5.5;
          opp.kinVel.z = opp.kinVel.z * 0.72 + (dz / d) * 5.5;
        }
      }
      if (!state.carrierId) {
        const bdx = sing.x - ball.position.x;
        const bdz = sing.z - ball.position.z;
        const bd = Math.hypot(bdx, bdz);
        if (bd > 0.25 && bd <= 8.5) {
          ball.velocity.x += (bdx / bd) * 16.5 * dt;
          ball.velocity.z += (bdz / bd) * 16.5 * dt;
          ball.fluxTimer = Math.max(ball.fluxTimer || 0, 1.5);
        }
      }
    } else {
      const caster = rosterById.get(sing.ownerId) || getActiveAvatar();
      for (const opp of roster) {
        if (!opp.char?.ready || opp.team === sing.team || opp.role === 'keeper') continue;
        const op = opp.char.getPosition(tmp4);
        const dx = op.x - sing.x;
        const dz = op.z - sing.z;
        const d = Math.hypot(dx, dz);
        if (d <= sing.plan.singularity.blastRadius) {
          const nx = d > 1e-4 ? dx / d : 0;
          const nz = d > 1e-4 ? dz / d : -1;
          opp.kinVel.set(nx * sing.plan.singularity.knockbackSpeed, 0, nz * sing.plan.singularity.knockbackSpeed);
          opp.knockbackSlideTimer = 0.65;
          opp.stunCooldown = Math.max(opp.stunCooldown || 0, sing.plan.singularity.stunSec);
          opp.injuredDuration = 2.6;
          opp.injuredTimer = 2.6;
          opp.injuredElapsed = 0;
          opp.char.playAction?.('knockdown_fall', { duration: 0.54, blendIn: 0.08, blendOut: 0.18, hold: true });
          opp.rig?.setInjuredBadge?.(true);
          if (state.carrierId === opp.id) {
            state.carrierId = null;
            ball.possessionLockTimer = 0.20;
          }
        }
      }
      const dBallSing = Math.hypot(ball.position.x - sing.x, ball.position.z - sing.z);
      if (state.carrierId === caster.id || dBallSing <= sing.plan.singularity.stripBallRadius) {
        ball.velocity.set(sing.plan.shot.vx, sing.plan.shot.vy, sing.plan.shot.vz);
        ball.angularVel.set(0, 0, 0);
        ball.possessionLockTimer = 0.45;
        ball.fluxTimer = 3.8;
        ball.ultTag = sing.plan.shot.ultTag;
        ball.ultHeroId = 'nova';
        ball.ultBlastRadius = sing.plan.shot.blastRadius;
        ball.ultKnockbackSpeed = sing.plan.shot.knockbackSpeed;
        ball.lastTouchTeam = caster.team;
        ball.lastTouchId = caster.id;
        state.carrierId = null;
        state.kicks += 1;
      }
      audio.playKick(true, false);
      state.localSingularity = null;
    }
  }

  const active = getActiveAvatar();
  const activeChar = active.char;
  const heroPreset = active.id === primaryAvatar.id ? getSelectedCharacter() : null;
  const heroMul = heroPreset?.multipliers ?? {
    runSpeedMul: 1.0,
    sprintSpeedMul: 1.0,
    turnAgilityMul: 1.0,
    shotPowerMul: 1.0,
    headerPowerMul: 1.0,
    explosionScaleMul: 1.0,
  };

  // Sub-step active energy & live camera-relative (or FP) steering at <= 1/120s
  const axes = activeChar.ready ? getRawControlAxes() : { throttle: 0, turn: 0 };
  const steerSteps = Math.max(1, Math.ceil(dt / (1 / 120)));
  const steerSubDt = dt / steerSteps;
  let activeMovingNow = false;
  let activeRunningStraightBack = false;
  let activeStepAvgVx = 0;
  let activeStepAvgVz = 0;

  for (let s = 0; s < steerSteps; s++) {
    const localAutoChasing = !!state.chasePressHeld && state.carrierId !== active.id;
    state.autoChasing = localAutoChasing;
    const autoChaseFluxLocal = localAutoChasing && state.energy > 25 && !state.energyExhausted;
    state.powerHeld = keys.has('ShiftLeft') || keys.has('ShiftRight') || touchPowerActive || !!state.fluxToggleActive || autoChaseFluxLocal;
    if (state.energyExhausted && state.energy >= 8) {
      state.energyExhausted = false;
    }
    state.powerActive = state.powerHeld && !state.energyExhausted && state.energy > 0.5;

    const curSpd = Math.hypot(active.kinVel.x, active.kinVel.z);
    activeMovingNow = curSpd > 0.25 || Math.abs(axes.throttle) > 0.05 || Math.abs(axes.turn) > 0.05;

    // V27 Generous Flux Energy Pool & Fast Recharge (~10s continuous Flux!):
    // Drain: 10/s moving (4/s idle); Recharge: 28/s moving, 40/s standing; exhaust recovery >= 8!
    if (state.powerActive) {
      const drainRate = activeMovingNow ? 10 : 4;
      state.energy = Math.max(0, state.energy - steerSubDt * drainRate);
      if (state.energy <= 0.5) {
        state.energyExhausted = true;
        state.powerActive = false;
        state.fluxToggleActive = false;
      }
    } else {
      const regenRate = activeMovingNow ? 28 : 40;
      state.energy = Math.min(100, state.energy + steerSubDt * regenRate);
    }

    if (state.chargingShot) {
      state.shotCharge = Math.min(1, state.shotCharge + steerSubDt * 1.25);
    }

    if (activeChar.ready && active.injuredTimer <= 0 && (!activeChar.controller?.busy || activeChar.controller?.action?.name === 'hyper_jump')) {
      // Smooth First-Person [V] cursor pitch & gentle edge-pan yaw alignment
      if (state.firstPersonView) {
        fpPitchRad += (fpTargetPitchRad - fpPitchRad) * (1 - Math.exp(-steerSubDt * 18.0));
        state.fpPitchDeg = Number(((fpPitchRad * 180) / Math.PI).toFixed(1));
        const locked = typeof document !== 'undefined' && document.pointerLockElement === renderer.domElement;
        if (!locked && state.fpCursorLookActive && Math.abs(fpCursorNormX) > 0.38 && state.elapsed - fpCursorLastMoveAt < 2.5) {
          const edgeSign = Math.sign(fpCursorNormX);
          const edgeMag = (Math.abs(fpCursorNormX) - 0.38) / 0.62;
          fpLookYaw = wrapAngle(fpLookYaw - edgeSign * edgeMag * 1.45 * steerSubDt);
          markPovLook();
          active.kinFacing.set(Math.sin(fpLookYaw), 0, Math.cos(fpLookYaw));
        }
      }

      // Classic FIFA 'S' without ball: hold 'S' to chase directly toward opponent ball carrier (or loose ball)!
      const noManualMove = Math.abs(axes.throttle) < 0.05 && Math.abs(axes.turn) < 0.05;
      if (state.chasePressHeld && state.carrierId !== active.id && noManualMove) {
        const aPosNow = activeChar.getPosition(tmp1);
        const carrierEntry = state.carrierId ? rosterById.get(state.carrierId) : null;
        const carrierPos =
          carrierEntry && carrierEntry.team !== active.team && carrierEntry.char.ready
            ? carrierEntry.char.getPosition(tmp4)
            : null;
        const chase = computeChaseSteerTarget({
          activePos: { x: aPosNow.x, z: aPosNow.z },
          carrier: carrierPos ? { x: carrierPos.x, z: carrierPos.z } : null,
          ballPos: { x: ball.position.x, z: ball.position.z },
        });
        const chaseSpd = state.powerActive ? FIFA_CONTROL_CONFIG.phaseDashSpeed : FIFA_CONTROL_CONFIG.normalRunSpeed;
        const blend = 1 - Math.exp(-steerSubDt * 22.0);
        active.kinVel.x += (chase.dirX * chaseSpd - active.kinVel.x) * blend;
        active.kinVel.z += (chase.dirZ * chaseSpd - active.kinVel.z) * blend;
        active.kinFacing.lerp(tmp2.set(chase.dirX, 0, chase.dirZ), 1 - Math.exp(-steerSubDt * 18.0)).normalize();
        activeRunningStraightBack = false;
      } else {
        const isZaneOverdrive = state.overdriveTimer > 0 && state.overdriveOwnerId === active.id;
        const speedMulNow = (state.powerActive ? heroMul.sprintSpeedMul : heroMul.runSpeedMul) * (isZaneOverdrive ? 1.45 : 1.0) * (state.shielding ? SHIELD_SPEED_MUL : 1.0);
        const turnMulNow = heroMul.turnAgilityMul * (isZaneOverdrive ? 1.45 : 1.0);
        const activeAirborneNow =
          (state.jumpArcActive && state.jumpArcOwnerId === active.id && state.jumpExtraY > 0.04) ||
          activeChar.controller?.action?.name === 'hyper_jump';
        const isGtaChase = !state.firstPersonView && CAMERA_MODES[state.cameraMode]?.mode === 'chase';
        const gtaLocal = isGtaChase ? resolveGtaBehindBackSteer(axes, steerSubDt) : null;
        const liveCamYawNow = state.firstPersonView
          ? fpLookYaw
          : isGtaChase
            ? gtaLocal.basisYaw
            : getCameraForwardYaw();
        const povIn = state.firstPersonView ? povSteer(axes, steerSubDt) : null;
        const nextKin = state.firstPersonView
          ? stepRobloxFirstPersonMovement({
              vx: active.kinVel.x,
              vz: active.kinVel.z,
              camYaw: fpLookYaw,
              forwardIn: povIn.forwardIn,
              rightIn: povIn.strafeIn,
              powerActive: state.powerActive || isZaneOverdrive,
              speedMul: speedMulNow,
              turnAgilityMul: turnMulNow,
              airborne: activeAirborneNow,
              dt: steerSubDt,
            })
          : stepCameraRelativeMovement({
              vx: active.kinVel.x,
              vz: active.kinVel.z,
              facingX: active.kinFacing.x,
              facingZ: active.kinFacing.z,
              camYaw: liveCamYawNow,
              forwardIn: isGtaChase ? gtaLocal.forwardIn : axes.throttle,
              rightIn: isGtaChase ? gtaLocal.rightIn : axes.turn,
              powerActive: state.powerActive || isZaneOverdrive,
              speedMul: speedMulNow,
              turnAgilityMul: turnMulNow,
              airborne: activeAirborneNow,
              dt: steerSubDt,
            });
        active.kinVel.set(nextKin.vx, 0, nextKin.vz);
        active.kinFacing.set(nextKin.facingX, 0, nextKin.facingZ);
        active.turnLeanRoll =
          (active.turnLeanRoll || 0) +
          ((nextKin.bodyLeanRoll || 0) - (active.turnLeanRoll || 0)) * (1 - Math.exp(-steerSubDt * 10.0));
        activeRunningStraightBack = !!nextKin.runningStraightBack;
      }
    } else if (
      active.attackLungeTimer <= 0 &&
      activeChar.controller?.action?.name !== 'slide_tackle' &&
      activeChar.controller?.action?.name !== 'tackle'
    ) {
      active.kinVel.multiplyScalar(Math.exp(-steerSubDt * 12.0));
    }

    activeStepAvgVx += active.kinVel.x / steerSteps;
    activeStepAvgVz += active.kinVel.z / steerSteps;
  }

  state.runningStraightBack = activeRunningStraightBack;
  active.kinStepVelX = activeStepAvgVx;
  active.kinStepVelZ = activeStepAvgVz;

  // Synchronize SOMA-77 gait strictly to actual measured horizontal ground speed!
  const activeGroundSpd = Math.hypot(activeStepAvgVx, activeStepAvgVz);
  const activeLoco = computeLocomotionGaitAndScale(activeGroundSpd);
  state.activeGait = activeLoco.gait;
  state.activeTimeScale = Number(activeLoco.timeScale.toFixed(3));

  if (activeChar.ready && !activeChar.controller?.busy) {
    if (activeLoco.gait !== 'idle') {
      const moveDir = steerDir.set(activeStepAvgVx, 0, activeStepAvgVz).normalize();
      activeChar.drive(moveDir, activeLoco.gait);
      keyDriving = true;
    } else if (keyDriving || activeChar.moving) {
      activeChar.drive(null);
      keyDriving = false;
    }
  }

  // Drain at most one valid short-buffered action (<= 180 ms, current controlEpoch, strict reach check)
  flushBufferedAction();
  stepPendingShotOffline();

  updateTeamAI(dt);

  // Advance MotionBricks SOMA-77 locomotion across visible avatars with foot-speed-locked timeScale!
  for (const entry of roster) {
    if (!entry.char.object.visible) continue;
    const isAct = entry.id === state.activeId;
    const seq = entry.char.controller?.action?.name;
    const isKeeper = entry.role === 'keeper';

    if (typeof entry.rig?.setPostureDamping === 'function') {
      const targetDamp = seq === 'tackle' || seq === 'block' ? 0.2 : seq === 'hyper_jump' ? 0.35 : 1.0;
      const curDamp = entry.rig.postureDampWeight ?? 1.0;
      entry.rig.setPostureDamping(curDamp + (targetDamp - curDamp) * (1 - Math.exp(-dt * 10)));
    }

    // Track pre-update world pos so raw neural/cycle root drift never doubles our swept physics root (zero-alloc)
    const hasPreNeuralPos = !!entry.char.ready;
    if (hasPreNeuralPos) entry.char.getPosition(_preNeuralPos);

    const moveVxPre = isAct && typeof entry.kinStepVelX === 'number' ? entry.kinStepVelX : entry.kinVel.x;
    const moveVzPre = isAct && typeof entry.kinStepVelZ === 'number' ? entry.kinStepVelZ : entry.kinVel.z;
    const preSpd = Math.hypot(moveVxPre, moveVzPre);
    const loco = computeLocomotionGaitAndScale(preSpd);

    // V22 Zero Ice-Skating: feed actual ground velocity (>0.25 m/s = real stride!) directly into HumanoidMotionBlender!
    if (!isKeeper && typeof entry.char.setLocomotionVelocity === 'function') {
      const fLen = Math.hypot(entry.kinFacing.x, entry.kinFacing.z) || 1;
      const fx = entry.kinFacing.x / fLen;
      const fz = entry.kinFacing.z / fLen;
      const rightX = -fz;
      const rightZ = fx;
      const latRatio = preSpd > 0.35 ? (moveVxPre * rightX + moveVzPre * rightZ) / preSpd : 0;
      entry.char.setLocomotionVelocity(preSpd, latRatio, false);
    }

    let timeScale = 1.0;
    if (isKeeper) {
      timeScale = 1.0;
    } else if (seq === 'hyper_jump' || seq === 'tackle' || seq === 'slide_tackle' || seq === 'block' || seq === 'ult_blast') {
      timeScale = 1.05;
    } else {
      timeScale = 1.0;
    }

    let rem = dt * timeScale;
    while (rem > 1e-6) {
      const step = Math.min(rem, 0.05);
      entry.char.update(step);
      rem -= step;
    }

    if (!entry.char.ready) continue;
    if (isKeeper) {
      if (entry.char.controller?.pose && typeof entry.rig?.setPose === 'function') {
        entry.rig.setPose(entry.char.controller.pose);
      }
      entry.char.object.updateMatrixWorld(true);
      continue;
    }

    // V22 Fix: ALWAYS integrate kinVel (INCLUDING during slide_tackle / tackle!) so KeyA genuinely slides 3.5-4.5m across the turf!
    const isSliding = seq === 'tackle' || seq === 'slide_tackle' || entry.attackLungeTimer > 0;
    if (isSliding) {
      // Smooth athletic turf slide deceleration (~3.8-4.4m total displacement over 0.52s)
      const slideDamp = Math.exp(-dt * 2.15);
      entry.kinVel.x *= slideDamp;
      entry.kinVel.z *= slideDamp;
      if (isAct) {
        entry.kinStepVelX = entry.kinVel.x;
        entry.kinStepVelZ = entry.kinVel.z;
      }
      entry.slideDustAcc = (entry.slideDustAcc || 0) + dt;
      if (entry.slideDustAcc >= 0.11) {
        entry.slideDustAcc = 0;
        fluxVfx.spawnGroundDecal(entry.char.getPosition(tmp1), {
          kind: 'dustring',
          colorA: '#e8f6ff',
          colorB: '#5a7f6c',
          startScale: 0.35,
          endScale: 1.45,
          life: 0.28,
        });
      }
    }

    if (hasPreNeuralPos && seq !== 'block') {
      const postNeuralPos = entry.char.getPosition(tmp5);
      const neuralShiftX = postNeuralPos.x - _preNeuralPos.x;
      const neuralShiftZ = postNeuralPos.z - _preNeuralPos.z;
      const neuralSpd = Math.hypot(neuralShiftX, neuralShiftZ) / Math.max(dt, 1e-4);

      // Undo raw neural XZ shift so physical swept root is the single source of truth
      entry.char.object.position.x -= neuralShiftX;
      entry.char.object.position.z -= neuralShiftZ;

      const moveVx = isAct && typeof entry.kinStepVelX === 'number' ? entry.kinStepVelX : entry.kinVel.x;
      const moveVz = isAct && typeof entry.kinStepVelZ === 'number' ? entry.kinStepVelZ : entry.kinVel.z;
      const kSpd = Math.hypot(moveVx, moveVz);
      if (kSpd > 0.02) {
        const curWorld = entry.char.getPosition(tmp1);
        _sweptPosObj.x = curWorld.x;
        _sweptPosObj.z = curWorld.z;
        _sweptVelObj.x = moveVx;
        _sweptVelObj.z = moveVz;
        _sweptArgs.dt = dt;
        _sweptArgs.pitch = PITCH_PHYSICS;
        _sweptArgs.playerY = entry.char.object.position.y;
        const skipBall = state.carrierId === entry.id || ball.possessionLockTimer > 0 || kSpd <= 7.5;
        _sweptArgs.ignoreBall = state.carrierId === entry.id || (state.gravityFieldActive && isAct) || kSpd <= 7.5;
        if (skipBall) {
          _sweptArgs.ball = null;
        } else {
          _sweptBallObj.x = ball.position.x;
          _sweptBallObj.y = ball.position.y;
          _sweptBallObj.z = ball.position.z;
          _sweptBallObj.vx = ball.velocity.x;
          _sweptBallObj.vy = ball.velocity.y;
          _sweptBallObj.vz = ball.velocity.z;
          _sweptBallObj.r = ball.r;
          _sweptArgs.ball = _sweptBallObj;
        }
        const swept = stepSweptPlayerDash(_sweptArgs);
        entry.char.object.position.x += swept.pos.x - curWorld.x;
        entry.char.object.position.z += swept.pos.z - curWorld.z;
        entry.kinVel.x = swept.vel.x;
        entry.kinVel.z = swept.vel.z;

        // Swept ball contact only during high-speed Power sprint (>7.5 m/s)
        if (swept.hitBall && swept.ballImpulse) {
          ball.position.x = swept.ballImpulse.contactX;
          ball.position.z = swept.ballImpulse.contactZ;
          ball.velocity.set(swept.ballImpulse.vx, swept.ballImpulse.vy, swept.ballImpulse.vz);
          ball.lastTouchTeam = entry.team;
          ball.lastTouchId = entry.id;
          ball.possessionLockTimer = 0.22;
          state.carrierId = null;
          audio.playKick(kSpd > 9.5, true);
          spawnKickArcVfx(ball.position, _ballVelDir.copy(ball.velocity).normalize(), { powered: kSpd > 9.5, color: entry.ringColor });
        }
        if (swept.hitWall && kSpd > 8.5) {
          audio.playCageImpact(kSpd * 0.45);
        }
      }

      // ALWAYS align character pelvis-pivot rotation smoothly to kinFacing (works even when turning in place!)
      const neuralFwd = entry.char._fromG1Direction(entry.char.heading).setY(0).normalize();
      const curYaw = Math.atan2(neuralFwd.x, neuralFwd.z);
      const wantYaw = Math.atan2(entry.kinFacing.x, entry.kinFacing.z);
      const yawErr = wrapAngle(wantYaw - curYaw);
      if (Math.abs(yawErr) > 0.008) {
        entry.char.getPosition(_pivotBefore);
        const maxYawStep = (isAct ? 18.0 : 10.0) * dt;
        const stepYaw = Math.max(-maxYawStep, Math.min(maxYawStep, yawErr * (1 - Math.exp(-dt * 22.0))));
        entry.char.object.rotation.y = wrapAngle(entry.char.object.rotation.y + stepYaw);
        entry.char.object.updateMatrixWorld(true);
        const pivotAfter = entry.char.getPosition(tmp3);
        entry.char.object.position.x += _pivotBefore.x - pivotAfter.x;
        entry.char.object.position.z += _pivotBefore.z - pivotAfter.z;
      }

      // Pure SOMA-77 legs (ZERO fake sine-wave strideAmp!) + grounded foot lock + sprint lean & kick swing
      entry.strideAmp = 0;
      entry.kickSwingTimer = Math.max(0, entry.kickSwingTimer - dt);
      const kickProgress = entry.kickSwingTimer > 0 ? 1 - entry.kickSwingTimer / 0.28 : 0;
      const dashLean = isAct && state.powerActive && kSpd > 6.8 ? Math.min(1.0, (kSpd - 6.8) / 3.8) : 0;
      const isEntryAirborne = seq === 'hyper_jump' || (state.jumpArcActive && state.jumpArcOwnerId === entry.id && state.jumpExtraY > 0.03);

      if (isAct) {
        // V17 Nike-POV stride-locked arm pump & camera bob phase
        if (kSpd > 0.25 && !isEntryAirborne) {
          const strideFreq = 6.6 + Math.min(5.2, (kSpd - 0.25) * 0.50);
          state.fpArmPhase = (state.fpArmPhase + dt * strideFreq) % (Math.PI * 2);
        }
        const targetRunBlend = !isEntryAirborne ? Math.max(0, Math.min(1, (kSpd - 0.25) / 2.8)) : 0;
        fpRunBlend += (targetRunBlend - fpRunBlend) * (1 - Math.exp(-dt * 11.0));
      }

      if (typeof entry.rig?.setAuthoredOverlay === 'function') {
        const headerProgress = (entry.headerNodTimer || 0) > 0 ? 1 - entry.headerNodTimer / 0.36 : 0;
        // Smooth S-curve knockdown fall (~0.45s) & athletic recovery (~0.55s). ZERO 1-frame snap!
        const injBlend =
          entry.injuredTimer > 0
            ? computeSmoothInjuryBlend({
                elapsedSinceHit: entry.injuredElapsed || 0,
                totalDuration: entry.injuredDuration || 3.2,
                fallEaseSec: 0.45,
                standEaseSec: 0.55,
              })
            : 0;
        if (entry.ultCastTimer > 0) entry.ultCastTimer = Math.max(0, entry.ultCastTimer - dt);
        const localCastTimer = isAct ? Math.max(state.ultCastTimer || 0, entry.ultCastTimer || 0) : (entry.ultCastTimer || 0);
        entry.rig.setAuthoredOverlay({
          grounded: !isEntryAirborne,
          jumpLiftY: entry.char.object.position.y || 0,
          // In first person our own body does not lean: a lean moves the shoulders the arms hang from.
          dashLean: isAct && state.firstPersonView ? 0 : dashLean,
          turnLeanRoll: isAct && !state.firstPersonView ? (entry.turnLeanRoll || 0) : 0,
          kickSwing: kickProgress,
          headerNod: headerProgress,
          injuredBlend: injBlend,
          fpPitchDeg: state.fpPitchDeg,
          fpArmPhase: isAct ? state.fpArmPhase : 0,
          fpRunSpeed: isAct ? kSpd : 0,
          fpPowerActive: isAct && state.powerActive,
          fpNarrow: camera.aspect < 0.8,
          ...(isAct ? fpAnchorOf(entry) : null),
          ultCastBlend: computeUltCastBlend(localCastTimer),
          ultCastPhase: state.elapsed,
          gkActive: false,
          diveRollRad: 0,
          reachWeight: 0,
        });
        if (entry.char.controller?.pose) {
          const displayPose =
            isEntryAirborne || seq === 'knockdown_fall'
              ? entry.char.controller.pose
              : blendStartupLocomotionPose({
                  state: entry.startupLoco,
                  neuralPose: entry.char.controller.pose,
                  kSpd,
                  neuralSpd,
                  charMoving: entry.char.moving,
                  dt,
                  isMobile: lowMem,
                });
          entry.rig.setPose(displayPose);
        }
      }
    } else if (hasPreNeuralPos) {
      // Even during tackle/block lunges, enforce strict solid wall/net/goalpost bounds!
      const curWorld = entry.char.getPosition(tmp1);
      _bndPosObj.x = curWorld.x;
      _bndPosObj.z = curWorld.z;
      _bndPrevObj.x = _preNeuralPos.x;
      _bndPrevObj.z = _preNeuralPos.z;
      _bndVelObj.x = entry.kinVel.x;
      _bndVelObj.z = entry.kinVel.z;
      _bndArgs.pitch = PITCH_PHYSICS;
      _bndArgs.playerY = entry.char.object.position.y || 0;
      const bnd = enforceSolidPlayerBounds(_bndArgs);
      entry.char.object.position.x += bnd.pos.x - curWorld.x;
      entry.char.object.position.z += bnd.pos.z - curWorld.z;
    }
  }

  // Solid Multi-Pass Player-vs-Player Capsule Separation across visible characters (zero-alloc pooled array!)
  let sepCount = 0;
  _sepEntitiesActive.length = 0;
  for (let i = 0; i < roster.length; i++) {
    const entry = roster[i];
    if (!entry.char.ready || !entry.char.object.visible) continue;
    const p = entry.char.getPosition(tmp1);
    if (sepCount >= _sepEntitiesPool.length) {
      _sepEntitiesPool.push({
        entry: null, id: '', x: 0, z: 0, y: 0, vx: 0, vz: 0,
        isKeeper: false, isNorth: false, diveRollRad: 0, diveDir: 0,
      });
    }
    const slot = _sepEntitiesPool[sepCount++];
    slot.entry = entry;
    slot.id = entry.id;
    slot.x = p.x;
    slot.z = p.z;
    slot.y = entry.char.object.position.y || 0;
    slot.vx = entry.role === 'keeper' ? (entry.gkState?.vx || 0) : entry.kinVel.x;
    slot.vz = entry.role === 'keeper' ? (entry.gkState?.vz || 0) : entry.kinVel.z;
    slot.isKeeper = entry.role === 'keeper';
    slot.isNorth = !!entry.gkState?.isNorth;
    slot.diveRollRad = entry.gkState?.diveRollRad || 0;
    slot.diveDir = entry.gkState?.diveDir || 0;
    _sepEntitiesActive.push(slot);
  }
  resolvePlayerToPlayerCollisions(_sepEntitiesActive, { minCenterDist: 0.90, softFactor: 0.28, iterations: 3, pitch: PITCH_PHYSICS });
  for (let i = 0; i < sepCount; i++) {
    const se = _sepEntitiesActive[i];
    const cur = se.entry.char.getPosition(tmp1);
    const dx = se.x - cur.x;
    const dz = se.z - cur.z;
    if (Math.abs(dx) > 1e-5 || Math.abs(dz) > 1e-5) {
      se.entry.char.object.position.x += dx;
      se.entry.char.object.position.z += dz;
      if (se.isKeeper && se.entry.gkState) {
        se.entry.gkState.x = se.x;
        se.entry.gkState.z = se.z;
        se.entry.gkState.vx = se.vx;
        se.entry.gkState.vz = se.vz;
      } else {
        se.entry.kinVel.x = se.vx;
        se.entry.kinVel.z = se.vz;
      }
      se.entry.char.object.updateMatrixWorld(true);
    }
  }

  // V7 Immediate Frame-0 Hyper Jump Lift Curve (zero 160ms dead delay!):
  // Normal Space: crisp athletic hop (+0.68 m); Shift+Space: soaring anti-gravity leap (+2.65 m, >3.8x higher!)
  if (state.jumpArcActive && state.jumpArcOwnerId) {
    const jumper = rosterById.get(state.jumpArcOwnerId);
    const jSeq = jumper?.char?.controller?.action?.name;
    state.jumpArcTime += dt;
    const dur = getJumpDuration(state.jumpArcPowered);
    const lift = computeJumpLift(state.jumpArcTime, state.jumpArcPowered);
    if (jumper && state.jumpArcTime < dur) {
      state.jumpExtraY = lift;
      jumper.char.object.position.y = lift;
      if (jumper.rig?.groundRing) jumper.rig.groundRing.position.y = 0.026 - lift;
      if (jumper.rig?.activeRing) jumper.rig.activeRing.position.y = 0.03 - lift;
    } else if (jumper) {
      state.jumpExtraY = 0;
      jumper.char.object.position.y = 0;
      if (jumper.rig?.groundRing) jumper.rig.groundRing.position.y = 0.026;
      if (jumper.rig?.activeRing) jumper.rig.activeRing.position.y = 0.03;
      if (state.jumpArcTime >= dur || (state.jumpArcTime > 0.35 && jSeq !== 'hyper_jump')) {
        state.jumpArcActive = false;
      }
    }
  }

  // Animation-aligned footstep audio strictly locked to SOMA stance-foot ground-plant crossings!
  // Zero footsteps while standing/airborne; crisp 1:1 cadence matched to actual left/right boot strikes!
  if (activeChar.ready) {
    const lf = activeChar.jointPosition('LeftFoot', tmp4);
    const rf = activeChar.jointPosition('RightFoot', tmp5);
    const curLFY = lf ? lf.y : 0.2;
    const curRFY = rf ? rf.y : 0.2;
    const groundedMoving = activeGroundSpd > 2.8 && !activeChar.controller?.busy && state.jumpExtraY < 0.08;
    const plantThresh = 0.155;
    if (groundedMoving) {
      const intensity = state.powerActive ? 0.85 : Math.min(0.70, 0.30 + activeGroundSpd * 0.06);
      if (prevLeftFootY > plantThresh && curLFY <= plantThresh && state.elapsed - lastLeftStepAt > 0.36) {
        lastLeftStepAt = state.elapsed;
        state.lastStepAt = state.elapsed;
        audio.playStep(intensity);
        if (state.powerActive) spawnCleatSplashBurst(lf, getWorldFacing(active, tmp3));
      } else if (prevRightFootY > plantThresh && curRFY <= plantThresh && state.elapsed - lastRightStepAt > 0.36) {
        lastRightStepAt = state.elapsed;
        state.lastStepAt = state.elapsed;
        audio.playStep(intensity);
        if (state.powerActive) spawnCleatSplashBurst(rf, getWorldFacing(active, tmp3));
      }
    }
    prevLeftFootY = curLFY;
    prevRightFootY = curRFY;
  }

  updatePossessionAndDribble(dt);
  const substeps = Math.max(1, Math.ceil(dt / (1 / 120)));
  for (let i = 0; i < substeps; i++) stepBallPhysics(dt / substeps);

  const bestPassMate = pickPassTarget(active);
  state.passTargetId = bestPassMate?.id ?? null;

  const pWorld = activeChar.getPosition(tmp1);
  const hipsPos = activeChar.ready ? activeChar.jointPosition('Hips', tmp2) : pWorld;
  const jumping = activeChar.controller?.action?.name === 'hyper_jump';

  for (const entry of roster) {
    const isAct = entry.id === state.activeId;
    const isPassTgt = entry.id === state.passTargetId && state.carrierId === state.activeId;
    const hasBall = state.carrierId === entry.id;
    if (typeof entry.rig.setSelectionVisual === 'function') {
      _selVisOpts.active = isAct;
      _selVisOpts.passTarget = isPassTgt;
      _selVisOpts.hasBall = hasBall;
      _selVisOpts.timeSec = state.elapsed;
      entry.rig.setSelectionVisual(_selVisOpts);
    }
    // Suppress active player's orbiting torus flux aura in First-Person [V] so it never slices across the FPS lens!
    const showFlux =
      (isAct && !state.firstPersonView && (state.powerActive || (jumping && state.gravityFieldActive))) ||
      (!isAct && !!entry.npcBoostActive);
    entry.rig.setFluxVisual(showFlux, isAct ? state.energy / 100 : (entry.npcEnergy ?? 100) / 100, state.elapsed);
  }

  // Restrained Artificial Gravity Field VFX on ball + tether
  if (ball.gravityFieldStrength > 0.08) {
    gravityRing.visible = true;
    gravityRing.material.opacity = 0.52 * ball.gravityFieldStrength;
    gravityRing.rotation.x = state.elapsed * 3.4;
    gravityRing.rotation.y = state.elapsed * 2.2;
    gravityTether.visible = !state.firstPersonView;
    const posAttr = gravityTether.geometry.attributes.position;
    posAttr.setXYZ(0, pWorld.x, (hipsPos?.y ?? 1.0), pWorld.z);
    posAttr.setXYZ(1, ball.position.x, ball.position.y, ball.position.z);
    posAttr.needsUpdate = true;
  } else {
    gravityRing.visible = false;
    gravityTether.visible = false;
  }

  // V26 Shared Continuous VFX Pipeline (identical in local 3v3 & live multiplayer, zero-alloc!)
  _contVfxOpts.active = active;
  _contVfxOpts.heroPreset = heroPreset;
  _contVfxOpts.pWorld = pWorld;
  _contVfxOpts.hipsPos = hipsPos;
  _contVfxOpts.activeGroundSpd = activeGroundSpd;
  _contVfxOpts.activeMovingNow = activeMovingNow;
  _contVfxOpts.jumping = jumping;
  const { hipsHeightNow, facingNow } = updateContinuousVfx(dt, _contVfxOpts);

  // ---- V16 Solo Interactive Tutorial Live Milestone Tracker ----
  if (state.mode === 'tutorial' && tutorial.active) {
    const dribbleStepDist = state.carrierId === active.id ? activeGroundSpd * dt : 0;
    const isFluxJumping = (state.jumpArcActive && state.jumpArcPowered) || (jumping && state.powerActive);
    const tutEv = advanceTutorialState(tutorial, {
      dt,
      dribbleStepDistM: dribbleStepDist,
      powerBoosting: state.powerActive && activeGroundSpd > 1.5,
      fluxJumping: isFluxJumping,
      shotEvent: tutorialShotSignal,
      goalEvent: tutorialGoalSignal,
      cameraEvent: tutorialCameraSignal,
    });
    tutorialShotSignal = false;
    tutorialGoalSignal = false;
    tutorialCameraSignal = false;

    if (tutEv.advanced) {
      audio.playKick(false, true);
      fluxVfx.spawnGroundDecal(pWorld, {
        kind: 'shockwave',
        colorA: '#5effb4',
        colorB: getSelectedCharacter().accentColor,
        startScale: 0.7,
        endScale: 3.0,
        life: 0.45,
      });
      if (tutEv.completedNow) {
        writeTutorialCompleted(true);
        audio.playGoal();
        fluxVfx.spawnToonElectricExplosion(pWorld, {
          colors: getSelectedCharacter().explosionColors,
          scale: 1.25,
          shake: 0.18,
        });
        showToast('TRAINING COMPLETE!', '#5effb4');
        tutorial.autoMatchCountdown = 6.0;
      } else {
        showToast(`STEP COMPLETE · ${TUTORIAL_STEPS[tutorial.stepIndex].title.toUpperCase()}`, '#5effb4');
      }
    }

    // Auto-respawn a fresh ball near the striker during tutorial if missed and stopped far away
    if (!tutorial.completed && state.carrierId !== active.id) {
      const bDist = Math.hypot(ball.position.x - pWorld.x, ball.position.z - pWorld.z);
      if (bDist > 9.0 && ball.velocity.length() < 1.2) {
        tutorial.ballRespawnTimer += dt;
        if (tutorial.ballRespawnTimer >= 1.6) {
          tutorial.ballRespawnTimer = 0;
          ball.position.set(
            Math.max(-halfW + 1.5, Math.min(halfW - 1.5, pWorld.x + facingNow.x * 2.0)),
            ball.r,
            Math.max(-halfL + 3.0, Math.min(halfL - 2.0, pWorld.z + facingNow.z * 2.0)),
          );
          ball.velocity.set(0, 0, 0);
          ball.possessionLockTimer = 0;
          showToast('FRESH BALL READY', getSelectedCharacter().accentColor);
        }
      } else {
        tutorial.ballRespawnTimer = 0;
      }
    }

    if (tutorial.completed && tutorial.autoMatchCountdown > 0) {
      tutorial.autoMatchCountdown -= dt;
      if (tutorial.autoMatchCountdown <= 0) {
        skipToMatch();
      }
    }
    syncTutorialHud();
  }

  // V28 Sync POV & 3P Dual-Hand Glowing Spell Orb + Zane Overdrive Golden Lightning Aura!
  const localCastBlend = computeUltCastBlend(state.ultCastTimer);
  const locLh = localCastBlend > 0.02 ? getAvatarBoneWorldPos(active, 'LeftHand', tmpLH) : null;
  const locRh = localCastBlend > 0.02 ? getAvatarBoneWorldPos(active, 'RightHand', tmpRH) : null;
  _handOrbOpts.active = localCastBlend > 0.02;
  _handOrbOpts.heroId = state.ultCastHero || getSelectedCharacter().id;
  _handOrbOpts.leftHandPos = locLh;
  _handOrbOpts.rightHandPos = locRh;
  _handOrbOpts.fallbackPos = tmp3.set(pWorld.x, pWorld.y + 1.35, pWorld.z);
  _handOrbOpts.blend = localCastBlend;
  _handOrbOpts.camera = camera;
  _handOrbOpts.firstPersonView = state.firstPersonView;
  fluxVfx.updateHandSpellOrb(_handOrbOpts);
  if ((state.overdriveTimer || 0) > 0 && getSelectedCharacter().id === 'zane' && Math.floor(state.elapsed * 10) !== active._odBoltStep) {
    active._odBoltStep = Math.floor(state.elapsed * 10);
    const ang = state.elapsed * 7.5;
    fluxVfx.spawnLightningBolt(
      tmp3.set(pWorld.x + Math.cos(ang) * 0.45, 1.55, pWorld.z + Math.sin(ang) * 0.45),
      tmp4.set(pWorld.x - Math.cos(ang) * 0.55, 0.12, pWorld.z - Math.sin(ang) * 0.55),
      { color: '#ffd84d', life: 0.14, width: 0.042 },
    );
  }

  // Update all zero-alloc shader VFX pools (with FPS eye-plane suppression & camera shake!)
  _vfxUpdateOpts.firstPersonView = state.firstPersonView;
  _vfxUpdateOpts.activeId = state.activeId;
  fluxVfx.update(dt, camera, _vfxUpdateOpts);

  // 2. Touchdown landing impact decal & audio (zero floating polygon strips!)
  const isAirborneNow = jumping || state.jumpExtraY > 0.12 || hipsHeightNow > 1.24;
  if (isAirborneNow) {
    wasActiveAirborne = true;
    activeMaxAirY = Math.max(activeMaxAirY, hipsHeightNow);
  } else if (wasActiveAirborne && hipsHeightNow <= 1.14) {
    spawnLandingImpactVfx(pWorld, activeMaxAirY > 1.42 || state.powerActive);
    audio.playStep(1.0);
    wasActiveAirborne = false;
    activeMaxAirY = 0;
  }

  // Animate V7 layered kick arcs
  for (let i = kickArcs.length - 1; i >= 0; i--) {
    const ka = kickArcs[i];
    ka.age += dt;
    const t = ka.age / ka.duration;
    if (t >= 1) {
      scene.remove(ka.group);
      ka.outerMat.dispose();
      ka.innerMat.dispose();
      kickArcs.splice(i, 1);
    } else {
      ka.group.position.addScaledVector(ka.vel, dt);
      ka.group.scale.setScalar(0.65 + t * ka.maxScale);
      ka.outerMat.opacity = (1 - t) * 0.85;
      ka.innerMat.opacity = (1 - t) * 0.92;
    }
  }

  // Animate V7 localized goal explosion bursts
  for (let i = goalBursts.length - 1; i >= 0; i--) {
    const gb = goalBursts[i];
    gb.age += dt;
    const t = gb.age / gb.duration;
    if (t >= 1) {
      scene.remove(gb.root);
      for (const m of gb.mats) m.dispose();
      goalBursts.splice(i, 1);
    } else {
      const ease = 1 - Math.pow(1 - t, 3);
      gb.core.scale.setScalar(0.8 + ease * 4.2);
      gb.mats[0].opacity = (1 - t) * 0.88;
      gb.rings.forEach((r, idx) => {
        r.scale.setScalar(0.8 + ease * (5.2 + idx * 1.8));
        r.rotation.z += dt * (idx === 0 ? 2.6 : -2.2);
        gb.mats[1 + idx].opacity = (1 - t) * 0.84;
      });
      for (const sh of gb.shards) {
        sh.mesh.position.addScaledVector(sh.dir, sh.speed * dt * (1 - t * 0.6));
        sh.mesh.scale.set(1 - t * 0.6, 1 + t * 1.2, 1 - t * 0.6);
      }
      for (let m = 3; m < gb.mats.length; m++) {
        gb.mats[m].opacity = (1 - t) * 0.85;
      }
      gb.light.intensity = (1 - t) * 18.0;
    }
  }

  if (clickMarkerAlpha > 0) {
    clickMarkerAlpha = Math.max(0, clickMarkerAlpha - dt * 1.6);
    clickMarker.material.opacity = clickMarkerAlpha * 0.7;
    clickMarker.scale.setScalar(1 + (1 - clickMarkerAlpha) * 0.5);
  }

  stadium.update(state.elapsed, camera);
};

const _hudCache = {
  els: null,
  txt: Object.create(null),
  w: Object.create(null),
  cls: Object.create(null),
  col: Object.create(null),
  prop: Object.create(null),
  title: Object.create(null),
};
const _getHudEls = () => {
  if (!_hudCache.els) {
    _hudCache.els = {
      autoChaseTag: $('auto-chase-tag'),
      teamBanner: $('team-banner-pill'),
      sbBlue: document.querySelector('#scoreboard .team-pill.blue'),
      sbRival: document.querySelector('#scoreboard .team-pill.rival'),
      timerEl: $('match-timer'),
      fluxFill: $('flux-fill'),
      fluxPctLbl: $('flux-pct-label'),
      ultFill: $('ult-fill'),
      ultPctLbl: $('ult-pct-label'),
      ultBarLbl: $('ult-bar-label'),
      ultDeskBtn: $('btn-ult-desktop'),
      ultAbilityLbl: $('ult-ability-lbl'),
      ultDeskPct: $('ult-desktop-pct'),
      touchUltBtn: $('touch-ult'),
      touchUltName: $('touch-ult-name'),
      touchUltPct: $('touch-ult-pct'),
      hexBtnFlux: $('hex-btn-flux'),
      hexBtnSkill1: $('hex-btn-skill1'),
      hexBtnSkill2: $('hex-btn-skill2'),
      skill1CdEl: $('skill1-cd'),
      skill2CdEl: $('skill2-cd'),
      skill1Lbl: $('skill1-lbl'),
      skill2Lbl: $('skill2-lbl'),
      touchSkill1: $('touch-skill1'),
      touchSkill2: $('touch-skill2'),
      touchSkill1Lbl: $('touch-skill1-lbl'),
      touchSkill2Lbl: $('touch-skill2-lbl'),
      hudLvBadge: $('hud-lv-badge'),
      hudXpFill: $('hud-xp-fill'),
      hudXpText: $('hud-xp-text'),
      mobileLvBadge: $('mobile-lv-badge'),
      mobileXpFill: $('mobile-xp-fill'),
      mobileEnergyFill: $('mobile-energy-fill'),
      mobileFluxPct: $('mobile-mini-flux-pct'),
      mobileMiniName: $('mobile-mini-name'),
      tShoot: $('touch-shoot'),
      tPass: $('touch-pass'),
      shotWrap: $('shot-wrap'),
      shotFill: $('shot-fill'),
      numBadge: $('player-num-badge'),
      activeLbl: $('active-player-label'),
      possLbl: $('possession-label'),
      modePill: $('state-pill'),
    };
  }
  return _hudCache.els;
};
const _hudSetText = (k, el, val) => {
  if (!el || _hudCache.txt[k] === val) return;
  _hudCache.txt[k] = val;
  el.textContent = val;
};
const _hudSetWidth = (k, el, val) => {
  if (!el || _hudCache.w[k] === val) return;
  _hudCache.w[k] = val;
  el.style.width = val;
};
const _hudSetClass = (k, el, cls, on) => {
  const b = !!on;
  if (!el || _hudCache.cls[k] === b) return;
  _hudCache.cls[k] = b;
  el.classList.toggle(cls, b);
};

const render = (dt) => {
  if (dt > 0.0005) {
    fpsSamples += 1;
    fpsAccum += dt;
    if (fpsAccum >= 0.5) {
      state.measuredFps = Number((fpsSamples / fpsAccum).toFixed(1));
      fpsSamples = 0;
      fpsAccum = 0;
    }
  }

  const active = getActiveAvatar();
  const activeChar = active.char;
  activeChar.getPosition(focusPos);
  const hipsPos = activeChar.ready ? activeChar.jointPosition('Hips', tmp2) : null;
  const hipsY = hipsPos?.y ?? 1.0;

  if (!window.__holdCamera) {
    const preset = CAMERA_MODES[state.cameraMode];
    if (state.pickerOpen) {
      // Heroic Start Character Picker showcase framing: hero stands cleanly above the 3 cards!
      camBankRad = 0;
      camera.up.set(0, 1, 0);
      desiredCamPos.set(0, 1.72, 5.55);
      desiredTargetPos.set(0, 0.72, 2.0);
      camera.position.lerp(desiredCamPos, 1 - Math.exp(-dt * 8.0));
      controls.target.lerp(desiredTargetPos, 1 - Math.exp(-dt * 8.0));
    } else if (state.firstPersonView) {
      // First-Person [V]: keep active player's body, arms, hands, legs & boots VISIBLE;
      // hide ONLY Head/Neck bones so hands, legs, and ball are ALWAYS framed with zero face clip!
      for (const entry of roster) {
        const isAct = entry.id === state.activeId;
        if (entry.rig?.model) entry.rig.model.visible = true;
        // A portrait screen is too narrow for first-person hands this close: they are cut cleanly there.
        entry.rig?.setFirstPersonHeadHidden?.(isAct, isAct && camera.aspect < 0.8);
        if (isAct && entry.rig?.activeChevron) entry.rig.activeChevron.visible = false;
        if (isAct && entry.rig?.fluxGroup) entry.rig.fluxGroup.visible = false;
      }
      // Steady eye: damped root position at fixed eye height, damped view yaw, no bob, sway or roll (zero-alloc).
      if (!pov.eye || pov.eye.distanceTo(focusPos) > 4) {
        if (!pov.eye) pov.eye = _povEyeScratch;
        pov.eye.copy(focusPos);
        pov.viewYaw = fpLookYaw;
      }
      // The eye rides the body rigidly: the arms hang from the body, so any lag here slid them around the view.
      pov.eye.x = focusPos.x;
      pov.eye.z = focusPos.z;
      // The view turns with the body (the look yaw is already eased by the turn acceleration), so the hands
      // never slide sideways out of the view while turning.
      pov.viewYaw = fpLookYaw;
      pov.lift += ((state.jumpExtraY || 0) - pov.lift) * (1 - Math.exp(-dt * 10));
      camYaw = pov.viewYaw;
      camSmoothBack.set(-Math.sin(pov.viewYaw), 0, -Math.cos(pov.viewYaw));
      const activeSpdFps = Math.hypot(active.kinVel.x, active.kinVel.z);
      const targetFpFov = state.powerActive && activeSpdFps > 3.5 ? FIRST_PERSON_SPRINT_FOV : state.firstPersonFov;
      if (Math.abs(camera.fov - targetFpFov) > 0.05) {
        camera.fov += (targetFpFov - camera.fov) * (1 - Math.exp(-dt * 6.0));
        camera.updateProjectionMatrix();
      }
      state.fpCamFov = Number(camera.fov.toFixed(2));
      state.fpCamBobY = 0;
      state.fpCamSwayX = 0;
      state.fpCamRollDeg = 0;
      camBankRad = 0;
      camera.up.set(0, 1, 0);
      const fx = Math.sin(pov.viewYaw);
      const fz = Math.cos(pov.viewYaw);
      const eyeY = POV.eyeHeight + pov.lift;
      desiredCamPos.set(pov.eye.x + fx * POV.eyeForward, eyeY, pov.eye.z + fz * POV.eyeForward);
      const pr = Math.max(FIRST_PERSON_PITCH_MIN_RAD, Math.min(FIRST_PERSON_PITCH_MAX_RAD, fpPitchRad));
      desiredTargetPos.set(
        desiredCamPos.x + fx * 8 * Math.cos(pr),
        eyeY + 8 * Math.sin(pr),
        desiredCamPos.z + fz * 8 * Math.cos(pr),
      );
      camera.position.copy(desiredCamPos).add(fluxVfx.shake.offset);
      controls.target.copy(desiredTargetPos).add(fluxVfx.shake.offset);
    } else if (preset.mode === 'chase') {
      // V31 TRUE GTA V BEHIND-THE-BACK CAMERA (Zero-Spiral, Zero-Headache!):
      // - Always smoothly follows behind player's back (followRate=6.2, maxStep=4.2*dt) in BOTH live MP & local 3v3!
      // - Zero-spiral key-latched inputBasisYaw + 1.0s mouse-look override (fpMouseOverrideTimer)
      // - 100% Flat locked horizon (camBankRad = 0, camera.up = (0,1,0)), steady 54 deg FOV (ZERO tilt or FOV pump!)
      for (const entry of roster) {
        if (entry.rig?.model) entry.rig.model.visible = true;
        entry.rig?.setFirstPersonHeadHidden?.(false);
      }
      fpMouseOverrideTimer = Math.max(0, fpMouseOverrideTimer - dt);
      const activeSpd = Math.hypot(active.kinVel.x, active.kinVel.z);
      const camAxes = getRawControlAxes();
      const steeringNow = Math.abs(camAxes.throttle) > 0.05 || Math.abs(camAxes.turn) > 0.05 || state.chasePressHeld;
      if (fpMouseOverrideTimer <= 0 && activeSpd > 0.6 && steeringNow && !state.pauseMenuOpen) {
        // Turn toward where the player runs, softly; never swing round when the player runs toward the camera.
        const runYaw = Math.atan2(active.kinVel.x, active.kinVel.z);
        const yawDiff = wrapAngle(runYaw - camYaw);
        if (Math.abs(yawDiff) < CHASE_CAM.noSwingAngle) {
          const step = yawDiff * (1 - Math.exp(-dt * CHASE_CAM.turnRate));
          const maxStep = CHASE_CAM.maxTurnSpeed * dt;
          camYaw = wrapAngle(camYaw + Math.max(-maxStep, Math.min(maxStep, step)));
          fpLookYaw = camYaw;
        }
      }
      _chaseCamOpts.focus = focusPos;
      _chaseCamOpts.yaw = camYaw;
      _chaseCamOpts.hipsY = hipsY;
      _chaseCamOpts.sprinting = state.powerActive && activeSpd > 4.0;
      _chaseCamOpts.ballPos = ball.position;
      chaseCam.update(dt, _chaseCamOpts);

      camSmoothBack.set(-Math.sin(chaseCam.viewYaw), 0, -Math.cos(chaseCam.viewYaw));
      camBankRad = 0;
      camera.up.set(0, 1, 0);

      if (Math.abs(camera.fov - state.thirdPersonFov) > 0.05) {
        camera.fov += (state.thirdPersonFov - camera.fov) * (1 - Math.exp(-dt * 10.0));
        camera.updateProjectionMatrix();
      }

      camera.position.copy(chaseCam.position).add(fluxVfx.shake.offset);
      controls.target.copy(chaseCam.target).add(fluxVfx.shake.offset);
    } else {
      for (const entry of roster) {
        if (entry.rig?.model) entry.rig.model.visible = true;
        entry.rig?.setFirstPersonHeadHidden?.(false);
      }
      camBankRad = 0;
      camera.up.set(0, 1, 0);
      // Frame BOTH player and ball cleanly in Broadcast & Orbital views (gentle 25% ball bias, capped at 5.5m, zero-alloc)
      let fbx = (ball.position.x - focusPos.x) * 0.25;
      let fbz = (ball.position.z - focusPos.z) * 0.25;
      const fbMag = Math.hypot(fbx, fbz);
      if (fbMag > 5.5) {
        fbx = (fbx / fbMag) * 5.5;
        fbz = (fbz / fbMag) * 5.5;
      }
      focusPos.x += fbx;
      focusPos.z += fbz;
      focusPos.y = Math.max(1.45, hipsY + 0.45 + Math.min(1.6, Math.max(0, ball.position.y - 1.5) * 0.28));
      _followDelta.subVectors(focusPos, controls.target).multiplyScalar(1 - Math.exp(-dt * preset.lerp));
      if (fixedCam.scale < 1) {
        // Restore the full view offset that the pitch bounds shortened last frame, so the angle never sticks.
        const off = tmp4.subVectors(camera.position, controls.target).divideScalar(fixedCam.scale);
        camera.position.copy(controls.target).add(off);
      }
      fixedCam.scale = 1;
      controls.target.add(_followDelta);
      camera.position.add(_followDelta);
    }
  }

  // V30 Overhead Team Nameplates & Diamond Indicators:
  // Always visible in Behind-Back 3P (dCam > 1.2 so you see your own username cleanly!), hidden in POV & Picker!
  const localUserForBadges = mpClient.getLocalUserName('');
  for (const entry of roster) {
    const hideSelfPov = state.firstPersonView && entry.id === state.activeId;
    if (entry.rig?.overheadGroup) {
      entry.rig.overheadGroup.visible = !state.pickerOpen && !hideSelfPov;
    }
    if (!mpClient.connected) {
      const isSelfLocal = entry.id === state.activeId;
      const localName = isSelfLocal ? (localUserForBadges || getSelectedCharacter().name) : '';
      entry.rig?.setBadgeLabel?.(
        formatTeamBadgeLabel(entry.team, localName, isSelfLocal, entry.role),
        getTeamColor(entry.team),
      );
    }
    if (entry.rig?.badgeSprite) {
      if (state.pickerOpen || hideSelfPov) {
        entry.rig.badgeSprite.visible = false;
      } else {
        const p = entry.char.getPosition(tmp4);
        const dCam = Math.hypot(camera.position.x - p.x, camera.position.z - p.z);
        entry.rig.badgeSprite.visible = dCam > 1.2;
      }
      entry.rig.badgeSprite.visible = false;
      if (entry.rig.teamDiamond) entry.rig.teamDiamond.visible = false;
      if (isMobileHud() && entry.id === state.activeId && entry.rig.activeChevron) entry.rig.activeChevron.visible = false;
    }
  }

  syncPovBallArrow();
  syncShotPowerBar();

  // V28 OrbitControls ONLY enabled in Orbital Sky mode 3 (disabled in Behind-Back 3P mode 0, POV mode 1, Broadcast mode 2!)
  const useOrbitControls = !state.pickerOpen && state.cameraMode === 3;
  controls.enabled = useOrbitControls;
  if (!window.__holdCamera) {
    if (state.pickerOpen) {
      camera.lookAt(controls.target);
    } else if (state.firstPersonView) {
      const maxPovX = halfW - 0.12;
      const maxPovZ = halfL - 0.12;
      camera.position.x = Math.max(-maxPovX, Math.min(maxPovX, camera.position.x));
      camera.position.z = Math.max(-maxPovZ, Math.min(maxPovZ, camera.position.z));
      camera.lookAt(tmp1.copy(desiredTargetPos).add(fluxVfx.shake.offset));
    } else {
      if (CAMERA_MODES[state.cameraMode].mode !== 'chase') {
        fixedCam.scale = keepFixedCameraInBounds(camera.position, controls.target, halfW - 1.2, halfL - 1.2);
      }
      camera.position.y = Math.max(0.35, Math.min(18.0, camera.position.y));
      if (!useOrbitControls) {
        camera.lookAt(controls.target);
      }
    }
  }

  sunLight.position.set(controls.target.x + 18, 22, controls.target.z + 16);
  sunLight.target.position.copy(controls.target);
  if (useOrbitControls) {
    controls.update();
  }
  stadium.update(state.elapsed, camera);
  const hud = _getHudEls();
  _hudSetClass('ac_vis', hud.autoChaseTag, 'visible', !!state.autoChasing && state.mode === 'match' && !state.pickerOpen);

  // Screen-space-accurate Team Direction Pill (updates dynamically across 3P, Broadcast, Orbital & POV!)
  const myActiveTeam = mpClient.connected && (mpClient.team === 'rival' || mpClient.team === 'blue')
    ? mpClient.team
    : (active?.team || 'blue');
  if (hud.teamBanner) {
    const showBanner = state.mode === 'match' && !state.pickerOpen;
    _hudSetClass('tb_vis', hud.teamBanner, 'visible', showBanner);
    const bannerKey = showBanner ? myActiveTeam : null;
    if (bannerKey !== mobileTeamBanner.key) {
      mobileTeamBanner.key = bannerKey;
      mobileTeamBanner.shownAt = performance.now();
    }
    _hudSetClass(
      'tb_fade',
      hud.teamBanner,
      'hud-faded',
      showBanner && isMobileHud() && performance.now() - mobileTeamBanner.shownAt > MOBILE_TEAM_BANNER_MS,
    );
    _hudSetClass('tb_blue', hud.teamBanner, 'is-blue', myActiveTeam === 'blue');
    _hudSetClass('tb_rival', hud.teamBanner, 'is-rival', myActiveTeam === 'rival');

    // Project target attack axis (Blue -> -Z, Rival -> +Z) into camera horizontal forward (screen up) & right
    camera.getWorldDirection(_bannerCamFwd);
    const fLen = Math.hypot(_bannerCamFwd.x, _bannerCamFwd.z) || 1;
    const cfx = _bannerCamFwd.x / fLen;
    const cfz = _bannerCamFwd.z / fLen;
    // Right-handed horizontal camera right = forward x (0,1,0) = (-cfz, 0, cfx)
    const crz = cfx;
    const attackZ = myActiveTeam === 'rival' ? 1 : -1;
    const dotUp = cfz * attackZ;
    const dotRight = crz * attackZ;
    const absUp = Math.abs(dotUp);
    const absRight = Math.abs(dotRight);
    // Hysteresis prevents diagonal flicker while accurately matching left-to-right Broadcast & rotated views
    let dirCode = _hudCache.txt._bannerDir ?? 0; // 0=UP, 1=DOWN, 2=RIGHT, 3=LEFT
    const curHoriz = dirCode === 2 || dirCode === 3;
    const wantHoriz = curHoriz ? absRight + 0.14 >= absUp : absRight > absUp + 0.14;
    if (wantHoriz) {
      dirCode = dotRight >= 0 ? 2 : 3;
    } else {
      dirCode = dotUp >= 0 ? 0 : 1;
    }
    _hudCache.txt._bannerDir = dirCode;
    let bannerStr;
    if (myActiveTeam === 'rival') {
      bannerStr =
        dirCode === 2 ? 'YOUR TEAM: RIVAL · ATTACK RIGHT →'
        : dirCode === 3 ? 'YOUR TEAM: RIVAL · ATTACK LEFT ←'
        : dirCode === 0 ? 'YOUR TEAM: RIVAL · ATTACK UP ↑'
        : 'YOUR TEAM: RIVAL · ATTACK DOWN ↓';
    } else {
      bannerStr =
        dirCode === 2 ? 'YOUR TEAM: BLUE · ATTACK RIGHT →'
        : dirCode === 3 ? 'YOUR TEAM: BLUE · ATTACK LEFT ←'
        : dirCode === 0 ? 'YOUR TEAM: BLUE · ATTACK UP ↑'
        : 'YOUR TEAM: BLUE · ATTACK DOWN ↓';
    }
    _hudSetText('tb_txt', hud.teamBanner, bannerStr);
  }
  _hudSetClass('sb_blue', hud.sbBlue, 'is-mine', state.mode === 'match' && !state.pickerOpen && myActiveTeam === 'blue');
  _hudSetClass('sb_rival', hud.sbRival, 'is-mine', state.mode === 'match' && !state.pickerOpen && myActiveTeam === 'rival');

  if (hud.timerEl) {
    const sec = state.mode === 'match' && !state.pickerOpen ? Math.max(0, Math.floor(state.matchElapsed)) : 0;
    if (_hudCache.txt._timerSec !== sec) {
      _hudCache.txt._timerSec = sec;
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      hud.timerEl.textContent = `${mm}:${ss}`;
    }
  }

  // Digit-gated HUD updates: only format strings & write DOM when displayed integer/state actually changes (zero GC!)
  const energyPct = Math.round(state.energy);
  if (_hudCache.txt._energyPct !== energyPct) {
    _hudCache.txt._energyPct = energyPct;
    const energyPctStr = `${energyPct}%`;
    _hudSetWidth('flux_w', hud.fluxFill, energyPctStr);
    _hudSetText('flux_lbl', hud.fluxPctLbl, energyPctStr);
    _hudSetWidth('mob_en_w', hud.mobileEnergyFill, energyPctStr);
    _hudSetText('mob_fl_pct', hud.mobileFluxPct, energyPctStr);
  }
  _hudSetClass('flux_act', hud.fluxFill, 'active', state.powerActive);
  _hudSetClass('hex_flux', hud.hexBtnFlux, 'active', state.powerActive);

  const ultPct = Math.round(state.ultCharge || 0);
  const ultReady = ultPct >= 100;
  if (_hudCache.txt._ultPct !== ultPct) {
    _hudCache.txt._ultPct = ultPct;
    const ultPctStr = `${ultPct}%`;
    const ultReadyStr = ultReady ? 'READY' : ultPctStr;
    _hudSetWidth('ult_w', hud.ultFill, ultPctStr);
    _hudSetText('ult_lbl', hud.ultPctLbl, ultReady ? 'READY!' : ultPctStr);
    if (hud.ultDeskBtn) {
      const ultPctRaw = String(ultPct);
      _hudCache.prop.ultPct = ultPctRaw;
      hud.ultDeskBtn.style.setProperty('--ult-pct', ultPctRaw);
    }
    _hudSetText('ult_dp', hud.ultDeskPct, ultReadyStr);
    _hudSetText('t_ult_pct', hud.touchUltPct, ultReadyStr);
  }
  _hudSetClass('ult_rdy', hud.ultFill, 'ready', ultReady);
  _hudSetClass('ult_desk_rdy', hud.ultDeskBtn, 'ready', ultReady);
  _hudSetClass('t_ult_rdy', hud.touchUltBtn, 'ready', ultReady);

  const selChar = getSelectedCharacter();
  const ultKeyCode = keybinds.get('ult');
  if (_hudCache.txt._ultHeroId !== selChar.id || _hudCache.txt._ultKeyCode !== ultKeyCode) {
    _hudCache.txt._ultHeroId = selChar.id;
    _hudCache.txt._ultKeyCode = ultKeyCode;
    const activeUltMeta = getHeroUltMeta(selChar.id);
    const ultKeyLabel = formatKeyCode(ultKeyCode);
    const ultFullLbl = `${activeUltMeta.hudLabel} [${ultKeyLabel}]`;
    _hudSetText('ult_bar', hud.ultBarLbl, ultFullLbl);
    if (hud.ultDeskBtn) {
      _hudCache.title.ultDesk = ultFullLbl;
      hud.ultDeskBtn.title = ultFullLbl;
    }
    _hudSetText('ult_ab', hud.ultAbilityLbl, ultFullLbl);
    const spaceIdx = activeUltMeta.hudLabel.indexOf(' ');
    _hudSetText('t_ult_nm', hud.touchUltName, spaceIdx > 0 ? activeUltMeta.hudLabel.slice(0, spaceIdx) : activeUltMeta.hudLabel);
  }

  // Digit-gated Hero Tactical Skills [F]/[R] & Lv/XP HUD updates (ZERO per-frame string/DOM churn!)
  const sk1Def = selChar.skills?.[0];
  const sk2Def = selChar.skills?.[1];
  const sk1Sec = state.skill1Cd > 0.05 ? Math.ceil(state.skill1Cd) : 0;
  const sk2Locked = (state.playerLevel || 1) < 2;
  const sk2Sec = !sk2Locked && state.skill2Cd > 0.05 ? Math.ceil(state.skill2Cd) : 0;
  if (_hudCache.txt._skHeroId !== selChar.id) {
    _hudCache.txt._skHeroId = selChar.id;
    const sk1Accent = sk1Def?.colorA || selChar.accentColor || '#38ebff';
    const sk2Accent = sk2Def?.colorA || selChar.accentColor || '#38ebff';
    if (hud.hexBtnSkill1) hud.hexBtnSkill1.style.setProperty('--skill-accent', sk1Accent);
    if (hud.hexBtnSkill2) hud.hexBtnSkill2.style.setProperty('--skill-accent', sk2Accent);
    if (hud.touchSkill1) hud.touchSkill1.style.setProperty('--skill-accent', sk1Accent);
    if (hud.touchSkill2) hud.touchSkill2.style.setProperty('--skill-accent', sk2Accent);
    _hudSetText('sk1_lbl', hud.skill1Lbl, sk1Def?.shortLabel || 'SKILL 1');
    _hudSetText('sk2_lbl', hud.skill2Lbl, sk2Def?.shortLabel || 'SKILL 2');
    // Force mobile label refresh on hero swap
    _hudCache.txt._sk1Sec = -1;
    _hudCache.txt._sk2Key = '';
  }
  if (_hudCache.txt._sk1Sec !== sk1Sec) {
    _hudCache.txt._sk1Sec = sk1Sec;
    const onCd = sk1Sec > 0;
    _hudSetClass('sk1_cd', hud.hexBtnSkill1, 'on-cd', onCd);
    _hudSetClass('tsk1_cd', hud.touchSkill1, 'on-cd', onCd);
    const cdTxt = onCd ? `${sk1Sec}S` : '';
    _hudSetText('sk1_cd_t', hud.skill1CdEl, cdTxt);
    _hudSetText('tsk1_t', hud.touchSkill1Lbl, onCd ? `${sk1Def?.shortLabel || 'S1'} ${sk1Sec}S` : (sk1Def?.shortLabel || 'SKILL 1'));
  }
  const sk1Pct = state.skill1Cd > 0.05 ? Math.min(100, Math.round((state.skill1Cd / Math.max(0.5, state.skill1MaxCd || 7)) * 100)) : 0;
  if (hud.skill1CdEl && _hudCache.prop.sk1Pct !== sk1Pct) {
    _hudCache.prop.sk1Pct = sk1Pct;
    hud.skill1CdEl.style.setProperty('--cd-pct', String(sk1Pct));
  }
  const sk2Key = sk2Locked ? 'L' : String(sk2Sec);
  if (_hudCache.txt._sk2Key !== sk2Key) {
    _hudCache.txt._sk2Key = sk2Key;
    const onCd2 = !sk2Locked && sk2Sec > 0;
    _hudSetClass('sk2_lck', hud.hexBtnSkill2, 'locked', sk2Locked);
    _hudSetClass('sk2_cd', hud.hexBtnSkill2, 'on-cd', onCd2);
    _hudSetClass('tsk2_lck', hud.touchSkill2, 'locked', sk2Locked);
    _hudSetClass('tsk2_cd', hud.touchSkill2, 'on-cd', onCd2);
    const cdTxt2 = sk2Locked ? 'LV 2' : onCd2 ? `${sk2Sec}S` : '';
    _hudSetText('sk2_cd_t', hud.skill2CdEl, cdTxt2);
    _hudSetText(
      'tsk2_t',
      hud.touchSkill2Lbl,
      sk2Locked ? `${sk2Def?.shortLabel || 'S2'} · LV2` : onCd2 ? `${sk2Def?.shortLabel || 'S2'} ${sk2Sec}S` : (sk2Def?.shortLabel || 'SKILL 2'),
    );
  }
  const sk2Pct = !sk2Locked && state.skill2Cd > 0.05 ? Math.min(100, Math.round((state.skill2Cd / Math.max(0.5, state.skill2MaxCd || 10)) * 100)) : 0;
  if (hud.skill2CdEl && _hudCache.prop.sk2Pct !== sk2Pct) {
    _hudCache.prop.sk2Pct = sk2Pct;
    hud.skill2CdEl.style.setProperty('--cd-pct', String(sk2Pct));
  }
  const xpNow = state.playerXp || 0;
  if (_hudCache.txt._xpNow !== xpNow) {
    _hudCache.txt._xpNow = xpNow;
    const xpInfo = getXpProgress(xpNow);
    const lvStr = `LV ${xpInfo.level}`;
    const xpPctStr = `${xpInfo.pct}%`;
    const xpTxt = xpInfo.maxLevel ? 'MAX · FLUX+' : `${xpInfo.curInLevel}/${xpInfo.nextSpan} XP`;
    _hudSetText('lv_b', hud.hudLvBadge, lvStr);
    _hudSetWidth('xp_w', hud.hudXpFill, xpPctStr);
    _hudSetText('xp_t', hud.hudXpText, xpTxt);
    _hudSetText('mlv_b', hud.mobileLvBadge, lvStr);
    _hudSetWidth('mxp_w', hud.mobileXpFill, xpPctStr);
  }

  const localHudUser = mpClient.getLocalUserName('');
  if (
    _hudCache.txt._heroTagId !== selChar.id ||
    _hudCache.txt._heroTagUser !== localHudUser ||
    _hudCache.txt._heroTagActId !== active.id
  ) {
    _hudCache.txt._heroTagId = selChar.id;
    _hudCache.txt._heroTagUser = localHudUser;
    _hudCache.txt._heroTagActId = active.id;
    const heroHudTag = `${selChar.name} ${selChar.badge}`;
    _hudSetText('mob_nm', hud.mobileMiniName, localHudUser ? `${localHudUser} · ${heroHudTag}` : heroHudTag);
    _hudSetText('num_b', hud.numBadge, selChar.badge || active.badge);
    _hudSetText(
      'act_lbl',
      hud.activeLbl,
      localHudUser ? `${localHudUser} · ${heroHudTag}` : (active.id === primaryAvatar.id ? heroHudTag : active.name),
    );
  }

  // Live context-aware Stadium-Elite mobile button labels (SHOOT/HIT, PASS/CHASE)
  const activeBallDist = Math.hypot(ball.position.x - focusPos.x, ball.position.z - focusPos.z);
  const hasBallOrReach = state.carrierId === active.id || activeBallDist <= FIFA_CONTROL_CONFIG.immediateKickHorizMax;
  _hudSetText('t_shoot', hud.tShoot, hasBallOrReach ? 'SHOOT' : 'HIT');
  _hudSetText('t_pass', hud.tPass, hasBallOrReach ? 'PASS' : 'CHASE');
  const showShotBar = state.chargingShot && state.shotCharge > 0.02;
  _hudSetClass('shot_vis', hud.shotWrap, 'visible', showShotBar);
  const shotPct = Math.round(state.shotCharge * 100);
  if (_hudCache.txt._shotPct !== shotPct) {
    _hudCache.txt._shotPct = shotPct;
    _hudSetWidth('shot_w', hud.shotFill, `${shotPct}%`);
  }

  if (hud.possLbl) {
    if (_hudCache.txt._possCarrier !== state.carrierId || _hudCache.txt._possGrav !== state.gravityFieldActive) {
      _hudCache.txt._possCarrier = state.carrierId;
      _hudCache.txt._possGrav = state.gravityFieldActive;
      const c = state.carrierId ? rosterById.get(state.carrierId) : null;
      const pText = state.gravityFieldActive ? 'AERIAL FIELD' : c ? `BALL · ${c.name}` : 'LOOSE BALL';
      const pCol = state.gravityFieldActive ? '#2de6ff' : !c ? '#a6c4e0' : c.team === 'blue' ? '#ffcf4a' : '#ff4b66';
      _hudSetText('poss_t', hud.possLbl, pText);
      if (_hudCache.col.poss !== pCol) {
        _hudCache.col.poss = pCol;
        hud.possLbl.style.color = pCol;
      }
    }
  }

  if (hud.modePill) {
    const actName = activeChar.controller?.action?.name;
    let mpTxt;
    if (!activeChar.ready) mpTxt = state.modelStage === 'error' ? 'ERROR' : 'LOADING';
    else if (state.paused) mpTxt = 'PAUSED';
    else if (state.gravityFieldActive) mpTxt = 'AERIAL FIELD';
    else if (actName === 'hyper_jump') mpTxt = 'HYPER JUMP';
    else if (actName === 'tackle') mpTxt = 'TACKLING';
    else if (actName === 'block') mpTxt = 'BLOCKING';
    else if (state.chargingShot) mpTxt = 'CHARGING SHOT';
    else if (activeChar.interaction) mpTxt = activeChar.interaction.stage === 'approach' ? 'LINING UP' : 'KICKING';
    else if (state.powerActive && (activeChar.moving || Math.hypot(active.kinVel.x, active.kinVel.z) > 1.0)) mpTxt = 'PHASE DASH';
    else if (state.carrierId === active.id && (activeChar.moving || Math.hypot(active.kinVel.x, active.kinVel.z) > 0.4)) mpTxt = 'DRIBBLING';
    else if (activeChar.moving || Math.hypot(active.kinVel.x, active.kinVel.z) > 0.4) mpTxt = 'RUNNING';
    else if (state.powerActive) mpTxt = 'POWER READY';
    else mpTxt = 'READY';
    _hudSetText('mode_p', hud.modePill, mpTxt);
  }

  if (!state.webglContextLost) {
    atlasSplatBackdrop.syncAndRender(camera, { paused: state.pickerOpen || (typeof document !== 'undefined' && document.hidden) });
    renderer.render(scene, camera);
  }
};

// Pre-compile VFX, drop-ring & ultimate shader programs once at startup (eliminates first-ult p99 stutter!)
ballDropRing.visible = true;
fluxVfx.prewarmShaders(renderer, camera);
ballDropRing.visible = false;

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.1);
  // V22 Low-Energy Optimization: pause 3D renderer.render() & simulation while tab hidden or #char-picker is open!
  if (typeof document !== 'undefined' && document.hidden) return;
  if (state.pickerOpen) {
    if (!state.pickerRenderedOnce && !state.webglContextLost) {
      state.pickerRenderedOnce = true;
      renderer.render(scene, camera);
    }
    return;
  }
  state.pickerRenderedOnce = false;
  if (!state.paused && !window.__manual) tick(dt);
  render(dt);
});

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(targetPixelRatio());
  renderer.setSize(innerWidth, innerHeight);
  state.pickerRenderedOnce = false;
});

window.__AETHER_PITCH__ = {
  get player() {
    return getActiveAvatar().char;
  },
  get keeper() {
    return rivalKeeper?.char ?? null;
  },
  roster,
  ball,
  state,
  camera,
  controls,
  camSmoothBack,
  audio,
  tick,
  render,
  doPass,
  doLoftedShot,
  doSlideAttack,
  doAirbornePowerHeader,
  doHeroUltimate,
  doHeroSkill,
  awardXp,
  stadium,
  triggerRematch,
  detonateUltimateBall,
  evaluateContestedClash,
  mpClient,
  tryHeaderStrike,
  setFirstPersonLook,
  fluxVfx,
  spawnToonElectricExplosion: (pos, opts) => fluxVfx.spawnToonElectricExplosion(pos || ball.position, opts),
  selectCharacter,
  selectCharacterAsync: async (id) => {
    selectCharacter(id);
    await pendingHeroSwapPromise;
    return getSelectedCharacter().id;
  },
  startTutorial,
  skipToMatch,
  openCharacterPicker,
  getModeState,
  doPlayerShot,
  doTackleOrBlock,
  doHyperJump,
  executeAerialStrike,
  switchControlledPlayer,
  cycleCamera,
  toggleFirstPersonView,
  commitActionCommand,
  resetBallAndPlay,
  getSnapshot() {
    const active = getActiveAvatar();
    const ch = active.char;
    const pPos = ch.getPosition(new THREE.Vector3());
    const hips = ch.ready ? ch.jointPosition('Hips', new THREE.Vector3()) : null;
    const rightToe = ch.ready ? ch.jointPosition('RightToeBase', new THREE.Vector3()) : null;
    const leftToe = ch.ready ? ch.jointPosition('LeftToeBase', new THREE.Vector3()) : null;
    const totalGenerations = roster.reduce((acc, a) => acc + (a.char.stats?.generations ?? 0), 0);
    const st = ch.stats;
    const camFwd = camera.getWorldDirection(new THREE.Vector3()).setY(0);
    if (camFwd.lengthSq() > 1e-6) camFwd.normalize();
    else camFwd.set(Math.sin(camYaw), 0, Math.cos(camYaw));
    const charFwd = getWorldFacing(active, new THREE.Vector3());
    const camCharForwardDot = Number(camFwd.dot(charFwd).toFixed(4));
    const charYawNow = Math.atan2(charFwd.x, charFwd.z);
    // V17 Nike-POV FPS alternating arm pump telemetry (world forward separation + live screen NDC!)
    let fpLeftHandNdc = null;
    let fpRightHandNdc = null;
    let fpLeftHandVisible = false;
    let fpRightHandVisible = false;
    let fpArmForwardDelta = null;
    const lhW = getAvatarBoneWorldPos(active, 'LeftHand', new THREE.Vector3());
    const rhW = getAvatarBoneWorldPos(active, 'RightHand', new THREE.Vector3());
    if (lhW && rhW) {
      const lFwd = (lhW.x - pPos.x) * charFwd.x + (lhW.z - pPos.z) * charFwd.z;
      const rFwd = (rhW.x - pPos.x) * charFwd.x + (rhW.z - pPos.z) * charFwd.z;
      fpArmForwardDelta = Number((lFwd - rFwd).toFixed(3));
      const lN = lhW.clone().project(camera);
      const rN = rhW.clone().project(camera);
      fpLeftHandNdc = [Number(lN.x.toFixed(3)), Number(lN.y.toFixed(3)), Number(lN.z.toFixed(3))];
      fpRightHandNdc = [Number(rN.x.toFixed(3)), Number(rN.y.toFixed(3)), Number(rN.z.toFixed(3))];
      fpLeftHandVisible = lN.z >= -1 && lN.z <= 1 && Math.abs(lN.x) <= 0.92 && lN.y >= -0.96 && lN.y <= 0.30;
      fpRightHandVisible = rN.z >= -1 && rN.z <= 1 && Math.abs(rN.x) <= 0.92 && rN.y >= -0.96 && rN.y <= 0.30;
    }
    return {
      ready: ch.ready,
      motionMode: state.motionMode,
      lowMemoryMode: state.lowMemoryMode,
      webglContextLost: state.webglContextLost,
      steeringMode: state.firstPersonView ? 'roblox_pov' : 'rocket_league_chase',
      povControlMode: state.firstPersonView ? 'roblox_pov' : 'fifa_chase',
      ballSpinRadPerSec: Number(ball.angularVel.length().toFixed(2)),
      ballCornerBounces: ball.cornerBounces || 0,
      playerBodyLeanRad: Number((active.turnLeanRoll || 0).toFixed(3)),
      backgroundStats: stadium.backgroundStats || null,
      activeGait: state.activeGait ?? 'idle',
      activeTimeScale: state.activeTimeScale ?? 1.0,
      crowdAmbienceActive: audio.crowdAmbienceActive,
      crowdGainLevel: audio.crowdGainLevel,
      firstPersonHeadHidden: !!active.rig?.firstPersonHideHead,
      fpPitchDeg: state.fpPitchDeg,
      fpArmPhase: Number(state.fpArmPhase.toFixed(3)),
      fpLeftHandNdc,
      fpRightHandNdc,
      fpLeftHandVisible,
      fpRightHandVisible,
      fpArmForwardDelta,
      fpCamBobY: state.fpCamBobY,
      fpCamSwayX: state.fpCamSwayX,
      fpCamRollDeg: state.fpCamRollDeg,
      fpCamFov: state.fpCamFov,
      fpCursorLookActive: state.fpCursorLookActive,
      chasePressHeld: state.chasePressHeld,
      autoChasing: !!state.autoChasing,
      fluxToggleActive: !!state.fluxToggleActive,
      atlasSplatActive: !!state.atlasSplatActive,
      injuries: state.injuries,
      injuredPlayers: roster.filter((r) => r.injuredTimer > 0).map((r) => ({ id: r.id, timer: Number(r.injuredTimer.toFixed(2)) })),
      headers: state.headers,
      npcBoostEvents: state.npcBoostEvents,
      npcBoostActiveIds: roster.filter((r) => r.npcBoostActive).map((r) => r.id),
      electricExplosions: fluxVfx.electricExplosionCount,
      vfxActiveCounts: fluxVfx.getActiveCounts(),
      jumpPeakHipsY: state.jumpPeakHipsY,
      pickerOpen: state.pickerOpen,
      paused: !!state.paused,
      pauseMenuOpen: !!state.pauseMenuOpen,
      audioMuted: !!audio.muted,
      music: audio.music.debug,
      mode: state.mode,
      selectedCharacterId: state.selectedCharacterId,
      visiblePlayerCount: getVisiblePlayerCount(),
      tutorialStep: tutorial.stepIndex,
      tutorialCompleted: tutorial.completed || readTutorialCompleted(),
      bannerCount: stadium.bannerMeshes?.length ?? 0,
      lightingGlareActive: Boolean(stadium.lightingGlareActive),
      floodlightGlareCount: stadium.floodlightGlareCount ?? 0,
      fluxRibbonActive: fluxVfx.getActiveCounts().ribbons > 0,
      modelStage: state.modelStage,
      modelError: state.modelError,
      backend: ch.backend,
      playerMeshMode: state.playerMeshMode,
      activeHeroModelUrl: active.modelUrl || state.activeHeroModelUrl,
      matchedBones: active.matchedSomaBones,
      playerMatchedSomaBones: active.matchedSomaBones,
      activePlayerId: active.id,
      carrierId: state.carrierId,
      dribbleActive: state.carrierId === active.id,
      dribbleSeconds: Number(state.dribbleSeconds.toFixed(2)),
      passTargetId: state.passTargetId,
      moving: ch.moving,
      gait: ch.controller?.gait ?? null,
      sequence: ch.controller?.action?.name ?? null,
      interaction: ch.interaction ? { kind: ch.interaction.kind, stage: ch.interaction.stage } : null,
      generations: totalGenerations,
      activeGenerations: st?.generations ?? 0,
      lastInferenceMs: st?.lastInferenceMs ?? 0,
      averageInferenceMs: st?.averageInferenceMs ?? 0,
      measuredFps: state.measuredFps,
      sfxLoadedCount: audio.loadedCount,
      sfxExpectedCount: audio.expectedCount,
      sfxPlayCounts: { ...audio.playCounts },
      kickoffResetPending: state.kickoffResetPending,
      jumpExtraY: Number(state.jumpExtraY.toFixed(3)),
      cameraModeName: state.firstPersonView
        ? 'First-Person Eye View'
        : (CAMERA_MODES[state.cameraMode]?.name ?? 'Behind-Back 3P'),
      firstPersonView: state.firstPersonView,
      chaseAutoSpin: false,
      gtaCameraFollow: true,
      camBankDeg: Number(((camBankRad * 180) / Math.PI).toFixed(2)),
      activeModelVisible: active.rig?.model ? active.rig.model.visible : true,
      cameraFov: Number(camera.fov.toFixed(1)),
      cameraNear: Number(camera.near.toFixed(3)),
      camForward: [Number(camFwd.x.toFixed(4)), Number(camFwd.z.toFixed(4))],
      charForward: [Number(charFwd.x.toFixed(4)), Number(charFwd.z.toFixed(4))],
      camCharForwardDot,
      camYawDeg: Number(((camYaw * 180) / Math.PI).toFixed(1)),
      charYawDeg: Number(((charYawNow * 180) / Math.PI).toFixed(1)),
      inputBasisYawDeg: Number(((inputBasisYaw * 180) / Math.PI).toFixed(1)),
      cameraPos: [
        Number(camera.position.x.toFixed(2)),
        Number(camera.position.y.toFixed(2)),
        Number(camera.position.z.toFixed(2)),
      ],
      playerPos: [Number(pPos.x.toFixed(3)), Number(pPos.y.toFixed(3)), Number(pPos.z.toFixed(3))],
      hipsY: hips ? Number(hips.y.toFixed(3)) : null,
      leftToeY: leftToe ? Number(leftToe.y.toFixed(3)) : null,
      rightToeY: rightToe ? Number(rightToe.y.toFixed(3)) : null,
      ballPos: [Number(ball.position.x.toFixed(3)), Number(ball.position.y.toFixed(3)), Number(ball.position.z.toFixed(3))],
      ballSpeed: Number(ball.velocity.length().toFixed(3)),
      energy: Number(state.energy.toFixed(1)),
      flux: Number(state.energy.toFixed(1)),
      ultCharge: Number((state.ultCharge || 0).toFixed(1)),
      ultsFired: state.ultsFired || 0,
      ultCastTimer: Number((state.ultCastTimer || 0).toFixed(3)),
      lastUltHero: state.lastUltHero || null,
      activeUltSpells: fluxVfx.getActiveUltSpellCount(),
      activeUltName: getHeroUltMeta(getSelectedCharacter().id).hudLabel,
      clashes: state.clashes || 0,
      overdriveTimer: Number((state.overdriveTimer || 0).toFixed(2)),
      thunderStrikeArmed: !!state.thunderStrikeArmed,
      playerXp: state.playerXp || 0,
      playerLevel: state.playerLevel || 1,
      skill1Cd: Number((state.skill1Cd || 0).toFixed(2)),
      skill2Cd: Number((state.skill2Cd || 0).toFixed(2)),
      skillsFired: state.skillsFired || 0,
      skillShotArmed: state.skillShotArmed || null,
      netImpacts: state.netImpacts || 0,
      bounceSpinEvents: state.bounceSpinEvents || 0,
      netRipple: stadium.getGoalNetRippleState ? stadium.getGoalNetRippleState() : null,
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      mpMode: mpClient.mode,
      mpConnected: mpClient.connected,
      mpConnectingGate: !!state.mpConnectingGate,
      mpRoom: mpClient.roomName || null,
      mpSeat: mpClient.seat,
      playerTeam: mpClient.connected ? mpClient.team : (active?.team || 'blue'),
      localUsername: mpClient.getLocalUserName('') || null,
      mpHumanCount: mpClient.connected ? mpClient.humanCount : 1,
      mpBotCount: mpClient.connected ? mpClient.botCount : 3,
      mpTicksReceived: mpClient.ticksReceived,
      fullTimeActive: !!state.fullTimeActive,
      fullTimeTimer: Number((state.fullTimeTimer || 0).toFixed(2)),
      powerHeld: state.powerHeld,
      powerActive: state.powerActive,
      fluxActive: state.powerActive,
      gravityFieldActive: state.gravityFieldActive,
      gravityFieldStrength: Number(ball.gravityFieldStrength.toFixed(2)),
      gravityFieldSeconds: Number(state.gravityFieldSeconds.toFixed(2)),
      maxAerialBallY: Number(state.maxAerialBallY.toFixed(2)),
      goals: state.goals,
      rivalGoals: state.rivalGoals,
      kicks: state.kicks,
      jumps: state.jumps,
      powerJumps: state.powerJumps,
      aerialShots: state.aerialShots,
      passes: state.passes,
      throughPasses: state.throughPasses,
      lobPasses: state.lobPasses,
      chipShots: state.chipShots,
      tackles: state.tackles,
      blocks: state.blocks,
      gkSaves: state.gkSaves,
      gkCatches: state.gkCatches,
      gkParries: state.gkParries,
      gkContactTraces: state.gkContactTraces.slice(-12),
      switches: state.switches,
      activeSpeedMps: Number(Math.hypot(active.kinVel.x, active.kinVel.z).toFixed(2)),
      keeperStates: roster
        .filter((a) => a.gkState)
        .map((a) => ({
          id: a.id,
          state: a.gkState.state,
          x: Number(a.gkState.x.toFixed(2)),
          y: Number(a.gkState.y.toFixed(2)),
          saves: a.gkState.savesCount,
          catches: a.gkState.catchesCount,
          parries: a.gkState.parriesCount,
        })),
      keeperReady: !!rivalKeeper?.char?.ready,
      readyAvatarCount: roster.filter((a) => a.char.ready).length,
      skinnedAvatarCount: state.skinnedAvatarCount,
      uniqueSkeletonCount: state.uniqueSkeletonCount,
      teamCounts: { blue: blueTeam().length, rival: rivalTeam().length },
      avatars: roster.map((a) => {
        const pos = a.char.getPosition(new THREE.Vector3());
        return {
          id: a.id,
          team: a.team,
          role: a.role,
          ready: a.char.ready,
          skinned: a.skinned,
          matchedSomaBones: a.matchedSomaBones,
          skeletonUuid: a.skeletonUuid,
          generations: a.char.stats?.generations ?? 0,
          moving: a.char.moving,
          sequence: a.char.controller?.action?.name ?? null,
          pos: [Number(pos.x.toFixed(2)), Number(pos.z.toFixed(2))],
        };
      }),
    };
  },
};
