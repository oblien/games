/**
 * V22 Pure Deterministic Hero Ultimates & 50/50 Contested Ball Clash Module.
 *
 * Shared cleanly between browser runtime (`src/main.js`) and headless pure-CPU
 * unit tests (`v22/verify_v22_cpu.mjs`), zero Three.js or DOM dependency.
 */

export const ULT_CONFIG = {
  initialCharge: 85,
  maxCharge: 100,
  passivePerSec: 6.0,
  dribblePerSec: 12.0,
  passGain: 20,
  stealGain: 20,
  clashGain: 24,
  shotGain: 20,
};

export const HERO_ULT_META = {
  kira: {
    heroId: 'kira',
    hudLabel: 'CRYO VORTEX',
    title: 'CRYO-VORTEX!',
    colorA: '#38ebff',
    colorB: '#1b64ff',
  },
  nova: {
    heroId: 'nova',
    hudLabel: 'SINGULARITY',
    title: 'VOID SINGULARITY!',
    colorA: '#d93bff',
    colorB: '#ff2a55',
  },
  zane: {
    heroId: 'zane',
    hudLabel: 'THUNDERSTRIKE',
    title: 'THUNDERSTRIKE TEMPEST!',
    colorA: '#ffd84d',
    colorB: '#2de6ff',
  },
};

export function getHeroUltMeta(heroId) {
  return HERO_ULT_META[heroId] || HERO_ULT_META.kira;
}

export const CLASH_CONFIG = {
  contestDistM: 0.95,
  minClosingSpeedMps: 2.2,
  cooldownSec: 1.6,
  hitstopSec: 0.045,
  recoilSpeedMps: 8.5,
  boltCount: 10,
};

export function addUltCharge(current, delta) {
  return Math.max(0, Math.min(ULT_CONFIG.maxCharge, (current || 0) + (delta || 0)));
}

/**
 * Compute deterministic execution plan for each of the 3 distinct Hero Ultimates.
 *
 * - KIRA #9 (`kira`): GLACIAL PULSE, cryo slow ring (0.35x for 2.5s), magnetic ball pull
 *   within 4.5m, and curved 39 m/s ice-cyan gravity cannon detonating in a cryo shock-dome!
 * - NOVA #7 (`nova`): NOVA SUPERNOVA, on-ball 42 m/s molten meteor shot detonating in a massive
 *   double-radius Supernova (11 m/s knockback + knockdown); off-ball crimson radial slam stripping ball!
 * - ZANE #11 (`zane`): HYPER VOLT OVERDRIVE, 5s Overdrive (+15 m/s lightning blink-dash surge,
 *   1.45x sprint & turn agility, next kick/header fires a 40 m/s Hyper Volt Thunder Strike)!
 */
export function computeHeroUltimatePlan({
  heroId = 'kira',
  playerPos = { x: 0, y: 0, z: 0 },
  playerFacing = { x: 0, z: -1 },
  ballPos = { x: 0, y: 0.165, z: 0 },
  hasBall = false,
  targetGoalZ = -26,
}) {
  const dxBall = ballPos.x - playerPos.x;
  const dzBall = ballPos.z - playerPos.z;
  const ballDist = Math.hypot(dxBall, dzBall);

  // Aim direction toward target goal (with subtle corner curvature)
  const goalAimX = playerPos.x >= 0 ? -1.45 : 1.45;
  const gx = goalAimX - playerPos.x;
  const gz = targetGoalZ - playerPos.z;
  const gLen = Math.hypot(gx, gz) || 1;
  const goalDirX = gx / gLen;
  const goalDirZ = gz / gLen;

  if (heroId === 'nova') {
    const canFireMeteor = hasBall || ballDist <= 3.6;
    return {
      heroId: 'nova',
      title: 'VOID SINGULARITY!',
      mode: 'void_singularity',
      colorA: '#d93bff',
      colorB: '#ff2a55',
      singularity: {
        durationSec: 1.1,
        pullRadius: 8.0,
        blastRadius: 8.0,
        knockbackSpeed: 12.5,
        stunSec: 1.6,
        inflictKnockdown: true,
        stripBallRadius: 4.8,
        canFireMeteor,
      },
      shot: {
        vx: goalDirX * 42.0,
        vy: 4.2,
        vz: goalDirZ * 42.0,
        speed: 42.0,
        spinY: 0,
        ultTag: 'nova_supernova',
        detonateOnImpact: true,
        blastRadius: 7.2,
        knockbackSpeed: 12.5,
        inflictKnockdown: true,
      },
    };
  }

  if (heroId === 'zane') {
    let dashDirX = goalDirX;
    let dashDirZ = goalDirZ;
    if (!hasBall && ballDist > 0.6 && ballDist < 14.0) {
      dashDirX = dxBall / ballDist;
      dashDirZ = dzBall / ballDist;
    } else if (Math.hypot(playerFacing.x, playerFacing.z) > 0.2) {
      const fLen = Math.hypot(playerFacing.x, playerFacing.z);
      dashDirX = playerFacing.x / fLen;
      dashDirZ = playerFacing.z / fLen;
    }
    return {
      heroId: 'zane',
      title: 'THUNDERSTRIKE TEMPEST!',
      mode: 'overdrive',
      colorA: '#ffd84d',
      colorB: '#2de6ff',
      tempest: {
        shockRadius: 6.8,
        stunSec: 1.6,
        pillarCount: 3,
      },
      overdrive: {
        durationSec: 5.0,
        sprintMul: 1.45,
        turnMul: 1.45,
        blinkDashSpeed: 13.5,
        dashVx: dashDirX * 13.5,
        dashVz: dashDirZ * 13.5,
        thunderStrikeSpeed: 40.0,
        thunderStrikeArmed: true,
      },
    };
  }

  // Default: KIRA #9. CRYO-VORTEX
  const magneticPull = hasBall || ballDist <= 4.5;
  const pullLooseRadius = 7.5;
  const curveSign = playerPos.x >= 0 ? -1 : 1;
  return {
    heroId: 'kira',
    title: 'CRYO-VORTEX!',
    mode: 'cryo_cannon',
    colorA: '#38ebff',
    colorB: '#1b64ff',
    cryo: {
      slowRadius: 7.5,
      slowMul: 0.28,
      slowSec: 2.8,
      magneticPull,
      magneticPullRadius: pullLooseRadius,
    },
    shot: magneticPull
      ? {
          vx: goalDirX * 39.0,
          vy: 4.4,
          vz: goalDirZ * 39.0,
          speed: 39.0,
          spinY: curveSign * 16.0,
          ultTag: 'kira_cryo_cannon',
          detonateOnImpact: true,
          blastRadius: 6.2,
        }
      : null,
  };
}

/**
 * Evaluate 50/50 Contested Ball Clash Explosion between two opposing outfield players.
 * V23 Tuning: Triggers STRICTLY when ball is LOOSE/UNOWNED (`!carrierId`), BOTH opposing players
 * reach the loose ball simultaneously (each <= 1.05m) with real closing speed >= 2.2 m/s toward
 * the ball (or both lunging/striking simultaneously), and `clashCooldown <= 0` (>= 1.6s cooldown).
 * NEVER fires while a player is actively dribbling (`carrierId !== null`)!
 */
/**
 * Deterministic execution plan for each hero's 2 unique tactical Flux skills ([F] Skill 1, [R] Skill 2).
 * Lv 3 empowers skills (-15% cooldown, +20% radius & effect strength).
 */
export function computeHeroSkillPlan({
  heroId = 'kira',
  slot = 1,
  level = 1,
  playerPos = { x: 0, y: 0, z: 0 },
  playerFacing = { x: 0, z: -1 },
  ballPos = { x: 0, y: 0.165, z: 0 },
} = {}) {
  const fLen = Math.hypot(playerFacing.x || 0, playerFacing.z || 0) || 1;
  const fx = (playerFacing.x || 0) / fLen;
  const fz = (playerFacing.z || -1) / fLen;
  const lv3 = (level || 1) >= 3;
  const cdMul = lv3 ? 0.85 : 1.0;
  const powMul = lv3 ? 1.20 : 1.0;

  if (heroId === 'nova') {
    if (slot === 2) {
      return {
        heroId: 'nova',
        slot: 2,
        id: 'rift_pull',
        title: 'RIFT PULL!',
        cooldownSec: 10.5 * cdMul,
        colorA: '#ff3878',
        colorB: '#9b3bff',
        centerX: playerPos.x + fx * 3.4,
        centerZ: playerPos.z + fz * 3.4,
        radius: 6.8 * powMul,
        ballPullSpeed: 11.5 * powMul,
        rivalPullSpeed: 4.8 * powMul,
        slowSec: 2.0 * powMul,
        slowMul: 0.45,
      };
    }
    // Nova Skill 1: Void Blink (short phase warp toward aim or nearby ball)
    const bdx = ballPos.x - playerPos.x;
    const bdz = ballPos.z - playerPos.z;
    const bDist = Math.hypot(bdx, bdz);
    let dirX = fx;
    let dirZ = fz;
    if (bDist > 1.2 && bDist <= 8.5 && (bdx * fx + bdz * fz) / bDist > 0.35) {
      dirX = bdx / bDist;
      dirZ = bdz / bDist;
    }
    const warpDist = Math.min(bDist > 1.2 && bDist < 5.0 ? bDist - 0.5 : 4.6 * powMul, 5.6);
    return {
      heroId: 'nova',
      slot: 1,
      id: 'void_blink',
      title: 'VOID BLINK!',
      cooldownSec: 7.5 * cdMul,
      colorA: '#d93bff',
      colorB: '#ff3878',
      dirX,
      dirZ,
      warpDist,
      dashSpeed: 10.2 * powMul,
    };
  }

  if (heroId === 'zane') {
    if (slot === 2) {
      return {
        heroId: 'zane',
        slot: 2,
        id: 'arc_jolt',
        title: 'ARC JOLT!',
        cooldownSec: 9.5 * cdMul,
        colorA: '#ffbe32',
        colorB: '#38e8ff',
        radius: 5.4 * powMul,
        stunSec: 1.15 * powMul,
        knockbackSpeed: 5.6 * powMul,
        armShotKind: 'volt_jolt',
        armShotPowerMul: 1.22 * (lv3 ? 1.08 : 1.0),
      };
    }
    // Zane Skill 1: Volt Surge (electric dash burst + Flux energy boost)
    return {
      heroId: 'zane',
      slot: 1,
      id: 'volt_surge',
      title: 'VOLT SURGE!',
      cooldownSec: 6.5 * cdMul,
      colorA: '#ffd84d',
      colorB: '#2de6ff',
      dirX: fx,
      dirZ: fz,
      dashSpeed: 13.8 * powMul,
      fluxGain: Math.round(28 * powMul),
      boostSec: 2.2 * powMul,
    };
  }

  // Default: KIRA #9 (Cryo)
  if (slot === 2) {
    return {
      heroId: 'kira',
      slot: 2,
      id: 'cryo_wave',
      title: 'CRYO WAVE!',
      cooldownSec: 10.0 * cdMul,
      colorA: '#70f8ff',
      colorB: '#166cff',
      radius: 6.0 * powMul,
      pushSpeed: 5.4 * powMul,
      slowSec: 2.4 * powMul,
      slowMul: 0.42,
      armShotKind: 'cryo_curve',
      armShotPowerMul: 1.18 * (lv3 ? 1.06 : 1.0),
      armShotSpinY: 16.5 * powMul,
    };
  }
  // Kira Skill 1: Frost Dash (cryo burst + chill slow aura)
  return {
    heroId: 'kira',
    slot: 1,
    id: 'frost_dash',
    title: 'FROST DASH!',
    cooldownSec: 7.0 * cdMul,
    colorA: '#38ebff',
    colorB: '#1b64ff',
    dirX: fx,
    dirZ: fz,
    dashSpeed: 12.2 * powMul,
    chillRadius: 4.8 * powMul,
    slowSec: 2.2 * powMul,
    slowMul: 0.48,
  };
}

export function evaluateContestedClash({
  players = [],
  ball = { x: 0, y: 0.165, z: 0, vx: 0, vy: 0, vz: 0 },
  carrierId = null,
  clashCooldown = 0,
  contestDistM = CLASH_CONFIG.contestDistM,
  minClosingSpeedMps = CLASH_CONFIG.minClosingSpeedMps,
}) {
  if (clashCooldown > 0 || carrierId) return { triggered: false };

  const eligible = [];
  for (const p of players) {
    if (!p || p.role === 'keeper' || p.injured) continue;
    const dx = ball.x - p.x;
    const dz = ball.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d > contestDistM || Math.abs((p.y || 0) - Math.max(0, ball.y - 0.9)) > 1.5) continue;
    const closingSpd = d > 1e-4 ? ((p.vx || 0) * dx + (p.vz || 0) * dz) / d : Math.hypot(p.vx || 0, p.vz || 0);
    eligible.push({ p, d, closingSpd });
  }

  if (eligible.length < 2) return { triggered: false };

  // Find closest opposing pair simultaneously racing/lunging into the loose ball
  let bestPair = null;
  let bestSum = Infinity;
  for (let i = 0; i < eligible.length; i++) {
    for (let j = i + 1; j < eligible.length; j++) {
      const a = eligible[i];
      const b = eligible[j];
      if (a.p.team === b.p.team) continue;
      const bothClosing = a.closingSpd >= minClosingSpeedMps && b.closingSpd >= minClosingSpeedMps;
      const bothLunging = !!(a.p.lunging && b.p.lunging);
      if (!bothClosing && !bothLunging) continue;
      const sum = a.d + b.d;
      if (sum < bestSum) {
        bestSum = sum;
        bestPair = [a.p, b.p];
      }
    }
  }

  if (!bestPair) return { triggered: false };

  const [a, b] = bestPair;
  let nx = a.x - b.x;
  let nz = a.z - b.z;
  const sep = Math.hypot(nx, nz);
  if (sep > 1e-4) {
    nx /= sep;
    nz /= sep;
  } else {
    nx = 1;
    nz = 0;
  }

  const recoilSpd = CLASH_CONFIG.recoilSpeedMps;
  // Ball rockets perpendicular to the clash axis or pops high into aerial play!
  const perpX = -nz;
  const perpZ = nx;
  const popSign = (a.x + b.x) >= 0 ? -1 : 1;
  const aerialDuel = !!(a.aerial || b.aerial || ball.y > 0.95);

  return {
    triggered: true,
    playerAId: a.id,
    playerBId: b.id,
    clashPos: { x: ball.x, y: Math.max(0.35, ball.y), z: ball.z },
    recoilA: { vx: nx * recoilSpd, vz: nz * recoilSpd },
    recoilB: { vx: -nx * recoilSpd, vz: -nz * recoilSpd },
    ballImpulse: {
      vx: perpX * popSign * (aerialDuel ? 7.5 : 10.5),
      vy: aerialDuel ? 9.2 : 6.4,
      vz: perpZ * popSign * (aerialDuel ? 7.5 : 10.5),
    },
    hitstopSec: CLASH_CONFIG.hitstopSec,
    cooldownSec: CLASH_CONFIG.cooldownSec,
    boltCount: CLASH_CONFIG.boltCount,
  };
}
