/**
 * V16 Playable Character Roster & Interactive Solo First-Time Tutorial State Machine.
 *
 * Pure deterministic module (zero Three.js / DOM dependency) shared by browser runtime
 * (src/main.js) and pure-CPU audit (v16/verify_v16_cpu.mjs).
 */

export const TUTORIAL_STORAGE_KEY = 'lof_tutorial_done';
export const LEGACY_TUTORIAL_STORAGE_KEY = 'gf_tutorial_done';
export const XP_STORAGE_KEY = 'lof_player_xp_v1';

export const XP_REWARDS = Object.freeze({
  pass: 15,
  tackle: 20,
  shot: 20,
  goal: 60,
  matchFinish: 50,
});

export const LEVEL_THRESHOLDS = Object.freeze([0, 100, 250]);
export const MAX_PLAYER_LEVEL = 3;

export function getLevelFromXp(xp = 0) {
  const v = Math.max(0, Math.floor(xp || 0));
  if (v >= LEVEL_THRESHOLDS[2]) return 3;
  if (v >= LEVEL_THRESHOLDS[1]) return 2;
  return 1;
}

export function getXpProgress(xp = 0) {
  const totalXp = Math.max(0, Math.floor(xp || 0));
  const level = getLevelFromXp(totalXp);
  if (level >= MAX_PLAYER_LEVEL) {
    return { level, totalXp, curInLevel: totalXp - LEVEL_THRESHOLDS[2], nextSpan: 0, pct: 100, maxLevel: true };
  }
  const floorXp = LEVEL_THRESHOLDS[level - 1];
  const ceilXp = LEVEL_THRESHOLDS[level];
  const span = Math.max(1, ceilXp - floorXp);
  const cur = Math.max(0, totalXp - floorXp);
  return {
    level,
    totalXp,
    curInLevel: cur,
    nextSpan: span,
    pct: Math.min(100, Math.round((cur / span) * 100)),
    maxLevel: false,
  };
}

export function readPlayerXp(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    const raw = storage?.getItem?.(XP_STORAGE_KEY);
    if (raw == null) return 0;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

export function writePlayerXp(xp, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    const v = Math.max(0, Math.floor(xp || 0));
    storage?.setItem?.(XP_STORAGE_KEY, String(v));
    return true;
  } catch {
    return false;
  }
}

export const PLAYABLE_CHARACTERS = [
  {
    id: 'kira',
    name: 'KIRA',
    gender: 'Female',
    number: 9,
    badge: '#9',
    displayName: 'KIRA #9',
    role: 'Cryo Striker',
    fluxName: 'Glacial Pulse',
    tagline: 'Balanced precision striker with ice-cyan Cryo Flux control.',
    skills: [
      {
        slot: 1,
        id: 'frost_dash',
        name: 'Frost Dash',
        shortLabel: 'FROST',
        cooldownSec: 7.0,
        unlockLevel: 1,
        colorA: '#38ebff',
        colorB: '#1b64ff',
        desc: 'Cryo dash burst + chill aura slowing nearby rivals',
      },
      {
        slot: 2,
        id: 'cryo_wave',
        name: 'Cryo Wave',
        shortLabel: 'GLACIER',
        cooldownSec: 10.0,
        unlockLevel: 2,
        colorA: '#70f8ff',
        colorB: '#166cff',
        desc: 'Frost shockwave pushes rivals & empowers next curved shot',
      },
    ],
    modelUrl: './assets/hero_kira.glb',
    posterUrl: './assets/poster_kira.jpg',
    posterFocus: '62% 16%',
    kitVariant: 'hero_native',
    accentColor: '#38ebff',
    ringColor: '#38ebff',
    ribbonCore: '#88f8ff',
    ribbonEdge: '#1b64ff',
    explosionColors: {
      inner: '#ffffff',
      mid: '#38ebff',
      outer: '#1b64ff',
      bolt: '#64f6ff',
    },
    fallbackColors: {
      jerseyColor: '#e8eef5',
      trimColor: '#1d7bff',
      hairColor: '#dce8f6',
      accentColor: '#38ebff',
    },
    cardGradient: 'linear-gradient(155deg, rgba(24, 62, 118, 0.94), rgba(11, 24, 48, 0.96))',
    swatchColors: ['#f2f7ff', '#1d7bff', '#38ebff'],
    stats: { speed: 84, power: 84, flux: 90 },
    multipliers: {
      runSpeedMul: 1.0,
      sprintSpeedMul: 1.0,
      turnAgilityMul: 1.0,
      shotPowerMul: 1.0,
      headerPowerMul: 1.0,
      explosionScaleMul: 1.0,
    },
  },
  {
    id: 'nova',
    name: 'NOVA',
    gender: 'Female',
    number: 7,
    badge: '#7',
    displayName: 'NOVA #7',
    role: 'Nova Enforcer',
    fluxName: 'Void Surge',
    tagline: '+14% shot/header power & +20% Shift+Hit electric blast radius.',
    skills: [
      {
        slot: 1,
        id: 'void_blink',
        name: 'Void Blink',
        shortLabel: 'BLINK',
        cooldownSec: 7.5,
        unlockLevel: 1,
        colorA: '#d93bff',
        colorB: '#ff3878',
        desc: 'Short-range phase warp toward aim or ball',
      },
      {
        slot: 2,
        id: 'rift_pull',
        name: 'Rift Pull',
        shortLabel: 'RIFT',
        cooldownSec: 10.5,
        unlockLevel: 2,
        colorA: '#ff3878',
        colorB: '#9b3bff',
        desc: 'Gravity rift pulse tugs ball & slows nearby rivals',
      },
    ],
    modelUrl: './assets/hero_nova.glb',
    posterUrl: './assets/poster_nova.jpg',
    posterFocus: '50% 14%',
    kitVariant: 'hero_native',
    accentColor: '#ff3878',
    ringColor: '#ff3878',
    ribbonCore: '#ff70a6',
    ribbonEdge: '#a83bff',
    explosionColors: {
      inner: '#ffffff',
      mid: '#ff3878',
      outer: '#a83bff',
      bolt: '#ff8ad4',
    },
    fallbackColors: {
      jerseyColor: '#26182c',
      trimColor: '#ff3878',
      hairColor: '#e62e4c',
      accentColor: '#ff3878',
    },
    cardGradient: 'linear-gradient(155deg, rgba(84, 22, 62, 0.94), rgba(20, 14, 38, 0.96))',
    swatchColors: ['#26182c', '#ff3878', '#a83bff'],
    stats: { speed: 82, power: 98, flux: 94 },
    multipliers: {
      runSpeedMul: 1.0,
      sprintSpeedMul: 1.02,
      turnAgilityMul: 0.98,
      shotPowerMul: 1.14,
      headerPowerMul: 1.14,
      explosionScaleMul: 1.20,
    },
  },
  {
    id: 'zane',
    name: 'ZANE',
    gender: 'Male',
    number: 11,
    badge: '#11',
    displayName: 'ZANE #11',
    role: 'Volt Speedster',
    fluxName: 'Storm Volt',
    tagline: '+12% sprint burst & razor-snappy dribble turn agility.',
    skills: [
      {
        slot: 1,
        id: 'volt_surge',
        name: 'Volt Surge',
        shortLabel: 'SURGE',
        cooldownSec: 6.5,
        unlockLevel: 1,
        colorA: '#ffd84d',
        colorB: '#2de6ff',
        desc: 'Electric speed dash burst + crackling gold arcs',
      },
      {
        slot: 2,
        id: 'arc_jolt',
        name: 'Arc Jolt',
        shortLabel: 'JOLT',
        cooldownSec: 9.5,
        unlockLevel: 2,
        colorA: '#ffbe32',
        colorB: '#38e8ff',
        desc: 'Lightning jolt strips rival carrier & supercharges next kick',
      },
    ],
    modelUrl: './assets/hero_zane.glb',
    posterUrl: './assets/poster_zane.jpg',
    posterFocus: '42% 16%',
    kitVariant: 'hero_native',
    accentColor: '#ffd84d',
    ringColor: '#ffd84d',
    ribbonCore: '#ffe678',
    ribbonEdge: '#2de6ff',
    explosionColors: {
      inner: '#ffffff',
      mid: '#ffd84d',
      outer: '#2de6ff',
      bolt: '#fff07c',
    },
    fallbackColors: {
      jerseyColor: '#16284d',
      trimColor: '#ffd84d',
      hairColor: '#f4d062',
      accentColor: '#ffd84d',
    },
    cardGradient: 'linear-gradient(155deg, rgba(66, 52, 22, 0.94), rgba(14, 24, 48, 0.96))',
    swatchColors: ['#16284d', '#ffd84d', '#2de6ff'],
    stats: { speed: 98, power: 78, flux: 88 },
    multipliers: {
      runSpeedMul: 1.05,
      sprintSpeedMul: 1.12,
      turnAgilityMul: 1.24,
      shotPowerMul: 0.98,
      headerPowerMul: 1.0,
      explosionScaleMul: 1.06,
    },
  },
];

export const CHARACTERS_BY_ID = new Map(PLAYABLE_CHARACTERS.map((c) => [c.id, c]));

export function getCharacterById(id) {
  if (id === 'vex') return CHARACTERS_BY_ID.get('nova');
  return CHARACTERS_BY_ID.get(id) || PLAYABLE_CHARACTERS[0];
}

export const TUTORIAL_STEPS = [
  {
    id: 'dribble',
    index: 0,
    title: 'Dribble the Ball',
    desktopHint: 'Use Arrow keys to touch the ball and dribble 4m up the pitch.',
    mobileHint: 'Use the joystick to touch the ball and dribble 4m up the pitch.',
    shortLabel: '1. Dribble (4m)',
  },
  {
    id: 'flux_jump',
    index: 1,
    title: 'Flux Boost & Jump',
    desktopHint: 'Hold Shift while running to ignite Flux, or press Shift + Space to Flux Jump!',
    mobileHint: 'Tap Flux while moving to ignite Flux, or tap Flux + Jump!',
    shortLabel: '2. Flux Boost / Jump',
  },
  {
    id: 'shoot',
    index: 2,
    title: 'Shoot at the Open Goal',
    desktopHint: 'Press D to shoot at the North Goal, or A to shoot where you point. Hold for power!',
    mobileHint: 'Tap Shoot to shoot at the North Goal, or Aim to shoot where you point!',
    shortLabel: '3. Shoot at Goal',
  },
  {
    id: 'camera',
    index: 3,
    title: 'Change Camera View',
    desktopHint: 'Press C to switch camera view (3P Chase, First-Person POV, Broadcast, Sky)!',
    mobileHint: 'Tap CAM to switch camera view!',
    shortLabel: '4. Camera [C]',
  },
  {
    id: 'complete',
    index: 4,
    title: 'Training Complete!',
    desktopHint: 'You are ready for the League of Football 3v3 Arena!',
    mobileHint: 'You are ready for the League of Football 3v3 Arena!',
    shortLabel: '5. Ready for 3v3!',
  },
];

export function readTutorialCompleted(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    if (storage?.getItem?.(TUTORIAL_STORAGE_KEY) === '1') return true;
    // Backward-compatible migration for returning players who completed training previously
    if (storage?.getItem?.(LEGACY_TUTORIAL_STORAGE_KEY) === '1') {
      try { storage.setItem(TUTORIAL_STORAGE_KEY, '1'); } catch {}
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function writeTutorialCompleted(done = true, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    if (done) {
      storage?.setItem?.(TUTORIAL_STORAGE_KEY, '1');
    } else {
      storage?.removeItem?.(TUTORIAL_STORAGE_KEY);
      storage?.removeItem?.(LEGACY_TUTORIAL_STORAGE_KEY);
    }
    return true;
  } catch {
    return false;
  }
}

export function createTutorialState() {
  return {
    active: false,
    stepIndex: 0, // 0..4 (4 = complete)
    dribbleDistanceM: 0,
    fluxBoostSeconds: 0,
    fluxJumpDone: false,
    shotFired: false,
    goalScored: false,
    cameraChanged: false,
    stepsDone: [false, false, false, false],
    completed: false,
    ballRespawnTimer: 0,
    autoMatchCountdown: 0,
  };
}

/**
 * Deterministic tutorial step evaluator.
 * Returns { advanced: boolean, completedNow: boolean, stepId: string }.
 */
export function advanceTutorialState(tut, {
  dt = 0,
  dribbleStepDistM = 0,
  powerBoosting = false,
  fluxJumping = false,
  shotEvent = false,
  goalEvent = false,
  cameraEvent = false,
} = {}) {
  if (!tut.active || tut.completed) {
    return { advanced: false, completedNow: false, stepId: TUTORIAL_STEPS[tut.stepIndex]?.id ?? 'complete' };
  }

  let advanced = false;
  let completedNow = false;

  // Step 0: Dribble >= 4.0m while carrying ball
  if (tut.stepIndex === 0) {
    if (dribbleStepDistM > 0) tut.dribbleDistanceM += dribbleStepDistM;
    if (tut.dribbleDistanceM >= 4.0) {
      tut.stepsDone[0] = true;
      tut.stepIndex = 1;
      advanced = true;
    }
  } else if (tut.stepIndex === 1) {
    // Step 1: Flux Boost while moving (>= 0.45s) OR Flux Jump
    if (powerBoosting) tut.fluxBoostSeconds += dt;
    if (fluxJumping) tut.fluxJumpDone = true;
    if (tut.fluxBoostSeconds >= 0.45 || tut.fluxJumpDone) {
      tut.stepsDone[1] = true;
      tut.stepIndex = 2;
      advanced = true;
    }
  } else if (tut.stepIndex === 2) {
    // Step 2: Launch a shot (D or A) or score a goal
    if (shotEvent) tut.shotFired = true;
    if (goalEvent) tut.goalScored = true;
    if (tut.shotFired || tut.goalScored) {
      tut.stepsDone[2] = true;
      tut.stepIndex = 3;
      advanced = true;
    }
  } else if (tut.stepIndex === 3) {
    // Step 3: Change camera ([V] First-Person or [C] Camera preset)
    if (cameraEvent) tut.cameraChanged = true;
    if (tut.cameraChanged) {
      tut.stepsDone[3] = true;
      tut.stepIndex = 4;
      tut.completed = true;
      advanced = true;
      completedNow = true;
    }
  }

  return {
    advanced,
    completedNow,
    stepId: TUTORIAL_STEPS[tut.stepIndex]?.id ?? 'complete',
  };
}
