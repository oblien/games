/**
 * V7 Outfield Team AI: Responsive Support Runs, Goal-Side Defensive Spacing & Anti-Clumping.
 *
 * Ensures NPCs react continuously and keep meaningful tactical spacing rather than
 * all chasing the exact same ball point.
 */

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function computeOutfieldDecisions({
  players = [],
  ball = { x: 0, y: 0.165, z: 0, vx: 0, vy: 0, vz: 0 },
  carrierId = null,
  pendingReceiverId = null,
  pitch = { halfW: 19, halfL: 26, northGoalZ: -26, southGoalZ: 26 },
  level = { graceSec: 0, tackleRange: 1.35, pressDist: 99, standOff: 0, reactSec: 0 },
  carrierAgeSec = 99,
}) {
  const halfW = pitch.halfW ?? 19;
  const halfL = pitch.halfL ?? 26;
  const decisions = new Map();

  const carrier = players.find((p) => p.id === carrierId) || null;
  const activeBlue = players.find((p) => p.team === 'blue' && p.active) || players.find((p) => p.team === 'blue');

  // Identify closest HEALTHY rival outfielder to press the ball (never assign an injured/knocked-down rival!)
  const rivalOutfield = players.filter((p) => p.team === 'rival' && p.role !== 'keeper');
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

  // Raw tactical target assignment per non-active outfield player
  const rawTargets = new Map();

  for (const p of players) {
    if (p.active || p.role === 'keeper') continue;

    const distBall = Math.hypot(ball.x - p.x, ball.z - p.z);

    if (p.team === 'blue') {
      // Blue attacks North (-Z)
      if (pendingReceiverId === p.id) {
        // Sprint directly onto incoming pass intercept point!
        const ix = clamp(ball.x + ball.vx * 0.28, -halfW + 1.8, halfW - 1.8);
        const iz = clamp(ball.z + ball.vz * 0.28, -halfL + 2.2, halfL - 2.2);
        rawTargets.set(p.id, { targetX: ix, targetZ: iz, speed: 7.4, intent: 'receive_pass', action: null });
      } else if (!carrierId && !p.injured && activeBlueDistBall > 3.5) {
        // V22 Never-Stuck Loose Ball: Blue AI teammate actively sprints onto loose balls when active player is > 3.5m away!
        const lx = clamp(ball.x + ball.vx * 0.12, -halfW + 1.5, halfW - 1.5);
        const lz = clamp(ball.z + ball.vz * 0.12, -halfL + 1.5, halfL - 1.5);
        rawTargets.set(p.id, { targetX: lx, targetZ: lz, speed: 7.0, intent: 'chase_loose_ball', action: null });
      } else if (carrier?.team === 'rival') {
        // Defensive recovery & pressing lane
        const anchorX = activeBlue ? (activeBlue.x >= 0 ? -5.8 : 5.8) : 0;
        const coverZ = clamp(ball.z + 5.0, -halfL + 6.0, halfL - 5.5);
        rawTargets.set(p.id, { targetX: anchorX, targetZ: coverZ, speed: 6.4, intent: 'defend_cover', action: null });
      } else {
        // Intelligent opposite-flank attacking support run ahead of the active carrier!
        const refX = activeBlue ? activeBlue.x : ball.x;
        const flankSign = refX >= 0 ? -1 : 1;
        const targetX = clamp(flankSign * (6.2 + Math.min(3.0, Math.abs(refX) * 0.25)), -halfW + 2.5, halfW - 2.5);
        const targetZ = clamp(Math.min(ball.z - 6.5, (activeBlue?.z ?? ball.z) - 5.5), -halfL + 4.8, halfL - 8.0);
        rawTargets.set(p.id, { targetX, targetZ, speed: 6.8, intent: 'attack_support', action: null });
      }
      continue;
    }

    // Rival team attacks South (+Z)
    if (carrierId === p.id) {
      const distSouthGoal = Math.hypot(0 - p.x, (pitch.southGoalZ ?? halfL) - p.z);
      if (distSouthGoal < 16.5) {
        rawTargets.set(p.id, {
          targetX: clamp(p.x * 0.5, -3.0, 3.0),
          targetZ: pitch.southGoalZ ?? halfL,
          speed: 6.2,
          intent: 'shoot_goal',
          action: 'shoot',
        });
      } else {
        // Check if teammate is open ahead for a crisp rival pass
        const mate = rivalOutfield.find((r) => r.id !== p.id && r.z > p.z + 3.5);
        if (mate && Math.abs(mate.x - p.x) > 3.2) {
          rawTargets.set(p.id, {
            targetX: mate.x,
            targetZ: mate.z + 2.0,
            speed: 6.2,
            intent: 'pass_teammate',
            action: 'pass',
            passTargetId: mate.id,
          });
        } else {
          rawTargets.set(p.id, {
            targetX: clamp(p.x * 0.72, -halfW + 3.0, halfW - 3.0),
            targetZ: clamp(p.z + 9.0, -halfL + 4.0, halfL - 5.5),
            speed: 6.5,
            intent: 'dribble_attack',
            action: null,
          });
        }
      }
      continue;
    }

    if (carrier?.team === 'rival') {
      // Off-ball rival makes diagonal forward support run on opposite side
      const flankSign = carrier.x >= 0 ? -1 : 1;
      const targetX = clamp(flankSign * 6.4, -halfW + 2.8, halfW - 2.8);
      const targetZ = clamp(carrier.z + 6.5, -halfL + 5.0, halfL - 5.0);
      rawTargets.set(p.id, { targetX, targetZ, speed: 6.4, intent: 'attack_support', action: null });
      continue;
    }

    // Defensive phase for rivals: ONLY closest healthy rival presses ball; second defender holds deeper goal-side cover!
    if (p === rivalPresser) {
      // V22 Never-Stuck Center Ball: when carrierId === null, aim DIRECTLY at (ball.x, ball.z) with ZERO -0.6 Z offset!
      const isLoose = !carrierId;
      const leadX = clamp(ball.x + ball.vx * (isLoose ? 0.12 : 0.14), -halfW + 1.5, halfW - 1.5);
      const vsBlue = carrier?.team === 'blue';
      const inGrace = vsBlue && carrierAgeSec < level.graceSec;
      const standOff = isLoose ? 0 : (inGrace ? level.standOff : 0.85);
      const leadZ = clamp(ball.z + ball.vz * (isLoose ? 0.12 : 0.14) - standOff, -halfL + 1.5, halfL - 1.5);
      if (vsBlue && carrierAgeSec < level.reactSec) {
        // Reaction delay after the ball changes hands: keep the current line for a moment.
        rawTargets.set(p.id, { targetX: p.x + (p.fx || 0), targetZ: p.z + (p.fz || 0), speed: 3.2, intent: 'press_react', action: null });
        continue;
      }
      if (vsBlue && distBall > level.pressDist) {
        // Too far to press at this level: hold a goal-side zone between the ball and the own goal.
        rawTargets.set(p.id, { targetX: clamp(ball.x * 0.6, -halfW + 3.0, halfW - 3.0), targetZ: clamp(ball.z + 7.5, -halfL + 4.0, halfL - 4.0), speed: 5.6, intent: 'goal_side_cover', action: null });
        continue;
      }
      // V24: Bots jockey defensively and ONLY attempt a slide-tackle when <= 1.35m & ball is in front facing cone!
      let inFrontCone = true;
      if (typeof p.fx === 'number' && typeof p.fz === 'number' && distBall > 0.05) {
        inFrontCone = ((ball.x - p.x) * p.fx + (ball.z - p.z) * p.fz) / distBall > 0.65;
      }
      const shouldTackle = vsBlue && !inGrace && distBall <= level.tackleRange && inFrontCone;
      rawTargets.set(p.id, {
        targetX: leadX,
        targetZ: leadZ,
        speed: isLoose ? 6.8 : (distBall > 2.6 ? 6.4 : 5.2),
        intent: 'press_ball',
        action: shouldTackle ? 'tackle' : null,
      });
    } else {
      // Deep goal-side cover defender positioned between ball and North goal, offset laterally
      const offsetSign = ball.x >= 0 ? -1 : 1;
      const coverX = clamp(ball.x * 0.45 + offsetSign * 3.8, -halfW + 3.2, halfW - 3.2);
      const coverZ = clamp(ball.z - 6.8, -halfL + 4.8, halfL - 7.5);
      rawTargets.set(p.id, {
        targetX: coverX,
        targetZ: coverZ,
        speed: 5.9,
        intent: 'goal_side_cover',
        action: null,
      });
    }
  }

  // Anti-clumping pass: ensure same-team outfield targets never collapse within 4.8 m of each other
  const minTeamSep = 4.8;
  for (const [idA, decA] of rawTargets) {
    const pA = players.find((p) => p.id === idA);
    if (
      !pA ||
      decA.intent === 'receive_pass' ||
      decA.intent === 'shoot_goal' ||
      decA.intent === 'chase_loose_ball' ||
      (!carrierId && decA.intent === 'press_ball')
    ) {
      decisions.set(idA, decA);
      continue;
    }
    let tx = decA.targetX;
    let tz = decA.targetZ;

    for (const pB of players) {
      if (pB.id === idA || pB.team !== pA.team || pB.role === 'keeper') continue;
      const refB = rawTargets.get(pB.id);
      const bx = refB ? refB.targetX : pB.x;
      const bz = refB ? refB.targetZ : pB.z;
      const dx = tx - bx;
      const dz = tz - bz;
      const d = Math.hypot(dx, dz);
      if (d < minTeamSep) {
        const nx = d > 1e-4 ? dx / d : (pA.role === 'defender' ? 0.6 : -0.6);
        const nz = d > 1e-4 ? dz / d : (pA.team === 'rival' ? -0.8 : 0.8);
        const push = (minTeamSep - d) * 0.75;
        tx = clamp(tx + nx * push, -halfW + 2.0, halfW - 2.0);
        tz = clamp(tz + nz * push, -halfL + 3.0, halfL - 3.0);
      }
    }
    decisions.set(idA, { ...decA, targetX: Number(tx.toFixed(3)), targetZ: Number(tz.toFixed(3)) });
  }

  return decisions;
}
