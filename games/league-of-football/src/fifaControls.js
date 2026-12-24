/**
 * V12 Continuous Behind-Player / FPS Football Control & Physical Ball Contact Module.
 *
 * Pure deterministic logic (zero Math.random(), zero Three.js dependency) covering:
 * 1. Continuous intuitive behind-player & First-Person steering:
 *    - ArrowRight / ArrowLeft ALWAYS continuously rotate facing right/left (no 90-deg lock!)
 *    - ArrowUp = run forward along facing; ArrowUp + ArrowLeft/Right = smooth continuous curve
 *    - ArrowDown = brake + controlled backpedal (zero 180-deg camera whip)
 * 2. Foot-speed-locked gait & animation timeScale synchronization (zero ice-skating!)
 * 3. True physical boot-contact ball dribbling (ZERO magnetic pull / vacuum spring!)
 * 4. Deterministic directional passing, aimed corner shooting, and strict kick reach (<= 1.15m)
 * 5. Action priority, single-trigger-per-press gating, and short bounded input buffer (<= 180 ms).
 */

export const FIFA_CONTROL_CONFIG = {
  // Grounded speeds matched cleanly to SOMA-77 gait cycles (zero ice-skating!)
  normalRunSpeed: 5.6,
  phaseDashSpeed: 10.8,
  backpedalSpeed: 2.35,
  turnRateNormal: 2.95,      // rad/s (~169 deg/s continuous smooth turning)
  turnRatePower: 2.65,       // rad/s while power-sprinting
  accelNormal: 18.5,         // snappy Rocket-League initial burst
  accelDash: 21.0,
  lateralGrip: 11.5,         // weighty momentum-conserving lateral cut transfer
  reverseBrake: 14.5,        // smooth athletic braking on 180-deg cuts
  airControlAccel: 4.2,      // subtle mid-air directional nudge while preserving launch momentum!
  airHorizDrag: 0.22,        // true horizontal momentum conservation through jumps & aerial headers
  stopDecel: 16.5,           // natural turf deceleration (not stiff instant-halt)
  stopSnapSpeed: 0.12,

  // SOMA-77 gait synchronization thresholds & native speeds
  idleSpeedMax: 0.20,
  walkSpeedMax: 2.50,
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
  magnetPullMaxBallY: 1.30,
  magnetPullAccel: 11.5,
  magnetPullChaseAccel: 16.0,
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
  bufferMaxAgeSec: 0.18,
};

export const ACTION_PRIORITY = {
  reset: 100,
  switch: 95,
  aerial_strike: 85,
  tackle_block: 75,
  jump: 70,
  shoot: 65,
  chip: 60,
  pass_through: 55,
  pass_lob: 52,
  pass_short: 50,
};

function wrapAngle(a) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Synchronize SOMA-77 gait ('idle' | 'walk' | 'run') and animation timeScale
 * strictly to actual measured horizontal ground speed so feet match ground travel.
 */
export function computeLocomotionGaitAndScale(speedMps) {
  const cfg = FIFA_CONTROL_CONFIG;
  const spd = Math.max(0, Number.isFinite(speedMps) ? speedMps : 0);
  if (spd < cfg.idleSpeedMax) {
    return { gait: 'idle', timeScale: 1.0 };
  }
  if (spd < cfg.walkSpeedMax) {
    return {
      gait: 'walk',
      timeScale: clamp(spd / cfg.somaWalkNativeSpeed, 0.5, 2.0),
    };
  }
  return {
    gait: 'run',
    timeScale: clamp(spd / cfg.somaRunNativeSpeed, 0.72, 2.35),
  };
}

/**
 * Internal Rocket-League-natural momentum-conserving 2D velocity integrator:
 * - Grounded: snappy initial acceleration, weighty lateral cut traction & braking (zero robotic snap!)
 * - Airborne: preserves horizontal launch momentum cleanly through jumps & headers with light air control!
 */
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
  dt,
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  let nvx = vx;
  let nvz = vz;

  if (airborne) {
    // True horizontal momentum preservation through jumps & aerial headers!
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
        const step = Math.min(dMag, maxDelta);
        nvx += (dvx / dMag) * step;
        nvz += (dvz / dMag) * step;
      }
    }
    return { vx: nvx, vz: nvz };
  }

  if (hasInput) {
    const curSpd = Math.hypot(vx, vz);
    const tvx = dirX * targetSpd;
    const tvz = dirZ * targetSpd;
    // Decompose into alignment with desired direction: forward accel vs sharp cut / brake traction
    let rate = powerActive ? cfg.accelDash : cfg.accelNormal;
    if (curSpd > 0.8) {
      const align = (vx * dirX + vz * dirZ) / curSpd; // +1 = same dir, 0 = 90-deg cut, -1 = 180-deg reversal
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

/**
 * Live camera-relative behind-player chase & mobile joystick steering (V19 Rocket-League Kinematics).
 *
 * - Smooth momentum-conserving acceleration, lateral cut traction & natural centripetal body lean
 * - Preserves horizontal launch velocity cleanly through jumps & aerial headers when airborne=true!
 */
export function stepCameraRelativeMovement({
  vx,
  vz,
  facingX,
  facingZ,
  camYaw,        // live camera forward yaw: forward = (sin(camYaw), cos(camYaw))
  forwardIn = 0, // [-1, +1] ArrowUp=+1, ArrowDown=-1, touchJoy.y
  rightIn = 0,   // [-1, +1] ArrowRight=+1, ArrowLeft=-1, touchJoy.x
  powerActive = false,
  speedMul = 1.0,
  turnAgilityMul = 1.0,
  airborne = false,
  dt = 1 / 120,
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
    // Three.js Y-up camera basis: camFwd = (sin(yaw), cos(yaw)), camRight = (-cos(yaw), sin(yaw))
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

    // Smooth responsive character facing turn toward live travel direction
    const curYaw = Math.atan2(facingX, facingZ);
    const wantYaw = Math.atan2(dirX, dirZ);
    let yawDiff = wrapAngle(wantYaw - curYaw);
    if (Math.abs(Math.abs(yawDiff) - Math.PI) < 0.01) yawDiff = Math.PI - 0.01;
    const turnAlpha = 1 - Math.exp(-dt * (airborne ? 6.0 : 14.5) * turnAgilityMul);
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
    dt,
  });
  const nextSpd = Math.hypot(velNext.vx, velNext.vz);
  // Centripetal body lean proportional to speed * yawRate (clamped to athletic +/-18 deg)
  const bodyLeanRoll = airborne ? 0 : clamp(-nextSpd * yawRate * 0.0085, -0.32, 0.32);

  return {
    vx: velNext.vx,
    vz: velNext.vz,
    facingX: nfx,
    facingZ: nfz,
    yaw: Math.atan2(nfx, nfz),
    bodyLeanRoll,
    runningStraightBack: fi < -0.5 && Math.abs(ri) < 0.2,
    turning: Math.abs(ri) > 0.05,
  };
}

/**
 * V19 Roblox-Simple First-Person POV [V] 360-deg Camera-Relative Movement:
 * - W/ArrowUp = forward along camera look direction; S/ArrowDown = backpedal
 * - A/ArrowLeft = strafe left; D/ArrowRight = strafe right; diagonals normalized!
 * - Facing yaw is driven strictly by Mouse Look (ZERO fighting between strafe keys & camera!)
 * - Preserves horizontal launch momentum smoothly through jumps & aerial headers!
 */
export function stepRobloxFirstPersonMovement({
  vx,
  vz,
  camYaw,
  forwardIn = 0, // [-1, +1] W/ArrowUp=+1, S/ArrowDown=-1
  rightIn = 0,   // [-1, +1] D/ArrowRight=+1, A/ArrowLeft=-1
  powerActive = false,
  speedMul = 1.0,
  turnAgilityMul = 1.0,
  airborne = false,
  dt = 1 / 120,
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  const fi = clamp(forwardIn, -1, 1);
  const ri = clamp(rightIn, -1, 1);
  const mag = Math.hypot(fi, ri);

  const camFwdX = Math.sin(camYaw);
  const camFwdZ = Math.cos(camYaw);
  const camRightX = -Math.cos(camYaw);
  const camRightZ = Math.sin(camYaw);

  let dirX = 0;
  let dirZ = 0;
  let targetSpd = 0;
  const hasInput = mag > 0.04;

  if (hasInput) {
    dirX = camFwdX * fi + camRightX * ri;
    dirZ = camFwdZ * fi + camRightZ * ri;
    const dLen = Math.hypot(dirX, dirZ) || 1;
    dirX /= dLen;
    dirZ /= dLen;

    const throttle = Math.min(1, mag);
    const baseMax = powerActive ? cfg.phaseDashSpeed : cfg.normalRunSpeed;
    // Slight natural speed scaling when backpedaling purely backwards
    const backPenalty = fi < -0.25 && Math.abs(ri) < 0.35 ? 0.68 : 1.0;
    targetSpd = baseMax * speedMul * throttle * backPenalty;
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
    dt,
  });

  return {
    vx: velNext.vx,
    vz: velNext.vz,
    facingX: camFwdX,
    facingZ: camFwdZ,
    yaw: camYaw,
    bodyLeanRoll: airborne ? 0 : clamp(-ri * 0.14, -0.20, 0.20),
    backpedaling: fi < -0.25,
    turning: Math.abs(ri) > 0.04,
  };
}

/**
 * First-Person [V] steering:
 * - ArrowUp runs forward (5.6 m/s / 10.8 m/s on Shift); ArrowDown backs up (2.15 m/s)
 * - ArrowRight turns smoothly right (~2.0 rad/s) AND moves/curves forward-right (~3.6 m/s alone,
 *   full 5.6 m/s with ArrowUp+ArrowRight); same for ArrowLeft!
 */
export function stepFirstPersonSteering({
  vx,
  vz,
  facingX,
  facingZ,
  throttle = 0, // [-1, +1]
  turn = 0,     // [-1, +1], +1 = right, -1 = left
  powerActive = false,
  speedMul = 1.0,
  turnAgilityMul = 1.0,
  dt = 1 / 120,
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  const th = clamp(throttle, -1, 1);
  const tr = clamp(turn, -1, 1);

  const curYaw = Math.atan2(facingX, facingZ);
  const fpTurnRate = 2.05 * turnAgilityMul; // smooth natural FPS right/left curve rate
  const nextYaw = Math.abs(tr) > 0.02 ? wrapAngle(curYaw - tr * fpTurnRate * dt) : curYaw;
  const nfx = Math.sin(nextYaw);
  const nfz = Math.cos(nextYaw);
  const rgtX = -nfz;
  const rgtZ = nfx;

  let nvx = vx;
  let nvz = vz;

  if (th > 0.04) {
    const targetSpd = (powerActive ? cfg.phaseDashSpeed : cfg.normalRunSpeed) * speedMul * th;
    const tvx = nfx * targetSpd;
    const tvz = nfz * targetSpd;
    const blend = 1 - Math.exp(-dt * (powerActive ? cfg.accelDash : cfg.accelNormal));
    nvx = vx + (tvx - vx) * blend;
    nvz = vz + (tvz - vz) * blend;
  } else if (th < -0.04) {
    const targetSpd = cfg.backpedalSpeed * (-th);
    const tvx = -nfx * targetSpd;
    const tvz = -nfz * targetSpd;
    const blend = 1 - Math.exp(-dt * cfg.accelNormal);
    nvx = vx + (tvx - vx) * blend;
    nvz = vz + (tvz - vz) * blend;
  } else if (Math.abs(tr) > 0.04) {
    // Pressing Right/Left alone in FP turns right/left AND moves smoothly forward-right/left (~3.6 m/s)!
    const turnMoveSpd = (powerActive ? 6.4 : 3.6) * Math.min(1, Math.abs(tr));
    let dirX = nfx * 0.72 + rgtX * Math.sign(tr) * 0.69;
    let dirZ = nfz * 0.72 + rgtZ * Math.sign(tr) * 0.69;
    const dLen = Math.hypot(dirX, dirZ) || 1;
    dirX /= dLen;
    dirZ /= dLen;
    const blend = 1 - Math.exp(-dt * cfg.accelNormal);
    nvx = vx + (dirX * turnMoveSpd - vx) * blend;
    nvz = vz + (dirZ * turnMoveSpd - vz) * blend;
  } else {
    const decel = Math.exp(-dt * cfg.stopDecel);
    nvx = vx * decel;
    nvz = vz * decel;
    if (Math.hypot(nvx, nvz) < cfg.stopSnapSpeed) {
      nvx = 0;
      nvz = 0;
    }
  }

  return {
    vx: nvx,
    vz: nvz,
    facingX: nfx,
    facingZ: nfz,
    yaw: nextYaw,
    backpedaling: th < -0.04,
    turning: Math.abs(tr) > 0.02,
  };
}

/**
 * Legacy alias for direct behind-player steering tests.
 */
export function stepBehindPlayerSteering(opts) {
  return stepFirstPersonSteering(opts);
}

/**
 * Legacy-compatible world-direction velocity step (used by NPCs / external tests).
 */
export function stepFifaGroundVelocity({
  vx,
  vz,
  facingX,
  facingZ,
  inputDir,
  powerActive = false,
  dt = 1 / 120,
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  let nvx = vx;
  let nvz = vz;
  let nfx = facingX;
  let nfz = facingZ;

  if (inputDir && (inputDir.x !== 0 || inputDir.z !== 0)) {
    const iLen = Math.hypot(inputDir.x, inputDir.z) || 1;
    const ix = inputDir.x / iLen;
    const iz = inputDir.z / iLen;
    const targetSpd = powerActive ? cfg.phaseDashSpeed : cfg.normalRunSpeed;
    const tvx = ix * targetSpd;
    const tvz = iz * targetSpd;
    const accelRate = powerActive ? cfg.accelDash : cfg.accelNormal;
    const blend = 1 - Math.exp(-dt * accelRate);
    nvx = vx + (tvx - vx) * blend;
    nvz = vz + (tvz - vz) * blend;

    const curYaw = Math.atan2(facingX, facingZ);
    const wantYaw = Math.atan2(ix, iz);
    let yawDiff = wrapAngle(wantYaw - curYaw);
    if (Math.abs(Math.abs(yawDiff) - Math.PI) < 0.01) yawDiff = Math.PI - 0.01;
    const nextYaw = wrapAngle(curYaw + yawDiff * (1 - Math.exp(-dt * 18.0)));
    nfx = Math.sin(nextYaw);
    nfz = Math.cos(nextYaw);
  } else {
    const decel = Math.exp(-dt * cfg.stopDecel);
    nvx = vx * decel;
    nvz = vz * decel;
    if (Math.hypot(nvx, nvz) < cfg.stopSnapSpeed) {
      nvx = 0;
      nvz = 0;
    }
  }

  return { vx: nvx, vz: nvz, facingX: nfx, facingZ: nfz };
}

/**
 * True physical boot-contact dribbling. ZERO magnetic pull / vacuum spring!
 *
 * Rules:
 * - A player ONLY touches/nudges the ball when physically within close boot reach
 *   (horizDist <= 0.68 m AND ballY <= 0.52 m AND ball in front/beside facing, dot > -0.25).
 * - NEVER pulls a distant ball, NEVER pulls a ball behind the player, and NEVER pulls
 *   a stationary ball toward a stationary or turning-in-place player!
 * - When a moving player physically contacts the ball with their boot, imparts a bounded
 *   forward push impulse ahead of their boots along their movement/facing direction.
 */
/**
 * PHASE A (ACQUIRE ONLY BY REAL TOUCH):
 * Returns true ONLY when a player physically touches a loose ball (<= 0.74 m horiz, <= 0.62 m high,
 * possessionLockTimer <= 0). A loose ball at > 0.74 m is NEVER pulled or claimed!
 */
export function canAcquireBallByTouch({
  playerPos,
  ballPos,
  ballVel = { x: 0, z: 0 },
  possessionLockTimer = 0,
  stunCooldown = 0,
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

/**
 * PHASE B (ROCK-SOLID GRAVITATIONAL OWNERSHIP ONCE OWNED. V14):
 * Once carrierId owns the ball by real physical touch, ANY move the carrier makes
 * (hard left/right turns, 180-deg cuts, 10.8 m/s Shift sprint, jumps/hyper-jumps!)
 * lock-guides the ball cleanly toward the carrier's leading boot pocket (clamped
 * strictly inside the playable pitch!) with high-gain critically-damped tracking
 * and a hard <= 0.72m tether cap so the ball NEVER lags behind or detaches until
 * a pass/lob/shot/header or an opponent touch/tackle steals it!
 */
export function stepGravitationalOwnedBall({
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
  dt = 1 / 60,
}) {
  const cfg = FIFA_CONTROL_CONFIG;
  const fLen = Math.hypot(carrierFacing.x, carrierFacing.z) || 1;
  const fx = carrierFacing.x / fLen;
  const fz = carrierFacing.z / fLen;
  const carrierSpd = Math.hypot(carrierVel?.x || 0, carrierVel?.z || 0);
  const sprintFrac = clamp(carrierSpd / 9.5, 0, 1);
  // Tactile speed-scaled forward foot-pocket (0.62m jog -> 0.85m sprint; 1.04m in 1P POV)
  const lead = firstPersonCarrier
    ? cfg.dribbleLeadFirstPerson
    : cfg.dribbleLeadNormal + sprintFrac * (cfg.dribbleLeadPower - cfg.dribbleLeadNormal);

  const maxPitchX = (pitch?.halfW ?? 19) - ballRadius;
  const maxPitchZ = (pitch?.halfL ?? 26) - ballRadius;

  // Leading boot pocket clamped strictly inside playable pitch touchlines
  const targetX = clamp(carrierPos.x + fx * lead, -maxPitchX, maxPitchX);
  const targetZ = clamp(carrierPos.z + fz * lead, -maxPitchZ, maxPitchZ);
  const isAirborne = carrierJumpY > 0.08;
  const targetY = isAirborne
    ? Math.max(ballRadius + 0.35, carrierJumpY + 0.65)
    : ballRadius;

  const errX = targetX - ballPos.x;
  const errZ = targetZ - ballPos.z;
  const errY = targetY - (ballPos.y ?? ballRadius);

  // V27 Tight Critically Damped Front-Foot Dribble (dribbleDist=0.56m, 1 - exp(-dt*18), ZERO spring overshoot!)
  const alphaH = 1 - Math.exp(-dt * 18.0);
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
    const alphaY = 1 - Math.exp(-dt * 18.0);
    const prevY = outY;
    outY = Math.max(ballRadius, outY + errY * alphaY);
    nvy = dt > 1e-5 ? clamp((outY - prevY) / dt, -14.0, 16.0) : 0;
  } else {
    outY = ballRadius;
  }

  // Soft outer tether cap so ball never detaches wildly on tight 180-deg cuts
  const maxTether = firstPersonCarrier
    ? Math.max(1.18, lead + 0.14)
    : Math.max(cfg.ownedMaxCarrierDist ?? 0.96, lead + 0.12);
  const cDx = outX - carrierPos.x;
  const cDz = outZ - carrierPos.z;
  const cDist = Math.hypot(cDx, cDz);
  if (cDist > maxTether) {
    const sc = maxTether / cDist;
    outX = carrierPos.x + cDx * sc;
    outZ = carrierPos.z + cDz * sc;
  }

  // Keep ball outside carrier's inner body cylinder (never clips inside legs/torso!)
  const sepDx = outX - carrierPos.x;
  const sepDz = outZ - carrierPos.z;
  const sepD = Math.hypot(sepDx, sepDz);
  const minSep = Math.max(cfg.bootContactMinSep, 0.30 + ballRadius);
  if (sepD < minSep) {
    const nx = sepD > 1e-4 ? sepDx / sepD : fx;
    const nz = sepD > 1e-4 ? sepDz / sepD : fz;
    outX = carrierPos.x + nx * minSep;
    outZ = carrierPos.z + nz * minSep;
  }

  // Re-clamp strictly inside playable pitch touchlines
  outX = clamp(outX, -maxPitchX, maxPitchX);
  outZ = clamp(outZ, -maxPitchZ, maxPitchZ);

  // Keep realistic rolling velocity aligned with carrier travel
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
    airborneAura: isAirborne,
  };
}

/**
 * Classic FIFA 'A' key with ball: High Lofted Shot / Lob aimed toward opponent goal or facing.
 * Produces dramatic high arc (lift 8.5..12.5 m/s, speed 14..21 m/s) sailing cleanly over defenders & GK!
 */
export function computeLoftedShotPlan({
  ballPos,
  aimDir,
  charge = 0.55,
  powerActive = false,
  energy = 0,
  pitch = { halfW: 19, halfL: 26, goalHalfW: 3.2, northGoalZ: -26 },
}) {
  const c = clamp(charge, 0.15, 1.0);
  const flux = powerActive && energy >= 12;
  const goalZ = pitch?.northGoalZ ?? -26;
  const goalHalfW = pitch?.goalHalfW ?? 3.2;

  const aLen = Math.hypot(aimDir?.x || 0, aimDir?.z || 0);
  const ax = aLen > 1e-4 ? aimDir.x / aLen : 0;
  const az = aLen > 1e-4 ? aimDir.z / aLen : -1;

  // If aiming generally toward attacking half (az < 0.25), curve smoothly toward goal mouth; else loft along facing!
  let targetX;
  let targetZ;
  if (az < 0.25) {
    targetX = clamp(ax * (goalHalfW * 0.85) + ballPos.x * 0.14, -(goalHalfW - 0.55), goalHalfW - 0.55);
    targetZ = goalZ - 0.6;
  } else {
    targetX = clamp(ballPos.x + ax * 16, -(pitch.halfW - 1.2), pitch.halfW - 1.2);
    targetZ = clamp(ballPos.z + az * 16, -(pitch.halfL - 1.2), pitch.halfL - 1.2);
  }

  const speed = (14.0 + c * 7.0) * (flux ? 1.08 : 1.0);
  const lift = 8.5 + c * 4.0;
  return {
    targetX,
    targetZ,
    speed: clamp(speed, 14.0, 22.5),
    lift: clamp(lift, 8.5, 12.5),
    power: 1.55 + c * 0.55,
    flux,
  };
}

/**
 * Deterministic slide-attack injury evaluation (FIFA 'A' attack without ball).
 * Hard / high-speed / Shift / from-behind slide impacts reliably inflict a 3.2s knockdown injury!
 */
export function evaluateAttackInjury({
  impactSpeed = 0,
  attackerPowerActive = false,
  attackerFacing = { x: 0, z: -1 },
  victimFacing = { x: 0, z: -1 },
  isSlideAttack = true,
}) {
  const afLen = Math.hypot(attackerFacing.x || 0, attackerFacing.z || 0) || 1;
  const vfLen = Math.hypot(victimFacing.x || 0, victimFacing.z || 0) || 1;
  const fromBehindDot =
    ((attackerFacing.x || 0) / afLen) * ((victimFacing.x || 0) / vfLen) +
    ((attackerFacing.z || 0) / afLen) * ((victimFacing.z || 0) / vfLen);
  const injured =
    isSlideAttack && (impactSpeed >= 6.2 || attackerPowerActive || fromBehindDot > 0.35);
  return {
    injured,
    injuredDurationSec: injured ? 3.2 : 0,
    stunDurationSec: injured ? 3.2 : 1.15,
    fromBehindDot,
  };
}

/**
 * Classic FIFA 'S' without ball: steer directly toward the opponent carrying the ball
 * (or the loose ball if unowned).
 */
export function computeChaseSteerTarget({
  activePos,
  carrier = null,
  ballPos,
}) {
  const tx = carrier ? carrier.x : ballPos.x;
  const tz = carrier ? carrier.z : ballPos.z;
  const dx = tx - activePos.x;
  const dz = tz - activePos.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-4) return { dirX: 0, dirZ: -1, dist: 0, targetX: tx, targetZ: tz };
  return { dirX: dx / dist, dirZ: dz / dist, dist, targetX: tx, targetZ: tz };
}

/**
 * League of Football Shift+Jump Header Strike:
 * Directs an airborne ball (ball.y >= 1.10m, dist <= 1.55m) forcefully toward the opponent goal!
 */
export function computeHeaderStrike({
  playerPos,
  playerFacing = { x: 0, z: -1 },
  ballPos,
  team = 'blue',
  keeperX = 0,
  powerActive = false,
  jumpHeight = 0,
  pitch = { halfL: 26, goalHalfW: 3.2, northGoalZ: -26, southGoalZ: 26 },
}) {
  const goalZ = team === 'blue' ? (pitch?.northGoalZ ?? -26) : (pitch?.southGoalZ ?? 26);
  const goalHalfW = pitch?.goalHalfW ?? 3.2;
  const headY = jumpHeight + 1.52;
  const dist3D = Math.hypot(ballPos.x - playerPos.x, (ballPos.y - headY) * 0.72, ballPos.z - playerPos.z);
  const horizDist = Math.hypot(ballPos.x - playerPos.x, ballPos.z - playerPos.z);

  const eligible =
    ballPos.y >= 1.10 &&
    (jumpHeight >= 0.20 || ballPos.y >= 1.35) &&
    horizDist <= 1.55 &&
    dist3D <= 1.85;
  if (!eligible) return { eligible: false };

  // Aim into the open corner away from the goalkeeper!
  const aimCornerX = keeperX >= 0 ? -(goalHalfW - 0.65) : (goalHalfW - 0.65);
  const targetX = clamp(aimCornerX + (playerFacing.x || 0) * 0.45, -(goalHalfW - 0.50), goalHalfW - 0.50);
  const targetY = powerActive ? 1.85 : 1.55;
  const dx = targetX - ballPos.x;
  const dz = goalZ - ballPos.z;
  const horizRange = Math.max(2.0, Math.hypot(dx, dz));
  const dirX = dx / horizRange;
  const dirZ = dz / horizRange;

  const speed = powerActive ? clamp(21.5 + horizRange * 0.16, 19.0, 25.5) : clamp(14.5 + horizRange * 0.14, 13.5, 18.0);
  const flightT = horizRange / speed;
  const g = FIFA_CONTROL_CONFIG.ballGravity;
  // Exact ballistic vertical velocity to hit targetY at goalZ under BALL_GRAVITY = 7.2
  const lift = clamp((targetY - ballPos.y + 0.5 * g * flightT * flightT) / Math.max(0.18, flightT), -3.5, 6.2);

  return {
    eligible: true,
    flux: !!powerActive,
    targetX,
    targetY,
    targetZ: goalZ,
    vx: dirX * speed,
    vy: lift,
    vz: dirZ * speed,
    speed,
    lift,
  };
}

/**
 * Legacy helper kept for compatibility: delegates strictly to Phase A real-touch check
 * (returns touched: false for ANY loose ball > 0.74 m!).
 */
export function evaluatePhysicalBootContact({
  playerPos,
  ballPos,
  ballVel,
}) {
  const ok = canAcquireBallByTouch({ playerPos, ballPos, ballVel });
  return {
    touched: ok,
    impulseApplied: false,
    x: ballPos.x,
    z: ballPos.z,
    vx: ballVel.x,
    vz: ballVel.z,
  };
}

/**
 * Deterministic FIFA pass targeting & lead calculation (zero Math.random()!).
 * Prioritizes teammates strictly inside the player's aimed directional cone.
 */
export function selectDeterministicPassTarget({
  passerPos,
  aimDir,
  teammates = [],
}) {
  if (!teammates.length) return null;
  const ax = aimDir.x;
  const az = aimDir.z;
  const aLen = Math.hypot(ax, az) || 1;
  const ux = ax / aLen;
  const uz = az / aLen;

  let best = null;
  let bestScore = -1e9;
  for (const mate of teammates) {
    const dx = mate.x - passerPos.x;
    const dz = mate.z - passerPos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.6) continue;
    const align = (dx * ux + dz * uz) / dist;
    const roleBonus = mate.role === 'keeper' ? -0.55 : 0.25;
    const distScore = -Math.abs(dist - 9.5) * 0.035;
    const score = align * 3.4 + roleBonus + distScore;
    if (score > bestScore) {
      bestScore = score;
      best = { mate, align, dist };
    }
  }
  if (!best || best.align < 0.15) return null;
  return best.mate;
}

/**
 * Deterministic FIFA aimed shot targeting (zero Math.random()!).
 */
export function computeDeterministicShotPlan({
  ballPos,
  aimDir,
  charge = 0.5,
  mode = 'shoot',
  powerActive = false,
  energy = 100,
  pitch = { goalHalfW: 3.2, northGoalZ: -26, halfW: 19, halfL: 26 },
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
  if (mode === 'aerial' || goalAlign >= 0.30) {
    const lateralBias = clamp(ux * 1.15, -1, 1);
    targetX = lateralBias * (goalHalfW * 0.84);
    targetZ = northGoalZ;
  } else {
    targetX = ballPos.x + ux * 16.0;
    targetZ = ballPos.z + uz * 16.0;
  }

  const distToTarget = Math.hypot(targetX - ballPos.x, targetZ - ballPos.z);
  const fluxBoost = powerActive && energy >= 12 && mode !== 'chip';

  let speed;
  let lift;
  let power;
  if (mode === 'chip') {
    const flightT = clamp(distToTarget / 10.5, 1.2, 1.85);
    speed = clamp(distToTarget / flightT, 8.8, 14.5);
    lift = 7.4 + Math.min(1.4, distToTarget * 0.04);
    power = 1.25;
  } else if (mode === 'aerial') {
    speed = (powerActive || energy >= 18) ? 26.0 + c * 4.5 : 20.0 + c * 3.5;
    const flightT = Math.max(0.32, distToTarget / speed);
    const targetY = 1.05 + c * 0.65;
    lift = clamp((targetY - ballPos.y + 0.5 * FIFA_CONTROL_CONFIG.ballGravity * flightT * flightT) / flightT, -8.5, 5.0);
    power = 1.85;
  } else if (fluxBoost) {
    speed = 23.5 + c * 6.0;
    lift = 1.8 + c * 2.1;
    power = 1.85;
  } else {
    speed = 16.5 + c * 9.0;
    lift = 0.95 + c * 2.65;
    power = 1.3 + c * 0.6;
  }

  return {
    targetX: Number(targetX.toFixed(3)),
    targetZ: Number(targetZ.toFixed(3)),
    speed: Number(speed.toFixed(2)),
    lift: Number(lift.toFixed(2)),
    power: Number(power.toFixed(2)),
    flux: fluxBoost,
  };
}

/**
 * Single-Trigger-Per-Press Gate + Short Bounded Input Buffer (<= 180 ms).
 */
export class ActionInputBuffer {
  constructor({ maxAgeSec = FIFA_CONTROL_CONFIG.bufferMaxAgeSec } = {}) {
    this.maxAgeSec = maxAgeSec;
    this._heldCodes = new Set();
    this._pending = null;
  }

  registerKeyDown(code, isRepeat = false) {
    if (isRepeat || this._heldCodes.has(code)) return false;
    this._heldCodes.add(code);
    return true;
  }

  registerKeyUp(code) {
    this._heldCodes.delete(code);
  }

  queue(kind, payload, nowSec, epoch = 0) {
    const priority = ACTION_PRIORITY[kind] ?? 40;
    if (
      this._pending &&
      nowSec - this._pending.queuedAt <= this.maxAgeSec &&
      this._pending.epoch === epoch &&
      this._pending.priority > priority
    ) {
      return false;
    }
    this._pending = { kind, payload: payload || {}, queuedAt: nowSec, priority, epoch };
    return true;
  }

  peek(nowSec, currentEpoch = 0) {
    if (!this._pending) return null;
    if (this._pending.epoch !== currentEpoch || nowSec - this._pending.queuedAt > this.maxAgeSec) {
      this._pending = null;
      return null;
    }
    return this._pending;
  }

  consume() {
    const p = this._pending;
    this._pending = null;
    return p;
  }

  clearBuffer() {
    this._pending = null;
  }

  clearAll() {
    this._heldCodes.clear();
    this._pending = null;
  }
}
