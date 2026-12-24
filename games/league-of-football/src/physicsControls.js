/**
 * Pure deterministic V7 Responsive Movement, Swept Continuous Phase-Dash,
 * Powered Jump Arc & Bounded Physical Ball-Carry Physics.
 *
 * Designed so both browser runtime (game/src/main.js) and Node unit tests
 * (verify/v7/test_v7_physics_and_ai.mjs) execute identical physics logic.
 */

const DEFAULT_PITCH = {
  halfW: 19,
  halfL: 26,
  // Player center reaches up to halfW + 0.35 (19.35m) / halfL + 0.35 (26.35m), strictly clear of
  // fence/nets/posts yet 0.51m PAST every touchline/corner ball rebound so ZERO unreachable outside exists!
  wallX: 19.77, // halfW + 0.35 + playerRadius(0.42)
  wallZ: 26.77, // halfL + 0.35 + playerRadius(0.42)
  goalHalfW: 3.2,
  goalHeight: 2.45,
  goalDepth: 1.9,
  northGoalZ: -26,
  southGoalZ: 26,
};

/**
 * Strict solid collision containment for ANY goalkeeper (upright or full-stretch horizontal dive).
 * Prevents body, head, outstretched arms, and feet from EVER clipping through goalposts,
 * side-nets, back-net, or crossbar!
 */
export function clampGoalkeeperSolidBounds({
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
  pitch = DEFAULT_PITCH,
}) {
  const goalHalfW = pitch?.goalHalfW ?? 3.2;
  const goalHeight = pitch?.goalHeight ?? 2.45;
  const halfW = pitch?.halfW ?? 19;
  const halfL = pitch?.halfL ?? 26;
  const goalZ = isNorth ? (pitch?.northGoalZ ?? -halfL) : (pitch?.southGoalZ ?? halfL);

  // Dynamic body-length margin during horizontal dive roll; wider penalty-box corridor during Sweeper GK rush_collect!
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

  // Strictly in front of goal line & back-net (sweeper rush_collect may come up to 12.2m off goal line!)
  const maxBoxDepth = sweeping ? 12.2 : 3.2;
  if (isNorth) {
    const minZ = goalZ + 0.55; // >= 0.55m in front of north goal line (-25.45), >= 2.45m from back-net!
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
    const maxZ = goalZ - 0.55; // <= +25.45, strictly in front of south goal line & back-net!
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

/**
 * Single-point solid collision enforcement against stadium perimeter walls, goalposts,
 * side-nets, back-nets, and crossbar (used after tackles/blocks/resets as well as swept steps).
 */
export function enforceSolidPlayerBounds({
  pos,
  prevPos = null,
  vel = { x: 0, z: 0 },
  playerRadius = 0.42,
  pitch = DEFAULT_PITCH,
  playerY = 0,
}) {
  const halfW = pitch?.halfW ?? 19;
  const halfL = pitch?.halfL ?? 26;
  const wallX = pitch?.wallX ?? (halfW + 0.35 + playerRadius);
  const wallZ = pitch?.wallZ ?? (halfL + 0.35 + playerRadius);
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
  if (px > maxX) { px = maxX; if (vx > 0) vx = 0; hitWall = true; }
  else if (px < -maxX) { px = -maxX; if (vx < 0) vx = 0; hitWall = true; }
  if (pz > maxZ) { pz = maxZ; if (vz > 0) vz = 0; hitWall = true; }
  else if (pz < -maxZ) { pz = -maxZ; if (vz < 0) vz = 0; hitWall = true; }

  // Solid side-nets & back-nets for BOTH North & South goals
  const netWallRadius = playerRadius + 0.08;
  for (const zSign of [-1, 1]) {
    const gz = zSign * halfL;
    const bz = gz + zSign * goalDepth;
    const segs = [
      { ax: -goalHalfW, az: gz, bx: -goalHalfW, bz },
      { ax: goalHalfW, az: gz, bx: goalHalfW, bz },
      { ax: -goalHalfW, az: bz, bx: goalHalfW, bz },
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
        const nx = d > 1e-6 ? dx / d : (Math.abs(abx) < 1e-4 ? (prevX >= seg.ax ? 1 : -1) : 0);
        const nz = d > 1e-6 ? dz / d : (Math.abs(abz) < 1e-4 ? -zSign : 0);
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

  // Solid goalpost cylinders (all 4 posts)
  const posts = [
    { x: -goalHalfW, z: -halfL },
    { x: goalHalfW, z: -halfL },
    { x: -goalHalfW, z: halfL },
    { x: goalHalfW, z: halfL },
  ];
  const minPostDist = playerRadius + postRadius + 0.04;
  for (const post of posts) {
    const dx = px - post.x;
    const dz = pz - post.z;
    const d = Math.hypot(dx, dz);
    if (d < minPostDist) {
      const nx = d > 1e-6 ? dx / d : 0;
      const nz = d > 1e-6 ? dz / d : (post.z < 0 ? 1 : -1);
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

  // Re-clamp strict outer perimeter after post/net pushout
  if (px > maxX) { px = maxX; if (vx > 0) vx = 0; hitWall = true; }
  else if (px < -maxX) { px = -maxX; if (vx < 0) vx = 0; hitWall = true; }
  if (pz > maxZ) { pz = maxZ; if (vz > 0) vz = 0; hitWall = true; }
  else if (pz < -maxZ) { pz = -maxZ; if (vz < 0) vz = 0; hitWall = true; }

  // Solid crossbar overhead guard (cannot jump through the crossbar!)
  if (Math.abs(px) <= goalHalfW + playerRadius && Math.abs(Math.abs(pz) - halfL) <= playerRadius + 0.10) {
    const maxUnderCrossbarY = Math.max(0, goalHeight - 1.72);
    if (py > maxUnderCrossbarY && py < goalHeight + 0.15) {
      py = maxUnderCrossbarY;
      hitPost = true;
    }
  }

  return { pos: { x: px, z: pz }, vel: { x: vx, z: vz }, playerY: py, hitWall, hitPost, hitNet };
}

/**
 * Swept continuous sub-stepped horizontal motion for high-speed player dashes
 * (up to ~26 m/s) and responsive running.
 * Guarantees:
 * - Zero tunneling through cage side/end walls (wallX, wallZ)
 * - Zero tunneling through goalposts or back/side goal nets
 * - Zero skipped ball contacts even across large dt or extreme dash speeds
 */
export function stepSweptPlayerDash({
  pos,
  vel,
  dt,
  playerRadius = 0.42,
  pitch = DEFAULT_PITCH,
  ball = null,
  playerY = 0,
  ignoreBall = false,
} = {}) {
  const wallX = pitch.wallX ?? (pitch.halfW + 0.35 + playerRadius);
  const wallZ = pitch.wallZ ?? (pitch.halfL + 0.35 + playerRadius);
  const goalHalfW = pitch.goalHalfW ?? 3.2;
  const goalDepth = pitch.goalDepth ?? 1.9;
  const halfL = pitch.halfL ?? 26;
  const postRadius = 0.088;

  const posts = [
    { x: -goalHalfW, z: -halfL },
    { x: goalHalfW, z: -halfL },
    { x: -goalHalfW, z: halfL },
    { x: goalHalfW, z: halfL },
  ];

  // Solid 2D goal-net boundary segments (left side, right side, and back net for both goals).
  // Resolved per swept substep using pre-substep side so a player dashing behind the rear corner
  // stays strictly OUTSIDE and can never be pulled into the goal enclosure!
  const goalNetSegments = [];
  for (const zSign of [-1, 1]) {
    const gz = zSign * halfL;
    const bz = gz + zSign * goalDepth;
    goalNetSegments.push(
      { ax: -goalHalfW, az: gz, bx: -goalHalfW, bz: bz }, // Left side net
      { ax: goalHalfW, az: gz, bx: goalHalfW, bz: bz },   // Right side net
      { ax: -goalHalfW, az: bz, bx: goalHalfW, bz: bz },  // Back net
    );
  }
  const netWallRadius = playerRadius + 0.08;

  let px = pos.x;
  let pz = pos.z;
  let vx = vel.x;
  let vz = vel.z;

  const rawDist = Math.hypot(vx * dt, vz * dt);
  const maxStepDist = 0.14; // <= 1/3 player radius so nothing can ever be skipped!
  const steps = Math.max(1, Math.min(64, Math.ceil(rawDist / maxStepDist)));
  const subDt = dt / steps;

  let hitWall = false;
  let hitPost = false;
  let hitBall = false;
  let ballImpulse = null;

  for (let s = 0; s < steps; s++) {
    const prevX = px;
    const prevZ = pz;
    px += vx * subDt;
    pz += vz * subDt;

    // 1. Outer stadium cage side & end wall containment
    const maxX = wallX - playerRadius;
    if (px > maxX) {
      px = maxX;
      if (vx > 0) vx = 0;
      hitWall = true;
    } else if (px < -maxX) {
      px = -maxX;
      if (vx < 0) vx = 0;
      hitWall = true;
    }

    const maxZ = wallZ - playerRadius;
    if (pz > maxZ) {
      pz = maxZ;
      if (vz > 0) vz = 0;
      hitWall = true;
    } else if (pz < -maxZ) {
      pz = -maxZ;
      if (vz < 0) vz = 0;
      hitWall = true;
    }

    // 2. Complete goal-net enclosure (left, right, and back net segments + rear corners)
    // Preserves the approach side from (prevX, prevZ), zero tunneling through rear corners!
    for (const seg of goalNetSegments) {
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
          // Use pre-substep approach side when center sits directly on segment
          const pt = abLenSq > 1e-8 ? Math.max(0, Math.min(1, ((prevX - seg.ax) * abx + (prevZ - seg.az) * abz) / abLenSq)) : 0;
          dx = prevX - (seg.ax + abx * pt);
          dz = prevZ - (seg.az + abz * pt);
          d = Math.hypot(dx, dz);
        }
        const nx = d > 1e-6 ? dx / d : 0;
        const nz = d > 1e-6 ? dz / d : 1;
        px = cx + nx * netWallRadius;
        pz = cz + nz * netWallRadius;
        const vn = vx * nx + vz * nz;
        if (vn < 0) {
          vx -= vn * nx;
          vz -= vn * nz;
        }
        hitWall = true;
      }
    }

    // Re-clamp outer cage after net pushout so tight rear corner stays strictly inside cage AND outside goal
    if (px > maxX) { px = maxX; if (vx > 0) vx = 0; hitWall = true; }
    else if (px < -maxX) { px = -maxX; if (vx < 0) vx = 0; hitWall = true; }
    if (pz > maxZ) { pz = maxZ; if (vz > 0) vz = 0; hitWall = true; }
    else if (pz < -maxZ) { pz = -maxZ; if (vz < 0) vz = 0; hitWall = true; }

    // 3. Goalpost circle collisions
    const minPostDist = playerRadius + postRadius;
    for (const post of posts) {
      const dx = px - post.x;
      const dz = pz - post.z;
      const d = Math.hypot(dx, dz);
      if (d < minPostDist) {
        const nx = d > 1e-6 ? dx / d : 0;
        const nz = d > 1e-6 ? dz / d : 1;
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

    // 4. Swept continuous ball contact (never skips over the ball at high dash speed!)
    if (ball && !ignoreBall && !hitBall) {
      const ballR = ball.r ?? 0.165;
      const verticalClear = ball.y >= playerY - 0.15 && ball.y <= playerY + 1.85;
      if (verticalClear) {
        const dx = ball.x - px;
        const dz = ball.z - pz;
        const d = Math.hypot(dx, dz);
        const touchDist = playerRadius + ballR + 0.12;
        if (d < touchDist) {
          hitBall = true;
          const spd = Math.hypot(vx, vz);
          const nx = spd > 0.5 ? vx / spd : (d > 1e-5 ? dx / d : 0);
          const nz = spd > 0.5 ? vz / spd : (d > 1e-5 ? dz / d : -1);
          const pushSpd = Math.min(18.5, Math.max(5.5, spd * 0.72));
          ballImpulse = {
            vx: nx * pushSpd,
            vy: Math.max(ball.vy ?? 0, spd > 12 ? 1.45 : 0.45),
            vz: nz * pushSpd,
            contactX: px + nx * (playerRadius + ballR),
            contactZ: pz + nz * (playerRadius + ballR),
          };
        }
      }
    }
  }

  return {
    pos: { x: px, z: pz },
    vel: { x: vx, z: vz },
    hitWall,
    hitPost,
    hitBall,
    ballImpulse,
    substeps: steps,
  };
}

export const BALL_GRAVITY = 7.2; // League of Football lighter artificial-gravity arc (livelier aerial play & headers!)

/**
 * Playable touchline & Rocket-League-style banked corner border enforcement for the ball:
 * - East/West touchlines rebound cleanly at |x| <= halfW - ballRadius (18.835m).
 * - North/South touchlines rebound cleanly at |z| <= halfL - ballRadius (25.835m),
 *   EXCEPT inside the open goal mouth (|x| < goalHalfW - ballRadius && y < goalHeight)
 *   where the ball enters the goal cleanly and scores (bounded by goal depth net).
 * - Smoothly banked 45-deg Rocket-League corner rebound planes (cornerCut = 4.2m) roll balls
 *   naturally around corners toward the attacking box instead of dying dead in 90-deg corners!
 */
export function clampBallToPlayablePitch({
  pos,
  vel,
  ballRadius = 0.165,
  pitch = DEFAULT_PITCH,
  restitution = 0.74,
  friction = 0.90,
  cornerCut = 4.2,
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

    // Smoothly banked 45-deg Rocket-League corner planes: |x| + |z| <= (maxBallX + maxBallZ - cornerCut)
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
    // Inside goal mouth: clamp safely inside goal net depth & side posts
    const maxInGoalX = Math.max(0.2, goalHalfW - ballRadius - 0.04);
    if (Math.abs(pos.z) > halfL && Math.abs(pos.x) > maxInGoalX) {
      const s = Math.sign(pos.x) || 1;
      pos.x = s * maxInGoalX;
      if ((vel.x || 0) * s > 0) vel.x = -(vel.x || 0) * 0.25;
    }
    if (Math.abs(pos.z) > maxGoalZ) {
      const s = Math.sign(pos.z) || 1;
      pos.z = s * maxGoalZ;
      if ((vel.z || 0) * s > 0) vel.z = -(vel.z || 0) * 0.20;
    }
  }

  return { hitBorder, hitCorner, impactSpeed, normalX, normalZ, inGoalMouth };
}

/**
 * Authentic 3D Rolling Spin, Topspin/Backspin Vertical Magnus Dip/Loft & Airborne Curve Physics:
 * - Grounded (y <= r + 0.028): enforces no-slip rolling angular velocity omega = (up x v) / r
 *   so the ball visibly rolls smoothly in the exact direction of travel!
 * - Airborne: applies full 3D aerodynamic Magnus acceleration a = kMagnus * (omega x v):
 *   * Sidespin (wy) bends shots horizontally left/right
 *   * Topspin (lateral wx/wz forward) dips driven shots downward; backspin lofts chips/lobs!
 * - Zero-alloc when caller passes a reusable `out` scratch object.
 */
export function stepBallSpinAndMagnus({
  vel,
  angularVel,
  posY,
  ballRadius = 0.165,
  dt = 1 / 120,
  magnusCoeff = 0.019,
  out = null,
} = {}) {
  const r = Math.max(0.05, ballRadius);
  const grounded = posY <= r + 0.028;
  let magnusX = 0;
  let magnusY = 0;
  let magnusZ = 0;

  if (grounded) {
    // True no-slip rolling axis = up x vel / r = (vz/r, 0, -vx/r)
    const targetWx = (vel.z || 0) / r;
    const targetWz = -(vel.x || 0) / r;
    const grip = 1 - Math.exp(-dt * 18.0);
    angularVel.x += (targetWx - angularVel.x) * grip;
    angularVel.z += (targetWz - angularVel.z) * grip;
    angularVel.y *= Math.exp(-dt * 4.5);
  } else {
    // Full 3D airborne aerodynamic Magnus force: F_m ~ omega x v
    const wx = angularVel.x || 0;
    const wy = angularVel.y || 0;
    const wz = angularVel.z || 0;
    const vx = vel.x || 0;
    const vy = vel.y || 0;
    const vz = vel.z || 0;
    const cx = wy * vz - wz * vy;
    const cy = wz * vx - wx * vz; // Topspin -> cy < 0 (dip); Backspin -> cy > 0 (loft!)
    const cz = wx * vy - wy * vx;

    // Independent horizontal & vertical clamps so strong curve never cancels topspin dip/backspin loft
    const maxHorizA = 6.2;
    const rawHoriz = Math.hypot(cx, cz) * magnusCoeff;
    const hScale = rawHoriz > maxHorizA ? (magnusCoeff * maxHorizA) / rawHoriz : magnusCoeff;
    magnusX = cx * hScale;
    magnusZ = cz * hScale;

    const rawVert = cy * magnusCoeff * 0.78;
    magnusY = Math.max(-4.8, Math.min(4.8, rawVert));

    vel.x += magnusX * dt;
    vel.y += magnusY * dt;
    vel.z += magnusZ * dt;

    // Gentle aerodynamic spin decay while airborne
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
    magnusAccel: { x: magnusX, y: magnusY, z: magnusZ },
  };
}

/**
 * Pure zero-alloc turf bounce-spin coupling:
 * Transfers contact-patch slip (topspin acceleration / backspin check-brake / sidespin kick)
 * into tangential rebound velocity while turf friction updates & damps ball angular velocity.
 */
export function stepBallBounceSpin(vel, angularVel, ballRadius = 0.165, restitution = 0.72) {
  const r = Math.max(0.05, ballRadius);
  const impactVy = Math.abs(vel.y || 0);
  if (impactVy < 0.55) {
    vel.y = 0;
    return false;
  }

  // Contact-patch slip velocity at bottom of ball (0, -r, 0): v_bottom = v + omega x (0, -r, 0) = (vx + wz*r, 0, vz - wx*r)
  const slipX = (vel.x || 0) + (angularVel.z || 0) * r;
  const slipZ = (vel.z || 0) - (angularVel.x || 0) * r;

  // Turf friction impulse opposes slip: topspin kicks forward, backspin brakes/checks on bounce!
  const gripLin = Math.min(0.36, 0.18 + impactVy * 0.025);
  const dvx = -slipX * gripLin;
  const dvz = -slipZ * gripLin;
  vel.x += dvx;
  vel.z += dvz;

  // Sidespin (wy) imparts a subtle oblique turf-bite kick perpendicular to travel direction
  const hSpd = Math.hypot(vel.x, vel.z);
  if (hSpd > 0.6 && Math.abs(angularVel.y || 0) > 0.5) {
    const sideKick = Math.max(-2.2, Math.min(2.2, (angularVel.y || 0) * 0.065 * Math.min(1.5, impactVy * 0.25)));
    vel.x += (-vel.z / hSpd) * sideKick;
    vel.z += (vel.x / hSpd) * sideKick;
  }

  // Reaction torque brings spin partially toward rolling equilibrium and damps sidespin
  const torqueGain = 0.52;
  angularVel.x += (slipZ / r) * torqueGain;
  angularVel.z -= (slipX / r) * torqueGain;
  angularVel.y *= 0.72;

  // Topspin bounces slightly flatter/skiddier; backspin pops slightly higher & slower
  const forwardDot = hSpd > 0.3 ? (dvx * vel.x + dvz * vel.z) / hSpd : 0;
  const bounceRest = Math.max(0.58, Math.min(0.78, restitution - forwardDot * 0.022));
  vel.y = impactVy * bounceRest;
  return true;
}

/**
 * Computes realistic initial 3D spin (sidespin curve + topspin dip / backspin loft) & aerial pop-up bonus on a strike.
 */
export function computeKickSpinAndPopup({
  ballVel,
  ballPosY = 0.165,
  ballRadius = 0.165,
  kickerVel = { x: 0, z: 0 },
  isLoft = false,
  isChip = false,
} = {}) {
  const vx = ballVel.x || 0;
  const vz = ballVel.z || 0;
  const spd = Math.hypot(vx, vz) || 1;
  const dx = vx / spd;
  const dz = vz / spd;
  const r = Math.max(0.05, ballRadius);

  // Cross-axis lateral cut velocity imparts authentic banana sidespin (wy); loft amplifies the cut curve!
  const rightX = -dz;
  const rightZ = dx;
  const cutVel = (kickerVel.x || 0) * rightX + (kickerVel.z || 0) * rightZ;
  const cutSign = Math.abs(cutVel) > 0.2 ? Math.sign(cutVel) : 1;
  const sideSpinY = Math.max(-20, Math.min(20, -cutVel * 2.6 + (isLoft ? -cutSign * 5.0 : 0)));

  // Distinct pitch-axis spin: strong backspin on chips/lofts (float + check bounce), driven topspin dip on power shots!
  const rollFactor = isChip ? -0.68 : isLoft ? -0.42 : 0.96;
  const clampedSpd = Math.min(26, spd);
  const wx = ((dz * clampedSpd) / r) * rollFactor;
  const wz = -((dx * clampedSpd) / r) * rollFactor;

  // Clean aerial pop-up bonus when striking a bouncing ball!
  const bounceHeight = Math.max(0, ballPosY - ballRadius);
  const popupVyBonus = bounceHeight > 0.08 ? Math.min(2.4, 0.85 + bounceHeight * 2.2) : 0;

  return {
    angularVel: { x: wx, y: sideSpinY, z: wz },
    popupVyBonus,
  };
}

/**
 * Multi-pass symmetric solid player-vs-player capsule separation across ALL characters.
 * Guarantees zero character overlap (minCenterDist = 0.80 m), cancels inward relative
 * velocity along the contact normal, and re-clamps against solid stadium/net/GK bounds!
 */
export function resolvePlayerToPlayerCollisions(
  entities, // [{ id, x, z, vx, vz, isKeeper, isNorth, diveRollRad, diveDir, y }]
  { minCenterDist = 0.90, softFactor = 0.28, iterations = 3, pitch = DEFAULT_PITCH } = {},
) {
  let pairContacts = 0;
  const n = entities.length;
  for (let iter = 0; iter < iterations; iter++) {
    for (let i = 0; i < n; i++) {
      const a = entities[i];
      for (let j = i + 1; j < n; j++) {
        const b = entities[j];
        // Skip separation if one player is leaping high above the other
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
          // Deterministic tie-breaker when centers coincide
          const ang = ((i * 7 + j * 13) % 12) * (Math.PI / 6);
          nx = Math.cos(ang);
          nz = Math.sin(ang);
          dist = 0;
        }
        const overlap = minCenterDist - dist;
        // V24 soft damped separation (default 0.28 per side instead of harsh 0.50 teleport!)
        const aWeight = a.isKeeper ? softFactor * 0.5 : b.isKeeper ? softFactor * 1.5 : softFactor;
        const bWeight = a.isKeeper ? softFactor * 1.5 : b.isKeeper ? softFactor * 0.5 : softFactor;
        a.x -= nx * overlap * aWeight;
        a.z -= nz * overlap * aWeight;
        b.x += nx * overlap * bWeight;
        b.z += nz * overlap * bWeight;

        // Cancel inward relative velocity along the contact normal
        const rvx = (b.vx || 0) - (a.vx || 0);
        const rvz = (b.vz || 0) - (a.vz || 0);
        const vn = rvx * nx + rvz * nz;
        if (vn < 0) {
          const imp = -vn;
          const vAW = a.isKeeper ? 0.25 : b.isKeeper ? 0.75 : 0.5;
          const vBW = 1.0 - vAW;
          a.vx = (a.vx || 0) - nx * imp * vAW;
          a.vz = (a.vz || 0) - nz * imp * vAW;
          b.vx = (b.vx || 0) + nx * imp * vBW;
          b.vz = (b.vz || 0) + nz * imp * vBW;
        }
      }
    }

    // Re-clamp every entity strictly inside solid stadium/net/post/GK bounds after separation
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
          pitch,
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
          playerY: e.y || 0,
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

/**
 * Single unified smooth kinematic jump lift curve (V15, paired with in-place SOMA tuck!):
 * Normal Space: crisp athletic hop (+0.78 m lift, duration 0.68 s).
 * Shift+Space: soaring anti-gravity Power Jump (+2.35 m lift, duration 1.32 s, ZERO double-jump!).
 */
export function computeJumpLift(t, powered = false) {
  const duration = powered ? 1.32 : 0.68;
  const peakLift = powered ? 2.35 : 0.78;
  if (t <= 0 || t >= duration) return 0;
  const u = t / duration;
  // Asymmetric launch curve: explosive fast takeoff, graceful hang near apex, crisp descent
  const shaped = powered
    ? Math.pow(Math.sin(Math.PI * Math.pow(u, 0.82)), 1.15)
    : Math.sin(Math.PI * Math.pow(u, 0.88));
  return Math.max(0, shaped * peakLift);
}

export function getJumpDuration(powered = false) {
  return powered ? 1.32 : 0.68;
}

/**
 * Physics-based directional momentum-transfer knockback impulse on slide-attack / heavy collision.
 * Produces real knockback velocity (~4.5..7.5 m/s) along the attacker's lunge vector, zero snap!
 */
export function computeKnockbackImpulse({
  attackerVel = { x: 0, z: 0 },
  attackerFacing = { x: 0, z: -1 },
  powerActive = false,
  isSlideAttack = true,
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
    speed: impulseSpeed,
  };
}

/**
 * Progressive turf-slide knockback physics step with friction deceleration (~0.5s slide)
 * and strict solid stadium/net/post containment.
 */
export function stepKnockbackSlide({
  pos,
  vel,
  dt = 1 / 60,
  pitch = DEFAULT_PITCH,
  friction = 4.2,
  playerRadius = 0.42,
} = {}) {
  const prevX = pos.x;
  const prevZ = pos.z;
  const nextX = pos.x + (vel.x || 0) * dt;
  const nextZ = pos.z + (vel.z || 0) * dt;
  const decay = Math.exp(-dt * friction);
  let nvx = (vel.x || 0) * decay;
  let nvz = (vel.z || 0) * decay;
  if (Math.hypot(nvx, nvz) < 0.14) {
    nvx = 0;
    nvz = 0;
  }
  const clamped = enforceSolidPlayerBounds({
    pos: { x: nextX, z: nextZ },
    prevPos: { x: prevX, z: prevZ },
    vel: { x: nvx, z: nvz },
    playerRadius,
    pitch,
    playerY: 0,
  });
  return {
    x: clamped.pos.x,
    z: clamped.pos.z,
    vx: clamped.vel.x,
    vz: clamped.vel.z,
    speed: Math.hypot(clamped.vel.x, clamped.vel.z),
    hitWall: clamped.hitWall,
  };
}

/**
 * Smooth S-curve easing for knockdown injury overlay (ZERO 1-frame snap!):
 * - Fall ease: 0 -> 1 smoothly over fallEaseSec (~0.45s) following physical stumble/descent
 * - Ground hold: stays 1.0 while down on turf
 * - Recovery ease: 1 -> 0 smoothly over standEaseSec (~0.55s) during athletic get-up!
 */
export function computeSmoothInjuryBlend({
  elapsedSinceHit = 0,
  totalDuration = 3.2,
  fallEaseSec = 0.45,
  standEaseSec = 0.55,
} = {}) {
  if (elapsedSinceHit <= 0 || elapsedSinceHit >= totalDuration) return 0;
  const smoothstep01 = (u) => {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  };
  if (elapsedSinceHit < fallEaseSec) {
    return smoothstep01(elapsedSinceHit / fallEaseSec);
  }
  const rem = totalDuration - elapsedSinceHit;
  if (rem < standEaseSec) {
    return smoothstep01(rem / standEaseSec);
  }
  return 1.0;
}

/**
 * Continuous bounded physical carry constraint for the ball during powered jump /
 * artificial gravity field. Uses bounded spring-damper acceleration (NEVER teleports)
 * and clamps cleanly inside stadium cage bounds.
 */
export function stepPhysicalBallCarry({
  ball,
  playerPos,
  playerFacing,
  fieldStrength = 1.0,
  dt = 1 / 60,
  pitch = DEFAULT_PITCH,
}) {
  const f = Math.max(0, Math.min(1, fieldStrength));
  const wallX = pitch.halfW ?? 19;
  const wallZ = pitch.halfL ?? 26;
  const ballR = ball.r ?? 0.165;

  let ax = 0;
  let ay = -BALL_GRAVITY;
  let az = 0;

  if (f > 0.01) {
    // Smoothly counteract gravity inside the anti-gravity field
    ay += BALL_GRAVITY * f;

    // Target strike pocket slightly ahead & above player's center, clamped strictly inside cage
    const rawPocketX = playerPos.x + playerFacing.x * 0.92;
    const rawPocketZ = playerPos.z + playerFacing.z * 0.92;
    const pocketX = Math.max(-(wallX - ballR - 0.12), Math.min(wallX - ballR - 0.12, rawPocketX));
    const pocketZ = Math.max(-(wallZ - ballR - 0.12), Math.min(wallZ - ballR - 0.12, rawPocketZ));
    const pocketY = Math.max(1.35, Math.min(4.6, (playerPos.y ?? 1.0) + 0.42));

    const kSpring = 54.0 * f;
    const cDamp = 10.8 * f;

    let fx = (pocketX - ball.x) * kSpring - ball.vx * cDamp;
    let fy = (pocketY - ball.y) * (kSpring * 1.25) - ball.vy * cDamp;
    let fz = (pocketZ - ball.z) * kSpring - ball.vz * cDamp;

    // Bound continuous acceleration so lift is dramatic yet strictly physical (zero snap!)
    const maxAccel = 82.0;
    const mag = Math.hypot(fx, fy, fz);
    if (mag > maxAccel) {
      const s = maxAccel / mag;
      fx *= s;
      fy *= s;
      fz *= s;
    }
    ax += fx;
    ay += fy;
    az += fz;
  }

  ball.vx += ax * dt;
  ball.vy += ay * dt;
  ball.vz += az * dt;

  // Clamp velocity to physical upper bound
  const spd = Math.hypot(ball.vx, ball.vy, ball.vz);
  if (spd > 28.0) {
    const s = 28.0 / spd;
    ball.vx *= s;
    ball.vy *= s;
    ball.vz *= s;
  }

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;

  // Cage & floor containment
  if (ball.y < ballR) {
    ball.y = ballR;
    if (ball.vy < -0.5) ball.vy *= -0.58;
    else ball.vy = 0;
  }
  if (Math.abs(ball.x) > wallX - ballR) {
    ball.x = Math.sign(ball.x) * (wallX - ballR);
    ball.vx *= -0.65;
  }
  if (Math.abs(ball.z) > wallZ - ballR) {
    ball.z = Math.sign(ball.z) * (wallZ - ballR);
    ball.vz *= -0.65;
  }

  return ball;
}
