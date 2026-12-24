import { SOMA_BRICKS, SOMA_RIG, SOMAPoseEditor, standPoses, v3 } from 'three-motionbricks';

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

function standing() {
  return new SOMAPoseEditor(SOMA_BRICKS.rest[0]);
}

function leanTrunk(e, lean, turn = 0, pelvis = 0) {
  const left = e.left();
  if (pelvis) e.turnAbout('Hips', left, pelvis);
  for (const [j, share] of [['Spine1', 0.4], ['Spine2', 0.35], ['Chest', 0.25]]) {
    if (lean) e.turnAbout(j, left, lean * share);
    if (turn) e.turnAbout(j, [0, 1, 0], turn * share);
  }
}

/**
 * Authored SOMA target poses for League of Football Hyper Jump (V15):
 * in-place crouch takeoff -> tucked aerial apex -> athletic landing absorb -> stand.
 * Vertical arc is driven strictly by computeJumpLift() (single unified smooth jump, * ZERO double-jump hip stacking or forward ghost teleport!).
 */
export function buildHyperJumpSteps({ x, y, heading, fluxBoost = false }) {
  // Subtle in-place tuck height ONLY (<=0.30m flux / <=0.18m normal, forwardDist = 0)
  const height = fluxBoost ? 0.26 : 0.16;

  // 1. Crouch takeoff coil
  const crouch = standing();
  crouch.move([0.0, -0.18, 0]);
  leanTrunk(crouch, 0.26, 0, 0.14);
  crouch.leg('Left', [0.02, 0.06, -0.17]);
  crouch.leg('Right', [-0.04, 0.06, 0.17]);
  const cHips = crouch.position('Hips');
  crouch.arm('Left', v3.add(cHips, [-0.28, 0.04, -0.28]));
  crouch.arm('Right', v3.add(cHips, [-0.28, 0.04, 0.28]));

  // 2. In-place aerial apex tuck (athletic knee drive + raised arms for balance)
  const apex1 = standing();
  apex1.move([0.0, height, 0]);
  leanTrunk(apex1, 0.10, -0.12, 0.06);
  apex1.leg('Right', [0.30, height + 0.34, 0.16], [0.55, 0.2, 0]);
  apex1.leg('Left', [-0.14, height + 0.22, -0.16], [0.38, -0.08, 0]);
  const aHips = apex1.position('Hips');
  apex1.arm('Right', v3.add(aHips, [0.20, 0.44, 0.34]));
  apex1.arm('Left', v3.add(aHips, [-0.10, 0.40, -0.34]));

  const apex2 = standing();
  apex2.move([0.0, height * 0.92, 0]);
  leanTrunk(apex2, 0.12, 0.08, 0.04);
  apex2.leg('Right', [0.34, height + 0.24, 0.16], [0.55, 0.14, 0]);
  apex2.leg('Left', [-0.06, height + 0.16, -0.16], [0.40, 0, 0]);
  const a2Hips = apex2.position('Hips');
  apex2.arm('Right', v3.add(a2Hips, [0.22, 0.36, 0.32]));
  apex2.arm('Left', v3.add(a2Hips, [0.04, 0.34, -0.32]));

  // 3. Athletic landing absorb
  const land = standing();
  land.move([0.0, -0.16, 0]);
  leanTrunk(land, 0.24, 0, 0.12);
  land.leg('Right', [0.12, 0.06, 0.16]);
  land.leg('Left', [-0.10, 0.06, -0.16]);
  const lHips = land.position('Hips');
  land.arm('Right', v3.add(lHips, [0.24, 0.08, 0.32]));
  land.arm('Left', v3.add(lHips, [0.20, 0.08, -0.32]));

  const pOrigin = [x, y];

  return [
    {
      name: 'Takeoff',
      window: SOMA_RIG.place([crouch.pose, Float32Array.from(crouch.pose)], pOrigin[0], pOrigin[1], heading),
      transitionEarly: 2,
      tokens: range(5, 7),
      mobileDuration: 0.14,
    },
    {
      name: 'HyperApex',
      window: SOMA_RIG.place([apex1.pose, apex2.pose], pOrigin[0], pOrigin[1], heading),
      transitionEarly: 2,
      tokens: range(6, 9),
      mobileDuration: fluxBoost ? 0.62 : 0.26,
    },
    {
      name: 'Land',
      window: SOMA_RIG.place([land.pose, Float32Array.from(land.pose)], pOrigin[0], pOrigin[1], heading),
      transitionEarly: 2,
      tokens: range(5, 7),
      mobileDuration: 0.16,
    },
    {
      name: 'Recover',
      window: SOMA_RIG.place(standPoses(), pOrigin[0], pOrigin[1], heading),
      transitionEarly: 0,
      tokens: range(5, 7),
      mobileDuration: 0.14,
    },
  ];
}

/**
 * Authored 4-phase SOMA MotionBricks Knockdown & Recovery Sequence (V15):
 * 1. ImpactRecoil (stumble & knee buckle on collision)
 * 2. FallBrace (lowering hip/hand onto turf during physics knockback slide)
 * 3. GroundedDown (low turf clutch while injured timer counts down)
 * 4. PushUpRecover (bracing hands/knee & standing back up smoothly)
 * Consumed by BOTH NVIDIA MotionBricks G1Controller (desktop) and MobileSomaController (mobile).
 */
export function buildKnockdownSteps({ x, y, heading }) {
  // 1. Impact Recoil / Stumble
  const recoil = standing();
  recoil.move([0.0, -0.18, 0]);
  leanTrunk(recoil, -0.28, 0.22, -0.14);
  recoil.leg('Left', [0.18, 0.08, -0.20]);
  recoil.leg('Right', [-0.20, 0.14, 0.20], [0.4, 0.1, 0]);
  const rHips = recoil.position('Hips');
  recoil.arm('Left', v3.add(rHips, [0.16, 0.36, -0.42]));
  recoil.arm('Right', v3.add(rHips, [-0.12, 0.38, 0.42]));

  // 2. Fall & Turf Brace (progressive descent, zero instant snap!)
  const brace = standing();
  brace.move([0.0, -0.48, 0]);
  leanTrunk(brace, -0.42, 0.30, -0.28);
  brace.leg('Left', [0.34, 0.08, -0.18], [0.5, 0.1, 0]);
  brace.leg('Right', [0.14, 0.12, 0.22], [0.4, 0.1, 0]);
  const bHips = brace.position('Hips');
  brace.arm('Left', v3.add(bHips, [-0.26, -0.18, -0.34]));
  brace.arm('Right', v3.add(bHips, [0.22, 0.16, 0.32]));

  // 3. Grounded Clutch / Down on Turf
  const down = standing();
  down.move([0.0, -0.68, 0]);
  leanTrunk(down, -0.52, 0.24, -0.36);
  down.leg('Left', [0.42, 0.09, -0.14], [0.4, 0.2, 0]);
  down.leg('Right', [0.24, 0.08, 0.18], [0.4, 0.15, 0]);
  const dHips = down.position('Hips');
  down.arm('Left', v3.add(dHips, [0.26, 0.06, -0.12]));
  down.arm('Right', v3.add(dHips, [0.24, 0.08, 0.14]));

  // 4. Athletic Push-Up & Stand Recovery
  const pushUp = standing();
  pushUp.move([0.0, -0.32, 0]);
  leanTrunk(pushUp, 0.34, 0.0, 0.18);
  pushUp.leg('Left', [0.16, 0.06, -0.18]);
  pushUp.leg('Right', [-0.14, 0.06, 0.18]);
  const pHips = pushUp.position('Hips');
  pushUp.arm('Left', v3.add(pHips, [0.26, -0.06, -0.24]));
  pushUp.arm('Right', v3.add(pHips, [0.26, -0.06, 0.24]));

  const pOrigin = [x, y];

  return [
    {
      name: 'ImpactRecoil',
      window: SOMA_RIG.place([recoil.pose, Float32Array.from(recoil.pose)], pOrigin[0], pOrigin[1], heading),
      transitionEarly: 2,
      tokens: range(6, 8),
      mobileDuration: 0.26,
    },
    {
      name: 'FallBrace',
      window: SOMA_RIG.place([brace.pose, Float32Array.from(brace.pose)], pOrigin[0], pOrigin[1], heading),
      transitionEarly: 2,
      tokens: range(7, 9),
      mobileDuration: 0.34,
    },
    {
      name: 'GroundedDown',
      window: SOMA_RIG.place([down.pose, Float32Array.from(down.pose)], pOrigin[0], pOrigin[1], heading),
      transitionEarly: 2,
      tokens: range(12, 16),
      mobileDuration: 1.90,
    },
    {
      name: 'PushUpRecover',
      window: SOMA_RIG.place([pushUp.pose, standPoses()[0]], pOrigin[0], pOrigin[1], heading),
      transitionEarly: 0,
      tokens: range(8, 10),
      mobileDuration: 0.65,
    },
  ];
}

/**
 * Authored SOMA target poses for standing lunge Tackle / shot Block:
 * low athletic lunge with extended front boot -> sweep/block brace -> recover.
 * Conditioned into NVIDIA MotionBricks G1Controller.perform().
 */
export function buildTackleSteps({ x, y, heading, mode = 'tackle' }) {
  const cos = Math.cos(heading);
  const sin = Math.sin(heading);
  const reachDist = mode === 'block' ? 0.75 : 1.35;

  // 1. Explosive upright athletic lunge / brace step
  const lunge = standing();
  lunge.move([0.0, mode === 'block' ? -0.12 : -0.18, 0]);
  leanTrunk(lunge, mode === 'block' ? 0.16 : 0.22, -0.16, 0.08);
  lunge.leg('Right', [mode === 'block' ? 0.34 : 0.46, 0.11, 0.15], [0.7, 0.25, 0]);
  lunge.leg('Left', [-0.24, 0.06, -0.17]);
  const luHips = lunge.position('Hips');
  lunge.arm('Right', v3.add(luHips, [-0.18, 0.22, 0.36]));
  lunge.arm('Left', v3.add(luHips, [0.22, 0.24, -0.34]));

  // 2. Sweep / block contact follow-through
  const sweep = standing();
  sweep.move([0.0, -0.10, 0]);
  leanTrunk(sweep, 0.12, 0.18, 0.06);
  sweep.leg('Right', [0.34, 0.10, -0.04], [0.6, 0.2, 0]);
  sweep.leg('Left', [-0.12, 0.06, -0.16]);
  const swHips = sweep.position('Hips');
  sweep.arm('Right', v3.add(swHips, [0.16, 0.22, 0.32]));
  sweep.arm('Left', v3.add(swHips, [-0.16, 0.18, -0.32]));

  const pLunge = [x + cos * (reachDist * 0.55), y + sin * (reachDist * 0.55)];
  const pSweep = [x + cos * reachDist, y + sin * reachDist];
  const pRecover = [x + cos * (reachDist + 0.35), y + sin * (reachDist + 0.35)];

  return [
    {
      name: 'TackleLunge',
      window: SOMA_RIG.place([lunge.pose, Float32Array.from(lunge.pose)], pLunge[0], pLunge[1], heading),
      transitionEarly: 2,
      tokens: range(6, 8),
    },
    {
      name: 'TackleBlock',
      window: SOMA_RIG.place([sweep.pose, Float32Array.from(sweep.pose)], pSweep[0], pSweep[1], heading),
      transitionEarly: 2,
      tokens: range(6, 8),
    },
    {
      name: 'Recover',
      window: SOMA_RIG.place(standPoses(), pRecover[0], pRecover[1], heading),
      transitionEarly: 0,
      tokens: range(6, 8),
    },
  ];
}
