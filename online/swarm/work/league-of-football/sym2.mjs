// ../../ref/games/games/league-of-football/src/physicsControls.js
var DEFAULT_PITCH = {
  halfW: 19,
  halfL: 26,
  // Player center reaches up to halfW + 0.35 (19.35m) / halfL + 0.35 (26.35m), strictly clear of
  // fence/nets/posts yet 0.51m PAST every touchline/corner ball rebound so ZERO unreachable outside exists!
  wallX: 19.77,
  // halfW + 0.35 + playerRadius(0.42)
  wallZ: 26.77,
  // halfL + 0.35 + playerRadius(0.42)
  goalHalfW: 3.2,
  goalHeight: 2.45,
  goalDepth: 1.9,
  northGoalZ: -26,
  southGoalZ: 26
};
function clampGoalkeeperSolidBounds({
  x,
  y = 0,
  z,
  vx = 0,
  vy = 0,
  vz = 0,
  isNorth = true,
  diveRollRad = 0,
  diveDir = 0,
  sweeping = false,
  pitch = DEFAULT_PITCH
}) {
  const goalHalfW = pitch?.goalHalfW ?? 3.2;
  const goalHeight = pitch?.goalHeight ?? 2.45;
  const halfW = pitch?.halfW ?? 19;
  const halfL = pitch?.halfL ?? 26;
  const goalZ = isNorth ? pitch?.northGoalZ ?? -halfL : pitch?.southGoalZ ?? halfL;
  const rollSin = Math.abs(Math.sin(diveRollRad || 0));
  const diveExtend = Math.min(0.68, rollSin * 0.68);
  const baseMargin = 0.52;
  const minX = sweeping ? -Math.min(halfW - 1.2, 10.5) : -goalHalfW + baseMargin + (diveDir < 0 ? diveExtend : rollSin * 0.18);
  const maxX = sweeping ? Math.min(halfW - 1.2, 10.5) : goalHalfW - baseMargin - (diveDir > 0 ? diveExtend : rollSin * 0.18);
  let nx = x;
  let ny = y;
  let nz = z;
  let nvx = vx;
  let nvy = vy;
  let nvz = vz;
  let clamped = false;
  if (nx < minX) {
    nx = minX;
    if (nvx < 0) nvx = 0;
    clamped = true;
  } else if (nx > maxX) {
    nx = maxX;
    if (nvx > 0) nvx = 0;
    clamped = true;
  }
  const maxBoxDepth = sweeping ? 12.2 : 3.2;
  if (isNorth) {
    const minZ = goalZ + 0.55;
    const maxZ = goalZ + maxBoxDepth;
    if (nz < minZ) {
      nz = minZ;
      if (nvz < 0) nvz = 0;
      clamped = true;
    } else if (nz > maxZ) {
      nz = maxZ;
      if (nvz > 0) nvz = 0;
      clamped = true;
    }
  } else {
    const minZ = goalZ - maxBoxDepth;
    const maxZ = goalZ - 0.55;
    if (nz > maxZ) {
      nz = maxZ;
      if (nvz > 0) nvz = 0;
      clamped = true;
    } else if (nz < minZ) {
      nz = minZ;
      if (nvz < 0) nvz = 0;
      clamped = true;
    }
  }
  const maxY = Math.max(0.5, goalHeight - 0.95);
  if (ny < 0) {
    ny = 0;
    if (nvy < 0) nvy = 0;
    clamped = true;
  } else if (ny > maxY) {
    ny = maxY;
    if (nvy > 0) nvy = 0;
    clamped = true;
  }
  return { x: nx, y: ny, z: nz, vx: nvx, vy: nvy, vz: nvz, clamped, minX, maxX };
}
function enforceSolidPlayerBounds({
  pos,
  prevPos = null,
  vel = { x: 0, z: 0 },
  playerRadius = 0.42,
  pitch = DEFAULT_PITCH,
  playerY = 0
}) {
  const halfW = pitch?.halfW ?? 19;
  const halfL = pitch?.halfL ?? 26;
  const wallX = pitch?.wallX ?? halfW + 0.35 + playerRadius;
  const wallZ = pitch?.wallZ ?? halfL + 0.35 + playerRadius;
  const goalHalfW = pitch?.goalHalfW ?? 3.2;
  const goalDepth = pitch?.goalDepth ?? 1.9;
  const goalHeight = pitch?.goalHeight ?? 2.45;
  const postRadius = 0.088;
  const prevX = prevPos ? prevPos.x : pos.x;
  const prevZ = prevPos ? prevPos.z : pos.z;
  let px = pos.x;
  let pz = pos.z;
  let py = playerY;
  let vx = vel.x ?? 0;
  let vz = vel.z ?? 0;
  let hitWall = false;
  let hitPost = false;
  let hitNet = false;
  const maxX = wallX - playerRadius;
  const maxZ = wallZ - playerRadius;
  if (px > maxX) {
    px = maxX;
    if (vx > 0) vx = 0;
    hitWall = true;
  } else if (px < -maxX) {
    px = -maxX;
    if (vx < 0) vx = 0;
    hitWall = true;
  }
  if (pz > maxZ) {
    pz = maxZ;
    if (vz > 0) vz = 0;
    hitWall = true;
  } else if (pz < -maxZ) {
    pz = -maxZ;
    if (vz < 0) vz = 0;
    hitWall = true;
  }
  const netWallRadius = playerRadius + 0.08;
  for (const zSign of [-1, 1]) {
    const gz = zSign * halfL;
    const bz = gz + zSign * goalDepth;
    const segs = [
      { ax: -goalHalfW, az: gz, bx: -goalHalfW, bz },
      { ax: goalHalfW, az: gz, bx: goalHalfW, bz },
      { ax: -goalHalfW, az: bz, bx: goalHalfW, bz }
    ];
    for (const seg of segs) {
      const abx = seg.bx - seg.ax;
      const abz = seg.bz - seg.az;
      const abLenSq = abx * abx + abz * abz;
      const t = abLenSq > 1e-8 ? Math.max(0, Math.min(1, ((px - seg.ax) * abx + (pz - seg.az) * abz) / abLenSq)) : 0;
      const cx = seg.ax + abx * t;
      const cz = seg.az + abz * t;
      let dx = px - cx;
      let dz = pz - cz;
      let d = Math.hypot(dx, dz);
      if (d < netWallRadius) {
        if (d < 1e-6) {
          const pt = abLenSq > 1e-8 ? Math.max(0, Math.min(1, ((prevX - seg.ax) * abx + (prevZ - seg.az) * abz) / abLenSq)) : 0;
          dx = prevX - (seg.ax + abx * pt);
          dz = prevZ - (seg.az + abz * pt);
          d = Math.hypot(dx, dz);
        }
        const nx = d > 1e-6 ? dx / d : Math.abs(abx) < 1e-4 ? prevX >= seg.ax ? 1 : -1 : 0;
        const nz = d > 1e-6 ? dz / d : Math.abs(abz) < 1e-4 ? -zSign : 0;
        px = cx + nx * netWallRadius;
        pz = cz + nz * netWallRadius;
        const vn = vx * nx + vz * nz;
        if (vn < 0) {
          vx -= vn * nx;
          vz -= vn * nz;
        }
        hitNet = true;
        hitWall = true;
      }
    }
  }
  const posts = [
    { x: -goalHalfW, z: -halfL },
    { x: goalHalfW, z: -halfL },
    { x: -goalHalfW, z: halfL },
    { x: goalHalfW, z: halfL }
  ];
  const minPostDist = playerRadius + postRadius + 0.04;
  for (const post of posts) {
    const dx = px - post.x;
    const dz = pz - post.z;
    const d = Math.hypot(dx, dz);
    if (d < minPostDist) {
      const nx = d > 1e-6 ? dx / d : 0;
      const nz = d > 1e-6 ? dz / d : post.z < 0 ? 1 : -1;
      px = post.x + nx * minPostDist;
      pz = post.z + nz * minPostDist;
      const vn = vx * nx + vz * nz;
      if (vn < 0) {
        vx -= vn * nx;
        vz -= vn * nz;
      }
      hitPost = true;
    }
  }
  if (px > maxX) {
    px = maxX;
    if (vx > 0) vx = 0;
    hitWall = true;
  } else if (px < -maxX) {
    px = -maxX;
    if (vx < 0) vx = 0;
    hitWall = true;
  }
  if (pz > maxZ) {
    pz = maxZ;
    if (vz > 0) vz = 0;
    hitWall = true;
  } else if (pz < -maxZ) {
    pz = -maxZ;
    if (vz < 0) vz = 0;
    hitWall = true;
  }
  if (Math.abs(px) <= goalHalfW + playerRadius && Math.abs(Math.abs(pz) - halfL) <= playerRadius + 0.1) {
    const maxUnderCrossbarY = Math.max(0, goalHeight - 1.72);
    if (py > maxUnderCrossbarY && py < goalHeight + 0.15) {
      py = maxUnderCrossbarY;
      hitPost = true;
    }
  }
  return { pos: { x: px, z: pz }, vel: { x: vx, z: vz }, playerY: py, hitWall, hitPost, hitNet };
}
var BALL_GRAVITY = 7.2;
function clampBallToPlayablePitch({
  pos,
  vel,
  ballRadius = 0.165,
  pitch = DEFAULT_PITCH,
  restitution = 0.74,
  friction = 0.9,
  cornerCut = 4.2
}) {
  const halfW = pitch?.halfW ?? 19;
  const halfL = pitch?.halfL ?? 26;
  const goalHalfW = pitch?.goalHalfW ?? 3.2;
  const goalHeight = pitch?.goalHeight ?? 2.45;
  const goalDepth = pitch?.goalDepth ?? 1.9;
  const maxBallX = halfW - ballRadius;
  const maxBallZ = halfL - ballRadius;
  const maxGoalZ = halfL + goalDepth - ballRadius;
  let hitBorder = false;
  let hitCorner = false;
  let impactSpeed = 0;
  let normalX = 0;
  let normalZ = 0;
  if (Math.abs(pos.x) > maxBallX) {
    const s = Math.sign(pos.x) || 1;
    impactSpeed = Math.max(impactSpeed, Math.abs(vel.x || 0));
    pos.x = s * maxBallX;
    if ((vel.x || 0) * s > 0) {
      vel.x = -(vel.x || 0) * restitution;
      vel.z = (vel.z || 0) * friction;
    }
    hitBorder = true;
    normalX = -s;
  }
  const inGoalMouth = Math.abs(pos.x) < goalHalfW - ballRadius && (pos.y ?? ballRadius) < goalHeight;
  if (!inGoalMouth) {
    if (Math.abs(pos.z) > maxBallZ) {
      const s = Math.sign(pos.z) || 1;
      impactSpeed = Math.max(impactSpeed, Math.abs(vel.z || 0));
      pos.z = s * maxBallZ;
      if ((vel.z || 0) * s > 0) {
        vel.z = -(vel.z || 0) * restitution;
        vel.x = (vel.x || 0) * friction;
      }
      hitBorder = true;
      normalZ = -s;
    }
    if (cornerCut > 0.1) {
      const cornerLimit = maxBallX + maxBallZ - cornerCut;
      const sumAbs = Math.abs(pos.x) + Math.abs(pos.z);
      if (sumAbs > cornerLimit) {
        const sx = Math.sign(pos.x) || 1;
        const sz = Math.sign(pos.z) || 1;
        const invSqrt2 = 0.70710678;
        const cnx = -sx * invSqrt2;
        const cnz = -sz * invSqrt2;
        const pen = (sumAbs - cornerLimit) * invSqrt2;
        pos.x += cnx * pen;
        pos.z += cnz * pen;
        const vn = (vel.x || 0) * cnx + (vel.z || 0) * cnz;
        if (vn < 0) {
          impactSpeed = Math.max(impactSpeed, -vn);
          const cornerRestitution = Math.min(0.84, restitution + 0.06);
          const cornerTangential = 0.94;
          const vtX = (vel.x || 0) - vn * cnx;
          const vtZ = (vel.z || 0) - vn * cnz;
          vel.x = vtX * cornerTangential - vn * cornerRestitution * cnx;
          vel.z = vtZ * cornerTangential - vn * cornerRestitution * cnz;
        }
        hitBorder = true;
        hitCorner = true;
        normalX = cnx;
        normalZ = cnz;
      }
    }
  } else {
    const maxInGoalX = Math.max(0.2, goalHalfW - ballRadius - 0.04);
    if (Math.abs(pos.z) > halfL && Math.abs(pos.x) > maxInGoalX) {
      const s = Math.sign(pos.x) || 1;
      pos.x = s * maxInGoalX;
      if ((vel.x || 0) * s > 0) vel.x = -(vel.x || 0) * 0.25;
    }
    if (Math.abs(pos.z) > maxGoalZ) {
      const s = Math.sign(pos.z) || 1;
      pos.z = s * maxGoalZ;
      if ((vel.z || 0) * s > 0) vel.z = -(vel.z || 0) * 0.2;
    }
  }
  return { hitBorder, hitCorner, impactSpeed, normalX, normalZ, inGoalMouth };
}
function stepBallSpinAndMagnus({
  vel,
  angularVel,
  posY,
  ballRadius = 0.165,
  dt = 1 / 120,
  magnusCoeff = 0.019,
  out = null
} = {}) {
  const r = Math.max(0.05, ballRadius);
  const grounded = posY <= r + 0.028;
  let magnusX = 0;
  let magnusY = 0;
  let magnusZ = 0;
  if (grounded) {
    const targetWx = (vel.z || 0) / r;
    const targetWz = -(vel.x || 0) / r;
    const grip = 1 - Math.exp(-dt * 18);
    angularVel.x += (targetWx - angularVel.x) * grip;
    angularVel.z += (targetWz - angularVel.z) * grip;
    angularVel.y *= Math.exp(-dt * 4.5);
  } else {
    const wx = angularVel.x || 0;
    const wy = angularVel.y || 0;
    const wz = angularVel.z || 0;
    const vx = vel.x || 0;
    const vy = vel.y || 0;
    const vz = vel.z || 0;
    const cx = wy * vz - wz * vy;
    const cy = wz * vx - wx * vz;
    const cz = wx * vy - wy * vx;
    const maxHorizA = 6.2;
    const rawHoriz = Math.hypot(cx, cz) * magnusCoeff;
    const hScale = rawHoriz > maxHorizA ? magnusCoeff * maxHorizA / rawHoriz : magnusCoeff;
    magnusX = cx * hScale;
    magnusZ = cz * hScale;
    const rawVert = cy * magnusCoeff * 0.78;
    magnusY = Math.max(-4.8, Math.min(4.8, rawVert));
    vel.x += magnusX * dt;
    vel.y += magnusY * dt;
    vel.z += magnusZ * dt;
    const spinDecay = Math.exp(-dt * 0.38);
    angularVel.x *= spinDecay;
    angularVel.y *= spinDecay;
    angularVel.z *= spinDecay;
  }
  const spinSpeed = Math.hypot(angularVel.x, angularVel.y, angularVel.z);
  const ax = spinSpeed > 1e-4 ? angularVel.x / spinSpeed : 1;
  const ay = spinSpeed > 1e-4 ? angularVel.y / spinSpeed : 0;
  const az = spinSpeed > 1e-4 ? angularVel.z / spinSpeed : 0;
  if (out) {
    out.grounded = grounded;
    out.spinSpeed = spinSpeed;
    out.spinAxis.x = ax;
    out.spinAxis.y = ay;
    out.spinAxis.z = az;
    out.spinAngleRad = spinSpeed * dt;
    out.magnusAccel.x = magnusX;
    out.magnusAccel.y = magnusY;
    out.magnusAccel.z = magnusZ;
    return out;
  }
  return {
    grounded,
    spinSpeed,
    spinAxis: { x: ax, y: ay, z: az },
    spinAngleRad: spinSpeed * dt,
    magnusAccel: { x: magnusX, y: magnusY, z: magnusZ }
  };
}
function stepBallBounceSpin(vel, angularVel, ballRadius = 0.165, restitution = 0.72) {
  const r = Math.max(0.05, ballRadius);
  const impactVy = Math.abs(vel.y || 0);
  if (impactVy < 0.55) {
    vel.y = 0;
    return false;
  }
  const slipX = (vel.x || 0) + (angularVel.z || 0) * r;
  const slipZ = (vel.z || 0) - (angularVel.x || 0) * r;
  const gripLin = Math.min(0.36, 0.18 + impactVy * 0.025);
  const dvx = -slipX * gripLin;
  const dvz = -slipZ * gripLin;
  vel.x += dvx;
  vel.z += dvz;
  const hSpd = Math.hypot(vel.x, vel.z);
  if (hSpd > 0.6 && Math.abs(angularVel.y || 0) > 0.5) {
    const sideKick = Math.max(-2.2, Math.min(2.2, (angularVel.y || 0) * 0.065 * Math.min(1.5, impactVy * 0.25)));
    vel.x += -vel.z / hSpd * sideKick;
    vel.z += vel.x / hSpd * sideKick;
  }
  const torqueGain = 0.52;
  angularVel.x += slipZ / r * torqueGain;
  angularVel.z -= slipX / r * torqueGain;
  angularVel.y *= 0.72;
  const forwardDot = hSpd > 0.3 ? (dvx * vel.x + dvz * vel.z) / hSpd : 0;
  const bounceRest = Math.max(0.58, Math.min(0.78, restitution - forwardDot * 0.022));
  vel.y = impactVy * bounceRest;
  return true;
}
function resolvePlayerToPlayerCollisions(entities, { minCenterDist = 0.9, softFactor = 0.28, iterations = 3, pitch = DEFAULT_PITCH } = {}) {
  let pairContacts = 0;
  const n = entities.length;
  for (let iter = 0; iter < iterations; iter++) {
    for (let i = 0; i < n; i++) {
      const a = entities[i];
      for (let j = i + 1; j < n; j++) {
        const b = entities[j];
        if (Math.abs((a.y || 0) - (b.y || 0)) > 1.55) continue;
        let dx = b.x - a.x;
        let dz = b.z - a.z;
        let dist = Math.hypot(dx, dz);
        if (dist >= minCenterDist) continue;
        pairContacts += 1;
        let nx;
        let nz;
        if (dist > 1e-5) {
          nx = dx / dist;
          nz = dz / dist;
        } else {
          const ang = (i * 7 + j * 13) % 12 * (Math.PI / 6);
          nx = Math.cos(ang);
          nz = Math.sin(ang);
          dist = 0;
        }
        const overlap = minCenterDist - dist;
        const aWeight = a.isKeeper ? softFactor * 0.5 : b.isKeeper ? softFactor * 1.5 : softFactor;
        const bWeight = a.isKeeper ? softFactor * 1.5 : b.isKeeper ? softFactor * 0.5 : softFactor;
        a.x -= nx * overlap * aWeight;
        a.z -= nz * overlap * aWeight;
        b.x += nx * overlap * bWeight;
        b.z += nz * overlap * bWeight;
        const rvx = (b.vx || 0) - (a.vx || 0);
        const rvz = (b.vz || 0) - (a.vz || 0);
        const vn = rvx * nx + rvz * nz;
        if (vn < 0) {
          const imp = -vn;
          const vAW = a.isKeeper ? 0.25 : b.isKeeper ? 0.75 : 0.5;
          const vBW = 1 - vAW;
          a.vx = (a.vx || 0) - nx * imp * vAW;
          a.vz = (a.vz || 0) - nz * imp * vAW;
          b.vx = (b.vx || 0) + nx * imp * vBW;
          b.vz = (b.vz || 0) + nz * imp * vBW;
        }
      }
    }
    for (let i = 0; i < n; i++) {
      const e = entities[i];
      if (e.isKeeper) {
        const bnd = clampGoalkeeperSolidBounds({
          x: e.x,
          y: e.y || 0,
          z: e.z,
          vx: e.vx || 0,
          vy: e.vy || 0,
          vz: e.vz || 0,
          isNorth: !!e.isNorth,
          diveRollRad: e.diveRollRad || 0,
          diveDir: e.diveDir || 0,
          pitch
        });
        e.x = bnd.x;
        e.z = bnd.z;
        e.vx = bnd.vx;
        e.vz = bnd.vz;
      } else {
        const bnd = enforceSolidPlayerBounds({
          pos: { x: e.x, z: e.z },
          vel: { x: e.vx || 0, z: e.vz || 0 },
          playerRadius: 0.42,
          pitch,
          playerY: e.y || 0
        });
        e.x = bnd.pos.x;
        e.z = bnd.pos.z;
        e.vx = bnd.vel.x;
        e.vz = bnd.vel.z;
      }
    }
  }
  return { pairContacts };
}
function computeKnockbackImpulse({
  attackerVel = { x: 0, z: 0 },
  attackerFacing = { x: 0, z: -1 },
  powerActive = false,
  isSlideAttack = true
} = {}) {
  const avSpd = Math.hypot(attackerVel.x || 0, attackerVel.z || 0);
  const fLen = Math.hypot(attackerFacing.x || 0, attackerFacing.z || 0) || 1;
  let dirX = (attackerFacing.x || 0) / fLen;
  let dirZ = (attackerFacing.z || 0) / fLen;
  if (avSpd > 1.2) {
    dirX = (attackerVel.x || 0) / avSpd;
    dirZ = (attackerVel.z || 0) / avSpd;
  }
  const baseSpd = isSlideAttack ? 4.8 : 3.6;
  const speedBonus = Math.min(2.2, avSpd * 0.24) + (powerActive ? 1.15 : 0);
  const impulseSpeed = Math.max(4.5, Math.min(7.5, baseSpd + speedBonus));
  return {
    vx: dirX * impulseSpeed,
    vz: dirZ * impulseSpeed,
    dirX,
    dirZ,
    speed: impulseSpeed
  };
}

// ../../ref/games/games/league-of-football/src/fifaControls.js
var FIFA_CONTROL_CONFIG = {
  // Grounded speeds matched cleanly to SOMA-77 gait cycles (zero ice-skating!)
  normalRunSpeed: 5.6,
  phaseDashSpeed: 10.8,
  backpedalSpeed: 2.35,
  turnRateNormal: 2.95,
  // rad/s (~169 deg/s continuous smooth turning)
  turnRatePower: 2.65,
  // rad/s while power-sprinting
  accelNormal: 18.5,
  // snappy Rocket-League initial burst
  accelDash: 21,
  lateralGrip: 11.5,
  // weighty momentum-conserving lateral cut transfer
  reverseBrake: 14.5,
  // smooth athletic braking on 180-deg cuts
  airControlAccel: 4.2,
  // subtle mid-air directional nudge while preserving launch momentum!
  airHorizDrag: 0.22,
  // true horizontal momentum conservation through jumps & aerial headers
  stopDecel: 16.5,
  // natural turf deceleration (not stiff instant-halt)
  stopSnapSpeed: 0.12,
  // SOMA-77 gait synchronization thresholds & native speeds
  idleSpeedMax: 0.2,
  walkSpeedMax: 2.5,
  somaWalkNativeSpeed: 1.13,
  somaRunNativeSpeed: 3.43,
  // Two-phase Gravitational Ball Ownership (V15):
  // (a) Acquire ONLY by real physical touch (<= 0.74 m, ball.y <= 0.62 m). NEVER pull loose ball from afar!
  // (b) Once owned by carrierId, rock-solid leading-boot tracking keeps ball clearly ahead of feet
  //     (0.68m in 3P FIFA Pro Chase so legs never block it; 1.04m in 1P so looking straight ahead
  //     shows BOTH the ball AND the North Goal!).
  acquireTouchMaxDist: 1.22,
  acquireTouchMaxBallY: 1.18,
  magnetPullRadius: 2.15,
  magnetPullMaxBallY: 1.3,
  magnetPullAccel: 11.5,
  magnetPullChaseAccel: 16,
  autoChaseStealDist: 1.18,
  dribbleLeadNormal: 0.56,
  dribbleLeadPower: 0.56,
  dribbleLeadFirstPerson: 1.04,
  ownedMaxCarrierDist: 0.96,
  bootContactMinSep: 0.44,
  opponentStealDist: 0.58,
  stealGraceSec: 0.85,
  // Strict physical kick reach (no remote telekinetic strikes!)
  immediateKickHorizMax: 1.25,
  immediateKickVertMax: 1.25,
  aerialCarryTakeoffMaxDist: 1.85,
  ballGravity: 7.2,
  // Short bounded input buffer
  bufferMaxAgeSec: 0.18
};
function wrapAngle(a) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}
function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
function integrateMomentumVelocity({
  vx,
  vz,
  dirX,
  dirZ,
  hasInput,
  targetSpd,
  powerActive,
  turnAgilityMul,
  airborne,
  dt
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  let nvx = vx;
  let nvz = vz;
  if (airborne) {
    const airDrag = Math.exp(-dt * cfg.airHorizDrag);
    nvx *= airDrag;
    nvz *= airDrag;
    if (hasInput && targetSpd > 0.05) {
      const airRate = cfg.airControlAccel * Math.max(0.85, turnAgilityMul);
      const tvx = dirX * targetSpd;
      const tvz = dirZ * targetSpd;
      const maxDelta = airRate * dt;
      const dvx = tvx - nvx;
      const dvz = tvz - nvz;
      const dMag = Math.hypot(dvx, dvz);
      if (dMag > 1e-5) {
        const step2 = Math.min(dMag, maxDelta);
        nvx += dvx / dMag * step2;
        nvz += dvz / dMag * step2;
      }
    }
    return { vx: nvx, vz: nvz };
  }
  if (hasInput) {
    const curSpd = Math.hypot(vx, vz);
    const tvx = dirX * targetSpd;
    const tvz = dirZ * targetSpd;
    let rate = powerActive ? cfg.accelDash : cfg.accelNormal;
    if (curSpd > 0.8) {
      const align = (vx * dirX + vz * dirZ) / curSpd;
      if (align < -0.15) {
        rate = cfg.reverseBrake;
      } else if (align < 0.72) {
        const cutT = (0.72 - align) / 0.87;
        rate = rate * (1 - cutT) + cfg.lateralGrip * cutT;
      }
    }
    rate *= Math.max(0.88, Math.min(1.35, turnAgilityMul));
    const blend = 1 - Math.exp(-dt * rate);
    nvx = vx + (tvx - vx) * blend;
    nvz = vz + (tvz - vz) * blend;
  } else {
    const decel = Math.exp(-dt * cfg.stopDecel);
    nvx = vx * decel;
    nvz = vz * decel;
    if (Math.hypot(nvx, nvz) < cfg.stopSnapSpeed) {
      nvx = 0;
      nvz = 0;
    }
  }
  return { vx: nvx, vz: nvz };
}
function stepCameraRelativeMovement({
  vx,
  vz,
  facingX,
  facingZ,
  camYaw,
  // live camera forward yaw: forward = (sin(camYaw), cos(camYaw))
  forwardIn = 0,
  // [-1, +1] ArrowUp=+1, ArrowDown=-1, touchJoy.y
  rightIn = 0,
  // [-1, +1] ArrowRight=+1, ArrowLeft=-1, touchJoy.x
  powerActive = false,
  speedMul = 1,
  turnAgilityMul = 1,
  airborne = false,
  dt = 1 / 120
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  const fi = clamp(forwardIn, -1, 1);
  const ri = clamp(rightIn, -1, 1);
  const mag = Math.hypot(fi, ri);
  let nfx = facingX;
  let nfz = facingZ;
  let yawRate = 0;
  let dirX = 0;
  let dirZ = 0;
  let targetSpd = 0;
  const hasInput = mag > 0.04;
  if (hasInput) {
    const camFwdX = Math.sin(camYaw);
    const camFwdZ = Math.cos(camYaw);
    const camRightX = -Math.cos(camYaw);
    const camRightZ = Math.sin(camYaw);
    dirX = camFwdX * fi + camRightX * ri;
    dirZ = camFwdZ * fi + camRightZ * ri;
    const dLen = Math.hypot(dirX, dirZ) || 1;
    dirX /= dLen;
    dirZ /= dLen;
    const throttle = Math.min(1, mag);
    targetSpd = (powerActive ? cfg.phaseDashSpeed : cfg.normalRunSpeed) * speedMul * throttle;
    const curYaw = Math.atan2(facingX, facingZ);
    const wantYaw = Math.atan2(dirX, dirZ);
    let yawDiff = wrapAngle(wantYaw - curYaw);
    if (Math.abs(Math.abs(yawDiff) - Math.PI) < 0.01) yawDiff = Math.PI - 0.01;
    const turnAlpha = 1 - Math.exp(-dt * (airborne ? 6 : 14.5) * turnAgilityMul);
    const stepYaw = yawDiff * turnAlpha;
    const nextYaw = wrapAngle(curYaw + stepYaw);
    yawRate = dt > 1e-5 ? stepYaw / dt : 0;
    nfx = Math.sin(nextYaw);
    nfz = Math.cos(nextYaw);
  }
  const velNext = integrateMomentumVelocity({
    vx,
    vz,
    dirX,
    dirZ,
    hasInput,
    targetSpd,
    powerActive,
    turnAgilityMul,
    airborne,
    dt
  });
  const nextSpd = Math.hypot(velNext.vx, velNext.vz);
  const bodyLeanRoll = airborne ? 0 : clamp(-nextSpd * yawRate * 85e-4, -0.32, 0.32);
  return {
    vx: velNext.vx,
    vz: velNext.vz,
    facingX: nfx,
    facingZ: nfz,
    yaw: Math.atan2(nfx, nfz),
    bodyLeanRoll,
    runningStraightBack: fi < -0.5 && Math.abs(ri) < 0.2,
    turning: Math.abs(ri) > 0.05
  };
}
function canAcquireBallByTouch({
  playerPos,
  ballPos,
  ballVel = { x: 0, z: 0 },
  possessionLockTimer = 0,
  stunCooldown = 0
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  if (possessionLockTimer > 0 || stunCooldown > 0) return false;
  const ballY = ballPos.y ?? 0.165;
  if (ballY > cfg.acquireTouchMaxBallY) return false;
  const dist = Math.hypot(ballPos.x - playerPos.x, ballPos.z - playerPos.z);
  if (dist > cfg.acquireTouchMaxDist) return false;
  const bSpd = Math.hypot(ballVel.x || 0, ballVel.z || 0);
  if (bSpd > 16.5) return false;
  return true;
}
function stepGravitationalOwnedBall({
  carrierPos,
  carrierVel,
  carrierFacing,
  carrierJumpY = 0,
  ballPos,
  ballVel,
  ballRadius = 0.165,
  powerActive = false,
  firstPersonCarrier = false,
  pitch = { halfW: 19, halfL: 26 },
  dt = 1 / 60
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  const fLen = Math.hypot(carrierFacing.x, carrierFacing.z) || 1;
  const fx = carrierFacing.x / fLen;
  const fz = carrierFacing.z / fLen;
  const carrierSpd = Math.hypot(carrierVel?.x || 0, carrierVel?.z || 0);
  const sprintFrac = clamp(carrierSpd / 9.5, 0, 1);
  const lead = firstPersonCarrier ? cfg.dribbleLeadFirstPerson : cfg.dribbleLeadNormal + sprintFrac * (cfg.dribbleLeadPower - cfg.dribbleLeadNormal);
  const maxPitchX = (pitch?.halfW ?? 19) - ballRadius;
  const maxPitchZ = (pitch?.halfL ?? 26) - ballRadius;
  const targetX = clamp(carrierPos.x + fx * lead, -maxPitchX, maxPitchX);
  const targetZ = clamp(carrierPos.z + fz * lead, -maxPitchZ, maxPitchZ);
  const isAirborne = carrierJumpY > 0.08;
  const targetY = isAirborne ? Math.max(ballRadius + 0.35, carrierJumpY + 0.65) : ballRadius;
  const errX = targetX - ballPos.x;
  const errZ = targetZ - ballPos.z;
  const errY = targetY - (ballPos.y ?? ballRadius);
  const alphaH = 1 - Math.exp(-dt * 18);
  let stepX = errX * alphaH;
  let stepZ = errZ * alphaH;
  const stepLen = Math.hypot(stepX, stepZ);
  const maxStep = Math.min(0.52, Math.max(0.18, carrierSpd * dt + 0.14));
  if (stepLen > maxStep) {
    const sc = maxStep / stepLen;
    stepX *= sc;
    stepZ *= sc;
  }
  let outX = ballPos.x + stepX;
  let outZ = ballPos.z + stepZ;
  let nvx = carrierVel.x || 0;
  let nvz = carrierVel.z || 0;
  let nvy = 0;
  let outY = ballPos.y ?? ballRadius;
  if (isAirborne || outY > ballRadius + 0.04) {
    const alphaY = 1 - Math.exp(-dt * 18);
    const prevY = outY;
    outY = Math.max(ballRadius, outY + errY * alphaY);
    nvy = dt > 1e-5 ? clamp((outY - prevY) / dt, -14, 16) : 0;
  } else {
    outY = ballRadius;
  }
  const maxTether = firstPersonCarrier ? Math.max(1.18, lead + 0.14) : Math.max(cfg.ownedMaxCarrierDist ?? 0.96, lead + 0.12);
  const cDx = outX - carrierPos.x;
  const cDz = outZ - carrierPos.z;
  const cDist = Math.hypot(cDx, cDz);
  if (cDist > maxTether) {
    const sc = maxTether / cDist;
    outX = carrierPos.x + cDx * sc;
    outZ = carrierPos.z + cDz * sc;
  }
  const sepDx = outX - carrierPos.x;
  const sepDz = outZ - carrierPos.z;
  const sepD = Math.hypot(sepDx, sepDz);
  const minSep = Math.max(cfg.bootContactMinSep, 0.3 + ballRadius);
  if (sepD < minSep) {
    const nx = sepD > 1e-4 ? sepDx / sepD : fx;
    const nz = sepD > 1e-4 ? sepDz / sepD : fz;
    outX = carrierPos.x + nx * minSep;
    outZ = carrierPos.z + nz * minSep;
  }
  outX = clamp(outX, -maxPitchX, maxPitchX);
  outZ = clamp(outZ, -maxPitchZ, maxPitchZ);
  if (Math.hypot(nvx, nvz) < Math.hypot(carrierVel.x || 0, carrierVel.z || 0) * 0.65) {
    nvx = carrierVel.x || 0;
    nvz = carrierVel.z || 0;
  }
  return {
    x: outX,
    y: outY,
    z: outZ,
    vx: nvx,
    vy: nvy,
    vz: nvz,
    airborneAura: isAirborne
  };
}
function evaluateAttackInjury({
  impactSpeed = 0,
  attackerPowerActive = false,
  attackerFacing = { x: 0, z: -1 },
  victimFacing = { x: 0, z: -1 },
  isSlideAttack = true
}) {
  const afLen = Math.hypot(attackerFacing.x || 0, attackerFacing.z || 0) || 1;
  const vfLen = Math.hypot(victimFacing.x || 0, victimFacing.z || 0) || 1;
  const fromBehindDot = (attackerFacing.x || 0) / afLen * ((victimFacing.x || 0) / vfLen) + (attackerFacing.z || 0) / afLen * ((victimFacing.z || 0) / vfLen);
  const injured = isSlideAttack && (impactSpeed >= 6.2 || attackerPowerActive || fromBehindDot > 0.35);
  return {
    injured,
    injuredDurationSec: injured ? 3.2 : 0,
    stunDurationSec: injured ? 3.2 : 1.15,
    fromBehindDot
  };
}
function computeDeterministicShotPlan({
  ballPos,
  aimDir,
  charge = 0.5,
  mode = "shoot",
  powerActive = false,
  energy = 100,
  pitch = { goalHalfW: 3.2, northGoalZ: -26, halfW: 19, halfL: 26 }
}) {
  const goalHalfW = pitch.goalHalfW ?? 3.2;
  const northGoalZ = pitch.northGoalZ ?? -26;
  const c = clamp(charge, 0, 1);
  const ux = aimDir?.x ?? 0;
  const uz = aimDir?.z ?? -1;
  const toGoalX = 0 - ballPos.x;
  const toGoalZ = northGoalZ - ballPos.z;
  const toGoalDist = Math.hypot(toGoalX, toGoalZ) || 1;
  const gx = toGoalX / toGoalDist;
  const gz = toGoalZ / toGoalDist;
  const goalAlign = ux * gx + uz * gz;
  let targetX;
  let targetZ;
  if (mode === "aerial" || goalAlign >= 0.3) {
    const lateralBias = clamp(ux * 1.15, -1, 1);
    targetX = lateralBias * (goalHalfW * 0.84);
    targetZ = northGoalZ;
  } else {
    targetX = ballPos.x + ux * 16;
    targetZ = ballPos.z + uz * 16;
  }
  const distToTarget = Math.hypot(targetX - ballPos.x, targetZ - ballPos.z);
  const fluxBoost = powerActive && energy >= 12 && mode !== "chip";
  let speed;
  let lift;
  let power;
  if (mode === "chip") {
    const flightT = clamp(distToTarget / 10.5, 1.2, 1.85);
    speed = clamp(distToTarget / flightT, 8.8, 14.5);
    lift = 7.4 + Math.min(1.4, distToTarget * 0.04);
    power = 1.25;
  } else if (mode === "aerial") {
    speed = powerActive || energy >= 18 ? 26 + c * 4.5 : 20 + c * 3.5;
    const flightT = Math.max(0.32, distToTarget / speed);
    const targetY = 1.05 + c * 0.65;
    lift = clamp((targetY - ballPos.y + 0.5 * FIFA_CONTROL_CONFIG.ballGravity * flightT * flightT) / flightT, -8.5, 5);
    power = 1.85;
  } else if (fluxBoost) {
    speed = 23.5 + c * 6;
    lift = 1.8 + c * 2.1;
    power = 1.85;
  } else {
    speed = 16.5 + c * 9;
    lift = 0.95 + c * 2.65;
    power = 1.3 + c * 0.6;
  }
  return {
    targetX: Number(targetX.toFixed(3)),
    targetZ: Number(targetZ.toFixed(3)),
    speed: Number(speed.toFixed(2)),
    lift: Number(lift.toFixed(2)),
    power: Number(power.toFixed(2)),
    flux: fluxBoost
  };
}

// ../../ref/games/games/league-of-football/src/goalkeeperAI.js
var GRAVITY = BALL_GRAVITY;
var MEASURED_GLOVE_GEOM = {
  sourceAsset: "game/assets/player_soma77.glb",
  wristToMiddleKnuckleM: 0.0326,
  wristToMiddleTipM: 0.1915,
  gloveCapsuleRadiusM: 0.065,
  palmSphereRadiusM: 0.115
};
var clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
function closestBetweenSegments(p1, q1, p2, q2) {
  const d1x = q1.x - p1.x, d1y = q1.y - p1.y, d1z = q1.z - p1.z;
  const d2x = q2.x - p2.x, d2y = q2.y - p2.y, d2z = q2.z - p2.z;
  const rx = p1.x - p2.x, ry = p1.y - p2.y, rz = p1.z - p2.z;
  const a = d1x * d1x + d1y * d1y + d1z * d1z;
  const e = d2x * d2x + d2y * d2y + d2z * d2z;
  const f = d2x * rx + d2y * ry + d2z * rz;
  let s = 0;
  let t = 0;
  const EPS = 1e-8;
  if (a <= EPS && e <= EPS) {
    s = 0;
    t = 0;
  } else if (a <= EPS) {
    s = 0;
    t = clamp01(f / e);
  } else {
    const c = d1x * rx + d1y * ry + d1z * rz;
    if (e <= EPS) {
      t = 0;
      s = clamp01(-c / a);
    } else {
      const b = d1x * d2x + d1y * d2y + d1z * d2z;
      const denom = a * e - b * b;
      s = denom !== 0 ? clamp01((b * f - c * e) / denom) : 0;
      t = (b * s + f) / e;
      if (t < 0) {
        t = 0;
        s = clamp01(-c / a);
      } else if (t > 1) {
        t = 1;
        s = clamp01((b - c) / a);
      }
    }
  }
  const c1 = { x: p1.x + d1x * s, y: p1.y + d1y * s, z: p1.z + d1z * s };
  const c2 = { x: p2.x + d2x * t, y: p2.y + d2y * t, z: p2.z + d2z * t };
  const dist = Math.hypot(c1.x - c2.x, c1.y - c2.y, c1.z - c2.z);
  return { s, t, c1, c2, dist };
}
function predictGoalLineIntercept(ballPos, ballVel, goalLineZ, goalHalfW = 3.2, goalHeight = 2.45, gravity = GRAVITY, ballRadius = 0.165, maxHorizonSec = 2.2) {
  const towardNorth = goalLineZ < 0;
  const dz = goalLineZ - ballPos.z;
  const vzToward = towardNorth ? -ballVel.z : ballVel.z;
  const distToward = towardNorth ? -dz : dz;
  if (vzToward <= 0.6 || distToward < -0.5) {
    return { willCross: false, tHit: Infinity, xHit: ballPos.x, yHit: ballPos.y, inMouth: false, speedAtCross: 0 };
  }
  let x = ballPos.x;
  let y = ballPos.y;
  let z = ballPos.z;
  let vx = ballVel.x;
  let vy = ballVel.y;
  let vz = ballVel.z;
  const dt = 1 / 120;
  let t = 0;
  while (t < maxHorizonSec) {
    const prevZ = z;
    vy -= gravity * dt;
    x += vx * dt;
    y += vy * dt;
    z += vz * dt;
    t += dt;
    if (y < ballRadius) {
      y = ballRadius;
      if (vy < -0.55) vy *= -0.58;
      else vy = 0;
      const drag = Math.exp(-dt * 0.65);
      vx *= drag;
      vz *= drag;
    }
    const crossed = towardNorth ? prevZ >= goalLineZ && z <= goalLineZ : prevZ <= goalLineZ && z >= goalLineZ;
    if (crossed) {
      const frac = Math.abs(z - prevZ) > 1e-6 ? Math.abs(goalLineZ - prevZ) / Math.abs(z - prevZ) : 1;
      const tHit = t - dt * (1 - frac);
      const xHit = x - vx * dt * (1 - frac);
      const yHit = Math.max(ballRadius, y - vy * dt * (1 - frac));
      const inMouth = Math.abs(xHit) <= goalHalfW + 0.55 && yHit <= goalHeight + 0.45;
      return {
        willCross: true,
        tHit,
        xHit,
        yHit,
        inMouth,
        speedAtCross: Math.hypot(vx, vy, vz)
      };
    }
  }
  return { willCross: false, tHit: Infinity, xHit: x, yHit: y, inMouth: false, speedAtCross: Math.hypot(vx, vy, vz) };
}
function evaluateSweptGloveContact(ballPrev, ballPos, ballVel, renderedGloves, ballRadius = 0.165, gloveCapsuleRadius = MEASURED_GLOVE_GEOM.gloveCapsuleRadiusM) {
  if (!renderedGloves || !renderedGloves.length) return null;
  const contactThresholdM = ballRadius + gloveCapsuleRadius;
  let best = null;
  for (let i = 0; i < renderedGloves.length; i++) {
    const g = renderedGloves[i];
    if (!g || !g.wrist || !g.tip) continue;
    const hit = closestBetweenSegments(ballPrev, ballPos, g.wrist, g.tip);
    if (hit.dist <= contactThresholdM) {
      if (!best || hit.s < best.sweptT || Math.abs(hit.s - best.sweptT) < 1e-4 && hit.dist < best.actualHandDistM) {
        const palm = g.palm || {
          x: (g.wrist.x + g.tip.x) * 0.5,
          y: (g.wrist.y + g.tip.y) * 0.5,
          z: (g.wrist.z + g.tip.z) * 0.5
        };
        const palmDist = Math.hypot(hit.c1.x - palm.x, hit.c1.y - palm.y, hit.c1.z - palm.z);
        best = {
          handIndex: i,
          sweptT: Number(hit.s.toFixed(4)),
          gloveU: Number(hit.t.toFixed(4)),
          actualHandDistM: Number(hit.dist.toFixed(4)),
          palmCenterDistM: Number(palmDist.toFixed(4)),
          contactThresholdM: Number(contactThresholdM.toFixed(4)),
          contactPoint: hit.c1,
          glovePoint: hit.c2
        };
      }
    }
  }
  if (!best) return null;
  const ballSpeed = Math.hypot(ballVel.x, ballVel.y, ballVel.z);
  const kind = ballSpeed <= 18.5 ? "catch" : "parry";
  return {
    kind,
    ballSpeed: Number(ballSpeed.toFixed(2)),
    ...best
  };
}
function createGoalkeeperState({ team = "rival", goalZ = -26, homeX = 0 } = {}) {
  const isNorth = goalZ < 0;
  const guardZ = isNorth ? goalZ + 1.35 : goalZ - 1.35;
  return {
    team,
    isNorth,
    goalZ,
    guardZ,
    state: "ready",
    // 'ready' | 'shuffle' | 'rush_collect' | 'dive_jump' | 'reach' | 'catch_hold' | 'parry_recover' | 'release_pass'
    stateTimer: 0,
    rushSpeed: 0,
    x: homeX,
    y: 0,
    z: guardZ,
    vx: 0,
    vy: 0,
    vz: 0,
    diveDir: 0,
    diveRollRad: 0,
    diveBlend: 0,
    recoverBlend: 0,
    shufflePhase: 0,
    shuffleAmp: 0,
    shuffleDir: 0,
    catchCradle: 0,
    throwSwing: 0,
    ballTrackX: 0,
    crouchDrop: 0,
    predictedX: homeX,
    predictedY: 1,
    predictedT: Infinity,
    reachTarget: { x: homeX, y: 1.15, z: guardZ },
    reachWeight: 0,
    contactCooldown: 0,
    // Continuous catch-to-hold anchor state (anchored at ACTUAL hand contact, zero chest snap!)
    catchOffsetFromMidPalm: { x: 0, y: 0, z: 0 },
    catchBlend: 0,
    lastHoldBallPos: null,
    savesCount: 0,
    catchesCount: 0,
    parriesCount: 0
  };
}
function stepGoalkeeperIntent(gk, { ball, dt, pitch, carrierTeam = null } = {}) {
  const goalHalfW = pitch?.goalHalfW ?? 3.2;
  const goalHeight = pitch?.goalHeight ?? 2.45;
  const faceSign = gk.isNorth ? 1 : -1;
  gk.stateTimer += dt;
  gk.contactCooldown = Math.max(0, gk.contactCooldown - dt);
  gk.rushSpeed = 0;
  const ballSpd = Math.hypot(ball.vx || 0, ball.vy || 0, ball.vz || 0);
  const ballDistFromGoalZ = Math.abs(ball.z - gk.goalZ);
  const ballInSweepZone = ballDistFromGoalZ <= 11.5 && Math.abs(ball.x) <= 9.5 && ballSpd < 6.5 && carrierTeam !== gk.team && gk.contactCooldown <= 0;
  const pred = predictGoalLineIntercept(
    ball,
    { x: ball.vx, y: ball.vy, z: ball.vz },
    gk.guardZ,
    goalHalfW,
    goalHeight,
    GRAVITY,
    ball.r ?? 0.165
  );
  if (pred.willCross && pred.inMouth) {
    gk.predictedX = Math.max(-goalHalfW + 0.25, Math.min(goalHalfW - 0.25, pred.xHit));
    gk.predictedY = Math.max(0.25, Math.min(goalHeight + 0.1, pred.yHit));
    gk.predictedT = pred.tHit;
  } else {
    gk.predictedX = Math.max(-goalHalfW + 0.55, Math.min(goalHalfW - 0.55, ball.x * 0.55));
    gk.predictedY = Math.max(0.9, Math.min(1.8, ball.y));
    gk.predictedT = Infinity;
  }
  const targetTrackX = Math.max(-1, Math.min(1, (ball.x - gk.x) / 6));
  gk.ballTrackX += (targetTrackX - gk.ballTrackX) * Math.min(1, dt * 8);
  if (gk.state === "release_pass") {
    gk.vx *= Math.exp(-dt * 9);
    gk.vz *= Math.exp(-dt * 9);
    gk.diveRollRad *= Math.exp(-dt * 10);
    gk.diveBlend *= Math.exp(-dt * 10);
    gk.recoverBlend *= Math.exp(-dt * 10);
    gk.catchCradle *= Math.exp(-dt * 14);
    gk.shuffleAmp *= Math.exp(-dt * 12);
    gk.crouchDrop *= Math.exp(-dt * 8);
    gk.reachWeight = Math.max(0, gk.reachWeight - dt * 5);
    gk.throwSwing = clamp01(gk.stateTimer / 0.38);
    if (gk.stateTimer >= 0.38) {
      gk.state = "ready";
      gk.stateTimer = 0;
      gk.throwSwing = 0;
    }
  } else if (gk.state === "catch_hold") {
    gk.vx *= Math.exp(-dt * 9);
    gk.vz *= Math.exp(-dt * 9);
    gk.x += gk.vx * dt;
    gk.z += gk.vz * dt;
    if (gk.y > 0) {
      gk.vy -= GRAVITY * dt;
      gk.y = Math.max(0, gk.y + gk.vy * dt);
      if (gk.y === 0) gk.vy = 0;
    }
    gk.diveRollRad *= Math.exp(-dt * 6.5);
    gk.diveBlend *= Math.exp(-dt * 6.5);
    gk.recoverBlend *= Math.exp(-dt * 8);
    gk.shuffleAmp *= Math.exp(-dt * 12);
    gk.throwSwing = 0;
    gk.catchCradle += (1 - gk.catchCradle) * (1 - Math.exp(-dt * 10));
    gk.crouchDrop *= Math.exp(-dt * 7);
    const cradleTarget = { x: gk.x, y: gk.y + 1.14, z: gk.z + faceSign * 0.34 };
    const pullAlpha = 1 - Math.exp(-dt * 7.5);
    gk.reachTarget = {
      x: gk.reachTarget.x + (cradleTarget.x - gk.reachTarget.x) * pullAlpha,
      y: gk.reachTarget.y + (cradleTarget.y - gk.reachTarget.y) * pullAlpha,
      z: gk.reachTarget.z + (cradleTarget.z - gk.reachTarget.z) * pullAlpha
    };
    gk.reachWeight = Math.max(0.6, gk.reachWeight);
  } else if (gk.state === "parry_recover") {
    gk.vx *= Math.exp(-dt * 6.5);
    gk.vz *= Math.exp(-dt * 6.5);
    gk.x = Math.max(-goalHalfW + 0.35, Math.min(goalHalfW - 0.35, gk.x + gk.vx * dt));
    if (gk.y > 0) {
      gk.vy -= GRAVITY * dt;
      gk.y = Math.max(0, gk.y + gk.vy * dt);
      if (gk.y === 0) gk.vy = 0;
    }
    const recU = clamp01(gk.stateTimer / 0.58);
    gk.diveRollRad *= Math.exp(-dt * 5.2);
    gk.diveBlend *= Math.exp(-dt * 5.2);
    gk.recoverBlend = Math.sin(Math.PI * recU);
    gk.catchCradle *= Math.exp(-dt * 10);
    gk.shuffleAmp *= Math.exp(-dt * 10);
    gk.throwSwing = 0;
    gk.crouchDrop *= Math.exp(-dt * 6);
    gk.reachWeight = Math.max(0, gk.reachWeight - dt * 3);
    if (gk.stateTimer >= 0.58 && gk.y <= 0.02) {
      gk.state = "ready";
      gk.stateTimer = 0;
      gk.diveRollRad = 0;
      gk.diveBlend = 0;
      gk.recoverBlend = 0;
      gk.diveDir = 0;
    }
  } else if (gk.state === "dive_jump" || gk.state === "reach") {
    const nearPlane = Math.abs(ball.z - gk.z) < 2.2;
    gk.reachTarget = nearPlane ? {
      x: ball.x,
      y: Math.max(0.2, ball.y),
      z: Math.max(gk.goalZ + (gk.isNorth ? 0.35 : -2.6), Math.min(gk.goalZ + (gk.isNorth ? 2.6 : -0.35), ball.z))
    } : { x: gk.predictedX, y: gk.predictedY, z: gk.guardZ };
    gk.reachWeight = Math.min(1, gk.reachWeight + dt * 11.5);
    gk.catchCradle *= Math.exp(-dt * 12);
    gk.recoverBlend *= Math.exp(-dt * 10);
    gk.throwSwing = 0;
    if (gk.state === "dive_jump") {
      gk.vy -= GRAVITY * dt;
      gk.x += gk.vx * dt;
      gk.y += gk.vy * dt;
      gk.z += gk.vz * dt;
      if (gk.y <= 0) {
        gk.y = 0;
        gk.vy = 0;
        gk.vx *= 0.65;
      }
      const targetRoll = gk.diveDir * (gk.predictedY < 0.75 ? 1.22 : gk.predictedY < 1.25 ? 1.04 : 0.72);
      gk.diveRollRad += (targetRoll - gk.diveRollRad) * Math.min(1, dt * 11);
      gk.diveBlend += (1 - gk.diveBlend) * Math.min(1, dt * 12);
      gk.shuffleAmp *= Math.exp(-dt * 14);
    } else {
      const dx = gk.predictedX - gk.x;
      const maxSpd = 5.4;
      gk.vx = Math.max(-maxSpd, Math.min(maxSpd, dx * 7.2));
      gk.x += gk.vx * dt;
      gk.z += (gk.guardZ - gk.z) * Math.min(1, dt * 6);
      gk.diveRollRad += (Math.max(-0.32, Math.min(0.32, dx * 0.24)) - gk.diveRollRad) * Math.min(1, dt * 9);
      gk.diveBlend += (0.28 - gk.diveBlend) * Math.min(1, dt * 9);
      const wantCrouch = gk.predictedY < 0.8 ? Math.min(0.32, (0.8 - gk.predictedY) * 0.52) : 0;
      gk.crouchDrop += (wantCrouch - gk.crouchDrop) * Math.min(1, dt * 12);
      gk.shuffleAmp += (clamp01(Math.abs(gk.vx) / 3.4) * 0.5 - gk.shuffleAmp) * Math.min(1, dt * 10);
      if (Math.abs(gk.vx) > 0.15) {
        gk.shuffleDir = Math.sign(gk.vx);
        gk.shufflePhase += dt * Math.min(11, Math.abs(gk.vx) * 2.2);
      }
    }
    gk.x = Math.max(-goalHalfW + 0.25, Math.min(goalHalfW - 0.25, gk.x));
    const maxDiveTime = gk.state === "dive_jump" ? 0.72 : 0.55;
    const ballPast = gk.isNorth ? ball.z < gk.goalZ - 0.2 : ball.z > gk.goalZ + 0.2;
    if (gk.stateTimer >= maxDiveTime || ballPast || !pred.willCross && gk.stateTimer > 0.34) {
      gk.state = "parry_recover";
      gk.stateTimer = 0;
    }
  } else if (gk.state === "rush_collect") {
    gk.diveRollRad *= Math.exp(-dt * 10);
    gk.diveBlend *= Math.exp(-dt * 10);
    gk.recoverBlend *= Math.exp(-dt * 10);
    gk.catchCradle *= Math.exp(-dt * 12);
    gk.shuffleAmp *= Math.exp(-dt * 12);
    gk.throwSwing = 0;
    gk.y = Math.max(0, gk.y - dt * 5);
    const staySweep = ballDistFromGoalZ <= 12.2 && Math.abs(ball.x) <= 10.2 && ballSpd < 8.2 && carrierTeam !== gk.team && gk.contactCooldown <= 0;
    if (pred.willCross && pred.inMouth && pred.tHit <= 0.45 && ballSpd >= 7) {
      gk.state = "ready";
      gk.stateTimer = 0;
    } else if (!staySweep) {
      gk.state = "ready";
      gk.stateTimer = 0;
    } else {
      const tx = ball.x + (ball.vx || 0) * 0.14;
      const tz = ball.z + (ball.vz || 0) * 0.14;
      const dx = tx - gk.x;
      const dz = tz - gk.z;
      const d = Math.hypot(dx, dz);
      const sweepSpd = 6.4;
      if (d > 0.05) {
        const wantSpd = Math.min(sweepSpd, Math.max(2.6, d * 5.2));
        const accel = 1 - Math.exp(-dt * 12);
        gk.vx += (dx / d * wantSpd - gk.vx) * accel;
        gk.vz += (dz / d * wantSpd - gk.vz) * accel;
      } else {
        gk.vx *= Math.exp(-dt * 12);
        gk.vz *= Math.exp(-dt * 12);
      }
      gk.x += gk.vx * dt;
      gk.z += gk.vz * dt;
      gk.rushSpeed = Math.hypot(gk.vx, gk.vz);
      gk.crouchDrop += ((d < 1.8 ? 0.24 : 0.06) - gk.crouchDrop) * Math.min(1, dt * 10);
      gk.reachTarget = { x: ball.x, y: Math.max(0.22, ball.y), z: ball.z };
      gk.reachWeight = d < 1.85 ? 0.86 : 0.25;
    }
  } else {
    gk.diveRollRad *= Math.exp(-dt * 8);
    gk.diveBlend *= Math.exp(-dt * 8);
    gk.recoverBlend *= Math.exp(-dt * 8);
    gk.catchCradle *= Math.exp(-dt * 10);
    gk.throwSwing = 0;
    gk.crouchDrop *= Math.exp(-dt * 8);
    gk.reachWeight *= Math.exp(-dt * 8);
    gk.y = Math.max(0, gk.y - dt * 5);
    const dxGoal = gk.predictedX - gk.x;
    const dzGoal = gk.guardZ - gk.z;
    const distX = Math.abs(dxGoal);
    if (ballInSweepZone && !(pred.willCross && pred.inMouth && pred.tHit <= 0.42 && ballSpd >= 6.5)) {
      gk.state = "rush_collect";
      gk.stateTimer = 0;
      const dx = ball.x - gk.x;
      const dz = ball.z - gk.z;
      const d = Math.hypot(dx, dz) || 1;
      gk.vx = dx / d * 6;
      gk.vz = dz / d * 6;
      gk.x += gk.vx * dt;
      gk.z += gk.vz * dt;
      gk.rushSpeed = Math.hypot(gk.vx, gk.vz);
      gk.reachTarget = { x: ball.x, y: Math.max(0.22, ball.y), z: ball.z };
      gk.reachWeight = d < 1.85 ? 0.85 : 0.25;
    } else if (pred.willCross && pred.inMouth && pred.tHit <= 0.48) {
      const needDive = distX > 0.72 || gk.predictedY > 1.7;
      if (needDive) {
        gk.state = "dive_jump";
        gk.stateTimer = 0;
        gk.diveDir = distX > 0.25 ? Math.sign(dxGoal) : 0;
        const reqVx = dxGoal / Math.max(0.24, pred.tHit);
        gk.vx = Math.max(-6.2, Math.min(6.2, reqVx));
        gk.vz = 0;
        const needLift = Math.max(0, gk.predictedY - 1.38);
        gk.vy = needLift > 0.08 ? Math.min(5.6, Math.sqrt(2 * GRAVITY * (needLift + 0.22))) : gk.predictedY < 0.75 ? 0.35 : 1.75;
        gk.reachTarget = { x: gk.predictedX, y: gk.predictedY, z: gk.guardZ };
        gk.reachWeight = 0.7;
      } else {
        gk.state = "reach";
        gk.stateTimer = 0;
        gk.diveDir = Math.sign(dxGoal);
        gk.reachTarget = { x: gk.predictedX, y: gk.predictedY, z: gk.guardZ };
        gk.reachWeight = 0.78;
      }
    } else {
      const shuffleSpd = pred.willCross && pred.inMouth ? 5.6 : 4.8;
      const returningHome = Math.abs(dzGoal) > 1.8 || Math.abs(gk.x) > goalHalfW;
      const moveX = Math.max(-shuffleSpd, Math.min(shuffleSpd, dxGoal * 5.2));
      const moveZ = Math.max(-5.6, Math.min(5.6, dzGoal * 4.2));
      gk.vx = moveX;
      gk.vz = moveZ;
      gk.x += gk.vx * dt;
      gk.z += gk.vz * dt;
      if (!returningHome) {
        gk.x = Math.max(-goalHalfW + 0.45, Math.min(goalHalfW - 0.45, gk.x));
      }
      gk.rushSpeed = returningHome ? Math.hypot(gk.vx, gk.vz) : 0;
      gk.state = Math.abs(moveX) > 0.35 || returningHome ? "shuffle" : "ready";
      const wantShuffle = gk.state === "shuffle" ? clamp01(Math.abs(moveX) / 3.2) : 0;
      gk.shuffleAmp += (wantShuffle - gk.shuffleAmp) * Math.min(1, dt * 10);
      if (Math.abs(moveX) > 0.2) {
        gk.shuffleDir = Math.sign(moveX);
        gk.shufflePhase += dt * Math.min(12, Math.abs(moveX) * 2.4);
      }
    }
  }
  const isSweepingBox = gk.state === "rush_collect" || Math.abs(gk.z - gk.guardZ) > 2 || Math.abs(gk.x) > goalHalfW - 0.1;
  const bounded = clampGoalkeeperSolidBounds({
    x: gk.x,
    y: gk.y,
    z: gk.z,
    vx: gk.vx,
    vy: gk.vy,
    vz: gk.vz,
    isNorth: gk.isNorth,
    diveRollRad: gk.diveRollRad,
    diveDir: gk.diveDir,
    sweeping: isSweepingBox,
    pitch
  });
  gk.x = bounded.x;
  gk.y = bounded.y;
  gk.z = bounded.z;
  gk.vx = bounded.vx;
  gk.vy = bounded.vy;
  gk.vz = bounded.vz;
  return {
    state: gk.state,
    x: gk.x,
    y: gk.y,
    z: gk.z,
    vx: gk.vx,
    vy: gk.vy,
    vz: gk.vz,
    diveDir: gk.diveDir,
    diveRollRad: gk.diveRollRad,
    diveBlend: gk.diveBlend,
    recoverBlend: gk.recoverBlend,
    shufflePhase: gk.shufflePhase,
    shuffleAmp: gk.shuffleAmp,
    shuffleDir: gk.shuffleDir,
    catchCradle: gk.catchCradle,
    throwSwing: gk.throwSwing,
    ballTrackX: gk.ballTrackX,
    crouchDrop: gk.crouchDrop,
    reachTarget: gk.reachTarget,
    reachWeight: gk.reachWeight,
    rushSpeed: gk.rushSpeed || 0,
    predicted: pred
  };
}
function computeRenderedMidPalm(renderedGloves, faceSign) {
  if (!renderedGloves || !renderedGloves.length) return null;
  let sx = 0, sy = 0, sz = 0, n = 0;
  for (const g of renderedGloves) {
    const p = g.palm || (g.wrist && g.tip ? {
      x: (g.wrist.x + g.tip.x) * 0.5,
      y: (g.wrist.y + g.tip.y) * 0.5,
      z: (g.wrist.z + g.tip.z) * 0.5
    } : null);
    if (!p) continue;
    sx += p.x;
    sy += p.y;
    sz += p.z;
    n++;
  }
  if (!n) return null;
  return { x: sx / n, y: sy / n, z: sz / n + faceSign * 0.06 };
}
function resolveGoalkeeperContact(gk, {
  ballPrev,
  ballPos,
  ballVel,
  ballRadius = 0.165,
  renderedGloves = null,
  dt = 1 / 60,
  teammates = []
} = {}) {
  const faceSign = gk.isNorth ? 1 : -1;
  let contactEvent = null;
  let releaseEvent = null;
  let holdBallPos = null;
  if (gk.state === "catch_hold") {
    const midPalm = computeRenderedMidPalm(renderedGloves, faceSign);
    if (midPalm) {
      gk.catchBlend = Math.min(1, gk.catchBlend + dt / 0.26);
      const decay = Math.pow(1 - gk.catchBlend, 2);
      const desired = {
        x: midPalm.x + gk.catchOffsetFromMidPalm.x * decay,
        y: Math.max(ballRadius, midPalm.y + gk.catchOffsetFromMidPalm.y * decay),
        z: midPalm.z + gk.catchOffsetFromMidPalm.z * decay
      };
      if (gk.lastHoldBallPos) {
        const dx = desired.x - gk.lastHoldBallPos.x;
        const dy = desired.y - gk.lastHoldBallPos.y;
        const dz = desired.z - gk.lastHoldBallPos.z;
        const d = Math.hypot(dx, dy, dz);
        const maxStep = Math.max(0.04, 4.2 * dt);
        if (d > maxStep && d > 1e-6) {
          const sc = maxStep / d;
          holdBallPos = {
            x: gk.lastHoldBallPos.x + dx * sc,
            y: gk.lastHoldBallPos.y + dy * sc,
            z: gk.lastHoldBallPos.z + dz * sc
          };
        } else {
          holdBallPos = desired;
        }
      } else {
        holdBallPos = desired;
      }
      gk.lastHoldBallPos = { ...holdBallPos };
    } else if (gk.lastHoldBallPos) {
      holdBallPos = { ...gk.lastHoldBallPos };
    }
    if (gk.stateTimer >= 0.65) {
      let targetX = (gk.x >= 0 ? -1 : 1) * 7.5;
      let targetZ = gk.guardZ + faceSign * 16;
      if (teammates && teammates.length) {
        let best = teammates[0];
        let bestScore = -1e9;
        for (const m of teammates) {
          const forwardGain = (m.z - gk.z) * faceSign;
          const score = forwardGain + Math.abs(m.x) * 0.35;
          if (score > bestScore) {
            bestScore = score;
            best = m;
          }
        }
        targetX = best.x;
        targetZ = best.z;
      }
      const from = holdBallPos || ballPos;
      const dx = targetX - from.x;
      const dz = targetZ - from.z;
      const dist = Math.hypot(dx, dz) || 1;
      const spd = Math.min(16.5, Math.max(10.5, dist * 0.85));
      releaseEvent = {
        fromPos: { ...from },
        vx: dx / dist * spd,
        vy: 3.4,
        vz: dz / dist * spd
      };
      gk.contactCooldown = 0.55;
      gk.state = "release_pass";
      gk.stateTimer = 0;
      gk.throwSwing = 0.02;
      gk.reachWeight = 0;
      gk.diveRollRad = 0;
      gk.lastHoldBallPos = null;
    }
    return { state: gk.state, contactEvent: null, releaseEvent, holdBallPos };
  }
  if (gk.contactCooldown <= 0 && gk.state !== "parry_recover" && renderedGloves && renderedGloves.length > 0) {
    let hit = evaluateSweptGloveContact(
      ballPrev || ballPos,
      ballPos,
      ballVel,
      renderedGloves,
      ballRadius,
      MEASURED_GLOVE_GEOM.gloveCapsuleRadiusM
    );
    if (!hit && gk.state === "rush_collect") {
      const scoopDist = Math.hypot(ballPos.x - gk.x, ballPos.z - gk.z);
      const ballSpd = Math.hypot(ballVel.x, ballVel.y, ballVel.z);
      if (scoopDist <= 0.92 && ballPos.y <= 1.25 && ballSpd < 7.8) {
        const midPalm = computeRenderedMidPalm(renderedGloves, faceSign) || { x: gk.x, y: 0.9, z: gk.z + faceSign * 0.28 };
        hit = {
          kind: "catch",
          ballSpeed: Number(ballSpd.toFixed(2)),
          handIndex: 0,
          sweptT: 1,
          gloveU: 0.5,
          actualHandDistM: Number(scoopDist.toFixed(4)),
          palmCenterDistM: Number(scoopDist.toFixed(4)),
          contactThresholdM: 0.92,
          contactPoint: { x: ballPos.x, y: ballPos.y, z: ballPos.z },
          glovePoint: midPalm
        };
      }
    }
    if (hit) {
      gk.savesCount += 1;
      const midPalm = computeRenderedMidPalm(renderedGloves, faceSign) || hit.glovePoint;
      if (hit.kind === "catch") {
        gk.catchesCount += 1;
        gk.state = "catch_hold";
        gk.stateTimer = 0;
        gk.catchBlend = 0;
        gk.catchOffsetFromMidPalm = {
          x: hit.contactPoint.x - midPalm.x,
          y: hit.contactPoint.y - midPalm.y,
          z: hit.contactPoint.z - midPalm.z
        };
        holdBallPos = { ...hit.contactPoint };
        gk.lastHoldBallPos = { ...holdBallPos };
        gk.reachTarget = { ...midPalm };
        contactEvent = {
          ...hit,
          ballPosBefore: { ...ballPos },
          ballPosAfter: { ...holdBallPos },
          renderedMidPalm: { ...midPalm }
        };
      } else {
        gk.parriesCount += 1;
        const sidePush = (hit.contactPoint.x >= gk.x ? 1 : -1) * (4.8 + Math.min(3.2, hit.ballSpeed * 0.12));
        const parryVel = {
          vx: sidePush,
          vy: 3.4 + Math.min(2.2, Math.abs(ballVel.y) * 0.28),
          vz: faceSign * Math.max(5.5, Math.min(11.5, hit.ballSpeed * 0.42))
        };
        let nx = hit.contactPoint.x - hit.glovePoint.x;
        let ny = hit.contactPoint.y - hit.glovePoint.y;
        let nz = hit.contactPoint.z - hit.glovePoint.z;
        const nLen = Math.hypot(nx, ny, nz);
        if (nLen > 1e-5) {
          nx /= nLen;
          ny /= nLen;
          nz /= nLen;
        } else {
          nx = 0;
          ny = 0.2;
          nz = faceSign;
        }
        const clearDist = ballRadius + MEASURED_GLOVE_GEOM.gloveCapsuleRadiusM + 0.015;
        const parryBallPos = {
          x: hit.glovePoint.x + nx * clearDist,
          y: Math.max(ballRadius, hit.glovePoint.y + ny * clearDist),
          z: hit.glovePoint.z + nz * clearDist
        };
        gk.contactCooldown = 0.35;
        gk.state = "parry_recover";
        gk.stateTimer = 0;
        gk.lastHoldBallPos = null;
        contactEvent = {
          ...hit,
          ballPosBefore: { ...ballPos },
          ballPosAfter: { ...parryBallPos },
          parryBallPos,
          parryVel,
          renderedMidPalm: { ...midPalm }
        };
      }
    }
  }
  return { state: gk.state, contactEvent, releaseEvent, holdBallPos };
}
function synthesizeTestGlovesFromRig(gk) {
  const faceSign = gk.isNorth ? 1 : -1;
  const rollAbs = Math.min(1.35, Math.abs(gk.diveRollRad));
  const shoulderX = gk.x + gk.diveDir * 0.34 * Math.min(1, rollAbs);
  const shoulderY = Math.max(0.45, gk.y + 1.36 - rollAbs * 0.62 - (gk.crouchDrop || 0));
  const shoulderZ = gk.z + faceSign * 0.1;
  const baseL = { x: gk.x - 0.32, y: gk.y + 1.18, z: gk.z + faceSign * 0.3 };
  const baseR = { x: gk.x + 0.32, y: gk.y + 1.18, z: gk.z + faceSign * 0.3 };
  const dx = gk.reachTarget.x - shoulderX;
  const dy = gk.reachTarget.y - shoulderY;
  const dz = gk.reachTarget.z - shoulderZ;
  const d = Math.hypot(dx, dy, dz);
  const maxArmReach = 0.78;
  const sc = d > maxArmReach && d > 1e-5 ? maxArmReach / d : 1;
  const dirX = d > 1e-5 ? dx / d : 0;
  const dirY = d > 1e-5 ? dy / d : 0.2;
  const dirZ = d > 1e-5 ? dz / d : faceSign;
  const reachPt = {
    x: shoulderX + dx * sc,
    y: Math.max(0.18, shoulderY + dy * sc),
    z: shoulderZ + dz * sc
  };
  const w = clamp01(gk.reachWeight);
  const tipLen = MEASURED_GLOVE_GEOM.wristToMiddleTipM;
  const makeGlove = (base, sideOff) => {
    const wx = base.x + (reachPt.x + sideOff - base.x) * w;
    const wy = base.y + (reachPt.y - base.y) * w;
    const wz = base.z + (reachPt.z - base.z) * w;
    const tx = wx + dirX * tipLen;
    const ty = Math.max(0.1, wy + dirY * tipLen);
    const tz = wz + dirZ * tipLen;
    return {
      wrist: { x: wx, y: wy, z: wz },
      tip: { x: tx, y: ty, z: tz },
      palm: { x: (wx + tx) * 0.5, y: (wy + ty) * 0.5, z: (wz + tz) * 0.5 }
    };
  };
  return [makeGlove(baseL, -0.09), makeGlove(baseR, 0.09)];
}

// ../../ref/games/games/league-of-football/src/ultAndClash.js
var CLASH_CONFIG = {
  contestDistM: 0.95,
  minClosingSpeedMps: 2.2,
  cooldownSec: 1.6,
  hitstopSec: 0.045,
  recoilSpeedMps: 8.5,
  boltCount: 10
};
function evaluateContestedClash({
  players = [],
  ball = { x: 0, y: 0.165, z: 0, vx: 0, vy: 0, vz: 0 },
  carrierId = null,
  clashCooldown = 0,
  contestDistM = CLASH_CONFIG.contestDistM,
  minClosingSpeedMps = CLASH_CONFIG.minClosingSpeedMps
}) {
  if (clashCooldown > 0 || carrierId) return { triggered: false };
  const eligible = [];
  for (const p of players) {
    if (!p || p.role === "keeper" || p.injured) continue;
    const dx = ball.x - p.x;
    const dz = ball.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d > contestDistM || Math.abs((p.y || 0) - Math.max(0, ball.y - 0.9)) > 1.5) continue;
    const closingSpd = d > 1e-4 ? ((p.vx || 0) * dx + (p.vz || 0) * dz) / d : Math.hypot(p.vx || 0, p.vz || 0);
    eligible.push({ p, d, closingSpd });
  }
  if (eligible.length < 2) return { triggered: false };
  let bestPair = null;
  let bestSum = Infinity;
  for (let i = 0; i < eligible.length; i++) {
    for (let j = i + 1; j < eligible.length; j++) {
      const a2 = eligible[i];
      const b2 = eligible[j];
      if (a2.p.team === b2.p.team) continue;
      const bothClosing = a2.closingSpd >= minClosingSpeedMps && b2.closingSpd >= minClosingSpeedMps;
      const bothLunging = !!(a2.p.lunging && b2.p.lunging);
      if (!bothClosing && !bothLunging) continue;
      const sum = a2.d + b2.d;
      if (sum < bestSum) {
        bestSum = sum;
        bestPair = [a2.p, b2.p];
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
  const perpX = -nz;
  const perpZ = nx;
  const popSign = a.x + b.x >= 0 ? -1 : 1;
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
      vz: perpZ * popSign * (aerialDuel ? 7.5 : 10.5)
    },
    hitstopSec: CLASH_CONFIG.hitstopSec,
    cooldownSec: CLASH_CONFIG.cooldownSec,
    boltCount: CLASH_CONFIG.boltCount
  };
}

// ../../ref/games/games/league-of-football/src/teamAI.js
var clamp2 = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function computeOutfieldDecisions({
  players = [],
  ball = { x: 0, y: 0.165, z: 0, vx: 0, vy: 0, vz: 0 },
  carrierId = null,
  pendingReceiverId = null,
  pitch = { halfW: 19, halfL: 26, northGoalZ: -26, southGoalZ: 26 },
  level = { graceSec: 0, tackleRange: 1.35, pressDist: 99, standOff: 0, reactSec: 0 },
  carrierAgeSec = 99
}) {
  const halfW = pitch.halfW ?? 19;
  const halfL = pitch.halfL ?? 26;
  const decisions = /* @__PURE__ */ new Map();
  const carrier = players.find((p) => p.id === carrierId) || null;
  const activeBlue = players.find((p) => p.team === "blue" && p.active) || players.find((p) => p.team === "blue");
  const rivalOutfield = players.filter((p) => p.team === "rival" && p.role !== "keeper");
  const healthyRivals = rivalOutfield.filter((p) => !p.injured);
  const presserPool = healthyRivals.length ? healthyRivals : rivalOutfield;
  let rivalPresser = null;
  let bestPresserDist = Infinity;
  for (const r of presserPool) {
    const d = Math.hypot(r.x - ball.x, r.z - ball.z);
    if (d < bestPresserDist) {
      bestPresserDist = d;
      rivalPresser = r;
    }
  }
  const activeBlueDistBall = activeBlue ? Math.hypot(activeBlue.x - ball.x, activeBlue.z - ball.z) : Infinity;
  const rawTargets = /* @__PURE__ */ new Map();
  for (const p of players) {
    if (p.active || p.role === "keeper") continue;
    const distBall = Math.hypot(ball.x - p.x, ball.z - p.z);
    if (p.team === "blue") {
      if (pendingReceiverId === p.id) {
        const ix = clamp2(ball.x + ball.vx * 0.28, -halfW + 1.8, halfW - 1.8);
        const iz = clamp2(ball.z + ball.vz * 0.28, -halfL + 2.2, halfL - 2.2);
        rawTargets.set(p.id, { targetX: ix, targetZ: iz, speed: 7.4, intent: "receive_pass", action: null });
      } else if (!carrierId && !p.injured && activeBlueDistBall > 3.5) {
        const lx = clamp2(ball.x + ball.vx * 0.12, -halfW + 1.5, halfW - 1.5);
        const lz = clamp2(ball.z + ball.vz * 0.12, -halfL + 1.5, halfL - 1.5);
        rawTargets.set(p.id, { targetX: lx, targetZ: lz, speed: 7, intent: "chase_loose_ball", action: null });
      } else if (carrier?.team === "rival") {
        const anchorX = activeBlue ? activeBlue.x >= 0 ? -5.8 : 5.8 : 0;
        const coverZ = clamp2(ball.z + 5, -halfL + 6, halfL - 5.5);
        rawTargets.set(p.id, { targetX: anchorX, targetZ: coverZ, speed: 6.4, intent: "defend_cover", action: null });
      } else {
        const refX = activeBlue ? activeBlue.x : ball.x;
        const flankSign = refX >= 0 ? -1 : 1;
        const targetX = clamp2(flankSign * (6.2 + Math.min(3, Math.abs(refX) * 0.25)), -halfW + 2.5, halfW - 2.5);
        const targetZ = clamp2(Math.min(ball.z - 6.5, (activeBlue?.z ?? ball.z) - 5.5), -halfL + 4.8, halfL - 8);
        rawTargets.set(p.id, { targetX, targetZ, speed: 6.8, intent: "attack_support", action: null });
      }
      continue;
    }
    if (carrierId === p.id) {
      const distSouthGoal = Math.hypot(0 - p.x, (pitch.southGoalZ ?? halfL) - p.z);
      if (distSouthGoal < 16.5) {
        rawTargets.set(p.id, {
          targetX: clamp2(p.x * 0.5, -3, 3),
          targetZ: pitch.southGoalZ ?? halfL,
          speed: 6.2,
          intent: "shoot_goal",
          action: "shoot"
        });
      } else {
        const mate = rivalOutfield.find((r) => r.id !== p.id && r.z > p.z + 3.5);
        if (mate && Math.abs(mate.x - p.x) > 3.2) {
          rawTargets.set(p.id, {
            targetX: mate.x,
            targetZ: mate.z + 2,
            speed: 6.2,
            intent: "pass_teammate",
            action: "pass",
            passTargetId: mate.id
          });
        } else {
          rawTargets.set(p.id, {
            targetX: clamp2(p.x * 0.72, -halfW + 3, halfW - 3),
            targetZ: clamp2(p.z + 9, -halfL + 4, halfL - 5.5),
            speed: 6.5,
            intent: "dribble_attack",
            action: null
          });
        }
      }
      continue;
    }
    if (carrier?.team === "rival") {
      const flankSign = carrier.x >= 0 ? -1 : 1;
      const targetX = clamp2(flankSign * 6.4, -halfW + 2.8, halfW - 2.8);
      const targetZ = clamp2(carrier.z + 6.5, -halfL + 5, halfL - 5);
      rawTargets.set(p.id, { targetX, targetZ, speed: 6.4, intent: "attack_support", action: null });
      continue;
    }
    if (p === rivalPresser) {
      const isLoose = !carrierId;
      const leadX = clamp2(ball.x + ball.vx * (isLoose ? 0.12 : 0.14), -halfW + 1.5, halfW - 1.5);
      const vsBlue = carrier?.team === "blue";
      const inGrace = vsBlue && carrierAgeSec < level.graceSec;
      const standOff = isLoose ? 0 : inGrace ? level.standOff : 0.85;
      const leadZ = clamp2(ball.z + ball.vz * (isLoose ? 0.12 : 0.14) - standOff, -halfL + 1.5, halfL - 1.5);
      if (vsBlue && carrierAgeSec < level.reactSec) {
        rawTargets.set(p.id, { targetX: p.x + (p.fx || 0), targetZ: p.z + (p.fz || 0), speed: 3.2, intent: "press_react", action: null });
        continue;
      }
      if (vsBlue && distBall > level.pressDist) {
        rawTargets.set(p.id, { targetX: clamp2(ball.x * 0.6, -halfW + 3, halfW - 3), targetZ: clamp2(ball.z + 7.5, -halfL + 4, halfL - 4), speed: 5.6, intent: "goal_side_cover", action: null });
        continue;
      }
      let inFrontCone = true;
      if (typeof p.fx === "number" && typeof p.fz === "number" && distBall > 0.05) {
        inFrontCone = ((ball.x - p.x) * p.fx + (ball.z - p.z) * p.fz) / distBall > 0.65;
      }
      const shouldTackle = vsBlue && !inGrace && distBall <= level.tackleRange && inFrontCone;
      rawTargets.set(p.id, {
        targetX: leadX,
        targetZ: leadZ,
        speed: isLoose ? 6.8 : distBall > 2.6 ? 6.4 : 5.2,
        intent: "press_ball",
        action: shouldTackle ? "tackle" : null
      });
    } else {
      const offsetSign = ball.x >= 0 ? -1 : 1;
      const coverX = clamp2(ball.x * 0.45 + offsetSign * 3.8, -halfW + 3.2, halfW - 3.2);
      const coverZ = clamp2(ball.z - 6.8, -halfL + 4.8, halfL - 7.5);
      rawTargets.set(p.id, {
        targetX: coverX,
        targetZ: coverZ,
        speed: 5.9,
        intent: "goal_side_cover",
        action: null
      });
    }
  }
  const minTeamSep = 4.8;
  for (const [idA, decA] of rawTargets) {
    const pA = players.find((p) => p.id === idA);
    if (!pA || decA.intent === "receive_pass" || decA.intent === "shoot_goal" || decA.intent === "chase_loose_ball" || !carrierId && decA.intent === "press_ball") {
      decisions.set(idA, decA);
      continue;
    }
    let tx = decA.targetX;
    let tz = decA.targetZ;
    for (const pB of players) {
      if (pB.id === idA || pB.team !== pA.team || pB.role === "keeper") continue;
      const refB = rawTargets.get(pB.id);
      const bx = refB ? refB.targetX : pB.x;
      const bz = refB ? refB.targetZ : pB.z;
      const dx = tx - bx;
      const dz = tz - bz;
      const d = Math.hypot(dx, dz);
      if (d < minTeamSep) {
        const nx = d > 1e-4 ? dx / d : pA.role === "defender" ? 0.6 : -0.6;
        const nz = d > 1e-4 ? dz / d : pA.team === "rival" ? -0.8 : 0.8;
        const push = (minTeamSep - d) * 0.75;
        tx = clamp2(tx + nx * push, -halfW + 2, halfW - 2);
        tz = clamp2(tz + nz * push, -halfL + 3, halfL - 3);
      }
    }
    decisions.set(idA, { ...decA, targetX: Number(tx.toFixed(3)), targetZ: Number(tz.toFixed(3)) });
  }
  return decisions;
}

// poc-sim.src.mjs
var PITCH = { width: 38, length: 52, halfW: 19, halfL: 26, goalHalfW: 3.2, goalHeight: 2.45, goalDepth: 1.9, northGoalZ: -26, southGoalZ: 26, wallX: 19.77, wallZ: 26.77 };
var R = 0.165;
var H = 1 / 60;
var SUB = 2;
var h = H / SUB;
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = s + 1831565813 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var POSTS = [];
for (const s of [-1, 1]) {
  const z = s * 26;
  for (const x of [-3.2, 3.2]) POSTS.push([{ x, y: 0, z }, { x, y: 2.45, z }]);
  POSTS.push([{ x: -3.2, y: 2.45, z }, { x: 3.2, y: 2.45, z }]);
}
function createMatch({ perTeam = 3, seed = 1 } = {}) {
  const rnd = rng(seed), P = [];
  const heroes = ["kira", "nova", "zane"];
  for (const team of ["blue", "rival"]) {
    const s = team === "blue" ? 1 : -1;
    for (let i = 0; i < perTeam; i++) P.push({ id: `${team}_${i}`, team, role: i ? "wing" : "striker", hero: heroes[i % 3], x: (i - (perTeam - 1) / 2) * 6, z: s * (7 + i * 1.5), y: 0, vx: 0, vz: 0, fx: 0, fz: -s, en: 100, ult: 0, stun: 0, inj: 0, grace: 0, re: 0, lunge: 0, cd: 0, ai: 0, slide: 0, boost: 0 });
    P.push({ id: `${team}_gk`, team, role: "keeper", hero: "nova", gk: createGoalkeeperState({ team, goalZ: s * 26 }), x: 0, z: s * 24.65, y: 0, vx: 0, vz: 0, fx: 0, fz: -s, en: 0, ult: 0, stun: 0, inj: 0, re: 0 });
  }
  return { t: 0, tick: 0, rnd, P, by: new Map(P.map((p) => [p.id, p])), ball: { x: 0, y: R, z: 0, vx: 0, vy: 0, vz: 0, w: { x: 0, y: 0, z: 0 }, lock: 0 }, carrier: null, carrierAge: 0, recv: null, sc: { blue: 0, rival: 0 }, ko: 0, clashCd: 0, ev: [], st: { shots: 0, saves: 0, catches: 0, clashes: 0, steals: 0, passes: 0, inj: 0 } };
}
var LEVEL = { graceSec: 1.1, tackleRange: 1.15, tackleChance: 0.6, tackleCd: 4.2, pressDist: 14, standOff: 1.4, reactSec: 0.25, aimErrDeg: 4 };
function brain(m, team, L = LEVEL) {
  const k = team === "rival" ? 1 : -1, b = m.ball;
  const players = m.P.map((p) => ({ id: p.id, team: p.team === team ? "rival" : "blue", role: p.role, active: p.team !== team, x: p.x, z: k * p.z, fx: p.fx, fz: k * p.fz, injured: p.inj > 0 }));
  const d = computeOutfieldDecisions({ players, ball: { x: b.x, y: b.y, z: k * b.z, vx: b.vx, vy: b.vy, vz: k * b.vz }, carrierId: m.carrier, pendingReceiverId: m.recv, pitch: PITCH, level: L, carrierAgeSec: m.carrierAge });
  for (const v of d.values()) v.targetZ *= k;
  return d;
}
function kick(m, p, tx, tz, speed, lift) {
  const b = m.ball;
  const dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz) || 1;
  b.vx = dx / d * speed;
  b.vz = dz / d * speed;
  b.vy = lift;
  b.lock = 0.32;
  m.carrier = null;
  b.last = p.id;
}
function err(m, p, tx, tz) {
  const e = (m.rnd() * 2 - 1) * LEVEL.aimErrDeg * Math.PI / 180, dx = tx - p.x, dz = tz - p.z, c = Math.cos(e), s = Math.sin(e);
  return [p.x + dx * c - dz * s, p.z + dx * s + dz * c];
}
function step(m) {
  m.tick++;
  m.t += H;
  if (m.ko > 0) {
    m.ko -= H;
    if (m.ko <= 0) kickoff(m);
  }
  if (m.tick % 6 === 1) m.dec = new Map([...brain(m, "blue"), ...brain(m, "rival")]);
  m.carrierAge = m.carrier === m.seen ? m.carrierAge + H : (m.seen = m.carrier, 0);
  const b = m.ball, carrier = m.carrier && m.by.get(m.carrier);
  for (const p of m.P) {
    for (const k of ["stun", "inj", "grace", "re", "lunge", "cd", "ai", "slide", "boost"]) if (p[k] > 0) p[k] = Math.max(0, p[k] - H);
    if (p.role === "keeper") continue;
    const d = m.dec.get(p.id);
    let mx = 0, mz = 0, flux = false;
    if (d && p.stun <= 0 && p.inj <= 0) {
      const dx = d.targetX - p.x, dz = d.targetZ - p.z, l = Math.hypot(dx, dz);
      if (l > 0.16) {
        const q = Math.min(1, Math.max(0.4, l * 0.7));
        mx = dx / l * q;
        mz = dz / l * q;
      }
      flux = p.boost > 0;
      if (p.boost <= 0 && p.en > 38 && l > 2.4 && m.carrier === p.id) p.boost = 1.65;
      p.en = Math.max(0, Math.min(100, p.en + (flux ? -28 : 18) * H));
      if (d.action === "tackle" && p.cd <= 0) {
        if (m.rnd() < LEVEL.tackleChance) {
          p.lunge = 0.45;
          p.cd = LEVEL.tackleCd;
          p.vx = p.fx * 9.5;
          p.vz = p.fz * 9.5;
          p.slide = 0.3;
        } else p.cd = 0.8;
      }
      if (m.carrier === p.id && p.ai <= 0 && m.carrierAge > 0.25) {
        if (d.action === "shoot") {
          const k = p.team === "blue" ? 1 : -1;
          const pl = computeDeterministicShotPlan({ ballPos: { x: b.x, y: b.y, z: k * b.z }, aimDir: { x: (m.rnd() * 2 - 1) * 0.8, z: -1 }, charge: 0.45 + m.rnd() * 0.5, powerActive: flux, energy: p.en, pitch: PITCH });
          const [tx, tz] = err(m, p, pl.targetX, k * pl.targetZ);
          kick(m, p, tx, tz, pl.speed, pl.lift);
          p.ai = 1.4;
          m.st.shots++;
          m.ev.push({ t: "shoot", id: p.id });
        } else if (d.action === "pass") {
          const [tx, tz] = err(m, p, d.targetX, d.targetZ);
          kick(m, p, tx, tz, 14.2, 0.75);
          m.recv = d.passTargetId;
          p.ai = 1.2;
          m.st.passes++;
        }
      }
    }
    const mag = Math.hypot(mx, mz);
    for (let s = 0; s < SUB; s++) {
      if (p.slide > 0 || p.inj > 0) {
        const f = Math.exp(-h * 4.2);
        p.vx *= f;
        p.vz *= f;
      } else {
        const r = stepCameraRelativeMovement({ vx: p.vx, vz: p.vz, facingX: p.fx, facingZ: p.fz, camYaw: Math.atan2(mx, mz), forwardIn: mag, rightIn: 0, powerActive: flux, dt: h });
        p.vx = r.vx;
        p.vz = r.vz;
        p.fx = r.facingX;
        p.fz = r.facingZ;
      }
      const e = enforceSolidPlayerBounds({ pos: { x: p.x + p.vx * h, z: p.z + p.vz * h }, prevPos: { x: p.x, z: p.z }, vel: { x: p.vx, z: p.vz }, pitch: PITCH });
      p.x = e.pos.x;
      p.z = e.pos.z;
      p.vx = e.vel.x;
      p.vz = e.vel.z;
    }
  }
  const ents = m.P.map((p) => ({ id: p.id, x: p.x, z: p.z, vx: p.vx, vz: p.vz, y: p.y, isKeeper: !!p.gk, isNorth: p.gk?.isNorth, diveRollRad: p.gk?.diveRollRad, diveDir: p.gk?.diveDir }));
  resolvePlayerToPlayerCollisions(ents, { pitch: PITCH });
  ents.forEach((e, i) => {
    const p = m.P[i];
    if (!p.gk) {
      p.x = e.x;
      p.z = e.z;
      p.vx = e.vx;
      p.vz = e.vz;
    }
  });
  for (const p of m.P) if (p.gk) {
    const o = stepGoalkeeperIntent(p.gk, { ball: { ...b, r: R }, dt: H, pitch: PITCH, carrierTeam: carrier?.team ?? null });
    p.x = o.x;
    p.y = o.y;
    p.z = o.z;
    p.vx = o.vx;
    p.vz = o.vz;
  }
  possession(m);
  for (let s = 0; s < SUB; s++) ballStep(m, h);
}
function possession(m) {
  const b = m.ball;
  b.lock = Math.max(0, b.lock - H);
  let c = m.carrier && m.by.get(m.carrier);
  if (c && !c.gk && (b.lock > 0 || c.stun > 0 || c.inj > 0)) {
    m.carrier = null;
    c = null;
  }
  if (c && !c.gk) for (const o of m.P) {
    if (o.gk || o.team === c.team || o.stun > 0 || o.inj > 0 || o.re > 0) continue;
    const dO = Math.hypot(o.x - c.x, o.z - c.z), dB = Math.hypot(o.x - b.x, o.z - b.z);
    const front = ((o.x - c.x) * c.fx + (o.z - c.z) * c.fz) / (dO || 1);
    if (o.lunge > 0 && dO < 1.08) {
      const j = evaluateAttackInjury({ impactSpeed: Math.hypot(o.vx, o.vz), attackerFacing: { x: o.fx, z: o.fz }, victimFacing: { x: c.fx, z: c.fz } });
      const k = computeKnockbackImpulse({ attackerVel: { x: o.vx, z: o.vz }, attackerFacing: { x: o.fx, z: o.fz } });
      c.vx = k.vx;
      c.vz = k.vz;
      c.stun = j.stunDurationSec;
      if (j.injured) {
        c.inj = Math.min(1.2, j.injuredDurationSec);
        m.st.inj++;
      }
    }
    if (c.grace <= 0 && (o.lunge > 0 && Math.min(dO, dB) <= 1.08 || dB <= 0.58 && front > 0.25)) {
      m.carrier = null;
      b.lock = 0.16;
      b.vx = o.fx * 7.2;
      b.vz = o.fz * 7.2;
      b.vy = 0.35;
      c.stun = Math.max(c.stun, 0.25);
      c.re = 0.5;
      o.grace = 0.85;
      m.st.steals++;
      c = null;
      break;
    }
  }
  if (!c && b.lock <= 0 && m.ko <= 0) for (const p of [...m.P].sort((p2, q) => Math.hypot(p2.x - b.x, p2.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z))) {
    if (p.gk || p.stun > 0 || p.inj > 0 || p.re > 0) continue;
    if (canAcquireBallByTouch({ playerPos: p, ballPos: b, ballVel: { x: b.vx, z: b.vz }, possessionLockTimer: b.lock, stunCooldown: p.stun })) {
      m.carrier = p.id;
      p.grace = 0.85;
      c = p;
      m.recv = null;
      break;
    }
  }
  if (c && !c.gk) {
    const g = stepGravitationalOwnedBall({ carrierPos: c, carrierVel: { x: c.vx, z: c.vz }, carrierFacing: { x: c.fx, z: c.fz }, carrierJumpY: c.y, ballPos: b, ballVel: { x: b.vx, y: b.vy, z: b.vz }, ballRadius: R, pitch: PITCH, dt: H });
    b.x = g.x;
    b.y = g.y;
    b.z = g.z;
    b.vx = g.vx;
    b.vy = g.vy;
    b.vz = g.vz;
  }
}
function ballStep(m, dt) {
  const b = m.ball, prev = { x: b.x, y: b.y, z: b.z }, own2 = m.carrier && !m.by.get(m.carrier).gk;
  const V = { x: b.vx, y: b.vy, z: b.vz }, X = { x: b.x, y: b.y, z: b.z };
  if (!own2) {
    V.y -= BALL_GRAVITY * dt;
    X.x += V.x * dt;
    X.y += V.y * dt;
    X.z += V.z * dt;
  }
  if (X.y < R) {
    X.y = R;
    if (V.y < -0.55) stepBallBounceSpin(V, b.w, R, 0.72);
    else V.y = 0;
    const g = Math.exp(-dt * 0.65), sp = Math.hypot(V.x, V.z) * g, n = sp > 0.04 ? Math.max(0, sp - 0.55 * dt) / sp * g : 0;
    V.x *= n;
    V.z *= n;
  }
  for (const [a, c] of POSTS) {
    const ax = c.x - a.x, ay = c.y - a.y, t = Math.max(0, Math.min(1, ((X.x - a.x) * ax + (X.y - a.y) * ay) / (ax * ax + ay * ay)));
    const nx = X.x - a.x - ax * t, ny = X.y - a.y - ay * t, nz = X.z - a.z, d = Math.hypot(nx, ny, nz);
    if (d < R + 0.088 && d > 1e-6) {
      const u = nx / d, v = ny / d, w = nz / d, vn = V.x * u + V.y * v + V.z * w;
      X.x += u * (R + 0.088 - d);
      X.y += v * (R + 0.088 - d);
      X.z += w * (R + 0.088 - d);
      if (vn < 0) {
        V.x -= 1.72 * vn * u;
        V.y -= 1.72 * vn * v;
        V.z -= 1.72 * vn * w;
      }
      m.ev.push({ t: "post" });
    }
  }
  clampBallToPlayablePitch({ pos: X, vel: V, ballRadius: R, pitch: PITCH });
  for (const p of m.P) {
    if (p.gk || p.inj > 0 || m.carrier === p.id || b.last === p.id && b.lock > 0) continue;
    if (X.y > p.y + 1.68) continue;
    const dx = X.x - p.x, dz = X.z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.44 && d > 1e-5) {
      const u = dx / d, w = dz / d, vn = V.x * u + V.z * w;
      X.x = p.x + u * 0.44;
      X.z = p.z + w * 0.44;
      if (vn < 0) {
        V.x -= 1.32 * vn * u;
        V.z -= 1.32 * vn * w;
      }
    }
  }
  b.x = X.x;
  b.y = X.y;
  b.z = X.z;
  b.vx = V.x;
  b.vy = V.y;
  b.vz = V.z;
  for (const p of m.P) if (p.gk) {
    const r = resolveGoalkeeperContact(p.gk, { ballPrev: prev, ballPos: { x: b.x, y: b.y, z: b.z }, ballVel: V, ballRadius: R, renderedGloves: synthesizeTestGlovesFromRig(p.gk), dt, teammates: m.P.filter((q) => q.team === p.team && !q.gk) });
    if (r.holdBallPos) {
      Object.assign(b, r.holdBallPos, { vx: 0, vy: 0, vz: 0, lock: 0.25 });
      m.carrier = p.id;
    }
    if (r.contactEvent) {
      m.st.saves++;
      if (r.contactEvent.kind === "catch") m.st.catches++;
      else {
        Object.assign(b, r.contactEvent.parryBallPos, { vx: r.contactEvent.parryVel.vx, vy: r.contactEvent.parryVel.vy, vz: r.contactEvent.parryVel.vz, lock: 0.32 });
        m.carrier = null;
      }
      m.ev.push({ t: "save", id: p.id });
    }
    if (r.releaseEvent) {
      Object.assign(b, r.releaseEvent.fromPos, { vx: r.releaseEvent.vx, vy: r.releaseEvent.vy, vz: r.releaseEvent.vz, lock: 0.42 });
      m.carrier = null;
    }
  }
  if (!m.carrier && (m.clashCd -= dt) <= 0) {
    const c = evaluateContestedClash({ players: m.P.map((p) => ({ ...p, injured: p.inj > 0, lunging: p.lunge > 0 })), ball: b, carrierId: null, clashCooldown: 0 });
    if (c.triggered) {
      m.clashCd = c.cooldownSec;
      m.st.clashes++;
      const A = m.by.get(c.playerAId), B = m.by.get(c.playerBId);
      A.vx = c.recoilA.vx;
      A.vz = c.recoilA.vz;
      B.vx = c.recoilB.vx;
      B.vz = c.recoilB.vz;
      A.stun = B.stun = 0.38;
      A.slide = B.slide = 0.36;
      Object.assign(b, { vx: c.ballImpulse.vx, vy: c.ballImpulse.vy, vz: c.ballImpulse.vz, lock: 0.3 });
    }
  }
  if (m.ko <= 0 && Math.abs(b.x) < 3.2 && b.y < 2.45 && Math.abs(b.z) > 26 + R * 0.6) {
    m.sc[b.z < 0 ? "blue" : "rival"]++;
    m.ko = 2.3;
    m.ev.push({ t: "goal" });
  }
  stepBallSpinAndMagnus({ vel: V, angularVel: b.w, posY: b.y, ballRadius: R, dt });
  b.vx = V.x;
  b.vy = V.y;
  b.vz = V.z;
}
function kickoff(m) {
  const f = createMatch({ perTeam: (m.P.length - 2) / 2 });
  m.P.forEach((p) => {
    const q = f.by.get(p.id);
    Object.assign(p, { x: q.x, z: q.z, vx: 0, vz: 0, y: 0, stun: 0, inj: 0, lunge: 0, slide: 0 }, p.gk ? { gk: q.gk } : {});
  });
  m.ball = f.ball;
  m.carrier = null;
  m.recv = null;
}
function view(m) {
  const r = (v) => +v.toFixed(2);
  return { t: m.tick, clk: r(180 - m.t), sc: [m.sc.blue, m.sc.rival], ko: r(m.ko), p: m.P.map((p) => ({ id: p.id, h: p.hero, x: r(p.x), y: r(p.y), z: r(p.z), vx: r(p.vx), vz: r(p.vz), fx: r(p.fx), fz: r(p.fz), ac: "", fl: p.boost > 0, od: 0, inj: r(p.inj), frz: 0, en: r(p.en), ul: r(p.ult), s: 0, nm: "Player name", hm: true, ...p.gk ? { gk: p.gk.state, gkd: p.gk.diveDir, gkr: r(p.gk.recoverBlend) } : {} })), b: [m.ball.x, m.ball.y, m.ball.z, m.ball.vx, m.ball.vy, m.ball.vz].map(r).concat([m.carrier, 0, 0]), ev: m.ev.slice(-3) };
}
if (process.argv[2] === "run") {
  for (const n of [1, 2, 3]) {
    const T = { b: 0, r: 0, ms: 0, ticks: 0, d: 0 }, st = {};
    const N = 24;
    let worst = 0;
    for (let s = 1; s <= N; s++) {
      const m2 = createMatch({ perTeam: n, seed: s * 7919 });
      const t0 = performance.now();
      while (m2.t < 180) {
        const q = performance.now();
        step(m2);
        worst = Math.max(worst, performance.now() - q);
      }
      T.ms += performance.now() - t0;
      T.ticks += m2.tick;
      T.b += m2.sc.blue;
      T.r += m2.sc.rival;
      if (m2.sc.blue === m2.sc.rival) T.d++;
      for (const k in m2.st) st[k] = (st[k] || 0) + m2.st[k];
      for (const p of m2.P) if (!Number.isFinite(p.x + p.z)) throw Error("NaN");
      if (!Number.isFinite(m2.ball.x)) throw Error("NaN ball");
    }
    console.log(`${n}v${n}+GK  ${N} bot matches x180s: goals/match blue ${(T.b / N).toFixed(2)} rival ${(T.r / N).toFixed(2)}, draws ${T.d}; per match ${Object.entries(st).map(([k, v]) => k + " " + (v / N).toFixed(1)).join(", ")}; ${(T.ms / T.ticks).toFixed(4)} ms/tick (60 Hz), worst ${worst.toFixed(1)} ms`);
  }
  const a = createMatch({ seed: 5 }), b2 = createMatch({ seed: 5 });
  for (let i = 0; i < 3600; i++) {
    step(a);
    step(b2);
  }
  console.log("deterministic with same seed:", JSON.stringify(view(a)) === JSON.stringify(view(b2)));
  const m = createMatch({ seed: 3 });
  for (let i = 0; i < 1200; i++) step(m);
  const j = JSON.stringify(view(m));
  console.log("8-avatar view as plain JSON:", j.length, "bytes (2048 limit)");
  let bits = 32 + 8 + 8 + 6;
  for (const p of m.P) bits += 12 + 9 + 13 + 9 + 9 + 8 + 5 + 8 + 7 + 7 + (p.gk ? 3 + 8 : 0);
  bits += 12 + 9 + 13 + 3 * 11 + 4;
  bits += 4 * 64;
  console.log("same view bit-packed estimate:", Math.ceil(bits / 8), "bytes =", Math.ceil(bits / 6), "base64 chars incl. 4 events");
}

// sym2.src.mjs
var jitter = (m) => {
  for (const p of m.P) if (!p.gk) {
    p.x += (m.rnd() - 0.5) * 0.8;
    p.z += (m.rnd() - 0.5) * 0.8;
  }
};
var own = (m, team) => {
  const p = m.by.get(team + "_0");
  p.x = 0.4;
  p.z = team === "blue" ? 0.9 : -0.9;
};
for (const mode of ["C jitter", "D conceding side kicks off"]) for (const n of [1, 2, 3]) {
  const N = 10;
  let b = 0, r = 0;
  for (let s = 1; s <= N; s++) {
    const m = createMatch({ perTeam: n, seed: s * 7919 });
    let last = m.ball, sb = 0;
    const ko = (t) => mode[0] === "C" ? jitter(m) : own(m, t);
    ko(s % 2 ? "blue" : "rival");
    let wait = true;
    while (m.t < 180) {
      step(m);
      if (m.ball !== last) {
        last = m.ball;
        ko(m.sc.blue > sb ? "rival" : "blue");
        sb = m.sc.blue;
      }
    }
    b += m.sc.blue;
    r += m.sc.rival;
  }
  console.log(`${mode} ${n}v${n}: blue ${(b / N).toFixed(1)} rival ${(r / N).toFixed(1)} goals/match (${N} matches)`);
}
for (const n of [1, 2, 3]) {
  let c = { blue: 0, rival: 0, none: 0 };
  for (let s = 1; s <= 40; s++) {
    const m = createMatch({ perTeam: n, seed: s });
    while (!m.carrier && m.t < 12) step(m);
    c[m.carrier ? m.by.get(m.carrier).team : "none"]++;
  }
  console.log(`mirrored kickoff ${n}v${n}: first possession`, JSON.stringify(c));
}
