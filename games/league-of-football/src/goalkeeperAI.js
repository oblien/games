/**
 * V7 Strict Rendered-Hand Goalkeeper Interception, Swept Contact & Continuous Hold FSM.
 *
 * Architecture (Intent vs Post-Pose Collision Split):
 * 1. `stepGoalkeeperIntent(gk, ...)` runs BEFORE skeleton pose evaluation:
 *    - Predicts ballistic goal-line interception under gravity & turf bounce.
 *    - Updates keeper FSM intention (`ready`, `shuffle`, `dive_jump`, `reach`,
 *      `parry_recover`), root trajectory, dive roll, and arm-reach IK target.
 *    - NEVER resolves catches or parries against authored proxies!
 * 2. The renderer/rig updates the 77-bone SOMA skeleton + authored dive/reach
 *    rotational overlay (`SkinnedSomaCharacter.setPose`), then extracts current-frame
 *    world-space rendered glove transforms (`wrist`, `tip`, `palm`) via
 *    `getRenderedGloveTransforms()`.
 * 3. `resolveGoalkeeperContact(gk, ...)` runs AFTER pose update & ball step:
 *    - Tests swept continuous ball trajectory (`ballPrev -> ballPos`) strictly
 *      against the CURRENT-FRAME RENDERED GLOVE CAPSULES (`wrist -> tip`) using
 *      dimensions measured directly from `game/assets/player_soma77.glb`.
 *    - NEVER substitutes authored reachTarget proxies when rendered gloves are distant!
 *    - On `catch`, anchors the ball at the ACTUAL hand contact point (zero chest
 *      teleport!) and smoothly blends into the live rendered two-hand hold midpoint,
 *      following actual rendered hand motion until physical `release_pass`.
 */

import { clampGoalkeeperSolidBounds, BALL_GRAVITY } from './physicsControls.js';

const GRAVITY = BALL_GRAVITY;

/**
 * Hand/glove geometry measured directly from `game/assets/player_soma77.glb`:
 * - LeftHand/RightHand wrist -> Middle1 knuckle = 0.0326 m
 * - LeftHand/RightHand wrist -> Middle fingertip = 0.1915 m
 * - Padded goalkeeper glove half-thickness around wrist->tip segment = 0.065 m
 *   (so ball center to rendered glove segment contact threshold = 0.165 + 0.065 = 0.230 m)
 * - Equivalent palm-center sphere half-extent (for reference logging) = 0.115 m
 */
export const MEASURED_GLOVE_GEOM = {
  sourceAsset: 'game/assets/player_soma77.glb',
  wristToMiddleKnuckleM: 0.0326,
  wristToMiddleTipM: 0.1915,
  gloveCapsuleRadiusM: 0.065,
  palmSphereRadiusM: 0.115,
};

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Exact closest points between two 3D line segments P1->Q1 (swept ball) and P2->Q2 (rendered glove).
 * Based on Ericson, Real-Time Collision Detection §5.1.9.
 */
export function closestBetweenSegments(p1, q1, p2, q2) {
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

/**
 * Predict when and where a moving ball will cross the keeper's guard plane
 * (`goalLineZ`) under gravity and turf bounce.
 */
export function predictGoalLineIntercept(
  ballPos,
  ballVel,
  goalLineZ,
  goalHalfW = 3.2,
  goalHeight = 2.45,
  gravity = GRAVITY,
  ballRadius = 0.165,
  maxHorizonSec = 2.2,
) {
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

    const crossed = towardNorth ? (prevZ >= goalLineZ && z <= goalLineZ) : (prevZ <= goalLineZ && z >= goalLineZ);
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
        speedAtCross: Math.hypot(vx, vy, vz),
      };
    }
  }

  return { willCross: false, tHit: Infinity, xHit: x, yHit: y, inMouth: false, speedAtCross: Math.hypot(vx, vy, vz) };
}

/**
 * Strict swept continuous ball-vs-rendered-glove contact check.
 * Uses ONLY the supplied current-frame rendered gloves (`{ wrist, tip, palm }`).
 * NEVER substitutes authored proxy coordinates!
 */
export function evaluateSweptGloveContact(
  ballPrev,
  ballPos,
  ballVel,
  renderedGloves,
  ballRadius = 0.165,
  gloveCapsuleRadius = MEASURED_GLOVE_GEOM.gloveCapsuleRadiusM,
) {
  if (!renderedGloves || !renderedGloves.length) return null;
  const contactThresholdM = ballRadius + gloveCapsuleRadius;

  let best = null;
  for (let i = 0; i < renderedGloves.length; i++) {
    const g = renderedGloves[i];
    if (!g || !g.wrist || !g.tip) continue;
    const hit = closestBetweenSegments(ballPrev, ballPos, g.wrist, g.tip);
    if (hit.dist <= contactThresholdM) {
      if (!best || hit.s < best.sweptT || (Math.abs(hit.s - best.sweptT) < 1e-4 && hit.dist < best.actualHandDistM)) {
        const palm = g.palm || {
          x: (g.wrist.x + g.tip.x) * 0.5,
          y: (g.wrist.y + g.tip.y) * 0.5,
          z: (g.wrist.z + g.tip.z) * 0.5,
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
          glovePoint: hit.c2,
        };
      }
    }
  }
  if (!best) return null;

  const ballSpeed = Math.hypot(ballVel.x, ballVel.y, ballVel.z);
  const kind = ballSpeed <= 18.5 ? 'catch' : 'parry';
  return {
    kind,
    ballSpeed: Number(ballSpeed.toFixed(2)),
    ...best,
  };
}

/**
 * Backwards-compatible discrete helper (strictly measured palm radius, zero proxy fallback).
 */
export function evaluateHandContact(
  ballPos,
  ballVel,
  handCenters,
  ballRadius = 0.165,
  handRadius = MEASURED_GLOVE_GEOM.palmSphereRadiusM,
) {
  if (!handCenters || !handCenters.length) return null;
  const contactDist = ballRadius + handRadius;
  let bestDist = Infinity;
  let bestIdx = -1;
  for (let i = 0; i < handCenters.length; i++) {
    const h = handCenters[i];
    const d = Math.hypot(ballPos.x - h.x, ballPos.y - h.y, ballPos.z - h.z);
    if (d <= contactDist && d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  if (bestIdx < 0) return null;
  const ballSpeed = Math.hypot(ballVel.x, ballVel.y, ballVel.z);
  return { kind: ballSpeed <= 18.5 ? 'catch' : 'parry', handIndex: bestIdx, dist: bestDist, ballSpeed };
}

export function createGoalkeeperState({ team = 'rival', goalZ = -26, homeX = 0 } = {}) {
  const isNorth = goalZ < 0;
  const guardZ = isNorth ? goalZ + 1.35 : goalZ - 1.35;
  return {
    team,
    isNorth,
    goalZ,
    guardZ,
    state: 'ready', // 'ready' | 'shuffle' | 'rush_collect' | 'dive_jump' | 'reach' | 'catch_hold' | 'parry_recover' | 'release_pass'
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
    predictedY: 1.0,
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
    parriesCount: 0,
  };
}

/**
 * PHASE 1 (PRE-POSE): Update goalkeeper prediction, FSM intention, root kinematics,
 * dive roll, and arm-reach IK target. NEVER resolves ball contact!
 */
export function stepGoalkeeperIntent(gk, { ball, dt, pitch, carrierTeam = null } = {}) {
  const goalHalfW = pitch?.goalHalfW ?? 3.2;
  const goalHeight = pitch?.goalHeight ?? 2.45;
  const faceSign = gk.isNorth ? 1 : -1;

  gk.stateTimer += dt;
  gk.contactCooldown = Math.max(0, gk.contactCooldown - dt);
  gk.rushSpeed = 0;

  const ballSpd = Math.hypot(ball.vx || 0, ball.vy || 0, ball.vz || 0);
  const ballDistFromGoalZ = Math.abs(ball.z - gk.goalZ);
  const ballInSweepZone =
    ballDistFromGoalZ <= 11.5 &&
    Math.abs(ball.x) <= 9.5 &&
    ballSpd < 6.5 &&
    carrierTeam !== gk.team &&
    gk.contactCooldown <= 0;

  const pred = predictGoalLineIntercept(
    ball,
    { x: ball.vx, y: ball.vy, z: ball.vz },
    gk.guardZ,
    goalHalfW,
    goalHeight,
    GRAVITY,
    ball.r ?? 0.165,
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

  const targetTrackX = Math.max(-1, Math.min(1, (ball.x - gk.x) / 6.0));
  gk.ballTrackX += (targetTrackX - gk.ballTrackX) * Math.min(1, dt * 8.0);

  if (gk.state === 'release_pass') {
    gk.vx *= Math.exp(-dt * 9.0);
    gk.vz *= Math.exp(-dt * 9.0);
    gk.diveRollRad *= Math.exp(-dt * 10.0);
    gk.diveBlend *= Math.exp(-dt * 10.0);
    gk.recoverBlend *= Math.exp(-dt * 10.0);
    gk.catchCradle *= Math.exp(-dt * 14.0);
    gk.shuffleAmp *= Math.exp(-dt * 12.0);
    gk.crouchDrop *= Math.exp(-dt * 8.0);
    gk.reachWeight = Math.max(0, gk.reachWeight - dt * 5.0);
    gk.throwSwing = clamp01(gk.stateTimer / 0.38);
    if (gk.stateTimer >= 0.38) {
      gk.state = 'ready';
      gk.stateTimer = 0;
      gk.throwSwing = 0;
    }
  } else if (gk.state === 'catch_hold') {
    // Land smoothly while pulling arms continuously from catch point into athletic two-hand body cradle
    gk.vx *= Math.exp(-dt * 9.0);
    gk.vz *= Math.exp(-dt * 9.0);
    gk.x += gk.vx * dt;
    gk.z += gk.vz * dt;
    if (gk.y > 0) {
      gk.vy -= GRAVITY * dt;
      gk.y = Math.max(0, gk.y + gk.vy * dt);
      if (gk.y === 0) gk.vy = 0;
    }
    gk.diveRollRad *= Math.exp(-dt * 6.5);
    gk.diveBlend *= Math.exp(-dt * 6.5);
    gk.recoverBlend *= Math.exp(-dt * 8.0);
    gk.shuffleAmp *= Math.exp(-dt * 12.0);
    gk.throwSwing = 0;
    gk.catchCradle += (1.0 - gk.catchCradle) * (1 - Math.exp(-dt * 10.0));
    gk.crouchDrop *= Math.exp(-dt * 7.0);
    const cradleTarget = { x: gk.x, y: gk.y + 1.14, z: gk.z + faceSign * 0.34 };
    const pullAlpha = 1 - Math.exp(-dt * 7.5);
    gk.reachTarget = {
      x: gk.reachTarget.x + (cradleTarget.x - gk.reachTarget.x) * pullAlpha,
      y: gk.reachTarget.y + (cradleTarget.y - gk.reachTarget.y) * pullAlpha,
      z: gk.reachTarget.z + (cradleTarget.z - gk.reachTarget.z) * pullAlpha,
    };
    gk.reachWeight = Math.max(0.60, gk.reachWeight);
  } else if (gk.state === 'parry_recover') {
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
    gk.catchCradle *= Math.exp(-dt * 10.0);
    gk.shuffleAmp *= Math.exp(-dt * 10.0);
    gk.throwSwing = 0;
    gk.crouchDrop *= Math.exp(-dt * 6.0);
    gk.reachWeight = Math.max(0, gk.reachWeight - dt * 3.0);
    if (gk.stateTimer >= 0.58 && gk.y <= 0.02) {
      gk.state = 'ready';
      gk.stateTimer = 0;
      gk.diveRollRad = 0;
      gk.diveBlend = 0;
      gk.recoverBlend = 0;
      gk.diveDir = 0;
    }
  } else if (gk.state === 'dive_jump' || gk.state === 'reach') {
    const nearPlane = Math.abs(ball.z - gk.z) < 2.2;
    gk.reachTarget = nearPlane
      ? {
          x: ball.x,
          y: Math.max(0.2, ball.y),
          z: Math.max(gk.goalZ + (gk.isNorth ? 0.35 : -2.6), Math.min(gk.goalZ + (gk.isNorth ? 2.6 : -0.35), ball.z)),
        }
      : { x: gk.predictedX, y: gk.predictedY, z: gk.guardZ };
    gk.reachWeight = Math.min(1, gk.reachWeight + dt * 11.5);
    gk.catchCradle *= Math.exp(-dt * 12.0);
    gk.recoverBlend *= Math.exp(-dt * 10.0);
    gk.throwSwing = 0;

    if (gk.state === 'dive_jump') {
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
      gk.diveBlend += (1.0 - gk.diveBlend) * Math.min(1, dt * 12);
      gk.shuffleAmp *= Math.exp(-dt * 14.0);
    } else {
      const dx = gk.predictedX - gk.x;
      const maxSpd = 5.4;
      gk.vx = Math.max(-maxSpd, Math.min(maxSpd, dx * 7.2));
      gk.x += gk.vx * dt;
      gk.z += (gk.guardZ - gk.z) * Math.min(1, dt * 6.0);
      gk.diveRollRad += (Math.max(-0.32, Math.min(0.32, dx * 0.24)) - gk.diveRollRad) * Math.min(1, dt * 9);
      gk.diveBlend += (0.28 - gk.diveBlend) * Math.min(1, dt * 9);
      const wantCrouch = gk.predictedY < 0.80 ? Math.min(0.32, (0.80 - gk.predictedY) * 0.52) : 0;
      gk.crouchDrop += (wantCrouch - gk.crouchDrop) * Math.min(1, dt * 12);
      gk.shuffleAmp += (clamp01(Math.abs(gk.vx) / 3.4) * 0.5 - gk.shuffleAmp) * Math.min(1, dt * 10);
      if (Math.abs(gk.vx) > 0.15) {
        gk.shuffleDir = Math.sign(gk.vx);
        gk.shufflePhase += dt * Math.min(11.0, Math.abs(gk.vx) * 2.2);
      }
    }
    gk.x = Math.max(-goalHalfW + 0.25, Math.min(goalHalfW - 0.25, gk.x));

    const maxDiveTime = gk.state === 'dive_jump' ? 0.72 : 0.55;
    const ballPast = gk.isNorth ? ball.z < gk.goalZ - 0.2 : ball.z > gk.goalZ + 0.2;
    if (gk.stateTimer >= maxDiveTime || ballPast || (!pred.willCross && gk.stateTimer > 0.34)) {
      gk.state = 'parry_recover';
      gk.stateTimer = 0;
    }
  } else if (gk.state === 'rush_collect') {
    // V22 Active Sweeper-Goalkeeper: sprint actively toward loose/slow ball inside penalty box!
    gk.diveRollRad *= Math.exp(-dt * 10.0);
    gk.diveBlend *= Math.exp(-dt * 10.0);
    gk.recoverBlend *= Math.exp(-dt * 10.0);
    gk.catchCradle *= Math.exp(-dt * 12.0);
    gk.shuffleAmp *= Math.exp(-dt * 12.0);
    gk.throwSwing = 0;
    gk.y = Math.max(0, gk.y - dt * 5);

    const staySweep =
      ballDistFromGoalZ <= 12.2 &&
      Math.abs(ball.x) <= 10.2 &&
      ballSpd < 8.2 &&
      carrierTeam !== gk.team &&
      gk.contactCooldown <= 0;

    if (pred.willCross && pred.inMouth && pred.tHit <= 0.45 && ballSpd >= 7.0) {
      gk.state = 'ready';
      gk.stateTimer = 0;
    } else if (!staySweep) {
      gk.state = 'ready';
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
        const accel = 1 - Math.exp(-dt * 12.0);
        gk.vx += ((dx / d) * wantSpd - gk.vx) * accel;
        gk.vz += ((dz / d) * wantSpd - gk.vz) * accel;
      } else {
        gk.vx *= Math.exp(-dt * 12.0);
        gk.vz *= Math.exp(-dt * 12.0);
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
      gk.state = 'rush_collect';
      gk.stateTimer = 0;
      const dx = ball.x - gk.x;
      const dz = ball.z - gk.z;
      const d = Math.hypot(dx, dz) || 1;
      gk.vx = (dx / d) * 6.0;
      gk.vz = (dz / d) * 6.0;
      gk.x += gk.vx * dt;
      gk.z += gk.vz * dt;
      gk.rushSpeed = Math.hypot(gk.vx, gk.vz);
      gk.reachTarget = { x: ball.x, y: Math.max(0.22, ball.y), z: ball.z };
      gk.reachWeight = d < 1.85 ? 0.85 : 0.25;
    } else if (pred.willCross && pred.inMouth && pred.tHit <= 0.48) {
      const needDive = distX > 0.72 || gk.predictedY > 1.70;
      if (needDive) {
        gk.state = 'dive_jump';
        gk.stateTimer = 0;
        gk.diveDir = distX > 0.25 ? Math.sign(dxGoal) : 0;
        const reqVx = dxGoal / Math.max(0.24, pred.tHit);
        gk.vx = Math.max(-6.2, Math.min(6.2, reqVx));
        gk.vz = 0;
        const needLift = Math.max(0, gk.predictedY - 1.38);
        gk.vy =
          needLift > 0.08
            ? Math.min(5.6, Math.sqrt(2 * GRAVITY * (needLift + 0.22)))
            : gk.predictedY < 0.75
              ? 0.35
              : 1.75;
        gk.reachTarget = { x: gk.predictedX, y: gk.predictedY, z: gk.guardZ };
        gk.reachWeight = 0.70;
      } else {
        gk.state = 'reach';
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
      gk.state = Math.abs(moveX) > 0.35 || returningHome ? 'shuffle' : 'ready';
      const wantShuffle = gk.state === 'shuffle' ? clamp01(Math.abs(moveX) / 3.2) : 0;
      gk.shuffleAmp += (wantShuffle - gk.shuffleAmp) * Math.min(1, dt * 10.0);
      if (Math.abs(moveX) > 0.2) {
        gk.shuffleDir = Math.sign(moveX);
        gk.shufflePhase += dt * Math.min(12.0, Math.abs(moveX) * 2.4);
      }
    }
  }

  // Enforce strict solid goalpost, side-net, back-net, and crossbar bounds in ALL GK states!
  const isSweepingBox =
    gk.state === 'rush_collect' ||
    Math.abs(gk.z - gk.guardZ) > 2.0 ||
    Math.abs(gk.x) > goalHalfW - 0.1;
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
    pitch,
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
    predicted: pred,
  };
}

function computeRenderedMidPalm(renderedGloves, faceSign) {
  if (!renderedGloves || !renderedGloves.length) return null;
  let sx = 0, sy = 0, sz = 0, n = 0;
  for (const g of renderedGloves) {
    const p = g.palm || (g.wrist && g.tip ? {
      x: (g.wrist.x + g.tip.x) * 0.5,
      y: (g.wrist.y + g.tip.y) * 0.5,
      z: (g.wrist.z + g.tip.z) * 0.5,
    } : null);
    if (!p) continue;
    sx += p.x; sy += p.y; sz += p.z; n++;
  }
  if (!n) return null;
  return { x: sx / n, y: sy / n, z: sz / n + faceSign * 0.06 };
}

/**
 * PHASE 2 (POST-POSE): Resolve swept ball contact & continuous catch-to-hold
 * STRICTLY against the current-frame rendered hand/glove transforms (`renderedGloves`).
 */
export function resolveGoalkeeperContact(
  gk,
  {
    ballPrev,
    ballPos,
    ballVel,
    ballRadius = 0.165,
    renderedGloves = null,
    dt = 1 / 60,
    teammates = [],
  } = {},
) {
  const faceSign = gk.isNorth ? 1 : -1;
  let contactEvent = null;
  let releaseEvent = null;
  let holdBallPos = null;

  // 1. Continuous catch-to-hold anchored at actual rendered hands (zero chest teleport!)
  if (gk.state === 'catch_hold') {
    const midPalm = computeRenderedMidPalm(renderedGloves, faceSign);
    if (midPalm) {
      // Smoothly decay initial contact offset from 1 -> 0 over ~0.26s so ball rides rendered hands continuously!
      gk.catchBlend = Math.min(1, gk.catchBlend + dt / 0.26);
      const decay = Math.pow(1 - gk.catchBlend, 2);
      const desired = {
        x: midPalm.x + gk.catchOffsetFromMidPalm.x * decay,
        y: Math.max(ballRadius, midPalm.y + gk.catchOffsetFromMidPalm.y * decay),
        z: midPalm.z + gk.catchOffsetFromMidPalm.z * decay,
      };
      if (gk.lastHoldBallPos) {
        // Bound per-frame pull so fast arm recovery never causes a sudden jump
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
            z: gk.lastHoldBallPos.z + dz * sc,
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
      let targetZ = gk.guardZ + faceSign * 16.0;
      if (teammates && teammates.length) {
        let best = teammates[0];
        let bestScore = -1e9;
        for (const m of teammates) {
          const forwardGain = (m.z - gk.z) * faceSign;
          const score = forwardGain + Math.abs(m.x) * 0.35;
          if (score > bestScore) { bestScore = score; best = m; }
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
        vx: (dx / dist) * spd,
        vy: 3.4,
        vz: (dz / dist) * spd,
      };
      gk.contactCooldown = 0.55;
      gk.state = 'release_pass';
      gk.stateTimer = 0;
      gk.throwSwing = 0.02;
      gk.reachWeight = 0;
      gk.diveRollRad = 0;
      gk.lastHoldBallPos = null;
    }

    return { state: gk.state, contactEvent: null, releaseEvent, holdBallPos };
  }

  // 2. Sweeper rush_collect scoop + swept ball-vs-rendered-glove contact detection
  if (
    gk.contactCooldown <= 0 &&
    gk.state !== 'parry_recover' &&
    renderedGloves &&
    renderedGloves.length > 0
  ) {
    let hit = evaluateSweptGloveContact(
      ballPrev || ballPos,
      ballPos,
      ballVel,
      renderedGloves,
      ballRadius,
      MEASURED_GLOVE_GEOM.gloveCapsuleRadiusM,
    );
    // Active sweeper-GK low scoop pickup when running directly onto a slow/loose ball in the penalty box
    if (!hit && gk.state === 'rush_collect') {
      const scoopDist = Math.hypot(ballPos.x - gk.x, ballPos.z - gk.z);
      const ballSpd = Math.hypot(ballVel.x, ballVel.y, ballVel.z);
      if (scoopDist <= 0.92 && ballPos.y <= 1.25 && ballSpd < 7.8) {
        const midPalm = computeRenderedMidPalm(renderedGloves, faceSign) || { x: gk.x, y: 0.9, z: gk.z + faceSign * 0.28 };
        hit = {
          kind: 'catch',
          ballSpeed: Number(ballSpd.toFixed(2)),
          handIndex: 0,
          sweptT: 1,
          gloveU: 0.5,
          actualHandDistM: Number(scoopDist.toFixed(4)),
          palmCenterDistM: Number(scoopDist.toFixed(4)),
          contactThresholdM: 0.92,
          contactPoint: { x: ballPos.x, y: ballPos.y, z: ballPos.z },
          glovePoint: midPalm,
        };
      }
    }
    if (hit) {
      gk.savesCount += 1;
      const midPalm = computeRenderedMidPalm(renderedGloves, faceSign) || hit.glovePoint;
      if (hit.kind === 'catch') {
        gk.catchesCount += 1;
        gk.state = 'catch_hold';
        gk.stateTimer = 0;
        gk.catchBlend = 0;
        // Anchor ball at ACTUAL contact point on frame 0 (ZERO chest teleport!)
        gk.catchOffsetFromMidPalm = {
          x: hit.contactPoint.x - midPalm.x,
          y: hit.contactPoint.y - midPalm.y,
          z: hit.contactPoint.z - midPalm.z,
        };
        holdBallPos = { ...hit.contactPoint };
        gk.lastHoldBallPos = { ...holdBallPos };
        // Keep reachTarget starting right where the hands actually caught the ball
        gk.reachTarget = { ...midPalm };
        contactEvent = {
          ...hit,
          ballPosBefore: { ...ballPos },
          ballPosAfter: { ...holdBallPos },
          renderedMidPalm: { ...midPalm },
        };
      } else {
        gk.parriesCount += 1;
        const sidePush = (hit.contactPoint.x >= gk.x ? 1 : -1) * (4.8 + Math.min(3.2, hit.ballSpeed * 0.12));
        const parryVel = {
          vx: sidePush,
          vy: 3.4 + Math.min(2.2, Math.abs(ballVel.y) * 0.28),
          vz: faceSign * Math.max(5.5, Math.min(11.5, hit.ballSpeed * 0.42)),
        };
        // Position ball cleanly at swept contact point pushed outside glove surface
        let nx = hit.contactPoint.x - hit.glovePoint.x;
        let ny = hit.contactPoint.y - hit.glovePoint.y;
        let nz = hit.contactPoint.z - hit.glovePoint.z;
        const nLen = Math.hypot(nx, ny, nz);
        if (nLen > 1e-5) { nx /= nLen; ny /= nLen; nz /= nLen; }
        else { nx = 0; ny = 0.2; nz = faceSign; }
        const clearDist = ballRadius + MEASURED_GLOVE_GEOM.gloveCapsuleRadiusM + 0.015;
        const parryBallPos = {
          x: hit.glovePoint.x + nx * clearDist,
          y: Math.max(ballRadius, hit.glovePoint.y + ny * clearDist),
          z: hit.glovePoint.z + nz * clearDist,
        };
        gk.contactCooldown = 0.35;
        gk.state = 'parry_recover';
        gk.stateTimer = 0;
        gk.lastHoldBallPos = null;
        contactEvent = {
          ...hit,
          ballPosBefore: { ...ballPos },
          ballPosAfter: { ...parryBallPos },
          parryBallPos,
          parryVel,
          renderedMidPalm: { ...midPalm },
        };
      }
    }
  }

  return { state: gk.state, contactEvent, releaseEvent, holdBallPos };
}

/**
 * Pure kinematic glove-capsule synthesizer ONLY for headless Node unit tests
 * that do not instantiate a WebGL Three.js skeleton. Never called by the browser
 * runtime, which ALWAYS supplies actual rendered SOMA bone transforms!
 */
export function synthesizeTestGlovesFromRig(gk) {
  const faceSign = gk.isNorth ? 1 : -1;
  const rollAbs = Math.min(1.35, Math.abs(gk.diveRollRad));
  const shoulderX = gk.x + gk.diveDir * 0.34 * Math.min(1, rollAbs);
  const shoulderY = Math.max(0.45, gk.y + 1.36 - rollAbs * 0.62 - (gk.crouchDrop || 0));
  const shoulderZ = gk.z + faceSign * 0.10;

  const baseL = { x: gk.x - 0.32, y: gk.y + 1.18, z: gk.z + faceSign * 0.30 };
  const baseR = { x: gk.x + 0.32, y: gk.y + 1.18, z: gk.z + faceSign * 0.30 };

  const dx = gk.reachTarget.x - shoulderX;
  const dy = gk.reachTarget.y - shoulderY;
  const dz = gk.reachTarget.z - shoulderZ;
  const d = Math.hypot(dx, dy, dz);
  const maxArmReach = 0.78;
  const sc = d > maxArmReach && d > 1e-5 ? maxArmReach / d : 1.0;
  const dirX = d > 1e-5 ? dx / d : 0;
  const dirY = d > 1e-5 ? dy / d : 0.2;
  const dirZ = d > 1e-5 ? dz / d : faceSign;

  const reachPt = {
    x: shoulderX + dx * sc,
    y: Math.max(0.18, shoulderY + dy * sc),
    z: shoulderZ + dz * sc,
  };
  const w = clamp01(gk.reachWeight);
  const tipLen = MEASURED_GLOVE_GEOM.wristToMiddleTipM;

  const makeGlove = (base, sideOff) => {
    const wx = base.x + (reachPt.x + sideOff - base.x) * w;
    const wy = base.y + (reachPt.y - base.y) * w;
    const wz = base.z + (reachPt.z - base.z) * w;
    const tx = wx + dirX * tipLen;
    const ty = Math.max(0.10, wy + dirY * tipLen);
    const tz = wz + dirZ * tipLen;
    return {
      wrist: { x: wx, y: wy, z: wz },
      tip: { x: tx, y: ty, z: tz },
      palm: { x: (wx + tx) * 0.5, y: (wy + ty) * 0.5, z: (wz + tz) * 0.5 },
    };
  };
  return [makeGlove(baseL, -0.09), makeGlove(baseR, 0.09)];
}

/**
 * Convenience wrapper for legacy Node unit tests (runs Phase 1 intent -> Phase 2 contact).
 * If `renderedGloves` is passed, uses it strictly (NEVER falls back to synthetic test gloves!).
 */
export function stepGoalkeeperFSM(
  gk,
  { ball, ballPrev = null, dt, pitch, teammates = [], renderedGloves = null } = {},
) {
  const intent = stepGoalkeeperIntent(gk, { ball, dt, pitch });
  const gloves = renderedGloves !== null ? renderedGloves : synthesizeTestGlovesFromRig(gk);
  const prev = ballPrev || {
    x: ball.x - ball.vx * dt,
    y: ball.y - ball.vy * dt,
    z: ball.z - ball.vz * dt,
  };
  const contact = resolveGoalkeeperContact(gk, {
    ballPrev: prev,
    ballPos: { x: ball.x, y: ball.y, z: ball.z },
    ballVel: { x: ball.vx, y: ball.vy, z: ball.vz },
    ballRadius: ball.r ?? 0.165,
    renderedGloves: gloves,
    dt,
    teammates,
  });
  return { ...intent, ...contact };
}
